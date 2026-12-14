/**
 * @file tests/wp/W6-B7/town-ui-and-guild-hygiene.test.js
 * W6-B7b Regression Suite: World Map, Town Feature Panels, Adventurers' Guild,
 * Leasable Premises & NPC Dialogue De-AI Copy Hygiene and i18n / Lexicon Wiring.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { scanSourceForCopyAndIp } from '../../../scripts/engineering/check-copy-and-ip.mjs';
import { validateTextHygiene } from '../../../src/contracts/validators.js';
import { t, resolveTerm, registerMessages, defaultI18n } from '../../../src/i18n/index.js';

import {
  CANONICAL_TWELVE_SAGA_ATLAS_THREADS,
  buildGrandCartographicAtlasTabHtml,
  getCharacterPortraitSvg
} from '../../../src/ui/CartographicAtlasAndPortraits.js';
import {
  BAKED_OIL_PORTRAIT_META,
  BAKED_OIL_ICON_META,
  ISEKAI_CAST_PORTRAIT_META
} from '../../../src/ui/BakedFantasyArtAtlases.js';
import { resolveItemOrDishToVoxelIconId } from '../../../src/ui/VoxelIsometricIconRenderer.js';
import { GuildFishingCookingTradeUI } from '../../../src/ui/GuildFishingCookingTradeUI.js';
import { V11ExpansionPanelsUI } from '../../../src/ui/V11ExpansionPanelsUI.js';
import {
  InteractiveNpcDialogueDirector,
  SIX_DIALOGUE_TOPIC_CHIPS
} from '../../../src/systems/InteractiveNpcDialogueDirector.js';
import {
  AdventurersGuildSystem,
  GUILD_RANKS,
  GUILD_NPCS,
  CURATED_GUILD_COMMISSIONS,
  HOSTILE_STRONGHOLD_PURIFICATION_COMMISSIONS,
  HOSTILE_UNIT_TACTICAL_BOUNTY_COMMISSIONS,
  ISEKAI_GUILD_COMMISSIONS
} from '../../../src/systems/AdventurersGuildSystem.js';
import {
  LEASABLE_PREMISES_LIST,
  FURNISHING_LIST,
  LeasablePremisesAndShopkeepingManager3D
} from '../../../src/systems/LeasablePremisesAndShopkeeping3D.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');

const TARGET_EIGHT_FILES = Object.freeze([
  'src/ui/CartographicAtlasAndPortraits.js',
  'src/ui/V11ExpansionPanelsUI.js',
  'src/ui/BakedFantasyArtAtlases.js',
  'src/ui/VoxelIsometricIconRenderer.js',
  'src/ui/GuildFishingCookingTradeUI.js',
  'src/systems/InteractiveNpcDialogueDirector.js',
  'src/systems/AdventurersGuildSystem.js',
  'src/systems/LeasablePremisesAndShopkeeping3D.js'
]);

function countCjkChars(str) {
  return (String(str || '').match(/[\u4e00-\u9fff]/g) || []).length;
}

function assertCleanRenderedCopy(text, label) {
  const issues = scanSourceForCopyAndIp(String(text || ''), label);
  assert.equal(
    issues.length,
    0,
    `Rendered output [${label}] violated copy/IP gate: ${JSON.stringify(issues.slice(0, 5))}`
  );
  const hygiene = validateTextHygiene(String(text || ''), label);
  assert.equal(
    hygiene.ok,
    true,
    `Rendered output [${label}] violated text hygiene: ${JSON.stringify(hygiene.errors)}`
  );
}

function createFakeDomRoot() {
  const makeEl = (tag = 'div') => ({
    tagName: String(tag).toUpperCase(),
    className: '',
    innerHTML: '',
    textContent: '',
    style: {},
    dataset: {},
    attributes: {},
    children: [],
    setAttribute(k, v) {
      this.attributes[k] = String(v);
    },
    getAttribute(k) {
      return this.attributes[k] ?? null;
    },
    appendChild(child) {
      this.children.push(child);
      return child;
    },
    remove() {},
    addEventListener() {},
    removeEventListener() {},
    querySelector() {
      return null;
    },
    querySelectorAll() {
      return [];
    },
    classList: {
      add() {},
      remove() {},
      toggle() {},
      contains() {
        return false;
      }
    }
  });
  return { makeEl };
}

test('W6-B7b Static Copy, IP & Hygiene Gate: all 8 target modules report 0 errors and 0 warnings', () => {
  for (const relPath of [...TARGET_EIGHT_FILES, 'tests/wp/W6-B7/town-ui-and-guild-hygiene.test.js']) {
    const absPath = path.join(REPO_ROOT, relPath);
    assert.equal(fs.existsSync(absPath), true, `Missing expected file: ${relPath}`);
    const source = fs.readFileSync(absPath, 'utf8');

    const issues = scanSourceForCopyAndIp(source, relPath);
    const errors = issues.filter((x) => x.severity === 'error');
    const warnings = issues.filter((x) => x.severity === 'warn');

    assert.equal(
      errors.length,
      0,
      `Expected 0 copy/IP errors in ${relPath}, got ${errors.length}: ${JSON.stringify(errors.slice(0, 5))}`
    );
    assert.equal(
      warnings.length,
      0,
      `Expected 0 bloated-name or material warnings in ${relPath}, got ${warnings.length}: ${JSON.stringify(warnings.slice(0, 5))}`
    );

    const hygiene = validateTextHygiene(source, relPath);
    assert.equal(
      hygiene.ok,
      true,
      `Text hygiene failed in ${relPath}: ${JSON.stringify(hygiene.errors)}`
    );
  }
});

test('AdventurersGuildSystem: crisp commission titles (4..10 CJK chars), Veinsilver rank A, concise counter choices, and 0 IP leaks', () => {
  const guild = new AdventurersGuildSystem({ seed: 'w6-b7b-guild-verify' });
  const reg = guild.registerAdventurer({ leaderName: '卡伦', squadName: '灰岩旅团' });
  assert.equal(reg.ok, true);

  assert.equal(GUILD_RANKS.A.metalNameZh, resolveTerm('material.veinsilver'));
  assert.equal(GUILD_RANKS.A.titleEn, 'Veinsilver Delver');
  assertCleanRenderedCopy(GUILD_RANKS.A.plateMaterialEn, 'rank_a_plate_en');

  const allStaticCommissions = [
    ...Object.values(CURATED_GUILD_COMMISSIONS),
    ...Object.values(HOSTILE_STRONGHOLD_PURIFICATION_COMMISSIONS),
    ...Object.values(HOSTILE_UNIT_TACTICAL_BOUNTY_COMMISSIONS),
    ...Object.values(ISEKAI_GUILD_COMMISSIONS)
  ];
  assert.ok(allStaticCommissions.length >= 130);

  for (const comm of allStaticCommissions) {
    assert.ok(typeof comm.id === 'string' && comm.id.length > 0);
    const cjkLen = countCjkChars(comm.titleZh);
    assert.ok(
      cjkLen >= 4 && cjkLen <= 10,
      `Commission ${comm.id} titleZh "${comm.titleZh}" has ${cjkLen} CJK chars (must be 4..10)`
    );
    assertCleanRenderedCopy(comm.titleZh, `comm_title:${comm.id}`);

    for (const obj of comm.objectives || []) {
      const objLen = countCjkChars(obj.labelZh);
      assert.ok(
        objLen > 0 && objLen < 18,
        `Objective ${obj.id} labelZh "${obj.labelZh}" has ${objLen} CJK chars (must be < 18)`
      );
      assertCleanRenderedCopy(obj.labelZh, `comm_obj:${obj.id}`);
    }
  }

  // Runtime board (including procedural daily commission templates across multiple refreshes!)
  for (let day = 1; day <= 5; day += 1) {
    guild.refreshDailyCommissions(4);
    const board = guild.getCommissionBoard();
    assert.ok(Array.isArray(board) && board.length > 0);
    for (const entry of board) {
      const len = countCjkChars(entry.titleZh);
      assert.ok(
        len >= 4 && len < 18,
        `Runtime board commission too long (${len}): ${entry.titleZh}`
      );
      assertCleanRenderedCopy(entry.titleZh, `board:${entry.id}`);
    }
  }

  const halls = guild.getGuildHallBuildings();
  assert.ok(Array.isArray(halls) && halls.length >= 3);
  for (const hall of halls) {
    assert.ok(countCjkChars(hall.nameZh) < 18, `Guild hall nameZh too long: ${hall.nameZh}`);
    assertCleanRenderedCopy(hall.nameZh, `hall:${hall.branchId}`);
  }

  for (const npcKey of Object.keys(GUILD_NPCS)) {
    const node = guild.getDialogueNode(npcKey);
    assert.ok(node && Array.isArray(node.choices));
    for (const ch of node.choices) {
      const chLen = countCjkChars(ch.labelZh);
      assert.ok(chLen < 18, `Guild NPC ${npcKey} choice too long (${chLen}): ${ch.labelZh}`);
      assertCleanRenderedCopy(ch.labelZh, `guild_npc:${npcKey}`);
    }
  }
});

test('CartographicAtlasAndPortraits & Baked/Voxel Atlases: world map i18n header, concise saga titles, and lexicon portrait resolution', () => {
  const atlasOut = buildGrandCartographicAtlasTabHtml({
    domainId: 'overworld',
    regionName: '水车峡谷'
  });
  const html = typeof atlasOut === 'string' ? atlasOut : atlasOut.html;
  assert.ok(typeof html === 'string' && html.length > 500);

  assert.equal(html.includes(t('map.domain.overworld')), true);
  assert.equal(html.includes(resolveTerm('region.longbay_coast')), true);
  assertCleanRenderedCopy(html, 'atlas_overworld_html');

  // Verify t('hud.world_map') override dynamically drives the map topbar title
  registerMessages('zh-CN', { 'hud.world_map': '四国山河总图' });
  try {
    const customOut = buildGrandCartographicAtlasTabHtml({ domainId: 'overworld' });
    const customHtml = typeof customOut === 'string' ? customOut : customOut.html;
    assert.equal(customHtml.includes('四国山河总图'), true);
  } finally {
    defaultI18n._catalogs.get('zh-CN')?.delete('hud.world_map');
  }

  const subRes = buildGrandCartographicAtlasTabHtml({
    domainId: 'subterranean',
    inDungeon: true,
    dungeonId: 'crypt_b2',
    dungeonNameZh: '沉钟灰岩地窟',
    floorIndex: -2,
    playerPos: { x: 0, y: -24, z: 0 }
  });
  assertCleanRenderedCopy(subRes.html, 'atlas_subterranean_html');

  for (const saga of CANONICAL_TWELVE_SAGA_ATLAS_THREADS) {
    const len = countCjkChars(saga.titleZh);
    assert.ok(len >= 4 && len < 18, `Saga titleZh "${saga.titleZh}" must be 4..17 CJK chars, got ${len}`);
    assertCleanRenderedCopy(saga.titleZh, `saga:${saga.id}`);
  }

  assert.equal(BAKED_OIL_PORTRAIT_META.boss_gleam_eyes.label, resolveTerm('boss.glassray'));
  assert.equal(BAKED_OIL_PORTRAIT_META.foe_metal_king_slime.label, resolveTerm('fauna.coinclam'));
  assert.equal(
    BAKED_OIL_ICON_META.icon_sky_04_monsoon_downpour.label.includes(resolveTerm('region.longbay_coast')),
    true
  );
  assert.equal(ISEKAI_CAST_PORTRAIT_META.npc_senshi_rockhearth.label, resolveTerm('npc.fran_maret'));
  assert.equal(ISEKAI_CAST_PORTRAIT_META.npc_laios_ironpot.label, resolveTerm('npc.otto_renn'));
  assert.equal(ISEKAI_CAST_PORTRAIT_META.npc_marcil_starleaf.label, resolveTerm('npc.ruda_pell'));
  assert.equal(ISEKAI_CAST_PORTRAIT_META.npc_chil_copperlock.label, resolveTerm('npc.penn_alder'));
  assert.equal(resolveItemOrDishToVoxelIconId('苇角鹿'), 'pet_golden_chocobo');

  const portraitSvg = getCharacterPortraitSvg({ name: resolveTerm('npc.fran_maret'), raceId: 'dwarf' });
  assert.ok(typeof portraitSvg === 'string' && portraitSvg.includes('<svg'));
});

test('GuildFishingCookingTradeUI, V11ExpansionPanelsUI, InteractiveNpcDialogueDirector & LeasablePremises runtime rendering hygiene', () => {
  const { makeEl } = createFakeDomRoot();
  const guild = new AdventurersGuildSystem({ seed: 'w6-b7b-ui-render' });
  guild.registerAdventurer({ leaderName: '艾尔文', squadName: '晨星小队' });

  const gfc = new GuildFishingCookingTradeUI({
    guildSystem: guild
  });
  gfc.dom.guildModal = makeEl('div');
  gfc._guildOpen = true;
  gfc._guildData = guild;
  gfc.renderGuildBoardModal();
  const guildHtml = gfc.dom.guildModal.innerHTML;
  assert.ok(guildHtml.includes(`${t('place.guildHall')}前台`));
  assertCleanRenderedCopy(guildHtml, 'guild_modal_html');

  gfc._cookingStationKind = 'kitchen';
  const cookingHtml = gfc._buildUnifiedCookingPanelHtml({
    stationKind: 'kitchen',
    lockStationKind: false,
    pantryCounts: {},
    sys: null
  });
  assert.ok(cookingHtml.includes(resolveTerm('system.underland_cooking')));
  assertCleanRenderedCopy(cookingHtml, 'cooking_modal_html');

  const v11 = new V11ExpansionPanelsUI({});
  const strataHtml = v11._buildLabyrinthSixStrataCrossSectionHtml({ standaloneInLabModal: true });
  assert.ok(strataHtml.includes(resolveTerm('landmark.deepwell')));
  assert.ok(strataHtml.includes(resolveTerm('book.underland_pantry')));
  assertCleanRenderedCopy(strataHtml, 'v11_strata_html');

  assert.equal(SIX_DIALOGUE_TOPIC_CHIPS.length, 6);
  for (const chip of SIX_DIALOGUE_TOPIC_CHIPS) {
    assert.ok(countCjkChars(chip.labelZh) <= 16, `Topic chip labelZh exceeds 16 chars: ${chip.labelZh}`);
    assert.ok(countCjkChars(chip.shortHintZh) <= 16, `Topic chip hint exceeds 16 chars: ${chip.shortHintZh}`);
    assertCleanRenderedCopy(chip.labelZh, `chip:${chip.chipId}`);
    assertCleanRenderedCopy(chip.shortHintZh, `chip_hint:${chip.chipId}`);
  }
  const director = new InteractiveNpcDialogueDirector({ seed: 'w6-b7b-dialogue' });
  const session = director.startDialogueSession(
    { npcId: 'dockmaster_hawke', nameZh: '老霍克', occupationId: 'harbor_dockmaster' },
    { hourOfDay: 14, weather: 'clear', hasLeasedPremises: true }
  );
  assert.equal(session.ok, true);
  assertCleanRenderedCopy(session.uiCard.spokenLineZh, 'dialogue_opening');
  for (const chip of session.uiCard.topicChips) {
    assert.ok(countCjkChars(chip.labelZh) <= 16);
    assertCleanRenderedCopy(chip.labelZh, 'dialogue_chip');
  }

  assert.ok(LEASABLE_PREMISES_LIST.length >= 8);
  assert.ok(FURNISHING_LIST.length >= 40);
  for (const prem of LEASABLE_PREMISES_LIST) {
    assertCleanRenderedCopy(`${prem.nameZh || ''} ${prem.summaryZh || ''}`, `premises:${prem.id}`);
  }
  for (const furn of FURNISHING_LIST) {
    assertCleanRenderedCopy(`${furn.nameZh} ${furn.descZh || ''}`, `furnishing:${furn.id}`);
  }
  const premMgr = new LeasablePremisesAndShopkeepingManager3D({ enable3D: false });
  assert.ok(premMgr);
});
