/**
 * @file src/world/HubSitePlanCollisionGeometry.js
 * Wave 8 Track B Round B7 (W8-B7-01B): True 3D localBounds -> Rotated 2D OBB & AABB Collision Engine.
 *
 * Architectural Guarantees:
 *   1. ZERO imports from src/world/** or src/systems/** (imports ONLY `three`),
 *      guaranteeing zero circular dependencies acrossFixedHubSitePlans, PackWorldHydrator,
 *      and UnifiedOpenWorldDirector.
 *   2. Never falls back to fake hardcoded 2.8m / 3.8m building radii: every footprint
 *      derives strictly from entry.bounds / entry.localBounds / entry.colliders or real
 *      THREE.Box3().setFromObject(builtObject3D).
 *   3. Right-handed Three.js Y-up rotation convention (+X East, +Z South):
 *      local +X axis -> u = (cos(yaw), -sin(yaw)), local +Z axis -> v = (sin(yaw), cos(yaw)).
 *   4. Exact Separating Axis Theorem (SAT) + analytical corner/edge Euclidean eave-to-eave
 *      clearance in meters for OBB-vs-OBB, OBB-vs-road-corridor, and circle-vs-OBB checks.
 *   5. ZERO Unicode emojis and ZERO spaced middle-dots anywhere.
 */

import * as THREE from 'three';

function isFiniteNum(v) {
  return typeof v === 'number' && Number.isFinite(v);
}

function parseVector3Like(raw) {
  if (!raw) return null;
  if (Array.isArray(raw) && raw.length >= 3) {
    const x = Number(raw[0]);
    const y = Number(raw[1]);
    const z = Number(raw[2]);
    if (isFiniteNum(x) && isFiniteNum(y) && isFiniteNum(z)) {
      return { x, y, z };
    }
    return null;
  }
  if (typeof raw === 'object') {
    const x = Number(raw.x);
    const y = Number(raw.y ?? 0);
    const z = Number(raw.z);
    if (isFiniteNum(x) && isFiniteNum(y) && isFiniteNum(z)) {
      return { x, y, z };
    }
  }
  return null;
}

function parseBoundsCandidate(raw) {
  if (!raw) return null;

  if (Array.isArray(raw)) {
    if (raw.length === 2 && (Array.isArray(raw[0]) || typeof raw[0] === 'object')) {
      const mn = parseVector3Like(raw[0]);
      const mx = parseVector3Like(raw[1]);
      if (mn && mx) {
        return finalizeParsedBounds(mn.x, mx.x, mn.y, mx.y, mn.z, mx.z);
      }
    }
    if (raw.length >= 3 && isFiniteNum(Number(raw[0])) && isFiniteNum(Number(raw[1])) && isFiniteNum(Number(raw[2]))) {
      const sx = Math.abs(Number(raw[0]));
      const sy = Math.abs(Number(raw[1]));
      const sz = Math.abs(Number(raw[2]));
      if (sx > 1e-4 && sz > 1e-4) {
        return finalizeParsedBounds(-sx * 0.5, sx * 0.5, 0, Math.max(0.05, sy), -sz * 0.5, sz * 0.5);
      }
    }
    return null;
  }

  if (typeof raw === 'object') {
    if (raw.min && raw.max) {
      const mn = parseVector3Like(raw.min);
      const mx = parseVector3Like(raw.max);
      if (mn && mx) {
        return finalizeParsedBounds(mn.x, mx.x, mn.y, mx.y, mn.z, mx.z);
      }
    }
    if (
      isFiniteNum(Number(raw.minX)) &&
      isFiniteNum(Number(raw.maxX)) &&
      isFiniteNum(Number(raw.minZ)) &&
      isFiniteNum(Number(raw.maxZ))
    ) {
      const minY = isFiniteNum(Number(raw.minY)) ? Number(raw.minY) : 0;
      const maxY = isFiniteNum(Number(raw.maxY)) ? Number(raw.maxY) : Math.max(minY + 1.0, 3.0);
      return finalizeParsedBounds(
        Number(raw.minX),
        Number(raw.maxX),
        minY,
        maxY,
        Number(raw.minZ),
        Number(raw.maxZ)
      );
    }
    if (isFiniteNum(Number(raw.width)) && isFiniteNum(Number(raw.depth))) {
      const w = Math.abs(Number(raw.width));
      const d = Math.abs(Number(raw.depth));
      const h = isFiniteNum(Number(raw.height)) ? Math.abs(Number(raw.height)) : 3.0;
      if (w > 1e-4 && d > 1e-4) {
        return finalizeParsedBounds(-w * 0.5, w * 0.5, 0, Math.max(0.05, h), -d * 0.5, d * 0.5);
      }
    }
  }

  return null;
}

