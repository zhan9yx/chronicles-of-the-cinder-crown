import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  createActorId,
  createPassportId,
  createPeerId,
  createWorldId,
} from '../../../src/core/IdentityIds.js';

import {
  ENCOUNTER_VISIBILITY_MODES,
  WORLD_RNG_SCHEMA_VERSION,
  WORLD_RNG_STREAM_NAMES,
  DeterministicPrngStream,
  canonicalizeLogicalRegionData,
  computeLogicalRegionHash,
  createRegionRngStreams,
  deriveRegionSeed,
  deriveStreamSeed,
  inspectLogicalRegionHash,
  quantizeAngleSubMrad,
  quantizeCoordCm,
  quantizeCoordMm,
  quantizeFloat,
  quantizeVec2,
  quantizeVec3,
} from '../../../src/world/generation/index.js';

import {
  KNOWN_REGION_OPERATION_KINDS,
  REGION_DELTA_PROTOCOL_VERSION,
  REGION_SUBSCRIPTION_PRIORITIES,
  RegionCheckpointManager,
  RegionDeltaStore,
  applyRegionOperationToSnapshot,
  computeRegionStateHash,
  formatRegionKeyToken,
  isValidRegionOperationKind,
  parseRegionKeyToken,
} from '../../../src/world/regions/index.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');

/**
 * Simulates multi-stream procedural generation of a single region so we can compare
 * canonical sequential execution against out-of-order Web Worker completion with
 * transient GPU meshes, particles, animation phases, and extra encounter draws.
 */
function simulateProceduralRegionBuild(seedInput, options = {}) {
  const {
    workerOrder = ['terrain', 'settlement', 'population', 'economy', 'ecology'],
    reverseEntityWorkers = false,
    injectGpuAndAnimNoise = false,
    subMmJitter = 0,
    extraEncounterDraws = 0,
    hostEncounterSecret = undefined,
  } = options;

  const rngBundle = createRegionRngStreams(
    {
      worldSeed: seedInput,
      generatorVersion: 1,
      domainId: 1,
      floorId: 0,
      regionId: 'outer_frontier_basin',
    },
    {
      hostEncounterSecret,
      encounterVisibility: ENCOUNTER_VISIBILITY_MODES.HOST_AUTHORITATIVE,
    }
  );

  // Extra host-private encounter activity must never affect the logical geography hash
  for (let i = 0; i < extraEncounterDraws; i += 1) {
    rngBundle.encounter.nextFloat();
  }

  const out = {
    regionId: 'outer_frontier_basin',
    domainId: 1,
    floorId: 0,
  };

  const jitter = (idx) => (subMmJitter ? ((idx % 2 === 0 ? 1 : -1) * subMmJitter) : 0);

  const tasks = {
    terrain: () => {
      const tRng = rngBundle.terrain;
      const grid = new Float64Array(16);
      for (let i = 0; i < 16; i += 1) {
        // Quantize source sample to centimeter/millimeter grid before adding sub-mm IEEE noise
        const baseMeters = Math.round(tRng.nextRange(-12, 85) * 100) / 100;
        grid[i] = baseMeters + jitter(i);
      }
      out.terrain = {
        biomeId: tRng.pick(['basalt_steppe', 'reed_fen', 'cedar_highland', 'chalk_coast']),
        waterLevelY: Math.round(tRng.nextRange(1, 8) * 100) / 100 + jitter(1),
        heightGrid: grid,
        ...(injectGpuAndAnimNoise
          ? {
              vertices: new Float32Array([1, 2, 3, 4, 5, 6]),
              normals: new Float32Array([0, 1, 0, 0, 1, 0]),
              uvs: new Float32Array([0, 0, 1, 1]),
              workerCompletedAtMs: 1765692000123,
              triangleCount: 4096,
            }
          : {}),
      };
    },

    settlement: () => {
      const sRng = rngBundle.settlement;
      const plotIds = ['plot_alpha', 'plot_beta', 'plot_gamma', 'plot_delta'];
      const orderedIds = reverseEntityWorkers ? plotIds.slice().reverse() : plotIds;

      // Center derived directly from settlement parent stream
      const centerX = Math.round(sRng.nextRange(-400, 400) * 10) / 10;
      const centerZ = Math.round(sRng.nextRange(-400, 400) * 10) / 10;

      // Per-plot geometry derived from key-addressed non-mutating fork(plotId)
      const plots = orderedIds.map((plotId, idx) => {
        const pRng = rngBundle.forkEntityStream('settlement', plotId);
        const px = Math.round((centerX + pRng.nextRange(-45, 45)) * 100) / 100;
        const pz = Math.round((centerZ + pRng.nextRange(-45, 45)) * 100) / 100;
        const yaw = Math.round(pRng.nextRange(0, 6.2831) * 1000) / 1000;
        return {
          plotId,
          archetype: pRng.pick(['smithy', 'granary', 'inn', 'watchtower']),
          x: px + jitter(idx),
          y: 0,
          z: pz - jitter(idx),
          yaw,
          ...(injectGpuAndAnimNoise
            ? {
                boundingBox: { min: [-5, 0, -5], max: [5, 8, 5] },
                lodTier: idx % 3,
                workerOrderIndex: idx,
              }
            : {}),
        };
      });

      out.settlement = {
        settlementId: 'stl_frontier_01',
        x: centerX + jitter(2),
        z: centerZ - jitter(3),
        radius: 64,
        plots,
      };
    },

    population: () => {
      const npcIds = ['npc_01', 'npc_02', 'npc_03', 'npc_04', 'npc_05'];
      const orderedNpcIds = reverseEntityWorkers ? npcIds.slice().reverse() : npcIds;

      const residents = orderedNpcIds.map((npcId, idx) => {
        const nRng = rngBundle.forkEntityStream('population', npcId);
        const homeX = Math.round(nRng.nextRange(-50, 50) * 100) / 100;
        const homeZ = Math.round(nRng.nextRange(-50, 50) * 100) / 100;
        return {
          npcId,
          role: nRng.pick(['blacksmith', 'herbalist', 'miller', 'caravan_guard', 'scribe']),
          workShiftStartHour: nRng.nextInt(5, 9),
          homeX: homeX + jitter(idx),
          homeZ: homeZ + jitter(idx + 1),
          x: homeX + jitter(idx),
          z: homeZ - jitter(idx),
          ...(injectGpuAndAnimNoise
            ? {
                animPhase: 0.731 * (idx + 1),
                facialBlinkTimer: 2.14,
                clothVertices: [0.1, 0.2, 0.3],
                frustumVisible: true,
              }
            : {}),
        };
      });

      if (injectGpuAndAnimNoise) {
        residents.push({
          __visualOnly: true,
          ambientDustMoteId: 'dust_99',
        });
      }

      out.population = {
        headcount: npcIds.length,
        residents,
      };
    },

    economy: () => {
      const eRng = rngBundle.economy;
      out.economy = {
        tariffRate: Math.round(eRng.nextRange(0.03, 0.18) * 1000) / 1000,
        specialtyGood: eRng.pick(['smoked_herring', 'copper_ingot', 'flax_cloth', 'pine_resin']),
        initialProsperity: eRng.nextInt(35, 85),
      };
    },

    ecology: () => {
      const ecoRng = rngBundle.ecology;
      const nodeIds = ['shoal_north', 'shoal_south', 'grove_east'];
      const orderedNodes = reverseEntityWorkers ? nodeIds.slice().reverse() : nodeIds;
      out.ecology = {
        dominantSpecies: ecoRng.pick(['reed_carp', 'stone_crab', 'ridge_elk']),
        habitats: orderedNodes.map((nodeId, idx) => {
          const hRng = rngBundle.forkEntityStream('ecology', nodeId);
          const wx = Math.round(hRng.nextRange(-240, 240) * 100) / 100;
          const wz = Math.round(hRng.nextRange(-240, 240) * 100) / 100;
          return {
            nodeId,
            capacity: hRng.nextInt(8, 32),
            wx: wx + jitter(idx),
            wz: wz - jitter(idx),
            ...(injectGpuAndAnimNoise
              ? {
                  particles: [{ px: 1.2, py: 0.4, life: 0.8 }],
                  windSwayPhase: 1.92,
                }
              : {}),
          };
        }),
      };
    },
  };

  for (const stepName of workerOrder) {
    tasks[stepName]();
  }

  return out;
}

