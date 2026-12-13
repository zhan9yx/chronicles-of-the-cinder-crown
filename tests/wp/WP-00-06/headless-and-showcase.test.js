/**
 * @file tests/wp/WP-00-06/headless-and-showcase.test.js
 * WP-00-06 Showcase & Headless Policy Isolation verification suite (T(00-06)).
 * Run with: node --test tests/wp/WP-00-06/headless-and-showcase.test.js
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  HEADLESS_QUERY_PARAM,
  HEADLESS_ENV_VAR,
  DEFAULT_HEADLESS_MAX_FRAMES,
  MIN_CONTINUOUS_REGRESSION_FRAMES,
  detectHeadlessEnvironment,
  parseHeadlessMaxFrames,
  resolveHeadlessPolicy,
  shouldStopAtFrame,
  createHeadlessFrameGuard,
} from '../../../src/dev/HeadlessPolicy.js';

import {
  SHOWCASE_QUERY_PARAM,
  SHOWCASE_ENV_VAR,
  SHOWCASE_DEBUG_GLOBALS,
  SHOWCASE_FAKE_PEER_IDS,
  SHOWCASE_STAGING_GROUP_NAMES,
  isShowcaseEnabled,
  resolveShowcaseGate,
  guardShowcaseExecution,
  isShowcasePeerId,
  isShowcaseActorId,
  inspectProductionShowcaseContamination,
  assertProductionNoShowcase,
  ProductionShowcaseViolationError,
} from '../../../src/dev/showcase/ShowcaseGate.js';

import {
  SHOWCASE_MANIFEST_VERSION,
  SHOWCASE_PRESETS_16,
  SHOWCASE_PRESET_IDS,
  SHOWCASE_FAKE_REMOTE_PEERS,
  SHOWCASE_STAGED_CAMERAS,
  SHOWCASE_ACTOR_OVERRIDES,
  SHOWCASE_LAYOUT_OVERRIDES,
  resolveShowcasePreset,
  createShowcaseRegistry,
} from '../../../src/dev/showcase/ShowcaseManifest.js';

import { createDevShowcaseEntry } from '../../../src/dev/showcase/index.js';
import { validateTextHygiene } from '../../../src/contracts/validators.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');

/* ============================================================================
 * 1. HeadlessPolicy — Default Continuous Execution (>= 3,600 Frames)
 * ========================================================================== */

test('HeadlessPolicy: default Headless Chromium & Playwright policies never cap at frame 3 and run >= 3,600 continuous frames', () => {
  const environments = [
    {
      label: 'HeadlessChrome benchmark',
      input: {
        search: '',
        env: {},
        userAgent:
          'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/130.0.0.0 Safari/537.36',
      },
      expectHeadless: true,
    },
    {
      label: 'Playwright WebDriver benchmark',
      input: {
        search: '?autostart=1',
        env: {},
        userAgent: 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/130.0.0.0 Safari/537.36',
        webdriver: true,
      },
      expectHeadless: true,
    },
    {
      label: 'unused.url headless fallback',
      input: {
        search: '',
        env: {},
        userAgent: '',
        hostname: 'unused.url',
      },
      expectHeadless: true,
    },
    {
      label: 'normal desktop browser',
      input: {
        search: '',
        env: {},
        userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 Safari/605.1.15',
        webdriver: false,
      },
      expectHeadless: false,
    },
  ];

  for (const scenario of environments) {
    const policy = resolveHeadlessPolicy(scenario.input);
    assert.equal(policy.isHeadless, scenario.expectHeadless, `${scenario.label}: isHeadless mismatch`);
    assert.equal(policy.maxFrames, Infinity, `${scenario.label}: default maxFrames must be Infinity`);
    assert.equal(policy.maxFrames, DEFAULT_HEADLESS_MAX_FRAMES);
    assert.equal(policy.hasExplicitFrameCap, false, `${scenario.label}: hasExplicitFrameCap must be false`);
    assert.equal(policy.capSource, 'none');
    assert.equal(policy.continuousBenchmarkSafe, true);
    assert.equal(Object.isFrozen(policy), true);

    // Must NOT stop at frame 3 or any frame across >= 3,600 continuous frames
    assert.equal(shouldStopAtFrame(3, policy), false, `${scenario.label}: must not stop at frame 3`);

    const guard = createHeadlessFrameGuard(policy);
    const totalTargetFrames = MIN_CONTINUOUS_REGRESSION_FRAMES + 400; // 4,000 frames (> 3,600)
    let continuousFrames = 0;

    for (let frame = 1; frame <= totalTargetFrames; frame += 1) {
      assert.equal(
        shouldStopAtFrame(frame, policy),
        false,
        `${scenario.label}: shouldStopAtFrame(${frame}) must be false`
      );
      const step = guard.recordFrame();
      assert.equal(step.shouldStop, false);
      assert.equal(step.paused, false);
      continuousFrames += 1;
    }

    assert.equal(continuousFrames, 4000);
    assert.ok(continuousFrames >= 3600, 'must run >= 3,600 continuous frames');
    assert.equal(guard.framesRendered, 4000);
    assert.equal(guard.paused, false);
  }
});

