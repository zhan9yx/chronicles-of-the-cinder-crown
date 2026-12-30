/**
 * @file tests/packs/buildings_rural/buildings_rural.test.js
 * Round C5 + Wave R4-09 V2 Sculptural Rework Verification Suite for
 * `pack_c1_buildings_rural_massing` (20 V2 Baked-AO MagicaVoxel-relief composite rural buildings).
 *
 * Run with:
 *   node --test tests/packs/buildings_rural/buildings_rural.test.js
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import defaultPack, { pack } from '../../../src/content/packs/buildings_rural/index.js';
import { validateAssetPackDescriptor } from '../../../src/contracts/validators.js';
import { registerIntoWorldContentRegistry } from '../../../src/content/packs/PackLoader.js';
import { ResourceScope } from '../../../src/core/ResourceScope.js';
import {
  ARCHITECTURAL_CONDITION_GRADE_ORDER,
  ARCHITECTURAL_MASSING_TOPOLOGY_LIST,
  ArchitecturalMassingAndDecayBase,
  WorldContentRegistry,
} from '../../../src/registry/PolymorphicBaseClasses.js';
import { auditPackJsSource } from '../../../scripts/engineering/validate-asset-packs.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');
const PACK_DIR = path.join(REPO_ROOT, 'src/content/packs/buildings_rural');

const EXPECTED_LEGACY_12_IDS = [
  'c1_rural_shanty_thatch_lean_to_hovel',
  'c1_rural_ruined_watchpost_charred_cottage',
  'c1_rural_windmill_granary_l_farmstead',
  'c1_rural_creek_sawmill_lean_to_workshop',
  'c1_rural_crossroad_jettied_waystation_inn',
  'c1_rural_orchard_cider_courtyard_homestead',
  'c1_rural_copperanvil_kiln_t_stonehouse',
  'c1_rural_emeraldbough_apiary_curved_lodge',
  'c1_rural_ironthorn_larch_snowroof_cabin',
  'c1_rural_steppe_birch_felt_relay_corral',
  'c1_rural_greyharbor_saltpan_fisher_cot',
  'c1_rural_mistfen_reed_herb_drying_yard',
];

const EXPECTED_NEW_C5_8_IDS = [
  'c5_rur_waterwheel_grain_mill',
  'c5_rur_stilted_timber_granary',
  'c5_rur_carpenter_sawhorse_joinery',
  'c5_rur_beekeeper_lavender_apiary_cottage',
  'c5_rur_lakeside_angler_net_boathouse',
  'c5_rur_forester_antler_trophy_cabin',
  'c5_rur_orchard_cider_press_barn',
  'c5_rur_hillside_shepherd_stonecroft',
];

const EXPECTED_ALL_20_IDS = [...EXPECTED_LEGACY_12_IDS, ...EXPECTED_NEW_C5_8_IDS];

const FOUR_AGE_STATES = ['brand_new', 'daily_weathered', 'ivy_dappled', 'half_decayed'];

function aabbOverlaps(a, b) {
  return (
    a.min.x < b.max.x &&
    a.max.x > b.min.x &&
    a.min.y < b.max.y &&
    a.max.y > b.min.y &&
    a.min.z < b.max.z &&
    a.max.z > b.min.z
  );
}

/**
 * Independently inspects raw greedy-meshed vertex/normal/color/index buffers to verify:
 * 1. Distinct depth planes along +Z, -Z, +X, -X vertical normals above y = 0;
 * 2. Distinct RGB architectural material + Baked-AO colors;
 * 3. Zero vertical quads exceeding 1.5m x 1.5m;
 * 4. 100% outward right-handed triangle winding;
 * 5. Mesh vertex AABB envelope.
 */
