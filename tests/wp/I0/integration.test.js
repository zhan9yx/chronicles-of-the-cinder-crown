/**
 * @file tests/wp/I0/integration.test.js
 * Wave 0 Serial Integrator (I0 / G0 Baseline Integration Gate) Verification Suite.
 *
 * Verifies:
 *   1. src/main.js syntax (`node --check src/main.js`) & clean ESM module graph
 *   2. FrameProbe (WP-00-03) wiring into CinderCrownSteamApp._tick + global exposure
 *   3. Save Fidelity Hotfix (WP-00-04) wiring across _captureSavePayload,
 *      _manualSaveToSlot, _loadFromSlot, and _refreshSaveSlotsCache
 *   4. HeadlessPolicy & ShowcaseGate (WP-00-06) isolation in _tick, boot, preset
 *      entry points, fake peer injection, and debug globals
 *   5. package.json convenience scripts, vite.config.js keepNames: true,
 *      and Vite production build integrity (including zero ShowcaseManifest leak)
 *
 * Run with:
 *   node --test tests/wp/I0/integration.test.js
 *   node scripts/engineering/run-wp.mjs I0
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

import { CinderCrownSteamApp } from '../../../src/main.js';
import { createGlobalFrameProbe, GLOBAL_FRAME_PROBE_KEY } from '../../../src/diagnostics/index.js';
import { resolveHeadlessPolicy, shouldStopAtFrame } from '../../../src/dev/HeadlessPolicy.js';
import {
  isShowcaseEnabled,
  resolveShowcaseGate,
  assertProductionNoShowcase,
  SHOWCASE_FAKE_PEER_IDS,
  SHOWCASE_DEBUG_GLOBALS,
} from '../../../src/dev/showcase/ShowcaseGate.js';
import { SaveSlotManager } from '../../../src/platform/SteamPlatformAndSaves.js';
import { scanModules } from '../../../scripts/engineering/scan-modules.mjs';
import { checkContracts } from '../../../scripts/engineering/check-contracts.mjs';
import { loadManifest, validateOwnershipMatrix } from '../../../scripts/engineering/check-ownership.mjs';
import { validateAssetPacks } from '../../../scripts/engineering/validate-asset-packs.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');
const MAIN_JS_PATH = path.join(REPO_ROOT, 'src/main.js');
const PACKAGE_JSON_PATH = path.join(REPO_ROOT, 'package.json');
const VITE_CONFIG_PATH = path.join(REPO_ROOT, 'vite.config.js');
const MAIN_SOURCE = fs.readFileSync(MAIN_JS_PATH, 'utf8');

function createMockLocalStorage({ throwOnSet = null } = {}) {
  const store = new Map();
  return {
    _store: store,
    get length() {
      return store.size;
    },
    key(index) {
      return Array.from(store.keys())[index] ?? null;
    },
    getItem(k) {
      return store.has(k) ? store.get(k) : null;
    },
    setItem(k, v) {
      if (throwOnSet) throw throwOnSet;
      store.set(String(k), String(v));
    },
    removeItem(k) {
      store.delete(String(k));
    },
    clear() {
      store.clear();
    },
  };
}

function createTickHarness({ headlessPolicy, frameProbe } = {}) {
  let resetCalls = 0;
  let renderCalls = 0;
  const renderer = {
    info: {
      autoReset: false,
      render: { calls: 42, triangles: 12345 },
      memory: { geometries: 17, textures: 8 },
      programs: [{}, {}, {}],
      reset() {
        resetCalls += 1;
      },
    },
  };

  const harness = Object.create(CinderCrownSteamApp.prototype);
  Object.assign(harness, {
    _headlessPolicy: headlessPolicy || resolveHeadlessPolicy({ search: '', webdriver: true, userAgent: 'HeadlessChrome/120' }),
    _isHeadless: true,
    _headlessFramesRendered: 0,
    _headlessPaused: false,
    _rafId: null,
    _lastTime: 1000,
    elapsed: 0,
    inTitleFlythrough: true,
    flythroughAngle: 0,
    frameProbe: frameProbe || createGlobalFrameProbe({ target: null, capacity: 128 }),
    steam: { gamepad: { poll() {} }, achievements: { unlock() {} } },
    renderer3d: {
      isSoftwareRenderer: false,
      renderer,
      camera: {},
      cameraController: {
        target: { x: 0, y: 6, z: 0 },
        currentYaw: 0,
        focusOn() {},
      },
      render() {
        renderCalls += 1;
      },
    },
    worldEntities: [],
    _perfSchedulableEntities: [],
    setPieceGroup: null,
    activePaths: new Map(),
    forcedMotions: [],
    party: [],
    _getSelectedUnit() {
      return null;
    },
    worldDirector: {
      setLivePlayerContext() {},
      getStreamingStats() {
        return {
          loadedChunks: 9,
          loadedComplexes: 1,
          loadedKingdomSettlements: 0,
          loadedWonders: 0,
        };
      },
      chunkStreamer: { maxChunksPerFrame: 2 },
      update() {},
      setSeasonAndWeatherVisuals() {},
    },
    _refreshTerrainRaycastCache() {},
    _faunaEntityWrapSyncTimer: 0,
    _updateVisibleIsekaiMonstersPoseTick() {},
    _tickV19MasterSystems() {},
    weather3d: {
      calendar: { currentSeason: 'autumn', currentWeather: 'clear', snowAccumulation: 0, wetnessGloss: 0 },
      update() {},
    },
    _seasonHudSyncTimer: 0,
    audio: { setListenerPosition() {} },
    mechanisms: { updateAnimations() {} },
    perfOptimizer: { update() {} },
    minimap: { setVisible() {} },
  });

  return {
    harness,
    getResetCalls: () => resetCalls,
    getRenderCalls: () => renderCalls,
  };
}

function createSaveHarness(saveManager) {
  const banners = [];
  let hudSyncCount = 0;
  let creatorStartCalls = 0;
  let restoredWardrobe = null;
  let restoredMaritime = null;
  let restoredLeases = null;
  let syncedHeroAppearance = 0;

  const harness = Object.create(CinderCrownSteamApp.prototype);
  Object.assign(harness, {
    _isHeadless: true,
    seed: 'CINDER-7042-GORGE',
    dayCount: 4,
    difficultyMode: 'tactician',
    gold: 0,
    mithrilOre: 0,
    currentRegionIdx: 0,
    party: [
      {
        id: 'hero_0',
        name: '艾尔文·星烬',
        raceId: 'elf',
        subraceId: 'high_elf',
        raceName: '高等精灵',
        classId: 'wizard',
        subclassId: 'evocation',
        className: '法师',
        level: 5,
        xp: 6500,
        hp: 0,
        maxHp: 38,
        tempHp: 0,
        poise: 10,
        maxPoise: 20,
        abilities: { STR: 10, DEX: 14, CON: 12, INT: 17, WIS: 13, CHA: 11 },
        feats: [],
        knownActions: ['firebolt'],
        equippedAffixItems: null,
        spellSlots: { 1: 4 },
        maxSpellSlots: { 1: 4 },
        isGuildMercenary: false,
        mercenaryId: null,
        position: { x: 1.5, y: 0, z: 4.5 },
        v19AppearanceSpec: {
          faceShapeId: 'face_sculpted_noble',
          hairstyleId: 'hair_long_braid',
          hairColorId: 'hair_silver_ash',
          eyeStyleId: 'eye_amber_ember',
          facialMarkId: 'mark_scar_brow',
          skinToneId: 'skin_ivory_warm',
          bodyBuild: 'slender',
          heightScale: 1.04,
          originId: 'origin_border_hunter',
          allegianceFactionId: 'faction_cinder_crown',
          morphHash: 'MARKER_V19_APPEARANCE_I0',
        },
      },
    ],
    inventory: [],
    equipped: { mainHand: null, offHand: null, armor: null, cloak: null },
    affixItems: [],
    craftingMaterials: { iron_ingot: 2 },
    activeMealBuff: null,
    visitedLocationIds: new Set(['anchor_mill_gorge']),
    lootedChestIds: new Set(),
    defeatedEnemyIds: new Set(),
    cachedSaveSlots: [],
    hasSaveSlot: false,
    steam: { saves: saveManager },
    narrative: {
      worldFlags: { met_alicia: true, cursed_flag: false },
      deductionBoard: { cluesFound: [] },
      getNarrativeSnapshot: () => ({ deductionBoard: { exhibits: [] } }),
    },
    tradeSystem: {
      gold: 0,
      serialize: () => ({ gold: 0 }),
      deserialize() {},
      registerCustomItem() {},
    },
    guildSystem: {
      activePartyMercenaryIds: [],
      serializeState: () => ({ isRegistered: true, currentRank: 'C' }),
      deserializeState() {},
    },
    fishingCookingManager: {
      cooking: { activeMealBuff: null, ingredients: {} },
      serialize: () => ({ caught: 2 }),
      deserialize() {},
    },
    weather3d: {
      getState: () => ({ preset: 'golden_hour', season: 'autumn', weather: 'clear' }),
      setSeason() {},
      setWeather() {},
      setTimeOfDay() {},
    },
    loreAndBounties: {
      getSnapshot: () => ({}),
      restoreSnapshot() {},
    },
    mechanisms: {
      serializeState: () => ({}),
      deserializeState() {},
    },
    wardrobeSystem: {
      serializeWardrobeState: () => ({
        version: 'V19-R7-01',
        uidCounter: 2,
        ownedGarments: [
          {
            uid: 'fash_1_royal_cloak_i0',
            garmentId: 'garment_royal_cloak_i0',
            slot: 'cloak_backpiece',
            primaryDyeId: 'dye_cobalt_blue',
            accentDyeId: 'dye_burnished_gold',
          },
        ],
        equippedByActor: {
          hero_0: { cloak_backpiece: 'fash_1_royal_cloak_i0' },
        },
        dyeInventory: { dye_cobalt_blue: 0 },
        outfitLookbookPresets: [],
        completedMilestones: ['MARKER_V19_WARDROBE_I0'],
      }),
      deserializeWardrobeState(state) {
        restoredWardrobe = state;
      },
    },
    maritimeDirector: {
      serializeState: () => ({
        mode: 'sailing',
        ownedVesselIds: ['coastal_wooden_skiff', 'lateen_merchant_cutter'],
        activeVesselId: 'lateen_merchant_cutter',
        discoveredIslandIds: ['island_01_cliff_lighthouse_islet', 'island_03_sunken_golden_galleon_reef'],
        activeVoyageMarker: 'MARKER_V19_MARITIME_I0',
      }),
      deserializeState(state) {
        restoredMaritime = state;
      },
    },
    leasedPremisesManager: {
      serializeLeasedPremisesState: () => ({
        leases: [
          {
            premisesId: 'prem_harbor_atelier',
            rentPerWeekGp: 0,
            contract: { status: 'active', label: 'MARKER_V19_LEASES_I0' },
            placements: [{ propId: 'oak_counter_01', x: 1, y: 0, z: 2 }],
            staffState: [{ staffId: 'staff_mira', role: 'tailor' }],
          },
        ],
      }),
      restoreLeasedPremisesState(state) {
        restoredLeases = state;
      },
    },
    syncHeroV19AppearanceAndFashion3D() {
      syncedHeroAppearance += 1;
    },
    _applySeasonAndWeatherSideEffects() {},
    _rebuildWorldForSeed(seed) {
      this.seed = seed;
      this.gold = 260;
      this.mithrilOre = 3;
      this.inventory = ['starter_bread'];
      this.party = [
        {
          id: 'hero_0',
          name: '艾尔文·星烬',
          level: 1,
          xp: 0,
          hp: 38,
          maxHp: 38,
          knownActions: [],
          position: { x: 0, y: 0, z: 0 },
        },
      ];
      this.worldEntities = [{ id: 'hero_0', kind: 'party', mesh: { position: { set() {} } } }];
    },
    _startCampaignFromCreator() {
      creatorStartCalls += 1;
    },
    setDifficultyMode(m) {
      this.difficultyMode = m;
    },
    _syncPartyV10Buffs() {},
    _syncFaunaWorldEntities() {},
    _refreshTerrainRaycastCache() {},
    _rebuildInteractableCache() {},
    worldDirector: {
      primeLocationImmediate() {},
      getAllWorldLocations: () => [{ nameZh: '碎石水车峡谷驿' }],
    },
    renderer3d: { focusOn() {} },
    minimap: { setVisible() {} },
    audio: {
      unlock() {},
      playUiClick() {},
      setMusicMood() {},
    },
    hud: {
      state: { creatorForm: {} },
      showRegionBanner(title, subtitle) {
        banners.push({ title, subtitle });
      },
      hideTitleScreen() {},
    },
    _syncHud() {
      hudSyncCount += 1;
    },
  });

  return {
    harness,
    banners,
    getHudSyncCount: () => hudSyncCount,
    getCreatorStartCalls: () => creatorStartCalls,
    getRestoredWardrobe: () => restoredWardrobe,
    getRestoredMaritime: () => restoredMaritime,
    getRestoredLeases: () => restoredLeases,
    getSyncedHeroAppearance: () => syncedHeroAppearance,
  };
}

/* ============================================================================
 * 1. Syntax & Static Module Graph Integrity
 * ========================================================================== */

