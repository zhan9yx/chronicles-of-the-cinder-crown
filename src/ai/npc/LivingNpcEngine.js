import { createNpc, promoteNpc, residentRestrictions } from './LivingNpcActor.js';
import { decideNpc } from './NpcUtilityPlanner.js';
import { composeDialogue, makeFlavorRequest } from './NpcKnowledge.js';
import {
  deriveFactMemoryUpdates,
  normalizeKnownList,
  pruneKnownFacts,
  recordKnownFact,
  resolveFrameGameSec,
  toEntityKey,
} from '../DecisionPolicy.js';

const DANGEROUS_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const NPC_FACT_EVENTS = new Set([
  'ration.contested', 'ration.claimed', 'ration.shared', 'item.rejected', 'item.taken', 'item.shared', 'meal.consumed',
]);
const HEARSAY_ROLES = new Set(['hearsay', 'rumor', 'secondhand']);
const DIRECT_ADVERSE_ROLES = new Set(['victim', 'loser', 'witness']);
const BLOCKED_RELAY_EDGE_KINDS = new Set(['water_dispute', 'rival', 'hostile', 'enemy', 'feud']);
const INTERRUPT_KINDS = new Set(['report', 'threat', 'flee', 'investigate', 'alert', 'shelter']);
const URGENT_INTERRUPT_KINDS = new Set(['threat', 'flee', 'report', 'shelter']);
const SOUND_KINDS = new Set(['sound', 'noise', 'disturbance']);
const RELAY_KINDS = new Set(['relayed', 'relay']);
const UNAVAILABLE_RESIDENT_STATUSES = new Set(['missing', 'deceased', 'traveling', 'imprisoned', 'incapacitated']);
const INTERRUPT_KEYS = [
  'kind', 'eventId', 'reportId', 'targetId', 'anchorId', 'location',
  'domainId', 'floorId', 'startedAt', 'expiresAt', 'resumeStance',
];
const REQUEST_KEYS = new Set(['commandId', 'actorId', 'npcId', 'verb', 'expectedRevision', 'optionId']);
const DATA_ALLOWED_KEYS = new Set(['commands', 'events', 'residents', 'frame', 'budgetCursor']);

const DEFAULT_INTERRUPT_TTL_SEC = 1800;
const DEFAULT_HEARSAY_TTL_SEC = 1200;
const DEFAULT_SOUND_TTL_SEC = 180;
const DEFAULT_RELAY_DISTANCE_M = 6;
const DEFAULT_MAX_DEPTH = 5;
const DEFAULT_MAX_NODES = 48;
const DEFAULT_MAX_PATH_NODES = 180;
const MAX_LIST_LEN = 512;

const hasOwn = (obj, key) => Object.prototype.hasOwnProperty.call(obj, key);
const id = value => typeof value === 'string' && value.length > 0 && value.trim().length > 0;
const trimmedId = value => typeof value === 'string' && value.length > 0 && value.trim() === value;
const natural = value => Number.isSafeInteger(value) && value >= 0;
const safeInt = value => typeof value === 'number' && Number.isSafeInteger(value);
const finite = value => typeof value === 'number' && Number.isFinite(value);
const nonNegFinite = value => finite(value) && value >= 0;
const cleanZero = value => (value === 0 ? 0 : value);

const roles = ['TANK', 'HEALER', 'DPS', 'SUPPORT', 'CC'];
const verbs = ['fight', 'trade', 'talk', 'recruit'];
const branches = ['action', 'trade', 'dialogue', 'join'];
const stances = ['NEUTRAL', 'HOSTILE', 'WARY', 'FLEE', 'SURRENDERED', 'ALLY', 'FRIENDLY'];
const fail = (code, reasonZh) => ({ ok: false, code, reasonZh });
const failConsume = (code, reasonZh) => Object.freeze({ ok: false, applied: false, code, reasonZh });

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

const ordered = map => [...map.keys()].sort(compareCodePoint).map(key => [key, map.get(key)]);
const sameKeys = (obj, keys) => Object.keys(obj).length === keys.length && keys.every(key => hasOwn(obj, key));
const sortedIds = list => Array.isArray(list) && list.every((v, i) => id(v) && (!i || compareCodePoint(list[i - 1], v) <= 0));

function readPlain(value) {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) return null;
  const proto = Object.getPrototypeOf(value);
  if (proto !== Object.prototype && proto !== null) return null;
  const keys = Reflect.ownKeys(value);
  const out = {};
  for (let i = 0; i < keys.length; i += 1) {
    const k = keys[i];
    if (typeof k !== 'string' || DANGEROUS_KEYS.has(k)) return null;
    const desc = Object.getOwnPropertyDescriptor(value, k);
    if (!desc || !desc.enumerable || !hasOwn(desc, 'value')) return null;
    out[k] = desc.value;
  }
  return out;
}

function isDenseArray(value, maxLen = MAX_LIST_LEN) {
  if (!Array.isArray(value) || Object.getPrototypeOf(value) !== Array.prototype) return false;
  if (value.length > maxLen) return false;
  if (Reflect.ownKeys(value).length !== value.length + 1) return false;
  for (let i = 0; i < value.length; i += 1) {
    const desc = Object.getOwnPropertyDescriptor(value, i);
    if (!desc || !desc.enumerable || !hasOwn(desc, 'value')) return false;
  }
  return true;
}

function readPosition(raw) {
  const p = readPlain(raw);
  if (!p || !finite(p.x) || !finite(p.y) || !finite(p.z)) return null;
  return { x: cleanZero(p.x), y: cleanZero(p.y), z: cleanZero(p.z) };
}

function distance(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
}

function uniqueSortedIds(list) {
  if (!isDenseArray(list, MAX_LIST_LEN)) return [];
  const set = new Set();
  for (let i = 0; i < list.length; i += 1) {
    if (id(list[i])) set.add(list[i]);
  }
  return [...set].sort(compareCodePoint);
}

function parseCanonicalKeyWorld(raw) {
  if (typeof raw !== 'string' || raw.length < 7 || raw[0] !== '[' || raw[raw.length - 1] !== ']') return null;
  try {
    const parts = JSON.parse(raw);
    if (!Array.isArray(parts) || parts.length !== 3 || !parts.every(trimmedId)) return null;
    if (JSON.stringify(parts) !== raw) return null;
    return parts[0];
  } catch {
    return null;
  }
}

function canonical(value, depth = 0) {
  if (depth > 32) throw new TypeError('Expected JSON data');
  if (Array.isArray(value)) {
    if (Object.getPrototypeOf(value) !== Array.prototype || Reflect.ownKeys(value).length !== value.length + 1) {
      throw new TypeError('Expected JSON data');
    }
    const out = new Array(value.length);
    for (let i = 0; i < value.length; i += 1) {
      const desc = Object.getOwnPropertyDescriptor(value, i);
      if (!desc || !desc.enumerable || !hasOwn(desc, 'value')) throw new TypeError('Expected JSON data');
      out[i] = canonical(desc.value, depth + 1);
    }
    return out;
  }
  if (value && typeof value === 'object') {
    const proto = Object.getPrototypeOf(value);
    if (proto !== Object.prototype && proto !== null) throw new TypeError('Expected JSON data');
    const keys = Reflect.ownKeys(value);
    const strKeys = [];
    for (let i = 0; i < keys.length; i += 1) {
      const k = keys[i];
      if (typeof k !== 'string' || DANGEROUS_KEYS.has(k)) throw new TypeError('Expected JSON data');
      const desc = Object.getOwnPropertyDescriptor(value, k);
      if (!desc || !desc.enumerable || !hasOwn(desc, 'value')) throw new TypeError('Expected JSON data');
      strKeys.push(k);
    }
    strKeys.sort(compareCodePoint);
    return Object.fromEntries(strKeys.map(k => [k, canonical(value[k], depth + 1)]));
  }
  if (value === null || typeof value === 'string' || typeof value === 'boolean') return value;
  if (typeof value === 'number' && Number.isFinite(value)) return cleanZero(value);
  throw new TypeError('Expected JSON data');
}

function check(condition) {
  if (!condition) throw new TypeError('Invalid living NPC snapshot');
}

// Keep only the clock projection. Host frame extensions may contain session-only data.
function clockFrame(frame) {
  const { tick, simMs, dtMs, gameSeconds, revision, weather, date, interval } = frame;
  const pick = (obj, keys) => Object.fromEntries(keys.map(key => [key, obj[key]]));
  return {
    tick, simMs, dtMs, gameSeconds, revision, weather,
    date: pick(date, ['day', 'dayOfSeason', 'season', 'year', 'hour', 'minute', 'second', 'secondOfDay', 'phase']),
    interval: interval === null ? null : pick(interval, ['fromSec', 'toSec', 'elapsedSec', 'reason', 'sequence']),
  };
}

function validFrame(f) {
  if (!f || typeof f !== 'object' || !f.date || typeof f.date !== 'object') return false;
  const { date, interval } = f;
  return [f.tick, f.simMs, f.dtMs, f.revision, date.day, date.dayOfSeason, date.year, date.hour,
    date.minute, date.second, date.secondOfDay].every(natural) && date.hour < 24 && date.minute < 60
    && date.second < 60 && date.secondOfDay < 86400 && Number.isFinite(f.gameSeconds)
    && id(f.weather) && id(date.season) && id(date.phase)
    && (interval === null || (interval && typeof interval === 'object' && natural(interval.sequence) && id(interval.reason)
      && [interval.fromSec, interval.toSec, interval.elapsedSec].every(Number.isFinite)))
    && JSON.stringify(canonical(f)) === JSON.stringify(canonical(clockFrame(f)));
}

