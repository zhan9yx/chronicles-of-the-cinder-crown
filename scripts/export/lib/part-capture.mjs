/**
 * Multi-part voxel asset capture into an authoritative PartGraph (v2).
 *
 * Preserves per-part local voxel fields, parent/child part tree, exact local TRS,
 * exact pivot/origin offsets, per-part voxel scale (`unitM`), sockets, and collision roles.
 * Explicitly detects and flags non-uniform scale, negative determinant / reflection,
 * mixed voxel units, and fractional origins without silently rounding or collapsing grids.
 */

import crypto from 'node:crypto';
import { canonicalJsonStringify } from './voxel-pack-format.mjs';

export const PART_GRAPH_VERSION = 2;

const SCALE_UNIFORM_EPS = 1e-6;
const UNIT_EQUAL_EPS = 1e-9;

function assertFiniteVec3(vec, label) {
  if (!Array.isArray(vec) || vec.length !== 3) {
    throw new TypeError(`${label} must be a 3-element numeric array`);
  }
  const out = [Number(vec[0]), Number(vec[1]), Number(vec[2])];
  for (let i = 0; i < 3; i += 1) {
    if (!Number.isFinite(out[i])) {
      throw new RangeError(`${label}[${i}] is non-finite: ${vec[i]}`);
    }
  }
  return out;
}

function readVec3(src, fallback = [0, 0, 0]) {
  if (!src) return [...fallback];
  if (Array.isArray(src)) {
    return assertFiniteVec3(src, 'vec3');
  }
  if (typeof src === 'object') {
    return assertFiniteVec3([src.x ?? fallback[0], src.y ?? fallback[1], src.z ?? fallback[2]], 'vec3');
  }
  throw new TypeError('Invalid vec3 input');
}

function eulerToQuaternion(rx, ry, rz, order = 'XYZ') {
  const c1 = Math.cos(rx * 0.5);
  const c2 = Math.cos(ry * 0.5);
  const c3 = Math.cos(rz * 0.5);
  const s1 = Math.sin(rx * 0.5);
  const s2 = Math.sin(ry * 0.5);
  const s3 = Math.sin(rz * 0.5);

  let x = 0;
  let y = 0;
  let z = 0;
  let w = 1;
  switch (String(order || 'XYZ').toUpperCase()) {
    case 'YXZ':
      x = s1 * c2 * c3 + c1 * s2 * s3;
      y = c1 * s2 * c3 - s1 * c2 * s3;
      z = c1 * c2 * s3 - s1 * s2 * c3;
      w = c1 * c2 * c3 + s1 * s2 * s3;
      break;
    case 'ZXY':
      x = s1 * c2 * c3 - c1 * s2 * s3;
      y = c1 * s2 * c3 + s1 * c2 * s3;
      z = c1 * c2 * s3 + s1 * s2 * c3;
      w = c1 * c2 * c3 - s1 * s2 * s3;
      break;
    case 'ZYX':
      x = s1 * c2 * c3 - c1 * s2 * s3;
      y = c1 * s2 * c3 + s1 * c2 * s3;
      z = c1 * c2 * s3 - s1 * s2 * c3;
      w = c1 * c2 * c3 + s1 * s2 * s3;
      break;
    case 'XYZ':
    default:
      x = s1 * c2 * c3 + c1 * s2 * s3;
      y = c1 * s2 * c3 - s1 * c2 * s3;
      z = c1 * c2 * s3 + s1 * s2 * c3;
      w = c1 * c2 * c3 - s1 * s2 * s3;
      break;
  }
  return normalizeQuaternion([x, y, z, w]);
}

function normalizeQuaternion(q) {
  const x = Number(q[0]);
  const y = Number(q[1]);
  const z = Number(q[2]);
  const w = Number(q[3]);
  if (!Number.isFinite(x) || !Number.isFinite(y) || !Number.isFinite(z) || !Number.isFinite(w)) {
    throw new RangeError(`Non-finite quaternion: [${q.join(', ')}]`);
  }
  const len = Math.hypot(x, y, z, w);
  if (len <= 1e-12) return [0, 0, 0, 1];
  const inv = 1 / len;
  return [
    Object.is(x * inv, -0) ? 0 : x * inv,
    Object.is(y * inv, -0) ? 0 : y * inv,
    Object.is(z * inv, -0) ? 0 : z * inv,
    Object.is(w * inv, -0) ? 0 : w * inv,
  ];
}

