/**
 * @file src/core/IdentityIds.js
 * Permanent decoupled identity system for Chronicles of the Cinder Crown.
 *
 * Solves P0-5: strictly separates account/profile, portable character passport,
 * persistent world instance, campaign organization, transient multiplayer session
 * (room/peer/actor), unique item instances, rare encounters, territory plots,
 * and portable building blueprints.
 *
 * Guarantees:
 * - Zero dependency isomorphic ESM (runs identically in browser, Tauri, and Node.js).
 * - Strict canonical typed prefixes per identity kind.
 * - Deterministic, repeatable migration ID derivation for V1-V20 save upgrades.
 * - Collision-free runtime ID creation across high-frequency synchronous bursts.
 * - Cross-entity decoupling verification so no two distinct identity roles reuse raw IDs.
 */

export const IDENTITY_SCHEMA_VERSION = 1;

export const IDENTITY_PREFIXES = Object.freeze({
  profile: 'prof_',
  passport: 'pass_',
  world: 'world_',
  campaign: 'camp_',
  room: 'room_',
  peer: 'peer_',
  actor: 'actor_',
  instance: 'inst_',
  encounter: 'enc_',
  plot: 'plot_',
  blueprint: 'bp_',
});

export const IDENTITY_KINDS = Object.freeze(Object.keys(IDENTITY_PREFIXES));

export const IDENTITY_FIELD_TO_KIND = Object.freeze({
  profileId: 'profile',
  passportId: 'passport',
  worldId: 'world',
  campaignId: 'campaign',
  roomId: 'room',
  peerId: 'peer',
  actorId: 'actor',
  instanceId: 'instance',
  encounterId: 'encounter',
  plotId: 'plot',
  blueprintId: 'blueprint',
});

export const PREFIX_TO_IDENTITY_KIND = Object.freeze(
  Object.fromEntries(
    Object.entries(IDENTITY_PREFIXES).map(([kind, prefix]) => [prefix, kind])
  )
);

const BODY_PATTERN = /^[a-z0-9][a-z0-9_-]{7,63}$/;
const MIGRATION_SEGMENT = 'mig_';

let _runtimeSeq = 0;
let _fallbackEntropyState = 0x9e3779b9;

function normalizeNonEmptyString(value, label) {
  if (typeof value !== 'string' || value.trim().length === 0) {
    throw new TypeError(`${label} must be a non-empty string`);
  }
  return value.trim();
}

function assertKnownKind(kind) {
  if (typeof kind !== 'string' || !Object.prototype.hasOwnProperty.call(IDENTITY_PREFIXES, kind)) {
    throw new TypeError(
      `Unknown identity kind "${String(kind)}". Expected one of: ${IDENTITY_KINDS.join(', ')}`
    );
  }
  return kind;
}

/**
 * Encodes a JS string into UTF-8 bytes without relying on Node-only Buffer APIs.
 * @param {string} input
 * @returns {Uint8Array}
 */
function utf8Bytes(input) {
  const str = String(input);
  if (typeof TextEncoder !== 'undefined') {
    return new TextEncoder().encode(str);
  }
  const bytes = [];
  for (let i = 0; i < str.length; i += 1) {
    let code = str.charCodeAt(i);
    if (code < 0x80) {
      bytes.push(code);
    } else if (code < 0x800) {
      bytes.push(0xc0 | (code >> 6), 0x80 | (code & 0x3f));
    } else if (code >= 0xd800 && code <= 0xdbff && i + 1 < str.length) {
      const next = str.charCodeAt(i + 1);
      if (next >= 0xdc00 && next <= 0xdfff) {
        code = 0x10000 + (((code & 0x3ff) << 10) | (next & 0x3ff));
        i += 1;
        bytes.push(
          0xf0 | (code >> 18),
          0x80 | ((code >> 12) & 0x3f),
          0x80 | ((code >> 6) & 0x3f),
          0x80 | (code & 0x3f)
        );
      } else {
        bytes.push(0xef, 0xbf, 0xbd);
      }
    } else {
      bytes.push(0xe0 | (code >> 12), 0x80 | ((code >> 6) & 0x3f), 0x80 | (code & 0x3f));
    }
  }
  return Uint8Array.from(bytes);
}

