import {
  addFlippedCard,
  getFlippedCards,
  clearFlippedCards,
  addMatchedPair,
  incrementMoves,
  isGameWon,
} from './state.js';

/**
 * 두 카드가 같은 쌍인지 확인
 * @param {Object} card1
 * @param {Object} card2
 * @returns {boolean}
 */
function isMatch(card1, card2) {
  return card1?.pairId === card2?.pairId;
}

/**
 * 카드 클릭 시 매칭 처리
 * @param {Object} card - 클릭된 카드
 * @param {Object} callbacks - { onMatch, onMismatch, onWin }
 * @returns {boolean} - 카드가 뒤집혔는지
 */
export function handleCardClick(card, callbacks = {}) {
  const { onMatch, onMismatch, onWin } = callbacks;

  addFlippedCard(card);
  const flipped = getFlippedCards();

  if (flipped.length !== 2) return true;

  incrementMoves();

  if (isMatch(flipped[0], flipped[1])) {
    addMatchedPair(flipped[0].pairId);
    clearFlippedCards();
    onMatch?.(flipped);

    if (isGameWon()) {
      onWin?.();
    }
    return true;
  }

  // 불일치 → 잠시 후 뒤집기
  onMismatch?.(flipped, () => clearFlippedCards());
  return true;
}
