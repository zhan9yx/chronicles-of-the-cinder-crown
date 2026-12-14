/**
 * @file src/controllers/CameraOrbitController.js
 * WP-02-02 Damped Orbit Camera Controller & Zero-Allocation Horizontal Basis.
 *
 * Responsibilities:
 * - Smooth right-mouse-drag & Q/E (and gamepad right-stick) yaw/pitch orbit
 * - Normalized, frame-rate-independent damped scroll zoom (macOS trackpad & mouse wheel)
 * - Strictly bounded exploration pitch (24 deg .. 62 deg default)
 * - Clean camera profile stack (`exploration`, `dialogue`, `tactical`, `mounted`, `ship`)
 *   so mode switches never suffer from conflicting distance/pitch clamps
 * - Zero-allocation horizontal XZ basis (`getHorizontalBasis(outForward, outRight)`)
 *   aligned with canonical right-handed +Y up coordinates (src/contracts/Spatial.d.ts)
 * - Optional Wave 3 `CameraCollision` plug-in resolver hook
 */

export const DEG_TO_RAD = Math.PI / 180;
export const RAD_TO_DEG = 180 / Math.PI;

const TWO_PI = Math.PI * 2;
const BASIS_EPSILON_SQ = 1e-8;

export const CAMERA_PROFILE_NAMES = Object.freeze({
  EXPLORATION: 'exploration',
  DIALOGUE: 'dialogue',
  TACTICAL: 'tactical',
  OVERHEAD: 'overhead',
  PLACEMENT: 'placement',
  MOUNTED: 'mounted',
  SHIP: 'ship',
});

/**
 * Clamp scalar value to [min, max].
 */
export function clampScalar(value, min, max) {
  if (!Number.isFinite(value)) return min;
  if (value < min) return min;
  if (value > max) return max;
  return value;
}

/**
 * Wrap angle in radians to (-PI, PI].
 */
export function normalizeAngleRad(angleRad) {
  if (!Number.isFinite(angleRad)) return 0;
  let a = angleRad % TWO_PI;
  if (a > Math.PI) a -= TWO_PI;
  if (a <= -Math.PI) a += TWO_PI;
  return a;
}

/**
 * Shortest signed angular difference from `fromRad` to `toRad` in [-PI, PI].
 */
export function shortestAngleDelta(fromRad, toRad) {
  const diff = (Number.isFinite(toRad) ? toRad : 0) - (Number.isFinite(fromRad) ? fromRad : 0);
  return Math.atan2(Math.sin(diff), Math.cos(diff));
}

/**
 * Frame-rate-independent exponential damping with time constant `tauSec`.
 */
export function dampScalar(current, target, tauSec, dt) {
  if (!Number.isFinite(dt) || dt <= 0) return current;
  if (!Number.isFinite(tauSec) || tauSec <= 1e-6) return target;
  const alpha = 1 - Math.exp(-dt / tauSec);
  return current + (target - current) * alpha;
}

/**
 * Normalize DOM wheel delta across pixel (0), line (1), and page (2) deltaModes,
 * clamping single-event impulses to avoid trackpad/wheel spikes.
 */
export function normalizeWheelDelta(deltaY, deltaMode = 0, maxAbsPx = 180) {
  const raw = Number(deltaY);
  if (!Number.isFinite(raw) || raw === 0) return 0;
  let px = raw;
  if (deltaMode === 1) {
    px = raw * 16;
  } else if (deltaMode === 2) {
    px = raw * 120;
  }
  const cap = Number.isFinite(maxAbsPx) && maxAbsPx > 0 ? maxAbsPx : 180;
  return clampScalar(px, -cap, cap);
}

/**
 * Build a validated, immutable camera profile descriptor.
 */
export function createCameraProfile(baseOrName, overrides = {}) {
  const base =
    typeof baseOrName === 'string'
      ? CAMERA_PROFILES[baseOrName] || CAMERA_PROFILES.exploration
      : baseOrName || {};
  const merged = { ...base, ...(overrides || {}) };

  const minPitchDeg = Number.isFinite(merged.minPitchDeg)
    ? merged.minPitchDeg
    : Number.isFinite(merged.minPitch)
      ? merged.minPitch * RAD_TO_DEG
      : 24;
  const maxPitchDeg = Number.isFinite(merged.maxPitchDeg)
    ? merged.maxPitchDeg
    : Number.isFinite(merged.maxPitch)
      ? merged.maxPitch * RAD_TO_DEG
      : 62;

  const clampedMinPitchDeg = clampScalar(Math.min(minPitchDeg, maxPitchDeg), 1, 89);
  const clampedMaxPitchDeg = clampScalar(Math.max(minPitchDeg, maxPitchDeg), clampedMinPitchDeg, 89);

  const defaultPitchDeg = clampScalar(
    Number.isFinite(merged.defaultPitchDeg)
      ? merged.defaultPitchDeg
      : Number.isFinite(merged.defaultPitch)
        ? merged.defaultPitch * RAD_TO_DEG
        : 42,
    clampedMinPitchDeg,
    clampedMaxPitchDeg
  );

  const rawMinDist = Number.isFinite(merged.minDistance) ? Math.max(0.5, merged.minDistance) : 3.0;
  const rawMaxDist = Number.isFinite(merged.maxDistance) ? Math.max(rawMinDist, merged.maxDistance) : 28.0;
  const defaultDistance = clampScalar(
    Number.isFinite(merged.defaultDistance) ? merged.defaultDistance : 8.0,
    rawMinDist,
    rawMaxDist
  );

  return Object.freeze({
    name: String(merged.name || (typeof baseOrName === 'string' ? baseOrName : 'custom')),
    minPitchDeg: clampedMinPitchDeg,
    maxPitchDeg: clampedMaxPitchDeg,
    defaultPitchDeg,
    minPitch: clampedMinPitchDeg * DEG_TO_RAD,
    maxPitch: clampedMaxPitchDeg * DEG_TO_RAD,
    defaultPitch: defaultPitchDeg * DEG_TO_RAD,
    minDistance: rawMinDist,
    maxDistance: rawMaxDist,
    defaultDistance,
    fov: clampScalar(Number.isFinite(merged.fov) ? merged.fov : 36, 18, 95),
    orbitDampingTau: Math.max(0, Number.isFinite(merged.orbitDampingTau) ? merged.orbitDampingTau : 0.08),
    zoomDampingTau: Math.max(0, Number.isFinite(merged.zoomDampingTau) ? merged.zoomDampingTau : 0.12),
    targetDampingTau: Math.max(0, Number.isFinite(merged.targetDampingTau) ? merged.targetDampingTau : 0.085),
    allowOrbit: merged.allowOrbit !== false,
    allowZoom: merged.allowZoom !== false,
    allowPan: merged.allowPan !== false,
  });
}

/**
 * Canonical built-in camera profiles with disjoint, non-conflicting bounds.
 */
