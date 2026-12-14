/**
 * @file src/controllers/ApproachInteractController.js
 * WP-02-02 Unified Approach-Then-Interact State Machine.
 *
 * State machine aligned with src/contracts/Interaction.d.ts:
 *   Idle -> Reserve -> NavigateToApproach -> ValidateClearance
 *        -> AlignTween -> Active -> Release -> Idle
 *   (any interruption/failure transitions cleanly via Cancel -> Release -> Idle)
 *
 * Guarantees:
 * - Click on out-of-reach interactable navigates toward a reachable socket / stand point
 * - Upon arrival (and BEFORE firing interaction!), strictly re-verifies:
 *     1. Target existence, liveness, and revision
 *     2. Floor / domain compatibility
 *     3. Actual 3D Euclidean distance <= interactionRadius (+ epsilon)
 *     4. Reachability (`isReachable` hook / navProvider)
 *     5. Line-of-sight (`hasLineOfSight` / `SpatialWorldQuery.hasLineOfSight` / raycast)
 *     6. Optional clearance validation
 * - Emits ZERO interaction triggers for unreachable, wall-occluded, cliff-elevated,
 *   closed-door, disposed, or manually-cancelled targets
 * - Cancels immediately on manual WASD / gamepad override or target invalidation
 * - Deduplicates triggers via unique monotonic `interactionId`
 */

import { MOVEMENT_MODES } from './PlayerMovementController.js';
import { InteractionResolver } from './InteractionResolver.js';

export const INTERACTION_PHASES = Object.freeze({
  IDLE: 'Idle',
  RESERVE: 'Reserve',
  NAVIGATE_TO_APPROACH: 'NavigateToApproach',
  VALIDATE_CLEARANCE: 'ValidateClearance',
  ALIGN_TWEEN: 'AlignTween',
  ACTIVE: 'Active',
  RELEASE: 'Release',
  CANCEL: 'Cancel',
});

export const DEFAULT_INTERACTION_RADII = Object.freeze({
  pickup: 1.25,
  loot: 1.25,
  drop: 1.25,
  door: 1.4,
  chest: 1.4,
  loot_chest: 1.4,
  container: 1.4,
  workbench: 1.6,
  crafting: 1.6,
  forge: 1.6,
  cooking: 1.6,
  mount: 1.5,
  pet: 1.5,
  npc: 2.2,
  dialogue: 2.2,
  merchant: 2.2,
  shop: 2.2,
  trader: 2.2,
  default: 2.0,
});

function extractPosition(target) {
  if (!target || typeof target !== 'object') return null;
  const raw = typeof target.getPosition === 'function' ? target.getPosition() : target.position;
  if (!raw || !Number.isFinite(raw.x) || !Number.isFinite(raw.z)) return null;
  return {
    x: raw.x,
    y: Number.isFinite(raw.y) ? raw.y : 0,
    z: raw.z,
  };
}

function getTargetId(target) {
  if (typeof target === 'string') return target;
  if (!target || typeof target !== 'object') return null;
  return target.entityId ?? target.id ?? null;
}

function getTargetInteractionRadius(target) {
  if (!target || typeof target !== 'object') return DEFAULT_INTERACTION_RADII.default;
  if (Number.isFinite(target.interactionRadius) && target.interactionRadius > 0) {
    return target.interactionRadius;
  }
  if (Number.isFinite(target.interactRadius) && target.interactRadius > 0) {
    return target.interactRadius;
  }
  const kind = String(target.kind || target.category || '').toLowerCase();
  return DEFAULT_INTERACTION_RADII[kind] ?? DEFAULT_INTERACTION_RADII.default;
}

/**
 * Resolve world position for an InteractionSocket's `approachLocal` transform
 * (supports both SocketTransform `{ position }` and Mat4Tuple 16-element array).
 */
function resolveSocketApproachWorldPos(target, socket) {
  if (!socket) return null;
  if (socket.approachWorld && Number.isFinite(socket.approachWorld.x)) {
    return {
      x: socket.approachWorld.x,
      y: Number.isFinite(socket.approachWorld.y) ? socket.approachWorld.y : 0,
      z: socket.approachWorld.z,
    };
  }
  const basePos = extractPosition(target);
  if (!basePos) return null;

  let lx = 0;
  let ly = 0;
  let lz = 0;
  const local = socket.approachLocal;
  if (Array.isArray(local) && local.length >= 15) {
    lx = Number(local[12]) || 0;
    ly = Number(local[13]) || 0;
    lz = Number(local[14]) || 0;
  } else if (local && typeof local === 'object' && local.position) {
    lx = Number(local.position.x) || 0;
    ly = Number(local.position.y) || 0;
    lz = Number(local.position.z) || 0;
  } else {
    return null;
  }

  const yaw = Number.isFinite(target.yaw) ? target.yaw : 0;
  const cosY = Math.cos(yaw);
  const sinY = Math.sin(yaw);
  return {
    x: basePos.x + lx * cosY + lz * sinY,
    y: basePos.y + ly,
    z: basePos.z - lx * sinY + lz * cosY,
  };
}

/**
 * Approach-Then-Interact state machine controller.
 */
