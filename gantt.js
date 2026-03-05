// ============================================
// ガントチャート - 日単位表示（平日のみ）
// ============================================

let currentGanttDate = new Date();
let ganttReservations = [];

// ガントチャート初期化
async function initGantt() {
  // 今日が平日でない場合、次の平日を取得
  currentGanttDate = getNextWeekday(new Date());
  await refreshGanttChart();
  console.log('📊 ガントチャート初期化完了');
}

// ガントチャート更新
async function refreshGanttChart() {
  const dateStr = formatDate(currentGanttDate);
  
  // 日付表示更新
  updateCurrentDateDisplay();
  
  // ローディング表示
  showLoading();
  
  // 予約データ取得
  ganttReservations = await getReservationsByDate(dateStr);
  
  // チャート描画
  renderGanttChart();
  
  hideLoading();
}

// 日付表示更新
function updateCurrentDateDisplay() {
  const display = document.getElementById('current-date-display');
  if (!display) return;
  
  const year = currentGanttDate.getFullYear();
  const month = currentGanttDate.getMonth() + 1;
  const day = currentGanttDate.getDate();
  const weekday = getWeekdayJa(formatDate(currentGanttDate));
  
  display.textContent = `${year}年${month}月${day}日（${weekday}）`;
}

// ガントチャート描画
function renderGanttChart() {
  const container = document.getElementById('gantt-chart');
  if (!container) return;

  // ヘッダー（時刻）
  let headerHtml = '<div class="gantt-header">';
  headerHtml += '<div class="gantt-header-cell room-label">部屋</div>';
  
  // 7:00〜18:00 の30分刻み（22列）
  for (let hour = 7; hour <= 17; hour++) {
    headerHtml += `<div class="gantt-header-cell">${hour}:00</div>`;
    if (hour < 17 || (hour === 17 && 30 < 60)) {
      headerHtml += `<div class="gantt-header-cell">:30</div>`;
    }
  }
  headerHtml += '</div>';

  // 各部屋の行
  let rowsHtml = '';
  CONFIG.ROOMS.forEach((room, roomIndex) => {
    rowsHtml += '<div class="gantt-row">';
    rowsHtml += `<div class="gantt-cell room-name">${room}</div>`;
    
    // 時間セル（22列）
    for (let i = 0; i < 22; i++) {
      const isHourStart = i % 2 === 0;
      const cellClass = isHourStart ? 'gantt-cell hour-start' : 'gantt-cell';
      rowsHtml += `<div class="${cellClass}" data-room="${room}" data-slot="${i}"></div>`;
    }
    
    rowsHtml += '</div>';
  });

  container.innerHTML = headerHtml + rowsHtml;

  // 予約バーを配置
  placeBookingBars();
}

// 予約バーを配置
function placeBookingBars() {
  ganttReservations.forEach(reservation => {
    const roomName = reservation.room_name;
    const startTime = reservation.start_time;
    const endTime = reservation.end_time;
    
    // 開始・終了の列インデックスを計算
    const startSlot = timeToSlot(startTime);
    const endSlot = timeToSlot(endTime);
    
    if (startSlot === null || endSlot === null) return;
    
    // 該当セルを取得
    const cells = document.querySelectorAll(`.gantt-cell[data-room="${roomName}"]`);
    if (!cells || cells.length === 0) return;
    
    const startCell = Array.from(cells).find(cell => 
      parseInt(cell.getAttribute('data-slot')) === startSlot
    );
    
    if (!startCell) return;
    
    // バーの幅を計算
    const duration = endSlot - startSlot;
    
    // 予約バー作成
    const bar = document.createElement('div');
    bar.className = `booking-bar room-color-${CONFIG.ROOMS.indexOf(roomName) + 1}`;
    bar.style.width = `calc(${duration * 100}% + ${(duration - 1) * 1}px)`;
    bar.style.left = '0';
    
    bar.innerHTML = `
      <span class="bar-client">${reservation.client_name}</span>
      <span class="bar-booker">${reservation.booker_name}</span>
    `;
    
    bar.addEventListener('click', () => showBookingDetail(reservation));
    
    startCell.style.position = 'relative';
    startCell.appendChild(bar);
  });
}

