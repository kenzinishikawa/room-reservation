// ============================================
// カレンダー機能 - 複数日選択対応
// ============================================

let currentMonth = new Date().getMonth();
let currentYear = new Date().getFullYear();
let selectedDates = [];

// カレンダー初期化
function initCalendar() {
  const container = document.getElementById('calendar-container');
  if (!container) return;

  // 2026年3月にリセット（初期表示）
  const today = new Date();
  if (today.getFullYear() === 2026 && today.getMonth() >= 2) {
    currentYear = today.getFullYear();
    currentMonth = today.getMonth();
  } else {
    currentYear = 2026;
    currentMonth = 2; // 3月（0始まり）
  }

  renderCalendar();
  console.log('📅 カレンダー初期化完了');
}

// カレンダー描画
function renderCalendar() {
  const container = document.getElementById('calendar-container');
  if (!container) return;

  // ヘッダー
  const header = `
    <div class="calendar-header">
      <button type="button" class="calendar-nav-btn" id="calendar-prev">◀</button>
      <h4>${currentYear}年 ${currentMonth + 1}月</h4>
      <button type="button" class="calendar-nav-btn" id="calendar-next">▶</button>
    </div>
  `;

  // 曜日ヘッダー
  const weekdayHeaders = ['月', '火', '水', '木', '金', '土', '日']
    .map(day => `<div class="calendar-day-header">${day}</div>`)
    .join('');

  // 日付グリッド
  const firstDay = new Date(currentYear, currentMonth, 1);
  const lastDay = new Date(currentYear, currentMonth + 1, 0);
  const daysInMonth = lastDay.getDate();
  const startDayOfWeek = firstDay.getDay() === 0 ? 6 : firstDay.getDay() - 1; // 月曜始まり

  let daysHtml = '';

  // 前月の空白
  for (let i = 0; i < startDayOfWeek; i++) {
    daysHtml += '<div class="calendar-day disabled"></div>';
  }

  // 今日の日付
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // 範囲チェック用
  const minDate = new Date(CONFIG.DATE_RANGE.START);
  const maxDate = new Date(CONFIG.DATE_RANGE.END);

  // 日付セル
  for (let day = 1; day <= daysInMonth; day++) {
    const date = new Date(currentYear, currentMonth, day);
    const dateStr = formatDate(date);
    const dayOfWeek = date.getDay();

    let classes = ['calendar-day'];
    let disabled = false;

    // 過去の日付
    if (date < today) {
      classes.push('past');
      disabled = true;
    }

    // 範囲外
    if (date < minDate || date > maxDate) {
      classes.push('disabled');
      disabled = true;
    }

    // 平日のみ（土日を無効化）
    if (CONFIG.WEEKDAYS_ONLY && (dayOfWeek === 0 || dayOfWeek === 6)) {
      classes.push('disabled');
      disabled = true;
    }

    // 選択済み
    if (selectedDates.includes(dateStr)) {
      classes.push('selected');
    }

    // 今日
    if (date.getTime() === today.getTime()) {
      classes.push('today');
    }

    const dataAttr = disabled ? '' : `data-date="${dateStr}"`;
    daysHtml += `<div class="${classes.join(' ')}" ${dataAttr}>${day}</div>`;
  }

  // 描画
  container.innerHTML = `
    ${header}
    <div class="calendar-grid">
      ${weekdayHeaders}
      ${daysHtml}
    </div>
  `;

  // イベントリスナー
  document.getElementById('calendar-prev')?.addEventListener('click', prevMonth);
  document.getElementById('calendar-next')?.addEventListener('click', nextMonth);

  // 日付クリック
  container.querySelectorAll('.calendar-day[data-date]').forEach(dayEl => {
    dayEl.addEventListener('click', () => {
      const date = dayEl.getAttribute('data-date');
      toggleDateSelection(date);
    });
  });

  updateSelectedDatesBadges();
}

// 前月
function prevMonth() {
  currentMonth--;
  if (currentMonth < 0) {
    currentMonth = 11;
    currentYear--;
  }

  // 範囲チェック
  const minDate = new Date(CONFIG.DATE_RANGE.START);
  if (currentYear < minDate.getFullYear() || 
      (currentYear === minDate.getFullYear() && currentMonth < minDate.getMonth())) {
    currentMonth++;
    if (currentMonth > 11) {
      currentMonth = 0;
      currentYear++;
    }
    alert('これ以上過去には戻れません');
    return;
  }

  renderCalendar();
}

// 次月
function nextMonth() {
  currentMonth++;
  if (currentMonth > 11) {
    currentMonth = 0;
    currentYear++;
  }

  // 範囲チェック
  const maxDate = new Date(CONFIG.DATE_RANGE.END);
  if (currentYear > maxDate.getFullYear() || 
      (currentYear === maxDate.getFullYear() && currentMonth > maxDate.getMonth())) {
    currentMonth--;
    if (currentMonth < 0) {
      currentMonth = 11;
      currentYear--;
    }
    alert('予約可能範囲を超えています');
    return;
  }

  renderCalendar();
}

// 日付選択トグル
function toggleDateSelection(dateStr) {
  const index = selectedDates.indexOf(dateStr);
  if (index > -1) {
    selectedDates.splice(index, 1); // 削除
  } else {
    selectedDates.push(dateStr); // 追加
  }

  // ソート
  selectedDates.sort();

  renderCalendar();
}

// 選択日付バッジ更新
function updateSelectedDatesBadges() {
  const badgesContainer = document.getElementById('selected-dates-badges');
  if (!badgesContainer) return;

  if (selectedDates.length === 0) {
    badgesContainer.innerHTML = '<p style="color:#64748b; font-size:0.9rem;">カレンダーから日付を選択してください</p>';
    return;
  }

  const badgesHtml = selectedDates.map(dateStr => {
    const date = new Date(dateStr);
    const formatted = `${date.getMonth() + 1}/${date.getDate()}（${getWeekdayJa(dateStr)}）`;
    return `
      <div class="date-badge">
        ${formatted}
        <button type="button" onclick="removeDateSelection('${dateStr}')">✕</button>
      </div>
    `;
  }).join('');

  badgesContainer.innerHTML = badgesHtml;
}

// 日付選択削除
function removeDateSelection(dateStr) {
  const index = selectedDates.indexOf(dateStr);
  if (index > -1) {
    selectedDates.splice(index, 1);
  }
  renderCalendar();
}

// 選択日付クリア
function clearSelectedDates() {
  selectedDates = [];
  renderCalendar();
}

// 選択日付取得
function getSelectedDates() {
  return [...selectedDates];
}

// 曜日取得（日本語）
function getWeekdayJa(dateStr) {
  const weekdays = ['日', '月', '火', '水', '木', '金', '土'];
  const date = new Date(dateStr);
  return weekdays[date.getDay()];
}

// 日付フォーマット（YYYY-MM-DD）
function formatDate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

console.log('📅 カレンダーモジュール読み込み完了');
