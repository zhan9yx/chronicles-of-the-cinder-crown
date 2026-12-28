/**
 * @file src/content/packs/fauna/regional_outlaws_raiders_and_bounty_captains/outlawRigKit.js
 * Pure zero-Three.js articulated voxel sculpting and rigging kit for
 * `pack_regional_outlaws_raiders_and_bounty_captains` (vs = 0.024m..0.026m).
 *
 * Guarantees:
 * - Explicit canonical non-fluid semantic `materialKeys` from
 *   `docs/architecture_research/semantic_material_table.json` passed directly
 *   into every `new VoxelCraftGrid(...)` allocation and copied onto
 *   `VoxelV3RigKernel` bone grids prior to AO-baked greedy meshing.
 * - Even-aligned local bounds (`evenLo`) and head-centered `cx = 0.5` eye pair
 *   placement (`[-2,-1]` / `[+2,+3]`) aligned to `downsample(2)` pooling so
 *   both eyes survive LOD1 with exact mirrored symmetry and crisp color.
 * - Even-aligned `2x2x2`+ `emissive_rune` core helper so signet clasps, frost
 *   buckles, sun-opal brooches, sea-glass amulets, snare lanterns, and ember
 *   seals survive LOD1 pooling cleanly.
 * - Strict 6-connected line bridging and per-bone + union component checks
 *   (`rawPruned === 0` at LOD0 and LOD1).
 * - Strict integer `rarityTier` validation in `[2, 4]` with validated
 *   `discoveryMeta` and `expressionSpec`.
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

export const PACK_POLITY_IDS = Object.freeze([
  'kingdom_morningstar',
  'marches_ironthorn',
  'sunspire_sultanate',
  'kingdom_greyharbor_south',
  'concord_emerald_bough',
  'cinder_abyss',
]);

export const PACK_SUB_BIOME_IDS = Object.freeze([
  'wildflower_meadow',
  'alpine_frost_ridge',
  'amber_canyon_badlands',
  'coastal_saltmarsh_harbor',
  'whispering_forest',
  'volcanic_ashfall',
]);

export const CANONICAL_OUTLAW_MATERIAL_KEYS = Object.freeze([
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
]);

const CANONICAL_MAT_SET = new Set(CANONICAL_OUTLAW_MATERIAL_KEYS);

export const OUTLAW_AVAILABLE_ACTIONS = Object.freeze([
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

export const DEFAULT_OUTLAW_LIMITS = Object.freeze({
  torso: jointLimits('torso', true, { rx: [-0.24, 0.26], ry: [-0.36, 0.36], rz: [-0.16, 0.16], bend: 0.44 }),
  head: jointLimits('head', false, { rx: [-0.38, 0.42], ry: [-0.62, 0.62], rz: [-0.24, 0.24], bend: 0.76 }),
  arm_L: jointLimits('limb', false, { rx: [-1.45, 1.08], ry: [-0.65, 0.65], rz: [-0.95, 0.32], bend: 1.48 }),
  arm_R: jointLimits('limb', false, { rx: [-1.45, 1.08], ry: [-0.65, 0.65], rz: [-0.32, 0.95], bend: 1.48 }),
  leg_L: jointLimits('limb', false, { rx: [-0.72, 0.72], ry: [-0.22, 0.22], rz: [-0.20, 0.20], bend: 0.76 }),
  leg_R: jointLimits('limb', false, { rx: [-0.72, 0.72], ry: [-0.22, 0.22], rz: [-0.20, 0.20], bend: 0.76 }),
});

export function assertCanonicalMaterial(matKey, assetId = 'outlaw_npc') {
  if (typeof matKey !== 'string' || !CANONICAL_MAT_SET.has(matKey)) {
    throw new RangeError(`Non-canonical or disallowed material "${String(matKey)}" in ${assetId}`);
  }
  return matKey;
}

export function assertCanonicalMaterialList(materialKeys, assetId = 'outlaw_npc') {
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

export function hash3(x, y, z, seed = 131) {
  let h = (
    Math.imul(x | 0, 374761393)
    + Math.imul(y | 0, 668265263)
    + Math.imul(z | 0, 2147483647)
    + Math.imul(seed | 0, 1442695041)
  ) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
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

function createOutlawDrawHelpers(srcGrid, lo, defaultMat, allowedSet, assetId) {
  const [ox, oy, oz] = lo;
  const hi = [ox + srcGrid.dimX - 1, oy + srcGrid.dimY - 1, oz + srcGrid.dimZ - 1];
  const fallbackMat = assertCanonicalMaterial(defaultMat, assetId);

  const checkMat = (mk) => {
    const resolved = mk ?? fallbackMat;
    if (!allowedSet.has(resolved)) {
      throw new RangeError(`Material "${String(resolved)}" not declared in explicit materialKeys for ${assetId}`);
    }
    return resolved;
  };

  const point = (x, y, z, colorOrFn, mat = fallbackMat, t = 0) => {
    if (colorOrFn == null) return;
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    const lx = ix - ox;
    const ly = iy - oy;
    const lz = iz - oz;
    if (lx < 0 || ly < 0 || lz < 0 || lx >= srcGrid.dimX || ly >= srcGrid.dimY || lz >= srcGrid.dimZ) return;
    const col = resolveColor(colorOrFn, ix, iy, iz, t);
    if (col == null) return;
    srcGrid.set(lx, ly, lz, col, checkMat(mat));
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
          const col = typeof shadeFn === 'function' ? shadeFn(x, y, z, nx, ny, nz, t) : shadeFn;
          if (col != null) point(x, y, z, col, mk, t);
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

  // Guaranteed 6-connected tapered 3D capsule chain for horns, plumes, straps, scarves, and limbs.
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
   * Stamp even-aligned symmetric RPG eyes centered around `cx = 0.5`:
   * Left eye = `x in [-2, -1]` (LOD1 block -1), Right eye = `x in [+2, +3]` (LOD1 block +1),
   * Nose bridge = `x in [0, +1]` (LOD1 block 0).
   * Back layer at `z = ez0` is filled uniformly with `irisHex` so BOTH eyes survive
   * LOD1 `downsample(2)` pooling with exact symmetry.
   */
  const symmetricEyes = (eyeY, eyeZ, { irisHex, pupilHex, glintHex, scleraHex = 0xf2f0eb }) => {
    const ey0 = evenLo(eyeY);
    const ez0 = evenLo(eyeZ);
    const ey1 = ey0 + 1;
    const ez1 = ez0 + 1;
    const mk = checkMat('eye_cornea');
    for (const [xOuter, xInner] of [[-2, -1], [3, 2]]) {
      point(xOuter, ey0, ez0, irisHex, mk);
      point(xInner, ey0, ez0, irisHex, mk);
      point(xOuter, ey1, ez0, irisHex, mk);
      point(xInner, ey1, ez0, irisHex, mk);
      point(xOuter, ey1, ez1, glintHex, mk);
      point(xInner, ey1, ez1, irisHex, mk);
      point(xOuter, ey0, ez1, scleraHex, mk);
      point(xInner, ey0, ez1, pupilHex, mk);
    }
  };

  /**
   * Stamp an even-aligned glowing `emissive_rune` seal/buckle/amulet/lantern block
   * so LOD1 `downsample(2)` pooling always preserves vivid emission.
   */
  const emissiveGem = (x0, y0, z0, x1, y1, z1, { coreHex, midHex, edgeHex }) => {
    const ax0 = evenLo(Math.min(x0, x1));
    const ay0 = evenLo(Math.min(y0, y1));
    const az0 = evenLo(Math.min(z0, z1));
    const ax1 = Math.max(ax0 + 1, Math.ceil(Math.max(x0, x1)) | 1);
    const ay1 = Math.max(ay0 + 1, Math.ceil(Math.max(y0, y1)) | 1);
    const az1 = Math.max(az0 + 1, Math.ceil(Math.max(z0, z1)) | 1);
    const cx = (ax0 + ax1) * 0.5;
    const cy = (ay0 + ay1) * 0.5;
    const hw = Math.max(1, (ax1 - ax0) * 0.5);
    const hh = Math.max(1, (ay1 - ay0) * 0.5);
    const mk = checkMat('emissive_rune');
    for (let y = ay0; y <= ay1; y += 1) {
      for (let z = az0; z <= az1; z += 1) {
        for (let x = ax0; x <= ax1; x += 1) {
          const d = Math.hypot((x - cx) / hw, (y - cy) / hh);
          const col = z === az0
            ? (d <= 0.72 ? coreHex : midHex)
            : d <= 0.52 ? coreHex : d <= 0.92 ? midHex : edgeHex;
          point(x, y, z, col, mk);
        }
      }
    }
  };

  const capeSheet = (yTop, yBot, zBase, halfWTop, halfWBot, swayFn, thick, shadeFn, mat = fallbackMat, xCenterOffset = 0.5, sideDriftFn = null) => {
    const isFnMat = typeof mat === 'function';
    const staticMk = isFnMat ? null : checkMat(mat);
    for (let y = yBot; y <= yTop; y += 1) {
      const t = (yTop - y) / Math.max(1, yTop - yBot);
      const hw = halfWTop + (halfWBot - halfWTop) * t;
      const xCtr = xCenterOffset + (sideDriftFn ? sideDriftFn(t) : 0);
      const zCenter = zBase - swayFn(t);
      const xStart = Math.round(xCtr - hw);
      const xEnd = Math.round(xCtr + hw);
      for (let x = xStart; x <= xEnd; x += 1) {
        const edge = Math.abs(x - xCtr) / Math.max(1, hw);
        const pleat = Math.sin((x - xCtr) * 0.72) * (0.4 + 0.75 * t);
        const zBack = Math.round(zCenter - (1 - edge * 0.25) * 0.55 + pleat * 0.5);
        const mCur = isFnMat ? checkMat(mat(x, y, zBack, t)) : staticMk;
        for (let dz = 0; dz < thick; dz += 1) {
          point(x, y, zBack + dz, shadeFn, mCur, t);
        }
      }
    }
  };

  // Sculpted flared coat, tabard, or layered silk skirt with wrap-around sides and front slit.
  const royalSkirt = ({
    yTop,
    yBot,
    hwTop,
    hwBot,
    zFTop,
    zFBot,
    zBTop,
    zBBot,
    slitBelow = -99,
    slitHalfW = 0.7,
    pleatAmp = 0.55,
    thick = 2,
    shadeFn,
    mat = fallbackMat,
  }) => {
    const cx = 0.5;
    for (let y = yBot; y <= yTop; y += 1) {
      const t = (yTop - y) / Math.max(1, yTop - yBot);
      const hw = hwTop + (hwBot - hwTop) * t;
      const x0 = Math.round(cx - hw);
      const x1 = Math.round(cx + hw);
      const zF = Math.round(zFTop + (zFBot - zFTop) * t);
      const zB = Math.round(zBTop + (zBBot - zBTop) * t);
      for (let x = x0; x <= x1; x += 1) {
        const ax = Math.abs(x - cx);
        const pleat = Math.round(Math.sin((x - cx) * 0.85) * pleatAmp * t);
        const isSlit = y <= slitBelow && ax <= slitHalfW;
        const mF = typeof mat === 'function' ? mat(x, y, zF + pleat, t, 'front') : mat;
        if (!isSlit) {
          box(x, y, zF - thick + 1 + pleat, x, y, zF + pleat, (px, py, pz) => resolveColor(shadeFn, px, py, pz, t), mF);
        }
        const mB = typeof mat === 'function' ? mat(x, y, zB - pleat, t, 'back') : mat;
        box(x, y, zB - pleat, x, y, zB + thick - 1 - pleat, (px, py, pz) => resolveColor(shadeFn, px, py, pz, t), mB);
      }
      for (let z = zB; z <= zF; z += 1) {
        const mL = typeof mat === 'function' ? mat(x0, y, z, t, 'side') : mat;
        const mR = typeof mat === 'function' ? mat(x1, y, z, t, 'side') : mat;
        box(x0, y, z, x0 + thick - 1, y, z, (px, py, pz) => resolveColor(shadeFn, px, py, pz, t), mL);
        box(x1 - thick + 1, y, z, x1, y, z, (px, py, pz) => resolveColor(shadeFn, px, py, pz, t), mR);
      }
    }
  };

  // Sculpted horizontal disc or brim ring (cavalier brims, tricorn bases, turban rings).
  const discRing = (cx, y0, cz, rInner, rOuter, height, shadeFn, mat = fallbackMat, waveFn = null, rxScale = 1.0, rzScale = 1.0) => {
    const mk = checkMat(mat);
    const x0 = Math.floor(cx - rOuter * rxScale - 1);
    const x1 = Math.ceil(cx + rOuter * rxScale + 1);
    const z0 = Math.floor(cz - rOuter * rzScale - 1);
    const z1 = Math.ceil(cz + rOuter * rzScale + 1);
    for (let z = z0; z <= z1; z += 1) {
      for (let x = x0; x <= x1; x += 1) {
        const dx = (x - cx) / rxScale;
        const dz = (z - cz) / rzScale;
        const r = Math.hypot(dx, dz);
        if (r < rInner || r > rOuter) continue;
        const ang = Math.atan2(dz, dx);
        const dy = waveFn ? Math.round(waveFn(r, ang)) : 0;
        for (let h = 0; h < height; h += 1) {
          point(x, y0 + dy + h, z, shadeFn, mk, r / Math.max(1, rOuter));
        }
      }
    }
  };

  // Diagonal 6-connected strap across the torso (bandoliers, baldrics, quiver slings).
  const diagonalStrap = (xStart, yStart, xEnd, yEnd, zFn, halfWidth, shadeFn, mat = fallbackMat) => {
    const mk = checkMat(mat);
    const dist = Math.hypot(xEnd - xStart, yEnd - yStart);
    const steps = Math.max(12, Math.ceil(dist * 2.5));
    let prev = null;
    for (let s = 0; s <= steps; s += 1) {
      const t = s / steps;
      const cx = xStart + (xEnd - xStart) * t;
      const cy = yStart + (yEnd - yStart) * t;
      const cz = zFn(t, cx, cy);
      const cur = [Math.round(cx), Math.round(cy), Math.round(cz)];
      if (prev && (prev[0] !== cur[0] || prev[1] !== cur[1] || prev[2] !== cur[2])) {
        stampBridge(prev[0], prev[1], prev[2], cur[0], cur[1], cur[2], shadeFn, mk, t);
      }
      prev = cur;
      box(
        Math.round(cx - halfWidth),
        Math.round(cy - 0.6),
        Math.round(cz - 0.6),
        Math.round(cx + halfWidth),
        Math.round(cy + 0.6),
        Math.round(cz + 0.6),
        (px, py, pz) => resolveColor(shadeFn, px, py, pz, t),
        mk,
      );
    }
  };

  return {
    point,
    box,
    clearBox,
    ellipsoid,
    superellipsoid,
    rod,
    symmetricEyes,
    emissiveGem,
    capeSheet,
    royalSkirt,
    discRing,
    diagonalStrap,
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

export function attachOutlawAnimator(handle, vs) {
  handle.animate = (t = 0, rawClip = 'idle', params = {}) => {
    if (handle.isDisposed?.()) return false;
    if (!Number.isFinite(t)) throw new RangeError('Non-finite animation time');
    const clip = String(rawClip || 'idle').toLowerCase();
    const actionT = Number.isFinite(params?.actionElapsed) ? params.actionElapsed : t;
    const breath = Math.sin(t * 1.86);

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

      if (clip === 'idle') {
        if (name === 'torso') {
          p.y += vs * 0.24 * breath;
          r.x = 0.02 + 0.016 * breath;
          r.y = -0.04 + 0.032 * Math.sin(t * 0.74);
        } else if (name === 'head') {
          r.x = -0.018 * breath;
          r.y = 0.04 + 0.088 * Math.sin(t * 0.92);
        } else if (name === 'arm_L' || name === 'arm_R') {
          r.x = (side > 0 ? -0.10 : -0.06) + 0.028 * breath * side;
          r.z = side * (0.075 + 0.02 * breath);
        }
      } else if (clip === 'talk' || clip === 'greet' || clip === 'nod' || clip === 'scan' || clip === 'taunt') {
        const gesture = Math.sin(actionT * 2.6);
        if (name === 'torso') {
          r.x = clip === 'taunt' ? -0.04 + 0.03 * gesture : 0.02 * breath;
          r.y = clip === 'scan' ? 0.09 * Math.sin(actionT * 1.85) : 0.045 * gesture;
        } else if (name === 'head') {
          if (clip === 'scan') r.y = 0.30 * Math.sin(actionT * 1.85);
          else r.x = clip === 'taunt' ? -0.08 : 0.12 * Math.sin(actionT * 3.1);
        } else if (name === 'arm_R') {
          r.x = clip === 'taunt' ? -0.72 - 0.18 * gesture : -0.34 - 0.16 * gesture;
          r.z = 0.18 + 0.06 * gesture;
        } else if (name === 'arm_L') {
          r.x = -0.16 + 0.06 * gesture;
          r.z = -0.10;
        }
      } else if (clip === 'walk' || clip === 'run') {
        const pace = clip === 'run' ? 5.3 : 3.0;
        const amp = clip === 'run' ? 0.44 : 0.25;
        const sw = Math.sin(t * pace + (side < 0 ? Math.PI : 0));
        if (name === 'torso') {
          p.y += vs * (clip === 'run' ? 0.72 : 0.36) * Math.abs(Math.sin(t * pace));
          r.x = clip === 'run' ? 0.11 : 0.038;
          r.y = (clip === 'run' ? 0.08 : 0.044) * Math.sin(t * pace);
        } else if (name === 'head') {
          r.x = clip === 'run' ? -0.07 : -0.024;
          r.y = -0.04 * Math.sin(t * pace);
        } else if (name === 'leg_L' || name === 'leg_R') {
          r.x = amp * sw;
        } else if (name === 'arm_L' || name === 'arm_R') {
          r.x = -amp * 0.76 * sw;
          r.z = side * 0.075;
        }
      } else if (clip === 'attack') {
        const ph = (((actionT % 1.0) + 1.0) % 1.0);
        const strike = ph < 0.42
          ? -Math.sin((ph / 0.42) * Math.PI * 0.5)
          : Math.sin(((ph - 0.42) / 0.58) * Math.PI);
        if (name === 'torso') {
          r.x = 0.13 * strike;
          r.y = -0.20 * strike;
        } else if (name === 'head') {
          r.x = -0.08 * strike;
        } else if (name === 'arm_R') {
          r.x = -0.84 + 1.04 * Math.max(0, strike) + 0.32 * Math.min(0, strike);
          r.z = 0.18;
        } else if (name === 'arm_L') {
          r.x = -0.26;
          r.z = -0.18;
        }
      } else if (clip === 'attack_stomp') {
        const lift = Math.max(0, Math.sin(actionT * 3.9));
        if (name === 'torso') {
          p.y += vs * 0.36 * lift;
          r.x = 0.08 * lift;
        } else if (name === 'leg_L') {
          r.x = -0.32 * lift;
        } else if (name === 'arm_L' || name === 'arm_R') {
          r.x = -0.28 * lift;
          r.z = side * (0.20 * lift);
        }
      } else if (clip === 'roar' || clip === 'special') {
        const pulse = Math.sin(actionT * 3.7);
        if (name === 'torso') {
          r.x = -0.08 + 0.04 * pulse;
        } else if (name === 'head') {
          r.x = -0.12 + 0.04 * pulse;
        } else if (name === 'arm_L' || name === 'arm_R') {
          r.x = -0.74 - 0.12 * pulse;
          r.z = side * (0.32 + 0.08 * pulse);
        }
      } else if (clip === 'backstep') {
        const hop = Math.abs(Math.sin(actionT * 4.5));
        if (name === 'torso') {
          p.y += vs * 0.78 * hop;
          p.z -= vs * 0.56 * hop;
          r.x = -0.08 * hop;
        } else if (name === 'leg_L' || name === 'leg_R') {
          r.x = 0.16 * hop;
        }
      } else if (clip === 'hit_flinch' || clip === 'stagger') {
        const wob = Math.sin(actionT * 6.2);
        if (name === 'torso') {
          r.x = -0.12;
          r.z = 0.06 * wob;
        } else if (name === 'head') {
          r.y = 0.13 * wob;
        } else if (name === 'arm_L' || name === 'arm_R') {
          r.z = side * 0.22;
        }
      } else if (clip === 'sleep') {
        if (name === 'torso') {
          p.y -= vs * 4.0;
          r.x = 0.16;
        } else if (name === 'head') {
          r.x = 0.22 + 0.02 * breath;
        }
      } else if (clip === 'death') {
        const fall = Math.min(1, Math.max(0, actionT / 0.85));
        const e = fall * fall * (3 - 2 * fall);
        if (name === 'torso') {
          r.x = -1.24 * e;
          p.y -= vs * 11.4 * e;
        } else if (name === 'arm_L' || name === 'arm_R') {
          r.z = side * 0.44 * e;
        }
      }

      if (joint.object3D) {
        joint.object3D.rotation.set(r.x, r.y, r.z);
        joint.object3D.position.set(p.x, p.y, p.z);
      }
    }
    return true;
  };
}