test('W8-B6-03.1: 5-tuple regionSeed derivation and 6 named PRNG streams are deterministic and domain-separated', () => {
  const baseDescriptor = {
    worldSeed: 'cinder-frontier-alpha-2026',
    generatorVersion: 1,
    domainId: 0,
    floorId: 0,
    regionId: 'emerald_valley_west',
  };

  const seedA = deriveRegionSeed(baseDescriptor);
  const seedB = deriveRegionSeed({ ...baseDescriptor });
  assert.equal(seedA, seedB);
  assert.match(seedA, /^rseed_v1_[0-9a-f]{32}$/);

  // Perturbing any single element of the 5-tuple must change regionSeed
  assert.notEqual(seedA, deriveRegionSeed({ ...baseDescriptor, worldSeed: 'cinder-frontier-alpha-2027' }));
  assert.notEqual(seedA, deriveRegionSeed({ ...baseDescriptor, generatorVersion: 2 }));
  assert.notEqual(seedA, deriveRegionSeed({ ...baseDescriptor, domainId: 1 }));
  assert.notEqual(seedA, deriveRegionSeed({ ...baseDescriptor, floorId: 1 }));
  assert.notEqual(seedA, deriveRegionSeed({ ...baseDescriptor, regionId: 'emerald_valley_east' }));

  const bundle = createRegionRngStreams(baseDescriptor);
  assert.equal(bundle.schemaVersion, WORLD_RNG_SCHEMA_VERSION);
  assert.deepEqual(
    WORLD_RNG_STREAM_NAMES,
    ['terrain', 'settlement', 'population', 'economy', 'ecology', 'encounter']
  );

  const seenStreamSeeds = new Set();
  for (const name of WORLD_RNG_STREAM_NAMES) {
    const stream = bundle.getStream(name);
    assert.ok(stream instanceof DeterministicPrngStream);
    assert.equal(stream, bundle[name]);
    seenStreamSeeds.add(bundle.streamSeeds[name]);
  }
  assert.equal(seenStreamSeeds.size, 6, 'All 6 streams must derive distinct stream seeds');

  // State snapshot, clone, and reset parity
  const pop = bundle.population;
  const firstBatch = [pop.nextUint32(), pop.nextFloat(), pop.nextInt(10, 99)];
  const savedState = pop.getState();
  const cloned = pop.clone();
  const afterSaveOriginal = [pop.nextUint32(), pop.nextRange(-5, 5), pop.nextBool(0.4)];
  const afterSaveCloned = [cloned.nextUint32(), cloned.nextRange(-5, 5), cloned.nextBool(0.4)];
  assert.deepEqual(afterSaveOriginal, afterSaveCloned);

  pop.restoreState(savedState);
  assert.deepEqual(
    [pop.nextUint32(), pop.nextRange(-5, 5), pop.nextBool(0.4)],
    afterSaveOriginal
  );

  pop.reset();
  assert.equal(pop.drawCount, 0);
  assert.deepEqual([pop.nextUint32(), pop.nextFloat(), pop.nextInt(10, 99)], firstBatch);
});

