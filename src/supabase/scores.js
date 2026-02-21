import { supabase, isSupabaseConfigured } from './client.js';

/**
 * 점수 저장 (card_flip_scores 테이블)
 * @param {Object} params - { playerName, moves }
 * @returns {Promise<{ ok: boolean, error?: string }>}
 */
export async function saveScore({ playerName, moves }) {
  if (!isSupabaseConfigured()) {
    return { ok: false, error: 'Supabase가 설정되지 않았습니다.' };
  }

  const { error } = await supabase.from('card_flip_scores').insert({
    player_name: playerName,
    moves,
  });

  if (error) return { ok: false, error: error.message };
  return { ok: true };
}

/**
 * 리더보드 조회 (이동 횟수 기준 상위 N개)
 * @param {number} limit
 * @returns {Promise<{ data: Array, error?: string }>}
 */
export async function getLeaderboard(limit = 10) {
  if (!isSupabaseConfigured()) {
    return { data: [], error: 'Supabase가 설정되지 않았습니다.' };
  }

  const { data, error } = await supabase
    .from('card_flip_scores')
    .select('player_name, moves, created_at')
    .order('moves', { ascending: true })
    .limit(limit);

  if (error) return { data: [], error: error.message };
  return { data: data || [] };
}
