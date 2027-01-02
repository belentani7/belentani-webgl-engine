import '../styles/globals.css';

import BelentaniEngine from './three';

window.addEventListener('load', () => {
  /** @type {HTMLCanvasElement|null} */
  const canvas = document.querySelector('#canvas');
  if (canvas) {
    new BelentaniEngine(canvas);
  }
});
