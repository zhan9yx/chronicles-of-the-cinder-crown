/**
 * @file src/content/packs/culinary_tableware/tavern_feasts_brewing_crafts/p5d_walnut_rye_hearth_loaf.js
 * Session 5 Phase 5 (Wave P5F09 / Seat neon04) standalone dish_tableware module:
 * `c7_tav_walnut_rye_hearth_loaf` (`pack_c7_tavern_feasts_brewing_crafts`).
 *
 * Walnut Rye Hearth Loaf (核桃黑麦包):
 * - Thick elongated oak bread-cutting board with carved handle and hanging hole
 *   strictly grounded at y = 0 (`matte_voxel`).
 * - Stone-hearth cross-scored dark-brown walnut rye boule dusted with flour,
 *   cleanly sliced on one side to expose porous sourdough crumb studded with
 *   toasted walnut kernels, accompanied by two leaning thick rye slices (one
 *   lightly spread with salted butter).
 * - Paired with a small white porcelain butter dish holding a block of salted
 *   golden butter (`glazed_ceramic`) and a riveted wood-handled serrated steel
 *   bread knife resting along the front edge (`metallic_forged` + `matte_voxel`).
 */

import { grid, paint, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';

export const ASSET_ID = 'c7_tav_walnut_rye_hearth_loaf';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c7_tavern_feasts_brewing_crafts';
export const VOXEL_SIZE = 0.006;

const VS = VOXEL_SIZE;
const GRID_W = 64;
const GRID_H = 22;
const GRID_D = 40;
const LOAF_CX = 23;
const LOAF_CZ = 18;
const BUTTER_CX = 50;
const BUTTER_CZ = 13;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '核桃黑麦包',
  nameEn: 'Walnut Rye Hearth Loaf',
  category: 'small_prop',
  subCategory: 'tavern_hearth_bread',
  voxelSizeMeters: VOXEL_SIZE,
  thermal: Object.freeze({ state: 'warm', foodSurfaceY: 0.096 }),
  serving: Object.freeze({ portions: 4, style: 'hearth_loaf_cutting_board' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze([
      'bread',
      'rye',
      'walnut',
      'loaf',
      'butter',
      'tavern',
      'cutting_board',
      'small_prop',
    ]),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.36, 0.11, 0.22]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.36, 0.11, 0.22]),
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([]),
});

export const kineticParts = Object.freeze([]);

