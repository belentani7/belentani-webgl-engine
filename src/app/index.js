/**
 * BELENTANI GALACTIC ENGINE — Entry Point
 * Visualización galáctica completa del universo artístico BELENTANI
 */

import '../styles/globals.css';

import BelentaniGalacticEngine from './three';

/**
@type {BelentaniGalacticEngine | null}
*/
let belentaniEngine = null;

function init() {
  const canvas = document.querySelector('#canvas');
  const container = document.querySelector('#app') || document.body;

  if (!canvas) {
    console.error('Canvas #canvas no encontrado');
    return;
  }

  // Prevenir scroll en body cuando canvas tiene foco
  canvas.addEventListener('wheel', (event) => event.preventDefault(), { passive: false });
  canvas.addEventListener('touchmove', (event) => event.preventDefault(), { passive: false });

  // Crear engine
  belentaniEngine = new BelentaniGalacticEngine(canvas, container);

  // Exponer controles globales para debugging (solo en desarrollo)
  if (import.meta.env.DEV) {
    globalThis.__BELENTANI__ = {
      engine: belentaniEngine,
      toggleAudio: () => belentaniEngine?.toggleAudio(),
      setSpeed: (s) => belentaniEngine?.setSpeed(s),
      setPalette: (p) => belentaniEngine?.setPalette(p),
      setCameraMode: (m) => belentaniEngine?.setCameraMode(m)
    };
  }

  console.log('🌌 BELENTANI Galactic Engine initialized');
  console.log('🎮 Controles:');
  console.log('  ↑/↓  Velocidad (0-5)');
  console.log('  ←/→  Paleta de colores');
  console.log('  A    Toggle audio 432 Hz');
  console.log('  H    Toggle leyenda');
  console.log('  Espacio  Pausa/Reanudar');
  console.log('  O    Modo Orbital');
  console.log('  F    Primera persona (Nave)');
  console.log('  C    Modo Cinemático');
  console.log('  I    Panel de info');
  console.log('  Click en estrella  Seleccionar track');
}

function handleError(event) {
  console.error('❌ Error global:', event.error);
}

function handleRejection(event) {
  console.error('❌ Promise rechazada:', event.reason);
}

// Inicializar cuando el DOM esté listo
addEventListener('load', init);
addEventListener('error', handleError);
addEventListener('unhandledrejection', handleRejection);

// Exportar para testing
export { belentaniEngine };
