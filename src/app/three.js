/**
 * BELENTANI GALACTIC ENGINE — Motor 3D WebGL completo
 * Visualización galáctica del universo artístico BELENTANI
 * Three.js r187 + Vite + GLSL + Web Audio API
 * Optimizado para Intel UHD 620 (modo eco) y GPU high-end
 */

import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';

import {
  ARTISTIC_FAMILIES,
  DEMOGRAPHICS,
  GALACTIC_CONFIG,
  GEOGRAPHY,
  NARRATIVE_CHARACTERS,
  PLATFORM_STATS,
  TRACKS,
  TRAFFIC_SOURCES,
  WHATSAPP_PHENOMENON
} from '../data/belentani-universe';
import blackHoleVert from '../shaders/blackHole.glsl';
import blackHoleFrag from '../shaders/blackHoleFrag.glsl';
import chromaticAberrationFrag from '../shaders/chromaticAberrationFrag.glsl';
import constellationsVert from '../shaders/constellations.glsl';
import constellationsFrag from '../shaders/constellationsFrag.glsl';
import darkMatterVert from '../shaders/darkMatter.glsl';
import darkMatterFrag from '../shaders/darkMatterFrag.glsl';
import galaxySpiralVert from '../shaders/galaxySpiral.glsl';
import galaxySpiralFrag from '../shaders/galaxySpiralFrag.glsl';
import starsVert from '../shaders/instancedStars.glsl';
import starsFrag from '../shaders/instancedStarsFrag.glsl';
import orbitalRingsVert from '../shaders/orbitalRings.glsl';
import orbitalRingsFrag from '../shaders/orbitalRingsFrag.glsl';
import particleFlowsVert from '../shaders/particleFlows.glsl';
import particleFlowsFrag from '../shaders/particleFlowsFrag.glsl';
import postVert from '../shaders/postProcessing.glsl';
import vignetteGrainFrag from '../shaders/vignetteFilmGrainFrag.glsl';
import nebulaVert from '../shaders/volumetricNebula.glsl';
import nebulaFrag from '../shaders/volumetricNebulaFrag.glsl';
import { boundedDpr } from './render-budget.mjs';

// ============================================
// CONFIGURACIÓN Y CONSTANTES
// ============================================

const COLOR_PALETTES = [
  { a: 0x00_ff_9f, b: 0xbc_13_fe }, // ciano / magenta (BELENTANI signature)
  { a: 0xff_d7_00, b: 0xff_45_00 }, // oro / ámbar
  { a: 0x00_ff_ff, b: 0xff_00_ff }, // ciano / magenta néon
  { a: 0x00_ff_88, b: 0x1e_40_af } // esmeralda / cobalto
];

function safePaletteIndex(index, total = COLOR_PALETTES.length) {
  return ((index % total) + total) % total;
}

function classifyGPU(gl) {
  let rendererName = '';
  try {
    if (gl) {
      const dbg = gl.getExtension('WEBGL_debug_renderer_info');
      rendererName = String(
        dbg
          ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) || ''
          : gl.getParameter(gl.RENDERER) || ''
      );
    }
  } catch {
    rendererName = '';
  }
  const isIntegrated =
    /uhd\s*620|hd\s*graphics|iris|intel\(r\)\s*uhd|swiftshader|llvmpipe|mesa/i.test(rendererName);
  return {
    integrated: isIntegrated,
    subdivisions: isIntegrated ? 32 : 64,
    maxDPR: isIntegrated ? 1.25 : 2,
    label: isIntegrated ? 'UHD-620 Eco' : 'GPU High',
    maxStars: isIntegrated ? 2000 : 5000,
    maxParticles: isIntegrated ? 3000 : 10_000,
    enablePostProcessing: !isIntegrated,
    enableVolumetric: !isIntegrated
  };
}

// ============================================
// CLASE PRINCIPAL: BELENTANI GALACTIC ENGINE
// ============================================

// Randomness here only changes decorative particle positions and timing.
function visualRandom() {
  // eslint-disable-next-line sonarjs/pseudo-random -- Not used for security or identifiers.
  return Math.random();
}

export default class BelentaniGalacticEngine {
  // Three.js core
  scene;
  camera;
  renderer;
  controls;
  clock;

  // Post-processing
  composer;
  bloomPass;
  bloomComposer;
  chromaticPass;
  vignettePass;

  // Objetos de escena
  blackHole;
  accretionDisk;
  jets;
  galaxyArms;
  nebulae = [];
  darkMatterFilaments;
  instancedStars;
  constellations;
  particleFlows;
  orbitalRings;

  // Uniforms globales
  globalUniforms;

  // Datos
  gpuProfile;
  currentPalette = 0;
  speed = 1;

  // Audio
  audioCtx = null;
  masterGain = null;
  analyser = null;
  oscillators = [];
  audioActive = false;
  audioData = new Float32Array(1024);

  // Cámara
  cameraMode = 'orbital'; // 'orbital' | 'first-person' | 'cinematic'
  cinematicTime = 0;
  cinematicDuration = 120; // segundos

  // Interacción
  raycaster = new THREE.Raycaster();
  mouse = new THREE.Vector2();
  hoveredTrack = null;
  selectedTrack = null;
  tooltipElement = null;
  infoPanelElement = null;

  // Performance
  frameCount = 0;
  lastFPSUpdate = 0;
  currentFPS = 0;

  // Estado
  isVisible = true;
  animationId = 0;

  // Elementos DOM
  canvas;
  container;
  statsElements = {};

  constructor(canvas, container) {
    this.canvas = canvas;
    this.container = container;

    // Detectar GPU
    const probeCanvas = document.createElement('canvas');
    const probeGl = probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
    this.gpuProfile = classifyGPU(probeGl);

    this.initThree();
    this.initScene();
    this.initPostProcessing();
    this.initAudio();
    this.initUI();
    this.bindEvents();
    this.buildGalaxy();

    this.render();
  }

  // ============================================
  // INICIALIZACIÓN THREE.JS
  // ============================================

