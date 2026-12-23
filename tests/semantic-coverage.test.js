import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { computeDropInPackSource } from '../scripts/build/pack-delivery.mjs';
import { auditSemanticCoverage, auditSemanticHistogram } from '../scripts/engineering/lib/semantic-coverage.mjs';
import { exportBatchAssets, exportSingleAsset } from '../scripts/export/export-assets.mjs';
import { decodeCvox } from '../scripts/export/lib/voxel-pack-format.mjs';
import { loadSemanticMaterialTable, resolveSemanticMaterial } from '../scripts/export/lib/semantic-materials.mjs';

const sha = file => createHash('sha256').update(fs.readFileSync(file)).digest('hex');
const table = loadSemanticMaterialTable();

test('strict histogram maps declared aliases and forbids guessing from suffix, prefix, fallback or colour', () => {
  const report = auditSemanticHistogram([{ material: 'leather', voxelCount: 5 }, { material: 'eye_cornea', voxelCount: 2 }]);
  assert.ok(report.ok);
  assert.equal(report.tableSha256, sha(table.tablePath));
  assert.equal(report.voxelCount, 7);
  assert.equal(report.materials[0].semanticKey, 'fur');
  assert.equal(report.materials[0].matchedVia, 'alias');
  assert.equal(report.materials[1].semanticId, 30);
  for (const voxelCount of [0, -1, 0.5, Infinity, NaN, null, '2', Number.MAX_SAFE_INTEGER + 1]) {
    assert.equal(auditSemanticHistogram([{ material: 'timber', voxelCount }]).ok, false);
  }
  assert.equal(resolveSemanticMaterial('mat_fancy_iron').matchedVia, 'pack_suffix');
  for (const material of ['mat_fancy_iron', 'emissive_custom', 'unknown_solid', 'matte_voxel', 'water_surface', 'unlisted', null, 3]) {
    const failure = auditSemanticCoverage([{ material, color: 0x0000ff }, { material: 'iron' }]);
    assert.equal(failure.ok, false);
    assert.equal(failure.unknownVoxelCount, 1);
  }
});

test('strict coverage counts occupied cells, catches invalid 1-based material indices and missing evidence', () => {
  const grid = { materialKeys: ['steel', 'unused_invalid'], cells: new Uint32Array([0, 0x01000000]) };
  assert.equal(auditSemanticCoverage(grid).voxelCount, 1);
  assert.ok(auditSemanticCoverage(grid).ok);
  for (const cells of [[0], [-1], [0x100000000], [0x123456], [0x03000000]]) {
    assert.equal(auditSemanticCoverage({ ...grid, cells }).ok, false);
  }
  assert.equal(auditSemanticCoverage([]).ok, false);
  assert.equal(auditSemanticCoverage({ materialKeys: ['timber'] }).ok, false);
  assert.equal(auditSemanticCoverage({ ...grid, dimX: 1, dimY: 1, dimZ: 1 }).ok, false);
});

function fixture(t, keys, extra = '') {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'semantic-test-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const modulePath = path.join(dir, 'geometry.mjs');
  fs.writeFileSync(modulePath, `
    export function build(ctx) {
      const grid = { dimX: 2, dimY: 1, dimZ: 1, voxelSizeMeters: 0.01,
        materialKeys: ${JSON.stringify(keys)}, cells: new Uint32Array([0x01223344, 0x02223344]) };
      ${extra}
      ctx.inspectGrid(grid, 'root');
      return { stats: {}, object3D: {} };
    }
  `);
  return {
    target: { entryId: 'semantic_probe', modulePath },
    options: { strictMaterials: true, lodSteps: [1], outDir: path.join(dir, 'out') },
  };
}

