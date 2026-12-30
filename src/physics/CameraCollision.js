/**
 * @file src/physics/CameraCollision.js
 * WP-03-09 Camera Spring Arm Sphere Sweep, Near-Plane 4-Corner Guard &
 * Dialogue 4-Candidate Shot Scoring.
 *
 * Implements:
 * - Exact perspective near-plane bounding sphere radius:
 *     halfH = near * tan(fovRad * 0.5)
 *     halfW = halfH * aspect
 *     cameraRadius = hypot(halfW, halfH) + 0.03
 * - Analytic sphere sweep from eye anchor (`target`) to `desired` against an
 *   injectable `spatialWorld` (supporting `sweepSphere`, `queryCollidersInAabb`
 *   with AABB / OBB / Capsule / Compound colliders, `raycast`, and terrain
 *   heightfield samplers)
 * - Immediate inward retraction on hit (`safeDistance = Math.max(0, hit.distance - 0.08)`)
 *   with smooth exponential outward recovery (`recoveryTau` in `[0.15s, 0.25s]`)
 * - Near-plane center + 4-corner guard against walls, slopes, bridges, and doorframes
 *   (physical clearance ALWAYS overrides composition min-distance preference)
 * - Dialogue 4-candidate generator (`left_shoulder`, `right_shoulder`, `side_front`,
 *   `elevated_over_shoulder`) scored by:
 *     npcFaceVisibility * 0.45 +
 *     playerFaceVisibility * 0.15 +
 *     compositionQuality * 0.20 +
 *     cameraClearance * 0.15 +
 *     continuity * 0.05
 *   with immediate disqualification on solid wall penetration, player-back occlusion
 *   protection, and anti-jump-cut continuity hysteresis.
 */

export const DEG_TO_RAD = Math.PI / 180;
export const DEFAULT_CAMERA_BACKOFF_M = 0.08;
export const DEFAULT_NEAR_PLANE_MARGIN_M = 0.03;
export const DEFAULT_RECOVERY_TAU_SEC = 0.20;
export const MIN_RECOVERY_TAU_SEC = 0.15;
export const MAX_RECOVERY_TAU_SEC = 0.25;
export const DEFAULT_CAMERA_BLOCKER_MASK = 0xffffffff;

export const DIALOGUE_CANDIDATE_IDS = Object.freeze([
  'left_shoulder',
  'right_shoulder',
  'side_front',
  'elevated_over_shoulder',
]);

export const DIALOGUE_SCORE_WEIGHTS = Object.freeze({
  npcFaceVisibility: 0.45,
  playerFaceVisibility: 0.15,
  compositionQuality: 0.20,
  cameraClearance: 0.15,
  continuity: 0.05,
});

const EPS = 1e-8;
const GOLDEN_INV = 0.6180339887498949;
const TERRAIN_CACHE_SIZE = 1024;
const TERRAIN_CACHE_MASK = TERRAIN_CACHE_SIZE - 1;
const _terrainHashF64 = new Float64Array(2);
const _terrainHashI32 = new Int32Array(_terrainHashF64.buffer);
const _slopeSampleScratch = { height: 0, slopeSecant: 1, gx: 0, gz: 0, footprintMaxHeight: 0 };

function readFiniteHeight(raw) {
  if (typeof raw === 'number') return Number.isFinite(raw) ? raw : NaN;
  if (typeof raw === 'string' && raw.trim() !== '') {
    const v = Number(raw);
    return Number.isFinite(v) ? v : NaN;
  }
  return NaN;
}

function clamp(v, lo, hi) {
  if (!Number.isFinite(v)) return lo;
  if (v < lo) return lo;
  if (v > hi) return hi;
  return v;
}

function toVec3Obj(v, fallback = { x: 0, y: 0, z: 0 }) {
  if (!v) return { x: fallback.x, y: fallback.y, z: fallback.z };
  if (Array.isArray(v)) {
    return {
      x: Number.isFinite(v[0]) ? v[0] : fallback.x,
      y: Number.isFinite(v[1]) ? v[1] : fallback.y,
      z: Number.isFinite(v[2]) ? v[2] : fallback.z,
    };
  }
  return {
    x: Number.isFinite(v.x) ? v.x : fallback.x,
    y: Number.isFinite(v.y) ? v.y : fallback.y,
    z: Number.isFinite(v.z) ? v.z : fallback.z,
  };
}

function vecSub(a, b) {
  return { x: a.x - b.x, y: a.y - b.y, z: a.z - b.z };
}

function vecAddScaled(a, b, s) {
  return { x: a.x + b.x * s, y: a.y + b.y * s, z: a.z + b.z * s };
}

function vecDot(a, b) {
  return a.x * b.x + a.y * b.y + a.z * b.z;
}

function vecCross(a, b) {
  return {
    x: a.y * b.z - a.z * b.y,
    y: a.z * b.x - a.x * b.z,
    z: a.x * b.y - a.y * b.x,
  };
}

function vecLenSq(v) {
  return v.x * v.x + v.y * v.y + v.z * v.z;
}

function vecLen(v) {
  return Math.sqrt(v.x * v.x + v.y * v.y + v.z * v.z);
}

function vecNormalize(v, fallback = { x: 0, y: 0, z: -1 }) {
  const len = vecLen(v);
  if (len <= EPS) return { x: fallback.x, y: fallback.y, z: fallback.z };
  const inv = 1 / len;
  return { x: v.x * inv, y: v.y * inv, z: v.z * inv };
}

function normalizeQuat(q) {
  if (!q) return { x: 0, y: 0, z: 0, w: 1 };
  const qx = Number.isFinite(q.x) ? q.x : 0;
  const qy = Number.isFinite(q.y) ? q.y : 0;
  const qz = Number.isFinite(q.z) ? q.z : 0;
  const qw = Number.isFinite(q.w) ? q.w : 1;
  const len = Math.hypot(qx, qy, qz, qw);
  if (len <= EPS) return { x: 0, y: 0, z: 0, w: 1 };
  const inv = 1 / len;
  return { x: qx * inv, y: qy * inv, z: qz * inv, w: qw * inv };
}

function rotateByQuat(v, q) {
  const tx = 2 * (q.y * v.z - q.z * v.y);
  const ty = 2 * (q.z * v.x - q.x * v.z);
  const tz = 2 * (q.x * v.y - q.y * v.x);
  return {
    x: v.x + q.w * tx + (q.y * tz - q.z * ty),
    y: v.y + q.w * ty + (q.z * tx - q.x * tz),
    z: v.z + q.w * tz + (q.x * ty - q.y * tx),
  };
}

function rotateByInvQuat(v, q) {
  const ix = -q.x;
  const iy = -q.y;
  const iz = -q.z;
  const tx = 2 * (iy * v.z - iz * v.y);
  const ty = 2 * (iz * v.x - ix * v.z);
  const tz = 2 * (ix * v.y - iy * v.x);
  return {
    x: v.x + q.w * tx + (iy * tz - iz * ty),
    y: v.y + q.w * ty + (iz * tx - ix * tz),
    z: v.z + q.w * tz + (ix * ty - iy * tx),
  };
}

/**
 * Resolve perspective FOV in radians from either `fovRad` or `fovDeg` / `fov`.
 */
export function resolveFovRad(cameraParams = {}) {
  if (Number.isFinite(cameraParams.fovRad) && cameraParams.fovRad > 0) {
    return clamp(cameraParams.fovRad, 0.05, Math.PI - 0.05);
  }
  const deg = Number.isFinite(cameraParams.fovDeg)
    ? cameraParams.fovDeg
    : Number.isFinite(cameraParams.fov)
      ? cameraParams.fov
      : 36;
  return clamp(deg * DEG_TO_RAD, 0.05, Math.PI - 0.05);
}

/**
 * Computes exact perspective near-plane half-extents:
 *   halfH = near * Math.tan(fovRad * 0.5)
 *   halfW = halfH * aspect
 */
export function computeNearPlaneHalfExtents(near = 0.35, fovRad = 36 * DEG_TO_RAD, aspect = 16 / 9) {
  const safeNear = Math.max(0.01, Number.isFinite(near) ? near : 0.35);
  const safeFov = clamp(Number.isFinite(fovRad) ? fovRad : 36 * DEG_TO_RAD, 0.05, Math.PI - 0.05);
  const safeAspect = Math.max(0.1, Number.isFinite(aspect) ? aspect : 16 / 9);
  const halfH = safeNear * Math.tan(safeFov * 0.5);
  const halfW = halfH * safeAspect;
  return { near: safeNear, halfW, halfH };
}

/**
 * Computes exact perspective near-plane bounding sphere radius:
 *   cameraRadius = Math.hypot(halfW, halfH) + margin (default 0.03m)
 */
export function computeCameraSphereRadius(
  near = 0.35,
  fovRad = 36 * DEG_TO_RAD,
  aspect = 16 / 9,
  margin = DEFAULT_NEAR_PLANE_MARGIN_M
) {
  const { halfW, halfH } = computeNearPlaneHalfExtents(near, fovRad, aspect);
  const safeMargin = Number.isFinite(margin) ? Math.max(0, margin) : DEFAULT_NEAR_PLANE_MARGIN_M;
  return Math.hypot(halfW, halfH) + safeMargin;
}

/**
 * Computes the camera's right-handed orthonormal look basis `(forward, right, up)`.
 */
export function computeCameraBasis(camPos, lookTarget, fallbackForward = null) {
  const cam = toVec3Obj(camPos);
  const tgt = toVec3Obj(lookTarget);
  const rawFwd = vecSub(tgt, cam);
  const fb = fallbackForward ? vecNormalize(toVec3Obj(fallbackForward)) : { x: 0, y: 0, z: -1 };
  const forward = vecLenSq(rawFwd) > EPS ? vecNormalize(rawFwd, fb) : fb;

  // Choose world up avoiding collinearity when looking almost straight up or down
  const worldUp = Math.abs(forward.y) > 0.998 ? { x: 0, y: 0, z: -1 } : { x: 0, y: 1, z: 0 };
  const right = vecNormalize(vecCross(forward, worldUp), { x: 1, y: 0, z: 0 });
  const up = vecNormalize(vecCross(right, forward), { x: 0, y: 1, z: 0 });
  return { forward, right, up };
}

/**
 * Computes the world-space near-plane center and all 4 corners (TL, TR, BL, BR).
 */
export function computeNearPlanePoints(camPos, lookTarget, cameraParams = {}, cornerPadding = 0) {
  const cam = toVec3Obj(camPos);
  const near = Number.isFinite(cameraParams.near) ? cameraParams.near : 0.35;
  const fovRad = resolveFovRad(cameraParams);
  const aspect = Number.isFinite(cameraParams.aspect) ? cameraParams.aspect : 16 / 9;
  const { near: safeNear, halfW: rawHalfW, halfH: rawHalfH } = computeNearPlaneHalfExtents(
    near,
    fovRad,
    aspect
  );
  const pad = Number.isFinite(cornerPadding) ? Math.max(0, cornerPadding) : 0;
  const halfW = rawHalfW + pad;
  const halfH = rawHalfH + pad;

  const { forward, right, up } = computeCameraBasis(
    cam,
    lookTarget,
    cameraParams.fallbackForward || null
  );

  const center = vecAddScaled(cam, forward, safeNear);
  const topLeft = {
    x: center.x - right.x * halfW + up.x * halfH,
    y: center.y - right.y * halfW + up.y * halfH,
    z: center.z - right.z * halfW + up.z * halfH,
  };
  const topRight = {
    x: center.x + right.x * halfW + up.x * halfH,
    y: center.y + right.y * halfW + up.y * halfH,
    z: center.z + right.z * halfW + up.z * halfH,
  };
  const bottomLeft = {
    x: center.x - right.x * halfW - up.x * halfH,
    y: center.y - right.y * halfW - up.y * halfH,
    z: center.z - right.z * halfW - up.z * halfH,
  };
  const bottomRight = {
    x: center.x + right.x * halfW - up.x * halfH,
    y: center.y + right.y * halfW - up.y * halfH,
    z: center.z + right.z * halfW - up.z * halfH,
  };

  return {
    near: safeNear,
    halfW: rawHalfW,
    halfH: rawHalfH,
    forward,
    right,
    up,
    center,
    corners: [topLeft, topRight, bottomLeft, bottomRight],
    allPoints: [center, topLeft, topRight, bottomLeft, bottomRight],
  };
}

