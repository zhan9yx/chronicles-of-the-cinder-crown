import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { VoxelCraftGrid } from '../src/core/VoxelCraftKernel.js';
import {
  EXPORT_SIDECAR_REVISION,
  classifyBaseApron,
  exportSingleAsset,
  isBaseApronCategory,
  stripOrganicApronFromGrid,
} from '../scripts/export/export-assets.mjs';
import { bakeCatalogBundle } from '../scripts/export/bake-catalog.mjs';
import { decodeCvox } from '../scripts/export/lib/voxel-pack-format.mjs';

const REPO_ROOT = fileURLToPath(new URL('../', import.meta.url));
const EXPORT_CLI = path.join(REPO_ROOT, 'scripts', 'export', 'export-assets.mjs');
const BAKER_CLI = path.join(REPO_ROOT, 'scripts', 'export', 'bake-catalog.mjs');

function countSolidByMaterial(grid) {
  const counts = Object.create(null);
  const cells = grid.cells || grid.packedCells;
  const keys = grid.materialKeys || [];
  for (let i = 0; i < cells.length; i += 1) {
    const v = cells[i];
    if (v === 0) continue;
    const matId = (v >>> 24) & 0xff;
    const key = matId >= 1 && matId <= keys.length ? keys[matId - 1] : 'unknown';
    counts[key] = (counts[key] || 0) + 1;
  }
  return counts;
}

