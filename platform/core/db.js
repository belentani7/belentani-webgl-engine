import { DatabaseSync } from 'node:sqlite';

/** Abre (o crea) una base SQLite y aplica migraciones idempotentes. */
export function openDb(file = ':memory:') {
  const db = new DatabaseSync(file);
  db.exec('PRAGMA foreign_keys = ON;');
  if (file !== ':memory:') {
    db.exec('PRAGMA journal_mode = WAL;');
    db.exec('PRAGMA synchronous = NORMAL;');
  }
  return db;
}

/** Ejecuta una lista de sentencias DDL/DML sin devolver filas. */
export function run(db, sql, params = []) {
  return db.prepare(sql).run(...params);
}

export function get(db, sql, params = []) {
  return db.prepare(sql).get(...params);
}

export function all(db, sql, params = []) {
  return db.prepare(sql).all(...params);
}

/** Aplica un esquema declarativo: { table: 'CREATE TABLE IF NOT EXISTS ...' } */
export function migrate(db, schema) {
  for (const ddl of Object.values(schema)) {
    db.exec(ddl);
  }
}

/** Metadatos clave/valor para versionar migraciones y semillas. */
export function ensureMeta(db) {
  db.exec('CREATE TABLE IF NOT EXISTS meta (key TEXT PRIMARY KEY, value TEXT NOT NULL)');
}

export function getMeta(db, key) {
  const row = get(db, 'SELECT value FROM meta WHERE key = ?', [key]);
  return row ? row.value : null;
}

export function setMeta(db, key, value) {
  run(db, 'INSERT INTO meta (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value', [key, String(value)]);
}

export function nowIso() {
  return new Date().toISOString();
}
