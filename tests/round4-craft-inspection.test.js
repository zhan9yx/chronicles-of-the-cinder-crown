import assert from 'node:assert/strict';
import test from 'node:test';
import { grid, finish, inspectCraftBuild } from '../src/core/VoxelV3SurfaceCraft.js';

test('legacy one-argument builders recover only their own synchronous inspection', () => {
  const seen = [];
  const g = grid(3, 3, 3, 0.01);
  g.set(1, 1, 1, 0xc8cccb);
  const ctx = name => ({ inspectGrid: value => { assert.equal(value, g); seen.push(name); } });
  function build(id, input) {
    const h = finish(id, g, input);
    h.dispose();
  }
  inspectCraftBuild('parent', ctx('parent'), () => {
    build('parent', 'parent');
    build('neighbor', 'neighbor');
    build('parent', ctx('explicit'));
    assert.throws(() => inspectCraftBuild('room', ctx('room'), () => {
      build('room', 'room');
      throw Error('invalid room');
    }), /invalid room/);
    build('parent', 'parent');
  });
  build('parent', 'parent');
  assert.deepEqual(seen, ['parent', 'explicit', 'room', 'parent']);
});