test('W8-B6-03.2: Strict 6-stream orthogonality — 250 extra draws on any stream produce 0% drift on the other 5 streams', () => {
  const regionParams = {
    worldSeed: 'orthogonality-verification-seed',
    generatorVersion: 1,
    domainId: 2,
    floorId: 7,
    regionId: 'deepwell_lantern_ledge',
  };

  const baselineBundle = createRegionRngStreams(regionParams);
  const baselineOutputs = {};
  for (const streamName of WORLD_RNG_STREAM_NAMES) {
    const s = baselineBundle.getStream(streamName);
    baselineOutputs[streamName] = Array.from({ length: 32 }, () => s.nextUint32());
  }

  // Perturb each of the 6 streams in turn with 250 extra draws + 15 child forks
  for (const noisyStreamName of WORLD_RNG_STREAM_NAMES) {
    const testBundle = createRegionRngStreams(regionParams);
    const noisyStream = testBundle.getStream(noisyStreamName);

    for (let k = 0; k < 250; k += 1) {
      noisyStream.nextFloat();
    }
    for (let f = 0; f < 15; f += 1) {
      const child = noisyStream.fork(`extra_asset_${f}`);
      child.nextInt(1, 1000);
      child.shuffle(['a', 'b', 'c', 'd']);
    }

    for (const checkName of WORLD_RNG_STREAM_NAMES) {
      if (checkName === noisyStreamName) {
        assert.equal(testBundle.getStream(checkName).drawCount, 250);
        continue;
      }
      const s = testBundle.getStream(checkName);
      assert.equal(s.drawCount, 0, `Sibling stream "${checkName}" drawCount must remain 0`);
      const actual = Array.from({ length: 32 }, () => s.nextUint32());
      assert.deepEqual(
        actual,
        baselineOutputs[checkName],
        `Perturbing "${noisyStreamName}" drifted sibling stream "${checkName}"`
      );
    }
  }
});

test('W8-B6-03.3: Host-private encounter stream secret isolation and guest redaction guard', () => {
  const regionParams = {
    worldSeed: 'shared-coop-world-seed',
    generatorVersion: 1,
    domainId: 0,
    floorId: 0,
    regionId: 'mistwood_crossroads',
  };

  const hostStreams = createRegionRngStreams(regionParams, {
    hostEncounterSecret: 'host_private_secret_key_99182',
    encounterVisibility: ENCOUNTER_VISIBILITY_MODES.HOST_AUTHORITATIVE,
  });

  const guestStreams = createRegionRngStreams(regionParams, {
    encounterVisibility: ENCOUNTER_VISIBILITY_MODES.GUEST_REDACTED,
  });

  const publicStreamsNoSecret = createRegionRngStreams(regionParams, {
    encounterVisibility: ENCOUNTER_VISIBILITY_MODES.PUBLIC_SHARED,
  });

  // All 5 public geography/population/economy/ecology streams must match 100% between Host and Guest
  const publicNames = ['terrain', 'settlement', 'population', 'economy', 'ecology'];
  for (const name of publicNames) {
    const hostSeq = Array.from({ length: 20 }, () => hostStreams[name].nextUint32());
    const guestSeq = Array.from({ length: 20 }, () => guestStreams[name].nextUint32());
    assert.deepEqual(hostSeq, guestSeq, `Public stream "${name}" diverged between Host and Guest`);
  }

  // Host encounter stream with hostEncounterSecret must differ from unseeded public encounter stream
  const hostEncDraws = Array.from({ length: 10 }, () => hostStreams.encounter.nextUint32());
  const unsecretEncDraws = Array.from({ length: 10 }, () =>
    publicStreamsNoSecret.encounter.nextUint32()
  );
  assert.notDeepEqual(hostEncDraws, unsecretEncDraws);
  assert.notEqual(
    deriveStreamSeed(hostStreams.regionSeed, 'encounter', { hostEncounterSecret: 'secret_a' }),
    deriveStreamSeed(hostStreams.regionSeed, 'encounter', { hostEncounterSecret: 'secret_b' })
  );

  // Guest redacted encounter stream must hide its seed and reject unauthorized draws
  assert.equal(guestStreams.encounter.isRedacted, true);
  assert.equal(guestStreams.streamSeeds.encounter, 'REDACTED_HOST_PRIVATE_SEED');
  assert.throws(
    () => guestStreams.encounter.nextFloat(),
    (err) => err && err.code === 'ERR_ENCOUNTER_STREAM_HOST_ONLY'
  );
  assert.throws(
    () => guestStreams.forkEntityStream('encounter', 'secret_clue_01').nextUint32(),
    (err) => err && err.code === 'ERR_ENCOUNTER_STREAM_HOST_ONLY'
  );
});

