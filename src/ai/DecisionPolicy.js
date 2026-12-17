/**
 * @file src/ai/DecisionPolicy.js
 * Pure, deterministic, proposal-only intent selection for Turn 18
 * (docs/UNIVERSAL_WORLD_FRAMEWORK_PLAN.md section 4.3).
 *
 * Canonical `self.values` scales:
 * - `intelligence`: finite number on the repo's D&D scale [0, 30] (default 10).
 *   Maps to planning/prediction depth: <= 5 -> depth 0 (instinctive),
 *   6..11 -> depth 1 (tactical), >= 12 -> depth 2 (strategic).
 *   Intelligence changes considered options and prediction depth; it NEVER
 *   reveals hidden/occluded targets or bypasses faction, cost, or reachability.
 * - `morale`: finite number clamped to [0, 1] (default 0.5 neutral).
 * - `hunger`: finite number clamped to [0, 1] (default 0.5 neutral; 0 full, 1 starving).
 * - `boldness`: finite number clamped to [0, 1] (default 0.5 neutral; 0 cautious, 1 bold).
 * - `sociability`: finite number clamped to [0, 1] (default 0.5 neutral; 0 solitary, 1 cooperative).
 * - Optional exposure fields (`coldExposure`, `heatExposure`): finite numbers >= 0 (clamped to [0, 2]).
 * - Optional short-term mood modifiers (`tension`, `trust`, `fear`): finite numbers clamped to [0, 1]
 *   (default 0 when omitted; derived on demand by `ActorDisposition.decisionSelf` from recent valid `known` facts).
 *
 * Guarantees:
 * - Zero mutable module state, zero extra clocks, zero DOM/Three.js dependencies.
 * - Strict pure-data validation using own enumerable data descriptors (never invokes getters).
 * - Rejects malformed input with frozen `{ ok: false, reason }`; returns `null` when no eligible
 *   candidate exists; returns frozen `{ id, reasons }` on selection.
 * - `roll(purpose, ordinal)` is invoked ONLY to break ties among top-scoring candidates (sorted
 *   by Unicode code point on `id` first), never when a unique winner exists.
 * - `known` expiry matches StatusEffects strictly: `frame.gameSec >= entry.expiresAt` is expired,
 *   and `entry.observedAt > frame.gameSec` (not yet observed) is ignored.
 */

import {
  CANONICAL_DAY_PHASES,
  SECONDS_PER_DAY,
  SECONDS_PER_HOUR,
  resolveDayPhase,
} from '../time/CalendarRules.js';
import { subject, subjectKey } from '../domain/world/WorldContext.js';

const DANGEROUS_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const VALID_PHASES = new Set(CANONICAL_DAY_PHASES);
const INPUT_KEYS = new Set(['self', 'known', 'candidates', 'frame', 'roll']);
const SUBJECT_KEYS = ['key', 'kind', 'tags', 'values'];
const CANDIDATE_KEYS = ['id', 'verb', 'targetKey', 'score', 'features'];
const KNOWN_ALLOWED_KEYS = new Set([
  'key',
  'observedAt',
  'expiresAt',
  'kind',
  'verb',
  'eventId',
  'sourceKey',
  'targetKey',
  'actorId',
  'role',
  'outcome',
  'relation',
  'valence',
  'weight',
  'visible',
  'tags',
]);
const KNOWN_STRING_FIELDS = new Set([
  'kind',
  'verb',
  'eventId',
  'sourceKey',
  'targetKey',
  'actorId',
  'role',
  'outcome',
  'relation',
]);

const NOCTURNAL_PHASES = new Set(['night', 'midnight']);
const CREPUSCULAR_PHASES = new Set(['dawn', 'dusk', 'golden_hour']);
const DIURNAL_PHASES = new Set(['morning', 'noon', 'afternoon']);
const PHASE_DEFAULT_HOUR = Object.freeze({
  midnight: 2,
  dawn: 6,
  morning: 9,
  noon: 12,
  afternoon: 14,
  golden_hour: 17,
  dusk: 19,
  night: 22,
});

const FOOD_TAKE_VERBS = new Set([
  'grab',
  'take',
  'steal',
  'contest_food',
  'contest',
  'claim_food',
  'forage',
  'feed',
  'eat',
  'scavenge',
]);
const SHARE_VERBS = new Set([
  'share',
  'share_food',
  'cooperate',
  'assist',
  'help',
  'heal',
  'offer',
  'gift',
  'trade',
  'gossip',
  'chat',
  'parley',
]);
const WARN_VERBS = new Set([
  'warn',
  'alert',
  'signal',
  'report',
  'guard_food',
  'guard',
  'watch',
]);
const YIELD_VERBS = new Set([
  'yield',
  'yield_food',
  'retreat',
  'flee',
  'avoid',
  'evade',
  'back_off',
  'hide',
  'detour',
  'scatter',
  'veer',
  'return',
]);
const CONFLICT_VERBS = new Set([
  'confront',
  'attack',
  'fight',
  'defend',
  'strike',
  'counter',
  'threaten',
  'ambush',
  'charge',
  'hostile',
  'flank',
  'pin',
]);
const SHELTER_VERBS = new Set([
  'shelter',
  'rest',
  'sleep',
  'warm_up',
  'roost',
  'burrow',
]);

const TEMPERAMENT_PROFILES = Object.freeze({
  contract_minded: Object.freeze({ intelligence: 12, morale: 0.65, boldness: 0.5, sociability: 0.48 }),
  warm_outspoken: Object.freeze({ intelligence: 10, morale: 0.62, boldness: 0.62, sociability: 0.78 }),
  quiet_observant: Object.freeze({ intelligence: 12, morale: 0.55, boldness: 0.4, sociability: 0.3 }),
  frugal_careful: Object.freeze({ intelligence: 11, morale: 0.52, boldness: 0.3, sociability: 0.38 }),
  hospitable_chatty: Object.freeze({ intelligence: 10, morale: 0.6, boldness: 0.5, sociability: 0.85 }),
  stubborn_proud: Object.freeze({ intelligence: 10, morale: 0.7, boldness: 0.75, sociability: 0.36 }),
});

const NEUTRAL_VALUES = Object.freeze({
  intelligence: 10,
  morale: 0.5,
  hunger: 0.5,
  boldness: 0.5,
  sociability: 0.5,
});

const TIE_EPSILON = 1e-12;
const MAX_JSON_DEPTH = 16;
const DEFAULT_MAX_KNOWN = 32;
const MAX_REASONS = 8;

