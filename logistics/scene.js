import * as THREE from './three.module.min.js';

const canvas = document.querySelector('#scene');
const viewport = canvas.parentElement;
const caption = viewport.querySelector('.scene-caption');
const chapters = Array.from(document.querySelectorAll('.chapters article'));
const links = Array.from(document.querySelectorAll('.steps a'));
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const clamp = THREE.MathUtils.clamp;
const lerp = THREE.MathUtils.lerp;
const smooth = (value, start, end) => THREE.MathUtils.smoothstep(value, start, end);

function showFallback() {
  viewport.classList.remove('has-scene');
  caption.hidden = false;
}

function createScene() {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.7));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.28;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#303a2b');
  scene.fog = new THREE.FogExp2('#303a2b', 0.021);
  const camera = new THREE.OrthographicCamera(-12, 12, 8, -8, 0.1, 150);
  scene.add(new THREE.HemisphereLight('#e7efdc', '#485037', 2.4));
  const sun = new THREE.DirectionalLight('#fff0c8', 3.1);
  sun.position.set(-11, 24, 8);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -24, right: 24, top: 20, bottom: -20, far: 68 });
  sun.shadow.normalBias = 0.03;
  scene.add(sun);

  const material = (color, roughness = 0.64, metalness = 0.05) =>
    new THREE.MeshStandardMaterial({ color, roughness, metalness });
  const ground = material('#4b5142');
  const asphalt = material('#363d33');
  const pale = material('#c2c8a9');
  const lime = material('#c5e550');
  const luminous = new THREE.MeshBasicMaterial({ color: '#dbff74' });
  const steel = material('#606b55', 0.54, 0.3);
  const wall = material('#778166');
  const dark = material('#202820');
  const rubber = material('#151916', 0.95);
  const chrome = material('#b4bdae', 0.28, 0.54);
  const glass = material('#263d36', 0.22, 0.35);
  const paint = material('#e0e0c8', 0.42, 0.18);
  const rear = material('#932727');
  const wood = material('#8a6743');
  const kraft = material('#ac8050');

  function mesh(parent, geometry, surface, x, y, z, shadows = true) {
    const object = new THREE.Mesh(geometry, surface);
    object.position.set(x, y, z);
    object.castShadow = shadows;
    object.receiveShadow = true;
    parent.add(object);
    return object;
  }

  function box(parent, width, height, depth, x, y, z, surface, shadows) {
    return mesh(parent, new THREE.BoxGeometry(width, height, depth), surface, x, y, z, shadows);
  }

  box(scene, 110, 0.2, 95, 0, -0.22, 0, ground, false);
  box(scene, 60, 0.12, 8.2, 0, -0.06, 0, asphalt, false);
  for (const z of [-3.95, 3.95]) box(scene, 50, 0.015, 0.07, 0, 0.01, z, lime, false);
  for (let x = -24; x < 26; x += 3) box(scene, 1.4, 0.02, 0.065, x, 0.018, 2.7, pale, false);
  for (let x = -8; x <= 1; x += 0.55) {
    const stripe = box(scene, 0.27, 0.02, 1.5, x, 0.02, -4.95, lime, false);
    stripe.rotation.y = -0.35;
  }

  const terminal = new THREE.Group();
  terminal.position.set(-3.2, 0, -8);
  scene.add(terminal);
  box(terminal, 18, 5.2, 4, 0, 2.6, 0, wall);
  box(terminal, 18.5, 0.38, 4.35, 0, 5.23, -0.02, steel);
  box(terminal, 18, 0.3, 0.42, 0, 0.35, 2.12, dark);
  for (let x = -8.7; x < 9; x += 0.39) box(terminal, 0.047, 4.52, 0.06, x, 2.77, 2.025, steel, false);
  for (const x of [-6.4, -2.35, 1.7, 5.75]) {
    box(terminal, 2.5, 2.95, 0.31, x, 1.7, 2.06, dark);
    box(terminal, 2.12, 2.45, 0.15, x, 1.56, 2.25, steel);
    for (let y = 0.58; y < 2.75; y += 0.31) box(terminal, 2.08, 0.025, 0.035, x, y, 2.34, dark, false);
    box(terminal, 0.8, 0.10, 0.13, x, 3.36, 2.23, lime);
    for (const side of [-1, 1]) box(terminal, 0.13, 0.82, 0.13, x + side * 1.36, 0.41, 2.66, lime);
  }

  const truck = new THREE.Group();
  scene.add(truck);
  box(truck, 10.3, 0.24, 1.85, 0, 0.71, 0, dark);
  box(truck, 7.05, 0.19, 2.25, -1.53, 1.08, 0, chrome);
  box(truck, 1.92, 1.70, 2.13, 3.78, 1.73, 0, paint);
  box(truck, 1.58, 0.29, 2.0, 3.85, 2.67, 0, paint);
  box(truck, 0.09, 0.62, 1.85, 4.75, 2.24, 0, glass);
  box(truck, 0.1, 0.36, 1.46, 4.76, 1.40, 0, dark);
  for (const z of [-0.8, 0.8]) {
    box(truck, 0.12, 0.2, 0.32, 4.8, 1.34, z, pale);
    box(truck, 0.08, 0.18, 0.30, -5.05, 0.92, z, rear);
  }
  for (const side of [-1, 1]) {
    box(truck, 1.10, 0.57, 0.06, 3.8, 2.22, side * 1.08, glass);
    box(truck, 0.29, 0.30, 0.12, 4.25, 2.19, side * 1.28, dark);
    box(truck, 0.7, 0.10, 0.06, 3.35, 1.56, side * 1.08, lime);
    box(truck, 1.47, 0.16, 0.16, 3.83, 0.95, side * 1.01, chrome);
  }
  const wheelPositions = [-3.85, -3.1, -2.35, 2.35, 4.03];
  for (const x of wheelPositions) {
    for (const z of [-0.95, 0.95]) {
      mesh(truck, new THREE.CylinderGeometry(0.47, 0.47, 0.31, 24), rubber, x, 0.48, z).rotation.x = Math.PI / 2;
      mesh(truck, new THREE.CylinderGeometry(0.235, 0.235, 0.026, 20), chrome, x, 0.48, z + Math.sign(z) * 0.167).rotation.x = Math.PI / 2;
    }
  }
  box(truck, 7.06, 2.21, 0.10, -1.53, 2.23, -1.09, paint);
  box(truck, 0.11, 2.21, 2.19, 1.96, 2.23, 0, paint);
  const cover = new THREE.Group();
  truck.add(cover);
  box(cover, 7.07, 0.12, 2.29, -1.53, 3.38, 0, paint);
  box(cover, 7.06, 2.21, 0.11, -1.53, 2.23, 1.09, paint);
  box(cover, 0.11, 2.21, 2.18, -5.04, 2.23, 0, paint);
  box(cover, 6.96, 0.14, 0.045, -1.53, 1.45, 1.163, lime);
  for (let x = -4.8; x < 1.9; x += 0.38) box(cover, 0.029, 1.88, 0.022, x, 2.24, 1.155, pale, false);
  for (const z of [-0.60, 0.60]) box(cover, 0.027, 1.9, 0.042, -5.1, 2.23, z, steel, false);
  const coverMaterials = new Map();
  for (const piece of cover.children) {
    if (!coverMaterials.has(piece.material)) {
      coverMaterials.set(piece.material, piece.material.clone());
    }
    piece.material = coverMaterials.get(piece.material);
  }

  const cargo = Array.from({ length: 10 }, (_, index) => {
    const group = new THREE.Group();
    truck.add(group);
    box(group, 1.04, 0.10, 0.87, 0, 0.05, 0, wood);
    box(group, 0.91, 0.73, 0.75, 0, 0.465, 0, kraft);
    for (const x of [-0.30, 0.30]) box(group, 0.043, 0.74, 0.76, x, 0.468, 0, pale);
    return { group, x: -4.28 + Math.floor(index / 2) * 1.12, z: (index % 2 - 0.5) * 0.95 };
  });

  const scan = mesh(truck, new THREE.PlaneGeometry(0.95, 1.8),
    new THREE.MeshBasicMaterial({ color: '#caff6c', side: THREE.DoubleSide, transparent: true, opacity: 0.45, depthWrite: false }),
    -4.4, 1.94, 2.05, false);
  scan.rotation.y = Math.PI / 2;
  const markers = wheelPositions.map(x => {
    const marker = mesh(truck, new THREE.RingGeometry(0.34, 0.41, 32), luminous, x, 0.033, 1.72, false);
    marker.rotation.x = -Math.PI / 2;
    return marker;
  });
  const route = new THREE.Group();
  scene.add(route);
  for (let x = -2; x < 19; x += 1.2) box(route, 0.78, 0.026, 0.069, x, 0.027, 2.18, luminous, false);

  function resize() {
    const { clientWidth: width, clientHeight: height } = viewport;
    if (!width || !height) return;
    const aspect = width / height;
    const span = Math.max(12.5, 18.8 / aspect);
    camera.left = -span * aspect / 2;
    camera.right = span * aspect / 2;
    camera.top = span / 2;
    camera.bottom = -span / 2;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
  }

  function draw(progress) {
    const approach = smooth(progress, 0, 0.58);
    const departure = smooth(progress, 2.65, 3);
    const reveal = smooth(progress, 0.52, 0.95) * (1 - smooth(progress, 2.28, 2.74));
    const balance = smooth(progress, 1.46, 2.04) * (1 - smooth(progress, 2.3, 2.54));
    truck.position.x = lerp(-6.2, -0.8, approach) + 10 * departure;
    cover.visible = reveal < 0.995;
    for (const surface of coverMaterials.values()) {
      const transparent = reveal > 0.005;
      if (surface.transparent !== transparent) {
        surface.transparent = transparent;
        surface.depthWrite = !transparent;
        surface.needsUpdate = true;
      }
      surface.opacity = 1 - reveal;
    }
    for (const [index, item] of cargo.entries()) {
      const start = 0.71 + index * 0.047;
      const load = smooth(progress, start, start + 0.42);
      item.group.position.set(item.x + 0.12 * balance, lerp(0.12, 1.19, smooth(load, 0, 0.55)), lerp(2.86 + (index % 2) * 0.85, item.z, load));
    }
    scan.visible = progress > 0.48 && progress < 1.08;
    scan.position.x = lerp(-4.65, 1.27, smooth(progress, 0.48, 1.08));
    for (const marker of markers) {
      marker.visible = balance > 0.01;
      marker.scale.setScalar(0.62 + 0.48 * balance);
    }
    route.visible = progress > 2.45;
    camera.position.set(13.7 + 4.6 * progress, 11.6 + balance * 7.8, 17.5 - 1.18 * progress);
    camera.lookAt(lerp(truck.position.x * 0.38, 4.6, departure), 1.0, -0.95);
    renderer.render(scene, camera);
  }

  canvas.addEventListener('webglcontextlost', event => {
    event.preventDefault();
    showFallback();
  });
  return { resize, draw };
}

