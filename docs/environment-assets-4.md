# Environment Assets Upgrade 4.0

- Replaces the single-shape tree and rock scatter with varied instanced rock silhouettes, layered pine foliage, tapered trunks and small boulder dressing.
- Keeps deterministic placement and separate mobile/desktop object counts.
- Uses instancing to limit draw calls; shadows on secondary foliage are reduced on mobile.
- These remain procedural meshes, not photogrammetry or licensed authored GLB assets.

Validation: source edits only; no local build or device test has been run. Review the GitHub Actions result after merge before treating this stage as verified.