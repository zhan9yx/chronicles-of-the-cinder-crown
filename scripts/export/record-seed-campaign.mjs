#!/usr/bin/env node
/**
 * @file scripts/export/record-seed-campaign.mjs
 * Deterministic 7-day seed campaign recorder (Blueprint §3.4 319B).
 *
 * Records a fixed 7-day campaign covering:
 * - day_night cycle (integer solar/light ticks)
 * - warfront supply and frontline shifts
 * - npc_routine schedules
 * - trade orders in minimal integer currency units
 * - profession swap
 * - presence leave and re-enter
 * - cross_region events
 *
 * Distinguishes `legacy_js_oracle` segments from `native_new` segments,
 * computes canonical JSON SHA-256 tick/system/entity hashes matching
 * `rust/seed_core/src/campaign_replay.rs`, and emits
 * `rust/seed_core/fixtures/native/319b.json`.
 */

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const CAMPAIGN_REPLAY_SCHEMA_VERSION = 'seed_campaign_replay_v1';
export const BASELINE_SHA = 'befe693d8189ef45479a8b4b3a014020cbc8e0f8';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../..');
const DEFAULT_OUT_PATH = path.join(
  REPO_ROOT,
  'rust',
  'seed_core',
  'fixtures',
  'native',
  '319b.json'
);

/**
 * Canonical JSON serialization matching `seed_core::rule_pack::canonical_json`
 * (lexicographically sorted object keys, no whitespace).
 */
export function canonicalJson(value) {
  if (value === null || typeof value !== 'object') {
    return JSON.stringify(value);
  }
  if (Array.isArray(value)) {
    return `[${value.map((item) => canonicalJson(item)).join(',')}]`;
  }
  const keys = Object.keys(value).sort();
  const pairs = keys.map((k) => `${JSON.stringify(k)}:${canonicalJson(value[k])}`);
  return `{${pairs.join(',')}}`;
}

export function sha256Hex(text) {
  return crypto.createHash('sha256').update(text, 'utf8').digest('hex');
}

/**
 * Builds the canonical 7-day campaign checkpoint, accepted inputs, and external samples.
 * Days 1-4 run as `legacy_js_oracle` parity segments; Days 5-7 run as `native_new` segments.
 */
