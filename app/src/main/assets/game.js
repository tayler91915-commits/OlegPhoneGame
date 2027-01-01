// ==================== ЗВУКОВОЙ ДВИЖОК (SFX + 8-БИТ ГОЛОСА + LO-FI РАДИО) ====================

let audioCtx = null;
let ringtoneTimer = null;
let voiceTimers = [];
let radioInterval = null;
let radioStep = 0;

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
  coffee() {
    playTone(320, 0.09, 'sine', 0.11, 0);
    playTone(460, 0.09, 'sine', 0.11, 0.1);
    playTone(640, 0.14, 'triangle', 0.12, 0.2);
  },
  purr() {
    playTone(140, 0.18, 'triangle', 0.11, 0);
    playTone(155, 0.22, 'triangle', 0.11, 0.18);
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
    if (ringtoneTimer) { clearInterval(ringtoneTimer); ringtoneTimer = null; }
  }
};

// Характерные 8-битные неразборчивые голоса для каждого персонажа
const VOICE_8BIT_PROFILES = {
  collector: { wave: 'sawtooth', baseFreq: 108, range: 40,  stepMs: 92,  dur: 0.072, slide: -24, filterHz: 650,  vol: 0.12  },
  mama:      { wave: 'triangle', baseFreq: 455, range: 110, stepMs: 78,  dur: 0.064, slide: 30,  filterHz: 2400, vol: 0.13  },
  wife:      { wave: 'square',   baseFreq: 540, range: 195, stepMs: 58,  dur: 0.048, slide: 48,  filterHz: 2600, vol: 0.085 },
  dad:       { wave: 'square',   baseFreq: 158, range: 36,  stepMs: 108, dur: 0.082, slide: -14, filterHz: 760,  vol: 0.10  },
  dimon:     { wave: 'square',   baseFreq: 310, range: 155, stepMs: 54,  dur: 0.044, slide: 22,  filterHz: 1900, vol: 0.09  },
  artur:     { wave: 'triangle', baseFreq: 255, range: 65,  stepMs: 68,  dur: 0.052, slide: -8,  filterHz: 1500, vol: 0.12  },
  system:    { wave: 'square',   baseFreq: 370, range: 90,  stepMs: 60,  dur: 0.046, slide: 12,  filterHz: 1800, vol: 0.085 }
};
VOICE_8BIT_PROFILES.family = VOICE_8BIT_PROFILES.mama;
VOICE_8BIT_PROFILES.friend = VOICE_8BIT_PROFILES.dimon;
VOICE_8BIT_PROFILES.work   = VOICE_8BIT_PROFILES.artur;

function stopVoice() {
  for (let i = 0; i < voiceTimers.length; i++) clearTimeout(voiceTimers[i]);
  voiceTimers = [];
  if (window.AndroidTTS && typeof window.AndroidTTS.stop === 'function') window.AndroidTTS.stop();
}

function play8BitSyllable(prof, seed, isAccent) {
  if (!state || !state.voiceEnabled) return;
  const ctx = getAudioCtx();
  if (!ctx) return;

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const filter = ctx.createBiquadFilter();
  const gain = ctx.createGain();

  const stepIdx = Math.abs(seed) % 6;
  const jitter = (Math.random() - 0.5) * 14;
  const startFreq = Math.max(65, prof.baseFreq + (stepIdx / 5) * prof.range + (isAccent ? 35 : 0) + jitter);
  const endFreq = Math.max(55, startFreq + prof.slide);

  osc.type = prof.wave;
  osc.frequency.setValueAtTime(startFreq, now);
  osc.frequency.exponentialRampToValueAtTime(endFreq, now + prof.dur);

  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(prof.filterHz, now);

  gain.gain.setValueAtTime(0.001, now);
  gain.gain.linearRampToValueAtTime(prof.vol, now + 0.008);
  gain.gain.exponentialRampToValueAtTime(0.001, now + prof.dur);

  osc.connect(filter); filter.connect(gain); gain.connect(ctx.destination);
  osc.start(now); osc.stop(now + prof.dur + 0.01);
}