/**
 * Pure deterministic 128-bit non-cryptographic mixing hash (4 independent avalanche lanes).
 * Produces 32 lowercase hexadecimal characters identically across JS engines.
 *
 * @param {string} input
 * @returns {string} 32-char lowercase hex digest
 */
export function computeDeterministicHash128(input) {
  const bytes = utf8Bytes(input);
  let h0 = 0x811c9dc5;
  let h1 = 0x9e3779b9;
  let h2 = 0x85ebca6b;
  let h3 = 0xc2b2ae35;

  for (let i = 0; i < bytes.length; i += 1) {
    const b = bytes[i];
    h0 = Math.imul(h0 ^ b, 0x01000193);
    h1 = Math.imul(h1 ^ ((b + i) & 0xff), 0x85ebca6b);
    h2 = Math.imul(h2 ^ ((b * 31 + i) & 0xff), 0xc2b2ae35);
    h3 = Math.imul(h3 ^ (b ^ ((i * 17) & 0xff)), 0x27d4eb2f);

    // Cross-lane diffusion
    h0 = (h0 ^ (h1 >>> 13)) >>> 0;
    h1 = (h1 ^ (h2 >>> 11)) >>> 0;
    h2 = (h2 ^ (h3 >>> 15)) >>> 0;
    h3 = (h3 ^ (h0 >>> 16)) >>> 0;
  }

  // Final avalanche mix (Murmur3-style fmix32 per lane + length salt)
  const len = bytes.length >>> 0;
  const lanes = [h0 ^ len, h1 ^ Math.imul(len, 0x9e3779b1), h2 ^ (len << 7), h3 ^ (len << 13)];
  for (let i = 0; i < 4; i += 1) {
    let x = lanes[i] >>> 0;
    x ^= x >>> 16;
    x = Math.imul(x, 0x85ebca6b) >>> 0;
    x ^= x >>> 13;
    x = Math.imul(x, 0xc2b2ae35) >>> 0;
    x ^= x >>> 16;
    lanes[i] = x >>> 0;
  }

  return lanes.map((n) => n.toString(16).padStart(8, '0')).join('');
}

/**
 * Produces a short, human-readable uppercase hex digest suitable for Provenance stamps
 * (e.g., '7F3A') without exposing raw world seeds or private identifiers.
 *
 * @param {string} input
 * @param {number} [hexLength=4]
 * @returns {string}
 */
export function computeShortDigest(input, hexLength = 4) {
  const normalized = normalizeNonEmptyString(String(input ?? ''), 'input');
  const len = Math.max(4, Math.min(16, Math.floor(Number(hexLength) || 4)));
  const digest = computeDeterministicHash128(`cinder:short_digest:v1:${normalized}`);
  return digest.slice(0, len).toUpperCase();
}

function getRandomBytes(count) {
  const out = new Uint8Array(count);
  if (
    typeof globalThis !== 'undefined' &&
    globalThis.crypto &&
    typeof globalThis.crypto.getRandomValues === 'function'
  ) {
    globalThis.crypto.getRandomValues(out);
    return out;
  }
  let state = (_fallbackEntropyState ^ (Date.now() & 0xffffffff) ^ (_runtimeSeq * 0x45d9f3b)) >>> 0;
  for (let i = 0; i < count; i += 1) {
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    state = (state + Math.floor(Math.random() * 0xffffffff)) >>> 0;
    out[i] = state & 0xff;
  }
  _fallbackEntropyState = state >>> 0;
  return out;
}

function nextFloatFromRng(rng) {
  if (typeof rng === 'function') return rng();
  if (rng && typeof rng.nextFloat === 'function') return rng.nextFloat();
  if (rng && typeof rng.next === 'function') return rng.next();
  throw new TypeError('rng must be a function or an object with nextFloat()/next()');
}