test('synthetic building grid: classifyBaseApron and stripOrganicApronFromGrid remove unroofed exterior lawn while protecting walls, interior floor, stone threshold, and porch steps', () => {
  // 120 x 40 x 120 grid at 0.05m -> 6.0m x 2.0m x 6.0m synthetic building with > 20 m^2 exterior apron
  const g = new VoxelCraftGrid(120, 40, 120, {
    voxelSizeMeters: 0.05,
    materialKeys: ['foliage', 'soil', 'stone', 'ashlar', 'plaster', 'timber'],
  });

  // 1. Flat exterior organic lawn apron (y = 0..3 -> 0.20m thick) across entire 6m x 6m base
  g.box(0, 0, 0, 119, 3, 119, 0x4f7634, 'foliage');

  // 2. Architectural stone porch threshold + two porch steps outside +Z doorway (x = 52..67, z = 85..100)
  g.box(52, 0, 85, 67, 3, 94, 0x9b9284, 'ashlar');
  g.box(54, 0, 95, 65, 1, 100, 0x867e72, 'stone');

  // 3. Enclosed house walls (x = 34..85, z = 34..84, y = 0..28) with front doorway + lintel above y = 18
  g.box(34, 0, 34, 85, 28, 36, 0xd8cdb8, 'plaster'); // north wall
  g.box(34, 0, 34, 36, 28, 84, 0xd8cdb8, 'plaster'); // west wall
  g.box(83, 0, 34, 85, 28, 84, 0xd8cdb8, 'plaster'); // east wall
  g.box(34, 0, 82, 53, 28, 84, 0xd8cdb8, 'plaster'); // south wall left of doorway
  g.box(66, 0, 82, 85, 28, 84, 0xd8cdb8, 'plaster'); // south wall right of doorway
  g.box(54, 18, 82, 65, 28, 84, 0x6b472a, 'timber'); // doorway lintel (seals 2D BFS from entering interior!)

  // 4. Interior dirt/soil floor inside walls (even with NO roof!) — MUST NEVER BE STRIPPED!
  g.box(37, 0, 37, 82, 3, 81, 0x6a4e35, 'soil');

  // 5. Exterior standalone fence post (x = 12..13, z = 12..13, y = 4..16) resting on lawn
  g.box(12, 4, 12, 13, 16, 13, 0x5c3c24, 'timber');

  const preCounts = countSolidByMaterial(g);
  const preMeta = classifyBaseApron(g, undefined, { bounds: { min: { x: -3, y: 0, z: -3 }, max: { x: 3, y: 2, z: 3 } } });

  assert.equal(preMeta.hasExteriorApron, true);
  assert.equal(preMeta.dominantApronMaterial, 'grass_foliage');
  assert.equal(preMeta.apronClass, 'organic_lawn');
  assert.ok(preMeta.apronAreaM2 > 20.0, `expected > 20 m^2 exterior apron, got ${preMeta.apronAreaM2}`);
  assert.ok(preMeta.apronOrganicAreaM2 > 20.0, `expected > 20 m^2 organic apron, got ${preMeta.apronOrganicAreaM2}`);
  assert.equal(preMeta.apronThicknessM, 0.2);
  assert.equal(preMeta.minY, 0);
  assert.ok(preMeta.suggestedSinkM > 0 && preMeta.suggestedSinkM <= 0.36);
  assert.ok(preMeta.strippableOrganicVoxels > 10000);

  const stripRes = stripOrganicApronFromGrid(g, undefined, { bounds: { min: { x: -3, y: 0, z: -3 }, max: { x: 3, y: 2, z: 3 } } });
  const postCounts = countSolidByMaterial(g);

  assert.ok(stripRes.strippedVoxels > 10000, `expected > 10000 stripped lawn voxels, got ${stripRes.strippedVoxels}`);
  assert.equal(stripRes.postStripMeta.organicApronStripped, true);
  assert.equal(stripRes.postStripMeta.strippedOrganicApronVoxels, stripRes.strippedVoxels);
  assert.ok(stripRes.postStripMeta.apronOrganicAreaM2 < preMeta.apronOrganicAreaM2 * 0.25, 'organic apron area must drop sharply after stripping');

  // Zero architectural or interior voxels may be lost!
  assert.equal(postCounts.soil, preCounts.soil, 'interior soil floor must NOT lose a single voxel');
  assert.equal(postCounts.plaster, preCounts.plaster, 'architectural plaster walls must NOT lose a single voxel');
  assert.equal(postCounts.timber, preCounts.timber, 'lintel and fence post timber must NOT lose a single voxel');
  assert.equal(postCounts.ashlar, preCounts.ashlar, 'stone porch threshold (ashlar) must NOT lose a single voxel');
  assert.equal(postCounts.stone, preCounts.stone, 'stone porch steps must NOT lose a single voxel');

  // Verify the 2-voxel safety collar directly under the fence post at (12, 0..3, 12) stayed solid!
  assert.notEqual(g.get(12, 0, 12), 0, 'lawn collar directly beneath exterior fence post must stay intact');
  // Verify open exterior lawn far from walls/posts (e.g. x = 2, z = 2) was cleanly stripped!
  assert.equal(g.get(2, 0, 2), 0, 'flat unroofed exterior lawn far from walls must be stripped');
});

