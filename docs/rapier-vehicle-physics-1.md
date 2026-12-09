# Rapier Vehicle Physics 1.0

## Implemented in this branch
- Asynchronous Rapier 3D initialization before the render loop starts.
- Fixed 1/60-second simulation step with a capped frame accumulator.
- Dynamic 1,500 kg chassis with a collision cuboid and continuous collision detection.
- Four independent downward suspension raycasts, excluding the chassis body.
- Spring and damper forces applied at each wheel contact point.
- Front-axle steering, four-wheel drive force, reverse/braking behavior, lateral grip and rolling resistance.
- Three.js chassis transform follows the Rapier rigid body.
- All four visual wheel assemblies follow their individual suspension travel and rotate; front wheels steer.
- Mission checkpoint detection reads the synchronized physics-driven vehicle position.
- Restart restores chassis position, rotation, linear/angular velocity, and clears accumulated forces.
- Existing keyboard and touch input continue to drive the same controls.

## Prototype limits
This is a first raycast-suspension vehicle controller, not a complete tire or drivetrain simulation. The playable trail is physically represented by a flat ground collider; visible ridges, rocks, trees and road details are still visual-only. Tire grip is a simplified force model. There is no gearbox, differential, tire deformation, wheel collision geometry, damage model, or terrain heightfield yet.

## Validation status
- Rapier 0.19 API calls were checked against the current JavaScript API documentation.
- GitHub Actions build for the current main branch (which contains the initial, not-yet-integrated physics module) completed successfully.
- The integrated feature branch has not yet been built or browser-tested. Do not merge until a build and desktop/mobile gameplay checks pass.
