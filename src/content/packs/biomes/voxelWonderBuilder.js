/**
 * @file src/content/packs/biomes/voxelWonderBuilder.js
 * V2 Sculpted Micro-Voxel Geological Wonder & Rural Transition Builder powered by
 * `src/core/VoxelCraftKernel.js` (`VoxelCraftGrid` + `buildCraftAssetHandle`, 26-neighbor
 * Baked Vertex AO, directional shading, zero random wall noise, 3-tier monotonic LOD,
 * and deterministic instanced scatter templates).
 *
 * Strict hygiene: zero Unicode Emoji, zero middle-dot chars, zero smooth Three.js primitives,
 * zero top-level Three.js instantiation.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  lerpColorHex,
  shadeColorHex,
} from '../../../core/VoxelCraftKernel.js';

const SOLID_BIT = 0x01000000;
const RGB_MASK = 0x00ffffff;

export function hashGrid2D(x, z, seed = 0) {
  let h = (Math.imul(x | 0, 374761393) ^ Math.imul(z | 0, 668265263) ^ Math.imul(seed | 0, 1442695041)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return (h ^ (h >>> 16)) >>> 0;
}

export function sampleDeterministicNoise2D(wx, wz, scale = 0.05, seed = 0) {
  const sx = wx * scale;
  const sz = wz * scale;
  const ix = Math.floor(sx);
  const iz = Math.floor(sz);
  const fx = sx - ix;
  const fz = sz - iz;
  const ux = fx * fx * (3 - 2 * fx);
  const uz = fz * fz * (3 - 2 * fz);

  const n00 = (hashGrid2D(ix, iz, seed) / 2147483647.5) - 1.0;
  const n10 = (hashGrid2D(ix + 1, iz, seed) / 2147483647.5) - 1.0;
  const n01 = (hashGrid2D(ix, iz + 1, seed) / 2147483647.5) - 1.0;
  const n11 = (hashGrid2D(ix + 1, iz + 1, seed) / 2147483647.5) - 1.0;

  const nx0 = n00 + (n10 - n00) * ux;
  const nx1 = n01 + (n11 - n01) * ux;
  return nx0 + (nx1 - nx0) * uz;
}

export function evalBiomeNoise(wx, wz, noise, scale = 0.04, seed = 101) {
  if (typeof noise === 'function') {
    const val = Number(noise(wx * scale, wz * scale));
    if (Number.isFinite(val)) return val;
  } else if (noise && typeof noise === 'object') {
    if (typeof noise.sample2D === 'function') {
      const val = Number(noise.sample2D(wx * scale, wz * scale));
      if (Number.isFinite(val)) return val;
    }
    if (typeof noise.noise2D === 'function') {
      const val = Number(noise.noise2D(wx * scale, wz * scale));
      if (Number.isFinite(val)) return val;
    }
  } else if (typeof noise === 'number' && Number.isFinite(noise)) {
    return sampleDeterministicNoise2D(wx, wz, scale, (seed + Math.trunc(noise)) | 0);
  }
  return sampleDeterministicNoise2D(wx, wz, scale, seed);
}

export function quantizeStep(value, stepMeters = 0.25) {
  return Math.round(value / stepMeters) * stepMeters;
}

export function wrapVoxelPainter(painter) {
  if (!painter || typeof painter !== 'object') {
    throw new TypeError('stampWonderFn requires a valid voxel painter object');
  }
  const hasBox = typeof painter.box === 'function';
  const hasSet = typeof painter.set === 'function';

  return {
    set(x, y, z, colorHex) {
      const ix = Math.trunc(x);
      const iy = Math.trunc(y);
      const iz = Math.trunc(z);
      if (hasSet) {
        painter.set(ix, iy, iz, colorHex);
      } else if (hasBox) {
        painter.box(ix, iy, iz, ix, iy, iz, colorHex);
      }
    },
    box(x0, y0, z0, x1, y1, z1, colorHex) {
      const ax0 = Math.min(Math.trunc(x0), Math.trunc(x1));
      const ay0 = Math.min(Math.trunc(y0), Math.trunc(y1));
      const az0 = Math.min(Math.trunc(z0), Math.trunc(z1));
      const ax1 = Math.max(Math.trunc(x0), Math.trunc(x1));
      const ay1 = Math.max(Math.trunc(y0), Math.trunc(y1));
      const az1 = Math.max(Math.trunc(z0), Math.trunc(z1));
      if (hasBox) {
        painter.box(ax0, ay0, az0, ax1, ay1, az1, colorHex);
      } else if (hasSet) {
        for (let vy = ay0; vy <= ay1; vy += 1) {
          for (let vz = az0; vz <= az1; vz += 1) {
            for (let vx = ax0; vx <= ax1; vx += 1) {
              const resolved = typeof colorHex === 'function' ? colorHex(vx, vy, vz) : colorHex;
              painter.set(vx, vy, vz, resolved);
            }
          }
        }
      }
    },
  };
}

/**
 * Legacy-compatible volume export retained for external callers.
 */
export class MicroVoxelVolume {
  constructor(sx, sy, sz, voxelSizeMeters = 0.05) {
    this.sx = sx | 0;
    this.sy = sy | 0;
    this.sz = sz | 0;
    this.voxelSizeMeters = voxelSizeMeters;
    this.strideZ = this.sx;
    this.strideY = this.sx * this.sz;
    this.data = new Uint32Array(this.sx * this.sy * this.sz);
  }

  inBounds(vx, vy, vz) {
    return vx >= 0 && vx < this.sx && vy >= 0 && vy < this.sy && vz >= 0 && vz < this.sz;
  }

  index(vx, vy, vz) {
    return vx + vz * this.strideZ + vy * this.strideY;
  }

  getRaw(vx, vy, vz) {
    if (!this.inBounds(vx, vy, vz)) return 0;
    return this.data[this.index(vx, vy, vz)];
  }

  set(vx, vy, vz, colorHex) {
    const ix = vx | 0;
    const iy = vy | 0;
    const iz = vz | 0;
    if (!this.inBounds(ix, iy, iz)) return;
    const idx = this.index(ix, iy, iz);
    this.data[idx] = colorHex ? ((SOLID_BIT | (Number(colorHex) & RGB_MASK)) >>> 0) : 0;
  }
}

export function pruneFloatingVoxels(grid) {
  if (grid && typeof grid.pruneFloatingVoxels === 'function') {
    return grid.pruneFloatingVoxels({ policy: 'ground' }).pruned;
  }
  return 0;
}

export function buildBiomeInstancedScatterTemplate(scatterSpec = {}, variantSeed = 0) {
  const count = Math.max(1, Math.trunc(scatterSpec.defaultInstanceCount ?? 6));
  const spacingM = Number(scatterSpec.segmentSpacingM ?? 5.5);
  const instanceMatrices = new Float32Array(count * 16);
  const instanceSeeds = new Uint32Array(count);

  for (let i = 0; i < count; i += 1) {
    const h = hashGrid2D(i * 17 + 3, variantSeed + 29, 907);
    const jitterZ = (((h & 0xff) / 255) - 0.5) * 0.36;
    const yawStep = i === 0 ? 0 : (((h >>> 8) & 3) === 3 ? 0.08 : 0);
    const scale = i === 0 ? 1 : 0.96 + (((h >>> 12) & 0xff) / 255) * 0.08;
    const c = Math.cos(yawStep) * scale;
    const s = Math.sin(yawStep) * scale;
    const tx = i === 0 ? 0 : Math.round((i - Math.floor(count / 2)) * spacingM * 1000) / 1000;
    const tz = Math.round(jitterZ * 1000) / 1000;

    const base = i * 16;
    instanceMatrices[base + 0] = c;
    instanceMatrices[base + 1] = 0;
    instanceMatrices[base + 2] = -s;
    instanceMatrices[base + 3] = 0;

    instanceMatrices[base + 4] = 0;
    instanceMatrices[base + 5] = scale;
    instanceMatrices[base + 6] = 0;
    instanceMatrices[base + 7] = 0;

    instanceMatrices[base + 8] = s;
    instanceMatrices[base + 9] = 0;
    instanceMatrices[base + 10] = c;
    instanceMatrices[base + 11] = 0;

    instanceMatrices[base + 12] = tx;
    instanceMatrices[base + 13] = 0;
    instanceMatrices[base + 14] = tz;
    instanceMatrices[base + 15] = 1;

    instanceSeeds[i] = h >>> 0;
  }

  return {
    maxBatchCount: Number(scatterSpec.maxBatchCount ?? 128),
    defaultScatterCount: count,
    matrixStride: 16,
    instanceMatrices,
    instanceSeeds,
  };
}