test('real Cloud Wave 2-18 buildings emit organic baseApronMeta and --strip-organic-apron cleanly trims lawns/snow while keeping stone pads & walls intact', async (t) => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'bld1-cloud-export-'));
  t.after(() => fs.rmSync(tmpDir, { recursive: true, force: true }));

  const cloudCases = [
    {
      entryId: 'art_meadow_potters_kiln_cottage',
      packId: 'pack_rural_artisan_cottages_and_mills',
      expectedDominant: 'grass_foliage',
      expectedClass: 'organic_lawn',
    },
    {
      entryId: 'inn_alpine_frostpine_hotcider_lodge',
      packId: 'pack_regional_taverns_and_inns',
      expectedDominant: 'snow_ice',
      expectedClass: 'organic_snow',
    },
  ];

  for (const tc of cloudCases) {
    const rawOut = path.join(tmpDir, 'raw');
    const stripOut = path.join(tmpDir, 'stripped');

    const raw = await exportSingleAsset(
      { entryId: tc.entryId, packId: tc.packId },
      { outDir: rawOut, lodSteps: [1], quiet: true }
    );
    const metaRaw = raw.meta;
    assert.equal(metaRaw.sidecarRevision, EXPORT_SIDECAR_REVISION);
    assert.ok(metaRaw.baseApronMeta, `${tc.entryId} must emit baseApronMeta`);
    assert.equal(metaRaw.baseApronMeta.hasExteriorApron, true);
    assert.equal(metaRaw.baseApronMeta.dominantApronMaterial, tc.expectedDominant);
    assert.equal(metaRaw.baseApronMeta.apronClass, tc.expectedClass);
    assert.ok(metaRaw.baseApronMeta.apronOrganicAreaM2 >= 6.0, `${tc.entryId} expected >= 6 m^2 organic apron`);
    assert.equal(metaRaw.baseApronMeta.minY, 0);
    assert.ok(metaRaw.baseApronMeta.suggestedSinkM > 0);
    assert.equal(metaRaw.baseApronMeta.strippedOrganicApronVoxels, 0, 'default export must NOT strip voxels');
    assert.equal(metaRaw.baseApronMeta.organicApronStripped, false);

    const stripped = await exportSingleAsset(
      { entryId: tc.entryId, packId: tc.packId },
      { outDir: stripOut, lodSteps: [1], stripOrganicApron: true, quiet: true }
    );
    const metaStrip = stripped.meta;
    assert.equal(metaStrip.stripOrganicApron, true);
    assert.equal(metaStrip.baseApronMeta.organicApronStripped, true);
    assert.ok(metaStrip.baseApronMeta.strippedOrganicApronVoxels > 2000, `${tc.entryId} must strip > 2000 organic apron voxels`);
    assert.ok(
      metaStrip.baseApronMeta.apronOrganicAreaM2 < metaRaw.baseApronMeta.apronOrganicAreaM2 * 0.35,
      `${tc.entryId} post-strip organic area (${metaStrip.baseApronMeta.apronOrganicAreaM2}) must drop sharply from ${metaRaw.baseApronMeta.apronOrganicAreaM2}`
    );
    assert.equal(metaStrip.baseApronMeta.dominantApronMaterial, 'stone_masonry', `${tc.entryId} stripped apron should expose clean stone masonry`);
    assert.equal(
      metaStrip.stats.solidVoxels,
      metaRaw.stats.solidVoxels - metaStrip.baseApronMeta.strippedOrganicApronVoxels,
      `${tc.entryId} solid voxel delta must match strippedOrganicApronVoxels exactly`
    );

    // Verify encoded .cvox matches the stripped grid cleanly
    const rawCvox = decodeCvox(fs.readFileSync(raw.cvoxPath));
    const stripCvox = decodeCvox(fs.readFileSync(stripped.cvoxPath));
    let rawOccupied = 0;
    for (let i = 0; i < rawCvox.cells.length; i += 1) if (rawCvox.cells[i] !== 0) rawOccupied += 1;
    let stripOccupied = 0;
    for (let i = 0; i < stripCvox.cells.length; i += 1) if (stripCvox.cells[i] !== 0) stripOccupied += 1;
    assert.equal(
      rawOccupied - stripOccupied,
      metaStrip.baseApronMeta.strippedOrganicApronVoxels,
      `${tc.entryId} stripped .cvox occupied voxel delta must match strippedOrganicApronVoxels`
    );
  }
});

