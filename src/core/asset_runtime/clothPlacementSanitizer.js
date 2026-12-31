/**
 * @file src/core/asset_runtime/clothPlacementSanitizer.js
 * Shared, deterministic, zero-Three.js geometry-aware sanitizer for architectural
 * `clothParts[]` (banners, pennants, flags, awnings).
 *
 * Guarantees identical sanitized cloth placement across:
 *  - JS Three.js Showcase & Runtime (`KineticAndWaterDriver` / `PackAssetRuntime` / `assetViewerApp`)
 *  - Offline multi-angle PNG contact-sheet renderer (`scripts/engineering/render-voxel-contact-sheet.mjs`)
 *  - Neutral Godot catalog exporter (`scripts/export/export-assets.mjs`)
 *
 * Pure data only: zero `three` imports, zero non-deterministic randomness,
 * zero Unicode emoji, zero spaced middle-dot characters.
 */

const EPS = 1e-6;
const HALF_PI = Math.PI * 0.5;
const TWO_PI = Math.PI * 2;

const AWNING_KIND_RE = /awning|canopy|tent|sail|tarp|bunting|pennant_rope|roof_drape|shade_sail/i;
const SKIP_MESH_NAME_RE = /^(?:cloth_wind|glass_window|water_|fixture_water_|exterior_lod)/i;
const SKIP_MATERIAL_KEY_RE = /^(?:cloth|glass|water|translucent_water|emissive_glass)/i;

const CARDINAL_NORMALS = Object.freeze([
  Object.freeze({ name: '+Z', nx: 0, nz: 1, tx: 1, tz: 0, yaw: 0 }),
  Object.freeze({ name: '-Z', nx: 0, nz: -1, tx: -1, tz: 0, yaw: Math.PI }),
  Object.freeze({ name: '+X', nx: 1, nz: 0, tx: 0, tz: -1, yaw: HALF_PI }),
  Object.freeze({ name: '-X', nx: -1, nz: 0, tx: 0, tz: 1, yaw: -HALF_PI }),
]);

const DEFAULT_OPTIONS = Object.freeze({
  clearanceM: 0.045,
  maxPinDistanceM: 0.115,
  orphanSearchRadiusM: 0.45,
  minGroundClearanceM: 0.05,
  targetGroundClearanceM: 0.08,
  minBackingRatio: 0.58,
  windowMarginM: 0.14,
  doorMarginM: 0.16,
  siblingGapM: 0.08,
  maxLateralShiftM: 3.25,
  lateralStepM: 0.25,
});

function round4(n) {
  const v = Math.round(n * 10000) / 10000;
  return v === 0 ? 0 : v;
}

function round5(n) {
  const v = Math.round(n * 100000) / 100000;
  return v === 0 ? 0 : v;
}

function isFiniteNum(v) {
  return typeof v === 'number' && Number.isFinite(v);
}

function normalizeAngle(rad) {
  let a = rad % TWO_PI;
  if (a > Math.PI) a -= TWO_PI;
  if (a <= -Math.PI) a += TWO_PI;
  return Math.abs(a) < 1e-7 ? 0 : a;
}

export function isArchitecturalCategory(category) {
  return category === 'building' || category === 'complex';
}

export function isXpbdGarmentCloth(part) {
  if (!part || typeof part !== 'object' || Array.isArray(part)) return false;
  if (part.position !== undefined || part.size !== undefined) return false;
  return (
    (typeof part.socketId === 'string' && part.socketId.trim().length > 0) ||
    (Array.isArray(part.anchorBones) && part.anchorBones.length > 0) ||
    typeof part.minClearanceM === 'number' ||
    typeof part.maxBackwardPenetrationM === 'number' ||
    (typeof part.bone === 'string' && part.bone.trim().length > 0 && typeof part.pinnedEdge === 'string' && part.pinnedEdge.trim().length > 0)
  );
}

// ============================================================================
// 1. Pure-JS Minimal 3D Math (Zero Three.js Imports)
// ============================================================================

function mat4Identity() {
  return new Float64Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
}

function mat4Multiply(a, b) {
  const out = new Float64Array(16);
  for (let col = 0; col < 4; col += 1) {
    const b0 = b[col * 4];
    const b1 = b[col * 4 + 1];
    const b2 = b[col * 4 + 2];
    const b3 = b[col * 4 + 3];
    out[col * 4] = a[0] * b0 + a[4] * b1 + a[8] * b2 + a[12] * b3;
    out[col * 4 + 1] = a[1] * b0 + a[5] * b1 + a[9] * b2 + a[13] * b3;
    out[col * 4 + 2] = a[2] * b0 + a[6] * b1 + a[10] * b2 + a[14] * b3;
    out[col * 4 + 3] = a[3] * b0 + a[7] * b1 + a[11] * b2 + a[15] * b3;
  }
  return out;
}

function eulerToQuat(rx, ry, rz, order = 'XYZ') {
  const c1 = Math.cos(rx * 0.5);
  const s1 = Math.sin(rx * 0.5);
  const c2 = Math.cos(ry * 0.5);
  const s2 = Math.sin(ry * 0.5);
  const c3 = Math.cos(rz * 0.5);
  const s3 = Math.sin(rz * 0.5);
  switch (String(order || 'XYZ').toUpperCase()) {
    case 'YXZ':
      return [s1 * c2 * c3 + c1 * s2 * s3, c1 * s2 * c3 - s1 * c2 * s3, c1 * c2 * s3 - s1 * s2 * c3, c1 * c2 * c3 + s1 * s2 * s3];
    case 'ZXY':
      return [s1 * c2 * c3 - c1 * s2 * s3, c1 * s2 * c3 + s1 * c2 * s3, c1 * c2 * s3 + s1 * s2 * c3, c1 * c2 * c3 - s1 * s2 * s3];
    case 'ZYX':
      return [s1 * c2 * c3 - c1 * s2 * s3, c1 * s2 * c3 + s1 * c2 * s3, c1 * c2 * s3 - s1 * s2 * c3, c1 * c2 * c3 + s1 * s2 * s3];
    case 'YZX':
      return [s1 * c2 * c3 + c1 * s2 * s3, c1 * s2 * c3 + s1 * c2 * s3, c1 * c2 * s3 - s1 * s2 * c3, c1 * c2 * c3 - s1 * s2 * s3];
    case 'XZY':
      return [s1 * c2 * c3 - c1 * s2 * s3, c1 * s2 * c3 - s1 * c2 * s3, c1 * c2 * s3 + s1 * s2 * c3, c1 * c2 * c3 + s1 * s2 * s3];
    default:
      return [s1 * c2 * c3 + c1 * s2 * s3, c1 * s2 * c3 - s1 * c2 * s3, c1 * c2 * s3 + s1 * s2 * c3, c1 * c2 * c3 - s1 * s2 * s3];
  }
}

function rotateVecByEuler(vx, vy, vz, rx, ry, rz) {
  const [qx, qy, qz, qw] = eulerToQuat(rx, ry, rz, 'XYZ');
  const ix = qw * vx + qy * vz - qz * vy;
  const iy = qw * vy + qz * vx - qx * vz;
  const iz = qw * vz + qx * vy - qy * vx;
  const iw = -qx * vx - qy * vy - qz * vz;
  return [
    ix * qw + iw * -qx + iy * -qz - iz * -qy,
    iy * qw + iw * -qy + iz * -qx - ix * -qz,
    iz * qw + iw * -qz + ix * -qy - iy * -qx,
  ];
}

function composeTRS(pos, quat, scl) {
  const [px, py, pz] = pos;
  const [qx, qy, qz, qw] = quat;
  const [sx, sy, sz] = scl;
  const x2 = qx + qx;
  const y2 = qy + qy;
  const z2 = qz + qz;
  const xx = qx * x2;
  const xy = qx * y2;
  const xz = qx * z2;
  const yy = qy * y2;
  const yz = qy * z2;
  const zz = qz * z2;
  const wx = qw * x2;
  const wy = qw * y2;
  const wz = qw * z2;
  return new Float64Array([
    (1 - (yy + zz)) * sx, (xy + wz) * sx, (xz - wy) * sx, 0,
    (xy - wz) * sy, (1 - (xx + zz)) * sy, (yz + wx) * sy, 0,
    (xz + wy) * sz, (yz - wx) * sz, (1 - (xx + yy)) * sz, 0,
    px, py, pz, 1,
  ]);
}

function readVec3(v, fallback) {
  if (!v) return fallback;
  if (Array.isArray(v) || ArrayBuffer.isView(v)) {
    return [
      isFiniteNum(v[0]) ? v[0] : fallback[0],
      isFiniteNum(v[1]) ? v[1] : fallback[1],
      isFiniteNum(v[2]) ? v[2] : fallback[2],
    ];
  }
  if (typeof v === 'object') {
    return [
      isFiniteNum(v.x) ? v.x : fallback[0],
      isFiniteNum(v.y) ? v.y : fallback[1],
      isFiniteNum(v.z) ? v.z : fallback[2],
    ];
  }
  return fallback;
}

function readNodeLocalMatrix(node) {
  if (!node || typeof node !== 'object') return mat4Identity();
  if ((Array.isArray(node.matrix) || ArrayBuffer.isView(node.matrix)) && node.matrix.length === 16) {
    return Float64Array.from(node.matrix, Number);
  }
  if (node.matrix?.elements?.length === 16 && node.matrixAutoUpdate === false) {
    return Float64Array.from(node.matrix.elements, Number);
  }
  const pos = readVec3(node.position, [0, 0, 0]);
  const scl = readVec3(node.scale, [1, 1, 1]);
  const q = node.quaternion;
  let quat = [0, 0, 0, 1];
  const hasNonIdQuat =
    q &&
    ((Array.isArray(q) || ArrayBuffer.isView(q))
      ? q.length >= 4 && (q[0] !== 0 || q[1] !== 0 || q[2] !== 0 || q[3] !== 1)
      : typeof q === 'object' && isFiniteNum(q.w) && (q.x !== 0 || q.y !== 0 || q.z !== 0 || q.w !== 1));
  const r = node.rotation;
  const hasEuler =
    r &&
    ((isFiniteNum(r.x) && r.x !== 0) ||
      (isFiniteNum(r.y) && r.y !== 0) ||
      (isFiniteNum(r.z) && r.z !== 0) ||
      (Array.isArray(r) && (r[0] || r[1] || r[2])));
  if (hasNonIdQuat) {
    quat = Array.isArray(q) || ArrayBuffer.isView(q) ? [q[0], q[1], q[2], q[3]] : [q.x, q.y, q.z, q.w];
  } else if (hasEuler) {
    const rx = isFiniteNum(r.x) ? r.x : Array.isArray(r) ? Number(r[0] || 0) : 0;
    const ry = isFiniteNum(r.y) ? r.y : Array.isArray(r) ? Number(r[1] || 0) : 0;
    const rz = isFiniteNum(r.z) ? r.z : Array.isArray(r) ? Number(r[2] || 0) : 0;
    quat = eulerToQuat(rx, ry, rz, r.order || 'XYZ');
  }
  return composeTRS(pos, quat, scl);
}

function transformPoint(m, x, y, z) {
  return [
    m[0] * x + m[4] * y + m[8] * z + m[12],
    m[1] * x + m[5] * y + m[9] * z + m[13],
    m[2] * x + m[6] * y + m[10] * z + m[14],
  ];
}

// ============================================================================
// 2. Exact Point-to-Triangle Distance & Ray-Triangle Intersection
// ============================================================================

/**
 * Closest point on triangle (ax,ay,az)-(bx,by,bz)-(cx,cy,cz) to point (px,py,pz).
 * Writes [distSq, qx, qy, qz] into `out`. Zero heap allocations.
 */