/**
 * Stamps clean, layered geological strata plinths without random single-voxel noise
 * so AO-aware greedy meshing achieves high detail on silhouettes & crevices at optimal vertex cost.
 */
function stampCleanStrataBase(g, x0, z0, x1, z1, subCol, midCol, turfCol, matStone = 1, matTurf = 2) {
  g.box(x0, 0, z0, x1, 2, z1, subCol, matStone);
  g.box(x0 + 2, 3, z0 + 2, x1 - 2, 4, z1 - 2, midCol, matStone);
  g.box(x0 + 3, 5, z0 + 3, x1 - 3, 5, z1 - 3, turfCol, matTurf);
}

/**
 * High-craft V2 micro-voxel sculptors for all 20 surface wonders & rural transitions.
 * Zero random hash noise on flat rock faces; rich stepped rock veins, waterfall foam ribbons,
 * gnarled roots, airy layered canopies, recessed joints, and rural craft props.
 */
function sculptBiomeWonderCraftGrid(spec, variantSeed = 0) {
  const shift = (variantSeed & 1) ? 1 : 0;
  const matKeys = spec.sharedMaterialKeys && spec.sharedMaterialKeys.length > 0
    ? [...spec.sharedMaterialKeys]
    : ['voxel_biome_stone_shared', 'voxel_biome_turf_shared'];
  const mStone = matKeys[0];
  const mTurf = matKeys[Math.min(1, matKeys.length - 1)];

  const vs = spec.grid.voxelSizeMeters;
  const g = new VoxelCraftGrid(spec.grid.sx, spec.grid.sy, spec.grid.sz, {
    voxelSizeMeters: vs,
    materialKeys: matKeys,
  });
  const cx = g.dimX >> 1;
  const cz = g.dimZ >> 1;

  switch (spec.id) {
    case 'c1_biome_morningstar_chalk_escarpment': {
      // 50 x 48 x 50 at 0.016m: multi-tier chalk cuesta cliff, dark flint seams, golden meadow & hawthorn tree
      const chalkBright = 0xeee9df;
      const chalkCream = 0xd9d2c4;
      const chalkShadow = 0xbdb5a4;
      const flintSeam = 0x5c5850;
      const loam = 0x85725c;
      const meadowGreen = 0x6f9633;
      const goldTurf = 0xd8ad3a;
      const bark = 0x5c3f28;

      g.box(3, 0, 3, 46, 3, 46, chalkShadow, mStone);
      g.box(4, 4, 4, 45, 5, 45, meadowGreen, mTurf);
      // Stepped cuesta cliff bench with double flint veins & vertical joint recesses
      g.box(5, 5, 5, 44, 15, 29, chalkCream, mStone);
      g.box(5, 10, 5, 44, 11, 29, flintSeam, mStone);
      g.box(6, 16, 5, 43, 25, 24, chalkBright, mStone);
      g.box(6, 21, 5, 43, 22, 24, flintSeam, mStone);
      g.box(7, 26, 5, 42, 26, 24, goldTurf, mTurf);
      // Upper cuesta crown & golden oat terrace
      g.box(9, 27, 5, 40, 34, 17, chalkCream, mStone);
      g.box(9, 31, 5, 40, 32, 17, flintSeam, mStone);
      g.box(10, 35, 5, 39, 37, 16, chalkBright, mStone);
      g.box(10, 38, 5, 39, 38, 16, loam, mStone);
      g.box(10, 39, 5, 39, 39, 16, goldTurf, mTurf);
      // Carved cliff erosion gullies & projecting chalk buttress spurs
      g.clearBox(18, 12, 23, 22, 25, 30);
      g.clearBox(31, 16, 20, 34, 26, 26);
      g.box(8, 5, 28, 16, 20, 35, chalkBright, mStone);
      g.box(8, 13, 28, 16, 14, 35, flintSeam, mStone);
      g.box(25, 5, 27, 31, 17 + shift, 33, chalkCream, mStone);
      // Windswept cliff-top hawthorn tree + boundary cairn
      g.sculptTaperedSpine(
        [
          { x: 16, y: 39, z: 11, r: 1.5, color: bark },
          { x: 15, y: 42, z: 11, r: 1.1, color: bark },
          { x: 17, y: 44, z: 10, r: 0.8, color: bark },
        ],
        { matKey: mStone, stepsPerSeg: 8 }
      );
      g.sculptLayeredCanopy(17, 45, 10, 4.5, 2.5, 4.2, {
        matKey: mTurf,
        baseColor: 0x5c8a32,
        highlightColor: 0xd8ad3a,
        shadowColor: 0x3b5c22,
        clusters: 5,
        seed: 101,
      });
      g.box(31, 40, 9, 35, 43 + shift, 13, flintSeam, mStone);
      g.box(32, 44 + shift, 10, 34, 45 + shift, 12, chalkBright, mStone);
      break;
    }

    case 'c1_biome_copperanvil_basalt_fumarole': {
      const deep = 0x23262b;
      const mid = 0x34383f;
      const cap = 0x4c5159;
      const ash = 0x696e5b;
      const sulfur = 0xdba628;
      const sulfurPale = 0xf0d264;
      const magma = 0xf77f1e;

      stampCleanStrataBase(g, 8, 8, cx * 2 - 8, cz * 2 - 8, deep, mid, ash, mStone, mTurf);
      const cols = [
        [-38, -34, -22, -18, 52 + shift, mid],
        [-20, -40, -4, -24, 68, deep],
        [2, -38, 18, -22, 58, mid],
        [20, -28, 36, -12, 44, deep],
        [-42, -14, -26, 2, 62, deep],
        [24, -6, 40, 10, 54 + shift, mid],
        [-38, 8, -22, 24, 42, mid],
        [-18, 22, -2, 38, 36, deep],
        [6, 20, 22, 36, 48, mid],
        [24, 14, 38, 28, 34, deep],
        [-28, -22, -14, -8, 46, cap],
        [12, -16, 24, -4, 40, cap],
      ];
      for (const [dx0, dz0, dx1, dz1, hTop, col] of cols) {
        // Chamfered hexagonal-like stepped column (core + X/Z bevel slabs)
        g.box(cx + dx0 + 2, 5, cz + dz0, cx + dx1 - 2, hTop - 2, cz + dz1, col, mStone);
        g.box(cx + dx0, 5, cz + dz0 + 2, cx + dx1, hTop - 2, cz + dz1 - 2, col, mStone);
        g.box(cx + dx0 + 2, hTop - 1, cz + dz0 + 2, cx + dx1 - 2, hTop, cz + dz1 - 2, cap, mStone);
      }
      // Central geothermal fumarole cone, sulfur crystal crusts & glowing magma throat
      g.box(cx - 16, 5, cz - 14, cx + 16, 15, cz + 14, mid, mStone);
      g.box(cx - 13, 16, cz - 11, cx + 13, 21, cz + 11, sulfur, mTurf);
      g.box(cx - 10, 22, cz - 8, cx + 10, 24, cz + 8, sulfurPale, mTurf);
      g.clearBox(cx - 6, 14, cz - 5, cx + 6, 25, cz + 5);
      g.box(cx - 6, 12, cz - 5, cx + 6, 15, cz + 5, magma, mTurf);
      break;
    }

    case 'c1_biome_emeraldbough_root_arch_glade': {
      const mossStone = 0x6f766a;
      const loam = 0x573b27;
      const bark = 0x6b4c35;
      const heart = 0x4f3624;
      const moss = 0x3d7c2e;
      const brightMoss = 0x61a63e;
      const water = 0x389ec9;
      const foam = 0xcaf0f8;
      const spore = 0x7ef2c2;

      // Glade floor & sunken stepped stream channel
      g.box(8, 0, 10, cx * 2 - 8, 3, cz * 2 - 10, mossStone, mStone);
      g.box(cx - 14, 3, 10, cx + 14, 4, cz * 2 - 10, water, mTurf);
      g.box(cx - 4, 4, 14, cx + 4, 4, cz * 2 - 14, foam, mTurf);
      // West & east mossy stream banks
      g.box(8, 4, 14, cx - 15, 12, cz * 2 - 14, loam, mStone);
      g.box(10, 13, 16, cx - 16, 14, cz * 2 - 16, moss, mTurf);
      g.box(cx + 15, 4, 14, cx * 2 - 8, 12, cz * 2 - 14, loam, mStone);
      g.box(cx + 16, 13, 16, cx * 2 - 10, 14, cz * 2 - 16, moss, mTurf);

      // Gnarled arching ancient root bridge + secondary braided root ribs
      g.sculptTaperedSpine(
        [
          { x: cx - 36, y: 12, z: cz, rx: 10, ry: 7, rz: 10, color: heart },
          { x: cx - 22, y: 28, z: cz - 2, rx: 7.5, ry: 6.5, rz: 7.5, color: bark },
          { x: cx, y: 44 + shift, z: cz, rx: 6.5, ry: 5.5, rz: 7.0, color: bark },
          { x: cx + 22, y: 28, z: cz + 2, rx: 7.5, ry: 6.5, rz: 7.5, color: bark },
          { x: cx + 36, y: 12, z: cz, rx: 10, ry: 7, rz: 10, color: heart },
        ],
        { matKey: mStone, stepsPerSeg: 14 }
      );
      // Emerald moss mantle & airy sylvan bough canopy atop root crown + glowing fungi shelves
      g.sculptLayeredCanopy(cx - 10, 52, cz - 3, 16, 9, 13, {
        matKey: mTurf,
        baseColor: moss,
        highlightColor: brightMoss,
        shadowColor: 0x295420,
        accentColor: spore,
        clusters: 6,
        seed: 303,
      });
      g.box(cx - 26, 22, cz + 6, cx - 20, 23, cz + 11, spore, mTurf);
      g.box(cx + 20, 23, cz - 11, cx + 26, 24, cz - 6, spore, mTurf);
      break;
    }

    case 'c1_biome_ironthorn_serrated_glacier_spire': {
      const dark = 0x2e3540;
      const slate = 0x4b5563;
      const deepIce = 0x4593c2;
      const midIce = 0x76c1e8;
      const frost = 0xc9e4f2;
      const snow = 0xeaf4fa;

      stampCleanStrataBase(g, 10, 12, cx * 2 - 10, cz * 2 - 12, dark, slate, snow, mStone, mTurf);
      // Main leaning serrated glacier spire sculpted via tapered spine + stepped sawtooth ribs
      g.sculptTaperedSpine(
        [
          { x: cx - 6, y: 5, z: cz, rx: 16, ry: 8, rz: 15, color: deepIce },
          { x: cx - 1, y: 28, z: cz - 3, rx: 12, ry: 8, rz: 11, color: midIce },
          { x: cx + 6, y: 52, z: cz - 6, rx: 8, ry: 7, rz: 7.5, color: frost },
          { x: cx + 12, y: 74 + shift, z: cz - 9, rx: 3.2, ry: 4, rz: 3.2, color: snow },
        ],
        { matKey: mTurf, stepsPerSeg: 14 }
      );
      // Secondary western sawtooth ice blade & southern crevasse fin
      g.sculptTaperedSpine(
        [
          { x: cx - 28, y: 5, z: cz + 6, rx: 10, ry: 6, rz: 11, color: deepIce },
          { x: cx - 25, y: 26, z: cz + 4, rx: 7, ry: 6, rz: 8, color: midIce },
          { x: cx - 21, y: 46, z: cz + 2, rx: 3, ry: 4, rz: 3.5, color: frost },
        ],
        { matKey: mTurf, stepsPerSeg: 10 }
      );
      g.box(cx + 12, 6, cz + 10, cx + 28, 22, cz + 24, deepIce, mTurf);
      g.box(cx + 15, 23, cz + 13, cx + 25, 30, cz + 21, frost, mTurf);
      g.box(cx - 14, 6, cz + 18, cx - 2, 13, cz + 28, dark, mStone);
      break;
    }

    case 'c1_biome_steppe_ochre_yardang_mesa': {
      const sand = 0xe2b37c;
      const sandShadow = 0xc9965d;
      const darkRed = 0x7c3b1e;
      const red = 0xb85230;
      const ochre = 0xd67e4b;
      const cap = 0xc98b4c;
      const scrub = 0x8f8349;

      stampCleanStrataBase(g, 8, 10, cx * 2 - 8, cz * 2 - 10, sandShadow, sand, ochre, mStone, mTurf);
      // Wind-undercut narrow yardang neck (y = 6..18)
      g.box(cx - 32, 6, cz - 14, cx + 32, 12, cz + 8, darkRed, mStone);
      g.box(cx - 30, 13, cz - 12, cx + 30, 19, cz + 6, red, mStone);
      // Overhanging stratified ochre mesa table with wind-fluted horizontal grooves
      g.box(cx - 38, 20, cz - 18, cx + 38, 28, cz + 12, ochre, mStone);
      g.box(cx - 40, 29, cz - 19, cx + 40, 37, cz + 13, red, mStone);
      g.box(cx - 37, 38, cz - 17, cx + 37, 44, cz + 11, darkRed, mStone);
      g.box(cx - 35, 45, cz - 16, cx + 35, 51 + shift, cz + 10, cap, mStone);
      g.clearBox(cx - 12, 24, cz + 10, cx + 8, 36, cz + 15); // wind-carved alcove notch
      // Mesa top steppe scrub cushions & parallel companion yardang fin
      g.box(cx - 22, 52 + shift, cz - 10, cx + 18, 53 + shift, cz + 4, scrub, mTurf);
      g.box(cx - 28, 6, cz + 20, cx + 24, 15, cz + 32, darkRed, mStone);
      g.box(cx - 24, 16, cz + 22, cx + 20, 24, cz + 30, red, mStone);
      g.box(cx - 20, 25, cz + 23, cx + 16, 28, cz + 29, cap, mStone);
      break;
    }

    case 'c1_biome_greyharbor_tidal_coral_arch': {
      const wet = 0x9b927d;
      const shell = 0xc7bfa8;
      const chalk = 0xdcd2bc;
      const pool = 0x289fb5;
      const foam = 0xd6f5fa;
      const coralRose = 0xe0785c;
      const coralAmber = 0xf2b87e;
      const grass = 0x629644;

      g.box(8, 0, 10, cx * 2 - 8, 4, cz * 2 - 10, wet, mStone);
      g.box(cx - 22, 4, 16, cx + 22, 5, cz * 2 - 16, pool, mTurf);
      g.box(cx - 18, 5, cz - 3, cx - 14, 5, cz + 5, foam, mTurf);
      g.box(cx + 14, 5, cz - 5, cx + 18, 5, cz + 4, foam, mTurf);
      // Fringing coral shelves
      g.box(cx - 36, 5, cz + 14, cx - 18, 9, cz + 30, coralRose, mTurf);
      g.box(cx + 18, 5, cz - 30, cx + 36, 9, cz - 14, coralAmber, mTurf);
      g.box(cx + 20, 5, cz + 16, cx + 34, 8, cz + 28, coralRose, mTurf);
      // Twin wave-sculpted headland piers + stepped sea arch & saltgrass crown
      g.box(cx - 42, 5, cz - 18, cx - 18, 24, cz + 18, wet, mStone);
      g.box(cx - 38, 25, cz - 16, cx - 16, 38, cz + 16, shell, mStone);
      g.box(cx + 18, 5, cz - 18, cx + 42, 24, cz + 18, wet, mStone);
      g.box(cx + 16, 25, cz - 16, cx + 38, 38, cz + 16, shell, mStone);
      g.box(cx - 30, 39, cz - 14, cx - 8, 46, cz + 14, shell, mStone);
      g.box(cx + 8, 39, cz - 14, cx + 30, 46, cz + 14, shell, mStone);
      g.box(cx - 18, 45, cz - 12, cx + 18, 53, cz + 12, chalk, mStone);
      g.box(cx - 24, 54, cz - 10, cx + 24, 55 + shift, cz + 10, grass, mTurf);
      break;
    }

    case 'c1_biome_astral_meteor_fulgurite_crater': {
      const floor = 0x232531;
      const gneiss = 0x45495e;
      const scree = 0x63687d;
      const lichen = 0x7e86a8;
      const violet = 0x5e4d82;
      const cyan = 0x54cae0;
      const coreWhite = 0xdff8ff;

      g.box(8, 0, 8, cx * 2 - 8, 4, cz * 2 - 8, gneiss, mStone);
      g.box(cx - 28, 4, cz - 28, cx + 28, 5, cz + 28, floor, mStone);
      // Polygonal stepped impact crater rim walls
      g.box(cx - 36, 5, 10, cx + 36, 18, 24, gneiss, mStone);
      g.box(cx - 30, 19, 12, cx + 30, 24, 22, scree, mStone);
      g.box(cx - 36, 5, cz * 2 - 24, cx + 36, 16, cz * 2 - 10, gneiss, mStone);
      g.box(cx - 28, 17, cz * 2 - 22, cx + 28, 22, cz * 2 - 12, lichen, mTurf);
      g.box(10, 5, 24, 24, 20, cz * 2 - 24, gneiss, mStone);
      g.box(12, 21, 28, 22, 26, cz * 2 - 28, scree, mStone);
      g.box(cx * 2 - 24, 5, 24, cx * 2 - 10, 20, cz * 2 - 24, gneiss, mStone);
      g.box(cx * 2 - 22, 21, 28, cx * 2 - 12, 25, cz * 2 - 28, lichen, mTurf);
      // Radial melt ribs & central crystalline fulgurite spire
      g.box(cx - 16, 6, cz - 4, cx + 16, 11, cz + 4, violet, mStone);
      g.box(cx - 4, 6, cz - 16, cx + 4, 11, cz + 16, violet, mStone);
      g.box(cx - 10, 11, cz - 10, cx + 10, 28, cz + 10, violet, mStone);
      g.box(cx - 7, 29, cz - 7, cx + 7, 48, cz + 7, cyan, mTurf);
      g.box(cx - 4, 49, cz - 4, cx + 4, 64 + shift, cz + 4, violet, mStone);
      g.box(cx - 2, 65 + shift, cz - 2, cx + 2, 72 + shift, cz + 2, coreWhite, mTurf);
      break;
    }

    case 'c1_biome_mistfen_peat_spring_terraces': {
      const peat = 0x3a2c22;
      const moss = 0x496b3a;
      const buff = 0xc8bea6;
      const cream = 0xe8e1d2;
      const aqua = 0x3cc4ba;
      const foam = 0xdff9fb;

      stampCleanStrataBase(g, 8, 10, cx * 2 - 8, cz * 2 - 10, peat, peat, moss, mStone, mTurf);
      // 4 cascading travertine mineral pools with cream rimstone dams & white waterfall lips
      // Pool 1 (SE)
      g.box(cx - 10, 6, cz + 4, cx + 40, 12, cz + 38, buff, mStone);
      g.box(cx - 8, 13, cz + 6, cx + 38, 14, cz + 36, cream, mStone);
      g.box(cx - 4, 14, cz + 10, cx + 34, 14, cz + 32, aqua, mTurf);
      // Pool 2 (SW)
      g.box(cx - 40, 6, cz - 6, cx + 8, 19, cz + 28, buff, mStone);
      g.box(cx - 38, 20, cz - 4, cx + 6, 21, cz + 26, cream, mStone);
      g.box(cx - 34, 21, cz, cx + 2, 21, cz + 22, aqua, mTurf);
      g.box(cx + 4, 14, cz + 12, cx + 8, 21, cz + 18, foam, mTurf);
      // Pool 3 (NE)
      g.box(cx - 12, 6, cz - 34, cx + 36, 28, cz + 4, buff, mStone);
      g.box(cx - 10, 29, cz - 32, cx + 34, 30, cz + 2, cream, mStone);
      g.box(cx - 6, 30, cz - 28, cx + 30, 30, cz - 2, aqua, mTurf);
      g.box(cx - 6, 21, cz + 2, cx + 2, 30, cz + 5, foam, mTurf);
      // Pool 4 (NW source terrace)
      g.box(cx - 38, 6, cz - 38, cx + 2, 38 + shift, cz - 8, buff, mStone);
      g.box(cx - 36, 39 + shift, cz - 36, cx, 40 + shift, cz - 10, cream, mStone);
      g.box(cx - 32, 40 + shift, cz - 32, cx - 4, 40 + shift, cz - 14, aqua, mTurf);
      g.box(cx - 2, 30, cz - 22, cx + 2, 40 + shift, cz - 16, foam, mTurf);
      break;
    }

    case 'c1_biome_clockwork_ruststone_aqueduct_gorge': {
      const iron = 0x783520;
      const rust = 0xa1482a;
      const ochre = 0xc2673d;
      const turf = 0x8c7e47;
      const ashlar = 0x8a857a;
      const ashlarLight = 0xaba598;
      const water = 0x398da8;
      const brass = 0xc99c3c;

      g.box(8, 0, 10, cx * 2 - 8, 4, cz * 2 - 10, iron, mStone);
      g.box(cx - 14, 4, 10, cx + 14, 5, cz * 2 - 10, water, mTurf);
      // Stratified hematite-ruststone gorge walls
      for (const side of [-1, 1]) {
        const xIn = side < 0 ? 8 : cx + 18;
        const xOut = side < 0 ? cx - 18 : cx * 2 - 8;
        g.box(xIn, 5, 14, xOut, 18, cz * 2 - 14, rust, mStone);
        g.box(xIn, 19, 14, xOut, 30, cz * 2 - 14, iron, mStone);
        g.box(xIn, 31, 14, xOut, 42, cz * 2 - 14, ochre, mStone);
        g.box(xIn, 43, 16, xOut, 44, cz * 2 - 16, turf, mTurf);
      }
      // Dressed-stone arched aqueduct piers & spanning keystone vault
      g.box(cx - 22, 28, cz - 10, cx - 12, 42, cz + 10, ashlar, mStone);
      g.box(cx + 12, 28, cz - 10, cx + 22, 42, cz + 10, ashlar, mStone);
      g.box(cx - 14, 38, cz - 10, cx + 14, 43, cz + 10, ashlar, mStone);
      // Ancient masonry water conduit deck & brass survey beacon
      g.box(cx - 38, 44, cz - 10, cx + 38, 47, cz + 10, ashlar, mStone);
      g.box(cx - 38, 48, cz - 10, cx + 38, 52, cz - 7, ashlarLight, mStone);
      g.box(cx - 38, 48, cz + 7, cx + 38, 52, cz + 10, ashlarLight, mStone);
      g.box(cx - 38, 48, cz - 6, cx + 38, 49, cz + 6, water, mTurf);
      g.box(cx - 4, 53, cz + 7, cx + 4, 57 + shift, cz + 10, brass, mTurf);
      break;
    }

    case 'c1_biome_saltflat_mirror_prism_basin': {
      const marl = 0x8fa0b5;
      const crust = 0xe2e8f0;
      const pure = 0xf5f7fa;
      const brine = 0xe09aa6;
      const halite = 0xfafcff;
      const iceSalt = 0xd6e8fd;

      g.box(8, 0, 8, cx * 2 - 8, 3, cz * 2 - 8, marl, mStone);
      g.box(10, 4, 10, cx * 2 - 10, 5, cz * 2 - 10, crust, mStone);
      g.box(cx - 34, 5, cz - 32, cx + 34, 5, cz + 32, brine, mTurf);
      // Polygonal raised salt-ridge causeways
      g.box(cx - 42, 6, 12, cx + 42, 7, 22, pure, mStone);
      g.box(cx - 42, 6, cz * 2 - 22, cx + 42, 7, cz * 2 - 12, pure, mStone);
      g.box(cx - 20, 6, cz - 18, cx + 20, 9, cz + 18, pure, mStone);
      // Interlocking cubic halite crystal prism clusters
      g.box(cx - 12, 10, cz - 10, cx + 6, 32, cz + 8, halite, mStone);
      g.box(cx - 7, 33, cz - 5, cx + 3, 45 + shift, cz + 5, iceSalt, mTurf);
      g.box(cx + 3, 10, cz - 15, cx + 17, 27, cz + 1, iceSalt, mTurf);
      g.box(cx - 17, 10, cz + 3, cx - 4, 24, cz + 16, iceSalt, mTurf);
      g.box(cx + 22, 6, cz + 14, cx + 36, 20, cz + 28, halite, mStone);
      g.box(cx - 36, 6, cz - 28, cx - 22, 22, cz - 14, halite, mStone);
      break;
    }

    case 'c1_biome_autumn_pothole_cascade_gorge': {
      const dark = 0x4f565d;
      const blue = 0x6b737b;
      const aqua = 0x52b3d6;
      const foam = 0xe0f6fc;
      const crimson = 0xc94926;
      const amber = 0xdc8529;
      const moss = 0x688c3b;
      const bark = 0x543826;

      // Lower plunge pothole pool (south)
      g.box(10, 0, 10, cx * 2 - 10, 4, cz * 2 - 10, dark, mStone);
      g.box(cx - 20, 4, cz + 10, cx + 20, 5, cz + 38, aqua, mTurf);
      g.box(10, 5, cz + 8, cx - 21, 18, cz + 42, blue, mStone);
      g.box(cx + 21, 5, cz + 8, cx * 2 - 10, 18, cz + 42, blue, mStone);
      // Middle granite shelf & carved pothole pool + lower white-foam waterfall ribbon
      g.box(10, 5, cz - 18, cx * 2 - 10, 19, cz + 8, dark, mStone);
      g.box(cx - 17, 19, cz - 14, cx + 17, 20, cz + 5, aqua, mTurf);
      g.box(cx - 9, 5, cz + 7, cx + 9, 20, cz + 10, foam, mTurf);
      g.box(10, 20, cz - 18, cx - 18, 30, cz + 7, blue, mStone);
      g.box(cx + 18, 20, cz - 18, cx * 2 - 10, 30, cz + 7, blue, mStone);
      g.box(cx + 19, 31, cz - 16, cx * 2 - 12, 32, cz + 5, moss, mTurf);
      // Upper headwater ledge & upper waterfall ribbon (north)
      g.box(10, 20, 10, cx * 2 - 10, 35, cz - 18, blue, mStone);
      g.box(cx - 14, 35, 10, cx + 14, 36, cz - 20, aqua, mTurf);
      g.box(cx - 9, 20, cz - 19, cx + 9, 36, cz - 16, foam, mTurf);
      g.box(10, 36, 10, cx - 16, 44 + shift, cz - 20, dark, mStone);
      g.box(cx + 16, 36, 10, cx * 2 - 10, 44, cz - 20, dark, mStone);
      // Autumn crimson & amber maple tree crowns overlooking gorge
      g.box(cx - 32, 45 + shift, 18, cx - 28, 52 + shift, 22, bark, mStone);
      g.sculptLayeredCanopy(cx - 30, 56 + shift, 20, 13, 7, 12, {
        matKey: mTurf,
        baseColor: crimson,
        highlightColor: amber,
        shadowColor: 0x7d2916,
        clusters: 5,
        seed: 1101,
      });
      g.box(cx + 28, 45, 18, cx + 32, 51, 22, bark, mStone);
      g.sculptLayeredCanopy(cx + 30, 55, 20, 12, 7, 11, {
        matKey: mTurf,
        baseColor: amber,
        highlightColor: 0xf2b84b,
        shadowColor: crimson,
        clusters: 5,
        seed: 1102,
      });
      break;
    }

    case 'c1_biome_highland_heather_tor_moor': {
      const peat = 0x4e4238;
      const grass = 0x59783c;
      const purple = 0x7d497b;
      const lilac = 0x9e6398;
      const gDark = 0x67645e;
      const gMid = 0x827f78;
      const gPale = 0x9e9a90;
      const lichen = 0xc99c38;

      stampCleanStrataBase(g, 8, 10, cx * 2 - 8, cz * 2 - 10, peat, peat, grass, mStone, mTurf);
      g.box(cx - 38, 6, cz - 32, cx + 38, 11, cz + 32, peat, mStone);
      g.box(cx - 38, 12, cz - 32, cx + 4, 13, cz + 32, purple, mTurf);
      g.box(cx + 5, 12, cz - 32, cx + 38, 13, cz + 32, lilac, mTurf);
      // Stacked horizontal-jointed weathered granite tor courses with recessed joint seams
      g.box(cx - 26, 14, cz - 18, cx + 10, 23, cz + 14, gDark, mStone);
      g.box(cx - 28, 24, cz - 16, cx + 8, 31, cz + 12, gMid, mStone);
      g.box(cx - 23, 32, cz - 14, cx + 5, 40, cz + 10, gDark, mStone);
      g.box(cx - 26, 41, cz - 12, cx + 7, 48, cz + 8, gPale, mStone);
      g.box(cx - 19, 49, cz - 10, cx + 1, 55 + shift, cz + 5, gMid, mStone);
      g.box(cx - 18, 48, cz + 8, cx - 6, 48, cz + 9, lichen, mTurf);
      // Secondary eastern granite tor & fallen joint slabs
      g.box(cx + 14, 14, cz - 12, cx + 32, 25, cz + 10, gMid, mStone);
      g.box(cx + 16, 26, cz - 10, cx + 30, 35, cz + 8, gDark, mStone);
      g.box(cx + 18, 36, cz - 8, cx + 32, 42, cz + 6, gPale, mStone);
      g.box(cx - 14, 14, cz + 18, cx + 8, 18, cz + 28, gMid, mStone);
      break;
    }

    // --- 8 C5 Rural & Surface Transition Micro-Landscapes (0.040m, 110x80x110) ---
    case 'c5_bio_mossy_flagstone_terrace_steps': {
      const loam = 0x4e3a2a;
      const turf = 0x46732b;
      const moss = 0x669c3c;
      const fDark = 0x575c55;
      const fMid = 0x757b72;
      const fLight = 0x949a90;
      const cheek = 0x67635c;

      g.box(10, 0, 8, 99, 4, 101, loam, mStone);
      g.box(10, 5, 8, 99, 6, 101, turf, mStone);
      // Sloped sub-earth terrace core rising toward -Z
      g.box(14, 7, 8, 95, 16, 68, loam, mStone);
      g.box(14, 17, 8, 95, 26, 42, loam, mStone);
      g.box(14, 27, 8, 95, 32, 24, turf, mStone);
      // Flanking dry-stone retaining cheek walls & capped piers
      for (const [x0, x1] of [[22, 30], [79, 87]]) {
        g.box(x0, 7, 12, x1, 24, 90, cheek, mStone);
        g.box(x0, 25, 12, x1, 36, 44, fDark, mStone);
        g.box(x0 - 1, 37, 12, x1 + 1, 38, 26, fLight, mStone);
        g.box(x0 - 1, 25, 80, x1 + 1, 28 + shift, 90, fLight, mStone);
      }
      // 7 staggered ashlar flagstone steps with recessed moss seams
      for (let s = 0; s < 7; s += 1) {
        const z0 = 80 - s * 10;
        const z1 = z0 + 9;
        const yTop = 9 + s * 4;
        g.box(31, 7, z0, 78, yTop - 1, z1, fDark, mStone);
        g.box(31, yTop, z0 + 1, 62, yTop, z1, s % 2 === 0 ? fLight : fMid, mStone);
        g.box(63, yTop, z0 + 1, 64, yTop, z1, moss, mStone);
        g.box(65, yTop, z0 + 1, 78, yTop, z1, s % 2 === 0 ? fMid : fLight, mStone);
      }
      g.box(31, 34, 12, 78, 35, 20, fLight, mStone);
      break;
    }

    case 'c5_bio_dry_stone_lichen_field_wall': {
      const earth = 0x543e2c;
      const turf = 0x4d7c2e;
      const moss = 0x689f38;
      const rDark = 0x52504b;
      const rMid = 0x737068;
      const rLight = 0x928e83;
      const lichen = 0xc99a36;

      g.box(8, 0, 14, 101, 4, 85, earth, mStone);
      g.box(8, 5, 14, 101, 6, 85, turf, mStone);
      g.box(12, 7, 38, 86, 8, 60, moss, mStone);
      // Main dry-laid rubble field wall along X with batter & vertical coping stones
      g.box(12, 9, 42, 76, 17, 56, rDark, mStone);
      g.box(13, 18, 43, 76, 25, 55, rMid, mStone);
      for (let cxp = 14; cxp <= 70; cxp += 7) {
        g.box(cxp, 26, 43, cxp + 4, 29, 55, rLight, mStone);
      }
      // L-return rubble wall spur heading south (+Z)
      g.box(68, 9, 56, 80, 17, 82, rDark, mStone);
      g.box(69, 18, 56, 79, 25, 82, rMid, mStone);
      g.box(69, 26, 62, 79, 29, 80, rLight, mStone);
      // Stout corner pier & stepped capstone + crustose gold lichen cushions
      g.box(64, 9, 38, 84, 32, 58, rMid, mStone);
      g.box(63, 33, 37, 85, 35, 59, rDark, mStone);
      g.box(66, 36, 40, 82, 39 + shift, 56, rLight, mStone);
      g.box(22, 20, 56, 36, 24, 56, lichen, mStone);
      g.box(46, 22, 42, 58, 25, 42, moss, mStone);
      g.box(67, 30, 38, 79, 32, 38, lichen, mStone);
      break;
    }

    case 'c5_bio_split_rail_pasture_timber_fence': {
      const soil = 0x523b29;
      const grass = 0x528230;
      const clover = 0x70a33e;
      const track = 0x785c42;
      const cobble = 0x6e6b64;
      const oakDark = 0x593a22;
      const oakRail = 0x7d5436;
      const iron = 0x2f343a;
      const amber = 0xfbbf24;

      g.box(8, 0, 14, 101, 4, 85, soil, mStone);
      g.box(8, 5, 14, 101, 6, 58, grass, mStone);
      g.box(8, 5, 59, 101, 6, 85, track, mStone);
      g.box(12, 6, 18, 56, 6, 38, clover, mStone);
      // 3 stone-collared mortised oak posts + tall corner lantern post
      for (const px of [16, 46]) {
        g.box(px - 2, 7, 45, px + 6, 9, 53, cobble, mStone);
        g.box(px, 10, 47, px + 4, 34, 51, oakDark, mStone);
      }
      g.box(72, 7, 43, 86, 11, 57, cobble, mStone);
      g.box(76, 12, 47, 82, 50 + shift, 53, oakDark, mStone);
      // Twin upper & lower mortised split-oak rails
      g.box(20, 16, 48, 46, 19, 50, oakRail, mStone);
      g.box(50, 16, 48, 76, 19, 50, oakRail, mStone);
      g.box(20, 26, 48, 46, 29, 50, oakRail, mStone);
      g.box(50, 26, 48, 76, 29, 50, oakRail, mStone);
      // Cantilevered wrought-iron arm & warm amber oil lantern
      g.box(77, 46 + shift, 53, 81, 48 + shift, 66, iron, mStone);
      g.box(78, 42 + shift, 53, 80, 46 + shift, 57, iron, mStone);
      g.box(76, 36 + shift, 61, 82, 45 + shift, 67, amber, mStone);
      g.box(75, 34 + shift, 60, 83, 35 + shift, 68, iron, mStone);
      break;
    }

    case 'c5_bio_harvest_golden_haystack_fork': {
      const loam = 0x4f3826;
      const stubble = 0xa87e28;
      const pallet = 0x634227;
      const shadow = 0xb57c1c;
      const gold = 0xd99e26;
      const sun = 0xf2c14e;
      const rope = 0x85613a;
      const iron = 0x475569;

      g.box(10, 0, 10, 99, 4, 99, loam, mStone);
      g.box(10, 5, 10, 99, 6, 99, stubble, mStone);
      g.box(24, 7, 26, 72, 9, 74, pallet, mStone);
      // Stepped overhanging golden haystack with hemp binding belt & domed crown
      g.box(28, 10, 30, 68, 22, 70, shadow, mStone);
      g.box(24, 23, 26, 72, 34, 74, gold, mStone);
      g.box(23, 27, 25, 73, 29, 75, rope, mStone);
      g.box(28, 35, 30, 68, 45, 70, gold, mStone);
      g.box(34, 46, 36, 62, 54, 64, sun, mStone);
      g.box(41, 55, 43, 55, 60 + shift, 57, sun, mStone);
      // Companion rectangular straw bale
      g.box(73, 7, 38, 90, 19, 62, gold, mStone);
      g.box(73, 13, 47, 90, 15, 53, rope, mStone);
      // Leaning ash-wood pitchfork with 3 iron tines anchored into haystack & bale
      g.box(68, 18, 72, 76, 22, 75, iron, mStone);
      g.box(68, 12, 73, 69, 18, 74, iron, mStone);
      g.box(72, 12, 73, 73, 18, 74, iron, mStone);
      g.box(75, 12, 73, 76, 18, 74, iron, mStone);
      g.sculptTaperedSpine(
        [
          { x: 72, y: 22, z: 73, r: 1.4, color: pallet },
          { x: 76, y: 38, z: 71, r: 1.3, color: pallet },
          { x: 80, y: 54, z: 69, r: 1.2, color: pallet },
        ],
        { matKey: mStone, stepsPerSeg: 12 }
      );
      break;
    }

    case 'c5_bio_brook_stepping_stones_driftwood': {
      const gravel = 0x4a5054;
      const water = 0x3898b8;
      const foam = 0xb5ecfa;
      const pebble = 0x8c857a;
      const moss = 0x4b7d31;
      const slateWet = 0x334155;
      const slateDry = 0x64748b;
      const wood = 0x8f775d;

      g.box(8, 0, 8, 101, 4, 101, gravel, mStone);
      g.box(32, 5, 8, 77, 6, 101, water, mStone);
      // West & east pebble beaches & mossy banks
      g.box(8, 5, 8, 31, 9, 101, pebble, mStone);
      g.box(8, 10, 14, 21, 15, 95, moss, mStone);
      g.box(78, 5, 8, 101, 9, 101, pebble, mStone);
      g.box(88, 10, 14, 101, 15, 95, moss, mStone);
      // 6 arcing blue-slate stepping stones + upstream white riffle foam
      const stones = [
        [32, 44, 42, 54],
        [45, 38, 55, 48],
        [58, 45, 68, 55],
        [69, 52, 78, 62],
        [40, 62, 50, 72],
        [54, 68, 64, 78],
      ];
      for (const [x0, z0, x1, z1] of stones) {
        g.box(x0, 5, z0, x1, 9, z1, slateWet, mStone);
        g.box(x0 + 1, 10, z0 + 1, x1 - 1, 11, z1 - 1, slateDry, mStone);
        g.box(x0 + 1, 6, z0 - 2, x1 - 1, 6, z0 - 1, foam, mStone);
      }
      // Stranded forked driftwood trunk across eastern gravel bar
      g.sculptTaperedSpine(
        [
          { x: 64, y: 9, z: 22, r: 3.2, color: wood },
          { x: 78, y: 12, z: 25, r: 2.6, color: wood },
          { x: 92, y: 18 + shift, z: 23, r: 1.6, color: wood },
        ],
        { matKey: mStone, stepsPerSeg: 10 }
      );
      g.sculptTaperedSpine(
        [
          { x: 78, y: 12, z: 25, r: 2.2, color: wood },
          { x: 88, y: 16, z: 33, r: 1.3, color: wood },
        ],
        { matKey: mStone, stepsPerSeg: 8 }
      );
      break;
    }

    case 'c5_bio_roadside_moss_cairn_wayshrine': {
      const loam = 0x4d3c2d;
      const moss = 0x4a782d;
      const flag = 0x75736c;
      const stone = 0x5c5b55;
      const slate = 0x475569;
      const cairn = 0x96938b;
      const cloth = 0xb91c1c;
      const glow = 0xfbbf24;

      g.box(8, 0, 14, 101, 4, 85, loam, mStone);
      g.box(8, 5, 14, 101, 6, 85, moss, mStone);
      g.box(18, 6, 48, 90, 7, 80, flag, mStone);
      // Wayside stone shrine (-X) with stepped plinth, recessed candle niche & pitched slate roof
      g.box(20, 7, 28, 52, 12, 56, flag, mStone);
      g.box(24, 13, 32, 48, 34, 52, stone, mStone);
      g.clearBox(30, 15, 42, 42, 29, 53);
      g.box(33, 15, 44, 39, 22, 48, glow, mStone);
      g.sculptPitchedGableRoof({
        x0: 23,
        x1: 49,
        yBase: 35,
        z0: 31,
        z1: 53,
        overhang: 3,
        pitchSlope: 0.65,
        ridgeAlongZ: true,
        shinglePrimary: slate,
        shingleSecondary: stone,
        trimColor: moss,
        gableFillColor: stone,
        roofMat: mStone,
        wallMat: mStone,
        trimMat: mStone,
      });
      // 6-tier stacked pilgrim stone cairn (+X) bound with crimson prayer cloth
      g.box(62, 7, 32, 88, 15, 56, stone, mStone);
      g.box(65, 16, 35, 85, 24, 53, cairn, mStone);
      g.box(64, 22, 34, 86, 24, 54, cloth, mStone);
      g.box(68, 25, 38, 82, 34, 50, cairn, mStone);
      g.box(71, 35, 41, 79, 43, 47, stone, mStone);
      g.box(73, 44, 42, 77, 50 + shift, 46, cairn, mStone);
      break;
    }

    case 'c5_bio_travertine_tiered_spring_seep': {
      const base = 0x7d7668;
      const ochre = 0xc7b089;
      const cream = 0xe8dfc8;
      const aqua = 0x38b2ac;
      const deep = 0x1d7a8c;
      const foam = 0xe0f7fa;
      const moss = 0x4f8030;

      g.box(8, 0, 8, 101, 4, 101, base, mStone);
      // Lowest travertine basin
      g.box(12, 5, 12, 97, 11, 97, ochre, mStone);
      g.box(22, 11, 58, 86, 11, 90, aqua, mStone);
      g.box(10, 5, 84, 24, 12, 99, moss, mStone);
      g.box(84, 5, 82, 99, 12, 99, moss, mStone);
      // Mid-lower rimstone dam & deep mineral basin
      g.box(16, 12, 12, 93, 21, 58, cream, mStone);
      g.box(26, 21, 36, 82, 21, 52, deep, mStone);
      g.box(46, 12, 58, 62, 21, 60, foam, mStone);
      // Mid-upper rimstone dam & turquoise pool
      g.box(20, 22, 12, 89, 32, 36, ochre, mStone);
      g.box(24, 32, 15, 85, 33, 34, cream, mStone);
      g.box(30, 33, 18, 78, 33, 30, aqua, mStone);
      g.box(48, 22, 36, 60, 33, 38, foam, mStone);
      // Uppermost mossy rock seep headwall & bubbling source vent
      g.box(28, 34, 10, 80, 48 + shift, 20, base, mStone);
      g.box(30, 49 + shift, 10, 78, 51 + shift, 18, moss, mStone);
      g.box(50, 34, 20, 58, 44, 22, foam, mStone);
      break;
    }

    default: {
      // c5_bio_rutted_cobble_verge_milestone
      const sub = 0x4c3a2b;
      const cobbleMid = 0x736f67;
      const cobbleLight = 0x918c82;
      const rut = 0x574230;
      const curb = 0x5c5b57;
      const turf = 0x4c7d2d;
      const stone = 0xd6cfc2;
      const plaque = 0xd97706;

      g.box(8, 0, 14, 101, 4, 85, sub, mStone);
      g.box(8, 5, 44, 101, 7, 85, cobbleMid, mStone);
      g.box(8, 5, 14, 101, 9, 43, turf, mStone);
      // Sunken wagon wheel ruts & crowned cobble median
      g.box(8, 7, 54, 101, 7, 59, rut, mStone);
      g.box(8, 7, 72, 101, 7, 77, rut, mStone);
      g.box(8, 8, 61, 101, 8, 70, cobbleLight, mStone);
      // Dressed granite curb stones with drainage gap
      g.box(8, 8, 43, 46, 11, 47, curb, mStone);
      g.box(54, 8, 43, 101, 11, 47, curb, mStone);
      // Carved limestone milestone obelisk on mossy plinth with recessed brass crown plaque
      g.box(36, 10, 20, 62, 16, 38, curb, mStone);
      g.box(36, 10, 38, 44, 14, 41, turf, mStone);
      g.box(41, 17, 24, 57, 46, 34, stone, mStone);
      g.box(43, 47, 25, 55, 52 + shift, 33, cobbleLight, mStone);
      g.box(46, 53 + shift, 27, 52, 55 + shift, 31, curb, mStone);
      g.box(44, 30, 34, 54, 37, 35, plaque, mStone);
      break;
    }
  }

  return g;
}

