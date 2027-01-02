// ==================== ЯДРО 3D МИРА ОЛЕГА v8.2 (Камера + Бой + Погода + Цикл) ====================

const Room3D = (() => {
  let scene, camera, renderer;

  // Корневые группы локаций
  let aptRoot = null, aptStructureGroup = null, exteriorGroup = null;
  let pcRigGroup = null, shelfPhonesGroup = null, decorGroup = null;
  let deskFoodGroup = null, petGroup = null, guestGroup = null;
  let parkedCarAptGroup = null, flashCableGroup = null;

  let balconyRoot = null, yardRoot = null, yardCarGroup = null;
  let yardNpcs = [], yardBabushkas = [], yardDog = null, yardTrafficCars = [];

  let officeRoot = null, officeJuniorsGroup = null, officeJuniors = [];
  let garageRoot = null, garageCarGroup = null, garageDad = null;
  let storeRoot = null, storePhonesGroup = null, storeShoppers = [];

  let weatherGroup = null, weatherParticles = [], weatherType = 'clear', lightningTimer = 6;

  // Динамические ссылки на объекты сцены
  let activePcScreen = null, windowCasementPivot = null;
  let windowOpen = false, windowOpenProgress = 0;
  let lightOn = true, lightSwitchLever = null;
  let stationRingMesh = null, rgbStrips = [];
  let pcFans = [], steamParticles = [], trafficCars = [], aquariumFish = [], beaconLights = [];
  let clockHourHand = null, clockMinHand = null, coffeeMugGroup = null, coffeeSipAnim = 0;

  let skyMesh = null, skyMat = null, sunMesh = null, starsGroup = null;
  let sunLight = null, ceilingLight = null, pcGlowLight = null, rgbAccentLight = null;

  // 3D руки Олега и предметы в руках
  let sleeveMatShared = null, watchFaceMatShared = null;
  let fistsGroup = null, leftFist = null, rightFist = null;
  let pocketPhoneGroup = null, pocketPhoneProgress = 0;
  let heldPhoneGroup = null, heldPhoneId = null;

  let catData = null, guestData = null;
  let punchAnim = 0, punchHand = 1, shakeTimer = 0;

  let initialized = false, paused = false;
  let cameraMode = 'walk', locationMode = 'apt';
  let currentAptLevel = -1, currentHour = 10;
  let currentCarCfg = null;
  let currentCarTuning = { paint: null, neon: null, spoiler: false, rims: '#e2e8f0' };
  let currentDecor = { wallTint: '#ffffff', tv: false, aquarium: false, rgb: false, rgbColor: '#38bdf8' };

  const player = { x: 0.25, y: 1.56, z: 0.95, yaw: 0.15, pitch: -0.04, bob: 0 };
  const camCurrent = { x: 0.25, y: 1.56, z: 0.95, yaw: 0.15, pitch: -0.04 };

  const aptColliders = [
    { x1: -2.45, x2: 0.65, z1: -3.6,  z2: -2.05 },
    { x1: -3.6,  x2: -2.4, z1: -3.2,  z2: -1.55 },
    { x1: 2.65,  x2: 3.6,  z1: -1.85, z2: 1.45  },
    { x1: -3.6,  x2: -2.1, z1: -0.65, z2: 2.05  },
    { x1: -1.85, x2: -0.9, z1: 0.15,  z2: 1.1   },
    { x1: -3.6,  x2: -2.2, z1: 2.25,  z2: 3.6   },
    { x1: 2.35,  x2: 3.6,  z1: 2.2,   z2: 3.6   }
  ];
  const yardColliders = [
    { x1: -11.0, x2: 11.0, z1: 3.8,  z2: 11.0 },
    { x1: -7.0,  x2: -2.8, z1: -4.4, z2: -1.8 },
    { x1: 1.8,   x2: 5.8,  z1: -4.4, z2: -1.6 },
    { x1: -7.2,  x2: -4.2, z1: 1.6,  z2: 2.9  }
  ];
  const officeColliders = [
    { x1: -3.8, x2: -1.1, z1: -3.2, z2: -1.6 },
    { x1:  1.1, x2:  3.8, z1: -3.2, z2: -1.6 },
    { x1: -3.8, x2: -1.1, z1: -0.4, z2:  1.2 },
    { x1:  1.1, x2:  3.8, z1: -0.4, z2:  1.2 }
  ];
  const garageColliders = [
    { x1: -1.6, x2:  1.6, z1: -1.6, z2: 1.2 },
    { x1: -4.6, x2: -3.1, z1: -3.8, z2: 1.0 }
  ];
  const storeColliders = [
    { x1: -3.2, x2:  3.2, z1: -3.2, z2: -1.9 },
    { x1: -4.5, x2: -3.2, z1: -1.5, z2:  2.4 },
    { x1:  3.2, x2:  4.5, z1: -1.5, z2:  2.4 }
  ];

  let activeStation = null, fight = null;
  const joy = { id: null, dx: 0, dy: 0, cx: 0, cy: 0, maxR: 36 };
  const look = { id: null, lastX: 0, lastY: 0, mouseDown: false };

  const _corners = [];
  const _worldCenter = new THREE.Vector3();
  const _worldQuat = new THREE.Quaternion();
  const _worldNormal = new THREE.Vector3();

  // ==================== ПРОЕКЦИЯ 3D-ЭКРАНА ПК ====================

  function getPcCameraTarget() {
    if (!activePcScreen || !activePcScreen.mesh) {
      return { x: -1.08, y: 1.2, z: -2.68, yaw: 0, pitch: 0 };
    }
    const mesh = activePcScreen.mesh;
    mesh.updateWorldMatrix(true, false);
    mesh.getWorldPosition(_worldCenter);
    mesh.getWorldQuaternion(_worldQuat);
    _worldNormal.set(0, 0, 1).applyQuaternion(_worldQuat).normalize();

    const tanHalfV = Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2);
    const dist = Math.max(
      (activePcScreen.h / 0.78) / (2 * tanHalfV),
      (activePcScreen.w / 0.74) / (2 * tanHalfV * camera.aspect)
    );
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

    const hw = activePcScreen.w / 2, hh = activePcScreen.h / 2;
    if (_corners.length === 0) for (let i = 0; i < 4; i++) _corners.push(new THREE.Vector3());
    _corners[0].set(-hw,  hh, 0); _corners[1].set( hw,  hh, 0);
    _corners[2].set(-hw, -hh, 0); _corners[3].set( hw, -hh, 0);

    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity, behind = false;
    const vw = window.innerWidth, vh = window.innerHeight;
    for (let i = 0; i < 4; i++) {
      _corners[i].applyMatrix4(mesh.matrixWorld);
      _corners[i].project(camera);
      if (_corners[i].z > 1) behind = true;
      const sx = (_corners[i].x * 0.5 + 0.5) * vw;
      const sy = (-_corners[i].y * 0.5 + 0.5) * vh;
      if (sx < minX) minX = sx; if (sx > maxX) maxX = sx;
      if (sy < minY) minY = sy; if (sy > maxY) maxY = sy;
    }

    const rectW = maxX - minX, rectH = maxY - minY;
    if (behind || rectW < 60 || rectH < 40) { bezel.style.opacity = '0'; return; }
    bezel.style.left = Math.round(minX) + 'px';
    bezel.style.top = Math.round(minY) + 'px';
    bezel.style.width = Math.round(rectW) + 'px';
    bezel.style.height = Math.round(rectH) + 'px';
    bezel.style.opacity = Math.max(0, Math.min(1, 1 - (camDistToTarget - 0.12) / 0.55)).toFixed(2);
  }

  // ==================== 3D РУКИ И ПРЕДМЕТЫ НА КАМЕРЕ ====================

  function buildCameraAttachments() {
    fistsGroup = new THREE.Group();
    const skinMat = new THREE.MeshStandardMaterial({ color: 0xebb98f, roughness: 0.55 });
    sleeveMatShared = new THREE.MeshStandardMaterial({ color: 0x1e3a8a, roughness: 0.8 });
    const watchBandMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.4, metalness: 0.4 });
    watchFaceMatShared = new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0ea5e9, emissiveIntensity: 0.6 });

    function makeArm(side) {
      const g = new THREE.Group();
      g.add(new THREE.Mesh(World3D.makeRoundedBoxGeo(0.095, 0.088, 0.095, 0.032, 0.014), skinMat));
      for (let i = 0; i < 4; i++) {
        const kn = new THREE.Mesh(new THREE.SphereGeometry(0.017, 10, 8), skinMat);
        kn.position.set(-0.034 + i * 0.023, 0.015, -0.044); g.add(kn);
      }
      const wrist = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.04, 0.08, 12), skinMat);
      wrist.rotation.x = Math.PI / 2; wrist.position.set(0, -0.008, 0.075); g.add(wrist);
      if (side === -1) {
        const band = new THREE.Mesh(new THREE.CylinderGeometry(0.041, 0.041, 0.028, 14), watchBandMat); band.rotation.x = Math.PI / 2; band.position.set(0, -0.006, 0.082);
        const dial = new THREE.Mesh(World3D.makeRoundedBoxGeo(0.038, 0.012, 0.042, 0.008, 0.003), watchFaceMatShared); dial.position.set(0, 0.036, 0.082);
        g.add(band, dial);
      }
      const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.056, 0.28, 14), sleeveMatShared);
      sleeve.rotation.x = Math.PI / 2; sleeve.position.set(0, -0.015, 0.23); g.add(sleeve);
      g.position.set(side * 0.27, -0.23, -0.44);
      return g;
    }

    leftFist = makeArm(-1); rightFist = makeArm(1);
    fistsGroup.add(leftFist, rightFist); fistsGroup.visible = false;
    camera.add(fistsGroup);

    pocketPhoneGroup = new THREE.Group();
    const metalFrame = new THREE.Mesh(World3D.makeRoundedBoxGeo(0.36, 0.20, 0.016, 0.024, 0.004), new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.9, roughness: 0.2 }));
    const screenGlow = new THREE.Mesh(new THREE.PlaneGeometry(0.33, 0.175), new THREE.MeshBasicMaterial({ color: 0x1e3a8a }));
    screenGlow.position.z = 0.009;
    pocketPhoneGroup.add(metalFrame, screenGlow);

    [-1, 1].forEach(side => {
      const hand = new THREE.Group();
      const palm = new THREE.Mesh(World3D.makeRoundedBoxGeo(0.05, 0.09, 0.045, 0.016, 0.008), skinMat); palm.position.set(side * 0.195, -0.03, 0.005);
      const forearm = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.042, 0.25, 12), sleeveMatShared);
      forearm.rotation.z = side * 0.35; forearm.rotation.x = 0.55; forearm.position.set(side * 0.25, -0.15, 0.08);
      hand.add(palm, forearm); pocketPhoneGroup.add(hand);
    });
    pocketPhoneGroup.position.set(0, -0.52, -0.44); pocketPhoneGroup.visible = false;
    camera.add(pocketPhoneGroup);

    heldPhoneGroup = new THREE.Group();
    heldPhoneGroup.position.set(0.26, -0.18, -0.42);
    heldPhoneGroup.rotation.set(0.12, -0.35, 0.08);
    heldPhoneGroup.visible = false;
    camera.add(heldPhoneGroup);
  }

  function syncOutfit(outfit) {
    if (!outfit) return;
    if (sleeveMatShared && outfit.hoodie) sleeveMatShared.color.set(outfit.hoodie);
    if (watchFaceMatShared && outfit.watch) {
      watchFaceMatShared.color.set(outfit.watch);
      watchFaceMatShared.emissive.set(outfit.watch);
    }
  }

  function holdPhoneInHand(phoneObj) {
    if (!initialized || !heldPhoneGroup) return;
    World3D.clearGroup(heldPhoneGroup);
    if (!phoneObj) { heldPhoneId = null; heldPhoneGroup.visible = false; return; }
    heldPhoneId = phoneObj.id;
    const skinMat = new THREE.MeshStandardMaterial({ color: 0xebb98f, roughness: 0.55 });
    const palm = new THREE.Mesh(World3D.makeRoundedBoxGeo(0.08, 0.07, 0.05, 0.02, 0.01), skinMat); palm.position.set(0.01, -0.05, 0.02);
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.045, 0.24, 10), sleeveMatShared);
    arm.rotation.x = Math.PI / 2.2; arm.position.set(0.03, -0.11, 0.14);
    const pMesh = World3D.buildSinglePhoneMesh(phoneObj); pMesh.scale.setScalar(0.88); pMesh.position.set(0, 0.02, -0.01);
    heldPhoneGroup.add(palm, arm, pMesh);
    heldPhoneGroup.visible = cameraMode === 'walk' && !fight;
  }

  function setFlashingPhone(phoneObj) {
    if (!initialized || !flashCableGroup) return;
    World3D.clearGroup(flashCableGroup);
    if (!phoneObj) return;
    const pMesh = World3D.buildSinglePhoneMesh(phoneObj);
    pMesh.rotation.x = -Math.PI / 2; pMesh.rotation.z = 0.25; pMesh.position.set(-0.62, 0.815, -2.68);
    const cable = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.58, 8), new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xd97706, emissiveIntensity: 0.5 }));
    cable.rotation.z = Math.PI / 2; cable.rotation.y = -0.32; cable.position.set(-0.32, 0.81, -2.8);
    flashCableGroup.add(pMesh, cable);
  }

  // ==================== СИНХРОНИЗАЦИЯ ЛОКАЦИЙ И ОБЪЕКТОВ ====================

  function syncCar(carCfg, tuning) {
    currentCarCfg = carCfg || null;
    if (tuning) currentCarTuning = Object.assign({}, currentCarTuning, tuning);
    if (!initialized) return;

    World3D.clearGroup(parkedCarAptGroup);
    World3D.clearGroup(yardCarGroup);
    World3D.clearGroup(garageCarGroup);
    if (!currentCarCfg) return;

    const groundY = currentAptLevel >= 4 ? -6.5 : (currentAptLevel === 3 ? -3.0 : -0.6);
    const carApt = World3D.buildCarMesh(currentCarCfg, currentCarTuning);
    carApt.position.set(2.2, groundY, -6.4); carApt.rotation.y = 0.22;
    parkedCarAptGroup.add(carApt);

    const carYard = World3D.buildCarMesh(currentCarCfg, currentCarTuning);
    carYard.position.set(3.8, 0, -3.0); carYard.rotation.y = -0.35;
    yardCarGroup.add(carYard);

    const carGar = World3D.buildCarMesh(currentCarCfg, currentCarTuning);
    carGar.position.set(0, 0, -0.2); carGar.rotation.y = 0.35;
    garageCarGroup.add(carGar);
  }

  function syncApartment(level, decor) {
    if (!initialized) return;
    if (decor) currentDecor = Object.assign({}, currentDecor, decor);
    const lvl = Math.max(0, Math.min(4, level || 0));
    currentAptLevel = lvl;

    const res = World3D.buildApartmentStructure(aptStructureGroup, lvl, currentDecor);
    windowCasementPivot = res.windowCasementPivot;
    lightSwitchLever = res.lightSwitchLever;
    clockHourHand = res.clockHourHand;
    clockMinHand = res.clockMinHand;

    const ext = World3D.buildExterior(exteriorGroup, lvl);
    trafficCars = ext.trafficCars;
    beaconLights = ext.beaconLights;

    syncCar(currentCarCfg, currentCarTuning);
    syncDecor(currentDecor);
    updateLighting(currentHour);
  }

  function syncDecor(decor) {
    if (!initialized || !decorGroup) return;
    currentDecor = Object.assign({}, currentDecor, decor || {});
    const res = World3D.buildDecor(decorGroup, currentDecor);
    aquariumFish = res.aquariumFish;
    rgbStrips = res.rgbStrips;
    if (rgbAccentLight) {
      rgbAccentLight.color.set(currentDecor.rgbColor || '#a855f7');
      rgbAccentLight.intensity = currentDecor.rgb ? 0.9 : 0;
    }
  }

  function setRgbColor(hex) {
    currentDecor.rgbColor = hex;
    rgbStrips.forEach(s => s.material.color.set(hex));
    if (rgbAccentLight) rgbAccentLight.color.set(hex);
    if (stationRingMesh) stationRingMesh.material.color.set(hex);
  }

  function syncDeskFood(foodCfg) {
    if (initialized && deskFoodGroup) World3D.buildDeskFood(deskFoodGroup, foodCfg);
  }

  function syncPcParts(parts) {
    if (!initialized || !pcRigGroup) return;
    const res = World3D.buildPcRig(pcRigGroup, parts);
    activePcScreen = res.activePcScreen;
    pcFans = res.pcFans;
    steamParticles = res.steamParticles;
    coffeeMugGroup = res.coffeeMugGroup;
    stationRingMesh = res.stationRingMesh;
  }

  function syncPet(hasCat) {
    if (!initialized || !petGroup) return;
    if (!hasCat) { World3D.clearGroup(petGroup); catData = null; return; }
    catData = World3D.buildPet(petGroup);
  }

  function syncShelf() {
    if (initialized && shelfPhonesGroup) World3D.syncShelfPhones(shelfPhonesGroup);
  }

  function syncOffice(juniorsCount) {
    if (initialized && officeJuniorsGroup) officeJuniors = World3D.syncOfficeJuniors(officeJuniorsGroup, juniorsCount);
  }

  function syncStore(stockPhones) {
    if (initialized && storePhonesGroup) World3D.syncStorePhones(storePhonesGroup, stockPhones);
  }

  function spawnGuest(guestCfg) {
    if (!initialized || !guestGroup) return;
    World3D.clearGroup(guestGroup); guestData = null;
    if (!guestCfg) return;

    let preset = { gender: 'm', hairStyle: 'poluboks', hairColor: '#292524', shirtColor: '#10b981', jacketColor: '#0f172a', pantsColor: '#1e293b' };
    if (guestCfg.id === 'mama') preset = { gender: 'f', hairStyle: 'curls', hairColor: '#7c3f23', shirtColor: '#f8fafc', jacketColor: '#be185d', pantsColor: '#1e293b', eyeColor: '#15803d', lipColor: '#be123c' };
    else if (guestCfg.id === 'wife') preset = { gender: 'f', hairStyle: 'long_smooth', hairColor: '#eab308', shirtColor: '#f472b6', jacketColor: '#f8fafc', pantsColor: '#1d4ed8', eyeColor: '#0284c7', lipColor: '#e11d48' };
    else if (guestCfg.id === 'dad') preset = { gender: 'm', hairStyle: 'bald', hairColor: '#94a3b8', shirtColor: '#cbd5e1', jacketColor: '#1e3a8a', pantsColor: '#334155', facialHair: 'mustache', eyeColor: '#475569' };
    else if (guestCfg.id === 'dimon') preset = { gender: 'm', hairStyle: 'poluboks', hairColor: '#271c15', shirtColor: '#f8fafc', jacketColor: '#059669', pantsColor: '#111827', eyeColor: '#1e293b' };

    const placeGuest = (ch) => {
      const ring = new THREE.Mesh(new THREE.RingGeometry(0.38, 0.46, 24), new THREE.MeshBasicMaterial({ color: 0x34d399, side: THREE.DoubleSide, transparent: true, opacity: 0.72 }));
      ring.rotation.x = -Math.PI / 2; ring.position.y = 0.025;
      ch.group.add(ring); ch.group.position.set(0.35, 0, 1.95);
      guestGroup.add(ch.group);
      guestData = { ch, x: 0.35, z: 1.95, cfg: guestCfg };
    };

    const fileMap = { mama: 'mama.glb', wife: 'wife.glb', dad: 'dad.glb', dimon: 'dimon.glb' };
    if (typeof AssetsLoader !== 'undefined') {
      AssetsLoader.loadCharacter(fileMap[guestCfg.id] || null, { scale: 1.0 }, () => Models3D.createCharacter(preset), placeGuest);
    } else {
      placeGuest(Models3D.createCharacter(preset));
    }
  }

  function clearGuest() { if (guestGroup) World3D.clearGroup(guestGroup); guestData = null; }

  // ==================== ПОГОДА И ЛОКАЦИИ ====================

  function setWeather(type) {
    weatherType = type || 'clear';
    if (!initialized || !weatherGroup) return;
    World3D.clearGroup(weatherGroup);
    weatherParticles = [];
    if (weatherType === 'clear') { updateLighting(currentHour); return; }

    const isSnow = weatherType === 'snow';
    const geo = isSnow ? new THREE.SphereGeometry(0.045, 6, 6) : new THREE.BoxGeometry(0.014, 0.55, 0.014);
    const mat = new THREE.MeshBasicMaterial({ color: isSnow ? 0xf8fafc : 0x93c5fd, transparent: true, opacity: isSnow ? 0.88 : 0.55 });
    for (let i = 0; i < (isSnow ? 110 : 140); i++) {
      const m = new THREE.Mesh(geo, mat);
      const pz = (locationMode === 'yard' || locationMode === 'balcony') ? (-12 + Math.random() * 16) : (-14 + Math.random() * 10);
      m.position.set(-14 + Math.random() * 28, Math.random() * 11, pz);
      weatherGroup.add(m);
      weatherParticles.push({ mesh: m, speed: isSnow ? (1.1 + Math.random() * 0.9) : (10 + Math.random() * 5), drift: isSnow ? ((Math.random() - 0.5) * 0.8) : 0 });
    }
    updateLighting(currentHour);
  }

  function setLocation(loc) {
    if (!initialized) return;
    locationMode = loc || 'apt';
    aptRoot.visible     = (locationMode === 'apt' || locationMode === 'balcony');
    balconyRoot.visible = (locationMode === 'balcony');
    yardRoot.visible    = (locationMode === 'yard');
    officeRoot.visible  = (locationMode === 'office');
    garageRoot.visible  = (locationMode === 'garage');
    storeRoot.visible   = (locationMode === 'store');

    if (locationMode === 'apt')          { player.x = 0.35; player.z = 2.4;  player.yaw = 0; }
    else if (locationMode === 'balcony') { player.x = 1.5;  player.z = -4.5; player.yaw = 0; }
    else if (locationMode === 'yard')    { player.x = 0;    player.z = 2.5;  player.yaw = 0; }
    else if (locationMode === 'office')  { player.x = 0;    player.z = 3.2;  player.yaw = 0; }
    else if (locationMode === 'garage')  { player.x = 0;    player.z = 3.0;  player.yaw = 0; }
    else if (locationMode === 'store')   { player.x = 0;    player.z = 3.1;  player.yaw = 0; }

    player.pitch = -0.04;
    camCurrent.x = player.x; camCurrent.z = player.z; camCurrent.yaw = player.yaw; camCurrent.pitch = player.pitch;
    activeStation = null;
    setWeather(weatherType);
    updateLighting(currentHour);
  }

  // ==================== 3D БОЙ + СУПЕР-РЕЙД ====================

  function buildCollectorMesh(cfg) {
    const ch = Models3D.createCharacter({
      gender: 'm',
      hairStyle: cfg.hatType === 'bald' ? 'bald' : 'poluboks',
      hairColor: '#1c1917',
      shirtColor: '#e2e8f0',
      jacketColor: '#' + (cfg.color || 0x1e293b).toString(16).padStart(6, '0'),
      pantsColor: '#111827',
      facialHair: (cfg.archetype === 'superboss' || cfg.archetype === 'boss') ? 'beard' : 'mustache',
      glasses: cfg.archetype === 'fast' || cfg.archetype === 'tank',
      scale: cfg.archetype === 'superboss' ? 1.24 : (cfg.archetype === 'tank' ? 1.12 : 1.03)
    });
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.46, 0.55, 24), new THREE.MeshBasicMaterial({ color: cfg.archetype === 'superboss' ? 0xfbbf24 : 0xef4444, side: THREE.DoubleSide, transparent: true, opacity: 0.78 }));
    ring.rotation.x = -Math.PI / 2; ring.position.y = 0.025; ch.group.add(ring);
    if (cfg.archetype === 'superboss') {
      const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.12, 0.11, 8), new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.9, roughness: 0.2 }));
      crown.position.y = 0.19; ch.head.add(crown);
    }
    return ch;
  }

  function spawnDmgNumber(text, color, wx, wy, wz) {
    const container = document.getElementById('dmg-numbers');
    if (!container || !camera) return;
    const v = new THREE.Vector3(wx, wy, wz); v.project(camera); if (v.z > 1) return;
    const el = document.createElement('div'); el.className = 'dmg-float'; el.textContent = text; el.style.color = color;
    el.style.left = Math.max(40, Math.min(window.innerWidth - 40, (v.x * 0.5 + 0.5) * window.innerWidth + (Math.random() - 0.5) * 40)) + 'px';
    el.style.top = Math.max(50, Math.min(window.innerHeight - 50, (-v.y * 0.5 + 0.5) * window.innerHeight)) + 'px';
    container.appendChild(el); setTimeout(() => el.remove(), 820);
  }

  function updateFightUI() {
    if (!fight) return;
    document.getElementById('oleg-hp-text').textContent = `${Math.max(0, Math.ceil(fight.olegHp))}/${fight.olegMaxHp}`;
    document.getElementById('oleg-hp-fill').style.width = Math.max(0, Math.round((fight.olegHp / fight.olegMaxHp) * 100)) + '%';

    const alive = fight.enemies.filter(e => !e.dead);
    let target = alive[0], bestD = 999;
    for (const e of alive) {
      if (e.aiState === 'knockout') continue;
      const d = Math.hypot(e.x - player.x, e.z - player.z);
      if (d < bestD) { target = e; bestD = d; }
    }
    if (target) {
      document.getElementById('enemy-name-text').textContent = target.name;
      document.getElementById('enemy-hp-text').textContent = `${Math.max(0, Math.ceil(target.hp))}/${target.maxHp}`;
      document.getElementById('enemy-hp-fill').style.width = Math.max(0, Math.round((target.hp / target.maxHp) * 100)) + '%';
    }
    const wb = document.getElementById('fight-wave-badge');
    if (wb) {
      if (fight.isSuperRaid) { wb.textContent = `👑 СУПЕР-РЕЙД • Врагов: ${alive.length}/${fight.enemies.length}`; wb.classList.remove('hidden'); }
      else wb.classList.add('hidden');
    }
    const now = performance.now();
    const hb = document.getElementById('btn-fight-heavy'), bb = document.getElementById('btn-fight-block');
    if (hb) hb.classList.toggle('cd', now < fight.heavyCdUntil);
    if (bb) bb.classList.toggle('active-block', now < fight.blockUntil);
  }

  function startFight(cfg) {
    if (!initialized || fight) return;
    if (locationMode !== 'apt') setLocation('apt');
    setCameraMode('walk');
    if (heldPhoneGroup) heldPhoneGroup.visible = false;

    const list = Array.isArray(cfg.enemies) && cfg.enemies.length > 0 ? cfg.enemies : [cfg];
    const spawns = [[0.35, 2.65], [-0.85, 2.55], [1.45, 2.55]];
    const enemies = list.map((ec, idx) => {
      const [sx, sz] = spawns[idx % spawns.length];
      const model = buildCollectorMesh(ec);
      model.group.position.set(sx, 0, sz); aptRoot.add(model.group);
      return {
        name: ec.name || '🤬 Коллектор', hp: ec.hp || 100, maxHp: ec.hp || 100,
        dmg: ec.dmg || 14, speed: ec.speed || 1.65, model, x: sx, z: sz,
        walkPhase: idx * 2, strafeDir: idx % 2 === 0 ? 1 : -1, strafeTimer: 1.4,
        aiState: 'taunt', aiTimer: 0.75 + idx * 0.35, attackType: 'hook', recoil: 0, dead: false
      };
    });

    player.yaw = Math.atan2(-(0.35 - player.x), -(2.65 - player.z)); player.pitch = -0.04;
    fight = {
      isSuperRaid: !!cfg.isSuperRaid, title: cfg.name || enemies[0].name, reward: cfg.reward || 5000,
      olegHp: cfg.isSuperRaid ? 140 : 100, olegMaxHp: cfg.isSuperRaid ? 140 : 100,
      enemies, punchCdUntil: 0, heavyCdUntil: 0, blockUntil: 0, blockCdUntil: 0
    };
    fistsGroup.visible = true;
    document.getElementById('fight-hud').classList.remove('hidden');
    document.getElementById('open-phone-btn').classList.add('hidden');
    ['interact-btn', 'drink-coffee-btn', 'eat-food-btn', 'station-quick-btn', 'door-alt-btn'].forEach(id => {
      const el = document.getElementById(id); if (el) el.classList.add('hidden');
    });
    document.getElementById('hud-hint').textContent = '👊 Бей • 💥 Хук пробивает блок • 🛡️ Блокируй замах!';
    document.getElementById('crosshair').classList.add('combat');
    document.getElementById('fight-warn').classList.add('hidden');
    updateFightUI();
  }

  function finishFightNow(won) {
    if (!fight) return;
    const f = fight; fight = null;
    f.enemies.forEach(e => { if (e.model && e.model.group) aptRoot.remove(e.model.group); });
    fistsGroup.visible = false;
    if (heldPhoneGroup && heldPhoneId) heldPhoneGroup.visible = true;
    document.getElementById('fight-hud').classList.add('hidden');
    document.getElementById('fight-wave-badge').classList.add('hidden');
    document.getElementById('fight-warn').classList.add('hidden');
    document.getElementById('open-phone-btn').classList.remove('hidden');
    document.getElementById('hud-hint').textContent = 'Слева — ходьба • По экрану — обзор';
    document.getElementById('crosshair').classList.remove('combat');
    activeStation = null;
    if (won && typeof onCollectorFightWin === 'function') onCollectorFightWin(f.title, f.reward, f.isSuperRaid);
    else if (!won && typeof onCollectorFightLose === 'function') onCollectorFightLose(f.title, f.isSuperRaid);
  }

  function tryHitEnemy(dmg, range, knockback, isHeavy) {
    if (!fight) return false;
    let hitAny = false;
    const fwdX = -Math.sin(player.yaw), fwdZ = -Math.cos(player.yaw);
    for (const e of fight.enemies) {
      if (e.dead || e.aiState === 'knockout') continue;
      const dx = e.x - player.x, dz = e.z - player.z, dist = Math.hypot(dx, dz);
      if (dist > range || (dist > 1.35 && ((dx * fwdX + dz * fwdZ) / (dist || 1)) < 0.15)) continue;
      hitAny = true;
      let finalDmg = dmg, col = isHeavy ? '#fbbf24' : '#f8fafc', lbl = `-${finalDmg}`;
      if (e.aiState === 'guard' && !isHeavy) { finalDmg = Math.max(4, Math.floor(dmg * 0.3)); lbl = `🛡️ -${finalDmg}`; col = '#7dd3fc'; }
      else if (e.aiState === 'guard' && isHeavy) { finalDmg = Math.floor(dmg * 1.2); lbl = `💥 ПРОБИЛ -${finalDmg}`; col = '#fb923c'; e.aiState = 'stun'; e.aiTimer = 1.15; }
      else if (e.aiState === 'stun') { finalDmg = Math.floor(dmg * 1.35); lbl = `⚡ КРИТ -${finalDmg}`; col = '#fde047'; }
      e.hp -= finalDmg; e.recoil = isHeavy ? 1.0 : 0.6;
      spawnDmgNumber(lbl, col, e.x, 1.85, e.z);
      e.x = Math.max(-2.85, Math.min(2.85, e.x + (dx / (dist || 1)) * knockback));
      e.z = Math.max(-2.55, Math.min(2.95, e.z + (dz / (dist || 1)) * knockback));
      if (isHeavy && e.aiState === 'windup') { e.aiState = 'stun'; e.aiTimer = 1.0; spawnDmgNumber('😵 СБИЛ!', '#38bdf8', e.x, 2.05, e.z); }
      if (e.hp <= 0) { e.hp = 0; e.aiState = 'knockout'; e.aiTimer = 1.0; spawnDmgNumber('🏆 НОКАУТ!', '#4ade80', e.x, 2.0, e.z); }
      if (!isHeavy) break;
    }
    updateFightUI(); return hitAny;
  }

  function playerPunch() {
    if (!fight || paused || performance.now() < fight.punchCdUntil) return;
    fight.punchCdUntil = performance.now() + 320; punchAnim = 1; punchHand = punchHand === 1 ? -1 : 1;
    const hit = tryHitEnemy(18, 2.65, 0.28, false);
    if (typeof SFX !== 'undefined') { if (hit) SFX.punch(); else SFX.click(); }
  }

  function playerHeavy() {
    if (!fight || paused || performance.now() < fight.heavyCdUntil) return;
    const now = performance.now();
    fight.heavyCdUntil = now + 2200; fight.punchCdUntil = now + 460; punchAnim = 1; punchHand = 2; shakeTimer = 0.13;
    const hit = tryHitEnemy(40, 2.95, 0.92, true);
    if (typeof SFX !== 'undefined') { if (hit) SFX.heavyHit(); else SFX.click(); }
    updateFightUI();
  }

  function playerBlock() {
    if (!fight || paused || performance.now() < fight.blockCdUntil) return;
    const now = performance.now(); fight.blockUntil = now + 1150; fight.blockCdUntil = now + 1450;
    if (typeof SFX !== 'undefined') SFX.block();
    updateFightUI();
  }

  function updateFightAI(dt, now) {
    if (!fight) return;
    let anyWindup = false;
    for (const e of fight.enemies) {
      if (e.dead) continue;
      const m = e.model, dx = player.x - e.x, dz = player.z - e.z, dist = Math.hypot(dx, dz) || 0.001;
      if (e.aiState === 'knockout') {
        e.aiTimer -= dt; m.group.rotation.x = Math.max(-Math.PI / 2, m.group.rotation.x - dt * 3.8); m.group.position.y = Math.max(0.14, m.group.position.y - dt * 0.2);
        if (e.aiTimer <= 0) { e.dead = true; aptRoot.remove(m.group); updateFightUI(); if (fight.enemies.every(x => x.dead)) { finishFightNow(true); return; } }
        continue;
      }
      Models3D.animateCharacter(m, dt, now, { talking: e.aiState === 'taunt' || e.aiState === 'windup' });
      m.group.rotation.y = Math.atan2(dx, dz);
      if (e.recoil > 0) e.recoil = Math.max(0, e.recoil - dt * 4.5);
      m.head.rotation.x = -e.recoil * 0.45; m.torso.rotation.x = -e.recoil * 0.28;

      if (e.aiState === 'taunt') { e.aiTimer -= dt; m.armL.shoulder.rotation.x = -1.1; m.armR.shoulder.rotation.x = -1.1; if (e.aiTimer <= 0) e.aiState = 'chase'; }
      else if (e.aiState === 'chase') {
        e.strafeTimer -= dt; if (e.strafeTimer <= 0) { e.strafeDir = -e.strafeDir; e.strafeTimer = 1.1 + Math.random() * 1.1; }
        if (dist > 1.52) {
          const step = e.speed * dt;
          e.x = Math.max(-2.85, Math.min(2.85, e.x + (dx / dist) * step + (-dz / dist) * e.strafeDir * step * 0.4));
          e.z = Math.max(-2.55, Math.min(2.95, e.z + (dz / dist) * step + ( dx / dist) * e.strafeDir * step * 0.4));
          e.walkPhase += dt * 9.5;
          Models3D.animateCharacter(m, dt, now, { walking: true, walkPhase: e.walkPhase });
          m.armL.shoulder.rotation.x = -0.95; m.armR.shoulder.rotation.x = -0.95;
          m.armL.elbow.rotation.x = -1.35; m.armR.elbow.rotation.x = -1.35;
        } else {
          if (Math.random() < 0.25) { e.aiState = 'guard'; e.aiTimer = 0.85; }
          else { e.aiState = 'windup'; e.attackType = Math.random() < 0.5 ? 'rightHook' : 'overhead'; e.aiTimer = e.attackType === 'overhead' ? 0.78 : 0.65; if (typeof SFX !== 'undefined') SFX.bugAlert(); }
        }
      } else if (e.aiState === 'guard') { e.aiTimer -= dt; m.armL.shoulder.rotation.x = -1.55; m.armR.shoulder.rotation.x = -1.55; if (e.aiTimer <= 0) e.aiState = 'chase'; }
      else if (e.aiState === 'windup') {
        anyWindup = true; e.aiTimer -= dt; m.armL.shoulder.rotation.x = -2.3; m.armR.shoulder.rotation.x = -2.3;
        if (e.aiTimer <= 0) {
          m.armL.shoulder.rotation.x = -1.2; m.armR.shoulder.rotation.x = -1.2;
          if (dist < 2.2) {
            const hitDmg = e.attackType === 'overhead' ? Math.ceil(e.dmg * 1.2) : e.dmg;
            if (now < fight.blockUntil) { fight.olegHp -= Math.ceil(hitDmg * 0.2); e.aiState = 'stun'; e.aiTimer = 1.25; spawnDmgNumber('🛡️ БЛОК!', '#38bdf8', e.x, 2.0, e.z); if (typeof SFX !== 'undefined') SFX.block(); }
            else { fight.olegHp -= hitDmg; e.aiState = 'recover'; e.aiTimer = 0.8; const df = document.getElementById('damage-flash'); if (df) { df.classList.add('show'); setTimeout(() => df.classList.remove('show'), 180); } shakeTimer = 0.22; if (typeof SFX !== 'undefined') SFX.hurt(); }
            updateFightUI(); if (fight.olegHp <= 0) { finishFightNow(false); return; }
          } else { e.aiState = 'recover'; e.aiTimer = 0.6; }
        }
      } else if (e.aiState === 'recover') { e.aiTimer -= dt; if (e.aiTimer <= 0) e.aiState = 'chase'; }
      else if (e.aiState === 'stun') { e.aiTimer -= dt; m.head.rotation.z = Math.sin(now * 0.02) * 0.25; if (e.aiTimer <= 0) { m.head.rotation.z = 0; e.aiState = 'chase'; } }
      m.group.position.set(e.x, 0, e.z);
    }
    document.getElementById('fight-warn').classList.toggle('hidden', !anyWindup);
    if (punchAnim > 0) punchAnim = Math.max(0, punchAnim - dt * 5.2);
    const thrust = Math.sin(punchAnim * Math.PI);
    if (now < fight.blockUntil) { leftFist.position.set(-0.14, -0.14, -0.35); rightFist.position.set(0.14, -0.14, -0.35); }
    else {
      const lT = (punchHand === -1 || punchHand === 2) ? thrust * 0.28 : 0;
      const rT = (punchHand === 1 || punchHand === 2) ? thrust * 0.30 : 0;
      leftFist.position.set(-0.27 + lT * 0.35, -0.23 + lT * 0.15, -0.44 - lT);
      rightFist.position.set(0.27 - rT * 0.35, -0.23 + rT * 0.15, -0.44 - rT);
    }
    updateFightUI();
  }

  // ==================== ОСВЕЩЕНИЕ, УПРАВЛЕНИЕ, СТАНЦИИ ====================

  function updateLighting(hour) {
    currentHour = hour;
    if (!initialized) return;
    if (clockHourHand && clockMinHand && typeof state !== 'undefined') {
      clockHourHand.rotation.z = -((hour % 12) / 12) * Math.PI * 2;
      clockMinHand.rotation.z = -(state.minute / 60) * Math.PI * 2;
    }
    const isDay = hour >= 7 && hour < 17, isSunset = hour >= 17 && hour < 21;
    const isStormy = weatherType === 'rain' || weatherType === 'storm';
    let skyHex = isDay ? (isStormy ? 0x334155 : 0x38bdf8) : (isSunset ? 0xc2410c : 0x060b18);
    if (weatherType === 'snow' && isDay) skyHex = 0x94a3b8;

    scene.background.setHex(skyHex);
    if (skyMat) skyMat.color.setHex(skyHex);
    if (sunMesh) { sunMesh.visible = !isStormy && weatherType !== 'snow'; sunMesh.position.y = isDay ? 12 : 4.5; }
    if (starsGroup) starsGroup.visible = !isDay && !isSunset && !isStormy;

    if (sunLight && ceilingLight) {
      if (locationMode === 'yard' || locationMode === 'balcony') { sunLight.intensity = isDay ? (isStormy ? 0.55 : 1.18) : 0.45; ceilingLight.intensity = 0.25; }
      else if (locationMode === 'office' || locationMode === 'store' || locationMode === 'garage') { sunLight.intensity = 0.55; ceilingLight.intensity = 1.25; }
      else { sunLight.intensity = isDay ? (isStormy ? 0.35 : 0.88) : (isSunset ? 0.6 : 0.25); ceilingLight.intensity = lightOn ? (isDay ? 0.85 : 1.05) : 0.04; }
    }
    if (pcGlowLight) pcGlowLight.intensity = (locationMode === 'apt') ? (lightOn ? 0.45 : 1.25) : 0;

    if (typeof GraphicsFX !== 'undefined') {
      try { GraphicsFX.updateAtmosphere(scene, sunLight, hour, currentAptLevel, locationMode, weatherType); } catch (e) {}
    }
  }

  function toggleRoomLight() { lightOn = !lightOn; if (lightSwitchLever) lightSwitchLever.rotation.x = lightOn ? 0.25 : -0.25; updateLighting(currentHour); return lightOn; }
  function toggleWindow() { windowOpen = !windowOpen; return windowOpen; }

  function setCameraMode(mode) {
    cameraMode = mode; joy.id = null; joy.dx = 0; joy.dy = 0;
    const knob = document.getElementById('joy-knob'); if (knob) knob.style.transform = 'translate(0px, 0px)';
    const showHud = mode === 'walk';
    document.getElementById('hud-top').classList.toggle('hidden', !showHud);
    document.getElementById('hud-hint').classList.toggle('hidden', !showHud);
    document.getElementById('crosshair').classList.toggle('hidden', !showHud);
    document.getElementById('joy-zone').classList.toggle('hidden', !showHud);
    document.getElementById('open-phone-btn').classList.toggle('hidden', !showHud || !!fight);
    if (!showHud) {
      ['interact-btn', 'drink-coffee-btn', 'eat-food-btn', 'station-quick-btn', 'door-alt-btn'].forEach(id => { const el = document.getElementById(id); if (el) el.classList.add('hidden'); });
    } else {
      activeStation = null; const bezel = document.getElementById('pc-monitor-bezel'); if (bezel) bezel.style.opacity = '0';
    }
    if (pocketPhoneGroup) pocketPhoneGroup.visible = mode === 'phone';
    if (heldPhoneGroup) heldPhoneGroup.visible = mode === 'walk' && !!heldPhoneId && !fight;
  }

  function bindControls() {
    const joyZone = document.getElementById('joy-zone'), joyKnob = document.getElementById('joy-knob'), canvas = document.getElementById('room-canvas');
    function updateJoy(cx, cy) {
      let dx = cx - joy.cx, dy = cy - joy.cy, d = Math.hypot(dx, dy);
      if (d > joy.maxR) { dx = (dx / d) * joy.maxR; dy = (dy / d) * joy.maxR; }
      joy.dx = dx / joy.maxR; joy.dy = dy / joy.maxR; joyKnob.style.transform = `translate(${dx}px, ${dy}px)`;
    }
    joyZone.addEventListener('touchstart', e => {
      e.preventDefault(); if (joy.id !== null || cameraMode !== 'walk') return;
      const t = e.changedTouches[0], r = joyZone.getBoundingClientRect();
      joy.id = t.identifier; joy.cx = r.left + r.width / 2; joy.cy = r.top + r.height / 2; updateJoy(t.clientX, t.clientY);
    }, { passive: false });
    joyZone.addEventListener('touchmove', e => { e.preventDefault(); for (const t of e.changedTouches) if (t.identifier === joy.id) updateJoy(t.clientX, t.clientY); }, { passive: false });
    const resetJoy = e => { for (const t of e.changedTouches) if (t.identifier === joy.id) { joy.id = null; joy.dx = 0; joy.dy = 0; joyKnob.style.transform = 'translate(0px, 0px)'; } };
    joyZone.addEventListener('touchend', resetJoy); joyZone.addEventListener('touchcancel', resetJoy);

    canvas.addEventListener('touchstart', e => { if (look.id !== null || cameraMode !== 'walk') return; const t = e.changedTouches[0]; look.id = t.identifier; look.lastX = t.clientX; look.lastY = t.clientY; }, { passive: true });
    canvas.addEventListener('touchmove', e => {
      if (cameraMode !== 'walk') return;
      for (const t of e.changedTouches) if (t.identifier === look.id) {
        player.yaw -= (t.clientX - look.lastX) * 0.0055;
        player.pitch = Math.max(-1.05, Math.min(1.05, player.pitch - (t.clientY - look.lastY) * 0.0045));
        look.lastX = t.clientX; look.lastY = t.clientY;
      }
    }, { passive: true });
    const endLook = e => { for (const t of e.changedTouches) if (t.identifier === look.id) look.id = null; };
    canvas.addEventListener('touchend', endLook); canvas.addEventListener('touchcancel', endLook);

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
    if (locationMode === 'balcony') return nx < -0.45 || nx > 3.45 || nz < -5.15 || nz > -3.85;
    if (locationMode === 'yard')   { if (nx < -11.5 || nx > 11.5 || nz < -6.5 || nz > 3.6) return true; return yardColliders.some(c => nx > c.x1 && nx < c.x2 && nz > c.z1 && nz < c.z2); }
    if (locationMode === 'office') { if (nx < -4.6 || nx > 4.6 || nz < -4.1 || nz > 4.1) return true; return officeColliders.some(c => nx > c.x1 && nx < c.x2 && nz > c.z1 && nz < c.z2); }
    if (locationMode === 'garage') { if (nx < -4.3 || nx > 4.3 || nz < -3.8 || nz > 3.8) return true; return garageColliders.some(c => nx > c.x1 && nx < c.x2 && nz > c.z1 && nz < c.z2); }
    if (locationMode === 'store')  { if (nx < -4.3 || nx > 4.3 || nz < -3.8 || nz > 3.8) return true; return storeColliders.some(c => nx > c.x1 && nx < c.x2 && nz > c.z1 && nz < c.z2); }
    if (nx < -3.1 || nx > 3.1 || nz < -3.1 || nz > 3.1) return true;
    return aptColliders.some(c => nx > c.x1 && nx < c.x2 && nz > c.z1 && nz < c.z2);
  }

  function checkStations() {
    if (fight || cameraMode !== 'walk') return;
    let list = [];
    if (locationMode === 'apt') {
      list = [
        { id: 'pc',          x: -0.9,  z: -2.25, r: 1.95, label: '💻 Сесть за ПК' },
        { id: 'repair',      x: -2.4,  z: -2.2,  r: 1.55, label: '🛠️ Мастерская пайки телефонов' },
        { id: 'shelf',       x: 2.7,   z: -0.2,  r: 2.2,  label: '📱 Витрина с телефонами' },
        { id: 'fridge',      x: 2.35,  z: 2.65,  r: 1.75, label: '🧊 Холодильник (Взять еду)' },
        { id: 'sofa',        x: -2.15, z: 0.65,  r: 1.75, label: '🛋️ Поспать на диване (+Энергия)' },
        { id: 'window',      x: 1.7,   z: -2.95, r: 1.75, label: '🌅 Выйти на 3D-балкон' },
        { id: 'lightswitch', x: -0.55, z: 3.15,  r: 1.2,  label: lightOn ? '💡 Выключить свет (RGB)' : '💡 Включить свет' },
        { id: 'mirror',      x: 1.45,  z: 3.0,   r: 1.35, label: '🪞 Зеркало (Гардероб Олега)' },
        { id: 'door',        x: 0.4,   z: 3.1,   r: 1.45, label: '🚪 Выйти во двор' }
      ];
      if (currentDecor.tv) list.push({ id: 'tv', x: -1.35, z: 2.8, r: 1.55, label: '🎮 Играть в Smart TV (OlegStation 5)' });
      if (catData) list.push({ id: 'cat', x: catData.x, z: catData.z, r: 1.55, label: '🐱 Погладить кота Барсика (-12% 🧠)' });
      if (guestData) list.push({ id: 'guest', x: guestData.x, z: guestData.z, r: 1.75, label: `🗣️ Поговорить: ${guestData.cfg.name}` });
    } else if (locationMode === 'balcony') {
      list = [{ id: 'balcony_in', x: 1.5, z: -4.1, r: 2.2, label: '🏠 Вернуться в комнату' }, { id: 'balcony_air', x: 2.6, z: -4.7, r: 1.8, label: '🌬️ Подышать свежим воздухом (-10% 🧠)' }];
    } else if (locationMode === 'yard') {
      list = [
        { id: 'yard_home', x: 0, z: 3.3, r: 2.2, label: '🏠 Вернуться в квартиру' },
        { id: 'yard_kiosk', x: -4.8, z: -1.3, r: 2.4, label: '🌯 Купить шаурму у Ашота (450 ₽)' },
        { id: 'yard_babushki', x: -5.4, z: 1.4, r: 2.2, label: '👵 Поздороваться с бабушками' },
        { id: 'yard_car', x: 3.8, z: -1.3, r: 2.6, label: currentCarCfg ? `🚗 ${currentCarCfg.name} (Поехать...)` : '🚗 Купить машину в ОлегАвто' }
      ];
      if (yardDog) list.push({ id: 'yard_dog', x: yardDog.x, z: yardDog.z, r: 1.8, label: '🐶 Погладить дворовую собаку (-10% 🧠)' });
    } else if (locationMode === 'office') {
      list = [{ id: 'office_exit', x: 0, z: 3.9, r: 2.2, label: '🏠 Вернуться домой' }, { id: 'office_desk', x: 0, z: -2.0, r: 3.0, label: '💼 Управление IT-компанией' }];
    } else if (locationMode === 'garage') {
      list = [{ id: 'garage_exit', x: 0, z: 3.6, r: 2.2, label: '🏠 Вернуться домой' }, { id: 'garage_tune', x: 0, z: 1.6, r: 2.2, label: '🔧 Тюнинг машины' }, { id: 'garage_dad', x: -2.4, z: -1.0, r: 2.2, label: '🛠️ Помочь Бате (+Премия)' }];
    } else if (locationMode === 'store') {
      list = [{ id: 'store_exit', x: 0, z: 3.6, r: 2.2, label: '🏠 Вернуться домой' }, { id: 'store_counter', x: 0, z: -1.5, r: 2.8, label: '🏪 Касса OlegStore' }];
    }

    let best = null, bestDist = 999;
    for (const s of list) { const d = Math.hypot(player.x - s.x, player.z - s.z); if (d < s.r && d < bestDist) { best = s; bestDist = d; } }
    const bestId = best ? best.id : null;
    if (bestId !== activeStation) {
      activeStation = bestId;
      const btn = document.getElementById('interact-btn'), cofBtn = document.getElementById('drink-coffee-btn');
      const eatBtn = document.getElementById('eat-food-btn'), stBtn = document.getElementById('station-quick-btn');
      const altBtn = document.getElementById('door-alt-btn'), cross = document.getElementById('crosshair');
      if (best) {
        let lbl = best.label;
        if (best.id === 'shelf' && typeof state !== 'undefined') lbl = `📱 Витрина (${state.ownedPhones.length}/${PHONES_CATALOG.length})`;
        else if (best.id === 'door' && typeof state !== 'undefined') lbl = (getTotalDebt() > 0 && state.lastRaidDay < state.day) ? '🚪 Открыть дверь коллекторам (Бой!)' : '🚪 Выйти во двор';
        btn.textContent = lbl; btn.classList.remove('hidden');
        cofBtn.classList.toggle('hidden', best.id !== 'pc');
        stBtn.classList.toggle('hidden', best.id !== 'pc');
        const hasFood = typeof state !== 'undefined' && !!state.deskFood;
        eatBtn.classList.toggle('hidden', !(hasFood && (best.id === 'sofa' || best.id === 'pc')));
        if (hasFood) eatBtn.textContent = `${state.deskFood.icon} Съесть ${state.deskFood.name}`;
        if (best.id === 'door') { altBtn.textContent = '🗺️ Быстрый проезд'; altBtn.classList.remove('hidden'); }
        else if (best.id === 'window') { altBtn.textContent = windowOpen ? '🪟 Закрыть створку' : '🪟 Открыть створку'; altBtn.classList.remove('hidden'); }
        else altBtn.classList.add('hidden');
        cross.classList.add('active');
      } else {
        btn.classList.add('hidden'); cofBtn.classList.add('hidden'); eatBtn.classList.add('hidden');
        stBtn.classList.add('hidden'); altBtn.classList.add('hidden'); cross.classList.remove('active');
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

    if (typeof GraphicsFX !== 'undefined') GraphicsFX.animate(now);
    if (typeof AssetsLoader !== 'undefined') AssetsLoader.update(dt);

    for (const f of pcFans) f.rotation.z -= dt * 7.5;
    if (stationRingMesh) stationRingMesh.scale.setScalar(1 + Math.sin(now * 0.005) * 0.05);
    for (const sp of steamParticles) {
      sp.phase += dt * 1.4; const c = sp.phase % 1;
      sp.mesh.position.y = 0.06 + c * 0.16; sp.mesh.position.x = Math.sin(sp.phase * 4) * 0.015;
      sp.mesh.scale.setScalar(0.6 + c * 1.2); sp.mesh.material.opacity = (1 - c) * 0.35;
    }
    if (coffeeSipAnim > 0 && coffeeMugGroup) {
      coffeeSipAnim = Math.max(0, coffeeSipAnim - dt * 1.6);
      const lift = Math.sin(coffeeSipAnim * Math.PI);
      coffeeMugGroup.position.y = 0.84 + lift * 0.22; coffeeMugGroup.rotation.z = -lift * 0.45;
    }
    if (windowCasementPivot) {
      windowOpenProgress += ((windowOpen ? 1 : 0) - windowOpenProgress) * Math.min(1, dt * 6);
      windowCasementPivot.rotation.y = windowOpenProgress * 1.15;
    }
    for (const f of aquariumFish) { f.phase += dt * f.speed; f.mesh.position.z = Math.sin(f.phase) * 0.22; f.mesh.position.x = Math.cos(f.phase * 0.7) * 0.1; }

    if (catData && locationMode === 'apt') {
      catData.phase += dt * 5; catData.tailPivot.rotation.z = Math.sin(catData.phase) * 0.45;
      const cdx = catData.tx - catData.x, cdz = catData.tz - catData.z, cdist = Math.hypot(cdx, cdz);
      if (cdist > 0.12) {
        catData.x += (cdx / cdist) * 0.75 * dt; catData.z += (cdz / cdist) * 0.75 * dt;
        catData.group.position.set(catData.x, 0, catData.z); catData.group.rotation.y = Math.atan2(cdx, cdz);
        catData.legs.forEach((l, idx) => { l.rotation.x = Math.sin(catData.phase * 2 + idx * Math.PI) * 0.45; });
      } else {
        catData.waitTimer -= dt; catData.legs.forEach(l => { l.rotation.x = 0; });
        if (catData.waitTimer <= 0) { catData.tx = -0.8 + Math.random() * 2.5; catData.tz = -1.2 + Math.random() * 3.0; catData.waitTimer = 3 + Math.random() * 4; }
      }
    }

    if (guestData && locationMode === 'apt') {
      guestData.ch.group.rotation.y = Math.atan2(player.x - guestData.x, player.z - guestData.z);
      if (!guestData.ch.isGLB) Models3D.animateCharacter(guestData.ch, dt, now, { wave: true });
    }

    if (locationMode === 'yard') {
      for (const b of yardBabushkas) Models3D.animateCharacter(b, dt, now, { seatedChat: true });
      for (const n of yardNpcs) {
        n.x += n.dir * n.speed * dt; if (n.x > n.maxX) n.dir = -1; if (n.x < n.minX) n.dir = 1;
        n.phase += dt * 7.2; n.ch.group.position.set(n.x, 0, n.z); n.ch.group.rotation.y = n.dir > 0 ? Math.PI / 2 : -Math.PI / 2;
        Models3D.animateCharacter(n.ch, dt, now, { walking: true, walkPhase: n.phase });
      }
      if (yardDog) {
        yardDog.phase += dt * 9; yardDog.tailPivot.rotation.z = Math.sin(yardDog.phase) * 0.55;
        const ddx = yardDog.tx - yardDog.x, ddz = yardDog.tz - yardDog.z, dd = Math.hypot(ddx, ddz);
        if (dd > 0.15) {
          yardDog.x += (ddx / dd) * 1.15 * dt; yardDog.z += (ddz / dd) * 1.15 * dt;
          yardDog.group.position.set(yardDog.x, 0, yardDog.z); yardDog.group.rotation.y = Math.atan2(ddx, ddz);
          yardDog.legs.forEach((l, idx) => { l.rotation.x = Math.sin(yardDog.phase + idx * Math.PI) * 0.5; });
        } else { yardDog.tx = -2.5 + Math.random() * 5.0; yardDog.tz = -1.2 + Math.random() * 3.2; }
      }
      for (const tc of yardTrafficCars) {
        tc.mesh.position.x += tc.dir * tc.speed * dt;
        if (tc.dir === 1 && tc.mesh.position.x > 24) tc.mesh.position.x = -24;
        if (tc.dir === -1 && tc.mesh.position.x < -24) tc.mesh.position.x = 24;
      }
    }

    if (locationMode === 'office') {
      for (const jr of officeJuniors) {
        jr.phase += dt * 9; Models3D.animateCharacter(jr.ch, dt, now, {});
        jr.ch.armL.elbow.rotation.x = -0.85 + Math.sin(jr.phase) * 0.12;
        jr.ch.armR.elbow.rotation.x = -0.85 - Math.sin(jr.phase) * 0.12;
      }
    }

    if (locationMode === 'store') {
      for (const sh of storeShoppers) {
        const sdx = sh.tx - sh.x, sdz = sh.tz - sh.z, sd = Math.hypot(sdx, sdz);
        if (sd > 0.15) {
          sh.phase += dt * 7; sh.x += (sdx / sd) * 0.9 * dt; sh.z += (sdz / sd) * 0.9 * dt;
          sh.ch.group.position.set(sh.x, 0, sh.z); sh.ch.group.rotation.y = Math.atan2(sdx, sdz);
          Models3D.animateCharacter(sh.ch, dt, now, { walking: true, walkPhase: sh.phase });
        } else {
          sh.wait -= dt; Models3D.animateCharacter(sh.ch, dt, now, { idle: true });
          if (sh.wait <= 0) { sh.tx = -2.6 + Math.random() * 5.2; sh.tz = -1.2 + Math.random() * 3.2; sh.wait = 2 + Math.random() * 3; }
        }
      }
    }
    if (garageDad && locationMode === 'garage') Models3D.animateCharacter(garageDad, dt, now, { wave: true });

    for (const tc of trafficCars) {
      tc.mesh.position.x += tc.dir * tc.speed * dt;
      if (tc.dir === 1 && tc.mesh.position.x > 22) tc.mesh.position.x = -20;
      if (tc.dir === -1 && tc.mesh.position.x < -20) tc.mesh.position.x = 22;
    }
    const blinkOn = Math.sin(now * 0.005) > 0;
    for (const b of beaconLights) b.visible = blinkOn;

    for (const wp of weatherParticles) {
      wp.mesh.position.y -= wp.speed * dt; wp.mesh.position.x += wp.drift * dt;
      if (wp.mesh.position.y < -1) { wp.mesh.position.y = 10 + Math.random() * 2; wp.mesh.position.x = -14 + Math.random() * 28; }
    }
    if (weatherType === 'storm') {
      lightningTimer -= dt;
      if (lightningTimer <= 0) {
        lightningTimer = 7 + Math.random() * 8;
        const lf = document.getElementById('lightning-flash');
        if (lf) { lf.classList.add('show'); setTimeout(() => lf.classList.remove('show'), 110); }
        if (typeof playTone === 'function') playTone(75, 0.45, 'sawtooth', 0.12);
      }
    }

    let pcDistToTarget = 0;
    if (cameraMode === 'walk') {
      const fwd = -joy.dy, strafe = joy.dx, speed = fight ? 2.9 : (locationMode === 'yard' ? 3.5 : 2.65);
      if (Math.abs(fwd) > 0.05 || Math.abs(strafe) > 0.05) {
        const vx = (-Math.sin(player.yaw) * fwd + Math.cos(player.yaw) * strafe) * speed * dt;
        const vz = (-Math.cos(player.yaw) * fwd - Math.sin(player.yaw) * strafe) * speed * dt;
        if (!isBlocked(player.x + vx, player.z)) player.x += vx;
        if (!isBlocked(player.x, player.z + vz)) player.z += vz;
        player.bob += dt * 9;
      }
      const k = Math.min(1, dt * 10);
      camCurrent.x += (player.x - camCurrent.x) * k;
      camCurrent.y += ((player.y + Math.sin(player.bob) * 0.022) - camCurrent.y) * k;
      camCurrent.z += (player.z - camCurrent.z) * k;
      camCurrent.yaw = lerpAngle(camCurrent.yaw, player.yaw, k);
      camCurrent.pitch += (player.pitch - camCurrent.pitch) * k;
    } else if (cameraMode === 'pc') {
      const tgt = getPcCameraTarget(), k = Math.min(1, dt * 8.5);
      camCurrent.x += (tgt.x - camCurrent.x) * k;
      camCurrent.y += (tgt.y + Math.sin(now * 0.0014) * 0.006 - camCurrent.y) * k;
      camCurrent.z += (tgt.z - camCurrent.z) * k;
      camCurrent.yaw = lerpAngle(camCurrent.yaw, tgt.yaw, k);
      camCurrent.pitch += (tgt.pitch - camCurrent.pitch) * k;
      pcDistToTarget = Math.hypot(tgt.x - camCurrent.x, tgt.y - camCurrent.y, tgt.z - camCurrent.z);
    } else if (cameraMode === 'phone') {
      const k = Math.min(1, dt * 8);
      camCurrent.x += (player.x - camCurrent.x) * k;
      camCurrent.y += (player.y + Math.sin(now * 0.0015) * 0.012 - camCurrent.y) * k;
      camCurrent.z += (player.z - camCurrent.z) * k;
      camCurrent.yaw = lerpAngle(camCurrent.yaw, player.yaw, k);
      camCurrent.pitch += (-0.18 - camCurrent.pitch) * k;
    }

    pocketPhoneProgress += ((cameraMode === 'phone' ? 1 : 0) - pocketPhoneProgress) * Math.min(1, dt * 10);
    if (pocketPhoneGroup) {
      pocketPhoneGroup.position.y = -0.52 + pocketPhoneProgress * 0.49;
      pocketPhoneGroup.rotation.x = (1 - pocketPhoneProgress) * 0.6;
      pocketPhoneGroup.visible = pocketPhoneProgress > 0.05;
    }
    if (heldPhoneGroup && heldPhoneGroup.visible) heldPhoneGroup.position.y = -0.18 + Math.sin(now * 0.003) * 0.008;
    if (fight) updateFightAI(dt, now);

    let sx = 0, sy = 0;
    if (shakeTimer > 0) { shakeTimer -= dt; sx = (Math.random() - 0.5) * 0.06; sy = (Math.random() - 0.5) * 0.06; }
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
    scene = new THREE.Scene(); scene.background = new THREE.Color(0x38bdf8);

    camera = new THREE.PerspectiveCamera(68, window.innerWidth / window.innerHeight, 0.05, 85);
    camera.rotation.order = 'YXZ'; scene.add(camera);

    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.12;
    renderer.outputEncoding = THREE.sRGBEncoding;

    const env = World3D.createEnvMap(renderer); if (env) scene.environment = env;

    try {
      if (typeof GraphicsFX !== 'undefined') skyMesh = GraphicsFX.createSkyDome(scene);
      else throw new Error('no fx');
    } catch (e) {
      skyMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, side: THREE.BackSide });
      skyMesh = new THREE.Mesh(new THREE.SphereGeometry(56, 16, 12), skyMat);
      scene.add(skyMesh);
    }

    sunMesh = new THREE.Mesh(new THREE.SphereGeometry(1.5, 14, 12), new THREE.MeshBasicMaterial({ color: 0xfef08a })); sunMesh.position.set(5, 12, -38);
    starsGroup = new THREE.Group();
    const starMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    for (let i = 0; i < 45; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.08, 6, 6), starMat); s.position.set(-24 + (i * 19) % 48, 6 + (i * 7) % 14, -40); starsGroup.add(s); }
    scene.add(sunMesh, starsGroup);

    aptRoot = new THREE.Group();
    aptStructureGroup = new THREE.Group(); exteriorGroup = new THREE.Group(); pcRigGroup = new THREE.Group();
    shelfPhonesGroup = new THREE.Group(); decorGroup = new THREE.Group(); deskFoodGroup = new THREE.Group();
    petGroup = new THREE.Group(); guestGroup = new THREE.Group(); parkedCarAptGroup = new THREE.Group(); flashCableGroup = new THREE.Group();
    aptRoot.add(aptStructureGroup, exteriorGroup, pcRigGroup, shelfPhonesGroup, decorGroup, deskFoodGroup, petGroup, guestGroup, parkedCarAptGroup, flashCableGroup);

    balconyRoot = new THREE.Group(); balconyRoot.visible = false;
    yardRoot    = new THREE.Group(); yardRoot.visible = false;
    officeRoot  = new THREE.Group(); officeRoot.visible = false;
    garageRoot  = new THREE.Group(); garageRoot.visible = false;
    storeRoot   = new THREE.Group(); storeRoot.visible = false;
    weatherGroup = new THREE.Group();
    scene.add(aptRoot, balconyRoot, yardRoot, officeRoot, garageRoot, storeRoot, weatherGroup);

    scene.add(new THREE.HemisphereLight(0xdbeafe, 0x2c1d13, 0.65));
    sunLight = new THREE.DirectionalLight(0xfff7ed, 0.92);
    sunLight.position.set(5, 10, -6); sunLight.castShadow = true;
    sunLight.shadow.mapSize.width = 1024; sunLight.shadow.mapSize.height = 1024;
    sunLight.shadow.camera.near = 1; sunLight.shadow.camera.far = 45;
    sunLight.shadow.camera.left = -16; sunLight.shadow.camera.right = 16;
    sunLight.shadow.camera.top = 16; sunLight.shadow.camera.bottom = -16;

    ceilingLight = new THREE.PointLight(0xfff1d6, 0.95, 14); ceilingLight.position.set(0, 2.75, 0.1);
    pcGlowLight = new THREE.PointLight(0x38bdf8, 0.5, 4.5); pcGlowLight.position.set(-1.0, 1.35, -2.55);
    rgbAccentLight = new THREE.PointLight(0xa855f7, 0, 8); rgbAccentLight.position.set(0, 2.4, 0);
    scene.add(sunLight, ceilingLight, pcGlowLight, rgbAccentLight);

    const shelfLight1 = new THREE.PointLight(0xe0f2fe, 0.95, 5.2); shelfLight1.position.set(2.35, 1.85, -0.7);
    const shelfLight2 = new THREE.PointLight(0xe0f2fe, 0.85, 5.2); shelfLight2.position.set(2.35, 1.05,  0.5);
    aptRoot.add(shelfLight1, shelfLight2);

    buildCameraAttachments();
    World3D.buildBalcony(balconyRoot);

    const yr = World3D.buildYard(yardRoot);
    yardCarGroup = yr.yardCarGroup; yardNpcs = yr.yardNpcs; yardBabushkas = yr.yardBabushkas;
    yardDog = yr.yardDog; yardTrafficCars = yr.yardTrafficCars;
    if (typeof GraphicsFX !== 'undefined') { try { GraphicsFX.buildMoscowAtmosphere(yardRoot); } catch (e) {} }

    const off = World3D.buildOfficeBase(officeRoot); officeJuniorsGroup = off.officeJuniorsGroup;
    const gar = World3D.buildGarage(garageRoot); garageCarGroup = gar.garageCarGroup; garageDad = gar.garageDad;
    const st  = World3D.buildStoreBase(storeRoot); storePhonesGroup = st.storePhonesGroup; storeShoppers = st.storeShoppers;

    bindControls();
    initialized = true;

    window.addEventListener('resize', () => {
      if (!camera || !renderer) return;
      camera.aspect = window.innerWidth / window.innerHeight; camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    });
    requestAnimationFrame(animate);
  }

  return {
    init, syncShelf, syncApartment, syncPcParts, syncDecor, setRgbColor,
    syncCar, syncDeskFood, syncPet, syncOffice, syncStore, syncOutfit,
    setFlashingPhone, spawnGuest, clearGuest, setLocation, getLocation() { return locationMode; },
    setWeather, toggleRoomLight, isLightOn() { return lightOn; },
    toggleWindow, isWindowOpen() { return windowOpen; },
    holdPhoneInHand, getHeldPhoneId() { return heldPhoneId; },
    updateLighting, setCameraMode, playCoffeeSip() { coffeeSipAnim = 1.0; },
    startFight, playerPunch, playerHeavy, playerBlock,
    isFightActive() { return !!fight; },
    cancelFight() {
      if (fight) {
        fight.enemies.forEach(e => { if (e.model && e.model.group) aptRoot.remove(e.model.group); });
        fight = null; if (fistsGroup) fistsGroup.visible = false;
        document.getElementById('fight-hud').classList.add('hidden');
        document.getElementById('fight-wave-badge').classList.add('hidden');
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