test('W8-B6-03.4: Coordinate quantization and 100-seed logical region hash invariance across Worker orders and GPU noise', () => {
  // Unit quantization and -0 normalization checks
  assert.equal(quantizeCoordMm(12.3456), 12346);
  assert.equal(quantizeCoordMm(-0.0001), 0);
  assert.ok(Object.is(quantizeCoordMm(-0), 0));
  assert.equal(quantizeCoordCm(12.346), 1235);
  assert.equal(quantizeAngleSubMrad(Math.PI / 2), Math.round((Math.PI / 2) * 10000));
  assert.equal(quantizeFloat(0.123456, 4), 0.1235);
  assert.deepEqual(quantizeVec2({ x: 3.5, z: -2.25 }, 'mm'), { x: 3500, z: -2250 });
  assert.deepEqual(quantizeVec3({ x: 1.01, y: 2.02, z: -3.03 }, 'cm'), {
    x: 101,
    y: 202,
    z: -303,
  });

  // 100 distinct world seeds tested across reversed Worker schedules + GPU/particle/animation noise
  const distinctHashes = new Set();
  for (let i = 0; i < 100; i += 1) {
    const seed = `w8_b6_hundred_seed_matrix_${String(i).padStart(3, '0')}`;

    const canonicalRegion = simulateProceduralRegionBuild(seed, {
      workerOrder: ['terrain', 'settlement', 'population', 'economy', 'ecology'],
      reverseEntityWorkers: false,
      injectGpuAndAnimNoise: false,
      subMmJitter: 0,
      extraEncounterDraws: 0,
    });

    const noisyOutOfOrderRegion = simulateProceduralRegionBuild(seed, {
      workerOrder: ['ecology', 'population', 'terrain', 'economy', 'settlement'],
      reverseEntityWorkers: true,
      injectGpuAndAnimNoise: true,
      subMmJitter: 1e-9,
      extraEncounterDraws: 128,
      hostEncounterSecret: `host_secret_${i}`,
    });

    const hashA = computeLogicalRegionHash(canonicalRegion, { coordUnit: 'mm' });
    const hashB = computeLogicalRegionHash(noisyOutOfOrderRegion, { coordUnit: 'mm' });

    assert.equal(
      hashA,
      hashB,
      `Logical region hash mismatch on seed #${i} ("${seed}") under out-of-order Worker & GPU noise`
    );
    distinctHashes.add(hashA);
  }

  assert.equal(distinctHashes.size, 100, '100 distinct seeds must produce 100 distinct region hashes');

  // Verify inspectLogicalRegionHash strips transient GPU buffers cleanly
  const inspected = inspectLogicalRegionHash({
    regionId: 'test_reg',
    x: 10.5,
    vertices: new Float32Array([1, 2, 3]),
    particles: [{ a: 1 }],
    animFrame: 44,
  });
  assert.equal(inspected.canonicalData.x, 10500);
  assert.equal('vertices' in inspected.canonicalData, false);
  assert.equal('particles' in inspected.canonicalData, false);
  assert.equal('animFrame' in inspected.canonicalData, false);
});

test('W8-B6-03.5: RegionDeltaStore supports all 13 standard operation kinds + registered custom.*, monotonic revisions, hash chain, legacy replay, and unregistered rejection', () => {
  const worldId = createWorldId({ seed: 'delta-ops-world', createdAtMs: 1765692000000 });
  const actorId = createActorId('host_captain');
  const passportId = createPassportId({ publicKeyHint: 'host_pubkey_ed25519' });

  const store = new RegionDeltaStore({
    worldId,
    checkpointIntervalRevisions: 50,
  });

  const regionKey = {
    worldId,
    domainId: 0,
    floorId: 0,
    regionId: 'hearthstone_market_ward',
  };

  assert.equal(KNOWN_REGION_OPERATION_KINDS.length, 13);
  for (const k of KNOWN_REGION_OPERATION_KINDS) {
    assert.equal(isValidRegionOperationKind(k), true);
  }
  assert.equal(isValidRegionOperationKind('custom.windmill.gears_tuned'), true);
  assert.equal(isValidRegionOperationKind('invalid.op'), false);

  const sampleOps = [
    { kind: 'npc.schedule.changed', entityId: 'npc_baker_01', gameSeconds: 10, payload: { state: 'baking', targetPlot: 'plot_bakery' } },
    { kind: 'merchant.stock.changed', entityId: 'merch_iron_01', gameSeconds: 12, payload: { itemId: 'ingot_copper', remaining: 14 } },
    { kind: 'crop.harvested', entityId: 'crop_wheat_07', actorId, passportId, gameSeconds: 15, payload: { yieldCount: 4 } },
    { kind: 'plot.object.placed', entityId: 'obj_anvil_01', actorId, passportId, gameSeconds: 18, payload: { x: 12.4, y: 0, z: -4.2 } },
    { kind: 'plot.object.placed', entityId: 'obj_temp_crate', actorId, passportId, gameSeconds: 19, payload: { x: 1, y: 0, z: 1 } },
    { kind: 'plot.object.removed', entityId: 'obj_temp_crate', actorId, passportId, gameSeconds: 20, payload: {} },
    { kind: 'encounter.revealed', entityId: 'enc_ancient_well', gameSeconds: 25, payload: { tier: 'rare' } },
    { kind: 'encounter.resolved', entityId: 'enc_ancient_well', actorId, passportId, gameSeconds: 40, payload: { outcome: 'sealed' } },
    { kind: 'boss.defeated', entityId: 'boss_bellback_boar', actorId, passportId, gameSeconds: 55, payload: { partySize: 2 } },
    { kind: 'quest.branch.resolved', entityId: 'quest_harbor_ledger', actorId, passportId, gameSeconds: 60, payload: { branch: 'expose_smugglers' } },
    { kind: 'unique.reward.claimed', entityId: 'reward_first_charter_seal', actorId, passportId, gameSeconds: 62, payload: { holderPassportId: passportId } },
    { kind: 'settlement.prosperity.changed', entityId: 'stl_market_ward', gameSeconds: 70, payload: { score: 78, tier: 'thriving' } },
    { kind: 'world.flag.set', entityId: 'flag_harbor_gate_opened', gameSeconds: 75, payload: { value: true } },
    { kind: 'container.mutated', entityId: 'chest_guild_vault_01', actorId, passportId, gameSeconds: 80, payload: { slotsUsed: 5 } },
    { kind: 'custom.deepwell.mechanism.resolved', entityId: 'windmill_north', actorId, gameSeconds: 85, payload: { rpm: 24 } },
  ];

  const patches = [];
  for (let i = 0; i < sampleOps.length; i += 1) {
    const patch = store.appendOperation(regionKey, sampleOps[i], { timestampMs: 1000 + i * 100 });
    assert.equal(patch.fromRevision, i);
    assert.equal(patch.toRevision, i + 1);
    assert.notEqual(patch.baseHash, patch.resultHash);
    if (patches.length > 0) {
      assert.equal(patch.baseHash, patches[patches.length - 1].resultHash);
    }
    patches.push(patch);
  }

  const index = store.getRevisionIndex();
  const token = formatRegionKeyToken(regionKey);
  assert.deepEqual(parseRegionKeyToken(token), regionKey);
  assert.equal(index.schemaVersion, 1);
  assert.equal(index.worldId, worldId);
  assert.equal(index.entries[token].revision, sampleOps.length);

  // Full replay verification from revision 0 via RegionCheckpointManager
  const restored = store.checkpointManager.restoreAndVerifyRegionState({
    regionKey,
    trailingPatches: patches,
  });
  assert.equal(restored.revision, sampleOps.length);
  assert.equal(restored.stateHash, index.entries[token].stateHash);
  assert.equal('obj_temp_crate' in restored.snapshotData.plotObjects, false);
  assert.equal('obj_anvil_01' in restored.snapshotData.plotObjects, true);
  assert.equal(restored.snapshotData.worldFlags.flag_harbor_gate_opened, true);
  assert.equal(restored.snapshotData.encounters.enc_ancient_well.status, 'resolved');
  assert.equal(
    restored.snapshotData.customEntities['custom.deepwell.mechanism.resolved:windmill_north'].rpm,
    24
  );

  // Unregistered custom.* writes are rejected without mutating stored state
  const beforeRejectSnap = store.getRegionSnapshot(regionKey);
  assert.throws(
    () =>
      store.appendOperation(
        regionKey,
        { kind: 'custom.windmill.gears_tuned', entityId: 'windmill_north', actorId, gameSeconds: 90, payload: { rpm: 24 } },
        { timestampMs: 3000 }
      ),
    (err) =>
      err instanceof RangeError &&
      err.code === 'ERR_INVALID_REGION_OPERATION' &&
      err.reason === 'unsupported_region_operation' &&
      err.storage === 'world_systems_slice'
  );
  assert.deepEqual(store.getRegionSnapshot(regionKey), beforeRejectSnap);

  // Historical patches containing unregistered custom.* operations still replay cleanly
  const legacyOp = {
    opId: 'rop_legacy_windmill_gears_tuned',
    kind: 'custom.windmill.gears_tuned',
    entityId: 'windmill_north',
    actorId,
    revision: restored.revision + 1,
    gameSeconds: 90,
    payload: { rpm: 24 },
  };
  const legacySnapshot = applyRegionOperationToSnapshot(beforeRejectSnap.snapshotData, legacyOp);
  const legacyResultHash = computeRegionStateHash({
    regionKey,
    epoch: 0,
    revision: legacyOp.revision,
    snapshotData: legacySnapshot,
  });
  const legacyRestored = store.checkpointManager.restoreAndVerifyRegionState({
    regionKey,
    trailingPatches: [
      ...patches,
      {
        worldId,
        domainId: 0,
        floorId: 0,
        regionId: regionKey.regionId,
        epoch: 0,
        baseHash: restored.stateHash,
        fromRevision: restored.revision,
        toRevision: legacyOp.revision,
        operations: [legacyOp],
        resultHash: legacyResultHash,
      },
    ],
  });
  assert.equal(legacyRestored.revision, legacyOp.revision);
  assert.equal(legacyRestored.stateHash, legacyResultHash);
  assert.equal(
    legacyRestored.snapshotData.customEntities['custom.windmill.gears_tuned:windmill_north'].rpm,
    24
  );
});

