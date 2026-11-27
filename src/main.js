import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { content } from './config/content.js';
import './style.css';

const canvas = document.querySelector('#scene');
const backgroundMusic = document.querySelector('#background-music');
const musicToggle = document.querySelector('#music-toggle');
const musicVolume = document.querySelector('#music-volume');
const musicVolumeValue = document.querySelector('#music-volume-value');
const musicStatus = document.querySelector('#music-status');
backgroundMusic.volume = Number(musicVolume.value);
musicToggle.addEventListener('click', async () => {
  musicStatus.textContent = '';
  if (!backgroundMusic.paused) {
    backgroundMusic.pause();
    return;
  }
  try {
    await backgroundMusic.play();
  } catch (error) {
    musicStatus.textContent = 'Music could not be played. Please try again.';
    console.error('Could not start birthday music:', error);
  }
});
backgroundMusic.addEventListener('play', () => {
  musicToggle.textContent = 'Pause music';
  musicToggle.setAttribute('aria-pressed', 'true');
});
backgroundMusic.addEventListener('pause', () => {
  musicToggle.textContent = 'Play music';
  musicToggle.setAttribute('aria-pressed', 'false');
});
backgroundMusic.addEventListener('error', () => {
  musicStatus.textContent = 'The music file could not be loaded.';
});
musicVolume.addEventListener('input', () => {
  const volume = Number(musicVolume.value);
  backgroundMusic.volume = volume;
  const percentage = `${Math.round(volume * 100)}%`;
  musicVolumeValue.value = percentage;
  musicVolume.setAttribute('aria-valuetext', percentage);
});
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 120);
camera.position.set(5.1, 6.7, 9.3);

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance', precision: 'highp' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;

function createSkyTexture() {
  const c = document.createElement('canvas');
  c.width = 2048;
  c.height = 1024;
  const ctx = c.getContext('2d');
  const gradient = ctx.createLinearGradient(0, 0, 0, c.height);
  gradient.addColorStop(0, '#665774');
  gradient.addColorStop(0.2, '#a7626d');
  gradient.addColorStop(0.4, '#e48761');
  gradient.addColorStop(0.54, '#f5b276');
  gradient.addColorStop(0.66, '#e2b99e');
  gradient.addColorStop(0.8, '#a5a8ad');
  gradient.addColorStop(1, '#78838f');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, c.width, c.height);

  // Layered cloud shapes with warm tops and dusky violet undersides.
  for (const band of [
    { y: 430, color: 'rgba(255,224,194,.5)', count: 55, blur: 19 },
    { y: 510, color: 'rgba(125,75,89,.42)', count: 44, blur: 23 },
    { y: 575, color: 'rgba(255,212,174,.42)', count: 60, blur: 27 },
    { y: 655, color: 'rgba(102,96,115,.3)', count: 38, blur: 31 }
  ]) {
    ctx.save();
    ctx.filter = `blur(${band.blur}px)`;
    for (let i = 0; i < band.count; i++) {
      const x = Math.random() * c.width;
      const y = band.y + (Math.random() - 0.5) * 110;
      const rx = 28 + Math.random() * 160;
      const ry = 8 + Math.random() * 24;
      const puff = ctx.createRadialGradient(x, y, 1, x, y, rx);
      puff.addColorStop(0, band.color);
      puff.addColorStop(1, 'rgba(255,205,164,0)');
      ctx.fillStyle = puff;
      ctx.beginPath();
      ctx.ellipse(x, y, rx, ry, (Math.random() - 0.5) * 0.08, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
  const texture = new THREE.CanvasTexture(c);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = Math.min(renderer.capabilities.getMaxAnisotropy(), 8);
  return texture;
}
const skyTexture = createSkyTexture();
const sky = new THREE.Mesh(
  new THREE.SphereGeometry(90, 48, 32),
  new THREE.MeshBasicMaterial({ map: skyTexture, side: THREE.BackSide, depthWrite: false })
);
sky.renderOrder = -1000;
scene.add(sky);

// Neutral reflections keep the cardboard and gift wrap legible under warm light.
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
pmrem.dispose();
scene.add(new THREE.HemisphereLight('#fff0dc', '#66717c', 1.0));
const sunLight = new THREE.DirectionalLight('#ffd3a0', 2.5);
sunLight.position.set(-7, 8, -8);
sunLight.castShadow = true;
sunLight.shadow.mapSize.set(2048, 2048);
sunLight.shadow.camera.left = -7;
sunLight.shadow.camera.right = 7;
sunLight.shadow.camera.top = 8;
sunLight.shadow.camera.bottom = -7;
sunLight.shadow.bias = -0.0003;
sunLight.shadow.normalBias = 0.03;
sunLight.shadow.radius = 5;
scene.add(sunLight);
const warmFill = new THREE.PointLight('#ff9b66', 34, 18, 2);
warmFill.position.set(5, 4, 1);
scene.add(warmFill);
const frontFill = new THREE.PointLight('#fff0db', 13, 13, 2);
frontFill.position.set(2, 6, 8);
scene.add(frontFill);

const controls = new OrbitControls(camera, canvas);
controls.target.set(0, 1.35, 0);
controls.enableDamping = true;
controls.dampingFactor = 0.065;
controls.minDistance = 5.2;
controls.maxDistance = 16;
controls.minPolarAngle = 0.015;
controls.maxPolarAngle = Math.PI - 0.015;
controls.minAzimuthAngle = -Infinity;
controls.maxAzimuthAngle = Infinity;
controls.autoRotate = false;

function makePaperTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#c99663';
  ctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 5600; i++) {
    const a = Math.random() * 0.12;
    ctx.fillStyle = Math.random() > 0.5 ? `rgba(255,232,194,${a})` : `rgba(87,53,34,${a})`;
    const w = 1 + Math.random() * 4;
    ctx.fillRect(Math.random() * 512, Math.random() * 512, w, 1 + Math.random() * 2);
  }
  const texture = new THREE.CanvasTexture(c);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(1.4, 1.2);
  texture.anisotropy = Math.min(renderer.capabilities.getMaxAnisotropy(), 8);
  return texture;
}