const hasOwn = (obj, key) => Object.prototype.hasOwnProperty.call(obj, key);
const fail = reason => Object.freeze({ ok: false, reason });
const cleanZero = v => (v === 0 ? 0 : v);
const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);
const clamp01 = v => clamp(v, 0, 1);
const isNonEmptyTrimmed = v => typeof v === 'string' && v.length > 0 && v.trim() === v;
const isFiniteNumber = v => typeof v === 'number' && Number.isFinite(v);
const isNonNegativeFinite = v => isFiniteNumber(v) && v >= 0;

function compareCodePoint(a, b) {
  if (a === b) return 0;
  let i = 0;
  while (i < a.length && i < b.length) {
    const ca = a.codePointAt(i);
    const cb = b.codePointAt(i);
    if (ca !== cb) return ca < cb ? -1 : 1;
    i += ca > 0xffff ? 2 : 1;
  }
  return a.length < b.length ? -1 : 1;
}

function inspectPlainRecord(value) {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) return null;
  const proto = Object.getPrototypeOf(value);
  if (proto !== Object.prototype && proto !== null) return null;
  const keys = Reflect.ownKeys(value);
  for (let i = 0; i < keys.length; i += 1) {
    const k = keys[i];
    if (typeof k !== 'string' || DANGEROUS_KEYS.has(k)) return null;
    const desc = Object.getOwnPropertyDescriptor(value, k);
    if (!desc || !desc.enumerable || !hasOwn(desc, 'value')) return null;
  }
  return keys;
}

function isDensePlainArray(value) {
  if (!Array.isArray(value) || Object.getPrototypeOf(value) !== Array.prototype) return false;
  if (Reflect.ownKeys(value).length !== value.length + 1) return false;
  for (let i = 0; i < value.length; i += 1) {
    const desc = Object.getOwnPropertyDescriptor(value, i);
    if (!desc || !desc.enumerable || !hasOwn(desc, 'value')) return false;
  }
  return true;
}

function isPureJson(value, depth, seen) {
  if (value === null) return true;
  const t = typeof value;
  if (t === 'string' || t === 'boolean') return true;
  if (t === 'number') return Number.isFinite(value);
  if (t !== 'object' || depth > MAX_JSON_DEPTH || seen.has(value)) return false;
  seen.add(value);
  if (Array.isArray(value)) {
    if (!isDensePlainArray(value)) {
      seen.delete(value);
      return false;
    }
    for (let i = 0; i < value.length; i += 1) {
      if (!isPureJson(value[i], depth + 1, seen)) {
        seen.delete(value);
        return false;
      }
    }
    seen.delete(value);
    return true;
  }
  const keys = inspectPlainRecord(value);
  if (!keys) {
    seen.delete(value);
    return false;
  }
  for (let i = 0; i < keys.length; i += 1) {
    if (!isPureJson(value[keys[i]], depth + 1, seen)) {
      seen.delete(value);
      return false;
    }
  }
  seen.delete(value);
  return true;
}

function hasExactKeys(keys, expected) {
  if (keys.length !== expected.length) return false;
  const set = new Set(keys);
  for (let i = 0; i < expected.length; i += 1) {
    if (!set.has(expected[i])) return false;
  }
  return true;
}

function parseNumericMap(raw) {
  const keys = inspectPlainRecord(raw);
  if (!keys) return null;
  keys.sort(compareCodePoint);
  const out = {};
  for (let i = 0; i < keys.length; i += 1) {
    const k = keys[i];
    if (!isNonEmptyTrimmed(k) || hasOwn(Object.prototype, k)) return null;
    const v = raw[k];
    if (!isFiniteNumber(v)) return null;
    out[k] = cleanZero(v);
  }
  return out;
}

function parseStringTags(raw) {
  if (!isDensePlainArray(raw)) return null;
  const set = new Set();
  for (let i = 0; i < raw.length; i += 1) {
    if (!isNonEmptyTrimmed(raw[i])) return null;
    set.add(raw[i]);
  }
  return [...set].sort(compareCodePoint);
}

function parseSubject(raw) {
  const keys = inspectPlainRecord(raw);
  if (!keys || !hasExactKeys(keys, SUBJECT_KEYS)) return null;
  const { key, kind, tags, values } = raw;
  if (!isNonEmptyTrimmed(key) || !isNonEmptyTrimmed(kind)) return null;
  const cleanTags = parseStringTags(tags);
  if (!cleanTags) return null;
  const cleanValues = parseNumericMap(values);
  if (!cleanValues) return null;
  return { key, kind, tags: cleanTags, tagSet: new Set(cleanTags), values: cleanValues };
}

function parseKnownRecord(raw) {
  const keys = inspectPlainRecord(raw);
  if (!keys) return null;
  for (let i = 0; i < keys.length; i += 1) {
    if (!KNOWN_ALLOWED_KEYS.has(keys[i])) return null;
  }
  if (!hasOwn(raw, 'key') || !hasOwn(raw, 'observedAt') || !hasOwn(raw, 'expiresAt')) return null;
  if (!isNonEmptyTrimmed(raw.key)) return null;
  if (!isNonNegativeFinite(raw.observedAt)) return null;
  if (raw.expiresAt !== null && (!isNonNegativeFinite(raw.expiresAt) || raw.expiresAt < raw.observedAt)) {
    return null;
  }
  const out = {
    key: raw.key,
    observedAt: cleanZero(raw.observedAt),
    expiresAt: raw.expiresAt === null ? null : cleanZero(raw.expiresAt),
  };
  const sorted = [...keys].sort(compareCodePoint);
  for (let i = 0; i < sorted.length; i += 1) {
    const k = sorted[i];
    if (k === 'key' || k === 'observedAt' || k === 'expiresAt') continue;
    const v = raw[k];
    if (KNOWN_STRING_FIELDS.has(k)) {
      if (v === null) {
        if (k !== 'sourceKey' && k !== 'targetKey' && k !== 'actorId') return null;
        out[k] = null;
      } else if (isNonEmptyTrimmed(v)) {
        out[k] = v;
      } else {
        return null;
      }
    } else if (k === 'valence') {
      if (!isFiniteNumber(v)) return null;
      out.valence = cleanZero(clamp(v, -1, 1));
    } else if (k === 'weight') {
      if (!isNonNegativeFinite(v)) return null;
      out.weight = cleanZero(clamp(v, 0, 2));
    } else if (k === 'visible') {
      if (typeof v !== 'boolean') return null;
      out.visible = v;
    } else if (k === 'tags') {
      const cleanTags = parseStringTags(v);
      if (!cleanTags) return null;
      out.tags = cleanTags;
    }
  }
  return out;
}

function compareKnown(a, b) {
  return (
    a.observedAt - b.observedAt ||
    compareCodePoint(a.key, b.key) ||
    compareCodePoint(a.eventId ?? '', b.eventId ?? '') ||
    compareCodePoint(a.kind ?? '', b.kind ?? '') ||
    compareCodePoint(a.role ?? '', b.role ?? '') ||
    compareCodePoint(a.outcome ?? '', b.outcome ?? '') ||
    compareCodePoint(a.targetKey ?? '', b.targetKey ?? '')
  );
}

