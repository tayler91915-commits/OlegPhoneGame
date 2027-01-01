// ==================== ВСЕ МИНИ-ИГРЫ ОЛЕГА (ОлегТвич, Перекуп, Змейка, 2048, Хакер, Баг-Хантер) ====================

// ==================== 1. ОЛЕГТВИЧ (СТРИМЫ) ====================

let streamState = null;
let streamTimer = null;

const STREAM_VIEWER_MSGS = [
  ['Димон_228', 'Олег, покажи свою 3D-полку с телефонами!!'],
  ['Катя_Pro', 'Вайбкодинг в прямом эфире — легенда 🔥'],
  ['Аноним', 'Когда переезд в Москва-Сити?'],
  ['ПиксельФан', 'Купи Пиксель 6, брат!!'],
  ['ШкольникJS', 'А на чём ты пишешь? На ИИ? 😂'],
  ['КоллекторИгорь', 'Я СМОТРЮ ТВОЙ СТРИМ, ОЛЕГ! ГДЕ ДОЛГ?!'],
  ['Влад_Геймер', 'Топовый сетап, микрофон чётко звучит!'],
  ['Мама_Олега', 'Олежка, надень кофту и поешь суп ❤️'],
  ['ПерекупПро', 'Почём Айфон в твоём OlegStore?']
];

const STREAM_TROLL_MSGS = [
  ['Хейтер_99', 'Отписка!! Код не работает, фууу 👎'],
  ['СпамБот', 'ПРОДАМ ГАРАЖ НЕДОРОГО СРОЧНО!!!'],
  ['Тролль_007', 'Ахахах у Олега ноут щас взлетит 😂']
];

function startStream() {
  if (state.energy < 12) {
    SFX.error();
    showPush('😴', 'Олег устал', 'Мало энергии! Поспи на диване или возьми еду в холодильнике.', 'food', true);
    return;
  }
  SFX.win();
  const micLvl = state.pcParts ? state.pcParts.mic : 0;
  const monLvl = state.pcParts ? state.pcParts.monitors : 1;
  const baseViewers = 25 + micLvl * 85 + monLvl * 35 + state.ownedPhones.length * 8 + state.aptLevel * 60;

  streamState = {
    timeLeft: 32,
    viewers: baseViewers,
    hype: 55,
    earned: 0,
    hasTroll: false,
    chat: [
      { user: 'Система', text: 'Стрим запущен! Держи хайп и лови донаты 🎥', donate: false }
    ]
  };
  renderApp();

  if (streamTimer) clearInterval(streamTimer);
  streamTimer = setInterval(() => {
    if (!streamState) { clearInterval(streamTimer); return; }
    streamState.timeLeft -= 1;

    streamState.hype = Math.max(0, streamState.hype - (streamState.hasTroll ? 6 : 2));
    if (!streamState.hasTroll && Math.random() < 0.22) {
      streamState.hasTroll = true;
      const tr = STREAM_TROLL_MSGS[Math.floor(Math.random() * STREAM_TROLL_MSGS.length)];
      streamState.chat.push({ user: tr[0], text: tr[1], donate: false });
      SFX.bugAlert();
    } else if (Math.random() < 0.65) {
      const m = STREAM_VIEWER_MSGS[Math.floor(Math.random() * STREAM_VIEWER_MSGS.length)];
      streamState.chat.push({ user: m[0], text: m[1], donate: false });
    }

    const micBonus = 1 + (state.pcParts ? state.pcParts.mic * 0.6 : 0);
    const donateChance = 0.22 + (streamState.hype / 220);
    if (Math.random() < donateChance) {
      const sum = Math.round((300 + streamState.viewers * (4 + Math.random() * 6)) * micBonus);
      streamState.earned += sum;
      streamState.viewers += Math.floor(4 + Math.random() * 12);
      const donors = ['Меценат_777', 'Аноним', 'Шейх_из_Сити', 'ФанатОлега', 'Димон', 'Артур_CEO'];
      const dn = donors[Math.floor(Math.random() * donors.length)];
      streamState.chat.push({ user: dn, text: `ЗАДОНАТИЛ ${fmt(sum)} — «Красава, Олег!»`, donate: true });
      SFX.money();
    }

    if (streamState.chat.length > 16) streamState.chat = streamState.chat.slice(-14);
    if (streamState.timeLeft <= 0) {
      finishStream();
      return;
    }
    if (currentApp === 'stream') renderApp();
  }, 1000);
}