export const CAMERA_PROFILES = Object.freeze({
  exploration: Object.freeze({
    name: 'exploration',
    minPitchDeg: 24,
    maxPitchDeg: 62,
    defaultPitchDeg: 42,
    minPitch: 24 * DEG_TO_RAD,
    maxPitch: 62 * DEG_TO_RAD,
    defaultPitch: 42 * DEG_TO_RAD,
    minDistance: 3.0,
    maxDistance: 28.0,
    defaultDistance: 8.0,
    fov: 36,
    orbitDampingTau: 0.08,
    zoomDampingTau: 0.12,
    targetDampingTau: 0.085,
    allowOrbit: true,
    allowZoom: true,
    allowPan: true,
  }),
  dialogue: Object.freeze({
    name: 'dialogue',
    minPitchDeg: 10,
    maxPitchDeg: 45,
    defaultPitchDeg: 17,
    minPitch: 10 * DEG_TO_RAD,
    maxPitch: 45 * DEG_TO_RAD,
    defaultPitch: 17 * DEG_TO_RAD,
    minDistance: 2.2,
    maxDistance: 8.0,
    defaultDistance: 3.9,
    fov: 29,
    orbitDampingTau: 0.11,
    zoomDampingTau: 0.14,
    targetDampingTau: 0.12,
    allowOrbit: false,
    allowZoom: false,
    allowPan: false,
  }),
  tactical: Object.freeze({
    name: 'tactical',
    minPitchDeg: 22,
    maxPitchDeg: 80,
    defaultPitchDeg: 52,
    minPitch: 22 * DEG_TO_RAD,
    maxPitch: 80 * DEG_TO_RAD,
    defaultPitch: 52 * DEG_TO_RAD,
    minDistance: 5.5,
    maxDistance: 28.0,
    defaultDistance: 16.0,
    fov: 36,
    orbitDampingTau: 0.08,
    zoomDampingTau: 0.11,
    targetDampingTau: 0.085,
    allowOrbit: true,
    allowZoom: true,
    allowPan: true,
  }),
  overhead: Object.freeze({
    name: 'overhead',
    minPitchDeg: 62,
    maxPitchDeg: 80,
    defaultPitchDeg: 76,
    minPitch: 62 * DEG_TO_RAD,
    maxPitch: 80 * DEG_TO_RAD,
    defaultPitch: 76 * DEG_TO_RAD,
    minDistance: 14.0,
    maxDistance: 32.0,
    defaultDistance: 20.0,
    fov: 36,
    orbitDampingTau: 0.065,
    zoomDampingTau: 0.105,
    targetDampingTau: 0.12,
    allowOrbit: true,
    allowZoom: true,
    allowPan: true,
  }),
  placement: Object.freeze({
    name: 'placement',
    minPitchDeg: 26,
    maxPitchDeg: 78,
    defaultPitchDeg: 50,
    minPitch: 26 * DEG_TO_RAD,
    maxPitch: 78 * DEG_TO_RAD,
    defaultPitch: 50 * DEG_TO_RAD,
    minDistance: 5.0,
    maxDistance: 26.0,
    defaultDistance: 13.0,
    fov: 36,
    orbitDampingTau: 0.065,
    zoomDampingTau: 0.105,
    targetDampingTau: 0.1,
    allowOrbit: true,
    allowZoom: true,
    allowPan: true,
  }),
  mounted: Object.freeze({
    name: 'mounted',
    minPitchDeg: 18,
    maxPitchDeg: 62,
    defaultPitchDeg: 34,
    minPitch: 18 * DEG_TO_RAD,
    maxPitch: 62 * DEG_TO_RAD,
    defaultPitch: 34 * DEG_TO_RAD,
    minDistance: 4.5,
    maxDistance: 24.0,
    defaultDistance: 10.5,
    fov: 40,
    orbitDampingTau: 0.08,
    zoomDampingTau: 0.12,
    targetDampingTau: 0.075,
    allowOrbit: true,
    allowZoom: true,
    allowPan: false,
  }),
  ship: Object.freeze({
    name: 'ship',
    minPitchDeg: 18,
    maxPitchDeg: 68,
    defaultPitchDeg: 36,
    minPitch: 18 * DEG_TO_RAD,
    maxPitch: 68 * DEG_TO_RAD,
    defaultPitch: 36 * DEG_TO_RAD,
    minDistance: 8.0,
    maxDistance: 42.0,
    defaultDistance: 18.0,
    fov: 42,
    orbitDampingTau: 0.1,
    zoomDampingTau: 0.14,
    targetDampingTau: 0.1,
    allowOrbit: true,
    allowZoom: true,
    allowPan: false,
  }),
});

/**
 * Zero-allocation horizontal XZ basis from orbit yaw angle.
 * Orbit camera sits at `target + (sin(yaw), *, cos(yaw))` and looks toward `target`:
 * - `camForwardXZ = (-sin(yaw), 0, -cos(yaw))` (screen-up projected to XZ)
 * - `camRightXZ   = ( cos(yaw), 0, -sin(yaw))` (= camForwardXZ x +Y)
 */
export function computeHorizontalBasisFromYaw(yawRad, outForward, outRight) {
  const y = Number.isFinite(yawRad) ? yawRad : 0;
  const sinY = Math.sin(y);
  const cosY = Math.cos(y);
  if (outForward) {
    outForward.x = -sinY;
    outForward.y = 0;
    outForward.z = -cosY;
  }
  if (outRight) {
    outRight.x = cosY;
    outRight.y = 0;
    outRight.z = -sinY;
  }
  return true;
}

// Module-private scratch vector reused by computeCameraHorizontalBasis for zero-GC Three.js camera projection.
const _scratchWorldDir = { x: 0, y: 0, z: -1 };
// Three.js Camera.getWorldDirection(v) expects `.set(x, y, z)` and `.normalize()` / `.applyQuaternion()` if Vector3,
// so if `camera.matrixWorld` exists we read the -Z column directly without requiring THREE.Vector3!

/**
 * Zero-allocation universal camera horizontal XZ basis extractor.
 * Accepts:
 * - `CameraOrbitController` or `BG3CameraController` (via `getHorizontalBasis`)
 * - `SceneRenderer3D` (via `getCameraHorizontalBasis`)
 * - Any `THREE.Camera` (via `matrixWorld` -Z basis column or `getWorldDirection`)
 * - Plain `{ currentYaw }` / `{ yaw }` descriptor
 *
 * Strictly projects onto XZ (`y = 0`), unit-normalizes, and falls back to `lastValidForward`
 * when looking nearly straight down/up so top-down angles never cause NaN or direction flips.
 */
export function computeCameraHorizontalBasis(
  cameraSource,
  outForward,
  outRight,
  lastValidForward = null
) {
  if (!outForward || !outRight) return false;

  if (cameraSource && typeof cameraSource.getHorizontalBasis === 'function') {
    cameraSource.getHorizontalBasis(outForward, outRight);
    if (lastValidForward) {
      lastValidForward.x = outForward.x;
      lastValidForward.y = 0;
      lastValidForward.z = outForward.z;
    }
    return true;
  }

  if (cameraSource && typeof cameraSource.getCameraHorizontalBasis === 'function') {
    cameraSource.getCameraHorizontalBasis(outForward, outRight);
    if (lastValidForward) {
      lastValidForward.x = outForward.x;
      lastValidForward.y = 0;
      lastValidForward.z = outForward.z;
    }
    return true;
  }

  let fx = 0;
  let fz = 0;
  let resolved = false;

  // Prefer reading camera.matrixWorld directly for Three.js cameras (zero allocations, no Vector3 needed)
  if (
    cameraSource &&
    cameraSource.matrixWorld &&
    Array.isArray(cameraSource.matrixWorld.elements) &&
    cameraSource.matrixWorld.elements.length >= 11
  ) {
    if (typeof cameraSource.updateMatrixWorld === 'function') {
      cameraSource.updateMatrixWorld(false);
    }
    const e = cameraSource.matrixWorld.elements;
    // Column-major 4x4: local -Z world direction is (-e[8], -e[9], -e[10])
    fx = -e[8];
    fz = -e[10];
    resolved = true;
  } else if (cameraSource && typeof cameraSource.getWorldDirection === 'function') {
    // Support custom mock cameras exposing getWorldDirection(target)
    _scratchWorldDir.x = 0;
    _scratchWorldDir.y = 0;
    _scratchWorldDir.z = -1;
    const dir = cameraSource.getWorldDirection(_scratchWorldDir) || _scratchWorldDir;
    fx = Number(dir.x) || 0;
    fz = Number(dir.z) || 0;
    resolved = true;
  } else if (cameraSource && Number.isFinite(cameraSource.currentYaw)) {
    computeHorizontalBasisFromYaw(cameraSource.currentYaw, outForward, outRight);
    if (lastValidForward) {
      lastValidForward.x = outForward.x;
      lastValidForward.y = 0;
      lastValidForward.z = outForward.z;
    }
    return true;
  } else if (cameraSource && Number.isFinite(cameraSource.yaw)) {
    computeHorizontalBasisFromYaw(cameraSource.yaw, outForward, outRight);
    if (lastValidForward) {
      lastValidForward.x = outForward.x;
      lastValidForward.y = 0;
      lastValidForward.z = outForward.z;
    }
    return true;
  }

  if (resolved) {
    const lenSq = fx * fx + fz * fz;
    if (lenSq > BASIS_EPSILON_SQ) {
      const invLen = 1 / Math.sqrt(lenSq);
      outForward.x = fx * invLen;
      outForward.y = 0;
      outForward.z = fz * invLen;
      outRight.x = -outForward.z;
      outRight.y = 0;
      outRight.z = outForward.x;
      if (lastValidForward) {
        lastValidForward.x = outForward.x;
        lastValidForward.y = 0;
        lastValidForward.z = outForward.z;
      }
      return true;
    }
  }

  // Fallback to last valid horizontal forward (defaults to -Z)
  let fbX = lastValidForward && Number.isFinite(lastValidForward.x) ? lastValidForward.x : 0;
  let fbZ = lastValidForward && Number.isFinite(lastValidForward.z) ? lastValidForward.z : -1;
  const fbLenSq = fbX * fbX + fbZ * fbZ;
  if (fbLenSq > BASIS_EPSILON_SQ) {
    const invFb = 1 / Math.sqrt(fbLenSq);
    fbX *= invFb;
    fbZ *= invFb;
  } else {
    fbX = 0;
    fbZ = -1;
  }
  outForward.x = fbX;
  outForward.y = 0;
  outForward.z = fbZ;
  outRight.x = -fbZ;
  outRight.y = 0;
  outRight.z = fbX;
  return false;
}

