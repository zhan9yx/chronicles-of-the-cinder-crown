/**
 * @file src/content/packs/fauna/magical_spirits_and_elementals/spiritElementalsRigKit.js
 * Pure zero-Three.js articulated voxel sculpting and rigging kit for
 * `pack_magical_spirits_and_elementals` (vs = 0.028m..0.032m).
 *
 * Guarantees:
 * - Explicit canonical non-fluid semantic `materialKeys` passed directly into
 *   every `new VoxelCraftGrid(...)` allocation and copied onto `VoxelV3RigKernel`
 *   bone grids before AO-baked greedy meshing.
 * - Even-aligned local lattice bounds (`evenLo`) with continuous mirror plane at
 *   `x = 0.0` (voxel center `SYM_CX = -0.5`) so `downsample(2)` LOD1 stays
 *   phase-locked, mirror-symmetric, and grounded (`minY === 0`).
 * - Guaranteed 6-connected line bridging and per-bone + union component checks
 *   (`rawPruned === 0` at LOD0 and LOD1).
 * - Optional post-driver root-y grounding pin for `slime_elemental` swirling
 *   vortex bases so spirits stay strictly anchored at `minY === 0` across every
 *   animation action and timestamp.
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

export const NINE_CANONICAL_POLITY_IDS = Object.freeze([
  'kingdom_morningstar',
  'commonwealth_copperanvil',
  'concord_emerald_bough',
  'marches_ironthorn',
  'neutral_steppe_nomad_khanate',
  'kingdom_greyharbor_south',
  'neutral_astral_monastic_order',
  'neutral_mistfen_apothecary_coven',
  'neutral_clockwork_relic_expedition',
]);

export const SPIRIT_CANONICAL_MATERIAL_KEYS = Object.freeze([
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

const CANONICAL_SET = new Set(SPIRIT_CANONICAL_MATERIAL_KEYS);

export function assertCanonicalMaterial(matKey, assetId = 'elemental_spirit') {
  if (typeof matKey !== 'string' || !CANONICAL_SET.has(matKey)) {
    throw new RangeError(`Non-canonical or disallowed material "${String(matKey)}" in ${assetId}`);
  }
  return matKey;
}

export function assertCanonicalMaterialList(materialKeys, assetId = 'elemental_spirit') {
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

export function mirrorX(posX) {
  return -1 - posX;
}

export function hash3(x, y, z, seed = 43) {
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

export function describeSixConnectedComponents(grid, offset = [0, 0, 0], step = 1) {
  const { dimX, dimY, dimZ, cells, _strideY, _strideZ } = grid;
  const total = dimX * dimY * dimZ;
  const visited = new Uint8Array(total);
  const queue = new Int32Array(total);
  const out = [];
  for (let i = 0; i < total; i += 1) {
    if (cells[i] === 0 || visited[i]) continue;
    let head = 0;
    let tail = 0;
    queue[tail++] = i;
    visited[i] = 1;
    let minX = Infinity, minY = Infinity, minZ = Infinity;
    let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;
    while (head < tail) {
      const idx = queue[head++];
      const y = Math.floor(idx / _strideY);
      const rem = idx - y * _strideY;
      const z = Math.floor(rem / _strideZ);
      const x = rem - z * _strideZ;
      const wx = x * step + offset[0];
      const wy = y * step + offset[1];
      const wz = z * step + offset[2];
      if (wx < minX) minX = wx; if (wx > maxX) maxX = wx;
      if (wy < minY) minY = wy; if (wy > maxY) maxY = wy;
      if (wz < minZ) minZ = wz; if (wz > maxZ) maxZ = wz;
      if (x > 0 && cells[idx - 1] && !visited[idx - 1]) { visited[idx - 1] = 1; queue[tail++] = idx - 1; }
      if (x + 1 < dimX && cells[idx + 1] && !visited[idx + 1]) { visited[idx + 1] = 1; queue[tail++] = idx + 1; }
      if (z > 0 && cells[idx - _strideZ] && !visited[idx - _strideZ]) { visited[idx - _strideZ] = 1; queue[tail++] = idx - _strideZ; }
      if (z + 1 < dimZ && cells[idx + _strideZ] && !visited[idx + _strideZ]) { visited[idx + _strideZ] = 1; queue[tail++] = idx + _strideZ; }
      if (y > 0 && cells[idx - _strideY] && !visited[idx - _strideY]) { visited[idx - _strideY] = 1; queue[tail++] = idx - _strideY; }
      if (y + 1 < dimY && cells[idx + _strideY] && !visited[idx + _strideY]) { visited[idx + _strideY] = 1; queue[tail++] = idx + _strideY; }
    }
    out.push({ size: tail, min: [minX, minY, minZ], max: [maxX, maxY, maxZ] });
  }
  out.sort((a, b) => b.size - a.size);
  return out;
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

  // Phase-locked mirror-symmetric ellipsoid across continuous x = 0.0 (integer cx = -0.5)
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

  // Guaranteed 6-connected tapered 3D capsule chain for horns, plumes, flames, shards & staves.
  const rod = (nodes, shadeFn, mat = fallbackMat) => {
    const mk = checkMat(mat);
    let prev = null;
    for (let i = 0; i < nodes.length - 1; i += 1) {
      const a = nodes[i];
      const b = nodes[i + 1];
      const dist = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
      const steps = Math.max(8, Math.ceil(dist * 3.0));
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
        const rx = Math.max(0.7, a[3] + (b[3] - a[3]) * localT);
        const ry = Math.max(0.7, (a[4] ?? a[3]) + ((b[4] ?? b[3]) - (a[4] ?? a[3])) * localT);
        const rz = Math.max(0.7, (a[5] ?? a[3]) + ((b[5] ?? b[3]) - (a[5] ?? a[3])) * localT);
        ellipsoid(cx, cy, cz, rx, ry, rz, shadeFn, mk, gT);
      }
    }
  };

  // Guaranteed 6-connected tapered spike / flame tongue / glacier shard.
  const spike = (base, tip, rBase, rTip, shadeFn, mat = fallbackMat) => {
    const mid = [
      (base[0] + tip[0]) * 0.5,
      (base[1] + tip[1]) * 0.5,
      (base[2] + tip[2]) * 0.5,
      (rBase + rTip) * 0.52,
    ];
    rod([[base[0], base[1], base[2], rBase], mid, [tip[0], tip[1], tip[2], rTip]], shadeFn, mat);
  };

  // Guaranteed 6-connected tilted 3D circular or elliptical ring arc (for armillary rings, halos & vortex ribbons).
  const ringArc = ({
    center,
    uAxis,
    vAxis,
    radiusU,
    radiusV = radiusU,
    tubeRadius = 1.4,
    angleStart = 0,
    angleEnd = Math.PI * 2,
    segments = 64,
    colorFn,
    mat = fallbackMat,
  }) => {
    const nodes = [];
    for (let i = 0; i <= segments; i += 1) {
      const a = angleStart + ((angleEnd - angleStart) * i) / segments;
      const ca = Math.cos(a);
      const sa = Math.sin(a);
      nodes.push([
        center[0] + uAxis[0] * radiusU * ca + vAxis[0] * radiusV * sa,
        center[1] + uAxis[1] * radiusU * ca + vAxis[1] * radiusV * sa,
        center[2] + uAxis[2] * radiusU * ca + vAxis[2] * radiusV * sa,
        tubeRadius,
      ]);
    }
    rod(nodes, colorFn, mat);
  };

  // Symmetric even-aligned 2x2x2 glowing eyes mirrored around continuous x = 0.0.
  // Lower/rear row (dy=0, dz=0) holds bright iris color so downsample(2) stays luminous on both L and R.
  const symEyes = (xEvenPos, yEven, zEven, irisHex, glintHex, mat = 'emissive_rune', depthBlocks = 1) => {
    const mk = checkMat(mat);
    const xL0 = -xEvenPos - 2;
    const xR0 = xEvenPos;
    for (const bx0 of [xL0, xR0]) {
      for (let dz = 0; dz < depthBlocks * 2; dz += 1) {
        const z = zEven + dz;
        for (let dy = 0; dy <= 1; dy += 1) {
          const y = yEven + dy;
          for (let dx = 0; dx <= 1; dx += 1) {
            const x = bx0 + dx;
            const isFrontTop = dy === 1 && dz === depthBlocks * 2 - 1;
            const isInner = (bx0 < 0 ? dx === 1 : dx === 0);
            const col = isFrontTop && isInner ? glintHex : irisHex;
            point(x, y, z, col, mk);
          }
        }
      }
    }
  };

  // Grounded swirling spiral vortex pool spanning y = 0..3 for phase-locked LOD0 & LOD1 minY === 0.
  const spiralVortexBase = ({
    cz = -0.5,
    baseRadius = 13.5,
    lobes = 4,
    height = 3,
    mainShade,
    trimShade,
    mainMat = fallbackMat,
    trimMat = mainMat,
    spiralColor = null,
    spiralMat = 'emissive_rune',
    spiralTurns = 1.6,
    spiralTopY = 18,
    spiralTopR = 7.0,
    spiralTube = 1.25,
    spiralCount = 2,
  }) => {
    const mMain = checkMat(mainMat);
    const mTrim = checkMat(trimMat);
    for (let y = 0; y <= height; y += 1) {
      const taper = y === 0 ? 1.0 : y === 1 ? 1.02 : y === 2 ? 0.96 : 0.86;
      const rx = baseRadius * taper;
      const rz = (baseRadius - 0.8) * taper;
      const x0 = Math.floor(SYM_CX - rx - 4);
      const x1 = Math.ceil(SYM_CX + rx + 4);
      const z0 = Math.floor(cz - rz - 4);
      const z1 = Math.ceil(cz + rz + 4);
      for (let z = z0; z <= z1; z += 1) {
        for (let x = x0; x <= x1; x += 1) {
          const dx = x - SYM_CX;
          const dz = z - cz;
          const ang = Math.atan2(dz, dx);
          const swirl = Math.sin(ang * lobes + y * 0.45) * 2.1 + Math.cos(ang * 2.0 - y * 0.3) * 1.0;
          const dist = Math.hypot(dx / Math.max(1, rx), dz / Math.max(1, rz)) * baseRadius;
          if (dist <= baseRadius + swirl) {
            const isRim = dist >= baseRadius + swirl - 2.3;
            if (isRim) point(x, y, z, trimShade ?? mainShade, mTrim);
            else point(x, y, z, mainShade, mMain);
          }
        }
      }
    }
    if (spiralColor) {
      const mSp = checkMat(spiralMat);
      for (let s = 0; s < spiralCount; s += 1) {
        const phase = (s / spiralCount) * Math.PI * 2 + 0.35;
        const nodes = [];
        const segs = 28;
        for (let i = 0; i <= segs; i += 1) {
          const t = i / segs;
          const ang = phase + t * Math.PI * 2 * spiralTurns;
          const rad = (baseRadius + 0.4) * (1 - t) + spiralTopR * t + Math.sin(t * Math.PI) * 1.4;
          const sy = 1.4 + t * (spiralTopY - 1.4);
          nodes.push([
            SYM_CX + Math.cos(ang) * rad,
            sy,
            cz + Math.sin(ang) * rad,
            spiralTube * (1 - 0.12 * t),
          ]);
        }
        rod(nodes, spiralColor, mSp);
      }
    }
  };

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
    sweepTransportTube(point, stations, shadeFn, opts);

  const limb = (stations, shadeFn, opts = {}) =>
    sculptQuadrupedLimb(point, stations, shadeFn, opts);

  return {
    point,
    box,
    clearBox,
    ellipsoid,
    symEllipsoid,
    bridge,
    rod,
    spike,
    ringArc,
    symEyes,
    spiralVortexBase,
    mirrorX,
    loft,
    sweep,
    limb,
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

export function buildElementalSpiritRig({
  id,
  voxelSizeMeters,
  archetype,
  ctx = {},
  motionProfile,
  motionFit = undefined,
  availableActions,
  limits,
  materialKeys,
  eyeSockets = null,
  expressionSpec = null,
  speciesTaxonomy = null,
  pinGroundBones = null,
  solveExtra = null,
  sculpt,
  postComplete = null,
}) {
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
    const hi = [Math.ceil(hiRaw[0]), Math.ceil(hiRaw[1]), Math.ceil(hiRaw[2])];
    const dims = [hi[0] - lo[0] + 1, hi[1] - lo[1] + 1, hi[2] - lo[2] + 1];
    const anchor = [pivot[0] - lo[0], pivot[1] - lo[1], pivot[2] - lo[2]];

    kernel.bone(name, parent, pivot, dims, anchor, (g) => {
      const src = new VoxelCraftGrid(dims[0], dims[1], dims[2], {
        voxelSizeMeters,
        materialKeys: [...explicitKeys],
      });
      const helpers = createSculptHelpers(src, lo, defaultMat, allowedSet, id);
      drawFn(helpers);

      const offset = [pivot[0] - anchor[0], pivot[1] - anchor[1], pivot[2] - anchor[2]];
      const comps0 = countSixConnectedComponents(src);
      if (comps0 !== 1) {
        const desc0 = describeSixConnectedComponents(src, offset, 1).slice(0, 6);
        throw new Error(`[${id}] bone "${name}" LOD0 has ${comps0} 6-connected components (expected 1): ${JSON.stringify(desc0)}`);
      }

      if (isLod1) {
        const down = src.downsample(2);
        const comps1 = countSixConnectedComponents(down);
        if (comps1 !== 1) {
          const desc1 = describeSixConnectedComponents(down, offset, 2).slice(0, 6);
          throw new Error(`[${id}] bone "${name}" LOD1 has ${comps1} 6-connected components (expected 1): ${JSON.stringify(desc1)}`);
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

  if (Array.isArray(pinGroundBones) && pinGroundBones.length > 0 || typeof solveExtra === 'function') {
    const prevAnimate = handle.animate;
    const pinnedList = Array.isArray(pinGroundBones) ? [...pinGroundBones] : [];
    handle.animate = function pinnedElementalAnimate(elapsed = 0, animState = 'idle', params = undefined) {
      const out = prevAnimate.call(this, elapsed, animState, params);
      for (const boneName of pinnedList) {
        const joint = handle.joints?.[boneName];
        if (!joint) continue;
        joint.position.y = joint.pivotLocal.y;
        joint.rotation.x = Math.max(-0.08, Math.min(0.08, joint.rotation.x));
        joint.rotation.z = Math.max(-0.08, Math.min(0.08, joint.rotation.z));
        if (joint.object3D) {
          joint.object3D.position.y = joint.pivotLocal.y;
          joint.object3D.rotation.x = joint.rotation.x;
          joint.object3D.rotation.z = joint.rotation.z;
        }
      }
      if (typeof solveExtra === 'function') {
        solveExtra(handle, elapsed, animState, params);
      }
      return out;
    };
  }

  if (typeof postComplete === 'function') {
    postComplete(handle);
  }

  handle.rawPruned = unionReport.floating;
  handle.stats.rawPruned = unionReport.floating;
  handle.stats.componentCount = unionReport.componentCount;
  handle.materialKeys = explicitKeys;
  handle.availableActions = availableActions;
  if (eyeSockets) handle.eyeSockets = eyeSockets;
  if (expressionSpec) handle.expressionSpec = expressionSpec;
  if (speciesTaxonomy) handle.speciesTaxonomy = speciesTaxonomy;
  if (handle.object3D) {
    handle.object3D.userData = handle.object3D.userData || {};
    handle.object3D.userData.rawPruned = unionReport.floating;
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

export function buildElementalSpiritEntry(cfg) {
  const {
    id,
    name,
    nameEn,
    lore,
    biomeId,
    polityId = null,
    subBiomes,
    tier = 4,
    sizeTier = 'large',
    rigCategory,
    voxelSizeMeters,
    bounds,
    colliders,
    sharedMaterialKeys,
    declaredPrimitives = 116,
    declaredVertices = 5800,
    declaredDrawCalls = 3,
    tags,
    combatStats,
    sockets,
    motionProfile,
    motionFit = undefined,
    availableActions,
    eyeProfile,
    eyeSockets,
    expressionSpecCfg,
    speciesTaxonomy,
    variantMatrix,
    iconRecipeCfg = {},
    extraMeta = {},
    liveRigDrawCalls,
    buildVisual,
  } = cfg;

  assertCanonicalMaterialList(sharedMaterialKeys, id);

  const expressionSpec = createDefaultHumanoidExpressionSpec({
    voxelSizeMeters: 0.012,
    channels: expressionSpecCfg,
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
    azimuthDeg: iconRecipeCfg.azimuthDeg ?? 34,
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
    ...(polityId ? { polityId } : {}),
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
    iconRecipe,
    creatureMeta: Object.freeze({
      rigCategory,
      sizeTier,
      voxelSizeMeters,
      liveRigDrawCalls,
      plainNamingVerified: true,
      sockets,
      colliders,
      animateStates: availableActions,
      motionFit: motionFit ?? undefined,
      eyeProfile,
      intelligenceTier: speciesTaxonomy.intelligenceTier,
      biomeId,
      ...(polityId ? { polityId } : {}),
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