function closestPointOnTriangleSq(px, py, pz, ax, ay, az, bx, by, bz, cx, cy, cz, out) {
  const abx = bx - ax, aby = by - ay, abz = bz - az;
  const acx = cx - ax, acy = cy - ay, acz = cz - az;
  const apx = px - ax, apy = py - ay, apz = pz - az;

  const d1 = abx * apx + aby * apy + abz * apz;
  const d2 = acx * apx + acy * apy + acz * apz;
  if (d1 <= 0 && d2 <= 0) {
    const dx = px - ax, dy = py - ay, dz = pz - az;
    out[0] = dx * dx + dy * dy + dz * dz;
    out[1] = ax; out[2] = ay; out[3] = az;
    return;
  }

  const bpx = px - bx, bpy = py - by, bpz = pz - bz;
  const d3 = abx * bpx + aby * bpy + abz * bpz;
  const d4 = acx * bpx + acy * bpy + acz * bpz;
  if (d3 >= 0 && d4 <= d3) {
    const dx = px - bx, dy = py - by, dz = pz - bz;
    out[0] = dx * dx + dy * dy + dz * dz;
    out[1] = bx; out[2] = by; out[3] = bz;
    return;
  }

  const vc = d1 * d4 - d3 * d2;
  if (vc <= 0 && d1 >= 0 && d3 <= 0) {
    const v = d1 / (d1 - d3);
    const qx = ax + v * abx, qy = ay + v * aby, qz = az + v * abz;
    const dx = px - qx, dy = py - qy, dz = pz - qz;
    out[0] = dx * dx + dy * dy + dz * dz;
    out[1] = qx; out[2] = qy; out[3] = qz;
    return;
  }

  const cpx = px - cx, cpy = py - cy, cpz = pz - cz;
  const d5 = abx * cpx + aby * cpy + abz * cpz;
  const d6 = acx * cpx + acy * cpy + acz * cpz;
  if (d6 >= 0 && d5 <= d6) {
    const dx = px - cx, dy = py - cy, dz = pz - cz;
    out[0] = dx * dx + dy * dy + dz * dz;
    out[1] = cx; out[2] = cy; out[3] = cz;
    return;
  }

  const vb = d5 * d2 - d1 * d6;
  if (vb <= 0 && d2 >= 0 && d6 <= 0) {
    const w = d2 / (d2 - d6);
    const qx = ax + w * acx, qy = ay + w * acy, qz = az + w * acz;
    const dx = px - qx, dy = py - qy, dz = pz - qz;
    out[0] = dx * dx + dy * dy + dz * dz;
    out[1] = qx; out[2] = qy; out[3] = qz;
    return;
  }

  const va = d3 * d6 - d5 * d4;
  if (va <= 0 && (d4 - d3) >= 0 && (d5 - d6) >= 0) {
    const w = (d4 - d3) / ((d4 - d3) + (d5 - d6));
    const qx = bx + w * (cx - bx), qy = by + w * (cy - by), qz = bz + w * (cz - bz);
    const dx = px - qx, dy = py - qy, dz = pz - qz;
    out[0] = dx * dx + dy * dy + dz * dz;
    out[1] = qx; out[2] = qy; out[3] = qz;
    return;
  }

  const denom = 1 / (va + vb + vc);
  const v = vb * denom;
  const w = vc * denom;
  const qx = ax + abx * v + acx * w;
  const qy = ay + aby * v + acy * w;
  const qz = az + abz * v + acz * w;
  const dx = px - qx, dy = py - qy, dz = pz - qz;
  out[0] = dx * dx + dy * dy + dz * dz;
  out[1] = qx; out[2] = qy; out[3] = qz;
}

/**
 * Moller-Trumbore ray-triangle intersection. Returns hit distance t >= 0 or -1.
 */
function intersectRayTriangle(ox, oy, oz, dx, dy, dz, ax, ay, az, bx, by, bz, cx, cy, cz, maxDist) {
  const e1x = bx - ax, e1y = by - ay, e1z = bz - az;
  const e2x = cx - ax, e2y = cy - ay, e2z = cz - az;
  const hx = dy * e2z - dz * e2y;
  const hy = dz * e2x - dx * e2z;
  const hz = dx * e2y - dy * e2x;
  const a = e1x * hx + e1y * hy + e1z * hz;
  if (a > -1e-9 && a < 1e-9) return -1;
  const f = 1 / a;
  const sx = ox - ax, sy = oy - ay, sz = oz - az;
  const u = f * (sx * hx + sy * hy + sz * hz);
  if (u < -1e-6 || u > 1 + 1e-6) return -1;
  const qx = sy * e1z - sz * e1y;
  const qy = sz * e1x - sx * e1z;
  const qz = sx * e1y - sy * e1x;
  const v = f * (dx * qx + dy * qy + dz * qz);
  if (v < -1e-6 || u + v > 1 + 1e-6) return -1;
  const t = f * (e2x * qx + e2y * qy + e2z * qz);
  if (t >= 1e-5 && t <= maxDist) return t;
  return -1;
}

// ============================================================================
// 3. Unified Solid Occupancy Sampler (Triangles, VoxelCraftGrid, or BBoxes)
// ============================================================================

function appendBoxTriangles(triOut, minX, minY, minZ, maxX, maxY, maxZ) {
  if (!(maxX > minX && maxY > minY && maxZ > minZ)) return;
  const pushQuad = (x0, y0, z0, x1, y1, z1, x2, y2, z2, x3, y3, z3) => {
    triOut.push(x0, y0, z0, x1, y1, z1, x2, y2, z2);
    triOut.push(x0, y0, z0, x2, y2, z2, x3, y3, z3);
  };
  // +Z
  pushQuad(minX, minY, maxZ, maxX, minY, maxZ, maxX, maxY, maxZ, minX, maxY, maxZ);
  // -Z
  pushQuad(maxX, minY, minZ, minX, minY, minZ, minX, maxY, minZ, maxX, maxY, minZ);
  // +X
  pushQuad(maxX, minY, maxZ, maxX, minY, minZ, maxX, maxY, minZ, maxX, maxY, maxZ);
  // -X
  pushQuad(minX, minY, minZ, minX, minY, maxZ, minX, maxY, maxZ, minX, maxY, minZ);
  // +Y
  pushQuad(minX, maxY, maxZ, maxX, maxY, maxZ, maxX, maxY, minZ, minX, maxY, minZ);
  // -Y
  pushQuad(minX, minY, minZ, maxX, minY, minZ, maxX, minY, maxZ, minX, minY, maxZ);
}

function buildVoxelGridSampler(grid, options = {}) {
  const { dimX, dimY, dimZ, cells } = grid;
  const vs = isFiniteNum(options.voxelSizeMeters)
    ? options.voxelSizeMeters
    : isFiniteNum(grid.voxelSizeMeters)
      ? grid.voxelSizeMeters
      : 0.0625;
  const strideZ = grid._strideZ ?? dimX;
  const strideY = grid._strideY ?? dimX * dimZ;

  let minVX = dimX, maxVX = -1;
  let minVY = dimY, maxVY = -1;
  let minVZ = dimZ, maxVZ = -1;
  let solidCount = 0;
  for (let y = 0; y < dimY; y += 1) {
    const yOff = y * strideY;
    for (let z = 0; z < dimZ; z += 1) {
      const zOff = yOff + z * strideZ;
      for (let x = 0; x < dimX; x += 1) {
        if (cells[zOff + x] !== 0) {
          solidCount += 1;
          if (x < minVX) minVX = x;
          if (x > maxVX) maxVX = x;
          if (y < minVY) minVY = y;
          if (y > maxVY) maxVY = y;
          if (z < minVZ) minVZ = z;
          if (z > maxVZ) maxVZ = z;
        }
      }
    }
  }
  if (solidCount === 0) return null;

  let offX;
  let offY;
  let offZ;
  if (options.bounds?.min && options.bounds?.max) {
    offX = options.bounds.min.x - minVX * vs;
    offY = options.bounds.min.y - minVY * vs;
    offZ = options.bounds.min.z - minVZ * vs;
  } else {
    const pivotOrigin = options.pivotOrigin || 'feet_bottom_center';
    if (pivotOrigin === 'grid_origin') {
      offX = 0;
      offY = 0;
      offZ = 0;
    } else {
      offX = -((minVX + maxVX + 1) * 0.5) * vs;
      offY = -minVY * vs;
      offZ = -((minVZ + maxVZ + 1) * 0.5) * vs;
    }
  }

  const bounds = {
    minX: minVX * vs + offX,
    minY: minVY * vs + offY,
    minZ: minVZ * vs + offZ,
    maxX: (maxVX + 1) * vs + offX,
    maxY: (maxVY + 1) * vs + offY,
    maxZ: (maxVZ + 1) * vs + offZ,
  };
  bounds.width = bounds.maxX - bounds.minX;
  bounds.height = bounds.maxY - bounds.minY;
  bounds.depth = bounds.maxZ - bounds.minZ;

  const isCellSolid = (ix, iy, iz) => {
    if (ix < 0 || ix >= dimX || iy < 0 || iy >= dimY || iz < 0 || iz >= dimZ) return false;
    return cells[iy * strideY + iz * strideZ + ix] !== 0;
  };

  const isInsideSolid = (x, y, z) => {
    const ix = Math.floor((x - offX) / vs);
    const iy = Math.floor((y - offY) / vs);
    const iz = Math.floor((z - offZ) / vs);
    return isCellSolid(ix, iy, iz);
  };

  const nearestSurface = (x, y, z, maxDist = 1.0) => {
    const cx = Math.floor((x - offX) / vs);
    const cy = Math.floor((y - offY) / vs);
    const cz = Math.floor((z - offZ) / vs);
    const r = Math.max(1, Math.ceil(maxDist / vs));
    const x0 = Math.max(minVX, cx - r);
    const x1 = Math.min(maxVX, cx + r);
    const y0 = Math.max(minVY, cy - r);
    const y1 = Math.min(maxVY, cy + r);
    const z0 = Math.max(minVZ, cz - r);
    const z1 = Math.min(maxVZ, cz + r);
    let bestSq = maxDist * maxDist;
    let found = false;
    let bx = x, by = y, bz = z;
    for (let iy = y0; iy <= y1; iy += 1) {
      const boxMinY = iy * vs + offY;
      const boxMaxY = boxMinY + vs;
      const qy = y < boxMinY ? boxMinY : y > boxMaxY ? boxMaxY : y;
      const dy = y - qy;
      const dySq = dy * dy;
      if (dySq > bestSq) continue;
      const yOff = iy * strideY;
      for (let iz = z0; iz <= z1; iz += 1) {
        const boxMinZ = iz * vs + offZ;
        const boxMaxZ = boxMinZ + vs;
        const qz = z < boxMinZ ? boxMinZ : z > boxMaxZ ? boxMaxZ : z;
        const dz = z - qz;
        const dyzSq = dySq + dz * dz;
        if (dyzSq > bestSq) continue;
        const zOff = yOff + iz * strideZ;
        for (let ix = x0; ix <= x1; ix += 1) {
          if (cells[zOff + ix] === 0) continue;
          const boxMinX = ix * vs + offX;
          const boxMaxX = boxMinX + vs;
          const qx = x < boxMinX ? boxMinX : x > boxMaxX ? boxMaxX : x;
          const dx = x - qx;
          const dSq = dyzSq + dx * dx;
          if (dSq < bestSq) {
            bestSq = dSq;
            bx = qx;
            by = qy;
            bz = qz;
            found = true;
          }
        }
      }
    }
    if (!found) return null;
    return { dist: Math.sqrt(bestSq), point: [bx, by, bz] };
  };

  const raycastAxis = (ox, oy, oz, axis, dirSign, maxDist) => {
    const step = vs * 0.5;
    const steps = Math.ceil(maxDist / step);
    const dx = axis === 0 ? dirSign : 0;
    const dy = axis === 1 ? dirSign : 0;
    const dz = axis === 2 ? dirSign : 0;
    let prevSolid = isInsideSolid(ox, oy, oz);
    for (let i = 1; i <= steps; i += 1) {
      const t = Math.min(maxDist, i * step);
      const px = ox + dx * t;
      const py = oy + dy * t;
      const pz = oz + dz * t;
      const solid = isInsideSolid(px, py, pz);
      if (solid && !prevSolid) {
        const cellCoord = axis === 0
          ? Math.floor((px - offX) / vs)
          : axis === 1
            ? Math.floor((py - offY) / vs)
            : Math.floor((pz - offZ) / vs);
        const off = axis === 0 ? offX : axis === 1 ? offY : offZ;
        const faceCoord = dirSign > 0 ? cellCoord * vs + off : (cellCoord + 1) * vs + off;
        const originCoord = axis === 0 ? ox : axis === 1 ? oy : oz;
        const exactDist = Math.abs(faceCoord - originCoord);
        return {
          dist: exactDist,
          coord: faceCoord,
          point: [
            axis === 0 ? faceCoord : ox,
            axis === 1 ? faceCoord : oy,
            axis === 2 ? faceCoord : oz,
          ],
        };
      }
      prevSolid = solid;
    }
    return null;
  };

  return {
    kind: 'voxel_grid',
    isSolidSampler: true,
    bounds,
    voxelSizeMeters: vs,
    triangleCount: 0,
    isInsideSolid,
    nearestSurface,
    raycastAxis,
  };
}

