/**
 * @file src/content/packs/culinary_tableware/p4d_flagon_emeraldbough_elderflower_mead.js
 * Session 5 Phase 4 (Wave P4F19 / Seat neon04) standalone culinary tableware module:
 * `c2_dish_flagon_emeraldbough_elderflower_mead` (pack_c2_culinary_tableware_feasts).
 *
 * Emeraldbough Elderflower Mead Flagon (翠枝接骨木花蜜酒壶):
 * - Varnished oak serving tray with forged pewter corner straps strictly grounded
 *   at y = 0 (`glazed_ceramic` + `metallic_forged`), holding an embossed
 *   leaf-green glazed stoneware flagon with curved pouring handle, pewter neck
 *   collar, hinged domed pewter thumb-lid and finial (`glazed_ceramic` +
 *   `metallic_forged`), paired with a small faceted crystal tasting cup filled
 *   with pale-gold elderflower mead (`translucent_crystal`) garnished with tiny
 *   white-and-gold elderflower blossoms.
 */

import { grid, paint, strand, finish, MASTER } from '../../../core/VoxelV3SurfaceCraft.js';
import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../contracts/validators.js';

export const ASSET_ID = 'c2_dish_flagon_emeraldbough_elderflower_mead';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c2_culinary_tableware_feasts';
export const VOXEL_SIZE = 0.005;

const VS = VOXEL_SIZE;
const GRID_W = 54;
const GRID_H = 54;
const GRID_D = 40;
const FLG_CX = 19;
const FLG_CZ = 20;
const CUP_CX = 39;
const CUP_CZ = 21;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '翠枝接骨木花蜜酒壶',
  category: 'small_prop',
  subCategory: 'tavern_beverage_flagon',
  voxelSizeMeters: VOXEL_SIZE,
  thermal: Object.freeze({ state: 'chilled', foodSurfaceY: 0.095 }),
  serving: Object.freeze({ portions: 4, style: 'flagon_and_tasting_cup' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['beverage', 'mead', 'flagon', 'elderflower', 'cup', 'tray', 'small_prop']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.26, 0.25, 0.17]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.26, 0.25, 0.17]),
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
 * Stamps the varnished oak serving tray strictly grounded at gy = 0 with raised
 * molded rim and forged pewter corner rivets (`glazed_ceramic` + `metallic_forged`).
 */
function buildOakServingTray(g, pal) {
  const cx = 27;
  const cz = 20;

  for (let y = 0; y <= 3; y += 1) {
    const hx = y === 0 ? 22.8 : 23.6;
    const hz = y === 0 ? 14.0 : 14.8;
    for (let z = 4; z <= GRID_D - 5; z += 1) {
      for (let x = 2; x <= GRID_W - 3; x += 1) {
        const d = roundedRectSDF(x, z, cx, cz, hx, hz, 3.6);
        if (d > 0) continue;

        const isRim = d >= -1.8;
        if (y === 3 && !isRim) continue;

        const isCornerStrap = y >= 2 && isRim && Math.abs(x - cx) >= 19.2 && Math.abs(z - cz) >= 10.5;
        if (isCornerStrap) {
          g.set(x, y, z, y === 3 ? pal.pewterBright(x, y, z) : pal.pewterMid(x, y, z), 'metallic_forged');
        } else {
          let col = pal.oakMid(x, y, z);
          if (y === 0 || isRim) col = pal.oakDark(x, y, z);
          else if ((z + Math.floor(Math.sin(x * 0.14) * 1.5)) % 4 === 0) col = pal.oakGrain(x, y, z);
          else if (hash3D(x, y, z, 11) > 0.68) col = pal.oakLight(x, y, z);
          g.set(x, y, z, col, 'glazed_ceramic');
        }
      }
    }
  }
}

/**
 * Computes outer radius of the embossed leaf-green glazed stoneware flagon at height gy.
 */
function flagonProfile(gy) {
  if (gy <= 5) return 8.2 - (gy - 3) * 0.35;
  if (gy <= 15) {
    const t = (gy - 5) / 10;
    return 7.5 + Math.sin(t * Math.PI * 0.5) * 3.3;
  }
  if (gy <= 26) {
    const t = (gy - 15) / 11;
    return 10.8 - t * 4.8;
  }
  if (gy <= 34) {
    const t = (gy - 26) / 8;
    return 6.0 - Math.sin(t * Math.PI) * 0.6;
  }
  if (gy <= 38) return 5.8 + (gy - 34) * 0.22;
  return 0;
}

