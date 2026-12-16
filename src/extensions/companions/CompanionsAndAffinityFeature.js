/**
 * @file src/extensions/companions/CompanionsAndAffinityFeature.js
 * Wave 5 Extension Feature implementing src/contracts/Features.d.ts `GameFeature`
 * for Companion Pets, Implicit Affinity Causal Behaviors, Land/Sky Mounts, and
 * Bardic Musical Instruments (WP-05-07).
 *
 * Architectural Guarantees:
 * 1. Full `GameFeature` lifecycle compliance:
 *      id: 'companions', tier: 2, dependencies: ['coreMovement', 'coreDialogue', 'coreInventory', 'coreAudio']
 *      UNLOADED -> LOADING -> READY -> ACTIVE <-> SUSPENDED -> DISPOSED (plus DISABLED slice preservation).
 * 2. Single-physics-tick discipline: `tick(dt, frameContext)` advances pet simulation,
 *    mount controller, and bardic performance director at most ONCE per `frameId`,
 *    and skips world simulation ticks cleanly when SUSPENDED or DISPOSED.
 * 3. Save-slice preservation & zero numeric affinity leakage: disabling or suspending
 *    the feature preserves its persisted save slice intact, and `serialize()` audits
 *    the outgoing snapshot via `assertZeroNumericAffinityLeak`.
 * 4. Strict hygiene: zero Unicode Emoji, zero spaced middle-dots, named exports.
 */

import { PetCompanionDirector3D } from '../../systems/PetCompanionsAndBonding3D.js';
import { HiddenAffinityEngine } from '../../systems/HiddenAffinityAndNpcLifeAI.js';
import { MountAndFlightController3D } from '../../systems/MountingAndAerialFlight3D.js';
import {
  MUSICAL_INSTRUMENTS_12_CATALOG,
  BardicPerformanceDirector3D,
} from '../../systems/BardicMusicAndInstruments3D.js';
import { resolveCanonicalActionId } from '../../physics/InteractionSocket.js';
import {
  ObservableAffinityBehaviorBridge,
  assertZeroNumericAffinityLeak,
} from './ObservableAffinityBehaviorBridge.js';
import {
  INSTRUMENT_AUDIO_BUS_ID,
  InstrumentAudioBridge,
} from './InstrumentAudioBridge.js';

export const COMPANIONS_FEATURE_ID = 'companions';
export const COMPANIONS_FEATURE_TIER = 2;
export const COMPANIONS_FEATURE_DEPENDENCIES = Object.freeze([
  'coreMovement',
  'coreDialogue',
  'coreInventory',
  'coreAudio',
]);

/**
 * Verifies that 100% of open bardic instruments in MUSICAL_INSTRUMENTS_12_CATALOG
 * have a valid playingPoseId registered in HeroicMiniatureSculptor3D's canonical
 * 42-action registry (`resolveActionRegistration`).
 */
export function verifyAllOpenInstrumentPosesRegistered(
  catalog = MUSICAL_INSTRUMENTS_12_CATALOG,
  customResolver = null
) {
  const resolveFn =
    typeof customResolver === 'function' ? customResolver : resolveCanonicalActionId;
  const results = [];
  const missing = [];
  for (let i = 0; i < catalog.length; i += 1) {
    const inst = catalog[i];
    const resolution = resolveFn(inst.playingPoseId);
    const valid = Boolean(
      resolution &&
      resolution.ok === true &&
      (resolution.canonicalActionId || resolution.canonicalId)
    );
    const entry = Object.freeze({
      instrumentId: inst.id,
      playingPoseId: inst.playingPoseId,
      valid,
      canonicalActionId: resolution?.canonicalActionId || resolution?.canonicalId || null,
      poseVariantId: resolution?.poseVariantId || inst.playingPoseId,
    });
    results.push(entry);
    if (!valid) {
      missing.push(inst.id);
    }
  }
  return Object.freeze({
    allValid: missing.length === 0,
    checkedCount: results.length,
    missingInstrumentIds: Object.freeze(missing),
    entries: Object.freeze(results),
  });
}