function streamAction(type) {
  if (!streamState) return;
  SFX.click();
  if (type === 'code') {
    streamState.hype = Math.min(100, streamState.hype + 14);
    streamState.viewers += 12 + (state.pcParts ? state.pcParts.pc * 10 : 0);
    streamState.chat.push({ user: '😎 Олег', text: 'Ща напишем фичу одной кнопкой с ИИ!', donate: false });
  } else if (type === 'shelf') {
    const cnt = state.ownedPhones.length;
    streamState.hype = Math.min(100, streamState.hype + 10 + Math.min(20, cnt));
    streamState.viewers += 8 + cnt * 4;
    streamState.chat.push({ user: '😎 Олег', text: `Смотрите мою 3D-полку: уже ${cnt} трубок! 📱`, donate: false });
  } else if (type === 'joke') {
    streamState.hype = Math.min(100, streamState.hype + 18);
    state.stress = Math.max(0, state.stress - 2);
    streamState.chat.push({ user: '😎 Олег', text: 'Коллектор Игорь опять в чате? Привет, бро 😂', donate: false });
  } else if (type === 'ban') {
    if (streamState.hasTroll) {
      streamState.hasTroll = false;
      streamState.hype = Math.min(100, streamState.hype + 22);
      streamState.viewers += 18;
      SFX.bugFix();
      streamState.chat.push({ user: '🛡️ Модер', text: 'Тролль отправлен в бан! Чат доволен 👏', donate: false });
    }
  }
  if (streamState.chat.length > 16) streamState.chat = streamState.chat.slice(-14);
  renderApp();
}

function finishStream() {
  if (!streamState) return;
  if (streamTimer) { clearInterval(streamTimer); streamTimer = null; }
  const total = streamState.earned;
  const peak = streamState.viewers;
  streamState = null;

  state.energy = Math.max(0, state.energy - 14);
  state.hunger = Math.max(0, state.hunger - 8);
  state.streamsDone = (state.streamsDone || 0) + 1;

  if (total > 0) addMoney(total, `Стрим ОлегТвич (${peak} зрит.)`);
  SFX.win();
  showPush('🎥', 'Стрим завершён!', `Зрителей: ${peak} • Донатов: ${fmt(total)}`, null, true);
  saveState();
  updateHomeUI();
  if (currentApp === 'stream') renderApp();
}

function renderStreamApp(el) {
  const micLvl = state.pcParts ? state.pcParts.mic : 0;
  if (!streamState) {
    const micText = micLvl === 0
      ? '⚠️ Микрофон встроенный (зрителей мало). Купи студийный микрофон в «Сборке ПК» для x2 донатов!'
      : (micLvl === 1
        ? '🎙️ Студийный микрофон на пантографе подключён! (+60% к донатам)'
        : '🎙️💡 Полный стример-набор (микрофон + кольцевая лампа)! (+120% к донатам)');

    el.innerHTML = `
      <div class="card" style="text-align:center;padding:16px;">
        <div style="font-size:34px;margin-bottom:6px;">🎥</div>
        <div class="card-title">ОлегТвич — Прямые эфиры</div>
        <div class="card-sub">${micText}</div>
        <div class="card-sub" style="margin-top:6px;">Проведено стримов: <strong>${state.streamsDone || 0}</strong> • Расход энергии: <strong>-14%</strong></div>
        <div class="btn-row" style="margin-top:12px;">
          <button class="btn btn-purple" onclick="startStream()">🔴 Запустить стрим (32 сек)</button>
        </div>
      </div>
    `;
    return;
  }

  const chatHtml = streamState.chat.map(m =>
    `<div class="stream-msg ${m.donate ? 'donate' : ''}"><b>${m.user}:</b> ${m.text}</div>`
  ).join('');

  el.innerHTML = `
    <div class="card">
      <div class="stream-stats">
        <span class="stream-pill">👁️ ${streamState.viewers}</span>
        <span class="stream-pill">🔥 Хайп ${streamState.hype}%</span>
        <span class="stream-pill">💰 ${fmt(streamState.earned)}</span>
        <span class="stream-pill">⏳ ${streamState.timeLeft}с</span>
      </div>
      <div class="stream-chat" id="stream-chat-box">${chatHtml}</div>
      <div class="btn-row">
        <button class="btn btn-sm" style="flex:1" onclick="streamAction('code')">💻 Кодить</button>
        <button class="btn btn-sm btn-amber" style="flex:1" onclick="streamAction('shelf')">📱 Полка</button>
        <button class="btn btn-sm btn-green" style="flex:1" onclick="streamAction('joke')">😂 Мем</button>
      </div>
      <div class="btn-row">
        ${streamState.hasTroll
          ? `<button class="btn btn-red" onclick="streamAction('ban')">🔨 ЗАБАНИТЬ ТРОЛЛЯ!</button>`
          : `<button class="btn btn-ghost" onclick="finishStream()">⏹ Завершить и забрать донаты</button>`
        }
      </div>
    </div>
  `;
  const box = document.getElementById('stream-chat-box');
  if (box) box.scrollTop = box.scrollHeight;
}

// ==================== 2. ПЕРЕКУПСТВО Б/У ТЕЛЕФОНОВ (+ МАСТЕРСКАЯ + OLEGSTORE) ====================

let flipLots = [];
let activeFlipIdx = -1;

const FLIP_SELLERS = ['Артём (срочно!)', 'Дядя Коля', 'Макс Перекуп', 'Лена (торг)', 'Серёга с Авито', 'Китайский склад'];

