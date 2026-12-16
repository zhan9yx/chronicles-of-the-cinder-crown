/**
 * @file src/app/SessionTransitionCoordinator.js
 * Atomic cross-session transition coordinator for New Campaign, Same-Seed Second Campaign,
 * Save Envelope Load Switching, and Return-to-Title flows.
 *
 * Architectural guarantees:
 * 1. Verify-First ("validate before teardown"):
 *    Save integrity, schema version, character/clock/system contracts, and spawn-point
 *    legality are validated on pure cloned data BEFORE touching the currently active
 *    WorldSession. Any failure leaves the active session 100% running and unmutated.
 * 2. Teardown-Before-Hydrate ("dispose old GPU before allocating new GPU"):
 *    Once pending pure data is validated, the old WorldSession is frozen and torn down
 *    completely via 14-step teardownWorldSession() BEFORE constructing and hydrating the
 *    new WorldSession's heavy 3D/GPU assets — preventing dual-world VRAM spikes.
 * 3. Zero Cross-Session World Reuse Cache:
 *    Strictly forbids world-by-seed state caching. Creating Character A, mutating wardrobe/
 *    goldGp/quests/NPCs/worldDeltas, returning to title, and creating Character B with the
 *    exact same world seed yields 100% clean, isolated domain and scene state.
 */

import {
  SUPPORTED_SAVE_ENVELOPE_VERSIONS,
  validateCharacterRecord,
  validateSaveEnvelope,
  validateTextHygiene,
  validateWorldClockState,
  validateWorldSession,
} from '../contracts/validators.js';
import { WorldSession, cloneSessionData } from './WorldSession.js';
import { teardownWorldSession } from './WorldSessionTeardown.js';

let NEXT_TRANSITION_SEQ = 1;
let NEXT_CAMPAIGN_SEQ = 1;
let NEXT_CHARACTER_SEQ = 1;

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

function isFiniteNumber(value) {
  return typeof value === 'number' && Number.isFinite(value);
}

/**
 * Validates spawn-point coordinates and optional pure-data world bounds before committing
 * a session transition.
 *
 * @param {object} spawnPos
 * @param {object} worldMeta
 * @param {object} [options]
 * @returns {{ ok: boolean, errors: Array<{ path: string, code: string, message: string }> }}
 */
export function validateSpawnPointLegality(spawnPos, worldMeta = {}, options = {}) {
  const errors = [];
  if (!isPlainObject(spawnPos)) {
    errors.push({
      path: 'spawnWorldPos',
      code: 'INVALID_SPAWN_POINT',
      message: 'spawnWorldPos must be an object with finite numeric x, y, z coordinates',
    });
    return { ok: false, errors };
  }

  const maxAbsCoord =
    isFiniteNumber(options.maxWorldAbsCoord) && options.maxWorldAbsCoord > 0
      ? options.maxWorldAbsCoord
      : 1_000_000;
  const minWorldY = isFiniteNumber(options.minWorldY) ? options.minWorldY : -10_000;
  const maxWorldY = isFiniteNumber(options.maxWorldY) ? options.maxWorldY : 100_000;

  for (const axis of ['x', 'y', 'z']) {
    const val = spawnPos[axis];
    if (!isFiniteNumber(val)) {
      errors.push({
        path: `spawnWorldPos.${axis}`,
        code: 'NON_FINITE_SPAWN_COORD',
        message: `spawnWorldPos.${axis} must be a finite number in meters`,
      });
    } else if (Math.abs(val) > maxAbsCoord) {
      errors.push({
        path: `spawnWorldPos.${axis}`,
        code: 'SPAWN_OUT_OF_WORLD_BOUNDS',
        message: `spawnWorldPos.${axis} (${val}) exceeds world coordinate bound (+/-${maxAbsCoord}m)`,
      });
    }
  }

  if (isFiniteNumber(spawnPos.y) && (spawnPos.y < minWorldY || spawnPos.y > maxWorldY)) {
    errors.push({
      path: 'spawnWorldPos.y',
      code: 'SPAWN_VERTICAL_OUT_OF_RANGE',
      message: `spawnWorldPos.y (${spawnPos.y}) is outside vertical safety range [${minWorldY}, ${maxWorldY}]`,
    });
  }

  if (errors.length === 0 && typeof options.validateSpawn === 'function') {
    const customCheck = options.validateSpawn(cloneSessionData(spawnPos), cloneSessionData(worldMeta));
    if (customCheck === false) {
      errors.push({
        path: 'spawnWorldPos',
        code: 'SPAWN_REJECTED_BY_VALIDATOR',
        message: 'Spawn location failed custom region/terrain legality validation',
      });
    } else if (isPlainObject(customCheck) && customCheck.ok === false) {
      errors.push({
        path: 'spawnWorldPos',
        code: isNonEmptyString(customCheck.code) ? customCheck.code : 'SPAWN_REJECTED_BY_VALIDATOR',
        message: isNonEmptyString(customCheck.message)
          ? customCheck.message
          : 'Spawn location failed custom legality validation',
      });
    }
  }

  return {
    ok: errors.length === 0,
    errors,
  };
}

