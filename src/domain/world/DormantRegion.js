/**
 * @file src/domain/world/DormantRegion.js
 * Pure, bounded, associative off-screen pressure evolution for markets and
 * monster camps, plus minimal sparse-delta validation for Turn 20
 * (docs/TURN20_SEED_AND_NPC_AI_PLAN.md section 3.6).
 *
 * Guarantees:
 * - Zero mutable module state, zero extra clocks, zero RNG draws, zero
 *   DOM/Three.js imports, and zero mutation of caller inputs.
 * - Strict descriptor-only inspection (own enumerable data properties only;
 *   never invokes getters; rejects dangerous keys, symbol keys, non-plain
 *   objects, sparse/oversized arrays, non-finite numbers, and unknown keys).
 * - Closed-form O(1) market decay (`floor(n / 2^d)`, 0 when `d >= 53`) and
 *   saturating O(k log k) camp demand evolution over `k` authoritative
 *   forage receipts (never loops over offline seconds or days).
 * - Strictly composable: advancing `a -> b` then `b -> c` yields the exact
 *   same `{ day, value }` as advancing `a -> c` directly.
 * - Rejections return deeply frozen `{ ok: false, reason }` without throwing.
 * - Keys and region rows are sorted by Unicode code point order.
 *
 * Exports and production consumers:
 * - `advancePressure`: `src/systems/RegionalTradeAndCaravans.js` (`onLongRest`),
 *   `WP-20Q` (`WildernessStream.js`), `WP-20T` (`SeedSession.js`).
 * - `projectCampPressure`: `WP-20Q` (`WildernessStream.js`, from `camp.campSummary`).
 * - `validateDormantRegions`: `WP-20T` (`SeedStateSlice.js`).
 * - `validateDormantCommit`: `WP-20T` (`SeedSession.js`, `pressure.commit`).
 */

import { parseIdentityId } from '../../core/IdentityIds.js';
import { regionSubjectKey, subjectRegionKey } from '../../world/regions/RegionSubjectKey.js';

const DORMANT_DELTA_VERSION = 1;
const MARKET_ZERO_AFTER_DAYS = 53;

const DAILY_DEMAND_PER_EATER = 1;
const DEMAND_CAP_PER_EATER = 5;
const FED_BASELINE_PER_EATER = 1;
const HUNGRY_BASELINE_PER_EATER = 4;

const MAX_CAMP_POPULATION = 256;
const MAX_DAY_RECEIPT_IDS = 64;
const MAX_RECEIPTS_PER_CALL = 256;
const DEFAULT_MAX_REGIONS = 256;
const HARD_MAX_REGIONS = 4096;
const MAX_ID_LENGTH = 256;
const MAX_SITE_KEY_LENGTH = 2048;
const HUNGER_EPSILON = 1e-9;

const DANGEROUS_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const VALID_KINDS = new Set(['market', 'camp']);
const VALID_AUTHORITIES = new Set(['solo', 'host', 'guest']);
const AUTHORITATIVE_RECEIPT_KINDS = new Set([
  'forage_receipt',
  'forage',
  'resource.gathered',
  'receipt',
]);
const NON_AUTHORITATIVE_RECEIPT_KINDS = new Set([
  'intent',
  'request',
  'proposal',
  'plan',
  'candidate',
]);
const AUTHORITATIVE_OUTCOMES = new Set(['granted', 'committed']);
const NON_AUTHORITATIVE_OUTCOMES = new Set([
  'rejected',
  'denied',
  'retry',
  'proposed',
  'planned',
  'cancelled',
  'expired',
]);

const ADVANCE_INPUT_KEYS = new Set(['kind', 'fromDay', 'toDay', 'value']);
const MARKET_VALUE_KEYS = new Set(['netBought', 'netSold']);
const CAMP_VALUE_KEYS = new Set([
  'demand',
  'maxDemand',
  'eaterCount',
  'livingCount',
  'hunger',
  'dayReceiptIds',
  'receipts',
  'worldId',
  'campId',
  'regionKey',
]);
const CAMP_PERSISTED_VALUE_KEYS = new Set([
  'demand',
  'maxDemand',
  'eaterCount',
  'livingCount',
  'hunger',
  'dayReceiptIds',
]);
const RECEIPT_KEYS = new Set([
  'receiptId',
  'commandId',
  'eventId',
  'day',
  'amount',
  'ok',
  'committed',
  'outcome',
  'authority',
  'replay',
  'kind',
  'worldId',
  'campId',
  'regionKey',
  'actorId',
  'siteKey',
]);
const SUMMARY_KEYS = new Set([
  'campId',
  'regionId',
  'livingCount',
  'eaterCount',
  'hungryCount',
  'lastDay',
  'passageUntil',
  'alarmed',
  'hasOffer',
]);
const PROJECT_OPTIONS_KEYS = new Set([
  'day',
  'toDay',
  'previous',
  'receipts',
  'worldId',
  'regionKey',
]);
const ENTRY_KEYS = new Set(['day', 'value']);
const ROW_KEYS = new Set([
  'version',
  'worldId',
  'generatorVersion',
  'domainId',
  'floorId',
  'regionId',
  'kind',
  'campId',
  'marketId',
  'day',
  'value',
]);
const VALIDATE_REGIONS_OPTIONS_KEYS = new Set([
  'worldId',
  'generatorVersion',
  'supportedGeneratorVersions',
  'domainId',
  'allowedDomainIds',
  'maxRegions',
  'requireSorted',
]);
const COMMIT_INPUT_KEYS = new Set([
  'kind',
  'regionKey',
  'campId',
  'marketId',
  'expectedDay',
  'next',
  'previous',
  'version',
  'generatorVersion',
  'hasConfirmedInput',
  'allowPopulationChange',
]);
const COMMIT_OPTIONS_KEYS = new Set([
  'worldId',
  'generatorVersion',
  'supportedGeneratorVersions',
  'domainId',
  'allowedDomainIds',
  'authority',
  'currentCount',
  'maxRegions',
]);

