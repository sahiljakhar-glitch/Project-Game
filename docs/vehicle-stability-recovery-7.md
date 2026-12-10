# Vehicle Stability & Recovery 7.0

## Changes
- Apply suspension spring/damper forces at the chassis-side suspension mounts rather than at the tyre contact points, reducing artificial roll and pitch torque.
- Measure suspension damping velocity at the mount point.
- Increase chassis damping and slightly tune lateral grip for more controlled handling.
- Detect a sustained rollover and automatically restore the vehicle upright after a short delay.
- Preserve the vehicle's current horizontal location and heading during recovery, while clearing velocity and angular velocity.
- Ensure a recovery reposition is not interpreted as checkpoint or finish-line travel.

## Validation status
- Source changes are committed to the feature branch and reviewed for integration points.
- A local TypeScript build and in-browser/mobile physics test have not been run in this environment.
- The PR must be reviewed and merged before the changes reach the published game.