export class ApproachInteractController {
  constructor(options = {}) {
    if (!options.movementController) {
      throw new Error('ApproachInteractController requires a movementController instance');
    }

    this.movementController = options.movementController;
    this.spatialWorld = options.spatialWorld || options.movementController.spatialWorld || null;

    this._hasLineOfSightFn =
      typeof options.hasLineOfSight === 'function' ? options.hasLineOfSight : null;
    this._isReachableFn = typeof options.isReachable === 'function' ? options.isReachable : null;
    this._resolveTargetFn =
      typeof options.resolveTarget === 'function' ? options.resolveTarget : null;
    this._validateClearanceFn =
      typeof options.validateClearance === 'function' ? options.validateClearance : null;
    this._reserveSocketFn =
      typeof options.reserveSocket === 'function' ? options.reserveSocket : null;
    this._releaseSocketFn =
      typeof options.releaseSocket === 'function' ? options.releaseSocket : null;

    this._onInteract = typeof options.onInteract === 'function' ? options.onInteract : null;
    this._onCancel = typeof options.onCancel === 'function' ? options.onCancel : null;
    this._onPhaseChange =
      typeof options.onPhaseChange === 'function' ? options.onPhaseChange : null;

    this.interactionResolver =
      options.interactionResolver ||
      new InteractionResolver({
        hasLineOfSight: (from, to, target) => this._checkLineOfSight(from, to, target),
        isReachable: (actorPos, target) => {
          const tp = extractPosition(target);
          return tp ? this._checkReachable(actorPos, target, tp) : false;
        },
      });

    this.eyeHeightOffset = Number.isFinite(options.eyeHeightOffset) ? options.eyeHeightOffset : 1.2;
    this.distanceEpsilon = Number.isFinite(options.distanceEpsilon) ? options.distanceEpsilon : 0.08;
    this.maxVerticalDelta = Number.isFinite(options.maxVerticalDelta)
      ? options.maxVerticalDelta
      : 1.8;
    this.losLayerMask = options.losLayerMask;
    this.alignBeforeTrigger = Boolean(options.alignBeforeTrigger);
    this.defaultFacingTolerance = Number.isFinite(options.defaultFacingTolerance)
      ? options.defaultFacingTolerance
      : 0.22;
    this.defaultAlignDuration = Number.isFinite(options.defaultAlignDuration)
      ? options.defaultAlignDuration
      : 0.25;
    this.targetMoveReplanThreshold = Number.isFinite(options.targetMoveReplanThreshold)
      ? options.targetMoveReplanThreshold
      : 0.75;

    this.phase = INTERACTION_PHASES.IDLE;
    this._interactionSeq = 0;
    this._activeRequestSeq = 0;
    this._active = null;
    this._triggerCount = 0;
    this._triggeredIds = new Set();
    this._lastFailureReason = null;
    this._disposed = false;

    // Immediately cancel active approach when movementController cancels due to manual WASD/stick override
    this._unsubscribeMoveCancel =
      typeof this.movementController.subscribeCancel === 'function'
        ? this.movementController.subscribeCancel((info) => {
            if (!this._active) return;
            if (info?.reason === 'MANUAL_OVERRIDE') {
              this._cancelInternal('USER_CANCELLED', { cancelMovement: false });
            } else if (info?.reason === 'COMBAT_STARTED') {
              this._cancelInternal('COMBAT_INTERRUPTED', { cancelMovement: false });
            } else if (info?.reason === 'SESSION_CHANGED' || info?.reason === 'DISPOSED') {
              this._cancelInternal('SESSION_TEARDOWN', { cancelMovement: false });
            } else if (info?.reason === 'BLOCKED') {
              this._cancelInternal('UNREACHABLE', { cancelMovement: false });
            } else if (info?.reason === 'USER_CANCELLED') {
              this._cancelInternal('USER_CANCELLED', { cancelMovement: false });
            }
          })
        : null;
  }

  // ---- Accessors ----

  getPhase() {
    return this.phase;
  }

  isActive() {
    return this._active !== null;
  }

  isApproaching() {
    return (
      this.phase === INTERACTION_PHASES.NAVIGATE_TO_APPROACH ||
      this.phase === INTERACTION_PHASES.RESERVE ||
      this.phase === INTERACTION_PHASES.VALIDATE_CLEARANCE ||
      this.phase === INTERACTION_PHASES.ALIGN_TWEEN
    );
  }

  getActiveTarget() {
    return this._active ? this._active.target : null;
  }

  getTriggerCount() {
    return this._triggerCount;
  }

  getLastFailureReason() {
    return this._lastFailureReason;
  }

