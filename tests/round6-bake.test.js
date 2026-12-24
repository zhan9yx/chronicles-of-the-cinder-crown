import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { readQualityFindings } from '../scripts/export/world-bake/routes.mjs';
import { bakeWorldCatalog } from '../scripts/export/bake-world-catalog.mjs';
import { buildWorldCoverageReport } from '../scripts/engineering/check-world-coverage.mjs';

const read = file => JSON.parse(fs.readFileSync(file, 'utf8'));
const registry = read(new URL('../godot/data/full_catalog_registry.json', import.meta.url));
const recipes = read(new URL('../data/worldgen/landforms/catalog.v1.json', import.meta.url)).entries;
const tinyId = 'pi_item_lantern_small';
const retiredId = 'c5_fau_woodland_red_fox';
const foxId = 'c4_wildlife_red_fox';
const macro = recipes.find(recipe => recipe.scaleSemantic === 'landform_prototype');

function sandbox(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'dod-round6-bake-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  return dir;
}

test('the complete plan counts every canonical ID and routes non-mesh entries before building', async t => {
  const outDir = path.join(sandbox(t), 'untouched');
  const plan = await bakeWorldCatalog({ registry, outDir, quiet: true, dryRun: true });
  assert.equal(plan.eligibleCount + plan.typedCount + plan.blockedCount, registry.totalEntries);
  assert.equal(plan.typedRouteCounts.landform_recipe, recipes.filter(entry => entry.previewOnlyMesh).length);
  const findings = readQualityFindings();
  const calibration = registry.entries.filter(row => row.packId === 'pack_hero_avatar_exemplars');
  assert.equal(calibration.length, 4);
  for (const row of calibration) {
    assert.equal(row.worldBakeRoute, findings.has(row.id) ? 'quality_blocked' : 'calibration_only');
  }
  assert.equal(plan.blockedCount, findings.size);
  assert.equal(fs.existsSync(outDir), false);
  for (const entry of registry.entries) {
    const stem = entry.worldBakeRoute === 'world_glb' ? 'res://assets/catalog/' + entry.id : '';
    assert.equal(entry.glbRelPath, stem && stem + '.glb', entry.id);
    assert.equal(entry.metaRelPath, stem && stem + '.meta.json', entry.id);
  }
});

test('macro previews and retired aliases leave the world manifest without deleting local files', async t => {
  const outDir = sandbox(t);
  const manifestPath = path.join(outDir, 'catalog_manifest.json');
  const macroFile = path.join(outDir, macro.assetId + '.glb');
  const unrelated = { id: 'other', glbPath: 'res://assets/catalog/other.glb' };
  fs.writeFileSync(macroFile, 'historical preview bytes');
  fs.writeFileSync(manifestPath, JSON.stringify({ schemaVersion: 1, entries: {
    other: unrelated,
    [macro.assetId]: { id: macro.assetId },
    [retiredId]: { id: retiredId },
  } }));
  const result = await bakeWorldCatalog({ registry, outDir, ids: [macro.assetId], quiet: true });
  assert.equal(result.exportedCount, 0);
  assert.deepEqual(result.prunedIds, [macro.assetId, retiredId].sort());
  assert.deepEqual(read(manifestPath).entries, { other: unrelated });
  assert.equal(fs.readFileSync(macroFile, 'utf8'), 'historical preview bytes');
  const aliasPlan = await bakeWorldCatalog({ registry, outDir, ids: [retiredId, foxId], quiet: true, dryRun: true });
  assert.equal(aliasPlan.selectedCount, 1);
  for (const id of readQualityFindings().keys()) {
    const blocked = await bakeWorldCatalog({ registry, outDir, ids: [id], quiet: true, dryRun: true });
    assert.equal(blocked.ok, false);
    assert.equal(blocked.selectedCount, 0);
    assert.equal(blocked.blocked[0].id, id);
    assert.ok(blocked.blocked[0].issues.length);
  }
});

