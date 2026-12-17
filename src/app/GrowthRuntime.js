/**
 * @file src/app/GrowthRuntime.js
 * Session-scoped Turn 21 growth runtime integrating permanent evolution
 * (`EvolutionRules` + `EvolutionTransaction`), reversible temporary form
 * projections (`TemporaryForm`), sub-profession progress (`ProfessionProgress`),
 * active roster selection and async passport merging (`ProfessionRoster`),
 * resident profession queries (`ResidentProfessions`), camp day-boundary hooks
 * (`CampSimulation`), confirmed world events (`GrowthEvents`), and two-phase
 * transactional persistence (`GrowthSlice` / `SessionServices`).
 *
 * Plan reference: `docs/TURN21_EVOLUTION_ACTIONS_AND_SUBCLASS_PLAN.md` sections
 * 3, 4, 7, and 9.1.
 *
 * Single budgeted named export (Plan section 9.1):
 * - `createGrowthRuntime(options)` -> consumed by `WP-21AG`
 *   (`src/app/WorldSystemBinding.js`, `src/app/UnifiedWorldRuntime.js`,
 *   `src/main.js`).
 *
 * Guarantees:
 * - Zero mutable module state, zero clocks, zero RNG, zero timers, zero DOM /
 *   Three.js / network / `src/main.js` imports, and zero mutation of caller inputs.
 * - Own enumerable data descriptors only on options and records; rejects getters,
 *   dangerous keys, symbol keys, non-enumerable keys, non-plain prototypes,
 *   unknown keys, non-finite numbers, thenables, and async/generator sync ports.
 * - Strictly synchronous `GrowthSlice` adapter contract (`hasDelta`, `capture`,
 *   `prepareCatalog`, `prepareRestore`, `dispose`, `get disposed`). Returns
 *   `null` from `capture()` when there is no policy marker and no delta so
 *   `GrowthSlice` omits the slice and clears `priorServices.growth` residue.
 * - Never auto-grants expansion pool `policy` when
 *   `session.growth.legacyRestoreWithoutPolicy === true`.
 * - Default solo-only writes; guest, host, parked, disabled, disposed, and
 *   wrong-world authorities fail closed without mutating domain state.
 * - Never disposes borrowed services or adapters (`session`, `members`,
 *   `inventory`, `clock`, `worldSystems`, `store`, borrowed `progress`/`roster`).
 */

import { computeDeterministicHash128, parseIdentityId } from '../core/IdentityIds.js';
import { compileEvolution } from '../ai/ecology/EvolutionRules.js';
import { families } from '../ai/ecology/FamilyCatalog.js';
import { expansionLooks } from '../ai/ecology/families/ExpansionLooks.js';
import { createEvolutionTransaction } from '../domain/world/EvolutionTransaction.js';
import { projectTemporaryForm as projectTemporaryFormCore } from '../domain/world/TemporaryForm.js';
import { professionCatalog } from '../domain/professions/ProfessionCatalog.js';
import { createProfessionProgress } from '../domain/professions/ProfessionProgress.js';
import { createResidentProfessions } from '../domain/professions/ResidentProfessions.js';
import { computeGrowthRulesDigest, validateGrowthSnapshot } from '../save/slices/GrowthSlice.js';
import { createProfessionRoster } from './ProfessionRoster.js';
import { createGrowthEvents } from './GrowthEvents.js';

const RUNTIME_VERSION = 1;
const SLICE_VERSION = 1;
const POLICY_VERSION = 1;
const DEFAULT_CATALYST_ITEM_ID = 'creature_den_wyvern_scale';

const MAX_ID_LENGTH = 256;
const MAX_SOURCE_ID_LENGTH = 512;
const MAX_TEXT_LENGTH = 512;
const MAX_EVIDENCE_PER_MEMBER = 512;
const MAX_TEMP_FORM_CACHE = 1024;
const MAX_WATERMARK_EXCEPTIONS = 256;

const DEFAULT_LIMITS = Object.freeze({
  maxMembers: 4096,
  maxReceipts: 4096,
  maxTitles: 1024,
  maxFloors: 4096,
  maxPendingSync: 1024,
});

const HARD_LIMITS = Object.freeze({
  maxMembers: 16384,
  maxReceipts: 65536,
  maxTitles: 16384,
  maxFloors: 16384,
  maxPendingSync: 4096,
});

const HEX32_RE = /^[0-9a-f]{32}$/;
const CONTROL_CHAR_RE = /[\u0000-\u001f\u007f]/;
const DANGEROUS_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const VALID_AUTHORITIES = new Set(['solo', 'host', 'guest']);
const VALID_LEGACY_ROLES = new Set(['DPS', 'TANK', 'HEALER', 'CC', 'SUPPORT']);
const VALID_OWNER_KINDS = new Set(['camp', 'site', 'resident', 'party', 'domestic']);
const EMPTY_ARRAY = Object.freeze([]);
const noop = () => {};

const GROWTH_OPTIONS_KEYS = new Set([
  'session',
  'ports',
  'members',
  'inventory',
  'roster',
  'clock',
  'progress',
  'residentProfessions',
  'worldSystems',
  'policy',
  'limits',
]);

const LIMITS_KEYS = new Set([
  'maxMembers',
  'maxReceipts',
  'maxTitles',
  'maxFloors',
  'maxPendingSync',
]);

const PORTS_KEYS = new Set([
  'rules',
  'evolutionRules',
  'rulesBasis',
  'growthRules',
  'catalystItemId',
  'enableExemplarRules',
  'rolePolicy',
  'roll',
  'authorizeNaming',
  'readContext',
  'validateMigration',
  'canFitTargetBody',
  'partMap',
  'migrateEquipment',
  'capabilitiesFor',
  'isLookReachable',
  'looks',
  'species',
  'temporaryForms',
  'statuses',
  'worldSystems',
  'onPublish',
  'onPresentation',
  'onPublishError',
  'onError',
  'onGap',
  'approveDayBoundary',
  'onDayBoundary',
  'prepareCatalog',
  'readAuthority',
  'isActiveWorld',
  'isInWorld',
  'readActive',
  'store',
  'readKnownMaterials',
  'readKnownRecipes',
  'onRosterChange',
  'maxConflictRetries',
  'autoSync',
  'productionService',
  'rewardGrantService',
  'readSourceReceipt',
  'readLegacyXp',
  'readRewardReceipt',
  'maxYieldPerReceipt',
  'maxXpPerReceipt',
  'maxReceiptAgeRevisions',
  'xpPerUnit',
  'onProjected',
  'readResident',
  'readSchedule',
  'readEmployment',
  'readNpcLife',
  'readProgress',
  'npcProgress',
  'professionProgress',
  'residentProfessions',
  'expansionPackApproved',
  'verifyForageReceipt',
  'permitQuotas',
  'checkUniqueSlot',
  'policy',
  'adoptPolicy',
  'knownRoleIds',
  'knownTagIds',
  'knownEdgeIds',
  'knownSpeciesIds',
  'knownPolicyVersions',
  'members',
]);

const ROSTER_CONFIG_KEYS = new Set([
  'readActive',
  'store',
  'readKnownMaterials',
  'readKnownRecipes',
  'onChange',
  'maxConflictRetries',
  'autoSync',
]);

const REBIND_KEYS = new Set(['members', 'inventory', 'clock', 'worldSystems', 'reason']);

const TEMP_FORM_INPUT_KEYS = new Set([
  'forms',
  'frame',
  'worldId',
  'statuses',
  'rows',
  'statusResult',
  'subject',
  'targetKey',
  'member',
  'windows',
  'previous',
  'worldSystems',
  'refresh',
]);

const MEMBER_DEATH_KEYS = new Set([
  'worldId',
  'campId',
  'siteId',
  'ownerKind',
  'actorId',
  'day',
  'reason',
  'speciesId',
  'tier',
  'uniqueSlot',
]);

const MEMBER_SELECTION_KEYS = new Set([
  'worldId',
  'campId',
  'siteId',
  'ownerKind',
  'actorId',
  'roleId',
  'tags',
  'revision',
  'speciesId',
  'tier',
  'alive',
  'identityKey',
  'lineageRootId',
  'requiresExpansion',
]);

const POLICY_KEYS = new Set([
  'version',
  'policyVersion',
  'poolVersion',
  'rulesVersion',
  'expansion',
  'roles',
  'evolution',
  'professions',
  'adopted',
  'createdAtGeneratorVersion',
]);

const DEFAULT_TEMPORARY_FORMS = Object.freeze([
  Object.freeze({
    id: 'werewolf_feral',
    effectId: 'actor.werewolf_feral_shift',
    speciesId: 'werewolf',
    form: 'heavy_mane',
    stance: 'feral',
    priority: 10,
    allowedSourcePrefixes: Object.freeze(['ritual:', 'curse:', 'status:']),
    tags: Object.freeze(['beast_posture']),
  }),
]);

const hasOwn = (obj, key) => Object.prototype.hasOwnProperty.call(obj, key);
const fail = (reason, extra) =>
  Object.freeze(extra ? { ok: false, reason, ...extra } : { ok: false, reason });
const isSafeInt = (v) => typeof v === 'number' && Number.isSafeInteger(v);
const isPosSafeInt = (v) => isSafeInt(v) && v >= 1;
const isNonNegSafeInt = (v) => isSafeInt(v) && v >= 0;
const isNonNegFinite = (v) => typeof v === 'number' && Number.isFinite(v) && v >= 0;
const normalizeZero = (v) => (v === 0 ? 0 : v);

function rejectRuntime(reason, path = null) {
  return Object.freeze({
    ok: false,
    reason,
    ...(path ? { path } : {}),
    disposed: true,
    dispose: noop,
  });
}

function isNonEmptyTrimmed(value, maxLen = MAX_ID_LENGTH) {
  return (
    typeof value === 'string' &&
    value.length > 0 &&
    value.length <= maxLen &&
    value.trim() === value &&
    !CONTROL_CHAR_RE.test(value) &&
    !DANGEROUS_KEYS.has(value)
  );
}

function isValidTypedId(value, expectedKind, maxLen = MAX_ID_LENGTH) {
  if (!isNonEmptyTrimmed(value, maxLen)) return false;
  const parsed = parseIdentityId(value);
  return !parsed.valid || parsed.kind === expectedKind;
}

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

function compareTuples(a, b) {
  const len = Math.min(a.length, b.length);
  for (let i = 0; i < len; i += 1) {
    const cmp = compareCodePoint(String(a[i] ?? ''), String(b[i] ?? ''));
    if (cmp !== 0) return cmp;
  }
  return a.length - b.length;
}

function isPlainRecord(value) {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) return false;
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