function speakVoice(who, text) {
  if (!state || !state.voiceEnabled) return;
  stopVoice();
  const prof = VOICE_8BIT_PROFILES[who] || VOICE_8BIT_PROFILES.system;
  const raw = String(text || 'бип буп').replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, '').trim();
  if (!raw) return;

  const maxBlips = Math.min(18, Math.max(7, Math.floor(raw.length / 3)));
  let tMs = 0, blips = 0;
  for (let i = 0; i < raw.length && blips < maxBlips; i++) {
    const ch = raw[i];
    if (ch === ' ') { tMs += Math.floor(prof.stepMs * 0.45); continue; }
    if (ch === ',' || ch === '.' || ch === '!' || ch === '?') { tMs += Math.floor(prof.stepMs * 1.1); continue; }
    if (i % 2 === 1 && blips > 0) continue;
    const code = ch.charCodeAt(0) + i * 7;
    const isAccent = raw[i + 1] === '!' || raw[i + 1] === '?' || ch === ch.toUpperCase();
    const delay = tMs;
    voiceTimers.push(setTimeout(() => play8BitSyllable(prof, code, isAccent), delay));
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

// Процедурное Lo-Fi Радио
const RADIO_TRACKS = [
  { id: 'off',   name: '🔇 Выключено',        tempo: 0,   notes: [] },
  { id: 'lofi',  name: '🌙 Ночной Вайбкод',   tempo: 420, notes: [261, 329, 392, 493, 293, 349, 440, 523] },
  { id: 'chill', name: '☕ Кофейный 8-Бит',   tempo: 340, notes: [220, 261, 329, 392, 196, 246, 293, 392] },
  { id: 'city',  name: '🏙️ Москва-Сити Синт', tempo: 280, notes: [174, 220, 261, 349, 196, 246, 293, 392] }
];

function setRadioTrack(trackId) {
  state.radioTrack = trackId;
  saveState();
  if (radioInterval) { clearInterval(radioInterval); radioInterval = null; }
  const tr = RADIO_TRACKS.find(t => t.id === trackId);
  if (!tr || tr.id === 'off') {
    if (currentApp === 'music') renderApp();
    return;
  }
  radioStep = 0;
  radioInterval = setInterval(() => {
    if (!state.sfxEnabled || state.radioTrack === 'off') return;
    const note = tr.notes[radioStep % tr.notes.length];
    playTone(note, 0.28, 'triangle', 0.045, 0);
    if (radioStep % 2 === 0) playTone(note / 2, 0.24, 'sine', 0.05, 0);
    radioStep++;
  }, tr.tempo);
  if (currentApp === 'music') renderApp();
}

// ==================== КОНСТРУКТОР ПК ПО ЗАПЧАСТЯМ ====================

const PC_PART_CATALOG = {
  pc: {
    label: '🖥️ Системник и Видеокарта',
    tiers: [
      { level: 0, name: 'Старый ноутбук', desc: 'Базовый ноут, шумит как самолёт.', price: 0, bonus: 0, tap: 0 },
      { level: 1, name: 'Офисный ПК (i5 + 16 ГБ)', desc: 'Отдельный системник и монитор на столе.', price: 35000, bonus: 15, tap: 1 },
      { level: 2, name: 'Игровой ПК (RTX 4080 + RGB)', desc: 'Стеклянный корпус и 3 крутящихся RGB-кулера.', price: 135000, bonus: 40, tap: 4 },
      { level: 3, name: 'Монстр RTX 5090 + 128 ГБ ОЗУ', desc: 'Топовый RGB-сетап для тяжёлых нейросетей.', price: 480000, bonus: 90, tap: 10 }
    ]
  },
  monitors: {
    label: '📺 Мониторы и Акустика',
    tiers: [
      { level: 1, name: '1 экран', desc: 'Один базовый дисплей.', price: 0, bonus: 0, tap: 0 },
      { level: 2, name: '2 монитора (Ультраширик + Чат)', desc: 'Слева появляется вертикальный монитор для логов и чата.', price: 65000, bonus: 20, tap: 2 },
      { level: 3, name: '3 монитора + Студийные колонки', desc: 'Полная панорама экранов и 2 колонки на столе.', price: 210000, bonus: 45, tap: 5 }
    ]
  },
  mic: {
    label: '🎙️ Микрофон и Свет для стримов',
    tiers: [
      { level: 0, name: 'Встроенный микрофон', desc: 'Базовый звук, мало донатов на ОлегТвич.', price: 0, bonus: 0, tap: 0 },
      { level: 1, name: 'Студийный микрофон на пантографе', desc: 'Появляется 3D-микрофон с поп-фильтром (+60% донатов).', price: 45000, bonus: 15, tap: 1 },
      { level: 2, name: 'Микрофон + Кольцевая лампа', desc: 'Топ-картинка для ОлегТвич (+120% донатов).', price: 110000, bonus: 30, tap: 2 }
    ]
  },
  chair: {
    label: '💺 Кресло Олега',
    tiers: [
      { level: 0, name: 'Деревянный стул', desc: 'Спина болит, энергия тратится быстрее.', price: 0, bonus: 0, tap: 0 },
      { level: 1, name: 'Офисное кресло', desc: 'Мягкая спинка и меньше усталости.', price: 25000, bonus: 10, tap: 0 },
      { level: 2, name: 'Премиум геймерское кресло', desc: 'Максимальный комфорт и +25% к доходу.', price: 85000, bonus: 25, tap: 2 }
    ]
  }
};

// ==================== НЕДВИЖИМОСТЬ, АВТО, ЕДА, ДЕКОР, ПОГОДА ====================

const APARTMENTS = [
  { level: 0, name: 'Панелька (СССР)',        icon: '🏚️', desc: 'Советские обои, ковёр на стене, вид на хрущёвки и трассу.', price: 0,       bonus: 0   },
  { level: 1, name: 'Светлая студия',         icon: '🏢', desc: 'Свежий ремонт, рейки за столом и новостройки за окном.',    price: 240000,  bonus: 15  },
  { level: 2, name: 'Лофт в центре',          icon: '🧱', desc: 'Кирпичные стены, тёмный паркет и атмосферный квартал.',     price: 820000,  bonus: 40  },
  { level: 3, name: 'Бизнес-апартаменты',     icon: '🌆', desc: 'Большие окна, широкая трасса с трафиком и стиль.',          price: 2400000, bonus: 85  },
  { level: 4, name: 'Пентхаус в Москва-Сити', icon: '🏙️', desc: 'Мрамор, золото и панорама небоскрёбов с маячками в пол!',   price: 6500000, bonus: 170 }
];

const CARS_CATALOG = [
  { id: 'granta', name: 'Лада Гранта Спорт', icon: '🚗', price: 450000,  color: '#64748b', shape: 'sedan', bonus: 15,  desc: 'Классика двора. Паркуется под окном и во дворе.' },
  { id: 'bmw_m5', name: 'BMW M5 F90',        icon: '🏎️', price: 1800000, color: '#1d4ed8', shape: 'sedan', bonus: 35,  desc: 'Синий хищник для поездок в свой IT-офис.' },
  { id: 'gelik',  name: 'Mercedes G-Class',  icon: '🚙', price: 4200000, color: '#111827', shape: 'suv',   bonus: 65,  desc: 'Чёрный Гелик — коллекторы обходят двор стороной.' },
  { id: 'lambo',  name: 'Lamborghini Huracan', icon: '⚡', price: 9500000, color: '#eab308', shape: 'sport', bonus: 120, desc: 'Жёлтый суперкар, сияет под окнами Москва-Сити!' }
];

const FOOD_MENU = [
  { id: 'doshik',  name: 'Доширак',           icon: '🍜', price: 250,  hunger: 25, energy: 5,  stress: -3  },
  { id: 'shaurma', name: 'Шаурма от Ашота',   icon: '🌯', price: 550,  hunger: 48, energy: 10, stress: -7  },
  { id: 'pizza',   name: 'Пицца Пепперони',   icon: '🍕', price: 1200, hunger: 75, energy: 15, stress: -12 },
  { id: 'energy',  name: 'Энергетик + Суши',  icon: '🥫', price: 1800, hunger: 55, energy: 55, stress: -14 }
];

const WALL_TINTS = [
  { hex: '#ffffff', name: 'Родной' },
  { hex: '#dbeafe', name: 'Небо' },
  { hex: '#fef3c7', name: 'Тёплый' },
  { hex: '#f3e8ff', name: 'Неон' },
  { hex: '#bbf7d0', name: 'Мята' },
  { hex: '#fecdd3', name: 'Розовый' }
];

const WEATHER_INFO = {
  clear: { icon: '☀️', name: 'Ясно'  },
  rain:  { icon: '🌧️', name: 'Дождь' },
  storm: { icon: '⛈️', name: 'Гроза' },
  snow:  { icon: '❄️', name: 'Снег'  }
};

const GUEST_POOL = [
  {
    id: 'wife', name: 'Жена Лена 💍', color: '#ec4899', hairColor: '#f59e0b',
    greeting: 'Олег, я зашла проверить, как ты тут! Принесла тебе перекус ❤️',
    reward: 0, hunger: 30, stress: -15
  },
  {
    id: 'dad', name: 'Батя 🛠️', color: '#1d4ed8', hairColor: '#475569',
    greeting: 'Здорово, сын! Заглянул по дороге из гаража, держи 4 000 ₽ на дела!',
    reward: 4000, hunger: 0, stress: -10
  },
  {
    id: 'dimon', name: 'Друг Димон 🍺', color: '#10b981', hairColor: '#292524',
    greeting: 'Здарова, бро! Зашёл заценить твою полку и комп! Подкинул 3 000 ₽ с темки!',
    reward: 3000, hunger: 10, stress: -12
  }
];

const COLLECTOR_FIGHTERS = [
  { name: '🤬 Коллектор Игорь',   baseHp: 90,  baseDmg: 12, speed: 1.55, color: 0x1e293b, accentColor: 0xef4444, hatType: 'beanie',  archetype: 'brawler', shout: 'Эй Олег открывай!' },
  { name: '💪 Славик «Вышибала»', baseHp: 118, baseDmg: 15, speed: 1.65, color: 0x7f1d1d, accentColor: 0xf59e0b, hatType: 'bald',    archetype: 'tank',    shout: 'Гони деньги за микрозайм!' },
  { name: '🕶️ Арсен из МФО',      baseHp: 132, baseDmg: 17, speed: 1.82, color: 0x3b0764, accentColor: 0xa855f7, hatType: 'cap',     archetype: 'fast',    shout: 'Забираем телефоны с полки!' },
  { name: '👹 Бригадир Вован',    baseHp: 160, baseDmg: 20, speed: 1.75, color: 0x064e3b, accentColor: 0xfbbf24, hatType: 'ushanka', archetype: 'boss',    shout: 'Просрочка по кредитам!' }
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
  { id: 'up7', name: 'Облачный кластер для логов', desc: '+10 к силе тапа', cost: 220000, power: 10, passive: 0 },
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
  'AI: Добавил градиент и стеклянный блюр. Готово!'
];

const RANKS = [
  { min: 0, title: 'Должник из панельки' },
  { min: 50000, title: 'Начинающий промптер' },
  { min: 200000, title: 'Ночной вайбкодер' },
  { min: 600000, title: 'Гроза коллекторов' },
  { min: 1500000, title: 'Сеньор по промптам' },
  { min: 3500000, title: 'Магнат GooFish' },
  { min: 7000000, title: 'Король Смартфонов' },
  { min: 15000000, title: 'Хозяин Москва-Сити' }
];

// ==================== ДИАЛОГИ И ЗВОНКИ ====================

const DIALOG_POOLS = {
  mama: [
    {
      in: 'Олежка, ты поел? Закажи себе нормальной еды в ОлегЕде, не сиди голодный!',
      replies: [
        { text: 'Поел, мам! Заказал пиццу, не переживай', reply: 'Вот и правильно! Здоровье важнее этих компьютеров.', stress: -7 },
        { text: 'Скинул тебе 4 000 ₽ на вкусняшки ❤️', reply: 'Ой, сыночек, спасибо огромное! Пусть заказы идут рекой!', stress: -14, cost: 4000 }
      ]
    },
    {
      in: 'Сынок, мне тётя Люда сказала, что ты какой-то «вайбкодер» и стример. Это законно?',
      replies: [
        { text: 'Да, мам, это программирование с нейросетью 😂', reply: 'Ну слава богу! А то я уже испугалась.', stress: -5 },
        { text: 'Законно, мам, скоро свою IT-компанию открою!', reply: 'Дай бог, родной! Я в тебя всегда верила.', stress: -8 }
      ]
    },
    {
      in: 'Олег, передала тебе через батю банку огурцов и 2 000 ₽ на проезд.',
      replies: [
        { text: 'Спасибо, мам, ты лучшая! ❤️', reply: 'Кушай хорошо и ложись спать вовремя!', stress: -10, reward: 2000 },
        { text: 'Мам, не надо денег, я сам уже зарабатываю!', reply: 'Ой, какой взрослый стал! Горжусь тобой!', stress: -12 }
      ]
    }
  ],
  wife: [
    {
      in: 'Олег, опять коллекторы приходили! И только попробуй купить новый телефон, пока долги висят!',
      replies: [
        { text: 'Зай, я на вторичке перекупаю, чисто для бизнеса 😅', reply: 'Смотри мне, бизнесмен! Потом опять полка ломится!', stress: 2 },
        { text: 'Вот тебе 7 000 ₽ на маникюр и кофе 💅', reply: 'Ладно, прощён на сегодня 😘 Но кредиты всё равно гаси!', stress: -12, cost: 7000 }
      ]
    },
    {
      in: 'Когда мы уже из этой панельки переедем в нормальную квартиру и заведём кота?!',
      replies: [
        { text: 'Коплю на пентхаус в Москва-Сити, потерпи чуть-чуть 🏙️', reply: 'Ооо, вот это разговор! Я в тебя верю ❤️', stress: -8 },
        { text: 'Скоро куплю нам кота Барсика и Smart TV!', reply: 'Ураа!! Жду котика 🐱', stress: -6 }
      ]
    },
    {
      in: 'Надо за коммуналку и продукты закинуть 6 000 ₽, у меня карта пустая.',
      replies: [
        { text: 'Уже перевёл 6 000 ₽, держи 💸', reply: 'Спасибо, любимый! Вечером приготовлю твою любимую пасту.', stress: -10, cost: 6000 },
        { text: 'Зай, ща заказ сдам и сразу скину, потерпи часок', reply: 'Ок, жду! Только не потрать их на очередной смартфон!', stress: 3 }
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
      in: 'Мы видели твой стрим на ОлегТвич! Донаты есть, а на долги нет?!',
      replies: [
        { text: 'Подписывайся на канал, Игорь, отстань!', reply: 'Шутник, да? Завтра снова зайдём!', stress: 4 },
        { text: 'Ок, щас закину часть в ОлегБанк', reply: 'Ждём поступления средств.', stress: -4, action: 'open_bank' }
      ]
    }
  ],
  dad: [
    {
      in: 'Здорово, хакер. Как там твои нейросети? Машину себе ещё не взял?',
      replies: [
        { text: 'Привет, батя! Скоро поставлю тачку прямо под окном', reply: 'Мужик! Держи 2 000 ₽ на кофе и бензин.', stress: -6, reward: 2000 },
        { text: 'Всё отлично, сначала ПК прокачаю', reply: 'Правильно, рабочий инструмент — главное!', stress: -4 }
      ]
    },
    {
      in: 'Сын, у меня на телефоне память кончилась. Как удалить этот ваш кэш?',
      replies: [
        { text: 'Бать, заходи в Настройки -> Память -> Очистить кэш', reply: 'О, сработало! Красавчик! Держи 3 000 ₽.', stress: -8, reward: 3000 },
        { text: 'Потерпи, скоро подарю тебе нормальный телефон с моей полки!', reply: 'Ого, ловлю на слове! Только не розовый 😂', stress: -6 }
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
        { text: 'Нет уж, Димон, я сам на ОлегБирже торгую', reply: 'Скучный ты стал, Олег 😂', stress: -3 }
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
    }
  ]
};

const CALL_SCRIPTS = [
  {
    name: 'Коллектор Игорь', avatar: '🤬', type: 'collector',
    lines: ['Алло, Олег! У тебя долг {debt}! Скоро зайдём к тебе в квартиру!', 'Олег, мы уже во дворе стоим! Готовь деньги!'],
    btn1: { text: 'Послать и положить', status: 'Отбился по телефону', stress: -3 },
    btn2: { text: 'Ок, скоро закину', status: 'Пообещал заплатить', stress: 2 }
  },
  {
    name: 'Мама ❤️', avatar: '👩', type: 'family',
    lines: ['Олежка, алло! Ты поел? На улице погода портится, закрой окно!', 'Сынок, ты живой? Весь день за компом, хоть позвони маме!'],
    btn1: { text: 'Всё хорошо, мам, люблю!', status: 'Поговорил с мамой', stress: -10 },
    btn2: { text: 'Работаю, перезвоню ❤️', status: 'Короткий разговор', stress: -5 }
  },
  {
    name: 'Друг Димон 🍺', avatar: '😎', type: 'friend',
    lines: ['Алло, Олег! Выходи во двор, у Ашота свежая шаурма!', 'Бро, запускай ОлегТвич, я щас в чат залечу!'],
    btn1: { text: 'Обязательно, Димон!', status: 'Договорились с Димоном', stress: -8 },
    btn2: { text: 'Ща занят, вайбкожу', status: 'Сбросил Димона', stress: -2 }
  },
  {
    name: 'Заказчик Артур 💼', avatar: '💼', type: 'work',
    lines: ['Олег, клиент просит добавить «чтобы было как у Apple, но за 5 тысяч». Сделаешь?', 'Привет! Как там твой IT-офис? Накину сверху за срочность!'],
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
  streamsDone: 0,
  flipsDone: 0,
  raidsWon: 0,
  raidsLost: 0,
  lastRaidDay: 0,
  pcParts: { pc: 0, monitors: 1, mic: 0, chair: 0 },
  aptLevel: 0,
  ownedCars: [],
  activeCarId: null,
  decor: { wallTint: '#ffffff', tv: false, aquarium: false, rgb: false },
  hasCat: false,
  officeOwned: false,
  officeJuniors: 0,
  deskFood: null,
  weather: 'clear',
  coffeesDrunk: 0,
  radioTrack: 'off',
  crypto: {
    OLEG: { price: 1200, qty: 0, history: [1050, 1120, 1080, 1180, 1150, 1200] },
    VIBE: { price: 4800, qty: 0, history: [4600, 4900, 4700, 5100, 4650, 4800] },
    FISH: { price: 12500, qty: 0, history: [11800, 12400, 11900, 13100, 12200, 12500] }
  },
  day: 1,
  hour: 9,
  minute: 0,
  hunger: 90,
  energy: 95,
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
  transactions: [{ text: 'Стартовый остаток на карте', amount: 3000, day: 1 }],
  calls: [{ name: 'Коллектор Игорь', status: 'Пропущенный', time: '08:40', type: 'collector' }],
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
let deviceMode = 'none'; // none | pc | phone
let currentApp = null;
let subView = null;

// ВайбКод
let activeOrder = null;
let orderProgress = 0;
let orderBug = false;
let bugGrid = [];
let promptCooldownUntil = 0;
let codeLog = ['> Добро пожаловать в VibeCode IDE v6.0', '> Выбери заказ и начни промптить!'];

// Кофе, кот, гости
let coffeeCooldownUntil = 0;
let catPetCooldownUntil = 0;
let activeGuestCfg = null;

// Мини-игра прошивки (16:00 Пекин)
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
      const parsed = JSON.parse(raw);
      const merged = Object.assign(JSON.parse(JSON.stringify(DEFAULT_STATE)), parsed);
      if (!Array.isArray(merged.flashedPhones)) merged.flashedPhones = [];
      if (!Array.isArray(merged.ownedCars)) merged.ownedCars = [];
      if (!merged.pcParts) {
        // Плавная миграция со старого pcLevel
        const oldLvl = parsed.pcLevel || 0;
        merged.pcParts = {
          pc: Math.min(3, oldLvl),
          monitors: oldLvl >= 4 ? 3 : (oldLvl >= 3 ? 2 : 1),
          mic: oldLvl >= 4 ? 2 : (oldLvl >= 3 ? 1 : 0),
          chair: oldLvl >= 3 ? 2 : (oldLvl >= 1 ? 1 : 0)
        };
      }
      if (!merged.decor) merged.decor = { wallTint: '#ffffff', tv: false, aquarium: false, rgb: false };
      if (!merged.crypto) merged.crypto = JSON.parse(JSON.stringify(DEFAULT_STATE.crypto));
      if (typeof merged.hunger !== 'number') merged.hunger = 90;
      if (typeof merged.energy !== 'number') merged.energy = 95;
      if (typeof merged.officeOwned !== 'boolean') merged.officeOwned = false;
      if (typeof merged.officeJuniors !== 'number') merged.officeJuniors = 0;
      if (typeof merged.hasCat !== 'boolean') merged.hasCat = false;
      if (!merged.weather) merged.weather = 'clear';
      Object.values(merged.chats).forEach(c => { if (typeof c.waiting !== 'boolean') c.waiting = false; });
      return merged;
    }
  } catch (e) {}
  return JSON.parse(JSON.stringify(DEFAULT_STATE));
}

function saveState() {
  try { localStorage.setItem('olegos_save_v2', JSON.stringify(state)); } catch (e) {}
}

// ==================== УТИЛИТЫ И БОНУСЫ ====================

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
    if (p) bonus += state.flashedPhones.includes(id) ? p.bonus * 2 : p.bonus;
  });
  return bonus;
}

