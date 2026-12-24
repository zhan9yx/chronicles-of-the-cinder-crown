import assert from 'node:assert/strict';
import test from 'node:test';
import { evaluateAssetQaParity } from '../scripts/engineering/lib/qa-parity-gates.mjs';
import * as cragback from '../src/content/packs/monsters/mh_monster_ecology_parts/b6_p2_cragback_lizard.js';
import * as sandRunner from '../src/content/packs/pets/wow_mounts_caravans_companions/p3f_sand_runner_lizard.js';

for (const [mod, neck, threshold] of [
  [cragback, ['neck'], 0.044],
  [sandRunner, ['neck_0', 'neck_1'], 0.04],
]) {
  test(`Round 6: ${mod.ASSET_ENTRY.id} has a continuous ${neck.join(' / ')} at rest and idle`, async t => {
    const handle = mod.buildVisual({ lod: 0 });
    t.after(() => handle.dispose());
    const { articulatedSeam: seam, issues, boneRelief } = await evaluateAssetQaParity({
      handle, mod, entry: mod.ASSET_ENTRY,
    });
    const chain = boneRelief.boneMetrics.filter(b => /^(torso|neck(_\d+)?|head)$/.test(b.name));
    assert.deepEqual(chain.map(b => b.name), ['torso', ...neck, 'head']);
    assert.ok(chain.every(b => b.vertices > 0));
    assert.equal(seam.applicable, true);
    assert.equal(seam.seamGapThresholdMeters, threshold);
    assert.equal(seam.restSeamGapMeters, 0);
    assert.equal(seam.idleSeamGapMeters, 0);
    assert.equal(seam.seamGapMeters, 0);
    assert.ok(!issues.includes('articulated_seam_gap'));
  });
}

test('Round 6: a real neck-to-head gap fails only above the seam threshold', async t => {
  const handle = cragback.buildVisual({ lod: 0 });
  t.after(() => handle.dispose());
  // The authored head and neck overlap by seven 22 mm voxels. Move only this instance.
  const head = handle.joints.head.position;
  const initialZ = head.z;
  for (const gap of [0.044, 0.045]) {
    head.z = initialZ + 7 * handle.stats.voxelSizeMeters + gap;
    const { articulatedSeam: seam, issues, passed } = await evaluateAssetQaParity({
      handle, mod: cragback, entry: cragback.ASSET_ENTRY,
    });
    assert.equal(seam.seamGapThresholdMeters, 0.044);
    assert.equal(seam.restSeamGapMeters, gap);
    assert.equal(seam.seamGapMeters, gap);
    assert.deepEqual(issues, gap === 0.044 ? [] : ['articulated_seam_gap']);
    assert.equal(passed, gap === 0.044);
  }
});
