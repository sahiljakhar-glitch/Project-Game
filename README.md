# OFFROAD LEGENDS

A realistic 3D off-road driving game prototype for Android browsers and desktop web.

## Current milestone: playable scene blockout

- Three.js + TypeScript + Vite
- Rapier dependency reserved for the next physics milestone
- Mountain-valley environment blockout
- Temporary 4x4 vehicle built from primitive meshes
- Keyboard and touch driving controls
- Third-person follow camera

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

## Controls

- W / Arrow Up: accelerate
- S / Arrow Down: reverse
- A / Arrow Left: steer left
- D / Arrow Right: steer right
- Touch controls are available on mobile screens.

## Planned next milestones

1. Replace prototype movement with Rapier-based vehicle physics.
2. Improve terrain geometry, suspension feel, and camera behaviour.
3. Import an optimized 4x4 GLB model and environment assets.
4. Add the first short driving mission and progression loop.
5. Profile and optimize for Android devices.

The current vehicle and landscape are placeholders, not final production assets.