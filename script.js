/* ==========================================================================
   A LETTER ACROSS THE DISTANCE · Interactive Postcard & Love Letter Logic
   --------------------------------------------------------------------------
   EDIT YOUR SPANISH LETTER BELOW — keep the exact wording you want!
   Every paragraph becomes real, selectable, mobile-readable HTML text.
   ========================================================================== */

const LETTER_CONFIG = {
  salutation: 'Para Maddyson,',
  pages: [
    {
      type: 'text',
      paragraphs: [
        'En este último día del año, me doy cuenta de que, entre tantas dificultades y momentos buenos, lo mejor que me ha pasado —lo más hermoso de mi vida— eres tú. Haber llegado a mi vida es mi mayor bendición.',
        'Te prometo que nunca te voy a soltar la mano, sin importar lo que pase. Te apoyaré siempre, en las buenas y en las malas. No permitiré que te falte nada; llevo dentro de mi todo para ti: el cuidado, la protección y el amor incondicional. Eres mía, solo mía, y yo soy solo tuyo. Te amo con toda mi alma.'
      ]
    },
    {
      type: 'text',
      paragraphs: [
        'En este último día del año, solo quiero darte las gracias de corazón…',
        'Gracias por llegar a mi vida y llenarla de luz.\nGracias por tu amor, por tu paciencia y por cada sonrisa que me regalas.\nGracias por quedarte a mi lado incluso en los días difíciles.\nGracias por ser mi paz, mi alegría y la mujer más especial de mi mundo.',
        'Eres mía, solo mía, y yo soy solo tuyo. Te amo con toda mi alma, hoy y siempre. ❤️\nGracias, mi amor, mi hermosa Maddyson, mi esposa.'
      ]
    },
    {
      type: 'photo',
      src: './assets/ankush.jpg',
      caption: 'Te amo, Maddyson ♡',
      sub: 'Siempre tuyo, Ankush · 31.12.2026',
      note: 'Gracias por llegar a mi vida y hacerme tan feliz. Para que siempre tengas un pedacito de mí contigo, sin importar la distancia. Te amo, mi esposa. ❤️'
    }
  ],
  signatureLead: 'Con todo mi amor,',
  signatureName: 'Ankush',
  postmarkDate: '31.12.2026'
};

/* ==========================================================================
   State Machine: POSTCARD_FRONT -> POSTCARD_OPENING -> LETTER_REVEAL
   ========================================================================== */
const STATES = {
  FRONT: 'POSTCARD_FRONT',
  OPENING: 'POSTCARD_OPENING',
  LETTER: 'LETTER_REVEAL'
};

const stage = document.getElementById('stage');
const stampHotspot = document.getElementById('stampHotspot');
const sealHotspot = document.getElementById('sealHotspot');
const openLetterBtn = document.getElementById('openLetterBtn');
const replayBtn = document.getElementById('replayBtn');
const soundToggle = document.getElementById('soundToggle');
const bgMusic = document.getElementById('bgMusic');
const letterSheet = document.getElementById('letterSheet');
const letterSalutation = document.getElementById('letterSalutation');
const letterBody = document.getElementById('letterBody');
const pagePrevBtn = document.getElementById('pagePrevBtn');
const pageIndicator = document.getElementById('pageIndicator');
const pageTurnBtn = document.getElementById('pageTurnBtn');
const signatureLead = document.getElementById('signatureLead');
const signatureName = document.getElementById('signatureName');
const postmarkDate = document.getElementById('postmarkDate');
const floatingPetals = document.getElementById('floatingPetals');

let currentState = STATES.FRONT;
let currentPage = 0;
let isAnimating = false;
let soundEnabled = false;
let userMuted = false;
let musicStarted = false;
let fadeTimer = null;
let audioCtx = null;

function setSoundUI(on) {
  soundEnabled = on;
  soundToggle.setAttribute('aria-pressed', String(on));
  soundToggle.title = on ? 'Music on (tap to mute)' : 'Music off (tap to play)';
}

function fadeMusicTo(targetVolume, durationMs = 1400) {
  if (!bgMusic) return;
  if (fadeTimer) {
    clearInterval(fadeTimer);
    fadeTimer = null;
  }
  const steps = 28;
  const interval = durationMs / steps;
  const startVol = bgMusic.volume;
  const delta = targetVolume - startVol;
  let step = 0;
  fadeTimer = setInterval(() => {
    step++;
    const v = startVol + delta * (step / steps);
    bgMusic.volume = Math.max(0, Math.min(1, v));
    if (step >= steps) {
      clearInterval(fadeTimer);
      fadeTimer = null;
      if (targetVolume === 0) bgMusic.pause();
    }
  }, interval);
}