function readRotationQuaternion(rot) {
  if (!rot) return [0, 0, 0, 1];
  if (Array.isArray(rot)) {
    if (rot.length === 4) return normalizeQuaternion(rot);
    if (rot.length === 3) return eulerToQuaternion(Number(rot[0]), Number(rot[1]), Number(rot[2]), 'XYZ');
    throw new TypeError(`Rotation array must have length 3 (Euler) or 4 (Quaternion), got ${rot.length}`);
  }
  if (typeof rot === 'object') {
    if (rot.w !== undefined && rot.isQuaternion !== false && rot.order === undefined) {
      return normalizeQuaternion([rot.x ?? 0, rot.y ?? 0, rot.z ?? 0, rot.w ?? 1]);
    }
    return eulerToQuaternion(Number(rot.x ?? 0), Number(rot.y ?? 0), Number(rot.z ?? 0), rot.order || 'XYZ');
  }
  throw new TypeError('Invalid rotation input');
}

function isNonUniformScale(scale) {
  const ax = Math.abs(scale[0]);
  const ay = Math.abs(scale[1]);
  const az = Math.abs(scale[2]);
  return Math.abs(ax - ay) > SCALE_UNIFORM_EPS || Math.abs(ay - az) > SCALE_UNIFORM_EPS;
}

function isFractionalVec3(vec) {
  for (let i = 0; i < 3; i += 1) {
    if (Math.abs(vec[i] - Math.round(vec[i])) > 1e-9) return true;
  }
  return false;
}

/**
 * Composes a column-major 4x4 TRS matrix (Float64Array of length 16) from localTRS.
 *
 * @param {{ translation: number[], rotation: number[], scale: number[] }} trs
 * @returns {Float64Array}
 */
export function composeTrsMatrix(trs) {
  const [tx, ty, tz] = trs.translation;
  const [qx, qy, qz, qw] = trs.rotation;
  const [sx, sy, sz] = trs.scale;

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

  const m = new Float64Array(16);
  m[0] = (1 - (yy + zz)) * sx;
  m[1] = (xy + wz) * sx;
  m[2] = (xz - wy) * sx;
  m[3] = 0;

  m[4] = (xy - wz) * sy;
  m[5] = (1 - (xx + zz)) * sy;
  m[6] = (yz + wx) * sy;
  m[7] = 0;

  m[8] = (xz + wy) * sz;
  m[9] = (yz - wx) * sz;
  m[10] = (1 - (xx + yy)) * sz;
  m[11] = 0;

  m[12] = tx;
  m[13] = ty;
  m[14] = tz;
  m[15] = 1;
  return m;
}

/**
 * Multiplies two column-major 4x4 matrices `a * b`.
 */
export function multiplyMat4(a, b) {
  const out = new Float64Array(16);
  for (let col = 0; col < 4; col += 1) {
    const b0 = b[col * 4];
    const b1 = b[col * 4 + 1];
    const b2 = b[col * 4 + 2];
    const b3 = b[col * 4 + 3];
    for (let row = 0; row < 4; row += 1) {
      out[col * 4 + row] =
        a[row] * b0 +
        a[4 + row] * b1 +
        a[8 + row] * b2 +
        a[12 + row] * b3;
    }
  }
  return out;
}

/**
 * Computes the determinant of the upper-left 3x3 linear part of a column-major 4x4 matrix.
 */
export function matrix3Determinant(m) {
  const a00 = m[0]; const a01 = m[4]; const a02 = m[8];
  const a10 = m[1]; const a11 = m[5]; const a12 = m[9];
  const a20 = m[2]; const a21 = m[6]; const a22 = m[10];
  return (
    a00 * (a11 * a22 - a12 * a21) -
    a01 * (a10 * a22 - a12 * a20) +
    a02 * (a10 * a21 - a11 * a20)
  );
}