const hasOwn = (obj, key) => Object.prototype.hasOwnProperty.call(obj, key);
const fail = (reason, extra) => Object.freeze(extra ? { ok: false, reason, ...extra } : { ok: false, reason });
const cleanZero = (v) => (v === 0 ? 0 : v);
const isSafeInt = (v) => typeof v === 'number' && Number.isSafeInteger(v);
const isNonNegSafeInt = (v) => isSafeInt(v) && v >= 0;
const isPosSafeInt = (v) => isSafeInt(v) && v >= 1;
const isNonEmptyTrimmed = (v) => typeof v === 'string' && v.length > 0 && v.trim() === v;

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

function readAllowedRecord(value, allowed, invalidReason, maxKeys = 32) {
  if (!isPlainRecord(value)) return fail(invalidReason);
  const keys = Reflect.ownKeys(value);
  if (keys.length > maxKeys) return fail(invalidReason);
  const out = {};
  for (let i = 0; i < keys.length; i += 1) {
    const k = keys[i];
    if (typeof k !== 'string') return fail('invalid_field_key');
    if (DANGEROUS_KEYS.has(k)) return fail('dangerous_property');
    const desc = Object.getOwnPropertyDescriptor(value, k);
    if (!desc) return fail(invalidReason);
    if (!hasOwn(desc, 'value')) return fail('accessor_property');
    if (!desc.enumerable) return fail('non_enumerable_property');
    if (!allowed.has(k)) return fail('unknown_field');
    out[k] = desc.value;
  }
  return { ok: true, value: out };
}

function isValidWorldId(value) {
  if (!isNonEmptyTrimmed(value) || value.length > MAX_ID_LENGTH) return false;
  const parsed = parseIdentityId(value);
  return !parsed.valid || parsed.kind === 'world';
}

function isValidEntityId(value) {
  return isNonEmptyTrimmed(value) && value.length <= MAX_ID_LENGTH;
}

function sameStringArray(a, b) {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i += 1) {
    if (a[i] !== b[i]) return false;
  }
  return true;
}

function isSortedStrings(list) {
  for (let i = 1; i < list.length; i += 1) {
    if (compareCodePoint(list[i - 1], list[i]) >= 0) return false;
  }
  return true;
}

function decayHalvingClosedForm(amount, days) {
  if (amount === 0 || days >= MARKET_ZERO_AFTER_DAYS) return 0;
  if (days === 0) return amount;
  return cleanZero(Math.floor(amount / (2 ** days)));
}

function addDemandSaturating(current, eaterCount, days, maxDemand) {
  if (eaterCount === 0 || days === 0 || current >= maxDemand) return current;
  const headroom = maxDemand - current;
  const daily = eaterCount * DAILY_DEMAND_PER_EATER;
  if (days >= Math.ceil(headroom / daily)) return maxDemand;
  return current + days * daily;
}

function computeHunger(demand, maxDemand) {
  if (maxDemand === 0 || demand === 0) return 0;
  if (demand >= maxDemand) return 1;
  return demand / maxDemand;
}

function readDayReceiptIds(raw, requireSorted = false) {
  if (!isDensePlainArray(raw)) return fail('invalid_day_receipt_ids');
  if (raw.length > MAX_DAY_RECEIPT_IDS) return fail('too_many_receipts');
  const seen = new Set();
  const list = new Array(raw.length);
  for (let i = 0; i < raw.length; i += 1) {
    const item = raw[i];
    if (!isValidEntityId(item)) return fail('invalid_day_receipt_ids');
    if (seen.has(item)) return fail('duplicate_receipt_id');
    seen.add(item);
    list[i] = item;
  }
  if (requireSorted && !isSortedStrings(list)) return fail('unsorted_day_receipt_ids');
  list.sort(compareCodePoint);
  return { ok: true, value: Object.freeze(list) };
}

function parseMarketValue(raw) {
  const checked = readAllowedRecord(raw, MARKET_VALUE_KEYS, 'invalid_market_value');
  if (!checked.ok) return checked;
  const rec = checked.value;
  if (!hasOwn(rec, 'netBought') || !hasOwn(rec, 'netSold')) return fail('invalid_market_value');
  if (!isNonNegSafeInt(rec.netBought) || !isNonNegSafeInt(rec.netSold)) {
    return fail('invalid_market_value');
  }
  return {
    ok: true,
    value: Object.freeze({
      netBought: cleanZero(rec.netBought),
      netSold: cleanZero(rec.netSold),
    }),
  };
}

function parseCampBaseValue(raw, { allowEphemeral = false, requireSorted = false } = {}) {
  const allowed = allowEphemeral ? CAMP_VALUE_KEYS : CAMP_PERSISTED_VALUE_KEYS;
  const checked = readAllowedRecord(raw, allowed, 'invalid_camp_value');
  if (!checked.ok) return checked;
  const rec = checked.value;

  if (!hasOwn(rec, 'eaterCount') || !isNonNegSafeInt(rec.eaterCount) || rec.eaterCount > MAX_CAMP_POPULATION) {
    return fail('invalid_camp_value');
  }
  const eaterCount = cleanZero(rec.eaterCount);

  let livingCount = eaterCount;
  if (hasOwn(rec, 'livingCount')) {
    if (!isNonNegSafeInt(rec.livingCount) || rec.livingCount < eaterCount || rec.livingCount > MAX_CAMP_POPULATION) {
      return fail('invalid_camp_value');
    }
    livingCount = cleanZero(rec.livingCount);
  }

  const expectedMaxDemand = cleanZero(eaterCount * DEMAND_CAP_PER_EATER);
  if (hasOwn(rec, 'maxDemand')) {
    if (!isNonNegSafeInt(rec.maxDemand) || cleanZero(rec.maxDemand) !== expectedMaxDemand) {
      return fail('invalid_max_demand');
    }
  }

  if (!hasOwn(rec, 'demand') || !isNonNegSafeInt(rec.demand) || rec.demand > expectedMaxDemand) {
    return fail('invalid_camp_value');
  }
  const demand = cleanZero(rec.demand);
  const expectedHunger = computeHunger(demand, expectedMaxDemand);

  if (hasOwn(rec, 'hunger')) {
    if (typeof rec.hunger !== 'number' || !Number.isFinite(rec.hunger) || rec.hunger < 0 || rec.hunger > 1) {
      return fail('invalid_camp_value');
    }
    if (Math.abs(rec.hunger - expectedHunger) > HUNGER_EPSILON) {
      return fail('inconsistent_hunger');
    }
  }

  let dayReceiptIds = Object.freeze([]);
  if (hasOwn(rec, 'dayReceiptIds')) {
    const parsedIds = readDayReceiptIds(rec.dayReceiptIds, requireSorted);
    if (!parsedIds.ok) return parsedIds;
    dayReceiptIds = parsedIds.value;
  }

  const canonical = Object.freeze({
    demand,
    maxDemand: expectedMaxDemand,
    eaterCount,
    livingCount,
    hunger: expectedHunger,
    dayReceiptIds,
  });

  if (!allowEphemeral) return { ok: true, value: canonical };

  let contextWorldId;
  if (hasOwn(rec, 'worldId')) {
    if (!isValidWorldId(rec.worldId)) return fail('invalid_world_id');
    contextWorldId = rec.worldId;
  }

  let contextCampId;
  if (hasOwn(rec, 'campId')) {
    if (!isValidEntityId(rec.campId)) return fail('invalid_camp_id');
    contextCampId = rec.campId;
  }

  let contextRegion = null;
  if (hasOwn(rec, 'regionKey')) {
    const norm = regionSubjectKey(rec.regionKey, contextWorldId);
    if (norm.ok === false) return norm;
    contextRegion = norm;
    if (contextWorldId === undefined) contextWorldId = norm.worldId;
  }

  let receipts;
  if (hasOwn(rec, 'receipts')) {
    receipts = rec.receipts;
  }

  return {
    ok: true,
    value: canonical,
    receipts,
    contextWorldId,
    contextCampId,
    contextRegion,
  };
}

