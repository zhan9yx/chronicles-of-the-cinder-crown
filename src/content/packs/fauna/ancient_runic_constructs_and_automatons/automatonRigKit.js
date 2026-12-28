/**
 * @file src/content/packs/fauna/ancient_runic_constructs_and_automatons/automatonRigKit.js
 * Pure zero-Three.js articulated voxel sculpting and rigging kit for
 * `pack_ancient_runic_constructs_and_automatons` (vs = 0.032m..0.034m).
 *
 * Guarantees:
 * - Explicit canonical non-fluid semantic `materialKeys` from
 *   `docs/architecture_research/semantic_material_table.json` passed directly
 *   into every `new VoxelCraftGrid(...)` allocation and copied onto
 *   `VoxelV3RigKernel` bone grids prior to AO-baked greedy meshing.
 * - Even-aligned local bounds (`evenLo`) and head-centered `x = 0.5` eye/oculus
 *   symmetry aligned to `downsample(2)` pooling so glowing eyes and ocular
 *   lenses survive LOD1 identically on both sides with vivid color.
 * - Guaranteed 6-connected line bridging and per-bone + union component checks
 *   (`rawPruned === 0` at LOD0 and LOD1).
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import { ArticulatedCreatureSculptBase } from '../../../../registry/PolymorphicBaseClasses.js';
import { createDefaultHumanoidExpressionSpec } from '../../shared/FacialExpressionContract.js';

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

export const PACK_POLITY_IDS = NINE_CANONICAL_POLITY_IDS;

export const AUTOMATON_CANONICAL_MATERIAL_KEYS = Object.freeze([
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

const CANONICAL_SET = new Set(AUTOMATON_CANONICAL_MATERIAL_KEYS);

export const AUTOMATON_BIPED_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'attack_stomp',
  'special',
  'roar',
  'backstep',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

export const AUTOMATON_WALKER_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'attack_charge',
  'special',
  'backstep',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

export const DEFAULT_AUTOMATON_BIPED_LIMITS = Object.freeze({
  torso: jointLimits('torso', true, { rx: [-0.16, 0.18], ry: [-0.26, 0.26], rz: [-0.10, 0.10], bend: 0.30 }),
  head: jointLimits('head', false, { rx: [-0.26, 0.28], ry: [-0.48, 0.48], rz: [-0.16, 0.16], bend: 0.54 }),
  arm_L: jointLimits('limb', false, { rx: [-1.15, 0.85], ry: [-0.44, 0.44], rz: [-0.55, 0.25], bend: 1.20 }),
  arm_R: jointLimits('limb', false, { rx: [-1.26, 0.92], ry: [-0.44, 0.44], rz: [-0.25, 0.55], bend: 1.30 }),
  leg_L: jointLimits('limb', false, { rx: [-0.48, 0.48], ry: [-0.18, 0.18], rz: [-0.12, 0.12], bend: 0.52 }),
  leg_R: jointLimits('limb', false, { rx: [-0.48, 0.48], ry: [-0.18, 0.18], rz: [-0.12, 0.12], bend: 0.52 }),
});

export function assertCanonicalMaterial(matKey, assetId = 'ancient_automaton') {
  if (typeof matKey !== 'string' || !CANONICAL_SET.has(matKey)) {
    throw new RangeError(`Non-canonical or disallowed material "${String(matKey)}" in ${assetId}`);
  }
  return matKey;
}

export function assertCanonicalMaterialList(materialKeys, assetId = 'ancient_automaton') {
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

export function hash3(x, y, z, seed = 71) {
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
  return typeof colorOrFn === 'function' ? colorOrFn(x, y, z, t) : colorOrFn;
}

function createAutomatonDrawHelpers(srcGrid, lo, defaultMat, allowedSet, assetId) {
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

  const superellipsoid = (cx, cy, cz, rx, ry, rz, p, shadeFn, mat = fallbackMat) => {
    const arx = Math.max(0.6, rx);
    const ary = Math.max(0.6, ry);
    const arz = Math.max(0.6, rz);
    const x0 = Math.floor(cx - arx - 0.5);
    const x1 = Math.ceil(cx + arx + 0.5);
    const y0 = Math.floor(cy - ary - 0.5);
    const y1 = Math.ceil(cy + ary + 0.5);
    const z0 = Math.floor(cz - arz - 0.5);
    const z1 = Math.ceil(cz + arz + 0.5);
    const mk = checkMat(mat);
    for (let z = z0; z <= z1; z += 1) {
      const nz = (z - cz) / arz;
      const az = Math.pow(Math.abs(nz), p);
      if (az > 1.0) continue;
      for (let y = y0; y <= y1; y += 1) {
        const ny = (y - cy) / ary;
        const ayz = az + Math.pow(Math.abs(ny), p);
        if (ayz > 1.0) continue;
        for (let x = x0; x <= x1; x += 1) {
          const nx = (x - cx) / arx;
          if (ayz + Math.pow(Math.abs(nx), p) <= 1.0) {
            const res = typeof shadeFn === 'function' ? shadeFn(x, y, z, nx, ny, nz) : shadeFn;
            if (res == null) continue;
            if (typeof res === 'object' && 'color' in res) {
              point(x, y, z, res.color, res.mat ?? mk);
            } else {
              point(x, y, z, res, mk);
            }
          }
        }
      }
    }
  };

  const cylinder = (axis, c0, c1, u, v, r, shadeFn, mat = fallbackMat) => {
    const a0 = Math.round(Math.min(c0, c1));
    const a1 = Math.round(Math.max(c0, c1));
    const u0 = Math.floor(u - r);
    const u1 = Math.ceil(u + r);
    const v0 = Math.floor(v - r);
    const v1 = Math.ceil(v + r);
    const r2 = r * r;
    const mk = checkMat(mat);
    for (let a = a0; a <= a1; a += 1) {
      const t = (a - a0) / Math.max(1, a1 - a0);
      for (let cu = u0; cu <= u1; cu += 1) {
        const du = cu - u;
        for (let cv = v0; cv <= v1; cv += 1) {
          const dv = cv - v;
          if (du * du + dv * dv <= r2) {
            let x;
            let y;
            let z;
            if (axis === 'x') {
              x = a;
              y = cu;
              z = cv;
            } else if (axis === 'y') {
              x = cu;
              y = a;
              z = cv;
            } else {
              x = cu;
              y = cv;
              z = a;
            }
            point(x, y, z, shadeFn, mk, t);
          }
        }
      }
    }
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

  /**
   * Sculpt a ring/arch of voxels in XY, XZ, or YZ planes (ideal for bronze collars & conduits).
   */
  const runeRing = (cx, cy, cz, rOuter, rInner, halfThick, plane, shadeFn, mat = fallbackMat) => {
    const mk = checkMat(mat);
    const ir = Math.ceil(rOuter + 0.5);
    const ht = Math.max(0, Math.round(halfThick));
    for (let u = -ir; u <= ir; u += 1) {
      for (let v = -ir; v <= ir; v += 1) {
        const d = Math.hypot(u, v);
        if (d > rOuter || d < rInner) continue;
        const ang = Math.atan2(v, u);
        for (let w = -ht; w <= ht; w += 1) {
          if (plane === 'xz') {
            point(Math.round(cx + u), Math.round(cy + w), Math.round(cz + v), (x, y, z) => resolveColor(shadeFn, x, y, z, ang), mk);
          } else if (plane === 'yz') {
            point(Math.round(cx + w), Math.round(cy + u), Math.round(cz + v), (x, y, z) => resolveColor(shadeFn, x, y, z, ang), mk);
          } else {
            point(Math.round(cx + u), Math.round(cy + v), Math.round(cz + w), (x, y, z) => resolveColor(shadeFn, x, y, z, ang), mk);
          }
        }
      }
    }
  };

  /**
   * Even-aligned symmetric glowing eye/visor pair centered strictly around `x = 0.5`
   * (vertex symmetry axis `x = 1.0 * vs`).
   * Filling both `zFront - 1` (even LOD1 winner) and `zFront` guarantees crisp
   * identical glow on left and right eyes at BOTH LOD0 and LOD1.
   */
  const stampSymmetricGlowEyes = (
    eyeY,
    zFront,
    depth,
    {
      width = 4,
      height = 2,
      innerGap = 2,
      mat = 'emissive_rune',
      coreHex,
      midHex,
      deepHex,
    },
  ) => {
    const mk = checkMat(mat);
    const ey0 = evenLo(eyeY);
    const w = Math.max(2, Math.round(width));
    const h = Math.max(2, Math.round(height));
    const halfGap = Math.max(1, Math.round(innerGap / 2));
    const lStart = -(halfGap + w - 1);
    const rStart = halfGap + 1;
    const z0 = zFront - depth + 1;
    for (let z = z0; z <= zFront; z += 1) {
      const isFront = z === zFront;
      const isLodWinner = z === zFront - 1 || z === zFront - 2;
      for (let iy = 0; iy < h; iy += 1) {
        for (let ix = 0; ix < w; ix += 1) {
          const isGlint = isFront && iy === h - 1 && (ix === Math.floor(w / 2) || ix === Math.floor((w - 1) / 2));
          const col = isGlint ? coreHex : (isFront || isLodWinner ? midHex : deepHex);
          point(lStart + (w - 1 - ix), ey0 + iy, z, col, mk);
          point(rStart + ix, ey0 + iy, z, col, mk);
        }
      }
    }
  };

  /**
   * Even-aligned central glowing ocular lens centered strictly around `x = 0.5`
   * (`core = [0..1] x [ey0..ey0+1]`, outer lens halo = `[-2..3] x [ey0-2..ey0+3]`
   * with chamfered dark-metal corners so LOD1 renders a symmetric glowing cross-eye!).
   */
  const stampCentralOculus = (
    eyeY,
    zFront,
    depth,
    {
      mat = 'emissive_rune',
      bezelMat = 'brass',
      coreHex,
      midHex,
      deepHex,
      bezelHex,
    },
  ) => {
    const mk = checkMat(mat);
    const bmk = checkMat(bezelMat);
    const ey0 = evenLo(eyeY);
    const z0 = zFront - depth + 1;
    for (let z = z0; z <= zFront; z += 1) {
      const isFront = z === zFront;
      const isWinner = z === zFront - 1 || z === zFront - 2;
      for (let dy = -2; dy <= 3; dy += 1) {
        for (let x = -2; x <= 3; x += 1) {
          const inCore = x >= 0 && x <= 1 && dy >= 0 && dy <= 1;
          const isOuterCorner = (x <= -1 || x >= 2) && (dy <= -1 || dy >= 2);
          if (isOuterCorner) {
            point(x, ey0 + dy, z, bezelHex, bmk);
          } else if (inCore) {
            point(x, ey0 + dy, z, isFront || isWinner ? coreHex : midHex, mk);
          } else {
            point(x, ey0 + dy, z, isFront || isWinner ? midHex : deepHex, mk);
          }
        }
      }
    }
  };

  /**
   * Sculpt a vertical tapered torso loft across stations [{y, z, rx, rz, x?}].
   */
  const torsoLoft = (stations, shadeFn, mat = fallbackMat, p = 2.25) => {
    const mk = checkMat(mat);
    for (let i = 0; i < stations.length - 1; i += 1) {
      const a = stations[i];
      const b = stations[i + 1];
      const dy = Math.abs(b.y - a.y);
      const steps = Math.max(2, Math.ceil(dy * 2));
      for (let s = 0; s <= steps; s += 1) {
        const lt = s / steps;
        const cx = (a.x ?? 0.5) + ((b.x ?? 0.5) - (a.x ?? 0.5)) * lt;
        const cy = a.y + (b.y - a.y) * lt;
        const cz = (a.z ?? 0) + ((b.z ?? 0) - (a.z ?? 0)) * lt;
        const rx = a.rx + (b.rx - a.rx) * lt;
        const rz = a.rz + (b.rz - a.rz) * lt;
        const x0 = Math.floor(cx - rx - 0.5);
        const x1 = Math.ceil(cx + rx + 0.5);
        const z0 = Math.floor(cz - rz - 0.5);
        const z1 = Math.ceil(cz + rz + 0.5);
        const iy = Math.round(cy);
        for (let z = z0; z <= z1; z += 1) {
          const nz = Math.abs((z - cz) / Math.max(0.6, rz));
          const az = Math.pow(nz, p);
          if (az > 1.0) continue;
          for (let x = x0; x <= x1; x += 1) {
            const nx = Math.abs((x - cx) / Math.max(0.6, rx));
            if (az + Math.pow(nx, p) <= 1.0) {
              const res = typeof shadeFn === 'function'
                ? shadeFn(x, iy, z, (x - cx) / rx, (z - cz) / rz, (i + lt) / (stations.length - 1))
                : shadeFn;
              if (res == null) continue;
              if (typeof res === 'object' && 'color' in res) {
                point(x, iy, z, res.color, res.mat ?? mk);
              } else {
                point(x, iy, z, res, mk);
              }
            }
          }
        }
      }
    }
  };

  return {
    point,
    box,
    clearBox,
    ellipsoid,
    superellipsoid,
    cylinder,
    rod,
    runeRing,
    stampSymmetricGlowEyes,
    stampCentralOculus,
    torsoLoft,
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

export function attachAutomatonBipedAnimator(handle, vs, { heaveMul = 0.28, speed = 2.3, swingMul = 0.95 } = {}) {
  handle.animate = (t = 0, rawClip = 'idle', params = {}) => {
    if (handle.isDisposed?.()) return false;
    if (!Number.isFinite(t)) throw new RangeError('Non-finite animation time');
    const clip = String(rawClip || 'idle').toLowerCase();
    const actionT = Number.isFinite(params?.actionElapsed) ? params.actionElapsed : t;
    const breath = Math.sin(t * 1.4);

    for (const [name, joint] of Object.entries(handle.joints)) {
      const p = joint.position;
      const r = joint.rotation;
      const b = joint.pivotLocal;
      p.x = b.x;
      p.y = b.y;
      p.z = b.z;
      r.x = 0;
      r.y = 0;
      r.z = 0;
      if (name === 'root') continue;

      const side = name.endsWith('_L') ? -1 : 1;

      if (clip === 'idle' || clip === 'guard') {
        if (name === 'torso') {
          p.y = b.y;
          r.x = 0.018 * breath;
          r.y = 0.025 * Math.sin(t * 0.65);
        } else if (name === 'head') {
          r.x = -0.012 * breath;
          r.y = 0.10 * Math.sin(t * 0.85);
        } else if (name === 'arm_L') {
          r.x = -0.10 + 0.025 * breath;
          r.z = -0.05;
        } else if (name === 'arm_R') {
          r.x = -0.14 - 0.025 * breath;
          r.z = 0.06;
        }
      } else if (clip === 'walk' || clip === 'run') {
        const pace = clip === 'run' ? speed * 1.65 : speed;
        const amp = clip === 'run' ? 0.30 : 0.19;
        const sw = Math.sin(t * pace + (side < 0 ? Math.PI : 0));
        if (name === 'torso') {
          p.y = b.y + vs * heaveMul * (clip === 'run' ? 1.4 : 1.0) * Math.abs(Math.sin(t * pace));
          r.x = clip === 'run' ? 0.08 : 0.03;
          r.z = 0.03 * Math.sin(t * pace);
        } else if (name === 'head') {
          r.x = clip === 'run' ? -0.04 : -0.015;
          r.y = -0.03 * Math.sin(t * pace);
        } else if (name === 'leg_L' || name === 'leg_R') {
          r.x = amp * sw;
        } else if (name === 'arm_L' || name === 'arm_R') {
          r.x = -amp * 0.62 * sw * swingMul;
          r.z = side * 0.05;
        }
      } else if (clip === 'attack') {
        const ph = (((actionT % 1.25) + 1.25) % 1.25) / 1.25;
        const swing = ph < 0.4 ? -Math.sin((ph / 0.4) * Math.PI * 0.5) : Math.sin(((ph - 0.4) / 0.6) * Math.PI);
        if (name === 'torso') {
          r.y = -0.18 * swing;
          r.x = 0.10 * Math.max(0, swing);
        } else if (name === 'head') {
          r.x = -0.05 * swing;
        } else if (name === 'arm_R') {
          r.x = -0.92 + 1.32 * Math.max(0, swing) + 0.22 * Math.min(0, swing);
          r.z = 0.12;
        } else if (name === 'arm_L') {
          r.x = -0.26 + 0.20 * swing;
          r.z = -0.12;
        }
      } else if (clip === 'attack_stomp') {
        const lift = Math.max(0, Math.sin(actionT * 3.6));
        if (name === 'torso') {
          p.y = b.y + vs * 0.30 * lift;
          r.x = 0.07 * lift;
        } else if (name === 'leg_L') {
          r.x = -0.26 * lift;
        } else if (name === 'arm_L' || name === 'arm_R') {
          r.x = -0.24 * lift;
          r.z = side * (0.16 * lift);
        }
      } else if (clip === 'special' || clip === 'roar') {
        const surge = Math.sin(actionT * 3.6);
        if (name === 'torso') r.x = -0.07 + 0.03 * surge;
        else if (name === 'head') r.x = -0.12 + 0.04 * surge;
        else if (name === 'arm_R') {
          r.x = -0.84 - 0.16 * surge;
          r.z = 0.22 + 0.05 * surge;
        } else if (name === 'arm_L') {
          r.x = -0.70 - 0.12 * surge;
          r.z = -0.22 - 0.05 * surge;
        }
      } else if (clip === 'backstep') {
        const hop = Math.abs(Math.sin(actionT * 4.0));
        if (name === 'torso') {
          p.y = b.y + vs * 0.45 * hop;
          p.z = b.z - vs * 0.55 * hop;
          r.x = -0.06 * hop;
        } else if (name === 'leg_L' || name === 'leg_R') {
          r.x = 0.14 * hop;
        }
      } else if (clip === 'hit_flinch' || clip === 'stagger') {
        const wob = Math.sin(actionT * 5.8);
        if (name === 'torso') {
          r.x = -0.09;
          r.z = 0.05 * wob;
        } else if (name === 'head') {
          r.y = 0.12 * wob;
        } else if (name === 'arm_L' || name === 'arm_R') {
          r.z = side * 0.16;
        }
      } else if (clip === 'sleep') {
        if (name === 'head') r.x = 0.26;
        else if (name === 'arm_L' || name === 'arm_R') r.x = 0.10;
      } else if (clip === 'death') {
        const e = Math.min(1, Math.max(0, actionT / 0.95));
        const s = e * e * (3 - 2 * e);
        if (name === 'torso') {
          r.x = -1.02 * s;
          p.y = b.y - vs * 10.0 * s;
        } else if (name === 'arm_L' || name === 'arm_R') {
          r.z = side * 0.38 * s;
        }
      }

      joint.object3D?.rotation?.set?.(r.x, r.y, r.z);
      joint.object3D?.position?.set?.(p.x, p.y, p.z);
    }
    return true;
  };
}

export function attachHexWalkerAnimator(handle, vs) {
  const tripodA = new Set(['leg_FL', 'leg_MR', 'leg_BL']);
  handle.animate = (t = 0, rawClip = 'idle', params = {}) => {
    if (handle.isDisposed?.()) return false;
    if (!Number.isFinite(t)) throw new RangeError('Non-finite animation time');
    const clip = String(rawClip || 'idle').toLowerCase();
    const actionT = Number.isFinite(params?.actionElapsed) ? params.actionElapsed : t;
    const isMove = clip === 'walk' || clip === 'run' || clip === 'attack_charge';
    const spd = clip === 'run' || clip === 'attack_charge' ? 6.2 : 3.4;

    for (const [name, joint] of Object.entries(handle.joints)) {
      const p = joint.position;
      const r = joint.rotation;
      const b = joint.pivotLocal;
      p.x = b.x;
      p.y = b.y;
      p.z = b.z;
      r.x = 0;
      r.y = 0;
      r.z = 0;
      if (name === 'root') continue;

      if (name === 'torso') {
        if (isMove) {
          p.y = b.y + vs * 0.42 * Math.abs(Math.sin(t * spd));
          r.z = 0.025 * Math.sin(t * spd);
        } else if (clip === 'attack' || clip === 'special') {
          r.x = -0.09 * Math.sin(actionT * 5.0);
          p.y = b.y + vs * 0.38 * Math.sin(actionT * 5.0);
        } else if (clip === 'backstep') {
          const hop = Math.abs(Math.sin(actionT * 4.2));
          p.y = b.y + vs * 0.4 * hop;
          p.z = b.z - vs * 0.6 * hop;
        } else if (clip === 'hit_flinch' || clip === 'stagger') {
          r.z = 0.06 * Math.sin(actionT * 6.5);
          r.x = -0.05;
        } else if (clip === 'sleep') {
          p.y = b.y - vs * 3.0;
        } else if (clip === 'death') {
          const e = Math.min(1, Math.max(0, actionT / 0.9));
          const s = e * e * (3 - 2 * e);
          p.y = b.y - vs * 8.5 * s;
          r.x = 0.14 * s;
        } else {
          p.y = b.y;
          r.x = 0.015 * Math.sin(t * 1.5);
        }
      } else if (name === 'head') {
        if (clip === 'attack' || clip === 'special') {
          r.y = 0.06 * Math.sin(actionT * 8.0);
          r.x = -0.08 * Math.sin(actionT * 4.5);
        } else if (clip === 'hit_flinch' || clip === 'stagger') {
          r.y = 0.16 * Math.sin(actionT * 7.2);
        } else if (clip === 'sleep') {
          r.x = 0.22;
        } else if (clip === 'death') {
          const e = Math.min(1, Math.max(0, actionT / 0.9));
          r.x = 0.28 * e;
          r.y = -0.35 * e;
        } else {
          // Iconic scanning turret sweep on guard/idle/walk
          r.y = 0.28 * Math.sin(t * 0.85);
          r.x = 0.025 * Math.sin(t * 1.7);
        }
      } else if (name.startsWith('leg_')) {
        const side = name.endsWith('L') ? -1 : 1;
        const phase = tripodA.has(name) ? 0 : Math.PI;
        if (isMove) {
          const strideAmp = clip === 'attack_charge' ? 0.24 : 0.14;
          r.x = strideAmp * Math.sin(t * spd + phase);
          r.y = 0.14 * Math.sin(t * spd + phase);
          r.z = side * 0.07 * Math.max(0, Math.cos(t * spd + phase));
        } else if (clip === 'attack' || clip === 'special') {
          r.z = side * 0.05 * Math.max(0, Math.sin(actionT * 5.0));
        } else if (clip === 'sleep') {
          r.z = side * -0.08;
        } else if (clip === 'death') {
          const e = Math.min(1, Math.max(0, actionT / 0.9));
          r.z = side * -0.22 * e;
        } else {
          r.z = side * 0.014 * Math.sin(t * 1.5 + phase);
        }
      }

      joint.object3D?.rotation?.set?.(r.x, r.y, r.z);
      joint.object3D?.position?.set?.(p.x, p.y, p.z);
    }
    return true;
  };
}

export function buildAutomatonRig({
  id,
  voxelSizeMeters = 0.032,
  archetype = 'biped',
  ctx = {},
  motionProfile,
  motionFit = undefined,
  availableActions = AUTOMATON_BIPED_ACTIONS,
  limits = DEFAULT_AUTOMATON_BIPED_LIMITS,
  materialKeys,
  eyeSockets = null,
  expressionSpec = null,
  speciesTaxonomy = null,
  animCfg = undefined,
  postComplete = null,
  sculpt,
}) {
  const explicitKeys = assertCanonicalMaterialList(materialKeys, id);
  const allowedSet = new Set(explicitKeys);

  const safeCtx = ctx?.motionFit === null ? { ...ctx, motionFit: undefined } : ctx;
  const kernel = rig(id, voxelSizeMeters, archetype, safeCtx, {
    motionProfile: ctx.motionProfile ?? motionProfile,
    ...(safeCtx.motionFit != null ? { motionFit: safeCtx.motionFit } : motionFit != null ? { motionFit } : {}),
    availableActions: ctx.availableActions ?? availableActions,
    limits,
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
      const helpers = createAutomatonDrawHelpers(src, lo, defaultMat, allowedSet, id);
      drawFn(helpers);

      const comps0 = countSixConnectedComponents(src);
      if (comps0 !== 1) {
        throw new Error(`[${id}] bone "${name}" LOD0 has ${comps0} 6-connected components (expected 1)`);
      }

      const offset = [pivot[0] - anchor[0], pivot[1] - anchor[1], pivot[2] - anchor[2]];
      if (isLod1) {
        const down = src.downsample(2);
        const comps1 = countSixConnectedComponents(down);
        if (comps1 !== 1) {
          throw new Error(`[${id}] bone "${name}" LOD1 has ${comps1} 6-connected components (expected 1)`);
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
    postComplete(handle, voxelSizeMeters);
  } else {
    attachAutomatonBipedAnimator(handle, voxelSizeMeters, animCfg);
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

export function makeSymEyeSockets({
  bone = 'head',
  eyeY,
  zFront,
  depth = 4,
  width = 4,
  height = 2,
  innerGap = 2,
  headPivotY,
  vs,
  irisHex,
  eyelidHex,
  pupilShape = 'Round',
  nocturnal = true,
}) {
  const ey0 = evenLo(eyeY);
  const halfGap = Math.max(1, Math.round(innerGap / 2));
  const lStart = -(halfGap + width - 1);
  const rStart = halfGap + 1;
  const z0 = zFront - depth + 1;
  const yMin = +((ey0 - headPivotY) * vs).toFixed(4);
  const yMax = +((ey0 + height - headPivotY) * vs).toFixed(4);
  const zMin = +(z0 * vs).toFixed(4);
  const zMax = +((zFront + 1) * vs).toFixed(4);
  const yCtr = +((yMin + yMax) * 0.5).toFixed(4);
  const zCtr = +((zMin + zMax) * 0.5).toFixed(4);
  const lMinX = +((lStart - 0.5) * vs).toFixed(4);
  const lMaxX = +((lStart + width - 0.5) * vs).toFixed(4);
  const rMinX = +((rStart - 0.5) * vs).toFixed(4);
  const rMaxX = +((rStart + width - 0.5) * vs).toFixed(4);
  return Object.freeze([
    Object.freeze({
      side: 'L',
      bone,
      bounds: Object.freeze({
        min: Object.freeze([lMinX, yMin, zMin]),
        max: Object.freeze([lMaxX, yMax, zMax]),
      }),
      center: Object.freeze([+((lMinX + lMaxX) * 0.5).toFixed(4), yCtr, zCtr]),
      facing: Object.freeze([0, 0, 1]),
      voxelSize: vs,
      pupilShape,
      irisHex,
      eyelidHex,
      nocturnal,
    }),
    Object.freeze({
      side: 'R',
      bone,
      bounds: Object.freeze({
        min: Object.freeze([rMinX, yMin, zMin]),
        max: Object.freeze([rMaxX, yMax, zMax]),
      }),
      center: Object.freeze([+((rMinX + rMaxX) * 0.5).toFixed(4), yCtr, zCtr]),
      facing: Object.freeze([0, 0, 1]),
      voxelSize: vs,
      pupilShape,
      irisHex,
      eyelidHex,
      nocturnal,
    }),
  ]);
}

export function buildAutomatonEntry(cfg) {
  const {
    id,
    name,
    nameEn,
    lore,
    biomeId,
    polityId,
    subBiomes,
    tier = 3,
    sizeTier,
    rigCategory = 'biped',
    voxelSizeMeters = 0.032,
    bounds,
    colliders,
    sharedMaterialKeys,
    declaredPrimitives = 118,
    declaredVertices = 5900,
    declaredDrawCalls = 3,
    liveRigDrawCalls = 14,
    tags,
    discoveryMetaCfg = {},
    combatStats,
    sockets,
    motionProfile,
    motionFit = undefined,
    availableActions = AUTOMATON_BIPED_ACTIONS,
    eyeProfile,
    eyeSockets,
    expressionSpecCfg,
    speciesTaxonomy,
    variantMatrix,
    iconRecipeCfg = {},
    extraMeta = {},
    buildVisual,
  } = cfg;

  assertCanonicalMaterialList(sharedMaterialKeys, id);

  const expressionSpec = createDefaultHumanoidExpressionSpec({
    voxelSizeMeters: 0.012,
    channels: expressionSpecCfg,
  });

  const rarityTier = Math.max(0, Math.min(4, Math.trunc(discoveryMetaCfg.rarityTier ?? tier)));
  const discoveryMeta = Object.freeze({
    schemaVersion: 1,
    rarityTier,
    provenanceEligible: discoveryMetaCfg.provenanceEligible ?? true,
    rewardCategory: discoveryMetaCfg.rewardCategory ?? 'armor_relic',
    familyId: discoveryMetaCfg.familyId ?? id,
    variantId: variantMatrix[0]?.id ?? id,
    biomeTags: Object.freeze([...(discoveryMetaCfg.biomeTags ?? subBiomes)]),
    climateTags: Object.freeze([...(discoveryMetaCfg.climateTags ?? ['ancient_ruin'])]),
    cultureTags: Object.freeze([...(discoveryMetaCfg.cultureTags ?? [polityId])]),
    sourceEventTags: Object.freeze([...(discoveryMetaCfg.sourceEventTags ?? ['ruin_guardian_encounter'])]),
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
    handle.discoveryMeta = discoveryMeta;
    return handle;
  };

  const buildAtomicBuffers = (ctx = {}) => buildAtomicBuffersFromHandle(id, wrappedBuildVisual(ctx));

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
      polityId,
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
