import { test } from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { validateSpec, loadSpec } from '../src/spec.js';

const base = {
  shots: [{ scene: 'a.js', duration: 2 }, { scene: 'b.js', duration: 3, transitionIn: { type: 'dip', duration: 0.5 } }],
};

test('accepts a valid spec and totals the duration', () => {
  const s = validateSpec(base, '/x');
  assert.equal(s.duration, 5);
  assert.equal(s.width, 1920);
  assert.equal(s.shots[0].scene, path.resolve('/x', 'a.js'));
});

test('rejects an unknown preset', () => {
  assert.throws(() => validateSpec({ ...base, preset: 'vhs' }), /unknown preset/);
});

test('rejects a non-positive shot duration', () => {
  assert.throws(() => validateSpec({ shots: [{ scene: 'a.js', duration: 0 }] }), /duration/);
});

test('rejects transitionIn on the first shot', () => {
  assert.throws(() => validateSpec({ shots: [{ scene: 'a.js', duration: 1, transitionIn: { type: 'dip' } }] }), /shots\[0\]/);
});

test('rejects a cloud voice engine', () => {
  assert.throws(() => validateSpec({ ...base, voiceover: [{ at: 0, text: 'hi', engine: 'openai' }] }), /not available/);
});

test('rejects an unknown title template', () => {
  assert.throws(() => validateSpec({ ...base, titles: [{ template: 'nope', text: 'x', duration: 1 }] }), /template/);
});

test('loads the demo spec from disk', async () => {
  const { spec } = await loadSpec(new URL('../examples/demo/spec.json', import.meta.url).pathname);
  assert.equal(spec.duration, 10);
  assert.equal(spec.shots.length, 2);
});
