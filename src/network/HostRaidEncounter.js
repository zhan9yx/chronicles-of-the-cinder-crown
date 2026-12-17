import { HybridEncounter } from '../combat/hybrid/HybridEncounter.js';
import { createEncounterCatalog } from '../combat/hybrid/EncounterSkills.js';
import {
  combatRows,
  createConditionProjection,
} from '../combat/effects/EncounterConditions.js';
import {
  chooseCombatAction,
  resolveSkillReach,
  revalidateCombatAction,
} from '../ai/CombatChoices.js';
import { chooseIntent } from '../ai/DecisionPolicy.js';
import { subjectKey } from '../domain/world/WorldContext.js';
import { RaidRuntime } from '../party/raid/RaidRuntime.js';

const DANGEROUS_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const READ_SCOPE_KEYS = new Set(['encounterId', 'raidEpoch', 'worldId']);
const SETTLE_KEYS = new Set(['commandId', 'outcome', 'defeatedIds', 'escapedIds', 'survivorIds', 'reason', 'nowMs']);
const VALID_SETTLE_OUTCOMES = new Set(['victory', 'defeat', 'fled', 'truce', 'aborted', 'draw']);
const MAX_SETTLE_IDS = 128;
const MAX_SETTLE_TEXT_LEN = 256;
const hasOwn = (obj, key) => Object.prototype.hasOwnProperty.call(obj, key);
const fail = (reason) => Object.freeze({ ok: false, reason });
const isNonEmptyTrimmed = (v) => typeof v === 'string' && v.length > 0 && v.trim() === v;
const isReservedActorId = (v) => v.startsWith('port/') || v.startsWith('system/');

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

function parseSettleIdList(raw) {
  if (raw === undefined) return { ok: true, value: Object.freeze([]) };
  if (!Array.isArray(raw) || Object.getPrototypeOf(raw) !== Array.prototype || raw.length > MAX_SETTLE_IDS) {
    return fail('invalid_settlement');
  }
  const ownKeys = Reflect.ownKeys(raw);
  if (ownKeys.length !== raw.length + 1) return fail('invalid_settlement');
  const seen = new Set();
  for (let i = 0; i < raw.length; i += 1) {
    const desc = Object.getOwnPropertyDescriptor(raw, i);
    if (!desc || !desc.enumerable || !hasOwn(desc, 'value')) return fail('invalid_settlement');
    const item = desc.value;
    if (!isNonEmptyTrimmed(item) || item.length > MAX_SETTLE_TEXT_LEN || DANGEROUS_KEYS.has(item)) {
      return fail('invalid_settlement');
    }
    seen.add(item);
  }
  return { ok: true, value: Object.freeze([...seen].sort(compareCodePoint)) };
}

function isPlainRecord(value) {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) return false;
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

function isSyncFunction(fn) {
  if (typeof fn !== 'function') return false;
  const tag = Object.prototype.toString.call(fn);
  return (
    tag !== '[object AsyncFunction]' &&
    tag !== '[object GeneratorFunction]' &&
    tag !== '[object AsyncGeneratorFunction]'
  );
}

function isValidWorldId(value) {
  if (!isNonEmptyTrimmed(value)) return false;
  return typeof subjectKey({ worldId: value, kind: 'world_probe', id: 'probe' }) === 'string';
}

