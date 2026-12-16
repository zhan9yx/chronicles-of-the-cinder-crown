/**
 * @file src/controllers/PlayerMovementController.js
 * WP-02-02 Dual-Mode CRPG/ARPG Player Movement Controller.
 *
 * Responsibilities:
 * - Camera-relative WASD & analog gamepad movement strictly projected onto XZ plane
 *   and unit-normalized so diagonal speed matches cardinal speed within << 1%
 * - Frame-rate-independent isotropic acceleration/deceleration & smooth facing yaw
 * - Strict Single Source of Truth (Red Line): NEVER reads or mutates Three.js
 *   `Mesh.position` as authoritative state. Writes ONLY via an injectable
 *   `physicsMotor` adapter (pluggable for Wave 3 `KinematicCapsule`) and returns
 *   `{ position, velocity, yaw, mode }` for downstream one-way visual sync
 * - Click-to-move navigation with monotonic `pathRequestSeq` & stale async rejection
 * - Immediate (<= 1 tick) click-to-move cancellation on ANY directional WASD / gamepad input
 * - Unreachable click-to-move goal clamping/truncation via spatial query / nav hooks
 */

import {
  DEG_TO_RAD,
  clampScalar,
  normalizeAngleRad,
  shortestAngleDelta,
  computeCameraHorizontalBasis,
} from './CameraOrbitController.js';
import {
  KinematicCapsule,
  DEFAULT_CAPSULE_CONFIG,
} from '../physics/KinematicCapsule.js';
import {
  CharacterGrounding,
  createCapsuleState,
} from '../physics/CharacterGrounding.js';

export const MOVEMENT_MODES = Object.freeze({
  IDLE: 'idle',
  WASD: 'wasd',
  CLICK_PATH: 'click_path',
  APPROACH: 'approach',
  COMBAT_MOVE: 'combat_move',
  MOUNTED: 'mounted',
  SHIP: 'ship',
});

/**
 * Astra §6.2.2 unified MovementIntent ownership sources.
 */
export const MOVEMENT_INTENT_SOURCES = Object.freeze({
  IDLE: 'idle',
  KEYBOARD: 'keyboard',
  GAMEPAD: 'gamepad',
  CLICK: 'click',
  APPROACH: 'approach',
  FORMATION: 'formation',
  COMBAT: 'combat',
});

export const DEFAULT_MOVEMENT_CONFIG = Object.freeze({
  walkSpeed: 1.65,
  runSpeed: 3.6,
  sprintSpeed: 5.6,
  acceleration: 24.0,
  deceleration: 32.0,
  maxTurnRateRad: 720 * DEG_TO_RAD,
  turnTau: 0.09,
  stickDeadzone: 0.16,
  arrivalRadius: 0.15,
  waypointRadius: 0.22,
  capsuleRadius: 0.35,
  capsuleHeight: 1.75,
  capsuleSkin: 0.03,
  maxStepUp: 0.55,
  maxSnapDown: 0.75,
  boundaryBackoffMargin: 0.12,
  stallThresholdM: 0.002,
  maxStallTicks: 10,
});

function toFinitePoint(input, fallback = null) {
  const fx = fallback && Number.isFinite(fallback.x) ? fallback.x : 0;
  const fy = fallback && Number.isFinite(fallback.y) ? fallback.y : 0;
  const fz = fallback && Number.isFinite(fallback.z) ? fallback.z : 0;
  if (!input || typeof input !== 'object') {
    return { x: fx, y: fy, z: fz };
  }
  return {
    x: Number.isFinite(input.x) ? input.x : fx,
    y: Number.isFinite(input.y) ? input.y : fy,
    z: Number.isFinite(input.z) ? input.z : fz,
  };
}

function normalizeWaypoints(rawWaypoints, fallbackY = 0) {
  if (!Array.isArray(rawWaypoints) || rawWaypoints.length === 0) return [];
  const out = [];
  for (let i = 0; i < rawWaypoints.length; i += 1) {
    const wp = rawWaypoints[i];
    if (!wp || !Number.isFinite(wp.x) || !Number.isFinite(wp.z)) continue;
    out.push({
      x: wp.x,
      y: Number.isFinite(wp.y) ? wp.y : fallbackY,
      z: wp.z,
      action: wp.action || null,
    });
  }
  return out;
}

/**
 * Trim a path strictly to a maximum horizontal/3D movement budget (combat movement).
 */
export function trimWaypointsToBudget(waypoints, maxDistanceM) {
  if (!Array.isArray(waypoints) || waypoints.length < 2) return [];
  if (!Number.isFinite(maxDistanceM) || maxDistanceM <= 0) return [];

  const trimmed = [{ ...waypoints[0] }];
  let remaining = maxDistanceM;

  for (let i = 1; i < waypoints.length; i += 1) {
    const prev = waypoints[i - 1];
    const curr = waypoints[i];
    const dx = curr.x - prev.x;
    const dy = curr.y - prev.y;
    const dz = curr.z - prev.z;
    const segLen = Math.hypot(dx, dz);
    if (segLen <= 1e-6) continue;

    if (segLen <= remaining + 1e-6) {
      trimmed.push({ ...curr });
      remaining -= segLen;
    } else if (remaining > 0.05) {
      const ratio = remaining / segLen;
      trimmed.push({
        x: prev.x + dx * ratio,
        y: prev.y + dy * ratio,
        z: prev.z + dz * ratio,
        action: curr.action || null,
      });
      remaining = 0;
      break;
    } else {
      break;
    }
  }

  return trimmed.length >= 2 ? trimmed : [];
}

/**
 * Default Wave-2 authoritative physics motor adapter (pure data, zero Three.js Mesh).
 * Implements both `step(request)` and `move(desiredDelta, dt, context)` so Wave 3's
 * `KinematicCapsule` can drop in cleanly through the same motor contract.
 */
export class DefaultPhysicsMotorAdapter {
  constructor(options = {}) {
    const initPos = toFinitePoint(options.initialPosition);
    this._position = { x: initPos.x, y: initPos.y, z: initPos.z };
    this._velocity = { x: 0, y: 0, z: 0 };
    this._yaw = Number.isFinite(options.initialYaw) ? normalizeAngleRad(options.initialYaw) : 0;
    this._floorId = Number.isInteger(options.initialFloorId) ? options.initialFloorId : 0;
    this._domainId = Number.isInteger(options.initialDomainId) ? options.initialDomainId : 0;
    this._grounded = options.grounded !== false;

    this.spatialWorld = options.spatialWorld || null;
    this.collisionLayerMask = options.collisionLayerMask;
    this.capsule = {
      radius: Number.isFinite(options.capsule?.radius)
        ? options.capsule.radius
        : DEFAULT_MOVEMENT_CONFIG.capsuleRadius,
      height: Number.isFinite(options.capsule?.height)
        ? options.capsule.height
        : DEFAULT_MOVEMENT_CONFIG.capsuleHeight,
      skin: Number.isFinite(options.capsule?.skin)
        ? options.capsule.skin
        : DEFAULT_MOVEMENT_CONFIG.capsuleSkin,
    };
    this.maxStepUp = Number.isFinite(options.maxStepUp)
      ? options.maxStepUp
      : DEFAULT_MOVEMENT_CONFIG.maxStepUp;
    this.maxSnapDown = Number.isFinite(options.maxSnapDown)
      ? options.maxSnapDown
      : DEFAULT_MOVEMENT_CONFIG.maxSnapDown;

    this._scratchDelta = { x: 0, y: 0, z: 0 };
    this._scratchSlide = { x: 0, y: 0, z: 0 };
    this._scratchQuery = {
      x: 0,
      z: 0,
      feetY: 0,
      radius: this.capsule.radius,
      height: this.capsule.height,
      currentFloorId: this._floorId,
      domainId: this._domainId,
      maxStepUp: this.maxStepUp,
      maxSnapDown: this.maxSnapDown,
      locomotion: 'walk',
    };
    this._stepCount = 0;
  }

  getPosition(out = null) {
    if (out) {
      out.x = this._position.x;
      out.y = this._position.y;
      out.z = this._position.z;
      return out;
    }
    return { x: this._position.x, y: this._position.y, z: this._position.z };
  }

  getVelocity(out = null) {
    if (out) {
      out.x = this._velocity.x;
      out.y = this._velocity.y;
      out.z = this._velocity.z;
      return out;
    }
    return { x: this._velocity.x, y: this._velocity.y, z: this._velocity.z };
  }

  getYaw() {
    return this._yaw;
  }

  getFloorId() {
    return this._floorId;
  }

  getDomainId() {
    return this._domainId;
  }

  isGrounded() {
    return this._grounded;
  }

  getStepCount() {
    return this._stepCount;
  }

  setPosition(pos, opts = {}) {
    const p = toFinitePoint(pos, this._position);
    this._position.x = p.x;
    this._position.y = p.y;
    this._position.z = p.z;
    if (Number.isInteger(opts.floorId)) this._floorId = opts.floorId;
    if (Number.isInteger(opts.domainId)) this._domainId = opts.domainId;
    if (opts.resetVelocity !== false) {
      this._velocity.x = 0;
      this._velocity.y = 0;
      this._velocity.z = 0;
    }
  }

