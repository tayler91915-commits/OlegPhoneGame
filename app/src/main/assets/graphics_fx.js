// ==================== ГРАФИЧЕСКИЙ ДВИЖОК: НЕБО, ТЕНИ, АТМОСФЕРА РЕГИОНОВ И МОСКВЫ ====================

const GraphicsFX = (() => {
  let skyMesh = null;
  let skyUniforms = null;
  let cityFXGroup = null;
  let searchlights = [];
  let billboards = [];

  // Палитры неба и тумана: от уютных регионов к неоновой Москве
  const PALETTES = {
    regional: {
      day:    { top: 0x2563eb, horizon: 0xbae6fd, fog: 0xa5d8ff, fogD: 0.009, sun: 0xfff7ed },
      sunset: { top: 0x3b1d5a, horizon: 0xf97316, fog: 0xfb923c, fogD: 0.013, sun: 0xfdba74 },
      night:  { top: 0x050914, horizon: 0x1e293b, fog: 0x0f172a, fogD: 0.018, sun: 0x93c5fd }
    },
    moscow: {
      day:    { top: 0x1d4ed8, horizon: 0x93c5fd, fog: 0x93c5fd, fogD: 0.007, sun: 0xffffff },
      sunset: { top: 0x4c1d95, horizon: 0xf43f5e, fog: 0xc026d3, fogD: 0.011, sun: 0xfda4af },
      night:  { top: 0x090418, horizon: 0x3b0764, fog: 0x1e1038, fogD: 0.014, sun: 0x38bdf8 }
    }
  };

  function createSkyDome(scene) {
    skyUniforms = {
      topColor:    { value: new THREE.Color(0x2563eb) },
      bottomColor: { value: new THREE.Color(0xbae6fd) },
      offset:      { value: 6.0 },
      exponent:    { value: 0.65 }
    };

    const skyMat = new THREE.ShaderMaterial({
      uniforms: skyUniforms,
      side: THREE.BackSide,
      depthWrite: false,
      vertexShader: `
        varying vec3 vWorldPosition;
        void main() {
          vec4 worldPosition = modelMatrix * vec4(position, 1.0);
          vWorldPosition = worldPosition.xyz;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform vec3 topColor;
        uniform vec3 bottomColor;
        uniform float offset;
        uniform float exponent;
        varying vec3 vWorldPosition;
        void main() {
          float h = normalize(vWorldPosition + vec3(0.0, offset, 0.0)).y;
          gl_FragColor = vec4(mix(bottomColor, topColor, max(pow(max(h, 0.0), exponent), 0.0)), 1.0);
        }
      `
    });

    skyMesh = new THREE.Mesh(new THREE.SphereGeometry(68, 24, 16), skyMat);
    scene.add(skyMesh);
    return skyMesh;
  }

  function makeNeonBillboardTex(line1, line2, bg, accent) {
    const c = document.createElement('canvas');
    c.width = 512; c.height = 192;
    const g = c.getContext('2d');
    const grad = g.createLinearGradient(0, 0, 512, 192);
    grad.addColorStop(0, bg); grad.addColorStop(1, '#020617');
    g.fillStyle = grad; g.fillRect(0, 0, 512, 192);
    g.strokeStyle = accent; g.lineWidth = 8; g.strokeRect(8, 8, 496, 176);
    g.fillStyle = accent; g.font = 'bold 46px sans-serif'; g.textAlign = 'center';
    g.fillText(line1, 256, 86);
    g.fillStyle = '#f8fafc'; g.font = 'bold 28px sans-serif';
    g.fillText(line2, 256, 144);
    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  // Светящиеся билборды и лучи прожекторов «кипящей» Москвы
  function buildMoscowAtmosphere(parent) {
    if (cityFXGroup) parent.remove(cityFXGroup);
    cityFXGroup = new THREE.Group();
    searchlights = [];
    billboards = [];

    const beamGeo = new THREE.ConeGeometry(1.8, 26, 14, 1, true);
    const beamCols = [0x38bdf8, 0xc084fc, 0xf43f5e];
    [[-10, -24], [2, -26], [13, -23]].forEach(([bx, bz], i) => {
      const mat = new THREE.MeshBasicMaterial({
        color: beamCols[i % beamCols.length],
        transparent: true,
        opacity: 0.14,
        side: THREE.DoubleSide,
        depthWrite: false,
        blending: THREE.AdditiveBlending
      });
      const beam = new THREE.Mesh(beamGeo, mat);
      beam.position.set(bx, 13, bz);
      beam.rotation.z = (i - 1) * 0.25;
      cityFXGroup.add(beam);
      searchlights.push({ mesh: beam, baseRot: (i - 1) * 0.25, phase: i * 2.1 });
    });

    const boardData = [
      { x: -11, y: 9.5,  z: -16.5, l1: 'OLEG•TECH',   l2: 'ФЛАГМАНЫ 24/7',    bg: '#1e1b4b', ac: '#38bdf8' },
      { x:  12, y: 11.0, z: -16.0, l1: 'MOSCOW CITY', l2: 'VIBECODE EMPIRE',  bg: '#4a044e', ac: '#f43f5e' }
    ];
    boardData.forEach(bd => {
      const mesh = new THREE.Mesh(
        new THREE.PlaneGeometry(5.2, 2.0),
        new THREE.MeshBasicMaterial({ map: makeNeonBillboardTex(bd.l1, bd.l2, bd.bg, bd.ac) })
      );
      mesh.position.set(bd.x, bd.y, bd.z);
      cityFXGroup.add(mesh);
      billboards.push(mesh);
    });

    parent.add(cityFXGroup);
    return cityFXGroup;
  }

  function updateAtmosphere(scene, sunLight, hour, aptLevel, locationMode, weatherType) {
    if (!scene || !skyUniforms) return;

    const isMoscow = (aptLevel >= 3) || (locationMode === 'office');
    const mode = isMoscow ? 'moscow' : 'regional';
    const isDay = hour >= 7 && hour < 17;
    const isSunset = hour >= 17 && hour < 21;
    const timeKey = isDay ? 'day' : (isSunset ? 'sunset' : 'night');
    const pal = PALETTES[mode][timeKey];

    const isStormy = weatherType === 'rain' || weatherType === 'storm';
    skyUniforms.topColor.value.setHex(isStormy ? 0x1e293b : pal.top);
    skyUniforms.bottomColor.value.setHex(isStormy ? 0x475569 : pal.horizon);

    // Туман только на улице/балконе/за окном (внутри комнат делаем лёгким)
    const outdoor = (locationMode === 'yard' || locationMode === 'balcony');
    const fogDensity = outdoor ? (isStormy ? pal.fogD * 1.45 : pal.fogD) : 0.004;
    if (!scene.fog) scene.fog = new THREE.FogExp2(pal.fog, fogDensity);
    else {
      scene.fog.color.setHex(isStormy ? 0x334155 : pal.fog);
      scene.fog.density = fogDensity;
    }

    // Динамическое движение солнца/луны по дуге (меняет угол теней!)
    if (sunLight) {
      const t = ((hour - 6) / 14) * Math.PI;
      sunLight.position.set(Math.cos(t) * 14, Math.max(4, Math.sin(t) * 14), -8);
      sunLight.color.setHex(pal.sun);
    }

    // Прожекторы и билборды Москвы светятся ярко на высоких уровнях и вечером/ночью
    if (cityFXGroup) {
      cityFXGroup.visible = isMoscow || !isDay;
    }
  }

  function animate(now) {
    for (let i = 0; i < searchlights.length; i++) {
      const sl = searchlights[i];
      sl.mesh.rotation.z = sl.baseRot + Math.sin(now * 0.0008 + sl.phase) * 0.28;
    }
  }

  return { createSkyDome, buildMoscowAtmosphere, updateAtmosphere, animate };
})();