/**
 * Stamps the embossed leaf-green glazed stoneware flagon (`glazed_ceramic`) with
 * curved handle, pewter neck hinge collar, hinged domed pewter thumb-lid, thumb
 * lift lever, and finial (`metallic_forged`).
 */
function buildEmeraldboughFlagon(g, pal) {
  // 1. Stoneware body with embossed leaf-bough botanical relief
  for (let y = 3; y <= 38; y += 1) {
    const baseR = flagonProfile(y);
    for (let z = FLG_CZ - 13; z <= FLG_CZ + 13; z += 1) {
      for (let x = FLG_CX - 13; x <= FLG_CX + 13; x += 1) {
        const dx = x - FLG_CX;
        const dz = z - FLG_CZ;
        const r = Math.hypot(dx, dz);
        const ang = Math.atan2(dz, dx);

        // Pinched pouring spout lip extending toward +X at gy = 34..38
        const spoutBoost = y >= 34 && dx > 0 && Math.abs(dz) <= 2.4
          ? ((y - 33) * 0.42) * Math.max(0, 1 - Math.abs(dz) / 2.6)
          : 0;

        // Embossed botanical leaf-bough relief pattern around the flagon belly (gy = 10..24)
        const leafWave = Math.sin(ang * 6 + y * 0.28) * Math.cos(ang * 3 - y * 0.18);
        const isLeafRelief = y >= 10 && y <= 24 && leafWave > 0.46;
        const rOut = baseR + spoutBoost + (isLeafRelief ? 0.55 : 0);
        if (r > rOut) continue;

        // Forged pewter neck collar band at gy = 32..34
        if (y >= 32 && y <= 34 && r >= baseR - 1.1) {
          const col = y === 33 ? pal.pewterBright(x, y, z) : pal.pewterDark(x, y, z);
          g.set(x, y, z, col, 'metallic_forged');
          continue;
        }

        // Glazed stoneware body & interior
        let col;
        if (y <= 5) {
          col = pal.stoneFoot(x, y, z);
        } else if (isLeafRelief) {
          col = leafWave > 0.72 ? pal.goldAccent(x, y, z) : pal.emeraldRelief(x, y, z);
        } else if (y === 25 || y === 26 || y === 9) {
          // Turned decorative glaze rib rings
          col = pal.emeraldBright(x, y, z);
        } else if (y <= 14) {
          col = pal.emeraldDark(x, y, z);
        } else {
          col = hash3D(x, y, z, 29) > 0.65 ? pal.emeraldBright(x, y, z) : pal.emeraldMid(x, y, z);
        }
        g.set(x, y, z, col, 'glazed_ceramic');
      }
    }
  }

  // 2. Curved glazed stoneware pouring handle on the -X side (gy = 14..33)
  strand(
    g,
    [
      [FLG_CX - 6, 33, FLG_CZ],
      [FLG_CX - 12, 31, FLG_CZ],
      [FLG_CX - 14, 24, FLG_CZ],
      [FLG_CX - 13, 17, FLG_CZ],
      [FLG_CX - 9, 14, FLG_CZ],
    ],
    (x, y, z) => (y >= 26 ? pal.emeraldBright(x, y, z) : pal.emeraldDark(x, y, z)),
    1,
    'glazed_ceramic'
  );

  // 3. Hinged domed pewter lid, thumb-lift lever & finial (`metallic_forged`, gy = 38..49)
  for (let y = 39; y <= 45; y += 1) {
    const t = (y - 39) / 6;
    const rLid = y === 39 ? 6.8 : Math.max(1.8, 6.2 * Math.cos(t * Math.PI * 0.48));
    for (let z = FLG_CZ - 8; z <= FLG_CZ + 8; z += 1) {
      for (let x = FLG_CX - 8; x <= FLG_CX + 8; x += 1) {
        const r = Math.hypot(x - FLG_CX, z - FLG_CZ);
        if (r > rLid) continue;
        const col = y === 39 || r >= rLid - 1.0
          ? pal.pewterMid(x, y, z)
          : (y >= 43 ? pal.pewterBright(x, y, z) : pal.pewterDark(x, y, z));
        g.set(x, y, z, col, 'metallic_forged');
      }
    }
  }

  // Turned pewter lid finial knob (gy = 46..49)
  for (let y = 46; y <= 49; y += 1) {
    const rFin = y === 47 || y === 48 ? 1.8 : 1.1;
    for (let z = FLG_CZ - 2; z <= FLG_CZ + 2; z += 1) {
      for (let x = FLG_CX - 2; x <= FLG_CX + 2; x += 1) {
        if (Math.hypot(x - FLG_CX, z - FLG_CZ) <= rFin) {
          g.set(x, y, z, y >= 48 ? pal.pewterBright(x, y, z) : pal.pewterMid(x, y, z), 'metallic_forged');
        }
      }
    }
  }

  // Pewter hinge & curved thumb-lift lever above the handle (-X side, gy = 34..42)
  strand(
    g,
    [
      [FLG_CX - 6, 35, FLG_CZ],
      [FLG_CX - 8, 39, FLG_CZ],
      [FLG_CX - 11, 41, FLG_CZ],
    ],
    (x, y, z) => (y >= 40 ? pal.pewterBright(x, y, z) : pal.pewterMid(x, y, z)),
    0,
    'metallic_forged'
  );
}