/**
 * Normalizes a CharacterDraft or CharacterRecord into a pure cloned CharacterRecord
 * without masking missing mandatory identity, ability, bodyProfile, or appearanceMorph fields.
 *
 * @param {object} rawCharacter
 * @param {object} [defaults]
 * @returns {object}
 */
export function buildPureCharacterRecordFromDraft(rawCharacter, defaults = {}) {
  if (!isPlainObject(rawCharacter)) {
    return null;
  }
  const cloned = cloneSessionData(rawCharacter);

  if (!isNonEmptyString(cloned.id)) {
    cloned.id = isNonEmptyString(defaults.characterId)
      ? defaults.characterId
      : `char_${NEXT_CHARACTER_SEQ++}`;
  }
  if (cloned.level === undefined) {
    cloned.level =
      typeof defaults.startingLevel === 'number' && Number.isInteger(defaults.startingLevel)
        ? defaults.startingLevel
        : 1;
  }
  if (cloned.spawnWorldPos === undefined) {
    cloned.spawnWorldPos = isPlainObject(defaults.spawnWorldPos)
      ? cloneSessionData(defaults.spawnWorldPos)
      : { x: 0, y: 0, z: 0 };
  }
  if (cloned.goldGp === undefined && !('gold' in cloned) && !('balance' in cloned) && !('money' in cloned)) {
    cloned.goldGp =
      typeof defaults.startingGoldGp === 'number' && Number.isFinite(defaults.startingGoldGp)
        ? defaults.startingGoldGp
        : 0;
  }
  if (cloned.inventory === undefined) {
    cloned.inventory = Array.isArray(defaults.startingInventory)
      ? cloneSessionData(defaults.startingInventory)
      : [];
  }

  return cloned;
}

/**
 * Atomic coordinator governing transitions across TITLE_SCREEN (activeSession === null)
 * and isolated campaign WorldSession instances.
 */