function parseReceipts(raw, fromDay, toDay, existingDayIds, context) {
  if (raw === undefined) return { ok: true, byDay: new Map(), appliedOnToDay: new Set(fromDay === toDay ? existingDayIds : []) };
  if (!isDensePlainArray(raw)) return fail('invalid_receipts');
  if (raw.length > MAX_RECEIPTS_PER_CALL) return fail('too_many_receipts');

  const priorSet = new Set(existingDayIds);
  const seenCommitted = new Map();

  for (let i = 0; i < raw.length; i += 1) {
    const checked = readAllowedRecord(raw[i], RECEIPT_KEYS, 'invalid_receipt');
    if (!checked.ok) return checked;
    const rec = checked.value;

    const idCandidate = hasOwn(rec, 'receiptId')
      ? rec.receiptId
      : (hasOwn(rec, 'eventId') ? rec.eventId : rec.commandId);
    if (!isValidEntityId(idCandidate)) return fail('invalid_receipt');
    if (hasOwn(rec, 'receiptId') && !isValidEntityId(rec.receiptId)) return fail('invalid_receipt');
    if (hasOwn(rec, 'eventId') && !isValidEntityId(rec.eventId)) return fail('invalid_receipt');
    if (hasOwn(rec, 'commandId') && !isValidEntityId(rec.commandId)) return fail('invalid_receipt');

    if (!hasOwn(rec, 'day') || !isNonNegSafeInt(rec.day)) return fail('invalid_receipt');
    const day = cleanZero(rec.day);

    let amount = 1;
    if (hasOwn(rec, 'amount')) {
      if (!isNonNegSafeInt(rec.amount)) return fail('invalid_receipt');
      amount = cleanZero(rec.amount);
    }

    if (hasOwn(rec, 'ok') && typeof rec.ok !== 'boolean') return fail('invalid_receipt');
    if (hasOwn(rec, 'committed') && typeof rec.committed !== 'boolean') return fail('invalid_receipt');
    if (hasOwn(rec, 'replay') && typeof rec.replay !== 'boolean') return fail('invalid_receipt');
    if (hasOwn(rec, 'actorId') && !isValidEntityId(rec.actorId)) return fail('invalid_receipt');

    if (hasOwn(rec, 'authority')) {
      if (typeof rec.authority !== 'string' || !VALID_AUTHORITIES.has(rec.authority)) {
        return fail('invalid_receipt');
      }
      if (rec.authority === 'guest') return fail('guest_authority');
    }

    if (hasOwn(rec, 'kind')) {
      if (typeof rec.kind !== 'string' || (!AUTHORITATIVE_RECEIPT_KINDS.has(rec.kind) && !NON_AUTHORITATIVE_RECEIPT_KINDS.has(rec.kind))) {
        return fail('invalid_receipt');
      }
    }

    if (hasOwn(rec, 'outcome')) {
      if (typeof rec.outcome !== 'string' || (!AUTHORITATIVE_OUTCOMES.has(rec.outcome) && !NON_AUTHORITATIVE_OUTCOMES.has(rec.outcome))) {
        return fail('invalid_receipt');
      }
    }

    if (hasOwn(rec, 'worldId')) {
      if (!isValidWorldId(rec.worldId)) return fail('invalid_world_id');
      if (context.worldId !== undefined && rec.worldId !== context.worldId) {
        return fail('cross_world_identity');
      }
    }

    if (hasOwn(rec, 'campId')) {
      if (!isValidEntityId(rec.campId)) return fail('invalid_camp_id');
      if (context.campId !== undefined && rec.campId !== context.campId) {
        return fail('cross_camp_receipt');
      }
    }

    if (hasOwn(rec, 'regionKey')) {
      const normRegion = regionSubjectKey(rec.regionKey, context.worldId ?? rec.worldId);
      if (normRegion.ok === false) return normRegion;
      if (context.region && normRegion.encoded !== context.region.encoded) {
        return fail('cross_region_receipt');
      }
    }

    if (hasOwn(rec, 'siteKey')) {
      if (!isNonEmptyTrimmed(rec.siteKey) || rec.siteKey.length > MAX_SITE_KEY_LENGTH) {
        return fail('invalid_receipt');
      }
      if (rec.siteKey[0] === '[') {
        const siteRegion = subjectRegionKey(rec.siteKey, context.worldId ?? rec.worldId);
        if (siteRegion && siteRegion.ok === false) return siteRegion;
        if (
          siteRegion &&
          context.region &&
          (siteRegion.domainId !== context.region.domainId || siteRegion.floorId !== context.region.floorId)
        ) {
          return fail('cross_domain_identity');
        }
      }
    }

    // Only authoritative, committed, non-replay receipts may deduct camp demand.
    const isIntent = hasOwn(rec, 'kind') && NON_AUTHORITATIVE_RECEIPT_KINDS.has(rec.kind);
    const isFailedOutcome = hasOwn(rec, 'outcome') && NON_AUTHORITATIVE_OUTCOMES.has(rec.outcome);
    const isAuthoritative =
      !isIntent &&
      !isFailedOutcome &&
      rec.replay !== true &&
      rec.ok !== false &&
      rec.committed !== false &&
      (rec.ok === true || rec.committed === true);

    if (!isAuthoritative) continue;

    const prev = seenCommitted.get(idCandidate);
    if (prev) {
      if (prev.day !== day || prev.amount !== amount) return fail('conflicting_receipt');
      continue;
    }
    seenCommitted.set(idCandidate, { id: idCandidate, day, amount });
  }

  const byDay = new Map();
  const appliedOnToDay = new Set(fromDay === toDay ? existingDayIds : []);

  for (const entry of seenCommitted.values()) {
    if (entry.day < fromDay || entry.day > toDay) continue;
    if (entry.day === fromDay && priorSet.has(entry.id)) continue;

    const prevAmount = byDay.get(entry.day) ?? 0;
    byDay.set(entry.day, Math.min(Number.MAX_SAFE_INTEGER, prevAmount + entry.amount));

    if (entry.day === toDay) {
      appliedOnToDay.add(entry.id);
    }
  }

  if (appliedOnToDay.size > MAX_DAY_RECEIPT_IDS) return fail('too_many_receipts');

  return { ok: true, byDay, appliedOnToDay };
}