/**
 * Damped Orbit Camera Controller with profile stack, right-drag / Q-E orbit,
 * exponential wheel zoom damping, and zero-allocation horizontal basis.
 */
export class CameraOrbitController {
  constructor(options = {}) {
    this.camera = options.camera || null;

    // Registry of named camera profiles (clone base profiles so instance overrides stay isolated)
    this._profiles = new Map();
    for (const [name, cfg] of Object.entries(CAMERA_PROFILES)) {
      this._profiles.set(name, cfg);
    }
    if (options.profiles && typeof options.profiles === 'object') {
      for (const [name, cfg] of Object.entries(options.profiles)) {
        this._profiles.set(name, createCameraProfile(name, { ...cfg, name }));
      }
    }

    // Allow constructor convenience overrides on the initial profile
    const initialProfileName =
      typeof options.profile === 'string' && this._profiles.has(options.profile)
        ? options.profile
        : CAMERA_PROFILE_NAMES.EXPLORATION;

    const ctorOverrides = {};
    if (Number.isFinite(options.minPitchDeg)) ctorOverrides.minPitchDeg = options.minPitchDeg;
    if (Number.isFinite(options.maxPitchDeg)) ctorOverrides.maxPitchDeg = options.maxPitchDeg;
    if (Number.isFinite(options.minPitch)) ctorOverrides.minPitch = options.minPitch;
    if (Number.isFinite(options.maxPitch)) ctorOverrides.maxPitch = options.maxPitch;
    if (Number.isFinite(options.minDistance)) ctorOverrides.minDistance = options.minDistance;
    if (Number.isFinite(options.maxDistance)) ctorOverrides.maxDistance = options.maxDistance;
    if (Number.isFinite(options.fov)) ctorOverrides.fov = options.fov;
    if (Number.isFinite(options.orbitDampingTau)) ctorOverrides.orbitDampingTau = options.orbitDampingTau;
    if (Number.isFinite(options.zoomDampingTau)) ctorOverrides.zoomDampingTau = options.zoomDampingTau;
    if (Number.isFinite(options.targetDampingTau)) ctorOverrides.targetDampingTau = options.targetDampingTau;

    if (Object.keys(ctorOverrides).length > 0) {
      const base = this._profiles.get(initialProfileName);
      this._profiles.set(initialProfileName, createCameraProfile(base, ctorOverrides));
    }

    this._activeProfileName = initialProfileName;
    this._activeProfile = this._profiles.get(initialProfileName);
    this._profileStack = [];

    // Control sensitivities & thresholds
    this.yawSensitivity = Number.isFinite(options.yawSensitivity) ? options.yawSensitivity : 0.004;
    this.pitchSensitivity = Number.isFinite(options.pitchSensitivity) ? options.pitchSensitivity : 0.003;
    this.pitchDragSign = options.invertPitchDrag ? -1 : 1;
    this.zoomWheelScale = Number.isFinite(options.zoomWheelScale) ? options.zoomWheelScale : 0.0012;
    this.orbitKeySpeedRad = Number.isFinite(options.orbitKeySpeedRad)
      ? options.orbitKeySpeedRad
      : 90 * DEG_TO_RAD;
    this.stickYawSpeedRad = Number.isFinite(options.stickYawSpeedRad)
      ? options.stickYawSpeedRad
      : 120 * DEG_TO_RAD;
    this.stickPitchSpeedRad = Number.isFinite(options.stickPitchSpeedRad)
      ? options.stickPitchSpeedRad
      : 70 * DEG_TO_RAD;
    this.stickDeadzone = Number.isFinite(options.stickDeadzone) ? options.stickDeadzone : 0.16;
    this.dragThresholdPx = Number.isFinite(options.dragThresholdPx) ? options.dragThresholdPx : 5;
    this.maxWheelDeltaPx = Number.isFinite(options.maxWheelDeltaPx) ? options.maxWheelDeltaPx : 180;
    this.panSensitivity = Number.isFinite(options.panSensitivity) ? options.panSensitivity : 0.0018;
    this.panKeySpeed = Number.isFinite(options.panKeySpeed) ? options.panKeySpeed : 14.0;
    this._followTargetProvider =
      typeof options.followTargetProvider === 'function' ? options.followTargetProvider : null;

    this.bounds = options.bounds
      ? { ...options.bounds }
      : {
          minX: -3200,
          maxX: 3200,
          minY: -380,
          maxY: 460,
          minZ: -3200,
          maxZ: 3200,
        };

    // Wave 3 CameraCollision hook: (targetPos, desiredCamPos, outResolvedPos) => outResolvedPos | void
    this._collisionResolver = typeof options.collisionResolver === 'function' ? options.collisionResolver : null;

    // Target and current damped spherical orbit state (zero-GC plain vectors)
    const initTarget = options.initialTarget || { x: 0, y: 0, z: 0 };
    this.target = {
      x: Number(initTarget.x) || 0,
      y: Number(initTarget.y) || 0,
      z: Number(initTarget.z) || 0,
    };
    this._clampTargetInPlace(this.target);
    this.currentTarget = { x: this.target.x, y: this.target.y, z: this.target.z };

    this.targetYaw = Number.isFinite(options.initialYaw) ? options.initialYaw : 0;
    this.currentYaw = this.targetYaw;

    const initPitchRad = Number.isFinite(options.initialPitch)
      ? options.initialPitch
      : Number.isFinite(options.initialPitchDeg)
        ? options.initialPitchDeg * DEG_TO_RAD
        : this._activeProfile.defaultPitch;
    this.targetPitch = clampScalar(initPitchRad, this._activeProfile.minPitch, this._activeProfile.maxPitch);
    this.currentPitch = this.targetPitch;

    const initDist = Number.isFinite(options.initialDistance)
      ? options.initialDistance
      : this._activeProfile.defaultDistance;
    this.targetDistance = clampScalar(
      initDist,
      this._activeProfile.minDistance,
      this._activeProfile.maxDistance
    );
    this.currentDistance = this.targetDistance;
    this._lastFollowDistance = this.targetDistance;
    this._collisionDistance = this.targetDistance;
    this._renderedDistance = this.targetDistance;

    this.targetFov = this._activeProfile.fov;
    this.currentFov = this.targetFov;

    // Pre-allocated camera output & basis buffers (zero per-frame allocations)
    this.cameraPosition = { x: 0, y: 0, z: 0 };
    this._desiredCamPos = { x: 0, y: 0, z: 0 };
    this._basisForward = { x: 0, y: 0, z: -1 };
    this._basisRight = { x: 1, y: 0, z: 0 };
    this._lastValidForward = { x: 0, y: 0, z: -1 };
    this._basisView = { forward: this._basisForward, right: this._basisRight };

    // Transient input state (orbit keys, WASD tactical pan keys, gamepad right stick, pointer drag/pan)
    this._orbitLeftHeld = false;
    this._orbitRightHeld = false;
    this._panKeys = { forward: false, backward: false, left: false, right: false };
    this._wasdPanEnabled = Boolean(options.wasdPanEnabled);
    this._stickX = 0;
    this._stickY = 0;
    this._dragActive = false;
    this._dragButton = -1;
    this._dragStarted = false;
    this._dragAccumPx = 0;
    this._lastPointerX = 0;
    this._lastPointerY = 0;
    this._lastInteractionWasDrag = false;
    this._panDragActive = false;
    this._panDragStarted = false;
    this._panDragAccumPx = 0;
    this._lastPanPointerX = 0;
    this._lastPanPointerY = 0;
    this._hasUserOverride = false;
    this._tacticalOverheadActive = false;
    this._disposed = false;

    this._syncCameraTransform();
  }

