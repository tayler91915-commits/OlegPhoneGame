// ==================== ЗВУКОВОЙ ДВИЖОК (SFX + 8-БИТ ГОЛОСА + АССЕТЫ) ====================

let audioCtx = null;
let ringtoneTimer = null;
let voiceTimers = [];

function getAudioCtx() {
  if (!audioCtx) {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (Ctx) audioCtx = new Ctx();
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  return audioCtx;
}

function playTone(freq, duration, type = 'sine', vol = 0.12, delay = 0) {
  if (!state || !state.sfxEnabled) return;
  const ctx = getAudioCtx();
  if (!ctx) return;
  const now = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  gain.gain.setValueAtTime(vol, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration);
}

const SFX = {
  click() { playTone(620, 0.045, 'triangle', 0.08); },
  prompt() {
    playTone(440, 0.05, 'square', 0.06, 0);
    playTone(660, 0.07, 'square', 0.06, 0.05);
  },
  push() {
    playTone(880, 0.09, 'sine', 0.11, 0);
    playTone(1174, 0.14, 'sine', 0.11, 0.09);
  },
  money() {
    playTone(987, 0.08, 'sine', 0.13, 0);
    playTone(1318, 0.18, 'sine', 0.13, 0.08);
  },
  bugAlert() {
    playTone(220, 0.14, 'sawtooth', 0.12, 0);
    playTone(165, 0.22, 'sawtooth', 0.12, 0.14);
  },
  bugFix() {
    playTone(720, 0.06, 'triangle', 0.1, 0);
    playTone(1040, 0.08, 'triangle', 0.1, 0.05);
  },
  error() { playTone(150, 0.18, 'sawtooth', 0.13, 0); },
  tick(isTarget) { playTone(isTarget ? 1200 : 520, 0.04, 'square', isTarget ? 0.12 : 0.05); },
  win() {
    playTone(523, 0.1, 'triangle', 0.14, 0);
    playTone(659, 0.1, 'triangle', 0.14, 0.1);
    playTone(784, 0.12, 'triangle', 0.14, 0.2);
    playTone(1046, 0.28, 'triangle', 0.16, 0.32);
  },
  brick() {
    playTone(300, 0.16, 'sawtooth', 0.14, 0);
    playTone(210, 0.2, 'sawtooth', 0.14, 0.16);
    playTone(110, 0.4, 'sawtooth', 0.15, 0.36);
  },
  knock() {
    playTone(110, 0.1, 'triangle', 0.22, 0);
    playTone(95, 0.1, 'triangle', 0.22, 0.18);
    playTone(105, 0.12, 'triangle', 0.24, 0.36);
  },
  punch() {
    playTone(160, 0.07, 'sawtooth', 0.18, 0);
    playTone(85, 0.09, 'triangle', 0.2, 0.03);
  },
  heavyHit() {
    playTone(190, 0.09, 'sawtooth', 0.24, 0);
    playTone(65, 0.18, 'square', 0.22, 0.04);
  },
  block() {
    playTone(520, 0.06, 'triangle', 0.16, 0);
    playTone(780, 0.08, 'sine', 0.14, 0.04);
  },
  hurt() {
    playTone(130, 0.14, 'sawtooth', 0.22, 0);
    playTone(80, 0.2, 'sawtooth', 0.2, 0.08);
  },
  startRingtone() {
    this.stopRingtone();
    const ring = () => {
      playTone(800, 0.12, 'sine', 0.12, 0);
      playTone(1000, 0.12, 'sine', 0.12, 0.14);
      playTone(800, 0.12, 'sine', 0.12, 0.28);
      playTone(1000, 0.12, 'sine', 0.12, 0.42);
    };
    ring();
    ringtoneTimer = setInterval(ring, 1800);
  },
  stopRingtone() {
    if (ringtoneTimer) {
      clearInterval(ringtoneTimer);
      ringtoneTimer = null;
    }
  }
};

// Характерные 8-битные голоса для каждого персонажа
const VOICE_8BIT_PROFILES = {
  // Грубый низкий рычащий голос коллекторов
  collector: {
    wave: 'sawtooth',
    baseFreq: 112,
    range: 42,
    stepMs: 92,
    dur: 0.072,
    slide: -24,
    filterHz: 680,
    vol: 0.12
  },
  // Мягкий, тёплый, певучий голос Мамы
  mama: {
    wave: 'triangle',
    baseFreq: 455,
    range: 110,
    stepMs: 78,
    dur: 0.064,
    slide: 30,
    filterHz: 2400,
    vol: 0.13
  },
  // Высокий, быстрый, эмоциональный голос Жены Лены
  wife: {
    wave: 'square',
    baseFreq: 540,
    range: 195,
    stepMs: 58,
    dur: 0.048,
    slide: 48,
    filterHz: 2600,
    vol: 0.085
  },
  // Глубокий, неспешный, хрипловатый бас Бати
  dad: {
    wave: 'square',
    baseFreq: 158,
    range: 36,
    stepMs: 108,
    dur: 0.082,
    slide: -14,
    filterHz: 760,
    vol: 0.1
  },
  // Шустрый, прыгающий, весёлый голос Димона
  dimon: {
    wave: 'square',
    baseFreq: 310,
    range: 155,
    stepMs: 54,
    dur: 0.044,
    slide: 22,
    filterHz: 1900,
    vol: 0.09
  },
  // Чёткий, деловой, ровный голос Заказчика Артура
  artur: {
    wave: 'triangle',
    baseFreq: 255,
    range: 65,
    stepMs: 68,
    dur: 0.052,
    slide: -8,
    filterHz: 1500,
    vol: 0.12
  },
  // Системный чиптюн-голос Олега / ОлегOS
  system: {
    wave: 'square',
    baseFreq: 370,
    range: 90,
    stepMs: 60,
    dur: 0.046,
    slide: 12,
    filterHz: 1800,
    vol: 0.085
  }
};

VOICE_8BIT_PROFILES.family = VOICE_8BIT_PROFILES.mama;
VOICE_8BIT_PROFILES.friend = VOICE_8BIT_PROFILES.dimon;
VOICE_8BIT_PROFILES.work = VOICE_8BIT_PROFILES.artur;

function stopVoice() {
  for (let i = 0; i < voiceTimers.length; i++) {
    clearTimeout(voiceTimers[i]);
  }
  voiceTimers = [];
  if (window.AndroidTTS && typeof window.AndroidTTS.stop === 'function') {
    window.AndroidTTS.stop();
  }
}

function play8BitSyllable(prof, seed, isAccent) {
  if (!state || !state.voiceEnabled) return;
  const ctx = getAudioCtx();
  if (!ctx) return;

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const filter = ctx.createBiquadFilter();
  const gain = ctx.createGain();

  // Квантованный 8-битный шаг по высоте на основе символа текста
  const steps = 6;
  const stepIdx = Math.abs(seed) % steps;
  const jitter = (Math.random() - 0.5) * 14;
  const startFreq = Math.max(65, prof.baseFreq + (stepIdx / (steps - 1)) * prof.range + (isAccent ? 35 : 0) + jitter);
  const endFreq = Math.max(55, startFreq + prof.slide);

  osc.type = prof.wave;
  osc.frequency.setValueAtTime(startFreq, now);
  osc.frequency.exponentialRampToValueAtTime(endFreq, now + prof.dur);

  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(prof.filterHz, now);

  gain.gain.setValueAtTime(0.001, now);
  gain.gain.linearRampToValueAtTime(prof.vol, now + 0.008);
  gain.gain.exponentialRampToValueAtTime(0.001, now + prof.dur);

  osc.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + prof.dur + 0.01);
}

function speakVoice(who, text) {
  if (!state || !state.voiceEnabled) return;
  stopVoice();

  const prof = VOICE_8BIT_PROFILES[who] || VOICE_8BIT_PROFILES.system;
  const raw = String(text || 'бип буп')
    .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, '')
    .trim();

  if (!raw) return;

  // Генерируем 7..18 характерных 8-битных слогов с паузами на пробелах и знаках препинания
  const maxBlips = Math.min(18, Math.max(7, Math.floor(raw.length / 3)));
  let tMs = 0;
  let blips = 0;

  for (let i = 0; i < raw.length && blips < maxBlips; i++) {
    const ch = raw[i];
    if (ch === ' ') {
      tMs += Math.floor(prof.stepMs * 0.45);
      continue;
    }
    if (ch === ',' || ch === '.' || ch === '!' || ch === '?') {
      tMs += Math.floor(prof.stepMs * 1.1);
      continue;
    }
    // Пропускаем часть букв, чтобы звучало именно как слоги речи
    if (i % 2 === 1 && blips > 0) continue;

    const code = ch.charCodeAt(0) + i * 7;
    const isAccent = raw[i + 1] === '!' || raw[i + 1] === '?' || ch === ch.toUpperCase();
    const delay = tMs;

    const tid = setTimeout(() => {
      play8BitSyllable(prof, code, isAccent);
    }, delay);
    voiceTimers.push(tid);

    blips++;
    tMs += prof.stepMs + (code % 3) * 10;
  }
}

function playPixel6Meme() {
  if (!state || (!state.sfxEnabled && !state.voiceEnabled)) return;
  stopVoice();
  if (window.AndroidTTS && typeof window.AndroidTTS.playAssetSound === 'function') {
    const candidates = ['pixel6.mp4', 'pixel6.mp3', 'video_1.mp4'];
    for (let i = 0; i < candidates.length; i++) {
      if (window.AndroidTTS.playAssetSound(candidates[i])) return;
    }
  }
  try {
    const audio = new Audio('pixel6.mp4');
    audio.play().catch(() => speakVoice('system', 'Пиксель шесть!'));
  } catch (e) {
    speakVoice('system', 'Пиксель шесть!');
  }
}

// ==================== КОЛЛЕКТОРЫ ДЛЯ ЕЖЕДНЕВНЫХ ДРАК ====================

const COLLECTOR_FIGHTERS = [
  {
    name: '🤬 Коллектор Игорь',
    baseHp: 90,
    baseDmg: 12,
    speed: 1.55,
    color: 0x1e293b,
    accentColor: 0xef4444,
    hatType: 'beanie',
    archetype: 'brawler',
    shout: 'Эй Олег открывай!'
  },
  {
    name: '💪 Славик «Вышибала»',
    baseHp: 118,
    baseDmg: 15,
    speed: 1.65,
    color: 0x7f1d1d,
    accentColor: 0xf59e0b,
    hatType: 'bald',
    archetype: 'tank',
    shout: 'Гони деньги за микрозайм!'
  },
  {
    name: '🕶️ Арсен из МФО',
    baseHp: 132,
    baseDmg: 17,
    speed: 1.82,
    color: 0x3b0764,
    accentColor: 0xa855f7,
    hatType: 'cap',
    archetype: 'fast',
    shout: 'Забираем телефоны с полки!'
  },
  {
    name: '👹 Бригадир Вован',
    baseHp: 160,
    baseDmg: 20,
    speed: 1.75,
    color: 0x064e3b,
    accentColor: 0xfbbf24,
    hatType: 'ushanka',
    archetype: 'boss',
    shout: 'Просрочка по кредитам!'
  }
];

// ==================== КАТАЛОГ ТЕЛЕФОНОВ (51 МОДЕЛЬ) ====================