// ---------------------------------------------------------------------------
// Analytic Solid Collider Normalization, Distance, Raycast & Sphere Sweep
// ---------------------------------------------------------------------------

/**
 * Normalizes Spatial.d.ts colliders (aabb, obb, capsule, compound) and plain
 * box definitions into a flat list of solid primitive colliders.
 * Always skips trigger colliders (`isTrigger === true`) and layer mismatches.
 */
export function normalizeSolidColliders(colliders, blockerMask = DEFAULT_CAMERA_BLOCKER_MASK) {
  if (!Array.isArray(colliders) || colliders.length === 0) return [];
  const out = [];
  const mask = Number.isFinite(blockerMask) ? blockerMask >>> 0 : DEFAULT_CAMERA_BLOCKER_MASK;

  const pushCollider = (c, fallbackIndex) => {
    if (!c || typeof c !== 'object') return;
    if (c.isTrigger === true || c.enabled === false) return;
    if (Number.isFinite(c.layerMask)) {
      if (((c.layerMask >>> 0) & mask) === 0) return;
    }

    const kind = c.kind || (c.orientation || c.bounds?.orientation ? 'obb' : c.capsule ? 'capsule' : 'aabb');
    if (kind === 'compound' && Array.isArray(c.children)) {
      for (let i = 0; i < c.children.length; i += 1) {
        pushCollider(c.children[i], `${fallbackIndex}_${i}`);
      }
      return;
    }

    if (kind === 'obb') {
      const b = c.bounds || c;
      const center = toVec3Obj(b.center);
      const he = toVec3Obj(b.halfExtents, { x: 0.5, y: 0.5, z: 0.5 });
      const orientation = normalizeQuat(b.orientation);
      out.push({
        id: String(c.id ?? `obb_${fallbackIndex}`),
        kind: 'obb',
        ownerId: c.ownerId ?? null,
        floorId: Number.isFinite(c.floorId) ? c.floorId : 0,
        bounds: {
          center,
          halfExtents: {
            x: Math.max(1e-5, Math.abs(he.x)),
            y: Math.max(1e-5, Math.abs(he.y)),
            z: Math.max(1e-5, Math.abs(he.z)),
          },
          orientation,
        },
      });
      return;
    }

    if (kind === 'capsule') {
      const base = toVec3Obj(c.baseCenter || c.position);
      const cap = c.capsule || c;
      const radius = Math.max(1e-4, Number(cap.radius) || 0.3);
      const height = Math.max(radius * 2, Number(cap.height) || 1.7);
      out.push({
        id: String(c.id ?? `capsule_${fallbackIndex}`),
        kind: 'capsule',
        ownerId: c.ownerId ?? null,
        floorId: Number.isFinite(c.floorId) ? c.floorId : 0,
        baseCenter: base,
        capsule: { radius, height, skin: Number(cap.skin) || 0 },
      });
      return;
    }

    // AABB (Spatial.d.ts AabbCollider, { min, max }, or legacy { minX, maxX, ... })
    let min;
    let max;
    if (c.bounds && c.bounds.min && c.bounds.max) {
      min = toVec3Obj(c.bounds.min);
      max = toVec3Obj(c.bounds.max);
    } else if (c.min && c.max) {
      min = toVec3Obj(c.min);
      max = toVec3Obj(c.max);
    } else if (
      Number.isFinite(c.minX) &&
      Number.isFinite(c.maxX) &&
      Number.isFinite(c.minZ) &&
      Number.isFinite(c.maxZ)
    ) {
      min = { x: c.minX, y: Number.isFinite(c.minY) ? c.minY : -100, z: c.minZ };
      max = { x: c.maxX, y: Number.isFinite(c.maxY) ? c.maxY : 100, z: c.maxZ };
    } else {
      return;
    }

    out.push({
      id: String(c.id ?? `aabb_${fallbackIndex}`),
      kind: 'aabb',
      ownerId: c.ownerId ?? null,
      floorId: Number.isFinite(c.floorId) ? c.floorId : 0,
      bounds: {
        min: {
          x: Math.min(min.x, max.x),
          y: Math.min(min.y, max.y),
          z: Math.min(min.z, max.z),
        },
        max: {
          x: Math.max(min.x, max.x),
          y: Math.max(min.y, max.y),
          z: Math.max(min.z, max.z),
        },
      },
    });
  };

  for (let i = 0; i < colliders.length; i += 1) {
    pushCollider(colliders[i], i);
  }
  return out;
}

/**
 * Closest point and signed distance info from point `p` to an AABB `[min, max]`.
 * Returns `{ distance, signedDistance, closestPoint, normal, inside }`.
 */
export function pointToAabbDistanceInfo(p, min, max) {
  const cx = clamp(p.x, min.x, max.x);
  const cy = clamp(p.y, min.y, max.y);
  const cz = clamp(p.z, min.z, max.z);

  const dx = p.x - cx;
  const dy = p.y - cy;
  const dz = p.z - cz;
  const distSq = dx * dx + dy * dy + dz * dz;

  if (distSq > 0) {
    const dist = Math.sqrt(distSq);
    const inv = 1 / dist;
    return {
      distance: dist,
      signedDistance: dist,
      inside: false,
      closestPoint: { x: cx, y: cy, z: cz },
      normal: { x: dx * inv, y: dy * inv, z: dz * inv },
    };
  }

  // Strictly inside or on surface: push out along nearest face
  const dMinX = p.x - min.x;
  const dMaxX = max.x - p.x;
  const dMinY = p.y - min.y;
  const dMaxY = max.y - p.y;
  const dMinZ = p.z - min.z;
  const dMaxZ = max.z - p.z;

  let minPen = dMinX;
  let nx = -1;
  let ny = 0;
  let nz = 0;
  let px = min.x;
  let py = p.y;
  let pz = p.z;

  if (dMaxX < minPen) {
    minPen = dMaxX;
    nx = 1; ny = 0; nz = 0;
    px = max.x; py = p.y; pz = p.z;
  }
  if (dMinY < minPen) {
    minPen = dMinY;
    nx = 0; ny = -1; nz = 0;
    px = p.x; py = min.y; pz = p.z;
  }
  if (dMaxY < minPen) {
    minPen = dMaxY;
    nx = 0; ny = 1; nz = 0;
    px = p.x; py = max.y; pz = p.z;
  }
  if (dMinZ < minPen) {
    minPen = dMinZ;
    nx = 0; ny = 0; nz = -1;
    px = p.x; py = p.y; pz = min.z;
  }
  if (dMaxZ < minPen) {
    minPen = dMaxZ;
    nx = 0; ny = 0; nz = 1;
    px = p.x; py = p.y; pz = max.z;
  }

  return {
    distance: 0,
    signedDistance: -minPen,
    inside: true,
    closestPoint: { x: px, y: py, z: pz },
    normal: { x: nx, y: ny, z: nz },
  };
}

/**
 * Closest point and signed distance info from point `p` to a vertical capsule.
 */
export function pointToCapsuleDistanceInfo(p, baseCenter, radius, height) {
  const r = Math.max(1e-4, radius);
  const h = Math.max(r * 2, height);
  const segBottomY = baseCenter.y + r;
  const segTopY = baseCenter.y + h - r;
  const clampedY = clamp(p.y, segBottomY, segTopY);

  const dx = p.x - baseCenter.x;
  const dy = p.y - clampedY;
  const dz = p.z - baseCenter.z;
  const segDist = Math.sqrt(dx * dx + dy * dy + dz * dz);
  const normal =
    segDist > EPS
      ? { x: dx / segDist, y: dy / segDist, z: dz / segDist }
      : { x: 1, y: 0, z: 0 };

  const signedDistance = segDist - r;
  return {
    distance: Math.max(0, signedDistance),
    signedDistance,
    inside: signedDistance <= 0,
    closestPoint: {
      x: baseCenter.x + normal.x * r,
      y: clampedY + normal.y * r,
      z: baseCenter.z + normal.z * r,
    },
    normal,
  };
}

/**
 * Closest point and signed distance info from point `p` to any normalized solid collider.
 */
export function pointToColliderDistanceInfo(p, collider) {
  if (collider.kind === 'aabb') {
    return pointToAabbDistanceInfo(p, collider.bounds.min, collider.bounds.max);
  }
  if (collider.kind === 'obb') {
    const { center, halfExtents, orientation } = collider.bounds;
    const localP = rotateByInvQuat(vecSub(p, center), orientation);
    const localMin = { x: -halfExtents.x, y: -halfExtents.y, z: -halfExtents.z };
    const localMax = { x: halfExtents.x, y: halfExtents.y, z: halfExtents.z };
    const info = pointToAabbDistanceInfo(localP, localMin, localMax);
    const worldNormal = vecNormalize(rotateByQuat(info.normal, orientation), { x: 0, y: 1, z: 0 });
    const worldClosest = vecAddScaled(center, rotateByQuat(info.closestPoint, orientation), 1);
    return {
      distance: info.distance,
      signedDistance: info.signedDistance,
      inside: info.inside,
      closestPoint: worldClosest,
      normal: worldNormal,
    };
  }
  if (collider.kind === 'capsule') {
    return pointToCapsuleDistanceInfo(
      p,
      collider.baseCenter,
      collider.capsule.radius,
      collider.capsule.height
    );
  }
  return {
    distance: Infinity,
    signedDistance: Infinity,
    inside: false,
    closestPoint: { x: p.x, y: p.y, z: p.z },
    normal: { x: 0, y: 1, z: 0 },
  };
}

/**
 * Standard slab ray-vs-AABB intersection for `P(t) = origin + t * delta`, `t in [0, 1]`.
 */
function intersectSegmentAabbSlabExpanded(origin, delta, min, max, r) {
  let tMin = 0;
  let tMax = 1;
  let nx = 0;
  let ny = 0;
  let nz = 0;

  let o = origin.x;
  let d = delta.x;
  let lo = min.x - r;
  let hi = max.x + r;
  if (Math.abs(d) <= 1e-12) {
    if (o < lo || o > hi) return null;
  } else {
    const invD = 1 / d;
    let t1 = (lo - o) * invD;
    let t2 = (hi - o) * invD;
    let nSign = -1;
    if (t1 > t2) { const tmp = t1; t1 = t2; t2 = tmp; nSign = 1; }
    if (t1 > tMin) { tMin = t1; nx = nSign; ny = 0; nz = 0; }
    if (t2 < tMax) tMax = t2;
    if (tMin > tMax) return null;
  }

  o = origin.y;
  d = delta.y;
  lo = min.y - r;
  hi = max.y + r;
  if (Math.abs(d) <= 1e-12) {
    if (o < lo || o > hi) return null;
  } else {
    const invD = 1 / d;
    let t1 = (lo - o) * invD;
    let t2 = (hi - o) * invD;
    let nSign = -1;
    if (t1 > t2) { const tmp = t1; t1 = t2; t2 = tmp; nSign = 1; }
    if (t1 > tMin) { tMin = t1; nx = 0; ny = nSign; nz = 0; }
    if (t2 < tMax) tMax = t2;
    if (tMin > tMax) return null;
  }

  o = origin.z;
  d = delta.z;
  lo = min.z - r;
  hi = max.z + r;
  if (Math.abs(d) <= 1e-12) {
    if (o < lo || o > hi) return null;
  } else {
    const invD = 1 / d;
    let t1 = (lo - o) * invD;
    let t2 = (hi - o) * invD;
    let nSign = -1;
    if (t1 > t2) { const tmp = t1; t1 = t2; t2 = tmp; nSign = 1; }
    if (t1 > tMin) { tMin = t1; nx = 0; ny = 0; nz = nSign; }
    if (t2 < tMax) tMax = t2;
    if (tMin > tMax) return null;
  }

  return { tMin, tMax, normal: { x: nx, y: ny, z: nz } };
}

function intersectSegmentAabbSlab(origin, delta, min, max) {
  return intersectSegmentAabbSlabExpanded(origin, delta, min, max, 0);
}

/**
 * Exact swept sphere (`radius`) along segment `origin -> origin + delta` against an AABB `[min, max]`.
 * Exploits global convexity of `g(t) = distance(origin + t * delta, AABB)` for zero corner
 * over-rejection and zero corner tunneling.
 */