function getPcPartsBonus() {
  let bonus = 0, tap = 0;
  Object.keys(PC_PART_CATALOG).forEach(cat => {
    const lvl = state.pcParts[cat] || 0;
    const tier = PC_PART_CATALOG[cat].tiers.find(t => t.level === lvl) || PC_PART_CATALOG[cat].tiers[0];
    bonus += tier.bonus;
    tap += tier.tap;
  });
  return { bonus, tap };
}

function getActiveCarObj() {
  if (!state.activeCarId) return null;
  return CARS_CATALOG.find(c => c.id === state.activeCarId) || null;
}

function getTotalIncomeBonusPercent() {
  const pcB = getPcPartsBonus().bonus;
  const aptB = (APARTMENTS[state.aptLevel] || APARTMENTS[0]).bonus;
  const car = getActiveCarObj();
  const carB = car ? car.bonus : 0;
  const decB = (state.decor.tv ? 10 : 0) + (state.decor.aquarium ? 8 : 0) + (state.decor.rgb ? 5 : 0);
  return getPhoneBonusPercent() + pcB + aptB + carB + decB;
}

function getEffectiveTapPower() {
  return state.tapPower + getPcPartsBonus().tap;
}

function getTotalPassiveIncome() {
  return state.passiveIncome + (state.officeOwned ? state.officeJuniors * 4500 : 0);
}

function getRank() {
  let r = RANKS[0].title;
  RANKS.forEach(item => { if (state.totalEarned >= item.min) r = item.title; });
  return r;
}

function addMoney(amount, text) {
  state.money += amount;
  if (amount > 0) { state.totalEarned += amount; SFX.money(); }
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
  if (pushTargetApp) {
    if (deviceMode === 'pc') openApp(pushTargetApp);
    else openPhone(pushTargetApp);
  }
}

// ==================== КОФЕ И ЕДА ====================

function drinkCoffeeFromDesk() {
  if (Room3D.isFightActive()) return;
  const now = Date.now();
  if (now < coffeeCooldownUntil) {
    const left = Math.ceil((coffeeCooldownUntil - now) / 1000);
    SFX.error();
    showPush('☕', 'Кофе остывает', `Новая чашка будет готова через ${left}с`, null, true);
    return;
  }
  coffeeCooldownUntil = now + 15000;
  state.stress = Math.max(0, state.stress - 18);
  state.energy = Math.min(100, state.energy + 12);
  state.coffeesDrunk += 1;
  SFX.coffee();
  Room3D.playCoffeeSip();
  speakVoice('system', 'Вкусный кофе!');
  showPush('☕', 'Бодрящий кофе!', 'Стресс -18% • Энергия +12%!', null, true);
  saveState();
  updateHomeUI();
}

function eatDeskFood() {
  if (!state.deskFood) return;
  const f = state.deskFood;
  state.hunger = Math.min(100, state.hunger + f.hunger);
  state.energy = Math.min(100, state.energy + f.energy);
  state.stress = Math.max(0, state.stress + f.stress);
  state.deskFood = null;
  SFX.win();
  Room3D.syncDeskFood(null);
  Room3D.refreshStationUI();
  speakVoice('system', 'Очень вкусно!');
  showPush(f.icon, `Съел: ${f.name}`, `Голод +${f.hunger}% • Энергия +${f.energy}%!`, null, true);
  saveState();
  updateHomeUI();
  if (currentApp === 'food') renderApp();
}

// ==================== ЕЖЕДНЕВНЫЙ ВИЗИТ КОЛЛЕКТОРОВ ====================

