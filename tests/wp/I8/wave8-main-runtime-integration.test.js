/**
 * @file tests/wp/I8/wave8-main-runtime-integration.test.js
 * Wave 8 Serial Integration (I8) Verification Suite:
 * - Zero syntax errors, zero static circular imports, zero unresolved imports, zero hygiene violations on src/main.js
 * - Cleaned title epigraph via i18n (zero Mill Gorge funnel copy, zero external IP references) + live rosterSummary
 * - Complete Wave 8 runtime service spine (_initWave8Services + getWave8RuntimeSummary)
 * - Multi-character passport & dual-world registration (free_random + official_standard standard_01)
 * - Non-clobbering buildCanonicalSaveEnvelope additive Wave 8 refs passing validateSaveEnvelope (V1-V20 safe)
 * - MultiplayerRuntime Wave 8 service injection (RegionDeltaStore, RewardGrantService, WorldDescriptor, Passport)
 * - Live HUD 见闻 modal viewData & callbacks with strict ZERO numeric hiddenFortune leakage
 * - PackWorldHydrator homeland/hub context resolution without duplicated tick calls
 */

import { scanSourceForCopyAndIp } from '../../../scripts/engineering/check-copy-and-ip.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

import { CinderCrownSteamApp } from '../../../src/main.js';
import {
  validateSaveEnvelope,
  validateTextHygiene
} from '../../../src/contracts/validators.js';
import {
  createEncounterId,
  createInstanceId,
  createPeerId,
  createPlotId,
  isValidIdentityId
} from '../../../src/core/IdentityIds.js';
import {
  FORTUNE_OMEN_BANDS,
  getPublicFortuneView
} from '../../../src/core/HiddenLuckService.js';
import { buildProvenanceStamp } from '../../../src/core/RewardCatalog.js';
import {
  OFFICIAL_STANDARD_PRESETS,
  WORLD_MODES
} from '../../../src/save/ProfileRosterStore.js';
import { createPlotInstance } from '../../../src/domain/territory/index.js';
import { renderStandardTitleMenuHtml } from '../../../src/ui/hud/TitleMenuView.js';
import {
  assertZeroHiddenFortuneLeakage,
  renderWave8RosterCodexEstateModalHtml
} from '../../../src/ui/panels/index.js';

const REPO_ROOT = process.cwd();
const MAIN_PATH = path.join(REPO_ROOT, 'src/main.js');
const MAIN_SRC = fs.readFileSync(MAIN_PATH, 'utf8');

const FORBIDDEN_FORTUNE_KEYS = [
  'hiddenFortune',
  'baseLuck',
  'effectiveLuck',
  'karmaStreak',
  'karmaEcho',
  'blessingShift',
  'fateTurbulence',
  'misfortuneDebt',
  'pityCounters',
  'explorationAttunement',
  'craftSerendipity',
  'ecologicalHarmony',
  'socialResonance'
];

