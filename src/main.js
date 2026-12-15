
import * as THREE from 'three';

// ==========================================
// 671 — TACTICAL OPERATIONS
// Core engine / Training prototype
// ==========================================

const sceneContainer = document.getElementById('scene');
const menu = document.getElementById('menu');
const game = document.getElementById('game');
const loadingScreen = document.getElementById('loading-screen');
const loadingProgress = document.getElementById('loading-progress');
const loadingText = document.getElementById('loading-text');

if (!sceneContainer) {
  throw new Error('671: Scene container not found.');
}

// ---------- RENDERER ----------

const renderer = new THREE.WebGLRenderer({
  antialias: false,
  powerPreference: 'high-performance'
});

renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;

sceneContainer.appendChild(renderer.domElement);

// ---------- SCENE ----------
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x77858a);
scene.fog = new THREE.FogExp2(0x899397, 0.018);

const camera = new THREE.PerspectiveCamera(
  75,
  window.innerWidth / window.innerHeight,
  0.1,
  180
);

camera.position.set(0, 5, 15);
camera.lookAt(0, 1, 0);

scene.add(camera);

// ---------- LIGHTING ----------

const ambient = new THREE.HemisphereLight(
  0xc5d6dc,
  0x343a36,
  1.8
);
scene.add(ambient);

const sun = new THREE.DirectionalLight(0xffe5c1, 2.5);
sun.position.set(-12, 22, 10);
sun.castShadow = true;
sun.shadow.mapSize.set(1024, 1024);
sun.shadow.camera.left = -35;
sun.shadow.camera.right = 35;
sun.shadow.camera.top = 35;
sun.shadow.camera.bottom = -35;
scene.add(sun);

const fill = new THREE.DirectionalLight(0x718b9b, 0.8);
fill.position.set(15, 8, -15);
scene.add(fill);

// ---------- MATERIALS ----------

const materials = {
  ground: new THREE.MeshStandardMaterial({
    color: 0x555c59,
    roughness: 0.95
  }),
  concrete: new THREE.MeshStandardMaterial({
    color: 0x737875,
    roughness: 0.9
  }),
  dark: new THREE.MeshStandardMaterial({
    color: 0x252d30,
    roughness: 0.8
  }),
  metal: new THREE.MeshStandardMaterial({
    color: 0x56636a,
    metalness: 0.65,
    roughness: 0.5
  }),
  orange: new THREE.MeshStandardMaterial({
    color: 0xb36a35,
    roughness: 0.8
  }),
  yellow: new THREE.MeshStandardMaterial({
    color: 0xd5bd4c,
    roughness: 0.8
  })
};

// ---------- OBJECT HELPERS ----------

function box(x, y, z, sx, sy, sz, material, cast = true) {
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(sx, sy, sz),
    material
  );

  mesh.position.set(x, y, z);
  mesh.castShadow = cast;
  mesh.receiveShadow = true;
  scene.add(mesh);

  return mesh;
}

function cylinder(x, y, z, radius, height, material) {
  const mesh = new THREE.Mesh(
    new THREE.CylinderGeometry(radius, radius, height, 12),
    material
  );

  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  scene.add(mesh);

  return mesh;
}

// ---------- TRAINING ARENA ----------

// Ground
box(0, -0.35, 0, 60, 0.7, 60, materials.ground, false);

// Outer walls
box(0, 3, -30, 60, 6, 1, materials.concrete);
box(0, 3, 30, 60, 6, 1, materials.concrete);
box(-30, 3, 0, 1, 6, 60, materials.concrete);
box(30, 3, 0, 1, 6, 60, materials.concrete);

// Industrial buildings
box(-18, 3, -17, 13, 6, 12, materials.dark);
box(18, 3, -19, 12, 6, 10, materials.concrete);
box(-19, 2, 17, 10, 4, 9, materials.concrete);

// Roof details
box(-18, 6.2, -17, 13.5, 0.4, 12.5, materials.metal);
box(18, 6.2, -19, 12.5, 0.4, 10.5, materials.metal);

// Shipping containers
function container(x, z, color, rotation = 0) {
  const group = new THREE.Group();

  const body = new THREE.Mesh(
    new THREE.BoxGeometry(7, 3, 3),
    new THREE.MeshStandardMaterial({
      color,
      roughness: 0.8,
      metalness: 0.3
    })
  );

  body.castShadow = true;
  body.receiveShadow = true;
  group.add(body);

  for (let i = -3; i <= 3; i += 0.5) {
    const rib = new THREE.Mesh(
      new THREE.BoxGeometry(0.08, 2.85, 0.08),
      materials.dark
    );

    rib.position.set(i, 0, 1.53);
    group.add(rib);
  }

  group.position.set(x, 1.5, z);
  group.rotation.y = rotation;
  scene.add(group);

  return group;
}