export class SessionTransitionCoordinator {
  /**
   * @param {object} [options]
   * @param {import('../core/ResourceScope.js').ResourceScope | null} [options.parentResources=null]
   * @param {object | null} [options.sceneRoot=null]
   * @param {(session: WorldSession, pendingData: object) => Promise<void> | void} [options.hydrateWorld]
   * @param {(options: object) => WorldSession} [options.createSession]
   * @param {(envelopeOrJson: object | string) => object} [options.verifyIntegrity]
   * @param {(rawEnvelope: object) => Promise<object> | object} [options.migrateEnvelope]
   * @param {(spawnPos: object, worldMeta: object) => boolean | { ok: boolean, code?: string, message?: string }} [options.validateSpawn]
   * @param {(draftCharacter: object, draft: object) => object} [options.buildCharacterRecord]
   * @param {(session: WorldSession) => Promise<unknown>} [options.onSaveBeforeExit]
   * @param {boolean} [options.serializeConcurrent=false]
   * @param {number} [options.maxWorldAbsCoord=1000000]
   * @param {number} [options.minWorldY=-10000]
   * @param {number} [options.maxWorldY=100000]
   */
  constructor(options = {}) {
    this._parentResources = options.parentResources ?? null;
    this._sceneRoot = options.sceneRoot ?? null;
    this._hydrateWorld = typeof options.hydrateWorld === 'function' ? options.hydrateWorld : null;
    this._createSession =
      typeof options.createSession === 'function'
        ? options.createSession
        : (sessionOpts) => new WorldSession(sessionOpts);
    this._verifyIntegrity =
      typeof options.verifyIntegrity === 'function' ? options.verifyIntegrity : null;
    this._migrateEnvelope =
      typeof options.migrateEnvelope === 'function' ? options.migrateEnvelope : null;
    this._validateTerrain = options.validateTerrain;
    this._validateSpawn =
      typeof options.validateSpawn === 'function' ? options.validateSpawn : null;
    this._buildCharacterRecord =
      typeof options.buildCharacterRecord === 'function' ? options.buildCharacterRecord : null;
    this._onSaveBeforeExit =
      typeof options.onSaveBeforeExit === 'function' ? options.onSaveBeforeExit : null;
    this._serializeConcurrent = Boolean(options.serializeConcurrent);

    this._spawnBounds = {
      maxWorldAbsCoord: options.maxWorldAbsCoord,
      minWorldY: options.minWorldY,
      maxWorldY: options.maxWorldY,
    };

    /** @type {WorldSession | null} */
    this._activeSession = null;
    /** @type {string | null} */
    this._activeTransitionId = null;
    /** @type {string | null} */
    this._inFlightDedupeKey = null;
    /** @type {Promise<object> | null} */
    this._inFlightPromise = null;

    this._committedTransitions = 0;
    this._liveGpuWorldCount = 0;
    this._peakConcurrentGpuWorlds = 0;
    /** @type {Set<(event: object) => void>} */
    this._listeners = new Set();
    this._disposed = false;
  }

  get activeSession() {
    return this._activeSession;
  }

  get activeTransitionId() {
    return this._activeTransitionId;
  }

  get isAtTitleScreen() {
    return this._activeSession === null;
  }

  get committedTransitionCount() {
    return this._committedTransitions;
  }

  get liveGpuWorldCount() {
    return this._liveGpuWorldCount;
  }

  get peakConcurrentGpuWorlds() {
    return this._peakConcurrentGpuWorlds;
  }

  onSessionChange(listener) {
    if (typeof listener !== 'function') {
      throw new TypeError('onSessionChange requires a listener function');
    }
    this._listeners.add(listener);
    let active = true;
    return () => {
      if (!active) return;
      active = false;
      this._listeners.delete(listener);
    };
  }

  _emitSessionChange(nextSession, previousSession, reason, transitionId) {
    const payload = Object.freeze({
      transitionId,
      reason,
      nextSessionId: nextSession ? nextSession.id : null,
      previousSessionId: previousSession ? previousSession.id : null,
      nextSession,
      previousSession,
    });
    for (const listener of Array.from(this._listeners)) {
      try {
        listener(payload);
      } catch {
        // Isolate observer callback failures from transition state commit.
      }
    }
  }

  _makeFailure(transitionId, code, message, errors = []) {
    return Object.freeze({
      ok: false,
      transitionId,
      code,
      message,
      errors: Object.freeze([...errors]),
      session: null,
      activeSession: this._activeSession,
      teardownReport: null,
    });
  }

  async _executeSerializedOrExclusive(dedupeKey, runner, options = {}) {
    if (this._disposed) {
      return this._makeFailure(
        `tx_disposed_${NEXT_TRANSITION_SEQ++}`,
        'COORDINATOR_DISPOSED',
        'SessionTransitionCoordinator has been disposed'
      );
    }

    // Coalesce identical rapid double-clicks (e.g., rapid double-click on "New Game" with same draftId)
    if (
      this._inFlightPromise !== null &&
      isNonEmptyString(dedupeKey) &&
      this._inFlightDedupeKey === dedupeKey
    ) {
      return this._inFlightPromise;
    }

    if (this._inFlightPromise !== null) {
      if (!this._serializeConcurrent && options.queueIfBusy !== true) {
        return this._makeFailure(
          `tx_busy_${NEXT_TRANSITION_SEQ++}`,
          'TRANSITION_IN_PROGRESS',
          `Transition "${this._activeTransitionId}" is already in progress`
        );
      }
      try {
        await this._inFlightPromise;
      } catch {
        // Previous transition rejected; proceed safely in serialized queue mode.
      }
    }

    const transitionId = isNonEmptyString(options.transitionId)
      ? options.transitionId
      : `tx_${NEXT_TRANSITION_SEQ++}`;

    this._activeTransitionId = transitionId;
    this._inFlightDedupeKey = isNonEmptyString(dedupeKey) ? dedupeKey : null;

    const promise = (async () => {
      try {
        return await runner(transitionId);
      } finally {
        if (this._activeTransitionId === transitionId) {
          this._activeTransitionId = null;
          this._inFlightDedupeKey = null;
          this._inFlightPromise = null;
        }
      }
    })();

    this._inFlightPromise = promise;
    return promise;
  }