function finalizeParsedBounds(x0, x1, y0, y1, z0, z1) {
  const minX = Math.min(x0, x1);
  const maxX = Math.max(x0, x1);
  const minY = Math.min(y0, y1);
  const maxY = Math.max(y0, y1);
  const minZ = Math.min(z0, z1);
  const maxZ = Math.max(z0, z1);
  const sizeX = maxX - minX;
  const sizeZ = maxZ - minZ;
  if (!(sizeX > 1e-4) || !(sizeZ > 1e-4)) {
    return null;
  }
  const sizeY = Math.max(0.01, maxY - minY);
  return {
    min: { x: minX, y: minY, z: minZ },
    max: { x: maxX, y: minY + sizeY, z: maxZ },
    minX,
    maxX,
    minY,
    maxY: minY + sizeY,
    minZ,
    maxZ,
    sizeX,
    sizeY,
    sizeZ,
    width: sizeX,
    height: sizeY,
    depth: sizeZ,
    centerX: (minX + maxX) * 0.5,
    centerY: minY + sizeY * 0.5,
    centerZ: (minZ + maxZ) * 0.5,
  };
}

function extractColliderUnionBounds(colliders) {
  if (!Array.isArray(colliders) || colliders.length === 0) return null;
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  let minZ = Infinity;
  let maxZ = -Infinity;
  let count = 0;
  for (let i = 0; i < colliders.length; i += 1) {
    const c = colliders[i];
    const parsed = parseBoundsCandidate(c?.bounds || c);
    if (!parsed) continue;
    if (parsed.minX < minX) minX = parsed.minX;
    if (parsed.maxX > maxX) maxX = parsed.maxX;
    if (parsed.minY < minY) minY = parsed.minY;
    if (parsed.maxY > maxY) maxY = parsed.maxY;
    if (parsed.minZ < minZ) minZ = parsed.minZ;
    if (parsed.maxZ > maxZ) maxZ = parsed.maxZ;
    count += 1;
  }
  if (count === 0) return null;
  return finalizeParsedBounds(minX, maxX, minY, maxY, minZ, maxZ);
}

/**
 * Extracts real 3D local bounds `{ min, max, minX, maxX, minY, maxY, minZ, maxZ, sizeX, sizeY, sizeZ }`
 * from a Track C pack entry (`entry.bounds` or `entry.localBounds` or `entry.colliders`) or, when absent,
 * directly from `new THREE.Box3().setFromObject(builtObject3D)`.
 *
 * NEVER falls back to fake hardcoded 2.8m / 3.8m building radii.
 *
 * @param {object | null} entry
 * @param {THREE.Object3D | null} [builtObject3D=null]
 */