function parseRequest(raw) {
  const r = readPlain(raw);
  if (!r) return null;
  if (!Object.keys(r).every(k => REQUEST_KEYS.has(k))) return null;
  if (![r.commandId, r.actorId, r.npcId].every(id) || r.actorId === r.npcId
      || !verbs.includes(r.verb) || !natural(r.expectedRevision)
      || (r.optionId !== undefined && !id(r.optionId))) {
    return null;
  }
  return r;
}

function validReceipt({ request: rawReq, value: v }) {
  const r = parseRequest(rawReq);
  if (!r || !v || typeof v !== 'object') return false;
  const branch = branches[verbs.indexOf(r.verb)];
  if (!sameKeys(v, ['kind', ...branches]) || v.kind !== r.verb
      || branches.some(k => k !== branch && v[k] !== null)) return false;
  const part = v[branch];
  if (!part || typeof part !== 'object') return false;
  switch (branch) {
    case 'dialogue':
      return sameKeys(part, ['actorId', 'lineZh', 'optionIds', 'tellZh', 'expiresAtMs'])
        && id(part.actorId) && id(part.lineZh) && sortedIds(part.optionIds)
        && part.tellZh === null && part.expiresAtMs === null;
    case 'trade':
      return sameKeys(part, ['inventoryId', 'itemIds', 'revision'])
        && id(part.inventoryId) && sortedIds(part.itemIds) && natural(part.revision);
    case 'join':
      return sameKeys(part, ['commandId', 'actorId', 'controller', 'peerId', 'companionId', 'role', 'squadIndex', 'expectedRevision'])
        && part.commandId === r.commandId && part.actorId === r.npcId && part.controller === 'npc_ai'
        && part.peerId === null && id(part.companionId) && roles.includes(part.role)
        && natural(part.squadIndex) && part.squadIndex <= 3 && part.expectedRevision === r.expectedRevision;
    case 'action':
      return sameKeys(part, ['commandId', 'actorId', 'skillId', 'targetIds', 'targetPoint', 'simMs', 'priority', 'expectedRevision'])
        && part.commandId === r.commandId && part.actorId === r.actorId && id(part.skillId)
        && sortedIds(part.targetIds) && part.targetIds.length === 1 && part.targetIds[0] === r.npcId
        && part.targetPoint === null && natural(part.simMs) && part.priority === 100 && part.expectedRevision === r.expectedRevision;
  }
}

function makeInterrupt({
  kind,
  eventId = null,
  reportId = null,
  targetId = null,
  anchorId = null,
  location = null,
  domainId = null,
  floorId = null,
  startedAt = 0,
  expiresAt,
  resumeStance = 'NEUTRAL',
}) {
  const pos = location ? readPosition(location) : null;
  const start = nonNegFinite(startedAt) ? cleanZero(startedAt) : 0;
  const end = nonNegFinite(expiresAt) ? cleanZero(expiresAt) : start;
  return {
    kind,
    eventId: id(eventId) ? eventId : null,
    reportId: id(reportId) ? reportId : null,
    targetId: id(targetId) ? targetId : null,
    anchorId: id(anchorId) ? anchorId : null,
    location: pos,
    domainId: safeInt(domainId) ? domainId : null,
    floorId: safeInt(floorId) ? floorId : null,
    startedAt: start,
    expiresAt: end,
    resumeStance: stances.includes(resumeStance) ? resumeStance : 'NEUTRAL',
  };
}

function validInterrupt(raw) {
  if (!raw || typeof raw !== 'object' || !sameKeys(raw, INTERRUPT_KEYS)) return false;
  if (!INTERRUPT_KINDS.has(raw.kind)) return false;
  if ((raw.eventId !== null && !id(raw.eventId))
      || (raw.reportId !== null && !id(raw.reportId))
      || (raw.targetId !== null && !id(raw.targetId))
      || (raw.anchorId !== null && !id(raw.anchorId))) return false;
  if (raw.location !== null) {
    if (!raw.location || typeof raw.location !== 'object' || !sameKeys(raw.location, ['x', 'y', 'z'])
        || ![raw.location.x, raw.location.y, raw.location.z].every(finite)) return false;
  }
  if ((raw.domainId !== null && !safeInt(raw.domainId))
      || (raw.floorId !== null && !safeInt(raw.floorId))) return false;
  if (!nonNegFinite(raw.startedAt) || !nonNegFinite(raw.expiresAt) || raw.expiresAt < raw.startedAt) return false;
  if (!stances.includes(raw.resumeStance)) return false;
  if (raw.kind === 'investigate' && raw.targetId !== null) return false;
  return true;
}

function normalizeStepBudget(raw) {
  if (raw === undefined || raw === null) return null;
  const b = readPlain(raw);
  if (!b) throw new TypeError('Invalid stepBudget');
  const maxPathsPerStep = b.maxPathsPerStep === undefined ? Infinity
    : (natural(b.maxPathsPerStep) ? b.maxPathsPerStep : -1);
  if (maxPathsPerStep < 0) throw new TypeError('Invalid stepBudget');
  const maxPathNodes = b.maxPathNodes === undefined ? DEFAULT_MAX_PATH_NODES
    : (natural(b.maxPathNodes) && b.maxPathNodes >= 1 ? Math.min(DEFAULT_MAX_PATH_NODES, b.maxPathNodes) : DEFAULT_MAX_PATH_NODES);
  const maxDepth = b.maxDepth === undefined ? DEFAULT_MAX_DEPTH
    : (natural(b.maxDepth) ? Math.min(16, b.maxDepth) : DEFAULT_MAX_DEPTH);
  const maxNodes = b.maxNodes === undefined ? DEFAULT_MAX_NODES
    : (natural(b.maxNodes) ? Math.min(256, b.maxNodes) : DEFAULT_MAX_NODES);
  return Object.freeze({ maxPathsPerStep, maxPathNodes, maxDepth, maxNodes });
}

function resolveTtl(p, fallback) {
  const candidate = p.memoryTtlSec !== undefined ? p.memoryTtlSec
    : (p.ttlSec !== undefined ? p.ttlSec : p.interruptTtlSec);
  if (candidate !== undefined) {
    return finite(candidate) && candidate > 0 ? { ok: true, ttlSec: candidate } : { ok: false, ttlSec: fallback };
  }
  return { ok: true, ttlSec: fallback };
}

function baseActor(resident) {
  return createNpc({ resident, authored: resident.authored, stats: resident.stats, inventoryId: resident.inventoryId });
}

function initial(resident) {
  return { npc: baseActor(resident), gifts: 0, joinedBy: null, status: 'active', successorId: null, threatId: null };
}

function isResidentUnavailable(resident) {
  return Boolean(resident && typeof resident.status === 'string' && UNAVAILABLE_RESIDENT_STATUSES.has(resident.status));
}

function interruptPriority(kind) {
  switch (kind) {
    case 'threat':
    case 'flee': return 4;
    case 'report': return 3;
    case 'shelter': return 2;
    case 'investigate': return 1;
    case 'alert': return 0;
    default: return -1;
  }
}

function safeResumeStance(state) {
  if (state.interrupt && stances.includes(state.interrupt.resumeStance)) return state.interrupt.resumeStance;
  return state.npc.stance === 'HOSTILE' || state.npc.stance === 'FLEE' ? 'NEUTRAL' : state.npc.stance;
}

function readOwnValue(obj, key) {
  if (!obj || (typeof obj !== 'object' && typeof obj !== 'function')) return { found: false, value: undefined };
  const desc = Object.getOwnPropertyDescriptor(obj, key);
  if (!desc || !hasOwn(desc, 'value')) return { found: false, value: undefined };
  return { found: true, value: desc.value };
}

function readResidentsFlag(source) {
  const direct = readOwnValue(source, 'residentsEnabled');
  if (direct.found && typeof direct.value === 'boolean') return direct.value;
  const seed = readOwnValue(source, 'seed');
  if (seed.found && seed.value && typeof seed.value === 'object') {
    const res = readOwnValue(seed.value, 'residents');
    if (res.found && typeof res.value === 'boolean') return res.value;
  }
  return undefined;
}

function isDefaultDecideNpc(decide, planner) {
  if (typeof decide !== 'function') return false;
  if (decide === decideNpc) return true;
  if (readOwnValue(decide, 'isDefaultDecideNpc').value === true) return true;
  if (readOwnValue(planner, 'useDefaultPolicyExtras').value === true) return true;
  let cur = decide;
  for (let depth = 0; depth < 8; depth += 1) {
    const next = readOwnValue(cur, 'wrappedTarget').value;
    if (typeof next !== 'function' || next === cur) break;
    if (next === decideNpc || readOwnValue(next, 'isDefaultDecideNpc').value === true) return true;
    cur = next;
  }
  return false;
}

function freezeInterrupt(intr) {
  if (!intr) return null;
  return Object.freeze({
    ...intr,
    location: intr.location ? Object.freeze({ ...intr.location }) : null,
  });
}

// Host projections may decorate registry residents with authored/stats and supply
// dialogue.contextFor(actorId, frame, playerId) and planner.contextFor(actorId, frame).
// All ports are borrowed. Only committed event projections change resident state.
export class LivingNpcEngine {
  #ports;
  #explicitWorldId;
  #frameWorldId = null;
  #stepBudget;
  #budgetCursor = 0;
  #lastStepStats = null;
  #records = new Map();
  #events = new Set();
  #commands = new Map();
  #flavor = new Map();
  #frame = null;
  #disposed = false;