  async _commitValidatedSession(transitionId, reason, pendingData, options = {}) {
    if (options.signal?.aborted === true) {
      return this._makeFailure(
        transitionId,
        'TRANSITION_ABORTED',
        'Transition aborted prior to old session teardown'
      );
    }

    const previousSession = this._activeSession;
    let teardownReport = null;

    // Stage 2: Freeze & completely tear down the old WorldSession BEFORE allocating new GPU assets.
    if (previousSession) {
      const saveFn = options.saveFn ?? this._onSaveBeforeExit;
      if (options.saveBeforeSwitch === true && typeof saveFn === 'function') {
        await previousSession.trackSaveTransaction((txCtx) => saveFn(previousSession, txCtx));
      }

      this._activeSession = null;
      teardownReport = await teardownWorldSession(previousSession);
    }

    // Stage 3: Construct brand-new isolated WorldSession & hydrate 3D/GPU assets.
    const sessionFactory =
      typeof options.createSession === 'function' ? options.createSession : this._createSession;

    const newSession = sessionFactory({
      id: pendingData.sessionId,
      campaignId: pendingData.campaignId,
      worldSeed: pendingData.worldSeed,
      generatorVersion: pendingData.generatorVersion,
      regionId: pendingData.regionId,
      difficultyId: pendingData.difficultyId,
      parentResources: this._parentResources,
      sceneRoot: this._sceneRoot,
      playerRecord: pendingData.character,
      party: pendingData.party,
      clockState: pendingData.clock,
      domainState: pendingData.domainState,
      network: pendingData.network ?? null,
      autoActivate: false,
    });

    // Track live GPU world count to prove peakConcurrentGpuWorlds never exceeds 1
    this._liveGpuWorldCount += 1;
    if (this._liveGpuWorldCount > this._peakConcurrentGpuWorlds) {
      this._peakConcurrentGpuWorlds = this._liveGpuWorldCount;
    }
    let gpuLeaseCleaned = false;
    newSession.resources.onDispose(() => {
      if (!gpuLeaseCleaned) {
        gpuLeaseCleaned = true;
        this._liveGpuWorldCount = Math.max(0, this._liveGpuWorldCount - 1);
      }
    });

    const hydrateFn =
      typeof options.hydrateWorld === 'function' ? options.hydrateWorld : this._hydrateWorld;

    try {
      if (hydrateFn) {
        await hydrateFn(newSession, cloneSessionData(pendingData));
      }

      if (options.signal?.aborted === true) {
        await teardownWorldSession(newSession, { throwOnLeak: false });
        return this._makeFailure(
          transitionId,
          'TRANSITION_ABORTED',
          'Transition aborted during world hydration; new session was cleanly disposed'
        );
      }

      newSession.activate();

      const sessionValidation = validateWorldSession(newSession);
      if (!sessionValidation.ok) {
        await teardownWorldSession(newSession, { throwOnLeak: false });
        return this._makeFailure(
          transitionId,
          'INVALID_WORLD_SESSION',
          'Newly constructed WorldSession failed contract validation',
          sessionValidation.errors
        );
      }
    } catch (hydrationErr) {
      await teardownWorldSession(newSession, { throwOnLeak: false });
      return this._makeFailure(
        transitionId,
        'WORLD_HYDRATION_FAILED',
        hydrationErr instanceof Error ? hydrationErr.message : String(hydrationErr)
      );
    }

    this._activeSession = newSession;
    this._committedTransitions += 1;
    this._emitSessionChange(newSession, previousSession, reason, transitionId);

    return Object.freeze({
      ok: true,
      transitionId,
      code: 'OK',
      session: newSession,
      activeSession: newSession,
      previousSessionId: previousSession ? previousSession.id : null,
      teardownReport,
    });
  }

