/**
 * @file tests/packs/c6/homeland_spawns_villages.test.js
 * Round C6 / Wave R4-04 Verification Suite for `pack_c6_homeland_spawns_villages`:
 * Multi-Culture Homeland Spawn Villages and Random Settlement Modules (28 Entries =
 * 7 Cultural Circles x [3 Composite V2 Sculpted 4-Facade Buildings + 1 Boundary Stele Prop]).
 *
 * Run with:
 *   node --test tests/packs/c6/homeland_spawns_villages.test.js
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import defaultPack, { pack } from '../../../src/content/packs/buildings_rural/homeland_spawns_villages/index.js';
import { validateAssetPackDescriptor } from '../../../src/contracts/validators.js';
import { registerIntoWorldContentRegistry } from '../../../src/content/packs/PackLoader.js';
import { ResourceScope } from '../../../src/core/ResourceScope.js';
import {
  ArchitecturalBuildingBase,
  ArchitecturalMassingAndDecayBase,
  WorldContentRegistry,
} from '../../../src/registry/PolymorphicBaseClasses.js';
import { auditPackJsSource } from '../../../scripts/engineering/validate-asset-packs.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');
const PACK_DIR = path.join(REPO_ROOT, 'src/content/packs/buildings_rural/homeland_spawns_villages');

const FORBIDDEN_EXTERNAL_IP_PATTERNS = [
  /\baincrad\b/i,
  /\bgithyanki\b/i,
  /\billithid\b/i,
  /mind\s*flayer/i,
  /\bbeholder\b/i,
  /sword\s*coast/i,
  /\bfaerun\b/i,
  /\bbg3\b/i,
  /baldur/i,
  /log\s*horizon/i,
  /\boverlord\b/i,
  /\brimuru\b/i,
  /\bchocobo\b/i,
  /\bmoogle\b/i,
  /dungeon\s*meshi/i,
  /\bsao\b/i,
  /\u827e恩葛朗特/,
  /\u5409斯洋基/,
  /\u593a心魔/,
  /心灵吸取者/,
  /眼魔/,
  /\u5251湾/,
  /费伦/,
  /\u535a德之门/,
  /\u8bb0录的地平线/,
  /利姆鲁/,
  /\u9646行鸟/,
  /莫古力/,
  /\u8ff7宫饭/,
  /刀剑神域/,
];

const FORBIDDEN_AI_CLICHE_PATTERNS = [
  /被封蜡的/,
  /没有回声的/,
  /古老命运/,
  /命运的回响/,
  /无声低语/,
  /永恒宿命/,
];

const EXPECTED_SEVEN_POLITIES = [
  'kingdom_morningstar',
  'commonwealth_copperanvil',
  'concord_emerald_bough',
  'neutral_steppe_nomad_khanate',
  'marches_ironthorn',
  'neutral_mistfen_apothecary_coven',
  'kingdom_greyharbor_south',
];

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
 * Independently audits raw greedy-meshed vertex/normal/color buffers for:
 * - xDepthPlanes, zDepthPlanes, cardinal (+X/-X/+Z/-Z) facade relief planes
 * - yElevationPlanes above ground
 * - distinct RGB vertex colors
 * - zero bare flat wall quads > 1.5m x 1.5m on building facades
 */
function inspectRawGreedyBuffers(meshData) {
  const xPlanes = new Set();
  const zPlanes = new Set();
  const yPlanes = new Set();
  const posX = new Set();
  const negX = new Set();
  const posZ = new Set();
  const negZ = new Set();
  const rgbKeys = new Set();
  let oversizedWallQuads = 0;

  for (const sub of meshData.subMeshes) {
    const pos = sub.positions;
    const nrm = sub.normals;
    const col = sub.colors;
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
        if (px < qMinX) qMinX = px;
        if (px > qMaxX) qMaxX = px;
        if (py < qMinY) qMinY = py;
        if (py > qMaxY) qMaxY = py;
        if (pz < qMinZ) qMinZ = pz;
        if (pz > qMaxZ) qMaxZ = pz;
      }

      if (Math.abs(ny) < 0.1 && qMaxY > 0.04) {
        const spanH = qMaxY - qMinY;
        const spanU = Math.abs(nz) > 0.5 ? (qMaxX - qMinX) : (qMaxZ - qMinZ);
        if (spanU > 1.505 && spanH > 1.505) {
          oversizedWallQuads += 1;
        }
        if (nx > 0.5) {
          const k = Math.round(qMaxX * 100);
          posX.add(k);
          xPlanes.add(k);
        } else if (nx < -0.5) {
          const k = Math.round(qMinX * 100);
          negX.add(k);
          xPlanes.add(k);
        } else if (nz > 0.5) {
          const k = Math.round(qMaxZ * 100);
          posZ.add(k);
          zPlanes.add(k);
        } else if (nz < -0.5) {
          const k = Math.round(qMinZ * 100);
          negZ.add(k);
          zPlanes.add(k);
        }
      } else if (Math.abs(ny) > 0.5 && qMaxY >= -0.02) {
        yPlanes.add(Math.round(qMaxY * 100));
      }
    }
  }

  return {
    xDepthPlanes: xPlanes.size,
    zDepthPlanes: zPlanes.size,
    yElevationPlanes: yPlanes.size,
    cardinalPlanes: {
      posX: posX.size,
      negX: negX.size,
      posZ: posZ.size,
      negZ: negZ.size,
      minCardinal: Math.min(posX.size, negX.size, posZ.size, negZ.size),
    },
    distinctColors: rgbKeys.size,
    oversizedWallQuads,
  };
}