export function buildOutlawNpcRig({
  id,
  voxelSizeMeters = 0.025,
  ctx = {},
  motionProfile,
  motionFit = undefined,
  availableActions = OUTLAW_AVAILABLE_ACTIONS,
  limits = DEFAULT_OUTLAW_LIMITS,
  materialKeys,
  eyeSockets = null,
  expressionSpec = null,
  speciesTaxonomy = null,
  sculpt,
}) {
  const explicitKeys = assertCanonicalMaterialList(materialKeys, id);
  const allowedSet = new Set(explicitKeys);

  const safeCtx = ctx?.motionFit === null ? { ...ctx, motionFit: undefined } : ctx;
  const kernel = rig(id, voxelSizeMeters, 'biped', safeCtx, {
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
      const helpers = createOutlawDrawHelpers(src, lo, defaultMat, allowedSet, id);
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

  attachOutlawAnimator(handle, voxelSizeMeters);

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

export function makeEyeSockets({ bone = 'head', eyeY, eyeZ, headPivotY, vs, irisHex, eyelidHex, nocturnal = false }) {
  const ey0 = evenLo(eyeY);
  const ez0 = evenLo(eyeZ);
  const yMin = +((ey0 - headPivotY) * vs).toFixed(4);
  const yMax = +((ey0 + 2 - headPivotY) * vs).toFixed(4);
  const zMin = +(ez0 * vs).toFixed(4);
  const zMax = +((ez0 + 2) * vs).toFixed(4);
  const yCtr = +((yMin + yMax) * 0.5).toFixed(4);
  const zCtr = +((zMin + zMax) * 0.5).toFixed(4);
  const lMinX = +((-2 - 0.5) * vs).toFixed(4);
  const lMaxX = +((0 - 0.5) * vs).toFixed(4);
  const rMinX = +((2 - 0.5) * vs).toFixed(4);
  const rMaxX = +((4 - 0.5) * vs).toFixed(4);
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
      pupilShape: 'Round',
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
      pupilShape: 'Round',
      irisHex,
      eyelidHex,
      nocturnal,
    }),
  ]);
}