const hamper = new THREE.Group();
scene.add(hamper);
const outerWrap = new THREE.MeshPhysicalMaterial({
  color: '#b97677', roughness: 0.28, metalness: 0.42,
  clearcoat: 0.62, clearcoatRoughness: 0.2, envMapIntensity: 0.92
});
const innerKraft = new THREE.MeshStandardMaterial({ map: makePaperTexture(), color: '#e3c092', roughness: 0.88, metalness: 0 });
const gold = new THREE.MeshStandardMaterial({ color: '#cf9b46', metalness: 0.78, roughness: 0.24, envMapIntensity: 1.05 });
const ribbon = new THREE.MeshPhysicalMaterial({ color: '#f08ca8', metalness: 0.2, roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.16, envMapIntensity: 1.05 });

function roundedBlock(parent, size, radius, material, position, segments = 6) {
  const mesh = new THREE.Mesh(new RoundedBoxGeometry(...size, segments, radius), material);
  mesh.position.set(...position);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}
function box(parent, size, material, position) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(...size), material);
  mesh.position.set(...position);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

// Open-sided hamper shell. The visible liner and floor are textured kraft cardboard.
roundedBlock(hamper, [2.85, 0.24, 2.45], 0.08, outerWrap, [0, 0.12, 0], 8);
roundedBlock(hamper, [2.57, 0.035, 2.17], 0.025, innerKraft, [0, 0.255, 0], 4);
const wallHeight = 1.48;
const wallY = 0.24 + wallHeight / 2;
roundedBlock(hamper, [0.16, wallHeight, 2.45], 0.055, outerWrap, [-1.345, wallY, 0], 6);
roundedBlock(hamper, [0.16, wallHeight, 2.45], 0.055, outerWrap, [1.345, wallY, 0], 6);
roundedBlock(hamper, [2.73, wallHeight, 0.16], 0.055, outerWrap, [0, wallY, -1.145], 6);
roundedBlock(hamper, [2.73, wallHeight, 0.16], 0.055, outerWrap, [0, wallY, 1.145], 6);

// Cardboard lining on all four inner faces and the base.
box(hamper, [2.52, 1.31, 0.025], innerKraft, [0, 0.99, 1.045]);
box(hamper, [2.52, 1.31, 0.025], innerKraft, [0, 0.99, -1.045]);
box(hamper, [0.025, 1.31, 2.06], innerKraft, [1.245, 0.99, 0]);
box(hamper, [0.025, 1.31, 2.06], innerKraft, [-1.245, 0.99, 0]);

// Crinkled kraft filler cushions the items and fills the little gaps between them.
const fillerMaterials = ['#d8b17f', '#e4c79e', '#bd8b5f'].map(color => new THREE.MeshStandardMaterial({ color, roughness: 0.92 }));
for (let i = 0; i < 22; i++) {
  const x = -0.95 + ((i * 37) % 190) / 100;
  const z = -0.78 + ((i * 53) % 156) / 100;
  const points = [
    new THREE.Vector3(x - 0.12, 0.31 + (i % 3) * 0.018, z - 0.08),
    new THREE.Vector3(x - 0.04, 0.36 + (i % 4) * 0.02, z + 0.015),
    new THREE.Vector3(x + 0.07, 0.32 + (i % 5) * 0.018, z + 0.09),
    new THREE.Vector3(x + 0.14, 0.37 + (i % 3) * 0.018, z + 0.14)
  ];
  const curl = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), 14, 0.012, 5, false), fillerMaterials[i % fillerMaterials.length]);
  curl.castShadow = true;
  hamper.add(curl);
}

// Soft rolled rim with a fine warm edge; the center remains completely open.
roundedBlock(hamper, [2.9, 0.105, 0.19], 0.045, outerWrap, [0, 1.73, 1.15], 6);
roundedBlock(hamper, [2.9, 0.105, 0.19], 0.045, outerWrap, [0, 1.73, -1.15], 6);
roundedBlock(hamper, [0.19, 0.105, 2.25], 0.045, outerWrap, [1.35, 1.73, 0], 6);
roundedBlock(hamper, [0.19, 0.105, 2.25], 0.045, outerWrap, [-1.35, 1.73, 0], 6);

// The lid pivots from the back rim, keeping the contents visible when it opens.
const lidPivot = new THREE.Group();
lidPivot.position.set(0, 1.78, -1.15);
hamper.add(lidPivot);
const lid = new THREE.Group();
lid.position.z = 1.15;
lidPivot.add(lid);
roundedBlock(lid, [2.9, 0.2, 2.45], 0.08, outerWrap, [0, 0.1, 0], 8);
roundedBlock(lid, [2.55, 0.035, 2.1], 0.025, innerKraft, [0, -0.02, 0], 4);
roundedBlock(lid, [2.72, 0.08, 0.28], 0.035, ribbon, [0, 0.26, 0], 6);
roundedBlock(lid, [0.28, 0.08, 2.28], 0.035, ribbon, [0, 0.26, 0], 6);
const lidMeshes = [];
lid.traverse(object => { if (object.isMesh) lidMeshes.push(object); });

// A single satin band keeps the berry-red wrap understated.
roundedBlock(hamper, [0.34, 1.48, 0.04], 0.035, ribbon, [0, 1.0, 1.235], 6);
// A plush bow sits at the center of the lid, leaving the inside unobstructed.
const bow = new THREE.Group();
bow.position.set(0, 0.36, 0);
lid.add(bow);
const bowKnot = new THREE.Mesh(new THREE.SphereGeometry(0.105, 24, 16), gold);
bowKnot.scale.set(1.15, 0.8, 0.58);
bowKnot.castShadow = true;
bow.add(bowKnot);
for (const side of [-1, 1]) {
  const loop = new THREE.Mesh(new THREE.SphereGeometry(0.22, 24, 16), ribbon);
  loop.position.x = side * 0.22;
  loop.scale.set(1.3, 0.72, 0.46);
  loop.rotation.z = side * 0.3;
  loop.castShadow = true;
  loop.receiveShadow = true;
  bow.add(loop);

  const tail = roundedBlock(bow, [0.16, 0.42, 0.045], 0.025, ribbon, [side * 0.1, -0.25, 0], 5);
  tail.rotation.z = side * 0.18;
}

// Six keepsakes are tucked together at mixed angles, like a packed birthday hamper.
const dark = new THREE.MeshStandardMaterial({ color: '#33252a', roughness: 0.55 });
const photoFrame = new THREE.MeshPhysicalMaterial({ color: '#fff8ec', roughness: 0.42, clearcoat: 0.24 });
const photoMats = [
  new THREE.MeshStandardMaterial({ map: makeMemoryPhoto('#e7a06e', '#6f7f80', '#d7bb8d'), roughness: 0.75 }),
  new THREE.MeshStandardMaterial({ map: makeMemoryPhoto('#d58b75', '#5f756b', '#e2c4a2'), roughness: 0.75 })
];

