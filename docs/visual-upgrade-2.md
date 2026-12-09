# Visual Upgrade 2.0

## Goal
Move the mountain-valley prototype closer to the intended off-road visual target without sacrificing Android frame rate.

## Changes
- Add deterministic, procedurally generated canvas textures for the ground and dirt trail.
- Add anisotropic filtering and sRGB color handling for the generated textures.
- Add instanced grass tufts and scrub clusters around the track.
- Scale vegetation counts down for narrow/mobile viewports.
- Keep existing mission, vehicle, camera, and Rapier physics behavior unchanged.

## Scope and limitations
This is a material and environment-detail pass, not a photorealistic asset replacement. Terrain elevation and the visible road are still largely a visual prototype, and the physics ground remains flat. The SUV is still procedurally assembled from primitive geometry. A later asset pass should replace it with a properly authored, textured GLB vehicle and use a more detailed terrain/road asset.

## Validation status
- Source changes reviewed for deterministic placement and bounded instanced-mesh counts.
- A production build and desktop/Android gameplay test have not been run in this environment.
- Keep this pull request unmerged until the build and mobile performance are checked.