function checkVersion(version) {
  if (!isSafeInt(version)) return fail('invalid_version');
  if (version < DORMANT_DELTA_VERSION) return fail('stale_version');
  if (version > DORMANT_DELTA_VERSION) return fail('unsupported_version');
  return { ok: true, value: DORMANT_DELTA_VERSION };
}

function checkGeneratorVersion(genVersion, expected, supportedSet) {
  if (!isPosSafeInt(genVersion)) return fail('invalid_generator_version');
  if (expected !== undefined) {
    if (genVersion < expected) return fail('stale_generator_version');
    if (genVersion > expected) return fail('unsupported_generator_version');
  }
  if (supportedSet && !supportedSet.has(genVersion)) {
    return fail('unsupported_generator_version');
  }
  return { ok: true, value: genVersion };
}

function readSupportedGeneratorVersions(raw) {
  if (!isDensePlainArray(raw) || raw.length === 0 || raw.length > 64) {
    return fail('invalid_options');
  }
  const set = new Set();
  for (let i = 0; i < raw.length; i += 1) {
    if (!isPosSafeInt(raw[i])) return fail('invalid_options');
    set.add(raw[i]);
  }
  return { ok: true, value: set };
}

function readAllowedDomainIds(raw) {
  if (!isDensePlainArray(raw) || raw.length === 0 || raw.length > 64) {
    return fail('invalid_options');
  }
  const set = new Set();
  for (let i = 0; i < raw.length; i += 1) {
    if (!isSafeInt(raw[i])) return fail('invalid_options');
    set.add(cleanZero(raw[i]));
  }
  return { ok: true, value: set };
}

function readMaxRegions(raw) {
  if (!isNonNegSafeInt(raw) || raw > HARD_MAX_REGIONS) return fail('invalid_options');
  return { ok: true, value: cleanZero(raw) };
}

function checkDomain(domainId, expectedDomainId, allowedDomainIds) {
  if (expectedDomainId !== undefined && domainId !== expectedDomainId) {
    return fail('cross_domain_identity');
  }
  if (allowedDomainIds && !allowedDomainIds.has(domainId)) {
    return fail('cross_domain_identity');
  }
  return { ok: true };
}

function parseEntry(raw, kind, { requireSorted = false } = {}) {
  const checked = readAllowedRecord(raw, ENTRY_KEYS, 'invalid_pressure_entry');
  if (!checked.ok) return checked;
  const rec = checked.value;
  if (!hasOwn(rec, 'day') || !isNonNegSafeInt(rec.day)) return fail('invalid_day');
  if (!hasOwn(rec, 'value')) return fail('invalid_pressure_entry');
  const parsedVal = kind === 'market'
    ? parseMarketValue(rec.value)
    : parseCampBaseValue(rec.value, { allowEphemeral: false, requireSorted });
  if (!parsedVal.ok) return parsedVal;
  return {
    ok: true,
    value: Object.freeze({
      day: cleanZero(rec.day),
      value: parsedVal.value,
    }),
  };
}

function rowEntityId(row) {
  return row.kind === 'camp' ? row.campId : row.marketId;
}

function compareInt(a, b) {
  return a < b ? -1 : a > b ? 1 : 0;
}

function compareRows(a, b) {
  return (
    compareCodePoint(a.worldId, b.worldId) ||
    compareInt(a.domainId, b.domainId) ||
    compareInt(a.floorId, b.floorId) ||
    compareCodePoint(a.regionId, b.regionId) ||
    compareCodePoint(a.kind, b.kind) ||
    compareCodePoint(rowEntityId(a), rowEntityId(b))
  );
}

