// ============================================
// Supabase クライアント - DB操作
// ============================================

let supabaseClientClient;

// Supabase初期化
function initSupabase() {
  if (CONFIG.SUPABASE.URL === 'YOUR_SUPABASE_URL') {
    console.warn('⚠️ Supabaseが未設定です。デモモードで起動します。');
    return false;
  }

  try {
    supabaseClientClient = window.supabaseClient.createClient(
      CONFIG.SUPABASE.URL,
      CONFIG.SUPABASE.ANON_KEY
    );
    console.log('✅ Supabase接続成功');
    return true;
  } catch (error) {
    console.error('❌ Supabase接続エラー:', error);
    return false;
  }
}

// ============================================
// 予約データ操作
// ============================================

// 全予約取得
async function getAllReservations() {
  if (!supabaseClientClient) return [];
  
  try {
    const { data, error } = await supabaseClientClient
      .from('reservations')
      .select('*')
      .order('date', { ascending: true })
      .order('start_time', { ascending: true });
    
    if (error) throw error;
    return data || [];
  } catch (error) {
    console.error('予約取得エラー:', error);
    return [];
  }
}

// 特定日の予約取得
async function getReservationsByDate(date) {
  if (!supabaseClient) return [];
  
  try {
    const { data, error } = await supabaseClient
      .from('reservations')
      .select('*')
      .eq('date', date)
      .order('start_time', { ascending: true });
    
    if (error) throw error;
    return data || [];
  } catch (error) {
    console.error('予約取得エラー:', error);
    return [];
  }
}

// 期間で予約取得
async function getReservationsByDateRange(startDate, endDate) {
  if (!supabaseClient) return [];
  
  try {
    const { data, error } = await supabaseClient
      .from('reservations')
      .select('*')
      .gte('date', startDate)
      .lte('date', endDate)
      .order('date', { ascending: true })
      .order('start_time', { ascending: true });
    
    if (error) throw error;
    return data || [];
  } catch (error) {
    console.error('予約取得エラー:', error);
    return [];
  }
}

// 予約の重複チェック
async function checkConflict(roomName, date, startTime, endTime, excludeId = null) {
  if (!supabaseClient) return false;
  
  try {
    let query = supabaseClient
      .from('reservations')
      .select('*')
      .eq('room_name', roomName)
      .eq('date', date);
    
    if (excludeId) {
      query = query.neq('id', excludeId);
    }
    
    const { data, error } = await query;
    
    if (error) throw error;
    
    // 時刻重複チェック
    for (const reservation of data) {
      const resStart = reservation.start_time;
      const resEnd = reservation.end_time;
      
      // 重複判定
      if (
        (startTime >= resStart && startTime < resEnd) ||
        (endTime > resStart && endTime <= resEnd) ||
        (startTime <= resStart && endTime >= resEnd)
      ) {
        return true; // 重複あり
      }
    }
    
    return false; // 重複なし
  } catch (error) {
    console.error('重複チェックエラー:', error);
    return false;
  }
}

// 予約追加
async function addReservation(reservation) {
  if (!supabaseClient) {
    console.warn('⚠️ デモモードでは予約を保存できません');
    return { success: false, error: 'Supabaseが未設定です' };
  }
  
  try {
    // 重複チェック
    const hasConflict = await checkConflict(
      reservation.room_name,
      reservation.date,
      reservation.start_time,
      reservation.end_time
    );
    
    if (hasConflict) {
      return { success: false, error: '既に予約が入っています' };
    }
    
    const { data, error } = await supabaseClient
      .from('reservations')
      .insert([reservation])
      .select();
    
    if (error) throw error;
    
    console.log('✅ 予約追加成功:', data[0]);
    return { success: true, data: data[0] };
  } catch (error) {
    console.error('❌ 予約追加エラー:', error);
    return { success: false, error: error.message };
  }
}

// 予約削除（キャンセル）
async function deleteReservation(reservationId) {
  if (!supabaseClient) {
    console.warn('⚠️ デモモードでは削除できません');
    return { success: false };
  }
  
  try {
    // 削除前にデータ取得（ログ用）
    const { data: reservation, error: fetchError } = await supabaseClient
      .from('reservations')
      .select('*')
      .eq('id', reservationId)
      .single();
    
    if (fetchError) throw fetchError;
    
    // キャンセルログに追加
    await addCancellationLog(reservation);
    
    // 予約削除
    const { error: deleteError } = await supabaseClient
      .from('reservations')
      .delete()
      .eq('id', reservationId);
    
    if (deleteError) throw deleteError;
    
    console.log('✅ 予約削除成功');
    return { success: true };
  } catch (error) {
    console.error('❌ 予約削除エラー:', error);
    return { success: false, error: error.message };
  }
}

// ============================================
// キャンセルログ操作
// ============================================