function makeMemoryPhoto(skyColor, hillColor, glowColor) {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 512;
  const ctx = c.getContext('2d');
  const skyFill = ctx.createLinearGradient(0, 0, 0, 512);
  skyFill.addColorStop(0, skyColor); skyFill.addColorStop(1, '#f3cfaa');
  ctx.fillStyle = skyFill; ctx.fillRect(0, 0, 512, 512);
  ctx.fillStyle = glowColor; ctx.beginPath(); ctx.arc(360, 136, 55, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = hillColor;
  ctx.beginPath(); ctx.moveTo(0, 340); ctx.quadraticCurveTo(165, 245, 270, 348); ctx.quadraticCurveTo(395, 225, 512, 340); ctx.lineTo(512, 512); ctx.lineTo(0, 512); ctx.fill();
  ctx.fillStyle = 'rgba(255,240,221,.7)'; ctx.fillRect(0, 390, 512, 122);
  // Two simple, warm silhouettes make these read like keepsake snapshots at a glance.
  for (const [x, y, color] of [[210, 310, '#463b44'], [286, 305, '#61464c']]) {
    ctx.fillStyle = color; ctx.beginPath(); ctx.arc(x, y - 42, 25, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(x, y + 26, 34, 66, 0, 0, Math.PI * 2); ctx.fill();
  }
  const texture = new THREE.CanvasTexture(c); texture.colorSpace = THREE.SRGBColorSpace; return texture;
}

const sunflower = new THREE.Group();
sunflower.position.set(-0.52, 0.42, 0.34);
sunflower.rotation.set(-Math.PI / 2, -0.12, -1.15);
hamper.add(sunflower);
const stemMaterial = new THREE.MeshStandardMaterial({ color: '#4f7d43', roughness: 0.88 });
const leafMaterial = new THREE.MeshStandardMaterial({ color: '#6f9a4c', roughness: 0.84 });
const petalMaterial = new THREE.MeshStandardMaterial({ color: '#f5b52f', roughness: 0.7 });
const petalEdgeMaterial = new THREE.MeshStandardMaterial({ color: '#e69522', roughness: 0.74 });
const seedMaterial = new THREE.MeshStandardMaterial({ color: '#5d3825', roughness: 0.92 });

const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.075, 1.18, 18), stemMaterial);
stem.position.y = 0.58;
stem.castShadow = true;
stem.receiveShadow = true;
sunflower.add(stem);

for (const side of [-1, 1]) {
  const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.22, 20, 14), leafMaterial);
  leaf.scale.set(1.45, 0.28, 0.62);
  leaf.position.set(side * 0.16, 0.56, 0);
  leaf.rotation.z = side * 0.62;
  leaf.rotation.y = side * 0.24;
  leaf.castShadow = true;
  leaf.receiveShadow = true;
  sunflower.add(leaf);
}

const flowerCenter = new THREE.Vector3(0, 1.28, 0.02);
function makePetalGeometry() {
  const shape = new THREE.Shape();
  shape.moveTo(-0.035, 0);
  shape.bezierCurveTo(-0.12, 0.17, -0.14, 0.43, -0.06, 0.68);
  shape.bezierCurveTo(-0.035, 0.75, -0.012, 0.8, 0, 0.83);
  shape.bezierCurveTo(0.035, 0.78, 0.09, 0.7, 0.12, 0.57);
  shape.bezierCurveTo(0.17, 0.34, 0.12, 0.14, 0.035, 0);
  shape.closePath();
  return new THREE.ExtrudeGeometry(shape, {
    depth: 0.075,
    bevelEnabled: true,
    bevelSegments: 3,
      bevelSize: 0.018,
      bevelThickness: 0.018,
    curveSegments: 8,
    steps: 1
  });
}
const petalGeometry = makePetalGeometry();
for (let index = 0; index < 22; index++) {
  const angle = (index / 22) * Math.PI * 2;
  const petal = new THREE.Mesh(
    petalGeometry,
    index % 2 === 0 ? petalMaterial : petalEdgeMaterial
  );
  petal.position.set(
    flowerCenter.x + Math.cos(angle) * (0.08 + (index % 3) * 0.012),
    flowerCenter.y + Math.sin(angle) * (0.08 + (index % 3) * 0.012),
    flowerCenter.z - 0.07
  );
  petal.rotation.z = angle - Math.PI / 2;
  petal.rotation.x = (index % 3 - 1) * 0.055;
  petal.rotation.y = Math.sin(index * 2.4) * 0.035;
  petal.scale.set(
    0.9 + (index % 3) * 0.035,
    0.88 + ((index * 5) % 4) * 0.045,
    0.86 + (index % 2) * 0.08
  );
  petal.castShadow = true;
  petal.receiveShadow = true;
  sunflower.add(petal);
}

const flowerHead = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.12, 32), seedMaterial);
flowerHead.rotation.x = Math.PI / 2;
flowerHead.position.copy(flowerCenter).add(new THREE.Vector3(0, 0, 0.08));
flowerHead.castShadow = true;
flowerHead.receiveShadow = true;
sunflower.add(flowerHead);

