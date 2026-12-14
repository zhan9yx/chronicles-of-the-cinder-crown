/**
 * @file tests/packs/c6/random_encounters_and_copy_audit.test.js
 * Unit test suite for Round C6 Agent 10 (`pack_c6_random_encounters_and_copy_audit`):
 * - 32 high-replayability roadside encounters, bounty stakes & narrative events
 *   (16 grounded 3D micro-voxel props/relics + 16 pure-data narrative choice graphs)
 * - Strict 2-6 character plain Chinese titles & 25-60 character crisp roadside lore
 * - 100% original IP cleanliness, 0 AI cliches, 0 raw affinity numbers
 * - Strict 4-level relative import isolation & 6-BFS zero-floating-voxel verification
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import defaultPack, {
  PACK_ID,
  RANDOM_ENCOUNTER_ENTRIES,
  filterEligibleRandomEncounters,
  pack,
} from '../../../src/content/packs/quests_factions/random_encounters_and_copy_audit/index.js';
import {
  ABILITY_KEYS,
  ASSET_BUDGETS,
  validateAssetPackDescriptor,
  validateNoSmoothPrimitives,
  validateTextHygiene,
} from '../../../src/contracts/validators.js';
import {
  FactionTerritoryBase,
  InterconnectedSagaThreadNodeBase,
  IsekaiRelicAndGuildArtifactBase,
  QuestChainGraphBase,
  WorldContentRegistry,
} from '../../../src/registry/PolymorphicBaseClasses.js';
import {
  PackLoader,
  registerIntoWorldContentRegistry,
} from '../../../src/content/packs/PackLoader.js';
import { PackRegistry } from '../../../src/content/packs/PackRegistry.js';
import { ResourceScope } from '../../../src/core/ResourceScope.js';
import { auditPackJsSource } from '../../../scripts/engineering/validate-asset-packs.mjs';
import { parseModuleImports } from '../../../scripts/engineering/scan-modules.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');
const SUBPACK_DIR = path.join(
  REPO_ROOT,
  'src/content/packs/quests_factions/random_encounters_and_copy_audit'
);

const EXTERNAL_IP_EN_REGEX =
  /\b(\u0041incrad|\u0047ithyanki|\u0049llithid|Mind\s*Flayer|\u0042eholder|Owlbear|Sword\s*Coast|Faerun|Faerûn|BG3|Baldur'?s\s*Gate|Log\s*Horizon|Overlord|Rimuru|\u0043hocobo|Moogle|Palico|Felyne|Dungeon\s*Meshi|SAO|Azeroth|Stormwind|Orgrimmar|Rathalos|Nergigante|Zinogre|Eorzea|Hydaelyn)\b/i;
const EXTERNAL_IP_ZH_REGEX =
  /\u827e恩葛朗特|\u5409斯洋基|\u593a心魔|灵吸怪|眼魔|\u5251湾|费伦|\u535a德之门|\u8bb0录的地平线|利姆鲁|\u9646行鸟|莫古力|艾露猫|猫饭|\u8ff7宫饭|刀剑神域|艾泽拉斯|暴风城|奥格瑞玛|雄火龙|雌火龙|灭尽龙|雷狼龙|艾欧泽亚|海德林/;
const AI_CLICHE_REGEX =
  /被封蜡的|没有回声的|古老命运的回响|命运的回响|无声的叹息|时间的尽头|被遗忘的回响/;
const RAW_AFFINITY_NUMBER_REGEX = /好感度?\s*[+=-]?\s*\d+|\baffinity\s*[+=-]?\s*\d+/i;

test('1. Contract & Domain Gate: pack_c6_random_encounters_and_copy_audit passes validateAssetPackDescriptor with 32 quests_factions entries', () => {
  assert.strictEqual(defaultPack, pack);
  assert.equal(pack.contractVersion, 1);
  assert.equal(pack.packId, 'pack_c6_random_encounters_and_copy_audit');
  assert.equal(PACK_ID, 'pack_c6_random_encounters_and_copy_audit');
  assert.equal(pack.packVersion, '1.0.0');
  assert.equal(pack.domain, 'quests_factions');
  assert.equal(pack.lazyLoadable, true);
  assert.equal(pack.polityIds.length, 9);
  assert.equal(pack.entries.length, 32);
  assert.equal(RANDOM_ENCOUNTER_ENTRIES.length, 32);

  const validation = validateAssetPackDescriptor(pack);
  assert.equal(
    validation.ok,
    true,
    `Expected 0 contract validation errors, got: ${JSON.stringify(validation.errors)}`
  );

  const seenIds = new Set();
  const seenRecipeIds = new Set();
  let visual3dCount = 0;
  let narrativeCount = 0;

  for (const entry of pack.entries) {
    assert.equal(entry.domain, 'quests_factions');
    assert.equal(entry.id.startsWith('c6_enc_'), true, `Invalid id prefix: ${entry.id}`);
    assert.equal(
      entry.iconRecipe.recipeId,
      `icon_${entry.id}`,
      `Invalid iconRecipe.recipeId on ${entry.id}`
    );
    assert.equal(entry.iconRecipe.recipeId.startsWith('icon_c6_enc_'), true);
    assert.equal(seenIds.has(entry.id), false);
    assert.equal(seenRecipeIds.has(entry.iconRecipe.recipeId), false);
    seenIds.add(entry.id);
    seenRecipeIds.add(entry.iconRecipe.recipeId);

    if (entry.category === 'prop' || entry.category === 'relic') {
      visual3dCount += 1;
      assert.equal(entry.bounds.min.y, 0);
      assert.ok(entry.bounds.max.y > 0.3);
      assert.equal(entry.colliders.length, 1);
      assert.equal(entry.budget.usesSmoothPrimitives, false);
    } else if (entry.category === 'narrative') {
      narrativeCount += 1;
      assert.equal(entry.budget.maxPrimitives, 0);
      assert.equal(entry.budget.declaredPrimitives, 0);
      assert.equal(entry.budget.maxVertices, 0);
      assert.equal(entry.budget.declaredVertices, 0);
      assert.equal(entry.budget.maxDrawCalls, 0);
      assert.equal(entry.budget.declaredDrawCalls, 0);
      assert.equal(entry.budget.usesSmoothPrimitives, false);
    } else {
      assert.fail(`Unexpected entry category "${entry.category}" on ${entry.id}`);
    }
  }

  assert.equal(visual3dCount, 16);
  assert.equal(narrativeCount, 16);
});

test('2. Human Naming, Crisp Lore, IP Cleanliness & Multi-Branch Encounter Template Gate across all 32 entries', () => {
  const pureHanRegex = /^[\u4e00-\u9fa5]{2,6}$/;

  for (const entry of pack.entries) {
    const nameLen = Array.from(entry.name).length;
    assert.ok(
      nameLen >= 2 && nameLen <= 6 && pureHanRegex.test(entry.name),
      `Entry ${entry.id} name "${entry.name}" (${nameLen} chars) must be 2-6 pure Chinese characters`
    );

    const loreLen = Array.from(entry.lore).length;
    assert.ok(
      loreLen >= 25 && loreLen <= 60,
      `Entry ${entry.id} lore (${loreLen} chars) must be 25-60 characters: "${entry.lore}"`
    );

    const tpl = entry.encounterTemplate;
    assert.ok(tpl && typeof tpl === 'object', `Missing encounterTemplate on ${entry.id}`);
    assert.equal(tpl.repeatable, true);
    assert.ok(Array.isArray(tpl.biomeTags) && tpl.biomeTags.length >= 1);
    assert.ok(Number.isInteger(tpl.minPartyLevel) && tpl.minPartyLevel >= 1 && tpl.minPartyLevel <= 10);
    assert.ok(Number.isInteger(tpl.cooldownDays) && tpl.cooldownDays >= 1);
    assert.ok(typeof tpl.triggerWeight === 'number' && tpl.triggerWeight > 0);
    assert.ok(
      Array.isArray(tpl.branches) && tpl.branches.length >= 3,
      `Entry ${entry.id} must declare >= 3 approach branches`
    );

    const branchAbilities = new Set();
    for (const br of tpl.branches) {
      assert.ok(br.branchId && br.labelZh && br.outcomeSummaryZh);
      assert.equal(
        ABILITY_KEYS.includes(br.checkAbility),
        true,
        `Invalid checkAbility "${br.checkAbility}" on ${entry.id}.${br.branchId}`
      );
      assert.ok(
        Number.isInteger(br.dc) && br.dc >= 10 && br.dc <= 19 && br.dc <= 21,
        `Invalid DC ${br.dc} on ${entry.id}.${br.branchId}`
      );
      assert.ok(Array.isArray(br.rewardTags) && br.rewardTags.length >= 1);
      branchAbilities.add(br.checkAbility);
    }
    assert.ok(
      branchAbilities.size >= 2,
      `Entry ${entry.id} branches should test diverse ability checks`
    );

    const fullEntryJson = JSON.stringify({
      id: entry.id,
      name: entry.name,
      nameEn: entry.nameEn,
      lore: entry.lore,
      tags: entry.tags,
      encounterTemplate: entry.encounterTemplate,
    });

    assert.equal(
      EXTERNAL_IP_EN_REGEX.test(fullEntryJson),
      false,
      `External English IP leak in ${entry.id}`
    );
    assert.equal(
      EXTERNAL_IP_ZH_REGEX.test(fullEntryJson),
      false,
      `External Chinese IP leak in ${entry.id}`
    );
    assert.equal(
      AI_CLICHE_REGEX.test(fullEntryJson),
      false,
      `AI literary cliche leak in ${entry.id}`
    );
    assert.equal(
      RAW_AFFINITY_NUMBER_REGEX.test(fullEntryJson),
      false,
      `Raw affinity number leak in ${entry.id}`
    );
  }

  const roadPool = filterEligibleRandomEncounters({
    biomeTag: 'farmland_road',
    partyLevel: 2,
    cooldownMap: { c6_enc_broken_axle_wagon: 10 },
    currentDay: 11,
  });
  assert.ok(roadPool.length >= 3);
  assert.equal(
    roadPool.some((e) => e.id === 'c6_enc_broken_axle_wagon'),
    false,
    'Cooldown entry must be filtered out until cooldownDays elapse'
  );
});

test('3. 4-Level Import Isolation & Source Hygiene Gate: auditPackJsSource reports 0 violations', () => {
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
    const relFromPacks = `quests_factions/random_encounters_and_copy_audit/${fileName}`;
    const repoRelPath = `src/content/packs/${relFromPacks}`;

    const auditErrors = auditPackJsSource(source, relFromPacks, {
      repoRoot: REPO_ROOT,
      repoRelPath,
    });
    assert.deepEqual(
      auditErrors,
      [],
      `Expected 0 auditPackJsSource errors in ${repoRelPath}, got: ${JSON.stringify(auditErrors)}`
    );

    assert.equal(validateTextHygiene(source, repoRelPath).ok, true);
    assert.equal(validateNoSmoothPrimitives(source, repoRelPath).ok, true);
    assert.equal(source.includes('\u00b7'), false);

    const parsed = parseModuleImports(source, repoRelPath, REPO_ROOT);
    for (const imp of [...parsed.staticImports, ...parsed.dynamicImports]) {
      const isSameSubpack =
        typeof imp.resolved === 'string' &&
        imp.resolved.startsWith(
          'src/content/packs/quests_factions/random_encounters_and_copy_audit/'
        );
      assert.equal(
        isSameSubpack || allowedExternalImports.has(imp.resolved),
        true,
        `Disallowed import "${imp.specifier}" (resolved "${imp.resolved}") in ${repoRelPath}`
      );
    }
  }
});

test('4. WorldContentRegistry & PackLoader Gate: registers all 32 polymorphic instances cleanly', async () => {
  const worldRegistry = new WorldContentRegistry();
  const summary = registerIntoWorldContentRegistry(pack, worldRegistry);

  assert.equal(summary.packId, 'pack_c6_random_encounters_and_copy_audit');
  assert.equal(summary.domain, 'quests_factions');
  assert.equal(summary.registeredCount, 32);

  const totalRegistered =
    worldRegistry.questChains.size +
    worldRegistry.interconnectedSagaNodes.size +
    worldRegistry.factions.size +
    worldRegistry.isekaiRelicsAndArtifacts.size;
  assert.equal(totalRegistered, 32);

  for (const quest of worldRegistry.questChains.values()) {
    assert.ok(quest instanceof QuestChainGraphBase);
    assert.ok(quest.stages.length >= 2);
    assert.ok(quest.encounterTemplate.branches.length >= 3);
  }
  for (const node of worldRegistry.interconnectedSagaNodes.values()) {
    assert.ok(node instanceof InterconnectedSagaThreadNodeBase);
    assert.equal(node.canTriggerSagaEcho({}).eligible, true);
  }
  for (const fac of worldRegistry.factions.values()) {
    assert.ok(fac instanceof FactionTerritoryBase);
    assert.ok(fac.patrolRoutes.length >= 1);
  }
  for (const rel of worldRegistry.isekaiRelicsAndArtifacts.values()) {
    assert.ok(rel instanceof IsekaiRelicAndGuildArtifactBase);
    const stats = rel.revealedTrueState.trueStats;
    assert.ok(stats.sellPriceGp <= 0.75 * stats.buyPriceGp);
    assert.ok(stats.maxEffectiveAc <= 26);
    assert.ok(stats.saveDc <= 21);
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
  const loader = new PackLoader({ registry: packRegistry, sessionId: 'test-c6-encounters' });
  const loadedRecord = await loader.loadPack(pack.packId);
  assert.equal(loadedRecord.loaded.instances.length, 32);
  loader.dispose();
  assert.equal(loader.isLoaded(pack.packId), false);
});

test('5. 3D Micro-Voxel Prop/Relic Visuals & ResourceScope Teardown Gate: 6-BFS 0 floating, grounded y=0 & leak-free dispose()', () => {
  for (const entry of pack.entries) {
    const scope = new ResourceScope({ label: `scope_${entry.id}` });
    const handle = entry.buildVisual({
      scope,
      variantSeed: 7,
      polityId: 'kingdom_morningstar',
      prosperityState: 'flourishing',
    });

    assert.equal(handle.assetId, entry.id);
    assert.equal(handle.disposed, false);
    assert.equal(handle.object3D.isObject3D, true);

    if (entry.category === 'narrative') {
      assert.equal(handle.object3D.children.length, 0);
      handle.dispose();
      assert.equal(handle.disposed, true);
      scope.dispose();
      continue;
    }

    const cap = ASSET_BUDGETS[entry.category];
    assert.equal(handle.craftTier, 'v2_sculpted');
    assert.ok(entry.budget.voxelSizeMeters <= 0.032);
    const { stats, voxelAudit } = handle.object3D.userData;
    assert.equal(stats.hasBakedAO, true);
    assert.equal(voxelAudit.floatingVoxelCount, 0, `Floating voxels in ${entry.id}`);
    assert.equal(voxelAudit.zeroFloatingVoxelsVerified, true);
    assert.ok(voxelAudit.distinctColorCount >= 5, `Expected >= 5 colors on ${entry.id}`);
    assert.equal(voxelAudit.hasBaseOrFrameRelief, true);

    assert.ok(stats.primitiveCount > 0 && stats.primitiveCount <= cap.maxPrimitives);
    assert.ok(stats.vertexCount > 0 && stats.vertexCount <= cap.maxVertices);
    assert.ok(stats.drawCallCount >= 1 && stats.drawCallCount <= cap.maxDrawCalls);

    let minMeshY = Infinity;
    for (const mesh of handle.object3D.children) {
      assert.equal(mesh.isMesh, true);
      if (mesh.geometry.boundingBox.min.y < minMeshY) {
        minMeshY = mesh.geometry.boundingBox.min.y;
      }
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
    assert.equal(minMeshY, 0, `3D encounter prop ${entry.id} must touch y = 0`);

    assert.ok(scope.getStats().activeHandles > 0);
    handle.dispose();
    assert.equal(handle.disposed, true);
    assert.equal(scope.getStats().activeHandles, 0);
    scope.dispose();
  }
});
