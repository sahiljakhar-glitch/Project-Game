# OFFROAD LEGENDS

A 3D off-road driving game prototype for Android browsers and desktop web.

## Current milestone: first checkpoint mission

- Three.js + TypeScript + Vite
- Mountain-valley environment blockout
- Temporary 4x4 vehicle with keyboard and touch controls
- Third-person follow camera
- First timed trail mission with three checkpoint gates and a finish gate
- Mission HUD, completion/failure feedback, and restart

## Mission controls

- W / Arrow Up: accelerate
- S / Arrow Down: reverse
- A / Arrow Left: steer left
- D / Arrow Right: steer right
- Touch controls are available on mobile screens.
- The 90-second timer starts when acceleration or reverse is first pressed.
- Drive through all three checkpoint gates, then cross the finish gate.

## Requirements

- Node.js 20.19+ or 22.12+
- npm

## Run locally

```bash
npm install
npm run dev
```

## Verify production build

```bash
npm run build
npm run preview
```

## Known prototype limitations

- Vehicle movement is still lightweight arcade-style movement, not Rapier suspension or tire physics.
- Vehicle, terrain, and scenery are temporary blockout geometry.
- Checkpoint validation uses the vehicle's position at the gate plane; it is not a full race-track collision system.
- Mobile performance and gameplay still need hands-on testing on target devices.

## Next milestones

1. Replace prototype movement with Rapier-based vehicle physics.
2. Improve terrain geometry, suspension feel, and camera behaviour.
3. Import optimized 4x4 and environment assets.
4. Expand mission variety and progression.
5. Profile and optimize for Android devices.