export function sweepSphereAgainstAabb(origin, delta, radius, min, max) {
  const r = Math.max(0, radius);
  const slab = intersectSegmentAabbSlabExpanded(origin, delta, min, max, r);
  if (!slab) return null;

  // Check initial overlap at t = 0
  const startInfo = pointToAabbDistanceInfo(origin, min, max);
  if (startInfo.signedDistance <= r + 1e-7) {
    return {
      toi: 0,
      point: startInfo.closestPoint,
      normal: startInfo.normal,
      startedPenetrating: true,
    };
  }

  const tEnter = slab.tMin;
  const tExit = slab.tMax;
  const evalDist = (t) => {
    const px = origin.x + delta.x * t;
    const py = origin.y + delta.y * t;
    const pz = origin.z + delta.z * t;
    const cx = clamp(px, min.x, max.x);
    const cy = clamp(py, min.y, max.y);
    const cz = clamp(pz, min.z, max.z);
    return Math.hypot(px - cx, py - cy, pz - cz);
  };

  // Fast O(1) path: ray hits flat face of Minkowski-rounded box directly at tEnter
  if (evalDist(tEnter) <= r + 1e-6) {
    const hitCenter = vecAddScaled(origin, delta, tEnter);
    const info = pointToAabbDistanceInfo(hitCenter, min, max);
    return {
      toi: tEnter,
      point: info.closestPoint,
      normal: vecLenSq(info.normal) > EPS ? info.normal : slab.normal,
      startedPenetrating: false,
    };
  }

  // Edge / corner region: find global minimum of convex distance g(t) on [tEnter, tExit]
  let a = tEnter;
  let b = tExit;
  let c = b - GOLDEN_INV * (b - a);
  let d = a + GOLDEN_INV * (b - a);
  let fc = evalDist(c);
  let fd = evalDist(d);

  for (let i = 0; i < 30; i += 1) {
    if (fc < fd) {
      b = d;
      d = c;
      fd = fc;
      c = b - GOLDEN_INV * (b - a);
      fc = evalDist(c);
    } else {
      a = c;
      c = d;
      fc = fd;
      d = a + GOLDEN_INV * (b - a);
      fd = evalDist(d);
    }
  }

  const tStar = 0.5 * (a + b);
  const minDist = evalDist(tStar);
  if (minDist > r + 1e-6) {
    return null;
  }

  // Predicate `evalDist(t) <= r` is strictly monotonic on [tEnter, tStar] -> exact first TOI
  let lo = tEnter;
  let hi = tStar;
  for (let i = 0; i < 28; i += 1) {
    const mid = 0.5 * (lo + hi);
    if (evalDist(mid) <= r) {
      hi = mid;
    } else {
      lo = mid;
    }
  }

  const toi = hi;
  const hitCenter = vecAddScaled(origin, delta, toi);
  const info = pointToAabbDistanceInfo(hitCenter, min, max);
  return {
    toi,
    point: info.closestPoint,
    normal: info.normal,
    startedPenetrating: false,
  };
}

/**
 * Exact swept sphere against a vertical capsule collider.
 */
export function sweepSphereAgainstCapsule(origin, delta, radius, baseCenter, capRadius, capHeight) {
  const combinedR = Math.max(0, radius) + Math.max(1e-4, capRadius);
  const min = {
    x: baseCenter.x - combinedR,
    y: baseCenter.y - radius,
    z: baseCenter.z - combinedR,
  };
  const max = {
    x: baseCenter.x + combinedR,
    y: baseCenter.y + capHeight + radius,
    z: baseCenter.z + combinedR,
  };
  const slab = intersectSegmentAabbSlab(origin, delta, min, max);
  if (!slab) return null;

  const startInfo = pointToCapsuleDistanceInfo(origin, baseCenter, capRadius, capHeight);
  if (startInfo.signedDistance <= radius + 1e-7) {
    return {
      toi: 0,
      point: startInfo.closestPoint,
      normal: startInfo.normal,
      startedPenetrating: true,
    };
  }

  const segBottomY = baseCenter.y + capRadius;
  const segTopY = baseCenter.y + Math.max(capRadius * 2, capHeight) - capRadius;
  const evalDist = (t) => {
    const px = origin.x + delta.x * t;
    const py = origin.y + delta.y * t;
    const pz = origin.z + delta.z * t;
    const cy = clamp(py, segBottomY, segTopY);
    return Math.hypot(px - baseCenter.x, py - cy, pz - baseCenter.z);
  };

  let a = slab.tMin;
  let b = slab.tMax;
  if (evalDist(a) <= combinedR + 1e-6) {
    const hitCenter = vecAddScaled(origin, delta, a);
    const info = pointToCapsuleDistanceInfo(hitCenter, baseCenter, capRadius, capHeight);
    return { toi: a, point: info.closestPoint, normal: info.normal, startedPenetrating: false };
  }

  let c = b - GOLDEN_INV * (b - a);
  let d = a + GOLDEN_INV * (b - a);
  let fc = evalDist(c);
  let fd = evalDist(d);
  for (let i = 0; i < 30; i += 1) {
    if (fc < fd) {
      b = d; d = c; fd = fc;
      c = b - GOLDEN_INV * (b - a);
      fc = evalDist(c);
    } else {
      a = c; c = d; fc = fd;
      d = a + GOLDEN_INV * (b - a);
      fd = evalDist(d);
    }
  }
  const tStar = 0.5 * (a + b);
  if (evalDist(tStar) > combinedR + 1e-6) return null;

  let lo = slab.tMin;
  let hi = tStar;
  for (let i = 0; i < 28; i += 1) {
    const mid = 0.5 * (lo + hi);
    if (evalDist(mid) <= combinedR) hi = mid;
    else lo = mid;
  }
  const hitCenter = vecAddScaled(origin, delta, hi);
  const info = pointToCapsuleDistanceInfo(hitCenter, baseCenter, capRadius, capHeight);
  return { toi: hi, point: info.closestPoint, normal: info.normal, startedPenetrating: false };
}

/**
 * Exact swept sphere against any normalized solid collider (AABB, OBB, or Capsule).
 */
export function sweepSphereAgainstCollider(origin, delta, radius, collider) {
  if (collider.kind === 'aabb') {
    const hit = sweepSphereAgainstAabb(origin, delta, radius, collider.bounds.min, collider.bounds.max);
    if (!hit) return null;
    return { ...hit, colliderId: collider.id, ownerId: collider.ownerId, floorId: collider.floorId };
  }
  if (collider.kind === 'obb') {
    const { center, halfExtents, orientation } = collider.bounds;
    const localOrigin = rotateByInvQuat(vecSub(origin, center), orientation);
    const localDelta = rotateByInvQuat(delta, orientation);
    const localMin = { x: -halfExtents.x, y: -halfExtents.y, z: -halfExtents.z };
    const localMax = { x: halfExtents.x, y: halfExtents.y, z: halfExtents.z };
    const localHit = sweepSphereAgainstAabb(localOrigin, localDelta, radius, localMin, localMax);
    if (!localHit) return null;
    const worldPoint = vecAddScaled(center, rotateByQuat(localHit.point, orientation), 1);
    const worldNormal = vecNormalize(rotateByQuat(localHit.normal, orientation), { x: 0, y: 1, z: 0 });
    return {
      toi: localHit.toi,
      point: worldPoint,
      normal: worldNormal,
      startedPenetrating: localHit.startedPenetrating,
      colliderId: collider.id,
      ownerId: collider.ownerId,
      floorId: collider.floorId,
    };
  }
  if (collider.kind === 'capsule') {
    const hit = sweepSphereAgainstCapsule(
      origin,
      delta,
      radius,
      collider.baseCenter,
      collider.capsule.radius,
      collider.capsule.height
    );
    if (!hit) return null;
    return { ...hit, colliderId: collider.id, ownerId: collider.ownerId, floorId: collider.floorId };
  }
  return null;
}

/**
 * Sweeps a sphere from `from` to `to` against a list of normalized solid colliders.
 * Returns the earliest hit `{ toi, distance, point, normal, colliderId, startedPenetrating }` or `null`.
 */
export function sweepSphereAgainstColliders(from, to, radius, colliders) {
  const delta = vecSub(to, from);
  const totalDist = vecLen(delta);
  if (totalDist <= EPS) {
    // Zero-length sweep: still check penetration at origin
    for (let i = 0; i < colliders.length; i += 1) {
      const info = pointToColliderDistanceInfo(from, colliders[i]);
      if (info.signedDistance <= radius + 1e-7) {
        return {
          toi: 0,
          distance: 0,
          point: info.closestPoint,
          normal: info.normal,
          colliderId: colliders[i].id,
          ownerId: colliders[i].ownerId,
          floorId: colliders[i].floorId,
          startedPenetrating: true,
        };
      }
    }
    return null;
  }

  let best = null;
  for (let i = 0; i < colliders.length; i += 1) {
    const hit = sweepSphereAgainstCollider(from, delta, radius, colliders[i]);
    if (hit && (!best || hit.toi < best.toi)) {
      best = hit;
      if (best.toi <= 0) break;
    }
  }
  if (!best) return null;
  return {
    ...best,
    distance: best.toi * totalDist,
  };
}

/**
 * Segment vs solid collider intersection test (radius = 0).
 */
export function segmentIntersectsColliders(from, to, colliders, radius = 0) {
  const hit = sweepSphereAgainstColliders(from, to, radius, colliders);
  return hit !== null;
}

/**
 * Minimum signed distance from a point to all solid colliders (<= 0 means penetrating).
 */
export function minSignedDistanceToColliders(point, colliders) {
  let minDist = Infinity;
  let closestCollider = null;
  let closestInfo = null;
  for (let i = 0; i < colliders.length; i += 1) {
    const info = pointToColliderDistanceInfo(point, colliders[i]);
    if (info.signedDistance < minDist) {
      minDist = info.signedDistance;
      closestCollider = colliders[i];
      closestInfo = info;
    }
  }
  return { signedDistance: minDist, collider: closestCollider, info: closestInfo };
}

/**
 * Computes the swept AABB covering `[from, to]` expanded by `padding`.
 */
function buildSweptAabb(from, to, padding) {
  return {
    min: {
      x: Math.min(from.x, to.x) - padding,
      y: Math.min(from.y, to.y) - padding,
      z: Math.min(from.z, to.z) - padding,
    },
    max: {
      x: Math.max(from.x, to.x) + padding,
      y: Math.max(from.y, to.y) + padding,
      z: Math.max(from.z, to.z) + padding,
    },
  };
}

/**
 * Resolves a terrain height sampler function from options or `spatialWorld`.
 */
function resolveTerrainSampler(spatialWorld, explicitSampler) {
  if (typeof explicitSampler === 'function') return explicitSampler;
  if (!spatialWorld || typeof spatialWorld !== 'object') return null;
  if (typeof spatialWorld.sampleTerrainHeight === 'function') {
    return (x, z) => spatialWorld.sampleTerrainHeight(x, z);
  }
  if (typeof spatialWorld.getTerrainHeight === 'function') {
    return (x, z) => spatialWorld.getTerrainHeight(x, z);
  }
  if (typeof spatialWorld.sampleHeight === 'function') {
    return (x, z) => spatialWorld.sampleHeight(x, z);
  }
  return null;
}

/**
 * Computes terrain height, bounded local footprint ceiling, and local slope factor at `(x, z)`
 * for sphere clearance without phantom spikes above discontinuous voxel cliff/riverbank edges.
 */
