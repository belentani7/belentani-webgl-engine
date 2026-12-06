// BELENTANI OMEGA — 432 Hz Harmonic Drone + FFT Spectrum + Drag & Drop Audio Engine
export class OmegaAudioBus {
  constructor() {
    this.ctx = null;
    this.analyser = null;
    this.dataArray = null;
    this.masterGain = null;
    this.droneActive = false;
    this.mediaElement = null;
    this.mediaSource = null;
    this.baseFreq = 432.0;
  }

  init() {
    if (this.ctx) return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    this.ctx = new AudioCtx();
    this.analyser = this.ctx.createAnalyser();
    this.analyser.fftSize = 256;
    this.dataArray = new Uint8Array(this.analyser.frequencyBinCount);
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = 0.22;
    this.masterGain.connect(this.analyser);
    this.analyser.connect(this.ctx.destination);
  }

  toggle432Drone() {
    this.init();
    if (this.ctx.state === 'suspended') this.ctx.resume();
    if (this.droneActive) {
      this.droneOscillators.forEach(o => { try { o.stop(); } catch {} });
      this.droneActive = false;
      return false;
    }
    const ratios = [0.25, 0.5, 1.0, 1.4983]; // Sub-octave, octave, 432 Hz root, fifth
    this.droneOscillators = ratios.map((r, idx) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
      osc.frequency.value = this.baseFreq * r;
      gain.gain.value = 0.08 / (idx + 1);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start();
      return osc;
    });
    this.droneActive = true;
    return true;
  }

  loadAudioFile(file) {
    this.init();
    if (this.ctx.state === 'suspended') this.ctx.resume();
    const url = URL.createObjectURL(file);
    if (!this.mediaElement) {
      this.mediaElement = new Audio();
      this.mediaElement.crossOrigin = 'anonymous';
      this.mediaSource = this.ctx.createMediaElementSource(this.mediaElement);
      this.mediaSource.connect(this.masterGain);
    }
    this.mediaElement.src = url;
    this.mediaElement.play();
    return file.name;
  }

  getEnergy() {
    if (!this.analyser || !this.dataArray) return { bass: 0, mid: 0, high: 0, avg: 0 };
    this.analyser.getByteFrequencyData(this.dataArray);
    let bass = 0, mid = 0, high = 0;
    for (let i = 0; i < 16; i++) bass += this.dataArray[i];
    for (let i = 16; i < 64; i++) mid += this.dataArray[i];
    for (let i = 64; i < 128; i++) high += this.dataArray[i];
    bass /= (16 * 255);
    mid /= (48 * 255);
    high /= (64 * 255);
    return { bass, mid, high, avg: (bass + mid + high) / 3 };
  }
}