  /**
   * Starts a brand-new campaign session from a CampaignDraft (or new-game spec).
   *
   * Enforces:
   * - Pre-validation of seed, generatorVersion, CharacterRecord, and spawnWorldPos BEFORE
   *   touching any currently running WorldSession.
   * - Complete teardown of any previous session BEFORE hydrating the new session.
   * - Zero world-by-seed caching: starting Character B on the exact same seed as Character A
   *   allocates 100% isolated wardrobe, goldGp, quests, NPC mutations, and worldDeltas.
   *
   * @param {object} draft
   * @param {object} [options]
   */
  async startNewCampaign(draft, options = {}) {
    const dedupeKey = isPlainObject(draft) && isNonEmptyString(draft.draftId)
      ? `new:${draft.draftId}`
      : null;

    return this._executeSerializedOrExclusive(
      dedupeKey,
      async (transitionId) => {
        // Stage 1: Pure-data validation BEFORE touching this._activeSession
        if (!isPlainObject(draft)) {
          return this._makeFailure(
            transitionId,
            'INVALID_CAMPAIGN_DRAFT',
            'CampaignDraft must be a plain object'
          );
        }

        const errors = [];
        if (!isNonEmptyString(draft.seed)) {
          errors.push({
            path: 'seed',
            code: 'MISSING_WORLD_SEED',
            message: 'CampaignDraft.seed must be a non-empty string',
          });
        } else {
          errors.push(...validateTextHygiene(draft.seed, 'seed').errors);
        }

        const generatorVersion =
          draft.generatorVersion !== undefined ? draft.generatorVersion : 1;
        if (!Number.isInteger(generatorVersion) || generatorVersion < 1) {
          errors.push({
            path: 'generatorVersion',
            code: 'INVALID_GENERATOR_VERSION',
            message: 'CampaignDraft.generatorVersion must be a positive integer',
          });
        }

        const characterBuilder =
          options.buildCharacterRecord ??
          this._buildCharacterRecord ??
          ((charDraft) =>
            buildPureCharacterRecordFromDraft(charDraft, {
              spawnWorldPos: draft.spawnWorldPos,
              startingGoldGp: draft.startingGoldGp,
              startingInventory: draft.startingInventory,
              startingLevel: draft.startingLevel,
            }));

        const characterRecord = characterBuilder(draft.character, draft);
        const charValidation = validateCharacterRecord(characterRecord, 'character');
        if (!charValidation.ok) {
          errors.push(...charValidation.errors);
        }

        const regionId = isNonEmptyString(draft.regionId)
          ? draft.regionId
          : isNonEmptyString(draft.worldPresetId)
            ? draft.worldPresetId
            : 'region_starter';
        const difficultyId = isNonEmptyString(draft.difficultyId)
          ? draft.difficultyId
          : 'standard';

        errors.push(...validateTextHygiene({ regionId, difficultyId }, 'draft').errors);

        if (characterRecord) {
          const spawnCheck = validateSpawnPointLegality(
            characterRecord.spawnWorldPos,
            { seed: draft.seed, regionId, generatorVersion },
            {
              ...this._spawnBounds,
              validateSpawn: options.validateSpawn ?? this._validateSpawn,
            }
          );
          if (!spawnCheck.ok) {
            errors.push(...spawnCheck.errors);
          }
        }

        let validatedClock = null;
        if (draft.clock !== undefined && draft.clock !== null) {
          const clockCheck = validateWorldClockState(draft.clock, 'clock');
          if (!clockCheck.ok) {
            errors.push(...clockCheck.errors);
          } else {
            validatedClock = cloneSessionData(draft.clock);
          }
        }

        if (errors.length > 0) {
          return this._makeFailure(
            transitionId,
            'VALIDATION_FAILED',
            `New campaign validation failed with ${errors.length} error(s)`,
            errors
          );
        }

        const campaignId = isNonEmptyString(draft.campaignId)
          ? draft.campaignId.trim()
          : `camp_${NEXT_CAMPAIGN_SEQ++}`;

        // Construct strictly clean, zero-residue initial domain state
        const pendingData = {
          sessionId: isNonEmptyString(options.sessionId) ? options.sessionId : undefined,
          campaignId,
          worldSeed: draft.seed.trim(),
          generatorVersion,
          regionId,
          difficultyId,
          character: cloneSessionData(characterRecord),
          party: Array.isArray(draft.party) ? cloneSessionData(draft.party) : [],
          clock: validatedClock,
          network: options.network ?? null,
          domainState: {
            worldSeed: draft.seed.trim(),
            generatorVersion,
            regionId,
            difficultyId,
            goldGp: characterRecord.goldGp,
            inventory: cloneSessionData(characterRecord.inventory),
            wardrobe: isPlainObject(draft.initialWardrobe)
              ? cloneSessionData(draft.initialWardrobe)
              : { unlockedItems: [], equippedFashion: {}, dyes: {} },
            quests: isPlainObject(draft.initialQuests)
              ? cloneSessionData(draft.initialQuests)
              : { active: {}, completed: [], failed: [], flags: {} },
            npcMutations: {},
            worldDeltas: {},
            leasedPremises: {},
            maritime: {},
            companions: {},
            combat: {},
          },
        };

        return this._commitValidatedSession(transitionId, 'start_new_campaign', pendingData, options);
      },
      options
    );
  }

