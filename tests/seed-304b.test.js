import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '..');
const FIXTURE_PATH = path.join(REPO_ROOT, 'rust', 'seed_core', 'fixtures', 'native', '304b.json');
const BASELINE_SHA = '65783083a067b7a82284d7e97d939f4ccb3e4e38';

const NEEDS_QUANT_SCALE = 10_000;
const FROST_TEMP_THRESHOLD_C = 0.0;
const COMFORT_TEMP_C = 18.0;
const SEVERE_COLD_TEMP_C = -15.0;
const DEFAULT_HYSTERESIS_MARGIN_Q = 600;
const DEFAULT_EMERGENCY_UNTIL_TICKS = 120;
const DEFAULT_JOB_UNTIL_TICKS = 300;

const INTERRUPT_ALARM = 1 << 0;
const INTERRUPT_INJURY = 1 << 1;
const INTERRUPT_FROST = 1 << 2;
const INTERRUPT_THREAT = 1 << 3;
const INTERRUPT_ANY_EMERGENCY =
  INTERRUPT_ALARM | INTERRUPT_INJURY | INTERRUPT_FROST | INTERRUPT_THREAT;

function sha256Hex(text) {
  return crypto.createHash('sha256').update(text, 'utf8').digest('hex');
}

function clamp(v, lo, hi) {
  if (!Number.isFinite(v)) return lo;
  return Math.max(lo, Math.min(hi, v));
}

function clamp01(v) {
  return clamp(v, 0.0, 1.0);
}

function round4(v) {
  return Math.round(v * NEEDS_QUANT_SCALE) / NEEDS_QUANT_SCALE;
}

function quantizeBp(v) {
  if (!Number.isFinite(v)) return 0;
  return Math.round(v * NEEDS_QUANT_SCALE);
}

// --- Mirrors rust/seed_core/src/needs.rs ---

function defaultNeeds(overrides = {}) {
  return {
    hunger_01: 0.2,
    warmth_01: 0.85,
    fatigue_01: 0.15,
    safety_01: 0.95,
    curiosity_01: 0.4,
    social_01: 0.7,
    limb_intact: true,
    ambient_temp_c: COMFORT_TEMP_C,
    ...overrides,
  };
}

function stepNeeds(needs, input) {
  const dt = Number.isFinite(input.dt_hours) && input.dt_hours > 0 ? Math.min(input.dt_hours, 24.0) : 0;
  const temp = clamp(needs.ambient_temp_c, -80.0, 80.0);
  if (dt === 0) return { ...needs, ambient_temp_c: temp };

  const hungerDelta = input.eating ? -0.45 * dt : 0.08 * dt;
  const hunger_01 = round4(clamp01(needs.hunger_01 + hungerDelta));

  let warmthDelta;
  if (input.near_heat_source) {
    warmthDelta = 0.35 * dt;
  } else if (temp <= FROST_TEMP_THRESHOLD_C) {
    const frostExtra = clamp01((FROST_TEMP_THRESHOLD_C - temp) / 15.0);
    warmthDelta = -(0.14 + 0.18 * frostExtra) * dt;
  } else if (temp < COMFORT_TEMP_C) {
    const coolFrac = clamp01((COMFORT_TEMP_C - temp) / COMFORT_TEMP_C);
    warmthDelta = -(0.03 + 0.07 * coolFrac) * dt;
  } else {
    warmthDelta = 0.02 * dt;
  }
  const warmth_01 = round4(clamp01(needs.warmth_01 + warmthDelta));

  const fatigueDelta = input.resting
    ? -0.3 * dt
    : (0.05 + (needs.limb_intact ? 0.0 : 0.06)) * dt;
  const fatigue_01 = round4(clamp01(needs.fatigue_01 + fatigueDelta));

  const safetyDelta = input.under_threat ? -0.35 * dt : 0.15 * dt;
  const safety_01 = round4(clamp01(needs.safety_01 + safetyDelta));

  const socialDelta = input.socializing ? 0.25 * dt : -0.03 * dt;
  const social_01 = round4(clamp01(needs.social_01 + socialDelta));

  let curiosityDelta;
  if (input.under_threat) {
    curiosityDelta = -0.2 * dt;
  } else if (fatigue_01 > 0.75) {
    curiosityDelta = -0.08 * dt;
  } else {
    curiosityDelta = 0.04 * dt;
  }
  const curiosity_01 = round4(clamp01(needs.curiosity_01 + curiosityDelta));

  return {
    hunger_01,
    warmth_01,
    fatigue_01,
    safety_01,
    curiosity_01,
    social_01,
    limb_intact: needs.limb_intact,
    ambient_temp_c: temp,
  };
}

