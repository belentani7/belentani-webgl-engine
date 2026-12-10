import * as T from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

import fragment from '../shaders/fragment.glsl';
import vertex from '../shaders/vertex.glsl';

const device = {
  width: window.innerWidth,
  height: window.innerHeight,
  pixelRatio: window.devicePixelRatio
};

const COLOR_PALETTES = [
  { a: 0x00_ff_9f, b: 0xbc_13_fe }, // cian/magenta (default)
  { a: 0xff_d7_00, b: 0xff_45_00 }, // oro/naranja
  { a: 0x00_ff_ff, b: 0xff_00_ff }, // cian/magenta neón
  { a: 0x00_ff_00, b: 0x00_00_ff } // verde/azul
];

export default class BelentaniEngine {
  scene;
  camera;
  renderer;
  controls;
  clock;
  mesh;
  uniforms;

  fpsEl;
  vertsEl;
  speedEl;
  frameCount;
  lastTime;

  paletteIndex;
  speed;

  constructor(canvas) {
    this.canvas = canvas;

    this.scene = new T.Scene();
    this.scene.background = new T.Color(0x05_05_07);

    this.camera = new T.PerspectiveCamera(60, device.width / device.height, 0.1, 100);
    this.camera.position.set(0, 0, 3);
    this.scene.add(this.camera);

    this.renderer = new T.WebGLRenderer({
      canvas: this.canvas,
      alpha: true,
      antialias: true,
      preserveDrawingBuffer: true
    });
    this.renderer.setSize(device.width, device.height);
    this.renderer.setPixelRatio(Math.min(device.pixelRatio, 2));

    this.controls = new OrbitControls(this.camera, this.canvas);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.05;

    this.clock = new T.Clock();

    this.paletteIndex = 0;
    this.speed = 1.5;

    this.uniforms = {
      uTime: { value: 0 },
      uSpeed: { value: this.speed },
      uColorA: { value: new T.Color(COLOR_PALETTES[this.paletteIndex].a) },
      uColorB: { value: new T.Color(COLOR_PALETTES[this.paletteIndex].b) }
    };

    this.setGeometry();
    this.setResize();
    this.setupStats();
    this.bindKeys();

    this.render();
  }

  setGeometry() {
    const geometry = new T.IcosahedronGeometry(1.2, 64);

    const material = new T.ShaderMaterial({
      uniforms: this.uniforms,
      vertexShader: vertex,
      fragmentShader: fragment,
      wireframe: false,
      side: T.DoubleSide
    });

    this.mesh = new T.Mesh(geometry, material);
    this.scene.add(this.mesh);

    const ambient = new T.AmbientLight(0xff_ff_ff, 0.6);
    this.scene.add(ambient);

    const point = new T.PointLight(COLOR_PALETTES[this.paletteIndex].a, 1, 10);
    point.position.set(2, 2, 2);
    this.scene.add(point);

    const point2 = new T.PointLight(COLOR_PALETTES[this.paletteIndex].b, 1, 10);
    point2.position.set(-2, -2, 2);
    this.scene.add(point2);
  }

  setupStats() {
    this.fpsEl = document.querySelector('#fps');
    this.vertsEl = document.querySelector('#verts');
    this.speedEl = document.querySelector('#speed');
    this.frameCount = 0;
    this.lastTime = performance.now();

    if (this.mesh && this.mesh.geometry) {
      const count = this.mesh.geometry.attributes.position.count;
      if (this.vertsEl) this.vertsEl.textContent = count.toLocaleString();
    }
    if (this.speedEl) this.speedEl.textContent = this.speed.toFixed(1);
  }

  setPalette(index) {
    this.paletteIndex = index % COLOR_PALETTES.length;
    const p = COLOR_PALETTES[this.paletteIndex];
    this.uniforms.uColorA.value = new T.Color(p.a);
    this.uniforms.uColorB.value = new T.Color(p.b);
    // Actualizar colores de las luces puntuales
    const lights = this.scene.children.filter((c) => c instanceof T.PointLight);
    if (lights[0]) lights[0].color = new T.Color(p.a);
    if (lights[1]) lights[1].color = new T.Color(p.b);
    if (this.speedEl) {
      this.speedEl.textContent = this.speed.toFixed(1) + ' · paleta ' + (this.paletteIndex + 1);
    }
  }

  setSpeed(newSpeed) {
    this.speed = Math.max(0, Math.min(5, newSpeed));
    this.uniforms.uSpeed.value = this.speed;
    if (this.speedEl) {
      this.speedEl.textContent = this.speed.toFixed(1) + ' · paleta ' + (this.paletteIndex + 1);
    }
  }

  bindKeys() {
    document.addEventListener('keydown', (event) => {
      switch (event.key) {
        case 'ArrowUp': {
          event.preventDefault();
          this.setSpeed(this.speed + 0.5);
          break;
        }
        case 'ArrowDown': {
          event.preventDefault();
          this.setSpeed(this.speed - 0.5);
          break;
        }
        case 'ArrowRight': {
          event.preventDefault();
          this.setPalette(this.paletteIndex + 1);
          break;
        }
        case 'ArrowLeft': {
          event.preventDefault();
          this.setPalette(this.paletteIndex - 1);
          break;
        }
        case 'r':
        case 'R': {
          this.setSpeed(1.5);
          break;
        }
      }
    });
  }

  render() {
    const now = performance.now();
    this.frameCount++;

    if (now - this.lastTime >= 1000) {
      if (this.fpsEl) this.fpsEl.textContent = this.frameCount;
      this.frameCount = 0;
      this.lastTime = now;
    }

    this.uniforms.uTime.value = this.clock.getElapsedTime();

    if (this.mesh) {
      this.mesh.rotation.x = 0.2 * this.uniforms.uTime.value;
      this.mesh.rotation.y = 0.3 * this.uniforms.uTime.value;
    }

    this.controls.update();
    this.renderer.render(this.scene, this.camera);
    requestAnimationFrame(this.render.bind(this));
  }

  setResize() {
    window.addEventListener('resize', this.onResize.bind(this));
  }

  onResize() {
    device.width = window.innerWidth;
    device.height = window.innerHeight;

    this.camera.aspect = device.width / device.height;
    this.camera.updateProjectionMatrix();

    this.renderer.setSize(device.width, device.height);
    this.renderer.setPixelRatio(Math.min(device.pixelRatio, 2));
  }
}
