/**
 * @file tests/wp/L10-02/global-modal-tactile-unification.test.js
 * Local Wave 10 (`L10-2`) Automated Verification Suite:
 *   1. Sculpted circular hammered-bronze close medallions (`.crpg-close-medallion`)
 *      with inline crisp SVG `×` cross and preserved `data-*-action="close"` hooks
 *      across Guild, Fishing, Cooking, Detox, Trade, Dining, Blacksmithing, Alchemy,
 *      Auction, Brewing/Farming, all V11/V19 Expansion Panels, and Interactive Dialogue.
 *   2. Cohesive tactile CRPG visual unification in `crpg-tactile-craft.css`
 *      (chamfered oiled-walnut & leather shells, brass corner rivets, warm aged parchment
 *      detail/reading panes, crimson/gold wax seals, ribbon tabs, zero blur/backdrop-filter,
 *      zero `!important`, z-index 0..800).
 *   3. Co-op Hall canonical L9 Dual-Realm status badges (`共享核心区·强制联机可见` &
 *      `个人野外·仅己可见 / 邀友可入`) with honest multiplayer state preserved.
 *   4. Zero `[Esc]`/`(Esc)` close clutter, zero `艾恩葛朗特` IP leaks, zero `已点亮`/`未点亮`/`未解锁`
 *      checklist chrome, zero exposed numeric affinity/reputation, zero emoji, zero spaced middle-dots,
 *      and 100% closed double-quoted HTML attributes.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { validateTextHygiene } from '../../../src/contracts/validators.js';
import { scanSourceForCopyAndIp } from '../../../scripts/engineering/check-copy-and-ip.mjs';
import { AdventurersGuildSystem } from '../../../src/systems/AdventurersGuildSystem.js';
import {
  GuildFishingCookingTradeUI,
  renderAlchemyAndDyeDistilleryModal,
  renderBlastFurnaceMetallurgyModal,
  renderOakCaskBrewingAndFarmCareModal,
  renderRestaurantTableOrderingModal,
  renderRoyalAuctionHouseModal,
} from '../../../src/ui/GuildFishingCookingTradeUI.js';
import {
  V11ExpansionPanelsUI,
  renderBardicInstrumentPlaybarHud,
  renderCompanionPetsPanel,
  renderHarborDockmasterModal,
  renderLeasedPremisesAndFurnishingPanel,
  renderMultiplayerCoopLobbyModal,
  renderRegionalCoachingPostModal,
  renderRoyalPrisonWardenModal,
} from '../../../src/ui/V11ExpansionPanelsUI.js';
import {
  INTERACTIVE_DIALOGUE_MODAL_CSS,
  InteractiveDialogueModalUI,
  createHeadlessDialogueDomEnvironment,
  renderSixTopicChipsBar,
} from '../../../src/ui/InteractiveDialogueModalUI.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');

function createMiniDomEl() {
  const classes = new Set(['is-hidden']);
  return {
    innerHTML: '',
    textContent: '',
    style: {},
    classList: {
      add(c) {
        classes.add(c);
      },
      remove(c) {
        classes.delete(c);
      },
      toggle(c, force) {
        if (force) classes.add(c);
        else classes.delete(c);
      },
      contains(c) {
        return classes.has(c);
      },
    },
    addEventListener() {},
    querySelector() {
      return null;
    },
    querySelectorAll() {
      return [];
    },
  };
}

function assertAllHtmlOpeningTagsHaveClosedQuotes(html, label = 'html') {
  const raw = String(html || '');
  const tagRe = /<[a-zA-Z][^>]*>/g;
  let m;
  while ((m = tagRe.exec(raw)) !== null) {
    const tagText = m[0];
    const quoteCount = (tagText.match(/"/g) || []).length;
    assert.equal(
      quoteCount % 2,
      0,
      `Odd/unclosed double quotes (${quoteCount}) in ${label}: ${tagText}`
    );
  }
}

function assertSculptedCloseMedallion(html, expectedActionAttr, label) {
  assertAllHtmlOpeningTagsHaveClosedQuotes(html, label);
  assert.ok(
    html.includes('crpg-close-medallion'),
    `Missing .crpg-close-medallion in ${label}`
  );
  assert.ok(
    html.includes(expectedActionAttr),
    `Missing preserved action attr ${expectedActionAttr} in ${label}`
  );
  assert.ok(
    html.includes('aria-label="关闭"'),
    `Missing aria-label="关闭" in ${label}`
  );
  assert.ok(
    html.includes('M4 4L12 12M12 4L4 12'),
    `Missing crisp inline SVG cross path in ${label}`
  );
  for (const forbidden of ['[Esc]', '(Esc)', '（Esc）', '<span>离开</span>', '<span>离开高炉</span>', '<span>离开药台</span>', '<span>离席</span>', '<span>退场</span>']) {
    assert.equal(
      html.includes(forbidden),
      false,
      `Forbidden verbose close text "${forbidden}" in ${label}`
    );
  }
}

function stripCssComments(css) {
  return String(css || '').replace(/\/\*[\s\S]*?\*\//g, '');
}

test('L10-02.1 Sculpted Close Medallions & Parchment Detail Panes across Guild, Crafting, Fishing, Trade & Dialogue', () => {
  const guildSys = new AdventurersGuildSystem({ seed: 'l10-02-guild' });
  guildSys.registerAdventurer({ leaderName: '艾琳', squadName: '琥珀行者' });

  const gfc = new GuildFishingCookingTradeUI({ guildSystem: guildSys });
  gfc.dom.guildModal = createMiniDomEl();
  gfc.dom.fishingOverlay = createMiniDomEl();
  gfc.dom.tradeModal = createMiniDomEl();

  // 1. Guild Board Modal
  gfc._guildOpen = true;
  gfc._guildData = guildSys;
  gfc.renderGuildBoardModal();
  assertSculptedCloseMedallion(gfc.dom.guildModal.innerHTML, 'data-guild-action="close"', 'guild_modal');
  assert.ok(gfc.dom.guildModal.innerHTML.includes('v19-detail-card'), 'Guild board detail pane should carry v19-detail-card');

  // 2. Fishing Overlay
  gfc._fishingOpen = true;
  gfc._fishingSnapshot = { spotName: '白苇河湾' };
  gfc._buildFishingOverlaySkeleton();
  assertSculptedCloseMedallion(gfc.dom.fishingOverlay.innerHTML, 'data-fish-action="close"', 'fishing_overlay');

  // 3. Cooking Hearth & Detox Station
  const cookHtml = gfc._buildUnifiedCookingPanelHtml({
    stationKind: 'kitchen',
    lockStationKind: false,
    pantryCounts: {},
    sys: null,
  });
  assertSculptedCloseMedallion(cookHtml, 'data-cook-action="close"', 'cooking_hearth');
  assert.ok(cookHtml.includes('v19-detail-card'), 'Cooking detail pane should carry v19-detail-card');

  const detoxHtml = gfc._buildDetoxStationBodyHtml(
    { sys: null, pantryCounts: {} },
    { stationIcon: 'furn_cooking_iron_hearth', stationTitle: '食材去毒台', stationSwitchHtml: '', topSubTabsHtml: '' }
  );
  assertSculptedCloseMedallion(detoxHtml, 'data-cook-action="close"', 'cooking_detox');
  assert.ok(detoxHtml.includes('v19-detail-card'), 'Detox detail pane should carry v19-detail-card');

  // 4. Regional Trade / On-Site Merchant (both gate-blocked and active)
  gfc._tradeOpen = true;
  gfc._tradeData = { isRemote: true, onSite: false };
  gfc.renderRegionalTradeModal();
  assertSculptedCloseMedallion(gfc.dom.tradeModal.innerHTML, 'data-trade-action="close"', 'trade_gate_blocked');

  gfc._tradeData = { onSite: true, isRemote: false, distanceM: 1.5, playerGold: 240 };
  gfc.renderRegionalTradeModal();
  assertSculptedCloseMedallion(gfc.dom.tradeModal.innerHTML, 'data-trade-action="close"', 'trade_counter');
  assert.ok(gfc.dom.tradeModal.innerHTML.includes('v19-detail-card'), 'Trade detail pane should carry v19-detail-card');

  // 5. V19 On-Site Facilities: Dining, Blacksmithing/Blast Furnace, Alchemy, Royal Auction, Brewing/Farm
  const diningHtml = renderRestaurantTableOrderingModal({ isSeated: true, onSite: true, isRemote: false, distanceM: 1.0, balanceAfterGp: 200 });
  assertSculptedCloseMedallion(diningHtml, 'data-v19-dining-action="close"', 'v19_dining');
  assert.ok(diningHtml.includes('v19-detail-card'));

  const furnaceHtml = renderBlastFurnaceMetallurgyModal({ onSite: true, isRemote: false, distanceM: 1.0 });
  assertSculptedCloseMedallion(furnaceHtml, 'data-v19-furnace-action="close"', 'v19_blast_furnace');
  assert.ok(furnaceHtml.includes('v19-detail-card'));

  const alchemyHtml = renderAlchemyAndDyeDistilleryModal({ onSite: true, isRemote: false, distanceM: 1.0 });
  assertSculptedCloseMedallion(alchemyHtml, 'data-v19-alchemy-action="close"', 'v19_alchemy');
  assert.ok(alchemyHtml.includes('v19-detail-card'));

  const auctionHtml = renderRoyalAuctionHouseModal({ onSite: true, isRemote: false, distanceM: 1.0, balanceAfterGp: 9999 });
  assertSculptedCloseMedallion(auctionHtml, 'data-v19-auction-action="close"', 'v19_auction');
  assert.ok(auctionHtml.includes('v19-detail-card'));

  const brewHtml = renderOakCaskBrewingAndFarmCareModal({ onSite: true, isRemote: false, distanceM: 1.0 });
  assertSculptedCloseMedallion(brewHtml, 'data-v19-brewfarm-action="close"', 'v19_brew_farm');
  assert.ok(brewHtml.includes('v19-detail-card'));

  // 6. InteractiveDialogueModalUI (static builder + live mounted bar)
  const staticChipsHtml = renderSixTopicChipsBar();
  assertSculptedCloseMedallion(staticChipsHtml, 'data-dialogue-action="leave"', 'dialogue_static_chips');

  const doc = createHeadlessDialogueDomEnvironment();
  const dlg = new InteractiveDialogueModalUI({ documentRef: doc });
  dlg.openDialogue(
    { npcId: 'dockmaster_hawke', nameZh: '老霍克', occupationId: 'harbor_dockmaster' },
    { hourOfDay: 14, weather: 'clear' }
  );
  const mountedDlgHtml = dlg.serializeMountedHtml();
  assertSculptedCloseMedallion(mountedDlgHtml, 'data-dialogue-action="leave"', 'dialogue_mounted');
  assert.equal(/好感度?\s*[:：]?\s*[+-]?\d+/.test(mountedDlgHtml), false, 'Dialogue must expose zero numeric affinity');
  const metrics720 = dlg.computeDialogueLayoutMetrics({ width: 1280, height: 720 });
  assert.equal(metrics720.withinMaxHeight172, true);
  assert.equal(metrics720.chipsFitSingleRowNoWrap, true);
  dlg.destroy();
});

test('L10-02.2 V11/V19 Expansion Panels Close Medallions, Co-op Hall Dual-Realm Badges & De-Cluttered Copy', () => {
  const panels = new V11ExpansionPanelsUI({});
  panels.dom.labyrinthPortalModal = createMiniDomEl();
  panels.dom.seasonWeatherPopover = createMiniDomEl();
  panels.dom.mountStableModal = createMiniDomEl();
  panels.dom.homesteadModal = createMiniDomEl();
  panels.dom.encounterModal = createMiniDomEl();

  // Labyrinth Portal
  panels._labyrinthModalOpen = true;
  panels.renderLabyrinthPortalModal();
  assertSculptedCloseMedallion(panels.dom.labyrinthPortalModal.innerHTML, 'data-lab-action="close"', 'v11_labyrinth');

  // Celestial Astrolabe Popover
  panels._seasonPopoverOpen = true;
  panels.renderSeasonWeatherPopover();
  assertSculptedCloseMedallion(panels.dom.seasonWeatherPopover.innerHTML, 'data-celestial-close="1"', 'v11_celestial');

  // Mount Stable
  panels._mountModalOpen = true;
  panels.renderMountStableModal();
  assertSculptedCloseMedallion(panels.dom.mountStableModal.innerHTML, 'data-mount-action="close"', 'v11_mount');

  // Homestead
  panels._homesteadModalOpen = true;
  panels.renderHomesteadModal();
  assertSculptedCloseMedallion(panels.dom.homesteadModal.innerHTML, 'data-home-action="close"', 'v11_homestead');

  // Encounter Modal + Reading Drawer + Kingdoms tab
  panels._encounterModalOpen = true;
  panels._encounterTab = 'active_scroll';
  panels.renderEncounterModal();
  assertSculptedCloseMedallion(panels.dom.encounterModal.innerHTML, 'data-enc-action="close"', 'v11_encounter');
  assert.ok(panels.dom.encounterModal.innerHTML.includes('万象奇遇手札'), 'Concise Encounter title expected');

  panels._encounterTab = 'kingdoms';
  panels.renderEncounterModal();
  const kingdomsHtml = panels.dom.encounterModal.innerHTML;
  assert.equal(kingdomsHtml.includes('需声望'), false, 'Kingdoms diplomacy must not expose numeric reputation threshold');
  assert.equal(kingdomsHtml.includes('+10声望'), false, 'Diplomacy CTA must not expose numeric reputation gain');

  panels._encounterTab = 'strata_weather_almanac';
  panels.renderEncounterModal();
  const almanacHtml = panels.dom.encounterModal.innerHTML;
  assert.equal(almanacHtml.includes('uWetness'), false, 'Weather almanac must not leak shader uniform uWetness');
  assert.equal(almanacHtml.includes('uSnow'), false, 'Weather almanac must not leak shader uniform uSnow');

  // Standalone V19 expansion panel renderers
  assertSculptedCloseMedallion(
    renderLeasedPremisesAndFurnishingPanel({ isOnSite: true }),
    'data-premises-action="close"',
    'v19_premises'
  );
  assertSculptedCloseMedallion(
    renderCompanionPetsPanel({}),
    'data-pet-action="close"',
    'v19_pets'
  );
  assertSculptedCloseMedallion(
    renderHarborDockmasterModal({ isOnSite: true }),
    'data-harbor-action="close"',
    'v19_harbor'
  );
  assertSculptedCloseMedallion(
    renderBardicInstrumentPlaybarHud({}),
    'data-bard-action="close-playbar"',
    'v19_bardic'
  );
  assertSculptedCloseMedallion(
    renderRoyalPrisonWardenModal({ isOnSite: true, urbanScale: 'royal_capital' }),
    'data-prison-action="close"',
    'v19_prison'
  );
  assertSculptedCloseMedallion(
    renderRegionalCoachingPostModal({ isOnSite: true, urbanScale: 'market_town' }),
    'data-coaching-action="close"',
    'v19_coaching'
  );

  // Co-op Hall Dual-Realm Badges & Honest Multiplayer State
  const coopHtml = renderMultiplayerCoopLobbyModal({});
  assertSculptedCloseMedallion(coopHtml, 'data-coop-action="close"', 'v19_coop_lobby');
  assert.ok(coopHtml.includes('联机同行大厅'), 'Concise Co-op Hall header expected');
  assert.ok(coopHtml.includes('data-coop-dual-realm="true"'), 'Dual-Realm status strip container expected');
  assert.ok(coopHtml.includes('共享核心区·强制联机可见'), 'Missing canonical Shared Core Hub badge');
  assert.ok(coopHtml.includes('四城一港公共大厅，自然相逢与组队'), 'Missing canonical Shared Core Hub note');
  assert.ok(coopHtml.includes('个人野外·仅己可见 / 邀友可入'), 'Missing canonical Private Outer World badge');
  assert.ok(coopHtml.includes('经组队/好友许可方可进入他人随机世界'), 'Missing canonical Private Outer World note');
  assert.ok(coopHtml.includes('data-coop-connection-state="DISCONNECTED"'), 'Honest disconnected state must remain intact');
  assert.ok(coopHtml.includes('同行 0/4'), 'Honest 0/4 peer count must remain intact');

  panels.dispose();
});

test('L10-02.3 Global Tactile Craft CSS Structure, Zero Blur/!important & Z-Index Budget', () => {
  const craftCss = fs.readFileSync(
    path.join(REPO_ROOT, 'src/ui/design/crpg-tactile-craft.css'),
    'utf8'
  );

  for (const selector of [
    '.crpg-close-medallion',
    '.v10-fullscreen-modal .v10-modal-panel.v19-counter-shell',
    '.v10-fullscreen-modal .v10-modal-panel.v12-leather-tome-modal',
    '.v19-counter-shell .v19-detail-card.v19-detail-card',
    '.v19-counter-shell .v19-focus-card.v19-focus-card',
    '.v12-leather-tome-modal .v19-reading-drawer',
    '.v19-counter-shell .v19-tab-btn.is-active',
    '.v12-diegetic-shell .v10-subtab-btn.is-active',
    '.v19-coop-realm-strip',
    '.v19-coop-realm-badge.w8-realm-chip',
    'section.v19-ots-dialogue-anchor.v19-ots-dialogue-anchor',
    'clip-path: polygon(',
  ]) {
    assert.ok(
      craftCss.includes(selector),
      `crpg-tactile-craft.css missing global unification rule: ${selector}`
    );
  }

  for (const [label, css] of [
    ['crpg-tactile-craft.css', craftCss],
    ['INTERACTIVE_DIALOGUE_MODAL_CSS', INTERACTIVE_DIALOGUE_MODAL_CSS],
  ]) {
    assert.equal(/backdrop-filter/i.test(css), false, `Forbidden backdrop-filter in ${label}`);
    assert.equal(/blur\s*\(/i.test(css), false, `Forbidden blur() in ${label}`);
    assert.equal(/!important/i.test(css), false, `Forbidden !important in ${label}`);

    const clean = stripCssComments(css);
    const openBraces = (clean.match(/\{/g) || []).length;
    const closeBraces = (clean.match(/\}/g) || []).length;
    assert.equal(openBraces, closeBraces, `Unbalanced braces in ${label}`);

    for (const m of clean.matchAll(/z-index\s*:\s*([^;{}]+)/gi)) {
      const val = m[1].trim();
      if (val.startsWith('var(') || val === 'auto') continue;
      const n = Number(val);
      assert.ok(Number.isFinite(n) && n >= 0 && n <= 800, `Out-of-budget z-index "${val}" in ${label}`);
    }
  }
});

test('L10-02.4 Strict Static Hygiene, Zero IP Leaks, Zero Checklist Chrome & Zero Copy Warnings', () => {
  const ownedFiles = [
    'src/ui/design/crpg-tactile-craft.css',
    'src/ui/GuildFishingCookingTradeUI.js',
    'src/ui/V11ExpansionPanelsUI.js',
    'src/ui/InteractiveDialogueModalUI.js',
  ];

  for (const rel of ownedFiles) {
    const src = fs.readFileSync(path.join(REPO_ROOT, rel), 'utf8');

    assert.equal(/backdrop-filter/i.test(src), false, `Forbidden backdrop-filter in ${rel}`);
    assert.equal(/blur\s*\(/i.test(src), false, `Forbidden blur() in ${rel}`);
    assert.equal(src.includes('艾恩葛朗特'), false, `Residual IP leak 艾恩葛朗特 in ${rel}`);
    assert.equal(src.includes('已点亮'), false, `Checklist wording 已点亮 in ${rel}`);
    assert.equal(src.includes('未点亮'), false, `Checklist wording 未点亮 in ${rel}`);
    assert.equal(src.includes('未解锁'), false, `Checklist wording 未解锁 in ${rel}`);
    assert.equal(/\[Esc\]|\(Esc\)|（Esc）/i.test(src), false, `Residual [Esc]/(Esc) close clutter in ${rel}`);
    assert.equal(src.includes(' \u00b7 '), false, `Spaced middle-dot found in ${rel}`);

    const hygiene = validateTextHygiene(src, rel);
    assert.equal(hygiene.ok, true, `Text hygiene failed in ${rel}: ${JSON.stringify(hygiene.errors)}`);

    if (rel.endsWith('.js')) {
      const ipIssues = scanSourceForCopyAndIp(src, rel);
      assert.equal(ipIssues.length, 0, `Copy/IP issues in ${rel}: ${JSON.stringify(ipIssues)}`);
    }
  }
});