test('HeadlessPolicy: explicit ?headlessMaxFrames=3 stops cleanly at frame 3', () => {
  const policy = resolveHeadlessPolicy({
    search: `?${HEADLESS_QUERY_PARAM}=3`,
    env: {},
    userAgent: 'Mozilla/5.0 HeadlessChrome/130.0.0.0',
  });

  assert.equal(policy.isHeadless, true);
  assert.equal(policy.maxFrames, 3);
  assert.equal(policy.hasExplicitFrameCap, true);
  assert.equal(policy.capSource, 'query');
  assert.equal(policy.pauseOnFrameCap, true);
  assert.equal(policy.continuousBenchmarkSafe, false);

  assert.equal(shouldStopAtFrame(0, policy), false);
  assert.equal(shouldStopAtFrame(1, policy), false);
  assert.equal(shouldStopAtFrame(2, policy), false);
  assert.equal(shouldStopAtFrame(3, policy), true);
  assert.equal(shouldStopAtFrame(4, policy), true);

  // Simulate main.js _tick loop using guard
  const guard = createHeadlessFrameGuard(policy);
  let executed = 0;
  for (let i = 0; i < 20; i += 1) {
    const res = guard.recordFrame();
    executed += 1;
    if (res.shouldStop) {
      break;
    }
  }
  assert.equal(executed, 3);
  assert.equal(guard.framesRendered, 3);
  assert.equal(guard.paused, true);
  assert.equal(guard.resume(), true);
  assert.equal(guard.paused, false);
  assert.equal(guard.resume(), false);
});

test('HeadlessPolicy: explicit CINDER_HEADLESS_MAX_FRAMES env cap, query precedence, and invalid input rejection', () => {
  // Env cap works when query param absent
  const envPolicy = resolveHeadlessPolicy({
    search: '',
    env: { [HEADLESS_ENV_VAR]: '5' },
    userAgent: 'HeadlessChrome/130',
  });
  assert.equal(envPolicy.maxFrames, 5);
  assert.equal(envPolicy.capSource, 'env');
  assert.equal(shouldStopAtFrame(4, envPolicy), false);
  assert.equal(shouldStopAtFrame(5, envPolicy), true);

  // Query param overrides env cap
  const queryOverridesEnv = resolveHeadlessPolicy({
    search: '?foo=bar&headlessMaxFrames=12',
    env: { [HEADLESS_ENV_VAR]: '3' },
    userAgent: 'HeadlessChrome/130',
  });
  assert.equal(queryOverridesEnv.maxFrames, 12);
  assert.equal(queryOverridesEnv.capSource, 'query');
  assert.equal(shouldStopAtFrame(11, queryOverridesEnv), false);
  assert.equal(shouldStopAtFrame(12, queryOverridesEnv), true);

  // Explicit unlimited query token cancels env cap
  const unlimitedOverride = resolveHeadlessPolicy({
    search: '?headlessMaxFrames=infinity',
    env: { [HEADLESS_ENV_VAR]: '3' },
    userAgent: 'HeadlessChrome/130',
  });
  assert.equal(unlimitedOverride.maxFrames, Infinity);
  assert.equal(unlimitedOverride.hasExplicitFrameCap, false);
  assert.equal(unlimitedOverride.capSource, 'query_unlimited');
  assert.equal(shouldStopAtFrame(3600, unlimitedOverride), false);

  // Invalid values must never activate frame capping
  for (const invalid of ['0', '-1', '-3', '3.5', 'abc', '', 'NaN', '3frames', null, undefined]) {
    assert.equal(parseHeadlessMaxFrames(invalid), null, `invalid value ${String(invalid)} must parse as null`);
    const p = resolveHeadlessPolicy({
      search: invalid === null || invalid === undefined ? '' : `?headlessMaxFrames=${encodeURIComponent(String(invalid))}`,
      env: {},
      userAgent: 'HeadlessChrome/130',
    });
    assert.equal(p.maxFrames, Infinity, `invalid query ${String(invalid)} must keep maxFrames=Infinity`);
    assert.equal(shouldStopAtFrame(3, p), false);
  }

  // Edge cases on shouldStopAtFrame
  assert.equal(shouldStopAtFrame(-1, envPolicy), false);
  assert.equal(shouldStopAtFrame(NaN, envPolicy), false);
  assert.equal(shouldStopAtFrame(3, null), false);
  assert.equal(detectHeadlessEnvironment({ env: { CINDER_HEADLESS: '1' }, userAgent: '' }), true);
});

