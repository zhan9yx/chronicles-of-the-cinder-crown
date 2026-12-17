/**
 * @file src/ai/CombatChoices.js
 * Shared combat candidate generation, intelligence-tiered selection, skill reach
 * resolution, and pre-execution revalidation for `LiveEncounter` and
 * `HostRaidEncounter` (docs/TURN20_SEED_AND_NPC_AI_PLAN.md section 3.4).
 *
 * Guarantees:
 * - Zero mutable module state, zero extra clocks, zero DOM/Three.js imports.
 * - Never invents unauthorized skills or synthesizes fallback `basic_melee`
 *   strikes for `DISENGAGE`, `HOLD_FLAG`, `idle`, or pure `move` outcomes.
 * - Keeps model `clip`, rules `actionId`, and compiled `skillId` distinct.
 * - Reuses `ActorDisposition.decisionSelf` / `MonsterTactics.resolveMonsterSelf`
 *   without double-applying already-synthesized `effective` projections.
 * - Uses `DecisionPolicy` intelligence tiers strictly (0..5 depth 0, 6..11
 *   depth 1, 12..30 depth 2) with bounded candidate counts and load-limited
 *   one-step visible lookahead.
 */

import { getAction } from '../combat/CombatActionRegistry.js';
import {
  classifyEncounterSkill,
  isActorIncapacitated,
  resolveAuthorizedSkills,
} from '../combat/hybrid/EncounterSkills.js';
import { combatRows, selectCombatTarget } from '../combat/effects/EncounterConditions.js';
import { coordinateRaid } from '../party/raid/RaidCompanionBrain.js';
import { decisionSelf } from './ActorDisposition.js';
import { chooseIntent, toDecisionFrame, toEntityKey } from './DecisionPolicy.js';
import { resolveMonsterSelf } from './ecology/MonsterTactics.js';
import { openParley } from './ecology/MonsterParley.js';
import { MOVE_MATRIX, listLegalMoves } from './ecology/MoveRepertoire.js';

const DEFAULT_MAX_CANDIDATES = 32;
const HARD_MAX_CANDIDATES = 64;
const DEFAULT_MAX_LOOKAHEAD = 8;
const HARD_MAX_LOOKAHEAD = 16;
const MAX_ENEMIES_SCORED = 6;
const MAX_ALLIES_SCORED = 6;
const MAX_SKILLS_PER_BUCKET = 8;
const MIN_MOVE_EPS = 0.2;
const RANGE_EPS = 0.05;
const APPROACH_MARGIN = 0.15;
const DEFAULT_MELEE_REACH = 1.8;
const DEFAULT_RANGED_REACH = 16;
const MELEE_RANGE_CUTOFF = 2.6;
const KITE_TRIGGER_M = 2.4;

const MECHANIC_SHAPES = new Set(['stack', 'spread', 'tether']);
const SEVERITY_SCORE = Object.freeze({ CRITICAL: 3, HIGH: 2, INFO: 1 });
const CASTER_CLASSES = new Set(['wizard', 'sorcerer', 'warlock', 'bard']);
const RANGED_CLASSES = new Set(['wizard', 'sorcerer', 'warlock', 'bard', 'ranger']);
const HEALER_ROLES = new Set(['HEALER', 'SUPPORT']);
const OFFENSIVE_ROLES = new Set(['attack', 'burst', 'root', 'taunt', 'interrupt']);
const RESCUE_ROLES = new Set(['heal', 'group_heal', 'cleanse', 'resurrect']);
const SUPPORT_ROLES = new Set(['mitigation', 'haste', 'restore_mana']);
const DEFENSIVE_ACTIONS = new Set([
  'act_disengage',
  'act_hide',
  'act_second_wind',
  'shield_reaction',
]);
const MELEE_FALLBACK_ACTIONS = new Set([
  'basic_melee',
  'act_shove',
  'cleave_strike',
  'menacing_strike',
  'sneak_attack',
  'melee_strike',
  'cure_wounds',
  'act_help',
]);
const INCAPACITATING_IDS = new Set([
  'incapacitated',
  'unconscious',
  'paralyzed',
  'petrified',
  'stunned',
  'stagger_break',
  'hypnotized_incapacitated',
  'asleep',
  'frozen',
  'dead',
]);

const NATURAL_WEAPON_CLASSES = new Set(['unarmed', 'claw', 'bite', 'tail', 'breath']);
const FAST_ASSASSIN_ARCHETYPES = new Set(['light_slash', 'thrust', 'leap']);
const DANGEROUS_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const VALID_ROLE_ID_RE = /^[a-z][a-z0-9_]{0,63}$/;
const KNOWN_ROLE_IDS = new Set(['none', 'warrior', 'tank', 'archer', 'assassin', 'mage', 'healer']);
const BACKLINE_ROLE_IDS = new Set(['archer', 'mage', 'healer']);
const BOW_MIN_RANGE_FALLBACK = 3;

const MOVE_BY_SKILL = new Map(
  Object.values(MOVE_MATRIX)
    .flat()
    .map(move => [move.skillId, move])
);

const hasOwn = (obj, key) => Object.prototype.hasOwnProperty.call(obj, key);
const cleanZero = v => (v === 0 ? 0 : v);
const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);
const clamp01 = v => clamp(v, 0, 1);
const isFiniteNum = v => typeof v === 'number' && Number.isFinite(v);
const isNonEmptyStr = v => typeof v === 'string' && v.length > 0 && v.trim() === v;
const round4 = v => cleanZero(Number(clamp(v, -1e6, 1e6).toFixed(4)));
const distXZ = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const isFinitePos = p => Boolean(p && isFiniteNum(p.x) && isFiniteNum(p.y ?? 0) && isFiniteNum(p.z));
const clonePos = p => Object.freeze({ x: cleanZero(p.x), y: cleanZero(p.y ?? 0), z: cleanZero(p.z) });
const fail = reason => Object.freeze({ ok: false, reason });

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

function readOwn(obj, key) {
  if (!obj || typeof obj !== 'object') return undefined;
  const desc = Object.getOwnPropertyDescriptor(obj, key);
  if (!desc || !hasOwn(desc, 'value')) return undefined;
  return desc.value;
}

function readSafe(obj, key) {
  if (!obj || typeof obj !== 'object') return undefined;
  try {
    return obj[key];
  } catch {
    return undefined;
  }
}

function safeCall(fn, ...args) {
  if (typeof fn !== 'function') return { ok: false, missing: true, value: undefined };
  try {
    return { ok: true, value: fn(...args) };
  } catch {
    return { ok: false, missing: false, value: undefined };
  }
}

function isPlainRecord(value) {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) return false;
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

function readOwnEnumerableSyncFn(obj, key) {
  if (!obj || typeof obj !== 'object') return null;
  const desc = Object.getOwnPropertyDescriptor(obj, key);
  if (!desc || !desc.enumerable || !hasOwn(desc, 'value')) return null;
  const fn = desc.value;
  if (typeof fn !== 'function') return null;
  const tag = Object.prototype.toString.call(fn);
  if (tag === '[object AsyncFunction]' || tag === '[object GeneratorFunction]' || tag === '[object AsyncGeneratorFunction]') {
    return null;
  }
  return fn;
}

function swallowThenable(value) {
  if (value === null || (typeof value !== 'object' && typeof value !== 'function')) return;
  try {
    let cursor = value;
    while (cursor !== null) {
      const desc = Object.getOwnPropertyDescriptor(cursor, 'then');
      if (desc) {
        if (hasOwn(desc, 'value') && typeof desc.value === 'function') {
          desc.value.call(value, () => {}, () => {});
        }
        return;
      }
      cursor = Object.getPrototypeOf(cursor);
    }
  } catch {
    // Isolate malformed thenables.
  }
}

function deepFreeze(value, seen = new WeakSet()) {
  if (value === null || typeof value !== 'object' || seen.has(value)) return value;
  seen.add(value);
  if (Array.isArray(value)) {
    for (let i = 0; i < value.length; i += 1) deepFreeze(value[i], seen);
    return Object.freeze(value);
  }
  const keys = Object.keys(value);
  for (let i = 0; i < keys.length; i += 1) deepFreeze(value[keys[i]], seen);
  return Object.freeze(value);
}

function rollCacheKey(purpose, ordinal) {
  if (typeof purpose !== 'string' || typeof ordinal !== 'number' || !Number.isFinite(ordinal)) return null;
  return JSON.stringify([purpose, cleanZero(ordinal)]);
}

function freezeCachedRollValue(value) {
  if (value === null || typeof value !== 'object') return value;
  try {
    return deepFreeze(structuredClone(value));
  } catch {
    return hasOwn(value, 'ok') && value.ok === false && typeof value.reason === 'string'
      ? Object.freeze({ ok: false, reason: value.reason })
      : undefined;
  }
}

function invokeObservedChooseIntent(observer, intentInput) {
  if (!observer || observer === chooseIntent) return chooseIntent(intentInput);
  const rawRoll = intentInput.roll;
  const hasRollFn = typeof rawRoll === 'function';
  const cachedDraws = new Map();
  const recordedInput = hasRollFn
    ? {
      ...intentInput,
      roll: function recordedDecisionRoll(purpose, ordinal) {
        const key = rollCacheKey(purpose, ordinal);
        if (key !== null && cachedDraws.has(key)) {
          const hit = cachedDraws.get(key);
          if (hit.threw) throw new Error('roll_failed');
          return hit.value;
        }
        try {
          const value = rawRoll(purpose, ordinal);
          if (key !== null) cachedDraws.set(key, { threw: false, value: freezeCachedRollValue(value) });
          return value;
        } catch (err) {
          if (key !== null) cachedDraws.set(key, { threw: true, value: undefined });
          throw err;
        }
      },
    }
    : intentInput;
  const authoritative = chooseIntent(recordedInput);
  const cloneSource = {
    self: intentInput.self,
    known: intentInput.known,
    candidates: intentInput.candidates,
    frame: intentInput.frame,
    ...(hasRollFn ? {} : { roll: rawRoll }),
  };
  let cloned;
  try {
    cloned = deepFreeze(structuredClone(cloneSource));
  } catch {
    return authoritative;
  }
  let active = true;
  const replayRoll = hasRollFn
    ? function replayDecisionRoll(purpose, ordinal) {
      if (!active) return fail('observer_inactive');
      const key = rollCacheKey(purpose, ordinal);
      if (key === null || !cachedDraws.has(key)) return fail('roll_unavailable');
      const hit = cachedDraws.get(key);
      if (hit.threw) throw new Error('roll_failed');
      return hit.value;
    }
    : undefined;
  const observedInput = hasRollFn ? Object.freeze({ ...cloned, roll: replayRoll }) : cloned;
  try {
    swallowThenable(observer(observedInput));
  } catch {
    // Isolate observer failures so authoritative combat decisions never change.
  } finally {
    active = false;
  }
  return authoritative;
}

function readRoleSelection(raw, actorId) {
  if (raw === undefined || raw === null || !isPlainRecord(raw)) return null;
  const keys = Reflect.ownKeys(raw);
  for (let i = 0; i < keys.length; i += 1) {
    const k = keys[i];
    if (typeof k !== 'string' || DANGEROUS_KEYS.has(k)) return null;
    const desc = Object.getOwnPropertyDescriptor(raw, k);
    if (!desc || !desc.enumerable || !hasOwn(desc, 'value')) return null;
  }
  if (hasOwn(raw, 'ok') && raw.ok !== true) return null;
  if (hasOwn(raw, 'actorId') && actorId !== null && raw.actorId !== actorId) return null;
  const roleId = raw.roleId;
  if (typeof roleId !== 'string' || !VALID_ROLE_ID_RE.test(roleId)) return null;
  const tags = new Set();
  if (hasOwn(raw, 'tags') && raw.tags !== undefined) {
    if (!Array.isArray(raw.tags)) return null;
    for (let i = 0; i < raw.tags.length; i += 1) {
      const t = raw.tags[i];
      if (typeof t !== 'string' || !VALID_ROLE_ID_RE.test(t)) return null;
      tags.add(t);
    }
  }
  return {
    roleId,
    knownRole: KNOWN_ROLE_IDS.has(roleId),
    tags,
    tagList: Object.freeze([...tags].sort(compareCodePoint)),
  };
}

function hasEquippedClass(equippedIds, weaponClass) {
  if (!Array.isArray(equippedIds) || equippedIds.length === 0) return false;
  const moves = MOVE_MATRIX[weaponClass];
  if (!moves || moves.length === 0) return false;
  const clips = moves.map(m => m.clip);
  for (let i = 0; i < equippedIds.length; i += 1) {
    const id = equippedIds[i];
    if (typeof id !== 'string' || !id) continue;
    const hit = listLegalMoves({
      actor: {
        actorId: 'probe',
        pos: { x: 0, y: 0, z: 0 },
        alive: true,
        hpRatio: 1,
        controlled: true,
        incapacitated: false,
        interrupted: false,
        parts: ['arm_l', 'arm_r'],
        brokenParts: [],
        equippedIds: [id],
        availableActions: clips,
      },
      moves,
      ready: () => true,
      ignoreRange: true,
    });
    if (hit.length > 0) return true;
  }
  return false;
}

function withUnitHandState(actor, unit) {
  if (!unit || typeof unit !== 'object') return actor;
  const patch = {};
  let changed = false;
  const copyIfMissing = key => {
    if (readOwn(actor, key) !== undefined) return;
    const val = readOwn(unit, key);
    if (val !== undefined) {
      patch[key] = val;
      changed = true;
    }
  };
  copyIfMissing('occupiedHands');
  copyIfMissing('occupiedParts');
  copyIfMissing('handsOccupied');
  copyIfMissing('bothHandsFree');
  copyIfMissing('offHand');
  if (readOwn(actor, 'offHand') === undefined && patch.offHand === undefined) {
    const eq = readOwn(unit, 'equipped');
    const eqSlots = readOwn(unit, 'equippedSlots');
    const off = (isPlainRecord(eq) ? readOwn(eq, 'offHand') : undefined)
      ?? (isPlainRecord(eqSlots) ? readOwn(eqSlots, 'offHand') : undefined);
    if (off !== undefined) {
      patch.offHand = off;
      changed = true;
    }
  }
  return changed ? { ...actor, ...patch } : actor;
}

