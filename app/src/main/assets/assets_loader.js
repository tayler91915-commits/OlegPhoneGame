// ==================== ЗАГРУЗЧИК ЛИЦЕНЗИРОВАННЫХ 3D-МОДЕЛЕЙ (.GLB) И АНИМАЦИЙ ====================

const AssetsLoader = (() => {
  const mixers = [];
  const cache = {};
  let loader = null;

  function getLoader() {
    if (!loader && typeof THREE !== 'undefined' && typeof THREE.GLTFLoader === 'function') {
      loader = new THREE.GLTFLoader();
    }
    return loader;
  }

  /**
   * Загружает .glb модель из app/src/main/assets/models/<fileName>.
   * Если файл не найден или GLTFLoader не подключён — вызывает fallbackFn() и возвращает процедурную модель.
   */
  function loadCharacter(fileName, opts, fallbackFn, onReady) {
    const gltfLoader = getLoader();
    const path = 'models/' + fileName;

    if (!gltfLoader || !fileName) {
      const fb = fallbackFn();
      if (onReady) onReady({ isGLB: false, ...fb });
      return;
    }

    gltfLoader.load(
      path,
      (gltf) => {
        const root = gltf.scene;
        const scale = (opts && opts.scale) ? opts.scale : 1.0;
        root.scale.setScalar(scale);

        // Включаем тени и улучшаем материалы для стилизованного рендера
        root.traverse((node) => {
          if (node.isMesh) {
            node.castShadow = true;
            node.receiveShadow = true;
            if (node.material) {
              node.material.roughness = Math.min(0.85, node.material.roughness || 0.6);
            }
          }
        });

        let mixer = null;
        const actions = {};
        if (gltf.animations && gltf.animations.length > 0) {
          mixer = new THREE.AnimationMixer(root);
          gltf.animations.forEach((clip) => {
            const name = clip.name.toLowerCase();
            actions[name] = mixer.clipAction(clip);
          });
          mixers.push(mixer);

          // Запускаем базовую анимацию Idle или первую доступную
          const idleKey = Object.keys(actions).find(k => k.includes('idle') || k.includes('stand')) || Object.keys(actions)[0];
          if (idleKey) actions[idleKey].play();
        }

        const result = {
          isGLB: true,
          group: root,
          mixer,
          actions,
          currentAction: null,
          playAnim(keyword) {
            if (!mixer) return;
            const key = Object.keys(actions).find(k => k.includes(keyword));
            if (!key || this.currentAction === key) return;
            const next = actions[key];
            if (this.currentAction && actions[this.currentAction]) {
              actions[this.currentAction].fadeOut(0.25);
            }
            next.reset().fadeIn(0.25).play();
            this.currentAction = key;
          }
        };

        if (onReady) onReady(result);
      },
      undefined,
      () => {
        // Файла .glb пока нет в папке models/ — тихо используем встроенную 3D-модель
        const fb = fallbackFn();
        if (onReady) onReady({ isGLB: false, ...fb });
      }
    );
  }

  // Обновляет все плавные скелетные анимации в главном цикле
  function update(dt) {
    for (let i = 0; i < mixers.length; i++) {
      mixers[i].update(dt);
    }
  }

  function clearMixers() {
    mixers.length = 0;
  }

  return { loadCharacter, update, clearMixers };
})();