test('1. validateAssetPackDescriptor passes 100% (0 errors) for all 28 homeland spawn entries', () => {
  assert.equal(pack, defaultPack);
  assert.equal(pack.contractVersion, 1);
  assert.equal(pack.packId, 'pack_c6_homeland_spawns_villages');
  assert.equal(pack.packVersion, '1.0.0');
  assert.equal(pack.domain, 'buildings_rural');
  assert.equal(pack.lazyLoadable, true);
  assert.deepEqual([...pack.polityIds], EXPECTED_SEVEN_POLITIES);
  assert.equal(pack.entries.length, 28);

  const validation = validateAssetPackDescriptor(pack);
  assert.equal(
    validation.ok,
    true,
    `Expected 0 contract validation errors, got: ${JSON.stringify(validation.errors, null, 2)}`
  );

  let buildingCount = 0;
  let propCount = 0;
  for (const entry of pack.entries) {
    assert.equal(entry.domain, 'buildings_rural', `${entry.id} must have domain='buildings_rural'`);
    assert.ok(entry.id.startsWith('c6_homeland_'), `${entry.id} must start with c6_homeland_`);
    assert.ok(entry.iconRecipe.recipeId.startsWith('icon_c6_homeland_'));
    assert.equal(entry.iconRecipe.recipeId, `icon_${entry.id}`);
    assert.deepEqual(entry.pivot, { x: 0, y: 0, z: 0 });
    assert.equal(entry.pivotOrigin, 'feet_bottom_center');

    if (entry.category === 'building') {
      buildingCount += 1;
      assert.equal(entry.allowSubmergedBelowZero, true);
      assert.ok(entry.bounds.min.y <= -2.0, `${entry.id} bounds.min.y (${entry.bounds.min.y}) must be <= -2.0`);
      assert.ok(entry.buildingMeta.doorClearWidthM >= 1.6, `${entry.id} doorClearWidthM must be >= 1.6m`);
      assert.equal(entry.buildingMeta.zeroFloatingVoxelsVerified, true);

      for (const portal of entry.buildingMeta.portals) {
        assert.ok(portal.width >= 1.6);
        const passageClearBox = {
          min: { x: portal.center.x - 0.78, y: 0.02, z: portal.center.z - 0.52 },
          max: { x: portal.center.x + 0.78, y: 2.26, z: portal.center.z + 0.52 },
        };
        for (const col of entry.buildingMeta.colliders) {
          if (col.isTrigger) continue;
          assert.equal(
            aabbOverlaps(passageClearBox, col.bounds),
            false,
            `Collider ${col.id} obstructs >= 1.6m doorway on ${entry.id}`
          );
        }
      }
    } else if (entry.category === 'prop') {
      propCount += 1;
      assert.equal(entry.bounds.min.y, 0, `${entry.id} prop bounds.min.y must be 0`);
      assert.ok(entry.budget.maxPrimitives <= 64);
      assert.ok(entry.budget.maxVertices <= 3200);
      assert.ok(entry.budget.maxDrawCalls <= 2);
    }
  }

  assert.equal(buildingCount, 21, 'Expected 21 building entries (7 circles x 3 buildings)');
  assert.equal(propCount, 7, 'Expected 7 prop boundary stele entries (7 circles x 1 stele)');

  const registry = new WorldContentRegistry();
  const regResult = registerIntoWorldContentRegistry(pack, registry);
  assert.equal(regResult.registeredCount, 28);
  assert.equal(registry.architecturalMassingArchetypes.size, 21);
  assert.equal(registry.buildingArchetypes.size, 7);
  for (const inst of registry.architecturalMassingArchetypes.values()) {
    assert.ok(inst instanceof ArchitecturalMassingAndDecayBase);
  }
  for (const inst of registry.buildingArchetypes.values()) {
    assert.ok(inst instanceof ArchitecturalBuildingBase);
  }
});