container(-10, -5, 0x435c57);
container(9, -11, 0x806344);
container(11, 9, 0x45515b, Math.PI / 2);
container(-13, 12, 0x62664d);

// Cover objects
box(-5, 1, -14, 4, 2, 3, materials.orange);
box(4, 0.8, -20, 3, 1.6, 3, materials.dark);
box(17, 1, 2, 4, 2, 4, materials.orange);
box(-17, 0.8, 4, 3, 1.6, 3, materials.metal);
box(2, 0.6, 12, 3, 1.2, 3, materials.dark);

// Metal pillars
for (let i = -2; i <= 2; i++) {
  cylinder(i * 7, 3, -27, 0.18, 6, materials.metal);
}

// Industrial light fixtures
for (let x of [-20, 0, 20]) {
  for (let z of [-20, 0, 20]) {
    const lamp = new THREE.PointLight(0xffd69a, 1.2, 12);
    lamp.position.set(x, 5, z);
    scene.add(lamp);

    box(x, 5.9, z, 1.2, 0.15, 0.5, materials.yellow, false);
  }
}

// Ground markings
const lineMaterial = new THREE.MeshBasicMaterial({
  color: 0xd2c477
});

for (let i = -20; i <= 20; i += 5) {
  const line = new THREE.Mesh(
    new THREE.BoxGeometry(0.08, 0.015, 3),
    lineMaterial
  );

  line.position.set(i, 0.015, 0);
  scene.add(line);
}

// ---------- TARGETS ----------

const targets = [];
const targetMaterial = new THREE.MeshStandardMaterial({
  color: 0xa84d36,
  roughness: 0.8
});

function createTarget(x, z) {
  const group = new THREE.Group();

  const body = new THREE.Mesh(
    new THREE.CylinderGeometry(0.38, 0.42, 1.2, 12),
    targetMaterial.clone()
  );

  body.position.y = 1.15;
  body.castShadow = true;
  group.add(body);

  const head = new THREE.Mesh(
    new THREE.SphereGeometry(0.27, 12, 10),
    new THREE.MeshStandardMaterial({ color: 0xd1b18a })
  );

  head.position.y = 1.95;
  head.castShadow = true;
  group.add(head);

  group.position.set(x, 0, z);
  scene.add(group);

  targets.push({
    group,
    body,
    head,
    alive: true,
    baseX: x
  });
}

createTarget(-8, -23);
createTarget(0, -25);
createTarget(8, -23);
createTarget(-14, -9);
createTarget(14, -12);

// ---------- FIRST-PERSON WEAPON ----------

const weapon = new THREE.Group();

const gunBody = new THREE.Mesh(
  new THREE.BoxGeometry(0.18, 0.19, 0.75),
  new THREE.MeshStandardMaterial({
    color: 0x20282c,
    metalness: 0.7,
    roughness: 0.35
  })
);

gunBody.position.set(0, 0, -0.28);
weapon.add(gunBody);

const barrel = new THREE.Mesh(
  new THREE.CylinderGeometry(0.035, 0.035, 0.45, 10),
  materials.metal
);

barrel.rotation.x = Math.PI / 2;
barrel.position.set(0, 0.04, -0.78);
weapon.add(barrel);

const grip = new THREE.Mesh(
  new THREE.BoxGeometry(0.13, 0.3, 0.17),
  materials.dark
);

grip.position.set(0, -0.21, -0.08);
grip.rotation.x = -0.2;
weapon.add(grip);

weapon.position.set(0.32, -0.3, -0.55);
camera.add(weapon);

// ---------- PLAYER ----------

const player = {
  speed: 6,
  sprintSpeed: 9,
  velocityY: 0,
  grounded: true,
  yaw: 0,
  pitch: 0,
  health: 100
};

const keys = {};
let active = false;
let sprinting = false;
let joystickX = 0;
let joystickY = 0;
let lookPointer = null;
let lastLookX = 0;
let lastLookY = 0;

camera.position.set(0, 1.7, 22);

// ---------- MOBILE HUD ----------

const mobileHUD = document.createElement('div');