function frostNightWarmthUrgency(needs) {
  const coldDeficit = 1.0 - clamp01(needs.warmth_01);
  const temp = clamp(needs.ambient_temp_c, -80.0, 80.0);
  let raw;
  if (temp <= FROST_TEMP_THRESHOLD_C) {
    const span = Math.max(1.0, FROST_TEMP_THRESHOLD_C - SEVERE_COLD_TEMP_C);
    const frostFactor = clamp01((FROST_TEMP_THRESHOLD_C - temp) / span);
    raw = coldDeficit * 0.65 + frostFactor * 0.45 + 0.15;
  } else if (temp < COMFORT_TEMP_C) {
    const coolFactor = clamp01((COMFORT_TEMP_C - temp) / (COMFORT_TEMP_C * 2.0));
    raw = coldDeficit * 0.55 + coolFactor * 0.15;
  } else {
    raw = coldDeficit * 0.35;
  }
  return round4(clamp01(raw));
}

function injuryRetreatUrgency(needs) {
  const danger = 1.0 - clamp01(needs.safety_01);
  const raw = !needs.limb_intact ? 0.82 + danger * 0.18 : danger * 0.6;
  return round4(clamp01(raw));
}

// --- Mirrors rust/seed_core/src/leases.rs & daily_jobs.rs ---

function createLeaseTable() {
  return {
    nextLeaseId: 1,
    leases: new Map(),
    activeByPort: new Map(),
  };
}

function reserveLease(table, portId, actorId, rev, expiresTick, nowTick) {
  if (table.activeByPort.has(portId)) {
    const existingId = table.activeByPort.get(portId);
    const existing = table.leases.get(existingId);
    if (existing && existing.active && existing.expires_tick > nowTick) {
      return { ok: false, error: 'AlreadyLeased' };
    }
    if (existing) existing.active = false;
    table.activeByPort.delete(portId);
  }
  const leaseId = table.nextLeaseId;
  table.nextLeaseId += 1;
  const lease = {
    lease_id: leaseId,
    port_id: portId,
    actor_id: actorId,
    expected_rev: rev,
    expires_tick: expiresTick,
    active: true,
  };
  table.leases.set(leaseId, lease);
  table.activeByPort.set(portId, leaseId);
  return { ok: true, lease };
}

function releaseLease(table, leaseId) {
  const lease = table.leases.get(leaseId);
  if (!lease) return { ok: false, error: 'UnknownLease' };
  lease.active = false;
  if (table.activeByPort.get(lease.port_id) === leaseId) {
    table.activeByPort.delete(lease.port_id);
  }
  return { ok: true, lease };
}

function createInterruptStack() {
  return { active: null, suspended: [] };
}

function interruptActiveJob(stack, reason, reasonMask, nowTick, leaseTable) {
  if (!stack.active) return null;
  if ((stack.active.interrupt_mask & reasonMask) === 0) return null;
  const job = { ...stack.active };
  stack.active = null;
  const elapsed = Math.max(0, nowTick - job.started_tick);
  job.remaining_ticks = Math.max(0, job.remaining_ticks - elapsed);
  job.suspended_tick = nowTick;

  let releasedLeaseId = null;
  if (job.port_lease_id != null) {
    const lid = job.port_lease_id;
    job.port_lease_id = null;
    if (leaseTable) {
      const res = releaseLease(leaseTable, lid);
      if (res.ok) releasedLeaseId = lid;
    } else {
      releasedLeaseId = lid;
    }
    job.released_lease_id = releasedLeaseId;
  }

  const resumable = job.remaining_ticks > 0;
  if (resumable) stack.suspended.push(job);
  return {
    interrupted_offer_id: job.offer_id,
    reason,
    tick: nowTick,
    released_lease_id: releasedLeaseId,
    resumable,
  };
}

function resumeTopJob(stack, nowTick, leaseTable, actorId, portRev, durationTicks) {
  if (stack.suspended.length === 0) return { ok: true, job: null };
  const job = { ...stack.suspended.pop() };
  if (job.port_id && leaseTable) {
    const res = reserveLease(leaseTable, job.port_id, actorId, portRev, nowTick + durationTicks, nowTick);
    if (!res.ok) {
      stack.suspended.push(job);
      return res;
    }
    job.port_lease_id = res.lease.lease_id;
  }
  job.started_tick = nowTick;
  job.suspended_tick = null;
  stack.active = job;
  return { ok: true, job };
}

// --- Mirrors rust/seed_core/src/action_vocab.rs subset ---

function classifyClade(familyId) {
  const f = familyId.toLowerCase();
  if (f.includes('deer') || f.includes('stag') || f.includes('elk')) return 'cervid';
  if (f.includes('wolf') || f.includes('fox') || f.includes('hound')) return 'canid';
  if (f.includes('human') || f.includes('villager') || f.includes('goblin')) return 'tribal_humanoid';
  return 'small_mammal';
}

