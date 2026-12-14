/**
 * @file src/physics/BuildingPhysics.js
 * Unified rotated-OBB building physics compiler, 4-piece doorway frame decomposer,
 * multi-story floor/stair support surface solver, RoomVolume cutaway index, and
 * 8m 2D spatial-hash broadphase collision registry for Chronicles of the Cinder Crown.
 *
 * Strictly aligned with src/contracts/Spatial.d.ts (contractVersion = 1):
 * - Length unit: meter.
 * - Angle unit: radian.
 * - Coordinate frame: right-handed, +Y up, +Z local front entrance forward,
 *   actor and building ground origin at feet / bottom-center y = 0.
 * - Doorways MUST decompose into 4 OBB segments:
 *   left wall OBB + right wall OBB + overhead lintel OBB (y >= clearHeight) + dynamic door leaf OBB.
 * - Rotated buildings MUST NEVER seal doorways with a coarse outer world-space AABB.
 * - Visual RoomVolume cutaway state MUST NEVER disable or weaken physical wall colliders.
 */

export const CONTRACT_VERSION = 1;

export const SpatialDomainId = Object.freeze({
  OVERWORLD: 0,
  SUBTERRANEAN: 1,
  FLOATING_ISLAND: 2,
  VESSEL_DECK: 3,
  INTERIOR_INSTANCE: 4,
});

export const SurfaceFlags = Object.freeze({
  NONE: 0,
  WALKABLE: 1,
  WATER: 2,
  BRIDGE: 4,
  STAIRS: 8,
  INDOOR: 16,
  MOVING: 32,
  LAVA: 64,
  DIFFICULT_TERRAIN: 128,
});

export const BuildingCollisionLayer = Object.freeze({
  STATIC_WALL: 1 << 0,
  DYNAMIC_DOOR: 1 << 1,
  FURNITURE: 1 << 2,
  STAIR_RAILING: 1 << 3,
  TRIGGER_VOLUME: 1 << 4,
  DEFAULT_SOLID: (1 << 0) | (1 << 1) | (1 << 2) | (1 << 3),
  ALL: 0x7fffffff,
});

export const STANDARD_CHARACTER_CAPSULE = Object.freeze({
  radius: 0.30,
  height: 1.75,
  skin: 0.015,
});

export const MIN_SINGLE_PORTAL_CLEAR_WIDTH_M = 0.95;
export const MIN_PUBLIC_PORTAL_CLEAR_WIDTH_M = 1.40;
export const MIN_PORTAL_CLEAR_HEIGHT_M = 2.15;
export const DEFAULT_SPATIAL_HASH_CELL_SIZE_M = 8.0;

const EPSILON = 1e-7;
const VALID_DOOR_STATES = new Set(['open', 'closed', 'locked']);

function round6(v) {
  return Math.round(v * 1e6) / 1e6;
}

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

/**
 * Deterministic positive 31-bit integer hash from any string or number ID.
 * Required by Spatial.d.ts SurfaceSpan.ownerId / RoomVolume.roomId / roofIds / wallIds.
 */
export function hashStringToPositiveInt(input) {
  if (typeof input === 'number' && Number.isInteger(input) && input > 0) {
    return input & 0x7fffffff;
  }
  const str = String(input ?? 'building');
  let h = 2166136261 >>> 0;
  for (let i = 0; i < str.length; i += 1) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  const positive = h & 0x3fffffff;
  return positive === 0 ? 1 : positive;
}

/**
 * Unit quaternion for right-handed rotation around +Y by yawRad.
 * Matches Three.js Object3D.rotation.y = yawRad:
 *   wx = ox + lx * cos(yaw) + lz * sin(yaw)
 *   wy = oy + ly
 *   wz = oz - lx * sin(yaw) + lz * cos(yaw)
 */
export function quatFromYaw(yawRad = 0) {
  const half = (Number(yawRad) || 0) * 0.5;
  return {
    x: 0,
    y: round6(Math.sin(half)),
    z: 0,
    w: round6(Math.cos(half)),
  };
}

/**
 * Column-major 4x4 affine transform matrix matching Three.js Matrix4.elements.
 */
export function composeMat4FromYawAndPosition(position, yawRad = 0) {
  const px = Number(position?.x) || 0;
  const py = Number(position?.y) || 0;
  const pz = Number(position?.z) || 0;
  const c = round6(Math.cos(yawRad || 0));
  const s = round6(Math.sin(yawRad || 0));
  return [
    c, 0, -s, 0,
    0, 1, 0, 0,
    s, 0, c, 0,
    round6(px), round6(py), round6(pz), 1,
  ];
}

export function rotateVec3ByQuat(v, q) {
  const qx = q.x;
  const qy = q.y;
  const qz = q.z;
  const qw = q.w;
  const vx = v.x;
  const vy = v.y;
  const vz = v.z;

  const tx = 2 * (qy * vz - qz * vy);
  const ty = 2 * (qz * vx - qx * vz);
  const tz = 2 * (qx * vy - qy * vx);

  return {
    x: vx + qw * tx + (qy * tz - qz * ty),
    y: vy + qw * ty + (qz * tx - qx * tz),
    z: vz + qw * tz + (qx * ty - qy * tx),
  };
}

export function inverseRotateVec3ByQuat(v, q) {
  const qx = -q.x;
  const qy = -q.y;
  const qz = -q.z;
  const qw = q.w;
  const vx = v.x;
  const vy = v.y;
  const vz = v.z;

  const tx = 2 * (qy * vz - qz * vy);
  const ty = 2 * (qz * vx - qx * vz);
  const tz = 2 * (qx * vy - qy * vx);

  return {
    x: vx + qw * tx + (qy * tz - qz * ty),
    y: vy + qw * ty + (qz * tx - qx * tz),
    z: vz + qw * tz + (qx * ty - qy * tx),
  };
}

export function localPointToWorld(localPt, origin, yawRad = 0) {
  const c = Math.cos(yawRad || 0);
  const s = Math.sin(yawRad || 0);
  const lx = localPt.x;
  const ly = localPt.y;
  const lz = localPt.z;
  return {
    x: origin.x + lx * c + lz * s,
    y: origin.y + ly,
    z: origin.z - lx * s + lz * c,
  };
}

export function worldPointToLocal(worldPt, origin, yawRad = 0) {
  const c = Math.cos(yawRad || 0);
  const s = Math.sin(yawRad || 0);
  const dx = worldPt.x - origin.x;
  const dy = worldPt.y - origin.y;
  const dz = worldPt.z - origin.z;
  return {
    x: dx * c - dz * s,
    y: dy,
    z: dx * s + dz * c,
  };
}

/**
 * Exact tight world-space AABB enclosing a 3D ObbBounds.
 * Used exclusively for broadphase 8m spatial-hash indexing, never as a solid wall replacement.
 */
export function computeObbWorldAabb(obb) {
  const q = obb.orientation;
  const hx = obb.halfExtents.x;
  const hy = obb.halfExtents.y;
  const hz = obb.halfExtents.z;

  const x2 = q.x + q.x;
  const y2 = q.y + q.y;
  const z2 = q.z + q.z;
  const xx = q.x * x2;
  const xy = q.x * y2;
  const xz = q.x * z2;
  const yy = q.y * y2;
  const yz = q.y * z2;
  const zz = q.z * z2;
  const wx = q.w * x2;
  const wy = q.w * y2;
  const wz = q.w * z2;

  const r00 = Math.abs(1 - (yy + zz));
  const r01 = Math.abs(xy - wz);
  const r02 = Math.abs(xz + wy);

  const r10 = Math.abs(xy + wz);
  const r11 = Math.abs(1 - (xx + zz));
  const r12 = Math.abs(yz - wx);

  const r20 = Math.abs(xz - wy);
  const r21 = Math.abs(yz + wx);
  const r22 = Math.abs(1 - (xx + yy));

  const ex = r00 * hx + r01 * hy + r02 * hz;
  const ey = r10 * hx + r11 * hy + r12 * hz;
  const ez = r20 * hx + r21 * hy + r22 * hz;

  return {
    min: {
      x: round6(obb.center.x - ex),
      y: round6(obb.center.y - ey),
      z: round6(obb.center.z - ez),
    },
    max: {
      x: round6(obb.center.x + ex),
      y: round6(obb.center.y + ey),
      z: round6(obb.center.z + ez),
    },
  };
}

export function aabbsOverlap(a, b) {
  return (
    a.min.x <= b.max.x &&
    a.max.x >= b.min.x &&
    a.min.y <= b.max.y &&
    a.max.y >= b.min.y &&
    a.min.z <= b.max.z &&
    a.max.z >= b.min.z
  );
}

/**
 * Audit Plan 2.2.3 canonical doorway passability rule for a character capsule.
 */
export function isPortalPassableForCapsule(portal, capsule = STANDARD_CHARACTER_CAPSULE) {
  if (!portal || portal.doorState !== 'open') return false;
  const radius = Number(capsule?.radius ?? 0.30);
  const height = Number(capsule?.height ?? 1.75);
  const skin = Number(capsule?.skin ?? 0.015);
  const requiredWidth = 2 * radius + 2 * skin + 0.08;
  const requiredHeight = height + 0.08;
  const w = Number(portal.clearWidth ?? portal.width ?? 0);
  const h = Number(portal.clearHeight ?? portal.height ?? 0);
  return w + 1e-6 >= requiredWidth && h + 1e-6 >= requiredHeight;
}

/* ============================================================================
 * Exact Closed-Form Local OBB Sphere / Capsule / Ray Solvers
 * ========================================================================== */

function computeInteriorPushoutLocal(pt, minB, maxB) {
  const dMinX = pt.x - minB.x;
  const dMaxX = maxB.x - pt.x;
  const dMinY = pt.y - minB.y;
  const dMaxY = maxB.y - pt.y;
  const dMinZ = pt.z - minB.z;
  const dMaxZ = maxB.z - pt.z;

  let bestDist = dMinX;
  let nx = -1;
  let ny = 0;
  let nz = 0;
  let cx = minB.x;
  let cy = pt.y;
  let cz = pt.z;

  if (dMaxX < bestDist) {
    bestDist = dMaxX;
    nx = 1; ny = 0; nz = 0;
    cx = maxB.x; cy = pt.y; cz = pt.z;
  }
  if (dMinY < bestDist) {
    bestDist = dMinY;
    nx = 0; ny = -1; nz = 0;
    cx = pt.x; cy = minB.y; cz = pt.z;
  }
  if (dMaxY < bestDist) {
    bestDist = dMaxY;
    nx = 0; ny = 1; nz = 0;
    cx = pt.x; cy = maxB.y; cz = pt.z;
  }
  if (dMinZ < bestDist) {
    bestDist = dMinZ;
    nx = 0; ny = 0; nz = -1;
    cx = pt.x; cy = pt.y; cz = minB.z;
  }
  if (dMaxZ < bestDist) {
    bestDist = dMaxZ;
    nx = 0; ny = 0; nz = 1;
    cx = pt.x; cy = pt.y; cz = maxB.z;
  }

  return {
    normal: { x: nx, y: ny, z: nz },
    point: { x: cx, y: cy, z: cz },
    insideDepth: bestDist,
  };
}

/**
 * Intersects ray S + t * D (t in [0, 1]) against a sphere centered at V with radius R.
 */
function rayVsSphereEntry(sx, sy, sz, dx, dy, dz, vx, vy, vz, radiusSq) {
  const ox = sx - vx;
  const oy = sy - vy;
  const oz = sz - vz;
  const a = dx * dx + dy * dy + dz * dz;
  if (a < 1e-14) return null;
  const halfB = ox * dx + oy * dy + oz * dz;
  const c = ox * ox + oy * oy + oz * oz - radiusSq;
  if (c <= 0) return 0;
  if (halfB > 0) return null;
  const disc = halfB * halfB - a * c;
  if (disc < 0) return null;
  const t = (-halfB - Math.sqrt(disc)) / a;
  return t >= 0 && t <= 1 ? t : null;
}

/**
 * Intersects ray S + t * D (t in [0, 1]) against an axis-aligned cylinder segment of radius R.
 * axis: 0 = X, 1 = Y, 2 = Z.
 */
function rayVsAxisCylinderSegmentEntry(s, d, axis, c1, c2, segMin, segMax, radiusSq) {
  let o1;
  let o2;
  let d1;
  let d2;
  let sAxis;
  let dAxis;
  if (axis === 0) {
    o1 = s.y - c1; o2 = s.z - c2;
    d1 = d.y; d2 = d.z;
    sAxis = s.x; dAxis = d.x;
  } else if (axis === 1) {
    o1 = s.x - c1; o2 = s.z - c2;
    d1 = d.x; d2 = d.z;
    sAxis = s.y; dAxis = d.y;
  } else {
    o1 = s.x - c1; o2 = s.y - c2;
    d1 = d.x; d2 = d.y;
    sAxis = s.z; dAxis = d.z;
  }

  const a = d1 * d1 + d2 * d2;
  if (a < 1e-14) return null;
  const halfB = o1 * d1 + o2 * d2;
  const c = o1 * o1 + o2 * o2 - radiusSq;
  if (c <= 0) {
    if (sAxis >= segMin && sAxis <= segMax) return 0;
    return null;
  }
  if (halfB > 0) return null;
  const disc = halfB * halfB - a * c;
  if (disc < 0) return null;
  const t = (-halfB - Math.sqrt(disc)) / a;
  if (t < 0 || t > 1) return null;
  const hitAxis = sAxis + t * dAxis;
  if (hitAxis < segMin - 1e-6 || hitAxis > segMax + 1e-6) return null;
  return t;
}

/**
 * Exact continuous sweep of a point with Minkowski radius R against a local AABB [minB, maxB].
 * Returns local { toi, centerAtHit, closestOnBox, localNormal, startedPenetrating } or null.
 */
function sweepPointRadiusAgainstLocalBox(start, delta, radius, minB, maxB) {
  const r = Math.max(0, radius);
  const rSq = r * r;

  const q0x = clamp(start.x, minB.x, maxB.x);
  const q0y = clamp(start.y, minB.y, maxB.y);
  const q0z = clamp(start.z, minB.z, maxB.z);
  const diff0x = start.x - q0x;
  const diff0y = start.y - q0y;
  const diff0z = start.z - q0z;
  const dist0Sq = diff0x * diff0x + diff0y * diff0y + diff0z * diff0z;

  if (dist0Sq < rSq - 1e-9) {
    let localNormal;
    let closestOnBox;
    if (dist0Sq > 1e-12) {
      const inv = 1 / Math.sqrt(dist0Sq);
      localNormal = { x: diff0x * inv, y: diff0y * inv, z: diff0z * inv };
      closestOnBox = { x: q0x, y: q0y, z: q0z };
    } else {
      const push = computeInteriorPushoutLocal(start, minB, maxB);
      localNormal = push.normal;
      closestOnBox = push.point;
    }
    return {
      toi: 0,
      centerAtHit: { x: start.x, y: start.y, z: start.z },
      closestOnBox,
      localNormal,
      startedPenetrating: true,
    };
  }

  const moveLenSq = delta.x * delta.x + delta.y * delta.y + delta.z * delta.z;
  if (moveLenSq < 1e-16) {
    return null;
  }

  // 1. Broadphase slab test against expanded box [minB - r, maxB + r]
  let tMin = 0;
  let tMax = 1;
  const axes = ['x', 'y', 'z'];
  for (let i = 0; i < 3; i += 1) {
    const ax = axes[i];
    const sVal = start[ax];
    const dVal = delta[ax];
    const lo = minB[ax] - r;
    const hi = maxB[ax] + r;
    if (Math.abs(dVal) < 1e-12) {
      if (sVal < lo || sVal > hi) return null;
    } else {
      let t1 = (lo - sVal) / dVal;
      let t2 = (hi - sVal) / dVal;
      if (t1 > t2) {
        const tmp = t1;
        t1 = t2;
        t2 = tmp;
      }
      if (t1 > tMin) tMin = t1;
      if (t2 < tMax) tMax = t2;
      if (tMin > tMax) return null;
    }
  }

  // 2. Exact Minkowski rounded-box boundary intersection (6 flat faces + 12 edge cylinders + 8 vertex spheres)
  let bestT = Infinity;
  let faceNormal = null;

  // 6 flat faces
  if (delta.x > 1e-12) {
    const t = (minB.x - r - start.x) / delta.x;
    if (t >= 0 && t <= 1) {
      const py = start.y + t * delta.y;
      const pz = start.z + t * delta.z;
      if (py >= minB.y - 1e-7 && py <= maxB.y + 1e-7 && pz >= minB.z - 1e-7 && pz <= maxB.z + 1e-7 && t < bestT) {
        bestT = t;
        faceNormal = { x: -1, y: 0, z: 0 };
      }
    }
  } else if (delta.x < -1e-12) {
    const t = (maxB.x + r - start.x) / delta.x;
    if (t >= 0 && t <= 1) {
      const py = start.y + t * delta.y;
      const pz = start.z + t * delta.z;
      if (py >= minB.y - 1e-7 && py <= maxB.y + 1e-7 && pz >= minB.z - 1e-7 && pz <= maxB.z + 1e-7 && t < bestT) {
        bestT = t;
        faceNormal = { x: 1, y: 0, z: 0 };
      }
    }
  }

  if (delta.y > 1e-12) {
    const t = (minB.y - r - start.y) / delta.y;
    if (t >= 0 && t <= 1) {
      const px = start.x + t * delta.x;
      const pz = start.z + t * delta.z;
      if (px >= minB.x - 1e-7 && px <= maxB.x + 1e-7 && pz >= minB.z - 1e-7 && pz <= maxB.z + 1e-7 && t < bestT) {
        bestT = t;
        faceNormal = { x: 0, y: -1, z: 0 };
      }
    }
  } else if (delta.y < -1e-12) {
    const t = (maxB.y + r - start.y) / delta.y;
    if (t >= 0 && t <= 1) {
      const px = start.x + t * delta.x;
      const pz = start.z + t * delta.z;
      if (px >= minB.x - 1e-7 && px <= maxB.x + 1e-7 && pz >= minB.z - 1e-7 && pz <= maxB.z + 1e-7 && t < bestT) {
        bestT = t;
        faceNormal = { x: 0, y: 1, z: 0 };
      }
    }
  }

  if (delta.z > 1e-12) {
    const t = (minB.z - r - start.z) / delta.z;
    if (t >= 0 && t <= 1) {
      const px = start.x + t * delta.x;
      const py = start.y + t * delta.y;
      if (px >= minB.x - 1e-7 && px <= maxB.x + 1e-7 && py >= minB.y - 1e-7 && py <= maxB.y + 1e-7 && t < bestT) {
        bestT = t;
        faceNormal = { x: 0, y: 0, z: -1 };
      }
    }
  } else if (delta.z < -1e-12) {
    const t = (maxB.z + r - start.z) / delta.z;
    if (t >= 0 && t <= 1) {
      const px = start.x + t * delta.x;
      const py = start.y + t * delta.y;
      if (px >= minB.x - 1e-7 && px <= maxB.x + 1e-7 && py >= minB.y - 1e-7 && py <= maxB.y + 1e-7 && t < bestT) {
        bestT = t;
        faceNormal = { x: 0, y: 0, z: 1 };
      }
    }
  }

  if (r > 0) {
    const xs = [minB.x, maxB.x];
    const ys = [minB.y, maxB.y];
    const zs = [minB.z, maxB.z];

    // 4 edges parallel to X (axis 0)
    for (let iy = 0; iy < 2; iy += 1) {
      for (let iz = 0; iz < 2; iz += 1) {
        const t = rayVsAxisCylinderSegmentEntry(start, delta, 0, ys[iy], zs[iz], minB.x, maxB.x, rSq);
        if (t !== null && t < bestT) {
          bestT = t;
          faceNormal = null;
        }
      }
    }
    // 4 edges parallel to Y (axis 1)
    for (let ix = 0; ix < 2; ix += 1) {
      for (let iz = 0; iz < 2; iz += 1) {
        const t = rayVsAxisCylinderSegmentEntry(start, delta, 1, xs[ix], zs[iz], minB.y, maxB.y, rSq);
        if (t !== null && t < bestT) {
          bestT = t;
          faceNormal = null;
        }
      }
    }
    // 4 edges parallel to Z (axis 2)
    for (let ix = 0; ix < 2; ix += 1) {
      for (let iy = 0; iy < 2; iy += 1) {
        const t = rayVsAxisCylinderSegmentEntry(start, delta, 2, xs[ix], ys[iy], minB.z, maxB.z, rSq);
        if (t !== null && t < bestT) {
          bestT = t;
          faceNormal = null;
        }
      }
    }
    // 8 corner vertices
    for (let ix = 0; ix < 2; ix += 1) {
      for (let iy = 0; iy < 2; iy += 1) {
        for (let iz = 0; iz < 2; iz += 1) {
          const t = rayVsSphereEntry(
            start.x, start.y, start.z,
            delta.x, delta.y, delta.z,
            xs[ix], ys[iy], zs[iz],
            rSq
          );
          if (t !== null && t < bestT) {
            bestT = t;
            faceNormal = null;
          }
        }
      }
    }
  }

  if (!Number.isFinite(bestT) || bestT < 0 || bestT > 1) {
    return null;
  }

  const centerAtHit = {
    x: start.x + bestT * delta.x,
    y: start.y + bestT * delta.y,
    z: start.z + bestT * delta.z,
  };
  const closestOnBox = {
    x: clamp(centerAtHit.x, minB.x, maxB.x),
    y: clamp(centerAtHit.y, minB.y, maxB.y),
    z: clamp(centerAtHit.z, minB.z, maxB.z),
  };

  let localNormal = faceNormal;
  if (!localNormal) {
    const nx = centerAtHit.x - closestOnBox.x;
    const ny = centerAtHit.y - closestOnBox.y;
    const nz = centerAtHit.z - closestOnBox.z;
    const nLen = Math.hypot(nx, ny, nz);
    if (nLen > 1e-9) {
      localNormal = { x: nx / nLen, y: ny / nLen, z: nz / nLen };
    } else {
      localNormal = computeInteriorPushoutLocal(centerAtHit, minB, maxB).normal;
    }
  }

  // Ignore grazing contact when moving strictly away from the surface
  if (
    bestT <= 1e-7 &&
    localNormal.x * delta.x + localNormal.y * delta.y + localNormal.z * delta.z >= -1e-9
  ) {
    return null;
  }

  return {
    toi: bestT,
    centerAtHit,
    closestOnBox,
    localNormal,
    startedPenetrating: false,
  };
}

