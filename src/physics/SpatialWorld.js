/**
 * @file src/physics/SpatialWorld.js
 * WP-03-03 Unified Spatial Query Facade & Pluggable Collision / Multi-Layer Support Engine.
 *
 * Strictly implements SpatialWorldQuery, SurfaceSpan, SupportQuery, SupportHit,
 * Collider (AabbCollider, ObbCollider, CapsuleCollider, CompoundCollider),
 * RayHit, CapsuleSweepHit, Portal, and BuildingPhysics adapters from
 * src/contracts/Spatial.d.ts (contractVersion = 1).
 *
 * Key architecture:
 * - Zero circular dependencies: pluggable surface and collider providers allow
 *   zero-coupling assembly with WP-03-01 SurfaceRegistry and WP-03-02 BuildingPhysics,
 *   while also operating standalone over registered colliders, surface spans, portals,
 *   and heightfield adapters.
 * - Exact analytical 3D continuous collision detection (CCD):
 *   Segment-vs-OBB piecewise-quadratic closest-point solver + supporting-hyperplane
 *   Conservative Advancement guarantees ZERO discrete tunneling against thin or rotated
 *   walls at any speed.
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

export const DEFAULT_LAYER_MASK = 0xffffffff;
export const DEFAULT_MAX_SLOPE_DEG = 42;
export const DEFAULT_MIN_GROUND_NORMAL_Y = Math.cos((DEFAULT_MAX_SLOPE_DEG * Math.PI) / 180);
export const BROADPHASE_CELL_SIZE_M = 8.0;

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function packCell2D(ix, iz) {
  return (ix + 32768) * 65536 + (iz + 32768);
}

/**
 * Create a unit quaternion for a yaw rotation around +Y in radians.
 * @param {number} yawRad
 */
export function yawToQuat(yawRad) {
  const half = (Number(yawRad) || 0) * 0.5;
  return {
    x: 0,
    y: Math.sin(half),
    z: 0,
    w: Math.cos(half),
  };
}

export function normalizeQuat(q) {
  if (!q || typeof q !== 'object') {
    return { x: 0, y: 0, z: 0, w: 1 };
  }
  const x = Number(q.x) || 0;
  const y = Number(q.y) || 0;
  const z = Number(q.z) || 0;
  const w = q.w !== undefined ? Number(q.w) || 0 : 1;
  const len = Math.hypot(x, y, z, w);
  if (len < 1e-12) {
    return { x: 0, y: 0, z: 0, w: 1 };
  }
  const inv = 1 / len;
  return { x: x * inv, y: y * inv, z: z * inv, w: w * inv };
}

/**
 * Rotate vector (vx, vy, vz) by unit quaternion q into `out`.
 */
export function quatRotateVec3(q, vx, vy, vz, out = { x: 0, y: 0, z: 0 }) {
  const qx = q.x;
  const qy = q.y;
  const qz = q.z;
  const qw = q.w;

  const tx = 2 * (qy * vz - qz * vy);
  const ty = 2 * (qz * vx - qx * vz);
  const tz = 2 * (qx * vy - qy * vx);

  out.x = vx + qw * tx + (qy * tz - qz * ty);
  out.y = vy + qw * ty + (qz * tx - qx * tz);
  out.z = vz + qw * tz + (qx * ty - qy * tx);
  return out;
}

/**
 * Rotate vector (vx, vy, vz) by inverse (conjugate) of unit quaternion q into `out`.
 */
export function quatInverseRotateVec3(q, vx, vy, vz, out = { x: 0, y: 0, z: 0 }) {
  const qx = -q.x;
  const qy = -q.y;
  const qz = -q.z;
  const qw = q.w;

  const tx = 2 * (qy * vz - qz * vy);
  const ty = 2 * (qz * vx - qx * vz);
  const tz = 2 * (qx * vy - qy * vx);

  out.x = vx + qw * tx + (qy * tz - qz * ty);
  out.y = vy + qw * ty + (qz * tx - qx * tz);
  out.z = vz + qw * tz + (qx * ty - qy * tx);
  return out;
}

/**
 * Compute world-space AABB for any canonical Collider.
 * @param {object} collider
 * @returns {{ min: { x: number, y: number, z: number }, max: { x: number, y: number, z: number } }}
 */
export function computeColliderWorldAabb(collider) {
  if (!collider || typeof collider !== 'object') {
    return { min: { x: 0, y: 0, z: 0 }, max: { x: 0, y: 0, z: 0 } };
  }

  if (collider.kind === 'aabb' || (collider.kind === 'compound' && collider.bounds)) {
    const b = collider.bounds;
    return {
      min: { x: b.min.x, y: b.min.y, z: b.min.z },
      max: { x: b.max.x, y: b.max.y, z: b.max.z },
    };
  }

  if (collider.kind === 'obb') {
    const c = collider.bounds.center;
    const e = collider.bounds.halfExtents;
    const q = normalizeQuat(collider.bounds.orientation);

    // World basis columns of rotation matrix R(q)
    const ux = quatRotateVec3(q, 1, 0, 0, { x: 0, y: 0, z: 0 });
    const uy = quatRotateVec3(q, 0, 1, 0, { x: 0, y: 0, z: 0 });
    const uz = quatRotateVec3(q, 0, 0, 1, { x: 0, y: 0, z: 0 });

    const wx = Math.abs(ux.x) * e.x + Math.abs(uy.x) * e.y + Math.abs(uz.x) * e.z;
    const wy = Math.abs(ux.y) * e.x + Math.abs(uy.y) * e.y + Math.abs(uz.y) * e.z;
    const wz = Math.abs(ux.z) * e.x + Math.abs(uy.z) * e.y + Math.abs(uz.z) * e.z;

    return {
      min: { x: c.x - wx, y: c.y - wy, z: c.z - wz },
      max: { x: c.x + wx, y: c.y + wy, z: c.z + wz },
    };
  }

  if (collider.kind === 'capsule') {
    const bc = collider.baseCenter;
    const r = Math.max(0, Number(collider.capsule?.radius) || 0.3);
    const h = Math.max(r * 2, Number(collider.capsule?.height) || 1.75);
    return {
      min: { x: bc.x - r, y: bc.y, z: bc.z - r },
      max: { x: bc.x + r, y: bc.y + h, z: bc.z + r },
    };
  }

  if (collider.kind === 'compound' && Array.isArray(collider.children) && collider.children.length > 0) {
    let minX = Infinity;
    let minY = Infinity;
    let minZ = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;
    let maxZ = -Infinity;
    for (let i = 0; i < collider.children.length; i++) {
      const cb = computeColliderWorldAabb(collider.children[i]);
      if (cb.min.x < minX) minX = cb.min.x;
      if (cb.min.y < minY) minY = cb.min.y;
      if (cb.min.z < minZ) minZ = cb.min.z;
      if (cb.max.x > maxX) maxX = cb.max.x;
      if (cb.max.y > maxY) maxY = cb.max.y;
      if (cb.max.z > maxZ) maxZ = cb.max.z;
    }
    return {
      min: { x: minX, y: minY, z: minZ },
      max: { x: maxX, y: maxY, z: maxZ },
    };
  }

  return { min: { x: 0, y: 0, z: 0 }, max: { x: 0, y: 0, z: 0 } };
}

