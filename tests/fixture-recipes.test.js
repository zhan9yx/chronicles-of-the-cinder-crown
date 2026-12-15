import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { parseModuleImports } from '../scripts/engineering/scan-modules.mjs';
import { grid, paint, finish } from '../src/core/VoxelV3SurfaceCraft.js';
import { VoxelCraftGrid } from '../src/core/VoxelCraftKernel.js';
import { componentFrame, resolveAnchors } from '../src/core/authoring/ComponentFrame.js';
import { hostSpec, itemSpec } from '../src/core/authoring/PortDeclarations.js';
import { stampJoinery } from '../src/core/authoring/Joinery.js';
import { buildFixtureRecipe } from '../src/core/authoring/FixtureRecipes.js';
import { readAtomicSpec, fitItem } from '../src/world/interaction/AtomicSpec.js';
import { rackExample } from '../src/world/interaction/AtomicTemplates.js';

const canvas = () => grid(48, 40, 48, .02);
const wood = (kind, from, to) => ({
  kind, from, to, finish: { kind: 'timber', base: 0x865436 }, materialKey: 'oak',
});
const hook = x => ({
  kind: 'hook', from: [x, 18, 6], to: [x + 2, 23, 12],
  finish: { kind: 'metal', base: 0x747887 }, materialKey: 'forged_metal',
});
const slot = (id, kind, point, clearanceM) => ({
  id, socket: 'front', kind, point, clearanceM, accepts: ['small_box'],
});

// Two end posts bear a shelf. Both clearances meet on x = 15.5 without crossing.
function shelf(turns = 0) {
  const origin = [[4, 3, 6], [4, 3, 38], [38, 3, 38], [38, 3, 6]][turns];
  return { origin, size: [32, 32, 12], turns, parts: [
    wood('post', [0, 0, 1], [2, 27, 10]),
    wood('post', [29, 0, 1], [31, 27, 10]),
    wood('rail', [3, 19, 1], [28, 21, 10]),
  ], slots: [
    slot('left', 'display', [9.5, 26.5, 6.5], [.24, .20, .12]),
    slot('right', 'cargo', [21.5, 26.5, 6.5], [.24, .20, .12]),
  ] };
}

// A single central post on a plinth carries a cantilever and two retaining hooks.
function stand() {
  return { origin: [6, 2, 4], size: [24, 32, 14], turns: 0, parts: [
    wood('rail', [0, 0, 0], [23, 2, 13]),
    wood('post', [9, 3, 1], [14, 30, 3]),
    wood('rail', [2, 20, 4], [21, 23, 5]),
    hook(5), hook(16),
  ], slots: [slot('cradle', 'display', [11.5, 22.5, 9], [.32, .16, .10])] };
}

function table() {
  const legs = [2, 19].flatMap(x => [2, 11].map(z => wood('post', [x, 0, z], [x + 2, 17, z + 2])));
  return { origin: [6, 2, 4], size: [24, 32, 16], turns: 0,
    parts: [...legs, wood('rail', [0, 18, 0], [23, 20, 15])],
    slots: [slot('top', 'surface', [11.5, 20.5, 7.5], [.32, .20, .20])] };
}

function near(actual, expected) {
  assert.equal(actual.length, expected.length);
  actual.forEach((n, i) => assert.ok(Math.abs(n - expected[i]) < 1e-10, n + ' != ' + expected[i]));
}

function host(ports) {
  const { furnishingMeta } = rackExample().rack;
  return readAtomicSpec({ furnishingMeta, atomicSpec: hostSpec(...ports) });
}

test('the builders depend only on fixed authoring and surface modules', () => {
  const allowed = ['../VoxelV3SurfaceCraft.js', './ComponentFrame.js', './PortDeclarations.js', './Joinery.js'];
  for (const name of ['Joinery', 'FixtureRecipes']) {
    const path = 'src/core/authoring/' + name + '.js';
    const source = readFileSync(new URL('../' + path, import.meta.url), 'utf8');
    const { staticImports, dynamicImports } = parseModuleImports(source, path);
    assert.deepEqual(dynamicImports, []);
    for (const { specifier } of staticImports) assert.ok(allowed.includes(specifier), specifier);
  }
});

test('a standalone hook leaves an open saddle and returns a raw contact before pivot resolution', () => {
  const g = canvas(), frame = componentFrame(g, stand());
  const { anchors } = stampJoinery(frame, hook(5));
  assert.deepEqual(anchors, [frame.anchor(6, 18.5, 9)]);
  near(resolveAnchors(g, anchors)[0].at, [0, .02, 0]);
  const occupied = (y, z) => g.isSolid(...frame.cell(6, y, z));
  assert.equal(occupied(23, 6), 1);
  assert.equal(occupied(18, 9), 1);
  assert.equal(occupied(19, 9), 0);
  assert.equal(occupied(21, 12), 1);
  assert.equal(occupied(22, 12), 0);
});

