/**
 * @file src/physics/CharacterGrounding.js
 * WP-03-03 Feet-Origin (pivotY === 0) Multi-Floor Character Grounding & Snap-Down / Gravity Solver.
 *
 * Enforces frozen spatial invariants (src/contracts/Spatial.d.ts & src/contracts/validators.js):
 * - Actor root is strictly feet bottom-center (`pivotY === 0`); ZERO uniform +0.25m or +0.04m offsets.
 * - Tracks explicit `grounded`, `supportSpanId`, `floorId`, `domainId`, `groundNormal`,
 *   and `verticalVelocity`.
 * - Downhill stairs and slopes within `maxSnapDown (0.35m)` snap flush per micro-substep,
 *   eliminating downhill micro-hops and guaranteeing identical `(position, floorId)` replay
 *   across 30 / 60 / 120 FPS.
 * - Drops exceeding `maxSnapDown (0.35m)` (walking off a bridge or cliff) transition smoothly
 *   into trapezoidal (Velocity-Verlet) gravity free-fall with frame-rate-independent integration.
 * - Steep slopes (`> maxSlopeDeg = 42 deg`) reject grounded attachment and slide tangentially
 *   downhill along the gravity tangent vector.
 */

import {
  SpatialDomainId,
  SurfaceFlags,
} from './SpatialWorld.js';
import {
  DEFAULT_CAPSULE_CONFIG,
  KinematicCapsule,
  normalizeCapsuleConfig,
} from './KinematicCapsule.js';

export const DEFAULT_GRAVITY_MPS2 = 24.0;
export const DEFAULT_TERMINAL_FALL_SPEED_MPS = 42.0;

/**
 * Create a canonical initial CapsuleState anchored at feet bottom-center (`pivotY === 0`).
 */
export function createCapsuleState(initial = {}) {
  const pos = initial.position || initial;
  return {
    position: {
      x: Number(pos?.x) || 0,
      y: Number(pos?.y ?? initial.feetY) || 0,
      z: Number(pos?.z) || 0,
    },
    velocity: {
      x: Number(initial.velocity?.x) || 0,
      y: Number(initial.velocity?.y ?? initial.verticalVelocity) || 0,
      z: Number(initial.velocity?.z) || 0,
    },
    verticalVelocity: Number(initial.verticalVelocity ?? initial.velocity?.y) || 0,
    grounded: initial.grounded !== undefined ? Boolean(initial.grounded) : true,
    slidingSteepSlope: Boolean(initial.slidingSteepSlope),
    supportSpanId: initial.supportSpanId !== undefined ? initial.supportSpanId : 0,
    floorId: Number.isInteger(initial.floorId)
      ? initial.floorId
      : Number.isInteger(initial.currentFloorId)
        ? initial.currentFloorId
        : 0,
    domainId: Number.isInteger(initial.domainId) ? initial.domainId : SpatialDomainId.OVERWORLD,
    groundNormal: initial.groundNormal
      ? {
          x: Number(initial.groundNormal.x) || 0,
          y: Number(initial.groundNormal.y) || 1,
          z: Number(initial.groundNormal.z) || 0,
        }
      : { x: 0, y: 1, z: 0 },
    surfaceFlags: Number.isInteger(initial.surfaceFlags) ? initial.surfaceFlags : SurfaceFlags.WALKABLE,
    locomotion: initial.locomotion || 'walk',
    pivotY: 0,
  };
}

export class CharacterGrounding {
  /**
   * @param {{
   *   capsuleConfig?: Partial<typeof DEFAULT_CAPSULE_CONFIG>,
   *   capsuleSolver?: KinematicCapsule,
   *   gravity?: number,
   *   terminalVelocity?: number,
   * }} [options]
   */
  constructor(options = {}) {
    this.config = normalizeCapsuleConfig(options.capsuleConfig || options);
    this.capsuleSolver = options.capsuleSolver || new KinematicCapsule(this.config);
    this.gravity =
      typeof options.gravity === 'number' && options.gravity >= 0
        ? options.gravity
        : DEFAULT_GRAVITY_MPS2;
    this.terminalVelocity =
      typeof options.terminalVelocity === 'number' && options.terminalVelocity > 0
        ? options.terminalVelocity
        : DEFAULT_TERMINAL_FALL_SPEED_MPS;
  }

