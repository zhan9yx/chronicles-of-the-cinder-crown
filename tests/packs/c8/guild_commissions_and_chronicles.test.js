/**
 * @file tests/packs/c8/guild_commissions_and_chronicles.test.js
 * Verification suite for Wave 8 Round C8 Agent 10 & Resculpt Wave R2-09a
 * (`pack_c8_guild_commissions_and_chronicles`, 24 entries, `domain: 'quests_factions'`):
 * - 12 V2 sculpted 3D guild charter desks, chronicle racks, ticker boards, caravan pass caskets,
 *   workshop assay scales, octagonal bronze fishery tide chimes (`fish` bucket <= 0.018m), & steles
 *   (`craftTier: 'v2_sculpted'`, `hasBakedAO: true`, 700 - 2,600v golden band).
 * - 12 slow-life merchant long-term charters & craft supply multi-solution commissions (3 paths each).
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import defaultPack, {
  COMMISSION_NARRATIVE_ENTRIES,
  COMMISSION_PROP_AND_RELIC_ENTRIES,
  GUILD_COMMISSIONS_AND_CHRONICLES_ENTRIES,
  PACK_ID,
  pack,
} from '../../../src/content/packs/quests_factions/guild_commissions_and_chronicles/index.js';
import {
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
import { scanSourceForCopyAndIp } from '../../../scripts/engineering/check-copy-and-ip.mjs';
import { parseModuleImports } from '../../../scripts/engineering/scan-modules.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');
const SUBPACK_DIR = path.join(
  REPO_ROOT,
  'src/content/packs/quests_factions/guild_commissions_and_chronicles'
);

test('1. Contract, Domain, i18nKey & Human Copy Gate: pack_c8_guild_commissions_and_chronicles passes validateAssetPackDescriptor with 24 entries', () => {
  assert.strictEqual(defaultPack, pack);
  assert.equal(pack.contractVersion, 1);
  assert.equal(pack.packId, 'pack_c8_guild_commissions_and_chronicles');
  assert.equal(PACK_ID, 'pack_c8_guild_commissions_and_chronicles');
  assert.equal(pack.packVersion, '1.0.0');
  assert.equal(pack.domain, 'quests_factions');
  assert.equal(pack.lazyLoadable, true);
  assert.equal(pack.entries.length, 24);
  assert.equal(GUILD_COMMISSIONS_AND_CHRONICLES_ENTRIES.length, 24);
  assert.equal(COMMISSION_PROP_AND_RELIC_ENTRIES.length, 12);
  assert.equal(COMMISSION_NARRATIVE_ENTRIES.length, 12);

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
    assert.equal(entry.domain, 'quests_factions');
    assert.equal(entry.id.startsWith('c8_chr_'), true, `Invalid id prefix: ${entry.id}`);
    assert.equal(entry.iconRecipe.recipeId, `icon_${entry.id}`);
    assert.equal(entry.iconRecipe.recipeId.startsWith('icon_c8_chr_'), true);
    assert.equal(entry.i18nKey, `pack.c8.quests_factions.${entry.id}.name`);
    assert.equal(entry.i18nLoreKey, `pack.c8.quests_factions.${entry.id}.lore`);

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

test('2. 4-Level Import Isolation, Copy/IP Zero-Warn & Static Source Hygiene Gate across pack_c8_guild_commissions_and_chronicles', () => {
  const files = fs
    .readdirSync(SUBPACK_DIR)
    .filter((f) => f.endsWith('.js'))
    .sort();
  assert.equal(files.length, 4);

  const allowedExternalImports = new Set([
    'src/registry/PolymorphicBaseClasses.js',
    'src/contracts/validators.js',
    'src/core/VoxelCraftKernel.js',
  ]);

  for (const fileName of files) {
    const absPath = path.join(SUBPACK_DIR, fileName);
    const source = fs.readFileSync(absPath, 'utf8');
    const relFromPacks = `quests_factions/guild_commissions_and_chronicles/${fileName}`;
    const repoRelPath = `src/content/packs/${relFromPacks}`;

    const auditErrors = auditPackJsSource(source, relFromPacks, {
      repoRoot: REPO_ROOT,
      repoRelPath,
    });
    assert.deepEqual(auditErrors, [], `Violations in ${repoRelPath}: ${JSON.stringify(auditErrors)}`);
    assert.deepEqual(scanSourceForCopyAndIp(source, repoRelPath), []);
    assert.equal(validateTextHygiene(source, repoRelPath).ok, true);
    assert.equal(validateNoSmoothPrimitives(source, repoRelPath).ok, true);
    assert.equal(source.includes('\u00b7'), false);
    assert.equal(/\bmithril\b/i.test(source), false);

    const parsed = parseModuleImports(source, repoRelPath, REPO_ROOT);
    for (const imp of [...parsed.staticImports, ...parsed.dynamicImports]) {
      const isSameSubpack =
        typeof imp.resolved === 'string' &&
        imp.resolved.startsWith(
          'src/content/packs/quests_factions/guild_commissions_and_chronicles/'
        );
      assert.equal(
        isSameSubpack || allowedExternalImports.has(imp.resolved),
        true,
        `Disallowed import "${imp.specifier}" (resolved "${imp.resolved}") in ${repoRelPath}`
      );
    }
  }
});

test('3. 12 V2 Sculpted 3D Micro-Voxel Props/Relics (Baked AO, 700-2600v, fish-bucket <=0.018m) & 12 Multi-Solution Charters Gate', () => {
  const rawAffinityRegex = /好感度?\s*[+=-]?\s*\d+|\baffinity\s*[+=-]?\s*\d+/i;

  for (const entry of COMMISSION_PROP_AND_RELIC_ENTRIES) {
    assert.equal(entry.bounds.min.y, 0);
    assert.ok(
      entry.budget.voxelSizeMeters >= 0.012 && entry.budget.voxelSizeMeters <= 0.032,
      `${entry.id} voxelSizeMeters=${entry.budget.voxelSizeMeters} outside [0.012, 0.032]`
    );
    if (entry.id.includes('fish') || entry.tags.some((t) => t.includes('fish'))) {
      const longestDim = Math.max(
        entry.bounds.max.x - entry.bounds.min.x,
        entry.bounds.max.y - entry.bounds.min.y,
        entry.bounds.max.z - entry.bounds.min.z
      );
      assert.ok(entry.budget.voxelSizeMeters <= 0.018, `${entry.id} must satisfy fish bucket <= 0.018m`);
      assert.ok(longestDim <= 0.85, `${entry.id} longestDim=${longestDim} must satisfy <= 0.85m`);
    }

    const scope = new ResourceScope({ label: `scope_${entry.id}` });
    const handle = entry.buildVisual({ scope });
    const { stats, voxelAudit } = handle.object3D.userData;
    const cap = ASSET_BUDGETS[entry.category];

    assert.equal(handle.craftTier, 'v2_sculpted');
    assert.equal(stats.hasBakedAO, true);
    assert.equal(voxelAudit.floatingVoxelCount, 0, `${entry.id} has floating voxels`);
    assert.equal(voxelAudit.zeroFloatingVoxelsVerified, true);
    assert.ok(voxelAudit.distinctColorCount >= 6);
    assert.ok(stats.primitiveCount > 0 && stats.primitiveCount <= cap.maxPrimitives);
    assert.ok(
      stats.vertexCount >= 700 && stats.vertexCount <= 2650 && stats.vertexCount <= cap.maxVertices,
      `${entry.id} vertexCount=${stats.vertexCount} out of golden band [700, 2650]`
    );
    assert.ok(stats.drawCallCount >= 1 && stats.drawCallCount <= cap.maxDrawCalls);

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
        assert.ok(dot > 0, `Inward normal on ${entry.id}`);
      }
    }

    assert.ok(scope.getStats().activeHandles > 0);
    handle.dispose();
    assert.equal(handle.disposed, true);
    assert.equal(scope.getStats().activeHandles, 0);
    scope.dispose();
  }

  for (const entry of COMMISSION_NARRATIVE_ENTRIES) {
    assert.equal(entry.category, 'narrative');
    const meta = entry.commissionCharterMeta;
    assert.ok(meta && Array.isArray(meta.resolutions) && meta.resolutions.length === 3);
    const approaches = new Set();
    for (const res of meta.resolutions) {
      approaches.add(res.approachType);
      const labelLen = Array.from(res.labelZh).length;
      assert.ok(
        labelLen >= 4 && labelLen <= 13,
        `labelZh "${res.labelZh}" (${labelLen}) on ${entry.id} must be <= 13 chars`
      );
      assert.ok(Number.isInteger(res.dc) && res.dc >= 10 && res.dc <= 18);
      assert.equal(rawAffinityRegex.test(res.outcomeZh), false);
    }
    assert.deepEqual(
      [...approaches].sort(),
      ['escort_logistics', 'life_skill', 'nonviolent_social']
    );
  }
});

test('4. WorldContentRegistry & PackLoader Gate: registers all 24 polymorphic instances cleanly', async () => {
  const worldRegistry = new WorldContentRegistry();
  const summary = registerIntoWorldContentRegistry(pack, worldRegistry);

  assert.equal(summary.packId, 'pack_c8_guild_commissions_and_chronicles');
  assert.equal(summary.domain, 'quests_factions');
  assert.equal(summary.registeredCount, 24);

  const totalRegistered =
    worldRegistry.questChains.size +
    worldRegistry.interconnectedSagaNodes.size +
    worldRegistry.factions.size +
    worldRegistry.isekaiRelicsAndArtifacts.size;
  assert.equal(totalRegistered, 24);

  for (const q of worldRegistry.questChains.values()) {
    assert.ok(q instanceof QuestChainGraphBase);
  }
  for (const n of worldRegistry.interconnectedSagaNodes.values()) {
    assert.ok(n instanceof InterconnectedSagaThreadNodeBase);
  }
  for (const f of worldRegistry.factions.values()) {
    assert.ok(f instanceof FactionTerritoryBase);
  }
  for (const r of worldRegistry.isekaiRelicsAndArtifacts.values()) {
    assert.ok(r instanceof IsekaiRelicAndGuildArtifactBase);
    const st = r.revealedTrueState.trueStats;
    assert.ok(st.sellPriceGp <= 0.75 * st.buyPriceGp);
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
  const loader = new PackLoader({ registry: packRegistry, sessionId: 'test-c8-chronicles' });
  const loadedRecord = await loader.loadPack(pack.packId);
  assert.equal(loadedRecord.loaded.instances.length, 24);
  loader.dispose();
  assert.equal(loader.isLoaded(pack.packId), false);
});