const sunflowerBaseParts = sunflower.children.slice();
const formMaterials = {
  bag: new THREE.MeshPhysicalMaterial({ color: '#b97677', roughness: 0.36, clearcoat: 0.72, clearcoatRoughness: 0.18 }),
  bagDark: new THREE.MeshStandardMaterial({ color: '#8f5663', roughness: 0.55 }),
  bagTrim: new THREE.MeshStandardMaterial({ color: '#f5b52f', metalness: 0.42, roughness: 0.3 }),
  jewelry: new THREE.MeshPhysicalMaterial({ color: '#e2ad4f', metalness: 0.78, roughness: 0.18, clearcoat: 0.8 }),
  jewelryCase: new THREE.MeshPhysicalMaterial({ color: '#7c5265', roughness: 0.32, clearcoat: 0.8, clearcoatRoughness: 0.16 }),
  teddy: new THREE.MeshStandardMaterial({ color: '#a96f52', roughness: 0.78 }),
  teddyDark: new THREE.MeshStandardMaterial({ color: '#55372e', roughness: 0.82 })
};
const alternateForms = [];
function makeAlternateForm(name) {
  const form = new THREE.Group();
  form.name = name;
  form.visible = false;
  sunflower.add(form);
  alternateForms.push(form);
  return form;
}
function addFormMesh(parent, mesh) {
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

const bagForm = makeAlternateForm('bag');
const bagBody = addFormMesh(bagForm, new THREE.Mesh(
  new RoundedBoxGeometry(0.92, 0.62, 0.42, 8, 0.09),
  formMaterials.bag
));
bagBody.position.y = 0.59;
const bagSide = addFormMesh(bagForm, new THREE.Mesh(
  new RoundedBoxGeometry(0.78, 0.08, 0.38, 6, 0.025),
  formMaterials.bagDark
));
bagSide.position.set(0, 0.91, 0);
const bagFlap = addFormMesh(bagForm, new THREE.Mesh(
  new RoundedBoxGeometry(0.86, 0.14, 0.04, 6, 0.025),
  formMaterials.bag
));
bagFlap.position.set(0, 0.88, 0.22);
bagFlap.rotation.x = -0.12;
const bagClasp = addFormMesh(bagForm, new THREE.Mesh(
  new THREE.CylinderGeometry(0.055, 0.055, 0.025, 24),
  formMaterials.bagTrim
));
bagClasp.rotation.x = Math.PI / 2;
bagClasp.position.set(0, 0.78, 0.245);
const bagHandle = addFormMesh(bagForm, new THREE.Mesh(
  new THREE.TorusGeometry(0.28, 0.035, 10, 32, Math.PI),
  formMaterials.bagTrim
));
bagHandle.position.set(0, 1.05, 0);
const bagHandleLeft = addFormMesh(bagForm, new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.18, 16), formMaterials.bagTrim));
bagHandleLeft.position.set(-0.25, 0.96, 0);
bagHandleLeft.rotation.z = -0.12;
const bagHandleRight = addFormMesh(bagForm, new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.18, 16), formMaterials.bagTrim));
bagHandleRight.position.set(0.25, 0.96, 0);
bagHandleRight.rotation.z = 0.12;

const jewelryForm = makeAlternateForm('jewelry');
const jewelryBox = addFormMesh(jewelryForm, new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.22, 0.58), formMaterials.jewelryCase));
jewelryBox.position.y = 0.28;
const jewelryCushion = addFormMesh(jewelryForm, new THREE.Mesh(new THREE.SphereGeometry(0.32, 20, 12), formMaterials.bag));
jewelryCushion.scale.set(1.2, 0.28, 0.8);
jewelryCushion.position.y = 0.43;
const bracelet = addFormMesh(jewelryForm, new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.055, 14, 36, Math.PI * 1.72), formMaterials.jewelry));
bracelet.position.set(0, 0.78, 0.08);
bracelet.rotation.x = Math.PI / 2;
const braceletClasp = addFormMesh(jewelryForm, new THREE.Mesh(new THREE.SphereGeometry(0.07, 16, 12), formMaterials.jewelry));
braceletClasp.position.set(0, 0.78, 0.38);
const braceletCharm = addFormMesh(jewelryForm, new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 1), formMaterials.bag));
braceletCharm.position.set(0, 0.55, 0.37);
const jewelryBoxLid = addFormMesh(jewelryForm, new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.06, 0.62), ribbon));
jewelryBoxLid.position.set(0, 0.55, -0.02);

const teddyForm = makeAlternateForm('teddy');
const teddyBody = addFormMesh(teddyForm, new THREE.Mesh(new THREE.SphereGeometry(0.38, 24, 16), formMaterials.teddy));
teddyBody.scale.set(0.9, 1.15, 0.72);
teddyBody.position.y = 0.55;
const teddyHead = addFormMesh(teddyForm, new THREE.Mesh(new THREE.SphereGeometry(0.3, 24, 16), formMaterials.teddy));
teddyHead.position.y = 1.08;
for (const side of [-1, 1]) {
  const ear = addFormMesh(teddyForm, new THREE.Mesh(new THREE.SphereGeometry(0.13, 18, 12), formMaterials.teddy));
  ear.position.set(side * 0.22, 1.28, 0);
  const arm = addFormMesh(teddyForm, new THREE.Mesh(new THREE.SphereGeometry(0.14, 18, 12), formMaterials.teddy));
  arm.position.set(side * 0.36, 0.62, 0);
}
for (const side of [-1, 1]) {
  const eye = addFormMesh(teddyForm, new THREE.Mesh(new THREE.SphereGeometry(0.035, 12, 8), formMaterials.teddyDark));
  eye.position.set(side * 0.1, 1.13, 0.27);
}
const teddyNose = addFormMesh(teddyForm, new THREE.Mesh(new THREE.SphereGeometry(0.06, 14, 10), formMaterials.teddyDark));
teddyNose.position.set(0, 1.03, 0.28);
const teddyBow = addFormMesh(teddyForm, new THREE.Mesh(new THREE.SphereGeometry(0.1, 16, 12), ribbon));
teddyBow.scale.set(1.5, 0.7, 0.6);
teddyBow.position.set(0, 0.82, 0.27);

function makePolaroid(index, position, rotation) {
  const photo = new THREE.Group();
  photo.position.set(...position); photo.rotation.set(...rotation); hamper.add(photo);
  photo.scale.setScalar(1.2);
  roundedBlock(photo, [0.58, 0.78, 0.065], 0.025, photoFrame, [0, 0, 0], 4);
  const image = new THREE.Mesh(new THREE.PlaneGeometry(0.49, 0.5), photoMats[index]);
  image.position.set(0, 0.075, 0.035); image.castShadow = false; photo.add(image);
  const sample = index === 0 ? content.items.photo1.photo : content.items.photo2.photo;
  new THREE.TextureLoader().setCrossOrigin('anonymous').load(sample, texture => {
    texture.colorSpace = THREE.SRGBColorSpace;
    const imageAspect = texture.image.width / texture.image.height;
    if (imageAspect > 0.98) {
      texture.repeat.x = 0.98 / imageAspect;
      texture.offset.x = (1 - texture.repeat.x) / 2;
    } else {
      texture.repeat.y = imageAspect / 0.98;
      texture.offset.y = (1 - texture.repeat.y) / 2;
    }
    texture.needsUpdate = true;
    photoMats[index].map = texture;
    photoMats[index].needsUpdate = true;
  }, undefined, () => {});
  const captionLine = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.012, 0.006), gold);
  captionLine.position.set(0, -0.29, 0.037); photo.add(captionLine);
  return photo;
}
const photo1 = makePolaroid(0, [-0.82, 1.0, -0.46], [-0.42, 0.12, -0.16]);
const photo2 = makePolaroid(1, [-0.22, 0.9, -0.73], [-0.3, -0.24, 0.2]);