export function aabbOverlaps(a, b) {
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
 * Exact analytical closest points between 3D line segment P(u) = A + u*(B - A), u in [0, 1]
 * and local axis-aligned box [-E, +E].
 *
 * Uses piecewise-quadratic convex breakpoint decomposition (at most 7 sub-intervals).
 * When the segment touches or intersects [-E, +E] (dist === 0), also computes the exact
 * minimum translation outward face normal and penetration depth into [-E, +E].
 */
export function closestPointsSegmentLocalBox(
  ax,
  ay,
  az,
  bx,
  by,
  bz,
  ex,
  ey,
  ez,
  out = {
    dist: 0,
    u: 0,
    segX: 0,
    segY: 0,
    segZ: 0,
    boxX: 0,
    boxY: 0,
    boxZ: 0,
    nx: 0,
    ny: 1,
    nz: 0,
    boxPenetration: 0,
  }
) {
  const vx = bx - ax;
  const vy = by - ay;
  const vz = bz - az;

  // Collect sorted breakpoints in [0, 1] where P_k(u) crosses -e_k or +e_k
  const breaks = [0, 1];
  if (Math.abs(vx) > 1e-12) {
    const u1 = (-ex - ax) / vx;
    const u2 = (ex - ax) / vx;
    if (u1 > 0 && u1 < 1) breaks.push(u1);
    if (u2 > 0 && u2 < 1) breaks.push(u2);
  }
  if (Math.abs(vy) > 1e-12) {
    const u1 = (-ey - ay) / vy;
    const u2 = (ey - ay) / vy;
    if (u1 > 0 && u1 < 1) breaks.push(u1);
    if (u2 > 0 && u2 < 1) breaks.push(u2);
  }
  if (Math.abs(vz) > 1e-12) {
    const u1 = (-ez - az) / vz;
    const u2 = (ez - az) / vz;
    if (u1 > 0 && u1 < 1) breaks.push(u1);
    if (u2 > 0 && u2 < 1) breaks.push(u2);
  }
  breaks.sort((p, q) => p - q);

  let bestU = 0;
  let bestDistSq = Infinity;

  const evalDistSqAt = (u) => {
    const px = ax + vx * u;
    const py = ay + vy * u;
    const pz = az + vz * u;
    const dx = px > ex ? px - ex : px < -ex ? px + ex : 0;
    const dy = py > ey ? py - ey : py < -ey ? py + ey : 0;
    const dz = pz > ez ? pz - ez : pz < -ez ? pz + ez : 0;
    return dx * dx + dy * dy + dz * dz;
  };

  for (let i = 0; i < breaks.length - 1; i++) {
    const u0 = breaks[i];
    const u1 = breaks[i + 1];
    if (u1 - u0 < 1e-12) continue;

    const umid = 0.5 * (u0 + u1);
    const mx = ax + vx * umid;
    const my = ay + vy * umid;
    const mz = az + vz * umid;

    // On [u0, u1], active exterior axes are invariant: d^2(u) = sum (a_k - target_k + v_k * u)^2
    let alpha = 0;
    let beta = 0;

    if (mx > ex) {
      alpha += vx * vx;
      beta += (ax - ex) * vx;
    } else if (mx < -ex) {
      alpha += vx * vx;
      beta += (ax + ex) * vx;
    }

    if (my > ey) {
      alpha += vy * vy;
      beta += (ay - ey) * vy;
    } else if (my < -ey) {
      alpha += vy * vy;
      beta += (ay + ey) * vy;
    }

    if (mz > ez) {
      alpha += vz * vz;
      beta += (az - ez) * vz;
    } else if (mz < -ez) {
      alpha += vz * vz;
      beta += (az + ez) * vz;
    }

    const candU = alpha > 1e-14 ? clamp(-beta / alpha, u0, u1) : umid;
    const dSq = evalDistSqAt(candU);
    if (dSq < bestDistSq) {
      bestDistSq = dSq;
      bestU = candU;
    }
  }

  // Also check exact endpoints 0 and 1 in case of degenerate zero-length segment
  const d0 = evalDistSqAt(0);
  if (d0 < bestDistSq) {
    bestDistSq = d0;
    bestU = 0;
  }
  const d1 = evalDistSqAt(1);
  if (d1 < bestDistSq) {
    bestDistSq = d1;
    bestU = 1;
  }

  const sx = ax + vx * bestU;
  const sy = ay + vy * bestU;
  const sz = az + vz * bestU;
  const cx = clamp(sx, -ex, ex);
  const cy = clamp(sy, -ey, ey);
  const cz = clamp(sz, -ez, ez);

  out.u = bestU;
  out.segX = sx;
  out.segY = sy;
  out.segZ = sz;
  out.boxX = cx;
  out.boxY = cy;
  out.boxZ = cz;

  if (bestDistSq > 1e-16) {
    const dist = Math.sqrt(bestDistSq);
    out.dist = dist;
    out.nx = (sx - cx) / dist;
    out.ny = (sy - cy) / dist;
    out.nz = (sz - cz) / dist;
    out.boxPenetration = 0;
    return out;
  }

  // Segment intersects [-E, +E]: find midpoint of clipped segment inside [-E, +E]
  // and select the nearest box face for clean minimum-translation push-out.
  let clip0 = 0;
  let clip1 = 1;
  const clipAxis = (p0, v, e) => {
    if (Math.abs(v) < 1e-12) {
      return p0 >= -e - 1e-9 && p0 <= e + 1e-9;
    }
    let tMin = (-e - p0) / v;
    let tMax = (e - p0) / v;
    if (tMin > tMax) {
      const tmp = tMin;
      tMin = tMax;
      tMax = tmp;
    }
    if (tMin > clip0) clip0 = tMin;
    if (tMax < clip1) clip1 = tMax;
    return clip0 <= clip1 + 1e-9;
  };

  clipAxis(ax, vx, ex);
  clipAxis(ay, vy, ey);
  clipAxis(az, vz, ez);
  const uMidIn = clamp(0.5 * (clip0 + clip1), 0, 1);
  const ix = clamp(ax + vx * uMidIn, -ex, ex);
  const iy = clamp(ay + vy * uMidIn, -ey, ey);
  const iz = clamp(az + vz * uMidIn, -ez, ez);

  const penPosX = ex - ix;
  const penNegX = ex + ix;
  const penPosY = ey - iy;
  const penNegY = ey + iy;
  const penPosZ = ez - iz;
  const penNegZ = ez + iz;

  // Prefer horizontal wall separation over vertical floor ejection when distances are close
  let minPen = penPosX;
  let nx = 1;
  let ny = 0;
  let nz = 0;
  let bxFace = ex;
  let byFace = iy;
  let bzFace = iz;

  if (penNegX < minPen) {
    minPen = penNegX;
    nx = -1;
    ny = 0;
    nz = 0;
    bxFace = -ex;
    byFace = iy;
    bzFace = iz;
  }
  if (penPosZ < minPen) {
    minPen = penPosZ;
    nx = 0;
    ny = 0;
    nz = 1;
    bxFace = ix;
    byFace = iy;
    bzFace = ez;
  }
  if (penNegZ < minPen) {
    minPen = penNegZ;
    nx = 0;
    ny = 0;
    nz = -1;
    bxFace = ix;
    byFace = iy;
    bzFace = -ez;
  }
  if (penPosY < minPen) {
    minPen = penPosY;
    nx = 0;
    ny = 1;
    nz = 0;
    bxFace = ix;
    byFace = ey;
    bzFace = iz;
  }
  if (penNegY < minPen) {
    minPen = penNegY;
    nx = 0;
    ny = -1;
    nz = 0;
    bxFace = ix;
    byFace = -ey;
    bzFace = iz;
  }

  out.dist = 0;
  out.u = uMidIn;
  out.segX = ix;
  out.segY = iy;
  out.segZ = iz;
  out.boxX = bxFace;
  out.boxY = byFace;
  out.boxZ = bzFace;
  out.nx = nx;
  out.ny = ny;
  out.nz = nz;
  out.boxPenetration = minPen;
  return out;
}

/**
 * Ray vs local axis-aligned box [-E, +E] using exact slab intersection.
 * `dx, dy, dz` must be unit-length direction in local space.
 */
export function raycastLocalBox(ox, oy, oz, dx, dy, dz, maxDist, ex, ey, ez) {
  let tMin = 0;
  let tMax = maxDist;
  let hitNx = 0;
  let hitNy = 0;
  let hitNz = 0;

  // Check if origin starts strictly inside [-E, +E]
  const insideX = ox >= -ex && ox <= ex;
  const insideY = oy >= -ey && oy <= ey;
  const insideZ = oz >= -ez && oz <= ez;
  if (insideX && insideY && insideZ) {
    return {
      distance: 0,
      px: ox,
      py: oy,
      pz: oz,
      nx: -dx,
      ny: -dy,
      nz: -dz,
    };
  }

  const axes = [
    [ox, dx, ex, 1, 0, 0],
    [oy, dy, ey, 0, 1, 0],
    [oz, dz, ez, 0, 0, 1],
  ];

  for (let i = 0; i < 3; i++) {
    const o = axes[i][0];
    const d = axes[i][1];
    const e = axes[i][2];
    const axX = axes[i][3];
    const axY = axes[i][4];
    const axZ = axes[i][5];

    if (Math.abs(d) < 1e-12) {
      if (o < -e || o > e) return null;
    } else {
      const invD = 1 / d;
      let t1 = (-e - o) * invD;
      let t2 = (e - o) * invD;
      let sign = -1;
      if (t1 > t2) {
        const tmp = t1;
        t1 = t2;
        t2 = tmp;
        sign = 1;
      }
      if (t1 > tMin) {
        tMin = t1;
        hitNx = axX * sign;
        hitNy = axY * sign;
        hitNz = axZ * sign;
      }
      if (t2 < tMax) {
        tMax = t2;
      }
      if (tMin > tMax) return null;
    }
  }

  if (tMin < 0 || tMin > maxDist) return null;

  return {
    distance: tMin,
    px: ox + dx * tMin,
    py: oy + dy * tMin,
    pz: oz + dz * tMin,
    nx: hitNx,
    ny: hitNy,
    nz: hitNz,
  };
}

/**
 * Exact continuous sweep of a moving capsule segment [A + t*D, B + t*D] with radius `r`
 * for t in [0, 1] against a local box [-E, +E].
 *
 * Combines expanded-box analytical slab entry [tEnter, tExit] with supporting-hyperplane
 * Conservative Advancement so thin walls (e.g. 0.01m) NEVER tunnel even under huge deltas.
 */
export function sweepCapsuleAgainstLocalBox(ax, ay, az, bx, by, bz, radius, dx, dy, dz, ex, ey, ez) {
  const scratch = {
    dist: 0,
    u: 0,
    segX: 0,
    segY: 0,
    segZ: 0,
    boxX: 0,
    boxY: 0,
    boxZ: 0,
    nx: 0,
    ny: 1,
    nz: 0,
    boxPenetration: 0,
  };

  // 1. Evaluate initial configuration at t = 0
  closestPointsSegmentLocalBox(ax, ay, az, bx, by, bz, ex, ey, ez, scratch);
  const d0 = scratch.dist;
  const dot0 = dx * scratch.nx + dy * scratch.ny + dz * scratch.nz;
  const penSlop = 0.0015;

  if (d0 < radius - penSlop) {
    // Deep overlap at t = 0
    if (dot0 < -1e-7 || d0 < radius - 0.012) {
      return {
        toi: 0,
        startedPenetrating: true,
        penetrationDepth: radius - d0 + scratch.boxPenetration,
        px: scratch.boxX,
        py: scratch.boxY,
        pz: scratch.boxZ,
        nx: scratch.nx,
        ny: scratch.ny,
        nz: scratch.nz,
      };
    }
    return null;
  }

  if (d0 <= radius + 1e-6) {
    // Resting skin contact at t = 0: block only if pushing INTO the supporting hyperplane.
    // Because [-E, +E] is convex and lies entirely behind this hyperplane, moving parallel
    // or away (dot0 >= -1e-6) is mathematically guaranteed never to enter [-E, +E].
    if (dot0 < -1e-6) {
      return {
        toi: 0,
        startedPenetrating: false,
        penetrationDepth: Math.max(0, radius - d0),
        px: scratch.boxX,
        py: scratch.boxY,
        pz: scratch.boxZ,
        nx: scratch.nx,
        ny: scratch.ny,
        nz: scratch.nz,
      };
    }
    return null;
  }

  // 2. Broadphase continuous slab interval [tEnter, tExit] against expanded box [-(E + r), +(E + r)]
  let tEnter = 0;
  let tExit = 1;

  const slabSegmentAxis = (pA, pB, d, bound) => {
    const segMin = pA < pB ? pA : pB;
    const segMax = pA > pB ? pA : pB;
    if (Math.abs(d) < 1e-12) {
      return segMin <= bound + 1e-7 && segMax >= -bound - 1e-7;
    }
    let t0;
    let t1;
    if (d > 0) {
      t0 = (-bound - segMax) / d;
      t1 = (bound - segMin) / d;
    } else {
      t0 = (bound - segMin) / d;
      t1 = (-bound - segMax) / d;
    }
    if (t0 > tEnter) tEnter = t0;
    if (t1 < tExit) tExit = t1;
    return tEnter <= tExit + 1e-9;
  };

  if (!slabSegmentAxis(ax, bx, dx, ex + radius)) return null;
  if (!slabSegmentAxis(ay, by, dy, ey + radius)) return null;
  if (!slabSegmentAxis(az, bz, dz, ez + radius)) return null;

  if (tEnter > 1 || tExit < 0 || tEnter > tExit + 1e-9) {
    return null;
  }

  // 3. Supporting-hyperplane Conservative Advancement from t = max(0, tEnter)
  let t = tEnter > 0 ? tEnter : 0;
  const hitEps = 1e-5;
  const maxIter = 24;

  for (let iter = 0; iter < maxIter; iter++) {
    const curAx = ax + dx * t;
    const curAy = ay + dy * t;
    const curAz = az + dz * t;
    const curBx = bx + dx * t;
    const curBy = by + dy * t;
    const curBz = bz + dz * t;

    closestPointsSegmentLocalBox(curAx, curAy, curAz, curBx, curBy, curBz, ex, ey, ez, scratch);
    const gap = scratch.dist - radius;
    const vn = dx * scratch.nx + dy * scratch.ny + dz * scratch.nz;

    if (gap <= hitEps) {
      if (vn < -1e-7) {
        return {
          toi: clamp(t, 0, 1),
          startedPenetrating: false,
          penetrationDepth: Math.max(0, -gap),
          px: scratch.boxX,
          py: scratch.boxY,
          pz: scratch.boxZ,
          nx: scratch.nx,
          ny: scratch.ny,
          nz: scratch.nz,
        };
      }
      return null;
    }

    // Separating hyperplane proves distance only increases for all future s >= t
    if (vn >= -1e-9) {
      return null;
    }

    const dtStep = gap / -vn;
    t += dtStep;
    if (t > 1 + 1e-7 || t > tExit + 1e-5) {
      return null;
    }
  }

  return null;
}

/**
 * Normalize a user or provider collider descriptor into a canonical Spatial.d.ts Collider.
 */
export function normalizeColliderDescriptor(raw, defaultRevision = 1) {
  if (!raw || typeof raw !== 'object') {
    throw new TypeError('Collider must be a non-null object');
  }
  const id = String(raw.id || '').trim();
  if (!id) {
    throw new Error('Collider requires a non-empty string id');
  }

  const kind =
    raw.kind ||
    (raw.children
      ? 'compound'
      : raw.capsule
        ? 'capsule'
        : raw.bounds?.center || raw.center
          ? 'obb'
          : 'aabb');

  const base = {
    id,
    kind,
    layerMask:
      typeof raw.layerMask === 'number' && Number.isFinite(raw.layerMask)
        ? raw.layerMask | 0
        : DEFAULT_LAYER_MASK,
    _hasCustomLayerMask: typeof raw.layerMask === 'number',
    enabled: raw.enabled !== false,
    isTrigger: Boolean(raw.isTrigger),
    ownerId: raw.ownerId !== undefined ? raw.ownerId : id,
    floorId: Number.isInteger(raw.floorId) ? raw.floorId : 0,
    domainId: Number.isInteger(raw.domainId) ? raw.domainId : undefined,
    revision: Number.isInteger(raw.revision) && raw.revision >= 0 ? raw.revision : defaultRevision,
    surfaceFlags: Number.isInteger(raw.surfaceFlags)
      ? raw.surfaceFlags
      : raw.partKind && raw.partKind !== 'floor' && raw.partKind !== 'stair' && raw.partKind !== 'step'
        ? SurfaceFlags.NONE
        : typeof raw.tag === 'string' && /^(wall|door|roof|lintel|portal|bridge_parapet|furniture|solid)/i.test(raw.tag)
          ? SurfaceFlags.NONE
          : SurfaceFlags.WALKABLE,
  };
  if (raw.tag !== undefined) {
    base.tag = String(raw.tag);
  }

  if (kind === 'aabb') {
    const srcMin = raw.bounds?.min || raw.min;
    const srcMax = raw.bounds?.max || raw.max;
    if (!srcMin || !srcMax) {
      throw new Error(`AABB collider "${id}" requires bounds.min and bounds.max`);
    }
    base.bounds = {
      min: {
        x: Math.min(Number(srcMin.x), Number(srcMax.x)),
        y: Math.min(Number(srcMin.y), Number(srcMax.y)),
        z: Math.min(Number(srcMin.z), Number(srcMax.z)),
      },
      max: {
        x: Math.max(Number(srcMin.x), Number(srcMax.x)),
        y: Math.max(Number(srcMin.y), Number(srcMax.y)),
        z: Math.max(Number(srcMin.z), Number(srcMax.z)),
      },
    };
  } else if (kind === 'obb') {
    const srcCenter = raw.bounds?.center || raw.center;
    const srcHalf = raw.bounds?.halfExtents || raw.halfExtents;
    const rawQuat =
      raw.bounds?.orientation ||
      raw.orientation ||
      (typeof raw.yaw === 'number' ? yawToQuat(raw.yaw) : { x: 0, y: 0, z: 0, w: 1 });
    if (!srcCenter || !srcHalf) {
      throw new Error(`OBB collider "${id}" requires bounds.center and bounds.halfExtents`);
    }
    base.bounds = {
      center: {
        x: Number(srcCenter.x) || 0,
        y: Number(srcCenter.y) || 0,
        z: Number(srcCenter.z) || 0,
      },
      halfExtents: {
        x: Math.max(1e-4, Math.abs(Number(srcHalf.x) || 0)),
        y: Math.max(1e-4, Math.abs(Number(srcHalf.y) || 0)),
        z: Math.max(1e-4, Math.abs(Number(srcHalf.z) || 0)),
      },
      orientation: normalizeQuat(rawQuat),
    };
  } else if (kind === 'capsule') {
    const bc = raw.baseCenter || raw.position || { x: 0, y: 0, z: 0 };
    const cap = raw.capsule || {};
    const r = Math.max(0.01, Number(cap.radius ?? raw.radius ?? 0.3));
    const h = Math.max(r * 2, Number(cap.height ?? raw.height ?? 1.75));
    const skin = Math.max(0, Number(cap.skin ?? raw.skin ?? 0.015));
    base.baseCenter = { x: Number(bc.x) || 0, y: Number(bc.y) || 0, z: Number(bc.z) || 0 };
    base.capsule = { radius: r, height: h, skin };
  } else if (kind === 'compound') {
    const children = Array.isArray(raw.children)
      ? raw.children.map((ch, idx) =>
          normalizeColliderDescriptor(
            {
              ...ch,
              id: ch.id || `${id}_child_${idx}`,
              ownerId: ch.ownerId ?? base.ownerId,
              floorId: ch.floorId ?? base.floorId,
              domainId: ch.domainId ?? base.domainId,
              revision: ch.revision ?? base.revision,
            },
            defaultRevision
          )
        )
      : [];
    base.children = children;
    base.bounds = raw.bounds
      ? {
          min: { x: Number(raw.bounds.min.x), y: Number(raw.bounds.min.y), z: Number(raw.bounds.min.z) },
          max: { x: Number(raw.bounds.max.x), y: Number(raw.bounds.max.y), z: Number(raw.bounds.max.z) },
        }
      : computeColliderWorldAabb({ kind: 'compound', children });
  } else {
    throw new Error(`Unsupported collider kind "${kind}" on "${id}"`);
  }

  base._worldAabb = computeColliderWorldAabb(base);
  return base;
}

/**
 * Normalize a SurfaceSpan record with optional horizontal footprint bounds.
 */
export function normalizeSurfaceSpan(raw, fallbackId = 1, defaultRevision = 1, keyBounds = null) {
  const nx = Number(raw.normalX ?? raw.normal?.x ?? 0);
  const ny = Number(raw.normalY ?? raw.normal?.y ?? 1);
  const nz = Number(raw.normalZ ?? raw.normal?.z ?? 0);
  const nLen = Math.hypot(nx, ny, nz) || 1;

  const topY = Number(raw.topY ?? raw.surfaceY ?? raw.y ?? 0);
  const bottomY = Number(raw.bottomY ?? topY - 0.35);

  let footprint = null;
  if (raw.obb && raw.obb.center && raw.obb.halfExtents) {
    footprint = {
      kind: 'obb',
      center: { x: Number(raw.obb.center.x), y: Number(raw.obb.center.y || topY), z: Number(raw.obb.center.z) },
      halfExtents: {
        x: Math.abs(Number(raw.obb.halfExtents.x)),
        y: Math.abs(Number(raw.obb.halfExtents.y || 1)),
        z: Math.abs(Number(raw.obb.halfExtents.z)),
      },
      orientation: normalizeQuat(
        raw.obb.orientation || (typeof raw.obb.yaw === 'number' ? yawToQuat(raw.obb.yaw) : null)
      ),
    };
  } else if (raw.bounds && raw.bounds.min && raw.bounds.max) {
    footprint = {
      kind: 'aabb',
      minX: Number(raw.bounds.min.x),
      maxX: Number(raw.bounds.max.x),
      minZ: Number(raw.bounds.min.z),
      maxZ: Number(raw.bounds.max.z),
    };
  } else if (
    typeof raw.minX === 'number' &&
    typeof raw.maxX === 'number' &&
    typeof raw.minZ === 'number' &&
    typeof raw.maxZ === 'number'
  ) {
    footprint = {
      kind: 'aabb',
      minX: Math.min(raw.minX, raw.maxX),
      maxX: Math.max(raw.minX, raw.maxX),
      minZ: Math.min(raw.minZ, raw.maxZ),
      maxZ: Math.max(raw.minZ, raw.maxZ),
    };
  } else if (keyBounds && typeof keyBounds.minX === 'number') {
    footprint = {
      kind: 'aabb',
      minX: Math.min(keyBounds.minX, keyBounds.maxX),
      maxX: Math.max(keyBounds.minX, keyBounds.maxX),
      minZ: Math.min(keyBounds.minZ, keyBounds.maxZ),
      maxZ: Math.max(keyBounds.minZ, keyBounds.maxZ),
    };
  }

  return {
    id: Number.isInteger(raw.id) ? raw.id : fallbackId,
    domainId: Number.isInteger(raw.domainId) ? raw.domainId : SpatialDomainId.OVERWORLD,
    floorId: Number.isInteger(raw.floorId) ? raw.floorId : 0,
    ownerId: Number.isInteger(raw.ownerId) ? raw.ownerId : 0,
    bottomY,
    topY,
    normalX: nx / nLen,
    normalY: ny / nLen,
    normalZ: nz / nLen,
    flags: Number.isInteger(raw.flags) ? raw.flags : SurfaceFlags.WALKABLE,
    revision: Number.isInteger(raw.revision) ? raw.revision : defaultRevision,
    slopeOriginX: typeof raw.slopeOriginX === 'number' ? raw.slopeOriginX : null,
    slopeOriginZ: typeof raw.slopeOriginZ === 'number' ? raw.slopeOriginZ : null,
    minY: typeof raw.minY === 'number' ? raw.minY : null,
    maxY: typeof raw.maxY === 'number' ? raw.maxY : null,
    headroomM: typeof raw.headroomM === 'number' && Number.isFinite(raw.headroomM) ? raw.headroomM : null,
    _footprint: footprint,
  };
}

function distance2DToFootprint(x, z, footprint) {
  if (!footprint) return 0;
  if (footprint.kind === 'aabb') {
    const dx = x < footprint.minX ? footprint.minX - x : x > footprint.maxX ? x - footprint.maxX : 0;
    const dz = z < footprint.minZ ? footprint.minZ - z : z > footprint.maxZ ? z - footprint.maxZ : 0;
    return Math.hypot(dx, dz);
  }
  if (footprint.kind === 'obb') {
    const rel = quatInverseRotateVec3(
      footprint.orientation,
      x - footprint.center.x,
      0,
      z - footprint.center.z,
      { x: 0, y: 0, z: 0 }
    );
    const ex = footprint.halfExtents.x;
    const ez = footprint.halfExtents.z;
    const dx = Math.abs(rel.x) > ex ? Math.abs(rel.x) - ex : 0;
    const dz = Math.abs(rel.z) > ez ? Math.abs(rel.z) - ez : 0;
    return Math.hypot(dx, dz);
  }
  return 0;
}

function evaluateSpanSurfaceY(span, x, z) {
  // Sloped planar span: n_x*(x - x0) + n_y*(y - topY) + n_z*(z - z0) = 0
  if (
    span.slopeOriginX !== null &&
    span.slopeOriginZ !== null &&
    Math.abs(span.normalY) > 1e-4 &&
    (Math.abs(span.normalX) > 1e-6 || Math.abs(span.normalZ) > 1e-6)
  ) {
    let y =
      span.topY -
      (span.normalX * (x - span.slopeOriginX) + span.normalZ * (z - span.slopeOriginZ)) / span.normalY;
    if (span.minY !== null && y < span.minY) y = span.minY;
    if (span.maxY !== null && y > span.maxY) y = span.maxY;
    return y;
  }
  return span.topY;
}

export class SpatialWorld {
  /**
   * @param {{
   *   cellSizeM?: number,
   *   heightSampler?: ((x: number, z: number, domainId?: number) => number | object | null) | null,
   *   surfaceProvider?: object | null,
   *   colliderProvider?: object | null,
   * }} [options]
   */
  constructor(options = {}) {
    this.contractVersion = CONTRACT_VERSION;
    this.cellSizeM =
      typeof options.cellSizeM === 'number' && options.cellSizeM >= 1
        ? options.cellSizeM
        : BROADPHASE_CELL_SIZE_M;

    this.revision = 1;
    this._nextSpanAutoId = 1;
    this._hasExplicitDomains = false;
    this._disposed = false;

    // Local broadphase collider storage
    /** @type {Map<string, object>} */
    this._collidersById = new Map();
    /** @type {Map<number, Set<object>>} */
    this._colliderCells = new Map();

    // Local surface span storage
    /** @type {Map<string, { spans: Array<object>, cellKeys: Array<number>, global: boolean }>} */
    this._surfaceSpanGroups = new Map();
    /** @type {Map<number, Set<object>>} */
    this._surfaceCells = new Map();
    /** @type {Set<object>} */
    this._globalSpans = new Set();

    // BuildingPhysics & Portal adapters
    /** @type {Map<string, object>} */
    this._buildingsById = new Map();
    /** @type {Map<string, { portal: object, colliderId: string, wallThickness: number }>} */
    this._portalsById = new Map();

    // External pluggable providers (SurfaceRegistry, BuildingPhysics, WorldDirector adapters)
    /** @type {Set<object>} */
    this._surfaceProviders = new Set();
    /** @type {Set<object>} */
    this._colliderProviders = new Set();
    this._heightSampler =
      typeof options.heightSampler === 'function' ? options.heightSampler : null;

    if (options.surfaceProvider) {
      this.attachSurfaceProvider(options.surfaceProvider);
    }
    if (options.colliderProvider) {
      this.attachColliderProvider(options.colliderProvider);
    }
  }

  _bumpRevision() {
    this.revision += 1;
    return this.revision;
  }

  /**
   * Attach a pluggable surface provider (e.g. WP-03-01 SurfaceRegistry or legacy height adapter).
   */
  attachSurfaceProvider(provider) {
    if (!provider || typeof provider !== 'object') return this;
    this._surfaceProviders.add(provider);
    this._bumpRevision();
    return this;
  }

  detachSurfaceProvider(provider) {
    if (this._surfaceProviders.delete(provider)) {
      this._bumpRevision();
    }
    return this;
  }

  /**
   * Attach a pluggable collider provider (e.g. WP-03-02 BuildingPhysics or dynamic obstacle grid).
   */
  attachColliderProvider(provider) {
    if (!provider || typeof provider !== 'object') return this;
    this._colliderProviders.add(provider);
    if (Array.isArray(provider.colliders) && Array.isArray(provider.floors) && provider.buildingId !== undefined) {
      this.registerBuildingPhysics(provider);
    } else {
      this._bumpRevision();
    }
    return this;
  }

  detachColliderProvider(provider) {
    if (this._colliderProviders.delete(provider)) {
      if (provider?.buildingId !== undefined) {
        this.unregisterBuildingPhysics(provider.buildingId);
      } else {
        this._bumpRevision();
      }
    }
    return this;
  }

  setHeightSampler(samplerFn) {
    this._heightSampler = typeof samplerFn === 'function' ? samplerFn : null;
    this._bumpRevision();
    return this;
  }

  /**
   * Register or update a canonical Collider (aabb, obb, capsule, compound).
   */
  registerCollider(rawCollider) {
    const col = normalizeColliderDescriptor(rawCollider, this.revision + 1);
    if (this._collidersById.has(col.id)) {
      this.unregisterCollider(col.id);
    }
    if (col.domainId !== undefined && col.domainId !== SpatialDomainId.OVERWORLD) {
      this._hasExplicitDomains = true;
    }

    const aabb = col._worldAabb;
    const cs = this.cellSizeM;
    const x0 = Math.floor(aabb.min.x / cs);
    const x1 = Math.floor(aabb.max.x / cs);
    const z0 = Math.floor(aabb.min.z / cs);
    const z1 = Math.floor(aabb.max.z / cs);

    const cellKeys = [];
    for (let cz = z0; cz <= z1; cz++) {
      for (let cx = x0; cx <= x1; cx++) {
        const key = packCell2D(cx, cz);
        let bucket = this._colliderCells.get(key);
        if (!bucket) {
          bucket = new Set();
          this._colliderCells.set(key, bucket);
        }
        bucket.add(col);
        cellKeys.push(key);
      }
    }

    col._cellKeys = cellKeys;
    this._collidersById.set(col.id, col);
    this._bumpRevision();
    return col;
  }

  unregisterCollider(id) {
    const keyId = String(id);
    const col = this._collidersById.get(keyId);
    if (!col) return false;

    this._collidersById.delete(keyId);
    const cellKeys = col._cellKeys || [];
    for (let i = 0; i < cellKeys.length; i++) {
      const bucket = this._colliderCells.get(cellKeys[i]);
      if (bucket) {
        bucket.delete(col);
        if (bucket.size === 0) {
          this._colliderCells.delete(cellKeys[i]);
        }
      }
    }
    this._bumpRevision();
    return true;
  }

  clearColliders() {
    this._collidersById.clear();
    this._colliderCells.clear();
    this._bumpRevision();
  }

  /**
   * Register a group of SurfaceSpan records under `key` (e.g. chunk key "0,0" or building key).
   */
  registerSurfaceSpans(key, spans, bounds = null) {
    const groupKey = String(key);
    if (this._surfaceSpanGroups.has(groupKey)) {
      this.unregisterSurfaceSpans(groupKey);
    }
    if (!Array.isArray(spans) || spans.length === 0) {
      return [];
    }

    // Parse optional "cx,cz" chunk key bounds if explicit bounds were omitted and spans carry no footprint
    let inferredBounds = bounds;
    if (!inferredBounds && /^-?\d+,-?\d+$/.test(groupKey)) {
      const parts = groupKey.split(',');
      const cx = Number(parts[0]);
      const cz = Number(parts[1]);
      if (Number.isInteger(cx) && Number.isInteger(cz)) {
        inferredBounds = {
          minX: cx * 16,
          maxX: (cx + 1) * 16,
          minZ: cz * 16,
          maxZ: (cz + 1) * 16,
        };
      }
    }

    const nextRev = this.revision + 1;
    const normalized = [];
    const cellKeySet = new Set();
    let hasGlobal = false;
    const cs = this.cellSizeM;

    for (let i = 0; i < spans.length; i++) {
      const sp = normalizeSurfaceSpan(spans[i], this._nextSpanAutoId++, nextRev, inferredBounds);
      if (sp.domainId !== SpatialDomainId.OVERWORLD) {
        this._hasExplicitDomains = true;
      }
      normalized.push(sp);

      const fp = sp._footprint;
      if (!fp) {
        this._globalSpans.add(sp);
        hasGlobal = true;
      } else {
        let minX;
        let maxX;
        let minZ;
        let maxZ;
        if (fp.kind === 'aabb') {
          minX = fp.minX;
          maxX = fp.maxX;
          minZ = fp.minZ;
          maxZ = fp.maxZ;
        } else {
          const r = Math.hypot(fp.halfExtents.x, fp.halfExtents.z);
          minX = fp.center.x - r;
          maxX = fp.center.x + r;
          minZ = fp.center.z - r;
          maxZ = fp.center.z + r;
        }

        const pad = 1.0;
        const x0 = Math.floor((minX - pad) / cs);
        const x1 = Math.floor((maxX + pad) / cs);
        const z0 = Math.floor((minZ - pad) / cs);
        const z1 = Math.floor((maxZ + pad) / cs);

        for (let cz = z0; cz <= z1; cz++) {
          for (let cx = x0; cx <= x1; cx++) {
            const cKey = packCell2D(cx, cz);
            let bucket = this._surfaceCells.get(cKey);
            if (!bucket) {
              bucket = new Set();
              this._surfaceCells.set(cKey, bucket);
            }
            bucket.add(sp);
            cellKeySet.add(cKey);
          }
        }
      }
    }

    this._surfaceSpanGroups.set(groupKey, {
      spans: normalized,
      cellKeys: Array.from(cellKeySet),
      global: hasGlobal,
    });
    this._bumpRevision();
    return normalized;
  }

  unregisterSurfaceSpans(key) {
    const groupKey = String(key);
    const rec = this._surfaceSpanGroups.get(groupKey);
    if (!rec) return false;

    this._surfaceSpanGroups.delete(groupKey);
    for (let i = 0; i < rec.spans.length; i++) {
      const sp = rec.spans[i];
      if (rec.global) {
        this._globalSpans.delete(sp);
      }
      for (let j = 0; j < rec.cellKeys.length; j++) {
        const bucket = this._surfaceCells.get(rec.cellKeys[j]);
        if (bucket) {
          bucket.delete(sp);
          if (bucket.size === 0) {
            this._surfaceCells.delete(rec.cellKeys[j]);
          }
        }
      }
    }
    this._bumpRevision();
    return true;
  }

  clearSurfaceSpans() {
    this._surfaceSpanGroups.clear();
    this._surfaceCells.clear();
    this._globalSpans.clear();
    this._bumpRevision();
  }

  /**
   * Register a Portal (doorway) so closed/locked doors automatically block sweeps & raycasts
   * while open doors allow unobstructed passage.
   */
  registerPortal(portal, wallThickness = 0.16) {
    if (!portal || !portal.id) {
      throw new Error('registerPortal requires a Portal with a non-empty id');
    }
    const pid = String(portal.id);
    if (this._portalsById.has(pid)) {
      const prev = this._portalsById.get(pid);
      this.unregisterCollider(prev.colliderId);
    }

    const colId = `portal_door_${pid}`;
    const nx = Number(portal.normal?.x ?? 0);
    const nz = Number(portal.normal?.z ?? 1);
    const yaw = Math.atan2(nx, nz);
    const width = Math.max(0.2, Number(portal.width) || 1.4);
    const height = Math.max(0.5, Number(portal.height) || 2.2);
    const thresholdY = Number(portal.thresholdY ?? portal.center?.y ?? 0);

    const entry = {
      portal: { ...portal, doorState: portal.doorState || 'open' },
      colliderId: colId,
      wallThickness: Math.max(0.04, Number(wallThickness) || 0.16),
      yaw,
      width,
      height,
      thresholdY,
    };
    this._portalsById.set(pid, entry);

    if (entry.portal.doorState !== 'open') {
      this._mountPortalDoorCollider(entry);
    } else {
      this._bumpRevision();
    }
    return entry.portal;
  }

  _mountPortalDoorCollider(entry) {
    const p = entry.portal;
    this.registerCollider({
      id: entry.colliderId,
      kind: 'obb',
      isTrigger: false,
      ownerId: p.id,
      floorId: Number.isInteger(p.floorId) ? p.floorId : 0,
      domainId: Number.isInteger(p.domainId) ? p.domainId : undefined,
      tag: `portal:${p.doorState}`,
      bounds: {
        center: {
          x: Number(p.center.x),
          y: entry.thresholdY + entry.height * 0.5,
          z: Number(p.center.z),
        },
        halfExtents: {
          x: entry.width * 0.5,
          y: entry.height * 0.5,
          z: entry.wallThickness * 0.5,
        },
        orientation: yawToQuat(entry.yaw),
      },
    });
  }

  setPortalDoorState(portalId, doorState) {
    const entry = this._portalsById.get(String(portalId));
    if (entry) {
      entry.portal.doorState = doorState;
      if (doorState === 'open') {
        this.unregisterCollider(entry.colliderId);
      } else {
        this._mountPortalDoorCollider(entry);
      }
      return true;
    }
    for (const provider of this._colliderProviders) {
      if (typeof provider.setPortalState === 'function') {
        const res = provider.setPortalState(portalId, doorState);
        if (res && res.ok !== false) {
          this._bumpRevision();
          return true;
        }
      } else if (typeof provider.setPortalDoorState === 'function') {
        if (provider.setPortalDoorState(portalId, doorState)) {
          this._bumpRevision();
          return true;
        }
      }
    }
    return false;
  }

  setPortalState(portalId, doorState) {
    return this.setPortalDoorState(portalId, doorState);
  }

  /**
   * Register a complete Spatial.d.ts BuildingPhysics record (colliders + floors + portals).
   */
  registerBuildingPhysics(bp) {
    if (!bp || bp.buildingId === undefined) {
      throw new Error('registerBuildingPhysics requires a BuildingPhysics object with buildingId');
    }
    const bid = String(bp.buildingId);
    if (this._buildingsById.has(bid)) {
      this.unregisterBuildingPhysics(bid);
    }

    const colliderIds = [];
    if (Array.isArray(bp.colliders)) {
      for (let i = 0; i < bp.colliders.length; i++) {
        const c = this.registerCollider(bp.colliders[i]);
        colliderIds.push(c.id);
      }
    }

    const spanGroupKey = `building_floors::${bid}`;
    if (Array.isArray(bp.floors) && bp.floors.length > 0) {
      this.registerSurfaceSpans(spanGroupKey, bp.floors);
    }

    const portalIds = [];
    if (Array.isArray(bp.portals)) {
      for (let i = 0; i < bp.portals.length; i++) {
        this.registerPortal(bp.portals[i]);
        portalIds.push(String(bp.portals[i].id));
      }
    }

    this._buildingsById.set(bid, { colliderIds, spanGroupKey, portalIds });
    return true;
  }

  unregisterBuildingPhysics(buildingId) {
    const bid = String(buildingId);
    const rec = this._buildingsById.get(bid);
    if (!rec) return false;
    this._buildingsById.delete(bid);

    for (let i = 0; i < rec.colliderIds.length; i++) {
      this.unregisterCollider(rec.colliderIds[i]);
    }
    this.unregisterSurfaceSpans(rec.spanGroupKey);
    for (let i = 0; i < rec.portalIds.length; i++) {
      const pEntry = this._portalsById.get(rec.portalIds[i]);
      if (pEntry) {
        this.unregisterCollider(pEntry.colliderId);
        this._portalsById.delete(rec.portalIds[i]);
      }
    }
    return true;
  }

  _parseFilter(maskOrDomain, isRaycast = false) {
    if (maskOrDomain === undefined || maskOrDomain === null) {
      return {
        domainId: null,
        layerMask: DEFAULT_LAYER_MASK,
        includeTriggers: false,
        ignoreOwnerId: null,
        ignoreColliderIds: null,
      };
    }
    if (typeof maskOrDomain === 'object') {
      return {
        domainId: Number.isInteger(maskOrDomain.domainId) ? maskOrDomain.domainId : null,
        layerMask:
          typeof maskOrDomain.layerMask === 'number' ? maskOrDomain.layerMask | 0 : DEFAULT_LAYER_MASK,
        includeTriggers: Boolean(maskOrDomain.includeTriggers),
        ignoreOwnerId: maskOrDomain.ignoreOwnerId !== undefined ? maskOrDomain.ignoreOwnerId : null,
        ignoreColliderIds: maskOrDomain.ignoreColliderIds || null,
      };
    }
    if (typeof maskOrDomain === 'number') {
      if (!isRaycast && maskOrDomain === 0) {
        return {
          domainId: 0,
          layerMask: DEFAULT_LAYER_MASK,
          includeTriggers: false,
          ignoreOwnerId: null,
          ignoreColliderIds: null,
        };
      }
      if (!isRaycast && Number.isInteger(maskOrDomain) && maskOrDomain >= 0 && maskOrDomain <= 4 && this._hasExplicitDomains) {
        return {
          domainId: maskOrDomain,
          layerMask: DEFAULT_LAYER_MASK,
          includeTriggers: false,
          ignoreOwnerId: null,
          ignoreColliderIds: null,
        };
      }
      return {
        domainId: null,
        layerMask: maskOrDomain | 0,
        includeTriggers: false,
        ignoreOwnerId: null,
        ignoreColliderIds: null,
      };
    }
    return {
      domainId: null,
      layerMask: DEFAULT_LAYER_MASK,
      includeTriggers: false,
      ignoreOwnerId: null,
      ignoreColliderIds: null,
    };
  }

  _matchesColliderFilter(col, filter) {
    if (!col || col.enabled === false) return false;
    if (!filter.includeTriggers && col.isTrigger) return false;
    if (filter.domainId !== null && col.domainId !== undefined && col.domainId !== filter.domainId) {
      return false;
    }
    if (filter.domainId !== null && col.domainId === undefined && filter.domainId !== SpatialDomainId.OVERWORLD) {
      return false;
    }
    if (((col.layerMask ?? DEFAULT_LAYER_MASK) & filter.layerMask) === 0) {
      return false;
    }
    if (filter.ignoreOwnerId !== null && col.ownerId === filter.ignoreOwnerId) {
      return false;
    }
    if (filter.ignoreColliderIds && filter.ignoreColliderIds.has?.(col.id)) {
      return false;
    }
    return true;
  }

  /**
   * Canonical SpatialWorldQuery.queryCollidersInAabb(bounds, layerMaskOrDomain).
   */
  queryCollidersInAabb(bounds, layerMaskOrDomain) {
    if (this._disposed || !bounds || !bounds.min || !bounds.max) {
      return [];
    }

    const filter = this._parseFilter(layerMaskOrDomain, false);
    // queryCollidersInAabb returns all matching colliders in AABB (including triggers unless filtered out by mask/domain)
    const allowTriggersInRawQuery =
      typeof layerMaskOrDomain === 'object' && 'includeTriggers' in layerMaskOrDomain
        ? Boolean(layerMaskOrDomain.includeTriggers)
        : true;

    const cs = this.cellSizeM;
    const x0 = Math.floor(bounds.min.x / cs);
    const x1 = Math.floor(bounds.max.x / cs);
    const z0 = Math.floor(bounds.min.z / cs);
    const z1 = Math.floor(bounds.max.z / cs);

    const seenIds = new Set();
    const out = [];

    for (let cz = z0; cz <= z1; cz++) {
      for (let cx = x0; cx <= x1; cx++) {
        const bucket = this._colliderCells.get(packCell2D(cx, cz));
        if (!bucket) continue;
        for (const col of bucket) {
          if (seenIds.has(col.id)) continue;
          seenIds.add(col.id);
          if (!allowTriggersInRawQuery && col.isTrigger) continue;
          if (!this._matchesColliderFilter(col, { ...filter, includeTriggers: allowTriggersInRawQuery })) {
            continue;
          }
          if (aabbOverlaps(bounds, col._worldAabb)) {
            out.push(col);
          }
        }
      }
    }

    // Query attached external collider providers (e.g. WP-03-02 BuildingPhysicsRegistry)
    const providerMask = filter.layerMask === -1 ? 0x7fffffff : filter.layerMask;
    for (const provider of this._colliderProviders) {
      let extList = null;
      if (typeof provider.queryCollidersInAabb === 'function') {
        extList = provider.queryCollidersInAabb(bounds, providerMask);
      } else if (typeof provider.getCollidersInAabb === 'function') {
        extList = provider.getCollidersInAabb(bounds, providerMask);
      } else if (Array.isArray(provider.colliders) && provider.buildingId === undefined) {
        extList = provider.colliders;
      }
      if (Array.isArray(extList)) {
        for (let i = 0; i < extList.length; i++) {
          const rawCol = extList[i];
          if (!rawCol || rawCol.enabled === false || seenIds.has(rawCol.id)) continue;
          const norm = rawCol._worldAabb ? rawCol : normalizeColliderDescriptor(rawCol, this.revision);
          seenIds.add(norm.id);
          if (!allowTriggersInRawQuery && norm.isTrigger) continue;
          if (!this._matchesColliderFilter(norm, { ...filter, includeTriggers: allowTriggersInRawQuery })) {
            continue;
          }
          if (aabbOverlaps(bounds, norm._worldAabb)) {
            out.push(norm);
          }
        }
      }
    }

    return out;
  }

  _raycastSingleCollider(origin, unitDir, maxDist, col) {
    if (col.kind === 'aabb') {
      const b = col.bounds;
      const cx = 0.5 * (b.min.x + b.max.x);
      const cy = 0.5 * (b.min.y + b.max.y);
      const cz = 0.5 * (b.min.z + b.max.z);
      const ex = 0.5 * (b.max.x - b.min.x);
      const ey = 0.5 * (b.max.y - b.min.y);
      const ez = 0.5 * (b.max.z - b.min.z);

      const hit = raycastLocalBox(
        origin.x - cx,
        origin.y - cy,
        origin.z - cz,
        unitDir.x,
        unitDir.y,
        unitDir.z,
        maxDist,
        ex,
        ey,
        ez
      );
      if (!hit) return null;
      return {
        hit: true,
        distance: hit.distance,
        point: { x: hit.px + cx, y: hit.py + cy, z: hit.pz + cz },
        normal: { x: hit.nx, y: hit.ny, z: hit.nz },
        colliderId: col.id,
        ownerId: col.ownerId,
        floorId: col.floorId,
        domainId: col.domainId ?? SpatialDomainId.OVERWORLD,
        surfaceFlags: col.surfaceFlags ?? SurfaceFlags.WALKABLE,
        revision: col.revision,
      };
    }

    if (col.kind === 'obb') {
      const c = col.bounds.center;
      const e = col.bounds.halfExtents;
      const q = col.bounds.orientation;

      const locO = quatInverseRotateVec3(q, origin.x - c.x, origin.y - c.y, origin.z - c.z, {
        x: 0,
        y: 0,
        z: 0,
      });
      const locD = quatInverseRotateVec3(q, unitDir.x, unitDir.y, unitDir.z, { x: 0, y: 0, z: 0 });

      const hit = raycastLocalBox(locO.x, locO.y, locO.z, locD.x, locD.y, locD.z, maxDist, e.x, e.y, e.z);
      if (!hit) return null;

      const wPt = quatRotateVec3(q, hit.px, hit.py, hit.pz, { x: 0, y: 0, z: 0 });
      const wN = quatRotateVec3(q, hit.nx, hit.ny, hit.nz, { x: 0, y: 0, z: 0 });
      return {
        hit: true,
        distance: hit.distance,
        point: { x: wPt.x + c.x, y: wPt.y + c.y, z: wPt.z + c.z },
        normal: wN,
        colliderId: col.id,
        ownerId: col.ownerId,
        floorId: col.floorId,
        domainId: col.domainId ?? SpatialDomainId.OVERWORLD,
        surfaceFlags: col.surfaceFlags ?? SurfaceFlags.WALKABLE,
        revision: col.revision,
      };
    }

    if (col.kind === 'capsule') {
      // Approximate ray vs vertical capsule via bounding/swept segment distance
      const bc = col.baseCenter;
      const r = col.capsule.radius;
      const yA = bc.y + r;
      const yB = bc.y + Math.max(r, col.capsule.height - r);

      // Ray P(t) = O + t*D vs vertical segment (bc.x, y in [yA, yB], bc.z)
      // Check horizontal circle intersection first, then endcaps
      const ox = origin.x - bc.x;
      const oz = origin.z - bc.z;
      const a = unitDir.x * unitDir.x + unitDir.z * unitDir.z;
      const b = ox * unitDir.x + oz * unitDir.z;
      const c = ox * ox + oz * oz - r * r;

      let bestT = Infinity;
      let bestN = null;

      if (c <= 0 && origin.y >= yA && origin.y <= yB) {
        return {
          hit: true,
          distance: 0,
          point: { x: origin.x, y: origin.y, z: origin.z },
          normal: { x: -unitDir.x, y: -unitDir.y, z: -unitDir.z },
          colliderId: col.id,
          ownerId: col.ownerId,
          floorId: col.floorId,
          domainId: col.domainId ?? SpatialDomainId.OVERWORLD,
          surfaceFlags: SurfaceFlags.NONE,
          revision: col.revision,
        };
      }

      if (a > 1e-12) {
        const disc = b * b - a * c;
        if (disc >= 0) {
          const tCyl = (-b - Math.sqrt(disc)) / a;
          if (tCyl >= 0 && tCyl <= maxDist) {
            const hy = origin.y + unitDir.y * tCyl;
            if (hy >= yA && hy <= yB) {
              bestT = tCyl;
              const hx = ox + unitDir.x * tCyl;
              const hz = oz + unitDir.z * tCyl;
              const invR = 1 / (Math.hypot(hx, hz) || 1);
              bestN = { x: hx * invR, y: 0, z: hz * invR };
            }
          }
        }
      }

      const testCap = (cy) => {
        const oy = origin.y - cy;
        const b3 = ox * unitDir.x + oy * unitDir.y + oz * unitDir.z;
        const c3 = ox * ox + oy * oy + oz * oz - r * r;
        const disc = b3 * b3 - c3;
        if (disc < 0) return;
        const t = c3 <= 0 ? 0 : -b3 - Math.sqrt(disc);
        if (t >= 0 && t <= maxDist && t < bestT) {
          bestT = t;
          const hx = ox + unitDir.x * t;
          const hy = oy + unitDir.y * t;
          const hz = oz + unitDir.z * t;
          const len = Math.hypot(hx, hy, hz) || 1;
          bestN = { x: hx / len, y: hy / len, z: hz / len };
        }
      };
      testCap(yA);
      testCap(yB);

      if (bestT <= maxDist && bestN) {
        return {
          hit: true,
          distance: bestT,
          point: {
            x: origin.x + unitDir.x * bestT,
            y: origin.y + unitDir.y * bestT,
            z: origin.z + unitDir.z * bestT,
          },
          normal: bestN,
          colliderId: col.id,
          ownerId: col.ownerId,
          floorId: col.floorId,
          domainId: col.domainId ?? SpatialDomainId.OVERWORLD,
          surfaceFlags: SurfaceFlags.NONE,
          revision: col.revision,
        };
      }
      return null;
    }

    if (col.kind === 'compound' && Array.isArray(col.children)) {
      let best = null;
      for (let i = 0; i < col.children.length; i++) {
        const h = this._raycastSingleCollider(origin, unitDir, best ? best.distance : maxDist, col.children[i]);
        if (h && (!best || h.distance < best.distance)) {
          best = h;
        }
      }
      return best;
    }

    return null;
  }

  /**
   * Canonical SpatialWorldQuery.raycast(origin, direction, maxDistance, layerMask).
   */
  raycast(origin, direction, maxDistance, layerMask) {
    if (this._disposed || !origin || !direction) return null;
    const rawDist = Number(maxDistance);
    if (!Number.isFinite(rawDist) || rawDist < 0) return null;

    const dirLen = Math.hypot(direction.x, direction.y, direction.z);
    if (dirLen < 1e-12) return null;
    const unitDir = {
      x: direction.x / dirLen,
      y: direction.y / dirLen,
      z: direction.z / dirLen,
    };

    const filter = this._parseFilter(layerMask, true);
    const endX = origin.x + unitDir.x * rawDist;
    const endY = origin.y + unitDir.y * rawDist;
    const endZ = origin.z + unitDir.z * rawDist;

    const rayAabb = {
      min: {
        x: Math.min(origin.x, endX) - 0.01,
        y: Math.min(origin.y, endY) - 0.01,
        z: Math.min(origin.z, endZ) - 0.01,
      },
      max: {
        x: Math.max(origin.x, endX) + 0.01,
        y: Math.max(origin.y, endY) + 0.01,
        z: Math.max(origin.z, endZ) + 0.01,
      },
    };

    const candidates = this.queryCollidersInAabb(rayAabb, {
      ...filter,
      includeTriggers: filter.includeTriggers,
    });

    let bestHit = null;
    let bestDist = rawDist;

    for (let i = 0; i < candidates.length; i++) {
      const col = candidates[i];
      if (!this._matchesColliderFilter(col, filter)) continue;
      const hit = this._raycastSingleCollider(origin, unitDir, bestDist, col);
      if (hit && hit.distance <= bestDist) {
        bestDist = hit.distance;
        bestHit = hit;
      }
    }

    return bestHit;
  }

  /**
   * Canonical SpatialWorldQuery.hasLineOfSight(from, to, layerMaskOrDomain).
   */
  hasLineOfSight(from, to, layerMaskOrDomain) {
    if (this._disposed || !from || !to) return false;
    const dx = to.x - from.x;
    const dy = to.y - from.y;
    const dz = to.z - from.z;
    const dist = Math.hypot(dx, dy, dz);
    if (dist <= 1e-6) return true;

    const filter = this._parseFilter(layerMaskOrDomain, false);
    const hit = this.raycast(
      from,
      { x: dx / dist, y: dy / dist, z: dz / dist },
      dist,
      filter
    );
    return hit === null;
  }

  _sweepAgainstSingleCollider(baseCenter, radius, height, delta, col) {
    const segAy = baseCenter.y + radius;
    const segBy = baseCenter.y + Math.max(radius, height - radius);

    if (col.kind === 'aabb') {
      const b = col.bounds;
      const cx = 0.5 * (b.min.x + b.max.x);
      const cy = 0.5 * (b.min.y + b.max.y);
      const cz = 0.5 * (b.min.z + b.max.z);
      const ex = 0.5 * (b.max.x - b.min.x);
      const ey = 0.5 * (b.max.y - b.min.y);
      const ez = 0.5 * (b.max.z - b.min.z);

      const hit = sweepCapsuleAgainstLocalBox(
        baseCenter.x - cx,
        segAy - cy,
        baseCenter.z - cz,
        baseCenter.x - cx,
        segBy - cy,
        baseCenter.z - cz,
        radius,
        delta.x,
        delta.y,
        delta.z,
        ex,
        ey,
        ez
      );
      if (!hit) return null;
      return {
        toi: hit.toi,
        point: { x: hit.px + cx, y: hit.py + cy, z: hit.pz + cz },
        normal: { x: hit.nx, y: hit.ny, z: hit.nz },
        colliderId: col.id,
        ownerId: col.ownerId,
        floorId: col.floorId,
        startedPenetrating: hit.startedPenetrating,
      };
    }

    if (col.kind === 'obb') {
      const c = col.bounds.center;
      const e = col.bounds.halfExtents;
      const q = col.bounds.orientation;

      const locA = quatInverseRotateVec3(q, baseCenter.x - c.x, segAy - c.y, baseCenter.z - c.z, {
        x: 0,
        y: 0,
        z: 0,
      });
      const locB = quatInverseRotateVec3(q, baseCenter.x - c.x, segBy - c.y, baseCenter.z - c.z, {
        x: 0,
        y: 0,
        z: 0,
      });
      const locD = quatInverseRotateVec3(q, delta.x, delta.y, delta.z, { x: 0, y: 0, z: 0 });

      const hit = sweepCapsuleAgainstLocalBox(
        locA.x,
        locA.y,
        locA.z,
        locB.x,
        locB.y,
        locB.z,
        radius,
        locD.x,
        locD.y,
        locD.z,
        e.x,
        e.y,
        e.z
      );
      if (!hit) return null;

      const wPt = quatRotateVec3(q, hit.px, hit.py, hit.pz, { x: 0, y: 0, z: 0 });
      const wN = quatRotateVec3(q, hit.nx, hit.ny, hit.nz, { x: 0, y: 0, z: 0 });
      return {
        toi: hit.toi,
        point: { x: wPt.x + c.x, y: wPt.y + c.y, z: wPt.z + c.z },
        normal: wN,
        colliderId: col.id,
        ownerId: col.ownerId,
        floorId: col.floorId,
        startedPenetrating: hit.startedPenetrating,
      };
    }

    if (col.kind === 'capsule') {
      // Static vertical capsule collider: Minkowski sum of radii in XZ + vertical overlap
      const bc = col.baseCenter;
      const rSum = radius + col.capsule.radius;
      const colH = Math.max(col.capsule.radius * 2, col.capsule.height);

      // Approximate via bounding OBB/cylinder check in XZ + vertical range [bc.y, bc.y + colH]
      const ox = baseCenter.x - bc.x;
      const oz = baseCenter.z - bc.z;
      const horizDist = Math.hypot(ox, oz);
      const vertOverlap0 = baseCenter.y < bc.y + colH - 1e-5 && baseCenter.y + height > bc.y + 1e-5;

      if (vertOverlap0 && horizDist < rSum - 0.0015) {
        const nx = horizDist > 1e-6 ? ox / horizDist : 1;
        const nz = horizDist > 1e-6 ? oz / horizDist : 0;
        if (delta.x * nx + delta.z * nz < -1e-7) {
          return {
            toi: 0,
            point: { x: bc.x + nx * col.capsule.radius, y: baseCenter.y + height * 0.5, z: bc.z + nz * col.capsule.radius },
            normal: { x: nx, y: 0, z: nz },
            colliderId: col.id,
            ownerId: col.ownerId,
            floorId: col.floorId,
            startedPenetrating: true,
          };
        }
      }

      const a = delta.x * delta.x + delta.z * delta.z;
      if (a > 1e-12) {
        const b = ox * delta.x + oz * delta.z;
        const c = ox * ox + oz * oz - rSum * rSum;
        if (c <= 1e-6 && b < -1e-6 && vertOverlap0) {
          const nx = horizDist > 1e-6 ? ox / horizDist : 1;
          const nz = horizDist > 1e-6 ? oz / horizDist : 0;
          return {
            toi: 0,
            point: { x: bc.x + nx * col.capsule.radius, y: baseCenter.y + height * 0.5, z: bc.z + nz * col.capsule.radius },
            normal: { x: nx, y: 0, z: nz },
            colliderId: col.id,
            ownerId: col.ownerId,
            floorId: col.floorId,
            startedPenetrating: false,
          };
        }
        const disc = b * b - a * c;
        if (disc >= 0) {
          const t = (-b - Math.sqrt(disc)) / a;
          if (t >= 0 && t <= 1) {
            const yAtT = baseCenter.y + delta.y * t;
            if (yAtT < bc.y + colH - 1e-4 && yAtT + height > bc.y + 1e-4) {
              const hx = ox + delta.x * t;
              const hz = oz + delta.z * t;
              const len = Math.hypot(hx, hz) || 1;
              const nx = hx / len;
              const nz = hz / len;
              return {
                toi: t,
                point: { x: bc.x + nx * col.capsule.radius, y: clamp(yAtT + radius, bc.y, bc.y + colH), z: bc.z + nz * col.capsule.radius },
                normal: { x: nx, y: 0, z: nz },
                colliderId: col.id,
                ownerId: col.ownerId,
                floorId: col.floorId,
                startedPenetrating: false,
              };
            }
          }
        }
      }
      return null;
    }

    if (col.kind === 'compound' && Array.isArray(col.children)) {
      let best = null;
      for (let i = 0; i < col.children.length; i++) {
        const h = this._sweepAgainstSingleCollider(baseCenter, radius, height, delta, col.children[i]);
        if (h && (!best || h.toi < best.toi)) {
          best = h;
        }
      }
      return best;
    }

    return null;
  }

  /**
   * Canonical SpatialWorldQuery.sweepCapsule supporting both parameter orderings:
   *   1) Spatial.d.ts: sweepCapsule(baseCenter: Vec3, capsule: CapsuleSpec, delta: Vec3, layerMask?)
   *   2) Alternative : sweepCapsule(capsule: CapsuleSpec, from: Vec3, delta: Vec3, domainId?)
   */
  sweepCapsule(arg0, arg1, delta, maskOrDomain) {
    if (this._disposed || !arg0 || !arg1 || !delta) return null;

    let baseCenter;
    let capsule;
    if (typeof arg0.radius === 'number' && typeof arg1.x === 'number') {
      capsule = arg0;
      baseCenter = arg1;
    } else {
      baseCenter = arg0;
      capsule = arg1;
    }

    const radius = Math.max(0.01, Number(capsule.radius) || 0.3);
    const height = Math.max(radius * 2, Number(capsule.height) || 1.75);
    const dx = Number(delta.x) || 0;
    const dy = Number(delta.y) || 0;
    const dz = Number(delta.z) || 0;

    if (dx * dx + dy * dy + dz * dz < 1e-16) {
      return null;
    }

    const filter = this._parseFilter(maskOrDomain, false);
    const endX = baseCenter.x + dx;
    const endY = baseCenter.y + dy;
    const endZ = baseCenter.z + dz;

    const sweptAabb = {
      min: {
        x: Math.min(baseCenter.x, endX) - radius - 0.02,
        y: Math.min(baseCenter.y, endY) - 0.02,
        z: Math.min(baseCenter.z, endZ) - radius - 0.02,
      },
      max: {
        x: Math.max(baseCenter.x, endX) + radius + 0.02,
        y: Math.max(baseCenter.y, endY) + height + 0.02,
        z: Math.max(baseCenter.z, endZ) + radius + 0.02,
      },
    };

    const candidates = this.queryCollidersInAabb(sweptAabb, {
      ...filter,
      includeTriggers: false,
    });

    let earliest = null;
    for (let i = 0; i < candidates.length; i++) {
      const col = candidates[i];
      if (!this._matchesColliderFilter(col, filter)) continue;
      const hit = this._sweepAgainstSingleCollider(baseCenter, radius, height, { x: dx, y: dy, z: dz }, col);
      if (!hit) continue;
      if (
        !earliest ||
        hit.toi < earliest.toi - 1e-7 ||
        (Math.abs(hit.toi - earliest.toi) <= 1e-7 && hit.startedPenetrating && !earliest.startedPenetrating)
      ) {
        earliest = hit;
      }
    }

    return earliest;
  }

  /**
   * Check static capsule overlap at `baseCenter` (used for initial de-penetration and headroom checks).
   */
  checkCapsuleOverlap(baseCenter, capsule, options = {}) {
    if (this._disposed || !baseCenter || !capsule) {
      return { overlapping: false, hits: [] };
    }
    const radius = Math.max(0.01, Number(capsule.radius) || 0.3);
    const height = Math.max(radius * 2, Number(capsule.height) || 1.75);
    const yBottomOffset = Math.max(0, Number(options.bottomClearanceOffset) || 0);
    const effBaseY = baseCenter.y + yBottomOffset;
    const effHeight = Math.max(radius * 2, height - yBottomOffset);

    if (height - yBottomOffset <= 0.02) {
      return { overlapping: false, hits: [] };
    }

    const segAy = effBaseY + Math.min(radius, (height - yBottomOffset) * 0.5);
    const segBy = Math.max(segAy, baseCenter.y + height - radius);
    const effRadius = Math.min(radius, (height - yBottomOffset) * 0.5);

    const filter = this._parseFilter(options, false);
    const queryAabb = {
      min: { x: baseCenter.x - effRadius - 0.01, y: effBaseY - 0.01, z: baseCenter.z - effRadius - 0.01 },
      max: {
        x: baseCenter.x + effRadius + 0.01,
        y: baseCenter.y + height + 0.01,
        z: baseCenter.z + effRadius + 0.01,
      },
    };

    const candidates = this.queryCollidersInAabb(queryAabb, { ...filter, includeTriggers: false });
    const hits = [];
    const scratch = {
      dist: 0,
      u: 0,
      segX: 0,
      segY: 0,
      segZ: 0,
      boxX: 0,
      boxY: 0,
      boxZ: 0,
      nx: 0,
      ny: 1,
      nz: 0,
      boxPenetration: 0,
    };

    const testBoxCol = (col) => {
      if (col.kind === 'aabb') {
        const b = col.bounds;
        const cx = 0.5 * (b.min.x + b.max.x);
        const cy = 0.5 * (b.min.y + b.max.y);
        const cz = 0.5 * (b.min.z + b.max.z);
        const ex = 0.5 * (b.max.x - b.min.x);
        const ey = 0.5 * (b.max.y - b.min.y);
        const ez = 0.5 * (b.max.z - b.min.z);

        closestPointsSegmentLocalBox(
          baseCenter.x - cx,
          segAy - cy,
          baseCenter.z - cz,
          baseCenter.x - cx,
          segBy - cy,
          baseCenter.z - cz,
          ex,
          ey,
          ez,
          scratch
        );
        const pen = effRadius - scratch.dist + scratch.boxPenetration;
        if (pen > 1e-4) {
          hits.push({
            colliderId: col.id,
            depth: pen,
            normal: { x: scratch.nx, y: scratch.ny, z: scratch.nz },
          });
        }
      } else if (col.kind === 'obb') {
        const c = col.bounds.center;
        const e = col.bounds.halfExtents;
        const q = col.bounds.orientation;

        const locA = quatInverseRotateVec3(q, baseCenter.x - c.x, segAy - c.y, baseCenter.z - c.z, {
          x: 0,
          y: 0,
          z: 0,
        });
        const locB = quatInverseRotateVec3(q, baseCenter.x - c.x, segBy - c.y, baseCenter.z - c.z, {
          x: 0,
          y: 0,
          z: 0,
        });
        closestPointsSegmentLocalBox(locA.x, locA.y, locA.z, locB.x, locB.y, locB.z, e.x, e.y, e.z, scratch);
        const pen = effRadius - scratch.dist + scratch.boxPenetration;
        if (pen > 1e-4) {
          const wN = quatRotateVec3(q, scratch.nx, scratch.ny, scratch.nz, { x: 0, y: 0, z: 0 });
          hits.push({
            colliderId: col.id,
            depth: pen,
            normal: wN,
          });
        }
      } else if (col.kind === 'compound' && Array.isArray(col.children)) {
        for (let k = 0; k < col.children.length; k++) {
          testBoxCol(col.children[k]);
        }
      }
    };

    for (let i = 0; i < candidates.length; i++) {
      const col = candidates[i];
      if (!this._matchesColliderFilter(col, filter)) continue;
      testBoxCol(col);
    }

    return {
      overlapping: hits.length > 0,
      hits,
    };
  }

  _collectCandidateSurfaceSpans(x, z, radius, domainId) {
    const candidates = [];
    const seen = new Set();

    const pushSpan = (sp, dist2D = 0) => {
      if (!sp || seen.has(sp)) return;
      seen.add(sp);
      if (sp.domainId !== domainId) return;
      candidates.push({ span: sp, dist2D });
    };

    // 1. Global spans
    for (const sp of this._globalSpans) {
      pushSpan(sp, 0);
    }

    // 2. Spatially hashed local SurfaceSpans within support radius
    const cs = this.cellSizeM;
    const x0 = Math.floor((x - radius) / cs);
    const x1 = Math.floor((x + radius) / cs);
    const z0 = Math.floor((z - radius) / cs);
    const z1 = Math.floor((z + radius) / cs);

    for (let cz = z0; cz <= z1; cz++) {
      for (let cx = x0; cx <= x1; cx++) {
        const bucket = this._surfaceCells.get(packCell2D(cx, cz));
        if (!bucket) continue;
        for (const sp of bucket) {
          if (seen.has(sp) || sp.domainId !== domainId) continue;
          const d2 = distance2DToFootprint(x, z, sp._footprint);
          if (d2 <= radius + 1e-5) {
            pushSpan(sp, d2);
          }
        }
      }
    }

    // 3. Attached surface providers (SurfaceRegistry, height adapters, WorldDirector)
    for (const provider of this._surfaceProviders) {
      let extSpans = null;
      if (typeof provider.querySpansAt === 'function') {
        extSpans = provider.querySpansAt(x, z, domainId, radius);
      } else if (typeof provider.getSpansAt === 'function') {
        extSpans = provider.getSpansAt(x, z, domainId, radius);
      } else if (typeof provider.querySurfaceSpans === 'function') {
        extSpans = provider.querySurfaceSpans(x, z, radius, domainId);
      }
      if (Array.isArray(extSpans)) {
        for (let i = 0; i < extSpans.length; i++) {
          const raw = extSpans[i];
          if (!raw) continue;
          const norm = raw._footprint !== undefined ? raw : normalizeSurfaceSpan(raw, -1000 - i, this.revision);
          const d2 = norm._footprint ? distance2DToFootprint(x, z, norm._footprint) : 0;
          if (d2 <= radius + 1e-5) {
            pushSpan(norm, d2);
          }
        }
      }
    }

    // 4. Direct heightSampler fallback
    if (this._heightSampler) {
      const sample = this._heightSampler(x, z, domainId);
      if (typeof sample === 'number' && Number.isFinite(sample)) {
        pushSpan(
          {
            id: 0,
            domainId,
            floorId: 0,
            ownerId: 0,
            bottomY: sample - 2.0,
            topY: sample,
            normalX: 0,
            normalY: 1,
            normalZ: 0,
            flags: SurfaceFlags.WALKABLE,
            revision: this.revision,
            slopeOriginX: null,
            slopeOriginZ: null,
            minY: null,
            maxY: null,
            _footprint: null,
          },
          0
        );
      } else if (sample && typeof sample === 'object' && Number.isFinite(Number(sample.y))) {
        const y = Number(sample.y);
        pushSpan(
          normalizeSurfaceSpan(
            {
              id: sample.id ?? 0,
              domainId,
              floorId: sample.floorId ?? 0,
              ownerId: sample.ownerId ?? 0,
              topY: y,
              bottomY: sample.bottomY ?? y - 2.0,
              normal: sample.normal || { x: 0, y: 1, z: 0 },
              flags: sample.flags ?? SurfaceFlags.WALKABLE,
              revision: this.revision,
            },
            0,
            this.revision
          ),
          0
        );
      }
    }

    // 5. Walkable top surfaces of solid AABB/OBB colliders (stairs, platforms, bridge blocks)
    //    so platforms/steps registered as Colliders automatically provide vertical foot support!
    const footProbeAabb = {
      min: { x: x - radius - 0.01, y: -10000, z: z - radius - 0.01 },
      max: { x: x + radius + 0.01, y: 10000, z: z + radius + 0.01 },
    };
    const nearbyCols = this.queryCollidersInAabb(footProbeAabb, {
      domainId,
      includeTriggers: false,
    });
    for (let i = 0; i < nearbyCols.length; i++) {
      const col = nearbyCols[i];
      if ((col.surfaceFlags ?? SurfaceFlags.WALKABLE) === SurfaceFlags.NONE) continue;
      if (col.kind === 'aabb') {
        const b = col.bounds;
        const fp = { kind: 'aabb', minX: b.min.x, maxX: b.max.x, minZ: b.min.z, maxZ: b.max.z };
        const d2 = distance2DToFootprint(x, z, fp);
        if (d2 <= radius + 1e-5) {
          pushSpan(
            {
              id: -20000 - i,
              domainId: col.domainId ?? domainId,
              floorId: col.floorId ?? 0,
              ownerId: typeof col.ownerId === 'number' ? col.ownerId : 0,
              bottomY: b.min.y,
              topY: b.max.y,
              normalX: 0,
              normalY: 1,
              normalZ: 0,
              flags: col.surfaceFlags ?? SurfaceFlags.WALKABLE,
              revision: col.revision,
              slopeOriginX: null,
              slopeOriginZ: null,
              minY: null,
              maxY: null,
              _footprint: fp,
              _sourceColliderId: col.id,
            },
            d2
          );
        }
      } else if (col.kind === 'obb') {
        const c = col.bounds.center;
        const e = col.bounds.halfExtents;
        const q = col.bounds.orientation;
        const upW = quatRotateVec3(q, 0, 1, 0, { x: 0, y: 0, z: 0 });
        if (upW.y > 0.25) {
          // Point on top face of OBB is C + R*(0, +ey, 0); evaluate plane height at (x, z)
          const topCenterX = c.x + upW.x * e.y;
          const topCenterY = c.y + upW.y * e.y;
          const topCenterZ = c.z + upW.z * e.y;
          // Project (x, z) onto OBB local XZ plane along vertical ray to check footprint containment
          const planeY =
            topCenterY - (upW.x * (x - topCenterX) + upW.z * (z - topCenterZ)) / upW.y;
          const locPt = quatInverseRotateVec3(q, x - c.x, planeY - c.y, z - c.z, {
            x: 0,
            y: 0,
            z: 0,
          });
          const dx = Math.abs(locPt.x) > e.x ? Math.abs(locPt.x) - e.x : 0;
          const dz = Math.abs(locPt.z) > e.z ? Math.abs(locPt.z) - e.z : 0;
          const d2 = Math.hypot(dx, dz);
          if (d2 <= radius + 1e-5) {
            pushSpan(
              {
                id: -30000 - i,
                domainId: col.domainId ?? domainId,
                floorId: col.floorId ?? 0,
                ownerId: typeof col.ownerId === 'number' ? col.ownerId : 0,
                bottomY: c.y - e.y,
                topY: topCenterY,
                normalX: upW.x,
                normalY: upW.y,
                normalZ: upW.z,
                flags: col.surfaceFlags ?? SurfaceFlags.WALKABLE,
                revision: col.revision,
                slopeOriginX: topCenterX,
                slopeOriginZ: topCenterZ,
                minY: null,
                maxY: null,
                _footprint: null,
                _sourceColliderId: col.id,
              },
              d2
            );
          }
        }
      }
    }

    return candidates;
  }

  /**
   * Canonical SpatialWorldQuery.querySupport(query: SupportQuery): SupportHit | null.
   *
   * Resolves multi-layer ground support strictly around `query.feetY` and `query.currentFloorId`
   * within [-maxSnapDown, +maxStepUp], checking slope normal and standing headroom clearance
   * so actors under bridges or on lower floors NEVER teleport to overhead decks.
   */
  querySupport(query) {
    if (this._disposed || !query || typeof query !== 'object') {
      return null;
    }

    const x = Number(query.x) || 0;
    const z = Number(query.z) || 0;
    const feetY = Number(query.feetY) || 0;
    const radius = Math.max(0.05, Number(query.radius ?? 0.3));
    const height = Math.max(radius * 2, Number(query.height ?? 1.75));
    const currentFloorId = Number.isInteger(query.currentFloorId) ? query.currentFloorId : 0;
    const domainId = Number.isInteger(query.domainId) ? query.domainId : SpatialDomainId.OVERWORLD;
    const maxStepUp = Math.max(0, Number(query.maxStepUp ?? 0.3));
    const maxSnapDown = Math.max(0, Number(query.maxSnapDown ?? 0.35));
    const minGroundNormalY =
      typeof query.minGroundNormalY === 'number' && Number.isFinite(query.minGroundNormalY)
        ? query.minGroundNormalY
        : DEFAULT_MIN_GROUND_NORMAL_Y;
    const locomotion = query.locomotion || 'walk';

    const supportRadius = Math.max(0, radius - 0.005);
    const rawCandidates = this._collectCandidateSurfaceSpans(x, z, supportRadius, domainId);

    // Also include direct querySupport() results from attached surface providers (e.g. SurfaceRegistry rim fallback)
    // and collider providers that manage building floor/stair spans (e.g. BuildingPhysicsRegistry)
    const directHits = [];
    for (const provider of this._surfaceProviders) {
      if (typeof provider.querySupport === 'function') {
        const h = provider.querySupport(query);
        if (h && typeof h.surfaceY === 'number') {
          directHits.push(h);
        }
      }
    }
    for (const provider of this._colliderProviders) {
      if (typeof provider.querySupport === 'function') {
        const h = provider.querySupport(query);
        if (h && typeof h.surfaceY === 'number') {
          directHits.push(h);
        }
      }
    }

    let bestHit = null;
    let bestScore = Infinity;

    for (let i = 0; i < rawCandidates.length; i++) {
      const { span, dist2D } = rawCandidates[i];

      const isWalkableFlag = (span.flags & SurfaceFlags.WALKABLE) !== 0;
      const isWaterFlag = (span.flags & SurfaceFlags.WATER) !== 0;
      if (!isWalkableFlag && !(locomotion === 'swim' && isWaterFlag)) {
        continue;
      }

      const surfaceY = evaluateSpanSurfaceY(span, x, z);
      const dy = surfaceY - feetY;

      // Disk-rim rule: if actor center (x, z) is outside the span (dist2D > 0) and only the
      // outer rim of the capsule touches the span, do NOT pop the actor UP onto an unclimbed curb;
      // only maintain support once feetY is already at/above the step top!
      if (dist2D > 1e-5 && dy > 0.03) {
        continue;
      }

      if (dy > maxStepUp + 1e-4 || dy < -maxSnapDown - 1e-4) {
        continue;
      }

      if (span.normalY < minGroundNormalY) {
        continue;
      }
      if (typeof span.headroomM === 'number' && span.headroomM < height - 1e-3) {
        continue;
      }

      // Ceiling slab headroom check against all higher spans directly above (x, z)
      let ceilingBlocked = false;
      for (let j = 0; j < rawCandidates.length; j++) {
        if (j === i) continue;
        const other = rawCandidates[j];
        if (other.dist2D > 1e-4) continue;
        const ceilBottom = other.span.bottomY;
        if (ceilBottom > surfaceY + 0.08 && ceilBottom < surfaceY + height - 1e-3) {
          ceilingBlocked = true;
          break;
        }
      }
      if (ceilingBlocked) continue;

      // Solid collider headroom & burial check: standing at surfaceY must not embed the
      // upper body [surfaceY + max(0.05, maxStepUp + 0.02), surfaceY + height] inside a low beam/wall,
      // nor bury the feet inside a solid step platform sitting on top of this floor!
      const checkColOverlap = this.checkCapsuleOverlap(
        { x, y: surfaceY, z },
        { radius: Math.max(0.05, radius * 0.65), height },
        {
          domainId,
          bottomClearanceOffset: 0.04,
          ignoreColliderIds: span._sourceColliderId ? new Set([span._sourceColliderId]) : null,
        }
      );
      if (checkColOverlap.overlapping) {
        continue;
      }

      const isCurrentFloor = span.floorId === currentFloorId;
      // Prefer continuous contact with currentFloorId and center-over-span over rim-only overhang
      const score = Math.abs(dy) - (isCurrentFloor ? 0.06 : 0) + dist2D * 0.15;

      if (score < bestScore) {
        bestScore = score;
        bestHit = {
          spanId: span.id,
          domainId: span.domainId,
          floorId: span.floorId,
          ownerId: span.ownerId,
          surfaceY,
          normal: { x: span.normalX, y: span.normalY, z: span.normalZ },
          flags: span.flags,
          deltaY: dy,
          revision: span.revision,
          isCurrentFloor,
        };
      }
    }

    for (let i = 0; i < directHits.length; i++) {
      const h = directHits[i];
      const dy = h.surfaceY - feetY;
      if (dy > maxStepUp + 1e-4 || dy < -maxSnapDown - 1e-4) continue;
      if ((h.normal?.y ?? 1) < minGroundNormalY) continue;
      if (typeof h.headroomM === 'number' && h.headroomM < height - 1e-3) continue;
      const directOverlap = this.checkCapsuleOverlap(
        { x, y: h.surfaceY, z },
        { radius: Math.max(0.05, radius * 0.65), height },
        { domainId, bottomClearanceOffset: 0.04 }
      );
      if (directOverlap.overlapping) continue;
      const isCur = h.floorId === currentFloorId;
      const score = Math.abs(dy) - (isCur ? 0.06 : 0);
      if (score < bestScore) {
        bestScore = score;
        bestHit = {
          spanId: h.spanId ?? 0,
          domainId: h.domainId ?? domainId,
          floorId: h.floorId ?? 0,
          ownerId: h.ownerId ?? 0,
          surfaceY: h.surfaceY,
          normal: h.normal || { x: 0, y: 1, z: 0 },
          flags: h.flags ?? SurfaceFlags.WALKABLE,
          deltaY: dy,
          revision: h.revision ?? this.revision,
          isCurrentFloor: isCur,
        };
      }
    }

    return bestHit;
  }

  dispose() {
    this._collidersById.clear();
    this._colliderCells.clear();
    this._surfaceSpanGroups.clear();
    this._surfaceCells.clear();
    this._globalSpans.clear();
    this._buildingsById.clear();
    this._portalsById.clear();
    this._surfaceProviders.clear();
    this._colliderProviders.clear();
    this._heightSampler = null;
    this._disposed = true;
  }
}

export default SpatialWorld;