function createBoundAppContext(initial = {}) {
  const ctx = Object.create(CinderCrownSteamApp.prototype);
  Object.assign(ctx, {
    seed: 'CINDER-7042-GORGE',
    difficultyMode: 'balanced',
    hasSaveSlot: false,
    gold: 240,
    dayCount: 1,
    currentRegionIdx: 0,
    currentRegionId: 'hub_grand_freeport',
    party: [
      {
        id: 'hero_0',
        name: '林恩',
        raceId: 'human',
        subraceId: null,
        classId: 'fighter',
        subclassId: null,
        originId: 'origin_border_hunter',
        allegianceFactionId: null,
        level: 2,
        xp: 300,
        hp: 24,
        maxHp: 24,
        abilities: { STR: 16, DEX: 14, CON: 14, INT: 10, WIS: 12, CHA: 10 },
        bodyProfile: {
          raceId: 'human',
          stature: 1.74,
          shoulderWidth: 0.44,
          chestDepth: 0.24,
          waistWidth: 0.31,
          hipWidth: 0.35,
          armLength: 0.64,
          legLength: 0.86,
          headScale: 1.0,
          footPlaneY: 0
        },
        appearanceMorph: {
          raceId: 'human',
          faceShapeId: 'face_01_classic_oval',
          hairstyleId: 'hair_01_classic_part',
          hairColorId: 'hair_col_01_ebony',
          eyeStyleId: 'eye_01_amber',
          facialMarkId: 'mark_00_none',
          skinToneId: 'skin_03_warm_ivory',
          bodyBuildId: 'balanced',
          heightScale: 1.0,
          morphHash: 'a1b2c3d4e5f60718'
        },
        position: { x: 45, y: 2.5, z: 620 },
        spawnWorldPos: { x: 45, y: 2.5, z: 620 },
        goldGp: 240,
        inventory: [{ id: 'item_iron_sword', quantity: 1 }],
        equipped: { mainHand: 'item_iron_sword' }
      }
    ],
    authoritativeCharacterRecord: {
      id: 'hero_0',
      name: '林恩',
      raceId: 'human',
      subraceId: null,
      classId: 'fighter',
      subclassId: null,
      originId: 'origin_border_hunter',
      allegianceFactionId: null,
      level: 2,
      xp: 300,
      hp: 24,
      maxHp: 24,
      abilities: { STR: 16, DEX: 14, CON: 14, INT: 10, WIS: 12, CHA: 10 },
      bodyProfile: {
        raceId: 'human',
        stature: 1.74,
        shoulderWidth: 0.44,
        chestDepth: 0.24,
        waistWidth: 0.31,
        hipWidth: 0.35,
        armLength: 0.64,
        legLength: 0.86,
        headScale: 1.0,
        footPlaneY: 0
      },
      appearanceMorph: {
        raceId: 'human',
        faceShapeId: 'face_01_classic_oval',
        hairstyleId: 'hair_01_classic_part',
        hairColorId: 'hair_col_01_ebony',
        eyeStyleId: 'eye_01_amber',
        facialMarkId: 'mark_00_none',
        skinToneId: 'skin_03_warm_ivory',
        bodyBuildId: 'balanced',
        heightScale: 1.0,
        morphHash: 'a1b2c3d4e5f60718'
      },
      spawnWorldPos: { x: 45, y: 2.5, z: 620 },
      goldGp: 240,
      inventory: [{ id: 'item_iron_sword', quantity: 1 }],
      equipped: { mainHand: 'item_iron_sword' }
    },
    getAuthoritativeGoldGp: () => 240,
    serializeWave5ExtensionSlices: () => ({}),
    applyAuthoritativeCoopNetworkState: () => {},
    ...initial
  });
  return ctx;
}

function assertObjectTreeHasNoForbiddenKeys(rootObj, label = 'payload') {
  const seen = new WeakSet();
  const stack = [{ value: rootObj, path: label }];
  while (stack.length > 0) {
    const { value, path: curPath } = stack.pop();
    if (!value || typeof value !== 'object') continue;
    if (seen.has(value)) continue;
    seen.add(value);
    if (Array.isArray(value)) {
      for (let i = 0; i < value.length; i += 1) {
        stack.push({ value: value[i], path: `${curPath}[${i}]` });
      }
      continue;
    }
    for (const [k, v] of Object.entries(value)) {
      assert.equal(
        FORBIDDEN_FORTUNE_KEYS.includes(k),
        false,
        `Forbidden private fortune key "${k}" leaked at ${curPath}.${k}`
      );
      if (v && typeof v === 'object') {
        stack.push({ value: v, path: `${curPath}.${k}` });
      }
    }
  }
}

