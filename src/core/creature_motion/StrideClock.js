/**
 * @file src/core/creature_motion/StrideClock.js
 * WP-AC10: Deterministic distance-driven stride clock, presentation modes
 * (in_place / treadmill / real_move), Froude hysteresis, lead switching, and
 * world-space stance foot-lock tracking.
 *
 * Pure engine-neutral module (zero `three` imports). Mirrors
 * `rust/seed_core/src/motion_v2/stride.rs` for cross-engine parity.
 */

export const GRAVITY_MPS2 = 9.80665;
export const PHASE_WRAP_SNAP_EPS = 1e-9;

export const PRESENTATION_MODES = Object.freeze({
  IN_PLACE: 'in_place',
  TREADMILL: 'treadmill',
  REAL_MOVE: 'real_move',
});

export const LEAD_SWITCH_POLICIES = Object.freeze({
  IMMEDIATE: 'immediate',
  ON_SUSPENSION_OR_CYCLE_WRAP: 'on_suspension_or_cycle_wrap',
});

export const STOP_SETTLE_STATES = Object.freeze({
  STOPPED: 'stopped',
  MOVING: 'moving',
  STOPPING_SETTLE: 'stopping_settle',
});

const MOVING_CLIPS = new Set([
  'walk',
  'walk_cycle',
  'quadruped_walk',
  'humanoid_walk',
  'avian_stride_walk',
  'backstep',
  'prowl',
  'heavy_stomp_march',
  'trot',
  'trot_diagonal',
  'quadruped_trot',
  'canter',
  'canter_gallop',
  'run',
  'humanoid_run',
  'run_sprint',
  'avian_run',
  'gallop',
  'quadruped_gallop_transverse',
  'quadruped_gallop_rotary',
  'rotary_gallop',
  'sheep_gallop_left',
  'sheep_gallop_right',
  'bound',
  'gallop_bound',
  'stotting_leap',
  'sheep_bound',
  'sprint',
]);

const DEFAULT_CLOCK_TUNING = Object.freeze({
  accelTauS: 0.18,
  decelTauS: 0.15,
  settleTauS: 0.12,
  gaitBlendTauS: 0.16,
  leadBlendTauS: 0.14,
  stopSpeedThresholdMps: 0.05,
});

const DEFAULT_FROUDE_TRANSITIONS = Object.freeze({
  walkToTrotUp: 0.45,
  trotToWalkDown: 0.32,
  trotToCanterUp: 1.55,
  canterToTrotDown: 1.2,
  canterToGallopUp: 3.0,
  gallopToCanterDown: 2.4,
});

function smoothstep(x) {
  const t = Math.min(1, Math.max(0, x));
  return t * t * (3 - 2 * t);
}

function vec3Dist(a, b) {
  return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
}

function isValidMode(mode) {
  return (
    mode === PRESENTATION_MODES.IN_PLACE ||
    mode === PRESENTATION_MODES.TREADMILL ||
    mode === PRESENTATION_MODES.REAL_MOVE
  );
}

/**
 * Normalize an unwrapped cycle into [0, 1) with wrap-boundary snapping so
 * 30 / 60 / 120 Hz integrations agree identically at cycle wrap.
 */
export function normalizePhase(unwrappedCycle) {
  if (!Number.isFinite(unwrappedCycle)) {
    throw new RangeError('Expected finite unwrapped cycle');
  }
  let phase = unwrappedCycle - Math.floor(unwrappedCycle);
  if (Math.min(phase, 1 - phase) < PHASE_WRAP_SNAP_EPS) {
    phase = 0;
  }
  return phase;
}

/**
 * Pure distance-to-phase increment (`deltaPhase = distanceM / strideM`).
 * Preserves legacy signature used by `FittedMotion.js` and `GaitLibrary.js`.
 */