function hash3D(x, y, z, seed) {
  let h = ((x * 374761393) ^ (y * 668265263) ^ (z * 2147483647) ^ (seed * 1442695041)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function roundedRectSDF(x, z, cx, cz, halfX, halfZ, cornerR) {
  const qx = Math.max(0, Math.abs(x - cx) - (halfX - cornerR));
  const qz = Math.max(0, Math.abs(z - cz) - (halfZ - cornerR));
  return Math.hypot(qx, qz) - cornerR;
}

/**
 * Downsamples a full-resolution voxel grid by 2x along all three axes into a
 * half-resolution grid preserving dominant material channel and color hex.
 */
function downsampleGrid2x(src) {
  const dw = Math.ceil(src.dimX / 2);
  const dh = Math.ceil(src.dimY / 2);
  const dd = Math.ceil(src.dimZ / 2);
  const dg = grid(dw, dh, dd, src.voxelSizeMeters * 2);

  for (let dy = 0; dy < dh; dy += 1) {
    const sy0 = dy * 2;
    for (let dz = 0; dz < dd; dz += 1) {
      const sz0 = dz * 2;
      for (let dx = 0; dx < dw; dx += 1) {
        const sx0 = dx * 2;
        let chosenHex = 0;
        let chosenMatKey = 1;
        let bestScore = -1;

        for (let oy = 0; oy < 2; oy += 1) {
          const sy = sy0 + oy;
          if (sy >= src.dimY) continue;
          for (let oz = 0; oz < 2; oz += 1) {
            const sz = sz0 + oz;
            if (sz >= src.dimZ) continue;
            for (let ox = 0; ox < 2; ox += 1) {
              const sx = sx0 + ox;
              if (sx >= src.dimX) continue;
              const cell = src.get(sx, sy, sz);
              if (!cell) continue;
              const hex = cell & 0xffffff;
              if (!hex) continue;
              const matId = cell >>> 24;
              const matKey = src.materialKeys[matId] || 1;
              let score = dy === 0 ? (2 - oy) : (oy + 1);
              if (matKey === 'metallic_forged') score += 3;
              if (score > bestScore) {
                bestScore = score;
                chosenHex = hex;
                chosenMatKey = matKey;
              }
            }
          }
        }

        if (chosenHex) {
          dg.set(dx, dy, dz, chosenHex, chosenMatKey);
        }
      }
    }
  }
  return dg;
}

/**
 * Stamps the thick elongated oak bread-cutting board grounded strictly at
 * gy = 0..2 with a carved paddle handle and hanging hole on the -X end.
 */
function buildOakCuttingBoard(g, pal) {
  for (let y = 0; y <= 2; y += 1) {
    const shrink = y === 0 ? 0.6 : 0;
    for (let z = 3; z <= GRID_D - 4; z += 1) {
      for (let x = 2; x <= GRID_W - 3; x += 1) {
        const dMain = roundedRectSDF(x, z, 35, 19.5, 24.5 - shrink, 14.5 - shrink, 3.2);
        const dHandle = roundedRectSDF(x, z, 7.5, 19.5, 5.8 - shrink * 0.5, 4.2 - shrink * 0.5, 2.2);
        if (dMain > 0 && dHandle > 0) continue;

        // Clean circular hanging hole through the paddle handle
        if (Math.hypot(x - 5.2, z - 19.5) <= 1.65) continue;

        // Subtle recessed juice/crumb groove along the board border at gy = 2
        const isGroove = y === 2 && dMain >= -2.4 && dMain <= -1.6 && x >= 12;
        if (isGroove) continue;

        const isBevel = y === 0 || (dMain >= -1.0 && dHandle > 0);
        const grain = Math.floor(z + Math.sin(x * 0.13) * 1.4);
        let col = pal.boardMid(x, y, z);
        if (isBevel) col = pal.boardDark(x, y, z);
        else if (grain % 4 === 0) col = pal.boardGrain(x, y, z);
        else if (hash3D(x, y, z, 19) > 0.72) col = pal.boardLight(x, y, z);
        g.set(x, y, z, col, 'matte_voxel');
      }
    }
  }
}

/**
 * Picks sourdough rye crumb color studded with dark air pores and chunky
 * golden-brown toasted walnut kernels on exposed cut faces.
 */
function pickRyeCrumbColor(x, y, z, pal) {
  const wNoise = hash3D(Math.floor(x / 2), Math.floor(y / 2), Math.floor(z / 2), 137);
  const pNoise = hash3D(x * 3, y * 5, z * 7, 151);
  if (wNoise > 0.83) return pal.walnutKernel(x, y, z);
  if (wNoise > 0.77) return pal.walnutSkin(x, y, z);
  if (pNoise < 0.16) return pal.crumbPore(x, y, z);
  return pNoise > 0.55 ? pal.crumbLight(x, y, z) : pal.crumbMid(x, y, z);
}

/**
 * Stamps the cross-scored dark-brown stone-hearth walnut rye boule (`gy = 3..16`)
 * sliced cleanly at x = 30, plus two leaning thick slices showing walnut crumb.
 */
function buildWalnutRyeLoafAndSlices(g, pal) {
  // 1. Main hearth boule (gy = 3..16), sliced cleanly at x <= 30
  for (let y = 3; y <= 16; y += 1) {
    const dy = (y - 3) / 13.0;
    const domeFactor = Math.sqrt(Math.max(0, 1 - dy * dy * 0.96));
    const rx = 11.2 * (y <= 4 ? 0.92 + (y - 3) * 0.08 : domeFactor);
    const rz = 10.6 * (y <= 4 ? 0.92 + (y - 3) * 0.08 : domeFactor);
    if (rx < 1.2 || rz < 1.2) continue;

    const spanX = Math.ceil(rx) + 1;
    const spanZ = Math.ceil(rz) + 1;
    for (let dz = -spanZ; dz <= spanZ; dz += 1) {
      for (let dx = -spanX; dx <= spanX; dx += 1) {
        const x = LOAF_CX + dx;
        const z = LOAF_CZ + dz;
        if (x > 30) continue; // Clean vertical cut face at x = 30

        const ell = Math.hypot(dx / rx, dz / rz);
        if (ell > 1.0) continue;

        // Rustic cross-score slashes carved into the upper dome (gy >= 11)
        const inSlashA = Math.abs(dx - dz * 0.1) <= 0.85 && Math.abs(dz) <= rz * 0.78;
        const inSlashB = Math.abs(dz + dx * 0.1) <= 0.85 && Math.abs(dx) <= rx * 0.78;
        const isSlash = (inSlashA || inSlashB) && y >= 13 && ell < 0.88;
        if (isSlash && y >= 15) continue;

        const isCutFace = x === 30 && ell < 0.86 && y >= 4;
        if (isCutFace) {
          g.set(x, y, z, pickRyeCrumbColor(x, y, z, pal), 'matte_voxel');
          continue;
        }

        const n = hash3D(x * 3, y * 5, z * 7, 59);
        const isFlourDust = y >= 12 && !isSlash && ell < 0.75 && n > 0.68;
        const isSplitEar = (inSlashA || inSlashB) && y >= 12;
        let col = pal.crustDark(x, y, z);
        if (isSplitEar) col = pal.crustSplit(x, y, z);
        else if (isFlourDust) col = pal.flourDust(x, y, z);
        else if (y <= 4 || n < 0.25) col = pal.crustChar(x, y, z);
        else if (n > 0.62) col = pal.crustMid(x, y, z);
        g.set(x, y, z, col, 'matte_voxel');
      }
    }
  }

  // 2. Two thick freshly cut leaning rye bread slices exposing walnut-studded crumb
  const slices = [
    { baseX: 33.0, tilt: 0.22, thickness: 2, buttered: false },
    { baseX: 37.8, tilt: 0.44, thickness: 2, buttered: true },
  ];

  for (let s = 0; s < slices.length; s += 1) {
    const sl = slices[s];
    const cosT = Math.cos(sl.tilt);
    const sinT = Math.sin(sl.tilt);

    for (let h = 0; h <= 10; h += 1) {
      const dh = h / 10.5;
      const halfZ = Math.sqrt(Math.max(0, 1 - dh * dh * 0.94)) * 9.0;
      const spanZ = Math.ceil(halfZ);
      for (let dz = -spanZ; dz <= spanZ; dz += 1) {
        if (Math.abs(dz) > halfZ) continue;
        for (let th = 0; th <= sl.thickness; th += 1) {
          const wx = Math.round(sl.baseX + h * sinT + th * cosT);
          const wy = Math.round(3 + h * cosT - th * sinT * 0.35);
          const wz = LOAF_CZ + dz;
          if (wx < 3 || wx >= GRID_W - 3 || wy < 3 || wy >= GRID_H - 1 || wz < 4 || wz >= GRID_D - 4) continue;

          const isOuterCrust = h <= 0 || h >= 9 || Math.abs(dz) >= halfZ - 1.1;
          // Small pat of melted golden salted butter spread on the front face of Slice 2
          const isButterSpread = sl.buttered && th === sl.thickness && !isOuterCrust
            && h >= 4 && h <= 8 && Math.abs(dz) <= 3.2;
          if (isButterSpread) {
            g.set(wx, wy, wz, pal.butterGold(wx, wy, wz), 'glazed_ceramic');
            continue;
          }

          const col = isOuterCrust ? pal.crustDark(wx, wy, wz) : pickRyeCrumbColor(wx, wy, wz, pal);
          g.set(wx, wy, wz, col, 'matte_voxel');
        }
      }
    }
  }

  // 3. Scattered rye breadcrumbs & two stray walnut halves near the cutting zone (gy = 3)
  const crumbs = [
    [31, 3, 25], [32, 3, 12], [35, 3, 27], [36, 3, 11],
    [41, 3, 24], [43, 3, 16], [39, 3, 26], [34, 3, 28],
  ];
  for (let i = 0; i < crumbs.length; i += 1) {
    const [cx, cy, cz] = crumbs[i];
    g.set(cx, cy, cz, i % 3 === 0 ? pal.walnutKernel(cx, cy, cz) : pal.crumbMid(cx, cy, cz), 'matte_voxel');
  }
}

/**
 * Stamps the small white porcelain butter dish with a glossy salted butter
 * block (`glazed_ceramic`) and the wood-handled serrated steel bread knife
 * (`metallic_forged` + `matte_voxel`).
 */
function buildButterDishAndBreadKnife(g, pal) {
  // 1. Small oval white porcelain butter dish (gy = 3..5)
  for (let y = 3; y <= 5; y += 1) {
    const rx = y === 3 ? 5.6 : (y === 4 ? 6.6 : 7.0);
    const rz = y === 3 ? 4.4 : (y === 4 ? 5.2 : 5.6);
    for (let dz = -6; dz <= 6; dz += 1) {
      for (let dx = -7; dx <= 7; dx += 1) {
        const ell = Math.hypot(dx / rx, dz / rz);
        if (ell > 1.0) continue;
        if (y === 5 && ell < 0.82) continue;
        if (y === 4 && ell < 0.76) continue;
        const x = BUTTER_CX + dx;
        const z = BUTTER_CZ + dz;
        const isCobaltRim = y === 5;
        const col = isCobaltRim ? pal.porcelainCobalt(x, y, z) : pal.porcelainWhite(x, y, z);
        g.set(x, y, z, col, 'glazed_ceramic');
      }
    }
  }

  // 2. Glossy salted pale-gold tavern butter block & cut pat inside the dish (gy = 4..8)
  for (let y = 4; y <= 7; y += 1) {
    for (let dz = -2; dz <= 2; dz += 1) {
      for (let dx = -4; dx <= 2; dx += 1) {
        const x = BUTTER_CX + dx;
        const z = BUTTER_CZ + dz;
        const isSaltFlake = y === 7 && hash3D(x, y, z, 191) > 0.82;
        const col = isSaltFlake ? pal.saltFlake(x, y, z)
          : (y === 7 ? pal.butterBright(x, y, z) : pal.butterGold(x, y, z));
        g.set(x, y, z, col, 'glazed_ceramic');
      }
    }
  }
  // Freshly sliced butter pat resting beside the block at dx = 3..4
  for (let y = 4; y <= 6; y += 1) {
    for (let dz = -2; dz <= 1; dz += 1) {
      g.set(BUTTER_CX + 4, y, BUTTER_CZ + dz, pal.butterBright(BUTTER_CX + 4, y, BUTTER_CZ + dz), 'glazed_ceramic');
    }
  }

  // 3. Wood-handled serrated steel bread knife resting along the front-right board (gy = 3..4)
  const kz = 30;
  // Gleaming forged-steel serrated blade (x = 24..44)
  for (let x = 24; x <= 44; x += 1) {
    const isTip = x <= 26;
    const zMin = isTip ? kz : kz - 1;
    const zMax = isTip ? kz : kz + 1;
    for (let z = zMin; z <= zMax; z += 1) {
      // Sawtooth serration notches along the +Z cutting edge (z === kz + 1)
      if (z === kz + 1 && x >= 27 && x <= 42 && x % 2 === 1) continue;
      const col = z === kz - 1 ? pal.steelSpine(x, 3, z) : pal.steelBright(x, 3, z);
      g.set(x, 3, z, col, 'metallic_forged');
    }
  }
  // Steel bolster collar (x = 45)
  for (let z = kz - 1; z <= kz + 1; z += 1) {
    g.set(45, 3, z, pal.steelSpine(45, 3, z), 'metallic_forged');
    g.set(45, 4, z, pal.steelBright(45, 4, z), 'metallic_forged');
  }
  // Ergonomic dark-walnut wooden knife handle with brass rivets (x = 46..56)
  for (let x = 46; x <= 56; x += 1) {
    for (let y = 3; y <= 4; y += 1) {
      for (let z = kz - 1; z <= kz + 1; z += 1) {
        if (x === 56 && Math.abs(z - kz) > 0) continue;
        const isRivet = y === 4 && z === kz && (x === 48 || x === 52);
        if (isRivet) {
          g.set(x, y, z, pal.brassRivet(x, y, z), 'metallic_forged');
        } else {
          const col = y === 4 ? pal.handleWarm(x, y, z) : pal.handleDark(x, y, z);
          g.set(x, y, z, col, 'matte_voxel');
        }
      }
    }
  }
}

export function build(id = ASSET_ID, ctx = {}) {
  if (id && typeof id === 'object') {
    ctx = id;
    id = ASSET_ID;
  }
  const isLod1 = (ctx?.lodLevel ?? ctx?.lod ?? 0) >= 1;
  const g = grid(GRID_W, GRID_H, GRID_D, VS);

  const pal = {
    boardDark: paint('timber', 0x6b4728),
    boardMid: paint('timber', 0x9c6e40),
    boardGrain: paint('timber', 0x805731),
    boardLight: paint('timber', 0xbd905e),

    crustChar: paint('plaster', 0x2e190e),
    crustDark: paint('plaster', 0x4f2c17),
    crustMid: paint('plaster', 0x734323),
    crustSplit: paint('plaster', 0xa66f3d),
    flourDust: paint('plaster', 0xe8dfd0),

    crumbMid: paint('plaster', 0x9e7750),
    crumbLight: paint('plaster', 0xbfa07a),
    crumbPore: paint('plaster', 0x61442a),
    walnutSkin: paint('timber', 0x52301a),
    walnutKernel: paint('timber', 0xb8864b),

    porcelainWhite: paint('glaze', 0xf2ede4),
    porcelainCobalt: paint('glaze', 0x335585),
    butterGold: paint('glaze', 0xebd06a),
    butterBright: paint('glaze', 0xfaf0a8),
    saltFlake: paint('glaze', 0xfcfbf7),

    steelSpine: paint('metal', 0x8a939e),
    steelBright: paint('metal', 0xcfd7e0),
    brassRivet: paint('metal', 0xe0b94f),
    handleDark: paint('timber', 0x2e1b10),
    handleWarm: paint('timber', 0x4f2f1c),
  };

  // 1. Thick elongated oak bread-cutting board grounded strictly at gy = 0
  buildOakCuttingBoard(g, pal);

  // 2. Cross-scored stone-hearth walnut rye boule & two leaning thick slices
  buildWalnutRyeLoafAndSlices(g, pal);

  // 3. White porcelain salted butter dish & wood-handled serrated steel bread knife
  buildButterDishAndBreadKnife(g, pal);

  // Unified 2x voxel grid downsample for LOD1 preserving all silhouettes
  const targetGrid = isLod1 ? downsampleGrid2x(g) : g;
  const finishCtx = isLod1 ? { ...ctx, lodLevel: 0, lod: 0 } : ctx;

  const handle = finish(id || ASSET_ID, targetGrid, finishCtx, {
    spec,
    atomicSpec,
    furnishingMeta,
    groundOffsetY: 0,
    kineticParts,
  });
  handle.spec = spec;
  handle.atomicSpec = atomicSpec;
  handle.furnishingMeta = furnishingMeta;
  handle.groundOffsetY = 0;
  handle.kineticParts = kineticParts;
  return handle;
}

export function buildVisual(ctx = {}) {
  return build(ASSET_ID, ctx);
}

export function createInstance(ctx = {}) {
  return buildVisual(ctx);
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.174, y: 0, z: -0.093 }),
  max: Object.freeze({ x: 0.174, y: 0.096, z: 0.093 }),
});

export const ASSET_ENTRY = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  itemId: ASSET_ID,
  packId: PACK_ID,
  name: '核桃黑麦包',
  nameEn: 'Walnut Rye Hearth Loaf',
  lore: '石磨粗黑麦粉掺老面酸种慢发，揉入大颗烘香山核桃仁送入石窑底火烤出十字裂纹硬壳，切厚片抹咸黄油越嚼越香。',
  category: 'small_prop',
  domain: 'culinary_tableware',
  craftTier: MASTER,
  tags: Object.freeze([
    'culinary',
    'bread',
    'rye',
    'walnut',
    'loaf',
    'butter',
    'tavern',
    'small_prop',
  ]),
  units: CANONICAL_UNITS.length,
  upAxis: CANONICAL_COORDINATES.up,
  forwardAxis: CANONICAL_COORDINATES.characterForward,
  pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
  voxelSizeMeters: VOXEL_SIZE,
  groundOffsetY: 0,
  bounds: DEFAULT_BOUNDS,
  spec,
  atomicSpec,
  furnishingMeta,
  kineticParts,
  buildVisual,
  build,
  createInstance,
  dispose: (visual) => {
    visual?.dispose?.();
  },
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