export function extractRealEntryLocalBounds(entry, builtObject3D = null) {
  const direct =
    parseBoundsCandidate(entry?.bounds) ||
    parseBoundsCandidate(entry?.localBounds) ||
    parseBoundsCandidate(entry?.buildingMeta?.bounds) ||
    extractColliderUnionBounds(entry?.colliders) ||
    extractColliderUnionBounds(entry?.buildingMeta?.colliders);

  if (direct) {
    return { ...direct, source: 'entry_bounds' };
  }

  if (builtObject3D && (builtObject3D.isObject3D || typeof builtObject3D.traverse === 'function')) {
    const savedPos = builtObject3D.position ? builtObject3D.position.clone() : null;
    const savedRot = builtObject3D.rotation ? builtObject3D.rotation.clone() : null;
    const savedScale = builtObject3D.scale ? builtObject3D.scale.clone() : null;

    if (savedPos) builtObject3D.position.set(0, 0, 0);
    if (savedRot) builtObject3D.rotation.set(0, 0, 0);
    if (savedScale) builtObject3D.scale.set(1, 1, 1);
    if (typeof builtObject3D.updateMatrixWorld === 'function') {
      builtObject3D.updateMatrixWorld(true);
    }

    const box = new THREE.Box3().setFromObject(builtObject3D);

    if (savedPos) builtObject3D.position.copy(savedPos);
    if (savedRot) builtObject3D.rotation.copy(savedRot);
    if (savedScale) builtObject3D.scale.copy(savedScale);
    if (typeof builtObject3D.updateMatrixWorld === 'function') {
      builtObject3D.updateMatrixWorld(true);
    }

    if (!box.isEmpty()) {
      const fromBox = finalizeParsedBounds(
        box.min.x,
        box.max.x,
        box.min.y,
        box.max.y,
        box.min.z,
        box.max.z
      );
      if (fromBox) {
        return { ...fromBox, source: 'object3d_box3' };
      }
    }

    const cached = parseBoundsCandidate(builtObject3D.userData?.localBounds);
    if (cached) {
      return { ...cached, source: 'object3d_userdata_bounds' };
    }
  }

  throw new TypeError(
    `extractRealEntryLocalBounds: missing valid localBounds on entry (${entry?.assetId || entry?.id || 'unknown'}) and builtObject3D`
  );
}

/**
 * Creates an exact world-space 2D Oriented Bounding Box (OBB) from local X/Z bounds,
 * pivot `(cx, cz)`, right-handed Three.js `yawRad` around +Y, and uniform `scale`.
 *
 * @param {object} spec
 * @param {number} spec.cx
 * @param {number} spec.cz
 * @param {number} [spec.minX]
 * @param {number} [spec.maxX]
 * @param {number} [spec.minZ]
 * @param {number} [spec.maxZ]
 * @param {object} [spec.localBounds]
 * @param {number} [spec.yawRad=0]
 * @param {number} [spec.scale=1]
 * @param {string} [spec.id='']
 * @param {string} [spec.kind='building']
 */