function parseKnownList(raw) {
  if (!isDensePlainArray(raw)) return fail('invalid_known');
  const seen = new Set();
  const out = new Array(raw.length);
  for (let i = 0; i < raw.length; i += 1) {
    const entry = parseKnownRecord(raw[i]);
    if (!entry) return fail('invalid_known_record');
    if (entry.eventId !== undefined) {
      const dedupeKey = JSON.stringify([entry.key, entry.eventId, entry.role ?? '']);
      if (seen.has(dedupeKey)) return fail('duplicate_known_record');
      seen.add(dedupeKey);
    }
    out[i] = entry;
  }
  out.sort(compareKnown);
  return { ok: true, list: out };
}

function parseFrame(raw) {
  const keys = inspectPlainRecord(raw);
  if (!keys || !isPureJson(raw, 0, new Set())) return null;
  if (!hasOwn(raw, 'gameSec') || !isNonNegativeFinite(raw.gameSec)) return null;
  const gameSec = cleanZero(raw.gameSec);
  if (hasOwn(raw, 'paused') && typeof raw.paused !== 'boolean') return null;
  let hour;
  if (hasOwn(raw, 'hour')) {
    if (!isFiniteNumber(raw.hour) || raw.hour < 0 || raw.hour >= 24) return null;
    hour = cleanZero(raw.hour);
  }
  let phase;
  if (hasOwn(raw, 'phase')) {
    if (typeof raw.phase !== 'string' || !VALID_PHASES.has(raw.phase)) return null;
    phase = raw.phase;
  } else if (hour !== undefined) {
    phase = resolveDayPhase(Math.floor(hour * SECONDS_PER_HOUR));
  } else {
    phase = resolveDayPhase(Math.floor(gameSec) % SECONDS_PER_DAY);
  }
  if (hour === undefined) {
    hour = PHASE_DEFAULT_HOUR[phase] ?? 12;
  }
  let ordinal = 0;
  if (hasOwn(raw, 'tick') && Number.isSafeInteger(raw.tick) && raw.tick >= 0) {
    ordinal = raw.tick;
  }
  return { gameSec, phase, hour, ordinal };
}

function parseCandidates(raw) {
  if (!isDensePlainArray(raw)) return fail('invalid_candidates');
  const seen = new Set();
  const out = new Array(raw.length);
  for (let i = 0; i < raw.length; i += 1) {
    const item = raw[i];
    const keys = inspectPlainRecord(item);
    if (!keys || !hasExactKeys(keys, CANDIDATE_KEYS)) return fail('invalid_candidate');
    const { id, verb, targetKey, score, features } = item;
    if (!isNonEmptyTrimmed(id)) return fail('invalid_candidate');
    if (seen.has(id)) return fail('duplicate_candidate_id');
    if (!isNonEmptyTrimmed(verb) || DANGEROUS_KEYS.has(verb) || hasOwn(Object.prototype, verb)) {
      return fail('invalid_candidate');
    }
    if (targetKey !== null && !isNonEmptyTrimmed(targetKey)) return fail('invalid_candidate');
    if (!isFiniteNumber(score)) return fail('invalid_candidate');
    const cleanFeatures = parseNumericMap(features);
    if (!cleanFeatures) return fail('invalid_candidate');
    seen.add(id);
    out[i] = { id, verb, targetKey, score: cleanZero(score), features: cleanFeatures };
  }
  return { ok: true, list: out };
}

function circadianBias(tagSet, phase) {
  if (tagSet.has('nocturnal')) {
    if (NOCTURNAL_PHASES.has(phase)) return { bias: 0.5, reason: 'nocturnal_active' };
    if (phase === 'dusk' || phase === 'dawn') return { bias: 0.1, reason: null };
    return { bias: -0.5, reason: 'nocturnal_day_penalty' };
  }
  if (tagSet.has('diurnal')) {
    if (DIURNAL_PHASES.has(phase)) return { bias: 0.4, reason: 'diurnal_active' };
    if (phase === 'dawn' || phase === 'golden_hour') return { bias: 0.1, reason: null };
    return { bias: -0.45, reason: 'diurnal_night_penalty' };
  }
  if (tagSet.has('crepuscular')) {
    if (CREPUSCULAR_PHASES.has(phase)) return { bias: 0.4, reason: 'crepuscular_active' };
    if (NOCTURNAL_PHASES.has(phase)) return { bias: 0.05, reason: null };
    return { bias: -0.35, reason: 'crepuscular_off_peak' };
  }
  return { bias: 0, reason: null };
}

function aggregateKnownForTarget(activeKnown, targetKey) {
  let grievance = 0;
  let distrust = 0;
  let caution = 0;
  let trust = 0;
  let generosity = 0;
  let hasVisible = false;
  for (let i = 0; i < activeKnown.length; i += 1) {
    const item = activeKnown[i];
    const e = item.entry;
    if (e.key !== targetKey) continue;
    if (e.visible !== false) hasVisible = true;
    const w = item.weight;
    if (e.valence !== undefined) {
      if (e.valence < 0) grievance += -e.valence * w;
      else if (e.valence > 0) trust += e.valence * w;
      continue;
    }
    const { role, outcome, relation, kind } = e;
    if (outcome === 'reconciled' || kind === 'truce') {
      grievance = Math.max(0, grievance - 0.8 * w);
      distrust = Math.max(0, distrust - 0.5 * w);
      trust += 0.3 * w;
      continue;
    }
    if (
      outcome === 'shared' ||
      relation === 'ally' ||
      relation === 'cooperative' ||
      kind === 'share' ||
      kind === 'help' ||
      kind === 'gift'
    ) {
      trust += 0.9 * w;
      continue;
    }
    if (role === 'winner' && (kind === 'ration_contest' || outcome === 'won')) {
      generosity += 0.75 * w;
      continue;
    }
    if (role === 'loser' && (outcome === 'lost' || outcome === 'rejected' || kind === 'ration_contest' || kind === 'theft')) {
      grievance += 1.0 * w;
      caution += 0.5 * w;
      continue;
    }
    if (
      role === 'witness' &&
      (kind === 'theft' || kind === 'assault' || kind === 'attack' || kind === 'ration_contest' ||
        outcome === 'stolen' || outcome === 'forced' || outcome === 'contested')
    ) {
      distrust += 0.85 * w;
      caution += 0.6 * w;
      continue;
    }
    if (relation === 'hostile' || outcome === 'hostile' || kind === 'attack' || kind === 'assault') {
      grievance += 1.0 * w;
      caution += 0.35 * w;
      continue;
    }
    if (relation === 'rival' || relation === 'wary') {
      grievance += 0.45 * w;
      caution += 0.4 * w;
    }
  }
  return {
    grievance: clamp(grievance, 0, 3),
    distrust: clamp(distrust, 0, 3),
    caution: clamp(caution, 0, 3),
    trust: clamp(trust, 0, 3),
    generosity: clamp(generosity, 0, 3),
    hasVisible,
  };
}

