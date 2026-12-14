/**
 * @file tests/packs/c9/world_event_and_estate_blueprints.test.js
 * Comprehensive verification suite for Wave 8 Round C9 / Wave R4-07 V2 Resculpt
 * (`pack_c9_world_event_and_estate_blueprints`, 28 entries under `settlement_layouts`):
 * 1. Contract & Descriptor Gate: 28 entries (`c9_blp_*`, `icon_c9_blp_*`), 2-6 pure Han char names,
 *    25-60 char lore, top-level `i18nKey` / `i18nLoreKey`, `validateAssetPackDescriptor`.
 * 2. AssetDiscoveryMeta Gate: all 28 entries carry valid `discoveryMeta` (`schemaVersion: 1`,
 *    `blueprintEligible: true`, `companionEligible: false`, `rewardCategory: 'life_masterwork'`,
 *    zero core-adjudicated fields).
 * 3. Plot-Local PortableBlueprint Gate (A-P07): all 28 entries carry `plotBlueprint` passing
 *    `validatePlotLocalDocument` (`coordinateSpace: 'plot_local'`, `gridSizeM: 0.5`,
 *    `excludesLiveAssets: true`, zero hardcoded world coordinates, zero live-asset fields),
 *    and correctly reject injected world coords / live assets when tested negatively.
 * 4. Source Hygiene, Copy/IP & Import Isolation Gate: 0 errors & 0 warnings in
 *    `scanSourceForCopyAndIp` and `auditPackJsSource`, 4-level relative imports strictly isolated.
 * 5. Polymorphic Instantiation, Registry & PackLoader Lifecycle Gate.
 * 6. Wave R4 V2 3D Micro-Voxel Relief (`voxelSizeMeters <= 0.120m`, `v2_sculpted`, `hasBakedAO`,
 *    `4500..13500` golden vertex band), -2.25m Anti-Float Foundation, 6-BFS Zero Floating Voxels,
 *    >= 22 Distinct Colors, >= 1.8m x 2.8m Door Clearance, Complexity Budget & 0-Leak Dispose Gate.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as THREE from 'three';

import defaultPack, {
  ESTATE_AND_BRANCH_ENTRIES,
  PACK_ID,
  RENEWAL_AND_FESTIVAL_ENTRIES,
  WORLD_EVENT_AND_ESTATE_BLUEPRINT_ENTRIES,
  pack,
} from '../../../src/content/packs/settlement_layouts/world_event_and_estate_blueprints/index.js';
import {
  ASSET_BUDGETS,
  validateAssetDiscoveryMeta,
  validateAssetPackDescriptor,
  validateNoSmoothPrimitives,
  validatePlotLocalDocument,
  validateTextHygiene,
} from '../../../src/contracts/validators.js';
import {
  ArchitecturalBuildingBase,
  ArchitecturalMassingAndDecayBase,
  LeasablePremisesArchetypeBase,
  SettlementLayoutPlannerBase,
  WorldContentRegistry,
} from '../../../src/registry/PolymorphicBaseClasses.js';
import {
  PackLoader,
  registerIntoWorldContentRegistry,
} from '../../../src/content/packs/PackLoader.js';
import { PackRegistry } from '../../../src/content/packs/PackRegistry.js';
import { ResourceScope } from '../../../src/core/ResourceScope.js';
import { auditPackJsSource } from '../../../scripts/engineering/validate-asset-packs.mjs';
import { scanSourceForCopyAndIp } from '../../../scripts/engineering/check-copy-and-ip.mjs';
import { parseModuleImports } from '../../../scripts/engineering/scan-modules.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');
const SUBPACK_DIR = path.join(
  REPO_ROOT,
  'src/content/packs/settlement_layouts/world_event_and_estate_blueprints'
);

const PURE_HAN_NAME_REGEX = /^[\u4e00-\u9fa5]{2,6}$/;
const FORBIDDEN_WORLD_COORD_KEYS = [
  'worldOrigin',
  'worldPos',
  'worldPosition',
  'worldTransform',
  'worldX',
  'worldY',
  'worldZ',
  'spawnWorldPos',
];

test('1. Contract, Naming & i18n Gate: 28 blueprint & renewal entries pass validateAssetPackDescriptor', () => {
  assert.strictEqual(defaultPack, pack);
  assert.equal(pack.contractVersion, 1);
  assert.equal(pack.packId, 'pack_c9_world_event_and_estate_blueprints');
  assert.equal(PACK_ID, 'pack_c9_world_event_and_estate_blueprints');
  assert.equal(pack.packVersion, '1.0.0');
  assert.equal(pack.domain, 'settlement_layouts');
  assert.equal(pack.lazyLoadable, true);
  assert.equal(pack.entries.length, 28);
  assert.equal(WORLD_EVENT_AND_ESTATE_BLUEPRINT_ENTRIES.length, 28);
  assert.equal(ESTATE_AND_BRANCH_ENTRIES.length, 18);
  assert.equal(RENEWAL_AND_FESTIVAL_ENTRIES.length, 10);

  const packCheck = validateAssetPackDescriptor(pack);
  assert.equal(
    packCheck.ok,
    true,
    `Pack validation failed: ${JSON.stringify(packCheck.errors, null, 2)}`
  );

  const seenIds = new Set();
  const seenNames = new Set();
  const seenRecipes = new Set();
  const groupCounts = {
    pastoral_estate_manor: 0,
    commercial_branch_shop: 0,
    portable_expedition_camp: 0,
    postwar_reconstruction_renewal: 0,
    grand_festival_renewal: 0,
  };

  for (const entry of pack.entries) {
    assert.ok(entry.id.startsWith('c9_blp_'), `Entry id must start with c9_blp_: ${entry.id}`);
    assert.ok(!seenIds.has(entry.id), `Duplicate id: ${entry.id}`);
    seenIds.add(entry.id);

    assert.ok(
      PURE_HAN_NAME_REGEX.test(entry.name),
      `entry.name "${entry.name}" (${entry.id}) must be 2-6 pure Chinese characters`
    );
    assert.ok(!seenNames.has(entry.name), `Duplicate entry.name: ${entry.name}`);
    seenNames.add(entry.name);

    const loreLen = [...entry.lore].length;
    assert.ok(
      loreLen >= 25 && loreLen <= 60,
      `entry.lore length ${loreLen} out of [25, 60] for ${entry.id}: "${entry.lore}"`
    );

    assert.equal(entry.domain, 'settlement_layouts');
    assert.ok(
      entry.category === 'building' || entry.category === 'complex',
      `Unexpected category ${entry.category} on ${entry.id}`
    );
    assert.equal(entry.i18nKey, `pack.c9.settlement_layouts.${entry.id}.name`);
    assert.equal(entry.i18nLoreKey, `pack.c9.settlement_layouts.${entry.id}.lore`);
    assert.equal(entry.iconRecipe.recipeId, `icon_${entry.id}`);
    assert.ok(entry.iconRecipe.recipeId.startsWith('icon_c9_blp_'));
    assert.ok(!seenRecipes.has(entry.iconRecipe.recipeId));
    seenRecipes.add(entry.iconRecipe.recipeId);

    assert.equal(entry.allowSubmergedBelowZero, true);
    assert.equal(entry.usesSmoothPrimitives, false);
    assert.equal(entry.geometryMode, 'greedy_micro_voxel');
    assert.ok(
      entry.budget.voxelSizeMeters >= 0.10 && entry.budget.voxelSizeMeters <= 0.120,
      `${entry.id} voxelSizeMeters ${entry.budget.voxelSizeMeters} must be in [0.10, 0.120]`
    );
    assert.ok(entry.buildingMeta.doorClearWidthM >= 1.8);
    assert.ok(entry.buildingMeta.doorClearHeightM >= 2.8);
    assert.equal(entry.buildingMeta.zeroFloatingVoxelsVerified, true);

    const g = entry.buildingMeta.blueprintGroup;
    assert.ok(Object.prototype.hasOwnProperty.call(groupCounts, g), `Unknown blueprintGroup: ${g}`);
    groupCounts[g] += 1;

    assert.equal(validateTextHygiene(entry, entry.id).ok, true);
    assert.equal(validateNoSmoothPrimitives(entry, entry.id).ok, true);
  }

  assert.deepEqual(groupCounts, {
    pastoral_estate_manor: 6,
    commercial_branch_shop: 8,
    portable_expedition_camp: 4,
    postwar_reconstruction_renewal: 5,
    grand_festival_renewal: 5,
  });
});

test('2. AssetDiscoveryMeta & Plot-Local PortableBlueprint Gate (A-P07 & A-P08)', () => {
  for (const entry of pack.entries) {
    assert.ok(entry.discoveryMeta, `Missing discoveryMeta on ${entry.id}`);
    const dmRes = validateAssetDiscoveryMeta(entry.discoveryMeta, `${entry.id}.discoveryMeta`);
    assert.equal(dmRes.ok, true, JSON.stringify(dmRes.errors));
    assert.equal(entry.discoveryMeta.schemaVersion, 1);
    assert.equal(entry.discoveryMeta.blueprintEligible, true);
    assert.equal(entry.discoveryMeta.companionEligible, false);
    assert.equal(entry.discoveryMeta.provenanceEligible, true);
    assert.equal(entry.discoveryMeta.rewardCategory, 'life_masterwork');
    assert.ok([2, 3, 4].includes(entry.discoveryMeta.rarityTier));
    assert.equal(entry.discoveryMeta.i18nKey, entry.i18nKey);
    assert.equal(entry.discoveryMeta.i18nLoreKey, entry.i18nLoreKey);

    assert.ok(entry.plotBlueprint, `Missing plotBlueprint on ${entry.id}`);
    const bpRes = validatePlotLocalDocument(entry.plotBlueprint, `${entry.id}.plotBlueprint`);
    assert.equal(bpRes.ok, true, JSON.stringify(bpRes.errors));
    assert.equal(entry.plotBlueprint.coordinateSpace, 'plot_local');
    assert.equal(entry.plotBlueprint.gridSizeM, 0.5);
    assert.equal(entry.plotBlueprint.excludesLiveAssets, true);
    assert.equal(entry.plotBlueprint.blueprintId, `bp_${entry.id}`);
    assert.ok(entry.plotBlueprint.buildings.length >= 1);
    assert.ok(entry.plotBlueprint.furnishings.length >= 3);

    // Recursive scan confirming zero forbidden world-coordinate keys anywhere on entry
    const scanNoWorldKeys = (obj, p) => {
      if (!obj || typeof obj !== 'object') return;
      if (Array.isArray(obj)) {
        obj.forEach((v, idx) => scanNoWorldKeys(v, `${p}[${idx}]`));
        return;
      }
      for (const [k, v] of Object.entries(obj)) {
        assert.ok(
          !FORBIDDEN_WORLD_COORD_KEYS.includes(k),
          `Forbidden hardcoded world coordinate key "${k}" at ${p}.${k}`
        );
        scanNoWorldKeys(v, `${p}.${k}`);
      }
    };
    scanNoWorldKeys(entry.plotBlueprint, `${entry.id}.plotBlueprint`);
  }

  // Negative check: injecting worldOrigin or live goldGp must fail validatePlotLocalDocument
  const sampleBp = pack.entries[0].plotBlueprint;
  assert.equal(validatePlotLocalDocument({ ...sampleBp, worldOrigin: { x: 100, y: 0, z: 200 } }).ok, false);
  assert.equal(validatePlotLocalDocument({ ...sampleBp, goldGp: 500 }).ok, false);
});

test('3. Source Hygiene, Copy/IP Zero-Warning Gate & 4-Level Import Isolation', () => {
  const files = fs
    .readdirSync(SUBPACK_DIR)
    .filter((f) => f.endsWith('.js'))
    .sort();
  assert.equal(files.length, 4);

  const allowedExternal = new Set([
    '../../../../registry/PolymorphicBaseClasses.js',
    '../../../../contracts/validators.js',
    '../../../../core/VoxelCraftKernel.js',
  ]);

  for (const file of files) {
    const fullPath = path.join(SUBPACK_DIR, file);
    const relPath = path.relative(REPO_ROOT, fullPath);
    const source = fs.readFileSync(fullPath, 'utf8');

    const packAuditErrors = auditPackJsSource(source, relPath);
    assert.deepEqual(packAuditErrors, [], `auditPackJsSource failed on ${relPath}`);

    const copyFindings = scanSourceForCopyAndIp(source, relPath);
    assert.deepEqual(
      copyFindings,
      [],
      `Copy/IP audit produced errors or warnings in ${relPath}: ${JSON.stringify(copyFindings)}`
    );

    const parsed = parseModuleImports(source, relPath, REPO_ROOT);
    for (const imp of [...parsed.staticImports, ...parsed.dynamicImports]) {
      const spec = imp.specifier;
      if (spec.startsWith('./')) {
        assert.ok(
          files.includes(spec.slice(2)),
          `Local import ${spec} in ${file} must stay within world_event_and_estate_blueprints/`
        );
      } else {
        assert.ok(
          allowedExternal.has(spec),
          `Disallowed external import "${spec}" in ${relPath}`
        );
      }
    }
  }
});

test('4. Polymorphic Instantiation, WorldContentRegistry & PackLoader Lifecycle', async () => {
  const baseClassMap = {
    ArchitecturalBuildingBase,
    ArchitecturalMassingAndDecayBase,
    LeasablePremisesArchetypeBase,
    SettlementLayoutPlannerBase,
  };

  for (const entry of pack.entries) {
    const inst = entry.createInstance();
    const ExpectedBase = baseClassMap[entry.baseClass];
    assert.ok(ExpectedBase, `Unexpected baseClass ${entry.baseClass}`);
    assert.ok(
      inst instanceof ExpectedBase,
      `${entry.id} instance must inherit ${entry.baseClass}`
    );
    assert.equal(inst.id, entry.id);
    assert.equal(inst.plotBlueprint.coordinateSpace, 'plot_local');
    assert.equal(inst.discoveryMeta.blueprintEligible, true);
  }

  const worldReg = new WorldContentRegistry();
  const regSummary = registerIntoWorldContentRegistry(pack, worldReg);
  assert.equal(regSummary.registeredCount, 28);

  const packReg = new PackRegistry({
    manifest: {
      schemaVersion: 1,
      contractVersion: 1,
      packs: [
        {
          packId: pack.packId,
          domain: pack.domain,
          packVersion: pack.packVersion,
          loader: async () => ({ pack, default: pack }),
        },
      ],
    },
  });
  const loader = new PackLoader({ registry: packReg, sessionId: 'test-c9-blueprints' });
  const loadedRecord = await loader.loadPack(pack.packId);
  assert.equal(loadedRecord.loaded.instances.length, 28);
  loader.dispose();
  assert.equal(loader.isLoaded(pack.packId), false);
});

test('5. Wave R4 V2 3D Micro-Voxel Relief, Baked AO, >= 22 Distinct Colors, -2.25m Foundation, 6-BFS 0 Floating & Leak-Free Dispose', () => {
  for (const entry of pack.entries) {
    // Verify headless V2 craft handle (`check-asset-craft.mjs` path)
    const headlessScope = new ResourceScope(`headless_${entry.id}`);
    const handle = entry.buildVisual({ scope: headlessScope, lodLevel: 0 });
    assert.equal(handle.craftTier, 'v2_sculpted', `${entry.id} headless handle must be v2_sculpted`);
    assert.equal(handle.stats.hasBakedAO, true, `${entry.id} headless handle must carry Baked Vertex AO`);
    assert.ok(headlessScope.getStats().activeHandles > 0);
    headlessScope.dispose();
    assert.equal(headlessScope.getStats().activeHandles, 0);

    // Verify Three.js Group path (`THREE` + `ResourceScope`)
    const scope = new ResourceScope(`test_${entry.id}`);
    const root = entry.buildVisual({ THREE, scope });
    assert.ok(root instanceof THREE.Group, `${entry.id} must return a THREE.Group`);
    assert.equal(root.craftTier, 'v2_sculpted');
    assert.equal(root.userData.hasBakedAO, true);

    const stats = root.userData.voxelStats;
    assert.ok(stats, `Missing voxelStats on ${entry.id}`);
    assert.equal(stats.prePruneFloatingVoxels, 0, `${entry.id} sculpted unsupported floating voxels`);
    assert.equal(stats.prunedFloatingVoxels, 0, `${entry.id} required floating voxel pruning`);
    assert.equal(stats.floatingVoxelsAfterPrune, 0, `${entry.id} still has floating voxels`);

    assert.ok(
      stats.distinctColors >= 22,
      `${entry.id} exposed only ${stats.distinctColors} distinct colors (expected >= 22)`
    );
    assert.ok(
      stats.boundsMinY <= -2.25,
      `${entry.id} foundation skirt min.y (${stats.boundsMinY}) must reach <= -2.25m`
    );
    assert.ok(
      stats.boundsMaxY >= 3.5,
      `${entry.id} height max.y (${stats.boundsMaxY}) too shallow`
    );

    const budget =
      entry.category === 'complex'
        ? ASSET_BUDGETS.complex
        : ASSET_BUDGETS.building;

    assert.ok(
      stats.drawCalls >= 1 && stats.drawCalls <= budget.maxDrawCalls,
      `${entry.id} drawCalls ${stats.drawCalls} exceeds budget ${budget.maxDrawCalls}`
    );
    assert.ok(
      stats.totalVertices >= 4500 && stats.totalVertices <= 13500 && stats.totalVertices <= budget.maxVertices,
      `${entry.id} vertices ${stats.totalVertices} must sit in [4500, 13500] golden V2 band (budget max ${budget.maxVertices})`
    );

    assert.ok(scope.getStats().activeHandles > 0);
    scope.dispose();
    assert.equal(
      scope.getStats().activeHandles,
      0,
      `ResourceScope leaked GPU handles on ${entry.id}`
    );
  }
});
