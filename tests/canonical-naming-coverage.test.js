/**
 * @file tests/canonical-naming-coverage.test.js
 * Deterministic coverage and hygiene test for data/asset_standards/canonical_naming.v1.json.
 * Verifies 100% display-name tokenization across capitals, towns, biomes, sub-biomes,
 * architectural cultures, polities, monster lair factions, NPC roles, settlement archetypes,
 * and modular snap-kit families/profiles.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { scanSourceForCopyAndIp } from '../scripts/engineering/check-copy-and-ip.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');

const CANONICAL_NAMING_REL = 'data/asset_standards/canonical_naming.v1.json';
const CANONICAL_NAMING_PATH = path.join(REPO_ROOT, CANONICAL_NAMING_REL);
const GODOT_MIRROR_PATH = path.join(REPO_ROOT, 'godot', CANONICAL_NAMING_REL);

const CJK_RE = /[\u3400-\u9fff]/;
const SPACED_MIDDOT_RE = /\s\u00b7|\u00b7\s/;
const EMOJI_RE = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]|\p{Extended_Pictographic}/u;
const TOKEN_FORMAT_RE = /^[a-z][a-z0-9_]*\.[a-z][a-z0-9_]*$/;

function readJson(relPath) {
  return JSON.parse(fs.readFileSync(path.join(REPO_ROOT, relPath), 'utf8'));
}

function collectDictionaryEntries(dict) {
  const metadataKeys = new Set([
    'schemaVersion',
    'singleSourceOfTruth',
    'relatedRuntimeLexicon',
    'renamingPassNotes',
  ]);
  const rows = [];
  for (const [section, value] of Object.entries(dict)) {
    if (metadataKeys.has(section)) continue;
    assert.ok(value && typeof value === 'object' && !Array.isArray(value), `Section "${section}" must be an object`);
    for (const [id, entry] of Object.entries(value)) {
      rows.push({ section, id, entry });
    }
  }
  return rows;
}

test('canonical_naming.v1.json parses cleanly, keeps existing contract fields, and stays in sync with mirror if present', () => {
  const rawText = fs.readFileSync(CANONICAL_NAMING_PATH, 'utf8');
  const data = JSON.parse(rawText);

  if (fs.existsSync(GODOT_MIRROR_PATH)) {
    const mirrorBytes = fs.readFileSync(GODOT_MIRROR_PATH);
    assert.ok(
      fs.readFileSync(CANONICAL_NAMING_PATH).equals(mirrorBytes),
      'godot/data/asset_standards/canonical_naming.v1.json must stay byte-identical with data/asset_standards/canonical_naming.v1.json'
    );
  }

  assert.equal(data.schemaVersion, 1);
  assert.equal(data.policy, 'single_version_canonical_gold');
  assert.equal(Object.keys(data.entryIdSpec.categoryPrefixes).length, 16);
  assert.equal(data.singleVersionEnforcement.requireZeroDualVariants, true);
  assert.equal(data.singleVersionEnforcement.requireEmptyMergeTraitsPending, true);

  assert.ok(data.displayNameDictionary, 'Missing displayNameDictionary section');
  assert.equal(data.displayNameDictionary.schemaVersion, 1);
  assert.equal(data.displayNameDictionary.singleSourceOfTruth, true);
  assert.equal(data.displayNameDictionary.relatedRuntimeLexicon, 'src/i18n/lexicon.js');

  assert.equal(SPACED_MIDDOT_RE.test(rawText), false, 'canonical_naming.v1.json must not contain spaced middots');
  assert.equal(EMOJI_RE.test(rawText), false, 'canonical_naming.v1.json must not contain Unicode emoji');
});

test('displayNameDictionary covers 100% of capitals, towns, biomes, sub-biomes, cultures, polities, lairs, NPC roles, archetypes, and snap-kits', () => {
  const dict = readJson(CANONICAL_NAMING_REL).displayNameDictionary;
  const worldAtlas = readJson('godot/data/world_atlas_v1.json');
  const secondaryTowns = readJson('godot/data/regional_towns/secondary_towns_v1.json');
  const biomeRules = readJson('godot/data/full_catalog_biome_rules.json');
  const worldTags = readJson('data/asset_standards/world_tag_dictionary.v1.json');
  const lairTemplates = readJson('data/worldgen/monster_lair_templates.v1.json');
  const npcRules = readJson('data/characters/npc_demographic_rules.v1.json');
  const settlementVariants = readJson('data/worldgen/settlement_layout_variants.v1.json');
  const snapKits = readJson('data/worldgen/modular_snap_kits.v1.json');

  const assertCovers = (sectionName, expectedIds, label) => {
    const bucket = dict[sectionName];
    assert.ok(bucket && typeof bucket === 'object', `Missing dictionary section "${sectionName}"`);
    const missing = expectedIds.filter((id) => !Object.prototype.hasOwnProperty.call(bucket, id));
    assert.deepEqual(missing, [], `Missing ${label} in displayNameDictionary.${sectionName}: ${missing.join(', ')}`);
  };

  // 5 capitals + shorthand aliases
  const capitalIds = worldAtlas.sites.filter((s) => s.kind === 'capital').map((s) => s.id);
  assert.equal(capitalIds.length, 5, 'Expected 5 capitals in world_atlas_v1.json');
  assertCovers('capitals', capitalIds, 'capitals');
  const capitalAliases = new Set(Object.values(dict.capitals).flatMap((entry) => entry.aliases || []));
  for (const shorthand of ['greyharbor', 'copperanvil', 'morningstar', 'emeraldbough', 'ironthorn']) {
    assert.ok(capitalAliases.has(shorthand), `Missing capital alias "${shorthand}"`);
  }

  // 9 anchored towns
  const townIds = Object.keys(secondaryTowns.towns);
  assert.equal(townIds.length, 9, 'Expected 9 anchored towns in secondary_towns_v1.json');
  assertCovers('towns', townIds, 'anchored towns');

  // 8 biomes & 12 canonical sub-biomes
  const biomeIds = Object.keys(biomeRules.biomes);
  const subBiomeIds = Object.keys(biomeRules.sub_biomes);
  assert.equal(biomeIds.length, 8, 'Expected 8 catalog biomes');
  assert.equal(subBiomeIds.length, 12, 'Expected 12 canonical sub-biomes');
  assertCovers('biomes', biomeIds, 'catalog biomes');
  assertCovers('subBiomes', subBiomeIds, 'canonical sub-biomes');

  // 7 settlement region biomes (including sunstone_steppe) & 6 settlement faction cultures
  const regionBiomes = settlementVariants.dimensions.region_biomes;
  const settlementCultures = settlementVariants.dimensions.faction_cultures;
  assert.ok(regionBiomes.includes('sunstone_steppe'), 'Expected sunstone_steppe in settlement region_biomes');
  assertCovers('regionBiomes', regionBiomes, 'settlement region biomes');
  assertCovers('settlementCultures', settlementCultures, 'settlement faction cultures');

  // 6 architectural cultures
  const archCultures = snapKits.cultures;
  assert.equal(archCultures.length, 6, 'Expected 6 architectural cultures in modular_snap_kits.v1.json');
  assertCovers('architecturalCultures', archCultures, 'architectural cultures');

  // 9 polities / neutral orders
  const polityIds = worldTags.cultures.filter((id) => id !== 'universal' && id !== 'not_applicable');
  assert.equal(polityIds.length, 9, 'Expected 9 named polities/orders in world_tag_dictionary.v1.json');
  assertCovers('polities', polityIds, 'polities');

  // 9 monster lair factions
  const lairFactionIds = lairTemplates.factions.map((f) => f.faction_id);
  assert.equal(lairFactionIds.length, 9, 'Expected 9 monster lair factions');
  assertCovers('monsterLairFactions', lairFactionIds, 'monster lair factions');

  // 25 canonical NPC roles & 3 demographic settlement archetypes
  const npcRoleIds = Object.keys(npcRules.profession_overlays);
  const demoArchetypeIds = Object.keys(npcRules.settlement_archetypes);
  assert.equal(npcRoleIds.length, 25, 'Expected 25 canonical NPC roles');
  assert.equal(demoArchetypeIds.length, 3, 'Expected 3 demographic settlement archetypes');
  assertCovers('npcRoles', npcRoleIds, 'NPC roles');
  assertCovers('settlementArchetypes', demoArchetypeIds, 'demographic settlement archetypes');

  // 6 settlement scale tiers & all layout archetypes
  const scaleTierIds = settlementVariants.dimensions.scale_tiers.map((t) => t.scale_tier);
  const layoutArchetypeIds = [...new Set(settlementVariants.templates.map((t) => t.layout_archetype))];
  assert.equal(scaleTierIds.length, 6, 'Expected 6 settlement scale tiers');
  assertCovers('settlementScaleTiers', scaleTierIds, 'settlement scale tiers');
  assertCovers('settlementLayoutArchetypes', layoutArchetypeIds, 'settlement layout archetypes');

  // 6 modular snap-kit families & 10 profiles
  const snapKitFamilyIds = Object.keys(snapKits.default_profiles_by_family);
  const snapKitProfileIds = Object.keys(snapKits.profiles);
  assert.equal(snapKitFamilyIds.length, 6, 'Expected 6 modular snap-kit families');
  assert.equal(snapKitProfileIds.length, 10, 'Expected 10 modular snap-kit profiles');
  assertCovers('snapKitFamilies', snapKitFamilyIds, 'modular snap-kit families');
  assertCovers('snapKitProfiles', snapKitProfileIds, 'modular snap-kit profiles');
});

test('displayNameDictionary entries have unique tokens, valid bilingual labels, provisional flags, and clean copy/IP hygiene', () => {
  const canonical = readJson(CANONICAL_NAMING_REL);
  const dict = canonical.displayNameDictionary;
  const rules = canonical.displayNameRules;
  const forbiddenVersionRe = new RegExp(rules.forbiddenVersionTagRegex);
  const forbiddenDimensionRe = new RegExp(rules.forbiddenDimensionRegex, 'i');

  const rows = collectDictionaryEntries(dict);
  assert.ok(rows.length >= 164, `Expected at least 164 tokenized entries, got ${rows.length}`);

  const seenTokens = new Set();
  for (const { section, id, entry } of rows) {
    assert.ok(entry && typeof entry === 'object', `${section}.${id} must be an object`);
    assert.equal(typeof entry.token, 'string', `${section}.${id} missing token`);
    assert.match(entry.token, TOKEN_FORMAT_RE, `${section}.${id} has invalid token "${entry.token}"`);
    assert.equal(seenTokens.has(entry.token), false, `Duplicate canonical token "${entry.token}"`);
    seenTokens.add(entry.token);

    assert.equal(typeof entry.zh, 'string', `${section}.${id} missing zh label`);
    assert.equal(typeof entry.en, 'string', `${section}.${id} missing en label`);
    const zh = entry.zh.trim();
    const en = entry.en.trim();
    assert.ok(zh.length > 0, `${section}.${id} has empty zh label`);
    assert.ok(en.length > 0, `${section}.${id} has empty en label`);
    assert.ok(CJK_RE.test(zh), `${section}.${id} zh label "${zh}" must contain CJK characters`);
    assert.notEqual(zh, en, `${section}.${id} zh label must not duplicate en label`);

    assert.equal(typeof entry.provisional, 'boolean', `${section}.${id} must set boolean provisional flag`);
    if (section === 'capitals' || section === 'towns' || section === 'polities') {
      assert.equal(entry.provisional, true, `${section}.${id} must be marked provisional: true`);
    }

    assert.equal(typeof entry.source, 'string', `${section}.${id} missing source path`);
    assert.ok(
      fs.existsSync(path.join(REPO_ROOT, entry.source)),
      `${section}.${id} source path does not exist: ${entry.source}`
    );

    for (const [lang, label] of [['zh', zh], ['en', en]]) {
      assert.equal(SPACED_MIDDOT_RE.test(label), false, `${section}.${id}.${lang} contains spaced middot`);
      assert.equal(EMOJI_RE.test(label), false, `${section}.${id}.${lang} contains Unicode emoji`);
      assert.equal(forbiddenVersionRe.test(label), false, `${section}.${id}.${lang} contains forbidden version tag: "${label}"`);
      assert.equal(forbiddenDimensionRe.test(label), false, `${section}.${id}.${lang} contains forbidden dimension suffix: "${label}"`);
      const ipIssues = scanSourceForCopyAndIp(label, `${CANONICAL_NAMING_REL}:${section}.${id}.${lang}`);
      const blocking = ipIssues.filter((issue) => issue.severity === 'error');
      assert.deepEqual(blocking, [], `${section}.${id}.${lang} triggered copy/IP violation: ${JSON.stringify(blocking)}`);
    }
  }
});