test('2. auditPackJsSource scans all JS files under homeland_spawns_villages with 0 violations', () => {
  const jsFiles = fs
    .readdirSync(PACK_DIR)
    .filter((f) => f.endsWith('.js') || f.endsWith('.mjs'))
    .sort();

  assert.ok(jsFiles.includes('index.js'));
  assert.ok(jsFiles.length >= 3);

  for (const file of jsFiles) {
    const absPath = path.join(PACK_DIR, file);
    const relFromPacks = `buildings_rural/homeland_spawns_villages/${file}`;
    const repoRelPath = `src/content/packs/buildings_rural/homeland_spawns_villages/${file}`;
    const source = fs.readFileSync(absPath, 'utf8');
    const violations = auditPackJsSource(source, relFromPacks, {
      repoRoot: REPO_ROOT,
      repoRelPath,
    });
    assert.deepEqual(
      violations,
      [],
      `Expected 0 hygiene/import violations in ${repoRelPath}, got: ${JSON.stringify(violations)}`
    );
  }
});

test('3. all 28 entries enforce 2-6 Chinese char plain names, 25-60 char concrete lore, and 0 external IP terms', () => {
  const pureHanRegex = /^[\u4e00-\u9fff]{2,6}$/;

  for (const entry of pack.entries) {
    assert.ok(
      pureHanRegex.test(entry.name),
      `${entry.id} name "${entry.name}" (len=${entry.name.length}) must be 2-6 Chinese chars with no punctuation/spaces`
    );
    assert.ok(
      entry.lore.length >= 25 && entry.lore.length <= 60,
      `${entry.id} lore length (${entry.lore.length}) must be in [25, 60]: "${entry.lore}"`
    );

    const combinedText = [entry.id, entry.name, entry.nameEn, entry.lore, ...entry.tags].join(' | ');
    for (const ipRegex of FORBIDDEN_EXTERNAL_IP_PATTERNS) {
      assert.equal(
        ipRegex.test(combinedText),
        false,
        `${entry.id} matched forbidden external IP pattern ${ipRegex} in "${combinedText}"`
      );
    }
    for (const clicheRegex of FORBIDDEN_AI_CLICHE_PATTERNS) {
      assert.equal(
        clicheRegex.test(combinedText),
        false,
        `${entry.id} matched forbidden AI cliché pattern ${clicheRegex}`
      );
    }
  }
});

