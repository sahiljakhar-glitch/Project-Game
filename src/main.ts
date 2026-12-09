import * as THREE from "three";
import "./style.css";

const app = document.querySelector<HTMLDivElement>("#app");
const loading = document.querySelector<HTMLDivElement>("#loading");
const timerLabel = document.querySelector<HTMLSpanElement>("#mission-timer")!;
const progressLabel = document.querySelector<HTMLSpanElement>("#mission-progress")!;
const stateLabel = document.querySelector<HTMLDivElement>("#mission-state")!;
const resultPanel = document.querySelector<HTMLDivElement>("#mission-result")!;
const resultTitle = document.querySelector<HTMLHeadingElement>("#mission-result-title")!;
const resultMessage = document.querySelector<HTMLParagraphElement>("#mission-result-message")!;
const restartButton = document.querySelector<HTMLButtonElement>("#restart-mission");

if (!app) throw new Error("App root was not found.");
if (!timerLabel || !progressLabel || !stateLabel || !resultPanel || !resultTitle || !resultMessage || !restartButton) {
  throw new Error("Mission HUD elements are missing.");
}

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9bb7c2);
scene.fog = new THREE.Fog(0x9bb7c2, 45, 150);

const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 250);
camera.position.set(0, 5, 10);

const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, window.innerWidth < 700 ? 1.35 : 1.75));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.1;
app.prepend(renderer.domElement);

// Lighting
scene.add(new THREE.HemisphereLight(0xe2f2ff, 0x536044, 2.0));
const sunlight = new THREE.DirectionalLight(0xffedcf, 3.0);
sunlight.position.set(-25, 40, 20);
sunlight.castShadow = true;
sunlight.shadow.mapSize.set(window.innerWidth < 700 ? 768 : 1536, window.innerWidth < 700 ? 768 : 1536);
scene.add(sunlight);

// Mountain-valley environment: layered terrain, road shoulders, cliffs and vegetation.
const ground = new THREE.Mesh(
  new THREE.PlaneGeometry(240, 240),
  new THREE.MeshStandardMaterial({ color: 0x526746, roughness: 1 }),
);
ground.rotation.x = -Math.PI / 2;
ground.position.y = -0.16;
ground.receiveShadow = true;
scene.add(ground);

// Rolling terrain banks. The playable trail stays level for this prototype.
const terrainMaterial = new THREE.MeshStandardMaterial({ color: 0x71805c, roughness: 1 });
const terrainDarkMaterial = new THREE.MeshStandardMaterial({ color: 0x536452, roughness: 1 });
function addRidge(x: number, z: number, width: number, height: number, depth: number, material: THREE.Material): void {
  const ridge = new THREE.Mesh(new THREE.ConeGeometry(width, height, 7, 3), material);
  ridge.position.set(x, height * 0.43 - 0.1, z);
  ridge.scale.z = depth / width;
  ridge.rotation.y = (x * 0.07 + z * 0.013) % Math.PI;
  ridge.castShadow = true;
  ridge.receiveShadow = true;
  scene.add(ridge);
}
for (let i = 0; i < 24; i++) {
  const side = i % 2 === 0 ? -1 : 1;
  const z = -10 - Math.floor(i / 2) * 9.5;
  const x = side * (17 + (i % 3) * 5);
  addRidge(x, z, 11 + (i % 4) * 2.5, 15 + (i % 5) * 3.5, 19 + (i % 3) * 4, i % 3 === 0 ? terrainDarkMaterial : terrainMaterial);
}

// Road shoulders and layered compacted dirt track.
const shoulderMaterial = new THREE.MeshStandardMaterial({ color: 0x8a8066, roughness: 1 });
const roadMaterial = new THREE.MeshStandardMaterial({ color: 0x665743, roughness: 1 });
const roadBase = new THREE.Mesh(new THREE.PlaneGeometry(15.5, 138), shoulderMaterial);
roadBase.rotation.x = -Math.PI / 2;
roadBase.position.set(0, 0.012, -35);
roadBase.receiveShadow = true;
scene.add(roadBase);
const trail = new THREE.Mesh(new THREE.PlaneGeometry(11.8, 138), roadMaterial);
trail.rotation.x = -Math.PI / 2;
trail.position.set(0, 0.027, -35);
trail.receiveShadow = true;
scene.add(trail);

// Subtle wheel-worn strips add material variation without expensive textures.
const rutMaterial = new THREE.MeshStandardMaterial({ color: 0x514632, roughness: 1 });
for (const x of [-0.72, 0.72]) {
  const rut = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 136), rutMaterial);
  rut.rotation.x = -Math.PI / 2;
  rut.position.set(x, 0.034, -35);
  scene.add(rut);
}