function inspectRawMeshBuffers(meshData) {
  const planesPosZ = new Set();
  const planesNegZ = new Set();
  const planesPosX = new Set();
  const planesNegX = new Set();
  const rgbKeys = new Set();

  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  let minZ = Infinity;
  let maxZ = -Infinity;
  let oversizedWallQuads = 0;
  let inwardTriangles = 0;

  for (const sub of meshData.subMeshes) {
    const pos = sub.positions;
    const nrm = sub.normals;
    const col = sub.colors;
    const idxArr = sub.indices;
    const vCount = sub.vertexCount;

    for (let v = 0; v < vCount; v += 4) {
      const i0 = v * 3;
      const nx = nrm[i0];
      const ny = nrm[i0 + 1];
      const nz = nrm[i0 + 2];

      const r = Math.round(col[i0] * 255);
      const g = Math.round(col[i0 + 1] * 255);
      const b = Math.round(col[i0 + 2] * 255);
      rgbKeys.add((r << 16) | (g << 8) | b);

      let qMinX = Infinity;
      let qMaxX = -Infinity;
      let qMinY = Infinity;
      let qMaxY = -Infinity;
      let qMinZ = Infinity;
      let qMaxZ = -Infinity;

      for (let k = 0; k < 4; k += 1) {
        const idx = (v + k) * 3;
        const px = pos[idx];
        const py = pos[idx + 1];
        const pz = pos[idx + 2];
        if (px < minX) minX = px;
        if (px > maxX) maxX = px;
        if (py < minY) minY = py;
        if (py > maxY) maxY = py;
        if (pz < minZ) minZ = pz;
        if (pz > maxZ) maxZ = pz;
        if (px < qMinX) qMinX = px;
        if (px > qMaxX) qMaxX = px;
        if (py < qMinY) qMinY = py;
        if (py > qMaxY) qMaxY = py;
        if (pz < qMinZ) qMinZ = pz;
        if (pz > qMaxZ) qMaxZ = pz;
      }

      if (Math.abs(ny) < 0.1 && qMaxY > 0.05) {
        const spanH = qMaxY - qMinY;
        const spanU = Math.abs(nz) > 0.5 ? (qMaxX - qMinX) : (qMaxZ - qMinZ);
        if (spanU > 1.505 && spanH > 1.505) {
          oversizedWallQuads += 1;
        }
        if (nz > 0.5) planesPosZ.add(Math.round(qMaxZ * 100));
        else if (nz < -0.5) planesNegZ.add(Math.round(qMinZ * 100));
        else if (nx > 0.5) planesPosX.add(Math.round(qMaxX * 100));
        else if (nx < -0.5) planesNegX.add(Math.round(qMinX * 100));
      }
    }

    for (let t = 0; t < idxArr.length; t += 3) {
      const a = idxArr[t] * 3;
      const b = idxArr[t + 1] * 3;
      const c = idxArr[t + 2] * 3;
      const ux = pos[b] - pos[a];
      const uy = pos[b + 1] - pos[a + 1];
      const uz = pos[b + 2] - pos[a + 2];
      const vx = pos[c] - pos[a];
      const vy = pos[c + 1] - pos[a + 1];
      const vz = pos[c + 2] - pos[a + 2];
      const dot =
        (uy * vz - uz * vy) * nrm[a] +
        (uz * vx - ux * vz) * nrm[a + 1] +
        (ux * vy - uy * vx) * nrm[a + 2];
      if (dot <= 0) inwardTriangles += 1;
    }
  }

  return {
    distinctColors: rgbKeys.size,
    oversizedWallQuads,
    inwardTriangles,
    depthPlanes: {
      posZ: planesPosZ.size,
      negZ: planesNegZ.size,
      posX: planesPosX.size,
      negX: planesNegX.size,
      minCardinal: Math.min(planesPosZ.size, planesNegZ.size, planesPosX.size, planesNegX.size),
    },
    meshBounds: { minX, maxX, minY, maxY, minZ, maxZ },
  };
}

