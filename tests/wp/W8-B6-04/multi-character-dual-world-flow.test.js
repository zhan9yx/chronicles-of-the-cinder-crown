/**
 * @file tests/wp/W8-B6-04/multi-character-dual-world-flow.test.js
 * Comprehensive automated verification suite for W8-B6-04:
 *   1. TitleMenuView: automatic purification of legacy hardcoded Mill Gorge ("碎石水车峡谷")
 *      & >55-char epigraphs into open-world i18n copy, custom short epigraph preservation,
 *      and ProfileRosterStore character/world count badge.
 *   2. Single-user Multi-Character Roster (3 characters) x Dual-World Presets
 *      (free_random with unseen-seed & RARITY_TUNING_PRESETS + official_standard 'standard_01'
 *      locked to getOfficialWorldPreset('standard_01')) with decoupled permanent IDs
 *      (prof_*, pass_*, world_*, camp_*), private unified hiddenFortune, and V20 dual-slice
 *      SaveEnvelope validation.
 *   3. Cross-World Character Carryover (use_existing_passport): carrying a Lv.12 character
 *      with provenance-inscribed equipment, skills, recipes, blueprints, mounts, pets, and
 *      private hiddenFortune into a 2nd brand-new world and an external friend world with
 *      0 GP default new-world wallet and ZERO pollution of World 1 progress or treasury.
 *   4. CreatorWizardView UI integration: roster selector bar, dual-world mode switcher,
 *      official seed input locking, zero hiddenFortune leakage in HTML, and zero bottom
 *      clipping across 1280x800 and 1280x720 viewports.
 *   5. Strict text/CSS hygiene (0 Unicode emoji, 0 spaced middle-dots, 0 GPU blur filters)
 *      and 0 static circular imports.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  validateCharacterRecord,
  validateSaveEnvelope,
  validateTextHygiene,
} from '../../../src/contracts/validators.js';
import { getOfficialWorldPreset } from '../../../src/core/GrandHubTopologySpec.js';
import { getPublicFortuneView } from '../../../src/core/HiddenLuckService.js';
import {
  isValidIdentityId,
  validateDecoupledIdentityBundle,
} from '../../../src/core/IdentityIds.js';
import { RARITY_TUNING_PRESETS } from '../../../src/core/RarityTuningConfig.js';
import { composeLegacyCompatibleEnvelope } from '../../../src/save/PortableSaveMigration.js';
import { createProfileRosterStore } from '../../../src/save/ProfileRosterStore.js';
import {
  CampaignDraft,
  extractPublicPassportSummary,
} from '../../../src/app/CampaignDraft.js';
import {
  CampaignFactory,
  CampaignValidationError,
} from '../../../src/app/CampaignFactory.js';
import {
  DEFAULT_OPEN_WORLD_EPIGRAPH_ZH,
  loadTitleRosterSummary,
  renderStandardTitleMenuHtml,
  sanitizeTitleEpigraph,
} from '../../../src/ui/hud/TitleMenuView.js';
import {
  bindCreatorWizardExtendedEvents,
  buildCanonicalCreatorSubmission,
  getCreatorWizardStylesCss,
  renderCreatorWizardHtml,
  verifyCreatorWizardViewportSafety,
} from '../../../src/ui/hud/CreatorWizardView.js';
import { computeCreatorWizardLayoutMetrics } from '../../../src/ui/hud/HudLayoutMetrics.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');

/* ============================================================================
 * Minimal In-Memory Storage Adapter & Lightweight DOM Container for UI Tests
 * ========================================================================== */

function createMemoryStorageAdapter() {
  const map = new Map();
  return {
    async read(key) {
      return map.has(key) ? map.get(key) : null;
    },
    async write(key, value) {
      map.set(key, String(value));
    },
    async delete(key) {
      map.delete(key);
    },
    async list(prefix = '') {
      const out = [];
      for (const [key, value] of map.entries()) {
        if (key.startsWith(prefix)) {
          out.push({ key, value });
        }
      }
      return out;
    },
  };
}

const VOID_HTML_TAGS = new Set(['br', 'hr', 'img', 'input', 'meta', 'link', 'path', 'circle', 'rect']);

class SimpleDomNode {
  constructor(tagName = 'div') {
    this.tagName = String(tagName).toUpperCase();
    this.parentElement = null;
    this.children = [];
    this.attrs = new Map();
    this.listeners = new Map();
    this.text = '';
    this._html = '';
    this.value = '';
    this.disabled = false;
  }

  setAttribute(k, v) {
    const key = String(k).toLowerCase();
    const val = String(v ?? '');
    this.attrs.set(key, val);
    if (key === 'value') this.value = val;
    if (key === 'disabled') this.disabled = true;
  }

  getAttribute(k) {
    const key = String(k).toLowerCase();
    return this.attrs.has(key) ? this.attrs.get(key) : null;
  }

  hasAttribute(k) {
    return this.attrs.has(String(k).toLowerCase());
  }