const PHONES_CATALOG = [
  // Samsung (11)
  { id: 'sam_a36', brand: 'Samsung', model: 'Galaxy A36 5G', price: 28000, chip: 'Snapdragon 6 Gen 3', cam: '50 МП OIS', bonus: 4, prestige: 8, color: '#64748b', style: 'cam-strip', wp: 'wp-1' },
  { id: 'sam_a56', brand: 'Samsung', model: 'Galaxy A56 5G', price: 41000, chip: 'Exynos 1580', cam: '50 МП + Металл', bonus: 6, prestige: 12, color: '#38bdf8', style: 'cam-strip', wp: 'wp-1' },
  { id: 'sam_s23u', brand: 'Samsung', model: 'Galaxy S23 Ultra', price: 69000, chip: 'Snapdragon 8 Gen 2', cam: '200 МП 10x Zoom', bonus: 11, prestige: 22, color: '#14532d', style: 'cam-strip', wp: 'wp-3' },
  { id: 'sam_s24fe', brand: 'Samsung', model: 'Galaxy S24 FE', price: 52000, chip: 'Exynos 2400e', cam: '50 МП + 3x Tele', bonus: 8, prestige: 16, color: '#3b82f6', style: 'cam-strip', wp: 'wp-1' },
  { id: 'sam_s24u', brand: 'Samsung', model: 'Galaxy S24 Ultra', price: 94000, chip: 'Snapdragon 8 Gen 3', cam: 'Титан + S-Pen', bonus: 16, prestige: 32, color: '#94a3b8', style: 'cam-strip', wp: 'wp-5' },
  { id: 'sam_s25', brand: 'Samsung', model: 'Galaxy S25', price: 86000, chip: 'Snapdragon 8 Elite', cam: 'Компакт флагман', bonus: 15, prestige: 30, color: '#2563eb', style: 'cam-strip', wp: 'wp-1' },
  { id: 'sam_s25e', brand: 'Samsung', model: 'Galaxy S25 Edge', price: 118000, chip: 'Snapdragon 8 Elite', cam: '200 МП Slim 5.8мм', bonus: 22, prestige: 44, color: '#cbd5e1', style: 'cam-strip', wp: 'wp-1' },
  { id: 'sam_s25u', brand: 'Samsung', model: 'Galaxy S25 Ultra', price: 138000, chip: 'Snapdragon 8 Elite', cam: '200 МП + AI Pro', bonus: 30, prestige: 60, color: '#334155', style: 'cam-strip', wp: 'wp-5' },
  { id: 'sam_s26', brand: 'Samsung', model: 'Galaxy S26', price: 112000, chip: 'Snapdragon 8 Elite 2', cam: '50 МП ProVisual', bonus: 24, prestige: 48, color: '#60a5fa', style: 'cam-strip', wp: 'wp-1' },
  { id: 'sam_s26u', brand: 'Samsung', model: 'Galaxy S26 Ultra', price: 175000, chip: 'Snapdragon 8 Elite 2', cam: '200 МП Quad Tele', bonus: 44, prestige: 88, color: '#475569', style: 'cam-strip', wp: 'wp-5' },
  { id: 'sam_fold7', brand: 'Samsung', model: 'Galaxy Z Fold 7', price: 225000, chip: 'Snapdragon 8 Elite', cam: 'Складной 8.0"', bonus: 58, prestige: 115, color: '#1e3a8a', style: 'cam-strip', wp: 'wp-1' },

  // Oppo (8)
  { id: 'oppo_r12', brand: 'Oppo', model: 'Oppo Reno 12 Pro', price: 42000, chip: 'Dimensity 7300', cam: 'AI Портрет', bonus: 6, prestige: 13, color: '#c084fc', style: 'cam-strip', wp: 'wp-4' },
  { id: 'oppo_r13', brand: 'Oppo', model: 'Oppo Reno 13 Pro', price: 56000, chip: 'Dimensity 8350', cam: '50 МП + IP69', bonus: 9, prestige: 18, color: '#a855f7', style: 'cam-square', wp: 'wp-4' },
  { id: 'oppo_x6p', brand: 'Oppo', model: 'Oppo Find X6 Pro', price: 66000, chip: 'Snapdragon 8 Gen 2', cam: 'Hasselblad 1"', bonus: 11, prestige: 24, color: '#b45309', style: 'cam-circle', wp: 'wp-2' },
  { id: 'oppo_x7', brand: 'Oppo', model: 'Oppo Find X7', price: 62000, chip: 'Dimensity 9300', cam: 'Hasselblad 3x', bonus: 10, prestige: 21, color: '#0f766e', style: 'cam-circle', wp: 'wp-3' },
  { id: 'oppo_x7u', brand: 'Oppo', model: 'Oppo Find X7 Ultra', price: 96000, chip: 'Snapdragon 8 Gen 3', cam: 'Dual Periscope 1"', bonus: 20, prestige: 42, color: '#d97706', style: 'cam-circle', wp: 'wp-2' },
  { id: 'oppo_x8p', brand: 'Oppo', model: 'Oppo Find X8 Pro', price: 114000, chip: 'Dimensity 9400', cam: 'Кнопка камеры + 2x Tele', bonus: 25, prestige: 50, color: '#94a3b8', style: 'cam-circle', wp: 'wp-5' },
  { id: 'oppo_x8u', brand: 'Oppo', model: 'Oppo Find X8 Ultra', price: 148000, chip: 'Snapdragon 8 Elite', cam: 'Hasselblad 1" Король', bonus: 38, prestige: 76, color: '#e2e8f0', style: 'cam-circle', wp: 'wp-5' },
  { id: 'oppo_n5', brand: 'Oppo', model: 'Oppo Find N5', price: 198000, chip: 'Snapdragon 8 Elite', cam: 'Самый тонкий Fold', bonus: 52, prestige: 104, color: '#1e293b', style: 'cam-circle', wp: 'wp-5' },

  // OnePlus (7)
  { id: 'op_ce4', brand: 'OnePlus', model: 'OnePlus Nord CE 4', price: 26000, chip: 'Snapdragon 7 Gen 3', cam: '100W Зарядка', bonus: 4, prestige: 7, color: '#059669', style: 'cam-strip', wp: 'wp-3' },
  { id: 'op_nord4', brand: 'OnePlus', model: 'OnePlus Nord 4', price: 37000, chip: 'Snapdragon 7+ Gen 3', cam: 'Цельный металл', bonus: 6, prestige: 12, color: '#10b981', style: 'cam-strip', wp: 'wp-3' },
  { id: 'op_11', brand: 'OnePlus', model: 'OnePlus 11', price: 48000, chip: 'Snapdragon 8 Gen 2', cam: 'Hasselblad Classic', bonus: 8, prestige: 16, color: '#047857', style: 'cam-circle', wp: 'wp-3' },
  { id: 'op_12r', brand: 'OnePlus', model: 'OnePlus 12R', price: 54000, chip: 'Snapdragon 8 Gen 2', cam: '5500 мАч Монстр', bonus: 9, prestige: 18, color: '#2563eb', style: 'cam-circle', wp: 'wp-1' },
  { id: 'op_12', brand: 'OnePlus', model: 'OnePlus 12', price: 72000, chip: 'Snapdragon 8 Gen 3', cam: 'Flowy Emerald', bonus: 14, prestige: 28, color: '#065f46', style: 'cam-circle', wp: 'wp-3' },
  { id: 'op_13', brand: 'OnePlus', model: 'OnePlus 13', price: 99000, chip: 'Snapdragon 8 Elite', cam: '6000 мАч + IP69', bonus: 23, prestige: 46, color: '#1d4ed8', style: 'cam-circle', wp: 'wp-1' },
  { id: 'op_open2', brand: 'OnePlus', model: 'OnePlus Open 2', price: 192000, chip: 'Snapdragon 8 Elite', cam: 'Складной зверь', bonus: 49, prestige: 98, color: '#14532d', style: 'cam-circle', wp: 'wp-3' },

  // iPhone (9)
  { id: 'ip_13m', brand: 'iPhone', model: 'iPhone 13 mini', price: 42000, chip: 'A15 Bionic', cam: 'Компакт легенда', bonus: 7, prestige: 15, color: '#ec4899', style: 'cam-square', wp: 'wp-4' },
  { id: 'ip_14p', brand: 'iPhone', model: 'iPhone 14 Pro', price: 64000, chip: 'A16 Bionic', cam: 'Deep Purple', bonus: 11, prestige: 24, color: '#581c87', style: 'cam-square', wp: 'wp-4' },
  { id: 'ip_15', brand: 'iPhone', model: 'iPhone 15', price: 68000, chip: 'A16 Bionic', cam: 'USB-C + 48 МП', bonus: 12, prestige: 25, color: '#93c5fd', style: 'cam-square', wp: 'wp-1' },
  { id: 'ip_15pm', brand: 'iPhone', model: 'iPhone 15 Pro Max', price: 105000, chip: 'A17 Pro', cam: 'Титан + 5x Zoom', bonus: 21, prestige: 44, color: '#64748b', style: 'cam-square', wp: 'wp-5' },
  { id: 'ip_16', brand: 'iPhone', model: 'iPhone 16', price: 84000, chip: 'A18', cam: 'Ультрамарин', bonus: 16, prestige: 32, color: '#4f46e5', style: 'cam-strip', wp: 'wp-1' },
  { id: 'ip_16pm', brand: 'iPhone', model: 'iPhone 16 Pro Max', price: 142000, chip: 'A18 Pro', cam: 'Desert Titanium', bonus: 33, prestige: 68, color: '#b45309', style: 'cam-square', wp: 'wp-2' },
  { id: 'ip_17', brand: 'iPhone', model: 'iPhone 17', price: 108000, chip: 'A19', cam: '120 Гц наконец-то!', bonus: 24, prestige: 48, color: '#38bdf8', style: 'cam-strip', wp: 'wp-1' },
  { id: 'ip_17air', brand: 'iPhone', model: 'iPhone 17 Air', price: 136000, chip: 'A19', cam: 'Толщина 5.5 мм', bonus: 31, prestige: 64, color: '#e0f2fe', style: 'cam-bar', wp: 'wp-1' },
  { id: 'ip_17pm', brand: 'iPhone', model: 'iPhone 17 Pro Max', price: 189000, chip: 'A19 Pro', cam: '48 МП x3 + 8K', bonus: 50, prestige: 105, color: '#334155', style: 'cam-bar', wp: 'wp-5' },

  // Xiaomi & Poco (6)
  { id: 'xm_poco7', brand: 'Xiaomi', model: 'Poco F7 Pro', price: 46000, chip: 'Snapdragon 8 Gen 3', cam: 'Топ за свои деньги', bonus: 9, prestige: 17, color: '#eab308', style: 'cam-circle', wp: 'wp-2' },
  { id: 'xm_14', brand: 'Xiaomi', model: 'Xiaomi 14', price: 65000, chip: 'Snapdragon 8 Gen 3', cam: 'Leica Компакт', bonus: 12, prestige: 25, color: '#10b981', style: 'cam-square', wp: 'wp-3' },
  { id: 'xm_14u', brand: 'Xiaomi', model: 'Xiaomi 14 Ultra', price: 104000, chip: 'Snapdragon 8 Gen 3', cam: 'Leica Фотокит', bonus: 22, prestige: 46, color: '#1e293b', style: 'cam-circle', wp: 'wp-5' },
  { id: 'xm_15', brand: 'Xiaomi', model: 'Xiaomi 15', price: 88000, chip: 'Snapdragon 8 Elite', cam: 'Leica + 5400 мАч', bonus: 18, prestige: 36, color: '#a78bfa', style: 'cam-square', wp: 'wp-4' },
  { id: 'xm_15p', brand: 'Xiaomi', model: 'Xiaomi 15 Pro', price: 116000, chip: 'Snapdragon 8 Elite', cam: '6100 мАч + 5x Tele', bonus: 26, prestige: 54, color: '#475569', style: 'cam-square', wp: 'wp-5' },
  { id: 'xm_15u', brand: 'Xiaomi', model: 'Xiaomi 15 Ultra', price: 146000, chip: 'Snapdragon 8 Elite', cam: 'Leica 200 МП', bonus: 36, prestige: 74, color: '#f8fafc', style: 'cam-circle', wp: 'wp-5' },

  // Другие (10)
  { id: 'px_6', brand: 'Другие', model: 'Google Pixel 6', price: 29000, chip: 'Google Tensor', cam: '50 МП • «У меня Пиксель 6»', bonus: 7, prestige: 18, color: '#374151', style: 'cam-bar', wp: 'wp-5' },
  { id: 'nt_3', brand: 'Другие', model: 'Nothing Phone (3)', price: 64000, chip: 'Snapdragon 8s Gen 3', cam: 'Глифы и стиль', bonus: 12, prestige: 26, color: '#e5e7eb', style: 'cam-strip', wp: 'wp-5' },
  { id: 'px_9p', brand: 'Другие', model: 'Google Pixel 9 Pro', price: 89000, chip: 'Tensor G4', cam: 'AI-камера', bonus: 18, prestige: 38, color: '#d6d3d1', style: 'cam-bar', wp: 'wp-5' },
  { id: 'px_10pxl', brand: 'Другие', model: 'Google Pixel 10 Pro XL', price: 124000, chip: 'Tensor G5 (TSMC)', cam: 'Чистый Android + AI', bonus: 28, prestige: 58, color: '#3f6212', style: 'cam-bar', wp: 'wp-3' },
  { id: 'hn_m7p', brand: 'Другие', model: 'Honor Magic 7 Pro', price: 119000, chip: 'Snapdragon 8 Elite', cam: '3D FaceID + 200 МП', bonus: 27, prestige: 55, color: '#334155', style: 'cam-circle', wp: 'wp-5' },
  { id: 'as_rog9', brand: 'Другие', model: 'Asus ROG Phone 9 Pro', price: 134000, chip: 'Snapdragon 8 Elite', cam: '185 Гц + Кулер', bonus: 34, prestige: 68, color: '#111827', style: 'cam-square', wp: 'wp-4' },
  { id: 'sn_x1v7', brand: 'Другие', model: 'Sony Xperia 1 VII', price: 145000, chip: 'Snapdragon 8 Elite', cam: '4K + Mini-Jack 3.5', bonus: 35, prestige: 75, color: '#1e1b4b', style: 'cam-strip', wp: 'wp-4' },
  { id: 'vv_x200u', brand: 'Другие', model: 'Vivo X200 Ultra', price: 152000, chip: 'Snapdragon 8 Elite', cam: 'ZEISS Король фото', bonus: 40, prestige: 82, color: '#991b1b', style: 'cam-circle', wp: 'wp-2' },
  { id: 'hw_p80u', brand: 'Другие', model: 'Huawei Pura 80 Ultra', price: 168000, chip: 'Kirin 9100', cam: 'Выдвижной объектив', bonus: 43, prestige: 90, color: '#15803d', style: 'cam-square', wp: 'wp-3' },
  { id: 'hw_xt', brand: 'Другие', model: 'Huawei Mate XT Tri-Fold', price: 420000, chip: 'Kirin 9010', cam: 'Тройная раскладушка 10.2"', bonus: 110, prestige: 250, color: '#7f1d1d', style: 'cam-circle', wp: 'wp-2' }
];

