/**
 * @file src/content/packs/culinary_tableware/tavern_banquets_and_regional_snacks/p4d_sesame_naan_meatpocket.js
 * Session 5 Phase 4 (Wave P4F17 / Seat neon04) standalone culinary tableware module:
 * `c11_snk_sesame_naan_meatpocket` (pack_c11_tavern_banquets_and_regional_snacks).
 *
 * Sesame Naan Meat Pocket (芝麻馕夹肉饼):
 * - Shallow hammered-copper oval platter strictly grounded at y = 0
 *   (`metallic_forged`), lined with warm oiled parchment (`matte_voxel`),
 *   holding two blistered golden sesame-studded naan flatbread pockets split
 *   open and overflowing with cumin-seared spiced lamb strips, shredded purple
 *   cabbage, and fresh cilantro (`matte_voxel`), paired with a small celadon
 *   ceramic dipping bowl filled with white yogurt-herb dip (`glazed_ceramic`).
 */

import { grid, paint, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';

export const ASSET_ID = 'c11_snk_sesame_naan_meatpocket';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c11_tavern_banquets_and_regional_snacks';
export const VOXEL_SIZE = 0.006;

const VS = VOXEL_SIZE;
const GRID_W = 62;
const GRID_H = 18;
const GRID_D = 46;
const CX = 31;
const CZ = 23;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '芝麻馕夹肉饼',
  category: 'small_prop',
  subCategory: 'culinary_snack',
  voxelSizeMeters: VOXEL_SIZE,
  thermal: Object.freeze({ state: 'hot', foodSurfaceY: 0.078 }),
  serving: Object.freeze({ portions: 2, style: 'flatbread_platter' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['snack', 'naan', 'flatbread', 'lamb', 'platter', 'dip', 'small_prop']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.36, 0.1, 0.26]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.36, 0.1, 0.26]),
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
              const score = dy === 0 ? (2 - oy) : (oy + 1);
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
 * Stamps the shallow hammered-copper oval platter strictly grounded at gy = 0
 * (`metallic_forged`), plus a warm oiled parchment liner (`matte_voxel`).
 */
function buildCopperPlatterAndParchment(g, pal) {
  for (let z = 2; z <= GRID_D - 3; z += 1) {
    for (let x = 2; x <= GRID_W - 3; x += 1) {
      const dx = x - CX;
      const dz = z - CZ;

      // Grounded flat oval foot base at gy = 0
      if (Math.hypot(dx / 23.0, dz / 15.2) <= 1.0) {
        g.set(x, 0, z, pal.copperDeep(x, 0, z), 'metallic_forged');
      }

      // Solid hammered-copper well floor at gy = 1..2
      if (Math.hypot(dx / 25.0, dz / 16.8) <= 1.0) {
        const dimple = hash3D(x, 1, z, 13);
        g.set(x, 1, z, dimple > 0.5 ? pal.copperMid(x, 1, z) : pal.copperDeep(x, 1, z), 'metallic_forged');
      }
      if (Math.hypot(dx / 26.5, dz / 18.0) <= 1.0) {
        const dimple = hash3D(x, 2, z, 17);
        g.set(x, 2, z, dimple > 0.6 ? pal.copperBright(x, 2, z) : pal.copperMid(x, 2, z), 'metallic_forged');
      }

      // Shallow flared hammered-copper rim lip at gy = 3..4
      for (let y = 3; y <= 4; y += 1) {
        const rxIn = y === 3 ? 24.4 : 26.0;
        const rzIn = y === 3 ? 16.2 : 17.6;
        const rxOut = y === 3 ? 27.8 : 28.8;
        const rzOut = y === 3 ? 19.2 : 20.2;
        const dIn = Math.hypot(dx / rxIn, dz / rzIn);
        const dOut = Math.hypot(dx / rxOut, dz / rzOut);
        if (dIn >= 1.0 && dOut <= 1.0) {
          const isRolledLip = y === 4 && dOut >= 0.92;
          const col = isRolledLip
            ? pal.copperBright(x, y, z)
            : (hash3D(x, y, z, 23) > 0.5 ? pal.copperMid(x, y, z) : pal.copperDeep(x, y, z));
          g.set(x, y, z, col, 'metallic_forged');
        }
      }
    }
  }

  // Warm oiled parchment liner draped across the left-center well at gy = 3
  const cosA = Math.cos(0.14);
  const sinA = Math.sin(0.14);
  for (let z = 9; z <= 37; z += 1) {
    for (let x = 8; x <= 42; x += 1) {
      const dx = x - 24;
      const dz = z - CZ;
      const u = dx * cosA + dz * sinA;
      const v = -dx * sinA + dz * cosA;
      if (Math.abs(u) <= 14.5 && Math.abs(v) <= 11.5) {
        const isEdge = Math.abs(u) >= 13.5 || Math.abs(v) >= 10.5;
        g.set(x, 3, z, isEdge ? pal.paperEdge(x, 3, z) : pal.paperCream(x, 3, z));
      }
    }
  }
}