  // Legacy-friendly property aliases matching BG3CameraController conventions
  get yaw() {
    return this.targetYaw;
  }

  set yaw(val) {
    if (Number.isFinite(val)) this.targetYaw = val;
  }

  get pitch() {
    return this.targetPitch;
  }

  set pitch(val) {
    if (Number.isFinite(val)) {
      this.targetPitch = clampScalar(val, this._activeProfile.minPitch, this._activeProfile.maxPitch);
    }
  }

  get distance() {
    return this.targetDistance;
  }

  set distance(val) {
    if (Number.isFinite(val)) {
      this.targetDistance = clampScalar(
        val,
        this._activeProfile.minDistance,
        this._activeProfile.maxDistance
      );
    }
  }

  get minPitch() {
    return this._activeProfile.minPitch;
  }

  get maxPitch() {
    return this._activeProfile.maxPitch;
  }

  get minDistance() {
    return this._activeProfile.minDistance;
  }

  get maxDistance() {
    return this._activeProfile.maxDistance;
  }

  /**
   * Astra §6.3.3 explicit distance separation:
   * desiredDistance (player intent) vs collisionDistance (environment limit) vs renderedDistance.
   */
  get desiredDistance() {
    return this.targetDistance;
  }

  get collisionDistance() {
    return this._collisionDistance;
  }

  get renderedDistance() {
    return this._renderedDistance;
  }

  get hasUserOverride() {
    return this._hasUserOverride;
  }

  clearUserOverride() {
    this._hasUserOverride = false;
  }

  setFollowTargetProvider(providerFn) {
    this._followTargetProvider = typeof providerFn === 'function' ? providerFn : null;
  }

  setWasdPanEnabled(enabled) {
    const next = Boolean(enabled);
    if (!next && this._wasdPanEnabled) {
      this._panKeys.forward = false;
      this._panKeys.backward = false;
      this._panKeys.left = false;
      this._panKeys.right = false;
    }
    this._wasdPanEnabled = next;
  }

  isTacticalOverheadActive() {
    return (
      this._tacticalOverheadActive ||
      this._activeProfileName === CAMERA_PROFILE_NAMES.OVERHEAD ||
      this._activeProfileName === CAMERA_PROFILE_NAMES.TACTICAL
    );
  }

  /**
   * Register or update a named camera profile.
   */
  registerProfile(name, config) {
    const base = this._profiles.get(name) || CAMERA_PROFILES.exploration;
    const profile = createCameraProfile(base, { ...(config || {}), name });
    this._profiles.set(name, profile);
    if (this._activeProfileName === name) {
      this._activeProfile = profile;
      this._clampStateToActiveProfile();
    }
    return profile;
  }

  getProfile() {
    return this._activeProfile;
  }

  getProfileName() {
    return this._activeProfileName;
  }

  getProfileStackDepth() {
    return this._profileStack.length;
  }

  /**
   * Switch active camera profile cleanly without polluting other profiles' clamps.
   */
  setProfile(profileName, overrides = null, options = {}) {
    const base = this._profiles.get(profileName);
    if (!base) {
      throw new Error(`Unknown camera profile: "${profileName}"`);
    }
    const nextProfile = overrides ? createCameraProfile(base, { ...overrides, name: profileName }) : base;
    this._activeProfileName = profileName;
    this._activeProfile = nextProfile;

    if (options.applyDefaults) {
      this.targetPitch = nextProfile.defaultPitch;
      this.targetDistance = nextProfile.defaultDistance;
    }
    this.targetFov = nextProfile.fov;
    this._clampStateToActiveProfile();

    if (options.immediate) {
      this.currentTarget.x = this.target.x;
      this.currentTarget.y = this.target.y;
      this.currentTarget.z = this.target.z;
      this.currentYaw = this.targetYaw;
      this.currentPitch = this.targetPitch;
      this.currentDistance = this.targetDistance;
      this.currentFov = this.targetFov;
      this._syncCameraTransform();
    }
    return this._activeProfile;
  }

  /**
   * Push the current profile & pose onto the stack and transition into a new profile.
   */
  pushProfile(profileName, overrides = null, options = {}) {
    this._profileStack.push({
      profileName: this._activeProfileName,
      profile: this._activeProfile,
      targetX: this.target.x,
      targetY: this.target.y,
      targetZ: this.target.z,
      targetYaw: this.targetYaw,
      targetPitch: this.targetPitch,
      targetDistance: this.targetDistance,
      targetFov: this.targetFov,
    });
    return this.setProfile(profileName, overrides, options);
  }

  /**
   * Restore the previously pushed profile & pose cleanly with shortest-arc yaw continuity.
   */
  popProfile(options = {}) {
    if (this._profileStack.length === 0) return this._activeProfile;
    const saved = this._profileStack.pop();
    this._activeProfileName = saved.profileName;
    this._activeProfile = saved.profile;

    if (options.restorePose !== false) {
      this.target.x = saved.targetX;
      this.target.y = saved.targetY;
      this.target.z = saved.targetZ;
      this._clampTargetInPlace(this.target);

      const dYaw = shortestAngleDelta(this.currentYaw, saved.targetYaw);
      this.targetYaw = this.currentYaw + dYaw;
      this.targetPitch = clampScalar(saved.targetPitch, saved.profile.minPitch, saved.profile.maxPitch);
      this.targetDistance = clampScalar(
        saved.targetDistance,
        saved.profile.minDistance,
        saved.profile.maxDistance
      );
      this.targetFov = saved.targetFov;
    } else {
      this.targetFov = saved.profile.fov;
      this._clampStateToActiveProfile();
    }

    if (options.immediate) {
      this.currentTarget.x = this.target.x;
      this.currentTarget.y = this.target.y;
      this.currentTarget.z = this.target.z;
      this.currentYaw = this.targetYaw;
      this.currentPitch = this.targetPitch;
      this.currentDistance = this.targetDistance;
      this.currentFov = this.targetFov;
      this._syncCameraTransform();
    }
    return this._activeProfile;
  }