export function createRotatedObb2D({
  cx,
  cz,
  minX,
  maxX,
  minZ,
  maxZ,
  localBounds = null,
  yawRad = 0,
  scale = 1,
  id = '',
  kind = 'building',
  minY = 0,
  maxY = 4,
  baseY = 0,
} = {}) {
  const lb = localBounds ? parseBoundsCandidate(localBounds) : null;
  const rawMinX = isFiniteNum(Number(minX)) ? Number(minX) : lb ? lb.minX : NaN;
  const rawMaxX = isFiniteNum(Number(maxX)) ? Number(maxX) : lb ? lb.maxX : NaN;
  const rawMinZ = isFiniteNum(Number(minZ)) ? Number(minZ) : lb ? lb.minZ : NaN;
  const rawMaxZ = isFiniteNum(Number(maxZ)) ? Number(maxZ) : lb ? lb.maxZ : NaN;

  if (
    !isFiniteNum(Number(cx)) ||
    !isFiniteNum(Number(cz)) ||
    !isFiniteNum(rawMinX) ||
    !isFiniteNum(rawMaxX) ||
    !isFiniteNum(rawMinZ) ||
    !isFiniteNum(rawMaxZ)
  ) {
    throw new TypeError('createRotatedObb2D requires finite cx, cz, minX, maxX, minZ, maxZ');
  }

  const pivotX = Number(cx);
  const pivotZ = Number(cz);
  const s = Math.max(1e-4, isFiniteNum(Number(scale)) && Number(scale) > 0 ? Number(scale) : 1);
  const yaw = isFiniteNum(Number(yawRad)) ? Number(yawRad) : 0;

  const loX = Math.min(rawMinX, rawMaxX) * s;
  const hiX = Math.max(rawMinX, rawMaxX) * s;
  const loZ = Math.min(rawMinZ, rawMaxZ) * s;
  const hiZ = Math.max(rawMinZ, rawMaxZ) * s;

  const hx = Math.max(1e-4, (hiX - loX) * 0.5);
  const hz = Math.max(1e-4, (hiZ - loZ) * 0.5);
  const localCenterX = (loX + hiX) * 0.5;
  const localCenterZ = (loZ + hiZ) * 0.5;

  // Right-handed Three.js Object3D.rotation.y = yaw:
  // local +X -> (cos(yaw), -sin(yaw)), local +Z -> (sin(yaw), cos(yaw))
  const cosY = Math.cos(yaw);
  const sinY = Math.sin(yaw);
  const ux = cosY;
  const uz = -sinY;
  const vx = sinY;
  const vz = cosY;

  const worldCx = pivotX + localCenterX * ux + localCenterZ * vx;
  const worldCz = pivotZ + localCenterX * uz + localCenterZ * vz;

  const corners = [
    {
      x: worldCx - hx * ux - hz * vx,
      z: worldCz - hx * uz - hz * vz,
    },
    {
      x: worldCx + hx * ux - hz * vx,
      z: worldCz + hx * uz - hz * vz,
    },
    {
      x: worldCx + hx * ux + hz * vx,
      z: worldCz + hx * uz + hz * vz,
    },
    {
      x: worldCx - hx * ux + hz * vx,
      z: worldCz - hx * uz + hz * vz,
    },
  ];

  const aabbHalfX = hx * Math.abs(ux) + hz * Math.abs(vx);
  const aabbHalfZ = hx * Math.abs(uz) + hz * Math.abs(vz);
  const effMinY = (isFiniteNum(Number(baseY)) ? Number(baseY) : 0) + (lb ? lb.minY : Number(minY) || 0) * s;
  const effMaxY = (isFiniteNum(Number(baseY)) ? Number(baseY) : 0) + (lb ? lb.maxY : Number(maxY) || 4) * s;

  const aabb = {
    minX: worldCx - aabbHalfX,
    maxX: worldCx + aabbHalfX,
    minZ: worldCz - aabbHalfZ,
    maxZ: worldCz + aabbHalfZ,
    minY: effMinY,
    maxY: effMaxY,
  };

  return {
    id: String(id || ''),
    kind: String(kind || 'building'),
    pivotX,
    pivotZ,
    worldCx,
    worldCz,
    centerX: worldCx,
    centerZ: worldCz,
    hx,
    hz,
    ux,
    uz,
    vx,
    vz,
    yawRad: yaw,
    scale: s,
    corners,
    aabb,
    enclosingAabb: aabb,
    boundingRadius: Math.hypot(hx, hz),
  };
}

/**
 * Converts a world-space AABB `{ minX, maxX, minZ, maxZ }` into an axis-aligned 2D OBB.
 */
export function createObbFromAabb2D(aabb, id = '', kind = 'exclusion') {
  if (!aabb) return null;
  const minX = Number(aabb.minX ?? aabb.min?.x);
  const maxX = Number(aabb.maxX ?? aabb.max?.x);
  const minZ = Number(aabb.minZ ?? aabb.min?.z);
  const maxZ = Number(aabb.maxZ ?? aabb.max?.z);
  if (!isFiniteNum(minX) || !isFiniteNum(maxX) || !isFiniteNum(minZ) || !isFiniteNum(maxZ)) {
    return null;
  }
  const cx = (minX + maxX) * 0.5;
  const cz = (minZ + maxZ) * 0.5;
  const hx = Math.max(1e-4, Math.abs(maxX - minX) * 0.5);
  const hz = Math.max(1e-4, Math.abs(maxZ - minZ) * 0.5);
  return createRotatedObb2D({
    cx,
    cz,
    minX: -hx,
    maxX: hx,
    minZ: -hz,
    maxZ: hz,
    yawRad: 0,
    scale: 1,
    id: id || aabb.id || '',
    kind,
  });
}

function pointToObbUnsignedDistance2D(px, pz, obb) {
  const dx = px - obb.worldCx;
  const dz = pz - obb.worldCz;
  const qx = Math.max(0, Math.abs(dx * obb.ux + dz * obb.uz) - obb.hx);
  const qz = Math.max(0, Math.abs(dx * obb.vx + dz * obb.vz) - obb.hz);
  return Math.hypot(qx, qz);
}

