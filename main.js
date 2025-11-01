import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

//
// --- SCENE SETUP ---
//
const scene = new THREE.Scene();

//
// --- CAMERA ---
//
const camera = new THREE.PerspectiveCamera(
  75,
  window.innerWidth / window.innerHeight,
  0.1,
  1000
);
camera.position.set(10, 8, 10);
camera.lookAt(0, 0, 0);

//
// --- RENDERER ---
//
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setClearColor(0xffffff);
renderer.shadowMap.enabled = true;
document.getElementById('scene').appendChild(renderer.domElement);

//
// --- LIGHTS ---
//
const dirLight = new THREE.DirectionalLight(0xffffff, 1);
dirLight.position.set(10, 10, 10);
scene.add(dirLight);

const ambientLight = new THREE.AmbientLight(0xeeeeee);
scene.add(ambientLight);

//
// --- TEXTURE FUNCTIONS ---
//

// Creates a numbered texture (used for building numbers)
function createNumberTexture(text) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#f5f3f2';
  ctx.fillRect(0, 0, 256, 256);
  ctx.fillStyle = '#000000';
  ctx.font = 'bold 120px Arial';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 128, 128);
  return new THREE.CanvasTexture(canvas);
}

// Creates a label texture (auto fits text for the restaurant roof)
function createLabelTexture(text) {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#f5f3f2';
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // shrink font size until it fits
  let size = 120;
  do {
    ctx.clearRect(0, 0, c.width, c.height);
    ctx.fillStyle = '#f5f3f2';
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.fillStyle = '#000';
    ctx.font = `bold ${size}px Arial`;
    size -= 4;
  } while (ctx.measureText(text).width > 220 && size > 28);

  ctx.fillText(text, 128, 128);

  const tex = new THREE.CanvasTexture(c);
  tex.minFilter = THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.anisotropy = 4;
  return tex;
}

//
// --- MATERIALS ---
//
const mat301 = new THREE.MeshStandardMaterial({ map: createNumberTexture('301') });
const mat302 = new THREE.MeshStandardMaterial({ map: createNumberTexture('302') });
const mat801 = new THREE.MeshStandardMaterial({ map: createNumberTexture('801'), color: 0x319aeb });
const matGrass = new THREE.MeshStandardMaterial({ color: 0x2cd159 });
const matRoad = new THREE.MeshStandardMaterial({ color: 0x454745 });
const matTrunk = new THREE.MeshStandardMaterial({ color: 0x8B4513 });
const matCrown = new THREE.MeshStandardMaterial({ color: 0x0a6b0a });
const matLeaf = new THREE.MeshStandardMaterial({ color: 0x228B22 });

//
// --- GEOMETRIES ---
//
const boxS = new THREE.BoxGeometry(1, 2, 1);
const boxL = new THREE.BoxGeometry(1, 5, 1);
const roadGeo = new THREE.PlaneGeometry(1, 10);
const planeGeo = new THREE.PlaneGeometry(10, 10);

//
// --- GROUND & ROADS ---
//
const grass = new THREE.Mesh(planeGeo, matGrass);
grass.rotation.x = -Math.PI / 2;
scene.add(grass);

const road = new THREE.Mesh(roadGeo, matRoad);
road.rotation.x = -Math.PI / 2;
road.position.set(2, 0.01, 0);
scene.add(road);

const road1 = new THREE.Mesh(roadGeo, matRoad);
road1.rotation.x = -Math.PI / 2;
road1.position.set(-1.35, 0.01, 0);
road1.rotateZ(0.74);
scene.add(road1);

//
// --- BUILDINGS ---
//

// Small buildings (301, 302)
const b301 = new THREE.Mesh(boxS, mat301);
b301.rotation.x = -Math.PI / 2;
b301.position.set(3.2, 0.5, -3);
scene.add(b301);

const b302 = new THREE.Mesh(boxS, mat302);
b302.rotation.x = -Math.PI / 2;
b302.position.set(3.2, 0.5, 1);
scene.add(b302);

