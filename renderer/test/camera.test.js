import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { keyframeCamera, catmullRomPoint } from '../lib/camera.js';

test('camera hits the first and last keyframes exactly', () => {
  const cam = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
  const set = keyframeCamera(cam, [
    { t: 0, pos: [0, 0, 10], look: [0, 0, 0] },
    { t: 2, pos: [5, 1, 5], look: [0, 0, 0] },
    { t: 4, pos: [10, 0, 0], look: [0, 0, 0] },
  ]);
  set(0);
  assert.ok(cam.position.distanceTo(new THREE.Vector3(0, 0, 10)) < 1e-6);
  set(4);
  assert.ok(cam.position.distanceTo(new THREE.Vector3(10, 0, 0)) < 1e-6);
  set(99);
  assert.ok(cam.position.distanceTo(new THREE.Vector3(10, 0, 0)) < 1e-6);
});

test('catmull-rom passes through the control points', () => {
  const pts = [[0, 0, 0], [1, 0, 0], [2, 0, 0]];
  const p = catmullRomPoint(pts, 0.5);
  assert.ok(Math.abs(p.x - 1) < 1e-6);
});