// Card rests at an angle across the front of the other keepsakes.
const card = new THREE.Group();
card.position.set(-0.38, 0.8, 0.43);
card.rotation.set(-1.22, 0.2, -0.16);
card.scale.setScalar(1.15);
hamper.add(card);
roundedBlock(card, [0.82, 0.58, 0.055], 0.025, photoFrame, [0, 0, 0], 4);
const cardCanvas = document.createElement('canvas'); cardCanvas.width = 512; cardCanvas.height = 360;
const cardCtx = cardCanvas.getContext('2d');
cardCtx.fillStyle = '#f6e8d7'; cardCtx.fillRect(0, 0, 512, 360);
cardCtx.strokeStyle = '#c69459'; cardCtx.lineWidth = 5; cardCtx.strokeRect(18, 18, 476, 324);
cardCtx.textAlign = 'center'; cardCtx.fillStyle = '#9c5360'; cardCtx.font = 'italic 38px Georgia'; cardCtx.fillText('Happy Birthday', 256, 150);
cardCtx.fillStyle = '#684651'; cardCtx.font = 'italic 30px Georgia'; cardCtx.fillText('Wiyona', 256, 205);
const cardTexture = new THREE.CanvasTexture(cardCanvas); cardTexture.colorSpace = THREE.SRGBColorSpace;
const cardFace = new THREE.Mesh(new THREE.PlaneGeometry(0.74, 0.5), new THREE.MeshBasicMaterial({ map: cardTexture }));
cardFace.position.z = 0.03; card.add(cardFace);

// Wine bottle lies diagonally along one side, with its shoulder, cork and label visible.
const wine = new THREE.Group();
wine.position.set(0.78, 0.58, -0.32); wine.rotation.set(0.18, 0.22, -0.3); hamper.add(wine);
wine.scale.setScalar(1.15);
const bottleGlass = new THREE.MeshPhysicalMaterial({ color: '#315a47', roughness: 0.18, metalness: 0.14, clearcoat: 0.9, clearcoatRoughness: 0.12, envMapIntensity: 1.05 });
function bottleCylinder(radiusTop, radiusBottom, height, material, y) {
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radiusTop, radiusBottom, height, 32), material);
  mesh.position.y = y; mesh.castShadow = true; mesh.receiveShadow = true; wine.add(mesh); return mesh;
}
bottleCylinder(0.145, 0.16, 0.53, bottleGlass, 0.29);
bottleCylinder(0.075, 0.145, 0.19, bottleGlass, 0.65);
bottleCylinder(0.06, 0.075, 0.24, bottleGlass, 0.865);
bottleCylinder(0.061, 0.061, 0.09, gold, 1.03);
const wineLabel = roundedBlock(wine, [0.235, 0.22, 0.012], 0.018, photoFrame, [0, 0.3, 0.157], 4);
wineLabel.rotation.x = -0.03;

// Short candle and glowing flame sit near the hamper's front-right edge.
const candle = new THREE.Group();
candle.position.set(0.78, 0.72, 0.52); candle.rotation.z = 0.08; hamper.add(candle);
candle.scale.setScalar(1.15);
const candleWax = new THREE.MeshStandardMaterial({ color: '#f4e2c8', roughness: 0.5 });
const candleBody = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.12, 0.55, 32), candleWax);
candleBody.position.y = 0.275; candleBody.castShadow = true; candle.add(candleBody);
const candleBand = new THREE.Mesh(new THREE.TorusGeometry(0.112, 0.018, 10, 32), gold);
candleBand.rotation.x = Math.PI / 2; candleBand.position.y = 0.2; candle.add(candleBand);
const wick = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.014, 0.07, 10), dark);
wick.position.y = 0.57; candle.add(wick);
const flame = new THREE.Mesh(new THREE.SphereGeometry(0.075, 20, 16), new THREE.MeshBasicMaterial({ color: '#ffbd59' }));
flame.scale.set(0.68, 1.5, 0.68); flame.position.set(0, 0.68, 0); candle.add(flame);
const candleGlow = new THREE.PointLight('#ffad55', 1.4, 2.2, 2); candleGlow.position.set(0, 0.72, 0.08); candle.add(candleGlow);
const smokePuffs = [];
for (let i = 0; i < 3; i++) {
  const puff = new THREE.Mesh(new THREE.SphereGeometry(0.055 + i * 0.012, 14, 12), new THREE.MeshBasicMaterial({ color: '#d8ceca', transparent: true, opacity: 0, depthWrite: false }));
  puff.position.set(0, 0.65 + i * 0.08, 0);
  puff.visible = false;
  candle.add(puff);
  smokePuffs.push(puff);
}
let candleFlameOut = false;
let candleBlowTime = 0;

sunflower.scale.setScalar(0.82);
const keepsakes = [
  { id: 'sunflower', root: sunflower },
  { id: 'photo1', root: photo1 },
  { id: 'photo2', root: photo2 },
  { id: 'card', root: card },
  { id: 'candle', root: candle },
  { id: 'wine', root: wine }
];
for (const item of keepsakes) {
  item.formIndex = 0;
  item.unlockedForms = new Set([0]);
  item.copy = item.id === 'sunflower'
    ? content.items.sunflower.forms[0]
    : content.items[item.id];
  item.meshes = [];
  item.home = { position: item.root.position.clone(), quaternion: item.root.quaternion.clone(), scale: item.root.scale.clone() };
  item.root.traverse(object => {
    if (object.isMesh) { object.userData.item = item; item.meshes.push(object); }
  });
}

hamper.scale.setScalar(1.16);
for (const item of keepsakes) {
  item.root.updateWorldMatrix(true, true);
  const worldCenter = new THREE.Box3().setFromObject(item.root).getCenter(new THREE.Vector3());
  item.visualCenter = item.root.worldToLocal(worldCenter);
}