function resolveActionCue(familyId, activityId) {
  const f = familyId.toLowerCase();
  const keenEar = f.includes('deer') || f.includes('hare') || f.includes('wolf');
  const map = {
    alert: { primitive: 'signal', channel: 'social' },
    investigate_sound: { primitive: 'glance', channel: keenEar ? 'ear' : 'head_look' },
    retreat: { primitive: 'flee_panic', channel: 'locomotion' },
    warn: { primitive: 'brace', channel: 'combat' },
    shelter: { primitive: 'huddle', channel: 'environment' },
    patrol: { primitive: 'scan', channel: 'head_look' },
    gather: { primitive: 'check', channel: 'upper_body' },
    forage: { primitive: 'root', channel: 'forage' },
    graze: { primitive: 'chew', channel: 'forage' },
    feed: { primitive: 'chew', channel: 'forage' },
    haul: { primitive: 'pull', channel: 'full_body' },
  };
  return map[activityId] ?? { primitive: activityId, channel: 'additive' };
}

// --- Mirrors rust/seed_core/src/ecology_ai.rs plan() ---

function activityNeedBoost(activityId, needs) {
  if (['feed', 'forage', 'graze', 'browse', 'scavenge', 'contest_food'].includes(activityId)) {
    return round4(clamp01(needs.hunger_01)) * 0.45;
  }
  if (['rest', 'sleep', 'roost', 'dormant'].includes(activityId)) {
    return round4(clamp01(needs.fatigue_01)) * 0.4;
  }
  if (['shelter', 'huddle', 'bask'].includes(activityId)) {
    return frostNightWarmthUrgency(needs) * 0.5;
  }
  if (['chat', 'greet', 'parley', 'offer_share', 'share_food'].includes(activityId)) {
    return round4(clamp01(1.0 - clamp01(needs.social_01))) * 0.3;
  }
  if (['investigate', 'inspect_bright', 'sniff', 'search'].includes(activityId)) {
    return round4(clamp01(needs.curiosity_01)) * 0.25;
  }
  return 0.0;
}

