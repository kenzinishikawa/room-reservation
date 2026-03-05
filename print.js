// ============================================
// 印刷機能 - A4横向きレイアウト
// ============================================

function initPrint() {
  // 印刷ボタン
  document.getElementById('btn-print')?.addEventListener('click', openPrintModal);
  
  // 印刷実行ボタン
  document.getElementById('btn-execute-print')?.addEventListener('click', executePrint);
  
  // モーダル閉じる
  document.getElementById('print-modal-close')?.addEventListener('click', () => {
    document.getElementById('print-modal')?.classList.remove('active');
  });
  
  // 今日の日付を初期値に
  const today = getNextWeekday(new Date());
  const dateInput = document.getElementById('print-date-select');
  if (dateInput) {
    dateInput.value = formatDate(today);
    dateInput.min = CONFIG.DATE_RANGE.START;
    dateInput.max = CONFIG.DATE_RANGE.END;
  }
  
  console.log('🖨 印刷機能初期化完了');
}

// 印刷モーダルを開く
function openPrintModal() {
  const modal = document.getElementById('print-modal');
  modal?.classList.add('active');
}

// 印刷実行
async function executePrint() {
  const dateInput = document.getElementById('print-date-select');
  const selectedDate = dateInput?.value;
  
  if (!selectedDate) {
    alert('日付を選択してください');
    return;
  }
  
  // 平日チェック
  const date = new Date(selectedDate);
  if (date.getDay() === 0 || date.getDay() === 6) {
    alert('平日の日付を選択してください');
    return;
  }
  
  showLoading();
  
  // 予約データ取得
  const reservations = await getReservationsByDate(selectedDate);
  
  // 印刷用HTMLを生成
  generatePrintPage(selectedDate, reservations);
  
  hideLoading();
  
  // モーダルを閉じる
  document.getElementById('print-modal')?.classList.remove('active');
  
  // 印刷ダイアログを表示
  setTimeout(() => {
    window.print();
  }, 300);
}

// 印刷用ページ生成
function generatePrintPage(date, reservations) {
  const d = new Date(date);
  const year = d.getFullYear();
  const month = d.getMonth() + 1;
  const day = d.getDate();
  const weekday = getWeekdayJa(date);
  
  const now = new Date();
  const printTime = `${now.getFullYear()}年${now.getMonth()+1}月${now.getDate()}日 ${String(now.getHours()).padStart(2,'0')}:${String(now.getMinutes()).padStart(2,'0')}`;
  
  // A4印刷用HTMLを<body>直下に挿入
  let printHtml = `
  <div id="print-area" class="print-only" style="display:none;">
    <style>
      @media print {
        body * { display: none !important; }
        #print-area, #print-area * { display: block !important; }
        #print-area { 
          position: absolute; 
          top: 0; 
          left: 0; 
          width: 100%; 
          background: white;
        }
      }
      
      #print-area {
        font-family: 'Noto Sans JP', sans-serif;
        width: 297mm;
        padding: 10mm;
      }
      
      .print-header-area {
        display: flex;
        justify-content: space-between;
        align-items: center;
        border-bottom: 3px solid #2563eb;
        padding-bottom: 8px;
        margin-bottom: 10px;
      }
      
      .print-title { font-size: 22px; font-weight: 900; color: #2563eb; }
      .print-date-main { font-size: 20px; font-weight: 800; color: #1e293b; }
      .print-meta { font-size: 10px; color: #64748b; text-align: right; }
      
      .print-gantt-table {
        width: 100%;
        border-collapse: collapse;
        margin-top: 5px;
      }
      
      .print-gantt-table th,
      .print-gantt-table td {
        border: 1px solid #cbd5e1;
        padding: 2px;
        text-align: center;
        font-size: 8.5px;
        height: 90px;
        vertical-align: top;
      }
      
      .print-gantt-table th {
        background: #f1f5f9;
        font-weight: 700;
        color: #374151;
        height: 28px;
      }
      
      .print-gantt-table th.room-header {
        background: #2563eb;
        color: white;
        font-size: 10px;
        width: 75px;
      }
      
      .print-gantt-table td.room-name {
        background: #f8fafc;
        font-weight: 800;
        font-size: 10px;
        color: #1e293b;
        vertical-align: middle;
      }
      
      .print-booking-bar {
        background: #3b82f6;
        color: white;
        border-radius: 4px;
        padding: 5px;
        font-size: 11px;
        font-weight: 700;
        height: 80px;
        display: flex;
        flex-direction: column;
        justify-content: center;
        align-items: center;
        text-align: center;
        line-height: 1.5;
      }
      
      .print-booking-bar .bar-client { font-size: 11px; font-weight: 800; }
      .print-booking-bar .bar-booker { font-size: 10px; opacity: 0.9; }
      .print-booking-bar .bar-pax { font-size: 9.5px; opacity: 0.85; }
      
      .print-footer-area {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-top: 8px;
        padding-top: 6px;
        border-top: 1px solid #cbd5e1;
        font-size: 9px;
        color: #64748b;
      }
      
      .print-legend {
        display: flex;
        gap: 8px;
        align-items: center;
      }
      
      .print-legend-item {
        display: flex;
        align-items: center;
        gap: 3px;
        font-size: 8px;
      }
      
      .print-legend-dot {
        width: 10px;
        height: 10px;
        border-radius: 2px;
      }
    </style>
    
    <div class="print-header-area">
      <div class="print-title">🏢 応接室予約表</div>
      <div class="print-date-main">${year}年${month}月${day}日（${weekday}）</div>
      <div class="print-meta">
        印刷日時：${printTime}<br>
        総務部 掲示用
      </div>
    </div>
    
    <table class="print-gantt-table">
      <thead>
        <tr>
          <th class="room-header">部屋</th>
          ${generateTimeHeaders()}
        </tr>
      </thead>
      <tbody>
        ${generatePrintRows(reservations)}
      </tbody>
    </table>
    
    <div class="print-footer-area">
      <span>株式会社 新和　総務部</span>
      <span>※このシートは毎朝印刷し所定の掲示板に貼付してください</span>
      <span>予約システム Stage 3</span>
    </div>
    
    <div style="margin-top:5px;">
      <span style="font-size:9px; font-weight:700; color:#374151;">■ 凡例：</span>
      <div class="print-legend">
        ${CONFIG.ROOMS.map((room, i) => `
          <div class="print-legend-item">
            <div class="print-legend-dot" style="background:${CONFIG.ROOM_COLORS[room]};"></div>
            ${room}
          </div>
        `).join('')}
      </div>
    </div>
  </div>
  `;
  
  // 既存の印刷エリアを削除
  document.getElementById('print-area')?.remove();
  
  // 新しい印刷エリアを追加
  document.body.insertAdjacentHTML('beforeend', printHtml);
}