function collectTrianglesFromSource(source, triOut) {
  if (!source) return;

  // Case A: Array of AABB objects [{ min, max }]
  if (Array.isArray(source)) {
    for (const box of source) {
      if (!box || typeof box !== 'object') continue;
      const bMin = readVec3(box.min, null);
      const bMax = readVec3(box.max, null);
      if (bMin && bMax) {
        appendBoxTriangles(triOut, bMin[0], bMin[1], bMin[2], bMax[0], bMax[1], bMax[2]);
      }
    }
    return;
  }

  // Case B: PackedMesh from render-voxel-contact-sheet.mjs ({ pos, opaqueIdx })
  if (source.pos && source.opaqueIdx && ArrayBuffer.isView(source.pos) && ArrayBuffer.isView(source.opaqueIdx)) {
    const pos = source.pos;
    const idx = source.opaqueIdx;
    for (let i = 0; i + 2 < idx.length; i += 3) {
      const a = idx[i] * 3;
      const b = idx[i + 1] * 3;
      const c = idx[i + 2] * 3;
      triOut.push(pos[a], pos[a + 1], pos[a + 2], pos[b], pos[b + 1], pos[b + 2], pos[c], pos[c + 1], pos[c + 2]);
    }
    return;
  }

  // Case C: Built handle / Three.js Group / Pure-data object3D tree
  const rootNode = source.object3D || source.root || source.group || source;
  const seenNodes = new Set();
  const seenBackings = new Set();
  const backingIds = new WeakMap();
  let nextBackingId = 1;
  const getBackingId = (arr) => {
    const key = ArrayBuffer.isView(arr) ? arr.buffer : arr;
    let id = backingIds.get(key);
    if (!id) {
      id = nextBackingId;
      nextBackingId += 1;
      backingIds.set(key, id);
    }
    return id;
  };

  const addRawBuffer = (posArr, idxArr, worldMat, stride = 3, offset = 0) => {
    if (!posArr || posArr.length < 9) return;
    const isId =
      worldMat[0] === 1 && worldMat[5] === 1 && worldMat[10] === 1 && worldMat[15] === 1 &&
      worldMat[1] === 0 && worldMat[2] === 0 && worldMat[3] === 0 &&
      worldMat[4] === 0 && worldMat[6] === 0 && worldMat[7] === 0 &&
      worldMat[8] === 0 && worldMat[9] === 0 && worldMat[11] === 0 &&
      worldMat[12] === 0 && worldMat[13] === 0 && worldMat[14] === 0;
    const pushVtx = (vi) => {
      const base = offset + vi * stride;
      const x = posArr[base];
      const y = posArr[base + 1];
      const z = posArr[base + 2];
      if (isId) {
        triOut.push(x, y, z);
      } else {
        triOut.push(
          worldMat[0] * x + worldMat[4] * y + worldMat[8] * z + worldMat[12],
          worldMat[1] * x + worldMat[5] * y + worldMat[9] * z + worldMat[13],
          worldMat[2] * x + worldMat[6] * y + worldMat[10] * z + worldMat[14],
        );
      }
    };
    if (idxArr && idxArr.length >= 3) {
      for (let i = 0; i + 2 < idxArr.length; i += 3) {
        pushVtx(idxArr[i]);
        pushVtx(idxArr[i + 1]);
        pushVtx(idxArr[i + 2]);
      }
    } else {
      const vCount = Math.floor((posArr.length - offset) / stride);
      for (let i = 0; i + 2 < vCount; i += 3) {
        pushVtx(i);
        pushVtx(i + 1);
        pushVtx(i + 2);
      }
    }
  };

  const visit = (node, parentMat, depth) => {
    if (!node || typeof node !== 'object' || seenNodes.has(node) || depth > 48) return;
    if (node.visible === false) return;
    if (typeof node.name === 'string' && SKIP_MESH_NAME_RE.test(node.name)) return;
    seenNodes.add(node);

    const worldMat = mat4Multiply(parentMat, readNodeLocalMatrix(node));
    const mKey = `${Math.round(worldMat[12] * 1e3)},${Math.round(worldMat[13] * 1e3)},${Math.round(worldMat[14] * 1e3)},${Math.round(worldMat[0] * 1e3)},${Math.round(worldMat[5] * 1e3)},${Math.round(worldMat[10] * 1e3)}`;

    if (Array.isArray(node.buffers)) {
      for (const buf of node.buffers) {
        if (!buf?.positions || buf.positions.length < 9) continue;
        const matKey = String(buf.materialKey || buf.name || node.materialKey || '');
        if (SKIP_MATERIAL_KEY_RE.test(matKey)) continue;
        if (buf.material?.transparent && (buf.material.opacity ?? 1) < 0.85) continue;
        const bKey = `b:${getBackingId(buf.positions)}:${buf.positions.byteOffset || 0}:${buf.positions.length}:${mKey}`;
        if (seenBackings.has(bKey)) continue;
        seenBackings.add(bKey);
        addRawBuffer(buf.positions, buf.indices || null, worldMat);
      }
    }

    const geom = node.geometry;
    if (geom?.attributes?.position) {
      const mat = node.material;
      const matName = String(node.materialKey || node.sharedMaterialKey || mat?.name || '');
      const isSkipMat =
        SKIP_MATERIAL_KEY_RE.test(matName) ||
        (mat && mat.transparent && (mat.opacity ?? 1) < 0.85);
      if (!isSkipMat) {
        const posAttr = geom.attributes.position;
        const posArr = posAttr.array || posAttr.data?.array;
        const idxArr = geom.index?.array || null;
        if (posArr && posArr.length >= 9) {
          const stride = posAttr.itemSize || 3;
          const offset = posAttr.offset || 0;
          const baseId = `${getBackingId(posArr)}:${posArr.byteOffset || 0}:${posArr.length}`;
          if (node.isInstancedMesh && isFiniteNum(node.count) && node.count > 0 && node.instanceMatrix?.array) {
            const im = node.instanceMatrix.array;
            const cnt = Math.min(node.count, Math.floor(im.length / 16));
            for (let i = 0; i < cnt; i += 1) {
              const instMat = mat4Multiply(worldMat, Float64Array.from(im.subarray(i * 16, i * 16 + 16)));
              addRawBuffer(posArr, idxArr, instMat, stride, offset);
            }
          } else {
            const gKey = `g:${baseId}:${mKey}`;
            if (!seenBackings.has(gKey)) {
              seenBackings.add(gKey);
              addRawBuffer(posArr, idxArr, worldMat, stride, offset);
            }
          }
        }
      }
    }

    if (Array.isArray(node.children)) {
      for (let i = 0; i < node.children.length; i += 1) {
        visit(node.children[i], worldMat, depth + 1);
      }
    }
  };

  visit(rootNode, mat4Identity(), 0);
}

/**
 * Builds a deterministic, allocation-light CSR uniform-grid spatial index over
 * solid building geometry (VoxelCraftGrid, Three.js Group, pure-data handle,
 * PackedMesh, or BBox array).
 */