/**
 * Transforms a 3D point by a column-major 4x4 matrix.
 */
export function transformPointMat4(m, pt) {
  const x = pt[0];
  const y = pt[1];
  const z = pt[2];
  return [
    m[0] * x + m[4] * y + m[8] * z + m[12],
    m[1] * x + m[5] * y + m[9] * z + m[13],
    m[2] * x + m[6] * y + m[10] * z + m[14],
  ];
}

/**
 * Computes the world transform matrix, determinant, and reflection flag for a part in a PartGraph.
 */
export function computePartWorldTransform(partGraph, partId) {
  const byId = new Map();
  for (const p of partGraph.parts) {
    byId.set(p.id, p);
  }
  const chain = [];
  const visited = new Set();
  let cur = byId.get(partId);
  if (!cur) {
    throw new Error(`Unknown partId "${partId}" in PartGraph`);
  }
  while (cur) {
    if (visited.has(cur.id)) {
      throw new Error(`Cycle detected in PartGraph at part "${cur.id}"`);
    }
    visited.add(cur.id);
    chain.push(cur);
    cur = cur.parent ? byId.get(cur.parent) : null;
  }
  chain.reverse();

  let worldMat = new Float64Array([
    1, 0, 0, 0,
    0, 1, 0, 0,
    0, 0, 1, 0,
    0, 0, 0, 1,
  ]);
  for (const node of chain) {
    worldMat = multiplyMat4(worldMat, composeTrsMatrix(node.localTRS));
  }
  const det = matrix3Determinant(worldMat);
  return {
    matrix: worldMat,
    det,
    negativeDet: det < 0,
  };
}

function normalizeGridObject(rawGrid) {
  if (!rawGrid || typeof rawGrid !== 'object') return null;
  const cells = rawGrid.cells || rawGrid.packedCells;
  if (!cells) return null;
  const dimX = Number(rawGrid.dimX);
  const dimY = Number(rawGrid.dimY);
  const dimZ = Number(rawGrid.dimZ);
  const voxelSizeMeters = Number(rawGrid.voxelSizeMeters);
  if (
    !Number.isInteger(dimX) || dimX <= 0 ||
    !Number.isInteger(dimY) || dimY <= 0 ||
    !Number.isInteger(dimZ) || dimZ <= 0
  ) {
    throw new RangeError(`Invalid grid dimensions: ${dimX}x${dimY}x${dimZ}`);
  }
  if (!Number.isFinite(voxelSizeMeters) || voxelSizeMeters <= 0) {
    throw new RangeError(`Invalid grid voxelSizeMeters: ${voxelSizeMeters}`);
  }
  const hasMaterialKeys = Array.isArray(rawGrid.materialKeys);
  const hasPalette = Array.isArray(rawGrid.palette);
  const hasSemanticIds = Array.isArray(rawGrid.materialSemanticIds);
  return {
    dimX,
    dimY,
    dimZ,
    voxelSizeMeters,
    materialKeys: hasMaterialKeys ? [...rawGrid.materialKeys] : null,
    palette: hasPalette ? rawGrid.palette.map((e) => ({ ...e })) : null,
    materialSemanticIds: hasSemanticIds
      ? [...rawGrid.materialSemanticIds]
      : null,
    missingMaterialKeys: !hasMaterialKeys && !hasPalette && !hasSemanticIds,
    cells: cells instanceof Uint32Array ? cells : Uint32Array.from(cells),
  };
}