// 時刻ヘッダー生成
function generateTimeHeaders() {
  let html = '';
  for (let hour = 7; hour <= 17; hour++) {
    html += `<th>${hour}:00</th>`;
    if (hour < 17) {
      html += `<th>:30</th>`;
    }
  }
  return html;
}

// 印刷用行生成
function generatePrintRows(reservations) {
  return CONFIG.ROOMS.map(room => {
    const roomReservations = reservations.filter(r => r.room_name === room);
    
    let html = '<tr>';
    html += `<td class="room-name">${room}</td>`;
    
    // 22列（7:00〜17:30）
    for (let slot = 0; slot < 22; slot++) {
      const reservation = findReservationAtSlot(roomReservations, slot);
      
      if (reservation && reservation.startSlot === slot) {
        const duration = reservation.endSlot - reservation.startSlot;
        const peopleInfo = reservation.people_count ? `👥 ${reservation.people_count}名` : '';
        const color = CONFIG.ROOM_COLORS[room];
        
        html += `<td colspan="${duration}" style="padding:2px; background:${color}; border-right: 1px solid ${color};">
          <div class="print-booking-bar" style="background:${color};">
            <span class="bar-client">${reservation.client_name}</span>
            <span class="bar-booker">${reservation.booker_name}</span>
            ${peopleInfo ? `<span class="bar-pax">${peopleInfo}</span>` : ''}
          </div>
        </td>`;
        
        slot += duration - 1; // スキップ
      } else if (!reservation || reservation.startSlot !== slot) {
        // 空セル or 既に描画済み
        if (!isPartOfReservation(roomReservations, slot)) {
          html += '<td></td>';
        }
      }
    }
    
    html += '</tr>';
    return html;
  }).join('');
}

// 指定スロットに予約があるか
function findReservationAtSlot(reservations, slot) {
  for (const res of reservations) {
    res.startSlot = timeToSlot(res.start_time);
    res.endSlot = timeToSlot(res.end_time);
    
    if (slot >= res.startSlot && slot < res.endSlot) {
      return res;
    }
  }
  return null;
}

// 予約の一部かどうか
function isPartOfReservation(reservations, slot) {
  return reservations.some(res => {
    const start = timeToSlot(res.start_time);
    const end = timeToSlot(res.end_time);
    return slot > start && slot < end;
  });
}

// 時刻を列インデックスに変換
function timeToSlot(timeStr) {
  const [hour, minute] = timeStr.split(':').map(Number);
  if (hour < 7 || hour > 18) return null;
  const hourOffset = hour - 7;
  const minuteOffset = minute === 30 ? 1 : 0;
  return hourOffset * 2 + minuteOffset;
}

// ユーティリティ
function formatDate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function getWeekdayJa(dateStr) {
  const weekdays = ['日', '月', '火', '水', '木', '金', '土'];
  const date = new Date(dateStr);
  return weekdays[date.getDay()];
}

function getNextWeekday(date) {
  const result = new Date(date);
  while (result.getDay() === 0 || result.getDay() === 6) {
    result.setDate(result.getDate() + 1);
  }
  return result;
}

function showLoading() {
  document.getElementById('loading-overlay')?.classList.add('active');
}

function hideLoading() {
  document.getElementById('loading-overlay')?.classList.remove('active');
}

console.log('🖨 印刷モジュール読み込み完了');
