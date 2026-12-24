import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { loadAssetCatalog } from '../scripts/engineering/lib/asset-catalog.mjs';
import { loadSemanticMaterialTable, resolveDeclaredMaterial } from '../scripts/export/lib/semantic-materials.mjs';
import { computeSha256Hex, decodeCvox } from '../scripts/export/lib/voxel-pack-format.mjs';
import { captureTerrainGeometry, sourcePackId } from '../scripts/export/terrain-stamps/capture.mjs';
import { extractTerrainStamp, requireTerrainStampSource, serializeTerrainStamp } from '../scripts/export/terrain-stamps/stamp.mjs';
import { packSources } from '../src/core/asset_runtime/PackSources.js';

const fixtureRoot = new URL('../data/worldgen/stamps/', import.meta.url);
const catalog = JSON.parse(await readFile(new URL('../data/worldgen/landforms/catalog.v1.json', import.meta.url)));
const { descriptors: [pack] } = await loadAssetCatalog(packSources().filter(({ packId }) => packId === sourcePackId));
const table = loadSemanticMaterialTable();

const milestone = 'c5_bio_rutted_cobble_verge_milestone';
const cases = [
  { id: milestone, size: [71, 70], axisXZ: [0, 1], coverage: 3850, subjects: 5246 },
  { id: 'c5_bio_mossy_flagstone_terrace_steps', size: [76, 82], axisXZ: [0, -1], coverage: 4803, subjects: 15825 },
  { id: 'c5_bio_dry_stone_lichen_field_wall', size: [146, 61], axisXZ: [1, 0], coverage: 6887, subjects: 51980 },
];

async function loadLayer(metadata) {
  const bytes = await readFile(new URL(metadata.file, fixtureRoot));
  assert.equal(computeSha256Hex(bytes), metadata.sha256);
  return decodeCvox(bytes);
}

function verifyBedSamples(stamp, bed) {
  const { geometry, grid, coverage, heightDeltaMm, referenceYM, semanticMaterialIds } = stamp;
  const dx = Math.round((grid.originXM - geometry.originM[0]) / grid.cellSizeM);
  const dz = Math.round((grid.originZM - geometry.originM[2]) / grid.cellSizeM);
  for (let z = 0; z < grid.depth; z += 1) {
    for (let x = 0; x < grid.width; x += 1) {
      const column = (z + dz) * bed.dimX + x + dx;
      let y = bed.dimY - 1;
      while (y >= 0 && !bed.cells[y * bed.dimX * bed.dimZ + column]) y -= 1;
      const sample = z * grid.width + x;
      assert.equal(coverage[sample], y >= 0 ? 1 : 0);
      const expectedHeightMm = y < 0 ? 0 : Math.round((geometry.originM[1] + (y + 1) * grid.cellSizeM - referenceYM) * 1000);
      assert.equal(heightDeltaMm[sample], expectedHeightMm);
      const material = y < 0 ? 0 : bed.palette[bed.cells[y * bed.dimX * bed.dimZ + column] - 1].semanticMaterialId;
      assert.equal(semanticMaterialIds[sample], material);
    }
  }
}

function verifyRecomposedGeometry(stamp, bed, subject) {
  const entry = pack.entries.find(({ id }) => id === stamp.sourceAssetId);
  let grid;
  const handle = entry.buildVisual({ lodLevel: 0, inspectGrid(g) { grid = g; } });
  try {
    assert.deepEqual(stamp.sockets, handle.interactionSockets);
    assert.deepEqual(stamp.atomicSpec, handle.atomicSpec);
    for (const layer of [bed, subject]) {
      assert.deepEqual([layer.dimX, layer.dimY, layer.dimZ], stamp.geometry.dimensionsVoxels);
      assert.ok(Math.abs(layer.voxelSizeMeters - grid.voxelSizeMeters) < 1e-8);
    }
    const expectedMaterialIds = grid.materialKeys.map((key) => resolveDeclaredMaterial(key === 'earth' ? 'soil' : key, table)?.id);
    let recomposed = 0;
    let replaced = 0;
    for (let i = 0; i < grid.cells.length; i += 1) {
      const fromSubject = subject.palette[subject.cells[i] - 1];
      const fromBed = bed.palette[bed.cells[i] - 1];
      const voxel = fromSubject ?? fromBed;
      const authored = grid.cells[i];
      if (fromSubject && fromBed) replaced += 1;
      if (!authored && !voxel) continue;
      recomposed += 1;
      const color = voxel ? (voxel.r << 16) | (voxel.g << 8) | voxel.b : -1;
      if (!authored || (authored & 0xffffff) !== color ||
          voxel.semanticMaterialId !== expectedMaterialIds[(authored >>> 24) - 1]) {
        assert.fail(`${stamp.sourceAssetId}: recomposed voxel ${i} differs from the active catalog`);
      }
    }
    assert.equal(recomposed, stamp.geometry.activeVoxelCount);
    assert.equal(replaced, stamp.geometry.replacedBedVoxels);
    assert.ok(replaced > 0, 'retains bed geometry replaced when authoring the subject');
  } finally {
    handle.dispose();
  }
}

