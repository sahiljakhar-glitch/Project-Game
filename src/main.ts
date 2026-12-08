import * as THREE from "three";
import "./style.css";

const app = document.querySelector<HTMLDivElement>("#app");
const loading = document.querySelector<HTMLDivElement>("#loading");

if (!app) throw new Error("App root was not found.");

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9bb7c2);
scene.fog = new THREE.Fog(0x9bb7c2, 45, 150);

const camera = new THREE.PerspectiveCamera(
  60,
  window.innerWidth / window.innerHeight,
  0.1,
  250,
);
camera.position.set(0, 5, 10);

const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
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
sunlight.shadow.mapSize.set(1024, 1024);
scene.add(sunlight);

// Ground and a simple mountain-valley blockout
const ground = new THREE.Mesh(
  new THREE.PlaneGeometry(220, 220),
  new THREE.MeshStandardMaterial({ color: 0x657451, roughness: 1 }),
);
ground.rotation.x = -Math.PI / 2;
ground.receiveShadow = true;
scene.add(ground);

const hillMaterial = new THREE.MeshStandardMaterial({ color: 0x687b70, roughness: 1 });
for (let i = 0; i < 18; i++) {
  const height = 10 + Math.random() * 19;
  const hill = new THREE.Mesh(
    new THREE.ConeGeometry(9 + Math.random() * 10, height, 5),
    hillMaterial,
  );
  hill.position.set((Math.random() - 0.5) * 150, height / 2 - 1, -35 - Math.random() * 95);
  hill.rotation.y = Math.random() * Math.PI;
  hill.castShadow = true;
  hill.receiveShadow = true;
  scene.add(hill);
}

// Trail blockout
const trail = new THREE.Mesh(
  new THREE.PlaneGeometry(12, 130),
  new THREE.MeshStandardMaterial({ color: 0x82765d, roughness: 1 }),
);
trail.rotation.x = -Math.PI / 2;
trail.position.set(0, 0.025, -35);
scene.add(trail);

// Temporary 4x4 vehicle blockout — replace with a GLB model later.
const vehicle = new THREE.Group();
const bodyMaterial = new THREE.MeshStandardMaterial({ color: 0x263f43, metalness: 0.25, roughness: 0.55 });
const body = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.8, 3.8), bodyMaterial);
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
vehicle.position.set(0, 0, 12);
scene.add(vehicle);

// Basic prototype input. Real suspension and vehicle physics will be added with Rapier.
const pressed = new Set<string>();
const touchPressed = new Set<string>();
const keyMap: Record<string, string> = {
  w: "forward", ArrowUp: "forward",
  s: "back", ArrowDown: "back",
  a: "left", ArrowLeft: "left",
  d: "right", ArrowRight: "right",
};

window.addEventListener("keydown", (event) => {
  const control = keyMap[event.key] ?? keyMap[event.key.toLowerCase()];
  if (control) {
    event.preventDefault();
    pressed.add(control);
  }
});
window.addEventListener("keyup", (event) => {
  const control = keyMap[event.key] ?? keyMap[event.key.toLowerCase()];
  if (control) pressed.delete(control);
});
window.addEventListener("blur", () => pressed.clear());

document.querySelectorAll<HTMLButtonElement>("[data-control]").forEach((button) => {
  const control = button.dataset.control;
  if (!control) return;
  const down = (event: Event) => { event.preventDefault(); touchPressed.add(control); };
  const up = () => touchPressed.delete(control);
  button.addEventListener("pointerdown", down);
  button.addEventListener("pointerup", up);
  button.addEventListener("pointerleave", up);
  button.addEventListener("pointercancel", up);
});

const clock = new THREE.Clock();
let speed = 0;
let steering = 0;

function animate() {
  requestAnimationFrame(animate);
  const delta = Math.min(clock.getDelta(), 0.04);
  const active = (control: string) => pressed.has(control) || touchPressed.has(control);

  if (active("forward")) speed = Math.min(speed + delta * 5, 12);
  else if (active("back")) speed = Math.max(speed - delta * 7, -5);
  else speed *= Math.pow(0.94, delta * 60);

  const steerTarget = (active("left") ? 1 : 0) - (active("right") ? 1 : 0);
  steering = THREE.MathUtils.damp(steering, steerTarget, 7, delta);

  vehicle.rotation.y += steering * speed * delta * 0.035;
  vehicle.position.x += Math.sin(vehicle.rotation.y) * speed * delta;
  vehicle.position.z += Math.cos(vehicle.rotation.y) * speed * delta;

  for (const wheel of wheels) wheel.rotation.x += speed * delta * 0.8;

  const cameraOffset = new THREE.Vector3(0, 5, 10).applyAxisAngle(
    new THREE.Vector3(0, 1, 0),
    vehicle.rotation.y,
  );
  const cameraTarget = vehicle.position.clone().add(cameraOffset);
  camera.position.lerp(cameraTarget, 1 - Math.exp(-4 * delta));
  camera.lookAt(vehicle.position.x, vehicle.position.y + 1, vehicle.position.z - 1);

  renderer.render(scene, camera);
}

window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
});

if (loading) loading.remove();
animate();