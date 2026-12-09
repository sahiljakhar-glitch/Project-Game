import * as THREE from "three";

/** Adds deterministic, instanced alpine vegetation and varied rock formations. */
export function addEnvironmentAssets(scene: THREE.Scene, mobile: boolean): void {
  let seed = 82471;
  const random = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  const dummy = new THREE.Object3D();

  // Rock clusters use several silhouettes and earthy material variations.
  const rockGeometry = [
    new THREE.DodecahedronGeometry(1, 1),
    new THREE.IcosahedronGeometry(1, 1),
    new THREE.SphereGeometry(1, 9, 7),
  ];
  const rockColors = [0x77776c, 0x5e665e, 0x93866f, 0x68645b];
  const rockTotal = mobile ? 54 : 96;
  rockColors.forEach((color, materialIndex) => {
    const mesh = new THREE.InstancedMesh(
      rockGeometry[materialIndex % rockGeometry.length],
      new THREE.MeshStandardMaterial({ color, roughness: 0.96, flatShading: materialIndex < 2 }),
      Math.ceil(rockTotal / rockColors.length),
    );
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    let used = 0;
    for (let i = materialIndex; i < rockTotal; i += rockColors.length) {
      const side = random() < 0.5 ? -1 : 1;
      const scale = 0.25 + random() * 1.15;
      dummy.position.set(side * (8 + random() * 13), scale * 0.38, 18 - random() * 122);
      dummy.rotation.set(random() * 0.7, random() * Math.PI, random() * 0.55);
      dummy.scale.set(scale * (0.8 + random() * 0.65), scale * (0.5 + random() * 0.45), scale * (0.8 + random() * 0.7));
      dummy.updateMatrix();
      mesh.setMatrixAt(used++, dummy.matrix);
    }
    mesh.count = used;
    mesh.instanceMatrix.needsUpdate = true;
    scene.add(mesh);
  });

  // Pine trees: tapered trunks, visible branch tiers and multi-tone foliage.
  const treeCount = mobile ? 38 : 68;
  const trunk = new THREE.InstancedMesh(
    new THREE.CylinderGeometry(0.09, 0.19, 1, 7),
    new THREE.MeshStandardMaterial({ color: 0x59432f, roughness: 1 }),
    treeCount,
  );
  const tierGeometry = [new THREE.ConeGeometry(1, 1.75, 7), new THREE.ConeGeometry(0.82, 1.55, 7), new THREE.ConeGeometry(0.62, 1.3, 7)];
  const tierColors = [0x294b37, 0x355b3e, 0x426747];
  const foliage = tierGeometry.map((geometry, tier) => new THREE.InstancedMesh(
    geometry,
    new THREE.MeshStandardMaterial({ color: tierColors[tier], roughness: 1, flatShading: true }),
    treeCount,
  ));
  trunk.castShadow = true;
  foliage.forEach((mesh) => { mesh.castShadow = !mobile; mesh.receiveShadow = true; });
  for (let i = 0; i < treeCount; i++) {
    const side = random() < 0.5 ? -1 : 1;
    const x = side * (10 + random() * 23);
    const z = 16 - random() * 120;
    const height = 3.4 + random() * 2.6;
    const width = 0.7 + random() * 0.5;
    dummy.position.set(x, height * 0.42, z);
    dummy.rotation.set(0, random() * Math.PI, 0);
    dummy.scale.set(width, height, width);
    dummy.updateMatrix();
    trunk.setMatrixAt(i, dummy.matrix);
    for (let tier = 0; tier < 3; tier++) {
      const tierHeight = height * (0.44 + tier * 0.18);
      dummy.position.set(x, tierHeight, z);
      dummy.rotation.set(0, random() * Math.PI, 0);
      const tierScale = width * (1.65 - tier * 0.3);
      dummy.scale.set(tierScale, 0.82 + tier * 0.08, tierScale);
      dummy.updateMatrix();
      foliage[tier].setMatrixAt(i, dummy.matrix);
    }
  }
  trunk.instanceMatrix.needsUpdate = true;
  foliage.forEach((mesh) => { mesh.instanceMatrix.needsUpdate = true; scene.add(mesh); });
  scene.add(trunk);

  // Small boulder scatter fills empty ground without adding individual draw calls.
  const pebbleCount = mobile ? 90 : 180;
  const pebbles = new THREE.InstancedMesh(
    new THREE.IcosahedronGeometry(0.22, 0),
    new THREE.MeshStandardMaterial({ color: 0x777365, roughness: 1, flatShading: true }),
    pebbleCount,
  );
  for (let i = 0; i < pebbleCount; i++) {
    const side = random() < 0.5 ? -1 : 1;
    const scale = 0.25 + random() * 0.9;
    dummy.position.set(side * (7.8 + random() * 18), 0.08, 15 - random() * 120);
    dummy.rotation.set(random(), random() * Math.PI, random());
    dummy.scale.set(scale, scale * (0.55 + random() * 0.5), scale * (0.7 + random() * 0.4));
    dummy.updateMatrix();
    pebbles.setMatrixAt(i, dummy.matrix);
  }
  pebbles.instanceMatrix.needsUpdate = true;
  pebbles.castShadow = false;
  pebbles.receiveShadow = true;
  scene.add(pebbles);
}
