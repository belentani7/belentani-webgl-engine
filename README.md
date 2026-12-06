# BELENTANI Galactic Engine — Universo Artístico como Galaxia Interactiva

> **Visualización galáctica completa del catálogo BELENTANI**: 51 tracks, 14 familias artísticas, geografía, demografía, fenómeno WhatsApp, 11 personajes narrativos.
> **Stack**: Three.js r187 + Vite 8 + GLSL + Web Audio 432 Hz. **Gobernanza Intel UHD 620** (modo eco automático).

---

## 🌌 Qué visualiza

| Capa galáctica | Datos BELENTANI | Representación |
|---|---|---|
| **Agujero negro central** | Identidad BELENTANI | Horizonte de eventos + disco acreción 432 Hz + chorros relativistas |
| **Brazos espirales (14)** | Familias artísticas | Ondas de densidad Lin-Shu, color por familia, estrellas = tracks |
| **Nebulosas (3+1)** | Países + Demografía | Ray-marching volumétrico: España, Kuwait, Brasil, H/M |
| **Materia oscura (48)** | WhatsApp shares privados | Filamentos Bézier con lente gravitacional (75% difusión) |
| **Estrellas instanced (51)** | Tracks individuales | Billboards con tamaño=watch time, color=familia, brillo=completion |
| **Constelaciones (11)** | Personajes narrativos | Líneas conectando tracks de familias asociadas |
| **Flujos partículas (8×200)** | Fuentes de tráfico | Cometas: Búsqueda/Sugeridos/Playlists → Tracks |
| **Anillos orbitales (2)** | Demografía | Hombres (88%/94.5%) / Mujeres (12%/5.6%) |

---

## 🎮 Controles

| Tecla | Acción |
|---|---|
| `↑` / `↓` | Velocidad galáctica (0–5) |
| `←` / `→` | Paleta armónica (4) |
| `A` | Toggle audio 432 Hz (216/432/648/864 Hz) |
| `Espacio` | Pausar/Reanudar |
| `H` | Mostrar/Ocultar leyenda |
| `I` | Panel de información |
| `O` | Modo Orbital (por defecto) |
| `F` | Primera persona (Nave 🚀) |
| `C` | Modo Cinemático (Flythrough 🎬) |
| `Click estrella` | Seleccionar track → panel lateral |
| `Rueda / Arrastre` | Zoom / Órbita (modo orbital) |

---

## 📊 Datos integrados (fuente: expediente 4 dic 2025 – 3 dic 2026)