  constructor({ registry, schedules, affinity, dialogue, readInventory, planner, llm, roll, worldId, witness, stepBudget, chooseIntent, residentsEnabled, seed }) {
    if (Array.isArray(registry)) registry = new Map(registry.map(r => [r.actorId, r]));
    this.#explicitWorldId = id(worldId) ? worldId : null;
    this.#stepBudget = normalizeStepBudget(stepBudget);
    const resolvedResidents = typeof residentsEnabled === 'boolean'
      ? residentsEnabled
      : readResidentsFlag({ seed }) === true;
    this.#ports = {
      registry,
      schedules,
      affinity,
      dialogue,
      readInventory,
      planner,
      llm,
      roll,
      chooseIntent: typeof chooseIntent === 'function' ? chooseIntent : null,
      residentsEnabled: resolvedResidents,
      witness: witness ?? null,
      worldId: this.#explicitWorldId ?? 'local',
    };
  }

  #resident(actorId) {
    if (!id(actorId)) return null;
    const { registry } = this.#ports;
    return registry.getActor?.(actorId) ?? registry.get?.(actorId) ?? null;
  }

  #actorIds() {
    const { registry } = this.#ports;
    if (registry instanceof Map) return [...registry.keys()].sort(compareCodePoint);
    if (registry.listActorIds) return [...new Set(registry.listActorIds())].sort(compareCodePoint);
    return registry.listPopulatedSettlementIds().flatMap(key =>
      registry.getSettlementGraph(key).residents.map(r => r.actorId)).sort(compareCodePoint);
  }

  #findSocialEdge(fromActorId, toActorId) {
    const { registry } = this.#ports;
    let rawEdges = null;
    if (typeof registry.getSocialEdgesForActor === 'function') {
      rawEdges = registry.getSocialEdgesForActor(fromActorId);
    } else {
      const fromRes = this.#resident(fromActorId);
      if (fromRes?.settlementId && typeof registry.getSettlementGraph === 'function') {
        rawEdges = registry.getSettlementGraph(fromRes.settlementId)?.relations ?? null;
      }
    }
    if (!Array.isArray(rawEdges) || rawEdges.length === 0) return null;
    const matches = [];
    for (let i = 0; i < rawEdges.length; i += 1) {
      const edge = rawEdges[i];
      if (!edge || typeof edge !== 'object') continue;
      if (edge.active === false || edge.hostile === true) continue;
      if (typeof edge.kind === 'string' && BLOCKED_RELAY_EDGE_KINDS.has(edge.kind)) continue;
      const connects = (edge.fromActorId === fromActorId && edge.toActorId === toActorId)
        || (edge.toActorId === fromActorId && edge.fromActorId === toActorId);
      if (connects) matches.push(edge);
    }
    if (matches.length === 0) return null;
    matches.sort((a, b) => compareCodePoint(String(a.edgeId ?? ''), String(b.edgeId ?? '')));
    return matches[0];
  }

  get(actorId) {
    const changed = this.#records.get(actorId);
    if (changed) return { ...changed.npc };
    const resident = this.#resident(actorId);
    return resident ? baseActor(resident) : null;
  }

  getInterrupt(actorId) {
    const record = this.#records.get(actorId);
    return record?.interrupt ? freezeInterrupt(record.interrupt) : null;
  }

  getStepStats() {
    return this.#lastStepStats;
  }

  #slot(resident) {
    const { schedules } = this.#ports;
    return schedules?.getResidentSchedule?.(resident.actorId)
      ?? schedules?.scheduleAt?.(resident.scheduleId ?? resident.actorId, this.#frame)
      ?? resident.currentSchedule ?? null;
  }

  #latestTruceAt(record, otherKey, gameSec) {
    if (!record?.known?.length || !otherKey) return -1;
    let latest = -1;
    for (let i = 0; i < record.known.length; i += 1) {
      const k = record.known[i];
      if (k.key !== otherKey || k.observedAt > gameSec) continue;
      if (k.expiresAt !== null && gameSec >= k.expiresAt) continue;
      if (k.kind === 'truce' || k.outcome === 'reconciled') {
        if (k.observedAt > latest) latest = k.observedAt;
      }
    }
    return latest;
  }

  #isReportReconciled(record, reportId, worldId, gameSec) {
    if (!record?.known?.length) return false;
    const witness = this.#ports.witness;
    const info = witness?.getCase?.(reportId, gameSec);
    if (!info || !id(info.sourceId)) return false;
    const sourceKey = toEntityKey(worldId, 'actor', info.sourceId);
    const truceAt = this.#latestTruceAt(record, sourceKey, gameSec);
    return truceAt >= 0 && truceAt >= (info.observedAt ?? 0);
  }

  #hasAnyRecentTruce(record, gameSec) {
    if (!record?.known?.length) return false;
    let latestTruce = -1;
    let latestDirectAdverse = -1;
    for (let i = 0; i < record.known.length; i += 1) {
      const k = record.known[i];
      if (k.observedAt > gameSec) continue;
      if (k.expiresAt !== null && gameSec >= k.expiresAt) continue;
      if (k.kind === 'truce' || k.outcome === 'reconciled') {
        if (k.observedAt > latestTruce) latestTruce = k.observedAt;
      } else if (DIRECT_ADVERSE_ROLES.has(k.role) && k.outcome !== 'shared' && k.relation !== 'ally') {
        if (k.observedAt > latestDirectAdverse) latestDirectAdverse = k.observedAt;
      }
    }
    return latestTruce >= 0 && latestTruce >= latestDirectAdverse;
  }

  #expireInterrupt(record, gameSec) {
    if (!record?.interrupt) return null;
    const intr = record.interrupt;
    if (gameSec >= intr.expiresAt) {
      const resume = intr.resumeStance;
      const wasThreat = intr.kind === 'threat' || intr.kind === 'flee';
      delete record.interrupt;
      if (record.status === 'active') {
        record.npc.stance = resume;
        if (wasThreat) record.threatId = null;
      }
      return null;
    }
    if (intr.kind === 'report' && id(intr.reportId)) {
      const info = this.#ports.witness?.getCase?.(intr.reportId, gameSec);
      if (info && (info.filed || info.reconciled || info.expired)) {
        const resume = intr.resumeStance;
        delete record.interrupt;
        if (record.status === 'active') {
          record.npc.stance = info.filed && !info.reconciled && !info.expired && record.npc.stance === 'HOSTILE'
            ? 'WARY'
            : resume;
        }
        return null;
      }
    }
    return gameSec >= intr.startedAt ? intr : null;
  }

  #effectiveStanceFor(actorId, record, baseNpc, gameSec) {
    if (baseNpc.stance !== 'NEUTRAL') return baseNpc.stance;
    const witness = this.#ports.witness;
    if (!witness) return 'NEUTRAL';
    const wStance = witness.stance(actorId, gameSec);
    if (!wStance || wStance === 'NEUTRAL') return 'NEUTRAL';
    if (this.#hasAnyRecentTruce(record, gameSec)) return 'NEUTRAL';
    return wStance;
  }

  #pickRelayTarget(actorId, record, context, worldId, gameSec) {
    if (!record?.known?.length) return null;
    const rawList = Array.isArray(context.relayTargets) ? context.relayTargets : null;
    if (!rawList || rawList.length === 0) return null;
    const directFacts = record.known.filter(k =>
      id(k.eventId) && k.observedAt <= gameSec
      && (k.expiresAt === null || gameSec < k.expiresAt)
      && !HEARSAY_ROLES.has(k.role)
      && k.kind !== 'truce' && k.outcome !== 'reconciled'
      && k.outcome !== 'shared' && k.relation !== 'ally'
    );
    if (directFacts.length === 0) return null;
    const fact = directFacts[directFacts.length - 1];
    if (this.#latestTruceAt(record, fact.key, gameSec) >= fact.observedAt) return null;

    const candidates = [];
    for (let i = 0; i < rawList.length; i += 1) {
      const t = readPlain(rawList[i]);
      if (t && id(t.actorId) && t.actorId !== actorId) candidates.push(t);
    }
    candidates.sort((a, b) => compareCodePoint(a.actorId, b.actorId));
    for (let i = 0; i < candidates.length; i += 1) {
      const t = candidates[i];
      if (t.reachable === false && t.inPerson !== true) continue;
      if (safeInt(context.domainId) && safeInt(t.domainId) && context.domainId !== t.domainId) continue;
      if (safeInt(context.floorId) && safeInt(t.floorId) && context.floorId !== t.floorId) continue;
      const toRes = this.#resident(t.actorId);
      if (!toRes || isResidentUnavailable(toRes)) continue;
      const toRec = this.#records.get(t.actorId);
      if (toRec && toRec.status !== 'active') continue;
      const toKey = toEntityKey(worldId, 'actor', t.actorId);
      if (toKey && toKey === fact.key) continue;
      if (toRec?.known?.some(k => k.eventId === fact.eventId && k.key === fact.key)) continue;
      const edge = this.#findSocialEdge(actorId, t.actorId);
      if (!edge) continue;
      return {
        actorId: t.actorId,
        edgeId: id(edge.edgeId) ? edge.edgeId : null,
        eventId: fact.eventId,
        anchorId: id(t.anchorId) ? t.anchorId : null,
        pos: readPosition(t.pos),
        domainId: safeInt(t.domainId) ? t.domainId : null,
        floorId: safeInt(t.floorId) ? t.floorId : null,
        inPerson: t.inPerson === true,
        reachable: t.reachable !== false,
      };
    }
    return null;
  }

  #resolveEventWorld(ev, p) {
    const worlds = new Set();
    const fields = [ev.worldId, p.worldId];
    for (let i = 0; i < fields.length; i += 1) {
      const w = fields[i];
      if (w === undefined) continue;
      if (!id(w)) return { ok: false, worldId: null };
      worlds.add(w);
    }
    const keyFields = [ev.sourceKey, ev.targetKey, p.sourceKey, p.targetKey];
    for (let i = 0; i < keyFields.length; i += 1) {
      const kw = parseCanonicalKeyWorld(keyFields[i]);
      if (kw !== null) worlds.add(kw);
    }
    if (worlds.size > 1) return { ok: false, worldId: null };
    const explicit = worlds.size === 1 ? [...worlds][0] : null;
    if (explicit !== null) {
      if (this.#explicitWorldId !== null && explicit !== this.#explicitWorldId) {
        return { ok: false, worldId: null };
      }
      if (this.#explicitWorldId === null && this.#frameWorldId !== null && explicit !== this.#frameWorldId) {
        return { ok: false, worldId: null };
      }
      return { ok: true, worldId: explicit };
    }
    return { ok: true, worldId: this.#frameWorldId ?? this.#ports.worldId };
  }

  #resolveEventGameSec(ev, p) {
    const eSec = ev.gameSec;
    const pSec = p.gameSec;
    if (eSec !== undefined && !nonNegFinite(eSec)) return { ok: false, gameSec: 0 };
    if (pSec !== undefined && !nonNegFinite(pSec)) return { ok: false, gameSec: 0 };
    if (eSec !== undefined && pSec !== undefined && cleanZero(eSec) !== cleanZero(pSec)) {
      return { ok: false, gameSec: 0 };
    }
    const raw = eSec !== undefined ? eSec : pSec;
    const gameSec = raw !== undefined ? cleanZero(raw) : (this.#frame ? resolveFrameGameSec(this.#frame) : 0);
    return { ok: true, gameSec };
  }

  step(frame) {
    if (this.#disposed || !frame || ![frame.tick, frame.simMs, frame.dtMs, frame.revision].every(natural)
        || (this.#frame && (frame.tick <= this.#frame.tick || frame.simMs < this.#frame.simMs))) return [];
    if (id(frame.worldId)) {
      if (this.#explicitWorldId !== null && frame.worldId !== this.#explicitWorldId) return [];
      this.#frameWorldId = frame.worldId;
    }
    this.#frame = clockFrame(frame);
    if (!frame.dtMs) return [];
    const { planner, roll, witness, worldId: portWorldId, chooseIntent: portChooseIntent, residentsEnabled: engineResidents } = this.#ports;
    const worldId = id(frame.worldId) ? frame.worldId : (this.#frameWorldId ?? portWorldId ?? 'local');
    const gameSec = resolveFrameGameSec(frame);
    const decide = typeof planner === 'function' ? planner : planner?.decideNpc ?? decideNpc;
    const usesDefaultDecide = isDefaultDecideNpc(decide, planner);
    const plannerChooseIntent = typeof planner?.chooseIntent === 'function' ? planner.chooseIntent : null;
    const budget = engineResidents ? this.#stepBudget : null;

    const entries = [];
    for (const actorId of this.#actorIds()) {
      const resident = this.#resident(actorId);
      const record = this.#records.get(actorId);
      if (record?.known?.length) {
        const kept = pruneKnownFacts(record.known, gameSec);
        if (kept.length) record.known = kept;
        else delete record.known;
      }
      const activeInterrupt = engineResidents && record ? this.#expireInterrupt(record, gameSec) : null;
      if (!resident || record?.joinedBy || (record && record.status !== 'active')
          || (resident.status && resident.status !== 'active')) continue;
      const baseNpc = record?.npc ?? baseActor(resident);
      if (baseNpc.controller !== 'npc_ai') continue;
      const stance = engineResidents ? this.#effectiveStanceFor(actorId, record, baseNpc, gameSec) : baseNpc.stance;
      const npc = stance === baseNpc.stance ? { ...baseNpc } : { ...baseNpc, stance };
      const pendingReports = engineResidents && witness?.pendingReportsFor
        ? witness.pendingReportsFor(actorId, gameSec).filter(rid => !this.#isReportReconciled(record, rid, worldId, gameSec))
        : [];
      const isUrgent = engineResidents && (npc.stance === 'FLEE'
        || (npc.stance === 'HOSTILE' && id(record?.threatId))
        || (activeInterrupt !== null && URGENT_INTERRUPT_KINDS.has(activeInterrupt.kind))
        || pendingReports.length > 0);
      entries.push({ actorId, resident, record, npc, activeInterrupt, pendingReports, isUrgent });
    }

    const urgent = [];
    const normal = [];
    for (let i = 0; i < entries.length; i += 1) {
      if (entries[i].isUrgent) urgent.push(entries[i]);
      else normal.push(entries[i]);
    }
    const startCursor = budget && normal.length > 0 ? this.#budgetCursor % normal.length : 0;
    const orderedEntries = [...urgent];
    for (let i = 0; i < normal.length; i += 1) {
      orderedEntries.push({ ...normal[(startCursor + i) % normal.length], normalOffset: i });
    }

    const decisions = [];
    let pathsUsed = 0;
    let deferred = 0;
    let rejected = 0;
    let signals = 0;
    let firstDeferredOffset = -1;

    for (let i = 0; i < orderedEntries.length; i += 1) {
      const { actorId, resident, record, npc, activeInterrupt, pendingReports, isUrgent, normalOffset } = orderedEntries[i];
      const context = planner?.contextFor?.(actorId, frame) ?? {};
      const schedule = this.#slot(resident);
      const actorResidents = engineResidents && readResidentsFlag(context) !== false;
      const policyExtras = {};
      if (usesDefaultDecide) {
        const temperamentTag = resident.preferences?.temperamentTag;
        if (id(temperamentTag)) policyExtras.temperamentTag = temperamentTag;
        const intel = resident.stats?.intelligence ?? resident.stats?.int;
        if (Number.isFinite(intel)) policyExtras.intelligence = intel;
        const recKnown = record?.known ?? [];
        const ctxKnown = Array.isArray(context.known) ? context.known : [];
        if (recKnown.length || ctxKnown.length) {
          let merged = recKnown.slice();
          for (const row of ctxKnown) merged = recordKnownFact(merged, row);
          policyExtras.known = merged;
        }
        if (worldId !== 'local' || recKnown.length || ctxKnown.length) policyExtras.worldId = worldId;
        if (typeof roll === 'function' && context.roll === undefined) {
          policyExtras.roll = (purpose, ordinal) => roll(actorId, purpose, ordinal);
        }
        if (actorResidents) {
          policyExtras.residentsEnabled = true;
          if (id(resident.professionId)) policyExtras.professionId = resident.professionId;
          if (Number.isFinite(resident.stats?.boldness)) policyExtras.boldness = resident.stats.boldness;
          if (Number.isFinite(resident.stats?.sociability)) policyExtras.sociability = resident.stats.sociability;
          if (Number.isFinite(resident.stats?.hunger)) policyExtras.hunger = resident.stats.hunger;
          if (Number.isFinite(resident.stats?.morale)) policyExtras.morale = resident.stats.morale;
          if (Array.isArray(resident.tags)) policyExtras.tags = resident.tags;
          if (activeInterrupt) {
            policyExtras.interrupt = structuredClone(activeInterrupt);
            if (activeInterrupt.kind === 'report' && id(activeInterrupt.reportId)) {
              policyExtras.reportId = activeInterrupt.reportId;
            }
          } else if (pendingReports.length > 0) {
            policyExtras.reportId = pendingReports[0];
          }
          if (context.relayTarget === undefined && Array.isArray(context.relayTargets)) {
            const picked = this.#pickRelayTarget(actorId, record, context, worldId, gameSec);
            if (picked) policyExtras.relayTarget = picked;
          }
          if (witness || budget || activeInterrupt || policyExtras.reportId || policyExtras.relayTarget) {
            policyExtras.includeExecution = true;
          }
          if (budget) {
            policyExtras.maxPathNodes = budget.maxPathNodes;
            policyExtras.limits = { maxDepth: budget.maxDepth, maxNodes: budget.maxNodes };
          }
        }
      }
      const ctxChooseDesc = readOwnValue(context, 'chooseIntent');
      const resolvedChooseIntent = ctxChooseDesc.found && ctxChooseDesc.value !== undefined
        ? (typeof ctxChooseDesc.value === 'function' ? ctxChooseDesc.value : null)
        : (plannerChooseIntent ?? portChooseIntent);
      const decision = decide({ ...npc }, {
        courage: resident.stats?.courage,
        safeAnchorId: resident.homeSlotId,
        skillId: resident.stats?.skillId,
        threatId: record?.threatId,
        ...policyExtras,
        ...context,
        ...(policyExtras.known ? { known: policyExtras.known } : {}),
        ...(resolvedChooseIntent ? { chooseIntent: resolvedChooseIntent } : {}),
        ...(usesDefaultDecide && !actorResidents ? { residentsEnabled: false, includeExecution: false } : {}),
        frame,
        schedule,
      });
      if (decision?.actorId !== actorId) continue;

      if (budget && actorResidents && !isUrgent && decision.kind === 'move' && decision.destination !== null) {
        if (pathsUsed >= budget.maxPathsPerStep) {
          decision.kind = 'idle';
          decision.destination = null;
          decision.clip = 'idle';
          if (decision.execution) {
            decision.execution.phase = 'deferred';
            decision.execution.move = null;
            decision.execution.rejection = { code: 'PATH_BUDGET_EXHAUSTED', reasonZh: '本步寻路配额已满，延后出行。' };
          }
          deferred += 1;
          if (firstDeferredOffset < 0) firstDeferredOffset = normalOffset;
        } else {
          pathsUsed += 1;
        }
      } else if (decision.kind === 'move' && decision.destination !== null) {
        pathsUsed += 1;
      }

      if (decision.kind === 'signal') signals += 1;
      if (decision.execution?.phase === 'rejected' || decision.execution?.phase === 'blocked') rejected += 1;
      decisions.push(decision);
    }

    if (budget) {
      this.#budgetCursor = firstDeferredOffset >= 0 && normal.length > 0
        ? (startCursor + firstDeferredOffset) % normal.length
        : 0;
    }
    decisions.sort((a, b) => compareCodePoint(a.actorId, b.actorId));
    this.#lastStepStats = Object.freeze({
      tick: frame.tick,
      gameSec,
      evaluated: entries.length,
      planned: decisions.length,
      moves: pathsUsed,
      deferred,
      rejected,
      signals,
      maxPathsPerStep: budget ? budget.maxPathsPerStep : null,
      cursor: this.#budgetCursor,
    });
    return decisions;
  }

  interact(rawRequest) {
    if (this.#disposed) return fail('INVALID_REQUEST', '没听清你的来意。');
    const request = parseRequest(rawRequest);
    if (!request) return fail('INVALID_REQUEST', '没听清你的来意。');
    const { commandId, expectedRevision, actorId, verb, npcId, optionId } = request;
    const prior = this.#commands.get(commandId);
    if (prior) {
      return JSON.stringify(canonical(request)) === JSON.stringify(canonical(prior.request))
        ? { ok: true, value: structuredClone(prior.value) }
        : fail('COMMAND_CONFLICT', '刚才说的可不是这件事。');
    }
    if (expectedRevision !== (this.#frame?.revision ?? 0)) return fail('STALE_REVISION', '情形变了，咱们重新商量。');
    const original = this.#records.get(npcId);
    // Only the quest conversation follows a successor. Inventory and combat never do.
    const target = verb === 'talk' && original?.successorId && original.npc.essentialPolicy === 'SUCCESSOR'
      ? original.successorId
      : npcId;
    const resident = this.#resident(target);
    if (!resident) return fail('UNKNOWN_NPC', '这里找不到这个人。');
    const stored = this.#records.get(target);
    const state = stored ? structuredClone(stored) : initial(resident);
    const gameSec = this.#frame ? resolveFrameGameSec(this.#frame) : undefined;
    if (gameSec !== undefined && state.interrupt) {
      this.#expireInterrupt(state, gameSec);
    }
    const { npc } = state;
    if (state.status !== 'active' || ['missing', 'deceased', 'traveling'].includes(resident.status)) {
      return fail('UNAVAILABLE', state.status === 'down' ? '人还没醒，等醒了再来吧。' : '人已经不在这里了。');
    }
    const restrictions = residentRestrictions(resident);
    if (restrictions.blockedVerbs.includes(verb) && (verb === 'fight' || verb === 'talk')) {
      return verb === 'fight'
        ? fail('PROTECTED', '此人受约庇护，不能在此动手。')
        : fail('RESTRICTED', '眼下另有要事，不能答应。');
    }
    const effectiveStance = this.#effectiveStanceFor(target, state, npc, gameSec);
    const slot = this.#slot(resident);
    if (verb !== 'fight' && ['HOSTILE', 'FLEE'].includes(effectiveStance)) {
      return fail('HOSTILE', '你先退开，别再靠近我！');
    }
    if (verb !== 'fight' && (slot?.availableForInteraction === false || slot?.blockedVerbs?.includes(verb))) {
      return fail('SCHEDULE_CONFLICT', slot.activityTag === 'night_sleep' ? '屋里已经熄灯，天亮再来吧。' : '眼下走不开，等我忙完吧。');
    }

    const { affinity, dialogue, readInventory } = this.#ports;
    const value = { kind: verb, action: null, join: null, dialogue: null, trade: null };
    let context;
    if (verb === 'fight') {
      value.action = {
        commandId,
        actorId,
        skillId: optionId ?? 'basic_melee',
        targetIds: [npcId],
        targetPoint: null,
        simMs: this.#frame?.simMs ?? 0,
        priority: 100,
        expectedRevision,
      };
    } else if (verb === 'trade') {
      const attitude = affinity?.evaluateTrustedTradeAndRoutineShift?.(npcId)
        ?? affinity?.evaluateObservableBehaviorProfile?.(npcId, { hourOfDay: this.#frame?.date?.hour });
      if (!restrictions.tradeEnabled || attitude?.stanceId === 'hostile_guarded') {
        return fail('REFUSED', '今天不做这笔买卖。');
      }
      const quote = readInventory?.(npc.inventoryId);
      if (!quote || (quote.inventoryId && quote.inventoryId !== npc.inventoryId) || !natural(quote.revision)
          || !Array.isArray(quote.itemIds) || !quote.itemIds.every(id)) {
        return fail('NO_STOCK', '货还没点清。');
      }
      value.trade = { inventoryId: npc.inventoryId, itemIds: [...quote.itemIds].sort(compareCodePoint), revision: quote.revision };
    } else if (verb === 'recruit') {
      if (state.joinedBy || npc.controller !== 'npc_ai') return fail('ALREADY_JOINED', '我已经有队伍了。');
      if (!restrictions.recruitable || slot?.canLeave === false) return fail('ON_DUTY', '我还得守着这里。');
      const { role = 'SUPPORT', squadIndex = 0 } = resident.stats ?? {};
      if (!roles.includes(role) || !natural(squadIndex) || squadIndex > 3) return fail('NO_SLOT', '队里没合适的位置。');
      value.join = {
        commandId,
        actorId: npcId,
        controller: 'npc_ai',
        peerId: null,
        companionId: npcId,
        role,
        squadIndex,
        expectedRevision,
      };
    } else {
      context = { ...(resident.authored ?? {}), ...dialogue?.contextFor?.(target, this.#frame, actorId, npcId), optionId };
      if (dialogue?.buildTopicChipsUiList && !context.options && !context.optionIds) {
        const chips = dialogue.buildTopicChipsUiList({ profile: resident.profile ?? {} });
        context.optionIds = chips.filter(c => c.enabled).map(c => c.chipId);
      }
      const speakerNpc = effectiveStance === npc.stance ? npc : { ...npc, stance: effectiveStance };
      value.dialogue = composeDialogue(speakerNpc, context);
      if (optionId && !value.dialogue.optionIds.includes(optionId)) return fail('LOCKED_OPTION', '这事我说不上来。');
    }
    this.#commands.set(commandId, canonical({ request, value, joined: false }));
    if (context) this.#suggest(npc, value.dialogue, context);
    return { ok: true, value };
  }

  #suggest(npc, line, context) {
    const { llm, dialogue } = this.#ports;
    if (!llm) return;
    const key = npc.actorId;
    this.#flavor.get(key)?.cancel();
    try {
      const ticket = llm.suggest(makeFlavorRequest(npc, line, context), context.performance);
      this.#flavor.set(key, ticket);
      const release = () => {
        if (this.#flavor.get(key) === ticket) this.#flavor.delete(key);
      };
      ticket.candidate.then(release, release);
      // Optional presentation sink for the NEXT line. No callback into game state.
      dialogue?.onFlavor?.(key, ticket);
    } catch {
      // A failing presentation port cannot invalidate an accepted talk command.
      this.#flavor.get(key)?.cancel();
      this.#flavor.delete(key);
    }
  }

  #applyWitnessStance(actorId, nextStance, interrupt) {
    const res = this.#resident(actorId);
    if (!res) return false;
    const state = structuredClone(this.#records.get(actorId) ?? initial(res));
    if (state.status !== 'active') return false;
    if (nextStance && nextStance !== 'NEUTRAL') state.npc.stance = nextStance;
    if (interrupt && (!state.interrupt || interruptPriority(interrupt.kind) >= interruptPriority(state.interrupt.kind))) {
      state.interrupt = interrupt;
    }
    this.#records.set(actorId, state);
    this.#flavor.get(actorId)?.cancel();
    return true;
  }

  #consumeRelay(ev, p, worldId, gameSec) {
    const fromActorId = p.fromActorId ?? p.speakerId ?? ev.actorId;
    const toActorId = p.toActorId ?? p.recipientId ?? p.npcId;
    const sourceEventId = p.sourceEventId ?? p.refEventId ?? p.factEventId;
    if (!id(fromActorId) || !id(toActorId) || !id(sourceEventId) || fromActorId === toActorId) {
      return failConsume('INVALID_EVENT', '传话对象或事件无效。');
    }
    const fromRes = this.#resident(fromActorId);
    const toRes = this.#resident(toActorId);
    if (!fromRes || !toRes) return failConsume('UNKNOWN_NPC', '这里找不到这个人。');
    const fromRec = this.#records.get(fromActorId);
    const toStored = this.#records.get(toActorId);
    if ((fromRec && fromRec.status !== 'active') || isResidentUnavailable(fromRes)
        || (toStored && toStored.status !== 'active') || isResidentUnavailable(toRes)) {
      return failConsume('UNAVAILABLE', '眼下无法当面传话。');
    }
    const matching = (fromRec?.known ?? []).filter(k =>
      k.eventId === sourceEventId && k.observedAt <= gameSec
      && (k.expiresAt === null || gameSec < k.expiresAt)
    );
    if (matching.length === 0) return failConsume('NO_SOURCE_FACT', '没有可依据的亲历事实。');
    const sourceFact = matching.find(k => !HEARSAY_ROLES.has(k.role));
    if (!sourceFact) return failConsume('NO_REBROADCAST', '道听途说，不能再往外传。');

    const toKey = toEntityKey(worldId, 'actor', toActorId);
    if (toKey && toKey === sourceFact.key) return failConsume('INVALID_RECIPIENT', '不能把当事人的消息转述给本人。');
    const edge = this.#findSocialEdge(fromActorId, toActorId);
    if (!edge) return failConsume('NO_SOCIAL_EDGE', '彼此不熟，不好贸然传话。');

    const fromDomain = p.fromDomainId ?? p.domainId;
    const toDomain = p.toDomainId ?? p.domainId;
    if (safeInt(fromDomain) && safeInt(toDomain) && fromDomain !== toDomain) {
      return failConsume('DOMAIN_MISMATCH', '不在同一区域，无法当面传话。');
    }
    const fromFloor = p.fromFloorId ?? p.floorId;
    const toFloor = p.toFloorId ?? p.floorId;
    if (safeInt(fromFloor) && safeInt(toFloor) && fromFloor !== toFloor) {
      return failConsume('FLOOR_MISMATCH', '不在同一楼层，无法当面传话。');
    }
    if (p.inPerson === false) return failConsume('NOT_IN_PERSON', '必须当面转述。');
    if (p.reachable !== true) return failConsume('NOT_REACHABLE', '没能当面碰上，不好传话。');

    const fromPos = readPosition(p.fromPos);
    const toPos = readPosition(p.toPos);
    if (fromPos && toPos) {
      const maxDist = finite(p.maxDistanceM) && p.maxDistanceM > 0 ? p.maxDistanceM : DEFAULT_RELAY_DISTANCE_M;
      if (distance(fromPos, toPos) > maxDist) return failConsume('NOT_REACHABLE', '离得太远，没法当面说话。');
      if (p.requireSight !== false && this.#ports.witness?.canSee
          && !this.#ports.witness.canSee(fromPos, toPos, fromActorId, ev)) {
        return failConsume('OCCLUDED', '隔着遮挡，没法当面说话。');
      }
    }

    const ttl = resolveTtl(p, DEFAULT_HEARSAY_TTL_SEC);
    if (!ttl.ok) return failConsume('INVALID_TTL', '有效期限无效。');
    const rawExp = cleanZero(gameSec + ttl.ttlSec);
    const expiresAt = sourceFact.expiresAt !== null ? Math.min(sourceFact.expiresAt, rawExp) : rawExp;
    if (expiresAt <= gameSec) {
      return Object.freeze({ ok: true, applied: false, code: 'EXPIRED_EVENT', eventId: ev.eventId });
    }

    const toState = structuredClone(toStored ?? initial(toRes));
    if (toState.known?.some(k => k.eventId === sourceEventId && k.key === sourceFact.key)) {
      this.#events.add(ev.eventId);
      return Object.freeze({
        ok: true, applied: false, alreadyKnown: true, eventId: ev.eventId,
        sourceEventId, fromActorId, toActorId,
      });
    }

    const isPositive = sourceFact.outcome === 'shared' || sourceFact.kind === 'share'
      || sourceFact.relation === 'ally' || sourceFact.relation === 'friendly' || sourceFact.relation === 'cooperative';
    const hearsay = {
      key: sourceFact.key,
      observedAt: gameSec,
      expiresAt,
      eventId: sourceEventId,
      sourceKey: sourceFact.sourceKey ?? sourceFact.key,
      targetKey: sourceFact.targetKey ?? null,
      actorId: fromActorId,
      role: 'hearsay',
      relation: isPositive ? 'neutral' : 'wary',
      weight: cleanZero(Math.min(0.6, (sourceFact.weight ?? 1) * 0.5)),
      tags: ['one_hop'],
      ...(sourceFact.kind ? { kind: sourceFact.kind } : {}),
      ...(sourceFact.outcome ? { outcome: sourceFact.outcome } : {}),
    };
    toState.known = recordKnownFact(toState.known ?? [], hearsay);
    if (!isPositive && toState.npc.stance === 'NEUTRAL') {
      toState.npc.stance = 'WARY';
      if (!toState.interrupt) {
        toState.interrupt = makeInterrupt({
          kind: 'alert',
          eventId: sourceEventId,
          startedAt: gameSec,
          expiresAt,
          resumeStance: 'NEUTRAL',
        });
      }
    }
    this.#records.set(toActorId, toState);
    this.#events.add(ev.eventId);
    this.#flavor.get(toActorId)?.cancel();
    return Object.freeze({
      ok: true,
      applied: true,
      eventId: ev.eventId,
      type: ev.type,
      affectedIds: Object.freeze([toActorId]),
      relayed: true,
      alreadyKnown: false,
      fromActorId,
      toActorId,
      sourceEventId,
      edgeId: id(edge.edgeId) ? edge.edgeId : null,
      stance: toState.npc.stance,
    });
  }

  #consumeSound(ev, p, gameSec) {
    const ttl = resolveTtl(p, DEFAULT_SOUND_TTL_SEC);
    if (!ttl.ok) return failConsume('INVALID_TTL', '有效期限无效。');
    let clues = [];
    if (Array.isArray(p.listeners) && this.#ports.witness?.observeSound) {
      clues = this.#ports.witness.observeSound({ ...ev, gameSec }, p.listeners).clues;
    } else if (isDenseArray(p.clues, MAX_LIST_LEN)) {
      for (let i = 0; i < p.clues.length; i += 1) {
        const c = readPlain(p.clues[i]);
        const loc = c ? readPosition(c.location) : null;
        if (!c || !id(c.actorId) || !loc) continue;
        const obsAt = nonNegFinite(c.observedAt) ? cleanZero(c.observedAt) : gameSec;
        const expAt = nonNegFinite(c.expiresAt) ? cleanZero(c.expiresAt) : cleanZero(obsAt + ttl.ttlSec);
        clues.push({
          actorId: c.actorId,
          location: loc,
          domainId: safeInt(c.domainId) ? c.domainId : null,
          floorId: safeInt(c.floorId) ? c.floorId : null,
          observedAt: obsAt,
          expiresAt: expAt,
        });
      }
    } else if (isDenseArray(p.listenerIds, MAX_LIST_LEN)) {
      const loc = readPosition(p.location !== undefined ? p.location : (p.origin !== undefined ? p.origin : p.pos));
      if (!loc) return failConsume('INVALID_EVENT', '缺少声源位置。');
      for (const listenerId of uniqueSortedIds(p.listenerIds)) {
        clues.push({
          actorId: listenerId,
          location: loc,
          domainId: safeInt(p.domainId) ? p.domainId : null,
          floorId: safeInt(p.floorId) ? p.floorId : null,
          observedAt: gameSec,
          expiresAt: cleanZero(gameSec + ttl.ttlSec),
        });
      }
    } else {
      return failConsume('INVALID_EVENT', '缺少听见动静的居民。');
    }

    const sorted = [...clues].sort((a, b) => compareCodePoint(a.actorId, b.actorId));
    const affected = [];
    const anchorId = id(p.anchorId) ? p.anchorId : null;
    for (let i = 0; i < sorted.length; i += 1) {
      const c = sorted[i];
      if (c.expiresAt <= c.observedAt) continue;
      const res = this.#resident(c.actorId);
      if (!res || isResidentUnavailable(res)) continue;
      const state = structuredClone(this.#records.get(c.actorId) ?? initial(res));
      if (state.status !== 'active' || state.joinedBy) continue;
      if (state.interrupt && interruptPriority(state.interrupt.kind) > interruptPriority('investigate')) continue;
      state.interrupt = makeInterrupt({
        kind: 'investigate',
        eventId: ev.eventId,
        targetId: null,
        anchorId,
        location: c.location,
        domainId: c.domainId,
        floorId: c.floorId,
        startedAt: c.observedAt,
        expiresAt: c.expiresAt,
        resumeStance: safeResumeStance(state),
      });
      this.#records.set(c.actorId, state);
      affected.push(c.actorId);
    }
    if (affected.length === 0) {
      return Object.freeze({ ok: true, applied: false, eventId: ev.eventId, affectedIds: Object.freeze([]) });
    }
    this.#events.add(ev.eventId);
    return Object.freeze({
      ok: true,
      applied: true,
      eventId: ev.eventId,
      type: ev.type,
      affectedIds: Object.freeze(affected),
      investigated: true,
    });
  }

  #consumeReported(ev, p) {
    const reportId = id(p.reportId) ? p.reportId : null;
    const npcId = id(p.npcId) ? p.npcId : null;
    if (!reportId && !npcId) return failConsume('INVALID_EVENT', '缺少报案信息。');
    const affected = [];
    for (const [actorId, state] of this.#records) {
      if (state.interrupt?.kind !== 'report') continue;
      const matches = (reportId && state.interrupt.reportId === reportId) || (npcId && actorId === npcId);
      if (!matches) continue;
      const next = structuredClone(state);
      const resume = next.interrupt.resumeStance;
      delete next.interrupt;
      if (next.status === 'active') {
        next.npc.stance = next.npc.stance === 'HOSTILE' ? 'WARY' : resume;
      }
      this.#records.set(actorId, next);
      affected.push(actorId);
    }
    affected.sort(compareCodePoint);
    if (affected.length > 0) this.#events.add(ev.eventId);
    return Object.freeze({
      ok: true,
      applied: affected.length > 0,
      eventId: ev.eventId,
      type: ev.type,
      affectedIds: Object.freeze(affected),
      reportId,
    });
  }

  #consumeFactOrTheft(ev, p, kind, worldId, gameSec) {
    const ttl = resolveTtl(p, DEFAULT_INTERRUPT_TTL_SEC);
    if (!ttl.ok) return failConsume('INVALID_TTL', '有效期限无效。');
    const witness = this.#ports.witness;
    const obs = kind === 'theft' && witness?.getObservation ? witness.getObservation(ev.eventId) : null;
    const sanitizedPayload = { ...p };
    delete sanitizedPayload.witnesses;
    if (kind === 'theft') {
      if (obs) {
        sanitizedPayload.witnessIds = [...obs.witnessIds];
        if (!id(sanitizedPayload.victimId) && !id(sanitizedPayload.npcId)) {
          sanitizedPayload.victimId = obs.victimId;
        }
        if (!id(sanitizedPayload.sourceId) && id(obs.sourceId)) {
          sanitizedPayload.sourceId = obs.sourceId;
        }
      } else if (witness) {
        // Witness service is attached but never verified this event; never accept unverified witnesses.
        sanitizedPayload.witnessIds = [];
      }
    }
    const sanitizedEvent = { ...ev, payload: sanitizedPayload };
    const updates = deriveFactMemoryUpdates(sanitizedEvent, {
      worldId,
      gameSec,
      defaultTtlSec: kind === 'theft' ? DEFAULT_INTERRUPT_TTL_SEC : 3600,
    });
    const affected = new Set();
    for (let i = 0; i < updates.length; i += 1) {
      const u = updates[i];
      const res = this.#resident(u.actorId);
      if (!res) continue;
      const next = structuredClone(this.#records.get(u.actorId) ?? initial(res));
      next.known = recordKnownFact(next.known ?? [], u.record);
      this.#records.set(u.actorId, next);
      affected.add(u.actorId);
    }

    let reportId = null;
    let verifiedWitnessIds = [];
    if (kind === 'theft' && obs) {
      reportId = obs.reportId;
      verifiedWitnessIds = [...obs.witnessIds];
      const expiresAt = obs.expiresAt ?? cleanZero(gameSec + ttl.ttlSec);
      const victimRes = this.#resident(obs.victimId);
      if (victimRes) {
        const vState = this.#records.get(obs.victimId) ?? initial(victimRes);
        const vStance = witness.stance(obs.victimId, gameSec);
        const intr = makeInterrupt({
          kind: vStance === 'FLEE' ? 'flee' : 'alert',
          eventId: ev.eventId,
          targetId: vStance === 'FLEE' ? obs.sourceId : null,
          domainId: p.domainId,
          floorId: p.floorId,
          startedAt: gameSec,
          expiresAt,
          resumeStance: safeResumeStance(vState),
        });
        if (this.#applyWitnessStance(obs.victimId, vStance, intr)) affected.add(obs.victimId);
      }
      for (let i = 0; i < obs.witnessIds.length; i += 1) {
        const wId = obs.witnessIds[i];
        const wRes = this.#resident(wId);
        if (!wRes) continue;
        const wState = this.#records.get(wId) ?? initial(wRes);
        const wStance = witness.stance(wId, gameSec);
        const isReporter = obs.reporterIds.includes(wId) && id(obs.reportId) && wStance !== 'FLEE';
        const intr = makeInterrupt({
          kind: isReporter ? 'report' : (wStance === 'FLEE' ? 'flee' : 'alert'),
          eventId: ev.eventId,
          reportId: isReporter ? obs.reportId : null,
          targetId: wStance === 'FLEE' ? obs.sourceId : null,
          domainId: p.domainId,
          floorId: p.floorId,
          startedAt: gameSec,
          expiresAt,
          resumeStance: safeResumeStance(wState),
        });
        if (this.#applyWitnessStance(wId, wStance, intr)) affected.add(wId);
      }
    } else if (kind === 'theft' && !witness && id(p.reportId) && Array.isArray(p.reporterIds)) {
      reportId = p.reportId;
      const expiresAt = cleanZero(gameSec + ttl.ttlSec);
      for (const rId of uniqueSortedIds(p.reporterIds)) {
        const rRes = this.#resident(rId);
        if (!rRes) continue;
        const rState = this.#records.get(rId) ?? initial(rRes);
        const intr = makeInterrupt({
          kind: 'report',
          eventId: ev.eventId,
          reportId: p.reportId,
          domainId: p.domainId,
          floorId: p.floorId,
          startedAt: gameSec,
          expiresAt,
          resumeStance: safeResumeStance(rState),
        });
        if (this.#applyWitnessStance(rId, 'WARY', intr)) affected.add(rId);
      }
    }

    if (affected.size > 0) this.#events.add(ev.eventId);
    return Object.freeze({
      ok: true,
      applied: affected.size > 0,
      eventId: ev.eventId,
      type: ev.type,
      affectedIds: Object.freeze([...affected].sort(compareCodePoint)),
      ...(kind === 'theft' ? { witnessIds: Object.freeze(verifiedWitnessIds), reportId } : {}),
    });
  }

  #recordDeed(actorId, deed) {
    if (!id(deed)) return;
    const affinity = this.#ports.affinity;
    if (typeof affinity?.recordPlayerInteractionDeed === 'function') {
      affinity.recordPlayerInteractionDeed(actorId, deed, { dayIndex: this.#frame?.date.day });
    } else if (typeof affinity?.recordInteractionDeed === 'function') {
      affinity.recordInteractionDeed(actorId, deed, { dayIndex: this.#frame?.date.day });
    }
  }

  consume(rawEvent) {
    if (this.#disposed) return failConsume('DISPOSED', '居民调度已停止。');
    const ev = readPlain(rawEvent);
    if (!ev) return failConsume('INVALID_EVENT', '事件格式无效。');
    if (!id(ev.eventId)) return failConsume('INVALID_EVENT_ID', '缺少有效事件编号。');
    if (!id(ev.type)) return failConsume('INVALID_EVENT_TYPE', '缺少有效事件类型。');
    const p = ev.payload === undefined ? {} : readPlain(ev.payload);
    if (!p) return failConsume('INVALID_EVENT', '事件载荷格式无效。');
    if (this.#events.has(ev.eventId)) {
      return Object.freeze({ ok: true, applied: false, duplicate: true, eventId: ev.eventId });
    }
    if (ev.authority === 'guest' || p.authority === 'guest') {
      return failConsume('GUEST_AUTHORITY', '访客端不能提交权威事件。');
    }
    if (ev.ok === false || ev.verified === false || p.success === false || p.ok === false || p.verified === false) {
      return failConsume('UNVERIFIED_EVENT', '未核验的事件不会生效。');
    }
    const worldRes = this.#resolveEventWorld(ev, p);
    if (!worldRes.ok) return failConsume('CROSS_WORLD', '跨世界事件已拒绝。');
    const tsRes = this.#resolveEventGameSec(ev, p);
    if (!tsRes.ok) return failConsume('INVALID_TIMESTAMP', '事件时间无效。');
    const worldId = worldRes.worldId;
    const gameSec = tsRes.gameSec;
    const kind = ev.type.split('.').at(-1);

    if (RELAY_KINDS.has(kind)) return this.#consumeRelay(ev, p, worldId, gameSec);
    if (SOUND_KINDS.has(kind)) return this.#consumeSound(ev, p, gameSec);
    if (kind === 'reported') return this.#consumeReported(ev, p);
    if (NPC_FACT_EVENTS.has(ev.type) || kind === 'theft') {
      return this.#consumeFactOrTheft(ev, p, kind, worldId, gameSec);
    }

    const key = p.npcId ?? p.victimId ?? p.targetId ?? p.actorId ?? ev.actorId;
    if (kind === 'reconciled') {
      const otherId = p.sourceId ?? ev.actorId;
      const targetSet = new Set();
      if (id(key)) targetSet.add(key);
      for (const actorId of uniqueSortedIds(p.actorIds)) targetSet.add(actorId);
      for (const actorId of uniqueSortedIds(p.witnessIds)) targetSet.add(actorId);
      const targets = [...targetSet].sort(compareCodePoint);
      const affected = [];
      for (let i = 0; i < targets.length; i += 1) {
        const tId = targets[i];
        const tRes = this.#resident(tId);
        if (!tRes) continue;
        const tState = structuredClone(this.#records.get(tId) ?? initial(tRes));
        if (tState.status === 'dead' || tState.status === 'replaced') continue;
        tState.npc.stance = 'NEUTRAL';
        tState.threatId = null;
        if (tState.interrupt) delete tState.interrupt;
        if (tState.known?.length && id(otherId)) {
          const otherKey = toEntityKey(worldId, 'actor', otherId);
          if (otherKey) {
            tState.known = recordKnownFact(tState.known, {
              key: otherKey,
              observedAt: gameSec,
              expiresAt: cleanZero(gameSec + 3600),
              kind: 'truce',
              eventId: ev.eventId,
              sourceKey: otherKey,
              targetKey: toEntityKey(worldId, 'actor', tId),
              outcome: 'reconciled',
              relation: 'neutral',
              weight: 1,
            });
          }
        }
        this.#records.set(tId, tState);
        this.#flavor.get(tId)?.cancel();
        affected.push(tId);
      }
      if (affected.length === 0) return failConsume('UNKNOWN_NPC', '这里找不到这个人。');
      if (id(key) && this.#resident(key)) this.#recordDeed(key, p.deedTag);
      this.#events.add(ev.eventId);
      return Object.freeze({
        ok: true,
        applied: true,
        eventId: ev.eventId,
        type: ev.type,
        affectedIds: Object.freeze(affected),
      });
    }

    const resident = this.#resident(key);
    if (!resident) return failConsume('UNKNOWN_NPC', '这里找不到这个人。');
    const state = structuredClone(this.#records.get(key) ?? initial(resident));
    const affected = [key];
    let deed;
    let extra = null;
    switch (kind) {
      case 'recruited': {
        const commandId = ev.causedByCommandId ?? p.commandId;
        const receipt = this.#commands.get(commandId);
        if (state.joinedBy || state.status !== 'active' || receipt?.value.join?.actorId !== key || receipt.joined) {
          return failConsume('INVALID_RECRUIT', '同行回执无效。');
        }
        receipt.joined = true;
        state.joinedBy = receipt.request.actorId;
        delete state.interrupt;
        break;
      }
      case 'left':
        if (!state.joinedBy) return failConsume('NOT_JOINED', '对方不在队中。');
        state.joinedBy = null;
        break;
      case 'rescued':
        if (state.status === 'dead' || state.status === 'replaced') return failConsume('UNAVAILABLE', '对方已不在场。');
        state.status = 'active';
        deed = p.deedTag;
        break;
      case 'gift':
        if (p.effective !== true) return failConsume('INEFFECTIVE_GIFT', '这份礼物未能生效。');
        state.gifts = Math.min(3, state.gifts + 1);
        deed = p.deedTag;
        break;
      case 'crime':
      case 'majorCrime':
      case 'assaulted': {
        const ttl = resolveTtl(p, DEFAULT_INTERRUPT_TTL_SEC);
        if (!ttl.ok) return failConsume('INVALID_TTL', '有效期限无效。');
        const witness = this.#ports.witness;
        const obs = witness?.getObservation ? witness.getObservation(ev.eventId) : null;
        const computedStance = obs ? witness.stance(key, gameSec) : null;
        const fallbackStance = p.stance === 'FLEE' || (finite(resident.stats?.courage) && resident.stats.courage < 0.35)
          ? 'FLEE' : 'HOSTILE';
        state.npc.stance = computedStance && computedStance !== 'NEUTRAL' ? computedStance : fallbackStance;
        state.threatId = p.sourceId ?? ev.actorId ?? null;
        if (!id(state.threatId) || state.threatId === key) state.threatId = null;
        const expiresAt = obs?.expiresAt ?? cleanZero(gameSec + ttl.ttlSec);
        state.interrupt = makeInterrupt({
          kind: state.npc.stance === 'FLEE' ? 'flee' : 'threat',
          eventId: ev.eventId,
          targetId: state.threatId,
          domainId: p.domainId,
          floorId: p.floorId,
          startedAt: gameSec,
          expiresAt,
          resumeStance: 'NEUTRAL',
        });
        const factKind = kind === 'assaulted' ? 'assault' : kind;
        if (state.threatId) {
          const sourceKey = toEntityKey(worldId, 'actor', state.threatId);
          const victimKey = toEntityKey(worldId, 'actor', key);
          if (sourceKey) {
            state.known = recordKnownFact(state.known ?? [], {
              key: sourceKey,
              observedAt: gameSec,
              expiresAt,
              kind: factKind,
              eventId: ev.eventId,
              sourceKey,
              targetKey: victimKey,
              role: 'victim',
              outcome: 'hostile',
              relation: 'hostile',
              weight: 1.25,
            });
          }
          const witnessIds = obs ? obs.witnessIds : (!witness ? uniqueSortedIds(p.witnessIds) : []);
          const reporterSet = new Set(obs ? obs.reporterIds : (!witness ? uniqueSortedIds(p.reporterIds) : []));
          const reportId = obs ? obs.reportId : (!witness && id(p.reportId) ? p.reportId : null);
          for (let i = 0; i < witnessIds.length; i += 1) {
            const wId = witnessIds[i];
            if (wId === key || wId === state.threatId) continue;
            const wRes = this.#resident(wId);
            if (!wRes) continue;
            const wState = structuredClone(this.#records.get(wId) ?? initial(wRes));
            if (wState.status !== 'active') continue;
            const wStance = obs ? witness.stance(wId, gameSec) : (reporterSet.has(wId) ? 'WARY' : null);
            const loyal = wStance === 'HOSTILE' || reporterSet.has(wId);
            if (sourceKey) {
              wState.known = recordKnownFact(wState.known ?? [], {
                key: sourceKey,
                observedAt: gameSec,
                expiresAt,
                kind: factKind,
                eventId: ev.eventId,
                sourceKey,
                targetKey: victimKey,
                role: 'witness',
                outcome: 'hostile',
                relation: loyal ? 'hostile' : 'wary',
                weight: 1,
              });
            }
            if (wStance && wStance !== 'NEUTRAL') wState.npc.stance = wStance;
            const isReporter = reporterSet.has(wId) && id(reportId) && wStance !== 'FLEE';
            if (obs || isReporter) {
              const wIntr = makeInterrupt({
                kind: isReporter ? 'report' : (wStance === 'FLEE' ? 'flee' : 'alert'),
                eventId: ev.eventId,
                reportId: isReporter ? reportId : null,
                targetId: wStance === 'FLEE' ? state.threatId : null,
                domainId: p.domainId,
                floorId: p.floorId,
                startedAt: gameSec,
                expiresAt,
                resumeStance: safeResumeStance(wState),
              });
              if (!wState.interrupt || interruptPriority(wIntr.kind) >= interruptPriority(wState.interrupt.kind)) {
                wState.interrupt = wIntr;
              }
            }
            this.#records.set(wId, wState);
            this.#flavor.get(wId)?.cancel();
            affected.push(wId);
          }
          if (obs || reportId) {
            extra = { witnessIds: Object.freeze([...witnessIds]), reportId };
          }
        }
        deed = p.deedTag ?? 'assaulted_townsfolk';
        break;
      }
      case 'defeated': {
        const policy = state.npc.essentialPolicy;
        const restrictions = residentRestrictions(resident);
        state.npc.stance = 'HOSTILE';
        state.status = policy === 'MORTAL' ? 'dead' : 'down';
        delete state.interrupt;
        if (policy === 'SUCCESSOR' && restrictions.allowSuccession) {
          const next = p.successorId ?? resident.authored?.successorId
            ?? this.#ports.registry.resolveFallbackActorBinding?.({ failedActorId: key })?.fallbackActorId;
          const nextRec = id(next) ? this.#records.get(next) : null;
          if (id(next) && next !== key && this.#resident(next)
              && !nextRec?.successorId && nextRec?.status !== 'dead') {
            state.successorId = next;
            state.status = 'replaced';
          }
        }
        break;
      }
      case 'recovered':
        if (state.status !== 'down') return failConsume('NOT_DOWN', '对方并非昏迷状态。');
        state.status = 'active';
        break;
      default:
        return failConsume('UNSUPPORTED_EVENT', '暂不支持此类事件。');
    }
    state.npc = promoteNpc(state.npc, { type: ev.type, payload: { ...p, giftCount: state.gifts } });
    this.#recordDeed(key, deed);
    this.#records.set(key, state);
    this.#events.add(ev.eventId);
    this.#flavor.get(key)?.cancel();
    return Object.freeze({
      ok: true,
      applied: true,
      eventId: ev.eventId,
      type: ev.type,
      affectedIds: Object.freeze([...new Set(affected)].sort(compareCodePoint)),
      ...(extra ?? {}),
    });
  }

  serialize() {
    const payload = {
      commands: ordered(this.#commands),
      events: [...this.#events].sort(compareCodePoint),
      residents: ordered(this.#records),
      frame: this.#frame,
    };
    if (this.#budgetCursor > 0) payload.budgetCursor = this.#budgetCursor;
    return { schemaVersion: 1, data: canonical(payload) };
  }

  restore(save) {
    const root = readPlain(save);
    check(root !== null && sameKeys(root, ['schemaVersion', 'data']) && root.schemaVersion === 1);
    const data = canonical(root.data);
    check(data && typeof data === 'object' && !Array.isArray(data));
    const dataKeys = Object.keys(data);
    check(['commands', 'events', 'residents', 'frame'].every(k => hasOwn(data, k))
      && dataKeys.every(k => DATA_ALLOWED_KEYS.has(k)));
    const { events, residents, commands, frame } = data;
    const cursor = hasOwn(data, 'budgetCursor') ? data.budgetCursor : 0;
    check(natural(cursor));
    check(sortedIds(events) && new Set(events).size === events.length);
    check(frame === null || validFrame(frame));
    check(Array.isArray(residents) && Array.isArray(commands));
    const records = new Map();
    for (const pair of residents) {
      check(Array.isArray(pair) && pair.length === 2);
      const [key, state] = pair;
      const resident = this.#resident(key);
      check(id(key) && resident && !records.has(key) && state && typeof state === 'object' && !Array.isArray(state));
      const allowedKeys = Object.keys(initial(resident));
      const hasKnown = hasOwn(state, 'known');
      const hasInterrupt = hasOwn(state, 'interrupt');
      if (hasKnown) allowedKeys.push('known');
      if (hasInterrupt) allowedKeys.push('interrupt');
      check(sameKeys(state, allowedKeys));
      if (hasKnown) {
        const normalized = normalizeKnownList(state.known);
        check(Array.isArray(normalized));
        if (normalized.length) state.known = normalized;
        else delete state.known;
      }
      if (hasInterrupt) {
        check(validInterrupt(state.interrupt));
      }
      const base = baseActor(resident);
      const { npc, joinedBy, status, successorId, gifts, threatId } = state;
      check(npc && typeof npc === 'object' && !Array.isArray(npc)
        && sameKeys(npc, Object.keys(base)) && [1, 2].includes(npc.tier) && npc.tier >= base.tier
        && stances.includes(npc.stance) && Object.keys(base).every(k => ['tier', 'stance'].includes(k) || npc[k] === base[k]));
      check(natural(gifts) && gifts <= 3 && (joinedBy === null || id(joinedBy)) && (threatId === null || id(threatId))
        && ['active', 'down', 'replaced', 'dead'].includes(status)
        && (status === 'replaced' ? npc.essentialPolicy === 'SUCCESSOR' && successorId !== key && id(successorId)
          && this.#resident(successorId) : successorId === null));
      records.set(key, state);
    }
    const journal = new Map();
    for (const pair of commands) {
      check(Array.isArray(pair) && pair.length === 2);
      const [key, entry] = pair;
      check(entry && typeof entry === 'object' && !Array.isArray(entry)
        && sameKeys(entry, ['request', 'value', 'joined']) && entry.request?.commandId === key
        && !journal.has(key) && validReceipt(entry)
        && (entry.joined === false || (entry.joined === true && entry.request.verb === 'recruit')));
      journal.set(key, entry);
    }
    this.#cancelAll();
    this.#records = records;
    this.#events = new Set(events);
    this.#commands = journal;
    this.#frame = frame;
    this.#budgetCursor = cursor;
    this.#frameWorldId = null;
    this.#lastStepStats = null;
  }

  #cancelAll() {
    for (const ticket of this.#flavor.values()) ticket.cancel();
    this.#flavor.clear();
  }

  dispose() {
    this.#disposed = true;
    this.#cancelAll();
  }
}