mobileHUD.innerHTML = `
  <div id="move-zone">
    <div id="move-stick"></div>
  </div>
  <button id="fire-button">FIRE</button>
  <button id="jump-button">JUMP</button>
  <button id="sprint-button">RUN</button>
  <div id="ammo-counter">30 <span>/ 90</span></div>
  <div id="hit-counter">TARGETS: 0 / 5</div>
`;

mobileHUD.style.cssText = `
  position:fixed;
  inset:0;
  z-index:5;
  pointer-events:none;
  display:none;
`;

document.body.appendChild(mobileHUD);

const hudStyle = document.createElement('style');

hudStyle.textContent = `
  #move-zone {
    position:absolute;
    bottom:35px;
    left:25px;
    width:125px;
    height:125px;
    border:2px solid #ffffff66;
    border-radius:50%;
    background:#ffffff12;
    pointer-events:auto;
    touch-action:none;
  }

  #move-stick {
    position:absolute;
    width:48px;
    height:48px;
    left:36px;
    top:36px;
    border-radius:50%;
    background:#d6ff3fbb;
    border:2px solid white;
  }

  #fire-button, #jump-button, #sprint-button {
    position:absolute;
    pointer-events:auto;
    border:1px solid #ffffff88;
    background:#111a1dcc;
    color:white;
    font-weight:900;
    border-radius:50%;
    touch-action:none;
  }

  #fire-button {
    width:75px;
    height:75px;
    right:25px;
    bottom:65px;
    background:#d6ff3fdd;
    color:#101510;
  }

  #jump-button {
    width:55px;
    height:55px;
    right:115px;
    bottom:35px;
    font-size:10px;
  }

  #sprint-button {
    width:52px;
    height:52px;
    right:35px;
    bottom:155px;
    font-size:10px;
  }

  #ammo-counter {
    position:absolute;
    right:25px;
    top:25px;
    font-size:22px;
    font-weight:900;
    color:white;
  }

  #ammo-counter span {
    color:#aab2b4;
    font-size:13px;
  }

  #hit-counter {
    position:absolute;
    left:50%;
    top:25px;
    transform:translateX(-50%);
    font-size:10px;
    color:#d6ff3f;
    letter-spacing:2px;
  }

  #fire-button:active, #jump-button:active {
    transform:scale(.93);
  }
`;

document.head.appendChild(hudStyle);

const moveZone = document.getElementById('move-zone');
const moveStick = document.getElementById('move-stick');

function updateStick(x, y) {
  const max = 38;
  const length = Math.hypot(x, y);
  const scale = length > max ? max / length : 1;

  const dx = x * scale;
  const dy = y * scale;

  moveStick.style.transform =
    `translate(${dx}px, ${dy}px)`;

  joystickX = dx / max;
  joystickY = dy / max;
}

moveZone.addEventListener('pointerdown', e => {
  moveZone.setPointerCapture(e.pointerId);

  const rect = moveZone.getBoundingClientRect();
  updateStick(
    e.clientX - rect.left - rect.width / 2,
    e.clientY - rect.top - rect.height / 2
  );
});

moveZone.addEventListener('pointermove', e => {
  if (e.buttons) {
    const rect = moveZone.getBoundingClientRect();

    updateStick(
      e.clientX - rect.left - rect.width / 2,
      e.clientY - rect.top - rect.height / 2
    );
  }
});

function resetStick() {
  updateStick(0, 0);
}

moveZone.addEventListener('pointerup', resetStick);
moveZone.addEventListener('pointercancel', resetStick);

document.getElementById('sprint-button').addEventListener(
  'pointerdown',
  () => sprinting = true
);

document.getElementById('sprint-button').addEventListener(
  'pointerup',
  () => sprinting = false
);

document.getElementById('sprint-button').addEventListener(
  'pointercancel',
  () => sprinting = false
);

document.getElementById('jump-button').addEventListener(
  'pointerdown',
  jump
);

// ---------- LOOK CONTROLS ----------

renderer.domElement.addEventListener('pointerdown', e => {
  if (!active || e.pointerType === 'mouse') return;

  if (e.clientX > window.innerWidth * 0.35) {
    lookPointer = e.pointerId;
    lastLookX = e.clientX;
    lastLookY = e.clientY;
  }
});

renderer.domElement.addEventListener('pointermove', e => {
  if (!active || e.pointerId !== lookPointer) return;

  const dx = e.clientX - lastLookX;
  const dy = e.clientY - lastLookY;

  player.yaw -= dx * 0.004;
  player.pitch -= dy * 0.004;

  player.pitch = THREE.MathUtils.clamp(
    player.pitch,
    -1.2,
    1.2
  );

  lastLookX = e.clientX;
  lastLookY = e.clientY;

  camera.rotation.set(
    player.pitch,
    player.yaw,
    0,
    'YXZ'
  );
});

