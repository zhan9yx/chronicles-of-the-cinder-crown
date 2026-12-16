/**
 * @file src/world/regions/RegionSubjectKey.js
 * Canonical Turn 18 region key mapping and RegionOperation honesty guard
 * (docs/UNIVERSAL_WORLD_FRAMEWORK_PLAN.md sections 4.1 and 4.4).
 *
 * Bridges the repository's existing region key formats without altering their
 * legacy call signatures or introducing network dependencies into `src/world/`:
 * - Persistence token (`RegionCheckpointManager.formatRegionKeyToken`):
 *   `worldId|d:<domainId>|f:<floorId>|r:<regionId>`
 * - Subscription token (`RegionSubscriptionManager.formatRegionKey`):
 *   `worldId::<domainId>::<floorId>::<regionId>`
 * - Collision-free encoded tuple (`SiteSubjects` / `WorldSystems.regions`):
 *   `JSON.stringify([worldId, domainId, floorId, regionId])`
 * - Region subject key (`WorldContext.subjectKey`):
 *   `JSON.stringify([worldId, 'region', JSON.stringify([domainId, floorId, regionId])])`
 *
 * Guarantees:
 * - Zero mutable module state, zero network/app/DOM/Three.js imports.
 * - Own enumerable data descriptors only (never invokes getters).
 * - Rejects malformed inputs, dangerous keys, non-finite/non-integer coordinates,
 *   cross-world identities, unknown/custom operation kinds, and `world.flag.set`
 *   payloads attempting to disguise terrain, voxel, surface, or status edits.
 */

import { isValidIdentityId, parseIdentityId } from '../../core/IdentityIds.js';
import { subjectKey } from '../../domain/world/WorldContext.js';
import { canonicalRegionKey } from '../placement/SiteSubjects.js';
import { KNOWN_REGION_OPERATION_KINDS } from './RegionCheckpointManager.js';

const DANGEROUS_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const KNOWN_REGION_OP_SET = new Set(KNOWN_REGION_OPERATION_KINDS);
const CANONICAL_INT_RE = /^(?:0|-?[1-9]\d*)$/;
const PERSISTENCE_TOKEN_RE = /^([^|]+)\|d:(-?\d+)\|f:(-?\d+)\|r:(.+)$/;
const REGION_INPUT_FIELDS = new Set([
  'worldId',
  'domainId',
  'floorId',
  'regionId',
  'token',
  'subscriptionToken',
  'encoded',
  'key',
]);
const REGION_OP_FIELDS = new Set([
  'opId',
  'kind',
  'entityId',
  'actorId',
  'passportId',
  'participantPeerIds',
  'participantPassportIds',
  'revision',
  'gameSeconds',
  'payload',
  'redactedForNonParticipants',
]);
const VALIDATE_OP_OPTIONS_FIELDS = new Set([
  'worldId',
  'regionKey',
  'allowedCustomKinds',
  'allowedWorldFlagMetadataKeys',
]);
const DISGUISED_FLAG_PREFIX_RE =
  /^(?:terrain|voxel|voxels|heightmap|height|elevation|chunk|biome|surface|status|effect|buff|debuff|meal|weather|temperature|world_system|worldsystem|region_state)[.:/_-]/i;
const MAX_JSON_DEPTH = 32;
const REJECT_TAG = Symbol('region_subject_key_reject');

const hasOwn = (obj, key) => Object.prototype.hasOwnProperty.call(obj, key);
const fail = (reason, extra) => Object.freeze(extra ? { ok: false, reason, ...extra } : { ok: false, reason });
const isNonEmptyTrimmed = (v) => typeof v === 'string' && v.length > 0 && v.trim() === v;
const isSafeInt = (v) => typeof v === 'number' && Number.isSafeInteger(v);
const isPositiveSafeInt = (v) => typeof v === 'number' && Number.isSafeInteger(v) && v >= 1;
const isNonNegativeSafeInt = (v) => typeof v === 'number' && Number.isSafeInteger(v) && v >= 0;
const isNonNegativeFinite = (v) => typeof v === 'number' && Number.isFinite(v) && v >= 0;