// Reproducible lightweight environment props. Instancing keeps draw calls low on mobile.
let seed = 82471;
const random = () => {
  seed = (seed * 16807) % 2147483647;
  return (seed - 1) / 2147483646;
};
const rockGeometry = new THREE.DodecahedronGeometry(1, 0);
const rockMaterials = [
  new THREE.MeshStandardMaterial({ color: 0x77776c, roughness: 1 }),
  new THREE.MeshStandardMaterial({ color: 0x5e665e, roughness: 1 }),
  new THREE.MeshStandardMaterial({ color: 0x93866f, roughness: 1 }),
];
const rockCount = 72;
const rocks = rockMaterials.map((material) => {
  const mesh = new THREE.InstancedMesh(rockGeometry, material, Math.ceil(rockCount / rockMaterials.length));
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  scene.add(mesh);
  return mesh;
});
const dummy = new THREE.Object3D();
const rockCounters = [0, 0, 0];
for (let i = 0; i < rockCount; i++) {
  const side = random() < 0.5 ? -1 : 1;
  const x = side * (7.8 + random() * 13);
  const z = 18 - random() * 122;
  const scale = 0.25 + random() * 1.15;
  const materialIndex = i % rockMaterials.length;
  dummy.position.set(x, scale * 0.42, z);
  dummy.rotation.set(random() * 0.5, random() * Math.PI, random() * 0.35);
  dummy.scale.set(scale * (0.8 + random() * 0.5), scale * 0.65, scale);
  dummy.updateMatrix();
  rocks[materialIndex].setMatrixAt(rockCounters[materialIndex]++, dummy.matrix);
}
rocks.forEach((mesh) => { mesh.instanceMatrix.needsUpdate = true; });

// Stylised mountain pines using instanced trunks and layered foliage.
const treeCount = 54;
const trunkGeometry = new THREE.CylinderGeometry(0.12, 0.2, 1.5, 5);
const foliageGeometry = new THREE.ConeGeometry(1, 2.6, 6);
const trunkMesh = new THREE.InstancedMesh(
  trunkGeometry,
  new THREE.MeshStandardMaterial({ color: 0x574633, roughness: 1 }),
  treeCount,
);
const foliageMesh = new THREE.InstancedMesh(
  foliageGeometry,
  new THREE.MeshStandardMaterial({ color: 0x294d39, roughness: 1 }),
  treeCount,
);
trunkMesh.castShadow = true;
foliageMesh.castShadow = true;
for (let i = 0; i < treeCount; i++) {
  const side = random() < 0.5 ? -1 : 1;
  const x = side * (9 + random() * 22);
  const z = 16 - random() * 120;
  const height = 2.2 + random() * 2.4;
  const scale = 0.75 + random() * 0.75;
  dummy.position.set(x, height * 0.5, z);
  dummy.rotation.set(0, random() * Math.PI, 0);
  dummy.scale.set(scale, height / 1.5, scale);
  dummy.updateMatrix();
  trunkMesh.setMatrixAt(i, dummy.matrix);
  dummy.position.set(x, height + 0.8, z);
  dummy.scale.set(scale * 1.65, height / 2.6, scale * 1.65);
  dummy.updateMatrix();
  foliageMesh.setMatrixAt(i, dummy.matrix);
}
trunkMesh.instanceMatrix.needsUpdate = true;
foliageMesh.instanceMatrix.needsUpdate = true;
scene.add(trunkMesh, foliageMesh);

// Distant layered ridgelines create depth through the valley.
const farRidgeMaterial = new THREE.MeshStandardMaterial({ color: 0x87958a, roughness: 1 });
for (let i = 0; i < 9; i++) {
  const ridge = new THREE.Mesh(new THREE.ConeGeometry(23 + i * 1.4, 30 + (i % 3) * 8, 6), farRidgeMaterial);
  ridge.position.set((i - 4) * 28, 11, -112 - (i % 2) * 12);
  ridge.scale.z = 1.35;
  ridge.castShadow = false;
  scene.add(ridge);
}

// Temporary 4x4 vehicle blockout
const vehicle = new THREE.Group();
const body = new THREE.Mesh(
  new THREE.BoxGeometry(2.2, 0.8, 3.8),
  new THREE.MeshStandardMaterial({ color: 0x263f43, metalness: 0.25, roughness: 0.55 }),
);
body.position.y = 1.05;
body.castShadow = true;
vehicle.add(body);