export function buildSevenDayCampaignTrajectory() {
  const checkpoint = {
    seed: 319007,
    start_tick: 0,
    day_length_ticks: 24,
    total_days: 7,
    expected_cross_region_events: 4,
    entities: {
      cr_harbor_to_citadel: {
        entity_id: 'cr_harbor_to_citadel',
        system: 'cross_region',
        region_id: 'harbor_citadel_link',
        value_a: 0,
        value_b: 100,
        tag: 'route_open',
        present: true,
      },
      npc_harbor_warden: {
        entity_id: 'npc_harbor_warden',
        system: 'npc_routine',
        region_id: 'south_harbor',
        value_a: 100,
        value_b: 10,
        tag: 'patrol',
        present: true,
      },
      player_presence_01: {
        entity_id: 'player_presence_01',
        system: 'presence',
        region_id: 'south_harbor',
        value_a: 1,
        value_b: 0,
        tag: 'in_world',
        present: true,
      },
      player_prof_01: {
        entity_id: 'player_prof_01',
        system: 'profession',
        region_id: 'south_harbor',
        value_a: 1,
        value_b: 0,
        tag: 'blacksmith',
        present: true,
      },
      sun_clock_01: {
        entity_id: 'sun_clock_01',
        system: 'day_night',
        region_id: 'global',
        value_a: 600,
        value_b: 1,
        tag: 'dawn',
        present: true,
      },
      trade_harbor_grain: {
        entity_id: 'trade_harbor_grain',
        system: 'trade',
        region_id: 'south_harbor',
        value_a: 5000,
        value_b: 40,
        tag: 'normal',
        present: true,
      },
      warfront_ash_border: {
        entity_id: 'warfront_ash_border',
        system: 'warfront',
        region_id: 'ash_border',
        value_a: 500,
        value_b: 300,
        tag: 'stalemate',
        present: true,
      },
    },
  };

  const external_samples = [
    {
      sample_id: 'ext_day2_wind',
      tick: 30,
      kind: 'weather_wind_i64',
      value_i64: 18,
    },
    {
      sample_id: 'ext_day4_market_shock',
      tick: 84,
      kind: 'market_external_shock_i64',
      value_i64: -250,
    },
    {
      sample_id: 'ext_day6_hydro_inflow',
      tick: 132,
      kind: 'hydro_inflow_i64',
      value_i64: 45,
    },
  ];

  const accepted_inputs = [
    // Day 1 (legacy_js_oracle): dawn/dusk, NPC patrol, opening trade
    {
      seq: 1,
      tick: 6,
      day: 1,
      segment: 'legacy_js_oracle',
      system: 'day_night',
      entity_id: 'sun_clock_01',
      op: 'advance_sun',
      delta_a: 600,
      delta_b: 0,
      new_tag: 'noon',
      requires_external_sample: null,
    },
    {
      seq: 2,
      tick: 12,
      day: 1,
      segment: 'legacy_js_oracle',
      system: 'npc_routine',
      entity_id: 'npc_harbor_warden',
      op: 'npc_step',
      delta_a: -15,
      delta_b: 5,
      new_tag: 'dock_check',
      requires_external_sample: null,
    },
    {
      seq: 3,
      tick: 18,
      day: 1,
      segment: 'legacy_js_oracle',
      system: 'trade',
      entity_id: 'trade_harbor_grain',
      op: 'trade_fill',
      delta_a: 420,
      delta_b: -6,
      new_tag: 'steady',
      requires_external_sample: null,
    },
    // Day 2 (legacy_js_oracle): external wind sample + cross-region dispatch #1
    {
      seq: 4,
      tick: 30,
      day: 2,
      segment: 'legacy_js_oracle',
      system: 'day_night',
      entity_id: 'sun_clock_01',
      op: 'advance_sun',
      delta_a: 200,
      delta_b: 1,
      new_tag: 'gale_day',
      requires_external_sample: 'ext_day2_wind',
    },
    {
      seq: 5,
      tick: 36,
      day: 2,
      segment: 'legacy_js_oracle',
      system: 'cross_region',
      entity_id: 'cr_harbor_to_citadel',
      op: 'cross_region_dispatch',
      delta_a: 1,
      delta_b: -10,
      new_tag: 'convoy_sent',
      requires_external_sample: null,
    },
    // Day 3 (legacy_js_oracle): warfront shift + cross-region dispatch #2
    {
      seq: 6,
      tick: 54,
      day: 3,
      segment: 'legacy_js_oracle',
      system: 'warfront',
      entity_id: 'warfront_ash_border',
      op: 'shift_front',
      delta_a: -80,
      delta_b: 40,
      new_tag: 'skirmish',
      requires_external_sample: null,
    },
    {
      seq: 7,
      tick: 60,
      day: 3,
      segment: 'legacy_js_oracle',
      system: 'cross_region',
      entity_id: 'cr_harbor_to_citadel',
      op: 'cross_region_dispatch',
      delta_a: 1,
      delta_b: -15,
      new_tag: 'reinforcement_sent',
      requires_external_sample: null,
    },
    // Day 4 (legacy_js_oracle): market shock external sample + profession swap
    {
      seq: 8,
      tick: 84,
      day: 4,
      segment: 'legacy_js_oracle',
      system: 'trade',
      entity_id: 'trade_harbor_grain',
      op: 'trade_fill',
      delta_a: 100,
      delta_b: -4,
      new_tag: 'strained',
      requires_external_sample: 'ext_day4_market_shock',
    },
    {
      seq: 9,
      tick: 90,
      day: 4,
      segment: 'legacy_js_oracle',
      system: 'profession',
      entity_id: 'player_prof_01',
      op: 'swap_profession',
      delta_a: 1,
      delta_b: 2,
      new_tag: 'alchemist',
      requires_external_sample: null,
    },
    // Day 5 (native_new): player leaves region + cross-region dispatch #3
    {
      seq: 10,
      tick: 108,
      day: 5,
      segment: 'native_new',
      system: 'presence',
      entity_id: 'player_presence_01',
      op: 'leave_region',
      delta_a: 0,
      delta_b: 1,
      new_tag: 'offline_camp',
      requires_external_sample: null,
    },
    {
      seq: 11,
      tick: 114,
      day: 5,
      segment: 'native_new',
      system: 'cross_region',
      entity_id: 'cr_harbor_to_citadel',
      op: 'cross_region_dispatch',
      delta_a: 1,
      delta_b: 25,
      new_tag: 'supply_arrived',
      requires_external_sample: null,
    },
    // Day 6 (native_new): hydro inflow external sample + player re-enters region
    {
      seq: 12,
      tick: 132,
      day: 6,
      segment: 'native_new',
      system: 'warfront',
      entity_id: 'warfront_ash_border',
      op: 'shift_front',
      delta_a: 120,
      delta_b: -20,
      new_tag: 'stabilized',
      requires_external_sample: 'ext_day6_hydro_inflow',
    },
    {
      seq: 13,
      tick: 138,
      day: 6,
      segment: 'native_new',
      system: 'presence',
      entity_id: 'player_presence_01',
      op: 'reenter_region',
      delta_a: 1,
      delta_b: 0,
      new_tag: 'in_world',
      requires_external_sample: null,
    },
    // Day 7 (native_new): final dusk, NPC rest, cross-region dispatch #4, settlement trade
    {
      seq: 14,
      tick: 156,
      day: 7,
      segment: 'native_new',
      system: 'day_night',
      entity_id: 'sun_clock_01',
      op: 'advance_sun',
      delta_a: 400,
      delta_b: 1,
      new_tag: 'dusk_day7',
      requires_external_sample: null,
    },
    {
      seq: 15,
      tick: 162,
      day: 7,
      segment: 'native_new',
      system: 'npc_routine',
      entity_id: 'npc_harbor_warden',
      op: 'npc_step',
      delta_a: 25,
      delta_b: -5,
      new_tag: 'lantern_watch',
      requires_external_sample: null,
    },
    {
      seq: 16,
      tick: 166,
      day: 7,
      segment: 'native_new',
      system: 'cross_region',
      entity_id: 'cr_harbor_to_citadel',
      op: 'cross_region_dispatch',
      delta_a: 1,
      delta_b: 10,
      new_tag: 'weekly_ledger_closed',
      requires_external_sample: null,
    },
    {
      seq: 17,
      tick: 168,
      day: 7,
      segment: 'native_new',
      system: 'trade',
      entity_id: 'trade_harbor_grain',
      op: 'trade_fill',
      delta_a: 610,
      delta_b: 8,
      new_tag: 'settled',
      requires_external_sample: null,
    },
  ];

  return { checkpoint, accepted_inputs, external_samples };
}