test('strict neutral export binds actual GLB and CVOX, preserving two semantic IDs with identical RGB', async t => {
  const { target, options } = fixture(t, ['leather', 'skin_living']);
  const result = await exportSingleAsset(target, options);
  const meta = JSON.parse(fs.readFileSync(result.metaPath, 'utf8'));
  const decoded = decodeCvox(fs.readFileSync(result.cvoxPath));
  assert.equal(meta.glbSha256, sha(result.glbPath));
  assert.equal(meta.cvoxSha256, sha(result.cvoxPath));
  assert.equal(meta.sourceDigest, sha(target.modulePath));
  assert.equal(meta.packSourceDigest, undefined);
  assert.equal(meta.semanticCoverage.voxelCount, 2);
  assert.equal(meta.semanticCoverage.unknownVoxelCount, 0);
  assert.deepEqual(meta.semanticMaterials, meta.semanticCoverage.materials);
  assert.deepEqual(decoded.palette.map(p => p.semanticMaterialId), [table.byKey.get('fur').id, 32]);
});

test('strict batch rejects legacy cached unknown_solid and never certifies inferred or erased keys', async t => {
  const { target, options } = fixture(t, ['unknown_solid', 'mat_fancy_iron']);
  const legacy = await exportSingleAsset(target, { ...options, strictMaterials: false });
  assert.equal(legacy.meta.semanticCoverage, undefined);
  assert.equal(legacy.meta.semanticMaterials[0].semanticId, 1);
  assert.equal((await exportSingleAsset(target, { ...options, strictMaterials: false, resume: true })).skipped, true);
  await assert.rejects(exportBatchAssets({ ...options, targets: [target], resume: true }), /unknown_solid[\s\S]*mat_fancy_iron/);
  assert.equal(fs.existsSync(path.join(options.outDir, 'manifest.json')), false);
  assert.equal(JSON.parse(fs.readFileSync(legacy.metaPath)).semanticCoverage, undefined);
});

test('strict export rejects overlapping bad parts and static fluid before grid merge or stripping', async t => {
  for (const key of ['water_surface', 'water_unregistered', 'bogus']) {
    const { target, options } = fixture(t, ['stone', 'timber'],
      `ctx.inspectGrid({ ...grid, materialKeys: ['${key}', 'iron'] }, 'hidden_part');`);
    await assert.rejects(exportSingleAsset(target, options), new RegExp(`semantic_probe LOD0.*hidden_part.*${key}`));
    assert.deepEqual(fs.readdirSync(options.outDir), []);
  }
});

test('strict CLI resolves the live pack and binds its source digest and decoded CVOX histogram', t => {
  const root = fileURLToPath(new URL('../', import.meta.url));
  const entryId = 'qst_splitjaw_overturned_cart';
  const packId = 'pack_c12_quest_bespoke_props';
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'strict-material-cli-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  execFileSync(process.execPath, [
    'scripts/export/export-assets.mjs', '--id', entryId, '--pack', packId, '--strict-materials', '--out', dir,
  ], { cwd: root });
  const meta = JSON.parse(fs.readFileSync(path.join(dir, `${entryId}.meta.json`)));
  const manifest = JSON.parse(fs.readFileSync(path.join(root, 'src/content/packs/manifest.json')));
  const record = manifest.packs.find(p => p.packId === packId);
  assert.equal(meta.packSourceDigest, computeDropInPackSource(root, record).digest);
  const { cells, palette } = decodeCvox(fs.readFileSync(path.join(dir, `${entryId}.cvox`)));
  const counts = new Map();
  for (const i of cells) {
    if (!i) continue;
    const id = palette[i - 1].semanticMaterialId;
    assert.notEqual(id, table.unknownSolid.id);
    counts.set(id, (counts.get(id) ?? 0) + 1);
  }
  const expected = new Map();
  for (const { semanticId, voxelCount } of meta.semanticCoverage.materials) {
    expected.set(semanticId, (expected.get(semanticId) ?? 0) + voxelCount);
  }
  assert.deepEqual(counts, expected);
  assert.ok(meta.semanticCoverage.ok && meta.semanticCoverage.voxelCount > 0);
});