test('real Legacy plinth buildings report clean stone/below-grade baseApronMeta with zero organic stripping', async (t) => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'bld1-legacy-export-'));
  t.after(() => fs.rmSync(tmpDir, { recursive: true, force: true }));

  const cottage = await exportSingleAsset(
    { entryId: 'c7_town_housing_cottage_t1', packId: 'pack_c7_territory_town_building_kits' },
    { outDir: path.join(tmpDir, 'cottage'), lodSteps: [1], stripOrganicApron: true, quiet: true }
  );
  assert.ok(cottage.meta.baseApronMeta, 'Legacy cottage must emit baseApronMeta');
  assert.equal(cottage.meta.baseApronMeta.minY, -0.875, 'Legacy cottage below-grade skirt minY must be -0.875m');
  assert.equal(cottage.meta.baseApronMeta.suggestedSinkM, 0, 'Building with minY <= -0.25m needs 0 additional sink');
  assert.equal(cottage.meta.baseApronMeta.dominantApronMaterial, 'stone_masonry');
  assert.equal(cottage.meta.baseApronMeta.strippedOrganicApronVoxels, 0, 'Clean Legacy plinth must have 0 stripped voxels');

  const innYard = await exportSingleAsset(
    { entryId: 'c1_prem_royal_road_coaching_inn_yard', packId: 'pack_c1_premises_leasable_blueprints' },
    { outDir: path.join(tmpDir, 'inn'), lodSteps: [1], stripOrganicApron: true, quiet: true }
  );
  assert.ok(innYard.meta.baseApronMeta, 'Legacy stone yard inn must emit baseApronMeta');
  assert.equal(innYard.meta.baseApronMeta.apronOrganicAreaM2, 0);
  assert.equal(innYard.meta.baseApronMeta.dominantApronMaterial, 'stone_masonry');
  assert.equal(innYard.meta.baseApronMeta.strippedOrganicApronVoxels, 0, 'Stone courtyard apron must never be stripped');
});

test('export-assets.mjs CLI --strip-organic-apron and bake-catalog.mjs propagate baseApronMeta and keep non-building categories untouched', async (t) => {
  assert.equal(isBaseApronCategory('building'), true);
  assert.equal(isBaseApronCategory('complex'), true);
  assert.equal(isBaseApronCategory('biome_wonder'), true);
  assert.equal(isBaseApronCategory('fauna'), false);
  assert.equal(isBaseApronCategory('garment'), false);

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'bld1-cli-'));
  t.after(() => fs.rmSync(tmpDir, { recursive: true, force: true }));

  // 1. CLI --strip-organic-apron on export-assets.mjs
  const cliOut = path.join(tmpDir, 'cli_out');
  execFileSync(
    process.execPath,
    [
      EXPORT_CLI,
      '--id',
      'art_meadow_potters_kiln_cottage',
      '--pack',
      'pack_rural_artisan_cottages_and_mills',
      '--strip-organic-apron',
      '--out',
      cliOut,
    ],
    { cwd: REPO_ROOT, encoding: 'utf8', maxBuffer: 16 * 1024 * 1024 }
  );
  const cliMeta = JSON.parse(
    fs.readFileSync(path.join(cliOut, 'art_meadow_potters_kiln_cottage.meta.json'), 'utf8')
  );
  assert.equal(cliMeta.stripOrganicApron, true);
  assert.equal(cliMeta.baseApronMeta?.organicApronStripped, true);
  assert.ok(cliMeta.baseApronMeta?.strippedOrganicApronVoxels > 2000);

  // 2. bake-catalog.mjs propagates baseApronMeta into catalog_manifest.json and supports --strip-organic-apron
  const bakeOut = path.join(tmpDir, 'bake_out');
  const dryStdout = execFileSync(
    process.execPath,
    [
      BAKER_CLI,
      '--ids',
      'c7_town_housing_cottage_t1',
      '--strip-organic-apron',
      '--dry-run',
      '--out',
      bakeOut,
    ],
    { cwd: REPO_ROOT, encoding: 'utf8', maxBuffer: 16 * 1024 * 1024 }
  );
  const dryPlan = JSON.parse(dryStdout);
  assert.equal(dryPlan.ok, true);
  assert.equal(dryPlan.selectedCount, 1);

  const bakeRes = await bakeCatalogBundle({
    ids: ['c7_town_housing_cottage_t1'],
    outDir: bakeOut,
    stripOrganicApron: false,
    quiet: true,
    spawnChunks: false,
  });
  assert.equal(bakeRes.ok, true);
  const manifest = JSON.parse(fs.readFileSync(path.join(bakeOut, 'catalog_manifest.json'), 'utf8'));
  const entry = manifest.entries.c7_town_housing_cottage_t1;
  assert.ok(entry?.baseApronMeta, 'catalog_manifest.json entry must propagate baseApronMeta');
  assert.equal(entry.baseApronMeta.minY, -0.875);
  assert.equal(entry.baseApronMeta.suggestedSinkM, 0);
});