renderer.domElement.addEventListener('pointerup', e => {
  if (e.pointerId === lookPointer) lookPointer = null;
});

renderer.domElement.addEventListener('pointercancel', () => {
  lookPointer = null;
});

// ---------- KEYBOARD ----------

window.addEventListener('keydown', e => {
  keys[e.code] = true;

  if (e.code === 'Space') jump();

  if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') {
    sprinting = true;
  }

  if (e.code === 'KeyR') reload();
});

window.addEventListener('keyup', e => {
  keys[e.code] = false;

  if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') {
    sprinting = false;
  }
});

// Mouse look for desktop
let mouseLocked = false;

renderer.domElement.addEventListener('click', () => {
  if (active && !('ontouchstart' in window)) {
    renderer.domElement.requestPointerLock?.();
  }
});

document.addEventListener('pointerlockchange', () => {
  mouseLocked = document.pointerLockElement === renderer.domElement;
});

document.addEventListener('mousemove', e => {
  if (!active || !mouseLocked) return;

  player.yaw -= e.movementX * 0.002;
  player.pitch -= e.movementY * 0.002;

  player.pitch = THREE.MathUtils.clamp(
    player.pitch,
    -1.2,
    1.2
  );

  camera.rotation.set(
    player.pitch,
    player.yaw,
    0,
    'YXZ'
  );
});

// ---------- SHOOTING ----------

const raycaster = new THREE.Raycaster();
let ammo = 30;
let reserveAmmo = 90;
let shotCooldown = false;
let hitCount = 0;

const ammoCounter = document.getElementById('ammo-counter');
const hitCounter = document.getElementById('hit-counter');

function updateAmmo() {
  ammoCounter.innerHTML =
    `${ammo} <span>/ ${reserveAmmo}</span>`;
}

function shoot() {
  if (!active || shotCooldown) return;

  if (ammo <= 0) {
    reload();
    return;
  }

  ammo--;
  updateAmmo();

  shotCooldown = true;
  setTimeout(() => shotCooldown = false, 120);

  weapon.position.z += 0.07;

  setTimeout(() => {
    weapon.position.z = -0.55;
  }, 70);

  raycaster.setFromCamera(
    new THREE.Vector2(0, 0),
    camera
  );

  const objects = [];

  targets.forEach(target => {
    if (target.alive) {
      objects.push(target.body, target.head);
    }
  });

  const intersections = raycaster.intersectObjects(objects);

  if (intersections.length > 0) {
    const hitObject = intersections[0].object;

    const target = targets.find(t =>
      t.body === hitObject || t.head === hitObject
    );

    if (target && target.alive) {
      target.alive = false;
      target.group.visible = false;

      hitCount++;
      hitCounter.textContent =
        `TARGETS: ${hitCount} / ${targets.length}`;

      showHitMarker();
    }
  }
}

function showHitMarker() {
  const marker = document.createElement('div');

  marker.textContent = 'HIT';
  marker.style.cssText = `
    position:fixed;
    top:45%;
    left:50%;
    transform:translate(-50%,-50%);
    color:#d6ff3f;
    font-size:22px;
    font-weight:900;
    z-index:10;
    pointer-events:none;
  `;

  document.body.appendChild(marker);

  setTimeout(() => marker.remove(), 350);
}

function reload() {
  if (!active || ammo === 30 || reserveAmmo <= 0) return;

  const needed = 30 - ammo;
  const amount = Math.min(needed, reserveAmmo);

  ammo += amount;
  reserveAmmo -= amount;

  updateAmmo();
}

document.getElementById('fire-button').addEventListener(
  'pointerdown',
  e => {
    e.preventDefault();
    shoot();
  }
);

// ---------- JUMP ----------

function jump() {
  if (!active || !player.grounded) return;

  player.velocityY = 5.5;
  player.grounded = false;
}

// ---------- START / EXIT ----------