test('src/main.js passes `node --check` and module scanner has 0 unresolved/circular imports and 0 ShowcaseManifest leak', () => {
  const syntaxCheck = spawnSync(process.execPath, ['--check', MAIN_JS_PATH], {
    cwd: REPO_ROOT,
    encoding: 'utf8',
  });
  assert.equal(syntaxCheck.status, 0, `node --check src/main.js failed: ${syntaxCheck.stderr}`);

  const scan = scanModules({ root: REPO_ROOT });
  assert.equal(scan.summary.unresolvedImportCount, 0, JSON.stringify(scan.unresolvedImports));
  assert.equal(scan.summary.circularStaticSccCount, 0, JSON.stringify(scan.circularDependencies.static));

  const mainImports = scan.modules['src/main.js'].staticImports;
  assert.ok(mainImports.includes('src/diagnostics/index.js'), 'src/main.js must statically import src/diagnostics/index.js');
  assert.ok(mainImports.includes('src/save/LegacySaveAdapter.js'), 'src/main.js must statically import src/save/LegacySaveAdapter.js');
  assert.ok(mainImports.includes('src/dev/HeadlessPolicy.js'), 'src/main.js must statically import src/dev/HeadlessPolicy.js');
  assert.ok(mainImports.includes('src/dev/showcase/ShowcaseGate.js'), 'src/main.js must statically import src/dev/showcase/ShowcaseGate.js');

  // Production isolation: ShowcaseManifest.js and dev/showcase/index.js must NOT be reachable from src/main.js
  assert.equal(
    scan.modules['src/dev/showcase/ShowcaseManifest.js'].importedBy.includes('src/main.js'),
    false,
    'src/main.js must NEVER statically import ShowcaseManifest.js'
  );
  assert.equal(
    mainImports.includes('src/dev/showcase/index.js'),
    false,
    'src/main.js must NEVER statically import src/dev/showcase/index.js'
  );
  assert.equal(
    scan.unreachableStatic.includes('src/dev/showcase/ShowcaseManifest.js'),
    true,
    'ShowcaseManifest.js must remain isolated from the production static import graph'
  );
});