for (const turns of [0, 1, 2, 3]) {
  test('quarter turn ' + turns + ' preserves local grain, bearing height and fitted orientation', () => {
    const g = canvas(), recipe = shelf(turns), frame = componentFrame(g, recipe);
    const { anchors, ports } = buildFixtureRecipe(g, recipe);
    const [left, right] = host(ports).ports;
    const [x, z] = [[-.12, .02], [.02, .12], [.12, -.02], [-.02, -.12]][turns];
    near(anchors[2].at, [0, .44, 0]);
    near(left.at, [x, .54, z]);
    near(right.rotation, [0, Math.sin(turns * Math.PI / 4), 0, Math.cos(turns * Math.PI / 4)]);
    assert.deepEqual(left.clearanceM, [.24, .20, .12]);
    const timber = paint('timber', 0x865436), colors = new Set();
    for (let u = 3; u <= 28; u++) {
      const rgb = g.get(...frame.cell(u, 21, 7)) & 0xffffff;
      assert.equal(rgb, timber(u, 21, 7));
      colors.add(rgb);
    }
    assert.ok(colors.size > 1);
    const item = readAtomicSpec({ atomicSpec: itemSpec(['small_box'], {
      kind: 'display', at: [0, .1, 0], sizeM: [.24, .20, .12],
    }) }).item;
    const { ok, localMatrix } = fitItem(left, item);
    assert.equal(ok, true);
    near(localMatrix.slice(12, 15), [x, .44, z]);
    near(localMatrix.slice(8, 11), [[0, 0, 1], [1, 0, 0], [0, 0, -1], [-1, 0, 0]][turns]);
    assert.deepEqual(fitItem(right, item), { ok: false, reason: 'mount' });
  });
}

test('all contacts use the final occupied bottom centre including earlier asymmetric work', () => {
  const g = canvas(), recipe = shelf();
  g.set(42, 0, 1, 0x778899, 'stone');
  const { ports, anchors } = buildFixtureRecipe(g, recipe);
  near(ports[0].at, [-.19, .60, .08]);
  near(anchors[2].at, [-.07, .50, .06]);
  assert.equal(g.get(42, 0, 1) & 0xffffff, 0x778899);
  const second = canvas();
  second.set(42, 0, 1, 0x778899, 'stone');
  recipe.parts.reverse();
  recipe.slots.reverse();
  const other = buildFixtureRecipe(second, recipe);
  assert.deepEqual(other.ports, ports.reverse());
  assert.deepEqual(other.anchors, anchors.reverse());
  assert.deepEqual(second.cells, g.cells);
});

test('a surface starts on the bare tabletop and real mounts reject wrong tags and excess size', () => {
  const g = canvas(), { ports } = buildFixtureRecipe(g, table());
  const [top] = host(ports).ports;
  near(top.at, [0, g.meshWithBakedAO().bounds.max.y, 0]);
  const fit = (tags, sizeM) => fitItem(top, readAtomicSpec({
    atomicSpec: itemSpec(tags, { kind: 'surface', at: [0, 0, 0], sizeM }),
  }).item);
  assert.equal(fit(['small_box'], [.32, .20, .20]).ok, true);
  assert.equal(fit(['parcel'], [.2, .1, .1]).reason, 'tag');
  assert.equal(fit(['small_box'], [.32, .201, .20]).reason, 'clearance');
  assert.throws(() => readAtomicSpec({ atomicSpec: hostSpec(...ports) }), /socket/);
});

test('the two metal hooks share one material and leave the entire centred display volume empty', () => {
  const g = canvas(), recipe = stand(), frame = componentFrame(g, recipe);
  const { anchors, ports } = buildFixtureRecipe(g, recipe);
  assert.deepEqual(g.materialKeys, ['matte_voxel', 'oak', 'forged_metal']);
  assert.equal(g.get(...frame.cell(10, 20, 4)) >>> 24, 2);
  const metal = paint('metal', 0x747887);
  for (const x of [6, 17]) {
    const cell = g.get(...frame.cell(x, 18, 9));
    assert.equal(cell >>> 24, 3);
    assert.equal(cell & 0xffffff, metal(x, 18, 9));
  }
  for (const contact of anchors.slice(-2)) near([contact.at[1]], [ports[0].at[1] - .08]);
  for (let x = 4; x < 20; x++) for (let y = 19; y < 27; y++) for (let z = 7; z < 12; z++)
    assert.equal(g.get(...frame.cell(x, y, z)), 0);
});