  setYaw(yawRad) {
    if (Number.isFinite(yawRad)) {
      this._yaw = normalizeAngleRad(yawRad);
    }
  }

  /**
   * Canonical Wave-3-compatible motor step.
   */
  step(request) {
    const dt = Number.isFinite(request?.dt) && request.dt > 0 ? request.dt : 0;
    const rawDelta = request?.desiredDelta || { x: 0, y: 0, z: 0 };
    let dx = Number.isFinite(rawDelta.x) ? rawDelta.x : 0;
    let dy = Number.isFinite(rawDelta.y) ? rawDelta.y : 0;
    let dz = Number.isFinite(rawDelta.z) ? rawDelta.z : 0;

    const prevX = this._position.x;
    const prevY = this._position.y;
    const prevZ = this._position.z;
    let collided = false;
    let hitNormal = null;

    if (
      this.spatialWorld &&
      typeof this.spatialWorld.sweepCapsule === 'function' &&
      (Math.abs(dx) > 1e-7 || Math.abs(dy) > 1e-7 || Math.abs(dz) > 1e-7)
    ) {
      this._scratchDelta.x = dx;
      this._scratchDelta.y = dy;
      this._scratchDelta.z = dz;
      const sweepHit = this.spatialWorld.sweepCapsule(
        this._position,
        this.capsule,
        this._scratchDelta,
        this.collisionLayerMask
      );

      if (sweepHit && Number.isFinite(sweepHit.toi) && sweepHit.toi < 1) {
        collided = true;
        const safeToi = clampScalar(sweepHit.toi - 1e-4, 0, 1);
        const moveX = dx * safeToi;
        const moveY = dy * safeToi;
        const moveZ = dz * safeToi;

        this._position.x += moveX;
        this._position.y += moveY;
        this._position.z += moveZ;

        // Slide remaining horizontal displacement along collision normal
        const remX = dx - moveX;
        const remZ = dz - moveZ;
        const n = sweepHit.normal || { x: 0, y: 0, z: 0 };
        hitNormal = { x: n.x || 0, y: n.y || 0, z: n.z || 0 };
        const nLenSq = hitNormal.x * hitNormal.x + hitNormal.z * hitNormal.z;
        if (nLenSq > 1e-6) {
          const invN = 1 / Math.sqrt(nLenSq);
          const nx = hitNormal.x * invN;
          const nz = hitNormal.z * invN;
          const dot = remX * nx + remZ * nz;
          if (dot < 0) {
            this._scratchSlide.x = remX - dot * nx;
            this._scratchSlide.y = 0;
            this._scratchSlide.z = remZ - dot * nz;
          } else {
            this._scratchSlide.x = remX;
            this._scratchSlide.y = 0;
            this._scratchSlide.z = remZ;
          }
          if (Math.hypot(this._scratchSlide.x, this._scratchSlide.z) > 1e-6) {
            const slideHit = this.spatialWorld.sweepCapsule(
              this._position,
              this.capsule,
              this._scratchSlide,
              this.collisionLayerMask
            );
            const slideToi =
              slideHit && Number.isFinite(slideHit.toi) && slideHit.toi < 1
                ? clampScalar(slideHit.toi - 1e-4, 0, 1)
                : 1;
            this._position.x += this._scratchSlide.x * slideToi;
            this._position.z += this._scratchSlide.z * slideToi;
          }
        }
      } else {
        this._position.x += dx;
        this._position.y += dy;
        this._position.z += dz;
      }
    } else {
      this._position.x += dx;
      this._position.y += dy;
      this._position.z += dz;
    }

    // Multi-layer ground support resolution (never uses uniform +0.25m elevation hacks)
    if (this.spatialWorld && typeof this.spatialWorld.querySupport === 'function') {
      const q = this._scratchQuery;
      q.x = this._position.x;
      q.z = this._position.z;
      q.feetY = this._position.y;
      q.currentFloorId = this._floorId;
      q.domainId = this._domainId;
      q.locomotion = request?.locomotion || 'walk';
      const hit = this.spatialWorld.querySupport(q);
      if (hit && Number.isFinite(hit.surfaceY)) {
        this._position.y = hit.surfaceY;
        if (Number.isInteger(hit.floorId)) this._floorId = hit.floorId;
        if (Number.isInteger(hit.domainId)) this._domainId = hit.domainId;
        this._grounded = true;
      } else {
        this._grounded = false;
      }
    }

    if (Number.isFinite(request?.yaw)) {
      this._yaw = normalizeAngleRad(request.yaw);
    }

    if (dt > 0) {
      const invDt = 1 / dt;
      this._velocity.x = (this._position.x - prevX) * invDt;
      this._velocity.y = (this._position.y - prevY) * invDt;
      this._velocity.z = (this._position.z - prevZ) * invDt;
    } else {
      this._velocity.x = 0;
      this._velocity.y = 0;
      this._velocity.z = 0;
    }

    this._stepCount += 1;

    return {
      position: { x: this._position.x, y: this._position.y, z: this._position.z },
      velocity: { x: this._velocity.x, y: this._velocity.y, z: this._velocity.z },
      yaw: this._yaw,
      grounded: this._grounded,
      floorId: this._floorId,
      domainId: this._domainId,
      collided,
      hitNormal,
    };
  }

  /**
   * Shorthand adapter method delegating to `step(...)`.
   */
  move(desiredDelta, dt, context = {}) {
    return this.step({
      desiredDelta,
      dt,
      yaw: context.yaw,
      locomotion: context.locomotion,
      mode: context.mode,
    });
  }
}

export function createDefaultPhysicsMotor(options = {}) {
  return new DefaultPhysicsMotorAdapter(options);
}

/**
 * Wave-3 authoritative KinematicCapsule + CharacterGrounding physics motor adapter.
 * Strictly data-only (never touches Three.js Mesh.position, pivotY === 0).
 * Provides micro-substepped 4-iteration sweep-and-slide, KKT dual-wall crease resolution,
 * 3-stage <= 0.30m step-up with >= 1.75m headroom, > 42 deg steep-slope deflection,
 * and <= 0.35m multi-floor snap-down via SpatialWorld.
 */
export class KinematicCapsulePhysicsMotorAdapter {
  constructor(options = {}) {
    const initPos = toFinitePoint(options.initialPosition);
    this._yaw = Number.isFinite(options.initialYaw) ? normalizeAngleRad(options.initialYaw) : 0;
    this.spatialWorld = options.spatialWorld || null;

    const baseCfg = {
      ...DEFAULT_CAPSULE_CONFIG,
      ...(options.capsuleConfig || {}),
    };
    if (Number.isFinite(options.capsule?.radius)) baseCfg.radius = options.capsule.radius;
    if (Number.isFinite(options.capsule?.height)) baseCfg.height = options.capsule.height;
    if (Number.isFinite(options.capsule?.skinWidth)) baseCfg.skinWidth = options.capsule.skinWidth;
    if (Number.isFinite(options.maxStepUp)) baseCfg.maxStepUp = options.maxStepUp;
    if (Number.isFinite(options.maxSnapDown)) baseCfg.maxSnapDown = options.maxSnapDown;

    this.capsuleConfig = Object.freeze(baseCfg);
    this.kinematicCapsule = options.kinematicCapsule || new KinematicCapsule(this.capsuleConfig);
    this.characterGrounding =
      options.characterGrounding ||
      new CharacterGrounding({
        capsuleConfig: this.capsuleConfig,
        capsuleSolver: this.kinematicCapsule,
      });

    this._capsuleState = createCapsuleState({
      position: { x: initPos.x, y: initPos.y, z: initPos.z },
      floorId: Number.isInteger(options.initialFloorId) ? options.initialFloorId : 0,
      domainId: Number.isInteger(options.initialDomainId) ? options.initialDomainId : 0,
      grounded: options.grounded !== false,
      verticalVelocity: 0,
    });
    this._velocity = { x: 0, y: 0, z: 0 };
    this._scratchVel = { x: 0, y: 0, z: 0 };
    this._stepCount = 0;
  }

  setSpatialWorld(spatialWorld) {
    this.spatialWorld = spatialWorld || null;
  }

  getCapsuleState() {
    return this._capsuleState;
  }

  getPosition(out = null) {
    const p = this._capsuleState.position;
    if (out) {
      out.x = p.x;
      out.y = p.y;
      out.z = p.z;
      return out;
    }
    return { x: p.x, y: p.y, z: p.z };
  }

  getVelocity(out = null) {
    if (out) {
      out.x = this._velocity.x;
      out.y = this._velocity.y;
      out.z = this._velocity.z;
      return out;
    }
    return { x: this._velocity.x, y: this._velocity.y, z: this._velocity.z };
  }

  getYaw() {
    return this._yaw;
  }

  getFloorId() {
    return this._capsuleState.floorId;
  }

  getDomainId() {
    return this._capsuleState.domainId;
  }

  isGrounded() {
    return Boolean(this._capsuleState.grounded);
  }

  getStepCount() {
    return this._stepCount;
  }