/* ============================================================================
 * 2. FrameProbe (WP-00-03) Wiring in src/main.js
 * ========================================================================== */

test('FrameProbe is wired into CinderCrownSteamApp constructor & _tick without calling renderer.info.reset()', () => {
  assert.match(MAIN_SOURCE, /import\s*\{\s*createGlobalFrameProbe\s*\}\s*from\s*'\.\/diagnostics\/index\.js'/);
  assert.match(MAIN_SOURCE, /this\.frameProbe\s*=\s*createGlobalFrameProbe\(/);
  assert.match(MAIN_SOURCE, /probe\?\.begin\(nowMs\)/);
  assert.match(MAIN_SOURCE, /probe\.end\('world',\s*tWorld\)/);
  assert.match(MAIN_SOURCE, /probe\.end\('simulation',\s*tSim\)/);
  assert.match(MAIN_SOURCE, /probe\.end\('animation',\s*tAnim\)/);
  assert.match(MAIN_SOURCE, /probe\.end\('ui',\s*tUi\)/);
  assert.match(MAIN_SOURCE, /this\.frameProbe\.end\('raycast',\s*tRay\)/);
  assert.match(MAIN_SOURCE, /probe\.end\('renderSubmit',\s*tRender\)/);
  assert.match(MAIN_SOURCE, /probe\.finish\(glRenderer,\s*dt\s*\*\s*1000\)/);

  const mockWindow = {};
  const probe = createGlobalFrameProbe({ target: mockWindow, replace: true, capacity: 128 });
  assert.strictEqual(mockWindow[GLOBAL_FRAME_PROBE_KEY], probe);

  const prevRaf = globalThis.requestAnimationFrame;
  let rafScheduled = 0;
  globalThis.requestAnimationFrame = () => {
    rafScheduled += 1;
    return rafScheduled;
  };

  try {
    const { harness, getResetCalls, getRenderCalls } = createTickHarness({ frameProbe: probe });
    // Run 10 ticks (exceeding the legacy hardcoded 3-frame headless cap)
    let ts = 1000;
    for (let i = 0; i < 10; i += 1) {
      ts += 16.67;
      harness._tick(ts);
    }

    assert.equal(getRenderCalls(), 10);
    assert.equal(getResetCalls(), 0, 'FrameProbe must NEVER call renderer.info.reset()');
    assert.equal(harness._headlessPaused, false, 'Default headless policy must not halt at frame 3');
    assert.equal(rafScheduled, 10);

    const snap = probe.snapshot();
    // Frame 0 is the anchor, so 10 ticks produce 9 inter-frame samples
    assert.equal(snap.percentiles.count, 9);
    assert.equal(snap.calls, 42);
    assert.equal(snap.triangles, 12345);
    assert.equal(snap.gpuTimeMs, null, 'Node/unavailable GPU timer must remain honest null');
    assert.equal(snap.spanCallsAvg.world, 1);
    assert.equal(snap.spanCallsAvg.simulation, 1);
    assert.equal(snap.spanCallsAvg.animation, 1);
    assert.equal(snap.spanCallsAvg.ui, 1);
    assert.equal(snap.spanCallsAvg.renderSubmit, 1);
  } finally {
    globalThis.requestAnimationFrame = prevRaf;
  }
});

/* ============================================================================
 * 3. HeadlessPolicy & ShowcaseGate (WP-00-06) Isolation in src/main.js
 * ========================================================================== */

test('HeadlessPolicy removes hardcoded 3-frame stop by default and stops only when ?headlessMaxFrames=N is explicit', () => {
  assert.equal(
    MAIN_SOURCE.includes('this._headlessFramesRendered >= 3'),
    false,
    'Hardcoded 3-frame headless stop must be removed from src/main.js'
  );
  assert.match(MAIN_SOURCE, /shouldStopAtFrame\(this\._headlessFramesRendered,\s*this\._headlessPolicy\)/);

  const prevRaf = globalThis.requestAnimationFrame;
  let rafCount = 0;
  globalThis.requestAnimationFrame = () => {
    rafCount += 1;
    return rafCount;
  };

  try {
    // 1. Default headless policy never stops even across 4000 frames
    const defaultPolicy = resolveHeadlessPolicy({
      search: '',
      webdriver: true,
      userAgent: 'Mozilla/5.0 HeadlessChrome/124.0',
    });
    assert.equal(defaultPolicy.isHeadless, true);
    assert.equal(defaultPolicy.maxFrames, Infinity);
    for (let f = 1; f <= 4000; f += 1) {
      assert.equal(shouldStopAtFrame(f, defaultPolicy), false);
    }

    // 2. Explicit ?headlessMaxFrames=3 stops cleanly at frame 3
    const cappedPolicy = resolveHeadlessPolicy({
      search: '?headlessMaxFrames=3',
      webdriver: true,
      userAgent: 'Mozilla/5.0 HeadlessChrome/124.0',
    });
    assert.equal(cappedPolicy.hasExplicitFrameCap, true);
    assert.equal(cappedPolicy.maxFrames, 3);

    const { harness } = createTickHarness({ headlessPolicy: cappedPolicy });
    harness._tick(1016);
    assert.equal(harness._headlessPaused, false);
    assert.equal(rafCount, 1);
    harness._tick(1032);
    assert.equal(harness._headlessPaused, false);
    assert.equal(rafCount, 2);
    harness._tick(1048);
    assert.equal(harness._headlessPaused, true);
    assert.equal(rafCount, 2, 'Frame 3 must pause and stop scheduling further RAF callbacks');
  } finally {
    globalThis.requestAnimationFrame = prevRaf;
  }
});

test('ShowcaseGate blocks showcase presets, fake co-op peers, layout overrides, and debug globals in production/normal mode', () => {
  assert.match(MAIN_SOURCE, /import\s*\{[\s\S]*isShowcaseEnabled[\s\S]*\}\s*from\s*'\.\/dev\/showcase\/ShowcaseGate\.js'/);

  const prodGate = resolveShowcaseGate({ search: '?devShowcase=1&v19preset=16', isDev: false });
  assert.equal(prodGate.enabled, false);
  assert.equal(isShowcaseEnabled({ search: '?devShowcase=1&v19preset=16', isDev: false }), false);

  const normalDevGate = resolveShowcaseGate({ search: '?v19preset=16', isDev: true });
  assert.equal(normalDevGate.enabled, false);

  const ingestedPeers = [];
  const harness = Object.create(CinderCrownSteamApp.prototype);
  harness._showcaseGate = prodGate;
  harness._showcaseEnabled = prodGate.enabled;
  harness.remotePeerReplicator = {
    remoteAvatars: new Map(),
    ingestAuthoritativePose(pose) {
      ingestedPeers.push(pose.peerId);
    },
  };
  harness.worldEntities = [];

  const v19Res = harness.applyV19ShowcasePreset(16);
  assert.deepEqual(v19Res, { ok: false, blocked: true, reason: 'SHOWCASE_DISABLED' });
  assert.equal(ingestedPeers.length, 0, 'No showcase fake peer may be injected when showcase is disabled');
  for (const fakePeerId of SHOWCASE_FAKE_PEER_IDS) {
    assert.equal(harness.remotePeerReplicator.remoteAvatars.has(fakePeerId), false);
  }

  const v18Res = harness.stageV18ShowcaseScene('v18_01_f2_mushroom_watermill_village');
  assert.deepEqual(v18Res, { ok: false, blocked: true, reason: 'SHOWCASE_DISABLED' });

  // Should be a no-op without throwing
  harness._applyV19ShowcasePanelDockingLayout('v19_04_character_creation_3d_turntable_wizard');

  const prevWindow = globalThis.window;
  const fakeWindow = {};
  globalThis.window = fakeWindow;
  try {
    const debugApi = harness._installCinderCrownDebugTourApi();
    assert.equal(debugApi, null);
    for (const gKey of SHOWCASE_DEBUG_GLOBALS) {
      assert.equal(gKey in fakeWindow, false, `Debug global ${gKey} must not be exposed when showcase is disabled`);
    }

    const report = assertProductionNoShowcase({
      showcaseEnabled: harness._showcaseGate.enabled,
      _v19ShowcaseCameraLocked: Boolean(harness._v19ShowcaseCameraLocked),
      _v19ShowcaseTacticalManual: Boolean(harness._v19ShowcaseTacticalManual),
      _v19ShowcaseStagingGroup: harness._v19ShowcaseStagingGroup || null,
      _v18ShowcaseStagingGroup: harness._v18ShowcaseStagingGroup || null,
      remotePeerReplicator: harness.remotePeerReplicator,
      worldEntities: harness.worldEntities,
      window: fakeWindow,
    });
    assert.equal(report.clean, true);
  } finally {
    if (prevWindow === undefined) delete globalThis.window;
    else globalThis.window = prevWindow;
  }
});

/* ============================================================================
 * 4. Save Fidelity Hotfix (WP-00-04) Wiring in src/main.js
 * ========================================================================== */

test('Save adapter round-trip preserves 4/4 V19 markers, empty inventory [], gold: 0, hp: 0, and surfaces write/load failures', async () => {
  const prevStorage = globalThis.localStorage;
  const mockStorage = createMockLocalStorage();
  globalThis.localStorage = mockStorage;

  try {
    const saves = new SaveSlotManager({ storagePrefix: 'i0_test_save_' });
    const ctx = createSaveHarness(saves);
    const { harness, banners } = ctx;

    // 1. Successful manual save emits all 4 V19 markers + canonical platform keys
    const captured = harness._captureSavePayload();
    assert.equal(captured.gold, 0);
    assert.equal(captured.mithrilOre, 0);
    assert.deepEqual(captured.inventory, []);
    assert.equal(captured.party[0].hp, 0);
    assert.equal(captured.party[0].tempHp, 0);
    assert.ok(captured.characterFaceMorphAndOrigin, 'Canonical appearance key must be emitted');
    assert.ok(captured.wardrobeFashionAndDyes, 'Canonical wardrobe key must be emitted');
    assert.ok(captured.maritimeSeafaringState, 'Canonical maritime key must be emitted');
    assert.ok(captured.leasedPremisesAndStaff, 'Canonical leases key must be emitted');

    const saveRes = await harness._manualSaveToSlot('slot_1', false);
    assert.equal(saveRes.ok, true);
    assert.equal(banners.at(-1)?.title, '卷宗铭刻完毕');

    // 2. Load back into dirty runtime state — verify 4/4 V19 markers & falsy edge values survive
    await harness._loadFromSlot('slot_1');
    assert.equal(harness.gold, 0, 'gold: 0 must be preserved on load');
    assert.equal(harness.mithrilOre, 0, 'mithrilOre: 0 must be preserved on load');
    assert.deepEqual(harness.inventory, [], 'Empty inventory [] must overwrite non-empty default inventory');
    assert.equal(harness.party[0].hp, 0, 'Dead/downed hp: 0 must NOT be clamped up to 1');
    assert.equal(harness.party[0].v19AppearanceSpec?.faceShapeId, 'face_sculpted_noble');
    assert.equal(harness.party[0].v19AppearanceSpec?.morphHash, 'MARKER_V19_APPEARANCE_I0');
    assert.ok(ctx.getRestoredWardrobe(), 'Wardrobe state must be restored');
    assert.equal(ctx.getRestoredWardrobe().ownedGarments.length, 1);
    assert.equal(ctx.getRestoredWardrobe().ownedGarments[0].garmentId, 'garment_royal_cloak_i0');
    assert.equal(ctx.getRestoredWardrobe().dyeInventory.dye_cobalt_blue, 0);
    assert.ok(ctx.getRestoredWardrobe().completedMilestones.includes('MARKER_V19_WARDROBE_I0'));
    assert.ok(ctx.getRestoredMaritime(), 'Maritime state must be restored');
    assert.equal(ctx.getRestoredMaritime().activeVesselId, 'lateen_merchant_cutter');
    assert.ok(ctx.getRestoredMaritime().discoveredIslandIds.includes('island_03_sunken_golden_galleon_reef'));
    assert.ok(ctx.getRestoredLeases(), 'Leased premises state must be restored');
    assert.equal(ctx.getRestoredLeases().leases.length, 1);
    assert.equal(ctx.getRestoredLeases().leases[0].premisesId, 'prem_harbor_atelier');
    assert.equal(ctx.getRestoredLeases().leases[0].rentPerWeekGp, 0);
    assert.equal(ctx.getSyncedHeroAppearance(), 1);

    // 3. QuotaExceededError surfaces ok: false and failure banner (no silent false-positive success!)
    const quotaErr = new Error('QuotaExceededError');
    quotaErr.name = 'QuotaExceededError';
    globalThis.localStorage = createMockLocalStorage({ throwOnSet: quotaErr });
    const failedSaveRes = await harness._manualSaveToSlot('slot_2', false);
    assert.equal(failedSaveRes.ok, false);
    assert.equal(failedSaveRes.errorCode, 'STORAGE_QUOTA_EXCEEDED');
    assert.equal(banners.at(-1)?.title, '卷宗铭刻失败');

    // 4. Future schemaVersion (99) in slot_3 is rejected cleanly without starting a fresh campaign
    globalThis.localStorage = mockStorage;
    mockStorage.setItem(
      'i0_test_save_slot_3',
      JSON.stringify({ schemaVersion: 99, version: 99, seed: 'FUTURE-99', payload: {} })
    );
    const futureLoadRes = await harness._loadFromSlot('slot_3');
    assert.equal(futureLoadRes.ok, false);
    assert.equal(futureLoadRes.errorCode, 'FUTURE_SCHEMA_VERSION');
    assert.equal(ctx.getCreatorStartCalls(), 0, 'Future-schema save must NOT silently start a fresh campaign');
    assert.equal(banners.at(-1)?.title, '卷宗读取受阻');

    // 5. _refreshSaveSlotsCache excludes corrupted slots from hasSaveSlot
    const corruptOnlyStorage = createMockLocalStorage();
    corruptOnlyStorage.setItem('i0_corrupt_slot_1', '{truncated json...');
    globalThis.localStorage = corruptOnlyStorage;
    const corruptSaves = new SaveSlotManager({ storagePrefix: 'i0_corrupt_' });
    harness.steam = { saves: corruptSaves };
    harness.hasSaveSlot = true;
    harness._refreshSaveSlotsCache();
    await new Promise((r) => setTimeout(r, 10));
    assert.equal(harness.hasSaveSlot, false, 'Corrupted-only slots must not set hasSaveSlot = true');

    // 6. Missing slot (SLOT_NOT_FOUND) still cleanly starts campaign from creator
    const missingLoadRes = await harness._loadFromSlot('slot_2');
    assert.equal(missingLoadRes.ok, false);
    assert.equal(missingLoadRes.errorCode, 'SLOT_NOT_FOUND');
    assert.equal(ctx.getCreatorStartCalls(), 1);
  } finally {
    if (prevStorage === undefined) delete globalThis.localStorage;
    else globalThis.localStorage = prevStorage;
  }
});

/* ============================================================================
 * 5. Package Scripts, Engineering Gates & Vite Build Integrity (G0 Gate)
 * ========================================================================== */

test('package.json defines required Wave 0 engineering scripts without altering existing scripts/deps', () => {
  const pkg = JSON.parse(fs.readFileSync(PACKAGE_JSON_PATH, 'utf8'));
  const requiredScripts = [
    'dev',
    'build',
    'preview',
    'eng:scan',
    'eng:contracts',
    'eng:ownership',
    'eng:packs',
    'eng:wave0',
    'perf:bench-world',
  ];
  for (const name of requiredScripts) {
    assert.equal(typeof pkg.scripts?.[name], 'string', `Missing npm script: ${name}`);
    assert.ok(pkg.scripts[name].length > 0);
  }
  assert.match(pkg.scripts.build, /\bvite(?:\.js)?\s+build\b/);
  assert.ok(pkg.dependencies?.three, 'three dependency must remain intact');
  assert.ok(pkg.devDependencies?.vite, 'vite devDependency must remain intact');

  const viteCfg = fs.readFileSync(VITE_CONFIG_PATH, 'utf8');
  assert.match(viteCfg, /keepNames:\s*true/, 'vite.config.js must preserve esbuild.keepNames: true');
});

test('G0 engineering gates (contracts, ownership matrix, asset packs) and Vite production bundle pass cleanly', async () => {
  const contractsReport = checkContracts({ root: REPO_ROOT });
  assert.equal(contractsReport.ok, true, JSON.stringify(contractsReport.errors));

  const manifest = loadManifest(path.join(REPO_ROOT, 'engineering/ownership/manifest.json'));
  const ownershipReport = validateOwnershipMatrix(manifest, { root: REPO_ROOT });
  assert.equal(ownershipReport.ok, true, JSON.stringify(ownershipReport.errors));

  const packsReport = await validateAssetPacks({ root: REPO_ROOT });
  assert.equal(packsReport.ok, true, JSON.stringify(packsReport.errors));

  // Verify dist/ production bundle exists and does not bundle dev-only ShowcaseManifest
  const distAssetsDir = path.join(REPO_ROOT, 'dist/assets');
  assert.equal(fs.existsSync(distAssetsDir), true, 'dist/assets must exist after Vite production build');
  const jsBundles = fs.readdirSync(distAssetsDir).filter((f) => f.endsWith('.js'));
  assert.ok(jsBundles.length >= 1, 'Expected at least one production JS bundle in dist/assets');
  for (const file of jsBundles) {
    const content = fs.readFileSync(path.join(distAssetsDir, file), 'utf8');
    assert.equal(
      content.includes('SHOWCASE_MANIFEST_VERSION'),
      false,
      `Production bundle ${file} must not include dev-only ShowcaseManifest.js`
    );
  }
});