  /**
   * Enter dialogue over-the-shoulder framing using the dedicated `dialogue` profile
   * (zero conflict with exploration distance/pitch clamps).
   */
  enterDialogueProfile(speakerWorldPos, listenerWorldPos = null, options = {}) {
    const alreadyDialogue = this._activeProfileName === CAMERA_PROFILE_NAMES.DIALOGUE;
    if (!alreadyDialogue) {
      this.pushProfile(CAMERA_PROFILE_NAMES.DIALOGUE, options.profileOverrides || null, {
        applyDefaults: true,
      });
    } else if (options.profileOverrides) {
      this.setProfile(CAMERA_PROFILE_NAMES.DIALOGUE, options.profileOverrides);
    }

    const sx = Number(speakerWorldPos?.x) || 0;
    const sy = Number(speakerWorldPos?.y) || 0;
    const sz = Number(speakerWorldPos?.z) || 0;
    let lookX = sx;
    let lookY = sy + (Number.isFinite(options.headHeightOffset) ? options.headHeightOffset : 1.28);
    let lookZ = sz;

    let desiredYaw = this.currentYaw + 12 * DEG_TO_RAD;
    if (listenerWorldPos) {
      const lx = Number(listenerWorldPos.x) || 0;
      const ly = Number(listenerWorldPos.y) || sy;
      const lz = Number(listenerWorldPos.z) || 0;
      const dx = lx - sx;
      const dz = lz - sz;
      if (Math.hypot(dx, dz) > 0.25) {
        desiredYaw = Math.atan2(dx, dz) + 22 * DEG_TO_RAD;
        lookX += (lx - sx) * 0.18;
        lookY += (ly + 1.22 - lookY) * 0.18;
        lookZ += (lz - sz) * 0.18;
      }
    }

    this.target.x = lookX;
    this.target.y = lookY;
    this.target.z = lookZ;
    this._clampTargetInPlace(this.target);
    this.targetYaw = this.currentYaw + shortestAngleDelta(this.currentYaw, desiredYaw);
    this.targetPitch = clampScalar(
      Number.isFinite(options.pitch) ? options.pitch : this._activeProfile.defaultPitch,
      this._activeProfile.minPitch,
      this._activeProfile.maxPitch
    );
    this.targetDistance = clampScalar(
      Number.isFinite(options.distance) ? options.distance : this._activeProfile.defaultDistance,
      this._activeProfile.minDistance,
      this._activeProfile.maxDistance
    );
    this.targetFov = this._activeProfile.fov;

    if (options.immediate) {
      this.currentTarget.x = this.target.x;
      this.currentTarget.y = this.target.y;
      this.currentTarget.z = this.target.z;
      this.currentYaw = this.targetYaw;
      this.currentPitch = this.targetPitch;
      this.currentDistance = this.targetDistance;
      this.currentFov = this.targetFov;
      this._syncCameraTransform();
    }
    return this._activeProfile;
  }

  exitDialogueProfile(options = {}) {
    if (this._activeProfileName !== CAMERA_PROFILE_NAMES.DIALOGUE) return this._activeProfile;
    return this.popProfile(options);
  }

  enterTacticalProfile(centerWorldPos = null, options = {}) {
    const alreadyTactical = this._activeProfileName === CAMERA_PROFILE_NAMES.TACTICAL;
    if (!alreadyTactical) {
      this.pushProfile(CAMERA_PROFILE_NAMES.TACTICAL, options.profileOverrides || null, {
        applyDefaults: true,
      });
    } else if (options.profileOverrides) {
      this.setProfile(CAMERA_PROFILE_NAMES.TACTICAL, options.profileOverrides);
    }

    if (centerWorldPos) {
      this.target.x = Number(centerWorldPos.x) || 0;
      this.target.y = Number(centerWorldPos.y) || 0;
      this.target.z = Number(centerWorldPos.z) || 0;
      this._clampTargetInPlace(this.target);
    }
    if (Number.isFinite(options.distance)) {
      this.targetDistance = clampScalar(
        options.distance,
        this._activeProfile.minDistance,
        this._activeProfile.maxDistance
      );
    }
    if (Number.isFinite(options.pitch)) {
      this.targetPitch = clampScalar(
        options.pitch,
        this._activeProfile.minPitch,
        this._activeProfile.maxPitch
      );
    }
    if (Number.isFinite(options.yaw)) {
      this.targetYaw = this.currentYaw + shortestAngleDelta(this.currentYaw, options.yaw);
    }
    if (options.immediate) {
      this.currentTarget.x = this.target.x;
      this.currentTarget.y = this.target.y;
      this.currentTarget.z = this.target.z;
      this.currentYaw = this.targetYaw;
      this.currentPitch = this.targetPitch;
      this.currentDistance = this.targetDistance;
      this.currentFov = this.targetFov;
      this._syncCameraTransform();
    }
    return this._activeProfile;
  }

  exitTacticalProfile(options = {}) {
    if (this._activeProfileName !== CAMERA_PROFILE_NAMES.TACTICAL) return this._activeProfile;
    this._tacticalOverheadActive = false;
    return this.popProfile(options);
  }

  /**
   * Toggle Tactical Overhead view (`O` key) cleanly across Exploration, Combat, and Placement
   * while preserving the user's prior follow profile & zoom distance.
   */
  toggleTacticalOverhead(centerWorldPos = null, options = {}) {
    const targetProfileName = options.profileName || CAMERA_PROFILE_NAMES.OVERHEAD;
    if (
      this._activeProfileName === CAMERA_PROFILE_NAMES.OVERHEAD ||
      this._activeProfileName === CAMERA_PROFILE_NAMES.TACTICAL
    ) {
      this._tacticalOverheadActive = false;
      this.popProfile({
        restorePose: options.restorePose !== false,
        immediate: Boolean(options.immediate),
      });
      return { active: false, profile: this._activeProfileName };
    }

    if (this._activeProfileName === CAMERA_PROFILE_NAMES.EXPLORATION) {
      this._lastFollowDistance = this.targetDistance;
    }

    this.pushProfile(targetProfileName, options.profileOverrides || null, {
      applyDefaults: true,
      immediate: Boolean(options.immediate),
    });
    if (centerWorldPos) {
      this.focusOn(centerWorldPos, { immediate: Boolean(options.immediate) });
    }
    this._tacticalOverheadActive = true;
    return { active: true, profile: this._activeProfileName };
  }

  /**
   * Recenter camera on the active follow target (`Home` key), restoring the player's
   * remembered follow distance rather than resetting to a hardcoded distance.
   */
  recenterOnFollowTarget(fallbackPos = null, options = {}) {
    const pos = fallbackPos || (this._followTargetProvider ? this._followTargetProvider() : null);
    const restoreDistance = Number.isFinite(options.distance)
      ? options.distance
      : clampScalar(
          this._lastFollowDistance,
          this._activeProfile.minDistance,
          this._activeProfile.maxDistance
        );
    this.focusOn(pos || this.target, {
      distance: restoreDistance,
      immediate: Boolean(options.immediate),
    });
    this._hasUserOverride = false;
    return {
      target: { x: this.target.x, y: this.target.y, z: this.target.z },
      distance: this.targetDistance,
    };
  }

  setBounds(bounds) {
    this.bounds = { ...this.bounds, ...(bounds || {}) };
    this._clampTargetInPlace(this.target);
  }

  setCameraCollisionResolver(resolverFn) {
    this._collisionResolver = typeof resolverFn === 'function' ? resolverFn : null;
  }

  focusOn(worldPos, opts = {}) {
    if (worldPos) {
      this.target.x = Number(worldPos.x) || 0;
      this.target.y = Number.isFinite(worldPos.y) ? worldPos.y : this.target.y;
      this.target.z = Number(worldPos.z) || 0;
      this._clampTargetInPlace(this.target);
    }
    if (Number.isFinite(opts.yaw)) {
      this.targetYaw = opts.immediate
        ? opts.yaw
        : this.currentYaw + shortestAngleDelta(this.currentYaw, opts.yaw);
    }
    if (Number.isFinite(opts.pitch)) {
      this.targetPitch = clampScalar(
        opts.pitch,
        this._activeProfile.minPitch,
        this._activeProfile.maxPitch
      );
    }
    if (Number.isFinite(opts.distance)) {
      this.targetDistance = clampScalar(
        opts.distance,
        this._activeProfile.minDistance,
        this._activeProfile.maxDistance
      );
    }
    if (opts.immediate) {
      this.currentTarget.x = this.target.x;
      this.currentTarget.y = this.target.y;
      this.currentTarget.z = this.target.z;
      this.currentYaw = this.targetYaw;
      this.currentPitch = this.targetPitch;
      this.currentDistance = this.targetDistance;
      this.currentFov = this.targetFov;
      this._syncCameraTransform();
    }
  }

  setTarget(worldPos, immediate = false) {
    this.focusOn(worldPos, { immediate });
  }

  setYaw(yawRad, immediate = false) {
    if (!Number.isFinite(yawRad)) return;
    this.targetYaw = yawRad;
    if (immediate) {
      this.currentYaw = yawRad;
      this._syncCameraTransform();
    }
  }

  setPitch(pitchRad, immediate = false) {
    if (!Number.isFinite(pitchRad)) return;
    this.targetPitch = clampScalar(
      pitchRad,
      this._activeProfile.minPitch,
      this._activeProfile.maxPitch
    );
    if (immediate) {
      this.currentPitch = this.targetPitch;
      this._syncCameraTransform();
    }
  }