/**
 * Pure JS reference replay matching `seed_core::campaign_replay::replay_with_workers`
 * bit-for-bit across integer arithmetic and canonical JSON SHA-256 digests.
 */
export function replayCampaignJs(checkpoint, acceptedInputs, externalSamples, workerCount = 1) {
  if (!Number.isInteger(workerCount) || workerCount < 1) {
    throw new Error(`InvalidWorkerCount:${workerCount}`);
  }
  if (!Number.isInteger(checkpoint.day_length_ticks) || checkpoint.day_length_ticks <= 0) {
    throw new Error('InvalidDayLength');
  }

  const sampleIndex = new Map();
  for (const s of externalSamples) {
    sampleIndex.set(s.sample_id, s);
  }

  const entities = {};
  for (const eid of Object.keys(checkpoint.entities).sort()) {
    entities[eid] = { ...checkpoint.entities[eid] };
  }

  let prevSeq = 0;
  let prevTick = checkpoint.start_tick;
  const byTick = new Map();
  let crossRegionCount = 0;

  for (const input of acceptedInputs) {
    if (input.seq <= prevSeq) {
      throw new Error(`NonMonotonicSequence:${input.seq}`);
    }
    if (input.tick < prevTick) {
      throw new Error(`NonMonotonicTick:${input.seq}`);
    }
    prevSeq = input.seq;
    prevTick = input.tick;
    if (input.system === 'cross_region') {
      crossRegionCount += 1;
    }
    if (!byTick.has(input.tick)) {
      byTick.set(input.tick, []);
    }
    byTick.get(input.tick).push(input);
  }

  if (
    checkpoint.expected_cross_region_events !== null &&
    checkpoint.expected_cross_region_events !== undefined &&
    crossRegionCount !== checkpoint.expected_cross_region_events
  ) {
    throw new Error(
      `MissingCrossRegionEvent:expected=${checkpoint.expected_cross_region_events},actual=${crossRegionCount}`
    );
  }

  const ticks = [];
  let legacyTicks = 0;
  let nativeTicks = 0;

  const sortedTickKeys = [...byTick.keys()].sort((a, b) => a - b);
  for (const tick of sortedTickKeys) {
    const tickInputs = byTick.get(tick);
    let tickDay = Math.floor((tick - checkpoint.start_tick) / checkpoint.day_length_ticks) + 1;
    let tickSegment = 'legacy_js_oracle';

    for (const input of tickInputs) {
      tickDay = input.day;
      if (input.segment === 'native_new') {
        tickSegment = 'native_new';
      }

      let sampleBonus = 0;
      if (input.requires_external_sample) {
        const sample = sampleIndex.get(input.requires_external_sample);
        if (!sample) {
          throw new Error(
            `MissingExternalSample:tick=${input.tick},sample_id=${input.requires_external_sample}`
          );
        }
        if (sample.tick !== input.tick) {
          throw new Error(
            `ExternalSampleTickMismatch:sample_id=${input.requires_external_sample}`
          );
        }
        sampleBonus = sample.value_i64;
      }

      const ent = entities[input.entity_id];
      if (!ent) {
        throw new Error(`UnknownEntity:${input.entity_id}`);
      }
      ent.value_a = ent.value_a + input.delta_a + sampleBonus;
      ent.value_b = ent.value_b + input.delta_b;
      if (input.new_tag !== null && input.new_tag !== undefined) {
        ent.tag = input.new_tag;
      }
      if (input.op === 'leave_region') {
        ent.present = false;
      } else if (input.op === 'reenter_region') {
        ent.present = true;
      }
    }

    if (tickSegment === 'legacy_js_oracle') {
      legacyTicks += 1;
    } else {
      nativeTicks += 1;
    }

    // Partition across logical worker lanes and reduce in sorted key order.
    const sortedEids = Object.keys(entities).sort();
    const laneBuckets = Array.from({ length: workerCount }, () => []);
    sortedEids.forEach((eid, idx) => {
      laneBuckets[idx % workerCount].push(entities[eid]);
    });

    const entityHashesUnsorted = {};
    const systemGrouped = {};
    for (const bucket of laneBuckets) {
      for (const ent of bucket) {
        const stateHash = sha256Hex(canonicalJson(ent));
        entityHashesUnsorted[ent.entity_id] = {
          entity_id: ent.entity_id,
          system: ent.system,
          state_hash: stateHash,
        };
        if (!systemGrouped[ent.system]) {
          systemGrouped[ent.system] = {};
        }
        systemGrouped[ent.system][ent.entity_id] = stateHash;
      }
    }

    const entity_hashes = {};
    for (const eid of Object.keys(entityHashesUnsorted).sort()) {
      entity_hashes[eid] = entityHashesUnsorted[eid];
    }

    const system_hashes = {};
    for (const sys of Object.keys(systemGrouped).sort()) {
      system_hashes[sys] = sha256Hex(canonicalJson(systemGrouped[sys]));
    }

    const tick_digest = sha256Hex(
      canonicalJson({
        day: tickDay,
        segment: tickSegment,
        system_hashes,
        tick,
      })
    );

    ticks.push({
      tick,
      day: tickDay,
      segment: tickSegment,
      tick_digest,
      system_hashes,
      entity_hashes,
    });
  }

  const final_digest = sha256Hex(
    canonicalJson({
      entities,
      seed: checkpoint.seed,
      ticks: ticks.map((t) => ({
        day: t.day,
        segment: t.segment,
        tick: t.tick,
        tick_digest: t.tick_digest,
      })),
    })
  );

  return {
    schema_version: CAMPAIGN_REPLAY_SCHEMA_VERSION,
    worker_count: workerCount,
    total_days: checkpoint.total_days,
    cross_region_event_count: crossRegionCount,
    legacy_js_oracle_ticks: legacyTicks,
    native_new_ticks: nativeTicks,
    ticks,
    final_digest,
  };
}

