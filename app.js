// ============================================
// メインアプリケーション - Stage 3
// ============================================

let isAdminLoggedIn = false;

// アプリケーション初期化
document.addEventListener('DOMContentLoaded', async () => {
  console.log('🚀 アプリケーション起動開始');
  
  // Supabase初期化
  const supabaseOk = initSupabase();
  
  // EmailJS初期化
  initEmailJS();
  
  // カレンダー初期化
  initCalendar();
  
  // 時刻セレクト初期化
  initTimeSelects();
  
  // ガントチャート初期化
  await initGantt();
  
  // 印刷機能初期化
  initPrint();
  
  // イベントリスナー設定
  setupEventListeners();
  
  // リアルタイム購読（Supabase有効時）
  if (supabaseOk && supabaseClient) {
    subscribeToReservations(() => {
      refreshGanttChart();
    });
  }
  
  console.log('✅ アプリケーション起動完了');
});

// ============================================
// イベントリスナー設定
// ============================================

function setupEventListeners() {
  // 画面遷移
  document.getElementById('btn-new-booking')?.addEventListener('click', () => {
    showScreen('screen-booking');
    clearBookingForm();
  });
  
  document.getElementById('btn-close-booking')?.addEventListener('click', () => {
    showScreen('screen-main');
  });
  
  document.getElementById('btn-admin')?.addEventListener('click', () => {
    if (isAdminLoggedIn) {
      showScreen('screen-admin-dashboard');
      loadAdminData();
    } else {
      showScreen('screen-admin-login');
    }
  });
  
  document.getElementById('btn-close-admin-login')?.addEventListener('click', () => {
    showScreen('screen-main');
  });
  
  document.getElementById('btn-logout')?.addEventListener('click', () => {
    isAdminLoggedIn = false;
    showScreen('screen-main');
  });
  
  // ガントチャートナビゲーション
  document.getElementById('btn-prev-day')?.addEventListener('click', prevDay);
  document.getElementById('btn-next-day')?.addEventListener('click', nextDay);
  document.getElementById('btn-today')?.addEventListener('click', goToToday);
  
  // 予約フォーム送信
  document.getElementById('booking-form')?.addEventListener('submit', handleBookingSubmit);
  
  // 管理者ログインフォーム送信
  document.getElementById('admin-login-form')?.addEventListener('submit', handleAdminLogin);
  
  // パスワード表示切替
  document.getElementById('btn-toggle-password')?.addEventListener('click', togglePasswordVisibility);
  
  // モーダルクローズ
  document.getElementById('modal-close')?.addEventListener('click', closeModal);
  
  // 管理者タブ切り替え
  document.querySelectorAll('.admin-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      const targetTab = tab.getAttribute('data-tab');
      switchAdminTab(targetTab);
    });
  });
  
  console.log('🎯 イベントリスナー設定完了');
}

// ============================================
// 画面遷移
// ============================================

function showScreen(screenId) {
  document.querySelectorAll('.screen').forEach(screen => {
    screen.classList.remove('active');
  });
  
  document.getElementById(screenId)?.classList.add('active');
  
  console.log(`📍 画面遷移: ${screenId}`);
}

// ============================================
// 予約フォーム
// ============================================

// 時刻セレクト初期化
function initTimeSelects() {
  const startSelect = document.getElementById('start-time');
  const endSelect = document.getElementById('end-time');
  
  if (!startSelect || !endSelect) return;
  
  // 開始時刻（7:00〜17:30）
  startSelect.innerHTML = '<option value="">選択</option>';
  for (let i = 0; i < CONFIG.TIME_SLOTS.length - 1; i++) {
    const time = CONFIG.TIME_SLOTS[i];
    startSelect.innerHTML += `<option value="${time}">${time}</option>`;
  }
  
  // 終了時刻（7:30〜18:00）
  endSelect.innerHTML = '<option value="">選択</option>';
  for (let i = 1; i < CONFIG.TIME_SLOTS.length; i++) {
    const time = CONFIG.TIME_SLOTS[i];
    endSelect.innerHTML += `<option value="${time}">${time}</option>`;
  }
}

// 予約フォーム送信
async function handleBookingSubmit(e) {
  e.preventDefault();
  
  const roomName = document.getElementById('room-select').value;
  const startTime = document.getElementById('start-time').value;
  const endTime = document.getElementById('end-time').value;
  const bookerName = document.getElementById('booker-name').value;
  const clientName = document.getElementById('client-name').value;
  const peopleCount = document.getElementById('people-count').value;
  
  // バリデーション
  if (!roomName || !startTime || !endTime || !bookerName || !clientName) {
    alert('必須項目を入力してください');
    return;
  }
  
  if (startTime >= endTime) {
    alert('終了時刻は開始時刻より後にしてください');
    return;
  }
  
  const dates = getSelectedDates();
  if (dates.length === 0) {
    alert('予約日を選択してください');
    return;
  }
  
  showLoading();
  
  // 複数日予約処理
  let successCount = 0;
  let failCount = 0;
  let errorMessages = [];
  
  for (const date of dates) {
    const reservation = {
      room_name: roomName,
      date: date,
      start_time: startTime,
      end_time: endTime,
      booker_name: bookerName,
      client_name: clientName,
      people_count: peopleCount ? parseInt(peopleCount) : null
    };
    
    const result = await addReservation(reservation);
    
    if (result.success) {
      successCount++;
      
      // 社長応接室の場合、メール送信
      if (roomName === '社長応接室') {
        await sendPresidentRoomNotification(reservation);
      }
    } else {
      failCount++;
      errorMessages.push(`${date}: ${result.error}`);
    }
  }
  
  hideLoading();
  
  // 結果表示
  if (successCount > 0) {
    alert(`${successCount}件の予約を登録しました${failCount > 0 ? `\n${failCount}件の予約に失敗しました` : ''}`);
    clearBookingForm();
    showScreen('screen-main');
    refreshGanttChart();
  } else {
    alert(`予約に失敗しました:\n${errorMessages.join('\n')}`);
  }
}

