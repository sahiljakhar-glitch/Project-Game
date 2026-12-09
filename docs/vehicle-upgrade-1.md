# Vehicle Upgrade 1.0

## Goal
Replace the placeholder box vehicle with a recognizable, lightweight 4x4 SUV while preserving the existing mission flow and touch/keyboard input.

## Implemented in this branch
- Procedural SUV body and cabin with glass, trim, bumpers, grille, lights, mirrors and roof rack.
- Spare tyre, wheel arches, side steps and detailed wheel/rim geometry.
- Separate front-wheel pivots for steering and wheel meshes for rotation.
- Shared primitive geometry/materials where practical; no external assets or licensing dependency.
- Existing checkpoint, timer, HUD and control logic remain in `main.ts`.

## Not yet implemented
- Rapier rigid-body chassis and collision.
- Four independent raycast suspension contacts and spring/damper forces.
- Tire grip, braking and drivetrain forces.
- Physics-based reset and checkpoint integration.

The existing arcade movement remains active in this first visual pass. Do not describe this branch as realistic or physics-driven until the Rapier work is implemented and tested.

## Validation required before merge
1. Run `npm ci` and `npm run build`.
2. Confirm the SUV model renders without console errors.
3. Check wheel rotation and front-wheel steering.
4. Verify mission start, checkpoint progression, timer, fail/complete and restart.
5. Check narrow mobile viewport and touch controls.
6. Implement and test the Rapier physics milestone before claiming realistic vehicle handling.
