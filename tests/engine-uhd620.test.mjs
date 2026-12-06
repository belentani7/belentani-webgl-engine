import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

test('metadados canónicos Belentani e atribuição MIT preservados em package.json', () => {
  const package_ = JSON.parse(readFileSync(resolve(__dirname, '../package.json'), 'utf8'));
  assert.equal(package_.name, 'belentani-webgl-engine');
  assert.equal(package_.author.name, 'Pedro Marcos Santos Belentani');
  assert.equal(package_.author.email, 'belentani7studio@proton.com');
  assert.match(package_.repository.url, /belentani7\/belentani-webgl-engine/);
  assert.ok(Array.isArray(package_.contributors) && package_.contributors.length > 0);
});

test('motor Three.js inclui governador UHD 620, módulo seguro de paleta, síntese 432 Hz e zero mojibake', () => {
  const source = readFileSync(resolve(__dirname, '../src/app/three.js'), 'utf8');
  const vert = readFileSync(resolve(__dirname, '../src/shaders/vertex.glsl'), 'utf8');
  const html = readFileSync(resolve(__dirname, '../index.html'), 'utf8');

  assert.doesNotMatch(source, /Â·|Ã³/);
  assert.match(source, /safePaletteIndex/);
  assert.match(source, /classifyGPU/);
  assert.match(source, /toggleAudio/);
  assert.match(source, /visibilitychange/);
  assert.match(source, /dispose\(\)/);
  assert.match(vert, /uniform float uAudioEnergy/);
  assert.match(html, /Content-Security-Policy/);
  assert.match(html, /id="canvas"/);
});
