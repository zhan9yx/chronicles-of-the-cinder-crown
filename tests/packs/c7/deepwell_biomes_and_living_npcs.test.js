/**
 * @file tests/packs/c7/deepwell_biomes_and_living_npcs.test.js
 * Verification suite for Wave 7 Round C7 Agent 10 (`pack_c7_deepwell_biomes_and_living_npcs`):
 * - 48 entries under domain `labyrinth_structures` (`c7_dw_*`, `icon_c7_dw_*`)
 * - Stable `i18nKey` / `i18nLoreKey`, 2-6 char human names, 25-60 char lore
 * - 0 errors and 0 warnings in `scanSourceForCopyAndIp` (`check-copy-and-ip.mjs`) & `auditPackJsSource`
 * - 24 Deepwell 3D micro-voxel strata & safe-zone camps covering Floors 1..100, >= 10 colors,
 *   6-BFS 0 floating voxels, doorClearWidthM >= 1.6m on buildings, leak-free dispose()
 * - 24 "People-First, Incident-Second" living household/caravan/guild encounters with all 3
 *   mandatory resolution paths (`nonviolent_social`, `life_skill`, `combat_tactical`)
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import defaultPack, {
  DEEPWELL_AND_LIVING_NPC_ENTRIES,
  DEEPWELL_BIOME_WONDER_ENTRIES,
  DEEPWELL_SAFE_CAMP_ENTRIES,
  LIVING_NPC_ENCOUNTER_ENTRIES,
  PACK_ID,
  pack,
  resolveDeepwellStrataForFloor,
} from '../../../src/content/packs/labyrinth_structures/deepwell_biomes_and_living_npcs/index.js';
import {
  ASSET_BUDGETS,
  validateAssetPackDescriptor,
  validateNoSmoothPrimitives,
  validateTextHygiene,
} from '../../../src/contracts/validators.js';
import {
  InterconnectedSagaThreadNodeBase,
  LabyrinthInhabitedStructureBase,
  QuestChainGraphBase,
  SubterraneanStratumBiomeBase,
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
  'src/content/packs/labyrinth_structures/deepwell_biomes_and_living_npcs'
);

const RAW_AFFINITY_NUMBER_REGEX = /好感度?\s*[+=-]?\s*\d+|\baffinity\s*[+=-]?\s*\d+/i;

test('1. Contract, i18nKey & Human Copy Gate: 48 entries pass validateAssetPackDescriptor with 2-6 char names and 25-60 char lore', () => {
  assert.strictEqual(defaultPack, pack);
  assert.equal(pack.contractVersion, 1);
  assert.equal(pack.packId, 'pack_c7_deepwell_biomes_and_living_npcs');
  assert.equal(PACK_ID, 'pack_c7_deepwell_biomes_and_living_npcs');
  assert.equal(pack.packVersion, '1.0.0');
  assert.equal(pack.domain, 'labyrinth_structures');
  assert.equal(pack.lazyLoadable, true);
  assert.equal(pack.entries.length, 48);
  assert.equal(DEEPWELL_AND_LIVING_NPC_ENTRIES.length, 48);
  assert.equal(DEEPWELL_BIOME_WONDER_ENTRIES.length, 18);
  assert.equal(DEEPWELL_SAFE_CAMP_ENTRIES.length, 6);
  assert.equal(LIVING_NPC_ENCOUNTER_ENTRIES.length, 24);

  const validation = validateAssetPackDescriptor(pack);
  assert.equal(
    validation.ok,
    true,
    `Expected 0 contract validation errors, got: ${JSON.stringify(validation.errors)}`
  );

  const pureHan2To6 = /^[\u4e00-\u9fa5]{2,6}$/;
  const seenIds = new Set();
  const seenRecipes = new Set();

  for (const entry of pack.entries) {
    assert.equal(entry.domain, 'labyrinth_structures');
    assert.equal(entry.id.startsWith('c7_dw_'), true, `Invalid id prefix: ${entry.id}`);
    assert.equal(entry.iconRecipe.recipeId, `icon_${entry.id}`);
    assert.equal(entry.iconRecipe.recipeId.startsWith('icon_c7_dw_'), true);
    assert.equal(
      entry.i18nKey,
      `pack.c7.labyrinth_structures.${entry.id}.name`,
      `Invalid i18nKey on ${entry.id}`
    );
    assert.equal(
      entry.i18nLoreKey,
      `pack.c7.labyrinth_structures.${entry.id}.lore`,
      `Invalid i18nLoreKey on ${entry.id}`
    );

    assert.equal(seenIds.has(entry.id), false);
    assert.equal(seenRecipes.has(entry.iconRecipe.recipeId), false);
    seenIds.add(entry.id);
    seenRecipes.add(entry.iconRecipe.recipeId);

    const nameLen = Array.from(entry.name).length;
    assert.ok(
      nameLen >= 2 && nameLen <= 6 && pureHan2To6.test(entry.name),
      `Entry ${entry.id} name "${entry.name}" (${nameLen}) must be 2-6 pure Chinese characters`
    );

    const loreLen = Array.from(entry.lore).length;
    assert.ok(
      loreLen >= 25 && loreLen <= 60,
      `Entry ${entry.id} lore (${loreLen}) must be 25-60 chars: "${entry.lore}"`
    );
  }
});

test('2. Source Hygiene, 4-Level Import Isolation & check-copy-and-ip Strict Zero-Error/Zero-Warning Gate', () => {
  const files = fs
    .readdirSync(SUBPACK_DIR)
    .filter((f) => f.endsWith('.js'))
    .sort();
  assert.ok(files.length >= 4);

  const allowedExternalImports = new Set([
    'src/registry/PolymorphicBaseClasses.js',
    'src/contracts/validators.js',
    'src/core/VoxelCraftKernel.js',
  ]);

  for (const fileName of files) {
    const absPath = path.join(SUBPACK_DIR, fileName);
    const source = fs.readFileSync(absPath, 'utf8');
    const relFromPacks = `labyrinth_structures/deepwell_biomes_and_living_npcs/${fileName}`;
    const repoRelPath = `src/content/packs/${relFromPacks}`;

    const auditErrors = auditPackJsSource(source, relFromPacks, {
      repoRoot: REPO_ROOT,
      repoRelPath,
    });
    assert.deepEqual(
      auditErrors,
      [],
      `Expected 0 auditPackJsSource violations in ${repoRelPath}, got: ${JSON.stringify(auditErrors)}`
    );

    const copyIpIssues = scanSourceForCopyAndIp(source, repoRelPath);
    assert.deepEqual(
      copyIpIssues,
      [],
      `Expected 0 errors and 0 warnings from check-copy-and-ip in ${repoRelPath}, got: ${JSON.stringify(copyIpIssues)}`
    );

    assert.equal(validateTextHygiene(source, repoRelPath).ok, true);
    assert.equal(validateNoSmoothPrimitives(source, repoRelPath).ok, true);
    assert.equal(source.includes('\u00b7'), false);
    assert.equal(/\bmithril\b/i.test(source), false, `${repoRelPath} must use Veinsilver instead of \u004dithril`);

    const parsed = parseModuleImports(source, repoRelPath, REPO_ROOT);
    for (const imp of [...parsed.staticImports, ...parsed.dynamicImports]) {
      const isSameSubpack =
        typeof imp.resolved === 'string' &&
        imp.resolved.startsWith(
          'src/content/packs/labyrinth_structures/deepwell_biomes_and_living_npcs/'
        );
      assert.equal(
        isSameSubpack || allowedExternalImports.has(imp.resolved),
        true,
        `Disallowed import "${imp.specifier}" (resolved "${imp.resolved}") in ${repoRelPath}`
      );
    }
  }
});

test('3. Deepwell Floors 1..100 Full Coverage, Safe-Zone Building Clear Doorways & >=10 Color 3D Micro-Voxel Geometry Gate', () => {
  for (let floor = 1; floor <= 100; floor += 1) {
    const resolved = resolveDeepwellStrataForFloor(floor);
    assert.ok(
      resolved.biomes.length >= 1,
      `Deepwell floor ${floor} is not covered by any heterogeneous biome stratum`
    );
  }

  for (const camp of DEEPWELL_SAFE_CAMP_ENTRIES) {
    assert.equal(camp.category, 'building');
    assert.equal(camp.allowSubmergedBelowZero, true);
    assert.ok(camp.bounds.min.y <= -2.4, `Safe camp ${camp.id} skirt must reach <= -2.4m`);
    assert.ok(camp.buildingMeta.doorClearWidthM >= 1.6);
    assert.equal(camp.buildingMeta.zeroFloatingVoxelsVerified, true);
    assert.ok(camp.buildingMeta.floors.length >= 1);
    assert.ok(camp.buildingMeta.portals.length >= 1);
    assert.ok(camp.buildingMeta.colliders.length >= 5);
  }

  const visualEntries = [...DEEPWELL_BIOME_WONDER_ENTRIES, ...DEEPWELL_SAFE_CAMP_ENTRIES];
  for (const entry of visualEntries) {
    const scope = new ResourceScope({ label: `scope_${entry.id}` });
    const handle = entry.buildVisual({ scope, prosperityState: 'flourishing' });

    assert.equal(handle.assetId, entry.id);
    assert.equal(handle.disposed, false);
    const { stats, voxelAudit } = handle.object3D.userData;
    const cap = ASSET_BUDGETS[entry.category];

    assert.equal(voxelAudit.floatingVoxelCount, 0, `${entry.id} has floating voxels`);
    assert.equal(voxelAudit.zeroFloatingVoxelsVerified, true);
    assert.ok(
      voxelAudit.distinctColorCount >= 10,
      `Expected >= 10 distinct colors on ${entry.id}, got ${voxelAudit.distinctColorCount}`
    );

    assert.ok(stats.primitiveCount > 0 && stats.primitiveCount <= cap.maxPrimitives);
    assert.ok(stats.vertexCount > 0 && stats.vertexCount <= cap.maxVertices);
    assert.ok(stats.drawCallCount >= 1 && stats.drawCallCount <= cap.maxDrawCalls);

    if (entry.category === 'biome_wonder') {
      assert.equal(entry.bounds.min.y, 0);
    }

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

    assert.ok(scope.getStats().activeHandles > 0);
    handle.dispose();
    assert.equal(handle.disposed, true);
    assert.equal(scope.getStats().activeHandles, 0);
    scope.dispose();
  }
});

test('4. People-First Living NPC Household/Caravan/Guild Encounters & 3-Path Resolution Gate across all 24 entries', () => {
  const validGroupKinds = new Set(['family', 'caravan', 'guild_crew']);
  const seenGroupKinds = new Set();

  for (const entry of LIVING_NPC_ENCOUNTER_ENTRIES) {
    assert.equal(entry.category, 'narrative');
    const meta = entry.livingNpcEncounterMeta;
    assert.ok(meta && typeof meta === 'object', `Missing livingNpcEncounterMeta on ${entry.id}`);
    assert.equal(meta.designPrinciple, 'people_first_incident_second');

    const ag = meta.actorGroup;
    assert.ok(ag.groupId && ag.dailyRoutineHook && ag.livelihoodPressure);
    const groupNameLen = Array.from(ag.groupNameZh).length;
    assert.ok(
      groupNameLen >= 4 && groupNameLen <= 10,
      `groupNameZh "${ag.groupNameZh}" (${groupNameLen}) must be <= 10 chars`
    );
    assert.equal(validGroupKinds.has(ag.groupKind), true);
    seenGroupKinds.add(ag.groupKind);
    assert.ok(Array.isArray(ag.members) && ag.members.length >= 2);
    for (const m of ag.members) {
      assert.ok(m.roleZh && m.givenNameZh && m.professionTag && m.personalityTrait);
    }

    assert.ok(
      meta.causalIncident &&
        meta.causalIncident.incidentId &&
        meta.causalIncident.triggerSummaryZh &&
        meta.causalIncident.stakesZh
    );

    assert.ok(Array.isArray(meta.resolutions) && meta.resolutions.length >= 3);
    const approachTypes = new Set();
    for (const res of meta.resolutions) {
      approachTypes.add(res.approachType);
      const labelLen = Array.from(res.labelZh).length;
      assert.ok(
        labelLen >= 4 && labelLen <= 14,
        `Resolution labelZh "${res.labelZh}" (${labelLen}) on ${entry.id} must be 4-14 chars`
      );
      assert.ok(res.requiredSkillOrStat.length >= 1);
      assert.ok(
        Number.isInteger(res.dc) && res.dc >= 10 && res.dc <= 18,
        `Resolution dc (${res.dc}) on ${entry.id} must be in 10..18`
      );
      const outcomeLen = Array.from(res.causalOutcomeZh).length;
      assert.ok(
        outcomeLen >= 20 && outcomeLen <= 45,
        `causalOutcomeZh (${outcomeLen}) on ${entry.id} must be 20-45 chars: "${res.causalOutcomeZh}"`
      );
      assert.equal(
        RAW_AFFINITY_NUMBER_REGEX.test(res.causalOutcomeZh),
        false,
        `Raw affinity number leak in ${entry.id}`
      );
      assert.ok(Array.isArray(res.worldStateFlagsSet) && res.worldStateFlagsSet.length >= 1);
    }

    assert.equal(approachTypes.has('nonviolent_social'), true, `${entry.id} missing nonviolent_social`);
    assert.equal(approachTypes.has('life_skill'), true, `${entry.id} missing life_skill`);
    assert.equal(approachTypes.has('combat_tactical'), true, `${entry.id} missing combat_tactical`);

    const navHandle = entry.buildVisual({});
    assert.equal(navHandle.object3D.children.length, 0);
    navHandle.dispose();
    assert.equal(navHandle.disposed, true);
  }

  assert.deepEqual([...seenGroupKinds].sort(), ['caravan', 'family', 'guild_crew']);
});

test('5. WorldContentRegistry & PackLoader Gate: registers all 48 polymorphic instances cleanly', async () => {
  const worldRegistry = new WorldContentRegistry();
  const summary = registerIntoWorldContentRegistry(pack, worldRegistry);

  assert.equal(summary.packId, 'pack_c7_deepwell_biomes_and_living_npcs');
  assert.equal(summary.domain, 'labyrinth_structures');
  assert.equal(summary.registeredCount, 48);

  assert.equal(worldRegistry.subterraneanStrataBiomes.size, 18);
  assert.equal(worldRegistry.labyrinthInhabitedStructures.size, 6);
  assert.equal(
    worldRegistry.questChains.size + worldRegistry.interconnectedSagaNodes.size,
    24
  );

  for (const b of worldRegistry.subterraneanStrataBiomes.values()) {
    assert.ok(b instanceof SubterraneanStratumBiomeBase);
    const light = b.resolveSubterraneanLightingAt(4, -6, 42);
    assert.ok(Number.isFinite(light.ambientLux));
    assert.ok(Array.isArray(b.deepwellFloorBand) && b.deepwellFloorBand.length === 2);
  }
  for (const s of worldRegistry.labyrinthInhabitedStructures.values()) {
    assert.ok(s instanceof LabyrinthInhabitedStructureBase);
    assert.ok(s.foundationSkirtDepthM >= 2.4);
  }
  for (const q of worldRegistry.questChains.values()) {
    assert.ok(q instanceof QuestChainGraphBase);
    assert.ok(q.livingNpcEncounterMeta.resolutions.length >= 3);
  }
  for (const n of worldRegistry.interconnectedSagaNodes.values()) {
    assert.ok(n instanceof InterconnectedSagaThreadNodeBase);
    assert.equal(n.canTriggerSagaEcho({}).eligible, true);
  }

  const packRegistry = new PackRegistry({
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
  const loader = new PackLoader({ registry: packRegistry, sessionId: 'test-c7-deepwell' });
  const loadedRecord = await loader.loadPack(pack.packId);
  assert.equal(loadedRecord.loaded.instances.length, 48);
  loader.dispose();
  assert.equal(loader.isLoaded(pack.packId), false);
});