export function buildSolidOccupancySampler(geometrySource, options = {}) {
  if (!geometrySource) return null;
  if (geometrySource.isSolidSampler) return geometrySource;

  // Direct fast-path for VoxelCraftGrid
  if (
    geometrySource.cells &&
    Number.isInteger(geometrySource.dimX) &&
    Number.isInteger(geometrySource.dimY) &&
    Number.isInteger(geometrySource.dimZ)
  ) {
    return buildVoxelGridSampler(geometrySource, options);
  }

  const triList = [];
  collectTrianglesFromSource(geometrySource, triList);
  const triCount = Math.floor(triList.length / 9);
  if (triCount === 0) return null;

  const tris = Float32Array.from(triList);
  let minX = Infinity, minY = Infinity, minZ = Infinity;
  let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;
  for (let i = 0; i < tris.length; i += 3) {
    const x = tris[i], y = tris[i + 1], z = tris[i + 2];
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
    if (z < minZ) minZ = z;
    if (z > maxZ) maxZ = z;
  }
  if (!Number.isFinite(minX)) return null;

  const width = Math.max(0.01, maxX - minX);
  const height = Math.max(0.01, maxY - minY);
  const depth = Math.max(0.01, maxZ - minZ);
  const bounds = { minX, minY, minZ, maxX, maxY, maxZ, width, height, depth };

  // Precompute per-triangle AABBs for O(1) ray & closest-point rejection
  const triMinX = new Float32Array(triCount);
  const triMaxX = new Float32Array(triCount);
  const triMinY = new Float32Array(triCount);
  const triMaxY = new Float32Array(triCount);
  const triMinZ = new Float32Array(triCount);
  const triMaxZ = new Float32Array(triCount);
  for (let t = 0; t < triCount; t += 1) {
    const o = t * 9;
    const x0 = tris[o], y0 = tris[o + 1], z0 = tris[o + 2];
    const x1 = tris[o + 3], y1 = tris[o + 4], z1 = tris[o + 5];
    const x2 = tris[o + 6], y2 = tris[o + 7], z2 = tris[o + 8];
    triMinX[t] = x0 < x1 ? (x0 < x2 ? x0 : x2) : (x1 < x2 ? x1 : x2);
    triMaxX[t] = x0 > x1 ? (x0 > x2 ? x0 : x2) : (x1 > x2 ? x1 : x2);
    triMinY[t] = y0 < y1 ? (y0 < y2 ? y0 : y2) : (y1 < y2 ? y1 : y2);
    triMaxY[t] = y0 > y1 ? (y0 > y2 ? y0 : y2) : (y1 > y2 ? y1 : y2);
    triMinZ[t] = z0 < z1 ? (z0 < z2 ? z0 : z2) : (z1 < z2 ? z1 : z2);
    triMaxZ[t] = z0 > z1 ? (z0 > z2 ? z0 : z2) : (z1 > z2 ? z1 : z2);
  }

  // Choose fine uniform cell size targeting ~0.25m cells while capping total cells <= 65536
  let cellSize = 0.25;
  while (
    Math.max(1, Math.ceil(width / cellSize)) *
    Math.max(1, Math.ceil(height / cellSize)) *
    Math.max(1, Math.ceil(depth / cellSize)) > 65536
  ) {
    cellSize *= 1.25;
  }
  const invCell = 1 / cellSize;
  const nx = Math.max(1, Math.ceil(width * invCell));
  const ny = Math.max(1, Math.ceil(height * invCell));
  const nz = Math.max(1, Math.ceil(depth * invCell));
  const totalCells = nx * ny * nz;
  const strideY = nx * nz;

  const clampCell = (val, min, maxIdx) => {
    const c = Math.floor((val - min) * invCell);
    return c < 0 ? 0 : c > maxIdx ? maxIdx : c;
  };

  // Pass 1: count triangles per cell
  const counts = new Uint32Array(totalCells);
  let totalRefs = 0;
  for (let t = 0; t < triCount; t += 1) {
    const cx0 = clampCell(triMinX[t], minX, nx - 1);
    const cx1 = clampCell(triMaxX[t], minX, nx - 1);
    const cy0 = clampCell(triMinY[t], minY, ny - 1);
    const cy1 = clampCell(triMaxY[t], minY, ny - 1);
    const cz0 = clampCell(triMinZ[t], minZ, nz - 1);
    const cz1 = clampCell(triMaxZ[t], minZ, nz - 1);
    for (let cy = cy0; cy <= cy1; cy += 1) {
      const yOff = cy * strideY;
      for (let cz = cz0; cz <= cz1; cz += 1) {
        const zOff = yOff + cz * nx;
        for (let cx = cx0; cx <= cx1; cx += 1) {
          counts[zOff + cx] += 1;
          totalRefs += 1;
        }
      }
    }
  }

  // Build CSR offsets
  const offsets = new Uint32Array(totalCells + 1);
  for (let i = 0; i < totalCells; i += 1) {
    offsets[i + 1] = offsets[i] + counts[i];
  }
  const writePtr = new Uint32Array(offsets.subarray(0, totalCells));
  const cellTris = new Uint32Array(totalRefs);

  // Pass 2: populate CSR triangle index buffer
  for (let t = 0; t < triCount; t += 1) {
    const cx0 = clampCell(triMinX[t], minX, nx - 1);
    const cx1 = clampCell(triMaxX[t], minX, nx - 1);
    const cy0 = clampCell(triMinY[t], minY, ny - 1);
    const cy1 = clampCell(triMaxY[t], minY, ny - 1);
    const cz0 = clampCell(triMinZ[t], minZ, nz - 1);
    const cz1 = clampCell(triMaxZ[t], minZ, nz - 1);
    for (let cy = cy0; cy <= cy1; cy += 1) {
      const yOff = cy * strideY;
      for (let cz = cz0; cz <= cz1; cz += 1) {
        const zOff = yOff + cz * nx;
        for (let cx = cx0; cx <= cx1; cx += 1) {
          const ci = zOff + cx;
          cellTris[writePtr[ci]] = t;
          writePtr[ci] += 1;
        }
      }
    }
  }

  const visitStamp = new Uint32Array(triCount);
  let curStamp = 1;
  const nextStamp = () => {
    curStamp += 1;
    if (curStamp >= 0xfffffff0) {
      visitStamp.fill(0);
      curStamp = 1;
    }
    return curStamp;
  };
  const closestTmp = new Float64Array(4);
  const hitTs = [];

  const countCrossingsAxis = (ox, oy, oz, axis, dirSign) => {
    // Tiny deterministic irrational jitter prevents grazing axis-aligned voxel edges
    const jx = axis === 0 ? ox : ox + 1.37e-5;
    const jy = axis === 1 ? oy : oy + 1.91e-5;
    const jz = axis === 2 ? oz : oz + 2.29e-5;
    const dx = axis === 0 ? dirSign : 0;
    const dy = axis === 1 ? dirSign : 0;
    const dz = axis === 2 ? dirSign : 0;

    const cStart = axis === 0
      ? clampCell(jx, minX, nx - 1)
      : axis === 1
        ? clampCell(jy, minY, ny - 1)
        : clampCell(jz, minZ, nz - 1);
    const cEnd = dirSign > 0
      ? (axis === 0 ? nx - 1 : axis === 1 ? ny - 1 : nz - 1)
      : 0;
    const fx = axis === 0 ? 0 : clampCell(jx, minX, nx - 1);
    const fy = axis === 1 ? 0 : clampCell(jy, minY, ny - 1);
    const fz = axis === 2 ? 0 : clampCell(jz, minZ, nz - 1);

    const stamp = nextStamp();
    hitTs.length = 0;

    for (let c = cStart; dirSign > 0 ? c <= cEnd : c >= cEnd; c += dirSign) {
      const cx = axis === 0 ? c : fx;
      const cy = axis === 1 ? c : fy;
      const cz = axis === 2 ? c : fz;
      const ci = cy * strideY + cz * nx + cx;
      const start = offsets[ci];
      const end = offsets[ci + 1];
      for (let k = start; k < end; k += 1) {
        const tIdx = cellTris[k];
        if (visitStamp[tIdx] === stamp) continue;
        visitStamp[tIdx] = stamp;
        // Fast 2D AABB perpendicular rejection before Moller-Trumbore
        if (axis === 2) {
          if (jx < triMinX[tIdx] - 1e-5 || jx > triMaxX[tIdx] + 1e-5 || jy < triMinY[tIdx] - 1e-5 || jy > triMaxY[tIdx] + 1e-5) continue;
          if (dirSign > 0 ? triMaxZ[tIdx] < jz : triMinZ[tIdx] > jz) continue;
        } else if (axis === 0) {
          if (jy < triMinY[tIdx] - 1e-5 || jy > triMaxY[tIdx] + 1e-5 || jz < triMinZ[tIdx] - 1e-5 || jz > triMaxZ[tIdx] + 1e-5) continue;
          if (dirSign > 0 ? triMaxX[tIdx] < jx : triMinX[tIdx] > jx) continue;
        } else {
          if (jx < triMinX[tIdx] - 1e-5 || jx > triMaxX[tIdx] + 1e-5 || jz < triMinZ[tIdx] - 1e-5 || jz > triMaxZ[tIdx] + 1e-5) continue;
          if (dirSign > 0 ? triMaxY[tIdx] < jy : triMinY[tIdx] > jy) continue;
        }
        const o = tIdx * 9;
        const hitT = intersectRayTriangle(
          jx, jy, jz, dx, dy, dz,
          tris[o], tris[o + 1], tris[o + 2],
          tris[o + 3], tris[o + 4], tris[o + 5],
          tris[o + 6], tris[o + 7], tris[o + 8],
          1e6,
        );
        if (hitT > 0) hitTs.push(hitT);
      }
    }

    if (hitTs.length === 0) return 0;
    hitTs.sort((a, b) => a - b);
    // Deduplicate shared quad diagonal hits within 1e-4m
    let unique = 1;
    let last = hitTs[0];
    for (let i = 1; i < hitTs.length; i += 1) {
      if (hitTs[i] - last > 1e-4) {
        unique += 1;
        last = hitTs[i];
      }
    }
    return unique;
  };

  const isInsideSolid = (x, y, z) => {
    if (x < minX - 1e-4 || x > maxX + 1e-4 || y < minY - 1e-4 || y > maxY + 1e-4 || z < minZ - 1e-4 || z > maxZ + 1e-4) {
      return false;
    }
    const cZ = countCrossingsAxis(x, y, z, 2, 1) & 1;
    const cX = countCrossingsAxis(x, y, z, 0, 1) & 1;
    if (cZ === cX) return cZ === 1;
    // Tie-breaker with -Z ray if a single ray grazed an open seam
    const cNegZ = countCrossingsAxis(x, y, z, 2, -1) & 1;
    return cNegZ === 1;
  };

  const nearestSurface = (x, y, z, maxDist = 1.0) => {
    const cx0 = clampCell(x - maxDist, minX, nx - 1);
    const cx1 = clampCell(x + maxDist, minX, nx - 1);
    const cy0 = clampCell(y - maxDist, minY, ny - 1);
    const cy1 = clampCell(y + maxDist, minY, ny - 1);
    const cz0 = clampCell(z - maxDist, minZ, nz - 1);
    const cz1 = clampCell(z + maxDist, minZ, nz - 1);

    const stamp = nextStamp();
    let bestSq = maxDist * maxDist;
    let found = false;
    let bx = x, by = y, bz = z;

    for (let cy = cy0; cy <= cy1; cy += 1) {
      const cMinY = minY + cy * cellSize;
      const cMaxY = cMinY + cellSize;
      const dy = y < cMinY ? cMinY - y : y > cMaxY ? y - cMaxY : 0;
      const dySq = dy * dy;
      if (dySq > bestSq) continue;
      const yOff = cy * strideY;
      for (let cz = cz0; cz <= cz1; cz += 1) {
        const cMinZ = minZ + cz * cellSize;
        const cMaxZ = cMinZ + cellSize;
        const dz = z < cMinZ ? cMinZ - z : z > cMaxZ ? z - cMaxZ : 0;
        const dyzSq = dySq + dz * dz;
        if (dyzSq > bestSq) continue;
        const zOff = yOff + cz * nx;
        for (let cx = cx0; cx <= cx1; cx += 1) {
          const cMinX = minX + cx * cellSize;
          const cMaxX = cMinX + cellSize;
          const dx = x < cMinX ? cMinX - x : x > cMaxX ? x - cMaxX : 0;
          if (dyzSq + dx * dx > bestSq) continue;
          const ci = zOff + cx;
          const start = offsets[ci];
          const end = offsets[ci + 1];
          for (let k = start; k < end; k += 1) {
            const tIdx = cellTris[k];
            if (visitStamp[tIdx] === stamp) continue;
            visitStamp[tIdx] = stamp;
            // Fast triangle AABB distance rejection
            const tdx = x < triMinX[tIdx] ? triMinX[tIdx] - x : x > triMaxX[tIdx] ? x - triMaxX[tIdx] : 0;
            const tdy = y < triMinY[tIdx] ? triMinY[tIdx] - y : y > triMaxY[tIdx] ? y - triMaxY[tIdx] : 0;
            const tdz = z < triMinZ[tIdx] ? triMinZ[tIdx] - z : z > triMaxZ[tIdx] ? z - triMaxZ[tIdx] : 0;
            if (tdx * tdx + tdy * tdy + tdz * tdz >= bestSq) continue;
            const o = tIdx * 9;
            closestPointOnTriangleSq(
              x, y, z,
              tris[o], tris[o + 1], tris[o + 2],
              tris[o + 3], tris[o + 4], tris[o + 5],
              tris[o + 6], tris[o + 7], tris[o + 8],
              closestTmp,
            );
            if (closestTmp[0] < bestSq) {
              bestSq = closestTmp[0];
              bx = closestTmp[1];
              by = closestTmp[2];
              bz = closestTmp[3];
              found = true;
            }
          }
        }
      }
    }

    if (!found) return null;
    return { dist: Math.sqrt(bestSq), point: [bx, by, bz] };
  };

  const raycastAxis = (ox, oy, oz, axis, dirSign, maxDist) => {
    if (axis !== 0 && (ox < minX - 1e-4 || ox > maxX + 1e-4)) return null;
    if (axis !== 1 && (oy < minY - 1e-4 || oy > maxY + 1e-4)) return null;
    if (axis !== 2 && (oz < minZ - 1e-4 || oz > maxZ + 1e-4)) return null;

    const originCoord = axis === 0 ? ox : axis === 1 ? oy : oz;
    const minC = axis === 0 ? minX : axis === 1 ? minY : minZ;
    const maxC = axis === 0 ? maxX : axis === 1 ? maxY : maxZ;
    const maxIdx = axis === 0 ? nx - 1 : axis === 1 ? ny - 1 : nz - 1;

    const endCoord = originCoord + dirSign * maxDist;
    const lo = Math.min(originCoord, endCoord);
    const hi = Math.max(originCoord, endCoord);
    if (hi < minC - 1e-4 || lo > maxC + 1e-4) return null;

    const jx = axis === 0 ? ox : ox + 1.37e-5;
    const jy = axis === 1 ? oy : oy + 1.91e-5;
    const jz = axis === 2 ? oz : oz + 2.29e-5;
    const dx = axis === 0 ? dirSign : 0;
    const dy = axis === 1 ? dirSign : 0;
    const dz = axis === 2 ? dirSign : 0;

    const c0 = clampCell(originCoord, minC, maxIdx);
    const c1 = clampCell(endCoord, minC, maxIdx);
    const fx = axis === 0 ? 0 : clampCell(jx, minX, nx - 1);
    const fy = axis === 1 ? 0 : clampCell(jy, minY, ny - 1);
    const fz = axis === 2 ? 0 : clampCell(jz, minZ, nz - 1);

    const stamp = nextStamp();
    let bestT = maxDist + 1;

    for (let c = c0; dirSign > 0 ? c <= c1 : c >= c1; c += dirSign) {
      // Early out once we passed the nearest hit cell
      if (bestT <= maxDist) {
        const cellNearDist = dirSign > 0
          ? (minC + c * cellSize) - originCoord
          : originCoord - (minC + (c + 1) * cellSize);
        if (cellNearDist > bestT + 1e-4) break;
      }
      const cx = axis === 0 ? c : fx;
      const cy = axis === 1 ? c : fy;
      const cz = axis === 2 ? c : fz;
      const ci = cy * strideY + cz * nx + cx;
      const start = offsets[ci];
      const end = offsets[ci + 1];
      for (let k = start; k < end; k += 1) {
        const tIdx = cellTris[k];
        if (visitStamp[tIdx] === stamp) continue;
        visitStamp[tIdx] = stamp;
        // Fast 2D AABB perpendicular rejection before Moller-Trumbore
        if (axis === 2) {
          if (jx < triMinX[tIdx] - 1e-5 || jx > triMaxX[tIdx] + 1e-5 || jy < triMinY[tIdx] - 1e-5 || jy > triMaxY[tIdx] + 1e-5) continue;
        } else if (axis === 0) {
          if (jy < triMinY[tIdx] - 1e-5 || jy > triMaxY[tIdx] + 1e-5 || jz < triMinZ[tIdx] - 1e-5 || jz > triMaxZ[tIdx] + 1e-5) continue;
        } else {
          if (jx < triMinX[tIdx] - 1e-5 || jx > triMaxX[tIdx] + 1e-5 || jz < triMinZ[tIdx] - 1e-5 || jz > triMaxZ[tIdx] + 1e-5) continue;
        }
        const o = tIdx * 9;
        const hitT = intersectRayTriangle(
          jx, jy, jz, dx, dy, dz,
          tris[o], tris[o + 1], tris[o + 2],
          tris[o + 3], tris[o + 4], tris[o + 5],
          tris[o + 6], tris[o + 7], tris[o + 8],
          Math.min(maxDist, bestT),
        );
        if (hitT > 0 && hitT < bestT) {
          bestT = hitT;
        }
      }
    }

    if (bestT > maxDist) return null;
    const coord = originCoord + dirSign * bestT;
    return {
      dist: bestT,
      coord,
      point: [
        axis === 0 ? coord : ox,
        axis === 1 ? coord : oy,
        axis === 2 ? coord : oz,
      ],
    };
  };

  return {
    kind: 'triangle_grid',
    isSolidSampler: true,
    bounds,
    voxelSizeMeters: isFiniteNum(options.voxelSizeMeters) ? options.voxelSizeMeters : 0.0625,
    triangleCount: triCount,
    isInsideSolid,
    nearestSurface,
    raycastAxis,
  };
}