/**
 * Generates a collision-free runtime identity ID for the requested kind.
 *
 * @param {keyof typeof IDENTITY_PREFIXES} kind
 * @param {object} [options]
 * @param {string} [options.deterministicSeed] Optional deterministic seed for reproducible fixtures
 * @param {Function | { nextFloat?: Function, next?: Function }} [options.rng] Optional injected RNG
 * @returns {string}
 */
export function createIdentityId(kind, options = {}) {
  const validKind = assertKnownKind(kind);
  const prefix = IDENTITY_PREFIXES[validKind];

  if (options && typeof options.deterministicSeed === 'string' && options.deterministicSeed.trim().length > 0) {
    const hash = computeDeterministicHash128(`cinder:id:det:v1:${validKind}:${options.deterministicSeed.trim()}`);
    return `${prefix}${hash.slice(0, 20)}`;
  }

  if (options && options.rng) {
    let hex = '';
    for (let i = 0; i < 5; i += 1) {
      const f = Math.abs(Number(nextFloatFromRng(options.rng)) || 0) % 1;
      const chunk = Math.floor(f * 0x10000) & 0xffff;
      hex += chunk.toString(16).padStart(4, '0');
    }
    return `${prefix}${hex}`;
  }

  _runtimeSeq = (_runtimeSeq + 1) >>> 0;
  const timePart = Date.now().toString(36).padStart(8, '0').slice(-8);
  const seqPart = (_runtimeSeq & 0xfffff).toString(36).padStart(4, '0');
  const randBytes = getRandomBytes(6);
  let randHex = '';
  for (let i = 0; i < randBytes.length; i += 1) {
    randHex += randBytes[i].toString(16).padStart(2, '0');
  }
  return `${prefix}${timePart}${seqPart}${randHex}`;
}

/**
 * Derives a stable, deterministic migration ID when upgrading legacy V1-V20 saves.
 * Repeated runs with the same `(kind, legacyNamespace, legacySourceKey)` ALWAYS yield
 * the exact same canonical ID, preventing duplicate items or split passports on re-migration.
 *
 * @param {keyof typeof IDENTITY_PREFIXES} kind
 * @param {string} legacyNamespace e.g. 'v19_save_slot_1' or 'v18_inventory'
 * @param {string} legacySourceKey e.g. 'camp_01:char_primary' or 'slot_3:iron_blade'
 * @returns {string}
 */
export function deriveMigrationId(kind, legacyNamespace, legacySourceKey) {
  const validKind = assertKnownKind(kind);
  const ns = normalizeNonEmptyString(legacyNamespace, 'legacyNamespace');
  const key = normalizeNonEmptyString(legacySourceKey, 'legacySourceKey');
  const prefix = IDENTITY_PREFIXES[validKind];
  const digest = computeDeterministicHash128(
    `cinder:migration_id:v1|kind=${validKind}|ns=${ns}|key=${key}`
  );
  return `${prefix}${MIGRATION_SEGMENT}${digest.slice(0, 20)}`;
}

/**
 * Parses an identity string into its canonical components.
 *
 * @param {unknown} id
 * @returns {Readonly<{
 *   valid: boolean,
 *   kind: string | null,
 *   prefix: string | null,
 *   body: string | null,
 *   isMigrated: boolean,
 *   raw: unknown
 * }>}
 */