for (const expected of cases) {
  test(`${expected.id} regenerates at native scale and preserves the active build`, async () => {
    const fixtureBytes = await readFile(new URL(`${expected.id}.json`, fixtureRoot), 'utf8');
    const stamp = JSON.parse(fixtureBytes);
    const regenerated = await extractTerrainStamp(expected.id);
    assert.equal(serializeTerrainStamp(regenerated.stamp) === fixtureBytes, true, 'rebuild matches committed JSON byte for byte');
    assert.equal(stamp.sourceAssetId, expected.id);
    assert.equal(stamp.scaleSemantic, 'world_scale');
    assert.equal(stamp.previewOnlyMesh, false);
    assert.equal(stamp.grid.cellSizeM, 0.05);
    assert.deepEqual([stamp.grid.width, stamp.grid.depth], expected.size);
    assert.deepEqual(stamp.axisXZ, expected.axisXZ);
    assert.equal(stamp.coverage.reduce((sum, value) => sum + value, 0), expected.coverage);
    assert.equal(stamp.geometry.subject.voxelCount, expected.subjects);
    const [bed, subject] = await Promise.all([loadLayer(stamp.geometry.bed), loadLayer(stamp.geometry.subject)]);
    verifyBedSamples(stamp, bed);
    verifyRecomposedGeometry(stamp, bed, subject);
  });
}

test('the milestone keeps two curved road ruts, the raised verge and the complete tablet socket', async () => {
  const stamp = JSON.parse(await readFile(new URL(`${milestone}.json`, fixtureRoot)));
  const { geometry, grid } = stamp;
  const at = (x, z) => Math.floor((z - grid.originZM) / grid.cellSizeM) * grid.width
    + Math.floor((x - grid.originXM) / grid.cellSizeM);

  for (const [z, left, crown, right] of [[-0.4, -0.76, -0.56, -0.26], [0, -0.86, -0.56, -0.36], [0.4, -0.96, -0.66, -0.46]]) {
    const [rutLeft, highLane, rutRight] = [left, crown, right].map((x) => stamp.heightDeltaMm[at(x, z)]);
    assert.ok(highLane - rutLeft >= 50 && highLane - rutRight >= 50);
  }
  assert.equal(stamp.semanticMaterialIds[at(-0.96, 0)], table.byKey.get('stone').id);
  assert.equal(stamp.semanticMaterialIds[at(0.64, 0)], table.byKey.get('foliage').id);
  assert.equal(stamp.semanticMaterialIds[at(-0.36, 0)], table.byKey.get('soil').id);
  assert.ok(geometry.bed.boundsM.max[1] <= 0.5);
  assert.equal(geometry.subject.boundsM.max[1], 2.45);
  const tablet = stamp.sockets.find(({ id }) => id === 'sock_milestone_tablet');
  assert.equal(tablet.kind, 'text');
  assert.deepEqual(tablet.contactLocal.position, { x: 0.6, y: 1.2, z: 0 });
  assert.equal(stamp.atomicSpec.ports[0].socket, tablet.id);
});

test('prototype, unknown, non-stamp and unprofiled sources fail closed', async () => {
  const prototype = catalog.entries.find((row) => row.scaleSemantic === 'landform_prototype');
  const nonStamp = catalog.entries.find((row) => row.scaleSemantic === 'world_scale' && row.integration.mode !== 'terrain_stamp');
  for (const row of [prototype, nonStamp]) await assert.rejects(extractTerrainStamp(row.assetId), /rejected stamp source/);
  await assert.rejects(extractTerrainStamp('unknown_landform'), /Unknown terrain stamp asset/);
  const approved = requireTerrainStampSource(catalog, milestone);
  assert.throws(() => requireTerrainStampSource({ ...catalog, entries: [approved, approved] }, milestone), /Duplicate terrain stamp asset/);
  assert.throws(() => requireTerrainStampSource({ ...catalog, entries: [{ ...approved, previewOnlyMesh: true }] }, milestone), /rejected stamp source/);
  await assert.rejects(captureTerrainGeometry('c5_bio_roadside_moss_cairn_wayshrine'), /No surveyed terrain stamp source/);
});
