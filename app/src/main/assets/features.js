// ==================== НОВЫЕ МОДУЛИ ОЛЕГOS 3D v7.0 ====================
// Smart TV, ОлегСтанция, Анбоксинг, Мастерская пайки, OlegStore, Тюнинг авто, Гардероб, Холодильник, Быстрый проезд

// ==================== 1. SMART TV + ГЕЙМПАД (OLEGSTATION 5) ====================

const TvConsole = (() => {
  let rafId = null;
  let active = false;
  let moveDir = 0;
  let score = 0;
  let shipX = 210;
  let bullets = [];
  let enemies = [];
  let spawnTimer = 0;
  let lastTs = 0;

  function open() {
    if (Room3D.isFightActive()) return;
    SFX.click();
    active = true;
    moveDir = 0;
    score = 0;
    shipX = 210;
    bullets = [];
    enemies = [];
    spawnTimer = 0;
    lastTs = performance.now();

    document.getElementById('tv-score').textContent = '0';
    document.getElementById('tv-overlay').classList.remove('hidden');
    Room3D.setPaused(true);
    rafId = requestAnimationFrame(loop);
  }

  function close() {
    if (!active) return;
    active = false;
    if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
    document.getElementById('tv-overlay').classList.add('hidden');
    Room3D.setPaused(false);

    if (score > 0) {
      const reward = score * 350;
      const stressDrop = Math.min(25, 6 + Math.floor(score * 1.2));
      state.stress = Math.max(0, state.stress - stressDrop);
      addMoney(reward, `Smart TV Шутер (${score} очк.)`);
      SFX.win();
      showPush('🎮', 'Сеанс на OlegStation 5!', `Очки: ${score} • Стресс -${stressDrop}% • Приз: ${fmt(reward)}`, null, true);
      saveState();
      updateHomeUI();
    } else {
      SFX.click();
    }
  }

  function setDir(d) { moveDir = d; }

  function fire() {
    if (!active) return;
    bullets.push({ x: shipX, y: 178 });
    SFX.prompt();
  }

  function loop(now) {
    if (!active) return;
    rafId = requestAnimationFrame(loop);
    const dt = Math.min(0.05, (now - lastTs) / 1000);
    lastTs = now;

    const cv = document.getElementById('tv-canvas');
    if (!cv) return;
    const g = cv.getContext('2d');
    const W = cv.width, H = cv.height;

    // Движение корабля
    shipX = Math.max(22, Math.min(W - 22, shipX + moveDir * 240 * dt));

    // Спавн врагов-дронов
    spawnTimer -= dt;
    if (spawnTimer <= 0) {
      spawnTimer = 0.72;
      enemies.push({
        x: 24 + Math.random() * (W - 48),
        y: -14,
        speed: 48 + Math.random() * 42,
        gold: Math.random() < 0.22
      });
    }

    // Пули
    for (let i = bullets.length - 1; i >= 0; i--) {
      bullets[i].y -= 310 * dt;
      if (bullets[i].y < -10) bullets.splice(i, 1);
    }

    // Враги и попадания
    for (let i = enemies.length - 1; i >= 0; i--) {
      const e = enemies[i];
      e.y += e.speed * dt;
      if (e.y > H + 15) { enemies.splice(i, 1); continue; }

      let hit = false;
      for (let j = bullets.length - 1; j >= 0; j--) {
        if (Math.hypot(e.x - bullets[j].x, e.y - bullets[j].y) < 18) {
          bullets.splice(j, 1);
          hit = true;
          break;
        }
      }
      if (hit) {
        score += e.gold ? 3 : 1;
        document.getElementById('tv-score').textContent = score;
        if (e.gold) SFX.money(); else SFX.bugFix();
        enemies.splice(i, 1);
      }
    }

    // Отрисовка
    g.fillStyle = '#020617';
    g.fillRect(0, 0, W, H);

    // Звёзды космоса
    g.fillStyle = 'rgba(255,255,255,0.45)';
    for (let s = 0; s < 22; s++) {
      g.fillRect((s * 73) % W, ((s * 41 + now * 0.04) % H), 2, 2);
    }

    // Корабль Олега
    g.fillStyle = '#38bdf8';
    g.beginPath();
    g.moveTo(shipX, 174);
    g.lineTo(shipX - 16, 198);
    g.lineTo(shipX + 16, 198);
    g.closePath();
    g.fill();
    g.fillStyle = '#fbbf24';
    g.fillRect(shipX - 4, 198, 8, 6);

    // Лазеры
    g.fillStyle = '#4ade80';
    bullets.forEach(b => g.fillRect(b.x - 2, b.y - 8, 4, 12));

    // Враги
    enemies.forEach(e => {
      g.fillStyle = e.gold ? '#fbbf24' : '#ef4444';
      g.beginPath();
      g.arc(e.x, e.y, e.gold ? 11 : 10, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = '#020617';
      g.fillRect(e.x - 4, e.y - 2, 3, 3);
      g.fillRect(e.x + 2, e.y - 2, 3, 3);
    });
  }

  return { open, close, setDir, fire, isOpen: () => active };
})();

// ==================== 2. УМНАЯ КОЛОНКА «ОЛЕГСТАНЦИЯ» ====================

const SmartStation = (() => {
  const rgbPalette = [
    { hex: '#38bdf8', name: 'Неоново-синий' },
    { hex: '#a855f7', name: 'Кибер-фиолетовый' },
    { hex: '#10b981', name: 'Матрица-зелёный' },
    { hex: '#f43f5e', name: 'Клубный розовый' },
    { hex: '#f59e0b', name: 'Золотой закат' }
  ];
  let rgbIdx = 0;

  function open() {
    if (Room3D.isFightActive()) return;
    SFX.push();
    speakVoice('system', 'Слушаю тебя, Олег!');
    document.getElementById('station-reply').textContent = '«Слушаю тебя, Олег! Выбери команду умного дома:»';
    document.getElementById('station-overlay').classList.remove('hidden');
  }

  function close() {
    SFX.click();
    document.getElementById('station-overlay').classList.add('hidden');
  }

  function reply(txt) {
    const el = document.getElementById('station-reply');
    if (el) el.textContent = `«${txt}»`;
    speakVoice('system', txt);
  }

  function cmd(action) {
    if (action === 'light') {
      SFX.click();
      const on = Room3D.toggleRoomLight();
      reply(on ? 'Включаю верхний свет в комнате!' : 'Выключаю свет! Включаю ночную атмосферу.');
    } else if (action === 'rgb') {
      SFX.click();
      if (!state.decor.rgb) {
        reply('Сначала купи RGB-ленту в приложении «Декор 3D»!');
        return;
      }
      rgbIdx = (rgbIdx + 1) % rgbPalette.length;
      const pick = rgbPalette[rgbIdx];
      state.decor.rgbColor = pick.hex;
      Room3D.setRgbColor(pick.hex);
      saveState();
      reply(`Меняю подсветку на «${pick.name}»!`);
    } else if (action === 'radio') {
      SFX.click();
      const curIdx = RADIO_TRACKS.findIndex(t => t.id === state.radioTrack);
      const next = RADIO_TRACKS[(curIdx + 1) % RADIO_TRACKS.length];
      setRadioTrack(next.id);
      reply(next.id === 'off' ? 'Выключаю Lo-Fi Радио.' : `Включаю станцию: ${next.name}!`);
    } else if (action === 'window') {
      SFX.click();
      const opened = Room3D.toggleWindow();
      reply(opened ? 'Открываю окно! Свежий воздух пошёл.' : 'Закрываю окно.');
    } else if (action === 'weather') {
      const w = WEATHER_INFO[state.weather] || WEATHER_INFO.clear;
      reply(`За окном сейчас ${w.name} ${w.icon}. День ${state.day}, время ${String(state.hour).padStart(2, '0')}:${String(state.minute).padStart(2, '0')}.`);
    }
  }

  return { open, close, cmd, isOpen: () => !document.getElementById('station-overlay').classList.contains('hidden') };
})();

// ==================== 3. 3D-АНБОКСИНГ НОВОГО СМАРТФОНА ====================

const Unboxing = (() => {
  let currentPhone = null;
  let step = 0; // 0 = запечатан, 1 = снята плёнка, 2 = открыта коробка
  let onComplete = null;

  function start(phoneObj, cb) {
    currentPhone = phoneObj;
    onComplete = cb || null;
    step = 0;

    const box = document.getElementById('unbox-box');
    const phoneEl = document.getElementById('unbox-phone-3d');
    box.classList.remove('peeled', 'opened');

    document.getElementById('unbox-brand-lid').textContent = phoneObj.brand.toUpperCase();
    document.getElementById('unbox-title').textContent = phoneObj.model;
    document.getElementById('unbox-sub').textContent = 'Шаг 1/2: Нажми на коробку, чтобы снять заводскую плёнку!';
    document.getElementById('unbox-btn').textContent = '✨ Снять плёнку';

    phoneEl.style.background = phoneObj.color;
    phoneEl.innerHTML = `<div class="cam-module ${phoneObj.style}"></div>`;
    document.getElementById('unbox-overlay').classList.remove('hidden');
  }

  function tapStep() {
    if (!currentPhone) return;
    const box = document.getElementById('unbox-box');

    if (step === 0) {
      step = 1;
      SFX.click();
      box.classList.add('peeled');
      document.getElementById('unbox-sub').textContent = 'Шаг 2/2: Плёнка снята! Поднимай крышку коробки!';
      document.getElementById('unbox-btn').textContent = '📦 Открыть коробку!';
    } else if (step === 1) {
      step = 2;
      box.classList.add('opened');
      if (currentPhone.id === 'px_6') {
        playPixel6Meme();
      } else {
        SFX.win();
      }
      document.getElementById('unbox-sub').textContent = `${currentPhone.chip} • ${currentPhone.cam} • Буст +${currentPhone.bonus}%!`;
      document.getElementById('unbox-btn').textContent = '🏆 Поставить на 3D-витрину!';
    } else {
      const doneCb = onComplete;
      currentPhone = null;
      onComplete = null;
      document.getElementById('unbox-overlay').classList.add('hidden');
      SFX.click();
      if (doneCb) doneCb();
    }
  }

  function isOpen() { return !!currentPhone; }

  return { start, tapStep, isOpen };
})();

// ==================== 4. МЕНЮ БЫСТРОГО ПРОЕЗДА МЕЖДУ 3D-ЛОКАЦИЯМИ ====================

const TravelMenu = (() => {
  function open() {
    if (Room3D.isFightActive()) return;
    SFX.click();
    const car = getActiveCarObj();
    document.getElementById('travel-sub').textContent = car
      ? `На своей ${car.name} доедешь куда угодно за секунду:`
      : 'Пешком или на маршрутке (купи тачку в ОлегАвто для стиля!):';

    const curLoc = Room3D.getLocation();
    const places = [
      { id: 'apt',    label: '🏠 Квартира Олега',      cls: 'btn-green',  locked: false },
      { id: 'yard',   label: '🌳 Живой Двор',          cls: '',           locked: false },
      { id: 'garage', label: '🔧 Гараж Бати (Тюнинг)', cls: 'btn-amber',  locked: false },
      { id: 'store',  label: state.storeOwned ? '🏪 Магазин OlegStore' : '🔒 OlegStore (закрыт)', cls: 'btn-purple', locked: !state.storeOwned },
      { id: 'office', label: state.officeOwned ? '💼 Свой IT-Офис' : '🔒 IT-Офис (закрыт)',       cls: '',           locked: !state.officeOwned }
    ];

    const html = places.map(p => `
      <button class="btn btn-sm ${p.id === curLoc ? 'btn-ghost' : p.cls}" ${p.locked || p.id === curLoc ? 'disabled' : ''} onclick="TravelMenu.go('${p.id}')">
        ${p.id === curLoc ? '📍 ' : ''}${p.label}
      </button>
    `).join('') + `<button class="btn btn-sm btn-red" onclick="TravelMenu.close()">✕ Отмена</button>`;

    document.getElementById('travel-btns').innerHTML = html;
    document.getElementById('travel-overlay').classList.remove('hidden');
  }

  function close() {
    SFX.click();
    document.getElementById('travel-overlay').classList.add('hidden');
  }

  function go(loc) {
    SFX.win();
    document.getElementById('travel-overlay').classList.add('hidden');
    if (deviceMode !== 'none') closeDevices();
    Room3D.setLocation(loc);
    updateHomeUI();
  }

  return { open, close, go, isOpen: () => !document.getElementById('travel-overlay').classList.contains('hidden') };
})();

// ==================== 5. МАСТЕРСКАЯ ПАЙКИ ТЕЛЕФОНОВ ====================

let solderGame = null;

function startSolderJob(uid) {
  SFX.click();
  let job = null;
  if (uid === 'client') {
    const p = PHONES_CATALOG[Math.floor(Math.random() * PHONES_CATALOG.length)];
    job = {
      isClient: true,
      model: p.model,
      defects: ['Замена контроллера питания'],
      clientPay: 3500 + state.vibeLvl * 900
    };
  } else {
    job = (state.workshopQueue || []).find(j => j.uid === uid);
  }
  if (!job) return;

  // Генерируем порядок из 6 контактов на плате, которые нужно пропаять
  const order = [0,1,2,3,4,5,6,7].sort(() => Math.random() - 0.5).slice(0, 6);
  solderGame = {
    job,
    order,
    step: 0,
    donePads: []
  };
  renderApp();
}

function tapSolderPad(padIdx) {
  if (!solderGame) return;
  const target = solderGame.order[solderGame.step];
  if (padIdx === target) {
    SFX.bugFix();
    solderGame.donePads.push(padIdx);
    solderGame.step += 1;
    if (solderGame.step >= solderGame.order.length) {
      finishSolderJob();
      return;
    }
  } else {
    SFX.error();
    showPush('🔥', 'Ой, замкнуло!', 'Нажимай строго на подсвеченный жёлтый контакт!', null, true);
  }
  renderApp();
}

function finishSolderJob() {
  const job = solderGame.job;
  solderGame = null;
  state.energy = Math.max(0, state.energy - 6);
  SFX.win();

  if (job.isClient) {
    addMoney(job.clientPay, `Мастерская: ремонт ${job.model}`);
    showPush('🛠️', 'Клиент доволен!', `Олег спаял ${job.model} и получил +${fmt(job.clientPay)}!`, null, true);
  } else {
    // Убираем из очереди и либо отправляем в OlegStore (+25%), либо продаём сразу!
    state.workshopQueue = (state.workshopQueue || []).filter(j => j.uid !== job.uid);
    if (state.storeOwned && (state.storeStock || []).length < 12) {
      const storePrice = Math.round((job.idealResale * 1.25) / 500) * 500;
      state.storeStock.push({
        uid: 'st_' + Date.now(),
        phoneId: job.phoneId,
        model: job.model,
        sellPrice: storePrice
      });
      Room3D.syncStore(state.storeStock);
      showPush('🏪', 'Починено и в OlegStore!', `${job.model} спаян за 0 ₽ и выставлен на витрину за ${fmt(storePrice)}!`, 'store', true);
    } else {
      addMoney(job.idealResale, `Мастерская + продажа: ${job.model}`);
      state.flipsDone = (state.flipsDone || 0) + 1;
      showPush('💰', 'Идеальная пайка!', `${job.model} отремонтирован за 0 ₽ и продан за ${fmt(job.idealResale)}!`, null, true);
    }
  }
  saveState();
  updateHomeUI();
  renderApp();
}

function renderRepairApp(el) {
  if (solderGame) {
    const activePad = solderGame.order[solderGame.step];
    const padsHtml = [0,1,2,3,4,5,6,7].map(i => {
      const isDone = solderGame.donePads.includes(i);
      const isActive = i === activePad;
      const cls = isDone ? 'done' : (isActive ? 'active-pad' : '');
      const icon = isDone ? '✅' : (isActive ? '🔥' : '•');
      return `<button class="solder-pad ${cls}" onclick="tapSolderPad(${i})">${icon}</button>`;
    }).join('');

    el.innerHTML = `
      <div class="card">
        <div class="card-title">🛠️ Пайка платы: ${solderGame.job.model}</div>
        <div class="card-sub">Дефект: ${solderGame.job.defects.join(', ')} • Прогресс: <strong>${solderGame.step}/${solderGame.order.length}</strong></div>
        <div class="card-sub">Нажимай на горящую точку 🔥, чтобы пропаять контакт!</div>
        <div class="repair-board">${padsHtml}</div>
        <button class="btn btn-ghost" onclick="solderGame=null;renderApp()">Отложить паяльник</button>
      </div>
    `;
    return;
  }

  const queue = state.workshopQueue || [];
  const qHtml = queue.length === 0
    ? `<div class="card"><div class="card-sub">На столе пока нет б/у телефонов с перекупа. Купи дефектный смартфон в «Перекуп» и отправь сюда, чтобы починить его за 0 ₽!</div></div>`
    : queue.map(j => `
        <div class="card">
          <div class="card-title">📱 ${j.model}</div>
          <div class="card-sub">Поломки: <strong class="danger-text">${j.defects.join(', ')}</strong> • Продажа после пайки: <strong class="accent-text">${fmt(j.idealResale)}</strong></div>
          <div class="btn-row">
            <button class="btn btn-amber" onclick="startSolderJob('${j.uid}')">🔥 Взять паяльник (Бесплатно)</button>
          </div>
        </div>
      `).join('');

  el.innerHTML = `
    <div class="card">
      <div class="card-title">🛠️ Мастерская пайки Олега</div>
      <div class="card-sub">Чини свои б/у телефоны бесплатно или бери срочные заказы на пайку от соседей!</div>
      <div class="btn-row">
        <button class="btn btn-green" onclick="startSolderJob('client')">⚡ Взять ремонт клиента (+${fmt(3500 + state.vibeLvl * 900)})</button>
      </div>
    </div>
    <div class="card-title">📋 Телефоны в ремонте (${queue.length})</div>
    ${qHtml}
  `;
}

// ==================== 6. СВОЙ 3D-МАГАЗИН «OLEGSTORE» ====================

function renderStoreApp(el) {
  if (!state.storeOwned) {
    el.innerHTML = `
      <div class="card" style="text-align:center;padding:16px;">
        <div style="font-size:38px;margin-bottom:6px;">🏪</div>
        <div class="card-title">Открой свой 3D-салон «OlegStore»!</div>
        <div class="card-sub">Собственный магазин смартфонов с витринами и живыми покупателями! Выставляй сюда телефоны с наценкой +25%, и NPC-клиенты будут сами покупать их в зале!</div>
        <div class="btn-row" style="margin-top:12px;">
          <button class="btn btn-amber" onclick="buyOlegStore()">Открыть OlegStore за 650 000 ₽</button>
        </div>
      </div>
    `;
    return;
  }

  const stock = state.storeStock || [];
  const stockHtml = stock.length === 0
    ? `<div class="card"><div class="card-sub">Витрины пусты! Закупи оптовую партию ниже или отправь сюда починенные телефоны из Перекупа/Мастерской.</div></div>`
    : stock.map(it => `
        <div class="card" style="display:flex;justify-content:space-between;align-items:center;">
          <div>
            <div class="card-title" style="margin:0;">📱 ${it.model}</div>
            <div class="card-sub">Ждёт покупателя на 3D-витрине</div>
          </div>
          <strong class="accent-text">${fmt(it.sellPrice)}</strong>
        </div>
      `).join('');

  el.innerHTML = `
    <div class="card">
      <div class="card-title">🏪 OLEGSTORE — Твой 3D-магазин</div>
      <div class="card-sub">На витринах: <strong>${stock.length} / 12</strong> • Продано штук: <strong>${state.storeSoldCount || 0}</strong></div>
      <div class="card-sub">Выручка салона: <strong class="accent-text">${fmt(state.storeTotalSales || 0)}</strong></div>
      <div class="btn-row">
        <button class="btn btn-amber" onclick="buyWholesaleBatch()">📦 Закупить партию 3 тел. (60 000 ₽)</button>
        <button class="btn btn-green" onclick="visitOlegStore3D()">🚶 Зайти в 3D-зал</button>
      </div>
    </div>
    <div class="card-title">📱 Товары на витринах</div>
    ${stockHtml}
  `;
}

function buyOlegStore() {
  if (state.storeOwned) return;
  if (state.money < 650000) {
    SFX.error();
    showPush('🏪', 'Не хватает денег', 'Нужно 650 000 ₽ (или возьми бизнес-кредит в ОлегБанке!)', 'bank');
    return;
  }
  state.storeOwned = true;
  if (!Array.isArray(state.storeStock)) state.storeStock = [];
  addMoney(-650000, 'Открытие 3D-магазина OlegStore');
  SFX.win();
  Room3D.syncStore(state.storeStock);
  speakVoice('artur', 'Отличный салон, Олег!');
  showPush('🏪', 'OlegStore открыт!', 'Закупи телефоны и заходи в свой 3D-зал!', 'store', true);
  saveState();
  renderApp();
}

function buyWholesaleBatch() {
  if (!state.storeOwned) return;
  if ((state.storeStock || []).length >= 10) {
    SFX.error();
    showPush('🏪', 'Мало места', 'На витрине должно быть минимум 3 свободных слота.', null, true);
    return;
  }
  if (state.money < 60000) {
    SFX.error();
    showPush('🏪', 'Мало денег', 'Оптовая партия стоит 60 000 ₽!', null, true);
    return;
  }
  addMoney(-60000, 'ОлегСтор: опт 3 смартфона');
  const midPhones = PHONES_CATALOG.filter(p => p.price >= 26000 && p.price <= 75000);
  for (let i = 0; i < 3; i++) {
    const p = midPhones[Math.floor(Math.random() * midPhones.length)];
    const price = Math.round((27000 + Math.random() * 7000) / 500) * 500;
    state.storeStock.push({ uid: 'wh_' + Date.now() + '_' + i, phoneId: p.id, model: p.model, sellPrice: price });
  }
  Room3D.syncStore(state.storeStock);
  SFX.win();
  showPush('📦', 'Партия на витрине!', '3 смартфона выставлены — покупатели скоро раскупят их в плюс!', null, true);
  saveState();
  renderApp();
}

function visitOlegStore3D() {
  closeDevices();
  Room3D.setLocation('store');
  updateHomeUI();
}

function tickStoreSales() {
  if (!state.storeOwned || !Array.isArray(state.storeStock) || state.storeStock.length === 0) return;
  // ~28% шанс продажи одного телефона каждые 4 секунды
  if (Math.random() < 0.28) {
    const item = state.storeStock.shift();
    state.storeSoldCount = (state.storeSoldCount || 0) + 1;
    state.storeTotalSales = (state.storeTotalSales || 0) + item.sellPrice;
    addMoney(item.sellPrice, `OlegStore продажа: ${item.model}`);
    Room3D.syncStore(state.storeStock);
    showPush('🏪', 'Продажа в OlegStore!', `Покупатель купил ${item.model} за ${fmt(item.sellPrice)}!`, 'store', true);
    if (deviceMode !== 'none' && currentApp === 'store') renderApp();
  }
}

// ==================== 7. ТЮНИНГ АВТО В ГАРАЖЕ БАТИ ====================

const TUNING_PAINTS = ['#ef4444', '#1d4ed8', '#111827', '#f8fafc', '#eab308', '#10b981', '#9333ea', '#f97316'];
const TUNING_NEONS  = [
  { hex: null,      name: 'Выкл' },
  { hex: '#38bdf8', name: 'Голубой' },
  { hex: '#a855f7', name: 'Фиолетовый' },
  { hex: '#22c55e', name: 'Кислотный' },
  { hex: '#ef4444', name: 'Красный' }
];
const TUNING_RIMS = [
  { hex: '#e2e8f0', name: 'Хром' },
  { hex: '#111827', name: 'Чёрные' },
  { hex: '#fbbf24', name: 'Золото' }
];

function renderGarageTuningApp(el) {
  const car = getActiveCarObj();
  if (!car) {
    el.innerHTML = `
      <div class="card" style="text-align:center;padding:18px;">
        <div style="font-size:36px;margin-bottom:6px;">🔧</div>
        <div class="card-title">В гараже пока пусто!</div>
        <div class="card-sub">Сначала купи любую машину в «ОлегАвто» — и она появится прямо в 3D-гараже Бати для тюнинга!</div>
        <div class="btn-row" style="margin-top:12px;">
          <button class="btn btn-amber" onclick="openApp('cars')">Перейти в ОлегАвто</button>
        </div>
      </div>
    `;
    return;
  }

  const t = state.carTuning || { paint: null, neon: null, spoiler: false, rims: '#e2e8f0' };
  const paintSwatches = TUNING_PAINTS.map(hex =>
    `<button class="color-swatch ${(t.paint || car.color) === hex ? 'active' : ''}" style="background:${hex}" onclick="applyCarTune('paint','${hex}',12000)"></button>`
  ).join('');

  const neonBtns = TUNING_NEONS.map(n =>
    `<button class="btn btn-sm ${t.neon === n.hex ? 'btn-purple' : 'btn-ghost'}" onclick="applyCarTune('neon',${n.hex ? `'${n.hex}'` : 'null'},18000)">${n.name}</button>`
  ).join('');

  const rimBtns = TUNING_RIMS.map(r =>
    `<button class="btn btn-sm ${t.rims === r.hex ? 'btn-amber' : 'btn-ghost'}" onclick="applyCarTune('rims','${r.hex}',15000)">${r.name}</button>`
  ).join('');

  el.innerHTML = `
    <div class="card">
      <div class="card-title">🔧 Гараж Бати — Тюнинг ${car.name}</div>
      <div class="card-sub">Все изменения сразу отображаются на 3D-машине в гараже, во дворе и под окном!</div>
    </div>

    <div class="card">
      <div class="card-title">🎨 Перекраска кузова (12 000 ₽)</div>
      <div class="swatch-row">${paintSwatches}</div>
    </div>

    <div class="card">
      <div class="card-title">✨ Неон под днищем (18 000 ₽)</div>
      <div class="btn-row" style="flex-wrap:wrap">${neonBtns}</div>
    </div>

    <div class="card">
      <div class="card-title">⚙️ Литые диски (15 000 ₽)</div>
      <div class="btn-row" style="flex-wrap:wrap">${rimBtns}</div>
    </div>

    <div class="card">
      <div class="card-title">🏎️ Карбоновый спойлер (+10% к престижу авто)</div>
      <div class="btn-row">
        ${t.spoiler
          ? `<button class="btn btn-ghost" disabled>✓ Спойлер установлен</button>`
          : `<button class="btn btn-green" onclick="applyCarTune('spoiler',true,25000)">Установить спойлер (25 000 ₽)</button>`
        }
      </div>
    </div>
  `;
}

function applyCarTune(prop, val, cost) {
  if (!state.carTuning) state.carTuning = { paint: null, neon: null, spoiler: false, rims: '#e2e8f0' };
  const pay = val === null ? 0 : cost;
  if (pay > 0 && state.money < pay) {
    SFX.error();
    showPush('🔧', 'Не хватает денег', `Нужно ${fmt(pay)}`, null, true);
    return;
  }
  if (pay > 0) addMoney(-pay, `Тюнинг авто (${prop})`);
  state.carTuning[prop] = val;
  Room3D.syncCar(getActiveCarObj(), state.carTuning);
  SFX.win();
  saveState();
  renderApp();
}

// ==================== 8. ГАРДЕРОБ ОЛЕГА (ЗЕРКАЛО) ====================

const HOODIE_ITEMS = [
  { id: 'h_blue',   name: 'Синее худи (База)',    color: '#1e3a8a', price: 0,     bonus: 0 },
  { id: 'h_black',  name: 'Чёрный оверсайз',      color: '#111827', price: 8000,  bonus: 4 },
  { id: 'h_red',    name: 'Красное Supreme-худи', color: '#b91c1c', price: 18000, bonus: 8 },
  { id: 'h_purple', name: 'Кибер-фиолетовое',     color: '#6b21a8', price: 32000, bonus: 12 },
  { id: 'h_gold',   name: 'Золотая куртка Сити',  color: '#d97706', price: 75000, bonus: 22 }
];

const WATCH_ITEMS = [
  { id: 'w_blue',  name: 'Mi Band (Голубой)',   color: '#38bdf8', price: 0     },
  { id: 'w_green', name: 'Apple Watch Ultra',   color: '#22c55e', price: 15000 },
  { id: 'w_gold',  name: 'Rolex Gold Edition',  color: '#fbbf24', price: 55000 }
];

function renderWardrobeApp(el) {
  const o = state.outfit || { hoodie: '#1e3a8a', watch: '#38bdf8', owned: ['h_blue', 'w_blue'] };
  const owned = o.owned || ['h_blue', 'w_blue'];

  const hHtml = HOODIE_ITEMS.map(item => {
    const has = owned.includes(item.id);
    const active = o.hoodie === item.color;
    return `
      <div class="card" style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
        <div style="display:flex;align-items:center;gap:9px;">
          <div style="width:26px;height:26px;border-radius:8px;background:${item.color};border:2px solid rgba(255,255,255,0.3);"></div>
          <div>
            <div class="card-title" style="margin:0;">${item.name}</div>
            <div class="card-sub">Стиль: +${item.bonus}% к заказам</div>
          </div>
        </div>
        ${has
          ? `<button class="btn btn-sm ${active ? 'btn-ghost' : 'btn-green'}" onclick="equipOutfit('hoodie','${item.color}')">${active ? '✓ Надето' : 'Надеть'}</button>`
          : `<button class="btn btn-sm btn-amber" onclick="buyOutfitItem('${item.id}','hoodie','${item.color}',${item.price})">${fmt(item.price)}</button>`
        }
      </div>
    `;
  }).join('');

  const wHtml = WATCH_ITEMS.map(item => {
    const has = owned.includes(item.id);
    const active = o.watch === item.color;
    return `
      <div class="card" style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
        <div style="display:flex;align-items:center;gap:9px;">
          <div style="width:24px;height:24px;border-radius:50%;background:${item.color};box-shadow:0 0 8px ${item.color};"></div>
          <div class="card-title" style="margin:0;">⌚ ${item.name}</div>
        </div>
        ${has
          ? `<button class="btn btn-sm ${active ? 'btn-ghost' : 'btn-green'}" onclick="equipOutfit('watch','${item.color}')">${active ? '✓ Надето' : 'Надеть'}</button>`
          : `<button class="btn btn-sm btn-amber" onclick="buyOutfitItem('${item.id}','watch','${item.color}',${item.price})">${fmt(item.price)}</button>`
        }
      </div>
    `;
  }).join('');

  el.innerHTML = `
    <div class="card">
      <div class="card-title">👕 Гардероб Олега (Зеркало)</div>
      <div class="card-sub">Новое худи и часы сразу видны на 3D-руках Олега, когда он держит телефон или бьётся с коллекторами!</div>
    </div>
    <div class="card-title">🧥 Худи и куртки</div>
    ${hHtml}
    <div class="card-title">⌚ Часы на запястье</div>
    ${wHtml}
  `;
}

function buyOutfitItem(id, slot, color, price) {
  if (state.money < price) { SFX.error(); showPush('👕', 'Не хватает денег', `Нужно ${fmt(price)}`, null, true); return; }
  if (!state.outfit) state.outfit = { hoodie: '#1e3a8a', watch: '#38bdf8', owned: ['h_blue', 'w_blue'] };
  state.outfit.owned.push(id);
  state.outfit[slot] = color;
  addMoney(-price, 'Гардероб Олега');
  Room3D.syncOutfit(state.outfit);
  SFX.win();
  saveState();
  renderApp();
}

function equipOutfit(slot, color) {
  if (!state.outfit) state.outfit = { hoodie: '#1e3a8a', watch: '#38bdf8', owned: ['h_blue', 'w_blue'] };
  state.outfit[slot] = color;
  Room3D.syncOutfit(state.outfit);
  SFX.click();
  saveState();
  renderApp();
}

// ==================== 9. ХОЛОДИЛЬНИК НА КУХНЕ ====================

function renderFridgeApp(el) {
  const stock = state.fridgeCount || 0;
  el.innerHTML = `
    <div class="card" style="text-align:center;">
      <div style="font-size:36px;margin-bottom:4px;">🧊</div>
      <div class="card-title">Холодильник на кухне</div>
      <div class="card-sub">Запас домашней еды: <strong class="accent-text">${stock} порций</strong></div>
      <div class="card-sub">Сытность: <strong>${state.hunger}%</strong> • Энергия: <strong>${state.energy}%</strong></div>
      <div class="btn-row" style="margin-top:10px;">
        <button class="btn btn-green" ${stock <= 0 ? 'disabled' : ''} onclick="eatFromFridge()">🍲 Поесть домашнего (+45% 🍔, +20% ⚡)</button>
      </div>
      <div class="btn-row">
        <button class="btn btn-amber" onclick="refillFridge()">🛒 Забить холодильник (5 порций за 1 500 ₽)</button>
      </div>
    </div>
  `;
}

function eatFromFridge() {
  if ((state.fridgeCount || 0) <= 0) return;
  state.fridgeCount -= 1;
  state.hunger = Math.min(100, state.hunger + 45);
  state.energy = Math.min(100, state.energy + 20);
  state.stress = Math.max(0, state.stress - 8);
  SFX.win();
  speakVoice('system', 'Домашний супчик — класс!');
  showPush('🍲', 'Вкусно поел!', 'Сытность +45% • Энергия +20% • Стресс -8%!', null, true);
  saveState();
  updateHomeUI();
  renderApp();
}

function refillFridge() {
  if (state.money < 1500) { SFX.error(); showPush('🧊', 'Мало денег', 'Нужно 1 500 ₽', null, true); return; }
  addMoney(-1500, 'Продукты в холодильник');
  state.fridgeCount = (state.fridgeCount || 0) + 5;
  SFX.win();
  showPush('🛒', 'Холодильник полон!', 'Добавлено 5 порций домашней еды.', null, true);
  saveState();
  renderApp();
}
