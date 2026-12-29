/**
 * Registro de escenas: pura, sin DOM ni WebGL. Cada demo se auto-registra al importarse
 * y el front resuelve la ruta #/escena/:id con openScene(id).
 */

export const SCENE_ID_PATTERN = /^[a-z0-9][a-z0-9-]{1,39}$/;

const metaOf = (entry) => ({ ...entry.meta });

function validate(def) {
  if (!def || typeof def !== 'object') throw new Error('invalid_scene');
  if (typeof def.id !== 'string' || !SCENE_ID_PATTERN.test(def.id)) throw new Error('invalid_scene_id');
  if (typeof def.title !== 'string' || !def.title.trim()) throw new Error('invalid_scene_title');
  if (typeof def.description !== 'string' || !def.description.trim()) throw new Error('invalid_scene_description');
  if (typeof def.alt !== 'string' || !def.alt.trim()) throw new Error('invalid_scene_alt');
  if (typeof def.factory !== 'function') throw new Error('invalid_scene_factory');
  const tags = Array.isArray(def.tags) ? def.tags.filter((t) => typeof t === 'string').slice(0, 8) : [];
  return {
    id: def.id,
    title: def.title.trim().slice(0, 80),
    description: def.description.trim().slice(0, 400),
    alt: def.alt.trim().slice(0, 400),
    tags,
    quality: typeof def.quality === 'string' ? def.quality : 'auto',
  };
}

/** Crea un registro aislado (util en tests y para registrar demos bajo demanda). */
export function createRegistry() {
  /** @type {Map<string, {meta: object, factory: Function, order: number}>} */
  const entries = new Map();
  let counter = 0;

  const registry = {
    /** Registra una escena. @returns la meta publicada (sin factory). */
    registerScene(def) {
      const { factory, default: isDefault, order, ...rest } = def || {};
      const meta = validate({ ...rest, factory });
      if (entries.has(meta.id)) throw new Error('scene_duplicate');
      const sortOrder = Number.isFinite(order) ? order : counter;
      counter += 1;
      entries.set(meta.id, { meta, factory, order: sortOrder, default: Boolean(isDefault) });
      return { ...meta };
    },

    /** Catalogo ordenado por `order` (o por registro) y luego por titulo. */
    listScenes() {
      return [...entries.values()]
        .sort((a, b) => (a.order - b.order) || a.meta.title.localeCompare(b.meta.title))
        .map((entry) => metaOf(entry));
    },

    /** Meta de una escena o null si no existe. */
    getScene(id) {
      if (typeof id !== 'string') return null;
      const entry = entries.get(id);
      return entry ? metaOf(entry) : null;
    },

    hasScene(id) {
      return typeof id === 'string' && entries.has(id);
    },

    /** Escena por defecto: la marcada `default: true` o la primera del catalogo. */
    defaultScene() {
      const all = registry.listScenes();
      if (!all.length) return null;
      const flagged = [...entries.values()].find((entry) => entry.default);
      return flagged ? metaOf(flagged) : all[0];
    },

    /**
     * Abre una escena por id. Lanza `invalid_scene_id` si el id no tiene forma valida
     * y `scene_not_found` si no esta registrada.
     * @returns {{meta: object, instance: object}}
     */
    openScene(id) {
      if (typeof id !== 'string' || !SCENE_ID_PATTERN.test(id)) throw new Error('invalid_scene_id');
      const entry = entries.get(id);
      if (!entry) throw new Error('scene_not_found');
      const instance = entry.factory(metaOf(entry));
      return { meta: metaOf(entry), instance };
    },

    /** Numero de escenas registradas. */
    get size() {
      return entries.size;
    },

    /** Vacia el registro (tests). */
    clear() {
      entries.clear();
      counter = 0;
    },
  };

  return registry;
}

/** Registro global del navegador, poblado por los imports de `demos/*.js`. */
export const registry = createRegistry();

export const registerScene = registry.registerScene;
export const listScenes = registry.listScenes;
export const openScene = registry.openScene;
export const defaultScene = registry.defaultScene;
export const getScene = registry.getScene;
export const hasScene = registry.hasScene;