function sampleTerrainWithSlope(terrainSampler, x, z, radius = 0.25, precomputedH = undefined) {
  const h = precomputedH !== undefined ? precomputedH : readFiniteHeight(terrainSampler(x, z));
  if (!Number.isFinite(h)) return null;
  const hStep = Math.max(0.15, Math.min(0.35, Number.isFinite(radius) && radius > 0 ? radius : 0.25));
  const hxPos = readFiniteHeight(terrainSampler(x + hStep, z));
  const hxNeg = readFiniteHeight(terrainSampler(x - hStep, z));
  const hzPos = readFiniteHeight(terrainSampler(x, z + hStep));
  const hzNeg = readFiniteHeight(terrainSampler(x, z - hStep));
  const gx = Number.isFinite(hxPos) && Number.isFinite(hxNeg) ? (hxPos - hxNeg) / (2 * hStep) : 0;
  const gz = Number.isFinite(hzPos) && Number.isFinite(hzNeg) ? (hzPos - hzNeg) / (2 * hStep) : 0;
  const slopeSecant = Math.sqrt(1 + gx * gx + gz * gz);

  let localMaxHeight = h;
  let upX = 0;
  let upZ = 0;
  if (Number.isFinite(hxPos)) {
    if (hxPos > localMaxHeight) localMaxHeight = hxPos;
    if (hxPos - h > upX) upX = hxPos - h;
  }
  if (Number.isFinite(hxNeg)) {
    if (hxNeg > localMaxHeight) localMaxHeight = hxNeg;
    if (hxNeg - h > upX) upX = hxNeg - h;
  }
  if (Number.isFinite(hzPos)) {
    if (hzPos > localMaxHeight) localMaxHeight = hzPos;
    if (hzPos - h > upZ) upZ = hzPos - h;
  }
  if (Number.isFinite(hzNeg)) {
    if (hzNeg > localMaxHeight) localMaxHeight = hzNeg;
    if (hzNeg - h > upZ) upZ = hzNeg - h;
  }
  const diagonalRiseCeiling = h + Math.hypot(upX, upZ);
  const footprintMaxHeight = localMaxHeight > diagonalRiseCeiling ? localMaxHeight : diagonalRiseCeiling;
  _slopeSampleScratch.height = h;
  _slopeSampleScratch.slopeSecant = slopeSecant;
  _slopeSampleScratch.gx = gx;
  _slopeSampleScratch.gz = gz;
  _slopeSampleScratch.footprintMaxHeight = footprintMaxHeight;
  return _slopeSampleScratch;
}

function computeRequiredTerrainY(sample, radius, extraClearance = 0.03) {
  const tangentY = sample.height + radius * sample.slopeSecant;
  const footprintCapY = (Number.isFinite(sample.footprintMaxHeight) ? sample.footprintMaxHeight : sample.height) + radius;
  return Math.min(tangentY, footprintCapY) + extraClearance;
}

/**
 * Sweeps the camera arm against a terrain heightfield at exact <= 0.25m intervals
 * with full 4-neighbor slope/cliff-lip probes (deduplicated via per-resolve cache).
 */
function sweepArmAgainstTerrain(from, to, radius, terrainSampler, extraClearance = 0.03) {
  if (!terrainSampler) return null;
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const dz = to.z - from.z;
  const totalDist = Math.sqrt(dx * dx + dy * dy + dz * dz);
  if (totalDist <= EPS) {
    const s = sampleTerrainWithSlope(terrainSampler, from.x, from.z, radius);
    if (s && from.y < computeRequiredTerrainY(s, radius, extraClearance)) {
      return {
        toi: 0,
        distance: 0,
        point: { x: from.x, y: s.height, z: from.z },
        normal: vecNormalize({ x: -s.gx, y: 1, z: -s.gz }, { x: 0, y: 1, z: 0 }),
        colliderId: '__terrain__',
        startedPenetrating: true,
        isTerrain: true,
      };
    }
    return null;
  }

  const evalClearance = (t) => {
    const px = from.x + dx * t;
    const py = from.y + dy * t;
    const pz = from.z + dz * t;
    const s = sampleTerrainWithSlope(terrainSampler, px, pz, radius);
    if (!s) return Infinity;
    return py - computeRequiredTerrainY(s, radius, extraClearance);
  };

  const steps = Math.max(16, Math.ceil(totalDist / 0.25));
  const stepT = 1 / steps;
  let startIdx = 1;
  let prevT = 0;

  const s0 = sampleTerrainWithSlope(terrainSampler, from.x, from.z, radius);
  const hasS0 = s0 !== null;
  const s0Height = hasS0 ? s0.height : from.y;
  const s0Gx = hasS0 ? s0.gx : 0;
  const s0Gz = hasS0 ? s0.gz : 0;
  const s0ReqY = hasS0 ? computeRequiredTerrainY(s0, radius, extraClearance) : -Infinity;
  const startClear = hasS0 ? from.y - s0ReqY : Infinity;

  if (startClear <= 0) {
    // An exploration/isometric camera often targets a character's ground-level feet anchor
    // (from.y ~= terrainHeight) while the spring arm ascends into open sky (dy > 0).
    // Allow clean emergence from the ground target instead of collapsing the arm to distance 0,
    // while still catching any downstream hill/cliff intersections along the arm.
    const canEmergeFromGroundTarget = Boolean(
      hasS0 &&
        dy > EPS &&
        from.y >= s0Height - 0.5
    );
    let emerged = false;
    if (canEmergeFromGroundTarget) {
      const reqOffset = Math.max(radius, s0ReqY - from.y);
      const emergeMaxT = Math.min(0.25, Math.max(0.06, (reqOffset + 0.35) / Math.max(dy, 0.001)));
      const emergeMaxIdx = Math.max(1, Math.min(steps - 1, Math.ceil(emergeMaxT * steps)));
      for (let i = 1; i <= emergeMaxIdx; i += 1) {
        const t = i * stepT;
        if (evalClearance(t) > 0) {
          prevT = t;
          startIdx = i + 1;
          emerged = true;
          break;
        }
      }
    }
    if (!emerged) {
      return {
        toi: 0,
        distance: 0,
        point: { x: from.x, y: s0Height, z: from.z },
        normal: hasS0 ? vecNormalize({ x: -s0Gx, y: 1, z: -s0Gz }, { x: 0, y: 1, z: 0 }) : { x: 0, y: 1, z: 0 },
        colliderId: '__terrain__',
        startedPenetrating: true,
        isTerrain: true,
      };
    }
  }

  for (let i = startIdx; i <= steps; i += 1) {
    const t = i === steps ? 1 : i * stepT;
    if (evalClearance(t) <= 0) {
      // Binary search exact terrain contact on [prevT, t] down to <= 0.5mm along arm
      let lo = prevT;
      let hi = t;
      for (let k = 0; k < 14 && (hi - lo) * totalDist > 0.0005; k += 1) {
        const mid = 0.5 * (lo + hi);
        if (evalClearance(mid) <= 0) hi = mid;
        else lo = mid;
      }
      const hitT = lo;
      const hx = from.x + dx * hitT;
      const hz = from.z + dz * hitT;
      const s = sampleTerrainWithSlope(terrainSampler, hx, hz, radius);
      return {
        toi: hitT,
        distance: hitT * totalDist,
        point: { x: hx, y: s ? s.height : from.y + dy * hitT, z: hz },
        normal: s ? vecNormalize({ x: -s.gx, y: 1, z: -s.gz }, { x: 0, y: 1, z: 0 }) : { x: 0, y: 1, z: 0 },
        colliderId: '__terrain__',
        startedPenetrating: false,
        isTerrain: true,
      };
    }
    prevT = t;
  }
  return null;
}

/**
 * Gathers normalized solid colliders from both `spatialWorld` and explicit collider lists.
 */
function gatherSolidColliders(spatialWorld, extraColliders, queryAabb, blockerMask) {
  const raw = [];
  if (Array.isArray(extraColliders) && extraColliders.length > 0) {
    for (let i = 0; i < extraColliders.length; i += 1) raw.push(extraColliders[i]);
  }
  if (spatialWorld && typeof spatialWorld === 'object') {
    if (typeof spatialWorld.queryCollidersInAabb === 'function') {
      const found = spatialWorld.queryCollidersInAabb(queryAabb, blockerMask);
      if (Array.isArray(found)) {
        for (let i = 0; i < found.length; i += 1) raw.push(found[i]);
      }
    } else if (Array.isArray(spatialWorld.colliders)) {
      for (let i = 0; i < spatialWorld.colliders.length; i += 1) {
        raw.push(spatialWorld.colliders[i]);
      }
    }
  }
  return normalizeSolidColliders(raw, blockerMask);
}

/**
 * Normalizes a hit returned by an external `spatialWorld.sweepSphere` implementation.
 */
function normalizeExternalSweepHit(rawHit, totalDist) {
  if (!rawHit) return null;
  let dist = null;
  if (Number.isFinite(rawHit.distance)) {
    dist = Math.max(0, rawHit.distance);
  } else if (Number.isFinite(rawHit.toi)) {
    dist = Math.max(0, rawHit.toi * totalDist);
  }
  if (dist === null || dist > totalDist + 1e-6) return null;
  return {
    toi: totalDist > EPS ? clamp(dist / totalDist, 0, 1) : 0,
    distance: dist,
    point: rawHit.point ? toVec3Obj(rawHit.point) : null,
    normal: rawHit.normal ? vecNormalize(toVec3Obj(rawHit.normal), { x: 0, y: 1, z: 0 }) : { x: 0, y: 1, z: 0 },
    colliderId: rawHit.colliderId ?? 'external_sweep',
    ownerId: rawHit.ownerId ?? null,
    floorId: Number.isFinite(rawHit.floorId) ? rawHit.floorId : 0,
    startedPenetrating: Boolean(rawHit.startedPenetrating) || dist <= 1e-6,
  };
}

/**
 * Fallback multi-ray sweep when `spatialWorld` ONLY exposes `raycast(origin, dir, maxDist, mask)`.
 */
function fallbackRaycastSweep(spatialWorld, from, to, radius, cameraParams, blockerMask) {
  if (!spatialWorld || typeof spatialWorld.raycast !== 'function') return null;
  const delta = vecSub(to, from);
  const totalDist = vecLen(delta);
  if (totalDist <= EPS) return null;
  const dir = { x: delta.x / totalDist, y: delta.y / totalDist, z: delta.z / totalDist };
  const { right, up } = computeCameraBasis(to, from);
  const { halfW, halfH } = computeNearPlaneHalfExtents(
    cameraParams.near,
    resolveFovRad(cameraParams),
    cameraParams.aspect
  );

  const offsets = [
    { x: 0, y: 0, z: 0 },
    { x: right.x * halfW + up.x * halfH, y: right.y * halfW + up.y * halfH, z: right.z * halfW + up.z * halfH },
    { x: -right.x * halfW + up.x * halfH, y: -right.y * halfW + up.y * halfH, z: -right.z * halfW + up.z * halfH },
    { x: right.x * halfW - up.x * halfH, y: right.y * halfW - up.y * halfH, z: right.z * halfW - up.z * halfH },
    { x: -right.x * halfW - up.x * halfH, y: -right.y * halfW - up.y * halfH, z: -right.z * halfW - up.z * halfH },
  ];

  let best = null;
  for (let i = 0; i < offsets.length; i += 1) {
    const o = offsets[i];
    const rayOrigin = { x: from.x + o.x, y: from.y + o.y, z: from.z + o.z };
    const hit = spatialWorld.raycast(rayOrigin, dir, totalDist + radius, blockerMask);
    if (hit && Number.isFinite(hit.distance) && hit.distance >= 0 && hit.distance <= totalDist + radius) {
      const adjustedDist = Math.max(0, hit.distance - (i === 0 ? radius : 0.03));
      if (!best || adjustedDist < best.distance) {
        best = {
          toi: clamp(adjustedDist / totalDist, 0, 1),
          distance: adjustedDist,
          point: hit.point ? toVec3Obj(hit.point) : vecAddScaled(from, dir, adjustedDist),
          normal: hit.normal ? vecNormalize(toVec3Obj(hit.normal), { x: 0, y: 1, z: 0 }) : { x: -dir.x, y: -dir.y, z: -dir.z },
          colliderId: hit.colliderId ?? 'raycast_hit',
          ownerId: hit.ownerId ?? null,
          floorId: Number.isFinite(hit.floorId) ? hit.floorId : 0,
          startedPenetrating: adjustedDist <= 1e-6,
        };
      }
    }
  }
  return best;
}

/**
 * Iterative depenetration when the sweep origin itself starts inside or overlapping a solid collider.
 */
function depenetratePointFromColliders(point, radius, colliders, maxIterations = 6) {
  const cur = { x: point.x, y: point.y, z: point.z };
  let moved = false;
  for (let iter = 0; iter < maxIterations; iter += 1) {
    let anyPenetration = false;
    for (let i = 0; i < colliders.length; i += 1) {
      const info = pointToColliderDistanceInfo(cur, colliders[i]);
      const needed = radius - info.signedDistance;
      if (needed > 1e-5) {
        const push = needed + 0.005;
        cur.x += info.normal.x * push;
        cur.y += info.normal.y * push;
        cur.z += info.normal.z * push;
        anyPenetration = true;
        moved = true;
      }
    }
    if (!anyPenetration) break;
  }
  return { point: cur, moved };
}

