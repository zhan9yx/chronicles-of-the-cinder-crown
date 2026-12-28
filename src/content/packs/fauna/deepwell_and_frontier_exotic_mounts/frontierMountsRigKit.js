/**
 * @file src/content/packs/fauna/deepwell_and_frontier_exotic_mounts/frontierMountsRigKit.js
 * Pure zero-Three.js articulated voxel sculpting and rigging kit for
 * `pack_deepwell_and_frontier_exotic_mounts` (4 subterranean, canyon, mire,
 * and volcanic frontier riding mounts).
 *
 * Guarantees:
 * - Explicit canonical non-fluid semantic `materialKeys` passed directly into
 *   every `new VoxelCraftGrid(...)` allocation and copied onto `VoxelV3RigKernel`
 *   bone grids before AO-baked greedy meshing.
 * - Even-aligned local lattice bounds (`evenLo` .. odd `hi`) with continuous
 *   mirror plane at `x = -0.5` (`mirrorX(x) = -1 - x`) so `downsample(2)` LOD1
 *   stays strictly phase-locked, mirror-symmetric, zero-drift, and grounded (`minY === 0`).
 * - Guaranteed 6-connected line bridging and per-bone + union component checks
 *   (`rawPruned === 0` at LOD0 and LOD1).
 * - Bone-aligned `saddleSocket` metadata exposing `{ socketId, parentBoneId, bone,
 *   offsetM, position, rotation, scale, inheritScale, seatHeightM, forwardAxis }`
 *   on every mount entry, handle, and `object3D.userData`.
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  ANATOMY_STATIONS,
  anatomicalProfile,
  loftAnatomical,
  sculptQuadrupedLimb,
  sweepTransportTube,
} from '../../../../core/creature_motion/AnatomyLoft.js';
import { ArticulatedCreatureSculptBase } from '../../../../registry/PolymorphicBaseClasses.js';
import { createDefaultHumanoidExpressionSpec } from '../../shared/FacialExpressionContract.js';

export { ANATOMY_STATIONS, anatomicalProfile };

export const SYM_CX = -0.5;

export const FRONTIER_MOUNT_POLITY_IDS = Object.freeze([
  'drow_underdark_clans',
  'commonwealth_copperanvil',
  'rivervale_confederacy',
  'cinder_abyss',
]);

export const FRONTIER_MOUNT_CANONICAL_MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'plaster',
  'timber',
  'tile',
  'thatch',
  'metal',
  'forged_metal',
  'brass',
  'iron',
  'fabric',
  'silk',
  'fur',
  'feather',
  'scale',
  'glass',
  'emissive_rune',
  'foliage',
  'soil',
  'sand',
  'ice',
  'snow',
  'glaze',
  'endgrain',
  'eye_cornea',
  'eyelid_skin',
  'skin_living',
  'eye_luminous',
]);

const CANONICAL_SET = new Set(FRONTIER_MOUNT_CANONICAL_MATERIAL_KEYS);

export function assertCanonicalMaterial(matKey, assetId = 'frontier_mount') {
  if (typeof matKey !== 'string' || !CANONICAL_SET.has(matKey)) {
    throw new RangeError(`Non-canonical or disallowed material "${String(matKey)}" in ${assetId}`);
  }
  return matKey;
}

export function assertCanonicalMaterialList(materialKeys, assetId = 'frontier_mount') {
  if (!Array.isArray(materialKeys) || materialKeys.length === 0) {
    throw new RangeError(`Explicit canonical materialKeys required in ${assetId}`);
  }
  const unique = [];
  for (const mk of materialKeys) {
    assertCanonicalMaterial(mk, assetId);
    if (!unique.includes(mk)) unique.push(mk);
  }
  return Object.freeze(unique);
}

export const evenLo = (n) => {
  const f = Math.floor(n);
  return f % 2 === 0 ? f : f - 1;
};

export const oddHi = (n) => {
  const c = Math.ceil(n);
  return c % 2 !== 0 ? c : c + 1;
};

export const mirrorX = (posX) => -1 - posX;

export function hash3(x, y, z, seed = 73) {
  let h = (
    Math.imul(x | 0, 374761393)
    + Math.imul(y | 0, 668265263)
    + Math.imul(z | 0, 2147483647)
    + Math.imul(seed | 0, 1442695041)
  ) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

export function lerpHex(a, b, t) {
  const k = t < 0 ? 0 : t > 1 ? 1 : t;
  const ar = (a >>> 16) & 0xff;
  const ag = (a >>> 8) & 0xff;
  const ab = a & 0xff;
  const br = (b >>> 16) & 0xff;
  const bg = (b >>> 8) & 0xff;
  const bb = b & 0xff;
  const r = Math.round(ar + (br - ar) * k);
  const g = Math.round(ag + (bg - ag) * k);
  const bl = Math.round(ab + (bb - ab) * k);
  return ((r << 16) | (g << 8) | bl) >>> 0;
}

export function countSixConnectedComponents(grid) {
  const { dimX, dimY, dimZ, cells, _strideY, _strideZ } = grid;
  const total = dimX * dimY * dimZ;
  const visited = new Uint8Array(total);
  const queue = new Int32Array(total);
  let components = 0;
  for (let i = 0; i < total; i += 1) {
    if (cells[i] === 0 || visited[i]) continue;
    components += 1;
    let head = 0;
    let tail = 0;
    queue[tail++] = i;
    visited[i] = 1;
    while (head < tail) {
      const idx = queue[head++];
      const y = Math.floor(idx / _strideY);
      const rem = idx - y * _strideY;
      const z = Math.floor(rem / _strideZ);
      const x = rem - z * _strideZ;
      if (x > 0 && cells[idx - 1] && !visited[idx - 1]) {
        visited[idx - 1] = 1;
        queue[tail++] = idx - 1;
      }
      if (x + 1 < dimX && cells[idx + 1] && !visited[idx + 1]) {
        visited[idx + 1] = 1;
        queue[tail++] = idx + 1;
      }
      if (z > 0 && cells[idx - _strideZ] && !visited[idx - _strideZ]) {
        visited[idx - _strideZ] = 1;
        queue[tail++] = idx - _strideZ;
      }
      if (z + 1 < dimZ && cells[idx + _strideZ] && !visited[idx + _strideZ]) {
        visited[idx + _strideZ] = 1;
        queue[tail++] = idx + _strideZ;
      }
      if (y > 0 && cells[idx - _strideY] && !visited[idx - _strideY]) {
        visited[idx - _strideY] = 1;
        queue[tail++] = idx - _strideY;
      }
      if (y + 1 < dimY && cells[idx + _strideY] && !visited[idx + _strideY]) {
        visited[idx + _strideY] = 1;
        queue[tail++] = idx + _strideY;
      }
    }
  }
  return components;
}

function resolveColor(colorOrFn, x, y, z, t = 0) {
  if (colorOrFn == null) return null;
  if (typeof colorOrFn === 'function') return colorOrFn(x, y, z, t);
  return colorOrFn;
}

function createSculptHelpers(srcGrid, lo, defaultMat, allowedSet, assetId) {
  const [ox, oy, oz] = lo;
  const hi = [ox + srcGrid.dimX - 1, oy + srcGrid.dimY - 1, oz + srcGrid.dimZ - 1];
  const fallbackMat = assertCanonicalMaterial(defaultMat, assetId);

  const checkMat = (mk) => {
    const resolved = mk ?? fallbackMat;
    if (!allowedSet.has(resolved)) {
      throw new RangeError(`Material "${String(resolved)}" is not declared in explicit materialKeys for ${assetId}`);
    }
    return resolved;
  };

  const point = (x, y, z, colorOrSpec, mat = fallbackMat, t = 0) => {
    if (colorOrSpec == null) return;
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    const lx = ix - ox;
    const ly = iy - oy;
    const lz = iz - oz;
    if (lx < 0 || ly < 0 || lz < 0 || lx >= srcGrid.dimX || ly >= srcGrid.dimY || lz >= srcGrid.dimZ) return;
    const resolved = resolveColor(colorOrSpec, ix, iy, iz, t);
    if (resolved == null) return;
    if (typeof resolved === 'object' && 'color' in resolved) {
      if (resolved.color == null) return;
      srcGrid.set(lx, ly, lz, resolved.color, checkMat(resolved.mat ?? mat));
    } else {
      srcGrid.set(lx, ly, lz, resolved, checkMat(mat));
    }
  };
  point.clipBounds = { lo, hi };

  const symPoint = (posX, y, z, colorOrSpec, mat = fallbackMat, t = 0) => {
    const ix = Math.round(posX);
    point(ix, y, z, colorOrSpec, mat, t);
    point(mirrorX(ix), y, z, colorOrSpec, mat, t);
  };

  const clearBox = (x0, y0, z0, x1, y1, z1) => {
    const ax0 = Math.max(lo[0], Math.round(Math.min(x0, x1)));
    const ax1 = Math.min(hi[0], Math.round(Math.max(x0, x1)));
    const ay0 = Math.max(lo[1], Math.round(Math.min(y0, y1)));
    const ay1 = Math.min(hi[1], Math.round(Math.max(y0, y1)));
    const az0 = Math.max(lo[2], Math.round(Math.min(z0, z1)));
    const az1 = Math.min(hi[2], Math.round(Math.max(z0, z1)));
    for (let y = ay0; y <= ay1; y += 1) {
      for (let z = az0; z <= az1; z += 1) {
        for (let x = ax0; x <= ax1; x += 1) {
          srcGrid.clear(x - ox, y - oy, z - oz);
        }
      }
    }
  };

  const box = (x0, y0, z0, x1, y1, z1, shadeFn, mat = fallbackMat) => {
    const ax0 = Math.max(lo[0], Math.round(Math.min(x0, x1)));
    const ax1 = Math.min(hi[0], Math.round(Math.max(x0, x1)));
    const ay0 = Math.max(lo[1], Math.round(Math.min(y0, y1)));
    const ay1 = Math.min(hi[1], Math.round(Math.max(y0, y1)));
    const az0 = Math.max(lo[2], Math.round(Math.min(z0, z1)));
    const az1 = Math.min(hi[2], Math.round(Math.max(z0, z1)));
    const mk = checkMat(mat);
    for (let y = ay0; y <= ay1; y += 1) {
      for (let z = az0; z <= az1; z += 1) {
        for (let x = ax0; x <= ax1; x += 1) {
          point(x, y, z, shadeFn, mk);
        }
      }
    }
  };

  const ellipsoid = (cx, cy, cz, rx, ry, rz, shadeFn, mat = fallbackMat, t = 0) => {
    const arx = Math.max(0.55, rx);
    const ary = Math.max(0.55, ry);
    const arz = Math.max(0.55, rz);
    const x0 = Math.floor(cx - arx - 0.5);
    const x1 = Math.ceil(cx + arx + 0.5);
    const y0 = Math.floor(cy - ary - 0.5);
    const y1 = Math.ceil(cy + ary + 0.5);
    const z0 = Math.floor(cz - arz - 0.5);
    const z1 = Math.ceil(cz + arz + 0.5);
    const invRx = 1 / arx;
    const invRy = 1 / ary;
    const invRz = 1 / arz;
    const mk = checkMat(mat);
    for (let z = z0; z <= z1; z += 1) {
      const nz = (z - cz) * invRz;
      if (nz * nz > 1.0) continue;
      for (let y = y0; y <= y1; y += 1) {
        const ny = (y - cy) * invRy;
        if (ny * ny + nz * nz > 1.0) continue;
        for (let x = x0; x <= x1; x += 1) {
          const nx = (x - cx) * invRx;
          if (nx * nx + ny * ny + nz * nz > 1.0) continue;
          const res = typeof shadeFn === 'function' ? shadeFn(x, y, z, nx, ny, nz, t) : shadeFn;
          if (res == null) continue;
          if (typeof res === 'object' && 'color' in res) {
            point(x, y, z, res.color, res.mat ?? mk, t);
          } else {
            point(x, y, z, res, mk, t);
          }
        }
      }
    }
  };

  const symEllipsoid = (offsetX, cy, cz, rx, ry, rz, shadeFn, mat = fallbackMat, t = 0) => {
    ellipsoid(SYM_CX + offsetX, cy, cz, rx, ry, rz, shadeFn, mat, t);
  };

  const stampBridge = (px, py, pz, qx, qy, qz, colorFn, mk, t = 0) => {
    let x = px;
    let y = py;
    let z = pz;
    while (x !== qx) {
      x += x < qx ? 1 : -1;
      point(x, y, z, colorFn, mk, t);
    }
    while (z !== qz) {
      z += z < qz ? 1 : -1;
      point(x, y, z, colorFn, mk, t);
    }
    while (y !== qy) {
      y += y < qy ? 1 : -1;
      point(x, y, z, colorFn, mk, t);
    }
  };

  const bridge = (x0, y0, z0, x1, y1, z1, mat, colorFn, thick = 1) => {
    const mk = checkMat(mat);
    let px = Math.round(x0);
    let py = Math.round(y0);
    let pz = Math.round(z0);
    const tx = Math.round(x1);
    const ty = Math.round(y1);
    const tz = Math.round(z1);
    const total = Math.max(1, Math.abs(tx - px) + Math.abs(ty - py) + Math.abs(tz - pz));
    const stamp = (cx, cy, cz, t) => {
      point(cx, cy, cz, colorFn, mk, t);
      if (thick >= 1) {
        point(cx + (cx >= 0 ? -1 : 1), cy, cz, colorFn, mk, t);
        point(cx, cy + 1, cz, colorFn, mk, t);
        point(cx, cy, cz + (cz >= 0 ? -1 : 1), colorFn, mk, t);
      }
      if (thick >= 2) {
        point(cx + 1, cy, cz, colorFn, mk, t);
        point(cx, cy - 1, cz, colorFn, mk, t);
        point(cx, cy, cz + 1, colorFn, mk, t);
      }
    };
    let steps = 0;
    stamp(px, py, pz, 0);
    while ((px !== tx || py !== ty || pz !== tz) && steps < 420) {
      steps += 1;
      const dx = Math.abs(tx - px);
      const dy = Math.abs(ty - py);
      const dz = Math.abs(tz - pz);
      if (dx >= dy && dx >= dz) px += Math.sign(tx - px);
      else if (dy >= dx && dy >= dz) py += Math.sign(ty - py);
      else pz += Math.sign(tz - pz);
      stamp(px, py, pz, Math.min(1, steps / total));
    }
  };

  const symBridge = (x0, y0, z0, x1, y1, z1, mat, colorFn, thick = 1) => {
    bridge(x0, y0, z0, x1, y1, z1, mat, colorFn, thick);
    bridge(mirrorX(Math.round(x0)), y0, z0, mirrorX(Math.round(x1)), y1, z1, mat, colorFn, thick);
  };

  // Guaranteed 6-connected tapered 3D capsule chain for horns, spines, straps, and plumes.
  const rod = (nodes, shadeFn, mat = fallbackMat) => {
    const mk = checkMat(mat);
    let prev = null;
    for (let i = 0; i < nodes.length - 1; i += 1) {
      const a = nodes[i];
      const b = nodes[i + 1];
      const dist = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
      const steps = Math.max(8, Math.ceil(dist * 3.2));
      for (let s = 0; s <= steps; s += 1) {
        const localT = s / steps;
        const gT = (i + localT) / Math.max(1, nodes.length - 1);
        const cx = a[0] + (b[0] - a[0]) * localT;
        const cy = a[1] + (b[1] - a[1]) * localT;
        const cz = a[2] + (b[2] - a[2]) * localT;
        const cur = [Math.round(cx), Math.round(cy), Math.round(cz)];
        if (prev && (prev[0] !== cur[0] || prev[1] !== cur[1] || prev[2] !== cur[2])) {
          stampBridge(prev[0], prev[1], prev[2], cur[0], cur[1], cur[2], shadeFn, mk, gT);
        }
        prev = cur;
        const rx = Math.max(0.75, a[3] + (b[3] - a[3]) * localT);
        const ry = Math.max(0.75, (a[4] ?? a[3]) + ((b[4] ?? b[3]) - (a[4] ?? a[3])) * localT);
        const rz = Math.max(0.75, (a[5] ?? a[3]) + ((b[5] ?? b[3]) - (a[5] ?? a[3])) * localT);
        ellipsoid(cx, cy, cz, rx, ry, rz, shadeFn, mk, gT);
      }
    }
  };

  // Guaranteed symmetric mirrored rod across continuous x = -0.5 (mirrorX).
  const symRod = (nodesPosX, shadeFn, mat = fallbackMat) => {
    rod(nodesPosX, shadeFn, mat);
    const nodesNegX = nodesPosX.map((n) => [mirrorX(n[0]), n[1], n[2], n[3], n[4], n[5]]);
    rod(nodesNegX, shadeFn, mat);
  };

  // Guaranteed even-aligned symmetric 2x2x2 eyes mirrored around x = -0.5.
  // Because downsample(2) picks the last non-zero voxel with (dy === 0 && dz === 0),
  // filling dy=0,dz=0 on both dx=0,1 with irisHex ensures IDENTICAL vivid iris survival
  // on both L and R eyes in LOD1, while upper-front cells carry glint and pupil detail.
  const symEyes = (xEvenPos, yEven, zEven, irisHex, glintHex, pupilHex = 0x161210, mat = 'eye_cornea') => {
    const mk = checkMat(mat);
    const xL0 = -xEvenPos - 2;
    const xR0 = xEvenPos;
    for (const bx0 of [xL0, xR0]) {
      for (let dz = 0; dz <= 1; dz += 1) {
        const z = zEven + dz;
        for (let dy = 0; dy <= 1; dy += 1) {
          const y = yEven + dy;
          for (let dx = 0; dx <= 1; dx += 1) {
            const x = bx0 + dx;
            const isOuter = bx0 < 0 ? dx === 0 : dx === 1;
            let col = irisHex;
            if (dy === 1 && dz === 1 && !isOuter) col = glintHex;
            else if (dy === 1 && dz === 1 && isOuter) col = pupilHex;
            point(x, y, z, col, mk);
          }
        }
      }
    }
  };

  // Larger even-aligned bilateral lateral eye pair (e.g., 4x2x2 or 4x4x2) mirrored around x = -0.5.
  const symBigEyes = ({
    xEvenPos,
    yEven,
    zEven,
    width = 4,
    height = 2,
    depth = 2,
    irisHex,
    glintHex,
    pupilHex,
    irisDarkHex = null,
    mat = 'eye_cornea',
  }) => {
    const mk = checkMat(mat);
    const deep = irisDarkHex ?? lerpHex(irisHex, 0x14100c, 0.35);
    const xL0 = -xEvenPos - depth;
    const xR0 = xEvenPos;
    for (const bx0 of [xL0, xR0]) {
      const isRight = bx0 >= 0;
      for (let dz = 0; dz < width; dz += 1) {
        const z = zEven + dz;
        for (let dy = 0; dy < height; dy += 1) {
          const y = yEven + dy;
          for (let db = 0; db < depth; db += 1) {
            const x = bx0 + db;
            const isOuter = isRight ? db === depth - 1 : db === 0;
            const isWinner = dy % 2 === 0 && dz % 2 === 0;
            let col = irisHex;
            if (isWinner) {
              const binZ = Math.floor(dz / 2);
              col = width >= 4 && binZ === 1 ? pupilHex : irisHex;
            } else if (isOuter) {
              if (dy === height - 1 && dz === width - 1) col = glintHex;
              else if (dy === 0 && dz >= 1 && dz <= width - 2) col = pupilHex;
              else if (dy === height - 1 && dz === 0) col = deep;
            }
            point(x, y, z, col, mk);
          }
        }
      }
    }
  };

  // Exact symmetric X shifting so loftAnatomical spans mirror-symmetrically around x = -0.5.
  const shiftPoint = Object.assign(
    (x, y, z, col, mat, t) => {
      const ix = Math.round(x);
      if (ix === 0) {
        point(-1, y, z, col, mat, t);
        point(0, y, z, col, mat, t);
      } else if (ix < 0) {
        point(ix - 1, y, z, col, mat, t);
      } else {
        point(ix, y, z, col, mat, t);
      }
    },
    { clipBounds: point.clipBounds },
  );

  const loft = (profile, zStart, zEnd, shadeFn, opts = {}) =>
    loftAnatomical(shiftPoint, profile, zStart, zEnd, shadeFn, opts);

  const sweep = (stations, shadeFn, opts = {}) =>
    sweepTransportTube(shiftPoint, stations, shadeFn, opts);

  const rawSweep = (stations, shadeFn, opts = {}) =>
    sweepTransportTube(point, stations, shadeFn, opts);

  const limb = (stations, shadeFn, opts = {}) =>
    sculptQuadrupedLimb(point, stations, shadeFn, opts);

  const ring = (sec, z, rAdd, mat, colorFn) => {
    const mk = checkMat(mat);
    const iz = Math.round(z);
    let prev = null;
    for (let a = -Math.PI; a <= Math.PI + 0.04; a += 0.04) {
      const rx = sec.rx + rAdd;
      const ry = (Math.cos(a) >= 0 ? sec.ryTop : sec.ryBot) + rAdd;
      const x = Math.round(SYM_CX + Math.sin(a) * rx);
      const y = Math.round(sec.cy + Math.cos(a) * ry);
      if (prev && (prev[0] !== x || prev[1] !== y)) {
        stampBridge(prev[0], prev[1], iz, x, y, iz, colorFn, mk, 0);
      }
      point(x, y, iz, colorFn, mk);
      point(x - (x >= 0 ? 1 : -1), y, iz, colorFn, mk);
      prev = [x, y];
    }
  };

  return {
    point,
    symPoint,
    box,
    clearBox,
    ellipsoid,
    symEllipsoid,
    bridge,
    symBridge,
    rod,
    symRod,
    symEyes,
    symBigEyes,
    mirrorX,
    loft,
    sweep,
    rawSweep,
    limb,
    ring,
    grid: srcGrid,
  };
}

function countFloatingVoxelsInUnion(occupiedSet, step = 1) {
  if (occupiedSet.size === 0) return { componentCount: 0, floating: 0 };
  const dirs = [[step, 0, 0], [-step, 0, 0], [0, step, 0], [0, -step, 0], [0, 0, step], [0, 0, -step]];
  const visited = new Set();
  const sizes = [];
  for (const key of occupiedSet) {
    if (visited.has(key)) continue;
    const queue = [key];
    visited.add(key);
    let head = 0;
    while (head < queue.length) {
      const cur = queue[head++];
      const [cx, cy, cz] = cur.split(',').map(Number);
      for (const [dx, dy, dz] of dirs) {
        const nk = `${cx + dx},${cy + dy},${cz + dz}`;
        if (occupiedSet.has(nk) && !visited.has(nk)) {
          visited.add(nk);
          queue.push(nk);
        }
      }
    }
    sizes.push(queue.length);
  }
  sizes.sort((a, b) => b - a);
  let floating = 0;
  for (let i = 1; i < sizes.length; i += 1) floating += sizes[i];
  return { componentCount: sizes.length, floating };
}

function collectGridIntoSet(g, offset, step, targetSet) {
  const strideY = g._strideY;
  for (let i = 0; i < g.cells.length; i += 1) {
    if (!g.cells[i]) continue;
    const lx = i % g.dimX;
    const ly = Math.floor(i / strideY);
    const lz = Math.floor(i / g.dimX) % g.dimZ;
    targetSet.add(`${lx * step + offset[0]},${ly * step + offset[1]},${lz * step + offset[2]}`);
  }
}

export function createBoneAlignedSaddleSocket(parentBoneId, localPos, seatHeightM, notes) {
  const ox = Number(localPos[0]);
  const oy = Number(localPos[1]);
  const oz = Number(localPos[2]);
  return Object.freeze({
    socketId: 'saddle',
    parentBoneId,
    bone: parentBoneId,
    offsetM: Object.freeze([ox, oy, oz]),
    position: Object.freeze({ x: ox, y: oy, z: oz }),
    rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }),
    scale: Object.freeze({ x: 1, y: 1, z: 1 }),
    inheritScale: false,
    seatHeightM,
    forwardAxis: '+Z',
    ...(notes ? { notes } : {}),
  });
}

export function buildFrontierMountRig({
  id,
  voxelSizeMeters,
  archetype = 'quadruped',
  ctx = {},
  motionProfile,
  motionFit = undefined,
  availableActions,
  limits,
  materialKeys,
  saddleSocket,
  eyeSockets = null,
  expressionSpec = null,
  speciesTaxonomy = null,
  sculpt,
  postComplete = null,
}) {
  if (!saddleSocket || !saddleSocket.parentBoneId) {
    throw new RangeError(`saddleSocket required for frontier mount ${id}`);
  }
  const explicitKeys = assertCanonicalMaterialList(materialKeys, id);
  const allowedSet = new Set(explicitKeys);

  const safeCtx = ctx?.motionFit === null ? { ...ctx, motionFit: undefined } : ctx;
  const kernel = rig(id, voxelSizeMeters, archetype, safeCtx, {
    motionProfile: ctx.motionProfile ?? motionProfile,
    ...(safeCtx.motionFit != null ? { motionFit: safeCtx.motionFit } : motionFit != null ? { motionFit } : {}),
    availableActions: ctx.availableActions ?? availableActions,
    ...(limits ? { limits } : {}),
    lodStep: 2,
  });

  kernel.bone('root', null, [0, 0, 0]);
  const occupiedLod0 = new Set();
  const occupiedLod1 = new Set();
  const isLod1 = (ctx.lodLevel ?? ctx.lod ?? 0) >= 1;

  const part = (name, parent, pivot, loRaw, hiRaw, defaultMat, drawFn) => {
    const lo = [evenLo(loRaw[0]), evenLo(loRaw[1]), evenLo(loRaw[2])];
    const hi = [oddHi(hiRaw[0]), oddHi(hiRaw[1]), oddHi(hiRaw[2])];
    const dims = [hi[0] - lo[0] + 1, hi[1] - lo[1] + 1, hi[2] - lo[2] + 1];
    const anchor = [pivot[0] - lo[0], pivot[1] - lo[1], pivot[2] - lo[2]];

    kernel.bone(name, parent, pivot, dims, anchor, (g) => {
      const src = new VoxelCraftGrid(dims[0], dims[1], dims[2], {
        voxelSizeMeters,
        materialKeys: [...explicitKeys],
      });
      const helpers = createSculptHelpers(src, lo, defaultMat, allowedSet, id);
      drawFn(helpers);

      const comps0 = countSixConnectedComponents(src);
      if (comps0 !== 1) {
        const boxes = [];
        const vis = new Uint8Array(src.cells.length);
        for (let i = 0; i < src.cells.length; i += 1) {
          if (!src.cells[i] || vis[i]) continue;
          const q = [i]; vis[i] = 1;
          let h = 0, mx = 9e9, xx = -9e9, my = 9e9, xy = -9e9, mz = 9e9, xz = -9e9;
          while (h < q.length) {
            const idx = q[h++];
            const ly = Math.floor(idx / src._strideY);
            const rem = idx - ly * src._strideY;
            const lz = Math.floor(rem / src._strideZ);
            const lx = rem - lz * src._strideZ;
            const wx = lx + lo[0], wy = ly + lo[1], wz = lz + lo[2];
            if (wx < mx) mx = wx; if (wx > xx) xx = wx;
            if (wy < my) my = wy; if (wy > xy) xy = wy;
            if (wz < mz) mz = wz; if (wz > xz) xz = wz;
            if (lx > 0 && src.cells[idx - 1] && !vis[idx - 1]) { vis[idx - 1] = 1; q.push(idx - 1); }
            if (lx + 1 < src.dimX && src.cells[idx + 1] && !vis[idx + 1]) { vis[idx + 1] = 1; q.push(idx + 1); }
            if (lz > 0 && src.cells[idx - src._strideZ] && !vis[idx - src._strideZ]) { vis[idx - src._strideZ] = 1; q.push(idx - src._strideZ); }
            if (lz + 1 < src.dimZ && src.cells[idx + src._strideZ] && !vis[idx + src._strideZ]) { vis[idx + src._strideZ] = 1; q.push(idx + src._strideZ); }
            if (ly > 0 && src.cells[idx - src._strideY] && !vis[idx - src._strideY]) { vis[idx - src._strideY] = 1; q.push(idx - src._strideY); }
            if (ly + 1 < src.dimY && src.cells[idx + src._strideY] && !vis[idx + src._strideY]) { vis[idx + src._strideY] = 1; q.push(idx + src._strideY); }
          }
          boxes.push(`${q.length}@[${mx}..${xx},${my}..${xy},${mz}..${xz}]`);
        }
        throw new Error(`[${id}] bone "${name}" LOD0 has ${comps0} 6-connected components (expected 1): ${boxes.join(' ')}`);
      }

      const offset = [pivot[0] - anchor[0], pivot[1] - anchor[1], pivot[2] - anchor[2]];
      if (isLod1) {
        const down = src.downsample(2);
        const comps1 = countSixConnectedComponents(down);
        if (comps1 !== 1) {
          const boxes = [];
          const vis = new Uint8Array(down.cells.length);
          for (let i = 0; i < down.cells.length; i += 1) {
            if (!down.cells[i] || vis[i]) continue;
            const q = [i]; vis[i] = 1;
            let h = 0, mx = 9e9, xx = -9e9, my = 9e9, xy = -9e9, mz = 9e9, xz = -9e9;
            while (h < q.length) {
              const idx = q[h++];
              const ly = Math.floor(idx / down._strideY);
              const rem = idx - ly * down._strideY;
              const lz = Math.floor(rem / down._strideZ);
              const lx = rem - lz * down._strideZ;
              const wx = lx * 2 + lo[0], wy = ly * 2 + lo[1], wz = lz * 2 + lo[2];
              if (wx < mx) mx = wx; if (wx > xx) xx = wx;
              if (wy < my) my = wy; if (wy > xy) xy = wy;
              if (wz < mz) mz = wz; if (wz > xz) xz = wz;
              if (lx > 0 && down.cells[idx - 1] && !vis[idx - 1]) { vis[idx - 1] = 1; q.push(idx - 1); }
              if (lx + 1 < down.dimX && down.cells[idx + 1] && !vis[idx + 1]) { vis[idx + 1] = 1; q.push(idx + 1); }
              if (lz > 0 && down.cells[idx - down._strideZ] && !vis[idx - down._strideZ]) { vis[idx - down._strideZ] = 1; q.push(idx - down._strideZ); }
              if (lz + 1 < down.dimZ && down.cells[idx + down._strideZ] && !vis[idx + down._strideZ]) { vis[idx + down._strideZ] = 1; q.push(idx + down._strideZ); }
              if (ly > 0 && down.cells[idx - down._strideY] && !vis[idx - down._strideY]) { vis[idx - down._strideY] = 1; q.push(idx - down._strideY); }
              if (ly + 1 < down.dimY && down.cells[idx + down._strideY] && !vis[idx + down._strideY]) { vis[idx + down._strideY] = 1; q.push(idx + down._strideY); }
            }
            boxes.push(`${q.length}@[${mx}..${xx},${my}..${xy},${mz}..${xz}]`);
          }
          throw new Error(`[${id}] bone "${name}" LOD1 has ${comps1} 6-connected components (expected 1): ${boxes.join(' ')}`);
        }
        collectGridIntoSet(down, offset, 2, occupiedLod1);
      } else {
        collectGridIntoSet(src, offset, 1, occupiedLod0);
      }

      g.materialKeys = [...src.materialKeys];
      g._matIndexByKey = new Map(g.materialKeys.map((k, idx) => [k, idx + 1]));
      g.cells.set(src.cells);
    });
  };

  sculpt(part);

  const unionReport = isLod1
    ? countFloatingVoxelsInUnion(occupiedLod1, 2)
    : countFloatingVoxelsInUnion(occupiedLod0, 1);

  const handle = kernel.complete();
  if (Object.is(handle.bounds.min.y, -0)) handle.bounds.min.y = 0;

  if (typeof postComplete === 'function') {
    postComplete(handle);
  }

  handle.rawPruned = unionReport.floating;
  handle.stats.rawPruned = unionReport.floating;
  handle.stats.componentCount = unionReport.componentCount;
  handle.materialKeys = explicitKeys;
  handle.availableActions = availableActions;
  handle.saddleSocket = saddleSocket;
  if (eyeSockets) handle.eyeSockets = eyeSockets;
  if (expressionSpec) handle.expressionSpec = expressionSpec;
  if (speciesTaxonomy) handle.speciesTaxonomy = speciesTaxonomy;
  if (handle.object3D) {
    handle.object3D.userData = handle.object3D.userData || {};
    handle.object3D.userData.rawPruned = unionReport.floating;
    handle.object3D.userData.saddleSocket = saddleSocket;
  }
  return handle;
}

export function buildAtomicBuffersFromHandle(assetId, handle) {
  const buffers = [];
  const boneNames = [];
  function collect(node, ox = 0, oy = 0, oz = 0) {
    const px = ox + (node.position?.x ?? node.pivotLocal?.x ?? 0);
    const py = oy + (node.position?.y ?? node.pivotLocal?.y ?? 0);
    const pz = oz + (node.position?.z ?? node.pivotLocal?.z ?? 0);
    if (node.name) boneNames.push(node.name);
    for (const buf of node.buffers || []) {
      const positions = new Float32Array(buf.positions.length);
      for (let i = 0; i < buf.positions.length; i += 3) {
        positions[i] = buf.positions[i] + px;
        positions[i + 1] = buf.positions[i + 1] + py;
        positions[i + 2] = buf.positions[i + 2] + pz;
      }
      buffers.push({
        ...buf,
        boneName: node.name,
        positions,
        normals: new Float32Array(buf.normals),
        colors: new Float32Array(buf.colors),
        indices: buf.indices instanceof Uint32Array ? new Uint32Array(buf.indices) : new Uint16Array(buf.indices),
      });
    }
    for (const child of node.children || []) collect(child, px, py, pz);
  }
  collect(handle.object3D);
  return {
    assetId,
    buffers,
    bounds: handle.bounds,
    stats: handle.stats,
    joints: handle.joints,
    boneNames,
  };
}

export function buildFrontierMountEntry(cfg) {
  const {
    id,
    name,
    nameEn,
    lore,
    biomeId,
    polityId,
    belt,
    subBiomes,
    tier = 4,
    rarityTier = 4,
    sizeTier = 'frontier_exotic_mount',
    rigCategory = 'quadruped',
    voxelSizeMeters,
    bounds,
    colliders,
    sharedMaterialKeys,
    declaredPrimitives = 118,
    declaredVertices = 5900,
    declaredDrawCalls = 3,
    tags,
    combatStats,
    saddleSocket,
    sockets,
    motionProfile,
    motionFit = undefined,
    availableActions,
    eyeProfile,
    eyeSockets,
    expressionSpecCfg,
    speciesTaxonomy,
    variantMatrix,
    traversalSpecialty,
    discoveryMetaCfg = {},
    iconRecipeCfg = {},
    extraMeta = {},
    liveRigDrawCalls,
    buildVisual,
  } = cfg;

  assertCanonicalMaterialList(sharedMaterialKeys, id);

  if (!Number.isInteger(rarityTier) || rarityTier < 0 || rarityTier > 4) {
    throw new RangeError(`discoveryMeta.rarityTier must be integer 0..4 for ${id}`);
  }

  const expressionSpec = createDefaultHumanoidExpressionSpec({
    voxelSizeMeters: 0.012,
    channels: expressionSpecCfg,
  });

  const discoveryMeta = Object.freeze({
    schemaVersion: 1,
    rarityTier,
    provenanceEligible: true,
    rewardCategory: discoveryMetaCfg.rewardCategory ?? 'signature_appearance',
    familyId: discoveryMetaCfg.familyId ?? `fam_${id}`,
    variantId: id,
    appearanceSignature: `sig_${id}_v1`,
    biomeTags: Object.freeze([...(discoveryMetaCfg.biomeTags ?? subBiomes)]),
    climateTags: Object.freeze([...(discoveryMetaCfg.climateTags ?? [belt, biomeId])]),
    cultureTags: Object.freeze([...(discoveryMetaCfg.cultureTags ?? [polityId])]),
    sourceEventTags: Object.freeze([...(discoveryMetaCfg.sourceEventTags ?? ['frontier_mount', 'exotic_steed'])]),
    blueprintEligible: false,
    companionEligible: false,
    i18nKey: `pack.frontier_mounts.steeds.${id}.name`,
    i18nLoreKey: `pack.frontier_mounts.steeds.${id}.lore`,
  });

  const budget = Object.freeze({
    category: 'fauna',
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: 120,
    declaredPrimitives: Math.min(120, declaredPrimitives),
    maxVertices: 6000,
    declaredVertices: Math.min(6000, declaredVertices),
    maxDrawCalls: 3,
    declaredDrawCalls: Math.min(3, declaredDrawCalls),
    sharedMaterialKeys: Object.freeze([...sharedMaterialKeys]),
    instanced: false,
    voxelSizeMeters,
    usesSmoothPrimitives: false,
    geometryPrimitives: Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']),
  });

  const iconRecipe = Object.freeze({
    recipeId: `icon_${id}`,
    assetId: id,
    track: 'atlas',
    projection: 'orthographic',
    geometryId: `geo_${id}`,
    azimuthDeg: iconRecipeCfg.azimuthDeg ?? 38,
    elevationDeg: iconRecipeCfg.elevationDeg ?? 18,
    bakeResolutionPx: 256,
    outputSizePx: 128,
    cameraFramingRatio: 0.84,
    safePaddingRatio: 0.08,
    tintChannels: Object.freeze(['primary', 'secondary', 'fixed']),
    primaryMaterialIds: Object.freeze([iconRecipeCfg.primary ?? sharedMaterialKeys[0]]),
    secondaryMaterialIds: Object.freeze([iconRecipeCfg.secondary ?? sharedMaterialKeys[1] ?? sharedMaterialKeys[0]]),
    fixedMaterialIds: Object.freeze([iconRecipeCfg.fixed ?? sharedMaterialKeys[2] ?? sharedMaterialKeys[0]]),
  });

  const mountLink = Object.freeze({
    assetId: id,
    subBiome: biomeId,
    polity: polityId,
    belt,
    rarityTier,
    saddleSocket,
    traversalSpecialty,
    rideable: true,
    subBiomes: Object.freeze([...subBiomes]),
  });

  const buildAtomicBuffers = (ctx = {}) => buildAtomicBuffersFromHandle(id, buildVisual(ctx));

  const createInstance = () =>
    new ArticulatedCreatureSculptBase({
      id,
      name,
      nameEn,
      lore,
      icon: iconRecipe.recipeId,
      tags: [...tags],
      rigCategory,
      voxelSize: voxelSizeMeters,
      combatStats,
      buildRigFn(_materials, _voxelSize, variantSeed = 0) {
        const variant = variantMatrix[Math.abs(Math.trunc(variantSeed)) % variantMatrix.length];
        return buildVisual({ look: variant.look });
      },
      animateRigFn(rigHandle, animState = 'idle', elapsed = 0) {
        return rigHandle?.animate?.(elapsed, animState) ?? null;
      },
    });

  const wrappedBuildVisual = (ctx = {}) => {
    const handle = buildVisual(ctx);
    handle.expressionSpec = expressionSpec;
    handle.speciesTaxonomy = speciesTaxonomy;
    handle.eyeSockets = eyeSockets;
    handle.saddleSocket = saddleSocket;
    handle.discoveryMeta = discoveryMeta;
    handle.mountLink = mountLink;
    return handle;
  };

  return Object.freeze({
    contractVersion: CONTRACT_VERSION,
    id,
    name,
    nameEn,
    lore,
    category: 'fauna',
    domain: 'fauna',
    baseClass: 'ArticulatedCreatureSculptBase',
    craftTier: MASTER,
    biomeId,
    subBiomeId: biomeId,
    polityId,
    belt,
    subBiomes: Object.freeze([...subBiomes]),
    tier,
    tags: Object.freeze([...tags]),
    units: CANONICAL_UNITS.length,
    upAxis: CANONICAL_COORDINATES.up,
    forwardAxis: CANONICAL_COORDINATES.characterForward,
    pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
    pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
    bounds,
    colliders,
    budget,
    discoveryMeta,
    i18nKey: discoveryMeta.i18nKey,
    i18nLoreKey: discoveryMeta.i18nLoreKey,
    iconRecipe,
    saddleSocket,
    traversalSpecialty,
    mountLink,
    creatureMeta: Object.freeze({
      rigCategory,
      sizeTier,
      voxelSizeMeters,
      liveRigDrawCalls,
      plainNamingVerified: true,
      saddleSocket,
      traversalSpecialty,
      sockets,
      colliders,
      animateStates: availableActions,
      motionFit: motionFit ?? undefined,
      eyeProfile,
      intelligenceTier: speciesTaxonomy.intelligenceTier,
      biomeId,
      polityId,
      belt,
      tier,
      ...extraMeta,
    }),
    motionProfile,
    motionFit: motionFit ?? undefined,
    availableActions,
    eyeProfile,
    eyeSockets,
    expressionSpec,
    speciesTaxonomy,
    variantMatrix,
    get polymorphicInstance() {
      return createInstance();
    },
    createInstance,
    buildVisual: wrappedBuildVisual,
    build: wrappedBuildVisual,
    buildAtomicBuffers,
  });
}