function generateFlipLots() {
  flipLots = [];
  const pool = [...PHONES_CATALOG].sort(() => Math.random() - 0.5).slice(0, 4);
  pool.forEach(p => {
    const defScreen = Math.random() < 0.42;
    const defBattery = Math.random() < 0.45;
    const defCamera = Math.random() < 0.30;
    const defectCount = (defScreen ? 1 : 0) + (defBattery ? 1 : 0) + (defCamera ? 1 : 0);

    const askFactor = 0.56 + Math.random() * 0.24;
    const askPrice = Math.round((p.price * askFactor) / 500) * 500;
    const repairCost = (defScreen ? Math.round(p.price * 0.14) : 0)
      + (defBattery ? Math.round(p.price * 0.06) : 0)
      + (defCamera ? Math.round(p.price * 0.10) : 0);
    const idealResale = Math.round((p.price * (0.86 + Math.random() * 0.1)) / 500) * 500;

    flipLots.push({
      phone: p,
      seller: FLIP_SELLERS[Math.floor(Math.random() * FLIP_SELLERS.length)],
      askPrice,
      currentPrice: askPrice,
      idealResale,
      repairCost,
      defects: { screen: defScreen, battery: defBattery, camera: defCamera },
      checked: { screen: false, battery: false, camera: false },
      defectCount,
      bargainsLeft: 2,
      bought: false,
      repaired: defectCount === 0,
      sold: false
    });
  });
}

function refreshFlipLots() {
  SFX.click();
  activeFlipIdx = -1;
  generateFlipLots();
  renderApp();
}

function openFlipLot(idx) {
  SFX.click();
  activeFlipIdx = idx;
  renderApp();
}

function checkFlipPart(part) {
  const lot = flipLots[activeFlipIdx];
  if (!lot || lot.checked[part]) return;
  lot.checked[part] = true;
  if (lot.defects[part]) SFX.bugAlert();
  else SFX.bugFix();
  renderApp();
}

function bargainFlipLot() {
  const lot = flipLots[activeFlipIdx];
  if (!lot || lot.bargainsLeft <= 0 || lot.bought) return;
  lot.bargainsLeft -= 1;

  const foundBad = (lot.checked.screen && lot.defects.screen ? 1 : 0)
    + (lot.checked.battery && lot.defects.battery ? 1 : 0)
    + (lot.checked.camera && lot.defects.camera ? 1 : 0);

  const chance = 0.45 + foundBad * 0.22;
  if (Math.random() < chance) {
    const disc = 0.09 + foundBad * 0.05;
    lot.currentPrice = Math.max(5000, Math.round((lot.currentPrice * (1 - disc)) / 500) * 500);
    SFX.win();
    showPush('💬', 'Торг удался!', `Продавец скинул цену до ${fmt(lot.currentPrice)}!`, null, true);
  } else {
    SFX.error();
    showPush('💬', 'Продавец упёрся', '«Ни рубля не скину, брат, телефон пушка!»', null, true);
  }
  renderApp();
}

function buyFlipLot() {
  const lot = flipLots[activeFlipIdx];
  if (!lot || lot.bought) return;
  if (state.money < lot.currentPrice) {
    SFX.error();
    showPush('♻️', 'Мало денег', `Нужно ${fmt(lot.currentPrice)}`, null, true);
    return;
  }
  lot.bought = true;
  lot.checked.screen = lot.checked.battery = lot.checked.camera = true;
  addMoney(-lot.currentPrice, `Перекуп (покупка): ${lot.phone.model}`);
  SFX.click();
  renderApp();
}

function repairFlipLot() {
  const lot = flipLots[activeFlipIdx];
  if (!lot || !lot.bought || lot.repaired) return;
  if (state.money < lot.repairCost) {
    SFX.error();
    showPush('🔧', 'Не хватает на сервис', `Нужно ${fmt(lot.repairCost)} — или почини бесплатно сам в Мастерской!`, null, true);
    return;
  }
  lot.repaired = true;
  addMoney(-lot.repairCost, `Сервис б/у: ${lot.phone.model}`);
  SFX.win();
  showPush('🔧', 'Как новый!', `${lot.phone.model} отремонтирован и готов к продаже!`, null, true);
  renderApp();
}

function sendFlipToWorkshop() {
  const lot = flipLots[activeFlipIdx];
  if (!lot || !lot.bought || lot.repaired || lot.sold) return;
  if (!Array.isArray(state.workshopQueue)) state.workshopQueue = [];

  const defectsText = [];
  if (lot.defects.screen) defectsText.push('Экран');
  if (lot.defects.battery) defectsText.push('АКБ');
  if (lot.defects.camera) defectsText.push('Камера');

  state.workshopQueue.push({
    uid: 'wk_' + Date.now() + '_' + Math.floor(Math.random() * 999),
    phoneId: lot.phone.id,
    model: lot.phone.model,
    costPaid: lot.currentPrice,
    idealResale: lot.idealResale,
    defects: defectsText.length > 0 ? defectsText : ['Шлейф питания']
  });

  lot.sold = true;
  activeFlipIdx = -1;
  saveState();
  SFX.win();
  showPush('🛠️', 'Отправлено в Мастерскую!', `${lot.phone.model} лежит на столе пайки — почини его бесплатно!`, 'repair', true);
  openApp('repair');
}