// ============================================================================
// 4. Cloth Part Parsing, Glass/Portal Extraction, and Geometry Probes
// ============================================================================

function parseClothPart(raw) {
  if (!raw || typeof raw !== 'object') return null;
  if (!Array.isArray(raw.position) || raw.position.length < 3) return null;
  if (!Array.isArray(raw.size) || raw.size.length < 2) return null;
  const px = Number(raw.position[0]);
  const py = Number(raw.position[1]);
  const pz = Number(raw.position[2]);
  const w = Number(raw.size[0]);
  const h = Number(raw.size[1]);
  if (!isFiniteNum(px) || !isFiniteNum(py) || !isFiniteNum(pz) || !(w > 0) || !(h > 0)) return null;

  let rx = 0, ry = 0, rz = 0;
  if (Array.isArray(raw.rotation) && raw.rotation.length >= 3) {
    rx = isFiniteNum(raw.rotation[0]) ? raw.rotation[0] : 0;
    ry = isFiniteNum(raw.rotation[1]) ? raw.rotation[1] : 0;
    rz = isFiniteNum(raw.rotation[2]) ? raw.rotation[2] : 0;
  } else if (isFiniteNum(raw.rotationY)) {
    ry = raw.rotationY;
  } else if (isFiniteNum(raw.rotY)) {
    ry = raw.rotY;
  } else if (raw.axis === 'x') {
    ry = HALF_PI;
  }

  const pin = (raw.pin ?? raw.pinnedEdge) === 'left' ? 'left' : 'top';
  return {
    raw,
    pos: [px, py, pz],
    size: [w, h],
    rot: [normalizeAngle(rx), normalizeAngle(ry), normalizeAngle(rz)],
    pin,
  };
}

function buildCleanOutputPart(raw, pos, size, rot, pin) {
  const { rotationY, rotY, axis, pinnedEdge, ...rest } = raw;
  const out = {
    ...rest,
    position: [round4(pos[0]), round4(pos[1]), round4(pos[2])],
    size: [round4(size[0]), round4(size[1])],
    rotation: [round5(normalizeAngle(rot[0])), round5(normalizeAngle(rot[1])), round5(normalizeAngle(rot[2]))],
    pin,
  };
  return out;
}

function normalizeGlassPanes(rawPanes) {
  if (!Array.isArray(rawPanes) || rawPanes.length === 0) return [];
  const panes = [];
  for (const p of rawPanes) {
    if (!p || typeof p !== 'object') continue;
    if (!Array.isArray(p.position) || p.position.length < 3) continue;
    if (!Array.isArray(p.size) || p.size.length < 2) continue;
    const x = Number(p.position[0]);
    const y = Number(p.position[1]);
    const z = Number(p.position[2]);
    const w = Number(p.size[0]);
    const h = Number(p.size[1]);
    if (!isFiniteNum(x) || !isFiniteNum(y) || !isFiniteNum(z) || !(w > 0) || !(h > 0)) continue;
    let ry = 0;
    if (Array.isArray(p.rotation) && isFiniteNum(p.rotation[1])) ry = p.rotation[1];
    else if (isFiniteNum(p.rotationY)) ry = p.rotationY;
    else if (isFiniteNum(p.rotY)) ry = p.rotY;
    else if (p.axis === 'x') ry = HALF_PI;
    const nx = Math.sin(ry);
    const nz = Math.cos(ry);
    panes.push({ x, y, z, w, h, ry, nx, nz });
  }
  return panes;
}

function normalizePortals(options) {
  const portals = [];
  const rawList = [];
  if (Array.isArray(options.portals)) rawList.push(...options.portals);
  if (Array.isArray(options.buildingMeta?.portals)) rawList.push(...options.buildingMeta.portals);
  for (const p of rawList) {
    if (!p?.center) continue;
    const c = readVec3(p.center, null);
    if (!c) continue;
    const w = isFiniteNum(p.width) ? p.width : 1.6;
    const h = isFiniteNum(p.height) ? p.height : 2.4;
    portals.push({ x: c[0], y: c[1] + h * 0.5, z: c[2], w, h });
  }
  const socks =
    options.interactionSockets ||
    options.furnishingMeta?.interactionSockets ||
    [];
  if (Array.isArray(socks)) {
    for (const s of socks) {
      if (!s || typeof s !== 'object') continue;
      const role = String(s.role || s.kind || s.id || '');
      if (!/door|entry|portal|entrance|gate|arch/i.test(role)) continue;
      const c = readVec3(s.contactLocal?.position, null);
      if (!c) continue;
      portals.push({ x: c[0], y: c[1] + 1.25, z: c[2], w: 1.6, h: 2.5 });
    }
  }
  return portals;
}

function getSheetSampleGridPoints(pos, size, rot, cols = 5, rows = 7) {
  const [px, py, pz] = pos;
  const [w, h] = size;
  const [rx, ry, rz] = rot;
  const pts = [];
  for (let r = 0; r < rows; r += 1) {
    const v = ((r + 0.5) / rows - 0.5) * h;
    for (let c = 0; c < cols; c += 1) {
      const u = ((c + 0.5) / cols - 0.5) * w;
      const [ox, oy, oz] = rotateVecByEuler(u, v, 0, rx, ry, rz);
      pts.push([px + ox, py + oy, pz + oz]);
    }
  }
  return pts;
}

function getPinnedEdgePoints(pos, size, rot, pin, count = 5) {
  const [px, py, pz] = pos;
  const [w, h] = size;
  const [rx, ry, rz] = rot;
  const pts = [];
  for (let i = 0; i < count; i += 1) {
    const frac = count === 1 ? 0 : (i / (count - 1) - 0.5) * 0.9;
    const lu = pin === 'left' ? -w * 0.5 : frac * w;
    const lv = pin === 'left' ? frac * h : h * 0.5;
    const [ox, oy, oz] = rotateVecByEuler(lu, lv, 0, rx, ry, rz);
    pts.push([px + ox, py + oy, pz + oz]);
  }
  return pts;
}

function measureSolidOverlapRatio(sampler, pos, size, rot) {
  const pts = getSheetSampleGridPoints(pos, size, rot, 5, 7);
  let inside = 0;
  for (let i = 0; i < pts.length; i += 1) {
    const p = pts[i];
    if (sampler.isInsideSolid(p[0], p[1], p[2])) inside += 1;
  }
  return inside / pts.length;
}

function measureMinPinnedDist(sampler, pos, size, rot, pin, maxDist = 1.5) {
  const pts = getPinnedEdgePoints(pos, size, rot, pin, 5);
  let minDist = Infinity;
  let bestPt = null;
  for (let i = 0; i < pts.length; i += 1) {
    const p = pts[i];
    const hit = sampler.nearestSurface(p[0], p[1], p[2], maxDist);
    if (hit && hit.dist < minDist) {
      minDist = hit.dist;
      bestPt = hit.point;
    }
  }
  return { minDist, nearestSolidPoint: bestPt };
}

function measureSheetLowestY(pos, size, rot) {
  const [px, py, pz] = pos;
  const [w, h] = size;
  const [rx, ry, rz] = rot;
  let minY = Infinity;
  for (const su of [-0.5, 0.5]) {
    for (const sv of [-0.5, 0.5]) {
      const [, oy] = rotateVecByEuler(su * w, sv * h, 0, rx, ry, rz);
      if (py + oy < minY) minY = py + oy;
    }
  }
  return minY;
}

function overlapsGlassPane(pos, size, normal, panes, marginM) {
  if (!panes.length) return false;
  const [px, py, pz] = pos;
  const [w, h] = size;
  const { nx, nz, tx, tz } = normal;
  const uBanner = px * tx + pz * tz;
  const sBanner = px * nx + pz * nz;

  for (let i = 0; i < panes.length; i += 1) {
    const gp = panes[i];
    const align = Math.abs(gp.nx * nx + gp.nz * nz);
    if (align < 0.55) continue;
    const sPane = gp.x * nx + gp.z * nz;
    if (Math.abs(sBanner - sPane) > 0.95) continue;
    const uPane = gp.x * tx + gp.z * tz;
    const du = Math.abs(uBanner - uPane);
    const dy = Math.abs(py - gp.y);
    const reqU = 0.5 * (w + gp.w) + marginM;
    const reqY = 0.5 * (h + gp.h) + marginM;
    if (du < reqU && dy < reqY) return true;
    // Also guard QA Wave 7 center-proximity window obstruction zone on the same facade
    const d3 = Math.hypot(px - gp.x, py - gp.y, pz - gp.z);
    const diagClear = Math.max(0.5 * (w + gp.w), 0.5 * (h + gp.h)) * 0.72 + 0.12;
    if (d3 < diagClear && du < 0.5 * (w + gp.w) + 0.35 && dy < 0.5 * (h + gp.h) + 0.35) {
      return true;
    }
  }
  return false;
}

function overlapsPortal(pos, size, normal, portals, marginM) {
  if (!portals.length) return false;
  const [px, py, pz] = pos;
  const [w, h] = size;
  const { nx, nz, tx, tz } = normal;
  const uBanner = px * tx + pz * tz;
  const sBanner = px * nx + pz * nz;

  for (let i = 0; i < portals.length; i += 1) {
    const pt = portals[i];
    const sPt = pt.x * nx + pt.z * nz;
    if (Math.abs(sBanner - sPt) > 1.25) continue;
    const uPt = pt.x * tx + pt.z * tz;
    if (
      Math.abs(uBanner - uPt) < 0.5 * (w + pt.w) + marginM &&
      Math.abs(py - pt.y) < 0.5 * (h + pt.h) + marginM
    ) {
      return true;
    }
  }
  return false;
}

function overlapsPlacedSibling(pos, size, normal, placed, gapM) {
  const [px, py, pz] = pos;
  const [w, h] = size;
  const { nx, nz, tx, tz } = normal;
  const uB = px * tx + pz * tz;
  const sB = px * nx + pz * nz;
  for (let i = 0; i < placed.length; i += 1) {
    const other = placed[i];
    const align = Math.abs(other.nx * nx + other.nz * nz);
    if (align < 0.7) continue;
    const sO = other.pos[0] * nx + other.pos[2] * nz;
    if (Math.abs(sB - sO) > 0.6) continue;
    const uO = other.pos[0] * tx + other.pos[2] * tz;
    if (
      Math.abs(uB - uO) < 0.5 * (w + other.size[0]) + gapM &&
      Math.abs(py - other.pos[1]) < 0.5 * (h + other.size[1]) + gapM
    ) {
      return true;
    }
  }
  return false;
}

// ============================================================================
// 5. Wall Surface Evaluation, Pattern A Orientation & Pier Search
// ============================================================================

function normalAxisInfo(normal) {
  const axis = Math.abs(normal.nx) > 0.5 ? 0 : 2;
  const dirSign = axis === 0 ? (normal.nx > 0 ? 1 : -1) : (normal.nz > 0 ? 1 : -1);
  return { axis, dirSign };
}

/**
 * Evaluates a candidate vertical wall-banner placement on a cardinal wall normal.
 * Samples a 5x7 grid along the inward wall normal to snap the banner flush
 * `clearanceM` outside the solid wall face while ensuring:
 *   - 0% solid interior overlap (no wall/roof/cornice clipping)
 *   - pinned top edge <= maxPinDistanceM from solid wall (no floating gap)
 *   - solid wall backing >= minBackingRatio (no doorway/archway/void blocking)
 *   - clear of all glassPanes, door portals, and sibling banners
 *   - ground clearance >= minGroundClearanceM
 */
