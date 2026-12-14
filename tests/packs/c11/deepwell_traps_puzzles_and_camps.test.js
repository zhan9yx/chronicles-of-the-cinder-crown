/**
 * @file tests/packs/c11/deepwell_traps_puzzles_and_camps.test.js
 * Comprehensive verification suite for Wave 8 Track C Round C11 Subagent 9/10
 * (`pack_c11_deepwell_traps_puzzles_and_camps`, 32 entries under `labyrinth_structures`):
 * 1. Contract, Naming & i18n Gate: 32 entries (`c11_trp_*`, `icon_c11_trp_*`), 11 traps + 11 puzzles + 10 camps,
 *    2-6 pure Chinese character names, 25-60 char lore, `validateAssetPackDescriptor`.
 * 2. AssetDiscoveryMeta Gate: all 32 entries carry valid `discoveryMeta` (`schemaVersion: 1`,
 *    `rarityTier` in `1..3`, `provenanceEligible: false`, `rewardCategory: 'life_masterwork'`,
 *    `biomeTags: ['deepwell_labyrinth', 'deepwell_safe_camp']`, `cultureTags: ['deepwell_expedition_guild']`,
 *    `blueprintEligible: false`, `companionEligible: false`, matching `i18nKey`/`i18nLoreKey`).
 * 3. Safe-House Building Gate: every `category === 'building'` entry carries complete `buildingMeta`,
 *    `doorClearWidthM >= 1.8`, `allowSubmergedBelowZero: true`, and `bounds.min.y <= -2.25`.
 * 4. Copy/IP Zero-Warning, Zero Smooth Geometry Token & 4-Level Import Isolation Gate.
 * 5. Polymorphic Instantiation, WorldContentRegistry & PackLoader Lifecycle Gate.
 * 6. 3D Micro-Voxel Precision Gate: exposed distinct material colors `>= 12`, 6-BFS `0` floating voxels,
 *    outward counter-clockwise triangle normals, strict category complexity budgets, and 0-leak `ResourceScope` disposal.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as THREE from 'three';

import defaultPack, {
  DEEPWELL_PHYSICAL_TRAP_ENTRIES,
  DEEPWELL_PUZZLE_APPARATUS_ENTRIES,
  DEEPWELL_SAFEHOUSE_AND_CAMP_ENTRIES,
  DEEPWELL_TRAPS_PUZZLES_AND_CAMPS_ENTRIES,
  PACK_ID,
  pack,
} from '../../../src/content/packs/labyrinth_structures/deepwell_traps_puzzles_and_camps/index.js';
import {
  ASSET_BUDGETS,
  validateAssetDiscoveryMeta,
  validateAssetPackDescriptor,
  validateNoSmoothPrimitives,
  validateTextHygiene,
} from '../../../src/contracts/validators.js';
import {
  ArchitecturalBuildingBase,
  IsekaiRelicAndGuildArtifactBase,
  LabyrinthInhabitedStructureBase,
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
  'src/content/packs/labyrinth_structures/deepwell_traps_puzzles_and_camps'
);

const PURE_HAN_NAME_REGEX = /^[\u4e00-\u9fa5]{2,6}$/;
const BANNED_SMOOTH_WORDS_REGEX =
  /\b(?:sphere|cylinder|cone|torus|capsule|ring|circle|lathe|tube)\b/i;

test('1. Contract, Naming & i18n Gate: 32 Deepwell traps, puzzles & camp entries pass validateAssetPackDescriptor', () => {
  assert.strictEqual(defaultPack, pack);
  assert.equal(pack.contractVersion, 1);
  assert.equal(pack.packId, 'pack_c11_deepwell_traps_puzzles_and_camps');
  assert.equal(PACK_ID, 'pack_c11_deepwell_traps_puzzles_and_camps');
  assert.equal(pack.packVersion, '1.0.0');
  assert.equal(pack.domain, 'labyrinth_structures');
  assert.equal(pack.lazyLoadable, true);
  assert.equal(pack.entries.length, 32);
  assert.equal(DEEPWELL_TRAPS_PUZZLES_AND_CAMPS_ENTRIES.length, 32);
  assert.equal(DEEPWELL_PHYSICAL_TRAP_ENTRIES.length, 11);
  assert.equal(DEEPWELL_PUZZLE_APPARATUS_ENTRIES.length, 11);
  assert.equal(DEEPWELL_SAFEHOUSE_AND_CAMP_ENTRIES.length, 10);

  const packCheck = validateAssetPackDescriptor(pack);
  assert.equal(
    packCheck.ok,
    true,
    `Pack contract validation failed: ${JSON.stringify(packCheck.errors, null, 2)}`
  );

  const seenIds = new Set();
  const seenNames = new Set();
  const seenRecipes = new Set();
  let buildingCount = 0;

  for (const entry of pack.entries) {
    assert.ok(entry.id.startsWith('c11_trp_'), `Entry id must start with c11_trp_: ${entry.id}`);
    assert.ok(!seenIds.has(entry.id), `Duplicate id: ${entry.id}`);
    seenIds.add(entry.id);

    assert.ok(
      PURE_HAN_NAME_REGEX.test(entry.name),
      `entry.name "${entry.name}" (${entry.id}) must be strictly 2-6 pure Chinese characters`
    );
    assert.ok(!seenNames.has(entry.name), `Duplicate entry.name: ${entry.name}`);
    seenNames.add(entry.name);

    assert.equal(
      BANNED_SMOOTH_WORDS_REGEX.test(entry.nameEn),
      false,
      `Smooth word forbidden in nameEn "${entry.nameEn}" (${entry.id})`
    );
    assert.equal(
      BANNED_SMOOTH_WORDS_REGEX.test(entry.id),
      false,
      `Smooth word forbidden in id "${entry.id}"`
    );

    const loreLen = [...entry.lore].length;
    assert.ok(
      loreLen >= 25 && loreLen <= 60,
      `entry.lore length ${loreLen} out of [25, 60] on ${entry.id}: "${entry.lore}"`
    );

    assert.equal(entry.domain, 'labyrinth_structures');
    assert.equal(entry.i18nKey, `pack.c11.labyrinth_structures.${entry.id}.name`);
    assert.equal(entry.i18nLoreKey, `pack.c11.labyrinth_structures.${entry.id}.lore`);
    assert.equal(entry.iconRecipe.recipeId, `icon_${entry.id}`);
    assert.ok(entry.iconRecipe.recipeId.startsWith('icon_c11_trp_'));
    assert.ok(!seenRecipes.has(entry.iconRecipe.recipeId));
    seenRecipes.add(entry.iconRecipe.recipeId);

    assert.equal(entry.usesSmoothPrimitives, false);
    assert.equal(entry.geometryMode, 'greedy_micro_voxel');

    if (entry.category === 'building') {
      buildingCount += 1;
      assert.equal(entry.allowSubmergedBelowZero, true);
      assert.ok(
        entry.bounds.min.y <= -2.25,
        `Building ${entry.id} bounds.min.y (${entry.bounds.min.y}) must reach <= -2.25m`
      );
      assert.ok(entry.buildingMeta, `Missing buildingMeta on ${entry.id}`);
      assert.ok(
        entry.buildingMeta.doorClearWidthM >= 1.8,
        `Building ${entry.id} doorClearWidthM (${entry.buildingMeta.doorClearWidthM}) must be >= 1.8m`
      );
      assert.equal(entry.buildingMeta.zeroFloatingVoxelsVerified, true);
      assert.ok(entry.buildingMeta.floors.length >= 1);
      assert.ok(entry.buildingMeta.colliders.length >= 5);
      assert.ok(entry.buildingMeta.portals.length >= 1);
    } else {
      assert.equal(entry.bounds.min.y, 0);
    }

    assert.equal(validateTextHygiene(entry, entry.id).ok, true);
    assert.equal(validateNoSmoothPrimitives(entry, entry.id).ok, true);
  }

  assert.equal(buildingCount, 5);
});

test('2. AssetDiscoveryMeta Gate: all 32 entries carry compliant C11 discoveryMeta with zero core-adjudicated fields', () => {
  for (const entry of pack.entries) {
    const dm = entry.discoveryMeta;
    assert.ok(dm && typeof dm === 'object', `Missing discoveryMeta on ${entry.id}`);
    const check = validateAssetDiscoveryMeta(dm, `${entry.id}.discoveryMeta`);
    assert.equal(check.ok, true, JSON.stringify(check.errors));

    assert.equal(dm.schemaVersion, 1);
    assert.ok([1, 2, 3].includes(dm.rarityTier), `Invalid rarityTier ${dm.rarityTier} on ${entry.id}`);
    assert.equal(dm.provenanceEligible, false);
    assert.equal(dm.rewardCategory, 'life_masterwork');
    assert.ok(typeof dm.familyId === 'string' && dm.familyId.length > 0);
    assert.equal(dm.variantId, entry.id);
    assert.ok(typeof dm.appearanceSignature === 'string' && dm.appearanceSignature.length > 0);
    assert.deepEqual(dm.biomeTags, ['deepwell_labyrinth', 'deepwell_safe_camp']);
    assert.deepEqual(dm.cultureTags, ['deepwell_expedition_guild']);
    assert.equal(dm.blueprintEligible, false);
    assert.equal(dm.companionEligible, false);
    assert.equal(dm.i18nKey, entry.i18nKey);
    assert.equal(dm.i18nLoreKey, entry.i18nLoreKey);
  }
});

test('3. Source Hygiene, Copy/IP Zero-Warning, Zero Smooth Tokens & 4-Level Import Isolation Gate', () => {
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

    assert.equal(
      BANNED_SMOOTH_WORDS_REGEX.test(source),
      false,
      `Forbidden smooth geometry word found in ${relPath}`
    );

    const parsed = parseModuleImports(source, relPath, REPO_ROOT);
    for (const imp of [...parsed.staticImports, ...parsed.dynamicImports]) {
      const spec = imp.specifier;
      if (spec.startsWith('./')) {
        assert.ok(
          files.includes(spec.slice(2)),
          `Local import ${spec} in ${file} must stay within deepwell_traps_puzzles_and_camps/`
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

test('4. Polymorphic Instantiation, WorldContentRegistry & PackLoader Lifecycle Gate', async () => {
  const baseClassMap = {
    LabyrinthInhabitedStructureBase,
    ArchitecturalBuildingBase,
    IsekaiRelicAndGuildArtifactBase,
  };

  for (const entry of pack.entries) {
    const inst = entry.createInstance();
    const ExpectedBase = baseClassMap[entry.baseClass];
    assert.ok(ExpectedBase, `Unexpected baseClass ${entry.baseClass}`);
    assert.ok(inst instanceof ExpectedBase, `${entry.id} must inherit ${entry.baseClass}`);
    assert.equal(inst.id, entry.id);
    assert.equal(inst.i18nKey, entry.i18nKey);
    assert.deepEqual(inst.discoveryMeta.biomeTags, ['deepwell_labyrinth', 'deepwell_safe_camp']);
  }

  const worldReg = new WorldContentRegistry();
  const regSummary = registerIntoWorldContentRegistry(pack, worldReg);
  assert.equal(regSummary.registeredCount, 32);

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
  const loader = new PackLoader({ registry: packReg, sessionId: 'test-c11-deepwell-traps' });
  const loadedRecord = await loader.loadPack(pack.packId);
  assert.equal(loadedRecord.loaded.instances.length, 32);
  loader.dispose();
  assert.equal(loader.isLoaded(pack.packId), false);
});

test('5. 3D Micro-Voxel Precision Gate: >= 12 Exposed Colors, 6-BFS 0 Floating, Outward Normals, Budgets & Leak-Free Dispose', () => {
  for (const entry of pack.entries) {
    // Verify headless visual handle + ResourceScope cleanup
    const headlessScope = new ResourceScope({ label: `headless_${entry.id}` });
    const headlessHandle = entry.buildVisual({ scope: headlessScope });
    assert.equal(headlessHandle.assetId, entry.id);
    assert.equal(headlessHandle.disposed, false);
    assert.ok(headlessScope.getStats().activeHandles > 0);
    headlessScope.dispose();
    assert.equal(headlessHandle.disposed, true);
    assert.equal(headlessScope.getStats().activeHandles, 0);

    // Verify live THREE.Group BufferGeometry mesh build, outward winding & GPU disposal
    const threeScope = new ResourceScope({ label: `three_${entry.id}` });
    const handle = entry.buildVisual({ THREE, scope: threeScope });
    assert.ok(handle.object3D instanceof THREE.Group);

    const ud = handle.object3D.userData;
    const cap = ASSET_BUDGETS[entry.category];

    assert.equal(handle.craftTier, 'v2_sculpted');
    assert.equal(ud.craftTier, 'v2_sculpted');
    assert.equal(ud.hasBakedAO, true);
    if (entry.category === 'building') {
      assert.ok(entry.budget.voxelSizeMeters <= 0.125);
      assert.ok(ud.vertexCount >= 2400 && ud.vertexCount <= 18000);
    } else {
      assert.ok(entry.budget.voxelSizeMeters <= 0.035);
      assert.ok(ud.vertexCount >= 420 && ud.vertexCount <= 6000);
    }

    assert.equal(ud.floatingVoxelCount, 0, `${entry.id} has unsupported floating voxels`);
    assert.equal(ud.zeroFloatingVoxelsVerified, true);
    assert.ok(
      ud.distinctColors >= 12,
      `${entry.id} exposed only ${ud.distinctColors} distinct colors (expected >= 12)`
    );

    if (entry.category === 'building') {
      assert.ok(
        ud.computedBounds.min.y <= -2.25,
        `Building ${entry.id} voxel skirt min.y (${ud.computedBounds.min.y}) must be <= -2.25m`
      );
    } else {
      assert.equal(ud.computedBounds.min.y, 0, `Prop/relic ${entry.id} must rest on y = 0`);
    }

    assert.ok(
      ud.primitiveCount > 0 && ud.primitiveCount <= cap.maxPrimitives,
      `${entry.id} primitiveCount ${ud.primitiveCount} exceeds ${entry.category} cap ${cap.maxPrimitives}`
    );
    assert.ok(
      ud.vertexCount > 0 && ud.vertexCount <= cap.maxVertices,
      `${entry.id} vertexCount ${ud.vertexCount} exceeds ${entry.category} cap ${cap.maxVertices}`
    );
    assert.ok(
      ud.drawCallCount >= 1 && ud.drawCallCount <= cap.maxDrawCalls,
      `${entry.id} drawCallCount ${ud.drawCallCount} exceeds ${entry.category} cap ${cap.maxDrawCalls}`
    );

    // Outward triangle normal audit across every generated mesh
    for (const mesh of handle.object3D.children) {
      const pos = mesh.geometry.attributes.position.array;
      const nrm = mesh.geometry.attributes.normal.array;
      const idx = mesh.geometry.index.array;
      for (let t = 0; t < idx.length; t += 3) {
        const i0 = idx[t] * 3;
        const i1 = idx[t + 1] * 3;
        const i2 = idx[t + 2] * 3;
        const ux = pos[i1] - pos[i0];
        const uy = pos[i1 + 1] - pos[i0 + 1];
        const uz = pos[i1 + 2] - pos[i0 + 2];
        const vx = pos[i2] - pos[i0];
        const vy = pos[i2 + 1] - pos[i0 + 1];
        const vz = pos[i2 + 2] - pos[i0 + 2];
        const cx = uy * vz - uz * vy;
        const cy = uz * vx - ux * vz;
        const cz = ux * vy - uy * vx;
        const dot = cx * nrm[i0] + cy * nrm[i0 + 1] + cz * nrm[i0 + 2];
        assert.ok(dot > 0, `Inward or degenerate triangle normal on ${entry.id}`);
      }
    }

    assert.ok(threeScope.getStats().activeHandles > 0);
    handle.dispose();
    threeScope.dispose();
    assert.equal(threeScope.getStats().activeHandles, 0);
  }
});