test('I8-1: src/main.js passes syntax check, 0-cycle DAG scan, cleaned epigraph, zero external IP, and Wave 8 wiring', () => {
  execFileSync(process.execPath, ['--check', MAIN_PATH], { stdio: 'pipe' });

  const scanOut = execFileSync(
    process.execPath,
    [path.join(REPO_ROOT, 'scripts/engineering/scan-modules.mjs'), '--no-write', '--json'],
    { encoding: 'utf8', maxBuffer: 16 * 1024 * 1024 }
  );
  const scan = JSON.parse(scanOut);
  assert.equal(
    scan.summary.circularStaticSccCount,
    0,
    `Expected 0 static circular imports, got ${JSON.stringify(scan.circularDependencies)}`
  );
  assert.equal(scan.summary.unresolvedImportCount, 0, 'Expected 0 unresolved static imports');

  // Cleaned epigraph & zero external IP copy
  assert.ok(
    MAIN_SRC.includes("t('title.epigraph_open_world', {}, '四城一港定其经纬，万境异途任君行旅。')"),
    'Expected i18n title.epigraph_open_world in _buildTitleConfig'
  );
  assert.equal(
    MAIN_SRC.includes('冬至夜裂冠坠渊后，你仅揣着一纸寻常的灰铁行商催货契踏入碎石水车峡谷'),
    false,
    'Legacy hardcoded Mill Gorge epigraph must be removed from src/main.js'
  );
  assert.deepEqual(
    scanSourceForCopyAndIp(MAIN_SRC,'src/main.js').filter(issue=>issue.severity==='error'), [],
    'Player copy must pass the shared IP and terminology rules'
  );
  assert.ok(MAIN_SRC.includes("'百层深井迷宫'"), 'Expected 百层深井迷宫 replacement');
  assert.ok(MAIN_SRC.includes('rosterSummary: this._getTitleRosterSummary()'), 'Expected rosterSummary in _buildTitleConfig');

  // Required Wave 8 runtime imports & methods
  for (const token of [
    'ProfileRosterStore',
    'HubTopologyRegistry',
    'RegionDeltaStore',
    'WorldRarityBudgetManager',
    'RareEncounterEngine',
    'ClaimBoxService',
    'RewardGrantService',
    'PlotLayoutService',
    'PortableBlueprintService',
    'EstateVisitCoordinator',
    'LivingPopulationRegistry',
    'getPublicFortuneView',
    '_initWave8Services(',
    'getWave8RuntimeSummary(',
    '_buildWave8ModalViewData(',
    '_buildWave8ModalCallbacks(',
    'toggleWave8RosterAndCodexModal('
  ]) {
    assert.ok(MAIN_SRC.includes(token), `Expected "${token}" in src/main.js`);
  }

  // PackWorldHydrator must NOT be double-ticked in src/main.js (UnifiedOpenWorldDirector ticks it)
  assert.equal(
    MAIN_SRC.includes('packWorldHydrator.tick('),
    false,
    'src/main.js must not duplicate packWorldHydrator.tick() already run by UnifiedOpenWorldDirector'
  );
});

test('I8-2: _initWave8Services initializes full service spine and getWave8RuntimeSummary stays non-sensitive', () => {
  const ctx = createBoundAppContext({ seed: 'CINDER-I8-FREE-99' });
  const spine = ctx._initWave8Services({ localStorage: null, seed: 'CINDER-I8-FREE-99' });

  assert.ok(spine.profileRosterStore, 'profileRosterStore initialized');
  assert.ok(spine.hubTopology, 'hubTopology initialized');
  assert.ok(spine.regionDeltaStore, 'regionDeltaStore initialized');
  assert.ok(spine.rarityTuningProfile, 'rarityTuningProfile initialized');
  assert.ok(spine.worldRarityBudgetManager, 'worldRarityBudgetManager initialized');
  assert.ok(spine.rareEncounterEngine, 'rareEncounterEngine initialized');
  assert.ok(spine.claimBoxService, 'claimBoxService initialized');
  assert.ok(spine.rewardGrantService, 'rewardGrantService initialized');
  assert.ok(spine.plotLayoutService, 'plotLayoutService initialized');
  assert.ok(spine.portableBlueprintService, 'portableBlueprintService initialized');
  assert.ok(spine.estateVisitCoordinator, 'estateVisitCoordinator initialized');
  assert.ok(spine.livingPopulationRegistry, 'livingPopulationRegistry initialized');

  assert.equal(ctx.hubTopology.listHubs().length, 5, 'Expected 5 canonical L0 hubs (四城一港)');
  assert.ok(ctx.hubTopology.deepwellId.startsWith('deepwell_'), 'Expected deterministic deepwellId');
  assert.equal(isValidIdentityId(ctx.activeWorldId, 'world'), true, 'Expected valid world_* ID');

  const summaryBefore = ctx.getWave8RuntimeSummary();
  assert.equal(summaryBefore.hubCount, 5);
  assert.equal(summaryBefore.worldMode, WORLD_MODES.FREE_RANDOM);
  assert.equal(summaryBefore.regionDeltaVersion, 0);
  assert.equal(summaryBefore.pendingClaimCount, 0);
  assert.equal(summaryBefore.codexDiscoveryCount, 0);
  assert.ok(
    FORTUNE_OMEN_BANDS.includes(summaryBefore.publicFortuneView.omenBand),
    'publicFortuneView must use canonical qualitative omenBand'
  );
  assertObjectTreeHasNoForbiddenKeys(summaryBefore, 'wave8RuntimeSummary');
  assert.equal(validateTextHygiene(summaryBefore, 'wave8RuntimeSummary').ok, true);

  // Advance region delta log and verify regionDeltaVersion tracks live store
  ctx.regionDeltaStore.appendOperation('hub_grand_freeport', {
    kind: 'world.flag.set',
    entityId: 'flag_i8_harbor_bell',
    gameSeconds: 120,
    payload: { flagKey: 'harbor_bell_rung', value: true }
  });
  const summaryAfter = ctx.getWave8RuntimeSummary();
  assert.equal(summaryAfter.regionDeltaVersion, 1, 'regionDeltaVersion should increment after operation');
});

