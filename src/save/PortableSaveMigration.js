/**
 * @file src/save/PortableSaveMigration.js
 * A8-03 Lossless V1-V20 -> Dual-Slice Portable Save Migration & Compatibility Composition.
 *
 * Responsibilities:
 * - Deterministically splits any V1-V20 legacy save payload or canonical SaveEnvelope
 *   into `{ profilePatch, passport, worldInstance, migrationReport }` without mutating
 *   the original input.
 * - Preserves 100% of V1-V19 fidelity markers (4/4: Appearance, Wardrobe, Maritime,
 *   Leased Premises), legitimate `0` / `false` / `[]` / `null` / `''` edge values,
 *   `companions`, `wardrobe`, `inventory`, `quests`, `economy`, `party`, `clock`, and
 *   ALL unrecognized `extensions.*` namespaces (preventing P0-1 blank overwrites).
 * - Assigns deterministic, idempotent permanent IDs (`profileId`, `passportId`, `worldId`,
 *   item `instanceId`s) and private `hiddenFortune` vectors without mutating already-assigned
 *   IDs on re-migration.
 * - Preserves legacy world `generatorVersion` (never regenerates legacy worlds) and
 *   never retroactively grants `'season'` / `'verified'` certification to migrated saves.
 * - Re-assembles a contract-valid, checksum-signed V20 `SaveEnvelope` from
 *   `(passport, worldInstance)` via `composeLegacyCompatibleEnvelope()` for transitional
 *   legacy runtime readers.
 */

import {
  CANONICAL_SAVE_SCHEMA_VERSION,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
  SAVE_SYSTEM_KEYS,
  V19_DOMAIN_KEYS,
  validateSaveEnvelope,
} from '../contracts/validators.js';
import {
  computeFnv1aChecksum,
  scrubForbiddenAffinityKeysDeep,
  signSavePayload,
  toCanonicalSaveEnvelope,
  validateSavePayloadSerializability,
  validateSaveSchemaVersion,
} from './LegacySaveAdapter.js';

export const PORTABILITY_STORAGE_FORMAT_VERSION = 1;
export const PASSPORT_SCHEMA_VERSION = 1;
export const WORLD_INSTANCE_SCHEMA_VERSION = 1;

let _defaultMigrationRegistry = null;

/**
 * Registers the default SaveMigrationRegistry instance used when callers pass
 * raw V1-V19 saves directly to `splitLegacyEnvelopeToDualSlice` without providing
 * an explicit `options.migrationRegistry`.
 */
export function setDefaultPortableMigrationRegistry(registry) {
  _defaultMigrationRegistry = registry || null;
}

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function cloneDeep(value) {
  if (value === undefined || value === null) return value;
  if (typeof structuredClone === 'function') {
    return structuredClone(value);
  }
  return JSON.parse(JSON.stringify(value));
}

function finiteNumberOr(value, fallback) {
  if (value === null || value === undefined || value === '') return fallback;
  const num = Number(value);
  return Number.isFinite(num) ? num : fallback;
}

function nonEmptyStringOr(value, fallback) {
  if (typeof value === 'string' && value.trim().length > 0) {
    return value.trim();
  }
  return fallback;
}

