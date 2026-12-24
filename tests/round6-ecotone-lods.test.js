import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { bakeWorldCatalog } from '../scripts/export/bake-world-catalog.mjs';
import { loadHabitatProfiles, verifyHabitatAsset } from '../scripts/export/world-bake/habitat-policy.mjs';

test('reviewed streaming trees over 5 MiB keep all three real LODs across a cold and warm bake', async t => {
  const outDir = mkdtempSync(join(tmpdir(), 'seed-ecotone-'));
  t.after(() => rmSync(outDir, { recursive: true, force: true }));
  const ids = ['c10_bir_buttress_giant_whitebirch', 'c6_home_red_apple_tree'];
  const profiles = loadHabitatProfiles();
  const options = { ids, outDir, quiet: true };
  const cold = await bakeWorldCatalog(options);
  assert.equal(cold.failedCount, 0);
  assert.equal(cold.ok, true);
  assert.equal(cold.exportedCount, ids.length);
  for (const id of ids) {
    const base = join(outDir, id);
    const meta = JSON.parse(readFileSync(base + '.meta.json', 'utf8'));
    const artifacts = { meta, glbPath: base + '.glb', cvoxPath: base + '.cvox' };
    verifyHabitatAsset(profiles.get(id), artifacts);
    assert.ok(!meta.lodDowngradeReason);
    meta.lods[2].vertexCount++;
    assert.throws(() => verifyHabitatAsset(profiles.get(id), artifacts), /LOD2/);
  }
  assert.equal((await bakeWorldCatalog(options)).skippedCount, ids.length);
});
