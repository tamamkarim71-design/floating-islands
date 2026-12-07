
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { VRButton } from 'three/addons/webxr/VRButton.js';
import RAPIER from '@dimforge/rapier3d-compat';
import './style.css';

await RAPIER.init();

const world = new RAPIER.World({
  x: 0,
  y: -9.81,
  z: 0
});

const physicsObjects = [];

// Scene
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x87ceeb);

// Camera
const camera = new THREE.PerspectiveCamera(
  75,
  window.innerWidth / window.innerHeight,
  0.1,
  1000
);

camera.position.set(8, 12, 24);

const playerRig = new THREE.Group();
scene.add(playerRig);
playerRig.add(camera);

const desktopPosition = new THREE.Vector3();
const desktopQuaternion = new THREE.Quaternion();
const desktopTarget = new THREE.Vector3();

let currentIsland = new THREE.Vector3(0, 0, 0);

const moveSpeed = 2.5;
const islandRadius = 4.1;

let snapTurnReady = true;

// Renderer
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.xr.enabled = true;
document.body.appendChild(VRButton.createButton(renderer));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
document.body.appendChild(renderer.domElement);

// Camera controls
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;

// Lighting
const ambientLight = new THREE.AmbientLight(0xffffff, 1.5);
scene.add(ambientLight);

const sun = new THREE.DirectionalLight(0xffffff, 2);
sun.position.set(10, 20, 10);
scene.add(sun);

renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);

sun.shadow.camera.left = -30;
sun.shadow.camera.right = 30;
sun.shadow.camera.top = 30;
sun.shadow.camera.bottom = -30;
sun.shadow.camera.far = 100;

// Create floating island
function createIsland(x, y, z) {
  const island = new THREE.Group();

  // Green grass floor
  const grass = new THREE.Mesh(
    new THREE.CylinderGeometry(5, 4.5, 0.6, 8),
    new THREE.MeshStandardMaterial({
      color: 0x55aa33,
      flatShading: true
    })
  );

  island.add(grass);

  // Floating rock
  const rock = new THREE.Mesh(
    new THREE.ConeGeometry(4.5, 5, 8),
    new THREE.MeshStandardMaterial({
      color: 0x795548,
      flatShading: true
    })
  );

  rock.rotation.x = Math.PI;
  rock.position.y = -2.8;
  island.add(rock);

  island.position.set(x, y, z);
  scene.add(island);

  const groundBody = world.createRigidBody(
    RAPIER.RigidBodyDesc.fixed()
      .setTranslation(x, y, z)
  );

  const groundCollider = RAPIER.ColliderDesc
    .cylinder(0.3, 4.5);

  world.createCollider(groundCollider, groundBody);
}

// Create three islands
createIsland(0, 0, 0);
createIsland(14, 2, -5);
createIsland(-14, 4, -5);

function createPhysicsObject(x, y, z, isBall, color) {
  const geometry = isBall
    ? new THREE.SphereGeometry(0.5, 24, 24)
    : new THREE.BoxGeometry(1, 1, 1);

  const material = new THREE.MeshStandardMaterial({
    color: color
  });

  const mesh = new THREE.Mesh(geometry, material);
  scene.add(mesh);

  const body = world.createRigidBody(
    RAPIER.RigidBodyDesc.dynamic()
      .setTranslation(x, y, z)
  );

  const collider = isBall
    ? RAPIER.ColliderDesc.ball(0.5)
    : RAPIER.ColliderDesc.cuboid(0.5, 0.5, 0.5);

  collider.setRestitution(0.5);
  collider.setFriction(0.8);

  world.createCollider(collider, body);

  physicsObjects.push({ mesh, body });
}

// Island 1
createPhysicsObject(0, 6, 0, true, 0xff4444);
createPhysicsObject(2, 8, 0, false, 0xffcc00);

// Island 2
createPhysicsObject(14, 8, -5, true, 0x3366ff);
createPhysicsObject(16, 10, -5, false, 0xff8800);

// Island 3
createPhysicsObject(-14, 10, -5, true, 0xff66cc);
createPhysicsObject(-12, 12, -5, false, 0x9933ff);

function createTree(x, y, z) {
  const tree = new THREE.Group();

  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.15, 0.25, 1.5, 6),
    new THREE.MeshStandardMaterial({
      color: 0x795548
    })
  );

  trunk.position.y = 0.75;
  tree.add(trunk);

  for (let i = 0; i < 3; i++) {
    const leaves = new THREE.Mesh(
      new THREE.ConeGeometry(1.2 - i * 0.25, 1.5, 7),
      new THREE.MeshStandardMaterial({
        color: 0x228b22,
        flatShading: true
      })
    );

    leaves.position.y = 1.5 + i * 0.65;
    tree.add(leaves);
  }

  tree.position.set(x, y, z);
  scene.add(tree);
}

createTree(-2.5, 0.3, -1.5);
createTree(2, 0.3, -2.5);

createTree(11.5, 2.3, -6.5);
createTree(16, 2.3, -7.5);

createTree(-16.5, 4.3, -6.5);
createTree(-12, 4.3, -7.5);