function isDensePlainArray(value, maxLen = 65536) {
  if (!Array.isArray(value) || Object.getPrototypeOf(value) !== Array.prototype) return false;
  if (value.length > maxLen) return false;
  if (Reflect.ownKeys(value).length !== value.length + 1) return false;
  for (let i = 0; i < value.length; i += 1) {
    const desc = Object.getOwnPropertyDescriptor(value, i);
    if (!desc || !desc.enumerable || !hasOwn(desc, 'value')) return false;
  }
  return true;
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

function isThenable(value) {
  if (value === null || (typeof value !== 'object' && typeof value !== 'function')) return false;
  let cursor = value;
  while (cursor !== null) {
    const desc = Object.getOwnPropertyDescriptor(cursor, 'then');
    if (desc) {
      if (!hasOwn(desc, 'value')) return true;
      return typeof desc.value === 'function';
    }
    cursor = Object.getPrototypeOf(cursor);
  }
  return false;
}

function swallowThenable(value) {
  if (value === null || (typeof value !== 'object' && typeof value !== 'function')) return;
  try {
    let cursor = value;
    while (cursor !== null) {
      const desc = Object.getOwnPropertyDescriptor(cursor, 'then');
      if (desc) {
        if (hasOwn(desc, 'value') && typeof desc.value === 'function') {
          desc.value.call(value, noop, noop);
        }
        return;
      }
      cursor = Object.getPrototypeOf(cursor);
    }
  } catch {
    // Isolate malformed thenables.
  }
}

function readOwnData(obj, key) {
  if (obj === null || typeof obj !== 'object') return { ok: true, found: false, value: undefined };
  if (DANGEROUS_KEYS.has(key)) return { ok: false, reason: 'dangerous_property' };
  const desc = Object.getOwnPropertyDescriptor(obj, key);
  if (!desc) return { ok: true, found: false, value: undefined };
  if (!desc.enumerable) return { ok: false, reason: 'non_enumerable_property' };
  if (!hasOwn(desc, 'value')) return { ok: false, reason: 'accessor_property' };
  return { ok: true, found: true, value: desc.value };
}

function readShallowPlain(value, allowed, invalidReason, pathPrefix = '', maxKeys = 128) {
  if (!isPlainRecord(value) || isThenable(value)) {
    return fail(invalidReason, pathPrefix ? { path: pathPrefix } : undefined);
  }
  const keys = Reflect.ownKeys(value);
  if (keys.length > maxKeys) {
    return fail(invalidReason, pathPrefix ? { path: pathPrefix } : undefined);
  }
  const out = {};
  for (let i = 0; i < keys.length; i += 1) {
    const k = keys[i];
    if (typeof k !== 'string') {
      return fail('invalid_field_key', pathPrefix ? { path: pathPrefix } : undefined);
    }
    const kp = pathPrefix ? `${pathPrefix}.${k}` : k;
    if (DANGEROUS_KEYS.has(k)) return fail('dangerous_property', { path: kp });
    const desc = Object.getOwnPropertyDescriptor(value, k);
    if (!desc || !desc.enumerable) return fail('non_enumerable_property', { path: kp });
    if (!hasOwn(desc, 'value')) return fail('accessor_property', { path: kp });
    if (allowed && !allowed.has(k)) return fail('unknown_field', { path: kp });
    out[k] = desc.value;
  }
  return { ok: true, value: out };
}

function readDataPropertyChain(obj, key) {
  if (obj === null || (typeof obj !== 'object' && typeof obj !== 'function')) {
    return { ok: false, found: false, value: undefined };
  }
  let cursor = obj;
  while (cursor !== null) {
    const desc = Object.getOwnPropertyDescriptor(cursor, key);
    if (desc) {
      if (!hasOwn(desc, 'value')) return { ok: false, found: true, value: undefined };
      return { ok: true, found: true, value: desc.value };
    }
    cursor = Object.getPrototypeOf(cursor);
  }
  return { ok: true, found: false, value: undefined };
}

function toErrorMessage(err) {
  if (err instanceof Error && typeof err.message === 'string' && err.message.trim().length > 0) {
    return err.message.trim().slice(0, MAX_TEXT_LENGTH);
  }
  if (typeof err === 'string' && err.trim().length > 0) {
    return err.trim().slice(0, MAX_TEXT_LENGTH);
  }
  return 'unexpected_error';
}

function canonicalJson(value) {
  if (value === null) return 'null';
  const type = typeof value;
  if (type === 'string' || type === 'boolean') return JSON.stringify(value);
  if (type === 'number') return JSON.stringify(normalizeZero(value));
  if (Array.isArray(value)) {
    return `[${value.map((item) => canonicalJson(item)).join(',')}]`;
  }
  const keys = Object.keys(value).sort(compareCodePoint);
  return `{${keys.map((k) => `${JSON.stringify(k)}:${canonicalJson(value[k])}`).join(',')}}`;
}

function sortObjectKeys(obj) {
  const out = {};
  const keys = Object.keys(obj).sort(compareCodePoint);
  for (let i = 0; i < keys.length; i += 1) {
    const k = keys[i];
    Object.defineProperty(out, k, {
      value: obj[k],
      enumerable: true,
      writable: true,
      configurable: true,
    });
  }
  return out;
}

function deepFreezeJson(value) {
  if (value === null || typeof value !== 'object') return value;
  if (Array.isArray(value)) {
    for (let i = 0; i < value.length; i += 1) deepFreezeJson(value[i]);
    return Object.freeze(value);
  }
  const keys = Object.keys(value);
  for (let i = 0; i < keys.length; i += 1) deepFreezeJson(value[keys[i]]);
  return Object.freeze(value);
}

function cloneJson(value) {
  if (value === null || typeof value !== 'object') {
    return typeof value === 'number' ? normalizeZero(value) : value;
  }
  if (Array.isArray(value)) return value.map((item) => cloneJson(item));
  const out = {};
  const keys = Object.keys(value).sort(compareCodePoint);
  for (let i = 0; i < keys.length; i += 1) {
    const k = keys[i];
    Object.defineProperty(out, k, {
      value: cloneJson(value[k]),
      enumerable: true,
      writable: true,
      configurable: true,
    });
  }
  return out;
}

function makeEvolutionReceiptId(worldId, issuerId, commandId) {
  return `evo_${computeDeterministicHash128(JSON.stringify([worldId, issuerId, commandId]))}`;
}

function buildExpectedPayloadHash({ worldId, issuerId, commandId, actorId, campId, edgeId, expectedRevision, titleId }) {
  return `v1:${canonicalJson({
    worldId,
    issuerId,
    commandId,
    actorId,
    campId,
    edgeId,
    expectedRevision,
    titleId: titleId ?? null,
  })}`;
}

function memberSortTuple(m) {
  const container =
    typeof m.campId === 'string'
      ? `camp:${m.campId}`
      : typeof m.siteId === 'string'
        ? `site:${m.siteId}`
        : `other:${m.ownerKind ?? ''}`;
  return [container, m.actorId];
}

function hasPolicyMarker(policy) {
  if (!policy || typeof policy !== 'object') return false;
  if (hasOwn(policy, 'poolVersion') && policy.poolVersion !== null && policy.poolVersion !== undefined) return true;
  if (hasOwn(policy, 'policyVersion') && policy.policyVersion !== null && policy.policyVersion !== undefined) return true;
  if (hasOwn(policy, 'rulesVersion') && policy.rulesVersion !== null && policy.rulesVersion !== undefined) return true;
  return Boolean(
    policy.expansion === true ||
      policy.roles === true ||
      policy.evolution === true ||
      policy.professions === true ||
      policy.adopted === true
  );
}

function policyRequiresExpansion(policy) {
  if (!policy || typeof policy !== 'object') return false;
  if (policy.expansion === true) return true;
  return Boolean(
    hasOwn(policy, 'poolVersion') &&
      policy.poolVersion !== null &&
      policy.poolVersion !== undefined &&
      policy.poolVersion !== 0 &&
      policy.poolVersion !== 'legacy'
  );
}

function normalizeInitialPolicy(raw, generatorVersion, pathPrefix) {
  if (raw === null) return { ok: true, value: null };
  const checked = readShallowPlain(raw, POLICY_KEYS, 'invalid_policy', pathPrefix, 16);
  if (!checked.ok) return checked;
  const rec = checked.value;
  const out = {};
  if (hasOwn(rec, 'version')) {
    if (!isPosSafeInt(rec.version) || rec.version !== POLICY_VERSION) {
      return fail('invalid_policy', { path: `${pathPrefix}.version` });
    }
    out.version = POLICY_VERSION;
  }
  for (const tagKey of ['policyVersion', 'rulesVersion']) {
    if (hasOwn(rec, tagKey)) {
      const v = rec[tagKey];
      if (v !== null && !isPosSafeInt(v) && !isNonEmptyTrimmed(v, 128)) {
        return fail('invalid_policy', { path: `${pathPrefix}.${tagKey}` });
      }
      out[tagKey] = v;
    }
  }
  if (hasOwn(rec, 'poolVersion')) {
    const v = rec.poolVersion;
    if (v !== null && !isNonNegSafeInt(v) && !isNonEmptyTrimmed(v, 128)) {
      return fail('invalid_policy', { path: `${pathPrefix}.poolVersion` });
    }
    out.poolVersion = v;
  }
  for (const flag of ['expansion', 'roles', 'evolution', 'professions', 'adopted']) {
    if (hasOwn(rec, flag)) {
      if (typeof rec[flag] !== 'boolean') {
        return fail('invalid_policy', { path: `${pathPrefix}.${flag}` });
      }
      out[flag] = rec[flag];
    }
  }
  if (hasOwn(rec, 'createdAtGeneratorVersion')) {
    if (!isPosSafeInt(rec.createdAtGeneratorVersion) || rec.createdAtGeneratorVersion > generatorVersion) {
      return fail('invalid_policy', { path: `${pathPrefix}.createdAtGeneratorVersion` });
    }
    out.createdAtGeneratorVersion = rec.createdAtGeneratorVersion;
  }
  return { ok: true, value: Object.freeze(sortObjectKeys(out)) };
}

function isRosterInstance(value) {
  return (
    value !== null &&
    typeof value === 'object' &&
    !Array.isArray(value) &&
    typeof value.list === 'function' &&
    typeof value.select === 'function' &&
    typeof value.sync === 'function' &&
    typeof value.capture === 'function' &&
    typeof value.prepareRestore === 'function' &&
    typeof value.dispose === 'function'
  );
}

function isProgressInstance(value) {
  return (
    value !== null &&
    typeof value === 'object' &&
    !Array.isArray(value) &&
    typeof value.recordCompletion === 'function' &&
    typeof value.recordReward === 'function' &&
    typeof value.read === 'function' &&
    typeof value.serialize === 'function' &&
    typeof value.prepareRestore === 'function' &&
    typeof value.hasDelta === 'function'
  );
}

function isCompiledRules(value) {
  return (
    value !== null &&
    typeof value === 'object' &&
    !Array.isArray(value) &&
    typeof value.evaluate === 'function' &&
    typeof value.getEdge === 'function' &&
    typeof value.getNode === 'function'
  );
}

function buildExemplarEvolutionRules(catalystItemId) {
  return compileEvolution({
    version: 1,
    nodes: [
      { id: 'lizardfolk', speciesId: 'lizardfolk_stalker', familyId: 'lizardfolk' },
      {
        id: 'dragonkin_base',
        speciesId: 'dragonkin',
        familyId: 'dragonkin',
        form: 'base',
        look: { familyId: 'dragonkin', rank: 'common', specialty: null, form: 'base', regional: null },
        lookBiomeId: 'high_plateau',
        namingOnly: true,
      },
      { id: 'boarfolk_base', speciesId: 'boarfolk', familyId: 'boarfolk', form: 'base' },
      {
        id: 'boarfolk_long_tusks',
        speciesId: 'boarfolk',
        familyId: 'boarfolk',
        form: 'long_tusks',
        look: { familyId: 'boarfolk', rank: 'veteran', specialty: null, form: 'long_tusks', regional: null },
      },
    ],
    conditions: [
      { id: 'alive', source: 'member', path: 'alive', op: 'eq', value: true, reason: 'member_not_alive' },
      { id: 'not_in_combat', source: 'member', path: 'inCombat', op: 'eq', value: false, reason: 'member_in_combat' },
      { id: 'tier_1', source: 'member', path: 'tier', op: 'eq', value: 1, reason: 'wrong_tier' },
      {
        id: 'one_defend',
        source: 'member',
        path: 'evidence',
        op: 'evidenceGte',
        value: { kind: 'camp.defended', min: 1, maxAgeDays: 14 },
        reason: 'missing_defend_evidence',
      },
      {
        id: 'two_defends',
        source: 'member',
        path: 'evidence',
        op: 'evidenceGte',
        value: { kind: 'camp.defended', min: 2, maxAgeDays: 14 },
        reason: 'insufficient_defend_evidence',
      },
      {
        id: 'one_forage',
        source: 'member',
        path: 'evidence',
        op: 'evidenceGte',
        value: { kind: 'forage.confirmed', min: 1, maxAgeDays: 14 },
        reason: 'missing_forage_evidence',
      },
      { id: 'naming_authorized', source: 'facts', path: 'naming.authorized', op: 'eq', value: true, reason: 'missing_naming_permit' },
      { id: 'naming_quota', source: 'facts', path: 'naming.quotaRemaining', op: 'gte', value: 1, reason: 'naming_quota_exhausted' },
      { id: 'catalyst_ready', source: 'facts', path: `catalyst.${catalystItemId}`, op: 'gte', value: 1, reason: 'missing_catalyst' },
    ],
    edges: [
      {
        id: 'lizardfolk_to_dragonkin_naming',
        from: 'lizardfolk',
        to: 'dragonkin_base',
        trigger: 'naming',
        priority: 100,
        residency: true,
        targetLookBiomeId: 'high_plateau',
        when: { all: ['alive', 'not_in_combat', 'one_defend', 'naming_authorized', 'naming_quota', 'catalyst_ready'] },
        cost: {
          items: [{ itemId: catalystItemId, count: 1 }],
          evidence: [{ kind: 'camp.defended', count: 1 }],
          namingPermit: true,
        },
      },
      {
        id: 'boarfolk_trial_long_tusks',
        from: 'boarfolk_base',
        to: 'boarfolk_long_tusks',
        trigger: 'day_boundary',
        priority: 50,
        when: { all: ['alive', 'tier_1', 'two_defends', 'one_forage'] },
        cost: {
          evidence: [
            { kind: 'camp.defended', count: 2 },
            { kind: 'forage.confirmed', count: 1 },
          ],
        },
      },
    ],
  });
}

function summarizeCompiledRules(rules) {
  if (!rules || !Array.isArray(rules.nodes) || !Array.isArray(rules.edges)) return null;
  return {
    version: isPosSafeInt(rules.version) ? rules.version : 1,
    nodes: rules.nodes.map((n) => ({
      id: n.id,
      speciesId: n.speciesId,
      familyId: n.familyId ?? null,
      form: n.form ?? null,
      namingOnly: n.namingOnly === true,
    })),
    edges: rules.edges.map((e) => ({
      id: e.id,
      from: e.from,
      to: e.to,
      trigger: e.trigger,
      priority: e.priority,
      residency: e.residency === true,
      targetTier: e.targetTier ?? null,
      cost: e.cost,
    })),
  };
}

function summarizeRolePolicy(rolePolicy) {
  if (!rolePolicy || typeof rolePolicy !== 'object') return null;
  const roles = rolePolicy.roles && typeof rolePolicy.roles === 'object' ? Object.keys(rolePolicy.roles).sort(compareCodePoint) : [];
  const tags = rolePolicy.tags && typeof rolePolicy.tags === 'object' ? Object.keys(rolePolicy.tags).sort(compareCodePoint) : [];
  const pools = rolePolicy.pools && typeof rolePolicy.pools === 'object' ? Object.keys(rolePolicy.pools).sort(compareCodePoint) : [];
  return {
    version: isPosSafeInt(rolePolicy.version) ? rolePolicy.version : 1,
    roles,
    tags,
    pools,
  };
}

function buildSpeciesIndex(extraSpecies) {
  const index = new Map();
  const expansionIds = new Set();
  const addGroup = (group, isExpansion) => {
    if (!group || typeof group !== 'object') return;
    const keys = Object.keys(group);
    for (let i = 0; i < keys.length; i += 1) {
      const k = keys[i];
      const spec = group[k];
      if (!spec || typeof spec !== 'object') continue;
      index.set(k, spec);
      if (isNonEmptyTrimmed(spec.speciesId)) index.set(spec.speciesId, spec);
      if (isExpansion) {
        expansionIds.add(k);
        if (isNonEmptyTrimmed(spec.speciesId)) expansionIds.add(spec.speciesId);
      }
    }
  };
  addGroup(families.camps, false);
  addGroup(families.wild, false);
  addGroup(families.domestic, false);
  addGroup(families.expansion?.camps, true);
  addGroup(families.expansion?.wild, true);
  if (extraSpecies && typeof extraSpecies === 'object' && !Array.isArray(extraSpecies)) {
    const keys = Object.keys(extraSpecies);
    for (let i = 0; i < keys.length; i += 1) {
      const k = keys[i];
      if (DANGEROUS_KEYS.has(k)) continue;
      const desc = Object.getOwnPropertyDescriptor(extraSpecies, k);
      if (!desc || !desc.enumerable || !hasOwn(desc, 'value')) continue;
      if (desc.value && typeof desc.value === 'object') {
        index.set(k, desc.value);
      }
    }
  }
  return { index, expansionIds };
}

function selectReachableLook(looksMap, familyId, tier, preferredForm, preferredRegional, preferredSpecialty) {
  if (!looksMap || typeof looksMap !== 'object' || Array.isArray(looksMap)) return null;
  if (!hasOwn(looksMap, familyId)) return null;
  const entry = looksMap[familyId];
  if (!entry || typeof entry !== 'object') return null;
  let pool = null;
  if (Array.isArray(entry.tiers) && isNonNegSafeInt(tier) && tier < entry.tiers.length) {
    const slot = entry.tiers[tier];
    if (slot === null) return null;
    if (slot && Array.isArray(slot.looks)) pool = slot.looks;
  } else if (Array.isArray(entry.looks)) {
    pool = entry.looks;
  }
  if (!pool || pool.length === 0) return null;
  const formTarget = preferredForm ?? (Array.isArray(entry.tiers) && entry.tiers[tier]?.defaultForm) ?? 'base';
  const matches = pool.filter((l) => l && l.familyId === familyId && l.form === formTarget);
  if (matches.length === 0) return null;
  matches.sort((a, b) => {
    const score = (l) => {
      let s = 0;
      if (l.regional === preferredRegional) s += 4;
      else if (l.regional === null) s += 2;
      if (l.specialty === preferredSpecialty) s += 2;
      else if (l.specialty === null) s += 1;
      return s;
    };
    const diff = score(b) - score(a);
    if (diff !== 0) return diff;
    return compareCodePoint(canonicalJson(a), canonicalJson(b));
  });
  const best = matches[0];
  return Object.freeze({
    familyId: best.familyId,
    rank: best.rank,
    specialty: best.specialty,
    form: best.form,
    regional: best.regional,
  });
}

function isLookInTierPool(looksMap, look, tier) {
  if (!looksMap || !look || typeof look !== 'object') return false;
  if (Array.isArray(looksMap)) {
    const key = canonicalJson(look);
    return looksMap.some((item) => item && canonicalJson(item) === key);
  }
  if (!hasOwn(looksMap, look.familyId)) return true;
  const entry = looksMap[look.familyId];
  if (!entry || typeof entry !== 'object') return false;
  if (Array.isArray(entry.tiers) && isNonNegSafeInt(tier)) {
    const slot = entry.tiers[tier];
    if (!slot || !Array.isArray(slot.looks)) return false;
    const key = canonicalJson(look);
    return slot.looks.some((item) => item && canonicalJson(item) === key);
  }
  if (Array.isArray(entry.looks)) {
    const key = canonicalJson(look);
    return entry.looks.some((item) => item && canonicalJson(item) === key);
  }
  return false;
}

function extractConsumeEvidenceIds(matchedEvidence) {
  if (!Array.isArray(matchedEvidence) || matchedEvidence.length === 0) return EMPTY_ARRAY;
  const chosen = new Set();
  for (let i = 0; i < matchedEvidence.length; i += 1) {
    const entry = matchedEvidence[i];
    if (!entry || typeof entry !== 'object') continue;
    if (!Array.isArray(entry.evidenceIds) || !isPosSafeInt(entry.required)) continue;
    const slice = entry.evidenceIds.slice(0, entry.required);
    for (let j = 0; j < slice.length; j += 1) {
      if (isNonEmptyTrimmed(slice[j], MAX_SOURCE_ID_LENGTH)) {
        chosen.add(slice[j]);
      }
    }
  }
  return Object.freeze([...chosen].sort(compareCodePoint));
}

function parseLimits(raw) {
  if (raw === undefined || raw === null) return { ok: true, value: DEFAULT_LIMITS };
  const checked = readShallowPlain(raw, LIMITS_KEYS, 'invalid_limits', 'limits', 8);
  if (!checked.ok) return checked;
  const out = { ...DEFAULT_LIMITS };
  for (const key of LIMITS_KEYS) {
    if (!hasOwn(checked.value, key) || checked.value[key] === undefined) continue;
    const v = checked.value[key];
    if (!isNonNegSafeInt(v) || v > HARD_LIMITS[key]) {
      return fail('invalid_limits', { path: `limits.${key}` });
    }
    out[key] = v === 0 ? 0 : v;
  }
  return { ok: true, value: Object.freeze(out) };
}

function resolveMaybeLazy(ref) {
  if (typeof ref === 'function') {
    const val = ref();
    if (isThenable(val)) {
      swallowThenable(val);
      return null;
    }
    return val ?? null;
  }
  return ref ?? null;
}

function extractSessionInfo(session) {
  if (!session || typeof session !== 'object' || Array.isArray(session) || isThenable(session)) {
    return fail('invalid_session', { path: 'session' });
  }
  const okD = readOwnData(session, 'ok');
  if (!okD.ok || okD.value !== true) return fail('invalid_session', { path: 'session.ok' });
  const worldD = readOwnData(session, 'worldId');
  if (!worldD.ok || !isValidTypedId(worldD.value, 'world')) {
    return fail('invalid_world_id', { path: 'session.worldId' });
  }
  const genD = readOwnData(session, 'generatorVersion');
  if (!genD.ok || !isPosSafeInt(genD.value)) {
    return fail('invalid_generator_version', { path: 'session.generatorVersion' });
  }
  const modeD = readOwnData(session, 'mode');
  const mode = modeD.ok && isNonEmptyTrimmed(modeD.value, 32) ? modeD.value : 'create';
  const growthD = readOwnData(session, 'growth');
  if (!growthD.ok) return fail(growthD.reason, { path: 'session.growth' });
  const rawGrowth = growthD.value;
  if (rawGrowth !== null && rawGrowth !== undefined && rawGrowth !== false && !isPlainRecord(rawGrowth)) {
    return fail('invalid_growth_config', { path: 'session.growth' });
  }
  const digestD = readOwnData(session, 'growthRulesDigest');
  if (!digestD.ok) return fail(digestD.reason, { path: 'session.growthRulesDigest' });
  const growthRulesDigest = digestD.value ?? null;
  if (growthRulesDigest !== null && (typeof growthRulesDigest !== 'string' || !HEX32_RE.test(growthRulesDigest))) {
    return fail('invalid_rules_digest', { path: 'session.growthRulesDigest' });
  }
  const gpD = readOwnData(session, 'growthPorts');
  if (!gpD.ok) return fail(gpD.reason, { path: 'session.growthPorts' });
  const diagD = readOwnData(session, 'growthDiagnostics');
  const sessionDiagnostics = diagD.ok && Array.isArray(diagD.value) ? diagD.value : EMPTY_ARRAY;
  const initD = readOwnData(session, 'initialGrowthState');
  const initialGrowthState = initD.ok ? initD.value ?? null : null;

  let flags = { roles: false, expansion: false, evolution: false, professions: false, motion: false };
  let legacyRestoreWithoutPolicy = mode === 'restore' && initialGrowthState === null;
  let expansionPackApproved = true;
  if (rawGrowth && typeof rawGrowth === 'object') {
    for (const f of ['roles', 'expansion', 'evolution', 'professions', 'motion']) {
      const fd = readOwnData(rawGrowth, f);
      if (!fd.ok) return fail(fd.reason, { path: `session.growth.${f}` });
      flags[f] = fd.value === true;
    }
    const legD = readOwnData(rawGrowth, 'legacyRestoreWithoutPolicy');
    if (legD.ok && typeof legD.value === 'boolean') {
      legacyRestoreWithoutPolicy = legD.value;
    }
    const expD = readOwnData(rawGrowth, 'expansionPackApproved');
    if (expD.ok && typeof expD.value === 'boolean') {
      expansionPackApproved = expD.value;
    }
  }
  return {
    ok: true,
    worldId: worldD.value,
    generatorVersion: genD.value,
    mode,
    flags: Object.freeze(flags),
    growthRulesDigest,
    sessionGrowthPorts: gpD.value ?? null,
    sessionDiagnostics,
    initialGrowthState,
    legacyRestoreWithoutPolicy,
    expansionPackApproved,
  };
}

function mergeGrowthPorts(sessionPorts, explicitPorts) {
  const merged = {};
  const ingest = (raw, prefix) => {
    if (raw === undefined || raw === null) return { ok: true };
    const checked = readShallowPlain(raw, PORTS_KEYS, 'invalid_ports', prefix, 128);
    if (!checked.ok) return checked;
    const keys = Object.keys(checked.value);
    for (let i = 0; i < keys.length; i += 1) {
      const k = keys[i];
      if (checked.value[k] !== undefined) merged[k] = checked.value[k];
    }
    return { ok: true };
  };
  const r1 = ingest(sessionPorts, 'session.growthPorts');
  if (!r1.ok) return r1;
  const r2 = ingest(explicitPorts, 'ports');
  if (!r2.ok) return r2;
  return { ok: true, value: merged };
}

function makeEmptyLedgerState() {
  return {
    receiptsByCmd: new Map(),
    receiptsById: new Map(),
    locks: new Map(),
    actorDayCommits: new Set(),
    uniqueSlots: new Map(),
    titles: new Map(),
    permitUsage: new Map(),
    usedEvidenceByActor: new Map(),
    membersByActor: new Map(),
    watermarks: new Map(),
    revision: 0,
    lastPreparedMeta: null,
  };
}

function cloneLedgerState(st) {
  const permitUsage = new Map();
  for (const [k, v] of st.permitUsage.entries()) {
    permitUsage.set(k, { used: v.used, consumedRevisions: new Set(v.consumedRevisions) });
  }
  const usedEvidenceByActor = new Map();
  for (const [k, v] of st.usedEvidenceByActor.entries()) {
    usedEvidenceByActor.set(k, new Set(v));
  }
  const membersByActor = new Map();
  for (const [k, v] of st.membersByActor.entries()) {
    membersByActor.set(k, cloneJson(v));
  }
  const watermarks = new Map();
  for (const [k, v] of st.watermarks.entries()) {
    watermarks.set(k, { scope: v.scope, key: v.key, floor: v.floor, exceptions: v.exceptions.slice() });
  }
  return {
    receiptsByCmd: new Map(st.receiptsByCmd),
    receiptsById: new Map(st.receiptsById),
    locks: new Map(st.locks),
    actorDayCommits: new Set(st.actorDayCommits),
    uniqueSlots: new Map(st.uniqueSlots),
    titles: new Map(st.titles),
    permitUsage,
    usedEvidenceByActor,
    membersByActor,
    watermarks,
    revision: st.revision,
    lastPreparedMeta: st.lastPreparedMeta ? cloneJson(st.lastPreparedMeta) : null,
  };
}

function parseKnownSetOptions(ports) {
  const out = {};
  for (const k of ['knownRoleIds', 'knownTagIds', 'knownEdgeIds', 'knownSpeciesIds', 'knownPolicyVersions']) {
    if (hasOwn(ports, k) && ports[k] !== undefined && ports[k] !== null) {
      out[k] = ports[k];
    }
  }
  return out;
}

/**
 * Creates a self-contained, session-scoped Turn 21 `GrowthRuntime` integrating
 * evolution, temporary forms, sub-professions, roster selection, resident
 * profession queries, confirmed world events, and `GrowthSlice` persistence.
 *
 * Returns frozen `{ ok: true, ... }` or frozen `{ ok: false, reason, path?, dispose, disposed }`.
 *
 * @param {object} options
 * @returns {Readonly<object>}
 */
export function createGrowthRuntime(options) {
  const optRes = readShallowPlain(options, GROWTH_OPTIONS_KEYS, 'invalid_options', 'options', 32);
  if (!optRes.ok) return rejectRuntime(optRes.reason, optRes.path);
  const opt = optRes.value;

  const sessInfo = extractSessionInfo(opt.session);
  if (!sessInfo.ok) return rejectRuntime(sessInfo.reason, sessInfo.path);
  const session = opt.session;
  const {
    worldId,
    generatorVersion,
    mode,
    flags,
    sessionDiagnostics,
    initialGrowthState,
  } = sessInfo;

  const limitsRes = parseLimits(opt.limits);
  if (!limitsRes.ok) return rejectRuntime(limitsRes.reason, limitsRes.path);
  const limits = limitsRes.value;

  const portsRes = mergeGrowthPorts(sessInfo.sessionGrowthPorts, opt.ports);
  if (!portsRes.ok) return rejectRuntime(portsRes.reason, portsRes.path);
  const ports = portsRes.value;

  // Validate critical sync callback ports upfront.
  const syncPortKeys = [
    'authorizeNaming',
    'readContext',
    'validateMigration',
    'canFitTargetBody',
    'migrateEquipment',
    'capabilitiesFor',
    'isLookReachable',
    'approveDayBoundary',
    'onDayBoundary',
    'prepareCatalog',
    'readAuthority',
    'isActiveWorld',
    'isInWorld',
    'readActive',
    'verifyForageReceipt',
    'checkUniqueSlot',
    'onPublish',
    'onPublishError',
    'onError',
    'onGap',
    'roll',
  ];
  for (let i = 0; i < syncPortKeys.length; i += 1) {
    const k = syncPortKeys[i];
    if (hasOwn(ports, k) && ports[k] !== undefined && ports[k] !== null && !isSyncFunction(ports[k])) {
      return rejectRuntime('invalid_port', `ports.${k}`);
    }
  }
  if (hasOwn(ports, 'expansionPackApproved') && typeof ports.expansionPackApproved !== 'boolean') {
    return rejectRuntime('invalid_port', 'ports.expansionPackApproved');
  }
  const expansionPackApproved = sessInfo.expansionPackApproved && ports.expansionPackApproved !== false;

  // Validate lazy-bindable refs (must not be async/generator or thenable).
  const checkLazyRef = (val, path) => {
    if (val === undefined || val === null) return { ok: true };
    if (isThenable(val)) return fail('invalid_port', { path });
    if (typeof val === 'function' && !isSyncFunction(val)) return fail('async_port_not_supported', { path });
    if (typeof val !== 'function' && typeof val !== 'object') return fail('invalid_port', { path });
    return { ok: true };
  };
  let membersRef = hasOwn(opt, 'members') ? opt.members : (ports.members ?? null);
  let inventoryRef = opt.inventory ?? null;
  let clockRef = opt.clock ?? null;
  let worldSystemsRef = hasOwn(opt, 'worldSystems') ? opt.worldSystems : (ports.worldSystems ?? null);
  for (const [val, path] of [
    [membersRef, 'members'],
    [inventoryRef, 'inventory'],
    [clockRef, 'clock'],
    [worldSystemsRef, 'worldSystems'],
  ]) {
    const r = checkLazyRef(val, path);
    if (!r.ok) return rejectRuntime(r.reason, r.path);
  }

  let catalystItemId = DEFAULT_CATALYST_ITEM_ID;
  if (hasOwn(ports, 'catalystItemId') && ports.catalystItemId !== undefined) {
    if (!isNonEmptyTrimmed(ports.catalystItemId)) {
      return rejectRuntime('invalid_catalyst_item_id', 'ports.catalystItemId');
    }
    catalystItemId = ports.catalystItemId;
  }

  const { index: speciesIndex, expansionIds } = buildSpeciesIndex(ports.species);
  const rolePolicy = ports.rolePolicy ?? null;
  const looksSource = hasOwn(ports, 'looks') && ports.looks !== undefined ? ports.looks : expansionLooks;
  const knownOpts = parseKnownSetOptions(ports);

  // Compile evolution rules only when supplied or when evolution is enabled (and not explicitly null).
  let compiledRules = null;
  const hasExplicitRules =
    (hasOwn(ports, 'rules') && ports.rules !== undefined) ||
    (hasOwn(ports, 'evolutionRules') && ports.evolutionRules !== undefined);
  const rawRules = hasOwn(ports, 'rules') ? ports.rules : ports.evolutionRules;
  if (hasExplicitRules && rawRules !== null) {
    if (isCompiledRules(rawRules)) {
      compiledRules = rawRules;
    } else if (isPlainRecord(rawRules)) {
      try {
        compiledRules = compileEvolution(rawRules);
      } catch (err) {
        return rejectRuntime(err?.code || 'invalid_evolution_rules', err?.path ? `ports.rules.${err.path}` : 'ports.rules');
      }
    } else {
      return rejectRuntime('invalid_evolution_rules', 'ports.rules');
    }
  } else if (!hasExplicitRules && flags.evolution && ports.enableExemplarRules !== false) {
    try {
      compiledRules = buildExemplarEvolutionRules(catalystItemId);
    } catch (err) {
      return rejectRuntime(err?.code || 'invalid_evolution_rules', 'rules');
    }
  }

  // Compute or adopt deterministic rulesDigest (excluding pure presentation / trace / functions).
  const explicitBasis = ports.rulesBasis ?? ports.growthRules ?? null;
  let rulesDigest = sessInfo.growthRulesDigest;
  if (explicitBasis !== null) {
    const bd = computeGrowthRulesDigest(explicitBasis);
    if (!bd.ok) return rejectRuntime(bd.reason, bd.path ? `ports.rulesBasis.${bd.path}` : 'ports.rulesBasis');
    if (rulesDigest !== null && bd.digest !== rulesDigest) {
      return rejectRuntime('rules_digest_mismatch', 'ports.rulesBasis');
    }
    rulesDigest = bd.digest;
  }
  if (rulesDigest === null) {
    const basis = {
      version: 1,
      generatorVersion,
      authorities: {
        roles: flags.roles,
        expansion: flags.expansion,
        evolution: flags.evolution,
        professions: flags.professions,
      },
      ...(compiledRules ? { evolution: summarizeCompiledRules(compiledRules) } : {}),
      ...(rolePolicy ? { roles: summarizeRolePolicy(rolePolicy) } : {}),
      ...(flags.evolution ? { catalog: [catalystItemId] } : {}),
    };
    const bd = computeGrowthRulesDigest(basis);
    if (!bd.ok) return rejectRuntime(bd.reason, bd.path ? `rulesBasis.${bd.path}` : 'rulesBasis');
    rulesDigest = bd.digest;
  }

  // Parse permitQuotas if supplied.
  const permitQuotas = new Map();
  if (hasOwn(ports, 'permitQuotas') && ports.permitQuotas !== undefined && ports.permitQuotas !== null) {
    const pqRes = readShallowPlain(ports.permitQuotas, null, 'invalid_permit_quotas', 'ports.permitQuotas', 256);
    if (!pqRes.ok) return rejectRuntime(pqRes.reason, pqRes.path);
    for (const [pid, entry] of Object.entries(pqRes.value)) {
      if (!isNonEmptyTrimmed(pid)) return rejectRuntime('invalid_permit_quotas', `ports.permitQuotas.${pid}`);
      const eRes = readShallowPlain(entry, new Set(['max', 'issuerId', 'expiresAtDay']), 'invalid_permit_quotas', `ports.permitQuotas.${pid}`, 8);
      if (!eRes.ok) return rejectRuntime(eRes.reason, eRes.path);
      if (!isNonNegSafeInt(eRes.value.max)) {
        return rejectRuntime('invalid_permit_quotas', `ports.permitQuotas.${pid}.max`);
      }
      if (eRes.value.issuerId !== undefined && !isNonEmptyTrimmed(eRes.value.issuerId)) {
        return rejectRuntime('invalid_permit_quotas', `ports.permitQuotas.${pid}.issuerId`);
      }
      if (eRes.value.expiresAtDay !== undefined && !isNonNegSafeInt(eRes.value.expiresAtDay)) {
        return rejectRuntime('invalid_permit_quotas', `ports.permitQuotas.${pid}.expiresAtDay`);
      }
      permitQuotas.set(pid, Object.freeze({ ...eRes.value }));
    }
  }

  // Runtime mutable state (strictly scoped to this instance).
  let disposed = false;
  let parked = false;
  let busy = false;
  let legacyRestoreWithoutPolicy = sessInfo.legacyRestoreWithoutPolicy;
  let currentPolicy = null;
  let ledgerState = makeEmptyLedgerState();
  const activeSavepoints = [];
  const tempFormCache = new Map();
  let lastError = null;
  let runtimeEpoch = 1;
  let activeCallContext = null;
  let activeDayBoundaryContext = null;
  let lastPreparedPartMap = null;

  function getAuthority() {
    let auth = 'guest';
    try {
      const sAuth = session.authority;
      if (typeof sAuth === 'string' && VALID_AUTHORITIES.has(sAuth)) {
        auth = sAuth;
      }
    } catch {
      return 'guest';
    }
    if (ports.readAuthority) {
      try {
        const pAuth = ports.readAuthority();
        if (isThenable(pAuth)) {
          swallowThenable(pAuth);
          return 'guest';
        }
        if (typeof pAuth === 'string' && VALID_AUTHORITIES.has(pAuth)) {
          if (auth !== 'solo') return auth;
          if (pAuth !== 'solo') return pAuth;
        } else {
          return 'guest';
        }
      } catch {
        return 'guest';
      }
    }
    return auth;
  }

  function isSessionDisposed() {
    try {
      return session.disposed === true;
    } catch {
      return true;
    }
  }

  function isActiveWorld() {
    if (isSessionDisposed()) return false;
    if (ports.isActiveWorld) {
      try {
        const res = ports.isActiveWorld();
        if (isThenable(res)) {
          swallowThenable(res);
          return false;
        }
        if (res !== true) return false;
      } catch {
        return false;
      }
    }
    try {
      const g = session.growth;
      if (g && typeof g === 'object' && getAuthority() === 'solo' && g.writable === false) {
        return false;
      }
    } catch {
      return false;
    }
    return true;
  }

  function isWritable(featureFlag = null) {
    if (disposed) return fail('disposed');
    if (isSessionDisposed()) return fail('session_disposed');
    if (parked) return fail('runtime_parked');
    if (featureFlag && !flags[featureFlag]) return fail(`${featureFlag}_disabled`);
    const auth = getAuthority();
    if (auth === 'guest') return fail('guest_authority');
    if (auth !== 'solo') return fail('room_authority_read_only');
    if (!isActiveWorld()) return fail('cross_world_identity');
    return { ok: true };
  }

  function recordError(reason, detail) {
    const msg = detail ? `${reason}: ${detail}` : String(reason);
    lastError = msg;
    if (ports.onError) {
      try {
        const res = ports.onError(Object.freeze({ reason, ...(detail ? { detail } : {}) }));
        if (isThenable(res)) swallowThenable(res);
      } catch {
        // Isolate observer failures.
      }
    }
  }

  function readClockDay() {
    const clk = resolveMaybeLazy(clockRef);
    if (!clk || typeof clk !== 'object') return null;
    try {
      if (typeof clk.getCalendarDate === 'function') {
        const cal = clk.getCalendarDate();
        if (cal && isNonNegSafeInt(cal.day)) return cal.day;
      }
      if (typeof clk.getDay === 'function') {
        const d = clk.getDay();
        if (isNonNegSafeInt(d)) return d;
      }
    } catch (err) {
      recordError('clock_read_threw', toErrorMessage(err));
    }
    return null;
  }

  function readClockGameSec() {
    const clk = resolveMaybeLazy(clockRef);
    if (!clk || typeof clk !== 'object') return null;
    try {
      if (typeof clk.getGameSec === 'function') {
        const s = clk.getGameSec();
        if (isNonNegFinite(s)) return normalizeZero(s);
      }
      if (typeof clk.getElapsedSeconds === 'function') {
        const s = clk.getElapsedSeconds();
        if (isNonNegFinite(s)) return normalizeZero(s);
      }
    } catch {
      return null;
    }
    return null;
  }

  function defaultFormFor(speciesId, tier) {
    const spec = speciesIndex.get(speciesId);
    if (!spec || typeof spec !== 'object') return null;
    const tiers = spec.family?.lookTable?.tiers;
    if (Array.isArray(tiers) && isNonNegSafeInt(tier) && tier < tiers.length) {
      const df = tiers[tier]?.defaultForm;
      if (isNonEmptyTrimmed(df)) return df;
    }
    const famId = spec.family?.id;
    if (isNonEmptyTrimmed(famId) && looksSource && !Array.isArray(looksSource) && hasOwn(looksSource, famId)) {
      const lt = looksSource[famId]?.tiers;
      if (Array.isArray(lt) && isNonNegSafeInt(tier) && tier < lt.length) {
        const df = lt[tier]?.defaultForm;
        if (isNonEmptyTrimmed(df)) return df;
      }
    }
    return null;
  }

  function normalizeMemberForRules(raw) {
    if (!raw || typeof raw !== 'object') return raw;
    const out = cloneJson(raw);
    if (!hasOwn(out, 'inProgress')) {
      out.inProgress = raw.pendingChange === true;
    }
    if (!hasOwn(out, 'lastEvolutionDay')) {
      out.lastEvolutionDay = hasOwn(raw, 'lastPermanentChangeDay') ? raw.lastPermanentChangeDay : null;
    }
    if ((out.form === null || out.form === undefined) && isNonEmptyTrimmed(out.speciesId)) {
      const df = defaultFormFor(out.speciesId, out.tier);
      if (df !== null) out.form = df;
    }
    return out;
  }

  // Initialize policy (never auto-grant on legacyRestoreWithoutPolicy).
  const hasExplicitPolicy = hasOwn(opt, 'policy') ? opt.policy !== undefined : (hasOwn(ports, 'policy') && ports.policy !== undefined);
  const rawInitialPolicy = hasOwn(opt, 'policy') ? opt.policy : ports.policy;
  if (hasExplicitPolicy) {
    if (legacyRestoreWithoutPolicy && rawInitialPolicy !== null && hasPolicyMarker(rawInitialPolicy)) {
      return rejectRuntime('legacy_restore_policy_forbidden', 'policy');
    }
    const pRes = normalizeInitialPolicy(rawInitialPolicy, generatorVersion, 'policy');
    if (!pRes.ok) return rejectRuntime(pRes.reason, pRes.path);
    currentPolicy = pRes.value;
    if (currentPolicy !== null && hasPolicyMarker(currentPolicy)) {
      legacyRestoreWithoutPolicy = false;
    }
  } else if (
    mode === 'create' &&
    !legacyRestoreWithoutPolicy &&
    flags.expansion &&
    expansionPackApproved &&
    getAuthority() === 'solo' &&
    ports.adoptPolicy !== false
  ) {
    currentPolicy = Object.freeze({
      adopted: true,
      createdAtGeneratorVersion: generatorVersion,
      evolution: flags.evolution,
      expansion: true,
      policyVersion: POLICY_VERSION,
      poolVersion: 1,
      professions: flags.professions,
      roles: flags.roles,
      rulesVersion: isPosSafeInt(compiledRules?.version) ? compiledRules.version : 1,
      version: POLICY_VERSION,
    });
  }

  function isExpansionEnabledForPool() {
    return (
      !disposed &&
      !isSessionDisposed() &&
      !parked &&
      flags.expansion &&
      expansionPackApproved &&
      getAuthority() === 'solo' &&
      isActiveWorld() &&
      !legacyRestoreWithoutPolicy &&
      policyRequiresExpansion(currentPolicy)
    );
  }

  function isCrossSpeciesReady() {
    return Boolean(
      flags.evolution &&
        flags.expansion &&
        flags.roles &&
        expansionPackApproved &&
        compiledRules !== null
    );
  }

  // Assemble ProfessionProgress (owned unless borrowed).
  let progress = null;
  let ownedProgress = false;
  const borrowedProgress = opt.progress ?? ports.professionProgress ?? null;
  if (borrowedProgress !== null) {
    if (!isProgressInstance(borrowedProgress)) {
      return rejectRuntime('invalid_progress_port', 'progress');
    }
    if (borrowedProgress.worldId !== null && borrowedProgress.worldId !== undefined && borrowedProgress.worldId !== worldId) {
      return rejectRuntime('cross_world_identity', 'progress.worldId');
    }
    progress = borrowedProgress;
  } else if (flags.professions || initialGrowthState !== null) {
    try {
      progress = createProfessionProgress({
        catalog: professionCatalog,
        worldId,
        maxReceipts: Math.max(1, limits.maxReceipts),
        ...(ports.productionService !== undefined ? { productionService: ports.productionService } : {}),
        ...(ports.rewardGrantService !== undefined ? { rewardGrantService: ports.rewardGrantService } : {}),
        ...(ports.readSourceReceipt !== undefined ? { readSourceReceipt: ports.readSourceReceipt } : {}),
        ...(ports.readLegacyXp !== undefined ? { readLegacyXp: ports.readLegacyXp } : {}),
        ...(ports.readRewardReceipt !== undefined ? { readRewardReceipt: ports.readRewardReceipt } : {}),
        ...(ports.maxYieldPerReceipt !== undefined ? { maxYieldPerReceipt: ports.maxYieldPerReceipt } : {}),
        ...(ports.maxXpPerReceipt !== undefined ? { maxXpPerReceipt: ports.maxXpPerReceipt } : {}),
        ...(ports.maxReceiptAgeRevisions !== undefined ? { maxReceiptAgeRevisions: ports.maxReceiptAgeRevisions } : {}),
        ...(ports.xpPerUnit !== undefined ? { xpPerUnit: ports.xpPerUnit } : {}),
        ...(ports.onProjected !== undefined ? { onProjected: ports.onProjected } : {}),
      });
      ownedProgress = true;
    } catch (err) {
      return rejectRuntime(err?.code || 'invalid_progress_port', err?.path ? `progress.${err.path}` : 'progress');
    }
  }

  function ensureProgressForRestore() {
    if (progress !== null) return progress;
    progress = createProfessionProgress({
      catalog: professionCatalog,
      worldId,
      maxReceipts: Math.max(1, limits.maxReceipts),
    });
    ownedProgress = true;
    return progress;
  }

  function cleanupOwnedOnInitFailure() {
    if (ownedRoster && roster) {
      try { roster.dispose(); } catch { /* noop */ }
    }
    if (ownedProgress && progress) {
      try { progress.dispose(); } catch { /* noop */ }
    }
  }

  // Assemble ProfessionRoster (owned from config unless borrowed instance).
  let roster = null;
  let ownedRoster = false;
  let rosterUnsubscribe = null;

  function makeWrappedReadActive(rawReadActive) {
    return function wrappedReadActive() {
      const raw = rawReadActive();
      if (isThenable(raw)) {
        swallowThenable(raw);
        return null;
      }
      if (!isPlainRecord(raw)) return raw;
      const checked = readShallowPlain(raw, null, 'invalid_active_state', 'active', 64);
      if (!checked.ok) return null;
      const out = checked.value;
      const auth = getAuthority();
      out.authority = auth;
      out.inRoom = auth !== 'solo';
      out.enabled = !disposed && !parked && flags.professions && isActiveWorld() && raw.enabled !== false;
      const externalInWorld = ports.isInWorld ? ports.isInWorld() === true : true;
      out.inWorld = raw.inWorld !== false && !parked && isActiveWorld() && externalInWorld;
      if (!hasOwn(out, 'worldId') || out.worldId === undefined) {
        out.worldId = worldId;
      }
      return out;
    };
  }

  if (opt.roster !== undefined && opt.roster !== null) {
    if (isRosterInstance(opt.roster)) {
      roster = opt.roster;
    } else {
      const rcRes = readShallowPlain(opt.roster, ROSTER_CONFIG_KEYS, 'invalid_roster_config', 'roster', 16);
      if (!rcRes.ok) {
        cleanupOwnedOnInitFailure();
        return rejectRuntime(rcRes.reason, rcRes.path);
      }
      if (!isSyncFunction(rcRes.value.readActive)) {
        cleanupOwnedOnInitFailure();
        return rejectRuntime('invalid_roster_config', 'roster.readActive');
      }
      if (progress === null) ensureProgressForRestore();
      try {
        roster = createProfessionRoster({
          readActive: makeWrappedReadActive(rcRes.value.readActive),
          progress,
          catalog: professionCatalog,
          worldId,
          enabled: flags.professions,
          ...(rcRes.value.store !== undefined ? { store: rcRes.value.store } : {}),
          ...(rcRes.value.readKnownMaterials !== undefined ? { readKnownMaterials: rcRes.value.readKnownMaterials } : {}),
          ...(rcRes.value.readKnownRecipes !== undefined ? { readKnownRecipes: rcRes.value.readKnownRecipes } : {}),
          ...(rcRes.value.onChange !== undefined ? { onChange: rcRes.value.onChange } : {}),
          ...(rcRes.value.maxConflictRetries !== undefined ? { maxConflictRetries: rcRes.value.maxConflictRetries } : {}),
          ...(rcRes.value.autoSync !== undefined ? { autoSync: rcRes.value.autoSync } : {}),
        });
        ownedRoster = true;
      } catch (err) {
        cleanupOwnedOnInitFailure();
        return rejectRuntime(err?.code || 'invalid_roster_config', err?.path ? `roster.${err.path}` : 'roster');
      }
    }
  } else if (flags.professions && isSyncFunction(ports.readActive)) {
    if (progress === null) ensureProgressForRestore();
    try {
      roster = createProfessionRoster({
        readActive: makeWrappedReadActive(ports.readActive),
        progress,
        catalog: professionCatalog,
        worldId,
        enabled: true,
        ...(ports.store !== undefined ? { store: ports.store } : {}),
        ...(ports.readKnownMaterials !== undefined ? { readKnownMaterials: ports.readKnownMaterials } : {}),
        ...(ports.readKnownRecipes !== undefined ? { readKnownRecipes: ports.readKnownRecipes } : {}),
        ...(ports.onRosterChange !== undefined ? { onChange: ports.onRosterChange } : {}),
        ...(ports.maxConflictRetries !== undefined ? { maxConflictRetries: ports.maxConflictRetries } : {}),
        ...(ports.autoSync !== undefined ? { autoSync: ports.autoSync } : {}),
      });
      ownedRoster = true;
    } catch (err) {
      cleanupOwnedOnInitFailure();
      return rejectRuntime(err?.code || 'invalid_roster_config', err?.path ? `roster.${err.path}` : 'roster');
    }
  }

  // Assemble ResidentProfessions (read-only, owned unless borrowed).
  let residentProfessions = opt.residentProfessions ?? ports.residentProfessions ?? null;
  if (residentProfessions === null && flags.professions) {
    try {
      residentProfessions = createResidentProfessions({
        catalog: professionCatalog,
        worldId,
        ...(progress !== null ? { progress } : {}),
        ...(ports.readResident !== undefined ? { readResident: ports.readResident } : {}),
        ...(ports.readSchedule !== undefined ? { readSchedule: ports.readSchedule } : {}),
        ...(ports.readEmployment !== undefined ? { readEmployment: ports.readEmployment } : {}),
        ...(ports.readNpcLife !== undefined ? { readNpcLife: ports.readNpcLife } : {}),
        ...(ports.readProgress !== undefined ? { readProgress: ports.readProgress } : {}),
        ...(ports.npcProgress !== undefined ? { npcProgress: ports.npcProgress } : {}),
      });
    } catch (err) {
      cleanupOwnedOnInitFailure();
      return rejectRuntime(err?.code || 'invalid_resident_professions', 'residentProfessions');
    }
  }

  function progressReceiptCount() {
    if (!progress || progress.disposed) return 0;
    try {
      const s = progress.serialize();
      return Array.isArray(s?.receipts?.entries) ? s.receipts.entries.length : 0;
    } catch {
      return 0;
    }
  }

  function progressFloorCount() {
    if (!progress || progress.disposed) return 0;
    try {
      const s = progress.serialize();
      return Array.isArray(s?.receipts?.compactedFloors) ? s.receipts.compactedFloors.length : 0;
    } catch {
      return 0;
    }
  }

  // Monotonic watermark tracking (persisted in GrowthSlice.receipts.watermarks).
  function watermarkKey(scope, key) {
    return JSON.stringify([scope, key]);
  }

  function checkWatermark(scope, key, seq) {
    const entry = ledgerState.watermarks.get(watermarkKey(scope, key));
    if (!entry) return false;
    if (seq <= entry.floor) return true;
    return entry.exceptions.includes(seq);
  }

  function recordWatermark(scope, key, seq, maxExceptions = MAX_WATERMARK_EXCEPTIONS, dryRun = false) {
    const wk = watermarkKey(scope, key);
    const existing = ledgerState.watermarks.get(wk);
    if (!existing) {
      if (progressFloorCount() + ledgerState.watermarks.size + 1 > limits.maxFloors) {
        return fail('capacity_exceeded', { path: 'receipts.watermarks', limit: limits.maxFloors });
      }
      if (!dryRun) {
        ledgerState.watermarks.set(wk, { scope, key, floor: seq, exceptions: [] });
        ledgerState.revision += 1;
      }
      return { ok: true };
    }
    if (seq <= existing.floor || existing.exceptions.includes(seq)) {
      return { ok: true, replay: true };
    }
    // Camp epochs and day boundaries are strictly monotonic; advance floor cleanly.
    if (!dryRun) {
      existing.floor = seq;
      existing.exceptions = existing.exceptions.filter((n) => n > seq);
      if (existing.exceptions.length > maxExceptions) {
        return fail('capacity_exceeded', { path: 'receipts.watermarks', limit: maxExceptions });
      }
      ledgerState.revision += 1;
    }
    return { ok: true };
  }

  // Evolution ledger implementing the strict synchronous WP-21Z contract.
  const evolutionLedger = {
    worldId, // Plain data property (required by EvolutionTransaction).
    getRevision() {
      return ledgerState.revision;
    },
    createSavepoint(spOpts) {
      const sp = {
        id: activeSavepoints.length + 1,
        snapshot: cloneLedgerState(ledgerState),
        acquiredLocks: [],
        deferFrame: spOpts && spOpts.deferPublish === true ? { active: true } : null,
        active: true,
      };
      activeSavepoints.push(sp);
      return sp;
    },
    rollbackToSavepoint(sp) {
      if (!sp || !sp.active) return Object.freeze({ ok: true });
      sp.active = false;
      ledgerState = cloneLedgerState(sp.snapshot);
      const idx = activeSavepoints.indexOf(sp);
      if (idx >= 0) activeSavepoints.splice(idx, 1);
      return Object.freeze({ ok: true });
    },
    commitSavepoint(sp) {
      if (!sp || !sp.active) return Object.freeze({ ok: true });
      sp.active = false;
      for (let i = 0; i < sp.acquiredLocks.length; i += 1) {
        const lk = sp.acquiredLocks[i];
        const held = ledgerState.locks.get(lk.key);
        if (held && held.commandId === lk.commandId) {
          ledgerState.locks.delete(lk.key);
        }
      }
      ledgerState.lastPreparedMeta = null;
      const idx = activeSavepoints.indexOf(sp);
      if (idx >= 0) activeSavepoints.splice(idx, 1);
      return Object.freeze({ ok: true });
    },
    getReceipt(query) {
      if (!query || query.worldId !== worldId) return null;
      const ck = JSON.stringify([query.worldId, query.issuerId, query.commandId]);
      const hit = ledgerState.receiptsByCmd.get(ck);
      if (!hit) return null;
      return Object.freeze({
        payloadHash: hit.payloadHash,
        receipt: deepFreezeJson(cloneJson(hit.receipt)),
      });
    },
    canCommitMember(query) {
      if (!query || query.worldId !== worldId) return fail('world_mismatch');
      const lk = JSON.stringify([query.campId, query.actorId]);
      if (ledgerState.locks.has(lk)) return fail('member_locked');
      const dk = JSON.stringify([query.actorId, query.day]);
      if (ledgerState.actorDayCommits.has(dk)) return fail('already_evolved_today');
      return Object.freeze({ ok: true });
    },
    lockMember(req) {
      if (!req || req.worldId !== worldId) return fail('world_mismatch');
      const lk = JSON.stringify([req.campId, req.actorId]);
      if (ledgerState.locks.has(lk)) return fail('member_locked');
      const dk = JSON.stringify([req.actorId, req.day]);
      if (ledgerState.actorDayCommits.has(dk)) return fail('already_evolved_today');
      ledgerState.locks.set(lk, { commandId: req.commandId, day: req.day });
      if (activeSavepoints.length > 0) {
        activeSavepoints[activeSavepoints.length - 1].acquiredLocks.push({ key: lk, commandId: req.commandId });
      }
      ledgerState.revision += 1;
      return Object.freeze({ ok: true });
    },
    checkUniqueSlot(req) {
      if (!req || req.worldId !== worldId) return fail('world_mismatch');
      const held = ledgerState.uniqueSlots.get(req.slotKey);
      if (held && held.actorId !== req.actorId) return fail('unique_slot_occupied');
      if (ports.checkUniqueSlot) {
        try {
          const ext = ports.checkUniqueSlot(req);
          if (isThenable(ext)) {
            swallowThenable(ext);
            return fail('async_ledger_not_supported');
          }
          if (ext === false || (ext && typeof ext === 'object' && ext.ok === false)) {
            return fail(ext?.reason || 'unique_slot_occupied');
          }
        } catch (err) {
          recordError('check_unique_slot_threw', toErrorMessage(err));
          return fail('unique_slot_check_failed');
        }
      }
      return Object.freeze({ ok: true });
    },
    claimUniqueSlot(req) {
      const check = evolutionLedger.checkUniqueSlot(req);
      if (!check.ok) return check;
      ledgerState.uniqueSlots.set(req.slotKey, {
        actorId: req.actorId,
        speciesId: req.speciesId,
        tier: req.tier,
        commandId: req.commandId,
      });
      ledgerState.revision += 1;
      return Object.freeze({ ok: true });
    },
    checkNaming(req) {
      if (!req || req.worldId !== worldId) return fail('world_mismatch');
      if (ledgerState.titles.has(req.titleId)) return fail('title_already_claimed');
      if (ledgerState.titles.size + 1 > limits.maxTitles) {
        return fail('capacity_exceeded', { path: 'receipts.titles', limit: limits.maxTitles });
      }
      const usage = ledgerState.permitUsage.get(req.permitId);
      if (usage && usage.consumedRevisions.has(req.revision)) {
        return fail('permit_revision_used');
      }
      const quota = permitQuotas.get(req.permitId);
      if (quota) {
        if (quota.issuerId !== undefined && quota.issuerId !== req.issuerId) {
          return fail('permit_issuer_mismatch');
        }
        if (quota.expiresAtDay !== undefined && req.day >= quota.expiresAtDay) {
          return fail('permit_expired');
        }
        const used = usage ? usage.used : 0;
        if (used >= quota.max) return fail('naming_quota_exhausted');
      }
      return Object.freeze({ ok: true });
    },
    consumeNaming(req) {
      const check = evolutionLedger.checkNaming(req);
      if (!check.ok) return check;
      let usage = ledgerState.permitUsage.get(req.permitId);
      if (!usage) {
        usage = { used: 0, consumedRevisions: new Set() };
        ledgerState.permitUsage.set(req.permitId, usage);
      }
      usage.used += 1;
      usage.consumedRevisions.add(req.revision);
      const receiptId = makeEvolutionReceiptId(req.worldId, req.issuerId, req.commandId);
      const claim = Object.freeze({
        active: true,
        actorId: req.actorId,
        day: req.day,
        issuerId: req.issuerId,
        permitId: req.permitId,
        receiptId,
        titleId: req.titleId,
        unique: true,
        worldId: req.worldId,
      });
      ledgerState.titles.set(req.titleId, claim);
      ledgerState.revision += 1;
      const quota = permitQuotas.get(req.permitId);
      const remaining = quota ? Math.max(0, quota.max - usage.used) : undefined;
      return Object.freeze({
        ok: true,
        claimId: req.titleId,
        ...(remaining !== undefined ? { quotaRemaining: remaining } : {}),
      });
    },
    hasConsumedEvidence(req) {
      if (!req || req.worldId !== worldId) return false;
      return Boolean(ledgerState.usedEvidenceByActor.get(req.actorId)?.has(req.evidenceId));
    },
    consumeEvidence(req) {
      if (!req || req.worldId !== worldId) return fail('world_mismatch');
      let set = ledgerState.usedEvidenceByActor.get(req.actorId);
      if (!set) {
        set = new Set();
        ledgerState.usedEvidenceByActor.set(req.actorId, set);
      }
      const list = Array.isArray(req.evidenceIds) ? req.evidenceIds : EMPTY_ARRAY;
      for (let i = 0; i < list.length; i += 1) {
        if (set.has(list[i])) return fail('evidence_already_consumed');
      }
      if (set.size + list.length > MAX_EVIDENCE_PER_MEMBER) {
        return fail('capacity_exceeded', { path: 'members.usedEvidence', limit: MAX_EVIDENCE_PER_MEMBER });
      }
      for (let i = 0; i < list.length; i += 1) set.add(list[i]);
      ledgerState.revision += 1;
      return Object.freeze({ ok: true });
    },
    recordReceipt(req) {
      if (!req || req.worldId !== worldId) return fail('world_mismatch');
      if (progressReceiptCount() + ledgerState.receiptsById.size + 1 > limits.maxReceipts) {
        return fail('capacity_exceeded', { path: 'receipts', limit: limits.maxReceipts });
      }
      const { receipt, payloadHash } = req;
      const isNewMember = !ledgerState.membersByActor.has(receipt.actorId);
      if (isNewMember && ledgerState.membersByActor.size + 1 > limits.maxMembers) {
        return fail('capacity_exceeded', { path: 'members', limit: limits.maxMembers });
      }
      const cmdKey = JSON.stringify([req.worldId, req.issuerId, req.commandId]);
      if (ledgerState.receiptsByCmd.has(cmdKey)) return fail('duplicate_receipt_command');
      const receiptId = makeEvolutionReceiptId(req.worldId, req.issuerId, req.commandId);
      if (ledgerState.receiptsById.has(receiptId)) return fail('duplicate_receipt');
      const payloadDigest = computeDeterministicHash128(payloadHash);
      const meta = ledgerState.lastPreparedMeta;
      const permitRevision = activeCallContext?.permitRevision;

      const persistedRow = sortObjectKeys({
        actorId: receipt.actorId,
        campId: receipt.campId,
        commandId: receipt.commandId,
        day: receipt.day,
        edgeId: receipt.edgeId,
        ...(meta && isNonEmptyTrimmed(meta.previousForm) ? { fromForm: meta.previousForm } : {}),
        fromSpeciesId: receipt.previousSpeciesId,
        issuerId: receipt.issuerId,
        payloadDigest,
        ...(receipt.naming && isNonEmptyTrimmed(receipt.naming.permitId) ? { permitId: receipt.naming.permitId } : {}),
        ...(receipt.naming && isNonNegSafeInt(permitRevision) ? { permitRevision } : {}),
        receiptId,
        revision: receipt.committedRevision,
        status: 'committed',
        ...(isNonEmptyTrimmed(receipt.titleId) ? { titleId: receipt.titleId } : {}),
        ...(isNonEmptyTrimmed(receipt.targetForm) ? { toForm: receipt.targetForm } : {}),
        toSpeciesId: receipt.targetSpeciesId,
        ...(isNonEmptyTrimmed(receipt.claimedSlotKey) ? { uniqueSlot: receipt.claimedSlotKey } : {}),
        worldId: receipt.worldId,
      });

      const enrichedReceipt = Object.freeze({ ...cloneJson(receipt), receiptId });
      const stored = Object.freeze({
        receiptId,
        payloadHash,
        payloadDigest,
        receipt: enrichedReceipt,
        persistedRow: Object.freeze(persistedRow),
      });
      ledgerState.receiptsByCmd.set(cmdKey, stored);
      ledgerState.receiptsById.set(receiptId, stored);
      ledgerState.actorDayCommits.add(JSON.stringify([receipt.actorId, receipt.day]));

      // Update durable member projection for GrowthSlice.members.
      const prevMember = ledgerState.membersByActor.get(receipt.actorId) ?? null;
      const fromExpansion = expansionIds.has(receipt.targetSpeciesId);
      const permanentForm = sortObjectKeys({
        appliedDay: receipt.day,
        edgeId: receipt.edgeId,
        ...(isNonEmptyTrimmed(receipt.targetForm) ? { formId: receipt.targetForm } : {}),
        fromExpansion,
        receiptId,
        speciesId: receipt.targetSpeciesId,
      });
      let residence = prevMember?.residence ? cloneJson(prevMember.residence) : null;
      if (receipt.residency) {
        residence = sortObjectKeys({
          ...(isNonEmptyTrimmed(receipt.siteBiomeId) ? { biomeKey: receipt.siteBiomeId } : {}),
          campId: receipt.campId,
          edgeId: receipt.edgeId,
          fromExpansion,
          ...(isNonEmptyTrimmed(receipt.lookBiomeId) ? { lookBiomeKey: receipt.lookBiomeId } : {}),
          originCampId: receipt.campId,
          originSpeciesId: receipt.previousSpeciesId,
          receiptId,
          targetSpeciesId: receipt.targetSpeciesId,
          version: 1,
        });
      }
      const usedSet = ledgerState.usedEvidenceByActor.get(receipt.actorId);
      const usedEvidence = usedSet && usedSet.size > 0 ? [...usedSet].sort(compareCodePoint) : [];
      const nextMemberRow = {
        actorId: receipt.actorId,
        alive: true,
        ...(receipt.previousSpeciesId !== receipt.targetSpeciesId ? { baseSpeciesId: receipt.previousSpeciesId } : {}),
        campId: receipt.campId,
        evolutionReceiptId: receiptId,
        ownerKind: 'camp',
        permanentForm,
        ...(residence !== null ? { residence } : {}),
        ...(fromExpansion || residence?.fromExpansion === true ? { requiresExpansion: true } : {}),
        revision: receipt.committedRevision,
        ...(meta && isNonEmptyTrimmed(meta.roleId) && meta.roleId !== 'none'
          ? { roleId: meta.roleId }
          : (prevMember?.roleId ? { roleId: prevMember.roleId } : {})),
        speciesId: receipt.targetSpeciesId,
        ...(meta && Array.isArray(meta.tags) && meta.tags.length > 0
          ? { tags: [...new Set(meta.tags)].sort(compareCodePoint) }
          : (prevMember?.tags?.length ? { tags: prevMember.tags.slice() } : {})),
        ...(isNonNegSafeInt(receipt.targetTier) ? { tier: receipt.targetTier } : (isNonNegSafeInt(prevMember?.tier) ? { tier: prevMember.tier } : {})),
        ...(isNonEmptyTrimmed(receipt.titleId) ? { titleId: receipt.titleId } : (prevMember?.titleId ? { titleId: prevMember.titleId } : {})),
        ...(usedEvidence.length > 0 ? { usedEvidence } : {}),
        worldId: receipt.worldId,
      };
      ledgerState.membersByActor.set(receipt.actorId, sortObjectKeys(nextMemberRow));
      ledgerState.revision += 1;
      return Object.freeze({ ok: true, receiptId });
    },
  };

  function resolveMembersPort() {
    if (activeDayBoundaryContext?.membersOverride) return activeDayBoundaryContext.membersOverride;
    try {
      const m = resolveMaybeLazy(membersRef);
      return m && typeof m === 'object' ? m : null;
    } catch (err) {
      recordError('members_reader_threw', toErrorMessage(err));
      return null;
    }
  }

  function resolveInventoryPort() {
    try {
      const inv = resolveMaybeLazy(inventoryRef);
      return inv && typeof inv === 'object' ? inv : null;
    } catch (err) {
      recordError('inventory_reader_threw', toErrorMessage(err));
      return null;
    }
  }

  // Inventory proxy that forwards dynamically to lazy inventoryRef (plain data methods).
  const inventoryProxy = {
    getItemCount(actorId, matcher) {
      const inv = resolveInventoryPort();
      if (!inv || typeof inv.getItemCount !== 'function') {
        throw new Error('missing_inventory_port');
      }
      return inv.getItemCount(actorId, matcher);
    },
    removeItems(actorId, specs, opts) {
      const inv = resolveInventoryPort();
      if (!inv || typeof inv.removeItems !== 'function') {
        throw new Error('missing_inventory_port');
      }
      return inv.removeItems(actorId, specs, opts);
    },
    createSavepoint(opts) {
      const inv = resolveInventoryPort();
      if (!inv || typeof inv.createSavepoint !== 'function') {
        throw new Error('inventory_missing_savepoint');
      }
      return inv.createSavepoint(opts);
    },
    rollbackToSavepoint(sp) {
      const inv = resolveInventoryPort();
      if (!inv || typeof inv.rollbackToSavepoint !== 'function') return;
      return inv.rollbackToSavepoint(sp);
    },
    commitSavepoint(sp) {
      const inv = resolveInventoryPort();
      if (!inv || typeof inv.commitSavepoint !== 'function') return;
      return inv.commitSavepoint(sp);
    },
    getRevision() {
      const inv = resolveInventoryPort();
      if (!inv || typeof inv.getRevision !== 'function') return 0;
      return inv.getRevision();
    },
  };

  // Members bridge adapting WP-21V CampSimulation to WP-21Z EvolutionTransaction.
  let lastReadMemberDomain = null;
  let lastReadMemberFloor = null;
  let lastReadMemberHadRoleId = false;

  const membersBridge = {
    readMember(query) {
      const port = resolveMembersPort();
      if (!port) return null;
      const fnProp = readDataPropertyChain(port, 'readMember');
      if (!fnProp.ok || !fnProp.found || !isSyncFunction(fnProp.value)) return null;
      const raw = fnProp.value.call(port, query);
      if (isThenable(raw)) {
        swallowThenable(raw);
        return null;
      }
      if (!raw || typeof raw !== 'object') return raw;
      const inner = raw.ok === true && hasOwn(raw, 'member') ? raw.member : raw;
      if (!inner || typeof inner !== 'object') return null;

      lastReadMemberDomain = hasOwn(inner, 'domainId') && inner.domainId !== null ? inner.domainId : undefined;
      lastReadMemberFloor = hasOwn(inner, 'floorId') && inner.floorId !== null ? inner.floorId : undefined;
      lastReadMemberHadRoleId = hasOwn(inner, 'roleId') && inner.roleId !== null;

      const out = normalizeMemberForRules(inner);
      if (!hasOwn(out, 'present')) out.present = true;
      if (!hasOwn(out, 'inCamp')) out.inCamp = true;
      if (!hasOwn(out, 'titleId')) {
        const ledgerRow = ledgerState.membersByActor.get(query.actorId);
        out.titleId = inner.naming?.titleId ?? ledgerRow?.titleId ?? null;
      }
      if (!hasOwn(out, 'legacyRole') && isNonEmptyTrimmed(inner.role)) {
        out.legacyRole = inner.role;
      }
      // Merge ledger-tracked used evidence so restored evidence cannot be reused.
      const ledgerUsed = ledgerState.usedEvidenceByActor.get(query.actorId);
      const rawUsed = Array.isArray(out.usedEvidenceIds) ? out.usedEvidenceIds : EMPTY_ARRAY;
      const mergedUsed = new Set(rawUsed);
      if (ledgerUsed) for (const eid of ledgerUsed) mergedUsed.add(eid);
      if (mergedUsed.size > 0 || hasOwn(out, 'usedEvidenceIds')) {
        out.usedEvidenceIds = [...mergedUsed].sort(compareCodePoint);
      }
      if (Array.isArray(out.evidence) && mergedUsed.size > 0) {
        out.evidence = out.evidence.filter((row) => row && !mergedUsed.has(row.id) && row.consumed !== true);
      }
      // Enforce fail-closed domain & range on naming edges.
      if (activeCallContext && activeCallContext.requiresNaming) {
        const memberDomain =
          hasOwn(out, 'domainId') && out.domainId !== null && out.domainId !== undefined
            ? out.domainId
            : activeCallContext.domainId;
        const issuerDomain = activeCallContext.issuerDomainId;
        if (issuerDomain !== null && issuerDomain !== undefined && memberDomain !== null && memberDomain !== undefined) {
          out.sameDomain = issuerDomain === memberDomain;
        } else if (issuerDomain !== null && issuerDomain !== undefined) {
          out.sameDomain = false;
        } else if (!hasOwn(inner, 'sameDomain')) {
          out.sameDomain = false;
        }
        if (activeCallContext.inRange !== null && activeCallContext.inRange !== undefined) {
          out.inRange = activeCallContext.inRange === true;
        } else if (!hasOwn(inner, 'inRange')) {
          out.inRange = false;
        }
      }
      return out;
    },
    prepareMemberChange(req) {
      const port = resolveMembersPort();
      if (!port) return fail('missing_members_port');
      const fnProp = readDataPropertyChain(port, 'prepareMemberChange');
      if (!fnProp.ok || !fnProp.found || !isSyncFunction(fnProp.value)) {
        return fail('missing_members_prepare');
      }
      const { campId, actorId, expectedRevision, next } = req;
      const partMap = lastPreparedPartMap;
      lastPreparedPartMap = null;
      ledgerState.lastPreparedMeta = {
        roleId: next.roleId ?? null,
        tags: Array.isArray(next.tags) ? next.tags.slice() : [],
        previousForm: next.previousForm ?? null,
        tier: next.tier ?? null,
        lookBiomeId: next.lookBiomeId ?? null,
        siteBiomeId: next.biomeId ?? null,
      };
      const campNext = {
        actorId: next.actorId,
        alive: true,
        speciesId: next.speciesId,
        permanent: true,
      };
      if (next.tier !== null && next.tier !== undefined) campNext.tier = next.tier;
      if (next.form !== undefined) campNext.form = next.form;
      if (next.look !== null && next.look !== undefined) campNext.targetLook = cloneJson(next.look);
      if (isNonEmptyTrimmed(next.lookBiomeId)) campNext.lookBiomeId = next.lookBiomeId;
      if (isNonEmptyTrimmed(next.biomeId)) campNext.biomeId = next.biomeId;
      if (isNonEmptyTrimmed(next.legacyRole) && VALID_LEGACY_ROLES.has(next.legacyRole)) {
        campNext.role = next.legacyRole;
      }
      if (isNonEmptyTrimmed(next.roleId) && (next.roleId !== 'none' || lastReadMemberHadRoleId || rolePolicy !== null)) {
        campNext.roleId = next.roleId;
      }
      if (Array.isArray(next.tags) && (next.tags.length > 0 || lastReadMemberHadRoleId)) {
        campNext.tags = next.tags.slice();
      }
      if (Array.isArray(next.equippedIds)) {
        campNext.equippedIds = next.equippedIds.slice();
      }
      if (partMap && isPlainRecord(partMap) && Object.keys(partMap).length > 0) {
        campNext.partMap = cloneJson(partMap);
      }
      if (next.speciesId !== next.previousSpeciesId) {
        campNext.footprintOk = true;
      }
      if (Array.isArray(next.consumedEvidenceIds) && next.consumedEvidenceIds.length > 0) {
        campNext.consumeEvidenceIds = next.consumedEvidenceIds.slice();
      }
      if (next.naming !== null && next.naming !== undefined) {
        campNext.requireNonCombat = true;
        campNext.naming = {
          titleId: next.naming.titleId,
          issuerId: next.naming.issuerId,
          source: next.naming.source,
          edgeId: next.naming.edgeId,
          day: next.naming.day,
        };
      }
      if (next.residency !== null && next.residency !== undefined) {
        const issuerId = activeCallContext?.issuerId ?? next.naming?.issuerId ?? 'system';
        campNext.residency = {
          verified: true,
          version: 1,
          actorId: next.residency.actorId,
          campId: next.residency.campId,
          fromSpeciesId: next.residency.sourceSpeciesId,
          toSpeciesId: next.residency.targetSpeciesId,
          edgeId: next.residency.edgeId,
          receiptId: makeEvolutionReceiptId(next.worldId, issuerId, next.commandId),
          lookBiomeId: next.residency.lookBiomeId,
        };
      }
      const forwarded = {
        campId,
        actorId,
        expectedRevision,
        expectedWorldId: next.worldId,
        day: next.lastEvolutionDay,
        ...(lastReadMemberDomain !== undefined ? { expectedDomainId: lastReadMemberDomain } : {}),
        ...(lastReadMemberFloor !== undefined ? { expectedFloorId: lastReadMemberFloor } : {}),
        next: campNext,
      };
      return fnProp.value.call(port, forwarded);
    },
  };

  function defaultValidateMigration(req) {
    if (ports.validateMigration) {
      const custom = ports.validateMigration(req);
      if (custom && typeof custom === 'object' && custom.ok !== false && isPlainRecord(custom.brokenPartsMap)) {
        lastPreparedPartMap = cloneJson(custom.brokenPartsMap);
      }
      return custom;
    }
    const { member, toNode, targetLook, targetLookBiomeId, targetTier } = req;
    const isCrossSpecies =
      toNode.speciesId !== member.speciesId ||
      (toNode.familyId !== null && member.familyId != null && toNode.familyId !== member.familyId);
    const targetSpec = speciesIndex.get(toNode.speciesId) ?? null;
    const familyId = toNode.familyId ?? targetSpec?.family?.id ?? null;
    const tier = isNonNegSafeInt(targetTier) ? targetTier : (isNonNegSafeInt(member.tier) ? member.tier : 0);

    // Choose reachable target look matching target tier (e.g. T1 lizardfolk -> T1 dragonkin veteran).
    let resolvedLook = targetLook ?? null;
    if (familyId !== null && looksSource && !Array.isArray(looksSource) && hasOwn(looksSource, familyId)) {
      if (!resolvedLook || !isLookInTierPool(looksSource, resolvedLook, tier)) {
        const picked = selectReachableLook(
          looksSource,
          familyId,
          tier,
          toNode.form ?? resolvedLook?.form ?? null,
          member.regional ?? null,
          member.specialty ?? null
        );
        if (!picked) return fail('unreachable_target_look');
        resolvedLook = picked;
      }
    }

    let footprintOk = true;
    if (isCrossSpecies) {
      if (ports.canFitTargetBody) {
        const fit = ports.canFitTargetBody(
          Object.freeze({
            worldId: req.worldId,
            campId: req.campId,
            actorId: req.actorId,
            member,
            targetSpeciesId: toNode.speciesId,
            targetFamilyId: familyId,
            targetTier: tier,
          })
        );
        if (isThenable(fit)) {
          swallowThenable(fit);
          return fail('async_migration_validator_not_supported');
        }
        if (fit !== true) return fail('unsafe_target_footprint');
        footprintOk = true;
      } else if (activeCallContext?.canFitTargetBody === true) {
        footprintOk = true;
      } else {
        return fail('missing_footprint_verification');
      }
    }

    const srcParts = Array.isArray(member.parts) ? member.parts : [];
    const srcBroken = Array.isArray(member.brokenParts) ? member.brokenParts : [];
    const srcEquipped = Array.isArray(member.equippedIds) ? member.equippedIds : [];

    let nextParts = targetSpec && Array.isArray(targetSpec.parts) ? [...new Set(targetSpec.parts)].sort(compareCodePoint) : srcParts.slice();
    if (isCrossSpecies && nextParts.length === 0) return fail('incomplete_part_migration');
    const targetPartSet = new Set(nextParts);

    const brokenPartsMap = {};
    for (let i = 0; i < srcBroken.length; i += 1) {
      const bp = srcBroken[i];
      let dest = null;
      if (typeof ports.partMap === 'function') {
        dest = ports.partMap(bp, { fromSpeciesId: member.speciesId, toSpeciesId: toNode.speciesId, targetParts: nextParts });
      } else if (ports.partMap && isPlainRecord(ports.partMap) && hasOwn(ports.partMap, bp)) {
        dest = ports.partMap[bp];
      } else if (targetPartSet.has(bp)) {
        dest = bp;
      }
      if (!isNonEmptyTrimmed(dest) || !targetPartSet.has(dest)) {
        return fail('incomplete_part_migration');
      }
      brokenPartsMap[bp] = dest;
    }
    if (Object.keys(brokenPartsMap).length > 0) {
      lastPreparedPartMap = brokenPartsMap;
    }

    let equippedIds = srcEquipped.slice();
    let unequippedIds = [];
    if (ports.migrateEquipment) {
      const eqRes = ports.migrateEquipment(
        Object.freeze({
          worldId: req.worldId,
          actorId: req.actorId,
          equippedIds: srcEquipped,
          fromSpeciesId: member.speciesId,
          toSpeciesId: toNode.speciesId,
          targetSpec,
        })
      );
      if (isThenable(eqRes)) {
        swallowThenable(eqRes);
        return fail('async_migration_validator_not_supported');
      }
      if (!eqRes || typeof eqRes !== 'object' || eqRes.ok === false) {
        return fail(eqRes?.reason || 'incomplete_equipment_migration');
      }
      equippedIds = Array.isArray(eqRes.equippedIds) ? eqRes.equippedIds.slice() : [];
      unequippedIds = Array.isArray(eqRes.unequippedIds) ? eqRes.unequippedIds.slice() : [];
    } else if (isCrossSpecies && srcEquipped.length > 0 && !targetPartSet.has('arm_r')) {
      equippedIds = [];
      unequippedIds = srcEquipped.slice();
    }

    let roleId = isNonEmptyTrimmed(member.roleId) ? member.roleId : 'none';
    let tags = Array.isArray(member.tags) ? [...new Set(member.tags)].sort(compareCodePoint) : [];
    let legacyRole = isNonEmptyTrimmed(member.legacyRole)
      ? member.legacyRole
      : (isNonEmptyTrimmed(member.role) ? member.role : 'DPS');

    if (isCrossSpecies && rolePolicy && typeof rolePolicy.resolve === 'function') {
      const hasPool = rolePolicy.pools && hasOwn(rolePolicy.pools, toNode.speciesId);
      if (hasPool) {
        if (!ports.roll) return fail('missing_host_roll');
        let capabilities = null;
        if (ports.capabilitiesFor) {
          capabilities = ports.capabilitiesFor(
            Object.freeze({
              speciesId: toNode.speciesId,
              tier,
              actorId: req.actorId,
              spec: targetSpec,
              member,
            })
          );
        } else if (targetSpec) {
          capabilities = {
            parts: nextParts,
            weaponClasses: Array.isArray(targetSpec.weaponClasses) ? targetSpec.weaponClasses : [],
            actions: Array.isArray(targetSpec.availableActions) ? targetSpec.availableActions : [],
            int: isNonNegSafeInt(targetSpec.int) ? targetSpec.int : 5,
            canSignal: targetSpec.canSignal === true,
            canParley: targetSpec.canParley === true,
            social: targetSpec.family?.social ?? 'solitary',
          };
        }
        const resolved = rolePolicy.resolve({
          worldId: req.worldId,
          speciesId: toNode.speciesId,
          tier,
          actorId: req.actorId,
          capabilities,
          roll: ports.roll,
          ...(isNonEmptyTrimmed(member.roleId)
            ? { previous: { roleId: member.roleId, tags, source: 'selection' } }
            : {}),
        });
        if (!resolved || resolved.ok !== true) {
          return fail(resolved?.reason || 'role_migration_failed');
        }
        roleId = resolved.roleId;
        tags = Array.isArray(resolved.tags) ? resolved.tags.slice() : [];
        legacyRole = resolved.legacyRole;
      }
    }

    let resolvedLookBiome = targetLookBiomeId ?? null;
    if (resolvedLookBiome !== null && targetSpec && Array.isArray(targetSpec.biomes) && targetSpec.biomes.length > 0) {
      if (!targetSpec.biomes.includes(resolvedLookBiome)) {
        return fail('invalid_target_look_biome');
      }
    }

    return {
      ok: true,
      footprintOk,
      parts: nextParts,
      brokenPartsMap,
      equippedIds,
      unequippedIds,
      roleId,
      tags,
      legacyRole,
      ...(resolvedLook ? { look: resolvedLook } : {}),
      ...(resolvedLookBiome !== null ? { lookBiomeId: resolvedLookBiome } : {}),
    };
  }

  function wrappedReadContext(info) {
    if (activeDayBoundaryContext) {
      const gs = readClockGameSec();
      const ctx = {
        worldId,
        issuerId: 'system:day_boundary',
        day: activeDayBoundaryContext.day,
        trigger: 'day_boundary',
        authority: getAuthority(),
        facts: { worldId },
        ...(gs !== null ? { gameSec: gs } : {}),
      };
      activeCallContext = {
        issuerId: ctx.issuerId,
        requiresNaming: false,
        domainId: null,
        issuerDomainId: null,
        inRange: null,
        canFitTargetBody: null,
        permitRevision: undefined,
      };
      return ctx;
    }
    if (!ports.readContext) {
      throw new Error('missing_context_reader');
    }
    const raw = ports.readContext(info);
    if (isThenable(raw)) {
      swallowThenable(raw);
      throw new Error('async_context_reader_not_supported');
    }
    if (!isPlainRecord(raw)) return raw;
    const checked = readShallowPlain(raw, null, 'invalid_trusted_context', 'context', 32);
    if (!checked.ok) return null;
    const out = checked.value;
    out.authority = getAuthority();
    if (!hasOwn(out, 'worldId') || out.worldId === undefined) out.worldId = worldId;
    if (!hasOwn(out, 'day') || out.day === undefined) {
      const d = readClockDay();
      if (d !== null) out.day = d;
    }
    if (!hasOwn(out, 'gameSec') || out.gameSec === undefined) {
      const gs = readClockGameSec();
      if (gs !== null) out.gameSec = gs;
    }
    const edge = compiledRules?.getEdge?.(info.edgeId) ?? null;
    const toNode = edge ? compiledRules?.getNode?.(edge.to) ?? null : null;
    const requiresNaming = Boolean(
      edge && (edge.cost?.namingPermit === true || edge.trigger === 'naming' || toNode?.namingOnly === true)
    );
    if (requiresNaming) {
      if (!hasOwn(out, 'inRange') || out.inRange === undefined) out.inRange = false;
    }
    activeCallContext = {
      issuerId: isNonEmptyTrimmed(out.issuerId) ? out.issuerId : 'system',
      requiresNaming,
      domainId: hasOwn(out, 'domainId') ? out.domainId : null,
      issuerDomainId: hasOwn(out, 'issuerDomainId') ? out.issuerDomainId : null,
      inRange: hasOwn(out, 'inRange') ? out.inRange : null,
      canFitTargetBody: hasOwn(out, 'canFitTargetBody') ? out.canFitTargetBody : null,
      permitRevision: undefined,
    };
    return out;
  }

  const wrappedAuthorizeNaming = ports.authorizeNaming
    ? function wrappedAuthorizeNaming(arg) {
        const res = ports.authorizeNaming(arg);
        if (res && typeof res === 'object' && !isThenable(res) && activeCallContext) {
          const okD = readOwnData(res, 'ok');
          const revD = readOwnData(res, 'revision');
          if (okD.ok && okD.value === true && revD.ok && isNonNegSafeInt(revD.value)) {
            activeCallContext.permitRevision = revD.value;
          }
        }
        return res;
      }
    : null;

  let evolutionTx = null;
  if (compiledRules !== null) {
    try {
      evolutionTx = createEvolutionTransaction({
        rules: compiledRules,
        members: membersBridge,
        inventory: inventoryProxy,
        ledger: evolutionLedger,
        authorizeNaming: wrappedAuthorizeNaming,
        worldId,
        readContext: wrappedReadContext,
        validateMigration: defaultValidateMigration,
        looks: looksSource,
        ...(ports.isLookReachable ? { isLookReachable: ports.isLookReachable } : {}),
        allowedAuthorities: ['solo'],
        ...(ports.onPublish ? { onPublish: ports.onPublish } : {}),
        ...(ports.onPresentation ? { onPresentation: ports.onPresentation } : {}),
        onPublishError(err, ctx) {
          recordError('publish_error', `${ctx?.phase || 'unknown'}: ${toErrorMessage(err)}`);
          if (ports.onPublishError) {
            try { ports.onPublishError(err, ctx); } catch { /* isolate */ }
          }
        },
      });
    } catch (err) {
      cleanupOwnedOnInitFailure();
      return rejectRuntime(err?.code || 'invalid_evolution_transaction', 'evolution');
    }
  }

  function checkCrossSpeciesGate(request) {
    if (!compiledRules || !isPlainRecord(request)) return { ok: true };
    const edgeDesc = readOwnData(request, 'edgeId');
    if (!edgeDesc.ok || !isNonEmptyTrimmed(edgeDesc.value)) return { ok: true };
    const edge = compiledRules.getEdge(edgeDesc.value);
    if (!edge) return { ok: true };
    const fromNode = compiledRules.getNode(edge.from);
    const toNode = compiledRules.getNode(edge.to);
    if (!fromNode || !toNode) return { ok: true };
    const cross =
      fromNode.speciesId !== toNode.speciesId ||
      (fromNode.familyId !== null && toNode.familyId !== null && fromNode.familyId !== toNode.familyId);
    if (cross && expansionIds.has(toNode.speciesId)) {
      if (!expansionPackApproved) return fail('expansion_pack_unapproved');
      if (!flags.expansion) return fail('missing_expansion_dependency');
      if (!flags.roles) return fail('cross_species_not_ready');
    }
    return { ok: true };
  }

  function runEvolutionTx(op, request, extraArgCount, extraArg, dayCtx = null) {
    if (disposed) return fail('disposed');
    if (busy) return fail('reentrant_call');
    if (extraArgCount > 1 && extraArg !== undefined) {
      return fail('unexpected_context_argument');
    }
    const gate = isWritable('evolution');
    if (!gate.ok) return gate;
    if (!evolutionTx) return fail('missing_evolution_rules');
    if (!dayCtx && !ports.readContext) return fail('missing_context_reader');
    const csGate = checkCrossSpeciesGate(request);
    if (!csGate.ok) return csGate;

    const prevDayCtx = activeDayBoundaryContext;
    const prevCallCtx = activeCallContext;
    activeDayBoundaryContext = dayCtx;
    activeCallContext = null;
    lastPreparedPartMap = null;
    lastReadMemberDomain = undefined;
    lastReadMemberFloor = undefined;
    lastReadMemberHadRoleId = false;
    busy = true;
    try {
      const res = op === 'preview' ? evolutionTx.preview(request) : evolutionTx.commit(request);
      if (op === 'commit' && res && res.ok === true && !res.idempotentReplay) {
        tempFormCache.clear();
      }
      return res;
    } catch (err) {
      recordError(`evolution_${op}_threw`, toErrorMessage(err));
      return fail(`evolution_${op}_threw`, { error: toErrorMessage(err) });
    } finally {
      busy = false;
      activeDayBoundaryContext = prevDayCtx;
      activeCallContext = prevCallCtx;
      lastPreparedPartMap = null;
      lastReadMemberDomain = undefined;
      lastReadMemberFloor = undefined;
      lastReadMemberHadRoleId = false;
    }
  }

  function preview(request, ...rest) {
    return runEvolutionTx('preview', request, arguments.length, rest[0], null);
  }

  function commit(request, ...rest) {
    return runEvolutionTx('commit', request, arguments.length, rest[0], null);
  }

  function retryPresentation(target) {
    if (disposed) return fail('disposed');
    if (!evolutionTx) return fail('missing_evolution_rules');
    return evolutionTx.retryPresentation(target);
  }

  function getPresentationState(target) {
    if (disposed || !evolutionTx) return null;
    return evolutionTx.getPresentationState(target);
  }

  function handleDayBoundary(ev) {
    if (!compiledRules || !evolutionTx) {
      return Object.freeze({ ok: true, applied: false, idempotentReplay: false, campId: ev.campId, day: ev.day, committed: EMPTY_ARRAY, rejected: EMPTY_ARRAY, holdActorIds: EMPTY_ARRAY });
    }
    const membersOverride =
      isSyncFunction(ev.readMember) && isSyncFunction(ev.prepareMemberChange)
        ? { readMember: ev.readMember, prepareMemberChange: ev.prepareMemberChange }
        : null;

    const candidatesByActor = new Map();
    if (Array.isArray(ev.candidates)) {
      for (let i = 0; i < ev.candidates.length; i += 1) {
        const row = ev.candidates[i];
        if (!row || !isNonEmptyTrimmed(row.actorId) || !Array.isArray(row.candidates)) continue;
        candidatesByActor.set(row.actorId, row.candidates.slice());
      }
    }
    // Also evaluate normalized living members (so freshly spawned form:null members match form:'base').
    const memberById = new Map();
    if (Array.isArray(ev.members)) {
      for (let i = 0; i < ev.members.length; i += 1) {
        const m = ev.members[i];
        if (!m || !isNonEmptyTrimmed(m.actorId)) continue;
        memberById.set(m.actorId, m);
        if (m.alive !== true || candidatesByActor.has(m.actorId)) continue;
        const evalRes = compiledRules.evaluate({
          member: normalizeMemberForRules(m),
          facts: { worldId },
          trigger: 'day_boundary',
          day: ev.day,
        });
        if (evalRes?.ok && Array.isArray(evalRes.candidates) && evalRes.candidates.length > 0) {
          candidatesByActor.set(m.actorId, evalRes.candidates.slice());
        }
      }
    }

    const sortedActors = [...candidatesByActor.keys()].sort(compareCodePoint);
    const committed = [];
    const rejected = [];
    const holdSet = new Set();

    for (let i = 0; i < sortedActors.length; i += 1) {
      const actorId = sortedActors[i];
      const memberSnap = memberById.get(actorId) ?? membersOverride?.readMember?.({ campId: ev.campId, actorId }) ?? null;
      if (!memberSnap || memberSnap.alive !== true) continue;
      if (memberSnap.lastPermanentChangeDay === ev.day || ledgerState.actorDayCommits.has(JSON.stringify([actorId, ev.day]))) {
        holdSet.add(actorId);
        continue;
      }

      const rawList = candidatesByActor.get(actorId) ?? EMPTY_ARRAY;
      const eligible = [];
      for (let j = 0; j < rawList.length; j += 1) {
        const cand = rawList[j];
        if (!cand || !isNonEmptyTrimmed(cand.edgeId)) continue;
        const edge = compiledRules.getEdge(cand.edgeId);
        if (!edge || edge.trigger !== 'day_boundary') continue;
        const toNode = compiledRules.getNode(edge.to);
        if (edge.cost?.namingPermit === true || toNode?.namingOnly === true) continue;
        eligible.push({ cand, edge });
      }
      eligible.sort((a, b) => (b.edge.priority - a.edge.priority) || compareCodePoint(a.edge.id, b.edge.id));
      if (eligible.length === 0) continue;

      const { cand, edge } = eligible[0];
      const consumeEvidenceIds = extractConsumeEvidenceIds(cand.matchedEvidence);

      if (ports.approveDayBoundary) {
        let approval;
        try {
          approval = ports.approveDayBoundary(
            Object.freeze({
              worldId,
              campId: ev.campId,
              day: ev.day,
              actorId,
              edgeId: edge.id,
              member: memberSnap,
              candidate: cand,
              consumeEvidenceIds,
            })
          );
        } catch (err) {
          recordError('approve_day_boundary_threw', toErrorMessage(err));
          rejected.push(Object.freeze({ actorId, edgeId: edge.id, reason: 'approval_threw' }));
          holdSet.add(actorId);
          continue;
        }
        if (isThenable(approval)) {
          swallowThenable(approval);
          rejected.push(Object.freeze({ actorId, edgeId: edge.id, reason: 'async_approval_not_supported' }));
          holdSet.add(actorId);
          continue;
        }
        if (approval === false || (approval && typeof approval === 'object' && approval.ok === false)) {
          rejected.push(Object.freeze({ actorId, edgeId: edge.id, reason: approval?.reason || 'approval_rejected' }));
          holdSet.add(actorId);
          continue;
        }
        if (approval !== true && !(approval && typeof approval === 'object' && approval.ok === true)) {
          rejected.push(Object.freeze({ actorId, edgeId: edge.id, reason: 'approval_rejected' }));
          holdSet.add(actorId);
          continue;
        }
      }

      const commandId = `day_boundary/${ev.campId}/${ev.day}/${actorId}/${edge.id}`;
      const request = {
        worldId,
        commandId,
        actorId,
        campId: ev.campId,
        edgeId: edge.id,
        expectedRevision: isNonNegSafeInt(memberSnap.revision) ? memberSnap.revision : 0,
      };
      const res = runEvolutionTx('commit', request, 1, undefined, {
        day: ev.day,
        membersOverride,
        consumeEvidenceIds,
      });
      if (res.ok === true) {
        committed.push(
          Object.freeze({
            actorId,
            edgeId: edge.id,
            commandId,
            idempotentReplay: res.idempotentReplay === true,
            committedRevision: res.committedRevision,
            consumedEvidenceIds: res.consumedEvidenceIds ?? consumeEvidenceIds,
          })
        );
        holdSet.add(actorId);
      } else {
        rejected.push(
          Object.freeze({
            actorId,
            edgeId: edge.id,
            reason: res.reason || 'commit_rejected',
          })
        );
        holdSet.add(actorId);
      }
    }

    const result = Object.freeze({
      ok: true,
      applied: committed.some((c) => !c.idempotentReplay),
      idempotentReplay: false,
      campId: ev.campId,
      day: ev.day,
      committed: Object.freeze(committed),
      rejected: Object.freeze(rejected),
      holdActorIds: Object.freeze([...holdSet].sort(compareCodePoint)),
    });
    if (ports.onDayBoundary) {
      try {
        const out = ports.onDayBoundary(result);
        if (isThenable(out)) swallowThenable(out);
      } catch (err) {
        recordError('on_day_boundary_threw', toErrorMessage(err));
      }
    }
    return result;
  }

  // Confirmed world events adapter (WP-21AF GrowthEvents).
  const events = createGrowthEvents({
    worldId,
    isWritable,
    getAuthority,
    isFeatureEnabled: (f) => flags[f] === true,
    readDay: readClockDay,
    readGameSec: readClockGameSec,
    getCamps: resolveMembersPort,
    verifyForageReceipt: ports.verifyForageReceipt ?? null,
    onRecordCompletion(receipt) {
      if (!progress) return fail('missing_profession_progress');
      const res = progress.recordCompletion(receipt);
      if (res && res.ok === true && !res.idempotentReplay && roster) {
        try { roster.invalidate?.('profession_updated'); } catch { /* isolate */ }
      }
      return res;
    },
    onRecordReward(receipt) {
      if (!progress) return fail('missing_profession_progress');
      const res = progress.recordReward(receipt);
      if (res && res.ok === true && !res.idempotentReplay && roster) {
        try { roster.invalidate?.('profession_updated'); } catch { /* isolate */ }
      }
      return res;
    },
    onHandleDayBoundary: handleDayBoundary,
    onError: (entry) => recordError(entry.reason, entry.detail),
    onGap: ports.onGap ?? null,
    checkWatermark,
    recordWatermark,
  });

  // Normalized rules wrapper for CampSimulation day-boundary evaluation.
  const campEvolutionRules = compiledRules
    ? Object.freeze({
        version: compiledRules.version,
        nodes: compiledRules.nodes,
        edges: compiledRules.edges,
        conditions: compiledRules.conditions,
        triggers: compiledRules.triggers,
        getNode: (id) => compiledRules.getNode(id),
        getEdge: (id) => compiledRules.getEdge(id),
        getCondition: (id) => compiledRules.getCondition?.(id) ?? null,
        getTrigger: (id) => compiledRules.getTrigger?.(id) ?? null,
        edgesFrom: (id) => compiledRules.edgesFrom?.(id) ?? EMPTY_ARRAY,
        matchNode: (member) => compiledRules.matchNode?.(normalizeMemberForRules(member)) ?? null,
        evaluate(query) {
          if (!query || typeof query !== 'object') return compiledRules.evaluate(query);
          return compiledRules.evaluate({
            ...query,
            member: normalizeMemberForRules(query.member),
          });
        },
      })
    : null;

  // Sub-profession & roster methods.
  function recordCompletion(receipt, meta) {
    return events.onCompletion(receipt, meta);
  }

  function recordReward(receipt, meta) {
    return events.onReward(receipt, meta);
  }

  function registerLegacyBaseline(input) {
    const gate = isWritable('professions');
    if (!gate.ok) return gate;
    if (!progress) return fail('missing_profession_progress');
    if (!isPlainRecord(input)) return fail('invalid_input');
    const wDesc = readOwnData(input, 'worldId');
    if (!wDesc.ok || (wDesc.found && wDesc.value !== worldId)) return fail('cross_world_identity', { path: 'worldId' });
    return progress.registerLegacyBaseline(input);
  }

  function readProfession(subject) {
    if (disposed) return fail('disposed');
    if (!progress) return fail('missing_profession_progress');
    if (!isPlainRecord(subject)) return fail('invalid_input');
    const wDesc = readOwnData(subject, 'worldId');
    if (!wDesc.ok || (wDesc.found && wDesc.value !== worldId)) return fail('cross_world_identity', { path: 'worldId' });
    return progress.read(subject);
  }

  function list(listOptions) {
    if (disposed) return fail('disposed', { entries: EMPTY_ARRAY });
    if (!flags.professions) return fail('professions_disabled', { enabled: false, entries: EMPTY_ARRAY });
    if (!roster) return fail('missing_roster_port', { entries: EMPTY_ARRAY });
    if (parked) return fail('runtime_parked', { enabled: false, entries: EMPTY_ARRAY });
    return roster.list(listOptions);
  }

  function select(request) {
    const gate = isWritable('professions');
    if (!gate.ok) return gate;
    if (!roster) return fail('missing_roster_port');
    return roster.select(request);
  }

  function sync(syncOptions) {
    const gate = isWritable('professions');
    if (!gate.ok) return Promise.resolve(gate);
    if (!roster) return Promise.resolve(fail('missing_roster_port'));
    try {
      return Promise.resolve(roster.sync(syncOptions)).catch((err) => {
        recordError('roster_sync_failed', toErrorMessage(err));
        return fail('roster_sync_failed', { error: toErrorMessage(err) });
      });
    } catch (err) {
      recordError('roster_sync_failed', toErrorMessage(err));
      return Promise.resolve(fail('roster_sync_failed', { error: toErrorMessage(err) }));
    }
  }

  function getHudHints(hintOptions) {
    if (disposed) return fail('disposed', { hints: EMPTY_ARRAY });
    if (!flags.professions || parked || !roster) {
      return Object.freeze({ ok: false, reason: !flags.professions ? 'professions_disabled' : (parked ? 'runtime_parked' : 'missing_roster_port'), hints: EMPTY_ARRAY });
    }
    return roster.getHudHints(hintOptions);
  }

  function getMaterialHint(materialId, hintOptions) {
    if (disposed) return fail('disposed', { hint: null });
    if (!flags.professions || parked || !roster) {
      return Object.freeze({ ok: false, reason: !flags.professions ? 'professions_disabled' : (parked ? 'runtime_parked' : 'missing_roster_port'), hint: null });
    }
    return roster.getMaterialHint(materialId, hintOptions);
  }

  // Resident profession read-only queries.
  function runResidentQuery(methodName, rawRequest) {
    if (disposed) return fail('disposed');
    if (!flags.professions) return fail('professions_disabled');
    if (!residentProfessions || typeof residentProfessions[methodName] !== 'function') {
      return fail('missing_resident_professions');
    }
    const reqChecked = readShallowPlain(rawRequest, null, 'invalid_request', 'request', 64);
    if (!reqChecked.ok) return reqChecked;
    const wDesc = readOwnData(rawRequest, 'worldId');
    if (!wDesc.ok) return fail(wDesc.reason, { path: 'worldId' });
    if (wDesc.found && wDesc.value !== undefined && wDesc.value !== worldId) {
      return fail('cross_world_identity', { path: 'worldId' });
    }
    const auth = getAuthority();
    const enriched = {
      ...reqChecked.value,
      worldId,
      enabled: true,
      authority: auth,
      inRoom: auth !== 'solo',
    };
    return residentProfessions[methodName](enriched);
  }

  // Temporary form projection (Mode B preferred when WorldSystems provides statusResult;
  // refreshes once via StatusEffects.query or WorldSystems.inspect on valuesStale).
  function projectTemporaryForm(rawInput) {
    if (disposed) return fail('disposed');
    const parsed = readShallowPlain(rawInput, TEMP_FORM_INPUT_KEYS, 'invalid_input', 'input', 32);
    if (!parsed.ok) return parsed;
    const inp = parsed.value;
    if (hasOwn(inp, 'worldId') && inp.worldId !== undefined && inp.worldId !== worldId) {
      return fail('world_mismatch', { path: 'worldId' });
    }
    const forms = hasOwn(inp, 'forms') ? inp.forms : (ports.temporaryForms ?? DEFAULT_TEMPORARY_FORMS);
    const frame = inp.frame;
    const targetKey = inp.subject?.key ?? inp.targetKey ?? inp.member?.targetKey ?? null;
    const prev = hasOwn(inp, 'previous') ? inp.previous : (targetKey ? tempFormCache.get(targetKey) ?? undefined : undefined);

    const baseArgs = {
      forms,
      frame,
      worldId,
      ...(hasOwn(inp, 'member') ? { member: inp.member } : {}),
      ...(hasOwn(inp, 'windows') ? { windows: inp.windows } : {}),
      ...(prev !== undefined ? { previous: prev } : {}),
      ...(hasOwn(inp, 'targetKey') ? { targetKey: inp.targetKey } : {}),
    };

    const ws = hasOwn(inp, 'worldSystems') ? inp.worldSystems : resolveMaybeLazy(worldSystemsRef);
    let result;

    if (hasOwn(inp, 'statusResult') && inp.statusResult !== undefined) {
      const sr = inp.statusResult;
      const normalizedSr =
        isPlainRecord(sr) && hasOwn(sr, 'active')
          ? {
              ok: hasOwn(sr, 'ok') ? sr.ok : true,
              active: sr.active,
              ...(hasOwn(sr, 'values') && sr.values !== undefined ? { values: sr.values } : {}),
              ...(hasOwn(sr, 'tags') && sr.tags !== undefined ? { tags: sr.tags } : {}),
              ...(hasOwn(sr, 'reason') && sr.reason !== undefined ? { reason: sr.reason } : {}),
            }
          : sr;
      result = projectTemporaryFormCore({
        ...baseArgs,
        statusResult: normalizedSr,
        ...(hasOwn(inp, 'subject') && !hasOwn(inp, 'targetKey') ? { subject: inp.subject } : {}),
      });
      if (result.ok === true && result.valuesStale === true && inp.refresh !== false) {
        const statuses = inp.statuses ?? ports.statuses ?? null;
        if (statuses && Array.isArray(inp.rows) && inp.subject !== undefined) {
          result = projectTemporaryFormCore({
            ...baseArgs,
            statuses,
            rows: inp.rows,
            subject: inp.subject,
          });
        } else if (ws && typeof ws.inspect === 'function' && isNonEmptyTrimmed(targetKey, MAX_SOURCE_ID_LENGTH)) {
          try {
            const fresh = ws.inspect(targetKey, frame);
            if (isThenable(fresh)) {
              swallowThenable(fresh);
            } else if (fresh && fresh.ok !== false && Array.isArray(fresh.active)) {
              result = projectTemporaryFormCore({
                ...baseArgs,
                statusResult: {
                  ok: true,
                  active: fresh.active,
                  values: fresh.values,
                  tags: fresh.tags,
                },
              });
            }
          } catch (err) {
            recordError('world_systems_inspect_threw', toErrorMessage(err));
          }
        }
      }
    } else if (hasOwn(inp, 'rows') && inp.rows !== undefined) {
      const statuses = inp.statuses ?? ports.statuses ?? null;
      result = projectTemporaryFormCore({
        ...baseArgs,
        ...(statuses !== null ? { statuses } : {}),
        rows: inp.rows,
        ...(hasOwn(inp, 'subject') ? { subject: inp.subject } : {}),
      });
    } else if (ws && typeof ws.inspect === 'function' && isNonEmptyTrimmed(targetKey, MAX_SOURCE_ID_LENGTH)) {
      let inspected;
      try {
        inspected = ws.inspect(targetKey, frame);
      } catch (err) {
        recordError('world_systems_inspect_threw', toErrorMessage(err));
        return fail('world_systems_inspect_threw');
      }
      if (isThenable(inspected)) {
        swallowThenable(inspected);
        return fail('async_port_not_supported');
      }
      if (!inspected || inspected.ok === false) {
        return fail(inspected?.reason || 'status_query_rejected');
      }
      result = projectTemporaryFormCore({
        ...baseArgs,
        statusResult: {
          ok: true,
          active: inspected.active,
          values: inspected.values,
          tags: inspected.tags,
        },
      });
    } else {
      result = projectTemporaryFormCore({
        ...baseArgs,
        ...(hasOwn(inp, 'subject') ? { subject: inp.subject } : {}),
      });
    }

    if (result && result.ok === true && isNonEmptyTrimmed(targetKey, MAX_SOURCE_ID_LENGTH) && !hasOwn(inp, 'previous')) {
      if (tempFormCache.size >= MAX_TEMP_FORM_CACHE && !tempFormCache.has(targetKey)) {
        const oldest = tempFormCache.keys().next().value;
        if (oldest !== undefined) tempFormCache.delete(oldest);
      }
      tempFormCache.set(
        targetKey,
        Object.freeze({
          ok: true,
          active: result.active,
          formId: result.formId,
          effectId: result.status?.effectId ?? null,
          sourceKey: result.status?.sourceKey ?? null,
        })
      );
    }
    return result;
  }

  // Record explicit tombstone for deceased tracked members or unique T4 slots.
  function recordMemberDeath(rawInfo) {
    const gate = isWritable();
    if (!gate.ok) return gate;
    const parsed = readShallowPlain(rawInfo, MEMBER_DEATH_KEYS, 'invalid_input', 'info', 16);
    if (!parsed.ok) return parsed;
    const info = parsed.value;
    if (hasOwn(info, 'worldId') && info.worldId !== worldId) return fail('cross_world_identity', { path: 'worldId' });
    if (!isValidTypedId(info.actorId, 'actor')) return fail('invalid_actor_id', { path: 'actorId' });
    if (info.day !== undefined && !isNonNegSafeInt(info.day)) return fail('invalid_day', { path: 'day' });
    if (info.tier !== undefined && (!isSafeInt(info.tier) || info.tier < 0 || info.tier > 4)) {
      return fail('invalid_tier', { path: 'tier' });
    }
    if (info.speciesId !== undefined && !isNonEmptyTrimmed(info.speciesId)) {
      return fail('invalid_species_id', { path: 'speciesId' });
    }
    if (info.campId !== undefined && info.campId !== null && !isNonEmptyTrimmed(info.campId)) {
      return fail('invalid_camp_id', { path: 'campId' });
    }
    if (info.siteId !== undefined && info.siteId !== null && !isNonEmptyTrimmed(info.siteId)) {
      return fail('invalid_site_id', { path: 'siteId' });
    }
    if (typeof info.campId === 'string' && typeof info.siteId === 'string') {
      return fail('invalid_input', { path: 'siteId' });
    }

    let uniqueSlot = isNonEmptyTrimmed(info.uniqueSlot) ? info.uniqueSlot : null;
    if (uniqueSlot === null) {
      for (const [slotKey, held] of ledgerState.uniqueSlots.entries()) {
        if (held.actorId === info.actorId) {
          uniqueSlot = slotKey;
          break;
        }
      }
    }
    if (uniqueSlot === null && info.tier === 4 && isNonEmptyTrimmed(info.speciesId)) {
      uniqueSlot = `lord:${info.speciesId}`;
    }

    const existing = ledgerState.membersByActor.get(info.actorId) ?? null;
    if (!existing && uniqueSlot === null) {
      return Object.freeze({ ok: true, recorded: false });
    }
    if (!existing && ledgerState.membersByActor.size + 1 > limits.maxMembers) {
      return fail('capacity_exceeded', { path: 'members', limit: limits.maxMembers });
    }
    const day = info.day ?? readClockDay() ?? undefined;
    const tombstone = sortObjectKeys({
      dead: true,
      ...(day !== undefined ? { day } : {}),
      ...(isNonEmptyTrimmed(info.reason, 128) ? { reason: info.reason } : {}),
      ...(isNonEmptyTrimmed(info.speciesId) ? { speciesId: info.speciesId } : (existing?.speciesId ? { speciesId: existing.speciesId } : {})),
      ...(info.tier !== undefined ? { tier: info.tier } : (existing?.tier !== undefined ? { tier: existing.tier } : {})),
      ...(uniqueSlot !== null ? { uniqueSlot } : {}),
    });
    const nextRow = existing ? cloneJson(existing) : { actorId: info.actorId, revision: 0, worldId };
    nextRow.alive = false;
    nextRow.tombstone = tombstone;
    if (typeof info.campId === 'string') {
      nextRow.campId = info.campId;
      delete nextRow.siteId;
      if (!nextRow.ownerKind) nextRow.ownerKind = 'camp';
    } else if (typeof info.siteId === 'string') {
      nextRow.siteId = info.siteId;
      delete nextRow.campId;
      if (!nextRow.ownerKind) nextRow.ownerKind = 'site';
    } else if (info.ownerKind && VALID_OWNER_KINDS.has(info.ownerKind)) {
      nextRow.ownerKind = info.ownerKind;
    } else if (!nextRow.campId && !nextRow.siteId && !nextRow.ownerKind) {
      nextRow.ownerKind = 'camp';
    }
    if (isNonEmptyTrimmed(info.speciesId) && !nextRow.speciesId) nextRow.speciesId = info.speciesId;
    if (info.tier !== undefined && nextRow.tier === undefined) nextRow.tier = info.tier;
    if (uniqueSlot !== null) {
      ledgerState.uniqueSlots.set(uniqueSlot, {
        actorId: info.actorId,
        speciesId: tombstone.speciesId ?? null,
        tier: tombstone.tier ?? 4,
        commandId: 'tombstone',
      });
    }
    ledgerState.membersByActor.set(info.actorId, sortObjectKeys(nextRow));
    ledgerState.revision += 1;
    return Object.freeze({ ok: true, recorded: true });
  }

  function syncMemberSelection(rawInfo) {
    const gate = isWritable('roles');
    if (!gate.ok) return gate;
    const parsed = readShallowPlain(rawInfo, MEMBER_SELECTION_KEYS, 'invalid_input', 'info', 16);
    if (!parsed.ok) return parsed;
    const info = parsed.value;
    if (hasOwn(info, 'worldId') && info.worldId !== worldId) return fail('cross_world_identity', { path: 'worldId' });
    if (!isValidTypedId(info.actorId, 'actor')) return fail('invalid_actor_id', { path: 'actorId' });
    if (typeof info.campId === 'string' && typeof info.siteId === 'string') return fail('invalid_input', { path: 'siteId' });
    if (info.campId !== undefined && info.campId !== null && !isNonEmptyTrimmed(info.campId)) return fail('invalid_camp_id');
    if (info.siteId !== undefined && info.siteId !== null && !isNonEmptyTrimmed(info.siteId)) return fail('invalid_site_id');
    if (info.ownerKind !== undefined && !VALID_OWNER_KINDS.has(info.ownerKind)) return fail('invalid_owner_kind');
    if (!isNonNegSafeInt(info.revision ?? 0)) return fail('invalid_revision');
    const existing = ledgerState.membersByActor.get(info.actorId) ?? null;
    if (!existing && ledgerState.membersByActor.size + 1 > limits.maxMembers) {
      return fail('capacity_exceeded', { path: 'members', limit: limits.maxMembers });
    }
    const row = existing ? cloneJson(existing) : { actorId: info.actorId, worldId };
    row.revision = info.revision ?? row.revision ?? 0;
    if (typeof info.campId === 'string') {
      row.campId = info.campId;
      delete row.siteId;
      row.ownerKind = info.ownerKind ?? 'camp';
    } else if (typeof info.siteId === 'string') {
      row.siteId = info.siteId;
      delete row.campId;
      row.ownerKind = info.ownerKind ?? 'site';
    } else if (info.ownerKind) {
      row.ownerKind = info.ownerKind;
    } else if (!row.campId && !row.siteId && !row.ownerKind) {
      return fail('missing_container', { path: 'campId' });
    }
    if (hasOwn(info, 'roleId')) {
      if (info.roleId !== null && !isNonEmptyTrimmed(info.roleId)) return fail('invalid_role_id');
      if (info.roleId === null) delete row.roleId;
      else row.roleId = info.roleId;
    }
    if (hasOwn(info, 'tags')) {
      if (!isDensePlainArray(info.tags, 32) || !info.tags.every((t) => isNonEmptyTrimmed(t))) {
        return fail('invalid_tags');
      }
      row.tags = [...new Set(info.tags)].sort(compareCodePoint);
    }
    if (isNonEmptyTrimmed(info.speciesId)) row.speciesId = info.speciesId;
    if (info.tier !== undefined) {
      if (!isSafeInt(info.tier) || info.tier < 0 || info.tier > 4) return fail('invalid_tier');
      row.tier = info.tier;
    }
    if (typeof info.alive === 'boolean') row.alive = info.alive;
    if (isNonEmptyTrimmed(info.identityKey, MAX_SOURCE_ID_LENGTH)) row.identityKey = info.identityKey;
    if (isNonEmptyTrimmed(info.lineageRootId, MAX_SOURCE_ID_LENGTH)) row.lineageRootId = info.lineageRootId;
    if (info.requiresExpansion === true) row.requiresExpansion = true;
    ledgerState.membersByActor.set(info.actorId, sortObjectKeys(row));
    ledgerState.revision += 1;
    return Object.freeze({ ok: true });
  }

  // Lifecycle & fault isolation helpers for WP-21AG.
  function rebind(next) {
    if (disposed) return fail('disposed');
    const parsed = next === undefined ? { ok: true, value: {} } : readShallowPlain(next, REBIND_KEYS, 'invalid_options', 'rebind', 8);
    if (!parsed.ok) return parsed;
    const upd = parsed.value;
    for (const [key, val] of [
      ['members', upd.members],
      ['inventory', upd.inventory],
      ['clock', upd.clock],
      ['worldSystems', upd.worldSystems],
    ]) {
      if (hasOwn(upd, key)) {
        const r = checkLazyRef(val, `rebind.${key}`);
        if (!r.ok) return r;
      }
    }
    if (hasOwn(upd, 'members')) membersRef = upd.members ?? null;
    if (hasOwn(upd, 'inventory')) inventoryRef = upd.inventory ?? null;
    if (hasOwn(upd, 'clock')) clockRef = upd.clock ?? null;
    if (hasOwn(upd, 'worldSystems')) worldSystemsRef = upd.worldSystems ?? null;
    runtimeEpoch += 1;
    tempFormCache.clear();
    if (roster) {
      try { roster.invalidate?.(isNonEmptyTrimmed(upd.reason, 64) ? upd.reason : 'rebind'); } catch { /* isolate */ }
    }
    return Object.freeze({ ok: true, epoch: runtimeEpoch });
  }

  function park() {
    if (disposed) return fail('disposed');
    if (parked) return Object.freeze({ ok: true, parked: true });
    parked = true;
    runtimeEpoch += 1;
    tempFormCache.clear();
    if (roster) {
      try { roster.leave?.('parked'); } catch { /* isolate */ }
    }
    return Object.freeze({ ok: true, parked: true });
  }

  function resume() {
    if (disposed) return fail('disposed');
    if (getAuthority() !== 'solo') return fail(getAuthority() === 'guest' ? 'guest_authority' : 'room_authority_read_only');
    if (!isActiveWorld()) return fail('cross_world_identity');
    parked = false;
    runtimeEpoch += 1;
    tempFormCache.clear();
    if (roster) {
      try { roster.invalidate?.('resumed'); } catch { /* isolate */ }
    }
    return Object.freeze({ ok: true, parked: false });
  }

  function leave(reason = 'left_world') {
    if (disposed) return fail('disposed');
    runtimeEpoch += 1;
    tempFormCache.clear();
    if (roster) {
      try { roster.leave?.(isNonEmptyTrimmed(reason, 64) ? reason : 'left_world'); } catch { /* isolate */ }
    }
    return Object.freeze({ ok: true, epoch: runtimeEpoch });
  }

  function onRoomChange() {
    if (disposed) return fail('disposed');
    runtimeEpoch += 1;
    tempFormCache.clear();
    const auth = getAuthority();
    if (roster) {
      try {
        if (auth !== 'solo') roster.leave?.('room_change');
        else roster.invalidate?.('room_change');
      } catch {
        // Isolate roster callback errors.
      }
    }
    return Object.freeze({ ok: true, authority: auth, epoch: runtimeEpoch });
  }

  // Persistence contract for WP-21W GrowthSlice.
  function readRosterPendingSyncRows() {
    if (!roster || roster.disposed) return [];
    let cap;
    try {
      cap = roster.capture();
    } catch {
      return [];
    }
    const rawPending = Array.isArray(cap?.pending) ? cap.pending : [];
    const out = [];
    for (let i = 0; i < rawPending.length; i += 1) {
      const row = rawPending[i];
      if (!row || typeof row !== 'object') continue;
      out.push({
        worldId: row.worldId,
        actorId: row.actorId,
        passportId: row.passportId,
        targetRevision: row.targetRevision,
        entries: Array.isArray(row.entries)
          ? row.entries.map((e) => ({
              professionId: e.professionId,
              rank: e.rank,
              experience: e.experience,
              ...(Array.isArray(e.masteryFlags) && e.masteryFlags.length > 0
                ? { masteryFlags: [...new Set(e.masteryFlags)].sort(compareCodePoint) }
                : {}),
            }))
          : [],
      });
    }
    out.sort((a, b) => compareTuples([a.actorId, a.passportId], [b.actorId, b.passportId]));
    return out;
  }

  function hasDelta() {
    if (disposed) return false;
    if (hasPolicyMarker(currentPolicy)) return true;
    if (ledgerState.membersByActor.size > 0) return true;
    if (ledgerState.receiptsById.size > 0) return true;
    if (ledgerState.titles.size > 0) return true;
    if (ledgerState.watermarks.size > 0) return true;
    if (progress && !progress.disposed && progress.hasDelta() === true) return true;
    if (readRosterPendingSyncRows().length > 0) return true;
    return false;
  }

  function capture() {
    if (disposed) return fail('disposed');
    if (busy || activeSavepoints.length > 0) return fail('growth_state_busy');
    if (!hasDelta()) return null;

    const members = Array.from(ledgerState.membersByActor.values())
      .map((m) => sortObjectKeys(cloneJson(m)))
      .sort((a, b) => compareTuples(memberSortTuple(a), memberSortTuple(b)));

    const profSnap =
      progress && !progress.disposed
        ? progress.serialize()
        : { professions: { subjects: [], legacyBaselines: [] }, receipts: { entries: [], compactedFloors: [] } };
    const pendingSync = readRosterPendingSyncRows();
    const professions = {
      subjects: cloneJson(profSnap.professions?.subjects ?? []),
      legacyBaselines: cloneJson(profSnap.professions?.legacyBaselines ?? []),
      ...(pendingSync.length > 0 ? { pendingSync } : {}),
    };

    const evolution = Array.from(ledgerState.receiptsById.values())
      .map((entry) => sortObjectKeys(cloneJson(entry.persistedRow)))
      .sort((a, b) => compareCodePoint(a.receiptId, b.receiptId));

    const titles = Array.from(ledgerState.titles.values())
      .map((t) => sortObjectKeys(cloneJson(t)))
      .sort((a, b) => compareCodePoint(a.titleId, b.titleId));

    const watermarks = Array.from(ledgerState.watermarks.values())
      .map((w) =>
        sortObjectKeys({
          ...(w.exceptions.length > 0 ? { exceptions: w.exceptions.slice().sort((a, b) => a - b) } : {}),
          floor: w.floor,
          key: w.key,
          scope: w.scope,
          worldId,
        })
      )
      .sort((a, b) => compareTuples([a.scope, a.key], [b.scope, b.key]));

    const receipts = {
      entries: cloneJson(profSnap.receipts?.entries ?? []),
      compactedFloors: cloneJson(profSnap.receipts?.compactedFloors ?? []),
      ...(evolution.length > 0 ? { evolution } : {}),
      ...(titles.length > 0 ? { titles } : {}),
      ...(watermarks.length > 0 ? { watermarks } : {}),
    };

    return deepFreezeJson({
      version: SLICE_VERSION,
      worldId,
      generatorVersion,
      rulesDigest,
      policy: currentPolicy ? sortObjectKeys(cloneJson(currentPolicy)) : null,
      members,
      professions,
      receipts,
    });
  }

  function prepareCatalog(snapshot, ctx) {
    if (disposed) return fail('disposed');
    if (snapshot === null || snapshot === undefined) return Object.freeze({ ok: true });
    let extRollback = null;
    if (ports.prepareCatalog) {
      let res;
      try {
        res = ports.prepareCatalog(snapshot, ctx);
      } catch (err) {
        recordError('prepare_catalog_threw', toErrorMessage(err));
        return fail('catalog_prepare_failed', { error: toErrorMessage(err) });
      }
      if (isThenable(res)) {
        swallowThenable(res);
        return fail('async_growth_adapter');
      }
      if (!res || res.ok === false) {
        return fail(res?.reason || 'catalog_prepare_failed', res?.path ? { path: res.path } : undefined);
      }
      if (typeof res.rollback === 'function') {
        if (!isSyncFunction(res.rollback)) return fail('async_growth_adapter');
        extRollback = res.rollback;
      }
    }
    const members = Array.isArray(snapshot.members) ? snapshot.members : [];
    const needsExpansion =
      policyRequiresExpansion(snapshot.policy) ||
      members.some(
        (m) =>
          m &&
          (m.requiresExpansion === true ||
            m.permanentForm?.fromExpansion === true ||
            m.residence?.fromExpansion === true)
      );
    if (needsExpansion) {
      if (!expansionPackApproved) {
        if (extRollback) try { extRollback(); } catch { /* noop */ }
        return fail('expansion_pack_unapproved', { path: 'policy' });
      }
      if (!flags.expansion) {
        if (extRollback) try { extRollback(); } catch { /* noop */ }
        return fail('missing_expansion_dependency', { path: 'policy' });
      }
    }
    return Object.freeze({ ok: true, ...(extRollback ? { rollback: extRollback } : {}) });
  }

  function buildStagedLedgerFromSnapshot(snap) {
    const next = makeEmptyLedgerState();
    const evoRows = snap.receipts?.evolution ?? EMPTY_ARRAY;
    const titleRows = snap.receipts?.titles ?? EMPTY_ARRAY;
    const wmRows = snap.receipts?.watermarks ?? EMPTY_ARRAY;
    const memberRows = snap.members ?? EMPTY_ARRAY;

    // Phase 2: validate residence proofs against species catalog.
    for (let i = 0; i < memberRows.length; i += 1) {
      const m = memberRows[i];
      if (m.residence && typeof m.residence === 'object') {
        const targetSp = m.residence.targetSpeciesId ?? m.speciesId;
        if (targetSp && speciesIndex.has(targetSp)) {
          const spec = speciesIndex.get(targetSp);
          const lb = m.residence.lookBiomeKey;
          if (lb && Array.isArray(spec.biomes) && spec.biomes.length > 0 && !spec.biomes.includes(lb)) {
            return fail('invalid_residence_biome', { path: `members[${i}].residence.lookBiomeKey` });
          }
        }
        if (m.residence.fromExpansion === true && (!flags.expansion || !expansionPackApproved)) {
          return fail('missing_expansion_dependency', { path: `members[${i}].residence` });
        }
      }
    }

    // Phase 3: stage members & tombstones.
    for (let i = 0; i < memberRows.length; i += 1) {
      const m = memberRows[i];
      next.membersByActor.set(m.actorId, sortObjectKeys(cloneJson(m)));
      if (Array.isArray(m.usedEvidence) && m.usedEvidence.length > 0) {
        next.usedEvidenceByActor.set(m.actorId, new Set(m.usedEvidence));
      }
      if (m.tombstone?.dead === true && isNonEmptyTrimmed(m.tombstone.uniqueSlot)) {
        next.uniqueSlots.set(m.tombstone.uniqueSlot, {
          actorId: m.actorId,
          speciesId: m.tombstone.speciesId ?? m.speciesId ?? null,
          tier: m.tombstone.tier ?? 4,
          commandId: 'tombstone',
        });
      }
    }

    // Phase 5: stage receipts, unique slots, permit usage, titles, and watermarks.
    for (let i = 0; i < evoRows.length; i += 1) {
      const row = evoRows[i];
      const expectedRev = isPosSafeInt(row.revision) ? row.revision - 1 : 0;
      const canReconstruct = isNonEmptyTrimmed(row.campId) && isNonNegSafeInt(row.revision ?? 0);
      const reconstructed = canReconstruct
        ? buildExpectedPayloadHash({
            worldId: row.worldId,
            issuerId: row.issuerId,
            commandId: row.commandId,
            actorId: row.actorId,
            campId: row.campId,
            edgeId: row.edgeId,
            expectedRevision: expectedRev,
            titleId: row.titleId ?? null,
          })
        : null;
      let payloadHash;
      let payloadDigest;
      if (typeof row.payloadDigest === 'string') {
        if (reconstructed !== null && computeDeterministicHash128(reconstructed) !== row.payloadDigest) {
          return fail('payload_digest_mismatch', { path: `receipts.evolution[${i}].payloadDigest` });
        }
        payloadHash = reconstructed ?? row.payloadDigest;
        payloadDigest = row.payloadDigest;
      } else {
        payloadHash = reconstructed ?? `v1:${canonicalJson({ receiptId: row.receiptId })}`;
        payloadDigest = computeDeterministicHash128(payloadHash);
      }

      const restoredReceipt = Object.freeze({
        version: 1,
        receiptId: row.receiptId,
        worldId: row.worldId,
        issuerId: row.issuerId,
        commandId: row.commandId,
        actorId: row.actorId,
        campId: row.campId ?? null,
        edgeId: row.edgeId,
        day: row.day ?? 0,
        previousRevision: expectedRev,
        committedRevision: row.revision ?? 1,
        previousSpeciesId: row.fromSpeciesId ?? null,
        targetSpeciesId: row.toSpeciesId ?? null,
        targetForm: row.toForm ?? null,
        titleId: row.titleId ?? null,
        claimedSlotKey: row.uniqueSlot ?? null,
        consumedItems: EMPTY_ARRAY,
        consumedEvidenceIds: EMPTY_ARRAY,
        naming: row.permitId
          ? Object.freeze({
              issuerId: row.issuerId,
              actorId: row.actorId,
              titleId: row.titleId ?? null,
              permitId: row.permitId,
              edgeId: row.edgeId,
              day: row.day ?? 0,
              commandId: row.commandId,
            })
          : null,
        residency: null,
      });

      const stored = Object.freeze({
        receiptId: row.receiptId,
        payloadHash,
        payloadDigest,
        receipt: restoredReceipt,
        persistedRow: Object.freeze(sortObjectKeys(cloneJson(row))),
      });
      next.receiptsById.set(row.receiptId, stored);
      next.receiptsByCmd.set(JSON.stringify([row.worldId, row.issuerId, row.commandId]), stored);
      if (isNonNegSafeInt(row.day)) {
        next.actorDayCommits.add(JSON.stringify([row.actorId, row.day]));
      }
      if (isNonEmptyTrimmed(row.uniqueSlot)) {
        next.uniqueSlots.set(row.uniqueSlot, {
          actorId: row.actorId,
          speciesId: row.toSpeciesId ?? null,
          tier: 4,
          commandId: row.commandId,
        });
      }
      if (isNonEmptyTrimmed(row.permitId)) {
        let usage = next.permitUsage.get(row.permitId);
        if (!usage) {
          usage = { used: 0, consumedRevisions: new Set() };
          next.permitUsage.set(row.permitId, usage);
        }
        usage.used += 1;
        if (isNonNegSafeInt(row.permitRevision)) {
          usage.consumedRevisions.add(row.permitRevision);
        }
      }
    }

    for (let i = 0; i < titleRows.length; i += 1) {
      const t = titleRows[i];
      next.titles.set(t.titleId, Object.freeze(sortObjectKeys(cloneJson(t))));
    }

    for (let i = 0; i < wmRows.length; i += 1) {
      const w = wmRows[i];
      next.watermarks.set(watermarkKey(w.scope, w.key), {
        scope: w.scope,
        key: w.key,
        floor: w.floor,
        exceptions: Array.isArray(w.exceptions) ? w.exceptions.slice() : [],
      });
    }

    next.revision = ledgerState.revision + 1;
    return { ok: true, state: next };
  }

  function prepareRestore(snapshot, ctx) {
    if (disposed) return fail('disposed');
    if (busy || activeSavepoints.length > 0) return fail('growth_state_busy');
    if (isThenable(snapshot)) return fail('invalid_growth_state');

    let nextLedger;
    let nextPolicy = null;
    let nextLegacyWithoutPolicy = true;
    let nextProfSnap;
    let nextRosterSnap;

    if (snapshot === null || snapshot === undefined) {
      nextLedger = makeEmptyLedgerState();
      nextLedger.revision = ledgerState.revision + 1;
      nextPolicy = null;
      nextLegacyWithoutPolicy = true;
      nextProfSnap = {
        version: 1,
        worldId,
        professions: { subjects: [], legacyBaselines: [] },
        receipts: { entries: [], compactedFloors: [] },
      };
      nextRosterSnap = { version: 1, worldId, pending: [] };
    } else {
      const validated = validateGrowthSnapshot(snapshot, {
        ...knownOpts,
        worldId,
        generatorVersion,
        expectedRulesDigest: rulesDigest,
        requireSorted: true,
        maxMembers: limits.maxMembers,
        maxReceipts: limits.maxReceipts,
        maxTitles: limits.maxTitles,
        maxFloors: limits.maxFloors,
        maxPendingSync: limits.maxPendingSync,
        expansionPackApproved,
        ...(ctx && isPlainRecord(ctx) && ctx.unifiedWorld ? { unifiedWorld: ctx.unifiedWorld } : {}),
      });
      if (!validated.ok) return validated;
      const snap = validated.value;
      if (validated.requiresExpansion) {
        if (!expansionPackApproved) return fail('expansion_pack_unapproved', { path: 'policy' });
        if (!flags.expansion) return fail('missing_expansion_dependency', { path: 'policy' });
      }

      const ledgerRes = buildStagedLedgerFromSnapshot(snap);
      if (!ledgerRes.ok) return ledgerRes;
      nextLedger = ledgerRes.state;
      nextPolicy = snap.policy ? Object.freeze(sortObjectKeys(cloneJson(snap.policy))) : null;
      nextLegacyWithoutPolicy = !hasPolicyMarker(nextPolicy);

      nextProfSnap = {
        version: 1,
        worldId,
        professions: {
          subjects: cloneJson(snap.professions.subjects ?? []),
          legacyBaselines: cloneJson(snap.professions.legacyBaselines ?? []),
        },
        receipts: {
          entries: cloneJson(snap.receipts.entries ?? []),
          compactedFloors: cloneJson(snap.receipts.compactedFloors ?? []),
        },
      };
      const pendingRows = (snap.professions.pendingSync ?? [])
        .map((row) => ({
          worldId: row.worldId,
          actorId: row.actorId,
          passportId: row.passportId,
          targetRevision: row.targetRevision,
          attempts: 0,
          lastError: null,
          entries: cloneJson(row.entries ?? []),
        }))
        .sort((a, b) => compareTuples([a.worldId, a.actorId, a.passportId], [b.worldId, b.actorId, b.passportId]));
      nextRosterSnap = { version: 1, worldId, pending: pendingRows };
    }

    const hasProfPayload =
      nextProfSnap.professions.subjects.length > 0 ||
      nextProfSnap.professions.legacyBaselines.length > 0 ||
      nextProfSnap.receipts.entries.length > 0 ||
      nextProfSnap.receipts.compactedFloors.length > 0;
    let progressStage = null;
    if (progress !== null || hasProfPayload) {
      const targetProgress = ensureProgressForRestore();
      progressStage = targetProgress.prepareRestore(nextProfSnap, { worldId, requireSorted: true });
      if (!progressStage || progressStage.ok !== true) {
        return fail(progressStage?.reason || 'invalid_professions', progressStage?.path ? { path: progressStage.path } : undefined);
      }
    }

    let rosterStage = null;
    if (roster !== null && !roster.disposed) {
      rosterStage = roster.prepareRestore(nextRosterSnap, { worldId, requireSorted: true });
      if (!rosterStage || rosterStage.ok !== true) {
        if (progressStage) try { progressStage.rollback(); } catch { /* noop */ }
        return fail(rosterStage?.reason || 'invalid_pending_sync', rosterStage?.path ? { path: rosterStage.path } : undefined);
      }
    }

    let applied = false;
    let rolledBack = false;
    let committed = false;
    let priorLedger = null;
    let priorPolicy = null;
    let priorLegacy = false;
    let priorEvents = null;
    let priorTempCache = null;

    function apply() {
      if (disposed) return fail('disposed');
      if (applied || rolledBack) return fail('invalid_prepare_state');
      if (busy || activeSavepoints.length > 0) return fail('growth_state_busy');

      if (progressStage) {
        const pr = progressStage.apply();
        if (!pr || pr.ok !== true) {
          if (rosterStage) try { rosterStage.rollback(); } catch { /* noop */ }
          return fail(pr?.reason || 'apply_failed');
        }
      }
      if (rosterStage) {
        const rr = rosterStage.apply();
        if (!rr || rr.ok !== true) {
          if (progressStage) try { progressStage.rollback(); } catch { /* noop */ }
          return fail(rr?.reason || 'apply_failed');
        }
      }

      priorLedger = cloneLedgerState(ledgerState);
      priorPolicy = currentPolicy;
      priorLegacy = legacyRestoreWithoutPolicy;
      priorEvents = events.snapshotTransient();
      priorTempCache = new Map(tempFormCache);

      ledgerState = cloneLedgerState(nextLedger);
      currentPolicy = nextPolicy;
      legacyRestoreWithoutPolicy = nextLegacyWithoutPolicy;
      events.resetTransient();
      tempFormCache.clear();
      runtimeEpoch += 1;
      applied = true;
      return Object.freeze({ ok: true });
    }

    function rollback() {
      if (rolledBack || committed) return Object.freeze({ ok: true });
      rolledBack = true;
      if (applied && !disposed) {
        ledgerState = priorLedger;
        currentPolicy = priorPolicy;
        legacyRestoreWithoutPolicy = priorLegacy;
        events.restoreTransient(priorEvents);
        tempFormCache.clear();
        if (priorTempCache) {
          for (const [k, v] of priorTempCache.entries()) tempFormCache.set(k, v);
        }
        runtimeEpoch += 1;
      }
      if (rosterStage) {
        try { rosterStage.rollback(); } catch { /* noop */ }
      }
      if (progressStage) {
        try { progressStage.rollback(); } catch { /* noop */ }
      }
      priorLedger = null;
      priorPolicy = null;
      priorEvents = null;
      priorTempCache = null;
      applied = false;
      return Object.freeze({ ok: true });
    }

    function commitRestore() {
      if (!applied || rolledBack || committed) return;
      committed = true;
      priorLedger = null;
      priorPolicy = null;
      priorEvents = null;
      priorTempCache = null;
    }

    return Object.freeze({ ok: true, apply, rollback, commit: commitRestore });
  }

  function dispose() {
    if (disposed) return;
    disposed = true;
    parked = false;
    runtimeEpoch += 1;
    try { evolutionTx?.dispose?.(); } catch { /* isolate */ }
    try { events.dispose(); } catch { /* isolate */ }
    if (rosterUnsubscribe) {
      try { rosterUnsubscribe(); } catch { /* isolate */ }
      rosterUnsubscribe = null;
    }
    if (ownedRoster && roster) {
      try { roster.dispose(); } catch { /* isolate */ }
    }
    if (ownedProgress && progress) {
      try { progress.dispose(); } catch { /* isolate */ }
    }
    tempFormCache.clear();
    activeSavepoints.length = 0;
    activeCallContext = null;
    activeDayBoundaryContext = null;
    lastPreparedPartMap = null;
    ledgerState = makeEmptyLedgerState();
    currentPolicy = null;
  }

  // Apply initialGrowthState if SessionServices hasn't queued it yet and session carried it directly.
  if (initialGrowthState !== null) {
    const staged = prepareRestore(initialGrowthState, { worldId, generatorVersion });
    if (!staged || staged.ok !== true) {
      dispose();
      return rejectRuntime(staged?.reason || 'invalid_growth_state', staged?.path);
    }
    const appRes = staged.apply();
    if (!appRes || appRes.ok !== true) {
      staged.rollback();
      dispose();
      return rejectRuntime(appRes?.reason || 'apply_failed');
    }
    staged.commit();
  }

  const completionPort = Object.freeze({
    recordCompletion,
    recordReward,
    onGap: (gap) => events.onGap(gap),
  });

  const campHooks = Object.freeze({
    evolutionRules: campEvolutionRules,
    onDayBoundary: (payload) => events.onDayBoundary(payload),
  });

  const exposedGrowthPorts = Object.freeze({
    get professionProgress() {
      return progress;
    },
    residentProfessions,
    completionPort,
    rolePolicy,
    evolutionRules: campEvolutionRules,
    onDayBoundary: campHooks.onDayBoundary,
    projectTemporaryForm,
    ...(ports.readNpcLife !== undefined ? { readNpcLife: ports.readNpcLife } : {}),
    ...(ports.readEmployment !== undefined ? { readEmployment: ports.readEmployment } : {}),
    ...(ports.readKnownMaterials !== undefined ? { readKnownMaterials: ports.readKnownMaterials } : {}),
  });

  const enabled = Boolean(
    flags.roles || flags.expansion || flags.evolution || flags.professions || flags.motion
  );

  return Object.freeze({
    ok: true,
    version: RUNTIME_VERSION,
    worldId,
    generatorVersion,
    rulesDigest,
    catalystItemId,
    flags,
    enabled,
    rules: compiledRules,
    campEvolutionRules,
    rolePolicy,
    catalog: professionCatalog,
    get progress() {
      return progress;
    },
    roster,
    residentProfessions,
    events,
    completionPort,
    campHooks,
    growthPorts: exposedGrowthPorts,
    get authority() {
      return getAuthority();
    },
    get disposed() {
      return disposed;
    },
    get parked() {
      return parked;
    },
    get writable() {
      return isWritable().ok;
    },
    get policy() {
      return currentPolicy;
    },
    get legacyRestoreWithoutPolicy() {
      return legacyRestoreWithoutPolicy;
    },
    get canSpawnExpansion() {
      return isExpansionEnabledForPool();
    },
    get crossSpeciesReady() {
      return isCrossSpeciesReady();
    },
    get revision() {
      return ledgerState.revision;
    },
    get epoch() {
      return runtimeEpoch;
    },
    get lastError() {
      return lastError;
    },
    preview,
    commit,
    retryPresentation,
    getPresentationState,
    recordCompletion,
    recordReward,
    registerLegacyBaseline,
    readProfession,
    list,
    select,
    sync,
    getHudHints,
    getMaterialHint,
    queryResident: (req) => runResidentQuery('queryResident', req),
    buildResidentDialogueHints: (req) => runResidentQuery('buildDialogueHints', req),
    matchStaffRole: (req) => runResidentQuery('matchStaffRole', req),
    resolveNpcLifeOccupation: (req) => runResidentQuery('resolveNpcLifeOccupation', req),
    projectTemporaryForm,
    onCampDefended: (ev) => events.onCampDefended(ev),
    onForageFeedback: (fb) => events.onForageFeedback(fb),
    onDayBoundary: (ev) => events.onDayBoundary(ev),
    recordMemberDeath,
    syncMemberSelection,
    rebind,
    park,
    resume,
    leave,
    onRoomChange,
    getGaps: () => events.getGaps(),
    getDiagnostics: () => Object.freeze(sessionDiagnostics.slice()),
    hasDelta,
    capture,
    prepareCatalog,
    prepareRestore,
    dispose,
  });
}
