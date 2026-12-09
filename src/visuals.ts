import * as THREE from "three";

function makeGroundTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 512;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas texture context unavailable");
  ctx.fillStyle = "#77765c";
  ctx.fillRect(0, 0, 512, 512);
  let seed = 9137;
  const rand = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  for (let i = 0; i < 18000; i++) {
    const shade = Math.floor(65 + rand() * 90);
    ctx.fillStyle = `rgba(${shade},${shade - 4},${shade - 18},${0.08 + rand() * 0.22})`;
    const size = 1 + rand() * 4;
    ctx.fillRect(rand() * 512, rand() * 512, size, size);
  }
  for (let i = 0; i < 90; i++) {
    ctx.strokeStyle = `rgba(48,55,40,${0.025 + rand() * 0.04})`;
    ctx.lineWidth = 1 + rand() * 3;
    ctx.beginPath();
    const x = rand() * 512, y = rand() * 512;
    ctx.moveTo(x, y);
    ctx.bezierCurveTo(x + rand() * 80, y + rand() * 80, x - rand() * 80, y + rand() * 80, x + rand() * 120 - 60, y + rand() * 120 - 60);
    ctx.stroke();
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(9, 9);
  texture.anisotropy = 4;
  return texture;
}

function makeRoadTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 1024;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Road texture context unavailable");
  ctx.fillStyle = "#766044";
  ctx.fillRect(0, 0, 256, 1024);
  let seed = 7129;
  const rand = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  for (let i = 0; i < 19000; i++) {
    const v = Math.floor(65 + rand() * 90);
    ctx.fillStyle = `rgba(${v},${v * 0.78},${v * 0.53},${0.08 + rand() * 0.2})`;
    const x = rand() * 256, y = rand() * 1024;
    ctx.fillRect(x, y, 1 + rand() * 3, 1 + rand() * 5);
  }
  for (const x of [45, 210]) {
    ctx.strokeStyle = "rgba(43,35,25,0.16)";
    ctx.lineWidth = 13;
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + 8, 1024); ctx.stroke();
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(1, 1);
  texture.anisotropy = 4;
  return texture;
}

/** Adds material detail and dense, low-cost ground cover around the playable trail. */
export function applyVisualUpgrade(scene: THREE.Scene, mobile: boolean): void {
  const groundTexture = makeGroundTexture();
  const roadTexture = makeRoadTexture();

  scene.traverse((object) => {
    if (!(object instanceof THREE.Mesh)) return;
    const material = object.material;
    if (!(material instanceof THREE.MeshStandardMaterial)) return;
    if (material.color.getHex() === 0x526746) {
      material.map = groundTexture;
      material.color.setHex(0xffffff);
      material.needsUpdate = true;
    }
    if (material.color.getHex() === 0x665743) {
      material.map = roadTexture;
      material.color.setHex(0xffffff);
      material.roughness = 1;
      material.needsUpdate = true;
    }
  });

  let seed = 44921;
  const random = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  const count = mobile ? 900 : 1800;
  const grassGeometry = new THREE.ConeGeometry(0.09, 0.48, 4);
  const grassMaterials = [
    new THREE.MeshStandardMaterial({ color: 0x65764a, roughness: 1 }),
    new THREE.MeshStandardMaterial({ color: 0x87905b, roughness: 1 }),
    new THREE.MeshStandardMaterial({ color: 0x4e6844, roughness: 1 }),
  ];
  const grass = grassMaterials.map((material) => {
    const mesh = new THREE.InstancedMesh(grassGeometry, material, Math.ceil(count / 3));
    mesh.castShadow = false;
    mesh.receiveShadow = true;
    scene.add(mesh);
    return mesh;
  });
  const dummy = new THREE.Object3D();
  const used = [0, 0, 0];
  for (let i = 0; i < count; i++) {
    const side = random() < 0.5 ? -1 : 1;
    const x = side * (7.7 + random() * 19);
    const z = 17 - random() * 122;
    const height = 0.55 + random() * 0.9;
    dummy.position.set(x, height * 0.22, z);
    dummy.rotation.set((random() - 0.5) * 0.2, random() * Math.PI, (random() - 0.5) * 0.2);
    dummy.scale.set(0.7 + random() * 1.5, height, 0.7 + random() * 1.5);
    dummy.updateMatrix();
    const index = i % 3;
    grass[index].setMatrixAt(used[index]++, dummy.matrix);
  }
  grass.forEach((mesh) => { mesh.instanceMatrix.needsUpdate = true; });

  // Low-poly scrub clusters soften the transition between road shoulders and hills.
  const shrubGeometry = new THREE.IcosahedronGeometry(0.55, 1);
  const shrubMaterials = [
    new THREE.MeshStandardMaterial({ color: 0x526b43, roughness: 1 }),
    new THREE.MeshStandardMaterial({ color: 0x718052, roughness: 1 }),
  ];
  const shrubs = shrubMaterials.map((material) => {
    const mesh = new THREE.InstancedMesh(shrubGeometry, material, mobile ? 70 : 130);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    scene.add(mesh);
    return mesh;
  });
  const shrubUsed = [0, 0];
  for (let i = 0; i < (mobile ? 140 : 260); i++) {
    const side = random() < 0.5 ? -1 : 1;
    const scale = 0.45 + random() * 1.05;
    dummy.position.set(side * (8.5 + random() * 18), scale * 0.42, 15 - random() * 120);
    dummy.rotation.set(random() * 0.4, random() * Math.PI, random() * 0.4);
    dummy.scale.set(scale * 1.3, scale * 0.8, scale);
    dummy.updateMatrix();
    const index = i % 2;
    shrubs[index].setMatrixAt(shrubUsed[index]++, dummy.matrix);
  }
  shrubs.forEach((mesh) => { mesh.instanceMatrix.needsUpdate = true; });
}