test('W8-B6-03.6: 4-peer partitioned subscription filtering enforces zero cross-region leakage and omitsFullDomainBundle=true', () => {
  const worldId = createWorldId({ seed: 'four-player-partition-world', createdAtMs: 1765693000000 });
  const store = new RegionDeltaStore({ worldId });

  const farmRegion = { worldId, domainId: 0, floorId: 0, regionId: 'sunlit_farm' };
  const harborRegion = { worldId, domainId: 0, floorId: 0, regionId: 'freeport_harbor' };
  const deepwellRegion = { worldId, domainId: 2, floorId: 12, regionId: 'deepwell_stratum_12' };
  const ridgeRegion = { worldId, domainId: 0, floorId: 0, regionId: 'copper_ridge' };

  const peerFarm = createPeerId('session_farm');
  const peerHarbor = createPeerId('session_harbor');
  const peerDeepwell = createPeerId('session_deepwell');
  const peerRidge = createPeerId('session_ridge');

  assert.deepEqual(REGION_SUBSCRIPTION_PRIORITIES, ['active', 'adjacent', 'party_watch']);

  // Peer 1: only in sunlit_farm
  store.subscribePeer({ peerId: peerFarm, regionKey: farmRegion, priority: 'active' });

  // Peer 2: active in freeport_harbor + adjacent watch on sunlit_farm
  store.setPeerSubscriptions(peerHarbor, [
    { regionKey: farmRegion, priority: 'adjacent' },
    { regionKey: harborRegion, priority: 'active' },
  ]);

  // Peer 3: isolated down in deepwell_stratum_12
  store.subscribePeer({ peerId: peerDeepwell, regionKey: deepwellRegion, priority: 'active' });

  // Peer 4: active in copper_ridge + party_watch on teammate in deepwell_stratum_12
  store.setPeerSubscriptions(peerRidge, [
    { regionKey: deepwellRegion, priority: 'party_watch' },
    { regionKey: ridgeRegion, priority: 'active' },
  ]);

  // Mutate sunlit_farm (2 crops harvested) and freeport_harbor (1 merchant stock update)
  store.appendOperations(farmRegion, [
    { kind: 'crop.harvested', entityId: 'turnip_01', gameSeconds: 10, payload: { count: 3 } },
    { kind: 'crop.harvested', entityId: 'turnip_02', gameSeconds: 11, payload: { count: 2 } },
  ]);
  store.appendOperation(harborRegion, {
    kind: 'merchant.stock.changed',
    entityId: 'dock_trader',
    gameSeconds: 12,
    payload: { ropeBundles: 9 },
  });

  store.ackPeerCommandSeq(peerDeepwell, 7);

  // Deepwell peer MUST receive 0 patches from farm or harbor!
  const deepwellFrame1 = store.buildDeltaSyncFrameForPeer(peerDeepwell, {
    hostTimeSec: 12.5,
    worldClockSeconds: 420,
    autoAdvanceAck: true,
  });
  assert.equal(deepwellFrame1.protocolVersion, REGION_DELTA_PROTOCOL_VERSION);
  assert.equal(deepwellFrame1.omitsFullDomainBundle, true);
  assert.equal(deepwellFrame1.targetPeerId, peerDeepwell);
  assert.equal(deepwellFrame1.regionPatches.length, 0);
  assert.equal(deepwellFrame1.ackedCommandSeqByPeer[peerDeepwell], 7);

  // Harbor peer receives both active (freeport_harbor) and adjacent (sunlit_farm), ordered by priority ('active' first)
  const harborFrame = store.buildDeltaSyncFrameForPeer(peerHarbor, { autoAdvanceAck: true });
  assert.equal(harborFrame.omitsFullDomainBundle, true);
  assert.equal(harborFrame.regionPatches.length, 2);
  assert.equal(harborFrame.regionPatches[0].regionId, 'freeport_harbor');
  assert.equal(harborFrame.regionPatches[1].regionId, 'sunlit_farm');

  // Subsequent frame with no new mutations must emit 0 patches
  const harborFrameEmpty = store.buildDeltaSyncFrameForPeer(peerHarbor, { autoAdvanceAck: true });
  assert.equal(harborFrameEmpty.regionPatches.length, 0);

  // Farm peer already acked rev 1 mid-batch -> must slice batch patch cleanly from rev 1 -> 2!
  store.ackPeerRegionRevision(peerFarm, farmRegion, 1);
  const farmSlicedFrame = store.buildDeltaSyncFrameForPeer(peerFarm, { autoAdvanceAck: true });
  assert.equal(farmSlicedFrame.regionPatches.length, 1);
  assert.equal(farmSlicedFrame.regionPatches[0].fromRevision, 1);
  assert.equal(farmSlicedFrame.regionPatches[0].toRevision, 2);
  assert.equal(farmSlicedFrame.regionPatches[0].operations.length, 1);
  assert.equal(farmSlicedFrame.regionPatches[0].operations[0].entityId, 'turnip_02');

  // Now mutate deepwell_stratum_12 -> only Peer 3 (active) and Peer 4 (party_watch) receive it
  store.appendOperation(deepwellRegion, {
    kind: 'boss.defeated',
    entityId: 'glass_ray_matriarch',
    gameSeconds: 30,
    payload: { floorCleared: 12 },
  });

  assert.equal(store.buildDeltaSyncFrameForPeer(peerFarm).regionPatches.length, 0);
  assert.equal(store.buildDeltaSyncFrameForPeer(peerHarbor).regionPatches.length, 0);
  assert.equal(store.buildDeltaSyncFrameForPeer(peerDeepwell).regionPatches.length, 1);
  assert.equal(store.buildDeltaSyncFrameForPeer(peerRidge).regionPatches.length, 1);
});