/**
 * Stamps the small faceted crystal tasting cup filled with pale-gold elderflower
 * mead (`translucent_crystal`), garnished with tiny white-and-gold elderflower
 * blossoms (`glazed_ceramic`) plus a fresh elderflower sprig resting on the tray.
 */
function buildCrystalTastingCupAndBlossoms(g, pal) {
  // 1. Small 8-faceted crystal tasting cup & pale-gold elderflower mead (`translucent_crystal`)
  for (let y = 3; y <= 20; y += 1) {
    const t = (y - 3) / 17;
    const baseOut = 5.4 + t * 1.9;
    for (let z = CUP_CZ - 9; z <= CUP_CZ + 9; z += 1) {
      for (let x = CUP_CX - 9; x <= CUP_CX + 9; x += 1) {
        const dx = x - CUP_CX;
        const dz = z - CUP_CZ;
        const r = Math.hypot(dx, dz);
        const ang = Math.atan2(dz, dx);
        const facet = y >= 6 ? 0.35 * Math.cos(ang * 8) : 0;
        const rOut = baseOut + facet;
        const rIn = y <= 5 ? -1 : baseOut - 1.25;
        if (r > rOut) continue;

        if (rIn < 0 || r >= rIn) {
          // Faceted crystal cup wall, weighted base & rim
          const isRidge = Math.cos(ang * 8) > 0.45;
          const col = y >= 19
            ? pal.glassRim(x, y, z)
            : (isRidge ? pal.glassHighlight(x, y, z) : pal.glassClear(x, y, z));
          g.set(x, y, z, col, 'translucent_crystal');
        } else if (y >= 6 && y <= 16) {
          // Pale-gold honeyed elderflower mead (`translucent_crystal`)
          let col;
          if (y <= 9) col = pal.meadDeep(x, y, z);
          else if (y <= 14) col = pal.meadGold(x, y, z);
          else col = pal.meadPale(x, y, z);
          g.set(x, y, z, col, 'translucent_crystal');
        }
      }
    }
  }

  // 2. Tiny white-and-gold elderflower blossoms floating on the mead surface (`glazed_ceramic`)
  const cupBlossoms = [
    [CUP_CX - 2, 17, CUP_CZ - 1],
    [CUP_CX + 2, 17, CUP_CZ + 2],
    [CUP_CX + 1, 17, CUP_CZ - 2],
    [CUP_CX - 1, 17, CUP_CZ + 2],
  ];
  for (const [bx, by, bz] of cupBlossoms) {
    g.set(bx, by, bz, pal.flowerGold(bx, by, bz), 'glazed_ceramic');
    for (const [ox, oz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const px = bx + ox;
      const pz = bz + oz;
      if (Math.hypot(px - CUP_CX, pz - CUP_CZ) < 5.0) {
        g.set(px, by, pz, pal.flowerWhite(px, by, pz), 'glazed_ceramic');
      }
    }
  }

  // 3. Fresh elderflower bough sprig resting on the oak tray between flagon and cup
  strand(
    g,
    [
      [27, 3, 29],
      [31, 3, 28],
      [35, 3, 30],
    ],
    (x, y, z) => pal.emeraldBright(x, y, z),
    0,
    'glazed_ceramic'
  );
  const trayFlowers = [
    [29, 4, 29],
    [32, 4, 27],
    [35, 4, 30],
    [33, 4, 31],
  ];
  for (const [fx, fy, fz] of trayFlowers) {
    g.set(fx, fy, fz, pal.flowerGold(fx, fy, fz), 'glazed_ceramic');
    g.set(fx + 1, fy, fz, pal.flowerWhite(fx + 1, fy, fz), 'glazed_ceramic');
    g.set(fx, fy, fz + 1, pal.flowerWhite(fx, fy, fz + 1), 'glazed_ceramic');
  }
}

export function build(id = ASSET_ID, ctx = {}) {
  const isLod1 = (ctx?.lodLevel ?? ctx?.lod ?? 0) >= 1;
  const g = grid(GRID_W, GRID_H, GRID_D, VS);

  const pal = {
    oakDark: paint('timber', 0x5c3c22),
    oakMid: paint('timber', 0x8a5d36),
    oakLight: paint('timber', 0xad7a4b),
    oakGrain: paint('timber', 0x704a2b),

    stoneFoot: paint('ashlar', 0x8f7e67),
    emeraldDark: paint('glaze', 0x1b4d32),
    emeraldMid: paint('glaze', 0x2a6e46),
    emeraldBright: paint('glaze', 0x45945e),
    emeraldRelief: paint('glaze', 0x62b878),
    goldAccent: paint('glaze', 0xd9be6c),

    pewterDark: paint('metal', 0x5a626b),
    pewterMid: paint('metal', 0x8d97a1),
    pewterBright: paint('metal', 0xc4cdd6),

    glassClear: paint('glaze', 0xdbf0f7),
    glassHighlight: paint('glaze', 0xf2fbff),
    glassRim: paint('glaze', 0xffffff),

    meadDeep: paint('glaze', 0xcfa029),
    meadGold: paint('glaze', 0xebca54),
    meadPale: paint('glaze', 0xfaf09e),

    flowerWhite: paint('plaster', 0xfcfaf2),
    flowerGold: paint('plaster', 0xf5cc42),
  };

  // 1. Varnished oak serving tray strictly grounded at gy = 0 with pewter corner straps
  buildOakServingTray(g, pal);

  // 2. Embossed leaf-green glazed stoneware flagon with hinged pewter thumb-lid
  buildEmeraldboughFlagon(g, pal);

  // 3. Faceted crystal tasting cup with pale-gold elderflower mead & blossoms
  buildCrystalTastingCupAndBlossoms(g, pal);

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
  min: Object.freeze({ x: -0.125, y: 0, z: -0.08 }),
  max: Object.freeze({ x: 0.125, y: 0.25, z: 0.08 }),
});