// 時刻を列インデックスに変換（7:00〜18:00、30分刻み）
function timeToSlot(timeStr) {
  const [hour, minute] = timeStr.split(':').map(Number);
  
  if (hour < 7 || hour > 18) return null;
  if (hour === 18 && minute > 0) return null;
  
  const hourOffset = hour - 7;
  const minuteOffset = minute === 30 ? 1 : 0;
  
  return hourOffset * 2 + minuteOffset;
}

// 前日（平日）
function prevDay() {
  const prevDate = new Date(currentGanttDate);
  prevDate.setDate(prevDate.getDate() - 1);
  
  // 平日まで戻る
  while (prevDate.getDay() === 0 || prevDate.getDay() === 6) {
    prevDate.setDate(prevDate.getDate() - 1);
  }
  
  // 範囲チェック
  const minDate = new Date(CONFIG.DATE_RANGE.START);
  if (prevDate < minDate) {
    alert('これ以上過去には戻れません');
    return;
  }
  
  currentGanttDate = prevDate;
  refreshGanttChart();
}

// 翌日（平日）
function nextDay() {
  const nextDate = new Date(currentGanttDate);
  nextDate.setDate(nextDate.getDate() + 1);
  
  // 平日まで進む
  while (nextDate.getDay() === 0 || nextDate.getDay() === 6) {
    nextDate.setDate(nextDate.getDate() + 1);
  }
  
  // 範囲チェック
  const maxDate = new Date(CONFIG.DATE_RANGE.END);
  if (nextDate > maxDate) {
    alert('予約可能範囲を超えています');
    return;
  }
  
  currentGanttDate = nextDate;
  refreshGanttChart();
}

// 今日（平日）
function goToToday() {
  currentGanttDate = getNextWeekday(new Date());
  refreshGanttChart();
}

// 次の平日を取得
function getNextWeekday(date) {
  const result = new Date(date);
  while (result.getDay() === 0 || result.getDay() === 6) {
    result.setDate(result.getDate() + 1);
  }
  return result;
}

// 予約詳細モーダル表示
function showBookingDetail(reservation) {
  const modal = document.getElementById('booking-detail-modal');
  const body = document.getElementById('modal-body');
  
  if (!modal || !body) return;
  
  const peopleCount = reservation.people_count ? `${reservation.people_count}名` : '未記入';
  
  body.innerHTML = `
    <div style="line-height:1.8;">
      <p><strong>📅 日付:</strong> ${reservation.date}</p>
      <p><strong>🕐 時刻:</strong> ${reservation.start_time} 〜 ${reservation.end_time}</p>
      <p><strong>🚪 部屋:</strong> ${reservation.room_name}</p>
      <p><strong>👤 予約者:</strong> ${reservation.booker_name}</p>
      <p><strong>🏢 来客社名:</strong> ${reservation.client_name}</p>
      <p><strong>👥 人数:</strong> ${peopleCount}</p>
    </div>
  `;
  
  modal.classList.add('active');
  
  // キャンセルボタンのイベント
  const cancelBtn = document.getElementById('btn-cancel-booking');
  cancelBtn.onclick = () => cancelReservation(reservation.id);
}

// 予約キャンセル
async function cancelReservation(reservationId) {
  if (!confirm('この予約をキャンセルしますか？')) return;
  
  showLoading();
  
  const result = await deleteReservation(reservationId);
  
  hideLoading();
  
  if (result.success) {
    alert('予約をキャンセルしました');
    closeModal();
    refreshGanttChart();
    
    // 管理者画面が開いていれば更新
    if (document.getElementById('screen-admin-dashboard').classList.contains('active')) {
      loadAdminData();
    }
  } else {
    alert('キャンセルに失敗しました: ' + (result.error || '不明なエラー'));
  }
}

// モーダルを閉じる
function closeModal() {
  document.querySelectorAll('.modal').forEach(modal => {
    modal.classList.remove('active');
  });
}

// 日付フォーマット
function formatDate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

// 曜日取得
function getWeekdayJa(dateStr) {
  const weekdays = ['日', '月', '火', '水', '木', '金', '土'];
  const date = new Date(dateStr);
  return weekdays[date.getDay()];
}

// ローディング表示
function showLoading() {
  document.getElementById('loading-overlay')?.classList.add('active');
}

// ローディング非表示
function hideLoading() {
  document.getElementById('loading-overlay')?.classList.remove('active');
}

console.log('📊 ガントチャートモジュール読み込み完了');