for (const [id, sample, solids] of [['shelf', shelf, 2460], ['stand', stand, 1762], ['table', table, 1800]]) {
  test(id + ' keeps an empty host and identical port IDs across both real LOD meshes', () => {
    const recipe = sample(), before = structuredClone(recipe);
    const g = canvas(), { ports } = buildFixtureRecipe(g, recipe);
    const spec = host(ports);
    assert.deepEqual(recipe, before);
    assert.equal(g.cells.filter(Boolean).length, solids);
    assert.deepEqual(JSON.parse(JSON.stringify(spec)), spec);
    const counts = [0, 1].map(lodLevel => {
      let inspections = 0;
      const handle = finish(id, g, { lodLevel, inspectGrid(actual, key) {
        assert.equal(actual, g);
        assert.equal(key, 'root');
        inspections++;
      } }, { atomicSpec: spec });
      try {
        assert.equal(inspections, 1);
        assert.equal(handle.assetId, id);
        assert.equal(handle.object3D.assetId, id);
        assert.deepEqual(handle.atomicSpec.ports.map(p => p.id), recipe.slots.map(s => s.id));
        assert.equal(handle.atomicSpec.item, undefined);
        assert.equal(handle.stats.drawCalls, id === 'stand' ? 2 : 1);
        return handle.stats.vertexCount;
      } finally {
        handle.dispose();
        handle.dispose();
        assert.equal(handle.object3D.buffers.length, 0);
      }
    });
    assert.ok(counts[0] > counts[1] && counts[1] > 0);
  });
}

function rejectBeforeWrite(recipe, reason, g = canvas()) {
  const cells = g.cells.slice(), keys = [...g.materialKeys];
  let writes = 0;
  const box = g.box;
  g.box = function (...args) { writes++; return box.apply(this, args); };
  try {
    assert.throws(() => buildFixtureRecipe(g, recipe), reason);
    assert.equal(writes, 0);
    assert.deepEqual(g.cells, cells);
    assert.deepEqual(g.materialKeys, keys);
  } finally {
    g.box = box;
  }
}

test('bad frame corners, negative rotated extent and outlying final parts fail before stamping', () => {
  for (const change of [
    { origin: [4.25, 3, 6] }, { origin: [4, 3, 6], turns: 1 },
    { size: [32, 0, 12] }, { turns: -1 }, { turns: 4 }, { turns: .5 },
  ]) rejectBeforeWrite({ ...shelf(), ...change }, /frame|outside/i);
  for (const to of [[28, 21, 12], [28, 21.5, 10], [1, 21, 10], [28, NaN, 10], [28, , 10]]) {
    const recipe = shelf();
    recipe.parts[2].to = to;
    rejectBeforeWrite(recipe, /component|corners/i);
  }
});

test('standalone invalid spans and an out-of-bounds hook never leave a partial foot', () => {
  const g = canvas(), frame = componentFrame(g, stand());
  for (const part of [
    wood('post', [0, 1, 1], [2, 1, 1]), wood('rail', [1, 0, 1], [1, 2, 1]),
    { ...hook(5), to: [7, 23, 7] }, { ...hook(5), to: [7, 32, 12] },
    { ...hook(5), finish: { kind: 'unknown', base: 0x222222 } },
  ]) assert.throws(() => stampJoinery(frame, part));
  assert.ok(!g.cells.some(Boolean));
  assert.deepEqual(g.materialKeys, ['matte_voxel']);
});

test('declarations refuse callbacks, moving parts, goods, unknown paint and malformed materials', () => {
  rejectBeforeWrite({ ...stand(), parts: [] }, /parts/);
  rejectBeforeWrite({ ...stand(), stock: [] }, /declaration/);
  for (const change of [
    { kind: 'drawer' }, { kind: 'item' }, { node: 'moving' }, { itemId: 'box' },
    { finish: () => 0 }, { finish: { kind: 'missing', base: 1 } },
    { finish: { kind: 'metal', base: -1 } }, { finish: { kind: 'timber', base: 0x1000000 } },
    { materialKey: '' }, { materialKey: 1 }, { materialKey: ' ' },
  ]) {
    const recipe = stand();
    Object.assign(recipe.parts.at(-1), change);
    rejectBeforeWrite(recipe, /joinery|span|surface/i);
  }
  const materialKeys = Array.from({ length: 253 }, (_, i) => 'material_' + i);
  rejectBeforeWrite(stand(), /capacity/, new VoxelCraftGrid(48, 40, 48, { voxelSizeMeters: .02, materialKeys }));
});

