# Graphics Upgrade 1.0

## Goal
Improve the visual quality of OFFROAD LEGENDS while preserving the currently published main branch and maintaining acceptable performance on Android.

## Current baseline (audited 2026-12-09)
- The repository contains a Three.js + TypeScript + Vite prototype.
- The main scene is still a procedural blockout with primitive vehicle and environment geometry.
- No imported .glb, .gltf, or texture assets are currently present in the main branch tree.
- The latest main-branch GitHub Actions deployment run completed successfully.
- Keep all work on this feature branch until reviewed and approved.

## Implementation sequence
1. Improve procedural terrain geometry and material variation without adding large dependencies.
2. Add a more convincing dirt road with shoulders, surface variation, and clear boundaries.
3. Add reusable environment props (rocks, trees, shrubs) with controlled instance counts.
4. Improve lighting, fog, tone mapping, and shadow quality with mobile-safe defaults.
5. Replace the placeholder SUV with a GLB model only after a compatible, properly licensed asset is selected and its scale/orientation are verified. Keep a procedural fallback.
6. Add graphics quality tiers (Low / Medium / High) or adaptive settings for mobile performance.

## Performance constraints
- Avoid excessive real-time shadow casters and expensive post-processing on mobile.
- Prefer instanced meshes for repeated props.
- Reuse geometries and materials.
- Respect device pixel ratio with a capped renderer resolution.
- Keep existing controls and mission loop working.

## Acceptance criteria
- The game still builds with the existing production build workflow.
- The feature branch does not modify main.
- Visual improvements are visible on desktop and Android.
- Low/Medium settings remain usable on mid-range Android devices.
- Existing keyboard and touch controls, checkpoints, timer, and restart continue to work.
- Every external model/texture has a recorded source and license.
- No claim of completion until CI passes and the deployed preview is tested.
