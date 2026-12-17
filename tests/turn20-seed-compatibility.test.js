/**
 * @file tests/turn20-seed-compatibility.test.js
 * Comprehensive tests for WP-20C: executable seed, version, preset, rule,
 * and capability compatibility review (`WorldCompatibility.reviewSeed`),
 * shared graph helper (`FeaturePlan.evaluateFeatureGraph`), and real
 * pre-validation wiring in `CampaignFactory.create`.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { validateSaveEnvelope } from '../src/contracts/validators.js';
import { getOfficialWorldPreset } from '../src/core/GrandHubTopologySpec.js';
import { compileFeaturePlan, evaluateFeatureGraph } from '../src/features/FeaturePlan.js';
import { DEFAULT_FEATURE_DEFINITIONS } from '../src/features/FeatureRegistry.js';
import { reviewSeed } from '../src/world/generation/WorldCompatibility.js';
import { createRegionRngStreams, deriveRegionSeed } from '../src/world/generation/WorldRngStreams.js';
import { createDefaultWorldDescriptor } from '../src/network/WorldJoinHandshake.js';
import {
  CampaignDraft,
} from '../src/app/CampaignDraft.js';
import {
  CampaignFactory,
  CampaignValidationError,
  adaptLegacyCreatorSubmission,
} from '../src/app/CampaignFactory.js';
import { createProfileRosterStore } from '../src/save/ProfileRosterStore.js';
import { splitLegacyEnvelopeToDualSlice } from '../src/save/PortableSaveMigration.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');

function assertDeepFrozen(value, seen = new Set()) {
  if (value === null || typeof value !== 'object' || seen.has(value)) return;
  seen.add(value);
  assert.equal(Object.isFrozen(value), true, `Expected frozen object: ${JSON.stringify(value)}`);
  for (const key of Object.keys(value)) {
    assertDeepFrozen(value[key], seen);
  }
}

function createMemoryStorage() {
  const store = new Map();
  return {
    store,
    async read(k) {
      return store.has(k) ? store.get(k) : null;
    },
    async write(k, v) {
      store.set(k, String(v));
    },
    async delete(k) {
      store.delete(k);
    },
    async list(prefix = '') {
      const out = [];
      for (const [key, value] of store.entries()) {
        if (key.startsWith(prefix)) out.push({ key, value });
      }
      return out;
    },
  };
}

function makeSampleDraft(overrides = {}) {
  return new CampaignDraft({
    seed: 'CINDER-2040-COMPAT',
    difficultyId: 'balanced',
    character: {
      name: '艾林',
      raceId: 'human',
      classId: 'fighter',
      originId: 'origin_border_hunter',
      allegianceFactionId: 'faction_dawncrown_realm',
    },
    ...overrides,
  });
}

function cap(id, version = 1, requires = [], optional = false, extra = {}) {
  return { id, version, requires, optional, ...extra };
}

test('reference exemplar: legacy world keeps seed/RNG streams, new world gates required action and degrades optional cosmetic', () => {
  const legacyWorld = {
    seed: 'CINDER-1001-OLDVALE',
    generatorVersion: 1,
    regionId: 'anchor_mill_gorge',
    extensions: { customMod: { marker: 7 } },
  };
  const streamsBefore = createRegionRngStreams({
    worldSeed: legacyWorld.seed,
    generatorVersion: legacyWorld.generatorVersion,
    regionId: legacyWorld.regionId,
  });
  const regionSeedBefore = deriveRegionSeed({
    worldSeed: legacyWorld.seed,
    generatorVersion: legacyWorld.generatorVersion,
    regionId: legacyWorld.regionId,
  });

  const legacyReview = reviewSeed({
    mode: 'restore',
    world: legacyWorld,
    supported: { generatorVersions: [1, 2, 3] },
  });
  assert.equal(legacyReview.ok, true);
  assert.equal('reason' in legacyReview, false);
  assert.deepEqual(legacyReview.enabled, []);
  assert.deepEqual(legacyReview.disabled, []);
  assert.deepEqual(legacyReview.gaps, []);
  assertDeepFrozen(legacyReview);
  assert.equal(legacyWorld.generatorVersion, 1);
  assert.deepEqual(legacyWorld.extensions, { customMod: { marker: 7 } });
  assert.equal(
    deriveRegionSeed({
      worldSeed: legacyWorld.seed,
      generatorVersion: legacyWorld.generatorVersion,
      regionId: legacyWorld.regionId,
    }),
    regionSeedBefore
  );
  assert.deepEqual(streamsBefore.snapshotDrawCounts(), {
    terrain: 0,
    settlement: 0,
    population: 0,
    economy: 0,
    ecology: 0,
    encounter: 0,
  });

  const requirements = [
    cap('resident_ai', 1, ['action_parley'], false),
    cap('cloak_trim', 1, [], true, { kind: 'cosmetic' }),
    cap('lantern_trim', 1, ['cloak_trim'], true, { kind: 'cosmetic' }),
  ];

  // Drop optional cosmetic -> degrades only cosmetic chain, world stays ok
  const degraded = reviewSeed({
    mode: 'create',
    world: { seed: 'CINDER-2002-NEWVALE', generatorVersion: 2 },
    supported: { generatorVersions: [1, 2, 3] },
    requirements,
    available: [cap('resident_ai', 1), cap('action_parley', 1)],
  });
  assert.equal(degraded.ok, true);
  assert.equal('reason' in degraded, false);
  assert.deepEqual(degraded.enabled, ['action_parley', 'resident_ai']);
  assert.deepEqual(degraded.disabled, ['cloak_trim', 'lantern_trim']);
  assert.equal(degraded.gaps.every((g) => g.blocking === false), true);
  assert.equal(
    degraded.gaps.some(
      (g) =>
        g.module === 'lantern_trim' &&
        g.reason === 'cosmetic_fallback' &&
        g.path.join('->') === 'lantern_trim->cloak_trim'
    ),
    true
  );

  // Drop required action -> rejected with full dependency chain and zero partial enablement
  const rejected = reviewSeed({
    mode: 'create',
    world: { seed: 'CINDER-2002-NEWVALE', generatorVersion: 2 },
    supported: { generatorVersions: [1, 2, 3] },
    requirements,
    available: [cap('resident_ai', 1), cap('cloak_trim', 1), cap('lantern_trim', 1)],
  });
  assert.equal(rejected.ok, false);
  assert.equal(rejected.reason, 'missing_dependency');
  assert.deepEqual(rejected.enabled, []);
  assert.equal(
    rejected.gaps.some(
      (g) =>
        g.module === 'resident_ai' &&
        g.blocking === true &&
        g.reason === 'missing_dependency' &&
        g.path.join('->') === 'resident_ai->action_parley'
    ),
    true
  );
  assertDeepFrozen(rejected);
});

test('known legacy entries missing version default to 1 without auto-upgrading 1 -> 2; unknown entries reject', () => {
  const knownLegacyCases = [
    { schemaVersion: 19, world: { seed: 'OLD-19' } },
    { schemaVersion: 1, world: { seed: 'OLD-1' } },
    { seed: 'OLD-MIG', migratedFromLegacy: true },
    { schemaVersion: 20, v19Fidelity: { migratedFromLegacy: true, legacySourceVersion: 18 }, world: { seed: 'OLD-FID' } },
    { worldSeed: 'OLD-PORT', generation: { worldSeed: 'OLD-PORT' }, extensions: { portabilityV1: { migratedFromSchemaVersion: 15 } } },
    { seed: 'OLD-DESC', legacySource: 'world_descriptor' },
    { seed: 'OLD-PSM', legacySource: 'portable_save_migration' },
    { seed: 'OLD-LSA', legacySource: 'legacy_save_adapter' },
    { seed: 'OLD-HYD', legacySource: 'pack_hydrator' },
    { seed: 'OLD-ENV', legacySource: 'legacy_envelope' },
    { worldSeed: 'OLD-FLAG', legacy: true },
  ];

  for (const world of knownLegacyCases) {
    const okV1 = reviewSeed({
      mode: 'restore',
      world,
      supported: { generatorVersions: [1] },
    });
    assert.equal(okV1.ok, true, `Expected legacy entry to accept v1: ${JSON.stringify(world)}`);

    const rejectV2Only = reviewSeed({
      mode: 'restore',
      world,
      supported: { generatorVersions: [2] },
    });
    assert.equal(rejectV2Only.ok, false, `Must never auto-upgrade legacy 1 -> 2: ${JSON.stringify(world)}`);
    assert.equal(rejectV2Only.reason, 'unsupported_version');
    assert.deepEqual(rejectV2Only.gaps[0].path, ['world', 'generatorVersion']);
  }

  // Real migrated WorldInstance from PortableSaveMigration
  const baseCampaign = CampaignFactory.create(makeSampleDraft().getSnapshot(), { skipRosterRegistration: true });
  const legacyEnv = structuredClone(baseCampaign.initialSaveEnvelope);
  legacyEnv.world.generatorVersion = 1;
  legacyEnv.extensions.unrecognizedCustomNs = { keep: true };
  const split = splitLegacyEnvelopeToDualSlice(legacyEnv);
  const migratedWorld = structuredClone(split.worldInstance);
  delete migratedWorld.generation.generatorVersion;
  migratedWorld.extensions.portabilityV1.migratedFromSchemaVersion = 19;
  assert.equal(reviewSeed({ mode: 'restore', world: migratedWorld, supported: { generatorVersions: [1] } }).ok, true);
  assert.equal(reviewSeed({ mode: 'restore', world: migratedWorld, supported: { generatorVersions: [2] } }).ok, false);
  assert.deepEqual(migratedWorld.extensions.unrecognizedCustomNs, { keep: true });

  // Non-legacy missing version (including V20 without migratedFromLegacy and create mode legacy:true)
  for (const world of [
    { seed: 'NEW-NO-VER' },
    { schemaVersion: 20, world: { seed: 'V20-NO-VER' } },
    { schemaVersion: 20, v19Fidelity: { migratedFromLegacy: false, legacySourceVersion: 20 }, world: { seed: 'V20-B' } },
  ]) {
    const res = reviewSeed({ mode: 'restore', world });
    assert.equal(res.ok, false);
    assert.equal(res.reason, 'missing_version');
  }

  // Unknown legacySource rejected
  const badLegacy = reviewSeed({
    mode: 'restore',
    world: { seed: 'X', legacySource: 'mystery_format_v0' },
  });
  assert.equal(badLegacy.ok, false);
  assert.equal(badLegacy.reason, 'unknown_legacy_source');

  // Known legacy entry with explicit unknown generatorVersion is NOT masked by default 1
  const legacyBadExplicit = reviewSeed({
    mode: 'restore',
    world: { schemaVersion: 19, world: { seed: 'OLD', generatorVersion: 99 } },
  });
  assert.equal(legacyBadExplicit.ok, false);
  assert.equal(legacyBadExplicit.reason, 'unsupported_version');

  // WorldJoinHandshake descriptor with omitted version marked as world_descriptor
  const desc = createDefaultWorldDescriptor({ worldSeed: 'ROOM-LEGACY' });
  delete desc.generatorVersion;
  assert.equal(
    reviewSeed({
      mode: 'join',
      world: { ...desc, legacySource: 'world_descriptor' },
      supported: { generatorVersions: [1] },
    }).ok,
    true
  );
  assert.equal(
    reviewSeed({
      mode: 'join',
      world: desc,
      supported: { generatorVersions: [1] },
    }).reason,
    'missing_version'
  );
});

test('version axes remain strictly separate and never substitute or collapse into one integer', () => {
  const axes = [
    ['generatorVersion', 'generatorVersions', 2, 1],
    ['hubTopologyVersion', 'hubTopologyVersions', 2, 1],
    ['locationVersion', 'locationVersions', 2, 1],
    ['layoutVersion', 'layoutVersions', 2, 1],
    ['plantProfileVersion', 'plantProfileVersions', 2, 1],
    ['rarityPlanVersion', 'rarityPlanVersions', 2, 1],
    ['protocolVersion', 'protocolVersions', 2, 1],
    ['wireVersion', 'wireVersions', 2, 1],
  ];

  for (const [field, supportedKey, requested, allowed] of axes) {
    const world = { generatorVersion: 3, [field]: requested };
    const supported = {
      generatorVersions: [1, 2, 3],
      hubTopologyVersions: [1, 2, 3],
      locationVersions: [1, 2, 3],
      layoutVersions: [1, 2, 3],
      plantProfileVersions: [1, 2, 3],
      rarityPlanVersions: [1, 2, 3],
      protocolVersions: [1, 2, 3],
      wireVersions: [1, 2, 3],
      [supportedKey]: [allowed],
    };
    const res = reviewSeed({ mode: 'create', world, supported });
    assert.equal(res.ok, false, `Expected ${field}=${requested} to fail against [${allowed}]`);
    assert.equal(res.reason, 'unsupported_version');
    assert.equal(res.gaps.some((g) => g.module === `world.${field}`), true);
  }

  // Strict equality for protocolVersion (string '1' !== number 1)
  const protoStr = reviewSeed({
    mode: 'join',
    world: { generatorVersion: 2, protocolVersion: '1' },
    supported: { generatorVersions: [2], protocolVersions: [1, 'CINDER-NET-WIRE-V1'] },
  });
  assert.equal(protoStr.ok, false);
  assert.equal(protoStr.reason, 'unsupported_version');
  assert.equal(
    reviewSeed({
      mode: 'join',
      world: { generatorVersion: 2, protocolVersion: 'CINDER-NET-WIRE-V1' },
      supported: { generatorVersions: [2], protocolVersions: ['CINDER-NET-WIRE-V1'] },
    }).ok,
    true
  );

  // Explicit null or non-integer version rejected
  assert.equal(reviewSeed({ mode: 'create', world: { generatorVersion: null } }).reason, 'invalid_version');
  assert.equal(reviewSeed({ mode: 'create', world: { generatorVersion: 1.5 } }).reason, 'invalid_version');
  assert.equal(reviewSeed({ mode: 'create', world: { generatorVersion: 0 } }).reason, 'invalid_version');
  assert.equal(reviewSeed({ mode: 'create', world: { generatorVersion: 2, plantProfileVersion: null } }).reason, 'invalid_version');

  // Top-level vs nested generation conflict rejected
  const nestedConflict = reviewSeed({
    mode: 'restore',
    world: { generatorVersion: 1, generation: { generatorVersion: 2 } },
  });
  assert.equal(nestedConflict.ok, false);
  assert.equal(nestedConflict.reason, 'version_conflict');

  // Supported combinations tuple check
  const comboOk = reviewSeed({
    mode: 'create',
    world: { generatorVersion: 2, locationVersion: 1, plantProfileVersion: 2 },
    supported: {
      generatorVersions: [1, 2],
      locationVersions: [1, 2],
      plantProfileVersions: [1, 2],
      combinations: [
        { generatorVersion: 1, locationVersion: 1, plantProfileVersion: 1 },
        { generatorVersion: 2, locationVersion: 1, plantProfileVersion: 2 },
      ],
    },
  });
  assert.equal(comboOk.ok, true);

  const comboBad = reviewSeed({
    mode: 'create',
    world: { generatorVersion: 2, locationVersion: 1, plantProfileVersion: 1 },
    supported: {
      generatorVersions: [1, 2],
      locationVersions: [1, 2],
      plantProfileVersions: [1, 2],
      combinations: [
        { generatorVersion: 1, locationVersion: 1, plantProfileVersion: 1 },
        { generatorVersion: 2, locationVersion: 1, plantProfileVersion: 2 },
      ],
    },
  });
  assert.equal(comboBad.ok, false);
  assert.equal(comboBad.reason, 'unsupported_combination');
});

test('official preset lock enforces seed, generatorVersion, topology, rarity, and manifest hashes', () => {
  const std01 = getOfficialWorldPreset('standard_01');
  const validOfficial = {
    worldMode: 'official_standard',
    presetId: 'standard_01',
    worldSeed: std01.worldSeed,
    generatorVersion: std01.generatorVersion,
    hubTopologyVersion: std01.hubTopologyVersion,
    rarityPlanVersion: std01.rarityPlanVersion,
    rarityPresetId: std01.defaultRarityPresetId,
    rulesetHash: std01.rulesetHash,
    gameplayManifestHash: std01.gameplayManifestHash,
  };
  assert.equal(reviewSeed({ mode: 'create', world: validOfficial }).ok, true);

  const tampered = [
    { worldSeed: 'CINDER-TAMPERED' },
    { worldSeed: undefined },
    { generatorVersion: 2 },
    { hubTopologyVersion: 2 },
    { rarityPlanVersion: 2 },
    { rarityPresetId: 'GENEROUS_ADVENTURE' },
    { rulesetHash: 'hacked_ruleset' },
    { gameplayManifestHash: 'hacked_manifest' },
  ];
  for (const patch of tampered) {
    const world = { ...validOfficial, ...patch };
    const res = reviewSeed({
      mode: 'create',
      world,
      supported: {
        generatorVersions: [1, 2, 3],
        hubTopologyVersions: [1, 2],
        rarityPlanVersions: [1, 2],
      },
    });
    assert.equal(res.ok, false, `Expected tamper ${JSON.stringify(patch)} to fail`);
    assert.equal(res.reason, 'preset_lock_mismatch');
  }

  // Unknown official preset
  const unknownPreset = reviewSeed({
    mode: 'create',
    world: { ...validOfficial, presetId: 'standard_99' },
  });
  assert.equal(unknownPreset.ok, false);
  assert.equal(unknownPreset.reason, 'unknown_official_preset');

  // Matching preset still fails if runtime does not support preset's generatorVersion
  const unsupportedRuntime = reviewSeed({
    mode: 'create',
    world: validOfficial,
    supported: { generatorVersions: [1, 2] },
  });
  assert.equal(unsupportedRuntime.ok, false);
  assert.equal(unsupportedRuntime.reason, 'unsupported_version');

  // Custom preset via supported.presets
  const customOk = reviewSeed({
    mode: 'create',
    world: {
      worldMode: 'official_standard',
      presetId: 'season_alpha',
      worldSeed: 'SEASON-ALPHA-1',
      generatorVersion: 2,
    },
    supported: {
      generatorVersions: [2],
      presets: {
        season_alpha: { worldSeed: 'SEASON-ALPHA-1', generatorVersion: 2 },
      },
    },
  });
  assert.equal(customOk.ok, true);
});

test('cycles, duplicates, missing dependencies, and optional degradation chains are handled cleanly', () => {
  const world = { generatorVersion: 2 };

  // Self-cycle
  const selfCycle = reviewSeed({
    mode: 'create',
    world,
    requirements: [cap('a', 1, ['a'])],
    available: [cap('a', 1)],
  });
  assert.equal(selfCycle.ok, false);
  assert.equal(selfCycle.reason, 'cycle');
  assert.deepEqual(selfCycle.enabled, []);
  assert.deepEqual(selfCycle.gaps[0].path, ['a', 'a']);

  // Cycle reached via root: root -> b -> c -> b (even with an earlier missing dep)
  const deepCycle = reviewSeed({
    mode: 'create',
    world,
    requirements: [cap('root', 1, ['b'])],
    available: [
      cap('root', 1),
      cap('b', 1, ['aaa_missing', 'c']),
      cap('c', 1, ['b']),
    ],
  });
  assert.equal(deepCycle.ok, false);
  assert.equal(deepCycle.reason, 'cycle');
  assert.equal(
    deepCycle.gaps.some((g) => g.reason === 'cycle' && g.path.join('->') === 'root->b->c->b'),
    true
  );
  assert.equal(
    deepCycle.gaps.some((g) => g.reason === 'missing_dependency' && g.path.join('->') === 'root->b->aaa_missing'),
    true
  );

  // Duplicates in requirements, available, requires, and conflicts
  assert.equal(
    reviewSeed({
      mode: 'create',
      world,
      requirements: [cap('a', 1), cap('a', 1)],
      available: [cap('a', 1)],
    }).reason,
    'duplicate'
  );
  assert.equal(
    reviewSeed({
      mode: 'create',
      world,
      requirements: [cap('a', 1)],
      available: [cap('a', 1), cap('a', 2)],
    }).reason,
    'duplicate'
  );
  assert.equal(
    reviewSeed({
      mode: 'create',
      world,
      requirements: [cap('a', 1, ['b', 'b'])],
      available: [cap('a', 1), cap('b', 1)],
    }).reason,
    'duplicate'
  );
  assert.equal(
    reviewSeed({
      mode: 'create',
      world,
      requirements: [cap('a', 1, [], false, { conflicts: ['x', 'x'] })],
      available: [cap('a', 1)],
    }).reason,
    'duplicate'
  );

  // Optional missing module disables only itself and optional dependents; helper of disabled opt stays excluded
  const optChain = reviewSeed({
    mode: 'create',
    world,
    requirements: [
      cap('core_ok', 1),
      cap('opt_ok', 1, [], true),
      cap('opt_leaf', 1, [], true),
      cap('opt_mid', 1, ['opt_leaf', 'shared_helper'], true),
      cap('opt_top', 1, ['opt_mid'], true),
    ],
    available: [
      cap('core_ok', 1),
      cap('opt_ok', 1),
      cap('opt_mid', 1),
      cap('opt_top', 1),
      cap('shared_helper', 1),
    ],
  });
  assert.equal(optChain.ok, true);
  assert.deepEqual(optChain.enabled, ['core_ok', 'opt_ok']);
  assert.deepEqual(optChain.disabled, ['opt_leaf', 'opt_mid', 'opt_top']);
  assert.equal(
    optChain.gaps.some((g) => g.module === 'opt_top' && g.path.join('->') === 'opt_top->opt_mid->opt_leaf'),
    true
  );

  // Required module depending on an optional-marked module still fails when missing
  const reqDependsOpt = reviewSeed({
    mode: 'create',
    world,
    requirements: [
      cap('hard', 1, ['soft'], false),
      cap('soft', 1, [], true),
    ],
    available: [cap('hard', 1)],
  });
  assert.equal(reqDependsOpt.ok, false);
  assert.equal(reqDependsOpt.reason, 'missing_dependency');
  assert.deepEqual(reqDependsOpt.enabled, []);
});

test('conflicts, rule/manifest mismatches, digest mismatches, and cosmetic-only fallback', () => {
  const world = {
    generatorVersion: 2,
    rulesetId: 'ruleset_v1',
    rulesetHash: 'rs_hash_1',
    gameplayManifestHash: 'gm_hash_1',
    visualManifestHash: 'vm_hash_client',
  };

  // Required vs required conflict
  const hardConflict = reviewSeed({
    mode: 'create',
    world,
    requirements: [
      cap('mode_a', 1, [], false, { conflicts: ['mode_b'] }),
      cap('mode_b', 1, [], false),
    ],
    available: [cap('mode_a', 1), cap('mode_b', 1)],
  });
  assert.equal(hardConflict.ok, false);
  assert.equal(hardConflict.reason, 'conflict');
  assert.equal(hardConflict.gaps.some((g) => g.path.join('->') === 'mode_a->mode_b'), true);
  assert.equal(hardConflict.gaps.some((g) => g.path.join('->') === 'mode_b->mode_a'), true);

  // Required vs optional conflict disables optional and its optional dependent
  const softConflict = reviewSeed({
    mode: 'create',
    world,
    requirements: [
      cap('mode_a', 1, [], false, { conflicts: ['opt_b'] }),
      cap('opt_b', 1, [], true),
      cap('opt_c', 1, ['opt_b'], true),
    ],
    available: [cap('mode_a', 1), cap('opt_b', 1), cap('opt_c', 1)],
  });
  assert.equal(softConflict.ok, true);
  assert.deepEqual(softConflict.enabled, ['mode_a']);
  assert.deepEqual(softConflict.disabled, ['opt_b', 'opt_c']);

  // Optional vs optional conflict disables both symmetrically
  const optConflict = reviewSeed({
    mode: 'create',
    world,
    requirements: [
      cap('opt_a', 1, [], true, { conflicts: ['opt_b'] }),
      cap('opt_b', 1, [], true),
    ],
    available: [cap('opt_a', 1), cap('opt_b', 1)],
  });
  assert.equal(optConflict.ok, true);
  assert.deepEqual(optConflict.enabled, []);
  assert.deepEqual(optConflict.disabled, ['opt_a', 'opt_b']);

  // Rule / gameplay manifest hash mismatch -> rule_conflict
  assert.equal(
    reviewSeed({ mode: 'join', world, supported: { rulesetHash: 'rs_hash_other' } }).reason,
    'rule_conflict'
  );
  assert.equal(
    reviewSeed({ mode: 'join', world, supported: { gameplayManifestHash: 'gm_hash_other' } }).reason,
    'rule_conflict'
  );
  assert.equal(
    reviewSeed({ mode: 'join', world, supported: { rulesetIds: ['ruleset_v2'] } }).reason,
    'rule_conflict'
  );

  // Same version, different digest (WP-20F plant dev locked room)
  const digestMismatch = reviewSeed({
    mode: 'join',
    world,
    requirements: [cap('plant_dev', 1, [], false, { digest: 'a1b2c3d4' })],
    available: [cap('plant_dev', 1, [], false, { digest: 'deadbeef' })],
  });
  assert.equal(digestMismatch.ok, false);
  assert.equal(digestMismatch.reason, 'digest_mismatch');

  // Visual manifest hash mismatch permits cosmetic fallback by default
  const visualFallback = reviewSeed({
    mode: 'join',
    world,
    supported: { visualManifestHash: 'vm_hash_host' },
  });
  assert.equal(visualFallback.ok, true);
  assert.equal(visualFallback.gaps.length, 1);
  assert.equal(visualFallback.gaps[0].reason, 'cosmetic_fallback');
  assert.equal(visualFallback.gaps[0].blocking, false);

  // Disabling cosmetic fallback makes visual mismatch blocking
  const visualStrict = reviewSeed({
    mode: 'join',
    world,
    supported: { visualManifestHash: 'vm_hash_host', allowCosmeticFallback: false },
  });
  assert.equal(visualStrict.ok, false);
  assert.equal(visualStrict.reason, 'cosmetic_mismatch');

  // Cosmetic capability version mismatch falls back when standalone, blocks when required by gameplay
  const cosFallback = reviewSeed({
    mode: 'join',
    world,
    requirements: [cap('hat_skin', 2, [], false, { kind: 'cosmetic' })],
    available: [cap('hat_skin', 1, [], false, { kind: 'cosmetic' })],
  });
  assert.equal(cosFallback.ok, true);
  assert.deepEqual(cosFallback.disabled, ['hat_skin']);
  assert.equal(cosFallback.gaps[0].reason, 'cosmetic_fallback');

  const gameplayNeedsCos = reviewSeed({
    mode: 'join',
    world,
    requirements: [
      cap('gameplay_gate', 1, ['hat_skin'], false, { kind: 'gameplay' }),
      cap('hat_skin', 2, [], true, { kind: 'cosmetic' }),
    ],
    available: [
      cap('gameplay_gate', 1),
      cap('hat_skin', 1, [], false, { kind: 'cosmetic' }),
    ],
  });
  assert.equal(gameplayNeedsCos.ok, false);
  assert.equal(gameplayNeedsCos.reason, 'version_mismatch');
});

test('distinguishes missing_description, untested, verified_failed, and rejects spoofed eligibility', () => {
  const world = { generatorVersion: 2 };

  // Never infer id from displayName or filename
  const byName = reviewSeed({
    mode: 'create',
    world,
    requirements: [cap('stone_hearth', 1)],
    available: [
      {
        id: 'prop_01',
        version: 1,
        requires: [],
        optional: false,
        displayName: 'stone_hearth',
        filename: 'stone_hearth.js',
        modelPresent: true,
        hasModel: true,
      },
    ],
  });
  assert.equal(byName.ok, false);
  assert.equal(byName.reason, 'missing_dependency');

  // Missing description (no version, described:false, hasDescription:false, status:'undescribed')
  for (const badAvail of [
    { id: 'hearth', displayName: 'Hearth', filename: 'hearth.js', modelPresent: true },
    { id: 'hearth', version: 1, described: false, modelPresent: true },
    { id: 'hearth', version: 1, hasDescription: false },
    { id: 'hearth', version: 1, status: 'missing_description' },
    { id: 'hearth', version: 1, status: 'undescribed' },
  ]) {
    const res = reviewSeed({
      mode: 'create',
      world,
      requirements: [cap('hearth', 1)],
      available: [badAvail],
    });
    assert.equal(res.ok, false);
    assert.equal(res.reason, 'missing_description');
  }

  // Missing id on available entry -> missing_description
  assert.equal(
    reviewSeed({
      mode: 'create',
      world,
      requirements: [],
      available: [{ displayName: 'NoId', modelPresent: true }],
    }).reason,
    'missing_description'
  );

  // Untested & self-reported passed rejected
  for (const spoof of [
    { id: 'inn', version: 1, passed: true },
    { id: 'inn', version: 1, status: 'passed' },
    { id: 'inn', version: 1, status: 'verified' },
    { id: 'inn', version: 1, status: 'untested' },
    { id: 'inn', version: 1, verification: { status: 'untested' } },
    { id: 'inn', version: 1, verification: { status: 'passed' } },
    { id: 'inn', version: 1, verification: { status: 'passed', digest: 'abcdef01' } },
    { id: 'inn', version: 1, verification: { status: 'passed', digest: 'not-hex!', reviewer: 'qa' } },
    { id: 'inn', version: 1, verification: { status: 'passed', digest: 'abcdef01', reviewer: 'alice', author: 'alice' } },
    { id: 'inn', version: 1, verification: { status: 'passed', digest: 'abcdef01', reviewer: 'qa', selfReported: true } },
    { id: 'inn', version: 1, verification: { status: 'passed', digest: 'abcdef01', reviewer: 'qa', version: 2 } },
  ]) {
    const res = reviewSeed({
      mode: 'create',
      world,
      requirements: [cap('inn', 1)],
      available: [spoof],
    });
    assert.equal(res.ok, false, `Expected spoof ${JSON.stringify(spoof)} to be rejected`);
    assert.equal(res.reason, 'untested', `Expected untested for ${JSON.stringify(spoof)}, got ${res.reason}`);
  }

  // requireVerified without receipt -> untested; untrusted reviewer -> untested
  assert.equal(
    reviewSeed({
      mode: 'create',
      world,
      requirements: [cap('inn', 1, [], false, { requireVerified: true })],
      available: [cap('inn', 1)],
    }).reason,
    'untested'
  );
  assert.equal(
    reviewSeed({
      mode: 'create',
      world,
      supported: { trustedReviewers: ['qa_lead'] },
      requirements: [cap('inn', 1, [], false, { requireVerified: true })],
      available: [
        cap('inn', 1, [], false, {
          verification: { status: 'passed', digest: 'abcdef0123456789', reviewer: 'random_bot' },
        }),
      ],
    }).reason,
    'untested'
  );

  // Genuine independent receipt passes
  assert.equal(
    reviewSeed({
      mode: 'create',
      world,
      supported: { trustedReviewers: ['qa_lead'] },
      requirements: [cap('inn', 1, [], false, { requireVerified: true })],
      available: [
        cap('inn', 1, [], false, {
          verification: { status: 'passed', digest: 'abcdef0123456789', reviewer: 'qa_lead', author: 'builder_1', version: 1 },
        }),
      ],
    }).ok,
    true
  );

  // Trusted external review overrides self-report and catches failed findings
  assert.equal(
    reviewSeed({
      mode: 'create',
      world,
      supported: {
        requireVerified: true,
        reviews: {
          inn: { status: 'verified', reviewDigest: '0123456789abcdef', reviewer: 'auditor_1' },
        },
      },
      requirements: [cap('inn', 1)],
      available: [{ id: 'inn', version: 1, passed: true }],
    }).ok,
    true
  );

  // verified_failed cases
  for (const failed of [
    { id: 'inn', version: 1, passed: false },
    { id: 'inn', version: 1, status: 'failed' },
    { id: 'inn', version: 1, verification: { status: 'failed', digest: 'abcdef01', reviewer: 'qa' } },
    { id: 'inn', version: 1, verification: { status: 'passed', digest: 'abcdef01', reviewer: 'qa', findings: ['gap'] } },
  ]) {
    const res = reviewSeed({
      mode: 'create',
      world,
      requirements: [cap('inn', 1)],
      available: [failed],
    });
    assert.equal(res.ok, false);
    assert.equal(res.reason, 'verified_failed');
  }
});

test('reuses FeaturePlan/FeatureRegistry defaults, tier rules, stable Unicode code-point order, and stays polynomial on diamonds', () => {
  // FeatureRegistry defaults inheritance: dining -> coreEconomy, cooking -> coreInventory -> coreCharacter -> coreLifecycle, coreRig
  const coreChain = ['coreLifecycle', 'coreRig', 'coreCharacter', 'coreEconomy', 'coreInventory', 'cooking', 'dining'];
  const allAvail = coreChain.map((id) => cap(id, 1));
  const okDefaults = reviewSeed({
    mode: 'create',
    world: { generatorVersion: 2 },
    supported: { includeFeatureRegistryDefaults: true },
    requirements: [cap('dining', 1)],
    available: allAvail,
  });
  assert.equal(okDefaults.ok, true);
  assert.equal(okDefaults.enabled.indexOf('coreLifecycle') < okDefaults.enabled.indexOf('coreRig'), true);
  assert.equal(okDefaults.enabled.indexOf('coreRig') < okDefaults.enabled.indexOf('coreCharacter'), true);
  assert.equal(okDefaults.enabled.indexOf('cooking') < okDefaults.enabled.indexOf('dining'), true);
  assert.equal(okDefaults.enabled.length, coreChain.length);

  // Missing transitive coreRig produces exact shortest dependency chain
  const missingRig = reviewSeed({
    mode: 'create',
    world: { generatorVersion: 2 },
    supported: { includeFeatureRegistryDefaults: true },
    requirements: [cap('dining', 1)],
    available: allAvail.filter((c) => c.id !== 'coreRig'),
  });
  assert.equal(missingRig.ok, false);
  assert.equal(missingRig.reason, 'missing_dependency');
  assert.equal(
    missingRig.gaps.some((g) => g.module === 'dining' && g.path.includes('coreRig')),
    true
  );

  // Tier 0 depending on Tier 1 (without cycle) triggers tier_violation
  const tierDeps = Object.keys(DEFAULT_FEATURE_DEFINITIONS).map((id) => cap(id, 1));
  const tierBad = reviewSeed({
    mode: 'create',
    world: { generatorVersion: 2 },
    supported: { includeFeatureRegistryDefaults: true },
    requirements: [cap('coreAudio', 1, ['farming'])],
    available: tierDeps,
  });
  assert.equal(tierBad.ok, false);
  assert.equal(tierBad.reason, 'conflict');
  assert.equal(tierBad.gaps.some((g) => g.detail === 'tier_violation'), true);

  // Tier 0 coreLifecycle -> farming also creates a cycle via coreTime -> coreLifecycle
  const tierAndCycle = reviewSeed({
    mode: 'create',
    world: { generatorVersion: 2 },
    supported: { includeFeatureRegistryDefaults: true },
    requirements: [cap('coreLifecycle', 1, ['farming'])],
    available: tierDeps,
  });
  assert.equal(tierAndCycle.ok, false);
  assert.equal(tierAndCycle.reason, 'cycle');
  assert.equal(tierAndCycle.gaps.some((g) => g.detail === 'tier_violation'), true);

  // Unicode code-point order: U+E000 (0xE000) < U+10400 (0x10400), whereas UTF-16 code unit 0xE000 > 0xD801
  const bmp = 'm_\uE000';
  const astral = 'm_\u{10400}';
  assert.equal(astral < bmp, true); // UTF-16 disagrees with Unicode code point
  const orderA = reviewSeed({
    mode: 'create',
    world: { generatorVersion: 2 },
    requirements: [cap(astral, 1, [], true), cap(bmp, 1, [], true)],
    available: [],
  });
  const orderB = reviewSeed({
    mode: 'create',
    world: { generatorVersion: 2 },
    requirements: [cap(bmp, 1, [], true), cap(astral, 1, [], true)],
    available: [],
  });
  assert.deepEqual(orderA.disabled, [bmp, astral]);
  assert.deepEqual(orderA, orderB);

  // Permutation invariance for enabled + gaps
  const permReqs = [cap('z_top', 1, ['m_mid']), cap('m_mid', 1, ['a_base', 'b_base']), cap('a_base', 1), cap('b_base', 1)];
  const permAvail = permReqs.slice().reverse();
  const r1 = reviewSeed({ mode: 'create', world: { generatorVersion: 2 }, requirements: permReqs, available: permAvail });
  const r2 = reviewSeed({
    mode: 'create',
    world: { generatorVersion: 2 },
    requirements: permReqs.slice().reverse(),
    available: permReqs,
  });
  assert.deepEqual(r1, r2);
  assert.deepEqual(r1.enabled, ['a_base', 'b_base', 'm_mid', 'z_top']);

  // Polynomial runtime on 30-level diamond graph
  const diamondReqs = [cap('d0', 1, ['l1', 'r1'])];
  const diamondAvail = [cap('d0', 1)];
  for (let i = 1; i < 30; i += 1) {
    diamondAvail.push(cap(`l${i}`, 1, [`l${i + 1}`, `r${i + 1}`]));
    diamondAvail.push(cap(`r${i}`, 1, [`l${i + 1}`, `r${i + 1}`]));
  }
  const diamondRes = reviewSeed({
    mode: 'create',
    world: { generatorVersion: 2 },
    requirements: diamondReqs,
    available: diamondAvail,
  });
  assert.equal(diamondRes.ok, false);
  assert.equal(diamondRes.reason, 'missing_dependency');
  assert.equal(diamondRes.gaps.length, 2);

  // Direct evaluateFeatureGraph & compileFeaturePlan regression check
  const g = evaluateFeatureGraph([
    { id: 'b', dependencies: ['a'] },
    { id: 'a', dependencies: [] },
  ]);
  assert.equal(g.ok, true);
  assert.deepEqual(g.order, ['a', 'b']);
  const plan = compileFeaturePlan([
    { id: 'pottery', dependencies: ['coreTime'], order: 1, tier: 1, enabledByDefault: true, saveSliceKey: 'potteryData', load: async () => ({}) },
  ]);
  assert.equal(plan.registry.has('pottery'), true);
});

test('strict input hardening rejects getters, dangerous keys, sparse/oversized arrays, non-finite numbers, invalid modes, and cycles', () => {
  // Invalid modes
  for (const mode of [undefined, null, '', 'CREATE', 'load', ' ', 123]) {
    const res = reviewSeed({ mode, world: { generatorVersion: 2 } });
    assert.equal(res.ok, false);
    assert.equal(res.reason, 'invalid_mode');
    assertDeepFrozen(res);
  }
  for (const mode of ['create', 'restore', 'join', 'reconnect']) {
    assert.equal(reviewSeed({ mode, world: { generatorVersion: 2 } }).ok, true);
  }

  // Non-plain top-level / world / supported / requirements / available
  assert.equal(reviewSeed(null).reason, 'invalid_input');
  assert.equal(reviewSeed([]).reason, 'invalid_input');
  assert.equal(reviewSeed({ mode: 'create', world: null }).reason, 'invalid_world');
  assert.equal(reviewSeed({ mode: 'create', world: { generatorVersion: 2 }, supported: null }).reason, 'invalid_supported');
  assert.equal(reviewSeed({ mode: 'create', world: { generatorVersion: 2 }, requirements: null }).reason, 'invalid_requirements');
  assert.equal(reviewSeed({ mode: 'create', world: { generatorVersion: 2 }, available: null }).reason, 'invalid_available');
  assert.equal(reviewSeed({ mode: 'create', world: { generatorVersion: 2 }, extra: 1 }).reason, 'unknown_field');

  // Getters NEVER invoked
  let getterHits = 0;
  const withTopGetter = {};
  Object.defineProperty(withTopGetter, 'mode', {
    enumerable: true,
    get() {
      getterHits += 1;
      return 'create';
    },
  });
  assert.equal(reviewSeed(withTopGetter).reason, 'accessor_property');

  const worldGetter = { generatorVersion: 2 };
  Object.defineProperty(worldGetter, 'seed', {
    enumerable: true,
    get() {
      getterHits += 1;
      return 'S';
    },
  });
  assert.equal(reviewSeed({ mode: 'create', world: worldGetter }).reason, 'accessor_property');

  const arrGetter = [1];
  Object.defineProperty(arrGetter, '0', {
    enumerable: true,
    get() {
      getterHits += 1;
      return 1;
    },
  });
  assert.equal(
    reviewSeed({ mode: 'create', world: { generatorVersion: 2 }, supported: { generatorVersions: arrGetter } }).reason,
    'accessor_property'
  );
  assert.equal(getterHits, 0);

  // Dangerous keys (__proto__, constructor, prototype)
  const protoPayload = JSON.parse('{"mode":"create","world":{"generatorVersion":2,"__proto__":{"polluted":true}}}');
  assert.equal(reviewSeed(protoPayload).reason, 'dangerous_property');
  assert.equal({}.polluted, undefined);
  assert.equal(reviewSeed({ mode: 'create', world: { generatorVersion: 2, constructor: {} } }).reason, 'dangerous_property');
  assert.equal(reviewSeed({ mode: 'create', world: { generatorVersion: 2, prototype: {} } }).reason, 'dangerous_property');

  // Non-enumerable & symbol keys
  const nonEnum = { generatorVersion: 2 };
  Object.defineProperty(nonEnum, 'hidden', { enumerable: false, value: 1 });
  assert.equal(reviewSeed({ mode: 'create', world: nonEnum }).reason, 'non_enumerable_property');
  const symWorld = { generatorVersion: 2, [Symbol('x')]: 1 };
  assert.equal(reviewSeed({ mode: 'create', world: symWorld }).reason, 'invalid_field_key');

  // Sparse arrays, arrays with extra props, oversized arrays
  const sparse = [1, , 3]; // eslint-disable-line no-sparse-arrays
  assert.equal(
    reviewSeed({ mode: 'create', world: { generatorVersion: 2 }, supported: { generatorVersions: sparse } }).reason,
    'sparse_array'
  );
  const extraArr = [1];
  extraArr.tag = 'x';
  assert.equal(
    reviewSeed({ mode: 'create', world: { generatorVersion: 2 }, supported: { generatorVersions: extraArr } }).reason,
    'invalid_array'
  );
  const huge = new Array(1025).fill(1);
  assert.equal(
    reviewSeed({ mode: 'create', world: { generatorVersion: 2 }, supported: { generatorVersions: huge } }).reason,
    'array_too_long'
  );

  // Non-finite numbers
  for (const badNum of [NaN, Infinity, -Infinity]) {
    assert.equal(
      reviewSeed({ mode: 'create', world: { generatorVersion: 2, note: badNum } }).reason,
      'non_finite_number'
    );
  }

  // Non-plain objects & cyclic JS references
  assert.equal(reviewSeed({ mode: 'create', world: { generatorVersion: 2, d: new Date() } }).reason, 'invalid_object');
  assert.equal(reviewSeed({ mode: 'create', world: { generatorVersion: 2, fn: () => 1 } }).reason, 'invalid_value_type');
  const cyc = { generatorVersion: 2 };
  cyc.self = cyc;
  assert.equal(reviewSeed({ mode: 'create', world: cyc }).reason, 'cyclic_input');
});

test('CampaignFactory pre-validates with reviewSeed while preserving default drafts and custom legacy APIs', async () => {
  // Default free_random draft (v2)
  const draft = makeSampleDraft();
  const created = CampaignFactory.create(draft.getSnapshot(), { skipRosterRegistration: true });
  assert.equal(created.compatibility.ok, true);
  assertDeepFrozen(created.compatibility);
  assert.equal(validateSaveEnvelope(created.initialSaveEnvelope).ok, true);

  // Custom legacy generatorVersion 1 + custom rulesetId/worldPresetId preserved
  const legacyCustom = CampaignFactory.create(
    {
      ...draft.getSnapshot(),
      generatorVersion: 1,
      rulesetId: 'custom_legacy_ruleset',
      worldPresetId: 'custom_legacy_map',
    },
    { skipRosterRegistration: true }
  );
  assert.equal(legacyCustom.generatorVersion, 1);
  assert.equal(legacyCustom.compatibility.ok, true);

  // Official standard preset (v3)
  const officialDraft = makeSampleDraft({ worldMode: 'official_standard', officialPresetId: 'standard_01' });
  const official = CampaignFactory.create(officialDraft.getSnapshot(), { skipRosterRegistration: true });
  assert.equal(official.generatorVersion, 3);
  assert.equal(official.compatibility.ok, true);

  // Unknown explicit generatorVersion rejected by CampaignFactory.create & tryCreate
  assert.throws(
    () =>
      CampaignFactory.create(
        { ...draft.getSnapshot(), generatorVersion: 99 },
        { skipRosterRegistration: true }
      ),
    (err) =>
      err instanceof CampaignValidationError &&
      err.code === 'WORLD_COMPATIBILITY_FAILED' &&
      err.reason === 'unsupported_version' &&
      err.compatibility?.ok === false
  );
  const tried = CampaignFactory.tryCreate(
    { ...draft.getSnapshot(), generatorVersion: 99 },
    { skipRosterRegistration: true }
  );
  assert.equal(tried.ok, false);
  assert.equal(tried.code, 'WORLD_COMPATIBILITY_FAILED');

  // Custom supported generatorVersion allowed via options.compatibility
  const customV4 = CampaignFactory.create(
    { ...draft.getSnapshot(), generatorVersion: 4 },
    { skipRosterRegistration: true, compatibility: { supported: { generatorVersions: [4] } } }
  );
  assert.equal(customV4.generatorVersion, 4);
  assert.equal(customV4.compatibility.ok, true);

  // Tampered official preset rulesetHash caught before roster writes
  const mem = createMemoryStorage();
  const rosterStore = createProfileRosterStore({ storageAdapter: mem });
  await assert.rejects(
    () =>
      CampaignFactory.createWithRoster(
        { ...officialDraft.getSnapshot(), rulesetHash: 'tampered_ruleset_hash' },
        { rosterStore }
      ),
    (err) => err instanceof CampaignValidationError && err.reason === 'preset_lock_mismatch'
  );
  assert.equal(mem.store.size, 0);

  // Optional degradation propagates cleanly through CampaignFactory.create
  const degraded = CampaignFactory.create(draft.getSnapshot(), {
    skipRosterRegistration: true,
    compatibility: {
      requirements: [cap('core_loop', 1), cap('opt_skin', 1, [], true, { kind: 'cosmetic' })],
      available: [cap('core_loop', 1)],
    },
  });
  assert.equal(degraded.compatibility.ok, true);
  assert.deepEqual(degraded.compatibility.enabled, ['core_loop']);
  assert.deepEqual(degraded.compatibility.disabled, ['opt_skin']);

  // Getter inside options.compatibility is rejected without invoking it
  let hits = 0;
  const badCompat = {};
  Object.defineProperty(badCompat, 'supported', {
    enumerable: true,
    get() {
      hits += 1;
      return {};
    },
  });
  assert.throws(
    () => CampaignFactory.create(draft.getSnapshot(), { skipRosterRegistration: true, compatibility: badCompat }),
    (err) => err instanceof CampaignValidationError && err.reason === 'accessor_property'
  );
  assert.equal(hits, 0);

  // Legacy HUD submission adapter remains intact
  const adapted = adaptLegacyCreatorSubmission({
    heroName: '旧旅人',
    raceId: 'human',
    classId: 'fighter',
    backgroundOriginId: 'origin_border_hunter',
    abilities: { STR: 15, DEX: 13, CON: 14, INT: 10, WIS: 12, CHA: 8 },
    appearanceMorph: {
      faceShapeId: 'face_oval',
      hairstyleId: 'hair_short_crop',
      hairColorId: 'hair_raven_black',
      eyeStyleId: 'eye_almond_amber',
      facialMarkId: 'mark_none',
      skinToneId: 'skin_warm_ivory',
      bodyBuild: 'sturdy',
      heightScale: 1.0,
    },
  });
  const fromLegacy = CampaignFactory.create(
    { seed: 'CINDER-LEGACY-HUD', difficultyId: 'balanced', generatorVersion: 2, character: adapted },
    { skipRosterRegistration: true }
  );
  assert.equal(fromLegacy.compatibility.ok, true);
});

test('WorldCompatibility does not eagerly import content packs, three, app, ui, or main', () => {
  const visited = new Set();
  const stack = ['src/world/generation/WorldCompatibility.js'];
  while (stack.length > 0) {
    const rel = stack.pop();
    if (visited.has(rel)) continue;
    visited.add(rel);
    const abs = path.join(REPO_ROOT, rel);
    const src = fs.readFileSync(abs, 'utf8');
    const dir = path.dirname(abs);
    for (const match of src.matchAll(/^\s*import\s+[\s\S]*?from\s+['"]([^'"]+)['"]/gm)) {
      const spec = match[1];
      assert.equal(spec === 'three' || spec.startsWith('three/'), false, `${rel} must not import three`);
      if (spec.startsWith('.')) {
        const target = path.relative(REPO_ROOT, path.resolve(dir, spec)).replace(/\\/g, '/');
        assert.equal(target.startsWith('src/content/packs/'), false, `${rel} must not import pack ${target}`);
        assert.equal(target.startsWith('src/app/'), false, `${rel} must not import app ${target}`);
        assert.equal(target.startsWith('src/ui/'), false, `${rel} must not import ui ${target}`);
        assert.equal(target === 'src/main.js', false, `${rel} must not import src/main.js`);
        stack.push(target);
      }
    }
  }
});
