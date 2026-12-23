import assert from 'node:assert/strict';
import { test } from 'node:test';
import { buildHeroBody, HERO_CAGE } from '../src/avatar/hero/HeroBody.js';
import { buildHeroFace } from '../src/avatar/hero/HeroFace.js';
import {
  CANONICAL_EXPRESSION_ORDER,
  CANONICAL_HUMANOID_BONES,
  validateExpressionSpec,
} from '../src/content/packs/shared/FacialExpressionContract.js';
import materialTable from '../docs/architecture_research/semantic_material_table.json' with { type: 'json' };

const ADJACENT = [[-1, 0, 0], [1, 0, 0], [0, -1, 0], [0, 1, 0], [0, 0, -1], [0, 0, 1]];
const at = (x, y, z) => `${x},${y},${z}`;
const occupancy = (cells) => new Map(cells.map((v) => [at(v.x, v.y, v.z), v]));

function connectedCount(cells) {
  const pending = occupancy(cells);
  const queue = [cells[0]];
  pending.delete(at(cells[0].x, cells[0].y, cells[0].z));
  for (let i = 0; i < queue.length; i++) {
    const p = queue[i];
    for (const [dx, dy, dz] of ADJACENT) {
      const key = at(p.x + dx, p.y + dy, p.z + dz);
      if (pending.has(key)) {
        queue.push(pending.get(key));
        pending.delete(key);
      }
    }
  }
  return queue.length;
}

test('hero stature, head length and ground come from the authored physical cells', () => {
  const { cage, voxels } = buildHeroBody();
  const skull = voxels.filter((v) => v.region === 'HEAD' && !v.hair && !v.ear);
  const yBase = (v) => v.y + (v.dy ?? 0);
  const headTop = Math.max(...skull.map((v) => yBase(v) + 1));
  const chin = Math.min(...skull.map(yBase));
  const floor = Math.min(...voxels.map(yBase));
  const collar = voxels.filter((v) => v.region === 'NECK' && v.material === 'fabric');
  const precision = cage.voxelSizeMeters;

  assert.equal(floor, 0);
  assert.equal(headTop * precision, 1.79);
  assert.equal(chin * precision, 1.565);
  assert.equal((headTop - chin) * precision, 0.225);
  assert.ok(headTop / (headTop - chin) > 7.8 && headTop / (headTop - chin) <= 8);
  assert.equal(Math.max(...collar.map((v) => yBase(v) + 1)), 153);
  for (const side of ['L', 'R']) {
    const foot = voxels.filter((v) => v.region === `FOOT_${side}`);
    assert.ok(foot.filter((v) => v.y === 0).length > 90);
    const toe = foot.filter((v) => v.z >= 13);
    const heel = foot.filter((v) => v.z < -4);
    assert.ok(toe.length > 0 && heel.length > 0);
    assert.ok(Math.max(...toe.map(yBase)) < Math.max(...heel.map(yBase)), 'instep rises above the toes');
  }
});

test('hero voxels use all eighteen body regions and canonical 20+5 bind skeleton', () => {
  const { cage, voxels } = buildHeroBody();
  const bones = [...CANONICAL_HUMANOID_BONES.body, ...CANONICAL_HUMANOID_BONES.facial];
  const boneIds = new Set(cage.bones.map((b) => b.id));
  assert.deepEqual([...boneIds], bones);
  assert.deepEqual(cage.protectedRegions, ['HEAD', 'NECK', 'HAND_L', 'HAND_R']);
  assert.deepEqual(new Set(voxels.map((v) => v.region)), new Set(cage.bodyRegions));
  assert.ok(cage.sockets.every((socket) => boneIds.has(socket.bone)));

  const semanticKeys = new Set(materialTable.materials.map((entry) => entry.key));
  for (const v of voxels) {
    assert.ok([v.x, v.y, v.z].every(Number.isInteger));
    assert.ok(semanticKeys.has(v.material));
    assert.ok(boneIds.has(v.bone));
  }
  assert.ok(voxels.some((v) => v.material === 'fabric' && v.region === 'CHEST'));
  assert.equal(occupancy(voxels).size, voxels.length);
  assert.equal(connectedCount(voxels), voxels.length);
});

