// ==================== РЕАЛИСТИЧНАЯ 3D КОМНАТА ОЛЕГА + ЖИВЫЕ КОЛЛЕКТОРЫ ====================

const Room3D = (() => {
  let scene, camera, renderer;
  let shelfPhonesGroup = null;
  let pcFans = [];
  let windowSkyMat = null;
  let windowCityCanvas = null;
  let windowCityCtx = null;
  let windowCityTex = null;
  let sunLight = null;
  let ceilingLight = null;
  let clockHourHand = null;
  let clockMinHand = null;
  let initialized = false;
  let paused = false;

  // 3D руки Олега (прикреплены к камере)
  let fistsGroup = null;
  let leftFist = null;
  let rightFist = null;
  let punchAnim = 0;
  let punchHand = 1;
  let shakeTimer = 0;

  // 3D искры ударов
  let sparks = [];

  // Игрок
  const player = {
    x: 0.25,
    y: 1.56,
    z: 0.95,
    yaw: 0.15,
    pitch: -0.04,
    bob: 0
  };

  // Коллизии мебели
  const colliders = [
    { x1: -2.45, x2: 0.65, z1: -3.6,  z2: -2.05 }, // Стол и кресло
    { x1: 2.65,  x2: 3.6,  z1: -1.85, z2: 1.45  }, // 3D витрина с телефонами
    { x1: -3.6,  x2: -2.1, z1: -0.9,  z2: 2.0   }, // Диван
    { x1: -1.85, x2: -0.9, z1: 0.1,   z2: 1.05  }, // Круглый столик
    { x1: -3.6,  x2: -2.2, z1: 2.2,   z2: 3.6   }, // Шкаф
    { x1: 2.45,  x2: 3.6,  z1: 2.35,  z2: 3.6   }  // Торшер и растение
  ];

  const stations = [
    { id: 'pc',    x: -0.9, z: -2.35, r: 1.95, label: '💻 Сесть за ПК (ВайбКод)' },
    { id: 'shelf', x: 2.7,  z: -0.2,  r: 2.25, label: '📱 Витрина с телефонами' },
    { id: 'sofa',  x: -2.15, z: 0.55, r: 1.85, label: '🛋️ Отдохнуть на диване (-20% стресса)' },
    { id: 'door',  x: 0.35, z: 3.15,  r: 1.65, label: '🚪 Дверь' }
  ];

  let activeStation = null;

  // Управление
  const joy = { id: null, dx: 0, dy: 0, cx: 0, cy: 0, maxR: 36 };
  const look = { id: null, lastX: 0, lastY: 0, mouseDown: false };

  // Кэш геометрий и табличек для 3D смартфонов
  let phoneCache = null;
  const labelTexCache = {};

  // Состояние 3D-драки
  let fight = null;

  // ==================== ХЕЛПЕРЫ ГЕОМЕТРИИ И PBR-ТЕКСТУР ====================

  function makeRoundedShape(w, h, r) {
    const s = new THREE.Shape();
    const x = -w / 2, y = -h / 2;
    const rad = Math.min(r, w / 2, h / 2);
    s.moveTo(x + rad, y);
    s.lineTo(x + w - rad, y);
    s.quadraticCurveTo(x + w, y, x + w, y + rad);
    s.lineTo(x + w, y + h - rad);
    s.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
    s.lineTo(x + rad, y + h);
    s.quadraticCurveTo(x, y + h, x, y + h - rad);
    s.lineTo(x, y + rad);
    s.quadraticCurveTo(x, y, x + rad, y);
    return s;
  }

  function makeRoundedBoxGeo(w, h, d, r, bevel = 0.012) {
    const innerD = Math.max(0.002, d - bevel * 2);
    const geo = new THREE.ExtrudeGeometry(makeRoundedShape(w, h, r), {
      depth: innerD,
      bevelEnabled: bevel > 0,
      bevelThickness: bevel,
      bevelSize: bevel,
      bevelSegments: 3,
      curveSegments: 8
    });
    geo.center();
    return geo;
  }

  function createEnvMap() {
    try {
      const c = document.createElement('canvas');
      c.width = 256; c.height = 128;
      const g = c.getContext('2d');
      const grad = g.createLinearGradient(0, 0, 0, 128);
      grad.addColorStop(0, '#334155');
      grad.addColorStop(0.45, '#1e293b');
      grad.addColorStop(0.55, '#3b2b20');
      grad.addColorStop(1, '#0f172a');
      g.fillStyle = grad;
      g.fillRect(0, 0, 256, 128);
      g.fillStyle = '#fff7ed';
      g.fillRect(108, 6, 40, 14);
      g.fillStyle = '#7dd3fc';
      g.fillRect(28, 36, 44, 34);
      g.fillStyle = '#38bdf8';
      g.fillRect(184, 24, 52, 10);
      g.fillStyle = '#fbbf24';
      g.fillRect(200, 62, 18, 22);

      const tex = new THREE.CanvasTexture(c);
      tex.mapping = THREE.EquirectangularReflectionMapping;
      tex.encoding = THREE.sRGBEncoding;
      const pmrem = new THREE.PMREMGenerator(renderer);
      const env = pmrem.fromEquirectangular(tex).texture;
      tex.dispose();
      pmrem.dispose();
      return env;
    } catch (e) {
      return null;
    }
  }

  function makeParquetTextures() {
    const c = document.createElement('canvas');
    const b = document.createElement('canvas');
    c.width = b.width = 512;
    c.height = b.height = 512;
    const g = c.getContext('2d');
    const bg = b.getContext('2d');

    g.fillStyle = '#5a3d28';
    g.fillRect(0, 0, 512, 512);
    bg.fillStyle = '#808080';
    bg.fillRect(0, 0, 512, 512);

    const rows = 8;
    const plankH = 512 / rows;
    const tones = ['#6e4b32', '#62412b', '#775338', '#583a25', '#6b472e'];

    for (let r = 0; r < rows; r++) {
      const y = r * plankH;
      const offset = (r % 2) * 140 + (r * 37) % 90;
      for (let seg = -1; seg <= 2; seg++) {
        const x = seg * 256 + offset;
        g.fillStyle = tones[(r * 3 + seg + 5) % tones.length];
        g.fillRect(x, y + 1, 254, plankH - 2);

        for (let f = 0; f < 16; f++) {
          const fy = y + 3 + (f / 16) * (plankH - 6);
          g.fillStyle = f % 2 === 0 ? 'rgba(35,18,8,0.12)' : 'rgba(255,215,175,0.06)';
          g.fillRect(x, fy, 254, 1.5);
          bg.fillStyle = f % 2 === 0 ? '#747474' : '#8b8b8b';
          bg.fillRect(x, fy, 254, 1.5);
        }

        g.fillStyle = '#2a180d';
        g.fillRect(x, y, 256, 2);
        g.fillRect(x, y, 2, plankH);
        bg.fillStyle = '#202020';
        bg.fillRect(x, y, 256, 2);
        bg.fillRect(x, y, 2, plankH);
      }
    }

    const map = new THREE.CanvasTexture(c);
    map.wrapS = map.wrapT = THREE.RepeatWrapping;
    map.repeat.set(4.5, 4.5);
    map.encoding = THREE.sRGBEncoding;

    const bump = new THREE.CanvasTexture(b);
    bump.wrapS = bump.wrapT = THREE.RepeatWrapping;
    bump.repeat.set(4.5, 4.5);

    return { map, bump };
  }

  function makePlasterTextures() {
    const c = document.createElement('canvas');
    const b = document.createElement('canvas');
    c.width = b.width = 256;
    c.height = b.height = 256;
    const g = c.getContext('2d');
    const bg = b.getContext('2d');

    g.fillStyle = '#263044';
    g.fillRect(0, 0, 256, 256);
    bg.fillStyle = '#808080';
    bg.fillRect(0, 0, 256, 256);

    for (let i = 0; i < 3200; i++) {
      const x = Math.random() * 256;
      const y = Math.random() * 256;
      const sz = 1 + Math.random() * 2.5;
      g.fillStyle = Math.random() > 0.5 ? 'rgba(255,255,255,0.035)' : 'rgba(0,0,0,0.05)';
      g.fillRect(x, y, sz, sz);
      const bv = Math.floor(115 + Math.random() * 26);
      bg.fillStyle = `rgb(${bv},${bv},${bv})`;
      bg.fillRect(x, y, sz, sz);
    }

    const map = new THREE.CanvasTexture(c);
    map.wrapS = map.wrapT = THREE.RepeatWrapping;
    map.repeat.set(4, 2);
    map.encoding = THREE.sRGBEncoding;

    const bump = new THREE.CanvasTexture(b);
    bump.wrapS = bump.wrapT = THREE.RepeatWrapping;
    bump.repeat.set(4, 2);

    return { map, bump };
  }

  function makeFabricTexture(baseHex, accentHex) {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 256;
    const g = c.getContext('2d');
    g.fillStyle = baseHex;
    g.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y += 4) {
      g.fillStyle = accentHex;
      g.fillRect(0, y, 256, 1);
    }
    for (let x = 0; x < 256; x += 4) {
      g.fillStyle = 'rgba(0,0,0,0.08)';
      g.fillRect(x, 0, 1, 256);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(4, 4);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function makeRugTexture() {
    const c = document.createElement('canvas');
    c.width = 512; c.height = 512;
    const g = c.getContext('2d');
    g.fillStyle = '#1e293b';
    g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 6000; i++) {
      g.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.08)';
      g.fillRect(Math.random() * 512, Math.random() * 512, 3, 2);
    }
    g.strokeStyle = '#334155';
    g.lineWidth = 18;
    g.strokeRect(20, 20, 472, 472);
    g.strokeStyle = '#38bdf8';
    g.lineWidth = 4;
    g.strokeRect(46, 46, 420, 420);
    g.strokeStyle = 'rgba(148,163,184,0.28)';
    g.lineWidth = 3;
    for (let i = 80; i <= 430; i += 70) {
      g.beginPath();
      g.moveTo(46, i); g.lineTo(466, i);
      g.stroke();
    }
    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function makeMonitorTexture() {
    const c = document.createElement('canvas');
    c.width = 1024; c.height = 440;
    const g = c.getContext('2d');
    g.fillStyle = '#090e1a';
    g.fillRect(0, 0, 1024, 440);
    g.fillStyle = '#0f172a';
    g.fillRect(0, 0, 190, 440);
    g.fillStyle = '#1e293b';
    g.fillRect(0, 0, 1024, 38);
    ['#ef4444', '#f59e0b', '#22c55e'].forEach((col, i) => {
      g.fillStyle = col;
      g.beginPath();
      g.arc(22 + i * 20, 19, 6, 0, Math.PI * 2);
      g.fill();
    });
    g.fillStyle = '#cbd5e1';
    g.font = 'bold 17px monospace';
    g.fillText('OlegOS Studio — VibeCode IDE v4.5 (RTX 5090)', 105, 24);

    g.font = '14px monospace';
    ['EXPLORER', '  src/', '   > vibecode.ts', '   > anti_collector.js', '   > goofish_bot.py', '   > beijing_1600.sh', '  package.json'].forEach((f, i) => {
      g.fillStyle = i === 2 ? '#38bdf8' : '#94a3b8';
      g.fillText(f, 14, 72 + i * 28);
    });

    const codeLines = [
      ['#7dd3fc', 'import { AI, Money } from "@oleg/vibecode";'],
      ['#94a3b8', '// Автоматическое закрытие кредитов'],
      ['#c084fc', 'async function earnForFlagships() {'],
      ['#4ade80', '  const project = await AI.generate("кнопка бабло");'],
      ['#fbbf24', '  if (project.hasHallucination) await AI.fixAll();'],
      ['#4ade80', '  return Money.transfer("OlegBank", 165000);'],
      ['#c084fc', '}'],
      ['#38bdf8', 'deployToProd({ fridayNight: true, tests: false });']
    ];
    g.font = '18px monospace';
    codeLines.forEach(([col, txt], i) => {
      g.fillStyle = '#475569';
      g.fillText(String(i + 1).padStart(2, ' '), 212, 82 + i * 32);
      g.fillStyle = col;
      g.fillText(txt, 250, 82 + i * 32);
    });

    g.fillStyle = '#020617';
    g.fillRect(190, 345, 834, 95);
    g.fillStyle = '#334155';
    g.fillRect(190, 345, 834, 2);
    g.fillStyle = '#22c55e';
    g.font = '15px monospace';
    g.fillText('$ npm run vibe --fast   [OK] Собрано за 0.4с • Готов к работе', 210, 378);
    g.fillStyle = '#38bdf8';
    g.fillText('$ status: Полка GooFish подключена • 8-bit Audio Active', 210, 408);

    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function makeCityWindowTexture() {
    windowCityCanvas = document.createElement('canvas');
    windowCityCanvas.width = 512;
    windowCityCanvas.height = 384;
    windowCityCtx = windowCityCanvas.getContext('2d');
    windowCityTex = new THREE.CanvasTexture(windowCityCanvas);
    windowCityTex.encoding = THREE.sRGBEncoding;
    drawCityWindow(10);
    return windowCityTex;
  }

  function drawCityWindow(hour) {
    if (!windowCityCtx) return;
    const g = windowCityCtx;
    const w = 512, h = 384;
    const isDay = hour >= 7 && hour < 17;
    const isSunset = hour >= 17 && hour < 21;

    const grad = g.createLinearGradient(0, 0, 0, h);
    if (isDay) {
      grad.addColorStop(0, '#0284c7');
      grad.addColorStop(0.65, '#7dd3fc');
      grad.addColorStop(1, '#bae6fd');
    } else if (isSunset) {
      grad.addColorStop(0, '#312e81');
      grad.addColorStop(0.5, '#c2410c');
      grad.addColorStop(1, '#fbbf24');
    } else {
      grad.addColorStop(0, '#020617');
      grad.addColorStop(0.7, '#0f172a');
      grad.addColorStop(1, '#1e293b');
    }
    g.fillStyle = grad;
    g.fillRect(0, 0, w, h);

    if (isDay) {
      g.fillStyle = 'rgba(255,255,255,0.82)';
      g.beginPath(); g.arc(110, 82, 28, 0, Math.PI * 2); g.arc(142, 82, 34, 0, Math.PI * 2); g.arc(174, 86, 24, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.arc(360, 105, 24, 0, Math.PI * 2); g.arc(390, 102, 30, 0, Math.PI * 2); g.fill();
    } else if (isSunset) {
      g.fillStyle = '#fde047';
      g.beginPath(); g.arc(260, 210, 42, 0, Math.PI * 2); g.fill();
    } else {
      g.fillStyle = '#f8fafc';
      g.beginPath(); g.arc(385, 76, 24, 0, Math.PI * 2); g.fill();
      for (let i = 0; i < 45; i++) {
        g.fillStyle = 'rgba(255,255,255,0.75)';
        g.fillRect((i * 73) % 500, (i * 41) % 180, 2, 2);
      }
    }

    const buildings = [
      [10, 165, 85], [105, 130, 95], [210, 185, 80], [300, 120, 100], [410, 155, 92]
    ];
    buildings.forEach(([bx, by, bw], idx) => {
      g.fillStyle = isDay ? '#334155' : (isSunset ? '#1e1b4b' : '#090d16');
      g.fillRect(bx, by, bw, h - by);
      for (let wy = by + 14; wy < h - 14; wy += 22) {
        for (let wx = bx + 10; wx < bx + bw - 14; wx += 18) {
          const lit = ((wx * 7 + wy * 13 + idx) % 5) !== 0;
          if (isDay) g.fillStyle = 'rgba(186,230,253,0.35)';
          else g.fillStyle = lit ? 'rgba(253,224,71,0.82)' : 'rgba(30,41,59,0.5)';
          g.fillRect(wx, wy, 10, 12);
        }
      }
    });

    windowCityTex.needsUpdate = true;
  }

  function makePosterTexture(bg, accent, line1, line2) {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 320;
    const g = c.getContext('2d');
    const grad = g.createLinearGradient(0, 0, 256, 320);
    grad.addColorStop(0, bg);
    grad.addColorStop(1, '#020617');
    g.fillStyle = grad;
    g.fillRect(0, 0, 256, 320);
    g.strokeStyle = accent;
    g.lineWidth = 6;
    g.strokeRect(16, 16, 224, 288);
    g.fillStyle = '#ffffff';
    g.font = 'bold 30px sans-serif';
    g.textAlign = 'center';
    g.fillText(line1, 128, 140);
    g.fillStyle = accent;
    g.font = 'bold 26px sans-serif';
    g.fillText(line2, 128, 188);
    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function makeSignTexture(text) {
    const c = document.createElement('canvas');
    c.width = 512; c.height = 72;
    const g = c.getContext('2d');
    g.fillStyle = '#090e1a';
    g.fillRect(0, 0, 512, 72);
    g.strokeStyle = '#38bdf8';
    g.lineWidth = 4;
    g.strokeRect(4, 4, 504, 64);
    g.fillStyle = '#7dd3fc';
    g.font = 'bold 27px sans-serif';
    g.textAlign = 'center';
    g.fillText(text, 256, 46);
    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function makePhoneLabelTex(modelName, isFlashed) {
    const key = modelName + (isFlashed ? '_f' : '');
    if (labelTexCache[key]) return labelTexCache[key];

    const c = document.createElement('canvas');
    c.width = 256; c.height = 64;
    const g = c.getContext('2d');
    g.fillStyle = isFlashed ? '#082f49' : '#0f172a';
    g.fillRect(0, 0, 256, 64);
    g.strokeStyle = isFlashed ? '#38bdf8' : 'rgba(255,255,255,0.35)';
    g.lineWidth = 4;
    g.strokeRect(2, 2, 252, 60);

    let shortName = modelName
      .replace('Samsung ', '')
      .replace('Google ', '')
      .replace('OnePlus ', '1+ ')
      .replace('Huawei ', '');
    if (shortName.length > 16) shortName = shortName.slice(0, 15) + '…';

    g.fillStyle = isFlashed ? '#7dd3fc' : '#f8fafc';
    g.font = 'bold 22px sans-serif';
    g.textAlign = 'center';
    g.fillText(shortName, 128, 40);

    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    labelTexCache[key] = tex;
    return tex;
  }

  // Индивидуальные лица для каждого из 4 коллекторов
  function makeCollectorFaceTexture(archetype) {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 256;
    const g = c.getContext('2d');

    const skinLight = archetype === 'arsen' ? '#e5b287' : '#f2c59d';
    const skinDark  = archetype === 'arsen' ? '#b87d50' : '#c98e62';
    const skin = g.createRadialGradient(128, 118, 20, 128, 128, 145);
    skin.addColorStop(0, skinLight);
    skin.addColorStop(1, skinDark);
    g.fillStyle = skin;
    g.fillRect(0, 0, 256, 256);

    // Борода / щетина
    if (archetype === 'vovan' || archetype === 'slavik') {
      g.fillStyle = archetype === 'vovan' ? '#1c1917' : '#29201a';
      g.beginPath();
      g.ellipse(128, 208, 84, 58, 0, 0, Math.PI * 2);
      g.fill();
      // Усы
      g.fillRect(72, 162, 112, 18);
    } else if (archetype === 'arsen') {
      // Аккуратная бородка и усы
      g.fillStyle = '#18181b';
      g.beginPath();
      g.ellipse(128, 204, 52, 34, 0, 0, Math.PI * 2);
      g.fill();
      g.fillRect(88, 164, 80, 10);
    } else {
      // Лёгкая щетина Игоря
      g.fillStyle = 'rgba(28,22,18,0.24)';
      g.beginPath();
      g.ellipse(128, 202, 74, 48, 0, 0, Math.PI * 2);
      g.fill();
    }

    // Шрамы у Славика и Вована
    if (archetype === 'slavik') {
      g.strokeStyle = '#991b1b';
      g.lineWidth = 4;
      g.beginPath();
      g.moveTo(64, 48); g.lineTo(86, 122);
      g.stroke();
    } else if (archetype === 'vovan') {
      g.strokeStyle = '#7f1d1d';
      g.lineWidth = 4;
      g.beginPath();
      g.moveTo(174, 62); g.lineTo(156, 134);
      g.stroke();
    }

    // Глаза (живые глаза у Славика и Вована, стильные очки у Игоря и Арсена)
    if (archetype === 'slavik' || archetype === 'vovan') {
      // Белки глаз
      g.fillStyle = '#f8fafc';
      g.beginPath(); g.ellipse(84, 106, 22, 12, 0.1, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.ellipse(172, 106, 22, 12, -0.1, 0, Math.PI * 2); g.fill();
      // Зрачки
      g.fillStyle = archetype === 'vovan' ? '#1e3a8a' : '#291c14';
      g.beginPath(); g.arc(88, 106, 8, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.arc(168, 106, 8, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#09090b';
      g.beginPath(); g.arc(88, 106, 4, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.arc(168, 106, 4, 0, Math.PI * 2); g.fill();
      // Блик в глазах
      g.fillStyle = '#ffffff';
      g.beginPath(); g.arc(91, 103, 2.2, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.arc(171, 103, 2.2, 0, Math.PI * 2); g.fill();
      // Мешки под глазами
      g.strokeStyle = 'rgba(90,45,25,0.35)';
      g.lineWidth = 3;
      g.beginPath(); g.arc(84, 114, 18, 0.2, Math.PI - 0.2); g.stroke();
      g.beginPath(); g.arc(172, 114, 18, 0.2, Math.PI - 0.2); g.stroke();
    } else {
      // Очки
      const glassColor = archetype === 'arsen' ? '#1e1b4b' : '#090d16';
      g.fillStyle = glassColor;
      if (g.roundRect) {
        g.beginPath(); g.roundRect(38, 86, 76, 42, 12); g.fill();
        g.beginPath(); g.roundRect(142, 86, 76, 42, 12); g.fill();
      } else {
        g.fillRect(38, 86, 76, 42);
        g.fillRect(142, 86, 76, 42);
      }
      g.fillStyle = archetype === 'arsen' ? '#fbbf24' : '#334155';
      g.fillRect(112, 98, 32, 8);
      // Блики на линзах
      g.fillStyle = 'rgba(255,255,255,0.28)';
      g.fillRect(46, 92, 28, 7);
      g.fillRect(150, 92, 28, 7);
    }

    // Суровые брови
    g.strokeStyle = '#1c1917';
    g.lineWidth = 11;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(42, 70); g.lineTo(114, 88);
    g.moveTo(214, 70); g.lineTo(142, 88);
    g.stroke();

    // Нос (тень)
    g.strokeStyle = 'rgba(90,50,30,0.48)';
    g.lineWidth = 5;
    g.beginPath();
    g.moveTo(128, 122); g.lineTo(120, 150); g.lineTo(138, 150);
    g.stroke();

    // Сердитый оскал
    g.fillStyle = '#5c1111';
    g.fillRect(88, 178, 80, 22);
    g.fillStyle = '#f8fafc';
    g.fillRect(94, 181, 68, 8);
    if (archetype === 'vovan') {
      // Золотой зуб у Бригадира Вована
      g.fillStyle = '#fbbf24';
      g.fillRect(136, 181, 12, 8);
    }

    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function makeClockFaceTexture() {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 256;
    const g = c.getContext('2d');
    g.fillStyle = '#f8fafc';
    g.beginPath(); g.arc(128, 128, 122, 0, Math.PI * 2); g.fill();
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      g.strokeStyle = i % 3 === 0 ? '#0f172a' : '#64748b';
      g.lineWidth = i % 3 === 0 ? 6 : 3;
      g.beginPath();
      g.moveTo(128 + Math.cos(a) * 94, 128 + Math.sin(a) * 94);
      g.lineTo(128 + Math.cos(a) * 112, 128 + Math.sin(a) * 112);
      g.stroke();
    }
    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  // ==================== 3D РУКИ ОЛЕГА И ПРОРАБОТАННЫЕ КОЛЛЕКТОРЫ ====================

  function buildFists() {
    fistsGroup = new THREE.Group();
    const skinMat = new THREE.MeshStandardMaterial({ color: 0xebb98f, roughness: 0.55 });
    const sleeveMat = new THREE.MeshStandardMaterial({ color: 0x1e3a8a, roughness: 0.8 });
    const watchBandMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.4, metalness: 0.4 });
    const watchFaceMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0ea5e9, emissiveIntensity: 0.6, roughness: 0.2 });

    function makeArm(side) {
      const g = new THREE.Group();
      const palm = new THREE.Mesh(makeRoundedBoxGeo(0.095, 0.088, 0.095, 0.032, 0.014), skinMat);
      g.add(palm);

      for (let i = 0; i < 4; i++) {
        const kn = new THREE.Mesh(new THREE.SphereGeometry(0.017, 10, 8), skinMat);
        kn.position.set(-0.034 + i * 0.023, 0.015, -0.044);
        g.add(kn);
      }
      const thumb = new THREE.Mesh(new THREE.CapsuleGeometry(0.016, 0.036, 6, 10), skinMat);
      thumb.rotation.z = side * 1.1;
      thumb.position.set(-side * 0.046, -0.01, -0.015);
      g.add(thumb);

      const wrist = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.04, 0.08, 12), skinMat);
      wrist.rotation.x = Math.PI / 2;
      wrist.position.set(0, -0.008, 0.075);
      g.add(wrist);

      if (side === -1) {
        const band = new THREE.Mesh(new THREE.CylinderGeometry(0.041, 0.041, 0.028, 14), watchBandMat);
        band.rotation.x = Math.PI / 2;
        band.position.set(0, -0.006, 0.082);
        const dial = new THREE.Mesh(makeRoundedBoxGeo(0.038, 0.012, 0.042, 0.008, 0.003), watchFaceMat);
        dial.position.set(0, 0.036, 0.082);
        g.add(band, dial);
      }

      const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.056, 0.28, 14), sleeveMat);
      sleeve.rotation.x = Math.PI / 2;
      sleeve.position.set(0, -0.015, 0.23);
      g.add(sleeve);

      g.position.set(side * 0.27, -0.23, -0.44);
      return g;
    }

    leftFist = makeArm(-1);
    rightFist = makeArm(1);
    fistsGroup.add(leftFist, rightFist);
    fistsGroup.visible = false;
    camera.add(fistsGroup);
  }

  function buildCollectorMesh(cfg) {
    const archetype = cfg.archetype || 'igor';
    const jacketColor = cfg.color || 0x18181b;
    const accentColor = cfg.accentColor || 0xfbbf24;
    const bulk = archetype === 'slavik' ? 1.18 : (archetype === 'vovan' ? 1.15 : (archetype === 'arsen' ? 0.94 : 1.0));

    const group = new THREE.Group();
    const jacketMat = new THREE.MeshStandardMaterial({
      color: jacketColor,
      roughness: archetype === 'igor' ? 0.34 : 0.62,
      metalness: archetype === 'igor' ? 0.22 : 0.08
    });
    const accentMat = new THREE.MeshStandardMaterial({ color: accentColor, roughness: 0.45, metalness: 0.35 });
    const shirtMat = new THREE.MeshStandardMaterial({ color: archetype === 'vovan' ? 0x1f2937 : 0xf1f5f9, roughness: 0.85 });
    const pantsMat = new THREE.MeshStandardMaterial({ color: archetype === 'slavik' ? 0x111827 : 0x1e293b, roughness: 0.82 });
    const skinMat = new THREE.MeshStandardMaterial({ color: archetype === 'arsen' ? 0xdca57a : 0xe8b78e, roughness: 0.56 });
    const faceMat = new THREE.MeshStandardMaterial({ map: makeCollectorFaceTexture(archetype), roughness: 0.52 });
    const shoeMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.6 });
    const soleMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.7 });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.92, roughness: 0.18 });
    const tapeMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.85 });
    const hairMat = new THREE.MeshStandardMaterial({ color: 0x1c1917, roughness: 0.8 });

    // Главный корневой сустав (для наклонов, приседаний и падения при нокауте)
    const bodyRoot = new THREE.Group();
    group.add(bodyRoot);

    // Таз + ремень с пряжкой
    const hips = new THREE.Group();
    hips.position.set(0, 0.88, 0);
    bodyRoot.add(hips);

    const pelvis = new THREE.Mesh(makeRoundedBoxGeo(0.42 * bulk, 0.18, 0.25 * bulk, 0.06, 0.02), pantsMat);
    const belt = new THREE.Mesh(makeRoundedBoxGeo(0.44 * bulk, 0.055, 0.265 * bulk, 0.04, 0.008), new THREE.MeshStandardMaterial({ color: 0x09090b, roughness: 0.4 }));
    belt.position.y = 0.06;
    const buckle = new THREE.Mesh(makeRoundedBoxGeo(0.085, 0.062, 0.02, 0.01, 0.004), goldMat);
    buckle.position.set(0, 0.06, 0.135 * bulk);
    hips.add(pelvis, belt, buckle);

    // Ноги с коленями!
    function makeLeg(side) {
      const hipPivot = new THREE.Group();
      hipPivot.position.set(side * 0.14 * bulk, -0.04, 0);

      const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.092 * bulk, 0.26, 8, 12), pantsMat);
      thigh.position.set(0, -0.2, 0);
      thigh.castShadow = true;
      hipPivot.add(thigh);

      // Белые лампасы для Славика
      if (archetype === 'slavik') {
        const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.34, 0.032), accentMat);
        stripe.position.set(side * 0.092 * bulk, -0.2, 0);
        hipPivot.add(stripe);
      }

      const kneePivot = new THREE.Group();
      kneePivot.position.set(0, -0.4, 0);
      const kneeCap = new THREE.Mesh(new THREE.SphereGeometry(0.084 * bulk, 10, 8), pantsMat);
      const shin = new THREE.Mesh(new THREE.CapsuleGeometry(0.078 * bulk, 0.26, 8, 12), pantsMat);
      shin.position.set(0, -0.19, 0);
      shin.castShadow = true;

      // Кроссовки
      const shoe = new THREE.Mesh(makeRoundedBoxGeo(0.145, 0.085, 0.27, 0.04, 0.014), shoeMat);
      shoe.position.set(0, -0.38, 0.05);
      const sole = new THREE.Mesh(makeRoundedBoxGeo(0.15, 0.026, 0.28, 0.04, 0.005), soleMat);
      sole.position.set(0, -0.43, 0.05);
      kneePivot.add(kneeCap, shin, shoe, sole);

      hipPivot.add(kneePivot);
      return { hipPivot, kneePivot };
    }

    const legL = makeLeg(-1);
    const legR = makeLeg(1);
    hips.add(legL.hipPivot, legR.hipPivot);

    // Верхняя часть тела (дышит и поворачивается при ударах)
    const torsoGroup = new THREE.Group();
    torsoGroup.position.set(0, 0.08, 0);
    hips.add(torsoGroup);

    const chest = new THREE.Mesh(makeRoundedBoxGeo(0.52 * bulk, 0.62, 0.29 * bulk, 0.11, 0.03), jacketMat);
    chest.position.set(0, 0.31, 0);
    chest.castShadow = true;

    // Футболка в вырезе + лацканы / молния
    const shirt = new THREE.Mesh(new THREE.CylinderGeometry(0.115 * bulk, 0.085 * bulk, 0.48, 12), shirtMat);
    shirt.position.set(0, 0.34, 0.085 * bulk);
    torsoGroup.add(chest, shirt);

    // Детали одежды по архетипу
    if (archetype === 'igor') {
      // Лацканы кожаной куртки + золотая цепь
      [-1, 1].forEach(s => {
        const lapel = new THREE.Mesh(makeRoundedBoxGeo(0.085, 0.34, 0.03, 0.015, 0.006), jacketMat);
        lapel.position.set(s * 0.11, 0.42, 0.145);
        lapel.rotation.z = s * 0.18;
        torsoGroup.add(lapel);
      });
      const chain = new THREE.Mesh(new THREE.TorusGeometry(0.125, 0.014, 8, 20), goldMat);
      chain.rotation.x = Math.PI / 2.5;
      chain.position.set(0, 0.51, 0.085);
      torsoGroup.add(chain);
    } else if (archetype === 'slavik') {
      // Две белые полосы на плечах олимпийки
      [-1, 1].forEach(s => {
        const st = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.025, 0.05), accentMat);
        st.position.set(s * 0.2, 0.62, 0);
        torsoGroup.add(st);
      });
    } else if (archetype === 'vovan') {
      // Меховой воротник и полы длинного пальто
      const furMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.95 });
      const furCollar = new THREE.Mesh(new THREE.TorusGeometry(0.175 * bulk, 0.058, 10, 20), furMat);
      furCollar.rotation.x = Math.PI / 2;
      furCollar.position.set(0, 0.62, 0);
      const coatTail = new THREE.Mesh(makeRoundedBoxGeo(0.56 * bulk, 0.36, 0.31 * bulk, 0.06, 0.015), jacketMat);
      coatTail.position.set(0, -0.06, -0.01);
      const chain = new THREE.Mesh(new THREE.TorusGeometry(0.14 * bulk, 0.018, 8, 20), goldMat);
      chain.rotation.x = Math.PI / 2.5;
      chain.position.set(0, 0.51, 0.095 * bulk);
      torsoGroup.add(furCollar, coatTail, chain);
    } else if (archetype === 'arsen') {
      // Воротник бомбера + серебряная молния
      const collar = new THREE.Mesh(new THREE.TorusGeometry(0.135, 0.032, 8, 18), accentMat);
      collar.rotation.x = Math.PI / 2;
      collar.position.set(0, 0.61, 0);
      torsoGroup.add(collar);
    }

    // Шея + подвижная голова
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.072 * bulk, 0.084 * bulk, 0.14, 12), skinMat);
    neck.position.set(0, 0.67, 0);
    torsoGroup.add(neck);

    const headGroup = new THREE.Group();
    headGroup.position.set(0, 0.85, 0);
    const skull = new THREE.Mesh(new THREE.SphereGeometry(0.172, 18, 16), skinMat);
    skull.scale.set(0.92, 1.08, 0.96);
    skull.castShadow = true;

    const facePlate = new THREE.Mesh(
      new THREE.SphereGeometry(0.175, 18, 16, -Math.PI * 0.38, Math.PI * 0.76, Math.PI * 0.18, Math.PI * 0.68),
      faceMat
    );
    facePlate.scale.set(0.92, 1.08, 0.96);
    facePlate.rotation.y = Math.PI / 2;

    // Объёмный 3D нос и уши
    const nose = new THREE.Mesh(new THREE.ConeGeometry(0.026, 0.06, 8), skinMat);
    nose.rotation.x = Math.PI / 2;
    nose.position.set(0, -0.015, 0.17);
    const earL = new THREE.Mesh(new THREE.SphereGeometry(0.033, 8, 8), skinMat);
    earL.position.set(-0.158, 0, 0);
    const earR = new THREE.Mesh(new THREE.SphereGeometry(0.033, 8, 8), skinMat);
    earR.position.set(0.158, 0, 0);
    headGroup.add(skull, facePlate, nose, earL, earR);

    // Головной убор / причёска
    if (archetype === 'igor') {
      const hair = new THREE.Mesh(new THREE.SphereGeometry(0.178, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.48), hairMat);
      hair.scale.set(0.95, 1.06, 1.02);
      hair.position.set(0, 0.035, -0.015);
      headGroup.add(hair);
    } else if (archetype === 'slavik') {
      // Белая спортивная повязка на лысой голове
      const band = new THREE.Mesh(new THREE.TorusGeometry(0.162, 0.022, 8, 22), tapeMat);
      band.rotation.x = Math.PI / 2;
      band.position.set(0, 0.075, 0);
      headGroup.add(band);
    } else if (archetype === 'arsen') {
      // Кепка с козырьком
      const capTop = new THREE.Mesh(new THREE.SphereGeometry(0.18, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.5), pantsMat);
      capTop.scale.set(0.96, 1.04, 1.0);
      capTop.position.set(0, 0.035, 0);
      const visor = new THREE.Mesh(makeRoundedBoxGeo(0.24, 0.018, 0.16, 0.06, 0.004), pantsMat);
      visor.position.set(0, 0.048, 0.17);
      visor.rotation.x = 0.12;
      headGroup.add(capTop, visor);
    } else if (archetype === 'vovan') {
      // Шапка-бини с отворотом
      const beanie = new THREE.Mesh(new THREE.SphereGeometry(0.182, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.54), pantsMat);
      beanie.scale.set(0.96, 1.12, 1.0);
      beanie.position.set(0, 0.045, -0.005);
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.166, 0.028, 8, 22), pantsMat);
      rim.rotation.x = Math.PI / 2;
      rim.position.set(0, 0.06, 0);
      headGroup.add(beanie, rim);
    }
    torsoGroup.add(headGroup);

    // Руки с плечом, локтем и сжатым кулаком
    function makeArmPivot(side) {
      const shoulderPivot = new THREE.Group();
      shoulderPivot.position.set(side * 0.34 * bulk, 0.55, 0);

      const shoulderBall = new THREE.Mesh(new THREE.SphereGeometry(0.092 * bulk, 12, 10), jacketMat);
      const upper = new THREE.Mesh(new THREE.CapsuleGeometry(0.075 * bulk, 0.2, 8, 12), jacketMat);
      upper.position.set(0, -0.15, 0);
      upper.castShadow = true;
      shoulderPivot.add(shoulderBall, upper);

      const elbowPivot = new THREE.Group();
      elbowPivot.position.set(0, -0.29, 0);
      const elbowBall = new THREE.Mesh(new THREE.SphereGeometry(0.068 * bulk, 10, 8), jacketMat);
      const lower = new THREE.Mesh(new THREE.CapsuleGeometry(0.064 * bulk, 0.2, 8, 12), jacketMat);
      lower.position.set(0, -0.14, 0);
      lower.castShadow = true;

      // Кулак (у Славика в боксёрских бинтах, у Вована золотой перстень)
      const fistMat = archetype === 'slavik' ? tapeMat : skinMat;
      const fist = new THREE.Mesh(makeRoundedBoxGeo(0.105 * bulk, 0.105 * bulk, 0.105 * bulk, 0.036, 0.015), fistMat);
      fist.position.set(0, -0.29, 0.01);
      elbowPivot.add(elbowBall, lower, fist);

      if (archetype === 'vovan' && side === 1) {
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.024, 0.008, 6, 12), goldMat);
        ring.position.set(0, -0.29, 0.062 * bulk);
        elbowPivot.add(ring);
      }

      shoulderPivot.add(elbowPivot);
      return { shoulderPivot, elbowPivot };
    }

    const armL = makeArmPivot(-1);
    const armR = makeArmPivot(1);
    torsoGroup.add(armL.shoulderPivot, armR.shoulderPivot);

    // 3D индикатор замаха «!» над головой
    const warnGroup = new THREE.Group();
    warnGroup.position.set(0, 2.28, 0);
    const exMat = new THREE.MeshBasicMaterial({ color: 0xfacc15 });
    const exBar = new THREE.Mesh(new THREE.CapsuleGeometry(0.035, 0.16, 6, 8), exMat);
    exBar.position.y = 0.1;
    const exDot = new THREE.Mesh(new THREE.SphereGeometry(0.038, 8, 8), exMat);
    exDot.position.y = -0.06;
    warnGroup.add(exBar, exDot);
    warnGroup.visible = false;
    group.add(warnGroup);

    // Красное кольцо под ногами
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.46, 0.54, 28),
      new THREE.MeshBasicMaterial({ color: 0xef4444, side: THREE.DoubleSide, transparent: true, opacity: 0.75 })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(0, 0.025, 0);
    group.add(ring);

    const sc = cfg.scale || 1.0;
    bodyRoot.scale.set(sc, sc, sc);

    return {
      group,
      bodyRoot,
      hips,
      torso: torsoGroup,
      head: headGroup,
      armL,
      armR,
      legL,
      legR,
      jacketMat,
      warnGroup,
      exMat
    };
  }

  // ==================== 3D ИСКРЫ УДАРОВ ====================

  function spawnHitSparks(x, y, z, colorHex, count = 9) {
    const geo = new THREE.OctahedronGeometry(0.032, 0);
    const mat = new THREE.MeshBasicMaterial({ color: colorHex });
    for (let i = 0; i < count; i++) {
      const m = new THREE.Mesh(geo, mat);
      m.position.set(x, y, z);
      scene.add(m);
      sparks.push({
        mesh: m,
        vx: (Math.random() - 0.5) * 3.8,
        vy: 1.0 + Math.random() * 2.4,
        vz: (Math.random() - 0.5) * 3.8,
        life: 0.28 + Math.random() * 0.18
      });
    }
  }

  function updateSparks(dt) {
    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i];
      s.life -= dt;
      if (s.life <= 0) {
        scene.remove(s.mesh);
        sparks.splice(i, 1);
      } else {
        s.vy -= 8.5 * dt;
        s.mesh.position.x += s.vx * dt;
        s.mesh.position.y += s.vy * dt;
        s.mesh.position.z += s.vz * dt;
        s.mesh.rotation.x += dt * 10;
        s.mesh.rotation.y += dt * 8;
        const sc = Math.max(0.05, s.life * 2.6);
        s.mesh.scale.set(sc, sc, sc);
      }
    }
  }

  // ==================== СТРОИТЕЛЬСТВО РЕАЛИСТИЧНОЙ КОМНАТЫ ====================

  function buildRoom() {
    const parquet = makeParquetTextures();
    const plaster = makePlasterTextures();

    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(7.2, 7.2),
      new THREE.MeshStandardMaterial({
        map: parquet.map,
        bumpMap: parquet.bump,
        bumpScale: 0.015,
        roughness: 0.42,
        metalness: 0.08
      })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);

    const rug = new THREE.Mesh(
      makeRoundedBoxGeo(3.1, 0.016, 2.35, 0.12, 0.005),
      new THREE.MeshStandardMaterial({ map: makeRugTexture(), roughness: 0.94 })
    );
    rug.position.set(0.05, 0.008, 0.4);
    rug.receiveShadow = true;
    scene.add(rug);

    const wallMat = new THREE.MeshStandardMaterial({
      map: plaster.map,
      bumpMap: plaster.bump,
      bumpScale: 0.012,
      roughness: 0.88
    });
    const wallSideMat = new THREE.MeshStandardMaterial({
      map: plaster.map,
      bumpMap: plaster.bump,
      bumpScale: 0.012,
      color: 0xdbeafe,
      roughness: 0.9
    });

    const ceiling = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 7.2), new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.92 }));
    ceiling.rotation.x = Math.PI / 2;
    ceiling.position.y = 3.12;
    scene.add(ceiling);

    const wallN = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 3.12), wallMat);
    wallN.position.set(0, 1.56, -3.56);
    wallN.receiveShadow = true;
    scene.add(wallN);

    const wallS = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 3.12), wallMat);
    wallS.rotation.y = Math.PI;
    wallS.position.set(0, 1.56, 3.56);
    wallS.receiveShadow = true;
    scene.add(wallS);

    const wallW = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 3.12), wallSideMat);
    wallW.rotation.y = Math.PI / 2;
    wallW.position.set(-3.56, 1.56, 0);
    wallW.receiveShadow = true;
    scene.add(wallW);

    const wallE = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 3.12), wallSideMat);
    wallE.rotation.y = -Math.PI / 2;
    wallE.position.set(3.56, 1.56, 0);
    wallE.receiveShadow = true;
    scene.add(wallE);

    const trimMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.5 });
    [
      [7.15, 0.1, 0.04, 0, 0.05, -3.54],
      [7.15, 0.1, 0.04, 0, 0.05,  3.54],
      [0.04, 0.1, 7.15, -3.54, 0.05, 0],
      [0.04, 0.1, 7.15,  3.54, 0.05, 0]
    ].forEach(([w, h, d, x, y, z]) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), trimMat);
      m.position.set(x, y, z);
      scene.add(m);
    });

    const metalMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.8, roughness: 0.28 });
    const chromeMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.92, roughness: 0.15 });
    const lampRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.46, 0.028, 14, 48),
      new THREE.MeshStandardMaterial({ color: 0xfff7ed, emissive: 0xffedd5, emissiveIntensity: 1.5 })
    );
    lampRing.rotation.x = Math.PI / 2;
    lampRing.position.set(0, 2.86, 0);
    scene.add(lampRing);
    const canopy = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.05, 20), metalMat);
    canopy.position.set(0, 3.09, 0);
    scene.add(canopy);
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2;
      const wire = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.26, 6), chromeMat);
      wire.position.set(Math.cos(a) * 0.44, 2.98, Math.sin(a) * 0.44);
      scene.add(wire);
    }

    // РАБОЧАЯ ЗОНА: РЕЙКИ + СТОЛ + ПК
    const feltBack = new THREE.Mesh(new THREE.BoxGeometry(2.55, 2.4, 0.03), new THREE.MeshStandardMaterial({ color: 0x0b0f17, roughness: 0.95 }));
    feltBack.position.set(-0.9, 1.45, -3.53);
    scene.add(feltBack);
    const slatMat = new THREE.MeshStandardMaterial({ color: 0x7c5132, roughness: 0.55 });
    for (let sx = -2.1; sx <= 0.3; sx += 0.12) {
      const slat = new THREE.Mesh(new THREE.BoxGeometry(0.055, 2.38, 0.045), slatMat);
      slat.position.set(sx, 1.45, -3.505);
      scene.add(slat);
    }
    const deskLed = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.025, 0.025), new THREE.MeshBasicMaterial({ color: 0x38bdf8 }));
    deskLed.position.set(-0.9, 0.78, -3.48);
    scene.add(deskLed);

    const deskWoodMat = new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.38, metalness: 0.08 });
    const deskTop = new THREE.Mesh(makeRoundedBoxGeo(2.38, 0.065, 0.96, 0.06, 0.015), deskWoodMat);
    deskTop.position.set(-0.9, 0.76, -3.02);
    deskTop.castShadow = true;
    deskTop.receiveShadow = true;
    scene.add(deskTop);

    [-1.95, 0.15].forEach(lx => {
      const leg1 = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.024, 0.76, 12), metalMat);
      leg1.position.set(lx, 0.37, -3.35);
      const leg2 = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.024, 0.76, 12), metalMat);
      leg2.position.set(lx, 0.37, -2.68);
      const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.7, 10), metalMat);
      bar.rotation.x = Math.PI / 2;
      bar.position.set(lx, 0.06, -3.02);
      scene.add(leg1, leg2, bar);
    });

    const monGroup = new THREE.Group();
    monGroup.position.set(-1.12, 1.24, -3.22);
    const monFrame = new THREE.Mesh(makeRoundedBoxGeo(1.18, 0.54, 0.045, 0.03, 0.008), metalMat);
    monFrame.castShadow = true;
    const screenPlane = new THREE.Mesh(new THREE.PlaneGeometry(1.12, 0.48), new THREE.MeshBasicMaterial({ map: makeMonitorTexture() }));
    screenPlane.position.z = 0.025;
    monGroup.add(monFrame, screenPlane);
    scene.add(monGroup);

    const monStand = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.035, 0.42, 14), metalMat);
    monStand.position.set(-1.12, 0.98, -3.3);
    const monBase = new THREE.Mesh(makeRoundedBoxGeo(0.42, 0.02, 0.24, 0.05, 0.005), metalMat);
    monBase.position.set(-1.12, 0.8, -3.25);
    scene.add(monStand, monBase);

    const pcGroup = new THREE.Group();
    pcGroup.position.set(-0.02, 1.07, -3.02);
    const pcBody = new THREE.Mesh(makeRoundedBoxGeo(0.26, 0.54, 0.52, 0.02, 0.008), new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.55, roughness: 0.35 }));
    pcBody.castShadow = true;
    const pcGlass = new THREE.Mesh(
      new THREE.PlaneGeometry(0.46, 0.46),
      new THREE.MeshPhysicalMaterial({ color: 0x0ea5e9, transparent: true, opacity: 0.22, roughness: 0.08, metalness: 0.1, clearcoat: 1 })
    );
    pcGlass.rotation.y = -Math.PI / 2;
    pcGlass.position.set(-0.132, 0, 0);
    const gpu = new THREE.Mesh(makeRoundedBoxGeo(0.14, 0.055, 0.32, 0.01, 0.004), new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.7, roughness: 0.3 }));
    gpu.position.set(-0.04, -0.04, 0);
    const gpuStrip = new THREE.Mesh(new THREE.BoxGeometry(0.01, 0.012, 0.26), new THREE.MeshBasicMaterial({ color: 0x38bdf8 }));
    gpuStrip.position.set(-0.115, -0.04, 0);
    pcGroup.add(pcBody, pcGlass, gpu, gpuStrip);

    pcFans = [];
    const fanHex = [0x38bdf8, 0xa855f7, 0x34d399];
    for (let i = 0; i < 3; i++) {
      const fy = -0.15 + i * 0.155;
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.062, 0.008, 8, 22), new THREE.MeshBasicMaterial({ color: fanHex[i] }));
      ring.position.set(0, fy, 0.264);
      pcGroup.add(ring);

      const rotor = new THREE.Group();
      rotor.position.set(0, fy, 0.262);
      const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.01, 10), metalMat);
      hub.rotation.x = Math.PI / 2;
      rotor.add(hub);
      for (let b = 0; b < 5; b++) {
        const blade = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.014, 0.004), new THREE.MeshStandardMaterial({ color: fanHex[i], emissive: fanHex[i], emissiveIntensity: 0.6 }));
        const ang = (b / 5) * Math.PI * 2;
        blade.position.set(Math.cos(ang) * 0.03, Math.sin(ang) * 0.03, 0);
        blade.rotation.z = ang + 0.35;
        rotor.add(blade);
      }
      pcGroup.add(rotor);
      pcFans.push(rotor);
    }
    scene.add(pcGroup);

    const deskPad = new THREE.Mesh(makeRoundedBoxGeo(0.98, 0.008, 0.38, 0.04, 0.002), new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.9 }));
    deskPad.position.set(-1.1, 0.796, -2.8);
    const kb = new THREE.Mesh(makeRoundedBoxGeo(0.46, 0.022, 0.15, 0.018, 0.005), metalMat);
    kb.position.set(-1.2, 0.81, -2.8);
    kb.rotation.x = 0.06;
    const kbGlow = new THREE.Mesh(new THREE.BoxGeometry(0.43, 0.008, 0.12), new THREE.MeshStandardMaterial({ color: 0x1e293b, emissive: 0x3b82f6, emissiveIntensity: 0.55 }));
    kbGlow.position.set(-1.2, 0.822, -2.8);
    kbGlow.rotation.x = 0.06;
    const mouseBody = new THREE.Mesh(new THREE.SphereGeometry(0.042, 14, 10), new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.3, metalness: 0.3 }));
    mouseBody.scale.set(0.85, 0.52, 1.35);
    mouseBody.position.set(-0.78, 0.814, -2.8);
    scene.add(deskPad, kb, kbGlow, mouseBody);

    const mugGroup = new THREE.Group();
    mugGroup.position.set(-1.82, 0.84, -2.82);
    const mugBody = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.039, 0.095, 18), new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.25 }));
    const mugHandle = new THREE.Mesh(new THREE.TorusGeometry(0.026, 0.007, 8, 16, Math.PI), new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.25 }));
    mugHandle.rotation.z = -Math.PI / 2;
    mugHandle.position.set(0.04, 0, 0);
    const coffeeTop = new THREE.Mesh(new THREE.CircleGeometry(0.039, 16), new THREE.MeshStandardMaterial({ color: 0x2c1509, roughness: 0.12 }));
    coffeeTop.rotation.x = -Math.PI / 2;
    coffeeTop.position.y = 0.0485;
    mugGroup.add(mugBody, mugHandle, coffeeTop);
    scene.add(mugGroup);

    // Геймерское кресло
    const chair = new THREE.Group();
    chair.position.set(-1.12, 0, -2.22);
    chair.rotation.y = 0.18;
    const chairLeather = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.48 });
    const chairAccent = new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.52 });
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      const spoke = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.018, 0.32, 8), metalMat);
      spoke.rotation.z = Math.PI / 2;
      spoke.rotation.y = a;
      spoke.position.set(Math.cos(a) * 0.15, 0.08, Math.sin(a) * 0.15);
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.024, 10), metalMat);
      wheel.rotation.x = Math.PI / 2;
      wheel.position.set(Math.cos(a) * 0.3, 0.032, Math.sin(a) * 0.3);
      chair.add(spoke, wheel);
    }
    const gasLift = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.036, 0.36, 12), chromeMat);
    gasLift.position.y = 0.26;
    const seat = new THREE.Mesh(makeRoundedBoxGeo(0.56, 0.09, 0.54, 0.08, 0.025), chairLeather);
    seat.position.set(0, 0.46, 0);
    seat.castShadow = true;
    const backrest = new THREE.Mesh(makeRoundedBoxGeo(0.52, 0.84, 0.09, 0.1, 0.025), chairLeather);
    backrest.position.set(0, 0.88, 0.24);
    backrest.rotation.x = 0.12;
    backrest.castShadow = true;
    const backStripe = new THREE.Mesh(makeRoundedBoxGeo(0.28, 0.72, 0.03, 0.06, 0.01), chairAccent);
    backStripe.position.set(0, 0.88, 0.19);
    backStripe.rotation.x = 0.12;
    const neckPillow = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.16, 8, 12), chairAccent);
    neckPillow.rotation.z = Math.PI / 2;
    neckPillow.position.set(0, 1.16, 0.18);
    [-0.3, 0.3].forEach(ax => {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.22, 8), metalMat);
      post.position.set(ax, 0.58, 0.04);
      const pad = new THREE.Mesh(makeRoundedBoxGeo(0.07, 0.03, 0.28, 0.02, 0.008), chairLeather);
      pad.position.set(ax, 0.69, 0.02);
      chair.add(post, pad);
    });
    chair.add(gasLift, seat, backrest, backStripe, neckPillow);
    scene.add(chair);

    // ОКНО С ГОРОДОМ, ШТОРАМИ И БАТАРЕЕЙ
    const winFrameMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.4 });
    const wfTop = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.09, 0.14), winFrameMat);
    wfTop.position.set(1.65, 2.52, -3.5);
    const wfBot = new THREE.Mesh(new THREE.BoxGeometry(2.08, 0.07, 0.28), winFrameMat);
    wfBot.position.set(1.65, 0.96, -3.44);
    const wfL = new THREE.Mesh(new THREE.BoxGeometry(0.09, 1.62, 0.14), winFrameMat);
    wfL.position.set(0.72, 1.74, -3.5);
    const wfR = new THREE.Mesh(new THREE.BoxGeometry(0.09, 1.62, 0.14), winFrameMat);
    wfR.position.set(2.58, 1.74, -3.5);
    const wfMid = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.5, 0.12), winFrameMat);
    wfMid.position.set(1.65, 1.74, -3.5);
    scene.add(wfTop, wfBot, wfL, wfR, wfMid);

    windowSkyMat = new THREE.MeshBasicMaterial({ map: makeCityWindowTexture() });
    const cityPlane = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 1.5), windowSkyMat);
    cityPlane.position.set(1.65, 1.74, -3.54);
    scene.add(cityPlane);

    const curtainRod = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 2.45, 10), metalMat);
    curtainRod.rotation.z = Math.PI / 2;
    curtainRod.position.set(1.65, 2.66, -3.38);
    scene.add(curtainRod);

    const curtainMat = new THREE.MeshStandardMaterial({
      map: makeFabricTexture('#1e293b', 'rgba(148,163,184,0.14)'),
      roughness: 0.92,
      side: THREE.DoubleSide
    });
    [0.64, 2.66].forEach(cx => {
      const cGeo = new THREE.PlaneGeometry(0.46, 2.42, 12, 4);
      const pos = cGeo.attributes.position;
      for (let i = 0; i < pos.count; i++) pos.setZ(i, Math.sin(pos.getX(i) * 28) * 0.045);
      cGeo.computeVertexNormals();
      const curtain = new THREE.Mesh(cGeo, curtainMat);
      curtain.position.set(cx, 1.44, -3.38);
      scene.add(curtain);
    });

    for (let rx = 1.1; rx <= 2.2; rx += 0.11) {
      const rib = new THREE.Mesh(makeRoundedBoxGeo(0.065, 0.56, 0.1, 0.02, 0.008), winFrameMat);
      rib.position.set(rx, 0.48, -3.48);
      scene.add(rib);
    }

    // ПОЛАЯ СТЕКЛЯННАЯ ВИТРИНА ДЛЯ ТЕЛЕФОНОВ
    const cabWoodMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.35, metalness: 0.35 });
    const cabBackMat = new THREE.MeshStandardMaterial({ color: 0x0b1222, roughness: 0.8 });
    const glassShelfMat = new THREE.MeshPhysicalMaterial({
      color: 0xcffafe, transparent: true, opacity: 0.34, roughness: 0.08, metalness: 0.1, clearcoat: 1.0
    });

    const cabBase = new THREE.Mesh(makeRoundedBoxGeo(0.5, 0.3, 3.06, 0.03, 0.01), cabWoodMat);
    cabBase.position.set(3.29, 0.15, -0.2);
    cabBase.receiveShadow = true;
    const cabBack = new THREE.Mesh(new THREE.BoxGeometry(0.04, 2.18, 3.04), cabBackMat);
    cabBack.position.set(3.52, 1.38, -0.2);
    const cabSideL = new THREE.Mesh(new THREE.BoxGeometry(0.5, 2.2, 0.05), cabWoodMat);
    cabSideL.position.set(3.29, 1.38, -1.71);
    const cabSideR = new THREE.Mesh(new THREE.BoxGeometry(0.5, 2.2, 0.05), cabWoodMat);
    cabSideR.position.set(3.29, 1.38,  1.31);
    const cabTop = new THREE.Mesh(makeRoundedBoxGeo(0.52, 0.08, 3.08, 0.03, 0.01), cabWoodMat);
    cabTop.position.set(3.29, 2.48, -0.2);
    scene.add(cabBase, cabBack, cabSideL, cabSideR, cabTop);

    const signBoard = new THREE.Mesh(
      new THREE.PlaneGeometry(2.35, 0.3),
      new THREE.MeshBasicMaterial({ map: makeSignTexture('ВИТРИНА ОЛЕГА • GOOFISH') })
    );
    signBoard.rotation.y = -Math.PI / 2;
    signBoard.position.set(3.04, 2.66, -0.2);
    scene.add(signBoard);

    const shelfYs = [0.38, 0.72, 1.06, 1.40, 1.74, 2.08];
    const ledMat = new THREE.MeshBasicMaterial({ color: 0x7dd3fc });
    shelfYs.forEach(sy => {
      const glass = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.016, 2.96), glassShelfMat);
      glass.position.set(3.28, sy, -0.2);
      const led = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.012, 2.94), ledMat);
      led.position.set(3.48, sy + 0.30, -0.2);
      scene.add(glass, led);
    });

    shelfPhonesGroup = new THREE.Group();
    scene.add(shelfPhonesGroup);

    // ДИВАН И СТОЛИК
    const sofaFabric = new THREE.MeshStandardMaterial({
      map: makeFabricTexture('#334155', 'rgba(255,255,255,0.05)'),
      roughness: 0.9
    });
    const sofaDark = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.85 });

    const sofaGroup = new THREE.Group();
    sofaGroup.position.set(-2.96, 0, 0.55);
    [[-0.4, -1.05], [0.4, -1.05], [-0.4, 1.05], [0.4, 1.05]].forEach(([x, z]) => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.016, 0.14, 10), deskWoodMat);
      leg.position.set(x, 0.07, z);
      sofaGroup.add(leg);
    });
    const sofaBase = new THREE.Mesh(makeRoundedBoxGeo(0.98, 0.18, 2.38, 0.05, 0.02), sofaDark);
    sofaBase.position.set(0, 0.22, 0);
    sofaBase.castShadow = true;
    sofaGroup.add(sofaBase);

    for (let i = -1; i <= 1; i++) {
      const cushion = new THREE.Mesh(makeRoundedBoxGeo(0.86, 0.16, 0.72, 0.07, 0.03), sofaFabric);
      cushion.position.set(0.05, 0.39, i * 0.73);
      cushion.castShadow = true;
      cushion.receiveShadow = true;
      const backCush = new THREE.Mesh(makeRoundedBoxGeo(0.24, 0.48, 0.71, 0.08, 0.035), sofaFabric);
      backCush.position.set(-0.34, 0.68, i * 0.73);
      backCush.rotation.z = 0.16;
      backCush.castShadow = true;
      sofaGroup.add(cushion, backCush);
    }
    [-1.16, 1.16].forEach(az => {
      const arm = new THREE.Mesh(makeRoundedBoxGeo(0.98, 0.48, 0.18, 0.07, 0.03), sofaDark);
      arm.position.set(0, 0.42, az);
      arm.castShadow = true;
      sofaGroup.add(arm);
    });
    const pil1 = new THREE.Mesh(makeRoundedBoxGeo(0.14, 0.34, 0.34, 0.08, 0.04), new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.85 }));
    pil1.position.set(-0.18, 0.62, -0.78); pil1.rotation.set(0.15, 0.25, 0.22);
    const pil2 = new THREE.Mesh(makeRoundedBoxGeo(0.14, 0.34, 0.34, 0.08, 0.04), new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.85 }));
    pil2.position.set(-0.18, 0.62, 0.78); pil2.rotation.set(-0.15, -0.25, 0.22);
    sofaGroup.add(pil1, pil2);
    scene.add(sofaGroup);

    const tableGroup = new THREE.Group();
    tableGroup.position.set(-1.38, 0, 0.58);
    const tableTop = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.45, 0.045, 28), deskWoodMat);
    tableTop.position.y = 0.44;
    tableTop.castShadow = true;
    tableTop.receiveShadow = true;
    tableGroup.add(tableTop);
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2;
      const tLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.012, 0.44, 10), metalMat);
      tLeg.position.set(Math.cos(a) * 0.26, 0.22, Math.sin(a) * 0.26);
      tLeg.rotation.z = -Math.cos(a) * 0.14;
      tLeg.rotation.x = Math.sin(a) * 0.14;
      tableGroup.add(tLeg);
    }
    const pizzaBox = new THREE.Mesh(makeRoundedBoxGeo(0.36, 0.045, 0.36, 0.015, 0.004), new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.75 }));
    pizzaBox.position.set(-0.04, 0.485, -0.02);
    pizzaBox.rotation.y = 0.32;
    const can = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.12, 16), new THREE.MeshStandardMaterial({ color: 0x22c55e, metalness: 0.7, roughness: 0.25 }));
    can.position.set(0.24, 0.52, 0.15);
    tableGroup.add(pizzaBox, can);
    scene.add(tableGroup);

    // ШКАФ, ТОРШЕР, ФИКУС, ЧАСЫ, ДВЕРЬ, ПОСТЕРЫ
    const wardGroup = new THREE.Group();
    wardGroup.position.set(-2.98, 0, 2.92);
    const wardBody = new THREE.Mesh(makeRoundedBoxGeo(0.92, 2.25, 1.12, 0.03, 0.012), new THREE.MeshStandardMaterial({ color: 0x3f2e21, roughness: 0.55 }));
    wardBody.position.y = 1.125;
    wardBody.castShadow = true;
    const handle1 = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.32, 8), chromeMat);
    handle1.position.set(0.47, 1.18, -0.09);
    const handle2 = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.32, 8), chromeMat);
    handle2.position.set(0.47, 1.18,  0.09);
    wardGroup.add(wardBody, handle1, handle2);
    scene.add(wardGroup);

    const floorLamp = new THREE.Group();
    floorLamp.position.set(3.05, 0, 2.98);
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2 + 0.4;
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.01, 1.56, 8), metalMat);
      leg.position.set(Math.cos(a) * 0.14, 0.77, Math.sin(a) * 0.14);
      leg.rotation.z = Math.cos(a) * 0.14;
      leg.rotation.x = -Math.sin(a) * 0.14;
      floorLamp.add(leg);
    }
    const shade = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.27, 0.34, 24, 1, true),
      new THREE.MeshStandardMaterial({ color: 0xfef3c7, emissive: 0xf59e0b, emissiveIntensity: 0.65, side: THREE.DoubleSide, roughness: 0.85 })
    );
    shade.position.y = 1.66;
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 10), new THREE.MeshBasicMaterial({ color: 0xfffbeb }));
    bulb.position.y = 1.64;
    floorLamp.add(shade, bulb);
    scene.add(floorLamp);

    const plantGroup = new THREE.Group();
    plantGroup.position.set(2.92, 0, 2.15);
    const potPts = [
      new THREE.Vector2(0.0, 0), new THREE.Vector2(0.14, 0),
      new THREE.Vector2(0.19, 0.24), new THREE.Vector2(0.18, 0.34), new THREE.Vector2(0.16, 0.34)
    ];
    const pot = new THREE.Mesh(new THREE.LatheGeometry(potPts, 20), new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.35 }));
    const soil = new THREE.Mesh(new THREE.CircleGeometry(0.16, 16), new THREE.MeshStandardMaterial({ color: 0x291c14, roughness: 0.95 }));
    soil.rotation.x = -Math.PI / 2;
    soil.position.y = 0.31;
    plantGroup.add(pot, soil);

    const leafMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.45, side: THREE.DoubleSide });
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2;
      const stemH = 0.34 + (i % 3) * 0.14;
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.012, stemH, 6), new THREE.MeshStandardMaterial({ color: 0x166534 }));
      stem.position.set(Math.cos(a) * 0.08, 0.3 + stemH / 2, Math.sin(a) * 0.08);
      stem.rotation.z = -Math.cos(a) * 0.32;
      stem.rotation.x = Math.sin(a) * 0.32;

      const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), leafMat);
      leaf.scale.set(1.0, 0.08, 1.55);
      leaf.position.set(Math.cos(a) * 0.22, 0.32 + stemH * 0.92, Math.sin(a) * 0.22);
      leaf.rotation.y = -a + Math.PI / 2;
      leaf.rotation.x = 0.42;
      plantGroup.add(stem, leaf);
    }
    scene.add(plantGroup);

    const doorGroup = new THREE.Group();
    doorGroup.position.set(0.35, 0, 3.51);
    const doorMat = new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.5 });
    const brassMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.88, roughness: 0.22 });
    const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(1.24, 2.3, 0.1), new THREE.MeshStandardMaterial({ color: 0x291002, roughness: 0.6 }));
    doorFrame.position.y = 1.15;
    const doorLeaf = new THREE.Mesh(makeRoundedBoxGeo(1.08, 2.2, 0.08, 0.015, 0.008), doorMat);
    doorLeaf.position.set(0, 1.12, -0.02);
    const panelTop = new THREE.Mesh(makeRoundedBoxGeo(0.76, 0.82, 0.02, 0.02, 0.006), new THREE.MeshStandardMaterial({ color: 0x5c2406, roughness: 0.52 }));
    panelTop.position.set(0, 1.58, -0.062);
    const panelBot = new THREE.Mesh(makeRoundedBoxGeo(0.76, 0.82, 0.02, 0.02, 0.006), new THREE.MeshStandardMaterial({ color: 0x5c2406, roughness: 0.52 }));
    panelBot.position.set(0, 0.62, -0.062);
    const rosette = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.02, 14), brassMat);
    rosette.rotation.x = Math.PI / 2;
    rosette.position.set(-0.42, 1.05, -0.068);
    const lever = new THREE.Mesh(new THREE.CapsuleGeometry(0.012, 0.11, 6, 10), brassMat);
    lever.rotation.z = Math.PI / 2;
    lever.position.set(-0.36, 1.05, -0.105);
    const peephole = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.04, 14), brassMat);
    peephole.rotation.x = Math.PI / 2;
    peephole.position.set(0, 1.62, -0.065);
    doorGroup.add(doorFrame, doorLeaf, panelTop, panelBot, rosette, lever, peephole);
    scene.add(doorGroup);

    const clockGroup = new THREE.Group();
    clockGroup.position.set(1.75, 2.25, 3.52);
    clockGroup.rotation.y = Math.PI;
    const clockRim = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.022, 10, 28), metalMat);
    const clockFace = new THREE.Mesh(new THREE.CircleGeometry(0.23, 28), new THREE.MeshBasicMaterial({ map: makeClockFaceTexture() }));
    clockFace.position.z = 0.005;
    clockHourHand = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.12, 0.01), metalMat);
    clockHourHand.geometry.translate(0, 0.05, 0);
    clockHourHand.position.z = 0.014;
    clockMinHand = new THREE.Mesh(new THREE.BoxGeometry(0.01, 0.17, 0.01), new THREE.MeshBasicMaterial({ color: 0xef4444 }));
    clockMinHand.geometry.translate(0, 0.075, 0);
    clockMinHand.position.z = 0.018;
    clockGroup.add(clockRim, clockFace, clockHourHand, clockMinHand);
    scene.add(clockGroup);

    const p1 = new THREE.Mesh(new THREE.PlaneGeometry(0.76, 0.96), new THREE.MeshStandardMaterial({ map: makePosterTexture('#0f172a', '#38bdf8', 'ВАЙБКОД', '24 / 7'), roughness: 0.25 }));
    p1.position.set(-1.12, 2.18, -3.47);
    scene.add(p1);

    const p2 = new THREE.Mesh(new THREE.PlaneGeometry(0.88, 1.08), new THREE.MeshStandardMaterial({ map: makePosterTexture('#1e1b4b', '#f59e0b', '16:00', 'ПЕКИН'), roughness: 0.25 }));
    p2.rotation.y = Math.PI / 2;
    p2.position.set(-3.54, 1.92, 0.55);
    scene.add(p2);

    // ОСВЕЩЕНИЕ И ТЕНИ
    const hemi = new THREE.HemisphereLight(0xdbeafe, 0x2c1d13, 0.55);
    scene.add(hemi);

    sunLight = new THREE.DirectionalLight(0xfff7ed, 0.85);
    sunLight.position.set(1.6, 2.8, -2.2);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.width = 1024;
    sunLight.shadow.mapSize.height = 1024;
    sunLight.shadow.camera.near = 0.5;
    sunLight.shadow.camera.far = 10;
    sunLight.shadow.camera.left = -4;
    sunLight.shadow.camera.right = 4;
    sunLight.shadow.camera.top = 4;
    sunLight.shadow.camera.bottom = -4;
    sunLight.shadow.bias = -0.001;
    scene.add(sunLight);

    ceilingLight = new THREE.PointLight(0xfff1d6, 0.95, 11);
    ceilingLight.position.set(0, 2.75, 0.1);
    scene.add(ceilingLight);

    const pcLight = new THREE.PointLight(0x38bdf8, 0.65, 4.5);
    pcLight.position.set(-0.9, 1.35, -2.55);
    scene.add(pcLight);

    const shelfLight1 = new THREE.PointLight(0xe0f2fe, 1.0, 5.0);
    shelfLight1.position.set(2.35, 1.85, -0.8);
    scene.add(shelfLight1);

    const shelfLight2 = new THREE.PointLight(0xe0f2fe, 0.9, 5.0);
    shelfLight2.position.set(2.35, 1.05, 0.5);
    scene.add(shelfLight2);

    const lampWarm = new THREE.PointLight(0xf59e0b, 0.55, 4.0);
    lampWarm.position.set(2.8, 1.6, 2.75);
    scene.add(lampWarm);
  }

  // ==================== РЕАЛИСТИЧНЫЕ 3D СМАРТФОНЫ НА ВИТРИНЕ ====================

  function initPhoneCache() {
    if (phoneCache) return;
    phoneCache = {
      bodyGeo: makeRoundedBoxGeo(0.104, 0.215, 0.013, 0.016, 0.003),
      frameGeo: makeRoundedBoxGeo(0.108, 0.219, 0.009, 0.017, 0.002),
      screenGeo: new THREE.PlaneGeometry(0.094, 0.204),
      standBaseGeo: makeRoundedBoxGeo(0.115, 0.014, 0.105, 0.015, 0.003),
      standBackGeo: makeRoundedBoxGeo(0.068, 0.11, 0.01, 0.01, 0.002),
      labelGeo: new THREE.PlaneGeometry(0.125, 0.032),
      islandCircleGeo: new THREE.CylinderGeometry(0.034, 0.035, 0.006, 22),
      islandRingGeo:   new THREE.TorusGeometry(0.034, 0.003, 8, 24),
      islandSquareGeo: makeRoundedBoxGeo(0.044, 0.044, 0.006, 0.009, 0.002),
      islandBarGeo:    makeRoundedBoxGeo(0.102, 0.028, 0.007, 0.006, 0.002),
      islandStripGeo:  makeRoundedBoxGeo(0.024, 0.072, 0.005, 0.008, 0.001),
      lensGeo:         new THREE.CylinderGeometry(0.0082, 0.0085, 0.005, 14),
      lensRingGeo:     new THREE.TorusGeometry(0.0085, 0.0015, 6, 16),
      flashGeo:        new THREE.CircleGeometry(0.0035, 10),
      frameMat:   new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.9, roughness: 0.2 }),
      screenMat:  new THREE.MeshPhysicalMaterial({ color: 0x050914, roughness: 0.08, metalness: 0.2, clearcoat: 1.0 }),
      islandMat:  new THREE.MeshStandardMaterial({ color: 0x0b0f19, metalness: 0.55, roughness: 0.25 }),
      lensMat:    new THREE.MeshPhysicalMaterial({ color: 0x020617, metalness: 0.2, roughness: 0.05, clearcoat: 1.0 }),
      lensBezel:  new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.92, roughness: 0.18 }),
      flashMat:   new THREE.MeshBasicMaterial({ color: 0xfef9c3 }),
      standMat:   new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.4, roughness: 0.35 }),
      acrylicMat: new THREE.MeshPhysicalMaterial({ color: 0xe2e8f0, transparent: true, opacity: 0.42, roughness: 0.1, clearcoat: 1 }),
      flashedMat: new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0ea5e9, emissiveIntensity: 0.85, roughness: 0.2 }),
      mainMat:    new THREE.MeshStandardMaterial({ color: 0xfbbf24, emissive: 0xf59e0b, emissiveIntensity: 0.9, roughness: 0.2 })
    };
  }

  function addLens(parent, x, y, z) {
    const lens = new THREE.Mesh(phoneCache.lensGeo, phoneCache.lensMat);
    lens.rotation.x = Math.PI / 2;
    lens.position.set(x, y, z);
    const bezel = new THREE.Mesh(phoneCache.lensRingGeo, phoneCache.lensBezel);
    bezel.position.set(x, y, z + 0.0028);
    parent.add(lens, bezel);
  }

  function syncShelf() {
    if (!initialized || !shelfPhonesGroup || typeof state === 'undefined') return;
    initPhoneCache();

    while (shelfPhonesGroup.children.length > 0) {
      shelfPhonesGroup.remove(shelfPhonesGroup.children[0]);
    }

    const shelfYs = [0.38, 0.72, 1.06, 1.40, 1.74, 2.08];
    const perRow = 9;

    if (state.ownedPhones.length === 0) {
      for (let i = 0; i < 3; i++) {
        const holder = new THREE.Group();
        holder.position.set(3.26, shelfYs[3] + 0.015, -0.55 + i * 0.35);
        holder.rotation.y = -Math.PI / 2;
        const base = new THREE.Mesh(phoneCache.standBaseGeo, phoneCache.acrylicMat);
        base.position.y = 0.007;
        holder.add(base);
        shelfPhonesGroup.add(holder);
      }
      if (paused && renderer && scene && camera) renderer.render(scene, camera);
      return;
    }

    state.ownedPhones.forEach((phoneId, index) => {
      const p = PHONES_CATALOG.find(item => item.id === phoneId);
      if (!p) return;

      const row = Math.floor(index / perRow);
      if (row >= shelfYs.length) return;
      const col = index % perRow;

      const shelfOrder = [3, 2, 4, 1, 5, 0];
      const targetY = shelfYs[shelfOrder[row]] + 0.009;
      const targetZ = -1.42 + col * 0.305;

      const holder = new THREE.Group();
      holder.position.set(3.26, targetY, targetZ);
      holder.rotation.y = -Math.PI / 2;

      const isFlashed = state.flashedPhones.includes(p.id);
      const isMain = state.activePhoneName === p.model;

      const baseMat = isMain ? phoneCache.mainMat : (isFlashed ? phoneCache.flashedMat : phoneCache.standMat);
      const standBase = new THREE.Mesh(phoneCache.standBaseGeo, baseMat);
      standBase.position.set(0, 0.007, 0);
      const standBack = new THREE.Mesh(phoneCache.standBackGeo, phoneCache.acrylicMat);
      standBack.position.set(0, 0.06, -0.025);
      standBack.rotation.x = -0.22;
      holder.add(standBase, standBack);

      const label = new THREE.Mesh(
        phoneCache.labelGeo,
        new THREE.MeshBasicMaterial({ map: makePhoneLabelTex(p.model, isFlashed) })
      );
      label.position.set(0, 0.018, 0.068);
      label.rotation.x = -0.52;
      holder.add(label);

      const phone = new THREE.Group();
      phone.position.set(0, 0.122, 0.004);
      phone.rotation.x = -0.17;

      const frame = new THREE.Mesh(phoneCache.frameGeo, phoneCache.frameMat);
      const bodyMat = new THREE.MeshPhysicalMaterial({
        color: p.color, roughness: 0.22, metalness: 0.28, clearcoat: 0.9, clearcoatRoughness: 0.12
      });
      const body = new THREE.Mesh(phoneCache.bodyGeo, bodyMat);
      const screen = new THREE.Mesh(phoneCache.screenGeo, phoneCache.screenMat);
      screen.rotation.y = Math.PI;
      screen.position.z = -0.0072;
      phone.add(frame, body, screen);

      const cz = 0.0085;
      if (p.style === 'cam-circle') {
        const island = new THREE.Mesh(phoneCache.islandCircleGeo, phoneCache.islandMat);
        island.rotation.x = Math.PI / 2;
        island.position.set(0, 0.048, cz);
        const ring = new THREE.Mesh(phoneCache.islandRingGeo, phoneCache.lensBezel);
        ring.position.set(0, 0.048, cz + 0.003);
        phone.add(island, ring);
        addLens(phone, -0.013, 0.060, cz + 0.002);
        addLens(phone,  0.013, 0.060, cz + 0.002);
        addLens(phone, -0.013, 0.036, cz + 0.002);
        addLens(phone,  0.013, 0.036, cz + 0.002);
      } else if (p.style === 'cam-square') {
        const island = new THREE.Mesh(phoneCache.islandSquareGeo, phoneCache.islandMat);
        island.position.set(-0.022, 0.068, cz);
        phone.add(island);
        addLens(phone, -0.032, 0.079, cz + 0.0025);
        addLens(phone, -0.032, 0.056, cz + 0.0025);
        addLens(phone, -0.011, 0.068, cz + 0.0025);
        const fl = new THREE.Mesh(phoneCache.flashGeo, phoneCache.flashMat);
        fl.position.set(-0.011, 0.082, cz + 0.004);
        phone.add(fl);
      } else if (p.style === 'cam-bar') {
        const bar = new THREE.Mesh(phoneCache.islandBarGeo, phoneCache.islandMat);
        bar.position.set(0, 0.062, cz);
        phone.add(bar);
        addLens(phone, -0.028, 0.062, cz + 0.003);
        addLens(phone, -0.004, 0.062, cz + 0.003);
        addLens(phone,  0.020, 0.062, cz + 0.003);
        const fl = new THREE.Mesh(phoneCache.flashGeo, phoneCache.flashMat);
        fl.position.set(0.038, 0.062, cz + 0.0045);
        phone.add(fl);
      } else {
        const strip = new THREE.Mesh(phoneCache.islandStripGeo, phoneCache.islandMat);
        strip.position.set(-0.028, 0.055, cz - 0.001);
        phone.add(strip);
        addLens(phone, -0.028, 0.078, cz + 0.002);
        addLens(phone, -0.028, 0.055, cz + 0.002);
        addLens(phone, -0.028, 0.032, cz + 0.002);
        const fl = new THREE.Mesh(phoneCache.flashGeo, phoneCache.flashMat);
        fl.position.set(-0.008, 0.067, cz + 0.001);
        phone.add(fl);
      }

      holder.add(phone);
      shelfPhonesGroup.add(holder);
    });

    if (paused && renderer && scene && camera) {
      renderer.render(scene, camera);
    }
  }

  function updateLighting(hour) {
    if (!initialized) return;
    drawCityWindow(hour);

    if (clockHourHand && clockMinHand && typeof state !== 'undefined') {
      clockHourHand.rotation.z = -((hour % 12) / 12) * Math.PI * 2;
      clockMinHand.rotation.z = -(state.minute / 60) * Math.PI * 2;
    }

    if (!sunLight || !ceilingLight) return;
    if (hour >= 7 && hour < 17) {
      sunLight.color.setHex(0xfffbeb);
      sunLight.intensity = 0.9;
      ceilingLight.intensity = 0.85;
    } else if (hour >= 17 && hour < 21) {
      sunLight.color.setHex(0xfb923c);
      sunLight.intensity = 0.72;
      ceilingLight.intensity = 0.95;
    } else {
      sunLight.color.setHex(0x60a5fa);
      sunLight.intensity = 0.35;
      ceilingLight.intensity = 1.05;
    }
  }

  // ==================== ЖИВАЯ ЛОГИКА 3D-ДРАКИ С КОЛЛЕКТОРОМ ====================

  function updateFightUI() {
    if (!fight) return;
    const oPct = Math.max(0, Math.round((fight.olegHp / fight.olegMaxHp) * 100));
    const ePct = Math.max(0, Math.round((fight.enemyHp / fight.enemyMaxHp) * 100));

    document.getElementById('oleg-hp-text').textContent = `${Math.max(0, Math.ceil(fight.olegHp))}/${fight.olegMaxHp}`;
    document.getElementById('oleg-hp-fill').style.width = oPct + '%';
    document.getElementById('enemy-name-text').textContent = fight.enemyName;
    document.getElementById('enemy-hp-text').textContent = `${Math.max(0, Math.ceil(fight.enemyHp))}/${fight.enemyMaxHp}`;
    document.getElementById('enemy-hp-fill').style.width = ePct + '%';

    const now = performance.now();
    const heavyBtn = document.getElementById('btn-fight-heavy');
    const blockBtn = document.getElementById('btn-fight-block');
    if (heavyBtn) heavyBtn.classList.toggle('cd', now < fight.heavyCdUntil);
    if (blockBtn) blockBtn.classList.toggle('active-block', now < fight.blockUntil);
  }

  function flashDamageScreen() {
    const el = document.getElementById('damage-flash');
    if (!el) return;
    el.classList.add('show');
    setTimeout(() => el.classList.remove('show'), 180);
  }

  function isEnemyBlocked(nx, nz) {
    if (nx < -2.75 || nx > 2.65 || nz < -2.0 || nz > 2.95) return true;
    for (let i = 0; i < colliders.length; i++) {
      const c = colliders[i];
      if (nx > c.x1 - 0.18 && nx < c.x2 + 0.18 && nz > c.z1 - 0.18 && nz < c.z2 + 0.18) return true;
    }
    return false;
  }

  function moveEnemy(vx, vz) {
    if (!fight) return;
    if (!isEnemyBlocked(fight.x + vx, fight.z)) fight.x += vx;
    if (!isEnemyBlocked(fight.x, fight.z + vz)) fight.z += vz;
  }

  function startFight(cfg) {
    if (!initialized || fight) return;

    const model = buildCollectorMesh(cfg);
    model.group.position.set(0.35, 0, 2.65);
    scene.add(model.group);

    const dx = 0.35 - player.x;
    const dz = 2.65 - player.z;
    player.yaw = Math.atan2(-dx, -dz);
    player.pitch = -0.04;

    fight = {
      enemyName: cfg.name || '🤬 Коллектор Игорь',
      voiceId: cfg.voice || 'collector',
      olegHp: 100,
      olegMaxHp: 100,
      enemyHp: cfg.hp || 100,
      enemyMaxHp: cfg.hp || 100,
      enemyDmg: cfg.dmg || 14,
      enemySpeed: cfg.speed || 1.65,
      reward: cfg.reward || 5000,
      model: model,
      x: 0.35,
      z: 2.65,
      yaw: Math.atan2(-dx, -dz),
      animTime: 0,
      walkPhase: 0,
      aiState: 'intro', // intro, chase, circle, windup_jab, windup_heavy, attack_swing, recover, stun, ko
      aiTimer: 0.75,
      circleDir: Math.random() > 0.5 ? 1 : -1,
      attackType: 'jab',
      hitFlash: 0,
      headRecoil: 0,
      punchCdUntil: 0,
      heavyCdUntil: 0,
      blockUntil: 0,
      blockCdUntil: 0
    };

    fistsGroup.visible = true;
    document.getElementById('fight-hud').classList.remove('hidden');
    document.getElementById('open-phone-btn').classList.add('hidden');
    document.getElementById('interact-btn').classList.add('hidden');
    document.getElementById('hud-hint').textContent = '👊 Бей коллектора • 🛡️ Блокируй замах!';
    document.getElementById('crosshair').classList.add('combat');
    document.getElementById('fight-warn').classList.add('hidden');

    updateFightUI();
  }

  function endFight(won) {
    if (!fight) return;
    const f = fight;
    fight = null;

    if (f.model && f.model.group) scene.remove(f.model.group);
    fistsGroup.visible = false;
    document.getElementById('fight-hud').classList.add('hidden');
    document.getElementById('fight-warn').classList.add('hidden');
    document.getElementById('open-phone-btn').classList.remove('hidden');
    document.getElementById('hud-hint').textContent = 'Слева — ходьба • По экрану — обзор';
    document.getElementById('crosshair').classList.remove('combat');
    activeStation = null;

    if (won && typeof onCollectorFightWin === 'function') onCollectorFightWin(f.enemyName, f.reward, f.voiceId);
    else if (!won && typeof onCollectorFightLose === 'function') onCollectorFightLose(f.enemyName, f.voiceId);
  }

  function tryHitEnemy(dmg, range, knockback) {
    if (!fight || fight.aiState === 'ko') return false;
    const dx = fight.x - player.x;
    const dz = fight.z - player.z;
    const dist = Math.hypot(dx, dz);
    if (dist > range) return false;

    const fwdX = -Math.sin(player.yaw);
    const fwdZ = -Math.cos(player.yaw);
    const dot = (dx * fwdX + dz * fwdZ) / (dist || 1);
    if (dist > 1.35 && dot < 0.2) return false;

    fight.enemyHp -= dmg;
    fight.hitFlash = 0.18;
    fight.headRecoil = 1.0;

    // Отбрасывание коллектора + искры
    const nx = dx / (dist || 1);
    const nz = dz / (dist || 1);
    moveEnemy(nx * knockback, nz * knockback);
    spawnHitSparks(fight.x - nx * 0.25, 1.45, fight.z - nz * 0.25, knockback >= 0.7 ? 0xfacc15 : 0xfb923c, knockback >= 0.7 ? 14 : 8);

    // Короткий 8-битный возглас боли при сильном ударе
    if (knockback >= 0.7 && typeof speakVoice === 'function') {
      speakVoice(fight.voiceId, 'Ай!');
    }

    // Мощный хук сбивает замах и оглушает
    if (knockback >= 0.7 && (fight.aiState === 'windup_jab' || fight.aiState === 'windup_heavy')) {
      fight.aiState = 'stun';
      fight.aiTimer = 1.1;
      document.getElementById('fight-warn').classList.add('hidden');
      fight.model.warnGroup.visible = false;
    }

    updateFightUI();
    if (fight.enemyHp <= 0) {
      // Переводим в анимацию нокаута на 1.2 секунды!
      fight.enemyHp = 0;
      fight.aiState = 'ko';
      fight.aiTimer = 1.2;
      document.getElementById('fight-warn').classList.add('hidden');
      fight.model.warnGroup.visible = false;
      spawnHitSparks(fight.x, 1.55, fight.z, 0x38bdf8, 18);
      if (typeof SFX !== 'undefined' && SFX.ko) SFX.ko();
      if (typeof speakVoice === 'function') speakVoice(fight.voiceId, 'Ох, всё, сдаюсь!');
    }
    return true;
  }

  function playerPunch() {
    if (!fight || paused || fight.aiState === 'ko') return;
    const now = performance.now();
    if (now < fight.punchCdUntil) return;
    fight.punchCdUntil = now + 330;
    punchAnim = 1;
    punchHand = punchHand === 1 ? -1 : 1;
    const hit = tryHitEnemy(16, 2.55, 0.28);
    if (typeof SFX !== 'undefined') { if (hit) SFX.punch(); else SFX.click(); }
  }

  function playerHeavy() {
    if (!fight || paused || fight.aiState === 'ko') return;
    const now = performance.now();
    if (now < fight.heavyCdUntil) return;
    fight.heavyCdUntil = now + 2400;
    fight.punchCdUntil = now + 480;
    punchAnim = 1;
    punchHand = 2;
    shakeTimer = 0.12;
    const hit = tryHitEnemy(38, 2.85, 0.95);
    if (typeof SFX !== 'undefined') { if (hit) SFX.heavyHit(); else SFX.click(); }
    updateFightUI();
  }

  function playerBlock() {
    if (!fight || paused || fight.aiState === 'ko') return;
    const now = performance.now();
    if (now < fight.blockCdUntil) return;
    fight.blockUntil = now + 1150;
    fight.blockCdUntil = now + 1500;
    if (typeof SFX !== 'undefined') SFX.block();
    updateFightUI();
  }

  function lerpAngle(a, b, t) {
    let diff = b - a;
    while (diff < -Math.PI) diff += Math.PI * 2;
    while (diff > Math.PI) diff -= Math.PI * 2;
    return a + diff * t;
  }

  function updateFightAI(dt) {
    if (!fight) return;
    const now = performance.now();
    const m = fight.model;
    fight.animTime += dt;

    const dx = player.x - fight.x;
    const dz = player.z - fight.z;
    const dist = Math.hypot(dx, dz) || 0.001;

    // Плавный поворот коллектора к Олегу (если не в нокауте)
    if (fight.aiState !== 'ko') {
      const targetYaw = Math.atan2(dx, dz);
      fight.yaw = lerpAngle(fight.yaw, targetYaw, Math.min(1, dt * 8));
      m.group.rotation.y = fight.yaw;
    }

    // Вспышка при получении урона
    if (fight.hitFlash > 0) {
      fight.hitFlash -= dt;
      m.jacketMat.emissive.setHex(0xef4444);
      m.jacketMat.emissiveIntensity = 0.85;
    } else {
      m.jacketMat.emissive.setHex(0x000000);
      m.jacketMat.emissiveIntensity = 0;
    }

    // Отдача головы от удара
    if (fight.headRecoil > 0) {
      fight.headRecoil = Math.max(0, fight.headRecoil - dt * 5.5);
    }

    // Базовое дыхание и стойка
    const breath = Math.sin(fight.animTime * 4.2);
    m.hips.position.y = 0.88 + Math.abs(breath) * 0.015;
    m.torso.scale.set(1 + breath * 0.015, 1, 1 + breath * 0.02);

    // Сброс базовых углов (плавно переписываются ниже по состояниям)
    let tRotX = 0, tRotY = 0;
    let lShX = -0.85, lShZ = -0.18, lElX = -1.25;
    let rShX = -0.95, rShZ = 0.18,  rElX = -1.35;
    let lHipX = 0, lKneeX = 0, rHipX = 0, rKneeX = 0;

    if (fight.aiState === 'intro') {
      fight.aiTimer -= dt;
      // Врывается, сжимает кулаки у груди, разминает плечи
      lShX = -1.35 + Math.sin(fight.animTime * 14) * 0.15;
      rShX = -1.35 - Math.sin(fight.animTime * 14) * 0.15;
      tRotX = 0.08;
      if (fight.aiTimer <= 0) fight.aiState = 'chase';
    } else if (fight.aiState === 'chase') {
      if (dist > 1.75) {
        const step = fight.enemySpeed * dt;
        moveEnemy((dx / dist) * step, (dz / dist) * step);
        fight.walkPhase += dt * 9.5;
        const w = Math.sin(fight.walkPhase);
        lHipX = w * 0.52;
        rHipX = -w * 0.52;
        lKneeX = Math.max(0, -w) * 0.65;
        rKneeX = Math.max(0, w) * 0.65;
        tRotY = -w * 0.12;
        lShX = -0.75 - w * 0.25;
        rShX = -0.75 + w * 0.25;
      } else {
        // Подошёл на дистанцию боя — либо сразу бьёт, либо обходит по кругу
        if (Math.random() < 0.48) {
          fight.aiState = 'circle';
          fight.aiTimer = 0.55 + Math.random() * 0.5;
          fight.circleDir = Math.random() > 0.5 ? 1 : -1;
        } else {
          beginEnemyWindup();
        }
      }
    } else if (fight.aiState === 'circle') {
      fight.aiTimer -= dt;
      // Боксёрское движение боком вокруг Олега
      const strafeX = (-dz / dist) * fight.circleDir;
      const strafeZ = (dx / dist) * fight.circleDir;
      const radial = dist > 1.9 ? 0.35 : (dist < 1.3 ? -0.35 : 0);
      const sp = fight.enemySpeed * 0.72 * dt;
      moveEnemy((strafeX + (dx / dist) * radial) * sp, (strafeZ + (dz / dist) * radial) * sp);

      fight.walkPhase += dt * 10.5;
      const bounce = Math.abs(Math.sin(fight.walkPhase));
      m.hips.position.y = 0.85 + bounce * 0.04;
      lHipX = Math.sin(fight.walkPhase) * 0.26;
      rHipX = -Math.sin(fight.walkPhase) * 0.26;
      lKneeX = 0.22;
      rKneeX = 0.22;
      tRotY = fight.circleDir * 0.18;
      lShX = -1.05 + bounce * 0.12;
      rShX = -1.1 + bounce * 0.12;

      if (fight.aiTimer <= 0) {
        if (dist > 2.35) fight.aiState = 'chase';
        else beginEnemyWindup();
      }
    } else if (fight.aiState === 'windup_jab' || fight.aiState === 'windup_heavy') {
      fight.aiTimer -= dt;
      const isHeavy = fight.aiState === 'windup_heavy';
      m.warnGroup.visible = true;
      m.warnGroup.position.y = 2.24 + Math.sin(fight.animTime * 22) * 0.06;
      m.exMat.color.setHex(isHeavy ? 0xef4444 : 0xfacc15);

      if (isHeavy) {
        // Широкий замах правой рукой с разворотом плеч
        tRotY = -0.58;
        tRotX = -0.14;
        rShX = -1.85;
        rShZ = 0.78;
        rElX = -0.7;
        lShX = -0.6;
      } else {
        // Быстрый замах левым джебом
        tRotY = 0.32;
        tRotX = -0.06;
        lShX = -1.45;
        lShZ = -0.35;
        lElX = -1.4;
      }

      if (fight.aiTimer <= 0) {
        document.getElementById('fight-warn').classList.add('hidden');
        m.warnGroup.visible = false;
        fight.aiState = 'attack_swing';
        fight.aiTimer = 0.24;

        // Проверка попадания по Олегу
        if (dist < (isHeavy ? 2.28 : 2.05)) {
          const rawDmg = isHeavy ? Math.round(fight.enemyDmg * 1.45) : fight.enemyDmg;
          const isBlocking = now < fight.blockUntil;
          if (isBlocking) {
            fight.olegHp -= Math.ceil(rawDmg * 0.18);
            fight.aiState = 'stun';
            fight.aiTimer = isHeavy ? 1.45 : 1.05;
            spawnHitSparks(fight.x + (dx / dist) * 0.35, 1.45, fight.z + (dz / dist) * 0.35, 0x38bdf8, 12);
            if (typeof SFX !== 'undefined') SFX.block();
            shakeTimer = 0.1;
          } else {
            fight.olegHp -= rawDmg;
            flashDamageScreen();
            shakeTimer = isHeavy ? 0.28 : 0.18;
            if (typeof SFX !== 'undefined') SFX.hurt();
          }
          updateFightUI();
          if (fight.olegHp <= 0) {
            endFight(false);
            return;
          }
        }
      }
    } else if (fight.aiState === 'attack_swing') {
      fight.aiTimer -= dt;
      const isHeavy = fight.attackType === 'heavy';
      if (isHeavy) {
        tRotY = 0.55;
        tRotX = 0.22;
        rShX = -1.55;
        rShZ = -0.35;
        rElX = -0.25;
      } else {
        tRotY = -0.35;
        tRotX = 0.15;
        lShX = -1.55;
        lElX = -0.15;
      }
      if (fight.aiTimer <= 0) {
        fight.aiState = 'recover';
        fight.aiTimer = isHeavy ? 0.65 : 0.42;
      }
    } else if (fight.aiState === 'recover') {
      fight.aiTimer -= dt;
      tRotX = 0.05;
      if (fight.aiTimer <= 0) {
        fight.aiState = dist < 2.1 ? 'circle' : 'chase';
        fight.aiTimer = 0.45 + Math.random() * 0.45;
      }
    } else if (fight.aiState === 'stun') {
      fight.aiTimer -= dt;
      // Оглушённый качается из стороны в сторону
      const wob = Math.sin(fight.animTime * 12);
      tRotX = -0.16;
      tRotY = wob * 0.25;
      lShX = 0.25; lElX = -0.3;
      rShX = 0.25; rElX = -0.3;
      if (fight.aiTimer <= 0) fight.aiState = 'chase';
    } else if (fight.aiState === 'ko') {
      fight.aiTimer -= dt;
      const p = Math.min(1, (1.2 - fight.aiTimer) / 0.55);
      // Плавное падение на спину на паркет
      m.bodyRoot.rotation.x = -p * (Math.PI / 2 - 0.08);
      m.bodyRoot.position.y = p * 0.14;
      lShX = -2.2 * p; rShX = -2.0 * p;
      lElX = -0.4; rElX = -0.5;
      lHipX = -0.35 * p; rHipX = -0.15 * p;
      lKneeX = 0.5 * p; rKneeX = 0.3 * p;
      if (fight.aiTimer <= 0) {
        endFight(true);
        return;
      }
    }

    // Применяем позу суставов
    m.torso.rotation.x = tRotX - fight.headRecoil * 0.16;
    m.torso.rotation.y = tRotY;
    m.head.rotation.x = -fight.headRecoil * 0.42 + Math.sin(fight.animTime * 2.5) * 0.04;
    m.head.rotation.y = -tRotY * 0.65;

    m.armL.shoulderPivot.rotation.set(lShX, 0, lShZ);
    m.armL.elbowPivot.rotation.x = lElX;
    m.armR.shoulderPivot.rotation.set(rShX, 0, rShZ);
    m.armR.elbowPivot.rotation.x = rElX;

    m.legL.hipPivot.rotation.x = lHipX;
    m.legL.kneePivot.rotation.x = lKneeX;
    m.legR.hipPivot.rotation.x = rHipX;
    m.legR.kneePivot.rotation.x = rKneeX;

    m.group.position.set(fight.x, 0, fight.z);

    // Анимация рук Олега
    const blocking = now < fight.blockUntil;
    if (punchAnim > 0) punchAnim = Math.max(0, punchAnim - dt * 5.2);
    const thrust = Math.sin(punchAnim * Math.PI);

    if (blocking) {
      leftFist.position.set(-0.14, -0.14, -0.35);
      rightFist.position.set(0.14, -0.14, -0.35);
    } else {
      const lThrust = (punchHand === -1 || punchHand === 2) ? thrust * 0.28 : 0;
      const rThrust = (punchHand === 1 || punchHand === 2) ? thrust * 0.30 : 0;
      leftFist.position.set(-0.27 + lThrust * 0.35, -0.23 + lThrust * 0.15, -0.44 - lThrust);
      rightFist.position.set(0.27 - rThrust * 0.35, -0.23 + rThrust * 0.15, -0.44 - rThrust);
    }

    updateFightUI();
  }

  function beginEnemyWindup() {
    if (!fight) return;
    const isHeavy = Math.random() < 0.42;
    fight.attackType = isHeavy ? 'heavy' : 'jab';
    fight.aiState = isHeavy ? 'windup_heavy' : 'windup_jab';
    fight.aiTimer = isHeavy ? 0.78 : 0.52;

    const warnEl = document.getElementById('fight-warn');
    if (warnEl) {
      warnEl.textContent = isHeavy ? '⚠️ МОЩНЫЙ ХУК! ЖМИ БЛОК!' : '⚡ БЫСТРЫЙ УДАР! БЛОКИРУЙ!';
      warnEl.classList.remove('hidden');
    }
    if (typeof SFX !== 'undefined') SFX.bugAlert();
    if (isHeavy && typeof speakVoice === 'function') {
      speakVoice(fight.voiceId, 'Получай!');
    }
  }

  // ==================== УПРАВЛЕНИЕ ====================

  function bindControls() {
    const joyZone = document.getElementById('joy-zone');
    const joyKnob = document.getElementById('joy-knob');
    const canvas = document.getElementById('room-canvas');

    function updateJoy(clientX, clientY) {
      let dx = clientX - joy.cx;
      let dy = clientY - joy.cy;
      const dist = Math.hypot(dx, dy);
      if (dist > joy.maxR) {
        dx = (dx / dist) * joy.maxR;
        dy = (dy / dist) * joy.maxR;
      }
      joy.dx = dx / joy.maxR;
      joy.dy = dy / joy.maxR;
      joyKnob.style.transform = `translate(${dx}px, ${dy}px)`;
    }

    joyZone.addEventListener('touchstart', e => {
      e.preventDefault();
      if (joy.id !== null) return;
      const t = e.changedTouches[0];
      const rect = joyZone.getBoundingClientRect();
      joy.id = t.identifier;
      joy.cx = rect.left + rect.width / 2;
      joy.cy = rect.top + rect.height / 2;
      updateJoy(t.clientX, t.clientY);
    }, { passive: false });

    joyZone.addEventListener('touchmove', e => {
      e.preventDefault();
      for (const t of e.changedTouches) {
        if (t.identifier === joy.id) updateJoy(t.clientX, t.clientY);
      }
    }, { passive: false });

    const resetJoy = e => {
      for (const t of e.changedTouches) {
        if (t.identifier === joy.id) {
          joy.id = null; joy.dx = 0; joy.dy = 0;
          joyKnob.style.transform = 'translate(0px, 0px)';
        }
      }
    };
    joyZone.addEventListener('touchend', resetJoy);
    joyZone.addEventListener('touchcancel', resetJoy);

    canvas.addEventListener('touchstart', e => {
      if (look.id !== null) return;
      const t = e.changedTouches[0];
      look.id = t.identifier;
      look.lastX = t.clientX;
      look.lastY = t.clientY;
    }, { passive: true });

    canvas.addEventListener('touchmove', e => {
      for (const t of e.changedTouches) {
        if (t.identifier === look.id) {
          const dx = t.clientX - look.lastX;
          const dy = t.clientY - look.lastY;
          look.lastX = t.clientX;
          look.lastY = t.clientY;
          player.yaw -= dx * 0.0055;
          player.pitch = Math.max(-1.05, Math.min(1.05, player.pitch - dy * 0.0045));
        }
      }
    }, { passive: true });

    const endLook = e => {
      for (const t of e.changedTouches) {
        if (t.identifier === look.id) look.id = null;
      }
    };
    canvas.addEventListener('touchend', endLook);
    canvas.addEventListener('touchcancel', endLook);

    canvas.addEventListener('mousedown', e => {
      look.mouseDown = true;
      look.lastX = e.clientX;
      look.lastY = e.clientY;
    });
    window.addEventListener('mousemove', e => {
      if (!look.mouseDown || paused) return;
      const dx = e.clientX - look.lastX;
      const dy = e.clientY - look.lastY;
      look.lastX = e.clientX;
      look.lastY = e.clientY;
      player.yaw -= dx * 0.005;
      player.pitch = Math.max(-1.05, Math.min(1.05, player.pitch - dy * 0.004));
    });
    window.addEventListener('mouseup', () => { look.mouseDown = false; });
  }

  function isBlocked(nx, nz) {
    if (nx < -3.1 || nx > 3.1 || nz < -3.1 || nz > 3.1) return true;
    for (let i = 0; i < colliders.length; i++) {
      const c = colliders[i];
      if (nx > c.x1 && nx < c.x2 && nz > c.z1 && nz < c.z2) return true;
    }
    return false;
  }

  function checkStations() {
    if (fight) return;
    let best = null;
    let bestDist = 999;

    for (let i = 0; i < stations.length; i++) {
      const s = stations[i];
      const d = Math.hypot(player.x - s.x, player.z - s.z);
      if (d < s.r && d < bestDist) {
        best = s;
        bestDist = d;
      }
    }

    const bestId = best ? best.id : null;
    if (bestId !== activeStation) {
      activeStation = bestId;
      const btn = document.getElementById('interact-btn');
      const cross = document.getElementById('crosshair');
      if (best) {
        let lbl = best.label;
        if (best.id === 'shelf' && typeof state !== 'undefined') {
          lbl = `📱 Витрина с телефонами (${state.ownedPhones.length}/${PHONES_CATALOG.length})`;
        } else if (best.id === 'door' && typeof state !== 'undefined') {
          const canFightToday = getTotalDebt() > 0 && state.lastRaidDay < state.day;
          lbl = canFightToday ? '🚪 Открыть дверь коллекторам (Бой!)' : '🚪 Посмотреть в глазок';
        }
        btn.textContent = lbl;
        btn.classList.remove('hidden');
        cross.classList.add('active');
      } else {
        btn.classList.add('hidden');
        cross.classList.remove('active');
      }
    }
  }

  // ==================== ГЛАВНЫЙ ЦИКЛ 3D ====================

  let lastTime = performance.now();

  function animate(now) {
    requestAnimationFrame(animate);
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;

    if (paused) return;

    const fwd = -joy.dy;
    const strafe = joy.dx;
    const speed = fight ? 2.9 : 2.6;

    if (Math.abs(fwd) > 0.05 || Math.abs(strafe) > 0.05) {
      const vx = (-Math.sin(player.yaw) * fwd + Math.cos(player.yaw) * strafe) * speed * dt;
      const vz = (-Math.cos(player.yaw) * fwd - Math.sin(player.yaw) * strafe) * speed * dt;

      if (!isBlocked(player.x + vx, player.z)) player.x += vx;
      if (!isBlocked(player.x, player.z + vz)) player.z += vz;
      player.bob += dt * 9;
    }

    for (let i = 0; i < pcFans.length; i++) {
      pcFans[i].rotation.z -= dt * 7;
    }

    if (fight) updateFightAI(dt);
    if (sparks.length > 0) updateSparks(dt);

    let sx = 0, sy = 0;
    if (shakeTimer > 0) {
      shakeTimer -= dt;
      sx = (Math.random() - 0.5) * 0.06;
      sy = (Math.random() - 0.5) * 0.06;
    }

    camera.position.set(player.x + sx, player.y + Math.sin(player.bob) * 0.022 + sy, player.z);
    camera.rotation.y = player.yaw;
    camera.rotation.x = player.pitch;

    checkStations();
    renderer.render(scene, camera);
  }

  function init() {
    if (typeof THREE === 'undefined') {
      console.error('Three.js не загружен');
      return;
    }
    const canvas = document.getElementById('room-canvas');
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0b1120);
    scene.fog = new THREE.Fog(0x0b1120, 8.5, 16);

    camera = new THREE.PerspectiveCamera(68, window.innerWidth / window.innerHeight, 0.06, 24);
    camera.rotation.order = 'YXZ';
    scene.add(camera);

    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.outputEncoding = THREE.sRGBEncoding;

    const env = createEnvMap();
    if (env) scene.environment = env;

    buildRoom();
    buildFists();
    bindControls();
    initialized = true;

    window.addEventListener('resize', () => {
      if (!camera || !renderer) return;
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    });

    requestAnimationFrame(animate);
  }

  return {
    init,
    syncShelf,
    updateLighting,
    startFight,
    playerPunch,
    playerHeavy,
    playerBlock,
    isFightActive() { return !!fight; },
    cancelFight() {
      if (fight) {
        if (fight.model && fight.model.group) scene.remove(fight.model.group);
        fight = null;
        if (fistsGroup) fistsGroup.visible = false;
        document.getElementById('fight-hud').classList.add('hidden');
        document.getElementById('fight-warn').classList.add('hidden');
        document.getElementById('open-phone-btn').classList.remove('hidden');
        document.getElementById('crosshair').classList.remove('combat');
      }
    },
    setPaused(val) {
      paused = val;
      if (!val) {
        joy.id = null; joy.dx = 0; joy.dy = 0;
        const knob = document.getElementById('joy-knob');
        if (knob) knob.style.transform = 'translate(0px, 0px)';
        lastTime = performance.now();
      }
    },
    getStation() { return activeStation; }
  };
})();
