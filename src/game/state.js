/** 게임 상태 */
const state = {
  difficulty: 'easy',
  deck: [],
  flippedCards: [],
  matchedPairs: [],
  moves: 0,
  startTime: null,
  timerInterval: null,
};

export function getState() {
  return { ...state };
}

export function setDifficulty(difficulty) {
  state.difficulty = difficulty;
}

export function setDeck(deck) {
  state.deck = deck;
}

export function addFlippedCard(card) {
  if (state.flippedCards.length < 2 && !state.flippedCards.some(c => c.id === card.id)) {
    state.flippedCards.push(card);
  }
}

export function clearFlippedCards() {
  state.flippedCards = [];
}

export function getFlippedCards() {
  return [...state.flippedCards];
}

export function addMatchedPair(pairId) {
  if (!state.matchedPairs.includes(pairId)) {
    state.matchedPairs.push(pairId);
  }
}

export function incrementMoves() {
  state.moves++;
  return state.moves;
}

export function getMoves() {
  return state.moves;
}

export function startTimer() {
  state.startTime = Date.now();
  return state.startTime;
}

export function getElapsedSeconds() {
  if (!state.startTime) return 0;
  return Math.floor((Date.now() - state.startTime) / 1000);
}

export function setTimerInterval(fn) {
  state.timerInterval = fn;
}

export function clearTimerInterval() {
  if (state.timerInterval) {
    clearInterval(state.timerInterval);
    state.timerInterval = null;
  }
}

export function isGameWon() {
  const pairCount = state.deck.length / 2;
  return state.matchedPairs.length === pairCount;
}

export function resetState() {
  state.deck = [];
  state.flippedCards = [];
  state.matchedPairs = [];
  state.moves = 0;
  state.startTime = null;
  clearTimerInterval();
}