  setDistance(distanceM, immediate = false) {
    if (!Number.isFinite(distanceM)) return;
    this.targetDistance = clampScalar(
      distanceM,
      this._activeProfile.minDistance,
      this._activeProfile.maxDistance
    );
    if (immediate) {
      this.currentDistance = this.targetDistance;
      this._syncCameraTransform();
    }
  }

  /**
   * Apply pointer drag delta (pixels) to orbit yaw & clamped pitch.
   */
  applyOrbitDelta(deltaX, deltaY = 0, opts = {}) {
    if (!this._activeProfile.allowOrbit && !opts.force) return false;
    const dx = Number(deltaX) || 0;
    const dy = Number(deltaY) || 0;
    const yawSens = Number.isFinite(opts.yawSensitivity) ? opts.yawSensitivity : this.yawSensitivity;
    const pitchSens = Number.isFinite(opts.pitchSensitivity)
      ? opts.pitchSensitivity
      : this.pitchSensitivity;
    const pSign = Number.isFinite(opts.pitchDragSign) ? opts.pitchDragSign : this.pitchDragSign;

    this.targetYaw -= dx * yawSens;
    this.targetPitch = clampScalar(
      this.targetPitch + dy * pitchSens * pSign,
      this._activeProfile.minPitch,
      this._activeProfile.maxPitch
    );
    this._hasUserOverride = true;
    return true;
  }

  /**
   * Apply screen-space pan delta (pixels) projected onto camera horizontal XZ basis,
   * scaled by current distance and clamped to world bounds.
   */
  applyPanDelta(deltaX, deltaY = 0, opts = {}) {
    if (!this._activeProfile.allowPan && !opts.force) return false;
    const dx = Number(deltaX) || 0;
    const dy = Number(deltaY) || 0;
    if (dx === 0 && dy === 0) return false;

    const basis = this.getHorizontalBasis();
    const panScale =
      (Number.isFinite(opts.panSensitivity) ? opts.panSensitivity : this.panSensitivity) *
      Math.max(4, this.currentDistance);

    // Dragging mouse right pulls world right -> camera target moves opposite (-right)
    // Dragging mouse down pulls world down -> camera target moves forward (+forward)
    const moveRight = -dx * panScale;
    const moveForward = dy * panScale;

    this.target.x += basis.right.x * moveRight + basis.forward.x * moveForward;
    this.target.z += basis.right.z * moveRight + basis.forward.z * moveForward;
    this._clampTargetInPlace(this.target);
    this._hasUserOverride = true;
    return true;
  }

  /**
   * Apply continuous horizontal camera pan rate along camera XZ basis over `dt`.
   */
  applyPanRate(rightAxis, forwardAxis, dt, opts = {}) {
    if (!this._activeProfile.allowPan && !opts.force) return false;
    if (!Number.isFinite(dt) || dt <= 0) return false;
    let r = Number.isFinite(rightAxis) ? rightAxis : 0;
    let f = Number.isFinite(forwardAxis) ? forwardAxis : 0;
    const len = Math.hypot(r, f);
    if (len <= 1e-6) return false;
    if (len > 1) {
      r /= len;
      f /= len;
    }

    const basis = this.getHorizontalBasis();
    const baseSpeed = Number.isFinite(opts.panKeySpeed) ? opts.panKeySpeed : this.panKeySpeed;
    const distScale = clampScalar(this.currentDistance / 12, 0.6, 2.2);
    const step = baseSpeed * distScale * dt;

    this.target.x += (basis.right.x * r + basis.forward.x * f) * step;
    this.target.z += (basis.right.z * r + basis.forward.z * f) * step;
    this._clampTargetInPlace(this.target);
    this._hasUserOverride = true;
    return true;
  }

  beginPanDrag(clientX, clientY) {
    if (!this._activeProfile.allowPan) return false;
    this._panDragActive = true;
    this._panDragStarted = false;
    this._panDragAccumPx = 0;
    this._lastPanPointerX = Number(clientX) || 0;
    this._lastPanPointerY = Number(clientY) || 0;
    return true;
  }

  updatePanDrag(clientX, clientY) {
    const x = Number(clientX) || 0;
    const y = Number(clientY) || 0;
    if (!this._panDragActive) {
      return { isPanning: false, didPan: false, deltaX: 0, deltaY: 0 };
    }
    const dx = x - this._lastPanPointerX;
    const dy = y - this._lastPanPointerY;
    this._lastPanPointerX = x;
    this._lastPanPointerY = y;

    this._panDragAccumPx += Math.hypot(dx, dy);
    if (!this._panDragStarted) {
      if (this._panDragAccumPx <= this.dragThresholdPx) {
        return { isPanning: false, didPan: false, deltaX: dx, deltaY: dy };
      }
      this._panDragStarted = true;
    }
    const didPan = this.applyPanDelta(dx, dy);
    return { isPanning: true, didPan, deltaX: dx, deltaY: dy };
  }

  endPanDrag() {
    const wasPan = this._panDragStarted;
    this._panDragActive = false;
    this._panDragStarted = false;
    this._panDragAccumPx = 0;
    return { wasPan };
  }

  setPanKeys({
    forward = this._panKeys.forward,
    backward = this._panKeys.backward,
    left = this._panKeys.left,
    right = this._panKeys.right,
  } = {}) {
    this._panKeys.forward = Boolean(forward);
    this._panKeys.backward = Boolean(backward);
    this._panKeys.left = Boolean(left);
    this._panKeys.right = Boolean(right);
  }

  setPanKey(keyOrCode, pressed) {
    const isPressed = Boolean(pressed);
    if (keyOrCode === 'KeyW' || keyOrCode === 'ArrowUp' || keyOrCode === 'move_forward') {
      this._panKeys.forward = isPressed;
      return true;
    }
    if (keyOrCode === 'KeyS' || keyOrCode === 'ArrowDown' || keyOrCode === 'move_backward') {
      this._panKeys.backward = isPressed;
      return true;
    }
    if (keyOrCode === 'KeyA' || keyOrCode === 'ArrowLeft' || keyOrCode === 'move_left') {
      this._panKeys.left = isPressed;
      return true;
    }
    if (keyOrCode === 'KeyD' || keyOrCode === 'ArrowRight' || keyOrCode === 'move_right') {
      this._panKeys.right = isPressed;
      return true;
    }
    return false;
  }

  /**
   * Apply continuous angular yaw rate (rad/s) over `dt` (e.g. Q/E keys or gamepad stick).
   */
  applyOrbitYawRate(rateRadPerSec, dt) {
    if (!this._activeProfile.allowOrbit) return false;
    if (!Number.isFinite(rateRadPerSec) || !Number.isFinite(dt) || dt <= 0) return false;
    this.targetYaw += rateRadPerSec * dt;
    return true;
  }

  /**
   * Pointer drag lifecycle for right-mouse orbit (button === 2).
   * Movement <= dragThresholdPx (5 CSS px) does NOT enter drag; once exceeded,
   * release reports `wasDrag: true` and `wasShortClick: false` so ground click-to-move never misfires.
   */
  beginPointerDrag(button, clientX, clientY) {
    this._dragButton = button;
    this._dragActive = button === 2;
    this._dragStarted = false;
    this._dragAccumPx = 0;
    this._lastPointerX = Number(clientX) || 0;
    this._lastPointerY = Number(clientY) || 0;
    this._lastInteractionWasDrag = false;
    return this._dragActive;
  }

  beginRightDrag(clientX, clientY) {
    return this.beginPointerDrag(2, clientX, clientY);
  }