test('pack_c1_buildings_rural_massing validates all 20 entries (12 preserved c1_rural_* + 8 new c5_rur_*)', () => {
  assert.equal(pack, defaultPack);
  assert.equal(pack.contractVersion, 1);
  assert.equal(pack.packId, 'pack_c1_buildings_rural_massing');
  assert.equal(pack.packVersion, '1.0.0');
  assert.equal(pack.craftTier, 'v2_sculpted');
  assert.equal(pack.domain, 'buildings_rural');
  assert.equal(pack.lazyLoadable, true);
  assert.deepEqual(pack.baseClassesUsed, ['ArchitecturalMassingAndDecayBase']);
  assert.equal(Array.isArray(pack.polityIds) && pack.polityIds.length, 9);
  assert.equal(pack.entries.length, 20);

  const validation = validateAssetPackDescriptor(pack);
  assert.equal(
    validation.ok,
    true,
    `Expected 0 contract validation errors, got: ${JSON.stringify(validation.errors, null, 2)}`
  );

  assert.deepEqual(pack.entries.map((e) => e.id), EXPECTED_ALL_20_IDS);

  for (let i = 0; i < pack.entries.length; i += 1) {
    const entry = pack.entries[i];
    if (i < 12) {
      assert.ok(entry.id.startsWith('c1_rural_'));
      assert.ok(entry.iconRecipe.recipeId.startsWith('icon_c1_rural_'));
    } else {
      assert.ok(entry.id.startsWith('c5_rur_'));
      assert.ok(entry.iconRecipe.recipeId.startsWith('icon_c5_rur_'));
    }
    assert.equal(entry.iconRecipe.recipeId, `icon_${entry.id}`);
    const isGroundedMastercraft = entry.craftTier === 'v3_mastercraft' && entry.bounds.min.y === 0;
    const isSkirtedMastercraft = entry.craftTier === 'v3_mastercraft' && entry.bounds.min.y === -1;
    assert.equal(
      entry.allowSubmergedBelowZero,
      entry.bounds.min.y < -0.001,
      `${entry.id} allowSubmergedBelowZero (${entry.allowSubmergedBelowZero}) must match bounds.min.y (${entry.bounds.min.y}) < 0`
    );
    assert.ok(
      entry.craftTier === 'v3_mastercraft'
        ? isGroundedMastercraft || isSkirtedMastercraft || entry.bounds.min.y === -0.25
        : entry.bounds.min.y <= -2.2,
      `${entry.id} bounds.min.y (${entry.bounds.min.y}) must match grounded (0), LA28/LA29 skirt (-1), or legacy (-0.25 / <= -2.2)`
    );
    assert.ok(entry.budget.voxelSizeMeters <= 0.125, `${entry.id} voxelSizeMeters (${entry.budget.voxelSizeMeters}) must be <= 0.125`);
    assert.deepEqual(entry.pivot, { x: 0, y: 0, z: 0 });
    assert.equal(entry.pivotOrigin, 'feet_bottom_center');
  }
});

test('auditPackJsSource scans all JS files under src/content/packs/buildings_rural with 0 violations', () => {
  const jsFiles = fs
    .readdirSync(PACK_DIR)
    .filter((f) => f.endsWith('.js') || f.endsWith('.mjs'))
    .sort();

  assert.ok(jsFiles.includes('index.js'));

  for (const file of jsFiles) {
    const absPath = path.join(PACK_DIR, file);
    const relFromPacks = `buildings_rural/${file}`;
    const repoRelPath = `src/content/packs/buildings_rural/${file}`;
    const source = fs.readFileSync(absPath, 'utf8');
    const violations = auditPackJsSource(source, relFromPacks, {
      repoRoot: REPO_ROOT,
      repoRelPath,
    });
    assert.deepEqual(
      violations,
      [],
      `Expected 0 hygiene/isolation violations in ${repoRelPath}, got: ${JSON.stringify(violations)}`
    );
  }
});

test('registerIntoWorldContentRegistry registers all 20 composite non-matchbox rural buildings', () => {
  const registry = new WorldContentRegistry();
  const result = registerIntoWorldContentRegistry(pack, registry);

  assert.equal(result.packId, 'pack_c1_buildings_rural_massing');
  assert.equal(result.domain, 'buildings_rural');
  assert.equal(result.registeredCount, 20);
  assert.equal(registry.architecturalMassingArchetypes.size, 20);

  const seenTopologies = new Set();
  const seenGrades = new Set();

  for (const entry of pack.entries) {
    const inst = registry.architecturalMassingArchetypes.get(entry.id);
    assert.ok(inst instanceof ArchitecturalMassingAndDecayBase);
    seenTopologies.add(inst.massingTopology);
    seenGrades.add(inst.defaultConditionGrade);

    const massing = inst.computeMassingSubVolumes(17);
    assert.equal(massing.isMatchboxSingleBox, false);
    assert.ok(massing.subVolumeCount >= 2, `${entry.id} must have >= 2 sub-volumes`);
  }

  for (const topo of ARCHITECTURAL_MASSING_TOPOLOGY_LIST) {
    assert.ok(seenTopologies.has(topo), `Missing topology ${topo}`);
  }
  for (const grade of ARCHITECTURAL_CONDITION_GRADE_ORDER) {
    assert.ok(seenGrades.has(grade), `Missing condition grade ${grade}`);
  }
});

