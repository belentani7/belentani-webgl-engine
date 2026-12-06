// BELENTANI OMEGA — Google Drive Photo & Artwork 3D Monolith Gallery Importer
import * as THREE from 'three';

export class DriveMediaGallery {
  constructor(scene) {
    this.scene = scene;
    this.group = new THREE.Group();
    this.group.name = 'OMEGA-DRIVE-PHOTO-MONOLITHS';
    this.scene.add(this.group);
    this.monoliths = [];
    this.loader = new THREE.TextureLoader();
  }

  createFallbackCanvasTexture(title, accent = '#ff003c') {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 640;
    const ctx = canvas.getContext('2d');
    const grad = ctx.createLinearGradient(0, 0, 512, 640);
    grad.addColorStop(0, '#090208');
    grad.addColorStop(0.5, '#19040f');
    grad.addColorStop(1, '#020103');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 640);

    ctx.strokeStyle = accent;
    ctx.lineWidth = 3;
    ctx.strokeRect(20, 20, 472, 600);

    ctx.fillStyle = '#ffd45c';
    ctx.font = 'bold 16px monospace';
    ctx.fillText('BELENTANI // DRIVE ARCHIVE', 38, 64);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 28px sans-serif';
    ctx.fillText(title.slice(0, 22), 38, 320);

    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.font = '14px monospace';
    ctx.fillText('SYNCED VIA import_drive_assets.py', 38, 585);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  async loadManifest(manifestUrl = './data/media_manifest.json') {
    let items = [];
    try {
      const res = await fetch(manifestUrl);
      if (res.ok) {
        const json = await res.json();
        items = Array.isArray(json.items) ? json.items.slice(0,200).filter(item => item && typeof item.title === 'string').map(item => ({
          title: item.title.slice(0,200),
          src: typeof item.src === 'string' && /^\.\/assets\/photos\/[\w .%-]+\.(?:png|jpe?g|webp)$/i.test(item.src) && !item.src.includes('%') && !item.src.includes('..') ? item.src : null,
          accent: typeof item.accent === 'string' && /^#[0-9a-f]{6}$/i.test(item.accent) ? item.accent : '#ff003c'
        })) : [];
      }
    } catch {
      // Offline fallback entries synced with canonical BELENTANI era visuals
    }

    if (!items.length) {
      items = [
        { title: 'JUDAS ERA // PORTRAIT I', src: null, accent: '#ff003c' },
        { title: 'CASSANDRA // MOLHOU MEUS OLHOS', src: null, accent: '#65f7ff' },
        { title: 'NEMO THROAT STONE', src: null, accent: '#ffd45c' },
        { title: 'CAT LHOME // BARCELONA', src: null, accent: '#ff285f' },
        { title: 'SALA AQUARELLA LIVE', src: null, accent: '#ffd45c' },
        { title: 'NOIACORE // LIVING GLASS', src: null, accent: '#65f7ff' }
      ];
    }

    items.forEach((item, idx) => {
      const angle = (idx / items.length) * Math.PI * 2;
      const radius = 6.6;
      const tex = item.src
        ? this.loader.load(item.src)
        : this.createFallbackCanvasTexture(item.title, item.accent || '#ff003c');
      tex.colorSpace = THREE.SRGBColorSpace;

      const geo = new THREE.PlaneGeometry(1.15, 1.45);
      const mat = new THREE.MeshPhysicalMaterial({
        map: tex,
        roughness: 0.18,
        metalness: 0.1,
        clearcoat: 0.9,
        side: THREE.DoubleSide
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(Math.cos(angle) * radius, Math.sin(idx * 1.1) * 0.65, Math.sin(angle) * radius - 2.0);
      mesh.lookAt(0, 0, 0);
      mesh.userData = { title: item.title, baseAngle: angle, radius };
      this.group.add(mesh);
      this.monoliths.push(mesh);
    });
    return items;
  }

  addLocalFiles(fileList) {
    Array.from(fileList).forEach((file) => {
      if (!file.type.startsWith('image/')) return;
      const url = URL.createObjectURL(file);
      const tex = this.loader.load(url);
      tex.colorSpace = THREE.SRGBColorSpace;
      const idx = this.monoliths.length;
      const angle = idx * 0.85;
      const radius = 6.2;
      const mesh = new THREE.Mesh(
        new THREE.PlaneGeometry(1.2, 1.5),
        new THREE.MeshPhysicalMaterial({ map: tex, roughness: 0.15, clearcoat: 1.0, side: THREE.DoubleSide })
      );
      mesh.position.set(Math.cos(angle) * radius, 0.3, Math.sin(angle) * radius - 1.5);
      mesh.lookAt(0, 0, 0);
      mesh.userData = { title: file.name, baseAngle: angle, radius };
      this.group.add(mesh);
      this.monoliths.push(mesh);
    });
  }

  update(time) {
    this.monoliths.forEach((m, i) => {
      const a = m.userData.baseAngle + time * 0.08;
      const r = m.userData.radius;
      m.position.x = Math.cos(a) * r;
      m.position.z = Math.sin(a) * r - 2.0;
      m.position.y = Math.sin(time * 0.9 + i) * 0.35;
      m.lookAt(0, 0, 0);
    });
  }
}