/**
 * Exact 3D line-segment [p0, p1] to centered AABB [-h, +h] closest-point solver
 * using piecewise-quadratic convex interval minimization.
 */
function closestSegmentPointToLocalBox(p0, p1, h) {
  const dx = p1.x - p0.x;
  const dy = p1.y - p0.y;
  const dz = p1.z - p0.z;

  const breaks = [0, 1];
  const pushBreak = (pStart, dAxis, bound) => {
    if (Math.abs(dAxis) > 1e-12) {
      const u1 = (-bound - pStart) / dAxis;
      const u2 = (bound - pStart) / dAxis;
      if (u1 > 0 && u1 < 1) breaks.push(u1);
      if (u2 > 0 && u2 < 1) breaks.push(u2);
    }
  };
  pushBreak(p0.x, dx, h.x);
  pushBreak(p0.y, dy, h.y);
  pushBreak(p0.z, dz, h.z);
  breaks.sort((a, b) => a - b);

  const evalDistSq = (u) => {
    const px = p0.x + u * dx;
    const py = p0.y + u * dy;
    const pz = p0.z + u * dz;
    const cx = clamp(px, -h.x, h.x);
    const cy = clamp(py, -h.y, h.y);
    const cz = clamp(pz, -h.z, h.z);
    const ex = px - cx;
    const ey = py - cy;
    const ez = pz - cz;
    return ex * ex + ey * ey + ez * ez;
  };

  let bestU = 0;
  let bestDistSq = evalDistSq(0);

  for (let i = 0; i < breaks.length - 1; i += 1) {
    const ua = breaks[i];
    const ub = breaks[i + 1];
    if (ub - ua < 1e-12) continue;
    const um = 0.5 * (ua + ub);
    const mx = p0.x + um * dx;
    const my = p0.y + um * dy;
    const mz = p0.z + um * dz;

    let a = 0;
    let b = 0;
    if (mx > h.x) {
      a += dx * dx;
      b += 2 * (p0.x - h.x) * dx;
    } else if (mx < -h.x) {
      a += dx * dx;
      b += 2 * (p0.x + h.x) * dx;
    }
    if (my > h.y) {
      a += dy * dy;
      b += 2 * (p0.y - h.y) * dy;
    } else if (my < -h.y) {
      a += dy * dy;
      b += 2 * (p0.y + h.y) * dy;
    }
    if (mz > h.z) {
      a += dz * dz;
      b += 2 * (p0.z - h.z) * dz;
    } else if (mz < -h.z) {
      a += dz * dz;
      b += 2 * (p0.z + h.z) * dz;
    }

    const candU = a > 1e-14 ? clamp(-b / (2 * a), ua, ub) : ub;
    for (const uTest of [candU, ub]) {
      const dSq = evalDistSq(uTest);
      if (dSq < bestDistSq) {
        bestDistSq = dSq;
        bestU = uTest;
      }
    }
  }

  const segPt = {
    x: p0.x + bestU * dx,
    y: p0.y + bestU * dy,
    z: p0.z + bestU * dz,
  };
  const boxPt = {
    x: clamp(segPt.x, -h.x, h.x),
    y: clamp(segPt.y, -h.y, h.y),
    z: clamp(segPt.z, -h.z, h.z),
  };

  return { u: bestU, segPt, boxPt, distSq: bestDistSq };
}

/**
 * Overlap test between a world-space sphere and a 3D ObbBounds.
 */
export function testSphereAgainstObb(center, radius, obb) {
  const rel = {
    x: center.x - obb.center.x,
    y: center.y - obb.center.y,
    z: center.z - obb.center.z,
  };
  const local = inverseRotateVec3ByQuat(rel, obb.orientation);
  const h = obb.halfExtents;
  const cx = clamp(local.x, -h.x, h.x);
  const cy = clamp(local.y, -h.y, h.y);
  const cz = clamp(local.z, -h.z, h.z);
  const dx = local.x - cx;
  const dy = local.y - cy;
  const dz = local.z - cz;
  const distSq = dx * dx + dy * dy + dz * dz;
  const r = Math.max(0, radius);

  if (distSq >= r * r - 1e-9) {
    return null;
  }

  let localNormal;
  let localPoint;
  let penetrationDepth;
  if (distSq > 1e-12) {
    const dist = Math.sqrt(distSq);
    localNormal = { x: dx / dist, y: dy / dist, z: dz / dist };
    localPoint = { x: cx, y: cy, z: cz };
    penetrationDepth = r - dist;
  } else {
    const minB = { x: -h.x, y: -h.y, z: -h.z };
    const maxB = { x: h.x, y: h.y, z: h.z };
    const push = computeInteriorPushoutLocal(local, minB, maxB);
    localNormal = push.normal;
    localPoint = push.point;
    penetrationDepth = r + push.insideDepth;
  }

  const worldNormal = rotateVec3ByQuat(localNormal, obb.orientation);
  const worldLocalPt = rotateVec3ByQuat(localPoint, obb.orientation);
  return {
    overlapped: true,
    penetrationDepth,
    normal: worldNormal,
    point: {
      x: obb.center.x + worldLocalPt.x,
      y: obb.center.y + worldLocalPt.y,
      z: obb.center.z + worldLocalPt.z,
    },
  };
}

/**
 * Exact continuous sweep of a sphere against a 3D ObbBounds.
 */
export function sweepSphereAgainstObb(center, radius, delta, obb) {
  const relStart = {
    x: center.x - obb.center.x,
    y: center.y - obb.center.y,
    z: center.z - obb.center.z,
  };
  const localStart = inverseRotateVec3ByQuat(relStart, obb.orientation);
  const localDelta = inverseRotateVec3ByQuat(delta, obb.orientation);
  const h = obb.halfExtents;
  const minB = { x: -h.x, y: -h.y, z: -h.z };
  const maxB = { x: h.x, y: h.y, z: h.z };

  const res = sweepPointRadiusAgainstLocalBox(localStart, localDelta, radius, minB, maxB);
  if (!res) return null;

  const worldNormal = rotateVec3ByQuat(res.localNormal, obb.orientation);
  const worldBoxOffset = rotateVec3ByQuat(res.closestOnBox, obb.orientation);
  return {
    toi: res.toi,
    point: {
      x: obb.center.x + worldBoxOffset.x,
      y: obb.center.y + worldBoxOffset.y,
      z: obb.center.z + worldBoxOffset.z,
    },
    normal: worldNormal,
    startedPenetrating: res.startedPenetrating,
  };
}

/**
 * Exact overlap test between a vertical character capsule (feet at baseCenter) and a 3D ObbBounds.
 */
export function testCapsuleAgainstObb(baseCenter, capsule, obb) {
  const r = Math.max(0.001, Number(capsule?.radius ?? 0.30));
  const totalH = Math.max(2 * r, Number(capsule?.height ?? 1.75));
  const segLen = Math.max(0, totalH - 2 * r);

  const worldA = { x: baseCenter.x, y: baseCenter.y + r, z: baseCenter.z };
  const worldB = { x: baseCenter.x, y: baseCenter.y + r + segLen, z: baseCenter.z };

  const localA = inverseRotateVec3ByQuat(
    { x: worldA.x - obb.center.x, y: worldA.y - obb.center.y, z: worldA.z - obb.center.z },
    obb.orientation
  );
  const localB = inverseRotateVec3ByQuat(
    { x: worldB.x - obb.center.x, y: worldB.y - obb.center.y, z: worldB.z - obb.center.z },
    obb.orientation
  );

  const h = obb.halfExtents;
  const closest = closestSegmentPointToLocalBox(localA, localB, h);
  if (closest.distSq >= r * r - 1e-9) {
    return null;
  }

  let localNormal;
  let localPoint;
  let penetrationDepth;
  if (closest.distSq > 1e-12) {
    const dist = Math.sqrt(closest.distSq);
    localNormal = {
      x: (closest.segPt.x - closest.boxPt.x) / dist,
      y: (closest.segPt.y - closest.boxPt.y) / dist,
      z: (closest.segPt.z - closest.boxPt.z) / dist,
    };
    localPoint = closest.boxPt;
    penetrationDepth = r - dist;
  } else {
    const minB = { x: -h.x, y: -h.y, z: -h.z };
    const maxB = { x: h.x, y: h.y, z: h.z };
    const push = computeInteriorPushoutLocal(closest.segPt, minB, maxB);
    localNormal = push.normal;
    localPoint = push.point;
    penetrationDepth = r + push.insideDepth;
  }

  const worldNormal = rotateVec3ByQuat(localNormal, obb.orientation);
  const worldPtOffset = rotateVec3ByQuat(localPoint, obb.orientation);
  return {
    overlapped: true,
    penetrationDepth,
    normal: worldNormal,
    point: {
      x: obb.center.x + worldPtOffset.x,
      y: obb.center.y + worldPtOffset.y,
      z: obb.center.z + worldPtOffset.z,
    },
  };
}

/**
 * Exact continuous sweep of a vertical character capsule against a 3D ObbBounds.
 * - For yaw-rotated OBBs (q.x === 0 && q.z === 0): uses the exact analytical vertical Minkowski
 *   reduction (capsule [A, A + (0, L, 0)] vs [-hx, hx]x[-hy, hy]x[-hz, hz] <=> sphere A vs
 *   [-hx, hx]x[-hy - L, hy]x[-hz, hz]).
 * - For pitched/rolled 3D OBBs: uses exact piecewise-quadratic segment-OBB root-finding.
 */
export function sweepCapsuleAgainstObb(baseCenter, capsule, delta, obb) {
  const r = Math.max(0.001, Number(capsule?.radius ?? 0.30));
  const totalH = Math.max(2 * r, Number(capsule?.height ?? 1.75));
  const segLen = Math.max(0, totalH - 2 * r);
  const q = obb.orientation;
  const h = obb.halfExtents;

  const isPureYaw = Math.abs(q.x) <= 1e-6 && Math.abs(q.z) <= 1e-6;
  if (isPureYaw) {
    const worldA = { x: baseCenter.x, y: baseCenter.y + r, z: baseCenter.z };
    const localStart = inverseRotateVec3ByQuat(
      { x: worldA.x - obb.center.x, y: worldA.y - obb.center.y, z: worldA.z - obb.center.z },
      q
    );
    const localDelta = inverseRotateVec3ByQuat(delta, q);
    const minB = { x: -h.x, y: -h.y - segLen, z: -h.z };
    const maxB = { x: h.x, y: h.y, z: h.z };

    const res = sweepPointRadiusAgainstLocalBox(localStart, localDelta, r, minB, maxB);
    if (!res) return null;

    const hitAy = res.centerAtHit.y;
    const hitBy = hitAy + segLen;
    let actualBoxY;
    if (hitBy < -h.y) {
      actualBoxY = -h.y;
    } else if (hitAy > h.y) {
      actualBoxY = h.y;
    } else {
      actualBoxY = 0.5 * (Math.max(hitAy, -h.y) + Math.min(hitBy, h.y));
    }
    const localBoxContact = {
      x: clamp(res.closestOnBox.x, -h.x, h.x),
      y: clamp(actualBoxY, -h.y, h.y),
      z: clamp(res.closestOnBox.z, -h.z, h.z),
    };
    const worldNormal = rotateVec3ByQuat(res.localNormal, q);
    const worldContactOff = rotateVec3ByQuat(localBoxContact, q);
    return {
      toi: res.toi,
      point: {
        x: obb.center.x + worldContactOff.x,
        y: obb.center.y + worldContactOff.y,
        z: obb.center.z + worldContactOff.z,
      },
      normal: worldNormal,
      startedPenetrating: res.startedPenetrating,
    };
  }

  // General 3D tilted OBB fallback (e.g. sloped stair handrail)
  const startOverlap = testCapsuleAgainstObb(baseCenter, capsule, obb);
  if (startOverlap) {
    return {
      toi: 0,
      point: startOverlap.point,
      normal: startOverlap.normal,
      startedPenetrating: true,
    };
  }

  const moveLen = Math.hypot(delta.x, delta.y, delta.z);
  if (moveLen < 1e-8) return null;

  const steps = Math.max(16, Math.ceil(moveLen / Math.max(0.05, r * 0.35)));
  let prevT = 0;
  for (let i = 1; i <= steps; i += 1) {
    const curT = i / steps;
    const probe = {
      x: baseCenter.x + delta.x * curT,
      y: baseCenter.y + delta.y * curT,
      z: baseCenter.z + delta.z * curT,
    };
    if (testCapsuleAgainstObb(probe, capsule, obb)) {
      let lo = prevT;
      let hi = curT;
      let lastHit = null;
      for (let b = 0; b < 16; b += 1) {
        const mid = 0.5 * (lo + hi);
        const midPos = {
          x: baseCenter.x + delta.x * mid,
          y: baseCenter.y + delta.y * mid,
          z: baseCenter.z + delta.z * mid,
        };
        const ov = testCapsuleAgainstObb(midPos, capsule, obb);
        if (ov) {
          hi = mid;
          lastHit = ov;
        } else {
          lo = mid;
        }
      }
      const finalHit =
        lastHit ||
        testCapsuleAgainstObb(
          {
            x: baseCenter.x + delta.x * hi,
            y: baseCenter.y + delta.y * hi,
            z: baseCenter.z + delta.z * hi,
          },
          capsule,
          obb
        );
      if (!finalHit) return null;
      return {
        toi: lo,
        point: finalHit.point,
        normal: finalHit.normal,
        startedPenetrating: false,
      };
    }
    prevT = curT;
  }
  return null;
}

/**
 * Raycast against a 3D ObbBounds (origin + t * unitDir, t in [0, maxDistance]).
 */
export function raycastAgainstObb(origin, unitDir, maxDistance, obb) {
  const localOrigin = inverseRotateVec3ByQuat(
    {
      x: origin.x - obb.center.x,
      y: origin.y - obb.center.y,
      z: origin.z - obb.center.z,
    },
    obb.orientation
  );
  const localDir = inverseRotateVec3ByQuat(unitDir, obb.orientation);
  const h = obb.halfExtents;

  let tMin = 0;
  let tMax = maxDistance;
  let hitNormalLocal = { x: 0, y: 1, z: 0 };
  let inside = true;

  const checkAxis = (oVal, dVal, half, nx, ny, nz) => {
    if (oVal < -half || oVal > half) inside = false;
    if (Math.abs(dVal) < 1e-12) {
      return oVal >= -half && oVal <= half;
    }
    let t1 = (-half - oVal) / dVal;
    let t2 = (half - oVal) / dVal;
    let sign = -1;
    if (t1 > t2) {
      const tmp = t1;
      t1 = t2;
      t2 = tmp;
      sign = 1;
    }
    if (t1 > tMin) {
      tMin = t1;
      hitNormalLocal = { x: nx * sign, y: ny * sign, z: nz * sign };
    }
    if (t2 < tMax) {
      tMax = t2;
    }
    return tMin <= tMax;
  };

  if (!checkAxis(localOrigin.x, localDir.x, h.x, 1, 0, 0)) return null;
  if (!checkAxis(localOrigin.y, localDir.y, h.y, 0, 1, 0)) return null;
  if (!checkAxis(localOrigin.z, localDir.z, h.z, 0, 0, 1)) return null;

  if (inside) {
    const push = computeInteriorPushoutLocal(
      localOrigin,
      { x: -h.x, y: -h.y, z: -h.z },
      { x: h.x, y: h.y, z: h.z }
    );
    return {
      distance: 0,
      point: { x: origin.x, y: origin.y, z: origin.z },
      normal: rotateVec3ByQuat(push.normal, obb.orientation),
    };
  }

  if (tMin < 0 || tMin > maxDistance) return null;
  return {
    distance: tMin,
    point: {
      x: origin.x + unitDir.x * tMin,
      y: origin.y + unitDir.y * tMin,
      z: origin.z + unitDir.z * tMin,
    },
    normal: rotateVec3ByQuat(hitNormalLocal, obb.orientation),
  };
}