function sendFlipToStore() {
  const lot = flipLots[activeFlipIdx];
  if (!lot || !lot.bought || !lot.repaired || lot.sold) return;
  if (!state.storeOwned) {
    SFX.error();
    showPush('🏪', 'OlegStore закрыт', 'Сначала открой свой 3D-магазин «OlegStore»!', 'store', true);
    return;
  }
  if (!Array.isArray(state.storeStock)) state.storeStock = [];
  if (state.storeStock.length >= 12) {
    SFX.error();
    showPush('🏪', 'Витрины переполнены', 'В OlegStore максимум 12 телефонов одновременно!', 'store', true);
    return;
  }

  const retailPrice = Math.round((lot.idealResale * 1.25) / 500) * 500;
  state.storeStock.push({
    uid: 'st_' + Date.now() + '_' + Math.floor(Math.random() * 999),
    phoneId: lot.phone.id,
    model: lot.phone.model,
    sellPrice: retailPrice
  });

  lot.sold = true;
  activeFlipIdx = -1;
  saveState();
  Room3D.syncStore(state.storeStock);
  SFX.win();
  showPush('🏪', 'На витрине OlegStore!', `${lot.phone.model} выставлен за ${fmt(retailPrice)} (+25% наценка)!`, 'store', true);
  renderApp();
}

function sellFlipLot() {
  const lot = flipLots[activeFlipIdx];
  if (!lot || !lot.bought || lot.sold) return;
  const sellPrice = lot.repaired
    ? lot.idealResale
    : Math.max(4000, lot.idealResale - Math.round(lot.repairCost * 1.45));

  lot.sold = true;
  const spent = lot.currentPrice + (lot.repaired ? lot.repairCost : 0);
  const profit = sellPrice - spent;

  addMoney(sellPrice, `Перекуп (продажа): ${lot.phone.model}`);
  state.flipsDone = (state.flipsDone || 0) + 1;
  saveState();

  if (profit >= 0) {
    SFX.win();
    showPush('💰', 'Успешный перекуп!', `Продал за ${fmt(sellPrice)} (чистый плюс +${fmt(profit)})!`, null, true);
  } else {
    SFX.error();
    showPush('📉', 'Ушёл в минус', `Продал за ${fmt(sellPrice)} (убыток ${fmt(profit)}). Проверяй дефекты!`, null, true);
  }
  activeFlipIdx = -1;
  renderApp();
}

function renderFlipApp(el) {
  if (flipLots.length === 0) generateFlipLots();

  if (activeFlipIdx >= 0 && flipLots[activeFlipIdx]) {
    const lot = flipLots[activeFlipIdx];
    const p = lot.phone;

    const chip = (key, okTxt, badTxt) => {
      if (!lot.checked[key]) return `<span class="inspect-chip">❓ Не проверено</span>`;
      return lot.defects[key]
        ? `<span class="inspect-chip bad">⚠️ ${badTxt}</span>`
        : `<span class="inspect-chip ok">✅ ${okTxt}</span>`;
    };

    const currentSellEst = lot.repaired
      ? lot.idealResale
      : Math.max(4000, lot.idealResale - Math.round(lot.repairCost * 1.45));
    const storePriceEst = Math.round((lot.idealResale * 1.25) / 500) * 500;

    el.innerHTML = `
      <div class="card">
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <div>
            <div class="card-title">${p.model} (б/у)</div>
            <div class="card-sub">Продавец: ${lot.seller} • Новый стоит ${fmt(p.price)}</div>
          </div>
          <strong class="phone-price">${fmt(lot.currentPrice)}</strong>
        </div>

        <div class="inspect-row">
          ${chip('screen', 'Экран идеал', 'Выгорание/трещина')}
          ${chip('battery', 'АКБ 96%', 'АКБ ушатана 68%')}
          ${chip('camera', 'Камеры чистые', 'Пыль/скол линзы')}
        </div>

        ${!lot.bought ? `
          <div class="btn-row">
            <button class="btn btn-sm btn-ghost" style="flex:1" ${lot.checked.screen ? 'disabled' : ''} onclick="checkFlipPart('screen')">🔍 Экран</button>
            <button class="btn btn-sm btn-ghost" style="flex:1" ${lot.checked.battery ? 'disabled' : ''} onclick="checkFlipPart('battery')">🔋 АКБ</button>
            <button class="btn btn-sm btn-ghost" style="flex:1" ${lot.checked.camera ? 'disabled' : ''} onclick="checkFlipPart('camera')">📷 Камера</button>
          </div>
          <div class="btn-row">
            <button class="btn btn-amber" ${lot.bargainsLeft <= 0 ? 'disabled' : ''} onclick="bargainFlipLot()">💬 Торг (${lot.bargainsLeft})</button>
            <button class="btn btn-green" onclick="buyFlipLot()">💸 Выкупить за ${fmt(lot.currentPrice)}</button>
          </div>
        ` : `
          <div class="card-sub" style="margin-top:8px;">
            ${lot.repaired
              ? `✅ Телефон в идеале! С рук: <strong class="accent-text">${fmt(currentSellEst)}</strong> • В OlegStore: <strong class="phone-price">${fmt(storePriceEst)}</strong>`
              : `⚠️ Есть дефекты! Почини сам <strong class="accent-text">бесплатно в Мастерской пайки</strong> или заплати сервису ${fmt(lot.repairCost)}.`
            }
          </div>
          ${!lot.repaired ? `
            <div class="btn-row">
              <button class="btn btn-purple" onclick="sendFlipToWorkshop()">🛠️ Спаять самому (0 ₽)</button>
              <button class="btn btn-amber" onclick="repairFlipLot()">🔧 Сервис (${fmt(lot.repairCost)})</button>
            </div>
          ` : `
            <div class="btn-row">
              <button class="btn btn-green" onclick="sellFlipLot()">💰 Продать сразу (${fmt(currentSellEst)})</button>
              ${state.storeOwned
                ? `<button class="btn btn-amber" onclick="sendFlipToStore()">🏪 В OlegStore (${fmt(storePriceEst)})</button>`
                : ''
              }
            </div>
          `}
          ${!lot.repaired ? `<div class="btn-row"><button class="btn btn-ghost" onclick="sellFlipLot()">Слить как есть за ${fmt(currentSellEst)}</button></div>` : ''}
        `}
      </div>
    `;
    return;
  }

  const listHtml = flipLots.map((lot, idx) => `
    <div class="card">
      <div style="display:flex;justify-content:space-between;align-items:center;">
        <div>
          <div class="card-title">${lot.phone.model} ${lot.sold ? '(Закрыто)' : ''}</div>
          <div class="card-sub">${lot.seller} • Новый: ${fmt(lot.phone.price)}</div>
        </div>
        <strong class="phone-price">${fmt(lot.currentPrice)}</strong>
      </div>
      <div class="btn-row">
        ${lot.sold
          ? `<button class="btn btn-ghost" disabled>✓ Сделка закрыта</button>`
          : `<button class="btn ${lot.bought ? 'btn-green' : ''}" onclick="openFlipLot(${idx})">${lot.bought ? '🔧 Ремонт / Продажа' : '🔍 Осмотреть и поторговаться'}</button>`
        }
      </div>
    </div>
  `).join('');

  el.innerHTML = `
    <div class="card" style="display:flex;justify-content:space-between;align-items:center;">
      <div>
        <div class="card-title">♻️ Вторичка GooFish (Перекуп)</div>
        <div class="card-sub">Проверяй дефекты, паяй сам бесплатно и продавай в OlegStore! Сделок: <strong>${state.flipsDone || 0}</strong></div>
      </div>
      <button class="btn btn-sm btn-amber" onclick="refreshFlipLots()">🔄 Новые</button>
    </div>
    ${listHtml}
  `;
}