  /**
   * Resolve the deterministic unified `[F]` / Gamepad `[A]` focus target from candidates:
   *   1. Explicitly focused target
   *   2. Nearest / highest-scoring valid interactable (NPC/door/chest/workbench/etc.)
   *   3. Water/resource gather ONLY when actively facing & adjacent (zero rogue fishing fallback)
   */
  resolveUnifiedFocus(candidates = [], context = {}) {
    const actorPos = context.actorPos || this.movementController.getPosition();
    const actorYaw = Number.isFinite(context.actorYaw)
      ? context.actorYaw
      : typeof this.movementController.getYaw === 'function'
        ? this.movementController.getYaw()
        : 0;
    const actorFloorId = Number.isInteger(context.actorFloorId)
      ? context.actorFloorId
      : typeof this.movementController.getFloorId === 'function'
        ? this.movementController.getFloorId()
        : 0;
    const actorDomainId = Number.isInteger(context.actorDomainId)
      ? context.actorDomainId
      : typeof this.movementController.getDomainId === 'function'
        ? this.movementController.getDomainId()
        : 0;

    return this.interactionResolver.resolvePrimaryInteract(candidates, {
      ...context,
      actorPos,
      actorYaw,
      actorFloorId,
      actorDomainId,
    });
  }

  /**
   * Unified `[F]` / Gamepad `[A]` interact entry point: resolves focus target deterministically
   * and feeds it directly into `requestInteract(target)`. Never triggers rogue fishing fallback.
   */
  requestUnifiedInteract(candidates = [], context = {}, interactOptions = {}) {
    const resolved = this.resolveUnifiedFocus(candidates, context);
    if (!resolved.ok || !resolved.target) {
      return {
        ok: false,
        triggered: false,
        phase: this.phase,
        reason: resolved.reason || 'NO_VALID_INTERACTABLE',
        interactionId: null,
        resolved,
      };
    }
    const res = this.requestInteract(resolved.target, {
      ...interactOptions,
      resolvedTier: resolved.tier,
      prompt: resolved.prompt,
    });
    if (res && typeof res.then === 'function') {
      return res.then((r) => ({ ...r, resolved }));
    }
    return { ...res, resolved };
  }

  /**
   * Public verification check for target liveness, floor match, actual 3D distance,
   * reachability, line-of-sight, and clearance.
   */
  verifyInteractionEligibility(targetOrId, actorPosOverride = null, extra = {}) {
    const liveTarget = this._resolveLiveTarget(targetOrId, extra.expectedRevision);
    if (!liveTarget.ok) {
      return {
        ok: false,
        reason: liveTarget.reason,
        distance3D: Infinity,
        distanceXZ: Infinity,
        verticalDelta: Infinity,
        hasLineOfSight: false,
        isReachable: false,
        floorMatch: false,
        targetPosition: null,
      };
    }

    const target = liveTarget.target;
    const targetPos = extractPosition(target);
    if (!targetPos) {
      return {
        ok: false,
        reason: 'TARGET_INVALID',
        distance3D: Infinity,
        distanceXZ: Infinity,
        verticalDelta: Infinity,
        hasLineOfSight: false,
        isReachable: false,
        floorMatch: false,
        targetPosition: null,
      };
    }

    const actorPos = actorPosOverride || this.movementController.getPosition();
    const actorFloorId =
      typeof this.movementController.getFloorId === 'function'
        ? this.movementController.getFloorId()
        : null;
    const actorDomainId =
      typeof this.movementController.getDomainId === 'function'
        ? this.movementController.getDomainId()
        : null;

    // 1. Domain & Floor check
    if (
      Number.isInteger(target.domainId) &&
      Number.isInteger(actorDomainId) &&
      target.domainId !== actorDomainId
    ) {
      return {
        ok: false,
        reason: 'DOMAIN_MISMATCH',
        distance3D: Infinity,
        distanceXZ: Infinity,
        verticalDelta: Math.abs(targetPos.y - actorPos.y),
        hasLineOfSight: false,
        isReachable: false,
        floorMatch: false,
        targetPosition: targetPos,
      };
    }

    const floorMatch =
      !Number.isInteger(target.floorId) ||
      !Number.isInteger(actorFloorId) ||
      Boolean(target.allowCrossFloor) ||
      target.floorId === actorFloorId;

    const dx = targetPos.x - actorPos.x;
    const dy = targetPos.y - actorPos.y;
    const dz = targetPos.z - actorPos.z;
    const distanceXZ = Math.hypot(dx, dz);
    const distance3D = Math.hypot(dx, dy, dz);
    const verticalDelta = Math.abs(dy);
    const interactRadius = getTargetInteractionRadius(target);
    const surfaceRadius =
      Number.isFinite(target.surfaceRadius) && target.surfaceRadius > 0 ? target.surfaceRadius : 0;
    const effectiveDistance3D = Math.max(0, distance3D - surfaceRadius);

    if (!floorMatch) {
      return {
        ok: false,
        reason: 'FLOOR_MISMATCH',
        distance3D,
        distanceXZ,
        verticalDelta,
        hasLineOfSight: false,
        isReachable: false,
        floorMatch: false,
        targetPosition: targetPos,
      };
    }

    // 2. Actual 3D distance check (never ignores vertical Y separation!)
    const verticalLimit = Math.max(
      this.maxVerticalDelta,
      interactRadius + this.distanceEpsilon
    );
    if (effectiveDistance3D > interactRadius + this.distanceEpsilon || verticalDelta > verticalLimit) {
      return {
        ok: false,
        reason: 'OUT_OF_RANGE',
        distance3D,
        distanceXZ,
        verticalDelta,
        hasLineOfSight: false,
        isReachable: false,
        floorMatch: true,
        targetPosition: targetPos,
      };
    }

    // 3. Explicit reachability check (`isReachable`)
    const reachable = this._checkReachable(actorPos, target, targetPos);
    if (!reachable) {
      return {
        ok: false,
        reason: 'UNREACHABLE',
        distance3D,
        distanceXZ,
        verticalDelta,
        hasLineOfSight: false,
        isReachable: false,
        floorMatch: true,
        targetPosition: targetPos,
      };
    }

    // 4. Line-of-sight check (`hasLineOfSight`)
    const requiresLOS = target.requiresLineOfSight !== false;
    const losOk = requiresLOS ? this._checkLineOfSight(actorPos, targetPos, target) : true;
    if (!losOk) {
      return {
        ok: false,
        reason: 'LINE_OF_SIGHT_BLOCKED',
        distance3D,
        distanceXZ,
        verticalDelta,
        hasLineOfSight: false,
        isReachable: true,
        floorMatch: true,
        targetPosition: targetPos,
      };
    }

    // 5. Optional clearance validation
    if (this._validateClearanceFn && !this._validateClearanceFn(actorPos, target, extra.socket || null)) {
      return {
        ok: false,
        reason: 'CLEARANCE_BLOCKED',
        distance3D,
        distanceXZ,
        verticalDelta,
        hasLineOfSight: true,
        isReachable: true,
        floorMatch: true,
        targetPosition: targetPos,
      };
    }

    return {
      ok: true,
      reason: null,
      distance3D,
      distanceXZ,
      verticalDelta,
      hasLineOfSight: true,
      isReachable: true,
      floorMatch: true,
      targetPosition: targetPos,
    };
  }