function startTraining() {
  active = true;

  menu.classList.add('hidden');
  game.classList.remove('hidden');

  game.style.background = 'transparent';
  game.style.pointerEvents = 'none';

  document.getElementById('game-message').classList.remove('hidden');

  mobileHUD.style.display = 'block';

  camera.position.set(0, 1.7, 22);
  player.yaw = 0;
  player.pitch = 0;
  camera.rotation.set(0, 0, 0);

  ammo = 30;
  reserveAmmo = 90;
  updateAmmo();

  document.getElementById('game-message').innerHTML = `
    <h2>TRAINING MODE</h2>
    <p>Training arena ready. Eliminate the targets.</p>
    <button id="begin-button" style="
      border:0;
      background:#d6ff3f;
      color:#080c0d;
      padding:14px 25px;
      font-weight:900;
      font-size:11px;
    ">BEGIN TRAINING</button>
  `;

  document.getElementById('begin-button').addEventListener(
    'click',
    () => {
      document.getElementById('game-message').classList.add('hidden');
    }
  );
}

function exitTraining() {
  active = false;

  game.classList.add('hidden');
  menu.classList.remove('hidden');

  mobileHUD.style.display = 'none';

  if (document.pointerLockElement) {
    document.exitPointerLock?.();
  }
}

document.getElementById('training-button').addEventListener(
  'click',
  startTraining
);

document.getElementById('back-button').addEventListener(
  'click',
  exitTraining
);

document.getElementById('coming-button').addEventListener(
  'click',
  () => alert('671 Multiplayer — Coming in a future development phase.')
);

// ---------- LOADING ----------

let progress = 0;

const loadingTimer = setInterval(() => {
  progress += Math.floor(Math.random() * 12) + 5;
  progress = Math.min(progress, 100);

  loadingProgress.style.width = `${progress}%`;

  if (progress < 35) {
    loadingText.textContent = 'INITIALIZING GRAPHICS...';
  } else if (progress < 70) {
    loadingText.textContent = 'LOADING ENVIRONMENT...';
  } else {
    loadingText.textContent = 'PREPARING OPERATIONS...';
  }

  if (progress >= 100) {
    clearInterval(loadingTimer);

    setTimeout(() => {
      loadingScreen.style.opacity = '0';

      setTimeout(() => {
        loadingScreen.classList.add('hidden');
        menu.classList.remove('hidden');
      }, 700);
    }, 350);
  }
}, 100);

// ---------- MOVEMENT ----------

const clock = new THREE.Clock();

function updatePlayer(delta) {
  if (!active) return;

  const forward =
    (keys['KeyW'] || keys['ArrowUp'] ? 1 : 0) -
    (keys['KeyS'] || keys['ArrowDown'] ? 1 : 0) -
    joystickY;

  const sideways =
    (keys['KeyD'] || keys['ArrowRight'] ? 1 : 0) -
    (keys['KeyA'] || keys['ArrowLeft'] ? 1 : 0) +
    joystickX;

  const direction = new THREE.Vector3(
    sideways,
    0,
    -forward
  );

  if (direction.lengthSq() > 1) {
    direction.normalize();
  }

  const speed = sprinting ? player.sprintSpeed : player.speed;

  const forwardVector = new THREE.Vector3(
    -Math.sin(player.yaw),
    0,
    -Math.cos(player.yaw)
  );

  const rightVector = new THREE.Vector3(
    Math.cos(player.yaw),
    0,
    -Math.sin(player.yaw)
  );

  camera.position.addScaledVector(
    forwardVector,
    -direction.z * speed * delta
  );

  camera.position.addScaledVector(
    rightVector,
    direction.x * speed * delta
  );

  // Gravity
  player.velocityY -= 12 * delta;
  camera.position.y += player.velocityY * delta;

  if (camera.position.y <= 1.7) {
    camera.position.y = 1.7;
    player.velocityY = 0;
    player.grounded = true;
  }

  // Arena boundaries
  camera.position.x = THREE.MathUtils.clamp(
    camera.position.x,
    -27,
    27
  );

  camera.position.z = THREE.MathUtils.clamp(
    camera.position.z,
    -27,
    27
  );

  // Weapon movement
  const moving = direction.lengthSq() > 0.01;

  if (moving) {
    weapon.position.y =
      -0.3 + Math.sin(performance.now() * 0.012) * 0.012;
  } else {
    weapon.position.y =
      -0.3 + Math.sin(performance.now() * 0.002) * 0.004;
  }
}

// ---------- RESPONSIVE ----------

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();

  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
});

// ---------- GAME LOOP ----------

function animate() {
  const delta = Math.min(clock.getDelta(), 0.05);

  updatePlayer(delta);

  // Gentle idle movement in menu
  if (!active) {
    camera.position.x +=
      (Math.sin(performance.now() * 0.00015) * 0.025 -
      camera.position.x) * delta * 0.15;
  }

  renderer.render(scene, camera);
}

renderer.setAnimationLoop(animate);

console.log('671 Tactical Operations initialized.');