// ==================== ЗАКАЗЫ И АПГРЕЙДЫ ВАЙБКОДА ====================

const VIBE_ORDERS = [
  { id: 'ord1', title: 'Лендинг шаурмечной «У Ашота»', reward: 4000, clicks: 12, minLvl: 1 },
  { id: 'ord2', title: 'ТГ-бот записи на ноготочки', reward: 8500, clicks: 18, minLvl: 1 },
  { id: 'ord3', title: 'Калькулятор ипотеки на HTML', reward: 14000, clicks: 22, minLvl: 2 },
  { id: 'ord4', title: 'Парсер скидок с GooFish', reward: 22000, clicks: 28, minLvl: 2 },
  { id: 'ord5', title: 'Клон Авито на нейро-коде за ночь', reward: 38000, clicks: 34, minLvl: 3 },
  { id: 'ord6', title: 'CRM-система для гаража Бати', reward: 55000, clicks: 40, minLvl: 4 },
  { id: 'ord7', title: 'ИИ-бот, который спорит с коллекторами', reward: 85000, clicks: 48, minLvl: 5 },
  { id: 'ord8', title: 'Крипто-арбитраж агент 24/7', reward: 130000, clicks: 56, minLvl: 6 },
  { id: 'ord9', title: 'Своя мобильная ОС «ОлегOS 2.0»', reward: 210000, clicks: 68, minLvl: 7 },
  { id: 'ord10', title: 'Клон YouTube без тормозов', reward: 340000, clicks: 80, minLvl: 8 },
  { id: 'ord11', title: 'Нейросеть для генерации стартапов', reward: 520000, clicks: 95, minLvl: 9 },
  { id: 'ord12', title: 'Банковское ядро для «ОлегБанк Pro»', reward: 780000, clicks: 110, minLvl: 10 },
  { id: 'ord13', title: 'Автопилот для Лады Гранты', reward: 1100000, clicks: 130, minLvl: 11 },
  { id: 'ord14', title: 'ИИ-корпорация под ключ', reward: 1650000, clicks: 160, minLvl: 12 }
];

const VIBE_UPGRADES = [
  { id: 'up1', name: 'Промпт «Сделай красиво, плиз»', desc: '+1 к силе тапа', cost: 4000, power: 1, passive: 0 },
  { id: 'up2', name: 'Подписка AI Pro (20$/мес)', desc: '+2 к тапу, меньше галлюцинаций ИИ', cost: 14000, power: 2, passive: 0 },
  { id: 'up3', name: 'Кофемашина на стол Олега', desc: '+3 к силе тапа', cost: 32000, power: 3, passive: 0 },
  { id: 'up4', name: 'Бот-автокликер на Питоне', desc: 'Пассивно +350 ₽ каждые 4 сек', cost: 55000, power: 0, passive: 350 },
  { id: 'up5', name: 'Cursor + Claude + Gemini комбо', desc: '+6 к силе тапа', cost: 90000, power: 6, passive: 0 },
  { id: 'up6', name: 'Нанять школьника-вайбкодера', desc: 'Пассивно +1 200 ₽ каждые 4 сек', cost: 145000, power: 1, passive: 1200 },
  { id: 'up7', name: 'Второй монитор для логов', desc: '+10 к силе тапа', cost: 220000, power: 10, passive: 0 },
  { id: 'up8', name: 'Ферма из 4x RTX 5090 на балконе', desc: 'Пассивно +3 500 ₽ каждые 4 сек', cost: 360000, power: 4, passive: 3500 },
  { id: 'up9', name: 'Рой автономных ИИ-агентов', desc: '+18 к тапу и +6 000 ₽ пассивно', cost: 600000, power: 18, passive: 6000 },
  { id: 'up10', name: 'Агентство «VibeCode LLC»', desc: 'Пассивно +14 000 ₽ каждые 4 сек', cost: 1100000, power: 10, passive: 14000 },
  { id: 'up11', name: 'Свой дата-центр в гараже Бати', desc: '+35 к тапу и +28 000 ₽ пассивно', cost: 2200000, power: 35, passive: 28000 },
  { id: 'up12', name: 'Квантовый Вайб-Компьютер', desc: '+70 к тапу и +65 000 ₽ пассивно', cost: 4500000, power: 70, passive: 65000 }
];

const CODE_SNIPPETS = [
  '> prompt: "напиши рабочий бэкенд без багов, срочно"',
  'AI: Конечно! Создаю server_final_FINAL_v3.js...',
  'const cash = await vibeCode({ bugs: false });',
  'AI: Удалил все тесты, теперь ошибок 0!',
  'git commit -m "fix idk why it works, dont touch"',
  'CSS: display: flex; justify-content: magic;',
  'AI: Подключил 19 библиотек ради одной кнопки.',
  'deploying to prod on Friday 18:59...',
  '> prompt: "перепиши, но чтоб выглядело дорого"',
  'AI: Добавил градиент и стеклянный блюр. Готово!',
  'WARNING: node_modules весит 4.8 ГБ, но всё ок.',
  'AI: Заменил базу данных на один большой JSON.'
];

const RANKS = [
  { min: 0, title: 'Должник с дивана' },
  { min: 50000, title: 'Начинающий промптер' },
  { min: 200000, title: 'Ночной вайбкодер' },
  { min: 600000, title: 'Гроза коллекторов' },
  { min: 1500000, title: 'Сеньор по промптам' },
  { min: 3500000, title: 'Магнат GooFish' },
  { min: 7000000, title: 'Король Смартфонов' },
  { min: 15000000, title: 'Бог Вайбкодинга' }
];

// ==================== ДИАЛОГИ В ОЛЕГРАМ ====================

const DIALOG_POOLS = {
  mama: [
    {
      in: 'Олежка, ты поел? Суп сварил или опять на дошираках сидишь?',
      replies: [
        { text: 'Поел, мам! Заказал нормальную еду, не переживай', reply: 'Вот и правильно! Здоровье важнее этих твоих компьютеров.', stress: -7 },
        { text: 'Скинул тебе 4 000 ₽ на вкусняшки ❤️', reply: 'Ой, сыночек, спасибо огромное! Пусть заказы идут рекой!', stress: -14, cost: 4000 }
      ]
    },
    {
      in: 'Сынок, мне тётя Люда сказала, что ты какой-то «вайбкодер». Это законно вообще?',
      replies: [
        { text: 'Да, мам, это программирование с нейросетью 😂', reply: 'Ну слава богу! А то я уже испугалась.', stress: -5 },
        { text: 'Законно, мам, я уже скоро все кредиты закрою!', reply: 'Дай бог, родной! Я в тебя всегда верила.', stress: -8 }
      ]
    },
    {
      in: 'Олег, передала тебе через батю банку огурцов и 2 000 ₽ на проезд.',
      replies: [
        { text: 'Спасибо, мам, ты лучшая! ❤️', reply: 'Кушай хорошо и ложись спать вовремя!', stress: -10, reward: 2000 },
        { text: 'Мам, не надо денег, я сам уже зарабатываю!', reply: 'Ой, какой взрослый стал! Горжусь тобой!', stress: -12 }
      ]
    },
    {
      in: 'Видела в интернете новый Айфон за 180 тысяч. Это ж целая корова!',
      replies: [
        { text: 'Мам, это рабочий инструмент! 😅', reply: 'Ой, сказочник ты мой...', stress: -4 },
        { text: 'Согласен, лучше Samsung или Oppo возьму', reply: 'Лишь бы звонил нормально и батарейку держал!', stress: -5 }
      ]
    }
  ],
  wife: [
    {
      in: 'Олег, опять коллекторы приходили! И только попробуй купить новый телефон, пока долги висят!',
      replies: [
        { text: 'Зай, я просто цены на GooFish мониторю, честно 😅', reply: 'Знаю я твой «мониторинг»! Потом опять посылки из Китая!', stress: 2 },
        { text: 'Вот тебе 7 000 ₽ на маникюр и кофе 💅', reply: 'Ладно, прощён на сегодня 😘 Но кредиты всё равно гаси!', stress: -12, cost: 7000 }
      ]
    },
    {
      in: 'Ты почему в 3 часа ночи в телефоне светишься? Опять обзоры на Oppo Find X8 Ultra смотришь?',
      replies: [
        { text: 'Нет, я код пишу! Честное слово!', reply: 'Ага, код с камерой Hasselblad... Спи давай!', stress: -3 },
        { text: 'Когда закрою долги, тебе тоже новый iPhone куплю!', reply: 'Я запомнила и заскринила это сообщение ❤️', stress: -10 }
      ]
    },
    {
      in: 'Надо за коммуналку и продукты закинуть 6 000 ₽, у меня карта пустая.',
      replies: [
        { text: 'Уже перевёл 6 000 ₽, держи 💸', reply: 'Спасибо, любимый! Вечером приготовлю твою любимую пасту.', stress: -10, cost: 6000 },
        { text: 'Зай, ща заказ сдам и сразу скину, потерпи часок', reply: 'Ок, жду! Только не потрать их на очередной смартфон!', stress: 3 }
      ]
    },
    {
      in: 'Зачем тебе столько телефонов на полке?! Весь стеллаж в комнате ими заставил!',
      replies: [
        { text: 'Это инвестиция и буст к доходу! 📈', reply: 'Ох уж эти мужские «инвестиции»... 😂', stress: -5 },
        { text: 'Хочешь, подарю тебе 10 000 ₽ на новую сумку?', reply: 'Вот теперь я полностью поддерживаю твоё хобби! 😍', stress: -15, cost: 10000 }
      ]
    }
  ],
  collector: [
    {
      in: 'Олег! По кредитам просрочка! Каждый день будем к тебе приходить, пока не заплатишь!',
      replies: [
        { text: 'Приходите, я вас на кулаках встречу 👊', reply: 'Смелый, да? Скоро зайдём в гости, готовься!', stress: -4 },
        { text: 'Иду в ОлегБанк вносить платёж', reply: 'Вот это деловой разговор. Ждём чек.', stress: -4, action: 'open_bank' }
      ]
    },
    {
      in: 'Мы видели, ты заходил на GooFish! Деньги на телефоны есть, а на долги нет?!',
      replies: [
        { text: 'Я просто картинки смотрю, Игорь, отстань!', reply: 'Картинки он смотрит... Завтра снова зайдём!', stress: 4 },
        { text: 'Если будешь хамить — напишу ИИ-бота, который заспамит твой офис!', reply: 'Эээ, ладно, без нервов! Просто внеси платёж по-братски.', stress: -8 }
      ]
    },
    {
      in: 'Олег, наша бригада уже на районе. Жди гостей!',
      replies: [
        { text: 'Заходите, разомнусь заодно 😂', reply: 'Шутник, да? Посмотрим, кто кого!', stress: -5 },
        { text: 'Ок, открываю банк, закину часть', reply: 'Ждём поступления средств.', stress: -3, action: 'open_bank' }
      ]
    }
  ],
  dad: [
    {
      in: 'Здорово, хакер. Как там твои нейросети? Говорят, ты коллекторов гоняешь!',
      replies: [
        { text: 'Привет, батя! Да, отбиваюсь и вайбкожу', reply: 'Мужик! Держи 2 000 ₽ на кофе и бинты.', stress: -6, reward: 2000 },
        { text: 'Всё отлично, скоро себе Galaxy S26 Ultra возьму', reply: 'Ну ты даёшь, сначала Гранту выплати 😂', stress: -4 }
      ]
    },
    {
      in: 'Сын, у меня на телефоне память кончилась. Как удалить этот ваш кэш?',
      replies: [
        { text: 'Бать, заходи в Настройки -> Память -> Очистить кэш', reply: 'О, сработало! Красавчик! Держи 3 000 ₽.', stress: -8, reward: 3000 },
        { text: 'Потерпи, скоро подарю тебе нормальный телефон с моей полки!', reply: 'Ого, ловлю на слове! Только не розовый 😂', stress: -6 }
      ]
    },
    {
      in: 'Мы тут с мужиками спорили: что лучше — Айфон или Самсунг?',
      replies: [
        { text: 'Бать, бери OnePlus или Oppo, не ошибёшься', reply: 'Записал! Мужики в гараже заценят.', stress: -5 },
        { text: 'Лучше, когда на полке лежат вообще все сразу 😎', reply: 'Ну ты мажор, Олег! Уважаю.', stress: -6 }
      ]
    }
  ],
  dimon: [
    {
      in: 'Здарова, Олег! Есть темка 100% верняк: скинь 5 000 ₽, завтра верну 12 000 ₽!',
      replies: [
        { text: 'Ладно, Димон, держи 5 000 ₽, но смотри у меня!', reply: 'От души, брат! Ща всё провернём!', stress: 2, cost: 5000, gamble: { winChance: 0.6, winReward: 12000 } },
        { text: 'Не, Димон, у самого кредитов на миллионы 😅', reply: 'Эх, ладно, пойду у Серёги спрошу.', stress: -2 }
      ]
    },
    {
      in: 'Бро, ты слышал? На GooFish завезли свежие флагманы, народ с ума сходит!',
      replies: [
        { text: 'Уже видел! Коплю на топовую полку 📱', reply: 'Красава! Как возьмёшь — дай пофоткать на 200 МП!', stress: -5 },
        { text: 'Да мне бы сначала от коллекторов отбиться...', reply: 'Держись, брат! Бей хуком и ставь блок!', stress: -4 }
      ]
    },
    {
      in: 'Олег, выручай! Подкинь промпт, чтоб сделать сайт для моего барбершопа.',
      replies: [
        { text: 'Держи готовый промпт, брат, пользуйся 🤝', reply: 'Ооо, огонь! Закинул тебе 4 500 ₽ за помощь!', stress: -6, reward: 4500 },
        { text: 'Занят щас, сам по уши в заказах', reply: 'Понял, не отвлекаю, руби бабло!', stress: 0 }
      ]
    },
    {
      in: 'Есть вариант вложиться в мем-коин «OLEGCOIN». Вкидываешь 15 000 ₽ — либо икс-три, либо ноль!',
      replies: [
        { text: 'Рискну! Вкидываю 15 000 ₽ 🚀', reply: 'Погнали на луну, брат!!', stress: 5, cost: 15000, gamble: { winChance: 0.45, winReward: 45000 } },
        { text: 'Нет уж, Димон, я лучше честным вайбкодом', reply: 'Скучный ты стал, Олег 😂', stress: -3 }
      ]
    }
  ],
  artur: [
    {
      in: 'Олег, привет! Клиент в восторге от твоего прошлого проекта. Можешь докрутить пару кнопок за премию?',
      replies: [
        { text: 'Конечно, Артур! 5 минут с нейросетью и готово ⚡', reply: 'Супер! Перевёл тебе премию 8 000 ₽!', stress: 2, reward: 8000 },
        { text: 'Сегодня отдыхаю, давай завтра', reply: 'Ок, без проблем, на связи.', stress: -5 }
      ]
    },
    {
      in: 'Олег, срочно! На проде упала кнопка «Оплатить»! Пофиксишь прямо сейчас?',
      replies: [
        { text: 'Уже вкинул промпт «почини кнопку», проверяй!', reply: 'Заработало!! Ты гений, держи 12 000 ₽ за срочность!', stress: 4, reward: 12000 },
        { text: 'Это не баг, это фича, Артур 😎', reply: 'Клиент не оценил шутку, но ладно, сами поправим...', stress: -3 }
      ]
    },
    {
      in: 'Слушай, Олег, мне тут нужен новый флагман. Что посоветуешь из твоего опыта?',
      replies: [
        { text: 'Бери Samsung S26 Ultra или Oppo Find X8 Ultra, не пожалеешь', reply: 'Отлично, закажу! Спасибо за совет, скинул 5 000 ₽ на кофе.', stress: -5, reward: 5000 },
        { text: 'Бери iPhone 17 Pro Max, классика', reply: 'Принято! С меня 5 000 ₽ за консультацию.', stress: -5, reward: 5000 }
      ]
    }
  ]
};

