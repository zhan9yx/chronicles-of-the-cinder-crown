/**
 * @file tests/packs/c6/ip_and_human_copy_audit.test.js
 * Repository-wide C1-C6 De-AI Human Copywriting, 100% Original IP Cleanliness,
 * Contract Compliance & Static Source Hygiene Automated Audit Gate.
 *
 * Dynamically discovers:
 * - Every pack registered in `src/content/packs/manifest.json`
 * - Every `src/content/packs/<domain>/<subpack>/index.js` (including all `pack_c6_*` packs)
 *   already written to disk (skipping incomplete directories whose `index.js` is not yet
 *   written while parallel subagents are mid-flight, and automatically covering all 50 packs
 *   once written/registered).
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

import {
  validateAssetPackDescriptor,
  validateTextHygiene,
} from '../../../src/contracts/validators.js';
import { auditPackJsSource } from '../../../scripts/engineering/validate-asset-packs.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');
const PACKS_DIR = path.join(REPO_ROOT, 'src/content/packs');
const MANIFEST_PATH = path.join(PACKS_DIR, 'manifest.json');
const OWN_C6_INDEX = path.join(
  PACKS_DIR,
  'quests_factions/random_encounters_and_copy_audit/index.js'
);

export const EXTERNAL_IP_EN_BLACKLIST =
  /\b(\u0041incrad|\u0047ithyanki|\u0049llithid|Mind\s*Flayer|\u0042eholder|Owlbear|Sword\s*Coast|Faerun|Faerûn|BG3|Baldur'?s\s*Gate|Log\s*Horizon|Overlord|Rimuru|\u0043hocobo|Moogle|Palico|Felyne|Dungeon\s*Meshi|SAO|Azeroth|Stormwind|Orgrimmar|Rathalos|Nergigante|Zinogre|Eorzea|Hydaelyn)\b/i;

export const EXTERNAL_IP_ZH_BLACKLIST =
  /\u827e恩葛朗特|\u5409斯洋基|\u593a心魔|灵吸怪|眼魔|\u5251湾|费伦|\u535a德之门|\u8bb0录的地平线|利姆鲁|\u9646行鸟|莫古力|艾露猫|猫饭|\u8ff7宫饭|刀剑神域|艾泽拉斯|暴风城|奥格瑞玛|雄火龙|雌火龙|灭尽龙|雷狼龙|艾欧泽亚|海德林/;

export const AI_LITERARY_CLICHE_BLACKLIST =
  /被封蜡的|没有回声的|古老命运的回响|命运的回响|无声的叹息|时间的尽头|被遗忘的回响/;

function toPosix(p) {
  return p.split(path.sep).join('/');
}

function collectPackOwnJsFiles(packDirAbs) {
  const out = [];
  if (!fs.existsSync(packDirAbs)) return out;
  for (const d of fs.readdirSync(packDirAbs, { withFileTypes: true })) {
    if (d.name.startsWith('.')) continue;
    const full = path.join(packDirAbs, d.name);
    if (d.isFile() && (d.name.endsWith('.js') || d.name.endsWith('.mjs'))) {
      out.push(full);
    } else if (d.isDirectory()) {
      if (!fs.existsSync(path.join(full, 'index.js'))) {
        out.push(...collectPackOwnJsFiles(full));
      }
    }
  }
  return out.sort();
}

function discoverCandidateSubpackIndexes(packsDir) {
  const found = [];
  for (const domainEntry of fs.readdirSync(packsDir, { withFileTypes: true })) {
    if (!domainEntry.isDirectory() || domainEntry.name.startsWith('.')) continue;
    const domainDir = path.join(packsDir, domainEntry.name);
    const domainIndex = path.join(domainDir, 'index.js');
    if (fs.existsSync(domainIndex)) {
      found.push(domainIndex);
    }
    for (const subEntry of fs.readdirSync(domainDir, { withFileTypes: true })) {
      if (!subEntry.isDirectory() || subEntry.name.startsWith('.')) continue;
      const subIndex = path.join(domainDir, subEntry.name, 'index.js');
      if (fs.existsSync(subIndex)) {
        found.push(subIndex);
      }
    }
  }
  return found.sort();
}

async function loadAllDiscoveredPacks() {
  const manifest = JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf8'));
  const manifestIndexPaths = new Set();
  const discoveredRecords = [];
  const seenIndexPaths = new Set();

  for (const item of manifest.packs || []) {
    if (item.enabled === false) continue;
    const modRel = item.modulePath || item.path;
    const indexAbs = path.resolve(PACKS_DIR, modRel);
    manifestIndexPaths.add(indexAbs);
  }

  const mandatoryIndexes = new Set([...manifestIndexPaths, OWN_C6_INDEX]);
  const allCandidateIndexes = new Set([
    ...mandatoryIndexes,
    ...discoverCandidateSubpackIndexes(PACKS_DIR),
  ]);

  for (const indexAbs of Array.from(allCandidateIndexes).sort()) {
    if (seenIndexPaths.has(indexAbs)) continue;
    seenIndexPaths.add(indexAbs);
    const isMandatory = mandatoryIndexes.has(indexAbs);

    if (!fs.existsSync(indexAbs)) {
      if (isMandatory) {
        throw new Error(`Mandatory pack entry missing on disk: ${indexAbs}`);
      }
      continue;
    }

    let mod;
    try {
      mod = await import(pathToFileURL(indexAbs).href);
    } catch (err) {
      if (isMandatory) {
        throw err;
      }
      // Skip incomplete sibling C6 folder if a parallel subagent is still mid-write
      continue;
    }

    const pack = mod?.pack || mod?.default;
    if (!pack || typeof pack !== 'object' || typeof pack.packId !== 'string') {
      if (isMandatory) {
        throw new Error(`Invalid pack export in ${indexAbs}`);
      }
      continue;
    }

    const packDirAbs = path.dirname(indexAbs);
    const jsFilesAbs = collectPackOwnJsFiles(packDirAbs);
    discoveredRecords.push({
      packId: pack.packId,
      pack,
      indexAbs,
      packDirAbs,
      jsFilesAbs,
      isMandatory,
    });
  }

  return discoveredRecords;
}

const DISCOVERED_PACKS_PROMISE = loadAllDiscoveredPacks();

test('1. Zero External IP Proper Nouns Gate across all discovered C1-C6 pack sources & entries', async (t) => {
  const records = await DISCOVERED_PACKS_PROMISE;
  const totalEntries = records.reduce((sum, r) => sum + (r.pack.entries?.length || 0), 0);
  t.diagnostic(
    `Auditing ${records.length} discovered C1-C6 packs (${totalEntries} total asset entries) for external IP cleanliness`
  );
  assert.ok(records.length >= 70, `Expected >= 70 discovered C1-C8 packs, got ${records.length}`);
  assert.ok(totalEntries >= 1649, `Expected >= 1649 total C1-C8 assets, got ${totalEntries}`);
  assert.equal(
    records.some((r) => r.packId === 'pack_c6_random_encounters_and_copy_audit'),
    true
  );

  const violations = [];
  for (const rec of records) {
    // 1A. Scan every raw JS source file in the pack with ZERO exemptions
    for (const fileAbs of rec.jsFilesAbs) {
      const rel = toPosix(path.relative(REPO_ROOT, fileAbs));
      const scannableSrc = fs.readFileSync(fileAbs, 'utf8');
      const enHit = scannableSrc.match(EXTERNAL_IP_EN_BLACKLIST);
      if (enHit) {
        violations.push(`${rel}: forbidden external English IP noun "${enHit[0]}"`);
      }
      const zhHit = scannableSrc.match(EXTERNAL_IP_ZH_BLACKLIST);
      if (zhHit) {
        violations.push(`${rel}: forbidden external Chinese IP noun "${zhHit[0]}"`);
      }
    }

    // 1B. Scan every entry descriptor payload (ZERO exemptions on any Round C6 pack!)
    for (const entry of rec.pack.entries || []) {
      let payload = JSON.stringify({
        id: entry.id,
        name: entry.name,
        nameEn: entry.nameEn,
        lore: entry.lore,
        tags: entry.tags,
        encounterTemplate: entry.encounterTemplate ?? null,
      });

      const enHit = payload.match(EXTERNAL_IP_EN_BLACKLIST);
      if (enHit) {
        violations.push(`${rec.packId}/${entry.id}: forbidden English IP term "${enHit[0]}"`);
      }
      const zhHit = payload.match(EXTERNAL_IP_ZH_BLACKLIST);
      if (zhHit) {
        violations.push(`${rec.packId}/${entry.id}: forbidden Chinese IP term "${zhHit[0]}"`);
      }
    }
  }

  assert.deepEqual(
    violations,
    [],
    `Expected 0 external IP proper noun hits across C1-C6 packs, found:\n${violations.join('\n')}`
  );
});

test('2. Zero AI Literary Cliches Gate across all discovered C1-C6 pack sources & entries', async () => {
  const records = await DISCOVERED_PACKS_PROMISE;
  const violations = [];

  for (const rec of records) {
    for (const fileAbs of rec.jsFilesAbs) {
      const rel = toPosix(path.relative(REPO_ROOT, fileAbs));
      const src = fs.readFileSync(fileAbs, 'utf8');
      const hit = src.match(AI_LITERARY_CLICHE_BLACKLIST);
      if (hit) {
        violations.push(`${rel}: forbidden AI literary cliche "${hit[0]}"`);
      }
    }

    for (const entry of rec.pack.entries || []) {
      const textBlob = `${entry.name || ''} ${entry.lore || ''}`;
      const hit = textBlob.match(AI_LITERARY_CLICHE_BLACKLIST);
      if (hit) {
        violations.push(`${rec.packId}/${entry.id}: forbidden AI literary cliche "${hit[0]}"`);
      }
    }
  }

  assert.deepEqual(
    violations,
    [],
    `Expected 0 AI literary cliche hits across C1-C6 packs, found:\n${violations.join('\n')}`
  );
});

test('3. Round C6 (pack_c6_*) 2-6 Char Human Short-Name & 25-60 Char Crisp Lore Gate + C1-C5 <= 24 Char Cap', async (t) => {
  const records = await DISCOVERED_PACKS_PROMISE;
  const c6Packs = records.filter((r) => /^pack_c([6-9]|[1-9][0-9])_/.test(r.packId));
  t.diagnostic(`Auditing ${c6Packs.length} Round C6 packs for 2-6 char short names and 25-60 char lore`);
  assert.ok(c6Packs.length >= 1, 'At least pack_c6_random_encounters_and_copy_audit must be audited');

  const violations = [];

  for (const rec of records) {
    const isC6 = /^pack_c([6-9]|[1-9][0-9])_/.test(rec.packId);
    for (const entry of rec.pack.entries || []) {
      const nameChars = Array.from(String(entry.name || '').trim()).length;
      const loreChars = Array.from(String(entry.lore || '').trim()).length;

      if (isC6) {
        if (nameChars < 2 || nameChars > 6) {
          violations.push(
            `[C6 Name Gate] ${rec.packId}/${entry.id}: name "${entry.name}" length ${nameChars} outside [2, 6]`
          );
        }
        if (loreChars < 25 || loreChars > 60) {
          violations.push(
            `[C6 Lore Gate] ${rec.packId}/${entry.id}: lore length ${loreChars} outside [25, 60] ("${entry.lore}")`
          );
        }
      } else if (nameChars > 24) {
        violations.push(
          `[Historical Name Cap] ${rec.packId}/${entry.id}: name "${entry.name}" length ${nameChars} exceeds 24 chars`
        );
      }
    }
  }

  assert.deepEqual(
    violations,
    [],
    `Human naming & lore length violations found:\n${violations.join('\n')}`
  );
});

test('4. Full Contract Validation, Global ID Uniqueness & Static Source Hygiene Gate across all discovered C1-C6 packs', async () => {
  const records = await DISCOVERED_PACKS_PROMISE;
  const violations = [];
  const seenPackIds = new Set();
  const seenEntryIds = new Map();
  const seenRecipeIds = new Map();

  for (const infraName of ['PackLoader.js', 'PackRegistry.js', 'index.js']) {
    const infraAbs = path.join(PACKS_DIR, infraName);
    if (!fs.existsSync(infraAbs)) continue;
    const src = fs.readFileSync(infraAbs, 'utf8');
    const errs = auditPackJsSource(src, infraName, {
      repoRoot: REPO_ROOT,
      repoRelPath: `src/content/packs/${infraName}`,
    });
    if (errs.length > 0) {
      violations.push(`src/content/packs/${infraName}: ${JSON.stringify(errs)}`);
    }
  }

  for (const rec of records) {
    if (seenPackIds.has(rec.packId)) {
      violations.push(`Duplicate packId "${rec.packId}"`);
    }
    seenPackIds.add(rec.packId);

    const contractRes = validateAssetPackDescriptor(rec.pack);
    if (!contractRes.ok) {
      violations.push(
        `${rec.packId} failed validateAssetPackDescriptor: ${JSON.stringify(contractRes.errors)}`
      );
    }

    for (const entry of rec.pack.entries || []) {
      if (seenEntryIds.has(entry.id)) {
        violations.push(
          `Duplicate entry.id "${entry.id}" across ${seenEntryIds.get(entry.id)} and ${rec.packId}`
        );
      }
      seenEntryIds.set(entry.id, rec.packId);

      const recipeId = entry.iconRecipe?.recipeId;
      if (recipeId) {
        if (seenRecipeIds.has(recipeId)) {
          violations.push(
            `Duplicate iconRecipe.recipeId "${recipeId}" across ${seenRecipeIds.get(recipeId)} and ${rec.packId}`
          );
        }
        seenRecipeIds.set(recipeId, rec.packId);
      }
    }

    for (const fileAbs of rec.jsFilesAbs) {
      const relFromPacks = toPosix(path.relative(PACKS_DIR, fileAbs));
      const repoRelPath = `src/content/packs/${relFromPacks}`;
      const src = fs.readFileSync(fileAbs, 'utf8');
      const errs = auditPackJsSource(src, relFromPacks, {
        repoRoot: REPO_ROOT,
        repoRelPath,
      });
      if (errs.length > 0) {
        violations.push(`${repoRelPath}: ${JSON.stringify(errs)}`);
      }
      const hygiene = validateTextHygiene(src, repoRelPath);
      if (!hygiene.ok) {
        violations.push(`${repoRelPath} hygiene: ${JSON.stringify(hygiene.errors)}`);
      }
    }
  }

  assert.deepEqual(
    violations,
    [],
    `Contract, global ID uniqueness, or static hygiene violations found:\n${violations.join('\n')}`
  );
});
