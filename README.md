# BELENTANI Galactic Engine — Immersive 3D Universe & Audio-Visual Architecture

> **Three.js r187 + Vite 8 + GLSL Custom Shaders + Web Audio (432 Hz)**
> Developed by **Pedro Belentani (BELENTANI)** · Creative Technologist & Immersive Systems Architect.

---

## 🌌 Overview

`belentani-webgl-engine` is a production-grade WebGL rendering engine visualizing the entire BELENTANI artistic universe as an interactive galaxy containing 51 music tracks, 14 artistic families, demographic telemetry, WhatsApp distribution phenomena, and 11 narrative personas.

### Technical Innovations
1. **Adaptive GPU Performance Governance**: Automatic detection of integrated graphics (Intel UHD 620 / low-power GPUs) with dynamic pixel budgeting (`boundedDpr`) and fallback shaders to maintain solid 60 FPS.
2. **Custom GLSL Shader Pipelines**: Volumetric ray-marching nebulas, gravitational lensing particle flows, black hole accretion disks, and custom post-processing bloom/chromatic aberration passes.
3. **Spatial Web Audio (432 Hz)**: Harmonic soundscapes synthesized and spatialized in real-time.
4. **Strict Code Quality & CI**: ESLint (Flat Config + SonarJS + Unicorn), Prettier formatting rules, Playwright E2E test suite, and automated render-budget verification scripts.

---

## 🛠️ Architecture & Modules

```
src/
├── app/
│   ├── index.js                  # Application bootstrap & global debugging hooks
│   ├── three.js                  # Main Galactic Engine renderer & scene graph orchestrator
│   └── render-budget.mjs         # GPU tier classification & physical pixel budget limiter
├── core/
│   ├── audio-bus.js              # 432 Hz Web Audio synthesis & spatial routing
│   └── media-importer.js         # Asset ingestion & texture management
├── data/
│   └── belentani-universe.ts     # Complete dataset: 51 tracks, 14 families, 11 personas
└── shaders/                      # Custom GLSL vertex and fragment shaders
    ├── blackHole*.glsl           # Event horizon & gravitational lensing
    ├── galaxySpiral*.glsl        # Density-wave spiral arms & instanced star billboards
    ├── darkMatter*.glsl          # Bézier gravitational filaments
    └── bloom*.glsl               # High-dynamic-range post-processing effects
```

---

## 🚀 Quickstart & Development

```bash
# Install dependencies
npm ci

# Start development server with HMR
npm run dev

# Run unit tests and render budget checks
npm test

# Build production bundle with automated shield audit
npm run build
```

---

## 📄 License
Distributed under the **MIT License**. See [LICENSE](LICENSE) for details.