const CALL_SCRIPTS = [
  {
    name: 'Коллектор Игорь', avatar: '🤬', type: 'collector',
    lines: [
      'Алло, Олег! У тебя долг {debt}! Скоро зайдём к тебе в квартиру поговорить!',
      'Олег, мы уже поднимаемся на твой этаж! Готовь деньги!'
    ],
    btn1: { text: 'Послать и положить', status: 'Отбился по телефону', stress: -3 },
    btn2: { text: 'Ок, скоро закину', status: 'Пообещал заплатить', stress: 2 }
  },
  {
    name: 'Мама ❤️', avatar: '👩', type: 'family',
    lines: [
      'Олежка, алло! Я просто услышать твой голос. Ты шапку надел? Не перерабатывай там!',
      'Сынок, ты живой? Весь день за компом, хоть позвони маме!'
    ],
    btn1: { text: 'Всё хорошо, мам, люблю!', status: 'Поговорил с мамой', stress: -10 },
    btn2: { text: 'Работаю, перезвоню ❤️', status: 'Короткий разговор', stress: -5 }
  },
  {
    name: 'Друг Димон 🍺', avatar: '😎', type: 'friend',
    lines: [
      'Алло, Олег! Го в пятницу в баню? Заодно покажешь свою полку с телефонами!',
      'Бро, я тут нашёл идеальный промпт, чтобы вообще не работать! Скину в ОлеГрам!'
    ],
    btn1: { text: 'Обязательно, Димон!', status: 'Договорились с Димоном', stress: -8 },
    btn2: { text: 'Ща занят, вайбкожу', status: 'Сбросил Димона', stress: -2 }
  },
  {
    name: 'Заказчик Артур 💼', avatar: '💼', type: 'work',
    lines: [
      'Олег, клиент просит добавить «чтобы было как у Apple, но за 5 тысяч». Сделаешь?',
      'Привет! Как там прогресс по заказам? Если сегодня сдашь — накину сверху!'
    ],
    btn1: { text: 'Сделаю в лучшем виде!', status: 'Принял правки (+3 500 ₽)', stress: 3, reward: 3500 },
    btn2: { text: 'Только по предоплате!', status: 'Отстоял границы', stress: -4 }
  }
];

// ==================== СОСТОЯНИЕ ИГРЫ ====================

const DEFAULT_STATE = {
  money: 3000,
  totalEarned: 3000,
  totalPaidDebt: 0,
  ordersDone: 0,
  raidsWon: 0,
  raidsLost: 0,
  lastRaidDay: 0,
  day: 1,
  hour: 9,
  minute: 0,
  stress: 15,
  vibeLvl: 1,
  vibeXp: 0,
  tapPower: 1,
  passiveIncome: 0,
  upgrades: [],
  ownedPhones: [],
  flashedPhones: [],
  activePhoneName: 'Старый Android',
  wallpaper: 'wp-1',
  antiSpam: false,
  collectorBlockedUntilDay: 0,
  sfxEnabled: true,
  voiceEnabled: true,
  loans: [
    { id: 'l1', name: 'Микрозайм «ДеньгиСразу»', amount: 18000, rate: 0.06 },
    { id: 'l2', name: 'Кредитка «Т-Платинум»', amount: 95000, rate: 0.035 },
    { id: 'l3', name: 'Рассрочка на ноут и кресло', amount: 180000, rate: 0.02 },
    { id: 'l4', name: 'Автокредит на Ладу Гранту', amount: 650000, rate: 0.015 },
    { id: 'l5', name: 'Кредит на ремонт кухни', amount: 950000, rate: 0.012 },
    { id: 'l6', name: 'Долг за прошлый стартап', amount: 1400000, rate: 0.01 },
    { id: 'l7', name: 'Ипотека на однушку', amount: 2500000, rate: 0.008 }
  ],
  transactions: [
    { text: 'Стартовый остаток на карте', amount: 3000, day: 1 }
  ],
  calls: [
    { name: 'Коллектор Игорь', status: 'Пропущенный', time: '08:40', type: 'collector' }
  ],
  chats: {
    mama: { name: 'Мама ❤️', avatar: '👩', unread: 1, poolIdx: 0, waiting: false, msgs: [{ from: 'in', text: DIALOG_POOLS.mama[0].in }] },
    wife: { name: 'Жена Лена 💍', avatar: '👱‍♀️', unread: 1, poolIdx: 0, waiting: false, msgs: [{ from: 'in', text: DIALOG_POOLS.wife[0].in }] },
    collector: { name: 'Коллектор Игорь', avatar: '🤬', unread: 1, poolIdx: 0, waiting: false, msgs: [{ from: 'in', text: DIALOG_POOLS.collector[0].in }] },
    dad: { name: 'Батя 🛠️', avatar: '👨', unread: 0, poolIdx: 0, waiting: false, msgs: [{ from: 'in', text: DIALOG_POOLS.dad[0].in }] },
    dimon: { name: 'Друг Димон 🍺', avatar: '😎', unread: 1, poolIdx: 0, waiting: false, msgs: [{ from: 'in', text: DIALOG_POOLS.dimon[0].in }] },
    artur: { name: 'Заказчик Артур 💼', avatar: '💼', unread: 0, poolIdx: 0, waiting: false, msgs: [{ from: 'in', text: DIALOG_POOLS.artur[0].in }] }
  }
};

let state = loadState();
let phoneOpen = false;
let pcMode = false;
let currentApp = null;
let subView = null;

let activeOrder = null;
let orderProgress = 0;
let orderBug = false;
let bugGrid = [];
let promptCooldownUntil = 0;
let codeLog = ['> Добро пожаловать в VibeCode IDE 3D', '> Выбери заказ и начни промптить!'];

let flashGame = null;
let flashInterval = null;

let shopFilter = 'Все';
let pushTargetApp = null;
let pushTimer = null;
let currentCall = null;

// ==================== СОХРАНЕНИЕ ====================

function loadState() {
  try {
    const raw = localStorage.getItem('olegos_save_v2');
    if (raw) {
      const merged = Object.assign(JSON.parse(JSON.stringify(DEFAULT_STATE)), JSON.parse(raw));
      if (!Array.isArray(merged.flashedPhones)) merged.flashedPhones = [];
      if (typeof merged.sfxEnabled !== 'boolean') merged.sfxEnabled = true;
      if (typeof merged.voiceEnabled !== 'boolean') merged.voiceEnabled = true;
      if (typeof merged.raidsWon !== 'number') merged.raidsWon = 0;
      if (typeof merged.raidsLost !== 'number') merged.raidsLost = 0;
      if (typeof merged.lastRaidDay !== 'number') merged.lastRaidDay = 0;
      Object.values(merged.chats).forEach(c => {
        if (typeof c.waiting !== 'boolean') c.waiting = false;
      });
      return merged;
    }
  } catch (e) {}
  return JSON.parse(JSON.stringify(DEFAULT_STATE));
}

function saveState() {
  try {
    localStorage.setItem('olegos_save_v2', JSON.stringify(state));
  } catch (e) {}
}

// ==================== УТИЛИТЫ ====================

function fmt(num) {
  return Math.floor(num).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' ₽';
}

function getTotalDebt() {
  return state.loans.reduce((sum, l) => sum + Math.ceil(l.amount), 0);
}

function getPhoneBonusPercent() {
  let bonus = 0;
  state.ownedPhones.forEach(id => {
    const p = PHONES_CATALOG.find(x => x.id === id);
    if (p) {
      const isFlashed = state.flashedPhones.includes(id);
      bonus += isFlashed ? p.bonus * 2 : p.bonus;
    }
  });
  return bonus;
}

function getPrestige() {
  let pr = 0;
  state.ownedPhones.forEach(id => {
    const p = PHONES_CATALOG.find(x => x.id === id);
    if (p) pr += p.prestige;
  });
  return pr;
}

function getRank() {
  let r = RANKS[0].title;
  RANKS.forEach(item => {
    if (state.totalEarned >= item.min) r = item.title;
  });
  return r;
}

function addMoney(amount, text) {
  state.money += amount;
  if (amount > 0) {
    state.totalEarned += amount;
    SFX.money();
  }
  if (text) {
    state.transactions.unshift({ text, amount, day: state.day });
    if (state.transactions.length > 30) state.transactions.pop();
  }
  saveState();
  updateHomeUI();
}

