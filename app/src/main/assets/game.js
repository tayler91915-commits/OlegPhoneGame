// ==================== ДАННЫЕ ИГРЫ ====================

const PHONES_CATALOG = [
  // Samsung
  { id: 'sam_a56', brand: 'Samsung', model: 'Galaxy A56 5G', price: 39000, chip: 'Exynos 1580', cam: '50 МП OIS', bonus: 5, prestige: 10, color: '#38bdf8', style: 'cam-strip', wp: 'wp-1' },
  { id: 'sam_s24u', brand: 'Samsung', model: 'Galaxy S24 Ultra', price: 95000, chip: 'Snapdragon 8 Gen 3', cam: '200 МП + S-Pen', bonus: 15, prestige: 30, color: '#94a3b8', style: 'cam-strip', wp: 'wp-5' },
  { id: 'sam_s25e', brand: 'Samsung', model: 'Galaxy S25 Edge', price: 115000, chip: 'Snapdragon 8 Elite', cam: '200 МП Slim', bonus: 20, prestige: 40, color: '#cbd5e1', style: 'cam-strip', wp: 'wp-1' },
  { id: 'sam_s26', brand: 'Samsung', model: 'Galaxy S26', price: 109000, chip: 'Snapdragon 8 Elite 2', cam: '50 МП ProVisual', bonus: 22, prestige: 42, color: '#60a5fa', style: 'cam-strip', wp: 'wp-1' },
  { id: 'sam_s26u', brand: 'Samsung', model: 'Galaxy S26 Ultra', price: 165000, chip: 'Snapdragon 8 Elite 2', cam: '200 МП Quad Tele', bonus: 40, prestige: 80, color: '#475569', style: 'cam-strip', wp: 'wp-5' },
  { id: 'sam_fold7', brand: 'Samsung', model: 'Galaxy Z Fold 7', price: 210000, chip: 'Snapdragon 8 Elite', cam: 'Складной 8.0"', bonus: 55, prestige: 100, color: '#1e3a8a', style: 'cam-strip', wp: 'wp-1' },

  // Oppo
  { id: 'oppo_r13', brand: 'Oppo', model: 'Oppo Reno 13 Pro', price: 54000, chip: 'Dimensity 8350', cam: '50 МП Портрет', bonus: 8, prestige: 16, color: '#a855f7', style: 'cam-square', wp: 'wp-4' },
  { id: 'oppo_x7u', brand: 'Oppo', model: 'Oppo Find X7 Ultra', price: 92000, chip: 'Snapdragon 8 Gen 3', cam: 'Hasselblad Dual Periscope', bonus: 18, prestige: 38, color: '#d97706', style: 'cam-circle', wp: 'wp-2' },
  { id: 'oppo_x8u', brand: 'Oppo', model: 'Oppo Find X8 Ultra', price: 138000, chip: 'Snapdragon 8 Elite', cam: 'Hasselblad 1" + 2x Periscope', bonus: 34, prestige: 70, color: '#e2e8f0', style: 'cam-circle', wp: 'wp-5' },
  { id: 'oppo_n5', brand: 'Oppo', model: 'Oppo Find N5', price: 189000, chip: 'Snapdragon 8 Elite', cam: 'Ультратонкий Fold', bonus: 48, prestige: 92, color: '#1e293b', style: 'cam-circle', wp: 'wp-5' },

  // OnePlus
  { id: 'op_nord4', brand: 'OnePlus', model: 'OnePlus Nord 4', price: 36000, chip: 'Snapdragon 7+ Gen 3', cam: 'Металл корпус', bonus: 5, prestige: 10, color: '#10b981', style: 'cam-strip', wp: 'wp-3' },
  { id: 'op_12', brand: 'OnePlus', model: 'OnePlus 12', price: 68000, chip: 'Snapdragon 8 Gen 3', cam: 'Hasselblad Flowy', bonus: 12, prestige: 25, color: '#065f46', style: 'cam-circle', wp: 'wp-3' },
  { id: 'op_13', brand: 'OnePlus', model: 'OnePlus 13', price: 96000, chip: 'Snapdragon 8 Elite', cam: '6000 мАч + 100W', bonus: 22, prestige: 45, color: '#1d4ed8', style: 'cam-circle', wp: 'wp-1' },
  { id: 'op_open2', brand: 'OnePlus', model: 'OnePlus Open 2', price: 182000, chip: 'Snapdragon 8 Elite', cam: 'Складной флагман', bonus: 45, prestige: 88, color: '#14532d', style: 'cam-circle', wp: 'wp-3' },

  // iPhone
  { id: 'ip_13m', brand: 'iPhone', model: 'iPhone 13 mini', price: 42000, chip: 'A15 Bionic', cam: 'Компакт легенда', bonus: 6, prestige: 15, color: '#ec4899', style: 'cam-square', wp: 'wp-4' },
  { id: 'ip_15p', brand: 'iPhone', model: 'iPhone 15 Pro', price: 89000, chip: 'A17 Pro', cam: 'Титан + 3x Zoom', bonus: 16, prestige: 35, color: '#64748b', style: 'cam-square', wp: 'wp-5' },
  { id: 'ip_16pm', brand: 'iPhone', model: 'iPhone 16 Pro Max', price: 135000, chip: 'A18 Pro', cam: 'Desert Titanium', bonus: 30, prestige: 65, color: '#b45309', style: 'cam-square', wp: 'wp-2' },
  { id: 'ip_17air', brand: 'iPhone', model: 'iPhone 17 Air', price: 129000, chip: 'A19', cam: 'Толщина 5.5 мм', bonus: 28, prestige: 60, color: '#e0f2fe', style: 'cam-bar', wp: 'wp-1' },
  { id: 'ip_17pm', brand: 'iPhone', model: 'iPhone 17 Pro Max', price: 179000, chip: 'A19 Pro', cam: '48 МП x3 + 8K', bonus: 46, prestige: 95, color: '#334155', style: 'cam-bar', wp: 'wp-5' },

  // Другие
  { id: 'xm_15u', brand: 'Другие', model: 'Xiaomi 15 Ultra', price: 132000, chip: 'Snapdragon 8 Elite', cam: 'Leica 200 МП', bonus: 32, prestige: 66, color: '#f8fafc', style: 'cam-circle', wp: 'wp-5' },
  { id: 'vv_x200u', brand: 'Другие', model: 'Vivo X200 Ultra', price: 142000, chip: 'Snapdragon 8 Elite', cam: 'ZEISS Король фото', bonus: 36, prestige: 74, color: '#991b1b', style: 'cam-circle', wp: 'wp-2' },
  { id: 'px_10p', brand: 'Другие', model: 'Google Pixel 10 Pro', price: 112000, chip: 'Tensor G5 (TSMC)', cam: 'AI-камера + Чистый Android', bonus: 24, prestige: 48, color: '#3f6212', style: 'cam-bar', wp: 'wp-3' },
  { id: 'nt_3', brand: 'Другие', model: 'Nothing Phone (3)', price: 64000, chip: 'Snapdragon 8s Gen 3', cam: 'Глифы и прозрачность', bonus: 11, prestige: 24, color: '#e5e7eb', style: 'cam-strip', wp: 'wp-5' },
  { id: 'as_rog9', brand: 'Другие', model: 'Asus ROG Phone 9 Pro', price: 128000, chip: 'Snapdragon 8 Elite', cam: '185 Гц + AniMe Matrix', bonus: 35, prestige: 68, color: '#111827', style: 'cam-square', wp: 'wp-4' }
];

