import assert from 'node:assert/strict';
import test from 'node:test';
import { buildWearablePreview } from '../src/avatar/WearablePreview.js';
import { buildHeroBody } from '../src/avatar/hero/HeroBody.js';
import { buildHeroOutfit } from '../src/avatar/hero/HeroOutfits.js';
import { occupancyHash, heroDrapeOffset } from '../src/avatar/hero/HeroFit.js';
import { heroBundle } from '../scripts/export/export-hero-wardrobe.mjs';
import seams from '../data/characters/hero_motion_seams_v1.json' with { type: 'json' };

for (const [id, ears] of [['lion', 'human'], ['ranger', 'feline']]) {
  test(id + ' uses the approved skin, segments and poses from authoring to the native input', () => {
    const body = buildHeroBody({ ears });
    const garments = buildHeroOutfit(id, body);
    const result = heroBundle(id, body, garments);
    const { fitInput, fitReference, poses, semanticCoverage } = result;
    assert.equal(fitInput.body, body.voxels);
    assert.equal(fitInput.garments.length, 7);
    assert.equal(fitReference.occupancyHash, seams.outfits[id].finalHash);
    const cells = garments.flatMap(g => g.wearableParts.flatMap(p => p.voxels));
    assert.equal(fitReference.cellCount, body.voxels.length + cells.length);
    assert.equal(semanticCoverage.voxelCount, fitReference.cellCount);
    assert.equal(semanticCoverage.unknownVoxelCount, 0);
    assert.deepEqual(Object.keys(poses), ['neutral', 'raise', 'step', 'stride']);
    for (const [pose, matrices] of Object.entries(poses)) {
      assert.deepEqual(Object.keys(matrices).sort(), body.cage.bones.map(b => b.id).sort());
      for (const m of Object.values(matrices)) assert.ok(m.length === 16 && m.every(Number.isFinite));
      const audit = fitReference.poseAudits[pose];
      assert.equal(audit.maxPenetrationM, 0);
      assert.equal(audit.bodyIntersections + audit.layerIntersections + audit.clothIntersections, 0);
      assert.ok(audit.clothClearanceM >= 0.025 - 1e-9);
      const [panel] = Object.values(audit.drape);
      assert.equal(heroDrapeOffset(panel, panel.pinYM), 0);
      assert.equal(heroDrapeOffset(panel, panel.hemYM), panel.travelM);
      if (pose === 'step') assert.ok(panel.travelM > 0);
    }
  });
}

test('catalog single-piece preview and native bundle share the declared host and reject trait mismatch', () => {
  const body = buildHeroBody({ ears: 'feline' });
  const hood = buildHeroOutfit('ranger', body)[0];
  const entry = { id: hood.id, buildVisual: () => hood };
  const { handle, wearableGap } = buildWearablePreview({ entry }, { ears: 'feline' });
  try {
    assert.equal(wearableGap, false);
    assert.deepEqual(handle.heroModel.body.raceTraits, ['feline_ears']);
    const bundle = heroBundle(hood.id, body, [hood]);
    assert.equal(bundle.fitReference.occupancyHash, occupancyHash(handle.heroModel.fitted.voxels));
    assert.equal(bundle.fitInput.garments[0].id, entry.id);
  } finally {
    handle.dispose();
  }
  const crown = buildHeroOutfit('lion', buildHeroBody())[0];
  assert.throws(() => buildWearablePreview({ entry: crown }, { body }), { code: 'INCOMPATIBLE_TRAIT' });
  const oversized = { ...hood, fit: { ...hood.fit, referenceHeightM: 1 } };
  assert.throws(() => buildWearablePreview({ entry: oversized }, { body }), { code: 'INVALID_HERO_DESCRIPTOR' });
});