// Tall blue building (801)
const b801 = new THREE.Mesh(boxL, mat801);
b801.rotation.x = -Math.PI / 2;
b801.position.set(-1, 0.5, -1.9);
b801.rotateZ(0.74);
scene.add(b801);

//
// --- BIG WHITE BUILDING (RESTAURANT) ---
//
const matBigWhite = new THREE.MeshStandardMaterial({
  color: 0xededed,
  roughness: 0.9,
  metalness: 0.0
});

const bigBuilding = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), matBigWhite);
bigBuilding.scale.set(4, 1.8, 2.4);
bigBuilding.position.set(-2.2, bigBuilding.scale.y / 2, 2.2);
bigBuilding.rotation.y = 2.34;
scene.add(bigBuilding);

addEdges(bigBuilding);

// --- Restaurant text label on the roof ---
const roofTex = createLabelTexture('RESTAURANT');
const roofMat = new THREE.MeshBasicMaterial({ map: roofTex, transparent: true });

const roofLabel = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 1.1), roofMat);

// place it flush on the roof
const up = new THREE.Vector3(0, 1, 0).applyQuaternion(bigBuilding.quaternion).normalize();
const epsilon = 0.01;
const roofY = bigBuilding.scale.y * 0.5 + epsilon;
roofLabel.position.copy(bigBuilding.position).addScaledVector(up, roofY);

// orient label
const qFlat = new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, 0, 0));
roofLabel.quaternion.copy(bigBuilding.quaternion).multiply(qFlat);

// rotate to face camera
roofLabel.rotateZ(Math.PI);

scene.add(roofLabel);

//
// --- EDGE OUTLINES ---
//
function addEdges(mesh) {
  const edges = new THREE.EdgesGeometry(mesh.geometry);
  const line = new THREE.LineSegments(edges, new THREE.LineBasicMaterial({ color: mesh.material.color }));
  mesh.add(line);
}
addEdges(b301);
addEdges(b302);
addEdges(b801);
addEdges(road);
addEdges(road1);

//
// --- TREES ---
//
function createTree(type = 'normal') {
  let tree;
  if (type === 'pine') {
    const trunkGeo = new THREE.CylinderGeometry(0.1, 0.1, 1);
    const trunk = new THREE.Mesh(trunkGeo, matTrunk);
    trunk.position.y = 0.5;

    const crownGeo = new THREE.ConeGeometry(0.5, 1.5, 8);
    const crown = new THREE.Mesh(crownGeo, matCrown);
    crown.position.y = 1.75;

    tree = new THREE.Group();
    tree.add(trunk);
    tree.add(crown);
  } else {
    const trunkGeo = new THREE.CylinderGeometry(0.15, 0.15, 1);
    const trunk = new THREE.Mesh(trunkGeo, matTrunk);
    trunk.position.y = 0.5;

    const crownGeo = new THREE.SphereGeometry(0.6, 12, 12);
    const crown = new THREE.Mesh(crownGeo, matLeaf);
    crown.position.y = 1.5;

    tree = new THREE.Group();
    tree.add(trunk);
    tree.add(crown);
  }
  return tree;
}

// Places trees along the vertical road
function placeTreesAlongVerticalRoad() {
  const startX = 3.2;
  const startZ = -4.5;
  const spacing = 1.7;
  const count = 6;

  for (let i = 0; i < count; i++) {
    const type = i % 2 === 0 ? 'pine' : 'normal';
    const tree = createTree(type);

    const x = startX + 1.2;
    const z = startZ + i * spacing;
    tree.position.set(x, 0, z);

    scene.add(tree);
  }
}
placeTreesAlongVerticalRoad();

//
// --- ORBIT CONTROLS ---
//
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.enableRotate = true;
controls.enablePan = true;
controls.enableZoom = true;
controls.minPolarAngle = 0;
controls.maxPolarAngle = Math.PI * 0.95;
controls.target.set(0, 0.5, 0);
controls.update();

//
// --- ANIMATION LOOP ---
//
function animate() {
  controls.update();
  renderer.render(scene, camera);
  requestAnimationFrame(animate);
}
animate();

//
// --- WINDOW RESIZE HANDLER ---
//
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});