// ==================== 3. ЗМЕЙКА ====================

let snakeState = null;
let snakeTimer = null;

function startSnakeGame() {
  SFX.click();
  if (snakeTimer) clearInterval(snakeTimer);
  snakeState = {
    size: 12,
    body: [{ x: 6, y: 6 }, { x: 5, y: 6 }, { x: 4, y: 6 }],
    dir: { x: 1, y: 0 },
    nextDir: { x: 1, y: 0 },
    food: { x: 9, y: 6 },
    score: 0,
    over: false
  };
  renderApp();

  snakeTimer = setInterval(() => {
    if (!snakeState || snakeState.over) { clearInterval(snakeTimer); return; }
    snakeState.dir = snakeState.nextDir;
    const head = {
      x: snakeState.body[0].x + snakeState.dir.x,
      y: snakeState.body[0].y + snakeState.dir.y
    };

    if (
      head.x < 0 || head.x >= snakeState.size ||
      head.y < 0 || head.y >= snakeState.size ||
      snakeState.body.some(s => s.x === head.x && s.y === head.y)
    ) {
      snakeState.over = true;
      clearInterval(snakeTimer);
      snakeTimer = null;
      const reward = snakeState.score * (450 + state.vibeLvl * 150);
      state.stress = Math.max(0, state.stress - Math.min(18, 4 + snakeState.score * 2));
      if (reward > 0) addMoney(reward, `Змейка (${snakeState.score} ябл.)`);
      SFX.error();
      showPush('🐍', 'Конец игры!', `Счёт: ${snakeState.score} • Приз: ${fmt(reward)} • Стресс снижен!`, null, true);
      if (currentApp === 'snake') renderApp();
      return;
    }

    snakeState.body.unshift(head);
    if (head.x === snakeState.food.x && head.y === snakeState.food.y) {
      snakeState.score += 1;
      SFX.bugFix();
      const sEl = document.getElementById('snake-score');
      if (sEl) sEl.textContent = snakeState.score;
      snakeState.food = {
        x: Math.floor(Math.random() * snakeState.size),
        y: Math.floor(Math.random() * snakeState.size)
      };
    } else {
      snakeState.body.pop();
    }
    drawSnakeCanvas();
  }, 210);
}

function setSnakeDir(dx, dy) {
  if (!snakeState || snakeState.over) return;
  if (snakeState.dir.x === -dx && snakeState.dir.y === -dy) return;
  snakeState.nextDir = { x: dx, y: dy };
}

