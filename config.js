// ============================================
// 応接室予約システム - 設定ファイル
// ============================================

// ⚠️ セットアップ時に必ず設定してください ⚠️

const CONFIG = {
  // Supabase設定
  SUPABASE: {
    URL: 'YOUR_SUPABASE_URL',          // 例: https://xxxxxxxxxxxxx.supabase.co
    ANON_KEY: 'YOUR_SUPABASE_ANON_KEY' // Supabaseのanon public key
  },

  // EmailJS設定
  EMAILJS: {
    PUBLIC_KEY: 'YOUR_EMAILJS_PUBLIC_KEY',   // EmailJSのPublic Key
    SERVICE_ID: 'YOUR_EMAILJS_SERVICE_ID',   // EmailJSのService ID
    TEMPLATE_ID: 'YOUR_EMAILJS_TEMPLATE_ID'  // EmailJSのTemplate ID
  },

  // 管理者パスワード
  ADMIN_PASSWORD: 'Shinwa_417',

  // 部屋設定
  ROOMS: [
    '社長応接室',
    '応接１',
    '応接２',
    '応接３',
    '会議室',
    'エントランス'
  ],

  // 部屋カラー
  ROOM_COLORS: {
    '社長応接室': '#dc2626',
    '応接１': '#2563eb',
    '応接２': '#16a34a',
    '応接３': '#d97706',
    '会議室': '#7c3aed',
    'エントランス': '#db2777'
  },

  // 予約時間設定（7:00〜18:00、30分刻み）
  TIME_RANGE: {
    START: '07:00',
    END: '18:00',
    INTERVAL: 30 // 分
  },

  // 予約可能日付範囲
  DATE_RANGE: {
    START: '2026-03-01',
    END: '2030-12-31'
  },

  // 社長応接室予約時の通知先メールアドレス
  PRESIDENT_ROOM_EMAIL: 'soumu@shinwa417.co.jp',

  // 平日のみ予約可能（月〜金）
  WEEKDAYS_ONLY: true
};

// 時刻スロット生成（7:00〜18:00、30分刻み）
function generateTimeSlots() {
  const slots = [];
  let hour = 7;
  let minute = 0;

  while (hour < 18 || (hour === 18 && minute === 0)) {
    const timeStr = `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
    slots.push(timeStr);
    
    minute += 30;
    if (minute >= 60) {
      minute = 0;
      hour++;
    }
  }
  
  return slots;
}

CONFIG.TIME_SLOTS = generateTimeSlots();

// 設定の検証
function validateConfig() {
  const warnings = [];

  if (CONFIG.SUPABASE.URL === 'YOUR_SUPABASE_URL') {
    warnings.push('⚠️ Supabase URLが設定されていません');
  }

  if (CONFIG.SUPABASE.ANON_KEY === 'YOUR_SUPABASE_ANON_KEY') {
    warnings.push('⚠️ Supabase ANON KEYが設定されていません');
  }

  if (CONFIG.EMAILJS.PUBLIC_KEY === 'YOUR_EMAILJS_PUBLIC_KEY') {
    warnings.push('⚠️ EmailJS Public Keyが設定されていません');
  }

  if (warnings.length > 0) {
    console.warn('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.warn('🚨 設定の警告:');
    warnings.forEach(w => console.warn(w));
    console.warn('📖 詳細は SETUP.md をご覧ください');
    console.warn('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  } else {
    console.log('✅ 設定ファイルの検証完了');
  }
}

// 初期化時に検証を実行
validateConfig();

console.log('📝 設定ファイル読み込み完了');
console.log(`📅 予約可能日付: ${CONFIG.DATE_RANGE.START} 〜 ${CONFIG.DATE_RANGE.END}`);
console.log(`⏰ 予約時間: ${CONFIG.TIME_RANGE.START} 〜 ${CONFIG.TIME_RANGE.END} (${CONFIG.TIME_RANGE.INTERVAL}分刻み)`);
console.log(`🏢 部屋数: ${CONFIG.ROOMS.length}部屋`);