function evaluateCandidate(cand, state, activeKnown, circadian) {
  const f = cand.features;
  const { verb, targetKey } = cand;
  const { intelligence, depth, morale, hunger, boldness, sociability, coldExposure, heatExposure, tension, trust, fear } = state;

  if (f.visible === 0 || (f.hidden ?? 0) > 0 || (f.occluded ?? 0) > 0 || f.reachable === 0 || f.affordable === 0) {
    return null;
  }
  if (f.minIntelligence !== undefined && intelligence < f.minIntelligence) {
    return null;
  }
  if (f.complexity !== undefined && depth < f.complexity) {
    return null;
  }

  const factSummary = targetKey !== null ? aggregateKnownForTarget(activeKnown, targetKey) : null;
  if ((f.requiresKnown ?? 0) > 0 && (!factSummary || !factSummary.hasVisible)) {
    return null;
  }

  const mDelta = morale - 0.5;
  const hDelta = hunger - 0.5;
  const bDelta = boldness - 0.5;
  const sDelta = sociability - 0.5;

  const isFoodTake = FOOD_TAKE_VERBS.has(verb) || (f.foodTake ?? 0) > 0;
  const isShare = SHARE_VERBS.has(verb) || (f.share ?? 0) > 0;
  const isWarn = WARN_VERBS.has(verb) || (f.alert ?? 0) > 0;
  const isYield = YIELD_VERBS.has(verb) || (f.yield ?? 0) > 0;
  const isConflict = CONFLICT_VERBS.has(verb) || (f.conflict ?? 0) > 0;
  const isShelter = SHELTER_VERBS.has(verb) || (f.shelter ?? 0) > 0;

  const food = clamp(f.food ?? (isFoodTake ? 1 : 0), 0, 2);
  const owned = clamp(f.owned ?? 0, 0, 2);
  const risk = clamp(f.risk ?? 0, 0, 2);
  const allyCount = clamp(f.allyCount ?? 0, 0, 3);
  const activeWeight = clamp(f.active ?? (isFoodTake || isConflict ? 1 : isShare || isWarn ? 0.4 : 0), 0, 2);
  const restWeight = clamp(f.restful ?? (isShelter ? 1 : isYield ? 0.8 : 0), 0, 2);

  let total = cand.score;
  const notes = new Map();
  const add = (tag, delta) => {
    if (!Number.isFinite(delta) || delta === 0) return;
    total += delta;
    if (tag) notes.set(tag, (notes.get(tag) ?? 0) + delta);
  };
  if (cand.score !== 0) notes.set('base_score', cand.score);

  // Circadian alignment (diurnal / nocturnal / crepuscular)
  if (circadian.bias !== 0) {
    if (activeWeight > 0) add(circadian.reason, circadian.bias * 2.0 * activeWeight);
    if (restWeight > 0) add(circadian.reason, -circadian.bias * 2.0 * restWeight);
  }

  // Hunger and food drives
  if (food > 0) {
    if (isFoodTake && !isShare) add('hunger_drive', hDelta * 6.0 * food);
    if (isShare) add(hDelta <= 0 ? 'satiety_share' : 'hunger_drive', -hDelta * 4.0 * food);
    if (isYield) add(hDelta <= 0 ? 'satiety_yield' : 'hunger_drive', -hDelta * 3.0 * food);
    if (isConflict) add('hunger_drive', hDelta * 3.0 * food);
  }

  // Boldness, morale, and ownership posture
  if (isConflict) {
    add(bDelta >= 0 ? 'bold_push' : 'cautious_yield', bDelta * 7.0);
    add('morale_factor', mDelta * 2.5);
    if (owned > 0) add('owned_caution', -owned * 0.4);
  }
  if (isFoodTake && !isShare) {
    if (owned > 0) {
      add(bDelta >= 0 ? 'bold_push' : 'cautious_yield', bDelta * 2.0 * owned);
      add('morale_factor', mDelta * 1.0 * owned);
      add('owned_caution', -owned * 0.8);
    } else if (bDelta < 0) {
      add('cautious_yield', bDelta * 0.6);
    }
  }
  if (isYield) {
    add(bDelta <= 0 ? 'cautious_yield' : 'bold_push', -bDelta * 5.5);
    add('morale_factor', -mDelta * 2.5);
  }
  if (risk > 0) {
    const aversion = Math.max(0, 0.65 - boldness);
    if (aversion > 0) add('risk_aversion', -risk * aversion * 4.0);
  }

  // Sociability and group cues
  if (isShare) {
    add('social_share', sDelta * 6.0);
    if (allyCount > 0) add('ally_support', allyCount * 0.6 * sociability);
    if (owned > 0) add('owned_caution', -owned * 0.6);
  }
  if (isWarn) {
    add('social_alert', sDelta * 4.5);
    if (allyCount > 0) add('ally_support', allyCount * 0.8 * sociability);
    if (owned > 0) add('owned_alert', owned * 0.6);
  }
  if (isFoodTake && !isShare && (owned > 0 || allyCount > 0)) {
    add('social_restraint', -sDelta * 1.5);
  }
  if (isConflict && allyCount === 0 && (f.coordination ?? 0) <= 0) {
    add('social_restraint', -sDelta * 1.0);
  }

  // Immediate depth-0 features
  const power = (f.power ?? 0) + (f.damage ?? 0);
  if (power !== 0) add('power_gain', power * 1.8);
  if ((f.urgency ?? 0) !== 0) add('urgency', f.urgency * 2.0);
  if ((f.distance ?? 0) > 0) add('proximity', -f.distance * 0.15);
  if ((isShelter || (f.warmth ?? 0) > 0) && coldExposure > 0) {
    add('cold_shelter', (isShelter ? 2.5 : 0) * coldExposure + (f.warmth ?? 0) * 3.0 * coldExposure);
  }
  if ((isShelter || (f.cooling ?? 0) > 0) && heatExposure > 0) {
    add('heat_shelter', (isShelter ? 2.0 : 0) * heatExposure + (f.cooling ?? 0) * 3.0 * heatExposure);
  }

  // Tactical depth-1 features (intelligence >= 6)
  if (depth >= 1) {
    const weakness = (f.weakness ?? 0) + (f.vulnerable ?? 0) + (f.lowHp ?? 0);
    if (weakness !== 0) add('tactical_weakness', weakness * 2.2);
    if ((f.flank ?? 0) !== 0) add('tactical_position', f.flank * (0.8 + sociability * 0.8));
    if ((f.cover ?? 0) !== 0) add('tactical_position', f.cover * (1.2 - boldness * 0.6));
    if ((f.coordination ?? 0) !== 0) add('tactical_coordination', f.coordination * (0.8 + sociability * 2.4));
    if ((f.focus ?? 0) !== 0) add('tactical_focus', f.focus * 1.8);
    if ((f.cost ?? 0) !== 0) add('cost_penalty', -f.cost * 0.8);
    if ((f.witnessRisk ?? 0) !== 0) add('witness_risk', -f.witnessRisk * 1.4);
  }

  // Strategic depth-2 features (intelligence >= 12)
  if (depth >= 2) {
    const lookahead = (f.lookahead ?? 0) + (f.futureValue ?? 0) + (f.followUp ?? 0);
    if (lookahead !== 0) add('strategic_lookahead', lookahead * 2.6);
    const counterRisk = (f.counterRisk ?? 0) + (f.retaliation ?? 0);
    if (counterRisk !== 0) add('strategic_counter_risk', -counterRisk * 2.8);
    const priority = (f.priorityTarget ?? 0) + (f.healer ?? 0) + (f.caster ?? 0);
    if (priority !== 0) add('strategic_priority', priority * 2.4);
    if ((f.objective ?? 0) !== 0) add('strategic_objective', f.objective * 2.5);
    const diplomacy = (f.diplomacy ?? 0) + (f.parley ?? 0);
    if (diplomacy !== 0) add('strategic_diplomacy', diplomacy * (1.2 + sociability * 1.2));
    if ((f.efficiency ?? 0) !== 0) add('strategic_efficiency', f.efficiency * 1.8);
    if ((f.distance ?? 0) > 0) add('proximity', f.distance * 0.08);
  }

  // Short-term mood modifiers (optional, 0 when omitted)
  if (tension > 0) {
    if (isWarn) add('short_term_tension', tension * 1.4);
    if (isShare) add('short_term_tension', -tension * 0.6);
  }
  if (fear > 0) {
    if (isYield) add('short_term_fear', fear * 2.0);
    if (isShelter) add('short_term_fear', fear * 0.9);
    if (isConflict) add('short_term_fear', -fear * 1.6);
  }
  if (trust > 0) {
    if (isShare) add('short_term_trust', trust * 1.2);
    if (isConflict) add('short_term_trust', -trust * 0.6);
  }

  // Known local facts (prior ration contests, wins, losses, witnesses, trust)
  if (factSummary) {
    const { grievance, distrust, caution, trust, generosity } = factSummary;
    const memScale = depth === 0 ? 0.35 : depth === 1 ? 1.0 : 1.25;
    if (isShare) {
      if (trust > 0) add('prior_trust', trust * 2.4 * memScale);
      if (generosity > 0) add('prior_win_generosity', generosity * 1.8 * memScale);
      if (grievance > 0) add('prior_grievance', -grievance * 3.0 * memScale);
      if (distrust > 0) add('prior_distrust', -distrust * 2.2 * memScale);
    }
    if (isConflict) {
      if (boldness >= 0.45) {
        if (grievance > 0) add('prior_grievance', grievance * 2.8 * memScale);
        if (distrust > 0) add('prior_distrust', distrust * 1.0 * memScale);
        if (trust > 0) add('prior_trust', -trust * 2.2 * memScale);
      } else {
        if (grievance > 0) add('prior_grievance', grievance * 0.5 * memScale);
        if (caution > 0) add('prior_caution', -caution * 1.8 * memScale);
        if (trust > 0) add('prior_trust', -trust * 2.0 * memScale);
      }
    }
    if (isYield) {
      if (boldness < 0.5) {
        if (caution > 0) add('prior_caution', caution * 2.6 * memScale);
        if (grievance > 0) add('prior_grievance', grievance * 1.2 * memScale);
        if (distrust > 0) add('prior_distrust', distrust * 1.4 * memScale);
      } else {
        if (caution > 0) add('prior_caution', caution * 0.4 * memScale);
        if (grievance > 0) add('prior_grievance', -grievance * 0.8 * memScale);
      }
    }
    if (isWarn) {
      if (distrust > 0) add('prior_distrust', distrust * 2.8 * memScale);
      if (grievance > 0) add('prior_grievance', grievance * 1.2 * memScale);
    }
    if (isFoodTake && !isShare) {
      if (grievance > 0) add('prior_grievance', grievance * 1.2 * memScale);
      if (trust > 0) add('prior_trust', -trust * 1.6 * memScale);
      if (generosity > 0) add('prior_win_generosity', -generosity * 1.0 * memScale);
    }
  }

  return { id: cand.id, finalScore: total, notes };
}