test('I8-3: Multi-character passport & dual-world (free_random + official_standard standard_01) registration & title rosterSummary', async () => {
  const ctx = createBoundAppContext({ seed: 'CINDER-FREE-A1' });
  ctx._initWave8Services({ localStorage: null, seed: 'CINDER-FREE-A1' });

  const regFree = await ctx._registerActiveCampaignInWave8Roster({
    heroName: '林恩',
    raceId: 'human',
    classId: 'fighter',
    originId: 'origin_border_hunter',
    worldMode: WORLD_MODES.FREE_RANDOM,
    seed: 'CINDER-FREE-A1'
  });
  assert.equal(regFree.ok, true, `free_random registration failed: ${JSON.stringify(regFree)}`);
  assert.equal(ctx.activeWorldMode, WORLD_MODES.FREE_RANDOM);
  assert.equal(isValidIdentityId(ctx.activePassportId, 'passport'), true);
  assert.equal(isValidIdentityId(ctx.activeWorldId, 'world'), true);
  const firstPassportId = ctx.activePassportId;

  // Register a second character in official_standard (standard_01)
  ctx.party[0].name = '塞琳娜';
  ctx.party[0].raceId = 'elf';
  ctx.party[0].classId = 'wizard';
  const regStd = await ctx._registerActiveCampaignInWave8Roster({
    heroName: '塞琳娜',
    raceId: 'elf',
    classId: 'wizard',
    originId: 'origin_royal_envoy',
    worldMode: WORLD_MODES.OFFICIAL_STANDARD,
    presetId: 'standard_01'
  });
  assert.equal(regStd.ok, true, `official_standard registration failed: ${JSON.stringify(regStd)}`);
  assert.equal(ctx.activeWorldMode, WORLD_MODES.OFFICIAL_STANDARD);
  assert.equal(ctx.activeWorldPresetId, 'standard_01');
  assert.equal(
    regStd.worldInstance.worldSeed,
    OFFICIAL_STANDARD_PRESETS.standard_01.worldSeed,
    'official_standard must lock worldSeed to CINDER-STD-01-CHRONICLE'
  );
  assert.notEqual(ctx.activePassportId, firstPassportId, 'Second character must receive distinct passportId');

  const titleCfg = ctx._buildTitleConfig();
  assert.equal(titleCfg.epigraph, '四城一港定其经纬，万境异途任君行旅。');
  assert.equal(titleCfg.rosterSummary.characterCount, 2);
  assert.equal(titleCfg.rosterSummary.worldCount, 2);

  const titleHtml = renderStandardTitleMenuHtml(titleCfg);
  assert.ok(titleHtml.includes('四城一港定其经纬，万境异途任君行旅。'));
  assert.ok(titleHtml.includes('data-roster-characters="2"'));
  assert.ok(titleHtml.includes('data-roster-worlds="2"'));
  assert.equal(validateTextHygiene(titleHtml, 'titleHtml').ok, true);
});