// The greeting rises from inside the box as the hinged lid opens.
function makeGreetingTexture() {
  const c = document.createElement('canvas');
  c.width = 2048;
  c.height = 512;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, c.width, c.height);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = 'italic 150px Georgia, serif';
  ctx.lineJoin = 'round';
  ctx.lineWidth = 8;
  ctx.strokeStyle = 'rgba(83,40,49,.66)';
  ctx.strokeText('Happy Birthday Mbuy', 1024, 256);
  ctx.shadowColor = '#ffdc9f';
  ctx.shadowBlur = 30;
  ctx.fillStyle = '#fff1cf';
  ctx.fillText('Happy Birthday Mbuy', 1024, 256);
  const texture = new THREE.CanvasTexture(c);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = Math.min(renderer.capabilities.getMaxAnisotropy(), 8);
  return texture;
}
const greeting = new THREE.Mesh(
  new THREE.PlaneGeometry(5.2, 1.3),
  new THREE.MeshBasicMaterial({ map: makeGreetingTexture(), transparent: true, opacity: 0.2, depthWrite: false, toneMapped: false })
);
greeting.position.set(0, 1.18, 0.05);
greeting.scale.setScalar(0.52);
scene.add(greeting);

// Muted gray ground continues the requested gray-to-sunset transition at the horizon.
const ground = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), new THREE.ShadowMaterial({ color: '#343b45', opacity: 0.2 }));
ground.rotation.x = -Math.PI / 2;
ground.position.y = 0.005;
ground.receiveShadow = true;
scene.add(ground);