  setPosition(pos, opts = {}) {
    const p = toFinitePoint(pos, this._capsuleState.position);
    this._capsuleState.position.x = p.x;
    this._capsuleState.position.y = p.y;
    this._capsuleState.position.z = p.z;
    if (Number.isInteger(opts.floorId)) this._capsuleState.floorId = opts.floorId;
    if (Number.isInteger(opts.domainId)) this._capsuleState.domainId = opts.domainId;
    if (typeof opts.grounded === 'boolean') this._capsuleState.grounded = opts.grounded;
    if (Number.isFinite(opts.yaw)) this._yaw = normalizeAngleRad(opts.yaw);
    if (opts.resetVelocity !== false) {
      this._velocity.x = 0;
      this._velocity.y = 0;
      this._velocity.z = 0;
      this._capsuleState.verticalVelocity = 0;
    }
  }

  setYaw(yawRad) {
    if (Number.isFinite(yawRad)) {
      this._yaw = normalizeAngleRad(yawRad);
    }
  }

  step(request) {
    const dt = Number.isFinite(request?.dt) && request.dt > 0 ? request.dt : 0;
    const rawDelta = request?.desiredDelta || { x: 0, y: 0, z: 0 };
    const dx = Number.isFinite(rawDelta.x) ? rawDelta.x : 0;
    const dy = Number.isFinite(rawDelta.y) ? rawDelta.y : 0;
    const dz = Number.isFinite(rawDelta.z) ? rawDelta.z : 0;

    const prevX = this._capsuleState.position.x;
    const prevY = this._capsuleState.position.y;
    const prevZ = this._capsuleState.position.z;

    let collided = false;
    let hitNormal = null;
    let blockedByHeadroom = false;
    let steepSlopeBlocked = false;
    let steppedUp = false;
    let snappedDown = false;
    let supportSpanId = this._capsuleState.supportSpanId ?? null;

    if (this.spatialWorld && typeof this.spatialWorld.sweepCapsule === 'function' && dt > 0) {
      const invDt = 1 / dt;
      this._scratchVel.x = dx * invDt;
      this._scratchVel.y = 0;
      this._scratchVel.z = dz * invDt;
      const res = this.characterGrounding.stepCharacter(
        this._capsuleState,
        this._scratchVel,
        dt,
        this.spatialWorld,
        {
          locomotion: request?.locomotion || 'walk',
        }
      );
      collided = Boolean(res.collided);
      hitNormal = res.hitNormal || null;
      blockedByHeadroom = Boolean(res.blockedByHeadroom);
      steepSlopeBlocked = Boolean(res.steepSlopeBlocked);
      steppedUp = Boolean(res.steppedUp);
      snappedDown = Boolean(res.snappedDown);
      supportSpanId = res.supportSpanId ?? supportSpanId;
    } else {
      this._capsuleState.position.x += dx;
      this._capsuleState.position.y += dy;
      this._capsuleState.position.z += dz;
    }

    if (Number.isFinite(request?.yaw)) {
      this._yaw = normalizeAngleRad(request.yaw);
    }

    if (dt > 0) {
      const invDt = 1 / dt;
      this._velocity.x = (this._capsuleState.position.x - prevX) * invDt;
      this._velocity.y = (this._capsuleState.position.y - prevY) * invDt;
      this._velocity.z = (this._capsuleState.position.z - prevZ) * invDt;
    } else {
      this._velocity.x = 0;
      this._velocity.y = 0;
      this._velocity.z = 0;
    }

    this._stepCount += 1;

    return {
      position: {
        x: this._capsuleState.position.x,
        y: this._capsuleState.position.y,
        z: this._capsuleState.position.z,
      },
      velocity: { x: this._velocity.x, y: this._velocity.y, z: this._velocity.z },
      yaw: this._yaw,
      grounded: Boolean(this._capsuleState.grounded),
      floorId: this._capsuleState.floorId,
      domainId: this._capsuleState.domainId,
      collided,
      hitNormal,
      blockedByHeadroom,
      steepSlopeBlocked,
      steppedUp,
      snappedDown,
      supportSpanId,
    };
  }

  move(desiredDelta, dt, context = {}) {
    return this.step({
      desiredDelta,
      dt,
      yaw: context.yaw,
      locomotion: context.locomotion,
      mode: context.mode,
    });
  }
}

export function createKinematicCapsulePhysicsMotor(options = {}) {
  return new KinematicCapsulePhysicsMotorAdapter(options);
}

/**
 * Dual-mode PlayerMovementController:
 * - Camera-relative WASD & analog stick
 * - Click-to-move path navigation with monotonic `pathRequestSeq` & stale rejection
 * - Pluggable authoritative `physicsMotor` adapter (zero Mesh mutations!)
 */
export class PlayerMovementController {
  constructor(options = {}) {
    this.actorId = options.actorId || 'player';
    this.sessionId = options.sessionId ?? null;
    this.camera = options.camera || null;
    this.navProvider = options.navProvider || null;
    this.spatialWorld = options.spatialWorld || null;
    this.spatialClampGoal =
      typeof options.spatialClampGoal === 'function' ? options.spatialClampGoal : null;

    this.config = {
      ...DEFAULT_MOVEMENT_CONFIG,
      ...(options.config || {}),
    };

    // Injectable authoritative physics motor (Wave 3 KinematicCapsule plug-in point).
    // NEVER stores or writes to any Three.js Mesh.
    const preferKinematicCapsule = Boolean(
      options.useKinematicCapsule || options.kinematicCapsule || options.characterGrounding
    );
    this.physicsMotor =
      options.physicsMotor ||
      (preferKinematicCapsule
        ? new KinematicCapsulePhysicsMotorAdapter({
            initialPosition: options.initialPosition,
            initialYaw: options.initialYaw,
            initialFloorId: options.initialFloorId,
            initialDomainId: options.initialDomainId,
            spatialWorld: this.spatialWorld,
            kinematicCapsule: options.kinematicCapsule,
            characterGrounding: options.characterGrounding,
            capsuleConfig: options.capsuleConfig,
          })
        : new DefaultPhysicsMotorAdapter({
            initialPosition: options.initialPosition,
            initialYaw: options.initialYaw,
            initialFloorId: options.initialFloorId,
            initialDomainId: options.initialDomainId,
            spatialWorld: this.spatialWorld,
            capsule: {
              radius: this.config.capsuleRadius,
              height: this.config.capsuleHeight,
              skin: this.config.capsuleSkin,
            },
            maxStepUp: this.config.maxStepUp,
            maxSnapDown: this.config.maxSnapDown,
          }));

    // Callbacks / telemetry hooks
    this._onModeChange = typeof options.onModeChange === 'function' ? options.onModeChange : null;
    this._onPathCancelled =
      typeof options.onPathCancelled === 'function' ? options.onPathCancelled : null;
    this._onPathAccepted =
      typeof options.onPathAccepted === 'function' ? options.onPathAccepted : null;
    this._onPathRejected =
      typeof options.onPathRejected === 'function' ? options.onPathRejected : null;
    this._onPathArrived =
      typeof options.onPathArrived === 'function' ? options.onPathArrived : null;
    this._onVisualSync = typeof options.onVisualSync === 'function' ? options.onVisualSync : null;
    this._cancelListeners = new Set();

    // Movement & navigation state
    this.mode = MOVEMENT_MODES.IDLE;
    this.pathRequestSeq = 0;
    this._intentGeneration = 0;
    this._intentSource = MOVEMENT_INTENT_SOURCES.IDLE;
    this._inputState = 'EXPLORATION';
    this._stealth = Boolean(options.stealth);
    this._partyFollowEnabled = options.partyFollowEnabled !== false;
    this._pendingPathSeq = 0;
    this._activePath = null; // { seq, waypoints, index, goal, reachable, truncated, mode, onArrive, onCancel }
    this._stalePathRejections = 0;
    this._manualOverrideCount = 0;
    this._tickCount = 0;
    this._lastCancelTick = -1;
    this._stallTicks = 0;
    this._forcedMotion = false;
    this._inCombat = false;
    this._disposed = false;

    // Velocity & facing state (synchronized with authoritative motor)
    this._velX = 0;
    this._velY = 0;
    this._velZ = 0;
    this._yaw =
      typeof this.physicsMotor.getYaw === 'function'
        ? this.physicsMotor.getYaw()
        : Number.isFinite(options.initialYaw)
          ? normalizeAngleRad(options.initialYaw)
          : 0;
    this._floorId =
      typeof this.physicsMotor.getFloorId === 'function' ? this.physicsMotor.getFloorId() : 0;
    this._domainId =
      typeof this.physicsMotor.getDomainId === 'function' ? this.physicsMotor.getDomainId() : 0;
    this._grounded =
      typeof this.physicsMotor.isGrounded === 'function' ? this.physicsMotor.isGrounded() : true;

    // Digital keyboard + analog gamepad input state
    this._keys = {
      forward: false,
      backward: false,
      left: false,
      right: false,
      sprint: false,
      walk: false,
    };
    this._directAxes = { forward: 0, right: 0 };
    this._stick = { x: 0, y: 0 };
    this._invertStickY = Boolean(options.invertStickY);

    // Zero-allocation scratch vectors
    this._camForwardXZ = { x: 0, y: 0, z: -1 };
    this._camRightXZ = { x: 1, y: 0, z: 0 };
    this._lastValidForward = { x: 0, y: 0, z: -1 };
    this._scratchPos = { x: 0, y: 0, z: 0 };
    this._scratchDelta = { x: 0, y: 0, z: 0 };
    this._scratchStepReq = {
      position: this._scratchPos,
      desiredDelta: this._scratchDelta,
      desiredVelocity: { x: 0, y: 0, z: 0 },
      dt: 0,
      yaw: 0,
      floorId: 0,
      domainId: 0,
      mode: MOVEMENT_MODES.IDLE,
      locomotion: 'walk',
    };
  }