/**
 * Stamps one blistered golden sesame-studded naan flatbread pocket split open
 * along its front edge and overflowing with cumin-seared spiced lamb strips,
 * shredded purple cabbage, and fresh cilantro (`matte_voxel`).
 */
function stampNaanMeatPocket(g, cfg, pal) {
  const { cx, cz, yBase, yaw } = cfg;
  const cosY = Math.cos(yaw);
  const sinY = Math.sin(yaw);

  // Half-moon folded flatbread pocket: u in [-9..9] (width), v in [-5..5] (back fold to open mouth), dy in [0..8]
  for (let dy = 0; dy <= 8; dy += 1) {
    const gy = yBase + dy;
    if (gy < 3 || gy >= GRID_H - 1) continue;

    for (let v = -6; v <= 6; v += 1) {
      for (let u = -9; u <= 9; u += 1) {
        // Tapered puffed half-moon silhouette (rounded back fold v < 0, open mouth at v > 1.5)
        const halfU = 8.8 - Math.max(0, -v) * 0.48;
        const normU = u / Math.max(1, halfU);
        const normV = v / 5.4;
        const normY = (dy - 4.0) / 4.2;
        const ell = Math.hypot(normU, normV, normY);
        if (ell > 1.0) continue;

        const gx = Math.round(cx + u * cosY - v * sinY);
        const gz = Math.round(cz + u * sinY + v * cosY);
        if (gx < 2 || gx >= GRID_W - 2 || gz < 2 || gz >= GRID_D - 2) continue;

        // Open pocket mouth along front edge (v >= 0.8 and middle vertical band dy in [2..6])
        const isMouthOpening = v >= 0.5 && dy >= 2 && dy <= 6 && Math.abs(normU) <= 0.82;
        const isUpperLid = dy >= 6 || (v < 0.5 && dy >= 4);

        if (isMouthOpening) {
          // Overflowing filling: cumin-seared spiced lamb, shredded purple cabbage & fresh cilantro
          const n = hash3D(gx * 3, gy * 5, gz * 7, 53);
          let col;
          if (n > 0.82) {
            col = n > 0.91 ? pal.cilantroBright(gx, gy, gz) : pal.cilantroDeep(gx, gy, gz);
          } else if (n > 0.62) {
            col = n > 0.72 ? pal.cabbageBright(gx, gy, gz) : pal.cabbageDeep(gx, gy, gz);
          } else if (n > 0.32) {
            col = pal.lambSpice(gx, gy, gz);
          } else {
            col = n < 0.14 ? pal.lambChar(gx, gy, gz) : pal.lambSear(gx, gy, gz);
          }
          g.set(gx, gy, gz, col);
        } else {
          // Blistered golden tandoor-baked naan crust studded with white & black sesame seeds
          const h = hash3D(gx * 5 + dy, gy * 3, gz * 7, 31);
          const isTopSurface = ell >= 0.78 && isUpperLid;
          let col;
          if (isTopSurface && h > 0.88) {
            col = pal.sesameWhite(gx, gy, gz);
          } else if (isTopSurface && h > 0.82) {
            col = pal.sesameBlack(gx, gy, gz);
          } else if (isTopSurface && h < 0.16) {
            // Characteristic dark charred tandoor blister spots
            col = pal.naanBlister(gx, gy, gz);
          } else if (dy <= 1 || ell >= 0.88) {
            col = pal.naanCrust(gx, gy, gz);
          } else {
            col = pal.naanGold(gx, gy, gz);
          }
          g.set(gx, gy, gz, col);
        }
      }
    }
  }

  // Spilled overflowing lamb strips, purple cabbage shreds & cilantro leaf clusters in front of the mouth
  for (let s = -5; s <= 5; s += 1) {
    const v = 5.4 + (Math.abs(s) % 2) * 0.8;
    const gx = Math.round(cx + s * cosY - v * sinY);
    const gz = Math.round(cz + s * sinY + v * cosY);
    if (gx < 3 || gx >= GRID_W - 3 || gz < 3 || gz >= GRID_D - 3) continue;
    const n = hash3D(gx, yBase + 1, gz, 71);
    let col = pal.lambSear(gx, yBase, gz);
    if (n > 0.72) col = pal.cilantroBright(gx, yBase, gz);
    else if (n > 0.42) col = pal.cabbageBright(gx, yBase, gz);
    else if (n > 0.22) col = pal.lambSpice(gx, yBase, gz);
    g.set(gx, yBase, gz, col);
    if (Math.abs(s) <= 3) {
      g.set(gx, yBase + 1, gz, n > 0.55 ? pal.cabbageBright(gx, yBase + 1, gz) : pal.lambSpice(gx, yBase + 1, gz));
    }
  }
}

/**
 * Stamps a small celadon ceramic dipping bowl on the right side of the copper
 * platter filled with creamy white yogurt-herb dip (`glazed_ceramic`) topped
 * with chopped cilantro & spice flecks (`matte_voxel`).
 */