function buildReasons(notes, tieReason, sole) {
  const list = [...notes.entries()]
    .filter(([, delta]) => Math.abs(delta) > TIE_EPSILON)
    .sort((a, b) => Math.abs(b[1]) - Math.abs(a[1]) || compareCodePoint(a[0], b[0]))
    .slice(0, MAX_REASONS)
    .map(([tag]) => tag);
  if (tieReason && !list.includes(tieReason)) list.push(tieReason);
  if (!list.length && sole) list.push('sole_candidate');
  return Object.freeze(list);
}

/**
 * Selects one legal intent proposal from caller-supplied candidates using the
 * actor's projected subject values/tags, non-expired local known records, and
 * canonical frame phase/time. Calls `roll(purpose, ordinal)` strictly to break
 * ties among top-scoring candidates.
 *
 * @param {object} input
 * @param {{ key: string, kind: string, tags: ReadonlyArray<string>, values: Record<string, number> }} input.self
 * @param {ReadonlyArray<object>} input.known
 * @param {ReadonlyArray<{ id: string, verb: string, targetKey: string | null, score: number, features: Record<string, number> }>} input.candidates
 * @param {object} input.frame
 * @param {(purpose: string, ordinal: number) => number | { ok: false, reason: string }} [input.roll]
 * @returns {Readonly<{ id: string, reasons: ReadonlyArray<string> }> | null | Readonly<{ ok: false, reason: string }>}
 */