  /**
   * Request interaction with `targetOrId`.
   * - If already within verified 3D reach + LOS + reachable, triggers cleanly
   * - Otherwise reserves an approach point/socket, navigates via `movementController`,
   *   and strictly re-verifies 3D distance + LOS + reachability upon arrival before triggering
   */
  requestInteract(targetOrId, options = {}) {
    if (this._disposed) {
      return { ok: false, triggered: false, phase: this.phase, reason: 'DISPOSED', interactionId: null };
    }

    // Cancel any previous approach cleanly before starting a new one
    if (this._active) {
      this._cancelInternal('SUPERSEDED', { cancelMovement: true });
    }

    const interactionId = options.interactionId || `interact_${++this._interactionSeq}`;
    const requestSeq = ++this._activeRequestSeq;

    const live = this._resolveLiveTarget(targetOrId, options.expectedRevision);
    if (!live.ok) {
      this._lastFailureReason = live.reason;
      this._emitCancel(live.reason, interactionId, targetOrId);
      return {
        ok: false,
        triggered: false,
        phase: INTERACTION_PHASES.IDLE,
        reason: live.reason,
        interactionId,
      };
    }

    const target = live.target;
    const targetId = getTargetId(target);
    const targetPos = extractPosition(target);
    if (!targetPos) {
      this._lastFailureReason = 'TARGET_INVALID';
      this._emitCancel('TARGET_INVALID', interactionId, target);
      return {
        ok: false,
        triggered: false,
        phase: INTERACTION_PHASES.IDLE,
        reason: 'TARGET_INVALID',
        interactionId,
      };
    }

    // Reject immediately if target explicitly flags itself unreachable
    if (target.reachable === false || target.isReachable === false) {
      this._lastFailureReason = 'UNREACHABLE';
      this._emitCancel('UNREACHABLE', interactionId, target);
      return {
        ok: false,
        triggered: false,
        phase: INTERACTION_PHASES.IDLE,
        reason: 'UNREACHABLE',
        interactionId,
      };
    }

    // Select & reserve an InteractionSocket if target exposes sockets
    const socketSelection = this._selectAndReserveSocket(target, options.socketId);
    if (!socketSelection.ok) {
      this._lastFailureReason = socketSelection.reason;
      this._emitCancel(socketSelection.reason, interactionId, target);
      return {
        ok: false,
        triggered: false,
        phase: INTERACTION_PHASES.IDLE,
        reason: socketSelection.reason,
        interactionId,
      };
    }

    const expectedRevision =
      Number.isFinite(options.expectedRevision)
        ? options.expectedRevision
        : Number.isFinite(target.revision)
          ? target.revision
          : null;

    this._active = {
      interactionId,
      requestSeq,
      targetId,
      targetRef: target,
      target,
      expectedRevision,
      socket: socketSelection.socket,
      reservation: socketSelection.reservation,
      approachPoint: null,
      lastTargetPos: { x: targetPos.x, y: targetPos.y, z: targetPos.z },
      pathArrived: false,
      pathPending: false,
      alignElapsed: 0,
      alignRequired:
        options.alignBeforeTrigger !== undefined
          ? Boolean(options.alignBeforeTrigger)
          : this.alignBeforeTrigger ||
            Number.isFinite(target.requiredFacing) ||
            (Number.isFinite(socketSelection.socket?.alignDuration) &&
              socketSelection.socket.alignDuration > 0),
      options,
    };

    // Fast path: check if actor is ALREADY within verified 3D reach + LOS + reachability
    const immediateCheck = this.verifyInteractionEligibility(target, null, {
      expectedRevision,
      socket: socketSelection.socket,
    });
    if (immediateCheck.ok) {
      if (this._active.alignRequired) {
        this._setPhase(INTERACTION_PHASES.ALIGN_TWEEN, { interactionId, target });
        return {
          ok: true,
          triggered: false,
          phase: this.phase,
          reason: null,
          interactionId,
        };
      }
      const triggered = this._triggerInteractionOnce(immediateCheck);
      return {
        ok: triggered,
        triggered,
        phase: this.phase,
        reason: triggered ? null : this._lastFailureReason,
        interactionId,
      };
    }

    // If blocked purely by domain/floor mismatch with no cross-floor traversal, fail fast
    if (immediateCheck.reason === 'DOMAIN_MISMATCH' || immediateCheck.reason === 'ENTITY_DISPOSED') {
      this._cancelInternal(immediateCheck.reason, { cancelMovement: false });
      return {
        ok: false,
        triggered: false,
        phase: INTERACTION_PHASES.IDLE,
        reason: immediateCheck.reason,
        interactionId,
      };
    }

    // Otherwise navigate toward approach point
    const approachPoint = this._computeApproachPoint(target, targetPos, socketSelection.socket);
    this._active.approachPoint = approachPoint;
    this._active.pathPending = true;
    this._setPhase(INTERACTION_PHASES.NAVIGATE_TO_APPROACH, {
      interactionId,
      target,
      approachPoint,
    });

    const moveRes = this.movementController.requestMoveTo(approachPoint, {
      mode: MOVEMENT_MODES.APPROACH,
      // Strict reachability: do NOT silently treat clamped/unreachable boundary as reachable!
      allowClampToBoundary: options.allowPartialApproach === true,
      speed: options.approachSpeed,
      onArrive: () => {
        if (!this._active || this._active.requestSeq !== requestSeq) return;
        this._active.pathArrived = true;
        this._active.pathPending = false;
        this._handleArrival(requestSeq);
      },
      onCancel: (reason) => {
        if (!this._active || this._active.requestSeq !== requestSeq) return;
        const mapped =
          reason === 'MANUAL_OVERRIDE'
            ? 'USER_CANCELLED'
            : reason === 'BLOCKED'
              ? 'UNREACHABLE'
              : reason || 'USER_CANCELLED';
        this._cancelInternal(mapped, { cancelMovement: false });
      },
    });

    const handleMoveResult = (res) => {
      // Stale approach request cancelled before path resolved
      if (!this._active || this._active.requestSeq !== requestSeq) {
        return {
          ok: false,
          triggered: false,
          phase: this.phase,
          reason: 'USER_CANCELLED',
          interactionId,
        };
      }
      this._active.pathPending = false;
      if (!res || !res.accepted) {
        const failReason = res?.stale ? 'USER_CANCELLED' : res?.reason || 'UNREACHABLE';
        this._cancelInternal(failReason, { cancelMovement: false });
        return {
          ok: false,
          triggered: false,
          phase: INTERACTION_PHASES.IDLE,
          reason: failReason,
          interactionId,
        };
      }
      return {
        ok: true,
        triggered: false,
        phase: this.phase,
        reason: null,
        interactionId,
        approachPoint,
      };
    };

    if (moveRes && typeof moveRes.then === 'function') {
      return moveRes.then(handleMoveResult);
    }
    return handleMoveResult(moveRes);
  }