function hasHandConflictForMove(actor, unit, move) {
  if (!move || NATURAL_WEAPON_CLASSES.has(move.weaponClass)) return false;
  const equippedIds = Array.isArray(actor?.equippedIds) ? actor.equippedIds : [];
  if (!hasEquippedClass(equippedIds, move.weaponClass)) return false;
  const probeActor = withUnitHandState({
    ...actor,
    actorId: isNonEmptyStr(actor?.actorId) ? actor.actorId : 'probe',
    pos: isFinitePos(actor?.pos) ? actor.pos : { x: 0, y: 0, z: 0 },
    alive: true,
    hpRatio: 1,
    controlled: true,
    incapacitated: false,
    interrupted: false,
    parts: ['arm_l', 'arm_r'],
    brokenParts: [],
    weaponClasses: [move.weaponClass],
    equippedIds,
    availableActions: [move.clip],
  }, unit);
  const res = listLegalMoves({ actor: probeActor, moves: [move], ready: () => true, ignoreRange: true });
  return res.length === 0;
}

function isPointWalkable(pos, actorId, isWalkable, isAllowedMove, fromPos) {
  if (!isFinitePos(pos)) return false;
  if (typeof isWalkable === 'function') {
    const res = safeCall(isWalkable, { x: pos.x, y: pos.y ?? 0, z: pos.z }, actorId);
    if (!res.ok || res.value !== true) return false;
  }
  if (typeof isAllowedMove === 'function' && fromPos && isFinitePos(fromPos)) {
    const res = safeCall(
      isAllowedMove,
      { x: fromPos.x, y: fromPos.y ?? 0, z: fromPos.z },
      { x: pos.x, y: pos.y ?? 0, z: pos.z },
      actorId
    );
    if (!res.ok || res.value !== true) return false;
  }
  return true;
}

function offsetPos(p, angle, r) {
  return { x: p.x + Math.cos(angle) * r, y: p.y ?? 0, z: p.z + Math.sin(angle) * r };
}

function hazardExits(t, p) {
  if (!t || !isFinitePos(t.origin) || !isFinitePos(p) || !isFiniteNum(t.radiusM)) return [];
  const o = t.origin;
  const d = distXZ(o, p);
  const theta = Math.atan2(p.z - o.z, p.x - o.x);
  const r = t.radiusM;
  const inner = isFiniteNum(t.innerM) ? t.innerM : 0;
  const margin = 0.25;
  if (t.shape === 'line') {
    const dir = t.dir && isFiniteNum(t.dir.x) && isFiniteNum(t.dir.z) ? t.dir : { x: 0, z: 1 };
    const axis = Math.atan2(dir.z, dir.x);
    const along = d * Math.cos(theta - axis);
    const across = d * Math.sin(theta - axis);
    if (along < -1e-8 || along > inner + 1e-8 || Math.abs(across) > r + 1e-8) return [];
    return [
      offsetPos(p, axis, -along - margin),
      offsetPos(p, axis, inner - along + margin),
      offsetPos(p, axis + Math.PI / 2, r - across + margin),
      offsetPos(p, axis + Math.PI / 2, -r - across - margin),
    ];
  }
  if (d > r || (t.shape === 'ring' && d < inner)) return [];
  const out = [offsetPos(o, theta, r + margin)];
  if (t.shape === 'ring' && inner > 0) out.push(offsetPos(o, theta, Math.max(0, inner - margin)));
  if (t.shape === 'cone' && isFiniteNum(t.angleRad) && t.angleRad < 2 * Math.PI) {
    const dir = t.dir && isFiniteNum(t.dir.x) && isFiniteNum(t.dir.z) ? t.dir : { x: 0, z: 1 };
    const axis = Math.atan2(dir.z, dir.x);
    const half = t.angleRad / 2;
    if (d > 0 && Math.cos(theta - axis) < Math.cos(half) - 1e-8) return [];
    for (const sign of [-1, 1]) {
      const edge = axis + sign * half;
      const foot = offsetPos(o, edge, Math.max(0, d * Math.cos(theta - edge)));
      out.push(offsetPos(foot, edge + sign * Math.PI / 2, margin));
    }
  }
  return out;
}

function isInHazard(pos, hazards) {
  if (!hazards.length || !isFinitePos(pos)) return false;
  for (let i = 0; i < hazards.length; i += 1) {
    if (hazardExits(hazards[i], pos).length > 0) return true;
  }
  return false;
}

function findSafeHazardExit(pos, hazards, actorId, isWalkable, isAllowedMove) {
  const direct = [];
  for (let i = 0; i < hazards.length; i += 1) {
    const ex = hazardExits(hazards[i], pos);
    for (let j = 0; j < ex.length; j += 1) direct.push(ex[j]);
  }
  direct.sort((a, b) => distXZ(pos, a) - distXZ(pos, b) || a.x - b.x || a.z - b.z);
  for (let i = 0; i < direct.length; i += 1) {
    if (!isInHazard(direct[i], hazards) && isPointWalkable(direct[i], actorId, isWalkable, isAllowedMove, pos)) {
      return direct[i];
    }
  }
  for (let r = 1; r <= 16; r *= 2) {
    for (let i = 0; i < 16; i += 1) {
      const cand = offsetPos(pos, (i * Math.PI) / 8, r);
      if (!isInHazard(cand, hazards) && isPointWalkable(cand, actorId, isWalkable, isAllowedMove, pos)) {
        return cand;
      }
    }
  }
  return null;
}

function collectConditionIds(actor, unit, conditionState, worldFrame, effective) {
  const set = new Set();
  const addRaw = list => {
    if (!Array.isArray(list)) return;
    for (let i = 0; i < list.length; i += 1) {
      const entry = list[i];
      if (typeof entry === 'string' && entry) {
        set.add(entry);
      } else if (entry && typeof entry === 'object') {
        const id = readSafe(entry, 'id');
        const turns = readSafe(entry, 'turns');
        if (typeof turns === 'number' && (Number.isNaN(turns) || turns <= 0)) continue;
        if (typeof id === 'string' && id) set.add(id);
      }
    }
  };
  addRaw(readSafe(actor, 'conditions'));
  addRaw(readSafe(unit, 'conditions'));
  if (Array.isArray(actor?.tags)) {
    for (const tag of actor.tags) if (typeof tag === 'string') set.add(tag);
  }
  if (Array.isArray(effective?.tags)) {
    for (const tag of effective.tags) if (typeof tag === 'string') set.add(tag);
  }
  const actorId = readSafe(actor, 'actorId') ?? readSafe(unit, 'id');
  if (conditionState && isNonEmptyStr(actorId)) {
    const probeUnit = unit && isNonEmptyStr(readOwn(unit, 'id')) ? unit : { id: actorId };
    const rows = combatRows(probeUnit, conditionState, worldFrame);
    if (Array.isArray(rows)) {
      for (let i = 0; i < rows.length; i += 1) {
        const eid = rows[i].effectId;
        if (typeof eid === 'string' && eid.startsWith('combat.')) {
          set.add(eid.slice(7));
        }
      }
    }
    if (Array.isArray(conditionState.active)) {
      for (let i = 0; i < conditionState.active.length; i += 1) {
        const row = conditionState.active[i];
        if (row && row.targetId === actorId && isFiniteNum(row.remaining) && row.remaining > 0 && isNonEmptyStr(row.effectId)) {
          set.add(row.effectId);
        }
      }
    }
  }
  return set;
}

function isHardIncapacitated(actor, unit, condIds) {
  if (isActorIncapacitated(actor)) return true;
  if (unit && isActorIncapacitated(unit)) return true;
  for (const id of condIds) {
    if (INCAPACITATING_IDS.has(id)) return true;
  }
  return false;
}

function checkTargetVisibility(actor, target, { isEnemy, requiresLOS = true, canSee = null } = {}) {
  if (!target || !isFinitePos(target.pos)) return { ok: false, reason: 'missing_target' };
  if (target.actorId === actor.actorId) return { ok: true };
  if (target.visible === false) return { ok: false, reason: 'target_not_visible' };
  if (isEnemy && (target.hidden === true || target.isStealth === true)) {
    return { ok: false, reason: 'target_hidden' };
  }
  if (target.occluded === true) return { ok: false, reason: 'target_occluded' };
  if (target.sightEvidence === false || target.sightStatus === 'unverified' || target.sightStatus === 'probe_failed') {
    return { ok: false, reason: 'target_unverified_sight' };
  }
  if (actor.domainId != null && target.domainId != null && actor.domainId !== target.domainId) {
    return { ok: false, reason: 'cross_domain' };
  }
  if (requiresLOS) {
    if (target.inLos === false || target.lineOfSight === false) {
      return { ok: false, reason: 'target_occluded' };
    }
    if (actor.floorId != null && target.floorId != null && actor.floorId !== target.floorId) {
      return { ok: false, reason: 'cross_floor' };
    }
  }
  if (typeof canSee === 'function') {
    const res = safeCall(canSee, actor.actorId, target.actorId, { isEnemy, requiresLOS });
    if (!res.ok) return { ok: false, reason: 'sight_probe_failed' };
    const v = res.value;
    if (v === false || v === null || v === undefined) return { ok: false, reason: 'target_occluded' };
    if (typeof v === 'object' && (v.ok === false || v.visible === false)) {
      return { ok: false, reason: isNonEmptyStr(v.reason) ? v.reason : 'target_occluded' };
    }
  }
  return { ok: true };
}

function normalizeParticipant(entry) {
  if (!entry || typeof entry !== 'object') return null;
  const rawActor = entry.actor && typeof entry.actor === 'object' ? entry.actor : (entry.actorId ? entry : null);
  const rawUnit = entry.unit && typeof entry.unit === 'object' ? entry.unit : (entry.id ? entry : null);
  const actorId = readSafe(rawActor, 'actorId') ?? readSafe(rawUnit, 'id');
  if (!isNonEmptyStr(actorId)) return null;
  const posRaw = readSafe(rawActor, 'pos') ?? readSafe(rawUnit, 'position') ?? null;
  const pos = isFinitePos(posRaw) ? { x: cleanZero(posRaw.x), y: cleanZero(posRaw.y ?? 0), z: cleanZero(posRaw.z) } : null;
  const rawMax = Number(readSafe(rawActor, 'maxHp') ?? readSafe(rawUnit, 'maxHp'));
  const rawHp = Number(readSafe(rawActor, 'hp') ?? readSafe(rawUnit, 'hp'));
  const maxHp = Number.isFinite(rawMax) && rawMax > 0 ? rawMax : (Number.isFinite(rawHp) && rawHp > 0 ? rawHp : 100);
  const hp = Number.isFinite(rawHp)
    ? Math.max(0, rawHp)
    : (isFiniteNum(readSafe(rawActor, 'hpRatio')) ? clamp01(rawActor.hpRatio) * maxHp : maxHp);
  const aliveFlag = readSafe(rawActor, 'alive');
  const alive = aliveFlag !== undefined ? Boolean(aliveFlag && hp > 0) : hp > 0;
  const hpRatio = alive ? clamp01(hp / maxHp) : 0;
  const cast = readSafe(rawActor, 'cast') ?? readSafe(rawUnit, 'cast') ?? null;
  const parts = Array.isArray(rawActor?.parts) ? rawActor.parts : (Array.isArray(rawUnit?.parts) ? rawUnit.parts : []);
  const brokenParts = Array.isArray(rawActor?.brokenParts)
    ? rawActor.brokenParts
    : (Array.isArray(rawUnit?.brokenParts) ? rawUnit.brokenParts : []);
  const exposedParts = Array.isArray(rawActor?.exposedParts)
    ? rawActor.exposedParts
    : (Array.isArray(rawUnit?.exposedParts) ? rawUnit.exposedParts : []);
  const activeDebuffs = Array.isArray(rawActor?.activeDebuffs)
    ? rawActor.activeDebuffs
    : (Array.isArray(rawUnit?.activeDebuffs) ? rawUnit.activeDebuffs : []);
  const lethalDebuff = Boolean(
    rawActor?.lethalDebuff === true ||
    rawUnit?.lethalDebuff === true ||
    activeDebuffs.some(d => d && d.lethal === true)
  );
  return {
    actorId,
    pos,
    alive,
    hp,
    maxHp,
    hpRatio,
    faction: readSafe(rawUnit, 'faction') ?? readSafe(rawActor, 'faction') ?? null,
    role: readSafe(rawActor, 'role') ?? readSafe(rawUnit, 'role') ?? 'DPS',
    classId: readSafe(rawUnit, 'classId') ?? readSafe(rawActor, 'primaryJob') ?? null,
    squadIndex: readSafe(rawActor, 'squadIndex') ?? 0,
    isBoss: Boolean(readSafe(rawActor, 'isBoss') || readSafe(rawUnit, 'isBoss')),
    baseAC: isFiniteNum(rawUnit?.baseAC) ? rawUnit.baseAC : 12,
    concentratingOn: readSafe(rawUnit, 'concentratingOn') ?? readSafe(rawActor, 'concentratingOn') ?? null,
    cast: cast && typeof cast === 'object' ? cast : null,
    parts,
    brokenParts,
    exposedParts,
    conditions: Array.isArray(rawActor?.conditions)
      ? rawActor.conditions
      : (Array.isArray(rawUnit?.conditions) ? rawUnit.conditions : []),
    hidden: Boolean(rawActor?.hidden === true || rawUnit?.hidden === true),
    isStealth: Boolean(rawActor?.isStealth === true || rawUnit?.isStealth === true),
    visible: rawActor?.visible !== false && rawUnit?.visible !== false,
    occluded: Boolean(rawActor?.occluded === true || rawUnit?.occluded === true),
    inLos: rawActor?.inLos !== false && rawUnit?.inLos !== false,
    lineOfSight: rawActor?.lineOfSight !== false && rawUnit?.lineOfSight !== false,
    sightEvidence: rawActor?.sightEvidence !== false && rawUnit?.sightEvidence !== false,
    sightStatus: rawActor?.sightStatus ?? rawUnit?.sightStatus ?? null,
    domainId: rawActor?.domainId ?? rawUnit?.domainId ?? null,
    floorId: rawActor?.floorId ?? rawUnit?.floorId ?? null,
    protectedFriendlyEntity: Boolean(rawUnit?.protectedFriendlyEntity === true || rawActor?.protectedFriendlyEntity === true),
    reachable: rawActor?.reachable !== false && rawUnit?.reachable !== false,
    lethalDebuff,
    needsMitigation: Boolean(rawActor?.needsMitigation || rawUnit?.needsMitigation),
    needsHaste: Boolean(rawActor?.needsHaste || rawUnit?.needsHaste),
    resourceRatio: isFiniteNum(rawActor?.resourceRatio) ? rawActor.resourceRatio : 1,
    rawActor,
    rawUnit,
  };
}