  initThree() {
    const width = Math.max(1, window.innerWidth);
    const height = Math.max(1, window.innerHeight);

    // Escena
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(GALACTIC_CONFIG.colorPalette.background);

    // Cámara
    this.camera = new THREE.PerspectiveCamera(
      GALACTIC_CONFIG.camera.fov,
      width / height,
      GALACTIC_CONFIG.camera.near,
      GALACTIC_CONFIG.camera.far
    );
    this.camera.position.set(
      GALACTIC_CONFIG.camera.initialPosition.x,
      GALACTIC_CONFIG.camera.initialPosition.y,
      GALACTIC_CONFIG.camera.initialPosition.z
    );
    this.scene.add(this.camera);

    // Renderer
    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      alpha: true,
      antialias: !this.gpuProfile.integrated,
      preserveDrawingBuffer: false,
      powerPreference: this.gpuProfile.integrated ? 'low-power' : 'high-performance'
    });
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(
      boundedDpr(
        width,
        height,
        Math.min(window.devicePixelRatio || 1, this.gpuProfile.maxDPR),
        this.gpuProfile.integrated
      )
    );
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = GALACTIC_CONFIG.postProcessing.exposure;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;

    // Controles orbitales
    this.controls = new OrbitControls(this.camera, this.canvas);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.03;
    this.controls.minDistance = 2;
    this.controls.maxDistance = 100;
    this.controls.enablePan = true;
    this.controls.autoRotate = false;
    this.controls.autoRotateSpeed = 0.2;

    // Reloj - THREE.Clock funciona (Timer API inestable en r186)
    this.clock = new THREE.Clock();

    // Uniforms globales
    this.globalUniforms = {
      uTime: { value: 0 },
      uSpeed: { value: this.speed },
      uAudioEnergy: { value: 0 },
      uGalaxyTime: { value: 0 },
      uGalaxyCenter: { value: new THREE.Vector3(0, 0, 0) },
      uCameraPos: { value: new THREE.Vector3() }
    };
  }

  // ============================================
  // ESCENA BASE (luces, entorno)
  // ============================================

  initScene() {
    this.addAmbientLights();
  }

  // ============================================
  // POST-PROCESSING
  // ============================================

  initPostProcessing() {
    if (!this.gpuProfile.enablePostProcessing) return;

    const renderScene = new RenderPass(this.scene, this.camera);

    // Bloom personalizado (UnrealBloomPass tiene problemas en algunas GPUs)
    this.bloomPass = new UnrealBloomPass(
      new THREE.Vector2(window.innerWidth, window.innerHeight),
      GALACTIC_CONFIG.postProcessing.bloom.strength,
      GALACTIC_CONFIG.postProcessing.bloom.radius,
      GALACTIC_CONFIG.postProcessing.bloom.threshold
    );

    // Chromatic Aberration
    this.chromaticPass = new ShaderPass({
      uniforms: {
        uScene: { value: null },
        uOffset: { value: GALACTIC_CONFIG.postProcessing.chromaticAberration.offset },
        uCenter: { value: new THREE.Vector2(0.5, 0.5) }
      },
      vertexShader: postVert,
      fragmentShader: chromaticAberrationFrag
    });

    // Vignette + Film Grain
    this.vignettePass = new ShaderPass({
      uniforms: {
        uScene: { value: null },
        uVignetteOffset: { value: GALACTIC_CONFIG.postProcessing.vignette.offset },
        uVignetteDarkness: { value: GALACTIC_CONFIG.postProcessing.vignette.darkness },
        uGrainStrength: { value: GALACTIC_CONFIG.postProcessing.filmGrain.strength },
        uTime: { value: 0 }
      },
      vertexShader: postVert,
      fragmentShader: vignetteGrainFrag
    });

    // Composer principal
    this.composer = new EffectComposer(this.renderer);
    this.composer.addPass(renderScene);
    this.composer.addPass(this.bloomPass);
    this.composer.addPass(this.chromaticPass);
    this.composer.addPass(this.vignettePass);
    this.composer.setSize(window.innerWidth, window.innerHeight);
  }

  // ============================================
  // AUDIO REACTIVO (432 Hz)
  // ============================================

  initAudio() {
    const AudioContext = globalThis.AudioContext || globalThis.webkitAudioContext;
    if (!AudioContext) return;

    this.audioCtx = new AudioContext();
    this.masterGain = this.audioCtx.createGain();
    this.masterGain.gain.value = 0.0001;
    this.masterGain.connect(this.audioCtx.destination);

    // Analyser para datos de frecuencia
    this.analyser = this.audioCtx.createAnalyser();
    this.analyser.fftSize = 2048;
    this.analyser.smoothingTimeConstant = 0.8;
    this.masterGain.connect(this.analyser);

    // Osciladores armónicos base 432 Hz
    const freqs = [216, 432, 648, 864]; // sub-octava, fundamental, 3ra, 5ta
    this.oscillators = freqs.map((freq, index) => {
      const osc = this.audioCtx.createOscillator();
      const gain = this.audioCtx.createGain();
      osc.type = index === 1 ? 'sine' : 'triangle';
      osc.frequency.value = freq;
      gain.gain.value = index === 1 ? 0.4 : 0.15;
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start();
      return { osc, gain };
    });
  }

  toggleAudio() {
    if (!this.audioCtx) return;

    if (this.audioCtx.state === 'suspended') {
      this.audioCtx.resume();
    }

    this.audioActive = !this.audioActive;
    const now = this.audioCtx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setTargetAtTime(this.audioActive ? 0.08 : 0.0001, now, 0.2);

    this.updateAudioButton();
  }

  updateAudioButton() {
    const button = document.querySelector('#audio-btn');
    if (!button) {
      return;
    }

    button.textContent = this.audioActive ? '🔊 432 Hz: ON' : '🔇 432 Hz: OFF';
    button.setAttribute('aria-pressed', this.audioActive);
  }

  getAudioEnergy() {
    if (!this.analyser || !this.audioActive) return 0;
    this.analyser.getFloatFrequencyData(this.audioData);
    // Promedio de frecuencias medias (200-2000 Hz)
    let sum = 0;
    const start = Math.floor(
      (200 / (this.audioCtx.sampleRate / 2)) * this.analyser.frequencyBinCount
    );
    const end = Math.floor(
      (2000 / (this.audioCtx.sampleRate / 2)) * this.analyser.frequencyBinCount
    );
    for (let index = start; index < end; index++) {
      sum += Math.pow(10, this.audioData[index] / 20);
    }
    return Math.min((sum / (end - start)) * 10, 1);
  }

  // ============================================
  // UI ELEMENTOS
  // ============================================

  initUI() {
    // Crear overlay de stats
    this.createStatsOverlay();

    // Tooltip
    this.tooltipElement = document.createElement('div');
    this.tooltipElement.id = 'belentani-tooltip';
    this.tooltipElement.className = 'belentani-tooltip hidden';
    this.container.append(this.tooltipElement);

    // Panel de info lateral
    this.infoPanelElement = document.createElement('div');
    this.infoPanelElement.id = 'belentani-info-panel';
    this.infoPanelElement.className = 'belentani-info-panel';
    this.infoPanelElement.innerHTML = this.getInfoPanelHTML();
    this.container.append(this.infoPanelElement);

    // Controles de cámara
    this.createCameraControls();

    // Leyenda
    this.createLegend();
  }

  createStatsOverlay() {
    const overlay = document.createElement('div');
    overlay.id = 'belentani-stats';
    overlay.className = 'belentani-stats';
    overlay.innerHTML = `
      <div class="stat-row">
        <span class="stat-label">FPS:</span>
        <span id="fps" class="stat-value">0</span>
      </div>
      <div class="stat-row">
        <span class="stat-label">GPU:</span>
        <span id="gpu-mode" class="stat-value">${this.gpuProfile.label}</span>
      </div>
      <div class="stat-row">
        <span class="stat-label">Estrellas:</span>
        <span id="star-count" class="stat-value">0</span>
      </div>
      <div class="stat-row">
        <span class="stat-label">Velocidad:</span>
        <span id="speed" class="stat-value">1.0 · Paleta 1</span>
      </div>
      <div class="stat-row">
        <span class="stat-label">Audio:</span>
        <button id="audio-btn" class="stat-btn">🔇 432 Hz: OFF</button>
      </div>
      <div class="stat-row">
        <span class="stat-label">Modo cámara:</span>
        <span id="camera-mode" class="stat-value">Orbital</span>
      </div>
    `;
    this.container.append(overlay);

    this.statsElements = {
      fps: document.querySelector('#fps'),
      gpu: document.querySelector('#gpu-mode'),
      stars: document.querySelector('#star-count'),
      speed: document.querySelector('#speed'),
      audioBtn: document.querySelector('#audio-btn'),
      cameraMode: document.querySelector('#camera-mode')
    };

    if (this.statsElements.audioBtn) {
      this.statsElements.audioBtn.addEventListener('click', () => this.toggleAudio());
    }
  }

  createCameraControls() {
    const controls = document.createElement('div');
    controls.id = 'belentani-camera-controls';
    controls.className = 'belentani-camera-controls';
    controls.innerHTML = `
      <button data-mode="orbital" class="cam-btn active" title="Orbital (O)">🌐 Orbital</button>
      <button data-mode="first-person" class="cam-btn" title="Primera persona (F)">🚀 Nave</button>
      <button data-mode="cinematic" class="cam-btn" title="Cinemático (C)">🎬 Cine</button>
    `;
    this.container.append(controls);

    for (const button of controls.querySelectorAll('.cam-btn')) {
      button.addEventListener('click', () => this.setCameraMode(button.dataset.mode));
    }
  }

  createLegend() {
    const legend = document.createElement('div');
    legend.id = 'belentani-legend';
    legend.className = 'belentani-legend';
    legend.innerHTML = this.getLegendHTML();
    this.container.append(legend);
  }

  getLegendHTML() {
    return `
      <div class="legend-header">🌌 LEYENDA GALÁCTICA BELENTANI</div>
      <div class="legend-sections">
        <div class="legend-section">
          <h4>🪐 Familias Artísticas (Brazos Espirales)</h4>
          ${ARTISTIC_FAMILIES.map(
            (f) => `
            <div class="legend-item" data-family="${f.id}">
              <span class="legend-color" style="background: #${f.color.toString(16).padStart(6, '0')}"></span>
              <span class="legend-name">${f.name}</span>
              <span class="legend-stats">${f.totalViews} vistas · ${f.totalWatchHours.toFixed(1)}h</span>
            </div>
          `
          ).join('')}
        </div>
        <div class="legend-section">
          <h4>☁️ Nebulosas (Geografía / Demografía)</h4>
          ${GEOGRAPHY.map(
            (g) => `
            <div class="legend-item">
              <span class="legend-color" style="background: #${g.color.toString(16).padStart(6, '0')}"></span>
              <span class="legend-name">${g.country}</span>
              <span class="legend-stats">${g.views} vistas · ${g.watchHours.toFixed(1)}h</span>
            </div>
          `
          ).join('')}
          <div class="legend-item">
            <span class="legend-color" style="background: #00ff9f"></span>
            <span class="legend-name">Hombres (88% / 94.5% tiempo)</span>
          </div>
          <div class="legend-item">
            <span class="legend-color" style="background: #bc13fe"></span>
            <span class="legend-name">Mujeres (12% / 5.6% tiempo)</span>
          </div>
        </div>
        <div class="legend-section">
          <h4>🌑 Materia Oscura (WhatsApp)</h4>
          <div class="legend-item">
            <span class="legend-color" style="background: #25d366"></span>
            <span class="legend-name">48 shares privados (75%)</span>
            <span class="legend-stats">"Queen of WhatsApp"</span>
          </div>
        </div>
        <div class="legend-section">
          <h4>⭐ Constelaciones (Personajes)</h4>
          ${NARRATIVE_CHARACTERS.map(
            (c) => `
            <div class="legend-item" data-character="${c.id}">
              <span class="legend-symbol">${c.symbol}</span>
              <span class="legend-name">${c.name}</span>
            </div>
          `
          ).join('')}
        </div>
        <div class="legend-section">
          <h4>☄️ Flujos (Fuentes de Tráfico)</h4>
          ${TRAFFIC_SOURCES.map(
            (t) => `
            <div class="legend-item">
              <span class="legend-color" style="background: #${t.color.toString(16).padStart(6, '0')}"></span>
              <span class="legend-name">${t.icon} ${t.name}</span>
              <span class="legend-stats">${t.viewsPercent}% vistas</span>
            </div>
          `
          ).join('')}
        </div>
      </div>
      <div class="legend-footer">
        <kbd>H</kbd> Ocultar/Mostrar · <kbd>Espacio</kbd> Pausa · <kbd>←/→</kbd> Paleta · <kbd>↑/↓</kbd> Velocidad
      </div>
    `;
  }

  getInfoPanelHTML() {
    return `
      <div class="info-panel-header">
        <h3>BELENTANI UNIVERSE</h3>
        <button id="close-panel" class="close-btn" aria-label="Cerrar">×</button>
      </div>
      <div class="info-panel-content">
        <div class="info-section">
          <h4>📊 Estadísticas Globales</h4>
          <dl class="stats-list">
            <dt>YouTube (365 días)</dt><dd>${PLATFORM_STATS.youtube.views.toLocaleString()} vistas · ${PLATFORM_STATS.youtube.watchHours}h · CTR ${PLATFORM_STATS.youtube.ctr}%</dd>
            <dt>Spotify (365 días)</dt><dd>${PLATFORM_STATS.spotify.streams365.toLocaleString()} streams · ${PLATFORM_STATS.spotify.releases} lanzamientos</dd>
            <dt>Instagram (90 días)</dt><dd>${PLATFORM_STATS.instagram.plays90d.toLocaleString()} plays · ${PLATFORM_STATS.instagram.followers.toLocaleString()} seguidores</dd>
            <dt>Lanzamientos totales</dt><dd>51 tracks en catálogo</dd>
          </dl>
        </div>
        <div class="info-section">
          <h4>🎭 Fenómeno WhatsApp</h4>
          <p class="whatsapp-quote">"${WHATSAPP_PHENOMENON.quote}"</p>
          <p class="whatsapp-quote-pt">"${WHATSAPP_PHENOMENON.quotePt}"</p>
          <dl class="stats-list">
            <dt>Shares totales</dt><dd>64</dd>
            <dt>WhatsApp</dt><dd>35 (54.7%)</dd>
            <dt>Portapapeles</dt><dd>13 (20.3%)</dd>
            <dt>Difusión privada total</dt><dd>75%</dd>
          </dl>
        </div>
        <div class="info-section">
          <h4>🌍 Top Geografías</h4>
          ${GEOGRAPHY.map(
            (g) => `
            <dl class="stats-list">
              <dt>${g.country}</dt><dd>${g.views} vistas · ${g.watchHours.toFixed(1)}h · ${g.avgWatchSec.toFixed(0)}s media</dd>
            </dl>
          `
          ).join('')}
        </div>
        <div class="info-section">
          <h4>👥 Demografía</h4>
          <dl class="stats-list">
            <dt>Hombres</dt><dd>88% vistas · 94.5% tiempo · ${DEMOGRAPHICS[0].avgWatchSec}s media</dd>
            <dt>Mujeres</dt><dd>12% vistas · 5.6% tiempo · ${DEMOGRAPHICS[1].avgWatchSec}s media</dd>
          </dl>
        </div>
      </div>
    `;
  }

  // ============================================
  // CONSTRUCCIÓN DE LA GALAXIA
  // ============================================

  buildGalaxy() {
    // 1. Agujero negro central (identidad BELENTANI)
    this.createBlackHole();

    // 2. Brazos espirales (familias artísticas)
    this.createGalaxyArms();

    // 3. Nebulosas (geografía/demografía)
    if (this.gpuProfile.enableVolumetric) {
      this.createNebulae();
    }

    // 4. Materia oscura (WhatsApp)
    this.createDarkMatter();

    // 5. Estrellas instanced (tracks individuales)
    this.createInstancedStars();

    // 6. Constelaciones (personajes narrativos)
    this.createConstellations();

    // 7. Flujos de partículas (fuentes de tráfico)
    this.createParticleFlows();

    // 8. Anillos orbitales (demografía)
    this.createOrbitalRings();

    // Luces ambientales
    this.addAmbientLights();
  }

  createBlackHole() {
    const bhConfig = GALACTIC_CONFIG.blackHole;

    // Geometría: esfera para horizonte + disco + conos
    const horizonGeo = new THREE.SphereGeometry(bhConfig.radius, 64, 64);
    const diskGeo = new THREE.RingGeometry(
      bhConfig.accretionDisk.innerRadius,
      bhConfig.accretionDisk.outerRadius,
      128,
      8
    );
    diskGeo.rotateX(-Math.PI / 2);

    // Jet geometries (conos)
    const jetGeo = new THREE.ConeGeometry(0.08, 2.5, 16, 1, true);
    jetGeo.translate(0, 1.25, 0);

    // Materiales con shaders custom
    const horizonMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: this.globalUniforms.uTime,
        uAudioEnergy: this.globalUniforms.uAudioEnergy,
        uEventHorizonRadius: { value: bhConfig.radius },
        uDiskInnerRadius: { value: bhConfig.accretionDisk.innerRadius },
        uDiskOuterRadius: { value: bhConfig.accretionDisk.outerRadius },
        uDiskColorInner: { value: new THREE.Color(bhConfig.accretionDisk.colorInner) },
        uDiskColorOuter: { value: new THREE.Color(bhConfig.accretionDisk.colorOuter) },
        uJetColor: { value: new THREE.Color(0xff_6b_8a) },
        uDistortionStrength: { value: bhConfig.eventHorizon.distortionStrength }
      },
      vertexShader: blackHoleVert,
      fragmentShader: blackHoleFrag,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide
    });

    const diskMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: this.globalUniforms.uTime,
        uAudioEnergy: this.globalUniforms.uAudioEnergy,
        uEventHorizonRadius: { value: bhConfig.radius },
        uDiskInnerRadius: { value: bhConfig.accretionDisk.innerRadius },
        uDiskOuterRadius: { value: bhConfig.accretionDisk.outerRadius },
        uDiskColorInner: { value: new THREE.Color(bhConfig.accretionDisk.colorInner) },
        uDiskColorOuter: { value: new THREE.Color(bhConfig.accretionDisk.colorOuter) },
        uJetColor: { value: new THREE.Color(0xff_6b_8a) },
        uDistortionStrength: { value: bhConfig.eventHorizon.distortionStrength }
      },
      vertexShader: blackHoleVert,
      fragmentShader: blackHoleFrag,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide
    });

    const jetMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: this.globalUniforms.uTime,
        uAudioEnergy: this.globalUniforms.uAudioEnergy,
        uEventHorizonRadius: { value: bhConfig.radius },
        uDiskInnerRadius: { value: bhConfig.accretionDisk.innerRadius },
        uDiskOuterRadius: { value: bhConfig.accretionDisk.outerRadius },
        uDiskColorInner: { value: new THREE.Color(bhConfig.accretionDisk.colorInner) },
        uDiskColorOuter: { value: new THREE.Color(bhConfig.accretionDisk.colorOuter) },
        uJetColor: { value: new THREE.Color(0xff_6b_8a) },
        uDistortionStrength: { value: bhConfig.eventHorizon.distortionStrength }
      },
      vertexShader: blackHoleVert,
      fragmentShader: blackHoleFrag,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide
    });

    // Horizonte de eventos
    this.blackHole = new THREE.Mesh(horizonGeo, horizonMat);
    this.scene.add(this.blackHole);

    // Disco de acreción
    this.accretionDisk = new THREE.Mesh(diskGeo, diskMat);
    this.scene.add(this.accretionDisk);

    // Chorros (arriba y abajo)
    this.jets = new THREE.Group();
    const jetUp = new THREE.Mesh(jetGeo, jetMat);
    const jetDown = new THREE.Mesh(jetGeo, jetMat);
    jetDown.rotation.x = Math.PI;
    this.jets.add(jetUp, jetDown);
    this.scene.add(this.jets);
  }

  createGalaxyArms() {
    const armsConfig = GALACTIC_CONFIG.spiralArms;
    const armCount = ARTISTIC_FAMILIES.length;

    // Geometría: plano grande subdividido para displacement en vertex shader
    const geometry = new THREE.PlaneGeometry(
      armsConfig.maxRadius * 2,
      armsConfig.maxRadius * 2,
      256,
      256
    );
    geometry.rotateX(-Math.PI / 2);

    // Colores de familias como uniforms
    const familyColors = ARTISTIC_FAMILIES.map((f) => new THREE.Color(f.color));

    const material = new THREE.ShaderMaterial({
      uniforms: {
        uTime: this.globalUniforms.uTime,
        uSpeed: this.globalUniforms.uSpeed,
        uAudioEnergy: this.globalUniforms.uAudioEnergy,
        uArmCount: { value: armCount },
        uBaseRadius: { value: armsConfig.baseRadius },
        uMaxRadius: { value: armsConfig.maxRadius },
        uArmWidth: { value: armsConfig.armWidth },
        uColorA: { value: familyColors[0] || new THREE.Color(0x00_ff_9f) },
        uColorB: { value: familyColors[1] || new THREE.Color(0xbc_13_fe) },
        uColorC: { value: familyColors[2] || new THREE.Color(0xff_d7_00) },
        uColorD: { value: familyColors[3] || new THREE.Color(0xff_9f_00) },
        uColorE: { value: familyColors[4] || new THREE.Color(0xff_45_00) },
        uColorF: { value: familyColors[5] || new THREE.Color(0x00_ff_ff) },
        uColorG: { value: familyColors[6] || new THREE.Color(0x1e_40_af) },
        uColorH: { value: familyColors[7] || new THREE.Color(0x8b_00_00) },
        uColorI: { value: familyColors[8] || new THREE.Color(0xdc_14_3c) },
        uColorJ: { value: familyColors[9] || new THREE.Color(0x80_00_80) },
        uColorK: { value: familyColors[10] || new THREE.Color(0x46_82_b4) },
        uColorL: { value: familyColors[11] || new THREE.Color(0xff_d7_00) },
        uColorM: { value: familyColors[12] || new THREE.Color(0x80_80_80) },
        uColorN: { value: familyColors[13] || new THREE.Color(0xff_ff_ff) }
      },
      vertexShader: galaxySpiralVert,
      fragmentShader: galaxySpiralFrag,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide
    });

    this.galaxyArms = new THREE.Mesh(geometry, material);
    this.scene.add(this.galaxyArms);
  }

  createNebulae() {
    // Una nebulosa por país + una para demografía
    const nebulaConfigs = [
      ...GEOGRAPHY.map((g) => ({
        center: new THREE.Vector3(
          (visualRandom() - 0.5) * 10,
          (visualRandom() - 0.5) * 3,
          (visualRandom() - 0.5) * 10
        ),
        radius: GALACTIC_CONFIG.nebulae.baseSize + visualRandom() * GALACTIC_CONFIG.nebulae.maxSize,
        color: new THREE.Color(g.color),
        secondaryColor: new THREE.Color(g.color).multiplyScalar(0.5),
        density: 0.3 + (g.views / 300) * 0.4,
        type: 0 // geografía
      })),
      {
        center: new THREE.Vector3(0, 5, 0),
        radius: 4,
        color: new THREE.Color(0x00_ff_9f),
        secondaryColor: new THREE.Color(0xbc_13_fe),
        density: 0.2,
        type: 1 // demografía
      }
    ];

    for (const config of nebulaConfigs) {
      const geometry = new THREE.SphereGeometry(config.radius, 32, 32);

      const material = new THREE.ShaderMaterial({
        uniforms: {
          uTime: this.globalUniforms.uTime,
          uAudioEnergy: this.globalUniforms.uAudioEnergy,
          uNebulaColor: { value: config.color },
          uNebulaColorSecondary: { value: config.secondaryColor },
          uNebulaCenter: { value: config.center },
          uNebulaRadius: { value: config.radius },
          uNebulaDensity: { value: config.density },
          uNebulaType: { value: config.type },
          uCameraPos: this.globalUniforms.uCameraPos
        },
        vertexShader: nebulaVert,
        fragmentShader: nebulaFrag,
        transparent: true,
        depthWrite: false,
        side: THREE.BackSide // renderizar interior
      });

      const nebula = new THREE.Mesh(geometry, material);
      nebula.position.copy(config.center);
      nebula.userData = { config };
      this.nebulae.push(nebula);
      this.scene.add(nebula);
    }
  }

  createDarkMatter() {
    const dmConfig = GALACTIC_CONFIG.darkMatter;
    const filamentCount = dmConfig.filamentCount;

    // Geometría instanced: tubo segmentado
    const tubeSegments = 32;
    const radialSegments = 8;
    const geometry = new THREE.CylinderGeometry(0.03, 0.03, 1, radialSegments, tubeSegments, true);
    geometry.rotateX(Math.PI / 2);

    // Datos por instancia
    const instanceCount = filamentCount * tubeSegments;
    const startPositions = new Float32Array(instanceCount * 3);
    const endPositions = new Float32Array(instanceCount * 3);
    const filamentIds = new Float32Array(instanceCount);
    const phases = new Float32Array(instanceCount);

    let index = 0;
    for (let f = 0; f < filamentCount; f++) {
      for (let s = 0; s < tubeSegments; s++) {
        const t = s / (tubeSegments - 1);
        startPositions[index * 3] = 0;
        startPositions[index * 3 + 1] = 0;
        startPositions[index * 3 + 2] = 0;
        endPositions[index * 3] = 0;
        endPositions[index * 3 + 1] = 0;
        endPositions[index * 3 + 2] = 0;
        filamentIds[index] = f;
        phases[index] = t;
        index++;
      }
    }

    geometry.setAttribute(
      'instanceStartPos',
      new THREE.InstancedBufferAttribute(startPositions, 3)
    );
    geometry.setAttribute('instanceEndPos', new THREE.InstancedBufferAttribute(endPositions, 3));
    geometry.setAttribute('instanceFilamentId', new THREE.InstancedBufferAttribute(filamentIds, 1));
    geometry.setAttribute('instancePhase', new THREE.InstancedBufferAttribute(phases, 1));

    const material = new THREE.ShaderMaterial({
      uniforms: {
        uTime: this.globalUniforms.uTime,
        uAudioEnergy: this.globalUniforms.uAudioEnergy,
        uFilamentCount: { value: filamentCount },
        uDarkMatterColor: { value: new THREE.Color(dmConfig.color) },
        uGravitationalLensing: { value: dmConfig.gravitationalLensing },
        uGalaxyCenter: this.globalUniforms.uGalaxyCenter
      },
      vertexShader: darkMatterVert,
      fragmentShader: darkMatterFrag,
      transparent: true,
      depthWrite: false
    });

    this.darkMatterFilaments = new THREE.InstancedMesh(geometry, material, instanceCount);
    this.darkMatterFilaments.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.scene.add(this.darkMatterFilaments);
  }

  createInstancedStars() {
    // Crear una estrella por track (50 tracks)
    const tracks = TRACKS;
    const starCount = tracks.length;

    // Geometría base: quad para billboarding
    const geometry = new THREE.PlaneGeometry(1, 1);

    // Datos por instancia
    const positions = new Float32Array(starCount * 3);
    const sizes = new Float32Array(starCount);
    const colors = new Float32Array(starCount * 3);
    const completions = new Float32Array(starCount);
    const views = new Float32Array(starCount);
    const durations = new Float32Array(starCount);
    const armIndices = new Float32Array(starCount);
    const trackIds = new Float32Array(starCount);

    for (const [index, track] of tracks.entries()) {
      // Posición en el brazo espiral correspondiente
      const family = ARTISTIC_FAMILIES.find((f) => f.id === track.family) || ARTISTIC_FAMILIES[0];
      const armIndex = ARTISTIC_FAMILIES.indexOf(family);

      // Posición pseudo-aleatoria en el brazo
      const angle =
        (index / tracks.length) * Math.PI * 2 +
        armIndex * ((Math.PI * 2) / ARTISTIC_FAMILIES.length);
      const radius = THREE.MathUtils.lerp(
        GALACTIC_CONFIG.spiralArms.baseRadius,
        GALACTIC_CONFIG.spiralArms.maxRadius,
        track.views / 120 // normalizado por vistas máximas
      );
      const height = (visualRandom() - 0.5) * 0.5;

      positions[index * 3] = Math.cos(angle) * radius;
      positions[index * 3 + 1] = height;
      positions[index * 3 + 2] = Math.sin(angle) * radius;

      // Tamaño basado en watch time
      sizes[index] = 0.02 + (track.watchTimeHours / 4.1) * 0.08; // max 4.1h = Rio's Thick Gun

      // Color de familia
      const color = new THREE.Color(family.color);
      colors[index * 3] = color.r;
      colors[index * 3 + 1] = color.g;
      colors[index * 3 + 2] = color.b;

      completions[index] = track.completionRate / 100;
      views[index] = Math.log10(track.views + 1) / Math.log10(120);
      durations[index] = track.durationSec / 400; // normalizado
      armIndices[index] = armIndex;
      trackIds[index] = index;
    }

    geometry.setAttribute('instancePosition', new THREE.InstancedBufferAttribute(positions, 3));
    geometry.setAttribute('instanceSize', new THREE.InstancedBufferAttribute(sizes, 1));
    geometry.setAttribute('instanceColor', new THREE.InstancedBufferAttribute(colors, 3));
    geometry.setAttribute('instanceCompletion', new THREE.InstancedBufferAttribute(completions, 1));
    geometry.setAttribute('instanceViews', new THREE.InstancedBufferAttribute(views, 1));
    geometry.setAttribute('instanceDuration', new THREE.InstancedBufferAttribute(durations, 1));
    geometry.setAttribute('instanceArmIndex', new THREE.InstancedBufferAttribute(armIndices, 1));
    geometry.setAttribute('instanceTrackId', new THREE.InstancedBufferAttribute(trackIds, 1));

    const material = new THREE.ShaderMaterial({
      uniforms: {
        uTime: this.globalUniforms.uTime,
        uSpeed: this.globalUniforms.uSpeed,
        uAudioEnergy: this.globalUniforms.uAudioEnergy,
        uGalaxyTime: this.globalUniforms.uTime,
        uGalaxyCenter: this.globalUniforms.uGalaxyCenter,
        uCameraPos: this.globalUniforms.uCameraPos,
        uHighlightTrack: { value: false },
        uHighlightTrackId: { value: -1 }
      },
      vertexShader: starsVert,
      fragmentShader: starsFrag,
      transparent: true,
      depthWrite: false
    });

    this.instancedStars = new THREE.InstancedMesh(geometry, material, starCount);
    this.instancedStars.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.instancedStars.userData.trackData = tracks;
    this.scene.add(this.instancedStars);

    // Actualizar contador
    if (this.statsElements.stars) {
      this.statsElements.stars.textContent = starCount.toLocaleString();
    }
  }

  createConstellations() {
    // Líneas conectando tracks que forman personajes
    const constellations = NARRATIVE_CHARACTERS.filter((c) => c.associatedFamilies.length > 0);

    // Para cada constelación, crear líneas entre tracks de sus familias
    const lineSegments = [];

    for (const [charIndex, character] of constellations.entries()) {
      const familyTracks = TRACKS.filter((t) => character.associatedFamilies.includes(t.family));

      // Conectar tracks cercanos en el mismo brazo
      for (let index = 0; index < familyTracks.length - 1; index++) {
        for (let index_ = index + 1; index_ < familyTracks.length; index_++) {
          const t1 = familyTracks[index];
          const t2 = familyTracks[index_];

          // Solo conectar si están en familias asociadas
          if (
            character.associatedFamilies.includes(t1.family) &&
            character.associatedFamilies.includes(t2.family)
          ) {
            lineSegments.push({
              characterId: charIndex,
              track1: t1,
              track2: t2,
              strength: Math.min(t1.views, t2.views) / 120
            });
          }
        }
      }
    }

    if (lineSegments.length === 0) return;

    const segmentCount = lineSegments.length;
    const geometry = new THREE.PlaneGeometry(1, 1);

    const startPositions = new Float32Array(segmentCount * 3);
    const endPositions = new Float32Array(segmentCount * 3);
    const constellationIds = new Float32Array(segmentCount);
    const strengths = new Float32Array(segmentCount);

    for (const [index, seg] of lineSegments.entries()) {
      // Posiciones aproximadas (se calculan igual que en instancedStars)
      const fam1 =
        ARTISTIC_FAMILIES.find((f) => f.id === seg.track1.family) || ARTISTIC_FAMILIES[0];
      const fam2 =
        ARTISTIC_FAMILIES.find((f) => f.id === seg.track2.family) || ARTISTIC_FAMILIES[0];
      const arm1 = ARTISTIC_FAMILIES.indexOf(fam1);
      const arm2 = ARTISTIC_FAMILIES.indexOf(fam2);

      const angle1 =
        (TRACKS.indexOf(seg.track1) / TRACKS.length) * Math.PI * 2 +
        arm1 * ((Math.PI * 2) / ARTISTIC_FAMILIES.length);
      const angle2 =
        (TRACKS.indexOf(seg.track2) / TRACKS.length) * Math.PI * 2 +
        arm2 * ((Math.PI * 2) / ARTISTIC_FAMILIES.length);
      const radius1 = THREE.MathUtils.lerp(2, 8, seg.track1.views / 120);
      const radius2 = THREE.MathUtils.lerp(2, 8, seg.track2.views / 120);

      startPositions[index * 3] = Math.cos(angle1) * radius1;
      startPositions[index * 3 + 1] = 0;
      startPositions[index * 3 + 2] = Math.sin(angle1) * radius1;

      endPositions[index * 3] = Math.cos(angle2) * radius2;
      endPositions[index * 3 + 1] = 0;
      endPositions[index * 3 + 2] = Math.sin(angle2) * radius2;

      constellationIds[index] = seg.characterId;
      strengths[index] = seg.strength;
    }

    geometry.setAttribute(
      'instanceStartPos',
      new THREE.InstancedBufferAttribute(startPositions, 3)
    );
    geometry.setAttribute('instanceEndPos', new THREE.InstancedBufferAttribute(endPositions, 3));
    geometry.setAttribute(
      'instanceConstellationId',
      new THREE.InstancedBufferAttribute(constellationIds, 1)
    );
    geometry.setAttribute(
      'instanceConnectionStrength',
      new THREE.InstancedBufferAttribute(strengths, 1)
    );

    const material = new THREE.ShaderMaterial({
      uniforms: {
        uTime: this.globalUniforms.uTime,
        uAudioEnergy: this.globalUniforms.uAudioEnergy,
        uConnectionDistance: { value: GALACTIC_CONFIG.constellations.connectionDistance },
        uConstellationColor: { value: new THREE.Color(0xff_ff_ff) },
        uGlowIntensity: { value: GALACTIC_CONFIG.constellations.glowIntensity },
        uConstellationId: { value: 0 }, // se actualiza por frame
        uCameraPos: this.globalUniforms.uCameraPos
      },
      vertexShader: constellationsVert,
      fragmentShader: constellationsFrag,
      transparent: true,
      depthWrite: false
    });

    this.constellations = new THREE.InstancedMesh(geometry, material, segmentCount);
    this.constellations.userData.segments = lineSegments;
    this.scene.add(this.constellations);
  }

  createParticleFlows() {
    // Partículas fluyendo de fuentes de tráfico hacia tracks
    const flows = [];

    for (const [sourceIndex, source] of TRAFFIC_SOURCES.entries()) {
      const particlesPerSource = GALACTIC_CONFIG.particleFlows.particlesPerSource;

      // Tracks objetivo ponderados por vistas
      const targetTracks = TRACKS.filter((t) => t.views > 5)
        .toSorted((a, b) => b.views - a.views)
        .slice(0, 20);

      for (let p = 0; p < particlesPerSource; p++) {
        const target = targetTracks[p % targetTracks.length];
        const fam = ARTISTIC_FAMILIES.find((f) => f.id === target.family) || ARTISTIC_FAMILIES[0];
        const armIndex = ARTISTIC_FAMILIES.indexOf(fam);
        const angle =
          (TRACKS.indexOf(target) / TRACKS.length) * Math.PI * 2 +
          armIndex * ((Math.PI * 2) / ARTISTIC_FAMILIES.length);
        const radius = THREE.MathUtils.lerp(2, 8, target.views / 120);

        // Posición de fuente (aleatoria en esfera externa)
        const sourceAngle = (sourceIndex / TRAFFIC_SOURCES.length) * Math.PI * 2;
        const sourceRadius = 15;

        flows.push({
          sourceId: sourceIndex,
          sourcePos: new THREE.Vector3(
            Math.cos(sourceAngle) * sourceRadius,
            (visualRandom() - 0.5) * 5,
            Math.sin(sourceAngle) * sourceRadius
          ),
          targetPos: new THREE.Vector3(Math.cos(angle) * radius, 0, Math.sin(angle) * radius),
          color: new THREE.Color(source.color),
          delay: visualRandom() * 20,
          lifetime: 8 + visualRandom() * 8
        });
      }
    }

    if (flows.length === 0) return;

    const particleCount = flows.length;
    const geometry = new THREE.PlaneGeometry(1, 1);

    const startPositions = new Float32Array(particleCount * 3);
    const targetPositions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);
    const sourceIds = new Float32Array(particleCount);
    const particleIds = new Float32Array(particleCount);
    const delays = new Float32Array(particleCount);
    const lifetimes = new Float32Array(particleCount);

    for (const [index, flow] of flows.entries()) {
      startPositions[index * 3] = flow.sourcePos.x;
      startPositions[index * 3 + 1] = flow.sourcePos.y;
      startPositions[index * 3 + 2] = flow.sourcePos.z;

      targetPositions[index * 3] = flow.targetPos.x;
      targetPositions[index * 3 + 1] = flow.targetPos.y;
      targetPositions[index * 3 + 2] = flow.targetPos.z;

      colors[index * 3] = flow.color.r;
      colors[index * 3 + 1] = flow.color.g;
      colors[index * 3 + 2] = flow.color.b;

      sourceIds[index] = flow.sourceId;
      particleIds[index] = index;
      delays[index] = flow.delay;
      lifetimes[index] = flow.lifetime;
    }

    geometry.setAttribute(
      'instanceStartPos',
      new THREE.InstancedBufferAttribute(startPositions, 3)
    );
    geometry.setAttribute(
      'instanceTargetPos',
      new THREE.InstancedBufferAttribute(targetPositions, 3)
    );
    geometry.setAttribute('instanceColor', new THREE.InstancedBufferAttribute(colors, 3));
    geometry.setAttribute('instanceSourceId', new THREE.InstancedBufferAttribute(sourceIds, 1));
    geometry.setAttribute('instanceParticleId', new THREE.InstancedBufferAttribute(particleIds, 1));
    geometry.setAttribute('instanceDelay', new THREE.InstancedBufferAttribute(delays, 1));
    geometry.setAttribute('instanceLifetime', new THREE.InstancedBufferAttribute(lifetimes, 1));

    const material = new THREE.ShaderMaterial({
      uniforms: {
        uTime: this.globalUniforms.uTime,
        uAudioEnergy: this.globalUniforms.uAudioEnergy,
        uFlowSpeed: { value: GALACTIC_CONFIG.particleFlows.flowSpeed },
        uParticlesPerSource: { value: GALACTIC_CONFIG.particleFlows.particlesPerSource },
        uGalaxyCenter: this.globalUniforms.uGalaxyCenter
      },
      vertexShader: particleFlowsVert,
      fragmentShader: particleFlowsFrag,
      transparent: true,
      depthWrite: false
    });

    this.particleFlows = new THREE.InstancedMesh(geometry, material, particleCount);
    this.scene.add(this.particleFlows);
  }

  createOrbitalRings() {
    const ringsConfig = GALACTIC_CONFIG.orbitalRings;

    // Geometría: toro segmentado
    const geometry = new THREE.RingGeometry(
      ringsConfig.male.radius - ringsConfig.male.thickness,
      ringsConfig.male.radius + ringsConfig.male.thickness,
      128,
      8
    );
    geometry.rotateX(-Math.PI / 2);

    // Instanced para dos anillos (male/female)
    const ringCount = 2;
    const positions = new Float32Array(ringCount * 3);
    const ringTypes = new Float32Array(ringCount);

    // Male ring
    positions[0] = 0;
    positions[1] = 0;
    positions[2] = 0;
    ringTypes[0] = 0;

    // Female ring
    positions[3] = 0;
    positions[4] = 0;
    positions[5] = 0;
    ringTypes[1] = 1;

    geometry.setAttribute('instancePosition', new THREE.InstancedBufferAttribute(positions, 3));
    geometry.setAttribute('instanceRingType', new THREE.InstancedBufferAttribute(ringTypes, 1));

    const material = new THREE.ShaderMaterial({
      uniforms: {
        uTime: this.globalUniforms.uTime,
        uAudioEnergy: this.globalUniforms.uAudioEnergy,
        uMaleRadius: { value: ringsConfig.male.radius },
        uMaleThickness: { value: ringsConfig.male.thickness },
        uMaleOpacity: { value: ringsConfig.male.opacity },
        uMaleColor: { value: new THREE.Color(ringsConfig.male.color) },
        uFemaleRadius: { value: ringsConfig.female.radius },
        uFemaleThickness: { value: ringsConfig.female.thickness },
        uFemaleOpacity: { value: ringsConfig.female.opacity },
        uFemaleColor: { value: new THREE.Color(ringsConfig.female.color) },
        uGalaxyCenter: this.globalUniforms.uGalaxyCenter
      },
      vertexShader: orbitalRingsVert,
      fragmentShader: orbitalRingsFrag,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide
    });

    this.orbitalRings = new THREE.InstancedMesh(geometry, material, ringCount);
    this.scene.add(this.orbitalRings);
  }

  addAmbientLights() {
    // Luz ambiental sutil
    const ambient = new THREE.AmbientLight(0x22_22_33, 0.3);
    this.scene.add(ambient);

    // Luz puntual en el centro (agujero negro)
    const centerLight = new THREE.PointLight(0xff_2d_55, 2, 20);
    centerLight.position.set(0, 0, 0);
    this.scene.add(centerLight);

    // Luces de acento en brazos
    for (const [index, family] of ARTISTIC_FAMILIES.slice(0, 3).entries()) {
      const angle = index * ((Math.PI * 2) / 3);
      const light = new THREE.PointLight(family.color, 0.5, 15);
      light.position.set(Math.cos(angle) * 8, 2, Math.sin(angle) * 8);
      this.scene.add(light);
    }
  }

  // ============================================
  // EVENTOS Y INTERACCIÓN
  // ============================================

  bindEvents() {
    // Resize
    window.addEventListener('resize', this.onResize.bind(this));

    // Teclado
    addEventListener('keydown', this.onKeyDown.bind(this));

    // Mouse para raycasting
    this.canvas.addEventListener('mousemove', this.onMouseMove.bind(this));
    this.canvas.addEventListener('click', this.onClick.bind(this));
    this.canvas.addEventListener('touchstart', this.onTouchStart.bind(this), { passive: true });

    // Visibility
    document.addEventListener('visibilitychange', () => {
      this.isVisible = document.visibilityState === 'visible';
      if (this.isVisible) this.clock.getDelta(); // Reset delta on tab restore
    });
  }

  onResize() {
    const width = Math.max(1, window.innerWidth);
    const height = Math.max(1, window.innerHeight);

    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();

    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(
      boundedDpr(
        width,
        height,
        Math.min(window.devicePixelRatio || 1, this.gpuProfile.maxDPR),
        this.gpuProfile.integrated
      )
    );

    if (!this.composer) {
      return;
    }

    this.composer.setPixelRatio(this.renderer.getPixelRatio());
    this.composer.setSize(width, height);
  }

  onKeyDown(event) {
    switch (event.key) {
      case 'ArrowUp': {
        event.preventDefault();
        this.setSpeed(Math.min(5, this.speed + 0.25));
        break;
      }
      case 'ArrowDown': {
        event.preventDefault();
        this.setSpeed(Math.max(0, this.speed - 0.25));
        break;
      }
      case 'ArrowRight': {
        event.preventDefault();
        this.setPalette(this.currentPalette + 1);
        break;
      }
      case 'ArrowLeft': {
        event.preventDefault();
        this.setPalette(this.currentPalette - 1);
        break;
      }
      case 'r':
      case 'R': {
        this.setSpeed(1);
        break;
      }
      case 'a':
      case 'A': {
        this.toggleAudio();
        break;
      }
      case 'h':
      case 'H': {
        this.toggleLegend();
        break;
      }
      case ' ': {
        event.preventDefault();
        this.togglePause();
        break;
      }
      case 'o':
      case 'O': {
        this.setCameraMode('orbital');
        break;
      }
      case 'f':
      case 'F': {
        this.setCameraMode('first-person');
        break;
      }
      case 'c':
      case 'C': {
        this.setCameraMode('cinematic');
        break;
      }
      case 'i':
      case 'I': {
        this.toggleInfoPanel();
        break;
      }
    }
  }

  onMouseMove(event) {
    const rect = this.canvas.getBoundingClientRect();
    this.mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    this.mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

    this.updateHover();
  }

  onTouchStart(event) {
    if (event.touches.length === 0) {
      return;
    }

    const touch = event.touches[0];
    const rect = this.canvas.getBoundingClientRect();
    this.mouse.x = ((touch.clientX - rect.left) / rect.width) * 2 - 1;
    this.mouse.y = -((touch.clientY - rect.top) / rect.height) * 2 + 1;
    this.updateHover();
  }

  onClick() {
    if (this.hoveredTrack !== null) {
      this.selectTrack(this.hoveredTrack);
    }
  }

  updateHover() {
    this.raycaster.setFromCamera(this.mouse, this.camera);

    // Test contra estrellas instanced
    if (!this.instancedStars) return;
    // Para instanced mesh, necesitamos test manual
    const intersects = this.raycastInstancedStars();

    if (intersects.length > 0) {
      const trackId = intersects[0].instanceId;
      if (trackId !== this.hoveredTrack) {
        this.hoveredTrack = trackId;
        this.showTooltip(trackId, intersects[0].point);
        this.highlightTrack(trackId);
      }
    } else if (this.hoveredTrack !== null) {
      this.hoveredTrack = null;
      this.hideTooltip();
      this.highlightTrack(-1);
    }
  }

  raycastInstancedStars() {
    // Raycasting manual para instanced stars
    const results = [];
    const tracks = this.instancedStars.userData.trackData;
    const matrix = new THREE.Matrix4();
    const sphere = new THREE.Sphere(new THREE.Vector3(), 0.5);

    this.instancedStars.getMatrixAt(0, matrix); // dummy para obtener world matrix base

    for (const [index, track] of tracks.entries()) {
      this.instancedStars.getMatrixAt(index, matrix);
      const pos = new THREE.Vector3().setFromMatrixPosition(matrix);
      sphere.center.copy(pos);
      sphere.radius = 0.3 * (1 + track.watchTimeHours / 4);

      if (!this.raycaster.ray.intersectsSphere(sphere)) continue;
      const distance = this.raycaster.ray.origin.distanceTo(pos);
      results.push({ instanceId: index, distance, point: pos });
    }

    results.sort((a, b) => a.distance - b.distance);
    return results;
  }

  showTooltip(trackId, worldPoint) {
    const track = TRACKS[trackId];
    if (!track || !this.tooltipElement) return;

    // Proyectar a pantalla
    const vector = worldPoint.clone().project(this.camera);
    const x = (vector.x * 0.5 + 0.5) * window.innerWidth;
    const y = (-vector.y * 0.5 + 0.5) * window.innerHeight;

    this.tooltipElement.style.left = `${x + 15}px`;
    this.tooltipElement.style.top = `${y - 15}px`;
    this.tooltipElement.classList.remove('hidden');
    this.tooltipElement.innerHTML = `
      <strong>${track.title}</strong><br>
      <span class="tooltip-family">${track.family}</span><br>
      👁 ${track.views} vistas · ⏱ ${(track.watchTimeHours * 60).toFixed(1)} min · 
      📈 ${track.completionRate}% completado<br>
      ⏱ ${Math.floor(track.durationSec / 60)}:${(track.durationSec % 60).toString().padStart(2, '0')}
      ${track.isAcappella ? ' · 🎤 Acapella' : ''}
      ${track.isRemix ? ' · 🔄 Remix' : ''}
      ${track.isLive ? ' · 🎪 Live' : ''}
    `;
  }

  hideTooltip() {
    if (this.tooltipElement) {
      this.tooltipElement.classList.add('hidden');
    }
  }

  highlightTrack(trackId) {
    if (!(this.instancedStars && this.instancedStars.material.uniforms.uHighlightTrack)) {
      return;
    }

    this.instancedStars.material.uniforms.uHighlightTrack.value = trackId >= 0;
    this.instancedStars.material.uniforms.uHighlightTrackId.value = trackId;
  }

  selectTrack(trackId) {
    this.selectedTrack = trackId;
    this.updateInfoPanel(trackId);
    this.infoPanelElement.classList.add('open');
  }

  updateInfoPanel(trackId) {
    const track = TRACKS[trackId];
    if (!track) return;

    const content = this.infoPanelElement.querySelector('.info-panel-content');
    if (!content) return;

    const family = ARTISTIC_FAMILIES.find((f) => f.id === track.family);
    const character = family?.narrativeUniverse
      ? NARRATIVE_CHARACTERS.find(
          (c) =>
            c.id ===
            family.narrativeUniverse
              .toLowerCase()
              .replaceAll(/\s+/g, '-')
              .replaceAll(/[áéíóú]/g, (m) => ({ á: 'a', é: 'e', í: 'i', ó: 'o', ú: 'u' })[m])
        )
      : null;

    content.innerHTML = `
      <div class="track-detail">
        <h3>${track.title}</h3>
        <p class="track-family">${track.family}${character ? ` · ${character.symbol} ${character.name}` : ''}</p>
        <dl class="track-stats">
          <dt>Vistas</dt><dd>${track.views.toLocaleString()}</dd>
          <dt>Tiempo de escucha</dt><dd>${(track.watchTimeHours * 60).toFixed(1)} min</dd>
          <dt>Duración</dt><dd>${Math.floor(track.durationSec / 60)}:${(track.durationSec % 60).toString().padStart(2, '0')}</dd>
          <dt>Tasa de completado</dt><dd>${track.completionRate}%</dd>
          <dt>Impresiones</dt><dd>${track.impressions.toLocaleString()}</dd>
          <dt>CTR</dt><dd>${track.ctr}%</dd>
          <dt>Tiempo medio</dt><dd>${track.avgWatchSec.toFixed(0)}s</dd>
          ${track.description ? `<dt>Descripción</dt><dd>${track.description}</dd>` : ''}
          ${track.isAcappella ? '<dt>Tipo</dt><dd>🎤 Acapella</dd>' : ''}
          ${track.isRemix ? '<dt>Tipo</dt><dd>🔄 Remix</dd>' : ''}
          ${track.isLive ? '<dt>Tipo</dt><dd>🎪 Live</dd>' : ''}
        </dl>
        <button class="close-btn" onclick="document.getElementById('belentani-info-panel').classList.remove('open')">Cerrar</button>
      </div>
    `;
  }

  toggleLegend() {
    const legend = document.querySelector('#belentani-legend');
    if (legend) legend.classList.toggle('hidden');
  }

  toggleInfoPanel() {
    this.infoPanelElement.classList.toggle('open');
  }

  togglePause() {
    if (this.animationId) {
      cancelAnimationFrame(this.animationId);
      this.animationId = 0;
    } else {
      this.render();
    }
  }

  setCameraMode(mode) {
    this.cameraMode = mode;

    // Actualizar botones
    for (const button of document.querySelectorAll('.cam-btn')) {
      button.classList.toggle('active', button.dataset.mode === mode);
    }

    if (this.statsElements.cameraMode) {
      const modeNames = { orbital: 'Orbital', 'first-person': 'Nave', cinematic: 'Cine' };
      this.statsElements.cameraMode.textContent = modeNames[mode] ?? 'Cine';
    }

    switch (mode) {
      case 'orbital': {
        this.controls.enabled = true;
        this.controls.autoRotate = false;

        break;
      }
      case 'first-person': {
        this.controls.enabled = false;
        // Primera persona se maneja en updateCamera

        break;
      }
      case 'cinematic': {
        this.controls.enabled = false;
        this.cinematicTime = 0;

        break;
      }
      // No default
    }
  }

  updateCamera() {
    if (this.cameraMode === 'first-person') {
      // Nave: mover hacia adelante, rotar con mouse
      const forward = new THREE.Vector3();
      this.camera.getWorldDirection(forward);
      forward.y = 0;
      forward.normalize();

      this.camera.position.addScaledVector(forward, this.speed * 0.05);
      this.camera.position.y = Math.max(0.5, this.camera.position.y);
    } else if (this.cameraMode === 'cinematic') {
      // Flythrough cinematográfico predefinido
      this.cinematicTime += this.clock.getDelta();
      const t = (this.cinematicTime % this.cinematicDuration) / this.cinematicDuration;

      // Órbita elíptica alrededor de la galaxia
      const radius = 15 + 5 * Math.sin(t * Math.PI * 2);
      const height = 3 + 4 * Math.sin(t * Math.PI * 4);
      const angle = t * Math.PI * 4;

      this.camera.position.set(Math.cos(angle) * radius, height, Math.sin(angle) * radius);
      this.camera.lookAt(0, 0, 0);
    }
    // Orbital: controlado por OrbitControls
  }

  // ============================================
  // CONTROLES DE PALETA Y VELOCIDAD
  // ============================================

  setPalette(index) {
    this.currentPalette = safePaletteIndex(index);
    const p = COLOR_PALETTES[this.currentPalette];

    // Actualizar luces de acento
    this.scene.traverse((object) => {
      if (object.isPointLight && object.userData.accent) {
        object.color.setHex(object.userData.index % 2 === 0 ? p.a : p.b);
      }
    });

    this.updateSpeedLabel();
  }

  setSpeed(newSpeed) {
    this.speed = Math.max(0, Math.min(5, newSpeed));
    this.globalUniforms.uSpeed.value = this.speed;
    this.updateSpeedLabel();
  }

  updateSpeedLabel() {
    if (this.statsElements.speed) {
      this.statsElements.speed.textContent = `${this.speed.toFixed(1)} · Paleta ${this.currentPalette + 1}`;
    }
  }

  // ============================================
  // BUCLE DE RENDERIZADO
  // ============================================

  render() {
    this.animationId = requestAnimationFrame(this.render.bind(this));

    if (!this.isVisible) return;

    this.clock.getDelta();
    const elapsed = this.clock.getElapsedTime();

    // Actualizar uniforms globales
    this.globalUniforms.uTime.value = elapsed;
    this.globalUniforms.uGalaxyTime.value = elapsed;
    this.globalUniforms.uSpeed.value = this.speed;
    this.globalUniforms.uCameraPos.value.copy(this.camera.position);

    // Audio energy
    const audioEnergy = this.getAudioEnergy();
    this.globalUniforms.uAudioEnergy.value +=
      (audioEnergy - this.globalUniforms.uAudioEnergy.value) * 0.08;

    // Rotación de agujero negro y discos
    if (this.blackHole) {
      this.blackHole.rotation.y = elapsed * 0.1;
      this.blackHole.rotation.x = elapsed * 0.05;
    }
    if (this.accretionDisk) {
      this.accretionDisk.rotation.z = elapsed * 0.3;
    }
    if (this.jets) {
      this.jets.rotation.y = elapsed * 0.05;
    }

    // Brazos espirales
    if (this.galaxyArms) {
      this.galaxyArms.rotation.y = elapsed * GALACTIC_CONFIG.spiralArms.rotationSpeed;
    }

    // Nebulosas
    for (const [index, nebula] of this.nebulae.entries()) {
      nebula.rotation.y = elapsed * 0.01 * (index + 1);
      nebula.rotation.x = Math.sin(elapsed * 0.02) * 0.1;
    }

    // Constelaciones: ciclar por personaje activo
    if (this.constellations && this.constellations.material.uniforms.uConstellationId) {
      const charIndex = Math.floor(elapsed / 8) % NARRATIVE_CHARACTERS.length;
      this.constellations.material.uniforms.uConstellationId.value = charIndex;
      this.constellations.material.uniforms.uConstellationColor.value = new THREE.Color(
        NARRATIVE_CHARACTERS[charIndex].color
      );
    }

    // Actualizar cámara
    this.updateCamera();
    this.controls.update();

    // Render
    if (this.composer && this.gpuProfile.enablePostProcessing) {
      // Actualizar tiempo en vignette pass
      this.vignettePass.uniforms.uTime.value = elapsed;
      this.composer.render();
    } else {
      this.renderer.render(this.scene, this.camera);
    }

    // Stats FPS
    this.updateFPS();
  }

  updateFPS() {
    this.frameCount++;
    const now = performance.now();

    if (now - this.lastFPSUpdate < 1000) {
      return;
    }

    this.currentFPS = this.frameCount;
    this.frameCount = 0;
    this.lastFPSUpdate = now;

    if (this.statsElements.fps) {
      this.statsElements.fps.textContent = String(this.currentFPS);
    }
  }

  // ============================================
  // LIMPIEZA
  // ============================================

  dispose() {
    cancelAnimationFrame(this.animationId);

    // Audio
    if (this.audioCtx) {
      for (const { osc } of this.oscillators) {
        osc.stop();
        osc.disconnect();
      }
      this.masterGain.disconnect();
      this.analyser?.disconnect();
      this.audioCtx.close();
    }

    // Three.js
    this.scene.traverse((object) => {
      if (object.geometry) object.geometry.dispose();
      if (object.material) {
        if (Array.isArray(object.material)) {
          for (const material of object.material) material.dispose();
        } else {
          object.material.dispose();
        }
      }
    });

    this.controls.dispose();
    this.renderer.dispose();

    if (this.composer) {
      for (const p of this.composer.passes) {
        if (p.dispose) p.dispose();
      }
    }

    // DOM
    this.tooltipElement?.remove();
    this.infoPanelElement?.remove();
    document.querySelector('#belentani-stats')?.remove();
    document.querySelector('#belentani-camera-controls')?.remove();
    document.querySelector('#belentani-legend')?.remove();
  }
}

// Exportar para uso en index.js
export { BelentaniGalacticEngine };