export const ASSET_ENTRY = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  itemId: ASSET_ID,
  packId: PACK_ID,
  name: '翠枝接骨木花蜜酒壶',
  nameEn: 'Emeraldbough Elderflower Mead Flagon',
  lore: '深色橡木托盘稳贴桌面，翠绿浮雕枝叶釉陶酒壶配有弧形壶柄与带按压拇指杆的铰链锡镴圆盖，旁配棱面水晶品酒杯盛满淡金接骨木花蜜酒，点缀细碎白金接骨木花瓣。',
  category: 'small_prop',
  domain: 'culinary_tableware',
  craftTier: MASTER,
  tags: Object.freeze(['culinary', 'beverage', 'mead', 'flagon', 'elderflower', 'cup', 'tray', 'small_prop']),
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

export const fluidContainers = Object.freeze([
  Object.freeze({
    "id": "c2_dish_flagon_emeraldbough_elderflower_mead_vessel",
    "kind": "wine_vessel",
    "closedShell": true,
    "initialMass": 0,
    "capacityLiters": 2.318,
    "floorY": 0.045,
    "rimY": 0.212,
    "innerBoundsM": {
      "min": [
        -0.085,
        0.045,
        -0.052
      ],
      "max": [
        0.085,
        0.212,
        0.052
      ]
    },
    "fillPort": {
      "localPos": [
        0,
        0.212,
        0
      ],
      "normal": [
        0,
        1,
        0
      ],
      "radiusM": 0.044
    },
    "pourPort": {
      "localPos": [
        0.077,
        0.212,
        0
      ],
      "normal": [
        0.707,
        0.707,
        0
      ],
      "radiusM": 0.018
    }
  }),
]);