  /**
   * Advance the approach-then-interact state machine by `dt` seconds.
   */
  update(dt = 1 / 60) {
    if (this._disposed || !this._active) {
      return { phase: this.phase, active: false, triggered: false };
    }

    const active = this._active;

    // 1. Immediate cancellation on manual WASD / gamepad override
    if (
      (typeof this.movementController.hasManualInput === 'function' &&
        this.movementController.hasManualInput()) ||
      (typeof this.movementController.getMode === 'function' &&
        this.movementController.getMode() === MOVEMENT_MODES.WASD)
    ) {
      this._cancelInternal('USER_CANCELLED', { cancelMovement: true });
      return { phase: this.phase, active: false, triggered: false, reason: 'USER_CANCELLED' };
    }

    // 2. Continuous target liveness / invalidation verification
    const live = this._resolveLiveTarget(
      active.targetId != null && this._resolveTargetFn ? active.targetId : active.targetRef,
      active.expectedRevision
    );
    if (!live.ok) {
      this._cancelInternal(live.reason, { cancelMovement: true });
      return { phase: this.phase, active: false, triggered: false, reason: live.reason };
    }
    active.target = live.target;

    const livePos = extractPosition(live.target);
    if (!livePos) {
      this._cancelInternal('TARGET_INVALID', { cancelMovement: true });
      return { phase: this.phase, active: false, triggered: false, reason: 'TARGET_INVALID' };
    }

    // 3. Handle navigation progress / arrival
    if (this.phase === INTERACTION_PHASES.NAVIGATE_TO_APPROACH) {
      // Check if moving target drifted significantly while approaching (re-plan cleanly)
      const drift = Math.hypot(
        livePos.x - active.lastTargetPos.x,
        livePos.y - active.lastTargetPos.y,
        livePos.z - active.lastTargetPos.z
      );
      if (drift >= this.targetMoveReplanThreshold && !active.pathPending) {
        active.lastTargetPos.x = livePos.x;
        active.lastTargetPos.y = livePos.y;
        active.lastTargetPos.z = livePos.z;
        const nextApproach = this._computeApproachPoint(live.target, livePos, active.socket);
        active.approachPoint = nextApproach;
        const reqSeq = active.requestSeq;
        const replan = this.movementController.requestMoveTo(nextApproach, {
          mode: MOVEMENT_MODES.APPROACH,
          allowClampToBoundary: active.options.allowPartialApproach === true,
          onArrive: () => {
            if (!this._active || this._active.requestSeq !== reqSeq) return;
            this._active.pathArrived = true;
            this._handleArrival(reqSeq);
          },
          onCancel: (reason) => {
            if (!this._active || this._active.requestSeq !== reqSeq) return;
            if (reason === 'SUPERSEDED') return;
            this._cancelInternal(reason === 'MANUAL_OVERRIDE' ? 'USER_CANCELLED' : 'UNREACHABLE', {
              cancelMovement: false,
            });
          },
        });
        if (replan && typeof replan.then !== 'function' && !replan.accepted) {
          this._cancelInternal(replan.reason || 'UNREACHABLE', { cancelMovement: false });
          return { phase: this.phase, active: false, triggered: false, reason: this._lastFailureReason };
        }
      }

      // Check if path finished arriving
      if (
        active.pathArrived ||
        (!active.pathPending && !this.movementController.isPathActive())
      ) {
        const res = this._handleArrival(active.requestSeq);
        return {
          phase: this.phase,
          active: this._active !== null,
          triggered: Boolean(res?.triggered),
          reason: res?.reason || null,
        };
      }
    }

    // 4. Handle optional facing alignment tween before firing interaction
    if (this.phase === INTERACTION_PHASES.ALIGN_TWEEN) {
      const clampedDt = Number.isFinite(dt) && dt > 0 ? Math.min(0.1, dt) : 1 / 60;
      active.alignElapsed += clampedDt;
      const facingErr =
        typeof this.movementController.facePoint === 'function'
          ? this.movementController.facePoint(livePos, clampedDt)
          : 0;
      const tol = Number.isFinite(active.socket?.facingTolerance)
        ? active.socket.facingTolerance
        : this.defaultFacingTolerance;
      const maxDur = Number.isFinite(active.socket?.alignDuration)
        ? active.socket.alignDuration
        : this.defaultAlignDuration;

      if (facingErr <= tol || active.alignElapsed >= maxDur) {
        // Final pre-trigger re-verification of 3D distance + LOS + reachability!
        const check = this.verifyInteractionEligibility(live.target, null, {
          expectedRevision: active.expectedRevision,
          socket: active.socket,
        });
        if (!check.ok) {
          this._cancelInternal(check.reason, { cancelMovement: true });
          return { phase: this.phase, active: false, triggered: false, reason: check.reason };
        }
        const triggered = this._triggerInteractionOnce(check);
        return { phase: this.phase, active: false, triggered, reason: triggered ? null : this._lastFailureReason };
      }
    }

    return { phase: this.phase, active: this._active !== null, triggered: false };
  }

