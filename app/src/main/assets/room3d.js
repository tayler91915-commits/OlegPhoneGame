// ==================== РЕАЛИСТИЧНЫЙ 3D МИР ОЛЕГА v6.0 (Квартира + Двор + IT-Офис) ====================

const Room3D = (() => {
  let scene, camera, renderer;

  // Группы сцен (переключаются мгновенно)
  let aptRoot = null;
  let aptStructureGroup = null;
  let exteriorGroup = null;
  let pcRigGroup = null;
  let shelfPhonesGroup = null;
  let decorGroup = null;
  let deskFoodGroup = null;
  let petGroup = null;
  let guestGroup = null;
  let parkedCarAptGroup = null;

  let yardRoot = null;
  let yardCarGroup = null;

  let officeRoot = null;
  let officeJuniorsGroup = null;

  let weatherGroup = null;
  let weatherParticles = [];
  let weatherType = 'clear'; // clear | rain | storm | snow
  let lightningTimer = 6;

  // Интерактивные объекты квартиры
  let activePcScreen = null;
  let windowCasementPivot = null;
  let windowOpen = false;
  let windowOpenProgress = 0;
  let lightOn = true;
  let lightSwitchLever = null;

  let pcFans = [];
  let steamParticles = [];
  let trafficCars = [];
  let aquariumFish = [];
  let officeJuniors = [];

  let skyMat = null;
  let sunMesh = null;
  let starsGroup = null;
  let beaconLights = [];
  let sunLight = null;
  let ceilingLight = null;
  let pcGlowLight = null;
  let rgbAccentLight = null;
  let clockHourHand = null;
  let clockMinHand = null;
  let coffeeMugGroup = null;
  let coffeeSipAnim = 0;

  // 3D руки, телефон из кармана и взятый с полки телефон в руке
  let fistsGroup = null;
  let leftFist = null;
  let rightFist = null;
  let pocketPhoneGroup = null;
  let pocketPhoneProgress = 0;
  let heldPhoneGroup = null;
  let heldPhoneId = null;

  // 3D-кот
  let catData = null;
  // 3D-гость
  let guestData = null;

  let punchAnim = 0;
  let punchHand = 1;
  let shakeTimer = 0;

  let initialized = false;
  let paused = false;
  let cameraMode = 'walk'; // walk | pc | phone
  let locationMode = 'apt'; // apt | yard | office
  let currentAptLevel = -1;
  let currentHour = 10;
  let currentCarCfg = null;
  let currentDecor = { wallTint: '#ffffff', tv: false, aquarium: false, rgb: false };

  // Игрок
  const player = { x: 0.25, y: 1.56, z: 0.95, yaw: 0.15, pitch: -0.04, bob: 0 };
  const camCurrent = { x: 0.25, y: 1.56, z: 0.95, yaw: 0.15, pitch: -0.04 };

  // Коллизии по локациям
  const aptColliders = [
    { x1: -2.45, x2: 0.65, z1: -3.6,  z2: -2.05 }, // Стол и кресло
    { x1: 2.65,  x2: 3.6,  z1: -1.85, z2: 1.45  }, // 3D витрина с телефонами
    { x1: -3.6,  x2: -2.1, z1: -0.9,  z2: 2.0   }, // Диван
    { x1: -1.85, x2: -0.9, z1: 0.1,   z2: 1.05  }, // Столик
    { x1: -3.6,  x2: -2.2, z1: 2.2,   z2: 3.6   }, // Шкаф
    { x1: 2.45,  x2: 3.6,  z1: 2.35,  z2: 3.6   }  // Торшер и цветок
  ];

  const yardColliders = [
    { x1: -9.5, x2: 9.5,  z1: 3.8,   z2: 9.0  }, // Дом Олега
    { x1: -6.8, x2: -2.8, z1: -4.2,  z2: -1.8 }, // Ларёк шаурмы
    { x1: 1.8,  x2: 5.8,  z1: -4.4,  z2: -1.6 }  // Парковка с машиной
  ];

  const officeColliders = [
    { x1: -3.8, x2: -1.1, z1: -3.2, z2: -1.6 }, // Ряд столов 1
    { x1:  1.1, x2:  3.8, z1: -3.2, z2: -1.6 }, // Ряд столов 2
    { x1: -3.8, x2: -1.1, z1: -0.4, z2:  1.2 }, // Ряд столов 3
    { x1:  1.1, x2:  3.8, z1: -0.4, z2:  1.2 }  // Ряд столов 4
  ];

  let activeStation = null;

  const joy = { id: null, dx: 0, dy: 0, cx: 0, cy: 0, maxR: 36 };
  const look = { id: null, lastX: 0, lastY: 0, mouseDown: false };

  let phoneCache = null;
  const labelTexCache = {};
  let fight = null;

  // Векторы проекции 3D-экрана ПК
  const _corners = [];
  const _worldCenter = new THREE.Vector3();
  const _worldQuat = new THREE.Quaternion();
  const _worldNormal = new THREE.Vector3();

  // ==================== ПРОЕКЦИЯ РАБОЧЕГО СТОЛА ВНУТРЬ 3D-ЭКРАНА ПК ====================

  function getPcCameraTarget() {
    if (!activePcScreen || !activePcScreen.mesh) {
      return { x: -1.08, y: 1.2, z: -2.68, yaw: 0, pitch: 0 };
    }
    const mesh = activePcScreen.mesh;
    mesh.updateWorldMatrix(true, false);
    mesh.getWorldPosition(_worldCenter);
    mesh.getWorldQuaternion(_worldQuat);
    _worldNormal.set(0, 0, 1).applyQuaternion(_worldQuat).normalize();

    const vFovRad = THREE.MathUtils.degToRad(camera.fov);
    const tanHalfV = Math.tan(vFovRad / 2);
    const dForH = (activePcScreen.h / 0.78) / (2 * tanHalfV);
    const dForW = (activePcScreen.w / 0.74) / (2 * tanHalfV * camera.aspect);
    const dist = Math.max(dForH, dForW);

    return {
      x: _worldCenter.x + _worldNormal.x * dist,
      y: _worldCenter.y + _worldNormal.y * dist,
      z: _worldCenter.z + _worldNormal.z * dist,
      yaw: 0,
      pitch: activePcScreen.tiltX || 0
    };
  }

  function updatePcScreenOverlay(camDistToTarget) {
    const bezel = document.getElementById('pc-monitor-bezel');
    if (!bezel || cameraMode !== 'pc' || !activePcScreen || !activePcScreen.mesh) return;

    const mesh = activePcScreen.mesh;
    mesh.updateWorldMatrix(true, false);
    camera.updateMatrixWorld(true);

    const hw = activePcScreen.w / 2;
    const hh = activePcScreen.h / 2;
    if (_corners.length === 0) {
      for (let i = 0; i < 4; i++) _corners.push(new THREE.Vector3());
    }
    _corners[0].set(-hw,  hh, 0);
    _corners[1].set( hw,  hh, 0);
    _corners[2].set(-hw, -hh, 0);
    _corners[3].set( hw, -hh, 0);

    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    let behind = false;
    const vw = window.innerWidth;
    const vh = window.innerHeight;

    for (let i = 0; i < 4; i++) {
      _corners[i].applyMatrix4(mesh.matrixWorld);
      _corners[i].project(camera);
      if (_corners[i].z > 1) behind = true;
      const sx = (_corners[i].x * 0.5 + 0.5) * vw;
      const sy = (-_corners[i].y * 0.5 + 0.5) * vh;
      if (sx < minX) minX = sx;
      if (sx > maxX) maxX = sx;
      if (sy < minY) minY = sy;
      if (sy > maxY) maxY = sy;
    }

    const rectW = maxX - minX;
    const rectH = maxY - minY;
    if (behind || rectW < 60 || rectH < 40) {
      bezel.style.opacity = '0';
      return;
    }

    bezel.style.left = Math.round(minX) + 'px';
    bezel.style.top = Math.round(minY) + 'px';
    bezel.style.width = Math.round(rectW) + 'px';
    bezel.style.height = Math.round(rectH) + 'px';
    const alpha = Math.max(0, Math.min(1, 1 - (camDistToTarget - 0.12) / 0.55));
    bezel.style.opacity = alpha.toFixed(2);
  }

  // ==================== ХЕЛПЕРЫ ГЕОМЕТРИИ И ТЕКСТУР ====================

  function clearGroup(grp) {
    if (!grp) return;
    while (grp.children.length > 0) grp.remove(grp.children[0]);
  }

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

  function makeRoundedBoxGeo(w, h, d, r, bevel = 0.01) {
    const innerD = Math.max(0.002, d - bevel * 2);
    const geo = new THREE.ExtrudeGeometry(makeRoundedShape(w, h, r), {
      depth: innerD,
      bevelEnabled: bevel > 0,
      bevelThickness: bevel,
      bevelSize: bevel,
      bevelSegments: 2,
      curveSegments: 7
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
      grad.addColorStop(0, '#475569');
      grad.addColorStop(0.45, '#1e293b');
      grad.addColorStop(0.55, '#3b2b20');
      grad.addColorStop(1, '#0f172a');
      g.fillStyle = grad;
      g.fillRect(0, 0, 256, 128);
      g.fillStyle = '#fff7ed'; g.fillRect(108, 6, 40, 14);
      g.fillStyle = '#7dd3fc'; g.fillRect(28, 36, 46, 36);
      g.fillStyle = '#38bdf8'; g.fillRect(184, 24, 52, 10);
      const tex = new THREE.CanvasTexture(c);
      tex.mapping = THREE.EquirectangularReflectionMapping;
      tex.encoding = THREE.sRGBEncoding;
      const pmrem = new THREE.PMREMGenerator(renderer);
      const env = pmrem.fromEquirectangular(tex).texture;
      tex.dispose();
      pmrem.dispose();
      return env;
    } catch (e) { return null; }
  }

  function makeFloorTexture(style) {
    const c = document.createElement('canvas');
    c.width = 512; c.height = 512;
    const g = c.getContext('2d');

    if (style === 'soviet') {
      g.fillStyle = '#7c5836';
      g.fillRect(0, 0, 512, 512);
      for (let y = 0; y < 512; y += 32) {
        for (let x = 0; x < 512; x += 64) {
          g.fillStyle = ((x + y) / 32) % 2 === 0 ? '#6e4c2e' : '#85603c';
          g.fillRect(x, y, 62, 30);
          g.fillStyle = '#3d2817';
          g.fillRect(x, y + 30, 64, 2);
        }
      }
    } else if (style === 'marble') {
      g.fillStyle = '#181c26';
      g.fillRect(0, 0, 512, 512);
      g.strokeStyle = 'rgba(251, 191, 36, 0.22)';
      g.lineWidth = 3;
      for (let i = 0; i < 18; i++) {
        g.beginPath();
        g.moveTo((i * 83) % 512, 0);
        g.bezierCurveTo((i * 131) % 512, 180, (i * 59) % 512, 340, (i * 197) % 512, 512);
        g.stroke();
      }
      g.strokeStyle = 'rgba(255,255,255,0.14)';
      g.lineWidth = 2;
      for (let p = 0; p < 512; p += 128) {
        g.strokeRect(p, 0, 128, 512);
        g.strokeRect(0, p, 512, 128);
      }
    } else {
      const palettes = {
        studio:   ['#9b7a58', '#8d6d4d', '#a58462', '#826345'],
        loft:     ['#473123', '#3e291c', '#523828', '#352217'],
        business: ['#5c3f2b', '#513725', '#684831', '#483020']
      };
      const tones = palettes[style] || palettes.business;
      g.fillStyle = tones[0];
      g.fillRect(0, 0, 512, 512);
      for (let r = 0; r < 8; r++) {
        const y = r * 64;
        const off = (r % 2) * 140;
        for (let seg = -1; seg <= 2; seg++) {
          const x = seg * 256 + off;
          g.fillStyle = tones[(r + seg + 4) % tones.length];
          g.fillRect(x, y + 1, 254, 62);
          g.fillStyle = 'rgba(20,10,5,0.45)';
          g.fillRect(x, y, 256, 2);
          g.fillRect(x, y, 2, 64);
        }
      }
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(4, 4);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function makeWallTexture(style) {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 256;
    const g = c.getContext('2d');

    if (style === 'soviet') {
      g.fillStyle = '#c8bd9e';
      g.fillRect(0, 0, 256, 256);
      for (let x = 0; x < 256; x += 32) {
        g.fillStyle = 'rgba(130, 118, 86, 0.25)';
        g.fillRect(x, 0, 12, 256);
        g.fillStyle = 'rgba(92, 108, 74, 0.22)';
        for (let y = 16; y < 256; y += 32) {
          g.beginPath();
          g.moveTo(x + 22, y - 6); g.lineTo(x + 27, y); g.lineTo(x + 22, y + 6); g.lineTo(x + 17, y);
          g.closePath();
          g.fill();
        }
      }
    } else if (style === 'loft') {
      g.fillStyle = '#3b261f';
      g.fillRect(0, 0, 256, 256);
      const reds = ['#7c3526', '#6b2c20', '#8c3d2c', '#5e251b'];
      for (let r = 0; r < 16; r++) {
        const y = r * 16;
        const off = (r % 2) * 24;
        for (let bx = -1; bx < 7; bx++) {
          g.fillStyle = reds[(r * 3 + bx + 6) % reds.length];
          g.fillRect(bx * 48 + off + 2, y + 2, 44, 13);
        }
      }
    } else if (style === 'studio') {
      g.fillStyle = '#cbd5e1';
      g.fillRect(0, 0, 256, 256);
    } else if (style === 'marble') {
      g.fillStyle = '#141a29';
      g.fillRect(0, 0, 256, 256);
      g.fillStyle = 'rgba(251, 191, 36, 0.28)';
      g.fillRect(0, 0, 3, 256);
      g.fillRect(128, 0, 3, 256);
    } else {
      g.fillStyle = '#263044';
      g.fillRect(0, 0, 256, 256);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(4, 2);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function makeSovietCarpetTexture() {
    const c = document.createElement('canvas');
    c.width = 512; c.height = 320;
    const g = c.getContext('2d');
    g.fillStyle = '#7f1d1d';
    g.fillRect(0, 0, 512, 320);
    g.strokeStyle = '#d97706'; g.lineWidth = 14; g.strokeRect(14, 14, 484, 292);
    g.strokeStyle = '#fef3c7'; g.lineWidth = 4; g.strokeRect(32, 32, 448, 256);
    g.fillStyle = '#1e293b';
    g.beginPath(); g.moveTo(256, 70); g.lineTo(395, 160); g.lineTo(256, 250); g.lineTo(117, 160); g.closePath(); g.fill();
    g.fillStyle = '#d97706';
    g.beginPath(); g.moveTo(256, 102); g.lineTo(340, 160); g.lineTo(256, 218); g.lineTo(172, 160); g.closePath(); g.fill();
    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function makeModernRugTexture() {
    const c = document.createElement('canvas');
    c.width = 512; c.height = 512;
    const g = c.getContext('2d');
    g.fillStyle = '#1e293b';
    g.fillRect(0, 0, 512, 512);
    g.strokeStyle = '#38bdf8'; g.lineWidth = 5; g.strokeRect(36, 36, 440, 440);
    g.strokeStyle = 'rgba(255,255,255,0.16)'; g.lineWidth = 3;
    for (let i = 80; i <= 430; i += 70) { g.beginPath(); g.moveTo(36, i); g.lineTo(476, i); g.stroke(); }
    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function makeDesktopPreviewTex(subtitle, accent) {
    const c = document.createElement('canvas');
    c.width = 640; c.height = 340;
    const g = c.getContext('2d');
    const bg = g.createRadialGradient(130, 80, 20, 320, 170, 420);
    bg.addColorStop(0, '#172554'); bg.addColorStop(1, '#090d1a');
    g.fillStyle = bg; g.fillRect(0, 0, 640, 340);

    g.fillStyle = 'rgba(255,255,255,0.08)'; g.fillRect(20, 16, 600, 48);
    g.fillStyle = '#f8fafc'; g.font = 'bold 19px sans-serif'; g.fillText('OlegOS Desktop v6', 34, 42);
    g.fillStyle = '#94a3b8'; g.font = '12px sans-serif'; g.fillText(subtitle || 'Рабочий стол Олега', 34, 58);

    const cols = ['#3b82f6','#9333ea','#0ea5e9','#f59e0b','#84cc16','#f97316','#ef4444','#ec4899','#0284c7','#fb923c','#10b981','#14b8a6'];
    for (let i = 0; i < 12; i++) {
      const bx = 24 + (i % 6) * 100;
      const by = 80 + Math.floor(i / 6) * 98;
      g.fillStyle = 'rgba(255,255,255,0.06)'; g.fillRect(bx, by, 86, 82);
      g.fillStyle = cols[i]; g.fillRect(bx + 21, by + 14, 44, 44);
    }

    g.fillStyle = '#020617'; g.fillRect(0, 302, 640, 38);
    g.fillStyle = accent || '#38bdf8'; g.fillRect(14, 310, 74, 22);
    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function makeSideScreenTex(title, accent) {
    const c = document.createElement('canvas');
    c.width = 512; c.height = 280;
    const g = c.getContext('2d');
    g.fillStyle = '#070b14'; g.fillRect(0, 0, 512, 280);
    g.fillStyle = '#0f172a'; g.fillRect(0, 0, 512, 32);
    g.fillStyle = accent || '#38bdf8'; g.font = 'bold 16px monospace'; g.fillText(title, 14, 22);
    ['> ОлегТвич LIVE: 1 420 зрит.', '> Донат: +1 500 ₽ «ТОП!»', '> VibeCode: 0 багов', '> GooFish: лот найден', '> Пекин: 16:00:00'].forEach((ln, i) => {
      g.fillStyle = i % 2 === 0 ? '#4ade80' : '#cbd5e1';
      g.fillText(ln, 14, 68 + i * 38);
    });
    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function makeSignTexture(text, bgHex = '#090e1a', accent = '#38bdf8') {
    const c = document.createElement('canvas');
    c.width = 512; c.height = 72;
    const g = c.getContext('2d');
    g.fillStyle = bgHex; g.fillRect(0, 0, 512, 72);
    g.strokeStyle = accent; g.lineWidth = 4; g.strokeRect(4, 4, 504, 64);
    g.fillStyle = '#f8fafc'; g.font = 'bold 26px sans-serif'; g.textAlign = 'center';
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
    g.fillStyle = isFlashed ? '#082f49' : '#0f172a'; g.fillRect(0, 0, 256, 64);
    g.strokeStyle = isFlashed ? '#38bdf8' : 'rgba(255,255,255,0.35)'; g.lineWidth = 4; g.strokeRect(2, 2, 252, 60);
    let shortName = modelName.replace('Samsung ', '').replace('Google ', '').replace('OnePlus ', '1+ ').replace('Huawei ', '');
    if (shortName.length > 16) shortName = shortName.slice(0, 15) + '…';
    g.fillStyle = isFlashed ? '#7dd3fc' : '#f8fafc'; g.font = 'bold 22px sans-serif'; g.textAlign = 'center';
    g.fillText(shortName, 128, 40);
    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    labelTexCache[key] = tex;
    return tex;
  }

  function makeBuildingFacadeTex(kind) {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 512;
    const g = c.getContext('2d');
    if (kind === 'soviet') {
      g.fillStyle = '#8b8d87'; g.fillRect(0, 0, 256, 512);
      for (let y = 0; y < 512; y += 64) {
        for (let x = 18; x < 240; x += 60) {
          g.fillStyle = ((x * 3 + y * 5) % 7) > 2 ? '#fef08a' : '#1e293b';
          g.fillRect(x, y + 14, 34, 36);
        }
      }
    } else if (kind === 'city') {
      const grad = g.createLinearGradient(0, 0, 256, 512);
      grad.addColorStop(0, '#0f2942'); grad.addColorStop(0.5, '#1e3a5f'); grad.addColorStop(1, '#0b1829');
      g.fillStyle = grad; g.fillRect(0, 0, 256, 512);
      for (let y = 8; y < 512; y += 18) {
        for (let x = 8; x < 248; x += 24) {
          g.fillStyle = ((x * 7 + y * 11) % 5) !== 0 ? 'rgba(186, 230, 253, 0.72)' : 'rgba(15, 23, 42, 0.65)';
          g.fillRect(x, y, 18, 11);
        }
      }
    } else {
      g.fillStyle = kind === 'loft' ? '#5c3b2e' : '#334155'; g.fillRect(0, 0, 256, 512);
      for (let y = 16; y < 500; y += 44) {
        for (let x = 16; x < 240; x += 48) {
          g.fillStyle = ((x * 5 + y * 3) % 6) > 1 ? '#fde68a' : '#0f172a';
          g.fillRect(x, y, 30, 26);
        }
      }
    }
    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function makeClockFaceTexture() {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 256;
    const g = c.getContext('2d');
    g.fillStyle = '#f8fafc'; g.beginPath(); g.arc(128, 128, 122, 0, Math.PI * 2); g.fill();
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      g.strokeStyle = i % 3 === 0 ? '#0f172a' : '#64748b'; g.lineWidth = i % 3 === 0 ? 6 : 3;
      g.beginPath();
      g.moveTo(128 + Math.cos(a) * 94, 128 + Math.sin(a) * 94);
      g.lineTo(128 + Math.cos(a) * 112, 128 + Math.sin(a) * 112);
      g.stroke();
    }
    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  // ==================== 3D МОДЕЛЬ МАШИНЫ (ДЛЯ ВИДА ИЗ ОКНА И ДВОРА) ====================

  function buildCarMesh(carCfg) {
    const car = new THREE.Group();
    const isSuv = carCfg.shape === 'suv';
    const isSport = carCfg.shape === 'sport';
    const bodyMat = new THREE.MeshPhysicalMaterial({
      color: carCfg.color || 0xef4444,
      roughness: 0.22,
      metalness: 0.55,
      clearcoat: 1.0
    });
    const glassMat = new THREE.MeshPhysicalMaterial({ color: 0x0f172a, roughness: 0.1, metalness: 0.5, clearcoat: 1 });
    const wheelMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.85 });
    const rimMat   = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.9, roughness: 0.2 });
    const headMat  = new THREE.MeshBasicMaterial({ color: 0xfef9c3 });
    const tailMat  = new THREE.MeshBasicMaterial({ color: 0xef4444 });

    const chassisH = isSuv ? 0.62 : (isSport ? 0.40 : 0.48);
    const chassisW = isSport ? 2.25 : 2.05;
    const chassis = new THREE.Mesh(makeRoundedBoxGeo(chassisW, chassisH, 1.02, 0.1, 0.03), bodyMat);
    chassis.position.y = 0.22 + chassisH / 2;
    car.add(chassis);

    const cabW = isSuv ? 1.48 : (isSport ? 0.98 : 1.15);
    const cabH = isSuv ? 0.54 : (isSport ? 0.34 : 0.42);
    const cabin = new THREE.Mesh(makeRoundedBoxGeo(cabW, cabH, 0.9, 0.09, 0.025), isSuv ? bodyMat : glassMat);
    cabin.position.set(isSuv ? -0.15 : -0.05, 0.22 + chassisH + cabH / 2 - 0.04, 0);
    car.add(cabin);

    if (isSuv) {
      const winBand = new THREE.Mesh(new THREE.BoxGeometry(cabW + 0.02, cabH * 0.58, 0.92), glassMat);
      winBand.position.copy(cabin.position);
      car.add(winBand);
    }

    if (isSport) {
      const spoiler = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.04, 0.98), bodyMat);
      spoiler.position.set(-chassisW / 2 + 0.1, 0.22 + chassisH + 0.14, 0);
      car.add(spoiler);
    }

    const wxOff = chassisW * 0.32;
    [[-wxOff, -0.52], [wxOff, -0.52], [-wxOff, 0.52], [wxOff, 0.52]].forEach(([wx, wz]) => {
      const w = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.13, 14), wheelMat);
      w.rotation.x = Math.PI / 2;
      w.position.set(wx, 0.22, wz);
      const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.14, 12), rimMat);
      rim.rotation.x = Math.PI / 2;
      rim.position.set(wx, 0.22, wz);
      car.add(w, rim);
    });

    [-0.32, 0.32].forEach(fz => {
      const hl = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.14, 0.22), headMat);
      hl.position.set(chassisW / 2, 0.24 + chassisH * 0.55, fz);
      const tl = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.14, 0.22), tailMat);
      tl.position.set(-chassisW / 2, 0.24 + chassisH * 0.55, fz);
      car.add(hl, tl);
    });

    return car;
  }

  function syncCar(carCfg) {
    currentCarCfg = carCfg || null;
    if (!initialized) return;

    clearGroup(parkedCarAptGroup);
    clearGroup(yardCarGroup);
    if (!currentCarCfg) return;

    // 1. Машина под окном квартиры
    const groundY = currentAptLevel >= 4 ? -6.5 : (currentAptLevel === 3 ? -3.0 : -0.6);
    const carApt = buildCarMesh(currentCarCfg);
    carApt.position.set(2.2, groundY, -6.4);
    carApt.rotation.y = 0.22;
    parkedCarAptGroup.add(carApt);

    // 2. Та же машина припаркована в 3D-дворе!
    const carYard = buildCarMesh(currentCarCfg);
    carYard.position.set(3.8, 0, -3.0);
    carYard.rotation.y = -0.35;
    yardCarGroup.add(carYard);
  }

  // ==================== 3D РУКИ, ТЕЛЕФОН ИЗ КАРМАНА И ТЕЛЕФОН В РУКЕ ====================

  function buildCameraAttachments() {
    fistsGroup = new THREE.Group();
    const skinMat = new THREE.MeshStandardMaterial({ color: 0xebb98f, roughness: 0.55 });
    const sleeveMat = new THREE.MeshStandardMaterial({ color: 0x1e3a8a, roughness: 0.8 });
    const watchBandMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.4, metalness: 0.4 });
    const watchFaceMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0ea5e9, emissiveIntensity: 0.6 });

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

    // 3D-телефон из кармана (появляется, когда Олег открывает меню телефона)
    pocketPhoneGroup = new THREE.Group();
    const metalFrame = new THREE.Mesh(
      makeRoundedBoxGeo(0.36, 0.20, 0.016, 0.024, 0.004),
      new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.9, roughness: 0.2 })
    );
    const screenGlow = new THREE.Mesh(
      new THREE.PlaneGeometry(0.33, 0.175),
      new THREE.MeshBasicMaterial({ color: 0x1e3a8a })
    );
    screenGlow.position.z = 0.009;
    pocketPhoneGroup.add(metalFrame, screenGlow);

    [-1, 1].forEach(side => {
      const hand = new THREE.Group();
      const palm = new THREE.Mesh(makeRoundedBoxGeo(0.05, 0.09, 0.045, 0.016, 0.008), skinMat);
      palm.position.set(side * 0.195, -0.03, 0.005);
      const forearm = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.042, 0.25, 12), sleeveMat);
      forearm.rotation.z = side * 0.35;
      forearm.rotation.x = 0.55;
      forearm.position.set(side * 0.25, -0.15, 0.08);
      hand.add(palm, forearm);
      pocketPhoneGroup.add(hand);
    });
    pocketPhoneGroup.position.set(0, -0.52, -0.44);
    pocketPhoneGroup.visible = false;
    camera.add(pocketPhoneGroup);

    // Группа для взятого с полки смартфона в правой 3D-руке Олега
    heldPhoneGroup = new THREE.Group();
    heldPhoneGroup.position.set(0.26, -0.18, -0.42);
    heldPhoneGroup.rotation.set(0.12, -0.35, 0.08);
    heldPhoneGroup.visible = false;
    camera.add(heldPhoneGroup);
  }

  function buildSinglePhoneMesh(p) {
    initPhoneCache();
    const phone = new THREE.Group();
    const frame = new THREE.Mesh(phoneCache.frameGeo, phoneCache.frameMat);
    const body = new THREE.Mesh(
      phoneCache.bodyGeo,
      new THREE.MeshPhysicalMaterial({ color: p.color, roughness: 0.22, metalness: 0.28, clearcoat: 0.9 })
    );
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
    } else if (p.style === 'cam-bar') {
      const bar = new THREE.Mesh(phoneCache.islandBarGeo, phoneCache.islandMat);
      bar.position.set(0, 0.062, cz);
      phone.add(bar);
      addLens(phone, -0.028, 0.062, cz + 0.003);
      addLens(phone, -0.004, 0.062, cz + 0.003);
      addLens(phone,  0.020, 0.062, cz + 0.003);
    } else {
      const strip = new THREE.Mesh(phoneCache.islandStripGeo, phoneCache.islandMat);
      strip.position.set(-0.028, 0.055, cz - 0.001);
      phone.add(strip);
      addLens(phone, -0.028, 0.078, cz + 0.002);
      addLens(phone, -0.028, 0.055, cz + 0.002);
      addLens(phone, -0.028, 0.032, cz + 0.002);
    }
    return phone;
  }

  function holdPhoneInHand(phoneObj) {
    if (!initialized || !heldPhoneGroup) return;
    clearGroup(heldPhoneGroup);
    if (!phoneObj) {
      heldPhoneId = null;
      heldPhoneGroup.visible = false;
      return;
    }
    heldPhoneId = phoneObj.id;
    const skinMat = new THREE.MeshStandardMaterial({ color: 0xebb98f, roughness: 0.55 });
    const sleeveMat = new THREE.MeshStandardMaterial({ color: 0x1e3a8a, roughness: 0.8 });

    const palm = new THREE.Mesh(makeRoundedBoxGeo(0.08, 0.07, 0.05, 0.02, 0.01), skinMat);
    palm.position.set(0.01, -0.05, 0.02);
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.045, 0.24, 10), sleeveMat);
    arm.rotation.x = Math.PI / 2.2;
    arm.position.set(0.03, -0.11, 0.14);

    const pMesh = buildSinglePhoneMesh(phoneObj);
    pMesh.scale.set(0.88, 0.88, 0.88);
    // Поворачиваем телефон, чтобы Олег видел красивый корпус и камеры (или можно крутить)
    pMesh.position.set(0, 0.02, -0.01);

    heldPhoneGroup.add(palm, arm, pMesh);
    heldPhoneGroup.visible = cameraMode === 'walk' && !fight;
  }

  // ==================== 3D ПОГОДА (ДОЖДЬ / ГРОЗА / СНЕГ) ====================

  function setWeather(type) {
    weatherType = type || 'clear';
    if (!initialized || !weatherGroup) return;
    clearGroup(weatherGroup);
    weatherParticles = [];

    if (weatherType === 'clear') return;

    const isSnow = weatherType === 'snow';
    const count = isSnow ? 110 : 140;
    const geo = isSnow
      ? new THREE.SphereGeometry(0.045, 6, 6)
      : new THREE.BoxGeometry(0.014, 0.55, 0.014);
    const mat = new THREE.MeshBasicMaterial({
      color: isSnow ? 0xf8fafc : 0x93c5fd,
      transparent: true,
      opacity: isSnow ? 0.88 : 0.55
    });

    for (let i = 0; i < count; i++) {
      const m = new THREE.Mesh(geo, mat);
      const px = -12 + Math.random() * 24;
      const py = Math.random() * 11;
      const pz = locationMode === 'yard' ? (-10 + Math.random() * 14) : (-14 + Math.random() * 10);
      m.position.set(px, py, pz);
      weatherGroup.add(m);
      weatherParticles.push({
        mesh: m,
        speed: isSnow ? (1.1 + Math.random() * 0.9) : (10 + Math.random() * 5),
        drift: isSnow ? ((Math.random() - 0.5) * 0.8) : 0
      });
    }
    updateLighting(currentHour);
  }

  // ==================== ВНЕШНИЙ 3D МИР ЗА ОКНОМ ====================

  function buildExterior(aptLevel) {
    clearGroup(exteriorGroup);
    trafficCars = [];
    beaconLights = [];

    const groundY = aptLevel >= 4 ? -6.5 : (aptLevel === 3 ? -3.0 : -0.6);
    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(60, 40),
      new THREE.MeshStandardMaterial({ color: 0x1f2937, roughness: 0.95 })
    );
    ground.rotation.x = -Math.PI / 2;
    ground.position.set(0, groundY, -16);
    exteriorGroup.add(ground);

    const roadZ = -10.5;
    const roadW = 48;
    const roadD = aptLevel >= 3 ? 6.4 : 4.6;
    const road = new THREE.Mesh(
      new THREE.PlaneGeometry(roadW, roadD),
      new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.85 })
    );
    road.rotation.x = -Math.PI / 2;
    road.position.set(1.5, groundY + 0.02, roadZ);
    exteriorGroup.add(road);

    const dashMat = new THREE.MeshBasicMaterial({ color: 0xe2e8f0 });
    for (let dx = -20; dx <= 24; dx += 2.2) {
      const dash = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.12), dashMat);
      dash.rotation.x = -Math.PI / 2;
      dash.position.set(dx, groundY + 0.04, roadZ);
      exteriorGroup.add(dash);
    }

    const poleMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.7 });
    const lampMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
    for (let lx = -12; lx <= 16; lx += 7) {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 3.6, 8), poleMat);
      pole.position.set(lx, groundY + 1.8, roadZ - roadD / 2 - 0.5);
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 8), lampMat);
      bulb.position.set(lx, groundY + 3.6, roadZ - roadD / 2 - 0.2);
      exteriorGroup.add(pole, bulb);
    }

    const carColors = [0xef4444, 0x38bdf8, 0xf8fafc, 0xf59e0b, 0x22c55e, 0x6366f1, 0x1e293b];
    const headMat = new THREE.MeshBasicMaterial({ color: 0xfef9c3 });
    const tailMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
    const wheelMat = new THREE.MeshStandardMaterial({ color: 0x09090b, roughness: 0.9 });
    const glassMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.15, metalness: 0.6 });

    const carCount = aptLevel >= 3 ? 10 : 7;
    for (let i = 0; i < carCount; i++) {
      const dir = i % 2 === 0 ? 1 : -1;
      const laneOffset = dir === 1 ? (roadD * 0.24) : -(roadD * 0.24);
      const car = new THREE.Group();
      const bodyMat = new THREE.MeshStandardMaterial({ color: carColors[i % carColors.length], roughness: 0.3, metalness: 0.45 });
      const chassis = new THREE.Mesh(makeRoundedBoxGeo(1.75, 0.46, 0.86, 0.08, 0.02), bodyMat);
      chassis.position.y = 0.34;
      const cabin = new THREE.Mesh(makeRoundedBoxGeo(0.95, 0.36, 0.76, 0.08, 0.02), glassMat);
      cabin.position.set(-0.08 * dir, 0.68, 0);
      car.add(chassis, cabin);

      [[-0.54, -0.44], [0.54, -0.44], [-0.54, 0.44], [0.54, 0.44]].forEach(([wx, wz]) => {
        const w = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.1, 10), wheelMat);
        w.rotation.x = Math.PI / 2;
        w.position.set(wx, 0.18, wz);
        car.add(w);
      });
      [-0.26, 0.26].forEach(fz => {
        const hl = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.12, 0.16), headMat);
        hl.position.set(dir * 0.88, 0.36, fz);
        const tl = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.12, 0.16), tailMat);
        tl.position.set(-dir * 0.88, 0.36, fz);
        car.add(hl, tl);
      });

      car.position.set(-18 + (i * 4.7) % 36, groundY, roadZ + laneOffset);
      exteriorGroup.add(car);
      trafficCars.push({ mesh: car, dir, speed: (4.8 + (i % 4) * 1.4) * (aptLevel >= 3 ? 1.25 : 1.0) });
    }

    const facadeKind = aptLevel === 0 ? 'soviet' : (aptLevel === 2 ? 'loft' : (aptLevel >= 4 ? 'city' : 'modern'));
    const facadeTex = makeBuildingFacadeTex(facadeKind);

    if (aptLevel === 4) {
      const towers = [
        { x: -7.5, z: -20, w: 3.8, h: 22, d: 3.8, col: 0x38bdf8, twist: 0 },
        { x: -2.2, z: -22, w: 4.2, h: 28, d: 4.2, col: 0xfbbf24, twist: 0.2 },
        { x:  3.2, z: -18, w: 3.4, h: 24, d: 3.4, col: 0x60a5fa, twist: 0 },
        { x:  8.4, z: -21, w: 4.5, h: 31, d: 4.5, col: 0x93c5fd, twist: 0 },
        { x: 14.0, z: -23, w: 3.6, h: 20, d: 3.6, col: 0xc084fc, twist: 0 }
      ];
      towers.forEach(t => {
        const b = new THREE.Mesh(
          new THREE.BoxGeometry(t.w, t.h, t.d),
          new THREE.MeshStandardMaterial({ map: facadeTex, color: t.col, roughness: 0.18, metalness: 0.72 })
        );
        b.position.set(t.x, groundY + t.h / 2, t.z);
        b.rotation.y = t.twist;
        exteriorGroup.add(b);

        const crown = new THREE.Mesh(new THREE.BoxGeometry(t.w + 0.12, 0.22, t.d + 0.12), new THREE.MeshBasicMaterial({ color: t.col }));
        crown.position.set(t.x, groundY + t.h - 0.3, t.z);
        const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.14, 3.2, 8), poleMat);
        spire.position.set(t.x, groundY + t.h + 1.6, t.z);
        const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 8), new THREE.MeshBasicMaterial({ color: 0xef4444 }));
        beacon.position.set(t.x, groundY + t.h + 3.25, t.z);
        exteriorGroup.add(crown, spire, beacon);
        beaconLights.push(beacon);
      });
    } else {
      for (let i = 0; i < 6; i++) {
        const bw = aptLevel === 0 ? 5.2 : 4.2;
        const bh = aptLevel === 0 ? (7.5 + (i % 2) * 2.5) : (10 + (i % 3) * 4.5);
        const b = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, 4.0), new THREE.MeshStandardMaterial({ map: facadeTex, roughness: 0.75 }));
        b.position.set(-10.5 + i * 5.2, groundY + bh / 2, -17.5 - (i % 2) * 2.5);
        exteriorGroup.add(b);
      }
    }

    syncCar(currentCarCfg);
  }

  // ==================== КВАРТИРА + ДЕКОР + ОКНО + ВЫКЛЮЧАТЕЛЬ ====================

  function syncApartment(level, decor) {
    if (!initialized) return;
    if (decor) currentDecor = Object.assign({}, currentDecor, decor);
    const lvl = Math.max(0, Math.min(4, level || 0));
    currentAptLevel = lvl;

    clearGroup(aptStructureGroup);
    windowCasementPivot = null;

    const floorStyles = ['soviet', 'studio', 'loft', 'business', 'marble'];
    const wallStyles  = ['soviet', 'studio', 'loft', 'business', 'marble'];

    const floorMat = new THREE.MeshStandardMaterial({
      map: makeFloorTexture(floorStyles[lvl]),
      roughness: lvl === 4 ? 0.16 : (lvl === 0 ? 0.78 : 0.45),
      metalness: lvl === 4 ? 0.25 : 0.05
    });
    const wallMat = new THREE.MeshStandardMaterial({
      map: makeWallTexture(wallStyles[lvl]),
      color: currentDecor.wallTint || '#ffffff',
      roughness: lvl === 4 ? 0.42 : 0.88
    });

    const floor = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 7.2), floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    aptStructureGroup.add(floor);

    const ceilCol = lvl === 0 ? 0xd6d3c4 : (lvl === 2 ? 0x262626 : (lvl === 4 ? 0x0f172a : 0xe2e8f0));
    const ceiling = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 7.2), new THREE.MeshStandardMaterial({ color: ceilCol, roughness: 0.9 }));
    ceiling.rotation.x = Math.PI / 2;
    ceiling.position.y = 3.12;
    aptStructureGroup.add(ceiling);

    if (lvl === 0) {
      const wallCarpet = new THREE.Mesh(new THREE.PlaneGeometry(2.35, 1.48), new THREE.MeshStandardMaterial({ map: makeSovietCarpetTexture(), roughness: 0.95 }));
      wallCarpet.rotation.y = Math.PI / 2;
      wallCarpet.position.set(-3.53, 1.72, 0.55);
      aptStructureGroup.add(wallCarpet);
    } else {
      const rug = new THREE.Mesh(makeRoundedBoxGeo(3.1, 0.016, 2.35, 0.12, 0.005), new THREE.MeshStandardMaterial({ map: makeModernRugTexture(), roughness: 0.94 }));
      rug.position.set(0.05, 0.008, 0.4);
      rug.receiveShadow = true;
      aptStructureGroup.add(rug);
    }

    const wallS = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 3.12), wallMat);
    wallS.rotation.y = Math.PI; wallS.position.set(0, 1.56, 3.56);
    const wallW = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 3.12), wallMat);
    wallW.rotation.y = Math.PI / 2; wallW.position.set(-3.56, 1.56, 0);
    const wallE = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 3.12), wallMat);
    wallE.rotation.y = -Math.PI / 2; wallE.position.set(3.56, 1.56, 0);
    aptStructureGroup.add(wallS, wallW, wallE);

    // Северная стена со сквозным ОТКРЫВАЮЩИМСЯ ОКНОМ
    const winX1 = lvl === 4 ? -0.25 : (lvl === 3 ? 0.35 : 0.65);
    const winX2 = lvl >= 3 ? 3.35 : 2.75;
    const winY1 = lvl === 4 ? 0.18 : (lvl === 3 ? 0.38 : 0.95);
    const winY2 = lvl >= 3 ? 2.92 : 2.55;
    const wallZ = -3.56;

    function addNorthPiece(x1, x2, y1, y2) {
      const w = x2 - x1, h = y2 - y1;
      if (w <= 0.02 || h <= 0.02) return;
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.12), wallMat);
      m.position.set((x1 + x2) / 2, (y1 + y2) / 2, wallZ);
      aptStructureGroup.add(m);
    }
    addNorthPiece(-3.6, winX1, 0, 3.12);
    addNorthPiece(winX2, 3.6, 0, 3.12);
    addNorthPiece(winX1, winX2, 0, winY1);
    addNorthPiece(winX1, winX2, winY2, 3.12);

    const frameCol = lvl === 0 ? 0xd6cfc2 : (lvl >= 3 ? 0x0f172a : 0xf1f5f9);
    const frameMat = new THREE.MeshStandardMaterial({ color: frameCol, roughness: 0.35, metalness: lvl >= 3 ? 0.7 : 0.1 });
    const winW = winX2 - winX1;
    const winH = winY2 - winY1;
    const winCX = (winX1 + winX2) / 2;
    const winCY = (winY1 + winY2) / 2;

    const wfTop = new THREE.Mesh(new THREE.BoxGeometry(winW + 0.12, 0.08, 0.16), frameMat); wfTop.position.set(winCX, winY2, wallZ);
    const wfBot = new THREE.Mesh(new THREE.BoxGeometry(winW + 0.2, 0.07, 0.28), frameMat);  wfBot.position.set(winCX, winY1, wallZ + 0.06);
    const wfL   = new THREE.Mesh(new THREE.BoxGeometry(0.08, winH + 0.08, 0.16), frameMat); wfL.position.set(winX1, winCY, wallZ);
    const wfR   = new THREE.Mesh(new THREE.BoxGeometry(0.08, winH + 0.08, 0.16), frameMat); wfR.position.set(winX2, winCY, wallZ);
    const wfMid = new THREE.Mesh(new THREE.BoxGeometry(0.05, winH, 0.14), frameMat);        wfMid.position.set(winCX, winCY, wallZ);
    aptStructureGroup.add(wfTop, wfBot, wfL, wfR, wfMid);

    // Глухая левая створка + открывающаяся правая створка окна!
    const glassMat = new THREE.MeshPhysicalMaterial({ color: 0xbae6fd, transparent: true, opacity: 0.14, roughness: 0.05, clearcoat: 1, side: THREE.DoubleSide });
    const leftPane = new THREE.Mesh(new THREE.PlaneGeometry(winW / 2 - 0.06, winH - 0.08), glassMat);
    leftPane.position.set(winX1 + winW / 4, winCY, wallZ);
    aptStructureGroup.add(leftPane);

    windowCasementPivot = new THREE.Group();
    windowCasementPivot.position.set(winX2 - 0.04, winCY, wallZ + 0.02);
    const sashW = winW / 2 - 0.06;
    const sashFrame = new THREE.Mesh(new THREE.BoxGeometry(sashW, winH - 0.08, 0.04), glassMat);
    sashFrame.position.set(-sashW / 2, 0, 0);
    const sashEdge = new THREE.Mesh(new THREE.BoxGeometry(0.04, winH - 0.08, 0.05), frameMat);
    sashEdge.position.set(-sashW + 0.02, 0, 0);
    const winHandle = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.12, 0.05), new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.8 }));
    winHandle.position.set(-sashW + 0.03, 0, 0.03);
    windowCasementPivot.add(sashFrame, sashEdge, winHandle);
    aptStructureGroup.add(windowCasementPivot);

    if (lvl < 3) {
      for (let rx = winX1 + 0.35; rx <= winX2 - 0.35; rx += 0.12) {
        const rib = new THREE.Mesh(makeRoundedBoxGeo(0.065, 0.54, 0.1, 0.02, 0.008), frameMat);
        rib.position.set(rx, 0.46, -3.45);
        aptStructureGroup.add(rib);
      }
    }

    if (lvl >= 1) {
      const slatCol = lvl === 4 ? 0xfbbf24 : 0x7c5132;
      const slatMat = new THREE.MeshStandardMaterial({ color: slatCol, roughness: lvl === 4 ? 0.25 : 0.55, metalness: lvl === 4 ? 0.8 : 0.05 });
      for (let sx = -2.15; sx <= (lvl === 4 ? -0.45 : 0.25); sx += 0.13) {
        const slat = new THREE.Mesh(new THREE.BoxGeometry(0.05, 2.38, 0.04), slatMat);
        slat.position.set(sx, 1.45, -3.48);
        aptStructureGroup.add(slat);
      }
    }

    const metalMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.8, roughness: 0.28 });
    const goldMat  = new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.9, roughness: 0.2 });

    // Люстра
    const lampRing = new THREE.Mesh(
      new THREE.TorusGeometry(lvl === 4 ? 0.54 : 0.44, 0.028, 12, 36),
      new THREE.MeshStandardMaterial({ color: 0xfff7ed, emissive: lvl === 4 ? 0xfbbf24 : 0xffedd5, emissiveIntensity: 1.2 })
    );
    lampRing.rotation.x = Math.PI / 2;
    lampRing.position.set(0, 2.86, 0);
    aptStructureGroup.add(lampRing);

    // Диван
    const sofaCol = lvl === 0 ? 0x6b3e26 : (lvl === 4 ? 0x0f172a : 0x334155);
    const sofaMat = new THREE.MeshStandardMaterial({ color: sofaCol, roughness: lvl === 4 ? 0.32 : 0.88 });
    const sofaGroup = new THREE.Group();
    sofaGroup.position.set(-2.96, 0, 0.55);
    const sofaBase = new THREE.Mesh(makeRoundedBoxGeo(0.98, 0.22, 2.38, 0.05, 0.02), sofaMat);
    sofaBase.position.y = 0.22;
    sofaGroup.add(sofaBase);
    for (let i = -1; i <= 1; i++) {
      const cush = new THREE.Mesh(makeRoundedBoxGeo(0.86, 0.16, 0.72, 0.07, 0.025), sofaMat);
      cush.position.set(0.05, 0.39, i * 0.73);
      const back = new THREE.Mesh(makeRoundedBoxGeo(0.24, 0.48, 0.71, 0.08, 0.03), sofaMat);
      back.position.set(-0.34, 0.68, i * 0.73);
      back.rotation.z = 0.15;
      sofaGroup.add(cush, back);
    }
    [-1.16, 1.16].forEach(az => {
      const arm = new THREE.Mesh(makeRoundedBoxGeo(0.98, 0.48, 0.18, 0.07, 0.025), sofaMat);
      arm.position.set(0, 0.42, az);
      sofaGroup.add(arm);
    });
    aptStructureGroup.add(sofaGroup);

    // Столик, шкаф, торшер, растение
    const woodMat = new THREE.MeshStandardMaterial({ color: lvl === 4 ? 0x111827 : 0x5c3a21, roughness: 0.4 });
    const tableTop = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.44, 0.045, 24), woodMat);
    tableTop.position.set(-1.38, 0.44, 0.58);
    aptStructureGroup.add(tableTop);
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2;
      const tLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.012, 0.44, 8), metalMat);
      tLeg.position.set(-1.38 + Math.cos(a) * 0.25, 0.22, 0.58 + Math.sin(a) * 0.25);
      aptStructureGroup.add(tLeg);
    }

    const ward = new THREE.Mesh(makeRoundedBoxGeo(0.92, 2.25, 1.12, 0.03, 0.01), new THREE.MeshStandardMaterial({ color: lvl === 4 ? 0x1e293b : 0x3f2e21, roughness: 0.5 }));
    ward.position.set(-2.98, 1.125, 2.92);
    aptStructureGroup.add(ward);

    const shade = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.27, 0.34, 20, 1, true),
      new THREE.MeshStandardMaterial({ color: 0xfef3c7, emissive: 0xf59e0b, emissiveIntensity: 0.65, side: THREE.DoubleSide })
    );
    shade.position.set(3.05, 1.66, 2.98);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.03, 1.56, 8), metalMat);
    pole.position.set(3.05, 0.78, 2.98);
    aptStructureGroup.add(shade, pole);

    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.13, 0.32, 16), new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.35 }));
    pot.position.set(2.92, 0.16, 2.15);
    aptStructureGroup.add(pot);
    const leafMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.45, side: THREE.DoubleSide });
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), leafMat);
      leaf.scale.set(1.0, 0.08, 1.5);
      leaf.position.set(2.92 + Math.cos(a) * 0.2, 0.56 + (i % 3) * 0.1, 2.15 + Math.sin(a) * 0.2);
      leaf.rotation.y = -a + Math.PI / 2;
      leaf.rotation.x = 0.42;
      aptStructureGroup.add(leaf);
    }

    // Дверь + ВЫКЛЮЧАТЕЛЬ СВЕТА рядом с дверью!
    const door = new THREE.Mesh(makeRoundedBoxGeo(1.12, 2.22, 0.09, 0.015, 0.008), new THREE.MeshStandardMaterial({ color: lvl === 4 ? 0x0f172a : 0x451a03, roughness: 0.5 }));
    door.position.set(0.35, 1.12, 3.5);
    const handle = new THREE.Mesh(new THREE.CapsuleGeometry(0.013, 0.11, 6, 10), goldMat);
    handle.rotation.z = Math.PI / 2;
    handle.position.set(-0.02, 1.05, 3.43);

    const swPlate = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.11, 0.02), new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.3 }));
    swPlate.position.set(-0.45, 1.25, 3.53);
    lightSwitchLever = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.05, 0.03), new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0ea5e9, emissiveIntensity: 0.5 }));
    lightSwitchLever.position.set(-0.45, 1.25, 3.515);
    aptStructureGroup.add(door, handle, swPlate, lightSwitchLever);

    // Часы
    const clockGroup = new THREE.Group();
    clockGroup.position.set(1.75, 2.25, 3.52);
    clockGroup.rotation.y = Math.PI;
    const clockRim = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.022, 10, 24), metalMat);
    const clockFace = new THREE.Mesh(new THREE.CircleGeometry(0.23, 24), new THREE.MeshBasicMaterial({ map: makeClockFaceTexture() }));
    clockFace.position.z = 0.005;
    clockHourHand = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.12, 0.01), metalMat);
    clockHourHand.geometry.translate(0, 0.05, 0); clockHourHand.position.z = 0.014;
    clockMinHand = new THREE.Mesh(new THREE.BoxGeometry(0.01, 0.17, 0.01), new THREE.MeshBasicMaterial({ color: 0xef4444 }));
    clockMinHand.geometry.translate(0, 0.075, 0); clockMinHand.position.z = 0.018;
    clockGroup.add(clockRim, clockFace, clockHourHand, clockMinHand);
    aptStructureGroup.add(clockGroup);

    // 3D полая стеклянная витрина для телефонов
    const cabWoodMat = new THREE.MeshStandardMaterial({ color: lvl === 4 ? 0x0f172a : 0x111827, roughness: 0.35, metalness: 0.35 });
    const cabBackMat = new THREE.MeshStandardMaterial({ color: 0x0b1222, roughness: 0.8 });
    const glassShelfMat = new THREE.MeshPhysicalMaterial({ color: 0xcffafe, transparent: true, opacity: 0.34, roughness: 0.08, clearcoat: 1.0 });

    const cabBase = new THREE.Mesh(makeRoundedBoxGeo(0.5, 0.3, 3.06, 0.03, 0.01), cabWoodMat); cabBase.position.set(3.29, 0.15, -0.2);
    const cabBack = new THREE.Mesh(new THREE.BoxGeometry(0.04, 2.18, 3.04), cabBackMat);        cabBack.position.set(3.52, 1.38, -0.2);
    const cabSideL = new THREE.Mesh(new THREE.BoxGeometry(0.5, 2.2, 0.05), cabWoodMat);         cabSideL.position.set(3.29, 1.38, -1.71);
    const cabSideR = new THREE.Mesh(new THREE.BoxGeometry(0.5, 2.2, 0.05), cabWoodMat);         cabSideR.position.set(3.29, 1.38,  1.31);
    const cabTop = new THREE.Mesh(makeRoundedBoxGeo(0.52, 0.08, 3.08, 0.03, 0.01), cabWoodMat); cabTop.position.set(3.29, 2.48, -0.2);
    const signBoard = new THREE.Mesh(new THREE.PlaneGeometry(2.35, 0.3), new THREE.MeshBasicMaterial({ map: makeSignTexture('ВИТРИНА ОЛЕГА • GOOFISH') }));
    signBoard.rotation.y = -Math.PI / 2; signBoard.position.set(3.04, 2.66, -0.2);
    aptStructureGroup.add(cabBase, cabBack, cabSideL, cabSideR, cabTop, signBoard);

    const shelfYs = [0.38, 0.72, 1.06, 1.40, 1.74, 2.08];
    const ledMat = new THREE.MeshBasicMaterial({ color: lvl === 4 ? 0xfbbf24 : 0x7dd3fc });
    shelfYs.forEach(sy => {
      const glass = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.016, 2.96), glassShelfMat); glass.position.set(3.28, sy, -0.2);
      const led = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.012, 2.94), ledMat);         led.position.set(3.48, sy + 0.30, -0.2);
      aptStructureGroup.add(glass, led);
    });

    buildExterior(lvl);
    syncDecor(currentDecor);
    updateLighting(currentHour);
  }

  // ==================== КАСТОМИЗАЦИЯ 3D ДЕКОРА (ТВ + АКВАРИУМ + RGB) ====================

  function syncDecor(decor) {
    if (!initialized || !decorGroup) return;
    currentDecor = Object.assign({}, currentDecor, decor || {});
    clearGroup(decorGroup);
    aquariumFish = [];

    // 1. Потолочный RGB-неон по периметру
    if (currentDecor.rgb) {
      const neonMat1 = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
      const neonMat2 = new THREE.MeshBasicMaterial({ color: 0xc084fc });
      const s1 = new THREE.Mesh(new THREE.BoxGeometry(7.0, 0.04, 0.04), neonMat1); s1.position.set(0, 3.06, -3.52);
      const s2 = new THREE.Mesh(new THREE.BoxGeometry(7.0, 0.04, 0.04), neonMat2); s2.position.set(0, 3.06,  3.52);
      const s3 = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.04, 7.0), neonMat1); s3.position.set(-3.52, 3.06, 0);
      const s4 = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.04, 7.0), neonMat2); s4.position.set( 3.52, 3.06, 0);
      decorGroup.add(s1, s2, s3, s4);
    }
    if (rgbAccentLight) rgbAccentLight.intensity = currentDecor.rgb ? 0.85 : 0;

    // 2. Smart TV 65" + игровая консоль на южной стене справа от двери
    if (currentDecor.tv) {
      const tvGroup = new THREE.Group();
      tvGroup.position.set(-1.35, 1.55, 3.46);
      tvGroup.rotation.y = Math.PI;
      const frame = new THREE.Mesh(makeRoundedBoxGeo(1.48, 0.86, 0.05, 0.02, 0.008), new THREE.MeshStandardMaterial({ color: 0x090d16, metalness: 0.6 }));
      const scr = new THREE.Mesh(new THREE.PlaneGeometry(1.40, 0.78), new THREE.MeshBasicMaterial({ map: makeSideScreenTex('OlegTV 4K • Кино + Консоль', '#f43f5e') }));
      scr.position.z = 0.028;
      // Тумба и приставка PS5 под телевизором
      const stand = new THREE.Mesh(makeRoundedBoxGeo(1.45, 0.36, 0.36, 0.03, 0.01), new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4 }));
      stand.position.set(0, -1.35, 0.14);
      const consoleBox = new THREE.Mesh(makeRoundedBoxGeo(0.11, 0.32, 0.24, 0.02, 0.005), new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.25 }));
      consoleBox.position.set(0.42, -1.0, 0.14);
      tvGroup.add(frame, scr, stand, consoleBox);
      decorGroup.add(tvGroup);
    }

    // 3. Светящийся 3D-аквариум с плавающими рыбками (у стены рядом с диваном)
    if (currentDecor.aquarium) {
      const aq = new THREE.Group();
      aq.position.set(-3.16, 0, -1.55);
      const base = new THREE.Mesh(makeRoundedBoxGeo(0.56, 0.78, 1.05, 0.02, 0.01), new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.4 }));
      base.position.y = 0.39;
      const water = new THREE.Mesh(
        new THREE.BoxGeometry(0.48, 0.54, 0.96),
        new THREE.MeshPhysicalMaterial({ color: 0x0ea5e9, transparent: true, opacity: 0.32, roughness: 0.06, clearcoat: 1 })
      );
      water.position.y = 1.06;
      const cap = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.05, 1.0), new THREE.MeshBasicMaterial({ color: 0x38bdf8 }));
      cap.position.y = 1.35;
      aq.add(base, water, cap);

      const fishCols = [0xf59e0b, 0xef4444, 0xfef08a, 0x38bdf8];
      for (let i = 0; i < 4; i++) {
        const fish = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 8), new THREE.MeshBasicMaterial({ color: fishCols[i] }));
        fish.scale.set(0.5, 0.75, 1.6);
        fish.position.set(0, 0.9 + (i % 3) * 0.12, -0.3 + i * 0.2);
        aq.add(fish);
        aquariumFish.push({ mesh: fish, phase: i * 1.7, speed: 0.9 + i * 0.25 });
      }
      decorGroup.add(aq);
    }
  }

  // ==================== 3D ЕДА НА СТОЛЕ (ИЗ ОЛЕГЕДЫ) ====================

  function syncDeskFood(foodCfg) {
    if (!initialized || !deskFoodGroup) return;
    clearGroup(deskFoodGroup);
    if (!foodCfg) return;

    const g = new THREE.Group();
    g.position.set(-1.38, 0.47, 0.58); // Журнальный столик
    if (foodCfg.id === 'pizza') {
      const box = new THREE.Mesh(makeRoundedBoxGeo(0.38, 0.05, 0.38, 0.015, 0.005), new THREE.MeshStandardMaterial({ color: 0xfef3c7 }));
      const pie = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.02, 16), new THREE.MeshStandardMaterial({ color: 0xf59e0b }));
      pie.position.y = 0.03;
      g.add(box, pie);
    } else if (foodCfg.id === 'shaurma') {
      const wrap = new THREE.Mesh(new THREE.CapsuleGeometry(0.045, 0.18, 6, 10), new THREE.MeshStandardMaterial({ color: 0xfde68a }));
      wrap.rotation.z = Math.PI / 2;
      wrap.position.y = 0.05;
      g.add(wrap);
    } else if (foodCfg.id === 'energy') {
      const can = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.14, 14), new THREE.MeshStandardMaterial({ color: 0x22c55e, metalness: 0.7, roughness: 0.2 }));
      can.position.y = 0.07;
      g.add(can);
    } else {
      // Доширак / Суши-сет
      const bowl = new THREE.Mesh(makeRoundedBoxGeo(0.24, 0.08, 0.18, 0.02, 0.005), new THREE.MeshStandardMaterial({ color: 0xef4444 }));
      bowl.position.y = 0.04;
      g.add(bowl);
    }
    deskFoodGroup.add(g);
  }

  // ==================== СБОРКА ПК ПО ОТДЕЛЬНЫМ ЗАПЧАСТЯМ В 3D ====================

  function syncPcParts(parts) {
    if (!initialized || !pcRigGroup) return;
    const p = Object.assign({ pc: 0, monitors: 1, mic: 0, chair: 0 }, parts || {});

    clearGroup(pcRigGroup);
    pcFans = [];
    steamParticles = [];
    activePcScreen = null;

    const metalMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.75, roughness: 0.3 });
    const darkMat  = new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.4, roughness: 0.4 });
    const woodCol  = p.pc === 0 ? 0x6b4423 : (p.pc >= 2 ? 0x111827 : 0x5c3a21);
    const deskMat  = new THREE.MeshStandardMaterial({ color: woodCol, roughness: 0.38, metalness: p.pc >= 2 ? 0.25 : 0.06 });

    const deskTop = new THREE.Mesh(makeRoundedBoxGeo(2.38, 0.065, 0.96, 0.05, 0.012), deskMat);
    deskTop.position.set(-0.9, 0.76, -3.02);
    deskTop.receiveShadow = true;
    pcRigGroup.add(deskTop);

    [-1.95, 0.15].forEach(lx => {
      const l1 = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.022, 0.76, 10), metalMat); l1.position.set(lx, 0.37, -3.34);
      const l2 = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.022, 0.76, 10), metalMat); l2.position.set(lx, 0.37, -2.68);
      pcRigGroup.add(l1, l2);
    });

    if (p.pc >= 2) {
      const led = new THREE.Mesh(new THREE.BoxGeometry(2.32, 0.025, 0.025), new THREE.MeshBasicMaterial({ color: p.pc >= 3 ? 0xa855f7 : 0x38bdf8 }));
      led.position.set(-0.9, 0.78, -3.48);
      pcRigGroup.add(led);
    }

    // Кресло (0 = деревянный стул, 1 = офисное, 2 = геймерское)
    const chair = new THREE.Group();
    chair.position.set(-1.12, 0, -2.12);
    if (p.chair === 0) {
      const seat = new THREE.Mesh(makeRoundedBoxGeo(0.46, 0.05, 0.46, 0.03, 0.008), deskMat); seat.position.y = 0.46;
      const back = new THREE.Mesh(makeRoundedBoxGeo(0.44, 0.52, 0.04, 0.02, 0.006), deskMat); back.position.set(0, 0.74, 0.21);
      chair.add(seat, back);
      [[-0.19, -0.19], [0.19, -0.19], [-0.19, 0.19], [0.19, 0.19]].forEach(([x, z]) => {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.016, 0.46, 8), deskMat); leg.position.set(x, 0.23, z);
        chair.add(leg);
      });
    } else {
      const leather = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.45 });
      const accent = new THREE.MeshStandardMaterial({ color: p.chair >= 2 ? 0xf59e0b : 0x2563eb, roughness: 0.5 });
      const lift = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.035, 0.4, 10), metalMat); lift.position.y = 0.22;
      const seat = new THREE.Mesh(makeRoundedBoxGeo(0.54, 0.09, 0.52, 0.07, 0.02), leather); seat.position.y = 0.46;
      const back = new THREE.Mesh(makeRoundedBoxGeo(0.5, 0.82, 0.09, 0.09, 0.02), leather); back.position.set(0, 0.88, 0.23);
      const stripe = new THREE.Mesh(makeRoundedBoxGeo(0.24, 0.68, 0.03, 0.05, 0.01), accent); stripe.position.set(0, 0.88, 0.18);
      chair.add(lift, seat, back, stripe);
    }
    pcRigGroup.add(chair);

    // Кружка кофе с паром
    coffeeMugGroup = new THREE.Group();
    coffeeMugGroup.position.set(-1.74, 0.84, -2.84);
    const mugCol = p.pc >= 2 ? 0x0f172a : 0xf59e0b;
    const mugBody = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.042, 0.105, 18), new THREE.MeshStandardMaterial({ color: mugCol, roughness: 0.22 }));
    const mugHandle = new THREE.Mesh(new THREE.TorusGeometry(0.028, 0.008, 8, 16, Math.PI), new THREE.MeshStandardMaterial({ color: mugCol, roughness: 0.22 }));
    mugHandle.rotation.z = -Math.PI / 2; mugHandle.position.set(0.044, 0, 0);
    const coffeeLiquid = new THREE.Mesh(new THREE.CircleGeometry(0.043, 16), new THREE.MeshStandardMaterial({ color: 0x2c1509, roughness: 0.1 }));
    coffeeLiquid.rotation.x = -Math.PI / 2; coffeeLiquid.position.y = 0.053;
    coffeeMugGroup.add(mugBody, mugHandle, coffeeLiquid);

    const steamMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc, transparent: true, opacity: 0.36 });
    for (let i = 0; i < 4; i++) {
      const puff = new THREE.Mesh(new THREE.SphereGeometry(0.016, 8, 8), steamMat.clone());
      puff.position.set((i % 2 - 0.5) * 0.02, 0.07 + i * 0.04, 0);
      coffeeMugGroup.add(puff);
      steamParticles.push({ mesh: puff, phase: i * 1.5 });
    }
    pcRigGroup.add(coffeeMugGroup);

    // Если системник ещё не куплен (pc === 0) и монитор 1 — стоит старый ноутбук!
    if (p.pc === 0 && p.monitors === 1) {
      const laptop = new THREE.Group();
      laptop.position.set(-1.1, 0.805, -2.92);
      const bodyMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.45, metalness: 0.3 });
      const base = new THREE.Mesh(makeRoundedBoxGeo(0.54, 0.02, 0.34, 0.015, 0.004), bodyMat);
      const kbArea = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.005, 0.18), darkMat); kbArea.position.set(0, 0.011, -0.02);
      const lidPivot = new THREE.Group();
      lidPivot.position.set(0, 0.01, -0.165);
      lidPivot.rotation.x = -0.16;
      const lid = new THREE.Mesh(makeRoundedBoxGeo(0.54, 0.32, 0.016, 0.014, 0.004), bodyMat); lid.position.set(0, 0.16, 0);
      const scrW = 0.49, scrH = 0.275;
      const scr = new THREE.Mesh(new THREE.PlaneGeometry(scrW, scrH), new THREE.MeshBasicMaterial({ map: makeDesktopPreviewTex('Старый ноутбук Олега', '#94a3b8') }));
      scr.position.set(0, 0.16, 0.010);
      lidPivot.add(lid, scr);
      laptop.add(base, kbArea, lidPivot);
      pcRigGroup.add(laptop);
      activePcScreen = { mesh: scr, w: scrW, h: scrH, tiltX: -0.16 };
    } else {
      // Главный монитор
      const mainMonW = p.monitors >= 2 ? 1.18 : 0.96;
      const mainMonH = p.monitors >= 2 ? 0.56 : 0.50;
      const scrW = mainMonW - 0.055;
      const scrH = mainMonH - 0.055;
      const monFrame = new THREE.Mesh(makeRoundedBoxGeo(mainMonW, mainMonH, 0.042, 0.024, 0.007), darkMat); monFrame.position.set(-1.08, 1.22, -3.22);
      const monScr = new THREE.Mesh(new THREE.PlaneGeometry(scrW, scrH), new THREE.MeshBasicMaterial({ map: makeDesktopPreviewTex(`OlegOS Custom PC`, '#38bdf8') }));
      monScr.position.set(-1.08, 1.22, -3.194);
      const monStand = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.032, 0.42, 10), metalMat); monStand.position.set(-1.08, 0.96, -3.28);
      const monBase = new THREE.Mesh(makeRoundedBoxGeo(0.36, 0.02, 0.22, 0.04, 0.004), metalMat); monBase.position.set(-1.08, 0.80, -3.24);
      pcRigGroup.add(monFrame, monScr, monStand, monBase);
      activePcScreen = { mesh: monScr, w: scrW, h: scrH, tiltX: 0 };

      // Клавиатура и мышь
      const pad = new THREE.Mesh(makeRoundedBoxGeo(0.95, 0.008, 0.36, 0.03, 0.002), darkMat); pad.position.set(-1.08, 0.796, -2.82);
      const kb = new THREE.Mesh(makeRoundedBoxGeo(0.45, 0.022, 0.15, 0.014, 0.004), metalMat); kb.position.set(-1.16, 0.81, -2.82);
      const kbLight = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.008, 0.12), new THREE.MeshStandardMaterial({ color: 0x1e293b, emissive: p.pc >= 2 ? 0x38bdf8 : 0x475569, emissiveIntensity: 0.7 }));
      kbLight.position.set(-1.16, 0.822, -2.82);
      const mouse = new THREE.Mesh(new THREE.SphereGeometry(0.04, 12, 10), metalMat); mouse.scale.set(0.85, 0.5, 1.35); mouse.position.set(-0.76, 0.814, -2.82);
      pcRigGroup.add(pad, kb, kbLight, mouse);

      // Системный блок
      if (p.pc >= 1) {
        const pcBox = new THREE.Group();
        pcBox.position.set(0.04, 1.07, -3.02);
        const tower = new THREE.Mesh(makeRoundedBoxGeo(0.26, 0.54, 0.52, 0.02, 0.008), darkMat);
        pcBox.add(tower);
        if (p.pc >= 2) {
          const glass = new THREE.Mesh(new THREE.PlaneGeometry(0.45, 0.45), new THREE.MeshPhysicalMaterial({ color: 0x0ea5e9, transparent: true, opacity: 0.22, roughness: 0.08, clearcoat: 1 }));
          glass.rotation.y = -Math.PI / 2; glass.position.set(-0.132, 0, 0);
          pcBox.add(glass);
          const fanCols = p.pc >= 3 ? [0xf59e0b, 0xec4899, 0x38bdf8] : [0x38bdf8, 0xa855f7, 0x34d399];
          for (let i = 0; i < 3; i++) {
            const fy = -0.15 + i * 0.155;
            const ring = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.008, 8, 18), new THREE.MeshBasicMaterial({ color: fanCols[i] }));
            ring.position.set(0, fy, 0.264);
            const rotor = new THREE.Group(); rotor.position.set(0, fy, 0.262);
            for (let b = 0; b < 4; b++) {
              const bl = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.014, 0.004), new THREE.MeshBasicMaterial({ color: fanCols[i] }));
              const a = (b / 4) * Math.PI * 2;
              bl.position.set(Math.cos(a) * 0.028, Math.sin(a) * 0.028, 0);
              bl.rotation.z = a + 0.3;
              rotor.add(bl);
            }
            pcBox.add(ring, rotor);
            pcFans.push(rotor);
          }
        }
        pcRigGroup.add(pcBox);
      }
    }

    // 2-й монитор
    if (p.monitors >= 2) {
      const mon2 = new THREE.Mesh(makeRoundedBoxGeo(0.36, 0.62, 0.035, 0.02, 0.005), darkMat);
      mon2.position.set(-1.88, 1.24, -3.12); mon2.rotation.y = 0.38;
      const mon2Scr = new THREE.Mesh(new THREE.PlaneGeometry(0.32, 0.56), new THREE.MeshBasicMaterial({ map: makeSideScreenTex('ОлегТвич Чат', '#a855f7') }));
      mon2Scr.position.set(-1.865, 1.24, -3.10); mon2Scr.rotation.y = 0.38;
      pcRigGroup.add(mon2, mon2Scr);
    }

    // 3-й монитор + колонки
    if (p.monitors >= 3) {
      const mon3 = new THREE.Mesh(makeRoundedBoxGeo(0.54, 0.38, 0.035, 0.02, 0.005), darkMat);
      mon3.position.set(-0.30, 1.24, -3.14); mon3.rotation.y = -0.38;
      const mon3Scr = new THREE.Mesh(new THREE.PlaneGeometry(0.49, 0.33), new THREE.MeshBasicMaterial({ map: makeSideScreenTex('Биржа • График', '#fbbf24') }));
      mon3Scr.position.set(-0.315, 1.24, -3.12); mon3Scr.rotation.y = -0.38;
      pcRigGroup.add(mon3, mon3Scr);

      [-2.04, -0.14].forEach(sx => {
        const spk = new THREE.Mesh(makeRoundedBoxGeo(0.16, 0.26, 0.18, 0.015, 0.005), darkMat); spk.position.set(sx, 0.92, -3.28);
        const woofer = new THREE.Mesh(new THREE.CircleGeometry(0.052, 16), new THREE.MeshStandardMaterial({ color: 0xfacc15 })); woofer.position.set(sx, 0.88, -3.188);
        pcRigGroup.add(spk, woofer);
      });
    }

    // Микрофон и кольцевая лампа (отдельный апгрейд!)
    if (p.mic >= 1) {
      const micGroup = new THREE.Group();
      micGroup.position.set(-0.22, 0.80, -2.86);
      const clamp = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.06, 0.07), metalMat);
      const arm1 = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.42, 8), metalMat); arm1.position.set(-0.06, 0.18, 0); arm1.rotation.z = 0.35;
      const arm2 = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.32, 8), metalMat); arm2.position.set(-0.18, 0.33, 0.08); arm2.rotation.z = 1.2; arm2.rotation.y = -0.3;
      const micBody = new THREE.Mesh(new THREE.CapsuleGeometry(0.026, 0.08, 8, 12), new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.8, roughness: 0.25 }));
      micBody.position.set(-0.28, 0.32, 0.14); micBody.rotation.z = 0.35;
      const micRing = new THREE.Mesh(new THREE.TorusGeometry(0.027, 0.004, 6, 16), new THREE.MeshBasicMaterial({ color: 0xef4444 }));
      micRing.rotation.x = Math.PI / 2; micRing.position.set(-0.28, 0.36, 0.14);
      const popFilter = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.046, 0.006, 16), new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.9 }));
      popFilter.rotation.x = Math.PI / 2; popFilter.position.set(-0.28, 0.33, 0.20);
      micGroup.add(clamp, arm1, arm2, micBody, micRing, popFilter);
      pcRigGroup.add(micGroup);

      if (p.mic >= 2) {
        const ringLamp = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.016, 10, 28), new THREE.MeshBasicMaterial({ color: 0xfffbeb }));
        ringLamp.position.set(-0.48, 1.56, -3.32);
        const ringPole = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.014, 0.64, 8), metalMat);
        ringPole.position.set(-0.48, 1.12, -3.32);
        pcRigGroup.add(ringLamp, ringPole);
      }
    }
  }

  // ==================== 3D ПИТОМЕЦ (РЫЖИЙ КОТ БАРСИК) ====================

  function syncPet(hasCat) {
    if (!initialized || !petGroup) return;
    clearGroup(petGroup);
    catData = null;
    if (!hasCat) return;

    const cat = new THREE.Group();
    const furMat   = new THREE.MeshStandardMaterial({ color: 0xea7a26, roughness: 0.85 });
    const whiteMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.85 });
    const eyeMat   = new THREE.MeshBasicMaterial({ color: 0x10b981 });
    const noseMat  = new THREE.MeshBasicMaterial({ color: 0xfb7185 });

    const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.24, 8, 12), furMat);
    body.rotation.x = Math.PI / 2; body.position.y = 0.20;
    const chest = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), whiteMat);
    chest.position.set(0, 0.19, 0.14);

    const head = new THREE.Group();
    head.position.set(0, 0.30, 0.20);
    const skull = new THREE.Mesh(new THREE.SphereGeometry(0.10, 12, 10), furMat);
    const earL = new THREE.Mesh(new THREE.ConeGeometry(0.036, 0.08, 6), furMat); earL.position.set(-0.055, 0.09, 0); earL.rotation.z = 0.25;
    const earR = new THREE.Mesh(new THREE.ConeGeometry(0.036, 0.08, 6), furMat); earR.position.set( 0.055, 0.09, 0); earR.rotation.z = -0.25;
    const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.016, 8, 8), eyeMat); eyeL.position.set(-0.038, 0.015, 0.088);
    const eyeR = new THREE.Mesh(new THREE.SphereGeometry(0.016, 8, 8), eyeMat); eyeR.position.set( 0.038, 0.015, 0.088);
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.012, 6, 6), noseMat); nose.position.set(0, -0.015, 0.096);
    head.add(skull, earL, earR, eyeL, eyeR, nose);

    const tailPivot = new THREE.Group();
    tailPivot.position.set(0, 0.24, -0.18);
    const tail = new THREE.Mesh(new THREE.CapsuleGeometry(0.022, 0.22, 6, 8), furMat);
    tail.position.set(0, 0.11, -0.04); tail.rotation.x = -0.5;
    tailPivot.add(tail);

    const legs = [];
    [[-0.06, 0.12], [0.06, 0.12], [-0.06, -0.12], [0.06, -0.12]].forEach(([lx, lz]) => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.022, 0.16, 8), whiteMat);
      leg.position.set(lx, 0.08, lz);
      cat.add(leg);
      legs.push(leg);
    });

    cat.add(body, chest, head, tailPivot);
    cat.position.set(0.6, 0, -0.2);
    petGroup.add(cat);

    catData = {
      group: cat, head, tailPivot, legs,
      x: 0.6, z: -0.2,
      tx: 0.6, tz: -0.2,
      waitTimer: 2.0,
      phase: 0
    };
  }

  // ==================== 3D ГОСТИ В КВАРТИРЕ (ЖЕНА / БАТЯ / ДИМОН) ====================

  function spawnGuest(guestCfg) {
    if (!initialized || !guestGroup) return;
    clearGroup(guestGroup);
    guestData = null;
    if (!guestCfg) return;

    const g = new THREE.Group();
    const shirtMat = new THREE.MeshStandardMaterial({ color: guestCfg.color || 0xec4899, roughness: 0.65 });
    const pantsMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.85 });
    const skinMat  = new THREE.MeshStandardMaterial({ color: 0xf1c27d, roughness: 0.55 });
    const hairMat  = new THREE.MeshStandardMaterial({ color: guestCfg.hairColor || 0x78350f, roughness: 0.8 });
    const eyeMat   = new THREE.MeshBasicMaterial({ color: 0x0f172a });

    const legL = new THREE.Mesh(new THREE.CapsuleGeometry(0.08, 0.62, 6, 10), pantsMat); legL.position.set(-0.12, 0.42, 0);
    const legR = new THREE.Mesh(new THREE.CapsuleGeometry(0.08, 0.62, 6, 10), pantsMat); legR.position.set( 0.12, 0.42, 0);
    const torso = new THREE.Mesh(makeRoundedBoxGeo(0.42, 0.58, 0.24, 0.08, 0.02), shirtMat); torso.position.y = 1.12;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.155, 16, 14), skinMat); head.position.y = 1.60;
    const hair = new THREE.Mesh(new THREE.SphereGeometry(0.162, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.58), hairMat); hair.position.y = 1.62;
    const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 8), eyeMat); eyeL.position.set(-0.05, 1.62, 0.145);
    const eyeR = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 8), eyeMat); eyeR.position.set( 0.05, 1.62, 0.145);

    const waveArm = new THREE.Group();
    waveArm.position.set(0.28, 1.34, 0);
    const armMesh = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.36, 6, 10), shirtMat);
    armMesh.position.y = -0.18;
    waveArm.add(armMesh);

    const armL = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.36, 6, 10), shirtMat);
    armL.position.set(-0.28, 1.16, 0);

    // Мягкое зелёное кольцо под гостем
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.38, 0.46, 24), new THREE.MeshBasicMaterial({ color: 0x34d399, side: THREE.DoubleSide, transparent: true, opacity: 0.7 }));
    ring.rotation.x = -Math.PI / 2; ring.position.y = 0.025;

    g.add(legL, legR, torso, head, hair, eyeL, eyeR, armL, waveArm, ring);
    g.position.set(0.35, 0, 1.95);
    guestGroup.add(g);

    guestData = {
      group: g,
      waveArm,
      x: 0.35, z: 1.95,
      cfg: guestCfg,
      phase: 0
    };
  }

  function clearGuest() {
    clearGroup(guestGroup);
    guestData = null;
  }

  // ==================== 3D ДВОР / УЛИЦА (ВЫХОД ИЗ КВАРТИРЫ!) ====================

  function buildYard() {
    clearGroup(yardRoot);

    // Асфальт двора и тротуар
    const asphalt = new THREE.Mesh(new THREE.PlaneGeometry(36, 26), new THREE.MeshStandardMaterial({ color: 0x1f2937, roughness: 0.92 }));
    asphalt.rotation.x = -Math.PI / 2;
    yardRoot.add(asphalt);

    // Газон по бокам
    const grassMat = new THREE.MeshStandardMaterial({ color: 0x166534, roughness: 0.95 });
    const gL = new THREE.Mesh(new THREE.PlaneGeometry(9, 8), grassMat); gL.rotation.x = -Math.PI / 2; gL.position.set(-8.5, 0.01, -1);
    const gR = new THREE.Mesh(new THREE.PlaneGeometry(9, 8), grassMat); gR.rotation.x = -Math.PI / 2; gR.position.set( 8.5, 0.01, -1);
    yardRoot.add(gL, gR);

    // Дом Олега (сзади, z = 6.2) и дверь подъезда
    const houseTex = makeBuildingFacadeTex('modern');
    const house = new THREE.Mesh(new THREE.BoxGeometry(16, 14, 4.5), new THREE.MeshStandardMaterial({ map: houseTex, roughness: 0.75 }));
    house.position.set(0, 7, 6.2);
    const porchDoor = new THREE.Mesh(new THREE.BoxGeometry(1.5, 2.3, 0.2), new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.5 }));
    porchDoor.position.set(0, 1.15, 3.92);
    const porchSign = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 0.36), new THREE.MeshBasicMaterial({ map: makeSignTexture('ПОДЪЕЗД • ДОМОЙ') }));
    porchSign.rotation.y = Math.PI;
    porchSign.position.set(0, 2.6, 3.9);
    yardRoot.add(house, porchDoor, porchSign);

    // Ларёк «ШАУРМА У АШОТА» слева во дворе (можно подойти и купить еду вживую!)
    const kiosk = new THREE.Group();
    kiosk.position.set(-4.8, 0, -3.0);
    const kBody = new THREE.Mesh(makeRoundedBoxGeo(3.6, 2.6, 2.2, 0.08, 0.02), new THREE.MeshStandardMaterial({ color: 0x9a3412, roughness: 0.6 }));
    kBody.position.y = 1.3;
    const kWin = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.1), new THREE.MeshBasicMaterial({ color: 0xfef3c7 }));
    kWin.position.set(0, 1.45, 1.12);
    const kSign = new THREE.Mesh(new THREE.PlaneGeometry(3.3, 0.48), new THREE.MeshBasicMaterial({ map: makeSignTexture('🌯 ШАУРМА 24/7', '#7c2d12', '#fbbf24') }));
    kSign.position.set(0, 2.35, 1.12);
    kiosk.add(kBody, kWin, kSign);
    yardRoot.add(kiosk);

    // Парковочное место для машины Олега справа
    const parkMat = new THREE.MeshBasicMaterial({ color: 0xfbbf24 });
    const pBorder = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 2.2), new THREE.MeshStandardMaterial({ color: 0x111827 }));
    pBorder.rotation.x = -Math.PI / 2; pBorder.position.set(3.8, 0.015, -3.0);
    const pSign = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 0.34), new THREE.MeshBasicMaterial({ map: makeSignTexture('ПАРКОВКА ОЛЕГА', '#0f172a', '#fbbf24') }));
    pSign.position.set(3.8, 1.6, -4.3);
    const pPole = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.6, 8), new THREE.MeshStandardMaterial({ color: 0x475569 }));
    pPole.position.set(3.8, 0.8, -4.35);
    yardRoot.add(pBorder, pSign, pPole);

    yardCarGroup = new THREE.Group();
    yardRoot.add(yardCarGroup);

    // Деревья и фонари во дворе
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x5c3a21 });
    const crownMat = new THREE.MeshStandardMaterial({ color: 0x15803d });
    [[-8.2, 0.5], [8.2, 0.5], [-8.0, -5.5], [8.0, -5.5]].forEach(([tx, tz]) => {
      const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 2.2, 8), trunkMat); tr.position.set(tx, 1.1, tz);
      const cr = new THREE.Mesh(new THREE.SphereGeometry(1.15, 10, 8), crownMat); cr.position.set(tx, 2.8, tz);
      yardRoot.add(tr, cr);
    });

    // Трасса вдалеке (общая визуальная граница двора)
    const road = new THREE.Mesh(new THREE.PlaneGeometry(44, 5.2), new THREE.MeshStandardMaterial({ color: 0x0f172a }));
    road.rotation.x = -Math.PI / 2; road.position.set(0, 0.02, -9.5);
    yardRoot.add(road);
  }

  // ==================== 3D IT-ОФИС ОЛЕГА С ДЖУНАМИ-ВАЙБКОДЕРАМИ ====================

  function buildOfficeBase() {
    clearGroup(officeRoot);

    const floor = new THREE.Mesh(new THREE.PlaneGeometry(10.5, 9.5), new THREE.MeshStandardMaterial({ map: makeFloorTexture('marble'), roughness: 0.25 }));
    floor.rotation.x = -Math.PI / 2;
    officeRoot.add(floor);

    const wallMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.7 });
    const ceil = new THREE.Mesh(new THREE.PlaneGeometry(10.5, 9.5), new THREE.MeshStandardMaterial({ color: 0x0f172a }));
    ceil.rotation.x = Math.PI / 2; ceil.position.y = 3.4;
    officeRoot.add(ceil);

    const wN = new THREE.Mesh(new THREE.PlaneGeometry(10.5, 3.4), wallMat); wN.position.set(0, 1.7, -4.6);
    const wS = new THREE.Mesh(new THREE.PlaneGeometry(10.5, 3.4), wallMat); wS.rotation.y = Math.PI; wS.position.set(0, 1.7, 4.6);
    const wW = new THREE.Mesh(new THREE.PlaneGeometry(9.5, 3.4), wallMat);  wW.rotation.y = Math.PI / 2; wW.position.set(-5.1, 1.7, 0);
    const wE = new THREE.Mesh(new THREE.PlaneGeometry(9.5, 3.4), wallMat);  wE.rotation.y = -Math.PI / 2; wE.position.set( 5.1, 1.7, 0);
    officeRoot.add(wN, wS, wW, wE);

    // Неоновая вывеска IT-компании на стене
    const logo = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 0.65), new THREE.MeshBasicMaterial({ map: makeSignTexture('OLEG IT CORP • VIBECODE HQ', '#020617', '#38bdf8') }));
    logo.position.set(0, 2.35, -4.54);
    officeRoot.add(logo);

    // Дверь выхода из офиса обратно в квартиру
    const door = new THREE.Mesh(new THREE.BoxGeometry(1.3, 2.3, 0.14), new THREE.MeshStandardMaterial({ color: 0x0ea5e9, metalness: 0.4 }));
    door.position.set(0, 1.15, 4.52);
    const dSign = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 0.3), new THREE.MeshBasicMaterial({ map: makeSignTexture('ВЫХОД ДОМОЙ') }));
    dSign.rotation.y = Math.PI; dSign.position.set(0, 2.55, 4.5);
    officeRoot.add(door, dSign);

    officeJuniorsGroup = new THREE.Group();
    officeRoot.add(officeJuniorsGroup);
  }

  function syncOffice(juniorsCount) {
    if (!initialized || !officeJuniorsGroup) return;
    clearGroup(officeJuniorsGroup);
    officeJuniors = [];

    const count = Math.max(0, Math.min(8, juniorsCount || 0));
    const deskPositions = [
      [-2.5, -2.4], [ 2.5, -2.4],
      [-2.5,  0.4], [ 2.5,  0.4],
      [-2.5, -3.5], [ 2.5, -3.5],
      [-2.5,  1.6], [ 2.5,  1.6]
    ];

    const deskMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.4 });
    const scrMat  = new THREE.MeshBasicMaterial({ map: makeSideScreenTex('VibeCode Junior', '#4ade80') });
    const skinMat = new THREE.MeshStandardMaterial({ color: 0xf1c27d });
    const hoodieCols = [0x3b82f6, 0x10b981, 0xa855f7, 0xf59e0b, 0xec4899, 0x06b6d4, 0xef4444, 0x84cc16];

    for (let i = 0; i < 4; i++) {
      const [dx, dz] = deskPositions[i];
      const desk = new THREE.Mesh(makeRoundedBoxGeo(2.3, 0.07, 1.0, 0.04, 0.01), deskMat);
      desk.position.set(dx, 0.76, dz);
      const mon = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.42, 0.04), new THREE.MeshStandardMaterial({ color: 0x090d16 }));
      mon.position.set(dx, 1.15, dz - 0.2);
      const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.70, 0.36), scrMat);
      scr.position.set(dx, 1.15, dz - 0.175);
      officeJuniorsGroup.add(desk, mon, scr);
    }

    // Спавним живых анимированных джунов, которые печатают код!
    for (let i = 0; i < count; i++) {
      const [dx, dz] = deskPositions[i % 4];
      const xOff = i >= 4 ? 0.65 : -0.35;
      const jr = new THREE.Group();
      const hoodMat = new THREE.MeshStandardMaterial({ color: hoodieCols[i % hoodieCols.length], roughness: 0.7 });

      const body = new THREE.Mesh(makeRoundedBoxGeo(0.38, 0.52, 0.22, 0.07, 0.02), hoodMat);
      body.position.set(0, 0.92, 0);
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 10), skinMat);
      head.position.set(0, 1.34, 0);
      const armL = new THREE.Mesh(new THREE.CapsuleGeometry(0.045, 0.26, 6, 8), hoodMat);
      armL.position.set(-0.2, 0.88, -0.18); armL.rotation.x = Math.PI / 2.2;
      const armR = new THREE.Mesh(new THREE.CapsuleGeometry(0.045, 0.26, 6, 8), hoodMat);
      armR.position.set( 0.2, 0.88, -0.18); armR.rotation.x = Math.PI / 2.2;

      jr.add(body, head, armL, armR);
      jr.position.set(dx + xOff, 0, dz + 0.55);
      officeJuniorsGroup.add(jr);
      officeJuniors.push({ group: jr, head, armL, armR, phase: i * 1.3 });
    }
  }

  function setLocation(loc) {
    if (!initialized) return;
    locationMode = loc || 'apt';
    aptRoot.visible = locationMode === 'apt';
    yardRoot.visible = locationMode === 'yard';
    officeRoot.visible = locationMode === 'office';

    if (locationMode === 'apt') {
      player.x = 0.35; player.z = 2.6; player.yaw = 0; player.pitch = -0.04;
    } else if (locationMode === 'yard') {
      player.x = 0; player.z = 2.5; player.yaw = 0; player.pitch = -0.04;
    } else if (locationMode === 'office') {
      player.x = 0; player.z = 3.2; player.yaw = 0; player.pitch = -0.04;
    }
    camCurrent.x = player.x; camCurrent.z = player.z; camCurrent.yaw = player.yaw; camCurrent.pitch = player.pitch;
    activeStation = null;
    setWeather(weatherType);
    updateLighting(currentHour);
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
      frameMat:   new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.9, roughness: 0.2 }),
      screenMat:  new THREE.MeshPhysicalMaterial({ color: 0x050914, roughness: 0.08, clearcoat: 1.0 }),
      islandMat:  new THREE.MeshStandardMaterial({ color: 0x0b0f19, metalness: 0.55, roughness: 0.25 }),
      lensMat:    new THREE.MeshPhysicalMaterial({ color: 0x020617, roughness: 0.05, clearcoat: 1.0 }),
      lensBezel:  new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.92, roughness: 0.18 }),
      standMat:   new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.4, roughness: 0.35 }),
      acrylicMat: new THREE.MeshPhysicalMaterial({ color: 0xe2e8f0, transparent: true, opacity: 0.42, roughness: 0.1, clearcoat: 1 }),
      flashedMat: new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0ea5e9, emissiveIntensity: 0.85 }),
      mainMat:    new THREE.MeshStandardMaterial({ color: 0xfbbf24, emissive: 0xf59e0b, emissiveIntensity: 0.9 })
    };
  }

  function addLens(parent, x, y, z) {
    const lens = new THREE.Mesh(phoneCache.lensGeo, phoneCache.lensMat);
    lens.rotation.x = Math.PI / 2; lens.position.set(x, y, z);
    const bezel = new THREE.Mesh(phoneCache.lensRingGeo, phoneCache.lensBezel);
    bezel.position.set(x, y, z + 0.0028);
    parent.add(lens, bezel);
  }

  function syncShelf() {
    if (!initialized || !shelfPhonesGroup || typeof state === 'undefined') return;
    initPhoneCache();
    clearGroup(shelfPhonesGroup);

    const shelfYs = [0.38, 0.72, 1.06, 1.40, 1.74, 2.08];
    const perRow = 9;
    const shelfOrder = [3, 2, 4, 1, 5, 0];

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
      return;
    }

    state.ownedPhones.forEach((phoneId, index) => {
      const p = PHONES_CATALOG.find(item => item.id === phoneId);
      if (!p) return;
      const row = Math.floor(index / perRow);
      if (row >= shelfYs.length) return;
      const col = index % perRow;

      const holder = new THREE.Group();
      holder.position.set(3.26, shelfYs[shelfOrder[row]] + 0.009, -1.42 + col * 0.305);
      holder.rotation.y = -Math.PI / 2;

      const isFlashed = state.flashedPhones.includes(p.id);
      const isMain = state.activePhoneName === p.model;

      const standBase = new THREE.Mesh(
        phoneCache.standBaseGeo,
        isMain ? phoneCache.mainMat : (isFlashed ? phoneCache.flashedMat : phoneCache.standMat)
      );
      standBase.position.y = 0.007;
      const standBack = new THREE.Mesh(phoneCache.standBackGeo, phoneCache.acrylicMat);
      standBack.position.set(0, 0.06, -0.025); standBack.rotation.x = -0.22;
      holder.add(standBase, standBack);

      const label = new THREE.Mesh(phoneCache.labelGeo, new THREE.MeshBasicMaterial({ map: makePhoneLabelTex(p.model, isFlashed) }));
      label.position.set(0, 0.018, 0.068); label.rotation.x = -0.52;
      holder.add(label);

      const phone = buildSinglePhoneMesh(p);
      phone.position.set(0, 0.122, 0.004);
      phone.rotation.x = -0.17;
      holder.add(phone);
      shelfPhonesGroup.add(holder);
    });
  }

  // ==================== ПРОРАБОТАННЫЕ ЖИВЫЕ 3D-КОЛЛЕКТОРЫ ====================

  function buildCollectorMesh(cfg) {
    const group = new THREE.Group();
    const jacketMat = new THREE.MeshStandardMaterial({ color: cfg.color || 0x1e293b, roughness: 0.42, metalness: 0.15 });
    const accentMat = new THREE.MeshStandardMaterial({ color: cfg.accentColor || 0xef4444, roughness: 0.5 });
    const shirtMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.85 });
    const pantsMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.85 });
    const skinMat  = new THREE.MeshStandardMaterial({ color: 0xe6b58a, roughness: 0.56 });
    const shoeMat  = new THREE.MeshStandardMaterial({ color: 0x09090b, roughness: 0.65 });
    const goldMat  = new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.9, roughness: 0.2 });
    const eyeWhite = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const pupilMat = new THREE.MeshBasicMaterial({ color: 0x090d16 });
    const darkMat  = new THREE.MeshStandardMaterial({ color: 0x1c1917, roughness: 0.7 });

    const scale = cfg.archetype === 'tank' ? 1.12 : (cfg.archetype === 'boss' ? 1.16 : 1.0);
    group.scale.set(scale, scale, scale);

    function makeLeg(side) {
      const hip = new THREE.Group(); hip.position.set(side * 0.145, 0.84, 0);
      const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.095, 0.3, 8, 12), pantsMat); thigh.position.y = -0.21;
      const knee = new THREE.Group(); knee.position.y = -0.4;
      const shin = new THREE.Mesh(new THREE.CapsuleGeometry(0.078, 0.3, 8, 12), pantsMat); shin.position.y = -0.18;
      const shoe = new THREE.Mesh(makeRoundedBoxGeo(0.15, 0.09, 0.28, 0.04, 0.015), shoeMat); shoe.position.set(0, -0.38, 0.05);
      knee.add(shin, shoe); hip.add(thigh, knee);
      return { hip, knee };
    }
    const legL = makeLeg(-1), legR = makeLeg(1);
    group.add(legL.hip, legR.hip);

    const torso = new THREE.Group(); torso.position.set(0, 0.86, 0);
    const chest = new THREE.Mesh(makeRoundedBoxGeo(0.54, 0.65, 0.30, 0.11, 0.03), jacketMat); chest.position.y = 0.34;
    const belt = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.07, 0.31), darkMat); belt.position.y = 0.03;
    const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.075, 0.03), goldMat); buckle.position.set(0, 0.03, 0.16);
    const shirt = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.09, 0.44, 12), shirtMat); shirt.position.set(0, 0.37, 0.095);
    const stripeL = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.52, 0.03), accentMat); stripeL.position.set(-0.14, 0.36, 0.145);
    const stripeR = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.52, 0.03), accentMat); stripeR.position.set( 0.14, 0.36, 0.145);
    const chain = new THREE.Mesh(new THREE.TorusGeometry(0.125, 0.015, 8, 20), goldMat); chain.rotation.x = Math.PI / 2.6; chain.position.set(0, 0.53, 0.09);

    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.082, 0.14, 12), skinMat); neck.position.y = 0.71;
    const head = new THREE.Group(); head.position.set(0, 0.89, 0);
    const skull = new THREE.Mesh(new THREE.SphereGeometry(0.175, 18, 16), skinMat); skull.scale.set(0.92, 1.08, 0.96);
    const nose = new THREE.Mesh(new THREE.ConeGeometry(0.028, 0.065, 8), skinMat); nose.rotation.x = Math.PI / 2; nose.position.set(0, -0.01, 0.175);

    const eyeL = new THREE.Group(); eyeL.position.set(-0.058, 0.035, 0.155);
    const eyeR = new THREE.Group(); eyeR.position.set( 0.058, 0.035, 0.155);
    [eyeL, eyeR].forEach(e => {
      const w = new THREE.Mesh(new THREE.SphereGeometry(0.026, 10, 8), eyeWhite);
      const p = new THREE.Mesh(new THREE.SphereGeometry(0.013, 8, 8), pupilMat); p.position.z = 0.018;
      e.add(w, p);
    });
    const browL = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.018, 0.02), darkMat); browL.position.set(-0.058, 0.072, 0.162); browL.rotation.z = -0.28;
    const browR = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.018, 0.02), darkMat); browR.position.set( 0.058, 0.072, 0.162); browR.rotation.z =  0.28;
    const jaw = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.024, 0.03), new THREE.MeshStandardMaterial({ color: 0x7f1d1d })); jaw.position.set(0, -0.075, 0.155);
    const beard = new THREE.Mesh(new THREE.SphereGeometry(0.145, 12, 10, 0, Math.PI * 2, Math.PI * 0.52, Math.PI * 0.48), darkMat); beard.position.set(0, -0.04, 0.02);
    head.add(skull, nose, eyeL, eyeR, browL, browR, jaw, beard);

    if (cfg.hatType === 'cap') {
      const capCrown = new THREE.Mesh(new THREE.SphereGeometry(0.18, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.48), darkMat); capCrown.position.y = 0.04;
      const visor = new THREE.Mesh(makeRoundedBoxGeo(0.24, 0.02, 0.16, 0.06, 0.004), accentMat); visor.position.set(0, 0.06, 0.16);
      head.add(capCrown, visor);
    } else if (cfg.hatType === 'ushanka') {
      const furMat = new THREE.MeshStandardMaterial({ color: 0x292524, roughness: 0.95 });
      const top = new THREE.Mesh(makeRoundedBoxGeo(0.36, 0.16, 0.34, 0.06, 0.02), furMat); top.position.y = 0.14;
      const earFL = new THREE.Mesh(makeRoundedBoxGeo(0.06, 0.22, 0.12, 0.02, 0.01), furMat); earFL.position.set(-0.18, 0.02, 0);
      const earFR = new THREE.Mesh(makeRoundedBoxGeo(0.06, 0.22, 0.12, 0.02, 0.01), furMat); earFR.position.set( 0.18, 0.02, 0);
      head.add(top, earFL, earFR);
    } else if (cfg.hatType === 'beanie') {
      const beanie = new THREE.Mesh(new THREE.SphereGeometry(0.184, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.54), darkMat); beanie.position.y = 0.035;
      head.add(beanie);
    } else {
      const shL = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.04, 0.025), pupilMat); shL.position.set(-0.056, 0.036, 0.175);
      const shR = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.04, 0.025), pupilMat); shR.position.set( 0.056, 0.036, 0.175);
      head.add(shL, shR);
    }

    function makeArmPivot(side) {
      const shoulder = new THREE.Group(); shoulder.position.set(side * 0.35, 0.58, 0);
      const sBall = new THREE.Mesh(new THREE.SphereGeometry(0.095, 10, 8), jacketMat);
      const upper = new THREE.Mesh(new THREE.CapsuleGeometry(0.078, 0.22, 8, 12), jacketMat); upper.position.y = -0.16;
      const elbow = new THREE.Group(); elbow.position.y = -0.31;
      const lower = new THREE.Mesh(new THREE.CapsuleGeometry(0.068, 0.22, 8, 12), jacketMat); lower.position.y = -0.14;
      const fist = new THREE.Mesh(new THREE.SphereGeometry(0.074, 10, 8), skinMat); fist.position.y = -0.29;
      elbow.add(lower, fist); shoulder.add(sBall, upper, elbow);
      return { shoulder, elbow };
    }

    const armL = makeArmPivot(-1), armR = makeArmPivot(1);
    torso.add(chest, belt, buckle, shirt, stripeL, stripeR, chain, neck, head, armL.shoulder, armR.shoulder);
    group.add(torso);

    const ring = new THREE.Mesh(new THREE.RingGeometry(0.46, 0.55, 28), new THREE.MeshBasicMaterial({ color: 0xef4444, side: THREE.DoubleSide, transparent: true, opacity: 0.75 }));
    ring.rotation.x = -Math.PI / 2; ring.position.y = 0.025;
    group.add(ring);

    return { group, torso, head, eyeL, eyeR, jaw, armL, armR, legL, legR, jacketMat, ring };
  }

  function spawnDmgNumber(text, color, wx, wy, wz) {
    const container = document.getElementById('dmg-numbers');
    if (!container || !camera) return;
    const v = new THREE.Vector3(wx, wy, wz);
    v.project(camera);
    if (v.z > 1) return;
    const sx = (v.x * 0.5 + 0.5) * window.innerWidth;
    const sy = (-v.y * 0.5 + 0.5) * window.innerHeight;
    const el = document.createElement('div');
    el.className = 'dmg-float';
    el.textContent = text;
    el.style.color = color;
    el.style.left = Math.max(40, Math.min(window.innerWidth - 40, sx + (Math.random() - 0.5) * 40)) + 'px';
    el.style.top = Math.max(50, Math.min(window.innerHeight - 50, sy)) + 'px';
    container.appendChild(el);
    setTimeout(() => el.remove(), 820);
  }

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

  function startFight(cfg) {
    if (!initialized || fight) return;
    if (locationMode !== 'apt') setLocation('apt');
    setCameraMode('walk');
    if (heldPhoneGroup) heldPhoneGroup.visible = false;

    const model = buildCollectorMesh(cfg);
    model.group.position.set(0.35, 0, 2.65);
    aptRoot.add(model.group);

    const dx = 0.35 - player.x, dz = 2.65 - player.z;
    player.yaw = Math.atan2(-dx, -dz);
    player.pitch = -0.04;

    fight = {
      enemyName: cfg.name || '🤬 Коллектор Игорь',
      olegHp: 100, olegMaxHp: 100,
      enemyHp: cfg.hp || 100, enemyMaxHp: cfg.hp || 100,
      enemyDmg: cfg.dmg || 14, enemySpeed: cfg.speed || 1.65,
      reward: cfg.reward || 5000, model,
      x: 0.35, z: 2.65, walkPhase: 0, breathPhase: 0, blinkTimer: 2.0,
      strafeDir: 1, strafeTimer: 1.4, aiState: 'taunt', aiTimer: 0.85,
      attackType: 'hook', hitFlash: 0, recoil: 0,
      punchCdUntil: 0, heavyCdUntil: 0, blockUntil: 0, blockCdUntil: 0
    };

    fistsGroup.visible = true;
    document.getElementById('fight-hud').classList.remove('hidden');
    document.getElementById('open-phone-btn').classList.add('hidden');
    document.getElementById('interact-btn').classList.add('hidden');
    document.getElementById('drink-coffee-btn').classList.add('hidden');
    document.getElementById('eat-food-btn').classList.add('hidden');
    document.getElementById('door-alt-btn').classList.add('hidden');
    document.getElementById('hud-hint').textContent = '👊 Бей • 💥 Хук пробивает блок • 🛡️ Блокируй замах!';
    document.getElementById('crosshair').classList.add('combat');
    document.getElementById('fight-warn').classList.add('hidden');
    updateFightUI();
  }

  function finishFightNow(won) {
    if (!fight) return;
    const f = fight;
    fight = null;
    if (f.model && f.model.group) aptRoot.remove(f.model.group);
    fistsGroup.visible = false;
    if (heldPhoneGroup && heldPhoneId) heldPhoneGroup.visible = true;
    document.getElementById('fight-hud').classList.add('hidden');
    document.getElementById('fight-warn').classList.add('hidden');
    document.getElementById('open-phone-btn').classList.remove('hidden');
    document.getElementById('hud-hint').textContent = 'Слева — ходьба • По экрану — обзор';
    document.getElementById('crosshair').classList.remove('combat');
    activeStation = null;

    if (won && typeof onCollectorFightWin === 'function') onCollectorFightWin(f.enemyName, f.reward);
    else if (!won && typeof onCollectorFightLose === 'function') onCollectorFightLose(f.enemyName);
  }

  function tryHitEnemy(dmg, range, knockback, isHeavy) {
    if (!fight || fight.aiState === 'knockout') return false;
    const dx = fight.x - player.x, dz = fight.z - player.z;
    const dist = Math.hypot(dx, dz);
    if (dist > range) return false;
    const fwdX = -Math.sin(player.yaw), fwdZ = -Math.cos(player.yaw);
    if (dist > 1.35 && ((dx * fwdX + dz * fwdZ) / (dist || 1)) < 0.18) return false;

    let finalDmg = dmg, labelColor = isHeavy ? '#fbbf24' : '#f8fafc', labelText = `-${finalDmg}`;
    if (fight.aiState === 'guard' && !isHeavy) {
      finalDmg = Math.max(4, Math.floor(dmg * 0.3));
      labelText = `🛡️ -${finalDmg}`; labelColor = '#7dd3fc';
      if (typeof SFX !== 'undefined') SFX.block();
    } else if (fight.aiState === 'guard' && isHeavy) {
      finalDmg = Math.floor(dmg * 1.2);
      labelText = `💥 ПРОБИЛ -${finalDmg}`; labelColor = '#fb923c';
      fight.aiState = 'stun'; fight.aiTimer = 1.15;
    } else if (fight.aiState === 'stun') {
      finalDmg = Math.floor(dmg * 1.35);
      labelText = `⚡ КРИТ -${finalDmg}`; labelColor = '#fde047';
    }

    fight.enemyHp -= finalDmg;
    fight.hitFlash = 0.2;
    fight.recoil = isHeavy ? 1.0 : 0.6;
    spawnDmgNumber(labelText, labelColor, fight.x, 1.85, fight.z);

    fight.x = Math.max(-2.85, Math.min(2.85, fight.x + (dx / (dist || 1)) * knockback));
    fight.z = Math.max(-2.55, Math.min(2.95, fight.z + (dz / (dist || 1)) * knockback));

    if (isHeavy && fight.aiState === 'windup') {
      fight.aiState = 'stun'; fight.aiTimer = 1.0;
      document.getElementById('fight-warn').classList.add('hidden');
      spawnDmgNumber('😵 СБИЛ ЗАМАХ!', '#38bdf8', fight.x, 2.05, fight.z);
    }

    updateFightUI();
    if (fight.enemyHp <= 0) {
      fight.enemyHp = 0; fight.aiState = 'knockout'; fight.aiTimer = 1.15;
      document.getElementById('fight-warn').classList.add('hidden');
      spawnDmgNumber('🏆 НОКАУТ!', '#4ade80', fight.x, 2.0, fight.z);
      if (typeof SFX !== 'undefined') SFX.heavyHit();
      updateFightUI();
    }
    return true;
  }

  function playerPunch() {
    if (!fight || paused || fight.aiState === 'knockout') return;
    const now = performance.now();
    if (now < fight.punchCdUntil) return;
    fight.punchCdUntil = now + 330; punchAnim = 1; punchHand = punchHand === 1 ? -1 : 1;
    const hit = tryHitEnemy(17, 2.6, 0.28, false);
    if (typeof SFX !== 'undefined') { if (hit) SFX.punch(); else SFX.click(); }
  }

  function playerHeavy() {
    if (!fight || paused || fight.aiState === 'knockout') return;
    const now = performance.now();
    if (now < fight.heavyCdUntil) return;
    fight.heavyCdUntil = now + 2300; fight.punchCdUntil = now + 480; punchAnim = 1; punchHand = 2; shakeTimer = 0.13;
    const hit = tryHitEnemy(38, 2.9, 0.92, true);
    if (typeof SFX !== 'undefined') { if (hit) SFX.heavyHit(); else SFX.click(); }
    updateFightUI();
  }

  function playerBlock() {
    if (!fight || paused || fight.aiState === 'knockout') return;
    const now = performance.now();
    if (now < fight.blockCdUntil) return;
    fight.blockUntil = now + 1150; fight.blockCdUntil = now + 1450;
    if (typeof SFX !== 'undefined') SFX.block();
    updateFightUI();
  }

  function updateFightAI(dt) {
    if (!fight) return;
    const now = performance.now();
    const m = fight.model;
    const dx = player.x - fight.x, dz = player.z - fight.z;
    const dist = Math.hypot(dx, dz) || 0.001;

    if (fight.aiState === 'knockout') {
      fight.aiTimer -= dt;
      m.group.rotation.x = Math.max(-Math.PI / 2, m.group.rotation.x - dt * 3.8);
      m.group.position.y = Math.max(0.14, m.group.position.y - dt * 0.2);
      m.armL.shoulder.rotation.z = -0.7; m.armR.shoulder.rotation.z = 0.7;
      if (fight.aiTimer <= 0) finishFightNow(true);
      return;
    }

    fight.breathPhase += dt * 4.5;
    fight.blinkTimer -= dt;
    if (fight.blinkTimer <= 0) fight.blinkTimer = 2.4 + Math.random() * 2.2;
    const blinking = fight.blinkTimer < 0.11;
    m.eyeL.scale.y = blinking ? 0.12 : 1.0; m.eyeR.scale.y = blinking ? 0.12 : 1.0;
    m.torso.position.y = 0.86 + Math.sin(fight.breathPhase) * 0.018;
    m.group.rotation.y = Math.atan2(dx, dz);

    if (fight.recoil > 0) fight.recoil = Math.max(0, fight.recoil - dt * 4.5);
    m.head.rotation.x = -fight.recoil * 0.45;
    m.torso.rotation.x = -fight.recoil * 0.28;

    if (fight.hitFlash > 0) {
      fight.hitFlash -= dt; m.jacketMat.emissive.setHex(0xef4444); m.jacketMat.emissiveIntensity = 0.85;
    } else {
      m.jacketMat.emissive.setHex(0x000000); m.jacketMat.emissiveIntensity = 0;
    }

    m.jaw.scale.y = (fight.aiState === 'taunt' || fight.aiState === 'windup') ? (1.0 + Math.abs(Math.sin(now * 0.025)) * 1.4) : 0.7;

    if (fight.aiState === 'taunt') {
      fight.aiTimer -= dt;
      m.armL.shoulder.rotation.x = -1.1; m.armR.shoulder.rotation.x = -1.1;
      m.armL.elbow.rotation.x = -1.2; m.armR.elbow.rotation.x = -1.2;
      if (fight.aiTimer <= 0) fight.aiState = 'chase';
    } else if (fight.aiState === 'chase') {
      fight.strafeTimer -= dt;
      if (fight.strafeTimer <= 0) { fight.strafeDir = -fight.strafeDir; fight.strafeTimer = 1.1 + Math.random() * 1.1; }
      if (dist > 1.48) {
        const step = fight.enemySpeed * dt;
        fight.x = Math.max(-2.85, Math.min(2.85, fight.x + (dx / dist) * step + (-dz / dist) * fight.strafeDir * step * 0.42));
        fight.z = Math.max(-2.55, Math.min(2.95, fight.z + (dz / dist) * step + ( dx / dist) * fight.strafeDir * step * 0.42));
        fight.walkPhase += dt * 9.5;
        m.legL.hip.rotation.x = Math.sin(fight.walkPhase) * 0.48;
        m.legR.hip.rotation.x = -Math.sin(fight.walkPhase) * 0.48;
        m.armL.shoulder.rotation.x = -0.95 + Math.cos(fight.walkPhase) * 0.14;
        m.armR.shoulder.rotation.x = -0.95 - Math.cos(fight.walkPhase) * 0.14;
        m.armL.elbow.rotation.x = -1.35; m.armR.elbow.rotation.x = -1.35;
      } else {
        if (Math.random() < 0.24) {
          fight.aiState = 'guard'; fight.aiTimer = 0.85;
        } else {
          fight.aiState = 'windup';
          fight.attackType = Math.random() < 0.5 ? 'rightHook' : 'overhead';
          fight.aiTimer = fight.attackType === 'overhead' ? 0.78 : 0.64;
          document.getElementById('fight-warn').classList.remove('hidden');
          if (typeof SFX !== 'undefined') SFX.bugAlert();
          if (typeof speakVoice === 'function') speakVoice('collector', 'Получай!');
        }
      }
    } else if (fight.aiState === 'guard') {
      fight.aiTimer -= dt;
      m.armL.shoulder.rotation.x = -1.55; m.armR.shoulder.rotation.x = -1.55;
      m.armL.elbow.rotation.x = -1.8; m.armR.elbow.rotation.x = -1.8;
      if (fight.aiTimer <= 0) fight.aiState = 'chase';
    } else if (fight.aiState === 'windup') {
      fight.aiTimer -= dt;
      if (fight.attackType === 'overhead') {
        m.armL.shoulder.rotation.x = -2.5; m.armR.shoulder.rotation.x = -2.5; m.torso.rotation.x = -0.18;
      } else {
        m.armR.shoulder.rotation.x = -1.4; m.armR.shoulder.rotation.z = 0.85; m.torso.rotation.y = -0.45;
      }
      if (fight.aiTimer <= 0) {
        document.getElementById('fight-warn').classList.add('hidden');
        m.torso.rotation.y = 0.35; m.torso.rotation.x = 0.25; m.armR.shoulder.rotation.z = 0;
        m.armL.shoulder.rotation.x = -1.2; m.armR.shoulder.rotation.x = -1.2;
        if (dist < 2.2) {
          const hitDmg = fight.attackType === 'overhead' ? Math.ceil(fight.enemyDmg * 1.25) : fight.enemyDmg;
          if (now < fight.blockUntil) {
            fight.olegHp -= Math.ceil(hitDmg * 0.2);
            fight.aiState = 'stun'; fight.aiTimer = 1.3;
            spawnDmgNumber('🛡️ БЛОК! ОГЛУШЁН!', '#38bdf8', fight.x, 2.0, fight.z);
            if (typeof SFX !== 'undefined') SFX.block();
            shakeTimer = 0.1;
          } else {
            fight.olegHp -= hitDmg; fight.aiState = 'recover'; fight.aiTimer = 0.72;
            flashDamageScreen(); shakeTimer = 0.22;
            if (typeof SFX !== 'undefined') SFX.hurt();
          }
          updateFightUI();
          if (fight.olegHp <= 0) { finishFightNow(false); return; }
        } else {
          fight.aiState = 'recover'; fight.aiTimer = 0.55;
        }
      }
    } else if (fight.aiState === 'recover') {
      fight.aiTimer -= dt; m.torso.rotation.y = 0; m.torso.rotation.x = 0;
      if (fight.aiTimer <= 0) fight.aiState = 'chase';
    } else if (fight.aiState === 'stun') {
      fight.aiTimer -= dt; m.torso.rotation.x = -0.22; m.head.rotation.z = Math.sin(now * 0.02) * 0.25;
      m.armL.shoulder.rotation.x = 0.2; m.armR.shoulder.rotation.x = 0.2;
      if (fight.aiTimer <= 0) { m.torso.rotation.x = 0; m.head.rotation.z = 0; fight.aiState = 'chase'; }
    }

    m.group.position.set(fight.x, 0, fight.z);
    const blocking = now < fight.blockUntil;
    if (punchAnim > 0) punchAnim = Math.max(0, punchAnim - dt * 5.2);
    const thrust = Math.sin(punchAnim * Math.PI);
    if (blocking) {
      leftFist.position.set(-0.14, -0.14, -0.35); rightFist.position.set(0.14, -0.14, -0.35);
    } else {
      const lT = (punchHand === -1 || punchHand === 2) ? thrust * 0.28 : 0;
      const rT = (punchHand === 1 || punchHand === 2) ? thrust * 0.30 : 0;
      leftFist.position.set(-0.27 + lT * 0.35, -0.23 + lT * 0.15, -0.44 - lT);
      rightFist.position.set(0.27 - rT * 0.35, -0.23 + rT * 0.15, -0.44 - rT);
    }
    updateFightUI();
  }

  // ==================== ОСВЕЩЕНИЕ, ВЫКЛЮЧАТЕЛЬ И ОКНО ====================

  function updateLighting(hour) {
    currentHour = hour;
    if (!initialized) return;

    if (clockHourHand && clockMinHand && typeof state !== 'undefined') {
      clockHourHand.rotation.z = -((hour % 12) / 12) * Math.PI * 2;
      clockMinHand.rotation.z = -(state.minute / 60) * Math.PI * 2;
    }

    const isDay = hour >= 7 && hour < 17;
    const isSunset = hour >= 17 && hour < 21;
    const isStormy = weatherType === 'rain' || weatherType === 'storm';

    let skyHex = isDay ? (isStormy ? 0x334155 : 0x38bdf8) : (isSunset ? 0xc2410c : 0x060b18);
    if (weatherType === 'snow' && isDay) skyHex = 0x94a3b8;

    scene.background.setHex(skyHex);
    if (skyMat) skyMat.color.setHex(skyHex);
    if (sunMesh) {
      sunMesh.visible = !isStormy && weatherType !== 'snow';
      sunMesh.material.color.setHex(isDay ? 0xfef08a : (isSunset ? 0xfb923c : 0xe2e8f0));
      sunMesh.position.y = isDay ? 12 : (isSunset ? 4.5 : 10);
    }
    if (starsGroup) starsGroup.visible = !isDay && !isSunset && !isStormy;

    if (sunLight && ceilingLight) {
      if (locationMode === 'yard') {
        sunLight.intensity = isDay ? (isStormy ? 0.5 : 1.15) : 0.4;
        ceilingLight.intensity = 0.2;
      } else if (locationMode === 'office') {
        sunLight.intensity = 0.5;
        ceilingLight.intensity = 1.25;
      } else {
        sunLight.intensity = isDay ? (isStormy ? 0.35 : 0.88) : (isSunset ? 0.6 : 0.25);
        ceilingLight.intensity = lightOn ? (isDay ? 0.85 : 1.05) : 0.04;
      }
    }
    if (pcGlowLight) pcGlowLight.intensity = (locationMode === 'apt') ? (lightOn ? 0.45 : 1.25) : 0;
  }

  function toggleRoomLight() {
    lightOn = !lightOn;
    if (lightSwitchLever) lightSwitchLever.rotation.x = lightOn ? 0.25 : -0.25;
    updateLighting(currentHour);
    return lightOn;
  }

  function toggleWindow() {
    windowOpen = !windowOpen;
    return windowOpen;
  }

  // ==================== РЕЖИМЫ КАМЕРЫ И СТАНЦИИ ====================

  function setCameraMode(mode) {
    cameraMode = mode;
    joy.id = null; joy.dx = 0; joy.dy = 0;
    const knob = document.getElementById('joy-knob');
    if (knob) knob.style.transform = 'translate(0px, 0px)';

    const showHud = mode === 'walk';
    document.getElementById('hud-top').classList.toggle('hidden', !showHud);
    document.getElementById('hud-hint').classList.toggle('hidden', !showHud);
    document.getElementById('crosshair').classList.toggle('hidden', !showHud);
    document.getElementById('joy-zone').classList.toggle('hidden', !showHud);
    document.getElementById('open-phone-btn').classList.toggle('hidden', !showHud || !!fight);
    if (!showHud) {
      document.getElementById('interact-btn').classList.add('hidden');
      document.getElementById('drink-coffee-btn').classList.add('hidden');
      document.getElementById('eat-food-btn').classList.add('hidden');
      document.getElementById('door-alt-btn').classList.add('hidden');
    } else {
      activeStation = null;
      const bezel = document.getElementById('pc-monitor-bezel');
      if (bezel) bezel.style.opacity = '0';
    }

    if (pocketPhoneGroup) pocketPhoneGroup.visible = mode === 'phone';
    if (heldPhoneGroup) heldPhoneGroup.visible = mode === 'walk' && !!heldPhoneId && !fight;
  }

  function bindControls() {
    const joyZone = document.getElementById('joy-zone');
    const joyKnob = document.getElementById('joy-knob');
    const canvas = document.getElementById('room-canvas');

    function updateJoy(clientX, clientY) {
      let dx = clientX - joy.cx, dy = clientY - joy.cy;
      const dist = Math.hypot(dx, dy);
      if (dist > joy.maxR) { dx = (dx / dist) * joy.maxR; dy = (dy / dist) * joy.maxR; }
      joy.dx = dx / joy.maxR; joy.dy = dy / joy.maxR;
      joyKnob.style.transform = `translate(${dx}px, ${dy}px)`;
    }

    joyZone.addEventListener('touchstart', e => {
      e.preventDefault();
      if (joy.id !== null || cameraMode !== 'walk') return;
      const t = e.changedTouches[0], rect = joyZone.getBoundingClientRect();
      joy.id = t.identifier; joy.cx = rect.left + rect.width / 2; joy.cy = rect.top + rect.height / 2;
      updateJoy(t.clientX, t.clientY);
    }, { passive: false });

    joyZone.addEventListener('touchmove', e => {
      e.preventDefault();
      for (const t of e.changedTouches) if (t.identifier === joy.id) updateJoy(t.clientX, t.clientY);
    }, { passive: false });

    const resetJoy = e => {
      for (const t of e.changedTouches) {
        if (t.identifier === joy.id) { joy.id = null; joy.dx = 0; joy.dy = 0; joyKnob.style.transform = 'translate(0px, 0px)'; }
      }
    };
    joyZone.addEventListener('touchend', resetJoy);
    joyZone.addEventListener('touchcancel', resetJoy);

    canvas.addEventListener('touchstart', e => {
      if (look.id !== null || cameraMode !== 'walk') return;
      const t = e.changedTouches[0];
      look.id = t.identifier; look.lastX = t.clientX; look.lastY = t.clientY;
    }, { passive: true });

    canvas.addEventListener('touchmove', e => {
      if (cameraMode !== 'walk') return;
      for (const t of e.changedTouches) {
        if (t.identifier === look.id) {
          player.yaw -= (t.clientX - look.lastX) * 0.0055;
          player.pitch = Math.max(-1.05, Math.min(1.05, player.pitch - (t.clientY - look.lastY) * 0.0045));
          look.lastX = t.clientX; look.lastY = t.clientY;
        }
      }
    }, { passive: true });

    const endLook = e => { for (const t of e.changedTouches) if (t.identifier === look.id) look.id = null; };
    canvas.addEventListener('touchend', endLook);
    canvas.addEventListener('touchcancel', endLook);

    canvas.addEventListener('mousedown', e => { if (cameraMode !== 'walk') return; look.mouseDown = true; look.lastX = e.clientX; look.lastY = e.clientY; });
    window.addEventListener('mousemove', e => {
      if (!look.mouseDown || paused || cameraMode !== 'walk') return;
      player.yaw -= (e.clientX - look.lastX) * 0.005;
      player.pitch = Math.max(-1.05, Math.min(1.05, player.pitch - (e.clientY - look.lastY) * 0.004));
      look.lastX = e.clientX; look.lastY = e.clientY;
    });
    window.addEventListener('mouseup', () => { look.mouseDown = false; });
  }

  function isBlocked(nx, nz) {
    if (locationMode === 'yard') {
      if (nx < -10.5 || nx > 10.5 || nz < -6.5 || nz > 3.6) return true;
      for (const c of yardColliders) if (nx > c.x1 && nx < c.x2 && nz > c.z1 && nz < c.z2) return true;
      return false;
    }
    if (locationMode === 'office') {
      if (nx < -4.6 || nx > 4.6 || nz < -4.1 || nz > 4.1) return true;
      for (const c of officeColliders) if (nx > c.x1 && nx < c.x2 && nz > c.z1 && nz < c.z2) return true;
      return false;
    }
    if (nx < -3.1 || nx > 3.1 || nz < -3.1 || nz > 3.1) return true;
    for (const c of aptColliders) if (nx > c.x1 && nx < c.x2 && nz > c.z1 && nz < c.z2) return true;
    return false;
  }

  function checkStations() {
    if (fight || cameraMode !== 'walk') return;

    let list = [];
    if (locationMode === 'apt') {
      list = [
        { id: 'pc',          x: -0.9,  z: -2.35, r: 2.0,  label: '💻 Сесть за ПК' },
        { id: 'shelf',       x: 2.7,   z: -0.2,  r: 2.25, label: '📱 Витрина с телефонами' },
        { id: 'sofa',        x: -2.15, z: 0.55,  r: 1.85, label: '🛋️ Поспать на диване (+Энергия)' },
        { id: 'window',      x: 1.7,   z: -2.95, r: 1.7,  label: windowOpen ? '🪟 Закрыть окно' : '🪟 Открыть окно' },
        { id: 'lightswitch', x: -0.55, z: 3.15,  r: 1.25, label: lightOn ? '💡 Выключить свет (RGB)' : '💡 Включить свет' },
        { id: 'door',        x: 0.55,  z: 3.15,  r: 1.55, label: '🚪 Выйти во двор' }
      ];
      if (catData) list.push({ id: 'cat', x: catData.x, z: catData.z, r: 1.65, label: '🐱 Погладить кота Барсика (-12% 🧠)' });
      if (guestData) list.push({ id: 'guest', x: guestData.x, z: guestData.z, r: 1.85, label: `🗣️ Поговорить: ${guestData.cfg.name}` });
    } else if (locationMode === 'yard') {
      list = [
        { id: 'yard_home',   x: 0,    z: 3.3,  r: 2.2, label: '🏠 Вернуться в квартиру' },
        { id: 'yard_kiosk',  x: -4.8, z: -1.3, r: 2.5, label: '🌯 Купить шаурму у Ашота (450 ₽)' },
        { id: 'yard_car',    x: 3.8,  z: -1.3, r: 2.6, label: currentCarCfg ? `🚗 ${currentCarCfg.name} (Поехать в IT-Офис)` : '🚗 Купить машину в ОлегАвто' }
      ];
    } else if (locationMode === 'office') {
      list = [
        { id: 'office_exit', x: 0, z: 3.9,  r: 2.2, label: '🏠 Вернуться домой' },
        { id: 'office_desk', x: 0, z: -2.0, r: 3.0, label: '💼 Управление IT-компанией' }
      ];
    }

    let best = null, bestDist = 999;
    for (let i = 0; i < list.length; i++) {
      const s = list[i];
      const d = Math.hypot(player.x - s.x, player.z - s.z);
      if (d < s.r && d < bestDist) { best = s; bestDist = d; }
    }

    const bestId = best ? best.id : null;
    if (bestId !== activeStation) {
      activeStation = bestId;
      const btn = document.getElementById('interact-btn');
      const cofBtn = document.getElementById('drink-coffee-btn');
      const eatBtn = document.getElementById('eat-food-btn');
      const altBtn = document.getElementById('door-alt-btn');
      const cross = document.getElementById('crosshair');

      if (best) {
        let lbl = best.label;
        if (best.id === 'shelf' && typeof state !== 'undefined') {
          lbl = `📱 Витрина (${state.ownedPhones.length}/${PHONES_CATALOG.length})`;
        } else if (best.id === 'door' && typeof state !== 'undefined') {
          const canFightToday = getTotalDebt() > 0 && state.lastRaidDay < state.day;
          lbl = canFightToday ? '🚪 Открыть дверь коллекторам (Бой!)' : '🚪 Выйти во двор';
        }
        btn.textContent = lbl;
        btn.classList.remove('hidden');
        cofBtn.classList.toggle('hidden', best.id !== 'pc');

        const hasDeskFood = typeof state !== 'undefined' && !!state.deskFood;
        eatBtn.classList.toggle('hidden', !(hasDeskFood && (best.id === 'sofa' || best.id === 'pc')));
        if (hasDeskFood) eatBtn.textContent = `${state.deskFood.icon} Съесть ${state.deskFood.name}`;

        const hasOffice = typeof state !== 'undefined' && state.officeOwned;
        altBtn.classList.toggle('hidden', !(best.id === 'door' && hasOffice));
        cross.classList.add('active');
      } else {
        btn.classList.add('hidden');
        cofBtn.classList.add('hidden');
        eatBtn.classList.add('hidden');
        altBtn.classList.add('hidden');
        cross.classList.remove('active');
      }
    }
  }

  function lerpAngle(cur, target, k) {
    let diff = target - cur;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    return cur + diff * k;
  }

  // ==================== ГЛАВНЫЙ ЦИКЛ 3D ====================

  let lastTime = performance.now();

  function animate(now) {
    requestAnimationFrame(animate);
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;
    if (paused) return;

    // 1. Вентиляторы ПК и пар кофе
    for (let i = 0; i < pcFans.length; i++) pcFans[i].rotation.z -= dt * 7.5;
    for (let i = 0; i < steamParticles.length; i++) {
      const sp = steamParticles[i];
      sp.phase += dt * 1.4;
      const cycle = sp.phase % 1;
      sp.mesh.position.y = 0.06 + cycle * 0.16;
      sp.mesh.position.x = Math.sin(sp.phase * 4) * 0.015;
      sp.mesh.scale.setScalar(0.6 + cycle * 1.2);
      sp.mesh.material.opacity = (1 - cycle) * 0.35;
    }

    if (coffeeSipAnim > 0 && coffeeMugGroup) {
      coffeeSipAnim = Math.max(0, coffeeSipAnim - dt * 1.6);
      const lift = Math.sin(coffeeSipAnim * Math.PI);
      coffeeMugGroup.position.y = 0.84 + lift * 0.22;
      coffeeMugGroup.rotation.z = -lift * 0.45;
    }

    // 2. Плавное открывание/закрывание створки окна
    if (windowCasementPivot) {
      const tgtOpen = windowOpen ? 1 : 0;
      windowOpenProgress += (tgtOpen - windowOpenProgress) * Math.min(1, dt * 6);
      windowCasementPivot.rotation.y = windowOpenProgress * 1.15;
    }

    // 3. Рыбки в аквариуме
    for (let i = 0; i < aquariumFish.length; i++) {
      const f = aquariumFish[i];
      f.phase += dt * f.speed;
      f.mesh.position.z = Math.sin(f.phase) * 0.34;
      f.mesh.position.x = Math.cos(f.phase * 0.7) * 0.12;
      f.mesh.rotation.y = Math.cos(f.phase) > 0 ? 0 : Math.PI;
    }

    // 4. 3D-кот гуляет по комнате и машет хвостом
    if (catData && locationMode === 'apt') {
      catData.phase += dt * 5;
      catData.tailPivot.rotation.z = Math.sin(catData.phase) * 0.45;
      const cdx = catData.tx - catData.x, cdz = catData.tz - catData.z;
      const cdist = Math.hypot(cdx, cdz);
      if (cdist > 0.12) {
        const sp = 0.75 * dt;
        catData.x += (cdx / cdist) * sp;
        catData.z += (cdz / cdist) * sp;
        catData.group.position.set(catData.x, 0, catData.z);
        catData.group.rotation.y = Math.atan2(cdx, cdz);
        catData.legs.forEach((l, idx) => { l.rotation.x = Math.sin(catData.phase * 2 + idx * Math.PI) * 0.45; });
      } else {
        catData.waitTimer -= dt;
        catData.legs.forEach(l => { l.rotation.x = 0; });
        if (catData.waitTimer <= 0) {
          catData.tx = -0.8 + Math.random() * 2.5;
          catData.tz = -1.2 + Math.random() * 3.0;
          catData.waitTimer = 3 + Math.random() * 4;
        }
      }
    }

    // 5. 3D-гость машет рукой и смотрит на Олега
    if (guestData && locationMode === 'apt') {
      guestData.phase += dt * 4;
      guestData.group.rotation.y = Math.atan2(player.x - guestData.x, player.z - guestData.z);
      guestData.waveArm.rotation.z = 2.4 + Math.sin(guestData.phase) * 0.28;
    }

    // 6. Джуны в IT-офисе печатают код
    if (locationMode === 'office') {
      for (let i = 0; i < officeJuniors.length; i++) {
        const jr = officeJuniors[i];
        jr.phase += dt * 10;
        jr.armL.position.y = 0.88 + Math.sin(jr.phase) * 0.03;
        jr.armR.position.y = 0.88 - Math.sin(jr.phase) * 0.03;
        jr.head.rotation.x = 0.12 + Math.sin(jr.phase * 0.25) * 0.06;
      }
    }

    // 7. Трафик машин и маячки башен
    for (let i = 0; i < trafficCars.length; i++) {
      const tc = trafficCars[i];
      tc.mesh.position.x += tc.dir * tc.speed * dt;
      if (tc.dir === 1 && tc.mesh.position.x > 22) tc.mesh.position.x = -20;
      if (tc.dir === -1 && tc.mesh.position.x < -20) tc.mesh.position.x = 22;
    }
    const blinkOn = Math.sin(now * 0.005) > 0;
    for (let i = 0; i < beaconLights.length; i++) beaconLights[i].visible = blinkOn;

    // 8. Погода (дождь / снег / молнии)
    for (let i = 0; i < weatherParticles.length; i++) {
      const wp = weatherParticles[i];
      wp.mesh.position.y -= wp.speed * dt;
      wp.mesh.position.x += wp.drift * dt;
      if (wp.mesh.position.y < -1) {
        wp.mesh.position.y = 10 + Math.random() * 2;
        wp.mesh.position.x = -12 + Math.random() * 24;
      }
    }
    if (weatherType === 'storm') {
      lightningTimer -= dt;
      if (lightningTimer <= 0) {
        lightningTimer = 7 + Math.random() * 8;
        const lf = document.getElementById('lightning-flash');
        if (lf) { lf.classList.add('show'); setTimeout(() => lf.classList.remove('show'), 110); }
        if (typeof SFX !== 'undefined' && typeof playTone === 'function') playTone(75, 0.45, 'sawtooth', 0.12);
      }
    }

    // 9. Движение игрока и плавная камера
    let pcDistToTarget = 0;
    if (cameraMode === 'walk') {
      const fwd = -joy.dy, strafe = joy.dx;
      const speed = fight ? 2.9 : (locationMode === 'yard' ? 3.5 : 2.65);
      if (Math.abs(fwd) > 0.05 || Math.abs(strafe) > 0.05) {
        const vx = (-Math.sin(player.yaw) * fwd + Math.cos(player.yaw) * strafe) * speed * dt;
        const vz = (-Math.cos(player.yaw) * fwd - Math.sin(player.yaw) * strafe) * speed * dt;
        if (!isBlocked(player.x + vx, player.z)) player.x += vx;
        if (!isBlocked(player.x, player.z + vz)) player.z += vz;
        player.bob += dt * 9;
      }
      const lerpK = Math.min(1, dt * 10);
      camCurrent.x += (player.x - camCurrent.x) * lerpK;
      camCurrent.y += ((player.y + Math.sin(player.bob) * 0.022) - camCurrent.y) * lerpK;
      camCurrent.z += (player.z - camCurrent.z) * lerpK;
      camCurrent.yaw = lerpAngle(camCurrent.yaw, player.yaw, lerpK);
      camCurrent.pitch += (player.pitch - camCurrent.pitch) * lerpK;
    } else if (cameraMode === 'pc') {
      const tgt = getPcCameraTarget();
      const sway = Math.sin(now * 0.0014) * 0.006;
      const lerpK = Math.min(1, dt * 8.5);
      camCurrent.x += (tgt.x - camCurrent.x) * lerpK;
      camCurrent.y += (tgt.y + sway - camCurrent.y) * lerpK;
      camCurrent.z += (tgt.z - camCurrent.z) * lerpK;
      camCurrent.yaw = lerpAngle(camCurrent.yaw, tgt.yaw, lerpK);
      camCurrent.pitch += (tgt.pitch - camCurrent.pitch) * lerpK;
      pcDistToTarget = Math.hypot(tgt.x - camCurrent.x, tgt.y - camCurrent.y, tgt.z - camCurrent.z);
    } else if (cameraMode === 'phone') {
      const sway = Math.sin(now * 0.0015) * 0.012;
      const lerpK = Math.min(1, dt * 8);
      camCurrent.x += (player.x - camCurrent.x) * lerpK;
      camCurrent.y += (player.y + sway - camCurrent.y) * lerpK;
      camCurrent.z += (player.z - camCurrent.z) * lerpK;
      camCurrent.yaw = lerpAngle(camCurrent.yaw, player.yaw, lerpK);
      camCurrent.pitch += (-0.18 - camCurrent.pitch) * lerpK;
    }

    const targetPhoneP = cameraMode === 'phone' ? 1 : 0;
    pocketPhoneProgress += (targetPhoneP - pocketPhoneProgress) * Math.min(1, dt * 10);
    if (pocketPhoneGroup) {
      pocketPhoneGroup.position.y = -0.52 + pocketPhoneProgress * 0.49;
      pocketPhoneGroup.rotation.x = (1 - pocketPhoneProgress) * 0.6;
      pocketPhoneGroup.visible = pocketPhoneProgress > 0.05;
    }

    if (heldPhoneGroup && heldPhoneGroup.visible) {
      heldPhoneGroup.position.y = -0.18 + Math.sin(now * 0.003) * 0.008;
    }

    if (fight) updateFightAI(dt);

    let sx = 0, sy = 0;
    if (shakeTimer > 0) {
      shakeTimer -= dt;
      sx = (Math.random() - 0.5) * 0.06;
      sy = (Math.random() - 0.5) * 0.06;
    }

    camera.position.set(camCurrent.x + sx, camCurrent.y + sy, camCurrent.z);
    camera.rotation.y = camCurrent.yaw;
    camera.rotation.x = camCurrent.pitch;

    checkStations();
    renderer.render(scene, camera);
    if (cameraMode === 'pc') updatePcScreenOverlay(pcDistToTarget);
  }

  function init() {
    if (typeof THREE === 'undefined') { console.error('Three.js не загружен'); return; }
    const canvas = document.getElementById('room-canvas');
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x38bdf8);

    camera = new THREE.PerspectiveCamera(68, window.innerWidth / window.innerHeight, 0.05, 70);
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

    // Небо (общее для квартиры и двора)
    skyMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, side: THREE.BackSide });
    skyMesh = new THREE.Mesh(new THREE.SphereGeometry(46, 16, 12), skyMat);
    sunMesh = new THREE.Mesh(new THREE.SphereGeometry(1.4, 14, 12), new THREE.MeshBasicMaterial({ color: 0xfef08a }));
    sunMesh.position.set(5, 11, -32);
    starsGroup = new THREE.Group();
    const starMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    for (let i = 0; i < 45; i++) {
      const s = new THREE.Mesh(new THREE.SphereGeometry(0.08, 6, 6), starMat);
      s.position.set(-22 + (i * 19) % 44, 6 + (i * 7) % 14, -34);
      starsGroup.add(s);
    }
    scene.add(skyMesh, sunMesh, starsGroup);

    // Группы локаций
    aptRoot = new THREE.Group();
    aptStructureGroup = new THREE.Group();
    exteriorGroup = new THREE.Group();
    pcRigGroup = new THREE.Group();
    shelfPhonesGroup = new THREE.Group();
    decorGroup = new THREE.Group();
    deskFoodGroup = new THREE.Group();
    petGroup = new THREE.Group();
    guestGroup = new THREE.Group();
    parkedCarAptGroup = new THREE.Group();
    aptRoot.add(aptStructureGroup, exteriorGroup, pcRigGroup, shelfPhonesGroup, decorGroup, deskFoodGroup, petGroup, guestGroup, parkedCarAptGroup);

    yardRoot = new THREE.Group(); yardRoot.visible = false;
    officeRoot = new THREE.Group(); officeRoot.visible = false;
    weatherGroup = new THREE.Group();
    scene.add(aptRoot, yardRoot, officeRoot, weatherGroup);

    // Освещение
    const hemi = new THREE.HemisphereLight(0xdbeafe, 0x2c1d13, 0.6);
    scene.add(hemi);

    sunLight = new THREE.DirectionalLight(0xfff7ed, 0.88);
    sunLight.position.set(2.2, 4.2, -3.5);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.width = 1024; sunLight.shadow.mapSize.height = 1024;
    scene.add(sunLight);

    ceilingLight = new THREE.PointLight(0xfff1d6, 0.95, 13);
    ceilingLight.position.set(0, 2.75, 0.1);
    scene.add(ceilingLight);

    pcGlowLight = new THREE.PointLight(0x38bdf8, 0.5, 4.5);
    pcGlowLight.position.set(-1.0, 1.35, -2.55);
    scene.add(pcGlowLight);

    rgbAccentLight = new THREE.PointLight(0xa855f7, 0, 8);
    rgbAccentLight.position.set(0, 2.4, 0);
    scene.add(rgbAccentLight);

    const shelfLight1 = new THREE.PointLight(0xe0f2fe, 0.95, 5.2); shelfLight1.position.set(2.35, 1.85, -0.7);
    const shelfLight2 = new THREE.PointLight(0xe0f2fe, 0.85, 5.2); shelfLight2.position.set(2.35, 1.05,  0.5);
    aptRoot.add(shelfLight1, shelfLight2);

    buildCameraAttachments();
    buildYard();
    buildOfficeBase();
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
    syncApartment,
    syncPcParts,
    syncDecor,
    syncCar,
    syncDeskFood,
    syncPet,
    syncOffice,
    spawnGuest,
    clearGuest,
    setLocation,
    getLocation() { return locationMode; },
    setWeather,
    toggleRoomLight,
    isLightOn() { return lightOn; },
    toggleWindow,
    isWindowOpen() { return windowOpen; },
    holdPhoneInHand,
    getHeldPhoneId() { return heldPhoneId; },
    updateLighting,
    setCameraMode,
    playCoffeeSip() { coffeeSipAnim = 1.0; },
    startFight,
    playerPunch,
    playerHeavy,
    playerBlock,
    isFightActive() { return !!fight; },
    cancelFight() {
      if (fight) {
        if (fight.model && fight.model.group) aptRoot.remove(fight.model.group);
        fight = null;
        if (fistsGroup) fistsGroup.visible = false;
        document.getElementById('fight-hud').classList.add('hidden');
        document.getElementById('fight-warn').classList.add('hidden');
        document.getElementById('open-phone-btn').classList.remove('hidden');
        document.getElementById('crosshair').classList.remove('combat');
      }
    },
    setPaused(val) { paused = val; if (!val) lastTime = performance.now(); },
    getStation() { return activeStation; },
    refreshStationUI() { activeStation = null; }
  };
})();