const memoryUI = document.querySelector('#memory-ui');
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
const allItemMeshes = keepsakes.flatMap(item => item.meshes);
let lidOpen = false;
let lidProgress = 0;
let activeItem = null;
let hoveredItem = null;
let pointerState = null;
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function escapeHtml(value = '') {
  return value.replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[character]));
}
function getItemAt(event, meshes = allItemMeshes) {
  const rect = canvas.getBoundingClientRect();
  pointer.set(((event.clientX - rect.left) / rect.width) * 2 - 1, -((event.clientY - rect.top) / rect.height) * 2 + 1);
  raycaster.setFromCamera(pointer, camera);
  scene.updateMatrixWorld(true);
  const hit = raycaster.intersectObjects(meshes, false)[0];
  return hit?.object.userData.item ?? null;
}
function getLidAt(event) {
  const rect = canvas.getBoundingClientRect();
  pointer.set(((event.clientX - rect.left) / rect.width) * 2 - 1, -((event.clientY - rect.top) / rect.height) * 2 + 1);
  raycaster.setFromCamera(pointer, camera);
  scene.updateMatrixWorld(true);
  return raycaster.intersectObjects(lidMeshes, false).length > 0;
}
function setSunflowerForm(item, formIndex) {
  if (item.id !== 'sunflower') return;
  const forms = content.items.sunflower.forms;
  if (!Number.isInteger(formIndex) || formIndex < 0 || formIndex >= forms.length || !item.unlockedForms.has(formIndex)) return;
  item.formIndex = formIndex;
  item.copy = forms[item.formIndex];
  sunflowerBaseParts.forEach(part => { part.visible = item.formIndex === 0; });
  sunflower.children.forEach(child => {
    if (child === bagForm || child === jewelryForm || child === teddyForm) child.visible = false;
  });
  const nextForm = [bagForm, teddyForm, jewelryForm][item.formIndex - 1];
  if (nextForm) nextForm.visible = true;
}
function toggleLid() {
  if (activeItem) closeItem();
  lidOpen = !lidOpen;
}
function panelMarkup(item) {
  const copy = item.copy;
  const paragraphs = escapeHtml(copy.body).replaceAll('\n', '<br>');
  const isWine = item.id === 'wine';
  const isCandle = item.id === 'candle';
  const isSunflower = item.id === 'sunflower';
  const detail = isWine ? `<div class="invitation-details"><strong>${escapeHtml(copy.restaurant)}</strong><span>${escapeHtml(copy.date)} · ${escapeHtml(copy.time)}</span><span>${escapeHtml(copy.location)}</span><small>${escapeHtml(copy.note)}</small></div>` : '';
  const candleForm = isCandle ? `<form id="wish-form" class="keepsake-form"><label for="wish-input">Your birthday wish</label><textarea id="wish-input" rows="3" required maxlength="1000" placeholder="Make a wish…"></textarea><button class="memory-action" type="submit">Blow the candle ✨</button><p id="wish-status" class="form-status" aria-live="polite"></p></form>` : '';
  const inviteForm = isWine ? `<div id="invite-response" class="keepsake-form"><div class="response-buttons"><button class="memory-action" type="button" data-invite-choice="accepted" aria-pressed="false">Yes, I’d love to</button><button class="memory-action secondary" type="button" data-invite-choice="declined" aria-pressed="false">Maybe later</button></div><p id="invite-status" class="form-status" aria-live="polite"></p></div>` : '';
  const formPicker = isSunflower ? `<div class="keepsake-picker" aria-label="Choose a sunflower form">
    <span>Answer each question to unlock its keepsake</span>
    <div class="keepsake-picker-buttons">
      ${content.items.sunflower.forms.map((form, index) => {
        const locked = !item.unlockedForms.has(index);
        const label = form.eyebrow.split('·')[1].trim();
        return `<button class="keepsake-choice${index === item.formIndex ? ' selected' : ''}${locked ? ' locked' : ''}" type="button" data-sunflower-form="${index}" aria-pressed="${index === item.formIndex}" aria-label="${locked ? `Locked ${label}; enter password to unlock` : label}">${escapeHtml(label)}</button>`;
      }).join('')}
    </div>
    ${Number.isInteger(item.pendingFormIndex) ? (() => {
      const form = content.items.sunflower.forms[item.pendingFormIndex];
      return `<form id="form-password" class="keepsake-form" data-form-index="${item.pendingFormIndex}">
        <label for="form-password-input">${escapeHtml(form.passwordPrompt)}</label>
        <input id="form-password-input" type="password" required pattern="[A-Za-z0-9]+" autocomplete="current-password" aria-describedby="form-password-status">
        <button class="memory-action" type="submit">Unlock</button>
        <p id="form-password-status" class="form-status" aria-live="polite"></p>
      </form>`;
    })() : ''}
  </div>` : '';
  return `<section class="memory-panel" role="dialog" aria-modal="true" aria-labelledby="memory-title">
    <button class="memory-close" type="button" aria-label="Close keepsake">×</button>
    <p class="memory-eyebrow">${escapeHtml(copy.eyebrow || 'A LITTLE KEEPSAKE')}</p>
    <h2 id="memory-title">${escapeHtml(copy.title)}</h2>
    ${formPicker}
    ${detail}
    <p class="memory-copy">${paragraphs}</p>
    ${candleForm}${inviteForm}
    <p class="memory-signoff">With love, ${escapeHtml(content.sender)} <span>♥</span></p>
  </section>`;
}
function renderPanel(item) {
  memoryUI.innerHTML = panelMarkup(item);
  memoryUI.querySelector('.memory-close').addEventListener('click', closeItem);
  memoryUI.querySelectorAll('[data-sunflower-form]').forEach(button => {
    button.addEventListener('click', () => {
      const formIndex = Number(button.dataset.sunflowerForm);
      if (!item.unlockedForms.has(formIndex)) {
        item.pendingFormIndex = formIndex;
        renderPanel(item);
        memoryUI.querySelector('#form-password-input').focus();
        return;
      }
      setSunflowerForm(item, formIndex);
      item.pendingFormIndex = null;
      renderPanel(item);
      memoryUI.querySelector(`[data-sunflower-form="${item.formIndex}"]`)?.focus();
    });
  });
  bindPanelForm(item);
}
function bindPanelForm(item) {
  if (item.id === 'sunflower') {
    const form = memoryUI.querySelector('#form-password');
    if (form) {
      form.addEventListener('submit', event => {
        event.preventDefault();
        const input = form.querySelector('#form-password-input');
        if (!input.reportValidity()) return;
        const formIndex = Number(form.dataset.formIndex);
        const targetForm = content.items.sunflower.forms[formIndex];
        const status = form.querySelector('#form-password-status');
        if (input.value !== targetForm.password) {
          status.textContent = 'That answer did not match. Please try again.';
          input.select();
          return;
        }
        item.unlockedForms.add(formIndex);
        setSunflowerForm(item, formIndex);
        item.pendingFormIndex = null;
        renderPanel(item);
        memoryUI.querySelector(`[data-sunflower-form="${item.formIndex}"]`)?.focus();
      });
    }
  }
  if (item.id === 'candle') {
    const form = memoryUI.querySelector('#wish-form');
    form.addEventListener('submit', event => {
      event.preventDefault();
      const input = form.querySelector('#wish-input');
      const wish = input.value.trim();
      if (!wish) { input.setCustomValidity('Please write a wish first.'); input.reportValidity(); return; }
      input.setCustomValidity('');
      const date = new Date();
      const text = `Birthday wish · ${date.toLocaleString()}\n\n${wish}\n`;
      const url = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' }));
      const download = document.createElement('a');
      download.href = url;
      download.download = 'my-birthday-wish.txt';
      document.body.appendChild(download); download.click(); download.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      candleFlameOut = true;
      candleBlowTime = clock.elapsedTime;
      smokePuffs.forEach((puff, index) => {
        puff.position.set(0, 0.64 + index * 0.035, 0);
        puff.scale.setScalar(0.55 + index * 0.12);
        puff.material.opacity = 0.62 - index * 0.1;
        puff.visible = true;
      });
      form.querySelector('button[type="submit"]').disabled = true;
      form.querySelector('#wish-status').textContent = 'Your wish has been made ✨';
    });
  }
  if (item.id === 'wine') {
    const buttons = [...memoryUI.querySelectorAll('[data-invite-choice]')];
    const status = memoryUI.querySelector('#invite-status');
    buttons.forEach(button => {
      button.addEventListener('click', () => {
        const accepted = button.dataset.inviteChoice === 'accepted';
        buttons.forEach(choice => {
          choice.setAttribute('aria-pressed', String(choice === button));
        });
        status.textContent = accepted
          ? 'Wonderful! I can’t wait to celebrate with you 💕'
          : 'No worries. Maybe another time 💌';
      });
    });
  }
}
function openItem(item) {
  if (activeItem) closeItem();
  item.root.updateWorldMatrix(true, true);
  scene.attach(item.root);
  item.root.userData.returning = false;
  const targetQuaternion = camera.quaternion.clone();
  const targetScale = item.id === 'photo1' || item.id === 'photo2' ? 2.35 : 1.72;
  const viewOffset = window.innerWidth < 760
    ? new THREE.Vector3(-0.8, 0.75, -5.4)
    : new THREE.Vector3(-2.05, 0.05, -6.2);
  const visualCenter = camera.localToWorld(viewOffset);
  const modelOffset = item.visualCenter.clone().multiplyScalar(targetScale).applyQuaternion(targetQuaternion);
  item.root.quaternion.copy(targetQuaternion);
  item.root.scale.setScalar(targetScale);
  item.root.position.copy(visualCenter.sub(modelOffset));
  activeItem = {
    item,
    root: item.root,
    dragOffset: new THREE.Euler(),
    targetQuaternion,
    targetScale,
    dragging: false
  };
  controls.enabled = false;
  canvas.style.cursor = 'grab';
  renderPanel(item);
  memoryUI.classList.add('visible');
  memoryUI.querySelector('.memory-close').focus();
}
function closeItem() {
  if (!activeItem) return;
  const { item, root } = activeItem;
  hamper.attach(root);
  root.userData.returning = true;
  root.userData.home = item.home;
  activeItem = null;
  controls.enabled = true;
  canvas.style.cursor = 'grab';
  memoryUI.classList.remove('visible');
}

