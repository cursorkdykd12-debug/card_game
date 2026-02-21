import { createDeck, getPairCount } from './game/deck.js';
import {
  setDifficulty,
  setDeck,
  resetState,
  getState,
  getMoves,
  getElapsedSeconds,
  startTimer,
  setTimerInterval,
  clearTimerInterval,
  getFlippedCards,
  addMatchedPair,
} from './game/state.js';
import { handleCardClick } from './game/match.js';
import { renderCards, flipCard, unflipCard, markMatched, markMismatch } from './ui/cards.js';
import { saveScore, getLeaderboard } from './supabase/scores.js';
import { isSupabaseConfigured } from './supabase/client.js';

// DOM elements
const difficultySelect = document.getElementById('difficultySelect');
const gameArea = document.getElementById('gameArea');
const cardGrid = document.getElementById('cardGrid');
const movesEl = document.getElementById('moves');
const timerEl = document.getElementById('timer');
const winOverlay = document.getElementById('winOverlay');
const winStats = document.getElementById('winStats');
const saveScoreBtn = document.getElementById('saveScoreBtn');
const playAgainBtn = document.getElementById('playAgainBtn');
const restartBtn = document.getElementById('restartBtn');
const leaderboardList = document.getElementById('leaderboardList');
const saveScoreForm = document.getElementById('saveScoreForm');
const playerNameInput = document.getElementById('playerNameInput');

let timerInterval = null;

function formatTime(seconds) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function updateStats() {
  movesEl.textContent = `이동: ${getMoves()}`;
  timerEl.textContent = formatTime(getElapsedSeconds());
}

function startGameTimer() {
  startTimer();
  timerInterval = setInterval(() => {
    timerEl.textContent = formatTime(getElapsedSeconds());
  }, 1000);
  setTimerInterval(timerInterval);
}

function initGame(difficulty) {
  resetState();
  setDifficulty(difficulty);

  const deck = createDeck(difficulty);
  setDeck(deck);

  difficultySelect.classList.add('hidden');
  gameArea.classList.remove('hidden');
  winOverlay.classList.add('hidden');

  movesEl.textContent = '이동: 0';
  timerEl.textContent = '00:00';
  startGameTimer();

  renderCards(cardGrid, deck, onCardClick);
}

function onCardClick(card, cardEl) {
  const state = getState();
  const isFlipped = cardEl.classList.contains('flipped');
  const isMatched = cardEl.classList.contains('matched');
  if (isFlipped || isMatched) return;

  const flipped = getFlippedCards();
  if (flipped.length >= 2) return;

  flipCard(cardEl);
  updateStats();

  handleCardClick(card, {
    onMatch: (matchedCards) => {
      const els = matchedCards.map(c => cardGrid.querySelector(`[data-id="${c.id}"]`));
      markMatched(els);
    },
    onMismatch: (mismatchedCards, clearCallback) => {
      const els = mismatchedCards.map(c => cardGrid.querySelector(`[data-id="${c.id}"]`));
      markMismatch(els, () => {
        els.forEach(unflipCard);
        clearCallback();
        updateStats();
      });
    },
    onWin: () => {
      clearTimerInterval();
      showWinOverlay();
    },
  });
}

function showWinOverlay() {
  const moves = getMoves();
  const time = getElapsedSeconds();
  winStats.textContent = `${moves}번의 이동으로 ${formatTime(time)} 만에 완료!`;

  saveScoreForm.classList.toggle('hidden', !isSupabaseConfigured());
  if (isSupabaseConfigured()) {
    saveScoreBtn.disabled = false;
    playerNameInput.value = '';
  }

  winOverlay.classList.remove('hidden');
}

function handleSaveScore() {
  const playerName = playerNameInput.value?.trim();
  if (!playerName) {
    alert('플레이어 이름을 입력해주세요.');
    playerNameInput.focus();
    return;
  }

  const moves = getMoves();
  saveScoreBtn.disabled = true;

  saveScore({ playerName, moves }).then(({ ok, error }) => {
    if (ok) {
      alert('점수가 저장되었습니다!');
      loadLeaderboard();
    } else {
      alert(error || '저장 실패');
      saveScoreBtn.disabled = false;
    }
  });
}

function handlePlayAgain() {
  winOverlay.classList.add('hidden');
  difficultySelect.classList.remove('hidden');
  gameArea.classList.add('hidden');
}

function formatDate(isoString) {
  if (!isoString) return '-';
  const d = new Date(isoString);
  return d.toLocaleDateString('ko-KR', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

async function loadLeaderboard() {
  const { data, error } = await getLeaderboard(10);

  if (error) {
    leaderboardList.innerHTML = `<li class="empty">${error}</li>`;
  } else if (!data?.length) {
    leaderboardList.innerHTML = '<li class="empty">아직 기록이 없습니다.</li>';
  } else {
    leaderboardList.innerHTML = data
      .map((row, i) => `
        <li>
          <span class="rank">${i + 1}</span>
          <div class="player-info">
            <span class="player-name">${escapeHtml(row.player_name || '익명')}</span>
            <span class="date">${formatDate(row.created_at)}</span>
          </div>
          <span>${row.moves}회</span>
        </li>
      `)
      .join('');
  }
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

// Event listeners
document.querySelectorAll('[data-difficulty]').forEach(btn => {
  btn.addEventListener('click', () => initGame(btn.dataset.difficulty));
});

restartBtn.addEventListener('click', () => initGame(getState().difficulty));
playAgainBtn.addEventListener('click', handlePlayAgain);
saveScoreBtn.addEventListener('click', handleSaveScore);

loadLeaderboard();