export function parseIdentityId(id) {
  if (typeof id !== 'string' || id.length < 12 || id.length > 72) {
    return Object.freeze({
      valid: false,
      kind: null,
      prefix: null,
      body: null,
      isMigrated: false,
      raw: id,
    });
  }

  const underscoreIdx = id.indexOf('_');
  if (underscoreIdx <= 0) {
    return Object.freeze({
      valid: false,
      kind: null,
      prefix: null,
      body: null,
      isMigrated: false,
      raw: id,
    });
  }

  const prefix = id.slice(0, underscoreIdx + 1);
  const kind = PREFIX_TO_IDENTITY_KIND[prefix] ?? null;
  if (!kind) {
    return Object.freeze({
      valid: false,
      kind: null,
      prefix: null,
      body: null,
      isMigrated: false,
      raw: id,
    });
  }

  const body = id.slice(prefix.length);
  if (!BODY_PATTERN.test(body)) {
    return Object.freeze({
      valid: false,
      kind: null,
      prefix,
      body,
      isMigrated: false,
      raw: id,
    });
  }

  return Object.freeze({
    valid: true,
    kind,
    prefix,
    body,
    isMigrated: body.startsWith(MIGRATION_SEGMENT),
    raw: id,
  });
}

/**
 * Validates whether `id` is a well-formed identity ID (optionally matching `expectedKind`).
 *
 * @param {unknown} id
 * @param {keyof typeof IDENTITY_PREFIXES} [expectedKind]
 * @returns {boolean}
 */
export function isValidIdentityId(id, expectedKind) {
  const parsed = parseIdentityId(id);
  if (!parsed.valid) return false;
  if (expectedKind !== undefined && expectedKind !== null) {
    assertKnownKind(expectedKind);
    return parsed.kind === expectedKind;
  }
  return true;
}

/**
 * Returns the identity kind string for a valid ID, or null if invalid.
 *
 * @param {unknown} id
 * @returns {string | null}
 */
export function getIdentityKind(id) {
  const parsed = parseIdentityId(id);
  return parsed.valid ? parsed.kind : null;
}

/**
 * Asserts that `id` is a valid canonical identity ID (and optionally of `expectedKind`).
 *
 * @param {unknown} id
 * @param {keyof typeof IDENTITY_PREFIXES} [expectedKind]
 * @param {string} [label='id']
 * @returns {string}
 */
export function assertValidIdentityId(id, expectedKind, label = 'id') {
  if (!isValidIdentityId(id, expectedKind)) {
    const expectedText = expectedKind
      ? `valid ${expectedKind} ID with prefix "${IDENTITY_PREFIXES[expectedKind]}"`
      : 'valid canonical identity ID';
    throw new TypeError(`Invalid ${label}: expected ${expectedText}, received ${JSON.stringify(id)}`);
  }
  return /** @type {string} */ (id);
}

/**
 * Verifies P0-5 identity decoupling across an identity bundle (e.g. session join or save envelope).
 * Every provided canonical field (`profileId`, `passportId`, `worldId`, `campaignId`, `roomId`,
 * `peerId`, `actorId`, `instanceId`, `encounterId`, `plotId`, `blueprintId`) must match its
 * own prefix and must never share raw string identity with any other role.
 *
 * @param {Record<string, unknown>} bundle
 * @returns {Readonly<{ valid: boolean, errors: ReadonlyArray<{ field: string, code: string, message: string }> }>}
 */
export function validateDecoupledIdentityBundle(bundle) {
  const errors = [];
  if (!bundle || typeof bundle !== 'object') {
    return Object.freeze({
      ok: false,
      valid: false,
      errors: Object.freeze([
        Object.freeze({ field: 'bundle', code: 'INVALID_BUNDLE', message: 'Identity bundle must be an object' }),
      ]),
    });
  }

  const seenValues = new Map();
  for (const [field, kind] of Object.entries(IDENTITY_FIELD_TO_KIND)) {
    if (!Object.prototype.hasOwnProperty.call(bundle, field)) continue;
    const value = bundle[field];
    if (value === undefined || value === null) continue;

    if (!isValidIdentityId(value, kind)) {
      errors.push(
        Object.freeze({
          field,
          code: 'INVALID_IDENTITY_FORMAT',
          message: `Field "${field}" must have prefix "${IDENTITY_PREFIXES[kind]}" and valid body`,
        })
      );
      continue;
    }

    if (seenValues.has(value)) {
      errors.push(
        Object.freeze({
          field,
          code: 'IDENTITY_COUPLED',
          message: `Field "${field}" duplicates "${seenValues.get(value)}"; distinct identity roles must never share IDs`,
        })
      );
    } else {
      seenValues.set(value, field);
    }
  }

  return Object.freeze({
    ok: errors.length === 0,
    valid: errors.length === 0,
    errors: Object.freeze(errors),
  });
}

