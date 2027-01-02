// ==================== СБОРЩИК 3D-ЛОКАЦИЙ, ТЕКСТУР, ТЕХНИКИ И МЕБЕЛИ ====================

const World3D = (() => {
  let phoneCache = null;
  const labelTexCache = {};

  function clearGroup(grp) {
    if (!grp) return;
    while (grp.children.length > 0) grp.remove(grp.children[0]);
  }

  function makeRoundedBoxGeo(w, h, d, r, bevel = 0.01) {
    return Models3D.makeRoundedBox(w, h, d, r, bevel);
  }

  function createEnvMap(renderer) {
    try {
      const c = document.createElement('canvas'); c.width = 256; c.height = 128;
      const g = c.getContext('2d');
      const grad = g.createLinearGradient(0, 0, 0, 128);
      grad.addColorStop(0, '#475569'); grad.addColorStop(0.5, '#1e293b'); grad.addColorStop(1, '#0f172a');
      g.fillStyle = grad; g.fillRect(0, 0, 256, 128);
      g.fillStyle = '#fff7ed'; g.fillRect(108, 6, 40, 14);
      g.fillStyle = '#7dd3fc'; g.fillRect(28, 36, 46, 36);
      const tex = new THREE.CanvasTexture(c);
      tex.mapping = THREE.EquirectangularReflectionMapping;
      tex.encoding = THREE.sRGBEncoding;
      const pmrem = new THREE.PMREMGenerator(renderer);
      const env = pmrem.fromEquirectangular(tex).texture;
      tex.dispose(); pmrem.dispose();
      return env;
    } catch (e) { return null; }
  }

  // ==================== ТЕКСТУРЫ ИНТЕРЬЕРА И ВЫВЕСОК ====================

  function makeFloorTexture(style) {
    const c = document.createElement('canvas'); c.width = 512; c.height = 512;
    const g = c.getContext('2d');
    if (style === 'soviet') {
      g.fillStyle = '#7c5836'; g.fillRect(0, 0, 512, 512);
      for (let y = 0; y < 512; y += 32) {
        for (let x = 0; x < 512; x += 64) {
          g.fillStyle = ((x + y) / 32) % 2 === 0 ? '#6e4c2e' : '#85603c';
          g.fillRect(x, y, 62, 30);
          g.fillStyle = '#3d2817'; g.fillRect(x, y + 30, 64, 2);
        }
      }
    } else if (style === 'marble') {
      g.fillStyle = '#181c26'; g.fillRect(0, 0, 512, 512);
      g.strokeStyle = 'rgba(251, 191, 36, 0.22)'; g.lineWidth = 3;
      for (let i = 0; i < 18; i++) {
        g.beginPath(); g.moveTo((i * 83) % 512, 0);
        g.bezierCurveTo((i * 131) % 512, 180, (i * 59) % 512, 340, (i * 197) % 512, 512); g.stroke();
      }
      g.strokeStyle = 'rgba(255,255,255,0.14)'; g.lineWidth = 2;
      for (let p = 0; p < 512; p += 128) { g.strokeRect(p, 0, 128, 512); g.strokeRect(0, p, 512, 128); }
    } else if (style === 'tile') {
      g.fillStyle = '#cbd5e1'; g.fillRect(0, 0, 512, 512);
      g.strokeStyle = '#94a3b8'; g.lineWidth = 3;
      for (let p = 0; p < 512; p += 64) { g.strokeRect(p, 0, 64, 512); g.strokeRect(0, p, 512, 64); }
    } else {
      const palettes = {
        studio: ['#9b7a58', '#8d6d4d', '#a58462', '#826345'],
        loft: ['#473123', '#3e291c', '#523828', '#352217'],
        business: ['#5c3f2b', '#513725', '#684831', '#483020']
      };
      const tones = palettes[style] || palettes.business;
      g.fillStyle = tones[0]; g.fillRect(0, 0, 512, 512);
      for (let r = 0; r < 8; r++) {
        const y = r * 64, off = (r % 2) * 140;
        for (let seg = -1; seg <= 2; seg++) {
          const x = seg * 256 + off;
          g.fillStyle = tones[(r + seg + 4) % tones.length]; g.fillRect(x, y + 1, 254, 62);
          g.fillStyle = 'rgba(20,10,5,0.45)'; g.fillRect(x, y, 256, 2); g.fillRect(x, y, 2, 64);
        }
      }
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(4, 4); tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function makeWallTexture(style) {
    const c = document.createElement('canvas'); c.width = 256; c.height = 256;
    const g = c.getContext('2d');
    if (style === 'soviet') {
      g.fillStyle = '#c8bd9e'; g.fillRect(0, 0, 256, 256);
      for (let x = 0; x < 256; x += 32) { g.fillStyle = 'rgba(130, 118, 86, 0.25)'; g.fillRect(x, 0, 12, 256); }
    } else if (style === 'loft') {
      g.fillStyle = '#3b261f'; g.fillRect(0, 0, 256, 256);
      const reds = ['#7c3526', '#6b2c20', '#8c3d2c', '#5e251b'];
      for (let r = 0; r < 16; r++) {
        const y = r * 16, off = (r % 2) * 24;
        for (let bx = -1; bx < 7; bx++) { g.fillStyle = reds[(r * 3 + bx + 6) % reds.length]; g.fillRect(bx * 48 + off + 2, y + 2, 44, 13); }
      }
    } else if (style === 'studio') {
      g.fillStyle = '#cbd5e1'; g.fillRect(0, 0, 256, 256);
    } else if (style === 'marble') {
      g.fillStyle = '#141a29'; g.fillRect(0, 0, 256, 256);
      g.fillStyle = 'rgba(251, 191, 36, 0.28)'; g.fillRect(0, 0, 3, 256); g.fillRect(128, 0, 3, 256);
    } else {
      g.fillStyle = '#263044'; g.fillRect(0, 0, 256, 256);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(4, 2); tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function makeSovietCarpetTexture() {
    const c = document.createElement('canvas'); c.width = 512; c.height = 320;
    const g = c.getContext('2d');
    g.fillStyle = '#7f1d1d'; g.fillRect(0, 0, 512, 320);
    g.strokeStyle = '#d97706'; g.lineWidth = 14; g.strokeRect(14, 14, 484, 292);
    g.strokeStyle = '#fef3c7'; g.lineWidth = 4; g.strokeRect(32, 32, 448, 256);
    g.fillStyle = '#1e293b'; g.beginPath(); g.moveTo(256, 70); g.lineTo(395, 160); g.lineTo(256, 250); g.lineTo(117, 160); g.closePath(); g.fill();
    g.fillStyle = '#d97706'; g.beginPath(); g.moveTo(256, 102); g.lineTo(340, 160); g.lineTo(256, 218); g.lineTo(172, 160); g.closePath(); g.fill();
    const tex = new THREE.CanvasTexture(c); tex.encoding = THREE.sRGBEncoding; return tex;
  }

  function makeModernRugTexture() {
    const c = document.createElement('canvas'); c.width = 512; c.height = 512;
    const g = c.getContext('2d');
    g.fillStyle = '#1e293b'; g.fillRect(0, 0, 512, 512);
    g.strokeStyle = '#38bdf8'; g.lineWidth = 5; g.strokeRect(36, 36, 440, 440);
    const tex = new THREE.CanvasTexture(c); tex.encoding = THREE.sRGBEncoding; return tex;
  }

  function makeDesktopPreviewTex(subtitle, accent) {
    const c = document.createElement('canvas'); c.width = 640; c.height = 340;
    const g = c.getContext('2d');
    const bg = g.createRadialGradient(130, 80, 20, 320, 170, 420);
    bg.addColorStop(0, '#172554'); bg.addColorStop(1, '#090d1a');
    g.fillStyle = bg; g.fillRect(0, 0, 640, 340);
    g.fillStyle = 'rgba(255,255,255,0.08)'; g.fillRect(20, 16, 600, 48);
    g.fillStyle = '#f8fafc'; g.font = 'bold 19px sans-serif'; g.fillText('OlegOS Desktop v8', 34, 42);
    g.fillStyle = '#94a3b8'; g.font = '12px sans-serif'; g.fillText(subtitle || 'Рабочий стол Олега', 34, 58);
    const cols = ['#3b82f6','#9333ea','#0ea5e9','#f59e0b','#84cc16','#f97316','#06b6d4','#ef4444','#ec4899','#0284c7','#fb923c','#10b981'];
    for (let i = 0; i < 12; i++) {
      const bx = 24 + (i % 6) * 100, by = 80 + Math.floor(i / 6) * 98;
      g.fillStyle = 'rgba(255,255,255,0.06)'; g.fillRect(bx, by, 86, 82);
      g.fillStyle = cols[i]; g.fillRect(bx + 21, by + 14, 44, 44);
    }
    g.fillStyle = '#020617'; g.fillRect(0, 302, 640, 38);
    g.fillStyle = accent || '#38bdf8'; g.fillRect(14, 310, 74, 22);
    const tex = new THREE.CanvasTexture(c); tex.encoding = THREE.sRGBEncoding; return tex;
  }

  function makeSideScreenTex(title, accent) {
    const c = document.createElement('canvas'); c.width = 512; c.height = 280;
    const g = c.getContext('2d');
    g.fillStyle = '#070b14'; g.fillRect(0, 0, 512, 280);
    g.fillStyle = '#0f172a'; g.fillRect(0, 0, 512, 32);
    g.fillStyle = accent || '#38bdf8'; g.font = 'bold 16px monospace'; g.fillText(title, 14, 22);
    ['> ОлегТвич LIVE: +1 800 зрит.', '> OlegStore: Покупатель в зале!', '> Fastboot: Пекин 16:00:00', '> VibeCode: 0 багов в проде'].forEach((ln, i) => {
      g.fillStyle = i % 2 === 0 ? '#4ade80' : '#cbd5e1'; g.fillText(ln, 14, 72 + i * 44);
    });
    const tex = new THREE.CanvasTexture(c); tex.encoding = THREE.sRGBEncoding; return tex;
  }

  function makeSignTexture(text, bgHex = '#090e1a', accent = '#38bdf8') {
    const c = document.createElement('canvas'); c.width = 512; c.height = 72;
    const g = c.getContext('2d');
    g.fillStyle = bgHex; g.fillRect(0, 0, 512, 72);
    g.strokeStyle = accent; g.lineWidth = 4; g.strokeRect(4, 4, 504, 64);
    g.fillStyle = '#f8fafc'; g.font = 'bold 26px sans-serif'; g.textAlign = 'center';
    g.fillText(text, 256, 46);
    const tex = new THREE.CanvasTexture(c); tex.encoding = THREE.sRGBEncoding; return tex;
  }

  function makePhoneLabelTex(modelName, isFlashed) {
    const key = modelName + (isFlashed ? '_f' : '');
    if (labelTexCache[key]) return labelTexCache[key];
    const c = document.createElement('canvas'); c.width = 256; c.height = 64;
    const g = c.getContext('2d');
    g.fillStyle = isFlashed ? '#082f49' : '#0f172a'; g.fillRect(0, 0, 256, 64);
    g.strokeStyle = isFlashed ? '#38bdf8' : 'rgba(255,255,255,0.35)'; g.lineWidth = 4; g.strokeRect(2, 2, 252, 60);
    let shortName = modelName.replace('Samsung ', '').replace('Google ', '').replace('OnePlus ', '1+ ').replace('Huawei ', '');
    if (shortName.length > 16) shortName = shortName.slice(0, 15) + '…';
    g.fillStyle = isFlashed ? '#7dd3fc' : '#f8fafc'; g.font = 'bold 22px sans-serif'; g.textAlign = 'center';
    g.fillText(shortName, 128, 40);
    const tex = new THREE.CanvasTexture(c); tex.encoding = THREE.sRGBEncoding;
    labelTexCache[key] = tex;
    return tex;
  }

  function makeClockFaceTexture() {
    const c = document.createElement('canvas'); c.width = 256; c.height = 256;
    const g = c.getContext('2d');
    g.fillStyle = '#f8fafc'; g.beginPath(); g.arc(128, 128, 122, 0, Math.PI * 2); g.fill();
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      g.strokeStyle = i % 3 === 0 ? '#0f172a' : '#64748b'; g.lineWidth = i % 3 === 0 ? 6 : 3;
      g.beginPath(); g.moveTo(128 + Math.cos(a) * 94, 128 + Math.sin(a) * 94); g.lineTo(128 + Math.cos(a) * 112, 128 + Math.sin(a) * 112); g.stroke();
    }
    const tex = new THREE.CanvasTexture(c); tex.encoding = THREE.sRGBEncoding; return tex;
  }

  // ==================== 3D МАШИНЫ И СМАРТФОНЫ ====================

  function buildCarMesh(carCfg, tuning) {
    const t = tuning || {};
    const car = new THREE.Group();
    const isSuv = carCfg.shape === 'suv', isSport = carCfg.shape === 'sport';
    const bodyCol = t.paint || carCfg.color || '#ef4444';
    const bodyMat = new THREE.MeshPhysicalMaterial({ color: bodyCol, roughness: 0.22, metalness: 0.55, clearcoat: 1.0 });
    const glassMat = new THREE.MeshPhysicalMaterial({ color: 0x0f172a, roughness: 0.1, metalness: 0.5, clearcoat: 1 });
    const wheelMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.85 });
    const rimMat   = new THREE.MeshStandardMaterial({ color: t.rims || '#e2e8f0', metalness: 0.92, roughness: 0.18 });
    const headMat  = new THREE.MeshBasicMaterial({ color: 0xfef9c3 });
    const tailMat  = new THREE.MeshBasicMaterial({ color: 0xef4444 });

    const chassisH = isSuv ? 0.62 : (isSport ? 0.40 : 0.48);
    const chassisW = isSport ? 2.25 : 2.05;
    const chassis = new THREE.Mesh(makeRoundedBoxGeo(chassisW, chassisH, 1.02, 0.1, 0.03), bodyMat);
    chassis.position.y = 0.22 + chassisH / 2; chassis.castShadow = true;
    car.add(chassis);

    const cabW = isSuv ? 1.48 : (isSport ? 0.98 : 1.15);
    const cabH = isSuv ? 0.54 : (isSport ? 0.34 : 0.42);
    const cabin = new THREE.Mesh(makeRoundedBoxGeo(cabW, cabH, 0.9, 0.09, 0.025), isSuv ? bodyMat : glassMat);
    cabin.position.set(isSuv ? -0.15 : -0.05, 0.22 + chassisH + cabH / 2 - 0.04, 0);
    car.add(cabin);

    if (isSuv) {
      const winBand = new THREE.Mesh(new THREE.BoxGeometry(cabW + 0.02, cabH * 0.58, 0.92), glassMat);
      winBand.position.copy(cabin.position); car.add(winBand);
    }
    if (isSport || t.spoiler) {
      const spoiler = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.04, 1.02), new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.6 }));
      spoiler.position.set(-chassisW / 2 + 0.12, 0.22 + chassisH + 0.16, 0);
      const stL = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.16, 0.04), rimMat); stL.position.set(-chassisW / 2 + 0.12, 0.22 + chassisH + 0.07, -0.32);
      const stR = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.16, 0.04), rimMat); stR.position.set(-chassisW / 2 + 0.12, 0.22 + chassisH + 0.07,  0.32);
      car.add(spoiler, stL, stR);
    }
    if (t.neon) {
      const under = new THREE.Mesh(new THREE.PlaneGeometry(chassisW * 0.92, 1.08), new THREE.MeshBasicMaterial({ color: t.neon, transparent: true, opacity: 0.65, side: THREE.DoubleSide }));
      under.rotation.x = -Math.PI / 2; under.position.y = 0.03; car.add(under);
    }

    const wxOff = chassisW * 0.32;
    [[-wxOff, -0.52], [wxOff, -0.52], [-wxOff, 0.52], [wxOff, 0.52]].forEach(([wx, wz]) => {
      const w = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.13, 14), wheelMat); w.rotation.x = Math.PI / 2; w.position.set(wx, 0.22, wz);
      const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.14, 12), rimMat); rim.rotation.x = Math.PI / 2; rim.position.set(wx, 0.22, wz);
      car.add(w, rim);
    });
    [-0.32, 0.32].forEach(fz => {
      const hl = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.14, 0.22), headMat); hl.position.set( chassisW / 2, 0.24 + chassisH * 0.55, fz);
      const tl = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.14, 0.22), tailMat); tl.position.set(-chassisW / 2, 0.24 + chassisH * 0.55, fz);
      car.add(hl, tl);
    });
    return car;
  }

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
    const lens = new THREE.Mesh(phoneCache.lensGeo, phoneCache.lensMat); lens.rotation.x = Math.PI / 2; lens.position.set(x, y, z);
    const bezel = new THREE.Mesh(phoneCache.lensRingGeo, phoneCache.lensBezel); bezel.position.set(x, y, z + 0.0028);
    parent.add(lens, bezel);
  }

  function buildSinglePhoneMesh(p) {
    initPhoneCache();
    const phone = new THREE.Group();
    const frame = new THREE.Mesh(phoneCache.frameGeo, phoneCache.frameMat);
    const body = new THREE.Mesh(phoneCache.bodyGeo, new THREE.MeshPhysicalMaterial({ color: p.color, roughness: 0.22, metalness: 0.28, clearcoat: 0.9 }));
    const screen = new THREE.Mesh(phoneCache.screenGeo, phoneCache.screenMat);
    screen.rotation.y = Math.PI; screen.position.z = -0.0072;
    phone.add(frame, body, screen);

    const cz = 0.0085;
    if (p.style === 'cam-circle') {
      const island = new THREE.Mesh(phoneCache.islandCircleGeo, phoneCache.islandMat); island.rotation.x = Math.PI / 2; island.position.set(0, 0.048, cz);
      const ring = new THREE.Mesh(phoneCache.islandRingGeo, phoneCache.lensBezel); ring.position.set(0, 0.048, cz + 0.003);
      phone.add(island, ring);
      addLens(phone, -0.013, 0.060, cz + 0.002); addLens(phone, 0.013, 0.060, cz + 0.002);
      addLens(phone, -0.013, 0.036, cz + 0.002); addLens(phone, 0.013, 0.036, cz + 0.002);
    } else if (p.style === 'cam-square') {
      const island = new THREE.Mesh(phoneCache.islandSquareGeo, phoneCache.islandMat); island.position.set(-0.022, 0.068, cz);
      phone.add(island);
      addLens(phone, -0.032, 0.079, cz + 0.0025); addLens(phone, -0.032, 0.056, cz + 0.0025); addLens(phone, -0.011, 0.068, cz + 0.0025);
    } else if (p.style === 'cam-bar') {
      const bar = new THREE.Mesh(phoneCache.islandBarGeo, phoneCache.islandMat); bar.position.set(0, 0.062, cz);
      phone.add(bar);
      addLens(phone, -0.028, 0.062, cz + 0.003); addLens(phone, -0.004, 0.062, cz + 0.003); addLens(phone, 0.020, 0.062, cz + 0.003);
    } else {
      const strip = new THREE.Mesh(phoneCache.islandStripGeo, phoneCache.islandMat); strip.position.set(-0.028, 0.055, cz - 0.001);
      phone.add(strip);
      addLens(phone, -0.028, 0.078, cz + 0.002); addLens(phone, -0.028, 0.055, cz + 0.002); addLens(phone, -0.028, 0.032, cz + 0.002);
    }
    return phone;
  }

  function syncShelfPhones(shelfPhonesGroup) {
    if (!shelfPhonesGroup || typeof state === 'undefined') return;
    initPhoneCache();
    clearGroup(shelfPhonesGroup);
    const shelfYs = [0.38, 0.72, 1.06, 1.40, 1.74, 2.08];
    const perRow = 9, shelfOrder = [3, 2, 4, 1, 5, 0];

    if (state.ownedPhones.length === 0) {
      for (let i = 0; i < 3; i++) {
        const holder = new THREE.Group(); holder.position.set(3.26, shelfYs[3] + 0.015, -0.55 + i * 0.35); holder.rotation.y = -Math.PI / 2;
        const base = new THREE.Mesh(phoneCache.standBaseGeo, phoneCache.acrylicMat); base.position.y = 0.007;
        holder.add(base); shelfPhonesGroup.add(holder);
      }
      return;
    }

    state.ownedPhones.forEach((phoneId, index) => {
      const p = PHONES_CATALOG.find(item => item.id === phoneId); if (!p) return;
      const row = Math.floor(index / perRow); if (row >= shelfYs.length) return;
      const col = index % perRow;
      const holder = new THREE.Group();
      holder.position.set(3.26, shelfYs[shelfOrder[row]] + 0.009, -1.42 + col * 0.305);
      holder.rotation.y = -Math.PI / 2;

      const isFlashed = state.flashedPhones.includes(p.id);
      const isMain = state.activePhoneName === p.model;
      const standBase = new THREE.Mesh(phoneCache.standBaseGeo, isMain ? phoneCache.mainMat : (isFlashed ? phoneCache.flashedMat : phoneCache.standMat)); standBase.position.y = 0.007;
      const standBack = new THREE.Mesh(phoneCache.standBackGeo, phoneCache.acrylicMat); standBack.position.set(0, 0.06, -0.025); standBack.rotation.x = -0.22;
      const label = new THREE.Mesh(phoneCache.labelGeo, new THREE.MeshBasicMaterial({ map: makePhoneLabelTex(p.model, isFlashed) }));
      label.position.set(0, 0.018, 0.068); label.rotation.x = -0.52;
      const phone = buildSinglePhoneMesh(p); phone.position.set(0, 0.122, 0.004); phone.rotation.x = -0.17;
      holder.add(standBase, standBack, label, phone);
      shelfPhonesGroup.add(holder);
    });
  }

  // ==================== ВНЕШНИЙ МИР, БАЛКОН, КВАРТИРА, ПК, ДЕКОР ====================

  function buildExterior(exteriorGroup, aptLevel) {
    clearGroup(exteriorGroup);
    const trafficCars = [], beaconLights = [];
    const groundY = aptLevel >= 4 ? -6.5 : (aptLevel === 3 ? -3.0 : -0.6);

    const ground = new THREE.Mesh(new THREE.PlaneGeometry(70, 46), new THREE.MeshStandardMaterial({ map: Models3D.getAsphaltTextures(), roughness: 0.95 }));
    ground.rotation.x = -Math.PI / 2; ground.position.set(0, groundY, -16);
    exteriorGroup.add(ground);

    const roadZ = -10.5, roadD = aptLevel >= 3 ? 6.4 : 4.6;
    const road = new THREE.Mesh(new THREE.PlaneGeometry(54, roadD), new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.85 }));
    road.rotation.x = -Math.PI / 2; road.position.set(1.5, groundY + 0.02, roadZ);
    exteriorGroup.add(road);

    const dashMat = new THREE.MeshBasicMaterial({ color: 0xe2e8f0 });
    for (let dx = -22; dx <= 24; dx += 2.4) {
      const dash = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.12), dashMat);
      dash.rotation.x = -Math.PI / 2; dash.position.set(dx, groundY + 0.04, roadZ);
      exteriorGroup.add(dash);
    }

    const poleMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.7 });
    const lampMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
    for (let lx = -14; lx <= 18; lx += 7) {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 3.8, 8), poleMat); pole.position.set(lx, groundY + 1.9, roadZ - roadD / 2 - 0.5);
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 8), lampMat); bulb.position.set(lx, groundY + 3.8, roadZ - roadD / 2 - 0.2);
      exteriorGroup.add(pole, bulb);
    }
    [-6.5, 8.5, -12.0, 14.0].forEach(tx => { const tr = Models3D.createTree(0.95); tr.position.set(tx, groundY, -6.5); exteriorGroup.add(tr); });

    const carColors = ['#ef4444', '#38bdf8', '#f8fafc', '#f59e0b', '#22c55e', '#6366f1', '#1e293b'];
    const carCount = aptLevel >= 3 ? 9 : 6;
    for (let i = 0; i < carCount; i++) {
      const dir = i % 2 === 0 ? 1 : -1;
      const car = buildCarMesh({ color: carColors[i % carColors.length], shape: i % 3 === 0 ? 'suv' : 'sedan' });
      car.scale.setScalar(0.84); if (dir === -1) car.rotation.y = Math.PI;
      car.position.set(-18 + (i * 5.4) % 36, groundY, roadZ + (dir === 1 ? roadD * 0.24 : -roadD * 0.24));
      exteriorGroup.add(car);
      trafficCars.push({ mesh: car, dir, speed: (5.0 + (i % 4) * 1.4) * (aptLevel >= 3 ? 1.25 : 1.0) });
    }

    if (aptLevel === 4) {
      [[-10, -22, 6, 24], [-2, -24, 7, 30], [7, -21, 6, 26], [16, -23, 7, 28]].forEach(([x, z, w, h]) => {
        const b = Models3D.createBuilding({ w, h, d: w, style: 'city', balconyRows: 0, balconyCols: 0, frontFace: 1 });
        b.position.set(x, groundY, z);
        const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 8), new THREE.MeshBasicMaterial({ color: 0xef4444 }));
        beacon.position.set(x, groundY + h + 3.0, z);
        exteriorGroup.add(b, beacon); beaconLights.push(beacon);
      });
    } else {
      const st = aptLevel === 0 ? 'panel_soviet' : (aptLevel === 2 ? 'brick' : 'modern_zhk');
      [[-11.5, -20, 9.5, 13, st], [0.5, -21, 11, 16, aptLevel === 0 ? 'brick' : 'modern_zhk'], [13.0, -19, 9.5, 14, st]].forEach(([x, z, w, h, style]) => {
        const b = Models3D.createBuilding({ w, h, d: 6, style, balconyRows: 3, balconyCols: 2, frontFace: 1 });
        b.position.set(x, groundY, z); exteriorGroup.add(b);
      });
    }
    return { trafficCars, beaconLights };
  }

  function buildBalcony(balconyRoot) {
    clearGroup(balconyRoot);
    const floor = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.14, 1.8), new THREE.MeshStandardMaterial({ map: makeFloorTexture('tile'), roughness: 0.6 })); floor.position.set(1.5, -0.07, -4.5);
    const railMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.75, roughness: 0.3 });
    const glassMat = new THREE.MeshPhysicalMaterial({ color: 0xbae6fd, transparent: true, opacity: 0.24, roughness: 0.08, clearcoat: 1 });
    const frontGlass = new THREE.Mesh(new THREE.BoxGeometry(4.3, 1.0, 0.04), glassMat); frontGlass.position.set(1.5, 0.55, -5.36);
    const topBar = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.06, 0.08), railMat); topBar.position.set(1.5, 1.08, -5.36);
    const sideL = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.08, 1.8), railMat); sideL.position.set(-0.68, 0.54, -4.5);
    const sideR = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.08, 1.8), railMat); sideR.position.set( 3.68, 0.54, -4.5);
    const backWall = new THREE.Mesh(new THREE.BoxGeometry(4.6, 3.1, 0.14), new THREE.MeshStandardMaterial({ color: 0x334155 })); backWall.position.set(1.5, 1.55, -3.56);
    const balcDoor = new THREE.Mesh(new THREE.BoxGeometry(1.0, 2.2, 0.18), new THREE.MeshStandardMaterial({ color: 0xe2e8f0 })); balcDoor.position.set(1.5, 1.1, -3.56);
    const chair = new THREE.Mesh(makeRoundedBoxGeo(0.65, 0.45, 0.65, 0.08, 0.02), new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.7 })); chair.position.set(3.0, 0.25, -4.5);
    balconyRoot.add(floor, frontGlass, topBar, sideL, sideR, backWall, balcDoor, chair);
  }

  function buildApartmentStructure(aptStructureGroup, lvl, currentDecor) {
    clearGroup(aptStructureGroup);
    const floorStyles = ['soviet', 'studio', 'loft', 'business', 'marble'];
    const wallStyles  = ['soviet', 'studio', 'loft', 'business', 'marble'];

    const floorMat = new THREE.MeshStandardMaterial({ map: makeFloorTexture(floorStyles[lvl]), roughness: lvl === 4 ? 0.16 : 0.48, metalness: lvl === 4 ? 0.25 : 0.05 });
    const wallMat  = new THREE.MeshStandardMaterial({ map: makeWallTexture(wallStyles[lvl]), color: currentDecor.wallTint || '#ffffff', roughness: lvl === 4 ? 0.42 : 0.88 });

    const floor = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 7.2), floorMat); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true;
    const ceilCol = lvl === 0 ? 0xd6d3c4 : (lvl === 2 ? 0x262626 : (lvl === 4 ? 0x0f172a : 0xe2e8f0));
    const ceiling = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 7.2), new THREE.MeshStandardMaterial({ color: ceilCol, roughness: 0.9 })); ceiling.rotation.x = Math.PI / 2; ceiling.position.y = 3.12;
    aptStructureGroup.add(floor, ceiling);

    if (lvl === 0) {
      const wallCarpet = new THREE.Mesh(new THREE.PlaneGeometry(2.35, 1.48), new THREE.MeshStandardMaterial({ map: makeSovietCarpetTexture(), roughness: 0.95 }));
      wallCarpet.rotation.y = Math.PI / 2; wallCarpet.position.set(-3.53, 1.72, 0.55); aptStructureGroup.add(wallCarpet);
    } else {
      const rug = new THREE.Mesh(makeRoundedBoxGeo(3.1, 0.016, 2.35, 0.12, 0.005), new THREE.MeshStandardMaterial({ map: makeModernRugTexture(), roughness: 0.94 }));
      rug.position.set(0.05, 0.008, 0.4); rug.receiveShadow = true; aptStructureGroup.add(rug);
    }

    const wallS = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 3.12), wallMat); wallS.rotation.y = Math.PI; wallS.position.set(0, 1.56, 3.56);
    const wallW = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 3.12), wallMat); wallW.rotation.y = Math.PI / 2; wallW.position.set(-3.56, 1.56, 0);
    const wallE = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 3.12), wallMat); wallE.rotation.y = -Math.PI / 2; wallE.position.set(3.56, 1.56, 0);
    aptStructureGroup.add(wallS, wallW, wallE);

    const winX1 = lvl === 4 ? -0.25 : (lvl === 3 ? 0.35 : 0.65), winX2 = lvl >= 3 ? 3.35 : 2.75;
    const winY1 = lvl === 4 ? 0.18 : (lvl === 3 ? 0.38 : 0.95), winY2 = lvl >= 3 ? 2.92 : 2.55, wallZ = -3.56;
    function addNorthPiece(x1, x2, y1, y2) {
      const w = x2 - x1, h = y2 - y1; if (w <= 0.02 || h <= 0.02) return;
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.12), wallMat); m.position.set((x1 + x2) / 2, (y1 + y2) / 2, wallZ); aptStructureGroup.add(m);
    }
    addNorthPiece(-3.6, winX1, 0, 3.12); addNorthPiece(winX2, 3.6, 0, 3.12);
    addNorthPiece(winX1, winX2, 0, winY1); addNorthPiece(winX1, winX2, winY2, 3.12);

    const frameCol = lvl === 0 ? 0xd6cfc2 : (lvl >= 3 ? 0x0f172a : 0xf1f5f9);
    const frameMat = new THREE.MeshStandardMaterial({ color: frameCol, roughness: 0.35, metalness: lvl >= 3 ? 0.7 : 0.1 });
    const winW = winX2 - winX1, winH = winY2 - winY1, winCX = (winX1 + winX2) / 2, winCY = (winY1 + winY2) / 2;
    const wfTop = new THREE.Mesh(new THREE.BoxGeometry(winW + 0.12, 0.08, 0.16), frameMat); wfTop.position.set(winCX, winY2, wallZ);
    const wfBot = new THREE.Mesh(new THREE.BoxGeometry(winW + 0.2, 0.07, 0.28), frameMat);  wfBot.position.set(winCX, winY1, wallZ + 0.06);
    const wfL   = new THREE.Mesh(new THREE.BoxGeometry(0.08, winH + 0.08, 0.16), frameMat); wfL.position.set(winX1, winCY, wallZ);
    const wfR   = new THREE.Mesh(new THREE.BoxGeometry(0.08, winH + 0.08, 0.16), frameMat); wfR.position.set(winX2, winCY, wallZ);
    const wfMid = new THREE.Mesh(new THREE.BoxGeometry(0.05, winH, 0.14), frameMat);        wfMid.position.set(winCX, winCY, wallZ);
    aptStructureGroup.add(wfTop, wfBot, wfL, wfR, wfMid);

    const glassMat = new THREE.MeshPhysicalMaterial({ color: 0xbae6fd, transparent: true, opacity: 0.14, roughness: 0.05, clearcoat: 1, side: THREE.DoubleSide });
    const leftPane = new THREE.Mesh(new THREE.PlaneGeometry(winW / 2 - 0.06, winH - 0.08), glassMat); leftPane.position.set(winX1 + winW / 4, winCY, wallZ);
    const windowCasementPivot = new THREE.Group(); windowCasementPivot.position.set(winX2 - 0.04, winCY, wallZ + 0.02);
    const sashW = winW / 2 - 0.06;
    const sashFrame = new THREE.Mesh(new THREE.BoxGeometry(sashW, winH - 0.08, 0.04), glassMat); sashFrame.position.set(-sashW / 2, 0, 0);
    const sashEdge = new THREE.Mesh(new THREE.BoxGeometry(0.04, winH - 0.08, 0.05), frameMat); sashEdge.position.set(-sashW + 0.02, 0, 0);
    windowCasementPivot.add(sashFrame, sashEdge);
    aptStructureGroup.add(leftPane, windowCasementPivot);

    if (lvl >= 1) {
      const slatMat = new THREE.MeshStandardMaterial({ color: lvl === 4 ? 0xfbbf24 : 0x7c5132, roughness: lvl === 4 ? 0.25 : 0.55 });
      for (let sx = -2.15; sx <= (lvl === 4 ? -0.45 : 0.25); sx += 0.13) {
        const slat = new THREE.Mesh(new THREE.BoxGeometry(0.05, 2.38, 0.04), slatMat); slat.position.set(sx, 1.45, -3.48); aptStructureGroup.add(slat);
      }
    }

    const metalMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.8, roughness: 0.28 });
    const goldMat  = new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.9, roughness: 0.2 });

    const lampRing = new THREE.Mesh(new THREE.TorusGeometry(lvl === 4 ? 0.54 : 0.44, 0.028, 12, 36), new THREE.MeshStandardMaterial({ color: 0xfff7ed, emissive: lvl === 4 ? 0xfbbf24 : 0xffedd5, emissiveIntensity: 1.2 }));
    lampRing.rotation.x = Math.PI / 2; lampRing.position.set(0, 2.86, 0); aptStructureGroup.add(lampRing);

    // Мастерская пайки
    const bench = new THREE.Group(); bench.position.set(-3.08, 0, -2.35);
    const bTop = new THREE.Mesh(makeRoundedBoxGeo(0.75, 0.05, 1.35, 0.03, 0.008), new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.4 })); bTop.position.y = 0.78;
    const bMat = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.01, 0.95), new THREE.MeshStandardMaterial({ color: 0x059669, roughness: 0.7 })); bMat.position.y = 0.81;
    const solderBox = new THREE.Mesh(makeRoundedBoxGeo(0.22, 0.14, 0.24, 0.02, 0.005), new THREE.MeshStandardMaterial({ color: 0xf59e0b })); solderBox.position.set(-0.15, 0.87, -0.38);
    const iron = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.014, 0.24, 8), metalMat); iron.rotation.z = Math.PI / 2.2; iron.position.set(0.05, 0.83, -0.1);
    const bLamp = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 0.1, 12), new THREE.MeshStandardMaterial({ color: 0xe2e8f0, emissive: 0xfffbeb, emissiveIntensity: 0.9 })); bLamp.position.set(-0.1, 1.32, 0.1);
    const bPole = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.55, 8), metalMat); bPole.position.set(-0.22, 1.06, 0.1);
    const bSign = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.22), new THREE.MeshBasicMaterial({ map: makeSignTexture('🛠️ МАСТЕРСКАЯ ПАЙКИ', '#064e3b', '#34d399') }));
    bSign.rotation.y = Math.PI / 2; bSign.position.set(-0.42, 1.68, 0);
    [[-0.3, -0.58], [0.3, -0.58], [-0.3, 0.58], [0.3, 0.58]].forEach(([x, z]) => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.78, 8), metalMat); leg.position.set(x, 0.39, z); bench.add(leg);
    });
    bench.add(bTop, bMat, solderBox, iron, bLamp, bPole, bSign); aptStructureGroup.add(bench);

    // Кухня, диван, столик, шкаф
    const kitchen = new THREE.Group(); kitchen.position.set(2.96, 0, 2.88);
    const fridge = new THREE.Mesh(makeRoundedBoxGeo(0.76, 2.05, 0.76, 0.04, 0.015), new THREE.MeshStandardMaterial({ color: lvl >= 3 ? 0x334155 : 0xf1f5f9, roughness: 0.25, metalness: lvl >= 3 ? 0.65 : 0.15 })); fridge.position.set(0.12, 1.025, 0.22);
    const fHandle1 = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.38, 0.04), metalMat); fHandle1.position.set(-0.27, 1.45, 0.02);
    const fHandle2 = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.26, 0.04), metalMat); fHandle2.position.set(-0.27, 0.65, 0.02);
    const counter = new THREE.Mesh(makeRoundedBoxGeo(0.68, 0.85, 0.62, 0.02, 0.008), new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4 })); counter.position.set(0.14, 0.425, -0.52);
    const micro = new THREE.Mesh(makeRoundedBoxGeo(0.42, 0.28, 0.34, 0.02, 0.005), new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.3 })); micro.position.set(0.14, 0.99, -0.52);
    const microWin = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.16), new THREE.MeshBasicMaterial({ color: 0x38bdf8 })); microWin.rotation.y = -Math.PI / 2; microWin.position.set(-0.075, 0.99, -0.52);
    kitchen.add(fridge, fHandle1, fHandle2, counter, micro, microWin); aptStructureGroup.add(kitchen);

    const sofaMat = new THREE.MeshStandardMaterial({ color: lvl === 0 ? 0x6b3e26 : (lvl === 4 ? 0x0f172a : 0x334155), roughness: lvl === 4 ? 0.32 : 0.88 });
    const sofaGroup = new THREE.Group(); sofaGroup.position.set(-2.96, 0, 0.7);
    const sofaBase = new THREE.Mesh(makeRoundedBoxGeo(0.98, 0.22, 2.38, 0.05, 0.02), sofaMat); sofaBase.position.y = 0.22; sofaGroup.add(sofaBase);
    for (let i = -1; i <= 1; i++) {
      const cush = new THREE.Mesh(makeRoundedBoxGeo(0.86, 0.16, 0.72, 0.07, 0.025), sofaMat); cush.position.set(0.05, 0.39, i * 0.73);
      const back = new THREE.Mesh(makeRoundedBoxGeo(0.24, 0.48, 0.71, 0.08, 0.03), sofaMat); back.position.set(-0.34, 0.68, i * 0.73); back.rotation.z = 0.15;
      sofaGroup.add(cush, back);
    }
    [-1.16, 1.16].forEach(az => { const arm = new THREE.Mesh(makeRoundedBoxGeo(0.98, 0.48, 0.18, 0.07, 0.025), sofaMat); arm.position.set(0, 0.42, az); sofaGroup.add(arm); });
    aptStructureGroup.add(sofaGroup);

    const tableTop = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.44, 0.045, 24), new THREE.MeshStandardMaterial({ color: lvl === 4 ? 0x111827 : 0x5c3a21, roughness: 0.4 }));
    tableTop.position.set(-1.38, 0.44, 0.65); aptStructureGroup.add(tableTop);
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2;
      const tLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.012, 0.44, 8), metalMat);
      tLeg.position.set(-1.38 + Math.cos(a) * 0.25, 0.22, 0.65 + Math.sin(a) * 0.25); aptStructureGroup.add(tLeg);
    }
    const ward = new THREE.Mesh(makeRoundedBoxGeo(0.92, 2.25, 1.12, 0.03, 0.01), new THREE.MeshStandardMaterial({ color: lvl === 4 ? 0x1e293b : 0x3f2e21, roughness: 0.5 }));
    ward.position.set(-2.98, 1.125, 2.95); aptStructureGroup.add(ward);

    // Дверь, выключатель, зеркало, часы
    const door = new THREE.Mesh(makeRoundedBoxGeo(1.12, 2.22, 0.09, 0.015, 0.008), new THREE.MeshStandardMaterial({ color: lvl === 4 ? 0x0f172a : 0x451a03, roughness: 0.5 })); door.position.set(0.35, 1.12, 3.5);
    const handle = new THREE.Mesh(new THREE.CapsuleGeometry(0.013, 0.11, 6, 10), goldMat); handle.rotation.z = Math.PI / 2; handle.position.set(-0.02, 1.05, 3.43);
    const swPlate = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.11, 0.02), new THREE.MeshStandardMaterial({ color: 0xf8fafc })); swPlate.position.set(-0.45, 1.25, 3.53);
    const lightSwitchLever = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.05, 0.03), new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0ea5e9, emissiveIntensity: 0.5 })); lightSwitchLever.position.set(-0.45, 1.25, 3.515);
    const mirrorFrame = new THREE.Mesh(makeRoundedBoxGeo(0.76, 1.85, 0.04, 0.03, 0.008), goldMat); mirrorFrame.position.set(1.48, 1.18, 3.52);
    const mirrorGlass = new THREE.Mesh(new THREE.PlaneGeometry(0.66, 1.74), new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.98, roughness: 0.05 })); mirrorGlass.rotation.y = Math.PI; mirrorGlass.position.set(1.48, 1.18, 3.49);
    aptStructureGroup.add(door, handle, swPlate, lightSwitchLever, mirrorFrame, mirrorGlass);

    const clockGroup = new THREE.Group(); clockGroup.position.set(0.35, 2.55, 3.52); clockGroup.rotation.y = Math.PI;
    const clockRim = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.02, 10, 24), metalMat);
    const clockFace = new THREE.Mesh(new THREE.CircleGeometry(0.21, 24), new THREE.MeshBasicMaterial({ map: makeClockFaceTexture() })); clockFace.position.z = 0.005;
    const clockHourHand = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.11, 0.01), metalMat); clockHourHand.geometry.translate(0, 0.045, 0); clockHourHand.position.z = 0.014;
    const clockMinHand = new THREE.Mesh(new THREE.BoxGeometry(0.01, 0.16, 0.01), new THREE.MeshBasicMaterial({ color: 0xef4444 })); clockMinHand.geometry.translate(0, 0.07, 0); clockMinHand.position.z = 0.018;
    clockGroup.add(clockRim, clockFace, clockHourHand, clockMinHand); aptStructureGroup.add(clockGroup);

    // Витрина для телефонов
    const cabWoodMat = new THREE.MeshStandardMaterial({ color: lvl === 4 ? 0x0f172a : 0x111827, roughness: 0.35, metalness: 0.35 });
    const glassShelfMat = new THREE.MeshPhysicalMaterial({ color: 0xcffafe, transparent: true, opacity: 0.34, roughness: 0.08, clearcoat: 1.0 });
    const cabBase = new THREE.Mesh(makeRoundedBoxGeo(0.5, 0.3, 3.06, 0.03, 0.01), cabWoodMat); cabBase.position.set(3.29, 0.15, -0.2);
    const cabBack = new THREE.Mesh(new THREE.BoxGeometry(0.04, 2.18, 3.04), new THREE.MeshStandardMaterial({ color: 0x0b1222, roughness: 0.8 })); cabBack.position.set(3.52, 1.38, -0.2);
    const cabSideL = new THREE.Mesh(new THREE.BoxGeometry(0.5, 2.2, 0.05), cabWoodMat); cabSideL.position.set(3.29, 1.38, -1.71);
    const cabSideR = new THREE.Mesh(new THREE.BoxGeometry(0.5, 2.2, 0.05), cabWoodMat); cabSideR.position.set(3.29, 1.38,  1.31);
    const cabTop = new THREE.Mesh(makeRoundedBoxGeo(0.52, 0.08, 3.08, 0.03, 0.01), cabWoodMat); cabTop.position.set(3.29, 2.48, -0.2);
    const signBoard = new THREE.Mesh(new THREE.PlaneGeometry(2.35, 0.3), new THREE.MeshBasicMaterial({ map: makeSignTexture('ВИТРИНА ОЛЕГА • GOOFISH') }));
    signBoard.rotation.y = -Math.PI / 2; signBoard.position.set(3.04, 2.66, -0.2);
    aptStructureGroup.add(cabBase, cabBack, cabSideL, cabSideR, cabTop, signBoard);

    const ledMat = new THREE.MeshBasicMaterial({ color: lvl === 4 ? 0xfbbf24 : 0x7dd3fc });
    [0.38, 0.72, 1.06, 1.40, 1.74, 2.08].forEach(sy => {
      const glass = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.016, 2.96), glassShelfMat); glass.position.set(3.28, sy, -0.2);
      const led = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.012, 2.94), ledMat); led.position.set(3.48, sy + 0.30, -0.2);
      aptStructureGroup.add(glass, led);
    });

    return { windowCasementPivot, lightSwitchLever, clockHourHand, clockMinHand };
  }

  function buildDecor(decorGroup, decor) {
    clearGroup(decorGroup);
    const aquariumFish = [], rgbStrips = [];
    if (decor.rgb) {
      const neonMat = new THREE.MeshBasicMaterial({ color: decor.rgbColor || '#38bdf8' });
      const s1 = new THREE.Mesh(new THREE.BoxGeometry(7.0, 0.04, 0.04), neonMat); s1.position.set(0, 3.06, -3.52);
      const s2 = new THREE.Mesh(new THREE.BoxGeometry(7.0, 0.04, 0.04), neonMat); s2.position.set(0, 3.06,  3.52);
      const s3 = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.04, 7.0), neonMat); s3.position.set(-3.52, 3.06, 0);
      const s4 = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.04, 7.0), neonMat); s4.position.set( 3.52, 3.06, 0);
      decorGroup.add(s1, s2, s3, s4); rgbStrips.push(s1, s2, s3, s4);
    }
    if (decor.tv) {
      const tvGroup = new THREE.Group(); tvGroup.position.set(-1.35, 1.55, 3.46); tvGroup.rotation.y = Math.PI;
      const frame = new THREE.Mesh(makeRoundedBoxGeo(1.48, 0.86, 0.05, 0.02, 0.008), new THREE.MeshStandardMaterial({ color: 0x090d16, metalness: 0.6 }));
      const scr = new THREE.Mesh(new THREE.PlaneGeometry(1.40, 0.78), new THREE.MeshBasicMaterial({ map: makeSideScreenTex('OlegTV 4K • Нажми «Играть»!', '#f43f5e') })); scr.position.z = 0.028;
      const stand = new THREE.Mesh(makeRoundedBoxGeo(1.45, 0.36, 0.36, 0.03, 0.01), new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4 })); stand.position.set(0, -1.35, 0.14);
      const consoleBox = new THREE.Mesh(makeRoundedBoxGeo(0.11, 0.32, 0.24, 0.02, 0.005), new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.25 })); consoleBox.position.set(0.42, -1.0, 0.14);
      tvGroup.add(frame, scr, stand, consoleBox); decorGroup.add(tvGroup);
    }
    if (decor.aquarium) {
      const aq = new THREE.Group(); aq.position.set(3.14, 0, 1.78);
      const base = new THREE.Mesh(makeRoundedBoxGeo(0.5, 0.78, 0.74, 0.02, 0.01), new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.4 })); base.position.y = 0.39;
      const water = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.54, 0.66), new THREE.MeshPhysicalMaterial({ color: 0x0ea5e9, transparent: true, opacity: 0.34, roughness: 0.06, clearcoat: 1 })); water.position.y = 1.06;
      const cap = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.05, 0.7), new THREE.MeshBasicMaterial({ color: 0x38bdf8 })); cap.position.y = 1.35;
      aq.add(base, water, cap);
      [0xf59e0b, 0xef4444, 0xfef08a, 0x38bdf8].forEach((col, i) => {
        const fish = new THREE.Mesh(new THREE.SphereGeometry(0.036, 8, 8), new THREE.MeshBasicMaterial({ color: col }));
        fish.scale.set(0.5, 0.75, 1.6); fish.position.set(0, 0.9 + (i % 3) * 0.11, -0.2 + i * 0.12);
        aq.add(fish); aquariumFish.push({ mesh: fish, phase: i * 1.7, speed: 0.9 + i * 0.25 });
      });
      decorGroup.add(aq);
    }
    return { aquariumFish, rgbStrips };
  }

  function buildDeskFood(deskFoodGroup, foodCfg) {
    clearGroup(deskFoodGroup); if (!foodCfg) return;
    const g = new THREE.Group(); g.position.set(-1.38, 0.47, 0.65);
    if (foodCfg.id === 'pizza') {
      g.add(new THREE.Mesh(makeRoundedBoxGeo(0.38, 0.05, 0.38, 0.015, 0.005), new THREE.MeshStandardMaterial({ color: 0xfef3c7 })));
      const pie = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.02, 16), new THREE.MeshStandardMaterial({ color: 0xf59e0b })); pie.position.y = 0.03; g.add(pie);
    } else if (foodCfg.id === 'shaurma') {
      const wrap = new THREE.Mesh(new THREE.CapsuleGeometry(0.045, 0.18, 6, 10), new THREE.MeshStandardMaterial({ color: 0xfde68a })); wrap.rotation.z = Math.PI / 2; wrap.position.y = 0.05; g.add(wrap);
    } else if (foodCfg.id === 'energy') {
      const can = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.14, 14), new THREE.MeshStandardMaterial({ color: 0x22c55e, metalness: 0.7 })); can.position.y = 0.07; g.add(can);
    } else {
      const bowl = new THREE.Mesh(makeRoundedBoxGeo(0.24, 0.08, 0.18, 0.02, 0.005), new THREE.MeshStandardMaterial({ color: 0xef4444 })); bowl.position.y = 0.04; g.add(bowl);
    }
    deskFoodGroup.add(g);
  }

  function buildPcRig(pcRigGroup, parts) {
    const p = Object.assign({ pc: 0, monitors: 1, mic: 0, chair: 0 }, parts || {});
    clearGroup(pcRigGroup);
    const pcFans = [], steamParticles = [];
    let activePcScreen = null;

    const metalMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.75, roughness: 0.3 });
    const darkMat  = new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.4, roughness: 0.4 });
    const deskMat  = new THREE.MeshStandardMaterial({ color: p.pc === 0 ? 0x6b4423 : (p.pc >= 2 ? 0x111827 : 0x5c3a21), roughness: 0.38, metalness: p.pc >= 2 ? 0.25 : 0.06 });

    const deskTop = new THREE.Mesh(makeRoundedBoxGeo(2.38, 0.065, 0.96, 0.05, 0.012), deskMat); deskTop.position.set(-0.9, 0.76, -3.02); pcRigGroup.add(deskTop);
    [-1.95, 0.15].forEach(lx => {
      const l1 = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.022, 0.76, 10), metalMat); l1.position.set(lx, 0.37, -3.34);
      const l2 = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.022, 0.76, 10), metalMat); l2.position.set(lx, 0.37, -2.68);
      pcRigGroup.add(l1, l2);
    });

    const stGroup = new THREE.Group(); stGroup.position.set(-0.48, 0.85, -2.86);
    const stBody = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.06, 0.13, 18), new THREE.MeshStandardMaterial({ color: 0x1e1b4b, roughness: 0.5 }));
    const stationRingMesh = new THREE.Mesh(new THREE.TorusGeometry(0.054, 0.008, 8, 22), new THREE.MeshBasicMaterial({ color: 0xa855f7 }));
    stationRingMesh.rotation.x = Math.PI / 2; stationRingMesh.position.y = 0.068;
    stGroup.add(stBody, stationRingMesh); pcRigGroup.add(stGroup);

    const chair = new THREE.Group(); chair.position.set(-1.12, 0, -2.12);
    if (p.chair === 0) {
      const seat = new THREE.Mesh(makeRoundedBoxGeo(0.46, 0.05, 0.46, 0.03, 0.008), deskMat); seat.position.y = 0.46;
      const back = new THREE.Mesh(makeRoundedBoxGeo(0.44, 0.52, 0.04, 0.02, 0.006), deskMat); back.position.set(0, 0.74, 0.21);
      chair.add(seat, back);
      [[-0.19, -0.19], [0.19, -0.19], [-0.19, 0.19], [0.19, 0.19]].forEach(([x, z]) => {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.016, 0.46, 8), deskMat); leg.position.set(x, 0.23, z); chair.add(leg);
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

    const coffeeMugGroup = new THREE.Group(); coffeeMugGroup.position.set(-1.74, 0.84, -2.84);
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
      coffeeMugGroup.add(puff); steamParticles.push({ mesh: puff, phase: i * 1.5 });
    }
    pcRigGroup.add(coffeeMugGroup);

    if (p.pc === 0 && p.monitors === 1) {
      const laptop = new THREE.Group(); laptop.position.set(-1.1, 0.805, -2.92);
      const bodyMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.45, metalness: 0.3 });
      const base = new THREE.Mesh(makeRoundedBoxGeo(0.54, 0.02, 0.34, 0.015, 0.004), bodyMat);
      const lidPivot = new THREE.Group(); lidPivot.position.set(0, 0.01, -0.165); lidPivot.rotation.x = -0.16;
      const lid = new THREE.Mesh(makeRoundedBoxGeo(0.54, 0.32, 0.016, 0.014, 0.004), bodyMat); lid.position.set(0, 0.16, 0);
      const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.49, 0.275), new THREE.MeshBasicMaterial({ map: makeDesktopPreviewTex('Старый ноутбук Олега', '#94a3b8') }));
      scr.position.set(0, 0.16, 0.010); lidPivot.add(lid, scr); laptop.add(base, lidPivot); pcRigGroup.add(laptop);
      activePcScreen = { mesh: scr, w: 0.49, h: 0.275, tiltX: -0.16 };
    } else {
      const mainMonW = p.monitors >= 2 ? 1.18 : 0.96, mainMonH = p.monitors >= 2 ? 0.56 : 0.50;
      const scrW = mainMonW - 0.055, scrH = mainMonH - 0.055;
      const monFrame = new THREE.Mesh(makeRoundedBoxGeo(mainMonW, mainMonH, 0.042, 0.024, 0.007), darkMat); monFrame.position.set(-1.08, 1.22, -3.22);
      const monScr = new THREE.Mesh(new THREE.PlaneGeometry(scrW, scrH), new THREE.MeshBasicMaterial({ map: makeDesktopPreviewTex('OlegOS Custom PC', '#38bdf8') })); monScr.position.set(-1.08, 1.22, -3.194);
      const monStand = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.032, 0.42, 10), metalMat); monStand.position.set(-1.08, 0.96, -3.28);
      const monBase = new THREE.Mesh(makeRoundedBoxGeo(0.36, 0.02, 0.22, 0.04, 0.004), metalMat); monBase.position.set(-1.08, 0.80, -3.24);
      pcRigGroup.add(monFrame, monScr, monStand, monBase);
      activePcScreen = { mesh: monScr, w: scrW, h: scrH, tiltX: 0 };

      const pad = new THREE.Mesh(makeRoundedBoxGeo(0.95, 0.008, 0.36, 0.03, 0.002), darkMat); pad.position.set(-1.08, 0.796, -2.82);
      const kb = new THREE.Mesh(makeRoundedBoxGeo(0.45, 0.022, 0.15, 0.014, 0.004), metalMat); kb.position.set(-1.16, 0.81, -2.82);
      const kbLight = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.008, 0.12), new THREE.MeshStandardMaterial({ color: 0x1e293b, emissive: p.pc >= 2 ? 0x38bdf8 : 0x475569, emissiveIntensity: 0.7 })); kbLight.position.set(-1.16, 0.822, -2.82);
      const mouse = new THREE.Mesh(new THREE.SphereGeometry(0.04, 12, 10), metalMat); mouse.scale.set(0.85, 0.5, 1.35); mouse.position.set(-0.76, 0.814, -2.82);
      pcRigGroup.add(pad, kb, kbLight, mouse);

      if (p.pc >= 1) {
        const pcBox = new THREE.Group(); pcBox.position.set(0.04, 1.07, -3.02);
        pcBox.add(new THREE.Mesh(makeRoundedBoxGeo(0.26, 0.54, 0.52, 0.02, 0.008), darkMat));
        if (p.pc >= 2) {
          const glass = new THREE.Mesh(new THREE.PlaneGeometry(0.45, 0.45), new THREE.MeshPhysicalMaterial({ color: 0x0ea5e9, transparent: true, opacity: 0.22, roughness: 0.08, clearcoat: 1 }));
          glass.rotation.y = -Math.PI / 2; glass.position.set(-0.132, 0, 0); pcBox.add(glass);
          const fanCols = p.pc >= 3 ? [0xf59e0b, 0xec4899, 0x38bdf8] : [0x38bdf8, 0xa855f7, 0x34d399];
          for (let i = 0; i < 3; i++) {
            const fy = -0.15 + i * 0.155;
            const ring = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.008, 8, 18), new THREE.MeshBasicMaterial({ color: fanCols[i] })); ring.position.set(0, fy, 0.264);
            const rotor = new THREE.Group(); rotor.position.set(0, fy, 0.262);
            for (let b = 0; b < 4; b++) {
              const bl = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.014, 0.004), new THREE.MeshBasicMaterial({ color: fanCols[i] }));
              const a = (b / 4) * Math.PI * 2; bl.position.set(Math.cos(a) * 0.028, Math.sin(a) * 0.028, 0); bl.rotation.z = a + 0.3; rotor.add(bl);
            }
            pcBox.add(ring, rotor); pcFans.push(rotor);
          }
        }
        pcRigGroup.add(pcBox);
      }
    }
    if (p.monitors >= 2) {
      const mon2 = new THREE.Mesh(makeRoundedBoxGeo(0.36, 0.62, 0.035, 0.02, 0.005), darkMat); mon2.position.set(-1.88, 1.24, -3.12); mon2.rotation.y = 0.38;
      const mon2Scr = new THREE.Mesh(new THREE.PlaneGeometry(0.32, 0.56), new THREE.MeshBasicMaterial({ map: makeSideScreenTex('ОлегТвич Чат', '#a855f7') })); mon2Scr.position.set(-1.865, 1.24, -3.10); mon2Scr.rotation.y = 0.38;
      pcRigGroup.add(mon2, mon2Scr);
    }
    if (p.monitors >= 3) {
      const mon3 = new THREE.Mesh(makeRoundedBoxGeo(0.54, 0.38, 0.035, 0.02, 0.005), darkMat); mon3.position.set(-0.30, 1.24, -3.14); mon3.rotation.y = -0.38;
      const mon3Scr = new THREE.Mesh(new THREE.PlaneGeometry(0.49, 0.33), new THREE.MeshBasicMaterial({ map: makeSideScreenTex('Биржа • График', '#fbbf24') })); mon3Scr.position.set(-0.315, 1.24, -3.12); mon3Scr.rotation.y = -0.38;
      pcRigGroup.add(mon3, mon3Scr);
    }
    if (p.mic >= 1) {
      const micGroup = new THREE.Group(); micGroup.position.set(-0.22, 0.80, -2.86);
      const clamp = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.06, 0.07), metalMat);
      const arm1 = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.42, 8), metalMat); arm1.position.set(-0.06, 0.18, 0); arm1.rotation.z = 0.35;
      const arm2 = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.32, 8), metalMat); arm2.position.set(-0.18, 0.33, 0.08); arm2.rotation.z = 1.2; arm2.rotation.y = -0.3;
      const micBody = new THREE.Mesh(new THREE.CapsuleGeometry(0.026, 0.08, 8, 12), new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.8 })); micBody.position.set(-0.28, 0.32, 0.14); micBody.rotation.z = 0.35;
      const popFilter = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.046, 0.006, 16), new THREE.MeshStandardMaterial({ color: 0x111827 })); popFilter.rotation.x = Math.PI / 2; popFilter.position.set(-0.28, 0.33, 0.20);
      micGroup.add(clamp, arm1, arm2, micBody, popFilter); pcRigGroup.add(micGroup);
      if (p.mic >= 2) {
        const ringLamp = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.016, 10, 28), new THREE.MeshBasicMaterial({ color: 0xfffbeb })); ringLamp.position.set(-0.48, 1.56, -3.32);
        const ringPole = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.014, 0.64, 8), metalMat); ringPole.position.set(-0.48, 1.12, -3.32);
        pcRigGroup.add(ringLamp, ringPole);
      }
    }
    return { activePcScreen, pcFans, steamParticles, coffeeMugGroup, stationRingMesh };
  }

  function buildPet(petGroup) {
    clearGroup(petGroup);
    const cat = new THREE.Group();
    const furMat = new THREE.MeshStandardMaterial({ color: 0xea7a26, roughness: 0.85 });
    const whiteMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.85 });
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.24, 8, 12), furMat); body.rotation.x = Math.PI / 2; body.position.y = 0.20;
    const head = new THREE.Group(); head.position.set(0, 0.30, 0.20);
    const eL = new THREE.Mesh(new THREE.ConeGeometry(0.036, 0.08, 6), furMat); eL.position.set(-0.055, 0.09, 0);
    const eR = new THREE.Mesh(new THREE.ConeGeometry(0.036, 0.08, 6), furMat); eR.position.set( 0.055, 0.09, 0);
    head.add(new THREE.Mesh(new THREE.SphereGeometry(0.10, 12, 10), furMat), eL, eR);
    const tailPivot = new THREE.Group(); tailPivot.position.set(0, 0.24, -0.18);
    const tail = new THREE.Mesh(new THREE.CapsuleGeometry(0.022, 0.22, 6, 8), furMat); tail.position.set(0, 0.11, -0.04); tail.rotation.x = -0.5; tailPivot.add(tail);
    const legs = [];
    [[-0.06, 0.12], [0.06, 0.12], [-0.06, -0.12], [0.06, -0.12]].forEach(([lx, lz]) => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.022, 0.16, 8), whiteMat); leg.position.set(lx, 0.08, lz); cat.add(leg); legs.push(leg);
    });
    cat.add(body, head, tailPivot); cat.position.set(0.6, 0, -0.2); petGroup.add(cat);
    return { group: cat, tailPivot, legs, x: 0.6, z: -0.2, tx: 0.6, tz: -0.2, waitTimer: 2, phase: 0 };
  }

  // ==================== ДВОР, ГАРАЖ, OLEGSTORE, IT-ОФИС ====================

  function buildYard(yardRoot) {
    clearGroup(yardRoot);
    const yardNpcs = [], yardTrafficCars = [];

    const asphalt = new THREE.Mesh(new THREE.PlaneGeometry(58, 44), new THREE.MeshStandardMaterial({ map: Models3D.getAsphaltTextures(), roughness: 0.92 }));
    asphalt.rotation.x = -Math.PI / 2; asphalt.receiveShadow = true; yardRoot.add(asphalt);

    const curbMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.85 });
    const sidewalk = new THREE.Mesh(new THREE.PlaneGeometry(24, 3.2), new THREE.MeshStandardMaterial({ map: Models3D.getSidewalkTexture(), roughness: 0.85 }));
    sidewalk.rotation.x = -Math.PI / 2; sidewalk.position.set(0, 0.02, 2.5); sidewalk.receiveShadow = true;
    const curb = new THREE.Mesh(new THREE.BoxGeometry(24, 0.14, 0.18), curbMat); curb.position.set(0, 0.07, 0.9);
    yardRoot.add(sidewalk, curb);

    const grassMat = new THREE.MeshStandardMaterial({ map: Models3D.getGrassTexture(), roughness: 0.95 });
    [[-9.5, -1.5, 6.5, 7.5], [9.5, -1.5, 6.5, 7.5]].forEach(([gx, gz, gw, gd]) => {
      const lawn = new THREE.Mesh(new THREE.PlaneGeometry(gw, gd), grassMat); lawn.rotation.x = -Math.PI / 2; lawn.position.set(gx, 0.03, gz); lawn.receiveShadow = true;
      const border = new THREE.Mesh(new THREE.BoxGeometry(gw + 0.2, 0.12, gd + 0.2), curbMat); border.position.set(gx, 0.02, gz);
      yardRoot.add(border, lawn);
    });

    const olegHouse = Models3D.createBuilding({ w: 20, h: 16.5, d: 6.8, style: 'modern_zhk', hasPorch: true, balconyRows: 4, balconyCols: 4, frontFace: -1 });
    olegHouse.position.set(0, 0, 7.3); yardRoot.add(olegHouse);
    const porchSign = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 0.34), new THREE.MeshBasicMaterial({ map: makeSignTexture('ПОДЪЕЗД №1 • ДОМОЙ') }));
    porchSign.rotation.y = Math.PI; porchSign.position.set(0, 3.12, 3.35); yardRoot.add(porchSign);

    const leftHouse = Models3D.createBuilding({ w: 18, h: 14, d: 6.5, style: 'brick', balconyRows: 3, balconyCols: 3, frontFace: 1 });
    leftHouse.rotation.y = Math.PI / 2; leftHouse.position.set(-16.5, 0, -2.5);
    const rightHouse = Models3D.createBuilding({ w: 18, h: 18, d: 6.5, style: 'panel_soviet', balconyRows: 4, balconyCols: 3, frontFace: -1 });
    rightHouse.rotation.y = Math.PI / 2; rightHouse.position.set(16.5, 0, -2.5);
    yardRoot.add(leftHouse, rightHouse);

    [[-12, -18.5, 11, 15, 'panel_soviet'], [1, -19.5, 12, 20, 'modern_zhk'], [14, -18.0, 10, 16, 'brick']].forEach(([x, z, w, h, style]) => {
      const b = Models3D.createBuilding({ w, h, d: 6.5, style, balconyRows: 4, balconyCols: 2, frontFace: 1 });
      b.position.set(x, 0, z); yardRoot.add(b);
    });

    const road = new THREE.Mesh(new THREE.PlaneGeometry(54, 5.4), new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.85 }));
    road.rotation.x = -Math.PI / 2; road.position.set(0, 0.025, -9.8); yardRoot.add(road);
    const dashMat = new THREE.MeshBasicMaterial({ color: 0xe2e8f0 });
    for (let dx = -22; dx <= 22; dx += 2.6) {
      const dash = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.12), dashMat); dash.rotation.x = -Math.PI / 2; dash.position.set(dx, 0.04, -9.8); yardRoot.add(dash);
    }
    ['#ef4444', '#38bdf8', '#f8fafc', '#f59e0b', '#10b981'].forEach((col, i) => {
      const dir = i % 2 === 0 ? 1 : -1;
      const car = buildCarMesh({ color: col, shape: i % 2 === 0 ? 'sedan' : 'suv' }); car.scale.setScalar(0.86);
      if (dir === -1) car.rotation.y = Math.PI; car.position.set(-18 + i * 8, 0, -9.8 + (dir === 1 ? 1.3 : -1.3));
      yardRoot.add(car); yardTrafficCars.push({ mesh: car, dir, speed: 5.5 + (i % 3) * 1.4 });
    });

    const kiosk = new THREE.Group(); kiosk.position.set(-4.8, 0, -3.0);
    const kBody = new THREE.Mesh(makeRoundedBoxGeo(3.6, 2.6, 2.2, 0.08, 0.02), new THREE.MeshStandardMaterial({ color: 0x9a3412, roughness: 0.6 })); kBody.position.y = 1.3;
    const kAwning = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.16, 0.9), new THREE.MeshStandardMaterial({ color: 0xd97706 })); kAwning.position.set(0, 2.25, 1.35); kAwning.rotation.x = 0.25;
    const kWin = new THREE.Mesh(new THREE.PlaneGeometry(2.5, 1.05), new THREE.MeshBasicMaterial({ color: 0xfef3c7 })); kWin.position.set(0, 1.42, 1.12);
    const kSign = new THREE.Mesh(new THREE.PlaneGeometry(3.3, 0.48), new THREE.MeshBasicMaterial({ map: makeSignTexture('🌯 ШАУРМА 24/7', '#7c2d12', '#fbbf24') })); kSign.position.set(0, 2.55, 1.12);
    kiosk.add(kBody, kAwning, kWin, kSign); yardRoot.add(kiosk);

    const bench = new THREE.Group(); bench.position.set(-5.7, 0, 2.25);
    const bWood = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.7 });
    const bIron = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.75 });
    const bSeat = new THREE.Mesh(makeRoundedBoxGeo(2.3, 0.08, 0.56, 0.02, 0.006), bWood); bSeat.position.y = 0.45;
    const bBack = new THREE.Mesh(makeRoundedBoxGeo(2.3, 0.46, 0.07, 0.02, 0.006), bWood); bBack.position.set(0, 0.72, 0.26);
    [-0.95, 0.95].forEach(lx => { const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.45, 0.5), bIron); leg.position.set(lx, 0.225, 0); bench.add(leg); });
    const bab1 = Models3D.createCharacter({ gender: 'f', hairStyle: 'babushka', hairColor: '#e2e8f0', scarfColor: '#9d174d', shirtColor: '#f8fafc', jacketColor: '#7e22ce', pantsColor: '#334155', glasses: true, seated: true });
    bab1.group.position.set(-0.52, 0.02, -0.02); bab1.group.rotation.y = Math.PI + 0.22;
    const bab2 = Models3D.createCharacter({ gender: 'f', hairStyle: 'babushka', hairColor: '#cbd5e1', scarfColor: '#0369a1', shirtColor: '#fef3c7', jacketColor: '#0f766e', pantsColor: '#1e293b', glasses: true, seated: true });
    bab2.group.position.set( 0.52, 0.02, -0.02); bab2.group.rotation.y = Math.PI - 0.22;
    bench.add(bSeat, bBack, bab1.group, bab2.group); yardRoot.add(bench);

    [
      { opts: { gender: 'm', hairStyle: 'poluboks', hairColor: '#292524', shirtColor: '#f8fafc', jacketColor: '#0284c7', pantsColor: '#1e293b' }, x: -1.5, z: -0.5, dir: 1 },
      { opts: { gender: 'f', hairStyle: 'bob',      hairColor: '#7c2d12', shirtColor: '#fef3c7', jacketColor: '#16a34a', pantsColor: '#0f172a' }, x:  2.2, z:  1.1, dir: -1 }
    ].forEach((cfg, idx) => {
      const ch = Models3D.createCharacter(cfg.opts); ch.group.position.set(cfg.x, 0, cfg.z); yardRoot.add(ch.group);
      yardNpcs.push({ ch, x: cfg.x, z: cfg.z, dir: cfg.dir, minX: -3.2, maxX: 3.8, speed: 0.95 + idx * 0.2, phase: idx * 2 });
    });

    const dogObj = Models3D.createDog(); dogObj.group.position.set(-1.0, 0, 1.4); yardRoot.add(dogObj.group);
    const yardDog = { ...dogObj, x: -1.0, z: 1.4, tx: 1.2, tz: 0.2, phase: 0 };

    const pBorder = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 2.2), new THREE.MeshStandardMaterial({ color: 0x111827 })); pBorder.rotation.x = -Math.PI / 2; pBorder.position.set(3.8, 0.015, -3.0);
    const pSign = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 0.34), new THREE.MeshBasicMaterial({ map: makeSignTexture('ПАРКОВКА ОЛЕГА', '#0f172a', '#fbbf24') })); pSign.position.set(3.8, 1.6, -4.3);
    const yardCarGroup = new THREE.Group(); yardRoot.add(pBorder, pSign, yardCarGroup);

    [[-9.2, 0.5, 1.15], [9.2, 0.5, 1.1], [-9.0, -4.8, 1.0], [9.0, -4.8, 1.05]].forEach(([tx, tz, sc]) => { const tr = Models3D.createTree(sc); tr.position.set(tx, 0, tz); yardRoot.add(tr); });
    const poleMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.75 }), lampMat = new THREE.MeshBasicMaterial({ color: 0xfef3c7 });
    [[-6.5, -6.5], [0, -6.5], [6.5, -6.5]].forEach(([lx, lz]) => {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 4.2, 8), poleMat); pole.position.set(lx, 2.1, lz);
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 8), lampMat); bulb.position.set(lx, 4.2, lz);
      yardRoot.add(pole, bulb);
    });

    return { yardCarGroup, yardNpcs, yardBabushkas: [bab1, bab2], yardDog, yardTrafficCars };
  }

  function buildGarage(garageRoot) {
    clearGroup(garageRoot);
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(9.6, 8.6), new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.9 })); floor.rotation.x = -Math.PI / 2;
    const wallMat = new THREE.MeshStandardMaterial({ map: makeWallTexture('loft'), roughness: 0.85 });
    const ceil = new THREE.Mesh(new THREE.PlaneGeometry(9.6, 8.6), new THREE.MeshStandardMaterial({ color: 0x1e293b })); ceil.rotation.x = Math.PI / 2; ceil.position.y = 3.3;
    const wN = new THREE.Mesh(new THREE.PlaneGeometry(9.6, 3.3), wallMat); wN.position.set(0, 1.65, -4.2);
    const wS = new THREE.Mesh(new THREE.PlaneGeometry(9.6, 3.3), wallMat); wS.rotation.y = Math.PI; wS.position.set(0, 1.65, 4.2);
    const wW = new THREE.Mesh(new THREE.PlaneGeometry(8.6, 3.3), wallMat); wW.rotation.y = Math.PI / 2; wW.position.set(-4.7, 1.65, 0);
    const wE = new THREE.Mesh(new THREE.PlaneGeometry(8.6, 3.3), wallMat); wE.rotation.y = -Math.PI / 2; wE.position.set( 4.7, 1.65, 0);
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(3.8, 0.55), new THREE.MeshBasicMaterial({ map: makeSignTexture('🔧 ГАРАЖ БАТИ • ТЮНИНГ', '#1e293b', '#f59e0b') })); sign.position.set(0, 2.5, -4.14);
    const gate = new THREE.Mesh(new THREE.BoxGeometry(3.4, 2.5, 0.14), new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.5 })); gate.position.set(0, 1.25, 4.14);
    const bench = new THREE.Mesh(makeRoundedBoxGeo(1.1, 0.9, 4.0, 0.04, 0.01), new THREE.MeshStandardMaterial({ color: 0x7c2d12 })); bench.position.set(-3.9, 0.45, -1.2);
    const dad = Models3D.createCharacter({ gender: 'm', hairStyle: 'bald', hairColor: '#94a3b8', shirtColor: '#cbd5e1', jacketColor: '#1e3a8a', pantsColor: '#334155', facialHair: 'mustache' });
    dad.group.position.set(-2.6, 0, -1.2); dad.group.rotation.y = Math.PI / 2;
    const garageCarGroup = new THREE.Group();
    garageRoot.add(floor, ceil, wN, wS, wW, wE, sign, gate, bench, dad.group, garageCarGroup);
    return { garageCarGroup, garageDad: dad };
  }

  function buildStoreBase(storeRoot) {
    clearGroup(storeRoot);
    const storeShoppers = [];
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(9.6, 8.6), new THREE.MeshStandardMaterial({ map: makeFloorTexture('tile'), roughness: 0.25 })); floor.rotation.x = -Math.PI / 2;
    const wallMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.6 });
    const ceil = new THREE.Mesh(new THREE.PlaneGeometry(9.6, 8.6), new THREE.MeshStandardMaterial({ color: 0xe2e8f0 })); ceil.rotation.x = Math.PI / 2; ceil.position.y = 3.3;
    const wN = new THREE.Mesh(new THREE.PlaneGeometry(9.6, 3.3), wallMat); wN.position.set(0, 1.65, -4.2);
    const wS = new THREE.Mesh(new THREE.PlaneGeometry(9.6, 3.3), wallMat); wS.rotation.y = Math.PI; wS.position.set(0, 1.65, 4.2);
    const wW = new THREE.Mesh(new THREE.PlaneGeometry(8.6, 3.3), wallMat); wW.rotation.y = Math.PI / 2; wW.position.set(-4.7, 1.65, 0);
    const wE = new THREE.Mesh(new THREE.PlaneGeometry(8.6, 3.3), wallMat); wE.rotation.y = -Math.PI / 2; wE.position.set( 4.7, 1.65, 0);
    const logo = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 0.65), new THREE.MeshBasicMaterial({ map: makeSignTexture('🏪 OLEGSTORE • СМАРТФОНЫ', '#083344', '#22d3ee') })); logo.position.set(0, 2.45, -4.14);
    const counter = new THREE.Mesh(makeRoundedBoxGeo(5.8, 0.95, 0.9, 0.04, 0.01), new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.3 })); counter.position.set(0, 0.48, -2.5);
    const glassMat = new THREE.MeshPhysicalMaterial({ color: 0xcffafe, transparent: true, opacity: 0.3, clearcoat: 1 });
    [-3.8, 3.8].forEach(vx => {
      const base = new THREE.Mesh(makeRoundedBoxGeo(0.85, 0.85, 3.8, 0.03, 0.01), new THREE.MeshStandardMaterial({ color: 0x1e293b })); base.position.set(vx, 0.425, 0.4);
      const topG = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.45, 3.7), glassMat); topG.position.set(vx, 1.08, 0.4);
      storeRoot.add(base, topG);
    });
    [
      { gender: 'f', hairStyle: 'long_smooth', hairColor: '#92400e', shirtColor: '#f8fafc', jacketColor: '#ec4899', pantsColor: '#1e293b' },
      { gender: 'm', hairStyle: 'poluboks',    hairColor: '#1c1917', shirtColor: '#e2e8f0', jacketColor: '#f59e0b', pantsColor: '#0f172a' },
      { gender: 'f', hairStyle: 'bob',         hairColor: '#18181b', shirtColor: '#f1f5f9', jacketColor: '#6366f1', pantsColor: '#334155' }
    ].forEach((pr, i) => {
      const ch = Models3D.createCharacter(pr); const sx = -2.0 + i * 2.0, sz = 0.2 + (i % 2) * 1.4;
      ch.group.position.set(sx, 0, sz); storeRoot.add(ch.group);
      storeShoppers.push({ ch, x: sx, z: sz, tx: sx, tz: sz, wait: 1.5 + i, phase: i });
    });
    const exitDoor = new THREE.Mesh(new THREE.BoxGeometry(1.5, 2.3, 0.14), new THREE.MeshStandardMaterial({ color: 0x06b6d4 })); exitDoor.position.set(0, 1.15, 4.14);
    const storePhonesGroup = new THREE.Group();
    storeRoot.add(floor, ceil, wN, wS, wW, wE, logo, counter, exitDoor, storePhonesGroup);
    return { storePhonesGroup, storeShoppers };
  }

  function syncStorePhones(storePhonesGroup, stockPhones) {
    if (!storePhonesGroup) return;
    clearGroup(storePhonesGroup);
    if (!Array.isArray(stockPhones)) return;
    stockPhones.slice(0, 12).forEach((item, idx) => {
      const p = PHONES_CATALOG.find(x => x.id === item.phoneId); if (!p) return;
      const side = idx % 2 === 0 ? -1 : 1, row = Math.floor(idx / 2);
      const m = buildSinglePhoneMesh(p); m.position.set(side * 3.7, 1.0, -1.0 + row * 0.56);
      m.rotation.y = side === -1 ? Math.PI / 2 : -Math.PI / 2; m.rotation.x = -0.2;
      storePhonesGroup.add(m);
    });
  }

  function buildOfficeBase(officeRoot) {
    clearGroup(officeRoot);
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(10.5, 9.5), new THREE.MeshStandardMaterial({ map: makeFloorTexture('marble'), roughness: 0.25 })); floor.rotation.x = -Math.PI / 2;
    const wallMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.7 });
    const ceil = new THREE.Mesh(new THREE.PlaneGeometry(10.5, 9.5), new THREE.MeshStandardMaterial({ color: 0x0f172a })); ceil.rotation.x = Math.PI / 2; ceil.position.y = 3.4;
    const wN = new THREE.Mesh(new THREE.PlaneGeometry(10.5, 3.4), wallMat); wN.position.set(0, 1.7, -4.6);
    const wS = new THREE.Mesh(new THREE.PlaneGeometry(10.5, 3.4), wallMat); wS.rotation.y = Math.PI; wS.position.set(0, 1.7, 4.6);
    const wW = new THREE.Mesh(new THREE.PlaneGeometry(9.5, 3.4), wallMat);  wW.rotation.y = Math.PI / 2; wW.position.set(-5.1, 1.7, 0);
    const wE = new THREE.Mesh(new THREE.PlaneGeometry(9.5, 3.4), wallMat);  wE.rotation.y = -Math.PI / 2; wE.position.set( 5.1, 1.7, 0);
    const logo = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 0.65), new THREE.MeshBasicMaterial({ map: makeSignTexture('OLEG IT CORP • VIBECODE HQ', '#020617', '#38bdf8') })); logo.position.set(0, 2.35, -4.54);
    const door = new THREE.Mesh(new THREE.BoxGeometry(1.3, 2.3, 0.14), new THREE.MeshStandardMaterial({ color: 0x0ea5e9 })); door.position.set(0, 1.15, 4.52);
    const officeJuniorsGroup = new THREE.Group();
    officeRoot.add(floor, ceil, wN, wS, wW, wE, logo, door, officeJuniorsGroup);
    return { officeJuniorsGroup };
  }

  function syncOfficeJuniors(officeJuniorsGroup, juniorsCount) {
    clearGroup(officeJuniorsGroup);
    const officeJuniors = [];
    const count = Math.max(0, Math.min(8, juniorsCount || 0));
    const deskPositions = [[-2.5, -2.4], [2.5, -2.4], [-2.5, 0.4], [2.5, 0.4]];
    const deskMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.4 });
    const scrMat  = new THREE.MeshBasicMaterial({ map: makeSideScreenTex('VibeCode Junior', '#4ade80') });
    const hoodieCols = ['#3b82f6', '#10b981', '#a855f7', '#f59e0b', '#ec4899', '#06b6d4', '#ef4444', '#84cc16'];
    for (let i = 0; i < 4; i++) {
      const [dx, dz] = deskPositions[i];
      const desk = new THREE.Mesh(makeRoundedBoxGeo(2.3, 0.07, 1.0, 0.04, 0.01), deskMat); desk.position.set(dx, 0.76, dz);
      const mon = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.42, 0.04), new THREE.MeshStandardMaterial({ color: 0x090d16 })); mon.position.set(dx, 1.15, dz - 0.2);
      const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.70, 0.36), scrMat); scr.position.set(dx, 1.15, dz - 0.175);
      officeJuniorsGroup.add(desk, mon, scr);
    }
    for (let i = 0; i < count; i++) {
      const [dx, dz] = deskPositions[i % 4], xOff = i >= 4 ? 0.65 : -0.35;
      const ch = Models3D.createCharacter({ gender: i % 3 === 0 ? 'f' : 'm', hairStyle: i % 3 === 0 ? 'bob' : 'poluboks', hairColor: i % 2 === 0 ? '#292524' : '#78350f', shirtColor: hoodieCols[i % hoodieCols.length], seated: true });
      ch.group.position.set(dx + xOff, 0.05, dz + 0.62); ch.group.rotation.y = Math.PI;
      officeJuniorsGroup.add(ch.group); officeJuniors.push({ ch, phase: i * 1.3 });
    }
    return officeJuniors;
  }

  return {
    clearGroup, makeRoundedBoxGeo, createEnvMap, buildCarMesh, buildSinglePhoneMesh,
    syncShelfPhones, buildExterior, buildBalcony, buildApartmentStructure, buildDecor,
    buildDeskFood, buildPcRig, buildPet, buildYard, buildGarage, buildStoreBase,
    syncStorePhones, buildOfficeBase, syncOfficeJuniors
  };
})();