function hashPartGraph(parts, gridsRecord) {
  const hasher = crypto.createHash('sha256');
  hasher.update('SEED_PART_GRAPH_V2\0');

  const canonicalParts = parts.map((p) => ({
    id: p.id,
    parent: p.parent,
    localTRS: p.localTRS,
    pivot: p.pivot,
    gridRef: p.gridRef,
    unitM: p.unitM,
    origin: p.origin,
    skinRef: p.skinRef ?? null,
    sockets: p.sockets,
    collisionRole: p.collisionRole,
    negativeDet: p.negativeDet,
    nonUniformScale: p.nonUniformScale,
  }));
  hasher.update(canonicalJsonStringify(canonicalParts));

  const refs = Object.keys(gridsRecord).sort();
  for (const ref of refs) {
    const g = gridsRecord[ref];
    hasher.update('\0GRID\0');
    hasher.update(ref);
    hasher.update('\0');
    hasher.update(
      canonicalJsonStringify({
        dimX: g.dimX,
        dimY: g.dimY,
        dimZ: g.dimZ,
        voxelSizeMeters: g.voxelSizeMeters,
        materialKeys: g.materialKeys,
        palette: g.palette,
        materialSemanticIds: g.materialSemanticIds,
      })
    );
    const cellBytes = new Uint8Array(g.cells.length * 4);
    const view = new DataView(cellBytes.buffer);
    for (let i = 0; i < g.cells.length; i += 1) {
      view.setUint32(i * 4, g.cells[i] >>> 0, true);
    }
    hasher.update(cellBytes);
  }
  return hasher.digest('hex');
}

function normalizeSockets(rawSockets, partId) {
  if (!Array.isArray(rawSockets)) return [];
  const out = [];
  for (let i = 0; i < rawSockets.length; i += 1) {
    const s = rawSockets[i];
    if (!s || typeof s !== 'object') continue;
    const owner = s.parentBoneId ?? s.parent ?? s.partId ?? null;
    if (owner !== null && owner !== partId) continue;
    out.push({
      id: String(s.socketId ?? s.id ?? s.name ?? `socket_${i}`),
      position: readVec3(s.position, [0, 0, 0]),
      rotation: readRotationQuaternion(s.rotation),
    });
  }
  return out;
}

/**
 * Captures a handle (rigged bone hierarchy, explicit part list, or single-grid prop) and
 * its local voxel grids into an authoritative `PartGraph` v2.
 *
 * @param {object|null} handle
 * @param {Array<object>} [grids]
 * @returns {object} PartGraph
 */