/* ============================================================================
 * 2. ShowcaseGate — Strict Default-Off & Production Isolation
 * ========================================================================== */

test('ShowcaseGate: strictly disabled by default in normal gameplay and locked out in production', () => {
  // Normal gameplay in production
  assert.equal(isShowcaseEnabled({ search: '', env: {}, isDev: false }), false);
  // Normal gameplay in dev mode
  assert.equal(isShowcaseEnabled({ search: '', env: {}, isDev: true }), false);
  // Production MUST reject explicit query and env opt-ins
  assert.equal(
    isShowcaseEnabled({
      search: `?${SHOWCASE_QUERY_PARAM}=1&v19preset=16`,
      env: { [SHOWCASE_ENV_VAR]: '1' },
      isDev: false,
    }),
    false
  );
  // Production env markers MUST reject opt-in even when isDev is omitted
  assert.equal(
    isShowcaseEnabled({
      search: `?${SHOWCASE_QUERY_PARAM}=1`,
      env: { NODE_ENV: 'production', [SHOWCASE_ENV_VAR]: '1' },
    }),
    false
  );
  assert.equal(
    isShowcaseEnabled({
      search: `?${SHOWCASE_QUERY_PARAM}=1`,
      env: { PROD: true },
    }),
    false
  );
  // Fail-closed when isDev is omitted and no dev env marker exists
  assert.equal(isShowcaseEnabled({ search: `?${SHOWCASE_QUERY_PARAM}=1`, env: {} }), false);

  // Legacy preset query params without ?devShowcase=1 must NOT activate showcase
  const legacyAttempt = resolveShowcaseGate({
    search: '?v19preset=16&showcase=16',
    env: {},
    isDev: true,
  });
  assert.equal(legacyAttempt.enabled, false);
  assert.equal(legacyAttempt.reason, 'disabled_by_default');
  assert.equal(legacyAttempt.requestedPreset, null);
  assert.equal(legacyAttempt.allowDebugGlobals, false);
  assert.equal(legacyAttempt.allowFakeRemotePeers, false);
  assert.equal(legacyAttempt.allowLayoutOverrides, false);
  assert.equal(legacyAttempt.allowForcedCameraLock, false);
});

