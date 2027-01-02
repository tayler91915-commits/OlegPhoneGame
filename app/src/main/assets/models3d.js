// ==================== ДЕТАЛИЗИРОВАННЫЕ 3D-МОДЕЛИ: ПЕРСОНАЖИ, ЗДАНИЯ, ПРИРОДА ====================

const Models3D = (() => {
  const texCache = {};

  function makeRoundedShape(w, h, r) {
    const s = new THREE.Shape();
    const x = -w / 2, y = -h / 2, rad = Math.min(r, w / 2, h / 2);
    s.moveTo(x + rad, y);
    s.lineTo(x + w - rad, y); s.quadraticCurveTo(x + w, y, x + w, y + rad);
    s.lineTo(x + w, y + h - rad); s.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
    s.lineTo(x + rad, y + h); s.quadraticCurveTo(x, y + h, x, y + h - rad);
    s.lineTo(x, y + rad); s.quadraticCurveTo(x, y, x + rad, y);
    return s;
  }

  function makeRoundedBox(w, h, d, r, bevel = 0.01) {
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

  // ==================== ПРОРАБОТАННЫЕ 3D-ПЕРСОНАЖИ ====================

  function createCharacter(opts = {}) {
    const o = Object.assign({
      gender: 'm',              // 'm' | 'f'
      hairStyle: 'poluboks',    // 'curls' | 'long_smooth' | 'bald' | 'poluboks' | 'babushka' | 'bob' | 'short'
      hairColor: '#3b2416',
      shirtColor: '#2563eb',
      jacketColor: null,        // если указан — надета куртка/кардиган поверх футболки
      pantsColor: '#1e293b',
      skinColor: '#f1c29b',
      eyeColor: '#2563eb',
      lipColor: null,
      shoeColor: '#111827',
      facialHair: 'none',       // 'none' | 'mustache' | 'stubble' | 'beard'
      glasses: false,
      scarfColor: '#9d174d',    // цвет платка для бабушек
      seated: false,
      scale: 1.0
    }, opts);

    const isFemale = o.gender === 'f';
    const root = new THREE.Group();
    root.scale.setScalar(o.scale);

    const skinMat = new THREE.MeshStandardMaterial({ color: o.skinColor, roughness: 0.52, metalness: 0.02 });
    const hairMat = new THREE.MeshStandardMaterial({
      color: o.hairColor,
      roughness: o.hairStyle === 'long_smooth' ? 0.34 : 0.72,
      metalness: o.hairStyle === 'long_smooth' ? 0.14 : 0.04
    });
    const shirtMat = new THREE.MeshStandardMaterial({ color: o.shirtColor, roughness: 0.75 });
    const outerMat = o.jacketColor ? new THREE.MeshStandardMaterial({ color: o.jacketColor, roughness: 0.58 }) : shirtMat;
    const pantsMat = new THREE.MeshStandardMaterial({ color: o.pantsColor, roughness: 0.82 });
    const shoeMat  = new THREE.MeshStandardMaterial({ color: o.shoeColor, roughness: 0.55 });
    const soleMat  = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.65 });
    const beltMat  = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.5 });
    const buckleMat = new THREE.MeshStandardMaterial({ color: 0xeab308, metalness: 0.85, roughness: 0.25 });

    const lipCol = o.lipColor || (isFemale ? '#c85a6a' : '#b87664');
    const lipMat = new THREE.MeshStandardMaterial({ color: lipCol, roughness: 0.42 });
    const mouthInMat = new THREE.MeshBasicMaterial({ color: 0x450a0a });
    const teethMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc });
    const scleraMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.15 });
    const irisMat = new THREE.MeshStandardMaterial({ color: o.eyeColor, roughness: 0.2 });
    const pupilMat = new THREE.MeshBasicMaterial({ color: 0x05070c });
    const glintMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const blushMat = new THREE.MeshStandardMaterial({ color: 0xfb7185, transparent: true, opacity: isFemale ? 0.22 : 0.08, roughness: 0.9 });

    // ---------- НОГИ (БЕДРО + КОЛЕНО + ГОЛЕНЬ + КРОССОВКИ) ----------
    const hipY = o.seated ? 0.50 : 0.84;
    const legSpread = isFemale ? 0.115 : 0.135;

    function buildLeg(side) {
      const hip = new THREE.Group();
      hip.position.set(side * legSpread, hipY, 0);

      const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(isFemale ? 0.072 : 0.082, 0.27, 8, 12), pantsMat);
      thigh.position.y = -0.19;
      thigh.castShadow = true;

      const knee = new THREE.Group();
      knee.position.y = -0.39;

      const kneeCap = new THREE.Mesh(new THREE.SphereGeometry(isFemale ? 0.068 : 0.076, 10, 8), pantsMat);
      const shin = new THREE.Mesh(new THREE.CapsuleGeometry(isFemale ? 0.058 : 0.066, 0.27, 8, 12), pantsMat);
      shin.position.y = -0.19;
      shin.castShadow = true;

      // Кроссовок / ботинок с подошвой и язычком
      const shoeGroup = new THREE.Group();
      shoeGroup.position.set(0, -0.39, 0.045);
      const shoeBody = new THREE.Mesh(makeRoundedBox(0.115, 0.075, 0.23, 0.032, 0.012), shoeMat);
      const sole = new THREE.Mesh(makeRoundedBox(0.122, 0.022, 0.24, 0.032, 0.004), soleMat);
      sole.position.y = -0.042;
      const toeCap = new THREE.Mesh(new THREE.SphereGeometry(0.052, 10, 8), shoeMat);
      toeCap.scale.set(1.05, 0.65, 1.1);
      toeCap.position.set(0, -0.01, 0.085);
      shoeGroup.add(shoeBody, sole, toeCap);

      knee.add(kneeCap, shin, shoeGroup);
      hip.add(thigh, knee);

      if (o.seated) {
        // Правильная посадка: бёдра вперёд (+Z), голени согнуты вниз (-Y)!
        hip.rotation.x = -Math.PI / 2 + 0.08;
        knee.rotation.x = Math.PI / 2 - 0.12;
      }
      return { hip, knee };
    }

    const legL = buildLeg(-1);
    const legR = buildLeg(1);
    root.add(legL.hip, legR.hip);

    // ---------- ТОРС, ОДЕЖДА И ПЛЕЧИ ----------
    const torso = new THREE.Group();
    torso.position.set(0, hipY + 0.02, 0);

    const pelvis = new THREE.Mesh(makeRoundedBox(isFemale ? 0.34 : 0.38, 0.15, 0.22, 0.06, 0.02), pantsMat);
    pelvis.position.y = 0.02;

    const belt = new THREE.Mesh(makeRoundedBox(isFemale ? 0.345 : 0.39, 0.05, 0.23, 0.04, 0.008), beltMat);
    belt.position.y = 0.095;
    const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.055, 0.02), buckleMat);
    buckle.position.set(0, 0.095, 0.118);

    // Грудная клетка + талия
    const chestW = isFemale ? 0.38 : 0.46;
    const waistW = isFemale ? 0.31 : 0.40;
    const waist = new THREE.Mesh(makeRoundedBox(waistW, 0.22, 0.21, 0.07, 0.02), outerMat);
    waist.position.y = 0.21;
    const chest = new THREE.Mesh(makeRoundedBox(chestW, 0.34, 0.24, 0.08, 0.025), outerMat);
    chest.position.y = 0.42;
    chest.castShadow = true;

    // Если надета куртка — видна внутренняя футболка + воротник
    if (o.jacketColor) {
      const innerShirt = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.44, 0.04), shirtMat);
      innerShirt.position.set(0, 0.36, 0.112);
      torso.add(innerShirt);
    }

    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.098, 0.024, 8, 18), outerMat);
    collar.rotation.x = Math.PI / 2;
    collar.position.y = 0.59;

    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.066, 0.13, 12), skinMat);
    neck.position.y = 0.65;

    torso.add(pelvis, belt, buckle, waist, chest, collar, neck);

    // ---------- ГОЛОВА И ПРОРАБОТАННОЕ ЛИЦО ----------
    const head = new THREE.Group();
    head.position.set(0, 0.80, 0.01);

    // Череп + подбородок/челюсть (анатомическая форма, а не шар)
    const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.148, 20, 18), skinMat);
    cranium.scale.set(0.92, 1.04, 0.96);
    cranium.position.y = 0.02;
    cranium.castShadow = true;

    const jawMesh = new THREE.Mesh(new THREE.SphereGeometry(0.105, 14, 12), skinMat);
    jawMesh.scale.set(0.92, 0.92, 0.95);
    jawMesh.position.set(0, -0.055, 0.032);

    // Уши
    const earL = new THREE.Mesh(new THREE.SphereGeometry(0.028, 10, 8), skinMat);
    earL.scale.set(0.55, 1.1, 0.75); earL.position.set(-0.135, 0.0, 0.0);
    const earR = earL.clone(); earR.position.x = 0.135;

    // 3D-НОС (переносица + округлый кончик)
    const noseBridge = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.018, 0.052, 8), skinMat);
    noseBridge.rotation.x = -0.22;
    noseBridge.position.set(0, -0.004, 0.138);
    const noseTip = new THREE.Mesh(new THREE.SphereGeometry(0.018, 10, 8), skinMat);
    noseTip.position.set(0, -0.024, 0.150);

    // 3D-ГЛАЗА (склера + радужка + зрачок + блик + веко для моргания + ресницы/брови)
    const eyelids = [];
    function buildEye(side) {
      const eg = new THREE.Group();
      eg.position.set(side * 0.048, 0.022, 0.122);

      const sclera = new THREE.Mesh(new THREE.SphereGeometry(0.023, 12, 10), scleraMat);
      sclera.scale.set(1.08, 0.88, 0.65);

      const iris = new THREE.Mesh(new THREE.CircleGeometry(0.0125, 14), irisMat);
      iris.position.set(0, 0, 0.0155);

      const pupil = new THREE.Mesh(new THREE.CircleGeometry(0.0068, 12), pupilMat);
      pupil.position.set(0, 0, 0.0162);

      const glint = new THREE.Mesh(new THREE.CircleGeometry(0.0028, 8), glintMat);
      glint.position.set(0.004, 0.004, 0.0168);

      // Верхнее веко (опускается при моргании)
      const lid = new THREE.Mesh(
        new THREE.SphereGeometry(0.025, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.52),
        skinMat
      );
      lid.scale.set(1.12, 0.94, 0.72);
      lid.rotation.x = -0.45;
      eyelids.push(lid);

      // Тонкая линия ресниц
      const lash = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.005, 0.008), new THREE.MeshBasicMaterial({ color: 0x111827 }));
      lash.position.set(0, 0.017, 0.014);

      eg.add(sclera, iris, pupil, glint, lid, lash);
      return eg;
    }

    const eyeL = buildEye(-1);
    const eyeR = buildEye(1);

    // 3D-БРОВИ
    const browMat = new THREE.MeshStandardMaterial({ color: o.hairColor, roughness: 0.8 });
    const browL = new THREE.Mesh(makeRoundedBox(0.052, 0.012, 0.014, 0.005, 0.002), browMat);
    browL.position.set(-0.049, 0.056, 0.130); browL.rotation.z = isFemale ? 0.08 : -0.05;
    const browR = new THREE.Mesh(makeRoundedBox(0.052, 0.012, 0.014, 0.005, 0.002), browMat);
    browR.position.set( 0.049, 0.056, 0.130); browR.rotation.z = isFemale ? -0.08 : 0.05;

    // Лёгкий румянец на щеках
    const cheekL = new THREE.Mesh(new THREE.CircleGeometry(0.024, 12), blushMat);
    cheekL.position.set(-0.072, -0.026, 0.120); cheekL.rotation.y = -0.45;
    const cheekR = new THREE.Mesh(new THREE.CircleGeometry(0.024, 12), blushMat);
    cheekR.position.set( 0.072, -0.026, 0.120); cheekR.rotation.y =  0.45;

    // 3D-РОТ (верхняя и нижняя губы + лёгкая улыбка + ротовая полость для речи)
    const mouth = new THREE.Group();
    mouth.position.set(0, -0.068, 0.127);

    const upperLip = new THREE.Mesh(new THREE.TorusGeometry(0.026, 0.0065, 8, 14, Math.PI), lipMat);
    upperLip.rotation.z = Math.PI; // дугой вверх/улыбкой
    upperLip.position.set(0, 0.006, 0.002);
    upperLip.scale.set(1.05, 0.45, 0.8);

    const lowerLip = new THREE.Mesh(new THREE.TorusGeometry(0.024, 0.0075, 8, 14, Math.PI), lipMat);
    lowerLip.rotation.z = Math.PI;
    lowerLip.position.set(0, -0.002, 0.001);
    lowerLip.scale.set(0.95, 0.52, 0.85);

    const mouthCavity = new THREE.Mesh(new THREE.PlaneGeometry(0.038, 0.012), mouthInMat);
    mouthCavity.position.set(0, -0.002, -0.001);
    const teeth = new THREE.Mesh(new THREE.PlaneGeometry(0.032, 0.005), teethMat);
    teeth.position.set(0, 0.001, -0.0005);

    mouth.add(upperLip, lowerLip, mouthCavity, teeth);

    head.add(cranium, jawMesh, earL, earR, noseBridge, noseTip, eyeL, eyeR, browL, browR, cheekL, cheekR, mouth);

    // Усы / борода (например у Бати)
    if (o.facialHair === 'mustache' || o.facialHair === 'beard') {
      const mustL = new THREE.Mesh(new THREE.CapsuleGeometry(0.012, 0.028, 6, 8), browMat);
      mustL.rotation.z = Math.PI / 2 - 0.18; mustL.position.set(-0.02, -0.047, 0.138);
      const mustR = new THREE.Mesh(new THREE.CapsuleGeometry(0.012, 0.028, 6, 8), browMat);
      mustR.rotation.z = Math.PI / 2 + 0.18; mustR.position.set( 0.02, -0.047, 0.138);
      head.add(mustL, mustR);
    }
    if (o.facialHair === 'beard') {
      const beard = new THREE.Mesh(new THREE.SphereGeometry(0.116, 14, 10, 0, Math.PI * 2, Math.PI * 0.52, Math.PI * 0.48), browMat);
      beard.position.set(0, -0.048, 0.03);
      head.add(beard);
    }

    // Очки (для бабушек или интеллигентных соседей)
    if (o.glasses) {
      const glMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.85, roughness: 0.25 });
      const lensGlass = new THREE.MeshPhysicalMaterial({ color: 0xbae6fd, transparent: true, opacity: 0.28, clearcoat: 1 });
      const rimL = new THREE.Mesh(new THREE.TorusGeometry(0.032, 0.0038, 8, 18), glMat); rimL.position.set(-0.048, 0.022, 0.146);
      const rimR = rimL.clone(); rimR.position.x = 0.048;
      const gBridge = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.005, 0.005), glMat); gBridge.position.set(0, 0.025, 0.148);
      const glL = new THREE.Mesh(new THREE.CircleGeometry(0.03, 14), lensGlass); glL.position.set(-0.048, 0.022, 0.145);
      const glR = glL.clone(); glR.position.x = 0.048;
      head.add(rimL, rimR, gBridge, glL, glR);
    }

    // ---------- ИНДИВИДУАЛЬНЫЕ 3D-ПРИЧЁСКИ ----------
    const hairGroup = new THREE.Group();

    if (o.hairStyle === 'curls') {
      // МАМА: пышные объёмные кудри по всей голове!
      const baseCap = new THREE.Mesh(new THREE.SphereGeometry(0.155, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.62), hairMat);
      baseCap.position.set(0, 0.025, -0.01);
      hairGroup.add(baseCap);

      const curlCoords = [
        // Макушка и чёлка
        [0, 0.17, 0.04, 0.056], [-0.06, 0.16, 0.07, 0.052], [0.06, 0.16, 0.07, 0.052],
        [-0.11, 0.13, 0.05, 0.052], [0.11, 0.13, 0.05, 0.052],
        // Боковые локоны, обрамляющие лицо
        [-0.145, 0.08, 0.04, 0.054], [0.145, 0.08, 0.04, 0.054],
        [-0.155, 0.01, 0.03, 0.054], [0.155, 0.01, 0.03, 0.054],
        [-0.145, -0.06, 0.02, 0.052], [0.145, -0.06, 0.02, 0.052],
        [-0.125, -0.12, -0.01, 0.048], [0.125, -0.12, -0.01, 0.048],
        // Затылок и пышный объём сзади
        [0, 0.16, -0.06, 0.06], [-0.08, 0.14, -0.09, 0.058], [0.08, 0.14, -0.09, 0.058],
        [0, 0.08, -0.14, 0.062], [-0.10, 0.06, -0.12, 0.058], [0.10, 0.06, -0.12, 0.058],
        [0, -0.01, -0.15, 0.06], [-0.09, -0.02, -0.13, 0.056], [0.09, -0.02, -0.13, 0.056],
        [0, -0.09, -0.13, 0.054], [-0.08, -0.10, -0.11, 0.05], [0.08, -0.10, -0.11, 0.05]
      ];
      curlCoords.forEach(([cx, cy, cz, cr]) => {
        const curl = new THREE.Mesh(new THREE.SphereGeometry(cr, 10, 8), hairMat);
        curl.position.set(cx, cy, cz);
        hairGroup.add(curl);
      });
    } else if (o.hairStyle === 'long_smooth') {
      // ЖЕНА ЛЕНА: длинные гладкие шелковистые волосы ниже плеч!
      const topCrown = new THREE.Mesh(new THREE.SphereGeometry(0.156, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.56), hairMat);
      topCrown.scale.set(0.96, 1.04, 1.0);
      topCrown.position.set(0, 0.03, -0.005);
      hairGroup.add(topCrown);

      // Боковые пряди с пробором
      [-1, 1].forEach(side => {
        const bang = new THREE.Mesh(makeRoundedBox(0.068, 0.22, 0.065, 0.028, 0.01), hairMat);
        bang.position.set(side * 0.125, -0.02, 0.05);
        bang.rotation.z = side * 0.14;
        const sideFlow = new THREE.Mesh(makeRoundedBox(0.075, 0.44, 0.11, 0.032, 0.012), hairMat);
        sideFlow.position.set(side * 0.14, -0.16, -0.025);
        sideFlow.rotation.z = side * 0.06;
        hairGroup.add(bang, sideFlow);
      });

      // Длинное гладкое полотно волос со спины
      const backSheet = new THREE.Mesh(makeRoundedBox(0.28, 0.50, 0.085, 0.04, 0.015), hairMat);
      backSheet.position.set(0, -0.17, -0.115);
      backSheet.rotation.x = 0.08;
      hairGroup.add(backSheet);
    } else if (o.hairStyle === 'bald') {
      // БАТЯ: лысый (гладкий верх головы + аккуратная седая окантовка по бокам и сзади)
      cranium.material = new THREE.MeshStandardMaterial({ color: o.skinColor, roughness: 0.34, metalness: 0.05 });
      const fringeBack = new THREE.Mesh(
        new THREE.TorusGeometry(0.132, 0.026, 8, 18, Math.PI * 1.15),
        hairMat
      );
      fringeBack.rotation.x = Math.PI / 2;
      fringeBack.rotation.z = Math.PI * 0.92;
      fringeBack.position.set(0, 0.01, -0.005);
      hairGroup.add(fringeBack);
    } else if (o.hairStyle === 'poluboks') {
      // ДИМОН: стильный «полубокс» — короткие подбритые виски + объёмный верх и чёлка!
      const fadeMat = new THREE.MeshStandardMaterial({ color: o.hairColor, roughness: 0.9, transparent: true, opacity: 0.58 });
      const fadeSides = new THREE.Mesh(new THREE.SphereGeometry(0.146, 16, 12, 0, Math.PI * 2, Math.PI * 0.28, Math.PI * 0.34), fadeMat);
      fadeSides.scale.set(0.95, 1.04, 0.98);
      fadeSides.position.set(0, 0.02, -0.005);

      const topBlock = new THREE.Mesh(makeRoundedBox(0.21, 0.085, 0.24, 0.04, 0.018), hairMat);
      topBlock.position.set(0, 0.145, 0.005);

      // Стильная приподнятая чёлка спереди
      const quiff = new THREE.Mesh(makeRoundedBox(0.17, 0.055, 0.08, 0.025, 0.01), hairMat);
      quiff.position.set(0.01, 0.155, 0.105);
      quiff.rotation.x = -0.22;

      const backTop = new THREE.Mesh(makeRoundedBox(0.20, 0.11, 0.09, 0.035, 0.012), hairMat);
      backTop.position.set(0, 0.085, -0.105);

      hairGroup.add(fadeSides, topBlock, quiff, backTop);
    } else if (o.hairStyle === 'babushka') {
      // БАБУШКА: платок, повязанный на голове, + седая чёлка
      const scarfMat = new THREE.MeshStandardMaterial({ color: o.scarfColor, roughness: 0.88 });
      const hood = new THREE.Mesh(new THREE.SphereGeometry(0.165, 16, 14, 0, Math.PI * 2, 0, Math.PI * 0.72), scarfMat);
      hood.position.set(0, 0.025, -0.015);
      hood.rotation.x = -0.18;
      const chinWrap = new THREE.Mesh(new THREE.TorusGeometry(0.115, 0.032, 8, 18), scarfMat);
      chinWrap.position.set(0, -0.02, 0.01);
      chinWrap.rotation.x = 0.35;
      const knot = new THREE.Mesh(new THREE.SphereGeometry(0.038, 8, 8), scarfMat);
      knot.position.set(0, -0.115, 0.095);
      const greyPeek = new THREE.Mesh(makeRoundedBox(0.16, 0.038, 0.05, 0.015, 0.005), hairMat);
      greyPeek.position.set(0, 0.105, 0.115);
      hairGroup.add(hood, chinWrap, knot, greyPeek);
    } else if (o.hairStyle === 'bob') {
      // Каре для девушек-покупателей
      const cap = new THREE.Mesh(new THREE.SphereGeometry(0.158, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.58), hairMat);
      cap.position.set(0, 0.028, -0.008);
      const back = new THREE.Mesh(makeRoundedBox(0.27, 0.24, 0.12, 0.04, 0.015), hairMat);
      back.position.set(0, -0.04, -0.085);
      [-1, 1].forEach(s => {
        const side = new THREE.Mesh(makeRoundedBox(0.065, 0.23, 0.10, 0.025, 0.01), hairMat);
        side.position.set(s * 0.135, -0.04, 0.01);
        hairGroup.add(side);
      });
      hairGroup.add(cap, back);
    } else {
      // Короткая повседневная стрижка
      const cap = new THREE.Mesh(new THREE.SphereGeometry(0.155, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.54), hairMat);
      cap.position.set(0, 0.03, -0.008);
      const front = new THREE.Mesh(makeRoundedBox(0.19, 0.05, 0.08, 0.02, 0.008), hairMat);
      front.position.set(0, 0.135, 0.085);
      hairGroup.add(cap, front);
    }

    head.add(hairGroup);
    torso.add(head);

    // ---------- РУКИ (ПЛЕЧО + ЛОКОТЬ + КИСТЬ) ----------
    function buildArm(side) {
      const shoulder = new THREE.Group();
      shoulder.position.set(side * (chestW / 2 + 0.045), 0.52, 0);

      const sJoint = new THREE.Mesh(new THREE.SphereGeometry(0.058, 10, 8), outerMat);
      const upper = new THREE.Mesh(new THREE.CapsuleGeometry(0.05, 0.20, 6, 10), outerMat);
      upper.position.y = -0.14;
      upper.castShadow = true;

      const elbow = new THREE.Group();
      elbow.position.y = -0.27;
      const lower = new THREE.Mesh(new THREE.CapsuleGeometry(0.044, 0.19, 6, 10), outerMat);
      lower.position.y = -0.12;
      const hand = new THREE.Mesh(new THREE.SphereGeometry(0.046, 10, 8), skinMat);
      hand.scale.set(0.85, 1.15, 0.72);
      hand.position.y = -0.26;
      const thumb = new THREE.Mesh(new THREE.CapsuleGeometry(0.012, 0.028, 4, 6), skinMat);
      thumb.position.set(-side * 0.032, -0.25, 0.018);
      thumb.rotation.z = side * 0.5;

      elbow.add(lower, hand, thumb);
      shoulder.add(sJoint, upper, elbow);

      if (o.seated) {
        shoulder.rotation.x = -0.42;
        elbow.rotation.x = -0.78;
      }
      return { shoulder, elbow };
    }

    const armL = buildArm(-1);
    const armR = buildArm(1);
    torso.add(armL.shoulder, armR.shoulder);
    root.add(torso);

    return {
      group: root,
      torso,
      head,
      mouth,
      eyelids,
      armL,
      armR,
      legL,
      legR,
      baseTorsoY: hipY + 0.02,
      blinkTimer: 1.5 + Math.random() * 3,
      breathPhase: Math.random() * 6
    };
  }

  // Живая анимация дыхания, моргания, ходьбы и речи для любого персонажа
  function animateCharacter(ch, dt, now, opts = {}) {
    if (!ch) return;
    ch.breathPhase += dt * 2.8;
    ch.torso.position.y = ch.baseTorsoY + Math.sin(ch.breathPhase) * 0.008;

    // Моргание веками
    ch.blinkTimer -= dt;
    if (ch.blinkTimer <= 0) ch.blinkTimer = 2.6 + Math.random() * 2.8;
    const isBlinking = ch.blinkTimer < 0.12;
    const lidRot = isBlinking ? 0.55 : -0.48;
    for (let i = 0; i < ch.eyelids.length; i++) {
      ch.eyelids[i].rotation.x = lidRot;
    }

    // Движение губ при разговоре
    if (opts.talking && ch.mouth) {
      ch.mouth.scale.y = 0.8 + Math.abs(Math.sin(now * 0.022)) * 1.1;
    } else if (ch.mouth) {
      ch.mouth.scale.y = 1.0;
    }

    // Походка с настоящим сгибанием коленей и локтей
    if (opts.walking) {
      const p = opts.walkPhase || 0;
      const s = Math.sin(p);
      ch.legL.hip.rotation.x = -s * 0.48;
      ch.legR.hip.rotation.x =  s * 0.48;
      ch.legL.knee.rotation.x = Math.max(0,  s * 0.65);
      ch.legR.knee.rotation.x = Math.max(0, -s * 0.65);

      ch.armL.shoulder.rotation.x =  s * 0.42;
      ch.armR.shoulder.rotation.x = -s * 0.42;
      ch.armL.elbow.rotation.x = -0.25 - Math.max(0, -s * 0.35);
      ch.armR.elbow.rotation.x = -0.25 - Math.max(0,  s * 0.35);
    } else if (opts.wave) {
      ch.armR.shoulder.rotation.z = 2.35 + Math.sin(now * 0.006) * 0.25;
      ch.armR.elbow.rotation.z = 0.25;
      ch.head.rotation.z = Math.sin(now * 0.002) * 0.06;
    } else if (opts.seatedChat) {
      ch.head.rotation.y = Math.sin(now * 0.0018 + ch.breathPhase) * 0.28;
      ch.mouth.scale.y = 0.85 + Math.abs(Math.sin(now * 0.012 + ch.breathPhase)) * 0.65;
    } else if (opts.idle) {
      ch.legL.hip.rotation.x = 0; ch.legR.hip.rotation.x = 0;
      ch.legL.knee.rotation.x = 0; ch.legR.knee.rotation.x = 0;
      ch.head.rotation.y = Math.sin(now * 0.0012 + ch.breathPhase) * 0.18;
    }
  }

  // ==================== РЕАЛИСТИЧНАЯ 3D-СОБАКА ====================

  function createDog() {
    const g = new THREE.Group();
    const furMain = new THREE.MeshStandardMaterial({ color: 0xb4652a, roughness: 0.82 });
    const furLight = new THREE.MeshStandardMaterial({ color: 0xf3d4a0, roughness: 0.85 });
    const noseMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.2 });
    const collarMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.5 });
    const tagMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.9, roughness: 0.2 });
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0x090d16 });

    const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.15, 0.42, 8, 12), furMain);
    body.rotation.x = Math.PI / 2;
    body.position.set(0, 0.38, 0);
    body.castShadow = true;

    const chest = new THREE.Mesh(new THREE.SphereGeometry(0.145, 12, 10), furLight);
    chest.position.set(0, 0.39, 0.21);

    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.11, 0.18, 10), furMain);
    neck.rotation.x = 0.45; neck.position.set(0, 0.49, 0.26);

    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.095, 0.018, 8, 16), collarMat);
    collar.rotation.x = Math.PI / 2 + 0.45; collar.position.set(0, 0.49, 0.26);
    const tag = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 8), tagMat);
    tag.position.set(0, 0.42, 0.34);

    // Голова + морда + нос + уши + глаза
    const head = new THREE.Group();
    head.position.set(0, 0.58, 0.34);
    const skull = new THREE.Mesh(new THREE.SphereGeometry(0.12, 14, 12), furMain);
    const snout = new THREE.Mesh(makeRoundedBox(0.095, 0.075, 0.14, 0.03, 0.01), furLight);
    snout.position.set(0, -0.022, 0.12);
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.024, 10, 8), noseMat);
    nose.position.set(0, -0.004, 0.19);
    const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 8), eyeMat); eyeL.position.set(-0.052, 0.032, 0.098);
    const eyeR = eyeL.clone(); eyeR.position.x = 0.052;
    const earL = new THREE.Mesh(makeRoundedBox(0.04, 0.13, 0.075, 0.018, 0.008), furMain);
    earL.position.set(-0.105, -0.01, -0.01); earL.rotation.z = 0.25;
    const earR = earL.clone(); earR.position.x = 0.105; earR.rotation.z = -0.25;
    head.add(skull, snout, nose, eyeL, eyeR, earL, earR);

    // 4 нормальные лапы
    const legs = [];
    [[-0.09, 0.20], [0.09, 0.20], [-0.09, -0.20], [0.09, -0.20]].forEach(([lx, lz]) => {
      const lp = new THREE.Group();
      lp.position.set(lx, 0.32, lz);
      const legMesh = new THREE.Mesh(new THREE.CapsuleGeometry(0.038, 0.22, 6, 8), furMain);
      legMesh.position.y = -0.14;
      const paw = new THREE.Mesh(new THREE.SphereGeometry(0.044, 8, 8), furLight);
      paw.scale.set(1, 0.6, 1.3); paw.position.set(0, -0.28, 0.02);
      lp.add(legMesh, paw);
      g.add(lp);
      legs.push(lp);
    });

    // Хвост
    const tailPivot = new THREE.Group();
    tailPivot.position.set(0, 0.44, -0.28);
    const tail = new THREE.Mesh(new THREE.CapsuleGeometry(0.026, 0.24, 6, 8), furMain);
    tail.position.set(0, 0.11, -0.06); tail.rotation.x = -0.65;
    tailPivot.add(tail);

    g.add(body, chest, neck, collar, tag, head, tailPivot);
    return { group: g, head, tailPivot, legs };
  }

  // ==================== РЕАЛИСТИЧНЫЕ ТЕКСТУРЫ И АРХИТЕКТУРА ЗДАНИЙ ====================

  function getAsphaltTextures() {
    if (texCache.asphalt) return texCache.asphalt;
    const c = document.createElement('canvas'); c.width = 512; c.height = 512;
    const g = c.getContext('2d');
    g.fillStyle = '#2d343e'; g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 9000; i++) {
      const v = 35 + Math.floor(Math.random() * 34);
      g.fillStyle = `rgb(${v},${v + 3},${v + 8})`;
      g.fillRect(Math.random() * 512, Math.random() * 512, 2 + Math.random() * 2, 2 + Math.random() * 2);
    }
    // Лёгкие трещинки и пятна на асфальте
    g.strokeStyle = 'rgba(15,18,24,0.45)'; g.lineWidth = 1.5;
    for (let k = 0; k < 6; k++) {
      g.beginPath();
      let px = Math.random() * 512, py = Math.random() * 512;
      g.moveTo(px, py);
      for (let s = 0; s < 5; s++) { px += (Math.random() - 0.5) * 60; py += (Math.random() - 0.5) * 60; g.lineTo(px, py); }
      g.stroke();
    }
    const map = new THREE.CanvasTexture(c);
    map.wrapS = map.wrapT = THREE.RepeatWrapping; map.repeat.set(6, 6); map.encoding = THREE.sRGBEncoding;
    texCache.asphalt = map;
    return map;
  }

  function getSidewalkTexture() {
    if (texCache.sidewalk) return texCache.sidewalk;
    const c = document.createElement('canvas'); c.width = 256; c.height = 256;
    const g = c.getContext('2d');
    g.fillStyle = '#8b929c'; g.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y += 32) {
      for (let x = 0; x < 256; x += 32) {
        const shade = 128 + ((x * 7 + y * 13) % 24);
        g.fillStyle = `rgb(${shade},${shade + 2},${shade + 5})`;
        g.fillRect(x + 1, y + 1, 30, 30);
      }
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(5, 2); tex.encoding = THREE.sRGBEncoding;
    texCache.sidewalk = tex;
    return tex;
  }

  function getGrassTexture() {
    if (texCache.grass) return texCache.grass;
    const c = document.createElement('canvas'); c.width = 256; c.height = 256;
    const g = c.getContext('2d');
    g.fillStyle = '#2d5a27'; g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 4500; i++) {
      g.fillStyle = i % 3 === 0 ? '#3a7232' : (i % 3 === 1 ? '#234a1f' : '#4a853c');
      g.fillRect(Math.random() * 256, Math.random() * 256, 2, 4);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(4, 4); tex.encoding = THREE.sRGBEncoding;
    texCache.grass = tex;
    return tex;
  }

  function getDetailedFacadeTextures(style) {
    if (texCache['fac_' + style]) return texCache['fac_' + style];
    const c = document.createElement('canvas'); c.width = 512; c.height = 512;
    const b = document.createElement('canvas'); b.width = 512; b.height = 512;
    const g = c.getContext('2d'), bg = b.getContext('2d');

    // Базовый материал стены
    if (style === 'panel_soviet') {
      g.fillStyle = '#a3a59e'; g.fillRect(0, 0, 512, 512);
      bg.fillStyle = '#909090'; bg.fillRect(0, 0, 512, 512);
      // Текстура бетона и швов панелей
      for (let i = 0; i < 4000; i++) {
        g.fillStyle = i % 2 ? 'rgba(0,0,0,0.04)' : 'rgba(255,255,255,0.04)';
        g.fillRect(Math.random() * 512, Math.random() * 512, 3, 3);
      }
      g.strokeStyle = 'rgba(45,48,46,0.55)'; g.lineWidth = 4;
      bg.strokeStyle = '#303030'; bg.lineWidth = 4;
      for (let y = 0; y <= 512; y += 128) { g.beginPath(); g.moveTo(0, y); g.lineTo(512, y); g.stroke(); bg.beginPath(); bg.moveTo(0, y); bg.lineTo(512, y); bg.stroke(); }
      for (let x = 0; x <= 512; x += 128) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 512); g.stroke(); bg.beginPath(); bg.moveTo(x, 0); bg.lineTo(x, 512); bg.stroke(); }
    } else if (style === 'brick') {
      g.fillStyle = '#8b4634'; g.fillRect(0, 0, 512, 512);
      bg.fillStyle = '#888888'; bg.fillRect(0, 0, 512, 512);
      const shades = ['#964d3a', '#7e3e2d', '#a15641', '#733728'];
      for (let r = 0; r < 32; r++) {
        const y = r * 16, off = (r % 2) * 16;
        for (let k = -1; k < 17; k++) {
          g.fillStyle = shades[(r * 3 + k + 16) % shades.length];
          g.fillRect(k * 32 + off + 1, y + 1, 30, 14);
          bg.fillStyle = '#b0b0b0';
          bg.fillRect(k * 32 + off + 1, y + 1, 30, 14);
        }
      }
    } else if (style === 'modern_zhk') {
      g.fillStyle = '#d4d8df'; g.fillRect(0, 0, 512, 512);
      bg.fillStyle = '#909090'; bg.fillRect(0, 0, 512, 512);
      // Вентилируемый фасад плитками + тёмные акценты
      g.fillStyle = '#475569';
      g.fillRect(0, 0, 512, 22); g.fillRect(0, 256, 512, 22);
      g.strokeStyle = 'rgba(30,41,59,0.22)'; g.lineWidth = 2;
      for (let p = 0; p < 512; p += 64) { g.strokeRect(p, 0, 64, 512); g.strokeRect(0, p, 512, 64); }
    } else {
      // Бизнес-башня / Москва-Сити
      const grad = g.createLinearGradient(0, 0, 512, 512);
      grad.addColorStop(0, '#0f2942'); grad.addColorStop(0.5, '#1e3a5f'); grad.addColorStop(1, '#0b1829');
      g.fillStyle = grad; g.fillRect(0, 0, 512, 512);
      bg.fillStyle = '#808080'; bg.fillRect(0, 0, 512, 512);
    }

    // Детализированные окна с рамами, форточками, шторами и отражением неба!
    const cols = 4, rows = 4;
    const cellW = 512 / cols, cellH = 512 / rows;
    for (let r = 0; r < rows; r++) {
      for (let col = 0; col < cols; col++) {
        const wx = col * cellW + 24;
        const wy = r * cellH + 22;
        const ww = cellW - 48;
        const wh = cellH - 44;

        // Тень откоса
        g.fillStyle = 'rgba(15, 23, 42, 0.55)';
        g.fillRect(wx - 4, wy - 4, ww + 8, wh + 8);
        bg.fillStyle = '#282828';
        bg.fillRect(wx, wy, ww, wh);

        // Стекло окна (часть с тёплым светом внутри, часть отражает небо)
        const seed = (r * 7 + col * 13 + (style === 'brick' ? 3 : 0)) % 9;
        const winGrad = g.createLinearGradient(wx, wy, wx, wy + wh);
        if (seed < 3) {
          winGrad.addColorStop(0, '#fef08a'); winGrad.addColorStop(1, '#d97706');
        } else if (seed < 6) {
          winGrad.addColorStop(0, '#334155'); winGrad.addColorStop(0.5, '#1e293b'); winGrad.addColorStop(1, '#0f172a');
        } else {
          winGrad.addColorStop(0, '#64748b'); winGrad.addColorStop(1, '#1e293b');
        }
        g.fillStyle = winGrad;
        g.fillRect(wx, wy, ww, wh);

        // Шторы по бокам некоторых окон
        if (seed % 2 === 0) {
          g.fillStyle = seed < 3 ? 'rgba(180,83,9,0.45)' : 'rgba(226,232,240,0.28)';
          g.fillRect(wx + 2, wy + 2, 14, wh - 4);
          g.fillRect(wx + ww - 16, wy + 2, 14, wh - 4);
        }

        // Диагональный блик на стекле
        g.fillStyle = 'rgba(255,255,255,0.12)';
        g.beginPath(); g.moveTo(wx, wy + wh * 0.6); g.lineTo(wx + ww * 0.55, wy); g.lineTo(wx + ww * 0.75, wy); g.lineTo(wx, wy + wh * 0.8); g.closePath(); g.fill();

        // Белая пластиковая рама + переплёт (створки + форточка)
        g.strokeStyle = style === 'city' ? '#0f172a' : '#e2e8f0';
        g.lineWidth = 4;
        g.strokeRect(wx + 1, wy + 1, ww - 2, wh - 2);
        g.lineWidth = 3;
        g.beginPath();
        g.moveTo(wx + ww * 0.5, wy); g.lineTo(wx + ww * 0.5, wy + wh);
        g.moveTo(wx + ww * 0.5, wy + wh * 0.35); g.lineTo(wx + ww, wy + wh * 0.35);
        g.stroke();

        // Подоконник / отлив
        g.fillStyle = '#cbd5e1';
        g.fillRect(wx - 4, wy + wh, ww + 8, 5);
      }
    }

    const map = new THREE.CanvasTexture(c);
    map.wrapS = map.wrapT = THREE.RepeatWrapping; map.encoding = THREE.sRGBEncoding;
    const bump = new THREE.CanvasTexture(b);
    bump.wrapS = bump.wrapT = THREE.RepeatWrapping;

    texCache['fac_' + style] = { map, bump };
    return texCache['fac_' + style];
  }

  // Проработанное 3D-здание с цоколем, объёмными балконами, кондиционерами, крышей и подъездом!
  function createBuilding(opts = {}) {
    const o = Object.assign({
      w: 16, h: 15, d: 6.5,
      style: 'panel_soviet',   // 'panel_soviet' | 'brick' | 'modern_zhk' | 'city'
      hasPorch: false,
      balconyRows: 3,
      balconyCols: 3,
      frontFace: -1            // -1 = фасад смотрит в -Z (как дом Олега во дворе), +1 = в +Z
    }, opts);

    const g = new THREE.Group();
    const fTex = getDetailedFacadeTextures(o.style);

    const mapFront = fTex.map.clone();
    mapFront.needsUpdate = true;
    mapFront.repeat.set(Math.max(1, Math.round(o.w / 6.5)), Math.max(1, Math.round(o.h / 7.2)));
    const bumpFront = fTex.bump.clone();
    bumpFront.needsUpdate = true;
    bumpFront.repeat.copy(mapFront.repeat);

    const wallMat = new THREE.MeshStandardMaterial({
      map: mapFront,
      bumpMap: bumpFront,
      bumpScale: 0.04,
      roughness: o.style === 'city' ? 0.25 : 0.78,
      metalness: o.style === 'city' ? 0.55 : 0.05
    });

    const sideCol = o.style === 'brick' ? 0x7c3e2e : (o.style === 'modern_zhk' ? 0xbec5cf : (o.style === 'city' ? 0x172d4a : 0x8e918a));
    const sideMat = new THREE.MeshStandardMaterial({ color: sideCol, roughness: 0.85 });
    const concreteMat = new THREE.MeshStandardMaterial({ color: 0x575d66, roughness: 0.9 });
    const metalMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.75, roughness: 0.3 });
    const acMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.45 });

    // 1. Основной массив здания
    const body = new THREE.Mesh(new THREE.BoxGeometry(o.w, o.h, o.d), [sideMat, sideMat, concreteMat, concreteMat, wallMat, wallMat]);
    body.position.y = o.h / 2;
    body.castShadow = true;
    body.receiveShadow = true;
    g.add(body);

    // 2. Гранитный/бетонный цоколь у земли
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(o.w + 0.25, 1.05, o.d + 0.25), concreteMat);
    plinth.position.y = 0.525;
    g.add(plinth);

    // 3. Карниз, парапет крыши и техпостройка + антенны наверху
    const cornice = new THREE.Mesh(new THREE.BoxGeometry(o.w + 0.45, 0.32, o.d + 0.45), concreteMat);
    cornice.position.y = o.h + 0.16;
    const roofHouse = new THREE.Mesh(new THREE.BoxGeometry(o.w * 0.26, 1.6, o.d * 0.42), sideMat);
    roofHouse.position.set(o.w * 0.15, o.h + 0.95, 0);
    const antPole = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.05, 2.8, 6), metalMat);
    antPole.position.set(-o.w * 0.22, o.h + 1.5, 0);
    g.add(cornice, roofHouse, antPole);

    // 4. Реальные 3D-балконы и блоки кондиционеров на фасаде!
    const zFace = o.frontFace * (o.d / 2);
    const glassBalc = new THREE.MeshPhysicalMaterial({ color: 0xbae6fd, transparent: true, opacity: 0.35, roughness: 0.1, clearcoat: 1 });
    const balcCol = o.style === 'brick' ? 0xd6cfc2 : (o.style === 'modern_zhk' ? 0x334155 : 0xcbd5e1);
    const balcMat = new THREE.MeshStandardMaterial({ color: balcCol, roughness: 0.65 });

    const startY = 3.6;
    const stepY = (o.h - 4.5) / Math.max(1, o.balconyRows);
    const spanX = o.w - 3.6;

    for (let r = 0; r < o.balconyRows; r++) {
      const by = startY + r * stepY;
      for (let c = 0; c < o.balconyCols; c++) {
        const bx = o.balconyCols === 1 ? 0 : (-spanX / 2 + (c / (o.balconyCols - 1)) * spanX);
        // Не ставим балкон прямо над козырьком подъезда на 2-м этаже
        if (o.hasPorch && r === 0 && Math.abs(bx) < 1.8) continue;

        const balc = new THREE.Group();
        balc.position.set(bx, by, zFace + o.frontFace * 0.52);

        const slab = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.14, 1.05), concreteMat);
        const frontWall = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.92, 0.10), balcMat);
        frontWall.position.set(0, 0.52, o.frontFace * 0.48);
        const sideL = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.92, 1.0), balcMat); sideL.position.set(-1.1, 0.52, 0);
        const sideR = sideL.clone(); sideR.position.x = 1.1;
        const rail = new THREE.Mesh(new THREE.BoxGeometry(2.36, 0.08, 0.12), metalMat);
        rail.position.set(0, 1.0, o.frontFace * 0.48);
        balc.add(slab, frontWall, sideL, sideR, rail);

        // Половина балконов остеклена
        if ((r + c) % 2 === 0) {
          const gl = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.85, 0.04), glassBalc);
          gl.position.set(0, 1.44, o.frontFace * 0.46);
          balc.add(gl);
        }
        g.add(balc);

        // Внешний блок кондиционера рядом с балконом
        if ((r * 3 + c) % 2 === 1) {
          const ac = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.36, 0.26), acMat);
          ac.position.set(bx + 1.55, by + 0.55, zFace + o.frontFace * 0.16);
          const acFan = new THREE.Mesh(new THREE.CircleGeometry(0.12, 10), metalMat);
          acFan.position.set(bx + 1.45, by + 0.55, zFace + o.frontFace * 0.295);
          if (o.frontFace < 0) acFan.rotation.y = Math.PI;
          g.add(ac, acFan);
        }
      }
    }

    // 5. Детализированный 3D-подъезд (для дома Олега: тамбур, ступеньки, козырёк, фонарь, домофон)
    if (o.hasPorch) {
      const porch = new THREE.Group();
      porch.position.set(0, 0, zFace);

      // Выступающий портал подъезда
      const portal = new THREE.Mesh(new THREE.BoxGeometry(2.8, 3.0, 0.55), concreteMat);
      portal.position.set(0, 1.5, o.frontFace * 0.22);

      // Стальная входная дверь + ручка + глазок + домофон с зелёным экраном
      const door = new THREE.Mesh(new THREE.BoxGeometry(1.42, 2.24, 0.12), new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.6, roughness: 0.45 }));
      door.position.set(0, 1.32, o.frontFace * 0.48);
      const dHandle = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.28, 0.08), new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.9 }));
      dHandle.position.set(0.48, 1.28, o.frontFace * 0.55);
      const intercom = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.28, 0.05), metalMat);
      intercom.position.set(0.88, 1.42, o.frontFace * 0.52);
      const interLed = new THREE.Mesh(new THREE.PlaneGeometry(0.08, 0.04), new THREE.MeshBasicMaterial({ color: 0x4ade80 }));
      interLed.position.set(0.88, 1.50, o.frontFace * 0.55);
      if (o.frontFace < 0) interLed.rotation.y = Math.PI;

      // Бетонный козырёк на опорах + тёплый светильник над дверью
      const canopy = new THREE.Mesh(new THREE.BoxGeometry(3.1, 0.18, 1.45), concreteMat);
      canopy.position.set(0, 2.88, o.frontFace * 0.85);
      const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), new THREE.MeshBasicMaterial({ color: 0xfef3c7 }));
      lamp.position.set(0, 2.74, o.frontFace * 0.95);

      // Бетонные ступеньки и поручни
      const step1 = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.22, 1.25), concreteMat); step1.position.set(0, 0.11, o.frontFace * 0.9);
      const step2 = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.14, 1.65), concreteMat); step2.position.set(0, 0.07, o.frontFace * 1.15);

      [-1.18, 1.18].forEach(rx => {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.9, 8), metalMat);
        post.position.set(rx, 0.5, o.frontFace * 1.55);
        const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.1, 8), metalMat);
        bar.rotation.x = Math.PI / 2; bar.position.set(rx, 0.92, o.frontFace * 1.05);
        porch.add(post, bar);
      });

      porch.add(portal, door, dHandle, intercom, interLed, canopy, lamp, step1, step2);
      g.add(porch);
    }

    return g;
  }

  // ==================== РЕАЛИСТИЧНОЕ ВЕТВИСТОЕ ДЕРЕВО ====================

  function createTree(scale = 1.0) {
    const g = new THREE.Group();
    g.scale.setScalar(scale);
    const barkMat = new THREE.MeshStandardMaterial({ color: 0x4b3321, roughness: 0.95 });
    const leafMats = [
      new THREE.MeshStandardMaterial({ color: 0x1e5628, roughness: 0.85 }),
      new THREE.MeshStandardMaterial({ color: 0x2a7033, roughness: 0.82 }),
      new THREE.MeshStandardMaterial({ color: 0x3b863e, roughness: 0.80 })
    ];

    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.24, 2.5, 9), barkMat);
    trunk.position.y = 1.25; trunk.castShadow = true;
    g.add(trunk);

    // Ветки
    [[-0.35, 2.3, 0.2, 0.55], [0.38, 2.4, -0.15, -0.5], [0.05, 2.5, 0.35, 0.35]].forEach(([bx, by, bz, rz]) => {
      const br = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.09, 1.1, 7), barkMat);
      br.position.set(bx, by, bz); br.rotation.z = rz;
      g.add(br);
    });

    // Многослойная крона из 7 сочных кластеров листвы
    const clusters = [
      [0, 3.4, 0, 1.1], [-0.75, 2.95, 0.35, 0.82], [0.78, 3.05, -0.25, 0.85],
      [0.2, 3.15, 0.72, 0.78], [-0.35, 3.25, -0.68, 0.82], [0.45, 3.85, 0.15, 0.72], [-0.4, 3.75, -0.1, 0.68]
    ];
    clusters.forEach(([cx, cy, cz, cr], i) => {
      const c = new THREE.Mesh(new THREE.DodecahedronGeometry(cr, 1), leafMats[i % leafMats.length]);
      c.position.set(cx, cy, cz); c.castShadow = true;
      g.add(c);
    });

    return g;
  }

  return {
    makeRoundedBox,
    createCharacter,
    animateCharacter,
    createDog,
    createBuilding,
    createTree,
    getAsphaltTextures,
    getSidewalkTexture,
    getGrassTexture
  };
})();
