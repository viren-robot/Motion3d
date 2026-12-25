import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildShotStarts, shotAt, titlesAt } from '../src/timeline.js';

const shots = buildShotStarts([
  { scene: 'a', duration: 6 },
  { scene: 'b', duration: 4, transitionIn: { type: 'dip', color: '#000', duration: 0.6 } },
]);

test('maps global time to shot and local time', () => {
  assert.deepEqual(shotAt(shots, 2).shotIndex, 0);
  assert.equal(shotAt(shots, 2).localT, 2);
  assert.equal(shotAt(shots, 8).shotIndex, 1);
  assert.equal(shotAt(shots, 8).localT, 2);
});

test('dip alpha peaks at the boundary and is zero outside it', () => {
  assert.equal(shotAt(shots, 6).dip.alpha, 1);
  assert.ok(Math.abs(shotAt(shots, 6.15).dip.alpha - 0.5) < 1e-9);
  assert.equal(shotAt(shots, 4).dip, null);
});

test('titles fade in and out and are absent outside their span', () => {
  const titles = [{ template: 'title-card', text: 'T', subtitle: '', start: 1, duration: 4, fadeIn: 1, fadeOut: 1 }];
  assert.equal(titlesAt(titles, 0.5).length, 0);
  assert.equal(titlesAt(titles, 1.5)[0].opacity, 0.5);
  assert.equal(titlesAt(titles, 3)[0].opacity, 1);
  assert.equal(titlesAt(titles, 5).length, 0);
});