test('ShowcaseGate: activates ONLY in dev mode with explicit ?devShowcase=1 or CINDER_DEV_SHOWCASE=1', () => {
  const byQuery = resolveShowcaseGate({
    search: `?${SHOWCASE_QUERY_PARAM}=1&v19preset=16`,
    env: {},
    isDev: true,
  });
  assert.equal(byQuery.enabled, true);
  assert.equal(byQuery.reason, 'explicit_query_enabled');
  assert.equal(byQuery.source, 'query');
  assert.equal(byQuery.requestedPreset, '16');
  assert.equal(byQuery.allowDebugGlobals, true);
  assert.equal(byQuery.allowFakeRemotePeers, true);

  const byEnv = resolveShowcaseGate({
    search: '?showcase=04',
    env: { [SHOWCASE_ENV_VAR]: '1' },
    isDev: true,
  });
  assert.equal(byEnv.enabled, true);
  assert.equal(byEnv.reason, 'explicit_env_enabled');
  assert.equal(byEnv.source, 'env');
  assert.equal(byEnv.requestedPreset, '04');

  // Explicit query opt-out overrides env opt-in
  const explicitOptOut = resolveShowcaseGate({
    search: `?${SHOWCASE_QUERY_PARAM}=0`,
    env: { [SHOWCASE_ENV_VAR]: '1' },
    isDev: true,
  });
  assert.equal(explicitOptOut.enabled, false);
  assert.equal(explicitOptOut.reason, 'explicit_query_disabled');

  // Non-'1' truthy-looking strings must NOT enable showcase (strictly '=1' only)
  for (const looseVal of ['true', 'yes', 'on', '2', '']) {
    assert.equal(
      isShowcaseEnabled({ search: `?${SHOWCASE_QUERY_PARAM}=${looseVal}`, env: {}, isDev: true }),
      false,
      `?devShowcase=${looseVal} must not enable showcase`
    );
    assert.equal(
      isShowcaseEnabled({ search: '', env: { [SHOWCASE_ENV_VAR]: looseVal }, isDev: true }),
      false,
      `CINDER_DEV_SHOWCASE=${looseVal} must not enable showcase`
    );
  }

  // guardShowcaseExecution blocks callback when disabled and runs when enabled
  let called = 0;
  const blocked = guardShowcaseExecution({ search: '', env: {}, isDev: false }, () => {
    called += 1;
    return { ok: true };
  });
  assert.equal(called, 0);
  assert.equal(blocked.ok, false);
  assert.equal(blocked.blocked, true);
  assert.equal(blocked.reason, 'SHOWCASE_DISABLED');

  const allowed = guardShowcaseExecution({ search: '?devShowcase=1', env: {}, isDev: true }, (gate) => {
    called += 1;
    return { ok: true, source: gate.source };
  });
  assert.equal(called, 1);
  assert.equal(allowed.ok, true);
  assert.equal(allowed.source, 'query');
});

