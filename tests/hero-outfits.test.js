import assert from 'node:assert/strict';
import { test } from 'node:test';
import { buildHeroBody } from '../src/avatar/hero/HeroBody.js';
import { validateHeroDescriptor } from '../src/avatar/hero/HeroDescriptor.js';
import { fitHeroOutfit } from '../src/avatar/hero/HeroFit.js';
import { buildHeroOutfit } from '../src/avatar/hero/HeroOutfits.js';

const NEIGHBORS = [[-1, 0, 0], [1, 0, 0], [0, -1, 0], [0, 1, 0], [0, 0, -1], [0, 0, 1]];
const key = (x, y, z) => `${x},${y},${z}`;
const cells = (piece) => piece.wearableParts.flatMap(part => part.voxels);
const pieceAt = (garments, mountSlot) => garments.find(garment => garment.mountSlot === mountSlot);

function componentCount(voxels) {
  const remaining = new Map(voxels.map(v => [key(v.x, v.y, v.z), v]));
  let count = 0;
  while (remaining.size) {
    const [first, root] = remaining.entries().next().value;
    const stack = [root];
    remaining.delete(first);
    count++;
    while (stack.length) {
      const v = stack.pop();
      for (const [dx, dy, dz] of NEIGHBORS) {
        const at = key(v.x + dx, v.y + dy, v.z + dz);
        const next = remaining.get(at);
        if (!next) continue;
        remaining.delete(at);
        stack.push(next);
      }
    }
  }
  return count;
}

for (const [outfitId, ears, headSlot, accessory] of [
  ['lion', 'human', 'crown', 'bracer.R'],
  ['ranger', 'feline', 'hat', 'back_accessory'],
]) {
  test(`${outfitId} dresses seven independent slots without bind conflicts`, () => {
    const body = buildHeroBody({ ears });
    const garments = buildHeroOutfit(outfitId, body);
    assert.deepEqual(garments.map(garment => garment.mountSlot),
      [headSlot, 'outer_top', 'outer_bottom', 'belt', 'cape', 'footwear', accessory]);
    for (const garment of garments) {
      assert.deepEqual(validateHeroDescriptor(garment, body.cage), { ok: true, errors: [] });
      assert.ok(cells(garment).length > 0);
    }
    const { report } = fitHeroOutfit(body, garments);
    assert.equal(report.passed, true);
    assert.equal(report.fittedGarmentCells, report.inputGarmentCells);
    assert.equal(report.protectedRegionsIntact, true);
    assert.equal(report.socketScales.length, 1);
    assert.equal(report.socketScales[0].socketId, 'head.crown');
    assert.equal(report.socketScales[0].scale, 1);
  });

  test(`${outfitId} authors physical hems, soles, pin edge and wearable attachments`, () => {
    const body = buildHeroBody({ ears });
    const garments = buildHeroOutfit(outfitId, body, { motionSeams: false });
    const soleCells = cells(pieceAt(garments, 'footwear'));
    assert.equal(componentCount(soleCells), 2);
    assert.ok(soleCells.every(v => v.y >= 0));
    for (const side of ['L', 'R']) {
      assert.ok(soleCells.some(v => v.bone === `foot.${side}` && v.y === 0));
      assert.ok(soleCells.some(v => v.bone === `shin.${side}` && v.y > 30));
    }
    const lower = cells(pieceAt(garments, 'outer_bottom'));
    assert.equal(componentCount(lower), 1);
    assert.ok(lower.some(v => v.bone === 'pelvis' && Math.abs(v.x + 0.5) < 1 && v.y === 85 && v.z > 10));
    assert.equal(componentCount(cells(pieceAt(garments, accessory))), 1);
    const cape = pieceAt(garments, 'cape');
    const allCapeCells = cells(cape);
    const moving = allCapeCells.filter(v => v.cloth);
    const pinY = Math.max(...moving.map(v => v.y));
    const hemY = Math.min(...moving.map(v => v.y));
    assert.equal(componentCount(allCapeCells), 1);
    assert.ok(allCapeCells.some(v => v.z > 0 && !v.cloth && v.material === 'brass'));
    assert.ok(moving.every(v => v.z < 0 && v.bone === 'chest' && v.region === 'BACK'));
    assert.ok(moving.some(v => v.y === pinY && allCapeCells.some(rigid =>
      !rigid.cloth && rigid.x === v.x && rigid.y === v.y + 1 && rigid.z === v.z)));
    assert.ok(outfitId === 'ranger' ? pinY - hemY >= 93 : pinY - hemY <= 46);
  });
}

test('the ranger hood leaves real ear channels and a clear front view of both eyes', () => {
  const feline = buildHeroBody({ ears: 'feline' });
  const garment = pieceAt(buildHeroOutfit('ranger', feline), 'hat');
  const voxels = cells(garment);
  const shell = new Set(voxels.map(v => key(v.x, v.y, v.z)));
  const ears = feline.voxels.filter(v => v.ear);
  assert.deepEqual(new Set(ears.map(v => v.ear)), new Set(['L', 'R']));
  for (const ear of ears) for (const [dx, dy, dz] of NEIGHBORS) {
    assert.ok(!shell.has(key(ear.x + dx, ear.y + dy, ear.z + dz)));
  }
  const eyes = feline.voxels.filter(v => v.material === 'eye_cornea');
  assert.ok(eyes.length > 0);
  assert.ok(eyes.every(eye => !voxels.some(v => v.x === eye.x && v.y === eye.y && v.z > eye.z)));
  assert.ok(Math.max(...ears.map(v => v.y)) > Math.max(...voxels.map(v => v.y)));
  const circlet = pieceAt(buildHeroOutfit('lion', buildHeroBody()), 'crown');
  assert.throws(() => fitHeroOutfit(feline, [circlet]), { code: 'INCOMPATIBLE_TRAIT' });
});