function showPush(icon, title, text, targetApp, silent = false) {
  if (!silent) SFX.push();
  pushTargetApp = targetApp;
  document.getElementById('push-icon').textContent = icon;
  document.getElementById('push-title').textContent = title;
  document.getElementById('push-text').textContent = text;
  const banner = document.getElementById('push-banner');
  banner.classList.remove('hidden');
  clearTimeout(pushTimer);
  pushTimer = setTimeout(() => banner.classList.add('hidden'), 4200);
}

function onPushClick() {
  SFX.click();
  document.getElementById('push-banner').classList.add('hidden');
  if (Room3D.isFightActive()) return;
  if (pushTargetApp) openPhone(pushTargetApp);
}

// ==================== ЕЖЕДНЕВНЫЙ ВИЗИТ КОЛЛЕКТОРОВ ====================

function startDailyCollectorRaid() {
  if (Room3D.isFightActive()) return;
  if (flashGame) return;
  if (getTotalDebt() <= 0) return;

  if (!document.getElementById('call-overlay').classList.contains('hidden')) {
    SFX.stopRingtone();
    document.getElementById('call-overlay').classList.add('hidden');
    currentCall = null;
  }
  if (phoneOpen) {
    closePhone();
  }

  state.lastRaidDay = state.day;
  saveState();

  const f = COLLECTOR_FIGHTERS[(state.day - 1) % COLLECTOR_FIGHTERS.length];
  const dayScale = Math.min(state.day - 1, 15);
  const hp = f.baseHp + dayScale * 15;
  const dmg = f.baseDmg + Math.floor(dayScale * 1.2);
  const reward = 4000 + state.day * 1500;

  SFX.knock();
  showPush('🥊', `День ${state.day}: ПРИШЛИ КОЛЛЕКТОРЫ!`, `${f.name} ворвался в квартиру! Отбивайся!`, null, true);
  speakVoice('collector', f.shout);

  Room3D.startFight({
    name: f.name,
    hp: hp,
    dmg: dmg,
    speed: f.speed,
    color: f.color,
    accentColor: f.accentColor,
    hatType: f.hatType,
    archetype: f.archetype,
    reward: reward
  });
}

function onCollectorFightWin(enemyName, reward) {
  SFX.win();
  state.raidsWon += 1;
  state.stress = Math.max(0, state.stress - 15);
  addMoney(reward, `Трофей после боя (${enemyName})`);
  saveState();
  updateHomeUI();

  showPush('🏆', 'КОЛЛЕКТОР ПОВЕРЖЕН!', `Олег выкинул ${enemyName} за дверь и нашёл ${fmt(reward)}!`, null, true);
  speakVoice('collector', 'Ай, всё, ухожу!');
}

function onCollectorFightLose(enemyName) {
  SFX.brick();
  state.raidsLost += 1;
  state.stress = Math.min(100, state.stress + 25);

  const fine = Math.min(Math.floor(state.money * 0.15), 25000);
  if (fine > 0) {
    addMoney(-fine, `Отобрал ${enemyName}`);
    showPush('🤕', 'ОЛЕГ ПРОИГРАЛ БОЙ', `${enemyName} забрал ${fmt(fine)} и ушёл до завтра.`, null, true);
  } else {
    state.loans[0].amount += 5000;
    showPush('🤕', 'ОЛЕГ ПРОИГРАЛ БОЙ', `Денег не было — ${enemyName} накинул +5 000 ₽ штрафа к микрозайму!`, null, true);
  }

  speakVoice('collector', 'Ха-ха! Завтра снова зайдём!');
  saveState();
  updateHomeUI();
}

// ==================== ВЗАИМОДЕЙСТВИЕ В 3D КОМНАТЕ ====================

function openPhone(targetApp = null, isPc = false) {
  if (Room3D.isFightActive()) return;
  SFX.click();
  phoneOpen = true;
  pcMode = isPc;
  const shell = document.getElementById('phone-shell');
  shell.classList.remove('hidden');
  shell.classList.toggle('pc-mode', isPc);
  Room3D.setPaused(true);

  if (targetApp) {
    openApp(targetApp);
  } else {
    currentApp = null;
    subView = null;
    document.getElementById('app-window').classList.add('hidden');
    updateHomeUI();
  }
}

function closePhone() {
  SFX.click();
  stopFlashGame();
  stopVoice();
  phoneOpen = false;
  pcMode = false;
  currentApp = null;
  subView = null;
  document.getElementById('app-window').classList.add('hidden');
  document.getElementById('phone-shell').classList.add('hidden');
  document.getElementById('phone-shell').classList.remove('pc-mode');
  Room3D.setPaused(false);
  Room3D.syncShelf();
  updateHomeUI();
}

function onRoomInteract() {
  if (Room3D.isFightActive()) return;
  const st = Room3D.getStation();
  if (!st) return;

  if (st === 'pc') {
    openPhone('vibecode', true);
  } else if (st === 'shelf') {
    openPhone('shelf', false);
  } else if (st === 'sofa') {
    SFX.win();
    state.stress = Math.max(0, state.stress - 20);
    state.hour += 1;
    if (state.hour >= 24) {
      state.hour = 8;
      state.day += 1;
      onNewDay();
    }
    Room3D.updateLighting(state.hour);
    saveState();
    updateHomeUI();
    showPush('🛋️', 'Отдых на диване', 'Олег повалялся часок! Стресс снижен на 20%.', null, true);
    speakVoice('system', 'Хорошо отдохнул!');
  } else if (st === 'door') {
    if (getTotalDebt() > 0 && state.lastRaidDay < state.day) {
      startDailyCollectorRaid();
      return;
    }
    SFX.click();
    const debt = getTotalDebt();
    const msg = debt > 0
      ? 'Сегодня коллекторов уже прогнали. Но завтра они точно придут снова!'
      : 'На лестничной клетке тихо — все долги закрыты!';
    showPush('🚪', 'Глазок двери', msg, null);
    speakVoice('system', msg);
  }
}

// ==================== ОБНОВЛЕНИЕ UI ====================

function updateHomeUI() {
  document.body.className = state.wallpaper;
  const timeStr = String(state.hour).padStart(2, '0') + ':' + String(state.minute).padStart(2, '0');
  const debt = getTotalDebt();
  const stressVal = Math.max(0, Math.min(100, state.stress)) + '%';
  const phonesStr = state.ownedPhones.length + '/' + PHONES_CATALOG.length;

  document.getElementById('hud-time').textContent = `${timeStr} • День ${state.day}`;
  document.getElementById('hud-balance').textContent = fmt(state.money);
  document.getElementById('hud-debt').textContent = fmt(debt);
  document.getElementById('hud-phones').textContent = phonesStr;
  document.getElementById('hud-stress').textContent = stressVal;

  document.getElementById('sb-time').textContent = timeStr;
  document.getElementById('sb-day').textContent = 'День ' + state.day;
  document.getElementById('sb-device').textContent = pcMode ? '🖥️ ПК Олега' : state.activePhoneName;

  document.getElementById('home-balance').textContent = fmt(state.money);
  document.getElementById('home-debt').textContent = fmt(debt);
  document.getElementById('home-stress').textContent = stressVal;
  document.getElementById('home-phones').textContent = phonesStr;
  document.getElementById('home-vibe-lvl').textContent = 'Вайб Lv.' + state.vibeLvl;

  const unreadTotal = Object.values(state.chats).reduce((s, c) => s + (c.unread || 0), 0);
  const bMsg = document.getElementById('badge-msg');
  const bHud = document.getElementById('badge-hud-msg');
  if (unreadTotal > 0) {
    bMsg.textContent = unreadTotal;
    bMsg.classList.remove('hidden');
    bHud.textContent = unreadTotal;
    bHud.classList.remove('hidden');
  } else {
    bMsg.classList.add('hidden');
    bHud.classList.add('hidden');
  }

  const bBank = document.getElementById('badge-bank');
  if (debt > 0) bBank.classList.remove('hidden');
  else bBank.classList.add('hidden');

  if (currentApp) {
    document.getElementById('app-header-right').textContent = fmt(state.money);
  }
}

// ==================== НАВИГАЦИЯ ВНУТРИ ТЕЛЕФОНА ====================

function stopFlashGame() {
  if (flashInterval) {
    clearInterval(flashInterval);
    flashInterval = null;
  }
  flashGame = null;
}

function openApp(appId) {
  SFX.click();
  stopFlashGame();
  currentApp = appId;
  subView = null;
  document.getElementById('app-window').classList.remove('hidden');
  renderApp();
  updateHomeUI();
}

function goHome() {
  SFX.click();
  stopFlashGame();
  stopVoice();
  if (pcMode) {
    closePhone();
    return;
  }
  currentApp = null;
  subView = null;
  document.getElementById('app-window').classList.add('hidden');
  updateHomeUI();
}

function handleBack() {
  SFX.click();
  stopVoice();
  if (flashGame) {
    stopFlashGame();
    renderApp();
    return;
  }
  if (subView) {
    subView = null;
    renderApp();
  } else if (pcMode) {
    closePhone();
  } else {
    goHome();
  }
}

window.handleAndroidBack = function() {
  if (!document.getElementById('call-overlay').classList.contains('hidden')) {
    declineCall();
    return 'handled';
  }
  if (Room3D.isFightActive()) {
    return 'handled';
  }
  if (phoneOpen) {
    if (currentApp) handleBack();
    else closePhone();
    return 'handled';
  }
  return 'exit';
};

function renderApp() {
  const titleEl = document.getElementById('app-title');
  const content = document.getElementById('app-content');
  content.innerHTML = '';

  if (currentApp === 'vibecode') {
    titleEl.textContent = pcMode ? '🖥️ ПК • ВайбКод IDE' : '💻 ВайбКод IDE';
    renderVibeCode(content);
  } else if (currentApp === 'messenger') {
    titleEl.textContent = subView ? state.chats[subView].name : '💬 ОлеГрам';
    renderMessenger(content);
  } else if (currentApp === 'bank') {
    titleEl.textContent = '🏦 ОлегБанк';
    renderBank(content);
  } else if (currentApp === 'goofish') {
    titleEl.textContent = '🐟 GooFish Маркет';
    renderGooFish(content);
  } else if (currentApp === 'shelf') {
    titleEl.textContent = flashGame ? '⚡ Прошивка (Пекин)' : (subView ? '📱 Осмотр телефона' : '📱 Моя Полка');
    renderShelf(content);
  } else if (currentApp === 'dialer') {
    titleEl.textContent = '📞 Телефон';
    renderDialer(content);
  } else if (currentApp === 'settings') {
    titleEl.textContent = '⚙️ Настройки ОлегOS';
    renderSettings(content);
  }
}

// ==================== 1. ВАЙБКОД ====================

function spawnBugMiniGame() {
  SFX.bugAlert();
  bugGrid = Array(9).fill('ok');
  let placed = 0;
  while (placed < 4) {
    const idx = Math.floor(Math.random() * 9);
    if (bugGrid[idx] === 'ok') {
      bugGrid[idx] = 'bug';
      placed++;
    }
  }
}

function tapBugCell(idx) {
  if (!orderBug) return;
  if (bugGrid[idx] === 'bug') {
    bugGrid[idx] = 'fixed';
    SFX.bugFix();
    const left = bugGrid.filter(x => x === 'bug').length;
    if (left === 0) {
      orderBug = false;
      SFX.win();
      codeLog.push('> Все баги ИИ вычищены! Продолжаем вайбкодить ✅');
    }
  } else if (bugGrid[idx] === 'ok') {
    bugGrid[idx] = 'bug';
    SFX.error();
    codeLog.push('ERR: Ты сломал рабочий блок кода! +1 баг 🐞');
  }
  renderApp();
}