function startMusicIfAllowed() {
  if (!bgMusic || userMuted) return;
  if (bgMusic.paused) {
    bgMusic.volume = 0;
    bgMusic.play().then(() => {
      musicStarted = true;
      setSoundUI(true);
      fadeMusicTo(0.85, 1800);
    }).catch(() => {});
  }
}

// Render active Spanish letter page (text pages 1-2 or vintage Polaroid photo page 3)
function renderLetterPage(pageIdx = 0) {
  currentPage = pageIdx;
  const totalPages = LETTER_CONFIG.pages.length;
  const pageData = LETTER_CONFIG.pages[pageIdx];

  letterSalutation.textContent = pageIdx === 0 ? (LETTER_CONFIG.salutation || '') : '';
  letterSalutation.style.display = pageIdx === 0 ? '' : 'none';
  letterBody.innerHTML = '';

  if (pageData.type === 'photo') {
    letterSheet.classList.add('page-is-photo');
    const wrap = document.createElement('div');
    wrap.className = 'polaroid-wrap';
    wrap.innerHTML = `
      <div class="polaroid-frame">
        <span class="polaroid-tape" aria-hidden="true"></span>
        <div class="polaroid-photo">
          <img src="${pageData.src}" alt="${pageData.caption}" draggable="false" />
        </div>
        <div class="polaroid-caption">${pageData.caption}</div>
        <div class="polaroid-sub">${pageData.sub}</div>
      </div>
      <p class="polaroid-note">${pageData.note}</p>
    `;
    letterBody.appendChild(wrap);
  } else {
    letterSheet.classList.remove('page-is-photo');
    pageData.paragraphs.forEach((text) => {
      const p = document.createElement('p');
      p.innerHTML = text.replace(/\n/g, '<br>');
      letterBody.appendChild(p);
    });
  }

  pageIndicator.textContent = `${pageIdx + 1} / ${totalPages}`;
  if (pageIdx === 0) {
    pagePrevBtn.classList.add('hidden');
    pageTurnBtn.textContent = 'Página 2 →';
  } else if (pageIdx === totalPages - 1) {
    pagePrevBtn.classList.remove('hidden');
    pageTurnBtn.textContent = '← Página 1';
  } else {
    pagePrevBtn.classList.remove('hidden');
    pageTurnBtn.textContent = `Página ${pageIdx + 2} →`;
  }

  signatureLead.textContent = LETTER_CONFIG.signatureLead;
  signatureName.innerHTML = `${LETTER_CONFIG.signatureName} <span class="sig-heart" aria-hidden="true">♡</span>`;
  postmarkDate.textContent = LETTER_CONFIG.postmarkDate;
}

function renderLetter() {
  renderLetterPage(0);
}

function goToPage(targetIdx) {
  const totalPages = LETTER_CONFIG.pages.length;
  const clamped = ((targetIdx % totalPages) + totalPages) % totalPages;
  playPaperSound(0.55, 0.045);
  letterBody.classList.remove('page-fade-in');
  letterBody.classList.add('page-fade-out');
  window.setTimeout(() => {
    renderLetterPage(clamped);
    const scroller = document.querySelector('.letter-scroll');
    if (scroller) scroller.scrollTop = 0;
    letterBody.classList.remove('page-fade-out');
    letterBody.classList.add('page-fade-in');
  }, 240);
}

function turnPage() {
  const totalPages = LETTER_CONFIG.pages.length;
  const nextPage = currentPage === totalPages - 1 ? 0 : currentPage + 1;
  goToPage(nextPage);
}

// Create delicate drifting rose petals on the sunlit wooden desk
function spawnPetals() {
  const count = 9;
  for (let i = 0; i < count; i++) {
    const el = document.createElement('span');
    el.className = 'petal';
    el.style.left = `${Math.random() * 100}%`;
    el.style.animationDuration = `${11 + Math.random() * 10}s`;
    el.style.animationDelay = `${Math.random() * -16}s`;
    el.style.transform = `scale(${0.7 + Math.random() * 0.65})`;
    floatingPetals.appendChild(el);
  }
}