/**
 * Deterministic idempotent claim key builder matching Section 2.9 specification.
 * For `scope === 'world'`, beneficiary is pinned to a fixed world scope sentinel so
 * swapping characters can never double-claim a world-unique reward.
 *
 * @param {object} params
 * @param {string} params.worldId
 * @param {string} params.opportunityId
 * @param {string} params.stageId
 * @param {string} params.rewardSlotId
 * @param {'world' | 'passport' | 'shared_world' | 'party_material' | 'season'} params.scope
 * @param {string} [params.beneficiaryId]
 * @returns {string}
 */
export function computeRewardClaimKey(params) {
  if (!params || typeof params !== 'object') {
    throw new TypeError('computeRewardClaimKey requires a params object');
  }
  const worldId = assertValidIdentityId(params.worldId, 'world', 'worldId');
  const opportunityId = normalizeNonEmptyString(params.opportunityId, 'opportunityId');
  const stageId = normalizeNonEmptyString(params.stageId, 'stageId');
  const rewardSlotId = normalizeNonEmptyString(params.rewardSlotId, 'rewardSlotId');
  const scope = normalizeNonEmptyString(params.scope, 'scope');

  const resolvedBeneficiary =
    scope === 'world' || scope === 'shared_world'
      ? `__WORLD_SCOPE__:${worldId}`
      : normalizeNonEmptyString(params.beneficiaryId, 'beneficiaryId');

  const hash = computeDeterministicHash128(
    `cinder:claim_key:v1|w=${worldId}|o=${opportunityId}|s=${stageId}|r=${rewardSlotId}|sc=${scope}|b=${resolvedBeneficiary}`
  );
  return `clm_${hash.slice(0, 24)}`;
}

/**
 * Creates a deterministic migration manifest mapper for upgrading V1-V20 save archives.
 *
 * @param {string} migrationNamespace
 */
export function createMigrationIdManifest(migrationNamespace) {
  const ns = normalizeNonEmptyString(migrationNamespace, 'migrationNamespace');
  const records = new Map();

  return Object.freeze({
    namespace: ns,
    resolve(kind, legacySourceKey) {
      const validKind = assertKnownKind(kind);
      const key = normalizeNonEmptyString(legacySourceKey, 'legacySourceKey');
      const compositeKey = `${validKind}::${key}`;
      if (records.has(compositeKey)) {
        return records.get(compositeKey);
      }
      const derived = deriveMigrationId(validKind, ns, key);
      records.set(compositeKey, derived);
      return derived;
    },
    exportMappings() {
      return Object.freeze(
        Array.from(records.entries())
          .sort((a, b) => a[0].localeCompare(b[0]))
          .map(([composite, canonicalId]) => {
            const sep = composite.indexOf('::');
            return Object.freeze({
              kind: composite.slice(0, sep),
              legacySourceKey: composite.slice(sep + 2),
              canonicalId,
            });
          })
      );
    },
  });
}

// Typed convenience generators
export const createProfileId = (options) => createIdentityId('profile', options);
export const createPassportId = (options) => createIdentityId('passport', options);
export const createWorldId = (options) => createIdentityId('world', options);
export const createCampaignId = (options) => createIdentityId('campaign', options);
export const createRoomId = (options) => createIdentityId('room', options);
export const createPeerId = (options) => createIdentityId('peer', options);
export const createActorId = (options) => createIdentityId('actor', options);
export const createInstanceId = (options) => createIdentityId('instance', options);
export const createEncounterId = (options) => createIdentityId('encounter', options);
export const createPlotId = (options) => createIdentityId('plot', options);
export const createBlueprintId = (options) => createIdentityId('blueprint', options);