// キャンセルログ追加
async function addCancellationLog(reservation) {
  if (!supabaseClient) return;
  
  try {
    const log = {
      reservation_id: reservation.id,
      room_name: reservation.room_name,
      date: reservation.date,
      start_time: reservation.start_time,
      end_time: reservation.end_time,
      booker_name: reservation.booker_name,
      client_name: reservation.client_name,
      people_count: reservation.people_count,
      cancelled_by: 'user'
    };
    
    const { error } = await supabaseClient
      .from('cancellation_logs')
      .insert([log]);
    
    if (error) throw error;
    
    console.log('✅ キャンセルログ追加成功');
  } catch (error) {
    console.error('❌ キャンセルログ追加エラー:', error);
  }
}

// キャンセルログ取得
async function getCancellationLogs(limit = 100) {
  if (!supabaseClient) return [];
  
  try {
    const { data, error } = await supabaseClient
      .from('cancellation_logs')
      .select('*')
      .order('cancelled_at', { ascending: false })
      .limit(limit);
    
    if (error) throw error;
    return data || [];
  } catch (error) {
    console.error('キャンセルログ取得エラー:', error);
    return [];
  }
}

// ============================================
// 統計データ
// ============================================

// 今月の予約件数
async function getMonthlyReservationCount() {
  if (!supabaseClient) return 0;
  
  try {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);
    
    const startDate = startOfMonth.toISOString().split('T')[0];
    const endDate = endOfMonth.toISOString().split('T')[0];
    
    const { data, error } = await supabaseClient
      .from('reservations')
      .select('id', { count: 'exact' })
      .gte('date', startDate)
      .lte('date', endDate);
    
    if (error) throw error;
    return data.length;
  } catch (error) {
    console.error('予約件数取得エラー:', error);
    return 0;
  }
}

// 今月のキャンセル数
async function getMonthlyCancellationCount() {
  if (!supabaseClient) return 0;
  
  try {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);
    
    const { data, error } = await supabaseClient
      .from('cancellation_logs')
      .select('id', { count: 'exact' })
      .gte('cancelled_at', startOfMonth.toISOString())
      .lte('cancelled_at', endOfMonth.toISOString());
    
    if (error) throw error;
    return data.length;
  } catch (error) {
    console.error('キャンセル数取得エラー:', error);
    return 0;
  }
}

// 稼働率計算
async function calculateUtilizationRate() {
  if (!supabaseClient) return 0;
  
  try {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);
    
    const startDate = startOfMonth.toISOString().split('T')[0];
    const endDate = endOfMonth.toISOString().split('T')[0];
    
    const reservations = await getReservationsByDateRange(startDate, endDate);
    
    // 稼働時間を計算（分単位）
    let totalMinutes = 0;
    reservations.forEach(res => {
      const start = res.start_time.split(':');
      const end = res.end_time.split(':');
      const startMinutes = parseInt(start[0]) * 60 + parseInt(start[1]);
      const endMinutes = parseInt(end[0]) * 60 + parseInt(end[1]);
      totalMinutes += (endMinutes - startMinutes);
    });
    
    // 営業日数計算（平日のみ）
    let workingDays = 0;
    let currentDate = new Date(startOfMonth);
    while (currentDate <= endOfMonth) {
      const dayOfWeek = currentDate.getDay();
      if (dayOfWeek >= 1 && dayOfWeek <= 5) {
        workingDays++;
      }
      currentDate.setDate(currentDate.getDate() + 1);
    }
    
    // 利用可能時間: 6部屋 × 11時間/日 × 営業日数 × 60分
    const availableMinutes = CONFIG.ROOMS.length * 11 * workingDays * 60;
    
    if (availableMinutes === 0) return 0;
    
    const rate = (totalMinutes / availableMinutes) * 100;
    return Math.round(rate * 10) / 10; // 小数点1桁
  } catch (error) {
    console.error('稼働率計算エラー:', error);
    return 0;
  }
}

// 人気部屋取得
async function getMostPopularRoom() {
  if (!supabaseClient) return '-';
  
  try {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);
    
    const startDate = startOfMonth.toISOString().split('T')[0];
    const endDate = endOfMonth.toISOString().split('T')[0];
    
    const reservations = await getReservationsByDateRange(startDate, endDate);
    
    // 部屋ごとの予約数をカウント
    const roomCounts = {};
    reservations.forEach(res => {
      roomCounts[res.room_name] = (roomCounts[res.room_name] || 0) + 1;
    });
    
    // 最多の部屋を取得
    let maxRoom = '-';
    let maxCount = 0;
    for (const [room, count] of Object.entries(roomCounts)) {
      if (count > maxCount) {
        maxCount = count;
        maxRoom = room;
      }
    }
    
    return maxRoom;
  } catch (error) {
    console.error('人気部屋取得エラー:', error);
    return '-';
  }
}

// ============================================
// リアルタイム購読
// ============================================

// 予約変更をリアルタイムで監視
function subscribeToReservations(callback) {
  if (!supabaseClient) return null;
  
  const subscription = supabaseClient
    .channel('reservations-changes')
    .on('postgres_changes', 
      { event: '*', schema: 'public', table: 'reservations' },
      (payload) => {
        console.log('📡 リアルタイム更新:', payload);
        callback(payload);
      }
    )
    .subscribe();
  
  console.log('📡 リアルタイム購読開始');
  return subscription;
}

// 初期化
console.log('🗄️ Supabaseクライアント読み込み完了');
