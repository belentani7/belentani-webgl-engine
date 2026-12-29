/**
 * Fallback accesible cuando no hay WebGL2 (o se pierde el contexto).
 * La descripcion textual es logica pura; el render del bloque solo corre en el navegador.
 */

export const FALLBACK_MESSAGES = {
  webgl2_unavailable: 'Tu navegador o tu tarjeta grafica no ofrece WebGL2, asi que no se puede dibujar la escena en 3D.',
  no_canvas: 'No se ha podido preparar el lienzo de dibujo en esta pagina.',
  context_lost: 'Se ha perdido el contexto grafico. La escena 3D se ha detenido para no consumir recursos.',
  shader_error: 'El shader de la escena no ha compilado en este dispositivo.',
};

/** Texto accesible completo (titulo + motivo + alternativa) sin tocar el DOM. */
export function describeFallback(meta = {}, reason = 'webgl2_unavailable') {
  const title = meta.title || 'Escena 3D';
  const message = FALLBACK_MESSAGES[reason] || FALLBACK_MESSAGES.webgl2_unavailable;
  const alt = meta.alt || 'Descripcion no disponible para esta escena.';
  return `${title}: ${message} ${alt}`;
}

const ILLUSTRATION = `<svg viewBox="0 0 320 180" role="img" aria-hidden="true" focusable="false" class="fallback-art">
  <defs>
    <linearGradient id="fbSky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#0b1b2b"/><stop offset="100%" stop-color="#123a4d"/>
    </linearGradient>
  </defs>
  <rect width="320" height="180" fill="url(#fbSky)" rx="10"/>
  <circle cx="256" cy="42" r="16" fill="#f5d7a1" opacity="0.85"/>
  <path d="M0 138 L52 104 L96 126 L140 84 L196 118 L244 96 L320 132 L320 180 L0 180 Z" fill="#1d4b52"/>
  <path d="M0 154 L64 140 L128 150 L192 134 L256 146 L320 138 L320 180 L0 180 Z" fill="#0f2c38"/>
  <g stroke="#3d7f8c" stroke-width="1" opacity="0.55">
    <path d="M0 138 H320 M0 154 H320 M0 170 H320"/>
    <path d="M64 124 V180 M128 108 V180 M192 118 V180 M256 124 V180"/>
  </g>
</svg>`;

/**
 * Muestra el bloque alternativo dentro de `container`.
 * @param {HTMLElement} container
 * @param {object} options { meta, reason, onRetry }
 * @returns {HTMLElement}
 */
export function renderFallback(container, { meta = {}, reason = 'webgl2_unavailable', onRetry } = {}) {
  const section = document.createElement('section');
  section.className = 'fallback';
  section.setAttribute('role', 'note');
  section.dataset.reason = reason;

  const figure = document.createElement('figure');
  figure.className = 'fallback-figure';
  figure.innerHTML = ILLUSTRATION;

  const caption = document.createElement('figcaption');
  const heading = document.createElement('strong');
  heading.textContent = meta.title || 'Escena 3D';
  const reasonText = document.createElement('p');
  reasonText.textContent = FALLBACK_MESSAGES[reason] || FALLBACK_MESSAGES.webgl2_unavailable;
  caption.append(heading, reasonText);

  const alt = document.createElement('p');
  alt.className = 'fallback-alt';
  alt.textContent = meta.alt || 'Descripcion no disponible para esta escena.';

  figure.append(caption);
  section.append(figure, alt);

  if (typeof onRetry === 'function') {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'ghost';
    button.textContent = 'Reintentar';
    button.addEventListener('click', onRetry);
    section.append(button);
  }

  container.replaceChildren(section);
  return section;
}