function colliderFromAnyBoundsToObb(collider) {
  if (collider.kind === 'obb') return collider.bounds;
  if (collider.kind === 'aabb') {
    const b = collider.bounds;
    return {
      center: {
        x: 0.5 * (b.min.x + b.max.x),
        y: 0.5 * (b.min.y + b.max.y),
        z: 0.5 * (b.min.z + b.max.z),
      },
      halfExtents: {
        x: Math.max(0.001, 0.5 * (b.max.x - b.min.x)),
        y: Math.max(0.001, 0.5 * (b.max.y - b.min.y)),
        z: Math.max(0.001, 0.5 * (b.max.z - b.min.z)),
      },
      orientation: { x: 0, y: 0, z: 0, w: 1 },
    };
  }
  return null;
}

/**
 * Standalone sphere sweep against a single compiled BuildingPhysics payload.
 */
export function sweepSphereAgainstBuilding(
  buildingPayload,
  center,
  radius,
  delta,
  layerMask = BuildingCollisionLayer.ALL
) {
  if (!buildingPayload || !Array.isArray(buildingPayload.colliders)) return null;
  const r = Math.max(0.001, Number(radius) || 0.30);
  const sweepAabb = {
    min: {
      x: Math.min(center.x, center.x + delta.x) - r - 0.02,
      y: Math.min(center.y, center.y + delta.y) - r - 0.02,
      z: Math.min(center.z, center.z + delta.z) - r - 0.02,
    },
    max: {
      x: Math.max(center.x, center.x + delta.x) + r + 0.02,
      y: Math.max(center.y, center.y + delta.y) + r + 0.02,
      z: Math.max(center.z, center.z + delta.z) + r + 0.02,
    },
  };

  let best = null;
  for (let i = 0; i < buildingPayload.colliders.length; i += 1) {
    const col = buildingPayload.colliders[i];
    if (!col || col.isTrigger || col.enabled === false) continue;
    if ((col.layerMask & layerMask) === 0) continue;
    const obb = colliderFromAnyBoundsToObb(col);
    if (!obb) continue;
    const cAabb = col.worldAabb || computeObbWorldAabb(obb);
    if (!aabbsOverlap(sweepAabb, cAabb)) continue;

    const hit = sweepSphereAgainstObb(center, r, delta, obb);
    if (!hit) continue;
    if (!best || hit.toi < best.toi || (hit.startedPenetrating && !best.startedPenetrating)) {
      best = {
        toi: hit.toi,
        point: hit.point,
        normal: hit.normal,
        colliderId: col.id,
        ownerId: col.ownerId,
        floorId: col.floorId,
        startedPenetrating: hit.startedPenetrating,
      };
    }
  }
  return best;
}

/**
 * Standalone capsule overlap check against either a BuildingPhysicsRegistry or a single BuildingPhysics payload.
 */
export function testCapsuleOverlap(
  target,
  baseCenter,
  capsule = STANDARD_CHARACTER_CAPSULE,
  layerMask = BuildingCollisionLayer.ALL
) {
  if (!target) return false;
  if (typeof target.testCapsuleOverlap === 'function') {
    return target.testCapsuleOverlap(baseCenter, capsule, layerMask);
  }
  if (!Array.isArray(target.colliders)) return false;

  const r = Math.max(0.001, Number(capsule?.radius ?? 0.30));
  const h = Math.max(2 * r, Number(capsule?.height ?? 1.75));
  const capAabb = {
    min: { x: baseCenter.x - r, y: baseCenter.y, z: baseCenter.z - r },
    max: { x: baseCenter.x + r, y: baseCenter.y + h, z: baseCenter.z + r },
  };

  for (let i = 0; i < target.colliders.length; i += 1) {
    const col = target.colliders[i];
    if (!col || col.isTrigger || col.enabled === false) continue;
    if ((col.layerMask & layerMask) === 0) continue;
    const obb = colliderFromAnyBoundsToObb(col);
    if (!obb) continue;
    const cAabb = col.worldAabb || computeObbWorldAabb(obb);
    if (!aabbsOverlap(capAabb, cAabb)) continue;
    if (testCapsuleAgainstObb(baseCenter, capsule, obb)) return true;
  }
  return false;
}

/* ============================================================================
 * Structured Building Physics Compiler (compileBuildingPhysics)
 * ========================================================================== */

function createLocalObbCollider({
  id,
  buildingId,
  origin,
  buildingYaw,
  localMinX,
  localMaxX,
  localMinY,
  localMaxY,
  localMinZ,
  localMaxZ,
  localYawOffset = 0,
  floorId = 0,
  roomId = 0,
  layerMask = BuildingCollisionLayer.STATIC_WALL,
  isTrigger = false,
  enabled = true,
  revision = 1,
  tag = 'wall',
  partKind = 'wall',
  portalId = null,
}) {
  const lx = 0.5 * (localMinX + localMaxX);
  const ly = 0.5 * (localMinY + localMaxY);
  const lz = 0.5 * (localMinZ + localMaxZ);
  const hx = Math.max(0.005, 0.5 * (localMaxX - localMinX));
  const hy = Math.max(0.005, 0.5 * (localMaxY - localMinY));
  const hz = Math.max(0.005, 0.5 * (localMaxZ - localMinZ));

  const worldCenter = localPointToWorld({ x: lx, y: ly, z: lz }, origin, buildingYaw);
  const totalYaw = (buildingYaw || 0) + (localYawOffset || 0);
  const orientation = quatFromYaw(totalYaw);
  const bounds = {
    center: {
      x: round6(worldCenter.x),
      y: round6(worldCenter.y),
      z: round6(worldCenter.z),
    },
    halfExtents: {
      x: round6(hx),
      y: round6(hy),
      z: round6(hz),
    },
    orientation,
  };
  const worldAabb = computeObbWorldAabb(bounds);
  const activeMask = enabled ? layerMask : 0;

  return {
    id,
    kind: 'obb',
    layerMask: activeMask,
    defaultLayerMask: layerMask,
    isTrigger: Boolean(isTrigger),
    ownerId: buildingId,
    floorId: Math.trunc(floorId),
    roomId: Math.trunc(roomId),
    revision,
    tag,
    partKind,
    portalId,
    enabled: Boolean(enabled),
    yawRad: round6(totalYaw),
    localCenter: { x: round6(lx), y: round6(ly), z: round6(lz) },
    bounds,
    worldAabb,
  };
}

function createLocalFloorSurfaceSpan({
  spanId,
  buildingId,
  ownerIntId,
  domainId,
  origin,
  buildingYaw,
  floorId,
  roomId,
  localMinX,
  localMaxX,
  localMinZ,
  localMaxZ,
  localBottomY,
  localTopY,
  flags,
  revision,
  kind = 'floor',
  rampSpec = null,
}) {
  const lx = 0.5 * (localMinX + localMaxX);
  const lz = 0.5 * (localMinZ + localMaxZ);
  const ly = 0.5 * (localBottomY + localTopY);
  const hx = Math.max(0.01, 0.5 * (localMaxX - localMinX));
  const hz = Math.max(0.01, 0.5 * (localMaxZ - localMinZ));
  const hy = Math.max(0.02, 0.5 * (localTopY - localBottomY));

  const worldCenter = localPointToWorld({ x: lx, y: ly, z: lz }, origin, buildingYaw);
  const bounds = {
    center: {
      x: round6(worldCenter.x),
      y: round6(worldCenter.y),
      z: round6(worldCenter.z),
    },
    halfExtents: {
      x: round6(hx),
      y: round6(hy),
      z: round6(hz),
    },
    orientation: quatFromYaw(buildingYaw),
  };
  const worldAabb = computeObbWorldAabb(bounds);

  let normalX = 0;
  let normalY = 1;
  let normalZ = 0;
  let worldRamp = null;

  if (rampSpec) {
    const rise = rampSpec.endLocalY - rampSpec.startLocalY;
    const run = Math.max(0.05, Math.abs(rampSpec.endCoord - rampSpec.startCoord));
    const dirSign = rampSpec.endCoord >= rampSpec.startCoord ? 1 : -1;
    const hyp = Math.hypot(rise, run);
    const sinTheta = rise / hyp;
    const cosTheta = run / hyp;
    let localNx = 0;
    let localNz = 0;
    if (rampSpec.axis === 'z') {
      localNz = -dirSign * sinTheta;
    } else {
      localNx = -dirSign * sinTheta;
    }
    const worldN = rotateVec3ByQuat({ x: localNx, y: cosTheta, z: localNz }, bounds.orientation);
    const nLen = Math.hypot(worldN.x, worldN.y, worldN.z) || 1;
    normalX = round6(worldN.x / nLen);
    normalY = round6(worldN.y / nLen);
    normalZ = round6(worldN.z / nLen);
    worldRamp = {
      axis: rampSpec.axis,
      startCoord: rampSpec.startCoord,
      endCoord: rampSpec.endCoord,
      startWorldY: round6(origin.y + rampSpec.startLocalY),
      endWorldY: round6(origin.y + rampSpec.endLocalY),
    };
  }

  return {
    id: spanId,
    domainId,
    floorId: Math.trunc(floorId),
    roomId: Math.trunc(roomId),
    ownerId: ownerIntId,
    buildingId,
    bottomY: round6(origin.y + localBottomY),
    topY: round6(origin.y + localTopY),
    normalX,
    normalY,
    normalZ,
    flags,
    revision,
    kind,
    origin: { x: origin.x, y: origin.y, z: origin.z },
    yawRad: round6(buildingYaw),
    localRect: {
      minX: round6(localMinX),
      maxX: round6(localMaxX),
      minZ: round6(localMinZ),
      maxZ: round6(localMaxZ),
    },
    ramp: worldRamp,
    bounds,
    worldAabb,
  };
}

/**
 * Evaluates exact vertical support Y on a BuildingPhysics SurfaceSpan at world (wx, wz).
 * Returns { surfaceY, normal } if (wx, wz) lies within the rotated SurfaceSpan footprint, else null.
 */
export function sampleBuildingFloorSpanAtWorldXZ(span, wx, wz, padM = 0.02) {
  if (!span || !span.localRect || !span.origin) return null;
  const local = worldPointToLocal({ x: wx, y: span.topY, z: wz }, span.origin, span.yawRad || 0);
  const r = span.localRect;
  if (
    local.x < r.minX - padM ||
    local.x > r.maxX + padM ||
    local.z < r.minZ - padM ||
    local.z > r.maxZ + padM
  ) {
    return null;
  }

  let surfaceY = span.topY;
  if (span.ramp) {
    const coord = span.ramp.axis === 'z' ? local.z : local.x;
    const denom = span.ramp.endCoord - span.ramp.startCoord;
    const t = Math.abs(denom) > 1e-6 ? clamp((coord - span.ramp.startCoord) / denom, 0, 1) : 0;
    surfaceY = span.ramp.startWorldY + (span.ramp.endWorldY - span.ramp.startWorldY) * t;
  }

  return {
    surfaceY,
    normal: {
      x: span.normalX,
      y: span.normalY,
      z: span.normalZ,
    },
  };
}

/**
 * Decomposes an exterior or interior wall into OBB segments.
 * When a doorway exists on the wall, enforces the mandatory 4-piece doorway decomposition:
 *   1. Left wall segment OBB
 *   2. Right wall segment OBB
 *   3. Overhead lintel OBB (minLocalY = thresholdLocalY + clearHeight >= thresholdLocalY + 2.15m)
 *   4. Dynamic door leaf OBB (enabled when closed/locked, disabled when open)
 */
function emitWallWithOptionalDoorway({
  buildingId,
  origin,
  buildingYaw,
  revision,
  floorId,
  roomId,
  side,
  spanAxis,
  spanMin,
  spanMax,
  fixedMin,
  fixedMax,
  wallBottomY,
  wallTopY,
  doorSpec = null,
  strictValidation = false,
  collidersOut,
  portalsOut,
  wallColliderIdsOut,
  wallTagsOut,
}) {
  const pushBox = (s0, s1, y0, y1, f0, f1, opts) => {
    if (s1 - s0 <= 0.015 || y1 - y0 <= 0.015 || f1 - f0 <= 0.008) return null;
    const boundsArgs =
      spanAxis === 'x'
        ? {
            localMinX: s0,
            localMaxX: s1,
            localMinY: y0,
            localMaxY: y1,
            localMinZ: f0,
            localMaxZ: f1,
          }
        : {
            localMinX: f0,
            localMaxX: f1,
            localMinY: y0,
            localMaxY: y1,
            localMinZ: s0,
            localMaxZ: s1,
          };
    const col = createLocalObbCollider({
      buildingId,
      origin,
      buildingYaw,
      floorId,
      roomId,
      revision,
      ...boundsArgs,
      ...opts,
    });
    collidersOut.push(col);
    return col;
  };

  if (!doorSpec) {
    const wallTag = `wall:${buildingId}:f${floorId}:${side}`;
    const col = pushBox(spanMin, spanMax, wallBottomY, wallTopY, fixedMin, fixedMax, {
      id: `${buildingId}:wall:f${floorId}:${side}`,
      tag: wallTag,
      partKind: 'wall',
      layerMask: BuildingCollisionLayer.STATIC_WALL,
    });
    if (col) {
      wallColliderIdsOut.push(hashStringToPositiveInt(col.id));
      wallTagsOut.push(wallTag);
    }
    return;
  }

  const isPublic = Boolean(
    doorSpec.isPublicEntrance ||
      doorSpec.entranceKind === 'double' ||
      doorSpec.entranceKind === 'archway'
  );
  const minRequiredWidth = isPublic ? MIN_PUBLIC_PORTAL_CLEAR_WIDTH_M : MIN_SINGLE_PORTAL_CLEAR_WIDTH_M;
  const rawWidth = Number(doorSpec.clearWidth ?? doorSpec.width ?? (isPublic ? 1.55 : 1.10));
  const rawHeight = Number(doorSpec.clearHeight ?? doorSpec.height ?? (isPublic ? 2.45 : 2.25));

  if (strictValidation) {
    if (!Number.isFinite(rawWidth) || rawWidth + 1e-6 < minRequiredWidth) {
      throw new RangeError(
        `Portal "${doorSpec.id || side}" clearWidth (${rawWidth}m) violates minimum ${minRequiredWidth}m`
      );
    }
    if (!Number.isFinite(rawHeight) || rawHeight + 1e-6 < MIN_PORTAL_CLEAR_HEIGHT_M) {
      throw new RangeError(
        `Portal "${doorSpec.id || side}" clearHeight (${rawHeight}m) violates minimum ${MIN_PORTAL_CLEAR_HEIGHT_M}m`
      );
    }
  }

  const wallTotalSpan = spanMax - spanMin;
  const minJambEachM = 0.20;
  const maxAllowedByWall = Math.max(minRequiredWidth, wallTotalSpan - 2 * minJambEachM);
  const clearWidth = clamp(Math.max(minRequiredWidth, rawWidth), minRequiredWidth, maxAllowedByWall);
  const clearHeight = Math.max(MIN_PORTAL_CLEAR_HEIGHT_M, rawHeight);

  const wallMid = 0.5 * (spanMin + spanMax);
  const requestedCenter = wallMid + Number(doorSpec.offsetAlongWall ?? 0);
  const halfClearW = clearWidth * 0.5;
  const doorCenterSpan = clamp(
    requestedCenter,
    spanMin + minJambEachM + halfClearW,
    spanMax - minJambEachM - halfClearW
  );
  const doorSpan0 = doorCenterSpan - halfClearW;
  const doorSpan1 = doorCenterSpan + halfClearW;

  const thresholdLocalY = Number(doorSpec.thresholdLocalY ?? Math.max(0, wallBottomY));
  const lintelBottomY = thresholdLocalY + clearHeight;
  const effectiveWallTopY = Math.max(wallTopY, lintelBottomY + 0.35);

  const doorState = VALID_DOOR_STATES.has(doorSpec.doorState) ? doorSpec.doorState : 'open';
  const portalId = String(doorSpec.id || `${buildingId}:portal:f${floorId}:${side}`);

  // 1. Left wall segment OBB
  const leftTag = `wall:${buildingId}:f${floorId}:${side}_door_left`;
  const leftCol = pushBox(spanMin, doorSpan0, wallBottomY, effectiveWallTopY, fixedMin, fixedMax, {
    id: `${buildingId}:wall:f${floorId}:${side}_left`,
    tag: leftTag,
    partKind: 'door_wall_left',
    portalId,
    layerMask: BuildingCollisionLayer.STATIC_WALL,
  });

  // 2. Right wall segment OBB
  const rightTag = `wall:${buildingId}:f${floorId}:${side}_door_right`;
  const rightCol = pushBox(doorSpan1, spanMax, wallBottomY, effectiveWallTopY, fixedMin, fixedMax, {
    id: `${buildingId}:wall:f${floorId}:${side}_right`,
    tag: rightTag,
    partKind: 'door_wall_right',
    portalId,
    layerMask: BuildingCollisionLayer.STATIC_WALL,
  });

  // 3. Overhead lintel OBB (strictly y >= thresholdLocalY + clearHeight)
  const lintelTag = `wall:${buildingId}:f${floorId}:${side}_lintel`;
  const lintelCol = pushBox(doorSpan0, doorSpan1, lintelBottomY, effectiveWallTopY, fixedMin, fixedMax, {
    id: `${buildingId}:lintel:f${floorId}:${side}`,
    tag: lintelTag,
    partKind: 'door_lintel',
    portalId,
    layerMask: BuildingCollisionLayer.STATIC_WALL,
  });

  // 4. Dynamic door leaf OBB (recessed within wall thickness, toggled by doorState)
  const wallThick = fixedMax - fixedMin;
  const leafHalfThick = Math.max(0.035, Math.min(0.065, wallThick * 0.25));
  const fixedMid = 0.5 * (fixedMin + fixedMax);
  const doorLeafTag = `door:${buildingId}:f${floorId}:${side}_leaf`;
  const doorLeafCol = pushBox(
    doorSpan0,
    doorSpan1,
    thresholdLocalY,
    lintelBottomY,
    fixedMid - leafHalfThick,
    fixedMid + leafHalfThick,
    {
      id: `${buildingId}:door:f${floorId}:${side}_leaf`,
      tag: doorLeafTag,
      partKind: 'door_leaf',
      portalId,
      layerMask: BuildingCollisionLayer.DYNAMIC_DOOR,
      enabled: doorState !== 'open',
    }
  );

  for (const [col, tg] of [
    [leftCol, leftTag],
    [rightCol, rightTag],
    [lintelCol, lintelTag],
  ]) {
    if (col) {
      wallColliderIdsOut.push(hashStringToPositiveInt(col.id));
      wallTagsOut.push(tg);
    }
  }

  let localNormal = { x: 0, y: 0, z: 1 };
  if (side === '-z') localNormal = { x: 0, y: 0, z: -1 };
  else if (side === '+x') localNormal = { x: 1, y: 0, z: 0 };
  else if (side === '-x') localNormal = { x: -1, y: 0, z: 0 };

  const localPortalCenter =
    spanAxis === 'x'
      ? { x: doorCenterSpan, y: thresholdLocalY + clearHeight * 0.5, z: fixedMid }
      : { x: fixedMid, y: thresholdLocalY + clearHeight * 0.5, z: doorCenterSpan };

  const worldPortalCenter = localPointToWorld(localPortalCenter, origin, buildingYaw);
  const worldNormalRaw = rotateVec3ByQuat(localNormal, quatFromYaw(buildingYaw));
  const nLen = Math.hypot(worldNormalRaw.x, worldNormalRaw.y, worldNormalRaw.z) || 1;

  const fromRoom = Number.isInteger(doorSpec.fromRoom) ? doorSpec.fromRoom : 0;
  const toRoom = Number.isInteger(doorSpec.toRoom) ? doorSpec.toRoom : roomId;
  const fromFloorId = Number.isInteger(doorSpec.fromFloorId) ? doorSpec.fromFloorId : floorId;
  const toFloorId = Number.isInteger(doorSpec.toFloorId) ? doorSpec.toFloorId : floorId;

  portalsOut.push({
    id: portalId,
    buildingId,
    fromRoom,
    toRoom,
    fromFloorId,
    toFloorId,
    floorId,
    center: {
      x: round6(worldPortalCenter.x),
      y: round6(worldPortalCenter.y),
      z: round6(worldPortalCenter.z),
    },
    normal: {
      x: round6(worldNormalRaw.x / nLen),
      y: round6(worldNormalRaw.y / nLen),
      z: round6(worldNormalRaw.z / nLen),
    },
    width: round6(clearWidth),
    height: round6(clearHeight),
    clearWidth: round6(clearWidth),
    clearHeight: round6(clearHeight),
    thresholdY: round6(origin.y + thresholdLocalY),
    doorState,
    entranceKind: doorSpec.entranceKind || (isPublic ? 'double' : 'single'),
    isPublicEntrance: isPublic,
    frameColliderIds: {
      leftWallId: leftCol ? leftCol.id : '',
      rightWallId: rightCol ? rightCol.id : '',
      lintelId: lintelCol ? lintelCol.id : '',
      doorLeafId: doorLeafCol ? doorLeafCol.id : '',
    },
  });
}