export function captureParts(handle, grids = []) {
  const gridList = Array.isArray(grids) ? grids : [];
  const gridByPartName = new Map();
  for (let i = 0; i < gridList.length; i += 1) {
    const item = gridList[i];
    if (!item) continue;
    const g = normalizeGridObject(item.grid || item);
    if (!g) continue;
    const key = String(item.partName ?? item.partId ?? item.id ?? (i === 0 ? 'root' : `part_${i}`));
    if (!gridByPartName.has(key)) {
      gridByPartName.set(key, {
        grid: g,
        offset: item.offset ? readVec3(item.offset, [0, 0, 0]) : null,
        localTRS: item.localTRS || null,
        pivot: item.pivot || null,
        origin: item.origin || null,
        parent: item.parent ?? null,
        skinRef: item.skinRef,
        sockets: item.sockets,
        collisionRole: item.collisionRole,
      });
    }
  }

  const allHandleSockets = Array.isArray(handle?.sockets)
    ? handle.sockets
    : Array.isArray(handle?.creatureMeta?.sockets)
      ? handle.creatureMeta.sockets
      : [];

  const rawNodes = [];
  const seenIds = new Set();

  if (Array.isArray(handle?.parts) && handle.parts.length > 0) {
    for (let i = 0; i < handle.parts.length; i += 1) {
      const p = handle.parts[i];
      const id = String(p.id ?? p.name ?? `part_${i}`);
      if (seenIds.has(id)) {
        throw new Error(`Duplicate part id "${id}" in handle.parts`);
      }
      seenIds.add(id);
      const matched = gridByPartName.get(id);
      const grid = normalizeGridObject(p.grid) || matched?.grid || null;
      const trsIn = p.localTRS || matched?.localTRS || {};
      const translation = readVec3(trsIn.translation ?? p.translation ?? p.position, [0, 0, 0]);
      const rotation = readRotationQuaternion(trsIn.rotation ?? p.rotation ?? p.quaternion);
      const scale = readVec3(trsIn.scale ?? p.scale, [1, 1, 1]);
      const pivot = readVec3(p.pivot ?? p.pivotLocal ?? matched?.pivot, [0, 0, 0]);
      const origin = readVec3(p.origin ?? matched?.origin ?? matched?.offset, [0, 0, 0]);
      const unitM = Number(p.unitM ?? grid?.voxelSizeMeters ?? 0.0625);
      if (!Number.isFinite(unitM) || unitM <= 0) {
        throw new RangeError(`Invalid unitM (${unitM}) on part "${id}"`);
      }
      const partSockets = [
        ...normalizeSockets(p.sockets, id),
        ...normalizeSockets(allHandleSockets, id),
      ];
      rawNodes.push({
        id,
        parent: p.parent ?? matched?.parent ?? null,
        localTRS: { translation, rotation, scale },
        pivot,
        grid,
        unitM,
        origin,
        skinRef: p.skinRef ?? matched?.skinRef,
        sockets: partSockets,
        collisionRole: String(p.collisionRole ?? matched?.collisionRole ?? (grid ? 'solid' : 'none')),
      });
    }
  } else if (handle?.object3D && (handle.object3D.isBone || Array.isArray(handle.object3D.children))) {
    const isBoneTree = Boolean(handle.object3D.isBone);
    const walk = (node, parentId) => {
      const baseId = String(node.name || node.id || (parentId === null ? 'root' : `node_${rawNodes.length}`));
      let id = baseId;
      if (seenIds.has(id)) {
        if (isBoneTree) {
          throw new Error(`Duplicate bone/node id "${id}" in handle.object3D hierarchy`);
        }
        let suffix = 2;
        const scopedBase = parentId ? `${parentId}/${baseId}` : baseId;
        id = seenIds.has(scopedBase) ? `${scopedBase}_${suffix}` : scopedBase;
        while (seenIds.has(id)) {
          suffix += 1;
          id = `${scopedBase}_${suffix}`;
        }
      }
      seenIds.add(id);
      const matched = gridByPartName.get(id);
      const grid = matched?.grid || null;
      const translation = readVec3(node.position ?? node.pivotLocal, [0, 0, 0]);
      const rotation = readRotationQuaternion(node.quaternion ?? node.rotation);
      const scale = readVec3(node.scale, [1, 1, 1]);
      const pivot = readVec3(node.pivotLocal ?? node.pivot, [0, 0, 0]);
      const origin = readVec3(node.origin ?? matched?.offset, [0, 0, 0]);
      const unitM = Number(node.unitM ?? grid?.voxelSizeMeters ?? handle.voxelSizeMeters ?? 0.0625);
      const sockets = normalizeSockets(allHandleSockets, id);
      rawNodes.push({
        id,
        parent: parentId,
        localTRS: { translation, rotation, scale },
        pivot,
        grid,
        unitM,
        origin,
        skinRef: node.skinRef ?? (handle.skinRef || undefined),
        sockets,
        collisionRole: String(node.collisionRole ?? (grid ? 'solid' : 'none')),
      });
      for (const child of node.children || []) {
        walk(child, id);
      }
    };
    walk(handle.object3D, null);
  }

  // Append any remaining grids not already referenced by the node tree
  for (const [partKey, item] of gridByPartName.entries()) {
    if (seenIds.has(partKey)) continue;
    seenIds.add(partKey);
    const trsIn = item.localTRS || {};
    const translation = readVec3(trsIn.translation, [0, 0, 0]);
    const rotation = readRotationQuaternion(trsIn.rotation);
    const scale = readVec3(trsIn.scale, [1, 1, 1]);
    const pivot = readVec3(item.pivot, [0, 0, 0]);
    const origin = readVec3(item.origin ?? item.offset, [0, 0, 0]);
    const sockets = [
      ...normalizeSockets(item.sockets, partKey),
      ...normalizeSockets(allHandleSockets, partKey),
    ];
    rawNodes.push({
      id: partKey,
      parent: item.parent ?? null,
      localTRS: { translation, rotation, scale },
      pivot,
      grid: item.grid,
      unitM: item.grid.voxelSizeMeters,
      origin,
      skinRef: item.skinRef,
      sockets,
      collisionRole: String(item.collisionRole ?? 'solid'),
    });
  }

  // Validate parent references exist
  for (const node of rawNodes) {
    if (node.parent !== null && !seenIds.has(node.parent)) {
      throw new Error(`Part "${node.id}" references missing parent "${node.parent}"`);
    }
  }

  // Build unique units list (detect mixed units without coercing them)
  const uniqueUnitsM = [];
  for (const node of rawNodes) {
    if (!node.grid) continue;
    const exists = uniqueUnitsM.some((u) => Math.abs(u - node.unitM) <= UNIT_EQUAL_EPS);
    if (!exists) uniqueUnitsM.push(node.unitM);
  }
  uniqueUnitsM.sort((a, b) => a - b);
  const hasMixedUnits = uniqueUnitsM.length > 1;

  // Materialize parts and local grid references
  const gridsRecord = {};
  const parts = [];
  for (let i = 0; i < rawNodes.length; i += 1) {
    const node = rawNodes[i];
    let gridRef = null;
    if (node.grid) {
      gridRef = `${node.id}.cvox`;
      gridsRecord[gridRef] = node.grid;
    }
    const localScale = node.localTRS.scale;
    const localDet = localScale[0] * localScale[1] * localScale[2];
    const nonUniform = isNonUniformScale(localScale);
    const fractionalOrigin = isFractionalVec3(node.origin);

    const partObj = {
      id: node.id,
      parent: node.parent,
      localTRS: node.localTRS,
      pivot: node.pivot,
      gridRef,
      unitM: node.unitM,
      origin: node.origin,
      sockets: node.sockets,
      collisionRole: node.collisionRole,
      negativeDet: localDet < 0,
      localNegativeDet: localDet < 0,
      nonUniformScale: nonUniform,
      mirrored: localDet < 0,
      worldDet: localDet,
      windingFlipped: localDet < 0,
      bakedFlags: {
        nonUniformScale: nonUniform,
        negativeDet: localDet < 0,
        mirrored: localDet < 0,
        mixedUnits: hasMixedUnits,
        fractionalOrigin,
      },
    };
    if (node.skinRef !== undefined && node.skinRef !== null) {
      partObj.skinRef = node.skinRef;
    }
    parts.push(partObj);
  }

  // Compute accumulated world determinant (to detect inherited mirroring/non-uniform scale)
  const tempGraph = { version: PART_GRAPH_VERSION, parts, grids: gridsRecord };
  let hasNonUniformScale = false;
  let hasNegativeDet = false;
  for (const part of parts) {
    const world = computePartWorldTransform(tempGraph, part.id);
    part.worldDet = world.det;
    part.negativeDet = world.negativeDet;
    part.mirrored = world.negativeDet;
    part.windingFlipped = world.negativeDet;
    part.bakedFlags.negativeDet = world.negativeDet;
    part.bakedFlags.mirrored = world.negativeDet;
    if (part.nonUniformScale) hasNonUniformScale = true;
    if (part.negativeDet) hasNegativeDet = true;
  }

  const sourceHash = hashPartGraph(parts, gridsRecord);

  const missingMaterialKeyParts = [];
  for (const part of parts) {
    if (part.gridRef && gridsRecord[part.gridRef]?.missingMaterialKeys) {
      missingMaterialKeyParts.push(part.id);
    }
  }

  return {
    version: PART_GRAPH_VERSION,
    parts,
    grids: gridsRecord,
    diagnostics: {
      hasNonUniformScale,
      hasNegativeDet,
      hasMixedUnits,
      ...(missingMaterialKeyParts.length > 0
        ? { hasMissingMaterialKeys: true, missingMaterialKeyParts }
        : {}),
      uniqueUnitsM,
      partCount: parts.length,
      gridCount: Object.keys(gridsRecord).length,
    },
    sourceHash,
  };
}
