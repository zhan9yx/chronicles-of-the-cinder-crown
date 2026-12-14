/**
 * @file tests/wp/W6-B8/quests-narrative-trade-ip-cleanup.test.js
 * W6-B8b Verification Suite: Quests, Books & Rumors, Living World & Endings,
 * Trade/Caravans, and Maritime A-Class Non-SRD IP Cleanup, Lexicon Alignment,
 * Concise Titles, and Non-Spoiling Player Choice Copy.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { scanSourceForCopyAndIp } from '../../../scripts/engineering/check-copy-and-ip.mjs';
import { validateTextHygiene } from '../../../src/contracts/validators.js';
import { resolveTerm } from '../../../src/i18n/index.js';

import {
  QUEST_CHAINS_GROUP_A,
  QuestChainExecutionEngine,
} from '../../../src/quests/MultiStageQuestChainsA.js';
import {
  QUEST_CHAINS_GROUP_B,
  QUEST_GROUP_B_RELICS,
  validateQuestChainsGroupB,
} from '../../../src/quests/MultiStageQuestChainsB.js';
import { auditAllQuestGraphsAndRewardBindings } from '../../../src/quests/QuestGraphAuditAndBindings.js';
import {
  BOUNTY_CONTRACTS,
  LORE_BOOKS_AND_LETTERS,
  LoreAndBountyManager,
  TAVERN_RUMORS_BY_REGION,
  getContextualWorldLoreOrRumor,
} from '../../../src/narrative/BooksRumorsAndBounties.js';
import {
  INTERCONNECTED_SAGA_THREADS,
  InterconnectedWorldSagaEngine,
  NarrativeDirector,
  SUBTERRANEAN_SUNKEN_HOUSE_ARCHETYPES,
} from '../../../src/narrative/EmergentQuestsAndLore.js';
import {
  CROWN_FATE_BRANCHES,
  WILDERNESS_VIGNETTES,
  buildCampaignEpilogue,
} from '../../../src/narrative/LivingWorldAndEndings.js';
import { runFullNarrativeAndDialogueVerification } from '../../../src/narrative/NarrativeChoiceVerifier.js';
import {
  GLOBAL_LONGBAY_TRADE_SYSTEM,
  GLOBAL_SWORD_COAST_TRADE_SYSTEM,
  LongbayTradeAndCaravanSystem,
  SwordCoastTradeAndCaravanSystem,
} from '../../../src/systems/SwordCoastTradeAndCaravanSystem.js';
import {
  CARAVAN_CONTRACT_LIST,
  REGIONAL_MARKET_LIST,
  RegionalTradeAndCaravanSystem,
  TRADE_COMMODITY_LIST,
  VALUE_ADDED_SUPPLY_CHAIN_CONTRACT_LIST,
} from '../../../src/systems/RegionalTradeAndCaravans.js';
import {
  MaritimeSeafaringDirector3D,
  OFFSHORE_ISLANDS_AND_REEFS,
  PELAGIC_ISLAND_SPECIALTY_NODES_CATALOG,
  SEAFARING_VESSELS_CATALOG,
} from '../../../src/systems/MaritimeSeafaringAndShips3D.js';
import { bootstrapAllRulesAndCatalogs } from '../../../src/rules/UnifiedRulesAndNarrativeBridge.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');

const TARGET_EIGHT_FILES = Object.freeze([
  'src/quests/MultiStageQuestChainsA.js',
  'src/quests/MultiStageQuestChainsB.js',
  'src/narrative/BooksRumorsAndBounties.js',
  'src/narrative/EmergentQuestsAndLore.js',
  'src/narrative/LivingWorldAndEndings.js',
  'src/systems/SwordCoastTradeAndCaravanSystem.js',
  'src/systems/RegionalTradeAndCaravans.js',
  'src/systems/MaritimeSeafaringAndShips3D.js',
]);

// Extended Nine Hells / non-SRD setting & deity check across all 8 source modules
const EXTENDED_NON_SRD_REGEX = new RegExp(
  [
    '\\b(?:Asmodeus|Zariel|Avernus|Nine\\s+Hells|Netheril|Silverymoon|Moradin|Bahamut)\\b',
    '\\u963f\\u65af\\u83ab\\u8482\\u65af',
    '\\u624e\\u745e\\u5c14',
    '\\u963f\\u5f17\\u7eb3\\u65af',
    '\\u4e5d\\u72f1',
    '\\u94f6\\u6708\\u57ce',
    '\\u8010\\u8272\\u745e\\u5c14',
    '\\u6469\\u62c9\\u4e01',
    '\\u8303\\u00b7\\u91cc\\u5e0c\\u817e',
  ].join('|'),
  'u'
);

const countCjk = (str) => (String(str || '').match(/[\u4e00-\u9fff]/g) || []).length;

test('W6-B8b.1: All 8 owned files pass scanSourceForCopyAndIp (0 errors, 0 warnings), extended non-SRD checks, and text hygiene', () => {
  const filesToCheck = [
    ...TARGET_EIGHT_FILES,
    'tests/wp/W6-B8/quests-narrative-trade-ip-cleanup.test.js',
  ];

  for (const rel of filesToCheck) {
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
      `Expected 0 copy/IP warnings in ${rel}, got: ${JSON.stringify(warnings)}`
    );

    if (TARGET_EIGHT_FILES.includes(rel)) {
      assert.equal(
        EXTENDED_NON_SRD_REGEX.test(content),
        false,
        `Expected 0 extended non-SRD setting proper nouns in ${rel}`
      );
    }

    const hygiene = validateTextHygiene(content, rel);
    assert.equal(
      hygiene.ok,
      true,
      `Expected clean text hygiene (0 Emoji, 0 spaced U+00B7) in ${rel}: ${JSON.stringify(hygiene.errors)}`
    );
  }
});

test('W6-B8b.2: Quest chains A & B align with resolveTerm lexicon, keep crisp <=10 CJK titles, eliminate >=36-char/spoiler choices, and pass full graph audit', () => {
  bootstrapAllRulesAndCatalogs();

  assert.equal(QUEST_CHAINS_GROUP_A.length, 27);
  assert.equal(QUEST_CHAINS_GROUP_B.length, 27);

  const groupBValidation = validateQuestChainsGroupB();
  assert.equal(groupBValidation.ok, true, JSON.stringify(groupBValidation.errors));

  const questAudit = auditAllQuestGraphsAndRewardBindings();
  assert.equal(questAudit.ok, true);
  assert.equal(questAudit.totalChainsAudited, 54);
  assert.equal(questAudit.totalStagesAudited, 214);
  assert.equal(questAudit.totalChoicesAudited, 646);
  assert.equal(questAudit.ghostRewardIdsCount, 0);
  assert.equal(questAudit.brokenStageJumpsCount, 0);
  assert.equal(questAudit.orphanStagesCount, 0);

  const clifferryFolkTerm = resolveTerm('race.clifferry_folk');
  const franTerm = resolveTerm('npc.fran_maret');
  assert.equal(clifferryFolkTerm, '崖渡人');
  assert.equal(franTerm, '芙兰');

  // Verify Group B astral blade chain uses [崖渡人] tag & lexicon speaker while preserving legacy ID
  const astralChain = QUEST_CHAINS_GROUP_B.find((c) => c.id === 'chain_gith_astral_anchor');
  assert.ok(astralChain, 'Astral blade chain ID must be preserved for save compatibility');
  const stage1 = astralChain.stages[0];
  assert.ok(stage1.npcSpeaker.includes(clifferryFolkTerm));
  const taggedChoice = stage1.choices.find((ch) => ch.requiredTag);
  assert.ok(taggedChoice);
  assert.equal(taggedChoice.requiredTag, `[${clifferryFolkTerm}]`);

  // Verify Group A golden country culinary chain uses Fran Maret from lexicon
  const culinaryChain = QUEST_CHAINS_GROUP_A.find(
    (c) => c.id === 'quest_v18_01_sunken_golden_country_feast'
  );
  assert.ok(culinaryChain);
  assert.ok(culinaryChain.lore.includes(franTerm));

  // Verify every chain name, stage title, and player choice label across all 54 chains is concise & spoiler-free
  const spoilerParenRegex = /[（(]\s*(?:\+\d+kg|行商感激|好感)/;
  for (const chain of [...QUEST_CHAINS_GROUP_A, ...QUEST_CHAINS_GROUP_B]) {
    const chainNameCjk = countCjk(chain.name || chain.title);
    assert.ok(
      chainNameCjk >= 3 && chainNameCjk <= 11,
      `Quest chain ${chain.id} title too bloated (${chainNameCjk} CJK): ${chain.name || chain.title}`
    );

    for (const stage of chain.stages) {
      const stageCjk = countCjk(stage.title);
      assert.ok(
        stageCjk >= 3 && stageCjk <= 10,
        `Stage ${chain.id}::${stage.id} title exceeds 10 CJK (${stageCjk}): ${stage.title}`
      );
      for (const choice of stage.choices) {
        assert.ok(
          choice.label.length < 36,
          `Choice ${chain.id}::${choice.id} label >= 36 chars (${choice.label.length}): ${choice.label}`
        );
        assert.equal(
          spoilerParenRegex.test(choice.label),
          false,
          `Choice ${chain.id}::${choice.id} contains parenthetical outcome spoiler: ${choice.label}`
        );
      }
    }
  }

  // Runtime execution check on QuestChainExecutionEngine
  const engine = new QuestChainExecutionEngine();
  assert.ok(engine);
  assert.ok(Object.keys(QUEST_GROUP_B_RELICS).length >= 4);
});

test('W6-B8b.3: Books, rumors & bounties purge raw snake_case leaks, bind lexicon terms, and execute LoreAndBountyManager runtime flows', () => {
  assert.ok(LORE_BOOKS_AND_LETTERS.length >= 40);
  assert.ok(BOUNTY_CONTRACTS.length >= 20);
  assert.ok(Object.keys(TAVERN_RUMORS_BY_REGION).length >= 4);

  const glassbackTerm = resolveTerm('creature.glassback');
  const orenTerm = resolveTerm('npc.oren_hale');
  const whitebirchTerm = resolveTerm('city.whitebirch');
  assert.equal(glassbackTerm, '镜壳兽');
  assert.equal(orenTerm, '奥伦');
  assert.equal(whitebirchTerm, '白桦城');

  const glassbackBook = LORE_BOOKS_AND_LETTERS.find(
    (b) => b.id === 'book_20_bestiary_spectator_beholder'
  );
  assert.ok(glassbackBook);
  assert.ok(glassbackBook.title.includes(glassbackTerm));
  assert.ok(glassbackBook.author.includes(orenTerm));

  const trollBook = LORE_BOOKS_AND_LETTERS.find(
    (b) => b.id === 'book_49_tactical_manual_frostbone_glacial_crusher'
  );
  assert.ok(trollBook);
  assert.ok(trollBook.author.includes(whitebirchTerm));
  assert.ok(trollBook.author.includes(orenTerm));

  // Ensure zero raw (snake_case_id) leaks remain in any book paragraph
  const rawIdLeakRegex = /（[a-z]+_[a-z0-9_]+）|【[a-z][a-z0-9_]{4,}】/;
  for (const book of LORE_BOOKS_AND_LETTERS) {
    for (const para of book.paragraphs || []) {
      assert.equal(
        rawIdLeakRegex.test(para),
        false,
        `Book ${book.id} leaked raw snake_case ID in prose: ${para}`
      );
    }
  }

  const manager = new LoreAndBountyManager();
  const readResult = manager.readBook(LORE_BOOKS_AND_LETTERS[0].id);
  assert.ok(readResult);

  const rumorSample = getContextualWorldLoreOrRumor({ seed: 'W6-B8B-VERIFY', worldFlags: {} });
  assert.ok(rumorSample);
});

test('W6-B8b.4: EmergentQuestsAndLore & LivingWorldAndEndings enforce <=10 CJK sunken-house names, clean epilogue prose, and pass full narrative verification', () => {
  const houseEntries = Array.isArray(SUBTERRANEAN_SUNKEN_HOUSE_ARCHETYPES)
    ? SUBTERRANEAN_SUNKEN_HOUSE_ARCHETYPES
    : Object.values(SUBTERRANEAN_SUNKEN_HOUSE_ARCHETYPES);
  assert.ok(houseEntries.length >= 20);

  for (const house of houseEntries) {
    const cjk = countCjk(house.nameZh);
    assert.ok(
      cjk >= 4 && cjk <= 10,
      `Subterranean house ${house.id || house.archetypeId} nameZh exceeds 10 CJK (${cjk}): ${house.nameZh}`
    );
  }

  assert.ok(INTERCONNECTED_SAGA_THREADS.length >= 12);
  const sagaEngine = new InterconnectedWorldSagaEngine();
  const snapshot = sagaEngine.getSagaGraphSnapshot();
  assert.ok(snapshot);

  const director = new NarrativeDirector('CINDER-7042-GORGE');
  const tapestry = director.getAllSagaTapestrySummary({});
  assert.ok(Array.isArray(tapestry) || typeof tapestry === 'object');

  assert.ok(WILDERNESS_VIGNETTES.length >= 16);
  assert.ok(Object.keys(CROWN_FATE_BRANCHES).length >= 4);

  // Evaluate campaign epilogue and confirm zero rendering jargon ("微体素") or legacy region leaks
  const epilogue = buildCampaignEpilogue({
    seed: 'CINDER-7042-GORGE',
    heroName: '艾琳',
    heroClass: resolveTerm('class.paladin'),
    daysElapsed: 36,
    crownChoiceId: 'shatter_the_crown',
    completedSagasCount: 6,
    worldFlags: { golden_country_banquet_completed: true, hoshino_watch_returned: true },
  });
  assert.ok(epilogue && Array.isArray(epilogue.chapters) && epilogue.chapters.length >= 3);
  const epilogueSerialized = JSON.stringify(epilogue);
  assert.equal(epilogueSerialized.includes('微体素'), false, 'Epilogue prose must not leak 微体素 rendering jargon');
  assert.ok(
    epilogueSerialized.includes(resolveTerm('region.longbay_coast')) ||
      epilogueSerialized.includes(resolveTerm('region.four_realms'))
  );

  const fullVerify = runFullNarrativeAndDialogueVerification();
  assert.equal(fullVerify.ok, true);
  assert.equal(fullVerify.dialogueReport.hygieneViolationsCount, 0);
  assert.equal(fullVerify.dialogueReport.affinityLeakViolationsCount, 0);
});

test('W6-B8b.5: Trade, Caravan & Maritime modules preserve exports/aliases, enforce crisp <=10 CJK titles, and execute runtime quotes & 8-island checks', () => {
  // Backward compatibility + new canonical alias export
  assert.equal(typeof SwordCoastTradeAndCaravanSystem, 'function');
  assert.equal(LongbayTradeAndCaravanSystem, SwordCoastTradeAndCaravanSystem);
  assert.equal(GLOBAL_LONGBAY_TRADE_SYSTEM, GLOBAL_SWORD_COAST_TRADE_SYSTEM);

  const tradeSys = new LongbayTradeAndCaravanSystem({ initialGold: 600 });
  const sampleGood = TRADE_COMMODITY_LIST[0];
  assert.ok(sampleGood);
  const quote = tradeSys.quoteItemPrice('market_ravencrown_royal_chamber', sampleGood.id, {
    isBuying: true,
    quantity: 1,
  });
  assert.ok(quote && quote.unitPrice > 0);

  const rtcSys = new RegionalTradeAndCaravanSystem({ initialGold: 500 });
  assert.ok(rtcSys);
  assert.equal(REGIONAL_MARKET_LIST.length, 16);
  assert.equal(CARAVAN_CONTRACT_LIST.length, 8);
  assert.equal(VALUE_ADDED_SUPPLY_CHAIN_CONTRACT_LIST.length, 10);

  for (const escort of CARAVAN_CONTRACT_LIST) {
    const cjk = countCjk(escort.title);
    assert.ok(cjk >= 4 && cjk <= 10, `Caravan contract ${escort.id} title too long (${cjk} CJK): ${escort.title}`);
  }

  for (const chain of VALUE_ADDED_SUPPLY_CHAIN_CONTRACT_LIST) {
    const cjk = countCjk(chain.titleZh);
    assert.ok(cjk >= 4 && cjk <= 10, `Supply chain ${chain.id} titleZh too long (${cjk} CJK): ${chain.titleZh}`);
  }

  // Maritime vessels, 8 pelagic islands & specialty harvest nodes
  assert.ok(SEAFARING_VESSELS_CATALOG.length >= 4);
  assert.equal(OFFSHORE_ISLANDS_AND_REEFS.length, 8);
  for (const isl of OFFSHORE_ISLANDS_AND_REEFS) {
    const cjk = countCjk(isl.nameZh);
    assert.ok(cjk >= 4 && cjk <= 10, `Island ${isl.id} nameZh exceeds 10 CJK (${cjk}): ${isl.nameZh}`);
  }
  for (const node of PELAGIC_ISLAND_SPECIALTY_NODES_CATALOG) {
    const cjk = countCjk(node.nameZh);
    assert.ok(cjk >= 4 && cjk <= 10, `Maritime node ${node.id} nameZh exceeds 10 CJK (${cjk}): ${node.nameZh}`);
  }

  const cutterSpec = SEAFARING_VESSELS_CATALOG.find((v) => v.id === 'lateen_merchant_cutter');
  assert.ok(cutterSpec);
  assert.ok(cutterSpec.lore.includes(resolveTerm('region.longbay_coast')));

  const maritimeDirector = new MaritimeSeafaringDirector3D({ headlessMetadataOnly: true });
  assert.ok(maritimeDirector);
});