/**
 * Checks whether a camera pose `(camPos -> lookTarget)` is strictly clear of all solid colliders
 * and terrain heightfield at both the camera center and all 5 near-plane points (center + 4 corners).
 */
export function evaluateCameraPoseClearance(
  camPos,
  lookTarget,
  cameraParams,
  colliders,
  terrainSampler,
  options = {}
) {
  const wallMargin = Number.isFinite(options.wallMargin) ? options.wallMargin : 0.025;
  const nearCornerWallMargin = Number.isFinite(options.nearCornerWallMargin)
    ? options.nearCornerWallMargin
    : 0.02;
  const terrainMargin = Number.isFinite(options.terrainMargin) ? options.terrainMargin : 0.05;
  const nearCornerTerrainMargin = Number.isFinite(options.nearCornerTerrainMargin)
    ? options.nearCornerTerrainMargin
    : 0.03;
  const spatialWorld = options.spatialWorld || null;
  const blockerMask = options.blockerMask ?? DEFAULT_CAMERA_BLOCKER_MASK;

  const np = computeNearPlanePoints(camPos, lookTarget, cameraParams, 0);
  let minWallClearance = Infinity;
  let minTerrainClearance = Infinity;
  let wallPenetrated = false;
  let nearPlaneWallPenetrated = false;
  let terrainPenetrated = false;
  let nearPlaneTerrainPenetrated = false;

  // 1. Check camera center against solid colliders
  if (colliders.length > 0) {
    const camDist = minSignedDistanceToColliders(camPos, colliders);
    minWallClearance = Math.min(minWallClearance, camDist.signedDistance);
    if (camDist.signedDistance < wallMargin) {
      wallPenetrated = true;
    }

    // Exact bounding-sphere early-out: if camPos is strictly farther than the entire near-plane
    // frustum corner radius plus margin from every collider, no corner/edge/ray can intersect.
    const frustumSphereRadius = Math.hypot(np.near, np.halfW, np.halfH);
    const conservativeNearClear = camDist.signedDistance - frustumSphereRadius;
    if (conservativeNearClear >= Math.max(nearCornerWallMargin, 0.005)) {
      minWallClearance = Math.min(minWallClearance, Math.max(0, conservativeNearClear));
    } else {
      // 2. Check near-plane center + all 4 corners against solid colliders
      for (let i = 0; i < np.allPoints.length; i += 1) {
        const pt = np.allPoints[i];
        const d = minSignedDistanceToColliders(pt, colliders);
        minWallClearance = Math.min(minWallClearance, d.signedDistance);
        if (d.signedDistance < nearCornerWallMargin) {
          nearPlaneWallPenetrated = true;
        }
      }

      // 3. Check near-plane edges & rays from camPos to corners (catches thin wall edges / doorframes!)
      if (!nearPlaneWallPenetrated) {
        for (let i = 0; i < np.corners.length; i += 1) {
          if (segmentIntersectsColliders(camPos, np.corners[i], colliders, 0.005)) {
            nearPlaneWallPenetrated = true;
            minWallClearance = Math.min(minWallClearance, 0);
            break;
          }
        }
      }
      if (!nearPlaneWallPenetrated) {
        const c = np.corners;
        const edges = [
          [c[0], c[1]],
          [c[1], c[3]],
          [c[3], c[2]],
          [c[2], c[0]],
        ];
        for (let i = 0; i < edges.length; i += 1) {
          if (segmentIntersectsColliders(edges[i][0], edges[i][1], colliders, 0.005)) {
            nearPlaneWallPenetrated = true;
            minWallClearance = Math.min(minWallClearance, 0);
            break;
          }
        }
      }
    }
  } else if (spatialWorld && typeof spatialWorld.raycast === 'function') {
    // Raycast-only spatialWorld fallback for near-plane corners
    for (let i = 0; i < np.corners.length; i += 1) {
      const seg = vecSub(np.corners[i], camPos);
      const len = vecLen(seg);
      if (len > EPS) {
        const hit = spatialWorld.raycast(
          camPos,
          { x: seg.x / len, y: seg.y / len, z: seg.z / len },
          len + nearCornerWallMargin,
          blockerMask
        );
        if (hit && Number.isFinite(hit.distance) && hit.distance <= len + nearCornerWallMargin) {
          nearPlaneWallPenetrated = true;
          minWallClearance = Math.min(minWallClearance, 0);
          break;
        }
      }
    }
  }

  // 4. Check camera center + all 5 near-plane points against terrain heightfield
  if (terrainSampler) {
    const camGround = readFiniteHeight(terrainSampler(camPos.x, camPos.z));
    if (Number.isFinite(camGround)) {
      const camClear = camPos.y - camGround;
      minTerrainClearance = Math.min(minTerrainClearance, camClear);
      if (camClear < terrainMargin) {
        terrainPenetrated = true;
      }
    }

    for (let i = 0; i < np.allPoints.length; i += 1) {
      const pt = np.allPoints[i];
      const g = readFiniteHeight(terrainSampler(pt.x, pt.z));
      if (Number.isFinite(g)) {
        const clr = pt.y - g;
        minTerrainClearance = Math.min(minTerrainClearance, clr);
        if (clr < nearCornerTerrainMargin) {
          nearPlaneTerrainPenetrated = true;
        }
      }
    }
  }

  const clear =
    !wallPenetrated &&
    !nearPlaneWallPenetrated &&
    !terrainPenetrated &&
    !nearPlaneTerrainPenetrated;

  return {
    clear,
    wallPenetrated,
    nearPlaneWallPenetrated,
    terrainPenetrated,
    nearPlaneTerrainPenetrated,
    minWallClearance,
    minTerrainClearance,
    nearPlane: np,
  };
}

// ---------------------------------------------------------------------------
// Dialogue 4-Candidate Shot Generator & Scorer
// ---------------------------------------------------------------------------

function checkSegmentOccludedByActorCapsule(from, to, actorPos, bodyRadius, height) {
  const r = Math.max(0.1, bodyRadius);
  const h = Math.max(r * 2, height);
  const delta = vecSub(to, from);
  const totalLen = vecLen(delta);
  if (totalLen <= EPS) return false;
  const hit = sweepSphereAgainstCapsule(from, delta, 0.02, actorPos, r, h);
  if (!hit) return false;
  // Ignore grazing hits right at the destination endpoint (e.g. actor's own face)
  return hit.toi > 0.02 && hit.toi < 0.96;
}

function computeFaceVisibilityRatio(
  camPos,
  targetFacePos,
  targetFacingDirXZ,
  colliders,
  spatialWorld,
  blockerMask,
  occluderCapsules
) {
  const toCam = vecSub(camPos, targetFacePos);
  const dist = vecLen(toCam);
  if (dist <= EPS) return 0;

  // Front hemisphere check: viewing from directly behind the speaker's skull sees 0% of their face
  const toCamHorizLen = Math.hypot(toCam.x, toCam.z);
  let facingWeight = 1.0;
  if (targetFacingDirXZ && toCamHorizLen > EPS) {
    const dot =
      (toCam.x / toCamHorizLen) * targetFacingDirXZ.x +
      (toCam.z / toCamHorizLen) * targetFacingDirXZ.z;
    // Full credit for front 120-degree cone (dot >= 0.25), smooth roll-off to 0 behind head
    facingWeight = clamp((dot + 0.25) / 0.5, 0, 1);
    if (facingWeight <= 0) return 0;
  }

  const { right, up } = computeCameraBasis(camPos, targetFacePos);
  const sampleOffsets = [
    { x: 0, y: 0, z: 0 }, // eyes center
    { x: right.x * 0.09, y: right.y * 0.09, z: right.z * 0.09 }, // cheek right
    { x: -right.x * 0.09, y: -right.y * 0.09, z: -right.z * 0.09 }, // cheek left
    { x: up.x * 0.08, y: up.y * 0.08, z: up.z * 0.08 }, // forehead
    { x: -up.x * 0.09, y: -up.y * 0.09, z: -up.z * 0.09 }, // chin
  ];

  let visibleCount = 0;
  for (let i = 0; i < sampleOffsets.length; i += 1) {
    const off = sampleOffsets[i];
    const facePt = {
      x: targetFacePos.x + off.x,
      y: targetFacePos.y + off.y,
      z: targetFacePos.z + off.z,
    };

    let blocked = false;

    // 1. Solid world colliders
    if (colliders.length > 0 && segmentIntersectsColliders(camPos, facePt, colliders, 0.01)) {
      blocked = true;
    }

    // 2. Injectable spatialWorld LOS / raycast / sweepSphere
    if (!blocked && spatialWorld) {
      if (typeof spatialWorld.hasLineOfSight === 'function') {
        if (!spatialWorld.hasLineOfSight(camPos, facePt, blockerMask)) {
          blocked = true;
        }
      } else if (typeof spatialWorld.raycast === 'function') {
        const seg = vecSub(facePt, camPos);
        const segLen = vecLen(seg);
        if (segLen > EPS) {
          const hit = spatialWorld.raycast(
            camPos,
            { x: seg.x / segLen, y: seg.y / segLen, z: seg.z / segLen },
            segLen - 0.05,
            blockerMask
          );
          if (hit && Number.isFinite(hit.distance) && hit.distance < segLen - 0.05) {
            blocked = true;
          }
        }
      }
    }

    // 3. Actor / foreground body capsules (Screenshot 14 player-back & Screenshot 07 bystander occlusion!)
    if (!blocked && occluderCapsules.length > 0) {
      for (let j = 0; j < occluderCapsules.length; j += 1) {
        const cap = occluderCapsules[j];
        if (
          checkSegmentOccludedByActorCapsule(
            camPos,
            facePt,
            cap.position,
            cap.radius,
            cap.height
          )
        ) {
          blocked = true;
          break;
        }
      }
    }

    if (!blocked) visibleCount += 1;
  }

  return (visibleCount / sampleOffsets.length) * facingWeight;
}

/**
 * Evaluates and scores a single dialogue camera candidate using the canonical V19 formula:
 *   score = npcFaceVisibility * 0.45
 *         + playerFaceVisibility * 0.15
 *         + compositionQuality * 0.20
 *         + cameraClearance * 0.15
 *         + continuity * 0.05
 * Immediately disqualifies any candidate with solid wall / near-plane / terrain penetration.
 */
