/**
 * @file tests/packs/c9/grand_freeport_landmarks.test.js
 * Wave 8 Track C Round C9 Subagent 1 (Resculpt Wave R4-01 V2) Verification Suite for
 * `pack_c9_grand_freeport_landmarks`:
 * 24 Monumental Multi-Story Landmarks & Plaza Structures for `hub_grand_freeport`.
 *
 * Run with:
 *   node --test tests/packs/c9/grand_freeport_landmarks.test.js
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import defaultPack, {
  FREEPORT_LANDMARK_ENTRIES,
  pack,
  verifyGrandFreeportPackContract,
} from '../../../src/content/packs/buildings_civic/grand_freeport_landmarks/index.js';
import {
  validateAssetDiscoveryMeta,
  validateAssetPackDescriptor,
} from '../../../src/contracts/validators.js';
import { GRAND_HUB_ANCHORS } from '../../../src/core/GrandHubTopologySpec.js';
import { registerIntoWorldContentRegistry } from '../../../src/content/packs/PackLoader.js';
import { ResourceScope } from '../../../src/core/ResourceScope.js';
import {
  ArchitecturalBuildingBase,
  ArchitecturalComplexBase,
  WorldContentRegistry,
} from '../../../src/registry/PolymorphicBaseClasses.js';
import { auditPackJsSource } from '../../../scripts/engineering/validate-asset-packs.mjs';
import { scanSourceForCopyAndIp } from '../../../scripts/engineering/check-copy-and-ip.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');
const PACK_DIR = path.join(REPO_ROOT, 'src/content/packs/buildings_civic/grand_freeport_landmarks');

const FORBIDDEN_DISCOVERY_FIELDS = [
  'dropRate',
  'dropProbability',
  'worldUniqueGuaranteed',
  'combatDamageBonus',
  'verifiedSignature',
  'provenanceStamp',
  'grantWeightOverride',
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

function inspectRawMeshColorsAndRelief(meshData) {
  const rgbKeys = new Set();
  const xPlanes = new Set();
  const zPlanes = new Set();
  const yPlanes = new Set();
  let oversizedFlatWallQuads = 0;

  for (const sub of meshData.subMeshes) {
    const pos = sub.positions;
    const nrm = sub.normals;
    const col = sub.colors;
    for (let v = 0; v < sub.vertexCount; v += 4) {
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

      if (Math.abs(ny) < 0.1 && qMaxY > 0.05) {
        const spanH = qMaxY - qMinY;
        const spanU = Math.abs(nz) > 0.5 ? (qMaxX - qMinX) : (qMaxZ - qMinZ);
        if (spanU > 1.505 && spanH > 1.505) {
          oversizedFlatWallQuads += 1;
        }
        if (Math.abs(nx) > 0.5) xPlanes.add(Math.round(qMaxX * 100));
        if (Math.abs(nz) > 0.5) zPlanes.add(Math.round(qMaxZ * 100));
      } else if (Math.abs(ny) > 0.5 && qMaxY >= -0.02) {
        yPlanes.add(Math.round(qMaxY * 100));
      }
    }
  }

  return {
    distinctColors: rgbKeys.size,
    xDepthPlanes: xPlanes.size,
    zDepthPlanes: zPlanes.size,
    yElevationPlanes: yPlanes.size,
    oversizedFlatWallQuads,
  };
}

test('1. validateAssetPackDescriptor passes 0 errors across all 24 Grand Freeport landmarks', () => {
  assert.equal(pack, defaultPack);
  assert.equal(pack.contractVersion, 1);
  assert.equal(pack.packId, 'pack_c9_grand_freeport_landmarks');
  assert.equal(pack.packVersion, '1.0.0');
  assert.equal(pack.domain, 'buildings_civic');
  assert.equal(pack.lazyLoadable, true);
  assert.equal(pack.entries.length, 24);
  assert.equal(FREEPORT_LANDMARK_ENTRIES.length, 24);

  const validation = validateAssetPackDescriptor(pack);
  assert.equal(
    validation.ok,
    true,
    `Expected 0 contract validation errors, got: ${JSON.stringify(validation.errors, null, 2)}`
  );
  assert.equal(verifyGrandFreeportPackContract().ok, true);

  for (const entry of pack.entries) {
    assert.equal(entry.domain, 'buildings_civic');
    assert.ok(entry.id.startsWith('c9_fpt_'));
    assert.ok(entry.iconRecipe.recipeId.startsWith('icon_c9_fpt_'));
    assert.equal(entry.iconRecipe.recipeId, `icon_${entry.id}`);
    assert.equal(entry.i18nKey, `pack.c9.buildings_civic.${entry.id}.name`);
    assert.equal(entry.i18nLoreKey, `pack.c9.buildings_civic.${entry.id}.lore`);
    assert.ok(entry.category === 'building' || entry.category === 'complex');
    assert.ok(
      entry.baseClass === 'ArchitecturalBuildingBase' ||
        entry.baseClass === 'ArchitecturalComplexBase'
    );

    assert.ok(
      entry.budget.voxelSizeMeters >= 0.1 && entry.budget.voxelSizeMeters <= 0.125,
      `${entry.id} voxelSizeMeters (${entry.budget.voxelSizeMeters}) must be in [0.10, 0.125]`
    );

    // Submerged foundation & grand portal clearance
    assert.equal(entry.allowSubmergedBelowZero, true);
    assert.ok(
      entry.bounds.min.y <= -2.25 && entry.bounds.min.y >= -2.5,
      `${entry.id} bounds.min.y (${entry.bounds.min.y}) must be in [-2.5, -2.25]`
    );
    assert.ok(entry.buildingMeta.doorClearWidthM >= 2.4);
    assert.ok(entry.buildingMeta.doorClearHeightM >= 3.2);
    assert.equal(entry.buildingMeta.zeroFloatingVoxelsVerified, true);
    assert.equal(entry.buildingMeta.floors.length, entry.buildingMeta.stories);
    assert.ok(entry.interactionSockets.length >= 3);

    // Verify unobstructed >= 2.4m x >= 3.2m portal corridor
    for (const portal of entry.buildingMeta.portals) {
      assert.ok(portal.width >= 2.4);
      assert.ok(portal.height >= 3.2);
      const clearCorridor = {
        min: { x: portal.center.x - 1.15, y: 0.05, z: portal.center.z - 0.6 },
        max: { x: portal.center.x + 1.15, y: 3.15, z: portal.center.z + 0.6 },
      };
      for (const col of entry.buildingMeta.colliders) {
        if (col.isTrigger || col.tag === 'foundation_plinth') continue;
        assert.equal(
          aabbOverlaps(clearCorridor, col.bounds),
          false,
          `Collider ${col.id} obstructs >= 2.4m x 3.2m portal corridor on ${entry.id}`
        );
      }
    }

    // Naming (2-6 pure Hanzi) & Lore (25-60 chars)
    assert.ok(
      /^[\u4e00-\u9fff]{2,6}$/.test(entry.name),
      `${entry.id} name "${entry.name}" must be 2-6 pure Chinese characters`
    );
    assert.ok(
      entry.lore.length >= 25 && entry.lore.length <= 60,
      `${entry.id} lore length (${entry.lore.length}) must be in [25, 60]: "${entry.lore}"`
    );
  }
});

test('2. hubPlazaMeta and discoveryMeta cover all 9 Freeport districts and align with GrandHubTopologySpec', () => {
  const freeportSpec = GRAND_HUB_ANCHORS.hub_grand_freeport;
  assert.ok(freeportSpec, 'Expected hub_grand_freeport in GrandHubTopologySpec');

  const expectedDistricts = new Set(freeportSpec.districts.map((d) => d.districtId));
  const validServiceIds = new Set(freeportSpec.serviceSockets.map((s) => s.socketId));
  const validArrivalIds = new Set(freeportSpec.arrivalSockets.map((s) => s.socketId));
  const validPortIds = new Set([
    ...freeportSpec.roadPorts.map((p) => p.portId),
    ...freeportSpec.harborPorts.map((p) => p.portId),
  ]);
  const validExhibitIds = new Set(freeportSpec.exhibitSockets.map((s) => s.exhibitId));

  const coveredDistricts = new Set();
  const coveredServices = new Set();
  const coveredArrivals = new Set();
  const coveredPorts = new Set();
  const coveredExhibits = new Set();

  for (const entry of pack.entries) {
    const hm = entry.hubPlazaMeta;
    assert.ok(hm, `${entry.id} missing hubPlazaMeta`);
    assert.equal(hm.schemaVersion, 1);
    assert.equal(hm.hubId, 'hub_grand_freeport');
    assert.equal(hm.hubTier, 'grand_freeport');
    assert.equal(hm.topologyVersion, 1);
    assert.equal(hm.districtCount, 9);
    assert.equal(hm.cameraSafeZonesVerified, true);
    assert.equal(hm.craftsmanshipBudget.tier, 'grand_freeport');
    assert.equal(hm.craftsmanshipBudget.minFootprintSpanMeters, 220);
    assert.equal(hm.craftsmanshipBudget.minDistrictCount, 9);
    assert.equal(hm.craftsmanshipBudget.minLandmarkCount, 24);
    assert.equal(hm.craftsmanshipBudget.minInteractiveServiceSockets, 21);
    assert.equal(hm.craftsmanshipBudget.minExhibitDisplaySockets, 7);

    assert.ok(expectedDistricts.has(hm.districtId), `Unknown Freeport districtId "${hm.districtId}"`);
    coveredDistricts.add(hm.districtId);

    for (const sid of hm.serviceSocketIds) {
      assert.ok(validServiceIds.has(sid), `Unknown serviceSocketId "${sid}" on ${entry.id}`);
      coveredServices.add(sid);
    }
    for (const aid of hm.arrivalSocketIds) {
      assert.ok(validArrivalIds.has(aid), `Unknown arrivalSocketId "${aid}" on ${entry.id}`);
      coveredArrivals.add(aid);
    }
    for (const pid of hm.connectionPortIds) {
      assert.ok(validPortIds.has(pid), `Unknown connectionPortId "${pid}" on ${entry.id}`);
      coveredPorts.add(pid);
    }
    for (const eid of hm.exhibitDisplaySocketIds) {
      assert.ok(validExhibitIds.has(eid), `Unknown exhibitDisplaySocketId "${eid}" on ${entry.id}`);
      coveredExhibits.add(eid);
    }

    // discoveryMeta validation
    const dm = entry.discoveryMeta;
    assert.ok(dm, `${entry.id} missing discoveryMeta`);
    const dmRes = validateAssetDiscoveryMeta(dm);
    assert.equal(dmRes.ok, true, `${entry.id} discoveryMeta invalid: ${JSON.stringify(dmRes.errors)}`);
    assert.equal(dm.schemaVersion, 1);
    assert.ok([2, 3, 4].includes(dm.rarityTier));
    assert.equal(dm.provenanceEligible, false);
    assert.equal(dm.blueprintEligible, false);
    assert.equal(dm.companionEligible, false);
    assert.equal(dm.hubAnchorTag, 'hub_grand_freeport');
    assert.equal(dm.i18nKey, entry.i18nKey);
    assert.equal(dm.i18nLoreKey, entry.i18nLoreKey);

    for (const badKey of FORBIDDEN_DISCOVERY_FIELDS) {
      assert.equal(badKey in dm, false, `${entry.id} discoveryMeta must not contain ${badKey}`);
    }
  }

  assert.equal(coveredDistricts.size, 9, 'All 9 Freeport districts must be covered');
  assert.equal(coveredServices.size, 21, 'All 21 Freeport serviceSockets must be covered');
  assert.equal(coveredArrivals.size, 5, 'All 5 Freeport arrivalSockets must be covered');
  assert.equal(coveredPorts.size, 6, 'All 6 Freeport road/harbor connectionPorts must be covered');
  assert.equal(coveredExhibits.size, 7, 'All 7 Freeport exhibitSockets must be covered');
});

test('3. auditPackJsSource and check-copy-and-ip pass with 0 errors and 0 warnings across all files', () => {
  const jsFiles = fs
    .readdirSync(PACK_DIR)
    .filter((f) => f.endsWith('.js') || f.endsWith('.mjs'))
    .sort();

  assert.ok(jsFiles.includes('index.js'));
  assert.ok(jsFiles.length >= 3);

  for (const file of jsFiles) {
    const absPath = path.join(PACK_DIR, file);
    const relFromPacks = `buildings_civic/grand_freeport_landmarks/${file}`;
    const repoRelPath = `src/content/packs/buildings_civic/grand_freeport_landmarks/${file}`;
    const source = fs.readFileSync(absPath, 'utf8');

    const violations = auditPackJsSource(source, relFromPacks, {
      repoRoot: REPO_ROOT,
      repoRelPath,
    });
    assert.deepEqual(
      violations,
      [],
      `Expected 0 auditPackJsSource violations in ${repoRelPath}, got: ${JSON.stringify(violations)}`
    );

    const copyIpIssues = scanSourceForCopyAndIp(source, repoRelPath);
    assert.deepEqual(
      copyIpIssues,
      [],
      `Expected 0 copy/IP errors or warnings in ${repoRelPath}, got: ${JSON.stringify(copyIpIssues)}`
    );

    assert.equal(source.includes('\u00b7'), false, `${repoRelPath} must contain zero middle-dot chars`);
    assert.equal(/\bmithril\b/i.test(source), false, `${repoRelPath} must not contain \u004dithril`);
    assert.equal(/\bhashVoxel3\b/.test(source), false, `${repoRelPath} must not use random hashVoxel3 noise`);
  }
});

test('4. all 24 landmarks build V2 Baked-AO 4-facade greedy voxel meshes (5,500-13,800v, >= 24 colors, 0 floating voxels, 0 bare flat walls) and dispose with 0 leaks', () => {
  const registry = new WorldContentRegistry();
  const regReport = registerIntoWorldContentRegistry(pack, registry);
  assert.equal(regReport.registeredCount, 24);
  for (const inst of registry.architecturalComplexes.values()) {
    assert.ok(inst instanceof ArchitecturalComplexBase);
    assert.ok(inst.queryWalkableFloorY(0, 0) >= 3.4);
  }
  for (const inst of registry.buildingArchetypes.values()) {
    assert.ok(inst instanceof ArchitecturalBuildingBase);
  }

  const scope = new ResourceScope('test_c9_grand_freeport_landmarks');

  for (const entry of pack.entries) {
    const handle = entry.buildVisual({ scope, variantSeed: 909 });
    const obj = handle.object3D;
    const rawAudit = inspectRawMeshColorsAndRelief(obj.mesh);

    assert.equal(handle.craftTier, 'v2_sculpted');
    assert.equal(handle.stats.hasBakedAO, true);
    assert.deepEqual(handle.bounds, entry.bounds, `${entry.id} static bounds must match built handle bounds`);
    assert.equal(obj.mesh.usesSmoothPrimitives, false);
    assert.equal(obj.voxelStats.floatingVoxelCount, 0, `${entry.id} must have 0 floating voxels`);
    assert.equal(obj.voxelStats.prunedFloatingVoxels, 0, `${entry.id} must prune 0 floating voxels`);
    assert.equal(obj.voxelStats.zeroFloatingVoxelsVerified, true);
    assert.ok(
      rawAudit.distinctColors >= 24 && handle.distinctColors >= 24,
      `${entry.id} requires >= 24 exposed surface colors, got raw=${rawAudit.distinctColors}`
    );
    assert.equal(
      rawAudit.oversizedFlatWallQuads,
      0,
      `${entry.id} must have 0 bare flat wall quads > 1.5m x 1.5m`
    );
    assert.ok(rawAudit.xDepthPlanes >= 10, `${entry.id} xDepthPlanes (${rawAudit.xDepthPlanes}) must be >= 10`);
    assert.ok(rawAudit.zDepthPlanes >= 10, `${entry.id} zDepthPlanes (${rawAudit.zDepthPlanes}) must be >= 10`);
    assert.ok(rawAudit.yElevationPlanes >= 12, `${entry.id} yElevationPlanes (${rawAudit.yElevationPlanes}) must be >= 12`);

    assert.ok(
      handle.vertexCount >= 5500 &&
        handle.vertexCount <= 13800 &&
        handle.vertexCount <= entry.budget.declaredVertices &&
        handle.vertexCount <= entry.budget.maxVertices,
      `${entry.id} vertexCount (${handle.vertexCount}) outside Wave R4 golden band [5500, 13800]`
    );
    assert.ok(obj.mesh.drawCallCount >= 3 && obj.mesh.drawCallCount <= 5);
  }

  assert.equal(scope.getStats().activeHandles, 24);
  const report = scope.dispose();
  assert.equal(report.errors.length, 0);
  assert.equal(scope.getStats().activeHandles, 0);
});