function pointToSegmentDistance2D(px, pz, ax, az, bx, bz) {
  const vx = bx - ax;
  const vz = bz - az;
  const lenSq = vx * vx + vz * vz;
  if (lenSq <= 1e-12) {
    return Math.hypot(px - ax, pz - az);
  }
  let t = ((px - ax) * vx + (pz - az) * vz) / lenSq;
  if (t < 0) t = 0;
  else if (t > 1) t = 1;
  return Math.hypot(px - (ax + vx * t), pz - (az + vz * t));
}

function doesSegmentIntersectLocalAabb2D(ax, az, bx, bz, hx, hz) {
  let tMin = 0.0;
  let tMax = 1.0;
  const dx = bx - ax;
  const dz = bz - az;

  if (Math.abs(dx) <= 1e-12) {
    if (ax < -hx || ax > hx) return false;
  } else {
    const invDx = 1.0 / dx;
    let t1 = (-hx - ax) * invDx;
    let t2 = (hx - ax) * invDx;
    if (t1 > t2) {
      const tmp = t1;
      t1 = t2;
      t2 = tmp;
    }
    if (t1 > tMin) tMin = t1;
    if (t2 < tMax) tMax = t2;
    if (tMin > tMax) return false;
  }

  if (Math.abs(dz) <= 1e-12) {
    if (az < -hz || az > hz) return false;
  } else {
    const invDz = 1.0 / dz;
    let t1 = (-hz - az) * invDz;
    let t2 = (hz - az) * invDz;
    if (t1 > t2) {
      const tmp = t1;
      t1 = t2;
      t2 = tmp;
    }
    if (t1 > tMin) tMin = t1;
    if (t2 < tMax) tMax = t2;
    if (tMin > tMax) return false;
  }

  return tMax >= tMin;
}

/**
 * Exact Separating Axis Theorem (SAT) + Euclidean edge-to-edge clearance distance in meters
 * between two 2D OBBs:
 *   - `<= 0` when touching (`0`) or overlapping (`< 0`, signed SAT penetration depth)
 *   - `> 0` true Euclidean eave-to-eave / corner-to-eave clearance gap in meters when separated
 */
export function obbEdgeDistance2D(obbA, obbB) {
  if (!obbA || !obbB) return Infinity;

  const dx = obbB.worldCx - obbA.worldCx;
  const dz = obbB.worldCz - obbA.worldCz;

  const axes = [
    [obbA.ux, obbA.uz],
    [obbA.vx, obbA.vz],
    [obbB.ux, obbB.uz],
    [obbB.vx, obbB.vz],
  ];

  let maxAxisGap = -Infinity;
  for (let i = 0; i < 4; i += 1) {
    const ax = axes[i][0];
    const az = axes[i][1];
    const centerProj = Math.abs(dx * ax + dz * az);
    const rA =
      obbA.hx * Math.abs(obbA.ux * ax + obbA.uz * az) +
      obbA.hz * Math.abs(obbA.vx * ax + obbA.vz * az);
    const rB =
      obbB.hx * Math.abs(obbB.ux * ax + obbB.uz * az) +
      obbB.hz * Math.abs(obbB.vx * ax + obbB.vz * az);
    const gap = centerProj - (rA + rB);
    if (gap > maxAxisGap) {
      maxAxisGap = gap;
    }
  }

  // All 4 separating axes overlap or touch -> return negative penetration depth (or 0 when touching)
  if (maxAxisGap <= 0) {
    return maxAxisGap;
  }

  // Strictly disjoint convex rectangles -> exact Euclidean distance is achieved at one of the 8 corners
  let minEuclidean = Infinity;
  const cornersA = obbA.corners;
  const cornersB = obbB.corners;
  for (let i = 0; i < 4; i += 1) {
    const dA = pointToObbUnsignedDistance2D(cornersA[i].x, cornersA[i].z, obbB);
    if (dA < minEuclidean) minEuclidean = dA;
    const dB = pointToObbUnsignedDistance2D(cornersB[i].x, cornersB[i].z, obbA);
    if (dB < minEuclidean) minEuclidean = dB;
  }
  return minEuclidean;
}

/**
 * Returns `true` if `obbEdgeDistance2D(obbA, obbB) < minClearanceM`
 * (or strictly overlapping when `minClearanceM === 0` and `obbEdgeDistance2D < 0`).
 */