  /**
   * Explicitly cancel any active approach/interaction cleanly.
   */
  cancel(reason = 'USER_CANCELLED') {
    if (!this._active) return false;
    this._cancelInternal(reason, { cancelMovement: true });
    return true;
  }

  dispose() {
    if (this._disposed) return;
    if (this._active) {
      this._cancelInternal('SESSION_TEARDOWN', { cancelMovement: true });
    }
    this._disposed = true;
    if (this._unsubscribeMoveCancel) {
      this._unsubscribeMoveCancel();
      this._unsubscribeMoveCancel = null;
    }
  }

  // ---- Internal Helpers ----

  _handleArrival(requestSeq) {
    if (!this._active || this._active.requestSeq !== requestSeq) {
      return { triggered: false, reason: 'STALE' };
    }
    const active = this._active;

    // Never trigger if manual input overrode during arrival frame
    if (
      typeof this.movementController.hasManualInput === 'function' &&
      this.movementController.hasManualInput()
    ) {
      this._cancelInternal('USER_CANCELLED', { cancelMovement: true });
      return { triggered: false, reason: 'USER_CANCELLED' };
    }

    this._setPhase(INTERACTION_PHASES.VALIDATE_CLEARANCE, {
      interactionId: active.interactionId,
      target: active.target,
    });

    // CRITICAL: Re-verify target liveness + actual 3D distance + reachability + LOS upon arrival!
    const targetQuery =
      active.targetId != null && this._resolveTargetFn ? active.targetId : active.targetRef;
    const verification = this.verifyInteractionEligibility(targetQuery, null, {
      expectedRevision: active.expectedRevision,
      socket: active.socket,
    });

    if (!verification.ok) {
      this._cancelInternal(verification.reason, { cancelMovement: false });
      return { triggered: false, reason: verification.reason };
    }

    if (active.alignRequired) {
      this._setPhase(INTERACTION_PHASES.ALIGN_TWEEN, {
        interactionId: active.interactionId,
        target: active.target,
      });
      return { triggered: false, reason: null };
    }

    const triggered = this._triggerInteractionOnce(verification);
    return { triggered, reason: triggered ? null : this._lastFailureReason };
  }