export function evaluateDialogueCandidate(candidate, context) {
  const {
    npcPos,
    npcFace,
    npcFacingDirXZ,
    npcBodyRadius,
    npcHeight,
    playerPos,
    playerFace,
    playerFacingDirXZ,
    playerBodyRadius,
    playerHeight,
    foregroundOccluders,
    cameraParams,
    cameraRadius,
    colliders,
    spatialWorld,
    terrainSampler,
    blockerMask,
    previousShot,
  } = context;

  const camPos = toVec3Obj(candidate.position);
  const lookAt = toVec3Obj(candidate.lookAt, npcFace);

  // 1. Solid wall, near-plane 4-corner, and terrain penetration checks (HARD DISQUALIFY)
  const clearanceEval = evaluateCameraPoseClearance(
    camPos,
    lookAt,
    cameraParams,
    colliders,
    terrainSampler,
    {
      wallMargin: Math.max(0.03, cameraRadius * 0.25),
      nearCornerWallMargin: 0.02,
      terrainMargin: 0.08,
      nearCornerTerrainMargin: 0.03,
      spatialWorld,
      blockerMask,
    }
  );

  // Also sweep sphere from npcFace -> camPos to ensure no solid wall separates camera from speaker
  let armWallBlocked = false;
  const armDist = vecLen(vecSub(camPos, npcFace));
  if (colliders.length > 0 && armDist > EPS) {
    const hit = sweepSphereAgainstColliders(npcFace, camPos, cameraRadius * 0.65, colliders);
    if (hit && hit.distance < armDist - 0.05) {
      armWallBlocked = true;
    }
  }
  if (!armWallBlocked && spatialWorld && typeof spatialWorld.sweepSphere === 'function' && armDist > EPS) {
    const ext = normalizeExternalSweepHit(
      spatialWorld.sweepSphere(npcFace, camPos, cameraRadius * 0.65, blockerMask),
      armDist
    );
    if (ext && ext.distance < armDist - 0.05) {
      armWallBlocked = true;
    }
  }

  let disqualifyReason = null;
  if (clearanceEval.wallPenetrated || armWallBlocked) {
    disqualifyReason = 'SOLID_WALL_PENETRATION';
  } else if (clearanceEval.nearPlaneWallPenetrated) {
    disqualifyReason = 'NEAR_PLANE_WALL_PENETRATION';
  } else if (clearanceEval.terrainPenetrated || clearanceEval.nearPlaneTerrainPenetrated) {
    disqualifyReason = 'TERRAIN_PENETRATION';
  }

  const disqualified = disqualifyReason !== null;

  // Build actor occluder lists (player body can occlude NPC face; NPC body can occlude player face)
  const npcOccluders = [
    { position: playerPos, radius: playerBodyRadius, height: playerHeight },
    ...foregroundOccluders,
  ];
  const playerOccluders = [
    { position: npcPos, radius: npcBodyRadius, height: npcHeight },
    ...foregroundOccluders,
  ];

  const npcFaceVisibility = disqualified
    ? 0
    : computeFaceVisibilityRatio(
        camPos,
        npcFace,
        npcFacingDirXZ,
        colliders,
        spatialWorld,
        blockerMask,
        npcOccluders
      );

  const playerFaceVisibility = disqualified
    ? 0
    : computeFaceVisibilityRatio(
        camPos,
        playerFace,
        playerFacingDirXZ,
        colliders,
        spatialWorld,
        blockerMask,
        playerOccluders
      );

  // Composition quality: ideal dialogue distance [1.4..3.8m] (peak 2.5m), comfortable pitch, clean sightline angle
  const distToNpc = Math.max(0.1, vecLen(vecSub(camPos, npcFace)));
  const distScore =
    distToNpc >= 1.4 && distToNpc <= 3.8
      ? 1.0 - Math.min(1.0, Math.abs(distToNpc - 2.55) / 2.4) * 0.35
      : Math.max(0, 1.0 - Math.min(Math.abs(distToNpc - 1.4), Math.abs(distToNpc - 3.8)) * 0.5);

  const dy = camPos.y - npcFace.y;
  const horiz = Math.max(0.05, Math.hypot(camPos.x - npcFace.x, camPos.z - npcFace.z));
  const pitchRad = Math.atan2(dy, horiz);
  const pitchDeg = (pitchRad * 180) / Math.PI;
  const pitchScore =
    pitchDeg >= -4 && pitchDeg <= 32
      ? 1.0 - Math.min(1.0, Math.abs(pitchDeg - 9) / 34) * 0.35
      : Math.max(0, 1.0 - Math.abs(pitchDeg - 12) / 60);

  // Check framing centering of NPC face relative to camera look ray
  const camToLook = vecNormalize(vecSub(lookAt, camPos));
  const camToNpc = vecNormalize(vecSub(npcFace, camPos));
  const aimAlign = clamp((vecDot(camToLook, camToNpc) - 0.85) / 0.15, 0, 1);
  const compositionQuality = clamp(distScore * 0.45 + pitchScore * 0.3 + aimAlign * 0.25, 0, 1);

  // Clearance quality normalized from [0..1.2m] beyond cameraRadius
  const rawClear = Math.min(clearanceEval.minWallClearance, clearanceEval.minTerrainClearance);
  const cameraClearance = disqualified
    ? 0
    : Number.isFinite(rawClear)
      ? clamp((rawClear - cameraRadius * 0.25) / 1.2, 0, 1)
      : 1.0;

  // Continuity score relative to previousShot (respects 180-degree axis rule)
  let continuity = 0.5;
  if (previousShot && previousShot.position) {
    const prevPos = toVec3Obj(previousShot.position);
    const prevDir = vecNormalize(vecSub(prevPos, npcFace));
    const curDir = vecNormalize(vecSub(camPos, npcFace));
    const cosAng = clamp(vecDot(prevDir, curDir), -1, 1);
    const angSim = (cosAng + 1) * 0.5;
    if (previousShot.id && previousShot.id === candidate.id && cosAng > 0.4) {
      continuity = clamp(0.65 + 0.35 * angSim, 0, 1);
    } else {
      continuity = clamp(angSim * 0.5, 0, 0.5);
    }
  }

  const score = disqualified
    ? -Infinity
    : npcFaceVisibility * DIALOGUE_SCORE_WEIGHTS.npcFaceVisibility +
      playerFaceVisibility * DIALOGUE_SCORE_WEIGHTS.playerFaceVisibility +
      compositionQuality * DIALOGUE_SCORE_WEIGHTS.compositionQuality +
      cameraClearance * DIALOGUE_SCORE_WEIGHTS.cameraClearance +
      continuity * DIALOGUE_SCORE_WEIGHTS.continuity;

  return {
    id: candidate.id,
    position: camPos,
    lookAt,
    disqualified,
    disqualifyReason,
    score,
    breakdown: {
      npcFaceVisibility,
      playerFaceVisibility,
      compositionQuality,
      cameraClearance,
      continuity,
    },
    clearance: clearanceEval,
    distanceToNpc: distToNpc,
    pitchRad,
  };
}

/**
 * Generates and scores the 4 canonical dialogue camera candidates:
 *   - `left_shoulder`
 *   - `right_shoulder`
 *   - `side_front`
 *   - `elevated_over_shoulder`
 *
 * Immediately disqualifies solid wall penetrations, protects against player-back
 * occlusion (Screenshot 14), and applies continuity hysteresis to avoid jump-cuts.
 */
export function selectDialogueCameraShot(params = {}) {
  const npcPos = toVec3Obj(params.npc?.position || params.npcPosition || params.speaker);
  const playerPos = toVec3Obj(params.player?.position || params.playerPosition || params.listener, {
    x: npcPos.x,
    y: npcPos.y,
    z: npcPos.z + 2.2,
  });

  const npcEyeHeight = Number.isFinite(params.npc?.eyeHeight) ? params.npc.eyeHeight : 1.52;
  const playerEyeHeight = Number.isFinite(params.player?.eyeHeight) ? params.player.eyeHeight : 1.54;
  const npcBodyRadius = Number.isFinite(params.npc?.bodyRadius) ? params.npc.bodyRadius : 0.34;
  const playerBodyRadius = Number.isFinite(params.player?.bodyRadius) ? params.player.bodyRadius : 0.36;
  const npcHeight = Number.isFinite(params.npc?.height) ? params.npc.height : 1.72;
  const playerHeight = Number.isFinite(params.player?.height) ? params.player.height : 1.75;

  const npcFace = { x: npcPos.x, y: npcPos.y + npcEyeHeight, z: npcPos.z };
  const playerFace = { x: playerPos.x, y: playerPos.y + playerEyeHeight, z: playerPos.z };

  let vx = playerPos.x - npcPos.x;
  let vz = playerPos.z - npcPos.z;
  let sep = Math.hypot(vx, vz);
  if (sep < 0.15) {
    const yaw = Number.isFinite(params.npc?.facingYaw) ? params.npc.facingYaw : 0;
    vx = Math.sin(yaw);
    vz = Math.cos(yaw);
    sep = 2.0;
  } else {
    vx /= sep;
    vz /= sep;
  }
  // Unit vector NPC -> Player in XZ
  const toPlayerXZ = { x: vx, y: 0, z: vz };
  // Player's right-hand shoulder axis: (-toPlayerXZ) x +Y = (toPlayerXZ.z, 0, -toPlayerXZ.x)
  const playerRightXZ = { x: toPlayerXZ.z, y: 0, z: -toPlayerXZ.x };

  const npcFacingDirXZ = Number.isFinite(params.npc?.facingYaw)
    ? { x: Math.sin(params.npc.facingYaw), y: 0, z: Math.cos(params.npc.facingYaw) }
    : toPlayerXZ;
  const playerFacingDirXZ = Number.isFinite(params.player?.facingYaw)
    ? { x: Math.sin(params.player.facingYaw), y: 0, z: Math.cos(params.player.facingYaw) }
    : { x: -toPlayerXZ.x, y: 0, z: -toPlayerXZ.z };

  const cameraParams = {
    near: Number.isFinite(params.camera?.near) ? params.camera.near : 0.35,
    fovRad: resolveFovRad(params.camera || { fovDeg: 29 }),
    aspect: Number.isFinite(params.camera?.aspect) ? params.camera.aspect : 16 / 9,
  };
  const cameraRadius = computeCameraSphereRadius(
    cameraParams.near,
    cameraParams.fovRad,
    cameraParams.aspect,
    params.nearPlaneMargin ?? DEFAULT_NEAR_PLANE_MARGIN_M
  );

  const spatialWorld = params.spatialWorld || null;
  const terrainSampler = resolveTerrainSampler(spatialWorld, params.terrainHeightSampler);
  const blockerMask = params.blockerMask ?? DEFAULT_CAMERA_BLOCKER_MASK;
  const queryAabb = buildSweptAabb(npcFace, playerFace, Math.max(5.5, sep + 3.5));
  const colliders = gatherSolidColliders(spatialWorld, params.colliders, queryAabb, blockerMask);

  const foregroundOccluders = Array.isArray(params.foregroundOccluders)
    ? params.foregroundOccluders.map((o) => ({
        position: toVec3Obj(o.position || o),
        radius: Number.isFinite(o.radius) ? o.radius : 0.35,
        height: Number.isFinite(o.height) ? o.height : 1.7,
      }))
    : [];

  const context = {
    npcPos,
    npcFace,
    npcFacingDirXZ,
    npcBodyRadius,
    npcHeight,
    playerPos,
    playerFace,
    playerFacingDirXZ,
    playerBodyRadius,
    playerHeight,
    foregroundOccluders,
    cameraParams,
    cameraRadius,
    colliders,
    spatialWorld,
    terrainSampler,
    blockerMask,
    previousShot: params.previousShot || null,
  };

  const baseEyeY = Math.max(npcFace.y, playerFace.y);
  const shoulderBack = clamp(sep + 0.92, 1.85, 3.65);
  const shoulderSide = Math.max(0.76, playerBodyRadius + 0.42);
  const elevBack = clamp(sep + 0.65, 1.65, 3.25);

  const makeShoulderPos = (backDist, sideDist, liftY) => ({
    x: npcPos.x + toPlayerXZ.x * backDist + playerRightXZ.x * sideDist,
    y: baseEyeY + liftY,
    z: npcPos.z + toPlayerXZ.z * backDist + playerRightXZ.z * sideDist,
  });

  // 1. Right shoulder
  const rightShoulderEval = evaluateDialogueCandidate(
    {
      id: 'right_shoulder',
      position: makeShoulderPos(shoulderBack, +shoulderSide, 0.08),
      lookAt: {
        x: npcFace.x - playerRightXZ.x * 0.08,
        y: npcFace.y - 0.04,
        z: npcFace.z - playerRightXZ.z * 0.08,
      },
    },
    context
  );

  // 2. Left shoulder
  const leftShoulderEval = evaluateDialogueCandidate(
    {
      id: 'left_shoulder',
      position: makeShoulderPos(shoulderBack, -shoulderSide, 0.08),
      lookAt: {
        x: npcFace.x + playerRightXZ.x * 0.08,
        y: npcFace.y - 0.04,
        z: npcFace.z + playerRightXZ.z * 0.08,
      },
    },
    context
  );

  // 3. Side-front (3/4 two-shot, picking clearer side so walls on one side never defeat it)
  const sfForward = clamp(sep * 0.45, 0.65, 1.45);
  const sfSide = clamp(Math.max(1.45, sep * 0.82), 1.45, 2.55);
  const sideFrontVariants = [+1, -1].map((sign) =>
    evaluateDialogueCandidate(
      {
        id: 'side_front',
        position: {
          x: npcPos.x + toPlayerXZ.x * sfForward + playerRightXZ.x * sfSide * sign,
          y: baseEyeY + 0.06,
          z: npcPos.z + toPlayerXZ.z * sfForward + playerRightXZ.z * sfSide * sign,
        },
        lookAt: {
          x: npcFace.x + (playerFace.x - npcFace.x) * 0.22,
          y: npcFace.y + (playerFace.y - npcFace.y) * 0.22 - 0.03,
          z: npcFace.z + (playerFace.z - npcFace.z) * 0.22,
        },
      },
      context
    )
  );
  const sideFrontEval =
    sideFrontVariants[0].score >= sideFrontVariants[1].score
      ? sideFrontVariants[0]
      : sideFrontVariants[1];

  // 4. Elevated over-shoulder (narrow-corridor & head-clearance safe, testing slight right/left/center)
  const elevLift = Math.max(0.72, playerPos.y + playerHeight - baseEyeY + 0.48);
  const elevatedVariants = [0.34, -0.34, 0.0].map((side) =>
    evaluateDialogueCandidate(
      {
        id: 'elevated_over_shoulder',
        position: makeShoulderPos(elevBack, side, elevLift),
        lookAt: { x: npcFace.x, y: npcFace.y - 0.04, z: npcFace.z },
      },
      context
    )
  );
  let elevatedEval = elevatedVariants[0];
  for (let i = 1; i < elevatedVariants.length; i += 1) {
    if (elevatedVariants[i].score > elevatedEval.score) {
      elevatedEval = elevatedVariants[i];
    }
  }

  const candidates = [leftShoulderEval, rightShoulderEval, sideFrontEval, elevatedEval];
  const validCandidates = candidates.filter((c) => !c.disqualified);

  let selected = null;
  let fallbackUsed = false;
  let keptPreviousForContinuity = false;
  const hysteresisMargin = Number.isFinite(params.hysteresisMargin) ? params.hysteresisMargin : 0.08;

  if (validCandidates.length > 0) {
    validCandidates.sort((a, b) => b.score - a.score);
    selected = validCandidates[0];

    // Continuity hysteresis: stay on previous shot on the same side of the line of action
    // unless occlusion worsened or another candidate beats the hysteresis margin
    if (params.previousShot?.id && params.previousShot?.position) {
      const prevCand = validCandidates.find((c) => c.id === params.previousShot.id);
      if (prevCand && prevCand.id !== selected.id) {
        const prevDir = vecNormalize(vecSub(toVec3Obj(params.previousShot.position), npcFace));
        const curDir = vecNormalize(vecSub(prevCand.position, npcFace));
        const sameSide = vecDot(prevDir, curDir) > 0.4;
        if (
          sameSide &&
          prevCand.breakdown.npcFaceVisibility >= 0.8 &&
          selected.score - prevCand.score < hysteresisMargin
        ) {
          selected = prevCand;
          keptPreviousForContinuity = true;
        }
      }
    }
  } else {
    // Ultra-tight interior fallback: retract via sphere sweep from npcFace toward closest open shot
    fallbackUsed = true;
    const solver = new CameraCollision({
      spatialWorld,
      colliders,
      terrainHeightSampler: terrainSampler,
      near: cameraParams.near,
      fovRad: cameraParams.fovRad,
      aspect: cameraParams.aspect,
      blockerMask,
    });
    const fallbackTargets = [
      { id: 'side_front', pos: sideFrontEval.position, lookAt: sideFrontEval.lookAt },
      { id: 'elevated_over_shoulder', pos: elevatedEval.position, lookAt: elevatedEval.lookAt },
      { id: 'right_shoulder', pos: rightShoulderEval.position, lookAt: rightShoulderEval.lookAt },
      { id: 'left_shoulder', pos: leftShoulderEval.position, lookAt: leftShoulderEval.lookAt },
    ];
    let bestFallback = null;
    for (let i = 0; i < fallbackTargets.length; i += 1) {
      const ft = fallbackTargets[i];
      const res = solver.resolve(npcFace, ft.pos, { immediate: true, dt: 0 });
      const evalRes = evaluateDialogueCandidate(
        { id: ft.id, position: res.position, lookAt: ft.lookAt },
        context
      );
      if (
        !bestFallback ||
        (!evalRes.disqualified && bestFallback.disqualified) ||
        evalRes.breakdown.npcFaceVisibility > bestFallback.breakdown.npcFaceVisibility ||
        (evalRes.breakdown.npcFaceVisibility === bestFallback.breakdown.npcFaceVisibility &&
          res.appliedDistance > bestFallback.distanceToNpc)
      ) {
        bestFallback = { ...evalRes, position: res.position, disqualified: false };
      }
    }
    selected = bestFallback;
  }

  return {
    selected,
    candidates,
    validCount: validCandidates.length,
    disqualifiedCount: candidates.length - validCandidates.length,
    fallbackUsed,
    keptPreviousForContinuity,
    cameraRadius,
  };
}