export function strideIncrement(distanceM, strideM, clip) {
  if (![distanceM, strideM].every(Number.isFinite) || !(strideM > 0)) {
    throw new RangeError('Expected finite travel and a positive stride');
  }
  if (typeof clip !== 'string' || !clip) {
    throw new TypeError('Invalid locomotion clip');
  }
  const increment = MOVING_CLIPS.has(clip) ? distanceM / strideM : 0;
  if (!Number.isFinite(increment)) {
    throw new RangeError('Stride overflow');
  }
  return increment;
}

/**
 * Pure signed distance advance preserving unwrapped cycle across clip changes,
 * pauses, stops, and direction reversals.
 * `distanceM` is a signed ground travel increment (not camera distance).
 */
export function advanceStride({ cycle = 0, distanceM, strideM, clip, previousClip }) {
  if (!Number.isFinite(cycle) || (previousClip != null && typeof previousClip !== 'string')) {
    throw new TypeError('Invalid previous stride');
  }
  const next = cycle + strideIncrement(distanceM, strideM, clip);
  if (!Number.isFinite(next)) {
    throw new RangeError('Stride overflow');
  }
  return { cycle: next, phase: normalizePhase(next) };
}

/** Dimensionless Froude number `Fr = v^2 / (g * L_leg)`. */
export function froudeNumber(speedMps, legLengthM) {
  if (!Number.isFinite(speedMps) || !Number.isFinite(legLengthM) || legLengthM <= 0) {
    return 0;
  }
  return (speedMps * speedMps) / (GRAVITY_MPS2 * legLengthM);
}

/** Select locomotion gait with Froude-number hysteresis bands to prevent chatter. */
export function selectGaitWithHysteresis(
  currentGait,
  froude,
  isQuadruped = true,
  transitions = DEFAULT_FROUDE_TRANSITIONS
) {
  const t = transitions ?? DEFAULT_FROUDE_TRANSITIONS;
  if (!isQuadruped) {
    if (currentGait === 'walk') {
      return froude >= t.walkToTrotUp ? 'run' : 'walk';
    }
    return froude < t.trotToWalkDown ? 'walk' : 'run';
  }
  switch (currentGait) {
    case 'walk':
      if (froude >= t.canterToGallopUp) return 'gallop';
      if (froude >= t.trotToCanterUp) return 'canter';
      if (froude >= t.walkToTrotUp) return 'trot';
      return 'walk';
    case 'trot':
      if (froude >= t.canterToGallopUp) return 'gallop';
      if (froude >= t.trotToCanterUp) return 'canter';
      if (froude < t.trotToWalkDown) return 'walk';
      return 'trot';
    case 'canter':
      if (froude >= t.canterToGallopUp) return 'gallop';
      if (froude < t.trotToWalkDown) return 'walk';
      if (froude < t.canterToTrotDown) return 'trot';
      return 'canter';
    case 'gallop':
    case 'bound':
    case 'run':
    default:
      if (froude < t.trotToWalkDown) return 'walk';
      if (froude < t.canterToTrotDown) return 'trot';
      if (froude < t.gallopToCanterDown) return 'canter';
      return 'gallop';
  }
}

/**
 * Exact analytical exponential approach `target + (current - target) * exp(-dt / tau)`.
 * Invariant to tick-rate subdivision across 30 / 60 / 120 Hz.
 */
export function exactExpApproach(current, target, dtS, tauS) {
  if (dtS <= 0) return current;
  if (tauS <= 1e-9) return target;
  const decay = Math.exp(-dtS / tauS);
  return target + (current - target) * decay;
}

/**
 * Exact analytical velocity update and displacement integral over `[0, dtS]`.
 * Composes identically across 30 / 60 / 120 Hz ticks.
 */
export function exactExpDistanceIntegral(v0, vTarget, dtS, tauS) {
  if (dtS <= 0) return { speedMps: v0, deltaDistanceM: 0 };
  if (tauS <= 1e-9) return { speedMps: vTarget, deltaDistanceM: vTarget * dtS };
  const decay = Math.exp(-dtS / tauS);
  const speedMps = vTarget + (v0 - vTarget) * decay;
  const deltaDistanceM = vTarget * dtS + (v0 - vTarget) * tauS * (1 - decay);
  return { speedMps, deltaDistanceM };
}

