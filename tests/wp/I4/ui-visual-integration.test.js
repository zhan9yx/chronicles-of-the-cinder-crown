/**
 * @file tests/wp/I4/ui-visual-integration.test.js
 * Wave 4 Serial Integrator (I4 / Visual & UI Convergence Gate) Verification Suite.
 *
 * Verifies all 7 Wave 4 work packages integrated into `src/main.js`, `index.html`, and
 * `vite.config.js`, alongside every G4 Production UI invariant:
 *   - WP-04-01: Six-Layer Graphite-Bronze Design System CSS & zero blur()/backdrop-filter
 *   - WP-04-02: Single-Portal ModalManager + FocusManager + WorldClock PauseToken + InputContextStack
 *   - WP-04-03: 5-Item Commercial Title Menu, 4-Step Creator -> flat CampaignDraft, 9 HUD Modes,
 *               authoritative moveRemainingMeters, InputRouter hud.chrome, 140-Garment Wardrobe
 *   - WP-04-04: Track 1 122 SVG Heraldic Glyphs & single-injection GlyphSpriteSheet
 *   - WP-04-05: Track 2 Offline Voxel Atlases (616 items + 140 garments), 0 boot/title rasterizations,
 *               linear-space GarmentDyeTintCompositor (0 WebGLRenderer creations)
 *   - WP-04-06: DisplayItemAdapter (0 "奇珍"), CommerceCommandAdapter (single dining debit+plating,
 *               exact auction finalPriceGp, honest zero-output production), NetworkStateViewAdapter
 *   - WP-04-07: 5-Domain MapDomainResolver & SubterraneanFogMapModel (Screenshot 10 fix),
 *               Lazy LRU PortraitProvider (0 cold-start pre-renders, surgical dye/headwear invalidation)
 *
 * Run with:
 *   node --test tests/wp/I4/ui-visual-integration.test.js
 *   node scripts/engineering/run-wp.mjs I4
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import * as THREE from 'three';

import { CinderCrownSteamApp } from '../../../src/main.js';
import { DESIGN_LAYER_FILES, Z_INDEX_BUDGET } from '../../../src/ui/design/index.js';
import {
  ModalManager,
  createHeadlessUiDom,
  MODAL_Z_INDEX_MIN,
  MODAL_Z_INDEX_MAX,
} from '../../../src/ui/runtime/index.js';
import { InteractiveDialogueModalUI } from '../../../src/ui/InteractiveDialogueModalUI.js';
import {
  DiegeticHudController,
  STANDARD_TITLE_MENU_ITEMS,
  HUD_MODES,
  computeHudModeLayoutMetrics,
  computeCreatorWizardLayoutMetrics,
  auditAll140WardrobeAtlasMappings,
} from '../../../src/ui/DiegeticHudController.js';
import {
  GLOBAL_GLYPH_REGISTRY,
  DEFAULT_SPRITE_SHEET_DOM_ID,
} from '../../../src/ui/glyphs/index.js';
import { AtlasManifestLoader } from '../../../src/assets/atlas/index.js';
import {
  submitPurchaseMealIntent,
  submitAuctionSettlementIntent,
} from '../../../src/ui/adapters/index.js';
import {
  MapDomainResolver,
  SubterraneanFogMapModel,
  SPATIAL_DOMAIN_IDS,
} from '../../../src/ui/maps/index.js';
import {
  buildGrandCartographicAtlasTabHtml,
} from '../../../src/ui/CartographicAtlasAndPortraits.js';
import { INPUT_ACTIONS } from '../../../src/input/index.js';
import { SpatialDomainId } from '../../../src/physics/SpatialWorld.js';
import {
  WardrobeFashionAndDyeSystem3D,
} from '../../../src/systems/WardrobeFashionAndDyeSystem3D.js';
import { validateTextHygiene } from '../../../src/contracts/validators.js';
import { scanModules } from '../../../scripts/engineering/scan-modules.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');

const MAIN_JS_PATH = path.join(REPO_ROOT, 'src/main.js');
const INDEX_HTML_PATH = path.join(REPO_ROOT, 'index.html');
const VITE_CONFIG_PATH = path.join(REPO_ROOT, 'vite.config.js');

const MAIN_SOURCE = fs.readFileSync(MAIN_JS_PATH, 'utf8');
const INDEX_HTML = fs.readFileSync(INDEX_HTML_PATH, 'utf8');
const VITE_CONFIG = fs.readFileSync(VITE_CONFIG_PATH, 'utf8');

function createMockEventTarget(extra = {}) {
  const listeners = new Map();
  return {
    ...extra,
    _listeners: listeners,
    addEventListener(type, fn) {
      if (!listeners.has(type)) listeners.set(type, new Set());
      listeners.get(type).add(fn);
    },
    removeEventListener(type, fn) {
      listeners.get(type)?.delete(fn);
    },
    dispatchEvent(ev) {
      const set = listeners.get(ev.type);
      if (!set) return true;
      for (const fn of [...set]) fn(ev);
      return !ev.defaultPrevented;
    },
    listenerCount(type) {
      if (type) return listeners.get(type)?.size || 0;
      let total = 0;
      for (const s of listeners.values()) total += s.size;
      return total;
    },
  };
}

function createLightweightAppHarness(options = {}) {
  const app = Object.create(CinderCrownSteamApp.prototype);
  app.seed = options.seed || 'CINDER-7042-GORGE';
  app._activeSessionId = options.sessionId || 'session_i4_test';
  app.difficultyMode = 'balanced';
  app.inTitleFlythrough = Boolean(options.inTitleFlythrough ?? false);
  app.elapsed = 0;
  app.dayCount = 1;
  app.gold = options.gold ?? 250;
  app.mithrilOre = 3;
  app.currentRegionIdx = 0;
  app.inventory = [];
  app.equipped = {};
  app.affixItems = [];
  app.craftingMaterials = {};
  app.visitedLocationIds = new Set();
  app.lootedChestIds = new Set();
  app.defeatedEnemyIds = new Set();
  app.pendingFeatUnits = new Set();
  app.activePaths = new Map();
  app.worldEntities = [];
  app.party = [
    {
      id: 'hero_0',
      name: '艾尔文',
      raceId: 'elf',
      subraceId: 'high_elf',
      raceName: '高等精灵',
      classId: 'wizard',
      subclassId: 'evocation',
      className: '法师',
      level: 1,
      xp: 0,
      hp: 24,
      maxHp: 24,
      poise: 40,
      maxPoise: 40,
      action: 1,
      bonusAction: 1,
      reaction: 1,
      baseMoveSpeed: 9.0,
      baseMoveSpeedMeters: 9.0,
      moveRemaining: 9.0,
      moveRemainingMeters: 9.0,
      abilities: { STR: 10, DEX: 14, CON: 12, INT: 16, WIS: 12, CHA: 10 },
      knownActions: [],
      spellSlots: { 1: 2 },
      maxSpellSlots: { 1: 2 },
      position: { x: -5.0, y: 5.5, z: 5.0 },
      floorId: 0,
    },
  ];
  app.selectedPartyId = 'hero_0';
  app.combat = { inCombat: false };
  app.audio = {
    unlock() {},
    playUiClick() {},
    setMusicMood() {},
    toggleMute: () => false,
  };
  app.renderer3d = {
    isSoftwareRenderer: false,
    scene: new THREE.Scene(),
    camera: new THREE.PerspectiveCamera(36, 16 / 9, 0.35, 1000),
    renderer: {
      domElement: createMockEventTarget({
        style: {},
        clientWidth: 1440,
        clientHeight: 900,
        getBoundingClientRect: () => ({ left: 0, top: 0, width: 1440, height: 900 }),
      }),
    },
    cameraController: {
      yaw: 0.5,
      currentYaw: 0.5,
      pitch: 0.56,
      currentPitch: 0.56,
      minPitch: 0.4,
      maxPitch: 1.1,
      distance: 24,
      currentDistance: 24,
      minDistance: 5.5,
      maxDistance: 64,
      target: new THREE.Vector3(-5, 5.5, 5),
      inDialogue: false,
      dispose() {},
      getHorizontalBasis(outF = { x: 0, y: 0, z: -1 }, outR = { x: 1, y: 0, z: 0 }) {
        return { forward: outF, right: outR };
      },
    },
    focusOn() {},
    enterDialogueCamera() {},
    exitDialogueCamera() {},
    resetCameraTransientInput() {},
  };
  app.worldDirector = {
    getAllWorldLocations: () => [
      {
        id: 'anchor_mill_gorge',
        nameZh: '碎石水车峡谷驿',
        x: -5,
        z: 5,
        category: 'town',
      },
    ],
    getProceduralKingdomSettlements: () => [],
    getKingdomAtlasSummary: () => ({}),
    getNearbyMinimapFeatures: () => ({
      kingdomSettlements: [{ id: 's_mill', nameZh: '碎石水车峡谷驿', x: -5, z: 5 }],
      activeKingdom: { id: 'k_dawn', nameZh: '晨冠王国' },
      labyrinthGates: [],
      homesteads: [],
      guildBranches: [],
      fishingSpots: [],
      cookingStations: [],
      fauna: [],
    }),
  };
  app.narrative = {
    worldFlags: {},
    getNarrativeSnapshot: () => ({
      deductionBoard: { exhibits: [] },
      activeMainQuest: null,
      initialErrand: { title: '灰铁催货契', summary: '勘验峡谷异象' },
    }),
  };
  app.narrativeHub = {
    getQuestChainSummary: () => [],
    getAllQuestChains: () => [],
  };
  app.loreAndBounties = {
    getSnapshot: () => ({ completedBountyIds: [], readBookIds: [] }),
  };
  app.steam = {
    achievements: {
      getAllWithStatus: () => [],
      setRichPresence() {},
    },
    saves: {
      listSlots: () => [],
    },
  };
  app.factionSim = {
    patrolSquads: [],
    getStanding: () => 10,
  };
  app.hud = options.hud || {
    state: {
      mode: options.inTitleFlythrough ? 'title' : 'explore',
      hudMode: options.inTitleFlythrough ? 'title' : 'exploration',
      codexOpen: false,
      ccWizardOpen: false,
      creatorForm: {},
    },
    setHudMode(m) {
      this.state.hudMode = m;
      this.state.mode = m === 'exploration' ? 'explore' : m;
      return m;
    },
    getHudMode() {
      return this.state.hudMode;
    },
    setTitleVisible(v) {
      this.state.titleVisible = Boolean(v);
    },
    hideTitleScreen() {
      this.state.titleVisible = false;
    },
    showRegionBanner() {},
    appendCombatLog() {},
    renderInitiativeRibbon() {},
    renderActionDeck() {},
    v10Ui: {
      openRestaurantTableOrderingModal: (viewData, cbs) => ({ viewData, cbs }),
      openBlastFurnaceMetallurgyModal: (viewData, cbs) => ({ viewData, cbs }),
      openAlchemyAndDyeDistilleryModal: (viewData, cbs) => ({ viewData, cbs }),
      openRoyalAuctionHouseModal: (viewData, cbs) => ({ viewData, cbs }),
      dispose() {},
    },
    v11Panels: {
      _lastAppliedNetState: null,
      openMultiplayerCoopLobbyModal: (viewData, cbs) => ({ viewData, cbs }),
      applyAuthoritativeCoopNetworkState(snap) {
        this._lastAppliedNetState = snap;
        return snap;
      },
      isBardicInstrumentPlaybarOpen: () => false,
      closeAllModals() {},
      dispose() {},
    },
  };
  app._syncHud = options.preserveSyncHud ? CinderCrownSteamApp.prototype._syncHud : () => {};
  app._buildSeasonWeatherViewData = () => ({ weatherId: 'clear', season: 'autumn' });
  app._broadcastLocalV19AppearanceAndFashion = () => {};
  app._getSelectedUnit = () => app.party[0] || null;
  app._appDomCleanupFns = [];
  return app;
}

/* ============================================================================
 * I4-1: G4 Production UI Static & Hygiene Gate
 * ========================================================================== */