test('W8-B6-03.7: Participant-scoped operation redaction preserves payload privacy AND region stateHash continuity', () => {
  const worldId = createWorldId({ seed: 'redaction-commitment-world', createdAtMs: 1765694000000 });
  const store = new RegionDeltaStore({ worldId });
  const regionKey = { worldId, domainId: 1, floorId: 0, regionId: 'whispering_ruins' };

  const peerAlice = createPeerId('alice_conn');
  const passportAlice = createPassportId({ publicKeyHint: 'alice_ed25519' });
  const peerBob = createPeerId('bob_conn');
  const passportBob = createPassportId({ publicKeyHint: 'bob_ed25519' });

  store.subscribePeer({ peerId: peerAlice, passportId: passportAlice, regionKey, priority: 'active' });
  store.subscribePeer({ peerId: peerBob, passportId: passportBob, regionKey, priority: 'active' });

  // Public operation visible to everyone
  store.appendOperation(regionKey, {
    kind: 'world.flag.set',
    entityId: 'ruins_obelisk_lit',
    gameSeconds: 10,
    payload: { value: true },
  });

  // Alice-private personal clue operation in the same shared region
  store.appendOperation(regionKey, {
    kind: 'encounter.revealed',
    entityId: 'enc_hidden_heirloom_cache',
    passportId: passportAlice,
    participantPassportIds: [passportAlice],
    redactedForNonParticipants: true,
    gameSeconds: 14,
    payload: {
      secretVaultCoords: { x: 142.5, z: -88.25 },
      passphrase: 'cinder_remembers_the_anvil',
    },
  });

  const aliceFrame = store.buildDeltaSyncFrameForPeer(peerAlice, { autoAdvanceAck: true });
  const bobFrame = store.buildDeltaSyncFrameForPeer(peerBob, { autoAdvanceAck: true });

  assert.equal(aliceFrame.regionPatches.length, 2);
  assert.equal(bobFrame.regionPatches.length, 2);

  const aliceSecretOp = aliceFrame.regionPatches[1].operations[0];
  const bobRedactedOp = bobFrame.regionPatches[1].operations[0];

  // Alice receives full private coordinates & passphrase
  assert.equal(aliceSecretOp.payload.passphrase, 'cinder_remembers_the_anvil');
  assert.equal(aliceSecretOp.payload.__redacted, undefined);

  // Bob receives ONLY commitment digest — zero secret coordinates or passphrase leaked
  assert.equal(bobRedactedOp.payload.__redacted, true);
  assert.match(bobRedactedOp.payload.commitment, /^pcommit_[0-9a-f]{32}$/);
  assert.equal('passphrase' in bobRedactedOp.payload, false);
  assert.equal('secretVaultCoords' in bobRedactedOp.payload, false);

  // Crucially, BOTH Alice and Bob independently verify the exact same authoritative hash chain!
  const aliceRestored = store.checkpointManager.restoreAndVerifyRegionState({
    regionKey,
    trailingPatches: aliceFrame.regionPatches,
  });
  const bobRestored = store.checkpointManager.restoreAndVerifyRegionState({
    regionKey,
    trailingPatches: bobFrame.regionPatches,
  });

  const authoritativeSnap = store.getRegionSnapshot(regionKey);
  assert.equal(aliceRestored.stateHash, authoritativeSnap.stateHash);
  assert.equal(bobRestored.stateHash, authoritativeSnap.stateHash);
});