  // ---- Accessors ----

  getPosition(out = null) {
    if (typeof this.physicsMotor.getPosition === 'function') {
      return this.physicsMotor.getPosition(out);
    }
    const p = this.physicsMotor.position || { x: 0, y: 0, z: 0 };
    if (out) {
      out.x = p.x;
      out.y = p.y;
      out.z = p.z;
      return out;
    }
    return { x: p.x, y: p.y, z: p.z };
  }

  getVelocity(out = null) {
    if (out) {
      out.x = this._velX;
      out.y = this._velY;
      out.z = this._velZ;
      return out;
    }
    return { x: this._velX, y: this._velY, z: this._velZ };
  }

  getYaw() {
    return this._yaw;
  }

  getMode() {
    return this.mode;
  }

  getFloorId() {
    return this._floorId;
  }

  getDomainId() {
    return this._domainId;
  }

  isGrounded() {
    return this._grounded;
  }

  getPathRequestSeq() {
    return this.pathRequestSeq;
  }

  getStalePathRejections() {
    return this._stalePathRejections;
  }

  getManualOverrideCount() {
    return this._manualOverrideCount;
  }

  getTickCount() {
    return this._tickCount;
  }

  getActivePath() {
    return this._activePath;
  }

  isPathActive() {
    return this._activePath !== null;
  }

  isPathPending() {
    return this._pendingPathSeq !== 0 && this._pendingPathSeq === this.pathRequestSeq;
  }

  setCamera(cameraSource) {
    this.camera = cameraSource || null;
  }

  setPhysicsMotor(motor) {
    if (!motor || (typeof motor.step !== 'function' && typeof motor.move !== 'function')) {
      throw new Error('physicsMotor must implement step(req) or move(delta, dt, ctx)');
    }
    this.physicsMotor = motor;
    if (typeof motor.getYaw === 'function') this._yaw = motor.getYaw();
    if (typeof motor.getFloorId === 'function') this._floorId = motor.getFloorId();
    if (typeof motor.getDomainId === 'function') this._domainId = motor.getDomainId();
    if (typeof motor.isGrounded === 'function') this._grounded = motor.isGrounded();
  }

  setNavProvider(navProvider) {
    this.navProvider = navProvider || null;
  }

  setSpatialWorld(spatialWorld) {
    this.spatialWorld = spatialWorld || null;
    if (this.physicsMotor) {
      if (typeof this.physicsMotor.setSpatialWorld === 'function') {
        this.physicsMotor.setSpatialWorld(this.spatialWorld);
      } else if ('spatialWorld' in this.physicsMotor) {
        this.physicsMotor.spatialWorld = this.spatialWorld;
      }
    }
  }

  setSessionId(sessionId) {
    if (this.sessionId !== sessionId) {
      this.sessionId = sessionId ?? null;
      this.cancelPath('SESSION_CHANGED');
    }
  }

  setCombatMode(inCombat) {
    const next = Boolean(inCombat);
    if (next && !this._inCombat) {
      this.cancelPath('COMBAT_STARTED');
    }
    this._inCombat = next;
  }

  /**
   * Synchronize active 5-state PC mode (`EXPLORATION`, `COMBAT_TURN`, `DIALOGUE`,
   * `MODAL_UI`, `PLACEMENT_OR_FARM`). Entering a non-exploration state immediately clears
   * transient manual movement keys so world locomotion never leaks.
   */
  setInputState(pcState) {
    const next = typeof pcState === 'string' && pcState.trim() ? pcState.trim() : 'EXPLORATION';
    if (this._inputState === next) return;
    this._inputState = next;
    this.setCombatMode(next === 'COMBAT_TURN');
    if (next !== 'EXPLORATION') {
      this.resetTransientInput(`state_${next.toLowerCase()}`);
    }
  }

  getInputState() {
    return this._inputState;
  }

  setStealth(enabled) {
    this._stealth = Boolean(enabled);
    return this._stealth;
  }

  toggleStealth() {
    this._stealth = !this._stealth;
    return this._stealth;
  }

  isStealth() {
    return this._stealth;
  }

  setPartyFollow(enabled) {
    this._partyFollowEnabled = Boolean(enabled);
    return this._partyFollowEnabled;
  }

  togglePartyFollow() {
    this._partyFollowEnabled = !this._partyFollowEnabled;
    return this._partyFollowEnabled;
  }

  isPartyFollowEnabled() {
    return this._partyFollowEnabled;
  }

  getIntentGeneration() {
    return this._intentGeneration;
  }

  /**
   * Return an immutable snapshot of Astra §6.2.2 unified MovementIntent.
   */
  getMovementIntent() {
    const rawKeyFwd = (this._keys.forward ? 1 : 0) - (this._keys.backward ? 1 : 0);
    const rawKeyRight = (this._keys.right ? 1 : 0) - (this._keys.left ? 1 : 0);
    const hasDir =
      rawKeyFwd !== 0 ||
      rawKeyRight !== 0 ||
      Math.hypot(this._directAxes.forward, this._directAxes.right) > 1e-4 ||
      Math.hypot(this._stick.x, this._stick.y) > this.config.stickDeadzone;

    return {
      actorId: this.actorId,
      generation: this._intentGeneration,
      source: this._intentSource,
      destination: this._activePath ? { ...this._activePath.goal } : null,
      direction: hasDir
        ? {
            x: clampScalar(rawKeyRight + this._directAxes.right + this._stick.x, -1, 1),
            y: clampScalar(rawKeyFwd + this._directAxes.forward + this._stick.y, -1, 1),
          }
        : null,
      cancellable: !this._forcedMotion,
      stealth: this._stealth,
      partyFollowEnabled: this._partyFollowEnabled,
      mode: this.mode,
    };
  }

  setForcedMotion(active) {
    const next = Boolean(active);
    if (next && !this._forcedMotion) {
      this.cancelPath('FORCED_MOTION');
    }
    this._forcedMotion = next;
  }

  subscribeCancel(listener) {
    if (typeof listener !== 'function') return () => {};
    this._cancelListeners.add(listener);
    return () => {
      this._cancelListeners.delete(listener);
    };
  }

  // ---- Input API (WASD, Gamepad, Semantic GameAction) ----

  /**
   * Set digital key press state. Pressing ANY directional WASD/arrow key
   * immediately cancels active click-to-move within <= 1 tick and invalidates
   * any in-flight async path request via monotonic `pathRequestSeq`.
   */
  setKeyInput(keyOrCode, pressed) {
    const isDown = Boolean(pressed);
    let directional = false;

    switch (keyOrCode) {
      case 'KeyW':
      case 'ArrowUp':
      case 'w':
      case 'W':
      case 'forward':
      case 'move_forward':
        this._keys.forward = isDown;
        directional = true;
        break;
      case 'KeyS':
      case 'ArrowDown':
      case 's':
      case 'S':
      case 'backward':
      case 'move_backward':
        this._keys.backward = isDown;
        directional = true;
        break;
      case 'KeyA':
      case 'ArrowLeft':
      case 'a':
      case 'A':
      case 'left':
      case 'move_left':
        this._keys.left = isDown;
        directional = true;
        break;
      case 'KeyD':
      case 'ArrowRight':
      case 'd':
      case 'D':
      case 'right':
      case 'move_right':
        this._keys.right = isDown;
        directional = true;
        break;
      case 'ShiftLeft':
      case 'ShiftRight':
      case 'Shift':
      case 'sprint':
      case 'move_sprint':
        this._keys.sprint = isDown;
        break;
      case 'AltLeft':
      case 'AltRight':
      case 'walk':
        this._keys.walk = isDown;
        break;
      default:
        return false;
    }

    if (directional && isDown) {
      this._handleManualDirectionalOverride(MOVEMENT_INTENT_SOURCES.KEYBOARD);
    }
    return true;
  }

  /**
   * Set direct movement intent axes (forward in [-1..1], right in [-1..1]).
   */
  setMoveAxes(forwardAxis, rightAxis, opts = {}) {
    const f = Number.isFinite(forwardAxis) ? clampScalar(forwardAxis, -1, 1) : 0;
    const r = Number.isFinite(rightAxis) ? clampScalar(rightAxis, -1, 1) : 0;
    this._directAxes.forward = f;
    this._directAxes.right = r;
    if (opts.sprint !== undefined) this._keys.sprint = Boolean(opts.sprint);
    if (opts.walk !== undefined) this._keys.walk = Boolean(opts.walk);
    if (Math.hypot(f, r) > 1e-4) {
      this._handleManualDirectionalOverride(opts.source || MOVEMENT_INTENT_SOURCES.KEYBOARD);
    }
  }