function parseSparseRow(raw, constraints) {
  const checked = readAllowedRecord(raw, ROW_KEYS, 'invalid_region_row');
  if (!checked.ok) return checked;
  const rec = checked.value;

  if (!hasOwn(rec, 'version')) return fail('invalid_version');
  const ver = checkVersion(rec.version);
  if (!ver.ok) return ver;

  if (!hasOwn(rec, 'worldId') || !isValidWorldId(rec.worldId)) return fail('invalid_world_id');
  if (constraints.worldId !== undefined && rec.worldId !== constraints.worldId) {
    return fail('cross_world_identity');
  }

  if (!hasOwn(rec, 'generatorVersion')) return fail('invalid_generator_version');
  const gen = checkGeneratorVersion(
    rec.generatorVersion,
    constraints.generatorVersion,
    constraints.supportedGeneratorVersions
  );
  if (!gen.ok) return gen;

  if (!hasOwn(rec, 'domainId') || !hasOwn(rec, 'floorId') || !hasOwn(rec, 'regionId')) {
    return fail('invalid_region_row');
  }
  const region = regionSubjectKey(
    {
      worldId: rec.worldId,
      domainId: rec.domainId,
      floorId: rec.floorId,
      regionId: rec.regionId,
    },
    constraints.worldId
  );
  if (region.ok === false) return region;

  const domCheck = checkDomain(region.domainId, constraints.domainId, constraints.allowedDomainIds);
  if (!domCheck.ok) return domCheck;

  if (!hasOwn(rec, 'kind') || typeof rec.kind !== 'string' || !VALID_KINDS.has(rec.kind)) {
    return fail('invalid_kind');
  }
  const kind = rec.kind;

  if (kind === 'camp') {
    if (!hasOwn(rec, 'campId') || hasOwn(rec, 'marketId') || !isValidEntityId(rec.campId)) {
      return fail('invalid_camp_id');
    }
  } else {
    if (!hasOwn(rec, 'marketId') || hasOwn(rec, 'campId') || !isValidEntityId(rec.marketId)) {
      return fail('invalid_market_id');
    }
  }

  if (!hasOwn(rec, 'day') || !isNonNegSafeInt(rec.day)) return fail('invalid_day');
  if (!hasOwn(rec, 'value')) return fail('invalid_region_row');

  const parsedVal = kind === 'market'
    ? parseMarketValue(rec.value)
    : parseCampBaseValue(rec.value, { allowEphemeral: false, requireSorted: constraints.requireSorted });
  if (!parsedVal.ok) return parsedVal;

  const entityId = kind === 'camp' ? rec.campId : rec.marketId;
  const row = Object.freeze({
    version: ver.value,
    worldId: region.worldId,
    generatorVersion: gen.value,
    domainId: region.domainId,
    floorId: region.floorId,
    regionId: region.regionId,
    kind,
    ...(kind === 'camp' ? { campId: entityId } : { marketId: entityId }),
    day: cleanZero(rec.day),
    value: parsedVal.value,
  });

  return { ok: true, value: row, region };
}

function sameMarketValue(a, b) {
  return a.netBought === b.netBought && a.netSold === b.netSold;
}

function sameCampValue(a, b) {
  return (
    a.demand === b.demand &&
    a.maxDemand === b.maxDemand &&
    a.eaterCount === b.eaterCount &&
    a.livingCount === b.livingCount &&
    sameStringArray(a.dayReceiptIds, b.dayReceiptIds)
  );
}

function isSubsetStrings(smaller, larger) {
  if (smaller.length > larger.length) return false;
  const set = new Set(larger);
  for (let i = 0; i < smaller.length; i += 1) {
    if (!set.has(smaller[i])) return false;
  }
  return true;
}

/**
 * Advances a market or camp pressure value across verified absolute integer days
 * `[fromDay, toDay]` in bounded time without iterating over offline days or seconds.
 *
 * Returns a deeply frozen `{ day, value }` or a deeply frozen `{ ok: false, reason }`.
 *
 * @param {{ kind: 'market' | 'camp', fromDay: number, toDay: number, value: object }} input
 */
export function advancePressure(input) {
  const checked = readAllowedRecord(input, ADVANCE_INPUT_KEYS, 'invalid_input');
  if (!checked.ok) return checked;
  const rec = checked.value;

  if (!hasOwn(rec, 'kind') || typeof rec.kind !== 'string' || !VALID_KINDS.has(rec.kind)) {
    return fail('invalid_kind');
  }
  if (!hasOwn(rec, 'fromDay') || !hasOwn(rec, 'toDay')) return fail('invalid_day');
  if (!isNonNegSafeInt(rec.fromDay) || !isNonNegSafeInt(rec.toDay)) return fail('invalid_day');
  const fromDay = cleanZero(rec.fromDay);
  const toDay = cleanZero(rec.toDay);
  if (toDay < fromDay) return fail('non_monotonic_day');
  if (!hasOwn(rec, 'value')) return fail('invalid_value');

  const deltaDays = toDay - fromDay;

  if (rec.kind === 'market') {
    const parsed = parseMarketValue(rec.value);
    if (!parsed.ok) return parsed;
    return Object.freeze({
      day: toDay,
      value: Object.freeze({
        netBought: decayHalvingClosedForm(parsed.value.netBought, deltaDays),
        netSold: decayHalvingClosedForm(parsed.value.netSold, deltaDays),
      }),
    });
  }

  const parsed = parseCampBaseValue(rec.value, { allowEphemeral: true });
  if (!parsed.ok) return parsed;

  const base = parsed.value;
  const receiptPlan = parseReceipts(
    parsed.receipts,
    fromDay,
    toDay,
    base.dayReceiptIds,
    {
      worldId: parsed.contextWorldId,
      campId: parsed.contextCampId,
      region: parsed.contextRegion,
    }
  );
  if (!receiptPlan.ok) return receiptPlan;

  let demand = base.demand;
  let cursorDay = fromDay;

  if (receiptPlan.byDay.size > 0) {
    const receiptDays = Array.from(receiptPlan.byDay.keys()).sort((a, b) => a - b);
    for (let i = 0; i < receiptDays.length; i += 1) {
      const rDay = receiptDays[i];
      if (rDay > cursorDay) {
        demand = addDemandSaturating(demand, base.eaterCount, rDay - cursorDay, base.maxDemand);
        cursorDay = rDay;
      }
      const deduct = receiptPlan.byDay.get(rDay);
      demand = deduct >= demand ? 0 : demand - deduct;
    }
  }

  if (toDay > cursorDay) {
    demand = addDemandSaturating(demand, base.eaterCount, toDay - cursorDay, base.maxDemand);
  }

  const nextReceiptIds = Array.from(receiptPlan.appliedOnToDay).sort(compareCodePoint);
  const hunger = computeHunger(demand, base.maxDemand);

  return Object.freeze({
    day: toDay,
    value: Object.freeze({
      demand: cleanZero(demand),
      maxDemand: base.maxDemand,
      eaterCount: base.eaterCount,
      livingCount: base.livingCount,
      hunger,
      dayReceiptIds: Object.freeze(nextReceiptIds),
    }),
  });
}

/**
 * Projects a camp's public `camp.campSummary(campId)` snapshot (plus an optional
 * prior persisted `{ day, value }` entry and optional authoritative forage receipts)
 * into a bounded camp pressure record and `hunger` value in `[0, 1]` for `WP-20Q`.
 *
 * Never accesses private `CampSimulation` internals and never mutates inputs.
 *
 * @param {object} summary
 * @param {object} [options]
 */