export function sanitizePortableIdentifier(raw, fallback = 'id', maxLen = 64) {
  const cleaned = String(raw ?? '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, '_')
    .replace(/^[_-]+|[_-]+$/g, '')
    .slice(0, maxLen);
  return cleaned || fallback;
}

/**
 * Deterministic 16-hex digest (two independent salted FNV-1a lanes) for stable IDs
 * and provenance digests. Zero randomness or clock dependence.
 */
export function computeDeterministicPortableHash(input, salt = 'cinder_portable_v1') {
  const text = `${salt}:${typeof input === 'string' ? input : JSON.stringify(input)}`;
  const laneA = computeFnv1aChecksum(text);
  const laneB = computeFnv1aChecksum(`${salt}:b:${text.split('').reverse().join('')}`);
  return `${laneA}${laneB}`;
}

function hashToUint32(input, salt) {
  const hex = computeFnv1aChecksum(`${salt}:${String(input)}`);
  return parseInt(hex, 16) >>> 0;
}

/**
 * Creates a deterministic private `hiddenFortune` luck seed vector for a character.
 * Uses strictly safe property names (never triggers forbidden numeric affinity scrubbers).
 */
export function createDeterministicHiddenFortune(seedMaterial) {
  const material = typeof seedMaterial === 'string' ? seedMaterial : JSON.stringify(seedMaterial);
  const v0 = hashToUint32(material, 'fortune_lane_0');
  const v1 = hashToUint32(material, 'fortune_lane_1');
  const v2 = hashToUint32(material, 'fortune_lane_2');
  const v3 = hashToUint32(material, 'fortune_lane_3');
  const toBias = (u32) => Number((((u32 % 2001) - 1000) / 10000).toFixed(4)); // [-0.1000, +0.1000]
  return {
    schemaVersion: 1,
    seedVector: [v0, v1, v2, v3],
    entropyDigest: computeDeterministicPortableHash([v0, v1, v2, v3], 'hidden_fortune_v1'),
    encounterDriftBias: {
      combat: toBias(v0),
      craft: toBias(v1),
      ecology: toBias(v2),
      social: toBias(v3),
    },
    epochCounter: 0,
    sealed: true,
  };
}

/**
 * Validates and preserves an existing `hiddenFortune` object so it is never flattened
 * or silently discarded during merges, migrations, saves, or cross-world travel.
 */
export function preserveHiddenFortune(existingFortune, fallbackSeedMaterial) {
  if (
    isPlainObject(existingFortune) &&
    Array.isArray(existingFortune.seedVector) &&
    existingFortune.seedVector.length === 4 &&
    existingFortune.seedVector.every((n) => Number.isInteger(n) && n >= 0) &&
    typeof existingFortune.entropyDigest === 'string' &&
    existingFortune.entropyDigest.length >= 8
  ) {
    return {
      ...cloneDeep(existingFortune),
      schemaVersion: Number.isInteger(existingFortune.schemaVersion)
        ? existingFortune.schemaVersion
        : 1,
      seedVector: [...existingFortune.seedVector],
      entropyDigest: existingFortune.entropyDigest,
      encounterDriftBias: isPlainObject(existingFortune.encounterDriftBias)
        ? {
            combat: finiteNumberOr(existingFortune.encounterDriftBias.combat, 0),
            craft: finiteNumberOr(existingFortune.encounterDriftBias.craft, 0),
            ecology: finiteNumberOr(existingFortune.encounterDriftBias.ecology, 0),
            social: finiteNumberOr(existingFortune.encounterDriftBias.social, 0),
          }
        : createDeterministicHiddenFortune(fallbackSeedMaterial).encounterDriftBias,
      epochCounter: Math.max(0, Math.floor(finiteNumberOr(existingFortune.epochCounter, 0))),
      sealed: true,
    };
  }
  return createDeterministicHiddenFortune(fallbackSeedMaterial);
}

export function deriveDeterministicProfileId(seedInput) {
  return `prof_${computeDeterministicPortableHash(seedInput, 'profile_id_v1').slice(0, 12)}`;
}

export function deriveDeterministicPassportId(profileId, characterIdentity) {
  return `pass_${computeDeterministicPortableHash(
    {
      profileId,
      id: characterIdentity?.id || 'hero_0',
      name: characterIdentity?.name || 'hero',
      raceId: characterIdentity?.raceId || 'human',
      originId: characterIdentity?.originId || 'origin_border_hunter',
    },
    'passport_id_v1'
  ).slice(0, 12)}`;
}

export function deriveDeterministicWorldId(profileId, worldIdentity) {
  return `world_${computeDeterministicPortableHash(
    {
      profileId,
      campaignId: worldIdentity?.campaignId || 'default_campaign',
      seed: worldIdentity?.seed || 'CINDER-7042-GORGE',
      generatorVersion: worldIdentity?.generatorVersion ?? 1,
    },
    'world_id_v1'
  ).slice(0, 12)}`;
}

export function deriveDeterministicItemInstanceId(passportId, worldId, itemId, ordinal) {
  return `inst_${computeDeterministicPortableHash(
    { passportId, worldId, itemId, ordinal },
    'item_instance_id_v1'
  ).slice(0, 16)}`;
}

function isCanonicalSaveEnvelopeShape(raw) {
  return Boolean(
    isPlainObject(raw) &&
      raw.contractVersion === CONTRACT_VERSION &&
      isPlainObject(raw.world) &&
      isPlainObject(raw.character) &&
      isPlainObject(raw.clock) &&
      isPlainObject(raw.systems) &&
      isPlainObject(raw.v19Fidelity)
  );
}

function makeSplitFailure(code, message, extra = {}) {
  return {
    ok: false,
    code,
    errorCode: code,
    message,
    errorMessage: message,
    readOnlyProtected: true,
    profilePatch: null,
    passport: null,
    worldInstance: null,
    migrationReport: {
      ok: false,
      code,
      message,
      readOnlyProtected: true,
      ...extra,
    },
    ...extra,
  };
}

function extractPassportSkills(character, systems, extensions) {
  const set = new Set();
  const pushList = (list) => {
    if (!Array.isArray(list)) return;
    for (const item of list) {
      if (typeof item === 'string' && item.trim().length > 0) {
        set.add(item.trim());
      } else if (isPlainObject(item) && typeof (item.id || item.skillId) === 'string') {
        set.add(String(item.id || item.skillId).trim());
      }
    }
  };
  pushList(character?.learnedSkillIds);
  pushList(character?.knownActions);
  pushList(extensions?.learnedOverskills);
  pushList(systems?.combat?.learnedSkillIds);
  return Array.from(set);
}

function extractPassportRecipes(extensions) {
  const set = new Set();
  const pushList = (list) => {
    if (!Array.isArray(list)) return;
    for (const entry of list) {
      if (typeof entry === 'string' && entry.trim().length > 0) {
        set.add(entry.trim());
      } else if (isPlainObject(entry) && typeof (entry.recipeId || entry.id) === 'string') {
        set.add(String(entry.recipeId || entry.id).trim());
      }
    }
  };
  pushList(extensions?.fishingCookingState?.knownRecipeIds);
  pushList(extensions?.dungeonMeshiCulinaryState?.knownRecipeIds);
  pushList(extensions?.recipeIds);
  return Array.from(set);
}

function extractPassportBlueprints(extensions, leasedPremises) {
  const set = new Set();
  const pushList = (list) => {
    if (!Array.isArray(list)) return;
    for (const entry of list) {
      if (typeof entry === 'string' && entry.trim().length > 0) {
        set.add(entry.trim());
      } else if (isPlainObject(entry) && typeof (entry.blueprintId || entry.id) === 'string') {
        set.add(String(entry.blueprintId || entry.id).trim());
      }
    }
  };
  pushList(extensions?.blueprintIds);
  pushList(leasedPremises?.unlockedBlueprintIds);
  return Array.from(set);
}

function extractPassportTitles(extensions) {
  const set = new Set();
  const pushList = (list) => {
    if (!Array.isArray(list)) return;
    for (const entry of list) {
      if (typeof entry === 'string' && entry.trim().length > 0) {
        set.add(entry.trim());
      } else if (isPlainObject(entry) && typeof (entry.titleId || entry.id) === 'string') {
        set.add(String(entry.titleId || entry.id).trim());
      }
    }
  };
  pushList(extensions?.titleIds);
  pushList(extensions?.unlockedTitles);
  return Array.from(set);
}

function extractPetsAndCompanions(systems, extensions) {
  const pets = [];
  const companionIds = [];
  const mountIds = [];
  const compSys = systems?.companions;
  if (isPlainObject(compSys)) {
    if (Array.isArray(compSys.pets)) {
      for (const pet of compSys.pets) {
        pets.push(cloneDeep(pet));
        const pid = typeof pet === 'string' ? pet : pet?.id || pet?.petId || pet?.instanceId;
        if (typeof pid === 'string' && pid.trim()) companionIds.push(pid.trim());
      }
    }
    if (Array.isArray(compSys.activePets)) {
      for (const pet of compSys.activePets) {
        const pid = typeof pet === 'string' ? pet : pet?.id || pet?.petId || pet?.instanceId;
        if (typeof pid === 'string' && pid.trim() && !companionIds.includes(pid.trim())) {
          companionIds.push(pid.trim());
        }
      }
    }
    if (Array.isArray(compSys.companionIds)) {
      for (const cid of compSys.companionIds) {
        if (typeof cid === 'string' && cid.trim() && !companionIds.includes(cid.trim())) {
          companionIds.push(cid.trim());
        }
      }
    }
  }
  const mounts = extensions?.mountStableState;
  if (isPlainObject(mounts)) {
    if (Array.isArray(mounts.ownedMountIds)) {
      for (const mid of mounts.ownedMountIds) {
        if (typeof mid === 'string' && mid.trim() && !mountIds.includes(mid.trim())) {
          mountIds.push(mid.trim());
        }
      }
    }
    if (typeof mounts.activeMountId === 'string' && mounts.activeMountId.trim() && !mountIds.includes(mounts.activeMountId.trim())) {
      mountIds.push(mounts.activeMountId.trim());
    }
  }
  return { pets, companionIds, mountIds };
}

function extractOwnedPlotRefs(leasedPremises, worldId) {
  if (!isPlainObject(leasedPremises)) return [];
  const refs = [];
  const seen = new Set();
  const list = Array.isArray(leasedPremises.leases)
    ? leasedPremises.leases
    : Array.isArray(leasedPremises.leasedPremises)
      ? leasedPremises.leasedPremises
      : [];
  for (const lease of list) {
    if (!isPlainObject(lease)) continue;
    const plotId = nonEmptyStringOr(lease.premisesId ?? lease.plotId ?? lease.id, '');
    if (!plotId || seen.has(plotId)) continue;
    seen.add(plotId);
    refs.push({
      plotId,
      worldId,
      kind: 'leased_premises',
      signboardTitleZh: lease.contract?.customSignboardTitleZh ?? lease.customSignboardTitleZh ?? null,
    });
  }
  return refs;
}

function extractDiscoveryEntriesFromEnvelope(envelope, passportId, worldId) {
  const entries = [];
  const seedDigest = computeDeterministicPortableHash(envelope.world?.seed || '', 'seed_digest_v1').slice(0, 6).toUpperCase();
  const islands = envelope.systems?.maritime?.discoveredIslandIds;
  if (Array.isArray(islands)) {
    for (const islandId of islands) {
      if (typeof islandId === 'string' && islandId.trim()) {
        entries.push({
          discoveryId: `island::${islandId.trim()}`,
          category: 'maritime_island',
          titleKey: `maritime.island.${islandId.trim()}`,
          discoveredByPassportId: passportId,
          originWorldId: worldId,
          originWorldSeedDigest: seedDigest,
          rarityTier: 1,
        });
      }
    }
  }
  const visited = envelope.world?.worldDeltas?.visitedLocations;
  if (Array.isArray(visited)) {
    for (const locId of visited) {
      if (typeof locId === 'string' && locId.trim()) {
        entries.push({
          discoveryId: `location::${locId.trim()}`,
          category: 'location',
          titleKey: `world.location.${locId.trim()}`,
          discoveredByPassportId: passportId,
          originWorldId: worldId,
          originWorldSeedDigest: seedDigest,
          rarityTier: 0,
        });
      }
    }
  }
  return entries;
}

/**
 * Deterministically splits any V1-V20 save payload or canonical `SaveEnvelope`
 * into `{ ok: true, profilePatch, passport, worldInstance, migrationReport, canonicalEnvelope }`.
 *
 * Strictly pure & idempotent:
 * - Never mutates `envelopeInput`.
 * - Preserves already-assigned `profileId`, `passportId`, `worldId`, item `instanceId`s,
 *   and `hiddenFortune` on re-migration.
 * - Preserves 100% of 4/4 V19 fidelity markers, `0`/`false`/`[]`/`null`/`''` edge values,
 *   `companions`, `wardrobe`, `inventory`, `quests`, `economy`, and ALL unrecognized
 *   `extensions.*` namespaces.
 */
export function splitLegacyEnvelopeToDualSlice(envelopeInput, options = {}) {
  if (!isPlainObject(envelopeInput)) {
    return makeSplitFailure('VALIDATION_FAILED', 'Save input must be a plain object');
  }

  const serialCheck = validateSavePayloadSerializability(envelopeInput);
  if (!serialCheck.ok) {
    return makeSplitFailure(
      serialCheck.code || 'VALIDATION_FAILED',
      serialCheck.message || 'Save payload is not serializable',
      { reason: serialCheck.reason, path: serialCheck.path }
    );
  }

  const versionCheck = validateSaveSchemaVersion(envelopeInput, {
    minVersion: 1,
    maxVersion: CANONICAL_SAVE_SCHEMA_VERSION,
  });
  if (!versionCheck.ok) {
    return makeSplitFailure(versionCheck.code, versionCheck.message, {
      detectedVersion: versionCheck.detectedVersion,
    });
  }

  const sourceVersion = options.sourceVersion ?? versionCheck.sourceVersion;
  let canonicalEnvelope = null;
  let appliedSteps = Array.isArray(options.appliedSteps) ? [...options.appliedSteps] : [];
  let migrationConflicts = [];

  // Normalize V1-V19 (or non-canonical raw payloads) into canonical V20 SaveEnvelope first
  const registry = options.migrationRegistry || _defaultMigrationRegistry;
  if (
    sourceVersion === CANONICAL_SAVE_SCHEMA_VERSION &&
    isCanonicalSaveEnvelopeShape(envelopeInput)
  ) {
    const working = cloneDeep(envelopeInput);
    const validation = validateSaveEnvelope(working, {
      minSchemaVersion: 19,
      maxSchemaVersion: CANONICAL_SAVE_SCHEMA_VERSION,
    });
    if (!validation.ok) {
      return makeSplitFailure(
        'VALIDATION_FAILED',
        `SaveEnvelope V20 validation failed: ${validation.errors.map((e) => `${e.path}: ${e.code}`).join('; ')}`,
        { sourceVersion, errors: validation.errors }
      );
    }
    canonicalEnvelope = working;
    migrationConflicts = Array.isArray(working.v19Fidelity?.migrationConflicts)
      ? [...working.v19Fidelity.migrationConflicts]
      : [];
  } else if (registry && typeof registry.migrateSaveEnvelope === 'function') {
    const migRes = registry.migrateSaveEnvelope(envelopeInput, {
      campaignId: options.campaignId ?? envelopeInput.campaignId,
      slotId: options.slotId ?? envelopeInput.slotId,
      gameVersion: options.gameVersion,
    });
    if (!migRes.ok) {
      return makeSplitFailure(migRes.code, migRes.message, {
        sourceVersion,
        failedAtVersion: migRes.failedAtVersion,
        errors: migRes.errors,
      });
    }
    canonicalEnvelope = migRes.envelope;
    appliedSteps = [...migRes.appliedSteps];
    migrationConflicts = [...migRes.conflicts];
  } else {
    // Fallback direct canonical projection if registry was not attached
    const scrubbed = scrubForbiddenAffinityKeysDeep(cloneDeep(envelopeInput));
    canonicalEnvelope = toCanonicalSaveEnvelope(scrubbed, {
      schemaVersion: CANONICAL_SAVE_SCHEMA_VERSION,
      campaignId: options.campaignId ?? scrubbed.campaignId,
      slotId: options.slotId ?? scrubbed.slotId,
      legacySourceVersion: sourceVersion,
      migratedFromLegacy: sourceVersion < CANONICAL_SAVE_SCHEMA_VERSION,
      recomputeChecksum: true,
    });
    const validation = validateSaveEnvelope(canonicalEnvelope, {
      minSchemaVersion: 19,
      maxSchemaVersion: CANONICAL_SAVE_SCHEMA_VERSION,
    });
    if (!validation.ok) {
      return makeSplitFailure(
        'VALIDATION_FAILED',
        `SaveEnvelope projection failed contract validation: ${validation.errors.map((e) => `${e.path}: ${e.code}`).join('; ')}`,
        { sourceVersion, errors: validation.errors }
      );
    }
    migrationConflicts = Array.isArray(canonicalEnvelope.v19Fidelity?.migrationConflicts)
      ? [...canonicalEnvelope.v19Fidelity.migrationConflicts]
      : [];
  }

  const env = scrubForbiddenAffinityKeysDeep(cloneDeep(canonicalEnvelope));
  const rawExtensions = isPlainObject(env.extensions) ? cloneDeep(env.extensions) : {};
  const existingPortability = isPlainObject(rawExtensions.portabilityV1)
    ? cloneDeep(rawExtensions.portabilityV1)
    : {};
  const hadExistingPortability = Boolean(
    existingPortability.profileId &&
      existingPortability.passportId &&
      existingPortability.worldId
  );

  // Deterministic permanent identities (strictly idempotent — reuse existing if already assigned!)
  const profileId = nonEmptyStringOr(
    options.profileId ?? existingPortability.profileId,
    deriveDeterministicProfileId({
      campaignId: env.campaignId,
      worldSeed: env.world.seed,
    })
  );

  const passportId = nonEmptyStringOr(
    options.passportId ?? existingPortability.passportId,
    deriveDeterministicPassportId(profileId, env.character)
  );

  const worldId = nonEmptyStringOr(
    options.worldId ?? existingPortability.worldId,
    deriveDeterministicWorldId(profileId, {
      campaignId: env.campaignId,
      seed: env.world.seed,
      generatorVersion: env.world.generatorVersion,
    })
  );

  // Assign deterministic, stable instanceIds to all character inventory entries without mutating existing IDs
  const existingInstanceMap = isPlainObject(existingPortability.instanceIdMap)
    ? { ...existingPortability.instanceIdMap }
    : {};
  const instanceIdMap = { ...existingInstanceMap };
  const ordinalCounter = new Map();
  let assignedInstanceCount = 0;
  let reusedInstanceCount = 0;

  const rawInventory = Array.isArray(env.character.inventory) ? env.character.inventory : [];
  const portableInventory = rawInventory.map((entry, idx) => {
    const item = isPlainObject(entry) ? cloneDeep(entry) : { id: String(entry || `item_${idx + 1}`), quantity: 1 };
    const itemId = nonEmptyStringOr(item.id, `item_${idx + 1}`);
    const ord = ordinalCounter.get(itemId) || 0;
    ordinalCounter.set(itemId, ord + 1);
    const mapKey = `${itemId}#${ord}`;

    let resolvedInstanceId;
    if (typeof item.instanceId === 'string' && item.instanceId.trim().length > 0) {
      resolvedInstanceId = item.instanceId.trim();
      reusedInstanceCount += 1;
    } else if (typeof existingInstanceMap[mapKey] === 'string' && existingInstanceMap[mapKey].trim().length > 0) {
      resolvedInstanceId = existingInstanceMap[mapKey].trim();
      reusedInstanceCount += 1;
    } else {
      resolvedInstanceId = deriveDeterministicItemInstanceId(passportId, worldId, itemId, ord);
      assignedInstanceCount += 1;
    }
    instanceIdMap[mapKey] = resolvedInstanceId;

    const normalized = {
      ...item,
      id: itemId,
      instanceId: resolvedInstanceId,
      quantity: Math.max(1, Math.floor(finiteNumberOr(item.quantity, 1))),
    };
    if (item.durability !== undefined) {
      normalized.durability = finiteNumberOr(item.durability, 0);
    }
    if (isPlainObject(item.metadata)) {
      normalized.metadata = cloneDeep(item.metadata);
    }
    if (isPlainObject(item.provenanceStamp)) {
      normalized.provenanceStamp = cloneDeep(item.provenanceStamp);
    } else {
      // Astra §1.3 rule #3/#4: migrated legacy items default to personal trustDomain (never season-certified)
      normalized.originTrustDomain = normalized.originTrustDomain || 'personal';
    }
    return normalized;
  });

  // Preserve provenance references already carried on items
  const provenanceRefs = [];
  for (const item of portableInventory) {
    if (isPlainObject(item.provenanceStamp) && item.instanceId) {
      provenanceRefs.push(item.instanceId);
    }
  }

  // Extract character vitality & edge fields preserving 0 / false / null
  const char = env.character;
  const vitality = {};
  for (const numKey of ['hp', 'maxHp', 'tempHp', 'poise', 'maxPoise', 'ac']) {
    if (char[numKey] !== undefined && Number.isFinite(Number(char[numKey]))) {
      vitality[numKey] = Number(char[numKey]);
    }
  }
  for (const boolKey of ['isAlive', 'isDead', 'isDowned']) {
    if (typeof char[boolKey] === 'boolean') {
      vitality[boolKey] = char[boolKey];
    }
  }
  if (Array.isArray(char.conditions)) {
    vitality.conditions = cloneDeep(char.conditions);
  }
  if (isPlainObject(char.deathSaves)) {
    vitality.deathSaves = cloneDeep(char.deathSaves);
  }

  // Hidden fortune: reuse existing if preserved in extensions or options, else derive deterministically
  const existingFortune =
    options.hiddenFortune ??
    rawExtensions._hiddenFortune ??
    existingPortability.hiddenFortune ??
    null;
  const hiddenFortune = preserveHiddenFortune(existingFortune, {
    profileId,
    passportId,
    worldSeed: env.world.seed,
    heroName: char.name,
  });

  const { pets, companionIds, mountIds } = extractPetsAndCompanions(env.systems, rawExtensions);
  const ownedPlotRefs = extractOwnedPlotRefs(env.systems.leasedPremises, worldId);
  const learnedSkillIds = extractPassportSkills(char, env.systems, rawExtensions);
  const recipeIds = extractPassportRecipes(rawExtensions);
  const blueprintIds = extractPassportBlueprints(rawExtensions, env.systems.leasedPremises);
  const titleIds = extractPassportTitles(rawExtensions);

  const savedAtUtc = nonEmptyStringOr(env.savedAtUtc, new Date().toISOString());
  const baseRevision = Math.max(1, Math.floor(finiteNumberOr(env.revision, 1)));
  const passportRevision = Math.max(
    1,
    Math.floor(finiteNumberOr(existingPortability.passportRevision, baseRevision))
  );
  const worldRevision = Math.max(
    1,
    Math.floor(finiteNumberOr(existingPortability.worldRevision, baseRevision))
  );

  // Separate passport-owned inventory system metadata so round-trip compose is 100% lossless
  const inventorySystemMeta = isPlainObject(env.systems.inventory)
    ? cloneDeep(env.systems.inventory)
    : null;

  // Build CharacterPassportV1
  const passportExtensions = {
    ...(isPlainObject(rawExtensions._passportExtensions) ? cloneDeep(rawExtensions._passportExtensions) : {}),
    ...(inventorySystemMeta !== null ? { _inventorySystemMeta: inventorySystemMeta } : {}),
    ...(rawExtensions.learnedOverskills !== undefined
      ? { learnedOverskills: cloneDeep(rawExtensions.learnedOverskills) }
      : {}),
  };

  const passport = {
    version: PASSPORT_SCHEMA_VERSION,
    passportId,
    profileId,
    revision: passportRevision,
    archived: false,
    createdAtUtc: nonEmptyStringOr(existingPortability.createdAtUtc, savedAtUtc),
    updatedAtUtc: savedAtUtc,
    trustDomain: 'personal', // Astra §1.3 rule #4: legacy saves never retroactively certified as 'season'
    legacyActorId: nonEmptyStringOr(char.id, 'hero_0'),
    identity: {
      name: char.name,
      raceId: char.raceId,
      subraceId: char.subraceId ?? null,
      cultureId: nonEmptyStringOr(
        char.cultureId ?? char.appearanceMorph?.cultureId ?? char.allegianceFactionId,
        `culture_${char.raceId}`
      ),
      originId: char.originId,
      allegianceFactionId: char.allegianceFactionId ?? null,
      appearance: cloneDeep(char.appearanceMorph),
      bodyProfile: cloneDeep(char.bodyProfile),
    },
    progression: {
      level: Math.max(1, Math.floor(finiteNumberOr(char.level, 1))),
      experience: char.xp !== undefined ? Math.max(0, finiteNumberOr(char.xp, 0)) : 0,
      hasExplicitXp: char.xp !== undefined,
      classId: char.classId,
      subclassId: char.subclassId ?? null,
      classLevels: {
        [char.classId]: Math.max(1, Math.floor(finiteNumberOr(char.level, 1))),
      },
      abilities: cloneDeep(char.abilities),
      vitality,
      learnedSkillIds,
      feats: Array.isArray(char.feats) ? cloneDeep(char.feats) : [],
      hasExplicitFeats: Array.isArray(char.feats),
      knownActions: Array.isArray(char.knownActions) ? cloneDeep(char.knownActions) : [],
      hasExplicitKnownActions: Array.isArray(char.knownActions),
      professionProgress: Array.isArray(rawExtensions.professionProgress)
        ? cloneDeep(rawExtensions.professionProgress)
        : [],
      recipeIds,
      blueprintIds,
    },
    possessions: {
      travelGoldGp: Math.max(0, finiteNumberOr(char.goldGp, 0)),
      inventory: portableInventory,
      equippedBySlot: isPlainObject(char.equipped) ? cloneDeep(char.equipped) : {},
      wardrobe: isPlainObject(env.systems.wardrobe) ? cloneDeep(env.systems.wardrobe) : null,
      pets,
      companionIds,
      mountIds,
      titleIds,
      activeTitleId: rawExtensions.activeTitleId ?? null,
      claimBox: Array.isArray(rawExtensions.claimBox) ? cloneDeep(rawExtensions.claimBox) : [],
    },
    ownedPlotRefs,
    provenanceRefs,
    homeWorldId: worldId,
    activeWorldId: worldId,
    travelState: {
      status: 'at_home',
      activeReceiptId: null,
      targetRoomId: null,
      targetWorldId: null,
      departedAtUtc: null,
    },
    lastCommittedReceiptSeq: Math.max(
      0,
      Math.floor(finiteNumberOr(existingPortability.lastCommittedReceiptSeq, 0))
    ),
    appliedReceiptIds: Array.isArray(existingPortability.appliedReceiptIds)
      ? [...existingPortability.appliedReceiptIds]
      : [],
    hiddenFortune,
    v19Fidelity: cloneDeep(env.v19Fidelity),
    extensions: passportExtensions,
  };

  // Build WorldInstanceV1 — preserves legacy generatorVersion & ALL unrecognized extensions.*!
  const worldDeltas = isPlainObject(env.world.worldDeltas) ? cloneDeep(env.world.worldDeltas) : {};
  const worldFlags = isPlainObject(worldDeltas.worldFlags) ? cloneDeep(worldDeltas.worldFlags) : {};

  // Preserve ALL extensions keys (never drop unknown namespaces — Astra P0-1 guarantee!)
  const preservedWorldExtensions = {};
  const preservedExtensionKeys = [];
  for (const [k, v] of Object.entries(rawExtensions)) {
    if (k === 'portabilityV1' || k === '_hiddenFortune') continue;
    preservedWorldExtensions[k] = cloneDeep(v);
    preservedExtensionKeys.push(k);
  }
  preservedExtensionKeys.sort();

  const membershipId = `mem_${passportId}_${worldId}`;
  const worldMode =
    existingPortability.worldMode === 'official_standard' ? 'official_standard' : 'free_random';
  const presetId = existingPortability.presetId ?? null;
  const legacyGeneratorVersion = Math.max(
    1,
    Math.floor(finiteNumberOr(env.world.generatorVersion, 1))
  );

  const commitId = nonEmptyStringOr(
    existingPortability.commitId,
    `mig_${computeDeterministicPortableHash(
      { profileId, passportId, worldId, checksum: env.checksum },
      'commit_id_v1'
    ).slice(0, 12)}`
  );

  const portabilityMeta = {
    storageFormatVersion: PORTABILITY_STORAGE_FORMAT_VERSION,
    profileId,
    passportId,
    passportRevision: passport.revision,
    worldId,
    worldRevision,
    membershipId,
    commitId,
    worldMode,
    presetId,
    instanceIdMap,
    migratedFromSchemaVersion: sourceVersion,
    trustDomain: 'personal',
    createdAtUtc: passport.createdAtUtc,
  };

  const worldInstance = {
    version: WORLD_INSTANCE_SCHEMA_VERSION,
    worldId,
    ownerProfileId: profileId,
    campaignId: env.campaignId,
    slotId: env.slotId,
    gameVersion: env.gameVersion,
    worldName: nonEmptyStringOr(
      options.worldName ?? existingPortability.worldName ?? env.world.regionName,
      '碎石水车峡谷驿'
    ),
    worldMode,
    presetId,
    revision: worldRevision,
    archived: false,
    createdAtUtc: passport.createdAtUtc,
    updatedAtUtc: savedAtUtc,
    worldSeed: env.world.seed,
    generation: {
      worldSeed: env.world.seed,
      worldMode,
      presetId,
      generatorVersion: legacyGeneratorVersion, // Astra §1.3 rule #2: NEVER regenerate legacy world!
      hubTopologyVersion: Math.max(
        1,
        Math.floor(finiteNumberOr(existingPortability.hubTopologyVersion, 1))
      ),
      rulesetHash: nonEmptyStringOr(existingPortability.rulesetHash, 'ruleset_cinder_v20_legacy'),
      gameplayManifestHash: nonEmptyStringOr(
        existingPortability.gameplayManifestHash,
        'manifest_cinder_v20_legacy'
      ),
      rarityPlanVersion: Math.max(
        1,
        Math.floor(finiteNumberOr(existingPortability.rarityPlanVersion, 1))
      ),
    },
    difficultyId: nonEmptyStringOr(env.world.difficultyId, 'balanced'),
    regionId: nonEmptyStringOr(env.world.regionId, 'anchor_mill_gorge'),
    regionName: nonEmptyStringOr(env.world.regionName, '碎石水车峡谷驿'),
    clock: cloneDeep(env.clock),
    regionIndex: {
      activeRegionId: nonEmptyStringOr(env.world.regionId, 'anchor_mill_gorge'),
      revisions: {
        [nonEmptyStringOr(env.world.regionId, 'anchor_mill_gorge')]: worldRevision,
      },
    },
    regionDeltas: {
      legacyWorldDeltas: worldDeltas,
      byRegionId: isPlainObject(rawExtensions.regionDeltasByRegionId)
        ? cloneDeep(rawExtensions.regionDeltasByRegionId)
        : {},
    },
    worldFlags,
    settlements: Array.isArray(rawExtensions.kingdomSettlementsState?.settlements)
      ? cloneDeep(rawExtensions.kingdomSettlementsState.settlements)
      : [],
    territoryPlots: Array.isArray(env.systems.leasedPremises?.leases)
      ? cloneDeep(env.systems.leasedPremises.leases)
      : [],
    deepwellProgress: isPlainObject(rawExtensions.subterraneanLabyrinthState)
      ? cloneDeep(rawExtensions.subterraneanLabyrinthState)
      : isPlainObject(rawExtensions.labyrinthState)
        ? cloneDeep(rawExtensions.labyrinthState)
        : {
            deepwellId: `deepwell_${worldId}`,
            deepestFloorReached: 0,
            unlockedEntrances: [],
            defeatedBossIds: [],
            claimedFloorRewardKeys: [],
            floorStates: {},
          },
    worldRarityState: isPlainObject(rawExtensions.worldRarityState)
      ? cloneDeep(rawExtensions.worldRarityState)
      : {
          planVersion: 1,
          budgetLedger: { T1: 0, T2: 0, T3: 0, T4: 0 },
          reservedEncounterIds: [],
          revealedEncounterIds: [],
          resolvedEncounterIds: [],
          claimedUniqueKeys: [],
        },
    rarityTuningOverrides: isPlainObject(rawExtensions.rarityTuningOverrides)
      ? cloneDeep(rawExtensions.rarityTuningOverrides)
      : {},
    memberships: {
      [passportId]: {
        membershipId,
        passportId,
        worldId,
        role: 'owner',
        regionId: nonEmptyStringOr(env.world.regionId, 'anchor_mill_gorge'),
        position: cloneDeep(char.spawnWorldPos),
        walletGoldGp: Math.max(0, finiteNumberOr(char.goldGp, 0)),
        reputationByFaction: {},
        lastVisitedAtUtc: savedAtUtc,
      },
    },
    economy: isPlainObject(env.systems.economy) ? cloneDeep(env.systems.economy) : null,
    ecology: isPlainObject(rawExtensions.productionAndEcologyState)
      ? cloneDeep(rawExtensions.productionAndEcologyState)
      : isPlainObject(rawExtensions.ecologyAndHomesteadV18)
        ? cloneDeep(rawExtensions.ecologyAndHomesteadV18)
        : null,
    questState: isPlainObject(env.systems.quests) ? cloneDeep(env.systems.quests) : null,
    systems: {
      combat: env.systems.combat !== undefined ? cloneDeep(env.systems.combat) : null,
      quests: env.systems.quests !== undefined ? cloneDeep(env.systems.quests) : null,
      maritime: env.systems.maritime !== undefined ? cloneDeep(env.systems.maritime) : null,
      leasedPremises:
        env.systems.leasedPremises !== undefined ? cloneDeep(env.systems.leasedPremises) : null,
      economy: env.systems.economy !== undefined ? cloneDeep(env.systems.economy) : null,
      companions: env.systems.companions !== undefined ? cloneDeep(env.systems.companions) : null,
    },
    partySnapshot: Array.isArray(env.party) ? cloneDeep(env.party) : [],
    rngState: env.rngState !== undefined ? cloneDeep(env.rngState) : null,
    transactionJournal: {
      lastCommitId: commitId,
      lastTransactionId: options.transactionId || commitId,
      commitSeq: Math.max(1, Math.floor(finiteNumberOr(existingPortability.commitSeq, 1))),
    },
    v19Fidelity: cloneDeep(env.v19Fidelity),
    extensions: {
      ...preservedWorldExtensions,
      portabilityV1: portabilityMeta,
    },
  };

  const discoveryEntries = extractDiscoveryEntriesFromEnvelope(env, passportId, worldId);
  const profilePatch = {
    profileId,
    addPassportId: passportId,
    addWorldId: worldId,
    binding: {
      passportId,
      homeWorldId: worldId,
      lastWorldId: worldId,
      boundAtUtc: savedAtUtc,
    },
    discoveryEntries,
    updatedAtUtc: savedAtUtc,
  };

  const migrationReport = {
    ok: true,
    sourceVersion,
    canonicalVersion: CANONICAL_SAVE_SCHEMA_VERSION,
    storageFormatVersion: PORTABILITY_STORAGE_FORMAT_VERSION,
    appliedSteps,
    idempotentReuse: hadExistingPortability,
    assignedIds: {
      profileId,
      passportId,
      worldId,
      membershipId,
      commitId,
    },
    assignedInstanceCount,
    reusedInstanceCount,
    instanceIdMap,
    preservedV19Domains: cloneDeep(env.v19Fidelity.v19DomainsPreserved),
    preservedExtensionKeys,
    conflicts: migrationConflicts,
    legacyWorldGeneratorPreserved: true,
    legacyGeneratorVersion,
    seasonCertificationGranted: false,
    legacyEnvelopeBackupHash: env.checksum,
  };

  return {
    ok: true,
    profilePatch,
    passport,
    worldInstance,
    migrationReport,
    canonicalEnvelope: env,
  };
}

/**
 * Re-assembles a contract-valid, checksum-signed canonical V20 `SaveEnvelope`
 * from `(passport, worldInstance)` so legacy runtime readers can consume dual-slice
 * saves transparently during transition without losing ANY field, marker, edge value,
 * or unrecognized extension namespace.
 */
export function composeLegacyCompatibleEnvelope(passport, worldInstance, options = {}) {
  if (!isPlainObject(passport) || !isPlainObject(passport.identity)) {
    throw new TypeError('composeLegacyCompatibleEnvelope requires a valid CharacterPassport object');
  }
  if (!isPlainObject(worldInstance)) {
    throw new TypeError('composeLegacyCompatibleEnvelope requires a valid WorldInstance object');
  }

  const pass = scrubForbiddenAffinityKeysDeep(cloneDeep(passport));
  const world = scrubForbiddenAffinityKeysDeep(cloneDeep(worldInstance));

  const passportId = nonEmptyStringOr(pass.passportId, 'pass_default');
  const worldId = nonEmptyStringOr(world.worldId, 'world_default');
  const profileId = nonEmptyStringOr(pass.profileId ?? world.ownerProfileId, 'prof_default');
  const membership =
    isPlainObject(world.memberships) && isPlainObject(world.memberships[passportId])
      ? world.memberships[passportId]
      : null;

  const spawnPos = isPlainObject(membership?.position)
    ? cloneDeep(membership.position)
    : isPlainObject(pass.identity?.spawnWorldPos)
      ? cloneDeep(pass.identity.spawnWorldPos)
      : { x: 0, y: 0, z: 0 };

  // Reconstruct canonical CharacterRecord without leaking forbidden aliases
  const abilities = {};
  for (const ab of ['STR', 'DEX', 'CON', 'INT', 'WIS', 'CHA']) {
    abilities[ab] = Math.min(
      30,
      Math.max(1, Math.round(finiteNumberOr(pass.progression?.abilities?.[ab], 10)))
    );
  }

  const rawBody = isPlainObject(pass.identity.bodyProfile) ? pass.identity.bodyProfile : {};
  const bodyProfile = {
    raceId: nonEmptyStringOr(rawBody.raceId, nonEmptyStringOr(pass.identity.raceId, 'human')),
    stature: Math.max(0.5, finiteNumberOr(rawBody.stature, 1.74)),
    shoulderWidth: Math.max(0.1, finiteNumberOr(rawBody.shoulderWidth, 0.44)),
    chestDepth: Math.max(0.1, finiteNumberOr(rawBody.chestDepth, 0.24)),
    waistWidth: Math.max(0.1, finiteNumberOr(rawBody.waistWidth, 0.31)),
    hipWidth: Math.max(0.1, finiteNumberOr(rawBody.hipWidth, 0.35)),
    armLength: Math.max(0.1, finiteNumberOr(rawBody.armLength, 0.64)),
    legLength: Math.max(0.1, finiteNumberOr(rawBody.legLength, 0.86)),
    headScale: Math.max(0.5, finiteNumberOr(rawBody.headScale, 1.0)),
    footPlaneY: 0,
  };

  const rawAppearance = isPlainObject(pass.identity.appearance) ? cloneDeep(pass.identity.appearance) : {};
  const appearanceMorph = {
    ...rawAppearance,
    faceShapeId: nonEmptyStringOr(rawAppearance.faceShapeId, 'face_01_classic_oval'),
    hairstyleId: nonEmptyStringOr(rawAppearance.hairstyleId, 'hair_01_classic_part'),
    hairColorId: nonEmptyStringOr(rawAppearance.hairColorId, 'hair_col_01_ebony'),
    eyeStyleId: nonEmptyStringOr(rawAppearance.eyeStyleId, 'eye_01_amber'),
    facialMarkId: nonEmptyStringOr(rawAppearance.facialMarkId, 'mark_00_none'),
    skinToneId: nonEmptyStringOr(rawAppearance.skinToneId, 'skin_03_warm_ivory'),
    bodyBuildId: ['slender', 'balanced', 'broad'].includes(rawAppearance.bodyBuildId)
      ? rawAppearance.bodyBuildId
      : 'balanced',
    heightScale: Math.min(1.14, Math.max(0.88, finiteNumberOr(rawAppearance.heightScale, 1.0))),
    morphHash: nonEmptyStringOr(
      rawAppearance.morphHash,
      computeDeterministicPortableHash(rawAppearance, 'morph_hash_v1').slice(0, 16)
    ),
  };

  const rawInv = Array.isArray(pass.possessions?.inventory) ? pass.possessions.inventory : [];
  const inventory = rawInv.map((item, idx) => {
    const clean = cloneDeep(item);
    return {
      ...clean,
      id: nonEmptyStringOr(clean.id, `item_${idx + 1}`),
      quantity: Math.max(1, Math.floor(finiteNumberOr(clean.quantity, 1))),
    };
  });

  const resolvedGoldGp = Math.max(
    0,
    finiteNumberOr(
      pass.possessions?.travelGoldGp ?? membership?.walletGoldGp,
      0
    )
  );

  const character = {
    id: nonEmptyStringOr(pass.legacyActorId, 'hero_0'),
    name: nonEmptyStringOr(pass.identity.name, '烬冠旅人'),
    level: Math.max(1, Math.floor(finiteNumberOr(pass.progression?.level, 1))),
    raceId: nonEmptyStringOr(pass.identity.raceId, 'human'),
    subraceId: pass.identity.subraceId ?? null,
    classId: nonEmptyStringOr(pass.progression?.classId, 'fighter'),
    subclassId: pass.progression?.subclassId ?? null,
    originId: nonEmptyStringOr(pass.identity.originId, 'origin_border_hunter'),
    allegianceFactionId: pass.identity.allegianceFactionId ?? null,
    abilities,
    bodyProfile,
    appearanceMorph,
    spawnWorldPos: {
      x: finiteNumberOr(spawnPos.x, 0),
      y: finiteNumberOr(spawnPos.y, 0),
      z: finiteNumberOr(spawnPos.z, 0),
    },
    goldGp: resolvedGoldGp,
    inventory,
    equipped: isPlainObject(pass.possessions?.equippedBySlot)
      ? cloneDeep(pass.possessions.equippedBySlot)
      : {},
  };

  // Restore falsy-safe vitality & progression fields (preserving 0 and false!)
  const vit = isPlainObject(pass.progression?.vitality) ? pass.progression.vitality : {};
  for (const numKey of ['hp', 'maxHp', 'tempHp', 'poise', 'maxPoise', 'ac']) {
    if (vit[numKey] !== undefined && Number.isFinite(Number(vit[numKey]))) {
      character[numKey] = Number(vit[numKey]);
    }
  }
  for (const boolKey of ['isAlive', 'isDead', 'isDowned']) {
    if (typeof vit[boolKey] === 'boolean') {
      character[boolKey] = vit[boolKey];
    }
  }
  if (pass.progression?.hasExplicitXp || pass.progression?.experience !== undefined) {
    if (pass.progression.hasExplicitXp !== false) {
      character.xp = Math.max(0, finiteNumberOr(pass.progression.experience, 0));
    }
  }
  if (pass.progression?.hasExplicitFeats && Array.isArray(pass.progression.feats)) {
    character.feats = cloneDeep(pass.progression.feats);
  }
  if (pass.progression?.hasExplicitKnownActions && Array.isArray(pass.progression.knownActions)) {
    character.knownActions = cloneDeep(pass.progression.knownActions);
  }
  if (Array.isArray(vit.conditions)) {
    character.conditions = cloneDeep(vit.conditions);
  }
  if (isPlainObject(vit.deathSaves)) {
    character.deathSaves = cloneDeep(vit.deathSaves);
  }

  // Reconstruct canonical worldDeltas from regionDeltas + worldFlags
  const legacyDeltas = isPlainObject(world.regionDeltas?.legacyWorldDeltas)
    ? cloneDeep(world.regionDeltas.legacyWorldDeltas)
    : {};
  const worldDeltas = {
    ...legacyDeltas,
    ...(isPlainObject(world.worldFlags) && Object.keys(world.worldFlags).length > 0
      ? { worldFlags: cloneDeep(world.worldFlags) }
      : legacyDeltas.worldFlags !== undefined
        ? { worldFlags: cloneDeep(legacyDeltas.worldFlags) }
        : {}),
  };

  // Reconstruct canonical clock
  const rawClock = isPlainObject(world.clock) ? world.clock : {};
  const clock = {
    schemaVersion: 1,
    totalGameSeconds: Math.max(0, finiteNumberOr(rawClock.totalGameSeconds, 0)),
    fractionalSecond:
      finiteNumberOr(rawClock.fractionalSecond, 0) >= 0 &&
      finiteNumberOr(rawClock.fractionalSecond, 0) < 1
        ? finiteNumberOr(rawClock.fractionalSecond, 0)
        : 0,
    epochDay: Math.max(0, Math.floor(finiteNumberOr(rawClock.epochDay, 0))),
    calendarId: nonEmptyStringOr(rawClock.calendarId, 'cinder_imperial'),
    baseRate: Math.max(1, finiteNumberOr(rawClock.baseRate, 60)),
    lastEventSequence: Math.max(0, Math.floor(finiteNumberOr(rawClock.lastEventSequence, 0))),
  };

  // Reconstruct all 8 required SAVE_SYSTEM_KEYS
  const worldSystems = isPlainObject(world.systems) ? world.systems : {};
  const inventorySystem = isPlainObject(pass.extensions?._inventorySystemMeta)
    ? cloneDeep(pass.extensions._inventorySystemMeta)
    : {
        affixItems: [],
        craftingMaterials: {},
      };
  const systems = {
    combat: worldSystems.combat !== undefined ? cloneDeep(worldSystems.combat) : null,
    quests:
      worldSystems.quests !== undefined
        ? cloneDeep(worldSystems.quests)
        : world.questState !== undefined
          ? cloneDeep(world.questState)
          : null,
    inventory: inventorySystem,
    wardrobe:
      pass.possessions?.wardrobe !== undefined ? cloneDeep(pass.possessions.wardrobe) : null,
    maritime: worldSystems.maritime !== undefined ? cloneDeep(worldSystems.maritime) : null,
    leasedPremises:
      worldSystems.leasedPremises !== undefined ? cloneDeep(worldSystems.leasedPremises) : null,
    economy:
      worldSystems.economy !== undefined
        ? cloneDeep(worldSystems.economy)
        : world.economy !== undefined
          ? cloneDeep(world.economy)
          : null,
    companions: worldSystems.companions !== undefined ? cloneDeep(worldSystems.companions) : null,
  };
  for (const sysKey of SAVE_SYSTEM_KEYS) {
    if (!(sysKey in systems)) {
      systems[sysKey] = null;
    }
  }

  // Reconstruct canonical V19 fidelity markers
  const sourceFidelity = isPlainObject(world.v19Fidelity)
    ? cloneDeep(world.v19Fidelity)
    : isPlainObject(pass.v19Fidelity)
      ? cloneDeep(pass.v19Fidelity)
      : {};
  const domainsPreserved = {};
  for (const domKey of V19_DOMAIN_KEYS) {
    if (typeof sourceFidelity.v19DomainsPreserved?.[domKey] === 'boolean') {
      domainsPreserved[domKey] = sourceFidelity.v19DomainsPreserved[domKey];
    } else if (domKey === 'characterFaceMorphAndOrigin') {
      domainsPreserved[domKey] = true;
    } else if (domKey === 'wardrobeFashionAndDyes') {
      domainsPreserved[domKey] = Boolean(systems.wardrobe);
    } else if (domKey === 'leasedPremisesAndStaff') {
      domainsPreserved[domKey] = Boolean(systems.leasedPremises);
    } else if (domKey === 'companionPetsState') {
      domainsPreserved[domKey] = Boolean(systems.companions);
    } else if (domKey === 'maritimeSeafaringState') {
      domainsPreserved[domKey] = Boolean(systems.maritime);
    } else {
      domainsPreserved[domKey] = false;
    }
  }

  const v19Fidelity = {
    ...sourceFidelity,
    legacySourceVersion: Math.min(
      CANONICAL_SAVE_SCHEMA_VERSION,
      Math.max(1, Math.floor(finiteNumberOr(sourceFidelity.legacySourceVersion, CANONICAL_SAVE_SCHEMA_VERSION)))
    ),
    migratedFromLegacy: Boolean(sourceFidelity.migratedFromLegacy),
    v19DomainsPreserved: domainsPreserved,
    forbiddenAffinityNumbersScrubbed: true,
    migrationConflicts: Array.isArray(sourceFidelity.migrationConflicts)
      ? sourceFidelity.migrationConflicts.map(String)
      : [],
  };

  // Merge ALL unrecognized extensions namespaces from both slices + portabilityV1 pointer + hiddenFortune backup
  const mergedExtensions = {};
  if (isPlainObject(world.extensions)) {
    for (const [k, v] of Object.entries(world.extensions)) {
      mergedExtensions[k] = cloneDeep(v);
    }
  }
  if (isPlainObject(pass.extensions)) {
    for (const [k, v] of Object.entries(pass.extensions)) {
      if (k === '_inventorySystemMeta') continue;
      if (mergedExtensions[k] === undefined) {
        mergedExtensions[k] = cloneDeep(v);
      }
    }
  }

  // Build deterministic instanceIdMap from current inventory for idempotent future re-splits
  const instanceIdMap = isPlainObject(mergedExtensions.portabilityV1?.instanceIdMap)
    ? { ...mergedExtensions.portabilityV1.instanceIdMap }
    : {};
  const ordMap = new Map();
  for (const item of inventory) {
    const ord = ordMap.get(item.id) || 0;
    ordMap.set(item.id, ord + 1);
    if (typeof item.instanceId === 'string' && item.instanceId.trim()) {
      instanceIdMap[`${item.id}#${ord}`] = item.instanceId.trim();
    }
  }

  mergedExtensions._hiddenFortune = preserveHiddenFortune(pass.hiddenFortune, {
    profileId,
    passportId,
    worldSeed: world.worldSeed,
  });

  mergedExtensions.portabilityV1 = {
    ...(isPlainObject(mergedExtensions.portabilityV1) ? mergedExtensions.portabilityV1 : {}),
    storageFormatVersion: PORTABILITY_STORAGE_FORMAT_VERSION,
    profileId,
    passportId,
    passportRevision: Math.max(1, Math.floor(finiteNumberOr(pass.revision, 1))),
    worldId,
    worldRevision: Math.max(1, Math.floor(finiteNumberOr(world.revision, 1))),
    membershipId: membership?.membershipId || `mem_${passportId}_${worldId}`,
    commitId:
      world.transactionJournal?.lastCommitId ||
      mergedExtensions.portabilityV1?.commitId ||
      `cmp_${passportId}_${worldId}`,
    worldMode: world.worldMode || 'free_random',
    presetId: world.presetId ?? null,
    worldName: world.worldName || null,
    hubTopologyVersion: world.generation?.hubTopologyVersion ?? 1,
    rulesetHash: world.generation?.rulesetHash || 'ruleset_cinder_v20_legacy',
    gameplayManifestHash: world.generation?.gameplayManifestHash || 'manifest_cinder_v20_legacy',
    rarityPlanVersion: world.generation?.rarityPlanVersion ?? 1,
    lastCommittedReceiptSeq: pass.lastCommittedReceiptSeq ?? 0,
    appliedReceiptIds: Array.isArray(pass.appliedReceiptIds) ? [...pass.appliedReceiptIds] : [],
    instanceIdMap,
    trustDomain: pass.trustDomain || 'personal',
    createdAtUtc: pass.createdAtUtc || world.createdAtUtc || new Date().toISOString(),
  };

  const rawSlotId = nonEmptyStringOr(options.slotId ?? world.slotId, 'slot_1')
    .toLowerCase()
    .replace(/[^a-z0-9_/-]/g, '');
  const slotId = /^[a-z0-9][a-z0-9_/-]{0,63}$/.test(rawSlotId) ? rawSlotId : 'slot_1';
  const savedAtUtc = nonEmptyStringOr(
    options.savedAtUtc ?? world.updatedAtUtc ?? pass.updatedAtUtc,
    new Date().toISOString()
  );

  const passportChecksum =
    typeof pass.checksum === 'string' && /^[a-f0-9]{8,64}$/i.test(pass.checksum)
      ? pass.checksum
      : signSavePayload(pass).checksum;
  const worldChecksum =
    typeof world.checksum === 'string' && /^[a-f0-9]{8,64}$/i.test(world.checksum)
      ? world.checksum
      : signSavePayload(world).checksum;

  const envelopeCore = {
    contractVersion: CONTRACT_VERSION,
    schemaVersion: CANONICAL_SAVE_SCHEMA_VERSION,
    gameVersion: nonEmptyStringOr(options.gameVersion ?? world.gameVersion, '1.0.0-v20'),
    campaignId: nonEmptyStringOr(options.campaignId ?? world.campaignId, `camp_${worldId}`),
    slotId,
    revision: Math.max(
      0,
      Math.floor(
        finiteNumberOr(
          options.revision ?? Math.max(pass.revision ?? 1, world.revision ?? 1),
          1
        )
      )
    ),
    savedAtUtc,
    units: { ...CANONICAL_UNITS },
    world: {
      seed: nonEmptyStringOr(world.worldSeed ?? world.generation?.worldSeed, 'CINDER-7042-GORGE'),
      generatorVersion: Math.max(
        1,
        Math.floor(finiteNumberOr(world.generation?.generatorVersion, 1))
      ),
      regionId: nonEmptyStringOr(world.regionId ?? membership?.regionId, 'anchor_mill_gorge'),
      regionName: nonEmptyStringOr(world.regionName, '碎石水车峡谷驿'),
      difficultyId: nonEmptyStringOr(world.difficultyId, 'balanced'),
      worldDeltas,
    },
    character,
    party: Array.isArray(world.partySnapshot) ? cloneDeep(world.partySnapshot) : [],
    clock,
    systems,
    rngState: world.rngState !== undefined ? cloneDeep(world.rngState) : null,
    v19Fidelity,
    extensions: mergedExtensions,
    ...(profileId.startsWith('prof_') ? { profileId } : {}),
    ...(passportId.startsWith('pass_')
      ? {
          passportRef: {
            id: passportId,
            revision: Math.max(1, Math.floor(finiteNumberOr(pass.revision, 1))),
            checksum: passportChecksum,
            storageFormatVersion: 1,
          },
        }
      : {}),
    ...(worldId.startsWith('world_')
      ? {
          worldInstanceRef: {
            id: worldId,
            revision: Math.max(1, Math.floor(finiteNumberOr(world.revision, 1))),
            checksum: worldChecksum,
            storageFormatVersion: 1,
          },
        }
      : {}),
    dualSliceVersion: 1,
  };

  const signed = signSavePayload(envelopeCore);
  if (options.validate !== false) {
    const check = validateSaveEnvelope(signed, {
      minSchemaVersion: 19,
      maxSchemaVersion: CANONICAL_SAVE_SCHEMA_VERSION,
    });
    if (!check.ok) {
      throw new Error(
        `composeLegacyCompatibleEnvelope produced invalid SaveEnvelope: ${check.errors.map((e) => `${e.path}: ${e.code}`).join('; ')}`
      );
    }
  }
  return signed;
}