function planEcology(actor, perception, needs, offers, traceRecorder = null) {
  const tick = perception.tick;
  const visible = [];
  const visibleIds = new Set();
  const unseenIds = new Set();

  for (const e of perception.visible_entities) {
    if (e.line_of_sight) {
      visible.push(e);
      visibleIds.add(e.entity_id);
    } else {
      unseenIds.add(e.entity_id);
    }
  }
  for (const id of visibleIds) unseenIds.delete(id);

  visible.sort((a, b) => {
    const da = quantizeBp(Math.max(0, a.distance_m));
    const db = quantizeBp(Math.max(0, b.distance_m));
    return da !== db ? da - db : a.entity_id.localeCompare(b.entity_id);
  });

  const alertingSounds = perception.heard_events
    .filter((h) => h.alert_triggered)
    .sort((a, b) => {
      const dbDiff = quantizeBp(b.perceived_db) - quantizeBp(a.perceived_db);
      return dbDiff !== 0 ? dbDiff : a.event_id - b.event_id;
    });

  const candidates = [];
  const rejectedTrace = [];
  const clade = classifyClade(actor.family_id);

  // Emergency A: Severed limb retreat
  if (!needs.limb_intact) {
    const urg = injuryRetreatUrgency(needs);
    const raw = 1.2 + urg * 0.25;
    const shelter = visible.find((e) => e.kind === 'shelter' || e.kind === 'safe_zone');
    const targetId = shelter ? shelter.entity_id : 'safe_retreat_zone';
    const evidence = ['need:limb_severed'];
    if (shelter) evidence.push(`vis:${shelter.entity_id}`);
    const q = quantizeBp(raw);
    candidates.push({
      candidate_id: 'emg:severed_limb_retreat',
      activity_id: 'retreat',
      target_id: targetId,
      quantized_score: q,
      effective_score_q: q,
      is_emergency: true,
      interrupt_mask: INTERRUPT_INJURY,
      reason: 'severed_limb_retreat',
      evidence_ids: evidence,
      until: tick + DEFAULT_EMERGENCY_UNTIL_TICKS,
    });
  }

  // Emergency B: Visible threat (strictly line_of_sight == true)
  const visibleThreats = visible.filter((e) => e.kind === 'threat' && e.threat_level_01 > 0);
  if (visibleThreats.length > 0) {
    visibleThreats.sort((a, b) => {
      const diff = quantizeBp(b.threat_level_01) - quantizeBp(a.threat_level_01);
      return diff !== 0 ? diff : a.entity_id.localeCompare(b.entity_id);
    });
    const threat = visibleThreats[0];
    const lvl = clamp01(threat.threat_level_01);
    const raw = 0.6 + lvl * 0.6;
    const q = quantizeBp(raw);
    candidates.push({
      candidate_id: `emg:threat:${threat.entity_id}`,
      activity_id: !needs.limb_intact || lvl >= 0.65 ? 'retreat' : 'warn',
      target_id: threat.entity_id,
      quantized_score: q,
      effective_score_q: q,
      is_emergency: true,
      interrupt_mask: INTERRUPT_THREAT,
      reason: 'visible_threat_detected',
      evidence_ids: [`vis:${threat.entity_id}`],
      until: tick + DEFAULT_EMERGENCY_UNTIL_TICKS,
    });
  }

  // Emergency C: Acoustic Heard alert
  if (alertingSounds.length > 0) {
    const heard = alertingSounds[0];
    const dbNorm = clamp(heard.perceived_db - 20.0, 0.0, 80.0) / 80.0;
    const isKeenPrey = ['cervid', 'small_mammal', 'equine', 'bovid_caprine'].includes(clade);
    const activity_id = isKeenPrey ? 'investigate_sound' : 'alert';
    const reason = isKeenPrey ? 'acoustic_alert_ear_perk' : 'acoustic_alarm_interrupt';
    const raw = isKeenPrey ? 0.88 + dbNorm * 0.22 : 0.85 + dbNorm * 0.25;
    const q = quantizeBp(raw);
    const targetId = `sound:${heard.event_id}`;
    candidates.push({
      candidate_id: `emg:sound:${heard.event_id}`,
      activity_id,
      target_id: targetId,
      quantized_score: q,
      effective_score_q: q,
      is_emergency: true,
      interrupt_mask: INTERRUPT_ALARM,
      reason,
      evidence_ids: [targetId],
      until: tick + DEFAULT_EMERGENCY_UNTIL_TICKS,
    });
  }

  // Emergency D: Frost-night warmth seeking
  const warmthUrg = frostNightWarmthUrgency(needs);
  if (needs.ambient_temp_c <= FROST_TEMP_THRESHOLD_C || warmthUrg >= 0.45) {
    const raw = 0.55 + warmthUrg * 0.65;
    const heat = visible.find((e) => ['campfire', 'heat_source', 'hearth'].includes(e.kind));
    const targetId = heat ? heat.entity_id : 'nearest_hearth';
    const evidence = ['need:frost_warmth'];
    if (heat) evidence.push(`vis:${heat.entity_id}`);
    const q = quantizeBp(raw);
    candidates.push({
      candidate_id: `emg:warmth:${targetId}`,
      activity_id: 'shelter',
      target_id: targetId,
      quantized_score: q,
      effective_score_q: q,
      is_emergency: true,
      interrupt_mask: INTERRUPT_FROST,
      reason: 'frost_night_warmth_seeking',
      evidence_ids: evidence,
      until: tick + DEFAULT_JOB_UNTIL_TICKS,
    });
  }

  // Daily Job Offers
  for (const offer of offers) {
    if (offer.deadline_tick != null && tick > offer.deadline_tick) {
      rejectedTrace.push({ candidate_id: `job:${offer.offer_id}`, rejected_reason: 'expired' });
      continue;
    }
    if (offer.required_limb_intact && !needs.limb_intact) {
      rejectedTrace.push({ candidate_id: `job:${offer.offer_id}`, rejected_reason: 'limb_not_intact' });
      continue;
    }
    if (unseenIds.has(offer.target_id)) {
      rejectedTrace.push({
        candidate_id: `job:${offer.offer_id}`,
        rejected_reason: 'target_not_in_line_of_sight',
      });
      continue;
    }
    const net = Math.max(0, offer.utility - Math.max(0, offer.cost) - Math.max(0, offer.risk));
    const raw = Math.max(0, net + activityNeedBoost(offer.activity_id, needs));
    const q = quantizeBp(raw);
    const evidence = [`offer:${offer.offer_id}`];
    if (offer.port_lease_id != null) evidence.push(`lease:${offer.port_lease_id}`);
    if (visibleIds.has(offer.target_id)) evidence.push(`vis:${offer.target_id}`);
    candidates.push({
      candidate_id: `job:${offer.offer_id}`,
      activity_id: offer.activity_id,
      target_id: offer.target_id,
      quantized_score: q,
      effective_score_q: q,
      is_emergency: false,
      interrupt_mask: offer.interrupt_mask,
      reason: `job_offer:${offer.offer_id}`,
      evidence_ids: evidence,
      until: offer.deadline_tick ?? tick + DEFAULT_JOB_UNTIL_TICKS,
    });
  }

  // Hysteresis bonus for incumbent non-emergency activity
  const margin = Math.max(0, actor.hysteresis_margin_q ?? DEFAULT_HYSTERESIS_MARGIN_Q);
  if (actor.current_activity_id) {
    for (const c of candidates) {
      if (!c.is_emergency && c.activity_id === actor.current_activity_id) {
        if (!actor.current_target_id || actor.current_target_id === c.target_id) {
          c.effective_score_q += margin;
        }
      }
    }
  }

  candidates.sort((a, b) =>
    b.effective_score_q !== a.effective_score_q
      ? b.effective_score_q - a.effective_score_q
      : a.candidate_id.localeCompare(b.candidate_id),
  );

  const winner = candidates[0] ?? {
    candidate_id: 'fallback:patrol',
    activity_id: 'patrol',
    target_id: 'self',
    quantized_score: 1_000,
    effective_score_q: 1_000,
    is_emergency: false,
    interrupt_mask: 0,
    reason: 'idle_patrol_fallback',
    evidence_ids: ['fallback:patrol'],
    until: tick + DEFAULT_JOB_UNTIL_TICKS,
  };

  let interrupted_job = null;
  let released_lease_id = null;
  if (actor.active_job) {
    const sameOffer = winner.candidate_id === `job:${actor.active_job.offer_id}`;
    const canInterrupt =
      winner.is_emergency && (actor.active_job.interrupt_mask & winner.interrupt_mask) !== 0;
    if (!sameOffer && canInterrupt) {
      interrupted_job = actor.active_job.offer_id;
      released_lease_id = actor.active_job.port_lease_id ?? null;
    }
  }

  const cue = resolveActionCue(actor.family_id, winner.activity_id);
  const intent = {
    score: winner.quantized_score / NEEDS_QUANT_SCALE,
    quantized_score: winner.quantized_score,
    reason: winner.reason,
    target: winner.target_id,
    until: winner.until,
    activity_id: winner.activity_id,
    action_primitive: cue.primitive,
    action_channel: cue.channel,
    clade,
    evidence_ids: [...winner.evidence_ids],
    interrupted_job,
    released_lease_id,
  };

  // Zero-side-effect write-only trace sink
  if (traceRecorder) {
    traceRecorder.records.push({
      seq: traceRecorder.records.length + 1,
      tick,
      actor_id: actor.actor_id,
      chosen_activity_id: intent.activity_id,
      chosen_target: intent.target,
      quantized_score: intent.quantized_score,
      reason: intent.reason,
      evidence_ids: [...intent.evidence_ids],
      interrupted_job: intent.interrupted_job,
      rejected_candidates: rejectedTrace,
    });
  }

  return intent;
}