  /**
   * Resolve stationary or post-substep grounding at `state.position` (`pivotY === 0`).
   * Never teleports across floors beyond `[-maxSnapDown, +maxStepUp]`.
   */
  resolveGroundAtPosition(state, spatialWorld, cfg = this.config, options = {}) {
    state.pivotY = 0;
    if (!spatialWorld || typeof spatialWorld.querySupport !== 'function') {
      return null;
    }

    const allowSnapDown = options.allowSnapDown !== false && state.grounded && state.verticalVelocity <= 0.01;
    const snapDownRange = allowSnapDown ? cfg.maxSnapDown : 0.04;
    const stepUpRange = state.verticalVelocity > 0.05 ? 0.0 : cfg.maxStepUp;

    const hit = spatialWorld.querySupport({
      x: state.position.x,
      z: state.position.z,
      feetY: state.position.y,
      radius: cfg.radius,
      height: cfg.height,
      currentFloorId: state.floorId,
      domainId: state.domainId,
      maxStepUp: stepUpRange,
      maxSnapDown: snapDownRange,
      minGroundNormalY: cfg.minGroundNormalY,
      locomotion: state.locomotion || 'walk',
    });

    if (hit && hit.normal.y >= cfg.minGroundNormalY) {
      // Physics root immediately snaps flush to supportY (pivotY === 0; zero sinking/hovering)
      state.position.y = hit.surfaceY;
      state.grounded = true;
      state.slidingSteepSlope = false;
      state.supportSpanId = hit.spanId;
      state.floorId = hit.floorId;
      state.groundNormal = { x: hit.normal.x, y: hit.normal.y, z: hit.normal.z };
      state.surfaceFlags = hit.flags;
      if (state.verticalVelocity < 0) {
        state.verticalVelocity = 0;
      }
      state.velocity.y = state.verticalVelocity;
      return hit;
    }

    // Beyond maxSnapDown (walked off bridge/ledge) or no walkable support underneath
    state.grounded = false;
    state.supportSpanId = null;
    state.groundNormal = { x: 0, y: 1, z: 0 };
    return null;
  }

