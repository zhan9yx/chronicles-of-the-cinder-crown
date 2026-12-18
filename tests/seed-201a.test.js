import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { computeDeterministicHash128 } from '../src/core/IdentityIds.js';
import {
  WORLD_RNG_SCHEMA_VERSION,
  WORLD_RNG_STREAM_NAMES,
  ENCOUNTER_VISIBILITY_MODES,
  deriveRegionSeed,
  deriveStreamSeed,
  createRegionRngStreams,
} from '../src/world/generation/WorldRngStreams.js';
import {
  DEFAULT_BASE_RATE,
  COMBAT_ROUND_SECONDS,
  SECONDS_PER_DAY,
  deriveCalendarDate,
  countCrossedMinutes,
  countCrossedHours,
  countCrossedDays,
  countCrossedDailyThreshold,
  countCrossedPeriodicInterval,
} from '../src/time/CalendarRules.js';
import { CombatClockController } from '../src/combat/hybrid/CombatClockController.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '..');
const FIXTURE_PATH = path.join(REPO_ROOT, 'rust', 'seed_core', 'fixtures', 'native', '201a.json');
const BASELINE_SHA = '2e846ab1bcd066e41c79bf5fa11d552bdb4d6d75';

function sha256Hex(text) {
  return crypto.createHash('sha256').update(text, 'utf8').digest('hex');
}

function stepRational60Hz(steps, baseRate = DEFAULT_BASE_RATE) {
  const dtNum = 1;
  const dtDen = 60;
  let elapsedSec = 0;
  let elapsedRemNum = 0;
  let calendarSec = 0;
  let calendarRemNum = 0;
  let tick = 0;

  for (let i = 0; i < steps; i += 1) {
    const nextNum = elapsedRemNum + dtNum;
    elapsedSec += Math.floor(nextNum / dtDen);
    elapsedRemNum = nextNum % dtDen;

    const calNum = calendarRemNum + dtNum * baseRate;
    calendarSec += Math.floor(calNum / dtDen);
    calendarRemNum = calNum % dtDen;

    tick += 1;
  }

  return {
    tick,
    dtNum,
    dtDen,
    elapsedSec,
    elapsedRemNum,
    calendarSec,
    calendarRemNum,
  };
}