function toTargetUnitLike(p) {
  if (p.rawUnit && isNonEmptyStr(readOwn(p.rawUnit, 'id'))) {
    if (!p.rawActor) return p.rawUnit;
    return {
      ...p.rawUnit,
      id: p.actorId,
      hp: p.hp,
      maxHp: p.maxHp,
      alive: p.alive,
      position: p.pos ?? p.rawUnit.position,
      hidden: p.hidden,
      isStealth: p.isStealth,
      visible: p.visible,
      occluded: p.occluded,
      inLos: p.inLos,
      lineOfSight: p.lineOfSight,
      sightEvidence: p.sightEvidence,
      sightStatus: p.sightStatus,
      cast: p.cast,
      domainId: p.domainId,
      floorId: p.floorId,
    };
  }
  return {
    id: p.actorId,
    hp: p.hp,
    maxHp: p.maxHp,
    alive: p.alive,
    faction: p.faction,
    role: p.role,
    classId: p.classId,
    baseAC: p.baseAC,
    concentratingOn: p.concentratingOn,
    cast: p.cast,
    conditions: p.conditions,
    position: p.pos,
    hidden: p.hidden,
    isStealth: p.isStealth,
    visible: p.visible,
    occluded: p.occluded,
    inLos: p.inLos,
    lineOfSight: p.lineOfSight,
    sightEvidence: p.sightEvidence,
    sightStatus: p.sightStatus,
    domainId: p.domainId,
    floorId: p.floorId,
    protectedFriendlyEntity: p.protectedFriendlyEntity,
  };
}

function dedupeParticipants(list) {
  const map = new Map();
  if (!Array.isArray(list)) return [];
  for (let i = 0; i < list.length; i += 1) {
    const p = normalizeParticipant(list[i]);
    if (p && !map.has(p.actorId)) map.set(p.actorId, p);
  }
  return [...map.values()].sort((a, b) => compareCodePoint(a.actorId, b.actorId));
}

function classifyCastWindow(enemy, simMs, interruptWindow) {
  const c = enemy.cast;
  const iw = interruptWindow && typeof interruptWindow === 'object' && interruptWindow.enemyId === enemy.actorId
    ? interruptWindow
    : null;
  const expired = c && isFiniteNum(c.resolvesAtMs) && c.resolvesAtMs <= simMs;
  const iwExpired = iw && isFiniteNum(iw.resolvesAtMs) && iw.resolvesAtMs <= simMs;
  const activeCast = Boolean(
    c && !expired && c.interruptible === true &&
    c.preparing !== true && c.windowOpen !== false &&
    !(isFiniteNum(c.startsInMs) && c.startsInMs > 0)
  ) || Boolean(iw && !iwExpired && iw.windowOpen === true && iw.interruptible !== false);
  const imminentCast = !activeCast && (
    Boolean(
      c && !expired && (
        (c.interruptible === true && (c.preparing === true || c.windowOpen === false || (isFiniteNum(c.startsInMs) && c.startsInMs > 0))) ||
        (c.imminent === true && c.interruptible !== false)
      )
    ) ||
    Boolean(
      iw && !iwExpired && iw.interruptible !== false &&
      (iw.imminent === true || iw.preparing === true || iw.windowOpen === false || (isFiniteNum(iw.startsInMs) && iw.startsInMs > 0))
    )
  );
  const priorityKey = (c && c.priority) || (iw && iw.priority) || 'INFO';
  const severity = SEVERITY_SCORE[priorityKey] ?? 1;
  return { active: activeCast, imminent: imminentCast, severity };
}

function isSkillOffensive(meta) {
  if (!meta) return false;
  for (let i = 0; i < meta.roles.length; i += 1) {
    if (OFFENSIVE_ROLES.has(meta.roles[i])) return true;
  }
  return (meta.targetKind === 'enemy' || meta.targetKind === 'creature') && Boolean(meta.estimatedDamage);
}

function isSkillRescue(meta) {
  if (!meta) return false;
  for (let i = 0; i < meta.roles.length; i += 1) {
    if (RESCUE_ROLES.has(meta.roles[i])) return true;
  }
  return meta.actionId === 'act_help' || (meta.targetKind === 'ally' && Boolean(meta.estimatedHeal));
}

function isSkillSupport(meta) {
  if (!meta) return false;
  for (let i = 0; i < meta.roles.length; i += 1) {
    if (SUPPORT_ROLES.has(meta.roles[i])) return true;
  }
  return false;
}

function isSkillInterrupt(meta) {
  if (!meta) return false;
  return meta.actionId === 'counterspell' || meta.roles.includes('interrupt');
}

function hasUsableInterruptSkill(actor, skills, catalog) {
  for (let i = 0; i < skills.length; i += 1) {
    if (isSkillInterrupt(skills[i])) return true;
  }
  const known = Array.isArray(actor?.knownActions) ? actor.knownActions : [];
  if (!known.includes('counterspell')) return false;
  if (actor?.silenced === true) return false;
  if (catalog instanceof Map && !catalog.has('counterspell') && !catalog.has('interrupt')) return false;
  if (actor?.spellSlots && typeof actor.spellSlots === 'object') {
    for (let lv = 3; lv <= 9; lv += 1) {
      const slot = actor.spellSlots[lv] ?? actor.spellSlots[String(lv)] ?? actor.spellSlots['lv' + lv];
      const count = typeof slot === 'number' ? slot : (slot && typeof slot.current === 'number' ? slot.current : 0);
      if (count > 0) return true;
    }
    return false;
  }
  return true;
}

/**
 * Resolves the effective reach, minimum range, melee classification, and
 * targeting metadata for `skillId` using `catalog.get(skillId)?.actionId`,
 * `CombatActionRegistry`, `classifyEncounterSkill`, and `MoveRepertoire`
 * rather than hardcoded skill ID lists.
 *
 * @param {Map<string, object> | null | undefined} catalog
 * @param {string} skillId
 * @param {object | null} [actor]
 * @param {object | null} [actionDef]
 * @returns {Readonly<object> | null}
 */
export function resolveSkillReach(catalog, skillId, actor = null, actionDef = null) {
  if (!isNonEmptyStr(skillId)) return null;
  const skill = catalog instanceof Map ? catalog.get(skillId) : null;
  const actionId = isNonEmptyStr(skill?.actionId) ? skill.actionId : skillId;
  const def = actionDef ?? getAction(actionId);
  const meta = classifyEncounterSkill(skill ?? { skillId, actionId }, def, actor);
  const move = MOVE_BY_SKILL.get(skillId) ?? null;

  const actionRange = isFiniteNum(meta.rangeM) ? meta.rangeM : null;
  let rangeM;
  let minM = 0;
  if (move && skill?.domain === 'ecology') {
    rangeM = actionRange !== null && actionRange > 0 ? actionRange : move.maxM;
    minM = Math.min(move.minM, Math.max(0, rangeM - 0.3));
  } else if (actionRange !== null) {
    rangeM = actionRange;
  } else if (move) {
    rangeM = move.maxM;
    minM = move.minM;
  } else if (meta.targetKind === 'self') {
    rangeM = 0;
  } else if (MELEE_FALLBACK_ACTIONS.has(actionId)) {
    rangeM = DEFAULT_MELEE_REACH;
  } else {
    rangeM = DEFAULT_RANGED_REACH;
  }

  const isMelee = meta.targetKind !== 'self' && (
    (rangeM > 0 && rangeM <= MELEE_RANGE_CUTOFF) ||
    (rangeM === 0 && MELEE_FALLBACK_ACTIONS.has(actionId))
  );

  return Object.freeze({
    skillId,
    actionId,
    rangeM: cleanZero(Math.max(0, rangeM)),
    minM: cleanZero(Math.max(0, minM)),
    isMelee,
    requiresLOS: meta.requiresLOS,
    allowDowned: meta.allowDowned,
    allowDead: meta.allowDead,
    allowSelf: meta.allowSelf,
    targetKind: meta.targetKind,
    targetShape: meta.targetShape,
    cost: meta.cost,
    roles: meta.roles,
    clip: meta.clip,
    meta,
  });
}

function resolveActorSelf({
  actor,
  unit,
  species,
  effective,
  known,
  worldFrame,
  decisionFrame,
  condIds,
}) {
  const actorId = actor.actorId;
  const worldId = worldFrame.worldId;
  const isMonster = Boolean(
    species ||
    unit?.campId ||
    unit?.monsterSpeciesId ||
    unit?.monsterAppearance?.speciesId
  );
  const rawInt = isFiniteNum(unit?.abilities?.INT)
    ? unit.abilities.INT
    : isFiniteNum(actor.intelligence)
      ? actor.intelligence
      : isFiniteNum(unit?.int)
        ? unit.int
        : isFiniteNum(species?.int)
          ? species.int
          : 10;
  const rawMorale01 = isFiniteNum(unit?.morale)
    ? (unit.morale > 1 ? unit.morale / 100 : unit.morale)
    : isFiniteNum(actor.morale)
      ? (actor.morale > 1 ? actor.morale / 100 : actor.morale)
      : 0.5;
  const fearless = Boolean(unit?.fearless || actor.fearless || species?.fearless);
  const rawBoldness = isFiniteNum(unit?.boldness)
    ? unit.boldness
    : isFiniteNum(actor.boldness)
      ? actor.boldness
      : (fearless ? 0.92 : 0.55);
  const rawSociability = isFiniteNum(unit?.sociability)
    ? unit.sociability
    : isFiniteNum(actor.sociability)
      ? actor.sociability
      : 0.5;
  const rawHunger = isFiniteNum(unit?.hunger)
    ? unit.hunger
    : isFiniteNum(actor.hunger)
      ? actor.hunger
      : 0.5;

  // Apply combat condition modifiers once ONLY when no already-synthesized effective projection exists.
  let boldness = rawBoldness;
  let morale01 = rawMorale01;
  if (!effective && condIds.has('frightened')) {
    boldness -= 0.3;
    morale01 -= 0.35;
  }

  const tags = [];
  if (fearless) tags.push('fearless');
  if (unit?.canParley === true || species?.canParley === true) tags.push('can_parley');
  if (condIds.has('frightened')) tags.push('frightened');

  if (isMonster) {
    const monsterActor = {
      actorId,
      int: clamp(rawInt, 0, 30),
      fearless,
    };
    const ctx = {
      worldId,
      spec: species ?? undefined,
      tags,
      known,
      values: {
        intelligence: clamp(rawInt, 0, 30),
        boldness: clamp01(boldness),
        morale: clamp01(morale01),
        sociability: clamp01(rawSociability),
        hunger: clamp01(rawHunger),
      },
      ...(effective ? { effective } : {}),
    };
    return resolveMonsterSelf(monsterActor, ctx, worldId, clamp01(morale01) * 100, decisionFrame);
  }

  const base = {
    worldId,
    kind: 'actor',
    id: actorId,
    tags,
    values: {
      intelligence: clamp(rawInt, 0, 30),
      morale: clamp01(morale01),
      boldness: clamp01(boldness),
      sociability: clamp01(rawSociability),
      hunger: clamp01(rawHunger),
    },
    ...(isNonEmptyStr(unit?.professionId) ? { professionId: unit.professionId } : {}),
    ...(isNonEmptyStr(unit?.temperamentTag) ? { temperamentTag: unit.temperamentTag } : {}),
  };
  const dsInput = { base, frame: decisionFrame };
  if (effective !== null && effective !== undefined) dsInput.effective = effective;
  if (known.length > 0) dsInput.known = known;
  return decisionSelf(dsInput);
}

function buildApproachPoint(actorPos, targetPos, reach, moveRemaining, hazards, avoidHazards, actorId, isWalkable, isAllowedMove) {
  const d = distXZ(actorPos, targetPos);
  if (d <= reach.rangeM + RANGE_EPS && d >= reach.minM - RANGE_EPS) {
    return { needsMove: false, willReach: true, destination: null };
  }
  if (moveRemaining < MIN_MOVE_EPS) {
    return { needsMove: true, willReach: false, destination: null };
  }
  const desired = d < reach.minM
    ? Math.min(reach.rangeM, reach.minM + APPROACH_MARGIN)
    : Math.max(reach.minM, Math.max(0.5, reach.rangeM - APPROACH_MARGIN));
  const baseAngle = d > 1e-6 ? Math.atan2(actorPos.z - targetPos.z, actorPos.x - targetPos.x) : 0;
  const maxStep = Math.max(0, moveRemaining);

  const isAcceptable = pt => {
    if (!isPointWalkable(pt, actorId, isWalkable, isAllowedMove, actorPos)) return false;
    if (avoidHazards && isInHazard(pt, hazards)) return false;
    return true;
  };

  for (let i = 0; i < 8; i += 1) {
    const sign = i % 2 === 0 ? 1 : -1;
    const step = Math.ceil(i / 2);
    const angle = baseAngle + sign * step * (Math.PI / 4);
    const ringPt = offsetPos(targetPos, angle, desired);
    const toRing = distXZ(actorPos, ringPt);
    if (toRing <= maxStep + RANGE_EPS) {
      if (isAcceptable(ringPt)) {
        const finalD = distXZ(ringPt, targetPos);
        const willReach = finalD <= reach.rangeM + RANGE_EPS && finalD >= reach.minM - RANGE_EPS;
        return { needsMove: true, willReach, destination: ringPt };
      }
    } else if (i === 0 && d > reach.rangeM) {
      const ratio = maxStep / toRing;
      const partial = {
        x: actorPos.x + (ringPt.x - actorPos.x) * ratio,
        y: actorPos.y ?? 0,
        z: actorPos.z + (ringPt.z - actorPos.z) * ratio,
      };
      if (isAcceptable(partial)) {
        const finalD = distXZ(partial, targetPos);
        const willReach = finalD <= reach.rangeM + RANGE_EPS && finalD >= reach.minM - RANGE_EPS;
        return { needsMove: true, willReach, destination: partial };
      }
    }
  }
  return { needsMove: true, willReach: false, destination: null };
}

