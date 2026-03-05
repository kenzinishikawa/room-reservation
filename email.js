// ============================================
// EmailJS - メール通知機能
// ============================================

let emailJsInitialized = false;

// EmailJS初期化
function initEmailJS() {
  if (CONFIG.EMAILJS.PUBLIC_KEY === 'YOUR_EMAILJS_PUBLIC_KEY') {
    console.warn('⚠️ EmailJSが未設定です。メール通知は無効です。');
    return false;
  }

  try {
    emailjs.init(CONFIG.EMAILJS.PUBLIC_KEY);
    emailJsInitialized = true;
    console.log('✅ EmailJS初期化成功');
    return true;
  } catch (error) {
    console.error('❌ EmailJS初期化エラー:', error);
    return false;
  }
}

// 社長応接室予約時のメール送信
async function sendPresidentRoomNotification(reservation) {
  if (!emailJsInitialized) {
    console.log('📧 [デモ] 社長応接室予約通知メール:');
    console.log(`  宛先: ${CONFIG.PRESIDENT_ROOM_EMAIL}`);
    console.log(`  予約者: ${reservation.booker_name}`);
    console.log(`  来客社名: ${reservation.client_name}`);
    console.log(`  人数: ${reservation.people_count || '未記入'}名`);
    console.log(`  日時: ${reservation.date} ${reservation.start_time}〜${reservation.end_time}`);
    return { success: true, demo: true };
  }

  try {
    const templateParams = {
      to_email: CONFIG.PRESIDENT_ROOM_EMAIL,
      room_name: '社長応接室',
      booker_name: reservation.booker_name,
      client_name: reservation.client_name,
      people_count: reservation.people_count || '未記入',
      date: reservation.date,
      start_time: reservation.start_time,
      end_time: reservation.end_time,
      reservation_datetime: `${reservation.date}（${getWeekdayJa(reservation.date)}） ${reservation.start_time}〜${reservation.end_time}`
    };

    const response = await emailjs.send(
      CONFIG.EMAILJS.SERVICE_ID,
      CONFIG.EMAILJS.TEMPLATE_ID,
      templateParams
    );

    console.log('✅ メール送信成功:', response);
    return { success: true, response };
  } catch (error) {
    console.error('❌ メール送信エラー:', error);
    return { success: false, error: error.message };
  }
}

// 曜日取得（日本語）
function getWeekdayJa(dateStr) {
  const weekdays = ['日', '月', '火', '水', '木', '金', '土'];
  const date = new Date(dateStr);
  return weekdays[date.getDay()];
}

console.log('📧 EmailJSモジュール読み込み完了');