export function record201aFixture() {
  const cases = [];

  // 1. hash128 vectors
  const hashInputs = [
    '',
    'cinder:region_seed:v1',
    'alpha-001|beta/gamma delta',
    'cinder:seed:ash_harbor_01',
    'cinder:utf8:烬冠之门:201A',
  ];
  cases.push({
    caseId: 'hash128_vectors',
    input: { texts: hashInputs },
    expected: {
      digests: hashInputs.map((text) => computeDeterministicHash128(text)),
    },
    observation: 'computeDeterministicHash128 from src/core/IdentityIds.js',
  });

  // 2. Region & 6-stream seed derivation (ASCII + percent-encoded UTF-8 + host secret isolation)
  const regionA = {
    worldSeed: 'cinder_seed_201a',
    generatorVersion: 1,
    domainId: 0,
    floorId: 0,
    regionId: 'ash_harbor_01',
  };
  const regionB = {
    worldSeed: 'world seed/烬冠 02',
    generatorVersion: 2,
    domainId: -1,
    floorId: 3,
    regionId: 'deep well/层3',
  };
  const regionSeedA = deriveRegionSeed(regionA);
  const regionSeedB = deriveRegionSeed(regionB);
  const publicStreamSeedsA = {};
  const secretStreamSeedsA = {};
  for (const name of WORLD_RNG_STREAM_NAMES) {
    publicStreamSeedsA[name] = deriveStreamSeed(regionSeedA, name);
    secretStreamSeedsA[name] = deriveStreamSeed(regionSeedA, name, {
      hostEncounterSecret: 'host_secret_201a_key',
    });
  }
  cases.push({
    caseId: 'region_and_stream_seeds',
    input: {
      regionA,
      regionB,
      hostEncounterSecret: 'host_secret_201a_key',
    },
    expected: {
      regionSeedA,
      regionSeedB,
      publicStreamSeedsA,
      secretStreamSeedsA,
    },
    observation: 'deriveRegionSeed + deriveStreamSeed with host secret isolated to encounter stream',
  });

  // 3. Stream warmup state + first 8 u32 + 4 f64 + 4 nextInt per stream
  const bundleA = createRegionRngStreams(regionA);
  const streamVectors = {};
  for (const name of WORLD_RNG_STREAM_NAMES) {
    const stream = bundleA.getStream(name);
    const initialLanes = Array.from(stream.getState().lanes);
    const u32Draws = [];
    for (let i = 0; i < 8; i += 1) {
      u32Draws.push(stream.nextUint32());
    }
    const f64Draws = [];
    for (let i = 0; i < 4; i += 1) {
      f64Draws.push(stream.nextFloat());
    }
    const intDraws = [];
    for (let i = 0; i < 4; i += 1) {
      intDraws.push(stream.nextInt(-50, 50));
    }
    streamVectors[name] = {
      seedString: stream.seedString,
      initialLanes,
      u32Draws,
      f64Draws,
      intDraws,
      finalDrawCount: stream.drawCount,
    };
  }
  cases.push({
    caseId: 'stream_init_and_draws',
    input: { region: regionA },
    expected: {
      schemaVersion: WORLD_RNG_SCHEMA_VERSION,
      regionSeed: bundleA.regionSeed,
      streams: streamVectors,
    },
    observation: '16-round sfc32 warmup lanes and deterministic draws for all 6 streams',
  });

  // 4. Fork non-consuming and order-invariant
  const forkBundle1 = createRegionRngStreams(regionA);
  const popParent1 = forkBundle1.population;
  const parentLanesBefore = Array.from(popParent1.getState().lanes);
  const childAlpha1 = popParent1.fork('npc_alpha_01');
  const childBeta1 = popParent1.fork('npc_beta_02');
  const alphaDraws1 = Array.from({ length: 6 }, () => childAlpha1.nextUint32());
  const betaDraws1 = Array.from({ length: 6 }, () => childBeta1.nextUint32());
  const parentDrawCountAfterFork = popParent1.drawCount;
  const parentNextAfterFork = popParent1.nextUint32();

  const forkBundle2 = createRegionRngStreams(regionA);
  const popParent2 = forkBundle2.population;
  const childBeta2 = popParent2.fork('npc_beta_02');
  const childAlpha2 = popParent2.fork('npc_alpha_01');
  const betaDraws2 = Array.from({ length: 6 }, () => childBeta2.nextUint32());
  const alphaDraws2 = Array.from({ length: 6 }, () => childAlpha2.nextUint32());
  const parentNextReversed = popParent2.nextUint32();

  assert.deepEqual(alphaDraws1, alphaDraws2);
  assert.deepEqual(betaDraws1, betaDraws2);
  assert.equal(parentNextAfterFork, parentNextReversed);

  cases.push({
    caseId: 'fork_non_consuming_and_order_invariant',
    input: {
      region: regionA,
      parentStream: 'population',
      subKeys: ['npc_alpha_01', 'npc_beta_02'],
    },
    expected: {
      parentLanesBefore,
      parentDrawCountAfterFork,
      parentNextAfterFork,
      alphaSeed: childAlpha1.seedString,
      betaSeed: childBeta1.seedString,
      alphaDraws: alphaDraws1,
      betaDraws: betaDraws1,
    },
    observation: 'fork(subKey) never mutates or consumes parent stream regardless of fork order',
  });

  // 5. Six-stream isolation: draw 100,000 extra values from terrain + child fork
  const isoBaseline = createRegionRngStreams(regionA);
  const isoStressed = createRegionRngStreams(regionA);

  const stressChild = isoStressed.forkEntityStream('terrain', 'stress_chunk_001');
  for (let i = 0; i < 1000; i += 1) {
    stressChild.nextUint32();
  }
  for (let i = 0; i < 100_000; i += 1) {
    isoStressed.terrain.nextUint32();
  }
  const terrainAfter100k = isoStressed.terrain.nextUint32();

  const otherStreamsBaseline = {};
  const otherStreamsStressed = {};
  for (const name of WORLD_RNG_STREAM_NAMES) {
    if (name === 'terrain') continue;
    otherStreamsBaseline[name] = Array.from({ length: 6 }, () => isoBaseline.getStream(name).nextUint32());
    otherStreamsStressed[name] = Array.from({ length: 6 }, () => isoStressed.getStream(name).nextUint32());
    assert.deepEqual(otherStreamsStressed[name], otherStreamsBaseline[name]);
  }
  cases.push({
    caseId: 'six_stream_isolation_100k',
    input: {
      region: regionA,
      extraTerrainDraws: 100_000,
    },
    expected: {
      terrainDrawCountAfterNext: isoStressed.terrain.drawCount,
      terrainAfter100k,
      otherStreams: otherStreamsBaseline,
    },
    observation: '100,000 extra terrain draws leave remaining 5 streams bit-identical',
  });

  // 6. Pause and rollback parity
  const rbBundle = createRegionRngStreams(regionA);
  const econ = rbBundle.economy;
  for (let i = 0; i < 12; i += 1) {
    econ.nextUint32();
  }
  const snapshot = econ.getState();
  const expectedAfterRestore = Array.from({ length: 6 }, () => econ.nextUint32());
  for (let i = 0; i < 50; i += 1) {
    econ.nextUint32();
  }
  econ.restoreState(snapshot);
  const actualAfterRestore = Array.from({ length: 6 }, () => econ.nextUint32());
  assert.deepEqual(actualAfterRestore, expectedAfterRestore);

  cases.push({
    caseId: 'pause_and_rollback_parity',
    input: {
      region: regionA,
      stream: 'economy',
      preDraws: 12,
      speculativeDraws: 50,
    },
    expected: {
      snapshotLanes: Array.from(snapshot.lanes),
      snapshotDrawCount: snapshot.drawCount,
      drawsAfterRestore: expectedAfterRestore,
      finalDrawCount: econ.drawCount,
    },
    observation: 'restoreState yields bit-identical next draws after speculative advance',
  });

  // 7. Rational 60Hz clock exact 1-second & 60-second accumulation
  const step60 = stepRational60Hz(60, DEFAULT_BASE_RATE);
  const step3600 = stepRational60Hz(3600, DEFAULT_BASE_RATE);
  assert.equal(step60.elapsedSec, 1);
  assert.equal(step60.elapsedRemNum, 0);
  assert.equal(step60.calendarSec, DEFAULT_BASE_RATE);

  cases.push({
    caseId: 'rational_clock_60hz_exact_second',
    input: {
      dtNum: 1,
      dtDen: 60,
      baseRate: DEFAULT_BASE_RATE,
      stepsA: 60,
      stepsB: 3600,
    },
    expected: {
      after60Steps: step60,
      after3600Steps: step3600,
    },
    observation: '60 steps at 1/60 s equal exactly 1 real second and 60 calendar seconds',
  });

  // 8. CalendarRules projection and boundary crossing
  const calSamples = [
    { totalGameSeconds: 0, epochDay: 0, calendarId: 'cinder_imperial' },
    { totalGameSeconds: 5 * 3600, epochDay: 0, calendarId: 'cinder_imperial' },
    { totalGameSeconds: 12 * 3600 + 34 * 60 + 56, epochDay: 6, calendarId: 'cinder_imperial' },
    { totalGameSeconds: 7 * SECONDS_PER_DAY + 17 * 3600 + 30, epochDay: 0, calendarId: 'cinder_imperial' },
    { totalGameSeconds: 28 * SECONDS_PER_DAY + 21 * 3600, epochDay: 0, calendarId: 'cinder_imperial' },
    { totalGameSeconds: 30 * SECONDS_PER_DAY + 19 * 3600, epochDay: 5, calendarId: 'cinder_standard_30d' },
  ];
  const calDates = calSamples.map((s) =>
    deriveCalendarDate(s.totalGameSeconds, s.epochDay, s.calendarId)
  );
  const boundaries = {
    minutes_59_to_120: countCrossedMinutes(59, 120),
    hours_3599_to_7200: countCrossedHours(3599, 7200),
    days_79200_to_108000: countCrossedDays(79200, 108000),
    dailyThreshold_0800: countCrossedDailyThreshold(28799, 28800 + SECONDS_PER_DAY, 28800),
    periodic_6s_anchor_10: countCrossedPeriodicInterval(10, 46, COMBAT_ROUND_SECONDS, 10),
  };
  cases.push({
    caseId: 'calendar_rules_projection_and_boundaries',
    input: {
      samples: calSamples,
      combatRoundSeconds: COMBAT_ROUND_SECONDS,
    },
    expected: {
      dates: calDates,
      boundaries,
    },
    observation: 'deriveCalendarDate and boundary counters from src/time/CalendarRules.js',
  });

  // 9. CombatClockController modes, active pause 0.05x, planning freeze, remainder, round crossing
  const cc = new CombatClockController({ mode: 'REALTIME' });
  const unauthAttempt = cc.setMode('ACTIVE_PAUSE', false);
  const authActivePause = cc.setMode('ACTIVE_PAUSE', true);
  const frozenStep = cc.advance(1000, { planning: true });
  let apLast = null;
  for (let i = 0; i < 60; i += 1) {
    apLast = cc.advance(1000 / 60, { planning: false });
  }
  const apSimAfter1s = cc.simMs;
  const apRoundStep = cc.advance(120_000, { planning: false });

  const ccTurn = new CombatClockController({ mode: 'REALTIME' });
  ccTurn.setMode('TURN_BASED', true);
  const tbFrozen = ccTurn.advance(500, { planning: true, speed: 2.0 });
  const tbFast = ccTurn.advance(3000, { planning: false, speed: 5.0 }); // clamped to 2.5 => 7500ms => 1 round

  cases.push({
    caseId: 'combat_clock_modes_and_dilation',
    input: {
      activePauseStepsAt60Hz: 60,
      activePauseLongMs: 120_000,
      turnBasedMs: 3000,
      turnBasedRequestedSpeed: 5.0,
    },
    expected: {
      unauthOk: unauthAttempt.ok,
      unauthCode: unauthAttempt.code,
      authActivePauseOk: authActivePause.ok,
      frozenDtMs: frozenStep.dtMs,
      activePauseSimAfter1s: apSimAfter1s,
      activePauseLastDtMs: apLast.dtMs,
      activePauseLongSimMs: apRoundStep.simMs,
      activePauseLongRoundsCrossed: apRoundStep.roundsCrossed,
      turnBasedFrozenDtMs: tbFrozen.dtMs,
      turnBasedFastSimMs: tbFast.simMs,
      turnBasedFastRoundsCrossed: tbFast.roundsCrossed,
    },
    observation: 'CombatClockController from src/combat/hybrid/CombatClockController.js',
  });

  return {
    baselineSha: BASELINE_SHA,
    module: '201a_clock_rng_kernel',
    source: 'js_oracle',
    version: 1,
    status: 'verified',
    cases,
  };
}