  appendChild(child) {
    child.parentElement = this;
    this.children.push(child);
    return child;
  }

  get textContent() {
    return this.text + this.children.map((c) => c.textContent).join('');
  }

  get innerHTML() {
    return this._html;
  }

  set innerHTML(html) {
    this._html = String(html ?? '');
    this.children = [];
    this.text = '';
    parseHtmlInto(this._html, this);
  }

  matchesSelector(sel) {
    const attrMatches = [...sel.matchAll(/\[([a-zA-Z0-9_-]+)(?:="([^"]*)")?\]/g)];
    if (attrMatches.length === 0) return false;
    for (const m of attrMatches) {
      const attrName = m[1].toLowerCase();
      const expectedVal = m[2];
      if (!this.attrs.has(attrName)) return false;
      if (expectedVal !== undefined && this.attrs.get(attrName) !== expectedVal) {
        return false;
      }
    }
    return true;
  }

  closest(sel) {
    let cur = this;
    while (cur) {
      if (cur.matchesSelector(sel)) return cur;
      cur = cur.parentElement;
    }
    return null;
  }

  querySelectorAll(sel) {
    const out = [];
    const walk = (node) => {
      for (const child of node.children) {
        if (child.matchesSelector(sel)) out.push(child);
        walk(child);
      }
    };
    walk(this);
    return out;
  }

  querySelector(sel) {
    return this.querySelectorAll(sel)[0] || null;
  }

  addEventListener(type, fn) {
    const list = this.listeners.get(type) || [];
    list.push(fn);
    this.listeners.set(type, list);
  }

  removeEventListener(type, fn) {
    const list = this.listeners.get(type) || [];
    this.listeners.set(
      type,
      list.filter((item) => item !== fn)
    );
  }

  dispatchEvent(ev) {
    const eventObj = { ...ev, target: ev.target || this };
    let cur = this;
    while (cur) {
      const list = cur.listeners.get(eventObj.type) || [];
      for (const fn of list) {
        fn(eventObj);
      }
      cur = cur.parentElement;
    }
  }

  click() {
    if (this.disabled) return;
    this.dispatchEvent({ type: 'click', target: this });
  }
}

function parseHtmlInto(html, rootNode) {
  const tokenRegex = /<\/?([a-zA-Z0-9_-]+)([^>]*)>|([^<]+)/g;
  const stack = [rootNode];
  let match;
  while ((match = tokenRegex.exec(html)) !== null) {
    const full = match[0];
    if (match[3] !== undefined) {
      const txt = match[3];
      if (txt) {
        const textHolder = new SimpleDomNode('#text');
        textHolder.text = txt;
        stack[stack.length - 1].appendChild(textHolder);
      }
      continue;
    }
    const tag = match[1].toLowerCase();
    const rawAttrs = match[2] || '';
    const isClosing = full.startsWith('</');
    const isSelfClosing = rawAttrs.trim().endsWith('/') || VOID_HTML_TAGS.has(tag);

    if (isClosing) {
      if (stack.length > 1) stack.pop();
      continue;
    }

    const el = new SimpleDomNode(tag);
    const attrRegex = /([a-zA-Z0-9_:-]+)(?:="([^"]*)")?/g;
    let am;
    while ((am = attrRegex.exec(rawAttrs)) !== null) {
      if (am[1] === '/') continue;
      const val = am[2] !== undefined ? am[2].replace(/&quot;/g, '"').replace(/&amp;/g, '&') : '';
      el.setAttribute(am[1], val);
    }
    stack[stack.length - 1].appendChild(el);
    if (!isSelfClosing) {
      stack.push(el);
    }
  }
}

/* ============================================================================
 * W8-B6-04 Test Suite
 * ========================================================================== */

test('T(W8-B6-04)-1: TitleMenuView purifies legacy Mill Gorge epigraph from main.js, preserves valid short epigraphs, and renders ProfileRosterStore badge', async () => {
  // Exact 144-char legacy hardcoded epigraph passed from read-only src/main.js:1677
  const legacyMainJsEpigraph =
    '冬至夜裂冠坠渊后，你仅揣着一纸寻常的灰铁行商催货契踏入碎石水车峡谷。十八座边塞城镇与灰星冒险者公会分亭灯火通明，河湾栈桥游鱼跃水、营火铁锅浓汤翻滚，十二处区域集市商队在古道交错；唯有亲手勘验散落荒野的物证，真正的宿命主线才会浮出水面。';

  const purified = sanitizeTitleEpigraph(legacyMainJsEpigraph);
  assert.equal(purified.includes('碎石水车峡谷'), false);
  assert.equal(purified.includes('水车峡谷'), false);
  assert.equal(purified, DEFAULT_OPEN_WORLD_EPIGRAPH_ZH);

  // Short string containing 水车峡谷 is also purified
  assert.equal(sanitizeTitleEpigraph('踏入碎石水车峡谷启程').includes('水车峡谷'), false);

  // Valid short custom epigraph passed by callers/tests is preserved verbatim
  const validCustomEpigraph = '晨星与灰湾潮声交汇，静候旅人启程。';
  assert.equal(sanitizeTitleEpigraph(validCustomEpigraph), validCustomEpigraph);

  // Empty roster store -> badge gracefully hidden
  const rosterStore = createProfileRosterStore({
    storageAdapter: createMemoryStorageAdapter(),
  });
  const emptySummary = await loadTitleRosterSummary(rosterStore);
  assert.equal(emptySummary.visible, false);

  const htmlWithoutRoster = renderStandardTitleMenuHtml({
    hasSave: false,
    epigraph: legacyMainJsEpigraph,
    rosterSummary: emptySummary,
  });
  assert.equal(htmlWithoutRoster.includes('碎石水车峡谷'), false);
  assert.equal(htmlWithoutRoster.includes(DEFAULT_OPEN_WORLD_EPIGRAPH_ZH), true);
  assert.equal(htmlWithoutRoster.includes('data-title-roster-badge="1"'), false);

  // Register 2 characters and 2 worlds -> badge renders exact counts
  await rosterStore.getOrCreateDefaultProfile({ profileId: 'prof_default_local' });
  await rosterStore.createCharacterPassport('prof_default_local', {
    name: '铁砧巴伦',
    raceId: 'dwarf',
    classId: 'paladin',
    originId: 'origin_smith_apprentice',
  });
  await rosterStore.createCharacterPassport('prof_default_local', {
    name: '翠影莉雅',
    raceId: 'elf',
    classId: 'ranger',
    originId: 'origin_border_hunter',
  });
  await rosterStore.createWorldInstance('prof_default_local', {
    worldMode: 'free_random',
    worldSeed: 'CINDER-4102-FORGE',
  });
  await rosterStore.createWorldInstance('prof_default_local', {
    worldMode: 'official_standard',
    presetId: 'standard_01',
  });

  const populatedSummary = await loadTitleRosterSummary(rosterStore);
  assert.equal(populatedSummary.visible, true);
  assert.equal(populatedSummary.characterCount, 2);
  assert.equal(populatedSummary.worldCount, 2);

  const htmlWithRoster = renderStandardTitleMenuHtml({
    hasSave: true,
    epigraph: legacyMainJsEpigraph,
    rosterSummary: populatedSummary,
  });
  assert.equal(htmlWithRoster.includes('data-title-roster-badge="1"'), true);
  assert.equal(htmlWithRoster.includes('data-roster-characters="2"'), true);
  assert.equal(htmlWithRoster.includes('data-roster-worlds="2"'), true);
  assert.equal(htmlWithRoster.includes('已登记 2 名角色'), true);
  assert.equal(htmlWithRoster.includes('2 个世界'), true);
});

test('T(W8-B6-04)-2: Single user creates 3 independent characters across 2 world modes (free_random + official_standard standard_01) with decoupled IDs and private hiddenFortune', async () => {
  const rosterStore = createProfileRosterStore({
    storageAdapter: createMemoryStorageAdapter(),
  });
  const profileId = 'prof_default_local';
  const std01 = getOfficialWorldPreset('standard_01');
  assert.ok(std01);

  // Character 1 -> World 1 (free_random + GENEROUS_ADVENTURE rarity preset + unseen seed)
  const draft1 = new CampaignDraft({
    profileId,
    worldMode: 'free_random',
    rarityPresetId: 'GENEROUS_ADVENTURE',
    difficultyId: 'balanced',
    character: {
      name: '矮人锻师托尔',
      raceId: 'dwarf',
      classId: 'fighter',
      originId: 'origin_smith_apprentice',
      allegianceFactionId: 'faction_bronze_anvil_court',
      birthMode: 'recommended_homeland',
    },
  });
  const unseenSeed1 = draft1.recommendUnseenSeed([std01.worldSeed, 'CINDER-1111-OLD']);
  assert.notEqual(unseenSeed1, std01.worldSeed);
  assert.notEqual(unseenSeed1, 'CINDER-1111-OLD');

  const camp1 = await CampaignFactory.createWithRoster(draft1.getSnapshot(), { rosterStore });

  // Character 2 -> World 2 (official_standard 'standard_01', locked seed & generatorVersion 3)
  const draft2 = new CampaignDraft({
    profileId,
    worldMode: 'official_standard',
    officialPresetId: 'standard_01',
    difficultyId: 'tactical',
    character: {
      name: '林盟游侠希尔',
      raceId: 'elf',
      subraceId: 'wood_elf',
      classId: 'ranger',
      originId: 'origin_border_hunter',
      allegianceFactionId: 'faction_verdant_bough_pact',
      birthMode: 'recommended_homeland',
    },
  });
  assert.equal(draft2.isSeedLocked, true);
  assert.equal(draft2.seed, std01.worldSeed);
  assert.equal(draft2.generatorVersion, std01.generatorVersion);
  assert.throws(() => draft2.setSeed('CINDER-9999-HACK'), /locks worldSeed/);
  assert.throws(() => draft2.regenerateSeed(), /locks worldSeed/);

  const camp2 = await CampaignFactory.createWithRoster(draft2.getSnapshot(), { rosterStore });

  // Character 3 -> Enters existing World 2 (official_standard)
  const draft3 = new CampaignDraft({
    profileId,
    worldMode: 'free_random',
    rarityPresetId: 'SCARCE_HARDCORE',
    difficultyId: 'honor',
    character: {
      name: '悬渡术士维拉',
      raceId: 'tiefling',
      classId: 'sorcerer',
      originId: 'origin_fallen_scholar',
      allegianceFactionId: 'faction_whitegull_free_port',
      birthMode: 'recommended_homeland',
    },
  });
  const camp3 = await CampaignFactory.createWithRoster(draft3.getSnapshot(), {
    rosterStore,
    existingWorldInstance: camp2.worldInstance,
    worldId: camp2.worldId,
  });

  // Verify decoupled permanent IDs across all 3 launches
  for (const camp of [camp1, camp2, camp3]) {
    assert.equal(isValidIdentityId(camp.profileId, 'profile'), true);
    assert.equal(isValidIdentityId(camp.passportId, 'passport'), true);
    assert.equal(isValidIdentityId(camp.worldId, 'world'), true);
    assert.equal(isValidIdentityId(camp.campaignId, 'campaign'), true);
    const idCheck = validateDecoupledIdentityBundle({
      profileId: camp.profileId,
      passportId: camp.passportId,
      worldId: camp.worldId,
      campaignId: camp.campaignId,
    });
    assert.equal(idCheck.valid, true);

    // Contract validation of SaveEnvelope + dual-slice pointers
    const envCheck = validateSaveEnvelope(camp.initialSaveEnvelope);
    assert.equal(envCheck.ok, true, JSON.stringify(envCheck.errors));
    assert.equal(camp.initialSaveEnvelope.profileId, profileId);
    assert.equal(camp.initialSaveEnvelope.passportRef.id, camp.passportId);
    assert.equal(camp.initialSaveEnvelope.worldInstanceRef.id, camp.worldId);
    assert.equal(camp.initialSaveEnvelope.dualSliceVersion, 1);

    // Legacy dual-slice envelope composition round-trips cleanly
    const composed = composeLegacyCompatibleEnvelope(camp.passport, camp.worldInstance);
    assert.equal(validateSaveEnvelope(composed).ok, true);

    // Every inventory item has a permanent inst_* instanceId
    assert.ok(camp.character.inventory.length > 0);
    for (const item of camp.character.inventory) {
      assert.equal(typeof item.instanceId, 'string');
      assert.equal(item.instanceId.startsWith('inst_'), true);
    }

    // Hidden fortune exists privately on passport, works with HiddenLuckService, and NEVER leaks onto CharacterRecord
    assert.equal('hiddenFortune' in camp.character, false);
    assert.equal('baseLuck' in camp.character, false);
    assert.equal(typeof camp.passport.hiddenFortune.baseLuck, 'number');
    assert.equal(Array.isArray(camp.passport.hiddenFortune.seedVector), true);
    assert.equal(camp.passport.hiddenFortune.seedVector.length, 4);

    const publicOmen = getPublicFortuneView(camp.passport.hiddenFortune);
    assert.equal(typeof publicOmen.omenBand, 'string');
    assert.equal(typeof publicOmen.readingText, 'string');
    assert.equal('baseLuck' in publicOmen, false);
  }

  // Distinct passportIds for the 3 characters, and 2 distinct worlds registered on the single user profile
  const passportSet = new Set([camp1.passportId, camp2.passportId, camp3.passportId]);
  assert.equal(passportSet.size, 3);
  assert.notEqual(camp1.worldId, camp2.worldId);
  assert.equal(camp3.worldId, camp2.worldId);

  // Verify official_standard locks on World 2
  assert.equal(camp2.worldMode, 'official_standard');
  assert.equal(camp2.officialPresetId, 'standard_01');
  assert.equal(camp2.seed, 'CINDER-STD-01-GREYBAYS-4917');
  assert.equal(camp2.generatorVersion, 3);
  assert.equal(camp2.worldInstance.generation.worldSeed, 'CINDER-STD-01-GREYBAYS-4917');
  assert.equal(camp2.worldInstance.generation.generatorVersion, 3);
  assert.equal(camp2.worldInstance.generation.hubTopologyVersion, 1);
  assert.equal(camp2.worldInstance.generation.rarityPlanVersion, 1);

  // Verify free_random rarity tuning preset applied on World 1
  assert.equal(camp1.worldMode, 'free_random');
  assert.equal(camp1.rarityPresetId, 'GENEROUS_ADVENTURE');
  assert.equal(
    camp1.rarityTuningProfile.globalEncounterMultiplier,
    RARITY_TUNING_PRESETS.GENEROUS_ADVENTURE.globalEncounterMultiplier
  );

  // Tampering official_standard seed in CampaignFactory.create fails explicitly
  assert.throws(
    () =>
      CampaignFactory.create({
        ...draft2.getSnapshot(),
        seed: 'CINDER-0000-TAMPERED',
      }),
    (err) =>
      err instanceof CampaignValidationError &&
      err.errors.some((e) => e.code === 'LOCKED_OFFICIAL_WORLD_SEED_MISMATCH')
  );

  // Verify ProfileRosterStore holds 3 characters and 2 worlds under the single profile
  const profRead = await rosterStore.getProfile(profileId);
  assert.equal(profRead.ok, true);
  assert.equal(profRead.profile.passportIds.length, 3);
  assert.equal(profRead.profile.worldIds.length, 2);
});

test('T(W8-B6-04)-3: Carrying high-level character with provenance-inscribed gear into 2nd new world preserves 100% character assets with 0 GP default new-world wallet and ZERO World 1 pollution', async () => {
  const rosterStore = createProfileRosterStore({
    storageAdapter: createMemoryStorageAdapter(),
  });
  const profileId = 'prof_default_local';

  // Step 1: Create Character 1 in World 1 (free_random)
  const draftWorld1 = new CampaignDraft({
    profileId,
    worldMode: 'free_random',
    seed: 'CINDER-5150-IRONHOME',
    difficultyId: 'tactical',
    character: {
      name: '灰誓圣骑凯恩',
      raceId: 'human',
      classId: 'paladin',
      originId: 'origin_border_hunter',
      allegianceFactionId: 'faction_dawncrown_realm',
    },
  });
  const world1Launch = await CampaignFactory.createWithRoster(draftWorld1.getSnapshot(), {
    rosterStore,
  });
  const char1PassportId = world1Launch.passportId;
  const world1Id = world1Launch.worldId;
  const originalHiddenFortune = structuredClone(world1Launch.passport.hiddenFortune);

  // Step 2: Simulate mid/late-game progression in World 1:
  // Lv.12, 100,000 XP, provenance-inscribed mythic blade, skills, recipes, blueprints, mount, pet, 680 GP in World 1, completed quests
  const provenanceStamp = {
    instanceId: 'inst_cinder_oath_greatsword_01',
    originWorldId: world1Id,
    originWorldSeedDigest: '5150AF',
    firstOwnerPassportId: char1PassportId,
    acquiredAtEpochDay: 18,
    discoveryCategory: 'boss_relic',
    rarityTier: 4,
  };
  const inscribedSword = {
    id: 'wpn_cinder_oath_greatsword',
    instanceId: 'inst_cinder_oath_greatsword_01',
    quantity: 1,
    provenanceStamp,
  };

  const upgradedPassRes = await rosterStore.updateCharacterPassport(char1PassportId, {
    progression: {
      ...world1Launch.passport.progression,
      level: 12,
      experience: 100000,
      abilities: { STR: 20, DEX: 12, CON: 16, INT: 10, WIS: 14, CHA: 18 },
      learnedSkillIds: ['athletics', 'intimidation', 'overskill_aegis_break'],
      recipeIds: ['recipe_hearth_roast', 'recipe_ironbark_tonic'],
      blueprintIds: ['bp_stone_watchtower_v1'],
    },
    possessions: {
      ...world1Launch.passport.possessions,
      travelGoldGp: 680,
      inventory: [...world1Launch.passport.possessions.inventory, inscribedSword],
      equippedBySlot: {
        ...world1Launch.passport.possessions.equippedBySlot,
        main_hand: 'wpn_cinder_oath_greatsword',
      },
      mountIds: ['mount_ashen_destrier'],
      pets: [{ id: 'pet_ember_hound', nameZh: '烬爪猎犬', bondTier: 3 }],
      companionIds: ['pet_ember_hound'],
    },
    provenanceRefs: ['inst_cinder_oath_greatsword_01'],
  });
  assert.equal(upgradedPassRes.ok, true);

  const world1ProgressRes = await rosterStore.updateWorldInstance(world1Id, {
    memberships: {
      [char1PassportId]: {
        ...world1Launch.worldInstance.memberships[char1PassportId],
        walletGoldGp: 680,
      },
    },
    economy: { goldGp: 680, copperMinor: 25 },
    questState: {
      activeQuestIds: ['quest_cinder_gate_seal'],
      completedQuestIds: ['quest_forge_awakening', 'quest_harbor_convoy'],
      worldFlags: { ironhomeLiberated: true },
    },
    deepwellProgress: {
      deepwellId: `deepwell_${world1Id}`,
      deepestFloorReached: 7,
      unlockedEntrances: ['enclave_caravan_greysail_cove_port'],
      defeatedBossIds: ['boss_abyssal_warden'],
      claimedFloorRewardKeys: ['floor_5_chest'],
      floorStates: {},
    },
  });
  assert.equal(world1ProgressRes.ok, true);

  // Step 3: Load roster into a fresh CampaignDraft, select existing Lv.12 character, and launch a 2nd NEW world (official_standard 'standard_01')
  const draftWorld2 = new CampaignDraft({
    profileId,
    worldMode: 'official_standard',
    officialPresetId: 'standard_01',
    difficultyId: 'honor',
  });
  const loadedCards = await draftWorld2.loadRosterFromStore(rosterStore, { profileId });
  assert.equal(loadedCards.length, 1);
  assert.equal(loadedCards[0].level, 12);
  assert.equal(loadedCards[0].provenanceCount, 1);
  assert.equal('hiddenFortune' in loadedCards[0], false);

  draftWorld2.selectExistingPassport(char1PassportId);
  assert.equal(draftWorld2.characterSourceMode, 'use_existing_passport');
  assert.equal(draftWorld2.selectedPassportId, char1PassportId);

  const world2Launch = await CampaignFactory.createWithRoster(draftWorld2.getSnapshot(), {
    rosterStore,
  });
  const world2Id = world2Launch.worldId;
  assert.notEqual(world2Id, world1Id);

  // Verify 100% character progression, inscribed provenance gear, skills, recipes, blueprints, mounts, pets & hiddenFortune carried over!
  assert.equal(world2Launch.passportId, char1PassportId);
  assert.equal(world2Launch.character.level, 12);
  assert.equal(world2Launch.character.xp, 100000);
  assert.deepEqual(world2Launch.character.abilities, {
    STR: 20,
    DEX: 12,
    CON: 16,
    INT: 10,
    WIS: 14,
    CHA: 18,
  });
  const carriedSword = world2Launch.character.inventory.find(
    (it) => it.instanceId === 'inst_cinder_oath_greatsword_01'
  );
  assert.ok(carriedSword, 'Provenance-inscribed weapon must carry over with identical instanceId');
  assert.deepEqual(carriedSword.provenanceStamp, provenanceStamp);
  assert.deepEqual(world2Launch.passport.progression.learnedSkillIds, [
    'athletics',
    'intimidation',
    'overskill_aegis_break',
  ]);
  assert.deepEqual(world2Launch.passport.progression.recipeIds, [
    'recipe_hearth_roast',
    'recipe_ironbark_tonic',
  ]);
  assert.deepEqual(world2Launch.passport.progression.blueprintIds, ['bp_stone_watchtower_v1']);
  assert.deepEqual(world2Launch.passport.possessions.mountIds, ['mount_ashen_destrier']);
  assert.equal(world2Launch.passport.possessions.pets.length, 1);
  assert.equal(world2Launch.passport.hiddenFortune.baseLuck, originalHiddenFortune.baseLuck);
  assert.equal(
    world2Launch.passport.hiddenFortune.fateTurbulence,
    originalHiddenFortune.fateTurbulence
  );
  assert.deepEqual(
    world2Launch.passport.hiddenFortune.seedVector,
    originalHiddenFortune.seedVector
  );

  // Verify Day-1 economy protection on brand-new World 2: starts at 0 GP wallet, homeWorldId stays World 1!
  assert.equal(world2Launch.character.goldGp, 0);
  assert.equal(world2Launch.initialSaveEnvelope.character.goldGp, 0);
  assert.equal(world2Launch.initialSaveEnvelope.systems.economy.goldGp, 0);
  assert.equal(world2Launch.worldInstance.memberships[char1PassportId].walletGoldGp, 0);
  assert.equal(world2Launch.passport.homeWorldId, world1Id);
  assert.equal(world2Launch.passport.activeWorldId, world2Id);
  assert.equal(validateCharacterRecord(world2Launch.character).ok, true);
  assert.equal(validateSaveEnvelope(world2Launch.initialSaveEnvelope).ok, true);

  // Step 4: Verify external friend world visit with explicit travelGoldGp allowance (45 GP)
  const friendVisit = await CampaignFactory.createWithRoster(
    {
      ...draftWorld2.getSnapshot(),
      travelGoldGp: 45,
    },
    {
      rosterStore,
      externalWorldDescriptor: {
        worldId: 'world_friend_host_9001',
        ownerProfileId: 'prof_friend_remote01',
        roomId: 'room_friend_session01',
      },
    }
  );
  assert.equal(friendVisit.character.goldGp, 45);
  assert.equal(friendVisit.passport.homeWorldId, world1Id);
  assert.equal(friendVisit.passport.activeWorldId, 'world_friend_host_9001');

  // Step 5: Verify World 1 in ProfileRosterStore suffered ZERO pollution!
  const world1Readback = await rosterStore.getWorldInstance(world1Id);
  assert.equal(world1Readback.ok, true);
  assert.equal(world1Readback.worldInstance.worldSeed, 'CINDER-5150-IRONHOME');
  assert.equal(world1Readback.worldInstance.memberships[char1PassportId].walletGoldGp, 680);
  assert.equal(world1Readback.worldInstance.economy.goldGp, 680);
  assert.deepEqual(world1Readback.worldInstance.questState.completedQuestIds, [
    'quest_forge_awakening',
    'quest_harbor_convoy',
  ]);
  assert.equal(world1Readback.worldInstance.questState.worldFlags.ironhomeLiberated, true);
  assert.equal(world1Readback.worldInstance.deepwellProgress.deepestFloorReached, 7);
});

test('T(W8-B6-04)-4: CreatorWizardView roster selector bar, dual-world mode switcher, official seed lock, zero hiddenFortune HTML leak, and 1280x800 / 1280x720 zero bottom clipping', async () => {
  const rosterStore = createProfileRosterStore({
    storageAdapter: createMemoryStorageAdapter(),
  });
  await rosterStore.getOrCreateDefaultProfile({ profileId: 'prof_default_local' });
  const createdPass = await rosterStore.createCharacterPassport('prof_default_local', {
    name: '石窑麦师芙兰',
    raceId: 'halfling',
    classId: 'bard',
    originId: 'origin_caravan_clerk',
    level: 6,
    inventory: [
      {
        id: 'tool_hearth_peel',
        instanceId: 'inst_hearth_peel_01',
        quantity: 1,
        provenanceStamp: {
          instanceId: 'inst_hearth_peel_01',
          originWorldSeedDigest: '77AA',
          firstOwnerPassportId: 'pass_seed_init',
        },
      },
    ],
  });
  assert.equal(createdPass.ok, true);
  const existingPass = createdPass.passport;

  // Verify public summary strips hiddenFortune completely
  const pubSummary = extractPublicPassportSummary(existingPass);
  assert.equal('hiddenFortune' in pubSummary, false);
  assert.equal(JSON.stringify(pubSummary).includes(String(existingPass.hiddenFortune.entropyDigest)), false);

  const draft = new CampaignDraft({
    profileId: 'prof_default_local',
    initialStep: 4,
    advancedWorldSettingsOpen: true,
  });
  await draft.loadRosterFromStore(rosterStore, { profileId: 'prof_default_local' });

  let confirmedSubmission = null;
  const host = new SimpleDomNode('div');
  host.innerHTML = renderCreatorWizardHtml({ draft });

  const unbind = bindCreatorWizardExtendedEvents(host, draft, {
    onConfirm: (submission) => {
      confirmedSubmission = submission;
    },
  });

  // 1. Roster bar renders both "新建旅人" and the existing Lv.6 character card, with ZERO hiddenFortune leakage
  assert.ok(host.querySelector('[data-cc-wiz-roster-bar="1"]'));
  const newCharBtn = host.querySelector('[data-cc-wiz-source-mode="create_new_character"]');
  const existingCardBtn = host.querySelector(
    `[data-cc-wiz-select-passport="${existingPass.passportId}"]`
  );
  assert.ok(newCharBtn);
  assert.ok(existingCardBtn);
  assert.equal(host.innerHTML.includes(existingPass.hiddenFortune.entropyDigest), false);
  assert.equal(host.innerHTML.includes('hiddenFortune'), false);
  assert.equal(host.innerHTML.includes('seedVector'), false);

  // 2. Click existing character card -> switches to use_existing_passport and renders carryover banner
  existingCardBtn.click();
  assert.equal(draft.characterSourceMode, 'use_existing_passport');
  assert.equal(draft.selectedPassportId, existingPass.passportId);
  assert.ok(host.querySelector('[data-cc-wiz-carryover-banner="1"]'));
  assert.equal(host.innerHTML.includes('石窑麦师芙兰'), true);
  assert.equal(host.innerHTML.includes('Lv.6'), true);

  // 3. Switch world mode to official_standard -> shows curated continent summary & locks seed input/reroll
  const officialBtn = host.querySelector('[data-cc-wiz-world-mode="official_standard"]');
  assert.ok(officialBtn);
  officialBtn.click();

  assert.equal(draft.worldMode, 'official_standard');
  assert.equal(draft.seed, 'CINDER-STD-01-GREYBAYS-4917');
  assert.ok(host.querySelector('[data-cc-wiz-official-summary="1"]'));
  assert.equal(host.innerHTML.includes('灰湾初纪'), true);

  const lockedSeedInput = host.querySelector('[data-cc-wiz-seed-input="1"]');
  const lockedRerollBtn = host.querySelector('[data-cc-wiz-reroll-seed="1"]');
  const lockedUnseenBtn = host.querySelector('[data-cc-wiz-unseen-seed="1"]');
  assert.equal(lockedSeedInput.getAttribute('data-seed-locked'), 'true');
  assert.equal(lockedSeedInput.disabled, true);
  assert.equal(lockedRerollBtn.disabled, true);
  assert.equal(lockedUnseenBtn.disabled, true);

  // 4. Switch back to free_random -> unlocks seed input & unseen-seed button, then switch back to official_standard & confirm
  host.querySelector('[data-cc-wiz-world-mode="free_random"]').click();
  assert.equal(draft.worldMode, 'free_random');
  assert.equal(host.querySelector('[data-cc-wiz-seed-input="1"]').disabled, false);

  host.querySelector('[data-cc-wiz-world-mode="official_standard"]').click();
  host.querySelector('[data-cc-wiz-confirm="1"]').click();
  assert.ok(confirmedSubmission);
  assert.equal(confirmedSubmission.characterSourceMode, 'use_existing_passport');
  assert.equal(confirmedSubmission.selectedPassportId, existingPass.passportId);
  assert.equal(confirmedSubmission.worldMode, 'official_standard');
  assert.equal(confirmedSubmission.seed, 'CINDER-STD-01-GREYBAYS-4917');

  const launched = await CampaignFactory.createWithRoster(confirmedSubmission, { rosterStore });
  assert.equal(launched.character.level, 6);
  assert.equal(launched.character.name, '石窑麦师芙兰');
  assert.equal(launched.worldMode, 'official_standard');

  // 5. Switch back to create_new_character cleanly
  host.querySelector('[data-cc-wiz-source-mode="create_new_character"]').click();
  assert.equal(draft.characterSourceMode, 'create_new_character');
  assert.equal(draft.selectedPassportId, null);
  assert.equal(buildCanonicalCreatorSubmission(draft).characterSourceMode, 'create_new_character');

  unbind();

  // 6. Verify zero bottom clipping at BOTH 1280x800 and 1280x720 across all 4 steps
  for (const vp of [
    { width: 1280, height: 800 },
    { width: 1280, height: 720 },
    { width: 1440, height: 900 },
  ]) {
    const gridSafety = verifyCreatorWizardViewportSafety({
      viewportWidth: vp.width,
      viewportHeight: vp.height,
    });
    assert.equal(
      gridSafety.zeroBottomClipping,
      true,
      `CreatorWizardView clipped at ${vp.width}x${vp.height}`
    );
    assert.ok(gridSafety.footerRect.bottom <= vp.height);

    for (const stepNum of [1, 2, 3, 4]) {
      const hudMetrics = computeCreatorWizardLayoutMetrics({
        viewportWidth: vp.width,
        viewportHeight: vp.height,
        step: stepNum,
      });
      assert.equal(hudMetrics.zeroBottomClipping, true);
      assert.ok(hudMetrics.footerRect.bottom <= vp.height);
    }
  }
});

test('T(W8-B6-04)-5: All W8-B6-04 files pass strict text/CSS hygiene (0 Emoji, 0 spaced middle-dots, 0 GPU blur filters) and 0 static circular imports', () => {
  const targetFiles = [
    'src/app/CampaignDraft.js',
    'src/app/CampaignFactory.js',
    'src/ui/hud/TitleMenuView.js',
    'src/ui/hud/CreatorWizardView.js',
    'tests/wp/W8-B6-04/multi-character-dual-world-flow.test.js',
  ];

  for (const rel of targetFiles) {
    const abs = path.join(REPO_ROOT, rel);
    const content = fs.readFileSync(abs, 'utf8');
    const hygiene = validateTextHygiene(content, rel);
    assert.equal(
      hygiene.ok,
      true,
      `Text hygiene violation in ${rel}: ${JSON.stringify(hygiene.errors)}`
    );
  }

  const wizCss = getCreatorWizardStylesCss();
  assert.equal(/backdrop-filter|blur\s*\(/i.test(wizCss), false);

  // Verify 0 static circular imports among W8-B6-04 touched runtime modules
  const extractStaticImports = (relPath) => {
    const abs = path.join(REPO_ROOT, relPath);
    const src = fs.readFileSync(abs, 'utf8');
    const dir = path.dirname(abs);
    const imports = [];
    for (const m of src.matchAll(/^\s*import\s+[\s\S]*?from\s+['"](\.[^'"]+)['"]/gm)) {
      const resolved = path.relative(REPO_ROOT, path.resolve(dir, m[1])).replace(/\\/g, '/');
      imports.push(resolved);
    }
    return imports;
  };

  const draftImports = extractStaticImports('src/app/CampaignDraft.js');
  const factoryImports = extractStaticImports('src/app/CampaignFactory.js');
  assert.equal(
    draftImports.includes('src/app/CampaignFactory.js'),
    false,
    'CampaignDraft.js must not statically import CampaignFactory.js'
  );
  assert.equal(
    draftImports.some((p) => p.startsWith('src/ui/')),
    false,
    'CampaignDraft.js must not statically import src/ui/**'
  );
  assert.equal(
    factoryImports.some((p) => p.startsWith('src/ui/')),
    false,
    'CampaignFactory.js must not statically import src/ui/**'
  );
});