test('ShowcaseGate: production module graph isolation (ShowcaseGate does not import ShowcaseManifest data)', () => {
  const gateSource = fs.readFileSync(
    path.join(REPO_ROOT, 'src/dev/showcase/ShowcaseGate.js'),
    'utf8'
  );
  assert.equal(
    /ShowcaseManifest/.test(gateSource.replace(/\/\*[\s\S]*?\*\//g, '')),
    false,
    'ShowcaseGate.js must not import ShowcaseManifest.js so production bundles stay free of showcase datasets'
  );
});

/* ============================================================================
 * 3. ShowcaseManifest & Dev Entry Registry Separation
 * ========================================================================== */

test('ShowcaseManifest: isolates 16 presets, fake remote peers, staged cameras, actor overrides, and layout overrides', () => {
  assert.equal(SHOWCASE_MANIFEST_VERSION, 1);
  assert.equal(SHOWCASE_PRESETS_16.length, 16);
  assert.equal(SHOWCASE_PRESET_IDS.length, 16);
  assert.equal(new Set(SHOWCASE_PRESET_IDS).size, 16);

  // Preset #16 owns the 3 hardcoded fake remote peers
  const preset16 = resolveShowcasePreset(16);
  assert.equal(preset16.id, 'v19_16_multiplayer_4peer_coop_and_royal_prison');
  assert.equal(preset16.usesFakeRemotePeers, true);
  assert.equal(preset16.usesLayoutOverride, true);
  assert.equal(preset16.usesForcedCameraLock, true);

  const peers16 = SHOWCASE_FAKE_REMOTE_PEERS[preset16.id];
  assert.equal(peers16.length, 3);
  assert.deepEqual(
    peers16.map((p) => p.peerId),
    ['peer_lyra_02', 'peer_borin_03', 'peer_seraph_04']
  );
  assert.deepEqual([...SHOWCASE_FAKE_PEER_IDS], ['peer_lyra_02', 'peer_borin_03', 'peer_seraph_04']);
  assert.ok(peers16.every((p) => p.isShowcasePeer === true && p.origin === 'showcase'));

  // All 9 layout-overridden presets from main.js:22216-22420 are represented
  const expectedLayoutPresets = [
    'v19_04_character_creation_3d_turntable_wizard',
    'v19_05_wardrobe_7slot_fashion_and_36_dye_studio',
    'v19_06_banquet_restaurant_3d_table_plating',
    'v19_07_bardic_instrument_playbar_and_crowd',
    'v19_11_mining_vein_blast_furnace_and_anvil_smithing',
    'v19_12_alchemy_36_dye_and_oak_cask_brewing',
    'v19_14_over_shoulder_contextual_npc_dialogue',
    'v19_15_bg3_tactical_combat_cutaway_and_spell_vfx',
    'v19_16_multiplayer_4peer_coop_and_royal_prison',
  ];
  assert.deepEqual(Object.keys(SHOWCASE_LAYOUT_OVERRIDES).sort(), expectedLayoutPresets.sort());

  // Every canonical preset has staged camera + actor override entries
  for (const id of SHOWCASE_PRESET_IDS) {
    assert.ok(SHOWCASE_STAGED_CAMERAS[id], `missing staged camera profile for ${id}`);
    assert.ok(Array.isArray(SHOWCASE_ACTOR_OVERRIDES[id]), `missing actor override entry for ${id}`);
  }

  // Registry deep-clones outputs so external mutation cannot poison frozen manifest
  const registry = createShowcaseRegistry();
  const clonedPeers = registry.getFakeRemotePeers(16);
  clonedPeers[0].peerId = 'mutated_peer';
  assert.equal(registry.getFakeRemotePeers(16)[0].peerId, 'peer_lyra_02');

  // Repeatable deterministic scene configuration
  const sceneA = registry.buildSceneConfig('16');
  const sceneB = registry.buildSceneConfig('v19_16_multiplayer_4peer_coop_and_royal_prison');
  assert.deepEqual(sceneA, sceneB);
  assert.equal(sceneA.deterministicSeed, 'v19_showcase_seed_16');
  assert.equal(sceneA.fakeRemotePeers.length, 3);
  assert.equal(sceneA.stagedCamera.allowExactCameraY, true);

  // Custom dev presets are isolated to registry instance and cannot overwrite canonical IDs
  assert.throws(
    () => registry.registerCustomPreset({ id: 'v19_01_four_layer_water_and_double_rainbow' }),
    /Cannot overwrite canonical/
  );
  registry.registerCustomPreset({
    id: 'dev_custom_lighting_check',
    hourOfDay: 6.5,
    fov: 50,
    actorOverrides: [{ id: 'showcase_lighting_rig', kind: 'staged_light_rig' }],
  });
  assert.equal(registry.listPresets().length, 17);
  assert.equal(registry.getManifestSummary().customPresetCount, 1);
  assert.equal(SHOWCASE_PRESETS_16.length, 16);
});

test('DevShowcaseEntry: disabled entry stays inert; enabled dev entry prepares configs and disposes globals cleanly', () => {
  const prodWindow = {};
  const prodEntry = createDevShowcaseEntry({
    search: '?devShowcase=1&v19preset=16',
    env: { CINDER_DEV_SHOWCASE: '1' },
    isDev: false,
  });
  assert.equal(prodEntry.enabled, false);
  assert.equal(prodEntry.registry, null);
  assert.deepEqual(prodEntry.listPresets(), []);
  assert.equal(prodEntry.resolvePreset(16), null);
  assert.equal(prodEntry.preparePreset(16).blocked, true);
  assert.equal(prodEntry.installDebugGlobals(prodWindow), null);
  for (const key of SHOWCASE_DEBUG_GLOBALS) {
    assert.equal(key in prodWindow, false, `prod window must not have ${key}`);
  }

  const devWindow = {};
  const devEntry = createDevShowcaseEntry({
    search: '?devShowcase=1&v19preset=16',
    env: {},
    isDev: true,
  });
  assert.equal(devEntry.enabled, true);
  assert.equal(devEntry.listPresets().length, 16);
  const prepared = devEntry.preparePreset(16);
  assert.equal(prepared.ok, true);
  assert.equal(prepared.config.fakeRemotePeers.length, 3);

  const handle = devEntry.installDebugGlobals(devWindow);
  assert.ok(handle);
  for (const key of SHOWCASE_DEBUG_GLOBALS) {
    assert.equal(key in devWindow, true, `dev window should receive ${key}`);
  }
  devEntry.dispose();
  for (const key of SHOWCASE_DEBUG_GLOBALS) {
    assert.equal(key in devWindow, false, `dispose must remove ${key}`);
  }
});

/* ============================================================================
 * 4. assertProductionNoShowcase(state) Contamination Verification
 * ========================================================================== */

test('assertProductionNoShowcase: passes clean normal gameplay state with real peers and real NPCs', () => {
  const cleanProductionState = {
    showcaseEnabled: false,
    isShowcaseActive: false,
    activeShowcasePreset: null,
    _v19ShowcaseCameraLocked: false,
    _v19ShowcaseTacticalManual: false,
    _v19ShowcaseStagingGroup: { name: 'V19ShowcaseStagingGroup3D', children: [], parent: null },
    _v18ShowcaseStagingGroup: { name: 'V18ShowcaseStagingGroup3D', children: [], parent: null },
    camera: { mode: 'exploration', showcaseLocked: false, forcedPresetId: null },
    remotePeers: [
      {
        peerId: 'steam_76561198012345678',
        displayName: 'RealCoopPlayer',
        actorId: 'player_coop_02',
        connected: true,
      },
    ],
    remotePeerReplicator: {
      remoteAvatars: new Map([
        ['steam_76561198012345678', { peerId: 'steam_76561198012345678', rootGroup: { visible: true } }],
      ]),
    },
    worldEntities: [
      { id: 'hero_player_01', kind: 'party' },
      { id: 'npc_mill_blacksmith_01', kind: 'npc' },
      { id: 'enemy_goblin_raider_03', kind: 'enemy' },
    ],
    layoutOverrides: [],
    window: {
      __cinderCrownApp: {},
    },
  };

  const report = assertProductionNoShowcase(cleanProductionState);
  assert.equal(report.clean, true);
  assert.equal(report.ok, true);
  assert.deepEqual(report.violations, []);
});

test('Normal Player Path: disabling showcase prevents preset auto-boot while normal gameplay boots cleanly', () => {
  // Even if URL carries legacy ?v19preset=16 in normal/prod invocation, showcase stays off
  const gate = resolveShowcaseGate({
    search: '?v19preset=16',
    env: {},
    isDev: false,
  });
  assert.equal(gate.enabled, false);
  assert.equal(gate.requestedPreset, null);

  let showcaseInvoked = false;
  let normalBootInvoked = false;
  const runtimeState = {
    showcaseEnabled: gate.enabled,
    isShowcaseActive: false,
    activeShowcasePreset: gate.requestedPreset,
    _v19ShowcaseCameraLocked: false,
    _v19ShowcaseTacticalManual: false,
    remotePeers: [],
    worldEntities: [],
    layoutOverrides: [],
    window: {},
  };

  if (gate.enabled && gate.requestedPreset) {
    showcaseInvoked = true;
  } else {
    normalBootInvoked = true;
    runtimeState.worldEntities.push({ id: 'hero_player_01', kind: 'party' });
  }

  assert.equal(showcaseInvoked, false);
  assert.equal(normalBootInvoked, true);
  assert.equal(runtimeState.worldEntities.length, 1);
  assert.equal(assertProductionNoShowcase(runtimeState).clean, true);
});

test('assertProductionNoShowcase: flags injected showcase fake peers across all multiplayer containers', () => {
  assert.equal(isShowcasePeerId('peer_lyra_02'), true);
  assert.equal(isShowcasePeerId('peer_borin_03'), true);
  assert.equal(isShowcasePeerId('peer_seraph_04'), true);
  assert.equal(isShowcasePeerId('showcase_peer_test'), true);
  assert.equal(isShowcasePeerId('steam_76561198012345678'), false);

  // 1) Injected via remotePeers array
  assert.throws(
    () =>
      assertProductionNoShowcase({
        remotePeers: [{ peerId: 'peer_lyra_02', displayNameZh: '莉娅·星弦' }],
      }),
    (err) => {
      assert.ok(err instanceof ProductionShowcaseViolationError);
      assert.equal(err.code, 'PRODUCTION_SHOWCASE_CONTAMINATION');
      assert.equal(err.violations.length, 1);
      assert.equal(err.violations[0].category, 'fake_remote_peer');
      assert.equal(err.violations[0].identifier, 'peer_lyra_02');
      return true;
    }
  );

  // 2) Injected via main.js remotePeerReplicator.remoteAvatars Map (main.js:24095 shape)
  const contaminatedMapState = {
    remotePeerReplicator: {
      remoteAvatars: new Map([
        ['peer_lyra_02', { rootGroup: { visible: true } }],
        ['peer_borin_03', { rootGroup: { visible: true } }],
        ['peer_seraph_04', { rootGroup: { visible: true } }],
      ]),
    },
  };
  const mapReport = assertProductionNoShowcase(contaminatedMapState, { throwOnViolation: false });
  assert.equal(mapReport.clean, false);
  assert.equal(mapReport.ok, false);
  assert.equal(mapReport.violations.length, 3);
  assert.deepEqual(
    mapReport.violations.map((v) => v.identifier),
    ['peer_lyra_02', 'peer_borin_03', 'peer_seraph_04']
  );

  // 3) Injected via NetworkRuntime session.getPeers() or tagged isShowcasePeer
  assert.throws(
    () =>
      assertProductionNoShowcase({
        networkRuntime: {
          session: {
            getPeers: () => [{ peerId: 'custom_id_99', isShowcasePeer: true }],
          },
        },
      }),
    (err) => err instanceof ProductionShowcaseViolationError && err.violations[0].category === 'fake_remote_peer'
  );
});

test('assertProductionNoShowcase: flags staged cameras, showcase actors, staging groups, layout overrides, and debug globals', () => {
  assert.equal(isShowcaseActorId('v19_showcase_master_tailor_shen'), true);
  assert.equal(isShowcaseActorId('npc_mill_blacksmith_01'), false);

  const heavilyContaminated = {
    showcaseEnabled: true,
    activeShowcasePreset: 'v19_15_bg3_tactical_combat_cutaway_and_spell_vfx',
    _v19ShowcaseCameraLocked: true,
    _v19ShowcaseTacticalManual: true,
    camera: { showcaseLocked: true, forcedPresetId: 'v19_15_bg3_tactical_combat_cutaway_and_spell_vfx' },
    worldEntities: [{ id: 'v19_showcase_master_tailor_shen', kind: 'npc' }],
    _v19ShowcaseStagingGroup: {
      name: SHOWCASE_STAGING_GROUP_NAMES[0],
      parent: { isScene: true },
      children: [{ name: 'StagedPropMesh' }],
    },
    layoutOverrides: ['v19_15_bg3_tactical_combat_cutaway_and_spell_vfx'],
    document: {
      querySelectorAll: () => [{ id: 'mockDockedModal' }],
    },
    window: {
      __cinderCrownDebug: {},
      __applyV19ShowcasePreset: () => {},
    },
  };

  const report = inspectProductionShowcaseContamination(heavilyContaminated);
  assert.equal(report.clean, false);

  const categories = new Set(report.violations.map((v) => v.category));
  assert.ok(categories.has('showcase_active_flag'));
  assert.ok(categories.has('staged_camera'));
  assert.ok(categories.has('showcase_actor'));
  assert.ok(categories.has('staging_group'));
  assert.ok(categories.has('layout_override'));
  assert.ok(categories.has('debug_global'));

  assert.throws(() => assertProductionNoShowcase(heavilyContaminated), ProductionShowcaseViolationError);
  assert.throws(() => assertProductionNoShowcase(null), TypeError);
});

/* ============================================================================
 * 5. Red-Line & Text Hygiene Checks
 * ========================================================================== */

test('Red-Line Integrity: original 16 audit screenshots remain untouched and WP-00-06 modules pass text hygiene', () => {
  for (const preset of SHOWCASE_PRESETS_16) {
    const absScreenshotPath = path.join(REPO_ROOT, preset.referenceScreenshot);
    assert.equal(fs.existsSync(absScreenshotPath), true, `original audit screenshot must exist: ${preset.referenceScreenshot}`);
    assert.ok(fs.statSync(absScreenshotPath).size > 0, `original audit screenshot must be non-empty: ${preset.referenceScreenshot}`);
  }

  const ownedSourceFiles = [
    'src/dev/HeadlessPolicy.js',
    'src/dev/showcase/ShowcaseGate.js',
    'src/dev/showcase/ShowcaseManifest.js',
    'src/dev/showcase/index.js',
  ];
  for (const relPath of ownedSourceFiles) {
    const content = fs.readFileSync(path.join(REPO_ROOT, relPath), 'utf8');
    const hygiene = validateTextHygiene(content, relPath);
    assert.equal(
      hygiene.ok,
      true,
      `${relPath} failed text hygiene: ${JSON.stringify(hygiene.errors)}`
    );
  }
});