export function record304bFixture() {
  const cases = [];

  // 1. Campfire meal interrupted by alarm: saves job, releases seat lease, resumes cleanly
  const leases = createLeaseTable();
  const seatLease = reserveLease(leases, 'port:campfire_seat_01', 'villager_mara', 1, 500, 100).lease;
  const stack = createInterruptStack();
  stack.active = {
    offer_id: 'meal_campfire_stew',
    activity_id: 'feed',
    target_id: 'port:campfire_seat_01',
    port_id: 'port:campfire_seat_01',
    port_lease_id: seatLease.lease_id,
    interrupt_mask: INTERRUPT_ANY_EMERGENCY,
    started_tick: 100,
    suspended_tick: null,
    remaining_ticks: 240,
    released_lease_id: null,
  };
  const mara = {
    actor_id: 'villager_mara',
    family_id: 'human_villager',
    hysteresis_margin_q: DEFAULT_HYSTERESIS_MARGIN_Q,
    active_job: stack.active,
  };
  const alarmIntent = planEcology(
    mara,
    {
      tick: 160,
      visible_entities: [],
      heard_events: [{ event_id: 9001, perceived_db: 70.0, alert_triggered: true }],
    },
    defaultNeeds({ hunger_01: 0.75, warmth_01: 0.85, ambient_temp_c: 14.0 }),
    [
      {
        offer_id: 'meal_campfire_stew',
        activity_id: 'feed',
        target_id: 'port:campfire_seat_01',
        port_lease_id: seatLease.lease_id,
        utility: 0.65,
        cost: 0.05,
        risk: 0.0,
        deadline_tick: 500,
        interrupt_mask: INTERRUPT_ALARM,
        required_limb_intact: false,
      },
    ],
  );
  const intr = interruptActiveJob(stack, alarmIntent.reason, INTERRUPT_ALARM, 160, leases);
  const activeCountAfterInterrupt = leases.activeByPort.size;
  const resumed = resumeTopJob(stack, 260, leases, 'villager_mara', 2, 200);
  cases.push({
    caseId: 'campfire_meal_interrupted_by_alarm',
    input: { actor_id: 'villager_mara', alarm_event_id: 9001, initial_lease_id: seatLease.lease_id },
    expected: {
      activity_id: alarmIntent.activity_id,
      reason: alarmIntent.reason,
      interrupted_job: alarmIntent.interrupted_job,
      released_lease_id: intr.released_lease_id,
      active_leases_after_interrupt: activeCountAfterInterrupt,
      saved_remaining_ticks: resumed.job.remaining_ticks,
      resumed_offer_id: resumed.job.offer_id,
      resumed_new_lease_id: resumed.job.port_lease_id,
      active_leases_after_resume: leases.activeByPort.size,
    },
  });

  // 2. Severed-limb retreat + limb-required offer rejection
  const injuredNeeds = defaultNeeds({ hunger_01: 0.9, safety_01: 0.6, limb_intact: false, ambient_temp_c: 16.0 });
  const injuredTrace = { records: [] };
  const retreatIntent = planEcology(
    { actor_id: 'scout_bram', family_id: 'human_villager', hysteresis_margin_q: DEFAULT_HYSTERESIS_MARGIN_Q },
    {
      tick: 300,
      visible_entities: [
        { entity_id: 'infirmary_tent', kind: 'shelter', distance_m: 12.0, threat_level_01: 0.0, line_of_sight: true },
      ],
      heard_events: [],
    },
    injuredNeeds,
    [
      {
        offer_id: 'haul_timber',
        activity_id: 'haul',
        target_id: 'mill_yard',
        port_lease_id: null,
        utility: 0.95,
        cost: 0.05,
        risk: 0.0,
        deadline_tick: 900,
        interrupt_mask: INTERRUPT_ANY_EMERGENCY,
        required_limb_intact: true,
      },
    ],
    injuredTrace,
  );
  cases.push({
    caseId: 'severed_limb_retreat',
    input: { actor_id: 'scout_bram', limb_intact: false, safety_01: 0.6 },
    expected: {
      injury_retreat_urgency: injuryRetreatUrgency(injuredNeeds),
      activity_id: retreatIntent.activity_id,
      action_primitive: retreatIntent.action_primitive,
      reason: retreatIntent.reason,
      target: retreatIntent.target,
      haul_rejected_for_limb: injuredTrace.records[0].rejected_candidates.some(
        (c) => c.candidate_id === 'job:haul_timber' && c.rejected_reason === 'limb_not_intact',
      ),
    },
  });

  // 3. Deer acoustic alert: ears perk up (ActionChannel::Ear / primitive: glance)
  const deerIntent = planEcology(
    { actor_id: 'forest_deer_01', family_id: 'deer', hysteresis_margin_q: DEFAULT_HYSTERESIS_MARGIN_Q },
    {
      tick: 500,
      visible_entities: [],
      heard_events: [{ event_id: 4040, perceived_db: 48.0, alert_triggered: true }],
    },
    defaultNeeds(),
    [
      {
        offer_id: 'graze_meadow',
        activity_id: 'graze',
        target_id: 'meadow_patch_3',
        port_lease_id: null,
        utility: 0.6,
        cost: 0.05,
        risk: 0.0,
        deadline_tick: 900,
        interrupt_mask: INTERRUPT_ANY_EMERGENCY,
        required_limb_intact: false,
      },
    ],
  );
  cases.push({
    caseId: 'deer_acoustic_alert_ear_perk',
    input: { actor_id: 'forest_deer_01', family_id: 'deer', sound_event_id: 4040 },
    expected: {
      clade: deerIntent.clade,
      activity_id: deerIntent.activity_id,
      action_primitive: deerIntent.action_primitive,
      action_channel: deerIntent.action_channel,
      reason: deerIntent.reason,
      target: deerIntent.target,
    },
  });

  // 4. Frost-night warmth seeking
  const frostNeeds = stepNeeds(
    defaultNeeds({ hunger_01: 0.45, warmth_01: 0.25, ambient_temp_c: -10.0 }),
    { dt_hours: 1.0, near_heat_source: false, eating: false, resting: false, socializing: false, under_threat: false },
  );
  const frostIntent = planEcology(
    { actor_id: 'wolf_frost_01', family_id: 'wolf', hysteresis_margin_q: DEFAULT_HYSTERESIS_MARGIN_Q },
    {
      tick: 700,
      visible_entities: [
        { entity_id: 'campfire_north', kind: 'campfire', distance_m: 8.5, threat_level_01: 0.0, line_of_sight: true },
      ],
      heard_events: [],
    },
    frostNeeds,
    [
      {
        offer_id: 'forage_berries',
        activity_id: 'forage',
        target_id: 'bush_01',
        port_lease_id: null,
        utility: 0.65,
        cost: 0.1,
        risk: 0.05,
        deadline_tick: 1200,
        interrupt_mask: INTERRUPT_ANY_EMERGENCY,
        required_limb_intact: false,
      },
    ],
  );
  cases.push({
    caseId: 'frost_night_warmth_seeking',
    input: { actor_id: 'wolf_frost_01', ambient_temp_c: -10.0 },
    expected: {
      warmth_after_1h_frost: frostNeeds.warmth_01,
      frost_warmth_urgency: frostNightWarmthUrgency(frostNeeds),
      activity_id: frostIntent.activity_id,
      action_primitive: frostIntent.action_primitive,
      reason: frostIntent.reason,
      target: frostIntent.target,
    },
  });

  // 5. Unseen threat & unseen target non-omniscience
  const nonOmniIntent = planEcology(
    { actor_id: 'guard_orin', family_id: 'human_villager', hysteresis_margin_q: DEFAULT_HYSTERESIS_MARGIN_Q },
    {
      tick: 800,
      visible_entities: [
        { entity_id: 'ambush_stalker_behind_wall', kind: 'threat', distance_m: 4.0, threat_level_01: 1.0, line_of_sight: false },
        { entity_id: 'hidden_chest', kind: 'food', distance_m: 3.0, threat_level_01: 0.0, line_of_sight: false },
      ],
      heard_events: [],
    },
    defaultNeeds({ hunger_01: 0.5, ambient_temp_c: 18.0 }),
    [
      {
        offer_id: 'loot_hidden_chest',
        activity_id: 'forage',
        target_id: 'hidden_chest',
        port_lease_id: null,
        utility: 0.99,
        cost: 0.0,
        risk: 0.0,
        deadline_tick: 1200,
        interrupt_mask: INTERRUPT_ANY_EMERGENCY,
        required_limb_intact: false,
      },
      {
        offer_id: 'patrol_gate',
        activity_id: 'patrol',
        target_id: 'south_gate',
        port_lease_id: null,
        utility: 0.5,
        cost: 0.05,
        risk: 0.0,
        deadline_tick: 1200,
        interrupt_mask: INTERRUPT_ANY_EMERGENCY,
        required_limb_intact: false,
      },
    ],
  );
  cases.push({
    caseId: 'unseen_threat_non_omniscience',
    input: { actor_id: 'guard_orin', occluded_threat: 'ambush_stalker_behind_wall' },
    expected: {
      activity_id: nonOmniIntent.activity_id,
      target: nonOmniIntent.target,
      leaked_unseen_threat: nonOmniIntent.evidence_ids.some((e) => e.includes('ambush_stalker')),
      leaked_unseen_chest: nonOmniIntent.evidence_ids.some((e) => e.includes('hidden_chest')),
    },
  });

  // 6. Hysteresis anti-oscillation + causal_trace OFF vs ON bit-identity
  const hystActor = {
    actor_id: 'worker_talia',
    family_id: 'human_villager',
    current_activity_id: 'patrol',
    current_target_id: 'north_wall',
    hysteresis_margin_q: DEFAULT_HYSTERESIS_MARGIN_Q,
  };
  const hystOffers = [
    {
      offer_id: 'job_a_patrol',
      activity_id: 'patrol',
      target_id: 'north_wall',
      port_lease_id: null,
      utility: 0.6,
      cost: 0.05,
      risk: 0.0,
      deadline_tick: 2000,
      interrupt_mask: INTERRUPT_ANY_EMERGENCY,
      required_limb_intact: false,
    },
    {
      offer_id: 'job_b_gather',
      activity_id: 'gather',
      target_id: 'wood_pile',
      port_lease_id: null,
      utility: 0.63,
      cost: 0.05,
      risk: 0.0,
      deadline_tick: 2000,
      interrupt_mask: INTERRUPT_ANY_EMERGENCY,
      required_limb_intact: false,
    },
  ];
  const hystPerception = { tick: 950, visible_entities: [], heard_events: [] };
  const intentOff = planEcology(hystActor, hystPerception, defaultNeeds(), hystOffers, null);
  const recorder = { records: [] };
  const intentOn = planEcology(hystActor, hystPerception, defaultNeeds(), hystOffers, recorder);
  const bitIdentical = JSON.stringify(intentOff) === JSON.stringify(intentOn);
  cases.push({
    caseId: 'hysteresis_and_causal_trace_zero_side_effect',
    input: { actor_id: 'worker_talia', incumbent: 'patrol', challenger_margin: 0.03 },
    expected: {
      chosen_activity_id: intentOff.activity_id,
      chosen_target: intentOff.target,
      quantized_score: intentOff.quantized_score,
      trace_off_vs_on_bit_identical: bitIdentical,
      trace_records_written: recorder.records.length,
    },
  });

  const body = {
    baselineSha: BASELINE_SHA,
    module: 'ecology_ai_needs_jobs_trace_304b',
    status: 'recorded',
    version: 1,
    cases,
  };
  return {
    ...body,
    sha256: sha256Hex(JSON.stringify(body)),
  };
}

