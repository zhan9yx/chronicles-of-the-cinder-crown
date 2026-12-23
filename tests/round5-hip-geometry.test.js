import assert from 'node:assert/strict';
import test from 'node:test';
import { BoxGeometry, Matrix4 } from 'three';
import { hasHipPivotOverlap } from '../scripts/engineering/render-creature-motion-filmstrip.mjs';

function box(size, reverse = false) {
  const geometry = new BoxGeometry(size, size, size);
  const positions = geometry.attributes.position.array;
  const indices = geometry.index.array;
  if (reverse) {
    for (let i = 0; i < indices.length; i += 3) {
      [indices[i + 1], indices[i + 2]] = [indices[i + 2], indices[i + 1]];
    }
  }
  return { positions, indices };
}

function mesh(parts, matrix = new Matrix4()) {
  return { parts, worldMat: matrix.elements };
}

test('hip overlap follows the closed torso and upper leg through a rotated pose', () => {
  const pivot = [-0.3, 0.8, 0.2];
  const torsoPose = new Matrix4().makeRotationY(0.55).setPosition(...pivot);
  const legPose = new Matrix4().makeRotationX(-1.15).setPosition(...pivot);
  assert.equal(hasHipPivotOverlap(pivot, [mesh([box(0.3)], torsoPose)], [mesh([box(0.12)], legPose)]), true);
});

test('hip overlap rejects a detached leg and a pivot within an enclosed torso cavity', () => {
  const pivot = [0, 0, 0];
  const leg = mesh([box(0.12)]);
  const displaced = new Matrix4().makeTranslation(0.3, 0, 0);
  assert.equal(hasHipPivotOverlap(pivot, [mesh([box(0.3)])], [mesh([box(0.12)], displaced)]), false);
  assert.equal(hasHipPivotOverlap(pivot, [mesh([box(0.3), box(0.16, true)])], [leg]), false);
});

test('hip overlap rejects open, malformed and missing surfaces', () => {
  const pivot = [0, 0, 0];
  const leg = mesh([box(0.12)]);
  const valid = box(0.3);
  const open = { ...valid, indices: valid.indices.slice(6) };
  const invalid = { ...valid, indices: valid.indices.slice() };
  invalid.indices[2] = valid.positions.length;
  for (const torso of [mesh([open]), mesh([invalid]), mesh([]), mesh([null])]) {
    assert.equal(hasHipPivotOverlap(pivot, [torso], [leg]), false);
  }
  assert.equal(hasHipPivotOverlap(pivot, [], [leg]), false);
  assert.equal(hasHipPivotOverlap(pivot, [mesh([valid])], []), false);
});