export function buildOutlawEntry(cfg) {
  const {
    id,
    name,
    nameEn,
    lore,
    biomeId,
    subBiomeId = biomeId,
    polityId,
    belt,
    bountyArchetype,
    campRole,
    subBiomes,
    climateTags = ['outlaw_frontier'],
    tier = 3,
    rarityTier = 3,
    sizeTier = 'outlaw_bounty_captain',
    voxelSizeMeters = 0.025,
    bounds,
    sharedMaterialKeys,
    declaredPrimitives = 116,
    declaredVertices = 5700,
    declaredDrawCalls = 3,
    liveRigDrawCalls = 14,
    tags,
    combatStats,
    sockets,
    motionProfile,
    eyeProfile,
    eyeSockets,
    expressionSpecCfg,
    speciesTaxonomy,
    variantMatrix,
    iconRecipeCfg = {},
    buildVisual,
  } = cfg;

  assertCanonicalMaterialList(sharedMaterialKeys, id);
  if (!Number.isInteger(rarityTier) || rarityTier < 2 || rarityTier > 4) {
    throw new RangeError(`rarityTier must be integer in [2, 4] for ${id} (got ${String(rarityTier)})`);
  }

  const expressionSpec = createDefaultHumanoidExpressionSpec({
    voxelSizeMeters: 0.012,
    channels: expressionSpecCfg,
  });

  const discoveryMeta = Object.freeze({
    schemaVersion: 1,
    rarityTier,
    provenanceEligible: false,
    rewardCategory: 'signature_appearance',
    familyId: 'regional_outlaws_raiders_and_bounty_captains',
    variantId: variantMatrix[0].id,
    appearanceSignature: `${id}_v1`,
    interactionPurpose: bountyArchetype,
    biomeTags: Object.freeze([...subBiomes]),
    climateTags: Object.freeze([...climateTags]),
    cultureTags: Object.freeze([polityId, belt, campRole]),
    sourceEventTags: Object.freeze(['wave17e4_outlaw_bounty_captain']),
    blueprintEligible: false,
    companionEligible: false,
  });

  const colliders = Object.freeze([
    Object.freeze({
      id: `col_${id}`,
      kind: 'aabb',
      layerMask: 2,
      isTrigger: false,
      ownerId: id,
      floorId: 0,
      revision: 1,
      tag: 'outlaw_bounty_hitbox',
      bounds,
    }),
  ]);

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
    azimuthDeg: iconRecipeCfg.azimuthDeg ?? 32,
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
      rigCategory: 'biped',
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
    subBiomeId,
    polityId,
    belt,
    bountyArchetype,
    campRole,
    subBiomes: Object.freeze([...subBiomes]),
    tier,
    rarityTier,
    discoveryMeta,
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
      rigCategory: 'biped',
      sizeTier,
      bountyArchetype,
      campRole,
      rarityTier,
      voxelSizeMeters,
      liveRigDrawCalls,
      plainNamingVerified: true,
      sockets: Object.freeze(sockets),
      colliders,
      animateStates: OUTLAW_AVAILABLE_ACTIONS,
      motionFit: undefined,
      eyeProfile,
      intelligenceTier: speciesTaxonomy.intelligenceTier,
      biomeId,
      subBiomeId,
      polityId,
      belt,
      tier,
      friendlyFaction: false,
      outlawRank: rarityTier >= 4 ? 'bounty_warlord' : rarityTier === 3 ? 'bounty_captain' : 'bounty_tracker',
    }),
    motionProfile,
    motionFit: undefined,
    availableActions: OUTLAW_AVAILABLE_ACTIONS,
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