const VIBE_ORDERS = [
  { id: 'ord1', title: 'Лендинг для шаурмечной «У Ашота»', reward: 4500, clicks: 12, minLvl: 1 },
  { id: 'ord2', title: 'ТГ-бот записи на ноготочки', reward: 9500, clicks: 18, minLvl: 1 },
  { id: 'ord3', title: 'Парсер цен с маркетплейсов', reward: 18000, clicks: 24, minLvl: 2 },
  { id: 'ord4', title: 'Клон Авито на нейро-коде за ночь', reward: 36000, clicks: 32, minLvl: 3 },
  { id: 'ord5', title: 'ИИ-агент для крипто-арбитража', reward: 75000, clicks: 42, minLvl: 4 },
  { id: 'ord6', title: 'Своя мобильная ОС для стартапа', reward: 160000, clicks: 55, minLvl: 5 }
];

const VIBE_UPGRADES = [
  { id: 'up1', name: 'Промпт «Сделай красиво, плиз»', desc: '+1 к силе тапа', cost: 4000, power: 1 },
  { id: 'up2', name: 'Подписка на AI Pro (20$/мес)', desc: '+2 к силе тапа и меньше багов', cost: 14000, power: 2 },
  { id: 'up3', name: 'Кофемашина на стол Олега', desc: '+3 к силе тапа', cost: 35000, power: 3 },
  { id: 'up4', name: 'Cursor + Claude + Gemini комбо', desc: '+6 к силе тапа', cost: 85000, power: 6 },
  { id: 'up5', name: 'Рой автономных ИИ-агентов', desc: '+12 к силе тапа', cost: 220000, power: 12 }
];

const CODE_SNIPPETS = [
  '> prompt: "напиши рабочий бэкенд без багов"',
  'AI: Конечно! Создаю файл server_final_v2.js...',
  'const money = await vibeCode({ quality: "norm" });',
  'AI: Удалил лишние тесты, чтобы не мешали.',
  'git commit -m "fix idk why it works"',
  'CSS: display: flex; justify-content: magic;',
  'AI: Добавил 14 библиотек для одной кнопки.',
  'deploying to prod on Friday 18:59...'
];