export function chooseIntent(input) {
  const keys = inspectPlainRecord(input);
  if (!keys) return fail('invalid_input');
  for (let i = 0; i < keys.length; i += 1) {
    if (!INPUT_KEYS.has(keys[i])) return fail('unknown_field');
  }

  const parsedSelf = parseSubject(input.self);
  if (!parsedSelf) return fail('invalid_self');

  const parsedFrame = parseFrame(input.frame);
  if (!parsedFrame) return fail('invalid_frame');

  const parsedKnown = parseKnownList(input.known);
  if (!parsedKnown.ok) return parsedKnown;

  const parsedCandidates = parseCandidates(input.candidates);
  if (!parsedCandidates.ok) return parsedCandidates;

  const roll = input.roll;
  if (roll !== undefined && roll !== null && typeof roll !== 'function') {
    return fail('invalid_roll');
  }

  if (parsedCandidates.list.length === 0) return null;

  const { gameSec, phase, ordinal } = parsedFrame;
  const activeKnown = [];
  for (let i = 0; i < parsedKnown.list.length; i += 1) {
    const entry = parsedKnown.list[i];
    if (entry.observedAt > gameSec) continue;
    if (entry.expiresAt !== null && gameSec >= entry.expiresAt) continue;
    let recency = 1;
    if (entry.expiresAt !== null && entry.expiresAt > entry.observedAt) {
      recency = clamp01(0.4 + 0.6 * ((entry.expiresAt - gameSec) / (entry.expiresAt - entry.observedAt)));
    }
    activeKnown.push({ entry, weight: (entry.weight ?? 1) * recency });
  }

  const v = parsedSelf.values;
  const intelligence = clamp(v.intelligence ?? NEUTRAL_VALUES.intelligence, 0, 30);
  const state = {
    intelligence,
    depth: intelligence <= 5 ? 0 : intelligence <= 11 ? 1 : 2,
    morale: clamp01(v.morale ?? NEUTRAL_VALUES.morale),
    hunger: clamp01(v.hunger ?? NEUTRAL_VALUES.hunger),
    boldness: clamp01(v.boldness ?? NEUTRAL_VALUES.boldness),
    sociability: clamp01(v.sociability ?? NEUTRAL_VALUES.sociability),
    coldExposure: clamp(v.coldExposure ?? 0, 0, 2),
    heatExposure: clamp(v.heatExposure ?? 0, 0, 2),
    tension: clamp01(v.tension ?? 0),
    trust: clamp01(v.trust ?? 0),
    fear: clamp01(v.fear ?? 0),
  };

  const circadian = circadianBias(parsedSelf.tagSet, phase);
  const evaluated = [];
  let bestScore = -Infinity;
  for (let i = 0; i < parsedCandidates.list.length; i += 1) {
    const res = evaluateCandidate(parsedCandidates.list[i], state, activeKnown, circadian);
    if (!res) continue;
    evaluated.push(res);
    if (res.finalScore > bestScore) bestScore = res.finalScore;
  }

  if (evaluated.length === 0) return null;

  const tied = evaluated
    .filter(item => Math.abs(bestScore - item.finalScore) <= TIE_EPSILON)
    .sort((a, b) => compareCodePoint(a.id, b.id));

  if (tied.length === 1) {
    const winner = tied[0];
    return Object.freeze({ id: winner.id, reasons: buildReasons(winner.notes, null, evaluated.length === 1) });
  }

  let winner = tied[0];
  let tieReason = 'tie_break_id';
  if (typeof roll === 'function') {
    let draw;
    try {
      draw = roll('decision_tie', ordinal);
    } catch {
      return fail('invalid_roll_value');
    }
    if (draw !== null && typeof draw === 'object' && draw.ok === false && typeof draw.reason === 'string') {
      return fail(draw.reason);
    }
    if (!isFiniteNumber(draw) || draw < 0 || draw >= 1) {
      return fail('invalid_roll_value');
    }
    const index = Math.floor(draw * tied.length);
    winner = tied[index];
    tieReason = 'tie_break_roll';
  }

  return Object.freeze({ id: winner.id, reasons: buildReasons(winner.notes, tieReason, false) });
}

/**
 * Validates a plain numeric map of actor values (used by snapshot loaders).
 * Returns a sorted plain copy on success, or `{ ok: false, reason }` on failure.
 */
export function validateActorValues(raw) {
  const parsed = parseNumericMap(raw);
  if (!parsed) return fail('invalid_values');
  return parsed;
}

/**
 * Derives canonical `self.values` combining neutral defaults, optional household
 * `temperamentTag`, base hints, and explicit overrides (e.g. projected StatusEffects).
 */
export function deriveActorValues(hints = {}, overrides = null) {
  const profile = typeof hints?.temperamentTag === 'string' && hasOwn(TEMPERAMENT_PROFILES, hints.temperamentTag)
    ? TEMPERAMENT_PROFILES[hints.temperamentTag]
    : null;
  const out = {
    intelligence: profile?.intelligence ?? NEUTRAL_VALUES.intelligence,
    morale: profile?.morale ?? NEUTRAL_VALUES.morale,
    hunger: NEUTRAL_VALUES.hunger,
    boldness: profile?.boldness ?? NEUTRAL_VALUES.boldness,
    sociability: profile?.sociability ?? NEUTRAL_VALUES.sociability,
  };
  if (hints && typeof hints === 'object') {
    if (isFiniteNumber(hints.intelligence)) out.intelligence = cleanZero(hints.intelligence);
    if (isFiniteNumber(hints.morale)) out.morale = cleanZero(hints.morale);
    if (isFiniteNumber(hints.hunger)) out.hunger = cleanZero(hints.hunger);
    if (isFiniteNumber(hints.boldness)) out.boldness = cleanZero(hints.boldness);
    if (isFiniteNumber(hints.sociability)) out.sociability = cleanZero(hints.sociability);
  }
  if (overrides && typeof overrides === 'object') {
    const parsed = parseNumericMap(overrides);
    if (parsed) Object.assign(out, parsed);
  }
  return out;
}

/**
 * Builds a canonical actor subject via `WorldContext.subject`.
 */
export function buildActorSubject({ worldId = 'local', actorId, kind = 'actor', tags = [], values = {} }) {
  const safeWorld = isNonEmptyTrimmed(worldId) ? worldId : 'local';
  const safeId = isNonEmptyTrimmed(actorId) ? actorId : 'unknown';
  return subject({ worldId: safeWorld, kind, id: safeId, tags, values });
}

/**
 * Normalizes a canonical subject key from either a raw entity ID or an already-encoded key.
 */
export function toEntityKey(worldId, kind, rawId) {
  if (!isNonEmptyTrimmed(rawId)) return null;
  if (rawId[0] === '[' && rawId[rawId.length - 1] === ']') {
    try {
      const parts = JSON.parse(rawId);
      if (Array.isArray(parts) && parts.length === 3 && parts.every(isNonEmptyTrimmed)) {
        return rawId;
      }
    } catch {
      // Fall through to encoding rawId.
    }
  }
  const safeWorld = isNonEmptyTrimmed(worldId) ? worldId : 'local';
  const encoded = subjectKey({ worldId: safeWorld, kind, id: rawId });
  return typeof encoded === 'string' ? encoded : null;
}