// 予約フォームクリア
function clearBookingForm() {
  document.getElementById('booking-form')?.reset();
  clearSelectedDates();
}

// ============================================
// 管理者機能
// ============================================

// 管理者ログイン
function handleAdminLogin(e) {
  e.preventDefault();
  
  const password = document.getElementById('admin-password').value;
  
  if (password === CONFIG.ADMIN_PASSWORD) {
    isAdminLoggedIn = true;
    showScreen('screen-admin-dashboard');
    loadAdminData();
  } else {
    alert('パスワードが正しくありません');
  }
}

// パスワード表示切替
function togglePasswordVisibility() {
  const passwordInput = document.getElementById('admin-password');
  const btn = document.getElementById('btn-toggle-password');
  
  if (passwordInput.type === 'password') {
    passwordInput.type = 'text';
    btn.innerHTML = '<i class="fas fa-eye-slash"></i>';
  } else {
    passwordInput.type = 'password';
    btn.innerHTML = '<i class="fas fa-eye"></i>';
  }
}

// 管理者データ読み込み
async function loadAdminData() {
  showLoading();
  
  // 統計データ取得
  const totalReservations = await getMonthlyReservationCount();
  const utilizationRate = await calculateUtilizationRate();
  const popularRoom = await getMostPopularRoom();
  const cancellations = await getMonthlyCancellationCount();
  
  // 統計カード更新
  document.getElementById('stat-total-reservations').textContent = totalReservations;
  document.getElementById('stat-utilization-rate').textContent = `${utilizationRate}%`;
  document.getElementById('stat-popular-room').textContent = popularRoom;
  document.getElementById('stat-cancellations').textContent = cancellations;
  
  // 予約一覧取得
  const reservations = await getAllReservations();
  renderReservationsTable(reservations);
  
  // キャンセル履歴取得
  const logs = await getCancellationLogs();
  renderCancellationsTable(logs);
  
  hideLoading();
}

// 予約一覧テーブル描画
function renderReservationsTable(reservations) {
  const tbody = document.getElementById('reservations-table-body');
  if (!tbody) return;
  
  if (reservations.length === 0) {
    tbody.innerHTML = '<tr><td colspan="6" class="no-data">予約データがありません</td></tr>';
    return;
  }
  
  tbody.innerHTML = reservations.map(res => `
    <tr>
      <td>${res.date}</td>
      <td>${res.room_name}</td>
      <td>${res.start_time}〜${res.end_time}</td>
      <td>${res.booker_name}</td>
      <td>${res.client_name}</td>
      <td>${res.people_count || '-'}</td>
    </tr>
  `).join('');
}

// キャンセル履歴テーブル描画
function renderCancellationsTable(logs) {
  const tbody = document.getElementById('cancellations-table-body');
  if (!tbody) return;
  
  if (logs.length === 0) {
    tbody.innerHTML = '<tr><td colspan="6" class="no-data">キャンセル履歴がありません</td></tr>';
    return;
  }
  
  tbody.innerHTML = logs.map(log => {
    const cancelledAt = new Date(log.cancelled_at);
    const formattedTime = `${cancelledAt.getMonth()+1}/${cancelledAt.getDate()} ${String(cancelledAt.getHours()).padStart(2,'0')}:${String(cancelledAt.getMinutes()).padStart(2,'0')}`;
    
    return `
      <tr>
        <td>${formattedTime}</td>
        <td>${log.date}</td>
        <td>${log.room_name}</td>
        <td>${log.start_time}〜${log.end_time}</td>
        <td>${log.booker_name}</td>
        <td>${log.client_name}</td>
      </tr>
    `;
  }).join('');
}

// タブ切り替え
function switchAdminTab(tabName) {
  // タブボタン
  document.querySelectorAll('.admin-tab').forEach(tab => {
    tab.classList.remove('active');
  });
  document.querySelector(`.admin-tab[data-tab="${tabName}"]`)?.classList.add('active');
  
  // タブコンテンツ
  document.querySelectorAll('.tab-content').forEach(content => {
    content.classList.remove('active');
  });
  document.getElementById(`tab-${tabName}`)?.classList.add('active');
}

// ============================================
// ユーティリティ
// ============================================

function showLoading() {
  document.getElementById('loading-overlay')?.classList.add('active');
}

function hideLoading() {
  document.getElementById('loading-overlay')?.classList.remove('active');
}

function closeModal() {
  document.querySelectorAll('.modal').forEach(modal => {
    modal.classList.remove('active');
  });
}

console.log('📱 メインアプリケーションモジュール読み込み完了');