function drawSnakeCanvas() {
  const cv = document.getElementById('snake-canvas');
  if (!cv || !snakeState) return;
  const g = cv.getContext('2d');
  const cell = 14;
  g.fillStyle = '#020617';
  g.fillRect(0, 0, cv.width, cv.height);
  g.fillStyle = '#f59e0b';
  g.fillRect(snakeState.food.x * cell + 2, snakeState.food.y * cell + 2, cell - 4, cell - 4);
  snakeState.body.forEach((seg, idx) => {
    g.fillStyle = idx === 0 ? '#34d399' : '#10b981';
    g.fillRect(seg.x * cell + 1, seg.y * cell + 1, cell - 2, cell - 2);
  });
}

function renderSnakeApp(el) {
  if (!snakeState || snakeState.over) {
    el.innerHTML = `
      <div class="card" style="text-align:center;padding:16px;">
        <div style="font-size:34px;margin-bottom:6px;">🐍</div>
        <div class="card-title">Классическая Змейка</div>
        <div class="card-sub">${snakeState && snakeState.over ? `Прошлый счёт: <strong>${snakeState.score}</strong>! ` : ''}Отдыхай от вайбкодинга, снимай стресс и получай бонусы за каждое яблоко!</div>
        <div class="btn-row" style="margin-top:12px;">
          <button class="btn btn-green" onclick="startSnakeGame()">▶ Играть в Змейку</button>
        </div>
      </div>
    `;
    return;
  }

  el.innerHTML = `
    <div class="card">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
        <span class="card-title" style="margin:0;">🐍 Змейка • Счёт: <strong class="accent-text" id="snake-score">${snakeState.score}</strong></span>
        <button class="btn btn-sm btn-ghost" onclick="startSnakeGame()">🔄 Заново</button>
      </div>
      <div class="snake-layout">
        <canvas id="snake-canvas" class="snake-canvas" width="168" height="168"></canvas>
        <div class="dpad-grid">
          <div></div>
          <button class="dpad-btn" onclick="setSnakeDir(0,-1)">▲</button>
          <div></div>
          <button class="dpad-btn" onclick="setSnakeDir(-1,0)">◀</button>
          <button class="dpad-btn" onclick="setSnakeDir(0,1)">▼</button>
          <button class="dpad-btn" onclick="setSnakeDir(1,0)">▶</button>
        </div>
      </div>
    </div>
  `;
  drawSnakeCanvas();
}

// ==================== 4. 2048 ====================

let g2048State = null;

function start2048Game() {
  SFX.click();
  g2048State = { grid: [0,0,0,0, 0,0,0,0, 0,0,0,0, 0,0,0,0], score: 0 };
  spawn2048Tile();
  spawn2048Tile();
  renderApp();
}

function spawn2048Tile() {
  if (!g2048State) return;
  const empty = [];
  for (let i = 0; i < 16; i++) if (g2048State.grid[i] === 0) empty.push(i);
  if (empty.length === 0) return;
  g2048State.grid[empty[Math.floor(Math.random() * empty.length)]] = Math.random() < 0.85 ? 2 : 4;
}

function slideLine2048(arr) {
  let nz = arr.filter(v => v !== 0);
  let gained = 0;
  for (let i = 0; i < nz.length - 1; i++) {
    if (nz[i] === nz[i + 1]) {
      nz[i] *= 2;
      gained += nz[i];
      nz.splice(i + 1, 1);
    }
  }
  while (nz.length < 4) nz.push(0);
  return { line: nz, gained };
}

function move2048(dir) {
  if (!g2048State) return;
  const before = g2048State.grid.join(',');
  let totalGained = 0;
  for (let i = 0; i < 4; i++) {
    let line = [];
    for (let j = 0; j < 4; j++) {
      if (dir === 'left')  line.push(g2048State.grid[i * 4 + j]);
      if (dir === 'right') line.push(g2048State.grid[i * 4 + (3 - j)]);
      if (dir === 'up')    line.push(g2048State.grid[j * 4 + i]);
      if (dir === 'down')  line.push(g2048State.grid[(3 - j) * 4 + i]);
    }
    const res = slideLine2048(line);
    totalGained += res.gained;
    for (let j = 0; j < 4; j++) {
      if (dir === 'left')  g2048State.grid[i * 4 + j] = res.line[j];
      if (dir === 'right') g2048State.grid[i * 4 + (3 - j)] = res.line[j];
      if (dir === 'up')    g2048State.grid[j * 4 + i] = res.line[j];
      if (dir === 'down')  g2048State.grid[(3 - j) * 4 + i] = res.line[j];
    }
  }
  if (g2048State.grid.join(',') !== before) {
    g2048State.score += totalGained;
    if (totalGained > 0) SFX.bugFix(); else SFX.click();
    spawn2048Tile();
    renderApp();
  }
}