test('I8-4: buildCanonicalSaveEnvelope preserves I6 guarantees, adds valid Wave 8 refs, and passes validateSaveEnvelope', async () => {
  const ctx = createBoundAppContext({
    seed: 'CINDER-SAVE-I8',
    _preservedEnvelopeExtensions: {
      customUnrecognizedSlice: { preserved: true, marker: 'i6_ok' }
    }
  });
  ctx._initWave8Services({ localStorage: null, seed: 'CINDER-SAVE-I8' });
  await ctx._registerActiveCampaignInWave8Roster({
    heroName: '林恩',
    raceId: 'human',
    classId: 'fighter',
    originId: 'origin_border_hunter',
    worldMode: WORLD_MODES.OFFICIAL_STANDARD,
    presetId: 'standard_01'
  });

  const envelope = ctx.buildCanonicalSaveEnvelope('slot_1');
  const validation = validateSaveEnvelope(envelope);
  assert.equal(
    validation.ok,
    true,
    `validateSaveEnvelope failed: ${JSON.stringify(validation.errors)}`
  );

  // Additive Wave 8 refs present & valid
  assert.equal(envelope.profileId, ctx.activeProfileId);
  assert.equal(envelope.passportId, ctx.activePassportId);
  assert.equal(envelope.worldId, ctx.activeWorldId);
  assert.equal(envelope.worldMode, WORLD_MODES.OFFICIAL_STANDARD);
  assert.equal(envelope.dualSliceVersion, 1);
  assert.equal(envelope.passportRef?.id, ctx.activePassportId);
  assert.equal(envelope.worldInstanceRef?.id, ctx.activeWorldId);
  assert.equal(envelope.world.worldMode, WORLD_MODES.OFFICIAL_STANDARD);
  assert.equal(envelope.extensions.wave8Refs.passportId, ctx.activePassportId);

  // Non-clobbering I6 preservation
  assert.deepEqual(envelope.extensions.customUnrecognizedSlice, { preserved: true, marker: 'i6_ok' });
  assertObjectTreeHasNoForbiddenKeys(envelope, 'saveEnvelope');

  // Snapshot normalization preserves wave8Refs and also tolerates legacy envelopes without wave8Refs
  const snap = ctx._normalizeEnvelopeToRuntimeSnapshot(envelope);
  assert.equal(snap.wave8Refs.passportId, ctx.activePassportId);
  assert.equal(snap.wave8Refs.worldId, ctx.activeWorldId);
  assert.equal(snap.wave8Refs.worldMode, WORLD_MODES.OFFICIAL_STANDARD);

  const legacyEnvelope = structuredClone(envelope);
  delete legacyEnvelope.profileId;
  delete legacyEnvelope.passportId;
  delete legacyEnvelope.worldId;
  delete legacyEnvelope.worldMode;
  delete legacyEnvelope.passportRef;
  delete legacyEnvelope.worldInstanceRef;
  delete legacyEnvelope.extensions.wave8Refs;
  const legacySnap = ctx._normalizeEnvelopeToRuntimeSnapshot(legacyEnvelope);
  assert.equal(legacySnap.wave8Refs.passportId, null);
  assert.equal(legacySnap.seed, envelope.world.seed);
});

test('I8-5: _createOrResetMultiplayerRuntime injects live Wave 8 services with external ownership preservation', async () => {
  const ctx = createBoundAppContext({ seed: 'CINDER-MP-I8' });
  ctx._initWave8Services({ localStorage: null, seed: 'CINDER-MP-I8' });
  await ctx._registerActiveCampaignInWave8Roster({
    heroName: '林恩',
    raceId: 'human',
    classId: 'fighter',
    worldMode: WORLD_MODES.FREE_RANDOM,
    seed: 'CINDER-MP-I8'
  });

  const peerId = createPeerId();
  const runtime = ctx._createOrResetMultiplayerRuntime({ localPeerId: peerId });

  assert.equal(runtime.state, 'DISCONNECTED', 'Must stay honestly DISCONNECTED until connected');
  assert.equal(runtime.role, 'offline');
  assert.deepEqual(runtime.session.getPeers(), []);

  assert.equal(runtime.session.regionDeltaStore, ctx.regionDeltaStore, 'Injected live RegionDeltaStore');
  assert.equal(runtime.session.rewardGrantService, ctx.rewardGrantService, 'Injected live RewardGrantService');
  assert.equal(
    runtime.session.rewardGrantService.claimBoxService,
    ctx.claimBoxService,
    'RewardGrantService retains live ClaimBoxService'
  );
  assert.equal(runtime.session.worldDescriptor.worldId, ctx.activeWorldId);
  assert.equal(runtime.session.passportId, ctx.activePassportId);

  await runtime.dispose();

  // P0-2: Disposing multiplayer runtime must NOT dispose externally injected Wave 8 stores
  const patch = ctx.regionDeltaStore.appendOperation('hub_grand_freeport', {
    kind: 'world.flag.set',
    entityId: 'flag_post_mp_dispose',
    gameSeconds: 240,
    payload: { flagKey: 'still_alive', value: true }
  });
  assert.equal(patch.toRevision, 1);
});

