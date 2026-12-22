/**
 * @file src/content/packs/settlement_layouts/roads_bridges_and_waystations/p5r_rdw_carved_granite_milestone.js
 * Session 5 Phase 5 (Wave P5F16 / Seat neon04) standalone Part R relic module:
 * `c10_rdw_carved_granite_milestone` (`pack_c10_roads_bridges_and_waystations`).
 *
 * Inscribed Granite Milestone Stele (花岗里程碑):
 * - Imperial highway rough-hewn blue-white granite milestone stele (~0.85m wide x 1.60m tall)
 *   strictly grounded at y = 0 on a stepped stone plinth with scattered roadside cobbles
 *   (`matte_voxel`).
 * - Recessed front inscription panel carved with `g.clear()` and inlaid with cinnabar-vermilion
 *   prefecture mileage glyphs (`glazed_ceramic`), crowned by a forged-bronze imperial road crest
 *   and anchored by a riveted iron reinforcing collar (`metallic_forged`).
 * - Blanketed at the base by damp emerald moss cushions and clusters of yellow and white
 *   roadside wildflowers (`matte_voxel` + `glazed_ceramic`).
 */

import { grid, paint, strand, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';

export const ASSET_ID = 'c10_rdw_carved_granite_milestone';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c10_roads_bridges_and_waystations';
export const VOXEL_SIZE = 0.025;

const VS = VOXEL_SIZE;
const GRID_W = 40;
const GRID_H = 68;
const GRID_D = 34;
const CX = 20;
const CZ = 17;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '花岗里程碑',
  nameEn: 'Inscribed Granite Milestone Stele',
  category: 'relic',
  subCategory: 'highway_milestone_stele',
  voxelSizeMeters: VOXEL_SIZE,
  steleHeightMeters: 1.60,
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'milestone_front_read',
      kind: 'read_stele',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 0.78 }),
        yawRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 0.48 }),
        yawRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 0.86 }),
        yawRad: 0,
      }),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'milestone_inscription',
      kind: 'text',
      socket: 'milestone_front_read',
      at: Object.freeze([0, 0.90, 0.14]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'milestone_road_crest',
      kind: 'clue',
      socket: 'milestone_front_read',
      at: Object.freeze([0, 1.30, 0.14]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

export const kineticParts = Object.freeze([]);

function hash3D(x, y, z, seed) {
  let h = ((x * 374761393) ^ (y * 668265263) ^ (z * 2147483647) ^ (seed * 1442695041)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

/**
 * Downsamples a full-resolution voxel grid by 2x along all three axes into a
 * half-resolution grid preserving grounding, vermilion lettering, and bronze crest.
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
        let chosenMatKey = 'stone_granite';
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
              const matKey = src.materialKeys[matId] || 'stone_granite';
              let score = 1;
              if (dy === 0 && sy === 0) score += 20;
              if (matKey === 'metallic_forged') score += 8;
              else if (matKey === 'glazed_ceramic') score += 6;
              if (oy === 1) score += 1;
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
 * Picks speckled blue-white granite shade for a given voxel coordinate.
 */
function pickGraniteColor(pal, x, y, z, weathered = false) {
  const h = hash3D(x, y, z, 13);
  if (weathered && h > 0.62) return pal.graniteDamp(x, y, z);
  if (h > 0.86) return pal.graniteMica(x, y, z);
  if (h < 0.16) return pal.graniteSpeck(x, y, z);
  if (h > 0.52) return pal.graniteLight(x, y, z);
  return pal.graniteBase(x, y, z);
}

/**
 * Sculpts the rough-hewn stepped granite plinth and half-buried roadside
 * cobbles strictly grounded flush at gy = 0..13.
 */
function buildGranitePlinth(g, pal) {
  // 1. Lower broad footing slab (gy = 0..4), flush at gy = 0
  for (let y = 0; y <= 4; y += 1) {
    const halfX = y <= 2 ? 14 : 13;
    const halfZ = y <= 2 ? 11 : 10;
    for (let dz = -halfZ; dz <= halfZ; dz += 1) {
      for (let dx = -halfX; dx <= halfX; dx += 1) {
        if (Math.abs(dx) === halfX && Math.abs(dz) === halfZ) continue;
        // Organic rough-hewn outer edge chipping
        if (y >= 3 && (Math.abs(dx) === halfX || Math.abs(dz) === halfZ) && hash3D(CX + dx, y, CZ + dz, 7) > 0.78) {
          continue;
        }
        const x = CX + dx;
        const z = CZ + dz;
        const col = pickGraniteColor(pal, x, y, z, y <= 2);
        g.set(x, y, z, col, 'stone_granite');
      }
    }
  }

  // 2. Stepped upper granite plinth collar (gy = 5..12)
  for (let y = 5; y <= 12; y += 1) {
    const halfX = y <= 8 ? 11 : (y <= 10 ? 10 : 9);
    const halfZ = y <= 8 ? 8 : (y <= 10 ? 7 : 6);
    for (let dz = -halfZ; dz <= halfZ; dz += 1) {
      for (let dx = -halfX; dx <= halfX; dx += 1) {
        if (y >= 11 && Math.abs(dx) === halfX && Math.abs(dz) === halfZ) continue;
        const x = CX + dx;
        const z = CZ + dz;
        const col = pickGraniteColor(pal, x, y, z, y <= 7);
        g.set(x, y, z, col, 'stone_granite');
      }
    }
  }

  // 3. Scattered half-buried roadside cobbles around the footing (gy = 0..2)
  const cobbles = [
    [4, 24, 2.2],
    [35, 23, 2.0],
    [5, 9, 1.9],
    [34, 10, 2.1],
    [26, 28, 2.0],
    [13, 28, 1.8],
  ];
  for (const [cx, cz, r] of cobbles) {
    for (let y = 0; y <= 2; y += 1) {
      const yr = y === 2 ? r * 0.65 : r;
      for (let dz = -2; dz <= 2; dz += 1) {
        for (let dx = -2; dx <= 2; dx += 1) {
          if (Math.hypot(dx, dz) > yr) continue;
          const x = cx + dx;
          const z = cz + dz;
          if (x < 1 || x >= GRID_W - 1 || z < 1 || z >= GRID_D - 1) continue;
          g.set(x, y, z, pal.graniteDamp(x, y, z), 'stone_granite');
        }
      }
    }
  }
}

/**
 * Sculpts the tall rough-hewn blue-white granite milestone stele shaft
 * (gy = 13..63) with recessed front inscription frame, cinnabar-vermilion
 * inlaid mileage glyphs, bronze road crest, and iron plinth band.
 */
function buildGraniteSteleShaft(g, pal) {
  // 1. Main tapered rectangular granite shaft (gy = 13..56)
  for (let y = 13; y <= 56; y += 1) {
    const isCornice = y === 55 || y === 56;
    const halfX = isCornice ? 8 : (y >= 46 ? 7 : 8);
    const halfZ = isCornice ? 5 : 4;

    for (let dz = -halfZ; dz <= halfZ; dz += 1) {
      for (let dx = -halfX; dx <= halfX; dx += 1) {
        // Chamfered vertical corner bevels
        if (!isCornice && Math.abs(dx) === halfX && Math.abs(dz) === halfZ) continue;
        // Occasional ancient chiseled edge chips
        const x = CX + dx;
        const z = CZ + dz;
        if (!isCornice && Math.abs(dx) === halfX && y >= 24 && y <= 44 && hash3D(x, y, z, 29) > 0.92) {
          continue;
        }
        const col = pickGraniteColor(pal, x, y, z, y <= 18);
        g.set(x, y, z, col, 'stone_granite');
      }
    }
  }

  // 2. Pyramidal four-sloped stele cap (`碑首`, gy = 57..63)
  for (let y = 57; y <= 63; y += 1) {
    const step = y - 56;
    const halfX = Math.max(2, 8 - step);
    const halfZ = Math.max(1, 5 - Math.ceil(step * 0.6));
    for (let dz = -halfZ; dz <= halfZ; dz += 1) {
      for (let dx = -halfX; dx <= halfX; dx += 1) {
        if (step <= 4 && Math.abs(dx) === halfX && Math.abs(dz) === halfZ) continue;
        const x = CX + dx;
        const z = CZ + dz;
        const col = pickGraniteColor(pal, x, y, z, false);
        g.set(x, y, z, col, 'stone_granite');
      }
    }
  }

  // 3. Carved recessed front inscription border (`g.clear()` at z = CZ + 4, gy = 20..47)
  const frontZ = CZ + 4;
  for (let y = 20; y <= 47; y += 1) {
    for (let dx = -5; dx <= 5; dx += 1) {
      const onBorder = y === 20 || y === 47 || Math.abs(dx) === 5;
      if (onBorder) {
        g.clear(CX + dx, y, frontZ);
      }
    }
  }

  // 4. Cinnabar-vermilion inlaid mileage & prefecture glyphs (`正面阴刻填朱州城里数`)
  // Two crisp vertical calligraphic columns carved into the front face (z = CZ + 4)
  const glyphStrokes = [
    // Right column (prefecture header: x = CX + 2, gy = 24..44)
    [[CX + 1, 44, frontZ], [CX + 3, 44, frontZ]],
    [[CX + 2, 45, frontZ], [CX + 2, 42, frontZ]],
    [[CX + 1, 41, frontZ], [CX + 3, 41, frontZ]],
    [[CX + 1, 39, frontZ], [CX + 1, 36, frontZ]],
    [[CX + 3, 39, frontZ], [CX + 3, 36, frontZ]],
    [[CX + 1, 37, frontZ], [CX + 3, 37, frontZ]],
    [[CX + 1, 34, frontZ], [CX + 3, 34, frontZ]],
    [[CX + 2, 34, frontZ], [CX + 2, 30, frontZ]],
    [[CX + 1, 32, frontZ], [CX + 3, 32, frontZ]],
    [[CX + 1, 28, frontZ], [CX + 3, 28, frontZ]],
    [[CX + 2, 29, frontZ], [CX + 2, 24, frontZ]],
    [[CX + 1, 24, frontZ], [CX + 3, 24, frontZ]],

    // Left column (ten-li mileage numeral: x = CX - 2, gy = 24..44)
    [[CX - 3, 43, frontZ], [CX - 1, 43, frontZ]],
    [[CX - 2, 45, frontZ], [CX - 2, 41, frontZ]],
    [[CX - 3, 38, frontZ], [CX - 1, 38, frontZ]],
    [[CX - 3, 38, frontZ], [CX - 3, 35, frontZ]],
    [[CX - 1, 38, frontZ], [CX - 1, 35, frontZ]],
    [[CX - 3, 35, frontZ], [CX - 1, 35, frontZ]],
    [[CX - 2, 37, frontZ], [CX - 2, 32, frontZ]],
    [[CX - 3, 32, frontZ], [CX - 1, 32, frontZ]],
    [[CX - 3, 29, frontZ], [CX - 1, 29, frontZ]],
    [[CX - 2, 29, frontZ], [CX - 2, 25, frontZ]],
    [[CX - 3, 25, frontZ], [CX - 1, 25, frontZ]],
  ];

  for (const pts of glyphStrokes) {
    strand(g, pts, (x, y, z) => (
      hash3D(x, y, z, 77) > 0.4 ? pal.cinnabarBright(x, y, z) : pal.cinnabarDeep(x, y, z)
    ), 0, 'glazed_ceramic');
  }

  // Subtle side-flank directional road chevron inlaid with weathered cinnabar
  for (const side of [-1, 1]) {
    const sx = CX + side * 8;
    g.set(sx, 35, CZ, pal.cinnabarDeep(sx, 35, CZ), 'glazed_ceramic');
    g.set(sx, 36, CZ + 1, pal.cinnabarDeep(sx, 36, CZ + 1), 'glazed_ceramic');
    g.set(sx, 34, CZ + 1, pal.cinnabarDeep(sx, 34, CZ + 1), 'glazed_ceramic');
  }

  // 5. Forged-bronze imperial highway crest medallion on the upper brow (gy = 49..53, z = CZ + 5)
  const crestZ = CZ + 5;
  for (let dy = -2; dy <= 2; dy += 1) {
    for (let dx = -2; dx <= 2; dx += 1) {
      const r = Math.hypot(dx, dy);
      if (r > 2.3) continue;
      const x = CX + dx;
      const y = 51 + dy;
      const isBoss = r < 1.1;
      const col = isBoss ? pal.bronzeBright(x, y, crestZ) : pal.bronzeMid(x, y, crestZ);
      g.set(x, y, crestZ, col, 'metallic_forged');
    }
  }

  // 6. Riveted dark-iron reinforcing collar band anchoring stele base (gy = 14..16)
  for (let y = 14; y <= 16; y += 1) {
    for (let dz = -5; dz <= 5; dz += 1) {
      for (let dx = -9; dx <= 9; dx += 1) {
        const onBand = (Math.abs(dx) === 9 && Math.abs(dz) <= 4)
          || (Math.abs(dz) === 5 && Math.abs(dx) <= 8);
        if (!onBand) continue;
        const x = CX + dx;
        const z = CZ + dz;
        const isRivet = y === 15 && (Math.abs(dx) === 6 || Math.abs(dz) === 3);
        const col = isRivet ? pal.ironHighlight(x, y, z)
          : (y === 16 ? pal.ironMid(x, y, z) : pal.ironDark(x, y, z));
        g.set(x, y, z, col, 'metallic_forged');
      }
    }
  }
}

/**
 * Sculpts damp emerald moss cushions blanketing the granite plinth and
 * delicate yellow and white roadside wildflower clusters around the base.
 */
function buildBaseMossAndRoadsideFlowers(g, pal) {
  const mossPads = [
    { cx: 10, cz: 25, rx: 4.0, rz: 3.4, topY: 5 },
    { cx: 29, cz: 25, rx: 4.2, rz: 3.2, topY: 5 },
    { cx: 9, cz: 11, rx: 3.8, rz: 3.4, topY: 6 },
    { cx: 31, cz: 12, rx: 4.0, rz: 3.2, topY: 5 },
    { cx: 18, cz: 26, rx: 3.4, rz: 2.6, topY: 4 },
    { cx: 20, cz: 9, rx: 4.2, rz: 2.8, topY: 5 },
  ];

  for (let i = 0; i < mossPads.length; i += 1) {
    const mp = mossPads[i];
    for (let y = 0; y <= mp.topY; y += 1) {
      const shrink = 1 - y * 0.14;
      for (let dz = -4; dz <= 4; dz += 1) {
        for (let dx = -4; dx <= 4; dx += 1) {
          if (Math.hypot(dx / (mp.rx * shrink), dz / (mp.rz * shrink)) > 1.0) continue;
          const x = Math.round(mp.cx + dx);
          const z = Math.round(mp.cz + dz);
          if (x < 2 || x >= GRID_W - 2 || z < 2 || z >= GRID_D - 2) continue;
          const h = hash3D(x, y, z, 41 + i);
          if (y === mp.topY && h < 0.35) continue;
          const col = h > 0.65 ? pal.mossBright(x, y, z)
            : (h > 0.28 ? pal.mossMid(x, y, z) : pal.mossDark(x, y, z));
          g.set(x, y, z, col, 'foliage_moss');
        }
      }
    }
  }

  // Moss creeping onto the upper plinth step & stele corners (gy = 8..13)
  for (let y = 8; y <= 13; y += 1) {
    for (let dz = -7; dz <= 7; dz += 1) {
      for (let dx = -10; dx <= 10; dx += 1) {
        const x = CX + dx;
        const z = CZ + dz;
        if (!g.get(x, y, z)) continue;
        const onCorner = Math.abs(dx) >= 7 && Math.abs(dz) >= 4;
        if (onCorner && hash3D(x, y, z, 89) > 0.45) {
          g.set(x, y, z, pal.mossMid(x, y, z), 'foliage_moss');
        }
      }
    }
  }

  // Seven clusters of yellow and white roadside wildflowers around the mossy base
  const flowers = [
    { base: [9, 3, 26], tip: [7, 11, 28], petal: 'flowerWhite', center: 'flowerYellow' },
    { base: [12, 4, 26], tip: [11, 10, 29], petal: 'flowerYellow', center: 'flowerGoldDeep' },
    { base: [28, 4, 26], tip: [30, 11, 28], petal: 'flowerYellow', center: 'flowerGoldDeep' },
    { base: [31, 3, 25], tip: [33, 10, 27], petal: 'flowerWhite', center: 'flowerYellow' },
    { base: [8, 3, 11], tip: [6, 11, 9], petal: 'flowerWhite', center: 'flowerYellow' },
    { base: [32, 3, 11], tip: [34, 10, 9], petal: 'flowerYellow', center: 'flowerGoldDeep' },
    { base: [19, 3, 27], tip: [18, 9, 29], petal: 'flowerWhite', center: 'flowerYellow' },
  ];

  for (let f = 0; f < flowers.length; f += 1) {
    const fl = flowers[f];
    const mid = [
      Math.round((fl.base[0] + fl.tip[0]) / 2),
      Math.round((fl.base[1] + fl.tip[1]) / 2),
      Math.round((fl.base[2] + fl.tip[2]) / 2),
    ];
    strand(g, [fl.base, mid, fl.tip], (x, y, z) => pal.stemGreen(x, y, z), 0, 'foliage_herb');
    g.set(mid[0] + 1, mid[1], mid[2], pal.mossBright(mid[0] + 1, mid[1], mid[2]), 'foliage_moss');

    const [tx, ty, tz] = fl.tip;
    const petalFn = pal[fl.petal];
    const centerFn = pal[fl.center];
    g.set(tx, ty, tz, centerFn(tx, ty, tz), 'glazed_ceramic');
    for (const [ox, oz] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
      const px = tx + ox;
      const pz = tz + oz;
      if (px >= 1 && px < GRID_W - 1 && pz >= 1 && pz < GRID_D - 1) {
        g.set(px, ty, pz, petalFn(px, ty, pz), 'glazed_ceramic');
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
    graniteDamp: paint('ashlar', 0x616c73),
    graniteSpeck: paint('ashlar', 0x707b82),
    graniteBase: paint('ashlar', 0x9aa5ad),
    graniteLight: paint('ashlar', 0xb8c3cc),
    graniteMica: paint('ashlar', 0xd5dfe6),

    cinnabarDeep: paint('glaze', 0x9e1b18),
    cinnabarBright: paint('glaze', 0xd62d24),

    ironDark: paint('metal', 0x26282b),
    ironMid: paint('metal', 0x3b3e45),
    ironHighlight: paint('metal', 0x5c6069),

    bronzeMid: paint('metal', 0x8f6b36),
    bronzeBright: paint('metal', 0xc79b4e),

    mossDark: paint('plaster', 0x2f4f24),
    mossMid: paint('plaster', 0x4b7834),
    mossBright: paint('plaster', 0x71a64b),
    stemGreen: paint('timber', 0x3d6629),

    flowerWhite: paint('glaze', 0xf5f3eb),
    flowerYellow: paint('glaze', 0xf5cd3d),
    flowerGoldDeep: paint('glaze', 0xd99b1e),
  };

  // 1. Rough-hewn stepped granite plinth & roadside cobbles (gy = 0..12)
  buildGranitePlinth(g, pal);

  // 2. Tapered granite stele shaft, vermilion glyphs, bronze crest & iron collar
  buildGraniteSteleShaft(g, pal);

  // 3. Damp base moss cushions & yellow-white roadside wildflowers
  buildBaseMossAndRoadsideFlowers(g, pal);

  // Unified 2x voxel grid downsample for LOD1 preserving grounding & lettering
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
  min: Object.freeze({ x: -0.425, y: 0, z: -0.35 }),
  max: Object.freeze({ x: 0.425, y: 1.60, z: 0.35 }),
});

export const ASSET_ENTRY = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  itemId: ASSET_ID,
  packId: PACK_ID,
  name: '花岗里程碑',
  nameEn: 'Inscribed Granite Milestone Stele',
  lore: '官道每十里竖立的粗琢青白花岗方碑，正面阴刻填朱州城里数，底座覆着湿润青苔并伴生几丛黄白路边野花。',
  category: 'relic',
  domain: 'roads_bridges_and_waystations',
  craftTier: MASTER,
  tags: Object.freeze([
    'relic',
    'milestone',
    'stele',
    'granite',
    'highway',
    'inscription',
    'roadside',
    'waystation',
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