function startDailyCollectorRaid() {
  if (Room3D.isFightActive() || flashGame || getTotalDebt() <= 0) return;

  if (!document.getElementById('call-overlay').classList.contains('hidden')) {
    SFX.stopRingtone();
    document.getElementById('call-overlay').classList.add('hidden');
    currentCall = null;
  }
  if (deviceMode !== 'none') closeDevices();
  if (Room3D.getLocation() !== 'apt') Room3D.setLocation('apt');

  state.lastRaidDay = state.day;
  saveState();

  const f = COLLECTOR_FIGHTERS[(state.day - 1) % COLLECTOR_FIGHTERS.length];
  const dayScale = Math.min(state.day - 1, 15);
  const hp = f.baseHp + dayScale * 15;
  const dmg = f.baseDmg + Math.floor(dayScale * 1.2);
  const reward = 4500 + state.day * 1800;

  SFX.knock();
  showPush('🥊', `День ${state.day}: ПРИШЛИ КОЛЛЕКТОРЫ!`, `${f.name} ворвался в квартиру! Отбивайся!`, null, true);
  speakVoice('collector', f.shout);

  Room3D.startFight({
    name: f.name, hp, dmg, speed: f.speed,
    color: f.color, accentColor: f.accentColor,
    hatType: f.hatType, archetype: f.archetype, reward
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
    showPush('🤕', 'ОЛЕГ ПРОИГРАЛ БОЙ', `Денег не было — ${enemyName} накинул +5 000 ₽ к микрозайму!`, null, true);
  }
  speakVoice('collector', 'Ха-ха! Завтра снова зайдём!');
  saveState();
  updateHomeUI();
}

// ==================== 3D УСТРОЙСТВА И ВЗАИМОДЕЙСТВИЕ В МИРЕ ====================

function stopAllSubGames() {
  stopFlashGame();
  if (typeof MiniGames !== 'undefined') MiniGames.stopAll();
}

function openPc(targetApp = null) {
  if (Room3D.isFightActive()) return;
  SFX.click();
  stopAllSubGames();
  deviceMode = 'pc';
  currentApp = null;
  subView = null;
  document.getElementById('phone-overlay').classList.add('hidden');
  document.getElementById('pc-overlay').classList.remove('hidden');
  document.getElementById('pc-window').classList.add('hidden');
  Room3D.setCameraMode('pc');
  if (targetApp) openApp(targetApp);
  updateHomeUI();
}

function openPhone(targetApp = null) {
  if (Room3D.isFightActive()) return;
  SFX.click();
  stopAllSubGames();
  deviceMode = 'phone';
  currentApp = null;
  subView = null;
  document.getElementById('pc-overlay').classList.add('hidden');
  document.getElementById('phone-overlay').classList.remove('hidden');
  document.getElementById('app-window').classList.add('hidden');
  Room3D.setCameraMode('phone');
  if (targetApp) openApp(targetApp);
  updateHomeUI();
}

function closeDevices() {
  SFX.click();
  stopAllSubGames();
  stopVoice();
  deviceMode = 'none';
  currentApp = null;
  subView = null;
  document.getElementById('pc-overlay').classList.add('hidden');
  document.getElementById('phone-overlay').classList.add('hidden');
  document.getElementById('pc-window').classList.add('hidden');
  document.getElementById('app-window').classList.add('hidden');
  Room3D.setCameraMode('walk');
  Room3D.syncShelf();
  updateHomeUI();
}

function onDoorAltAction() {
  if (Room3D.isFightActive() || !state.officeOwned) return;
  SFX.win();
  Room3D.setLocation('office');
  showPush('💼', 'IT-Офис Олега', `На рабочих местах трудятся ${state.officeJuniors} джунов!`, null, true);
  updateHomeUI();
}

function onRoomInteract() {
  if (Room3D.isFightActive()) return;
  const st = Room3D.getStation();
  if (!st) return;

  if (st === 'pc') {
    openPc();
  } else if (st === 'shelf') {
    openPhone('shelf');
  } else if (st === 'sofa') {
    SFX.win();
    state.energy = Math.min(100, state.energy + 65);
    state.stress = Math.max(0, state.stress - 22);
    state.hunger = Math.max(0, state.hunger - 12);
    state.hour += 3;
    if (state.hour >= 24) {
      state.hour = 8;
      state.day += 1;
      onNewDay();
    }
    Room3D.updateLighting(state.hour);
    saveState();
    updateHomeUI();
    showPush('🛋️', 'Отличный сон!', 'Энергия +65% • Стресс -22% (+3 часа).', null, true);
    speakVoice('system', 'Отлично поспал!');
  } else if (st === 'window') {
    SFX.click();
    const opened = Room3D.toggleWindow();
    if (opened) state.stress = Math.max(0, state.stress - 5);
    Room3D.refreshStationUI();
    showPush('🪟', opened ? 'Окно открыто' : 'Окно закрыто', opened ? 'Свежий воздух с улицы (-5% стресса)!' : 'В комнате стало тише и теплее.', null, true);
    updateHomeUI();
  } else if (st === 'lightswitch') {
    SFX.click();
    const isOn = Room3D.toggleRoomLight();
    Room3D.refreshStationUI();
    showPush('💡', isOn ? 'Свет включён' : 'Режим темноты + RGB', isOn ? 'Верхний свет горит.' : 'Атмосферный ночной вайбкодинг!', null, true);
  } else if (st === 'cat') {
    const now = Date.now();
    if (now < catPetCooldownUntil) {
      SFX.purr();
      showPush('🐱', 'Барсик мурчит', 'Кот доволен и трётся об ноги!', null, true);
      return;
    }
    catPetCooldownUntil = now + 12000;
    state.stress = Math.max(0, state.stress - 12);
    SFX.purr();
    showPush('🐱', 'Погладил Барсика', 'Мур-мур! Стресс снижен на 12%!', null, true);
    saveState();
    updateHomeUI();
  } else if (st === 'guest' && activeGuestCfg) {
    const g = activeGuestCfg;
    SFX.win();
    speakVoice(g.id, g.greeting);
    if (g.reward > 0) addMoney(g.reward, `Подарок от гостя: ${g.name}`);
    if (g.hunger > 0) state.hunger = Math.min(100, state.hunger + g.hunger);
    state.stress = Math.max(0, state.stress + g.stress);
    showPush('🗣️', g.name, g.greeting, null, true);
    activeGuestCfg = null;
    Room3D.clearGuest();
    Room3D.refreshStationUI();
    saveState();
    updateHomeUI();
  } else if (st === 'door') {
    if (getTotalDebt() > 0 && state.lastRaidDay < state.day) {
      startDailyCollectorRaid();
      return;
    }
    SFX.click();
    Room3D.setLocation('yard');
    showPush('🌳', 'Двор Олега', 'Можно зайти за шаурмой к Ашоту или посмотреть свою машину!', null, true);
    updateHomeUI();
  } else if (st === 'yard_home' || st === 'office_exit') {
    SFX.click();
    Room3D.setLocation('apt');
    updateHomeUI();
  } else if (st === 'yard_kiosk') {
    if (state.money < 450) {
      SFX.error();
      showPush('🌯', 'Мало денег', 'Шаурма у Ашота стоит 450 ₽!', null, true);
      return;
    }
    addMoney(-450, 'Ларёк: Шаурма у Ашота');
    state.hunger = Math.min(100, state.hunger + 55);
    state.stress = Math.max(0, state.stress - 10);
    SFX.win();
    speakVoice('artur', 'Вкуснейшая шаурма, брат!');
    showPush('🌯', 'Шаурма у Ашота!', 'Сытность +55% • Стресс -10%!', null, true);
    saveState();
    updateHomeUI();
  } else if (st === 'yard_car') {
    if (state.activeCarId && state.officeOwned) {
      SFX.win();
      Room3D.setLocation('office');
      showPush('🚗', 'Приехал в IT-Офис!', `Джуны работают, пассив: +${fmt(state.officeJuniors * 4500)}/тик!`, null, true);
      updateHomeUI();
    } else if (state.activeCarId) {
      SFX.click();
      showPush('🚗', getActiveCarObj().name, 'Красавица! Купи свой IT-Офис, чтобы ездить туда на машине.', 'office', true);
    } else {
      openPhone('cars');
    }
  } else if (st === 'office_desk') {
    openPhone('office');
  }
}

// ==================== ОБНОВЛЕНИЕ UI ====================

function updateHomeUI() {
  document.body.className = state.wallpaper;
  const timeStr = String(state.hour).padStart(2, '0') + ':' + String(state.minute).padStart(2, '0');
  const debt = getTotalDebt();
  const stressVal = Math.max(0, Math.min(100, state.stress)) + '%';
  const hungerVal = Math.max(0, Math.min(100, state.hunger));
  const energyVal = Math.max(0, Math.min(100, state.energy));
  const phonesStr = state.ownedPhones.length + '/' + PHONES_CATALOG.length;
  const apt = APARTMENTS[state.aptLevel] || APARTMENTS[0];
  const wInfo = WEATHER_INFO[state.weather] || WEATHER_INFO.clear;
  const loc = Room3D.getLocation();

  document.getElementById('hud-time').textContent = `${timeStr} • День ${state.day} • ${wInfo.icon} ${wInfo.name}`;
  document.getElementById('hud-balance').textContent = fmt(state.money);
  document.getElementById('hud-apt-name').textContent = loc === 'yard' ? '🌳 Двор дома' : (loc === 'office' ? '💼 IT-Офис Олега' : `${apt.icon} ${apt.name}`);
  document.getElementById('hud-debt').textContent = fmt(debt);
  document.getElementById('hud-phones').textContent = phonesStr;

  const hEl = document.getElementById('hud-hunger');
  const eEl = document.getElementById('hud-energy');
  hEl.textContent = hungerVal + '%'; hEl.classList.toggle('need-low', hungerVal <= 20);
  eEl.textContent = energyVal + '%'; eEl.classList.toggle('need-low', energyVal <= 20);
  document.getElementById('hud-stress').textContent = stressVal;

  const pcTier = PC_PART_CATALOG.pc.tiers[state.pcParts.pc] || PC_PART_CATALOG.pc.tiers[0];
  document.getElementById('pc-rig-label').textContent = `💻 ${pcTier.name} (${state.pcParts.monitors} мон.) • Буст +${getTotalIncomeBonusPercent()}%`;
  document.getElementById('pc-desk-balance').textContent = fmt(state.money);
  document.getElementById('pc-task-time').textContent = `${timeStr} • Д${state.day} ${wInfo.icon}`;
  document.getElementById('pc-win-right').textContent = fmt(state.money);

  document.getElementById('sb-time').textContent = timeStr;
  document.getElementById('sb-day').textContent = 'Д' + state.day;
  document.getElementById('sb-device').textContent = state.activePhoneName;
  document.getElementById('home-balance').textContent = fmt(state.money);
  document.getElementById('home-debt').textContent = fmt(debt);
  document.getElementById('home-needs').textContent = `${hungerVal}% / ${energyVal}%`;
  document.getElementById('home-phones').textContent = phonesStr;
  document.getElementById('home-vibe-lvl').textContent = 'Вайб Lv.' + state.vibeLvl;
  document.getElementById('app-header-right').textContent = fmt(state.money);

  const unreadTotal = Object.values(state.chats).reduce((s, c) => s + (c.unread || 0), 0);
  ['badge-msg', 'badge-hud-msg', 'badge-pc-msg'].forEach(id => {
    const b = document.getElementById(id);
    if (!b) return;
    if (unreadTotal > 0) { b.textContent = unreadTotal; b.classList.remove('hidden'); }
    else b.classList.add('hidden');
  });

  const bBank = document.getElementById('badge-bank');
  if (debt > 0) bBank.classList.remove('hidden');
  else bBank.classList.add('hidden');
}

// ==================== НАВИГАЦИЯ ПРИЛОЖЕНИЙ ====================

function stopFlashGame() {
  if (flashInterval) { clearInterval(flashInterval); flashInterval = null; }
  flashGame = null;
}

function openApp(appId) {
  SFX.click();
  stopAllSubGames();
  currentApp = appId;
  subView = null;
  if (deviceMode === 'pc') document.getElementById('pc-window').classList.remove('hidden');
  else if (deviceMode === 'phone') document.getElementById('app-window').classList.remove('hidden');
  renderApp();
  updateHomeUI();
}

function closeAppWindow() {
  SFX.click();
  stopAllSubGames();
  stopVoice();
  currentApp = null;
  subView = null;
  document.getElementById('pc-window').classList.add('hidden');
  document.getElementById('app-window').classList.add('hidden');
  document.getElementById('pc-task-info').textContent = 'Рабочий стол';
  updateHomeUI();
}

function handleBack() {
  SFX.click();
  stopVoice();
  if (flashGame) { stopFlashGame(); renderApp(); return; }
  if (typeof MiniGames !== 'undefined' && MiniGames.handleBack()) return;
  if (subView) { subView = null; renderApp(); return; }
  closeAppWindow();
}

window.handleAndroidBack = function() {
  if (!document.getElementById('call-overlay').classList.contains('hidden')) {
    declineCall(); return 'handled';
  }
  if (Room3D.isFightActive()) return 'handled';
  if (deviceMode !== 'none') {
    if (currentApp) handleBack();
    else closeDevices();
    return 'handled';
  }
  return 'exit';
};

function renderApp() {
  const isPc = deviceMode === 'pc';
  const titleEl = document.getElementById(isPc ? 'pc-win-title' : 'app-title');
  const content = document.getElementById(isPc ? 'pc-win-content' : 'app-content');
  if (!titleEl || !content) return;
  content.innerHTML = '';

  const setTitle = t => {
    titleEl.textContent = t;
    if (isPc) document.getElementById('pc-task-info').textContent = t;
  };

  if (currentApp === 'vibecode')       { setTitle('💻 ВайбКод IDE'); renderVibeCode(content); }
  else if (currentApp === 'stream')    { setTitle('🎥 ОлегТвич (Стримы)'); renderStreamApp(content); }
  else if (currentApp === 'pcshop')    { setTitle('🔧 Сборка ПК (Запчасти)'); renderPcPartsShop(content); }
  else if (currentApp === 'flip')      { setTitle('♻️ Перекупство GooFish'); renderFlipApp(content); }
  else if (currentApp === 'realestate'){ setTitle('🏢 ЦианОлег (Недвижимость)'); renderRealEstate(content); }
  else if (currentApp === 'cars')      { setTitle('🚗 ОлегАвто'); renderCarsApp(content); }
  else if (currentApp === 'decor')     { setTitle('🛋️ Декор и Питомец'); renderDecorApp(content); }
  else if (currentApp === 'office')    { setTitle('💼 IT-Офис Олега'); renderOfficeApp(content); }
  else if (currentApp === 'food')      { setTitle('🍕 ОлегЕда (Доставка)'); renderFoodApp(content); }
  else if (currentApp === 'crypto')    { setTitle('📈 ОлегБиржа'); renderCrypto(content); }
  else if (currentApp === 'hacker')    { setTitle('🔓 Хакер-Бут'); renderHackerGame(content); }
  else if (currentApp === 'snake')     { setTitle('🐍 Змейка'); renderSnakeApp(content); }
  else if (currentApp === 'g2048')     { setTitle('🔢 2048'); render2048App(content); }
  else if (currentApp === 'arcade')    { setTitle('👾 Баг-Хантер'); renderArcadeGame(content); }
  else if (currentApp === 'music')     { setTitle('🎵 Lo-Fi Радио'); renderMusicApp(content); }
  else if (currentApp === 'messenger') { setTitle(subView ? state.chats[subView].name : '💬 ОлеГрам'); renderMessenger(content); }
  else if (currentApp === 'bank')      { setTitle('🏦 ОлегБанк'); renderBank(content); }
  else if (currentApp === 'goofish')   { setTitle('🐟 GooFish Маркет'); renderGooFish(content); }
  else if (currentApp === 'shelf')     { setTitle(flashGame ? '⚡ Прошивка (Пекин)' : (subView ? '📱 Осмотр телефона' : '📱 Моя Полка')); renderShelf(content); }
  else if (currentApp === 'dialer')    { setTitle('📞 Телефон'); renderDialer(content); }
  else if (currentApp === 'settings')  { setTitle('⚙️ Настройки ОлегOS'); renderSettings(content); }
}

// ==================== 1. СБОРКА ПК ПО ЗАПЧАСТЯМ ====================

function renderPcPartsShop(el) {
  const b = getPcPartsBonus();
  const blocks = Object.keys(PC_PART_CATALOG).map(catKey => {
    const cat = PC_PART_CATALOG[catKey];
    const curLvl = state.pcParts[catKey] || 0;
    const curTier = cat.tiers.find(t => t.level === curLvl) || cat.tiers[0];
    const nextTier = cat.tiers.find(t => t.level === curLvl + 1);

    return `
      <div class="card">
        <div class="card-title">${cat.label}</div>
        <div class="card-sub">Сейчас: <strong>${curTier.name}</strong> (+${curTier.bonus}% доход, +${curTier.tap} тап)</div>
        ${nextTier ? `
          <div class="card-sub" style="margin-top:5px;color:#cbd5e1;">Следующий апгрейд: <strong>${nextTier.name}</strong> — ${nextTier.desc}</div>
          <div class="phone-bonus">Бонус станет: +${nextTier.bonus}% доход, +${nextTier.tap} тап</div>
          <div class="btn-row">
            <button class="btn btn-amber" onclick="buyPcPart('${catKey}', ${nextTier.level})">Установить за ${fmt(nextTier.price)}</button>
          </div>
        ` : `<div class="btn-row"><button class="btn btn-ghost" disabled>✓ Прокачано на максимум!</button></div>`}
      </div>
    `;
  }).join('');

  el.innerHTML = `
    <div class="card">
      <div class="card-title">🔧 Конструктор ПК Олега</div>
      <div class="card-sub">Итого от железа: <strong class="accent-text">+${b.bonus}% к доходу</strong> и <strong>+${b.tap} к силе тапа</strong>. Каждая купленная деталь реально появляется на 3D-столе!</div>
    </div>
    ${blocks}
  `;
}

function buyPcPart(catKey, level) {
  const cat = PC_PART_CATALOG[catKey];
  if (!cat) return;
  const tier = cat.tiers.find(t => t.level === level);
  if (!tier || (state.pcParts[catKey] || 0) >= level) return;
  if (state.money < tier.price) {
    SFX.error();
    showPush('🔧', 'Не хватает денег', `Нужно ${fmt(tier.price)}`, 'vibecode');
    return;
  }
  state.pcParts[catKey] = level;
  addMoney(-tier.price, `ПК: ${tier.name}`);
  SFX.win();
  Room3D.syncPcParts(state.pcParts);
  speakVoice('system', 'Комплектующее установлено!');
  showPush('🖥️', 'Сетап обновлён!', `${tier.name} установлен на 3D-стол Олега!`, null, true);
  saveState();
  renderApp();
}

// ==================== 2. НЕДВИЖИМОСТЬ (ЦИАНОЛЕГ) ====================

function renderRealEstate(el) {
  const cur = APARTMENTS[state.aptLevel] || APARTMENTS[0];
  const cards = APARTMENTS.map(a => {
    const owned = state.aptLevel >= a.level;
    const isNext = a.level === state.aptLevel + 1;
    return `
      <div class="card">
        <div class="card-title">${a.icon} ${a.name} ${state.aptLevel === a.level ? '• (Ты тут живёшь)' : ''}</div>
        <div class="card-sub">${a.desc}</div>
        <div class="phone-bonus" style="margin-top:4px;">Буст заказов: +${a.bonus}% • Новый 3D-ремонт и вид за окном!</div>
        <div class="btn-row">
          ${owned
            ? `<button class="btn btn-ghost" disabled>✓ Куплено</button>`
            : (isNext
              ? `<button class="btn btn-green" onclick="buyApartment(${a.level})">Переехать за ${fmt(a.price)}</button>`
              : `<button class="btn btn-ghost" disabled>Цена: ${fmt(a.price)} (по порядку)</button>`)
          }
        </div>
      </div>
    `;
  }).join('');

  el.innerHTML = `<div class="card"><div class="card-title">Текущее жильё: ${cur.icon} ${cur.name}</div><div class="card-sub">Переезд меняет ремонт, окна, трассу и соседние дома в 3D!</div></div>${cards}`;
}

function buyApartment(level) {
  const apt = APARTMENTS[level];
  if (!apt || state.aptLevel >= level) return;
  if (state.money < apt.price) {
    SFX.error();
    showPush('🏢', 'Не хватает денег', `Нужно ${fmt(apt.price)}`, 'vibecode');
    return;
  }
  state.aptLevel = level;
  state.stress = 0;
  addMoney(-apt.price, 'Недвижимость: ' + apt.name);
  SFX.win();
  Room3D.syncApartment(state.aptLevel, state.decor);
  Room3D.syncShelf();
  speakVoice('wife', 'Ура! Новая квартира!');
  showPush(apt.icon, 'С новосельем, Олег!', `Ты переехал в «${apt.name}»! Посмотри в окно!`, null, true);
  saveState();
  renderApp();
}

// ==================== 3. АВТОСАЛОН (ОЛЕГАВТО) ====================

function renderCarsApp(el) {
  const cards = CARS_CATALOG.map(c => {
    const owned = state.ownedCars.includes(c.id);
    const active = state.activeCarId === c.id;
    return `
      <div class="card">
        <div class="card-title">${c.icon} ${c.name} ${active ? '• (Под окном)' : ''}</div>
        <div class="card-sub">${c.desc}</div>
        <div class="phone-bonus" style="margin-top:4px;">Престиж: +${c.bonus}% к заказам • Цена: ${fmt(c.price)}</div>
        <div class="btn-row">
          ${owned
            ? `<button class="btn ${active ? 'btn-ghost' : 'btn-green'}" onclick="selectCar('${c.id}')">${active ? '✓ Припаркована во дворе' : 'Выгнать под окно'}</button>`
            : `<button class="btn btn-amber" onclick="buyCar('${c.id}')">Купить за ${fmt(c.price)}</button>`
          }
        </div>
      </div>
    `;
  }).join('');

  el.innerHTML = `
    <div class="card">
      <div class="card-title">🚗 ОлегАвто</div>
      <div class="card-sub">Купленная машина паркуется прямо под окном квартиры и ждёт тебя в 3D-дворе!</div>
    </div>
    ${cards}
  `;
}

function buyCar(id) {
  const c = CARS_CATALOG.find(x => x.id === id);
  if (!c || state.ownedCars.includes(id)) return;
  if (state.money < c.price) {
    SFX.error();
    showPush('🚗', 'Не хватает денег', `Нужно ${fmt(c.price)}`, 'vibecode');
    return;
  }
  state.ownedCars.push(id);
  state.activeCarId = id;
  addMoney(-c.price, 'ОлегАвто: ' + c.name);
  SFX.win();
  Room3D.syncCar(c);
  speakVoice('dad', 'Вот это тачка, Олег!');
  showPush('🚗', 'Машина припаркована!', `${c.name} стоит под окном и в 3D-дворе!`, null, true);
  saveState();
  renderApp();
}

function selectCar(id) {
  const c = CARS_CATALOG.find(x => x.id === id);
  if (!c || !state.ownedCars.includes(id)) return;
  state.activeCarId = id;
  SFX.click();
  Room3D.syncCar(c);
  saveState();
  renderApp();
}

// ==================== 4. ДЕКОР 3D И ПИТОМЕЦ (КОТ БАРСИК) ====================

function renderDecorApp(el) {
  const swatches = WALL_TINTS.map(w =>
    `<button class="color-swatch ${state.decor.wallTint === w.hex ? 'active' : ''}" style="background:${w.hex}" title="${w.name}" onclick="setWallTint('${w.hex}')"></button>`
  ).join('');

  el.innerHTML = `
    <div class="card">
      <div class="card-title">🎨 Цвет стен в 3D-квартире (Бесплатно)</div>
      <div class="swatch-row">${swatches}</div>
    </div>

    <div class="card">
      <div class="card-title">🐱 Рыжий 3D-кот Барсик</div>
      <div class="card-sub">Гуляет по комнате, машет хвостом. Погладь его в 3D для -12% стресса!</div>
      <div class="btn-row">
        ${state.hasCat
          ? `<button class="btn btn-ghost" disabled>✓ Живёт в квартире</button>`
          : `<button class="btn btn-amber" onclick="buyPetCat()">Завести кота за 22 000 ₽</button>`
        }
      </div>
    </div>

    <div class="card">
      <div class="card-title">🌈 Потолочная RGB-подсветка (+5% доход)</div>
      <div class="card-sub">Неоновые ленты по периметру потолка — топ в темноте!</div>
      <div class="btn-row">
        ${state.decor.rgb
          ? `<button class="btn btn-ghost" disabled>✓ Установлено</button>`
          : `<button class="btn btn-amber" onclick="buyDecorItem('rgb', 18000, 'RGB-подсветка')">Купить за 18 000 ₽</button>`
        }
      </div>
    </div>

    <div class="card">
      <div class="card-title">🐠 3D-Аквариум с рыбками (+8% доход, -8 🧠/день)</div>
      <div class="card-sub">Подсвеченный аквариум у дивана с плавающими рыбками.</div>
      <div class="btn-row">
        ${state.decor.aquarium
          ? `<button class="btn btn-ghost" disabled>✓ Установлено</button>`
          : `<button class="btn btn-amber" onclick="buyDecorItem('aquarium', 48000, '3D-Аквариум')">Купить за 48 000 ₽</button>`
        }
      </div>
    </div>

    <div class="card">
      <div class="card-title">📺 Smart TV 65" + Консоль (+10% доход, -5 🧠/день)</div>
      <div class="card-sub">Огромный телевизор и приставка напротив дивана.</div>
      <div class="btn-row">
        ${state.decor.tv
          ? `<button class="btn btn-ghost" disabled>✓ Установлено</button>`
          : `<button class="btn btn-amber" onclick="buyDecorItem('tv', 65000, 'Smart TV + PS5')">Купить за 65 000 ₽</button>`
        }
      </div>
    </div>
  `;
}

function setWallTint(hex) {
  SFX.click();
  state.decor.wallTint = hex;
  saveState();
  Room3D.syncApartment(state.aptLevel, state.decor);
  renderApp();
}

function buyDecorItem(key, price, title) {
  if (state.decor[key]) return;
  if (state.money < price) {
    SFX.error();
    showPush('🛋️', 'Не хватает денег', `Нужно ${fmt(price)}`, 'vibecode');
    return;
  }
  state.decor[key] = true;
  addMoney(-price, `Декор 3D: ${title}`);
  SFX.win();
  Room3D.syncDecor(state.decor);
  showPush('✨', 'Интерьер обновлён!', `${title} появился в твоей 3D-комнате!`, null, true);
  saveState();
  renderApp();
}

function buyPetCat() {
  if (state.hasCat) return;
  if (state.money < 22000) {
    SFX.error();
    showPush('🐱', 'Не хватает денег', 'Нужно 22 000 ₽', 'vibecode');
    return;
  }
  state.hasCat = true;
  addMoney(-22000, 'Питомец: Кот Барсик');
  SFX.purr();
  Room3D.syncPet(true);
  showPush('🐱', 'Кот Барсик дома!', 'Он уже гуляет по квартире — подойди и погладь!', null, true);
  saveState();
  renderApp();
}

// ==================== 5. IT-ОФИС ОЛЕГА ====================

function renderOfficeApp(el) {
  if (!state.officeOwned) {
    el.innerHTML = `
      <div class="card" style="text-align:center;padding:16px;">
        <div style="font-size:38px;margin-bottom:6px;">💼</div>
        <div class="card-title">Открой свою IT-Компанию!</div>
        <div class="card-sub">Купи отдельный 3D-офис, нанимай до 8 джунов-вайбкодеров и смотри вживую, как они печатают код и приносят по +4 500 ₽ каждые 4 секунды за каждого!</div>
        <div class="btn-row" style="margin-top:12px;">
          <button class="btn btn-amber" onclick="buyItOffice()">Открыть 3D IT-Офис за 1 200 000 ₽</button>
        </div>
      </div>
    `;
    return;
  }

  const jrPrice = 180000 + state.officeJuniors * 60000;
  el.innerHTML = `
    <div class="card">
      <div class="card-title">💼 OLEG IT CORP — Твой 3D-офис</div>
      <div class="card-sub">Джунов в штате: <strong>${state.officeJuniors} / 8</strong></div>
      <div class="card-sub">Доход офиса: <strong class="accent-text">+${fmt(state.officeJuniors * 4500)} каждые 4 сек</strong></div>
      <div class="btn-row">
        ${state.officeJuniors < 8
          ? `<button class="btn btn-green" onclick="hireOfficeJunior(${jrPrice})">👨‍💻 Нанять джуна (${fmt(jrPrice)})</button>`
          : `<button class="btn btn-ghost" disabled>✓ Все 8 мест заняты!</button>`
        }
      </div>
      <div class="btn-row">
        <button class="btn" onclick="goToItOffice3D()">🚶 Посетить 3D-офис</button>
      </div>
    </div>
  `;
}

function buyItOffice() {
  if (state.officeOwned) return;
  if (state.money < 1200000) {
    SFX.error();
    showPush('💼', 'Не хватает денег', 'Нужно 1 200 000 ₽', 'vibecode');
    return;
  }
  state.officeOwned = true;
  state.officeJuniors = 1;
  addMoney(-1200000, 'Покупка 3D IT-Офиса');
  SFX.win();
  Room3D.syncOffice(state.officeJuniors);
  speakVoice('artur', 'Поздравляю с открытием IT-компании!');
  showPush('💼', 'IT-Офис открыт!', 'Первый джун уже за компом! Можешь поехать в офис через дверь или машину!', null, true);
  saveState();
  renderApp();
}

function hireOfficeJunior(cost) {
  if (!state.officeOwned || state.officeJuniors >= 8) return;
  if (state.money < cost) {
    SFX.error();
    showPush('💼', 'Не хватает денег', `Нужно ${fmt(cost)}`, 'vibecode');
    return;
  }
  state.officeJuniors += 1;
  addMoney(-cost, `Наём джуна #${state.officeJuniors}`);
  SFX.win();
  Room3D.syncOffice(state.officeJuniors);
  showPush('👨‍💻', 'Новый сотрудник!', `Джун #${state.officeJuniors} сел за стол в твоём 3D-офисе!`, null, true);
  saveState();
  renderApp();
}

function goToItOffice3D() {
  closeDevices();
  Room3D.setLocation('office');
  updateHomeUI();
}

// ==================== 6. ОЛЕГЕДА (ДОСТАВКА ЕДЫ НА 3D-СТОЛ) ====================

function renderFoodApp(el) {
  const menuHtml = FOOD_MENU.map(f => `
    <div class="card">
      <div style="display:flex;justify-content:space-between;align-items:center;">
        <div>
          <div class="card-title">${f.icon} ${f.name}</div>
          <div class="card-sub">🍔 +${f.hunger}% • ⚡ +${f.energy}% • 🧠 ${f.stress}%</div>
        </div>
        <strong class="phone-price">${fmt(f.price)}</strong>
      </div>
      <div class="btn-row">
        <button class="btn btn-amber" onclick="orderFood('${f.id}')">Заказать на столик</button>
      </div>
    </div>
  `).join('');

  el.innerHTML = `
    <div class="card">
      <div class="card-title">🍕 ОлегЕда — Быстрая доставка</div>
      <div class="card-sub">Сытность: <strong>${state.hunger}%</strong> • Энергия: <strong>${state.energy}%</strong></div>
      ${state.deskFood ? `
        <div class="btn-row">
          <button class="btn btn-green" onclick="eatDeskFood()">${state.deskFood.icon} Съесть ${state.deskFood.name} (уже на столике!)</button>
        </div>
      ` : ''}
    </div>
    ${menuHtml}
  `;
}

function orderFood(id) {
  const f = FOOD_MENU.find(x => x.id === id);
  if (!f) return;
  if (state.money < f.price) {
    SFX.error();
    showPush('🍕', 'Не хватает денег', `Нужно ${fmt(f.price)}`, 'vibecode');
    return;
  }
  addMoney(-f.price, `ОлегЕда: ${f.name}`);
  state.deskFood = f;
  SFX.win();
  Room3D.syncDeskFood(f);
  showPush(f.icon, 'Доставка прибыла!', `${f.name} стоит на столике в 3D-комнате!`, null, true);
  saveState();
  renderApp();
}

// ==================== 7. ОЛЕГБИРЖА (КРИПТА) ====================

function renderCrypto(el) {
  const coins = Object.keys(state.crypto);
  const cards = coins.map(sym => {
    const c = state.crypto[sym];
    const prev = c.history[c.history.length - 2] || c.price;
    const diff = c.price - prev;
    const up = diff >= 0;
    const maxP = Math.max(...c.history, 1);
    const minP = Math.min(...c.history) * 0.85;
    const barsHtml = c.history.map((val, idx) => {
      const hPct = Math.max(12, Math.round(((val - minP) / Math.max(1, maxP - minP)) * 100));
      const col = idx > 0 && val >= c.history[idx - 1] ? '#10b981' : '#ef4444';
      return `<div class="crypto-bar" style="height:${hPct}%;background:${col}"></div>`;
    }).join('');

    return `
      <div class="card">
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <div class="card-title">${sym}Coin</div>
          <strong class="${up ? 'accent-text' : 'danger-text'}">${fmt(c.price)} (${up ? '+' : ''}${Math.round(diff)})</strong>
        </div>
        <div class="card-sub">В портфеле: <strong>${c.qty} шт.</strong> (${fmt(c.qty * c.price)})</div>
        <div class="crypto-bars">${barsHtml}</div>
        <div class="btn-row">
          <button class="btn btn-sm btn-green" style="flex:1" onclick="tradeCrypto('${sym}', 1)">Купить 1</button>
          <button class="btn btn-sm btn-amber" style="flex:1" onclick="tradeCrypto('${sym}', 5)">Купить 5</button>
          <button class="btn btn-sm btn-red" style="flex:1" onclick="tradeCrypto('${sym}', -1)">Продать всё</button>
        </div>
      </div>
    `;
  }).join('');

  el.innerHTML = `<div class="card"><div class="card-title">📈 ОлегБиржа</div><div class="card-sub">Курс обновляется каждые 4 секунды!</div></div>${cards}`;
}

function tradeCrypto(sym, qty) {
  const c = state.crypto[sym];
  if (!c) return;
  if (qty > 0) {
    const cost = c.price * qty;
    if (state.money < cost) { SFX.error(); showPush('📈', 'Мало денег', `Нужно ${fmt(cost)}`, null, true); return; }
    c.qty += qty;
    addMoney(-cost, `Биржа: покупка ${qty} ${sym}`);
  } else {
    if (c.qty <= 0) { SFX.error(); return; }
    const gain = c.price * c.qty, sold = c.qty;
    c.qty = 0;
    addMoney(gain, `Биржа: продажа ${sold} ${sym}`);
  }
  saveState();
  renderApp();
}

// ==================== 8. LO-FI РАДИО ====================

function renderMusicApp(el) {
  const btns = RADIO_TRACKS.map(t => `
    <div class="card">
      <div style="display:flex;justify-content:space-between;align-items:center;">
        <div class="card-title" style="margin:0;">${t.name}</div>
        <button class="btn btn-sm ${state.radioTrack === t.id ? 'btn-green' : 'btn-ghost'}" onclick="setRadioTrack('${t.id}')">
          ${state.radioTrack === t.id ? '▶ Играет' : 'Включить'}
        </button>
      </div>
    </div>
  `).join('');
  el.innerHTML = `<div class="card"><div class="card-title">🎵 Lo-Fi Радио Олега</div><div class="card-sub">Фоновая музыка постепенно снижает стресс.</div></div>${btns}`;
}

// ==================== 9. ВАЙБКОД IDE ====================

function spawnBugMiniGame() {
  SFX.bugAlert();
  bugGrid = Array(9).fill('ok');
  let placed = 0;
  while (placed < 4) {
    const idx = Math.floor(Math.random() * 9);
    if (bugGrid[idx] === 'ok') { bugGrid[idx] = 'bug'; placed++; }
  }
}

function tapBugCell(idx) {
  if (!orderBug) return;
  if (bugGrid[idx] === 'bug') {
    bugGrid[idx] = 'fixed';
    SFX.bugFix();
    if (bugGrid.filter(x => x === 'bug').length === 0) {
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
  const bonusPct = getTotalIncomeBonusPercent();
  const tapPwr = getEffectiveTapPower();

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
        return `<button onclick="tapBugCell(${i})" style="height:44px;border:none;border-radius:10px;background:${bg};font-size:18px;color:#fff;">${icon}</button>`;
      }).join('');
      bugHtml = `<div class="bug-alert"><div class="card-title">⚠️ Галлюцинация ИИ! (Багов: ${bugsLeft})</div><div class="card-sub" style="margin-bottom:6px;">Нажми на все красные 🐞, не трогай зелёные ✅!</div><div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;">${cellsHtml}</div></div>`;
    }

    el.innerHTML = `
      <div class="card">
        <div class="card-title">${activeOrder.title}</div>
        <div class="card-sub">Оплата: <strong class="accent-text">${fmt(finalReward)}</strong> (буст +${bonusPct}%)</div>
        <div class="progress-bar"><div class="progress-fill" style="width:${pct}%"></div></div>
        <div class="terminal">${codeLog.slice(-5).join('<br>')}</div>
        ${orderBug ? bugHtml : `
          <div class="btn-row">
            <button id="btn-prompt" class="btn ${onCd ? 'btn-ghost' : ''}" ${onCd ? 'disabled' : ''} onclick="tapVibeCode()">
              ${onCd ? `⏳ ИИ думает... ${(cdLeftMs / 1000).toFixed(1)}с` : `⚡ Промптить (+${tapPwr})`}
            </button>
          </div>
        `}
        <div class="btn-row"><button class="btn btn-ghost" onclick="cancelOrder()">Отменить заказ</button></div>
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
        <div class="card-sub">Награда: <strong class="accent-text">${fmt(reward)}</strong> • Шагов: ${o.clicks}</div>
        <div class="btn-row">
          ${locked ? `<button class="btn btn-ghost" disabled>Нужен Вайб Lv.${o.minLvl}</button>` : `<button class="btn" onclick="startOrder('${o.id}')">Взять заказ</button>`}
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
          ${bought ? `<button class="btn btn-ghost" disabled>✓ Куплено</button>` : `<button class="btn btn-amber" onclick="buyUpgrade('${u.id}')">Купить за ${fmt(u.cost)}</button>`}
        </div>
      </div>
    `;
  }).join('');

  el.innerHTML = `
    <div class="card">
      <div class="card-title">${getRank()} (Вайб Lv.${state.vibeLvl})</div>
      <div class="card-sub">Сила промпта: <strong>${tapPwr}</strong> • Пассивно: <strong class="accent-text">+${fmt(getTotalPassiveIncome())}/тик</strong></div>
      <div class="card-sub">Суммарный буст: <strong class="accent-text">+${bonusPct}%</strong></div>
    </div>
    <div class="card-title" style="margin-top:4px;">📋 Биржа заказов</div>
    ${ordersHtml}
    <div class="card-title" style="margin-top:8px;">🚀 Прокачка и Автоматизация</div>
    ${upgHtml}
  `;
}