function cashout2048() {
  if (!g2048State) return;
  const reward = Math.floor(g2048State.score * 4);
  const sc = g2048State.score;
  g2048State = null;
  state.stress = Math.max(0, state.stress - 12);
  if (reward > 0) addMoney(reward, `2048 (${sc} очк.)`);
  SFX.win();
  showPush('🔢', 'Приз в 2048!', `Очки: ${sc} • Награда: ${fmt(reward)} • Стресс -12%`, null, true);
  renderApp();
}

function render2048App(el) {
  if (!g2048State) {
    el.innerHTML = `
      <div class="card" style="text-align:center;padding:16px;">
        <div style="font-size:34px;margin-bottom:6px;">🔢</div>
        <div class="card-title">2048 — Головоломка Олега</div>
        <div class="card-sub">Собирай числа, расслабляйся и обменивай очки на рубли!</div>
        <div class="btn-row" style="margin-top:12px;">
          <button class="btn btn-amber" onclick="start2048Game()">▶ Начать 2048</button>
        </div>
      </div>
    `;
    return;
  }

  const tilesHtml = g2048State.grid.map(v =>
    `<div class="g2048-tile ${v > 0 ? 'v' + Math.min(2048, v) : ''}">${v > 0 ? v : ''}</div>`
  ).join('');

  el.innerHTML = `
    <div class="card">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
        <span class="card-title" style="margin:0;">🔢 2048 • Очки: <strong class="accent-text">${g2048State.score}</strong></span>
        <button class="btn btn-sm btn-green" onclick="cashout2048()">💰 Забрать (${fmt(g2048State.score * 4)})</button>
      </div>
      <div class="g2048-layout">
        <div class="g2048-grid">${tilesHtml}</div>
        <div class="dpad-grid">
          <div></div>
          <button class="dpad-btn" onclick="move2048('up')">▲</button>
          <div></div>
          <button class="dpad-btn" onclick="move2048('left')">◀</button>
          <button class="dpad-btn" onclick="move2048('down')">▼</button>
          <button class="dpad-btn" onclick="move2048('right')">▶</button>
        </div>
      </div>
    </div>
  `;
}

// ==================== 5. ХАКЕР-БУТ ====================

let hackGame = null;
let hackTimer = null;

function startHackerGame() {
  SFX.click();
  const hexPool = ['A7', '4F', 'C2', '9E', '1B', 'F0', '8D', '3A', 'E5', '7C', '29', 'B4', '6E', 'D1', '5A', '0F'];
  const grid = [...hexPool].sort(() => Math.random() - 0.5);
  const seq = [...grid].sort(() => Math.random() - 0.5).slice(0, 4);
  hackGame = { grid, seq, step: 0, timeLeft: 12.0 };
  renderApp();

  if (hackTimer) clearInterval(hackTimer);
  hackTimer = setInterval(() => {
    if (!hackGame) { clearInterval(hackTimer); return; }
    hackGame.timeLeft = Math.max(0, hackGame.timeLeft - 0.1);
    const tEl = document.getElementById('hack-time');
    if (tEl) tEl.textContent = hackGame.timeLeft.toFixed(1) + 'с';
    if (hackGame.timeLeft <= 0) {
      clearInterval(hackTimer); hackTimer = null; hackGame = null;
      SFX.error();
      showPush('🔓', 'Взлом провален', 'Время вышло! Попробуй ещё раз.', null, true);
      if (currentApp === 'hacker') renderApp();
    }
  }, 100);
}

function tapHackCell(code) {
  if (!hackGame) return;
  if (code === hackGame.seq[hackGame.step]) {
    SFX.bugFix();
    hackGame.step += 1;
    if (hackGame.step >= hackGame.seq.length) {
      clearInterval(hackTimer); hackTimer = null;
      const baseReward = 6500 + state.vibeLvl * 2500 + (state.pcParts ? state.pcParts.pc * 3000 : 0);
      const reward = Math.floor(baseReward * (1 + getTotalIncomeBonusPercent() / 200));
      hackGame = null;
      SFX.win();
      addMoney(reward, 'Хакер-Бут: премия за взлом');
      showPush('🔓', 'Доступ получен!', `Баг-баунти выплата: +${fmt(reward)}`, null, true);
    }
  } else {
    SFX.error();
    hackGame.timeLeft = Math.max(0, hackGame.timeLeft - 1.5);
  }
  renderApp();
}

function renderHackerGame(el) {
  if (!hackGame) {
    el.innerHTML = `
      <div class="card" style="text-align:center;padding:16px;">
        <div style="font-size:34px;margin-bottom:6px;">🔓</div>
        <div class="card-title">Хакер-Бут (Баг-Баунти)</div>
        <div class="card-sub">Успей за 12 секунд нажать 4 секретных HEX-кода по порядку и получи премию!</div>
        <div class="btn-row" style="margin-top:12px;">
          <button class="btn btn-green" onclick="startHackerGame()">⚡ Начать взлом</button>
        </div>
      </div>
    `;
    return;
  }

  const seqHtml = hackGame.seq.map((code, i) => `<div class="hack-code-pill ${i < hackGame.step ? 'done' : ''}">${code}</div>`).join('');
  const gridHtml = hackGame.grid.map(code => `<button class="hack-cell" onclick="tapHackCell('${code}')">${code}</button>`).join('');
  el.innerHTML = `
    <div class="card">
      <div style="display:flex;justify-content:space-between;align-items:center;">
        <span class="card-title">Нажми коды по порядку:</span>
        <strong class="danger-text" id="hack-time">${hackGame.timeLeft.toFixed(1)}с</strong>
      </div>
      <div class="hack-seq-box">${seqHtml}</div>
      <div class="hack-grid">${gridHtml}</div>
    </div>
  `;
}