// Soft synthesized paper-rustle & stamp tap foley (Web Audio API, no external MP3s!)
function ensureAudio() {
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (AudioContextClass) audioCtx = new AudioContextClass();
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
}

function playStampSound() {
  if (!soundEnabled) return;
  ensureAudio();
  if (!audioCtx) return;
  const now = audioCtx.currentTime;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(160, now);
  osc.frequency.exponentialRampToValueAtTime(52, now + 0.14);
  gain.gain.setValueAtTime(0.16, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.start(now);
  osc.stop(now + 0.16);
}

function playPaperSound(duration = 0.7, volume = 0.055) {
  if (!soundEnabled) return;
  ensureAudio();
  if (!audioCtx) return;
  const sampleCount = Math.floor(audioCtx.sampleRate * duration);
  const buffer = audioCtx.createBuffer(1, sampleCount, audioCtx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < sampleCount; i++) {
    data[i] = (Math.random() * 2 - 1) * Math.sin((i / sampleCount) * Math.PI);
  }
  const source = audioCtx.createBufferSource();
  source.buffer = buffer;

  const filter = audioCtx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(1100, audioCtx.currentTime);
  filter.Q.setValueAtTime(0.9, audioCtx.currentTime);

  const gain = audioCtx.createGain();
  gain.gain.setValueAtTime(volume, audioCtx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);

  source.connect(filter);
  filter.connect(gain);
  gain.connect(audioCtx.destination);
  source.start();
}

function setState(nextState, lockMs = 0) {
  currentState = nextState;
  stage.setAttribute('data-state', nextState);
  if (nextState === STATES.LETTER) {
    replayBtn.classList.remove('hidden');
  } else {
    replayBtn.classList.add('hidden');
  }
  if (lockMs > 0) {
    isAnimating = true;
    window.setTimeout(() => { isAnimating = false; }, lockMs);
  }
}

// STATE 1 -> STATE 2: Tap stamp or wax seal to physically unfold the postcard
function openPostcard(triggerEl) {
  if (isAnimating || currentState !== STATES.FRONT) return;
  isAnimating = true;
  if (triggerEl) triggerEl.classList.add('pressed');
  startMusicIfAllowed();
  playStampSound();

  window.setTimeout(() => {
    if (triggerEl) triggerEl.classList.remove('pressed');
    playPaperSound(0.95, 0.05);
    setState(STATES.OPENING, 1650);
  }, 260);
}

// STATE 2 -> STATE 3: Tap heart / "Read my letter" to reveal full readable stationery
function revealLetter() {
  if (isAnimating || currentState !== STATES.OPENING) return;
  playPaperSound(0.75, 0.05);
  setState(STATES.LETTER, 950);
}

// Replay: Smoothly close the postcard back to State 1
function replayExperience() {
  if (isAnimating || currentState === STATES.FRONT) return;
  playPaperSound(0.65, 0.045);
  const scroller = document.querySelector('.letter-scroll');
  if (scroller) scroller.scrollTop = 0;
  letterBody.classList.remove('page-fade-out', 'page-fade-in');
  renderLetterPage(0);
  setState(STATES.FRONT, 1500);
}

// Event Listeners
stampHotspot.addEventListener('click', () => openPostcard(stampHotspot));
sealHotspot.addEventListener('click', () => openPostcard(sealHotspot));
openLetterBtn.addEventListener('click', revealLetter);
pagePrevBtn.addEventListener('click', () => goToPage(currentPage - 1));
pageTurnBtn.addEventListener('click', turnPage);
replayBtn.addEventListener('click', replayExperience);

soundToggle.addEventListener('click', () => {
  if (!soundEnabled) {
    userMuted = false;
    setSoundUI(true);
    ensureAudio();
    if (bgMusic) {
      if (bgMusic.paused) {
        bgMusic.volume = 0;
        bgMusic.play().then(() => {
          musicStarted = true;
          fadeMusicTo(0.85, 900);
        }).catch(() => {});
      } else {
        fadeMusicTo(0.85, 600);
      }
    }
  } else {
    userMuted = true;
    setSoundUI(false);
    if (bgMusic && !bgMusic.paused) {
      fadeMusicTo(0, 500);
    }
  }
});

// Initialize
renderLetter();
spawnPetals();