function findRetreatDestination({
  actor,
  visibleEnemies,
  safePoints,
  escape,
  home,
  hazards,
  moveRemaining,
  allowComputed,
  isWalkable,
  isAllowedMove,
}) {
  if (moveRemaining < MIN_MOVE_EPS) return null;
  const explicit = [];
  if (Array.isArray(safePoints)) {
    for (let i = 0; i < safePoints.length; i += 1) {
      if (isFinitePos(safePoints[i])) explicit.push(safePoints[i]);
    }
  }
  if (isFinitePos(escape)) explicit.push(escape);
  if (isFinitePos(home)) explicit.push(home);
  explicit.sort((a, b) => distXZ(actor.pos, a) - distXZ(actor.pos, b) || a.x - b.x || a.z - b.z);
  for (let i = 0; i < explicit.length; i += 1) {
    const pt = explicit[i];
    if (distXZ(actor.pos, pt) <= 0.4) continue;
    if (isInHazard(pt, hazards)) continue;
    if (isPointWalkable(pt, actor.actorId, isWalkable, isAllowedMove, actor.pos)) return pt;
  }
  if (!allowComputed || visibleEnemies.length === 0) return null;
  let ax = 0;
  let az = 0;
  for (let i = 0; i < visibleEnemies.length; i += 1) {
    const e = visibleEnemies[i];
    const dx = actor.pos.x - e.pos.x;
    const dz = actor.pos.z - e.pos.z;
    const len = Math.max(0.1, Math.hypot(dx, dz));
    ax += dx / len;
    az += dz / len;
  }
  const baseAngle = Math.hypot(ax, az) > 1e-6 ? Math.atan2(az, ax) : 0;
  const stepDist = Math.min(moveRemaining, 4.5);
  for (let i = 0; i < 8; i += 1) {
    const sign = i % 2 === 0 ? 1 : -1;
    const mult = Math.ceil(i / 2);
    const cand = offsetPos(actor.pos, baseAngle + sign * mult * (Math.PI / 5), stepDist);
    if (!isInHazard(cand, hazards) && isPointWalkable(cand, actor.actorId, isWalkable, isAllowedMove, actor.pos)) {
      return cand;
    }
  }
  return null;
}

function makeProposal(actorId, kind, destination, action, clip, dialogue = null) {
  return Object.freeze({
    actorId,
    kind,
    anchorId: null,
    destination: destination ? clonePos(destination) : null,
    clip: clip ?? action?.skillId ?? (destination ? 'walk' : 'idle'),
    action: action ? Object.freeze({ ...action, targetIds: Object.freeze([...(action.targetIds ?? [])]) }) : null,
    dialogue: dialogue ?? null,
  });
}

function makeOutcome({
  ok = true,
  status,
  kind,
  actorId = null,
  reason = null,
  destination = null,
  action = null,
  clip = null,
  dialogue = null,
  targetId = null,
  intelligenceTier = 0,
  candidateCount = 0,
  lookaheadUsed = 0,
  lookaheadBudget = 0,
  reasons = [],
  chosenId = null,
  proposal = undefined,
  roleId = undefined,
  command = undefined,
}) {
  const frozenDest = destination && isFinitePos(destination) ? clonePos(destination) : null;
  const frozenAction = action
    ? Object.freeze({
      ...action,
      targetIds: Object.freeze([...(action.targetIds ?? [])]),
      targetPoint: action.targetPoint && isFinitePos(action.targetPoint) ? clonePos(action.targetPoint) : null,
    })
    : null;
  const resolvedClip = clip ?? frozenAction?.skillId ?? (frozenDest ? 'walk' : 'idle');
  const resolvedProposal = proposal !== undefined
    ? proposal
    : (actorId ? makeProposal(actorId, kind, frozenDest, frozenAction, resolvedClip, dialogue) : null);
  return Object.freeze({
    ok,
    status,
    kind,
    actorId,
    reason,
    destination: frozenDest,
    action: frozenAction,
    clip: resolvedClip,
    dialogue: dialogue ?? null,
    targetId,
    intelligenceTier,
    candidateCount,
    lookaheadUsed,
    lookaheadBudget,
    reasons: Object.freeze([...reasons]),
    chosenId,
    proposal: resolvedProposal,
    ...(roleId !== undefined ? { roleId, command: command ?? null } : {}),
  });
}

function gatherLegalSkills(catalog, actor, unit, species, condIds, {
  budget,
  effectiveCost,
  ready,
  role,
  selection = null,
  parsedSelection = null,
  reactionOnly,
}) {
  if (!(catalog instanceof Map)) return { skills: [], bowDrawBlocked: false, hasBowEquipped: false, hasLegalWeaponMelee: false };
  const augmented = {
    ...actor,
    conditions: [...condIds],
    silenced: actor.silenced === true || condIds.has('silence'),
  };
  const auth = resolveAuthorizedSkills(catalog, augmented, {
    budget,
    effectiveCost,
    ready,
    context: actor.skillContext ?? {},
  });
  const availActions = Array.isArray(actor.availableActions) ? actor.availableActions : [];
  const hasDeclaredRig = Boolean(species && availActions.length > 0);
  const hasRig = Boolean(species || availActions.length > 0);
  const ecoActor = withUnitHandState({
    ...augmented,
    ...(Array.isArray(species?.weaponClasses) ? { weaponClasses: species.weaponClasses } : {}),
  }, unit);
  const ecologyAllowed = hasRig
    ? new Set(
      listLegalMoves({
        actor: ecoActor,
        target: null,
        ready: ready ?? (() => true),
        role,
        selection,
        ignoreRange: true,
      }).map(m => m.skillId)
    )
    : new Set();

  const byKey = new Map();
  for (let i = 0; i < auth.length; i += 1) {
    const meta = auth[i];
    if (reactionOnly && meta.cost !== 'reaction') continue;
    const rawSkill = catalog.get(meta.skillId);
    const isEco = rawSkill?.domain === 'ecology';
    if (isEco && !ecologyAllowed.has(meta.skillId)) continue;
    const reach = resolveSkillReach(catalog, meta.skillId, augmented);
    if (!reach) continue;
    const entry = { meta, rawSkill, reach, isEco };

    // Deduplicate pure aliases sharing the same actionId unless they add part impact or ecology specificity.
    const dedupeKey = isEco
      ? 'eco:' + meta.skillId
      : (meta.partImpact > 0 ? 'part:' + meta.skillId : 'act:' + meta.actionId);
    const prev = byKey.get(dedupeKey);
    if (!prev) {
      byKey.set(dedupeKey, entry);
    } else {
      const prevExact = prev.meta.skillId === prev.meta.actionId ? 0 : 1;
      const curExact = meta.skillId === meta.actionId ? 0 : 1;
      if (curExact < prevExact || (curExact === prevExact && compareCodePoint(meta.skillId, prev.meta.skillId) < 0)) {
        byKey.set(dedupeKey, entry);
      }
    }
  }

  let result = [...byKey.values()];
  const equippedIds = Array.isArray(actor.equippedIds) ? actor.equippedIds : [];
  const hasBowEquipped = hasEquippedClass(equippedIds, 'bow');
  const bowMove = MOVE_MATRIX.bow[0];
  const parts = Array.isArray(actor.parts) ? actor.parts : [];
  const brokenParts = Array.isArray(actor.brokenParts) ? actor.brokenParts : [];
  const armBroken = (parts.includes('arm_r') && brokenParts.includes('arm_r')) ||
    (parts.includes('arm_l') && brokenParts.includes('arm_l'));
  const bowHandBlocked = hasBowEquipped && hasHandConflictForMove(actor, unit, bowMove);
  const ecoEntries = result.filter(e => e.isEco);
  const hasLegalBow = ecoEntries.some(e => MOVE_BY_SKILL.get(e.meta.skillId)?.weaponClass === 'bow');
  const hasLegalProjectile = ecoEntries.some(e => MOVE_BY_SKILL.get(e.meta.skillId)?.archetype === 'projectile');
  const hasLegalWeaponMelee = ecoEntries.some(e => {
    const m = MOVE_BY_SKILL.get(e.meta.skillId);
    return Boolean(m && !NATURAL_WEAPON_CLASSES.has(m.weaponClass) && m.weaponClass !== 'shield' && e.reach.isMelee);
  });
  const bowDrawBlocked = Boolean(hasBowEquipped && (
    armBroken ||
    bowHandBlocked ||
    (hasDeclaredRig && !hasLegalBow)
  ));

  // For declared-rig species actors, generic basic_melee / basic_ranged and unbacked weapon_skills
  // never bypass listLegalMoves (prevents beasts or broken-arm archers from falling back to 'attack').
  if (hasDeclaredRig) {
    const ecoActions = new Set(ecoEntries.map(e => e.meta.actionId));
    result = result.filter(e => {
      if (e.isEco || isSkillRescue(e.meta) || isSkillInterrupt(e.meta)) return true;
      if (ecoActions.has(e.meta.actionId)) return false;
      if (e.meta.actionId === 'basic_melee' || e.meta.actionId === 'basic_ranged') return false;
      if (!e.meta.isSpell && getAction(e.meta.actionId)?.category === 'weapon_skill') {
        if (!availActions.includes(e.meta.clip)) return false;
        return e.reach.isMelee ? hasLegalWeaponMelee : hasLegalProjectile;
      }
      return true;
    });
  } else if (species && ecologyAllowed.size > 0) {
    const ecoActions = new Set(ecoEntries.map(e => e.meta.actionId));
    result = result.filter(
      e => e.isEco || !ecoActions.has(e.meta.actionId) || isSkillRescue(e.meta) || isSkillInterrupt(e.meta)
    );
  } else if (bowDrawBlocked && !hasLegalProjectile) {
    result = result.filter(e => {
      if (e.isEco || e.meta.isSpell) return true;
      if (e.meta.actionId === 'basic_ranged') return false;
      if (!e.reach.isMelee && getAction(e.meta.actionId)?.category === 'weapon_skill') return false;
      return true;
    });
  }

  // When an archer's bow draw is blocked and no melee weapon is equipped, do not substitute unarmed/basic strikes.
  if (parsedSelection?.roleId === 'archer' && bowDrawBlocked && !hasLegalWeaponMelee) {
    result = result.filter(e => {
      const m = e.isEco ? MOVE_BY_SKILL.get(e.meta.skillId) : null;
      if (m && m.weaponClass === 'unarmed' && e.meta.actionId === 'basic_melee') return false;
      if (!e.isEco && (e.meta.actionId === 'basic_melee' || e.meta.actionId === 'basic_ranged')) return false;
      return true;
    });
  }

  result.sort((a, b) => compareCodePoint(a.meta.skillId, b.meta.skillId));
  return { skills: result, bowDrawBlocked, hasBowEquipped, hasLegalWeaponMelee };
}

function buildActionPayload(actorId, skillEntry, targetIds, { partId = null, targetPoint = null, priority = 50, frame = null, boundary = null, requiresMove = false } = {}) {
  return {
    ...(boundary ? { commandId: `tactic:${actorId}:${boundary}` } : {}),
    actorId,
    skillId: skillEntry.meta.skillId,
    actionId: skillEntry.meta.actionId,
    targetIds: [...targetIds],
    targetPoint: targetPoint ? { x: targetPoint.x, y: targetPoint.y ?? 0, z: targetPoint.z } : null,
    ...(partId ? { partId } : {}),
    priority,
    ...(frame && isFiniteNum(frame.simMs) ? { simMs: frame.simMs } : {}),
    ...(frame && Number.isSafeInteger(frame.revision) ? { expectedRevision: frame.revision } : {}),
    ...(requiresMove ? { requiresMove: true } : {}),
  };
}

/**
 * Revalidates a candidate or proposed combat action immediately before delivery
 * to the combat pipeline or host service. Checks control, incapacitation, squad
 * orders, turn ownership, authorized skill status, intact body parts, target
 * visibility/stealth/occlusion, optional `partId`, and range.
 *
 * @param {object} input
 * @returns {Readonly<{ ok: true, actionId: string, reach: Readonly<object> }> | Readonly<{ ok: false, reason: string }>}
 */