test('Rev C3 eyes remain recessed, connected and opaque across canonical shutters', () => {
  const states = [
    { open01: 1, layers: 32, rows: [167, 168] },
    { open01: 0.5, layers: 16, rows: [167] },
    { open01: 0, layers: 0, rows: [] },
  ];
  for (const { open01, layers, rows } of states) {
    const { voxels, eyeSockets, expressionSpec } = buildHeroFace({ ears: 'human', open01 }, HERO_CAGE);
    assert.equal(eyeSockets.length, 2);
    assert.ok(eyeSockets.every((s) => s.bone === 'head' && s.facing[2] === 1));
    assert.deepEqual(validateExpressionSpec(expressionSpec).errors, []);
    assert.equal(expressionSpec.channels.eyelids.recessDepthV, 1);
    assert.equal(connectedCount(voxels), voxels.length);

    const index = occupancy(voxels);
    const cornea = voxels.filter((v) => v.material === 'eye_cornea');
    assert.equal(cornea.length, layers);
    assert.deepEqual([...new Set(cornea.map((v) => v.y))].sort(), rows);
    for (const v of cornea.filter((cell) => cell.z === 8)) {
      assert.equal(index.get(at(v.x, v.y, 9)), undefined, 'a live eye sits one cell back from the orbit');
      assert.equal(index.get(at(v.x, v.y, 7)).material, 'eye_cornea');
      assert.equal(index.get(at(v.x, v.y, 6)).material, 'skin_living');
    }
    if (open01 === 0) {
      for (const x of [-6, -5, -4, -3, 2, 3, 4, 5]) {
        for (const y of [167, 168]) assert.equal(index.get(at(x, y, 9)).material, 'eyelid_skin');
      }
    }
  }
});

test('expression presets and talk amplitude change the same face geometry', () => {
  const neutral = buildHeroFace({ ears: 'human' }, HERO_CAGE);
  const snapshots = new Set();
  for (const expression of CANONICAL_EXPRESSION_ORDER) {
    const face = buildHeroFace({ ears: 'human', expression }, HERO_CAGE);
    assert.equal(face.expressionState.preset, expression);
    assert.equal(connectedCount(face.voxels), face.voxels.length);
    snapshots.add(JSON.stringify(face.voxels));
  }
  assert.equal(snapshots.size, CANONICAL_EXPRESSION_ORDER.length);

  const talking = buildHeroFace({ ears: 'human', expression: 'neutral', talkAmplitude01: 0.42 }, HERO_CAGE);
  assert.equal(talking.expressionState.mouth, 'open_talk_small');
  assert.notDeepEqual(talking.voxels.filter((v) => v.bone === 'jaw'), neutral.voxels.filter((v) => v.bone === 'jaw'));
  const blinking = buildHeroFace({ ears: 'human', expression: 'happy', blinkPhase01: 0.45 }, HERO_CAGE);
  assert.ok(!blinking.voxels.some((v) => v.material === 'eye_cornea'));
});

test('feline head uses the same bind cage with two genuine elevated pinnas', () => {
  const { raceTraits, cage, voxels, eyeSockets } = buildHeroBody({ ears: 'feline' });
  assert.equal(cage, HERO_CAGE);
  assert.deepEqual(raceTraits, ['feline_ears']);
  assert.ok(eyeSockets.every((socket) => socket.pupilShape === 'VerticalSlit'));
  for (const side of ['L', 'R']) {
    const ear = voxels.filter((v) => v.ear === side);
    assert.ok(ear.length > 30);
    assert.ok(ear.every((v) => side === 'L' ? v.x < 0 : v.x >= 0));
    assert.equal(Math.max(...ear.map((v) => v.y)), 188);
    assert.ok(new Set(ear.map((v) => v.z)).size > 3);
    assert.ok(new Set(ear.map((v) => v.color)).size > 5);
    assert.ok(new Set(ear.filter((v) => v.y === 181).map((v) => v.x)).size >= 6);
    assert.ok(new Set(ear.filter((v) => v.y === 188).map((v) => v.x)).size <= 2);
  }
  assert.equal(connectedCount(voxels), voxels.length);
});