function startOrder(id) {
  if (state.energy <= 5) {
    SFX.error();
    showPush('😴', 'Олег валится с ног!', 'Поспи на диване или выпей энергетик!', 'food', true);
    return;
  }
  SFX.click();
  activeOrder = VIBE_ORDERS.find(o => o.id === id);
  orderProgress = 0; orderBug = false; promptCooldownUntil = 0;
  codeLog = [`> Заказ: ${activeOrder.title}`, '> ИИ готов к генерации...'];
  renderApp();
}

function cancelOrder() { SFX.click(); activeOrder = null; orderProgress = 0; orderBug = false; renderApp(); }

function tapVibeCode() {
  if (!activeOrder || orderBug || Date.now() < promptCooldownUntil) return;
  SFX.prompt();
  promptCooldownUntil = Date.now() + 3000;

  const chairLvl = state.pcParts.chair || 0;
  const energyDrain = chairLvl >= 2 ? 0.5 : (chairLvl === 1 ? 1 : 1.5);
  state.energy = Math.max(0, Math.round(state.energy - energyDrain));
  orderProgress += getEffectiveTapPower();
  codeLog.push(CODE_SNIPPETS[Math.floor(Math.random() * CODE_SNIPPETS.length)]);

  const bugChance = state.upgrades.includes('up2') ? 0.12 : 0.22;
  if (orderProgress < activeOrder.clicks && Math.random() < bugChance) {
    orderBug = true;
    spawnBugMiniGame();
    renderApp();
    return;
  }

  if (orderProgress >= activeOrder.clicks) {
    const bonusPct = getTotalIncomeBonusPercent();
    const reward = Math.floor(activeOrder.reward * (1 + bonusPct / 100));
    addMoney(reward, 'ВайбКод: ' + activeOrder.title);
    state.ordersDone += 1;
    state.hunger = Math.max(0, state.hunger - 4);
    state.vibeXp += 1;
    const needXp = Math.min(6, state.vibeLvl + 1);
    if (state.vibeXp >= needXp) {
      state.vibeLvl += 1; state.vibeXp = 0;
      SFX.win();
      showPush('💻', 'Новый уровень!', `Олег прокачал Вайбкодинг до Lv.${state.vibeLvl}!`, 'vibecode');
      speakVoice('system', 'Новый уровень!');
    } else {
      showPush('💸', 'Заказ сдан!', `На карту пришло ${fmt(reward)}`, 'bank');
    }
    activeOrder = null; orderProgress = 0; promptCooldownUntil = 0;
    saveState();
  }
  updateHomeUI();
  renderApp();
}