test('W8-B6-03.8: Periodic checkpoint compaction, dual byte/time rolling eviction, and reconnect catch-up (delta_log_replay vs checkpoint_plus_deltas)', () => {
  let clockMs = 1765695000000;
  const worldId = createWorldId({ seed: 'rolling-catchup-world', createdAtMs: clockMs });

  const store = new RegionDeltaStore({
    worldId,
    checkpointIntervalRevisions: 5,
    maxLogBytesPerRegion: 2400, // Tight byte budget to trigger rolling byte-cap eviction
    maxLogAgeMsPerRegion: 60_000, // 60s rolling age cap
    maxPatchesPerRegion: 8,
    nowMs: () => clockMs,
  });

  const townRegion = { worldId, domainId: 0, floorId: 0, regionId: 'oakbridge_town' };
  const mineRegion = { worldId, domainId: 0, floorId: 1, regionId: 'copper_seam_01' };
  const tokenTown = formatRegionKeyToken(townRegion);
  const tokenMine = formatRegionKeyToken(mineRegion);

  const peerReconnector = createPeerId('reconnecting_guest');
  const passportReconnector = createPassportId({ publicKeyHint: 'reconnector_ed25519' });

  // 1. Short disconnect case on mineRegion (3 patches, well within retained log)
  for (let i = 1; i <= 3; i += 1) {
    clockMs += 1000;
    store.appendOperation(mineRegion, {
      kind: 'container.mutated',
      entityId: 'ore_cart_01',
      gameSeconds: i * 5,
      payload: { copperOreCount: i * 10 },
    });
  }

  const shortCatchup = store.buildReconnectCatchupEnvelope({
    peerId: peerReconnector,
    passportId: passportReconnector,
    clientRevisions: { [tokenMine]: 1 },
  });
  assert.equal(shortCatchup.mode, 'delta_log_replay');
  assert.equal(shortCatchup.checkpoints.length, 0);
  assert.equal(shortCatchup.trailingPatches.length, 2);
  assert.equal(shortCatchup.trailingPatches[0].fromRevision, 1);
  assert.equal(shortCatchup.trailingPatches[1].toRevision, 3);

  // 2. Long disconnect case on townRegion: 18 updates on overlapping entities (compacting churn)
  // triggers periodic checkpoints (at rev 5, 10, 15) and rolling byte/count eviction of early patches
  for (let rev = 1; rev <= 18; rev += 1) {
    clockMs += 2000;
    store.appendOperation(townRegion, {
      kind: 'merchant.stock.changed',
      entityId: `stall_${rev % 3}`,
      gameSeconds: 100 + rev,
      payload: {
        breadLoaves: 50 - rev,
        note: 'freshly_baked_batch',
      },
    });
  }

  const townSnap = store.getRegionSnapshot(townRegion);
  assert.equal(townSnap.revision, 18);
  assert.ok(townSnap.earliestLogFromRevision > 2, 'Early patches must be evicted by rolling cap');
  assert.ok(townSnap.retainedLogBytes <= 2400);

  // Client reconnecting from old revision 2 (behind rolling log floor) MUST get checkpoint_plus_deltas
  const longCatchup = store.buildReconnectCatchupEnvelope({
    peerId: peerReconnector,
    passportId: passportReconnector,
    clientRevisions: {
      [tokenTown]: 2,
      [tokenMine]: 1,
    },
  });

  assert.equal(longCatchup.mode, 'checkpoint_plus_deltas');
  assert.equal(longCatchup.checkpoints.length, 1);
  assert.equal(longCatchup.checkpoints[0].regionKey.regionId, 'oakbridge_town');
  assert.equal(longCatchup.checkpoints[0].revision, 15);

  const townTrailing = longCatchup.trailingPatches.filter(
    (p) => p.regionId === 'oakbridge_town'
  );
  assert.equal(townTrailing.length, 3); // revisions 15->16, 16->17, 17->18

  const restoredTown = store.checkpointManager.restoreAndVerifyRegionState({
    checkpoint: longCatchup.checkpoints[0],
    trailingPatches: townTrailing,
  });
  assert.equal(restoredTown.revision, 18);
  assert.equal(restoredTown.stateHash, townSnap.stateHash);
  assert.deepEqual(
    restoredTown.snapshotData,
    canonicalizeLogicalRegionData(townSnap.snapshotData)
  );

  // 3. Time-age rolling eviction (`maxLogAgeMsPerRegion`) before periodic checkpoint cadence
  clockMs += 120_000; // Advance 2 minutes (> 60s age cap)
  store.pruneExpiredLogs(clockMs);

  // Append 2 fresh operations on mineRegion after age eviction auto-checkpointed rev 3
  clockMs += 1000;
  store.appendOperation(mineRegion, {
    kind: 'world.flag.set',
    entityId: 'mine_lift_powered',
    gameSeconds: 500,
    payload: { value: true },
  });
  clockMs += 1000;
  store.appendOperation(mineRegion, {
    kind: 'container.mutated',
    entityId: 'ore_cart_01',
    gameSeconds: 505,
    payload: { copperOreCount: 99 },
  });

  const mineAfterAgePrune = store.getRegionSnapshot(mineRegion);
  assert.equal(mineAfterAgePrune.revision, 5);
  assert.equal(mineAfterAgePrune.earliestLogFromRevision, 3);

  const ageEvictedCatchup = store.buildReconnectCatchupEnvelope({
    peerId: peerReconnector,
    passportId: passportReconnector,
    clientRevisions: { [tokenMine]: 0 },
  });
  assert.equal(ageEvictedCatchup.mode, 'checkpoint_plus_deltas');
  assert.equal(ageEvictedCatchup.checkpoints.length, 1);
  assert.equal(ageEvictedCatchup.checkpoints[0].revision, 3);
  assert.equal(ageEvictedCatchup.trailingPatches.length, 2);

  const restoredMine = store.checkpointManager.restoreAndVerifyRegionState({
    checkpoint: ageEvictedCatchup.checkpoints[0],
    trailingPatches: ageEvictedCatchup.trailingPatches,
  });
  assert.equal(restoredMine.revision, 5);
  assert.equal(restoredMine.stateHash, mineAfterAgePrune.stateHash);
  assert.equal(restoredMine.snapshotData.containers.ore_cart_01.copperOreCount, 99);
  assert.equal(restoredMine.snapshotData.worldFlags.mine_lift_powered, true);
});