function buildDefaultFurnitureSpecsForRole(roleTag, innerBounds, groundFloorY, stories, storyHeight, stairZone) {
  const w = innerBounds.maxX - innerBounds.minX;
  const d = innerBounds.maxZ - innerBounds.minZ;
  if (w < 2.2 || d < 2.2) return [];

  const role = String(roleTag || 'cottage').toLowerCase();
  const items = [];

  // Keep central doorway corridor x in [-1.15, +1.15], z in [0, innerBounds.maxZ] completely unobstructed,
  // and keep stairZone unobstructed on multi-story buildings.
  const overlapsStair = (minX, maxX, minZ, maxZ) => {
    if (!stairZone) return false;
    return (
      maxX > stairZone.minX - 0.35 &&
      minX < stairZone.maxX + 0.35 &&
      maxZ > stairZone.minZ - 0.55 &&
      minZ < stairZone.maxZ + 0.55
    );
  };

  const tryPush = (spec) => {
    if (spec.floorId === 0 || spec.floorId === 1) {
      if (overlapsStair(spec.minX, spec.maxX, spec.minZ, spec.maxZ)) return;
    }
    if (spec.maxX - spec.minX < 0.25 || spec.maxZ - spec.minZ < 0.25) return;
    items.push(spec);
  };

  const backZ0 = innerBounds.minZ + 0.12;
  const rightSideX1 = innerBounds.maxX - 0.12;
  const leftSideX0 = innerBounds.minX + 0.12;

  if (
    role.includes('tavern') ||
    role.includes('inn') ||
    role.includes('hostelry') ||
    role.includes('banquet') ||
    role.includes('tea') ||
    role.includes('culinary')
  ) {
    tryPush({
      idSuffix: 'bar_counter',
      slotType: 'counter',
      floorId: 0,
      minX: Math.max(leftSideX0, -1.35),
      maxX: Math.min(rightSideX1, 1.35),
      minZ: backZ0,
      maxZ: Math.min(-0.35, backZ0 + 0.78),
      baseY: groundFloorY,
      heightM: 1.08,
    });
    tryPush({
      idSuffix: 'dining_table_east',
      slotType: 'dining_table',
      floorId: 0,
      minX: Math.max(0.85, rightSideX1 - 1.25),
      maxX: rightSideX1,
      minZ: -0.45,
      maxZ: Math.min(innerBounds.maxZ - 0.75, 0.75),
      baseY: groundFloorY,
      heightM: 0.82,
    });
  } else if (
    role.includes('smithy') ||
    role.includes('forge') ||
    role.includes('armory') ||
    role.includes('carpentry') ||
    role.includes('sawmill')
  ) {
    tryPush({
      idSuffix: 'forge_hearth',
      slotType: 'cooking_hearth',
      floorId: 0,
      minX: Math.max(leftSideX0, -0.95),
      maxX: Math.min(rightSideX1, 0.95),
      minZ: backZ0,
      maxZ: Math.min(-0.35, backZ0 + 0.92),
      baseY: groundFloorY,
      heightM: 1.45,
    });
    tryPush({
      idSuffix: 'heavy_anvil_bench',
      slotType: 'workbench_anvil',
      floorId: 0,
      minX: Math.max(0.80, rightSideX1 - 1.10),
      maxX: rightSideX1,
      minZ: -0.50,
      maxZ: Math.min(innerBounds.maxZ - 0.75, 0.45),
      baseY: groundFloorY,
      heightM: 0.92,
    });
  } else if (
    role.includes('guild') ||
    role.includes('auction') ||
    role.includes('boutique') ||
    role.includes('shop') ||
    role.includes('emporium') ||
    role.includes('library') ||
    role.includes('scriptorium') ||
    role.includes('cartography') ||
    role.includes('exchange') ||
    role.includes('apothecary')
  ) {
    tryPush({
      idSuffix: 'service_reception_counter',
      slotType: 'counter',
      floorId: 0,
      minX: Math.max(leftSideX0, -1.45),
      maxX: Math.min(rightSideX1, 1.45),
      minZ: backZ0,
      maxZ: Math.min(-0.35, backZ0 + 0.82),
      baseY: groundFloorY,
      heightM: 1.12,
    });
    tryPush({
      idSuffix: 'display_cabinet_east',
      slotType: 'display_shelf',
      floorId: 0,
      minX: Math.max(0.88, rightSideX1 - 0.72),
      maxX: rightSideX1,
      minZ: -0.65,
      maxZ: Math.min(innerBounds.maxZ - 0.70, 0.85),
      baseY: groundFloorY,
      heightM: 1.85,
    });
  } else if (role.includes('shrine') || role.includes('cathedral') || role.includes('sanctuary')) {
    tryPush({
      idSuffix: 'stone_altar_pedestal',
      slotType: 'counter',
      floorId: 0,
      minX: Math.max(leftSideX0, -0.85),
      maxX: Math.min(rightSideX1, 0.85),
      minZ: backZ0,
      maxZ: Math.min(-0.25, backZ0 + 0.80),
      baseY: groundFloorY,
      heightM: 1.18,
    });
  } else {
    // Dwelling / cabin / manor / watchtower / mill
    tryPush({
      idSuffix: 'hearth_table',
      slotType: 'dining_table',
      floorId: 0,
      minX: Math.max(leftSideX0, -0.85),
      maxX: Math.min(rightSideX1, 0.85),
      minZ: backZ0,
      maxZ: Math.min(-0.30, backZ0 + 0.76),
      baseY: groundFloorY,
      heightM: 0.82,
    });
    tryPush({
      idSuffix: 'storage_chest_east',
      slotType: 'storage_chest',
      floorId: 0,
      minX: Math.max(0.75, rightSideX1 - 0.95),
      maxX: rightSideX1,
      minZ: -0.35,
      maxZ: Math.min(innerBounds.maxZ - 0.70, 0.45),
      baseY: groundFloorY,
      heightM: 0.72,
    });
  }

  if (stories >= 2) {
    const upperFloorY = groundFloorY + storyHeight;
    tryPush({
      idSuffix: 'upper_bed_rest',
      slotType: 'bed_rest',
      floorId: 1,
      minX: Math.max(0.55, rightSideX1 - 1.35),
      maxX: rightSideX1,
      minZ: backZ0,
      maxZ: Math.min(0.45, backZ0 + 1.85),
      baseY: upperFloorY,
      heightM: 0.76,
    });
  }

  return items;
}

/**
 * Emits floor slab SurfaceSpans for an upper story while carving out a rectangular stairwell opening
 * so actors ascending/descending the staircase transition cleanly without overhanging floor snap.
 */
function subtractCutoutFromRects(rects, cutout) {
  const next = [];
  for (let i = 0; i < rects.length; i += 1) {
    const r = rects[i];
    const cx0 = Math.max(r.minX, cutout.minX);
    const cx1 = Math.min(r.maxX, cutout.maxX);
    const cz0 = Math.max(r.minZ, cutout.minZ);
    const cz1 = Math.min(r.maxZ, cutout.maxZ);
    if (cx1 <= cx0 + 1e-5 || cz1 <= cz0 + 1e-5) {
      next.push(r);
      continue;
    }
    if (cx0 - r.minX > 0.06) next.push({ minX: r.minX, maxX: cx0, minZ: r.minZ, maxZ: r.maxZ });
    if (r.maxX - cx1 > 0.06) next.push({ minX: cx1, maxX: r.maxX, minZ: r.minZ, maxZ: r.maxZ });
    if (cz0 - r.minZ > 0.06) next.push({ minX: cx0, maxX: cx1, minZ: r.minZ, maxZ: cz0 });
    if (r.maxZ - cz1 > 0.06) next.push({ minX: cx0, maxX: cx1, minZ: cz1, maxZ: r.maxZ });
  }
  return next;
}

function emitFloorSlabsAroundCutouts({
  nextSpanIdFn,
  buildingId,
  ownerIntId,
  domainId,
  origin,
  buildingYaw,
  floorId,
  roomId,
  bounds2D,
  slabThickness,
  floorTopY,
  cutouts,
  revision,
  floorsOut,
}) {
  let rects = [{ minX: bounds2D.minX, maxX: bounds2D.maxX, minZ: bounds2D.minZ, maxZ: bounds2D.maxZ }];
  if (Array.isArray(cutouts)) {
    for (let i = 0; i < cutouts.length; i += 1) {
      if (cutouts[i]) {
        rects = subtractCutoutFromRects(rects, cutouts[i]);
      }
    }
  }
  for (let i = 0; i < rects.length; i += 1) {
    const r = rects[i];
    if (r.maxX - r.minX <= 0.06 || r.maxZ - r.minZ <= 0.06) continue;
    floorsOut.push(
      createLocalFloorSurfaceSpan({
        spanId: nextSpanIdFn(),
        buildingId,
        ownerIntId,
        domainId,
        origin,
        buildingYaw,
        floorId,
        roomId,
        localMinX: r.minX,
        localMaxX: r.maxX,
        localMinZ: r.minZ,
        localMaxZ: r.maxZ,
        localBottomY: floorTopY - slabThickness,
        localTopY: floorTopY,
        flags: SurfaceFlags.WALKABLE | SurfaceFlags.INDOOR,
        revision,
        kind: 'floor',
      })
    );
  }
}

/**
 * Compiles any settlement, civic, roadside, or custom building descriptor into a canonical
 * Spatial.d.ts BuildingPhysics payload ({ buildingId, transform, colliders, floors, rooms, portals, revision }).
 */
