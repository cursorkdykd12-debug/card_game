/** 카드 아이콘 (쌍 단위) */
const CARD_ICONS = ['🐶', '🐱', '🐭', '🐹', '🐰', '🦊', '🐻', '🐼'];

/**
 * 난이도별 카드 쌍 수
 * @param {string} difficulty - 'easy' | 'medium' | 'hard'
 * @returns {number}
 */
export function getPairCount(difficulty) {
  const config = { easy: 4, medium: 6, hard: 8 };
  return config[difficulty] ?? 4;
}

/**
 * Fisher-Yates 셔플
 * @param {any[]} arr
 * @returns {any[]}
 */
function shuffle(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * 덱 생성 (쌍 단위로 카드 배열)
 * @param {string} difficulty
 * @returns {{ id: string, icon: string, pairId: string }[]}
 */
export function createDeck(difficulty) {
  const pairCount = getPairCount(difficulty);
  const icons = CARD_ICONS.slice(0, pairCount);

  const pairs = icons.flatMap((icon, idx) => [
    { id: `card-${idx}-a`, icon, pairId: `pair-${idx}` },
    { id: `card-${idx}-b`, icon, pairId: `pair-${idx}` },
  ]);

  return shuffle(pairs);
}