export function verify304bFixture(fixtureObj) {
  const fresh = record304bFixture();
  assert.equal(fixtureObj.baselineSha, BASELINE_SHA);
  assert.equal(fixtureObj.module, 'ecology_ai_needs_jobs_trace_304b');
  assert.equal(fixtureObj.status, 'recorded');
  assert.equal(fixtureObj.version, 1);
  assert.equal(fixtureObj.cases.length, fresh.cases.length);

  const { sha256: declaredSha, ...rest } = fixtureObj;
  assert.equal(declaredSha, sha256Hex(JSON.stringify(rest)), 'embedded sha256 must match payload');
  assert.equal(declaredSha, fresh.sha256, 'fixture sha256 must match fresh deterministic recording');

  for (let i = 0; i < fresh.cases.length; i += 1) {
    assert.equal(fixtureObj.cases[i].caseId, fresh.cases[i].caseId);
    assert.deepEqual(fixtureObj.cases[i].expected, fresh.cases[i].expected);
  }
}

if (process.env.SEED_RECORD_304B === '1') {
  const payload = `${JSON.stringify(record304bFixture(), null, 2)}\n`;
  fs.mkdirSync(path.dirname(FIXTURE_PATH), { recursive: true });
  fs.writeFileSync(FIXTURE_PATH, payload, 'utf8');
}