export function compileBuildingPhysics(buildingDescriptor = {}, options = {}) {
  const buildingId = buildingDescriptor.buildingId ?? buildingDescriptor.id ?? 'building_unknown';
  const ownerIntId = hashStringToPositiveInt(buildingId);
  const pos = buildingDescriptor.position || {
    x: Number(buildingDescriptor.x ?? 0),
    y: Number(buildingDescriptor.y ?? 0),
    z: Number(buildingDescriptor.z ?? 0),
  };
  const origin = {
    x: Number(pos.x) || 0,
    y: Number(pos.y) || 0,
    z: Number(pos.z) || 0,
  };
  const buildingYaw = Number(
    buildingDescriptor.yawRad ?? buildingDescriptor.yaw ?? buildingDescriptor.rotationY ?? 0
  ) || 0;
  const domainId = Number.isInteger(buildingDescriptor.domainId)
    ? buildingDescriptor.domainId
    : SpatialDomainId.OVERWORLD;
  const revision =
    Number.isInteger(buildingDescriptor.revision) && buildingDescriptor.revision >= 0
      ? buildingDescriptor.revision
      : 1;
  const strictValidation = Boolean(options.strictValidation ?? buildingDescriptor.strictValidation);

  const transform = composeMat4FromYawAndPosition(origin, buildingYaw);
  const colliders = [];
  const floors = [];
  const rooms = [];
  const portals = [];

  let localSpanSeq = 1;
  const nextSpanId = () => {
    const base = (ownerIntId % 1000000) * 1000 + localSpanSeq;
    localSpanSeq += 1;
    return base;
  };

  const archetypeKind = String(buildingDescriptor.archetypeKind || 'enclosed_building');
  const minX = Number(buildingDescriptor.localMinX ?? -(Number(buildingDescriptor.halfWidth ?? 3.0)));
  const maxX = Number(buildingDescriptor.localMaxX ?? Number(buildingDescriptor.halfWidth ?? 3.0));
  const minZ = Number(buildingDescriptor.localMinZ ?? -(Number(buildingDescriptor.halfDepth ?? 3.0)));
  const maxZ = Number(buildingDescriptor.localMaxZ ?? Number(buildingDescriptor.halfDepth ?? 3.0));
  const totalHeight = Math.max(2.6, Number(buildingDescriptor.heightM ?? buildingDescriptor.maxY ?? 5.5));
  const plinthDepth = Math.max(0.4, Number(buildingDescriptor.plinthDepthM ?? 1.5));
  const groundFloorY = Number(buildingDescriptor.groundFloorLocalY ?? 0.25);

  if (archetypeKind === 'solid_obstacle') {
    const parts =
      Array.isArray(buildingDescriptor.solidParts) && buildingDescriptor.solidParts.length > 0
        ? buildingDescriptor.solidParts
        : [{ minX, maxX, minZ, maxZ, minY: -plinthDepth, maxY: totalHeight, tag: `obstacle:${buildingId}` }];

    for (let i = 0; i < parts.length; i += 1) {
      const p = parts[i];
      colliders.push(
        createLocalObbCollider({
          id: `${buildingId}:solid:${i + 1}`,
          buildingId,
          origin,
          buildingYaw,
          localMinX: Number(p.minX ?? minX),
          localMaxX: Number(p.maxX ?? maxX),
          localMinY: Number(p.minY ?? -plinthDepth),
          localMaxY: Number(p.maxY ?? totalHeight),
          localMinZ: Number(p.minZ ?? minZ),
          localMaxZ: Number(p.maxZ ?? maxZ),
          floorId: Number(p.floorId ?? 0),
          roomId: 0,
          layerMask: p.layerMask ?? BuildingCollisionLayer.STATIC_WALL,
          revision,
          tag: p.tag || `solid:${buildingId}:${i + 1}`,
          partKind: p.partKind || 'solid_obstacle',
        })
      );
    }

    if (Array.isArray(buildingDescriptor.extraFloors)) {
      for (let i = 0; i < buildingDescriptor.extraFloors.length; i += 1) {
        const ef = buildingDescriptor.extraFloors[i];
        floors.push(
          createLocalFloorSurfaceSpan({
            spanId: nextSpanId(),
            buildingId,
            ownerIntId,
            domainId,
            origin,
            buildingYaw,
            floorId: Number(ef.floorId ?? 0),
            roomId: Number(ef.roomId ?? 0),
            localMinX: ef.minX,
            localMaxX: ef.maxX,
            localMinZ: ef.minZ,
            localMaxZ: ef.maxZ,
            localBottomY: Number(ef.topY) - Number(ef.thickness ?? 0.25),
            localTopY: Number(ef.topY),
            flags: ef.flags ?? SurfaceFlags.WALKABLE,
            revision,
            kind: ef.kind || 'floor',
            rampSpec: ef.rampSpec || null,
          })
        );
      }
    }

    return {
      buildingId,
      transform,
      colliders,
      floors,
      rooms,
      portals,
      revision,
    };
  }

  if (archetypeKind === 'bridge_deck') {
    const deckY = Number(buildingDescriptor.deckLocalY ?? groundFloorY);
    const parapetThick = Math.max(0.24, Math.min(0.45, (maxX - minX) * 0.12));
    const parapetHeight = Math.max(1.05, Number(buildingDescriptor.parapetHeightM ?? 1.15));
    const clearHalfX = Math.max(0.80, 0.5 * (maxX - minX) - parapetThick);

    // Left and right bridge parapets (leaving central roadway completely unobstructed along local Z)
    colliders.push(
      createLocalObbCollider({
        id: `${buildingId}:parapet:west`,
        buildingId,
        origin,
        buildingYaw,
        localMinX: -clearHalfX - parapetThick,
        localMaxX: -clearHalfX,
        localMinY: -plinthDepth,
        localMaxY: deckY + parapetHeight,
        localMinZ: minZ,
        localMaxZ: maxZ,
        floorId: 0,
        roomId: 0,
        layerMask: BuildingCollisionLayer.STAIR_RAILING,
        revision,
        tag: `bridge_parapet:${buildingId}:west`,
        partKind: 'bridge_parapet',
      }),
      createLocalObbCollider({
        id: `${buildingId}:parapet:east`,
        buildingId,
        origin,
        buildingYaw,
        localMinX: clearHalfX,
        localMaxX: clearHalfX + parapetThick,
        localMinY: -plinthDepth,
        localMaxY: deckY + parapetHeight,
        localMinZ: minZ,
        localMaxZ: maxZ,
        floorId: 0,
        roomId: 0,
        layerMask: BuildingCollisionLayer.STAIR_RAILING,
        revision,
        tag: `bridge_parapet:${buildingId}:east`,
        partKind: 'bridge_parapet',
      })
    );

    if (buildingDescriptor.hasOverheadCanopy) {
      const clearH = Math.max(2.60, Number(buildingDescriptor.canopyClearHeightM ?? 2.85));
      colliders.push(
        createLocalObbCollider({
          id: `${buildingId}:canopy:roof`,
          buildingId,
          origin,
          buildingYaw,
          localMinX: -clearHalfX - parapetThick,
          localMaxX: clearHalfX + parapetThick,
          localMinY: deckY + clearH,
          localMaxY: Math.max(totalHeight, deckY + clearH + 0.80),
          localMinZ: minZ * 0.85,
          localMaxZ: maxZ * 0.85,
          floorId: 0,
          roomId: 0,
          layerMask: BuildingCollisionLayer.STATIC_WALL,
          revision,
          tag: `roof:${buildingId}:canopy`,
          partKind: 'door_lintel',
        })
      );
    }

    floors.push(
      createLocalFloorSurfaceSpan({
        spanId: nextSpanId(),
        buildingId,
        ownerIntId,
        domainId,
        origin,
        buildingYaw,
        floorId: 0,
        roomId: 0,
        localMinX: -clearHalfX,
        localMaxX: clearHalfX,
        localMinZ: minZ,
        localMaxZ: maxZ,
        localBottomY: deckY - 0.35,
        localTopY: deckY,
        flags: SurfaceFlags.WALKABLE | SurfaceFlags.BRIDGE,
        revision,
        kind: 'bridge_deck',
      })
    );

    return {
      buildingId,
      transform,
      colliders,
      floors,
      rooms,
      portals,
      revision,
    };
  }

  if (archetypeKind === 'walkthrough_gatehouse') {
    const archClearW = Math.max(
      MIN_PUBLIC_PORTAL_CLEAR_WIDTH_M,
      Number(buildingDescriptor.archClearWidthM ?? Math.min((maxX - minX) * 0.45, 3.60))
    );
    const archClearH = Math.max(
      MIN_PORTAL_CLEAR_HEIGHT_M,
      Number(buildingDescriptor.archClearHeightM ?? 3.20)
    );
    const halfArch = archClearW * 0.5;
    const leftMinX = Math.min(minX, -halfArch - 0.85);
    const rightMaxX = Math.max(maxX, halfArch + 0.85);
    const lintelBottomY = groundFloorY + archClearH;
    const topY = Math.max(totalHeight, lintelBottomY + 1.20);
    const doorState = VALID_DOOR_STATES.has(buildingDescriptor.doorState)
      ? buildingDescriptor.doorState
      : 'open';
    const portalId = String(buildingDescriptor.portalId || `${buildingId}:portal:gate_arch`);
    const passageRoomId = (ownerIntId % 100000) * 10 + 1;

    const leftPier = createLocalObbCollider({
      id: `${buildingId}:gate:left_pier`,
      buildingId,
      origin,
      buildingYaw,
      localMinX: leftMinX,
      localMaxX: -halfArch,
      localMinY: -plinthDepth,
      localMaxY: topY,
      localMinZ: minZ,
      localMaxZ: maxZ,
      floorId: 0,
      roomId: passageRoomId,
      layerMask: BuildingCollisionLayer.STATIC_WALL,
      revision,
      tag: `wall:${buildingId}:f0:gate_left_pier`,
      partKind: 'door_wall_left',
      portalId,
    });
    const rightPier = createLocalObbCollider({
      id: `${buildingId}:gate:right_pier`,
      buildingId,
      origin,
      buildingYaw,
      localMinX: halfArch,
      localMaxX: rightMaxX,
      localMinY: -plinthDepth,
      localMaxY: topY,
      localMinZ: minZ,
      localMaxZ: maxZ,
      floorId: 0,
      roomId: passageRoomId,
      layerMask: BuildingCollisionLayer.STATIC_WALL,
      revision,
      tag: `wall:${buildingId}:f0:gate_right_pier`,
      partKind: 'door_wall_right',
      portalId,
    });
    const archLintel = createLocalObbCollider({
      id: `${buildingId}:gate:arch_lintel`,
      buildingId,
      origin,
      buildingYaw,
      localMinX: -halfArch,
      localMaxX: halfArch,
      localMinY: lintelBottomY,
      localMaxY: topY,
      localMinZ: minZ,
      localMaxZ: maxZ,
      floorId: 0,
      roomId: passageRoomId,
      layerMask: BuildingCollisionLayer.STATIC_WALL,
      revision,
      tag: `wall:${buildingId}:f0:gate_lintel`,
      partKind: 'door_lintel',
      portalId,
    });
    const gateLeaf = createLocalObbCollider({
      id: `${buildingId}:gate:portcullis_leaf`,
      buildingId,
      origin,
      buildingYaw,
      localMinX: -halfArch,
      localMaxX: halfArch,
      localMinY: groundFloorY,
      localMaxY: lintelBottomY,
      localMinZ: -0.10,
      localMaxZ: 0.10,
      floorId: 0,
      roomId: passageRoomId,
      layerMask: BuildingCollisionLayer.DYNAMIC_DOOR,
      enabled: doorState !== 'open',
      revision,
      tag: `door:${buildingId}:f0:gate_leaf`,
      partKind: 'door_leaf',
      portalId,
    });

    colliders.push(leftPier, rightPier, archLintel, gateLeaf);

    floors.push(
      createLocalFloorSurfaceSpan({
        spanId: nextSpanId(),
        buildingId,
        ownerIntId,
        domainId,
        origin,
        buildingYaw,
        floorId: 0,
        roomId: passageRoomId,
        localMinX: -halfArch,
        localMaxX: halfArch,
        localMinZ: minZ - 0.65,
        localMaxZ: maxZ + 0.65,
        localBottomY: groundFloorY - 0.30,
        localTopY: groundFloorY,
        flags: SurfaceFlags.WALKABLE | SurfaceFlags.INDOOR,
        revision,
        kind: 'floor',
      })
    );

    const worldPortalCenter = localPointToWorld(
      { x: 0, y: groundFloorY + archClearH * 0.5, z: 0 },
      origin,
      buildingYaw
    );
    const worldNormal = rotateVec3ByQuat({ x: 0, y: 0, z: 1 }, quatFromYaw(buildingYaw));
    portals.push({
      id: portalId,
      buildingId,
      fromRoom: 0,
      toRoom: passageRoomId,
      fromFloorId: 0,
      toFloorId: 0,
      floorId: 0,
      center: {
        x: round6(worldPortalCenter.x),
        y: round6(worldPortalCenter.y),
        z: round6(worldPortalCenter.z),
      },
      normal: {
        x: round6(worldNormal.x),
        y: 0,
        z: round6(worldNormal.z),
      },
      width: round6(archClearW),
      height: round6(archClearH),
      clearWidth: round6(archClearW),
      clearHeight: round6(archClearH),
      thresholdY: round6(origin.y + groundFloorY),
      doorState,
      entranceKind: 'archway',
      isPublicEntrance: true,
      frameColliderIds: {
        leftWallId: leftPier.id,
        rightWallId: rightPier.id,
        lintelId: archLintel.id,
        doorLeafId: gateLeaf.id,
      },
    });

    const roomCenter = localPointToWorld(
      { x: 0, y: groundFloorY + archClearH * 0.5, z: 0 },
      origin,
      buildingYaw
    );
    rooms.push({
      roomId: passageRoomId,
      buildingId,
      floorId: 0,
      floorIndex: 0,
      bounds: {
        center: {
          x: round6(roomCenter.x),
          y: round6(roomCenter.y),
          z: round6(roomCenter.z),
        },
        halfExtents: {
          x: round6(halfArch),
          y: round6(archClearH * 0.5),
          z: round6(0.5 * (maxZ - minZ)),
        },
        orientation: quatFromYaw(buildingYaw),
      },
      roofIds: [hashStringToPositiveInt(`roof:${buildingId}:gate_arch`)],
      wallIds: [
        hashStringToPositiveInt(leftPier.id),
        hashStringToPositiveInt(rightPier.id),
        hashStringToPositiveInt(archLintel.id),
      ],
      roofTags: [`roof:${buildingId}:gate_arch`],
      wallTags: [leftPier.tag, rightPier.tag, archLintel.tag],
      adjacentPortals: [portalId],
    });

    return {
      buildingId,
      transform,
      colliders,
      floors,
      rooms,
      portals,
      revision,
    };
  }

  // Standard & multi-story enclosed buildings (settlement dwellings, shops, guild halls, inns, shrines, towers, cabins)
  const wallThickness = clamp(Number(buildingDescriptor.wallThicknessM ?? 0.28), 0.16, 0.55);
  const requestedStories = Math.max(1, Math.min(4, Math.trunc(Number(buildingDescriptor.stories ?? 1))));
  const innerMinX = minX + wallThickness;
  const innerMaxX = maxX - wallThickness;
  const innerMinZ = minZ + wallThickness;
  const innerMaxZ = maxZ - wallThickness;
  const innerWidth = innerMaxX - innerMinX;
  const innerDepth = innerMaxZ - innerMinZ;

  // Only enable multi-story stairwell when interior footprint comfortably fits a >= 1.05m wide staircase + landings
  const canFitStairs = innerWidth >= 2.8 && innerDepth >= 3.2;
  const stories = canFitStairs ? requestedStories : 1;
  const storyHeight = clamp(
    Number(buildingDescriptor.storyHeightM ?? Math.max(2.85, Math.min(3.30, (totalHeight - groundFloorY) / stories))),
    2.65,
    3.60
  );
  const slabThickness = 0.24;

  // Sub-floor foundation plinth collider kept strictly below groundFloorY - 0.02m so doorway feet never snag
  if (groundFloorY - 0.02 > -plinthDepth + 0.05) {
    colliders.push(
      createLocalObbCollider({
        id: `${buildingId}:foundation:subfloor`,
        buildingId,
        origin,
        buildingYaw,
        localMinX: minX,
        localMaxX: maxX,
        localMinY: -plinthDepth,
        localMaxY: groundFloorY - 0.02,
        localMinZ: minZ,
        localMaxZ: maxZ,
        floorId: 0,
        roomId: 0,
        layerMask: BuildingCollisionLayer.STATIC_WALL,
        revision,
        tag: `foundation:${buildingId}`,
        partKind: 'foundation',
      })
    );
  }

  const isPublicBuilding = Boolean(buildingDescriptor.isPublicBuilding);
  const primaryDoorSide = buildingDescriptor.localDoorSide || '+z';
  const rawDoors =
    Array.isArray(buildingDescriptor.doorways) && buildingDescriptor.doorways.length > 0
      ? buildingDescriptor.doorways
      : [
          {
            id: `${buildingId}:portal:main`,
            side: primaryDoorSide,
            floorId: 0,
            isPublicEntrance: isPublicBuilding,
            entranceKind: isPublicBuilding ? 'double' : 'single',
            clearWidth: buildingDescriptor.doorClearWidthM,
            clearHeight: buildingDescriptor.doorClearHeightM,
            doorState: buildingDescriptor.doorState || 'open',
            offsetAlongWall: Number(buildingDescriptor.doorOffsetM ?? 0),
          },
        ];

  // Plan interior staircase flights (even flights along west interior wall, odd flights along east interior wall)
  const stairZonesByBaseFloor = [];
  if (stories >= 2) {
    const stairWidth = clamp(Math.min(1.20, innerWidth * 0.28), 1.00, 1.28);
    const maxRunAvail = innerDepth - 1.55;
    const stairRun = clamp(Math.max(storyHeight / 0.84, maxRunAvail * 0.78), 2.10, Math.max(2.10, maxRunAvail));
    const stairStartZ = Math.min(innerMaxZ - 0.85, stairRun * 0.5);
    const stairEndZ = Math.max(innerMinZ + 0.85, stairStartZ - stairRun);
    for (let fl = 0; fl < stories - 1; fl += 1) {
      const isWest = (fl % 2) === 0;
      const sx0 = isWest ? innerMinX + 0.04 : innerMaxX - 0.04 - stairWidth;
      const sx1 = sx0 + stairWidth;
      stairZonesByBaseFloor.push({
        isWest,
        minX: sx0,
        maxX: sx1,
        minZ: Math.min(stairStartZ, stairEndZ),
        maxZ: Math.max(stairStartZ, stairEndZ),
        startZ: stairStartZ,
        endZ: stairEndZ,
      });
    }
  }
  const stairZone = stairZonesByBaseFloor[0] || null;

  // Create per-story RoomVolumes, exterior 4-wall shells (with 4-piece doorways), and floor SurfaceSpans
  for (let s = 0; s < stories; s += 1) {
    const floorId = s;
    const roomId = (ownerIntId % 100000) * 10 + (s + 1);
    const floorY = groundFloorY + s * storyHeight;
    const ceilY = floorY + storyHeight;
    const wallBottomY = s === 0 ? -plinthDepth : floorY;
    const wallTopY = s === stories - 1 ? Math.max(ceilY, totalHeight * 0.82) : ceilY;

    const wallIds = [];
    const wallTags = [];
    const adjacentPortals = [];

    const doorForSide = (side) => {
      const found = rawDoors.find(
        (d) => (d.floorId ?? 0) === floorId && (d.side || '+z') === side
      );
      if (!found) return null;
      return {
        ...found,
        fromRoom: 0,
        toRoom: roomId,
        fromFloorId: floorId,
        toFloorId: floorId,
        thresholdLocalY: floorY,
      };
    };

    const beforePortalCount = portals.length;

    // Front wall (+z)
    emitWallWithOptionalDoorway({
      buildingId,
      origin,
      buildingYaw,
      revision,
      floorId,
      roomId,
      side: '+z',
      spanAxis: 'x',
      spanMin: minX,
      spanMax: maxX,
      fixedMin: maxZ - wallThickness,
      fixedMax: maxZ,
      wallBottomY,
      wallTopY,
      doorSpec: doorForSide('+z'),
      strictValidation,
      collidersOut: colliders,
      portalsOut: portals,
      wallColliderIdsOut: wallIds,
      wallTagsOut: wallTags,
    });

    // Rear wall (-z)
    emitWallWithOptionalDoorway({
      buildingId,
      origin,
      buildingYaw,
      revision,
      floorId,
      roomId,
      side: '-z',
      spanAxis: 'x',
      spanMin: minX,
      spanMax: maxX,
      fixedMin: minZ,
      fixedMax: minZ + wallThickness,
      wallBottomY,
      wallTopY,
      doorSpec: doorForSide('-z'),
      strictValidation,
      collidersOut: colliders,
      portalsOut: portals,
      wallColliderIdsOut: wallIds,
      wallTagsOut: wallTags,
    });

    // East wall (+x) - trimmed between front/rear walls so corner faces never double-overlap
    emitWallWithOptionalDoorway({
      buildingId,
      origin,
      buildingYaw,
      revision,
      floorId,
      roomId,
      side: '+x',
      spanAxis: 'z',
      spanMin: innerMinZ,
      spanMax: innerMaxZ,
      fixedMin: maxX - wallThickness,
      fixedMax: maxX,
      wallBottomY,
      wallTopY,
      doorSpec: doorForSide('+x'),
      strictValidation,
      collidersOut: colliders,
      portalsOut: portals,
      wallColliderIdsOut: wallIds,
      wallTagsOut: wallTags,
    });

    // West wall (-x)
    emitWallWithOptionalDoorway({
      buildingId,
      origin,
      buildingYaw,
      revision,
      floorId,
      roomId,
      side: '-x',
      spanAxis: 'z',
      spanMin: innerMinZ,
      spanMax: innerMaxZ,
      fixedMin: minX,
      fixedMax: minX + wallThickness,
      wallBottomY,
      wallTopY,
      doorSpec: doorForSide('-x'),
      strictValidation,
      collidersOut: colliders,
      portalsOut: portals,
      wallColliderIdsOut: wallIds,
      wallTagsOut: wallTags,
    });

    for (let p = beforePortalCount; p < portals.length; p += 1) {
      adjacentPortals.push(portals[p].id);
      // Emit exterior stoop / threshold step SurfaceSpan outside ground-level portals
      if (s === 0 && groundFloorY > 0.04) {
        const dSpec = rawDoors.find((d) => (d.id || '') === portals[p].id) || rawDoors[0];
        const side = dSpec?.side || '+z';
        const halfStoopW = portals[p].width * 0.5 + 0.25;
        const stoopDepth = 0.85;
        let sx0 = -halfStoopW;
        let sx1 = halfStoopW;
        let sz0 = maxZ;
        let sz1 = maxZ + stoopDepth;
        let rampAxis = 'z';
        let startCoord = maxZ + stoopDepth;
        let endCoord = maxZ;

        if (side === '-z') {
          sz0 = minZ - stoopDepth;
          sz1 = minZ;
          rampAxis = 'z';
          startCoord = minZ - stoopDepth;
          endCoord = minZ;
        } else if (side === '+x') {
          sx0 = maxX;
          sx1 = maxX + stoopDepth;
          sz0 = -halfStoopW;
          sz1 = halfStoopW;
          rampAxis = 'x';
          startCoord = maxX + stoopDepth;
          endCoord = maxX;
        } else if (side === '-x') {
          sx0 = minX - stoopDepth;
          sx1 = minX;
          sz0 = -halfStoopW;
          sz1 = halfStoopW;
          rampAxis = 'x';
          startCoord = minX - stoopDepth;
          endCoord = minX;
        }

        floors.push(
          createLocalFloorSurfaceSpan({
            spanId: nextSpanId(),
            buildingId,
            ownerIntId,
            domainId,
            origin,
            buildingYaw,
            floorId: 0,
            roomId: 0,
            localMinX: sx0,
            localMaxX: sx1,
            localMinZ: sz0,
            localMaxZ: sz1,
            localBottomY: 0,
            localTopY: groundFloorY,
            flags: SurfaceFlags.WALKABLE | SurfaceFlags.STAIRS,
            revision,
            kind: 'stoop',
            rampSpec: {
              axis: rampAxis,
              startCoord,
              endCoord,
              startLocalY: 0,
              endLocalY: groundFloorY,
            },
          })
        );
      }
    }

    // Cut out stairwell footprints for both the ascending flight starting on floor s and the incoming flight from floor s - 1
    const activeCutouts = [];
    if (s < stories - 1 && stairZonesByBaseFloor[s]) activeCutouts.push(stairZonesByBaseFloor[s]);
    if (s >= 1 && stairZonesByBaseFloor[s - 1]) activeCutouts.push(stairZonesByBaseFloor[s - 1]);

    emitFloorSlabsAroundCutouts({
      nextSpanIdFn: nextSpanId,
      buildingId,
      ownerIntId,
      domainId,
      origin,
      buildingYaw,
      floorId,
      roomId,
      bounds2D: {
        minX: innerMinX - 0.06,
        maxX: innerMaxX + 0.06,
        minZ: innerMinZ - 0.06,
        maxZ: innerMaxZ + 0.06,
      },
      slabThickness,
      floorTopY: floorY,
      cutouts: activeCutouts,
      revision,
      floorsOut: floors,
    });

    // Emit connecting stair flights + safety guardrail from floor s to floor s + 1
    const curStair = s < stories - 1 ? stairZonesByBaseFloor[s] : null;
    if (curStair) {
      const nextFloorY = floorY + storyHeight;
      const nextRoomId = (ownerIntId % 100000) * 10 + (s + 2);
      const midZ = 0.5 * (curStair.startZ + curStair.endZ);
      const midY = 0.5 * (floorY + nextFloorY);

      // Lower half-flight (floorId = s)
      floors.push(
        createLocalFloorSurfaceSpan({
          spanId: nextSpanId(),
          buildingId,
          ownerIntId,
          domainId,
          origin,
          buildingYaw,
          floorId,
          roomId,
          localMinX: curStair.minX,
          localMaxX: curStair.maxX,
          localMinZ: Math.min(curStair.startZ, midZ),
          localMaxZ: Math.max(curStair.startZ, midZ),
          localBottomY: floorY,
          localTopY: midY,
          flags: SurfaceFlags.WALKABLE | SurfaceFlags.STAIRS | SurfaceFlags.INDOOR,
          revision,
          kind: 'stair_ramp',
          rampSpec: {
            axis: 'z',
            startCoord: curStair.startZ,
            endCoord: midZ,
            startLocalY: floorY,
            endLocalY: midY,
          },
        })
      );

      // Upper half-flight (floorId = s + 1)
      floors.push(
        createLocalFloorSurfaceSpan({
          spanId: nextSpanId(),
          buildingId,
          ownerIntId,
          domainId,
          origin,
          buildingYaw,
          floorId: floorId + 1,
          roomId: nextRoomId,
          localMinX: curStair.minX,
          localMaxX: curStair.maxX,
          localMinZ: Math.min(midZ, curStair.endZ),
          localMaxZ: Math.max(midZ, curStair.endZ),
          localBottomY: midY,
          localTopY: nextFloorY,
          flags: SurfaceFlags.WALKABLE | SurfaceFlags.STAIRS | SurfaceFlags.INDOOR,
          revision,
          kind: 'stair_ramp',
          rampSpec: {
            axis: 'z',
            startCoord: midZ,
            endCoord: curStair.endZ,
            startLocalY: midY,
            endLocalY: nextFloorY,
          },
        })
      );

      const railMinX = curStair.isWest ? curStair.maxX : curStair.minX - 0.12;
      const railMaxX = curStair.isWest ? curStair.maxX + 0.12 : curStair.minX;
      colliders.push(
        createLocalObbCollider({
          id: `${buildingId}:stair_railing:f${s + 1}:inner_edge`,
          buildingId,
          origin,
          buildingYaw,
          localMinX: railMinX,
          localMaxX: railMaxX,
          localMinY: nextFloorY,
          localMaxY: nextFloorY + 1.05,
          localMinZ: curStair.minZ,
          localMaxZ: curStair.maxZ,
          floorId: s + 1,
          roomId: nextRoomId,
          layerMask: BuildingCollisionLayer.STAIR_RAILING,
          revision,
          tag: `stair_railing:${buildingId}:f${s + 1}`,
          partKind: 'stair_railing',
        }),
        createLocalObbCollider({
          id: `${buildingId}:stair_railing:f${s + 1}:end_cap`,
          buildingId,
          origin,
          buildingYaw,
          localMinX: Math.min(curStair.minX, railMinX),
          localMaxX: Math.max(curStair.maxX, railMaxX),
          localMinY: nextFloorY,
          localMaxY: nextFloorY + 1.05,
          localMinZ: curStair.maxZ,
          localMaxZ: curStair.maxZ + 0.12,
          floorId: s + 1,
          roomId: nextRoomId,
          layerMask: BuildingCollisionLayer.STAIR_RAILING,
          revision,
          tag: `stair_railing:${buildingId}:f${s + 1}:cap`,
          partKind: 'stair_railing',
        })
      );
    }

    const roofTag =
      s === stories - 1
        ? `roof:${buildingId}:main_roof`
        : `ceiling:${buildingId}:f${floorId}`;
    const roofIntId = hashStringToPositiveInt(roofTag);
    const roomCenterWorld = localPointToWorld(
      {
        x: 0.5 * (innerMinX + innerMaxX),
        y: floorY + 0.5 * storyHeight,
        z: 0.5 * (innerMinZ + innerMaxZ),
      },
      origin,
      buildingYaw
    );

    rooms.push({
      roomId,
      buildingId,
      floorId,
      floorIndex: floorId,
      bounds: {
        center: {
          x: round6(roomCenterWorld.x),
          y: round6(roomCenterWorld.y),
          z: round6(roomCenterWorld.z),
        },
        halfExtents: {
          x: round6(Math.max(0.25, 0.5 * innerWidth)),
          y: round6(0.5 * storyHeight),
          z: round6(Math.max(0.25, 0.5 * innerDepth)),
        },
        orientation: quatFromYaw(buildingYaw),
      },
      roofIds: [roofIntId],
      wallIds,
      roofTags: [roofTag],
      wallTags,
      adjacentPortals,
    });
  }

  // Heavy interior furniture OBB colliders
  const rawFurniture =
    Array.isArray(buildingDescriptor.furniture)
      ? buildingDescriptor.furniture
      : buildingDescriptor.autoGenerateFurniture === false
        ? []
        : buildDefaultFurnitureSpecsForRole(
            buildingDescriptor.role || buildingDescriptor.archetypeId || buildingId,
            { minX: innerMinX, maxX: innerMaxX, minZ: innerMinZ, maxZ: innerMaxZ },
            groundFloorY,
            stories,
            storyHeight,
            stairZone
          );

  for (let i = 0; i < rawFurniture.length; i += 1) {
    const f = rawFurniture[i];
    if (!f || f.isVisualOnly === true || f.slotType === 'rug') continue;
    const fFloorId = Math.max(0, Math.min(stories - 1, Math.trunc(Number(f.floorId ?? 0))));
    const fRoomId = rooms[fFloorId] ? rooms[fFloorId].roomId : (ownerIntId % 100000) * 10 + 1;
    const fBaseY = Number(f.baseY ?? (groundFloorY + fFloorId * storyHeight));
    const fHeight = Math.max(0.35, Number(f.heightM ?? 0.90));
    const slotType = String(f.slotType || 'prop');
    const fId = String(f.id || `${buildingId}:furniture:${f.idSuffix || `${slotType}_${i + 1}`}`);

    colliders.push(
      createLocalObbCollider({
        id: fId,
        buildingId,
        origin,
        buildingYaw,
        localMinX: Number(f.minX),
        localMaxX: Number(f.maxX),
        localMinY: fBaseY,
        localMaxY: fBaseY + fHeight,
        localMinZ: Number(f.minZ),
        localMaxZ: Number(f.maxZ),
        localYawOffset: Number(f.localYawRad ?? 0),
        floorId: fFloorId,
        roomId: fRoomId,
        layerMask: BuildingCollisionLayer.FURNITURE,
        revision,
        tag: `furniture:${slotType}`,
        partKind: 'furniture',
      })
    );
  }

  // Optional extra exterior walkable courtyard/porch floors (e.g. coaching inn courtyard)
  if (Array.isArray(buildingDescriptor.extraFloors)) {
    for (let i = 0; i < buildingDescriptor.extraFloors.length; i += 1) {
      const ef = buildingDescriptor.extraFloors[i];
      floors.push(
        createLocalFloorSurfaceSpan({
          spanId: nextSpanId(),
          buildingId,
          ownerIntId,
          domainId,
          origin,
          buildingYaw,
          floorId: Number(ef.floorId ?? 0),
          roomId: Number(ef.roomId ?? 0),
          localMinX: ef.minX,
          localMaxX: ef.maxX,
          localMinZ: ef.minZ,
          localMaxZ: ef.maxZ,
          localBottomY: Number(ef.topY) - Number(ef.thickness ?? 0.24),
          localTopY: Number(ef.topY),
          flags: ef.flags ?? SurfaceFlags.WALKABLE,
          revision,
          kind: ef.kind || 'courtyard',
          rampSpec: ef.rampSpec || null,
        })
      );
    }
  }

  return {
    buildingId,
    transform,
    colliders,
    floors,
    rooms,
    portals,
    revision,
  };
}