export function projectCampPressure(summary, options = {}) {
  const sumChecked = readAllowedRecord(summary, SUMMARY_KEYS, 'invalid_camp_summary');
  if (!sumChecked.ok) return sumChecked;
  const sum = sumChecked.value;

  const optChecked = readAllowedRecord(options, PROJECT_OPTIONS_KEYS, 'invalid_options');
  if (!optChecked.ok) return optChecked;
  const opt = optChecked.value;

  if (!hasOwn(sum, 'livingCount') || !isNonNegSafeInt(sum.livingCount) || sum.livingCount > MAX_CAMP_POPULATION) {
    return fail('invalid_camp_summary');
  }
  const livingCount = cleanZero(sum.livingCount);

  if (!hasOwn(sum, 'eaterCount') || !isNonNegSafeInt(sum.eaterCount) || sum.eaterCount > livingCount) {
    return fail('invalid_camp_summary');
  }
  const eaterCount = cleanZero(sum.eaterCount);

  let hungryCount = 0;
  if (hasOwn(sum, 'hungryCount')) {
    if (!isNonNegSafeInt(sum.hungryCount) || sum.hungryCount > eaterCount) {
      return fail('invalid_camp_summary');
    }
    hungryCount = cleanZero(sum.hungryCount);
  }

  let summaryLastDay = null;
  if (hasOwn(sum, 'lastDay') && sum.lastDay !== null) {
    if (!isNonNegSafeInt(sum.lastDay)) return fail('invalid_camp_summary');
    summaryLastDay = cleanZero(sum.lastDay);
  }

  let summaryCampId;
  if (hasOwn(sum, 'campId')) {
    if (!isValidEntityId(sum.campId)) return fail('invalid_camp_summary');
    summaryCampId = sum.campId;
  }

  let summaryRegionId;
  if (hasOwn(sum, 'regionId')) {
    if (!isValidEntityId(sum.regionId)) return fail('invalid_camp_summary');
    summaryRegionId = sum.regionId;
  }

  if (hasOwn(sum, 'passageUntil') && sum.passageUntil !== null && !isNonNegSafeInt(sum.passageUntil)) {
    return fail('invalid_camp_summary');
  }
  if (hasOwn(sum, 'alarmed') && typeof sum.alarmed !== 'boolean') return fail('invalid_camp_summary');
  if (hasOwn(sum, 'hasOffer') && typeof sum.hasOffer !== 'boolean') return fail('invalid_camp_summary');

  let worldId;
  if (hasOwn(opt, 'worldId')) {
    if (!isValidWorldId(opt.worldId)) return fail('invalid_world_id');
    worldId = opt.worldId;
  }

  let region = null;
  if (hasOwn(opt, 'regionKey')) {
    const norm = regionSubjectKey(opt.regionKey, worldId);
    if (norm.ok === false) return norm;
    region = norm;
    if (worldId === undefined) worldId = norm.worldId;
    if (summaryRegionId !== undefined && norm.regionId !== summaryRegionId) {
      return fail('cross_region_camp');
    }
  }

  let previous = null;
  if (hasOwn(opt, 'previous') && opt.previous !== null && opt.previous !== undefined) {
    const prevParsed = parseEntry(opt.previous, 'camp');
    if (!prevParsed.ok) return prevParsed;
    previous = prevParsed.value;
  }

  const hasDay = hasOwn(opt, 'day');
  const hasToDay = hasOwn(opt, 'toDay');
  let targetDay;
  if (hasDay) {
    if (!isNonNegSafeInt(opt.day)) return fail('invalid_day');
    targetDay = cleanZero(opt.day);
  }
  if (hasToDay) {
    if (!isNonNegSafeInt(opt.toDay)) return fail('invalid_day');
    const cleanTo = cleanZero(opt.toDay);
    if (targetDay !== undefined && targetDay !== cleanTo) return fail('conflicting_day');
    targetDay = cleanTo;
  }
  if (targetDay === undefined) {
    if (summaryLastDay !== null) targetDay = summaryLastDay;
    else if (previous !== null) targetDay = previous.day;
    else return fail('invalid_day');
  }

  const expectedDay = previous !== null ? previous.day : null;
  const fromDay = previous !== null ? previous.day : (summaryLastDay !== null ? summaryLastDay : targetDay);
  const maxDemand = cleanZero(eaterCount * DEMAND_CAP_PER_EATER);
  const freshBaseline = () =>
    cleanZero(hungryCount * HUNGRY_BASELINE_PER_EATER + (eaterCount - hungryCount) * FED_BASELINE_PER_EATER);

  let baseDemand;
  let baseReceiptIds = Object.freeze([]);
  if (previous !== null) {
    const prevVal = previous.value;
    baseReceiptIds = prevVal.dayReceiptIds;
    if (eaterCount === 0) {
      baseDemand = 0;
    } else if (prevVal.eaterCount === eaterCount) {
      baseDemand = prevVal.demand;
    } else if (prevVal.eaterCount === 0) {
      baseDemand = freshBaseline();
    } else {
      baseDemand = Math.min(maxDemand, Math.floor((prevVal.demand * eaterCount) / prevVal.eaterCount));
    }
  } else {
    baseDemand = freshBaseline();
  }

  const advanceInputValue = {
    demand: baseDemand,
    maxDemand,
    eaterCount,
    livingCount,
    dayReceiptIds: baseReceiptIds,
  };
  if (hasOwn(opt, 'receipts')) advanceInputValue.receipts = opt.receipts;
  if (worldId !== undefined) advanceInputValue.worldId = worldId;
  if (summaryCampId !== undefined) advanceInputValue.campId = summaryCampId;
  if (region !== null) advanceInputValue.regionKey = region.encoded;

  const stepped = advancePressure({
    kind: 'camp',
    fromDay,
    toDay: targetDay,
    value: advanceInputValue,
  });
  if (stepped.ok === false) return stepped;

  const changed =
    previous === null ||
    previous.day !== stepped.day ||
    !sameCampValue(previous.value, stepped.value);
  const needsWrite = changed && (previous !== null || eaterCount > 0);

  return Object.freeze({
    day: stepped.day,
    expectedDay,
    value: stepped.value,
    next: stepped,
    hunger: stepped.value.hunger,
    demand: stepped.value.demand,
    maxDemand: stepped.value.maxDemand,
    eaterCount: stepped.value.eaterCount,
    livingCount: stepped.value.livingCount,
    changed,
    needsWrite,
  });
}

