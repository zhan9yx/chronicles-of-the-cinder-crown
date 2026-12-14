/**
 * @file tests/packs/c8/guild_commissions_and_chronicles_and_zero_warn.test.js
 * Verification suite for Wave 8 Round C8 Agent 10:
 * - Task A: Zero-Error & Zero-Warning verification across all 19 cleaned C1-C6 historical
 *   pack files AND all packs registered in `src/content/packs/manifest.json` via
 *   `scanSourceForCopyAndIp` (`scripts/engineering/check-copy-and-ip.mjs`)
 * - Task B: Full contract, i18nKey, 4-level import isolation, 6-BFS 3D micro-voxel geometry,
 *   3-path slow-life charter resolutions, and WorldContentRegistry verification for the
 *   10th C8 pack `pack_c8_guild_commissions_and_chronicles` (24 entries, `domain: 'quests_factions'`)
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
const PACKS_DIR = path.join(REPO_ROOT, 'src/content/packs');
const MANIFEST_PATH = path.join(PACKS_DIR, 'manifest.json');
const SUBPACK_DIR = path.join(
  PACKS_DIR,
  'quests_factions/guild_commissions_and_chronicles'
);

const NINETEEN_CLEANED_HISTORICAL_FILES = Object.freeze([
  'src/content/packs/culinary_tableware/c5CulinarySpecs.js',
  'src/content/packs/culinary_tableware/index.js',
  'src/content/packs/cultures/astral_order_scriptorium_sanctuary/index.js',
  'src/content/packs/cultures/clockwork_grand_orrery_foundry/attireToolsDishesAndQuest.js',
  'src/content/packs/cultures/commonwealth_copperanvil/copperanvilCatalog.js',
  'src/content/packs/cultures/concord_emerald_bough/emeraldBoughAssets.js',
  'src/content/packs/cultures/copperanvil_deepforge_railworks/deepforgeCatalog.js',
  'src/content/packs/cultures/greyharbor_shipyard_admiralty/admiraltyEntries.js',
  'src/content/packs/cultures/kingdom_greyharbor_south/greyharborEntries.js',
  'src/content/packs/cultures/neutral_astral_monastic_order/index.js',
  'src/content/packs/cultures/pelagic_coral_sanctuary_regatta/regattaFestivalAndVoyage.js',
  'src/content/packs/cultures/pelagic_eight_isles/pelagicAttireArmsAndFeast.js',
  'src/content/packs/flora/floraSculpts.js',
  'src/content/packs/furnishings/index.js',
  'src/content/packs/quests_factions/questsAndSagaData.js',
  'src/content/packs/quests_factions/random_encounters_and_copy_audit/narrativeEncounterEntries.js',
  'src/content/packs/relics_artifacts/relicsArtifactsData.js',
  'src/content/packs/wardrobe/garmentCatalog.js',
  'src/content/packs/weapons_tools/catalogSpecs.js',
]);

function collectOwnPackJsFiles(dirAbs) {
  const out = [];
  if (!fs.existsSync(dirAbs)) return out;
  for (const entry of fs.readdirSync(dirAbs, { withFileTypes: true })) {
    if (entry.name.startsWith('.')) continue;
    const full = path.join(dirAbs, entry.name);
    if (entry.isFile() && (entry.name.endsWith('.js') || entry.name.endsWith('.mjs'))) {
      out.push(full);
    } else if (entry.isDirectory() && !fs.existsSync(path.join(full, 'index.js'))) {
      out.push(...collectOwnPackJsFiles(full));
    }
  }
  return out.sort();
}

test('1. Zero-Warning Historical Cleanup Gate: scanSourceForCopyAndIp reports 0 errors & 0 warnings across all 19 cleaned files, all manifest.json packs, and pack_c8_guild_commissions_and_chronicles', () => {
  const auditedAbsSet = new Set();

  for (const relPath of NINETEEN_CLEANED_HISTORICAL_FILES) {
    const abs = path.join(REPO_ROOT, relPath);
    assert.equal(fs.existsSync(abs), true, `Missing cleaned file: ${relPath}`);
    auditedAbsSet.add(abs);
  }

  const manifest = JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf8'));
  assert.ok(Array.isArray(manifest.packs) && manifest.packs.length >= 60);
  for (const item of manifest.packs) {
    if (item.enabled === false) continue;
    const indexAbs = path.resolve(PACKS_DIR, item.modulePath || item.path);
    const packDirAbs = path.dirname(indexAbs);
    for (const jsAbs of collectOwnPackJsFiles(packDirAbs)) {
      auditedAbsSet.add(jsAbs);
    }
  }

  for (const jsAbs of collectOwnPackJsFiles(SUBPACK_DIR)) {
    auditedAbsSet.add(jsAbs);
  }

  const allIssues = [];
  for (const abs of Array.from(auditedAbsSet).sort()) {
    const rel = path.relative(REPO_ROOT, abs).split(path.sep).join('/');
    const content = fs.readFileSync(abs, 'utf8');
    const issues = scanSourceForCopyAndIp(content, rel);
    if (issues.length > 0) {
      allIssues.push(...issues);
    }
  }

  const errors = allIssues.filter((x) => x.severity === 'error');
  const warnings = allIssues.filter((x) => x.severity === 'warn');

  assert.deepEqual(
    errors,
    [],
    `Expected 0 copy/IP errors, found: ${JSON.stringify(errors)}`
  );
  assert.deepEqual(
    warnings,
    [],
    `Expected 0 copy/IP warnings across all 19 cleaned files and registered packs, found: ${JSON.stringify(warnings)}`
  );
});

test('2. Contract, Domain, i18nKey & Human Copy Gate: pack_c8_guild_commissions_and_chronicles passes validateAssetPackDescriptor with 24 entries', () => {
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

test('3. 4-Level Import Isolation & Static Source Hygiene Gate across pack_c8_guild_commissions_and_chronicles', () => {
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
    const relFromPacks = `quests_factions/guild_commissions_and_chronicles/${fileName}`;
    const repoRelPath = `src/content/packs/${relFromPacks}`;

    const auditErrors = auditPackJsSource(source, relFromPacks, {
      repoRoot: REPO_ROOT,
      repoRelPath,
    });
    assert.deepEqual(auditErrors, [], `Violations in ${repoRelPath}: ${JSON.stringify(auditErrors)}`);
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

test('4. 12 Grounded 3D Micro-Voxel Props/Relics & 12 Multi-Solution Slow-Life Charters Gate', () => {
  const rawAffinityRegex = /好感度?\s*[+=-]?\s*\d+|\baffinity\s*[+=-]?\s*\d+/i;

  for (const entry of COMMISSION_PROP_AND_RELIC_ENTRIES) {
    assert.equal(entry.bounds.min.y, 0);
    const scope = new ResourceScope({ label: `scope_${entry.id}` });
    const handle = entry.buildVisual({ scope });
    const { stats, voxelAudit } = handle.object3D.userData;
    const cap = ASSET_BUDGETS[entry.category];

    assert.equal(voxelAudit.floatingVoxelCount, 0, `${entry.id} has floating voxels`);
    assert.equal(voxelAudit.zeroFloatingVoxelsVerified, true);
    assert.ok(voxelAudit.distinctColorCount >= 6);
    assert.ok(stats.primitiveCount > 0 && stats.primitiveCount <= cap.maxPrimitives);
    assert.ok(stats.vertexCount > 0 && stats.vertexCount <= cap.maxVertices);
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

test('5. WorldContentRegistry & PackLoader Gate: registers all 24 polymorphic instances cleanly', async () => {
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