/**
 * Validates and deterministically sorts a list of local `known` records.
 */
export function normalizeKnownList(raw) {
  const parsed = parseKnownList(raw);
  if (!parsed.ok) return parsed;
  return parsed.list;
}

/**
 * Removes expired `known` records (`gameSec >= expiresAt`), preserving order.
 */
export function pruneKnownFacts(list, gameSec) {
  if (!Array.isArray(list) || list.length === 0) return [];
  const now = isNonNegativeFinite(gameSec) ? gameSec : 0;
  return list.filter(entry => entry.expiresAt === null || now < entry.expiresAt);
}

/**
 * Appends or deduplicates a single local `known` record, keeping the list sorted
 * and bounded to `maxEntries` most recent observations.
 */
export function recordKnownFact(list, rawEntry, maxEntries = DEFAULT_MAX_KNOWN) {
  const entry = parseKnownRecord(rawEntry);
  if (!entry) return Array.isArray(list) ? list : [];
  const next = Array.isArray(list) ? list.slice() : [];
  const exists = entry.eventId !== undefined && next.some(
    row => row.key === entry.key && row.eventId === entry.eventId && (row.role ?? '') === (entry.role ?? '')
  );
  if (exists) return next;
  next.push(entry);
  next.sort(compareKnown);
  const cap = Number.isSafeInteger(maxEntries) && maxEntries > 0 ? maxEntries : DEFAULT_MAX_KNOWN;
  return next.length > cap ? next.slice(next.length - cap) : next;
}

/**
 * Derives absolute world seconds from either a canonical section 4.1 frame or a
 * legacy ecology/NPC frame (`gameSeconds`, `interval.toSec`, `date`, or `simMs`).
 */
export function resolveFrameGameSec(frame) {
  if (!frame || typeof frame !== 'object') return 0;
  if (isNonNegativeFinite(frame.gameSec)) return cleanZero(frame.gameSec);
  if (isNonNegativeFinite(frame.gameSeconds)) return cleanZero(frame.gameSeconds);
  if (isNonNegativeFinite(frame.interval?.toSec)) return cleanZero(frame.interval.toSec);
  if (frame.date && isNonNegativeFinite(frame.date.day)) {
    const daySec = frame.date.day * SECONDS_PER_DAY;
    if (isNonNegativeFinite(frame.date.secondOfDay)) return cleanZero(daySec + frame.date.secondOfDay);
    if (isNonNegativeFinite(frame.date.hour)) {
      const min = isNonNegativeFinite(frame.date.minute) ? frame.date.minute : 0;
      const sec = isNonNegativeFinite(frame.date.second) ? frame.date.second : 0;
      return cleanZero(daySec + frame.date.hour * SECONDS_PER_HOUR + min * 60 + sec);
    }
    if (typeof frame.date.phase === 'string' && VALID_PHASES.has(frame.date.phase)) {
      return cleanZero(daySec + (PHASE_DEFAULT_HOUR[frame.date.phase] ?? 12) * SECONDS_PER_HOUR);
    }
    return cleanZero(daySec);
  }
  if (isNonNegativeFinite(frame.simMs)) return cleanZero(Math.floor(frame.simMs / 1000));
  return 0;
}

/**
 * Converts a canonical or legacy clock frame into a pure JSON decision frame
 * suitable for `chooseIntent`.
 */
export function toDecisionFrame(frame) {
  const gameSec = resolveFrameGameSec(frame);
  const rawPhase = frame?.phase ?? frame?.date?.phase;
  const phase = typeof rawPhase === 'string' && VALID_PHASES.has(rawPhase)
    ? rawPhase
    : resolveDayPhase(Math.floor(gameSec) % SECONDS_PER_DAY);
  const rawHour = frame?.hour ?? frame?.date?.hour;
  const hour = isFiniteNumber(rawHour) && rawHour >= 0 && rawHour < 24
    ? cleanZero(rawHour)
    : (PHASE_DEFAULT_HOUR[phase] ?? 12);
  const tick = Number.isSafeInteger(frame?.tick) && frame.tick >= 0 ? frame.tick : 0;
  return {
    gameSec,
    phase,
    hour,
    tick,
  };
}

/**
 * Derives per-actor local `known` records from a confirmed authoritative ration,
 * item-contention, sharing, theft, or reconciliation event. Returns updates ONLY
 * for actors explicitly named in the event payload (never scans the world).
 *
 * @param {object} event
 * @param {{ worldId?: string, gameSec: number, defaultTtlSec?: number }} options
 * @returns {Array<{ actorId: string, record: object }>}
 */