export function verifyFixtureMatchesOracle(fixtureObj) {
  const fresh = record201aFixture();
  assert.equal(fixtureObj.module, fresh.module);
  assert.equal(fixtureObj.version, fresh.version);
  assert.equal(fixtureObj.cases.length, fresh.cases.length);
  for (let i = 0; i < fresh.cases.length; i += 1) {
    assert.equal(fixtureObj.cases[i].caseId, fresh.cases[i].caseId);
    assert.deepEqual(
      fixtureObj.cases[i].expected,
      fresh.cases[i].expected,
      `Mismatch in case ${fresh.cases[i].caseId}`
    );
  }
}

if (process.env.SEED_RECORD_201A === '1') {
  const payload = `${JSON.stringify(record201aFixture(), null, 2)}\n`;
  fs.mkdirSync(path.dirname(FIXTURE_PATH), { recursive: true });
  fs.writeFileSync(FIXTURE_PATH, payload, 'utf8');
}

test('201A double-record produces identical SHA-256 and matches committed native fixture', () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'seed-201a-'));
  try {
    const rec1 = `${JSON.stringify(record201aFixture(), null, 2)}\n`;
    const rec2 = `${JSON.stringify(record201aFixture(), null, 2)}\n`;
    const p1 = path.join(tmpDir, 'rec1.json');
    const p2 = path.join(tmpDir, 'rec2.json');
    fs.writeFileSync(p1, rec1, 'utf8');
    fs.writeFileSync(p2, rec2, 'utf8');

    const h1 = sha256Hex(fs.readFileSync(p1, 'utf8'));
    const h2 = sha256Hex(fs.readFileSync(p2, 'utf8'));
    assert.equal(h1, h2, 'double-record SHA-256 must match 100%');

    assert.equal(fs.existsSync(FIXTURE_PATH), true, 'fixtures/native/201a.json must exist');
    const committedText = fs.readFileSync(FIXTURE_PATH, 'utf8');
    assert.equal(sha256Hex(committedText), h1, 'committed 201a.json must match fresh oracle recording');

    const parsed = JSON.parse(committedText);
    verifyFixtureMatchesOracle(parsed);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('201A 6-stream isolation: 100,000 extra draws on terrain do not perturb remaining 5 streams', () => {
  const region = {
    worldSeed: 'cinder_seed_201a',
    generatorVersion: 1,
    domainId: 0,
    floorId: 0,
    regionId: 'ash_harbor_01',
  };
  const a = createRegionRngStreams(region);
  const b = createRegionRngStreams(region);

  for (let i = 0; i < 100_000; i += 1) {
    b.terrain.nextUint32();
  }
  const forked = b.population.fork('entity_worker_late');
  for (let i = 0; i < 1000; i += 1) {
    forked.nextUint32();
  }
  assert.equal(b.population.drawCount, 0, 'fork must not consume parent stream');

  for (const name of WORLD_RNG_STREAM_NAMES) {
    if (name === 'terrain') continue;
    for (let k = 0; k < 10; k += 1) {
      assert.equal(b.getStream(name).nextUint32(), a.getStream(name).nextUint32());
    }
  }
});

test('201A guest-redacted encounter stream rejects draws while other 5 streams stay accessible', () => {
  const guest = createRegionRngStreams(
    { worldSeed: 'cinder_seed_201a', regionId: 'ash_harbor_01' },
    { encounterVisibility: ENCOUNTER_VISIBILITY_MODES.GUEST_REDACTED }
  );
  assert.equal(typeof guest.terrain.nextUint32(), 'number');
  assert.throws(
    () => guest.encounter.nextUint32(),
    (err) => err && err.code === 'ERR_ENCOUNTER_STREAM_HOST_ONLY'
  );
});

test('201A 60 rational steps at 60 Hz equal exactly 1 real second and 60 calendar seconds', () => {
  const res = stepRational60Hz(60, DEFAULT_BASE_RATE);
  assert.equal(res.tick, 60);
  assert.equal(res.elapsedSec, 1);
  assert.equal(res.elapsedRemNum, 0);
  assert.equal(res.calendarSec, 60);
  assert.equal(res.calendarRemNum, 0);
});

test('201A negative test: inverting an expected value causes verification to fail', () => {
  const tampered = record201aFixture();
  const target = tampered.cases.find((c) => c.caseId === 'six_stream_isolation_100k');
  assert.ok(target, 'expected six_stream_isolation_100k case');
  target.expected.terrainAfter100k = (target.expected.terrainAfter100k ^ 1) >>> 0;
  assert.throws(() => verifyFixtureMatchesOracle(tampered));
});