test('slot validation matches visible port declarations and never registers a partial host', () => {
  rejectBeforeWrite({ ...shelf(), slots: [] }, /slots/);
  for (const change of [
    { id: 'left' }, { id: 'Bad' }, { id: 'a'.repeat(97) }, { socket: '  ' },
    { kind: 'storage' }, { node: 'drawer' }, { grant: true }, { accepts: [] },
    { accepts: ['box', 'box'] }, { accepts: ['bad tag'] }, { accepts: Array(1) },
    { point: [0, Infinity, 0] }, { point: [1, 2] }, { clearanceM: [1, 0, 1] },
    { clearanceM: [1, 1, NaN] }, { clearanceM: [-1, 1, 1] }, { clearanceM: [1, , 1] },
  ]) {
    const recipe = shelf();
    Object.assign(recipe.slots[1], change);
    rejectBeforeWrite(recipe, /id|socket|declaration|tags|point|clearance/i);
  }
});

test('overlap checks include the last rail cell, hook lip, adjacent slots and occupied parent cells', () => {
  const joined = shelf(), clipped = stand(), crowded = shelf(1);
  joined.parts[2].to[0]++;
  clipped.slots[0].clearanceM[2] += .001;
  crowded.slots[1].point[0] -= .01;
  for (const recipe of [joined, clipped, crowded]) rejectBeforeWrite(recipe, /overlap/i);
  for (const cell of [[28, 21, 10], [27, 31, 9]]) {
    const g = canvas(), recipe = shelf(3);
    g.set(...componentFrame(g, recipe).cell(...cell), 0x112233, 'stone');
    rejectBeforeWrite(recipe, /existing/, g);
  }
});

test('slot envelopes must stay inside the frame and a surface must rest on a bare face', () => {
  const beyond = shelf(), below = shelf(), floating = table(), through = table();
  beyond.slots[0].clearanceM[1] += .002;
  below.slots[0].point[1] -= .1;
  floating.slots[0].point[1] += .5;
  through.parts.push(wood('post', [12, 21, 7], [12, 26, 7]));
  rejectBeforeWrite(beyond, /outside/);
  rejectBeforeWrite(below, /overlap/i);
  rejectBeforeWrite(floating, /unsupported/i);
  rejectBeforeWrite(through, /overlap/i);
});

test('fractional clearances distinguish a shared face from occupying the same fraction of a cell', () => {
  const g = canvas(), recipe = shelf(1);
  recipe.slots[0].point[0] += .25;
  recipe.slots[1].point[0] += .25;
  // Both boxes cover some of local cell 16, on opposite sides of the contact plane.
  const { ports } = buildFixtureRecipe(g, recipe);
  near([ports[0].at[2] - ports[1].at[2]], [.24]);
  const blocked = canvas();
  blocked.set(...componentFrame(blocked, recipe).cell(28, 24, 6), 0x776655);
  rejectBeforeWrite(recipe, /existing/, blocked);
  recipe.slots[1].clearanceM[0] += .001;
  rejectBeforeWrite(recipe, /overlap/i);
});

test('a failed grid write restores cells and material indexing, then the same recipe can retry', () => {
  const g = canvas(), recipe = stand(), box = g.box;
  g.set(1, 0, 1, 0x112233, 'stone');
  const cells = g.cells.slice(), keys = [...g.materialKeys];
  let calls = 0;
  g.box = function (...args) {
    box.apply(this, args);
    if (++calls === 5) throw Error('interrupted hook');
  };
  assert.throws(() => buildFixtureRecipe(g, recipe), /interrupted hook/);
  assert.deepEqual(g.cells, cells);
  assert.deepEqual(g.materialKeys, keys);
  g.box = box;
  g.set(2, 0, 1, 0x111111, 'slate');
  buildFixtureRecipe(g, recipe);
  assert.deepEqual(g.materialKeys, [...keys, 'slate', 'oak', 'forged_metal']);
  assert.equal(g.get(...componentFrame(g, recipe).cell(6, 18, 9)) >>> 24, 5);
});

test('repeat on an occupied grid fails cleanly and fresh builds share no mutable slot data', () => {
  const g = canvas(), recipe = stand(), before = structuredClone(recipe);
  const first = buildFixtureRecipe(g, recipe);
  rejectBeforeWrite(recipe, /existing/, g);
  const second = buildFixtureRecipe(canvas(), recipe);
  assert.deepEqual(first, second);
  first.ports[0].accepts.push('other');
  first.ports[0].clearanceM[0] = 99;
  first.anchors[0].at[1] = 99;
  assert.deepEqual(recipe, before);
  assert.deepEqual(second, buildFixtureRecipe(canvas(), before));
});