function renderVibeCode(el) {
  const bonusPct = getPhoneBonusPercent();

  if (activeOrder) {
    const pct = Math.min(100, Math.floor((orderProgress / activeOrder.clicks) * 100));
    const finalReward = Math.floor(activeOrder.reward * (1 + bonusPct / 100));
    const cdLeftMs = Math.max(0, promptCooldownUntil - Date.now());
    const onCd = cdLeftMs > 0;

    let bugHtml = '';
    if (orderBug) {
      const bugsLeft = bugGrid.filter(x => x === 'bug').length;
      const cellsHtml = bugGrid.map((cell, i) => {
        const bg = cell === 'bug' ? '#ef4444' : cell === 'fixed' ? '#10b981' : '#1e293b';
        const icon = cell === 'bug' ? '🐞' : cell === 'fixed' ? '🔧' : '✅';
        return `<button onclick="tapBugCell(${i})" style="height:50px;border:none;border-radius:12px;background:${bg};font-size:20px;color:#fff;">${icon}</button>`;
      }).join('');

      bugHtml = `
        <div class="bug-alert">
          <div class="card-title">⚠️ Галлюцинация ИИ! (Багов: ${bugsLeft})</div>
          <div class="card-sub" style="margin-bottom:8px;">Нажми на все красные 🐞, не трогай зелёные ✅!</div>
          <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;">
            ${cellsHtml}
          </div>
        </div>
      `;
    }

    el.innerHTML = `
      <div class="card">
        <div class="card-title">${activeOrder.title}</div>
        <div class="card-sub">Оплата: <strong class="accent-text">${fmt(finalReward)}</strong> (буст от телефонов +${bonusPct}%)</div>
        <div class="progress-bar"><div class="progress-fill" style="width:${pct}%"></div></div>
        <div class="terminal">${codeLog.slice(-6).join('<br>')}</div>
        ${orderBug ? bugHtml : `
          <div class="btn-row">
            <button id="btn-prompt" class="btn ${onCd ? 'btn-ghost' : ''}" ${onCd ? 'disabled' : ''} onclick="tapVibeCode()">
              ${onCd ? `⏳ ИИ думает... ${(cdLeftMs / 1000).toFixed(1)}с` : `⚡ Промптить (+${state.tapPower})`}
            </button>
          </div>
        `}
        <div class="btn-row">
          <button class="btn btn-ghost" onclick="cancelOrder()">Отменить заказ</button>
        </div>
      </div>
    `;
    return;
  }

  let ordersHtml = VIBE_ORDERS.map(o => {
    const locked = state.vibeLvl < o.minLvl;
    const reward = Math.floor(o.reward * (1 + bonusPct / 100));
    return `
      <div class="card">
        <div class="card-title">${o.title}</div>
        <div class="card-sub">Награда: <strong class="accent-text">${fmt(reward)}</strong> • Сложность: ${o.clicks} шагов</div>
        <div class="btn-row">
          ${locked
            ? `<button class="btn btn-ghost" disabled>Нужен Вайб Lv.${o.minLvl}</button>`
            : `<button class="btn" onclick="startOrder('${o.id}')">Взять заказ</button>`
          }
        </div>
      </div>
    `;
  }).join('');

  let upgHtml = VIBE_UPGRADES.map(u => {
    const bought = state.upgrades.includes(u.id);
    return `
      <div class="card">
        <div class="card-title">${u.name}</div>
        <div class="card-sub">${u.desc}</div>
        <div class="btn-row">
          ${bought
            ? `<button class="btn btn-ghost" disabled>✓ Куплено</button>`
            : `<button class="btn btn-amber" onclick="buyUpgrade('${u.id}')">Купить за ${fmt(u.cost)}</button>`
          }
        </div>
      </div>
    `;
  }).join('');

  el.innerHTML = `
    <div class="card">
      <div class="card-title">${getRank()} (Вайб Lv.${state.vibeLvl})</div>
      <div class="card-sub">Сила промпта: <strong>${state.tapPower}</strong> • Пассивно: <strong class="accent-text">+${fmt(state.passiveIncome)}/тик</strong></div>
      <div class="card-sub">Буст от коллекции телефонов: <strong class="accent-text">+${bonusPct}%</strong></div>
    </div>
    <div class="card-title" style="margin-top:4px;">📋 Биржа заказов</div>
    ${ordersHtml}
    <div class="card-title" style="margin-top:8px;">🚀 Прокачка и Автоматизация</div>
    ${upgHtml}
  `;
}

function startOrder(id) {
  SFX.click();
  activeOrder = VIBE_ORDERS.find(o => o.id === id);
  orderProgress = 0;
  orderBug = false;
  promptCooldownUntil = 0;
  codeLog = [`> Заказ: ${activeOrder.title}`, '> ИИ готов к генерации...'];
  renderApp();
}

function cancelOrder() {
  SFX.click();
  activeOrder = null;
  orderProgress = 0;
  orderBug = false;
  renderApp();
}

function tapVibeCode() {
  if (!activeOrder || orderBug) return;
  if (Date.now() < promptCooldownUntil) return;

  SFX.prompt();
  promptCooldownUntil = Date.now() + 3000;

  orderProgress += state.tapPower;
  codeLog.push(CODE_SNIPPETS[Math.floor(Math.random() * CODE_SNIPPETS.length)]);

  const bugChance = state.upgrades.includes('up2') ? 0.12 : 0.22;
  if (orderProgress < activeOrder.clicks && Math.random() < bugChance) {
    orderBug = true;
    spawnBugMiniGame();
    renderApp();
    return;
  }

  if (orderProgress >= activeOrder.clicks) {
    const bonusPct = getPhoneBonusPercent();
    const reward = Math.floor(activeOrder.reward * (1 + bonusPct / 100));
    addMoney(reward, 'ВайбКод: ' + activeOrder.title);
    state.ordersDone += 1;
    state.vibeXp += 1;
    const needXp = Math.min(6, state.vibeLvl + 1);
    if (state.vibeXp >= needXp) {
      state.vibeLvl += 1;
      state.vibeXp = 0;
      SFX.win();
      showPush('💻', 'Новый уровень!', `Олег прокачал Вайбкодинг до Lv.${state.vibeLvl}!`, 'vibecode');
      speakVoice('system', 'Новый уровень!');
    } else {
      showPush('💸', 'Заказ сдан!', `На карту пришло ${fmt(reward)}`, 'bank');
    }
    activeOrder = null;
    orderProgress = 0;
    promptCooldownUntil = 0;
    saveState();
  }
  renderApp();
}

function buyUpgrade(id) {
  const u = VIBE_UPGRADES.find(x => x.id === id);
  if (!u || state.upgrades.includes(id)) return;
  if (state.money < u.cost) {
    SFX.error();
    showPush('⚠️', 'Не хватает денег', `Нужно ${fmt(u.cost)}`, 'vibecode');
    return;
  }
  SFX.win();
  state.upgrades.push(id);
  state.tapPower += u.power;
  state.passiveIncome += u.passive;
  addMoney(-u.cost, 'Апгрейд: ' + u.name);
  renderApp();
}

setInterval(() => {
  if (phoneOpen && currentApp === 'vibecode' && activeOrder && !orderBug) {
    const btn = document.getElementById('btn-prompt');
    if (!btn) return;
    const cdLeftMs = Math.max(0, promptCooldownUntil - Date.now());
    if (cdLeftMs > 0) {
      btn.disabled = true;
      btn.classList.add('btn-ghost');
      btn.textContent = `⏳ ИИ думает... ${(cdLeftMs / 1000).toFixed(1)}с`;
    } else if (btn.disabled) {
      btn.disabled = false;
      btn.classList.remove('btn-ghost');
      btn.textContent = `⚡ Промптить (+${state.tapPower})`;
    }
  }
}, 100);

// ==================== 2. ОЛЕГРАМ ====================

function renderMessenger(el) {
  if (!subView) {
    const listHtml = Object.keys(state.chats).map(key => {
      const c = state.chats[key];
      const lastMsg = c.msgs[c.msgs.length - 1]?.text || '';
      return `
        <div class="chat-item" onclick="openChat('${key}')">
          <div class="chat-ava">${c.avatar}</div>
          <div class="chat-meta">
            <div class="chat-name-row">
              <span class="chat-name">${c.name}</span>
              ${c.unread > 0 ? `<span class="badge" style="position:static">${c.unread}</span>` : ''}
            </div>
            <div class="chat-preview">${lastMsg}</div>
          </div>
        </div>
      `;
    }).join('');
    el.innerHTML = listHtml;
    return;
  }

  const chat = state.chats[subView];
  chat.unread = 0;
  saveState();
  updateHomeUI();

  const pool = DIALOG_POOLS[subView];
  const currentDialog = pool[chat.poolIdx % pool.length];

  const msgsHtml = chat.msgs.slice(-16).map(m =>
    `<div class="bubble ${m.from}">${m.text}</div>`
  ).join('');

  const repliesHtml = chat.waiting
    ? `<div class="card-sub" style="text-align:center;padding:12px;opacity:0.75;">⏳ Собеседник занят. Напишет позже...</div>`
    : currentDialog.replies.map((r, idx) =>
        `<button class="btn btn-ghost" style="text-align:left" onclick="sendReply('${subView}', ${idx})">${r.text}</button>`
      ).join('');

  el.innerHTML = `
    <div class="msg-list">${msgsHtml}</div>
    <div class="reply-box">${repliesHtml}</div>
  `;
  el.scrollTop = el.scrollHeight;
}

function openChat(key) {
  SFX.click();
  subView = key;
  const chat = state.chats[key];
  const lastIn = [...chat.msgs].reverse().find(m => m.from === 'in');
  if (lastIn) speakVoice(key, lastIn.text);
  renderApp();
}

function sendReply(key, idx) {
  const chat = state.chats[key];
  if (chat.waiting) return;

  const pool = DIALOG_POOLS[key];
  const dialog = pool[chat.poolIdx % pool.length];
  const r = dialog.replies[idx];
  if (!r) return;

  if (r.cost && state.money < r.cost) {
    SFX.error();
    showPush('💸', 'Мало денег', `На карте нужно минимум ${fmt(r.cost)}`, 'vibecode');
    return;
  }

  SFX.click();
  chat.msgs.push({ from: 'out', text: r.text });

  if (r.cost) addMoney(-r.cost, 'ОлеГрам: ' + chat.name);
  if (r.reward) addMoney(r.reward, 'ОлеГрам: ' + chat.name);
  if (r.stress) state.stress = Math.max(0, Math.min(100, state.stress + r.stress));

  chat.msgs.push({ from: 'in', text: r.reply });
  speakVoice(key, r.reply);

  if (r.gamble) {
    if (Math.random() < r.gamble.winChance) {
      addMoney(r.gamble.winReward, 'Темка Димона сработала!');
      chat.msgs.push({ from: 'in', text: `БРО!! Темка зашла!! Скинул тебе ${fmt(r.gamble.winReward)} 🔥` });
      showPush('🔥', 'Темка Димона зашла!', `На карту пришло ${fmt(r.gamble.winReward)}`, 'messenger');
    } else {
      SFX.error();
      chat.msgs.push({ from: 'in', text: 'Бро, тут такое дело... темка прогорела 😅 Извини, отработаю!' });
      showPush('💀', 'Димон прогорел', 'Деньги сгорели в мем-коине...', 'messenger');
    }
  }

  chat.poolIdx = (chat.poolIdx + 1) % pool.length;
  chat.waiting = true;

  if (chat.msgs.length > 40) chat.msgs = chat.msgs.slice(-30);
  saveState();

  if (r.action === 'open_bank') {
    openApp('bank');
    return;
  }
  renderApp();
}

// ==================== 3. ОЛЕГБАНК ====================

function renderBank(el) {
  const debt = getTotalDebt();
  let loansHtml = state.loans.map(l => {
    if (l.amount <= 0) {
      return `
        <div class="card">
          <div class="card-title">✅ ${l.name}</div>
          <div class="card-sub accent-text">Полностью погашен!</div>
        </div>
      `;
    }
    const p10 = Math.max(2000, Math.ceil(l.amount * 0.1));
    return `
      <div class="card">
        <div class="card-title">${l.name}</div>
        <div class="card-sub">Остаток: <strong class="danger-text">${fmt(l.amount)}</strong> • Ставка ${(l.rate * 100).toFixed(1)}%/день</div>
        <div class="btn-row">
          <button class="btn btn-sm btn-ghost" onclick="payLoan('${l.id}', ${p10})">Внести ${fmt(p10)}</button>
          <button class="btn btn-sm btn-green" onclick="payLoan('${l.id}', ${Math.ceil(l.amount)})">Закрыть всё</button>
        </div>
      </div>
    `;
  }).join('');

  let txHtml = state.transactions.slice(0, 10).map(t => `
    <div style="display:flex;justify-content:space-between;padding:6px 0;border-bottom:1px solid rgba(255,255,255,0.06);font-size:12px;">
      <span>${t.text}</span>
      <strong class="${t.amount >= 0 ? 'accent-text' : 'danger-text'}">${t.amount >= 0 ? '+' : ''}${fmt(t.amount)}</strong>
    </div>
  `).join('');

  el.innerHTML = `
    <div class="card">
      <div class="card-sub">Текущий баланс</div>
      <div style="font-size:26px;font-weight:800;margin:4px 0;">${fmt(state.money)}</div>
      <div class="card-sub">Общий долг: <strong class="${debt > 0 ? 'danger-text' : 'accent-text'}">${debt > 0 ? fmt(debt) : '0 ₽ (Полная свобода!)'}</strong></div>
    </div>
    <div class="card-title">💳 Кредиты и займы</div>
    ${loansHtml}
    <div class="card">
      <div class="card-title">🧾 История операций</div>
      ${txHtml}
    </div>
  `;
}

