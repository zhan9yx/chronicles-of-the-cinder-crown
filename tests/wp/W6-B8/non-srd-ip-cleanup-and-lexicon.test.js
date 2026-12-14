/**
 * @file tests/wp/W6-B8/non-srd-ip-cleanup-and-lexicon.test.js
 * W6-B8a Verification Suite: High-Risk Non-SRD IP Cleanup, CC-BY-4.0 SRD 5.1 Lexicon Mapping,
 * Concise Character Creation Copy, and Read-Only Legacy Save Alias Compatibility.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { scanSourceForCopyAndIp } from '../../../scripts/engineering/check-copy-and-ip.mjs';
import {
  validateCharacterRecord,
  validateTextHygiene,
} from '../../../src/contracts/validators.js';
import { resolveTerm } from '../../../src/i18n/index.js';
import {
  CLASS_CARD_PRESENTATION,
  CharacterCreationRuleBuilder,
  ORIGIN_BACKGROUNDS_8,
  RACE_CARD_PRESENTATION,
  STARTING_ALLEGIANCE_FACTIONS_6,
} from '../../../src/systems/CharacterCreationAndFaceMorph3D.js';
import {
  EXPANDED_PLAYABLE_RACES,
  LEGACY_RACE_ID_ALIASES,
  RACIAL_INNATE_ACTIONS,
  resolveCanonicalRaceId,
  resolveLegacyRaceAlias,
  resolveRaceAndSubrace,
} from '../../../src/rules/expansions/PlayableRacesAndMorphs.js';
import {
  EXPANDED_CLASSES,
  EXPANDED_FEATS,
  ISEKAI_FEATS_V18,
  buildExpandedClassCharacter,
} from '../../../src/rules/expansions/ClassesSubclassesAndFeats.js';
import {
  ISEKAI_SIGNATURE_WEAPONS_BY_ID,
  LEGACY_SMITHING_MATERIAL_ALIASES,
  SMITHING_MATERIALS_CATALOG,
  WEAPON_BLUEPRINTS_BY_ID,
  resolveCanonicalMaterialId,
  resolveLegacyMaterialAlias,
  resolveMaterialDisplayName,
} from '../../../src/rules/WeaponBuildsAndSmithingSystem.js';
import {
  ITEM_CATALOG,
  resolveUnifiedMerchantOrLootItem,
} from '../../../src/rules/ProgressionLootAndMerchants.js';
import {
  DIFFICULTY_MODES,
  LEGENDARY_EQUIPMENT_SETS_16,
} from '../../../src/rules/CombatMathAndAffixLootV10.js';
import {
  ROOT_WORLD_SOURCES,
  auditGlobalItemReachabilityHypergraph,
} from '../../../src/rules/ItemReachabilityGraphAuditor.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');

const TARGET_SEVEN_FILES = Object.freeze([
  'src/systems/CharacterCreationAndFaceMorph3D.js',
  'src/rules/expansions/PlayableRacesAndMorphs.js',
  'src/rules/expansions/ClassesSubclassesAndFeats.js',
  'src/rules/WeaponBuildsAndSmithingSystem.js',
  'src/rules/ProgressionLootAndMerchants.js',
  'src/rules/CombatMathAndAffixLootV10.js',
  'src/rules/ItemReachabilityGraphAuditor.js',
]);

test('W6-B8a.1: All 7 owned files pass scanSourceForCopyAndIp with 0 errors and 0 warnings plus strict text hygiene', () => {
  for (const rel of TARGET_SEVEN_FILES) {
    const abs = path.join(REPO_ROOT, rel);
    const content = fs.readFileSync(abs, 'utf8');

    const issues = scanSourceForCopyAndIp(content, rel);
    const errors = issues.filter((x) => x.severity === 'error');
    const warnings = issues.filter((x) => x.severity === 'warn');

    assert.equal(
      errors.length,
      0,
      `Expected 0 copy/IP errors in ${rel}, got: ${JSON.stringify(errors)}`
    );
    assert.equal(
      warnings.length,
      0,
      `Expected 0 copy/IP warnings (incl. English material spelling & >=18-char names) in ${rel}, got: ${JSON.stringify(warnings)}`
    );

    const hygiene = validateTextHygiene(content, rel);
    assert.equal(
      hygiene.ok,
      true,
      `Expected clean text hygiene in ${rel}, got: ${JSON.stringify(hygiene.errors)}`
    );
  }
});

test('W6-B8a.2: CharacterCreation cards use clean 2~6 char titles without nested brackets while preserving IDs, goldGp, and spawnWorldPos', () => {
  const countCjk = (s) => (String(s || '').match(/[\u4e00-\u9fff]/g) || []).length;

  assert.equal(STARTING_ALLEGIANCE_FACTIONS_6.length, 6);
  const expectedFactions = [
    ['faction_dawncrown_realm', '晨星王国', { x: 0, y: 4.5, z: 12 }],
    ['faction_verdant_bough_pact', '翡翠枝林盟', { x: -420, y: 8.2, z: -260 }],
    ['faction_bronze_anvil_court', '铜砧山国', { x: 460, y: 18.0, z: -390 }],
    ['faction_chile_steppe_khanate', '铁棘边疆', { x: 520, y: 9.5, z: 240 }],
    ['faction_whitegull_free_port', '长湾船盟', { x: -340, y: 4.4, z: 620 }],
    ['faction_unbound_free_wanderer', '自由行会', { x: 18, y: 4.2, z: -24 }],
  ];

  for (let i = 0; i < expectedFactions.length; i += 1) {
    const [expectedId, expectedTitle, expectedPos] = expectedFactions[i];
    const fac = STARTING_ALLEGIANCE_FACTIONS_6[i];
    assert.equal(fac.id, expectedId);
    assert.equal(fac.titleZh, expectedTitle);
    assert.deepEqual(fac.spawnWorldPos, expectedPos);
    const len = countCjk(fac.titleZh);
    assert.ok(len >= 2 && len <= 6, `Faction titleZh "${fac.titleZh}" must be 2~6 CJK chars`);
    assert.equal(/[()（）【】[\]]/.test(fac.titleZh), false);
  }

  for (const [raceKey, card] of Object.entries(RACE_CARD_PRESENTATION)) {
    const len = countCjk(card.titleZh);
    assert.ok(len >= 2 && len <= 6, `Race card ${raceKey} titleZh "${card.titleZh}" must be 2~6 CJK chars`);
    assert.equal(/[()（）【】[\]]/.test(card.titleZh), false);
  }

  for (const [clsKey, card] of Object.entries(CLASS_CARD_PRESENTATION)) {
    const len = countCjk(card.titleZh);
    assert.ok(len >= 2 && len <= 6, `Class card ${clsKey} titleZh "${card.titleZh}" must be 2~6 CJK chars`);
  }

  const expectedOriginGold = {
    origin_border_hunter: 22,
    origin_smith_apprentice: 24,
    origin_south_sea_sailor: 26,
    origin_fallen_scholar: 18,
    origin_wandering_herbalist: 25,
    origin_street_urchin: 15,
    origin_woodland_scout: 28,
    origin_caravan_clerk: 42,
  };
  assert.equal(ORIGIN_BACKGROUNDS_8.length, 8);
  for (const org of ORIGIN_BACKGROUNDS_8) {
    const len = countCjk(org.titleZh);
    assert.ok(len >= 2 && len <= 6, `Origin ${org.id} titleZh "${org.titleZh}" must be 2~6 CJK chars`);
    assert.equal(org.startingGoldGp, expectedOriginGold[org.id]);
  }
});

test('W6-B8a.3: 17 playable races, 12 SRD classes, SRD Drow/Duergar & original Clifferry/Lampborn/Ridgeborn/Veinsilver lexicon mappings work end-to-end', () => {
  const raceKeys = Object.keys(EXPANDED_PLAYABLE_RACES);
  assert.equal(raceKeys.length, 17);
  assert.equal(Object.keys(EXPANDED_CLASSES).length, 12);

  // CC-BY-4.0 SRD 5.1 races & subraces preserved and bound to lexicon
  assert.equal(EXPANDED_PLAYABLE_RACES.human.name, '人类');
  assert.equal(EXPANDED_PLAYABLE_RACES.human.nameEn, 'Human');
  assert.equal(EXPANDED_PLAYABLE_RACES.elf.name, '精灵');
  const drow = EXPANDED_PLAYABLE_RACES.elf.subraces.find((s) => s.id === 'drow');
  assert.equal(drow.name, resolveTerm('race.drow'));
  assert.equal(drow.name, '卓尔');
  assert.equal(drow.nameEn, 'Drow');

  const shieldDwarf = EXPANDED_PLAYABLE_RACES.dwarf.subraces.find((s) => s.id === 'shield_dwarf');
  const goldDwarf = EXPANDED_PLAYABLE_RACES.dwarf.subraces.find((s) => s.id === 'gold_dwarf');
  const duergar = EXPANDED_PLAYABLE_RACES.dwarf.subraces.find((s) => s.id === 'duergar');
  assert.equal(shieldDwarf.name, '山地矮人');
  assert.equal(goldDwarf.name, '丘陵矮人');
  assert.equal(duergar.name, resolveTerm('race.duergar'));
  assert.equal(duergar.name, '灰矮人');
  assert.equal(duergar.nameEn, 'Duergar');

  const saltcaveGnome = EXPANDED_PLAYABLE_RACES.gnome.subraces.find((s) => s.id === 'deep_gnome');
  assert.equal(saltcaveGnome.name, resolveTerm('race.deep_gnome'));
  assert.equal(saltcaveGnome.name, '盐洞侏儒');
  assert.equal(saltcaveGnome.nameEn, 'Saltcave Gnome');

  // Originalized non-SRD races via lexicon
  assert.equal(EXPANDED_PLAYABLE_RACES.githyanki.name, resolveTerm('race.clifferry_folk'));
  assert.equal(EXPANDED_PLAYABLE_RACES.githyanki.name, '崖渡人');
  assert.equal(EXPANDED_PLAYABLE_RACES.githyanki.nameEn, 'Clifferry Folk');
  assert.equal(EXPANDED_PLAYABLE_RACES.githyanki.lore.includes('悬渡城'), true);
  assert.equal(EXPANDED_PLAYABLE_RACES.githyanki.lore.includes('寄梦蛾'), true);
  assert.equal(RACIAL_INNATE_ACTIONS.gith_psionic_jump.name, '乘风纵跃');

  assert.equal(EXPANDED_PLAYABLE_RACES.aasimar.name, resolveTerm('race.lampborn'));
  assert.equal(EXPANDED_PLAYABLE_RACES.aasimar.name, '灯裔');
  assert.equal(EXPANDED_PLAYABLE_RACES.aasimar.nameEn, 'Lampborn');

  assert.equal(EXPANDED_PLAYABLE_RACES.goliath.name, resolveTerm('race.ridgeborn'));
  assert.equal(EXPANDED_PLAYABLE_RACES.goliath.name, '山岭巨裔');
  assert.equal(EXPANDED_PLAYABLE_RACES.goliath.nameEn, 'Ridgeborn');

  assert.equal(EXPANDED_PLAYABLE_RACES.beastkin_ambercat_scout.name, resolveTerm('race.catfolk'));
  assert.equal(EXPANDED_PLAYABLE_RACES.beastkin_ambercat_scout.name, '猫族');
  assert.equal(EXPANDED_PLAYABLE_RACES.beastkin_ambercat_scout.nameEn, 'Catfolk');
  assert.equal(resolveTerm('race.woodland_giant'), '林地巨人');
  assert.equal(resolveTerm('race.woodland_giant', { locale: 'en-US' }), 'Woodland Giant');

  // Tiefling uses original Ashrift / Cindervault covenant lore
  assert.equal(EXPANDED_PLAYABLE_RACES.tiefling.lore.includes('灰烬裂隙'), true);
  assert.equal(EXPANDED_PLAYABLE_RACES.tiefling.lore.includes('烬渊古约'), true);
  assert.deepEqual(
    EXPANDED_PLAYABLE_RACES.tiefling.subraces.map((s) => s.name),
    ['烬渊提夫林', '霜烬提夫林', '裂锋提夫林']
  );

  // 12 SRD classes resolve cleanly via lexicon and preserve rule mechanics
  assert.equal(EXPANDED_CLASSES.fighter.name, '战士');
  assert.equal(EXPANDED_CLASSES.rogue.name, '游荡者');
  assert.equal(EXPANDED_CLASSES.druid.name, '德鲁伊');
  assert.equal(EXPANDED_CLASSES.warlock.name, '邪术师');

  // Feats & Creature / NPC lexicon replacements
  assert.equal(ISEKAI_FEATS_V18.feat_mimic_and_trap_sixth_sense.name, '佩恩的听锁直觉');
  assert.equal(ISEKAI_FEATS_V18.feat_mirror_gaze_deflector.shortEffect.includes('镜壳兽'), true);
  assert.equal(EXPANDED_FEATS.tavern_brawler.description.includes('晨辉城'), true);

  // Veinsilver (青纹银) material & item naming across smithing, loot, affix sets, and auditor
  assert.equal(SMITHING_MATERIALS_CATALOG.mithral_ingot.nameZh, '深脉青纹银锭');
  assert.equal(SMITHING_MATERIALS_CATALOG.mithral_ingot.enName, 'Deepvein Veinsilver Ingot');
  assert.equal(ISEKAI_SIGNATURE_WEAPONS_BY_ID.senshi_adamantite_wok_shield.nameZh, '芙兰传世玄铁炒锅盾');
  assert.equal(WEAPON_BLUEPRINTS_BY_ID.wpn_rapier_agile.nameZh, '长湾蔷薇护手刺剑');
  assert.equal(WEAPON_BLUEPRINTS_BY_ID.wpn_axe_heavy.nameZh, '山岭巨裔双刃裂地巨斧');
  assert.equal(LEGENDARY_EQUIPMENT_SETS_16.set_mithril_clockwork_artificer.name, '青纹银发条机巧师套');
  assert.equal(LEGENDARY_EQUIPMENT_SETS_16.set_mithril_clockwork_artificer.enName, 'Veinsilver Clockwork Artificer Gear');
  assert.equal(DIFFICULTY_MODES.balanced.name, '长湾正统');
  assert.ok(ITEM_CATALOG.labyrinth_core_relic_unidentified.lore.includes('深井'));
  assert.ok(resolveUnifiedMerchantOrLootItem('mithral_ingot').name.includes('青纹银'));
  assert.ok(Object.values(ROOT_WORLD_SOURCES).every((r) => r.nameZh.length < 18));

  // Verify every single one of the 17 races builds a contract-valid CharacterRecord with exact bonuses
  for (const rId of raceKeys) {
    const builder = new CharacterCreationRuleBuilder({
      characterName: '测试旅者',
      raceId: rId,
      classId: 'fighter',
      originId: 'origin_border_hunter',
      factionId: 'faction_dawncrown_realm',
    });
    const rec = builder.buildFinalCharacterRecord({});
    const check = validateCharacterRecord(rec);
    assert.equal(check.ok, true, `Race ${rId} failed validateCharacterRecord: ${JSON.stringify(check.errors)}`);
  }

  // Spot-check exact racial ability bonuses on Clifferry Folk (+2 STR, +1 INT), Lampborn (+2 CHA, +1 WIS), Ridgeborn (+2 STR, +1 CON)
  const cliffUnit = buildExpandedClassCharacter({
    name: '悬渡剑客',
    raceId: 'githyanki',
    classId: 'fighter',
    baseAbilities: { STR: 14, DEX: 12, CON: 14, INT: 12, WIS: 10, CHA: 10 },
  });
  assert.equal(cliffUnit.abilities.STR, 16);
  assert.equal(cliffUnit.abilities.INT, 13);

  const lampUnit = buildExpandedClassCharacter({
    name: '守灯行者',
    raceId: 'aasimar',
    classId: 'paladin',
    baseAbilities: { STR: 14, DEX: 10, CON: 14, INT: 10, WIS: 12, CHA: 14 },
  });
  assert.equal(lampUnit.abilities.CHA, 16);
  assert.equal(lampUnit.abilities.WIS, 13);
});

test('W6-B8a.4: Read-only legacy save race/subrace aliases and smithing material aliases resolve 100% losslessly', () => {
  assert.equal(Object.isFrozen(LEGACY_RACE_ID_ALIASES), true);
  assert.equal(Object.isFrozen(LEGACY_SMITHING_MATERIAL_ALIASES), true);

  // Race & Subrace read-only alias resolution
  assert.equal(resolveLegacyRaceAlias('clifferry_folk'), 'githyanki');
  assert.equal(resolveLegacyRaceAlias('race.clifferry_folk'), 'githyanki');
  assert.equal(resolveLegacyRaceAlias('githyanki'), 'githyanki');
  assert.equal(resolveLegacyRaceAlias('lampborn'), 'aasimar');
  assert.equal(resolveLegacyRaceAlias('ridgeborn'), 'goliath');
  assert.equal(resolveLegacyRaceAlias('catfolk'), 'beastkin_ambercat_scout');
  assert.equal(resolveLegacyRaceAlias('tabaxi'), 'beastkin_ambercat_scout');
  assert.equal(resolveLegacyRaceAlias('woodland_giant'), 'goliath');
  assert.equal(resolveLegacyRaceAlias('firbolg'), 'goliath');
  assert.equal(resolveLegacyRaceAlias('saltcave_gnome'), 'deep_gnome');
  assert.equal(resolveLegacyRaceAlias('svirfneblin'), 'deep_gnome');
  assert.equal(resolveLegacyRaceAlias('mountain_dwarf'), 'shield_dwarf');
  assert.equal(resolveLegacyRaceAlias('hill_dwarf'), 'gold_dwarf');
  assert.equal(resolveCanonicalRaceId('saltcave_gnome'), 'gnome');
  assert.equal(resolveCanonicalRaceId('clifferry_folk'), 'githyanki');

  const resolvedCliff = resolveRaceAndSubrace('clifferry_folk');
  assert.equal(resolvedCliff.race.id, 'githyanki');
  assert.equal(resolvedCliff.race.name, '崖渡人');

  const resolvedSaltGnome = resolveRaceAndSubrace('gnome', 'saltcave_gnome');
  assert.equal(resolvedSaltGnome.race.id, 'gnome');
  assert.equal(resolvedSaltGnome.subrace.id, 'deep_gnome');
  assert.equal(resolvedSaltGnome.subrace.name, '盐洞侏儒');

  // CharacterCreationRuleBuilder accepts new lexicon race/subrace aliases seamlessly
  const builderFromAlias = new CharacterCreationRuleBuilder({
    characterName: '渡崖阿青',
    raceId: 'clifferry_folk',
    classId: 'wizard',
  });
  assert.equal(builderFromAlias.raceId, 'githyanki');
  const aliasRecord = builderFromAlias.buildFinalCharacterRecord({});
  assert.equal(validateCharacterRecord(aliasRecord).ok, true);
  assert.equal(aliasRecord.raceNameZh, '崖渡人');

  // Smithing material alias normalization
  for (const alias of ['veinsilver', 'veinsilver_ingot', 'mithril', 'mithril_ingot', 'mithral_ingot', '青纹银']) {
    assert.equal(resolveCanonicalMaterialId(alias), 'mithral_ingot');
    assert.equal(resolveLegacyMaterialAlias(alias), 'mithral_ingot');
  }
  assert.equal(resolveMaterialDisplayName('mithril'), '青纹银');
  assert.equal(resolveMaterialDisplayName('veinsilver', { locale: 'en-US' }), 'Veinsilver');

  // Global item reachability hypergraph remains 100% green after display copy cleanup
  const reachReport = auditGlobalItemReachabilityHypergraph();
  assert.equal(reachReport.passed, true);
});