  /**
   * Set analog gamepad left-stick axes (`axisX` right, `axisY` forward).
   * Values exceeding radial deadzone immediately cancel active click-to-move.
   */
  setGamepadStick(axisX, axisY) {
    const sx = Number.isFinite(axisX) ? clampScalar(axisX, -1, 1) : 0;
    const sy = Number.isFinite(axisY) ? clampScalar(axisY, -1, 1) : 0;
    this._stick.x = sx;
    this._stick.y = this._invertStickY ? -sy : sy;
    if (Math.hypot(this._stick.x, this._stick.y) > this.config.stickDeadzone) {
      this._handleManualDirectionalOverride(MOVEMENT_INTENT_SOURCES.GAMEPAD);
    }
  }

  /**
   * Consume a normalized GameAction (src/contracts/Input.d.ts).
   */
  handleAction(action) {
    if (!action || this._disposed) return false;
    const { id, phase, axisX, axisY } = action;
    const active = phase === 'pressed' || phase === 'held';

    // Non-exploration states (COMBAT_TURN, DIALOGUE, MODAL_UI, PLACEMENT_OR_FARM) do not
    // consume free-roam WASD locomotion; WASD pans camera in combat/placement instead.
    const freeRoamAllowed = this._inputState === 'EXPLORATION' && !this._inCombat;

    if (
      id === 'move_forward' ||
      id === 'move_backward' ||
      id === 'move_left' ||
      id === 'move_right' ||
      id === 'move_sprint' ||
      id === 'sprint' ||
      id === 'walk'
    ) {
      if (!freeRoamAllowed) {
        if (phase === 'released') this.setKeyInput(id, false);
        return false;
      }
      return this.setKeyInput(id, active);
    }
    if (id === 'move_axis' || id === 'move_stick') {
      if (!freeRoamAllowed) {
        if (phase === 'released') {
          this.setGamepadStick(0, 0);
          this.setMoveAxes(0, 0);
        }
        return false;
      }
      if (action.device === 'gamepad') {
        this.setGamepadStick(phase === 'released' ? 0 : (axisX ?? 0), phase === 'released' ? 0 : (axisY ?? 0));
      } else {
        this.setMoveAxes(phase === 'released' ? 0 : (axisY ?? 0), phase === 'released' ? 0 : (axisX ?? 0));
      }
      return true;
    }
    if (id === 'stealth_toggle' && phase === 'pressed') {
      if (this._inputState === 'DIALOGUE' || this._inputState === 'MODAL_UI' || this._inputState === 'PLACEMENT_OR_FARM') {
        return false;
      }
      this.toggleStealth();
      return true;
    }
    if ((id === 'cancel' || id === 'cancel_or_menu') && phase === 'pressed') {
      if (this.isPathActive() || this.isPathPending()) {
        this.cancelPath('USER_CANCELLED');
        return true;
      }
      return false;
    }
    return false;
  }

  /**
   * Build a contract-compliant InputContext (src/contracts/Input.d.ts).
   */
  createInputContext(options = {}) {
    return {
      id: options.id || 'player_movement',
      priority: Number.isFinite(options.priority) ? options.priority : 100,
      blocking: Boolean(options.blocking),
      owner: options.owner || 'PlayerMovementController',
      handle: (action) => this.handleAction(action),
      onExit: () => this.resetTransientInput('context_exit'),
    };
  }

  /**
   * Clear held directional keys/sticks and transient intents (e.g. modal open / blur).
   */
  resetTransientInput(reason = 'RESET') {
    this._keys.forward = false;
    this._keys.backward = false;
    this._keys.left = false;
    this._keys.right = false;
    this._keys.sprint = false;
    this._keys.walk = false;
    this._directAxes.forward = 0;
    this._directAxes.right = 0;
    this._stick.x = 0;
    this._stick.y = 0;
    if (this.isPathActive() || this.isPathPending()) {
      this.cancelPath(reason);
    }
  }

  hasManualInput() {
    const rawKeyFwd = (this._keys.forward ? 1 : 0) - (this._keys.backward ? 1 : 0);
    const rawKeyRight = (this._keys.right ? 1 : 0) - (this._keys.left ? 1 : 0);
    if (rawKeyFwd !== 0 || rawKeyRight !== 0) return true;
    if (Math.hypot(this._directAxes.forward, this._directAxes.right) > 1e-4) return true;
    if (Math.hypot(this._stick.x, this._stick.y) > this.config.stickDeadzone) return true;
    return false;
  }

  // ---- Click-to-Move Navigation with Monotonic pathRequestSeq ----

  /**
   * Request click-to-move navigation toward `targetPoint`.
   * - Monotonically increments `this.pathRequestSeq`
   * - Supports both synchronous and asynchronous `navProvider.findPath(...)`
   * - Rejects stale responses whenever `pathRequestSeq`, `sessionId`, or `navRevision`
   *   has advanced or manual WASD/stick input has taken over
   * - Clamps/truncates unreachable goals cleanly via spatial query hook when
   *   `options.allowClampToBoundary !== false`
   */
  requestMoveTo(targetPoint, options = {}) {
    if (this._disposed || this._forcedMotion) {
      return {
        accepted: false,
        stale: false,
        reason: this._disposed ? 'DISPOSED' : 'FORCED_MOTION',
        requestSeq: this.pathRequestSeq,
      };
    }

    if (!targetPoint || !Number.isFinite(targetPoint.x) || !Number.isFinite(targetPoint.z)) {
      return {
        accepted: false,
        stale: false,
        reason: 'INVALID_TARGET',
        requestSeq: this.pathRequestSeq,
      };
    }

    const requestSeq = ++this.pathRequestSeq;
    const expectedSessionId = options.sessionId ?? this.sessionId;
    const expectedNavRevision = this._readNavRevision();
    const allowClampToBoundary = options.allowClampToBoundary !== false;
    const targetMode =
      options.mode ||
      (this._inCombat ? MOVEMENT_MODES.COMBAT_MOVE : MOVEMENT_MODES.CLICK_PATH);

    // Supersede any existing path cleanly
    if (this._activePath) {
      const prev = this._activePath;
      this._activePath = null;
      if (typeof prev.onCancel === 'function') prev.onCancel('SUPERSEDED');
      this._emitPathCancelled('SUPERSEDED', prev);
    }

    const startPos = this.getPosition();
    const rawGoal = toFinitePoint(targetPoint, startPos);

    // Optional spatial pre-clamp for unreachable goals
    const clampInfo = allowClampToBoundary
      ? this._resolveClampedGoal(startPos, rawGoal, options)
      : { goal: rawGoal, clamped: false, reachable: true, reason: null };

    if (clampInfo.blockedAtOrigin) {
      const rej = {
        accepted: false,
        stale: false,
        reachable: false,
        truncated: false,
        reason: clampInfo.reason || 'UNREACHABLE',
        requestSeq,
      };
      if (this._onPathRejected) this._onPathRejected(rej);
      return rej;
    }

    const effectiveGoal = clampInfo.goal;
    const finalize = (rawPathResult) =>
      this._finalizePathResponse({
        requestSeq,
        expectedSessionId,
        expectedNavRevision,
        startPos,
        rawGoal,
        effectiveGoal,
        preClamped: clampInfo.clamped,
        preClampReason: clampInfo.reason,
        allowClampToBoundary,
        targetMode,
        options,
        rawPathResult,
      });

    if (this.navProvider && typeof this.navProvider.findPath === 'function') {
      this._pendingPathSeq = requestSeq;
      let rawResult;
      try {
        rawResult = this.navProvider.findPath(startPos, effectiveGoal, {
          actorId: this.actorId,
          sessionId: expectedSessionId,
          floorId: this._floorId,
          domainId: this._domainId,
          allowPartial: allowClampToBoundary,
          requestSeq,
          ...(options.navOptions || {}),
        });
      } catch (err) {
        if (this._pendingPathSeq === requestSeq) this._pendingPathSeq = 0;
        const rej = {
          accepted: false,
          stale: false,
          reachable: false,
          reason: 'NAV_ERROR',
          error: err,
          requestSeq,
        };
        if (this._onPathRejected) this._onPathRejected(rej);
        return rej;
      }

      if (rawResult && typeof rawResult.then === 'function') {
        return rawResult.then(
          (resolved) => finalize(resolved),
          (err) => {
            if (this._pendingPathSeq === requestSeq) this._pendingPathSeq = 0;
            const rej = {
              accepted: false,
              stale: requestSeq !== this.pathRequestSeq,
              reachable: false,
              reason: requestSeq !== this.pathRequestSeq ? 'STALE_REQUEST' : 'NAV_ERROR',
              error: err,
              requestSeq,
            };
            if (rej.stale) this._stalePathRejections += 1;
            if (this._onPathRejected) this._onPathRejected(rej);
            return rej;
          }
        );
      }
      return finalize(rawResult);
    }

    // No navProvider injected: direct segment (already clamped against spatialWorld obstacles if present)
    const directResult = {
      waypoints: [startPos, effectiveGoal],
      reachable: !clampInfo.clamped,
      truncated: clampInfo.clamped,
      reason: clampInfo.reason,
    };
    return finalize(directResult);
  }

