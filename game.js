const SYMBOLS = ['💎', '7️⃣', '🍀', '⭐', '🍇', '🍋', '🍒'];

const PAYOUTS = {
  '💎💎💎': 50,
  '7️⃣7️⃣7️⃣': 30,
  '🍀🍀🍀': 20,
  '⭐⭐⭐': 15,
  '🍇🍇🍇': 10,
  '🍋🍋🍋': 8,
  '🍒🍒🍒': 5,
};

const BET_OPTIONS = [5, 10, 25, 50, 100];
let betIndex = 1;
let balance = 1000;
let spinning = false;

const balanceEl = document.getElementById('balance');
const betEl = document.getElementById('bet');
const lastWinEl = document.getElementById('lastWin');
const spinBtn = document.getElementById('spinBtn');
const winBanner = document.getElementById('winBanner');
const betUpBtn = document.getElementById('betUp');
const betDownBtn = document.getElementById('betDown');
const maxBetBtn = document.getElementById('maxBet');
const screenEl = document.querySelector('.screen');
const machineEl = document.querySelector('.machine');
const spinText = document.querySelector('.spin-text');
const spinSub = document.querySelector('.spin-sub');

function randSym() {
  return SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)];
}

function makeSymbolEl(sym) {
  const div = document.createElement('div');
  div.className = 'reel-symbol';
  div.textContent = sym;
  return div;
}

function buildSpinStrip(finalSymbol) {
  const stripSymbols = [];
  const baseLength = 52 + Math.floor(Math.random() * 9);

  for (let i = 0; i < baseLength; i++) {
    stripSymbols.push(randSym());
  }

  const stopIndex = baseLength - 5;
  stripSymbols[stopIndex] = finalSymbol;

  return { stripSymbols, stopIndex };
}

function getSymbolHeight(stripEl) {
  const symbolEl = stripEl.querySelector('.reel-symbol');
  return symbolEl ? symbolEl.offsetHeight : 100;
}

function setReelFinal(stripId, centerSym, topSym = randSym(), bottomSym = randSym()) {
  const strip = document.getElementById(stripId);
  strip.style.animation = 'none';
  strip.style.transform = 'translateY(0)';
  strip.innerHTML = '';

  [topSym, centerSym, bottomSym].forEach(sym => {
    strip.appendChild(makeSymbolEl(sym));
  });
}

function spinReel(stripId, finalSymbol, totalTime) {
  return new Promise(resolve => {
    const strip = document.getElementById(stripId);
    const reelEl = document.getElementById(stripId.replace('strip', 'reel'));

    const { stripSymbols, stopIndex } = buildSpinStrip(finalSymbol);

    strip.innerHTML = '';
    stripSymbols.forEach(sym => strip.appendChild(makeSymbolEl(sym)));

    const symbolHeight = getSymbolHeight(strip);
    const reelHeight = reelEl.clientHeight || symbolHeight * 3;
    const stripHeight = symbolHeight * stripSymbols.length;
    const maxOffset = Math.max(0, stripHeight - reelHeight);

    const rawStartOffset = Math.random() * symbolHeight * 2;
    const rawEndOffset = (stopIndex - 1) * symbolHeight;

    const endOffset = Math.min(rawEndOffset, maxOffset);
    const startOffset = Math.min(rawStartOffset, Math.max(0, endOffset - symbolHeight * 6));
    const distance = Math.max(endOffset - startOffset, symbolHeight * 6);

    const kf1 = startOffset;
    const kf2 = startOffset + distance * 0.18;
    const kf3 = startOffset + distance * 0.82;

    strip.classList.add('reel-blur');

    const animation = strip.animate(
      [
        { transform: `translateY(-${kf1}px)`, offset: 0 },
        { transform: `translateY(-${kf2}px)`, offset: 0.2 },
        { transform: `translateY(-${kf3}px)`, offset: 0.78 },
        { transform: `translateY(-${endOffset}px)`, offset: 1 },
      ],
      {
        duration: totalTime,
        easing: 'cubic-bezier(0.08, 0.86, 0.2, 1)',
      }
    );

    let finished = false;
    const finalize = () => {
      if (finished) return;
      finished = true;
      animation.cancel();
      strip.classList.remove('reel-blur');

      const topSym = stripSymbols[stopIndex - 1] || randSym();
      const midSym = stripSymbols[stopIndex] || finalSymbol;
      const botSym = stripSymbols[stopIndex + 1] || randSym();

      setReelFinal(stripId, midSym, topSym, botSym);

      reelEl.classList.add('reel-stop-bounce');
      reelEl.addEventListener(
        'animationend',
        () => reelEl.classList.remove('reel-stop-bounce'),
        { once: true }
      );

      resolve();
    };

    animation.onfinish = finalize;
    animation.oncancel = finalize;
    setTimeout(finalize, totalTime + 250);
  });
}

function initReels() {
  ['strip1', 'strip2', 'strip3'].forEach(id => setReelFinal(id, randSym()));
}

function pickResult() {
  return [0, 1, 2].map(() => randSym());
}

function calcPayout(result, bet) {
  const key = result.join('');
  if (PAYOUTS[key]) return bet * PAYOUTS[key];

  const [a, b, c] = result;
  if (a === b || b === c || a === c) return bet * 2;

  return 0;
}