/**
 * Validates and canonically sorts the bounded sparse `regions` array persisted
 * inside `extensions.tier0Services.seedState` for `WP-20T`.
 *
 * Returns frozen `{ ok: true, regions, count }` or frozen `{ ok: false, reason, index? }`.
 *
 * @param {Array<object>} regions
 * @param {object} [options]
 */
export function validateDormantRegions(regions, options = {}) {
  const optChecked = readAllowedRecord(options, VALIDATE_REGIONS_OPTIONS_KEYS, 'invalid_options');
  if (!optChecked.ok) return optChecked;
  const opt = optChecked.value;

  const constraints = {
    worldId: undefined,
    generatorVersion: undefined,
    supportedGeneratorVersions: null,
    domainId: undefined,
    allowedDomainIds: null,
    requireSorted: false,
  };

  if (hasOwn(opt, 'worldId')) {
    if (!isValidWorldId(opt.worldId)) return fail('invalid_world_id');
    constraints.worldId = opt.worldId;
  }
  if (hasOwn(opt, 'generatorVersion')) {
    if (!isPosSafeInt(opt.generatorVersion)) return fail('invalid_options');
    constraints.generatorVersion = opt.generatorVersion;
  }
  if (hasOwn(opt, 'supportedGeneratorVersions')) {
    const sup = readSupportedGeneratorVersions(opt.supportedGeneratorVersions);
    if (!sup.ok) return sup;
    constraints.supportedGeneratorVersions = sup.value;
  }
  if (hasOwn(opt, 'domainId')) {
    if (!isSafeInt(opt.domainId)) return fail('invalid_options');
    constraints.domainId = cleanZero(opt.domainId);
  }
  if (hasOwn(opt, 'allowedDomainIds')) {
    const doms = readAllowedDomainIds(opt.allowedDomainIds);
    if (!doms.ok) return doms;
    constraints.allowedDomainIds = doms.value;
  }
  let maxRegions = DEFAULT_MAX_REGIONS;
  if (hasOwn(opt, 'maxRegions')) {
    const cap = readMaxRegions(opt.maxRegions);
    if (!cap.ok) return cap;
    maxRegions = cap.value;
  }
  if (hasOwn(opt, 'requireSorted')) {
    if (typeof opt.requireSorted !== 'boolean') return fail('invalid_options');
    constraints.requireSorted = opt.requireSorted;
  }

  if (!isDensePlainArray(regions)) return fail('invalid_regions');
  if (regions.length > maxRegions) return fail('capacity_exceeded');

  const seenKeys = new Set();
  const parsedRows = new Array(regions.length);
  for (let i = 0; i < regions.length; i += 1) {
    const parsed = parseSparseRow(regions[i], constraints);
    if (!parsed.ok) return fail(parsed.reason, { index: i });
    const row = parsed.value;
    const uniqueKey = JSON.stringify([
      row.worldId,
      row.domainId,
      row.floorId,
      row.regionId,
      row.kind,
      rowEntityId(row),
    ]);
    if (seenKeys.has(uniqueKey)) return fail('duplicate_region_row', { index: i });
    seenKeys.add(uniqueKey);
    if (constraints.requireSorted && i > 0 && compareRows(parsedRows[i - 1], row) >= 0) {
      return fail('unsorted_regions', { index: i });
    }
    parsedRows[i] = row;
  }

  parsedRows.sort(compareRows);
  return Object.freeze({
    ok: true,
    regions: Object.freeze(parsedRows),
    count: parsedRows.length,
  });
}

/**
 * Validates a single compare-and-swap `pressure.commit(regionKey, campId, expectedDay, next)`
 * transition and returns the canonical sparse row for `WP-20T`.
 *
 * Returns frozen `{ ok: true, applied, entry, row }` or frozen `{ ok: false, reason }`.
 *
 * @param {object} input
 * @param {object} [options]
 */