export function revalidateCombatAction(input) {
  if (!input || typeof input !== 'object') return fail('invalid_input');
  const {
    actor,
    unit = null,
    action,
    catalog,
    order = null,
    conditionState = null,
    frame = null,
    getActor = null,
    getUnit = null,
    ready = null,
    budget = null,
    effectiveCost = null,
    canSee = null,
    expectedController = undefined,
    expectedControlRevision = undefined,
    requireInRange = false,
    requireActiveTurn = false,
    activeActorId = null,
    species = null,
    selection = null,
  } = input;

  if (!actor || typeof actor !== 'object' || !isNonEmptyStr(actor.actorId) || !isFinitePos(actor.pos)) {
    return fail('invalid_actor');
  }
  if (!action || typeof action !== 'object' || !isNonEmptyStr(action.skillId)) {
    return fail('invalid_action');
  }
  if (action.actorId !== undefined && action.actorId !== actor.actorId) {
    return fail('actor_mismatch');
  }
  if (actor.controller === 'human') return fail('human_controlled');
  if (expectedController !== undefined && actor.controller !== expectedController) {
    return fail('control_changed');
  }
  if (expectedControlRevision !== undefined && actor.controlRevision !== expectedControlRevision) {
    return fail('control_changed');
  }
  if (actor.connected === false || actor.disconnected === true) return fail('disconnected');
  if (actor.controlled === false || actor.interrupted === true) return fail('not_controlled');

  const worldId = isNonEmptyStr(frame?.worldId) ? frame.worldId : 'local';
  const gameSec = isFiniteNum(frame?.gameSec) && frame.gameSec >= 0 ? cleanZero(frame.gameSec) : 0;
  const worldFrame = { worldId, gameSec };
  const condIds = collectConditionIds(actor, unit, conditionState, worldFrame, null);
  if (isHardIncapacitated(actor, unit, condIds)) return fail('incapacitated');

  if (!(catalog instanceof Map)) return fail('invalid_catalog');
  const skill = catalog.get(action.skillId);
  if (!skill) return fail('unknown_skill');
  const reach = resolveSkillReach(catalog, action.skillId, actor);
  if (!reach) return fail('unknown_skill');
  const { meta } = reach;

  if (order && (order.stance === 'DISENGAGE' || order.stance === 'HOLD_FLAG')) {
    if (isSkillOffensive(meta)) {
      return fail(order.stance === 'DISENGAGE' ? 'disengage_order' : 'hold_flag_order');
    }
  }

  if (requireActiveTurn && meta.cost !== 'reaction' && isNonEmptyStr(activeActorId) && activeActorId !== actor.actorId) {
    return fail('not_active_turn');
  }

  const parts = Array.isArray(actor.parts) ? actor.parts : [];
  const brokenParts = Array.isArray(actor.brokenParts) ? actor.brokenParts : [];
  const equippedIds = Array.isArray(actor.equippedIds) ? actor.equippedIds : [];
  const intact = part => parts.includes(part) && !brokenParts.includes(part);
  const parsedSelection = readRoleSelection(selection, actor.actorId);
  if (skill.requiredPart && !intact(skill.requiredPart)) return fail('broken_part');
  if (Array.isArray(skill.requires?.parts) && !skill.requires.parts.every(intact)) {
    return fail('broken_part');
  }
  const move = MOVE_BY_SKILL.get(action.skillId);
  if (skill.domain === 'ecology' && move) {
    if ((move.archetype === 'leap' && parts.includes('wing') && !intact('wing')) ||
        (move.weaponClass === 'bow' && (!intact('arm_l') || !intact('arm_r')))) {
      return fail('broken_part');
    }
    if (hasHandConflictForMove(actor, unit, move)) {
      return fail('hand_occupied');
    }
    const legalEco = listLegalMoves({
      actor: withUnitHandState({
        ...actor,
        ...(Array.isArray(species?.weaponClasses) ? { weaponClasses: species.weaponClasses } : {}),
      }, unit),
      target: null,
      moves: [move],
      ready: () => true,
      ignoreRange: true,
    });
    if (legalEco.length === 0) return fail('move_unavailable');
  } else {
    const isRangedWeaponAct = meta.actionId === 'basic_ranged' ||
      (!meta.isSpell && !reach.isMelee && getAction(meta.actionId)?.category === 'weapon_skill');
    if (isRangedWeaponAct && hasEquippedClass(equippedIds, 'bow')) {
      if ((parts.includes('arm_r') && brokenParts.includes('arm_r')) ||
          (parts.includes('arm_l') && brokenParts.includes('arm_l'))) {
        return fail('broken_part');
      }
      if (hasHandConflictForMove(actor, unit, MOVE_MATRIX.bow[0])) {
        return fail('hand_occupied');
      }
    }
    const hasDeclaredRig = Boolean(species && Array.isArray(actor.availableActions) && actor.availableActions.length > 0);
    if (hasDeclaredRig && (meta.actionId === 'basic_melee' || meta.actionId === 'basic_ranged')) {
      return fail('move_unavailable');
    }
  }

  const augmented = {
    ...actor,
    conditions: [...condIds],
    silenced: actor.silenced === true || condIds.has('silence'),
  };
  const auth = resolveAuthorizedSkills(catalog, augmented, {
    budget,
    effectiveCost,
    context: actor.skillContext ?? {},
  });
  if (!auth.some(s => s.skillId === action.skillId)) {
    if (augmented.silenced && meta.isSpell) return fail('silenced');
    return fail('skill_unauthorized');
  }
  if (typeof ready === 'function') {
    const r = safeCall(ready, actor.actorId, action.skillId);
    if (!r.ok || r.value !== true) return fail('not_ready');
  }

  const targetIds = Array.isArray(action.targetIds) ? action.targetIds : [];
  const needsTarget = meta.targetKind === 'enemy' || meta.targetKind === 'ally' || meta.targetKind === 'creature';
  if (needsTarget && targetIds.length === 0 && !(meta.targetShape !== 'single' && isFinitePos(action.targetPoint))) {
    return fail('missing_target');
  }

  const actorFaction = readSafe(unit, 'faction') ?? readSafe(actor, 'faction') ?? null;
  for (let i = 0; i < targetIds.length; i += 1) {
    const tid = targetIds[i];
    if (!isNonEmptyStr(tid)) return fail('invalid_target');
    if (tid === actor.actorId) {
      if (meta.allowSelf === false) return fail('invalid_self_target');
      continue;
    }
    const tActor = typeof getActor === 'function' ? getActor(tid) : null;
    const tUnit = typeof getUnit === 'function' ? getUnit(tid) : null;
    const tNorm = normalizeParticipant({ actor: tActor, unit: tUnit });
    if (!tNorm) return fail('missing_target');

    const isEnemy = actorFaction && tNorm.faction
      ? tNorm.faction !== actorFaction
      : (meta.targetKind === 'enemy' || isSkillOffensive(meta));
    if (meta.targetKind === 'ally' && isEnemy) return fail('invalid_target_faction');
    if (meta.targetKind === 'enemy' && !isEnemy) return fail('invalid_target_faction');
    if (isEnemy && tNorm.protectedFriendlyEntity) return fail('protected_target');
    if (!tNorm.alive && !meta.allowDowned && !meta.allowDead && !meta.roles.includes('resurrect')) {
      return fail('target_defeated');
    }
    if (parsedSelection?.roleId === 'healer' && tNorm.alive && !isEnemy && isSkillRescue(meta)) {
      const isPureHeal = meta.roles.some(r => r === 'heal' || r === 'group_heal') &&
        !meta.roles.includes('resurrect') && !meta.roles.includes('cleanse');
      if (isPureHeal && tNorm.hp >= tNorm.maxHp && !tNorm.lethalDebuff) {
        return fail('target_full_hp');
      }
      if (meta.roles.length === 1 && meta.roles[0] === 'cleanse' && !tNorm.lethalDebuff) {
        return fail('no_debuff_to_cleanse');
      }
    }

    const vis = checkTargetVisibility(actor, tNorm, { isEnemy, requiresLOS: meta.requiresLOS, canSee });
    if (!vis.ok) return fail(vis.reason);

    if (i === 0 && isNonEmptyStr(action.partId)) {
      if (!tNorm.parts.includes(action.partId) || tNorm.brokenParts.includes(action.partId)) {
        return fail('invalid_target_part');
      }
    }

    if (requireInRange && reach.rangeM > 0 && isFinitePos(tNorm.pos)) {
      const d = distXZ(actor.pos, tNorm.pos);
      if (d > reach.rangeM + RANGE_EPS) return fail('out_of_range');
      if (reach.minM > 0 && d < reach.minM - RANGE_EPS) return fail('too_close');
    }
  }

  return Object.freeze({ ok: true, actionId: meta.actionId, reach });
}

/**
 * Generates legal combat candidates and selects one structured outcome using
 * intelligence-tiered scoring, squad proposals, orders, survival checks, and
 * bounded one-step visible lookahead.
 *
 * @param {object} input
 * @returns {Readonly<object>}
 */
