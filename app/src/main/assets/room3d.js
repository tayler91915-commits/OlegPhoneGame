// ==================== 3D КОМНАТА ОЛЕГА (Three.js) ====================

const Room3D = (() => {
  let scene, camera, renderer;
  let shelfPhonesGroup = null;
  let pcFans = [];
  let windowSkyMat = null;
  let ceilingLight = null;
  let initialized = false;
  let paused = false;

  // Игрок
  const player = {
    x: 0.3,
    y: 1.55,
    z: 1.25,
    yaw: 0.12,
    pitch: -0.05,
    bob: 0
  };

  // Коллизии мебели (xmin, xmax, zmin, zmax)
  const colliders = [
    { x1: -2.45, x2: 0.65, z1: -3.6, z2: -2.05 }, // Компьютерный стол и кресло
    { x1: 2.65,  x2: 3.6,  z1: -1.85, z2: 1.45 }, // 3D полка с телефонами
    { x1: -3.6,  x2: -2.15, z1: -0.85, z2: 1.95 }, // Диван
    { x1: -1.85, x2: -0.95, z1: 0.1,   z2: 1.1 },  // Журнальный столик
    { x1: -3.6,  x2: -2.2,  z1: 2.2,   z2: 3.6 },  // Шкаф
    { x1: 2.5,   x2: 3.6,   z1: 2.4,   z2: 3.6 }   // Торшер и тумба
  ];

  // Интерактивные зоны
  const stations = [
    { id: 'pc',    x: -0.9, z: -2.35, r: 1.9, label: '💻 Сесть за ПК (ВайбКод)' },
    { id: 'shelf', x: 2.75, z: -0.2,  r: 2.1, label: '📱 Полка с телефонами' },
    { id: 'sofa',  x: -2.2, z: 0.55,  r: 1.8, label: '🛋️ Отдохнуть на диване (-20% стресса)' },
    { id: 'door',  x: 0.35, z: 3.25,  r: 1.5, label: '🚪 Посмотреть в глазок' }
  ];

  let activeStation = null;

  // Управление (мультитач джойстик + обзор)
  const joy = { id: null, dx: 0, dy: 0, cx: 0, cy: 0, maxR: 38 };
  const look = { id: null, lastX: 0, lastY: 0, mouseDown: false };

  // Общие геометрии для 3D-телефонов на полке
  let geoCache = null;

  // ==================== ПРОЦЕДУРНЫЕ ТЕКСТУРЫ ====================

  function makeWoodTexture() {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 256;
    const g = c.getContext('2d');
    g.fillStyle = '#4a3525';
    g.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y += 32) {
      g.fillStyle = y % 64 === 0 ? '#523b29' : '#453021';
      g.fillRect(0, y, 256, 30);
      g.fillStyle = '#2d1e14';
      g.fillRect(0, y + 30, 256, 2);
      g.fillRect((y * 3) % 256, y, 2, 32);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(5, 5);
    return tex;
  }

  function makeRugTexture() {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 256;
    const g = c.getContext('2d');
    g.fillStyle = '#1e293b';
    g.fillRect(0, 0, 256, 256);
    g.strokeStyle = '#38bdf8';
    g.lineWidth = 10;
    g.strokeRect(14, 14, 228, 228);
    g.strokeStyle = '#6366f1';
    g.lineWidth = 4;
    g.strokeRect(34, 34, 188, 188);
    g.fillStyle = 'rgba(56,189,248,0.18)';
    g.beginPath();
    g.moveTo(128, 48); g.lineTo(208, 128); g.lineTo(128, 208); g.lineTo(48, 128);
    g.closePath();
    g.fill();
    return new THREE.CanvasTexture(c);
  }

  function makeMonitorTexture() {
    const c = document.createElement('canvas');
    c.width = 512; c.height = 256;
    const g = c.getContext('2d');
    g.fillStyle = '#020617';
    g.fillRect(0, 0, 512, 256);
    g.fillStyle = '#0f172a';
    g.fillRect(0, 0, 512, 34);
    g.fillStyle = '#38bdf8';
    g.font = 'bold 18px monospace';
    g.fillText('VibeCode IDE v3.5 — ПК Олега', 16, 23);

    const lines = [
      '> prompt: "закрыть все кредиты за ночь"',
      'AI: Генерирую 14 000 строк кода...',
      'const salary = await deployToProd();',
      'WARNING: 0 ошибок (тесты удалены)',
      'git push --force origin main',
      'STATUS: Готово к покупке флагманов!'
    ];
    g.font = '15px monospace';
    lines.forEach((ln, i) => {
      g.fillStyle = i % 2 === 0 ? '#4ade80' : '#94a3b8';
      g.fillText(ln, 16, 68 + i * 28);
    });
    return new THREE.CanvasTexture(c);
  }

  function makePosterTexture(bg, accent, line1, line2) {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 320;
    const g = c.getContext('2d');
    g.fillStyle = bg;
    g.fillRect(0, 0, 256, 320);
    g.strokeStyle = accent;
    g.lineWidth = 10;
    g.strokeRect(12, 12, 232, 296);
    g.fillStyle = '#ffffff';
    g.font = 'bold 30px sans-serif';
    g.textAlign = 'center';
    g.fillText(line1, 128, 138);
    g.fillStyle = accent;
    g.font = 'bold 26px sans-serif';
    g.fillText(line2, 128, 190);
    return new THREE.CanvasTexture(c);
  }

  function makeSignTexture(text) {
    const c = document.createElement('canvas');
    c.width = 512; c.height = 64;
    const g = c.getContext('2d');
    g.fillStyle = '#0f172a';
    g.fillRect(0, 0, 512, 64);
    g.strokeStyle = '#38bdf8';
    g.lineWidth = 4;
    g.strokeRect(4, 4, 504, 56);
    g.fillStyle = '#38bdf8';
    g.font = 'bold 26px sans-serif';
    g.textAlign = 'center';
    g.fillText(text, 256, 42);
    return new THREE.CanvasTexture(c);
  }

  // ==================== ПОСТРОЕНИЕ КОМНАТЫ ====================

  function addBox(w, h, d, color, x, y, z, opts = {}) {
    const mat = new THREE.MeshStandardMaterial({
      color,
      roughness: opts.roughness !== undefined ? opts.roughness : 0.75,
      metalness: opts.metalness !== undefined ? opts.metalness : 0.1,
      emissive: opts.emissive || 0x000000,
      emissiveIntensity: opts.emissiveIntensity || 0,
      transparent: !!opts.transparent,
      opacity: opts.opacity !== undefined ? opts.opacity : 1,
      map: opts.map || null
    });
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    mesh.position.set(x, y, z);
    if (opts.rx) mesh.rotation.x = opts.rx;
    if (opts.ry) mesh.rotation.y = opts.ry;
    if (opts.rz) mesh.rotation.z = opts.rz;
    scene.add(mesh);
    return mesh;
  }

  function buildRoom() {
    // Пол
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(7.2, 7.2),
      new THREE.MeshStandardMaterial({ map: makeWoodTexture(), roughness: 0.8 })
    );
    floor.rotation.x = -Math.PI / 2;
    scene.add(floor);

    // Ковёр в центре
    const rug = new THREE.Mesh(
      new THREE.PlaneGeometry(3.0, 2.4),
      new THREE.MeshStandardMaterial({ map: makeRugTexture(), roughness: 0.95 })
    );
    rug.rotation.x = -Math.PI / 2;
    rug.position.set(0.1, 0.01, 0.4);
    scene.add(rug);

    // Потолок
    addBox(7.2, 0.1, 7.2, 0x1e2536, 0, 3.15, 0);

    // Стены
    const wallColor = 0x242c40;
    addBox(7.2, 3.1, 0.12, wallColor, 0, 1.55, -3.6); // Север (комп и окно)
    addBox(7.2, 3.1, 0.12, wallColor, 0, 1.55,  3.6); // Юг (дверь)
    addBox(0.12, 3.1, 7.2, 0x1f273a, -3.6, 1.55, 0);  // Запад (диван)
    addBox(0.12, 3.1, 7.2, 0x1f273a,  3.6, 1.55, 0);  // Восток (полка)

    // Плинтусы
    addBox(7.2, 0.1, 0.15, 0x0f172a, 0, 0.05, -3.55);
    addBox(7.2, 0.1, 0.15, 0x0f172a, 0, 0.05,  3.55);
    addBox(0.15, 0.1, 7.2, 0x0f172a, -3.55, 0.05, 0);
    addBox(0.15, 0.1, 7.2, 0x0f172a,  3.55, 0.05, 0);

    // Неоновая RGB-лента под потолком
    addBox(7.0, 0.04, 0.04, 0x38bdf8, 0, 3.04, -3.52, { emissive: 0x38bdf8, emissiveIntensity: 1.4 });
    addBox(0.04, 0.04, 7.0, 0xa855f7, 3.52, 3.04, 0, { emissive: 0xa855f7, emissiveIntensity: 1.4 });

    // Потолочный светильник
    addBox(0.9, 0.08, 0.9, 0xf8fafc, 0, 3.06, 0, { emissive: 0xfff7ed, emissiveIntensity: 0.9 });

    // ==================== КОМПЬЮТЕРНЫЙ СТОЛ И ПК ====================
    // Столешница и ножки
    addBox(2.4, 0.08, 0.95, 0x1e293b, -0.9, 0.76, -3.05, { roughness: 0.4, metalness: 0.2 });
    addBox(0.08, 0.76, 0.85, 0x0f172a, -2.02, 0.38, -3.05);
    addBox(0.08, 0.76, 0.85, 0x0f172a,  0.22, 0.38, -3.05);
    // Подсветка за столом
    addBox(2.2, 0.04, 0.03, 0x06b6d4, -0.9, 0.74, -3.52, { emissive: 0x06b6d4, emissiveIntensity: 1.8 });

    // Широкий монитор
    addBox(1.12, 0.56, 0.05, 0x090d16, -1.1, 1.24, -3.28);
    const screen = new THREE.Mesh(
      new THREE.PlaneGeometry(1.04, 0.48),
      new THREE.MeshBasicMaterial({ map: makeMonitorTexture() })
    );
    screen.position.set(-1.1, 1.24, -3.25);
    scene.add(screen);
    addBox(0.14, 0.24, 0.08, 0x334155, -1.1, 0.9, -3.32);
    addBox(0.42, 0.03, 0.24, 0x334155, -1.1, 0.81, -3.28);

    // Системный блок ПК (справа на столе)
    addBox(0.28, 0.54, 0.52, 0x0f172a, -0.05, 1.07, -3.05, { metalness: 0.4, roughness: 0.35 });
    // Прозрачная стенка корпуса
    addBox(0.02, 0.44, 0.42, 0x38bdf8, -0.195, 1.07, -3.05, { transparent: true, opacity: 0.22 });
    // 3 крутящихся RGB вентилятора на передней панели ПК
    const fanColors = [0x38bdf8, 0xa855f7, 0x34d399];
    pcFans = [];
    for (let i = 0; i < 3; i++) {
      const fan = new THREE.Mesh(
        new THREE.BoxGeometry(0.13, 0.13, 0.02),
        new THREE.MeshBasicMaterial({ color: fanColors[i] })
      );
      fan.position.set(-0.05, 0.92 + i * 0.15, -2.785);
      scene.add(fan);
      pcFans.push(fan);
    }

    // Коврик, клавиатура, мышка, кружка кофе
    addBox(0.95, 0.01, 0.36, 0x0b1120, -1.1, 0.805, -2.85);
    addBox(0.48, 0.025, 0.16, 0x1e293b, -1.2, 0.82, -2.85, { emissive: 0x3b82f6, emissiveIntensity: 0.5 });
    addBox(0.07, 0.03, 0.11, 0x334155, -0.78, 0.82, -2.85, { emissive: 0x38bdf8, emissiveIntensity: 0.4 });
    // Кружка кофе
    const mug = new THREE.Mesh(
      new THREE.CylinderGeometry(0.045, 0.04, 0.1, 14),
      new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.4 })
    );
    mug.position.set(-1.82, 0.85, -2.85);
    scene.add(mug);

    // Геймерское кресло
    addBox(0.62, 0.1, 0.58, 0x1e293b, -1.1, 0.48, -2.25);
    addBox(0.56, 0.85, 0.1, 0x1e293b, -1.1, 0.92, -2.0);
    addBox(0.44, 0.72, 0.12, 0x2563eb, -1.1, 0.92, -2.02);
    const chairPole = new THREE.Mesh(
      new THREE.CylinderGeometry(0.04, 0.04, 0.44, 10),
      new THREE.MeshStandardMaterial({ color: 0x0f172a })
    );
    chairPole.position.set(-1.1, 0.24, -2.25);
    scene.add(chairPole);
    addBox(0.55, 0.04, 0.55, 0x0f172a, -1.1, 0.04, -2.25);

    // ==================== ОКНО (СЕВЕРНАЯ СТЕНА СПРАВА) ====================
    addBox(1.85, 1.55, 0.12, 0xe2e8f0, 1.65, 1.75, -3.52);
    windowSkyMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
    const skyPlane = new THREE.Mesh(new THREE.PlaneGeometry(1.66, 1.36), windowSkyMat);
    skyPlane.position.set(1.65, 1.75, -3.45);
    scene.add(skyPlane);
    // Перекладина рамы и подоконник
    addBox(0.06, 1.45, 0.14, 0xe2e8f0, 1.65, 1.75, -3.49);
    addBox(1.98, 0.06, 0.28, 0xf1f5f9, 1.65, 0.98, -3.43);
    // Кактус на подоконнике
    const pot = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08, 0.06, 0.14, 12),
      new THREE.MeshStandardMaterial({ color: 0xb45309 })
    );
    pot.position.set(2.2, 1.08, -3.42);
    scene.add(pot);
    const cactus = new THREE.Mesh(
      new THREE.CylinderGeometry(0.05, 0.05, 0.24, 10),
      new THREE.MeshStandardMaterial({ color: 0x16a34a })
    );
    cactus.position.set(2.2, 1.24, -3.42);
    scene.add(cactus);

    // ==================== 3D ПОЛКА С ТЕЛЕФОНАМИ (ВОСТОЧНАЯ СТЕНА) ====================
    // Каркас стеллажа (x = 3.28, z от -1.6 до +1.2)
    addBox(0.46, 2.38, 2.86, 0x0f172a, 3.3, 1.19, -0.2, { roughness: 0.4, metalness: 0.3 });
    // Задняя стенка внутри витрины
    addBox(0.04, 2.26, 2.74, 0x162036, 3.49, 1.19, -0.2);
    // Вывеска сверху стеллажа
    const sign = new THREE.Mesh(
      new THREE.PlaneGeometry(2.2, 0.28),
      new THREE.MeshBasicMaterial({ map: makeSignTexture('ПОЛКА ОЛЕГА • GOOFISH') })
    );
    sign.rotation.y = -Math.PI / 2;
    sign.position.set(3.06, 2.48, -0.2);
    scene.add(sign);

    // 6 полок + светодиодные полосы
    const shelfYs = [0.34, 0.68, 1.02, 1.36, 1.70, 2.04];
    shelfYs.forEach(sy => {
      addBox(0.44, 0.035, 2.74, 0x334155, 3.27, sy, -0.2, { metalness: 0.35, roughness: 0.3 });
      addBox(0.02, 0.015, 2.7, 0x38bdf8, 3.07, sy - 0.02, -0.2, { emissive: 0x38bdf8, emissiveIntensity: 1.0 });
    });

    // Группа для 3D моделей купленных смартфонов
    shelfPhonesGroup = new THREE.Group();
    scene.add(shelfPhonesGroup);

    // ==================== ЗНАМЕНИТЫЙ ДИВАН ОЛЕГА (ЗАПАДНАЯ СТЕНА) ====================
    addBox(1.05, 0.42, 2.45, 0x334155, -2.95, 0.23, 0.55, { roughness: 0.9 });
    addBox(0.24, 0.85, 2.45, 0x1e293b, -3.38, 0.58, 0.55, { roughness: 0.9 });
    addBox(1.05, 0.6, 0.22, 0x1e293b, -2.95, 0.35, -0.62);
    addBox(1.05, 0.6, 0.22, 0x1e293b, -2.95, 0.35,  1.72);
    // Подушки
    addBox(0.22, 0.34, 0.42, 0x0ea5e9, -3.14, 0.58, -0.1, { rz: 0.2 });
    addBox(0.22, 0.34, 0.42, 0xf59e0b, -3.14, 0.58,  1.15, { rz: 0.2 });

    // Журнальный столик с коробкой пиццы
    addBox(0.75, 0.05, 0.9, 0x78350f, -1.4, 0.42, 0.6);
    addBox(0.06, 0.42, 0.06, 0x1e293b, -1.72, 0.21, 0.2);
    addBox(0.06, 0.42, 0.06, 0x1e293b, -1.08, 0.21, 0.2);
    addBox(0.06, 0.42, 0.06, 0x1e293b, -1.72, 0.21, 1.0);
    addBox(0.06, 0.42, 0.06, 0x1e293b, -1.08, 0.21, 1.0);
    // Коробка пиццы
    addBox(0.38, 0.05, 0.38, 0xfef3c7, -1.4, 0.47, 0.58, { ry: 0.25 });

    // ==================== ШКАФ, ТОРШЕР, ПОСТЕРЫ, ДВЕРЬ ====================
    // Шкаф в углу
    addBox(0.95, 2.25, 1.1, 0x3b2f2f, -3.0, 1.12, 2.95);
    addBox(0.03, 0.35, 0.03, 0xe2e8f0, -2.51, 1.2, 2.8);
    addBox(0.03, 0.35, 0.03, 0xe2e8f0, -2.51, 1.2, 3.1);

    // Торшер в юго-восточном углу
    const lampPole = new THREE.Mesh(
      new THREE.CylinderGeometry(0.03, 0.04, 1.65, 10),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.6 })
    );
    lampPole.position.set(3.0, 0.82, 2.95);
    scene.add(lampPole);
    const lampShade = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.28, 0.34, 16),
      new THREE.MeshStandardMaterial({ color: 0xfde68a, emissive: 0xf59e0b, emissiveIntensity: 0.8 })
    );
    lampShade.position.set(3.0, 1.72, 2.95);
    scene.add(lampShade);

    // Входная дверь (Южная стена)
    addBox(1.15, 2.25, 0.14, 0x451a03, 0.35, 1.12, 3.52);
    addBox(0.14, 0.04, 0.18, 0xfbbf24, -0.05, 1.08, 3.45); // Ручка
    const peephole = new THREE.Mesh(
      new THREE.CylinderGeometry(0.025, 0.025, 0.16, 10),
      new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.8 })
    );
    peephole.rotation.x = Math.PI / 2;
    peephole.position.set(0.35, 1.58, 3.46);
    scene.add(peephole);

    // Постеры на стенах
    const poster1 = new THREE.Mesh(
      new THREE.PlaneGeometry(0.75, 0.95),
      new THREE.MeshBasicMaterial({ map: makePosterTexture('#0f172a', '#38bdf8', 'ВАЙБКОД', '24 / 7') })
    );
    poster1.position.set(-1.1, 2.15, -3.52);
    scene.add(poster1);

    const poster2 = new THREE.Mesh(
      new THREE.PlaneGeometry(0.85, 1.05),
      new THREE.MeshBasicMaterial({ map: makePosterTexture('#1e1b4b', '#f59e0b', '16:00', 'ПЕКИН') })
    );
    poster2.rotation.y = Math.PI / 2;
    poster2.position.set(-3.52, 1.9, 0.55);
    scene.add(poster2);

    // Освещение
    const hemi = new THREE.HemisphereLight(0xcbd5e1, 0x1e293b, 0.78);
    scene.add(hemi);

    ceilingLight = new THREE.PointLight(0xfff1d6, 1.05, 11);
    ceilingLight.position.set(0, 2.8, 0);
    scene.add(ceilingLight);

    const pcLight = new THREE.PointLight(0x38bdf8, 0.7, 5);
    pcLight.position.set(-0.9, 1.5, -2.5);
    scene.add(pcLight);

    const shelfLight = new THREE.PointLight(0x7dd3fc, 0.85, 5.5);
    shelfLight.position.set(2.3, 1.6, -0.2);
    scene.add(shelfLight);
  }

  // ==================== СИНХРОНИЗАЦИЯ 3D-ПОЛКИ С ТЕЛЕФОНАМИ ====================

  function initPhoneGeos() {
    if (geoCache) return;
    geoCache = {
      body:      new THREE.BoxGeometry(0.018, 0.19, 0.095),
      stand:     new THREE.BoxGeometry(0.09, 0.016, 0.09),
      aura:      new THREE.BoxGeometry(0.11, 0.012, 0.11),
      camCircle: new THREE.CylinderGeometry(0.028, 0.028, 0.008, 12),
      camSquare: new THREE.BoxGeometry(0.008, 0.044, 0.044),
      camStrip:  new THREE.BoxGeometry(0.008, 0.068, 0.022),
      camBar:    new THREE.BoxGeometry(0.008, 0.026, 0.088),
      camMat:    new THREE.MeshStandardMaterial({ color: 0x05070c, roughness: 0.25, metalness: 0.6 }),
      standMat:  new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5 }),
      flashMat:  new THREE.MeshBasicMaterial({ color: 0x38bdf8 }),
      mainMat:   new THREE.MeshBasicMaterial({ color: 0xfbbf24 })
    };
  }

  function syncShelf() {
    if (!initialized || !shelfPhonesGroup || typeof state === 'undefined') return;
    initPhoneGeos();

    while (shelfPhonesGroup.children.length > 0) {
      shelfPhonesGroup.remove(shelfPhonesGroup.children[0]);
    }

    const shelfYs = [0.34, 0.68, 1.02, 1.36, 1.70, 2.04];
    const perRow = 9;

    state.ownedPhones.forEach((phoneId, index) => {
      const p = PHONES_CATALOG.find(item => item.id === phoneId);
      if (!p) return;

      const row = Math.floor(index / perRow);
      if (row >= shelfYs.length) return;
      const col = index % perRow;

      const py = shelfYs[row] + 0.025;
      const pz = -1.36 + col * 0.29;
      const px = 3.24;

      const holder = new THREE.Group();
      holder.position.set(px, py, pz);

      const isFlashed = state.flashedPhones.includes(p.id);
      const isMain = state.activePhoneName === p.model;

      // Подставка (светится, если телефон прошит или выбран основным)
      const standMesh = new THREE.Mesh(
        isFlashed || isMain ? geoCache.aura : geoCache.stand,
        isMain ? geoCache.mainMat : (isFlashed ? geoCache.flashMat : geoCache.standMat)
      );
      standMesh.position.set(0, 0.008, 0);
      holder.add(standMesh);

      // Корпус смартфона (задней крышкой с камерой в комнату!)
      const bodyMat = new THREE.MeshStandardMaterial({
        color: p.color,
        roughness: 0.35,
        metalness: 0.35
      });
      const body = new THREE.Mesh(geoCache.body, bodyMat);
      body.position.set(0, 0.11, 0);
      body.rotation.z = -0.18;
      holder.add(body);

      // Блок камер на корпусе
      let cam;
      if (p.style === 'cam-circle') {
        cam = new THREE.Mesh(geoCache.camCircle, geoCache.camMat);
        cam.rotation.z = Math.PI / 2;
        cam.position.set(-0.011, 0.045, 0);
      } else if (p.style === 'cam-bar') {
        cam = new THREE.Mesh(geoCache.camBar, geoCache.camMat);
        cam.position.set(-0.011, 0.055, 0);
      } else if (p.style === 'cam-square') {
        cam = new THREE.Mesh(geoCache.camSquare, geoCache.camMat);
        cam.position.set(-0.011, 0.055, -0.02);
      } else {
        cam = new THREE.Mesh(geoCache.camStrip, geoCache.camMat);
        cam.position.set(-0.011, 0.045, -0.026);
      }
      body.add(cam);

      shelfPhonesGroup.add(holder);
    });

    if (paused && renderer && scene && camera) {
      renderer.render(scene, camera);
    }
  }

  function updateLighting(hour) {
    if (!initialized || !windowSkyMat || !ceilingLight) return;
    if (hour >= 7 && hour < 17) {
      windowSkyMat.color.setHex(0x60a5fa); // День
      ceilingLight.intensity = 1.05;
    } else if (hour >= 17 && hour < 21) {
      windowSkyMat.color.setHex(0xf97316); // Закат
      ceilingLight.intensity = 0.95;
    } else {
      windowSkyMat.color.setHex(0x0f172a); // Ночь
      ceilingLight.intensity = 0.85;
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
          joy.id = null;
          joy.dx = 0;
          joy.dy = 0;
          joyKnob.style.transform = 'translate(0px, 0px)';
        }
      }
    };
    joyZone.addEventListener('touchend', resetJoy);
    joyZone.addEventListener('touchcancel', resetJoy);

    // Поворот камеры свайпом по экрану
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

    // Мышка (на случай теста в браузере)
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
          lbl = `📱 Полка с телефонами (${state.ownedPhones.length}/${PHONES_CATALOG.length})`;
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

    // Движение от джойстика
    const fwd = -joy.dy;
    const strafe = joy.dx;
    const speed = 2.6;

    if (Math.abs(fwd) > 0.05 || Math.abs(strafe) > 0.05) {
      const vx = (-Math.sin(player.yaw) * fwd + Math.cos(player.yaw) * strafe) * speed * dt;
      const vz = (-Math.cos(player.yaw) * fwd - Math.sin(player.yaw) * strafe) * speed * dt;

      if (!isBlocked(player.x + vx, player.z)) player.x += vx;
      if (!isBlocked(player.x, player.z + vz)) player.z += vz;
      player.bob += dt * 9;
    }

    // Вращение RGB-вентиляторов ПК
    for (let i = 0; i < pcFans.length; i++) {
      pcFans[i].rotation.z += dt * 5;
    }

    camera.position.set(player.x, player.y + Math.sin(player.bob) * 0.025, player.z);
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

    camera = new THREE.PerspectiveCamera(68, window.innerWidth / window.innerHeight, 0.08, 25);
    camera.rotation.order = 'YXZ';

    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.setSize(window.innerWidth, window.innerHeight);

    buildRoom();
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