function createCloud(x, y, z) {
  const cloud = new THREE.Group();

  for (let i = 0; i < 5; i++) {
    const part = new THREE.Mesh(
      new THREE.IcosahedronGeometry(1.5, 1),
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        flatShading: true
      })
    );

    part.position.set(
      i * 1.3,
      Math.sin(i) * 0.5,
      0
    );

    cloud.add(part);
  }

  cloud.position.set(x, y, z);
  scene.add(cloud);
}

createCloud(-20, -3, 5);
createCloud(10, -5, 8);
createCloud(-5, 9, -18);
createCloud(20, 7, -15);
createCloud(-25, 8, -20);

function createWaterfall(x, y, z) {
  const waterfall = new THREE.Mesh(
    new THREE.PlaneGeometry(1.5, 7),
    new THREE.MeshStandardMaterial({
      color: 0x44ccff,
      transparent: true,
      opacity: 0.7,
      side: THREE.DoubleSide,
      roughness: 0.2
    })
  );

  waterfall.position.set(x, y - 3.5, z);
  scene.add(waterfall);
}

createWaterfall(0, 0.3, 4.4);
createWaterfall(14, 2.3, -0.6);
createWaterfall(-14, 4.3, -0.6);

const portals = [];

function createPortal(x, y, z, color, destination) {
  const portal = new THREE.Mesh(
    new THREE.TorusGeometry(1.2, 0.15, 16, 64),
    new THREE.MeshStandardMaterial({
      color: color,
      emissive: color,
      emissiveIntensity: 2
    })
  );

  portal.rotation.x = -Math.PI / 2;
  portal.position.set(x, y, z);

  portal.userData.destination = destination;

  const center = new THREE.Mesh(
    new THREE.CircleGeometry(1.2, 32),
    new THREE.MeshBasicMaterial({
      color: color,
      transparent: true,
      opacity: 0.4,
      side: THREE.DoubleSide
    })
  );

  portal.add(center);

  scene.add(portal);
  portals.push(portal);
}

createPortal(
  0, 0.5, 3,
  0x00ccff,
  new THREE.Vector3(14, 2, -5)
);

createPortal(
  14, 2.5, -2,
  0xaa44ff,
  new THREE.Vector3(-14, 4, -5)
);

createPortal(
  -14, 4.5, -2,
  0xff9900,
  new THREE.Vector3(0, 0, 0)
);

const raycaster = new THREE.Raycaster();
const mouse = new THREE.Vector2();

function getPortal(event) {
  const rect = renderer.domElement.getBoundingClientRect();

  mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
  mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

  raycaster.setFromCamera(mouse, camera);

  const hits = raycaster.intersectObjects(portals, true);

  if (hits.length === 0) return null;

  let object = hits[0].object;

  while (object && !object.userData.destination) {
    object = object.parent;
  }

  return object;
}

renderer.domElement.addEventListener('pointermove', (event) => {
  renderer.domElement.style.cursor =
    getPortal(event) ? 'pointer' : 'default';
});

renderer.domElement.addEventListener('click', (event) => {
  if (renderer.xr.isPresenting) return;

  const portal = getPortal(event);

  if (!portal) return;

  const destination = portal.userData.destination;

  camera.position.set(
    destination.x + 7,
    destination.y + 7,
    destination.z + 10
  );

  controls.target.copy(destination);
  controls.update();

  console.log('Teleport successful!');
});

// ==========================================
// META QUEST 2 - WEBXR CONTROLS
// ==========================================

const xrRaycaster = new THREE.Raycaster();

const controllerRotation = new THREE.Matrix4();

const headPosition = new THREE.Vector3();
const forward = new THREE.Vector3();
const right = new THREE.Vector3();
const movement = new THREE.Vector3();

renderer.xr.setReferenceSpaceType('local-floor');

// Move player to an island
function teleportVR(destination) {
  currentIsland.copy(destination);

  const xrCamera = renderer.xr.getCamera();

  xrCamera.getWorldPosition(headPosition);

  playerRig.position.x +=
    destination.x - headPosition.x;

  playerRig.position.z +=
    destination.z + 1.5 - headPosition.z;

  playerRig.position.y = destination.y + 0.3;

  playerRig.updateMatrixWorld(true);
}

// Create VR controllers
function createVRController(index) {
  const controller = renderer.xr.getController(index);

  const geometry = new THREE.BufferGeometry()
    .setFromPoints([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0, 0, -1)
    ]);

  const material = new THREE.LineBasicMaterial({
    color: 0x00ffff
  });

  const laser = new THREE.Line(geometry, material);

  laser.name = 'laser';
  laser.scale.z = 20;

  controller.add(laser);

  controller.addEventListener('select', () => {

    controller.updateWorldMatrix(true, false);

    controllerRotation.identity()
      .extractRotation(controller.matrixWorld);

    xrRaycaster.ray.origin.setFromMatrixPosition(
      controller.matrixWorld
    );

    xrRaycaster.ray.direction
      .set(0, 0, -1)
      .applyMatrix4(controllerRotation)
      .normalize();

    const hits = xrRaycaster.intersectObjects(
      portals,
      true
    );

    if (hits.length === 0) return;

    let object = hits[0].object;

    while (object && !object.userData.destination) {
      object = object.parent;
    }

    if (object) {
      teleportVR(object.userData.destination);
      console.log('VR Teleport successful!');
    }
  });

  playerRig.add(controller);

  return controller;
}