- **YouTube**: 1.167 vistas, 29.8h, 12.879 imp, 3.2% CTR, +4 subs, 64 shares (35 WhatsApp)
- **Spotify**: 7.773 streams / 365 días, 51 lanzamientos
- **Instagram**: 8.661 seguidores, 74.016 plays / 90 días
- **Top familias por tiempo**: Rio's Thick Gun (7.6h), La Deuda (3.5h), Judas (1.8h)
- **Geografía**: España 22.6% (L'Hospitalet 4:03 media), Kuwait 3.2% (Jabriya 4:49), Brasil 1.1%
- **Demografía**: 88% hombres / 94.5% tiempo escucha
- **Tráfico**: Sugeridos 27.3%, Búsqueda 18.4%, Playlists 13.4%
- **WhatsApp**: 75% shares (35 WhatsApp + 13 portapapeles) → "THE QUEEN OF WHATSAPP"

---

## 🛠 Instalación y desarrollo

```powershell
# 1. Instalar dependencias
npm install

# 2. Desarrollo (HMR + GLSL hot reload)
npm run dev

# 3. Build producción (minificado, CSP ready)
npm run build

# 4. Preview build
npm run preview

# 5. Tests unitarios (metadatos, GLSL, gobernanza UHD 620)
npm test

# 6. E2E con Playwright
npm run test:e2e
```

---

## 🏗 Arquitectura técnica

```
src/
├── app/
│   ├── index.js                 # Bootstrap + controles globales
│   └── three.js                 # BelentaniGalacticEngine (clase principal)
├── data/
│   └── belentani-universe.ts    # Capa de datos canónica (51 tracks, 14 familias, stats)
├── shaders/
│   ├── galaxySpiral.glsl/.frag  # Brazos espirales (Lin-Shu + ruido)
│   ├── blackHole.glsl/.frag     # Agujero negro + disco acreción + chorros
│   ├── volumetricNebula.glsl/.frag  # Ray-marching nebulosas
│   ├── darkMatter.glsl/.frag    # Filamentos WhatsApp + lente gravitacional
│   ├── instancedStars.glsl/.frag    # 51 tracks como billboards instanced
│   ├── constellations.glsl/.frag    # 11 personajes como líneas
│   ├── particleFlows.glsl/.frag     # 8 fuentes → tracks
│   ├── orbitalRings.glsl/.frag      # Anillos demográficos
│   ├── bloom.frag               # Bloom separable (horizontal/vertical)
│   ├── bloomComposite.frag      # Tone mapping ACES + exposure
│   ├── chromaticAberration.frag # Separación RGB radial
│   ├── vignetteFilmGrain.frag   # Vineta + grano fotográfico
│   └── postProcessing.glsl      # Quad vertex shader
└── styles/
    └── globals.css              # Design system (glassmorphism, variables)
```

### Gobernanza GPU (auto-detección)

| Perfil | Subdivisiones | DPR máx | Estrellas | Partículas | Post-proc | Volumétrico |
|---|---|---|---|---|---|---|
| **UHD 620 Eco** | 32 | 1.25 | 2.000 | 3.000 | ❌ | ❌ |
| **GPU High** | 64 | 2.0 | 5.000 | 10.000 | ✅ | ✅ |

---

## 🎨 Paletas armónicas (4)

1. **BELENTANI Signature** — Ciano `#00ff9f` / Magenta `#bc13fe`
2. **Oro/Ámbar** — `#ffd700` / `#ff4500`
3. **Neón** — `#00ffff` / `#ff00ff`
4. **Esmeralda/Cobalto** — `#00ff88` / `#1e40af`

---

## 🔊 Audio reactivo 432 Hz

- **Fundamental**: 432 Hz (La científico/natural)
- **Armónicos**: 216 Hz (sub-octava), 648 Hz (3ra), 864 Hz (5ta)
- **Waveforms**: Seno (fundamental) + Triángulo (armónicos)
- **Coupling**: `uAudioEnergy` → vertex displacement + bloom intensity + color pulse
- **Gesto requerido**: Click en botón o tecla `A` (política autoplay)

---

## 📱 Responsive & Accesibilidad

- **Mobile-first**: Touch drag órbita, pinch zoom
- **Reduced motion**: `@media (prefers-reduced-motion)` desactiva animaciones
- **Focus visible**: Outline cian en todos los interactivos
- **ARIA labels**: Botones, canvas, controles
- **Contraste**: WCAG AA en todos los textos UI

---

## 🔒 Seguridad (CSP estricta)

```
default-src 'self';
script-src 'self';
style-src 'self' 'unsafe-inline' https://fonts.googleapis.com;
font-src 'self' https://fonts.gstatic.com;
img-src 'self' data:;
connect-src 'self';
```

---

## 👤 Autor y Licencia

- **Ingeniería**: Pedro Marcos Santos Belentani ([belentani7studio@proton.com](mailto:belentani7studio@proton.com))
- **GitHub**: [@belentani7](https://github.com/belentani7)
- **Web**: [belentani.es](https://belentani.es)
- **Licencia**: MIT (código propio © Pedro Marcos Santos Belentani)
- **Base inicial**: `vite-three-js` (MIT, Doinel Atanasiu)

---

## 🪐 THE QUEEN OF WHATSAPP

> *If WhatsApp voice notes counted as streams, Beyoncé would be crying with envy.*
> 
> *Se áudio de WhatsApp contasse como streaming, Beyoncé estaria chorando de inveja.*
> 
> *Si los audios de WhatsApp contaran como streams, Beyoncé estaría llorando de envidia.*

**BELENTANI** — Pop. Drama. Deseo. Fe. Ficción. 👑