/** Transform actor-local point to world space (`+Y` up, `+Z` forward at yaw 0). */
export function localToWorldPoint(localM, actorPosM, actorYawRad = 0) {
  const s = Math.sin(actorYawRad);
  const c = Math.cos(actorYawRad);
  return [
    actorPosM[0] + localM[0] * c + localM[2] * s,
    actorPosM[1] + localM[1],
    actorPosM[2] - localM[0] * s + localM[2] * c,
  ];
}

/** Inverse rigid transform `T_actor(t)^(-1) * P_world` mapping world point to actor-local space. */
export function worldToLocalPoint(worldM, actorPosM, actorYawRad = 0) {
  const dx = worldM[0] - actorPosM[0];
  const dy = worldM[1] - actorPosM[1];
  const dz = worldM[2] - actorPosM[2];
  const s = Math.sin(actorYawRad);
  const c = Math.cos(actorYawRad);
  return [dx * c - dz * s, dy, dx * s + dz * c];
}

/**
 * Create a stateful deterministic Motion v2 stride clock supporting:
 * - `in_place`, `treadmill` (synchronized `beltVelocityMps`), and `real_move` (real foot locks)
 * - Smooth exponential acceleration, deceleration, stopping settle, and 30/60/120 Hz invariance
 * - Left/right leading-leg switching (immediate or on suspension/cycle boundary)
 * - Explicit separation of `travelDistanceM` from camera distance
 */