canvas.addEventListener('pointerdown', event => {
  pointerState = { x: event.clientX, y: event.clientY, lastX: event.clientX, lastY: event.clientY, moved: false, rotateItem: false };
  if (activeItem) {
    pointerState.rotateItem = getItemAt(event, activeItem.item.meshes)?.id === activeItem.item.id;
    activeItem.dragging = pointerState.rotateItem;
  }
  canvas.setPointerCapture?.(event.pointerId);
});
canvas.addEventListener('pointermove', event => {
  if (activeItem && pointerState?.rotateItem) {
    const dx = event.clientX - pointerState.lastX;
    const dy = event.clientY - pointerState.lastY;
    if (Math.abs(dx) + Math.abs(dy) > 0) {
      pointerState.moved = true;
      // Horizontal drag gives an unlimited 360° turn; vertical drag tilts the keepsake.
      activeItem.dragOffset.y += dx * 0.012;
      activeItem.dragOffset.x += dy * 0.01;
    }
    pointerState.lastX = event.clientX;
    pointerState.lastY = event.clientY;
    return;
  }
  if (!activeItem) {
    const next = getItemAt(event);
    if (next !== hoveredItem) {
      hoveredItem = next;
      canvas.style.cursor = next || getLidAt(event) ? 'pointer' : 'grab';
      for (const item of keepsakes) item.root.userData.hovered = item === next;
    }
  }
});
canvas.addEventListener('pointerup', event => {
  if (!pointerState) return;
  const distance = Math.hypot(event.clientX - pointerState.x, event.clientY - pointerState.y);
  if (activeItem) {
    activeItem.dragging = false;
    if (distance < 7 && !pointerState.rotateItem) {
      const hit = getItemAt(event);
      if (hit && hit.id !== activeItem.item.id) openItem(hit);
      else if (!hit) closeItem();
    }
  } else if (distance < 7) {
    if (getLidAt(event)) {
      toggleLid();
    } else {
      const hit = getItemAt(event);
      if (hit) {
        openItem(hit);
      }
    }
  }
  pointerState = null;
});
canvas.addEventListener('pointercancel', () => { pointerState = null; if (activeItem) activeItem.dragging = false; });
window.addEventListener('keydown', event => { if (event.key === 'Escape') closeItem(); });

function resize() {
  const width = window.innerWidth;
  const height = window.innerHeight;
  renderer.setSize(width, height, false);
  camera.aspect = width / height;
  camera.position.set(width < 700 ? 5.8 : 5.1, width < 700 ? 7.8 : 6.7, width < 700 ? 11.5 : 9.3);
  camera.updateProjectionMatrix();
  if (!activeItem) controls.update();
  renderer.render(scene, camera);
}
window.addEventListener('resize', resize);
resize();

// Continuous animation keeps the sky alive and OrbitControls damping smooth.
const clock = new THREE.Clock();
function animate() {
  requestAnimationFrame(animate);
  const delta = Math.min(clock.getDelta(), 0.05);
  const elapsed = clock.elapsedTime;
  if (!activeItem) controls.update();
  sky.rotation.y += delta * 0.008;
  const lidTarget = lidOpen ? 1 : 0;
  lidProgress += (lidTarget - lidProgress) * (reducedMotion ? 0.28 : 0.1);
  lidPivot.rotation.x = -Math.PI / 2 * lidProgress;
  const greetingEase = lidProgress * lidProgress * (3 - 2 * lidProgress);
  greeting.position.y = THREE.MathUtils.lerp(1.18, 3.25, greetingEase) + (lidProgress < 0.5 && !reducedMotion ? Math.sin(elapsed * 2.5) * 0.035 : 0);
  greeting.position.z = THREE.MathUtils.lerp(0.05, 0, greetingEase);
  greeting.scale.setScalar(THREE.MathUtils.lerp(0.52, 1, greetingEase));
  greeting.material.opacity = THREE.MathUtils.lerp(0.2, 1, greetingEase);
  if (!candleFlameOut) {
    flame.visible = true;
    flame.scale.y = 1.45 + Math.sin(elapsed * 19) * 0.12 + Math.sin(elapsed * 31) * 0.055;
    flame.rotation.z = Math.sin(elapsed * 13) * 0.09;
    candleGlow.intensity = 1.2 + Math.sin(elapsed * 17) * 0.22;
  } else {
    const blowAge = elapsed - candleBlowTime;
    if (blowAge < 0.22) {
      flame.scale.y = Math.max(0.01, 1.45 * (1 - blowAge / 0.22));
      flame.rotation.z = -0.7 * (1 - blowAge / 0.22);
    } else {
      flame.visible = false;
    }
    candleGlow.intensity = Math.max(0, 1.2 * (1 - blowAge / 0.48));
    smokePuffs.forEach((puff, index) => {
      const age = blowAge - index * 0.07;
      if (age < 0 || age > 1.15) { puff.visible = false; return; }
      puff.visible = true;
      puff.position.y = 0.66 + index * 0.035 + age * (0.48 + index * 0.08);
      puff.position.x = Math.sin(age * 4 + index) * age * 0.08;
      puff.scale.setScalar(0.55 + index * 0.12 + age * 1.7);
      puff.material.opacity = Math.max(0, (0.62 - index * 0.1) * (1 - age / 1.15));
    });
  }
  greeting.quaternion.copy(camera.quaternion);

  for (const item of keepsakes) {
    const root = item.root;
    if (activeItem?.item === item) {
      const viewOffset = window.innerWidth < 760
        ? new THREE.Vector3(-0.8, 0.75, -5.4)
        : new THREE.Vector3(-2.05, 0.05, -6.2);
      const targetCenter = camera.localToWorld(viewOffset);
      if (!activeItem.dragging) {
        activeItem.dragOffset.x *= 0.92;
        activeItem.dragOffset.y *= 0.92;
        activeItem.dragOffset.z *= 0.92;
      }
      const idleTilt = reducedMotion ? new THREE.Euler() : new THREE.Euler(
        Math.sin(elapsed * 0.62) * 0.11,
        Math.sin(elapsed * 0.43) * 0.035,
        Math.sin(elapsed * 0.51) * 0.025
      );
      const dragged = new THREE.Quaternion().setFromEuler(activeItem.dragOffset);
      const idle = new THREE.Quaternion().setFromEuler(idleTilt);
      const desired = activeItem.targetQuaternion.clone().multiply(dragged).multiply(idle);
      if (activeItem.dragging) root.quaternion.copy(desired);
      else root.quaternion.slerp(desired, 0.18);
      const modelOffset = item.visualCenter.clone().multiply(root.scale).applyQuaternion(root.quaternion);
      root.position.copy(targetCenter.sub(modelOffset));
    } else if (root.userData.returning) {
      root.position.lerp(item.home.position, 0.09);
      root.quaternion.slerp(item.home.quaternion, 0.09);
      root.scale.lerp(item.home.scale, 0.09);
      if (root.position.distanceTo(item.home.position) < 0.012 && root.scale.distanceTo(item.home.scale) < 0.012) {
        root.position.copy(item.home.position);
        root.quaternion.copy(item.home.quaternion);
        root.scale.copy(item.home.scale);
        root.userData.returning = false;
      }
    } else {
      const hoverScale = root.userData.hovered ? 1.055 : 1;
      root.scale.lerp(item.home.scale.clone().multiplyScalar(hoverScale), 0.16);
    }
  }
  renderer.render(scene, camera);
}
animate();