function buildCeladonYogurtBowl(g, pal) {
  const bcx = 46;
  const bcz = 23;

  for (let y = 3; y <= 9; y += 1) {
    const t = (y - 3) / 6;
    const rOut = 4.4 + t * 2.2;
    const rIn = y <= 4 ? -1 : rOut - 1.3;

    for (let z = bcz - 8; z <= bcz + 8; z += 1) {
      for (let x = bcx - 8; x <= bcx + 8; x += 1) {
        const r = Math.hypot(x - bcx, z - bcz);
        if (r > rOut) continue;

        if (rIn < 0 || r >= rIn) {
          // Celadon ceramic bowl walls & rim (`glazed_ceramic`)
          const isLip = y === 9 && r >= rOut - 0.85;
          const col = isLip
            ? pal.celadonRim(x, y, z)
            : (y >= 7 ? pal.celadonLight(x, y, z) : pal.celadonMid(x, y, z));
          g.set(x, y, z, col, 'glazed_ceramic');
        } else if (y <= 8) {
          // Swirled creamy white yogurt-herb dip (`glazed_ceramic`)
          const swirl = Math.sin(r * 1.4 + Math.atan2(z - bcz, x - bcx) * 2);
          const col = swirl > 0.2 ? pal.yogurtWhite(x, y, z) : pal.yogurtCream(x, y, z);
          g.set(x, y, z, col, 'glazed_ceramic');
        }
      }
    }
  }

  // Fresh green herb & cumin-paprika flecks sprinkled on top of the yogurt dip (`matte_voxel`)
  const garnish = [
    [bcx, 9, bcz, true],
    [bcx - 2, 9, bcz + 1, true],
    [bcx + 2, 9, bcz - 1, true],
    [bcx + 1, 9, bcz + 2, false],
    [bcx - 1, 9, bcz - 2, false],
  ];
  for (const [gx, gy, gz, isHerb] of garnish) {
    g.set(gx, gy, gz, isHerb ? pal.cilantroBright(gx, gy, gz) : pal.lambSpice(gx, gy, gz));
  }
}

export function build(id = ASSET_ID, ctx = {}) {
  const isLod1 = (ctx?.lodLevel ?? ctx?.lod ?? 0) >= 1;
  const g = grid(GRID_W, GRID_H, GRID_D, VS);

  const pal = {
    copperBright: paint('metal', 0xde8246),
    copperMid: paint('metal', 0xb85f2c),
    copperDeep: paint('metal', 0x823e1a),

    paperCream: paint('silk', 0xf5ebd5),
    paperEdge: paint('silk', 0xe0ccaa),

    naanGold: paint('plaster', 0xdca454),
    naanCrust: paint('timber', 0xb5722b),
    naanBlister: paint('timber', 0x693714),
    sesameWhite: paint('plaster', 0xfaf4e1),
    sesameBlack: paint('ashlar', 0x26211d),

    lambSear: paint('timber', 0x6b321b),
    lambSpice: paint('timber', 0x914722),
    lambChar: paint('timber', 0x3d1a0e),

    cabbageBright: paint('glaze', 0x8f2e8c),
    cabbageDeep: paint('glaze', 0x571759),
    cilantroBright: paint('glaze', 0x3ba834),
    cilantroDeep: paint('glaze', 0x226e22),

    celadonLight: paint('glaze', 0xa8cbb8),
    celadonMid: paint('glaze', 0x84ad97),
    celadonRim: paint('glaze', 0x5c5448),
    yogurtWhite: paint('glaze', 0xfaf8f2),
    yogurtCream: paint('glaze', 0xebe5d5),
  };

  // 1. Shallow hammered-copper oval platter grounded at gy = 0 & parchment liner
  buildCopperPlatterAndParchment(g, pal);

  // 2. Two blistered golden sesame-studded naan pockets overflowing with spiced lamb & veg
  const pockets = [
    { cx: 21.5, cz: 17.5, yBase: 4, yaw: 0.24 },
    { cx: 24.5, cz: 27.5, yBase: 4, yaw: -0.18 },
  ];
  for (const cfg of pockets) {
    stampNaanMeatPocket(g, cfg, pal);
  }

  // 3. Small celadon bowl of white yogurt-herb dip beside the pockets
  buildCeladonYogurtBowl(g, pal);

  // Explicit 2x downsampling for LOD1 so lod1Vertices is ~25%-38% of lod0Vertices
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
  min: Object.freeze({ x: -0.174, y: 0, z: -0.12 }),
  max: Object.freeze({ x: 0.174, y: 0.078, z: 0.12 }),
});

export const ASSET_ENTRY = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  itemId: ASSET_ID,
  packId: PACK_ID,
  name: '芝麻馕夹肉饼',
  nameEn: 'Sesame Naan Meat Pocket',
  lore: '浅口锤纹椭圆铜盘衬以米白油纸稳贴桌面，盘中两枚烤至金黄起泡、撒满黑白芝麻的开口馕饼夹满孜然炙烤香料羊肉条、紫甘蓝丝与鲜绿香菜，旁配青釉小瓷碗盛装香草白酸奶蘸酱。',
  category: 'small_prop',
  domain: 'culinary_tableware',
  craftTier: MASTER,
  tags: Object.freeze(['culinary', 'snack', 'naan', 'flatbread', 'lamb', 'platter', 'dip', 'small_prop']),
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
