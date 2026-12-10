import * as THREE from "three";
import RAPIER from "@dimforge/rapier3d-compat";

const FIXED_STEP = 1 / 60;
const CHASSIS_CENTER_HEIGHT = 1.0;
const WHEEL_RADIUS = 0.48;
const SUSPENSION_REST = 0.52;
const SUSPENSION_MAX = 0.68;
const SPRING_RATE = 36000;
const DAMPING_RATE = 4600;
const ENGINE_FORCE_PER_WHEEL = 1850;
const LATERAL_GRIP = 1350;
const ROLLOVER_RECOVERY_DELAY = 1.15;

type WheelSetup = {
  anchor: THREE.Vector3;
  suspensionLength: number;
};

export class OffroadPhysics {
  private readonly world: RAPIER.World;
  private readonly chassis: RAPIER.RigidBody;
  private readonly wheels: WheelSetup[];
  private accumulator = 0;
  private rolloverTimer = 0;
  private readonly down = new THREE.Vector3(0, -1, 0);
  private readonly up = new THREE.Vector3(0, 1, 0);
  private readonly forward = new THREE.Vector3(0, 0, -1);
  private readonly right = new THREE.Vector3(1, 0, 0);
  private readonly origin = new THREE.Vector3();
  private readonly rayDirection = new THREE.Vector3();
  private readonly contactPoint = new THREE.Vector3();
  private readonly force = new THREE.Vector3();
  private readonly pointVelocity = new THREE.Vector3();
  private readonly bodyRotation = new THREE.Quaternion();

  private constructor(world: RAPIER.World, chassis: RAPIER.RigidBody, wheels: WheelSetup[]) {
    this.world = world;
    this.chassis = chassis;
    this.wheels = wheels;
  }

  static async create(start: THREE.Vector3): Promise<OffroadPhysics> {
    await RAPIER.init();
    const world = new RAPIER.World({ x: 0, y: -9.81, z: 0 });
    world.timestep = FIXED_STEP;
    world.numSolverIterations = 8;

    // One continuous fixed collider supports the complete playable trail.
    const ground = RAPIER.ColliderDesc.cuboid(120, 0.16, 120)
      .setTranslation(0, -0.16, -25)
      .setFriction(1.0);
    world.createCollider(ground);

    const bodyDesc = RAPIER.RigidBodyDesc.dynamic()
      .setTranslation(start.x, CHASSIS_CENTER_HEIGHT, start.z)
      .setLinearDamping(0.12)
      .setAngularDamping(3.2)
      .setCanSleep(false)
      .setCcdEnabled(true);
    const chassis = world.createRigidBody(bodyDesc);
    const collider = RAPIER.ColliderDesc.cuboid(1.02, 0.58, 1.72)
      .setMass(1500)
      .setFriction(0.85)
      .setRestitution(0.0);
    world.createCollider(collider, chassis);

    const wheels: WheelSetup[] = [];
    for (const x of [-1.13, 1.13]) {
      for (const z of [-1.25, 1.25]) {
        wheels.push({ anchor: new THREE.Vector3(x, 0, z), suspensionLength: SUSPENSION_REST });
      }
    }
    return new OffroadPhysics(world, chassis, wheels);
  }