  /**
   * Cancel active or pending click-to-move navigation and bump `pathRequestSeq`.
   */
  cancelPath(reason = 'CANCELLED') {
    const hadActive = this._activePath !== null;
    const hadPending = this._pendingPathSeq !== 0;

    if (hadActive || hadPending) {
      this.pathRequestSeq += 1;
      this._intentGeneration += 1;
      this._pendingPathSeq = 0;
      this._lastCancelTick = this._tickCount;
    }

    const prev = this._activePath;
    this._activePath = null;
    this._stallTicks = 0;

    if (prev && typeof prev.onCancel === 'function') {
      prev.onCancel(reason);
    }
    if (hadActive || hadPending) {
      this._emitPathCancelled(reason, prev);
    }

    if (
      !this.hasManualInput() &&
      (this.mode === MOVEMENT_MODES.CLICK_PATH ||
        this.mode === MOVEMENT_MODES.APPROACH ||
        this.mode === MOVEMENT_MODES.COMBAT_MOVE)
    ) {
      this._intentSource = MOVEMENT_INTENT_SOURCES.IDLE;
      this._setMode(MOVEMENT_MODES.IDLE);
    }

    return hadActive || hadPending;
  }

  /**
   * Smoothly rotate authoritative facing yaw toward `worldPoint` over `dt`.
   * Returns remaining absolute yaw angle error in radians.
   */
  facePoint(worldPoint, dt = 1 / 60) {
    if (!worldPoint || !Number.isFinite(worldPoint.x) || !Number.isFinite(worldPoint.z)) {
      return 0;
    }
    this.getPosition(this._scratchPos);
    const dx = worldPoint.x - this._scratchPos.x;
    const dz = worldPoint.z - this._scratchPos.z;
    if (dx * dx + dz * dz < 1e-8) return 0;

    const desiredYaw = Math.atan2(dx, dz);
    this._yaw = this._interpolateYaw(this._yaw, desiredYaw, dt);
    if (typeof this.physicsMotor.setYaw === 'function') {
      this.physicsMotor.setYaw(this._yaw);
    }
    return Math.abs(shortestAngleDelta(this._yaw, desiredYaw));
  }

  /**
   * Advance movement simulation by `dt` seconds.
   * Writes ONLY via `this.physicsMotor` and returns `{ position, velocity, yaw, mode }`
   * for one-way visual sync (NEVER mutates any Three.js Mesh!).
   */
  update(dt, terrainScale = 1) {
    this._tickCount += 1;

    if (this._disposed || !Number.isFinite(dt) || dt <= 0) {
      return this._buildVisualSyncSnapshot();
    }

    const clampedDt = dt > 0.1 ? 0.1 : dt;

    // Extract camera-relative XZ basis with zero allocations
    computeCameraHorizontalBasis(
      this.camera,
      this._camForwardXZ,
      this._camRightXZ,
      this._lastValidForward
    );

    const hasManual = !this._forcedMotion && this.hasManualInput();

    // Enforce <= 1 tick cancellation even if manual input arrived directly
    if (hasManual && (this._activePath !== null || this._pendingPathSeq !== 0)) {
      this._handleManualDirectionalOverride();
    }

    let desiredDirX = 0;
    let desiredDirZ = 0;
    const mobility = Number.isFinite(terrainScale) ? Math.max(0, Math.min(1, terrainScale)) : 1;
    let desiredSpeed = 0;
    let desiredYDelta = 0;
    let hasDesiredMove = false;
    let arrivedThisTick = false;
    let arrivedPath = null;

    if (hasManual) {
      // Combine digital WASD + direct axes + gamepad stick (with radial deadzone)
      let fwd = (this._keys.forward ? 1 : 0) - (this._keys.backward ? 1 : 0);
      let right = (this._keys.right ? 1 : 0) - (this._keys.left ? 1 : 0);

      fwd += this._directAxes.forward;
      right += this._directAxes.right;

      const stickMag = Math.hypot(this._stick.x, this._stick.y);
      if (stickMag > this.config.stickDeadzone) {
        const scaled = Math.min(
          1,
          (stickMag - this.config.stickDeadzone) / (1 - this.config.stickDeadzone)
        );
        right += (this._stick.x / stickMag) * scaled;
        fwd += (this._stick.y / stickMag) * scaled;
      }

      // Project strictly onto XZ camera basis and unit-normalize when magnitude > 1
      // so diagonal W+D speed matches cardinal W speed within << 1%
      let worldX = this._camForwardXZ.x * fwd + this._camRightXZ.x * right;
      let worldZ = this._camForwardXZ.z * fwd + this._camRightXZ.z * right;
      const worldLen = Math.hypot(worldX, worldZ);

      if (worldLen > 1e-6) {
        const inputScale = worldLen > 1 ? 1 : worldLen;
        desiredDirX = worldX / worldLen;
        desiredDirZ = worldZ / worldLen;
        desiredSpeed = this._getManualMoveSpeed() * inputScale * mobility;
        hasDesiredMove = true;
      }

      this._setMode(MOVEMENT_MODES.WASD);
    } else if (!this._forcedMotion && this._activePath) {
      // Follow active click-to-move / approach / combat path
      this.getPosition(this._scratchPos);
      const path = this._activePath;

      while (path.index < path.waypoints.length) {
        const wp = path.waypoints[path.index];
        const dx = wp.x - this._scratchPos.x;
        const dz = wp.z - this._scratchPos.z;
        const distXZ = Math.hypot(dx, dz);
        const isFinal = path.index === path.waypoints.length - 1;
        const reachThreshold = isFinal
          ? this.config.arrivalRadius
          : this.config.waypointRadius;

        if (distXZ <= reachThreshold) {
          if (isFinal) {
            arrivedThisTick = true;
            arrivedPath = path;
            this._activePath = null;
            this._stallTicks = 0;
            this._velX = 0;
            this._velY = 0;
            this._velZ = 0;
            break;
          }
          path.index += 1;
        } else {
          desiredDirX = dx / distXZ;
          desiredDirZ = dz / distXZ;
          const navSpeed = this._getPathMoveSpeed(path) * mobility;
          // Clamp final approach speed so we land cleanly at waypoint without overshooting
          const maxArrivalSpeed = isFinal ? distXZ / clampedDt : navSpeed;
          desiredSpeed = Math.min(navSpeed, maxArrivalSpeed);
          if (Number.isFinite(wp.y) && Math.abs(wp.y - this._scratchPos.y) > 1e-4) {
            const stepFrac = Math.min(1, (desiredSpeed * clampedDt) / distXZ);
            desiredYDelta = (wp.y - this._scratchPos.y) * stepFrac;
          }
          hasDesiredMove = true;
          this._setMode(path.mode || MOVEMENT_MODES.CLICK_PATH);
          break;
        }
      }
    }

    // Frame-rate-independent isotropic acceleration / deceleration
    const targetVx = hasDesiredMove ? desiredDirX * desiredSpeed : 0;
    const targetVz = hasDesiredMove ? desiredDirZ * desiredSpeed : 0;
    const dvx = targetVx - this._velX;
    const dvz = targetVz - this._velZ;
    const dvLen = Math.hypot(dvx, dvz);
    const accelRate = hasDesiredMove ? this.config.acceleration : this.config.deceleration;
    const maxDeltaV = accelRate * clampedDt;

    if (dvLen <= maxDeltaV || dvLen < 1e-8) {
      this._velX = targetVx;
      this._velZ = targetVz;
    } else {
      const inv = maxDeltaV / dvLen;
      this._velX += dvx * inv;
      this._velZ += dvz * inv;
    }

    // Smooth facing yaw interpolation toward movement direction
    const horizSpeed = Math.hypot(this._velX, this._velZ);
    if (hasDesiredMove) {
      const desiredYaw = Math.atan2(desiredDirX, desiredDirZ);
      this._yaw = this._interpolateYaw(this._yaw, desiredYaw, clampedDt);
    } else if (horizSpeed > 0.05) {
      const desiredYaw = Math.atan2(this._velX, this._velZ);
      this._yaw = this._interpolateYaw(this._yaw, desiredYaw, clampedDt);
    }

    // Step authoritative physics motor (NEVER touches any Three.js Mesh)
    this.getPosition(this._scratchPos);
    const prevX = this._scratchPos.x;
    const prevZ = this._scratchPos.z;

    this._scratchDelta.x = this._velX * clampedDt;
    this._scratchDelta.y = desiredYDelta;
    this._scratchDelta.z = this._velZ * clampedDt;

    const motorResult = this._stepPhysicsMotor(clampedDt);
    if (motorResult) {
      if (motorResult.velocity) {
        this._velX = Number.isFinite(motorResult.velocity.x) ? motorResult.velocity.x : this._velX;
        this._velY = Number.isFinite(motorResult.velocity.y) ? motorResult.velocity.y : 0;
        this._velZ = Number.isFinite(motorResult.velocity.z) ? motorResult.velocity.z : this._velZ;
      }
      if (Number.isFinite(motorResult.yaw)) this._yaw = motorResult.yaw;
      if (typeof motorResult.grounded === 'boolean') this._grounded = motorResult.grounded;
      if (Number.isInteger(motorResult.floorId)) this._floorId = motorResult.floorId;
      if (Number.isInteger(motorResult.domainId)) this._domainId = motorResult.domainId;
    }

    // Check post-step waypoint arrival or blocked stall
    if (this._activePath && hasDesiredMove) {
      this.getPosition(this._scratchPos);
      const movedXZ = Math.hypot(this._scratchPos.x - prevX, this._scratchPos.z - prevZ);
      const path = this._activePath;
      const wp = path.waypoints[path.index];
      const distToWp = Math.hypot(wp.x - this._scratchPos.x, wp.z - this._scratchPos.z);
      const isFinal = path.index === path.waypoints.length - 1;

      if (isFinal && distToWp <= this.config.arrivalRadius) {
        arrivedThisTick = true;
        arrivedPath = path;
        this._activePath = null;
        this._stallTicks = 0;
        this._velX = 0;
        this._velY = 0;
        this._velZ = 0;
      } else if (movedXZ < this.config.stallThresholdM && desiredSpeed > 0.1) {
        this._stallTicks += 1;
        if (this._stallTicks >= this.config.maxStallTicks) {
          this.cancelPath('BLOCKED');
        }
      } else {
        this._stallTicks = 0;
      }
    }

    if (arrivedThisTick && arrivedPath) {
      this._intentSource = MOVEMENT_INTENT_SOURCES.IDLE;
      this._setMode(MOVEMENT_MODES.IDLE);
      const arrivalInfo = {
        requestSeq: arrivedPath.seq,
        position: this.getPosition(),
        goal: arrivedPath.goal,
        reachable: arrivedPath.reachable,
        truncated: arrivedPath.truncated,
      };
      if (typeof arrivedPath.onArrive === 'function') arrivedPath.onArrive(arrivalInfo);
      if (this._onPathArrived) this._onPathArrived(arrivalInfo);
    } else if (!hasManual && !this._activePath && Math.hypot(this._velX, this._velZ) < 0.01) {
      this._velX = 0;
      this._velZ = 0;
      this._intentSource = MOVEMENT_INTENT_SOURCES.IDLE;
      this._setMode(MOVEMENT_MODES.IDLE);
    }

    const snapshot = this._buildVisualSyncSnapshot();
    if (this._onVisualSync) {
      this._onVisualSync(snapshot);
    }
    return snapshot;
  }