  updatePointerDrag(clientX, clientY) {
    const x = Number(clientX) || 0;
    const y = Number(clientY) || 0;
    if (!this._dragActive) {
      return { isDragging: false, didOrbit: false, deltaX: 0, deltaY: 0 };
    }
    const dx = x - this._lastPointerX;
    const dy = y - this._lastPointerY;
    this._lastPointerX = x;
    this._lastPointerY = y;

    this._dragAccumPx += Math.hypot(dx, dy);
    if (!this._dragStarted) {
      if (this._dragAccumPx <= this.dragThresholdPx) {
        return { isDragging: false, didOrbit: false, deltaX: dx, deltaY: dy };
      }
      this._dragStarted = true;
      this._lastInteractionWasDrag = true;
    }

    const didOrbit = this.applyOrbitDelta(dx, dy);
    return { isDragging: true, didOrbit, deltaX: dx, deltaY: dy };
  }

  endPointerDrag(button = this._dragButton) {
    const wasDrag = this._dragStarted;
    const hadActive = this._dragActive || this._dragButton === button;
    const releasedButton = this._dragButton;
    this._dragActive = false;
    this._dragStarted = false;
    this._dragButton = -1;
    this._dragAccumPx = 0;
    return {
      wasDrag,
      wasShortClick: hadActive && !wasDrag,
      button: releasedButton,
    };
  }

  wasLastPointerDrag() {
    return this._lastInteractionWasDrag;
  }

  /**
   * Set Q/E orbit key state directly.
   */
  setOrbitKeys({ left = this._orbitLeftHeld, right = this._orbitRightHeld } = {}) {
    this._orbitLeftHeld = Boolean(left);
    this._orbitRightHeld = Boolean(right);
  }

  setOrbitKey(keyOrCode, pressed) {
    const isPressed = Boolean(pressed);
    if (keyOrCode === 'KeyQ' || keyOrCode === 'q' || keyOrCode === 'Q' || keyOrCode === 'camera_orbit_left') {
      this._orbitLeftHeld = isPressed;
      return true;
    }
    if (keyOrCode === 'KeyE' || keyOrCode === 'e' || keyOrCode === 'E' || keyOrCode === 'camera_orbit_right') {
      this._orbitRightHeld = isPressed;
      return true;
    }
    return false;
  }

  setRightStick(axisX, axisY = 0) {
    this._stickX = Number.isFinite(axisX) ? clampScalar(axisX, -1, 1) : 0;
    this._stickY = Number.isFinite(axisY) ? clampScalar(axisY, -1, 1) : 0;
  }

  /**
   * Smooth exponential wheel zoom with deltaMode normalization & profile clamping.
   */
  applyWheelZoom(rawDeltaY, deltaMode = 0, opts = {}) {
    if (!this._activeProfile.allowZoom && !opts.force) return this.targetDistance;
    const normDelta = normalizeWheelDelta(rawDeltaY, deltaMode, this.maxWheelDeltaPx);
    if (normDelta === 0) return this.targetDistance;
    const scale = Number.isFinite(opts.zoomWheelScale) ? opts.zoomWheelScale : this.zoomWheelScale;
    const nextDist = this.targetDistance * Math.exp(normDelta * scale);
    this.targetDistance = clampScalar(
      nextDist,
      this._activeProfile.minDistance,
      this._activeProfile.maxDistance
    );
    if (this._activeProfileName === CAMERA_PROFILE_NAMES.EXPLORATION) {
      this._lastFollowDistance = this.targetDistance;
    }
    this._hasUserOverride = true;
    return this.targetDistance;
  }

  /**
   * Consume a normalized GameAction (src/contracts/Input.d.ts).
   */
  handleAction(action) {
    if (!action || this._disposed) return false;
    const { id, phase, value, axisX, axisY } = action;
    const pressed = phase === 'pressed' || phase === 'held';

    if (id === 'camera_orbit_left') {
      if (!this._activeProfile.allowOrbit && pressed) return false;
      this._orbitLeftHeld = pressed;
      return true;
    }
    if (id === 'camera_orbit_right') {
      if (!this._activeProfile.allowOrbit && pressed) return false;
      this._orbitRightHeld = pressed;
      return true;
    }
    if (id === 'camera_orbit_drag') {
      if (!this._activeProfile.allowOrbit) {
        if (phase === 'released') this.endPointerDrag(2);
        return false;
      }
      if (phase === 'pressed') {
        this.beginRightDrag(action.pointerX ?? 0, action.pointerY ?? 0);
        return true;
      }
      if (phase === 'held') {
        if (action.isDrag === false) return false;
        if (Number.isFinite(axisX) || Number.isFinite(axisY)) {
          this._dragStarted = true;
          this._lastInteractionWasDrag = true;
          this.applyOrbitDelta(axisX ?? 0, axisY ?? 0);
        } else {
          this.updatePointerDrag(action.pointerX ?? this._lastPointerX, action.pointerY ?? this._lastPointerY);
        }
        return true;
      }
      if (phase === 'released') {
        this.endPointerDrag(2);
        return true;
      }
    }
    if (id === 'camera_pan_drag') {
      if (!this._activeProfile.allowPan) {
        if (phase === 'released') this.endPanDrag();
        return false;
      }
      if (phase === 'pressed') {
        this.beginPanDrag(action.pointerX ?? 0, action.pointerY ?? 0);
        return true;
      }
      if (phase === 'held') {
        if (action.isDrag === false) return false;
        if (Number.isFinite(axisX) || Number.isFinite(axisY)) {
          this._panDragStarted = true;
          this.applyPanDelta(axisX ?? 0, axisY ?? 0);
        } else {
          this.updatePanDrag(
            action.pointerX ?? this._lastPanPointerX,
            action.pointerY ?? this._lastPanPointerY
          );
        }
        return true;
      }
      if (phase === 'released') {
        this.endPanDrag();
        return true;
      }
    }
    if (id === 'camera_zoom') {
      if (!this._activeProfile.allowZoom) return false;
      const deltaY = Number.isFinite(axisY) ? axisY : Number.isFinite(value) ? value : 0;
      this.applyWheelZoom(deltaY, 0);
      return true;
    }
    if (id === 'camera_orbit_axis' || id === 'camera_orbit_stick') {
      if (!this._activeProfile.allowOrbit && pressed) return false;
      this.setRightStick(phase === 'released' ? 0 : (axisX ?? 0), phase === 'released' ? 0 : (axisY ?? 0));
      return true;
    }
    if (id === 'camera_tactical_toggle' && phase === 'pressed') {
      if (this._activeProfileName === CAMERA_PROFILE_NAMES.DIALOGUE) return false;
      this.toggleTacticalOverhead();
      return true;
    }
    if (id === 'camera_reset' && phase === 'pressed') {
      if (this._activeProfileName === CAMERA_PROFILE_NAMES.DIALOGUE) return false;
      this.recenterOnFollowTarget();
      return true;
    }
    if (
      this._wasdPanEnabled &&
      this._activeProfile.allowPan &&
      (id === 'move_forward' ||
        id === 'move_backward' ||
        id === 'move_left' ||
        id === 'move_right')
    ) {
      return this.setPanKey(id, pressed);
    }
    return false;
  }

  /**
   * Build an InputContext compatible with src/contracts/Input.d.ts InputContextStack.
   */
  createInputContext(options = {}) {
    return {
      id: options.id || 'camera_orbit',
      priority: Number.isFinite(options.priority) ? options.priority : 100,
      blocking: Boolean(options.blocking),
      owner: options.owner || 'CameraOrbitController',
      handle: (action) => this.handleAction(action),
      onExit: () => this.resetTransientInput('context_exit'),
    };
  }

  /**
   * Clear held orbit keys, stick input, and active drag state cleanly (zero stuck keys).
   */
  resetTransientInput() {
    this._orbitLeftHeld = false;
    this._orbitRightHeld = false;
    this._panKeys.forward = false;
    this._panKeys.backward = false;
    this._panKeys.left = false;
    this._panKeys.right = false;
    this._stickX = 0;
    this._stickY = 0;
    this._dragActive = false;
    this._dragStarted = false;
    this._dragButton = -1;
    this._dragAccumPx = 0;
    this._panDragActive = false;
    this._panDragStarted = false;
    this._panDragAccumPx = 0;
  }