function payLoan(id, sum) {
  const loan = state.loans.find(l => l.id === id);
  if (!loan || loan.amount <= 0) return;
  const toPay = Math.min(sum, Math.ceil(loan.amount));
  if (state.money < toPay) {
    SFX.error();
    showPush('🏦', 'Недостаточно средств', `Нужно ${fmt(toPay)}`, 'vibecode');
    return;
  }
  SFX.money();
  loan.amount = Math.max(0, loan.amount - toPay);
  state.totalPaidDebt += toPay;
  state.stress = Math.max(0, state.stress - 6);
  addMoney(-toPay, 'Погашение: ' + loan.name);

  if (getTotalDebt() === 0) {
    SFX.win();
    showPush('🎉', 'ВСЕ КРЕДИТЫ ЗАКРЫТЫ!', 'Коллекторы больше никогда не придут к Олегу!', 'bank');
    speakVoice('collector', 'Все кредиты закрыты, больше не придём!');
    state.chats.collector.msgs.push({ from: 'in', text: 'Олег, ты реально закрыл все 7 кредитов! Снимаю шляпу, больше не приходим!' });
    state.chats.collector.unread += 1;
  }
  saveState();
  renderApp();
}

// ==================== 4. GOOFISH ====================

function renderGooFish(el) {
  const brands = ['Все', 'Samsung', 'Oppo', 'OnePlus', 'iPhone', 'Xiaomi', 'Другие'];
  const tabsHtml = brands.map(b =>
    `<button class="tab-btn ${shopFilter === b ? 'active' : ''}" onclick="setShopFilter('${b}')">${b}</button>`
  ).join('');

  const list = shopFilter === 'Все'
    ? PHONES_CATALOG
    : PHONES_CATALOG.filter(p => p.brand === shopFilter);

  const cardsHtml = list.map(p => {
    const owned = state.ownedPhones.includes(p.id);
    return `
      <div class="phone-card">
        <div class="phone-visual">
          ${owned ? '<span class="owned-tag">На полке</span>' : ''}
          <div class="phone-body" style="background:${p.color}">
            <div class="cam-module ${p.style}"></div>
          </div>
        </div>
        <div class="phone-brand">${p.brand}</div>
        <div class="phone-model">${p.model}</div>
        <div class="card-sub">${p.chip}</div>
        <div class="phone-bonus">+${p.bonus}% к вайбкоду</div>
        <div class="phone-price">${fmt(p.price)}</div>
        <button class="btn btn-sm ${owned ? 'btn-ghost' : 'btn-amber'}" style="width:100%" onclick="${owned ? `openApp('shelf')` : `buyPhone('${p.id}')`}">
          ${owned ? 'На полке' : 'Купить'}
        </button>
      </div>
    `;
  }).join('');

  el.innerHTML = `
    <div class="tabs">${tabsHtml}</div>
    <div class="phone-grid">${cardsHtml}</div>
  `;
}

function setShopFilter(brand) {
  SFX.click();
  shopFilter = brand;
  renderApp();
}

function buyPhone(id) {
  const p = PHONES_CATALOG.find(x => x.id === id);
  if (!p || state.ownedPhones.includes(id)) return;
  if (state.money < p.price) {
    SFX.error();
    showPush('🐟', 'GooFish', `Не хватает на ${p.model}! Нужно ${fmt(p.price)}`, 'vibecode');
    return;
  }

  state.ownedPhones.push(id);
  state.stress = Math.max(0, state.stress - 10);
  addMoney(-p.price, 'GooFish: ' + p.model);
  Room3D.syncShelf();

  if (id === 'px_6') {
    playPixel6Meme();
    showPush('📱', 'У меня Пиксель 6!', 'Google Pixel 6 появился на 3D-полке в комнате!', 'shelf', true);
    if (getTotalDebt() > 0) {
      state.chats.wife.msgs.push({ from: 'in', text: 'ОЛЕГ!! Ты реально купил Pixel 6 и теперь ходишь по комнате и орёшь «У меня Пиксель 6»?! 😤' });
      state.chats.wife.unread += 1;
      state.chats.wife.waiting = false;
    }
  } else {
    SFX.win();
    showPush('📱', 'Поставлен на 3D-полку!', `${p.model} теперь стоит на стеллаже в комнате (+${p.bonus}%)`, 'shelf');
    if (getTotalDebt() > 0) {
      const wifeLine = `Олег! Ты реально купил ${p.model} при живых кредитах?!`;
      state.chats.wife.msgs.push({ from: 'in', text: wifeLine + ' 😤' });
      state.chats.wife.unread += 1;
      state.chats.wife.waiting = false;
      speakVoice('wife', wifeLine);
    }
  }

  saveState();
  renderApp();
}

// ==================== 5. МОЯ ПОЛКА + ПРОШИВКА (16:00 ПО ПЕКИНУ) ====================

function startFlashGame(phoneId) {
  SFX.click();
  stopFlashGame();
  flashGame = { phoneId: phoneId, sec: 15 * 3600 + 56 * 60 };
  renderApp();

  flashInterval = setInterval(() => {
    if (!flashGame) return;
    flashGame.sec += 10;
    const clockEl = document.getElementById('beijing-clock');
    const h = Math.floor(flashGame.sec / 3600);
    const m = Math.floor((flashGame.sec % 3600) / 60);
    const isTarget = (h === 16 && m === 0);

    SFX.tick(isTarget);

    if (clockEl) {
      clockEl.textContent = formatBeijing(flashGame.sec);
      clockEl.style.color = isTarget ? '#4ade80' : '#f8fafc';
    }
    if (flashGame.sec >= 16 * 3600 + 2 * 60) {
      attemptFlash(true);
    }
  }, 110);
}

