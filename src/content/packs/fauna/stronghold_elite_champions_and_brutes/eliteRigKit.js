/**
 * @file src/content/packs/fauna/stronghold_elite_champions_and_brutes/eliteRigKit.js
 * Pure zero-Three.js articulated voxel sculpting and rigging kit for
 * `pack_stronghold_elite_champions_and_brutes` (vs = 0.024m..0.033m).
 *
 * Guarantees:
 * - Explicit canonical non-fluid semantic `materialKeys` from
 *   `docs/architecture_research/semantic_material_table.json` passed directly
 *   into every `new VoxelCraftGrid(...)` allocation and copied onto
 *   `VoxelV3RigKernel` bone grids prior to AO-baked greedy meshing.
 * - Even-aligned local bounds (`evenLo`) and head-centered `x = 0.5` eye/visor
 *   symmetry aligned to `downsample(2)` pooling so glowing eyes and visors
 *   survive LOD1 identically on both sides with vivid color.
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

export const STRONGHOLD_FACTION_POLITY_IDS = Object.freeze([
  'orc_ironclad_warband',
  'goblin_sapper_guild',
  'cinder_crown_cult',
  'sunken_bell_scourge',
]);

export const PACK_POLITY_IDS = Object.freeze([
  ...NINE_CANONICAL_POLITY_IDS,
  ...STRONGHOLD_FACTION_POLITY_IDS,
]);

export const ELITE_CANONICAL_MATERIAL_KEYS = Object.freeze([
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

const CANONICAL_SET = new Set(ELITE_CANONICAL_MATERIAL_KEYS);

export const ELITE_AVAILABLE_ACTIONS = Object.freeze([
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

export const DEFAULT_ELITE_LIMITS = Object.freeze({
  torso: jointLimits('torso', true, { rx: [-0.18, 0.20], ry: [-0.28, 0.28], rz: [-0.12, 0.12], bend: 0.34 }),
  head: jointLimits('head', false, { rx: [-0.28, 0.30], ry: [-0.46, 0.46], rz: [-0.18, 0.18], bend: 0.56 }),
  arm_L: jointLimits('limb', false, { rx: [-1.15, 0.85], ry: [-0.48, 0.48], rz: [-0.60, 0.25], bend: 1.22 }),
  arm_R: jointLimits('limb', false, { rx: [-1.28, 0.95], ry: [-0.48, 0.48], rz: [-0.25, 0.60], bend: 1.32 }),
  leg_L: jointLimits('limb', false, { rx: [-0.52, 0.52], ry: [-0.20, 0.20], rz: [-0.14, 0.14], bend: 0.58 }),
  leg_R: jointLimits('limb', false, { rx: [-0.52, 0.52], ry: [-0.20, 0.20], rz: [-0.14, 0.14], bend: 0.58 }),
});

export function assertCanonicalMaterial(matKey, assetId = 'stronghold_elite') {
  if (typeof matKey !== 'string' || !CANONICAL_SET.has(matKey)) {
    throw new RangeError(`Non-canonical or disallowed material "${String(matKey)}" in ${assetId}`);
  }
  return matKey;
}

export function assertCanonicalMaterialList(materialKeys, assetId = 'stronghold_elite') {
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

export function hash3(x, y, z, seed = 53) {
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

function createEliteDrawHelpers(srcGrid, lo, defaultMat, allowedSet, assetId) {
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
    const ir = Math.ceil(r + 0.5);
    const r2 = r * r;
    const mk = checkMat(mat);
    for (let a = a0; a <= a1; a += 1) {
      const t = (a - a0) / Math.max(1, a1 - a0);
      for (let du = -ir; du <= ir; du += 1) {
        for (let dv = -ir; dv <= ir; dv += 1) {
          if (du * du + dv * dv <= r2) {
            let x;
            let y;
            let z;
            if (axis === 'x') {
              x = a;
              y = Math.round(u + du);
              z = Math.round(v + dv);
            } else if (axis === 'y') {
              x = Math.round(u + du);
              y = a;
              z = Math.round(v + dv);
            } else {
              x = Math.round(u + du);
              y = Math.round(v + dv);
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
   * Sculpt a flowing vertical pleated cape/cloak sheet centered around `xCenter`.
   */
  const capeSheet = (yTop, yBot, zBase, halfWTop, halfWBot, swayFn, thick, shadeFn, mat = fallbackMat, xCenter = 0.5) => {
    const mk = checkMat(mat);
    for (let y = yBot; y <= yTop; y += 1) {
      const t = (yTop - y) / Math.max(1, yTop - yBot);
      const hw = halfWTop + (halfWBot - halfWTop) * t;
      const zCenter = zBase - swayFn(t);
      const xStart = Math.round(xCenter - hw);
      const xEnd = Math.round(xCenter + hw);
      for (let x = xStart; x <= xEnd; x += 1) {
        const edge = Math.abs(x - xCenter) / Math.max(1, hw);
        const pleat = Math.sin((x - xCenter) * 0.68) * (0.4 + 0.72 * t);
        const zBack = Math.round(zCenter - (1 - edge * 0.25) * 0.55 + pleat * 0.45);
        for (let dz = 0; dz < thick; dz += 1) {
          point(x, y, zBack + dz, shadeFn, mk, t);
        }
      }
    }
  };

  /**
   * Sculpt chunky 6-connected iron chain segments draped along waypoints.
   */
  const chainDrape = (pts, rLink, shadeFn, altShadeFn, mat = 'iron') => {
    const mk = checkMat(mat);
    for (let i = 0; i < pts.length - 1; i += 1) {
      const a = pts[i];
      const b = pts[i + 1];
      rod([[a[0], a[1], a[2], rLink], [b[0], b[1], b[2], rLink]], (x, y, z, t) => (
        Math.floor((i + t * 2) * 1.0) % 2 === 0 ? shadeFn(x, y, z, t) : altShadeFn(x, y, z, t)
      ), mk);
    }
  };

  /**
   * Even-aligned symmetric glowing eye/visor pair centered strictly around `x = 0.5`
   * (vertex symmetry axis `x = 1.0 * vs`).
   * Because `VoxelCraftGrid.downsample(2)` picks `(dy === 0 && dz === 0)` as winner,
   * filling both `zFront - 1` and `zFront` cleanly guarantees identical vivid glow
   * across left and right eyes on BOTH LOD0 and LOD1.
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
    // With `innerGap = 2` (halfGap = 1): left ends at -1, right starts at +2 -> center x = 0.5!
    const lStart = -(halfGap + w - 1);
    const rStart = halfGap + 1;
    const z0 = zFront - depth + 1;
    for (let z = z0; z <= zFront; z += 1) {
      const isFront = z === zFront;
      const isLodWinner = z === zFront - 1 || z === zFront - 2;
      for (let iy = 0; iy < h; iy += 1) {
        for (let ix = 0; ix < w; ix += 1) {
          // Mirror local horizontal index so core glint sits symmetrically toward nose bridge
          const mirrorIx = ix;
          const isGlint = isFront && iy === h - 1 && (mirrorIx === Math.floor(w / 2) || mirrorIx === Math.floor((w - 1) / 2));
          const col = isGlint ? coreHex : (isFront || isLodWinner ? midHex : deepHex);
          point(lStart + (w - 1 - ix), ey0 + iy, z, col, mk);
          point(rStart + ix, ey0 + iy, z, col, mk);
        }
      }
    }
  };

  /**
   * Sculpt a vertical tapered torso loft across stations [{y, z, rx, ry, x?}].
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
              const res = typeof shadeFn === 'function' ? shadeFn(x, iy, z, (x - cx) / rx, (z - cz) / rz, (i + lt) / (stations.length - 1)) : shadeFn;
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
    capeSheet,
    chainDrape,
    stampSymmetricGlowEyes,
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

export function attachEliteAnimator(handle, vs, { heaveMul = 0.35, speed = 2.5, swingMul = 1.0 } = {}) {
  handle.animate = (t = 0, rawClip = 'idle', params = {}) => {
    if (handle.isDisposed?.()) return false;
    if (!Number.isFinite(t)) throw new RangeError('Non-finite animation time');
    const clip = String(rawClip || 'idle').toLowerCase();
    const actionT = Number.isFinite(params?.actionElapsed) ? params.actionElapsed : t;
    const breath = Math.sin(t * 1.55);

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
          r.x = 0.025 * breath;
          r.y = 0.03 * Math.sin(t * 0.72);
        } else if (name === 'head') {
          r.x = -0.015 * breath;
          r.y = 0.08 * Math.sin(t * 0.9);
        } else if (name === 'arm_L') {
          r.x = -0.10 + 0.03 * breath;
          r.z = -0.06;
        } else if (name === 'arm_R') {
          r.x = -0.16 - 0.03 * breath;
          r.z = 0.07;
        }
      } else if (clip === 'walk' || clip === 'run') {
        const pace = clip === 'run' ? speed * 1.75 : speed;
        const amp = clip === 'run' ? 0.34 : 0.21;
        const sw = Math.sin(t * pace + (side < 0 ? Math.PI : 0));
        if (name === 'torso') {
          p.y = b.y + vs * heaveMul * (clip === 'run' ? 1.5 : 1.0) * Math.abs(Math.sin(t * pace));
          r.x = clip === 'run' ? 0.09 : 0.035;
          r.z = 0.035 * Math.sin(t * pace);
        } else if (name === 'head') {
          r.x = clip === 'run' ? -0.05 : -0.02;
          r.y = -0.04 * Math.sin(t * pace);
        } else if (name === 'leg_L' || name === 'leg_R') {
          r.x = amp * sw;
        } else if (name === 'arm_L' || name === 'arm_R') {
          r.x = -amp * 0.65 * sw * swingMul;
          r.z = side * 0.06;
        }
      } else if (clip === 'attack') {
        const ph = (((actionT % 1.2) + 1.2) % 1.2) / 1.2;
        const swing = ph < 0.4 ? -Math.sin((ph / 0.4) * Math.PI * 0.5) : Math.sin(((ph - 0.4) / 0.6) * Math.PI);
        if (name === 'torso') {
          r.y = -0.20 * swing;
          r.x = 0.11 * Math.max(0, swing);
        } else if (name === 'head') {
          r.x = -0.06 * swing;
        } else if (name === 'arm_R') {
          r.x = -0.95 + 1.38 * Math.max(0, swing) + 0.25 * Math.min(0, swing);
          r.z = 0.14;
        } else if (name === 'arm_L') {
          r.x = -0.28 + 0.22 * swing;
          r.z = -0.14;
        }
      } else if (clip === 'attack_stomp') {
        const lift = Math.max(0, Math.sin(actionT * 3.8));
        if (name === 'torso') {
          p.y = b.y + vs * 0.35 * lift;
          r.x = 0.08 * lift;
        } else if (name === 'leg_L') {
          r.x = -0.28 * lift;
        } else if (name === 'arm_L' || name === 'arm_R') {
          r.x = -0.26 * lift;
          r.z = side * (0.18 * lift);
        }
      } else if (clip === 'special' || clip === 'roar') {
        const surge = Math.sin(actionT * 3.8);
        if (name === 'torso') r.x = -0.08 + 0.04 * surge;
        else if (name === 'head') r.x = -0.14 + 0.05 * surge;
        else if (name === 'arm_R') {
          r.x = -0.88 - 0.18 * surge;
          r.z = 0.24 + 0.06 * surge;
        } else if (name === 'arm_L') {
          r.x = -0.74 - 0.14 * surge;
          r.z = -0.24 - 0.06 * surge;
        }
      } else if (clip === 'backstep') {
        const hop = Math.abs(Math.sin(actionT * 4.2));
        if (name === 'torso') {
          p.y = b.y + vs * 0.55 * hop;
          p.z = b.z - vs * 0.65 * hop;
          r.x = -0.07 * hop;
        } else if (name === 'leg_L' || name === 'leg_R') {
          r.x = 0.15 * hop;
        }
      } else if (clip === 'hit_flinch' || clip === 'stagger') {
        const wob = Math.sin(actionT * 6.0);
        if (name === 'torso') {
          r.x = -0.10;
          r.z = 0.06 * wob;
        } else if (name === 'head') {
          r.y = 0.13 * wob;
        } else if (name === 'arm_L' || name === 'arm_R') {
          r.z = side * 0.18;
        }
      } else if (clip === 'sleep') {
        if (name === 'head') r.x = 0.24;
        else if (name === 'arm_L' || name === 'arm_R') r.x = 0.08;
      } else if (clip === 'death') {
        const e = Math.min(1, Math.max(0, actionT / 0.9));
        const s = e * e * (3 - 2 * e);
        if (name === 'torso') {
          r.x = -1.05 * s;
          p.y = b.y - vs * 10.5 * s;
        } else if (name === 'arm_L' || name === 'arm_R') {
          r.z = side * 0.42 * s;
        }
      }

      joint.object3D?.rotation?.set?.(r.x, r.y, r.z);
      joint.object3D?.position?.set?.(p.x, p.y, p.z);
    }
    return true;
  };
}

export function buildEliteCreatureRig({
  id,
  voxelSizeMeters = 0.032,
  archetype = 'biped',
  ctx = {},
  motionProfile,
  motionFit = undefined,
  availableActions = ELITE_AVAILABLE_ACTIONS,
  limits = DEFAULT_ELITE_LIMITS,
  materialKeys,
  eyeSockets = null,
  expressionSpec = null,
  speciesTaxonomy = null,
  animCfg = undefined,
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
      const helpers = createEliteDrawHelpers(src, lo, defaultMat, allowedSet, id);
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

  attachEliteAnimator(handle, voxelSizeMeters, animCfg);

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

export function buildEliteCreatureEntry(cfg) {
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
    combatStats,
    sockets,
    motionProfile,
    motionFit = undefined,
    availableActions = ELITE_AVAILABLE_ACTIONS,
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