// ==================== 6. БАГ-ХАНТЕР (АРКАДА) ====================

let arcadeGame = null;
let arcadeTimer = null;

function startArcadeGame() {
  SFX.click();
  arcadeGame = { score: 0, timeLeft: 18, cells: Array(12).fill('') };
  spawnArcadeWave();
  renderApp();

  if (arcadeTimer) clearInterval(arcadeTimer);
  arcadeTimer = setInterval(() => {
    if (!arcadeGame) { clearInterval(arcadeTimer); return; }
    arcadeGame.timeLeft -= 1;
    spawnArcadeWave();
    if (arcadeGame.timeLeft <= 0) {
      clearInterval(arcadeTimer); arcadeTimer = null;
      const pts = arcadeGame.score;
      const reward = Math.max(0, pts * (500 + state.vibeLvl * 200));
      arcadeGame = null;
      state.stress = Math.max(0, state.stress - 12);
      if (reward > 0) addMoney(reward, `Аркада Баг-Хантер (${pts} очк.)`);
      SFX.win();
      showPush('👾', 'Раунд завершён!', `Очки: ${pts} • Награда: ${fmt(reward)} • Стресс -12%`, null, true);
    }
    if (currentApp === 'arcade') renderApp();
  }, 950);
}

function spawnArcadeWave() {
  if (!arcadeGame) return;
  const cells = Array(12).fill('');
  const count = 3 + Math.floor(Math.random() * 2);
  for (let i = 0; i < count; i++) {
    const idx = Math.floor(Math.random() * 12);
    const r = Math.random();
    cells[idx] = r < 0.55 ? '🐞' : (r < 0.8 ? '🪙' : '💣');
  }
  arcadeGame.cells = cells;
}

function tapArcadeCell(idx) {
  if (!arcadeGame) return;
  const item = arcadeGame.cells[idx];
  if (!item) return;
  arcadeGame.cells[idx] = '';
  if (item === '🐞') { arcadeGame.score += 1; SFX.bugFix(); }
  else if (item === '🪙') { arcadeGame.score += 3; SFX.money(); }
  else if (item === '💣') { arcadeGame.score = Math.max(0, arcadeGame.score - 3); SFX.error(); }
  renderApp();
}

function renderArcadeGame(el) {
  if (!arcadeGame) {
    el.innerHTML = `
      <div class="card" style="text-align:center;padding:16px;">
        <div style="font-size:34px;margin-bottom:6px;">👾</div>
        <div class="card-title">Баг-Хантер (Снятие стресса + Деньги)</div>
        <div class="card-sub">Лови 🐞 (+1) и 🪙 (+3), избегай 💣 (-3). Игра снимает 12% стресса и приносит деньги!</div>
        <div class="btn-row" style="margin-top:12px;">
          <button class="btn btn-amber" onclick="startArcadeGame()">🎮 Играть (18 сек)</button>
        </div>
      </div>
    `;
    return;
  }

  const gridHtml = arcadeGame.cells.map((item, i) => {
    const cls = item === '🐞' ? 'has-bug' : (item === '🪙' ? 'has-gold' : '');
    return `<button class="arcade-cell ${cls}" onclick="tapArcadeCell(${i})">${item}</button>`;
  }).join('');

  el.innerHTML = `
    <div class="card">
      <div style="display:flex;justify-content:space-between;align-items:center;">
        <span class="card-title">Очки: <strong class="accent-text">${arcadeGame.score}</strong></span>
        <strong class="danger-text">⏳ ${arcadeGame.timeLeft}с</strong>
      </div>
      <div class="arcade-grid">${gridHtml}</div>
    </div>
  `;
}

// ==================== ОБЩЕЕ УПРАВЛЕНИЕ МИНИ-ИГРАМИ ====================

const MiniGames = {
  stopAll() {
    if (streamTimer) { clearInterval(streamTimer); streamTimer = null; }
    streamState = null;
    if (snakeTimer) { clearInterval(snakeTimer); snakeTimer = null; }
    snakeState = null;
    if (hackTimer) { clearInterval(hackTimer); hackTimer = null; }
    hackGame = null;
    if (arcadeTimer) { clearInterval(arcadeTimer); arcadeTimer = null; }
    arcadeGame = null;
    g2048State = null;
    activeFlipIdx = -1;
  },
  handleBack() {
    if (currentApp === 'flip' && activeFlipIdx >= 0) {
      activeFlipIdx = -1;
      renderApp();
      return true;
    }
    if (streamState || (snakeState && !snakeState.over) || g2048State || hackGame || arcadeGame) {
      this.stopAll();
      renderApp();
      return true;
    }
    return false;
  }
};