  dispose() {
    if (this._disposed) return;
    this.cancelPath('DISPOSED');
    this._disposed = true;
    this._cancelListeners.clear();
    this.camera = null;
  }

  // ---- Internal Helpers ----

  _handleManualDirectionalOverride(source = MOVEMENT_INTENT_SOURCES.KEYBOARD) {
    this._intentGeneration += 1;
    this._intentSource = source;
    const hadActiveOrPending = this._activePath !== null || this._pendingPathSeq !== 0;
    if (hadActiveOrPending) {
      this._manualOverrideCount += 1;
      this.cancelPath('MANUAL_OVERRIDE');
    } else {
      // Bump pathRequestSeq defensively even if called mid-frame before path attaches
      this.pathRequestSeq += 1;
    }
    this._setMode(MOVEMENT_MODES.WASD);
  }

  _readNavRevision() {
    if (!this.navProvider) return null;
    if (typeof this.navProvider.getRevision === 'function') {
      const r = this.navProvider.getRevision();
      return Number.isFinite(r) ? r : null;
    }
    return Number.isFinite(this.navProvider.revision) ? this.navProvider.revision : null;
  }

  /**
   * Clamp or truncate an unreachable click-to-move goal cleanly using:
   * 1. Explicit `spatialClampGoal(from, goal, opts)` hook
   * 2. `navProvider.clampGoal(from, goal, opts)`
   * 3. `spatialWorld.raycast(fromEye, dir, dist)` obstacle truncation
   * 4. `navProvider.findNearestReachable(goal, opts)` fallback
   */
  _resolveClampedGoal(startPos, rawGoal, options) {
    if (this.spatialClampGoal) {
      const res = this.spatialClampGoal(startPos, rawGoal, {
        floorId: this._floorId,
        domainId: this._domainId,
        capsuleRadius: this.config.capsuleRadius,
        options,
      });
      if (res && res.point) {
        return {
          goal: toFinitePoint(res.point, rawGoal),
          clamped: Boolean(res.clamped || res.truncated),
          reachable: res.reachable !== false && !res.clamped && !res.truncated,
          blockedAtOrigin: Boolean(res.blockedAtOrigin),
          reason: res.reason || null,
        };
      }
      if (res && res.blockedAtOrigin) {
        return {
          goal: startPos,
          clamped: true,
          reachable: false,
          blockedAtOrigin: true,
          reason: res.reason || 'UNREACHABLE',
        };
      }
    }

    if (this.navProvider && typeof this.navProvider.clampGoal === 'function') {
      const res = this.navProvider.clampGoal(startPos, rawGoal, {
        floorId: this._floorId,
        domainId: this._domainId,
      });
      if (res && res.point) {
        return {
          goal: toFinitePoint(res.point, rawGoal),
          clamped: Boolean(res.clamped || res.truncated),
          reachable: res.reachable !== false && !res.clamped && !res.truncated,
          blockedAtOrigin: Boolean(res.blockedAtOrigin),
          reason: res.reason || null,
        };
      }
    }

    // If no navProvider is handling pathfinding around walls, use SpatialWorldQuery.raycast
    // to truncate straight-line click goals cleanly before blocking obstacles.
    if (
      !this.navProvider &&
      this.spatialWorld &&
      typeof this.spatialWorld.raycast === 'function'
    ) {
      const dx = rawGoal.x - startPos.x;
      const dy = rawGoal.y - startPos.y;
      const dz = rawGoal.z - startPos.z;
      const dist = Math.hypot(dx, dy, dz);
      if (dist > 1e-4) {
        const origin = { x: startPos.x, y: startPos.y + 0.5, z: startPos.z };
        const dir = { x: dx / dist, y: dy / dist, z: dz / dist };
        const hit = this.spatialWorld.raycast(origin, dir, dist, options.layerMask);
        if (hit && Number.isFinite(hit.distance) && hit.distance < dist) {
          const backoff = this.config.capsuleRadius + this.config.boundaryBackoffMargin;
          const clampedDist = Math.max(0, hit.distance - backoff);
          if (clampedDist < 0.05) {
            return {
              goal: startPos,
              clamped: true,
              reachable: false,
              blockedAtOrigin: true,
              reason: 'BLOCKED_AT_ORIGIN',
            };
          }
          return {
            goal: {
              x: startPos.x + dir.x * clampedDist,
              y: startPos.y + dir.y * clampedDist,
              z: startPos.z + dir.z * clampedDist,
            },
            clamped: true,
            reachable: false,
            blockedAtOrigin: false,
            reason: 'CLAMPED_TO_OBSTACLE',
          };
        }
      }
    }

    return { goal: rawGoal, clamped: false, reachable: true, blockedAtOrigin: false, reason: null };
  }