export function chooseCombatAction(input) {
  if (!input || typeof input !== 'object') {
    return makeOutcome({ ok: false, status: 'rejected', kind: 'idle', reason: 'invalid_input' });
  }
  const {
    actor: rawActor,
    unit = null,
    catalog,
    allies: rawAllies = [],
    enemies: rawEnemies = [],
    proposal: rawProposal = null,
    order = null,
    telegraphs: rawTelegraphs = [],
    callouts: rawCallouts = [],
    preferredTargetId = null,
    preferredTarget = null,
    conditionState = null,
    effective = null,
    known: rawKnown = [],
    frame = null,
    budget = null,
    ready = null,
    effectiveCost = null,
    canSee = null,
    isWalkable = null,
    isAllowedMove = null,
    species = null,
    role: roleOverride = null,
    selection = null,
    commandSeat = false,
    safePoints = null,
    escape = null,
    home = null,
    regroup = null,
    parleyContext = null,
    interruptWindow = null,
    tactics = false,
    turnBased = false,
    turnId = null,
    allowOffTurnReactions = false,
    isActiveTurn = true,
    mode = null,
    paused = false,
    smartCasterFocus = false,
    roll = undefined,
    boundary = null,
    coordinate = false,
    maxCandidates: rawMaxCand = DEFAULT_MAX_CANDIDATES,
    maxLookahead: rawMaxLook = DEFAULT_MAX_LOOKAHEAD,
    tacticalLoad = null,
  } = input;
  const chooseIntentPort = readOwnEnumerableSyncFn(input, 'chooseIntent');

  const actorId = isNonEmptyStr(rawActor?.actorId) ? rawActor.actorId : null;
  if (!rawActor || !actorId || !isFinitePos(rawActor.pos)) {
    return makeOutcome({ ok: false, status: 'rejected', kind: 'idle', actorId, reason: 'invalid_actor' });
  }
  if (paused === true || frame?.paused === true || mode === 'ACTIVE_PAUSE') {
    return makeOutcome({ ok: false, status: 'rejected', kind: 'idle', actorId, reason: 'paused' });
  }
  if (rawActor.controller === 'human') {
    return makeOutcome({ ok: false, status: 'rejected', kind: 'idle', actorId, reason: 'human_controlled' });
  }
  if (rawActor.connected === false || rawActor.disconnected === true) {
    return makeOutcome({ ok: false, status: 'rejected', kind: 'idle', actorId, reason: 'disconnected' });
  }
  if (rawActor.controlled === false || rawActor.interrupted === true) {
    return makeOutcome({ ok: false, status: 'rejected', kind: 'idle', actorId, reason: 'not_controlled' });
  }
  const reactionOnly = Boolean(turnBased && !isActiveTurn);
  if (reactionOnly && !allowOffTurnReactions) {
    return makeOutcome({ ok: false, status: 'rejected', kind: 'idle', actorId, reason: 'not_active_turn' });
  }

  const worldId = isNonEmptyStr(frame?.worldId) ? frame.worldId : 'local';
  const simMs = isFiniteNum(frame?.simMs) && frame.simMs >= 0 ? cleanZero(frame.simMs) : 0;
  const gameSec = isFiniteNum(frame?.gameSec) && frame.gameSec >= 0 ? cleanZero(frame.gameSec) : Math.floor(simMs / 1000);
  const tick = Number.isSafeInteger(frame?.tick) && frame.tick >= 0 ? frame.tick : 0;
  const worldFrame = { worldId, gameSec, tick };
  const decisionFrame = toDecisionFrame(frame && typeof frame === 'object' ? { ...frame, gameSec, tick } : worldFrame);
  const known = Array.isArray(rawKnown) ? rawKnown : [];

  const condIds = collectConditionIds(rawActor, unit, conditionState, worldFrame, effective);
  if (isHardIncapacitated(rawActor, unit, condIds)) {
    return makeOutcome({ ok: false, status: 'rejected', kind: 'idle', actorId, reason: 'incapacitated' });
  }

  const selfSubj = resolveActorSelf({
    actor: rawActor,
    unit,
    species,
    effective,
    known,
    worldFrame,
    decisionFrame,
    condIds,
  });
  if (!selfSubj || selfSubj.ok === false) {
    return makeOutcome({
      ok: false,
      status: 'rejected',
      kind: 'idle',
      actorId,
      reason: selfSubj?.reason ?? 'invalid_self',
    });
  }

  const intelligence = clamp(selfSubj.values.intelligence ?? 10, 0, 30);
  const depth = intelligence <= 5 ? 0 : intelligence <= 11 ? 1 : 2;
  const fearless = Boolean(unit?.fearless || rawActor.fearless || species?.fearless || selfSubj.tags.includes('fearless'));
  const actorFaction = readSafe(unit, 'faction') ?? readSafe(rawActor, 'faction') ?? null;
  const role = roleOverride ?? rawActor.role ?? readSafe(unit, 'role') ?? 'DPS';
  const moveRemaining = isFiniteNum(budget?.moveRemainingMeters)
    ? Math.max(0, budget.moveRemainingMeters)
    : (isFiniteNum(rawActor.moveRemainingMeters) ? Math.max(0, rawActor.moveRemainingMeters) : 9);
  const maxCandidates = Number.isSafeInteger(rawMaxCand) ? clamp(rawMaxCand, 1, HARD_MAX_CANDIDATES) : DEFAULT_MAX_CANDIDATES;

  const alliesAll = dedupeParticipants(rawAllies).filter(a => a.actorId !== actorId);
  const enemiesAll = dedupeParticipants(rawEnemies).filter(e => e.actorId !== actorId && (!actorFaction || !e.faction || e.faction !== actorFaction));
  const participantCount = 1 + alliesAll.length + enemiesAll.length;
  let lookaheadBudget = depth === 0 ? 0 : (depth === 1 ? 4 : DEFAULT_MAX_LOOKAHEAD);
  if (isFiniteNum(tacticalLoad)) {
    lookaheadBudget = Math.floor(lookaheadBudget * (1 - clamp01(tacticalLoad)));
  } else if (participantCount > 12) {
    lookaheadBudget = Math.max(0, lookaheadBudget - Math.floor((participantCount - 12) / 4));
  }
  if (Number.isSafeInteger(rawMaxLook)) {
    lookaheadBudget = Math.min(lookaheadBudget, clamp(rawMaxLook, 0, HARD_MAX_LOOKAHEAD));
  }
  let lookaheadUsed = 0;
  const consumeLookahead = () => {
    if (lookaheadUsed >= lookaheadBudget) return false;
    lookaheadUsed += 1;
    return true;
  };

  const activeTelegraphs = (Array.isArray(rawTelegraphs) ? rawTelegraphs : []).filter(
    t => t && isFinitePos(t.origin) && (!isFiniteNum(t.resolvesAtMs) || t.resolvesAtMs > simMs)
  );
  const hazards = activeTelegraphs.filter(t => !MECHANIC_SHAPES.has(t.shape));
  const safeCallouts = Array.isArray(rawCallouts) ? rawCallouts : [];

  const selfNorm = normalizeParticipant({ actor: rawActor, unit });
  const livingAllies = alliesAll.filter(a => a.alive);
  const downedAllies = alliesAll.filter(a => !a.alive);
  const livingEnemies = enemiesAll.filter(e => e.alive && !e.protectedFriendlyEntity);

  const actorMap = new Map();
  const unitMap = new Map();
  actorMap.set(actorId, rawActor);
  if (unit) unitMap.set(actorId, unit);
  for (const p of [...alliesAll, ...enemiesAll]) {
    if (p.rawActor) actorMap.set(p.actorId, p.rawActor);
    if (p.rawUnit) unitMap.set(p.actorId, p.rawUnit);
  }
  const getActorById = id => actorMap.get(id) ?? null;
  const getUnitById = id => unitMap.get(id) ?? null;

  const baseMeta = { actorId, intelligenceTier: depth, lookaheadBudget };
  const parsedSelection = readRoleSelection(selection, actorId);
  const roleId = parsedSelection?.roleId ?? null;
  const isTactician = Boolean(parsedSelection?.tags.has('tactician'));
  const isCommander = Boolean(parsedSelection?.tags.has('commander') && commandSeat === true);
  if (parsedSelection) baseMeta.roleId = roleId;

  const gathered = gatherLegalSkills(catalog, rawActor, unit, species, condIds, {
    budget,
    effectiveCost,
    ready,
    role,
    selection,
    parsedSelection,
    reactionOnly,
  });
  const legalSkills = gathered.skills;
  const { bowDrawBlocked, hasLegalWeaponMelee } = gathered;

  // Optional single-seat coordination via WP-20H coordinateRaid when no proposal was supplied.
  let proposal = rawProposal && rawProposal.actorId === actorId ? rawProposal : null;
  if (!proposal && coordinate === true && rawActor.controller === 'npc_ai' && !reactionOnly && alliesAll.length > 0) {
    const memberSelf = { ...rawActor, skills: legalSkills.map(s => s.meta), skillIds: legalSkills.map(s => s.meta.skillId), role };
    const coordMembers = [memberSelf, ...alliesAll.map(a => a.rawActor ?? a)];
    const coordEnemies = livingEnemies.map(e => e.rawActor ?? e);
    const coordDtMs = Math.max(isFiniteNum(frame?.dtMs) && frame.dtMs > 0 ? frame.dtMs : 100, (simMs % 100) + 1);
    const coordProposals = coordinateRaid({
      frame: { simMs, dtMs: coordDtMs, revision: frame?.revision ?? 0 },
      members: coordMembers,
      enemies: coordEnemies,
      orders: order,
      telegraphs: activeTelegraphs,
      callouts: safeCallouts,
      ready: ready ?? (() => false),
      executableIds: new Set([actorId]),
      includeIdle: true,
      isWalkable,
      canSee,
      turnBased,
      turnId,
      allowOffTurnReactions,
      activeActorId: isActiveTurn ? actorId : null,
    });
    proposal = coordProposals.find(p => p.actorId === actorId) ?? null;
  }

  // 1. Explicit DISENGAGE / HOLD_FLAG squad orders stop all attacks without fallback strikes.
  if (order && (order.stance === 'DISENGAGE' || order.stance === 'HOLD_FLAG')) {
    const isDisengage = order.stance === 'DISENGAGE';
    if (!reactionOnly && proposal?.kind === 'move' && isFinitePos(proposal.destination) &&
        !isInHazard(proposal.destination, hazards) &&
        isPointWalkable(proposal.destination, actorId, isWalkable, isAllowedMove, rawActor.pos) &&
        distXZ(rawActor.pos, proposal.destination) > 0.4) {
      return makeOutcome({
        ...baseMeta,
        ok: true,
        status: 'move',
        kind: 'move',
        reason: isDisengage ? 'disengage_order' : 'hold_flag_move',
        destination: proposal.destination,
        clip: proposal.clip ?? 'walk',
        reasons: [isDisengage ? 'order_disengage' : 'order_hold_flag'],
      });
    }
    if (!reactionOnly && isFinitePos(order.flagPos) && !isInHazard(order.flagPos, hazards) &&
        isPointWalkable(order.flagPos, actorId, isWalkable, isAllowedMove, rawActor.pos) &&
        distXZ(rawActor.pos, order.flagPos) > 0.5) {
      return makeOutcome({
        ...baseMeta,
        ok: true,
        status: 'move',
        kind: 'move',
        reason: isDisengage ? 'disengage_order' : 'hold_flag_move',
        destination: order.flagPos,
        clip: 'walk',
        reasons: [isDisengage ? 'order_disengage' : 'order_hold_flag'],
      });
    }
    return makeOutcome({
      ...baseMeta,
      ok: true,
      status: 'idle',
      kind: 'idle',
      reason: isDisengage ? 'disengage_order' : 'hold_flag_idle',
      clip: 'idle',
      reasons: [isDisengage ? 'order_disengage' : 'order_hold_flag'],
    });
  }

  // 2. Explicit non-combat proposals from coordination (never converted into fallback melee).
  if (proposal && !proposal.action) {
    if (proposal.kind === 'idle') {
      return makeOutcome({
        ...baseMeta,
        ok: true,
        status: 'idle',
        kind: 'idle',
        reason: 'explicit_idle',
        clip: proposal.clip ?? 'idle',
        reasons: ['explicit_idle'],
        proposal,
      });
    }
    if (proposal.kind === 'move' && isFinitePos(proposal.destination)) {
      if (!reactionOnly && isPointWalkable(proposal.destination, actorId, isWalkable, isAllowedMove, rawActor.pos)) {
        return makeOutcome({
          ...baseMeta,
          ok: true,
          status: 'move',
          kind: 'move',
          reason: 'proposal_move',
          destination: proposal.destination,
          clip: proposal.clip ?? 'walk',
          reasons: ['proposal_move'],
          proposal,
        });
      }
      return makeOutcome({
        ...baseMeta,
        ok: true,
        status: 'idle',
        kind: 'idle',
        reason: 'move_blocked',
        clip: 'idle',
        reasons: ['move_blocked'],
      });
    }
  }

  // 3. Revalidate explicit combat proposal (including ally rescue with zero visible enemies).
  let validatedProposal = null;
  let proposalInvalidReason = null;
  if (proposal?.action) {
    const check = revalidateCombatAction({
      actor: rawActor,
      unit,
      action: proposal.action,
      catalog,
      order,
      conditionState,
      frame: worldFrame,
      getActor: getActorById,
      getUnit: getUnitById,
      ready,
      budget,
      effectiveCost,
      canSee,
      requireInRange: false,
      requireActiveTurn: turnBased,
      activeActorId: isActiveTurn ? actorId : null,
      species,
      selection,
    });
    if (check.ok) {
      const pTargetId = Array.isArray(proposal.action.targetIds) && proposal.action.targetIds.length > 0
        ? proposal.action.targetIds[0]
        : null;
      const pTarget = pTargetId && pTargetId !== actorId
        ? normalizeParticipant({ actor: getActorById(pTargetId), unit: getUnitById(pTargetId) })
        : null;
      let movePlan = { needsMove: false, willReach: true, destination: null };
      if (isFinitePos(proposal.destination) && !reactionOnly) {
        if (isPointWalkable(proposal.destination, actorId, isWalkable, isAllowedMove, rawActor.pos)) {
          movePlan = { needsMove: true, willReach: true, destination: proposal.destination };
        }
      } else if (pTarget && isFinitePos(pTarget.pos) && check.reach.rangeM > 0) {
        movePlan = buildApproachPoint(
          rawActor.pos, pTarget.pos, check.reach, moveRemaining, hazards, depth >= 1, actorId, isWalkable, isAllowedMove
        );
      }
      validatedProposal = { proposal, reach: check.reach, targetId: pTargetId, movePlan };
      const priority = isFiniteNum(proposal.action.priority) ? proposal.action.priority : 50;
      const isUrgentOrLegacy = !tactics || priority >= 60 || isSkillRescue(check.reach.meta) || isSkillInterrupt(check.reach.meta);
      if (isUrgentOrLegacy && (!movePlan.needsMove || movePlan.destination)) {
        if (movePlan.needsMove && !movePlan.willReach) {
          return makeOutcome({
            ...baseMeta,
            ok: true,
            status: 'move',
            kind: 'move',
            reason: 'approach_target',
            destination: movePlan.destination,
            targetId: pTargetId,
            clip: 'walk',
            reasons: ['proposal_approach'],
          });
        }
        const actPayload = {
          ...proposal.action,
          actionId: check.actionId,
          ...(movePlan.needsMove ? { requiresMove: true } : {}),
        };
        return makeOutcome({
          ...baseMeta,
          ok: true,
          status: 'action',
          kind: 'combat',
          reason: 'proposal_action',
          destination: movePlan.destination,
          action: actPayload,
          clip: proposal.clip ?? check.reach.clip,
          targetId: pTargetId,
          candidateCount: 1,
          reasons: ['proposal_action'],
          chosenId: 'proposal:' + proposal.action.skillId,
        });
      }
    } else {
      proposalInvalidReason = check.reason;
    }
  }

  // 4. Filter visible enemies and pick canonical primary enemy via selectCombatTarget.
  const visibleEnemies = [];
  for (let i = 0; i < livingEnemies.length; i += 1) {
    const e = livingEnemies[i];
    if (checkTargetVisibility(rawActor, e, { isEnemy: true, requiresLOS: true, canSee }).ok) {
      visibleEnemies.push(e);
    }
  }
  const preferredId = isNonEmptyStr(order?.focusTargetId)
    ? order.focusTargetId
    : (isNonEmptyStr(preferredTargetId) ? preferredTargetId : (isNonEmptyStr(preferredTarget?.actorId) ? preferredTarget.actorId : null));
  let primaryEnemyId = null;
  if (visibleEnemies.length > 0) {
    const picked = selectCombatTarget({
      actor: toTargetUnitLike(selfNorm),
      targets: visibleEnemies.map(toTargetUnitLike),
      conditionState,
      frame: { ...worldFrame, simMs },
      known,
      preferredTargetId: preferredId,
      smartCasterFocus,
      roll,
      canSee,
      self: selfSubj,
      ...(chooseIntentPort ? { chooseIntent: chooseIntentPort } : {}),
    });
    if (picked && picked.ok !== false && isNonEmptyStr(picked.targetId)) {
      primaryEnemyId = picked.targetId;
    }
  }

  // 5. Split legal skills into tactical buckets.
  const interruptSkills = legalSkills.filter(s => isSkillInterrupt(s.meta)).slice(0, MAX_SKILLS_PER_BUCKET);
  const rescueSkills = legalSkills.filter(s => isSkillRescue(s.meta)).slice(0, MAX_SKILLS_PER_BUCKET);
  const supportSkills = legalSkills.filter(s => isSkillSupport(s.meta)).slice(0, MAX_SKILLS_PER_BUCKET);
  const offensiveSkills = legalSkills.filter(
    s => isSkillOffensive(s.meta) && !isSkillInterrupt(s.meta)
  ).slice(0, MAX_SKILLS_PER_BUCKET);
  const defensiveSkills = legalSkills.filter(s => DEFENSIVE_ACTIONS.has(s.meta.actionId));
  const hasInterruptCap = hasUsableInterruptSkill(rawActor, legalSkills.map(s => s.meta), catalog);

  const candidates = [];
  const metaById = new Map();
  const addCandidate = (id, verb, targetKey, score, features, execMeta) => {
    if (candidates.length >= maxCandidates || metaById.has(id)) return false;
    const cleanFeatures = {};
    const fKeys = Object.keys(features).sort(compareCodePoint);
    for (let i = 0; i < fKeys.length; i += 1) {
      const k = fKeys[i];
      const v = features[k];
      if (isFiniteNum(v)) cleanFeatures[k] = round4(v);
    }
    candidates.push({
      id,
      verb,
      targetKey: targetKey ?? null,
      score: round4(score),
      features: cleanFeatures,
    });
    metaById.set(id, execMeta);
    return true;
  };

  const selfKey = toEntityKey(worldId, 'actor', actorId);
  const keyOf = id => toEntityKey(worldId, 'actor', id);

  let commanderDirective = null;
  if (isCommander && livingAllies.length > 0) {
    const needsRecall = selfNorm.hpRatio < 0.35 ||
      livingAllies.some(a => a.hpRatio < 0.3) ||
      (selfSubj.values.morale ?? 0.5) < 0.3;
    if (needsRecall) {
      const recallPt = findRetreatDestination({
        actor: rawActor,
        visibleEnemies,
        safePoints,
        escape,
        home,
        hazards,
        moveRemaining: Math.max(moveRemaining, 9),
        allowComputed: false,
        isWalkable,
        isAllowedMove,
      }) ?? (isFinitePos(regroup) && !isInHazard(regroup, hazards) ? regroup : null);
      if (recallPt) {
        commanderDirective = Object.freeze({
          kind: 'recall',
          destination: clonePos(recallPt),
          issuerId: actorId,
        });
      }
    }
    if (!commanderDirective && primaryEnemyId) {
      commanderDirective = Object.freeze({
        kind: 'dispatch',
        targetId: primaryEnemyId,
        issuerId: actorId,
      });
    }
  }
  if (parsedSelection) baseMeta.command = commanderDirective;

  const hasAdjacentAlly = enemy => livingAllies.some(
    a => isFinitePos(a.pos) && isFinitePos(enemy.pos) && distXZ(a.pos, enemy.pos) <= MELEE_RANGE_CUTOFF + 0.2
  );
  const threatensNonTankAlly = enemy => {
    const tid = readSafe(enemy.rawActor, 'targetActorId') ?? readSafe(enemy.rawUnit, 'targetActorId');
    if (!isNonEmptyStr(tid) || tid === actorId) return false;
    const ally = livingAllies.find(a => a.actorId === tid);
    return Boolean(ally && ally.role !== 'TANK');
  };

  // 5a. Hazard evasion (depth >= 1 for un-proposed actors).
  if (!reactionOnly && hazards.length > 0 && isInHazard(rawActor.pos, hazards)) {
    const exit = findSafeHazardExit(rawActor.pos, hazards, actorId, isWalkable, isAllowedMove);
    if (exit && (depth >= 1 || !tactics)) {
      addCandidate(
        'evade_hazard',
        'evade',
        selfKey,
        depth >= 1 ? 9.0 : 4.0,
        { yield: 1, urgency: 2.0, risk: 0, ...(tactics ? { complexity: 1 } : {}) },
        { status: 'move', kind: 'move', destination: exit, action: null, clip: 'run', reason: 'hazard_evade', targetId: null }
      );
    }
  }

  // 5b. Rescue / healing candidates (work even with zero visible enemies).
  const rescueTargets = [...livingAllies, ...downedAllies, selfNorm]
    .filter(a => (!a.alive) || a.hp < a.maxHp || a.lethalDebuff)
    .sort((a, b) => (Number(a.alive) - Number(b.alive)) || (a.hpRatio - b.hpRatio) || compareCodePoint(a.actorId, b.actorId))
    .slice(0, MAX_ALLIES_SCORED);

  const considerRescue = visibleEnemies.length === 0 || role === 'HEALER' || roleId === 'healer' || depth >= 1 || selfNorm.hpRatio < 0.45;
  if (considerRescue && rescueSkills.length > 0) {
    for (let ti = 0; ti < rescueTargets.length; ti += 1) {
      const ally = rescueTargets[ti];
      const isSelf = ally.actorId === actorId;
      const deficitRatio = clamp01(1 - ally.hpRatio);
      for (let si = 0; si < rescueSkills.length; si += 1) {
        const s = rescueSkills[si];
        if (isSelf && !s.reach.allowSelf) continue;
        if (!ally.alive && !s.reach.allowDowned && !s.reach.allowDead && !s.meta.roles.includes('resurrect')) continue;
        if (ally.alive && s.meta.roles.length === 1 && s.meta.roles[0] === 'cleanse' && !ally.lethalDebuff) continue;
        if (ally.alive && s.meta.roles.length === 1 && s.meta.roles[0] === 'resurrect') continue;
        if (ally.alive && deficitRatio <= 0 && !ally.lethalDebuff) continue;
        if (!isSelf && !checkTargetVisibility(rawActor, ally, { isEnemy: false, requiresLOS: s.reach.requiresLOS, canSee }).ok) {
          continue;
        }
        const movePlan = isSelf || s.reach.rangeM === 0 || !isFinitePos(ally.pos)
          ? { needsMove: false, willReach: true, destination: null }
          : buildApproachPoint(rawActor.pos, ally.pos, s.reach, moveRemaining, hazards, depth >= 1, actorId, isWalkable, isAllowedMove);
        if (movePlan.needsMove && !movePlan.destination) continue;
        if (reactionOnly && movePlan.needsMove) continue;
        const d = isSelf || !isFinitePos(ally.pos) ? 0 : distXZ(rawActor.pos, ally.pos);
        const critical = !ally.alive || ally.hpRatio < 0.4;
        let lookahead = 0;
        if (depth >= 2 && critical && consumeLookahead()) lookahead = 2.0;
        const healerRoleBonus = roleId === 'healer'
          ? 1.4 + ((!ally.alive || ally.hpRatio < 0.6 || ally.lethalDebuff) ? 0.8 : 0)
          : 0;
        const score = 2.0 + deficitRatio * 3.2 + (!ally.alive ? 2.8 : 0) + (ally.role === 'TANK' && critical ? 1.0 : 0) + (ally.lethalDebuff ? 1.8 : 0) + healerRoleBonus;
        const cid = `rescue:${s.meta.skillId}:${ally.actorId}`;
        const execMeta = movePlan.needsMove && !movePlan.willReach
          ? { status: 'move', kind: 'move', destination: movePlan.destination, action: null, clip: 'walk', reason: 'approach_rescue', targetId: ally.actorId }
          : {
            status: 'action',
            kind: 'combat',
            destination: movePlan.destination,
            action: buildActionPayload(actorId, s, [ally.actorId], { priority: 85, frame, boundary, requiresMove: movePlan.needsMove }),
            clip: s.reach.clip,
            reason: !ally.alive ? 'resurrect_ally' : 'rescue_ally',
            targetId: ally.actorId,
          };
        addCandidate(cid, 'heal', keyOf(ally.actorId), score, {
          share: 1,
          urgency: deficitRatio * 2.0 + (!ally.alive ? 1.2 : 0),
          coordination: 1,
          allyCount: Math.min(3, livingAllies.length),
          distance: d,
          cost: s.meta.level > 0 ? Math.min(2, s.meta.level * 0.35) : 0,
          ...(lookahead > 0 ? { lookahead } : {}),
        }, execMeta);
      }
    }
  }

  // Self-heal (act_second_wind) when wounded.
  if (selfNorm.hpRatio < 0.5) {
    const sw = defensiveSkills.find(s => s.meta.actionId === 'act_second_wind');
    if (sw) {
      addCandidate(
        `self_heal:${sw.meta.skillId}`,
        'heal',
        selfKey,
        2.4 + (0.5 - selfNorm.hpRatio) * 3.5,
        { share: 0.5, urgency: (1 - selfNorm.hpRatio) * 1.8, restful: 0.5 },
        {
          status: 'action',
          kind: 'combat',
          destination: null,
          action: buildActionPayload(actorId, sw, [actorId], { priority: 75, frame, boundary }),
          clip: sw.reach.clip,
          reason: 'self_recovery',
          targetId: actorId,
        }
      );
    }
  }

  // Support candidates (mitigation / haste / restore_mana).
  if (supportSkills.length > 0 && (role === 'SUPPORT' || role === 'CC' || roleId === 'healer' || roleId === 'mage' || roleId === 'tank' || depth >= 1)) {
    for (let si = 0; si < supportSkills.length; si += 1) {
      const s = supportSkills[si];
      const targets = livingAllies.filter(a => (
        (s.meta.roles.includes('mitigation') && a.needsMitigation) ||
        (s.meta.roles.includes('haste') && a.needsHaste) ||
        (s.meta.roles.includes('restore_mana') && a.role === 'HEALER' && a.resourceRatio < 0.35)
      ));
      for (let ti = 0; ti < targets.length; ti += 1) {
        const ally = targets[ti];
        if (!checkTargetVisibility(rawActor, ally, { isEnemy: false, requiresLOS: s.reach.requiresLOS, canSee }).ok) continue;
        const d = isFinitePos(ally.pos) ? distXZ(rawActor.pos, ally.pos) : 0;
        if (s.reach.rangeM > 0 && d > s.reach.rangeM + RANGE_EPS) continue;
        const supportRoleBonus = roleId === 'healer' ? 0.9
          : (roleId === 'tank' && s.meta.roles.includes('mitigation') ? 0.5 : 0);
        addCandidate(
          `support:${s.meta.skillId}:${ally.actorId}`,
          'assist',
          keyOf(ally.actorId),
          2.6 + supportRoleBonus,
          { share: 1, coordination: 1.2, allyCount: Math.min(3, livingAllies.length), complexity: 1 },
          {
            status: 'action',
            kind: 'combat',
            destination: null,
            action: buildActionPayload(actorId, s, [ally.actorId], { priority: 78, frame, boundary }),
            clip: s.reach.clip,
            reason: 'support_ally',
            targetId: ally.actorId,
          }
        );
      }
    }
  }

  // 5c. Enemy-focused candidates (active interrupt, wait-for-interrupt, offensive).
  const rankedEnemies = [...visibleEnemies].sort((a, b) => {
    const ap = a.actorId === primaryEnemyId ? 0 : 1;
    const bp = b.actorId === primaryEnemyId ? 0 : 1;
    if (ap !== bp) return ap - bp;
    const ac = classifyCastWindow(a, simMs, interruptWindow).active ? 0 : 1;
    const bc = classifyCastWindow(b, simMs, interruptWindow).active ? 0 : 1;
    if (ac !== bc) return ac - bc;
    return distXZ(rawActor.pos, a.pos) - distXZ(rawActor.pos, b.pos) || compareCodePoint(a.actorId, b.actorId);
  });
  const enemyPool = (!tactics && primaryEnemyId)
    ? rankedEnemies.filter(e => e.actorId === primaryEnemyId || classifyCastWindow(e, simMs, interruptWindow).active)
    : rankedEnemies.slice(0, MAX_ENEMIES_SCORED);

  const stance = order?.stance ?? null;
  const defensiveHold = stance === 'DEFENSIVE' && visibleEnemies.every(e => !livingAllies.some(a => a.actorId === e.rawActor?.targetActorId) && e.rawActor?.targetActorId !== actorId);

  for (let ei = 0; ei < enemyPool.length; ei += 1) {
    const e = enemyPool[ei];
    const eKey = keyOf(e.actorId);
    const d = distXZ(rawActor.pos, e.pos);
    const castInfo = classifyCastWindow(e, simMs, interruptWindow);

    // Active interruptible cast (depth >= 1).
    if (castInfo.active && interruptSkills.length > 0) {
      for (let si = 0; si < interruptSkills.length; si += 1) {
        const s = interruptSkills[si];
        if (s.reach.rangeM > 0 && d > s.reach.rangeM + RANGE_EPS) continue;
        if (!checkTargetVisibility(rawActor, e, { isEnemy: true, requiresLOS: s.reach.requiresLOS, canSee }).ok) continue;
        let lookahead = 0;
        if (depth >= 2 && consumeLookahead()) lookahead = 1.6;
        addCandidate(
          `interrupt:${s.meta.skillId}:${e.actorId}`,
          'counter',
          eKey,
          4.2 + castInfo.severity * 1.1,
          {
            conflict: 1,
            urgency: 1.8,
            focus: 1.4,
            priorityTarget: 1.6,
            distance: d,
            complexity: 1,
            ...(lookahead > 0 ? { lookahead } : {}),
          },
          {
            status: 'action',
            kind: 'combat',
            destination: null,
            action: buildActionPayload(actorId, s, [e.actorId], { priority: 98, frame, boundary }),
            clip: s.reach.clip,
            reason: 'interrupt_cast',
            targetId: e.actorId,
          }
        );
      }
    }

    // Imminent interrupt window: depth >= 2 can deliberately hold/wait for it when tactics is enabled.
    if (tactics && castInfo.imminent && hasInterruptCap && depth >= 2 && consumeLookahead()) {
      addCandidate(
        `wait_interrupt:${e.actorId}`,
        'guard',
        eKey,
        3.6 + castInfo.severity * 0.8,
        {
          alert: 1,
          lookahead: 2.2,
          futureValue: 1.4,
          efficiency: 1.0,
          complexity: 2,
          minIntelligence: 12,
        },
        {
          status: 'idle',
          kind: 'idle',
          destination: null,
          action: null,
          clip: 'guard',
          reason: 'wait_interrupt_window',
          targetId: e.actorId,
        }
      );
    }

    if (defensiveHold || reactionOnly) continue;

    // Exposed intact target part (depth >= 1).
    const sortedExposed = [...e.exposedParts].sort(compareCodePoint);
    const exposedPart = depth >= 1
      ? (sortedExposed.find(p => e.parts.includes(p) && !e.brokenParts.includes(p)) ?? null)
      : null;

    const eUnit = toTargetUnitLike(e);
    const eRows = combatRows(eUnit, conditionState, worldFrame);
    let targetVulnerable = 0;
    let condAcDelta = 0;
    if (Array.isArray(eRows)) {
      for (let ri = 0; ri < eRows.length; ri += 1) {
        const eid = eRows[ri].effectId;
        if (eid === 'combat.burning' || eid === 'combat.cinder_scorched' || eid === 'combat.prone' ||
            eid === 'combat.paralyzed' || eid === 'combat.asleep' || eid === 'combat.frozen' ||
            eid === 'combat.stagger_break' || eid === 'combat.guided_advantage') {
          targetVulnerable += 1.0;
        }
        if (eid === 'combat.sundered_armor' || eid === 'combat.acid_armor_corroded' || eid === 'combat.frostbone_brittle') {
          condAcDelta -= 2;
        }
      }
    }
    const effAC = e.baseAC + condAcDelta;
    const isCaster = CASTER_CLASSES.has(e.classId);
    const isHealer = e.classId === 'cleric' || HEALER_ROLES.has(e.role);
    const counterRisk = (e.role === 'TANK' ? 0.6 : 0) + Math.max(0, (effAC - 15) * 0.15);

    const hasLegalRanged = offensiveSkills.some(o => !o.reach.isMelee);
    const hasLegalSpell = offensiveSkills.some(o => o.meta.isSpell);
    const flanked = hasAdjacentAlly(e);
    const threatensAlly = threatensNonTankAlly(e);

    for (let si = 0; si < offensiveSkills.length; si += 1) {
      const s = offensiveSkills[si];
      if (stance === 'CONSERVE' && s.meta.level > 0 && offensiveSkills.some(o => o.meta.level === 0)) continue;
      if (!checkTargetVisibility(rawActor, e, { isEnemy: true, requiresLOS: s.reach.requiresLOS, canSee }).ok) continue;
      const movePlan = s.reach.rangeM === 0
        ? { needsMove: false, willReach: true, destination: null }
        : buildApproachPoint(rawActor.pos, e.pos, s.reach, moveRemaining, hazards, depth >= 1, actorId, isWalkable, isAllowedMove);
      if (movePlan.needsMove && !movePlan.destination) continue;

      const dmg = s.meta.estimatedDamage ?? 5;
      const inRangeNow = !movePlan.needsMove;
      const partId = exposedPart && s.meta.partImpact > 0 ? exposedPart : null;
      const isPrimary = e.actorId === primaryEnemyId;
      const isFocus = isNonEmptyStr(order?.focusTargetId) && e.actorId === order.focusTargetId;
      const matchesProposal = validatedProposal &&
        (validatedProposal.proposal.action.skillId === s.meta.skillId ||
          validatedProposal.reach.actionId === s.meta.actionId) &&
        validatedProposal.targetId === e.actorId;
      const prefersRanged = RANGED_CLASSES.has(rawActor.primaryJob) || HEALER_ROLES.has(role) ||
        BACKLINE_ROLE_IDS.has(roleId);
      const ecoMove = s.isEco ? MOVE_BY_SKILL.get(s.meta.skillId) : null;
      let roleBonus = 0;
      let flankFeature = 0;
      let coordFeature = 0;
      if (roleId === 'warrior') {
        if (s.reach.isMelee) roleBonus += 0.9;
        if (ecoMove && (ecoMove.archetype === 'heavy_cleave' || ecoMove.archetype === 'charge' ||
            ecoMove.archetype === 'thrust' || ecoMove.archetype === 'sweep')) roleBonus += 0.3;
        if (movePlan.willReach) roleBonus += 0.2;
      } else if (roleId === 'tank') {
        if (s.meta.roles.includes('taunt')) roleBonus += 1.6;
        if (ecoMove?.weaponClass === 'shield') roleBonus += 0.8;
        if (s.reach.isMelee) roleBonus += 0.5;
        if (threatensAlly) roleBonus += 1.2;
      } else if (roleId === 'archer') {
        if (ecoMove && (ecoMove.weaponClass === 'bow' || ecoMove.archetype === 'projectile')) roleBonus += 1.2;
        else if (!s.reach.isMelee && !s.meta.isSpell) roleBonus += 0.7;
        else if (s.reach.isMelee && hasLegalRanged) roleBonus -= 0.8;
      } else if (roleId === 'assassin') {
        if ((ecoMove && (FAST_ASSASSIN_ARCHETYPES.has(ecoMove.archetype) || ecoMove.weaponClass === 'dagger')) ||
            s.meta.actionId === 'sneak_attack') roleBonus += 0.8;
        if (e.hpRatio < 0.5) roleBonus += 0.7;
        if (isCaster || isHealer) roleBonus += 0.6;
        if (flanked) {
          roleBonus += 0.5;
          flankFeature += 1.0;
        }
      } else if (roleId === 'mage') {
        if (s.meta.roles.includes('root') || s.meta.roles.includes('interrupt')) roleBonus += 1.1;
        if (s.meta.isSpell) roleBonus += 0.9;
        else if (ecoMove && (ecoMove.weaponClass === 'staff' || ecoMove.archetype === 'aoe_breath')) roleBonus += 0.6;
        else if (s.reach.isMelee && (hasLegalSpell || hasLegalRanged)) roleBonus -= 0.7;
      }
      if (isTactician && flanked) {
        roleBonus += 0.7;
        flankFeature += 1.0;
      }
      if (isCommander && commanderDirective?.kind === 'dispatch' && commanderDirective.targetId === e.actorId) {
        roleBonus += 0.4;
        coordFeature += 0.8;
      }

      let score = 2.0 +
        (isPrimary ? (tactics ? 0.8 : 2.2) : 0) +
        (isFocus ? 1.2 : 0) +
        (matchesProposal ? 0.4 : 0) +
        (inRangeNow ? 0.5 : (movePlan.willReach ? -0.2 : -1.4)) +
        Math.min(1.6, dmg / 10) +
        (partId ? 0.7 : 0) +
        (prefersRanged && !s.reach.isMelee && (depth >= 1 || BACKLINE_ROLE_IDS.has(roleId)) ? 0.6 : 0) +
        roleBonus;

      let lookahead = 0;
      let efficiency = 0;
      let slotCost = depth >= 1 && s.meta.level > 0 ? Math.min(2, s.meta.level * 0.45) : 0;
      if (depth >= 2 && movePlan.willReach && consumeLookahead()) {
        if (dmg >= e.hp) {
          lookahead += 1.6;
          efficiency += 0.8;
        }
        if (e.concentratingOn && dmg > 0) lookahead += 0.8;
        if (s.meta.level > 0 && (rawActor.resourceRatio ?? 1) < 0.35 && e.hp > dmg * 2) {
          efficiency -= 0.7;
          slotCost += 0.5;
        }
      }

      const cid = `${movePlan.willReach ? 'attack' : 'approach'}:${s.meta.skillId}:${e.actorId}`;
      const execMeta = movePlan.needsMove && !movePlan.willReach
        ? { status: 'move', kind: 'move', destination: movePlan.destination, action: null, clip: 'walk', reason: 'approach_target', targetId: e.actorId }
        : {
          status: 'action',
          kind: 'combat',
          destination: movePlan.destination,
          action: buildActionPayload(actorId, s, [e.actorId], { partId, priority: isPrimary ? 55 : 50, frame, boundary, requiresMove: movePlan.needsMove }),
          clip: s.reach.clip,
          reason: inRangeNow ? 'attack_target' : 'move_and_attack',
          targetId: e.actorId,
        };

      addCandidate(cid, movePlan.willReach ? 'attack' : 'confront', eKey, score, {
        conflict: 1,
        distance: d,
        power: Math.min(2, dmg / 10),
        lowHp: 1 - e.hpRatio,
        vulnerable: targetVulnerable,
        weakness: Math.max(0, (16 - effAC) * 0.08),
        caster: isCaster ? 1 : 0,
        healer: isHealer ? 1 : 0,
        priorityTarget: (e.concentratingOn ? 1.5 : 0) + (castInfo.active ? 1.2 : 0),
        counterRisk,
        cost: slotCost,
        focus: isFocus ? 1 : 0,
        risk: movePlan.destination && isInHazard(movePlan.destination, hazards) ? 1.8 : 0,
        ...(flankFeature > 0 ? { flank: flankFeature } : {}),
        ...(coordFeature > 0 ? { coordination: coordFeature } : {}),
        ...(lookahead !== 0 ? { lookahead } : {}),
        ...(efficiency !== 0 ? { efficiency } : {}),
      }, execMeta);
    }
  }

  // 5d. Retreat / regroup / backline kite / role stealth & reposition.
  const closestEnemy = visibleEnemies.length > 0
    ? visibleEnemies.reduce((best, cur) => (distXZ(rawActor.pos, cur.pos) < distXZ(rawActor.pos, best.pos) ? cur : best), visibleEnemies[0])
    : null;
  const closestEnemyDist = closestEnemy ? distXZ(rawActor.pos, closestEnemy.pos) : Infinity;

  if (tactics && !reactionOnly) {
    const morale01 = selfSubj.values.morale ?? 0.5;
    const fear01 = selfSubj.values.fear ?? 0;
    const outnumbered = visibleEnemies.length >= livingAllies.length + 2;
    const hpRetreatAt = isTactician || roleId === 'assassin' ? 0.5 : 0.42;
    const distressed = selfNorm.hpRatio < hpRetreatAt || morale01 < 0.3 || fear01 > 0.45 ||
      (isTactician && outnumbered && selfNorm.hpRatio < 0.65);
    if (!fearless && distressed) {
      const retreatPt = findRetreatDestination({
        actor: rawActor,
        visibleEnemies,
        safePoints,
        escape,
        home,
        hazards,
        moveRemaining,
        allowComputed: depth >= 1,
        isWalkable,
        isAllowedMove,
      });
      if (retreatPt) {
        addCandidate(
          'retreat_safe',
          'retreat',
          visibleEnemies[0] ? keyOf(visibleEnemies[0].actorId) : selfKey,
          2.2 + (hpRetreatAt - Math.min(hpRetreatAt, selfNorm.hpRatio)) * 5.0 +
            (morale01 < 0.3 ? 1.6 : 0) + (isTactician ? 0.9 : 0),
          { yield: 1, restful: 0.6, risk: 0, ...(isTactician ? { cover: 0.8 } : {}) },
          {
            status: 'move',
            kind: 'move',
            destination: retreatPt,
            action: null,
            clip: selfNorm.hpRatio < 0.25 ? 'walk' : 'run',
            reason: 'retreat_wounded',
            targetId: null,
          }
        );
      }
    }
    const wantRegroup = (!fearless && depth >= 1 && morale01 < 0.35) ||
      (isCommander && commanderDirective?.kind === 'recall') ||
      (!fearless && isTactician && outnumbered && livingAllies.length > 0 && selfNorm.hpRatio < 0.65);
    if (wantRegroup && isFinitePos(regroup) &&
        !isInHazard(regroup, hazards) && distXZ(rawActor.pos, regroup) > 0.5 &&
        isPointWalkable(regroup, actorId, isWalkable, isAllowedMove, rawActor.pos)) {
      addCandidate(
        'regroup_allies',
        'retreat',
        selfKey,
        2.0 + (isTactician ? 0.8 : 0) + (isCommander && commanderDirective?.kind === 'recall' ? 0.8 : 0),
        { yield: 1, coordination: 1.2, allyCount: Math.min(3, livingAllies.length), complexity: 1 },
        { status: 'move', kind: 'move', destination: regroup, action: null, clip: 'run', reason: 'regroup', targetId: null }
      );
    }
    if (roleId === 'assassin' && closestEnemy) {
      const hideSkill = defensiveSkills.find(s => s.meta.actionId === 'act_hide');
      if (hideSkill && rawActor.hidden !== true && rawActor.isStealth !== true && closestEnemyDist > MELEE_RANGE_CUTOFF) {
        addCandidate(
          `hide_approach:${hideSkill.meta.skillId}`,
          'evade',
          selfKey,
          3.4,
          { cover: 1.5, flank: 1.2, complexity: 1 },
          {
            status: 'action',
            kind: 'combat',
            destination: null,
            action: buildActionPayload(actorId, hideSkill, [actorId], { priority: 60, frame, boundary }),
            clip: hideSkill.reach.clip,
            reason: 'stealth_approach',
            targetId: actorId,
          }
        );
      }
      const disSkill = defensiveSkills.find(s => s.meta.actionId === 'act_disengage');
      if (disSkill && selfNorm.hpRatio < 0.5 && closestEnemyDist <= MELEE_RANGE_CUTOFF) {
        addCandidate(
          `disengage:${disSkill.meta.skillId}`,
          'evade',
          selfKey,
          3.8,
          { yield: 0.9, cover: 1.0, urgency: 1.0, complexity: 1 },
          {
            status: 'action',
            kind: 'combat',
            destination: null,
            action: buildActionPayload(actorId, disSkill, [actorId], { priority: 70, frame, boundary }),
            clip: disSkill.reach.clip,
            reason: 'assassin_disengage',
            targetId: actorId,
          }
        );
      }
    }
  }

  if (!reactionOnly && closestEnemy) {
    const isBackline = HEALER_ROLES.has(role) || RANGED_CLASSES.has(rawActor.primaryJob) || BACKLINE_ROLE_IDS.has(roleId);
    const hasRanged = offensiveSkills.some(s => !s.reach.isMelee) || rescueSkills.some(s => !s.reach.isMelee);
    const bowMinM = roleId === 'archer'
      ? Math.max(BOW_MIN_RANGE_FALLBACK, ...offensiveSkills.filter(s => !s.reach.isMelee).map(s => s.reach.minM ?? 0))
      : 0;
    const kiteTriggerM = roleId === 'archer' ? Math.max(KITE_TRIGGER_M, bowMinM + RANGE_EPS) : KITE_TRIGGER_M;
    const archerDeadzone = roleId === 'archer' && hasRanged && closestEnemyDist <= kiteTriggerM;
    const archerBlockedClose = roleId === 'archer' && bowDrawBlocked && !hasLegalWeaponMelee && closestEnemyDist <= kiteTriggerM;
    const legacyKite = tactics && depth >= 1 && isBackline && hasRanged && closestEnemyDist <= KITE_TRIGGER_M;
    if (legacyKite || archerDeadzone || archerBlockedClose) {
      const kitePt = findRetreatDestination({
        actor: rawActor,
        visibleEnemies: [closestEnemy],
        safePoints: null,
        escape: null,
        home: null,
        hazards,
        moveRemaining,
        allowComputed: true,
        isWalkable,
        isAllowedMove,
      });
      if (kitePt && distXZ(kitePt, closestEnemy.pos) > closestEnemyDist + 0.5) {
        const insideBowMin = roleId === 'archer' && closestEnemyDist < bowMinM;
        addCandidate(
          'kite_back',
          'evade',
          keyOf(closestEnemy.actorId),
          4.6 + (insideBowMin ? 1.8 : 0) + (isTactician ? 0.5 : 0),
          { yield: 0.8, cover: 1.6 + (isTactician ? 0.6 : 0), urgency: insideBowMin ? 1.4 : 0.9, risk: 0, complexity: roleId === 'archer' ? 0 : 1 },
          {
            status: 'move',
            kind: 'move',
            destination: kitePt,
            action: null,
            clip: 'backstep',
            reason: archerBlockedClose ? 'reposition_bow_blocked' : 'kite_range',
            targetId: closestEnemy.actorId,
          }
        );
      }
    }
  }

  // 5e. Permitted parley (depth >= 2, species capability, intact throat, not silenced, known facts).
  const canParley = Boolean(
    tactics &&
    depth >= 2 &&
    parleyContext &&
    typeof parleyContext === 'object' &&
    parleyContext.enabled !== false &&
    parleyContext.hasKnownFact !== false &&
    visibleEnemies.length > 0 &&
    (species?.canParley === true || unit?.canParley === true || selfSubj.tags.includes('can_parley')) &&
    !condIds.has('silence') &&
    rawActor.silenced !== true &&
    !(Array.isArray(rawActor.brokenParts) && rawActor.brokenParts.includes('throat'))
  );
  if (canParley && consumeLookahead()) {
    const leader = {
      actorId,
      alive: true,
      hpRatio: selfNorm.hpRatio,
      int: intelligence,
      canParley: true,
      silenced: false,
      brokenParts: Array.isArray(rawActor.brokenParts) ? rawActor.brokenParts : [],
      cunning: readSafe(unit, 'cunning') ?? readSafe(rawActor, 'cunning') ?? 0,
      tier: readSafe(unit, 'tier') ?? readSafe(rawActor, 'tier'),
      deceptionDC: readSafe(unit, 'deceptionDC'),
      resolveDC: readSafe(unit, 'resolveDC'),
    };
    const offer = openParley(leader, { ...parleyContext, frame: { ...(frame ?? {}), simMs } });
    if (offer?.dialogue) {
      addCandidate(
        'parley_offer',
        'parley',
        keyOf(visibleEnemies[0].actorId),
        2.8,
        { share: 1, diplomacy: 2.0, parley: 2.0, complexity: 2, minIntelligence: 12 },
        {
          status: 'talk',
          kind: 'talk',
          destination: null,
          action: null,
          clip: 'idle',
          dialogue: offer.dialogue,
          reason: 'parley_offer',
          targetId: visibleEnemies[0].actorId,
        }
      );
    }
  }

  // 6. Handle empty candidate set explicitly (distinguish no_target, rejected proposal, no_authorized_skills, idle).
  if (candidates.length === 0) {
    if (proposalInvalidReason) {
      return makeOutcome({
        ...baseMeta,
        ok: false,
        status: visibleEnemies.length === 0 ? 'no_target' : 'rejected',
        kind: 'idle',
        reason: proposalInvalidReason,
        lookaheadUsed,
      });
    }
    if (legalSkills.length === 0 || (roleId === 'archer' && bowDrawBlocked && offensiveSkills.length === 0)) {
      return makeOutcome({
        ...baseMeta,
        ok: true,
        status: 'idle',
        kind: 'idle',
        reason: roleId === 'archer' && bowDrawBlocked ? 'bow_draw_blocked' : 'no_authorized_skills',
        lookaheadUsed,
      });
    }
    if (defensiveHold) {
      return makeOutcome({
        ...baseMeta,
        ok: true,
        status: 'idle',
        kind: 'idle',
        reason: 'defensive_hold',
        lookaheadUsed,
      });
    }
    if (visibleEnemies.length === 0) {
      return makeOutcome({
        ...baseMeta,
        ok: true,
        status: 'no_target',
        kind: 'idle',
        reason: livingEnemies.length > 0 ? 'no_visible_targets' : 'no_valid_targets',
        lookaheadUsed,
      });
    }
    return makeOutcome({
      ...baseMeta,
      ok: true,
      status: 'idle',
      kind: 'idle',
      reason: 'no_viable_candidate',
      lookaheadUsed,
    });
  }

  // 7. Score candidates deterministically with DecisionPolicy.chooseIntent (observer-isolated).
  candidates.sort((a, b) => compareCodePoint(a.id, b.id));
  const intentInput = {
    self: selfSubj,
    known,
    candidates,
    frame: decisionFrame,
    roll,
  };
  const chosen = chooseIntentPort
    ? invokeObservedChooseIntent(chooseIntentPort, intentInput)
    : chooseIntent(intentInput);
  if (!chosen) {
    return makeOutcome({
      ...baseMeta,
      ok: true,
      status: 'idle',
      kind: 'idle',
      reason: 'no_viable_candidate',
      candidateCount: candidates.length,
      lookaheadUsed,
    });
  }
  if (chosen.ok === false) {
    return makeOutcome({
      ...baseMeta,
      ok: false,
      status: 'rejected',
      kind: 'idle',
      reason: chosen.reason,
      candidateCount: candidates.length,
      lookaheadUsed,
    });
  }

  const exec = metaById.get(chosen.id);
  if (!exec) {
    return makeOutcome({
      ...baseMeta,
      ok: false,
      status: 'rejected',
      kind: 'idle',
      reason: 'missing_candidate_meta',
      candidateCount: candidates.length,
      lookaheadUsed,
    });
  }

  return makeOutcome({
    ...baseMeta,
    ok: true,
    status: exec.status,
    kind: exec.kind,
    reason: exec.reason,
    destination: exec.destination,
    action: exec.action,
    clip: exec.clip,
    dialogue: exec.dialogue ?? null,
    targetId: exec.targetId,
    candidateCount: candidates.length,
    lookaheadUsed,
    reasons: chosen.reasons ?? [],
    chosenId: chosen.id,
  });
}