/**
 * Runtime contract & invariant validator for compiled BuildingPhysics payloads.
 */
export function validateBuildingPhysicsPayload(payload) {
  const errors = [];
  if (!payload || typeof payload !== 'object') {
    return { ok: false, errors: [{ path: 'payload', code: 'INVALID_PAYLOAD', message: 'Expected BuildingPhysics object' }] };
  }
  if (typeof payload.buildingId !== 'string' && typeof payload.buildingId !== 'number') {
    errors.push({ path: 'buildingId', code: 'INVALID_ID', message: 'buildingId must be string or number' });
  }
  if (!Array.isArray(payload.transform) || payload.transform.length !== 16 || !payload.transform.every(Number.isFinite)) {
    errors.push({ path: 'transform', code: 'INVALID_MAT4', message: 'transform must be a 16-number Mat4Tuple' });
  }
  if (!Number.isInteger(payload.revision) || payload.revision < 0) {
    errors.push({ path: 'revision', code: 'INVALID_REVISION', message: 'revision must be a non-negative integer' });
  }

  const colliderById = new Map();
  if (!Array.isArray(payload.colliders)) {
    errors.push({ path: 'colliders', code: 'MISSING_COLLIDERS', message: 'colliders array is required' });
  } else {
    for (let i = 0; i < payload.colliders.length; i += 1) {
      const c = payload.colliders[i];
      colliderById.set(c.id, c);
      if (c.kind !== 'obb' && c.kind !== 'aabb' && c.kind !== 'capsule' && c.kind !== 'compound') {
        errors.push({ path: `colliders[${i}].kind`, code: 'INVALID_KIND', message: `Invalid collider kind ${c.kind}` });
      }
      if (!Number.isInteger(c.floorId)) {
        errors.push({ path: `colliders[${i}].floorId`, code: 'INVALID_FLOOR_ID', message: 'floorId must be integer' });
      }
      if (c.kind === 'obb') {
        const b = c.bounds;
        if (
          !b ||
          !Number.isFinite(b.center?.x) ||
          !Number.isFinite(b.center?.y) ||
          !Number.isFinite(b.center?.z) ||
          !(b.halfExtents?.x > 0) ||
          !(b.halfExtents?.y > 0) ||
          !(b.halfExtents?.z > 0) ||
          !Number.isFinite(b.orientation?.w)
        ) {
          errors.push({ path: `colliders[${i}].bounds`, code: 'INVALID_OBB', message: 'Invalid ObbBounds' });
        }
      }
    }
  }

  if (!Array.isArray(payload.floors)) {
    errors.push({ path: 'floors', code: 'MISSING_FLOORS', message: 'floors array is required' });
  } else {
    for (let i = 0; i < payload.floors.length; i += 1) {
      const fl = payload.floors[i];
      if (!Number.isInteger(fl.id) || !Number.isInteger(fl.floorId) || !Number.isInteger(fl.ownerId)) {
        errors.push({ path: `floors[${i}]`, code: 'INVALID_SURFACE_SPAN', message: 'SurfaceSpan requires integer id, floorId, ownerId' });
      }
      if (!Number.isInteger(fl.roomId)) {
        errors.push({ path: `floors[${i}].roomId`, code: 'MISSING_ROOM_ID', message: 'SurfaceSpan requires integer roomId' });
      }
    }
  }

  if (!Array.isArray(payload.rooms)) {
    errors.push({ path: 'rooms', code: 'MISSING_ROOMS', message: 'rooms array is required' });
  } else {
    for (let i = 0; i < payload.rooms.length; i += 1) {
      const rm = payload.rooms[i];
      if (!Number.isInteger(rm.roomId) || !Number.isInteger(rm.floorId)) {
        errors.push({ path: `rooms[${i}]`, code: 'INVALID_ROOM_VOLUME', message: 'RoomVolume requires integer roomId and floorId' });
      }
      if (!Array.isArray(rm.roofIds) || !Array.isArray(rm.wallIds) || !Array.isArray(rm.adjacentPortals)) {
        errors.push({ path: `rooms[${i}]`, code: 'MISSING_ROOM_ARRAYS', message: 'RoomVolume requires roofIds, wallIds, adjacentPortals' });
      }
    }
  }

  if (!Array.isArray(payload.portals)) {
    errors.push({ path: 'portals', code: 'MISSING_PORTALS', message: 'portals array is required' });
  } else {
    for (let i = 0; i < payload.portals.length; i += 1) {
      const pt = payload.portals[i];
      const minW = pt.isPublicEntrance ? MIN_PUBLIC_PORTAL_CLEAR_WIDTH_M : MIN_SINGLE_PORTAL_CLEAR_WIDTH_M;
      if (!(pt.width >= minW - 1e-6) || !(pt.clearWidth >= minW - 1e-6)) {
        errors.push({
          path: `portals[${i}].clearWidth`,
          code: 'PORTAL_TOO_NARROW',
          message: `Portal ${pt.id} width ${pt.width}m < required ${minW}m`,
        });
      }
      if (!(pt.height >= MIN_PORTAL_CLEAR_HEIGHT_M - 1e-6) || !(pt.clearHeight >= MIN_PORTAL_CLEAR_HEIGHT_M - 1e-6)) {
        errors.push({
          path: `portals[${i}].clearHeight`,
          code: 'PORTAL_TOO_LOW',
          message: `Portal ${pt.id} height ${pt.height}m < required ${MIN_PORTAL_CLEAR_HEIGHT_M}m`,
        });
      }
      if (!VALID_DOOR_STATES.has(pt.doorState)) {
        errors.push({ path: `portals[${i}].doorState`, code: 'INVALID_DOOR_STATE', message: `Invalid doorState ${pt.doorState}` });
      }
      const fc = pt.frameColliderIds;
      if (
        !fc ||
        !colliderById.has(fc.leftWallId) ||
        !colliderById.has(fc.rightWallId) ||
        !colliderById.has(fc.lintelId) ||
        !colliderById.has(fc.doorLeafId)
      ) {
        errors.push({
          path: `portals[${i}].frameColliderIds`,
          code: 'INCOMPLETE_4_PIECE_DOORFRAME',
          message: `Portal ${pt.id} must decompose into left wall + right wall + lintel + dynamic door leaf OBBs`,
        });
      }
    }
  }

  return { ok: errors.length === 0, errors };
}

/* ============================================================================
 * BuildingPhysicsRegistry (8m 2D Spatial Hash + SpatialWorldQuery Implementation)
 * ========================================================================== */

function makeCellKey(cx, cz) {
  return `${cx},${cz}`;
}

export class BuildingPhysicsRegistry {
  constructor(options = {}) {
    this.contractVersion = CONTRACT_VERSION;
    this.cellSizeM = Math.max(1.0, Number(options.cellSizeM ?? DEFAULT_SPATIAL_HASH_CELL_SIZE_M));
    this._invCellSize = 1 / this.cellSizeM;
    this._revision = 1;
    this._queryStamp = 1;

    this._buildings = new Map();
    this._colliderRecords = new Map();
    this._colliderCells = new Map();
    this._floorRecords = new Map();
    this._floorCells = new Map();
    this._roomRecords = new Map();
    this._portalIndex = new Map();
    this._activeCutawayRooms = new Set();
  }

  get revision() {
    return this._revision;
  }

  get buildingCount() {
    return this._buildings.size;
  }

  get colliderCount() {
    return this._colliderRecords.size;
  }

  _bumpRevision() {
    this._revision += 1;
    return this._revision;
  }

  _nextQueryStamp() {
    this._queryStamp += 1;
    if (this._queryStamp >= 0x7ffffff0) {
      this._queryStamp = 1;
      for (const rec of this._colliderRecords.values()) rec.stamp = 0;
      for (const rec of this._floorRecords.values()) rec.stamp = 0;
    }
    return this._queryStamp;
  }

  _insertIntoGrid(gridMap, record, aabb) {
    const minCx = Math.floor(aabb.min.x * this._invCellSize);
    const maxCx = Math.floor(aabb.max.x * this._invCellSize);
    const minCz = Math.floor(aabb.min.z * this._invCellSize);
    const maxCz = Math.floor(aabb.max.z * this._invCellSize);
    const keys = [];

    for (let cz = minCz; cz <= maxCz; cz += 1) {
      for (let cx = minCx; cx <= maxCx; cx += 1) {
        const key = makeCellKey(cx, cz);
        let bucket = gridMap.get(key);
        if (!bucket) {
          bucket = [];
          gridMap.set(key, bucket);
        }
        bucket.push(record);
        keys.push(key);
      }
    }
    record.cellKeys = keys;
  }

  _removeFromGrid(gridMap, record) {
    if (!record || !Array.isArray(record.cellKeys)) return;
    for (let i = 0; i < record.cellKeys.length; i += 1) {
      const key = record.cellKeys[i];
      const bucket = gridMap.get(key);
      if (!bucket) continue;
      const idx = bucket.indexOf(record);
      if (idx !== -1) {
        bucket[idx] = bucket[bucket.length - 1];
        bucket.pop();
      }
      if (bucket.length === 0) {
        gridMap.delete(key);
      }
    }
    record.cellKeys = [];
  }

  _indexCollider(buildingId, collider) {
    const obb = colliderFromAnyBoundsToObb(collider);
    const worldAabb = collider.worldAabb || (obb ? computeObbWorldAabb(obb) : collider.bounds);
    collider.worldAabb = worldAabb;
    const record = {
      id: collider.id,
      buildingId,
      collider,
      obb,
      worldAabb,
      stamp: 0,
      cellKeys: [],
    };
    this._colliderRecords.set(collider.id, record);
    this._insertIntoGrid(this._colliderCells, record, worldAabb);
    return record;
  }

  _indexFloor(buildingId, span) {
    const worldAabb = span.worldAabb || (span.bounds ? computeObbWorldAabb(span.bounds) : null);
    if (!worldAabb) return;
    const record = {
      key: `${buildingId}::span_${span.id}`,
      buildingId,
      span,
      worldAabb,
      stamp: 0,
      cellKeys: [],
    };
    this._floorRecords.set(record.key, record);
    this._insertIntoGrid(this._floorCells, record, worldAabb);
  }