function evaluateWallCandidate(
  sampler,
  uCenter,
  yCenter,
  sRef,
  w,
  h,
  normal,
  panes,
  portals,
  placed,
  cfg,
  groundY,
) {
  const { nx, nz, yaw } = normal;
  const { axis, dirSign } = normalAxisInfo(normal);

  const yBottom = yCenter - h * 0.5;
  if (yBottom < groundY + cfg.minGroundClearanceM) return null;

  // Signed world coordinate builder: axis=0 -> (x=sVal, z=uVal), axis=2 -> (x=uVal, z=sVal)
  const makeWorldPos = (uVal, yVal, sVal) =>
    axis === 0 ? [sVal, yVal, uVal] : [uVal, yVal, sVal];

  // O(1) fast pre-reject against glass panes, portals, and already-placed siblings before raycasting
  const approxPos = makeWorldPos(uCenter, yCenter, sRef);
  if (overlapsGlassPane(approxPos, [w, h], normal, panes, cfg.windowMarginM)) return null;
  if (overlapsPortal(approxPos, [w, h], normal, portals, cfg.doorMarginM)) return null;
  if (overlapsPlacedSibling(approxPos, [w, h], normal, placed, cfg.siblingGapM)) return null;

  const { bounds } = sampler;
  const bMinS = axis === 0 ? bounds.minX : bounds.minZ;
  const bMaxS = axis === 0 ? bounds.maxX : bounds.maxZ;
  const bOuterS = dirSign > 0 ? bMaxS : bMinS;

  // Determine the ray launch coordinate just outside the local facade without jumping past a distant wing
  const sLaunchRaw = sRef + dirSign * 0.72;
  const sBeyondOuter = bOuterS + dirSign * 0.25;
  const distToOuter = (bOuterS - sRef) * dirSign;
  const sLaunch = distToOuter >= -0.35 && distToOuter <= 0.95 ? sBeyondOuter : sLaunchRaw;
  const maxRayDepth = Math.abs(sLaunch - (sRef - dirSign * 0.98));

  // Fast 3-point top-edge pre-screen: require BOTH left & right crossbar corners + center backed by solid wall
  // (prevents banners from hanging halfway past a building or tower corner into empty air)
  let preTopHits = 0;
  const yTopProbe = yCenter + h * 0.42;
  for (const uf of [-0.46, 0, 0.46]) {
    const p = makeWorldPos(uCenter + uf * w, yTopProbe, sLaunch);
    const hit = sampler.raycastAxis(p[0], p[1], p[2], axis, -dirSign, maxRayDepth);
    if (hit) {
      const df = (hit.coord - sRef) * dirSign;
      if (df >= -0.95 && df <= 0.75) preTopHits += 1;
    }
  }
  if (preTopHits < 3) return null;

  const cols = 5;
  const rows = 7;
  let backingHits = 0;
  let upperBackingHits = 0;
  let leftColHits = 0;
  let rightColHits = 0;
  const topCoords = [];
  const allCoords = [];

  for (let r = 0; r < rows; r += 1) {
    const v = ((r + 0.5) / rows - 0.5) * h;
    const py = yCenter + v;
    for (let c = 0; c < cols; c += 1) {
      const u = ((c + 0.5) / cols - 0.5) * w;
      const p = makeWorldPos(uCenter + u, py, sLaunch);
      const hit = sampler.raycastAxis(p[0], p[1], p[2], axis, -dirSign, maxRayDepth);
      if (hit) {
        const hitCoord = hit.coord;
        // Must actually be on a wall surface near sRef (not an interior wall 2m behind)
        const deltaFromRef = (hitCoord - sRef) * dirSign;
        if (deltaFromRef >= -0.95 && deltaFromRef <= 0.75) {
          backingHits += 1;
          if (r >= 2) upperBackingHits += 1;
          if (c === 0) leftColHits += 1;
          if (c === cols - 1) rightColHits += 1;
          if (r >= rows - 2) {
            topCoords.push(hitCoord);
          }
          allCoords.push(hitCoord);
        }
      }
    }
  }

  const totalSamples = cols * rows;
  const backingRatio = backingHits / totalSamples;
  const upperBackingRatio = upperBackingHits / (cols * (rows - 2));
  if (
    topCoords.length < 5 ||
    leftColHits < 4 ||
    rightColHits < 4 ||
    backingRatio < cfg.minBackingRatio ||
    upperBackingRatio < cfg.minBackingRatio
  ) {
    return null;
  }

  // Sort coordinates along outward normal (+dirSign means further outward)
  const sortOutward = (a, b) => (a - b) * dirSign;
  topCoords.sort(sortOutward);
  allCoords.sort(sortOutward);

  const sTopMax = topCoords[topCoords.length - 1];
  const sOutermost = allCoords[allCoords.length - 1];
  const reliefSpan = (sOutermost - sTopMax) * dirSign;

  // Reject only when a deep protrusion (>0.22m below the top pin) forces the top edge to float far off the wall
  if (reliefSpan > 0.22) return null;

  let sPlane = sOutermost + dirSign * cfg.clearanceM;
  const rot = [0, yaw, 0];

  // Verify zero solid clipping; allow tiny +0.02..+0.06m outward nudge if a side pilaster grazes an edge
  let pos = makeWorldPos(uCenter, yCenter, sPlane);
  let overlap = measureSolidOverlapRatio(sampler, pos, [w, h], rot);
  if (overlap > 0.03) {
    for (const extra of [0.02, 0.04, 0.06]) {
      const tryPos = makeWorldPos(uCenter, yCenter, sPlane + dirSign * extra);
      const tryOv = measureSolidOverlapRatio(sampler, tryPos, [w, h], rot);
      if (tryOv < overlap) {
        overlap = tryOv;
        pos = tryPos;
        sPlane += dirSign * extra;
        if (overlap === 0) break;
      }
    }
  }
  if (overlap > 0.06) return null;

  // Verify pinned top edge sits tightly anchored (<= maxPinDistanceM) to solid wall/corbel
  const pinProbe = measureMinPinnedDist(sampler, pos, [w, h], rot, 'top', 0.35);
  if (pinProbe.minDist > cfg.maxPinDistanceM) return null;

  // Verify the exterior side in front of the banner is actually open (not trapped inside a room facing a wall)
  const frontRay = sampler.raycastAxis(
    pos[0] + nx * 0.03,
    pos[1],
    pos[2] + nz * 0.03,
    axis,
    dirSign,
    0.55,
  );
  if (frontRay && frontRay.dist < 0.22) return null;

  // Re-verify exact snapped position against glass panes, portals, and siblings
  if (overlapsGlassPane(pos, [w, h], normal, panes, cfg.windowMarginM)) return null;
  if (overlapsPortal(pos, [w, h], normal, portals, cfg.doorMarginM)) return null;
  if (overlapsPlacedSibling(pos, [w, h], normal, placed, cfg.siblingGapM)) return null;

  return {
    pos,
    size: [w, h],
    rot,
    normal,
    sPlane,
    overlap,
    pinDist: pinProbe.minDist,
    backingRatio,
  };
}

/**
 * Ranks the 4 cardinal exterior wall normals around a vertical banner's authored
 * position to fix Pattern A (missing `rotY` on side-wall banners) cleanly.
 */
function rankHostNormals(sampler, pos, size, authoredRot) {
  const [px, py, pz] = pos;
  const [w, h] = size;
  const ry = authoredRot[1];
  const authNx = Math.sin(ry);
  const authNz = Math.cos(ry);
  const { bounds } = sampler;

  const scored = [];
  for (let i = 0; i < CARDINAL_NORMALS.length; i += 1) {
    const cand = CARDINAL_NORMALS[i];
    const { axis, dirSign } = normalAxisInfo(cand);
    const alignDot = authNx * cand.nx + authNz * cand.nz;
    const isAuthored = alignDot > 0.85;
    const isFlippedAuthored = alignDot < -0.85;

    // Sample a compact 3x3 cross behind (-N) and in front (+N) around top-to-mid of the banner
    let behindHits = 0;
    let behindDistSum = 0;
    let frontClear = 0;
    const hitCoords = [];

    for (const dyFrac of [-0.15, 0.15, 0.42]) {
      const sy = py + dyFrac * h;
      for (const duFrac of [-0.35, 0, 0.35]) {
        const su = duFrac * Math.min(w, 0.9);
        const qx = px + cand.tx * su;
        const qz = pz + cand.tz * su;
        const backOrigin = (axis === 0 ? qx : qz) + dirSign * 0.35;
        const ox = axis === 0 ? backOrigin : qx;
        const oz = axis === 2 ? backOrigin : qz;

        const hitBack = sampler.raycastAxis(ox, sy, oz, axis, -dirSign, 1.35);
        if (hitBack && hitBack.dist <= 1.25) {
          behindHits += 1;
          behindDistSum += Math.abs(hitBack.coord - (axis === 0 ? qx : qz));
          hitCoords.push(hitBack.coord);
        }

        const hitFront = sampler.raycastAxis(
          qx + cand.nx * 0.08,
          sy,
          qz + cand.nz * 0.08,
          axis,
          dirSign,
          1.4,
        );
        if (!hitFront || hitFront.dist > 0.75) {
          frontClear += 1;
        }
      }
    }

    // Distance to this face of the building AABB (side-wall banners sit right beside ±X bounds!)
    const coord = axis === 0 ? px : pz;
    const faceCoord = dirSign > 0
      ? (axis === 0 ? bounds.maxX : bounds.maxZ)
      : (axis === 0 ? bounds.minX : bounds.minZ);
    const distToOuterFace = Math.abs(coord - faceCoord);

    // Wall flatness along tangent T
    let variance = 0;
    if (hitCoords.length >= 2) {
      const mean = hitCoords.reduce((a, b) => a + b, 0) / hitCoords.length;
      for (let k = 0; k < hitCoords.length; k += 1) {
        const d = hitCoords[k] - mean;
        variance += d * d;
      }
      variance = Math.sqrt(variance / hitCoords.length);
    }

    const avgDist = behindHits > 0 ? behindDistSum / behindHits : 2.0;
    // Check if the authored face normal has ZERO wall behind it while this side wall sits right beside it
    let score = 0;
    score += (behindHits / 9) * 4.5;
    score += (frontClear / 9) * 2.5;
    score -= Math.min(2.0, avgDist * 2.2);
    score -= Math.min(1.8, variance * 3.0);
    score -= Math.min(1.5, distToOuterFace * 0.35);
    if (isAuthored && behindHits >= 4 && frontClear >= 5 && avgDist < 0.65) {
      score += 1.8;
    } else if (isFlippedAuthored && behindHits >= 4 && frontClear >= 5 && avgDist < 0.65) {
      score += 0.9;
    }

    scored.push({
      normal: cand,
      score,
      behindHits,
      frontClear,
      avgDist,
      isAuthored,
    });
  }

  scored.sort((a, b) => b.score - a.score);
  return scored;
}

function clampBannerDimensions(size, pin, bounds, isAwning) {
  let [w, h] = size;
  let changed = false;
  if (isAwning) return { size: [w, h], changed: false };

  const bldgW = Math.max(2.0, bounds.width);
  const bldgD = Math.max(2.0, bounds.depth);
  const bldgH = Math.max(2.5, bounds.height);
  const hostHoriz = Math.max(bldgW, bldgD);

  if (pin === 'left') {
    // Prevent postage-stamp tiny flags on tall towers (e.g. 0.42x0.24 on 14m watchtower)
    if (bldgH > 8.0 && (h < 0.42 || w * h < 0.16)) {
      const aspect = Math.max(1.3, Math.min(2.4, w / Math.max(0.05, h)));
      h = Math.max(h, 0.48);
      w = Math.max(w, h * aspect);
      changed = true;
    }
    const maxW = Math.min(2.8, hostHoriz * 0.3);
    const maxH = Math.min(2.2, bldgH * 0.35);
    if (w > maxW) { w = maxW; changed = true; }
    if (h > maxH) { h = maxH; changed = true; }
  } else {
    // Vertical wall banner / valance
    const maxW = Math.min(3.0, hostHoriz * 0.32);
    const maxH = Math.min(4.5, bldgH * 0.55);
    if (w > maxW) { w = maxW; changed = true; }
    if (h > maxH) { h = maxH; changed = true; }
    // Eliminate extreme wide-thin ribbon aspect ratios (w/h > 4.2 -> DISPROPORTIONATE_SIZE)
    if (w / Math.max(0.05, h) > 4.2) {
      const targetH = Math.min(maxH, Math.max(h, Math.min(0.85, w / 3.6)));
      const targetW = Math.min(w, targetH * 3.8);
      if (targetW !== w || targetH !== h) {
        w = targetW;
        h = targetH;
        changed = true;
      }
    }
    // Eliminate tiny unreadable specks on tall buildings
    if (bldgH > 7.5 && Math.max(w, h) < 0.45) {
      const scale = 0.5 / Math.max(w, h);
      w *= scale;
      h *= scale;
      changed = true;
    }
  }

  return { size: [round4(w), round4(h)], changed };
}

