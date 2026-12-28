import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { VoxelCraftGrid } from '../src/core/VoxelCraftKernel.js';
import {
  loadSemanticMaterialTable,
  resolveDeclaredMaterial,
  resolveSemanticMaterial,
} from '../scripts/export/lib/semantic-materials.mjs';
import { auditSemanticCoverage, auditSemanticHistogram } from '../scripts/engineering/lib/semantic-coverage.mjs';
import { exportSingleAsset } from '../scripts/export/export-assets.mjs';
import { decodeCvox } from '../scripts/export/lib/voxel-pack-format.mjs';
import { extractPureBakedCorneaClusters } from '../scripts/engineering/lib/qa-parity-gates.mjs';

test('semantic_material_table registers eye_luminous as ID 33 with zero conflict against emissive_rune (18), snow (26), and eye_cornea (30)', () => {
  const table = loadSemanticMaterialTable();
  const lum = table.byKey.get('eye_luminous');
  const cornea = table.byKey.get('eye_cornea');
  const eyelid = table.byKey.get('eyelid_skin');
  const skin = table.byKey.get('skin_living');
  const rune = table.byKey.get('emissive_rune');
  const snow = table.byKey.get('snow');

  assert.ok(lum, 'eye_luminous must exist in semantic_material_table.json');
  assert.equal(lum.id, 33);
  assert.equal(table.byId.get(33)?.key, 'eye_luminous');
  assert.equal(cornea?.id, 30);
  assert.equal(eyelid?.id, 31);
  assert.equal(skin?.id, 32);
  assert.equal(rune?.id, 18);
  assert.equal(snow?.id, 26);

  const exact = resolveSemanticMaterial('eye_luminous');
  assert.equal(exact.id, 33);
  assert.equal(exact.key, 'eye_luminous');
  assert.equal(exact.unknown, false);
  assert.equal(exact.matchedVia, 'exact');

  const declared = resolveDeclaredMaterial('eye_luminous');
  assert.equal(declared?.id, 33);
  assert.equal(declared?.matchedVia, 'exact');

  for (const alias of ['luminous_eye', 'glowing_eye', 'arcane_eye', 'eye_visor', 'eye_glow']) {
    const resolved = resolveSemanticMaterial(alias);
    assert.equal(resolved.id, 33, `alias "${alias}" must resolve to eye_luminous (33), not emissive_rune`);
    assert.equal(resolved.key, 'eye_luminous');
    assert.equal(resolved.matchedVia, 'alias');
  }
});

test('VoxelCraftGrid and strict coverage preserve eye_luminous (33) alongside emissive_rune (18) and eye_cornea (30)', () => {
  const grid = new VoxelCraftGrid(8, 8, 8, {
    voxelSizeMeters: 0.02,
    materialKeys: ['iron', 'emissive_rune', 'eye_cornea', 'eye_luminous'],
  });
  grid.box(1, 1, 1, 2, 2, 2, 0x334455, 'iron');
  grid.set(3, 3, 3, 0xff9922, 'emissive_rune');
  grid.set(4, 4, 4, 0x44ccff, 'eye_cornea');
  grid.set(5, 5, 5, 0xff9922, 'eye_luminous');

  const cov = auditSemanticCoverage(grid);
  assert.equal(cov.ok, true);
  assert.equal(cov.unknownVoxelCount, 0);
  const byKey = new Map(cov.materials.map((m) => [m.semanticKey, m]));
  assert.equal(byKey.get('emissive_rune')?.semanticId, 18);
  assert.equal(byKey.get('eye_cornea')?.semanticId, 30);
  assert.equal(byKey.get('eye_luminous')?.semanticId, 33);

  const hist = auditSemanticHistogram([
    { material: 'eye_luminous', voxelCount: 16 },
    { material: 'emissive_rune', voxelCount: 40 },
    { material: 'eye_cornea', voxelCount: 12 },
  ]);
  assert.equal(hist.ok, true);
  assert.equal(hist.materials.find((m) => m.semanticKey === 'eye_luminous')?.semanticId, 33);

  const meshed = grid.meshWithBakedAO({ centerX: true, centerZ: true });
  const clusters = extractPureBakedCorneaClusters({
    object3D: { name: 'head', buffers: meshed.buffers, children: [] },
  }, 0.02);
  assert.ok(clusters.some((c) => c.channel === 'eye_luminous'), 'qa-parity must detect baked eye_luminous clusters');
  assert.ok(clusters.some((c) => c.channel === 'eye_cornea'), 'qa-parity must detect baked eye_cornea clusters');
});

test('strict neutral export preserves distinct semantic IDs 18, 30, and 33 even with identical RGB and sets emissive CVOX flag on 33', async (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'eye-luminous-export-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const modulePath = path.join(dir, 'dual_eye_probe.mjs');
  fs.writeFileSync(modulePath, `
    export function build(ctx) {
      const grid = {
        dimX: 3, dimY: 1, dimZ: 1, voxelSizeMeters: 0.02,
        materialKeys: ['emissive_rune', 'eye_cornea', 'eye_luminous'],
        cells: new Uint32Array([0x01ffaa22, 0x02ffaa22, 0x03ffaa22]),
      };
      ctx.inspectGrid(grid, 'head');
      return { stats: {}, object3D: {} };
    }
  `);

  const result = await exportSingleAsset(
    { entryId: 'dual_eye_probe', modulePath },
    { strictMaterials: true, lodSteps: [1], outDir: path.join(dir, 'out') }
  );
  const meta = JSON.parse(fs.readFileSync(result.metaPath, 'utf8'));
  const decoded = decodeCvox(fs.readFileSync(result.cvoxPath));

  assert.equal(meta.semanticCoverage.ok, true);
  assert.equal(meta.semanticCoverage.unknownVoxelCount, 0);
  const ids = decoded.palette.map((p) => p.semanticMaterialId);
  assert.deepEqual(ids, [18, 30, 33]);
  const lumEntry = decoded.palette.find((p) => p.semanticMaterialId === 33);
  const runeEntry = decoded.palette.find((p) => p.semanticMaterialId === 18);
  const corneaEntry = decoded.palette.find((p) => p.semanticMaterialId === 30);
  assert.equal(lumEntry.flags & 1, 1, 'eye_luminous must carry emissive flag bit 1 in CVOX');
  assert.equal(runeEntry.flags & 1, 1, 'emissive_rune must carry emissive flag bit 1 in CVOX');
  assert.equal(corneaEntry.flags & 1, 0, 'eye_cornea must not force emissive flag bit 1 in CVOX');
});
