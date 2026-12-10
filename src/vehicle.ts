import * as THREE from "three";

export interface OffroadVehicle {
  group: THREE.Group;
  wheels: THREE.Group[];
  wheelPivots: THREE.Group[];
  frontWheelPivots: THREE.Group[];
}

/** Lightweight, procedural 4x4 SUV model built from shared primitive geometry. */
export function createOffroadVehicle(): OffroadVehicle {
  const group = new THREE.Group();
  const paint = new THREE.MeshStandardMaterial({ color: 0x29484a, metalness: 0.38, roughness: 0.42 });
  const darkPaint = new THREE.MeshStandardMaterial({ color: 0x172629, metalness: 0.28, roughness: 0.58 });
  const glass = new THREE.MeshStandardMaterial({ color: 0x8eafb4, metalness: 0.18, roughness: 0.22, transparent: true, opacity: 0.82 });
  const rubber = new THREE.MeshStandardMaterial({ color: 0x15191a, roughness: 0.98 });
  const trim = new THREE.MeshStandardMaterial({ color: 0x343d3c, metalness: 0.62, roughness: 0.48 });
  const chrome = new THREE.MeshStandardMaterial({ color: 0xb6c3bf, metalness: 0.82, roughness: 0.24 });
  const lamp = new THREE.MeshStandardMaterial({ color: 0xffe7a5, emissive: 0xffc65c, emissiveIntensity: 0.85, roughness: 0.2 });
  const windowTrim = new THREE.MeshStandardMaterial({ color: 0x10191a, roughness: 0.78 });
  const seatMaterial = new THREE.MeshStandardMaterial({ color: 0x252e2d, roughness: 0.92 });
  const detailPaint = new THREE.MeshStandardMaterial({ color: 0x3e5b5a, metalness: 0.42, roughness: 0.38 });
  const tailLamp = new THREE.MeshStandardMaterial({ color: 0x9e3024, emissive: 0x68160e, emissiveIntensity: 0.35 });

  const addBox = (parent: THREE.Object3D, size: [number, number, number], position: [number, number, number], material: THREE.Material, cast = true) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(...size), material);
    mesh.position.set(...position);
    mesh.castShadow = cast;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  };

  // Ladder-frame silhouette, sculpted lower body and raised cabin.
  addBox(group, [2.18, 0.62, 3.72], [0, 1.02, 0], paint);
  addBox(group, [2.12, 0.22, 3.35], [0, 0.69, 0.02], darkPaint);
  addBox(group, [1.96, 0.22, 1.16], [0, 1.42, -1.18], paint);
  addBox(group, [1.94, 0.20, 1.05], [0, 1.42, 1.18], paint);

  // Cabin glass and roof. Nose points toward -Z.
  addBox(group, [1.78, 0.76, 1.72], [0, 1.91, -0.22], glass);
  addBox(group, [1.94, 0.16, 1.94], [0, 2.35, -0.20], paint);
  addBox(group, [1.9, 0.12, 0.12], [0, 1.88, -1.12], darkPaint);
  addBox(group, [1.9, 0.12, 0.12], [0, 1.88, 0.68], darkPaint);
  for (const x of [-0.93, 0.93]) {
    addBox(group, [0.10, 0.72, 1.78], [x, 1.94, -0.20], paint);
    addBox(group, [0.12, 0.52, 0.07], [x * 1.04, 1.99, -0.20], darkPaint);
    addBox(group, [0.10, 0.08, 0.25], [x * 1.08, 1.78, -0.83], chrome);
    addBox(group, [0.22, 0.13, 0.12], [x * 1.15, 2.05, -1.10], darkPaint);
  }

  // Cabin details visible through the glazing: dashboard, seats and steering wheel.
  addBox(group, [1.55, 0.18, 0.34], [0, 1.67, -0.86], seatMaterial, false);
  for (const x of [-0.48, 0.48]) {
    addBox(group, [0.48, 0.58, 0.42], [x, 1.72, 0.02], seatMaterial, false);
    addBox(group, [0.48, 0.18, 0.42], [x, 2.02, 0.02], seatMaterial, false);
  }
  addBox(group, [0.10, 0.10, 0.40], [0, 1.77, -0.77], trim, false);
  const steering = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.025, 6, 18), darkPaint);
  steering.position.set(-0.48, 1.91, -0.72);
  steering.rotation.y = Math.PI / 2;
  group.add(steering);

  // Side window panes, seals, door handles and subtle pressed body lines.
  for (const side of [-1, 1]) {
    for (const z of [-0.66, 0.34]) {
      const pane = addBox(group, [0.035, 0.48, 0.78], [side * 0.985, 1.99, z], glass, false);
      pane.material = glass;
      addBox(group, [0.045, 0.055, 0.82], [side * 1.005, 2.25, z], windowTrim, false);
      addBox(group, [0.045, 0.055, 0.82], [side * 1.005, 1.73, z], windowTrim, false);
    }
    addBox(group, [0.06, 0.09, 0.22], [side * 1.105, 1.39, -0.15], chrome, false);
    addBox(group, [0.035, 0.025, 0.66], [side * 1.105, 1.02, 0.02], detailPaint, false);
    // Functional-looking snorkel and mirror housing.
    addBox(group, [0.10, 0.82, 0.12], [side * 1.03, 1.55, -1.32], darkPaint);
    addBox(group, [0.20, 0.16, 0.25], [side * 1.13, 2.05, -1.02], trim);
  }

  // Raised front light bar and compact roof-mounted work lights.
  addBox(group, [1.16, 0.08, 0.12], [0, 2.55, -0.78], trim);
  for (const x of [-0.43, -0.14, 0.14, 0.43]) {
    const workLight = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.06, 12), lamp);
    workLight.rotation.x = Math.PI / 2;
    workLight.position.set(x, 2.57, -0.78);
    group.add(workLight);
  }

  // Front fascia, grille, bumper, tow hooks and rear bumper.
  addBox(group, [1.48, 0.42, 0.10], [0, 1.05, -1.91], darkPaint);
  addBox(group, [0.78, 0.31, 0.035], [0, 1.20, -1.974], trim);
  for (let i = 0; i < 6; i++) addBox(group, [0.045, 0.24, 0.025], [-0.31 + i * 0.124, 1.20, -2.0], chrome, false);
  addBox(group, [2.28, 0.20, 0.28], [0, 0.75, -1.91], trim);
  addBox(group, [2.22, 0.18, 0.26], [0, 0.75, 1.91], trim);
  for (const x of [-0.78, 0.78]) {
    addBox(group, [0.42, 0.22, 0.07], [x, 1.32, -1.98], lamp, false);
    addBox(group, [0.20, 0.25, 0.07], [x, 1.22, 1.96], tailLamp, false);
    addBox(group, [0.12, 0.13, 0.32], [x, 0.68, -1.98], chrome);
  }

  // Wheel arches and side protection.
  const archMaterial = new THREE.MeshStandardMaterial({ color: 0x202827, roughness: 0.94 });
  for (const x of [-1.08, 1.08]) {
    for (const z of [-1.25, 1.25]) {
      const arch = new THREE.Mesh(new THREE.TorusGeometry(0.57, 0.075, 8, 20, Math.PI), archMaterial);
      arch.rotation.z = x < 0 ? Math.PI : 0;
      arch.rotation.y = Math.PI / 2;
      arch.position.set(x, 0.59, z);
      arch.castShadow = true;
      group.add(arch);
    }
    addBox(group, [0.12, 0.16, 2.45], [x * 1.04, 0.58, 0], trim);
    addBox(group, [0.07, 0.06, 0.46], [x * 1.07, 1.48, -0.12], chrome);
    addBox(group, [0.07, 0.06, 0.46], [x * 1.07, 1.48, 0.52], chrome);
  }

  // Roof rack with crossbars.
  for (const x of [-0.72, 0.72]) addBox(group, [0.07, 0.07, 1.68], [x, 2.48, -0.20], trim);
  for (const z of [-0.88, -0.2, 0.48]) addBox(group, [1.5, 0.07, 0.07], [0, 2.48, z], trim);

  // Rear-mounted spare tyre.
  const spare = new THREE.Mesh(new THREE.TorusGeometry(0.39, 0.13, 10, 20), rubber);
  spare.position.set(0, 1.22, 2.02);
  spare.rotation.y = Math.PI / 2;
  spare.castShadow = true;
  group.add(spare);
  const spareHub = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.20, 0.08, 12), chrome);
  spareHub.rotation.z = Math.PI / 2;
  spareHub.position.set(0, 1.22, 2.04);
  group.add(spareHub);

  const wheels: THREE.Group[] = [];
  const wheelPivots: THREE.Group[] = [];
  const frontWheelPivots: THREE.Group[] = [];
  const wheelGeometry = new THREE.CylinderGeometry(0.48, 0.48, 0.34, 20);
  const rimGeometry = new THREE.CylinderGeometry(0.245, 0.245, 0.355, 16);
  const hubGeometry = new THREE.CylinderGeometry(0.09, 0.09, 0.37, 12);
  const treadGeometry = new THREE.BoxGeometry(0.30, 0.075, 0.105);
  const treadMaterial = new THREE.MeshStandardMaterial({ color: 0x202525, roughness: 1 });
  const treadDummy = new THREE.Object3D();
  for (const x of [-1.13, 1.13]) {
    for (const z of [-1.25, 1.25]) {
      const pivot = new THREE.Group();
      pivot.position.set(x, 0.56, z);
      group.add(pivot);
      const wheelAssembly = new THREE.Group();
      pivot.add(wheelAssembly);
      const tyre = new THREE.Mesh(wheelGeometry, rubber);
      tyre.rotation.z = Math.PI / 2;
      tyre.castShadow = true;
      wheelAssembly.add(tyre);
      // Chunky all-terrain tread blocks batched into one draw call per tyre.
      const treadMesh = new THREE.InstancedMesh(treadGeometry, treadMaterial, 24);
      for (let tread = 0; tread < 24; tread++) {
        const angle = (tread / 24) * Math.PI * 2;
        treadDummy.position.set(0, Math.sin(angle) * 0.475, Math.cos(angle) * 0.475);
        treadDummy.rotation.set(angle, 0, 0);
        treadDummy.scale.set(1, 1, 1);
        treadDummy.updateMatrix();
        treadMesh.setMatrixAt(tread, treadDummy.matrix);
      }
      treadMesh.instanceMatrix.needsUpdate = true;
      treadMesh.castShadow = true;
      wheelAssembly.add(treadMesh);
      const rim = new THREE.Mesh(rimGeometry, chrome);
      rim.rotation.z = Math.PI / 2;
      wheelAssembly.add(rim);
      const hub = new THREE.Mesh(hubGeometry, trim);
      hub.rotation.z = Math.PI / 2;
      wheelAssembly.add(hub);
      for (let spoke = 0; spoke < 6; spoke++) {
        const angle = spoke * Math.PI / 3;
        const spokeMesh = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.29, 0.045), darkPaint);
        spokeMesh.position.set(0, Math.sin(angle) * 0.13, Math.cos(angle) * 0.13);
        spokeMesh.rotation.x = angle;
        wheelAssembly.add(spokeMesh);
      }
      wheels.push(wheelAssembly);
      wheelPivots.push(pivot);
      if (z < 0) frontWheelPivots.push(pivot);
    }
  }

  group.traverse((object) => {
    if (object instanceof THREE.Mesh) object.frustumCulled = true;
  });
  return { group, wheels, wheelPivots, frontWheelPivots };
}