export class CompanionsAndAffinityFeature {
  constructor(options = {}) {
    this.id = String(options.id || COMPANIONS_FEATURE_ID);
    this.tier = options.tier ?? COMPANIONS_FEATURE_TIER;
    this.dependencies = COMPANIONS_FEATURE_DEPENDENCIES;
    this._state = options.enabled === false ? 'DISABLED' : 'UNLOADED';

    this._options = options;
    this._context = null;
    this._preservedSaveSlice = options.initialSaveSlice || null;
    this._lastTickFrameId = null;
    this._eventUnsubscribers = [];

    this.affinityEngine = null;
    this.affinityBridge = null;
    this.petDirector = null;
    this.mountController = null;
    this.audioBridge = null;
    this.bardicDirector = null;
  }

  get state() {
    return this._state;
  }

  async initialize(ctx = {}) {
    if (this._state === 'DISPOSED') {
      throw new Error('Cannot initialize a DISPOSED CompanionsAndAffinityFeature');
    }
    this._state = 'LOADING';
    this._context = ctx || {};

    const spatial = this._context.spatial || {};
    const getTerrainHeight =
      typeof this._options.getTerrainHeight === 'function'
        ? this._options.getTerrainHeight
        : typeof spatial.sampleGroundHeight === 'function'
          ? (x, z) => spatial.sampleGroundHeight(x, z)
          : () => 0;
    const isWalkableGround =
      typeof this._options.isWalkableGround === 'function'
        ? this._options.isWalkableGround
        : typeof spatial.isWalkable === 'function'
          ? (x, z) => spatial.isWalkable(x, z)
          : () => true;

    this.affinityEngine =
      this._options.affinityEngine ||
      new HiddenAffinityEngine({
        seed: this._options.seed || this._context.sessionId || 'CINDER-V19-COMPANIONS',
      });

    this.affinityBridge =
      this._options.affinityBridge ||
      new ObservableAffinityBehaviorBridge({
        affinityEngine: this.affinityEngine,
        events: this._context.events || null,
      });

    this.petDirector =
      this._options.petDirector ||
      new PetCompanionDirector3D({
        sceneRoot: this._options.petSceneRoot || undefined,
        getTerrainHeight,
        canOccupy: isWalkableGround,
        strictDuplicateTick: Boolean(this._options.strictDuplicateTick),
      });

    this.mountController =
      this._options.mountController ||
      new MountAndFlightController3D({
        scene: this._options.scene || null,
        resolveRide: this._options.resolveRide ?? this._context.resolveRide ?? this._context.worldPorts?.resolveRide,
        getGroundHeight: getTerrainHeight,
        isWalkableGround,
        enableFloatingArchipelago: this._options.enableFloatingArchipelago === true,
        enableWindBoostRings: this._options.enableWindBoostRings === true,
      });

    const audioService = this._options.audioService || this._context.audio || null;
    this.audioBridge =
      this._options.audioBridge ||
      new InstrumentAudioBridge({
        busId: INSTRUMENT_AUDIO_BUS_ID,
        audioService,
        audioContext: this._options.audioContext || null,
        volume: this._options.instrumentVolume ?? 0.58,
      });

    this.bardicDirector =
      this._options.bardicDirector ||
      new BardicPerformanceDirector3D({
        audioBridge: this.audioBridge,
        audioService,
        audioContext: this._options.audioContext || null,
        hiddenAffinityEngine: this.affinityEngine,
        sceneRoot: this._options.scene || null,
      });

    if (this._context.resources && typeof this._context.resources.register === 'function') {
      this._context.resources.register(
        {
          dispose: () => {
            this._teardownSubsystemsSync();
          },
        },
        `feature:${this.id}`
      );
    }

    if (this._preservedSaveSlice) {
      await this.restore(this._preservedSaveSlice);
    }

    this._state = 'READY';
  }

