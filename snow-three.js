import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.187.0/build/three.module.min.js';

function snowflakeTexture() {
  const textureCanvas = document.createElement('canvas');
  textureCanvas.width = textureCanvas.height = 128;
  const pen = textureCanvas.getContext('2d');
  pen.translate(64, 64);
  pen.strokeStyle = '#fff';
  pen.lineCap = 'round';

  for (let arm = 0; arm < 6; arm++) {
    pen.save();
    pen.rotate(arm * Math.PI / 3);

    pen.lineWidth = 4;
    pen.beginPath();
    pen.moveTo(0, 0);
    pen.lineTo(0, -57);
    pen.stroke();

    pen.lineWidth = 3;
    pen.beginPath();
    for (const [start, width, tip] of [[20, 15, 36], [35, 12, 48], [46, 7, 55]]) {
      pen.moveTo(-width, -tip);
      pen.lineTo(0, -start);
      pen.lineTo(width, -tip);
    }
    pen.stroke();
    pen.restore();
  }

  const texture = new THREE.CanvasTexture(textureCanvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

export function startSnowflakes(backgroundCanvas) {
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('webgl2', { alpha: true, powerPreference: 'low-power' });
  if (!context) return;

  const renderer = new THREE.WebGLRenderer({ canvas, context, alpha: true, antialias: true });
  renderer.setClearColor(0x000000, 0);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(36, 1, .1, 40);
  camera.position.z = 16;

  const ambientLight = new THREE.AmbientLight(0xd9ece0, 1.3);
  const keyLight = new THREE.DirectionalLight(0xf7f4e8, 1.8);
  keyLight.position.set(5, 8, 10);
  const rimLight = new THREE.DirectionalLight(0x9bc4ab, 0.9);
  rimLight.position.set(-6, -4, 6);
  scene.add(ambientLight, keyLight, rimLight);

  const geometry = new THREE.PlaneGeometry();
  const crystalGeometry = new THREE.OctahedronGeometry(0.18, 0);
  const texture = snowflakeTexture();
  const layers = [
    { z: -4, size: .44, opacity: .29, speed: .29 },
    { z: 0, size: .58, opacity: .43, speed: .44 },
    { z: 3, size: .78, opacity: .56, speed: .58 },
  ].map(layer => ({
    ...layer,
    material: new THREE.MeshBasicMaterial({
      map: texture,
      color: 0xeaf7ef,
      opacity: layer.opacity,
      transparent: true,
      side: THREE.DoubleSide,
      depthWrite: false,
    }),
  }));

  const crystalMaterial = new THREE.MeshStandardMaterial({
    color: 0xeaf7ef,
    emissive: 0x3b5241,
    emissiveIntensity: 0.35,
    roughness: 0.22,
    metalness: 0.15,
    transparent: true,
    opacity: 0.62,
    flatShading: true,
  });

  const flakes = Array.from({ length: 40 }, (_, index) => {
    const isCrystal = index >= 31;
    const layer = layers[Math.min(Math.floor((index % 31) / 12), layers.length - 1)];
    const mesh = isCrystal
      ? new THREE.Mesh(crystalGeometry, crystalMaterial)
      : new THREE.Mesh(geometry, layer.material);

    if (isCrystal) {
      const scale = 0.65 + Math.random() * 0.85;
      mesh.scale.set(scale * 0.85, scale * 1.25, scale * 0.85);
      mesh.position.z = -3 + Math.random() * 6.5;
    } else {
      mesh.scale.setScalar(layer.size * (.74 + Math.random() * .52));
      mesh.position.z = layer.z + Math.random() - .5;
    }
    mesh.rotation.z = Math.random() * Math.PI * 2;
    scene.add(mesh);
    return {
      mesh,
      isCrystal,
      speed: (isCrystal ? 0.36 : layer.speed) * (.78 + Math.random() * .45),
      phase: Math.random() * Math.PI * 2,
      spin: (Math.random() - .5) * (isCrystal ? 1.3 : .65),
      halfWidth: 0,
      halfHeight: 0,
    };
  });

  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const pointerTarget = { x: 0, y: 0 };
  const pointerCurrent = { x: 0, y: 0 };
  let inView = true;
  let lastFrame;
  let animationTime = 0;
  let width = 0;
  let height = 0;

  function draw(time) {
    const elapsed = Math.min((time - (lastFrame ?? time)) / 1000, .05);
    lastFrame = time;
    animationTime += elapsed;
    const wind = .09 + Math.sin(animationTime * .56) * .22;

    if (!reducedMotion.matches) {
      const smoothing = 1 - Math.exp(-elapsed * 5);
      pointerCurrent.x += (pointerTarget.x - pointerCurrent.x) * smoothing;
      pointerCurrent.y += (pointerTarget.y - pointerCurrent.y) * smoothing;
      camera.position.x = pointerCurrent.x * 0.9;
      camera.position.y = pointerCurrent.y * 0.55;
      camera.lookAt(0, 0, 0);
    }

    for (const flake of flakes) {
      const { mesh, halfWidth, halfHeight, phase, isCrystal } = flake;
      if (!mesh.visible) continue;

      const sway = animationTime * 1.15 + phase;
      mesh.position.x += (wind + Math.sin(sway) * .42) * elapsed;
      mesh.position.y -= flake.speed * elapsed;
      if (isCrystal) {
        mesh.rotation.x += flake.spin * 0.85 * elapsed;
        mesh.rotation.y += flake.spin * 1.1 * elapsed;
        mesh.rotation.z += flake.spin * 0.5 * elapsed;
      } else {
        mesh.rotation.set(Math.sin(sway) * .6, Math.cos(sway * .8) * .82, mesh.rotation.z + flake.spin * elapsed);
      }
      if (mesh.position.y < -halfHeight - .5) {
        mesh.position.y = halfHeight + .5;
        mesh.position.x = (Math.random() * 2 - 1) * halfWidth;
      }
      if (mesh.position.x > halfWidth + .5) mesh.position.x = -halfWidth - .5;
      if (mesh.position.x < -halfWidth - .5) mesh.position.x = halfWidth + .5;
    }

    renderer.render(scene, camera);
  }

  function resize() {
    const { clientWidth, clientHeight } = backgroundCanvas;
    if (!clientWidth || !clientHeight || (width === clientWidth && height === clientHeight)) return;
    width = clientWidth;
    height = clientHeight;
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setSize(width, height, false);

    const visibleCount = Math.round(13 + Math.min(1, Math.max(0, (width - 360) / 900)) * 18);
    const fieldSlope = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    flakes.forEach((flake, index) => {
      const { mesh } = flake;
      const nextHalfHeight = (camera.position.z - mesh.position.z) * fieldSlope;
      const nextHalfWidth = nextHalfHeight * camera.aspect;
      mesh.position.x = (flake.halfWidth ? mesh.position.x / flake.halfWidth : Math.random() * 2 - 1) * nextHalfWidth;
      mesh.position.y = (flake.halfHeight ? mesh.position.y / flake.halfHeight : Math.random() * 2 - 1) * nextHalfHeight;
      flake.halfWidth = nextHalfWidth;
      flake.halfHeight = nextHalfHeight;
      mesh.visible = index % 12 < Math.ceil(visibleCount / 3);
    });

    if (inView && !document.hidden && reducedMotion.matches) draw(0);
  }

  function syncAnimation() {
    lastFrame = undefined;
    if (!inView || document.hidden || reducedMotion.matches) {
      renderer.setAnimationLoop(null);
      if (inView && !document.hidden) draw(0);
      return;
    }
    renderer.setAnimationLoop(draw);
  }

  canvas.className = 'snow snow-three';
  canvas.setAttribute('aria-hidden', 'true');
  backgroundCanvas.after(canvas);
  resize();
  new ResizeObserver(resize).observe(backgroundCanvas);
  new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    syncAnimation();
  }).observe(backgroundCanvas);
  const hero = backgroundCanvas.parentElement;
  if (hero) {
    hero.addEventListener('pointermove', event => {
      if (reducedMotion.matches || event.pointerType === 'touch') return;
      const rect = hero.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      pointerTarget.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      pointerTarget.y = -(((event.clientY - rect.top) / rect.height) * 2 - 1);
    }, { passive: true });
    hero.addEventListener('pointerleave', () => {
      pointerTarget.x = 0;
      pointerTarget.y = 0;
    });
  }

  document.addEventListener('visibilitychange', syncAnimation);
  reducedMotion.addEventListener('change', syncAnimation);
  syncAnimation();
}
