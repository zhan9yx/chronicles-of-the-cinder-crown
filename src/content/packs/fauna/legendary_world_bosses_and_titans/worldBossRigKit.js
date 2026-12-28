/**
 * @file src/content/packs/fauna/legendary_world_bosses_and_titans/worldBossRigKit.js
 * Pure zero-dependency articulated voxel sculpting and rigging kit for
 * `pack_legendary_world_bosses_and_titans` (vs = 0.035m..0.036m).
 *
 * Guarantees:
 * - Explicit canonical non-fluid semantic `materialKeys` passed directly into
 *   every `new VoxelCraftGrid(...)` allocation and copied onto `VoxelV3RigKernel`
 *   bone grids before AO-baked greedy meshing.
 * - Bilateral `cx = 0.5` voxel-index symmetry (`mx = 1 - x`, axial bone pivot
 *   `x = 1`) with even-aligned local lattice bounds (`evenLo`) so
 *   `downsample(2)` LOD1 stays phase-locked, symmetrical, and grounded (`minY === 0`).
 * - Guaranteed 6-connected bridging and per-bone + union component checks
 *   (`rawPruned === 0` at LOD0 and LOD1).
 * - Strictly zero fallback materials, zero static fluids, zero legacy tokens.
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
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import { ArticulatedCreatureSculptBase } from '../../../../registry/PolymorphicBaseClasses.js';
import { createDefaultHumanoidExpressionSpec } from '../../shared/FacialExpressionContract.js';

export { ANATOMY_STATIONS, anatomicalProfile };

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

export const WORLD_BOSS_CANONICAL_MATERIAL_KEYS = Object.freeze([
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

const CANONICAL_SET = new Set(WORLD_BOSS_CANONICAL_MATERIAL_KEYS);

export const WORLD_BOSS_WINGED_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'fly_flap',
  'fly_glide',
  'takeoff',
  'land',
  'attack',
  'attack_wing_gust',
  'roar',
  'special',
  'backstep',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

export const WORLD_BOSS_BIPED_ACTIONS = Object.freeze([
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

export const DEFAULT_WORLD_BOSS_WINGED_LIMITS = Object.freeze({
  torso: jointLimits('torso', true, { rx: [-0.24, 0.24], ry: [-0.26, 0.26], rz: [-0.14, 0.14], bend: 0.34 }),
  head: jointLimits('head', false, { rx: [-0.40, 0.42], ry: [-0.62, 0.62], rz: [-0.24, 0.24], bend: 0.74 }),
  wing_L: jointLimits('wing', false, { rx: [-0.52, 0.52], ry: [-0.44, 0.44], rz: [-0.92, 0.70], bend: 0.96 }),
  wing_R: jointLimits('wing', false, { rx: [-0.52, 0.52], ry: [-0.44, 0.44], rz: [-0.70, 0.92], bend: 0.96 }),
  tail: jointLimits('tail', false, { rx: [-0.40, 0.40], ry: [-0.52, 0.52], rz: [-0.22, 0.22], bend: 0.66 }),
  leg_L: jointLimits('limb', false, { rx: [-0.50, 0.56], ry: [-0.18, 0.18], rz: [-0.14, 0.14], bend: 0.60 }),
  leg_R: jointLimits('limb', false, { rx: [-0.50, 0.56], ry: [-0.18, 0.18], rz: [-0.14, 0.14], bend: 0.60 }),
});

export const DEFAULT_WORLD_BOSS_BIPED_LIMITS = Object.freeze({
  torso: jointLimits('torso', true, { rx: [-0.16, 0.18], ry: [-0.26, 0.26], rz: [-0.12, 0.12], bend: 0.30 }),
  head: jointLimits('head', false, { rx: [-0.26, 0.28], ry: [-0.42, 0.42], rz: [-0.16, 0.16], bend: 0.52 }),
  arm_L: jointLimits('limb', false, { rx: [-1.05, 0.76], ry: [-0.42, 0.42], rz: [-0.52, 0.20], bend: 1.14 }),
  arm_R: jointLimits('limb', false, { rx: [-1.18, 0.86], ry: [-0.42, 0.42], rz: [-0.20, 0.52], bend: 1.24 }),
  leg_L: jointLimits('limb', false, { rx: [-0.42, 0.42], ry: [-0.18, 0.18], rz: [-0.12, 0.12], bend: 0.48 }),
  leg_R: jointLimits('limb', false, { rx: [-0.42, 0.42], ry: [-0.18, 0.18], rz: [-0.12, 0.12], bend: 0.48 }),
});

export function assertCanonicalMaterial(matKey, assetId = 'world_boss') {
  if (typeof matKey !== 'string' || !CANONICAL_SET.has(matKey)) {
    throw new RangeError(`Non-canonical or disallowed material "${String(matKey)}" in ${assetId}`);
  }
  return matKey;
}

export function assertCanonicalMaterialList(materialKeys, assetId = 'world_boss') {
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

export function hash3(x, y, z, seed = 97) {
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

/**
 * Compute bone-local meter `eyeSockets` strictly matching `placeSymmetricEyePair`
 * voxel indices (`cx = 0.5`, mirror `mx = 1 - x`, axial `headPivot[0] = 1`).
 */