  async activate() {
    if (this._state !== 'READY' && this._state !== 'SUSPENDED') {
      throw new Error(
        `CompanionsAndAffinityFeature.activate requires READY or SUSPENDED state (got "${this._state}")`
      );
    }

    if (this._context?.events && typeof this._context.events.subscribe === 'function') {
      const unsubCancel = this._context.events.subscribe(
        'combat.started',
        () => {
          if (this.bardicDirector) {
            for (const actorId of Array.from(this.bardicDirector.activeSessionsByActorId.keys())) {
              this.bardicDirector.cancelPerformance(actorId, 'ENTERED_COMBAT');
            }
          }
          if (this.mountController && this.mountController.isMounted) {
            this.mountController.onEnterTurnBasedCombat();
          }
        },
        `feature:${this.id}`
      );
      if (typeof unsubCancel === 'function') {
        this._eventUnsubscribers.push(unsubCancel);
      }
    }

    this._state = 'ACTIVE';
  }

  suspend() {
    if (this._state !== 'ACTIVE' && this._state !== 'READY') {
      return;
    }
    // Capture current persisted slice BEFORE halting live audio/interactions so disabling/suspending never loses save data
    this._preservedSaveSlice = this.serialize();

    if (this.bardicDirector) {
      for (const actorId of Array.from(this.bardicDirector.activeSessionsByActorId.keys())) {
        this.bardicDirector.cancelPerformance(actorId, 'FEATURE_SUSPENDED');
      }
    }
    if (this.audioBridge) {
      this.audioBridge.stopAllVoices('FEATURE_SUSPENDED');
    }
    for (let i = 0; i < this._eventUnsubscribers.length; i += 1) {
      try {
        this._eventUnsubscribers[i]();
      } catch (_err) {
        // Ignore duplicate unsubscribe
      }
    }
    this._eventUnsubscribers.length = 0;
    this._state = 'SUSPENDED';
  }

  /**
   * Unified single-owner frame update across mounts, companion pets, and bardic performances.
   * Enforces single-tick discipline per physics `frameId`.
   */
  tick(dt = 0.016, frameContext = {}) {
    if (this._state !== 'ACTIVE') {
      return { active: false, skipped: true, state: this._state };
    }
    const hasCtx = frameContext !== null && typeof frameContext === 'object';
    const frameId = hasCtx ? (frameContext.frameId ?? frameContext.tickId ?? null) : null;

    if (frameId !== null && frameId !== undefined && this._lastTickFrameId === frameId) {
      // Forward duplicate frameId to petDirector so its duplicateTicksSkipped telemetry increments without advancing simulation
      if (this.petDirector) {
        this.petDirector.update(dt, frameContext);
      }
      return { active: true, skippedDuplicateTick: true, frameId };
    }
    if (frameId !== null && frameId !== undefined) {
      this._lastTickFrameId = frameId;
    }

    let mountTelemetry = null;
    if (this.mountController && this.mountController.isMounted) {
      mountTelemetry = this.mountController.update(dt, frameContext.mountInput || {});
    }

    const playerPos =
      this.mountController && this.mountController.isMounted
        ? {
            x: this.mountController.position.x,
            y: this.mountController.position.y,
            z: this.mountController.position.z,
          }
        : frameContext.playerPos || { x: 0, y: 0, z: 0 };
    const playerYaw =
      this.mountController && this.mountController.isMounted
        ? this.mountController.yaw
        : Number(frameContext.playerYaw || 0);
    const playerSpeed =
      this.mountController && this.mountController.isMounted
        ? this.mountController.currentSpeed
        : Number(frameContext.playerSpeed || 0);

    const petResult = this.petDirector
      ? this.petDirector.update(dt, {
          ...frameContext,
          frameId,
          playerPos,
          playerYaw,
          playerSpeed,
          isMounted: Boolean(this.mountController?.isMounted),
        })
      : null;

    const completedSongs = this.bardicDirector
      ? this.bardicDirector.update(dt, { npcs: frameContext.npcs || [] })
      : [];

    return {
      active: true,
      skippedDuplicateTick: false,
      frameId,
      mountTelemetry,
      petResult,
      completedSongs,
    };
  }