  /**
   * Advance orbit keys, continuous WASD tactical pan, gamepad right stick, and exponential damping.
   * Zero per-frame heap allocations.
   */
  update(dt) {
    if (this._disposed) return;
    if (!Number.isFinite(dt) || dt <= 0) return;
    const clampedDt = dt > 0.1 ? 0.1 : dt;
    const profile = this._activeProfile;

    if (profile.allowOrbit) {
      let yawDir = 0;
      if (this._orbitLeftHeld) yawDir -= 1;
      if (this._orbitRightHeld) yawDir += 1;
      if (yawDir !== 0) {
        this.targetYaw += yawDir * this.orbitKeySpeedRad * clampedDt;
        this._hasUserOverride = true;
      }

      const stickMag = Math.hypot(this._stickX, this._stickY);
      if (stickMag > this.stickDeadzone) {
        const rescaled = Math.min(1, (stickMag - this.stickDeadzone) / (1 - this.stickDeadzone));
        const nx = (this._stickX / stickMag) * rescaled;
        const ny = (this._stickY / stickMag) * rescaled;
        this.targetYaw -= nx * this.stickYawSpeedRad * clampedDt;
        this.targetPitch = clampScalar(
          this.targetPitch + ny * this.stickPitchSpeedRad * clampedDt,
          profile.minPitch,
          profile.maxPitch
        );
        this._hasUserOverride = true;
      }
    }

    if (profile.allowPan && this._wasdPanEnabled) {
      const panFwd = (this._panKeys.forward ? 1 : 0) - (this._panKeys.backward ? 1 : 0);
      const panRight = (this._panKeys.right ? 1 : 0) - (this._panKeys.left ? 1 : 0);
      if (panFwd !== 0 || panRight !== 0) {
        this.applyPanRate(panRight, panFwd, clampedDt);
      }
    }

    this.targetPitch = clampScalar(this.targetPitch, profile.minPitch, profile.maxPitch);
    this.targetDistance = clampScalar(this.targetDistance, profile.minDistance, profile.maxDistance);

    this.currentTarget.x = dampScalar(
      this.currentTarget.x,
      this.target.x,
      profile.targetDampingTau,
      clampedDt
    );
    this.currentTarget.y = dampScalar(
      this.currentTarget.y,
      this.target.y,
      profile.targetDampingTau,
      clampedDt
    );
    this.currentTarget.z = dampScalar(
      this.currentTarget.z,
      this.target.z,
      profile.targetDampingTau,
      clampedDt
    );

    this.currentYaw = dampScalar(this.currentYaw, this.targetYaw, profile.orbitDampingTau, clampedDt);
    this.currentPitch = dampScalar(
      this.currentPitch,
      this.targetPitch,
      profile.orbitDampingTau,
      clampedDt
    );
    this.currentDistance = dampScalar(
      this.currentDistance,
      this.targetDistance,
      profile.zoomDampingTau,
      clampedDt
    );
    this.currentFov = dampScalar(this.currentFov, this.targetFov, profile.zoomDampingTau, clampedDt);

    this._syncCameraTransform();
  }

  /**
   * Zero-allocation horizontal XZ basis for camera-relative movement.
   * Writes unit-length `camForwardXZ` and `camRightXZ` (strictly y = 0) into caller-provided
   * `outForward` / `outRight` objects (or pre-allocated internal vectors if omitted).
   */
  getHorizontalBasis(outForward = null, outRight = null) {
    const fwd = outForward || this._basisForward;
    const right = outRight || this._basisRight;
    const sinY = Math.sin(this.currentYaw);
    const cosY = Math.cos(this.currentYaw);

    fwd.x = -sinY;
    fwd.y = 0;
    fwd.z = -cosY;

    right.x = cosY;
    right.y = 0;
    right.z = -sinY;

    this._lastValidForward.x = fwd.x;
    this._lastValidForward.y = 0;
    this._lastValidForward.z = fwd.z;

    this._basisView.forward = fwd;
    this._basisView.right = right;
    return this._basisView;
  }

  getState() {
    return {
      profile: this._activeProfileName,
      target: { x: this.currentTarget.x, y: this.currentTarget.y, z: this.currentTarget.z },
      cameraPosition: {
        x: this.cameraPosition.x,
        y: this.cameraPosition.y,
        z: this.cameraPosition.z,
      },
      yaw: this.currentYaw,
      targetYaw: this.targetYaw,
      pitch: this.currentPitch,
      targetPitch: this.targetPitch,
      distance: this.currentDistance,
      targetDistance: this.targetDistance,
      desiredDistance: this.targetDistance,
      collisionDistance: this._collisionDistance,
      renderedDistance: this._renderedDistance,
      lastFollowDistance: this._lastFollowDistance,
      hasUserOverride: this._hasUserOverride,
      tacticalOverhead: this.isTacticalOverheadActive(),
      fov: this.currentFov,
    };
  }

  dispose() {
    this._disposed = true;
    this.resetTransientInput();
    this._profileStack.length = 0;
    this._collisionResolver = null;
    this.camera = null;
  }

  _clampTargetInPlace(vec) {
    const b = this.bounds;
    vec.x = clampScalar(vec.x, b.minX, b.maxX);
    vec.y = clampScalar(vec.y, b.minY, b.maxY);
    vec.z = clampScalar(vec.z, b.minZ, b.maxZ);
  }

  _clampStateToActiveProfile() {
    const p = this._activeProfile;
    this.targetPitch = clampScalar(this.targetPitch, p.minPitch, p.maxPitch);
    this.targetDistance = clampScalar(this.targetDistance, p.minDistance, p.maxDistance);
  }

  _syncCameraTransform() {
    const cosPitch = Math.cos(this.currentPitch);
    const sinPitch = Math.sin(this.currentPitch);
    const horizDist = this.currentDistance * cosPitch;
    const vertDist = this.currentDistance * sinPitch;

    this._desiredCamPos.x = this.currentTarget.x + Math.sin(this.currentYaw) * horizDist;
    this._desiredCamPos.y = this.currentTarget.y + vertDist;
    this._desiredCamPos.z = this.currentTarget.z + Math.cos(this.currentYaw) * horizDist;

    if (this._collisionResolver) {
      this.cameraPosition.x = this._desiredCamPos.x;
      this.cameraPosition.y = this._desiredCamPos.y;
      this.cameraPosition.z = this._desiredCamPos.z;
      const resolved = this._collisionResolver(
        this.currentTarget,
        this._desiredCamPos,
        this.cameraPosition
      );
      if (resolved && resolved !== this.cameraPosition) {
        this.cameraPosition.x = resolved.x;
        this.cameraPosition.y = resolved.y;
        this.cameraPosition.z = resolved.z;
      }
    } else {
      this.cameraPosition.x = this._desiredCamPos.x;
      this.cameraPosition.y = this._desiredCamPos.y;
      this.cameraPosition.z = this._desiredCamPos.z;
    }

    const rdx = this.cameraPosition.x - this.currentTarget.x;
    const rdy = this.cameraPosition.y - this.currentTarget.y;
    const rdz = this.cameraPosition.z - this.currentTarget.z;
    this._renderedDistance = Math.hypot(rdx, rdy, rdz);
    this._collisionDistance = this._collisionResolver ? this._renderedDistance : this.currentDistance;

    if (this.camera) {
      if (this.camera.position && typeof this.camera.position.set === 'function') {
        this.camera.position.set(
          this.cameraPosition.x,
          this.cameraPosition.y,
          this.cameraPosition.z
        );
      } else if (this.camera.position) {
        this.camera.position.x = this.cameraPosition.x;
        this.camera.position.y = this.cameraPosition.y;
        this.camera.position.z = this.cameraPosition.z;
      }
      if (typeof this.camera.lookAt === 'function') {
        this.camera.lookAt(
          this.currentTarget.x,
          this.currentTarget.y,
          this.currentTarget.z
        );
      }
      if (
        typeof this.camera.fov === 'number' &&
        Math.abs(this.camera.fov - this.currentFov) > 0.01
      ) {
        this.camera.fov = this.currentFov;
        if (typeof this.camera.updateProjectionMatrix === 'function') {
          this.camera.updateProjectionMatrix();
        }
      }
    }
  }
}

export function createCameraOrbitController(options = {}) {
  return new CameraOrbitController(options);
}