export function buildFixture319b() {
  const trajectory = buildSevenDayCampaignTrajectory();
  const singleWorker = replayCampaignJs(
    trajectory.checkpoint,
    trajectory.accepted_inputs,
    trajectory.external_samples,
    1
  );
  const multiWorker = replayCampaignJs(
    trajectory.checkpoint,
    trajectory.accepted_inputs,
    trajectory.external_samples,
    4
  );

  if (singleWorker.final_digest !== multiWorker.final_digest) {
    throw new Error('WorkerDeterminismViolation');
  }

  const payload = {
    ticket: '319B',
    base_sha: BASELINE_SHA,
    schema_version: CAMPAIGN_REPLAY_SCHEMA_VERSION,
    checkpoint: trajectory.checkpoint,
    accepted_inputs: trajectory.accepted_inputs,
    external_samples: trajectory.external_samples,
    expected_single_worker: singleWorker,
    expected_multi_worker_digest: multiWorker.final_digest,
  };
  const sha256 = sha256Hex(canonicalJson(payload));
  return { ...payload, fixture_sha256: sha256 };
}

export function writeFixture319b(outPath = DEFAULT_OUT_PATH) {
  const fixture = buildFixture319b();
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, `${JSON.stringify(fixture, null, 2)}\n`, 'utf8');
  return fixture;
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  const outArgIdx = process.argv.indexOf('--out');
  const outPath =
    outArgIdx !== -1 && process.argv[outArgIdx + 1]
      ? path.resolve(process.argv[outArgIdx + 1])
      : DEFAULT_OUT_PATH;
  const fixture = writeFixture319b(outPath);
  console.log(
    JSON.stringify({
      ok: true,
      ticket: '319B',
      outPath,
      ticks: fixture.expected_single_worker.ticks.length,
      cross_region_event_count: fixture.expected_single_worker.cross_region_event_count,
      final_digest: fixture.expected_single_worker.final_digest,
      fixture_sha256: fixture.fixture_sha256,
    })
  );
}
