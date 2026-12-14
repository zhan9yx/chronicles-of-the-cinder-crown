/**
 * @file tests/wp/W6-B10/independent-residents-and-jrpg-ip-cleanup.test.js
 * W6-B10a Verification Suite:
 *   1. Four independent original town residents (Otto, Fran, Ruda, Penn) live in distinct cities
 *      and occupations with zero monster-cooking party grouping, aligned with src/i18n/lexicon.js.
 *   2. Additional reshaped original residents & guild (Betta, Oren, Kesso, South Quay Guild)
 *      and read-only legacy V1-V19 save ID compatibility via resolveCanonicalResidentId().
 *   3. scanSourceForCopyAndIp('src/data/WorldLoreAndDialogue.js') achieves 0 errors AND 0 warnings,
 *      with 2-10 CJK concise display names/labels and 100% NarrativeChoiceVerifier & export integrity.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import * as LoreModule from '../../../src/data/WorldLoreAndDialogue.js';
import {
  INDEPENDENT_RESIDENTS_REGISTRY,
  ISEKAI_NPC_DIALOGUE_TREES,
  CAMPFIRE_AND_DUNGEON_HOUSE_BANTERS,
  AMBIENT_WEATHER_AND_STRATUM_PARTY_DIALOGUES_V18,
  resolveCanonicalResidentId,
  getIndependentResidentProfile,
  lookupIsekaiNpcDialogueTree,
  getExpandedDialogueNode,
  advanceExpandedDialogueChoice,
} from '../../../src/data/WorldLoreAndDialogue.js';
import { resolveTerm } from '../../../src/i18n/index.js';
import { validateTextHygiene } from '../../../src/contracts/validators.js';
import { runFullNarrativeAndDialogueVerification } from '../../../src/narrative/index.js';
import { scanSourceForCopyAndIp } from '../../../scripts/engineering/check-copy-and-ip.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');

test('W6-B10a.1: Otto, Fran, Ruda, and Penn are four socially and geographically independent original residents aligned with lexicon.js', () => {
  const otto = getIndependentResidentProfile('npc_otto_renn');
  const fran = getIndependentResidentProfile('npc_fran_maret');
  const ruda = getIndependentResidentProfile('npc_ruda_pell');
  const penn = getIndependentResidentProfile('npc_penn_alder');

  assert.ok(otto && fran && ruda && penn, 'All four reshaped residents must exist in registry');

  // Exact lexicon alignment
  assert.equal(otto.nameZh, resolveTerm('npc.otto_renn'));
  assert.equal(otto.nameZh, '奥托');
  assert.equal(otto.homeCityZh, '铁脉城');
  assert.ok(otto.workplaceZh.includes('货运站'));

  assert.equal(fran.nameZh, resolveTerm('npc.fran_maret'));
  assert.equal(fran.nameZh, '芙兰');
  assert.equal(fran.homeCityZh, '盐灯城');
  assert.ok(fran.occupationZh.includes('面包师'));

  assert.equal(ruda.nameZh, resolveTerm('npc.ruda_pell'));
  assert.equal(ruda.nameZh, '露妲');
  assert.equal(ruda.polityZh, '晨星王国');
  assert.ok(ruda.occupationZh.includes('兽医'));

  assert.equal(penn.nameZh, resolveTerm('npc.penn_alder'));
  assert.equal(penn.nameZh, '佩恩');
  assert.equal(penn.regionZh, '长湾海岸');
  assert.ok(penn.workplaceZh.includes('秤房'));

  // Distinct hometowns and zero party affiliation
  const homeIds = new Set([otto.homeCityId, fran.homeCityId, ruda.homeCityId, penn.homeCityId]);
  assert.equal(homeIds.size, 4, 'All four residents must live in distinct cities/regions');
  for (const profile of [otto, fran, ruda, penn]) {
    assert.equal(profile.isIndependentResident, true);
    assert.equal(profile.partyId, null);
    assert.equal(profile.teammates.length, 0);
  }

  // Verify dialogue trees reflect distinct grounded professions with zero cross-member party grouping
  const ottoTree = lookupIsekaiNpcDialogueTree('npc_otto_renn');
  const franTree = lookupIsekaiNpcDialogueTree('npc_fran_maret');
  const rudaTree = lookupIsekaiNpcDialogueTree('npc_ruda_pell');
  const pennTree = lookupIsekaiNpcDialogueTree('npc_penn_alder');

  assert.ok(ottoTree.nodes.root.textZh.includes('货运') && ottoTree.nodes.root.textZh.includes('青纹银'));
  assert.ok(franTree.nodes.root.textZh.includes('盐灯城') && franTree.nodes.root.textZh.includes('酸面团'));
  assert.ok(rudaTree.nodes.root.textZh.includes('挽马') && rudaTree.nodes.root.textZh.includes(resolveTerm('mount.reedhorn')));
  assert.ok(pennTree.nodes.root.textZh.includes('秤房') && pennTree.nodes.root.textZh.includes(resolveTerm('guild.south_quay')));

  const fourIds = ['npc_otto_renn', 'npc_fran_maret', 'npc_ruda_pell', 'npc_penn_alder'];
  const fourNames = ['奥托', '芙兰', '露妲', '佩恩'];

  // Ensure none of the four trees mentions the other three residents as teammates
  const fourTrees = [ottoTree, franTree, rudaTree, pennTree];
  fourTrees.forEach((tree, idx) => {
    const serialized = JSON.stringify(tree.nodes);
    fourNames.forEach((otherName, otherIdx) => {
      if (otherIdx !== idx) {
        assert.equal(
          serialized.includes(otherName),
          false,
          `Tree ${tree.npcId} must be independent and not co-group with ${otherName}`
        );
      }
    });
  });

  // Ensure zero co-occurrence as a dungeon-cooking squad in any campfire or weather/stratum banter
  for (const banter of [...CAMPFIRE_AND_DUNGEON_HOUSE_BANTERS, ...AMBIENT_WEATHER_AND_STRATUM_PARTY_DIALOGUES_V18]) {
    const presentCount = (banter.participants || []).filter((p) => fourIds.includes(p)).length;
    assert.ok(
      presentCount <= 1,
      `Banter ${banter.id} must never assemble multiple former squad clones together (found ${presentCount})`
    );
  }
});

test('W6-B10a.2: Betta, Oren, Kesso, South Quay Guild & read-only legacy save ID aliases resolve cleanly', () => {
  assert.equal(INDEPENDENT_RESIDENTS_REGISTRY.npc_betta_elm.nameZh, resolveTerm('npc.betta_elm'));
  assert.equal(INDEPENDENT_RESIDENTS_REGISTRY.npc_betta_elm.nameZh, '贝妲');
  assert.equal(INDEPENDENT_RESIDENTS_REGISTRY.npc_oren_hale.nameZh, resolveTerm('npc.oren_hale'));
  assert.equal(INDEPENDENT_RESIDENTS_REGISTRY.npc_oren_hale.nameZh, '奥伦');
  assert.equal(INDEPENDENT_RESIDENTS_REGISTRY.npc_kesso_vale.nameZh, resolveTerm('npc.kesso_vale'));
  assert.equal(INDEPENDENT_RESIDENTS_REGISTRY.npc_kesso_vale.nameZh, '凯索');
  assert.equal(INDEPENDENT_RESIDENTS_REGISTRY.guild_south_quay.nameZh, resolveTerm('guild.south_quay'));
  assert.equal(INDEPENDENT_RESIDENTS_REGISTRY.guild_south_quay.nameZh, '南码头商会');

  // Legacy V1-V19 save keys resolve read-only to canonical reshaped IDs
  const legacyPairs = [
    ['laios', 'npc_otto_renn'],
    ['npc_laio_ironcauldron', 'npc_otto_renn'],
    ['isekai_dialogue_laio_ironcauldron', 'npc_otto_renn'],
    ['senshi', 'npc_fran_maret'],
    ['npc_senshi_rockstove', 'npc_fran_maret'],
    ['marcille', 'npc_ruda_pell'],
    ['npc_maru_starleaf', 'npc_ruda_pell'],
    ['chilchuck', 'npc_penn_alder'],
    ['npc_chil_copperlock', 'npc_penn_alder'],
    ['nyanta', 'npc_betta_elm'],
    ['van_richten', 'npc_oren_hale'],
    ['dullahan_general', 'npc_kesso_vale'],
    ['npc_dullahan_caius', 'npc_kesso_vale'],
    ['crescent_alliance', 'guild_south_quay'],
  ];

  for (const [legacyKey, expectedCanonical] of legacyPairs) {
    assert.equal(
      resolveCanonicalResidentId(legacyKey),
      expectedCanonical,
      `Legacy key ${legacyKey} should resolve to ${expectedCanonical}`
    );
  }

  // Verify dialogue open & choice advance work via both canonical IDs and legacy save IDs
  for (const probeKey of ['npc_otto_renn', 'npc_senshi_rockstove', 'npc_betta_elm', 'npc_oren_hale', 'npc_dullahan_caius']) {
    const rootNode = getExpandedDialogueNode(probeKey, 'root', { worldFlags: {} });
    assert.ok(rootNode && Array.isArray(rootNode.choices) && rootNode.choices.length >= 2);
    const step = advanceExpandedDialogueChoice(probeKey, 'root', rootNode.choices[0].id, { worldFlags: {} });
    assert.equal(step.ok, true);
    assert.equal(Object.isFrozen(step.domainIntent), true);
  }

  // Non-enumerable legacy property access compatibility on ISEKAI_NPC_DIALOGUE_TREES
  assert.equal(ISEKAI_NPC_DIALOGUE_TREES.npc_laio_ironcauldron, ISEKAI_NPC_DIALOGUE_TREES.npc_otto_renn);
  assert.equal(Object.keys(ISEKAI_NPC_DIALOGUE_TREES).includes('npc_laio_ironcauldron'), false);
  assert.equal(Object.keys(ISEKAI_NPC_DIALOGUE_TREES).includes('npc_otto_renn'), true);
});

test('W6-B10a.3: WorldLoreAndDialogue.js passes check-copy-and-ip with 0 errors and 0 warnings, concise 2-10 CJK names, and full narrative graph verification', () => {
  const relPath = 'src/data/WorldLoreAndDialogue.js';
  const absPath = path.join(REPO_ROOT, relPath);
  const content = fs.readFileSync(absPath, 'utf8');

  const issues = scanSourceForCopyAndIp(content, relPath);
  const errors = issues.filter((x) => x.severity === 'error');
  const warnings = issues.filter((x) => x.severity === 'warn');

  assert.equal(errors.length, 0, `Expected 0 IP/jargon errors, found: ${JSON.stringify(errors)}`);
  assert.equal(warnings.length, 0, `Expected 0 bloated-name/IP warnings, found: ${JSON.stringify(warnings)}`);

  // Verify every nameZh / titleZh / labelZh in WorldLoreAndDialogue.js is 2..10 CJK chars
  const nameLineRegex = /\b(?:nameZh|titleZh|labelZh)\s*:\s*['"]([^'"]+)['"]/g;
  let match;
  let checkedDisplayFields = 0;
  while ((match = nameLineRegex.exec(content)) !== null) {
    checkedDisplayFields += 1;
    const cjkChars = (match[1].match(/[\u4e00-\u9fff]/g) || []).length;
    assert.ok(
      cjkChars >= 2 && cjkChars <= 10,
      `Display field "${match[1]}" has ${cjkChars} CJK chars (expected 2..10)`
    );
  }
  assert.ok(checkedDisplayFields >= 350, `Expected >= 350 display name/title/label fields, checked ${checkedDisplayFields}`);

  // Verify full narrative graph, choice links, relic bindings, and text hygiene
  const verification = runFullNarrativeAndDialogueVerification();
  assert.equal(verification.ok, true, JSON.stringify(verification.dialogueReport));
  assert.equal(verification.dialogueReport.brokenNodeLinksCount, 0);
  assert.equal(verification.dialogueReport.unresolvedDialogueRelicsCount, 0);
  assert.equal(verification.dialogueReport.hygieneViolationsCount, 0);
  assert.equal(verification.dialogueReport.affinityLeakViolationsCount, 0);

  // Verify self hygiene on this test file and handoff
  assert.equal(validateTextHygiene(fs.readFileSync(__filename, 'utf8')).ok, true);

  // Verify all historical public exports on WorldLoreAndDialogue.js remain intact
  const requiredExports = [
    'SIX_NEUTRAL_FACTION_IDS',
    'SIX_NEUTRAL_ENCLAVES_LORE_CATALOG',
    'SIX_NEUTRAL_ENCLAVES_LIST',
    'NEUTRAL_LEADER_DIALOGUE_TREES',
    'getNeutralLeaderDialogueNode',
    'selectNeutralLeaderDialogueChoice',
    'FIELD_UTILITY_PROPS_INSCRIPTIONS_CODEX',
    'HOSTILE_TWENTY_FIVE_UNIT_ECOLOGY_AND_TACTICS_CODEX',
    'HOSTILE_TWENTY_FIVE_UNITS_LIST',
    'getHostileUnitTacticalDossier',
    'listHostileUnitsByFaction',
    'FIFTEEN_POWER_TREATY_ENVOY_DIALOGUE_TREES',
    'COMPANION_DESTINY_DIALOGUE_TREES',
    'PATROL_AND_ARTISAN_DIALOGUE_TREES',
    'V17_HYDROLOGY_WONDERS_ENCYCLOPEDIA',
    'TEN_ANCIENT_LABYRINTH_MECHANISMS_CODEX',
    'TWELVE_LEGENDARY_FACTION_SETS_LORE_CODEX',
    'ISEKAI_NPC_DIALOGUE_TREES',
    'CAMPFIRE_AND_DUNGEON_HOUSE_BANTERS',
    'AMBIENT_WEATHER_AND_STRATUM_PARTY_DIALOGUES_V18',
    'getContextualWeatherOrStratumBanter',
    'lookupIsekaiNpcDialogueTree',
    'resolveDynamicEchoDialogue',
    'getExpandedDialogueNode',
    'advanceExpandedDialogueChoice',
    'V19_HIDDEN_DEMEANOR_TIERS_4',
    'V19_ORGANIC_NPC_ARCHETYPES_12',
    'V19_SPECIALIST_GUILD_ARCHETYPES_14',
    'V19_ORGANIC_DEMEANOR_DIALOGUES',
    'resolveHiddenDemeanorTierKey',
    'getOrganicNpcDemeanorDialogue',
    'advanceOrganicNpcDemeanorChoice',
    'formatCompactRpgDialogueExchange',
    'getV17WorldEncyclopediaSummary',
    'INDEPENDENT_RESIDENTS_REGISTRY',
    'resolveCanonicalResidentId',
    'getIndependentResidentProfile',
  ];
  for (const sym of requiredExports) {
    assert.ok(Object.prototype.hasOwnProperty.call(LoreModule, sym), `Missing export ${sym}`);
  }
});