  /**
   * Atomically loads a campaign from a SaveEnvelope (or serialized JSON string).
   *
   * Verify-First protocol (Audit 3.3.9):
   * 1. Parse JSON & verify checksum/tamper report (if verifyIntegrity is configured).
   * 2. Reject future unrecognized schema versions read-only (FUTURE_SCHEMA_VERSION).
   * 3. Run pure migration (if migrateEnvelope is configured) on a deep clone.
   * 4. Validate canonical SaveEnvelope (character, party, clock, 8 systems, 8 V19 fidelity markers,
   *    serializability without Three.js/DOM leaks) via validateSaveEnvelope().
   * 5. Validate spawnWorldPos legality.
   * 6. ONLY after steps 1..5 pass: freeze & tear down old session, then construct & activate new session.
   *    If ANY check fails, the currently active session continues running 100% unharmed!
   *
   * @param {object | string} envelopeOrJson
   * @param {object} [options]
   */
  async loadCampaign(envelopeOrJson, options = {}) {
    return this._executeSerializedOrExclusive(
      options.idempotencyKey ?? null,
      async (transitionId) => {
        // 1. Parse JSON if string
        let rawEnvelope;
        if (typeof envelopeOrJson === 'string') {
          try {
            rawEnvelope = JSON.parse(envelopeOrJson);
          } catch (parseErr) {
            return this._makeFailure(
              transitionId,
              'CORRUPTED_JSON',
              `Failed to parse save JSON: ${parseErr.message}`
            );
          }
        } else if (isPlainObject(envelopeOrJson)) {
          rawEnvelope = envelopeOrJson;
        } else {
          return this._makeFailure(
            transitionId,
            'INVALID_ENVELOPE',
            'Save payload must be a SaveEnvelope object or JSON string'
          );
        }

        // 2. Verify integrity / checksum before migration or state destruction
        const verifyFn = options.verifyIntegrity ?? this._verifyIntegrity;
        if (typeof verifyFn === 'function') {
          const integrity = verifyFn(envelopeOrJson);
          if (
            isPlainObject(integrity) &&
            (integrity.validJson === false ||
              integrity.tamperDetected === true ||
              integrity.checksumVerified === false ||
              integrity.crc32Verified === false)
          ) {
            const code =
              integrity.validJson === false ? 'CORRUPTED_JSON' : 'CHECKSUM_MISMATCH';
            return this._makeFailure(
              transitionId,
              code,
              'Save integrity verification failed; active session preserved'
            );
          }
        }

        // 3. Read-only guard against unrecognized future schema versions
        const maxSupportedSchema =
          SUPPORTED_SAVE_ENVELOPE_VERSIONS[SUPPORTED_SAVE_ENVELOPE_VERSIONS.length - 1];
        if (
          typeof rawEnvelope.schemaVersion === 'number' &&
          rawEnvelope.schemaVersion > maxSupportedSchema
        ) {
          return this._makeFailure(
            transitionId,
            'FUTURE_SCHEMA_VERSION',
            `Save schemaVersion ${rawEnvelope.schemaVersion} exceeds max supported ${maxSupportedSchema}; refusing downgrade load`
          );
        }

        // Guard against runtime Three.js / DOM / function leaks BEFORE cloning so non-serializable leaks never slip past
        const preValidation = validateSaveEnvelope(rawEnvelope);
        const runtimeLeaks = preValidation.errors.filter(
          (e) =>
            e.code === 'NON_SERIALIZABLE' ||
            e.code === 'RUNTIME_OBJECT_LEAK' ||
            e.code === 'CIRCULAR_REFERENCE'
        );
        if (runtimeLeaks.length > 0) {
          return this._makeFailure(
            transitionId,
            'VALIDATION_FAILED',
            'SaveEnvelope contains non-serializable runtime leaks',
            runtimeLeaks
          );
        }

        // 4. Optional pure migration on cloned data
        let candidate = cloneSessionData(rawEnvelope);
        const migrateFn = options.migrateEnvelope ?? this._migrateEnvelope;
        if (typeof migrateFn === 'function') {
          try {
            candidate = await migrateFn(candidate);
          } catch (migErr) {
            return this._makeFailure(
              transitionId,
              'UNSUPPORTED_SAVE_VERSION',
              migErr instanceof Error ? migErr.message : String(migErr)
            );
          }
        }

        // 5. Canonical SaveEnvelope contract validation
        const envelopeValidation = validateSaveEnvelope(candidate);
        if (!envelopeValidation.ok) {
          const futureErr = envelopeValidation.errors.find(
            (e) => e.code === 'FUTURE_SCHEMA_VERSION'
          );
          return this._makeFailure(
            transitionId,
            futureErr ? 'FUTURE_SCHEMA_VERSION' : 'VALIDATION_FAILED',
            `SaveEnvelope validation failed with ${envelopeValidation.errors.length} error(s)`,
            envelopeValidation.errors
          );
        }

        // 6. Spawn-point legality check on pure data
        const spawnCheck = validateSpawnPointLegality(
          candidate.character.spawnWorldPos,
          candidate.world,
          {
            ...this._spawnBounds,
            validateSpawn: options.validateSpawn ?? this._validateSpawn,
          }
        );
        if (!spawnCheck.ok) {
          return this._makeFailure(
            transitionId,
            'INVALID_SPAWN_POINT',
            'Saved character spawnWorldPos failed legality check',
            spawnCheck.errors
          );
        }

        try {
          this._validateTerrain?.(candidate.world.seed,candidate.extensions?.tier0Services?.wonders);
        } catch (error) {
          return this._makeFailure(transitionId,'VALIDATION_FAILED',String(error));
        }

        // 7. Build isolated pending session snapshot
        const rawWorldDeltas = cloneSessionData(candidate.world.worldDeltas ?? {});
        const savedNpcMutations = isPlainObject(candidate.extensions?.npcMutations)
          ? cloneSessionData(candidate.extensions.npcMutations)
          : isPlainObject(rawWorldDeltas.npcMutations)
            ? cloneSessionData(rawWorldDeltas.npcMutations)
            : {};

        const pendingData = {
          sessionId: isNonEmptyString(options.sessionId) ? options.sessionId : undefined,
          campaignId: candidate.campaignId,
          slotId: candidate.slotId,
          revision: candidate.revision,
          worldSeed: candidate.world.seed,
          generatorVersion: candidate.world.generatorVersion,
          regionId: candidate.world.regionId,
          difficultyId: isNonEmptyString(candidate.world.difficultyId)
            ? candidate.world.difficultyId
            : 'standard',
          character: cloneSessionData(candidate.character),
          party: cloneSessionData(candidate.party),
          clock: cloneSessionData(candidate.clock),
          network: options.network ?? null,
          v19Fidelity: cloneSessionData(candidate.v19Fidelity),
          extensions: cloneSessionData(candidate.extensions),
          domainState: {
            worldSeed: candidate.world.seed,
            generatorVersion: candidate.world.generatorVersion,
            regionId: candidate.world.regionId,
            difficultyId: isNonEmptyString(candidate.world.difficultyId)
              ? candidate.world.difficultyId
              : 'standard',
            goldGp: candidate.character.goldGp,
            inventory: cloneSessionData(candidate.character.inventory),
            wardrobe: isPlainObject(candidate.systems.wardrobe)
              ? cloneSessionData(candidate.systems.wardrobe)
              : { unlockedItems: [], equippedFashion: {}, dyes: {} },
            quests: isPlainObject(candidate.systems.quests)
              ? cloneSessionData(candidate.systems.quests)
              : { active: {}, completed: [], failed: [], flags: {} },
            npcMutations: savedNpcMutations,
            worldDeltas: rawWorldDeltas,
            leasedPremises: isPlainObject(candidate.systems.leasedPremises)
              ? cloneSessionData(candidate.systems.leasedPremises)
              : {},
            maritime: isPlainObject(candidate.systems.maritime)
              ? cloneSessionData(candidate.systems.maritime)
              : {},
            companions: isPlainObject(candidate.systems.companions)
              ? cloneSessionData(candidate.systems.companions)
              : {},
            combat: isPlainObject(candidate.systems.combat)
              ? cloneSessionData(candidate.systems.combat)
              : {},
          },
        };

        return this._commitValidatedSession(transitionId, 'load_save_envelope', pendingData, options);
      },
      options
    );
  }