function animateNum(el, from, to, duration = 700) {
  const start = performance.now();

  function step(now) {
    const t = Math.min((now - start) / duration, 1);
    el.textContent = Math.round(from + (to - from) * t);
    if (t < 1) requestAnimationFrame(step);
    else el.textContent = to;
  }

  requestAnimationFrame(step);
}

function flashScreen() {
  screenEl.classList.remove('flash');
  void screenEl.offsetWidth;
  screenEl.classList.add('flash');
  screenEl.addEventListener('animationend', () => screenEl.classList.remove('flash'), { once: true });
}

function shakeScreen() {
  machineEl.classList.remove('machine-shake');
  void machineEl.offsetWidth;
  machineEl.classList.add('machine-shake');
  machineEl.addEventListener('animationend', () => machineEl.classList.remove('machine-shake'), { once: true });
}

function showCoins(count) {
  for (let i = 0; i < count; i++) {
    setTimeout(() => {
      const c = document.createElement('div');
      c.className = 'coin';
      c.textContent = '🪙';
      c.style.left = `${5 + Math.random() * 90}vw`;
      c.style.top = '-30px';
      c.style.animationDuration = `${0.85 + Math.random() * 0.7}s`;
      document.body.appendChild(c);
      c.addEventListener('animationend', () => c.remove());
    }, i * 65);
  }
}

function highlightWinners(result) {
  const wrappers = ['reel1', 'reel2', 'reel3'].map(id =>
    document.getElementById(id).closest('.reel-wrapper')
  );
  wrappers.forEach(w => w.classList.remove('winner'));

  if (result[0] === result[1] && result[1] === result[2]) {
    wrappers.forEach(w => w.classList.add('winner'));
    return;
  }

  if (result[0] === result[1]) {
    wrappers[0].classList.add('winner');
    wrappers[1].classList.add('winner');
  }
  if (result[1] === result[2]) {
    wrappers[1].classList.add('winner');
    wrappers[2].classList.add('winner');
  }
  if (result[0] === result[2]) {
    wrappers[0].classList.add('winner');
    wrappers[2].classList.add('winner');
  }
}

function setControls(enabled) {
  spinBtn.disabled = !enabled;
  betUpBtn.disabled = !enabled;
  betDownBtn.disabled = !enabled;
  maxBetBtn.disabled = !enabled;
}

function setBanner(text, cls) {
  winBanner.textContent = text;
  winBanner.className = `win-banner${cls ? ` ${cls}` : ''}`;
}

async function spin() {
  if (spinning) return;

  const bet = BET_OPTIONS[betIndex];
  if (balance < bet) {
    setBanner('⚠️ אין מספיק יתרה!', '');
    return;
  }

  spinning = true;
  setControls(false);
  setBanner('', '');
  lastWinEl.textContent = '0';
  document.querySelectorAll('.reel-wrapper').forEach(w => w.classList.remove('winner'));

  balance -= bet;
  balanceEl.textContent = balance;

  flashScreen();
  spinBtn.classList.add('spinning-state');
  spinText.textContent = '●●●';
  spinSub.textContent = '';

  const result = pickResult();
  const stopTimes = [1400, 2050, 2700];

  try {
    await Promise.all([
      spinReel('strip1', result[0], stopTimes[0]),
      spinReel('strip2', result[1], stopTimes[1]),
      spinReel('strip3', result[2], stopTimes[2]),
    ]);

    const payout = calcPayout(result, bet);

    if (payout > 0) {
      const prev = balance;
      balance += payout;
      animateNum(balanceEl, prev, balance);
      animateNum(lastWinEl, 0, payout, 500);
      highlightWinners(result);

      if (payout >= bet * 20) {
        setBanner('🎉 JACKPOT! 🎉', 'jackpot');
        shakeScreen();
        showCoins(24);
      } else if (payout >= bet * 8) {
        setBanner('🏆 BIG WIN! 🏆', 'bigwin');
        shakeScreen();
        showCoins(14);
      } else {
        setBanner(`✨ זכית ${payout}₪!`, 'smallwin');
        showCoins(6);
      }
    } else {
      setBanner('נסה שוב…', '');
    }
  } finally {
    spinning = false;
    spinBtn.classList.remove('spinning-state');
    spinText.textContent = 'SPIN';
    spinSub.textContent = 'לחץ SPACE';
    setControls(true);
  }
}

betUpBtn.addEventListener('click', () => {
  if (betIndex < BET_OPTIONS.length - 1) {
    betIndex++;
    betEl.textContent = BET_OPTIONS[betIndex];
  }
});

betDownBtn.addEventListener('click', () => {
  if (betIndex > 0) {
    betIndex--;
    betEl.textContent = BET_OPTIONS[betIndex];
  }
});

maxBetBtn.addEventListener('click', () => {
  betIndex = BET_OPTIONS.length - 1;
  betEl.textContent = BET_OPTIONS[betIndex];
});

spinBtn.addEventListener('click', spin);

document.addEventListener('keydown', e => {
  if ((e.code === 'Space' || e.code === 'Enter') && !e.target.closest('button')) {
    e.preventDefault();
    spin();
  }
});

initReels();