let scene;
try {
  scene = createScene();
  scene.resize();
  scene.draw(0);
  viewport.classList.add('has-scene');
} catch (error) {
  showFallback();
  console.warn('3D scene unavailable', error);
}

let scheduled = false;
let active = -1;
function update() {
  scheduled = false;
  const sceneBounds = viewport.getBoundingClientRect();
  const readingLine = matchMedia('(max-width: 700px)').matches
    ? Math.max(sceneBounds.bottom + 58, window.innerHeight * 0.57)
    : window.innerHeight * 0.48;
  const centers = chapters.map(chapter => {
    const bounds = chapter.getBoundingClientRect();
    return bounds.top + bounds.height * 0.34;
  });
  let segment = centers.findIndex(center => center >= readingLine) - 1;
  if (readingLine >= centers.at(-1)) segment = centers.length - 2;
  segment = clamp(segment, 0, centers.length - 2);
  const progress = segment + clamp((readingLine - centers[segment]) / (centers[segment + 1] - centers[segment]), 0, 1);
  const next = Math.round(progress);
  if (next !== active) {
    if (active >= 0) links[active].removeAttribute('aria-current');
    links[next].setAttribute('aria-current', 'step');
    active = next;
  }
  if (viewport.classList.contains('has-scene') && sceneBounds.bottom > 0 && sceneBounds.top < innerHeight) {
    scene.draw(reducedMotion.matches ? next : progress);
  }
}

function scheduleUpdate() {
  if (!scheduled) {
    scheduled = true;
    requestAnimationFrame(update);
  }
}

addEventListener('scroll', scheduleUpdate, { passive: true });
reducedMotion.addEventListener('change', scheduleUpdate);
new ResizeObserver(() => {
  scene?.resize();
  scheduleUpdate();
}).observe(viewport);
scheduleUpdate();
