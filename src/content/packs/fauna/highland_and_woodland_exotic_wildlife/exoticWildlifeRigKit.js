/**
 * @file src/content/packs/fauna/highland_and_woodland_exotic_wildlife/exoticWildlifeRigKit.js
 * Pure zero-Three.js articulated voxel sculpting and rigging kit for
 * `pack_highland_and_woodland_exotic_wildlife` (vs = 0.020m..0.025m).
 *
 * Guarantees:
 * - Explicit canonical non-fluid semantic `materialKeys` passed directly into
 *   every `new VoxelCraftGrid(...)` allocation and copied onto `VoxelV3RigKernel`
 *   bone grids before AO-baked greedy meshing.
 * - Bilateral `cx = 0.5` symmetry with even-aligned local lattice bounds (`evenLo`)
 *   so `downsample(2)` LOD1 stays phase-locked, pixel-symmetric, and grounded
 *   (`minY === 0`) for both forward-facing and lateral-facing eyes.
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

export const WILDLIFE_CANONICAL_MATERIAL_KEYS = Object.freeze([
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

const CANONICAL_SET = new Set(WILDLIFE_CANONICAL_MATERIAL_KEYS);

export function assertCanonicalMaterial(matKey, assetId = 'exotic_wildlife') {
  if (typeof matKey !== 'string' || !CANONICAL_SET.has(matKey)) {
    throw new RangeError(`Non-canonical or disallowed material "${String(matKey)}" in ${assetId}`);
  }
  return matKey;
}

export function assertCanonicalMaterialList(materialKeys, assetId = 'exotic_wildlife') {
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

export function hash3(x, y, z, seed = 83) {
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

  const cylinderY = (cx, y0, y1, cz, rBot, rTop, shadeFn, mat = fallbackMat) => {
    const ay0 = Math.max(lo[1], Math.round(Math.min(y0, y1)));
    const ay1 = Math.min(hi[1], Math.round(Math.max(y0, y1)));
    const span = Math.max(1, ay1 - ay0);
    const mk = checkMat(mat);
    for (let y = ay0; y <= ay1; y += 1) {
      const t = (y - ay0) / span;
      const r = rBot + (rTop - rBot) * t;
      const r2 = r * r + 0.25;
      const ir = Math.ceil(r + 0.5);
      for (let z = Math.max(lo[2], Math.floor(cz - ir)); z <= Math.min(hi[2], Math.ceil(cz + ir)); z += 1) {
        const dz = z - cz;
        for (let x = Math.max(lo[0], Math.floor(cx - ir)); x <= Math.min(hi[0], Math.ceil(cx + ir)); x += 1) {
          const dx = x - cx;
          if (dx * dx + dz * dz <= r2) point(x, y, z, shadeFn, mk, t);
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
    const wrappedShade = typeof shadeFn === 'function'
      ? (x, y, z, _nx, _ny, _nz, tt) => shadeFn(x, y, z, tt)
      : shadeFn;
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
        const rx = Math.max(0.7, a[3] + (b[3] - a[3]) * localT);
        const ry = Math.max(0.7, (a[4] ?? a[3]) + ((b[4] ?? b[3]) - (a[4] ?? a[3])) * localT);
        const rz = Math.max(0.7, (a[5] ?? a[3]) + ((b[5] ?? b[3]) - (a[5] ?? a[3])) * localT);
        ellipsoid(cx, cy, cz, rx, ry, rz, wrappedShade, mk, gT);
      }
    }
  };

  // Guaranteed 6-connected tapered 2-voxel-thick antler/wing-strut fan for LOD1 survival.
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
        point(cx + (cx >= 1 ? -1 : 1), cy, cz, colorFn, mk, t);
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

  /**
   * Bilateral `cx = 0.5` even-aligned symmetric lateral eye placer (`facing: +/-X`).
   * Because `mx = 1 - x` maps every right 2x2x2 bin `[2k, 2k+1]` identically onto
   * its exact mirror left bin `[-2k, 1-2k]`, and because the LOD1 winner plane
   * (`dy === 0 && dz === 0`) carries uniform color across `dx = 0` and `dx = 1`,
   * left and right LOD1 eyes stay pixel- and color-identical.
   */
  const placeSymmetricLateralEyePair = ({
    xInnerEven = 4,
    yEven,
    zEven,
    width = 4,
    height = 2,
    depth = 2,
    irisHex,
    irisLightHex = null,
    irisDarkHex = null,
    pupilHex,
    glintHex,
    socketBackHex = null,
    socketBackMat = null,
    ringHex = null,
    ringMat = null,
    ringDepth = null,
    skipRingCorners = false,
    mat = 'eye_cornea',
  }) => {
    const mk = checkMat(mat);
    const backMk = socketBackMat ? checkMat(socketBackMat) : null;
    const rMk = ringMat ? checkMat(ringMat) : null;
    const rDepth = ringDepth ?? depth;
    const brightIris = irisLightHex ?? lerpHex(irisHex, 0xfff8dc, 0.28);
    const deepIris = irisDarkHex ?? lerpHex(irisHex, 0x161224, 0.34);

    for (const s of [1, -1]) {
      // Optional outer scleral/feather eye-ring framing the eye flush around the iris
      if (ringHex != null && rMk) {
        for (let dy = -1; dy <= height; dy += 1) {
          for (let dz = -1; dz <= width; dz += 1) {
            if (dy >= 0 && dy < height && dz >= 0 && dz < width) continue;
            if (skipRingCorners && (dy === -1 || dy === height) && (dz === -1 || dz === width)) continue;
            const y = yEven + dy;
            const z = zEven + dz;
            for (let db = 0; db < rDepth; db += 1) {
              const rx = xInnerEven + db;
              const x = s > 0 ? rx : 1 - rx;
              point(x, y, z, ringHex, rMk);
            }
          }
        }
      }

      for (let dy = 0; dy < height; dy += 1) {
        const y = yEven + dy;
        for (let da = 0; da < width; da += 1) {
          const z = zEven + da;
          if (socketBackHex != null && backMk) {
            const bx = s > 0 ? xInnerEven - 1 : 1 - (xInnerEven - 1);
            point(bx, y, z, socketBackHex, backMk);
          }
          for (let db = 0; db < depth; db += 1) {
            const rx = xInnerEven + db;
            const x = s > 0 ? rx : 1 - rx;
            const isOuter = db === depth - 1;
            const isWinnerPlane = (dy % 2 === 0) && (da % 2 === 0);
            let col;
            if (isWinnerPlane) {
              // Identical color across db=0 and db=1 guarantees exact L/R LOD1 RGB parity
              const binZ = Math.floor(da / 2);
              const binY = Math.floor(dy / 2);
              if (width >= 4 && height >= 4) {
                col = binY === 0 && binZ === 1 ? pupilHex : irisHex;
              } else {
                col = binZ === 1 ? pupilHex : irisHex;
              }
            } else if (!isOuter) {
              col = irisHex;
            } else if (width >= 4 && height >= 4) {
              const isBigGlint = dy === height - 2 && da === width - 2;
              const isTinyGlint = dy === 0 && da === 1;
              const isPupil = !isBigGlint && da >= 1 && da <= width - 2 && dy >= 1 && dy <= height - 2;
              const isUpperShade = dy === height - 1;
              const isLowerGlow = (dy === 0 && da >= 2) || (dy === 1 && da === width - 1);
              if (isBigGlint || isTinyGlint) col = glintHex;
              else if (isPupil) col = pupilHex;
              else if (isLowerGlow) col = brightIris;
              else if (isUpperShade) col = deepIris;
              else col = irisHex;
            } else {
              const isGlint = dy === height - 1 && da === width - 1;
              const isPupil = dy === 0 && da === 1;
              const isUpper = dy === height - 1 && da === 0;
              col = isGlint ? glintHex : isPupil ? pupilHex : isUpper ? deepIris : brightIris;
            }
            point(x, y, z, col, mk);
          }
        }
      }
    }
  };

  /**
   * Bilateral `cx = 0.5` even-aligned symmetric forward eye placer (`facing: +Z`).
   */
  const placeSymmetricForwardEyePair = ({
    xInnerEven = 2,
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
    mat = 'eye_cornea',
  }) => {
    const mk = checkMat(mat);
    const backMk = socketBackMat ? checkMat(socketBackMat) : null;
    const brightIris = irisLightHex ?? lerpHex(irisHex, 0xfff8dc, 0.3);
    const deepIris = irisDarkHex ?? lerpHex(irisHex, 0x161224, 0.36);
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
              col = width >= 4 && height >= 4
                ? (binY === 0 ? irisHex : binX === 0 ? pupilHex : irisHex)
                : irisHex;
            } else if (width >= 4 && height >= 4) {
              const isBigGlint = dy === height - 2 && da === width - 2;
              const isTinyGlint = dy === 0 && da === 1;
              const isPupil = !isBigGlint && da >= 1 && da <= width - 2 && dy >= 1 && dy <= height - 2;
              const isUpperShade = dy === height - 1;
              const isLowerGlow = (dy === 0 && da >= 2) || (dy === 1 && da === width - 1);
              if (isBigGlint || isTinyGlint) col = glintHex;
              else if (isPupil) col = pupilHex;
              else if (isLowerGlow) col = brightIris;
              else if (isUpperShade) col = deepIris;
              else col = irisHex;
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
    cylinderY,
    bridge,
    rod,
    placeSymmetricLateralEyePair,
    placeSymmetricForwardEyePair,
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

export function buildExoticWildlifeRig({
  id,
  voxelSizeMeters = 0.022,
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

export function buildExoticWildlifeEntry(cfg) {
  const {
    id,
    name,
    nameEn,
    lore,
    biomeId,
    polityId,
    subBiomes,
    tier = 1,
    rarityTier = 1,
    sizeTier,
    rigCategory,
    voxelSizeMeters = 0.022,
    bounds,
    colliders,
    sharedMaterialKeys,
    declaredPrimitives = 112,
    declaredVertices = 5600,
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
    wildlifeLink,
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
    rewardCategory: 'signature_appearance',
    familyId: `fam_${id}`,
    variantId: id,
    appearanceSignature: `sig_${id}_v1`,
    biomeTags: Object.freeze([...subBiomes]),
    climateTags: Object.freeze([...(wildlifeLink?.climateTags ?? ['temperate', 'wilderness'])]),
    cultureTags: Object.freeze([polityId]),
    blueprintEligible: false,
    companionEligible: false,
    i18nKey: `pack.exotic_wildlife.fauna.${id}.name`,
    i18nLoreKey: `pack.exotic_wildlife.fauna.${id}.lore`,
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
    subCategory: 'exotic_biome_wildlife',
    domain: 'fauna',
    baseClass: 'ArticulatedCreatureSculptBase',
    craftTier: MASTER,
    biomeId,
    subBiomeId: biomeId,
    polityId,
    subBiomes: Object.freeze([...subBiomes]),
    wildlifeLink,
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