// ---------------------------------------------------------------------------
// Stateful Camera Spring Arm + Sphere Sweep + Near-Plane 4-Corner Guard
// ---------------------------------------------------------------------------

/**
 * Spring-arm camera collision solver with:
 * - Exact perspective near-plane bounding sphere radius
 * - Immediate inward retraction on hit (`safeDistance = Math.max(0, hit.distance - 0.08)`)
 * - Smooth outward exponential damping (`0.15s..0.25s`, default `0.20s`)
 * - Near-plane center + 4-corner guard against walls, slopes, bridges, doorframes
 * - Dialogue 4-candidate shot scorer with continuity tracking
 */
export class CameraCollision {
  constructor(options = {}) {
    this.spatialWorld = options.spatialWorld || null;
    this.colliders = Array.isArray(options.colliders) ? options.colliders : [];
    this.terrainHeightSampler =
      typeof options.terrainHeightSampler === 'function' ? options.terrainHeightSampler : null;

    this.near = Number.isFinite(options.near) ? options.near : 0.35;
    this.fovRad = resolveFovRad(options);
    this.aspect = Number.isFinite(options.aspect) ? options.aspect : 16 / 9;
    this.nearPlaneMargin = Number.isFinite(options.nearPlaneMargin)
      ? Math.max(0, options.nearPlaneMargin)
      : DEFAULT_NEAR_PLANE_MARGIN_M;
    this.backoffMargin = Number.isFinite(options.backoffMargin)
      ? Math.max(0, options.backoffMargin)
      : DEFAULT_CAMERA_BACKOFF_M;
    this.recoveryTau = clamp(
      Number.isFinite(options.recoveryTau) ? options.recoveryTau : DEFAULT_RECOVERY_TAU_SEC,
      MIN_RECOVERY_TAU_SEC,
      MAX_RECOVERY_TAU_SEC
    );
    this.blockerMask = options.blockerMask ?? DEFAULT_CAMERA_BLOCKER_MASK;
    this.terrainClearance = Number.isFinite(options.terrainClearance)
      ? Math.max(0.02, options.terrainClearance)
      : 0.06;
    this.nearCornerTerrainMargin = Number.isFinite(options.nearCornerTerrainMargin)
      ? Math.max(0.01, options.nearCornerTerrainMargin)
      : 0.03;

    // Stateful spring-arm distance for immediate inward snap + smooth outward recovery
    this._currentArmDistance = null;
    this._lastDialogueShot = null;
    this._lastReport = null;

    // Reusable exact per-resolve terrain height memoization table (zero heap churn)
    this._terrainCacheKeysX = new Float64Array(TERRAIN_CACHE_SIZE);
    this._terrainCacheKeysZ = new Float64Array(TERRAIN_CACHE_SIZE);
    this._terrainCacheVals = new Float64Array(TERRAIN_CACHE_SIZE);
    this._terrainCacheGen = new Int32Array(TERRAIN_CACHE_SIZE);
    this._terrainCacheEpoch = 0;
    this._terrainCacheRawSampler = null;
    this._cachedTerrainSamplerFn = (x, z) => {
      const epoch = this._terrainCacheEpoch;
      const keysX = this._terrainCacheKeysX;
      const keysZ = this._terrainCacheKeysZ;
      const vals = this._terrainCacheVals;
      const gen = this._terrainCacheGen;
      const kx = x === 0 ? 0 : x;
      const kz = z === 0 ? 0 : z;
      _terrainHashF64[0] = kx;
      _terrainHashF64[1] = kz;
      let slot =
        (Math.imul(_terrainHashI32[0] ^ _terrainHashI32[1], 0x9e3779b1) ^
          Math.imul(_terrainHashI32[2] ^ _terrainHashI32[3], 0x85ebca6b)) &
        TERRAIN_CACHE_MASK;
      for (let p = 0; p < 8; p += 1) {
        if (gen[slot] !== epoch) {
          const val = readFiniteHeight(this._terrainCacheRawSampler(kx, kz));
          keysX[slot] = kx;
          keysZ[slot] = kz;
          vals[slot] = val;
          gen[slot] = epoch;
          return val;
        }
        if (keysX[slot] === kx && keysZ[slot] === kz) {
          return vals[slot];
        }
        slot = (slot + 1) & TERRAIN_CACHE_MASK;
      }
      return readFiniteHeight(this._terrainCacheRawSampler(kx, kz));
    };
  }

  _beginTerrainCache(rawSampler) {
    if (!rawSampler) return null;
    this._terrainCacheEpoch += 1;
    if (this._terrainCacheEpoch > 0x3fffffff) {
      this._terrainCacheGen.fill(0);
      this._terrainCacheEpoch = 1;
    }
    this._terrainCacheRawSampler = rawSampler;
    return this._cachedTerrainSamplerFn;
  }

  setSpatialWorld(spatialWorld) {
    this.spatialWorld = spatialWorld || null;
  }

  setColliders(colliders) {
    this.colliders = Array.isArray(colliders) ? colliders : [];
  }

  setTerrainHeightSampler(samplerFn) {
    this.terrainHeightSampler = typeof samplerFn === 'function' ? samplerFn : null;
  }

  setCameraIntrinsics({ near, fovDeg, fovRad, fov, aspect } = {}) {
    if (Number.isFinite(near) && near > 0) this.near = near;
    if (Number.isFinite(fovRad) || Number.isFinite(fovDeg) || Number.isFinite(fov)) {
      this.fovRad = resolveFovRad({ fovRad, fovDeg, fov });
    }
    if (Number.isFinite(aspect) && aspect > 0) this.aspect = aspect;
  }

  setRecoveryTau(tauSec) {
    this.recoveryTau = clamp(
      Number.isFinite(tauSec) ? tauSec : DEFAULT_RECOVERY_TAU_SEC,
      MIN_RECOVERY_TAU_SEC,
      MAX_RECOVERY_TAU_SEC
    );
  }

  getCameraRadius(overrideParams = null) {
    const near = overrideParams && Number.isFinite(overrideParams.near) ? overrideParams.near : this.near;
    const fovRad =
      overrideParams &&
      (Number.isFinite(overrideParams.fovRad) ||
        Number.isFinite(overrideParams.fovDeg) ||
        Number.isFinite(overrideParams.fov))
        ? resolveFovRad(overrideParams)
        : this.fovRad;
    const aspect =
      overrideParams && Number.isFinite(overrideParams.aspect) ? overrideParams.aspect : this.aspect;
    const margin =
      overrideParams && Number.isFinite(overrideParams.nearPlaneMargin)
        ? overrideParams.nearPlaneMargin
        : this.nearPlaneMargin;
    return computeCameraSphereRadius(near, fovRad, aspect, margin);
  }

  getCurrentArmDistance() {
    return this._currentArmDistance;
  }

  getLastReport() {
    return this._lastReport;
  }

  reset() {
    this._currentArmDistance = null;
    this._lastDialogueShot = null;
    this._lastReport = null;
  }