  _finalizePathResponse({
    requestSeq,
    expectedSessionId,
    expectedNavRevision,
    startPos,
    rawGoal,
    effectiveGoal,
    preClamped,
    preClampReason,
    allowClampToBoundary,
    targetMode,
    options,
    rawPathResult,
  }) {
    if (this._pendingPathSeq === requestSeq) {
      this._pendingPathSeq = 0;
    }

    // Strict stale-response guards:
    // 1. Sequence number advanced (newer click, WASD override, or cancel)
    // 2. Controller disposed
    // 3. Session changed
    // 4. NavMesh revision changed
    // 5. Manual WASD/stick input currently held
    const currentNavRevision = this._readNavRevision();
    const resultNavRevision =
      rawPathResult && !Array.isArray(rawPathResult) && Number.isFinite(rawPathResult.navRevision)
        ? rawPathResult.navRevision
        : null;

    let staleReason = null;
    if (this._disposed) {
      staleReason = 'DISPOSED';
    } else if (requestSeq !== this.pathRequestSeq) {
      staleReason = 'STALE_REQUEST';
    } else if (expectedSessionId !== null && expectedSessionId !== this.sessionId) {
      staleReason = 'SESSION_MISMATCH';
    } else if (
      resultNavRevision !== null &&
      currentNavRevision !== null &&
      resultNavRevision !== currentNavRevision
    ) {
      staleReason = 'NAV_REVISION_MISMATCH';
    } else if (
      expectedNavRevision !== null &&
      currentNavRevision !== null &&
      expectedNavRevision !== currentNavRevision
    ) {
      staleReason = 'NAV_REVISION_MISMATCH';
    } else if (this.hasManualInput()) {
      staleReason = 'MANUAL_OVERRIDE';
    }

    if (staleReason) {
      this._stalePathRejections += 1;
      const rej = {
        accepted: false,
        stale: true,
        reachable: false,
        truncated: false,
        reason: staleReason,
        requestSeq,
      };
      if (this._onPathRejected) this._onPathRejected(rej);
      return rej;
    }

    // Unpack rawPathResult (either Array<Vec3> or { waypoints, reachable, truncated, reason })
    let rawWaypoints = Array.isArray(rawPathResult)
      ? rawPathResult
      : Array.isArray(rawPathResult?.waypoints)
        ? rawPathResult.waypoints
        : [];
    let reachable = Array.isArray(rawPathResult)
      ? rawWaypoints.length >= 2 && !preClamped
      : rawPathResult?.reachable !== false && !preClamped;
    let truncated = Array.isArray(rawPathResult)
      ? preClamped
      : Boolean(rawPathResult?.truncated || preClamped);
    let reason = Array.isArray(rawPathResult)
      ? preClampReason
      : rawPathResult?.reason || preClampReason || null;

    // If pathfinder returned empty for an unreachable goal and boundary clamping is allowed,
    // ask `navProvider.findNearestReachable` or `spatialWorld.raycast` to truncate cleanly.
    if (rawWaypoints.length < 2 && allowClampToBoundary) {
      const fallback = this._tryFallbackBoundaryClamp(startPos, rawGoal, options);
      if (fallback && fallback.waypoints.length >= 2) {
        rawWaypoints = fallback.waypoints;
        reachable = false;
        truncated = true;
        reason = fallback.reason || 'CLAMPED_TO_BOUNDARY';
      }
    }

    let waypoints = normalizeWaypoints(rawWaypoints, startPos.y);

    // Optional combat movement budget trimming
    if (Number.isFinite(options.combatMoveBudget) && waypoints.length >= 2) {
      const budgetTrimmed = trimWaypointsToBudget(waypoints, options.combatMoveBudget);
      if (budgetTrimmed.length < waypoints.length) {
        truncated = true;
        reason = reason || 'COMBAT_BUDGET_TRUNCATED';
      }
      waypoints = budgetTrimmed;
    }

    if (waypoints.length < 2) {
      const rej = {
        accepted: false,
        stale: false,
        reachable: false,
        truncated: false,
        reason: reason || 'UNREACHABLE',
        requestSeq,
      };
      if (this._onPathRejected) this._onPathRejected(rej);
      return rej;
    }

    // If strict reachability was required (e.g. ApproachInteractController), do NOT silently
    // treat a truncated/unreachable boundary path as reachable!
    if (!allowClampToBoundary && (!reachable || truncated)) {
      const rej = {
        accepted: false,
        stale: false,
        reachable: false,
        truncated,
        reason: reason || 'UNREACHABLE',
        requestSeq,
      };
      if (this._onPathRejected) this._onPathRejected(rej);
      return rej;
    }

    const finalGoal = waypoints[waypoints.length - 1];
    this._activePath = {
      seq: requestSeq,
      waypoints,
      index: 1,
      goal: { x: finalGoal.x, y: finalGoal.y, z: finalGoal.z },
      requestedGoal: effectiveGoal,
      reachable,
      truncated,
      reason,
      mode: targetMode,
      speedOverride: Number.isFinite(options.speed) ? options.speed : null,
      onArrive: typeof options.onArrive === 'function' ? options.onArrive : null,
      onCancel: typeof options.onCancel === 'function' ? options.onCancel : null,
    };
    this._stallTicks = 0;
    this._intentGeneration += 1;
    this._intentSource =
      targetMode === MOVEMENT_MODES.APPROACH
        ? MOVEMENT_INTENT_SOURCES.APPROACH
        : targetMode === MOVEMENT_MODES.COMBAT_MOVE
          ? MOVEMENT_INTENT_SOURCES.COMBAT
          : MOVEMENT_INTENT_SOURCES.CLICK;
    this._setMode(targetMode);

    const accepted = {
      accepted: true,
      stale: false,
      requestSeq,
      waypoints,
      goal: this._activePath.goal,
      reachable,
      truncated,
      reason,
    };
    if (this._onPathAccepted) this._onPathAccepted(accepted);
    return accepted;
  }

  _tryFallbackBoundaryClamp(startPos, rawGoal, options) {
    if (this.navProvider && typeof this.navProvider.findNearestReachable === 'function') {
      const nearest = this.navProvider.findNearestReachable(rawGoal, {
        from: startPos,
        floorId: this._floorId,
        domainId: this._domainId,
      });
      if (nearest && Number.isFinite(nearest.x) && Number.isFinite(nearest.z)) {
        const clampedGoal = toFinitePoint(nearest, startPos);
        const dist = Math.hypot(clampedGoal.x - startPos.x, clampedGoal.z - startPos.z);
        if (dist > this.config.arrivalRadius) {
          if (typeof this.navProvider.findPath === 'function') {
            const sub = this.navProvider.findPath(startPos, clampedGoal, {
              actorId: this.actorId,
              floorId: this._floorId,
              domainId: this._domainId,
              allowPartial: false,
              isBoundaryFallback: true,
            });
            // Only use synchronous fallback result here
            if (sub && typeof sub.then !== 'function') {
              const wps = Array.isArray(sub) ? sub : sub.waypoints;
              if (Array.isArray(wps) && wps.length >= 2) {
                return { waypoints: wps, reason: 'CLAMPED_TO_NEAREST_REACHABLE' };
              }
            }
          }
          return { waypoints: [startPos, clampedGoal], reason: 'CLAMPED_TO_NEAREST_REACHABLE' };
        }
      }
    }

    if (this.spatialWorld && typeof this.spatialWorld.raycast === 'function') {
      const dx = rawGoal.x - startPos.x;
      const dy = rawGoal.y - startPos.y;
      const dz = rawGoal.z - startPos.z;
      const dist = Math.hypot(dx, dy, dz);
      if (dist > 1e-4) {
        const origin = { x: startPos.x, y: startPos.y + 0.5, z: startPos.z };
        const dir = { x: dx / dist, y: dy / dist, z: dz / dist };
        const hit = this.spatialWorld.raycast(origin, dir, dist, options.layerMask);
        if (hit && Number.isFinite(hit.distance)) {
          const backoff = this.config.capsuleRadius + this.config.boundaryBackoffMargin;
          const clampedDist = Math.max(0, hit.distance - backoff);
          if (clampedDist > this.config.arrivalRadius) {
            return {
              waypoints: [
                startPos,
                {
                  x: startPos.x + dir.x * clampedDist,
                  y: startPos.y + dir.y * clampedDist,
                  z: startPos.z + dir.z * clampedDist,
                },
              ],
              reason: 'CLAMPED_TO_RAYCAST_BOUNDARY',
            };
          }
        }
      }
    }

    return null;
  }

  _getManualMoveSpeed() {
    if (this._stealth) {
      return Number.isFinite(this.config.stealthSpeed)
        ? this.config.stealthSpeed
        : this.config.walkSpeed;
    }
    if (this._keys.sprint) return this.config.sprintSpeed;
    if (this._keys.walk) return this.config.walkSpeed;
    return this.config.runSpeed;
  }

  _getPathMoveSpeed(path) {
    if (path && Number.isFinite(path.speedOverride)) return path.speedOverride;
    if (this._keys.sprint) return this.config.sprintSpeed;
    return this.config.runSpeed;
  }

  _interpolateYaw(currentYaw, desiredYaw, dt) {
    const delta = shortestAngleDelta(currentYaw, desiredYaw);
    if (Math.abs(delta) < 1e-6) return normalizeAngleRad(desiredYaw);
    const alpha =
      this.config.turnTau > 1e-6 ? 1 - Math.exp(-dt / this.config.turnTau) : 1;
    const dampedStep = delta * alpha;
    const maxStep = this.config.maxTurnRateRad * dt;
    const clampedStep = clampScalar(dampedStep, -maxStep, maxStep);
    return normalizeAngleRad(currentYaw + clampedStep);
  }

  _stepPhysicsMotor(dt) {
    const req = this._scratchStepReq;
    req.dt = dt;
    req.yaw = this._yaw;
    req.floorId = this._floorId;
    req.domainId = this._domainId;
    req.mode = this.mode;
    req.desiredVelocity.x = this._velX;
    req.desiredVelocity.y = this._velY;
    req.desiredVelocity.z = this._velZ;

    if (typeof this.physicsMotor.step === 'function') {
      return this.physicsMotor.step(req);
    }
    if (typeof this.physicsMotor.move === 'function') {
      return this.physicsMotor.move(this._scratchDelta, dt, req);
    }
    return null;
  }

  _setMode(nextMode) {
    if (this.mode === nextMode) return;
    const prev = this.mode;
    this.mode = nextMode;
    if (this._onModeChange) {
      this._onModeChange(nextMode, prev);
    }
  }

  _emitPathCancelled(reason, prevPath) {
    const info = { reason, requestSeq: prevPath?.seq ?? this.pathRequestSeq, tick: this._tickCount };
    if (this._onPathCancelled) this._onPathCancelled(info);
    for (const listener of this._cancelListeners) {
      listener(info);
    }
  }

  _buildVisualSyncSnapshot() {
    const pos = this.getPosition();
    const speed = Math.hypot(this._velX, this._velZ);
    return {
      position: { x: pos.x, y: pos.y, z: pos.z },
      velocity: { x: this._velX, y: this._velY, z: this._velZ },
      yaw: this._yaw,
      mode: this.mode,
      speed,
      moving: speed > 0.01,
      grounded: this._grounded,
      floorId: this._floorId,
      domainId: this._domainId,
      pathRequestSeq: this.pathRequestSeq,
      intentGeneration: this._intentGeneration,
      stealth: this._stealth,
    };
  }
}

export function createPlayerMovementController(options = {}) {
  return new PlayerMovementController(options);
}
