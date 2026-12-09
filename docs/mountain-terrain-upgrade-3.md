# Mountain Terrain Upgrade 3.0

## Changes
- Replace primitive cone-shaped valley ridges with irregular grid-based mountain meshes.
- Use deterministic peak variation, uneven ridgelines, vertex-colour shading and faceted rock-like normals.
- Replace distant cone silhouettes with layered irregular mountain masses.
- Keep terrain meshes static and use moderate geometry resolution to limit CPU/GPU overhead.

## Known limitations
- The playable road and physics collision ground remain flat.
- Mountain geometry is a procedural visual backdrop, not a full height-field terrain system.
- Existing trees and rocks remain stylised instanced primitives.
- A genuinely high-end result still needs authored or licensed PBR environment assets and a detailed vehicle GLB.

## Validation
- Code reviewed for deterministic geometry generation and bounded mesh resolution.
- No local TypeScript production build or browser gameplay test has been run here.
- Do not merge until CI/build and desktop + Android performance are checked.
