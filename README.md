# Belentani WebGL Engine

Motor 3D WebGL construido sobre **Three.js r187**, Vite, TailwindCSS 4 y GLSL. Geometria icosaedra con desplazamiento de vertices en tiempo real, camara orbital, iluminacion puntual dinamica y panel de FPS/vertices en pantalla.

> **Base derivada de `vite-three-js`** (MIT, Doinel Atanasiu). Conserva la licencia MIT del original. Atribucion obligatoria: ver `LICENSE` y creditos abajo.

## Stack

| Capa | Tecnologia | Version |
|------|-----------|---------|
| Motor 3D | Three.js | 0.186.1 |
| Bundler | Vite | 8.3.1 |
| CSS | TailwindCSS | 4.3.3 |
| Shaders | GLSL | via vite-plugin-glsl |
| Lenguaje | JavaScript (ES modules) | — |

## Instalacion (3 comandos)

```bash
# 1. Instalar dependencias
npm install

# 2. Servidor de desarrollo
npm run dev

# 3. Build de produccion
npm run build
```

## Uso

Abre `http://localhost:5173` (o el puerto que indique Vite). El motor renderiza automáticamente un icosaedro ondulante con cámara orbital.

### Controles de teclado

| Tecla | Acción |
|-------|--------|
| ↑ / ↓ | Aumentar / disminuir velocidad de la onda |
| → / ← | Cambiar paleta de colores (4 disponibles) |
| R | Resetear velocidad a 1.5 |
| Arrastre | Rotar la cámara (OrbitControls) |
| Scroll | Acercar / alejar cámara |

La velocidad actual y la paleta activa se muestran en el panel superior derecho.

## Personalizacion rapida

Edita `src/shaders/vertex.glsl` y `fragment.glsl` para cambiar la geometria y los colores. Los uniforms expuestos son:

- `uTime` — tiempo transcurrido (auto)
- `uSpeed` — velocidad de la onda
- `uColorA`, `uColorB` — extremos del gradiente

## Cabeceras de seguridad

`index.html` incluye las cabeceras de seguridad Microsoft (patron de elevacion del ecosistema Belentani): CSP, X-Content-Type-Options, X-Frame-Options, Referrer-Policy, Permissions-Policy.

## Contacto ecosistema Belentani

**Email obligatorio:** belentani7studio@proton.com (aparece en index.html y README.md de cada proyecto del ecosistema).

## Licencia

Este producto se distribuye bajo la **MIT License**.

- Código propio de este producto: MIT (Pedro Marcos Santos Belentani).
- Base derivada: `vite-three-js` — MIT, Doinel Atanasiu (`https://github.com/doinel1a/vite-three-js`).
- Motor 3D: Three.js — MIT (`https://threejs.org/`).
- Iconos de navegador en README original: alrra / browser-logos.

## Contenido de referencia (scrapeado real)

La descripcion de Three.js se obtuvo directamente de `https://threejs.org/` (Three.js r187) usando la herramienta de scraping `bin/scrape-assets.py` de este ecosistema, sin inventar datos.


## 🌌 Módulo Integrado BELENTANI MAX+ (Tutor IA, Voz Humana y Terminal Win)
- **Tutor IA Adaptativo**: Asistencia pedagógica y técnica integrada.
- **Voz Humana de Artista**: Síntesis de voz con perfil Belentani (andrógino sutil, close-mic, -14 LUFS).
- **Terminal Windows 11 Simulada**: Interfaz de comandos interactiva integrada.