test('changed mode repairs damaged artifacts and applies placement edits without remeshing', async t => {
  const outDir = sandbox(t);
  const options = { registry, outDir, ids: [tinyId], quiet: true };
  const glb = path.join(outDir, tinyId + '.glb');
  const cvox = path.join(outDir, tinyId + '.cvox');
  const inProgress = bakeWorldCatalog(options);
  await assert.rejects(bakeWorldCatalog(options), /Another catalog bake is active/);
  const cold = await inProgress;
  assert.equal(cold.exportedCount, 1);
  const manifestPath = cold.catalogManifestPath;
  const manifestBytes = fs.readFileSync(manifestPath, 'utf8');
  const glbBefore = fs.readFileSync(glb);
  const warm = await bakeWorldCatalog(options);
  assert.equal(warm.exportedCount, 0);
  assert.equal(warm.skippedCount, 1);
  assert.equal(fs.readFileSync(manifestPath, 'utf8'), manifestBytes);

  const tagPath = path.join(outDir, 'tags.json');
  fs.writeFileSync(tagPath, JSON.stringify({ schemaVersion: 1, entries: [{
    assetId: tinyId, category: 'prop', reviewStatus: 'pending_cloud_review',
    world: { role: 'light', biomes: ['coastal_harbor'] },
  }] }));
  const tagRun = await bakeWorldCatalog({ ...options, tagPath });
  assert.equal(tagRun.exportedCount, 0);
  assert.equal(tagRun.metadataUpdatedCount, 1);
  assert.equal(read(manifestPath).entries[tinyId].worldIngestion.worldTags.world.role, 'light');
  assert.deepEqual(fs.readFileSync(glb), glbBefore);

  const force = await bakeWorldCatalog({ ...options, mode: 'all', dryRun: true });
  assert.equal(force.pendingCount, 1);
  assert.deepEqual(force.pendingReasons, { forced: 1 });
  fs.unlinkSync(cvox);
  const broken = buildWorldCoverageReport({ registry, catalogDir: outDir });
  assert.equal(broken.entries.find(row => row.assetId === tinyId).status, 'damaged');
  assert.equal(broken.entries.find(row => row.assetId === macro.assetId).status, 'recipe_pending_review');
  assert.ok(Object.keys(broken.bySettlement).length > 0);
  const repair = await bakeWorldCatalog(options);
  assert.equal(repair.exportedCount, 1);
  assert.deepEqual(repair.pendingReasons, { damaged_artifact: 1 });
  const repaired = buildWorldCoverageReport({ registry, catalogDir: outDir });
  assert.equal(repaired.entries.find(row => row.assetId === tinyId).status, 'baked');
  assert.deepEqual(fs.readFileSync(glb), glbBefore);
});

test('a transitive geometry change rebuilds the dependent ID and skips an unrelated ID', t => {
  const dir = sandbox(t);
  const outDir = path.join(dir, 'catalog');
  const builder = new URL('../scripts/export/bake-catalog.mjs', import.meta.url).href;
  const fixture = dependency => `
    import { color } from './${dependency}.mjs';
    export function build(ctx) {
      ctx.inspectGrid({
        dimX: 4, dimY: 4, dimZ: 4, voxelSizeMeters: 0.05,
        cells: new Uint32Array(64).fill(color), materialKeys: ['stone'],
      });
      return { bounds: { min: {x:0,y:0,z:0}, max: {x:0.2,y:0.2,z:0.2} } };
    }
    export const spec = { category: 'prop' };
  `;
  fs.writeFileSync(path.join(dir, 'probe_one.js'), fixture('stone_one'));
  fs.writeFileSync(path.join(dir, 'probe_two.js'), fixture('stone_two'));
  fs.writeFileSync(path.join(dir, 'stone_one.mjs'), 'export const color = 0x01bbfcce;\n');
  fs.writeFileSync(path.join(dir, 'stone_two.mjs'), 'export const color = 0x01bbfcce;\n');
  const script = `
    import { bakeCatalogBundle } from ${JSON.stringify(builder)};
    const { exportedCount, skippedCount } = await bakeCatalogBundle({
      ids: ['probe_one', 'probe_two'], outDir: ${JSON.stringify(outDir)},
      heroExemplarsDir: ${JSON.stringify(dir)}, quiet: true,
    });
    console.log(JSON.stringify({ exportedCount, skippedCount }));
  `;
  const run = () => JSON.parse(execFileSync(process.execPath, ['--input-type=module', '-e', script], { encoding: 'utf8' }));
  assert.deepEqual(run(), { exportedCount: 2, skippedCount: 0 });
  const first = fs.readFileSync(path.join(outDir, 'probe_one.glb'));
  const second = fs.readFileSync(path.join(outDir, 'probe_two.glb'));
  fs.writeFileSync(path.join(dir, 'stone_one.mjs'), 'export const color = 0x01dc8123;\n');
  assert.deepEqual(run(), { exportedCount: 1, skippedCount: 1 });
  assert.notDeepEqual(fs.readFileSync(path.join(outDir, 'probe_one.glb')), first);
  assert.deepEqual(fs.readFileSync(path.join(outDir, 'probe_two.glb')), second);
});