test('I4-1: G4 Production UI static gate (0 emoji, 0 CSS blur, 0 unregistered glyphs, 0 missing garments, 0 Qizhen masking, 0 showcase leak, DAG clean)', () => {
  // 1. Syntax verification on modified I4 files
  for (const rel of ['src/main.js', 'vite.config.js']) {
    const check = spawnSync(process.execPath, ['--check', path.join(REPO_ROOT, rel)], {
      encoding: 'utf8',
    });
    assert.equal(check.status, 0, `node --check ${rel} failed: ${check.stderr}`);
  }

  // 2. Module DAG scan: 0 circular, 0 unresolved, 0 ShowcaseManifest leaks, all Wave 4 barrels imported
  const scan = scanModules(REPO_ROOT);
  assert.equal(scan.circularDependencies.static.cycles.length, 0, `Static circular imports: ${JSON.stringify(scan.circularDependencies.static.cycles)}`);
  assert.equal(scan.unresolvedImports.length, 0, `Unresolved imports: ${JSON.stringify(scan.unresolvedImports)}`);
  const mainRecord = scan.modules['src/main.js'];
  assert.ok(mainRecord, 'src/main.js must be indexed in module DAG');
  const mainImports = mainRecord.staticImports || [];
  assert.equal(
    mainImports.some((p) => p.includes('ShowcaseManifest')),
    false,
    'ShowcaseManifest must never be statically imported by src/main.js'
  );
  for (const reqBarrel of [
    'src/ui/design/index.js',
    'src/ui/runtime/index.js',
    'src/ui/hud/index.js',
    'src/ui/glyphs/index.js',
    'src/assets/atlas/index.js',
    'src/ui/adapters/index.js',
    'src/ui/maps/index.js',
  ]) {
    assert.ok(mainImports.includes(reqBarrel), `src/main.js must statically import ${reqBarrel}`);
  }

  // 3. index.html & vite.config.js integrity
  assert.match(INDEX_HTML, /\/src\/ui\/SvgIconsAndTheme\.css/, 'index.html must load SvgIconsAndTheme.css');
  assert.match(INDEX_HTML, /id="v19-ui-modal-portal"/, 'index.html must mount single modal portal container');
  assert.equal(INDEX_HTML.includes('autostart=1'), false, 'index.html must not force showcase/autostart entry');
  assert.match(VITE_CONFIG, /keepNames:\s*true/, 'vite.config.js must preserve esbuild.keepNames: true');
  assert.match(VITE_CONFIG, /publicDir:\s*['"]public['"]/, 'vite.config.js must serve/copy public/art/atlas');
  assert.match(VITE_CONFIG, /art\/glyphs/, 'vite.config.js must serve/copy art/glyphs artifacts');

  // Verify 6-layer Design System CSS cascade order inside SvgIconsAndTheme.css
  const themeCss = fs.readFileSync(path.join(REPO_ROOT, 'src/ui/SvgIconsAndTheme.css'), 'utf8');
  let prevIdx = -1;
  for (const layerFile of DESIGN_LAYER_FILES) {
    const idx = themeCss.indexOf(layerFile);
    assert.ok(idx > prevIdx, `SvgIconsAndTheme.css must @import ${layerFile} in canonical layer order`);
    prevIdx = idx;
  }

  // 4. G4 Production UI CSS blur() / backdrop-filter = 0 across all UI stylesheets & controllers
  const blurRe = /backdrop-filter\s*:|-webkit-backdrop-filter\s*:|filter\s*:[^;\n]*blur\(/gi;
  const uiFilesToAudit = [
    'index.html',
    'src/ui/SvgIconsAndTheme.css',
    ...DESIGN_LAYER_FILES.map((f) => `src/ui/design/${f}`),
    'src/ui/InteractiveDialogueModalUI.js',
    'src/ui/DiegeticHudController.js',
    'src/ui/GuildFishingCookingTradeUI.js',
    'src/ui/V11ExpansionPanelsUI.js',
    'src/main.js',
  ];
  for (const rel of uiFilesToAudit) {
    const content = fs.readFileSync(path.join(REPO_ROOT, rel), 'utf8');
    const hits = content.match(blurRe) || [];
    assert.equal(hits.length, 0, `Forbidden CSS blur/backdrop-filter in ${rel}: ${hits.join(', ')}`);
  }

  // 5. G4 Decorative Emoji = 0 & Text Hygiene
  for (const rel of ['index.html', 'vite.config.js', 'src/main.js', 'tests/wp/I4/ui-visual-integration.test.js']) {
    const content = fs.readFileSync(path.join(REPO_ROOT, rel), 'utf8');
    const hygiene = validateTextHygiene(content, rel);
    assert.equal(hygiene.ok, true, `Text hygiene failed for ${rel}: ${JSON.stringify(hygiene.errors)}`);
  }

  // 6. G4 "奇珍" default error masking = 0 & legacy commerce fallback elimination in src/main.js
  assert.equal(/['"\u300c]奇珍['"\u300d]/.test(MAIN_SOURCE), false, 'src/main.js must contain zero "奇珍" masking');
  assert.equal(MAIN_SOURCE.includes('Math.max(360, this.gold)'), false, 'src/main.js must remove 360 GP balance masking');
  assert.equal(MAIN_SOURCE.includes('lot.winningBidGp ?? lot.currentBidGp ?? 80'), false, 'src/main.js must remove 80 GP auction fallback');

  // 7. G4 Unregistered core glyphs = 0
  const glyphs = GLOBAL_GLYPH_REGISTRY.listGlyphs();
  assert.ok(glyphs.length >= 120, `Expected >= 120 registered Track 1 glyphs, got ${glyphs.length}`);
  for (const g of glyphs) {
    assert.equal(GLOBAL_GLYPH_REGISTRY.hasGlyph(g.id), true, `Core glyph ${g.id} must be registered`);
    assert.ok(g.spriteSymbolId && g.spriteSymbolId.startsWith('cc-glyph-'));
  }

  // 8. G4 Missing garment assets (140/140 real garmentId) = 0
  const wardrobeAudit = auditAll140WardrobeAtlasMappings();
  assert.equal(wardrobeAudit.totalCatalogCount, 140);
  assert.equal(wardrobeAudit.uniqueGarmentIdCount, 140);
  assert.equal(wardrobeAudit.uniqueAtlasKeyCount, 140);
  assert.equal(wardrobeAudit.allUnique140, true);

  const atlasLoader = new AtlasManifestLoader({ initialLifecycleState: 'IN_GAME' });
  const manifest = atlasLoader.getManifestSync();
  for (const card of wardrobeAudit.cards) {
    const gid = card.garmentId;
    const entry = manifest.assets[gid];
    assert.ok(entry && entry.kind === 'garment', `Garment ${gid} must exist in Track 2 offline IconManifest`);
    assert.equal(entry.page, 'garments_00');
    assert.equal(entry.maskPage, 'garments_mask_00');
  }
  atlasLoader.dispose();
});

/* ============================================================================
 * I4-2: Single-Injection GlyphSpriteSheet & Single-Portal ModalManager
 *       (WP-04-01, WP-04-02, WP-04-04)
 * ========================================================================== */

test('I4-2: GlyphSpriteSheet mounts once with 0 duplicates; ModalManager coordinates 3-layer nested ESC, FocusManager, WorldClock & InputContextStack', async () => {
  const doc = createHeadlessUiDom();
  const appRoot = doc.createElement('div');
  appRoot.id = 'app';
  const uiMount = doc.createElement('div');
  uiMount.id = 'ui-mount';
  const worldTriggerBtn = doc.createElement('button');
  worldTriggerBtn.textContent = '与商贩交谈';
  uiMount.appendChild(worldTriggerBtn);
  appRoot.appendChild(uiMount);
  doc.body.appendChild(appRoot);

  // Simulate duplicate sprite sheet placed inside #ui-mount before deduplication
  const dupSvg = doc.createElement('div');
  dupSvg.id = DEFAULT_SPRITE_SHEET_DOM_ID;
  uiMount.appendChild(dupSvg);

  const app = createLightweightAppHarness({ inTitleFlythrough: false });
  app._initWave4VisualAndMapProviders({ documentRef: doc });

  // Single-injection mount + idempotency
  const mounted1 = app._ensureGlyphSpriteSheetMounted(doc);
  const mounted2 = app._ensureGlyphSpriteSheetMounted(doc);
  assert.ok(mounted1, 'GlyphSpriteSheet must mount cleanly');
  assert.equal(mounted1, mounted2, 'Repeated mount must return the exact same container');
  assert.equal(doc.querySelectorAll(`#${DEFAULT_SPRITE_SHEET_DOM_ID}`).length, 1, 'Zero duplicate sprite containers');
  assert.equal(mounted1.parentNode, doc.body, 'Single sprite container must sit directly on document.body');

  // Wire WorldClock + InputContextStack + ModalManager + FocusManager
  app._initWorldClock({ totalGameSeconds: 10 * 3600, epochDay: 0, baseRate: 60 });
  app._initInputAndMovementControllers();
  app._initModalAndFocusManager({ documentRef: doc, worldRoot: appRoot, worldClock: app.worldClock });
  app.modalManager.setInputRouter(app._modalInputRouterBridge);

  assert.equal(app.worldClock.isPaused(), false, 'WorldClock starts running in exploration');
  worldTriggerBtn.focus();

  // Open 3 nested modals: dialogue -> trade_preview -> confirm_dialog
  const dialogueTradeBtn = doc.createElement('button');
  dialogueTradeBtn.textContent = '查看账目';
  const h1 = app.modalManager.open({
    id: 'dialogue_layer',
    owner: 'test',
    layer: 'modal',
    pauseWorld: true,
    ariaLabel: '酒馆对话',
    render: (wrap) => wrap.appendChild(dialogueTradeBtn),
  });
  assert.equal(app.worldClock.isPaused(), true, 'Opening pausing modal must pause WorldClock');
  assert.equal(appRoot.inert, true, 'Background #app must be inert under blocking modal');
  assert.ok(h1.zIndex >= MODAL_Z_INDEX_MIN && h1.zIndex <= MODAL_Z_INDEX_MAX);

  dialogueTradeBtn.focus();
  const tradeConfirmBtn = doc.createElement('button');
  tradeConfirmBtn.textContent = '确认结算';
  const h2 = app.modalManager.open({
    id: 'trade_preview',
    owner: 'test',
    layer: 'modal',
    pauseWorld: true,
    ariaLabel: '交易清单预览',
    render: (wrap) => wrap.appendChild(tradeConfirmBtn),
  });
  assert.ok(h2.zIndex > h1.zIndex && h2.zIndex <= MODAL_Z_INDEX_MAX);

  tradeConfirmBtn.focus();
  const confirmOkBtn = doc.createElement('button');
  confirmOkBtn.textContent = '画押成交';
  const h3 = app.modalManager.open({
    id: 'confirm_dialog',
    owner: 'test',
    layer: 'confirm',
    pauseWorld: true,
    ariaLabel: '最终确认',
    render: (wrap) => wrap.appendChild(confirmOkBtn),
  });
  assert.ok(h3.zIndex > h2.zIndex && h3.zIndex <= MODAL_Z_INDEX_MAX);
  assert.equal(app.modalManager.getStack().length, 3);
  assert.equal(app.modalManager.getPortalRoot().id, 'v19-ui-modal-portal');

  // ESC #1 via InputContextStack pops ONLY confirm_dialog and restores focus to tradeConfirmBtn
  const escAction = { id: INPUT_ACTIONS.CANCEL_OR_MENU, phase: 'pressed', device: 'keyboard' };
  const c1 = app.inputStack.dispatch(escAction);
  assert.equal(c1, true);
  assert.deepEqual(app.modalManager.getOpenModalIds(), ['dialogue_layer', 'trade_preview']);
  assert.equal(doc.activeElement, tradeConfirmBtn, '1st ESC must restore focus to tradeConfirmBtn');
  assert.equal(app.worldClock.isPaused(), true, 'WorldClock must stay paused while lower pausing modals remain');

  // ESC #2 pops ONLY trade_preview and restores focus to dialogueTradeBtn
  const c2 = app.inputStack.dispatch(escAction);
  assert.equal(c2, true);
  assert.deepEqual(app.modalManager.getOpenModalIds(), ['dialogue_layer']);
  assert.equal(doc.activeElement, dialogueTradeBtn, '2nd ESC must restore focus to dialogueTradeBtn');
  assert.equal(app.worldClock.isPaused(), true);

  // ESC #3 pops dialogue_layer, unlocks #app, restores worldTriggerBtn, resumes WorldClock
  const c3 = app.inputStack.dispatch(escAction);
  assert.equal(c3, true);
  assert.equal(app.modalManager.isAnyOpen(), false);
  assert.equal(appRoot.inert, false, 'Closing final modal must clear #app inert');
  assert.equal(doc.activeElement, worldTriggerBtn, '3rd ESC must restore focus to worldTriggerBtn');
  assert.equal(app.worldClock.isPaused(), false, 'WorldClock must resume when final pausing modal closes');

  // InteractiveDialogueModalUI shares the exact same ModalManager with 0 private global keydown listeners
  const dlgUi = new InteractiveDialogueModalUI({
    documentRef: doc,
    mountParent: uiMount,
    modalManager: app.modalManager,
    worldClock: app.worldClock,
    inputRouter: app._modalInputRouterBridge,
    focusManager: app.focusManager,
  });
  app.interactiveDialogueUi = dlgUi;
  dlgUi.openDialogue('npc_test_innkeeper', { hourOfDay: 12 });
  assert.equal(app.modalManager.isOpen('interactive_npc_dialogue'), true);
  assert.equal(app.worldClock.isPaused(), true);

  // returnToTitle cleanly closes all modals & clears tokens
  await app.returnToTitle({ saveBeforeExit: false, renderInitialFrame: false });
  assert.equal(app.modalManager.isAnyOpen(), false, 'returnToTitle must close all ModalManager layers');
  assert.equal(appRoot.inert, false);
  assert.equal(app.inTitleFlythrough, true);

  app.dispose();
  assert.equal(app.modalManager.disposed, true);
});

/* ============================================================================
 * I4-3: 5-Item Title Menu, 4-Step Creator -> Flat CampaignDraft, 9 HUD Modes,
 *       Authoritative moveRemainingMeters & InputRouter hud.chrome (WP-04-03)
 * ========================================================================== */

function createMiniHtmlHudDom({ width = 1280, height = 800 } = {}) {
  const VOID_TAGS = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'param', 'source', 'track', 'wbr']);
  const decodeEnt = (s) => String(s ?? '').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
  const kebab = (s) => s.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
  const matchSimple = (el, raw) => {
    if (!el || el.nodeType !== 1 || !raw) return false;
    let sel = raw.trim();
    if (!sel) return false;
    const notRe = /:not\(([^)]+)\)/g;
    let nm;
    while ((nm = notRe.exec(sel)) !== null) if (matchSimple(el, nm[1])) return false;
    sel = sel.replace(notRe, '').trim();
    if (!sel) return true;
    const attrRe = /\[([A-Za-z0-9_:-]+)(?:="([^"]*)")?\]/g;
    let am;
    while ((am = attrRe.exec(sel)) !== null) {
      const n = am[1].toLowerCase();
      if (!el.hasAttribute(n)) return false;
      if (am[2] !== undefined && el.getAttribute(n) !== am[2]) return false;
    }
    sel = sel.replace(attrRe, '');
    const idM = sel.match(/#([A-Za-z0-9_-]+)/);
    if (idM && el.id !== idM[1]) return false;
    sel = sel.replace(/#[A-Za-z0-9_-]+/g, '');
    const clsRe = /\.([A-Za-z0-9_-]+)/g;
    let cm;
    while ((cm = clsRe.exec(sel)) !== null) if (!el.classList.contains(cm[1])) return false;
    sel = sel.replace(/\.[A-Za-z0-9_-]+/g, '').trim();
    return !(sel && sel !== '*' && el.tagName.toLowerCase() !== sel.toLowerCase());
  };
  const matchCompound = (el, comp) => {
    const parts = comp.trim().split(/\s+/).filter(Boolean);
    if (!parts.length || !matchSimple(el, parts[parts.length - 1])) return false;
    let cur = el.parentElement;
    for (let i = parts.length - 2; i >= 0; i -= 1) {
      while (cur && !matchSimple(cur, parts[i])) cur = cur.parentElement;
      if (!cur) return false;
      cur = cur.parentElement;
    }
    return true;
  };
  class MiniEl {
    constructor(tag, ownerDoc) {
      this.nodeType = 1;
      this.tagName = String(tag || 'div').toUpperCase();
      this.ownerDocument = ownerDoc;
      this.parentElement = null;
      this.parentNode = null;
      this.children = [];
      this._attrs = new Map();
      this.dataset = {};
      this.style = { setProperty(k, v) { this[k] = v; }, getPropertyValue(k) { return this[k] || ''; } };
      this._classes = new Set();
      const self = this;
      this.classList = {
        add(...ts) { for (const t of ts) for (const p of String(t || '').split(/\s+/)) if (p) self._classes.add(p); self._attrs.set('class', [...self._classes].join(' ')); },
        remove(...ts) { for (const t of ts) for (const p of String(t || '').split(/\s+/)) if (p) self._classes.delete(p); self._attrs.set('class', [...self._classes].join(' ')); },
        toggle(t, f) { const next = f !== undefined ? Boolean(f) : !self._classes.has(t); if (next) self._classes.add(t); else self._classes.delete(t); self._attrs.set('class', [...self._classes].join(' ')); return next; },
        contains(t) { return self._classes.has(t); },
      };
      this._listeners = new Map();
      this._text = '';
      this._raw = '';
      this.value = '';
      this.checked = false;
      this.disabled = false;
      this.hidden = false;
    }
    get id() { return this._attrs.get('id') || ''; }
    set id(v) { this.setAttribute('id', v); }
    get className() { return [...this._classes].join(' '); }
    set className(v) { this.setAttribute('class', v); }
    setAttribute(n, v) {
      const k = String(n).toLowerCase();
      const s = String(v ?? '');
      this._attrs.set(k, s);
      if (k === 'class') { this._classes = new Set(s.split(/\s+/).filter(Boolean)); }
      else if (k === 'value') this.value = s;
      else if (k === 'disabled') this.disabled = true;
      else if (k === 'hidden') this.hidden = true;
      else if (k.startsWith('data-')) this.dataset[kebab(k.slice(5))] = s;
    }
    getAttribute(n) { const k = String(n).toLowerCase(); return this._attrs.has(k) ? this._attrs.get(k) : null; }
    hasAttribute(n) { return this._attrs.has(String(n).toLowerCase()); }
    removeAttribute(n) { const k = String(n).toLowerCase(); this._attrs.delete(k); if (k === 'disabled') this.disabled = false; if (k === 'hidden') this.hidden = false; }
    appendChild(c) { if (!c) return c; c.parentElement = this; c.parentNode = this; this.children.push(c); return c; }
    remove() { if (this.parentElement) { const i = this.parentElement.children.indexOf(this); if (i >= 0) this.parentElement.children.splice(i, 1); this.parentElement = null; this.parentNode = null; } }
    contains(o) { let c = o; while (c) { if (c === this) return true; c = c.parentElement; } return false; }
    closest(s) { let c = this; while (c) { if (matchSimple(c, s)) return c; c = c.parentElement; } return null; }
    get textContent() { return this.children.length === 0 ? this._text : this._text + this.children.map((c) => c.textContent).join(''); }
    set textContent(v) { this.children = []; this._raw = ''; this._text = String(v ?? ''); }
    get innerHTML() { return this._raw; }
    set innerHTML(html) {
      const str = String(html ?? '');
      this._raw = str;
      this._text = '';
      this.children = [];
      const clean = str.replace(/<!--[\s\S]*?-->/g, '');
      const tokRe = /<\/?([A-Za-z][A-Za-z0-9-]*)([^>]*?)(\/?)>|([^<]+)/g;
      const stack = [this];
      let m;
      while ((m = tokRe.exec(clean)) !== null) {
        if (m[4] !== undefined) { const t = decodeEnt(m[4]); if (t && stack[stack.length - 1].children.length === 0) stack[stack.length - 1]._text += t; continue; }
        const full = m[0]; const tag = m[1].toLowerCase(); const attrPart = m[2] || '';
        const sc = m[3] === '/' || VOID_TAGS.has(tag); const closing = full.startsWith('</');
        if (tag === 'svg') {
          if (!closing) {
            const sEl = new MiniEl('svg', this.ownerDocument);
            let am; const aRe = /([:@A-Za-z0-9_-]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;
            while ((am = aRe.exec(attrPart)) !== null) sEl.setAttribute(am[1], decodeEnt(am[2] ?? am[3] ?? am[4] ?? ''));
            stack[stack.length - 1].appendChild(sEl);
            if (!sc) { const ci = clean.indexOf('</svg>', tokRe.lastIndex); if (ci !== -1) tokRe.lastIndex = ci + 6; }
          }
          continue;
        }
        if (closing) { for (let i = stack.length - 1; i >= 1; i -= 1) if (stack[i].tagName.toLowerCase() === tag) { stack.length = i; break; } continue; }
        const el = new MiniEl(tag, this.ownerDocument);
        let am; const aRe = /([:@A-Za-z0-9_-]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;
        while ((am = aRe.exec(attrPart)) !== null) el.setAttribute(am[1], decodeEnt(am[2] ?? am[3] ?? am[4] ?? ''));
        stack[stack.length - 1].appendChild(el);
        if (!sc) stack.push(el);
      }
    }
    querySelectorAll(grp) {
      const sels = String(grp || '').split(',').map((s) => s.trim()).filter(Boolean);
      const out = [];
      const visit = (n) => { for (const ch of n.children) { if (sels.some((s) => matchCompound(ch, s))) out.push(ch); visit(ch); } };
      visit(this);
      return out;
    }
    querySelector(grp) { return this.querySelectorAll(grp)[0] || null; }
    addEventListener(t, fn) { if (!this._listeners.has(t)) this._listeners.set(t, new Set()); this._listeners.get(t).add(fn); }
    removeEventListener(t, fn) { this._listeners.get(t)?.delete(fn); }
    dispatchEvent(evt) {
      const e = evt || { type: 'click' };
      if (!e.target) e.target = this;
      e.currentTarget = this;
      e.preventDefault = e.preventDefault || (() => {});
      e.stopPropagation = e.stopPropagation || (() => { e._stopped = true; });
      for (const fn of Array.from(this._listeners.get(e.type) || [])) fn.call(this, e);
      if (!e._stopped && e.bubbles !== false && this.parentElement) this.parentElement.dispatchEvent(e);
      return true;
    }
    click() { if (!this.disabled) this.dispatchEvent({ type: 'click', bubbles: true, target: this }); }
    focus() { if (this.ownerDocument) this.ownerDocument.activeElement = this; }
    getBoundingClientRect() { return { left: 0, top: 0, right: width, bottom: height, width, height }; }
  }
  const doc = {
    head: null, body: null, activeElement: null,
    createElement(tag) { return new MiniEl(tag, doc); },
    getElementById(id) { return doc.body.querySelector(`#${id}`) || doc.head.querySelector(`#${id}`); },
    querySelector(sel) { return doc.body.querySelector(sel) || doc.head.querySelector(sel); },
    querySelectorAll(sel) { return [...doc.body.querySelectorAll(sel), ...doc.head.querySelectorAll(sel)]; },
    addEventListener() {}, removeEventListener() {},
  };
  doc.head = new MiniEl('head', doc);
  doc.body = new MiniEl('body', doc);
  const win = { innerWidth: width, innerHeight: height, devicePixelRatio: 1, document: doc, addEventListener() {}, removeEventListener() {}, dispatchEvent() { return true; } };
  return { doc, win, MiniEl };
}

test('I4-3: 5-item Title Menu, 4-step Creator flat CampaignDraft submission, 9 mutually exclusive HUD modes, moveRemainingMeters & 0 duplicate shortcut listeners', () => {
  const { doc, win, MiniEl } = createMiniHtmlHudDom({ width: 1280, height: 800 });
  const uiMount = doc.createElement('div');
  uiMount.id = 'ui-mount';
  doc.body.appendChild(uiMount);

  const prevDoc = globalThis.document;
  const prevWin = globalThis.window;
  const prevHtmlEl = globalThis.HTMLElement;
  globalThis.document = doc;
  globalThis.window = win;
  globalThis.HTMLElement = MiniEl;
  try {
    const hud = new DiegeticHudController({
      rootEl: uiMount,
      titleConfig: { hasSave: false, seed: 'CINDER-7042-GORGE' },
    });
    assert.equal(
      hud.isLegacyGlobalKeydownEnabled(),
      false,
      'DiegeticHudController must have 0 legacy global keydown listeners by default'
    );

    const app = createLightweightAppHarness({ hud, inTitleFlythrough: true });
    let startedPayload = null;
    app._startCampaignFromCreator = (payload) => {
      startedPayload = payload;
      app.inTitleFlythrough = false;
      hud.hideTitleScreen();
      app._syncHudMode();
      return payload;
    };
    app._initInputAndMovementControllers();

    // 1. Verify 5-item commercial CRPG Title Menu
    assert.equal(STANDARD_TITLE_MENU_ITEMS.length, 5);
    const titleButtons = uiMount.querySelectorAll('[data-title-action]');
    assert.equal(titleButtons.length, 5, 'Title screen must render strictly 5 standard commercial menu items');
    const continueBtn = uiMount.querySelector('[data-title-action="continue_game"]');
    assert.equal(continueBtn?.getAttribute('aria-disabled'), 'true', 'Continue must be disabled when hasSave=false');

    // 2. Verify 4-step Creator Wizard emits flat canonical CampaignDraft & zero bottom clipping across 3 viewports
    for (const [vw, vh] of [
      [1280, 800],
      [1440, 900],
      [1920, 1080],
    ]) {
      const wizMetrics = computeCreatorWizardLayoutMetrics({ viewportWidth: vw, viewportHeight: vh, step: 4 });
      assert.equal(wizMetrics.zeroBottomClipping, true, `Creator wizard clipped at ${vw}x${vh}`);
      assert.equal(wizMetrics.zeroVerticalButtonTextWrap, true, `Vertical button wrap at ${vw}x${vh}`);
    }

    hud.openCharacterCreationWizard({
      step: 1,
      raceId: 'dwarf',
      subraceId: 'shield_dwarf',
      classId: 'fighter',
      subclassId: 'battle_master',
      originId: 'origin_border_hunter',
      name: '索林',
      seed: 'I4-CREATOR-SEED',
      difficultyId: 'tactical',
      onConfirm: (snap) => app._handleCreateCharacterCallback(snap),
    });
    assert.equal(hud.getHudMode(), 'creator');

    const submitted = hud.submitCharacterCreationWizard();
    assert.ok(submitted && submitted.character, 'Creator wizard must emit canonical CampaignDraft snapshot');
    assert.equal(startedPayload, submitted, '_handleCreateCharacterCallback must launch campaign with flat CampaignDraft');

    const resolvedChar = app._resolveAuthoritativeCharacterRecord(submitted);
    assert.equal(resolvedChar.level, 1, 'Authoritative CharacterRecord from flat CampaignDraft must start at Lv.1');
    assert.equal(resolvedChar.raceId, 'dwarf');
    assert.equal(resolvedChar.classId, 'fighter');
    assert.equal(resolvedChar.originId, 'origin_border_hunter');

    // 3. Verify all 9 mutually exclusive HUD modes & viewport coverage budgets
    assert.equal(HUD_MODES.length, 9);
    for (const mode of HUD_MODES) {
      assert.equal(app._syncHudMode(mode), mode);
      assert.equal(hud.getHudMode(), mode);
    }
    for (const [vw, vh] of [
      [1280, 800],
      [1440, 900],
      [1920, 1080],
    ]) {
      const expMetrics = computeHudModeLayoutMetrics({ mode: 'exploration', viewportWidth: vw, viewportHeight: vh });
      assert.ok(expMetrics.unionCoverageRatio <= 0.15, `Exploration HUD coverage ${expMetrics.unionCoverageRatio} > 15% at ${vw}x${vh}`);
      assert.equal(expMetrics.overlapCount, 0, `Exploration HUD overlap at ${vw}x${vh}`);
      const cbtMetrics = computeHudModeLayoutMetrics({ mode: 'combat', viewportWidth: vw, viewportHeight: vh });
      assert.ok(cbtMetrics.unionCoverageRatio <= 0.25, `Combat HUD coverage ${cbtMetrics.unionCoverageRatio} > 25% at ${vw}x${vh}`);
      assert.equal(cbtMetrics.overlapCount, 0, `Combat HUD overlap at ${vw}x${vh}`);
    }

    // 4. Authoritative moveRemainingMeters binding (including 0.0m spent movement)
    app.combat = { inCombat: true };
    app.party[0].moveRemainingMeters = 0;
    app.party[0].baseMoveSpeedMeters = 9.0;
    const adaptedSpent = app._adaptUnitForHud(app.party[0]);
    assert.equal(adaptedSpent.moveRemainingMeters, 0);
    assert.equal(adaptedSpent.baseMoveSpeedMeters, 9.0);
    assert.equal(adaptedSpent.resources.move, 0);

    app.party[0].moveRemainingMeters = 4.5;
    const adaptedHalf = app._adaptUnitForHud(app.party[0]);
    assert.equal(adaptedHalf.moveRemainingMeters, 4.5);
    assert.equal(adaptedHalf.resources.move, 4.5);

    // 5. Semantic HUD action dispatch through InputContextStack (`hud.chrome`)
    app.combat = { inCombat: false };
    app._syncHudMode('exploration');
    let usedAbilityIdx = -1;
    hud.state.hotbarAbilities = [{ id: 'ab_slash', name: '斩击', disabled: false }];
    hud._triggerHotbarAbility = (_ab, idx) => {
      usedAbilityIdx = idx;
    };
    const barRes = app.inputStack.dispatch({ id: INPUT_ACTIONS.ACTION_BAR_1, phase: 'pressed', device: 'keyboard' });
    assert.equal(barRes, true, 'action_bar_1 must route through hud.chrome InputContext');
    assert.equal(usedAbilityIdx, 0);

    app.dispose();
  } finally {
    globalThis.document = prevDoc;
    if (prevWin === undefined) delete globalThis.window;
    else globalThis.window = prevWin;
    if (prevHtmlEl === undefined) delete globalThis.HTMLElement;
    else globalThis.HTMLElement = prevHtmlEl;
  }
});

/* ============================================================================
 * I4-4: Track 2 Offline Voxel Atlases & Zero Boot/Title Rasterization (WP-04-05)
 * ========================================================================== */

test('I4-4: Track 2 offline voxel atlases enforce 0 boot/title rasterizations & 0 page loads, then composite dual-dye garments with 0 WebGLRenderers', async () => {
  const app = createLightweightAppHarness({ inTitleFlythrough: true });
  app._initAssetAndIconPolicies({ initialLifecycleState: 'BOOT_PRELOAD' });

  // 1. BOOT_PRELOAD: 0 voxel icon rasterizations, 0 Track 2 page loads
  assert.equal(app.prewarmVoxelIconCache(), 0);
  const bootSched = app.scheduleAtlasPanelPages({
    panelId: 'boot_probe',
    visibleIds: ['food_scorpion_mushroom_hotpot', 'hat_sunspire_velvet_cavalier'],
  });
  assert.deepEqual(bootSched.visiblePages, []);
  const bootDye = await app.compositeGarmentAtlasIconAsync(
    'hat_sunspire_velvet_cavalier',
    'dye_madder_crimson',
    'dye_gold_ochre'
  );
  assert.equal(bootDye, null, 'BOOT_PRELOAD must block Track 2 garment dye page loading');

  // 2. TITLE_SCREEN: still 0 rasterizations & 0 Track 2 page loads
  app._syncIconLifecyclePhase('TITLE_SCREEN');
  assert.equal(app.prewarmVoxelIconCache(), 0);
  const titleBudget = app.verifyBootIconBudget();
  assert.equal(titleBudget.ok, true);
  assert.equal(titleBudget.bootRasterizations, 0);
  assert.equal(titleBudget.atlasPageLoads, 0);
  assert.equal(titleBudget.runtimeVoxelRasterizations, 0);
  assert.equal(titleBudget.webglRenderersCreated, 0);

  // 3. IN_GAME: offline item atlas UV slice + dual-channel garment dye compositing (0 WebGLRenderer)
  app._syncIconLifecyclePhase('IN_GAME');
  const itemSprite = app.resolveItemAtlasIcon('food_scorpion_mushroom_hotpot', { displaySizePx: 48 });
  assert.ok(itemSprite.pageUrl.includes('/art/atlas/items-'));
  assert.ok(itemSprite.cssStyle.includes('background-position:'));

  const tinted = await app.compositeGarmentAtlasIconAsync(
    'hat_sunspire_velvet_cavalier',
    'dye_madder_crimson',
    'dye_gold_ochre',
    { displaySizePx: 64, ownerId: 'wardrobe_panel' }
  );
  assert.ok(tinted && typeof tinted.dataUrl === 'string' && tinted.dataUrl.startsWith('data:image/png;base64,'));
  const postStats = app.atlasManifestLoader.getStats();
  assert.equal(postStats.webglRenderersCreated, 0, 'Must create 0 WebGLRenderer instances for garment icons');

  app.onPanelIconsClosed('wardrobe_panel');
  app.dispose();
});

/* ============================================================================
 * I4-5: Expansion UI Adapters — DisplayItem, Dining, Auction, Production & Co-op
 *       (WP-04-06)
 * ========================================================================== */

test('I4-5: Expansion UI adapters enforce 0 Qizhen masking, single dining debit+plating, exact 9999-520=9479 auction settlement, honest zero-output production & honest co-op state', () => {
  const app = createLightweightAppHarness({ gold: 100 });
  app._initTier0SessionServices({ sessionId: 'session_i4_commerce', startingGoldGp: 100 });
  app.wardrobeSystem = new WardrobeFashionAndDyeSystem3D();

  // 1. DisplayItemAdapter: 0 "奇珍" masking + explicit UNRESOLVED_ITEM diagnostic
  const dispFish = app.resolveDisplayItem({ fishNameZh: '银鳞峡湾鳟', id: 'fish_fjord_trout' });
  assert.equal(dispFish.displayNameZh, '银鳞峡湾鳟');
  assert.equal(dispFish.displayNameZh.includes('奇珍'), false);
  const dispBroken = app.resolveDisplayItem({ id: 'ghost_broken_id_99' });
  assert.equal(dispBroken.displayNameZh, 'UNRESOLVED_ITEM:ghost_broken_id_99');

  // 2. Restaurant Dining: exact 100 GP (not 360!), single PurchaseMealCommand -> single debit + single 3D plating
  let platingCount = 0;
  app.diningPlatingDirector = {
    serveOrderOntoDiningTable3D: (spec) => {
      platingCount += 1;
      return { orderId: spec.orderId || `order_${platingCount}`, tableId: spec.tableId };
    },
  };
  const diningOpened = app.openV19RestaurantDiningTableOnSite({
    id: 'table_i4_test',
    name: '溪畔酒馆橡木餐桌',
    position: { x: 2, y: 5.5, z: 3 },
  });
  assert.equal(diningOpened.viewData.gold, 100, 'Dining modal must receive exact 100 GP (never 360 fallback)');
  assert.equal(diningOpened.viewData.transactionCoordinator, app.transactionCoordinator);
  assert.equal(typeof diningOpened.cbs.onSubmitPurchaseMealCommand, 'function');
  assert.equal(diningOpened.cbs.onServeOrder, undefined, 'Legacy duplicate onServeOrder callback must be removed');
  assert.equal(diningOpened.cbs.onOrderServedOntoTable3D, undefined, 'Legacy duplicate onOrderServedOntoTable3D must be removed');

  const sampleDish = diningOpened.viewData.menuItems[0];
  const dishPrice = Number(sampleDish.unitPriceGp ?? sampleDish.priceGp ?? sampleDish.basePriceGp);
  assert.ok(Number.isFinite(dishPrice) && dishPrice > 0);

  const mealOutcome = submitPurchaseMealIntent(
    diningOpened.viewData,
    {
      recipeEntry: sampleDish,
      commandId: 'cmd_i4_dining_1',
      quantity: 1,
      plateVisualOnce: (res) =>
        app.diningPlatingDirector.serveOrderOntoDiningTable3D({
          tableId: diningOpened.viewData.tableId,
          orderId: res.servingIds?.[0],
        }),
    },
    diningOpened.cbs
  );
  assert.equal(mealOutcome.ok, true, JSON.stringify(mealOutcome));
  assert.equal(app.getAuthoritativeGoldGp('hero_0'), 100 - dishPrice);
  assert.equal(app.gold, 100 - dishPrice);
  assert.equal(platingCount, 1, 'Strictly 1 3D plating per meal purchase');

  // Replaying same commandId must be idempotent (0 extra debit, 0 extra plating)
  const mealReplay = submitPurchaseMealIntent(
    diningOpened.viewData,
    {
      recipeEntry: sampleDish,
      commandId: 'cmd_i4_dining_1',
      quantity: 1,
      plateVisualOnce: () => app.diningPlatingDirector.serveOrderOntoDiningTable3D({ tableId: 'table_i4_test' }),
    },
    diningOpened.cbs
  );
  assert.equal(mealReplay.idempotentReplay, true);
  assert.equal(platingCount, 1);
  assert.equal(app.getAuthoritativeGoldGp('hero_0'), 100 - dishPrice);

  // 3. Royal Auction: exact 9999 - 520 = 9479 GP via TransactionCoordinator, full rollback on insufficient funds
  app.economyLedger.initializeAccount('hero_0', { goldGp: 9999, overwrite: true });
  app.partyGold = 9999;
  const auctionOpened = app.openV19RoyalAuctionHouseOnSite({ name: '晨星皇家拍卖分厅' });
  assert.equal(auctionOpened.viewData.gold, 9999);
  assert.equal(auctionOpened.viewData.transactionCoordinator, app.transactionCoordinator);
  assert.equal(typeof auctionOpened.cbs.onSettleAuctionCommand, 'function');

  const lot520 = {
    id: 'lot_i4_crown_cloak',
    itemId: 'cloak_starlit_velvet',
    nameZh: '星辉天鹅绒披风',
    currentBidGp: 500,
    buyoutGp: 520,
    soldToPlayer: false,
  };
  const auctionRes = submitAuctionSettlementIntent(
    auctionOpened.viewData,
    { lot: lot520, finalPriceGp: 520, commandId: 'cmd_i4_auction_520' },
    auctionOpened.cbs
  );
  assert.equal(auctionRes.ok, true, JSON.stringify(auctionRes));
  assert.equal(auctionRes.settlement.finalPriceGp, 520);
  assert.equal(auctionRes.settlement.balanceAfterGp, 9479);
  assert.equal(app.getAuthoritativeGoldGp('hero_0'), 9479);
  assert.equal(app.gold, 9479);

  // Over-budget lot fails with atomic rollback (balance remains 9479 GP)
  const lotTooExpensive = {
    id: 'lot_i4_unreachable',
    itemId: 'relic_sun_scepter',
    nameZh: '烈阳权杖',
    currentBidGp: 40000,
    buyoutGp: 50000,
    soldToPlayer: false,
  };
  const auctionFail = submitAuctionSettlementIntent(
    auctionOpened.viewData,
    { lot: lotTooExpensive, finalPriceGp: 50000, commandId: 'cmd_i4_auction_fail' },
    auctionOpened.cbs
  );
  assert.equal(auctionFail.ok, false);
  assert.equal(auctionFail.code, 'INSUFFICIENT_FUNDS');
  assert.equal(app.getAuthoritativeGoldGp('hero_0'), 9479);

  // 4. Honest zero-output production (Blast Furnace & Alchemy)
  app.inventory = [];
  app.craftingMaterials = {};
  const furnaceOpened = app.openV19BlastFurnaceOnSite({ facilityId: 'furnace_i4_1', name: '高炉' });
  assert.equal(furnaceOpened.viewData.gold, 9479, 'Blast furnace must receive exact balance (never 360 fallback)');
  const zeroCast = furnaceOpened.cbs.onCastComplete({ ok: true, produced: [] });
  assert.equal(zeroCast.isZeroOutput, true);
  assert.equal(app.inventory.length, 0, 'Zero-output casting must not fabricate fallback ingot');
  assert.equal(Object.keys(app.craftingMaterials).length, 0);

  const alchOpened = app.openV19AlchemyDistilleryOnSite({ benchId: 'alch_i4_1', name: '炼金台' });
  assert.equal(alchOpened.viewData.gold, 9479, 'Alchemy distillery must receive exact balance (never 360 fallback)');
  const cancelAlch = alchOpened.cbs.onDistillComplete({ ok: false, code: 'CANCELLED', produced: [] });
  assert.equal(cancelAlch.ok, false);
  assert.equal(cancelAlch.isZeroOutput, true);
  assert.equal(app.inventory.length, 0, 'Cancelled distillation must not fabricate fallback potion');

  // 5. Honest Multiplayer ConnectionState (never fabricates connected: true or 4 fake peers)
  app._initWave4VisualAndMapProviders();
  const coopOpened = app.openV19MultiplayerCoopLobby();
  assert.equal(coopOpened.viewData.connectionState, 'DISCONNECTED');
  assert.equal(coopOpened.viewData.connected, false);
  assert.deepEqual(coopOpened.viewData.verifiedPeers, []);

  const sigView = app.applyAuthoritativeCoopNetworkState({
    connectionState: 'SIGNALING',
    pendingHandshake: true,
    verifiedPeers: [],
    roomCode: 'CIND42',
  });
  assert.equal(sigView.connected, false);
  assert.equal(sigView.onlineCount, 0);
  assert.equal(sigView.statusBadgeZh, '等待信令握手...');

  const connView = app.applyAuthoritativeCoopNetworkState({
    connectionState: 'CONNECTED',
    pendingHandshake: false,
    roomCode: 'CIND42',
    verifiedPeers: [
      { peerId: 'peer_real_1', displayName: '灰岩旅者', role: 'host', latencyMs: 18 },
      { peerId: 'peer_real_2', displayName: '白桦游侠', role: 'client', latencyMs: 31 },
    ],
  });
  assert.equal(connView.connected, true);
  assert.equal(connView.onlineCount, 2);
  assert.equal(connView.peers.length, 2);
  assert.equal(app.hud.v11Panels._lastAppliedNetState.connected, true);

  app.dispose();
});

/* ============================================================================
 * I4-6: 5-Domain Map Isolation (Screenshot 10 Fix), Subterranean Fog Persistence
 *       & Lazy LRU PortraitProvider Surgical Invalidation (WP-04-07)
 * ========================================================================== */

test('I4-6: 5-domain MapDomainResolver isolates subterranean/interior/maritime/floating_island maps (Screenshot 10 fix) & PortraitProvider executes 0 cold-start pre-renders with surgical invalidation', async () => {
  const app = createLightweightAppHarness();
  app._initWave4VisualAndMapProviders();

  // 1. Verify PortraitProvider has strictly 0 cold-start pre-renders at boot/init
  const bootPortraitStats = app.portraitProvider.getStats();
  assert.equal(bootPortraitStats.coldStartPreRenders, 0, '0 cold-start portrait pre-renders allowed');
  assert.equal(bootPortraitStats.size, 0, 'Portrait LRU must be empty before first lazy request');

  // 2. Verify all 5 spatial domains isolate cleanly
  const hero = app.party[0];
  const overworldCtx = app._resolveCurrentMapDomainContext(hero);
  assert.equal(overworldCtx.domainKey, 'overworld');
  assert.equal(overworldCtx.domainId, SPATIAL_DOMAIN_IDS.OVERWORLD);

  // Subterranean labyrinth domain (Screenshot 10 cross-domain bleed remediation)
  app.labyrinthController = {
    isInsideLabyrinth: () => true,
    activeFloorData: { floorNumber: 2 },
    activeSession: { labyrinthId: 'lab_cinder_crypt', labyrinthNameZh: '烬渊二层迷宫' },
  };
  hero.position = { x: 18, y: -24, z: -12 };
  const subCtx = app._resolveCurrentMapDomainContext(hero);
  assert.equal(subCtx.domainKey, 'subterranean');
  assert.equal(subCtx.domainId, SPATIAL_DOMAIN_IDS.SUBTERRANEAN);
  assert.equal(subCtx.floorIndex, -2);
  assert.ok(subCtx.fogModel instanceof SubterraneanFogMapModel);

  const resolvedSub = app.mapDomainResolver.resolve(subCtx);
  assert.equal(resolvedSub.domainKey, 'subterranean');
  assert.equal(resolvedSub.surfaceLandmarks.length, 0, 'Subterranean map must strip all overworld landmarks');
  assert.equal(resolvedSub.allowSurfaceTerrain, false);
  assert.equal(resolvedSub.allowSurfaceSettlements, false);

  const codexInDungeon = app._buildCodexData();
  assert.equal(codexInDungeon.domainKey, 'subterranean');
  assert.equal(codexInDungeon.inDungeon, true);
  const grandMapRes = buildGrandCartographicAtlasTabHtml(codexInDungeon);
  assert.equal(grandMapRes.domainKey, 'subterranean');
  assert.match(grandMapRes.html, /data-map-domain="subterranean"/);
  assert.match(grandMapRes.html, /data-surface-landmarks="0"/);

  // Save/load round-trip of SubterraneanFogMapModel
  const savedFog = app.serializeSubterraneanFogMaps();
  assert.ok(savedFog.lab_cinder_crypt, 'Fog map snapshot must serialize by dungeonId');
  const prevRevealedCount = (subCtx.fogModel.serialize().floors['-2']?.revealedCells || []).length;
  assert.ok(prevRevealedCount > 0, 'Player entry must reveal subterranean fog cells');

  app.mapDomainResolver = new MapDomainResolver();
  const hydratedCount = app.hydrateSubterraneanFogMaps(savedFog);
  assert.equal(hydratedCount, 1);
  const restoredModel = app.mapDomainResolver.getOrCreateFogModel('lab_cinder_crypt');
  assert.equal((restoredModel.serialize().floors['-2']?.revealedCells || []).length, prevRevealedCount);

  // Interior, Maritime & Floating Island domain isolation checks
  app.labyrinthController = { isInsideLabyrinth: () => false };
  app.spatialWorld = { activeDomainId: SpatialDomainId.INTERIOR_INSTANCE };
  app._activeInteriorBuildingId = 'inn_mill_gorge';
  const intCtx = app._resolveCurrentMapDomainContext(hero);
  assert.equal(intCtx.domainKey, 'interior');
  assert.equal(intCtx.domainId, SPATIAL_DOMAIN_IDS.INTERIOR_INSTANCE);

  app._activeInteriorBuildingId = null;
  app.spatialWorld = { activeDomainId: SpatialDomainId.VESSEL_DECK };
  app._isV19SeafaringActive = () => true;
  app.maritimeDirector = { activeVessel: { id: 'caravel_01', nameZh: '晨鸥号' } };
  const seaCtx = app._resolveCurrentMapDomainContext(hero);
  assert.equal(seaCtx.domainKey, 'maritime');
  assert.equal(seaCtx.domainId, SPATIAL_DOMAIN_IDS.VESSEL_DECK);

  app._isV19SeafaringActive = () => false;
  app.spatialWorld = { activeDomainId: SpatialDomainId.OVERWORLD };
  hero.position = { x: 0, y: 240, z: 0 };
  const skyCtx = app._resolveCurrentMapDomainContext(hero);
  assert.equal(skyCtx.domainKey, 'floating_island');
  assert.equal(skyCtx.domainId, SPATIAL_DOMAIN_IDS.FLOATING_ISLAND);

  // 3. Lazy LRU PortraitProvider: O(1) cache hits + surgical invalidation on dye/headwear change
  const companionNpc = { id: 'npc_balto_chef', name: '巴尔托', raceId: 'dwarf', classId: 'fighter' };
  const heroP1 = app.getActorPortrait(hero, 'md');
  const npcP1 = app.getActorPortrait(companionNpc, 'md');
  assert.equal(heroP1.fromCache, false);
  assert.equal(npcP1.fromCache, false);

  const heroP1Hit = app.getActorPortrait(hero, 'md');
  const npcP1Hit = app.getActorPortrait(companionNpc, 'md');
  assert.equal(heroP1Hit.fromCache, true);
  assert.equal(npcP1Hit.fromCache, true);

  // Change hero dye & headwear -> surgical invalidation of ONLY hero (companion stays cached!)
  hero.primaryDyeId = 'dye_madder_crimson';
  hero.headgear = 'hat_scholar_beret';
  const removedHeroEntries = app.invalidateActorPortrait(hero);
  assert.ok(removedHeroEntries >= 1, 'Hero portrait entries must be surgically invalidated');

  const npcStillCached = app.getActorPortrait(companionNpc, 'md');
  assert.equal(npcStillCached.fromCache, true, 'Unrelated NPC portrait must remain cached after hero dye/headwear invalidation');

  const heroP2 = app.getActorPortrait(hero, 'md');
  assert.equal(heroP2.fromCache, false, 'Hero portrait must re-render lazily after invalidation');
  assert.notEqual(heroP2.appearanceDigest, heroP1.appearanceDigest, 'Updated dye/headwear must yield distinct portrait digest');
  assert.equal(app.portraitProvider.getStats().coldStartPreRenders, 0);

  await app.returnToTitle({ saveBeforeExit: false, renderInitialFrame: false });
  assert.equal(app.portraitProvider.getStats().size, 0, 'returnToTitle must clear session portrait cache');
  app.dispose();
});