  _triggerInteractionOnce(verification) {
    if (!this._active) return false;
    const active = this._active;

    // Idempotency guard: each interactionId can fire at most ONCE
    if (this._triggeredIds.has(active.interactionId)) {
      return false;
    }

    if (typeof this.movementController.facePoint === 'function' && verification.targetPosition) {
      this.movementController.facePoint(verification.targetPosition, 1 / 60);
    }

    this._triggeredIds.add(active.interactionId);
    this._triggerCount += 1;
    this._lastFailureReason = null;

    this._setPhase(INTERACTION_PHASES.ACTIVE, {
      interactionId: active.interactionId,
      target: active.target,
    });

    const payload = {
      interactionId: active.interactionId,
      target: active.target,
      targetId: active.targetId,
      socket: active.socket,
      actorPosition: this.movementController.getPosition(),
      targetPosition: verification.targetPosition,
      distance3D: verification.distance3D,
      distanceXZ: verification.distanceXZ,
      hasLineOfSight: verification.hasLineOfSight,
      isReachable: verification.isReachable,
      timestampMs: Date.now(),
    };

    if (this._onInteract) {
      this._onInteract(payload);
    }

    this._setPhase(INTERACTION_PHASES.RELEASE, { interactionId: active.interactionId });
    this._releaseSocketIfHeld(active);
    this._active = null;
    this._setPhase(INTERACTION_PHASES.IDLE, { interactionId: active.interactionId });
    return true;
  }

  _cancelInternal(reason, { cancelMovement = true } = {}) {
    const active = this._active;
    this._activeRequestSeq += 1;
    this._active = null;
    this._lastFailureReason = reason;

    if (cancelMovement && this.movementController && typeof this.movementController.cancelPath === 'function') {
      if (this.movementController.isPathActive() || this.movementController.isPathPending()) {
        this.movementController.cancelPath(reason);
      }
    }

    this._setPhase(INTERACTION_PHASES.CANCEL, { reason, interactionId: active?.interactionId });
    if (active) {
      this._releaseSocketIfHeld(active);
    }
    this._setPhase(INTERACTION_PHASES.IDLE, { reason, interactionId: active?.interactionId });
    this._emitCancel(reason, active?.interactionId || null, active?.target || null);
  }

  _resolveLiveTarget(targetOrId, expectedRevision = null) {
    let target = null;
    if (typeof targetOrId === 'string') {
      target = this._resolveTargetFn ? this._resolveTargetFn(targetOrId) : null;
    } else if (targetOrId && typeof targetOrId === 'object') {
      const id = getTargetId(targetOrId);
      if (id != null && this._resolveTargetFn) {
        target = this._resolveTargetFn(id);
      } else {
        target = targetOrId;
      }
    }

    if (!target || typeof target !== 'object') {
      return { ok: false, reason: 'ENTITY_DISPOSED', target: null };
    }
    if (target.disposed === true || target.removed === true || target.active === false) {
      return { ok: false, reason: 'ENTITY_DISPOSED', target: null };
    }
    if (typeof target.isValid === 'function' && !target.isValid()) {
      return { ok: false, reason: 'ENTITY_DISPOSED', target: null };
    }
    if (
      expectedRevision !== null &&
      Number.isFinite(target.revision) &&
      target.revision !== expectedRevision
    ) {
      return { ok: false, reason: 'TARGET_INVALIDATED', target: null };
    }
    return { ok: true, reason: null, target };
  }

  _selectAndReserveSocket(target, preferredSocketId = null) {
    const sockets = Array.isArray(target.sockets) ? target.sockets : [];
    if (sockets.length === 0) {
      return { ok: true, socket: null, reservation: null };
    }

    const actorPos = this.movementController.getPosition();
    let chosen = null;

    if (preferredSocketId) {
      const explicit = sockets.find((s) => s && s.id === preferredSocketId);
      if (!explicit || (explicit.occupancy && explicit.occupancy !== 'free')) {
        return { ok: false, reason: 'SOCKET_OCCUPIED', socket: null, reservation: null };
      }
      chosen = explicit;
    } else {
      let bestDistSq = Infinity;
      for (const s of sockets) {
        if (!s || (s.occupancy && s.occupancy !== 'free')) continue;
        const p = resolveSocketApproachWorldPos(target, s) || extractPosition(target);
        const dx = p.x - actorPos.x;
        const dy = p.y - actorPos.y;
        const dz = p.z - actorPos.z;
        const dSq = dx * dx + dy * dy + dz * dz;
        if (dSq < bestDistSq) {
          bestDistSq = dSq;
          chosen = s;
        }
      }
    }

    if (!chosen) {
      return { ok: false, reason: 'SOCKET_OCCUPIED', socket: null, reservation: null };
    }

    this._setPhase(INTERACTION_PHASES.RESERVE, { target, socket: chosen });

    let reservation = null;
    if (this._reserveSocketFn) {
      reservation = this._reserveSocketFn(chosen, target);
      if (!reservation) {
        this._setPhase(INTERACTION_PHASES.IDLE);
        return { ok: false, reason: 'SOCKET_OCCUPIED', socket: null, reservation: null };
      }
    } else {
      chosen.occupancy = 'reserved';
    }

    return { ok: true, socket: chosen, reservation };
  }