test('I8-6: Live HUD 见闻 modal viewData & callbacks enforce ZERO hiddenFortune leakage and wire ClaimBox + Territory Blueprints', async () => {
  const ctx = createBoundAppContext({ seed: 'CINDER-HUD-I8' });
  ctx._initWave8Services({ localStorage: null, seed: 'CINDER-HUD-I8' });
  const reg = await ctx._registerActiveCampaignInWave8Roster({
    heroName: '林恩',
    raceId: 'human',
    classId: 'fighter',
    worldMode: WORLD_MODES.FREE_RANDOM,
    seed: 'CINDER-HUD-I8'
  });

  // Inject distinct decimal hiddenFortune on the private passport record to prove zero leakage
  const rawPrivateFortune = {
    version: 1,
    baseLuck: 0.7319,
    karmaStreak: 0.4123,
    blessingShift: 0.2511,
    fateTurbulence: 0.6188,
    misfortuneDebt: 0.1422,
    echoCount: 3,
    lastOutcomeTag: 'rare_find'
  };
  ctx._activePassportRecord = {
    ...reg.passport,
    hiddenFortune: rawPrivateFortune
  };

  // Enqueue a real provenance-stamped reward into ClaimBoxService
  const instId = createInstanceId({ deterministicSeed: 'i8_claimbox_sword' });
  const encId = createEncounterId({ deterministicSeed: 'i8_claimbox_enc' });
  const rawStamp = buildProvenanceStamp({
    instanceId: instId,
    definitionId: 'rew_wpn_t3_stormbreak_greatsword',
    itemDisplayName: '破岚长剑',
    originWorldId: ctx.activeWorldId,
    originWorldName: '自由随机大陆',
    originWorldSeed: ctx.seed,
    firstOwnerPassportId: ctx.activePassportId,
    firstOwnerDisplayName: '林恩',
    sourceEncounterId: encId,
    receiptId: 'rcpt_i8_test_01',
    sourceKind: 'named_encounter',
    provenanceClass: 'regional_notable'
  });
  const cleanStamp = Object.fromEntries(Object.entries(rawStamp).filter(([, v]) => v !== null));
  const enq = ctx.claimBoxService.enqueue({
    recipientPassportId: ctx.activePassportId,
    originWorldId: ctx.activeWorldId,
    claimKey: 'i8_test_claim_01',
    rewardDefinitionId: 'rew_wpn_t3_stormbreak_greatsword',
    category: 'weapon',
    reason: 'inventory_full',
    provenance: cleanStamp,
    itemInstance: {
      instanceId: instId,
      definitionId: 'rew_wpn_t3_stormbreak_greatsword',
      quantity: 1,
      binding: 'unbound',
      lifecycleState: 'portable',
      originTrustDomain: 'personal',
      provenance: cleanStamp
    },
    targetPassport: ctx._activePassportRecord
  });
  assert.equal(enq.ok, true);
  assert.equal(ctx.getWave8RuntimeSummary().pendingClaimCount, 1);

  const viewData = ctx._buildWave8ModalViewData();
  const expectedPublic = getPublicFortuneView(rawPrivateFortune, { sourceTone: 'fortune_teller' });
  assert.equal(viewData.publicFortuneView.omenBand, expectedPublic.omenBand);
  assert.equal(viewData.publicFortuneView.labelText, expectedPublic.labelText);
  assert.equal(viewData.claimBox.length, 1);

  // Strict privacy invariant across object graph, serialized JSON, and all 3 rendered HTML modal tabs
  assertObjectTreeHasNoForbiddenKeys(viewData, 'wave8ModalViewData');
  const serializedVd = JSON.stringify(viewData);
  for (const needle of ['hiddenFortune', 'baseLuck', 'karmaStreak', '0.7319', '0.4123', '0.6188']) {
    assert.equal(serializedVd.includes(needle), false, `Raw fortune token "${needle}" leaked in viewData JSON`);
  }
  for (const tabId of ['roster', 'codex', 'estate']) {
    const html = renderWave8RosterCodexEstateModalHtml(tabId, viewData);
    const leakCheck = assertZeroHiddenFortuneLeakage(html, rawPrivateFortune);
    assert.equal(leakCheck.ok, true, `Tab "${tabId}" leaked hiddenFortune: ${leakCheck.leakedToken}`);
    assert.equal(validateTextHygiene(html, `wave8Modal:${tabId}`).ok, true);
  }

  // Exercise wired callbacks against live services
  const callbacks = ctx._buildWave8ModalCallbacks();

  // 1) ClaimBox withdrawal
  const claimRes = await callbacks.onClaimBoxEntry(enq.entry.claimEntryId);
  assert.equal(claimRes.ok, true);
  assert.equal(claimRes.entry.status, 'claimed');
  assert.equal(ctx.getWave8RuntimeSummary().pendingClaimCount, 0);

  // 2) Estate permission toggle & offline snapshot toggle
  const permRes = callbacks.onToggleEstatePermission('build', true);
  assert.equal(permRes.ok, true);
  assert.equal(permRes.permissions.build, true);
  const snapRes = callbacks.onToggleOfflineSnapshotVisit(true);
  assert.equal(snapRes.ok, true);

  // 3) PortableBlueprint packing via PlotLayoutService + PortableBlueprintService + EstateVisitCoordinator
  const plotId = createPlotId({ deterministicSeed: 'i8_test_plot' });
  const plot = createPlotInstance({
    plotId,
    worldId: ctx.activeWorldId,
    ownerPassportId: ctx.activePassportId,
    regionId: 'hub_grand_freeport',
    origin: { x: 48, y: 2.5, z: 628 },
    yawRad: 0.5,
    layout: {
      buildings: [
        {
          placementId: 'b_hall_01',
          kind: 'building',
          assetId: 'c7_town_t1_homestead_cottage',
          transform: { localPos: { x: 0, y: 0, z: 0 }, localYawRad: 0, floorId: 0, scale: 1 }
        }
      ],
      furnishings: []
    }
  });
  ctx.estateVisitCoordinator.registerPlot(plot);
  const packRes = await callbacks.onPackTerritoryBlueprint(plotId, { name: '自由港工坊蓝图' });
  assert.equal(packRes.ok, true);
  assert.equal(packRes.blueprint.excludesLiveAssets, true);
  assert.equal(packRes.blueprint.coordinateSpace, 'plot_local');

  // 4) Toggle HUD modal helper opens then closes cleanly
  let modalOpen = false;
  ctx.hud = {
    isWave8RosterAndCodexModalOpen: () => modalOpen,
    openWave8RosterAndCodexModal: (tab, vd) => {
      modalOpen = true;
      assertObjectTreeHasNoForbiddenKeys(vd, 'hudOpenViewData');
      return tab;
    },
    closeWave8RosterAndCodexModal: () => {
      modalOpen = false;
    }
  };
  assert.equal(ctx.toggleWave8RosterAndCodexModal('codex'), true);
  assert.equal(modalOpen, true);
  assert.equal(ctx.toggleWave8RosterAndCodexModal('codex'), false);
  assert.equal(modalOpen, false);
});

test('I8-7: _resolvePackHydrationContextForPos resolves L0 hub and homeland contexts cleanly', () => {
  const ctx = createBoundAppContext({ seed: 'CINDER-HYDRATE-I8' });
  ctx._initWave8Services({ localStorage: null, seed: 'CINDER-HYDRATE-I8' });

  const freeportHub = ctx.hubTopology.getHub('hub_grand_freeport');
  const hubCtx = ctx._resolvePackHydrationContextForPos(
    freeportHub.worldOrigin.x + 8,
    freeportHub.worldOrigin.z - 6,
    null
  );
  assert.ok(hubCtx, 'Expected hydration context near hub_grand_freeport');
  assert.equal(hubCtx.settlementId, 'hub_grand_freeport');
  assert.equal(hubCtx.isGrandFreeport, true);

  const birthFallback = ctx._resolvePackHydrationContextForPos(5000, 5000, {
    raceId: 'elf',
    homelandId: 'homeland_emerald_bough'
  });
  assert.equal(birthFallback.raceId, 'elf');
  assert.equal(birthFallback.homelandId, 'homeland_emerald_bough');
});
