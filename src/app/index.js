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
  if (!canvas) {
    console.error('Canvas #canvas no encontrado');
    return;
  }

  const container = document.querySelector('#app') || document.body;
  const status = document.querySelector('#engine-status');
  if (container.dataset.engineState !== 'loading') return;

  // Prevenir scroll en body cuando canvas tiene foco
  canvas.addEventListener('wheel', (event) => event.preventDefault(), { passive: false });
  canvas.addEventListener('touchmove', (event) => event.preventDefault(), { passive: false });

  // Crear engine
  try {
    belentaniEngine = new BelentaniGalacticEngine(canvas, container);
    container.dataset.engineState = 'ready';
    if (status) status.hidden = true;
  } catch (error) {
    const unsupported = error instanceof Error && error.name === 'WebGLUnavailableError';
    container.dataset.engineState = unsupported ? 'unsupported' : 'error';
    if (status) {
      status.textContent = unsupported
        ? 'Este dispositivo no ofrece WebGL 2. La experiencia 3D necesita un navegador compatible.'
        : 'No se pudo iniciar el motor 3D. Recarga la página para volver a intentarlo.';
      status.hidden = false;
    }
    console.error('Error de inicialización del motor galáctico:', error);
    return;
  }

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
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init, { once: true });
} else {
  init();
}
addEventListener('error', handleError);
addEventListener('unhandledrejection', handleRejection);

// Exportar para testing
export { belentaniEngine };