  /**
   * Registers either an already-compiled BuildingPhysics payload or a raw buildingDescriptor.
   */
  registerBuilding(payloadOrDescriptor) {
    if (!payloadOrDescriptor || typeof payloadOrDescriptor !== 'object') {
      throw new TypeError('registerBuilding expects a BuildingPhysics payload or descriptor object');
    }
    const isCompiled =
      Array.isArray(payloadOrDescriptor.colliders) &&
      Array.isArray(payloadOrDescriptor.floors) &&
      Array.isArray(payloadOrDescriptor.rooms) &&
      Array.isArray(payloadOrDescriptor.portals) &&
      Array.isArray(payloadOrDescriptor.transform);

    const payload = isCompiled ? payloadOrDescriptor : compileBuildingPhysics(payloadOrDescriptor);
    const bId = payload.buildingId;

    if (this._buildings.has(bId)) {
      this.unregisterBuilding(bId);
    }

    const rev = this._bumpRevision();
    payload.revision = rev;

    const origin = {
      x: payload.transform[12] || 0,
      y: payload.transform[13] || 0,
      z: payload.transform[14] || 0,
    };
    const yawRad = Math.atan2(payload.transform[8] || 0, payload.transform[0] || 1);

    this._buildings.set(bId, {
      buildingId: bId,
      payload,
      origin,
      yawRad,
    });

    for (let i = 0; i < payload.colliders.length; i += 1) {
      payload.colliders[i].revision = rev;
      this._indexCollider(bId, payload.colliders[i]);
    }
    for (let i = 0; i < payload.floors.length; i += 1) {
      payload.floors[i].revision = rev;
      this._indexFloor(bId, payload.floors[i]);
    }
    for (let i = 0; i < payload.rooms.length; i += 1) {
      const rm = payload.rooms[i];
      this._roomRecords.set(rm.roomId, {
        buildingId: bId,
        room: rm,
        worldAabb: computeObbWorldAabb(rm.bounds),
      });
    }
    for (let i = 0; i < payload.portals.length; i += 1) {
      const pt = payload.portals[i];
      this._portalIndex.set(pt.id, {
        buildingId: bId,
        portal: pt,
      });
    }

    return payload;
  }

  registerBuildings(list) {
    if (!Array.isArray(list)) return [];
    const out = [];
    for (let i = 0; i < list.length; i += 1) {
      out.push(this.registerBuilding(list[i]));
    }
    return out;
  }

  unregisterBuilding(buildingId) {
    const entry = this._buildings.get(buildingId);
    if (!entry) return false;
    const { payload } = entry;

    for (let i = 0; i < payload.colliders.length; i += 1) {
      const cid = payload.colliders[i].id;
      const rec = this._colliderRecords.get(cid);
      if (rec) {
        this._removeFromGrid(this._colliderCells, rec);
        this._colliderRecords.delete(cid);
      }
    }
    for (let i = 0; i < payload.floors.length; i += 1) {
      const key = `${buildingId}::span_${payload.floors[i].id}`;
      const rec = this._floorRecords.get(key);
      if (rec) {
        this._removeFromGrid(this._floorCells, rec);
        this._floorRecords.delete(key);
      }
    }
    for (let i = 0; i < payload.rooms.length; i += 1) {
      this._roomRecords.delete(payload.rooms[i].roomId);
      this._activeCutawayRooms.delete(payload.rooms[i].roomId);
    }
    for (let i = 0; i < payload.portals.length; i += 1) {
      this._portalIndex.delete(payload.portals[i].id);
    }

    this._buildings.delete(buildingId);
    this._bumpRevision();
    return true;
  }

  getBuilding(buildingId) {
    return this._buildings.get(buildingId)?.payload || null;
  }

  listBuildings() {
    return Array.from(this._buildings.values(), (e) => e.payload);
  }

  getPortal(portalId) {
    return this._portalIndex.get(portalId)?.portal || null;
  }

  /**
   * Dynamically sets a doorway portal state ('open' | 'closed' | 'locked'),
   * immediately toggling its dynamic door leaf OBB collider and bumping revision.
   */
  setPortalState(portalId, newState) {
    if (!VALID_DOOR_STATES.has(newState)) {
      throw new RangeError(`Invalid portal state "${newState}"; expected 'open' | 'closed' | 'locked'`);
    }
    const entry = this._portalIndex.get(portalId);
    if (!entry) {
      return { ok: false, code: 'PORTAL_NOT_FOUND', portalId, revision: this._revision };
    }

    const { buildingId, portal } = entry;
    const bEntry = this._buildings.get(buildingId);
    const rev = this._bumpRevision();

    portal.doorState = newState;
    if (bEntry) {
      bEntry.payload.revision = rev;
    }

    let doorColliderEnabled = false;
    const leafId = portal.frameColliderIds?.doorLeafId;
    if (leafId) {
      const colRec = this._colliderRecords.get(leafId);
      if (colRec) {
        const shouldEnable = newState !== 'open';
        colRec.collider.enabled = shouldEnable;
        colRec.collider.layerMask = shouldEnable
          ? (colRec.collider.defaultLayerMask || BuildingCollisionLayer.DYNAMIC_DOOR)
          : 0;
        colRec.collider.revision = rev;
        doorColliderEnabled = shouldEnable;
      }
    }

    return {
      ok: true,
      portalId,
      buildingId,
      doorState: newState,
      doorColliderEnabled,
      revision: rev,
    };
  }

  /**
   * Dynamically adds or updates an interior heavy furniture OBB collider inside a building
   * (or at explicit world coordinates) and bumps revision.
   */
  registerFurnitureCollider(buildingIdOrSpec, maybeSpec = null) {
    let buildingId;
    let spec;
    if (maybeSpec && typeof maybeSpec === 'object') {
      buildingId = buildingIdOrSpec;
      spec = maybeSpec;
    } else if (buildingIdOrSpec && typeof buildingIdOrSpec === 'object') {
      buildingId = buildingIdOrSpec.buildingId ?? buildingIdOrSpec.ownerId;
      spec = buildingIdOrSpec;
    } else {
      throw new TypeError('registerFurnitureCollider requires (buildingId, furnitureSpec) or (furnitureSpec)');
    }

    const bEntry = this._buildings.get(buildingId);
    if (!bEntry) {
      throw new Error(`Unknown buildingId "${buildingId}" in registerFurnitureCollider`);
    }

    const slotType = String(spec.slotType || spec.kindTag || 'furnishing');
    const colId = String(spec.id || `${buildingId}:furniture:${slotType}_${this._revision + 1}`);

    if (this._colliderRecords.has(colId)) {
      this.removeFurnitureCollider(buildingId, colId);
    }

    const rev = this._bumpRevision();
    bEntry.payload.revision = rev;

    const isVisualOnly = spec.isVisualOnly === true || slotType === 'rug';
    const floorId = Math.trunc(Number(spec.floorId ?? 0));
    const roomId = Math.trunc(
      Number(spec.roomId ?? (bEntry.payload.rooms.find((r) => r.floorId === floorId)?.roomId || 0))
    );

    let collider;
    if (spec.center && spec.halfExtents) {
      const yawRad = Number(spec.yawRad ?? spec.yaw ?? bEntry.yawRad ?? 0);
      const bounds = {
        center: {
          x: round6(Number(spec.center.x)),
          y: round6(Number(spec.center.y)),
          z: round6(Number(spec.center.z)),
        },
        halfExtents: {
          x: round6(Math.max(0.01, Number(spec.halfExtents.x))),
          y: round6(Math.max(0.01, Number(spec.halfExtents.y))),
          z: round6(Math.max(0.01, Number(spec.halfExtents.z))),
        },
        orientation: spec.orientation || quatFromYaw(yawRad),
      };
      collider = {
        id: colId,
        kind: 'obb',
        layerMask: isVisualOnly ? 0 : (spec.layerMask ?? BuildingCollisionLayer.FURNITURE),
        defaultLayerMask: spec.layerMask ?? BuildingCollisionLayer.FURNITURE,
        isTrigger: Boolean(spec.isTrigger ?? isVisualOnly),
        ownerId: buildingId,
        floorId,
        roomId,
        revision: rev,
        tag: spec.tag || `furniture:${slotType}`,
        partKind: 'furniture',
        portalId: null,
        enabled: !isVisualOnly && spec.enabled !== false,
        yawRad: round6(yawRad),
        bounds,
        worldAabb: computeObbWorldAabb(bounds),
      };
    } else {
      const lc = spec.localCenter || {
        x: Number(spec.lx ?? 0),
        y: Number(spec.ly ?? 0.65),
        z: Number(spec.lz ?? 0),
      };
      const hx = Number(spec.localHalfExtents?.x ?? (spec.widthM ? spec.widthM * 0.5 : 0.55));
      const hy = Number(spec.localHalfExtents?.y ?? (spec.heightM ? spec.heightM * 0.5 : 0.45));
      const hz = Number(spec.localHalfExtents?.z ?? (spec.depthM ? spec.depthM * 0.5 : 0.45));
      const minX = spec.minX !== undefined ? Number(spec.minX) : lc.x - hx;
      const maxX = spec.maxX !== undefined ? Number(spec.maxX) : lc.x + hx;
      const minY = spec.minY !== undefined ? Number(spec.minY) : lc.y - hy;
      const maxY = spec.maxY !== undefined ? Number(spec.maxY) : lc.y + hy;
      const minZ = spec.minZ !== undefined ? Number(spec.minZ) : lc.z - hz;
      const maxZ = spec.maxZ !== undefined ? Number(spec.maxZ) : lc.z + hz;

      collider = createLocalObbCollider({
        id: colId,
        buildingId,
        origin: bEntry.origin,
        buildingYaw: bEntry.yawRad,
        localMinX: minX,
        localMaxX: maxX,
        localMinY: minY,
        localMaxY: maxY,
        localMinZ: minZ,
        localMaxZ: maxZ,
        localYawOffset: Number(spec.localYawRad ?? 0),
        floorId,
        roomId,
        layerMask: spec.layerMask ?? BuildingCollisionLayer.FURNITURE,
        isTrigger: Boolean(spec.isTrigger ?? isVisualOnly),
        enabled: !isVisualOnly && spec.enabled !== false,
        revision: rev,
        tag: spec.tag || `furniture:${slotType}`,
        partKind: 'furniture',
      });
    }

    bEntry.payload.colliders.push(collider);
    this._indexCollider(buildingId, collider);
    return collider;
  }

  /**
   * Dynamically removes a furniture OBB collider from the spatial hash and building payload,
   * bumping revision.
   */
  removeFurnitureCollider(idOrBuildingId, maybeColliderId = null) {
    const colliderId = maybeColliderId !== null ? String(maybeColliderId) : String(idOrBuildingId);
    const rec = this._colliderRecords.get(colliderId);
    if (!rec) return false;

    const bEntry = this._buildings.get(rec.buildingId);
    this._removeFromGrid(this._colliderCells, rec);
    this._colliderRecords.delete(colliderId);

    const rev = this._bumpRevision();
    if (bEntry) {
      const arr = bEntry.payload.colliders;
      const idx = arr.findIndex((c) => c.id === colliderId);
      if (idx !== -1) arr.splice(idx, 1);
      bEntry.payload.revision = rev;
    }
    return true;
  }

  /**
   * 8m 2D spatial-hash broadphase query returning active solid/matching colliders overlapping bounds.
   * Implements Spatial.d.ts SpatialWorldQuery.queryCollidersInAabb.
   */
  queryCollidersInAabb(bounds, layerMask = BuildingCollisionLayer.ALL) {
    if (!bounds || !bounds.min || !bounds.max) return [];
    const minCx = Math.floor(bounds.min.x * this._invCellSize);
    const maxCx = Math.floor(bounds.max.x * this._invCellSize);
    const minCz = Math.floor(bounds.min.z * this._invCellSize);
    const maxCz = Math.floor(bounds.max.z * this._invCellSize);

    const stamp = this._nextQueryStamp();
    const results = [];

    for (let cz = minCz; cz <= maxCz; cz += 1) {
      for (let cx = minCx; cx <= maxCx; cx += 1) {
        const bucket = this._colliderCells.get(makeCellKey(cx, cz));
        if (!bucket) continue;
        for (let i = 0; i < bucket.length; i += 1) {
          const rec = bucket[i];
          if (rec.stamp === stamp) continue;
          rec.stamp = stamp;
          const col = rec.collider;
          if (col.enabled === false) continue;
          if ((col.layerMask & layerMask) === 0) continue;
          if (!aabbsOverlap(bounds, rec.worldAabb)) continue;
          results.push(col);
        }
      }
    }
    return results;
  }

  _queryColliderRecordsInAabb(bounds, layerMask = BuildingCollisionLayer.ALL, includeTriggers = false) {
    const minCx = Math.floor(bounds.min.x * this._invCellSize);
    const maxCx = Math.floor(bounds.max.x * this._invCellSize);
    const minCz = Math.floor(bounds.min.z * this._invCellSize);
    const maxCz = Math.floor(bounds.max.z * this._invCellSize);

    const stamp = this._nextQueryStamp();
    const results = [];

    for (let cz = minCz; cz <= maxCz; cz += 1) {
      for (let cx = minCx; cx <= maxCx; cx += 1) {
        const bucket = this._colliderCells.get(makeCellKey(cx, cz));
        if (!bucket) continue;
        for (let i = 0; i < bucket.length; i += 1) {
          const rec = bucket[i];
          if (rec.stamp === stamp) continue;
          rec.stamp = stamp;
          const col = rec.collider;
          if (col.enabled === false) continue;
          if (!includeTriggers && col.isTrigger) continue;
          if ((col.layerMask & layerMask) === 0) continue;
          if (!aabbsOverlap(bounds, rec.worldAabb)) continue;
          results.push(rec);
        }
      }
    }
    return results;
  }

  /**
   * Sphere sweep against a specific registered building (by buildingId or BuildingPhysics payload).
   */
  sweepSphereAgainstBuilding(
    buildingOrId,
    center,
    radius,
    delta,
    layerMask = BuildingCollisionLayer.ALL
  ) {
    const payload =
      typeof buildingOrId === 'object' && buildingOrId !== null
        ? buildingOrId
        : this.getBuilding(buildingOrId);
    return sweepSphereAgainstBuilding(payload, center, radius, delta, layerMask);
  }

  /**
   * Sphere sweep across all buildings in the 8m spatial hash.
   */
  sweepSphere(center, radius, delta, layerMask = BuildingCollisionLayer.ALL) {
    const r = Math.max(0.001, Number(radius) || 0.30);
    const bounds = {
      min: {
        x: Math.min(center.x, center.x + delta.x) - r - 0.02,
        y: Math.min(center.y, center.y + delta.y) - r - 0.02,
        z: Math.min(center.z, center.z + delta.z) - r - 0.02,
      },
      max: {
        x: Math.max(center.x, center.x + delta.x) + r + 0.02,
        y: Math.max(center.y, center.y + delta.y) + r + 0.02,
        z: Math.max(center.z, center.z + delta.z) + r + 0.02,
      },
    };

    const candidates = this._queryColliderRecordsInAabb(bounds, layerMask, false);
    let best = null;
    for (let i = 0; i < candidates.length; i += 1) {
      const rec = candidates[i];
      if (!rec.obb) continue;
      const hit = sweepSphereAgainstObb(center, r, delta, rec.obb);
      if (!hit) continue;
      if (!best || hit.toi < best.toi || (hit.startedPenetrating && !best.startedPenetrating)) {
        best = {
          toi: hit.toi,
          point: hit.point,
          normal: hit.normal,
          colliderId: rec.collider.id,
          ownerId: rec.collider.ownerId,
          floorId: rec.collider.floorId,
          startedPenetrating: hit.startedPenetrating,
        };
      }
    }
    return best;
  }

  /**
   * Returns all active OBB overlap hits for a character capsule at baseCenter.
   */
  queryCapsuleOverlaps(
    baseCenter,
    capsule = STANDARD_CHARACTER_CAPSULE,
    layerMask = BuildingCollisionLayer.ALL
  ) {
    const r = Math.max(0.001, Number(capsule?.radius ?? 0.30));
    const h = Math.max(2 * r, Number(capsule?.height ?? 1.75));
    const bounds = {
      min: { x: baseCenter.x - r - 0.01, y: baseCenter.y - 0.01, z: baseCenter.z - r - 0.01 },
      max: { x: baseCenter.x + r + 0.01, y: baseCenter.y + h + 0.01, z: baseCenter.z + r + 0.01 },
    };

    const candidates = this._queryColliderRecordsInAabb(bounds, layerMask, false);
    const hits = [];
    for (let i = 0; i < candidates.length; i += 1) {
      const rec = candidates[i];
      if (!rec.obb) continue;
      const ov = testCapsuleAgainstObb(baseCenter, capsule, rec.obb);
      if (ov) {
        hits.push({
          colliderId: rec.collider.id,
          ownerId: rec.collider.ownerId,
          floorId: rec.collider.floorId,
          penetrationDepth: ov.penetrationDepth,
          normal: ov.normal,
          point: ov.point,
        });
      }
    }
    return hits;
  }

  /**
   * Fast boolean capsule overlap test against the 8m spatial hash.
   */
  testCapsuleOverlap(
    baseCenter,
    capsule = STANDARD_CHARACTER_CAPSULE,
    layerMask = BuildingCollisionLayer.ALL
  ) {
    const r = Math.max(0.001, Number(capsule?.radius ?? 0.30));
    const h = Math.max(2 * r, Number(capsule?.height ?? 1.75));
    const bounds = {
      min: { x: baseCenter.x - r, y: baseCenter.y, z: baseCenter.z - r },
      max: { x: baseCenter.x + r, y: baseCenter.y + h, z: baseCenter.z + r },
    };

    const candidates = this._queryColliderRecordsInAabb(bounds, layerMask, false);
    for (let i = 0; i < candidates.length; i += 1) {
      const rec = candidates[i];
      if (rec.obb && testCapsuleAgainstObb(baseCenter, capsule, rec.obb)) {
        return true;
      }
    }
    return false;
  }

