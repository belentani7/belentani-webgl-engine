# Rendering Architecture & Performance Guide — belentani-webgl-engine

## 1. GPU Governance & Pixel Budgeting
To ensure smooth rendering across diverse hardware (from high-end discrete GPUs down to integrated Intel UHD 620 chips), ender-budget.mjs computes a dynamic physical pixel budget (2.07M pixels for integrated GPUs vs 8.29M for discrete cards). The DPR is clamped via oundedDpr() to prevent thermal throttling and frame drops.

## 2. Custom GLSL Pipelines
- **Ray-Marching Volumetric Nebulas**: Procedural density fields rendering atmospheric depth.
- **Gravitational Lensing**: Vertex and fragment shaders simulating event horizon light bending around the central black hole.
- **Instanced Billboards**: High-performance rendering of 51 tracks and 14 artistic families using Three.js instanced meshes.