export function createStrideClock({
  tuning = DEFAULT_CLOCK_TUNING,
  transitions = DEFAULT_FROUDE_TRANSITIONS,
  initialLead = 'R',
  initialCycle = 0,
} = {}) {
  if (initialLead !== 'L' && initialLead !== 'R') {
    throw new TypeError('Invalid initialLead (expected L or R)');
  }
  const clockTuning = { ...DEFAULT_CLOCK_TUNING, ...tuning };
  const froudeTransitions = { ...DEFAULT_FROUDE_TRANSITIONS, ...transitions };

  const state = {
    unwrappedCycle: Number.isFinite(initialCycle) ? initialCycle : 0,
    travelDistanceM: 0,
    beltOffsetM: 0,
    effectiveSpeedMps: 0,
    activeGait: 'walk',
    previousGait: 'walk',
    gaitBlend: 1,
    activeLead: initialLead,
    pendingLead: null,
    leadBlend: initialLead === 'L' ? 1 : 0,
    settleWeight: 1,
    settleState: STOP_SETTLE_STATES.STOPPED,
    lastPresentationMode: PRESENTATION_MODES.TREADMILL,
    lastActorPosM: [0, 0, 0],
    hasActorPos: false,
    footLocks: new Map(),
  };

  function reset(cycle = 0, lead = state.activeLead) {
    if (lead !== 'L' && lead !== 'R') {
      throw new TypeError('Invalid lead (expected L or R)');
    }
    state.unwrappedCycle = Number.isFinite(cycle) ? cycle : 0;
    state.travelDistanceM = 0;
    state.beltOffsetM = 0;
    state.effectiveSpeedMps = 0;
    state.activeGait = 'walk';
    state.previousGait = 'walk';
    state.gaitBlend = 1;
    state.activeLead = lead;
    state.pendingLead = null;
    state.leadBlend = lead === 'L' ? 1 : 0;
    state.settleWeight = 1;
    state.settleState = STOP_SETTLE_STATES.STOPPED;
    state.hasActorPos = false;
    state.footLocks.clear();
  }

  function step({
    dtS = 1 / 60,
    presentationMode = PRESENTATION_MODES.TREADMILL,
    targetSpeedMps = 0,
    actualGroundDistanceM = null,
    actorWorldPosM = [0, 0, 0],
    actorYawRad = 0,
    strideLengthM = 1.5,
    legLengthM = 0.5,
    forcedGait = null,
    requestedLead = null,
    leadSwitchPolicy = LEAD_SWITCH_POLICIES.ON_SUSPENSION_OR_CYCLE_WRAP,
    turnRateRadS = 0,
    inSuspension = false,
    isQuadruped = true,
    reset: shouldReset = false,
  } = {}) {
    if (!Number.isFinite(dtS) || dtS < 0) {
      throw new RangeError('Expected finite dtS >= 0');
    }
    if (!isValidMode(presentationMode)) {
      throw new TypeError(`Invalid presentationMode: ${presentationMode}`);
    }
    if (!Number.isFinite(targetSpeedMps)) {
      throw new RangeError('Expected finite targetSpeedMps');
    }
    if (!Number.isFinite(strideLengthM) || strideLengthM <= 0) {
      throw new RangeError('Expected positive finite strideLengthM');
    }
    if (!Number.isFinite(legLengthM) || legLengthM <= 0) {
      throw new RangeError('Expected positive finite legLengthM');
    }
    if (requestedLead != null && requestedLead !== 'L' && requestedLead !== 'R') {
      throw new TypeError('Invalid requestedLead (expected L or R)');
    }
    if (actualGroundDistanceM != null && !Number.isFinite(actualGroundDistanceM)) {
      throw new RangeError('Expected finite actualGroundDistanceM');
    }

    if (shouldReset) {
      reset(0, requestedLead ?? state.activeLead);
    } else if (presentationMode !== state.lastPresentationMode) {
      state.footLocks.clear();
      if (presentationMode !== PRESENTATION_MODES.TREADMILL) {
        state.beltOffsetM = 0;
      }
      state.hasActorPos = false;
    }
    state.lastPresentationMode = presentationMode;

    const stopEps = clockTuning.stopSpeedThresholdMps;
    let stepDistanceM = 0;
    let settleDt = dtS;
    let crossedStopThisTick = false;

    if (
      presentationMode === PRESENTATION_MODES.IN_PLACE ||
      presentationMode === PRESENTATION_MODES.TREADMILL
    ) {
      const target = Math.abs(targetSpeedMps) < stopEps ? 0 : targetSpeedMps;
      if (target === 0 && Math.abs(state.effectiveSpeedMps) <= stopEps) {
        state.effectiveSpeedMps = 0;
        stepDistanceM = 0;
      } else if (target === 0 && dtS > 0) {
        const tau = clockTuning.decelTauS;
        const res = exactExpDistanceIntegral(state.effectiveSpeedMps, 0, dtS, tau);
        if (Math.abs(res.speedMps) < stopEps) {
          const tCross =
            tau > 1e-9
              ? Math.min(dtS, Math.max(0, tau * Math.log(Math.abs(state.effectiveSpeedMps) / stopEps)))
              : 0;
          const vCross = Math.sign(state.effectiveSpeedMps) * stopEps;
          stepDistanceM = (state.effectiveSpeedMps - vCross) * tau;
          state.effectiveSpeedMps = 0;
          settleDt = Math.max(0, dtS - tCross);
          crossedStopThisTick = true;
        } else {
          state.effectiveSpeedMps = res.speedMps;
          stepDistanceM = res.deltaDistanceM;
        }
      } else {
        const accelerating =
          Math.abs(target) >= Math.abs(state.effectiveSpeedMps) &&
          state.effectiveSpeedMps * target >= 0 &&
          Math.abs(target) > 0;
        const tau = accelerating ? clockTuning.accelTauS : clockTuning.decelTauS;
        const res = exactExpDistanceIntegral(state.effectiveSpeedMps, target, dtS, tau);
        state.effectiveSpeedMps = res.speedMps;
        stepDistanceM = res.deltaDistanceM;
      }
    } else {
      let rawDs = 0;
      if (actualGroundDistanceM != null) {
        rawDs = actualGroundDistanceM;
      } else if (state.hasActorPos) {
        const dx = actorWorldPosM[0] - state.lastActorPosM[0];
        const dy = actorWorldPosM[1] - state.lastActorPosM[1];
        const dz = actorWorldPosM[2] - state.lastActorPosM[2];
        const dist3d = Math.hypot(dx, dy, dz);
        const jumpLimit = Math.max(2 * strideLengthM, 4.0);
        if (dist3d > jumpLimit) {
          state.footLocks.clear();
          rawDs = 0;
        } else {
          const fwdX = Math.sin(actorYawRad);
          const fwdZ = Math.cos(actorYawRad);
          const sign = dx * fwdX + dz * fwdZ < -1e-9 ? -1 : 1;
          rawDs = sign * dist3d;
        }
      }
      state.lastActorPosM = [actorWorldPosM[0], actorWorldPosM[1], actorWorldPosM[2]];
      state.hasActorPos = true;

      const measuredSpeed = dtS > 1e-9 ? rawDs / dtS : targetSpeedMps;
      const tau =
        Math.abs(measuredSpeed) >= Math.abs(state.effectiveSpeedMps)
          ? clockTuning.accelTauS * 0.5
          : clockTuning.decelTauS;
      state.effectiveSpeedMps =
        dtS > 0
          ? exactExpApproach(state.effectiveSpeedMps, measuredSpeed, dtS, tau)
          : measuredSpeed;
      stepDistanceM = rawDs;
    }

    const activelyCommanded =
      presentationMode === PRESENTATION_MODES.REAL_MOVE
        ? Math.abs(stepDistanceM) > 1e-7 ||
          (Math.abs(state.effectiveSpeedMps) >= stopEps &&
            (actualGroundDistanceM == null || Math.abs(actualGroundDistanceM) > 1e-7))
        : !crossedStopThisTick &&
          (Math.abs(targetSpeedMps) >= stopEps || Math.abs(state.effectiveSpeedMps) >= stopEps);

    if (activelyCommanded) {
      state.settleState = STOP_SETTLE_STATES.MOVING;
      state.settleWeight = exactExpApproach(state.settleWeight, 0, dtS, clockTuning.settleTauS);
      if (state.settleWeight < 1e-9) state.settleWeight = 0;
    } else {
      if (crossedStopThisTick) {
        const preDt = Math.max(0, dtS - settleDt);
        state.settleWeight = exactExpApproach(state.settleWeight, 0, preDt, clockTuning.settleTauS);
      }
      state.settleWeight = exactExpApproach(state.settleWeight, 1, settleDt, clockTuning.settleTauS);
      if (
        state.settleWeight >= 0.995 ||
        (dtS === 0 && Math.abs(state.effectiveSpeedMps) < stopEps)
      ) {
        state.settleWeight = 1;
        state.effectiveSpeedMps = 0;
        state.settleState = STOP_SETTLE_STATES.STOPPED;
      } else {
        state.settleState = STOP_SETTLE_STATES.STOPPING_SETTLE;
      }
    }

    const prevFloor = Math.floor(state.unwrappedCycle);
    const deltaPhase = stepDistanceM / strideLengthM;
    state.unwrappedCycle += deltaPhase;
    if (!Number.isFinite(state.unwrappedCycle)) {
      throw new RangeError('Stride cycle overflow');
    }
    const nextFloor = Math.floor(state.unwrappedCycle);
    const wrappedCycleBoundary = Math.abs(deltaPhase) > 0 && Math.abs(nextFloor - prevFloor) >= 1;
    const phase = normalizePhase(state.unwrappedCycle);
    state.travelDistanceM += stepDistanceM;

    let beltVelocityMps = 0;
    let beltOffsetM = 0;
    if (presentationMode === PRESENTATION_MODES.TREADMILL) {
      state.beltOffsetM -= stepDistanceM;
      beltVelocityMps = -state.effectiveSpeedMps;
      beltOffsetM = state.beltOffsetM;
    } else {
      state.beltOffsetM = 0;
    }

    const speedAbs = Math.abs(state.effectiveSpeedMps);
    const fr = froudeNumber(speedAbs, legLengthM);
    const desiredGait =
      forcedGait ?? selectGaitWithHysteresis(state.activeGait, fr, isQuadruped, froudeTransitions);
    if (desiredGait !== state.activeGait) {
      state.previousGait = state.activeGait;
      state.activeGait = desiredGait;
      state.gaitBlend = dtS <= 0 || state.settleState === STOP_SETTLE_STATES.STOPPED ? 1 : 0;
    }
    if (state.gaitBlend < 1 && dtS > 0) {
      state.gaitBlend = exactExpApproach(state.gaitBlend, 1, dtS, clockTuning.gaitBlendTauS);
      if (state.gaitBlend > 0.999) state.gaitBlend = 1;
    }

    const targetLead =
      requestedLead ?? (turnRateRadS > 0.25 ? 'L' : turnRateRadS < -0.25 ? 'R' : null);
    if (targetLead != null) {
      if (targetLead !== state.activeLead) {
        const canCommit =
          leadSwitchPolicy === LEAD_SWITCH_POLICIES.IMMEDIATE ||
          state.settleState === STOP_SETTLE_STATES.STOPPED ||
          inSuspension ||
          wrappedCycleBoundary;
        if (canCommit) {
          state.activeLead = targetLead;
          state.pendingLead = null;
        } else {
          state.pendingLead = targetLead;
        }
      } else {
        state.pendingLead = null;
      }
    } else if (state.pendingLead != null) {
      if (
        inSuspension ||
        wrappedCycleBoundary ||
        state.settleState === STOP_SETTLE_STATES.STOPPED
      ) {
        state.activeLead = state.pendingLead;
        state.pendingLead = null;
      }
    }

    const leadTarget = state.activeLead === 'L' ? 1 : 0;
    if (dtS > 0 && leadSwitchPolicy !== LEAD_SWITCH_POLICIES.IMMEDIATE) {
      state.leadBlend = exactExpApproach(state.leadBlend, leadTarget, dtS, clockTuning.leadBlendTauS);
    } else {
      state.leadBlend = leadTarget;
    }
    if (Math.abs(state.leadBlend - leadTarget) < 1e-4) {
      state.leadBlend = leadTarget;
    }

    const strideFrequencyHz = speedAbs / strideLengthM;
    const drive = Math.min(1, Math.max(0, smoothstep(strideFrequencyHz / 0.6) * (1 - state.settleWeight)));

    return {
      unwrappedCycle: state.unwrappedCycle,
      phase,
      deltaPhase,
      stepDistanceM,
      travelDistanceM: state.travelDistanceM,
      effectiveSpeedMps: state.effectiveSpeedMps,
      beltVelocityMps,
      beltOffsetM,
      strideFrequencyHz,
      froudeNumber: fr,
      activeGait: state.activeGait,
      previousGait: state.previousGait,
      gaitBlend: state.gaitBlend,
      activeLead: state.activeLead,
      pendingLead: state.pendingLead,
      leadBlend: state.leadBlend,
      drive,
      settleState: state.settleState,
      settleWeight: state.settleWeight,
      wrappedCycleBoundary,
      presentationMode,
    };
  }

  function updateFootLock({
    contactId,
    stance,
    nominalLocalM,
    actorWorldPosM = [0, 0, 0],
    actorYawRad = 0,
    presentationMode = state.lastPresentationMode,
    maxReachSpanM = 1.5,
  }) {
    const nominalWorld = localToWorldPoint(nominalLocalM, actorWorldPosM, actorYawRad);
    if (!stance) {
      const existing = state.footLocks.get(contactId);
      if (existing) {
        existing.locked = false;
        existing.lastLocalTargetM = [...nominalLocalM];
        existing.stanceSlipM = 0;
      }
      return { worldTargetM: nominalWorld, localTargetM: [...nominalLocalM], slipM: 0 };
    }

    if (presentationMode === PRESENTATION_MODES.IN_PLACE) {
      state.footLocks.set(contactId, {
        contactId,
        locked: true,
        touchdownWorldM: nominalWorld,
        touchdownActorPosM: [...actorWorldPosM],
        touchdownBeltOffsetM: state.beltOffsetM,
        lastLocalTargetM: [...nominalLocalM],
        stanceSlipM: 0,
      });
      return { worldTargetM: nominalWorld, localTargetM: [...nominalLocalM], slipM: 0 };
    }

    if (presentationMode === PRESENTATION_MODES.TREADMILL) {
      let entry = state.footLocks.get(contactId);
      if (!entry) {
        entry = {
          contactId,
          locked: false,
          touchdownWorldM: nominalWorld,
          touchdownActorPosM: [...actorWorldPosM],
          touchdownBeltOffsetM: state.beltOffsetM,
          lastLocalTargetM: [...nominalLocalM],
          stanceSlipM: 0,
        };
        state.footLocks.set(contactId, entry);
      }
      const beltDelta = state.beltOffsetM - entry.touchdownBeltOffsetM;
      if (!entry.locked || Math.abs(beltDelta) > Math.max(0.5, maxReachSpanM)) {
        entry.locked = true;
        entry.touchdownWorldM = nominalWorld;
        entry.touchdownActorPosM = [...actorWorldPosM];
        entry.touchdownBeltOffsetM = state.beltOffsetM;
        entry.lastLocalTargetM = [...nominalLocalM];
        entry.stanceSlipM = 0;
        return { worldTargetM: nominalWorld, localTargetM: [...nominalLocalM], slipM: 0 };
      }
      const lockedLocal = [
        entry.touchdownWorldM[0],
        nominalLocalM[1],
        entry.touchdownWorldM[2] + beltDelta,
      ];
      const lockedWorld = localToWorldPoint(lockedLocal, actorWorldPosM, actorYawRad);
      entry.lastLocalTargetM = lockedLocal;
      entry.stanceSlipM = 0;
      return { worldTargetM: lockedWorld, localTargetM: lockedLocal, slipM: 0 };
    }

    // RealMove: lock P_world_touchdown and solve P_local(t) = T_actor(t)^(-1) * P_world_touchdown
    let entry = state.footLocks.get(contactId);
    if (!entry) {
      entry = {
        contactId,
        locked: false,
        touchdownWorldM: nominalWorld,
        touchdownActorPosM: [...actorWorldPosM],
        touchdownBeltOffsetM: 0,
        lastLocalTargetM: [...nominalLocalM],
        stanceSlipM: 0,
      };
      state.footLocks.set(contactId, entry);
    }
    const actorTravel = vec3Dist(actorWorldPosM, entry.touchdownActorPosM);
    if (!entry.locked || actorTravel > Math.max(0.5, maxReachSpanM)) {
      entry.locked = true;
      entry.touchdownWorldM = nominalWorld;
      entry.touchdownActorPosM = [...actorWorldPosM];
      entry.touchdownBeltOffsetM = 0;
      entry.lastLocalTargetM = [...nominalLocalM];
      entry.stanceSlipM = 0;
      return { worldTargetM: nominalWorld, localTargetM: [...nominalLocalM], slipM: 0 };
    }
    const lockedWorld = [...entry.touchdownWorldM];
    const lockedLocal = worldToLocalPoint(lockedWorld, actorWorldPosM, actorYawRad);
    const reprojected = localToWorldPoint(lockedLocal, actorWorldPosM, actorYawRad);
    const slipM = vec3Dist(reprojected, lockedWorld);
    entry.lastLocalTargetM = lockedLocal;
    entry.stanceSlipM = slipM;
    return { worldTargetM: lockedWorld, localTargetM: lockedLocal, slipM };
  }

  return {
    step,
    reset,
    updateFootLock,
    getState() {
      return {
        ...state,
        lastActorPosM: [...state.lastActorPosM],
        footLocks: Object.fromEntries(
          [...state.footLocks.entries()].map(([k, v]) => [k, { ...v }])
        ),
      };
    },
  };
}