/**
 * Merges per-material buffers from `VoxelCraftGrid.meshWithBakedAO` into a unified
 * flat `geometryData` record for legacy callers while preserving full V2 craft buffers.
 */
function flattenCraftBuffersToGeometryData(meshed) {
  const totalV = meshed.stats.vertexCount;
  const totalQ = meshed.stats.quadCount;
  const positions = new Float32Array(totalV * 3);
  const normals = new Float32Array(totalV * 3);
  const colors = new Float32Array(totalV * 3);
  const indices = totalV > 65535 ? new Uint32Array(totalQ * 6) : new Uint16Array(totalQ * 6);

  let vOffset = 0;
  let iOffset = 0;
  for (const buf of meshed.buffers) {
    positions.set(buf.positions, vOffset * 3);
    normals.set(buf.normals, vOffset * 3);
    colors.set(buf.colors, vOffset * 3);
    for (let k = 0; k < buf.indices.length; k += 1) {
      indices[iOffset + k] = buf.indices[k] + vOffset;
    }
    vOffset += buf.vertexCount;
    iOffset += buf.indices.length;
  }

  return {
    positions,
    normals,
    colors,
    indices,
    quadCount: totalQ,
    vertexCount: totalV,
    voxelSizeMeters: meshed.stats.voxelSizeMeters,
    distinctColorCount: meshed.stats.distinctColorCount,
    bounds: meshed.bounds,
  };
}