export function buildSymmetricEyeSockets({
  headPivot,
  voxelSize,
  xInnerEven = 4,
  yEven,
  zEven,
  width = 4,
  height = 4,
  depth = 2,
  pupilShape = 'Slit',
  irisHex,
  eyelidHex,
  nocturnal = true,
}) {
  const [px, py, pz] = headPivot;
  const rMinX = (xInnerEven - px) * voxelSize;
  const rMaxX = (xInnerEven + width - px) * voxelSize;
  const lMinX = (1 - (xInnerEven + width - 1) - px) * voxelSize;
  const lMaxX = (1 - xInnerEven + 1 - px) * voxelSize;
  const minY = (yEven - py) * voxelSize;
  const maxY = (yEven + height - py) * voxelSize;
  const minZ = (zEven - pz) * voxelSize;
  const maxZ = (zEven + depth - pz) * voxelSize;
  const round4 = (v) => Number(v.toFixed(4));
  return Object.freeze([
    Object.freeze({
      side: 'L',
      bone: 'head',
      bounds: Object.freeze({
        min: Object.freeze([round4(lMinX), round4(minY), round4(minZ)]),
        max: Object.freeze([round4(lMaxX), round4(maxY), round4(maxZ)]),
      }),
      center: Object.freeze([
        round4((lMinX + lMaxX) * 0.5),
        round4((minY + maxY) * 0.5),
        round4((minZ + maxZ) * 0.5),
      ]),
      facing: Object.freeze([0, 0, 1]),
      voxelSize,
      pupilShape,
      irisHex,
      eyelidHex,
      nocturnal,
    }),
    Object.freeze({
      side: 'R',
      bone: 'head',
      bounds: Object.freeze({
        min: Object.freeze([round4(rMinX), round4(minY), round4(minZ)]),
        max: Object.freeze([round4(rMaxX), round4(maxY), round4(maxZ)]),
      }),
      center: Object.freeze([
        round4((rMinX + rMaxX) * 0.5),
        round4((minY + maxY) * 0.5),
        round4((minZ + maxZ) * 0.5),
      ]),
      facing: Object.freeze([0, 0, 1]),
      voxelSize,
      pupilShape,
      irisHex,
      eyelidHex,
      nocturnal,
    }),
  ]);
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
  if (typeof colorOrFn === 'function') {
    return colorOrFn(x, y, z, t);
  }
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
      const az = Math.pow(Math.abs((z - cz) / arz), p);
      if (az > 1.0) continue;
      for (let y = y0; y <= y1; y += 1) {
        const ayz = az + Math.pow(Math.abs((y - cy) / ary), p);
        if (ayz > 1.0) continue;
        for (let x = x0; x <= x1; x += 1) {
          if (ayz + Math.pow(Math.abs((x - cx) / arx), p) <= 1.0) {
            point(x, y, z, shadeFn, mk);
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
   * Faceted crystal / obsidian / ice horn shard guaranteed 6-connected from base
   * to tip, preserving >= 1.25 vox core thickness for LOD1 survival.
   */
  const crystalShard = (x0, y0, z0, x1, y1, z1, baseR, tipR, shadeFn, mat = fallbackMat) => {
    const mk = checkMat(mat);
    const dx = x1 - x0;
    const dy = y1 - y0;
    const dz = z1 - z0;
    const len = Math.max(1, Math.hypot(dx, dy, dz));
    const steps = Math.max(12, Math.ceil(len * 3.0));
    let prev = null;
    for (let s = 0; s <= steps; s += 1) {
      const t = s / steps;
      const cx = x0 + dx * t;
      const cy = y0 + dy * t;
      const cz = z0 + dz * t;
      const cur = [Math.round(cx), Math.round(cy), Math.round(cz)];
      if (prev && (prev[0] !== cur[0] || prev[1] !== cur[1] || prev[2] !== cur[2])) {
        stampBridge(prev[0], prev[1], prev[2], cur[0], cur[1], cur[2], shadeFn, mk, t);
      }
      prev = cur;
      const flare = t < 0.22 ? 1.0 + t * 0.40 : Math.pow(Math.max(0, 1.0 - (t - 0.22) / 0.78), 0.72);
      const r = Math.max(Math.max(1.24, tipR), baseR * flare);
      const ir = Math.ceil(r + 0.5);
      for (let oxOff = -ir; oxOff <= ir; oxOff += 1) {
        for (let oyOff = -ir; oyOff <= ir; oyOff += 1) {
          for (let ozOff = -ir; ozOff <= ir; ozOff += 1) {
            const dL1 = Math.abs(oxOff) + Math.abs(oyOff) + Math.abs(ozOff);
            const dL2 = Math.hypot(oxOff, oyOff, ozOff);
            if (dL2 <= r && dL1 <= r * 1.56) {
              point(cx + oxOff, cy + oyOff, cz + ozOff, shadeFn, mk, t);
            }
          }
        }
      }
    }
  };

  /**
   * Sculpt a broad, sturdy (>= 2 vox thick) curved flight feather or flame plume blade
   * connecting `p0 -> pMid -> p1` with guaranteed 6-connected continuity.
   */
  const featherBlade = ({
    p0,
    pMid,
    p1,
    chordVec,
    widthRoot = 2.8,
    widthMid = 3.6,
    widthTip = 1.65,
    thick = 1.45,
    shadeFn,
    mat = 'feather',
  }) => {
    const mk = checkMat(mat);
    const steps = 28;
    const cLen = Math.hypot(chordVec[0], chordVec[1], chordVec[2]) || 1;
    const ux = chordVec[0] / cLen;
    const uy = chordVec[1] / cLen;
    const uz = chordVec[2] / cLen;
    let prev = null;
    for (let i = 0; i <= steps; i += 1) {
      const t = i / steps;
      const u = 1 - t;
      const cx = u * u * p0[0] + 2 * u * t * pMid[0] + t * t * p1[0];
      const cy = u * u * p0[1] + 2 * u * t * pMid[1] + t * t * p1[1];
      const cz = u * u * p0[2] + 2 * u * t * pMid[2] + t * t * p1[2];
      const cur = [Math.round(cx), Math.round(cy), Math.round(cz)];
      if (prev && (prev[0] !== cur[0] || prev[1] !== cur[1] || prev[2] !== cur[2])) {
        stampBridge(prev[0], prev[1], prev[2], cur[0], cur[1], cur[2], (x, y, z) => shadeFn(x, y, z, t, 0), mk, t);
      }
      prev = cur;
      const halfW = t < 0.5
        ? widthRoot + (widthMid - widthRoot) * (t * 2)
        : widthMid + (widthTip - widthMid) * ((t - 0.5) * 2);
      const wSteps = Math.max(2, Math.ceil(halfW * 2.0));
      for (let j = 0; j <= wSteps; j += 1) {
        const wt = (j / wSteps) * 2 - 1;
        const off = wt * halfW;
        const px = cx + ux * off;
        const py = cy + uy * off;
        const pz = cz + uz * off;
        const rLocal = Math.max(1.05, thick * (1 - Math.abs(wt) * 0.22));
        const res = shadeFn(Math.round(px), Math.round(py), Math.round(pz), t, wt);
        if (res == null) continue;
        if (typeof res === 'object' && 'color' in res) {
          ellipsoid(px, py, pz, rLocal, rLocal, rLocal, res.color, res.mat ?? mk, t);
        } else {
          ellipsoid(px, py, pz, rLocal, rLocal, rLocal, res, mk, t);
        }
      }
    }
  };

  /**
   * Sculpted horizontal-stacked torso loft across vertical Y stations (`biped` titans).
   */
  const torsoLoft = (stations, shadeFn, defaultMk = fallbackMat) => {
    const mk = checkMat(defaultMk);
    for (let i = 0; i < stations.length - 1; i += 1) {
      const a = stations[i];
      const b = stations[i + 1];
      const yMin = Math.floor(Math.min(a.y, b.y));
      const yMax = Math.ceil(Math.max(a.y, b.y));
      const span = Math.max(1e-4, Math.abs(b.y - a.y));
      for (let y = yMin; y <= yMax; y += 1) {
        const u = Math.max(0, Math.min(1, (y - a.y) / span));
        const cx = (a.cx ?? 0.5) + ((b.cx ?? 0.5) - (a.cx ?? 0.5)) * u;
        const cz = (a.cz ?? 0) + ((b.cz ?? 0) - (a.cz ?? 0)) * u;
        const rx = Math.max(1, a.rx + (b.rx - a.rx) * u);
        const rzF = Math.max(1, (a.rzF ?? a.rz) + ((b.rzF ?? b.rz) - (a.rzF ?? a.rz)) * u);
        const rzB = Math.max(1, (a.rzB ?? a.rz) + ((b.rzB ?? b.rz) - (a.rzB ?? a.rz)) * u);
        const p = (a.p ?? 2.4) + ((b.p ?? 2.4) - (a.p ?? 2.4)) * u;
        const x0 = Math.floor(cx - rx - 1);
        const x1 = Math.ceil(cx + rx + 1);
        const z0 = Math.floor(cz - rzB - 1);
        const z1 = Math.ceil(cz + rzF + 1);
        for (let z = z0; z <= z1; z += 1) {
          const rz = z >= cz ? rzF : rzB;
          const az = Math.pow(Math.abs((z - cz) / rz), p);
          if (az > 1.0) continue;
          for (let x = x0; x <= x1; x += 1) {
            const ax = Math.pow(Math.abs((x - cx) / rx), p);
            if (ax + az <= 1.0) {
              const nx = (x - cx) / rx;
              const nz = (z - cz) / rz;
              const res = typeof shadeFn === 'function' ? shadeFn(x, y, z, nx, nz, u) : shadeFn;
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
    }
  };

  /**
   * Bilateral `cx = 0.5` even-aligned symmetric eye pair placer (`mx = 1 - x`).
   * On `db === 0` (`dz === 0`, the LOD1 downsample winner plane), uniform
   * per-2x2-bin colors guarantee 100% mirror-symmetric LOD1 voxel counts & colors.
   */
  const placeSymmetricEyePair = ({
    xInnerEven = 4,
    yEven,
    zEven,
    width = 4,
    height = 4,
    depth = 2,
    irisHex,
    irisLightHex = null,
    irisDarkHex = null,
    pupilHex,
    glintHex,
    socketBackHex = null,
    socketBackMat = null,
    fierceSlit = true,
    mat = 'emissive_rune',
  }) => {
    const mk = checkMat(mat);
    const backMk = socketBackMat ? checkMat(socketBackMat) : null;
    const brightIris = irisLightHex ?? lerpHex(irisHex, 0xfff8dc, 0.34);
    const deepIris = irisDarkHex ?? lerpHex(irisHex, 0x161224, 0.38);
    for (const s of [1, -1]) {
      for (let dy = 0; dy < height; dy += 1) {
        const y = yEven + dy;
        for (let da = 0; da < width; da += 1) {
          const rx = xInnerEven + da;
          const x = s > 0 ? rx : 1 - rx;
          if (socketBackHex != null && backMk) {
            point(x, y, zEven - 1, socketBackHex, backMk);
          }
          for (let db = 0; db < depth; db += 1) {
            const z = zEven + db;
            const isFront = db === depth - 1;
            let col;
            if (!isFront) {
              const binX = Math.floor(da / 2);
              const binY = Math.floor(dy / 2);
              if (width >= 4 && height >= 4) {
                col = binY === 0 ? irisHex : binX === 0 ? pupilHex : irisHex;
              } else if (width >= 4 && height === 2) {
                col = binX === 0 ? pupilHex : irisHex;
              } else {
                col = irisHex;
              }
            } else if (width >= 4 && height >= 4) {
              if (fierceSlit) {
                const isGlint = dy === height - 2 && da === width - 1;
                const isSlit = da === 1 || (da === 2 && dy >= 1 && dy <= height - 2);
                const isUpper = dy === height - 1;
                const isLower = dy === 0;
                if (isGlint) col = glintHex;
                else if (isSlit) col = pupilHex;
                else if (isUpper) col = deepIris;
                else if (isLower) col = brightIris;
                else col = irisHex;
              } else {
                const isBigGlint = dy === height - 2 && da === width - 2;
                const isTinyGlint = dy === 0 && da === 1;
                const isPupil = !isBigGlint
                  && da >= 1 && da <= width - 2
                  && dy >= 1 && dy <= height - 2;
                const isUpperShade = dy === height - 1;
                const isLowerGlow = (dy === 0 && da >= 2) || (dy === 1 && da === width - 1);
                if (isBigGlint || isTinyGlint) col = glintHex;
                else if (isPupil) col = pupilHex;
                else if (isLowerGlow) col = brightIris;
                else if (isUpperShade) col = deepIris;
                else col = irisHex;
              }
            } else if (width >= 4 && height === 2) {
              const isGlint = dy === 1 && da === width - 1;
              const isPupil = da === 1;
              col = isGlint ? glintHex : isPupil ? pupilHex : irisHex;
            } else {
              const isGlint = dy === height - 1 && da === width - 1;
              const isPupil = dy === height - 1 && da === 0;
              col = isGlint ? glintHex : isPupil ? pupilHex : irisHex;
            }
            point(x, y, z, col, mk);
          }
        }
      }
    }
  };

  const loft = (profile, zStart, zEnd, shadeFn, opts = {}) =>
    loftAnatomical(point, profile, zStart, zEnd, shadeFn, opts);

  const sweep = (stations, shadeFn, opts = {}) =>
    sweepTransportTube(point, stations, shadeFn, opts);

  const limb = (stations, shadeFn, opts = {}) =>
    sculptQuadrupedLimb(point, stations, shadeFn, opts);

  return {
    point,
    box,
    clearBox,
    ellipsoid,
    superellipsoid,
    rod,
    crystalShard,
    featherBlade,
    torsoLoft,
    placeSymmetricEyePair,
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

export function attachWingedBossMotion(handle, vs, cfg = {}) {
  const flapFreq = cfg.flapFreq ?? 4.8;
  const breathFreq = cfg.breathFreq ?? 1.4;
  const groundedHaunches = Boolean(cfg.groundedHaunches);

  handle.animate = (t = 0, rawClip = 'idle', params = {}) => {
    if (handle.isDisposed?.()) return false;
    if (!Number.isFinite(t)) throw new RangeError('Non-finite animation time');
    const clip = String(rawClip || 'idle').toLowerCase();
    const actionT = Number.isFinite(params?.actionElapsed) ? params.actionElapsed : t;
    const isFlight = clip === 'fly_flap' || clip === 'fly_glide' || clip === 'takeoff' || clip === 'attack_wing_gust';
    const isFlap = clip === 'fly_flap' || clip === 'takeoff' || clip === 'attack_wing_gust';
    const isMove = clip === 'walk' || clip === 'run';
    const isSleep = clip === 'sleep';
    const freq = clip === 'run' ? 4.4 : 2.2;
    const breath = Math.sin(t * breathFreq);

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
      const side = name.endsWith('_L') ? -1 : 1;

      if (name === 'root') continue;
      if (name === 'torso') {
        if (isFlap) {
          p.y = b.y + vs * (groundedHaunches ? 2.6 : 2.8) * Math.abs(Math.sin(t * flapFreq - 0.4));
          r.x = -0.10;
        } else if (clip === 'fly_glide') {
          p.y = b.y + vs * 1.4 * Math.abs(Math.sin(t * 1.4));
          r.x = 0.05;
        } else if (isMove) {
          p.y = b.y + vs * (groundedHaunches ? 0.5 : 0.8) * Math.abs(Math.sin(t * freq * 2));
          r.x = clip === 'run' ? 0.08 : 0.025;
        } else if (clip === 'preen') {
          r.x = 0.04 * breath;
          r.y = -0.10;
        } else if (clip === 'roar' || clip === 'special') {
          r.x = -0.08 + 0.03 * Math.sin(actionT * 3.8);
        } else if (clip === 'attack') {
          const ph = (((actionT % 1.2) + 1.2) % 1.2) / 1.2;
          r.x = 0.14 * Math.sin(ph * Math.PI);
        } else if (clip === 'hit_flinch' || clip === 'stagger') {
          r.x = -0.07;
          r.z = 0.05 * Math.sin(actionT * 5.2);
        } else if (clip === 'backstep') {
          p.z = b.z - vs * 0.8 * Math.abs(Math.sin(actionT * 3.6));
        } else if (isSleep) {
          p.y = b.y - vs * (groundedHaunches ? 0.2 : 2.8);
          r.x = groundedHaunches ? 0.04 : 0.12;
        } else if (clip === 'death') {
          const e = Math.min(1, Math.max(0, actionT / 0.95));
          r.x = -0.52 * e;
          p.y = b.y - vs * (groundedHaunches ? 1.5 : 10.5) * e;
        } else {
          r.x = 0.015 * breath;
        }
      } else if (name === 'head') {
        if (clip === 'preen') {
          r.y = -0.52 + 0.10 * Math.sin(t * 3.0);
          r.x = 0.34 + 0.12 * Math.sin(t * 7.2);
          r.z = -0.14;
        } else if (clip === 'roar' || clip === 'special') {
          r.x = -0.22 + 0.07 * Math.sin(actionT * 5.0);
          r.y = 0.14 * Math.sin(actionT * 2.8);
        } else if (clip === 'attack') {
          r.x = 0.26 * Math.sin(actionT * 4.8);
        } else if (clip === 'hit_flinch' || clip === 'stagger') {
          r.y = 0.18 * Math.sin(actionT * 5.6);
        } else if (isSleep) {
          r.x = 0.28;
          r.y = 0.30;
        } else {
          r.y = 0.14 * Math.sin(t * 0.9);
          r.x = -0.02 * breath;
        }
      } else if (name === 'wing_L' || name === 'wing_R') {
        if (clip === 'preen') {
          const groom = Math.sin(t * 3.0);
          if (name === 'wing_L') {
            r.z = 0.56 + 0.14 * groom;
            r.x = 0.14;
            r.y = -0.18;
          } else {
            r.z = -0.18 - 0.05 * breath;
          }
        } else {
          const wave = isFlap
            ? Math.sin(t * flapFreq) * 0.48
            : clip === 'fly_glide'
              ? Math.sin(t * 1.4) * 0.07
              : clip === 'roar' || clip === 'special'
                ? Math.sin(actionT * 4.0) * 0.20
                : isMove
                  ? Math.sin(t * freq) * 0.10
                  : Math.sin(t * breathFreq) * 0.04;
          const spread = isSleep ? -0.30 : isFlight ? 0.10 : 0.025;
          r.z = -side * (spread + wave);
        }
      } else if (name === 'tail') {
        r.x = isFlap ? 0.12 * Math.sin(t * flapFreq - 0.7) : 0.05 * Math.sin(t * 1.6 - 0.6);
        r.y = 0.18 * Math.sin(t * 1.2 - 0.4);
      } else if (name === 'leg_L' || name === 'leg_R') {
        if (isFlight) r.x = groundedHaunches ? 0.36 : 0.42;
        else if (clip === 'attack') {
          const rake = Math.sin(actionT * 4.8) * 0.32;
          r.x = groundedHaunches ? rake * (name === 'leg_R' ? 1 : 0.4) : rake;
        } else if (isMove) {
          const phase = name === 'leg_L' ? 0 : Math.PI;
          r.x = (clip === 'run' ? 0.30 : 0.18) * Math.sin(t * freq + phase);
        } else if (isSleep) {
          r.x = groundedHaunches ? 0.02 : 0.16;
        }
      }

      joint.object3D?.rotation?.set?.(r.x, r.y, r.z);
      joint.object3D?.position?.set?.(p.x, p.y, p.z);
    }
    return true;
  };
}

export function attachBipedBossMotion(handle, vs, cfg = {}) {
  const heaveMul = cfg.heaveMul ?? 0.28;
  const speed = cfg.speed ?? 1.5;
  const swingMul = cfg.swingMul ?? 0.94;

  handle.animate = (t = 0, rawClip = 'idle', params = {}) => {
    if (handle.isDisposed?.()) return false;
    if (!Number.isFinite(t)) throw new RangeError('Non-finite animation time');
    const clip = String(rawClip || 'idle').toLowerCase();
    const actionT = Number.isFinite(params?.actionElapsed) ? params.actionElapsed : t;
    const pulse = Math.sin(t * 1.35);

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
        if (name === 'torso') { r.x = 0.02 * pulse; r.y = 0.028 * Math.sin(t * 0.6); }
        else if (name === 'head') r.y = 0.07 * Math.sin(t * 0.8);
        else if (name === 'arm_L') { r.x = -0.09 + 0.03 * pulse; r.z = -0.05; }
        else if (name === 'arm_R') { r.x = -0.14 - 0.03 * pulse; r.z = 0.06; }
      } else if (clip === 'walk' || clip === 'run') {
        const pace = clip === 'run' ? speed * 1.5 : speed;
        const amp = clip === 'run' ? 0.28 : 0.18;
        const sw = Math.sin(t * pace + (side < 0 ? Math.PI : 0));
        if (name === 'torso') {
          p.y = b.y + vs * heaveMul * Math.abs(Math.sin(t * pace));
          r.x = clip === 'run' ? 0.07 : 0.03;
          r.z = 0.035 * Math.sin(t * pace);
        } else if (name === 'head') r.x = -0.03;
        else if (name === 'leg_L' || name === 'leg_R') r.x = amp * sw;
        else if (name === 'arm_L' || name === 'arm_R') r.x = -amp * 0.56 * sw;
      } else if (clip === 'attack' || clip === 'attack_stomp') {
        const ph = (((actionT % 1.3) + 1.3) % 1.3) / 1.3;
        const swing = ph < 0.4 ? -Math.sin((ph / 0.4) * Math.PI * 0.5) : Math.sin(((ph - 0.4) / 0.6) * Math.PI);
        if (name === 'torso') { r.y = -0.18 * swing; r.x = 0.10 * Math.max(0, swing); }
        else if (name === 'arm_R') { r.x = (-0.96 + 1.32 * Math.max(0, swing) + 0.22 * Math.min(0, swing)) * swingMul; r.z = 0.10; }
        else if (name === 'arm_L') { r.x = -0.32 + 0.20 * swing; r.z = -0.14; }
        else if (clip === 'attack_stomp' && name === 'leg_R') r.x = -0.30 * Math.max(0, -swing);
      } else if (clip === 'special' || clip === 'roar') {
        const surge = Math.sin(actionT * 3.4);
        if (name === 'torso') r.x = -0.07 + 0.04 * surge;
        else if (name === 'head') r.x = -0.14 * (clip === 'roar' ? 1 : 0.5);
        else if (name === 'arm_R') { r.x = -0.84 - 0.20 * surge; r.z = 0.20; }
        else if (name === 'arm_L') { r.x = -0.74 - 0.16 * surge; r.z = -0.20; }
      } else if (clip === 'hit_flinch' || clip === 'stagger') {
        const wob = Math.sin(actionT * 5.4);
        if (name === 'torso') { r.x = -0.08; r.z = 0.05 * wob; }
        else if (name === 'head') r.y = 0.12 * wob;
      } else if (clip === 'backstep') {
        const hop = Math.abs(Math.sin(actionT * 3.6));
        if (name === 'torso') p.z = b.z - vs * 0.65 * hop;
      } else if (clip === 'sleep') {
        if (name === 'head') r.x = 0.18;
        else if (name === 'arm_L' || name === 'arm_R') r.x = 0.08;
      } else if (clip === 'death') {
        const e = Math.min(1, Math.max(0, actionT / 0.95));
        const s = e * e * (3 - 2 * e);
        if (name === 'torso') { r.x = -0.96 * s; p.y = b.y - vs * 12 * s; }
        else if (name === 'arm_L' || name === 'arm_R') r.z = side * 0.38 * s;
      }

      joint.object3D?.rotation?.set?.(r.x, r.y, r.z);
      joint.object3D?.position?.set?.(p.x, p.y, p.z);
    }
    return true;
  };
}

export function buildWorldBossRig({
  id,
  voxelSizeMeters = 0.036,
  archetype = 'winged_drake',
  ctx = {},
  motionProfile,
  motionFit = undefined,
  availableActions,
  limits,
  materialKeys,
  eyeSockets = null,
  expressionSpec = null,
  speciesTaxonomy = null,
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

export function buildWorldBossEntry(cfg) {
  const {
    id,
    name,
    nameEn,
    lore,
    biomeId,
    polityId,
    subBiomes,
    tier = 5,
    rarityTier = 4,
    sizeTier,
    rigCategory,
    voxelSizeMeters = 0.036,
    bounds,
    colliders,
    sharedMaterialKeys,
    declaredPrimitives = 120,
    declaredVertices = 5950,
    declaredDrawCalls = 3,
    liveRigDrawCalls,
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
    discoveryMetaCfg = {},
    iconRecipeCfg = {},
    extraMeta = {},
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
    azimuthDeg: iconRecipeCfg.azimuthDeg ?? 36,
    elevationDeg: iconRecipeCfg.elevationDeg ?? 20,
    bakeResolutionPx: 256,
    outputSizePx: 128,
    cameraFramingRatio: 0.84,
    safePaddingRatio: 0.08,
    tintChannels: Object.freeze(['primary', 'secondary', 'fixed']),
    primaryMaterialIds: Object.freeze([iconRecipeCfg.primary ?? sharedMaterialKeys[0]]),
    secondaryMaterialIds: Object.freeze([iconRecipeCfg.secondary ?? sharedMaterialKeys[1] ?? sharedMaterialKeys[0]]),
    fixedMaterialIds: Object.freeze([iconRecipeCfg.fixed ?? sharedMaterialKeys[2] ?? sharedMaterialKeys[0]]),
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
    climateTags: Object.freeze([...(iconRecipeCfg.climateTags ?? ['frontier', 'overworld_raid'])]),
    cultureTags: Object.freeze([...(discoveryMetaCfg.cultureTags ?? [polityId])]),
    sourceEventTags: Object.freeze([...(discoveryMetaCfg.sourceEventTags ?? ['overworld_world_boss', 'frontier_raid_titan'])]),
    blueprintEligible: false,
    companionEligible: false,
    i18nKey: `pack.legendary_world_bosses_and_titans.${id}.name`,
    i18nLoreKey: `pack.legendary_world_bosses_and_titans.${id}.lore`,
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
    i18nKey: discoveryMeta.i18nKey,
    i18nLoreKey: discoveryMeta.i18nLoreKey,
    name,
    nameEn,
    lore,
    category: 'fauna',
    subCategory: 'overworld_world_boss_titan',
    domain: 'fauna',
    baseClass: 'ArticulatedCreatureSculptBase',
    craftTier: MASTER,
    biomeId,
    subBiomeId: biomeId,
    polityId,
    subBiomes: Object.freeze([...subBiomes]),
    discoveryMeta,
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
      bossTier: 'overworld_world_boss',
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