  _releaseSocketIfHeld(active) {
    if (!active) return;
    if (active.reservation && typeof active.reservation.release === 'function') {
      active.reservation.release();
    } else if (active.socket && this._releaseSocketFn) {
      this._releaseSocketFn(active.socket, active.target);
    } else if (active.socket && active.socket.occupancy === 'reserved') {
      active.socket.occupancy = 'free';
    }
    active.reservation = null;
  }

  _computeApproachPoint(target, targetPos, socket) {
    if (socket) {
      const socketApproach = resolveSocketApproachWorldPos(target, socket);
      if (socketApproach) return socketApproach;
    }
    if (target.approachPoint && Number.isFinite(target.approachPoint.x)) {
      return {
        x: target.approachPoint.x,
        y: Number.isFinite(target.approachPoint.y) ? target.approachPoint.y : targetPos.y,
        z: target.approachPoint.z,
      };
    }

    const actorPos = this.movementController.getPosition();
    const radius = getTargetInteractionRadius(target);
    const surfaceRadius =
      Number.isFinite(target.surfaceRadius) && target.surfaceRadius > 0 ? target.surfaceRadius : 0;
    const standDist = Math.max(0.35, Math.min(radius * 0.72, radius - 0.25)) + surfaceRadius;

    const dx = actorPos.x - targetPos.x;
    const dz = actorPos.z - targetPos.z;
    const horizLen = Math.hypot(dx, dz);

    if (horizLen < 1e-4) {
      return { x: targetPos.x, y: targetPos.y, z: targetPos.z + standDist };
    }

    const inv = 1 / horizLen;
    return {
      x: targetPos.x + dx * inv * standDist,
      y: targetPos.y,
      z: targetPos.z + dz * inv * standDist,
    };
  }

  _checkReachable(actorPos, target, targetPos) {
    if (target.reachable === false || target.isReachable === false) return false;
    if (typeof target.isReachable === 'function' && !target.isReachable(actorPos)) {
      return false;
    }
    if (this._isReachableFn && !this._isReachableFn(actorPos, target, { targetPosition: targetPos })) {
      return false;
    }
    const nav = this.movementController.navProvider;
    if (nav && typeof nav.isReachable === 'function' && !nav.isReachable(actorPos, targetPos, { target })) {
      return false;
    }
    return true;
  }

  _checkLineOfSight(actorPos, targetPos, target) {
    const fromEye = {
      x: actorPos.x,
      y: actorPos.y + this.eyeHeightOffset,
      z: actorPos.z,
    };
    const targetLosHeight = Number.isFinite(target.losHeight)
      ? target.losHeight
      : this.eyeHeightOffset;
    const toEye =
      target.losPoint && Number.isFinite(target.losPoint.x)
        ? {
            x: target.losPoint.x,
            y: Number.isFinite(target.losPoint.y) ? target.losPoint.y : targetPos.y + targetLosHeight,
            z: target.losPoint.z,
          }
        : {
            x: targetPos.x,
            y: targetPos.y + Math.min(this.eyeHeightOffset, targetLosHeight),
            z: targetPos.z,
          };

    if (this._hasLineOfSightFn) {
      return Boolean(this._hasLineOfSightFn(fromEye, toEye, target));
    }
    if (this.spatialWorld && typeof this.spatialWorld.hasLineOfSight === 'function') {
      return Boolean(this.spatialWorld.hasLineOfSight(fromEye, toEye, this.losLayerMask));
    }
    if (this.spatialWorld && typeof this.spatialWorld.raycast === 'function') {
      const dx = toEye.x - fromEye.x;
      const dy = toEye.y - fromEye.y;
      const dz = toEye.z - fromEye.z;
      const dist = Math.hypot(dx, dy, dz);
      if (dist <= 1e-4) return true;
      const dir = { x: dx / dist, y: dy / dist, z: dz / dist };
      const hit = this.spatialWorld.raycast(fromEye, dir, dist, this.losLayerMask);
      if (!hit) return true;
      const targetId = getTargetId(target);
      if (
        (targetId != null && hit.ownerId === targetId) ||
        (target.colliderId != null && hit.colliderId === target.colliderId)
      ) {
        return true;
      }
      return hit.distance >= dist - 0.15;
    }
    return true;
  }

  _setPhase(nextPhase, info = {}) {
    if (this.phase === nextPhase) return;
    const prev = this.phase;
    this.phase = nextPhase;
    if (this._onPhaseChange) {
      this._onPhaseChange(nextPhase, prev, info);
    }
  }

  _emitCancel(reason, interactionId, target) {
    if (this._onCancel) {
      this._onCancel({ reason, interactionId, target });
    }
  }
}

export function createApproachInteractController(options = {}) {
  return new ApproachInteractController(options);
}
