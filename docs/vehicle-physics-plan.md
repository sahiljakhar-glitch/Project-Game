# Milestone: Rapier 4x4 Vehicle Physics

## Goal
Replace the current frame-rate-dependent arcade translation with a physics-driven 4x4 prototype while preserving the existing Three.js scene, mission HUD, checkpoint logic, and touch/keyboard controls.

## Implementation design
- Initialize `@dimforge/rapier3d-compat` asynchronously before starting the render loop.
- Use a fixed-step Rapier world (target 1/60 s) with a dynamic chassis rigid body and a compound chassis collider.
- Build a four-wheel raycast suspension controller: one suspension ray per wheel, spring-damper forces applied at each wheel contact point, and wheel visuals positioned from suspension travel.
- Steer the front axle; apply engine force to all four wheels; apply service braking and lateral tire-friction forces at contact patches.
- Exclude the chassis rigid body from wheel raycasts.
- Keep Three.js as the presentation layer; copy the Rapier chassis transform to the vehicle visual after each physics step.
- Keep mission checkpoint detection based on the physics body's world position, not the visual mesh.
- Use the existing keyboard and pointer controls as the single input source for throttle, reverse/brake, and steering.

## Initial tuning targets
These are prototype tuning values, not claims of production realism:
- Chassis mass: approximately 1,500 kg.
- Wheel radius: approximately 0.48 m.
- Suspension rest length: approximately 0.45 m.
- Four independently sampled suspension contacts.
- Fixed simulation timestep: 1/60 s with a capped accumulator.
- Mobile-friendly renderer and physics update budget.

## Acceptance criteria
1. Rapier initializes without blocking the loading UI indefinitely; initialization errors are visible and actionable.
2. The vehicle is supported by four independent suspension samples on the ground.
3. Acceleration, reverse, braking, steering, and lateral grip affect the dynamic rigid body through forces.
4. Chassis collision prevents falling through the ground.
5. Visual wheels follow suspension travel and front wheels show steering angle.
6. Reset restores chassis pose and velocity and resets mission progress consistently.
7. Mission checkpoints and finish remain functional with physics-driven movement.
8. `npm run build` passes in CI before the pull request is considered ready.
9. Test keyboard and touch controls on desktop and a narrow mobile viewport; document any remaining limitations.

## Scope boundary
This milestone is a first raycast-vehicle prototype, not a complete off-road simulation. Terrain height variation, differential/gearbox simulation, tire deformation, damage, and final vehicle assets are out of scope for this pass.