test('304B fixture schema, double-record SHA-256 determinism, and committed parity', () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'seed-304b-'));
  try {
    const rec1 = `${JSON.stringify(record304bFixture(), null, 2)}\n`;
    const rec2 = `${JSON.stringify(record304bFixture(), null, 2)}\n`;
    const p1 = path.join(tmpDir, 'rec1.json');
    const p2 = path.join(tmpDir, 'rec2.json');
    fs.writeFileSync(p1, rec1, 'utf8');
    fs.writeFileSync(p2, rec2, 'utf8');

    const h1 = sha256Hex(fs.readFileSync(p1, 'utf8'));
    const h2 = sha256Hex(fs.readFileSync(p2, 'utf8'));
    assert.equal(h1, h2, 'double-record file SHA-256 must match 100%');

    assert.equal(fs.existsSync(FIXTURE_PATH), true, 'fixtures/native/304b.json must exist');
    const committedText = fs.readFileSync(FIXTURE_PATH, 'utf8');
    assert.equal(sha256Hex(committedText), h1, 'committed 304b.json must match fresh oracle');

    const parsed = JSON.parse(committedText);
    verify304bFixture(parsed);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('304B ecology AI, needs, daily jobs, acoustics, non-omniscience, and trace invariants', () => {
  const fixture = record304bFixture();
  const byId = new Map(fixture.cases.map((c) => [c.caseId, c.expected]));

  const meal = byId.get('campfire_meal_interrupted_by_alarm');
  assert.equal(meal.activity_id, 'alert');
  assert.equal(meal.interrupted_job, 'meal_campfire_stew');
  assert.equal(meal.released_lease_id, 1);
  assert.equal(meal.active_leases_after_interrupt, 0);
  assert.equal(meal.saved_remaining_ticks, 180);
  assert.equal(meal.resumed_offer_id, 'meal_campfire_stew');
  assert.equal(meal.active_leases_after_resume, 1);

  const limb = byId.get('severed_limb_retreat');
  assert.ok(limb.injury_retreat_urgency >= 0.82);
  assert.equal(limb.activity_id, 'retreat');
  assert.equal(limb.action_primitive, 'flee_panic');
  assert.equal(limb.target, 'infirmary_tent');
  assert.equal(limb.haul_rejected_for_limb, true);

  const deer = byId.get('deer_acoustic_alert_ear_perk');
  assert.equal(deer.clade, 'cervid');
  assert.equal(deer.activity_id, 'investigate_sound');
  assert.equal(deer.action_primitive, 'glance');
  assert.equal(deer.action_channel, 'ear');
  assert.equal(deer.target, 'sound:4040');

  const frost = byId.get('frost_night_warmth_seeking');
  assert.ok(frost.warmth_after_1h_frost < 0.25);
  assert.ok(frost.frost_warmth_urgency > 0.85);
  assert.equal(frost.activity_id, 'shelter');
  assert.equal(frost.action_primitive, 'huddle');
  assert.equal(frost.target, 'campfire_north');

  const nonOmni = byId.get('unseen_threat_non_omniscience');
  assert.equal(nonOmni.activity_id, 'patrol');
  assert.equal(nonOmni.target, 'south_gate');
  assert.equal(nonOmni.leaked_unseen_threat, false);
  assert.equal(nonOmni.leaked_unseen_chest, false);

  const hyst = byId.get('hysteresis_and_causal_trace_zero_side_effect');
  assert.equal(hyst.chosen_activity_id, 'patrol');
  assert.equal(hyst.chosen_target, 'north_wall');
  assert.equal(hyst.trace_off_vs_on_bit_identical, true);
  assert.equal(hyst.trace_records_written, 1);
});

test('304B negative tamper detection: mutating an expected value fails verification', () => {
  const tampered = record304bFixture();
  const target = tampered.cases.find((c) => c.caseId === 'unseen_threat_non_omniscience');
  assert.ok(target, 'expected unseen_threat_non_omniscience case');
  target.expected.leaked_unseen_threat = true;
  assert.throws(() => verify304bFixture(tampered));
});