export function validateDormantCommit(input, options = {}) {
  const inChecked = readAllowedRecord(input, COMMIT_INPUT_KEYS, 'invalid_commit');
  if (!inChecked.ok) return inChecked;
  const rec = inChecked.value;

  const optChecked = readAllowedRecord(options, COMMIT_OPTIONS_KEYS, 'invalid_options');
  if (!optChecked.ok) return optChecked;
  const opt = optChecked.value;

  if (hasOwn(opt, 'authority')) {
    if (typeof opt.authority !== 'string' || !VALID_AUTHORITIES.has(opt.authority)) {
      return fail('invalid_options');
    }
    if (opt.authority === 'guest') return fail('guest_authority');
  }

  let expectedWorldId;
  if (hasOwn(opt, 'worldId')) {
    if (!isValidWorldId(opt.worldId)) return fail('invalid_world_id');
    expectedWorldId = opt.worldId;
  }
  let expectedGenVersion;
  if (hasOwn(opt, 'generatorVersion')) {
    if (!isPosSafeInt(opt.generatorVersion)) return fail('invalid_options');
    expectedGenVersion = opt.generatorVersion;
  }
  let supportedGenVersions = null;
  if (hasOwn(opt, 'supportedGeneratorVersions')) {
    const sup = readSupportedGeneratorVersions(opt.supportedGeneratorVersions);
    if (!sup.ok) return sup;
    supportedGenVersions = sup.value;
  }
  let expectedDomainId;
  if (hasOwn(opt, 'domainId')) {
    if (!isSafeInt(opt.domainId)) return fail('invalid_options');
    expectedDomainId = cleanZero(opt.domainId);
  }
  let allowedDomainIds = null;
  if (hasOwn(opt, 'allowedDomainIds')) {
    const doms = readAllowedDomainIds(opt.allowedDomainIds);
    if (!doms.ok) return doms;
    allowedDomainIds = doms.value;
  }
  let maxRegions = DEFAULT_MAX_REGIONS;
  if (hasOwn(opt, 'maxRegions')) {
    const cap = readMaxRegions(opt.maxRegions);
    if (!cap.ok) return cap;
    maxRegions = cap.value;
  }
  let currentCount = 0;
  if (hasOwn(opt, 'currentCount')) {
    if (!isNonNegSafeInt(opt.currentCount)) return fail('invalid_options');
    currentCount = cleanZero(opt.currentCount);
  }

  if (!hasOwn(rec, 'kind') || typeof rec.kind !== 'string' || !VALID_KINDS.has(rec.kind)) {
    return fail('invalid_kind');
  }
  const kind = rec.kind;

  if (!hasOwn(rec, 'regionKey')) return fail('invalid_region_key');
  const region = regionSubjectKey(rec.regionKey, expectedWorldId);
  if (region.ok === false) return region;

  const domCheck = checkDomain(region.domainId, expectedDomainId, allowedDomainIds);
  if (!domCheck.ok) return domCheck;

  let entityId;
  if (kind === 'camp') {
    if (!hasOwn(rec, 'campId') || hasOwn(rec, 'marketId') || !isValidEntityId(rec.campId)) {
      return fail('invalid_camp_id');
    }
    entityId = rec.campId;
  } else {
    if (!hasOwn(rec, 'marketId') || hasOwn(rec, 'campId') || !isValidEntityId(rec.marketId)) {
      return fail('invalid_market_id');
    }
    entityId = rec.marketId;
  }

  const rawVersion = hasOwn(rec, 'version') ? rec.version : DORMANT_DELTA_VERSION;
  const ver = checkVersion(rawVersion);
  if (!ver.ok) return ver;

  let hasConfirmedInput = false;
  if (hasOwn(rec, 'hasConfirmedInput')) {
    if (typeof rec.hasConfirmedInput !== 'boolean') return fail('invalid_commit');
    hasConfirmedInput = rec.hasConfirmedInput;
  }
  let allowPopulationChange = false;
  if (hasOwn(rec, 'allowPopulationChange')) {
    if (typeof rec.allowPopulationChange !== 'boolean') return fail('invalid_commit');
    allowPopulationChange = rec.allowPopulationChange;
  }

  let prevEntry = null;
  let prevGenVersion;
  if (hasOwn(rec, 'previous') && rec.previous !== null && rec.previous !== undefined) {
    if (!isPlainRecord(rec.previous)) return fail('invalid_pressure_entry');
    const prevKeys = Reflect.ownKeys(rec.previous);
    if (prevKeys.includes('version') || prevKeys.includes('worldId') || prevKeys.includes('regionId')) {
      const prevRow = parseSparseRow(rec.previous, {
        worldId: region.worldId,
        generatorVersion: expectedGenVersion,
        supportedGeneratorVersions: supportedGenVersions,
        domainId: region.domainId,
        allowedDomainIds,
        requireSorted: false,
      });
      if (!prevRow.ok) return prevRow;
      if (
        prevRow.region.encoded !== region.encoded ||
        prevRow.value.kind !== kind ||
        rowEntityId(prevRow.value) !== entityId
      ) {
        return fail('previous_row_mismatch');
      }
      prevGenVersion = prevRow.value.generatorVersion;
      prevEntry = Object.freeze({ day: prevRow.value.day, value: prevRow.value.value });
    } else {
      const parsedPrev = parseEntry(rec.previous, kind);
      if (!parsedPrev.ok) return parsedPrev;
      prevEntry = parsedPrev.value;
    }
  }

  const rawGenVersion = hasOwn(rec, 'generatorVersion')
    ? rec.generatorVersion
    : (expectedGenVersion !== undefined ? expectedGenVersion : prevGenVersion);
  const gen = checkGeneratorVersion(rawGenVersion, expectedGenVersion, supportedGenVersions);
  if (!gen.ok) return gen;

  if (!hasOwn(rec, 'expectedDay')) return fail('invalid_expected_day');
  let expectedDay;
  if (rec.expectedDay === null) {
    expectedDay = null;
  } else if (isNonNegSafeInt(rec.expectedDay)) {
    expectedDay = cleanZero(rec.expectedDay);
  } else {
    return fail('invalid_expected_day');
  }

  if (prevEntry === null && expectedDay !== null) return fail('expected_day_mismatch');
  if (prevEntry !== null && expectedDay !== prevEntry.day) return fail('expected_day_mismatch');

  if (!hasOwn(rec, 'next')) return fail('invalid_pressure_entry');
  const nextParsed = parseEntry(rec.next, kind);
  if (!nextParsed.ok) return nextParsed;
  const nextEntry = nextParsed.value;

  if (prevEntry === null && currentCount >= maxRegions) {
    return fail('capacity_exceeded');
  }

  let applied = true;
  if (prevEntry !== null) {
    if (nextEntry.day < prevEntry.day) return fail('non_monotonic_day');
    if (nextEntry.day === prevEntry.day) {
      if (kind === 'market') {
        if (sameMarketValue(prevEntry.value, nextEntry.value)) {
          applied = false;
        } else if (!hasConfirmedInput) {
          return fail('same_day_conflict');
        }
      } else {
        const pv = prevEntry.value;
        const nv = nextEntry.value;
        if (sameCampValue(pv, nv)) {
          applied = false;
        } else {
          if (!isSubsetStrings(pv.dayReceiptIds, nv.dayReceiptIds)) {
            return fail('same_day_conflict');
          }
          const samePop = pv.eaterCount === nv.eaterCount && pv.livingCount === nv.livingCount;
          if (samePop) {
            const hasNewReceipt = nv.dayReceiptIds.length > pv.dayReceiptIds.length;
            if (!hasNewReceipt || nv.demand > pv.demand) {
              return fail('same_day_conflict');
            }
          } else if (!allowPopulationChange && !hasConfirmedInput) {
            return fail('same_day_conflict');
          }
        }
      }
    }
  }

  const row = Object.freeze({
    version: ver.value,
    worldId: region.worldId,
    generatorVersion: gen.value,
    domainId: region.domainId,
    floorId: region.floorId,
    regionId: region.regionId,
    kind,
    ...(kind === 'camp' ? { campId: entityId } : { marketId: entityId }),
    day: nextEntry.day,
    value: nextEntry.value,
  });

  return Object.freeze({
    ok: true,
    applied,
    entry: nextEntry,
    row,
  });
}