const DEFAULT_STATE = {
  money: 2500,
  totalEarned: 2500,
  totalPaidDebt: 0,
  day: 1,
  hour: 9,
  minute: 0,
  stress: 15,
  vibeLvl: 1,
  vibeXp: 0,
  tapPower: 1,
  upgrades: [],
  ownedPhones: [],
  activePhoneName: 'Старый Android',
  wallpaper: 'wp-1',
  antiSpam: false,
  collectorBlockedUntilDay: 0,
  loans: [
    { id: 'l1', name: 'Микрозайм «ДеньгиСразу»', amount: 15000, rate: 0.08 },
    { id: 'l2', name: 'Кредитка «Т-Платинум»', amount: 85000, rate: 0.04 },
    { id: 'l3', name: 'Рассрочка на ноут', amount: 190000, rate: 0.02 },
    { id: 'l4', name: 'Автокредит на Гранту', amount: 650000, rate: 0.015 }
  ],
  transactions: [
    { text: 'Стартовый остаток на карте', amount: 2500, day: 1 }
  ],
  calls: [
    { name: 'Коллектор Игорь', status: 'Пропущенный', time: '08:40', type: 'collector' }
  ],
  chats: {
    mama: {
      name: 'Мама ❤️',
      avatar: '👩',
      unread: 1,
      msgs: [{ from: 'in', text: 'Олежка, ты поел? Как там с долгами, сынок?' }],
      replies: [
        { text: 'Поел, мам! Сейчас вайбкожу, скоро всё закрою', reply: 'Умничка! Только не сиди всю ночь в телефоне.', stress: -8, cost: 0 },
        { text: 'Перевёл тебе 3 000 ₽ на продукты ❤️', reply: 'Ой, спасибо, родной! Пусть у тебя всё получится!', stress: -15, cost: 3000 }
      ]
    },
    wife: {
      name: 'Жена Лена 💍',
      avatar: '👱‍♀️',
      unread: 1,
      msgs: [{ from: 'in', text: 'Олег, опять коллекторы звонили! И только попробуй купить новый телефон, пока кредиты не закрыты!' }],
      replies: [
        { text: 'Зай, я просто смотрю цены на GooFish, честно 😅', reply: 'Знаю я твоё «просто смотрю»! Иди работай!', stress: 2, cost: 0 },
        { text: 'Вот тебе 5 000 ₽ на ноготочки, не злись 💅', reply: 'Ладно, прощён! Но долги всё равно гаси 😘', stress: -12, cost: 5000 }
      ]
    },
    collector: {
      name: 'Коллектор Игорь',
      avatar: '🤬',
      unread: 1,
      msgs: [{ from: 'in', text: 'Олег! По микрозайму просрочка! Оплати сегодня или выезжаем описывать твой диван!' }],
      replies: [
        { text: 'Игорь, бро, ща заказ на вайбкодинге сдам и закину!', reply: 'Ладно, ждём до завтра. Но проценты капают!', stress: 3, action: 'stall' },
        { text: 'Да пошёл ты, кидаю в ЧС на 2 дня! 🚫', reply: 'Ты об этом пожалеешь, Олег!!', stress: -5, action: 'block' },
        { text: 'Открою ОлегБанк и внесу платёж', reply: 'Вот это деловой разговор. Ждём чек.', stress: -4, action: 'open_bank' }
      ]
    },
    dad: {
      name: 'Батя 🛠️',
      avatar: '👨',
      unread: 0,
      msgs: [{ from: 'in', text: 'Здорово, хакер. Как там твои нейросети? Гараж сам себя не починит.' }],
      replies: [
        { text: 'Привет, батя! Пишу код через ИИ, норм тема', reply: 'Молодец, крутись! Вот тебе 1 500 ₽ на кофе, держись.', stress: -5, reward: 1500, oncePerDay: true },
        { text: 'Всё отлично, скоро себе Galaxy S26 Ultra возьму', reply: 'Ну ты даёшь, сначала Гранту выплати 😂', stress: -3, cost: 0 }
      ]
    }
  },
  dadGiftDay: 0
};

let state = loadState();
let currentApp = null;
let subView = null;
let activeOrder = null;
let orderProgress = 0;
let orderBug = false;
let codeLog = ['> Добро пожаловать в VibeCode IDE v2.6', '> Выберите заказ ниже и начните промптить!'];
let shopFilter = 'Все';
let pushTargetApp = null;
let pushTimer = null;
let currentCall = null;

// ==================== СОХРАНЕНИЕ ====================