test('all 20 rural buildings enforce unobstructed doorway clearance doorClearWidthM >= 1.6m', () => {
  for (const entry of pack.entries) {
    const bm = entry.buildingMeta;
    assert.ok(
      bm.doorClearWidthM >= 1.6,
      `${entry.id} doorClearWidthM (${bm.doorClearWidthM}) must be >= 1.6m`
    );
    assert.ok(bm.doorClearHeightM >= 2.3);
    assert.equal(bm.zeroFloatingVoxelsVerified, true);
    assert.equal(bm.floors.length, bm.stories);

    for (const portal of bm.portals) {
      assert.ok(portal.width >= 1.6, `${portal.id} width (${portal.width}) must be >= 1.6m`);
      assert.equal(portal.thresholdY, 0);
      assert.equal(portal.doorState, 'open');

      const passageClearBox = {
        min: {
          x: portal.center.x - 0.78,
          y: 0.02,
          z: portal.center.z - 0.55,
        },
        max: {
          x: portal.center.x + 0.78,
          y: 2.28,
          z: portal.center.z + 0.55,
        },
      };

      for (const col of bm.colliders) {
        if (col.isTrigger) continue;
        assert.equal(
          aabbOverlaps(passageClearBox, col.bounds),
          false,
          `Collider ${col.id} obstructs >= 1.56m clear doorway corridor on ${portal.id}`
        );
      }
    }
  }
});

test('V2 Baked-AO craft, facade relief density & 4-tier age states: v2_sculpted, 0 inward tris, >= 4 depth planes, >= 8 colors, 0 flat quads > 1.5m x 1.5m, 0 floating voxels, <= 18000 vertices', () => {
  const scope = new ResourceScope('test_c5_rural_facade_relief');

  // Exercise every original budget renderer, including the dual-tier entries.
  for (const asset of pack.entries) {
    const entry = asset.budgetVariant ?? asset;
    for (const ageState of FOUR_AGE_STATES) {
      const handle = entry.buildVisual({
        scope,
        ageState,
        variantSeed: 23,
      });
      const obj = handle.object3D;
      const rawAudit = inspectRawMeshBuffers(obj.mesh);

      assert.equal(handle.craftTier, 'v2_sculpted');
      assert.equal(handle.stats.hasBakedAO, true);
      assert.equal(obj.ageState, ageState);
      assert.equal(
        obj.voxelStats.floatingVoxelCount,
        0,
        `${entry.id} [${ageState}] must have 0 floating voxels after 6-BFS pruning`
      );
      assert.equal(obj.voxelStats.zeroFloatingVoxelsVerified, true);
      assert.equal(obj.mesh.usesSmoothPrimitives, false);
      assert.equal(
        rawAudit.inwardTriangles,
        0,
        `${entry.id} [${ageState}] has ${rawAudit.inwardTriangles} inward-wound triangles`
      );

      assert.ok(
        rawAudit.depthPlanes.minCardinal >= 4,
        `${entry.id} [${ageState}] requires >= 4 facade depth planes per cardinal direction, got ${JSON.stringify(rawAudit.depthPlanes)}`
      );

      assert.equal(
        rawAudit.oversizedWallQuads,
        0,
        `${entry.id} [${ageState}] has ${rawAudit.oversizedWallQuads} bare flat wall quad(s) exceeding 1.5m x 1.5m`
      );

      assert.ok(
        rawAudit.distinctColors >= 8,
        `${entry.id} [${ageState}] requires >= 8 distinct vertex colors, got ${rawAudit.distinctColors}`
      );

      assert.ok(
        obj.mesh.totalVertices >= 2800 &&
          obj.mesh.totalVertices <= entry.budget.declaredVertices &&
          obj.mesh.totalVertices <= 18000,
        `${entry.id} [${ageState}] vertex count (${obj.mesh.totalVertices}) outside [2800, ${entry.budget.declaredVertices}]`
      );
      assert.ok(
        obj.mesh.drawCallCount >= 2 &&
          obj.mesh.drawCallCount <= entry.budget.maxDrawCalls
      );
    }

    const compatFlourish = entry.buildVisual({ scope, prosperityState: 'flourishing', variantSeed: 5 });
    const compatNormal = entry.buildVisual({ scope, prosperityState: 'normal', variantSeed: 5 });
    const compatDeclining = entry.buildVisual({ scope, prosperityState: 'declining', variantSeed: 5 });
    const compatRuined = entry.buildVisual({ scope, prosperityState: 'ruined', variantSeed: 5 });

    assert.equal(compatFlourish.object3D.ageState, 'brand_new');
    assert.equal(compatNormal.object3D.ageState, 'daily_weathered');
    assert.equal(compatDeclining.object3D.ageState, 'ivy_dappled');
    assert.equal(compatRuined.object3D.ageState, 'half_decayed');
    assert.equal(compatRuined.object3D.voxelStats.floatingVoxelCount, 0);
  }

  const report = scope.dispose();
  assert.equal(report.errors.length, 0);
  assert.equal(scope.disposed, true);
});
