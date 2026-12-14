/**
 * @file src/save/SaveMigrationRegistry.js
 * WP-02-05 Step-by-Step Deterministic Save Migration Registry (V1 -> V19 -> V20).
 *
 * Guarantees:
 * - Pure, deterministic, step-by-step migration chain: V1 -> V2 -> ... -> V19 -> V20.
 * - Never mutates original input payloads (operates on deep clones).
 * - Read-only protection: unknown/unsupported versions, missing migrator steps,
 *   failing migrators, or invalid step increments return structured failures with
 *   `readOnlyProtected: true` and NEVER overwrite or mutate the original slot.
 * - Rejects future schema versions (> CANONICAL_SAVE_SCHEMA_VERSION, i.e. > 20) loudly
 *   with `FUTURE_SCHEMA_VERSION` and NEVER downgrade-overwrites.
 * - Preserves all 4 V19 fidelity marker domains (Appearance, Wardrobe, Maritime,
 *   Leased Premises), explicit 8-island & 4-vessel semantic mappings, dual-field
 *   conflict backups, unknown extensions, and legitimate falsy/empty states
 *   (`0`, `false`, `[]`, empty strings, `null` equipment slots).
 */

import {
  CANONICAL_SAVE_SCHEMA_VERSION,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
  validateSaveEnvelope,
} from '../contracts/validators.js';
import {
  adaptAllFourV19Domains,
  scrubForbiddenAffinityKeysDeep,
  signSavePayload,
  toCanonicalSaveEnvelope,
  validateSavePayloadSerializability,
  validateSaveSchemaVersion,
} from './LegacySaveAdapter.js';
import {
  setDefaultPortableMigrationRegistry,
  splitLegacyEnvelopeToDualSlice,
} from './PortableSaveMigration.js';

export { CANONICAL_SAVE_SCHEMA_VERSION };
export const MIN_MIGRATABLE_SCHEMA_VERSION = 1;

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function clonePayloadDeep(value) {
  if (typeof structuredClone === 'function') {
    return structuredClone(value);
  }
  return JSON.parse(JSON.stringify(value));
}

function makeMigrationFailure(code, message, extra = {}) {
  return {
    ok: false,
    code,
    errorCode: code,
    message,
    errorMessage: message,
    error: message,
    recoverable: false,
    readOnlyProtected: true,
    ...extra,
  };
}