function loadState() {
  try {
    const raw = localStorage.getItem('olegos_save_v1');
    if (raw) return Object.assign(JSON.parse(JSON.stringify(DEFAULT_STATE)), JSON.parse(raw));
  } catch (e) {}
  return JSON.parse(JSON.stringify(DEFAULT_STATE));
}

function saveState() {
  try {
    localStorage.setItem('olegos_save_v1', JSON.stringify(state));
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
    if (p) bonus += p.bonus;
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

function addMoney(amount, text) {
  state.money += amount;
  if (amount > 0) state.totalEarned += amount;
  state.transactions.unshift({ text, amount, day: state.day });
  if (state.transactions.length > 25) state.transactions.pop();
  saveState();
  updateHomeUI();
}

function showPush(icon, title, text, targetApp) {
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
  document.getElementById('push-banner').classList.add('hidden');
  if (pushTargetApp) openApp(pushTargetApp);
}

// ==================== ОБНОВЛЕНИЕ ГЛАВНОГО ЭКРАНА ====================

function updateHomeUI() {
  document.body.className = state.wallpaper;
  document.getElementById('sb-time').textContent =
    String(state.hour).padStart(2, '0') + ':' + String(state.minute).padStart(2, '0');
  document.getElementById('sb-day').textContent = 'День ' + state.day;
  document.getElementById('sb-device').textContent = state.activePhoneName;

  document.getElementById('home-balance').textContent = fmt(state.money);
  document.getElementById('home-debt').textContent = fmt(getTotalDebt());
  document.getElementById('home-stress').textContent = Math.max(0, Math.min(100, state.stress)) + '%';
  document.getElementById('home-phones').textContent = state.ownedPhones.length + '/' + PHONES_CATALOG.length;
  document.getElementById('home-vibe-lvl').textContent = 'Вайб Lv.' + state.vibeLvl;

  // Бейдж сообщений
  const unreadTotal = Object.values(state.chats).reduce((s, c) => s + (c.unread || 0), 0);
  const bMsg = document.getElementById('badge-msg');
  if (unreadTotal > 0) {
    bMsg.textContent = unreadTotal;
    bMsg.classList.remove('hidden');
  } else {
    bMsg.classList.add('hidden');
  }

  // Бейдж банка
  const bBank = document.getElementById('badge-bank');
  if (getTotalDebt() > 0) bBank.classList.remove('hidden');
  else bBank.classList.add('hidden');

  if (currentApp) {
    document.getElementById('app-header-right').textContent = fmt(state.money);
  }
}

// ==================== НАВИГАЦИЯ ====================

function openApp(appId) {
  currentApp = appId;
  subView = null;
  document.getElementById('app-window').classList.remove('hidden');
  renderApp();
  updateHomeUI();
}

function goHome() {
  currentApp = null;
  subView = null;
  document.getElementById('app-window').classList.add('hidden');
  updateHomeUI();
}

function handleBack() {
  if (subView) {
    subView = null;
    renderApp();
  } else {
    goHome();
  }
}

window.handleAndroidBack = function() {
  if (!document.getElementById('call-overlay').classList.contains('hidden')) {
    declineCall();
    return 'handled';
  }
  if (currentApp) {
    handleBack();
    return 'handled';
  }
  return 'exit';
};

function renderApp() {
  const titleEl = document.getElementById('app-title');
  const content = document.getElementById('app-content');
  content.innerHTML = '';

  if (currentApp === 'vibecode') {
    titleEl.textContent = '💻 ВайбКод IDE';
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
    titleEl.textContent = subView ? '📱 Осмотр телефона' : '📱 Моя Полка';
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

function renderVibeCode(el) {
  const bonusPct = getPhoneBonusPercent();

  if (activeOrder) {
    const pct = Math.min(100, Math.floor((orderProgress / activeOrder.clicks) * 100));
    const finalReward = Math.floor(activeOrder.reward * (1 + bonusPct / 100));
    el.innerHTML = `
      <div class="card">
        <div class="card-title">${activeOrder.title}</div>
        <div class="card-sub">Оплата: <strong class="accent-text">${fmt(finalReward)}</strong> (буст от телефонов +${bonusPct}%)</div>
        <div class="progress-bar"><div class="progress-fill" style="width:${pct}%"></div></div>
        <div class="terminal" id="vibe-term">${codeLog.slice(-6).join('<br>')}</div>
        ${orderBug ? `
          <div class="bug-alert">
            <div class="card-title">⚠️ Галлюцинация ИИ!</div>
            <div class="card-sub">Нейросеть переписала проект на несуществующий язык. Пофикси баг!</div>
            <div class="btn-row">
              <button class="btn btn-red" onclick="fixVibeBug()">🔧 Пофиксить промптом</button>
            </div>
          </div>
        ` : `
          <div class="btn-row">
            <button class="btn" onclick="tapVibeCode()">⚡ Промптить (+${state.tapPower})</button>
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
      <div class="card-title">Вайб-профиль Олега (Lv.${state.vibeLvl})</div>
      <div class="card-sub">Сила промпта: <strong>${state.tapPower}</strong> • Буст от телефонов: <strong class="accent-text">+${bonusPct}%</strong></div>
    </div>
    <div class="card-title" style="margin-top:4px;">📋 Доступные заказы</div>
    ${ordersHtml}
    <div class="card-title" style="margin-top:8px;">🚀 Прокачка вайбкодера</div>
    ${upgHtml}
  `;
}

function startOrder(id) {
  activeOrder = VIBE_ORDERS.find(o => o.id === id);
  orderProgress = 0;
  orderBug = false;
  codeLog = [`> Заказ: ${activeOrder.title}`, '> ИИ готов к генерации...'];
  renderApp();
}

function cancelOrder() {
  activeOrder = null;
  orderProgress = 0;
  orderBug = false;
  renderApp();
}

function tapVibeCode() {
  if (!activeOrder || orderBug) return;
  orderProgress += state.tapPower;
  codeLog.push(CODE_SNIPPETS[Math.floor(Math.random() * CODE_SNIPPETS.length)]);

  const bugChance = state.upgrades.includes('up2') ? 0.08 : 0.15;
  if (orderProgress < activeOrder.clicks && Math.random() < bugChance) {
    orderBug = true;
    renderApp();
    return;
  }

  if (orderProgress >= activeOrder.clicks) {
    const bonusPct = getPhoneBonusPercent();
    const reward = Math.floor(activeOrder.reward * (1 + bonusPct / 100));
    addMoney(reward, 'ВайбКод: ' + activeOrder.title);
    state.vibeXp += 1;
    if (state.vibeXp >= state.vibeLvl * 2) {
      state.vibeLvl += 1;
      state.vibeXp = 0;
      showPush('💻', 'Новый уровень!', `Олег прокачал Вайбкодинг до Lv.${state.vibeLvl}!`, 'vibecode');
    } else {
      showPush('💸', 'Заказ сдан!', `На карту пришло ${fmt(reward)}`, 'bank');
    }
    activeOrder = null;
    orderProgress = 0;
    saveState();
  }
  renderApp();
}

function fixVibeBug() {
  orderBug = false;
  codeLog.push('> prompt: "ты сломал, почини обратно!" -> OK ✅');
  renderApp();
}

function buyUpgrade(id) {
  const u = VIBE_UPGRADES.find(x => x.id === id);
  if (!u || state.upgrades.includes(id)) return;
  if (state.money < u.cost) {
    showPush('⚠️', 'Не хватает денег', `Нужно ${fmt(u.cost)}`, 'vibecode');
    return;
  }
  state.upgrades.push(id);
  state.tapPower += u.power;
  addMoney(-u.cost, 'Апгрейд: ' + u.name);
  renderApp();
}

// ==================== 2. ОЛЕГРАМ (МЕССЕНДЖЕР) ====================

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

  const msgsHtml = chat.msgs.slice(-14).map(m =>
    `<div class="bubble ${m.from}">${m.text}</div>`
  ).join('');

  const repliesHtml = chat.replies.map((r, idx) =>
    `<button class="btn btn-ghost" style="text-align:left" onclick="sendReply('${subView}', ${idx})">${r.text}</button>`
  ).join('');

  el.innerHTML = `
    <div class="msg-list">${msgsHtml}</div>
    <div class="reply-box">${repliesHtml}</div>
  `;
  el.scrollTop = el.scrollHeight;
}

function openChat(key) {
  subView = key;
  renderApp();
}

function sendReply(key, idx) {
  const chat = state.chats[key];
  const r = chat.replies[idx];
  if (!r) return;

  if (r.cost && state.money < r.cost) {
    showPush('💸', 'Мало денег', `На карте нужно минимум ${fmt(r.cost)}`, 'vibecode');
    return;
  }

  chat.msgs.push({ from: 'out', text: r.text });

  if (r.cost) addMoney(-r.cost, 'Перевод: ' + chat.name);
  if (r.reward) {
    if (r.oncePerDay && state.dadGiftDay === state.day) {
      chat.msgs.push({ from: 'in', text: 'Сынок, я сегодня уже кидал! Иди вайбкодь 😄' });
      saveState();
      renderApp();
      return;
    }
    state.dadGiftDay = state.day;
    addMoney(r.reward, 'Помощь от Бати');
  }
  if (r.stress) state.stress = Math.max(0, Math.min(100, state.stress + r.stress));

  if (r.action === 'block') {
    state.collectorBlockedUntilDay = state.day + 2;
  }

  chat.msgs.push({ from: 'in', text: r.reply });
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
    const p10 = Math.max(1000, Math.ceil(l.amount * 0.1));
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

  let txHtml = state.transactions.slice(0, 8).map(t => `
    <div style="display:flex;justify-content:space-between;padding:6px 0;border-bottom:1px solid rgba(255,255,255,0.06);font-size:12px;">
      <span>${t.text}</span>
      <strong class="${t.amount >= 0 ? 'accent-text' : 'danger-text'}">${t.amount >= 0 ? '+' : ''}${fmt(t.amount)}</strong>
    </div>
  `).join('');

  el.innerHTML = `
    <div class="card">
      <div class="card-sub">Текущий баланс</div>
      <div style="font-size:26px;font-weight:800;margin:4px 0;">${fmt(state.money)}</div>
      <div class="card-sub">Общий долг: <strong class="${debt > 0 ? 'danger-text' : 'accent-text'}">${debt > 0 ? fmt(debt) : '0 ₽ (Свободен!)'}</strong></div>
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
    showPush('🏦', 'Недостаточно средств', `Нужно ${fmt(toPay)}`, 'vibecode');
    return;
  }
  loan.amount = Math.max(0, loan.amount - toPay);
  state.totalPaidDebt += toPay;
  state.stress = Math.max(0, state.stress - 6);
  addMoney(-toPay, 'Погашение: ' + loan.name);

  if (getTotalDebt() === 0) {
    showPush('🎉', 'ВСЕ ДОЛГИ ЗАКРЫТЫ!', 'Олег свободен от коллекторов навсегда!', 'bank');
    state.chats.collector.msgs.push({ from: 'in', text: 'Олег, все долги закрыты. Больше не беспокоим. Удачи!' });
  }
  saveState();
  renderApp();
}

// ==================== 4. GOOFISH (МАГАЗИН ТЕЛЕФОНОВ) ====================

function renderGooFish(el) {
  const brands = ['Все', 'Samsung', 'Oppo', 'OnePlus', 'iPhone', 'Другие'];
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
          ${owned ? '<span class="owned-tag">В полке</span>' : ''}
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
          ${owned ? 'Открыть в Полке' : 'Купить'}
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
  shopFilter = brand;
  renderApp();
}

function buyPhone(id) {
  const p = PHONES_CATALOG.find(x => x.id === id);
  if (!p || state.ownedPhones.includes(id)) return;
  if (state.money < p.price) {
    showPush('🐟', 'GooFish', `Не хватает на ${p.model}! Нужно ${fmt(p.price)}`, 'vibecode');
    return;
  }
  state.ownedPhones.push(id);
  state.stress = Math.max(0, state.stress - 10);
  addMoney(-p.price, 'GooFish: ' + p.model);
  showPush('📱', 'Обновка в Полке!', `${p.model} добавлен в «Мою Полку» (+${p.bonus}% к доходу)`, 'shelf');

  if (getTotalDebt() > 0) {
    state.chats.wife.msgs.push({ from: 'in', text: `ОЛЕГ!! Ты реально купил ${p.model} при живых кредитах?! 😤` });
    state.chats.wife.unread += 1;
  }
  saveState();
  renderApp();
}

// ==================== 5. МОЯ ПОЛКА (КОЛЛЕКЦИЯ ТЕЛЕФОНОВ) ====================

function renderShelf(el) {
  if (subView) {
    const p = PHONES_CATALOG.find(x => x.id === subView);
    if (!p) { subView = null; renderApp(); return; }
    const sellPrice = Math.floor(p.price * 0.7);
    const isMain = state.activePhoneName === p.model;
    el.innerHTML = `
      <div class="card" style="text-align:center">
        <div class="phone-visual" style="height:170px;margin-bottom:12px;">
          <div class="phone-body" style="width:76px;height:136px;background:${p.color}">
            <div class="cam-module ${p.style}"></div>
          </div>
        </div>
        <div class="phone-brand">${p.brand}</div>
        <div style="font-size:20px;font-weight:800;margin:4px 0;">${p.model}</div>
        <div class="card-sub">Процессор: ${p.chip}</div>
        <div class="card-sub">Фишка: ${p.cam}</div>
        <div class="phone-bonus" style="margin-top:8px;font-size:13px;">Бонус к доходу: +${p.bonus}% • Престиж: +${p.prestige}</div>
        <div class="btn-row" style="margin-top:16px;">
          <button class="btn ${isMain ? 'btn-ghost' : 'btn-green'}" onclick="equipPhone('${p.id}')">
            ${isMain ? '✓ Основной телефон' : 'Переехать на этот телефон'}
          </button>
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
      <div class="card" style="text-align:center;padding:28px 16px;">
        <div style="font-size:44px;margin-bottom:10px;">📦</div>
        <div class="card-title">Полка пока пуста</div>
        <div class="card-sub">Заработай на вайбкодинге и купи свой первый смартфон в приложении GooFish!</div>
        <div class="btn-row" style="margin-top:14px;">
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
    return `
      <div class="phone-card" onclick="inspectPhone('${p.id}')">
        <div class="phone-visual">
          ${isMain ? '<span class="owned-tag">Основной</span>' : ''}
          <div class="phone-body" style="background:${p.color}">
            <div class="cam-module ${p.style}"></div>
          </div>
        </div>
        <div class="phone-brand">${p.brand}</div>
        <div class="phone-model">${p.model}</div>
        <div class="phone-bonus">+${p.bonus}% вайбкод</div>
      </div>
    `;
  }).join('');

  el.innerHTML = `
    <div class="card">
      <div class="card-title">Коллекция Олега: ${state.ownedPhones.length} / ${PHONES_CATALOG.length}</div>
      <div class="card-sub">Общий буст к вайбкоду: <strong class="accent-text">+${getPhoneBonusPercent()}%</strong> • Престиж: <strong>${getPrestige()}</strong></div>
    </div>
    <div class="phone-grid">${cardsHtml}</div>
  `;
}

function inspectPhone(id) {
  subView = id;
  renderApp();
}

function equipPhone(id) {
  const p = PHONES_CATALOG.find(x => x.id === id);
  if (!p) return;
  state.activePhoneName = p.model;
  state.wallpaper = p.wp;
  saveState();
  updateHomeUI();
  showPush('✨', 'Новый основной телефон', `Теперь Олег сидит с ${p.model}!`, 'shelf');
  renderApp();
}

function sellPhone(id) {
  const p = PHONES_CATALOG.find(x => x.id === id);
  if (!p) return;
  const sellPrice = Math.floor(p.price * 0.7);
  state.ownedPhones = state.ownedPhones.filter(x => x !== id);
  if (state.activePhoneName === p.model) state.activePhoneName = 'Старый Android';
  addMoney(sellPrice, 'Продажа: ' + p.model);
  subView = null;
  saveState();
  renderApp();
}

// ==================== 6. ТЕЛЕФОН И ЗВОНКИ ====================

function renderDialer(el) {
  const listHtml = state.calls.slice(0, 12).map(c => `
    <div class="chat-item">
      <div class="chat-ava">${c.type === 'collector' ? '🤬' : '👩'}</div>
      <div class="chat-meta">
        <div class="chat-name">${c.name}</div>
        <div class="chat-preview">${c.status} • ${c.time}</div>
      </div>
    </div>
  `).join('');

  el.innerHTML = `
    <div class="card">
      <div class="card-title">🛡️ Антиспам-фильтр</div>
      <div class="card-sub">${state.antiSpam ? 'Активирован! Коллекторы дозваниваются в 2 раза реже.' : 'Блокирует половину звонков от коллекторов.'}</div>
      <div class="btn-row">
        ${state.antiSpam
          ? `<button class="btn btn-ghost" disabled>✓ Подключено</button>`
          : `<button class="btn btn-green" onclick="buyAntiSpam()">Подключить за 12 000 ₽</button>`
        }
      </div>
    </div>
    <div class="card-title">Недавние вызовы</div>
    ${listHtml}
  `;
}

function buyAntiSpam() {
  if (state.money < 12000) {
    showPush('📞', 'Не хватает денег', 'Нужно 12 000 ₽', 'vibecode');
    return;
  }
  state.antiSpam = true;
  addMoney(-12000, 'Подписка Антиспам');
  renderApp();
}

function triggerIncomingCall() {
  if (!document.getElementById('call-overlay').classList.contains('hidden')) return;
  const debt = getTotalDebt();
  if (debt <= 0) return;
  if (state.day < state.collectorBlockedUntilDay) return;
  if (state.antiSpam && Math.random() < 0.55) return;

  currentCall = {
    name: 'Коллектор Игорь',
    avatar: '🤬',
    text: `Алло, Олег! У тебя долг ${fmt(debt)}! Хватит сидеть на GooFish, вноси платёж в ОлегБанк!`,
    type: 'collector'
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
}

function acceptCall() {
  if (!currentCall) return;
  document.getElementById('call-sub').textContent = 'Идёт разговор 00:04';
  const dlg = document.getElementById('call-dialog');
  dlg.textContent = currentCall.text;
  dlg.classList.remove('hidden');
  document.getElementById('call-actions').innerHTML = `
    <button class="call-btn decline" onclick="finishCall('Отбился от коллектора', -2)">Послать и положить</button>
    <button class="call-btn accept" onclick="finishCall('Пообещал заплатить', 2)">Ок, скоро скину</button>
  `;
}

function declineCall() {
  if (!currentCall) return;
  logCall(currentCall.name, 'Сброшен', currentCall.type);
  state.stress = Math.min(100, state.stress + 4);
  document.getElementById('call-overlay').classList.add('hidden');
  currentCall = null;
  saveState();
  updateHomeUI();
}

function finishCall(status, stressDelta) {
  if (!currentCall) return;
  logCall(currentCall.name, status, currentCall.type);
  state.stress = Math.max(0, Math.min(100, state.stress + stressDelta));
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

// ==================== 7. НАСТРОЙКИ ====================

function renderSettings(el) {
  const wps = [
    { id: 'wp-1', name: 'Глубокий синий' },
    { id: 'wp-2', name: 'Закатный титан' },
    { id: 'wp-3', name: 'Изумрудный неон' },
    { id: 'wp-4', name: 'Фиолетовый космос' },
    { id: 'wp-5', name: 'Строгий графит' }
  ];

  el.innerHTML = `
    <div class="card">
      <div class="card-title">📊 Статистика Олега</div>
      <div class="card-sub">Модель телефона: <strong>${state.activePhoneName}</strong></div>
      <div class="card-sub">Прожито дней: <strong>${state.day}</strong></div>
      <div class="card-sub">Всего заработано: <strong class="accent-text">${fmt(state.totalEarned)}</strong></div>
      <div class="card-sub">Выплачено по кредитам: <strong>${fmt(state.totalPaidDebt)}</strong></div>
      <div class="card-sub">Смартфонов в Полке: <strong>${state.ownedPhones.length} / ${PHONES_CATALOG.length}</strong></div>
      <div class="card-sub">Престиж Олега: <strong>${getPrestige()}</strong></div>
    </div>

    <div class="card">
      <div class="card-title">🎨 Обои рабочего стола</div>
      <div class="btn-row" style="flex-wrap:wrap">
        ${wps.map(w => `<button class="btn btn-sm ${state.wallpaper === w.id ? '' : 'btn-ghost'}" onclick="setWallpaper('${w.id}')">${w.name}</button>`).join('')}
      </div>
    </div>

    <div class="card">
      <div class="card-title">💾 Сохранение</div>
      <div class="card-sub">Прогресс сохраняется автоматически на телефоне.</div>
      <div class="btn-row">
        <button class="btn btn-red" onclick="resetGame()">Сбросить игру заново</button>
      </div>
    </div>
  `;
}

function setWallpaper(wp) {
  state.wallpaper = wp;
  saveState();
  updateHomeUI();
  renderApp();
}

function resetGame() {
  if (!confirm('Точно сбросить весь прогресс Олега?')) return;
  localStorage.removeItem('olegos_save_v1');
  state = JSON.parse(JSON.stringify(DEFAULT_STATE));
  activeOrder = null;
  goHome();
}

// ==================== ИГРОВОЙ ЦИКЛ (ВРЕМЯ И СОБЫТИЯ) ====================

setInterval(() => {
  state.minute += 15;
  if (state.minute >= 60) {
    state.minute = 0;
    state.hour += 1;
  }
  if (state.hour >= 24) {
    state.hour = 8;
    state.day += 1;
    onNewDay();
  }

  // Случайные события
  if (Math.random() < 0.06 && getTotalDebt() > 0) {
    triggerIncomingCall();
  } else if (Math.random() < 0.05) {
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
    showPush('🏦', `День ${state.day}: начислены проценты`, `По кредитам накапало +${fmt(addedInterest)}`, 'bank');
  } else {
    showPush('☀️', `Наступил День ${state.day}`, 'Долгов нет — можно копить на топовые флагманы!', 'goofish');
  }
}

function triggerRandomMessage() {
  const debt = getTotalDebt();
  if (debt > 0 && state.day >= state.collectorBlockedUntilDay && Math.random() < 0.5) {
    const phrases = [
      'Олег, мы видим, что ты в сети! Где деньги?!',
      'Проценты капают, а ты всё вайбкодишь! Заходи в ОлегБанк!',
      'Последнее предупреждение перед выездом бригады!'
    ];
    const txt = phrases[Math.floor(Math.random() * phrases.length)];
    state.chats.collector.msgs.push({ from: 'in', text: txt });
    state.chats.collector.unread += 1;
    showPush('🤬', 'Коллектор Игорь', txt, 'messenger');
  } else {
    const txt = 'Олежка, не забывай отдыхать и кушать! Как там работа?';
    state.chats.mama.msgs.push({ from: 'in', text: txt });
    state.chats.mama.unread += 1;
    showPush('👩', 'Мама ❤️', txt, 'messenger');
  }
  if (currentApp === 'messenger') renderApp();
}

// Старт
updateHomeUI();