/**
 * Builds the V2 Baked-AO greedy micro-voxel construct via `buildCraftAssetHandle`,
 * complete with 3-tier monotonic LOD hierarchy, instancing template, and `ResourceScope` disposal.
 */
export function buildBiomeWonderVisual(spec, ctx = {}) {
  const variantSeed = Number.isFinite(ctx?.variantSeed) ? (ctx.variantSeed | 0) : 0;
  const polityId = typeof ctx?.polityId === 'string' && ctx.polityId.length > 0
    ? ctx.polityId
    : spec.defaultPolityId;
  const prosperityState = typeof ctx?.prosperityState === 'string' && ctx.prosperityState.length > 0
    ? ctx.prosperityState
    : 'flourishing';

  const grid = sculptBiomeWonderCraftGrid(spec, variantSeed);
  const pruneReport = grid.pruneFloatingVoxels({ policy: 'ground' });
  const prunedFloatingVoxelCount = pruneReport.pruned;

  const requestedLod = Number.isInteger(ctx?.lodLevel) ? ctx.lodLevel : 0;
  const craftHandle = buildCraftAssetHandle(spec.assetId, grid, {
    lodLevel: requestedLod,
    pivotOrigin: 'feet_bottom_center',
  });

  const meshed0 = requestedLod === 0
    ? { buffers: craftHandle.object3D.buffers, stats: craftHandle.stats, bounds: craftHandle.bounds }
    : grid.meshWithBakedAO({ lodStep: 1, pivotOrigin: 'feet_bottom_center' });
  const meshed1 = grid.meshWithBakedAO({ lodStep: 2, pivotOrigin: 'feet_bottom_center' });
  const meshed2 = grid.meshWithBakedAO({ lodStep: 4, pivotOrigin: 'feet_bottom_center' });

  const geo0 = flattenCraftBuffersToGeometryData(meshed0);
  const geo1 = flattenCraftBuffersToGeometryData(meshed1);
  const geo2 = flattenCraftBuffersToGeometryData(meshed2);

  const isInstanced = Boolean(spec.instanced);
  const instanceTemplate = isInstanced
    ? buildBiomeInstancedScatterTemplate(spec.scatter, variantSeed)
    : null;

  const lodLevels = [
    {
      lod: 0,
      label: 'near_full_micro_voxel',
      maxDistanceM: 48,
      voxelSizeMeters: geo0.voxelSizeMeters,
      quadCount: geo0.quadCount,
      vertexCount: geo0.vertexCount,
      geometryData: geo0,
    },
    {
      lod: 1,
      label: 'mid_stepped_voxel',
      maxDistanceM: 140,
      voxelSizeMeters: geo1.voxelSizeMeters,
      quadCount: geo1.quadCount,
      vertexCount: geo1.vertexCount,
      geometryData: geo1,
    },
    {
      lod: 2,
      label: 'far_horizon_voxel',
      maxDistanceM: 300,
      voxelSizeMeters: geo2.voxelSizeMeters,
      quadCount: geo2.quadCount,
      vertexCount: geo2.vertexCount,
      geometryData: geo2,
    },
  ];

  const object3D = craftHandle.object3D;
  Object.assign(object3D, {
    name: spec.assetId,
    assetId: spec.assetId,
    category: spec.category,
    domain: spec.domain,
    polityId,
    prosperityState,
    variantSeed,
    craftTier: 'v2_sculpted',
    isMicroVoxelConstruct: true,
    isInstancedMicroVoxel: isInstanced,
    drawCalls: craftHandle.stats.drawCalls,
    castShadow: true,
    receiveShadow: true,
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivot: { x: 0, y: 0, z: 0 },
    sharedMaterialKeys: [...spec.sharedMaterialKeys],
    prunedFloatingVoxelCount,
    distinctColorCount: craftHandle.stats.distinctColorCount,
    instanceTemplate,
    lodLevels,
    geometryData: {
      positions: geo0.positions,
      normals: geo0.normals,
      colors: geo0.colors,
      indices: geo0.indices,
      quadCount: geo0.quadCount,
      vertexCount: geo0.vertexCount,
    },
  });

  let isDisposed = false;
  let cancelScopeHook = null;

  const dispose = () => {
    if (isDisposed) return;
    isDisposed = true;
    craftHandle.dispose();
    object3D.disposed = true;

    if (typeof cancelScopeHook === 'function') {
      const cancel = cancelScopeHook;
      cancelScopeHook = null;
      cancel();
    }

    const emptyF32 = new Float32Array(0);
    const emptyU16 = new Uint16Array(0);
    object3D.geometryData = {
      positions: emptyF32,
      normals: emptyF32,
      colors: emptyF32,
      indices: emptyU16,
      quadCount: 0,
      vertexCount: 0,
    };
    if (object3D.instanceTemplate) {
      object3D.instanceTemplate.instanceMatrices = null;
      object3D.instanceTemplate.instanceSeeds = null;
    }
    for (let i = 0; i < object3D.lodLevels.length; i += 1) {
      object3D.lodLevels[i].geometryData = null;
    }
  };

  if (ctx?.scope && typeof ctx.scope.onDispose === 'function' && !ctx.scope.disposed) {
    cancelScopeHook = ctx.scope.onDispose(() => {
      cancelScopeHook = null;
      dispose();
    });
  }

  return {
    assetId: spec.assetId,
    craftTier: 'v2_sculpted',
    object3D,
    bounds: craftHandle.bounds,
    stats: craftHandle.stats,
    get disposed() {
      return isDisposed;
    },
    isDisposed() {
      return isDisposed;
    },
    dispose,
  };
}

export { lerpColorHex, shadeColorHex };
