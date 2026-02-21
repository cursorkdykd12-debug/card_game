/**
 * 카드 DOM 생성
 * @param {Object} card - { id, icon, pairId }
 * @param {boolean} isMatched
 * @returns {HTMLElement}
 */
export function createCardElement(card, isMatched = false) {
  const el = document.createElement('div');
  el.className = 'card' + (isMatched ? ' matched' : '');
  el.dataset.id = card.id;
  el.dataset.pairId = card.pairId;

  el.innerHTML = `
    <div class="card-inner">
      <div class="card-face">${card.icon}</div>
      <div class="card-back"></div>
    </div>
  `;

  return el;
}

/**
 * 그리드에 카드 렌더링 (순차 등장 애니메이션)
 * @param {HTMLElement} container
 * @param {Object[]} deck
 * @param {Function} onClick
 */
export function renderCards(container, deck, onClick) {
  container.innerHTML = '';
  container.className = 'card-grid ' + (deck.length <= 8 ? 'easy' : deck.length <= 12 ? 'medium' : 'hard');

  deck.forEach((card, index) => {
    const el = createCardElement(card);
    el.classList.add('card-enter');
    el.style.animationDelay = `${index * 0.04}s`;
    el.addEventListener('click', () => onClick(card, el));
    container.appendChild(el);

    // 애니메이션 종료 후 card-enter 제거 (재사용 시 깔끔하게)
    el.addEventListener('animationend', () => el.classList.remove('card-enter'), { once: true });
  });
}

/**
 * 카드 뒤집기 (flipped 클래스 추가)
 * @param {HTMLElement} cardEl
 */
export function flipCard(cardEl) {
  cardEl?.classList.add('flipped');
}

/**
 * 카드 뒤집기 해제
 * @param {HTMLElement} cardEl
 */
export function unflipCard(cardEl) {
  cardEl?.classList.remove('flipped');
}

/**
 * 매칭된 카드 표시 (열린 상태 유지 + 성공 애니메이션)
 * @param {HTMLElement[]} cardEls
 */
export function markMatched(cardEls) {
  cardEls.forEach(el => {
    if (!el) return;
    el.classList.add('matched');
    el.classList.add('flipped');
  });
}

/**
 * 불일치 카드에 흔들림 적용 후 제거
 * @param {HTMLElement[]} cardEls
 * @param {Function} callback - 애니메이션 종료 후 호출
 */
export function markMismatch(cardEls, callback) {
  const valid = cardEls.filter(Boolean);
  valid.forEach(el => el.classList.add('mismatch'));

  let called = false;
  const done = () => {
    if (called) return;
    called = true;
    valid.forEach(el => el.classList.remove('mismatch'));
    callback?.();
  };

  valid[0]?.addEventListener('animationend', done, { once: true });
  setTimeout(done, 520);
}
