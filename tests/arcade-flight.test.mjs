import test from 'node:test';
import assert from 'node:assert/strict';
import { ArcadeFlight } from '../arcade-flight.mjs';

test('reset restores a stable initial orientation and instrument values', () => {
  const plane = new ArcadeFlight({ position: [0, 1000, 0], speed: 185, throttle: 0.5 });
  assert.deepEqual(plane.orientation, [0, 0, 0, 1]);
  assert.equal(plane.speed, 185);
  assert.ok(Math.abs(plane.feet - 3280.8399) < 0.001);
  plane.advance(0.2, { pitch: 1, throttle: 1 });
  plane.reset();
  assert.deepEqual(plane.orientation, [0, 0, 0, 1]);
});

test('fixed-step integration is invariant to frame subdivision', () => {
  const a = new ArcadeFlight(), b = new ArcadeFlight();
  const controls = { pitch: 0.3, roll: 0.2, yaw: 0.1, throttle: 0.7 };
  for (let i = 0; i < 60; i++) a.advance(1/60, controls);
  for (let i = 0; i < 120; i++) b.advance(1/120, controls);
  for (const key of ['position', 'velocity', 'orientation']) {
    a[key].forEach((v, i) => assert.ok(Math.abs(v - b[key][i]) < 1e-7, key));
  }
});

test('clamped and non-finite controls remain bounded and finite', () => {
  const plane = new ArcadeFlight();
  for (let i = 0; i < 120; i++) plane.advance(1/60, { pitch: 12, roll: -8, yaw: NaN, throttle: 4 });
  assert.equal(plane.throttle, 1);
  assert.ok([...plane.position, ...plane.velocity, ...plane.orientation].every(Number.isFinite));
  assert.ok(Math.abs(Math.hypot(...plane.orientation) - 1) < 1e-8);
});

test('zero and invalid elapsed time do not advance position', () => {
  const plane = new ArcadeFlight();
  const start = [...plane.position];
  plane.advance(0); plane.advance(NaN); plane.advance(-10);
  assert.deepEqual(plane.position, start);
});