function buyUpgrade(id) {
  const u = VIBE_UPGRADES.find(x => x.id === id);
  if (!u || state.upgrades.includes(id)) return;
  if (state.money < u.cost) { SFX.error(); showPush('⚠️', 'Не хватает денег', `Нужно ${fmt(u.cost)}`, 'vibecode'); return; }
  SFX.win();
  state.upgrades.push(id);
  state.tapPower += u.power;
  state.passiveIncome += u.passive;
  addMoney(-u.cost, 'Апгрейд: ' + u.name);
  renderApp();
}

setInterval(() => {
  const now = Date.now();
  if (deviceMode !== 'none' && currentApp === 'vibecode' && activeOrder && !orderBug) {
    const btn = document.getElementById('btn-prompt');
    if (btn) {
      const cdLeftMs = Math.max(0, promptCooldownUntil - now);
      if (cdLeftMs > 0) {
        btn.disabled = true; btn.classList.add('btn-ghost');
        btn.textContent = `⏳ ИИ думает... ${(cdLeftMs / 1000).toFixed(1)}с`;
      } else if (btn.disabled) {
        btn.disabled = false; btn.classList.remove('btn-ghost');
        btn.textContent = `⚡ Промптить (+${getEffectiveTapPower()})`;
      }
    }
  }
  const pcCofBtn = document.getElementById('pc-coffee-btn');
  const pcCofLbl = document.getElementById('pc-coffee-label');
  if (pcCofBtn && pcCofLbl) {
    const cofLeft = Math.max(0, coffeeCooldownUntil - now);
    pcCofBtn.classList.toggle('cd', cofLeft > 0);
    pcCofLbl.textContent = cofLeft > 0 ? `${Math.ceil(cofLeft / 1000)}с` : 'Кофе';
  }
}, 100);

// ==================== 10. ОЛЕГРАМ ====================

function renderMessenger(el) {
  if (!subView) {
    el.innerHTML = Object.keys(state.chats).map(key => {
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
    return;
  }

  const chat = state.chats[subView];
  chat.unread = 0; saveState(); updateHomeUI();

  const pool = DIALOG_POOLS[subView];
  const currentDialog = pool[chat.poolIdx % pool.length];
  const msgsHtml = chat.msgs.slice(-16).map(m => `<div class="bubble ${m.from}">${m.text}</div>`).join('');
  const repliesHtml = chat.waiting
    ? `<div class="card-sub" style="text-align:center;padding:10px;opacity:0.75;">⏳ Собеседник занят. Напишет позже...</div>`
    : currentDialog.replies.map((r, idx) => `<button class="btn btn-ghost" style="text-align:left" onclick="sendReply('${subView}', ${idx})">${r.text}</button>`).join('');

  el.innerHTML = `<div class="msg-list">${msgsHtml}</div><div class="reply-box">${repliesHtml}</div>`;
  el.scrollTop = el.scrollHeight;
}

function openChat(key) {
  SFX.click(); subView = key;
  const lastIn = [...state.chats[key].msgs].reverse().find(m => m.from === 'in');
  if (lastIn) speakVoice(key, lastIn.text);
  renderApp();
}

function sendReply(key, idx) {
  const chat = state.chats[key];
  if (chat.waiting) return;
  const pool = DIALOG_POOLS[key];
  const r = pool[chat.poolIdx % pool.length].replies[idx];
  if (!r) return;
  if (r.cost && state.money < r.cost) { SFX.error(); showPush('💸', 'Мало денег', `Нужно ${fmt(r.cost)}`, 'vibecode'); return; }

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
      chat.msgs.push({ from: 'in', text: 'Бро, тут такое дело... темка прогорела 😅 Извини!' });
      showPush('💀', 'Димон прогорел', 'Деньги сгорели в мем-коине...', 'messenger');
    }
  }

  chat.poolIdx = (chat.poolIdx + 1) % pool.length;
  chat.waiting = true;
  if (chat.msgs.length > 40) chat.msgs = chat.msgs.slice(-30);
  saveState();
  if (r.action === 'open_bank') { openApp('bank'); return; }
  renderApp();
}

// ==================== 11. ОЛЕГБАНК ====================

