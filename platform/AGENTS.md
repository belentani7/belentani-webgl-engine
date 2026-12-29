# AGENTS.md — reglas del repositorio

## Que es este proyecto
Plataforma web completa (front + back) con backend Node ESM sin dependencias externas y frontend
SPA en JavaScript vanilla (ES Modules). Persistencia en SQLite via `node:sqlite`.

## Arquitectura
- `core/` — nucleo reutilizable: `db.js` (SQLite y migraciones), `auth.js` (scrypt + JWT HS256),
  `http.js` (router, estaticos, limites), `app.js` (servidor HTTP, cabeceras de seguridad, hooks),
  `lms.js` (cursos, lecciones, progreso, quizzes, certificados),
  `booking.js` (experiencias, barco, temporadas, disponibilidad, reservas, leads; ruta de estadisticas propia
  `/api/admin/booking-stats` para no chocar con `/api/admin/stats` del LMS).
- `server/main.js` — punto de entrada: abre BD, migra, siembra y escucha.
- `web/` — SPA servida como estatico (`index.html`, `app.js`, `styles.css`).
- `data/seed.json` — datos semilla (se aplican una sola vez; se marca en tabla `meta`).
- `tests/` — pruebas con `node:test` contra el servidor real en puerto efimero.

## Convenciones
- Sin `npm install`: solo modulos nativos de Node. Node >= 22.5 (recomendado 24/26).
- ESM (`"type": "module"`). Imports relativos con extension `.js`.
- Rutas API bajo `/api/...`. Respuestas JSON `{...}`; errores `{error: "codigo"}`.
- Errores: lanzar `HttpError(status, codigo)`; el servidor traduce a JSON.
- Autenticacion: `Authorization: Bearer <jwt>`; roles `student`, `instructor`, `admin`.
- Nunca escribir secretos en el repo. `APP_SECRET` por variable de entorno (obligatoria en produccion).
- CSP estricta: nada de scripts inline en HTML; el JS va en archivos `*.js` servidos por la app.
- Escapar siempre HTML de datos del usuario (`esc()` en `web/app.js`).
- Validar y limitar toda entrada; limites de cuerpo en `readBody`.
- Accesibilidad WCAG 2.2 AA: foco visible, labels, contraste, `prefers-reduced-motion`, skip link.

## Comandos
- `npm start` — arranca en http://localhost:4173
- `npm test` — todas las pruebas
- `npm run check` — sintaxis de los modulos del nucleo

## Reglas de seguridad del entorno
- No hacer force-push ni reescribir historial.
- No borrar medios, textos ni datos existentes del repositorio.
- Los cambios se publican en la rama `main` mediante commits aditivos.