export function doesObbOverlapObb2D(obbA, obbB, minClearanceM = 0) {
  const clearance = Number(minClearanceM) || 0;
  return obbEdgeDistance2D(obbA, obbB) < clearance;
}

/**
 * Computes exact unsigned minimum Euclidean distance in meters from segment `(ax, az) -> (bx, bz)`
 * to rotated 2D OBB (`0` if segment intersects OBB interior or boundary).
 */
export function segmentToObbDistance2D(obb, ax, az, bx, bz) {
  if (!obb) return Infinity;
  const adx = ax - obb.worldCx;
  const adz = az - obb.worldCz;
  const bdx = bx - obb.worldCx;
  const bdz = bz - obb.worldCz;

  const alx = adx * obb.ux + adz * obb.uz;
  const alz = adx * obb.vx + adz * obb.vz;
  const blx = bdx * obb.ux + bdz * obb.uz;
  const blz = bdx * obb.vx + bdz * obb.vz;

  const hx = obb.hx;
  const hz = obb.hz;

  if (doesSegmentIntersectLocalAabb2D(alx, alz, blx, blz, hx, hz)) {
    return 0;
  }

  const dEndA = Math.hypot(Math.max(0, Math.abs(alx) - hx), Math.max(0, Math.abs(alz) - hz));
  const dEndB = Math.hypot(Math.max(0, Math.abs(blx) - hx), Math.max(0, Math.abs(blz) - hz));
  let best = Math.min(dEndA, dEndB);

  const c0 = pointToSegmentDistance2D(-hx, -hz, alx, alz, blx, blz);
  if (c0 < best) best = c0;
  const c1 = pointToSegmentDistance2D(hx, -hz, alx, alz, blx, blz);
  if (c1 < best) best = c1;
  const c2 = pointToSegmentDistance2D(hx, hz, alx, alz, blx, blz);
  if (c2 < best) best = c2;
  const c3 = pointToSegmentDistance2D(-hx, hz, alx, alz, blx, blz);
  if (c3 < best) best = c3;

  return best;
}

/**
 * Exact capsule / road corridor vs rotated OBB overlap check for roads, avenues, and sightlines.
 */
export function doesObbOverlapSegmentCorridor2D(
  obb,
  ax,
  az,
  bx,
  bz,
  corridorHalfWidthM = 4.0
) {
  if (!obb) return false;
  const hw = Math.max(0, isFiniteNum(Number(corridorHalfWidthM)) ? Number(corridorHalfWidthM) : 4.0);
  const dist = segmentToObbDistance2D(obb, Number(ax), Number(az), Number(bx), Number(bz));
  return hw <= 0 ? dist <= 1e-7 : dist < hw;
}

/**
 * Signed distance from a circle `(cx, cz, radiusM)` to a rotated 2D OBB (`< 0` when overlapping).
 */
export function circleToObbSignedDistance2D(cx, cz, radiusM, obb) {
  if (!obb) return Infinity;
  const dx = Number(cx) - obb.worldCx;
  const dz = Number(cz) - obb.worldCz;
  const lx = dx * obb.ux + dz * obb.uz;
  const lz = dx * obb.vx + dz * obb.vz;

  const qx = Math.abs(lx) - obb.hx;
  const qz = Math.abs(lz) - obb.hz;
  const outsideDist = Math.hypot(Math.max(qx, 0), Math.max(qz, 0));
  const insideDist = Math.min(Math.max(qx, qz), 0);
  const r = Math.max(0, Number(radiusM) || 0);
  return outsideDist + insideDist - r;
}

/**
 * Exact tree-trunk / street-prop circle vs rotated building OBB overlap check.
 */
export function doesCircleOverlapObb2D(cx, cz, radiusM, obb, extraClearanceM = 0) {
  if (!obb) return false;
  const clearance = Number(extraClearanceM) || 0;
  const signedEdgeGap = circleToObbSignedDistance2D(cx, cz, radiusM, obb);
  return clearance <= 0 && (Number(radiusM) || 0) <= 0
    ? signedEdgeGap <= 1e-7
    : signedEdgeGap < clearance;
}