function sanitizePinLeftFlag(parsed, sampler, panes, portals, placed, cfg, groundY) {
  let [px, py, pz] = parsed.pos;
  let [w, h] = parsed.size;
  let [rx, ry, rz] = parsed.rot;
  const actions = [];

  // Ground clearance
  if (py - h * 0.5 < groundY + cfg.minGroundClearanceM) {
    py = groundY + cfg.targetGroundClearanceM + h * 0.5;
    actions.push('groundClamped');
  }

  // Locate hoist edge in world space: hoist = pos + R * [-w/2, 0, 0]
  const computeHoist = (pos, yaw) => {
    const [hx, hy, hz] = rotateVecByEuler(-w * 0.5, 0, 0, 0, yaw, 0);
    return [pos[0] + hx, pos[1] + hy, pos[2] + hz];
  };

  let hoist = computeHoist([px, py, pz], ry);
  const pinProbe = measureMinPinnedDist(sampler, [px, py, pz], [w, h], [0, ry, 0], 'left', 0.85);
  if (!pinProbe.nearestSolidPoint || pinProbe.minDist > 0.7) {
    // Truly detached mid-air flag with no pole or masonry within 0.7m
    return { kept: false, reason: 'droppedOrphan' };
  }

  // Snap hoist edge cleanly onto its pole/wall mount if floating > 0.09m
  if (pinProbe.minDist > 0.09) {
    const target = pinProbe.nearestSolidPoint;
    const vx = hoist[0] - target[0];
    const vy = hoist[1] - target[1];
    const vz = hoist[2] - target[2];
    const len = Math.hypot(vx, vy, vz) || 1;
    const snapDist = 0.035;
    const newHoist = [
      target[0] + (vx / len) * snapDist,
      Math.max(groundY + cfg.targetGroundClearanceM + h * 0.5, target[1] + (vy / len) * snapDist),
      target[2] + (vz / len) * snapDist,
    ];
    px += newHoist[0] - hoist[0];
    py += newHoist[1] - hoist[1];
    pz += newHoist[2] - hoist[2];
    hoist = newHoist;
    actions.push('wallSnapped');
  }

  // Choose the cleanest fly yaw around the anchored hoist edge (authored yaw first, then cardinals)
  const candidateYaws = [ry, 0, HALF_PI, Math.PI, -HALF_PI];
  let bestChoice = null;
  for (let i = 0; i < candidateYaws.length; i += 1) {
    const tryYaw = normalizeAngle(candidateYaws[i]);
    const [ox, , oz] = rotateVecByEuler(w * 0.5, 0, 0, 0, tryYaw, 0);
    const tryPos = [hoist[0] + ox, hoist[1], hoist[2] + oz];
    const tryRot = [0, tryYaw, 0];
    const ov = measureSolidOverlapRatio(sampler, tryPos, [w, h], tryRot);
    const pDist = measureMinPinnedDist(sampler, tryPos, [w, h], tryRot, 'left', 0.4).minDist;
    if (pDist > cfg.maxPinDistanceM) continue;
    const flyNormal = {
      nx: Math.sin(tryYaw),
      nz: Math.cos(tryYaw),
      tx: Math.cos(tryYaw),
      tz: -Math.sin(tryYaw),
    };
    const blocksWin = overlapsGlassPane(tryPos, [w, h], flyNormal, panes, cfg.windowMarginM);
    const score = ov * 10 + (blocksWin ? 3 : 0) + (i === 0 ? 0 : 0.25);
    if (!bestChoice || score < bestChoice.score) {
      bestChoice = { pos: tryPos, rot: tryRot, ov, pDist, blocksWin, yawChanged: i > 0, score };
    }
    if (ov === 0 && !blocksWin && i === 0) break;
  }

  if (!bestChoice || bestChoice.ov > 0.14 || bestChoice.blocksWin) {
    return { kept: false, reason: 'droppedBlocked' };
  }
  if (bestChoice.yawChanged) actions.push('reoriented');
  if (bestChoice.ov < measureSolidOverlapRatio(sampler, parsed.pos, parsed.size, parsed.rot)) {
    actions.push('declipped');
  }

  const outPart = buildCleanOutputPart(parsed.raw, bestChoice.pos, [w, h], bestChoice.rot, 'left');
  return { kept: true, part: outPart, actions };
}

function sanitizeSlopedOrAwningPart(parsed, sampler, cfg, groundY) {
  let [px, py, pz] = parsed.pos;
  const [w, h] = parsed.size;
  const [rx, ry, rz] = parsed.rot;
  const actions = [];

  // Only intervene if genuinely ground-buried (< 0.02m) or completely detached (> 0.6m from all solids)
  const lowestY = measureSheetLowestY([px, py, pz], [w, h], [rx, ry, rz]);
  if (lowestY < groundY + 0.02) {
    py += (groundY + 0.05) - lowestY;
    actions.push('groundClamped');
  }

  // Check if completely detached (> 0.60m from ALL solid geometry across the entire sheet)
  const pts = getSheetSampleGridPoints([px, py, pz], [w, h], [rx, ry, rz], 3, 3);
  let minSheetDist = Infinity;
  let closestSample = null;
  let closestTarget = null;
  for (let i = 0; i < pts.length; i += 1) {
    const p = pts[i];
    const hit = sampler.nearestSurface(p[0], p[1], p[2], 1.6);
    if (hit && hit.dist < minSheetDist) {
      minSheetDist = hit.dist;
      closestSample = p;
      closestTarget = hit.point;
    }
  }

  if (minSheetDist > 0.6) {
    if (!closestTarget || minSheetDist > 1.5) {
      return { kept: false, reason: 'droppedOrphan' };
    }
    // Pull gently toward nearest solid beam/eave keeping 0.04m clearance
    const vx = closestSample[0] - closestTarget[0];
    const vy = closestSample[1] - closestTarget[1];
    const vz = closestSample[2] - closestTarget[2];
    const len = Math.hypot(vx, vy, vz) || 1;
    const shift = Math.max(0, len - 0.04);
    px -= (vx / len) * shift;
    py -= (vy / len) * shift;
    pz -= (vz / len) * shift;
    actions.push('wallSnapped');
  }

  if (actions.length === 0) {
    actions.push('preservedAwning');
    return { kept: true, part: buildCleanOutputPart(parsed.raw, parsed.pos, parsed.size, parsed.rot, parsed.pin), actions };
  }
  return { kept: true, part: buildCleanOutputPart(parsed.raw, [px, py, pz], [w, h], [rx, ry, rz], parsed.pin), actions };
}

function sanitizeVerticalBanner(parsed, sampler, panes, portals, placed, cfg, groundY) {
  const [origX, origY, origZ] = parsed.pos;
  let [w, h] = parsed.size;
  const actions = [];

  // Ensure initial ground clearance on top-pinned banner
  let baseY = origY;
  if (baseY - h * 0.5 < groundY + cfg.minGroundClearanceM) {
    const topY = origY + h * 0.5;
    const availH = topY - (groundY + cfg.targetGroundClearanceM);
    if (availH >= 0.75) {
      h = round4(availH);
      baseY = topY - h * 0.5;
    } else {
      baseY = groundY + cfg.targetGroundClearanceM + h * 0.5;
    }
    actions.push('groundClamped');
  }

  // First check whether the banner has ANY solid structure within 1.25m (detect total mid-air orphans)
  const nearCheck = sampler.nearestSurface(origX, baseY + h * 0.35, origZ, 1.35);
  const nearCenter = sampler.nearestSurface(origX, baseY, origZ, 1.35);
  if (!nearCheck && !nearCenter) {
    return { kept: false, reason: 'droppedOrphan' };
  }

  // Rank candidate host wall normals (auto-detecting Pattern A side-wall banners missing rotY)
  const rankedNormals = rankHostNormals(sampler, [origX, baseY, origZ], [w, h], parsed.rot);

  // Build ordered search offsets: zero shift first, then small vertical/height trims, then lateral pier shifts
  const lateralOffsets = [0];
  for (let d = cfg.lateralStepM; d <= cfg.maxLateralShiftM + 1e-6; d += cfg.lateralStepM) {
    lateralOffsets.push(round4(d), round4(-d));
  }
  const verticalOffsets = [0, 0.25, -0.25, 0.5, -0.5, 0.8];
  const sizeVariants = [
    [w, h],
    [w, round4(Math.max(0.62, h * 0.82))],
    [round4(Math.max(0.45, w * 0.76)), round4(Math.max(0.62, h * 0.76))],
    [round4(Math.max(0.42, w * 0.64)), round4(Math.max(0.62, h * 0.72))],
  ];

  let bestSolution = null;

  // Try top 2 candidate wall normals (or all 4 if banner sits near an open corner)
  const maxNormalsToTry = rankedNormals.length > 0 && rankedNormals[0].behindHits >= 3 ? 2 : 4;
  for (let ni = 0; ni < Math.min(maxNormalsToTry, rankedNormals.length); ni += 1) {
    const nCand = rankedNormals[ni];
    if (ni > 0 && nCand.behindHits < 2) continue;
    const normal = nCand.normal;
    const { axis } = normalAxisInfo(normal);
    // Keep true signed coordinates: axis=0 (+-X wall) -> s=x, u=z; axis=2 (+-Z wall) -> s=z, u=x
    const sOrigin = axis === 0 ? origX : origZ;
    const uOrigin = axis === 0 ? origZ : origX;

    for (let si = 0; si < sizeVariants.length; si += 1) {
      const [tryW, tryH] = sizeVariants[si];
      if (si > 0 && Math.abs(tryW - w) < 0.04 && Math.abs(tryH - h) < 0.04) continue;

      for (let li = 0; li < lateralOffsets.length; li += 1) {
        const du = lateralOffsets[li];
        const tryU = uOrigin + du;
        const probeX = axis === 0 ? sOrigin : tryU;
        const probeZ = axis === 0 ? tryU : sOrigin;
        if (
          probeX < sampler.bounds.minX - 0.5 ||
          probeX > sampler.bounds.maxX + 0.5 ||
          probeZ < sampler.bounds.minZ - 0.5 ||
          probeZ > sampler.bounds.maxZ + 0.5
        ) {
          continue;
        }

        for (let vi = 0; vi < verticalOffsets.length; vi += 1) {
          const dy = verticalOffsets[vi];
          const tryY = baseY + dy;
          if (tryY + tryH * 0.5 > sampler.bounds.maxY + 0.15) continue;
          if (tryY - tryH * 0.5 < groundY + cfg.minGroundClearanceM) continue;

          const moveCost =
            Math.abs(du) +
            Math.abs(dy) * 2.1 +
            Math.abs(h - tryH) * 0.75 +
            Math.abs(w - tryW) * 0.85 +
            (ni * 0.85) +
            (nCand.isAuthored ? 0 : 0.15);
          if (bestSolution && moveCost >= bestSolution.cost) continue;

          const evalRes = evaluateWallCandidate(
            sampler,
            tryU,
            tryY,
            sOrigin,
            tryW,
            tryH,
            normal,
            panes,
            portals,
            placed,
            cfg,
            groundY,
          );
          if (evalRes) {
            const totalCost = moveCost + evalRes.overlap * 5 + evalRes.pinDist * 0.5;
            if (!bestSolution || totalCost < bestSolution.cost) {
              bestSolution = {
                ...evalRes,
                du,
                dy,
                dh: h - tryH,
                reoriented: !nCand.isAuthored,
                cost: totalCost,
              };
            }
          }
        }
        if (bestSolution && bestSolution.cost < 0.25) break;
      }
      if (bestSolution && bestSolution.cost < 0.4) break;
    }
    if (bestSolution && bestSolution.cost < 0.5) break;
  }

  if (!bestSolution) {
    return { kept: false, reason: 'droppedBlocked' };
  }

  if (bestSolution.reoriented) actions.push('reoriented');
  const depthShift = Math.abs(
    (bestSolution.pos[0] - origX) * bestSolution.normal.nx +
    (bestSolution.pos[2] - origZ) * bestSolution.normal.nz,
  );
  if (depthShift > 0.02) actions.push('wallSnapped');
  if (Math.abs(bestSolution.du) > 0.05 || Math.abs(bestSolution.dy) > 0.05) {
    actions.push('shiftedOffOpening');
  }
  if (Math.abs(bestSolution.dh) > 0.03) actions.push('declipped');

  placed.push({
    pos: bestSolution.pos,
    size: bestSolution.size,
    nx: bestSolution.normal.nx,
    nz: bestSolution.normal.nz,
  });

  const outPart = buildCleanOutputPart(
    parsed.raw,
    bestSolution.pos,
    bestSolution.size,
    bestSolution.rot,
    'top',
  );
  return { kept: true, part: outPart, actions };
}