  /**
   * Advance full character capsule kinematics + multi-floor grounding over `dtSec`.
   *
   * Execution order (strictly enforces WP-03-03 wall-before-floor redline):
   * 1. Horizontal displacement runs through KinematicCapsule continuous sweep-and-slide
   *    (walls, rotated OBBs, closed portals, 3-stage step-up, headroom, steep-slope block),
   *    resolving `resolveGroundAtPosition` on EACH micro-substep (`<= radius * 0.5`) so
   *    downhill stairs and slopes stay identically grounded at 30 / 60 / 120 FPS.
   * 2. When airborne (`!state.grounded`) or falling onto a steep slope (`> 42 deg`),
   *    integrates exact trapezoidal gravity (`0.5 * (v0 + v1) * dt`) and sweeps vertically
   *    for landing or tangential downhill slope sliding.
   *
   * @param {ReturnType<typeof createCapsuleState>} rawState
   * @param {{ x?: number, y?: number, z?: number }} inputOrDelta - Horizontal velocity (m/s) by default, or displacement (m) when `options.inputIsDelta === true`.
   * @param {number} dtSec
   * @param {import('./SpatialWorld.js').SpatialWorld} spatialWorld
   * @param {{
   *   inputIsDelta?: boolean,
   *   config?: Partial<typeof DEFAULT_CAPSULE_CONFIG>,
   *   gravity?: number,
   *   ignoreOwnerId?: string | number | null,
   *   ignoreColliderIds?: Set<string> | null,
   *   layerMask?: number,
   * }} [options]
   */
  stepCharacter(rawState, inputOrDelta, dtSec, spatialWorld, options = {}) {
    const state = rawState && rawState.position ? rawState : createCapsuleState(rawState || {});
    state.pivotY = 0;

    const cfg = options.config
      ? normalizeCapsuleConfig({ ...this.config, ...options.config })
      : this.config;
    const safeDt = Math.max(0, Number(dtSec) || 0);
    const gravity = typeof options.gravity === 'number' ? options.gravity : this.gravity;

    const isDelta = Boolean(options.inputIsDelta);
    const inX = Number(inputOrDelta?.x) || 0;
    const inY = Number(inputOrDelta?.y) || 0;
    const inZ = Number(inputOrDelta?.z) || 0;

    const horizDelta = isDelta
      ? { x: inX, y: 0, z: inZ }
      : { x: inX * safeDt, y: 0, z: inZ * safeDt };

    if (!isDelta && inY > 0 && state.grounded) {
      // Explicit jump impulse velocity
      state.verticalVelocity = inY;
      state.grounded = false;
      state.supportSpanId = null;
    } else if (isDelta && Math.abs(inY) > 1e-7) {
      horizDelta.y = inY;
    }

    const startPos = { x: state.position.x, y: state.position.y, z: state.position.z };
    let lostGroundAtFraction = null;
    let substepIndex = 0;
    let totalSubsteps = 1;

    // 1. Horizontal Sweep-and-Slide + Per-Substep Multi-Floor Ground Snap
    const moveRes = this.capsuleSolver.move(state.position, horizDelta, spatialWorld, {
      config: cfg,
      domainId: state.domainId,
      currentFloorId: state.floorId,
      layerMask: options.layerMask,
      ignoreOwnerId: options.ignoreOwnerId,
      ignoreColliderIds: options.ignoreColliderIds,
      allowStepUp: state.grounded && state.verticalVelocity <= 0.01,
      groundedHorizontal: state.grounded && state.verticalVelocity <= 0.01,
      onSubstepCompleted: (subPos, subTelemetry) => {
        totalSubsteps = subTelemetry.substeps || 1;
        substepIndex += 1;
        state.position.x = subPos.x;
        state.position.y = subPos.y;
        state.position.z = subPos.z;
        if (Number.isInteger(subTelemetry.floorId)) {
          state.floorId = subTelemetry.floorId;
        }

        if (state.grounded && state.verticalVelocity <= 0.01) {
          const hit = this.resolveGroundAtPosition(state, spatialWorld, cfg, { allowSnapDown: true });
          subPos.y = state.position.y;
          subTelemetry.floorId = state.floorId;
          if (!hit && lostGroundAtFraction === null) {
            lostGroundAtFraction = (substepIndex - 1) / totalSubsteps;
          }
        }
      },
    });

    state.position.x = moveRes.position.x;
    state.position.y = moveRes.position.y;
    state.position.z = moveRes.position.z;

    // 2. Vertical Gravity Integration & Landing / Steep-Slope Downhill Slide when Airborne
    let landedThisStep = false;
    let slidSteepSlope = false;

    if (!state.grounded && safeDt > 0) {
      const airDt =
        lostGroundAtFraction !== null ? safeDt * Math.max(0, 1 - lostGroundAtFraction) : safeDt;

      if (airDt > 1e-7) {
        const v0 = state.verticalVelocity;
        const v1 = Math.max(-this.terminalVelocity, v0 - gravity * airDt);
        // Exact constant-acceleration trapezoidal displacement (frame-rate invariant across 30/60/120 FPS!)
        const dyFall = 0.5 * (v0 + v1) * airDt;
        const prevY = state.position.y;

        state.verticalVelocity = v1;

        if (Math.abs(dyFall) > 1e-9) {
          const vertMove = this.capsuleSolver.move(
            state.position,
            { x: 0, y: dyFall, z: 0 },
            spatialWorld,
            {
              config: cfg,
              domainId: state.domainId,
              currentFloorId: state.floorId,
              layerMask: options.layerMask,
              ignoreOwnerId: options.ignoreOwnerId,
              ignoreColliderIds: options.ignoreColliderIds,
              allowStepUp: false,
              groundedHorizontal: false,
            }
          );

          state.position.x = vertMove.position.x;
          state.position.y = vertMove.position.y;
          state.position.z = vertMove.position.z;

          // Check if downward motion crossed a walkable SurfaceSpan between [state.position.y, prevY]
          if (dyFall < 0 && spatialWorld && typeof spatialWorld.querySupport === 'function') {
            const sweepSpanWindow = Math.max(0.05, prevY - state.position.y + 0.05);
            const landHit = spatialWorld.querySupport({
              x: state.position.x,
              z: state.position.z,
              feetY: state.position.y,
              radius: cfg.radius,
              height: cfg.height,
              currentFloorId: state.floorId,
              domainId: state.domainId,
              maxStepUp: sweepSpanWindow,
              maxSnapDown: 0.04,
              minGroundNormalY: cfg.minGroundNormalY,
              locomotion: state.locomotion || 'walk',
            });

            if (
              landHit &&
              landHit.surfaceY <= prevY + 0.04 &&
              landHit.surfaceY >= state.position.y - 0.04 &&
              landHit.normal.y >= cfg.minGroundNormalY
            ) {
              state.position.y = landHit.surfaceY;
              state.grounded = true;
              state.slidingSteepSlope = false;
              state.supportSpanId = landHit.spanId;
              state.floorId = landHit.floorId;
              state.groundNormal = {
                x: landHit.normal.x,
                y: landHit.normal.y,
                z: landHit.normal.z,
              };
              state.surfaceFlags = landHit.flags;
              state.verticalVelocity = 0;
              landedThisStep = true;
            }
          }

          // Steep slope (> 42 deg) tangential gravity downhill slide
          if (!state.grounded && vertMove.blockedBySteepSlope && vertMove.steepSlopeNormal) {
            const sn = vertMove.steepSlopeNormal;
            state.slidingSteepSlope = true;
            state.groundNormal = { x: sn.x, y: sn.y, z: sn.z };

            // Project remaining downward velocity along steep slope downhill tangent
            const speedDown = Math.max(0.5, Math.abs(state.verticalVelocity));
            // Unit downhill tangent t = normalize((0, -1, 0) - (-sn.y)*sn) = normalize((-sn.y*sn.x, -1 + sn.y^2, -sn.y*sn.z))
            const tx = sn.y * sn.x;
            const ty = -(1 - sn.y * sn.y);
            const tz = sn.y * sn.z;
            const tLen = Math.hypot(tx, ty, tz);
            if (tLen > 1e-6) {
              const slideDist = speedDown * airDt;
              const slideMove = this.capsuleSolver.move(
                state.position,
                {
                  x: (tx / tLen) * slideDist,
                  y: (ty / tLen) * slideDist,
                  z: (tz / tLen) * slideDist,
                },
                spatialWorld,
                {
                  config: cfg,
                  domainId: state.domainId,
                  currentFloorId: state.floorId,
                  layerMask: options.layerMask,
                  ignoreOwnerId: options.ignoreOwnerId,
                  ignoreColliderIds: options.ignoreColliderIds,
                  allowStepUp: false,
                  groundedHorizontal: false,
                }
              );
              state.position.x = slideMove.position.x;
              state.position.y = slideMove.position.y;
              state.position.z = slideMove.position.z;
              slidSteepSlope = true;

              // Check if downhill slide reached walkable ground at the base of the slope
              const baseHit = this.resolveGroundAtPosition(state, spatialWorld, cfg, {
                allowSnapDown: false,
              });
              if (baseHit) {
                landedThisStep = true;
              }
            }
          } else if (!state.grounded && vertMove.collided) {
            // Check if capsule hit a ceiling while rising (dyFall > 0)
            for (let i = 0; i < vertMove.contacts.length; i++) {
              const c = vertMove.contacts[i];
              if (dyFall > 0 && c.normal.y < -0.5 && state.verticalVelocity > 0) {
                state.verticalVelocity = 0;
              } else if (dyFall < 0 && c.normal.y >= cfg.minGroundNormalY) {
                state.grounded = true;
                state.slidingSteepSlope = false;
                state.floorId = Number.isInteger(c.floorId) ? c.floorId : state.floorId;
                state.groundNormal = { x: c.normal.x, y: c.normal.y, z: c.normal.z };
                state.verticalVelocity = 0;
                landedThisStep = true;
              }
            }
          }
        }
      }
    }

    if (safeDt > 1e-7) {
      state.velocity.x = (state.position.x - startPos.x) / safeDt;
      state.velocity.y = state.grounded ? 0 : state.verticalVelocity;
      state.velocity.z = (state.position.z - startPos.z) / safeDt;
    } else {
      state.velocity.x = 0;
      state.velocity.y = state.verticalVelocity;
      state.velocity.z = 0;
    }

    return {
      state,
      position: { x: state.position.x, y: state.position.y, z: state.position.z },
      velocity: { x: state.velocity.x, y: state.velocity.y, z: state.velocity.z },
      displacement: {
        x: state.position.x - startPos.x,
        y: state.position.y - startPos.y,
        z: state.position.z - startPos.z,
      },
      grounded: state.grounded,
      landed: landedThisStep,
      slidingSteepSlope: state.slidingSteepSlope || slidSteepSlope,
      supportSpanId: state.supportSpanId,
      floorId: state.floorId,
      domainId: state.domainId,
      groundNormal: { ...state.groundNormal },
      verticalVelocity: state.verticalVelocity,
      pivotY: 0,
      collided: moveRes.collided,
      slid: moveRes.slid,
      steppedUp: moveRes.steppedUp,
      totalStepUpM: moveRes.totalStepUpM,
      blockedByHeadroom: moveRes.blockedByHeadroom,
      blockedBySteepSlope: moveRes.blockedBySteepSlope,
      substeps: moveRes.substeps,
      contacts: moveRes.contacts,
    };
  }
}

export default CharacterGrounding;