  private applyWheelForces(throttle: number, steering: number): void {
    const translation = this.chassis.translation();
    const rotation = this.chassis.rotation();
    this.bodyRotation.set(rotation.x, rotation.y, rotation.z, rotation.w);

    this.forward.set(0, 0, -1).applyQuaternion(this.bodyRotation).normalize();
    this.right.set(1, 0, 0).applyQuaternion(this.bodyRotation).normalize();
    this.down.set(0, -1, 0).applyQuaternion(this.bodyRotation).normalize();

    const chassisPosition = new THREE.Vector3(translation.x, translation.y, translation.z);
    const wheelBaseLength = this.wheels.length;
    for (let i = 0; i < wheelBaseLength; i++) {
      const wheel = this.wheels[i];
      this.origin.copy(wheel.anchor).applyQuaternion(this.bodyRotation).add(chassisPosition);
      this.rayDirection.copy(this.down);

      const ray = new RAPIER.Ray(
        { x: this.origin.x, y: this.origin.y, z: this.origin.z },
        { x: this.rayDirection.x, y: this.rayDirection.y, z: this.rayDirection.z },
      );
      const hit = this.world.castRayAndGetNormal(
        ray,
        SUSPENSION_MAX + WHEEL_RADIUS + 0.12,
        true,
        undefined,
        undefined,
        undefined,
        this.chassis,
      );

      if (!hit) {
        wheel.suspensionLength = SUSPENSION_MAX;
        continue;
      }

      const hitDistance = hit.timeOfImpact;
      const suspensionLength = THREE.MathUtils.clamp(hitDistance - WHEEL_RADIUS, 0.12, SUSPENSION_MAX);
      wheel.suspensionLength = suspensionLength;
      this.contactPoint.copy(this.origin).addScaledVector(this.down, hitDistance);

      // Suspension velocity is measured at the chassis mount, not the tyre contact.
      // Applying the spring at this mount avoids adding a large artificial roll/pitch moment.
      const velocity = this.chassis.velocityAtPoint({
        x: this.origin.x,
        y: this.origin.y,
        z: this.origin.z,
      });
      this.pointVelocity.set(velocity.x, velocity.y, velocity.z);

      // Spring-damper force is applied at the chassis-side suspension mount.
      const velocityAlongDown = this.pointVelocity.dot(this.down);
      const compression = Math.max(0, SUSPENSION_REST - suspensionLength);
      const springForce = Math.max(0, compression * SPRING_RATE - velocityAlongDown * DAMPING_RATE);
      if (springForce > 0) {
        this.force.copy(this.down).multiplyScalar(-springForce);
        this.chassis.addForceAtPoint(
          { x: this.force.x, y: this.force.y, z: this.force.z },
          { x: this.origin.x, y: this.origin.y, z: this.origin.z },
          true,
        );
      }

      // Tyre grip and drive forces use velocity at the actual contact patch.
      const contactVelocity = this.chassis.velocityAtPoint({
        x: this.contactPoint.x,
        y: this.contactPoint.y,
        z: this.contactPoint.z,
      });
      this.pointVelocity.set(contactVelocity.x, contactVelocity.y, contactVelocity.z);

      // Front axle steering rotates the tyre force direction with the steering input.
      const steerAngle = i % 2 === 0 ? steering * 0.42 : 0;
      const wheelForward = this.forward.clone().applyAxisAngle(this.up, steerAngle).normalize();
      const wheelRight = this.right.clone().applyAxisAngle(this.up, steerAngle).normalize();
      const longitudinalSpeed = this.pointVelocity.dot(wheelForward);
      const lateralSpeed = this.pointVelocity.dot(wheelRight);

      let driveForce = throttle * ENGINE_FORCE_PER_WHEEL;
      if (Math.abs(throttle) < 0.01) {
        driveForce = THREE.MathUtils.clamp(-longitudinalSpeed * 140, -900, 900);
      } else if (throttle < 0 && longitudinalSpeed > 0.5) {
        driveForce = -Math.min(ENGINE_FORCE_PER_WHEEL * 1.8, longitudinalSpeed * 950);
      } else if (throttle > 0 && longitudinalSpeed < -0.5) {
        driveForce = Math.min(ENGINE_FORCE_PER_WHEEL * 1.8, -longitudinalSpeed * 950);
      }
      const lateralForce = THREE.MathUtils.clamp(-lateralSpeed * LATERAL_GRIP, -4200, 4200);
      this.force.copy(wheelForward).multiplyScalar(driveForce)
        .addScaledVector(wheelRight, lateralForce);

      this.chassis.addForceAtPoint(
        { x: this.force.x, y: this.force.y, z: this.force.z },
        { x: this.contactPoint.x, y: this.contactPoint.y, z: this.contactPoint.z },
        true,
      );
    }
  }

