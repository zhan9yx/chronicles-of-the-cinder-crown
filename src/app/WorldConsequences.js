/**
 * @file src/app/WorldConsequences.js
 * Turn 18 idempotent world-consequence dispatcher (docs/UNIVERSAL_WORLD_FRAMEWORK_PLAN.md section 4.4).
 *
 * Exports:
 * - `createConsequences(ports)` -> `{ consume, snapshot, prepare, dispose }`
 * - `consequencePorts(game, options?)` -> live read-through port bundle for `createConsequences`
 *
 * Guarantees:
 * - Zero mutable module state, zero extra clocks, zero DOM/Three.js imports.
 * - Rejects malformed facts, getters, dangerous keys, guest authority, cross-world identities,
 *   cross-actor writes, conflicting payloads for the same `eventId`, and unmet `WorldSources` rules.
 * - Distinguishes already-credited yields (`credited: true`, read-only on inventory) from pending
 *   yields (`credited: false`, credited once via deterministic `commandId` with `INVENTORY_FULL` retry).
 * - Never auto-sells gathered items, never modifies legacy XP, and never shares private progress
 *   across actors.
 * - Emits NPC witness attribution strictly after explicit authorization on committed facts.
 * - Routes trades through `TransactionCoordinator`, rewards through `RewardGrantService` +
 *   `SeedRewards` claim keys (preserving `ClaimBoxService` overflow), and personal signals through
 *   `SeedQuestRuntimeAdapter` / `SignalWindow` with `gameHour = gameSec / 3600`.
 * - Partial failures (such as a failed reward grant after a committed trade) remain pending and
 *   retry with the exact same `claimKey` without re-executing the trade.
 * - Optional read-only `ports.onOutcome(outcome)` observer receives frozen, sanitized processing
 *   summaries for `consume` and `prepare().apply()/rollback()` without mutating results or state;
 *   observer exceptions are strictly isolated.
 */

import { worldRegistry } from '../content/world_registry/index.js';
import { computeDeterministicHash128, isValidIdentityId } from '../core/IdentityIds.js';
import { REWARD_CATEGORIES } from '../core/RewardCatalog.js';
import { resolveSeedReward, seedRewardCatalog, seedRewardClaimKey } from '../domain/quests/seed/SeedRewards.js';
import { eventFromWorldFact } from '../domain/quests/signals/QuestSignals.js';
import { resolveGrantAndClaimKeyScope } from '../domain/rewards/RewardGrantService.js';
import { worldFact } from '../domain/world/WorldContext.js';
import { verifyYieldSource, yieldCommandId } from '../domain/world/WorldSources.js';
import { localHub, weatherAt } from './SeedQuestTelemetry.js';

const DEFAULT_MAX_RECORDS = 4096;
const DEFAULT_MAX_PENDING = 256;
const MAX_JSON_DEPTH = 32;
const DIGEST_PATTERN = /^[a-f0-9]{32}$/;

const DANGEROUS_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const VALID_AUTHORITIES = new Set(['solo', 'host', 'guest']);
const CALL_OPTION_KEYS = new Set([
  'frame',
  'authority',
  'host',
  'witnesses',
  'authorized',
  'allowWitness',
  'passportId',
  'recipientPassportId',
  'targetPassport',
]);
const SNAPSHOT_KEYS = new Set(['version', 'worldId', 'revision', 'records']);
const RECORD_KEYS = new Set([
  'eventId',
  'digest',
  'status',
  'type',
  'actorId',
  'gameSec',
  'receiptClaimKey',
  'steps',
  'summary',
]);
const TRADE_ITEM_KEYS = new Set(['id', 'itemId', 'quantity', 'instanceId', 'quality']);
const WITNESS_FACT_TYPES = new Set([
  'crime.theft',
  'crime.trespass',
  'crime.majorCrime',
  'npc.assaulted',
  'npc.assault',
  'npc.theft',
  'npc.reconciled',
]);
const SIGNAL_FORWARD_TYPES = new Set([
  'meal.consumed',
  'facility.changed',
  'catch',
  'interact',
  'tended_stag',
  'combat/unit_defeated',
  'combat.unit_defeated',
  'trade.completed',
]);
const TERMINAL_REWARD_CODES = new Set([
  'WORLD_UNIQUE_ALREADY_CLAIMED',
  'REWARD_ALREADY_CLAIMED',
  'UNKNOWN_REWARD_DEFINITION',
  'POWER_BUDGET_VIOLATION',
  'REWARD_NOT_IN_WORLD_LOOT_SUBSET',
  'INVALID_REQUEST',
  'INVALID_WORLD_ID',
  'INVALID_PASSPORT_ID',
  'MISSING_REWARD_DEFINITION_ID',
  'MISSING_VERIFIED_SIGNATURE',
]);
const REJECT_TAG = Symbol('consequences_reject');

const hasOwn = (obj, key) => Object.prototype.hasOwnProperty.call(obj, key);
const fail = (reason, extra) => Object.freeze(extra ? { ok: false, reason, ...extra } : { ok: false, reason });
const isNonEmptyTrimmed = (value) => typeof value === 'string' && value.length > 0 && value.trim() === value;
const isPositiveSafeInt = (value) => typeof value === 'number' && Number.isSafeInteger(value) && value >= 1;
const isNonNegativeSafeInt = (value) => typeof value === 'number' && Number.isSafeInteger(value) && value >= 0;
const isNonNegativeFinite = (value) => typeof value === 'number' && Number.isFinite(value) && value >= 0;
const readPort = (value) => (typeof value === 'function' ? value() : value);

function compareCodePoint(a, b) {
  return a < b ? -1 : a > b ? 1 : 0;
}

function normalizeReason(code, fallback) {
  if (!isNonEmptyTrimmed(code)) return fallback;
  return code.trim().toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '') || fallback;
}

function isPlainRecord(value) {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) return false;
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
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

function readAllowedFields(input, allowedKeys, invalidReason) {
  if (!isPlainRecord(input)) return fail(invalidReason);
  const out = {};
  const keys = Reflect.ownKeys(input);
  for (let i = 0; i < keys.length; i += 1) {
    const key = keys[i];
    if (typeof key !== 'string') return fail(invalidReason);
    if (DANGEROUS_KEYS.has(key)) return fail('dangerous_property');
    if (!allowedKeys.has(key)) return fail('unknown_field');
    const desc = Object.getOwnPropertyDescriptor(input, key);
    if (!desc || !desc.enumerable || !hasOwn(desc, 'value')) return fail(invalidReason);
    out[key] = desc.value;
  }
  return out;
}

function copyOwnDataRecord(input) {
  if (!isPlainRecord(input)) return null;
  const out = {};
  const keys = Reflect.ownKeys(input);
  for (let i = 0; i < keys.length; i += 1) {
    const key = keys[i];
    if (typeof key !== 'string' || DANGEROUS_KEYS.has(key)) return null;
    const desc = Object.getOwnPropertyDescriptor(input, key);
    if (!desc || !desc.enumerable || !hasOwn(desc, 'value')) return null;
    out[key] = desc.value;
  }
  return out;
}