const controller1 = createVRController(0);
const controller2 = createVRController(1);

// Read joystick values
function readJoystick(gamepad) {
  if (!gamepad) return { x: 0, y: 0 };

  const axes = gamepad.axes;

  const x = axes.length >= 4
    ? axes[2]
    : (axes[0] || 0);

  const y = axes.length >= 4
    ? axes[3]
    : (axes[1] || 0);

  return {
    x: Math.abs(x) > 0.15 ? x : 0,
    y: Math.abs(y) > 0.15 ? y : 0
  };
}

// VR movement
function updateVRMovement(delta) {

  const session = renderer.xr.getSession();

  if (!session) return;

  const xrCamera = renderer.xr.getCamera();

  xrCamera.getWorldPosition(headPosition);
  xrCamera.getWorldDirection(forward);

  forward.y = 0;
  forward.normalize();

  right.crossVectors(
    forward,
    new THREE.Vector3(0, 1, 0)
  ).normalize();

  for (const source of session.inputSources) {

    if (!source.gamepad) continue;

    const joystick = readJoystick(source.gamepad);

    // Left controller: walking
    if (source.handedness === 'left') {

      movement.set(0, 0, 0);

      movement.addScaledVector(
        forward,
        -joystick.y
      );

      movement.addScaledVector(
        right,
        joystick.x
      );

      if (movement.length() > 1) {
        movement.normalize();
      }

      movement.multiplyScalar(moveSpeed * delta);

      const nextX = headPosition.x + movement.x;
      const nextZ = headPosition.z + movement.z;

      const distance = Math.hypot(
        nextX - currentIsland.x,
        nextZ - currentIsland.z
      );

      // Prevent walking off the island
      if (distance <= islandRadius) {

        playerRig.position.x += movement.x;
        playerRig.position.z += movement.z;

      }
    }

    // Right controller: snap turning
    if (source.handedness === 'right') {

      if (
        Math.abs(joystick.x) > 0.7 &&
        snapTurnReady
      ) {

        const angle =
          -Math.sign(joystick.x) * Math.PI / 6;

        const pivot = headPosition.clone();

        const offset = playerRig.position
          .clone()
          .sub(pivot);

        offset.applyAxisAngle(
          new THREE.Vector3(0, 1, 0),
          angle
        );

        playerRig.position.copy(
          pivot.add(offset)
        );

        playerRig.rotation.y += angle;

        snapTurnReady = false;
      }

      if (Math.abs(joystick.x) < 0.3) {
        snapTurnReady = true;
      }
    }
  }

  playerRig.updateMatrixWorld(true);
}

// Enter VR
renderer.xr.addEventListener('sessionstart', () => {

  desktopPosition.copy(camera.position);
  desktopQuaternion.copy(camera.quaternion);
  desktopTarget.copy(controls.target);

  controls.enabled = false;

  camera.position.set(0, 0, 0);
  camera.quaternion.identity();

  playerRig.rotation.set(0, 0, 0);

  currentIsland.set(0, 0, 0);

  playerRig.position.set(0, 0.3, 1.5);

  playerRig.updateMatrixWorld(true);

  snapTurnReady = true;

  console.log('Meta Quest VR started');
});

// Exit VR
renderer.xr.addEventListener('sessionend', () => {

  playerRig.position.set(0, 0, 0);
  playerRig.rotation.set(0, 0, 0);

  camera.position.copy(desktopPosition);
  camera.quaternion.copy(desktopQuaternion);

  controls.target.copy(desktopTarget);
  controls.enabled = true;
  controls.update();

  console.log('VR session ended');
});

const clock = new THREE.Clock();
let accumulator = 0;
const timeStep = 1 / 60;

function animate() {

  const delta = Math.min(clock.getDelta(), 0.1);

  accumulator += delta;

  // Rapier Physics
  while (accumulator >= timeStep) {
    world.step();
    accumulator -= timeStep;
  }

  // Update physics objects
  physicsObjects.forEach(({ mesh, body }) => {

    mesh.position.copy(body.translation());
    mesh.quaternion.copy(body.rotation());

  });

  // Animate portals
  portals.forEach((portal, index) => {

    const scale = 1 + Math.sin(
      performance.now() * 0.003 + index
    ) * 0.08;

    portal.scale.setScalar(scale);

  });

  // VR or desktop controls
  if (renderer.xr.isPresenting) {

    updateVRMovement(delta);

  } else {

    controls.update();

  }

  renderer.render(scene, camera);
}

scene.traverse((object) => {
  if (object.isMesh) {
    object.castShadow = true;
    object.receiveShadow = true;
  }
});

renderer.setAnimationLoop(animate);

// Window resize
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});