  step(delta: number, throttle: number, steering: number): boolean {
    this.accumulator = Math.min(this.accumulator + Math.min(delta, 0.05), FIXED_STEP * 4);
    while (this.accumulator >= FIXED_STEP) {
      this.chassis.resetForces(true);
      this.chassis.resetTorques(true);
      this.applyWheelForces(throttle, steering);
      this.world.step();
      this.accumulator -= FIXED_STEP;
    }

    // A sustained rollover triggers a controlled upright recovery instead of leaving
    // the mission running with an unusable vehicle. Brief bumps do not trigger it.
    const rotation = this.chassis.rotation();
    this.bodyRotation.set(rotation.x, rotation.y, rotation.z, rotation.w);
    const upDot = this.up.set(0, 1, 0).applyQuaternion(this.bodyRotation).y;
    if (upDot < 0.12) {
      this.rolloverTimer += delta;
    } else {
      this.rolloverTimer = 0;
    }
    if (this.rolloverTimer >= ROLLOVER_RECOVERY_DELAY) {
      this.recoverUpright();
      return true;
    }
    return false;
  }

  private recoverUpright(): void {
    const position = this.chassis.translation();
    const rotation = this.chassis.rotation();
    this.bodyRotation.set(rotation.x, rotation.y, rotation.z, rotation.w);
    const euler = new THREE.Euler().setFromQuaternion(this.bodyRotation, "YXZ");
    const upright = new THREE.Quaternion().setFromAxisAngle(this.up.set(0, 1, 0), euler.y);
    this.chassis.setTranslation({ x: position.x, y: Math.max(CHASSIS_CENTER_HEIGHT, position.y), z: position.z }, true);
    this.chassis.setRotation({ x: upright.x, y: upright.y, z: upright.z, w: upright.w }, true);
    this.chassis.setLinvel({ x: 0, y: 0, z: 0 }, true);
    this.chassis.setAngvel({ x: 0, y: 0, z: 0 }, true);
    this.chassis.resetForces(true);
    this.chassis.resetTorques(true);
    this.wheels.forEach((wheel) => { wheel.suspensionLength = SUSPENSION_REST; });
    this.accumulator = 0;
    this.rolloverTimer = 0;
  }

  syncVisual(
    vehicle: THREE.Group,
    wheelMeshes: THREE.Group[],
    wheelPivots: THREE.Group[],
    frontWheelPivots: THREE.Group[],
    steering: number,
    delta: number,
  ): void {
    const position = this.chassis.translation();
    const rotation = this.chassis.rotation();
    vehicle.position.set(position.x, position.y - CHASSIS_CENTER_HEIGHT, position.z);
    vehicle.quaternion.set(rotation.x, rotation.y, rotation.z, rotation.w);

    const velocity = this.chassis.linvel();
    this.forward.set(0, 0, -1).applyQuaternion(vehicle.quaternion).normalize();
    const forwardSpeed = new THREE.Vector3(velocity.x, velocity.y, velocity.z).dot(this.forward);
    this.wheels.forEach((wheel, index) => {
      if (wheelMeshes[index]) wheelMeshes[index].rotation.x -= forwardSpeed * delta / WHEEL_RADIUS;
    });
    // Wheel order: left-front, left-rear, right-front, right-rear.
    wheelPivots.forEach((pivot, index) => {
      pivot.position.y = CHASSIS_CENTER_HEIGHT - this.wheels[index].suspensionLength;
    });
    frontWheelPivots.forEach((pivot) => { pivot.rotation.y = steering * 0.42; });
  }

  reset(start: THREE.Vector3): void {
    this.chassis.setTranslation({ x: start.x, y: CHASSIS_CENTER_HEIGHT, z: start.z }, true);
    this.chassis.setRotation({ x: 0, y: 0, z: 0, w: 1 }, true);
    this.chassis.setLinvel({ x: 0, y: 0, z: 0 }, true);
    this.chassis.setAngvel({ x: 0, y: 0, z: 0 }, true);
    this.chassis.resetForces(true);
    this.chassis.resetTorques(true);
    this.wheels.forEach((wheel) => { wheel.suspensionLength = SUSPENSION_REST; });
    this.accumulator = 0;
    this.rolloverTimer = 0;
  }
}