export function deriveFactMemoryUpdates(event, { worldId = 'local', gameSec, defaultTtlSec = 3600 }) {
  if (!event || typeof event !== 'object' || !isNonEmptyTrimmed(event.eventId) || !isNonEmptyTrimmed(event.type)) {
    return [];
  }
  const p = event.payload && typeof event.payload === 'object' && !Array.isArray(event.payload) ? event.payload : null;
  if (!p || event.ok === false || p.ok === false || p.success === false) return [];

  const observedAt = isNonNegativeFinite(event.gameSec)
    ? cleanZero(event.gameSec)
    : isNonNegativeFinite(p.gameSec)
      ? cleanZero(p.gameSec)
      : isNonNegativeFinite(gameSec)
        ? cleanZero(gameSec)
        : 0;
  const ttl = isFiniteNumber(p.memoryTtlSec) && p.memoryTtlSec > 0
    ? p.memoryTtlSec
    : isFiniteNumber(p.ttlSec) && p.ttlSec > 0
      ? p.ttlSec
      : defaultTtlSec;
  const expiresAt = cleanZero(observedAt + ttl);
  const type = event.type;
  const shortKind = type.split('.').at(-1);
  const updates = [];
  const push = (actorId, record) => {
    if (!isNonEmptyTrimmed(actorId) || !record || !isNonEmptyTrimmed(record.key)) return;
    updates.push({ actorId, record });
  };
  const uniqueIds = list => [...new Set(list.filter(isNonEmptyTrimmed))].sort(compareCodePoint);
  const actorKey = raw => toEntityKey(worldId, 'actor', raw);
  const itemKey = isNonEmptyTrimmed(p.itemKey)
    ? p.itemKey
    : isNonEmptyTrimmed(p.itemId)
      ? toEntityKey(worldId, 'item', p.itemId)
      : isNonEmptyTrimmed(event.sourceKey)
        ? event.sourceKey
        : null;

  if (type === 'ration.shared' || type === 'item.shared') {
    const giverId = isNonEmptyTrimmed(p.giverId) ? p.giverId : (isNonEmptyTrimmed(p.actorId) ? p.actorId : event.actorId);
    const recipientId = isNonEmptyTrimmed(p.recipientId) ? p.recipientId : (isNonEmptyTrimmed(p.targetId) ? p.targetId : p.npcId);
    const giverKey = actorKey(giverId);
    const recipientKey = actorKey(recipientId);
    if (giverId && recipientId && giverId !== recipientId && giverKey && recipientKey) {
      push(recipientId, {
        key: giverKey, observedAt, expiresAt, kind: 'share', verb: 'share_food',
        eventId: event.eventId, sourceKey: giverKey, targetKey: recipientKey,
        role: 'partner', outcome: 'shared', relation: 'ally', weight: 1,
      });
      push(giverId, {
        key: recipientKey, observedAt, expiresAt, kind: 'share', verb: 'share_food',
        eventId: event.eventId, sourceKey: giverKey, targetKey: recipientKey,
        role: 'partner', outcome: 'shared', relation: 'ally', weight: 0.75,
      });
    }
    const witnesses = uniqueIds(Array.isArray(p.witnessIds) ? p.witnessIds : [])
      .filter(w => w !== giverId && w !== recipientId);
    if (giverKey) {
      for (const w of witnesses) {
        push(w, {
          key: giverKey, observedAt, expiresAt, kind: 'share', verb: 'share_food',
          eventId: event.eventId, sourceKey: giverKey, targetKey: recipientKey,
          role: 'witness', outcome: 'shared', relation: 'ally', weight: 0.6,
        });
      }
    }
    return updates;
  }

  if (type === 'item.rejected') {
    const loserId = isNonEmptyTrimmed(p.targetId) ? p.targetId : (isNonEmptyTrimmed(p.actorId) ? p.actorId : event.actorId);
    const holderId = isNonEmptyTrimmed(p.winnerId)
      ? p.winnerId
      : isNonEmptyTrimmed(p.holderId)
        ? p.holderId
        : (isNonEmptyTrimmed(p.ownerId) ? p.ownerId : null);
    if (!holderId || holderId === loserId) return updates;
    const holderKey = actorKey(holderId);
    const loserKey = actorKey(loserId);
    if (!holderKey) return updates;
    if (loserId && loserKey) {
      push(loserId, {
        key: holderKey, observedAt, expiresAt, kind: 'ration_contest', verb: 'contest_food',
        eventId: event.eventId, sourceKey: holderKey, targetKey: loserKey,
        role: 'loser', outcome: 'rejected', relation: 'rival', weight: 1,
      });
      push(holderId, {
        key: loserKey, observedAt, expiresAt, kind: 'ration_contest', verb: 'claim_food',
        eventId: event.eventId, sourceKey: holderKey, targetKey: loserKey,
        role: 'winner', outcome: 'won', relation: 'neutral', weight: 0.8,
      });
    }
    const witnesses = uniqueIds(Array.isArray(p.witnessIds) ? p.witnessIds : [])
      .filter(w => w !== loserId && w !== holderId);
    for (const w of witnesses) {
      push(w, {
        key: holderKey, observedAt, expiresAt, kind: 'ration_contest', verb: 'contest_food',
        eventId: event.eventId, sourceKey: holderKey, targetKey: loserKey ?? itemKey,
        role: 'witness', outcome: 'contested', relation: 'wary', weight: 0.8,
      });
    }
    return updates;
  }

  if (
    type === 'ration.contested' ||
    type === 'ration.claimed' ||
    type === 'item.taken' ||
    type === 'meal.consumed' ||
    shortKind === 'theft'
  ) {
    const winnerId = isNonEmptyTrimmed(p.winnerId)
      ? p.winnerId
      : isNonEmptyTrimmed(p.sourceId) && shortKind === 'theft'
        ? p.sourceId
        : isNonEmptyTrimmed(p.actorId)
          ? p.actorId
          : (isNonEmptyTrimmed(event.actorId) ? event.actorId : null);
    const forced = Boolean(p.forced || p.stolen || shortKind === 'theft');
    const rawLosers = [
      ...(Array.isArray(p.loserIds) ? p.loserIds : []),
      ...(isNonEmptyTrimmed(p.loserId) ? [p.loserId] : []),
      ...(isNonEmptyTrimmed(p.victimId) ? [p.victimId] : []),
      ...(isNonEmptyTrimmed(p.ownerId) && p.ownerId !== winnerId && forced ? [p.ownerId] : []),
      ...(shortKind === 'theft' && isNonEmptyTrimmed(p.npcId) && p.npcId !== winnerId ? [p.npcId] : []),
    ];
    const loserIds = uniqueIds(rawLosers).filter(l => l !== winnerId);
    const witnesses = uniqueIds(Array.isArray(p.witnessIds) ? p.witnessIds : [])
      .filter(w => w !== winnerId && !loserIds.includes(w));
    const winnerKey = actorKey(winnerId);
    if (!winnerKey) return updates;

    if (loserIds.length > 0) {
      for (const loserId of loserIds) {
        const loserKey = actorKey(loserId);
        if (!loserKey) continue;
        push(winnerId, {
          key: loserKey, observedAt, expiresAt, kind: 'ration_contest', verb: 'claim_food',
          eventId: event.eventId, sourceKey: winnerKey, targetKey: loserKey,
          role: 'winner', outcome: 'won', relation: 'neutral', weight: 1,
        });
        push(loserId, {
          key: winnerKey, observedAt, expiresAt, kind: forced ? 'theft' : 'ration_contest',
          verb: 'contest_food', eventId: event.eventId, sourceKey: winnerKey, targetKey: loserKey,
          role: 'loser', outcome: 'lost', relation: forced ? 'hostile' : 'rival',
          weight: forced ? 1.25 : 1,
        });
      }
    } else if (itemKey && (type === 'ration.contested' || type === 'ration.claimed' || type === 'item.taken')) {
      push(winnerId, {
        key: itemKey, observedAt, expiresAt, kind: 'ration_contest', verb: 'claim_food',
        eventId: event.eventId, sourceKey: winnerKey, targetKey: itemKey,
        role: 'winner', outcome: 'won', relation: 'neutral', weight: 1,
      });
    }
    const primaryTargetKey = loserIds[0] ? actorKey(loserIds[0]) : itemKey;
    for (const w of witnesses) {
      push(w, {
        key: winnerKey, observedAt, expiresAt, kind: forced ? 'theft' : 'ration_contest',
        verb: 'contest_food', eventId: event.eventId, sourceKey: winnerKey, targetKey: primaryTargetKey,
        role: 'witness', outcome: forced ? 'stolen' : 'contested', relation: 'wary',
        weight: forced ? 1.0 : 0.8,
      });
    }
    return updates;
  }

  return updates;
}