function renderBank(el) {
  const debt = getTotalDebt();
  let loansHtml = state.loans.map(l => {
    if (l.amount <= 0) return `<div class="card"><div class="card-title">✅ ${l.name}</div><div class="card-sub accent-text">Полностью погашен!</div></div>`;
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
    <div style="display:flex;justify-content:space-between;padding:5px 0;border-bottom:1px solid rgba(255,255,255,0.06);font-size:11px;">
      <span>${t.text}</span>
      <strong class="${t.amount >= 0 ? 'accent-text' : 'danger-text'}">${t.amount >= 0 ? '+' : ''}${fmt(t.amount)}</strong>
    </div>
  `).join('');

  el.innerHTML = `
    <div class="card">
      <div class="card-sub">Текущий баланс</div>
      <div style="font-size:22px;font-weight:800;margin:3px 0;">${fmt(state.money)}</div>
      <div class="card-sub">Общий долг: <strong class="${debt > 0 ? 'danger-text' : 'accent-text'}">${debt > 0 ? fmt(debt) : '0 ₽ (Полная свобода!)'}</strong></div>
    </div>
    <div class="card-title">💳 Кредиты и займы</div>
    ${loansHtml}
    <div class="card"><div class="card-title">🧾 История операций</div>${txHtml}</div>
  `;
}

function payLoan(id, sum) {
  const loan = state.loans.find(l => l.id === id);
  if (!loan || loan.amount <= 0) return;
  const toPay = Math.min(sum, Math.ceil(loan.amount));
  if (state.money < toPay) { SFX.error(); showPush('🏦', 'Недостаточно средств', `Нужно ${fmt(toPay)}`, 'vibecode'); return; }
  SFX.money();
  loan.amount = Math.max(0, loan.amount - toPay);
  state.totalPaidDebt += toPay;
  state.stress = Math.max(0, state.stress - 6);
  addMoney(-toPay, 'Погашение: ' + loan.name);

  if (getTotalDebt() === 0) {
    SFX.win();
    showPush('🎉', 'ВСЕ КРЕДИТЫ ЗАКРЫТЫ!', 'Коллекторы больше никогда не придут к Олегу!', 'bank');
    speakVoice('collector', 'Все кредиты закрыты, больше не придём!');
  }
  saveState();
  renderApp();
}

// ==================== 12. GOOFISH ====================

function renderGooFish(el) {
  const brands = ['Все', 'Samsung', 'Oppo', 'OnePlus', 'iPhone', 'Xiaomi', 'Другие'];
  const tabsHtml = brands.map(b => `<button class="tab-btn ${shopFilter === b ? 'active' : ''}" onclick="setShopFilter('${b}')">${b}</button>`).join('');
  const list = shopFilter === 'Все' ? PHONES_CATALOG : PHONES_CATALOG.filter(p => p.brand === shopFilter);
  const cardsHtml = list.map(p => {
    const owned = state.ownedPhones.includes(p.id);
    return `
      <div class="phone-card">
        <div class="phone-visual">
          ${owned ? '<span class="owned-tag">На полке</span>' : ''}
          <div class="phone-body" style="background:${p.color}"><div class="cam-module ${p.style}"></div></div>
        </div>
        <div class="phone-brand">${p.brand}</div>
        <div class="phone-model">${p.model}</div>
        <div class="card-sub">${p.chip}</div>
        <div class="phone-bonus">+${p.bonus}% к доходу</div>
        <div class="phone-price">${fmt(p.price)}</div>
        <button class="btn btn-sm ${owned ? 'btn-ghost' : 'btn-amber'}" style="width:100%" onclick="${owned ? `openApp('shelf')` : `buyPhone('${p.id}')`}">
          ${owned ? 'На полке' : 'Купить'}
        </button>
      </div>
    `;
  }).join('');
  el.innerHTML = `<div class="tabs">${tabsHtml}</div><div class="phone-grid">${cardsHtml}</div>`;
}

function setShopFilter(brand) { SFX.click(); shopFilter = brand; renderApp(); }

function buyPhone(id) {
  const p = PHONES_CATALOG.find(x => x.id === id);
  if (!p || state.ownedPhones.includes(id)) return;
  if (state.money < p.price) { SFX.error(); showPush('🐟', 'GooFish', `Не хватает на ${p.model}! Нужно ${fmt(p.price)}`, 'vibecode'); return; }

  state.ownedPhones.push(id);
  state.stress = Math.max(0, state.stress - 10);
  addMoney(-p.price, 'GooFish: ' + p.model);
  Room3D.syncShelf();

  if (id === 'px_6') {
    playPixel6Meme();
    showPush('📱', 'У меня Пиксель 6!', 'Google Pixel 6 появился на 3D-витрине в комнате!', 'shelf', true);
  } else {
    SFX.win();
    showPush('📱', 'Поставлен на 3D-витрину!', `${p.model} теперь стоит на полке (+${p.bonus}%)`, 'shelf');
    if (getTotalDebt() > 0) {
      const wifeLine = `Олег! Ты реально купил ${p.model} при живых кредитах?!`;
      state.chats.wife.msgs.push({ from: 'in', text: wifeLine + ' 😤' });
      state.chats.wife.unread += 1; state.chats.wife.waiting = false;
      speakVoice('wife', wifeLine);
    }
  }
  saveState();
  renderApp();
}

// ==================== 13. МОЯ ПОЛКА + ПРОШИВКА 16:00 + ВЗЯТЬ В 3D-РУКУ ====================

function startFlashGame(phoneId) {
  SFX.click(); stopFlashGame();
  flashGame = { phoneId, sec: 15 * 3600 + 56 * 60 };
  renderApp();

  flashInterval = setInterval(() => {
    if (!flashGame) return;
    flashGame.sec += 10;
    const clockEl = document.getElementById('beijing-clock');
    const h = Math.floor(flashGame.sec / 3600), m = Math.floor((flashGame.sec % 3600) / 60);
    const isTarget = (h === 16 && m === 0);
    SFX.tick(isTarget);
    if (clockEl) { clockEl.textContent = formatBeijing(flashGame.sec); clockEl.style.color = isTarget ? '#4ade80' : '#f8fafc'; }
    if (flashGame.sec >= 16 * 3600 + 2 * 60) attemptFlash(true);
  }, 110);
}

function formatBeijing(totalSec) {
  const h = Math.floor(totalSec / 3600), m = Math.floor((totalSec % 3600) / 60), s = totalSec % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function attemptFlash(timeout = false) {
  if (!flashGame) return;
  const p = PHONES_CATALOG.find(x => x.id === flashGame.phoneId);
  const h = Math.floor(flashGame.sec / 3600), m = Math.floor((flashGame.sec % 3600) / 60);
  const caught = !timeout && h === 16 && m === 0;
  stopFlashGame();

  if (caught && p) {
    SFX.win();
    if (!state.flashedPhones.includes(p.id)) state.flashedPhones.push(p.id);
    saveState(); Room3D.syncShelf();
    showPush('⚡', 'Прошивка успешна!', `${p.model} прошит в 16:00 по Пекину! Бонус x2 (+${p.bonus * 2}%)`, 'shelf');
    speakVoice('system', 'Прошивка успешна!');
    renderApp();
  } else if (p) {
    SFX.brick();
    state.ownedPhones = state.ownedPhones.filter(id => id !== p.id);
    state.flashedPhones = state.flashedPhones.filter(id => id !== p.id);
    if (state.activePhoneName === p.model) state.activePhoneName = 'Старый Android';
    if (Room3D.getHeldPhoneId() === p.id) Room3D.holdPhoneInHand(null);
    state.stress = Math.min(100, state.stress + 15);
    subView = null; saveState(); Room3D.syncShelf(); updateHomeUI();
    showPush('💀', 'КИРПИЧ!', `Не попал в 16:00 по Пекину! ${p.model} исчез с полки!`, 'goofish');
    speakVoice('system', 'Кирпич!');
    renderApp();
  }
}

function toggleHoldPhone3D(id) {
  const p = PHONES_CATALOG.find(x => x.id === id);
  if (!p) return;
  SFX.click();
  if (Room3D.getHeldPhoneId() === id) {
    Room3D.holdPhoneInHand(null);
    showPush('📦', 'Убрано на полку', `${p.model} возвращён на место.`, null, true);
  } else {
    Room3D.holdPhoneInHand(p);
    showPush('✋', 'Телефон в 3D-руке!', `Олег взял ${p.model} в руку — выйди в комнату, чтобы покрутить им!`, null, true);
  }
  renderApp();
}

function renderShelf(el) {
  if (flashGame) {
    const p = PHONES_CATALOG.find(x => x.id === flashGame.phoneId);
    el.innerHTML = `
      <div class="card" style="text-align:center;padding:14px;">
        <div class="card-title">🇨🇳 Разблокировка загрузчика</div>
        <div class="card-sub">Модель: <strong>${p ? p.model : ''}</strong> • Нажми ровно в <strong class="accent-text">16:00</strong> по Пекину!</div>
        <div style="font-size:36px;font-weight:900;font-family:monospace;margin:14px 0;letter-spacing:2px;" id="beijing-clock">${formatBeijing(flashGame.sec)}</div>
        <div class="card-sub danger-text" style="margin-bottom:10px;">⚠️ Промах — кирпич! Телефон исчезнет с полки!</div>
        <button class="btn btn-amber" style="padding:12px;font-size:14px;" onclick="attemptFlash(false)">⚡ ПРОШИТЬ СЕЙЧАС!</button>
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
    const isHeld = Room3D.getHeldPhoneId() === p.id;
    const actualBonus = isFlashed ? p.bonus * 2 : p.bonus;

    el.innerHTML = `
      <div class="card" style="text-align:center">
        <div class="phone-visual" style="height:105px;margin-bottom:8px;">
          ${isFlashed ? '<span class="owned-tag" style="background:#38bdf8;color:#082f49;">⚡ Прошит x2</span>' : ''}
          <div class="phone-body" style="width:56px;height:94px;background:${p.color}"><div class="cam-module ${p.style}"></div></div>
        </div>
        <div class="phone-brand">${p.brand}</div>
        <div style="font-size:16px;font-weight:800;margin:2px 0;">${p.model}</div>
        <div class="card-sub">${p.chip} • ${p.cam}</div>
        <div class="phone-bonus" style="margin-top:4px;font-size:12px;">Буст к доходу: +${actualBonus}% ${isFlashed ? '(Удвоен!)' : ''}</div>

        ${p.id === 'px_6' ? `<div class="btn-row"><button class="btn" onclick="playPixel6Meme()">🔊 Похвастаться («У меня Пиксель 6»)</button></div>` : ''}

        <div class="btn-row">
          <button class="btn ${isHeld ? 'btn-purple' : 'btn-ghost'}" onclick="toggleHoldPhone3D('${p.id}')">
            ${isHeld ? '✋ В 3D-руке (Убрать)' : '✋ Взять в 3D-руку'}
          </button>
          <button class="btn ${isMain ? 'btn-ghost' : 'btn-green'}" onclick="equipPhone('${p.id}')">
            ${isMain ? '✓ Основной' : 'Сделать основным'}
          </button>
        </div>

        <div class="btn-row">
          ${isFlashed ? `<button class="btn btn-ghost" disabled>⚡ Прошит</button>` : `<button class="btn btn-amber" onclick="startFlashGame('${p.id}')">🔓 Прошить (16:00)</button>`}
          <button class="btn btn-red" onclick="sellPhone('${p.id}')">Продать (${fmt(sellPrice)})</button>
        </div>
      </div>
    `;
    return;
  }

  if (state.ownedPhones.length === 0) {
    el.innerHTML = `<div class="card" style="text-align:center;padding:20px;"><div style="font-size:36px;margin-bottom:6px;">📦</div><div class="card-title">3D-витрина пока пуста</div><div class="card-sub">Купи смартфоны в GooFish — они сразу встанут на стеклянную витрину!</div><div class="btn-row" style="margin-top:10px;"><button class="btn btn-amber" onclick="openApp('goofish')">В GooFish</button></div></div>`;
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
          <div class="phone-body" style="background:${p.color}"><div class="cam-module ${p.style}"></div></div>
        </div>
        <div class="phone-brand">${p.brand}</div>
        <div class="phone-model">${p.model}</div>
        <div class="phone-bonus">+${isFlashed ? p.bonus * 2 : p.bonus}% доход ${isFlashed ? '⚡' : ''}</div>
      </div>
    `;
  }).join('');

  el.innerHTML = `<div class="card"><div class="card-title">3D-витрина Олега: ${state.ownedPhones.length} / ${PHONES_CATALOG.length}</div><div class="card-sub">Буст от телефонов: <strong class="accent-text">+${getPhoneBonusPercent()}%</strong> • Прошито: <strong>${state.flashedPhones.length}</strong></div></div><div class="phone-grid">${cardsHtml}</div>`;
}

function inspectPhone(id) { SFX.click(); subView = id; renderApp(); }

function equipPhone(id) {
  SFX.win();
  const p = PHONES_CATALOG.find(x => x.id === id);
  if (!p) return;
  state.activePhoneName = p.model; state.wallpaper = p.wp;
  saveState(); Room3D.syncShelf(); updateHomeUI();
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
  if (Room3D.getHeldPhoneId() === id) Room3D.holdPhoneInHand(null);
  addMoney(sellPrice, 'Продажа: ' + p.model);
  subView = null; saveState(); Room3D.syncShelf(); renderApp();
}

// ==================== 14. ТЕЛЕФОН И ЗВОНКИ ====================

function renderDialer(el) {
  const listHtml = state.calls.slice(0, 12).map(c => `
    <div class="chat-item">
      <div class="chat-ava">${c.type === 'collector' ? '🤬' : c.type === 'work' ? '💼' : '📞'}</div>
      <div class="chat-meta"><div class="chat-name">${c.name}</div><div class="chat-preview">${c.status} • ${c.time}</div></div>
    </div>
  `).join('');
  el.innerHTML = `
    <div class="card">
      <div class="card-title">🛡️ Антиспам-фильтр</div>
      <div class="card-sub">${state.antiSpam ? 'Активирован! Звонков от коллекторов в 2 раза меньше.' : 'Блокирует половину звонков от коллекторов.'}</div>
      <div class="btn-row">${state.antiSpam ? `<button class="btn btn-ghost" disabled>✓ Подключено</button>` : `<button class="btn btn-green" onclick="buyAntiSpam()">Подключить за 15 000 ₽</button>`}</div>
    </div>
    <div class="card-title">Недавние вызовы</div>${listHtml}
  `;
}

function buyAntiSpam() {
  if (state.money < 15000) { SFX.error(); showPush('📞', 'Не хватает денег', 'Нужно 15 000 ₽', 'vibecode'); return; }
  SFX.win(); state.antiSpam = true; addMoney(-15000, 'Подписка Антиспам'); renderApp();
}

function triggerIncomingCall() {
  if (flashGame || Room3D.isFightActive()) return;
  if (!document.getElementById('call-overlay').classList.contains('hidden')) return;
  const debt = getTotalDebt();
  let pool = CALL_SCRIPTS.filter(c => !(c.type === 'collector' && (debt <= 0 || (state.antiSpam && Math.random() < 0.55))));
  if (pool.length === 0) return;
  const picked = pool[Math.floor(Math.random() * pool.length)];
  const rawLine = picked.lines[Math.floor(Math.random() * picked.lines.length)];
  currentCall = { name: picked.name, avatar: picked.avatar, type: picked.type, text: rawLine.replace('{debt}', fmt(debt)), btn1: picked.btn1, btn2: picked.btn2 };

  document.getElementById('call-avatar').textContent = currentCall.avatar;
  document.getElementById('call-name').textContent = currentCall.name;
  document.getElementById('call-sub').textContent = 'Входящий вызов...';
  document.getElementById('call-dialog').classList.add('hidden');
  document.getElementById('call-actions').innerHTML = `<button class="call-btn decline" onclick="declineCall()">✕ Сбросить</button><button class="call-btn accept" onclick="acceptCall()">✓ Ответить</button>`;
  document.getElementById('call-overlay').classList.remove('hidden');
  SFX.startRingtone();
}

function acceptCall() {
  if (!currentCall) return;
  SFX.stopRingtone(); SFX.click();
  document.getElementById('call-sub').textContent = 'Идёт разговор 00:05';
  const dlg = document.getElementById('call-dialog');
  dlg.textContent = currentCall.text; dlg.classList.remove('hidden');
  speakVoice(currentCall.type, currentCall.text);
  document.getElementById('call-actions').innerHTML = `<button class="call-btn decline" onclick="finishCall(1)">${currentCall.btn1.text}</button><button class="call-btn accept" onclick="finishCall(2)">${currentCall.btn2.text}</button>`;
}

function declineCall() {
  if (!currentCall) return;
  SFX.stopRingtone(); stopVoice(); SFX.click();
  logCall(currentCall.name, 'Сброшен', currentCall.type);
  state.stress = Math.min(100, state.stress + 3);
  document.getElementById('call-overlay').classList.add('hidden');
  currentCall = null; saveState(); updateHomeUI();
}

function finishCall(choice) {
  if (!currentCall) return;
  SFX.stopRingtone(); stopVoice(); SFX.click();
  const opt = choice === 1 ? currentCall.btn1 : currentCall.btn2;
  logCall(currentCall.name, opt.status, currentCall.type);
  state.stress = Math.max(0, Math.min(100, state.stress + (opt.stress || 0)));
  if (opt.reward) addMoney(opt.reward, 'Звонок: ' + currentCall.name);
  document.getElementById('call-overlay').classList.add('hidden');
  currentCall = null; saveState(); updateHomeUI();
}

function logCall(name, status, type) {
  const time = String(state.hour).padStart(2, '0') + ':' + String(state.minute).padStart(2, '0');
  state.calls.unshift({ name, status, time, type });
  if (state.calls.length > 20) state.calls.pop();
}

// ==================== 15. НАСТРОЙКИ, ПОГОДА И ДОСТИЖЕНИЯ ====================

function toggleSfx() { state.sfxEnabled = !state.sfxEnabled; saveState(); if (state.sfxEnabled) SFX.click(); renderApp(); }
function toggleVoice() { state.voiceEnabled = !state.voiceEnabled; saveState(); if (state.voiceEnabled) speakVoice('system', 'Восемь бит включено!'); else stopVoice(); renderApp(); }
function setWeatherManual(w) { SFX.click(); state.weather = w; Room3D.setWeather(w); saveState(); updateHomeUI(); renderApp(); }

function renderSettings(el) {
  const wps = [
    { id: 'wp-1', name: 'Глубокий синий' }, { id: 'wp-2', name: 'Закатный титан' },
    { id: 'wp-3', name: 'Изумрудный неон' }, { id: 'wp-4', name: 'Космос' }, { id: 'wp-5', name: 'Графит' }
  ];

  const achs = [
    { title: 'Первый заказ на вайбкодинге', done: state.ordersDone >= 1 },
    { title: 'Провёл стрим на ОлегТвич', done: (state.streamsDone || 0) >= 1 },
    { title: 'Успешный перекуп на GooFish', done: (state.flipsDone || 0) >= 1 },
    { title: 'Побил коллектора в квартире!', done: state.raidsWon >= 1 },
    { title: 'Завёл 3D-кота Барсика', done: state.hasCat },
    { title: 'Купил первую машину в ОлегАвто', done: state.ownedCars.length >= 1 },
    { title: 'Открыл свой 3D IT-Офис', done: state.officeOwned },
    { title: 'Переехал в Пентхаус Москва-Сити!', done: state.aptLevel >= 4 },
    { title: 'Поймал 16:00 по Пекину (прошил телефон)', done: state.flashedPhones.length >= 1 },
    { title: 'Закрыл все 7 кредитов!', done: getTotalDebt() === 0 }
  ];

  el.innerHTML = `
    <div class="card">
      <div class="card-title">🔊 Звук и 8-битные голоса</div>
      <div class="btn-row">
        <button class="btn ${state.sfxEnabled ? 'btn-green' : 'btn-ghost'}" onclick="toggleSfx()">${state.sfxEnabled ? '🔊 Звуки: ВКЛ' : '🔇 Звуки: ВЫКЛ'}</button>
        <button class="btn ${state.voiceEnabled ? 'btn-green' : 'btn-ghost'}" onclick="toggleVoice()">${state.voiceEnabled ? '🗣️ 8-бит: ВКЛ' : '🔇 8-бит: ВЫКЛ'}</button>
      </div>
    </div>

    <div class="card">
      <div class="card-title">🌦️ Погода за окном и во дворе</div>
      <div class="btn-row" style="flex-wrap:wrap">
        ${Object.keys(WEATHER_INFO).map(w => `<button class="btn btn-sm ${state.weather === w ? '' : 'btn-ghost'}" onclick="setWeatherManual('${w}')">${WEATHER_INFO[w].icon} ${WEATHER_INFO[w].name}</button>`).join('')}
      </div>
    </div>

    <div class="card">
      <div class="card-title">📊 Профиль Олега</div>
      <div class="card-sub">Ранг: <strong class="accent-text">${getRank()}</strong> • День: <strong>${state.day}</strong></div>
      <div class="card-sub">Жильё: <strong>${APARTMENTS[state.aptLevel].name}</strong> • IT-Офис: <strong>${state.officeOwned ? state.officeJuniors + ' джунов' : 'Нет'}</strong></div>
      <div class="card-sub">Заработано: <strong class="accent-text">${fmt(state.totalEarned)}</strong> • Телефонов: <strong>${state.ownedPhones.length}/${PHONES_CATALOG.length}</strong></div>
    </div>

    <div class="card">
      <div class="card-title">🏆 Достижения</div>
      ${achs.map(a => `<div class="card-sub" style="margin:3px 0;">${a.done ? '✅' : '⬜'} ${a.title}</div>`).join('')}
    </div>

    <div class="card">
      <div class="card-title">🎨 Обои телефона</div>
      <div class="btn-row" style="flex-wrap:wrap">
        ${wps.map(w => `<button class="btn btn-sm ${state.wallpaper === w.id ? '' : 'btn-ghost'}" onclick="setWallpaper('${w.id}')">${w.name}</button>`).join('')}
      </div>
    </div>

    <div class="card">
      <div class="card-title">💾 Сохранение</div>
      <div class="btn-row"><button class="btn btn-red" onclick="resetGame()">Сбросить игру заново</button></div>
    </div>
  `;
}

function setWallpaper(wp) { SFX.click(); state.wallpaper = wp; saveState(); updateHomeUI(); renderApp(); }

function resetGame() {
  if (!confirm('Точно сбросить весь прогресс Олега?')) return;
  stopVoice(); SFX.stopRingtone(); setRadioTrack('off');
  Room3D.cancelFight(); Room3D.holdPhoneInHand(null); Room3D.clearGuest();
  localStorage.removeItem('olegos_save_v2');
  state = JSON.parse(JSON.stringify(DEFAULT_STATE));
  activeOrder = null; activeGuestCfg = null;
  stopAllSubGames();
  Room3D.setLocation('apt');
  Room3D.syncApartment(0, state.decor);
  Room3D.syncPcParts(state.pcParts);
  Room3D.syncCar(null);
  Room3D.syncPet(false);
  Room3D.syncDeskFood(null);
  Room3D.syncOffice(0);
  Room3D.syncShelf();
  Room3D.setWeather('clear');
  closeDevices();
}

// ==================== ИГРОВОЙ ЦИКЛ ====================

setInterval(() => {
  if (Room3D.isFightActive()) return;

  state.minute += 15;
  if (state.minute >= 60) {
    state.minute = 0;
    state.hour += 1;
    // Постепенный расход голода и энергии каждый игровой час
    state.hunger = Math.max(0, state.hunger - 3);
    state.energy = Math.max(0, state.energy - 2);
    if (state.hunger <= 15) state.stress = Math.min(100, state.stress + 3);
    Room3D.updateLighting(state.hour);
  }
  if (state.hour >= 24) {
    state.hour = 8;
    state.day += 1;
    Room3D.updateLighting(state.hour);
    onNewDay();
  }

  // Пассивный доход (апгрейды + джуны из 3D IT-Офиса)
  const passive = getTotalPassiveIncome();
  if (passive > 0) {
    state.money += passive;
    state.totalEarned += passive;
  }
  if (state.radioTrack && state.radioTrack !== 'off' && state.stress > 0) {
    state.stress = Math.max(0, state.stress - 1);
  }

  // Курсы на ОлегБирже
  Object.keys(state.crypto).forEach(sym => {
    const c = state.crypto[sym];
    const delta = 1 + (Math.random() - 0.49) * 0.18;
    c.price = Math.max(150, Math.round(c.price * delta));
    c.history.push(c.price);
    if (c.history.length > 10) c.history.shift();
  });
  if (deviceMode !== 'none' && currentApp === 'crypto') renderApp();

  // Ежедневный визит коллекторов в 10:00
  if (getTotalDebt() > 0 && state.lastRaidDay < state.day && state.hour >= 10 && !flashGame) {
    startDailyCollectorRaid();
    return;
  }

  // Иногда в квартиру заходят живые 3D-гости (Жена / Батя / Димон)
  if (!activeGuestCfg && Room3D.getLocation() === 'apt' && Math.random() < 0.045) {
    activeGuestCfg = GUEST_POOL[Math.floor(Math.random() * GUEST_POOL.length)];
    Room3D.spawnGuest(activeGuestCfg);
    showPush('🚪', 'Гость в квартире!', `${activeGuestCfg.name} зашёл в гости! Подойди поговорить.`, null);
  }

  if (Math.random() < 0.045) triggerIncomingCall();
  else if (Math.random() < 0.075) triggerRandomMessage();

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

  // Смена погоды на новый день
  const wList = ['clear', 'clear', 'rain', 'storm', 'snow'];
  state.weather = wList[Math.floor(Math.random() * wList.length)];
  Room3D.setWeather(state.weather);

  // Релакс от декора (ТВ и Аквариум)
  if (state.decor.aquarium) state.stress = Math.max(0, state.stress - 8);
  if (state.decor.tv) state.stress = Math.max(0, state.stress - 5);

  const wInfo = WEATHER_INFO[state.weather];
  if (addedInterest > 0) {
    showPush('🏦', `День ${state.day} (${wInfo.icon} ${wInfo.name})`, `Проценты +${fmt(addedInterest)}. Скоро придут коллекторы!`, 'bank');
  } else {
    showPush(wInfo.icon, `День ${state.day} • ${wInfo.name}`, 'Долгов нет — развивай IT-Офис, бери тачки и флагманы!', 'office');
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
  if (deviceMode !== 'none' && currentApp === 'messenger') renderApp();
}

// ==================== ЗАПУСК ====================

Room3D.init();
Room3D.syncApartment(state.aptLevel, state.decor);
Room3D.syncPcParts(state.pcParts);
Room3D.syncCar(getActiveCarObj());
Room3D.syncPet(state.hasCat);
Room3D.syncDeskFood(state.deskFood);
Room3D.syncOffice(state.officeJuniors);
Room3D.syncShelf();
Room3D.setWeather(state.weather);
Room3D.updateLighting(state.hour);
updateHomeUI();