function isValidWorldId(value) {
  if (!isNonEmptyTrimmed(value)) return false;
  const parsed = parseIdentityId(value);
  return !parsed.valid || parsed.kind === 'world';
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

function readAllowedRecord(value, allowed, invalidReason, unknownReason = invalidReason) {
  if (!isPlainRecord(value)) return fail(invalidReason);
  const keys = Reflect.ownKeys(value);
  const out = {};
  for (let i = 0; i < keys.length; i += 1) {
    const k = keys[i];
    if (typeof k !== 'string') return fail(invalidReason);
    if (DANGEROUS_KEYS.has(k)) return fail('dangerous_property');
    if (!allowed.has(k)) return fail(unknownReason);
    const desc = Object.getOwnPropertyDescriptor(value, k);
    if (!desc || !desc.enumerable || !hasOwn(desc, 'value')) return fail(invalidReason);
    out[k] = desc.value;
  }
  return { ok: true, value: out };
}

function cloneFrozenJson(value, depth, seen) {
  if (value === null || typeof value === 'boolean' || typeof value === 'string') return value;
  if (typeof value === 'number') {
    if (!Number.isFinite(value)) return { [REJECT_TAG]: 'non_finite_number' };
    return value === 0 ? 0 : value;
  }
  if (typeof value !== 'object') return { [REJECT_TAG]: 'invalid_json' };
  if (depth > MAX_JSON_DEPTH) return { [REJECT_TAG]: 'json_too_deep' };
  if (seen.has(value)) return { [REJECT_TAG]: 'circular_json' };
  seen.add(value);
  try {
    if (Array.isArray(value)) {
      if (!isDensePlainArray(value)) return { [REJECT_TAG]: 'invalid_json' };
      const out = new Array(value.length);
      for (let i = 0; i < value.length; i += 1) {
        const item = cloneFrozenJson(value[i], depth + 1, seen);
        if (item !== null && typeof item === 'object' && hasOwn(item, REJECT_TAG)) return item;
        out[i] = item;
      }
      return Object.freeze(out);
    }
    if (!isPlainRecord(value)) return { [REJECT_TAG]: 'invalid_json' };
    const keys = Reflect.ownKeys(value);
    const out = {};
    for (let i = 0; i < keys.length; i += 1) {
      const k = keys[i];
      if (typeof k !== 'string') return { [REJECT_TAG]: 'invalid_json' };
      if (DANGEROUS_KEYS.has(k)) return { [REJECT_TAG]: 'dangerous_property' };
      const desc = Object.getOwnPropertyDescriptor(value, k);
      if (!desc || !desc.enumerable || !hasOwn(desc, 'value')) return { [REJECT_TAG]: 'invalid_json' };
      const child = cloneFrozenJson(desc.value, depth + 1, seen);
      if (child !== null && typeof child === 'object' && hasOwn(child, REJECT_TAG)) return child;
      Object.defineProperty(out, k, {
        value: child,
        enumerable: true,
        writable: true,
        configurable: true,
      });
    }
    return Object.freeze(out);
  } finally {
    seen.delete(value);
  }
}

function parseCanonicalInt(raw) {
  if (typeof raw !== 'string' || !CANONICAL_INT_RE.test(raw)) return null;
  const num = Number(raw);
  if (!Number.isSafeInteger(num)) return null;
  return num === 0 ? 0 : num;
}

function parseJsonArrayStrict(raw) {
  if (typeof raw !== 'string' || raw.length < 2 || raw[0] !== '[' || raw[raw.length - 1] !== ']') {
    return null;
  }
  let parts;
  try {
    parts = JSON.parse(raw);
  } catch {
    return null;
  }
  if (!Array.isArray(parts) || JSON.stringify(parts) !== raw) return null;
  return parts;
}

function parseCanonicalSubjectKey(raw) {
  const parts = parseJsonArrayStrict(raw);
  if (!parts || parts.length !== 3) return null;
  const [worldId, kind, id] = parts;
  if (!isValidWorldId(worldId) || !isNonEmptyTrimmed(kind) || !isNonEmptyTrimmed(id)) return null;
  const canonical = subjectKey({ worldId, kind, id });
  if (typeof canonical !== 'string' || canonical !== raw) return null;
  return { worldId, kind, id };
}

function buildRegionRecord(fields, expectedWorldId, expectedExtra) {
  const base = canonicalRegionKey(fields, expectedWorldId);
  if (base.ok === false) return base;
  const subscriptionToken = base.worldId.includes('::')
    ? null
    : `${base.worldId}::${base.domainId}::${base.floorId}::${base.regionId}`;
  const key = subjectKey({
    worldId: base.worldId,
    kind: 'region',
    id: JSON.stringify([base.domainId, base.floorId, base.regionId]),
  });
  if (typeof key !== 'string') return key;
  if (expectedExtra) {
    if (expectedExtra.subscriptionToken !== undefined && expectedExtra.subscriptionToken !== subscriptionToken) {
      return fail('invalid_region_key');
    }
    if (expectedExtra.key !== undefined && expectedExtra.key !== key) {
      return fail('invalid_region_key');
    }
  }
  return Object.freeze({
    worldId: base.worldId,
    domainId: base.domainId,
    floorId: base.floorId,
    regionId: base.regionId,
    token: base.token,
    subscriptionToken,
    encoded: base.encoded,
    key,
  });
}

/**
 * Normalizes a region key from a plain `RegionKey` object, persistence token
 * (`worldId|d:0|f:0|r:regionId`), subscription token (`worldId::0::0::regionId`),
 * collision-free encoded JSON 4-tuple, or `region` `subjectKey` into a single
 * frozen canonical descriptor matching both persistence and subscription formats.
 *
 * @param {object | string} input
 * @param {string} [expectedWorldId]
 * @returns {Readonly<{
 *   worldId: string,
 *   domainId: number,
 *   floorId: number,
 *   regionId: string,
 *   token: string | null,
 *   subscriptionToken: string | null,
 *   encoded: string,
 *   key: string
 * }> | Readonly<{ ok: false, reason: string }>}
 */
export function regionSubjectKey(input, expectedWorldId) {
  if (expectedWorldId !== undefined && !isValidWorldId(expectedWorldId)) {
    return fail('invalid_world_id');
  }

  if (typeof input === 'string') {
    if (!isNonEmptyTrimmed(input)) return fail('invalid_region_key');

    if (input[0] === '[' && input[input.length - 1] === ']') {
      const parts = parseJsonArrayStrict(input);
      if (!parts) return fail('invalid_region_key');
      if (parts.length === 4) {
        const [worldId, domainId, floorId, regionId] = parts;
        return buildRegionRecord({ worldId, domainId, floorId, regionId, encoded: input }, expectedWorldId);
      }
      if (parts.length === 3 && parts[1] === 'region') {
        const inner = parseJsonArrayStrict(parts[2]);
        if (!inner || inner.length !== 3) return fail('invalid_region_key');
        const [domainId, floorId, regionId] = inner;
        return buildRegionRecord(
          { worldId: parts[0], domainId, floorId, regionId },
          expectedWorldId,
          { key: input }
        );
      }
      return fail('invalid_region_key');
    }

    const subParts = input.split('::');
    if (
      subParts.length >= 4 &&
      !subParts[0].includes('|') &&
      CANONICAL_INT_RE.test(subParts[1]) &&
      CANONICAL_INT_RE.test(subParts[2])
    ) {
      const domainId = parseCanonicalInt(subParts[1]);
      const floorId = parseCanonicalInt(subParts[2]);
      if (domainId === null || floorId === null) return fail('invalid_region_key');
      const regionId = subParts.slice(3).join('::');
      return buildRegionRecord(
        { worldId: subParts[0], domainId, floorId, regionId },
        expectedWorldId,
        { subscriptionToken: input }
      );
    }

    const match = PERSISTENCE_TOKEN_RE.exec(input);
    if (match) {
      const domainId = parseCanonicalInt(match[2]);
      const floorId = parseCanonicalInt(match[3]);
      if (domainId === null || floorId === null) return fail('invalid_region_key');
      return buildRegionRecord(
        { worldId: match[1], domainId, floorId, regionId: match[4], token: input },
        expectedWorldId
      );
    }

    return fail('invalid_region_key');
  }

  const checked = readAllowedRecord(input, REGION_INPUT_FIELDS, 'invalid_region_key');
  if (!checked.ok) return checked;
  const raw = checked.value;
  const forward = {};
  if (raw.worldId !== undefined) forward.worldId = raw.worldId;
  if (raw.domainId !== undefined) forward.domainId = raw.domainId;
  if (raw.floorId !== undefined) forward.floorId = raw.floorId;
  if (raw.regionId !== undefined) forward.regionId = raw.regionId;
  if (raw.token !== undefined) forward.token = raw.token;
  if (raw.encoded !== undefined) forward.encoded = raw.encoded;
  return buildRegionRecord(forward, expectedWorldId, {
    subscriptionToken: raw.subscriptionToken,
    key: raw.key,
  });
}

/**
 * Extracts the canonical region descriptor embedded in a `subjectKey` (`site`,
 * `cell`, or `region`). Returns `null` for valid non-embedded subject kinds
 * (`actor`, `item`, `port`, etc.), or frozen `{ ok: false, reason }` for
 * malformed or cross-world subject keys.
 *
 * @param {string} targetKey
 * @param {string} [expectedWorldId]
 */
export function subjectRegionKey(targetKey, expectedWorldId) {
  if (expectedWorldId !== undefined && !isValidWorldId(expectedWorldId)) {
    return fail('invalid_world_id');
  }
  const parsed = parseCanonicalSubjectKey(targetKey);
  if (!parsed) return fail('invalid_subject_key');
  if (expectedWorldId !== undefined && parsed.worldId !== expectedWorldId) {
    return fail('cross_world_identity');
  }

  if (parsed.kind === 'region') {
    const inner = parseJsonArrayStrict(parsed.id);
    if (!inner || inner.length !== 3) return fail('invalid_region_key');
    return buildRegionRecord(
      { worldId: parsed.worldId, domainId: inner[0], floorId: inner[1], regionId: inner[2] },
      expectedWorldId,
      { key: targetKey }
    );
  }

  if (parsed.kind === 'site' || parsed.kind === 'cell') {
    const inner = parseJsonArrayStrict(parsed.id);
    if (!inner || inner.length < 4) return null;
    const [gen, domainId, floorId, regionId] = inner;
    if (
      (!isPositiveSafeInt(gen) && !isNonEmptyTrimmed(gen)) ||
      !isSafeInt(domainId) ||
      !isSafeInt(floorId) ||
      !isNonEmptyTrimmed(regionId)
    ) {
      return null;
    }
    return buildRegionRecord({ worldId: parsed.worldId, domainId, floorId, regionId }, expectedWorldId);
  }

  return null;
}

const isDisguisedFlagName = (name) => name[0] === '[' || DISGUISED_FLAG_PREFIX_RE.test(name);

function isValidCustomKind(kind) {
  if (!isNonEmptyTrimmed(kind) || !kind.startsWith('custom.') || kind.length <= 'custom.'.length) {
    return false;
  }
  return !isDisguisedFlagName(kind.slice('custom.'.length));
}

function readAllowedCustomKinds(raw) {
  if (raw === undefined) return { ok: true, value: null };
  if (!isDensePlainArray(raw)) return fail('invalid_options');
  const set = new Set();
  for (let i = 0; i < raw.length; i += 1) {
    if (!isValidCustomKind(raw[i])) return fail('invalid_options');
    set.add(raw[i]);
  }
  return { ok: true, value: set };
}

function isValidWorldFlagMetadataKey(key) {
  if (
    !isNonEmptyTrimmed(key) ||
    DANGEROUS_KEYS.has(key) ||
    key === 'value' ||
    key === 'flagKey' ||
    key === 'flagId'
  ) {
    return false;
  }
  return !isDisguisedFlagName(key) && !DISGUISED_FLAG_PREFIX_RE.test(`${key}.`);
}

function readAllowedWorldFlagMetadataKeys(raw) {
  if (raw === undefined) return { ok: true, value: null };
  if (!isDensePlainArray(raw)) return fail('invalid_options');
  const set = new Set();
  for (let i = 0; i < raw.length; i += 1) {
    if (!isValidWorldFlagMetadataKey(raw[i])) return fail('invalid_options');
    set.add(raw[i]);
  }
  return { ok: true, value: set };
}

function readParticipantIds(raw, kind, invalidReason) {
  if (raw === undefined || raw === null) return { ok: true, value: undefined };
  if (!isDensePlainArray(raw)) return fail(invalidReason);
  const out = new Array(raw.length);
  for (let i = 0; i < raw.length; i += 1) {
    if (!isValidIdentityId(raw[i], kind)) return fail(invalidReason);
    out[i] = raw[i];
  }
  return { ok: true, value: Object.freeze(out) };
}

/**
 * Validates that a candidate `RegionOperation` uses one of the 13 frozen
 * `RegionDelta.d.ts` `KNOWN_REGION_OPERATION_KINDS` (plus any explicitly
 * registered legacy `custom.*` kinds supplied via `options.allowedCustomKinds`)
 * without inventing arbitrary `custom.*` or unknown network kinds and without
 * disguising terrain, voxel, surface, or status edits inside `world.flag.set`.
 *
 * Operations outside the frozen protocol return frozen
 * `{ ok: false, reason, storage: 'world_systems_slice' }` so callers retain
 * sparse state indexed by region inside `extensions.tier0Services.worldSystems`.
 *
 * Optional visibility metadata (`participantPeerIds`, `participantPassportIds`)
 * is validated and returned at the top level of the success envelope without
 * leaking onto the canonical `operation` object.
 *
 * @param {object} operation
 * @param {{
 *   worldId?: string,
 *   regionKey?: object | string,
 *   allowedCustomKinds?: ReadonlyArray<string>,
 *   allowedWorldFlagMetadataKeys?: ReadonlyArray<string>,
 * }} [options]
 */
export function validateRegionOperation(operation, options) {
  const checked = readAllowedRecord(operation, REGION_OP_FIELDS, 'invalid_region_operation', 'unknown_field');
  if (!checked.ok) return checked;
  const op = checked.value;

  let resolvedRegion = null;
  let allowedCustomKinds = null;
  let allowedWorldFlagMetadataKeys = null;
  if (options !== undefined) {
    const optChecked = readAllowedRecord(
      options,
      VALIDATE_OP_OPTIONS_FIELDS,
      'invalid_options',
      'unknown_field'
    );
    if (!optChecked.ok) return optChecked;
    const { worldId, regionKey } = optChecked.value;
    if (worldId !== undefined && !isValidWorldId(worldId)) return fail('invalid_world_id');
    if (regionKey !== undefined) {
      const rk = regionSubjectKey(regionKey, worldId);
      if (rk.ok === false) return rk;
      resolvedRegion = rk;
    }
    const customKindsRes = readAllowedCustomKinds(optChecked.value.allowedCustomKinds);
    if (!customKindsRes.ok) return customKindsRes;
    allowedCustomKinds = customKindsRes.value;
    const flagMetaKeysRes = readAllowedWorldFlagMetadataKeys(
      optChecked.value.allowedWorldFlagMetadataKeys
    );
    if (!flagMetaKeysRes.ok) return flagMetaKeysRes;
    allowedWorldFlagMetadataKeys = flagMetaKeysRes.value;
  }

  const isAllowedKind =
    isNonEmptyTrimmed(op.kind) &&
    (KNOWN_REGION_OP_SET.has(op.kind) || (allowedCustomKinds !== null && allowedCustomKinds.has(op.kind)));
  if (!isAllowedKind) {
    return fail('unsupported_region_operation', { storage: 'world_systems_slice' });
  }
  if (!isNonEmptyTrimmed(op.entityId)) return fail('invalid_entity_id');
  if (!isNonNegativeFinite(op.gameSeconds)) return fail('invalid_game_seconds');
  if (op.opId !== undefined && !isNonEmptyTrimmed(op.opId)) return fail('invalid_op_id');
  if (op.revision !== undefined && !isNonNegativeSafeInt(op.revision)) return fail('invalid_revision');
  if (op.actorId !== undefined && op.actorId !== null && !isValidIdentityId(op.actorId, 'actor')) {
    return fail('invalid_actor_id');
  }
  if (op.passportId !== undefined && op.passportId !== null && !isValidIdentityId(op.passportId, 'passport')) {
    return fail('invalid_passport_id');
  }
  const peerIdsRes = readParticipantIds(op.participantPeerIds, 'peer', 'invalid_participant_peer_ids');
  if (!peerIdsRes.ok) return peerIdsRes;
  const passportIdsRes = readParticipantIds(
    op.participantPassportIds,
    'passport',
    'invalid_participant_passport_ids'
  );
  if (!passportIdsRes.ok) return passportIdsRes;
  if (op.redactedForNonParticipants !== undefined && typeof op.redactedForNonParticipants !== 'boolean') {
    return fail('invalid_redaction_flag');
  }

  const rawPayload = op.payload === undefined ? {} : op.payload;
  const payload = cloneFrozenJson(rawPayload, 0, new Set());
  if (!isPlainRecord(payload) || hasOwn(payload, REJECT_TAG)) {
    const reason =
      payload !== null && typeof payload === 'object' && hasOwn(payload, REJECT_TAG)
        ? payload[REJECT_TAG]
        : 'invalid_payload';
    return fail(reason);
  }

  if (op.kind === 'world.flag.set') {
    if (isDisguisedFlagName(op.entityId)) {
      return fail('disguised_world_flag', { storage: 'world_systems_slice' });
    }
    const payloadKeys = Object.keys(payload);
    let aliasCount = 0;
    for (let i = 0; i < payloadKeys.length; i += 1) {
      const key = payloadKeys[i];
      if (key === 'value') {
        if (typeof payload.value !== 'boolean') {
          return fail('disguised_world_flag', { storage: 'world_systems_slice' });
        }
      } else if (key === 'flagKey' || key === 'flagId') {
        aliasCount += 1;
        const alias = payload[key];
        if (aliasCount > 1 || !isNonEmptyTrimmed(alias) || isDisguisedFlagName(alias)) {
          return fail('disguised_world_flag', { storage: 'world_systems_slice' });
        }
      } else if (allowedWorldFlagMetadataKeys !== null && allowedWorldFlagMetadataKeys.has(key)) {
        const metaValue = payload[key];
        if (typeof metaValue !== 'string' || metaValue.trim().length === 0) {
          return fail('disguised_world_flag', { storage: 'world_systems_slice' });
        }
      } else {
        return fail('disguised_world_flag', { storage: 'world_systems_slice' });
      }
    }
  }

  const normalized = {
    kind: op.kind,
    entityId: op.entityId,
    gameSeconds: op.gameSeconds === 0 ? 0 : op.gameSeconds,
    payload,
  };
  if (op.opId !== undefined) normalized.opId = op.opId;
  if (op.actorId !== undefined) normalized.actorId = op.actorId;
  if (op.passportId !== undefined) normalized.passportId = op.passportId;
  if (op.revision !== undefined) normalized.revision = op.revision;
  if (op.redactedForNonParticipants !== undefined) {
    normalized.redactedForNonParticipants = op.redactedForNonParticipants;
  }

  return Object.freeze({
    ok: true,
    kind: op.kind,
    storage: 'region_delta',
    operation: Object.freeze(normalized),
    ...(peerIdsRes.value !== undefined ? { participantPeerIds: peerIdsRes.value } : {}),
    ...(passportIdsRes.value !== undefined ? { participantPassportIds: passportIdsRes.value } : {}),
    ...(resolvedRegion ? { regionKey: resolvedRegion } : {}),
  });
}