// ============================================================================
// 6. Public Entry Points
// ============================================================================

/**
 * Deterministically sanitizes architectural `clothParts[]` against solid building
 * geometry (VoxelCraftGrid, handle, Three.js Group, PackedMesh, or BBox array)
 * and returns `{ clothParts, report }`.
 */
export function sanitizeBuildingClothPartsWithReport(clothParts, voxelGridOrBBoxes, options = {}) {
  const emptyReport = {
    inputCount: Array.isArray(clothParts) ? clothParts.length : 0,
    outputCount: 0,
    skippedReason: null,
    reoriented: 0,
    wallSnapped: 0,
    declipped: 0,
    shiftedOffOpening: 0,
    groundClamped: 0,
    sizeClamped: 0,
    preservedAwning: 0,
    preservedXpbd: 0,
    droppedOrphan: 0,
    droppedDuplicateInterior: 0,
    droppedBlocked: 0,
    unchanged: 0,
  };

  if (!Array.isArray(clothParts) || clothParts.length === 0) {
    return { clothParts: [], report: emptyReport };
  }

  // Guard: never alter non-architectural assets unless explicitly forced
  if (
    !options.force &&
    options.category !== undefined &&
    options.category !== null &&
    !isArchitecturalCategory(options.category)
  ) {
    return {
      clothParts: clothParts.map((p) => (p && typeof p === 'object' ? { ...p } : p)),
      report: { ...emptyReport, outputCount: clothParts.length, skippedReason: 'non_architectural_category' },
    };
  }

  const sampler = buildSolidOccupancySampler(voxelGridOrBBoxes, options);
  if (!sampler) {
    return {
      clothParts: clothParts.map((p) => (p && typeof p === 'object' ? { ...p } : p)),
      report: { ...emptyReport, outputCount: clothParts.length, skippedReason: 'no_solid_geometry' },
    };
  }

  const cfg = { ...DEFAULT_OPTIONS, ...(options.config || {}) };
  const panes = normalizeGlassPanes(
    options.glassPanes ?? voxelGridOrBBoxes?.glassPanes ?? voxelGridOrBBoxes?.surfaces?.glassPanes ?? [],
  );
  const portals = normalizePortals({
    portals: options.portals,
    buildingMeta: options.buildingMeta ?? voxelGridOrBBoxes?.buildingMeta,
    interactionSockets: options.interactionSockets ?? voxelGridOrBBoxes?.interactionSockets,
    furnishingMeta: options.furnishingMeta ?? voxelGridOrBBoxes?.furnishingMeta,
  });
  const groundY = isFiniteNum(options.groundY)
    ? options.groundY
    : sampler.bounds.maxY < 0
      ? sampler.bounds.minY
      : 0;

  const report = { ...emptyReport };
  const out = [];
  const placed = [];

  // Count duplicate exact positions (detects corrupt [0, 2, 0] wrapper collapses)
  const posKeyCounts = new Map();
  for (let i = 0; i < clothParts.length; i += 1) {
    const p = clothParts[i];
    if (Array.isArray(p?.position) && p.position.length >= 3) {
      const k = `${Math.round(p.position[0] * 50)},${Math.round(p.position[1] * 50)},${Math.round(p.position[2] * 50)}`;
      posKeyCounts.set(k, (posKeyCounts.get(k) || 0) + 1);
    }
  }

  const cxBldg = (sampler.bounds.minX + sampler.bounds.maxX) * 0.5;
  const czBldg = (sampler.bounds.minZ + sampler.bounds.maxZ) * 0.5;

  for (let i = 0; i < clothParts.length; i += 1) {
    const raw = clothParts[i];
    if (!raw || typeof raw !== 'object') continue;

    // Never mutate Opt-3 garment XPBD cloth panels
    if (isXpbdGarmentCloth(raw)) {
      out.push({ ...raw });
      report.preservedXpbd += 1;
      continue;
    }

    const parsed = parseClothPart(raw);
    if (!parsed) continue;

    const isSloped = Math.abs(parsed.rot[0]) > 0.15 || Math.abs(parsed.rot[2]) > 0.15;
    const isAwningKind = AWNING_KIND_RE.test(String(raw.kind || raw.role || raw.id || raw.name || ''));

    // Detect stacked interior-collapsed sheets (e.g. [0, 2, 0] s2w6-upgrade bug)
    const posKey = `${Math.round(parsed.pos[0] * 50)},${Math.round(parsed.pos[1] * 50)},${Math.round(parsed.pos[2] * 50)}`;
    const dupCount = posKeyCounts.get(posKey) || 1;
    const isCenteredZeroTwoZero =
      Math.abs(parsed.pos[0]) < 0.01 &&
      Math.abs(parsed.pos[1] - 2.0) < 0.01 &&
      Math.abs(parsed.pos[2]) < 0.01;
    const distFromCenterXZ = Math.hypot(parsed.pos[0] - cxBldg, parsed.pos[2] - czBldg);
    const minHalfSpan = Math.min(sampler.bounds.width, sampler.bounds.depth) * 0.5;
    if ((isCenteredZeroTwoZero && dupCount >= 2) || (dupCount >= 3 && distFromCenterXZ < minHalfSpan * 0.45)) {
      report.droppedDuplicateInterior += 1;
      continue;
    }

    // Preserve intentional sloped awnings, canopies, sails, and overhead ropes
    if (isSloped || isAwningKind) {
      const res = sanitizeSlopedOrAwningPart(parsed, sampler, cfg, groundY);
      if (!res.kept) {
        report[res.reason] = (report[res.reason] || 0) + 1;
      } else {
        out.push(res.part);
        for (const a of res.actions) report[a] = (report[a] || 0) + 1;
      }
      continue;
    }

    // Clamp disproportionate banner / flag sizes relative to host building
    const clamped = clampBannerDimensions(parsed.size, parsed.pin, sampler.bounds, false);
    if (clamped.changed) {
      parsed.size = clamped.size;
      report.sizeClamped += 1;
    }

    // Dispatch by pin type: left-pinned flag vs top-pinned vertical wall banner
    const res =
      parsed.pin === 'left'
        ? sanitizePinLeftFlag(parsed, sampler, panes, portals, placed, cfg, groundY)
        : sanitizeVerticalBanner(parsed, sampler, panes, portals, placed, cfg, groundY);

    if (!res.kept) {
      report[res.reason] = (report[res.reason] || 0) + 1;
    } else {
      out.push(res.part);
      if (!res.actions || res.actions.length === 0) {
        if (!clamped.changed) report.unchanged += 1;
      } else {
        for (const a of res.actions) report[a] = (report[a] || 0) + 1;
      }
    }
  }

  report.outputCount = out.length;
  return { clothParts: out, report };
}

/**
 * Pure-data deterministic sanitizer for architectural `clothParts[]`.
 * Returns the sanitized array of canonical `clothParts` records.
 */
export function sanitizeBuildingClothParts(clothParts, voxelGridOrBBoxes, options = {}) {
  return sanitizeBuildingClothPartsWithReport(clothParts, voxelGridOrBBoxes, options).clothParts;
}

/**
 * Shared QA Wave 7-compatible geometric audit for architectural `clothParts[]`.
 * Measures the exact defect metrics used in the 443-building sweep.
 */
export function auditBuildingClothParts(clothParts, voxelGridOrBBoxes, options = {}) {
  const counts = {
    totalSheets: 0,
    clippingWallOrRoof: 0,
    floatingFlag: 0,
    doorwayOrWindowObstruction: 0,
    buriedOrGroundClipping: 0,
    disproportionateSize: 0,
    systemicConventionMismatch: 0,
    slopedAwnings: 0,
  };
  const defects = [];
  if (!Array.isArray(clothParts) || clothParts.length === 0) {
    return { counts, defects };
  }
  const sampler = buildSolidOccupancySampler(voxelGridOrBBoxes, options);
  if (!sampler) return { counts, defects };

  const panes = normalizeGlassPanes(
    options.glassPanes ?? voxelGridOrBBoxes?.glassPanes ?? voxelGridOrBBoxes?.surfaces?.glassPanes ?? [],
  );
  const groundY = isFiniteNum(options.groundY)
    ? options.groundY
    : sampler.bounds.maxY < 0
      ? sampler.bounds.minY
      : 0;
  const bldgW = sampler.bounds.width;
  const bldgH = sampler.bounds.height;
  const bldgD = sampler.bounds.depth;
  const hostHoriz = Math.max(bldgW, bldgD);

  for (let i = 0; i < clothParts.length; i += 1) {
    const parsed = parseClothPart(clothParts[i]);
    if (!parsed) continue;
    counts.totalSheets += 1;

    const isSloped = Math.abs(parsed.rot[0]) > 0.15 || Math.abs(parsed.rot[2]) > 0.15;
    if (isSloped) counts.slopedAwnings += 1;

    const overlap = measureSolidOverlapRatio(sampler, parsed.pos, parsed.size, parsed.rot);
    const pinProbe = measureMinPinnedDist(sampler, parsed.pos, parsed.size, parsed.rot, parsed.pin, 2.5);
    const centerProbe = sampler.nearestSurface(parsed.pos[0], parsed.pos[1], parsed.pos[2], 2.5);
    const lowestY = measureSheetLowestY(parsed.pos, parsed.size, parsed.rot);

    if (pinProbe.minDist > 0.15) {
      counts.floatingFlag += 1;
      defects.push({ index: i, code: 'FLOATING_FLAG', minDistToSolidM: round4(pinProbe.minDist), isSloped });
    }
    if (overlap >= 0.15) {
      counts.clippingWallOrRoof += 1;
      defects.push({ index: i, code: 'CLIPPING_WALL_OR_ROOF', solidOverlapPct: +(overlap * 100).toFixed(1), isSloped });
    }
    if (centerProbe && centerProbe.dist <= 0.12 && pinProbe.minDist > 0.22) {
      counts.systemicConventionMismatch += 1;
      defects.push({ index: i, code: 'SYSTEMIC_CONVENTION_MISMATCH', minDistToSolidM: round4(pinProbe.minDist) });
    }
    if (lowestY < groundY + 0.05) {
      counts.buriedOrGroundClipping += 1;
      defects.push({ index: i, code: 'BURIED_OR_GROUND_CLIPPING', lowestY: round4(lowestY) });
    }

    const [w, h] = parsed.size;
    const badAspect = !isSloped && w / Math.max(0.05, h) > 5.0;
    const tooWide = !isSloped && w > Math.min(3.5, hostHoriz * 0.38);
    const tooTiny = !isSloped && bldgH > 8.0 && h < 0.35 && w * h < 0.14;
    if (badAspect || tooWide || tooTiny) {
      counts.disproportionateSize += 1;
      defects.push({ index: i, code: 'DISPROPORTIONATE_SIZE', size: [w, h] });
    }

    // Check glass pane obstruction (matching QA Wave 7 window obstruction criterion)
    const nx = Math.sin(parsed.rot[1]);
    const nz = Math.cos(parsed.rot[1]);
    const normal = { nx, nz, tx: nz, tz: -nx };
    if (!isSloped && overlapsGlassPane(parsed.pos, parsed.size, normal, panes, 0.12)) {
      counts.doorwayOrWindowObstruction += 1;
      defects.push({ index: i, code: 'DOORWAY_OR_WINDOW_OBSTRUCTION' });
    }
  }

  return { counts, defects };
}