  /**
   * Alias matching Lifecycle.d.ts loadCampaignFromEnvelope naming.
   */
  loadFromEnvelope(envelopeOrJson, options = {}) {
    return this.loadCampaign(envelopeOrJson, options);
  }

  /**
   * Freezes and completely tears down the active WorldSession (if any) and transitions
   * cleanly back to TITLE_SCREEN (activeSession === null, 0 active world ticks).
   *
   * Supports optional pre-exit persistence (`saveBeforeExit: true`) protected by
   * the session's Save Transaction Barrier.
   *
   * @param {object} [options]
   * @param {boolean} [options.saveBeforeExit=false]
   * @param {(session: WorldSession, txCtx: object) => Promise<unknown>} [options.saveFn]
   */
  async returnToTitle(options = {}) {
    return this._executeSerializedOrExclusive(
      'return_to_title',
      async (transitionId) => {
        const previousSession = this._activeSession;
        if (!previousSession) {
          return Object.freeze({
            ok: true,
            transitionId,
            code: 'OK',
            session: null,
            activeSession: null,
            previousSessionId: null,
            teardownReport: null,
          });
        }

        const saveFn = options.saveFn ?? this._onSaveBeforeExit;
        if (options.saveBeforeExit === true && typeof saveFn === 'function') {
          await previousSession.trackSaveTransaction((txCtx) => saveFn(previousSession, txCtx));
        }

        this._activeSession = null;
        const teardownReport = await teardownWorldSession(previousSession);
        this._committedTransitions += 1;
        this._emitSessionChange(null, previousSession, 'return_to_title', transitionId);

        return Object.freeze({
          ok: true,
          transitionId,
          code: 'OK',
          session: null,
          activeSession: null,
          previousSessionId: previousSession.id,
          teardownReport,
        });
      },
      options
    );
  }

  /**
   * Tears down any active WorldSession and permanently disposes the coordinator.
   */
  async dispose() {
    if (this._disposed) return;
    if (this._activeSession) {
      const prev = this._activeSession;
      this._activeSession = null;
      await teardownWorldSession(prev, { throwOnLeak: false });
    }
    this._listeners.clear();
    this._disposed = true;
  }
}

export function createSessionTransitionCoordinator(options) {
  return new SessionTransitionCoordinator(options);
}