test('W8-B6-03.9: Tamper and sequence-gap detection + static acyclic ESM dependency audit', () => {
  const worldId = createWorldId({ seed: 'tamper-guard-world', createdAtMs: 1765696000000 });
  const store = new RegionDeltaStore({ worldId });
  const regionKey = { worldId, domainId: 0, floorId: 0, regionId: 'watchtower_hill' };

  const p1 = store.appendOperation(regionKey, {
    kind: 'world.flag.set',
    entityId: 'beacon_lit',
    gameSeconds: 5,
    payload: { value: true },
  });
  const p2 = store.appendOperation(regionKey, {
    kind: 'settlement.prosperity.changed',
    entityId: 'stl_watchtower',
    gameSeconds: 10,
    payload: { score: 60 },
  });

  // Gap detection (skipping p1)
  assert.throws(
    () =>
      store.checkpointManager.restoreAndVerifyRegionState({
        regionKey,
        trailingPatches: [p2],
      }),
    (err) => err && err.code === 'ERR_PATCH_REVISION_GAP'
  );

  // Tampered payload detection (`resultHash` mismatch)
  const tamperedP1 = {
    ...p1,
    operations: [
      {
        ...p1.operations[0],
        payload: { value: false },
      },
    ],
  };
  assert.throws(
    () =>
      store.checkpointManager.restoreAndVerifyRegionState({
        regionKey,
        trailingPatches: [tamperedP1],
      }),
    (err) => err && err.code === 'ERR_PATCH_RESULT_HASH_MISMATCH'
  );

  // Tampered checkpoint stateHash detection
  const chk = store.createRegionCheckpoint(regionKey);
  assert.throws(
    () =>
      store.checkpointManager.restoreAndVerifyRegionState({
        checkpoint: { ...chk, stateHash: 'rhash_v1_00000000000000000000000000000000' },
        trailingPatches: [],
      }),
    (err) => err && err.code === 'ERR_CHECKPOINT_HASH_MISMATCH'
  );

  // Static import DAG check: ensure zero circular imports and zero Three.js/DOM dependencies
  const moduleFiles = [
    'src/world/generation/WorldRngStreams.js',
    'src/world/generation/DeterministicWorldHasher.js',
    'src/world/generation/index.js',
    'src/world/regions/RegionCheckpointManager.js',
    'src/world/regions/RegionDeltaStore.js',
    'src/world/regions/index.js',
  ];

  const graph = new Map();
  for (const relPath of moduleFiles) {
    const absPath = path.join(REPO_ROOT, relPath);
    const src = fs.readFileSync(absPath, 'utf8');
    assert.doesNotMatch(src, /from\s+['"]three['"]/, `${relPath} must remain pure isomorphic ESM without Three.js`);
    assert.doesNotMatch(src, /\b(window|document)\./, `${relPath} must not touch browser DOM globals`);

    const deps = [];
    const importRegex = /from\s+['"]([^'"]+)['"]/g;
    let m;
    while ((m = importRegex.exec(src)) !== null) {
      const spec = m[1];
      if (spec.startsWith('.')) {
        const resolved = path.relative(REPO_ROOT, path.resolve(path.dirname(absPath), spec));
        deps.push(resolved);
      }
    }
    graph.set(relPath, deps);
  }

  // DFS cycle detection across our created modules
  const visiting = new Set();
  const visited = new Set();
  function visit(node) {
    if (visited.has(node)) return;
    assert.equal(visiting.has(node), false, `Circular import detected involving ${node}`);
    visiting.add(node);
    for (const dep of graph.get(node) || []) {
      if (graph.has(dep)) {
        visit(dep);
      }
    }
    visiting.delete(node);
    visited.add(node);
  }
  for (const mod of moduleFiles) {
    visit(mod);
  }
});
