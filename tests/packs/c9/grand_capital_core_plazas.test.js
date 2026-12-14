/**
 * @file tests/packs/c9/grand_capital_core_plazas.test.js
 * Verification suite for Wave 8 Track C Round C9 Subagent 2 (`pack_c9_grand_capital_core_plazas`):
 * 24 handcrafted Grand Capital Core Plaza architectural kits (6 per capital across
 * Dawncrest, Whitebirch, Ironvein, and Frostgate) aligned with `GrandHubTopologySpec.js`.
 *
 * Run with:
 *   node --test tests/packs/c9/grand_capital_core_plazas.test.js
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import defaultPack, {
  pack,
  GRAND_CAPITAL_PLAZA_ENTRIES,
  DAWNCREST_AND_WHITEBIRCH_ENTRIES,
  IRONVEIN_AND_FROSTGATE_ENTRIES,
} from '../../../src/content/packs/buildings_civic/grand_capital_core_plazas/index.js';
import {
  ASSET_BUDGETS,
  validateAssetDiscoveryMeta,
  validateAssetPackDescriptor,
  validateNoSmoothPrimitives,
  validateTextHygiene,
} from '../../../src/contracts/validators.js';
import {
  GRAND_HUB_ANCHORS,
  GRAND_HUB_TOPOLOGY_VERSION,
} from '../../../src/core/GrandHubTopologySpec.js';
import { registerIntoWorldContentRegistry } from '../../../src/content/packs/PackLoader.js';
import { ResourceScope } from '../../../src/core/ResourceScope.js';
import {
  ArchitecturalBuildingBase,
  ArchitecturalComplexBase,
  ArchitecturalMassingAndDecayBase,
  WorldContentRegistry,
} from '../../../src/registry/PolymorphicBaseClasses.js';
import { auditPackJsSource } from '../../../scripts/engineering/validate-asset-packs.mjs';
import { scanSourceForCopyAndIp } from '../../../scripts/engineering/check-copy-and-ip.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');
const PACK_DIR = path.join(
  REPO_ROOT,
  'src/content/packs/buildings_civic/grand_capital_core_plazas'
);

const FOUR_CAPITAL_HUB_IDS = [
  'capital_morningstar_dawncrest',
  'capital_emeraldbough_whitebirch',
  'capital_copperanvil_ironvein',
  'capital_ironthorn_frostgate',
];

function collectJsFilesInDir(dir) {
  const out = [];
  for (const item of fs.readdirSync(dir, { withFileTypes: true })) {
    const abs = path.join(dir, item.name);
    if (item.isDirectory()) {
      out.push(...collectJsFilesInDir(abs));
    } else if (item.isFile() && item.name.endsWith('.js')) {
      out.push(abs);
    }
  }
  return out.sort();
}

function inspectRawCapitalMesh(object3D) {
  const xPlanes = new Set();
  const yPlanes = new Set();
  const zPlanes = new Set();
  const posXPlanes = new Set();
  const negXPlanes = new Set();
  const posZPlanes = new Set();
  const negZPlanes = new Set();
  const colors = new Set();
  let totalVertices = 0;

  for (const child of object3D.children) {
    const pos = child.geometry.attributes.position.array;
    const norm = child.geometry.attributes.normal.array;
    const col = child.geometry.attributes.color.array;
    const count = child.geometry.attributes.position.count;
    totalVertices += count;

    for (let v = 0; v < count; v += 4) {
      const i = v * 3;
      const nx = norm[i];
      const ny = norm[i + 1];
      const nz = norm[i + 2];
      const maxQuadY = Math.max(pos[i + 1], pos[i + 4], pos[i + 7], pos[i + 10]);

      if (Math.abs(nx) > 0.5) {
        const px = Math.round(pos[i] * 100) / 100;
        xPlanes.add(px);
        if (maxQuadY > 0.01) {
          if (nx > 0) posXPlanes.add(px);
          else negXPlanes.add(px);
        }
      } else if (Math.abs(ny) > 0.5) {
        yPlanes.add(Math.round(pos[i + 1] * 100) / 100);
      } else if (Math.abs(nz) > 0.5) {
        const pz = Math.round(pos[i + 2] * 100) / 100;
        zPlanes.add(pz);
        if (maxQuadY > 0.01) {
          if (nz > 0) posZPlanes.add(pz);
          else negZPlanes.add(pz);
        }
      }

      const r = Math.round(col[i] * 255);
      const g = Math.round(col[i + 1] * 255);
      const b = Math.round(col[i + 2] * 255);
      colors.add((r << 16) | (g << 8) | b);
    }
  }

  return {
    totalVertices,
    xDepthPlanes: xPlanes.size,
    yElevationPlanes: yPlanes.size,
    zDepthPlanes: zPlanes.size,
    posXPlanes: posXPlanes.size,
    negXPlanes: negXPlanes.size,
    posZPlanes: posZPlanes.size,
    negZPlanes: negZPlanes.size,
    distinctColors: colors.size,
    colorSet: colors,
  };
}

test('pack_c9_grand_capital_core_plazas passes validateAssetPackDescriptor, naming, doorway, and submerged plinth gates across all 24 kits', () => {
  assert.equal(pack, defaultPack);
  assert.equal(pack.contractVersion, 1);
  assert.equal(pack.packId, 'pack_c9_grand_capital_core_plazas');
  assert.equal(pack.domain, 'buildings_civic');
  assert.equal(pack.lazyLoadable, true);
  assert.equal(DAWNCREST_AND_WHITEBIRCH_ENTRIES.length, 12);
  assert.equal(IRONVEIN_AND_FROSTGATE_ENTRIES.length, 12);
  assert.equal(pack.entries.length, 24);
  assert.equal(pack.entries, GRAND_CAPITAL_PLAZA_ENTRIES);

  const validation = validateAssetPackDescriptor(pack);
  assert.equal(validation.ok, true, JSON.stringify(validation.errors, null, 2));
  assert.equal(validation.errors.length, 0);

  const seenNames = new Set();
  for (const entry of pack.entries) {
    assert.equal(entry.domain, 'buildings_civic');
    assert.ok(entry.id.startsWith('c9_cap_'), `Invalid id prefix: ${entry.id}`);
    assert.equal(entry.iconRecipe.recipeId, `icon_${entry.id}`);
    assert.ok(entry.iconRecipe.recipeId.startsWith('icon_c9_cap_'));

    assert.equal(entry.i18nKey, `pack.c9.buildings_civic.${entry.id}.name`);
    assert.equal(entry.i18nLoreKey, `pack.c9.buildings_civic.${entry.id}.lore`);
    assert.ok(/^[\u4e00-\u9fa5]{2,6}$/.test(entry.name), `Invalid Chinese name: ${entry.name}`);
    assert.equal(seenNames.has(entry.name), false, `Duplicate Chinese name: ${entry.name}`);
    seenNames.add(entry.name);

    assert.ok(
      entry.lore.length >= 25 && entry.lore.length <= 60,
      `${entry.id} lore length=${entry.lore.length} out of [25, 60]`
    );
    assert.equal(/\bmithril\b/i.test(`${entry.nameEn} ${entry.lore} ${entry.tags.join(' ')}`), false);

    assert.equal(entry.allowSubmergedBelowZero, true);
    assert.ok(entry.bounds.min.y <= -2.25, `${entry.id} bounds.min.y=${entry.bounds.min.y} > -2.25`);
    assert.equal(entry.budget.geometryMode, 'greedy_micro_voxel');
    assert.equal(entry.budget.usesSmoothPrimitives, false);
    assert.ok(entry.buildingMeta.doorClearWidthM >= 2.4, `${entry.id} doorClearWidthM < 2.4`);
    assert.ok(entry.buildingMeta.doorClearHeightM >= 3.2, `${entry.id} doorClearHeightM < 3.2`);
    assert.equal(entry.buildingMeta.zeroFloatingVoxelsVerified, true);

    // Ensure front grand doorway is completely unobstructed by non-plinth wall colliders
    for (const col of entry.colliders) {
      if (col.tag === 'foundation_plinth') continue;
      const overlapsZ = col.bounds.max.z > entry.bounds.max.z - 0.55;
      const overlapsDoorX =
        col.bounds.min.x < entry.buildingMeta.doorClearWidthM * 0.5 - 1e-4 &&
        col.bounds.max.x > -entry.buildingMeta.doorClearWidthM * 0.5 + 1e-4;
      const overlapsDoorY =
        col.bounds.min.y < entry.buildingMeta.doorClearHeightM - 1e-4 &&
        col.bounds.max.y > 1e-4;
      assert.equal(
        overlapsZ && overlapsDoorX && overlapsDoorY,
        false,
        `${entry.id} collider ${col.id} obstructs front doorway`
      );
    }
  }
});

test('all 24 kits mount authoritative hubPlazaMeta and discoveryMeta aligned 1-to-1 with GrandHubTopologySpec.js (6 per capital)', () => {
  const countsByHub = new Map(FOUR_CAPITAL_HUB_IDS.map((id) => [id, 0]));

  for (const entry of pack.entries) {
    const hm = entry.hubPlazaMeta;
    assert.ok(hm, `Missing hubPlazaMeta on ${entry.id}`);
    assert.equal(hm.schemaVersion, 1);
    assert.ok(countsByHub.has(hm.hubId), `Unexpected hubId ${hm.hubId} on ${entry.id}`);
    countsByHub.set(hm.hubId, countsByHub.get(hm.hubId) + 1);

    const anchor = GRAND_HUB_ANCHORS[hm.hubId];
    assert.ok(anchor, `Missing anchor in GrandHubTopologySpec for ${hm.hubId}`);
    assert.equal(entry.buildingMeta.polityId, anchor.polityId);
    assert.equal(hm.hubTier, 'grand_capital_plaza');
    assert.equal(hm.topologyVersion, GRAND_HUB_TOPOLOGY_VERSION);
    assert.equal(hm.districtCount, anchor.districts.length);
    assert.equal(
      hm.districtCount,
      hm.hubId === 'capital_ironthorn_frostgate' ? 5 : 6
    );

    const cb = hm.craftsmanshipBudget;
    assert.equal(cb.tier, 'grand_capital_plaza');
    assert.equal(cb.minFootprintSpanMeters, anchor.protectedCoreFootprintM.width);
    assert.ok(cb.minFootprintSpanMeters >= 144);
    assert.equal(cb.minDistrictCount, anchor.districts.length);
    assert.ok(cb.minLandmarkCount >= 18);
    assert.ok(cb.minInteractiveServiceSockets >= 5);
    assert.ok(cb.minExhibitDisplaySockets >= 2);
    assert.ok(cb.minAmbientPropDensityPer100Sqm >= 4.2);
    assert.equal(cb.requiresMultiStoryInteriors, true);
    assert.equal(cb.requiresPromenadeLightingAndSignage, true);
    assert.equal(cb.requiresHandcraftedSilhouettes, true);
    assert.equal(cb.disallowBarePlaceholderGeometry, true);
    assert.equal(cb.voxelStyleVerified, true);
    assert.equal(cb.maxActiveDrawCallsPerDistrict, 20);
    assert.equal(hm.cameraSafeZonesVerified, true);

    assert.deepEqual(
      hm.serviceSocketIds,
      anchor.serviceSockets.map((s) => s.socketId)
    );
    assert.deepEqual(
      hm.arrivalSocketIds,
      anchor.arrivalSockets.map((s) => s.socketId)
    );
    assert.deepEqual(
      hm.connectionPortIds,
      [...anchor.roadPorts, ...anchor.harborPorts].map((p) => p.portId)
    );
    assert.deepEqual(
      hm.exhibitDisplaySocketIds,
      anchor.exhibitSockets.map((e) => e.exhibitId)
    );

    // discoveryMeta assertions
    const dm = entry.discoveryMeta;
    assert.ok(dm, `Missing discoveryMeta on ${entry.id}`);
    const dmRes = validateAssetDiscoveryMeta(dm);
    assert.equal(dmRes.ok, true, JSON.stringify(dmRes.errors, null, 2));
    assert.equal(dm.schemaVersion, 1);
    assert.ok(dm.rarityTier === 3 || dm.rarityTier === 4);
    assert.equal(dm.provenanceEligible, false);
    assert.equal(dm.blueprintEligible, false);
    assert.equal(dm.companionEligible, false);
    assert.equal(dm.hubAnchorTag, hm.hubId);
    assert.ok(Array.isArray(dm.biomeTags) && dm.biomeTags.length > 0);
    assert.ok(Array.isArray(dm.climateTags) && dm.climateTags.length > 0);
    assert.ok(Array.isArray(dm.cultureTags) && dm.cultureTags.includes(anchor.polityId));
    assert.ok(typeof dm.interactionPurpose === 'string' && dm.interactionPurpose.length > 0);
    assert.equal(dm.i18nKey, entry.i18nKey);
    assert.equal(dm.i18nLoreKey, entry.i18nLoreKey);
  }

  for (const hubId of FOUR_CAPITAL_HUB_IDS) {
    assert.equal(countsByHub.get(hubId), 6, `Expected 6 entries for ${hubId}`);
  }
});

test('auditPackJsSource and check-copy-and-ip scan all JS files in grand_capital_core_plazas/ with 0 errors, 0 warnings, and short labelZh', () => {
  const jsFiles = collectJsFilesInDir(PACK_DIR);
  assert.equal(jsFiles.length, 5);

  const labelZhPattern = /\b(?:labelZh|nameZh)\s*:\s*['"]([^'"]+)['"]/g;

  for (const absPath of jsFiles) {
    const source = fs.readFileSync(absPath, 'utf8');
    const relFromPacks = path
      .relative(path.join(REPO_ROOT, 'src/content/packs'), absPath)
      .split(path.sep)
      .join('/');
    const repoRelPath = path.relative(REPO_ROOT, absPath).split(path.sep).join('/');

    const auditErrors = auditPackJsSource(source, relFromPacks, {
      repoRoot: REPO_ROOT,
      repoRelPath,
    });
    assert.equal(
      auditErrors.length,
      0,
      `auditPackJsSource violations in ${repoRelPath}: ${JSON.stringify(auditErrors, null, 2)}`
    );

    const copyIpIssues = scanSourceForCopyAndIp(source, repoRelPath);
    assert.equal(
      copyIpIssues.length,
      0,
      `Copy/IP errors or warnings in ${repoRelPath}: ${JSON.stringify(copyIpIssues, null, 2)}`
    );

    assert.equal(validateTextHygiene(source, repoRelPath).ok, true);
    assert.equal(validateNoSmoothPrimitives(source, repoRelPath).ok, true);

    let m;
    labelZhPattern.lastIndex = 0;
    while ((m = labelZhPattern.exec(source)) !== null) {
      assert.ok(
        m[1].length < 14,
        `Label "${m[1]}" in ${repoRelPath} must be < 14 chars (got ${m[1].length})`
      );
    }
  }
});

test('registerIntoWorldContentRegistry registers all 24 Grand Capital landmarks across Complex, Building, and Massing base classes', async () => {
  const registry = new WorldContentRegistry();
  const report = registerIntoWorldContentRegistry(pack, registry);

  assert.equal(report.packId, 'pack_c9_grand_capital_core_plazas');
  assert.equal(report.domain, 'buildings_civic');
  assert.equal(report.registeredCount, 24);
  assert.deepEqual(report.byBaseClass, {
    ArchitecturalComplexBase: 10,
    ArchitecturalBuildingBase: 6,
    ArchitecturalMassingAndDecayBase: 8,
  });

  for (const c of registry.architecturalComplexes.values()) {
    assert.ok(c instanceof ArchitecturalComplexBase);
    const topY = c.queryWalkableFloorY(0, 0);
    assert.ok(typeof topY === 'number' && topY >= 3.5);
  }
  for (const b of registry.buildingArchetypes.values()) {
    assert.ok(b instanceof ArchitecturalBuildingBase);
  }
  for (const m of registry.architecturalMassingArchetypes.values()) {
    assert.ok(m instanceof ArchitecturalMassingAndDecayBase);
    for (const anc of m.diegeticAnchors) {
      assert.ok(anc.labelZh.length < 14);
    }
  }

  const scope = new ResourceScope('test_c9_grand_capitals_load');
  const loaded = await pack.load(scope);
  assert.equal(loaded.instances.length, 24);
  scope.dispose();
});

test('all 24 Grand Capital kits satisfy 10-layer 4-side relief, >= 24 exposed colors, stark 4-capital palette contrast, 0 floating voxels, and 0-leak dispose()', () => {
  const unionPaletteByHub = new Map(FOUR_CAPITAL_HUB_IDS.map((id) => [id, new Set()]));

  for (const entry of pack.entries) {
    const cap = ASSET_BUDGETS[entry.category];
    const scope = new ResourceScope(`scope_${entry.id}`);
    const handle = entry.buildVisual({ scope });

    assert.equal(handle.assetId, entry.id);
    assert.ok(handle.object3D && handle.object3D.isGroup === true);
    assert.equal(handle.object3D.children.length, 3);

    assert.equal(handle.craftTier, 'v2_sculpted', `${entry.id} must report v2_sculpted craftTier`);
    assert.ok(entry.budget.voxelSizeMeters <= 0.125, `${entry.id} voxelSizeMeters=${entry.budget.voxelSizeMeters} > 0.125`);

    const stats = handle.object3D.userData.voxelStats;
    assert.equal(stats.craftTier, 'v2_sculpted');
    assert.equal(stats.hasBakedAO, true, `${entry.id} must enable 26-neighbor Baked Vertex AO`);
    assert.equal(stats.prunedFloatingVoxels, 0, `${entry.id} had disconnected voxels before prune`);
    assert.equal(stats.floatingVoxelsAfterPrune, 0, `${entry.id} has floating voxels`);
    assert.equal(stats.boundsMinY, -2.5);

    const raw = inspectRawCapitalMesh(handle.object3D);
    assert.equal(raw.totalVertices, stats.vertexCount);
    assert.ok(
      raw.totalVertices >= 5500 &&
        raw.totalVertices <= 13800 &&
        raw.totalVertices <= entry.budget.declaredVertices &&
        raw.totalVertices <= cap.maxVertices,
      `${entry.id} vertexCount=${raw.totalVertices} out of Wave R4 golden band [5500, 13800]`
    );

    // 10-layer 4-side relief & >= 24 exposed colors
    assert.ok(raw.posXPlanes >= 4, `${entry.id} +X relief planes=${raw.posXPlanes} < 4`);
    assert.ok(raw.negXPlanes >= 4, `${entry.id} -X relief planes=${raw.negXPlanes} < 4`);
    assert.ok(raw.posZPlanes >= 4, `${entry.id} +Z relief planes=${raw.posZPlanes} < 4`);
    assert.ok(raw.negZPlanes >= 4, `${entry.id} -Z relief planes=${raw.negZPlanes} < 4`);
    assert.ok(raw.xDepthPlanes >= 14, `${entry.id} xDepthPlanes=${raw.xDepthPlanes} < 14`);
    assert.ok(raw.zDepthPlanes >= 14, `${entry.id} zDepthPlanes=${raw.zDepthPlanes} < 14`);
    assert.ok(raw.yElevationPlanes >= 16, `${entry.id} yElevationPlanes=${raw.yElevationPlanes} < 16`);
    assert.ok(raw.distinctColors >= 24, `${entry.id} distinctColors=${raw.distinctColors} < 24`);

    const hubColors = unionPaletteByHub.get(entry.hubPlazaMeta.hubId);
    for (const c of raw.colorSet) hubColors.add(c);

    for (const child of handle.object3D.children) {
      const bb = child.geometry.boundingBox;
      assert.ok(bb.min.x >= entry.bounds.min.x - 1e-4, `${entry.id} bb.min.x overflow`);
      assert.ok(bb.max.x <= entry.bounds.max.x + 1e-4, `${entry.id} bb.max.x overflow`);
      assert.ok(bb.min.y >= entry.bounds.min.y - 1e-4, `${entry.id} bb.min.y overflow`);
      assert.ok(bb.max.y <= entry.bounds.max.y + 1e-4, `${entry.id} bb.max.y overflow`);
      assert.ok(bb.min.z >= entry.bounds.min.z - 1e-4, `${entry.id} bb.min.z overflow`);
      assert.ok(bb.max.z <= entry.bounds.max.z + 1e-4, `${entry.id} bb.max.z overflow`);
    }

    assert.ok(scope.getStats().activeHandles > 0);
    handle.dispose();
    assert.equal(handle.disposed, true);
    assert.equal(handle.object3D.children.length, 0);
    assert.equal(scope.getStats().activeHandles, 0);
    handle.dispose();
    scope.dispose();
  }

  // Verify stark cultural color contrast across every pair of the 4 Grand Capitals
  for (let i = 0; i < FOUR_CAPITAL_HUB_IDS.length; i += 1) {
    for (let j = i + 1; j < FOUR_CAPITAL_HUB_IDS.length; j += 1) {
      const setA = unionPaletteByHub.get(FOUR_CAPITAL_HUB_IDS[i]);
      const setB = unionPaletteByHub.get(FOUR_CAPITAL_HUB_IDS[j]);
      let shared = 0;
      for (const c of setA) {
        if (setB.has(c)) shared += 1;
      }
      assert.ok(
        shared <= 2,
        `Palettes for ${FOUR_CAPITAL_HUB_IDS[i]} and ${FOUR_CAPITAL_HUB_IDS[j]} overlap too much (${shared} shared colors)`
      );
    }
  }
});