const cabin = new THREE.Mesh(
  new THREE.BoxGeometry(1.75, 0.85, 1.8),
  new THREE.MeshStandardMaterial({ color: 0x9bb6b8, metalness: 0.15, roughness: 0.3 }),
);
cabin.position.set(0, 1.82, -0.25);
cabin.castShadow = true;
vehicle.add(cabin);

const wheelMaterial = new THREE.MeshStandardMaterial({ color: 0x171a1b, roughness: 0.95 });
const wheels: THREE.Mesh[] = [];
for (const x of [-1.12, 1.12]) {
  for (const z of [-1.25, 1.25]) {
    const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.48, 0.32, 16), wheelMaterial);
    wheel.rotation.z = Math.PI / 2;
    wheel.position.set(x, 0.55, z);
    wheel.castShadow = true;
    vehicle.add(wheel);
    wheels.push(wheel);
  }
}
const startPosition = new THREE.Vector3(0, 0, 12);
vehicle.position.copy(startPosition);
scene.add(vehicle);

// Mission gates: drive through all three checkpoints, then cross the finish.
const checkpointZ = [-14, -40, -66];
const finishZ = -94;
const gateGroups: THREE.Group[] = [];

function createGate(z: number, finish = false): THREE.Group {
  const group = new THREE.Group();
  const material = new THREE.MeshStandardMaterial({
    color: finish ? 0xe5a34c : 0x39d8c5,
    emissive: finish ? 0x6b3510 : 0x075d55,
    emissiveIntensity: 0.45,
    roughness: 0.42,
    metalness: 0.15,
  });
  const postGeometry = new THREE.BoxGeometry(0.28, 2.8, 0.28);
  for (const x of [-5.15, 5.15]) {
    const post = new THREE.Mesh(postGeometry, material);
    post.position.set(x, 1.4, 0);
    post.castShadow = true;
    group.add(post);
  }
  const beam = new THREE.Mesh(new THREE.BoxGeometry(10.6, 0.28, 0.28), material);
  beam.position.y = 2.8;
  beam.castShadow = true;
  group.add(beam);
  const groundLine = new THREE.Mesh(
    new THREE.BoxGeometry(10.2, 0.035, 0.22),
    new THREE.MeshBasicMaterial({ color: finish ? 0xffb85c : 0x64f4e2 }),
  );
  groundLine.position.y = 0.045;
  group.add(groundLine);
  group.position.z = z;
  scene.add(group);
  gateGroups.push(group);
  return group;
}

checkpointZ.forEach((z) => createGate(z));
createGate(finishZ, true);

const pressed = new Set<string>();
const touchPressed = new Set<string>();
const keyMap: Record<string, string> = {
  w: "forward", ArrowUp: "forward",
  s: "back", ArrowDown: "back",
  a: "left", ArrowLeft: "left",
  d: "right", ArrowRight: "right",
};

let speed = 0;
let steering = 0;
let nextCheckpoint = 0;
let remainingTime = 90;
let missionState: "ready" | "running" | "complete" | "failed" = "ready";
let previousZ = vehicle.position.z;

function updateHud(): void {
  timerLabel.textContent = remainingTime.toFixed(1);
  progressLabel.textContent = `${nextCheckpoint}/${checkpointZ.length}`;
  stateLabel.textContent = missionState === "ready"
    ? "READY — PRESS ACCELERATE"
    : missionState === "running"
      ? `DRIVE THROUGH CHECKPOINT ${Math.min(nextCheckpoint + 1, checkpointZ.length)}`
      : missionState === "complete" ? "MISSION COMPLETE" : "MISSION FAILED";
}

function finishMission(success: boolean, message: string): void {
  if (missionState === "complete" || missionState === "failed") return;
  missionState = success ? "complete" : "failed";
  speed = 0;
  pressed.clear();
  touchPressed.clear();
  resultTitle.textContent = success ? "MISSION COMPLETE" : "MISSION FAILED";
  resultMessage.textContent = message;
  resultPanel.hidden = false;
  updateHud();
}

function resetMission(): void {
  vehicle.position.copy(startPosition);
  vehicle.rotation.set(0, 0, 0);
  speed = 0;
  steering = 0;
  nextCheckpoint = 0;
  remainingTime = 90;
  missionState = "ready";
  previousZ = vehicle.position.z;
  pressed.clear();
  touchPressed.clear();
  resultPanel.hidden = true;
  gateGroups.forEach((gate, index) => {
    const material = (gate.children[0] as THREE.Mesh).material as THREE.MeshStandardMaterial;
    material.emissiveIntensity = index === 0 ? 1.1 : 0.45;
  });
  updateHud();
}