function parseCanonicalWorldId(rawKey) {
  if (typeof rawKey !== 'string' || rawKey.length < 7 || rawKey[0] !== '[' || rawKey[rawKey.length - 1] !== ']') {
    return null;
  }
  let parts;
  try {
    parts = JSON.parse(rawKey);
  } catch {
    return null;
  }
  if (!Array.isArray(parts) || parts.length !== 3 || JSON.stringify(parts) !== rawKey) return null;
  const [worldId, kind, id] = parts;
  if (!isValidWorldId(worldId) || !isNonEmptyTrimmed(kind) || !isNonEmptyTrimmed(id)) return null;
  return subjectKey({ worldId, kind, id }) === rawKey ? worldId : null;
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
  return JSON.stringify([purpose, ordinal === 0 ? 0 : ordinal]);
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

function buildRecordedIntentInput(input, cachedDraws) {
  if (!isPlainRecord(input)) return { recordedInput: input, hasRollFn: false, cloneSource: null };
  const keys = Reflect.ownKeys(input);
  const recorded = {};
  const cloneSource = {};
  let hasRollFn = false;
  for (let i = 0; i < keys.length; i += 1) {
    const k = keys[i];
    if (typeof k !== 'string' || DANGEROUS_KEYS.has(k)) {
      return { recordedInput: input, hasRollFn: false, cloneSource: null };
    }
    const desc = Object.getOwnPropertyDescriptor(input, k);
    if (!desc || !desc.enumerable || !hasOwn(desc, 'value')) {
      return { recordedInput: input, hasRollFn: false, cloneSource: null };
    }
    if (k === 'roll' && typeof desc.value === 'function') {
      hasRollFn = true;
      const rawRoll = desc.value;
      recorded.roll = function recordedDecisionRoll(purpose, ordinal) {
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
      };
    } else {
      recorded[k] = desc.value;
      cloneSource[k] = desc.value;
    }
  }
  return { recordedInput: recorded, hasRollFn, cloneSource };
}

function createIsolatedChooseIntent(observer, isActive, expectedWorldId) {
  if (!isSyncFunction(observer) || observer === chooseIntent) return null;
  let observing = false;
  return function isolatedChooseIntent(input) {
    const cachedDraws = new Map();
    const { recordedInput, hasRollFn, cloneSource } = buildRecordedIntentInput(input, cachedDraws);
    const authoritative = chooseIntent(recordedInput);
    if (observing || !cloneSource) return authoritative;
    let activeNow = false;
    try {
      activeNow = isActive() === true;
    } catch {
      return authoritative;
    }
    if (!activeNow) return authoritative;
    if (expectedWorldId !== null) {
      const selfField = readOwnDataField(cloneSource, 'self');
      const keyField =
        selfField.present && selfField.valid && selfField.value && typeof selfField.value === 'object'
          ? readOwnDataField(selfField.value, 'key')
          : { present: false, valid: true, value: undefined };
      const subjectWorldId =
        keyField.present && keyField.valid ? parseCanonicalWorldId(keyField.value) : null;
      if (subjectWorldId !== expectedWorldId) return authoritative;
    }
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
    observing = true;
    try {
      swallowThenable(observer(observedInput));
    } catch {
      // Isolate observer failures so authoritative decisions never change.
    } finally {
      active = false;
      observing = false;
    }
    return authoritative;
  };
}

function parseExplicitPolicyFrame(provided, activeWorldId) {
  if (!isPlainRecord(provided)) return fail('invalid_frame');
  const keys = Reflect.ownKeys(provided);
  const clean = {};
  for (let i = 0; i < keys.length; i += 1) {
    const k = keys[i];
    if (typeof k !== 'string' || DANGEROUS_KEYS.has(k)) return fail('invalid_frame');
    const desc = Object.getOwnPropertyDescriptor(provided, k);
    if (!desc || !desc.enumerable || !hasOwn(desc, 'value')) return fail('invalid_frame');
    clean[k] = desc.value;
  }
  if (hasOwn(clean, 'then') && typeof clean.then === 'function') return fail('invalid_frame');
  if (hasOwn(clean, 'ok') && clean.ok === false) return fail('invalid_frame');
  if (!hasOwn(clean, 'worldId') || !isValidWorldId(clean.worldId)) return fail('invalid_frame');
  if (clean.worldId !== activeWorldId) return fail('cross_world_identity');
  if (hasOwn(clean, 'authority')) {
    if (clean.authority === 'guest' || clean.authority === 'solo') return fail('not_host_authority');
    if (clean.authority !== 'host') return fail('invalid_frame');
  }
  if (
    hasOwn(clean, 'gameSec') &&
    (typeof clean.gameSec !== 'number' || !Number.isFinite(clean.gameSec) || clean.gameSec < 0)
  ) {
    return fail('invalid_frame');
  }
  if (
    hasOwn(clean, 'simMs') &&
    (typeof clean.simMs !== 'number' || !Number.isFinite(clean.simMs) || clean.simMs < 0)
  ) {
    return fail('invalid_frame');
  }
  if (hasOwn(clean, 'tick') && (!Number.isSafeInteger(clean.tick) || clean.tick < 0)) {
    return fail('invalid_frame');
  }
  if (hasOwn(clean, 'round') && (!Number.isSafeInteger(clean.round) || clean.round < 0)) {
    return fail('invalid_frame');
  }
  if (hasOwn(clean, 'paused') && typeof clean.paused !== 'boolean') {
    return fail('invalid_frame');
  }
  return clean;
}

function readOwnDataField(obj, key) {
  if (!hasOwn(obj, key)) return { present: false, valid: true, value: undefined };
  const desc = Object.getOwnPropertyDescriptor(obj, key);
  if (!desc || !desc.enumerable || !hasOwn(desc, 'value')) {
    return { present: true, valid: false, value: undefined };
  }
  return { present: true, valid: true, value: desc.value };
}

function parseReadScope(scope) {
  if (scope === undefined) return { ok: true, value: {} };
  if (!isPlainRecord(scope)) return fail('invalid_scope');
  const keys = Reflect.ownKeys(scope);
  const out = {};
  for (let i = 0; i < keys.length; i += 1) {
    const k = keys[i];
    if (typeof k !== 'string') return fail('invalid_field_key');
    if (DANGEROUS_KEYS.has(k)) return fail('dangerous_property');
    if (!READ_SCOPE_KEYS.has(k)) return fail('unknown_field');
    const field = readOwnDataField(scope, k);
    if (!field.valid) return fail('invalid_scope');
    out[k] = field.value;
  }
  return { ok: true, value: out };
}

// Only host-provided roster entries can occupy a companion seat. A peer remains
// a network identity, never a placeholder for an AI or a second character.
export class HostRaidEncounter {
  constructor(combat, encounterId, commanderId, players, companions, epoch, options = {}) {
    const opts = options && typeof options === 'object' ? options : {};
    this.raid = new RaidRuntime(encounterId,commanderId);
    for (const {actorId,peerId} of players) this.raid.join({actorId,peerId});
    this.companions = [];
    for (const u of companions) {
      if (!u || u.hp <= 0 || u.faction !== 'party' || !u.position) continue;
      const role = u.role ?? 'DPS';
      const squadIndex = Number.isInteger(u.squadIndex) && u.squadIndex >= 0 && u.squadIndex < 4
        ? u.squadIndex
        : undefined;
      let joined = this.raid.join({ actorId: u.id, role, ...(squadIndex !== undefined ? { squadIndex } : null) });
      if (!joined.ok && joined.code === 'SQUAD_FULL' && squadIndex !== undefined) {
        joined = this.raid.join({ actorId: u.id, role });
      }
      if (joined.ok) this.companions.push(structuredClone(u));
    }
    const catalog = createEncounterCatalog(opts.skills);
    this.battle = new HybridEncounter({combat,epoch,catalog,commandScope:'room:'+encounterId+':'+combat.getRevision(),
      control:id=>this.raid.slots.get(id),
      contact:(intent,frame)=>this._checkContact(intent,frame,catalog),
      impact:(_,resolve)=>this.raid.resolve(combat,resolve),
    });
    const worldIdField = readOwnDataField(opts, 'worldId');
    const authorityField = readOwnDataField(opts, 'authority');
    const getFrameField = readOwnDataField(opts, 'getFrame');
    const safeWorldId =
      worldIdField.valid &&
      (worldIdField.value === undefined ||
        isValidWorldId(worldIdField.value) ||
        isSyncFunction(worldIdField.value))
        ? worldIdField.value
        : undefined;
    const safeAuthority =
      authorityField.valid &&
      (authorityField.value === undefined ||
        typeof authorityField.value === 'string' ||
        isSyncFunction(authorityField.value))
        ? (authorityField.value ?? 'host')
        : 'guest';
    const safeGetFrame =
      getFrameField.valid && isSyncFunction(getFrameField.value) ? getFrameField.value : undefined;
    this.projection = createConditionProjection({
      catalog,
      rules: opts.rules,
      conditionRules: opts.conditionRules,
      getCombatant: id => combat.getCombatant(id),
      onConditions: typeof opts.onConditions === 'function' ? opts.onConditions : null,
      onFact: typeof opts.onFact === 'function' ? opts.onFact : null,
      worldId: safeWorldId,
      authority: safeAuthority,
      clock: opts.clock,
      getFrame: safeGetFrame,
      resolveContactTarget: opts.resolveContactTarget,
    });
    this.combat = combat;
    this.timelines = [];
    this._options = opts;
    this._encounterId = isNonEmptyTrimmed(encounterId) ? encounterId : null;
    this._epoch = Number.isSafeInteger(epoch) && epoch >= 0 ? epoch : null;
    this._worldId = this._readConfiguredWorldId();
    this._participants = new Map();
    this._combatantsRef = null;
    this._started = false;
    this._settled = false;
    this._settlement = null;
    this._disposed = false;
    this._tactics = opts.tactics === true || opts.seed?.tactics === true;
    this._handledTurnId = null;
    this._lastBotOutcomes = [];
    this.lastDecision = null;
  }

  _checkContact(intent, frame, catalog) {
    if (typeof this._options.contact === 'function') {
      try {
        if (this._options.contact(intent, frame) === false) return false;
      } catch {
        return false;
      }
    }
    const reach = resolveSkillReach(catalog, intent.skillId);
    if (!reach) return false;
    const toId = Array.isArray(intent.targetIds) && intent.targetIds.length > 0 ? intent.targetIds[0] : null;
    if (!toId || toId === intent.actorId) return true;
    const from = this.combat.getCombatant(intent.actorId);
    const to = this.combat.getCombatant(toId);
    if (!from || !to) return false;
    const isEnemy = Boolean(from.faction && to.faction && from.faction !== to.faction);
    if (isEnemy && (to.hidden === true || to.isStealth === true || to.occluded === true || to.visible === false)) {
      return false;
    }
    if (!reach.requiresLOS) return true;
    return this._canSee(from.id, to.id, { isEnemy, requiresLOS: true });
  }

  _canSee(fromId, toId, meta = {}) {
    if (fromId === toId) return true;
    const from = this.combat.getCombatant(fromId);
    const to = this.combat.getCombatant(toId);
    if (!from?.position || !to?.position) return false;
    if (to.visible === false || to.occluded === true) return false;
    if (meta?.isEnemy && (to.hidden === true || to.isStealth === true)) return false;
    if (from.domainId != null && to.domainId != null && from.domainId !== to.domainId) return false;
    if (meta?.requiresLOS === false) return true;
    if (to.inLos === false || to.lineOfSight === false) return false;
    if (from.floorId != null && to.floorId != null && from.floorId !== to.floorId) return false;
    if (typeof this._options.canSee === 'function') {
      try {
        const res = this._options.canSee(fromId, toId, meta);
        if (res === false || res === null || res === undefined) return false;
        if (typeof res === 'object' && (res.ok === false || res.visible === false)) return false;
      } catch {
        return false;
      }
    }
    if (typeof this._options.spatial?.check === 'function') {
      try {
        const rev = typeof this._options.spatial.getRevision === 'function'
          ? this._options.spatial.getRevision() : this._options.spatial.revision;
        const probe = this._options.spatial.check({
          from: from.position,
          to: to.position,
          domainId: from.domainId ?? 0,
          floorId: from.floorId ?? 0,
          revision: rev,
        });
        if (probe === false || probe === null || probe === undefined) return false;
        if (typeof probe === 'object' && (probe.ok === false || probe.visible === false)) return false;
      } catch {
        return false;
      }
    }
    return true;
  }

  _isWalkable(pos, actorId) {
    if (!pos || !Number.isFinite(pos.x) || !Number.isFinite(pos.z)) return false;
    if (typeof this._options.isWalkable !== 'function') return true;
    try {
      return this._options.isWalkable(pos, actorId) === true;
    } catch {
      return false;
    }
  }

  _effectiveFor(actorId) {
    if (typeof this._options.getEffective === 'function') return this._options.getEffective(actorId) ?? null;
    if (typeof this._options.inspectActor === 'function') return this._options.inspectActor(actorId) ?? null;
    return null;
  }

  _knownFor(actorId) {
    if (typeof this._options.getKnown === 'function') return this._options.getKnown(actorId) ?? [];
    return Array.isArray(this._options.known) ? this._options.known : [];
  }

  _speciesFor(unit) {
    if (typeof this._options.getSpecies === 'function') return this._options.getSpecies(unit) ?? null;
    const key = unit?.monsterAppearance?.speciesId ?? unit?.monsterSpeciesId;
    if (!key || !this._options.species) return null;
    return this._options.species[key] ?? null;
  }

  _advanceTurnOnceSafe(actorId, turnId, reason) {
    if (typeof this.combat.advanceTurnOnce === 'function') {
      return this.combat.advanceTurnOnce({
        expectedActorId: actorId,
        expectedTurnId: turnId,
        reason,
      });
    }
    if (this.combat.engine.getActiveCombatant?.()?.id === actorId) {
      this.combat.endTurn();
      return { ok: true, advanced: true };
    }
    return { ok: false, advanced: false };
  }

  _readAuthority() {
    const field = readOwnDataField(this._options, 'authority');
    if (!field.present) return 'host';
    if (!field.valid) return null;
    const source = field.value;
    if (source === undefined) return 'host';
    if (typeof source === 'function') {
      if (!isSyncFunction(source)) return null;
      let raw;
      try {
        raw = source();
      } catch {
        return null;
      }
      swallowThenable(raw);
      return raw;
    }
    swallowThenable(source);
    return source;
  }

  _readConfiguredWorldId() {
    const field = readOwnDataField(this._options, 'worldId');
    if (!field.present) return 'local';
    if (!field.valid) return null;
    const source = field.value;
    if (source === undefined) return 'local';
    let raw = source;
    if (typeof source === 'function') {
      if (!isSyncFunction(source)) return null;
      try {
        raw = source();
      } catch {
        return null;
      }
    }
    swallowThenable(raw);
    return isValidWorldId(raw) ? raw : null;
  }

  _resolveChooseIntent(callOpts, activeWorldId) {
    const optField = readOwnDataField(callOpts, 'chooseIntent');
    const selected = optField.present
      ? optField
      : readOwnDataField(this._options, 'chooseIntent');
    if (!selected.present || !selected.valid || !isSyncFunction(selected.value)) return null;
    return createIsolatedChooseIntent(
      selected.value,
      () =>
        !this._disposed &&
        this._started &&
        this._readAuthority() === 'host' &&
        this._worldId !== null &&
        this._readConfiguredWorldId() === activeWorldId,
      activeWorldId
    );
  }

  get conditionState() { return this.projection.state; }
  get lastConditionError() { return this.projection.lastConditionError; }
  get lastFactError() { return this.projection.lastFactError; }
  get lastBotOutcomes() { return this._lastBotOutcomes.slice(); }
  get isStarted() { return this._started && !this._disposed; }
  get isDisposed() { return this._disposed; }
  get isSettled() { return this._settled; }
  get encounterId() { return this._encounterId; }
  get settlement() { return this._settlement; }

  _policyFrame() {
    if (this._disposed) return fail('disposed');
    const currentWorldId = this._readConfiguredWorldId();
    if (!this._worldId || !currentWorldId) return fail('invalid_world_id');
    if (this._worldId !== currentWorldId) return fail('cross_world_identity');
    const frameField = readOwnDataField(this._options, 'getFrame');
    if (frameField.present) {
      if (!frameField.valid) return fail('invalid_frame');
      const reader = frameField.value;
      if (reader !== undefined && reader !== null) {
        if (!isSyncFunction(reader)) return fail('invalid_frame');
        let provided;
        try {
          provided = reader();
        } catch {
          return fail('invalid_frame');
        }
        swallowThenable(provided);
        if (provided !== undefined && provided !== null) {
          return parseExplicitPolicyFrame(provided, currentWorldId);
        }
      }
    }
    const simMs = this.battle.clock.simMs;
    let rawSec = Math.floor(simMs / 1000);
    if (typeof this._options.clock?.getTotalGameSeconds === 'function') {
      try {
        rawSec = this._options.clock.getTotalGameSeconds();
      } catch {
        rawSec = Math.floor(simMs / 1000);
      }
    }
    return {
      worldId: currentWorldId,
      gameSec: Number.isFinite(rawSec) && rawSec >= 0 ? rawSec : 0,
      simMs,
      round: this.combat.engine.round,
      tick: Number.isSafeInteger(this.combat.engine.turnIndex) && this.combat.engine.turnIndex >= 0
        ? this.combat.engine.turnIndex : 0,
    };
  }

  start(players,enemies) {
    if (this._disposed || this._started || this._settled) return false;
    if (!Array.isArray(players) || !Array.isArray(enemies)) return false;
    const units = [...players,...this.companions,...enemies];
    if (units.some(u => !u || typeof u !== 'object' || !isNonEmptyTrimmed(u.id))) return false;
    if (new Set(units.map(u=>u.id)).size !== units.length) return false;
    this.combat.startEncounter(units);
    this.raid.begin(units);
    this.projection.restore(null);
    this._participants.clear();
    for (const u of units) {
      if (!u || !isNonEmptyTrimmed(u.id)) continue;
      const live = this.combat.getCombatant?.(u.id);
      if (live) this._participants.set(u.id, live);
    }
    this._combatantsRef = this.combat.engine?.combatants ?? null;
    this._started = true;
    this._handledTurnId = null;
    this._lastBotOutcomes = [];
    this.lastDecision = null;
    return true;
  }

  action(request) {
    if (this._disposed) return { ok: false, code: 'DISPOSED', reason: 'disposed' };
    if (this._settled) return { ok: false, code: 'ALREADY_SETTLED', reason: 'already_settled' };
    const result = this.battle.resolveTurn(request);
    if (result.receipt?.ok) {
      this.timelines.push(result.timeline);
      this.projection.project({
        entries: [{ receipt: result.receipt, timeline: result.timeline }],
        mode: this.battle.mode,
        simMs: this.battle.clock.simMs,
        round: this.combat.engine.round,
        paused: this.battle.mode === 'ACTIVE_PAUSE',
      });
    }
    return result.receipt ?? result;
  }

  // Bound the loop even if a party disconnects or everyone is incapacitated.
  advanceBots(options = {}) {
    const events = [];
    if (this._disposed || !this._started || this._settled) return events;
    const opts = options && typeof options === 'object' ? options : {};
    if (opts.paused === true || this.battle.mode === 'ACTIVE_PAUSE') return events;
    const { engine } = this.combat;
    this._lastBotOutcomes = [];
    const canSee = (a, b, m) => this._canSee(a, b, m);
    const isWalkable = (p, id) => this._isWalkable(p, id);

    for (let i = 0; engine.inCombat && i < engine.turnOrder.length; i += 1) {
      this.raid.refresh();
      const u = engine.getActiveCombatant();
      if (!u) break;
      const slot = this.raid.slots.get(u.id) ?? null;
      if (slot?.controller === 'human') break;
      const turnId = this.combat.getCurrentTurnId?.() ?? `${engine.round}:${engine.turnIndex}:${u.id}`;
      if (this._handledTurnId === turnId) break;
      if (this._readAuthority() !== 'host') {
        const reason = 'not_host_authority';
        this.lastDecision = Object.freeze({ ok: false, status: 'rejected', kind: 'idle', actorId: u.id, reason });
        this._lastBotOutcomes.push({ actorId: u.id, turnId, ok: false, status: 'rejected', kind: 'idle', reason });
        return events;
      }
      const policyFrame = this._policyFrame();
      if (!policyFrame || policyFrame.ok === false) {
        const reason = policyFrame?.reason ?? 'invalid_frame';
        this.lastDecision = Object.freeze({ ok: false, status: 'rejected', kind: 'idle', actorId: u.id, reason });
        this._lastBotOutcomes.push({ actorId: u.id, turnId, ok: false, status: 'rejected', kind: 'idle', reason });
        return events;
      }
      if (policyFrame.paused === true) return events;
      this._handledTurnId = turnId;

      const simMs = this.battle.clock.simMs;
      const tactics = opts.tactics ?? this._tactics;
      const baseTelegraphs = Array.isArray(opts.telegraphs) ? opts.telegraphs : [];
      const stepFrame = {
        simMs,
        dtMs: 100,
        telegraphs: baseTelegraphs,
        revision: this.battle.epoch,
        turnBased: true,
        activeActorId: u.id,
        turnId,
        includeIdle: true,
        tactics,
      };
      const { enemies, telegraphs, callouts, proposals } = this.raid.step(stepFrame, this.battle, {
        turnBased: true,
        activeActorId: u.id,
        turnId,
        includeIdle: true,
        tactics,
        canSee,
        isWalkable,
      });
      const proposal = proposals.find(d => d.actorId === u.id) ?? null;
      const preferred = enemies.find(e => e.actorId === u.id)?.targetActorId ?? null;
      const actorSnap = this.battle.actor(u.id);
      const order = slot ? (this.raid.orders.get(slot.squadIndex) ?? null) : null;
      const allies = [];
      const foes = [];
      for (const v of engine.combatants.values()) {
        if (!v) continue;
        const snap = this.battle.actor(v.id);
        if (v.faction === u.faction) allies.push({ actor: snap, unit: v });
        else foes.push({ actor: snap, unit: v });
      }
      const species = this._speciesFor(u);
      const isolatedChooseIntent = this._resolveChooseIntent(opts, policyFrame.worldId);
      const decision = chooseCombatAction({
        actor: actorSnap,
        unit: u,
        catalog: this.battle.catalog,
        allies,
        enemies: foes,
        proposal,
        order,
        telegraphs,
        callouts,
        preferredTargetId: preferred,
        conditionState: this.conditionState,
        effective: this._effectiveFor(u.id),
        known: this._knownFor(u.id),
        frame: { ...policyFrame, simMs, revision: this.battle.epoch },
        budget: this.combat.getBudgetSnapshot(u.id),
        ready: (id, sid) => this.battle.ready(id, sid),
        effectiveCost: (id, skill) => this.battle.effectiveCost(id, skill),
        canSee,
        isWalkable,
        species,
        role: slot?.role ?? u.role,
        safePoints: opts.safePoints ?? null,
        escape: opts.escape ?? null,
        home: opts.home ?? null,
        regroup: opts.regroup ?? null,
        interruptWindow: opts.interruptWindow ?? null,
        tactics,
        turnBased: true,
        turnId,
        isActiveTurn: true,
        mode: this.battle.mode,
        paused: false,
        smartCasterFocus: Boolean(engine.difficultyConfig?.aiFocusSquishyCasters),
        roll: this._options.roll,
        boundary: 't:' + turnId,
        chooseIntent: isolatedChooseIntent,
      });
      this.lastDecision = decision;

      let outcome = { actorId: u.id, turnId, status: decision.status, kind: decision.kind, reason: decision.reason };
      let endReason = `host_bot_${decision.status}`;

      if (decision.status === 'no_target') {
        engine.checkEncounterEnd();
        this._lastBotOutcomes.push(outcome);
        if (!engine.inCombat) break;
      } else if (decision.status === 'move' && decision.destination) {
        if (isWalkable(decision.destination, u.id)) {
          const moved = this.battle.move(u.id, decision.destination);
          outcome = { ...outcome, ok: Boolean(moved.ok), moved };
        } else {
          outcome = { ...outcome, ok: false, status: 'rejected', kind: 'idle', reason: 'move_blocked' };
        }
        this._lastBotOutcomes.push(outcome);
      } else if (decision.status === 'action' && decision.action) {
        const preCheck = revalidateCombatAction({
          actor: this.battle.actor(u.id),
          unit: u,
          action: decision.action,
          catalog: this.battle.catalog,
          order,
          conditionState: this.conditionState,
          frame: policyFrame,
          getActor: tid => this.battle.actor(tid),
          getUnit: tid => this.combat.getCombatant(tid),
          ready: (id, sid) => this.battle.ready(id, sid),
          budget: this.combat.getBudgetSnapshot(u.id),
          effectiveCost: (id, skill) => this.battle.effectiveCost(id, skill),
          canSee,
          expectedController: slot?.controller ?? 'npc_ai',
          expectedControlRevision: actorSnap?.controlRevision,
          requireInRange: !decision.destination,
          requireActiveTurn: true,
          activeActorId: u.id,
          species,
        });
        if (!preCheck.ok) {
          outcome = { actorId: u.id, turnId, ok: false, status: 'rejected', kind: 'idle', reason: preCheck.reason };
          endReason = 'host_bot_rejected';
        } else {
          let canExecute = true;
          let moved = null;
          if (decision.destination) {
            moved = isWalkable(decision.destination, u.id)
              ? this.battle.move(u.id, decision.destination)
              : { ok: false, code: 'MOVE_BLOCKED' };
            if (!moved.ok) {
              canExecute = false;
              outcome = { actorId: u.id, turnId, ok: false, status: 'rejected', kind: 'idle', reason: moved.code ?? 'move_failed', moved };
              endReason = 'host_bot_rejected';
            } else {
              const postCheck = revalidateCombatAction({
                actor: this.battle.actor(u.id),
                unit: this.combat.getCombatant(u.id),
                action: decision.action,
                catalog: this.battle.catalog,
                order,
                conditionState: this.conditionState,
                frame: policyFrame,
                getActor: tid => this.battle.actor(tid),
                getUnit: tid => this.combat.getCombatant(tid),
                ready: (id, sid) => this.battle.ready(id, sid),
                budget: this.combat.getBudgetSnapshot(u.id),
                effectiveCost: (id, skill) => this.battle.effectiveCost(id, skill),
                canSee,
                expectedController: slot?.controller ?? 'npc_ai',
                expectedControlRevision: actorSnap?.controlRevision,
                requireInRange: true,
                requireActiveTurn: true,
                activeActorId: u.id,
                species,
              });
              if (!postCheck.ok) {
                canExecute = false;
                const movedOnly = postCheck.reason === 'out_of_range' || postCheck.reason === 'too_close';
                outcome = {
                  actorId: u.id,
                  turnId,
                  ok: movedOnly,
                  status: movedOnly ? 'move' : 'rejected',
                  kind: movedOnly ? 'move' : 'idle',
                  reason: movedOnly ? 'moved_toward_target' : postCheck.reason,
                  moved,
                };
              }
            }
          }
          if (canExecute) {
            const req = {
              commandId: this.battle.nextId(),
              actorId: u.id,
              skillId: decision.action.skillId,
              targetIds: [...(decision.action.targetIds ?? [])],
              targetPoint: decision.action.targetPoint ?? null,
              priority: decision.action.priority ?? 0,
              ...(decision.action.partId ? { partId: decision.action.partId } : {}),
            };
            const result = this.action(req);
            if (result.ok && Array.isArray(result.events)) events.push(...result.events);
            outcome = {
              actorId: u.id,
              turnId,
              ok: Boolean(result.ok),
              status: result.ok ? 'action' : 'rejected',
              kind: result.ok ? 'combat' : 'idle',
              reason: result.ok ? decision.reason : (result.code ?? 'action_rejected'),
              skillId: req.skillId,
              targetIds: req.targetIds,
              moved,
            };
          }
        }
        this._lastBotOutcomes.push(outcome);
      } else {
        this._lastBotOutcomes.push(outcome);
      }

      if (engine.inCombat) {
        const adv = this._advanceTurnOnceSafe(u.id, turnId, endReason);
        if (!adv?.advanced) break;
      }
      this.projection.project({
        entries: [],
        mode: this.battle.mode,
        simMs: this.battle.clock.simMs,
        round: engine.round,
        paused: this.battle.mode === 'ACTIVE_PAUSE',
      });
    }
    if (this.projection.state && this.projection.state.round < engine.round) {
      this.projection.project({
        entries: [],
        mode: this.battle.mode,
        simMs: this.battle.clock.simMs,
        round: engine.round,
        paused: this.battle.mode === 'ACTIVE_PAUSE',
      });
    }
    return events;
  }

  _resolveCombatantForRead(actorId, scope) {
    if (this._disposed) return fail('disposed');
    if (!this._started) return fail('encounter_not_started');
    if (!this.combat?.engine?.inCombat) return fail('encounter_inactive');
    if (this._readAuthority() !== 'host') return fail('not_host_authority');
    const parsedScope = parseReadScope(scope);
    if (!parsedScope.ok) return parsedScope;
    const s = parsedScope.value;
    if (s.encounterId !== undefined && (!isNonEmptyTrimmed(s.encounterId) || s.encounterId !== this._encounterId)) {
      return fail('stale_encounter');
    }
    if (
      s.raidEpoch !== undefined &&
      (!Number.isSafeInteger(s.raidEpoch) || s.raidEpoch < 0 || s.raidEpoch !== this._epoch)
    ) {
      return fail('stale_encounter');
    }
    const currentWorldId = this._readConfiguredWorldId();
    if (!this._worldId || !currentWorldId || this._worldId !== currentWorldId) {
      return fail('cross_world_identity');
    }
    if (s.worldId !== undefined && (!isNonEmptyTrimmed(s.worldId) || s.worldId !== currentWorldId)) {
      return fail('cross_world_identity');
    }
    if (!isNonEmptyTrimmed(actorId)) return fail('invalid_actor_id');
    if (isReservedActorId(actorId)) return fail('unauthorized_actor');
    if (!this._participants.has(actorId)) return fail('unknown_combatant');
    if (this._combatantsRef && this.combat.engine?.combatants !== this._combatantsRef) {
      return fail('stale_encounter');
    }
    const unit = this.combat.getCombatant?.(actorId) ?? null;
    if (!unit || unit.id !== actorId || unit !== this._participants.get(actorId)) {
      return fail('stale_encounter');
    }
    return { ok: true, unit, worldId: currentWorldId };
  }

  // Strictly read-only single-actor projection; never drains timelines via snapshot().
  readCombatRows(actorId, frame, scope = undefined) {
    const resolved = this._resolveCombatantForRead(actorId, scope);
    if (!resolved.ok) return resolved;
    if (!isPlainRecord(frame)) return fail('invalid_frame');
    const worldField = readOwnDataField(frame, 'worldId');
    if (!worldField.present || !worldField.valid || !isNonEmptyTrimmed(worldField.value)) {
      return fail('invalid_frame');
    }
    if (worldField.value !== resolved.worldId) return fail('cross_world_identity');
    const authField = readOwnDataField(frame, 'authority');
    if (authField.present) {
      if (!authField.valid) return fail('invalid_frame');
      if (authField.value === 'guest' || authField.value === 'solo') return fail('not_host_authority');
      if (authField.value !== 'host') return fail('invalid_frame');
    }
    return combatRows(resolved.unit, this.projection.state, frame);
  }

  // Minimal host-local descriptor without conditions, conditionState, or private NPC stats.
  readCombatant(actorId, scope = undefined) {
    const resolved = this._resolveCombatantForRead(actorId, scope);
    if (!resolved.ok) return null;
    const { unit } = resolved;
    const isParty = unit.faction === 'party';
    const isEnemy = unit.team === 'enemy' || unit.faction === 'enemy' || unit.faction === 'hostile';
    const pos = unit.position && typeof unit.position === 'object' ? unit.position : null;
    const x = typeof pos?.x === 'number' && Number.isFinite(pos.x) ? (pos.x === 0 ? 0 : pos.x) : 0;
    const y = typeof pos?.y === 'number' && Number.isFinite(pos.y) ? (pos.y === 0 ? 0 : pos.y) : 0;
    const z = typeof pos?.z === 'number' && Number.isFinite(pos.z) ? (pos.z === 0 ? 0 : pos.z) : 0;
    const hp = Number.isFinite(Number(unit.hp)) ? Math.max(0, Number(unit.hp)) : 0;
    const maxHp = Number.isFinite(Number(unit.maxHp)) ? Math.max(1, Number(unit.maxHp)) : Math.max(1, hp);
    const out = {
      id: unit.id,
      faction: isParty ? 'party' : isEnemy ? 'hostile' : 'neutral',
      isParty,
      hp: hp === 0 ? 0 : hp,
      maxHp,
      position: Object.freeze({ x, y, z }),
      floorId: Number.isInteger(unit.floorId) ? unit.floorId : 0,
      domainId: Number.isInteger(unit.domainId) ? unit.domainId : 0,
      isStealth:
        unit.isStealth === true ||
        unit.hidden === true ||
        unit.visible === false ||
        unit.occluded === true,
    };
    if (typeof unit.moveSpeedMeters === 'number' && Number.isFinite(unit.moveSpeedMeters)) {
      out.moveSpeedMeters = unit.moveSpeedMeters === 0 ? 0 : unit.moveSpeedMeters;
    }
    return Object.freeze(out);
  }

  // Settle the encounter at most once. Exact replay with the same commandId and
  // normalized payload returns the cached frozen settlement; conflicting or
  // repeated settlements with a different commandId are rejected.
  settle(request) {
    if (this._disposed) return fail('disposed');
    if (!this._started) return fail('encounter_not_started');
    if (this._readAuthority() !== 'host') return fail('not_host_authority');
    if (!isPlainRecord(request)) return fail('invalid_settlement');
    const keys = Reflect.ownKeys(request);
    const clean = Object.create(null);
    for (let i = 0; i < keys.length; i += 1) {
      const k = keys[i];
      if (typeof k !== 'string') return fail('invalid_field_key');
      if (DANGEROUS_KEYS.has(k)) return fail('dangerous_property');
      if (!SETTLE_KEYS.has(k)) return fail('unknown_field');
      const field = readOwnDataField(request, k);
      if (!field.valid) return fail('accessor_property');
      clean[k] = field.value;
    }
    if (!isNonEmptyTrimmed(clean.commandId) || clean.commandId.length > MAX_SETTLE_TEXT_LEN || DANGEROUS_KEYS.has(clean.commandId)) {
      return fail('invalid_command_id');
    }
    if (typeof clean.outcome !== 'string' || !VALID_SETTLE_OUTCOMES.has(clean.outcome)) {
      return fail('invalid_outcome');
    }
    const defeated = parseSettleIdList(clean.defeatedIds);
    if (!defeated.ok) return defeated;
    const escaped = parseSettleIdList(clean.escapedIds);
    if (!escaped.ok) return escaped;
    const survivors = parseSettleIdList(clean.survivorIds);
    if (!survivors.ok) return survivors;
    let reason = null;
    if (hasOwn(clean, 'reason') && clean.reason !== undefined && clean.reason !== null) {
      if (typeof clean.reason !== 'string' || clean.reason.length > MAX_SETTLE_TEXT_LEN) {
        return fail('invalid_settlement');
      }
      reason = clean.reason;
    }
    let nowMs = null;
    if (hasOwn(clean, 'nowMs') && clean.nowMs !== undefined && clean.nowMs !== null) {
      if (typeof clean.nowMs !== 'number' || !Number.isFinite(clean.nowMs) || clean.nowMs < 0) {
        return fail('invalid_settlement');
      }
      nowMs = clean.nowMs === 0 ? 0 : clean.nowMs;
    }
    const candidate = Object.freeze({
      ok: true,
      encounterId: this._encounterId,
      raidEpoch: this._epoch,
      worldId: this._worldId,
      commandId: clean.commandId,
      outcome: clean.outcome,
      defeatedIds: defeated.value,
      escapedIds: escaped.value,
      survivorIds: survivors.value,
      reason,
      nowMs,
    });
    if (this._settled) {
      if (this._settlement && this._settlement.commandId === candidate.commandId
          && JSON.stringify(this._settlement) === JSON.stringify(candidate)) {
        return Object.freeze({ ok: true, idempotent: true, settlement: this._settlement });
      }
      return fail('already_settled');
    }
    this._settled = true;
    this._settlement = candidate;
    return Object.freeze({ ok: true, idempotent: false, settlement: candidate });
  }

  snapshot() {
    return {seats:this.raid.roster.list(),timelines:this.timelines.splice(0)};
  }

  dispose() {
    this._disposed = true;
    this._started = false;
    this._settled = false;
    this._settlement = null;
    this._participants.clear();
    this._combatantsRef = null;
    this._handledTurnId = null;
    this._lastBotOutcomes = [];
    this.lastDecision = null;
    this.timelines.length = 0;
    this.projection.dispose();
    this.battle.dispose();
    this._worldId = null;
    this._options = {};
  }
}