test('4. all 21 buildings & 7 stele props pass 10-layer 4-facade relief metrics, 0 floating voxels, and activeHandles === 0 cleanup', () => {
  const scope = new ResourceScope('test_c6_homeland_spawns_villages');

  for (const entry of pack.entries) {
    const handle = entry.buildVisual({
      scope,
      ageState: 'daily_weathered',
      variantSeed: 29,
    });
    const obj = handle.object3D;
    const rawAudit = inspectRawGreedyBuffers(obj.mesh);

    assert.equal(obj.mesh.usesSmoothPrimitives, false);
    assert.equal(obj.voxelStats.floatingVoxelCount, 0, `${entry.id} must have 0 floating voxels`);
    assert.equal(obj.voxelStats.zeroFloatingVoxelsVerified, true);

    if (entry.category === 'building') {
      assert.ok(
        obj.mesh.vertexCount >= 2800 &&
          obj.mesh.vertexCount <= entry.budget.declaredVertices &&
          obj.mesh.vertexCount <= 24000,
        `${entry.id} building vertexCount (${obj.mesh.vertexCount}) must be in [2800, ${entry.budget.declaredVertices}]`
      );
      assert.ok(
        rawAudit.xDepthPlanes >= 8,
        `${entry.id} xDepthPlanes (${rawAudit.xDepthPlanes}) must be >= 8`
      );
      assert.ok(
        rawAudit.zDepthPlanes >= 8,
        `${entry.id} zDepthPlanes (${rawAudit.zDepthPlanes}) must be >= 8`
      );
      assert.ok(
        rawAudit.cardinalPlanes.minCardinal >= 6,
        `${entry.id} every cardinal wall (+X/-X/+Z/-Z) must have relief depth planes, got ${JSON.stringify(rawAudit.cardinalPlanes)}`
      );
      assert.ok(
        rawAudit.yElevationPlanes >= 10,
        `${entry.id} yElevationPlanes (${rawAudit.yElevationPlanes}) must be >= 10`
      );
      assert.ok(
        rawAudit.distinctColors >= 12,
        `${entry.id} distinctColors (${rawAudit.distinctColors}) must be >= 12`
      );
      assert.equal(
        rawAudit.oversizedWallQuads,
        0,
        `${entry.id} must have 0 bare flat wall quads > 1.5m x 1.5m`
      );
      assert.ok(obj.mesh.drawCallCount >= 2 && obj.mesh.drawCallCount <= entry.budget.maxDrawCalls);

      // Also verify half_decayed state maintains 0 floating voxels
      const decayed = entry.buildVisual({ scope, ageState: 'half_decayed', variantSeed: 29 });
      assert.equal(decayed.object3D.voxelStats.floatingVoxelCount, 0);
      decayed.dispose();
    } else {
      assert.ok(
        obj.mesh.vertexCount >= 400 &&
          obj.mesh.vertexCount <= entry.budget.declaredVertices &&
          obj.mesh.vertexCount <= 3200,
        `${entry.id} prop vertexCount (${obj.mesh.vertexCount}) must be <= ${entry.budget.declaredVertices} <= 3200`
      );
      assert.ok(
        obj.mesh.drawCallCount >= 1 && obj.mesh.drawCallCount <= 2,
        `${entry.id} prop drawCallCount (${obj.mesh.drawCallCount}) must be <= 2`
      );
      assert.ok(
        rawAudit.distinctColors >= 12,
        `${entry.id} prop distinctColors (${rawAudit.distinctColors}) must be >= 12`
      );
    }
  }

  assert.equal(scope.getStats().activeHandles, 28, 'Expected 28 active handles before scope.dispose()');
  const report = scope.dispose();
  assert.equal(report.errors.length, 0);
  assert.equal(scope.getStats().activeHandles, 0, 'Expected activeHandles === 0 after scope.dispose()');

  // Also verify direct handle.dispose() zeroes activeHandles immediately
  const singleScope = new ResourceScope('test_c6_direct_handle_dispose');
  const singleHandle = pack.entries[0].buildVisual({ scope: singleScope });
  assert.equal(singleScope.getStats().activeHandles, 1);
  singleHandle.dispose();
  assert.equal(singleScope.getStats().activeHandles, 0);
  singleScope.dispose();
});

test('5. Wave R4-04 V2 Sculpted & 26-neighbor Baked Vertex AO craft efficiency gate (birch farmhouse ~40-50% vertex drop)', () => {
  for (const entry of pack.entries) {
    const handle = entry.buildVisual({ lodLevel: 0 });
    assert.equal(handle.craftTier, 'v2_sculpted', `${entry.id} must be upgraded to v2_sculpted`);
    assert.equal(handle.stats.hasBakedAO, true, `${entry.id} must enable 26-neighbor Baked Vertex AO`);

    if (entry.category === 'building') {
      assert.ok(
        entry.budget.voxelSizeMeters <= 0.125,
        `${entry.id} voxelSizeMeters (${entry.budget.voxelSizeMeters}) must be <= 0.125m`
      );
      assert.ok(
        handle.vertexCount >= 5200 && handle.vertexCount <= 12500,
        `${entry.id} building vertexCount (${handle.vertexCount}) must sit inside golden band [5200, 12500]`
      );
      assert.equal(handle.mesh.drawCallCount, 3, `${entry.id} building drawCallCount must be 3`);
    } else {
      assert.ok(
        entry.budget.voxelSizeMeters <= 0.035,
        `${entry.id} stele prop voxelSizeMeters (${entry.budget.voxelSizeMeters}) must be <= 0.035m`
      );
      assert.ok(
        handle.vertexCount >= 2400 && handle.vertexCount <= 3200,
        `${entry.id} stele prop vertexCount (${handle.vertexCount}) must sit inside dual gate [2400, 3200]`
      );
    }

    if (entry.id === 'c6_homeland_human_birch_farmhouse') {
      assert.ok(
        handle.vertexCount >= 7200 && handle.vertexCount <= 9500,
        `Birch farmhouse vertexCount (${handle.vertexCount}) must drop ~40-50% from 15664 into [7200, 9500]`
      );
    }
    handle.dispose();
  }
});