  /**
   * Continuous capsule sweep across all buildings in the 8m spatial hash.
   * Implements Spatial.d.ts SpatialWorldQuery.sweepCapsule.
   */
  sweepCapsule(
    baseCenter,
    capsule = STANDARD_CHARACTER_CAPSULE,
    delta = { x: 0, y: 0, z: 0 },
    layerMask = BuildingCollisionLayer.ALL
  ) {
    const r = Math.max(0.001, Number(capsule?.radius ?? 0.30));
    const h = Math.max(2 * r, Number(capsule?.height ?? 1.75));
    const bounds = {
      min: {
        x: Math.min(baseCenter.x, baseCenter.x + delta.x) - r - 0.02,
        y: Math.min(baseCenter.y, baseCenter.y + delta.y) - 0.02,
        z: Math.min(baseCenter.z, baseCenter.z + delta.z) - r - 0.02,
      },
      max: {
        x: Math.max(baseCenter.x, baseCenter.x + delta.x) + r + 0.02,
        y: Math.max(baseCenter.y, baseCenter.y + delta.y) + h + 0.02,
        z: Math.max(baseCenter.z, baseCenter.z + delta.z) + r + 0.02,
      },
    };

    const candidates = this._queryColliderRecordsInAabb(bounds, layerMask, false);
    let best = null;
    for (let i = 0; i < candidates.length; i += 1) {
      const rec = candidates[i];
      if (!rec.obb) continue;
      const hit = sweepCapsuleAgainstObb(baseCenter, capsule, delta, rec.obb);
      if (!hit) continue;
      if (!best || hit.toi < best.toi || (hit.startedPenetrating && !best.startedPenetrating)) {
        best = {
          toi: hit.toi,
          point: hit.point,
          normal: hit.normal,
          colliderId: rec.collider.id,
          ownerId: rec.collider.ownerId,
          floorId: rec.collider.floorId,
          startedPenetrating: hit.startedPenetrating,
        };
      }
    }
    return best;
  }

  /**
   * Multi-layer walkable floor / stair / stoop support resolution.
   * Implements Spatial.d.ts SpatialWorldQuery.querySupport(SupportQuery): SupportHit | null.
   */
  querySupport(query) {
    const wx = Number(query.x);
    const wz = Number(query.z);
    const feetY = Number(query.feetY ?? 0);
    const radius = Math.max(0.01, Number(query.radius ?? 0.30));
    const height = Math.max(0.5, Number(query.height ?? 1.75));
    const currentFloorId = Number.isInteger(query.currentFloorId) ? query.currentFloorId : 0;
    const domainId = Number.isInteger(query.domainId) ? query.domainId : SpatialDomainId.OVERWORLD;
    const maxStepUp = Math.max(0.05, Number(query.maxStepUp ?? 0.42));
    const maxSnapDown = Math.max(0.05, Number(query.maxSnapDown ?? 0.48));
    const minGroundNormalY = Number(query.minGroundNormalY ?? 0.65);

    const minCx = Math.floor((wx - radius) * this._invCellSize);
    const maxCx = Math.floor((wx + radius) * this._invCellSize);
    const minCz = Math.floor((wz - radius) * this._invCellSize);
    const maxCz = Math.floor((wz + radius) * this._invCellSize);

    const stamp = this._nextQueryStamp();
    let bestHit = null;
    let bestScore = Infinity;

    for (let cz = minCz; cz <= maxCz; cz += 1) {
      for (let cx = minCx; cx <= maxCx; cx += 1) {
        const bucket = this._floorCells.get(makeCellKey(cx, cz));
        if (!bucket) continue;
        for (let i = 0; i < bucket.length; i += 1) {
          const rec = bucket[i];
          if (rec.stamp === stamp) continue;
          rec.stamp = stamp;

          const span = rec.span;
          if (span.domainId !== domainId) continue;
          if ((span.flags & SurfaceFlags.WALKABLE) === 0) continue;

          const sample = sampleBuildingFloorSpanAtWorldXZ(span, wx, wz, Math.min(0.08, radius * 0.25));
          if (!sample) continue;
          if (sample.normal.y < minGroundNormalY) continue;

          const deltaY = sample.surfaceY - feetY;
          if (deltaY > maxStepUp + 1e-5 || deltaY < -maxSnapDown - 1e-5) continue;

          // Verify overhead headroom at target surfaceY so an actor never snaps into a low ceiling
          const headProbe = { x: wx, y: sample.surfaceY + 0.04, z: wz };
          if (
            this.testCapsuleOverlap(
              headProbe,
              { radius: Math.max(0.08, radius * 0.6), height: Math.max(0.5, height - 0.08), skin: 0.01 },
              BuildingCollisionLayer.STATIC_WALL
            )
          ) {
            continue;
          }

          const isCurrentFloor = span.floorId === currentFloorId;
          const isStairs = (span.flags & SurfaceFlags.STAIRS) !== 0;
          // Prefer stairs when actively bridging floors, and prefer currentFloorId over cross-floor snaps
          const floorPenalty = isCurrentFloor ? 0 : isStairs ? 0.015 : 0.09;
          const score = Math.abs(deltaY) + floorPenalty;

          if (score < bestScore) {
            bestScore = score;
            bestHit = {
              spanId: span.id,
              domainId: span.domainId,
              floorId: span.floorId,
              roomId: span.roomId,
              ownerId: span.ownerId,
              surfaceY: round6(sample.surfaceY),
              normal: sample.normal,
              flags: span.flags,
              deltaY: round6(deltaY),
              revision: span.revision,
              isCurrentFloor,
            };
          }
        }
      }
    }

    return bestHit;
  }

  /**
   * Full kinematic Capsule Sweep & Slide + Corner Crease + Step-Up + Multi-Floor Ground Resolution
   * (Audit Plan 2.2.4 compliant).
   */
  moveCapsule(actorState, delta, options = {}) {
    const capsule = actorState.capsule || STANDARD_CHARACTER_CAPSULE;
    const skin = Math.max(0.002, Number(capsule.skin ?? 0.015));
    const layerMask = options.layerMask ?? actorState.layerMask ?? BuildingCollisionLayer.DEFAULT_SOLID;
    const maxStepUp = Number(options.maxStepUp ?? 0.38);
    const maxSnapDown = Number(options.maxSnapDown ?? 0.45);
    const domainId = Number.isInteger(actorState.domainId) ? actorState.domainId : SpatialDomainId.OVERWORLD;

    let posX = Number(actorState.position?.x ?? actorState.x ?? 0);
    let posY = Number(actorState.position?.y ?? actorState.y ?? 0);
    let posZ = Number(actorState.position?.z ?? actorState.z ?? 0);
    let currentFloorId = Number.isInteger(actorState.currentFloorId) ? actorState.currentFloorId : 0;

    // 1. Bounded initial depenetration if starting overlapping
    for (let dep = 0; dep < 4; dep += 1) {
      const overlaps = this.queryCapsuleOverlaps({ x: posX, y: posY, z: posZ }, capsule, layerMask);
      if (overlaps.length === 0) break;
      let deepest = overlaps[0];
      for (let k = 1; k < overlaps.length; k += 1) {
        if (overlaps[k].penetrationDepth > deepest.penetrationDepth) deepest = overlaps[k];
      }
      const pushDist = deepest.penetrationDepth + skin;
      posX += deepest.normal.x * pushDist;
      posY += Math.max(0, deepest.normal.y * pushDist);
      posZ += deepest.normal.z * pushDist;
    }

    let remX = Number(delta.x) || 0;
    let remY = Number(delta.y) || 0;
    let remZ = Number(delta.z) || 0;
    const contactNormals = [];
    const contacts = [];

    // 2. Up to 4 continuous sweep-and-slide iterations
    for (let iter = 0; iter < 4; iter += 1) {
      const remLenSq = remX * remX + remY * remY + remZ * remZ;
      if (remLenSq < 1e-10) break;
      const remLen = Math.sqrt(remLenSq);

      const hit = this.sweepCapsule(
        { x: posX, y: posY, z: posZ },
        capsule,
        { x: remX, y: remY, z: remZ },
        layerMask
      );

      if (!hit) {
        posX += remX;
        posY += remY;
        posZ += remZ;
        remX = 0;
        remY = 0;
        remZ = 0;
        break;
      }

      if (hit.startedPenetrating) {
        posX += hit.normal.x * skin;
        posZ += hit.normal.z * skin;
      } else {
        const safeT = Math.max(0, hit.toi - skin / remLen);
        posX += remX * safeT;
        posY += remY * safeT;
        posZ += remZ * safeT;
        const left = 1 - safeT;
        remX *= left;
        remY *= left;
        remZ *= left;
      }

      contacts.push(hit);

      // Step-up attempt over low thresholds/steps (never over walls/doors/furniture)
      if (maxStepUp > 0 && Math.abs(hit.normal.y) < 0.45) {
        const upHit = this.sweepCapsule(
          { x: posX, y: posY, z: posZ },
          capsule,
          { x: 0, y: maxStepUp, z: 0 },
          layerMask
        );
        const stepLift = upHit ? Math.max(0, upHit.toi * maxStepUp - skin) : maxStepUp;
        if (stepLift > 0.04) {
          const raisedPos = { x: posX, y: posY + stepLift, z: posZ };
          const fwdHit = this.sweepCapsule(raisedPos, capsule, { x: remX, y: 0, z: remZ }, layerMask);
          const fwdFrac = fwdHit ? Math.max(0, fwdHit.toi - skin / Math.max(0.01, Math.hypot(remX, remZ))) : 1;
          if (fwdFrac > 0.25) {
            const steppedX = raisedPos.x + remX * fwdFrac;
            const steppedZ = raisedPos.z + remZ * fwdFrac;
            const sup = this.querySupport({
              x: steppedX,
              z: steppedZ,
              feetY: posY,
              radius: capsule.radius,
              height: capsule.height,
              currentFloorId,
              domainId,
              maxStepUp,
              maxSnapDown,
              locomotion: 'walk',
            });
            if (sup && sup.surfaceY >= posY - 0.02 && sup.surfaceY <= posY + maxStepUp + 0.02) {
              if (!this.testCapsuleOverlap({ x: steppedX, y: sup.surfaceY + 0.005, z: steppedZ }, capsule, layerMask)) {
                posX = steppedX;
                posY = sup.surfaceY;
                posZ = steppedZ;
                currentFloorId = sup.floorId;
                remX *= 1 - fwdFrac;
                remZ *= 1 - fwdFrac;
                continue;
              }
            }
          }
        }
      }

      const n = hit.normal;
      contactNormals.push(n);

      const inward = remX * n.x + remY * n.y + remZ * n.z;
      if (inward < 0) {
        remX -= n.x * inward;
        remY -= n.y * inward;
        remZ -= n.z * inward;
      }

      // Two-wall corner crease constraint; three-plane enclosure stops cleanly
      if (contactNormals.length === 2) {
        const n1 = contactNormals[0];
        const n2 = contactNormals[1];
        if (remX * n1.x + remY * n1.y + remZ * n1.z < -1e-6) {
          const cx = n1.y * n2.z - n1.z * n2.y;
          const cy = n1.z * n2.x - n1.x * n2.z;
          const cz = n1.x * n2.y - n1.y * n2.x;
          const cLen = Math.hypot(cx, cy, cz);
          if (cLen < 1e-4) {
            remX = 0; remY = 0; remZ = 0;
            break;
          }
          const ux = cx / cLen;
          const uy = cy / cLen;
          const uz = cz / cLen;
          const along = remX * ux + remY * uy + remZ * uz;
          remX = ux * along;
          remY = uy * along;
          remZ = uz * along;
        }
      } else if (contactNormals.length >= 3) {
        remX = 0;
        remY = 0;
        remZ = 0;
        break;
      }
    }

    // 3. Multi-story ground & stair support resolution
    let support = null;
    if (options.resolveGround !== false) {
      support = this.querySupport({
        x: posX,
        z: posZ,
        feetY: posY,
        radius: capsule.radius,
        height: capsule.height,
        currentFloorId,
        domainId,
        maxStepUp,
        maxSnapDown,
        locomotion: 'walk',
      });
      if (support) {
        const candidatePos = { x: posX, y: support.surfaceY, z: posZ };
        if (!this.testCapsuleOverlap(candidatePos, capsule, layerMask)) {
          posY = support.surfaceY;
          currentFloorId = support.floorId;
        }
      }
    }

    return {
      position: { x: round6(posX), y: round6(posY), z: round6(posZ) },
      currentFloorId,
      support,
      contacts,
      collided: contacts.length > 0,
    };
  }

  /**
   * Raycast across all registered colliders in the 8m spatial hash.
   * Implements Spatial.d.ts SpatialWorldQuery.raycast.
   */
  raycast(origin, direction, maxDistance, layerMask = BuildingCollisionLayer.ALL) {
    const dLen = Math.hypot(direction.x, direction.y, direction.z);
    if (dLen < 1e-12 || !(maxDistance >= 0)) return null;
    const unitDir = { x: direction.x / dLen, y: direction.y / dLen, z: direction.z / dLen };
    const end = {
      x: origin.x + unitDir.x * maxDistance,
      y: origin.y + unitDir.y * maxDistance,
      z: origin.z + unitDir.z * maxDistance,
    };
    const bounds = {
      min: {
        x: Math.min(origin.x, end.x) - 0.02,
        y: Math.min(origin.y, end.y) - 0.02,
        z: Math.min(origin.z, end.z) - 0.02,
      },
      max: {
        x: Math.max(origin.x, end.x) + 0.02,
        y: Math.max(origin.y, end.y) + 0.02,
        z: Math.max(origin.z, end.z) + 0.02,
      },
    };

    const candidates = this._queryColliderRecordsInAabb(bounds, layerMask, false);
    let best = null;
    for (let i = 0; i < candidates.length; i += 1) {
      const rec = candidates[i];
      if (!rec.obb) continue;
      const hit = raycastAgainstObb(origin, unitDir, maxDistance, rec.obb);
      if (!hit) continue;
      if (!best || hit.distance < best.distance) {
        best = {
          hit: true,
          distance: round6(hit.distance),
          point: {
            x: round6(hit.point.x),
            y: round6(hit.point.y),
            z: round6(hit.point.z),
          },
          normal: {
            x: round6(hit.normal.x),
            y: round6(hit.normal.y),
            z: round6(hit.normal.z),
          },
          colliderId: rec.collider.id,
          ownerId: rec.collider.ownerId,
          floorId: rec.collider.floorId,
          domainId: SpatialDomainId.OVERWORLD,
          surfaceFlags: SurfaceFlags.NONE,
          revision: rec.collider.revision,
        };
      }
    }
    return best;
  }

  /**
   * Implements Spatial.d.ts SpatialWorldQuery.hasLineOfSight.
   */
  hasLineOfSight(from, to, layerMask = BuildingCollisionLayer.DEFAULT_SOLID) {
    const dx = to.x - from.x;
    const dy = to.y - from.y;
    const dz = to.z - from.z;
    const dist = Math.hypot(dx, dy, dz);
    if (dist < 1e-6) return true;
    return this.raycast(from, { x: dx, y: dy, z: dz }, dist, layerMask) === null;
  }

  /**
   * Finds the RoomVolume containing worldPoint (with optional hysteresis margin in meters).
   */
  queryRoomAtPoint(worldPoint, hysteresisM = 0) {
    for (const rec of this._roomRecords.values()) {
      const obb = rec.room.bounds;
      const local = inverseRotateVec3ByQuat(
        {
          x: worldPoint.x - obb.center.x,
          y: worldPoint.y - obb.center.y,
          z: worldPoint.z - obb.center.z,
        },
        obb.orientation
      );
      const h = obb.halfExtents;
      if (
        Math.abs(local.x) <= h.x + hysteresisM &&
        Math.abs(local.y) <= h.y + hysteresisM &&
        Math.abs(local.z) <= h.z + hysteresisM
      ) {
        return rec.room;
      }
    }
    return null;
  }

  /**
   * Evaluates BG3-style RoomVolume cutaway visibility tags for CutawayController
   * (hiding active room roof + upper stories + camera-to-actor occluding walls)
   * WITHOUT altering, disabling, or weakening any physical collider in the registry.
   */
  evaluateCutaway(actorFeetPos, cameraPos = null, options = {}) {
    const hysteresisM = this._activeCutawayRooms.size > 0 ? Number(options.exitHysteresisM ?? 0.20) : 0;
    const probe = {
      x: actorFeetPos.x,
      y: actorFeetPos.y + 0.90,
      z: actorFeetPos.z,
    };
    const activeRoom = this.queryRoomAtPoint(probe, hysteresisM);
    this._activeCutawayRooms.clear();

    if (!activeRoom) {
      return {
        insideRoom: false,
        activeRoomId: null,
        activeFloorIndex: null,
        hiddenRoofIds: [],
        hiddenRoofTags: [],
        fadedWallIds: [],
        fadedWallTags: [],
        activeSolidColliderCount: this.colliderCount,
      };
    }

    this._activeCutawayRooms.add(activeRoom.roomId);
    const hiddenRoofIds = [...activeRoom.roofIds];
    const hiddenRoofTags = [...(activeRoom.roofTags || [])];
    const fadedWallIds = [];
    const fadedWallTags = [];

    // Hide stories strictly above activeRoom.floorId in the same building
    const bPayload = this.getBuilding(activeRoom.buildingId);
    if (bPayload) {
      for (const rm of bPayload.rooms) {
        if (rm.floorId > activeRoom.floorId) {
          this._activeCutawayRooms.add(rm.roomId);
          for (const rid of rm.roofIds) hiddenRoofIds.push(rid);
          for (const rtag of rm.roofTags || []) hiddenRoofTags.push(rtag);
          for (const wid of rm.wallIds) fadedWallIds.push(wid);
          for (const wtag of rm.wallTags || []) fadedWallTags.push(wtag);
        }
      }
    }

    // Sample camera-to-actor head/chest/feet sightlines to fade only truly occluding wall segments
    if (cameraPos) {
      const sampleHeights = [0.25, 1.05, 1.62];
      for (let i = 0; i < sampleHeights.length; i += 1) {
        const target = {
          x: actorFeetPos.x,
          y: actorFeetPos.y + sampleHeights[i],
          z: actorFeetPos.z,
        };
        const dir = {
          x: target.x - cameraPos.x,
          y: target.y - cameraPos.y,
          z: target.z - cameraPos.z,
        };
        const dist = Math.hypot(dir.x, dir.y, dir.z);
        if (dist > 0.1) {
          const hit = this.raycast(cameraPos, dir, dist - 0.15, BuildingCollisionLayer.STATIC_WALL);
          if (hit) {
            const colRec = this._colliderRecords.get(hit.colliderId);
            const wid = hashStringToPositiveInt(hit.colliderId);
            if (!fadedWallIds.includes(wid)) fadedWallIds.push(wid);
            if (colRec?.collider?.tag && !fadedWallTags.includes(colRec.collider.tag)) {
              fadedWallTags.push(colRec.collider.tag);
            }
          }
        }
      }
    }

    return {
      insideRoom: true,
      activeRoomId: activeRoom.roomId,
      activeFloorIndex: activeRoom.floorId,
      hiddenRoofIds,
      hiddenRoofTags,
      fadedWallIds,
      fadedWallTags,
      activeSolidColliderCount: this.colliderCount,
    };
  }

  clear() {
    this._buildings.clear();
    this._colliderRecords.clear();
    this._colliderCells.clear();
    this._floorRecords.clear();
    this._floorCells.clear();
    this._roomRecords.clear();
    this._portalIndex.clear();
    this._activeCutawayRooms.clear();
    this._bumpRevision();
  }

  dispose() {
    this.clear();
  }
}

export default BuildingPhysicsRegistry;