  /**
   * Resolves a collision-safe camera position from eye anchor `target` to `desired`.
   * Physical clearance ALWAYS overrides any composition min-distance preference.
   */
  resolve(targetInput, desiredInput, options = {}) {
    const target = toVec3Obj(targetInput);
    const desired = toVec3Obj(desiredInput);
    const dt = Number.isFinite(options.dt) ? Math.max(0, Math.min(0.25, options.dt)) : 1 / 60;
    const immediate = Boolean(options.immediate);

    const cameraParams = {
      near: Number.isFinite(options.near) ? options.near : this.near,
      fovRad:
        Number.isFinite(options.fovRad) ||
        Number.isFinite(options.fovDeg) ||
        Number.isFinite(options.fov)
          ? resolveFovRad(options)
          : this.fovRad,
      aspect: Number.isFinite(options.aspect) ? options.aspect : this.aspect,
    };
    const cameraRadius = computeCameraSphereRadius(
      cameraParams.near,
      cameraParams.fovRad,
      cameraParams.aspect,
      Number.isFinite(options.nearPlaneMargin) ? options.nearPlaneMargin : this.nearPlaneMargin
    );
    const backoff = Number.isFinite(options.backoffMargin) ? options.backoffMargin : this.backoffMargin;

    const spatialWorld = options.spatialWorld !== undefined ? options.spatialWorld : this.spatialWorld;
    const extraColliders = options.colliders !== undefined ? options.colliders : this.colliders;
    const rawTerrainSampler = resolveTerrainSampler(
      spatialWorld,
      options.terrainHeightSampler !== undefined
        ? options.terrainHeightSampler
        : this.terrainHeightSampler
    );
    const terrainSampler = this._beginTerrainCache(rawTerrainSampler);
    const blockerMask = options.blockerMask ?? this.blockerMask;

    const offset = vecSub(desired, target);
    const desiredDistance = vecLen(offset);
    const armDir = desiredDistance > EPS ? vecNormalize(offset) : { x: 0, y: 0, z: 1 };
    const lookForward = { x: -armDir.x, y: -armDir.y, z: -armDir.z };
    cameraParams.fallbackForward = lookForward;

    const queryAabb = buildSweptAabb(target, desired, cameraRadius + cameraParams.near + 0.5);
    const solidColliders = gatherSolidColliders(spatialWorld, extraColliders, queryAabb, blockerMask);

    // Handle starting point already inside an obstacle -> depenetrate origin cleanly
    let sweepOrigin = target;
    let startedPenetrating = false;
    if (solidColliders.length > 0) {
      const originDist = minSignedDistanceToColliders(target, solidColliders);
      if (originDist.signedDistance < cameraRadius * 0.5) {
        const depen = depenetratePointFromColliders(target, cameraRadius * 0.65, solidColliders);
        if (depen.moved) {
          sweepOrigin = depen.point;
          startedPenetrating = true;
        }
      }
    }

    // 1. Sphere sweep against injectable spatialWorld, analytic colliders, and terrain heightfield
    let earliestHit = null;
    const considerHit = (h) => {
      if (!h || !Number.isFinite(h.distance)) return;
      if (!earliestHit || h.distance < earliestHit.distance) {
        earliestHit = h;
      }
    };

    const sweepDelta = vecSub(desired, sweepOrigin);
    const sweepTotalDist = vecLen(sweepDelta);

    if (spatialWorld && typeof spatialWorld.sweepSphere === 'function') {
      const extHit = normalizeExternalSweepHit(
        spatialWorld.sweepSphere(sweepOrigin, desired, cameraRadius, blockerMask),
        sweepTotalDist
      );
      considerHit(extHit);
    }

    if (solidColliders.length > 0) {
      const analyticHit = sweepSphereAgainstColliders(
        sweepOrigin,
        desired,
        cameraRadius,
        solidColliders
      );
      considerHit(analyticHit);
    } else if (!spatialWorld?.sweepSphere && spatialWorld && typeof spatialWorld.raycast === 'function') {
      const rayHit = fallbackRaycastSweep(
        spatialWorld,
        sweepOrigin,
        desired,
        cameraRadius,
        cameraParams,
        blockerMask
      );
      considerHit(rayHit);
    }

    if (terrainSampler) {
      const terrainHit = sweepArmAgainstTerrain(
        sweepOrigin,
        desired,
        cameraRadius,
        terrainSampler,
        this.terrainClearance
      );
      considerHit(terrainHit);
    }

    let safeDistance = earliestHit
      ? Math.max(0, earliestHit.distance - backoff)
      : sweepTotalDist;
    safeDistance = Math.min(safeDistance, sweepTotalDist);

    const sweepDir = sweepTotalDist > EPS ? vecNormalize(sweepDelta) : armDir;

    // 2. Near-Plane 4-Corner + Center Guard (checks ALL 5 near-plane points + camPos against walls & terrain)
    let nearPlaneAdjusted = false;
    const posAtDist = (d) => vecAddScaled(sweepOrigin, sweepDir, d);
    const checkDist = (d) =>
      evaluateCameraPoseClearance(
        posAtDist(d),
        target,
        cameraParams,
        solidColliders,
        terrainSampler,
        {
          wallMargin: 0.02,
          nearCornerWallMargin: 0.02,
          terrainMargin: this.terrainClearance,
          nearCornerTerrainMargin: this.nearCornerTerrainMargin,
          spatialWorld,
          blockerMask,
        }
      );

    let safeCheck = checkDist(safeDistance);
    if (!safeCheck.clear) {
      nearPlaneAdjusted = true;
      const zeroCheck = checkDist(0);
      if (zeroCheck.clear) {
        let lo = 0;
        let hi = safeDistance;
        for (let i = 0; i < 14 && hi - lo > 0.0005; i += 1) {
          const mid = 0.5 * (lo + hi);
          if (checkDist(mid).clear) {
            lo = mid;
          } else {
            hi = mid;
          }
        }
        safeDistance = Math.max(0, lo - 0.005);
        safeCheck = checkDist(safeDistance);
      } else {
        safeDistance = 0;
        safeCheck = zeroCheck;
      }
    }

    // 3. Immediate inward snap vs smooth outward exponential recovery (0.15s..0.25s)
    let appliedDistance;
    let snappedInward = false;
    let recoveringOutward = false;
    let finalCheck = safeCheck;

    if (immediate || this._currentArmDistance === null || dt <= 0) {
      appliedDistance = safeDistance;
    } else if (safeDistance <= this._currentArmDistance) {
      appliedDistance = safeDistance;
      if (safeDistance < this._currentArmDistance - 1e-6) {
        snappedInward = true;
      }
    } else {
      const alpha = 1 - Math.exp(-dt / this.recoveryTau);
      const nextDist = this._currentArmDistance + (safeDistance - this._currentArmDistance) * alpha;
      appliedDistance = Math.abs(safeDistance - nextDist) <= 1e-4 ? safeDistance : nextDist;
      recoveringOutward = true;

      if (appliedDistance !== safeDistance) {
        // Re-verify intermediate outward recovery distance against near-plane 4-corner guard
        const midCheck = checkDist(appliedDistance);
        if (midCheck.clear) {
          finalCheck = midCheck;
        } else {
          const clampedDist = Math.min(appliedDistance, safeDistance);
          const changed = clampedDist !== appliedDistance;
          appliedDistance = clampedDist;
          nearPlaneAdjusted = true;
          finalCheck = changed
            ? (clampedDist === safeDistance ? safeCheck : checkDist(appliedDistance))
            : midCheck;
          // Binary refine if still blocked at intermediate point
          if (!finalCheck.clear) {
            let lo = 0;
            let hi = appliedDistance;
            for (let i = 0; i < 12 && hi - lo > 0.001; i += 1) {
              const mid = 0.5 * (lo + hi);
              if (checkDist(mid).clear) lo = mid;
              else hi = mid;
            }
            appliedDistance = Math.max(0, lo - 0.005);
            finalCheck = checkDist(appliedDistance);
          }
        }
      }
    }

    this._currentArmDistance = appliedDistance;
    let finalPos = posAtDist(appliedDistance);

    // Last-resort vertical terrain escape ONLY when retracted to origin and still clipping slope
    // (never lifts into an overhead bridge or ceiling collider!)
    if (!finalCheck.clear && (finalCheck.terrainPenetrated || finalCheck.nearPlaneTerrainPenetrated)) {
      let maxDeficit = 0;
      if (terrainSampler) {
        const gCam = readFiniteHeight(terrainSampler(finalPos.x, finalPos.z));
        if (Number.isFinite(gCam)) {
          maxDeficit = Math.max(maxDeficit, gCam + this.terrainClearance - finalPos.y);
        }
        for (let i = 0; i < finalCheck.nearPlane.allPoints.length; i += 1) {
          const pt = finalCheck.nearPlane.allPoints[i];
          const gPt = readFiniteHeight(terrainSampler(pt.x, pt.z));
          if (Number.isFinite(gPt)) {
            maxDeficit = Math.max(maxDeficit, gPt + this.nearCornerTerrainMargin - pt.y);
          }
        }
      }
      if (maxDeficit > 0) {
        const lifted = { x: finalPos.x, y: finalPos.y + maxDeficit + 0.01, z: finalPos.z };
        const liftCheck = evaluateCameraPoseClearance(
          lifted,
          target,
          cameraParams,
          solidColliders,
          terrainSampler,
          {
            wallMargin: 0.02,
            nearCornerWallMargin: 0.02,
            terrainMargin: this.terrainClearance,
            nearCornerTerrainMargin: this.nearCornerTerrainMargin,
            spatialWorld,
            blockerMask,
          }
        );
        if (!liftCheck.wallPenetrated && !liftCheck.nearPlaneWallPenetrated) {
          finalPos = lifted;
          finalCheck = liftCheck;
          nearPlaneAdjusted = true;
        }
      }
    }

    // Final safety depenetration pass if origin was wedged inside a solid collider
    if (!finalCheck.clear && (finalCheck.wallPenetrated || finalCheck.nearPlaneWallPenetrated) && solidColliders.length > 0) {
      const depen = depenetratePointFromColliders(finalPos, cameraRadius, solidColliders);
      if (depen.moved) {
        finalPos = depen.point;
        finalCheck = evaluateCameraPoseClearance(
          finalPos,
          target,
          cameraParams,
          solidColliders,
          terrainSampler,
          {
            wallMargin: 0.02,
            nearCornerWallMargin: 0.02,
            terrainMargin: this.terrainClearance,
            nearCornerTerrainMargin: this.nearCornerTerrainMargin,
            spatialWorld,
            blockerMask,
          }
        );
        nearPlaneAdjusted = true;
      }
    }

    if (options.out && typeof options.out === 'object') {
      options.out.x = finalPos.x;
      options.out.y = finalPos.y;
      options.out.z = finalPos.z;
    }

    const report = {
      position: finalPos,
      desiredDistance,
      safeDistance,
      appliedDistance,
      cameraRadius,
      collided: Boolean(earliestHit || nearPlaneAdjusted || startedPenetrating),
      snappedInward,
      recoveringOutward,
      nearPlaneAdjusted,
      startedPenetrating,
      hit: earliestHit,
      clearance: finalCheck,
      nearPlane: finalCheck.nearPlane,
    };
    this._terrainCacheRawSampler = null;
    this._lastReport = report;
    return report;
  }

  /**
   * Selects the best dialogue camera shot among the 4 canonical candidates,
   * automatically preserving continuity with the instance's previous dialogue shot.
   */
  selectDialogueShot(params = {}) {
    const res = selectDialogueCameraShot({
      ...params,
      spatialWorld: params.spatialWorld !== undefined ? params.spatialWorld : this.spatialWorld,
      colliders: params.colliders !== undefined ? params.colliders : this.colliders,
      terrainHeightSampler:
        params.terrainHeightSampler !== undefined
          ? params.terrainHeightSampler
          : this.terrainHeightSampler,
      blockerMask: params.blockerMask ?? this.blockerMask,
      camera: {
        near: this.near,
        fovRad: this.fovRad,
        aspect: this.aspect,
        ...(params.camera || {}),
      },
      previousShot:
        params.previousShot !== undefined ? params.previousShot : this._lastDialogueShot,
    });
    if (res.selected && params.commitContinuity !== false) {
      this._lastDialogueShot = {
        id: res.selected.id,
        position: { ...res.selected.position },
        lookAt: { ...res.selected.lookAt },
      };
    }
    return res;
  }

  resetDialogueContinuity() {
    this._lastDialogueShot = null;
  }

  /**
   * Returns a WP-02-02 `setCameraCollisionResolver`-compatible function:
   * `(targetPos, desiredCamPos, outResolvedPos, extraOpts?) => outResolvedPos`
   */
  createResolver(defaultOptions = {}) {
    return (targetPos, desiredCamPos, outResolvedPos = null, extraOpts = null) => {
      const report = this.resolve(targetPos, desiredCamPos, {
        ...defaultOptions,
        ...(extraOpts || {}),
        out: outResolvedPos || undefined,
      });
      if (outResolvedPos && typeof outResolvedPos === 'object') {
        return outResolvedPos;
      }
      return report.position;
    };
  }

  dispose() {
    this.reset();
    this.spatialWorld = null;
    this.colliders = [];
    this.terrainHeightSampler = null;
    this._terrainCacheRawSampler = null;
  }
}