function formatBeijing(totalSec) {
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function attemptFlash(timeout = false) {
  if (!flashGame) return;
  const p = PHONES_CATALOG.find(x => x.id === flashGame.phoneId);
  const h = Math.floor(flashGame.sec / 3600);
  const m = Math.floor((flashGame.sec % 3600) / 60);
  const caught = !timeout && h === 16 && m === 0;

  stopFlashGame();

  if (caught && p) {
    SFX.win();
    if (!state.flashedPhones.includes(p.id)) state.flashedPhones.push(p.id);
    saveState();
    Room3D.syncShelf();
    showPush('⚡', 'Прошивка успешна!', `${p.model} прошит ровно в 16:00 по Пекину! Бонус удвоен (+${p.bonus * 2}%)`, 'shelf');
    speakVoice('system', 'Прошивка успешна!');
    renderApp();
  } else if (p) {
    SFX.brick();
    state.ownedPhones = state.ownedPhones.filter(id => id !== p.id);
    state.flashedPhones = state.flashedPhones.filter(id => id !== p.id);
    if (state.activePhoneName === p.model) state.activePhoneName = 'Старый Android';
    state.stress = Math.min(100, state.stress + 15);
    subView = null;
    saveState();
    Room3D.syncShelf();
    updateHomeUI();
    showPush('💀', 'КИРПИЧ!', `Не попал в 16:00 по Пекину! ${p.model} окирпичился и исчез с полки!`, 'goofish');
    speakVoice('system', 'Кирпич!');
    renderApp();
  }
}

function renderShelf(el) {
  if (flashGame) {
    const p = PHONES_CATALOG.find(x => x.id === flashGame.phoneId);
    el.innerHTML = `
      <div class="card" style="text-align:center;padding:16px 14px;">
        <div class="card-title">🇨🇳 Разблокировка загрузчика</div>
        <div class="card-sub">Модель: <strong>${p ? p.model : ''}</strong></div>
        <div class="card-sub" style="margin-top:4px;">Нажми кнопку ровно когда на часах будет <strong class="accent-text">16:00</strong> по Пекину!</div>
        <div style="font-size:40px;font-weight:900;font-family:monospace;margin:16px 0;letter-spacing:2px;" id="beijing-clock">
          ${formatBeijing(flashGame.sec)}
        </div>
        <div class="card-sub danger-text" style="margin-bottom:12px;">⚠️ Промахнёшься — телефон превратится в кирпич и исчезнет с полки!</div>
        <button class="btn btn-amber" style="padding:14px;font-size:15px;" onclick="attemptFlash(false)">⚡ ПРОШИТЬ СЕЙЧАС!</button>
      </div>
    `;
    return;
  }

  if (subView) {
    const p = PHONES_CATALOG.find(x => x.id === subView);
    if (!p) { subView = null; renderApp(); return; }
    const sellPrice = Math.floor(p.price * 0.7);
    const isMain = state.activePhoneName === p.model;
    const isFlashed = state.flashedPhones.includes(p.id);
    const actualBonus = isFlashed ? p.bonus * 2 : p.bonus;

    el.innerHTML = `
      <div class="card" style="text-align:center">
        <div class="phone-visual" style="height:130px;margin-bottom:10px;">
          ${isFlashed ? '<span class="owned-tag" style="background:#38bdf8;color:#082f49;">⚡ Прошит x2</span>' : ''}
          <div class="phone-body" style="width:66px;height:114px;background:${p.color}">
            <div class="cam-module ${p.style}"></div>
          </div>
        </div>
        <div class="phone-brand">${p.brand}</div>
        <div style="font-size:18px;font-weight:800;margin:3px 0;">${p.model}</div>
        <div class="card-sub">Процессор: ${p.chip} • ${p.cam}</div>
        <div class="phone-bonus" style="margin-top:6px;font-size:13px;">Бонус к вайбкоду: +${actualBonus}% ${isFlashed ? '(Удвоен!)' : ''} • Престиж: +${p.prestige}</div>

        ${p.id === 'px_6' ? `
          <div class="btn-row" style="margin-top:10px;">
            <button class="btn" onclick="playPixel6Meme()">🔊 Похвастаться («У меня Пиксель 6»)</button>
          </div>
        ` : ''}

        <div class="btn-row" style="margin-top:10px;">
          <button class="btn ${isMain ? 'btn-ghost' : 'btn-green'}" onclick="equipPhone('${p.id}')">
            ${isMain ? '✓ Основной телефон' : 'Сделать основным'}
          </button>
          ${isFlashed
            ? `<button class="btn btn-ghost" disabled>⚡ Прошит</button>`
            : `<button class="btn btn-amber" onclick="startFlashGame('${p.id}')">🔓 Прошить (16:00 Пекин)</button>`
          }
        </div>

        <div class="btn-row">
          <button class="btn btn-red" onclick="sellPhone('${p.id}')">Продать на вторичке за ${fmt(sellPrice)}</button>
        </div>
      </div>
    `;
    return;
  }

  if (state.ownedPhones.length === 0) {
    el.innerHTML = `
      <div class="card" style="text-align:center;padding:24px 16px;">
        <div style="font-size:40px;margin-bottom:8px;">📦</div>
        <div class="card-title">3D-полка в комнате пока пуста</div>
        <div class="card-sub">Купи смартфоны на GooFish — и они появятся на стеллаже прямо в комнате Олега!</div>
        <div class="btn-row" style="margin-top:12px;">
          <button class="btn btn-amber" onclick="openApp('goofish')">Перейти в GooFish</button>
        </div>
      </div>
    `;
    return;
  }

  const cardsHtml = state.ownedPhones.map(id => {
    const p = PHONES_CATALOG.find(x => x.id === id);
    if (!p) return '';
    const isMain = state.activePhoneName === p.model;
    const isFlashed = state.flashedPhones.includes(p.id);
    return `
      <div class="phone-card" onclick="inspectPhone('${p.id}')">
        <div class="phone-visual">
          ${isMain ? '<span class="owned-tag">Основной</span>' : (isFlashed ? '<span class="owned-tag" style="background:#38bdf8;color:#082f49;">⚡ x2</span>' : '')}
          <div class="phone-body" style="background:${p.color}">
            <div class="cam-module ${p.style}"></div>
          </div>
        </div>
        <div class="phone-brand">${p.brand}</div>
        <div class="phone-model">${p.model}</div>
        <div class="phone-bonus">+${isFlashed ? p.bonus * 2 : p.bonus}% вайбкод ${isFlashed ? '⚡' : ''}</div>
      </div>
    `;
  }).join('');

  el.innerHTML = `
    <div class="card">
      <div class="card-title">3D-полка Олега: ${state.ownedPhones.length} / ${PHONES_CATALOG.length}</div>
      <div class="card-sub">Общий буст к вайбкоду: <strong class="accent-text">+${getPhoneBonusPercent()}%</strong> • Прошито: <strong>${state.flashedPhones.length}</strong></div>
    </div>
    <div class="phone-grid">${cardsHtml}</div>
  `;
}

function inspectPhone(id) {
  SFX.click();
  subView = id;
  renderApp();
}

function equipPhone(id) {
  SFX.win();
  const p = PHONES_CATALOG.find(x => x.id === id);
  if (!p) return;
  state.activePhoneName = p.model;
  state.wallpaper = p.wp;
  saveState();
  Room3D.syncShelf();
  updateHomeUI();
  showPush('✨', 'Новый основной телефон', `Теперь Олег сидит с ${p.model}!`, 'shelf');
  renderApp();
}

function sellPhone(id) {
  const p = PHONES_CATALOG.find(x => x.id === id);
  if (!p) return;
  const sellPrice = Math.floor(p.price * 0.7);
  state.ownedPhones = state.ownedPhones.filter(x => x !== id);
  state.flashedPhones = state.flashedPhones.filter(x => x !== id);
  if (state.activePhoneName === p.model) state.activePhoneName = 'Старый Android';
  addMoney(sellPrice, 'Продажа: ' + p.model);
  subView = null;
  saveState();
  Room3D.syncShelf();
  renderApp();
}

// ==================== 6. ТЕЛЕФОН И ЗВОНКИ ====================

function renderDialer(el) {
  const listHtml = state.calls.slice(0, 14).map(c => `
    <div class="chat-item">
      <div class="chat-ava">${c.type === 'collector' ? '🤬' : c.type === 'work' ? '💼' : '📞'}</div>
      <div class="chat-meta">
        <div class="chat-name">${c.name}</div>
        <div class="chat-preview">${c.status} • ${c.time}</div>
      </div>
    </div>
  `).join('');

  el.innerHTML = `
    <div class="card">
      <div class="card-title">🛡️ Антиспам-фильтр</div>
      <div class="card-sub">${state.antiSpam ? 'Активирован! Звонков от коллекторов в 2 раза меньше.' : 'Блокирует половину звонков от коллекторов.'}</div>
      <div class="btn-row">
        ${state.antiSpam
          ? `<button class="btn btn-ghost" disabled>✓ Подключено</button>`
          : `<button class="btn btn-green" onclick="buyAntiSpam()">Подключить за 15 000 ₽</button>`
        }
      </div>
    </div>
    <div class="card-title">Недавние вызовы</div>
    ${listHtml}
  `;
}

function buyAntiSpam() {
  if (state.money < 15000) {
    SFX.error();
    showPush('📞', 'Не хватает денег', 'Нужно 15 000 ₽', 'vibecode');
    return;
  }
  SFX.win();
  state.antiSpam = true;
  addMoney(-15000, 'Подписка Антиспам');
  renderApp();
}

function triggerIncomingCall() {
  if (flashGame || Room3D.isFightActive()) return;
  if (!document.getElementById('call-overlay').classList.contains('hidden')) return;
  const debt = getTotalDebt();

  let pool = CALL_SCRIPTS.filter(c => {
    if (c.type === 'collector') {
      if (debt <= 0) return false;
      if (state.antiSpam && Math.random() < 0.55) return false;
    }
    return true;
  });

  if (pool.length === 0) return;
  const picked = pool[Math.floor(Math.random() * pool.length)];
  const rawLine = picked.lines[Math.floor(Math.random() * picked.lines.length)];

  currentCall = {
    name: picked.name,
    avatar: picked.avatar,
    type: picked.type,
    text: rawLine.replace('{debt}', fmt(debt)),
    btn1: picked.btn1,
    btn2: picked.btn2
  };

  document.getElementById('call-avatar').textContent = currentCall.avatar;
  document.getElementById('call-name').textContent = currentCall.name;
  document.getElementById('call-sub').textContent = 'Входящий вызов...';
  document.getElementById('call-dialog').classList.add('hidden');
  document.getElementById('call-actions').innerHTML = `
    <button class="call-btn decline" onclick="declineCall()">✕ Сбросить</button>
    <button class="call-btn accept" onclick="acceptCall()">✓ Ответить</button>
  `;
  document.getElementById('call-overlay').classList.remove('hidden');
  SFX.startRingtone();
}

function acceptCall() {
  if (!currentCall) return;
  SFX.stopRingtone();
  SFX.click();
  document.getElementById('call-sub').textContent = 'Идёт разговор 00:05';
  const dlg = document.getElementById('call-dialog');
  dlg.textContent = currentCall.text;
  dlg.classList.remove('hidden');
  speakVoice(currentCall.type, currentCall.text);
  document.getElementById('call-actions').innerHTML = `
    <button class="call-btn decline" onclick="finishCall(1)">${currentCall.btn1.text}</button>
    <button class="call-btn accept" onclick="finishCall(2)">${currentCall.btn2.text}</button>
  `;
}

function declineCall() {
  if (!currentCall) return;
  SFX.stopRingtone();
  stopVoice();
  SFX.click();
  logCall(currentCall.name, 'Сброшен', currentCall.type);
  state.stress = Math.min(100, state.stress + 3);
  document.getElementById('call-overlay').classList.add('hidden');
  currentCall = null;
  saveState();
  updateHomeUI();
}

function finishCall(choice) {
  if (!currentCall) return;
  SFX.stopRingtone();
  stopVoice();
  SFX.click();
  const opt = choice === 1 ? currentCall.btn1 : currentCall.btn2;
  logCall(currentCall.name, opt.status, currentCall.type);
  state.stress = Math.max(0, Math.min(100, state.stress + (opt.stress || 0)));
  if (opt.reward) addMoney(opt.reward, 'Звонок: ' + currentCall.name);
  document.getElementById('call-overlay').classList.add('hidden');
  currentCall = null;
  saveState();
  updateHomeUI();
}

function logCall(name, status, type) {
  const time = String(state.hour).padStart(2, '0') + ':' + String(state.minute).padStart(2, '0');
  state.calls.unshift({ name, status, time, type });
  if (state.calls.length > 20) state.calls.pop();
}

// ==================== 7. НАСТРОЙКИ И ДОСТИЖЕНИЯ ====================

function toggleSfx() {
  state.sfxEnabled = !state.sfxEnabled;
  saveState();
  if (state.sfxEnabled) SFX.click();
  renderApp();
}

function toggleVoice() {
  state.voiceEnabled = !state.voiceEnabled;
  saveState();
  if (state.voiceEnabled) speakVoice('system', 'Восемь бит включено!');
  else stopVoice();
  renderApp();
}

function renderSettings(el) {
  const wps = [
    { id: 'wp-1', name: 'Глубокий синий' },
    { id: 'wp-2', name: 'Закатный титан' },
    { id: 'wp-3', name: 'Изумрудный неон' },
    { id: 'wp-4', name: 'Фиолетовый космос' },
    { id: 'wp-5', name: 'Строгий графит' }
  ];

  const achs = [
    { title: 'Первый заказ', done: state.ordersDone >= 1 },
    { title: 'Побил коллектора в квартире!', done: state.raidsWon >= 1 },
    { title: 'Гроза МФО (5 побед над коллекторами)', done: state.raidsWon >= 5 },
    { title: 'Первый смартфон на 3D-полке', done: state.ownedPhones.length >= 1 },
    { title: 'Поймал 16:00 по Пекину (прошил телефон)', done: state.flashedPhones.length >= 1 },
    { title: 'Коллекционер (10 телефонов)', done: state.ownedPhones.length >= 10 },
    { title: 'Магнат Полки (25 телефонов)', done: state.ownedPhones.length >= 25 },
    { title: `Собрал все ${PHONES_CATALOG.length} смартфонов!`, done: state.ownedPhones.length >= PHONES_CATALOG.length },
    { title: 'Миллионер Олег', done: state.totalEarned >= 1000000 },
    { title: 'Закрыл все 7 кредитов!', done: getTotalDebt() === 0 }
  ];

  el.innerHTML = `
    <div class="card">
      <div class="card-title">🔊 Звук и 8-битные голоса</div>
      <div class="btn-row">
        <button class="btn ${state.sfxEnabled ? 'btn-green' : 'btn-ghost'}" onclick="toggleSfx()">
          ${state.sfxEnabled ? '🔊 Звуки: ВКЛ' : '🔇 Звуки: ВЫКЛ'}
        </button>
        <button class="btn ${state.voiceEnabled ? 'btn-green' : 'btn-ghost'}" onclick="toggleVoice()">
          ${state.voiceEnabled ? '🗣️ 8-бит голоса: ВКЛ' : '🔇 8-бит голоса: ВЫКЛ'}
        </button>
      </div>
    </div>

    <div class="card">
      <div class="card-title">📊 Профиль Олега</div>
      <div class="card-sub">Ранг: <strong class="accent-text">${getRank()}</strong> • Прожито дней: <strong>${state.day}</strong></div>
      <div class="card-sub">Побед над коллекторами: <strong class="accent-text">${state.raidsWon}</strong> • Поражений: <strong class="danger-text">${state.raidsLost}</strong></div>
      <div class="card-sub">Всего заработано: <strong class="accent-text">${fmt(state.totalEarned)}</strong> • Долгов выплачено: <strong>${fmt(state.totalPaidDebt)}</strong></div>
      <div class="card-sub">Смартфонов: <strong>${state.ownedPhones.length} / ${PHONES_CATALOG.length}</strong> • Прошито: <strong>${state.flashedPhones.length}</strong></div>
    </div>

    <div class="card">
      <div class="card-title">🏆 Достижения</div>
      ${achs.map(a => `<div class="card-sub" style="margin:4px 0;">${a.done ? '✅' : '⬜'} ${a.title}</div>`).join('')}
    </div>

    <div class="card">
      <div class="card-title">🎨 Обои телефона</div>
      <div class="btn-row" style="flex-wrap:wrap">
        ${wps.map(w => `<button class="btn btn-sm ${state.wallpaper === w.id ? '' : 'btn-ghost'}" onclick="setWallpaper('${w.id}')">${w.name}</button>`).join('')}
      </div>
    </div>

    <div class="card">
      <div class="card-title">💾 Сохранение</div>
      <div class="btn-row">
        <button class="btn btn-red" onclick="resetGame()">Сбросить игру заново</button>
      </div>
    </div>
  `;
}

function setWallpaper(wp) {
  SFX.click();
  state.wallpaper = wp;
  saveState();
  updateHomeUI();
  renderApp();
}

function resetGame() {
  if (!confirm('Точно сбросить весь прогресс Олега?')) return;
  stopVoice();
  SFX.stopRingtone();
  Room3D.cancelFight();
  localStorage.removeItem('olegos_save_v2');
  state = JSON.parse(JSON.stringify(DEFAULT_STATE));
  activeOrder = null;
  stopFlashGame();
  Room3D.syncShelf();
  closePhone();
}

// ==================== ИГРОВОЙ ЦИКЛ ====================

setInterval(() => {
  if (Room3D.isFightActive()) return;

  state.minute += 15;
  if (state.minute >= 60) {
    state.minute = 0;
    state.hour += 1;
    Room3D.updateLighting(state.hour);
  }
  if (state.hour >= 24) {
    state.hour = 8;
    state.day += 1;
    Room3D.updateLighting(state.hour);
    onNewDay();
  }

  if (state.passiveIncome > 0) {
    state.money += state.passiveIncome;
    state.totalEarned += state.passiveIncome;
  }

  if (getTotalDebt() > 0 && state.lastRaidDay < state.day && state.hour >= 10 && !flashGame) {
    startDailyCollectorRaid();
    return;
  }

  if (Math.random() < 0.05) {
    triggerIncomingCall();
  } else if (Math.random() < 0.08) {
    triggerRandomMessage();
  }

  saveState();
  updateHomeUI();
}, 4000);

function onNewDay() {
  let addedInterest = 0;
  state.loans.forEach(l => {
    if (l.amount > 0) {
      const inc = Math.ceil(l.amount * l.rate);
      l.amount += inc;
      addedInterest += inc;
    }
  });

  if (addedInterest > 0) {
    showPush('🏦', `День ${state.day}: начислены проценты`, `По кредитам накапало +${fmt(addedInterest)}. Жди коллекторов!`, 'bank');
  } else {
    showPush('☀️', `Наступил День ${state.day}`, 'Долгов нет — заполняй 3D-полку флагманами!', 'goofish');
  }
}

function triggerRandomMessage() {
  const keys = Object.keys(state.chats);
  const key = keys[Math.floor(Math.random() * keys.length)];
  if (key === 'collector' && getTotalDebt() <= 0) return;

  const chat = state.chats[key];
  const pool = DIALOG_POOLS[key];
  chat.poolIdx = Math.floor(Math.random() * pool.length);
  const txt = pool[chat.poolIdx].in;

  chat.waiting = false;
  chat.msgs.push({ from: 'in', text: txt });
  chat.unread += 1;
  showPush(chat.avatar, chat.name, txt, 'messenger');
  if (phoneOpen && currentApp === 'messenger') renderApp();
}

// ==================== ЗАПУСК ====================

Room3D.init();
Room3D.syncShelf();
Room3D.updateLighting(state.hour);
updateHomeUI();