function clonePureJson(value, depth, seen) {
  if (value === null || typeof value === 'boolean' || typeof value === 'string') return value;
  if (typeof value === 'number') {
    if (!Number.isFinite(value)) return { [REJECT_TAG]: 'non_finite_number' };
    return value === 0 ? 0 : value;
  }
  if (typeof value !== 'object' || depth > MAX_JSON_DEPTH || seen.has(value)) {
    return { [REJECT_TAG]: 'invalid_snapshot' };
  }
  seen.add(value);
  try {
    if (Array.isArray(value)) {
      if (!isDensePlainArray(value)) return { [REJECT_TAG]: 'invalid_snapshot' };
      const arr = new Array(value.length);
      for (let i = 0; i < value.length; i += 1) {
        const cloned = clonePureJson(value[i], depth + 1, seen);
        if (cloned !== null && typeof cloned === 'object' && hasOwn(cloned, REJECT_TAG)) return cloned;
        arr[i] = cloned;
      }
      return arr;
    }
    if (!isPlainRecord(value)) return { [REJECT_TAG]: 'invalid_snapshot' };
    const keys = Reflect.ownKeys(value);
    const out = {};
    for (let i = 0; i < keys.length; i += 1) {
      const key = keys[i];
      if (typeof key !== 'string' || DANGEROUS_KEYS.has(key)) return { [REJECT_TAG]: 'dangerous_property' };
      const desc = Object.getOwnPropertyDescriptor(value, key);
      if (!desc || !desc.enumerable || !hasOwn(desc, 'value')) return { [REJECT_TAG]: 'invalid_snapshot' };
      const cloned = clonePureJson(desc.value, depth + 1, seen);
      if (cloned !== null && typeof cloned === 'object' && hasOwn(cloned, REJECT_TAG)) return cloned;
      out[key] = cloned;
    }
    return out;
  } finally {
    seen.delete(value);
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

function parseCanonicalSubjectKey(raw) {
  if (typeof raw !== 'string' || raw.length < 7 || raw[0] !== '[' || raw[raw.length - 1] !== ']') return null;
  let parts;
  try {
    parts = JSON.parse(raw);
  } catch {
    return null;
  }
  if (!Array.isArray(parts) || parts.length !== 3 || JSON.stringify(parts) !== raw) return null;
  const [worldId, kind, id] = parts;
  if (!isNonEmptyTrimmed(worldId) || !isNonEmptyTrimmed(kind) || !isNonEmptyTrimmed(id)) return null;
  return { worldId, kind, id };
}

function decodeSiteTupleId(encoded) {
  if (typeof encoded !== 'string' || encoded.length < 2 || encoded[0] !== '[' || encoded[encoded.length - 1] !== ']') {
    return null;
  }
  let parts;
  try {
    parts = JSON.parse(encoded);
  } catch {
    return null;
  }
  if (!Array.isArray(parts) || parts.length !== 5 || JSON.stringify(parts) !== encoded) return null;
  const [generatorVersion, domainId, floorId, regionId, siteId] = parts;
  if (
    !isPositiveSafeInt(generatorVersion) ||
    !Number.isSafeInteger(domainId) ||
    !Number.isSafeInteger(floorId) ||
    !isNonEmptyTrimmed(regionId) ||
    !isNonEmptyTrimmed(siteId)
  ) {
    return null;
  }
  return siteId;
}

function parsePortIdPair(encoded) {
  if (typeof encoded !== 'string' || encoded.length < 5 || encoded[0] !== '[' || encoded[encoded.length - 1] !== ']') {
    return null;
  }
  let parts;
  try {
    parts = JSON.parse(encoded);
  } catch {
    return null;
  }
  if (!Array.isArray(parts) || parts.length !== 2 || JSON.stringify(parts) !== encoded) return null;
  const [hostId, portId] = parts;
  if (!isNonEmptyTrimmed(hostId) || !isNonEmptyTrimmed(portId)) return null;
  return { hostId, portId };
}

function validatePortMatch(parsedPort, hostId, portId, keyReason) {
  const pair = parsePortIdPair(parsedPort.id);
  if (!pair) return fail(keyReason);
  if (pair.hostId !== hostId) return fail('host_mismatch');
  if (pair.portId !== portId) return fail('port_mismatch');
  return { ok: true };
}

function validateSiteMatch(parsedSite, siteId) {
  const tupleSiteId = decodeSiteTupleId(parsedSite.id);
  if (siteId !== parsedSite.id && (!tupleSiteId || siteId !== tupleSiteId)) {
    return fail('site_mismatch');
  }
  return { ok: true };
}

function validatePortOperation(parsedSource, parsedTarget, actorId, hostId, portId) {
  if (!parsedSource || parsedSource.kind !== 'actor') return fail('invalid_direction');
  if (parsedSource.id !== actorId) return fail('actor_mismatch');
  if (!parsedTarget || parsedTarget.kind !== 'port') return fail('invalid_direction');
  return validatePortMatch(parsedTarget, hostId, portId, 'invalid_target_key');
}

function isActorMatch(ownerId, actorId, resolvedPassportId) {
  if (!isNonEmptyTrimmed(ownerId)) return false;
  if (ownerId === actorId) return true;
  return Boolean(resolvedPassportId && ownerId === resolvedPassportId);
}

function parseTradeItems(rawItems) {
  if (!isDensePlainArray(rawItems) || rawItems.length === 0) return fail('invalid_trade_items');
  const out = [];
  for (let i = 0; i < rawItems.length; i += 1) {
    const row = readAllowedFields(rawItems[i], TRADE_ITEM_KEYS, 'invalid_trade_items');
    if (row.ok === false) return fail('invalid_trade_items');
    const id = row.id !== undefined ? row.id : row.itemId;
    if (!isNonEmptyTrimmed(id)) return fail('invalid_trade_items');
    if (row.id !== undefined && row.itemId !== undefined && row.id !== row.itemId) return fail('invalid_trade_items');
    const quantity = row.quantity;
    if (!isPositiveSafeInt(quantity)) return fail('invalid_trade_items');
    let instanceId;
    if (row.instanceId !== undefined) {
      if (!isNonEmptyTrimmed(row.instanceId) || quantity !== 1) return fail('invalid_trade_items');
      instanceId = row.instanceId;
    }
    let quality;
    if (row.quality !== undefined) {
      if (!isNonEmptyTrimmed(row.quality)) return fail('invalid_trade_items');
      quality = row.quality;
    }
    out.push({
      id,
      quantity,
      ...(instanceId !== undefined ? { instanceId } : {}),
      ...(quality !== undefined ? { quality } : {}),
    });
  }
  return out;
}

function deriveYieldClaimKey(worldId, actorId, passportId, eventId) {
  if (isValidIdentityId(worldId, 'world') && isValidIdentityId(passportId, 'passport')) {
    return seedRewardClaimKey({
      worldId,
      opportunityId: eventId,
      stageId: 'yield',
      rewardSlotId: 'yield',
      scope: 'passport',
      beneficiaryId: passportId,
    });
  }
  return 'clm_yield_' + computeDeterministicHash128(JSON.stringify([worldId ?? 'local', actorId, eventId])).slice(0, 24);
}

function resolveDispatchQuestTypes(stageDef, stageProgress, factType) {
  const types = new Set();
  const normFact = factType.toLowerCase();
  const isYield = factType === 'resource.gathered' || factType === 'world.yield_collected';
  const isKill = factType === 'combat/unit_defeated' || factType === 'combat.unit_defeated';
  for (let i = 0; i < stageDef.objectives.length; i += 1) {
    const obj = stageDef.objectives[i];
    const prog = stageProgress?.[obj.id];
    if (prog?.completed) continue;
    // SeedQuest stages are strictly progressed by QuestWorldBinder choices/combat.
    if (typeof obj.rawEventType === 'string' && obj.rawEventType.startsWith('seed/')) continue;
    if (obj.rawEventType) {
      if (obj.rawEventType === factType) types.add(factType);
      continue;
    }
    if (isYield && obj.type === 'pickup') {
      types.add('pickup');
      continue;
    }
    if (isKill && obj.type === 'kill') {
      types.add('combat/unit_defeated');
      continue;
    }
    if (factType === 'interact' && obj.type === 'interact') {
      types.add('interact');
      continue;
    }
    if (obj.type === 'custom' &&
        (obj.id.toLowerCase() === normFact || obj.targetId.toLowerCase() === normFact)) {
      types.add(factType);
    }
  }
  return Array.from(types).sort(compareCodePoint);
}

function buildQuestPayload(questId, clean, extra) {
  const p = clean.payload;
  const out = { questId };
  if (extra?.itemId) {
    out.itemId = extra.itemId;
    out.targetId = extra.itemId;
  } else if (isNonEmptyTrimmed(p.targetId)) {
    out.targetId = p.targetId;
  } else if (isNonEmptyTrimmed(p.locationId)) {
    out.targetId = p.locationId;
    out.locationId = p.locationId;
  } else if (isNonEmptyTrimmed(p.portId)) {
    out.targetId = p.portId;
    out.portId = p.portId;
  } else if (isNonEmptyTrimmed(p.recipeId)) {
    out.targetId = p.recipeId;
  }
  if (extra?.cardId) {
    out.cardId = extra.cardId;
    if (extra.cardId !== extra.itemId) out.tags = [extra.cardId];
  }
  if (extra?.quantity !== undefined) {
    out.quantity = extra.quantity;
    out.count = extra.quantity;
  }
  if (isNonEmptyTrimmed(p.siteId)) out.siteId = p.siteId;
  if (isNonEmptyTrimmed(p.via)) out.via = p.via;
  if (isNonEmptyTrimmed(p.speciesId)) out.speciesId = p.speciesId;
  if (isNonEmptyTrimmed(p.archetypeId)) out.archetypeId = p.archetypeId;
  if (isNonEmptyTrimmed(p.enemyId)) out.enemyId = p.enemyId;
  return out;
}

/**
 * Builds a live, read-through ports object connecting `createConsequences` to an active
 * `game` session without retaining stale service instances across save/restore or room swaps.
 *
 * @param {object} game
 * @param {object} [options]
 */
export function consequencePorts(game, options = {}) {
  if (game === null || typeof game !== 'object') {
    throw new TypeError('consequencePorts requires a game object');
  }
  if (options !== undefined && !isPlainRecord(options)) {
    throw new TypeError('consequencePorts options must be a plain object');
  }
  const opts = options ?? {};
  const onOutcomeDesc = Object.getOwnPropertyDescriptor(opts, 'onOutcome');
  let onOutcome = null;
  if (onOutcomeDesc !== undefined) {
    if (!onOutcomeDesc.enumerable || !hasOwn(onOutcomeDesc, 'value') ||
        (onOutcomeDesc.value !== undefined && typeof onOutcomeDesc.value !== 'function')) {
      throw new TypeError('consequencePorts onOutcome must be a function');
    }
    onOutcome = onOutcomeDesc.value ?? null;
  }

  return Object.freeze({
    worldId: () => opts.worldId ?? game.activeWorldId ?? game.worldRarityBudgetManager?.worldId ?? null,
    authority: () => {
      if (opts.authority !== undefined) return opts.authority;
      const room = game.multiplayerRuntime?.session;
      if (room?.roomId) return room.role === 'host' ? 'host' : 'guest';
      return 'solo';
    },
    ...(opts.ownerActorId !== undefined ? { ownerActorId: opts.ownerActorId } : {}),
    inventory: () => game.inventoryService ?? null,
    ledger: () => game.economyLedger ?? game.transactionCoordinator?.ledger ?? null,
    transactions: () => game.transactionCoordinator ?? null,
    quests: () => game.questService ?? null,
    rewards: () => game.rewardGrantService ?? null,
    claimBox: () => game.claimBoxService ?? game.rewardGrantService?.claimBoxService ?? null,
    seedRuntime: () => game.seedQuestRuntime ?? null,
    ...(typeof opts.seedRuntimeFor === 'function' ? { seedRuntimeFor: opts.seedRuntimeFor } : {}),
    ...(opts.signals !== undefined ? { signals: opts.signals } : {}),
    ...(opts.signalWindow !== undefined ? { signalWindow: opts.signalWindow } : {}),
    bindings: () => opts.bindings ?? game.atomicWorld?.bindings ?? null,
    ...(typeof opts.itemsForCard === 'function' ? { itemsForCard: opts.itemsForCard } : {}),
    registry: () => opts.registry ?? game.atomicWorld?.options?.registry ?? worldRegistry,
    ...(opts.verifySource !== undefined ? { verifySource: opts.verifySource } : {}),
    ...(typeof opts.resolveSource === 'function' ? { resolveSource: opts.resolveSource } : {}),
    witness: () => opts.witness ?? game.unifiedWorld?.residents?.witness ?? null,
    witnessesFor: (fact) => {
      if (typeof opts.witnessesFor === 'function') return opts.witnessesFor(fact);
      const origin = fact?.payload?.origin;
      if (origin && typeof game.worldPorts?.atomic?.witnessesFor === 'function') {
        const found = game.worldPorts.atomic.witnessesFor(origin);
        return Array.isArray(found) ? found : [];
      }
      const residents = game.unifiedWorld?.residents;
      if (!(residents?.visible instanceof Map)) return [];
      const out = [];
      for (const entity of residents.visible.values()) {
        if (!entity?.mesh?.position || entity.removed) continue;
        out.push({
          actorId: entity.id,
          pos: entity.mesh.position,
          factionId: residents.brain?.get?.(entity.id)?.factionId ?? entity.factionId,
          isGuard: entity.isGuard === true,
          alive: entity.alive !== false,
          courage: entity.courage,
          willReport: entity.willReport,
        });
      }
      return out;
    },
    authorizeWitness: (fact, callOpts) => {
      if (typeof opts.authorizeWitness === 'function') return opts.authorizeWitness(fact, callOpts) === true;
      if (typeof game.worldPorts?.authorizeWitness === 'function') {
        return game.worldPorts.authorizeWitness(fact, callOpts) === true;
      }
      return false;
    },
    passportForActor: (actorId) => {
      if (typeof opts.passportForActor === 'function') return opts.passportForActor(actorId);
      if (isValidIdentityId(actorId, 'passport')) return actorId;
      const activePassport = game._resolveActiveOwnerPassportId?.() ?? game.seedQuestRuntime?.passportId ?? null;
      const leadId = Array.isArray(game.party) ? game.party[0]?.id ?? null : null;
      if (activePassport && leadId && actorId === leadId) return activePassport;
      return null;
    },
    passportRecordFor: (passportId) => {
      if (typeof opts.passportRecordFor === 'function') return opts.passportRecordFor(passportId);
      const active = game._getActivePassportRecord?.();
      if (active && active.passportId === passportId) return active;
      return game.rewardGrantService?.getPassport?.(passportId) ?? null;
    },
    signalHost: (fact, callOpts) => {
      const host = {};
      if (typeof game._getActiveV18WeatherId === 'function') host.weather = weatherAt(game);
      const activePassport = game._resolveActiveOwnerPassportId?.() ?? game.seedQuestRuntime?.passportId ?? null;
      const party = Array.isArray(game.party) ? game.party : [];
      let hero = party.find((unit) => unit && (unit.actorId ?? unit.id) === fact.actorId) ?? null;
      if (!hero && activePassport && fact.actorId === activePassport) hero = party[0] ?? null;
      if (hero?.position && game.worldDirector?.macroGraph) {
        const hub = localHub(game.worldDirector, hero.position);
        host.regionId = hub?.hubId ?? 'wilderness';
      }
      if (typeof opts.signalHost === 'function') {
        const extra = copyOwnDataRecord(opts.signalHost(fact, callOpts));
        if (extra) Object.assign(host, extra);
      }
      return host;
    },
    ...(typeof opts.authorize === 'function' ? { authorize: opts.authorize } : {}),
    ...(typeof opts.authorizeTrade === 'function' ? { authorizeTrade: opts.authorizeTrade } : {}),
    ...(typeof opts.allowSharedQuestProgress === 'function'
      ? { allowSharedQuestProgress: opts.allowSharedQuestProgress }
      : {}),
    ...(typeof opts.isYieldClaimed === 'function' ? { isYieldClaimed: opts.isYieldClaimed } : {}),
    refreshJournal: () => {
      if (typeof opts.refreshJournal === 'function') {
        opts.refreshJournal();
        return;
      }
      const runtime = game.seedQuestRuntime;
      if (runtime && typeof game.hud?.updateQuestTracker === 'function') {
        game.hud.updateQuestTracker(runtime.getTrackedQuestHud?.());
      }
    },
    ...(onOutcome !== null ? { onOutcome } : {}),
    ...(opts.maxRecords !== undefined ? { maxRecords: opts.maxRecords } : {}),
    ...(opts.maxPending !== undefined ? { maxPending: opts.maxPending } : {}),
  });
}

/**
 * Creates the idempotent Turn 18 consequence consumer bound to authoritative ports.
 *
 * @param {object} [ports={}]
 * @returns {Readonly<{
 *   consume: (fact: object, options?: object) => Readonly<object>,
 *   snapshot: () => object,
 *   prepare: (snap: object) => Readonly<{ apply: () => void, rollback: () => void }> | Readonly<{ ok: false, reason: string }>,
 *   dispose: () => void
 * }>}
 */
export function createConsequences(ports = {}) {
  if (ports === null || typeof ports !== 'object' || Array.isArray(ports)) {
    throw new TypeError('createConsequences requires a ports object');
  }
  const maxRecords = ports.maxRecords === undefined ? DEFAULT_MAX_RECORDS : ports.maxRecords;
  const maxPending = ports.maxPending === undefined ? DEFAULT_MAX_PENDING : ports.maxPending;
  if (!isPositiveSafeInt(maxRecords)) throw new RangeError('Invalid maxRecords');
  if (!isPositiveSafeInt(maxPending) || maxPending > maxRecords) throw new RangeError('Invalid maxPending');
  const onOutcomeDesc = Object.getOwnPropertyDescriptor(ports, 'onOutcome');
  let onOutcome = null;
  if (onOutcomeDesc !== undefined) {
    if (!onOutcomeDesc.enumerable || !hasOwn(onOutcomeDesc, 'value') ||
        (onOutcomeDesc.value !== undefined && typeof onOutcomeDesc.value !== 'function')) {
      throw new TypeError('Invalid onOutcome');
    }
    onOutcome = onOutcomeDesc.value ?? null;
  }

  /** @type {Map<string, { eventId: string, digest: string, status: 'settled' | 'pending', type: string, actorId: string, gameSec: number, receiptClaimKey: string | null, steps: object, summary: object | null }>} */
  let records = new Map();
  /** @type {Map<string, string>} receiptClaimKey -> eventId */
  let claimedReceipts = new Map();
  /** @type {Set<string>} eventIds loaded via prepare().apply() (not serialized) */
  let restoredIds = new Set();
  let activeMeta = null;
  let revision = 0;
  let busy = false;
  let disposed = false;

  function emitOutcome(info) {
    if (!onOutcome || !info) return;
    try {
      onOutcome(info);
    } catch {
      // Observer failures must never affect consequence results or authoritative state.
    }
  }

  function safeOwnString(obj, key) {
    if (!obj || typeof obj !== 'object') return null;
    const desc = Object.getOwnPropertyDescriptor(obj, key);
    if (!desc || !desc.enumerable || !hasOwn(desc, 'value')) return null;
    return isNonEmptyTrimmed(desc.value) ? desc.value : null;
  }

  function extractOutcomeFrame(callFrame) {
    if (!callFrame) return null;
    const tick = isNonNegativeSafeInt(callFrame.tick) ? (callFrame.tick === 0 ? 0 : callFrame.tick) : null;
    const gameSec = isNonNegativeFinite(callFrame.gameSec) ? (callFrame.gameSec === 0 ? 0 : callFrame.gameSec) : null;
    const simMs = isNonNegativeFinite(callFrame.simMs) ? (callFrame.simMs === 0 ? 0 : callFrame.simMs) : null;
    const round = isNonNegativeSafeInt(callFrame.round) ? (callFrame.round === 0 ? 0 : callFrame.round) : null;
    const authority = typeof callFrame.authority === 'string' && VALID_AUTHORITIES.has(callFrame.authority)
      ? callFrame.authority
      : null;
    const worldId = isNonEmptyTrimmed(callFrame.worldId) ? callFrame.worldId : null;
    return Object.freeze({ tick, gameSec, simMs, round, authority, worldId });
  }

  function buildOutcomeReport(meta, result) {
    const ok = result !== null && typeof result === 'object' && result.ok === true;
    const duplicate = ok && result.duplicate === true;
    const ignored = ok && result.ignored === true;
    const reason = (!ok || ignored) && isNonEmptyTrimmed(result?.reason) ? result.reason : null;
    const code = isNonEmptyTrimmed(result?.code) ? result.code : null;
    let status;
    if (ok) {
      status = duplicate ? 'duplicate' : (ignored ? 'ignored' : 'settled');
    } else if (reason === 'conflicting_event_payload' || reason === 'already_claimed') {
      status = 'conflict';
    } else if (meta.savedPending || result?.pending === true) {
      status = 'pending';
    } else {
      status = 'rejected';
    }

    const commandId = (
      (isNonEmptyTrimmed(result?.credit?.commandId) ? result.credit.commandId : null) ??
      (isNonEmptyTrimmed(result?.trade?.commandId) ? result.trade.commandId : null) ??
      (isNonEmptyTrimmed(result?.turnIn?.commandId) ? result.turnIn.commandId : null) ??
      (isNonEmptyTrimmed(result?.commandId) ? result.commandId : null) ??
      meta.commandId
    );
    const receiptId = (
      (isNonEmptyTrimmed(result?.reward?.receiptId) ? result.reward.receiptId : null) ??
      (isNonEmptyTrimmed(result?.trade?.transactionId) ? result.trade.transactionId : null) ??
      (isNonEmptyTrimmed(result?.claim?.claimEntryId) ? result.claim.claimEntryId : null) ??
      (Array.isArray(result?.turnIn?.rewardReceiptIds) && isNonEmptyTrimmed(result.turnIn.rewardReceiptIds[0])
        ? result.turnIn.rewardReceiptIds[0]
        : null) ??
      null
    );
    const claimKey = (
      (isNonEmptyTrimmed(result?.reward?.claimKey) ? result.reward.claimKey : null) ??
      (isNonEmptyTrimmed(result?.credit?.claimKey) ? result.credit.claimKey : null) ??
      (isNonEmptyTrimmed(result?.claim?.claimKey) ? result.claim.claimKey : null) ??
      (isNonEmptyTrimmed(result?.claimKey) ? result.claimKey : null) ??
      (Array.isArray(result?.turnIn?.claimKeys) && isNonEmptyTrimmed(result.turnIn.claimKeys[0])
        ? result.turnIn.claimKeys[0]
        : null) ??
      meta.claimKey
    );
    const creditStatus = isNonEmptyTrimmed(result?.credit?.status) ? result.credit.status : null;
    const tradeStatus = result?.trade ? (result.trade.ok === true ? 'committed' : 'failed') : null;
    const rewardStatus = result?.reward ? (result.reward.ok === true ? 'granted' : 'failed') : null;
    const deliveryTarget = (
      (isNonEmptyTrimmed(result?.reward?.deliveryTarget) ? result.reward.deliveryTarget : null) ??
      (isNonEmptyTrimmed(result?.credit?.deliveryTarget) ? result.credit.deliveryTarget : null) ??
      null
    );
    const cardId = isNonEmptyTrimmed(result?.cardId) ? result.cardId : null;
    const itemId = isNonEmptyTrimmed(result?.itemId)
      ? result.itemId
      : (isNonEmptyTrimmed(result?.credit?.itemId) ? result.credit.itemId : null);
    const quantity = isPositiveSafeInt(result?.quantity)
      ? result.quantity
      : (isPositiveSafeInt(result?.credit?.quantity) ? result.credit.quantity : null);
    const witnessObserved = Boolean(result?.witness?.observed);
    const witnessCount = Array.isArray(result?.witness?.witnessIds) ? result.witness.witnessIds.length : 0;
    const matchedQuestCount = Array.isArray(result?.quests?.matchedQuestIds) ? result.quests.matchedQuestIds.length : 0;
    const signalRecorded = Boolean(result?.signals?.recorded);
    const parentEventId = meta.priorClaimEventId ?? meta.parentEventId;
    const parentReceiptId = meta.parentReceiptId;

    // Canonical outcome digest omits attempt-only flags so a settled record and its
    // idempotent duplicate share the same digest without copying wallets or payloads.
    const digestBasis = {
      cardId,
      claimKey,
      code,
      commandId,
      creditStatus,
      deliveryTarget,
      eventDigest: meta.digest,
      eventId: meta.eventId,
      itemId,
      matchedQuestCount,
      ok,
      quantity,
      reason,
      receiptId,
      rewardStatus,
      signalRecorded,
      status: duplicate ? 'settled' : status,
      tradeStatus,
      type: meta.type,
      witnessCount,
      witnessObserved,
    };
    const resultDigest = computeDeterministicHash128(JSON.stringify(digestBasis));

    return Object.freeze({
      kind: 'consequence',
      status,
      ok,
      applied: ok && result.applied === true,
      duplicate,
      idempotentReplay: ok && result.idempotentReplay === true,
      retried: Boolean(meta.retried || (ok && result.retried === true)),
      recovered: meta.wasRestored,
      pending: status === 'pending',
      retryable: !ok && result?.retryable === true,
      ignored,
      reason,
      code,
      eventId: meta.eventId,
      type: meta.type,
      actorId: meta.actorId,
      sourceKey: meta.sourceKey,
      targetKey: meta.targetKey,
      gameSec: meta.gameSec,
      worldId: meta.worldId,
      authority: meta.authority,
      frame: meta.frame,
      eventDigest: meta.digest,
      priorDigest: meta.priorDigest,
      parentEventId,
      parentReceiptId,
      commandId,
      receiptId,
      claimKey,
      receiptClaimKey: meta.receiptClaimKey,
      creditStatus,
      tradeStatus,
      rewardStatus,
      deliveryTarget,
      cardId,
      itemId,
      quantity,
      witnessObserved,
      witnessCount,
      matchedQuestCount,
      signalRecorded,
      revision,
      previousRevision: meta.previousRevision,
      evictedCount: meta.evictedCount,
      resultDigest,
    });
  }

  function countPending() {
    let count = 0;
    for (const rec of records.values()) {
      if (rec.status === 'pending') count += 1;
    }
    return count;
  }

  function evictSettledIfNeeded() {
    while (records.size > maxRecords) {
      let evicted = false;
      for (const [key, rec] of records.entries()) {
        if (rec.status === 'settled') {
          records.delete(key);
          restoredIds.delete(key);
          if (rec.receiptClaimKey && claimedReceipts.get(rec.receiptClaimKey) === key) {
            claimedReceipts.delete(rec.receiptClaimKey);
          }
          if (activeMeta) activeMeta.evictedCount += 1;
          evicted = true;
          break;
        }
      }
      if (!evicted) break;
    }
  }

  function savePending(clean, digest, steps, receiptClaimKey = null) {
    const existing = records.get(clean.eventId);
    if (!existing && countPending() >= maxPending) return fail('pending_queue_full');
    const entry = {
      eventId: clean.eventId,
      digest,
      status: 'pending',
      type: clean.type,
      actorId: clean.actorId,
      gameSec: clean.gameSec,
      receiptClaimKey,
      steps: structuredClone(steps),
      summary: null,
    };
    records.set(clean.eventId, entry);
    if (receiptClaimKey && steps.credit?.status && steps.credit.status !== 'failed') {
      claimedReceipts.set(receiptClaimKey, clean.eventId);
    }
    evictSettledIfNeeded();
    if (activeMeta) {
      activeMeta.savedPending = true;
      if (receiptClaimKey) activeMeta.receiptClaimKey = receiptClaimKey;
    }
    revision += 1;
    return { ok: true };
  }

  function commitSettled(clean, digest, steps, summary, receiptClaimKey = null) {
    const plainSummary = clonePureJson(summary, 0, new Set());
    if (plainSummary !== null && typeof plainSummary === 'object' && hasOwn(plainSummary, REJECT_TAG)) {
      throw new TypeError('Non-serializable consequence summary');
    }
    const entry = {
      eventId: clean.eventId,
      digest,
      status: 'settled',
      type: clean.type,
      actorId: clean.actorId,
      gameSec: clean.gameSec,
      receiptClaimKey,
      steps: structuredClone(steps),
      summary: plainSummary,
    };
    records.set(clean.eventId, entry);
    restoredIds.delete(clean.eventId);
    if (receiptClaimKey) claimedReceipts.set(receiptClaimKey, clean.eventId);
    if (activeMeta && receiptClaimKey) activeMeta.receiptClaimKey = receiptClaimKey;
    evictSettledIfNeeded();
    revision += 1;
    return deepFreeze(structuredClone(plainSummary));
  }

  function getItemsForCard() {
    if (typeof ports.itemsForCard === 'function') return ports.itemsForCard;
    const bindings = readPort(ports.bindings);
    return typeof bindings?.itemsForCard === 'function' ? bindings.itemsForCard : null;
  }

  function resolvePassportId(actorId, callOpts) {
    let mapped = null;
    if (typeof ports.passportForActor === 'function') {
      try {
        const res = ports.passportForActor(actorId);
        if (isNonEmptyTrimmed(res)) mapped = res;
      } catch {
        mapped = null;
      }
    } else if (isValidIdentityId(actorId, 'passport')) {
      mapped = actorId;
    }
    const explicit = callOpts?.recipientPassportId ?? callOpts?.passportId;
    if (explicit !== undefined) {
      if (!isNonEmptyTrimmed(explicit)) return fail('invalid_passport_id');
      if (!isActorMatch(explicit, actorId, mapped)) return fail('actor_mismatch');
      return explicit;
    }
    return mapped;
  }

  function resolvePassportRecord(passportId, callOpts) {
    if (!passportId) return undefined;
    if (callOpts?.targetPassport && isPlainRecord(callOpts.targetPassport)) {
      if (callOpts.targetPassport.passportId !== passportId) return fail('actor_mismatch');
      return callOpts.targetPassport;
    }
    if (typeof ports.passportRecordFor === 'function') {
      try {
        const rec = ports.passportRecordFor(passportId);
        if (rec && rec.passportId && rec.passportId !== passportId) return undefined;
        return rec ?? undefined;
      } catch {
        return undefined;
      }
    }
    const rewards = readPort(ports.rewards);
    return rewards?.getPassport?.(passportId) ?? undefined;
  }

  function isWitnessAuthorized(clean, callOpts) {
    if (callOpts?.allowWitness === false) return false;
    if (typeof ports.authorizeWitness === 'function') {
      try {
        return ports.authorizeWitness(clean, callOpts) === true;
      } catch {
        return false;
      }
    }
    return callOpts?.authorized === true;
  }

  function runWitness(clean, callOpts, steps) {
    if (steps.witness) return { ok: true, result: steps.witness };
    const witness = readPort(ports.witness);
    if (!witness || typeof witness.observe !== 'function') return fail('missing_witness');
    let witnesses = [];
    if (callOpts?.witnesses !== undefined) {
      if (!Array.isArray(callOpts.witnesses)) return fail('invalid_options');
      witnesses = callOpts.witnesses;
    } else if (typeof ports.witnessesFor === 'function') {
      try {
        const found = ports.witnessesFor(clean);
        if (Array.isArray(found)) witnesses = found;
      } catch {
        witnesses = [];
      }
    }
    const event = {
      eventId: clean.eventId,
      type: clean.type,
      actorId: clean.actorId,
      payload: { ...clean.payload },
    };
    const observed = witness.observe(event, witnesses);
    const out = {
      observed: true,
      witnessIds: Array.isArray(observed?.witnessIds) ? [...observed.witnessIds] : [],
      stance: observed?.stance ?? 'NEUTRAL',
      reportId: observed?.reportId ?? null,
    };
    steps.witness = out;
    return { ok: true, result: out };
  }

  function buildSignalHost(clean, callOpts) {
    const merged = {};
    if (typeof ports.signalHost === 'function') {
      try {
        const fromPort = copyOwnDataRecord(ports.signalHost(clean, callOpts));
        if (fromPort) Object.assign(merged, fromPort);
      } catch {
        // Ignore non-fatal telemetry lookup failure; explicit host fields still apply.
      }
    }
    if (callOpts?.host !== undefined) {
      const fromCall = copyOwnDataRecord(callOpts.host);
      if (!fromCall) return fail('invalid_context');
      Object.assign(merged, fromCall);
    }
    return merged;
  }

  function runSignals(clean, resolvedPassportId, callOpts, steps) {
    if (steps.signals) return { ok: true, result: steps.signals };
    const host = buildSignalHost(clean, callOpts);
    if (host.ok === false) return host;
    if (hasOwn(host, 'actorId') && host.actorId !== undefined &&
        !isActorMatch(host.actorId, clean.actorId, resolvedPassportId)) {
      const skipped = { status: 'skipped', reason: 'actor_mismatch', recorded: false, hooks: [] };
      steps.signals = skipped;
      return { ok: true, result: skipped };
    }

    let runtime = null;
    if (typeof ports.seedRuntimeFor === 'function') {
      try {
        runtime = ports.seedRuntimeFor(clean.actorId, resolvedPassportId) ?? null;
      } catch {
        runtime = null;
      }
    } else {
      runtime = readPort(ports.seedRuntime) ?? null;
    }

    if (runtime) {
      if (runtime.passportId !== undefined &&
          !isActorMatch(runtime.passportId, clean.actorId, resolvedPassportId)) {
        const skipped = { status: 'skipped', reason: 'actor_mismatch', recorded: false, hooks: [] };
        steps.signals = skipped;
        return { ok: true, result: skipped };
      }
      const targetActorId = runtime.passportId ?? resolvedPassportId ?? clean.actorId;
      const runtimeFact = targetActorId === clean.actorId
        ? clean
        : worldFact({
          eventId: clean.eventId,
          type: clean.type,
          actorId: targetActorId,
          sourceKey: clean.sourceKey,
          targetKey: clean.targetKey,
          gameSec: clean.gameSec,
          payload: clean.payload,
        });
      if (runtimeFact.ok === false) return runtimeFact;
      const runtimeHost = { ...host, actorId: targetActorId };

      if (typeof runtime.recordWorldFact === 'function') {
        const res = runtime.recordWorldFact(runtimeFact, runtimeHost);
        if (res?.ok === false) {
          if (res.reason === 'cross_world_identity') return fail('cross_world_identity');
          if (res.reason === 'disposed') return fail('disposed');
          const skipped = { status: 'skipped', reason: res.reason ?? 'rejected', recorded: false, hooks: [] };
          steps.signals = skipped;
          return { ok: true, result: skipped };
        }
        const out = {
          status: res?.recorded ? 'recorded' : (res?.duplicate ? 'duplicate' : 'unmatched'),
          recorded: Boolean(res?.recorded),
          hooks: Array.isArray(res?.hooks) ? [...res.hooks] : [],
        };
        steps.signals = out;
        return { ok: true, result: out };
      }
      if (typeof runtime.recordFact === 'function') {
        const recorded = runtime.recordFact(runtimeFact, runtimeHost) === true;
        const out = { status: recorded ? 'recorded' : 'unmatched', recorded, hooks: [] };
        steps.signals = out;
        return { ok: true, result: out };
      }
    }

    const matcher = readPort(ports.signals);
    const signalWindow = readPort(ports.signalWindow);
    if (matcher && typeof matcher.match === 'function' && signalWindow && typeof signalWindow.record === 'function') {
      const event = eventFromWorldFact(clean);
      if (!event) {
        const skipped = { status: 'skipped', reason: 'missing_actor', recorded: false, hooks: [] };
        steps.signals = skipped;
        return { ok: true, result: skipped };
      }
      if (event.ok === false) return event;
      const rows = matcher.match(event, { ...host, actorId: clean.actorId });
      if (!Array.isArray(rows)) return rows;
      const recordedHooks = [];
      for (let i = 0; i < rows.length; i += 1) {
        const recRes = signalWindow.record(rows[i]);
        if (!recRes?.ok) return fail(recRes?.reason ?? 'signal_record_failed');
        if (recRes.recorded) recordedHooks.push(rows[i].hook);
      }
      const out = {
        status: recordedHooks.length > 0 ? 'recorded' : (rows.length > 0 ? 'duplicate' : 'unmatched'),
        recorded: recordedHooks.length > 0,
        hooks: recordedHooks,
      };
      steps.signals = out;
      return { ok: true, result: out };
    }

    const none = { status: 'unconfigured', recorded: false, hooks: [] };
    steps.signals = none;
    return { ok: true, result: none };
  }

  function runQuests(clean, resolvedPassportId, extra, steps) {
    if (steps.quests) return { ok: true, result: steps.quests };
    const quests = readPort(ports.quests);
    if (!quests || typeof quests.listQuests !== 'function' || typeof quests.applyEvent !== 'function') {
      const none = {
        matchedQuestIds: [],
        objectiveUpdates: [],
        stageTransitions: [],
        readyQuestIds: [],
        skippedQuestIds: [],
      };
      steps.quests = none;
      return { ok: true, result: none };
    }
    if (quests.disposed) return fail('disposed');

    const active = [...quests.listQuests('ACTIVE')].sort((a, b) => compareCodePoint(a.questId, b.questId));
    const matchedQuestIds = [];
    const objectiveUpdates = [];
    const stageTransitions = [];
    const readyQuestIds = [];
    const skippedQuestIds = [];

    for (let i = 0; i < active.length; i += 1) {
      const state = active[i];
      const isPersonal = state.personal === true || quests.isPersonalQuest?.(state.questId) === true;
      const owned = isActorMatch(state.acceptedByActorId, clean.actorId, resolvedPassportId);
      if (!owned) {
        if (isPersonal) {
          skippedQuestIds.push(state.questId);
          continue;
        }
        let shared = false;
        if (typeof ports.allowSharedQuestProgress === 'function') {
          try {
            shared = ports.allowSharedQuestProgress(state, clean) === true;
          } catch {
            shared = false;
          }
        }
        if (!shared) {
          skippedQuestIds.push(state.questId);
          continue;
        }
      }

      const def = quests.getQuestDefinition?.(state.questId);
      const stageDef = def?.stages?.find((s) => s.id === state.currentStageId);
      if (!stageDef) continue;
      const stageProg = state.objectivesByStage?.[stageDef.id] ?? {};
      const dispatchTypes = resolveDispatchQuestTypes(stageDef, stageProg, clean.type);
      if (dispatchTypes.length === 0) continue;

      let questMatched = false;
      for (let t = 0; t < dispatchTypes.length; t += 1) {
        const dispatchType = dispatchTypes[t];
        const scopedEventId = 'conseq:' + JSON.stringify([clean.eventId, state.questId, dispatchType]);
        const res = quests.applyEvent({
          eventId: scopedEventId,
          type: dispatchType,
          actorId: clean.actorId,
          payload: buildQuestPayload(state.questId, clean, extra),
        });
        if (!res?.ok) return fail(normalizeReason(res?.code, 'quest_event_failed'));
        const data = res.data ?? {};
        if (Array.isArray(data.objectiveUpdates) && data.objectiveUpdates.length > 0) {
          questMatched = true;
          objectiveUpdates.push(...data.objectiveUpdates);
        }
        if (Array.isArray(data.stageTransitions) && data.stageTransitions.length > 0) {
          stageTransitions.push(...data.stageTransitions);
        }
        if (Array.isArray(data.readyQuestIds)) {
          for (const qId of data.readyQuestIds) {
            if (!readyQuestIds.includes(qId)) readyQuestIds.push(qId);
          }
        }
      }
      if (questMatched) matchedQuestIds.push(state.questId);
    }

    const out = { matchedQuestIds, objectiveUpdates, stageTransitions, readyQuestIds, skippedQuestIds };
    steps.quests = out;
    if (matchedQuestIds.length > 0 && typeof ports.refreshJournal === 'function') {
      try {
        ports.refreshJournal();
      } catch {
        // Display callbacks must never roll back committed quest progress.
      }
    }
    return { ok: true, result: out };
  }

  function validateRewardSpec(clean, rawSpec, effectiveWorldId, resolvedPassportId, callOpts) {
    if (!isPlainRecord(rawSpec)) return fail('invalid_reward');
    const rewards = readPort(ports.rewards);
    if (!rewards || typeof rewards.grant !== 'function') return fail('missing_rewards');
    if (!isValidIdentityId(effectiveWorldId, 'world')) return fail('invalid_world_id');

    const rewardId = rawSpec.rewardDefinitionId !== undefined ? rawSpec.rewardDefinitionId : rawSpec.rewardId;
    if (!isNonEmptyTrimmed(rewardId)) return fail('invalid_reward');
    if (rawSpec.recipientActorId !== undefined && rawSpec.recipientActorId !== clean.actorId) {
      return fail('actor_mismatch');
    }

    const recipientPassportId = rawSpec.recipientPassportId ?? resolvedPassportId;
    if (!isValidIdentityId(recipientPassportId, 'passport')) return fail('invalid_passport_id');
    if (!isActorMatch(recipientPassportId, clean.actorId, resolvedPassportId)) {
      return fail('actor_mismatch');
    }
    const targetPassport = resolvePassportRecord(recipientPassportId, callOpts);
    if (targetPassport?.ok === false) return targetPassport;

    const catalog = rewards.catalog ?? seedRewardCatalog;
    const def = resolveSeedReward(rewardId, catalog);
    if (!def) return fail('unknown_reward_definition');
    return { ok: true, rewards, def, recipientPassportId, targetPassport };
  }

  function settleRewardGrant(clean, rawSpec, effectiveWorldId, resolvedPassportId, callOpts, steps) {
    if (steps.reward?.ok === true) return { ok: true, result: steps.reward };
    const checked = validateRewardSpec(clean, rawSpec, effectiveWorldId, resolvedPassportId, callOpts);
    if (!checked.ok) return checked;
    const { rewards, def, recipientPassportId, targetPassport } = checked;

    const requestedScope = rawSpec.grantScope ?? rawSpec.scope ?? null;
    const { claimKeyScope } = resolveGrantAndClaimKeyScope(def, requestedScope);
    const opportunityId = isNonEmptyTrimmed(rawSpec.opportunityId) ? rawSpec.opportunityId : clean.eventId;
    const stageId = isNonEmptyTrimmed(rawSpec.stageId) ? rawSpec.stageId : 'final';
    const rewardSlotId = isNonEmptyTrimmed(rawSpec.rewardSlotId) ? rawSpec.rewardSlotId : def.rewardId;
    const claimKey = isNonEmptyTrimmed(rawSpec.claimKey)
      ? rawSpec.claimKey
      : seedRewardClaimKey({
        worldId: effectiveWorldId,
        opportunityId,
        stageId,
        rewardSlotId,
        rewardId: def.rewardId,
        scope: claimKeyScope,
        beneficiaryId: recipientPassportId,
      });
    const transactionId = 'tx_conseq_' + computeDeterministicHash128(claimKey + ':' + recipientPassportId).slice(0, 20);

    let grantRes;
    try {
      grantRes = rewards.grant({
        worldId: effectiveWorldId,
        recipientPassportId,
        recipientActorId: clean.actorId,
        ...(targetPassport !== undefined ? { targetPassport } : {}),
        rewardDefinitionId: def.rewardId,
        opportunityId,
        stageId,
        rewardSlotId,
        ...(requestedScope !== null ? { grantScope: requestedScope } : {}),
        claimKey,
        transactionId,
        sourceChannel: isNonEmptyTrimmed(rawSpec.sourceChannel) ? rawSpec.sourceChannel : 'world_event',
        ...(isNonEmptyTrimmed(rawSpec.sourceQuestName) ? { sourceQuestName: rawSpec.sourceQuestName } : {}),
        ...(isNonEmptyTrimmed(rawSpec.sourceLocationName) ? { sourceLocationName: rawSpec.sourceLocationName } : {}),
        ...(rawSpec.recipientOnline !== undefined ? { recipientOnline: rawSpec.recipientOnline } : {}),
        ...(rawSpec.allowWitnessFallback === true ? { allowWitnessFallback: true } : {}),
        ...(rawSpec.allowCrossWorldGrant === true ? { allowCrossWorldGrant: true } : {}),
        acquiredGameDay: Math.floor(clean.gameSec / 86400) + 1,
        acquiredWorldTime: clean.gameSec,
        deterministicInstanceSeed: isNonEmptyTrimmed(rawSpec.deterministicInstanceSeed)
          ? rawSpec.deterministicInstanceSeed
          : claimKey,
      });
    } catch (error) {
      return {
        ok: false,
        reason: 'reward_grant_failed',
        retryable: true,
        claimKey,
        message: error instanceof Error ? error.message : 'Reward grant failed',
      };
    }

    if (!grantRes?.ok) {
      const code = grantRes?.code ?? 'REWARD_GRANT_FAILED';
      return {
        ok: false,
        reason: normalizeReason(code, 'reward_grant_failed'),
        code,
        retryable: !TERMINAL_REWARD_CODES.has(code),
        claimKey,
        message: grantRes?.message ?? 'Reward grant rejected',
      };
    }

    const out = {
      ok: true,
      claimKey: grantRes.receipt.claimKey,
      receiptId: grantRes.receipt.receiptId,
      transactionId: grantRes.receipt.transactionId,
      rewardDefinitionId: grantRes.receipt.rewardDefinitionId,
      recipientPassportId: grantRes.receipt.recipientPassportId,
      deliveryTarget: grantRes.deliveryTarget,
      idempotentReplay: Boolean(grantRes.idempotentReplay),
      ...(grantRes.receipt.grantedInstanceId ? { grantedInstanceId: grantRes.receipt.grantedInstanceId } : {}),
      ...(grantRes.claimBoxEntry?.claimEntryId ? { claimEntryId: grantRes.claimBoxEntry.claimEntryId } : {}),
    };
    steps.reward = out;
    return { ok: true, result: out };
  }

  function handleYield(clean, digest, parsedSource, parsedTarget, effectiveWorldId, resolvedPassportId, callOpts, steps, retried) {
    const raw = clean.payload;
    const isYieldEvent = clean.type === 'world.yield_collected';
    let itemId;
    let quantity;
    let siteId;
    let credited;

    if (isYieldEvent) {
      if (!isDensePlainArray(raw.items) || raw.items.length === 0) return fail('invalid_payload');
      if (raw.items.length > 1) return fail('ambiguous_multi_item_receipt');
      const row = raw.items[0];
      if (!isPlainRecord(row) || !isNonEmptyTrimmed(row.itemId) || !isPositiveSafeInt(row.quantity)) {
        return fail('invalid_payload');
      }
      if (!isNonEmptyTrimmed(raw.hostId)) return fail('invalid_payload');
      if (raw.portId !== undefined && !isNonEmptyTrimmed(raw.portId)) return fail('invalid_port_id');
      if (raw.credited !== undefined && typeof raw.credited !== 'boolean') return fail('invalid_credited');
      itemId = row.itemId;
      quantity = row.quantity;
      siteId = raw.hostId;
      credited = raw.credited ?? true;
    } else {
      if (!isNonEmptyTrimmed(raw.siteId)) return fail('invalid_site_id');
      if (!isNonEmptyTrimmed(raw.itemId)) return fail('invalid_item_id');
      if (!isPositiveSafeInt(raw.quantity)) return fail('invalid_quantity');
      if (typeof raw.credited !== 'boolean') return fail('invalid_credited');
      if (raw.hostId !== undefined && !isNonEmptyTrimmed(raw.hostId)) return fail('invalid_host_id');
      if (raw.portId !== undefined && !isNonEmptyTrimmed(raw.portId)) return fail('invalid_port_id');
      itemId = raw.itemId;
      quantity = raw.quantity;
      siteId = raw.siteId;
      credited = raw.credited;
    }

    if (!parsedTarget || parsedTarget.kind !== 'actor') {
      return fail('invalid_direction');
    }
    if (parsedTarget.id !== clean.actorId) {
      return fail('actor_mismatch');
    }
    if (isYieldEvent) {
      if (!parsedSource) return fail('invalid_direction');
      if (parsedSource.kind === 'port') {
        if (raw.portId === undefined) return fail('invalid_port_id');
        const portCheck = validatePortMatch(parsedSource, raw.hostId, raw.portId, 'invalid_source_key');
        if (!portCheck.ok) return portCheck;
      } else if (parsedSource.kind === 'site' && raw.portId === undefined) {
        // Keep existing site-scoped world.yield_collected identity verification when portId is omitted.
        const siteCheck = validateSiteMatch(parsedSource, siteId);
        if (!siteCheck.ok) return siteCheck;
      } else {
        return fail('invalid_direction');
      }
    } else if (parsedSource === null) {
      if (raw.via !== 'drop') return fail('invalid_direction');
    } else if (parsedSource.kind === 'site') {
      const siteCheck = validateSiteMatch(parsedSource, siteId);
      if (!siteCheck.ok) return siteCheck;
    } else {
      return fail('invalid_direction');
    }

    let verifiedCardId = isNonEmptyTrimmed(raw.cardId) ? raw.cardId : undefined;
    if (ports.verifySource !== false) {
      let sourceQuery = {
        via: raw.via ?? 'gather',
        from: raw.from,
        where: raw.where,
        event: raw.event,
        conditions: raw.conditions,
        cardId: raw.cardId,
        itemId,
      };
      if (sourceQuery.from === undefined && typeof ports.resolveSource === 'function') {
        try {
          const resolved = copyOwnDataRecord(ports.resolveSource(clean));
          if (resolved) sourceQuery = { ...resolved, cardId: sourceQuery.cardId ?? resolved.cardId, itemId };
        } catch {
          return fail('no_matching_source');
        }
      }
      const sourceCheck = verifyYieldSource(sourceQuery, {
        registry: readPort(ports.registry) ?? worldRegistry,
        itemsForCard: getItemsForCard(),
      });
      if (!sourceCheck.ok) return sourceCheck;
      verifiedCardId = sourceCheck.cardId;
    }

    const creditCommandId = yieldCommandId(clean.actorId, clean.eventId);
    const claimKey = deriveYieldClaimKey(effectiveWorldId, clean.actorId, resolvedPassportId, clean.eventId);
    const receiptEventId = isNonEmptyTrimmed(raw.receiptEventId) ? raw.receiptEventId : null;
    const receiptClaimKey = receiptEventId
      ? JSON.stringify([clean.actorId, receiptEventId, siteId, itemId])
      : null;
    if (activeMeta) {
      activeMeta.commandId = credited ? (isNonEmptyTrimmed(raw.commandId) ? raw.commandId : null) : creditCommandId;
      if (receiptEventId) activeMeta.parentEventId = receiptEventId;
      if (receiptClaimKey) activeMeta.receiptClaimKey = receiptClaimKey;
    }

    if (!steps.credit) {
      if (receiptClaimKey) {
        const priorEventId = claimedReceipts.get(receiptClaimKey);
        if (priorEventId && priorEventId !== clean.eventId) {
          if (activeMeta) activeMeta.priorClaimEventId = priorEventId;
          return fail('already_claimed');
        }
      }
      if (credited === true) {
        steps.credit = {
          status: 'already_credited',
          credited: true,
          commandId: isNonEmptyTrimmed(raw.commandId) ? raw.commandId : null,
          receiptEventId,
          itemId,
          quantity,
        };
      } else {
        if (receiptClaimKey && typeof ports.isYieldClaimed === 'function') {
          try {
            if (ports.isYieldClaimed(receiptEventId, clean) === true) return fail('already_claimed');
          } catch {
            return fail('already_claimed');
          }
        }
        const inventory = readPort(ports.inventory);
        if (!inventory || typeof inventory.addItems !== 'function' || typeof inventory.hasActor !== 'function') {
          return fail('missing_inventory');
        }
        if (!inventory.hasActor(clean.actorId)) return fail('unknown_actor');

        const instanceId = isNonEmptyTrimmed(raw.instanceId) ? raw.instanceId : undefined;
        if (instanceId !== undefined && quantity !== 1) return fail('invalid_quantity');
        const itemSpec = instanceId !== undefined
          ? { id: itemId, quantity, instanceId }
          : { id: itemId, quantity };

        const addRes = inventory.addItems(clean.actorId, [itemSpec], {
          commandId: creditCommandId,
          suppressBusPublish: true,
        });
        if (!addRes?.ok) {
          if (addRes?.code === 'INVENTORY_FULL') {
            const claimBox = readPort(ports.claimBox);
            const rawCategory = isNonEmptyTrimmed(raw.claimCategory)
              ? raw.claimCategory
              : resolveSeedReward(raw.rewardDefinitionId ?? itemId, readPort(ports.rewards)?.catalog ?? seedRewardCatalog)?.category;
            const canParkInClaimBox = Boolean(
              claimBox &&
              typeof claimBox.enqueue === 'function' &&
              instanceId !== undefined &&
              isValidIdentityId(instanceId, 'instance') &&
              quantity === 1 &&
              isValidIdentityId(effectiveWorldId, 'world') &&
              isValidIdentityId(resolvedPassportId, 'passport') &&
              REWARD_CATEGORIES.includes(rawCategory)
            );
            if (canParkInClaimBox) {
              const targetPassport = resolvePassportRecord(resolvedPassportId, callOpts);
              if (targetPassport?.ok === false) return targetPassport;
              const cbRes = claimBox.enqueue({
                claimKey,
                recipientPassportId: resolvedPassportId,
                ...(targetPassport !== undefined ? { targetPassport } : {}),
                originWorldId: effectiveWorldId,
                rewardDefinitionId: isNonEmptyTrimmed(raw.rewardDefinitionId) ? raw.rewardDefinitionId : itemId,
                category: rawCategory,
                itemInstance: {
                  instanceId,
                  definitionId: itemId,
                  quantity: 1,
                  binding: 'tradable',
                  lifecycleState: 'OWNED',
                  originTrustDomain: 'personal',
                },
                reason: 'inventory_full',
              });
              steps.credit = {
                status: 'pending_claim_box',
                credited: false,
                deliveryTarget: 'claim_box',
                claimKey,
                claimEntryId: cbRes.entry.claimEntryId,
                itemId,
                quantity,
                idempotentReplay: Boolean(cbRes.idempotentReplay),
              };
            } else {
              const saved = savePending(clean, digest, steps, receiptClaimKey);
              if (saved.ok === false) return saved;
              return fail('inventory_full', {
                code: 'INVENTORY_FULL',
                retryable: true,
                pending: true,
                credited: false,
                claimKey,
                commandId: creditCommandId,
                eventId: clean.eventId,
              });
            }
          } else {
            return fail(normalizeReason(addRes?.code, 'inventory_rejected'), {
              code: addRes?.code ?? 'INVENTORY_REJECTED',
              eventId: clean.eventId,
            });
          }
        } else {
          steps.credit = {
            status: addRes.idempotentReplay ? 'already_credited' : 'credited',
            credited: true,
            commandId: addRes.commandId,
            committedRevision: addRes.committedRevision,
            itemId,
            quantity,
            idempotentReplay: Boolean(addRes.idempotentReplay),
          };
        }
      }
    }

    const questRes = runQuests(clean, resolvedPassportId, { itemId, cardId: verifiedCardId, quantity }, steps);
    if (questRes.ok === false) {
      if (steps.credit?.status === 'credited' || steps.credit?.status === 'pending_claim_box') {
        const saved = savePending(clean, digest, steps, receiptClaimKey);
        if (saved.ok === false) return saved;
      }
      return questRes;
    }

    const signalRes = runSignals(clean, resolvedPassportId, callOpts, steps);
    if (signalRes.ok === false) {
      const saved = savePending(clean, digest, steps, receiptClaimKey);
      if (saved.ok === false) return saved;
      return signalRes;
    }

    const ownerId = isNonEmptyTrimmed(raw.ownerId) ? raw.ownerId : null;
    if (ownerId && ownerId !== clean.actorId && isWitnessAuthorized(clean, callOpts) && readPort(ports.witness)) {
      const witnessRes = runWitness(clean, callOpts, steps);
      if (witnessRes.ok === false) {
        const saved = savePending(clean, digest, steps, receiptClaimKey);
        if (saved.ok === false) return saved;
        return witnessRes;
      }
    }

    const summary = {
      ok: true,
      applied: true,
      idempotentReplay: false,
      duplicate: false,
      ...(retried ? { retried: true } : {}),
      eventId: clean.eventId,
      type: clean.type,
      actorId: clean.actorId,
      siteId,
      itemId,
      quantity,
      ...(verifiedCardId ? { cardId: verifiedCardId } : {}),
      credit: steps.credit,
      quests: steps.quests,
      signals: steps.signals,
      ...(steps.witness ? { witness: steps.witness } : {}),
    };
    return commitSettled(clean, digest, steps, summary, receiptClaimKey);
  }

  function handleTrade(clean, digest, effectiveWorldId, resolvedPassportId, callOpts, steps, retried) {
    const p = clean.payload;
    const isSell = clean.type === 'trade.sell';
    if (p.explicit === false) return fail('explicit_trade_required');
    if (typeof ports.authorizeTrade === 'function') {
      try {
        if (ports.authorizeTrade(clean, callOpts) !== true) return fail('unauthorized');
      } catch {
        return fail('unauthorized');
      }
    }
    if (!isNonEmptyTrimmed(p.buyerId)) return fail('invalid_trade');
    if (isSell && !isNonEmptyTrimmed(p.sellerId)) return fail('invalid_trade');
    if (p.sellerId !== undefined && !isNonEmptyTrimmed(p.sellerId)) return fail('invalid_trade');
    if (p.sellerId && p.sellerId === p.buyerId) return fail('invalid_trade');
    if (isSell && clean.actorId !== p.sellerId) return fail('actor_mismatch');
    if (!isSell && clean.actorId !== p.buyerId) return fail('actor_mismatch');

    const items = parseTradeItems(p.items);
    if (items.ok === false) return items;

    if (p.reward !== undefined && !steps.trade?.ok && !steps.reward?.ok) {
      const rewardCheck = validateRewardSpec(clean, p.reward, effectiveWorldId, resolvedPassportId, callOpts);
      if (!rewardCheck.ok) return rewardCheck;
    }

    const tradeCommandId = isNonEmptyTrimmed(p.commandId) ? p.commandId : 'conseq_trade_' + clean.eventId;
    if (activeMeta) activeMeta.commandId = tradeCommandId;

    if (!steps.trade?.ok) {
      const ledger = readPort(ports.ledger) ?? readPort(ports.transactions)?.ledger ?? null;
      const priorLedgerReceipt = typeof ledger?.getReceipt === 'function' ? ledger.getReceipt(tradeCommandId) : null;
      if (priorLedgerReceipt?.ok === true) {
        // EconomyLedger persists receipts across restore even when TransactionCoordinator clears _tradeReceipts.
        steps.trade = {
          ok: true,
          commandId: tradeCommandId,
          transactionId: priorLedgerReceipt.transactionId,
          kind: priorLedgerReceipt.ledgerEntry?.kind ?? (isSell ? 'trade_sell' : 'trade_buy'),
          deltaCp: priorLedgerReceipt.deltaCp,
          deltaGp: priorLedgerReceipt.deltaGp,
          balanceAfterCp: priorLedgerReceipt.balanceAfterCp,
          balanceAfterGp: priorLedgerReceipt.balanceAfterGp,
          committedRevision: priorLedgerReceipt.committedRevision,
          idempotentReplay: true,
        };
      } else {
        const transactions = readPort(ports.transactions);
        if (!transactions || typeof transactions.executeTrade !== 'function') return fail('missing_transactions');
        const request = {
          commandId: tradeCommandId,
          kind: isSell ? 'trade_sell' : 'trade_buy',
          actorId: clean.actorId,
          buyerId: p.buyerId,
          ...(p.sellerId !== undefined ? { sellerId: p.sellerId } : {}),
          items,
          ...(p.totalCostGp !== undefined ? { totalCostGp: p.totalCostGp } : {}),
          ...(p.totalCostCp !== undefined ? { totalCostCp: p.totalCostCp } : {}),
          ...(p.allowFree === true ? { allowFree: true } : {}),
          ...(p.distanceM !== undefined ? { distanceM: p.distanceM } : {}),
          ...(p.maxRangeM !== undefined ? { maxRangeM: p.maxRangeM } : {}),
          ...(p.expectedRevision !== undefined ? { expectedRevision: p.expectedRevision } : {}),
          ...(p.requireSellerStock !== undefined ? { requireSellerStock: p.requireSellerStock } : {}),
          ...(p.deliverToBuyerInventory !== undefined ? { deliverToBuyerInventory: p.deliverToBuyerInventory } : {}),
          ...(p.enforceBuyerFunds !== undefined ? { enforceBuyerFunds: p.enforceBuyerFunds } : {}),
          ...(p.creditSeller !== undefined ? { creditSeller: p.creditSeller } : {}),
          ...(isNonEmptyTrimmed(p.reason) ? { reason: p.reason } : {}),
          gameSeconds: clean.gameSec,
        };
        const txRes = transactions.executeTrade(request, { suppressBusPublish: true });
        if (!txRes?.ok) {
          return fail(normalizeReason(txRes?.code, 'trade_failed'), {
            code: txRes?.code ?? 'TRADE_FAILED',
            message: txRes?.reason ?? 'Trade rejected',
            commandId: tradeCommandId,
            eventId: clean.eventId,
          });
        }
        steps.trade = {
          ok: true,
          commandId: tradeCommandId,
          transactionId: txRes.transactionId,
          kind: txRes.ledgerEntry?.kind ?? (isSell ? 'trade_sell' : 'trade_buy'),
          deltaCp: txRes.deltaCp,
          deltaGp: txRes.deltaGp,
          balanceAfterCp: txRes.balanceAfterCp,
          balanceAfterGp: txRes.balanceAfterGp,
          committedRevision: txRes.committedRevision,
          idempotentReplay: Boolean(txRes.idempotentReplay),
        };
      }
    }

    if (p.reward !== undefined) {
      const rewardRes = settleRewardGrant(clean, p.reward, effectiveWorldId, resolvedPassportId, callOpts, steps);
      if (!rewardRes.ok) {
        const saved = savePending(clean, digest, steps, null);
        if (saved.ok === false) return saved;
        return fail(rewardRes.reason, {
          ...(rewardRes.code ? { code: rewardRes.code } : {}),
          retryable: rewardRes.retryable === true,
          ...(rewardRes.claimKey ? { claimKey: rewardRes.claimKey } : {}),
          ...(rewardRes.message ? { message: rewardRes.message } : {}),
          trade: structuredClone(steps.trade),
          eventId: clean.eventId,
        });
      }
    }

    const signalRes = runSignals(clean, resolvedPassportId, callOpts, steps);
    if (signalRes.ok === false) {
      const saved = savePending(clean, digest, steps, null);
      if (saved.ok === false) return saved;
      return signalRes;
    }

    const summary = {
      ok: true,
      applied: true,
      idempotentReplay: false,
      duplicate: false,
      ...(retried ? { retried: true } : {}),
      eventId: clean.eventId,
      type: clean.type,
      actorId: clean.actorId,
      trade: steps.trade,
      ...(steps.reward ? { reward: steps.reward } : {}),
      signals: steps.signals,
    };
    return commitSettled(clean, digest, steps, summary, null);
  }

  function handleRewardClaim(clean, digest, effectiveWorldId, resolvedPassportId, callOpts, steps, retried) {
    const rewardRes = settleRewardGrant(clean, clean.payload, effectiveWorldId, resolvedPassportId, callOpts, steps);
    if (!rewardRes.ok) {
      if (rewardRes.retryable) {
        const saved = savePending(clean, digest, steps, null);
        if (saved.ok === false) return saved;
      }
      return fail(rewardRes.reason, {
        ...(rewardRes.code ? { code: rewardRes.code } : {}),
        retryable: rewardRes.retryable === true,
        ...(rewardRes.claimKey ? { claimKey: rewardRes.claimKey } : {}),
        ...(rewardRes.message ? { message: rewardRes.message } : {}),
        eventId: clean.eventId,
      });
    }
    const summary = {
      ok: true,
      applied: true,
      idempotentReplay: Boolean(rewardRes.result.idempotentReplay),
      duplicate: false,
      ...(retried ? { retried: true } : {}),
      eventId: clean.eventId,
      type: clean.type,
      actorId: clean.actorId,
      reward: rewardRes.result,
    };
    return commitSettled(clean, digest, steps, summary, null);
  }

  function handleQuestTurnIn(clean, digest, effectiveWorldId, resolvedPassportId, callOpts, steps, retried) {
    const p = clean.payload;
    if (!isNonEmptyTrimmed(p.questId)) return fail('invalid_quest_id');
    const quests = readPort(ports.quests);
    if (!quests || typeof quests.turnInAndClaimReward !== 'function') return fail('missing_quests');
    if (quests.disposed) return fail('disposed');

    const state = quests.getQuestState?.(p.questId);
    if (state) {
      const isPersonal = state.personal === true || quests.isPersonalQuest?.(p.questId) === true;
      const owned = isActorMatch(state.acceptedByActorId, clean.actorId, resolvedPassportId);
      if (!owned) {
        if (isPersonal) return fail('actor_mismatch');
        let shared = false;
        if (typeof ports.allowSharedQuestProgress === 'function') {
          try {
            shared = ports.allowSharedQuestProgress(state, clean) === true;
          } catch {
            shared = false;
          }
        }
        if (!shared) return fail('actor_mismatch');
      }
    }

    const targetPassport = resolvedPassportId ? resolvePassportRecord(resolvedPassportId, callOpts) : undefined;
    if (targetPassport?.ok === false) return targetPassport;

    if (!steps.turnIn?.ok) {
      const attempt = Number.isSafeInteger(steps.turnIn?.attempt) ? steps.turnIn.attempt + 1 : 0;
      const baseCmdId = isNonEmptyTrimmed(p.commandId) ? p.commandId : 'conseq_turnin_' + clean.eventId;
      // QuestService caches failed commandId receipts; suffix retry attempts while preserving claimKey locks.
      const commandId = attempt === 0 ? baseCmdId : `${baseCmdId}:r${attempt}`;
      if (activeMeta) activeMeta.commandId = commandId;
      const res = quests.turnInAndClaimReward({
        commandId,
        questId: p.questId,
        actorId: clean.actorId,
        ...(isNonEmptyTrimmed(p.rewardStageId) ? { rewardStageId: p.rewardStageId } : {}),
        ...(isNonEmptyTrimmed(p.stageId) ? { stageId: p.stageId } : {}),
        ...(isNonEmptyTrimmed(p.npcId) ? { npcId: p.npcId } : {}),
        ...(isValidIdentityId(effectiveWorldId, 'world') ? { worldId: effectiveWorldId } : {}),
        ...(isValidIdentityId(resolvedPassportId, 'passport') ? { recipientPassportId: resolvedPassportId } : {}),
        ...(targetPassport !== undefined ? { targetPassport } : {}),
        ...(isNonEmptyTrimmed(p.opportunityId) ? { opportunityId: p.opportunityId } : {}),
        ...(isNonEmptyTrimmed(p.recipientDisplayName) ? { recipientDisplayName: p.recipientDisplayName } : {}),
        ...(p.recipientOnline !== undefined ? { recipientOnline: p.recipientOnline } : {}),
        ...(isNonEmptyTrimmed(p.deterministicInstanceSeed)
          ? { deterministicInstanceSeed: p.deterministicInstanceSeed }
          : {}),
      });
      if (!res?.ok) {
        const code = res?.code ?? 'TURN_IN_FAILED';
        const retryable = code === 'INVENTORY_FULL' || code === 'INVENTORY_SETTLEMENT_FAILED' || code === 'REWARD_SETTLEMENT_FAILED';
        if (retryable) {
          steps.turnIn = { ok: false, attempt, code };
          const saved = savePending(clean, digest, steps, null);
          if (saved.ok === false) return saved;
        }
        return fail(normalizeReason(code, 'turn_in_failed'), {
          code,
          retryable,
          message: res?.message ?? 'Quest turn-in rejected',
          eventId: clean.eventId,
        });
      }
      steps.turnIn = {
        ok: true,
        questId: res.data.questId,
        rewardStageId: res.data.rewardStageId,
        status: res.data.status,
        commandId: res.commandId,
        committedRevision: res.committedRevision,
        rewardReceiptIds: Array.isArray(res.data.rewardReceipts)
          ? res.data.rewardReceipts.map((r) => r.receiptId)
          : [],
        claimKeys: Array.isArray(res.data.rewardReceipts)
          ? res.data.rewardReceipts.map((r) => r.claimKey)
          : [],
        claimBoxEntryIds: Array.isArray(res.data.claimBoxDeliveries)
          ? res.data.claimBoxDeliveries.map((e) => e.claimEntryId)
          : [],
      };
    }

    if (typeof ports.refreshJournal === 'function') {
      try {
        ports.refreshJournal();
      } catch {
        // Display callbacks must never roll back committed turn-in state.
      }
    }

    const summary = {
      ok: true,
      applied: true,
      idempotentReplay: false,
      duplicate: false,
      ...(retried ? { retried: true } : {}),
      eventId: clean.eventId,
      type: clean.type,
      actorId: clean.actorId,
      turnIn: steps.turnIn,
    };
    return commitSettled(clean, digest, steps, summary, null);
  }

  function handleClaimBoxWithdraw(clean, digest, resolvedPassportId, callOpts, steps, retried) {
    const p = clean.payload;
    if (!isNonEmptyTrimmed(p.claimEntryId)) return fail('invalid_claim_entry_id');
    const recipientPassportId = p.recipientPassportId ?? resolvedPassportId;
    if (!isValidIdentityId(recipientPassportId, 'passport')) return fail('invalid_passport_id');
    if (!isActorMatch(recipientPassportId, clean.actorId, resolvedPassportId)) {
      return fail('actor_mismatch');
    }
    const rewards = readPort(ports.rewards);
    const claimBox = readPort(ports.claimBox) ?? rewards?.claimBoxService ?? null;
    if (!claimBox && !rewards) return fail('missing_claim_box');
    const targetPassport = resolvePassportRecord(recipientPassportId, callOpts);
    if (targetPassport?.ok === false) return targetPassport;

    const params = {
      recipientPassportId,
      claimEntryId: p.claimEntryId,
      targetActorId: clean.actorId,
      ...(readPort(ports.inventory) ? { inventoryService: readPort(ports.inventory) } : {}),
      ...(targetPassport !== undefined ? { targetPassport } : {}),
    };
    const res = typeof rewards?.claimFromBoxInAnyWorld === 'function'
      ? rewards.claimFromBoxInAnyWorld(params)
      : claimBox.claimEntry(params);
    if (!res?.ok) {
      const code = res?.code ?? 'CLAIM_FAILED';
      const retryable = code === 'INVENTORY_STILL_FULL' || code === 'INVENTORY_FULL';
      if (retryable) {
        const saved = savePending(clean, digest, steps, null);
        if (saved.ok === false) return saved;
      }
      return fail(normalizeReason(code, 'claim_failed'), {
        code,
        retryable,
        claimEntryId: p.claimEntryId,
        eventId: clean.eventId,
      });
    }
    steps.claim = {
      ok: true,
      claimEntryId: res.entry.claimEntryId,
      claimKey: res.entry.claimKey,
      status: res.entry.status,
      idempotentReplay: Boolean(res.idempotentReplay),
      ...(res.entry.itemInstance?.instanceId ? { instanceId: res.entry.itemInstance.instanceId } : {}),
    };
    const summary = {
      ok: true,
      applied: true,
      idempotentReplay: Boolean(res.idempotentReplay),
      duplicate: false,
      ...(retried ? { retried: true } : {}),
      eventId: clean.eventId,
      type: clean.type,
      actorId: clean.actorId,
      claim: steps.claim,
    };
    return commitSettled(clean, digest, steps, summary, null);
  }

  function handleSignalForward(clean, digest, parsedSource, parsedTarget, resolvedPassportId, callOpts, steps, retried) {
    if (clean.type === 'meal.consumed') {
      const temp = clean.payload.temperature;
      if (temp !== 'warm' && temp !== 'chilled' && temp !== null) return fail('invalid_payload');
      if (parsedTarget && (parsedTarget.kind !== 'actor' || parsedTarget.id !== clean.actorId)) {
        return fail('actor_mismatch');
      }
    } else if (clean.type === 'facility.changed') {
      if (!isNonEmptyTrimmed(clean.payload.hostId) || !isNonEmptyTrimmed(clean.payload.portId) ||
          !isNonEmptyTrimmed(clean.payload.verb)) {
        return fail('invalid_payload');
      }
      const dirCheck = validatePortOperation(
        parsedSource,
        parsedTarget,
        clean.actorId,
        clean.payload.hostId,
        clean.payload.portId
      );
      if (!dirCheck.ok) return dirCheck;
    }

    const questRes = runQuests(clean, resolvedPassportId, null, steps);
    if (questRes.ok === false) return questRes;
    const signalRes = runSignals(clean, resolvedPassportId, callOpts, steps);
    if (signalRes.ok === false) {
      const saved = savePending(clean, digest, steps, null);
      if (saved.ok === false) return saved;
      return signalRes;
    }

    if (clean.type === 'facility.changed') {
      const verb = clean.payload.verb;
      const ownerId = isNonEmptyTrimmed(clean.payload.ownerId) ? clean.payload.ownerId : null;
      const contested = (ownerId !== null && ownerId !== clean.actorId && (verb === 'take' || verb === 'withdraw')) ||
        clean.payload.contested === true;
      if (contested && isWitnessAuthorized(clean, callOpts) && readPort(ports.witness)) {
        const wRes = runWitness(clean, callOpts, steps);
        if (wRes.ok === false) {
          const saved = savePending(clean, digest, steps, null);
          if (saved.ok === false) return saved;
          return wRes;
        }
      }
    }

    const applied = Boolean(
      steps.signals?.recorded ||
      (steps.quests?.matchedQuestIds?.length ?? 0) > 0 ||
      steps.witness?.observed
    );
    const summary = {
      ok: true,
      applied,
      idempotentReplay: false,
      duplicate: false,
      ...(retried ? { retried: true } : {}),
      eventId: clean.eventId,
      type: clean.type,
      actorId: clean.actorId,
      quests: steps.quests,
      signals: steps.signals,
      ...(steps.witness ? { witness: steps.witness } : {}),
    };
    return commitSettled(clean, digest, steps, summary, null);
  }

  function executeConsume(fact, options, meta) {
      const clean = worldFact(fact);
      if (clean.ok === false) return clean;
      if (meta) {
        meta.eventId = clean.eventId;
        meta.type = clean.type;
        meta.actorId = clean.actorId;
        meta.sourceKey = clean.sourceKey;
        meta.targetKey = clean.targetKey;
        meta.gameSec = clean.gameSec;
        const p = clean.payload;
        meta.parentEventId = isNonEmptyTrimmed(p.receiptEventId)
          ? p.receiptEventId
          : (isNonEmptyTrimmed(p.parentEventId) ? p.parentEventId : null);
        meta.parentReceiptId = isNonEmptyTrimmed(p.parentReceiptId)
          ? p.parentReceiptId
          : (isNonEmptyTrimmed(p.reportId) ? p.reportId : null);
        if (isNonEmptyTrimmed(p.commandId)) meta.commandId = p.commandId;
      }
      if (clean.actorId !== null && (clean.actorId.startsWith('port/') || clean.actorId.startsWith('system/'))) {
        return fail('invalid_actor_id');
      }

      let callOpts = {};
      if (options !== undefined) {
        const read = readAllowedFields(options, CALL_OPTION_KEYS, 'invalid_options');
        if (read.ok === false) return read;
        callOpts = read;
      }

      let callFrame = null;
      if (callOpts.frame !== undefined) {
        callFrame = copyOwnDataRecord(callOpts.frame);
        if (!callFrame) return fail('invalid_frame');
        if (meta) meta.frame = extractOutcomeFrame(callFrame);
      }

      const authority = callFrame?.authority ?? callOpts.authority ?? readPort(ports.authority) ?? 'solo';
      if (typeof authority !== 'string' || !VALID_AUTHORITIES.has(authority)) return fail('invalid_authority');
      if (meta) meta.authority = authority;
      if (authority === 'guest') return fail('guest_authority');

      const parsedSource = clean.sourceKey ? parseCanonicalSubjectKey(clean.sourceKey) : null;
      const parsedTarget = clean.targetKey ? parseCanonicalSubjectKey(clean.targetKey) : null;
      const portWorldId = readPort(ports.worldId);
      const frameWorldId = callFrame?.worldId;
      if (frameWorldId !== undefined && !isNonEmptyTrimmed(frameWorldId)) return fail('invalid_world_id');

      let effectiveWorldId = null;
      for (const candidate of [portWorldId, frameWorldId, parsedSource?.worldId, parsedTarget?.worldId]) {
        if (candidate === null || candidate === undefined) continue;
        if (!isNonEmptyTrimmed(candidate)) return fail('invalid_world_id');
        if (effectiveWorldId === null) effectiveWorldId = candidate;
        else if (effectiveWorldId !== candidate) return fail('cross_world_identity');
      }
      if (meta) meta.worldId = effectiveWorldId;

      // Unowned natural facts never advance personal quests, signals, inventory, or trades.
      if (clean.actorId === null) {
        return Object.freeze({
          ok: true,
          applied: false,
          ignored: true,
          reason: 'unowned_event',
          eventId: clean.eventId,
          type: clean.type,
          actorId: null,
        });
      }

      const ownerActorId = readPort(ports.ownerActorId);
      if (isNonEmptyTrimmed(ownerActorId) && clean.actorId !== ownerActorId) {
        return fail('actor_mismatch');
      }

      if (typeof ports.authorize === 'function') {
        let allowed = false;
        try {
          const authRes = ports.authorize(clean, callOpts);
          allowed = authRes === true || (isPlainRecord(authRes) && authRes.ok === true);
        } catch {
          allowed = false;
        }
        if (!allowed) return fail('unauthorized');
      }

      const resolvedPassportId = resolvePassportId(clean.actorId, callOpts);
      if (resolvedPassportId?.ok === false) return resolvedPassportId;

      const digest = computeDeterministicHash128(JSON.stringify(clean));
      const existing = records.get(clean.eventId);
      let steps = {};
      let retried = false;
      if (meta) meta.digest = digest;
      if (existing) {
        if (meta) {
          meta.priorDigest = existing.digest;
          meta.wasRestored = restoredIds.has(clean.eventId);
          meta.receiptClaimKey = existing.receiptClaimKey;
        }
        if (existing.digest !== digest) return fail('conflicting_event_payload');
        if (existing.status === 'settled') {
          return deepFreeze({
            ...structuredClone(existing.summary),
            applied: false,
            idempotentReplay: true,
            duplicate: true,
          });
        }
        steps = structuredClone(existing.steps);
        retried = true;
        if (meta) meta.retried = true;
      }

      if (clean.type === 'resource.gathered' || clean.type === 'world.yield_collected') {
        return handleYield(clean, digest, parsedSource, parsedTarget, effectiveWorldId, resolvedPassportId, callOpts, steps, retried);
      }
      if (clean.type === 'trade.sell' || clean.type === 'trade.buy') {
        return handleTrade(clean, digest, effectiveWorldId, resolvedPassportId, callOpts, steps, retried);
      }
      if (clean.type === 'reward.claim' || clean.type === 'quest.reward_claim') {
        return handleRewardClaim(clean, digest, effectiveWorldId, resolvedPassportId, callOpts, steps, retried);
      }
      if (clean.type === 'quest.turn_in') {
        return handleQuestTurnIn(clean, digest, effectiveWorldId, resolvedPassportId, callOpts, steps, retried);
      }
      if (clean.type === 'claimbox.withdraw') {
        return handleClaimBoxWithdraw(clean, digest, resolvedPassportId, callOpts, steps, retried);
      }
      if (WITNESS_FACT_TYPES.has(clean.type)) {
        if (!isWitnessAuthorized(clean, callOpts)) return fail('unauthorized');
        const wRes = runWitness(clean, callOpts, steps);
        if (wRes.ok === false) return wRes;
        const summary = {
          ok: true,
          applied: true,
          idempotentReplay: false,
          duplicate: false,
          ...(retried ? { retried: true } : {}),
          eventId: clean.eventId,
          type: clean.type,
          actorId: clean.actorId,
          witness: wRes.result,
        };
        return commitSettled(clean, digest, steps, summary, null);
      }
      if (clean.type.startsWith('contact.')) {
        return Object.freeze({
          ok: true,
          applied: false,
          ignored: true,
          reason: 'ignored_fact_type',
          eventId: clean.eventId,
          type: clean.type,
          actorId: clean.actorId,
        });
      }
      if (SIGNAL_FORWARD_TYPES.has(clean.type)) {
        return handleSignalForward(clean, digest, parsedSource, parsedTarget, resolvedPassportId, callOpts, steps, retried);
      }
      if (clean.type === 'facility.fuel_consumed') {
        if (!isNonEmptyTrimmed(clean.payload.hostId) || !isNonEmptyTrimmed(clean.payload.portId)) {
          return fail('invalid_payload');
        }
        const dirCheck = validatePortOperation(
          parsedSource,
          parsedTarget,
          clean.actorId,
          clean.payload.hostId,
          clean.payload.portId
        );
        if (!dirCheck.ok) return dirCheck;
      }

      return Object.freeze({
        ok: true,
        applied: false,
        ignored: true,
        reason: 'unsupported_fact_type',
        eventId: clean.eventId,
        type: clean.type,
        actorId: clean.actorId,
      });
  }

  function consume(fact, options) {
    if (disposed) return fail('disposed');
    if (busy) return fail('busy');
    busy = true;
    const meta = onOutcome
      ? {
        eventId: safeOwnString(fact, 'eventId'),
        type: safeOwnString(fact, 'type'),
        actorId: null,
        sourceKey: null,
        targetKey: null,
        gameSec: null,
        worldId: null,
        authority: null,
        frame: null,
        digest: null,
        priorDigest: null,
        parentEventId: null,
        parentReceiptId: null,
        priorClaimEventId: null,
        commandId: null,
        claimKey: null,
        receiptClaimKey: null,
        wasRestored: false,
        retried: false,
        savedPending: false,
        evictedCount: 0,
        previousRevision: revision,
      }
      : null;
    activeMeta = meta;
    try {
      const result = executeConsume(fact, options, meta);
      if (meta) emitOutcome(buildOutcomeReport(meta, result));
      return result;
    } finally {
      activeMeta = null;
      busy = false;
    }
  }

  function snapshot() {
    const portWorldId = readPort(ports.worldId);
    const ordered = Array.from(records.values())
      .sort((a, b) => compareCodePoint(a.eventId, b.eventId))
      .map((rec) => ({
        eventId: rec.eventId,
        digest: rec.digest,
        status: rec.status,
        type: rec.type,
        actorId: rec.actorId,
        gameSec: rec.gameSec,
        receiptClaimKey: rec.receiptClaimKey,
        steps: structuredClone(rec.steps),
        summary: rec.summary ? structuredClone(rec.summary) : null,
      }));
    return {
      version: 1,
      worldId: isNonEmptyTrimmed(portWorldId) ? portWorldId : null,
      revision,
      records: ordered,
    };
  }

  function prepare(snap) {
    if (disposed) return fail('disposed');
    if (busy) return fail('busy');
    const fields = readAllowedFields(snap, SNAPSHOT_KEYS, 'invalid_snapshot');
    if (fields.ok === false) return fail(fields.reason === 'dangerous_property' ? 'dangerous_property' : 'invalid_snapshot');
    if (fields.version !== 1) return fail('unsupported_version');
    if (fields.worldId !== null && !isNonEmptyTrimmed(fields.worldId)) return fail('invalid_world_id');
    const portWorldId = readPort(ports.worldId);
    if (isNonEmptyTrimmed(portWorldId) && fields.worldId !== null && fields.worldId !== portWorldId) {
      return fail('cross_world_identity');
    }
    if (!isNonNegativeSafeInt(fields.revision)) return fail('invalid_snapshot');
    if (!isDensePlainArray(fields.records) || fields.records.length > maxRecords) return fail('invalid_snapshot');

    const nextRecords = new Map();
    const nextClaimed = new Map();
    let pendingCount = 0;

    for (let i = 0; i < fields.records.length; i += 1) {
      const row = readAllowedFields(fields.records[i], RECORD_KEYS, 'invalid_snapshot');
      if (row.ok === false) return fail(row.reason === 'dangerous_property' ? 'dangerous_property' : 'invalid_snapshot');
      if (!isNonEmptyTrimmed(row.eventId) || nextRecords.has(row.eventId)) return fail('invalid_snapshot');
      if (typeof row.digest !== 'string' || !DIGEST_PATTERN.test(row.digest)) return fail('invalid_snapshot');
      if (row.status !== 'settled' && row.status !== 'pending') return fail('invalid_snapshot');
      if (!isNonEmptyTrimmed(row.type) || !isNonEmptyTrimmed(row.actorId)) return fail('invalid_snapshot');
      if (!isNonNegativeFinite(row.gameSec)) return fail('invalid_snapshot');
      if (row.receiptClaimKey !== null && !isNonEmptyTrimmed(row.receiptClaimKey)) return fail('invalid_snapshot');

      const clonedSteps = clonePureJson(row.steps, 0, new Set());
      if (!isPlainRecord(clonedSteps) || hasOwn(clonedSteps, REJECT_TAG)) return fail('invalid_snapshot');
      let clonedSummary = null;
      if (row.status === 'settled') {
        clonedSummary = clonePureJson(row.summary, 0, new Set());
        if (!isPlainRecord(clonedSummary) || hasOwn(clonedSummary, REJECT_TAG)) return fail('invalid_snapshot');
      } else {
        if (row.summary !== null) return fail('invalid_snapshot');
        pendingCount += 1;
        if (pendingCount > maxPending) return fail('invalid_snapshot');
      }

      nextRecords.set(row.eventId, {
        eventId: row.eventId,
        digest: row.digest,
        status: row.status,
        type: row.type,
        actorId: row.actorId,
        gameSec: row.gameSec === 0 ? 0 : row.gameSec,
        receiptClaimKey: row.receiptClaimKey,
        steps: clonedSteps,
        summary: clonedSummary,
      });
      if (row.receiptClaimKey && (row.status === 'settled' || clonedSteps.credit?.status)) {
        nextClaimed.set(row.receiptClaimKey, row.eventId);
      }
    }

    const nextRevision = fields.revision === 0 ? 0 : fields.revision;
    const snapWorldId = fields.worldId;
    const restoredPendingCount = pendingCount;
    const restoredSettledCount = nextRecords.size - pendingCount;
    let applied = false;
    let prevRecords = null;
    let prevClaimed = null;
    let prevRestored = null;
    let prevRevision = 0;

    function apply() {
      if (disposed || busy || applied) return;
      prevRecords = records;
      prevClaimed = claimedReceipts;
      prevRestored = restoredIds;
      prevRevision = revision;
      records = new Map();
      for (const [k, v] of nextRecords.entries()) records.set(k, structuredClone(v));
      claimedReceipts = new Map(nextClaimed);
      restoredIds = new Set(nextRecords.keys());
      revision = nextRevision;
      applied = true;
      if (onOutcome) {
        emitOutcome(Object.freeze({
          kind: 'restore',
          status: 'restored',
          worldId: snapWorldId,
          revision: nextRevision,
          previousRevision: prevRevision,
          recordCount: records.size,
          pendingCount: restoredPendingCount,
          settledCount: restoredSettledCount,
        }));
      }
    }

    function rollback() {
      if (!applied || disposed || busy) return;
      const rolledFromRevision = revision;
      records = prevRecords;
      claimedReceipts = prevClaimed;
      restoredIds = prevRestored;
      revision = prevRevision;
      prevRecords = null;
      prevClaimed = null;
      prevRestored = null;
      applied = false;
      if (onOutcome) {
        const livePending = countPending();
        emitOutcome(Object.freeze({
          kind: 'restore',
          status: 'rollback',
          worldId: snapWorldId,
          revision,
          previousRevision: rolledFromRevision,
          recordCount: records.size,
          pendingCount: livePending,
          settledCount: records.size - livePending,
        }));
      }
    }

    return Object.freeze({ apply, rollback });
  }

  function dispose() {
    disposed = true;
    onOutcome = null;
    records.clear();
    claimedReceipts.clear();
    restoredIds.clear();
  }

  return Object.freeze({ consume, snapshot, prepare, dispose });
}
