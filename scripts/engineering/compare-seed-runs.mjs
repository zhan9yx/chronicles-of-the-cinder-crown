#!/usr/bin/env node
/**
 * @file scripts/engineering/compare-seed-runs.mjs
 * Cross-platform / multi-worker campaign run comparator & first-divergence
 * pinpointer (Blueprint §3.4 319B).
 *
 * Compares two `TickHashes` outputs (integers & canonical digests only),
 * distinguishes `legacy_js_oracle` vs `native_new` segments, and pinpoints
 * the first divergence to `(tick, day, segment, system, entity_id)`.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);

function localizeTickDivergence(exp, act) {
  const expEnts = exp.entity_hashes || {};
  const actEnts = act.entity_hashes || {};

  for (const eid of Object.keys(expEnts).sort()) {
    const expEnt = expEnts[eid];
    const actEnt = actEnts[eid];
    if (!actEnt) {
      return {
        tick: exp.tick,
        day: exp.day,
        segment: exp.segment,
        system: expEnt.system,
        entity_id: eid,
        expected_hash: expEnt.state_hash,
        actual_hash: '<missing>',
        reason: `entity '${eid}' missing at tick ${exp.tick}`,
      };
    }
    if (actEnt.state_hash !== expEnt.state_hash) {
      return {
        tick: exp.tick,
        day: exp.day,
        segment: exp.segment,
        system: expEnt.system,
        entity_id: eid,
        expected_hash: expEnt.state_hash,
        actual_hash: actEnt.state_hash,
        reason: `entity state hash diverged at tick ${exp.tick} in system '${expEnt.system}'`,
      };
    }
  }

  const expSys = exp.system_hashes || {};
  const actSys = act.system_hashes || {};
  for (const sys of Object.keys(expSys).sort()) {
    const actHash = actSys[sys] ?? '<missing>';
    if (actHash !== expSys[sys]) {
      return {
        tick: exp.tick,
        day: exp.day,
        segment: exp.segment,
        system: sys,
        entity_id: `system:${sys}`,
        expected_hash: expSys[sys],
        actual_hash: actHash,
        reason: `system '${sys}' hash diverged at tick ${exp.tick}`,
      };
    }
  }

  return {
    tick: exp.tick,
    day: exp.day,
    segment: exp.segment,
    system: 'timeline',
    entity_id: 'tick_header',
    expected_hash: exp.tick_digest,
    actual_hash: act.tick_digest,
    reason: `tick header or segment mismatch at tick ${exp.tick}`,
  };
}

/**
 * Compares two `TickHashes` runs and returns exact first-divergence diagnostics.
 */
export function compareSeedRuns(expectedRun, actualRun) {
  const expTicks = Array.isArray(expectedRun?.ticks) ? expectedRun.ticks : [];
  const actTicks = Array.isArray(actualRun?.ticks) ? actualRun.ticks : [];

  let legacyMatched = true;
  let nativeMatched = true;
  let firstDivergence = null;

  const minLen = Math.min(expTicks.length, actTicks.length);
  for (let i = 0; i < minLen; i += 1) {
    const exp = expTicks[i];
    const act = actTicks[i];
    const tickEq =
      exp.tick === act.tick &&
      exp.segment === act.segment &&
      exp.tick_digest === act.tick_digest;

    if (!tickEq) {
      if (exp.segment === 'legacy_js_oracle') {
        legacyMatched = false;
      } else {
        nativeMatched = false;
      }
      if (!firstDivergence) {
        firstDivergence = localizeTickDivergence(exp, act);
      }
    }
  }

  if (expTicks.length !== actTicks.length && !firstDivergence) {
    const missing = expTicks.length > actTicks.length ? expTicks[minLen] : actTicks[minLen];
    if (missing.segment === 'legacy_js_oracle') {
      legacyMatched = false;
    } else {
      nativeMatched = false;
    }
    const firstSys = Object.keys(missing.system_hashes || {}).sort()[0] || 'timeline';
    const firstEnt = Object.keys(missing.entity_hashes || {}).sort()[0] || 'timeline';
    firstDivergence = {
      tick: missing.tick,
      day: missing.day,
      segment: missing.segment,
      system: firstSys,
      entity_id: firstEnt,
      expected_hash: expectedRun.final_digest,
      actual_hash: actualRun.final_digest,
      reason: `tick count mismatch: expected ${expTicks.length}, actual ${actTicks.length}`,
    };
  }

  if (
    !firstDivergence &&
    expectedRun.cross_region_event_count !== actualRun.cross_region_event_count
  ) {
    nativeMatched = false;
    const lastTick = expTicks.length > 0 ? expTicks[expTicks.length - 1] : { tick: 0, day: 1 };
    firstDivergence = {
      tick: lastTick.tick,
      day: lastTick.day,
      segment: 'native_new',
      system: 'cross_region',
      entity_id: 'cross_region_bus',
      expected_hash: String(expectedRun.cross_region_event_count),
      actual_hash: String(actualRun.cross_region_event_count),
      reason: `cross_region_event_count mismatch: expected ${expectedRun.cross_region_event_count}, actual ${actualRun.cross_region_event_count}`,
    };
  }

  const matched =
    firstDivergence === null && expectedRun.final_digest === actualRun.final_digest;

  return {
    matched,
    compared_ticks: minLen,
    legacy_js_oracle_matched: legacyMatched,
    native_new_matched: nativeMatched,
    first_divergence: firstDivergence,
  };
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  const [expectedFile, actualFile] = process.argv.slice(2);
  if (!expectedFile || !actualFile) {
    console.error('Usage: node scripts/engineering/compare-seed-runs.mjs <expected.json> <actual.json>');
    process.exit(2);
  }
  const expectedJson = JSON.parse(fs.readFileSync(path.resolve(expectedFile), 'utf8'));
  const actualJson = JSON.parse(fs.readFileSync(path.resolve(actualFile), 'utf8'));
  const expRun = expectedJson.expected_single_worker || expectedJson;
  const actRun = actualJson.expected_single_worker || actualJson;
  const result = compareSeedRuns(expRun, actRun);
  console.log(JSON.stringify(result, null, 2));
  if (!result.matched) {
    process.exit(1);
  }
}