function beginMission(): void {
  if (missionState === "ready") {
    missionState = "running";
    updateHud();
  }
}

window.addEventListener("keydown", (event) => {
  const control = keyMap[event.key] ?? keyMap[event.key.toLowerCase()];
  if (!control) return;
  event.preventDefault();
  pressed.add(control);
  if (control === "forward" || control === "back") beginMission();
});
window.addEventListener("keyup", (event) => {
  const control = keyMap[event.key] ?? keyMap[event.key.toLowerCase()];
  if (control) pressed.delete(control);
});
window.addEventListener("blur", () => {
  pressed.clear();
  touchPressed.clear();
});

document.querySelectorAll<HTMLButtonElement>("[data-control]").forEach((button) => {
  const control = button.dataset.control;
  if (!control) return;
  const down = (event: Event) => {
    event.preventDefault();
    touchPressed.add(control);
    if (control === "forward" || control === "back") beginMission();
  };
  const up = () => touchPressed.delete(control);
  button.addEventListener("pointerdown", down);
  button.addEventListener("pointerup", up);
  button.addEventListener("pointerleave", up);
  button.addEventListener("pointercancel", up);
  button.addEventListener("lostpointercapture", up);
});

restartButton.addEventListener("click", resetMission);

const clock = new THREE.Clock();

function animate(): void {
  requestAnimationFrame(animate);
  const delta = Math.min(clock.getDelta(), 0.04);
  const active = (control: string) => pressed.has(control) || touchPressed.has(control);
  previousZ = vehicle.position.z;

  if (missionState === "running") {
    remainingTime = Math.max(0, remainingTime - delta);
    if (remainingTime <= 0) finishMission(false, "Time ran out. Restart and try the trail again.");
  }

  if (missionState === "ready" || missionState === "running") {
    if (active("forward")) speed = Math.min(speed + delta * 5, 12);
    else if (active("back")) speed = Math.max(speed - delta * 7, -5);
    else speed *= Math.pow(0.94, delta * 60);

    const steerTarget = (active("left") ? 1 : 0) - (active("right") ? 1 : 0);
    steering = THREE.MathUtils.damp(steering, steerTarget, 7, delta);

    // The vehicle's nose points along -Z, matching the trail and chase camera.
    vehicle.rotation.y += steering * speed * delta * 0.035;
    vehicle.position.x -= Math.sin(vehicle.rotation.y) * speed * delta;
    vehicle.position.z -= Math.cos(vehicle.rotation.y) * speed * delta;

    for (const wheel of wheels) wheel.rotation.x += speed * delta * 0.8;

    if (missionState === "running" && vehicle.position.z < previousZ) {
      if (nextCheckpoint < checkpointZ.length && previousZ > checkpointZ[nextCheckpoint] && vehicle.position.z <= checkpointZ[nextCheckpoint]) {
        if (Math.abs(vehicle.position.x) <= 5.0) {
          nextCheckpoint += 1;
          const activeGate = gateGroups[nextCheckpoint];
          if (activeGate) {
            const material = (activeGate.children[0] as THREE.Mesh).material as THREE.MeshStandardMaterial;
            material.emissiveIntensity = 1.1;
          }
          updateHud();
        } else {
          finishMission(false, "You missed a checkpoint gate. Restart and stay on the trail.");
        }
      } else if (previousZ > finishZ && vehicle.position.z <= finishZ) {
        if (nextCheckpoint === checkpointZ.length && Math.abs(vehicle.position.x) <= 5.0) {
          finishMission(true, `Trail completed with ${remainingTime.toFixed(1)} seconds remaining.`);
        } else {
          finishMission(false, "Reach every checkpoint before crossing the finish line.");
        }
      }
    }
  }

  const cameraOffset = new THREE.Vector3(0, 5, 10).applyAxisAngle(new THREE.Vector3(0, 1, 0), vehicle.rotation.y);
  const cameraTarget = vehicle.position.clone().add(cameraOffset);
  camera.position.lerp(cameraTarget, 1 - Math.exp(-4 * delta));
  camera.lookAt(vehicle.position.x, vehicle.position.y + 1, vehicle.position.z - 1);

  updateHud();
  renderer.render(scene, camera);
}

window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, window.innerWidth < 700 ? 1.35 : 1.75));
});

updateHud();
if (loading) loading.remove();
animate();