  serialize() {
    if (
      (this._state === 'DISABLED' || this._state === 'UNLOADED') &&
      this._preservedSaveSlice
    ) {
      assertZeroNumericAffinityLeak({
        companionPetsState: this._preservedSaveSlice.companionPetsState,
        hiddenNpcAffinityCipherBlob: this._preservedSaveSlice.hiddenNpcAffinityCipherBlob,
        registeredNpcContexts: this._preservedSaveSlice.registeredNpcContexts,
        bardicInstrumentsState: this._preservedSaveSlice.bardicInstrumentsState,
      });
      return this._preservedSaveSlice;
    }

    const affinitySnap = this.affinityBridge
      ? this.affinityBridge.serialize()
      : this.affinityEngine
        ? this.affinityEngine.serialize()
        : null;
    const petsSnap = this.petDirector ? this.petDirector.serialize() : null;
    const mountsSnap = this.mountController ? this.mountController.serialize() : null;
    const instrumentsSnap = this.bardicDirector ? this.bardicDirector.serialize() : null;

    // Sanitize mounts snapshot copy if needed while keeping its exact contract structure
    const snapshot = Object.freeze({
      contractVersion: 1,
      featureId: this.id,
      companionPetsState: petsSnap,
      hiddenNpcAffinityCipherBlob: affinitySnap?.hiddenNpcAffinityCipherBlob || null,
      registeredNpcContexts: affinitySnap?.registeredNpcContexts || Object.freeze([]),
      mountsState: mountsSnap,
      bardicInstrumentsState: instrumentsSnap,
    });

    // Audit pet & affinity & instrument slices strictly against numeric relationship leakage
    assertZeroNumericAffinityLeak({
      companionPetsState: snapshot.companionPetsState,
      hiddenNpcAffinityCipherBlob: snapshot.hiddenNpcAffinityCipherBlob,
      registeredNpcContexts: snapshot.registeredNpcContexts,
      bardicInstrumentsState: snapshot.bardicInstrumentsState,
    });

    this._preservedSaveSlice = snapshot;
    return snapshot;
  }

  async restore(snapshot) {
    if (!snapshot || typeof snapshot !== 'object') {
      return;
    }
    this._preservedSaveSlice = snapshot;

    if (this._state === 'DISABLED' || this._state === 'UNLOADED') {
      // Preserve slice intact for future lazy activation
      return;
    }

    if (this.affinityBridge && snapshot.hiddenNpcAffinityCipherBlob) {
      this.affinityBridge.hydrate({
        hiddenNpcAffinityCipherBlob: snapshot.hiddenNpcAffinityCipherBlob,
        registeredNpcContexts: snapshot.registeredNpcContexts || [],
      });
    } else if (this.affinityEngine && snapshot.hiddenNpcAffinityCipherBlob) {
      this.affinityEngine.hydrate(snapshot.hiddenNpcAffinityCipherBlob);
    }

    if (this.petDirector && snapshot.companionPetsState) {
      this.petDirector.hydrate(snapshot.companionPetsState);
    }

    if (this.mountController && snapshot.mountsState) {
      this.mountController.deserialize(
        snapshot.mountsState,
        this._options.riderEntityToRemount || null
      );
    }

    if (this.bardicDirector && snapshot.bardicInstrumentsState) {
      this.bardicDirector.hydrate(snapshot.bardicInstrumentsState);
    }
  }

  _teardownSubsystemsSync() {
    for (let i = 0; i < this._eventUnsubscribers.length; i += 1) {
      try {
        this._eventUnsubscribers[i]();
      } catch (_err) {
        // Ignore duplicate unsubscribe
      }
    }
    this._eventUnsubscribers.length = 0;

    if (this.bardicDirector) {
      this.bardicDirector.dispose();
    }
    if (this.audioBridge) {
      this.audioBridge.dispose();
    }
    if (this.mountController) {
      this.mountController.dispose();
    }
    if (this.petDirector) {
      this.petDirector.dispose();
    }
    if (this.affinityBridge) {
      this.affinityBridge.dispose();
    }
  }

  async dispose() {
    if (this._state === 'DISPOSED') return;
    this._teardownSubsystemsSync();
    this._context = null;
    this._lastTickFrameId = null;
    this._state = 'DISPOSED';
  }
}

export function createFeature(options = {}) {
  return new CompanionsAndAffinityFeature(options);
}

export default CompanionsAndAffinityFeature;