function hasRecognizableSaveIdentity(raw) {
  if (!isPlainObject(raw)) return false;
  return Boolean(
    raw.seed ||
      raw.worldSeed ||
      raw.world?.seed ||
      raw.hero ||
      raw.character ||
      Array.isArray(raw.party) ||
      (raw.contractVersion === CONTRACT_VERSION && isPlainObject(raw.world))
  );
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

/**
 * Inspects a raw save payload's schema version without mutating it.
 */
export function inspectSaveVersion(rawPayload, options = {}) {
  const minVersion = options.minVersion ?? MIN_MIGRATABLE_SCHEMA_VERSION;
  const maxVersion = options.maxVersion ?? CANONICAL_SAVE_SCHEMA_VERSION;
  const check = validateSaveSchemaVersion(rawPayload, { minVersion, maxVersion });
  if (!check.ok) {
    return {
      ...check,
      readOnlyProtected: true,
    };
  }
  return {
    ok: true,
    sourceVersion: check.sourceVersion,
    unversionedLegacy: Boolean(check.unversionedLegacy),
    isCanonicalEnvelope: isCanonicalSaveEnvelopeShape(rawPayload),
  };
}

/* ============================================================================
 * BUILT-IN DETERMINISTIC STEP MIGRATORS (V1 -> V2 -> ... -> V19 -> V20)
 * Each step is a pure function advancing schemaVersion strictly by +1.
 * ========================================================================== */

function createEarlyLegacyStepMigrator(fromVer) {
  const nextVer = fromVer + 1;
  return function migrateEarlyStep(input) {
    const out = { ...input };
    if (out.worldSeed === undefined && typeof out.seed === 'string') {
      out.worldSeed = out.seed;
    } else if (out.seed === undefined && typeof out.worldSeed === 'string') {
      out.seed = out.worldSeed;
    }
    if (nextVer === 7) {
      if (out.savedAt === undefined) out.savedAt = Date.now();
      if (out.dayCount === undefined) out.dayCount = 1;
      if (out.timeOfDay === undefined) out.timeOfDay = 'golden_hour';
      if (out.currentRegionIdx === undefined) out.currentRegionIdx = 0;
      if (out.currentRegionName === undefined) {
        out.currentRegionName = out.regionName || '碎石水车峡谷驿';
      }
      if (out.gold === undefined && out.goldGp === undefined) out.gold = 180;
      if (out.mithrilOre === undefined) out.mithrilOre = 3;
      if (!Array.isArray(out.visitedLocations)) out.visitedLocations = ['anchor_mill_gorge'];
      if (!Array.isArray(out.defeatedEnemyIds)) {
        out.defeatedEnemyIds = Array.isArray(out.defeatedEnemies) ? [...out.defeatedEnemies] : [];
      }
      if (!Array.isArray(out.lootedChestIds)) {
        out.lootedChestIds = Array.isArray(out.lootedChests) ? [...out.lootedChests] : [];
      }
      if (!Array.isArray(out.deductionBoardExhibits)) {
        out.deductionBoardExhibits = Array.isArray(out.clues) ? [...out.clues] : [];
      }
    }
    out.version = nextVer;
    out.schemaVersion = nextVer;
    return out;
  };
}

function migrateV7ToV8(input) {
  return {
    ...input,
    difficultyMode: input.difficultyMode ?? 'balanced',
    version: 8,
    schemaVersion: 8,
  };
}

function migrateV8ToV9(input) {
  return {
    ...input,
    affixItems: Array.isArray(input.affixItems) ? input.affixItems : [],
    craftingMaterials: isPlainObject(input.craftingMaterials) ? input.craftingMaterials : {},
    version: 9,
    schemaVersion: 9,
  };
}

function migrateV9ToV10(input) {
  return {
    ...input,
    activeMealBuff: input.activeMealBuff ?? null,
    guildState: input.guildState ?? input.guildSystem ?? null,
    fishingCookingState: input.fishingCookingState ?? input.fishingCookingManager ?? null,
    tradeState: input.tradeState ?? input.tradeSystem ?? null,
    version: 10,
    schemaVersion: 10,
  };
}

function migrateV10ToV11(input) {
  return {
    ...input,
    labyrinthState: input.labyrinthState ?? input.labyrinthController ?? null,
    seasonWeatherState: input.seasonWeatherState ?? null,
    kingdomSettlementsState: input.kingdomSettlementsState ?? input.kingdomDirector ?? null,
    mountStableState: input.mountStableState ?? input.mountController ?? null,
    homesteadFarmingState: input.homesteadFarmingState ?? input.farmingSystem ?? null,
    logHorizonEncounterState: input.logHorizonEncounterState ?? input.encounterDirector ?? null,
    learnedOverskills: Array.isArray(input.learnedOverskills) ? input.learnedOverskills : [],
    version: 11,
    schemaVersion: 11,
  };
}

function createIntermediateStepMigrator(fromVer) {
  const nextVer = fromVer + 1;
  return function migrateIntermediateStep(input) {
    return {
      ...input,
      version: nextVer,
      schemaVersion: nextVer,
    };
  };
}

function migrateV15ToV16(input) {
  return {
    ...input,
    neutralEnclaveDiplomacyState:
      input.neutralEnclaveDiplomacyState ?? input.neutralDiplomacy ?? null,
    mountBondAndPackState: input.mountBondAndPackState ?? null,
    armorSetAwakeningState: input.armorSetAwakeningState ?? null,
    worldEvolutionState: input.worldEvolutionState ?? null,
    version: 16,
    schemaVersion: 16,
  };
}

function migrateV16ToV17(input) {
  return {
    ...input,
    version: 17,
    schemaVersion: 17,
  };
}

function migrateV17ToV18(input) {
  return {
    ...input,
    dungeonMeshiCulinaryState: input.dungeonMeshiCulinaryState ?? input.dungeonMeshiState ?? null,
    isekaiGuildAndAppraisalState: input.isekaiGuildAndAppraisalState ?? null,
    interconnectedSagaSnapshot: input.interconnectedSagaSnapshot ?? null,
    subterraneanLabyrinthState: input.subterraneanLabyrinthState ?? null,
    ecologyAndHomesteadV18: input.ecologyAndHomesteadV18 ?? null,
    version: 18,
    schemaVersion: 18,
  };
}

function migrateV18ToV19(input, ctx) {
  const scrubbedInput = scrubForbiddenAffinityKeysDeep(input);
  const heroCandidate =
    scrubbedInput.hero ??
    scrubbedInput.character ??
    (Array.isArray(scrubbedInput.party) ? scrubbedInput.party[0] : null) ??
    null;

  const adapted = adaptAllFourV19Domains(scrubbedInput, heroCandidate, {
    detectedSourceVersion: ctx.sourceVersion,
  });

  if (Array.isArray(adapted.v19Fidelity?.migrationConflicts)) {
    for (const conflict of adapted.v19Fidelity.migrationConflicts) {
      if (!ctx.conflicts.includes(conflict)) {
        ctx.conflicts.push(conflict);
      }
    }
  }

  return {
    ...scrubbedInput,
    version: 19,
    schemaVersion: 19,
    legacySourceVersion: ctx.sourceVersion,
    migratedFromLegacy: ctx.sourceVersion < 19,
    characterFaceMorphAndOrigin: adapted.characterFaceMorphAndOrigin,
    v19AppearanceSpec: adapted.v19AppearanceSpec,
    wardrobeFashionAndDyes: adapted.wardrobeFashionAndDyes,
    v19WardrobeState: adapted.v19WardrobeState,
    maritimeSeafaringState: adapted.maritimeSeafaringState,
    v19MaritimeState: adapted.v19MaritimeState,
    leasedPremisesAndStaff: adapted.leasedPremisesAndStaff,
    v19LeasedPremisesState: adapted.v19LeasedPremisesState,
    v19Fidelity: adapted.v19Fidelity,
    extensions: adapted.extensions,
  };
}

function migrateV19ToV20(input, ctx) {
  // Path A: Input is already a contract-shaped V19 SaveEnvelope
  if (isCanonicalSaveEnvelopeShape(input)) {
    const clean = {
      ...input,
      contractVersion: CONTRACT_VERSION,
      schemaVersion: 20,
      gameVersion:
        ctx.options.gameVersion ||
        (typeof input.gameVersion === 'string' && input.gameVersion.trim()
          ? input.gameVersion
          : '1.0.0-v20'),
      campaignId: ctx.options.campaignId || input.campaignId,
      slotId: (ctx.options.slotId || input.slotId || 'slot_1').toLowerCase(),
      revision:
        ctx.options.revision !== undefined ? ctx.options.revision : (input.revision ?? 1),
      units: { ...CANONICAL_UNITS },
      world: {
        ...input.world,
        worldDeltas: scrubForbiddenAffinityKeysDeep(input.world.worldDeltas || {}),
      },
      systems: scrubForbiddenAffinityKeysDeep(input.systems),
      extensions: scrubForbiddenAffinityKeysDeep(input.extensions || {}),
      v19Fidelity: {
        ...input.v19Fidelity,
        legacySourceVersion: Math.min(
          20,
          Math.max(1, Number(input.v19Fidelity.legacySourceVersion ?? ctx.sourceVersion ?? 19))
        ),
        migratedFromLegacy: ctx.sourceVersion < 20,
        forbiddenAffinityNumbersScrubbed: true,
        migrationConflicts: Array.from(
          new Set([
            ...(Array.isArray(input.v19Fidelity.migrationConflicts)
              ? input.v19Fidelity.migrationConflicts
              : []),
            ...ctx.conflicts,
          ])
        ),
      },
    };
    return signSavePayload(clean);
  }

  // Path B: Legacy V19 snapshot or main.js raw payload -> canonical V20 SaveEnvelope
  const scrubbed = scrubForbiddenAffinityKeysDeep(input);
  const envelope = toCanonicalSaveEnvelope(scrubbed, {
    schemaVersion: 20,
    gameVersion: ctx.options.gameVersion || '1.0.0-v20',
    campaignId: ctx.options.campaignId ?? scrubbed.campaignId,
    slotId: ctx.options.slotId ?? scrubbed.slotId,
    revision: ctx.options.revision ?? scrubbed.revision ?? 1,
    legacySourceVersion: ctx.sourceVersion,
    migratedFromLegacy: ctx.sourceVersion < 20,
    recomputeChecksum: true,
  });

  if (Array.isArray(envelope.v19Fidelity?.migrationConflicts)) {
    for (const conflict of envelope.v19Fidelity.migrationConflicts) {
      if (!ctx.conflicts.includes(conflict)) {
        ctx.conflicts.push(conflict);
      }
    }
    envelope.v19Fidelity.migrationConflicts = [...ctx.conflicts];
  }

  return signSavePayload(envelope);
}

function buildBuiltinMigrationEntries() {
  const entries = [];
  for (let v = 1; v <= 6; v += 1) {
    entries.push([v, createEarlyLegacyStepMigrator(v)]);
  }
  entries.push([7, migrateV7ToV8]);
  entries.push([8, migrateV8ToV9]);
  entries.push([9, migrateV9ToV10]);
  entries.push([10, migrateV10ToV11]);
  for (let v = 11; v <= 14; v += 1) {
    entries.push([v, createIntermediateStepMigrator(v)]);
  }
  entries.push([15, migrateV15ToV16]);
  entries.push([16, migrateV16ToV17]);
  entries.push([17, migrateV17ToV18]);
  entries.push([18, migrateV18ToV19]);
  entries.push([19, migrateV19ToV20]);
  return entries;
}

/* ============================================================================
 * SAVE MIGRATION REGISTRY CLASS
 * ========================================================================== */

export class SaveMigrationRegistry {
  constructor(options = {}) {
    this.targetVersion = Number.isInteger(options.targetVersion)
      ? options.targetVersion
      : CANONICAL_SAVE_SCHEMA_VERSION;
    this.minVersion = Number.isInteger(options.minVersion)
      ? options.minVersion
      : MIN_MIGRATABLE_SCHEMA_VERSION;
    this._migrations = new Map();
    this._dualSliceHooks = new Map();

    if (options.includeBuiltins !== false) {
      for (const [fromVer, fn] of buildBuiltinMigrationEntries()) {
        this._migrations.set(fromVer, fn);
      }
    }
  }

  /**
   * Registers a pure step migrator from `fromVersion` -> `fromVersion + 1`.
   */
  registerMigration(fromVersion, migratorFn) {
    if (!Number.isInteger(fromVersion) || fromVersion < this.minVersion) {
      throw new RangeError(
        `registerMigration requires an integer fromVersion >= ${this.minVersion}, received ${JSON.stringify(fromVersion)}`
      );
    }
    if (typeof migratorFn !== 'function') {
      throw new TypeError('registerMigration requires a migrator function');
    }
    this._migrations.set(fromVersion, migratorFn);
    return this;
  }

  unregisterMigration(fromVersion) {
    return this._migrations.delete(fromVersion);
  }

  hasMigration(fromVersion) {
    return this._migrations.has(fromVersion);
  }

  listRegisteredVersions() {
    return Array.from(this._migrations.keys()).sort((a, b) => a - b);
  }

  /**
   * Returns the ordered step sequence required to migrate `fromVersion` -> `targetVersion`,
   * or null if any intermediate migrator is missing.
   */
  getMigrationPath(fromVersion, targetVersion = this.targetVersion) {
    if (!Number.isInteger(fromVersion) || fromVersion < this.minVersion || fromVersion > targetVersion) {
      return null;
    }
    const steps = [];
    for (let v = fromVersion; v < targetVersion; v += 1) {
      if (!this._migrations.has(v)) {
        return null;
      }
      steps.push(v);
    }
    return steps;
  }

  /**
   * Executes step-by-step deterministic migration from V1..V19 -> V20 without mutating
   * `originalPayload`. Returns a structured result; on ANY failure returns
   * `{ ok: false, readOnlyProtected: true, code, ... }`.
   */
  migrateSaveEnvelope(originalPayload, options = {}) {
    const targetVersion = Number.isInteger(options.targetVersion)
      ? options.targetVersion
      : this.targetVersion;

    if (!isPlainObject(originalPayload)) {
      return makeMigrationFailure(
        'VALIDATION_FAILED',
        'Save payload must be a plain object'
      );
    }

    // 1. Pre-validate serializability (forbids Three.js, DOM, BigInt, Symbol, circular refs)
    const serialCheck = validateSavePayloadSerializability(originalPayload);
    if (!serialCheck.ok) {
      return makeMigrationFailure(
        serialCheck.code || 'VALIDATION_FAILED',
        serialCheck.message || 'Save payload is not serializable',
        { reason: serialCheck.reason, path: serialCheck.path }
      );
    }

    // 2. Inspect schema version (strictly rejects > targetVersion as FUTURE_SCHEMA_VERSION)
    const versionInfo = inspectSaveVersion(originalPayload, {
      minVersion: this.minVersion,
      maxVersion: targetVersion,
    });
    if (!versionInfo.ok) {
      return makeMigrationFailure(versionInfo.code, versionInfo.message, {
        detectedVersion: versionInfo.detectedVersion,
      });
    }

    if (!hasRecognizableSaveIdentity(originalPayload)) {
      return makeMigrationFailure(
        'VALIDATION_FAILED',
        'Save payload lacks recognizable campaign/world/character identity'
      );
    }

    const sourceVersion = versionInfo.sourceVersion;
    let current;
    try {
      current = clonePayloadDeep(originalPayload);
    } catch (err) {
      return makeMigrationFailure(
        'VALIDATION_FAILED',
        `Failed to clone save payload prior to migration: ${err?.message || String(err)}`
      );
    }

    // Ensure schemaVersion is explicitly set on the working copy for unversioned V1 payloads
    if (versionInfo.unversionedLegacy || current.schemaVersion === undefined) {
      current.schemaVersion = sourceVersion;
    }

    const ctx = {
      sourceVersion,
      targetVersion,
      unversionedLegacy: versionInfo.unversionedLegacy,
      appliedSteps: [],
      conflicts: Array.isArray(current.v19Fidelity?.migrationConflicts)
        ? current.v19Fidelity.migrationConflicts.map(String)
        : [],
      options,
    };

    // 3. Already at targetVersion (e.g. V20): validate strictly without destructive rewrite
    if (sourceVersion === targetVersion) {
      if (targetVersion === CANONICAL_SAVE_SCHEMA_VERSION) {
        const validation = validateSaveEnvelope(current, {
          minSchemaVersion: 19,
          maxSchemaVersion: targetVersion,
        });
        if (!validation.ok) {
          return makeMigrationFailure(
            'VALIDATION_FAILED',
            `SaveEnvelope V${targetVersion} validation failed: ${validation.errors.map((e) => `${e.path}: ${e.code}`).join('; ')}`,
            { sourceVersion, targetVersion, errors: validation.errors }
          );
        }
      }
      return {
        ok: true,
        envelope: current,
        sourceVersion,
        targetVersion,
        migratedFromLegacy: Boolean(current.v19Fidelity?.migratedFromLegacy),
        appliedSteps: [],
        conflicts: Array.isArray(current.v19Fidelity?.migrationConflicts)
          ? [...current.v19Fidelity.migrationConflicts]
          : [],
        readOnlyProtected: false,
      };
    }

    // 4. Execute step-by-step deterministic pipeline: sourceVersion -> ... -> targetVersion
    while (current.schemaVersion < targetVersion) {
      const stepFrom = current.schemaVersion;
      const migrator = this._migrations.get(stepFrom);

      if (typeof migrator !== 'function') {
        return makeMigrationFailure(
          'UNSUPPORTED_SAVE_VERSION',
          `No migrator registered for schemaVersion ${stepFrom} -> ${stepFrom + 1}; original save protected read-only`,
          {
            sourceVersion,
            targetVersion,
            failedAtVersion: stepFrom,
            appliedSteps: [...ctx.appliedSteps],
          }
        );
      }

      let next;
      try {
        next = migrator(current, ctx);
      } catch (err) {
        return makeMigrationFailure(
          err?.code || 'UNSUPPORTED_SAVE_VERSION',
          `Migration step V${stepFrom} -> V${stepFrom + 1} failed: ${err?.message || String(err)}`,
          {
            sourceVersion,
            targetVersion,
            failedAtVersion: stepFrom,
            appliedSteps: [...ctx.appliedSteps],
          }
        );
      }

      if (!isPlainObject(next) || next.schemaVersion !== stepFrom + 1) {
        return makeMigrationFailure(
          'INVALID_MIGRATION_STEP',
          `Migration step V${stepFrom} produced invalid schemaVersion ${JSON.stringify(next?.schemaVersion)} (expected ${stepFrom + 1})`,
          {
            sourceVersion,
            targetVersion,
            failedAtVersion: stepFrom,
            appliedSteps: [...ctx.appliedSteps],
          }
        );
      }

      ctx.appliedSteps.push(`${stepFrom}->${stepFrom + 1}`);
      current = next;
    }

    // 5. Final canonical contract validation at targetVersion === 20
    if (targetVersion === CANONICAL_SAVE_SCHEMA_VERSION) {
      const validation = validateSaveEnvelope(current, {
        minSchemaVersion: 19,
        maxSchemaVersion: targetVersion,
      });
      if (!validation.ok) {
        return makeMigrationFailure(
          'VALIDATION_FAILED',
          `Migrated V${targetVersion} SaveEnvelope failed contract validation: ${validation.errors.map((e) => `${e.path}: ${e.code}`).join('; ')}`,
          {
            sourceVersion,
            targetVersion,
            appliedSteps: [...ctx.appliedSteps],
            errors: validation.errors,
          }
        );
      }
    }

    return {
      ok: true,
      envelope: current,
      sourceVersion,
      targetVersion,
      migratedFromLegacy: sourceVersion < targetVersion,
      appliedSteps: [...ctx.appliedSteps],
      conflicts: Array.isArray(current.v19Fidelity?.migrationConflicts)
        ? [...current.v19Fidelity.migrationConflicts]
        : [...ctx.conflicts],
      readOnlyProtected: false,
    };
  }

  /* ------------------------------------------------------------------------
   * A8-03 ADDITIVE DUAL-SLICE MIGRATION HOOKS (100% BACKWARD COMPATIBLE)
   * ---------------------------------------------------------------------- */

  /**
   * Registers an additive pure hook executed after V1-V20 -> Dual-Slice splitting.
   * Hook receives `(splitBundle, ctx)` and may return an enriched `{ profilePatch,
   * passport, worldInstance, migrationReport }` bundle or `undefined` to keep as-is.
   */
  registerDualSliceHook(hookId, hookFn) {
    if (typeof hookId !== 'string' || hookId.trim().length === 0) {
      throw new TypeError('registerDualSliceHook requires a non-empty string hookId');
    }
    if (typeof hookFn !== 'function') {
      throw new TypeError('registerDualSliceHook requires a hook function');
    }
    this._dualSliceHooks.set(hookId.trim(), hookFn);
    return this;
  }

  unregisterDualSliceHook(hookId) {
    return this._dualSliceHooks.delete(String(hookId ?? '').trim());
  }

  hasDualSliceHook(hookId) {
    return this._dualSliceHooks.has(String(hookId ?? '').trim());
  }

  listDualSliceHooks() {
    return Array.from(this._dualSliceHooks.keys());
  }

  /**
   * Executes step-by-step V1-V20 migration followed by deterministic lossless
   * dual-slice splitting (`profilePatch`, `passport`, `worldInstance`, `migrationReport`)
   * and any registered additive dual-slice hooks. Never mutates `originalPayload`.
   */
  migrateToDualSlice(originalPayload, options = {}) {
    const migRes = this.migrateSaveEnvelope(originalPayload, options);
    if (!migRes.ok) {
      return makeMigrationFailure(migRes.code, migRes.message, {
        sourceVersion: migRes.sourceVersion,
        targetVersion: migRes.targetVersion,
        detectedVersion: migRes.detectedVersion,
        failedAtVersion: migRes.failedAtVersion,
        appliedSteps: migRes.appliedSteps,
        errors: migRes.errors,
        profilePatch: null,
        passport: null,
        worldInstance: null,
        migrationReport: {
          ok: false,
          code: migRes.code,
          message: migRes.message,
          readOnlyProtected: true,
        },
      });
    }

    let splitRes = splitLegacyEnvelopeToDualSlice(migRes.envelope, {
      ...options,
      sourceVersion: migRes.sourceVersion,
      appliedSteps: migRes.appliedSteps,
      migrationRegistry: this,
    });
    if (!splitRes.ok) {
      return makeMigrationFailure(splitRes.code, splitRes.message, {
        sourceVersion: migRes.sourceVersion,
        targetVersion: migRes.targetVersion,
        appliedSteps: migRes.appliedSteps,
        errors: splitRes.errors,
        profilePatch: null,
        passport: null,
        worldInstance: null,
        migrationReport: splitRes.migrationReport,
      });
    }

    const appliedHooks = [];
    for (const [hookId, hookFn] of this._dualSliceHooks.entries()) {
      try {
        const working = clonePayloadDeep({
          profilePatch: splitRes.profilePatch,
          passport: splitRes.passport,
          worldInstance: splitRes.worldInstance,
          migrationReport: splitRes.migrationReport,
        });
        const hookOut = hookFn(working, {
          sourceVersion: migRes.sourceVersion,
          targetVersion: migRes.targetVersion,
          appliedSteps: [...migRes.appliedSteps],
          options,
        });
        if (hookOut !== undefined) {
          if (
            !isPlainObject(hookOut) ||
            !isPlainObject(hookOut.passport) ||
            !isPlainObject(hookOut.worldInstance)
          ) {
            return makeMigrationFailure(
              'INVALID_DUAL_SLICE_HOOK',
              `Dual-slice hook "${hookId}" returned invalid bundle shape`,
              {
                sourceVersion: migRes.sourceVersion,
                failedHookId: hookId,
                appliedHooks: [...appliedHooks],
                profilePatch: null,
                passport: null,
                worldInstance: null,
              }
            );
          }
          splitRes = {
            ...splitRes,
            ...hookOut,
          };
        }
        appliedHooks.push(hookId);
      } catch (err) {
        return makeMigrationFailure(
          err?.code || 'DUAL_SLICE_HOOK_FAILED',
          `Dual-slice hook "${hookId}" failed: ${err?.message || String(err)}`,
          {
            sourceVersion: migRes.sourceVersion,
            failedHookId: hookId,
            appliedHooks: [...appliedHooks],
            profilePatch: null,
            passport: null,
            worldInstance: null,
          }
        );
      }
    }

    return {
      ...splitRes,
      sourceVersion: migRes.sourceVersion,
      targetVersion: migRes.targetVersion,
      migratedFromLegacy: migRes.migratedFromLegacy,
      appliedSteps: [...migRes.appliedSteps],
      appliedDualSliceHooks: appliedHooks,
      conflicts: [...migRes.conflicts],
      readOnlyProtected: false,
    };
  }
}

export function createSaveMigrationRegistry(options = {}) {
  return new SaveMigrationRegistry(options);
}

export const defaultSaveMigrationRegistry = new SaveMigrationRegistry({
  includeBuiltins: true,
});
setDefaultPortableMigrationRegistry(defaultSaveMigrationRegistry);

export function registerMigration(fromVersion, migratorFn) {
  return defaultSaveMigrationRegistry.registerMigration(fromVersion, migratorFn);
}

export function unregisterMigration(fromVersion) {
  return defaultSaveMigrationRegistry.unregisterMigration(fromVersion);
}

export function registerDualSliceHook(hookId, hookFn) {
  return defaultSaveMigrationRegistry.registerDualSliceHook(hookId, hookFn);
}

export function unregisterDualSliceHook(hookId) {
  return defaultSaveMigrationRegistry.unregisterDualSliceHook(hookId);
}

export function resetDefaultSaveMigrations() {
  defaultSaveMigrationRegistry._migrations.clear();
  defaultSaveMigrationRegistry._dualSliceHooks.clear();
  for (const [fromVer, fn] of buildBuiltinMigrationEntries()) {
    defaultSaveMigrationRegistry._migrations.set(fromVer, fn);
  }
  return defaultSaveMigrationRegistry;
}

export function migrateSaveEnvelope(originalPayload, options = {}) {
  const registry = options.registry instanceof SaveMigrationRegistry
    ? options.registry
    : defaultSaveMigrationRegistry;
  return registry.migrateSaveEnvelope(originalPayload, options);
}

export function migrateSaveToDualSlice(originalPayload, options = {}) {
  const registry = options.registry instanceof SaveMigrationRegistry
    ? options.registry
    : defaultSaveMigrationRegistry;
  return registry.migrateToDualSlice(originalPayload, options);
}
