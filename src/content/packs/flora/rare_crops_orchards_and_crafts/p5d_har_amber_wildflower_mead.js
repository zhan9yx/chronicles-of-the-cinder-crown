/**
 * @file src/content/packs/flora/rare_crops_orchards_and_crafts/p5d_har_amber_wildflower_mead.js
 * Session 5 Phase 5 (Wave P5F10 / Seat neon04) standalone dish_tableware module:
 * `c9_har_amber_wildflower_mead` (`pack_c9_rare_crops_orchards_and_crafts`).
 *
 * Beeswax-Sealed Wildflower Mead (琥珀蜂蜜酒):
 * - Rustic bark-edged oval tree-slice wooden coaster strictly grounded at y = 0
 *   with concentric growth rings (`matte_voxel`).
 * - Hand-thrown two-tone glazed stoneware mead bottle with shoulder finger-loop,
 *   hemp twine neck wrap with tucked dried wildflowers (`matte_voxel`), thick
 *   dripping golden beeswax seal over the cork, and a stamped crimson wax seal
 *   medallion on the shoulder (`glazed_ceramic`).
 * - Paired with a stemmed clear glass goblet banded with gilded brass hoops
 *   (`metallic_forged`) brimming with luminous amber wildflower mead
 *   (`translucent_crystal`), plus a small tasting dish holding a carved hexagonal
 *   golden honeycomb chunk glistening with honey.
 */

import { grid, paint, strand, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';

export const ASSET_ID = 'c9_har_amber_wildflower_mead';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c9_rare_crops_orchards_and_crafts';
export const VOXEL_SIZE = 0.006;

const VS = VOXEL_SIZE;
const GRID_W = 52;
const GRID_H = 40;
const GRID_D = 38;
const MAT_CX = 26;
const MAT_CZ = 19;
const BOT_CX = 17;
const BOT_CZ = 19;
const GLASS_CX = 37;
const GLASS_CZ = 15;
const COMB_CX = 35;
const COMB_CZ = 27;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '琥珀蜂蜜酒',
  nameEn: 'Beeswax-Sealed Wildflower Mead',
  category: 'small_prop',
  subCategory: 'orchard_mead_bottle_set',
  voxelSizeMeters: VOXEL_SIZE,
  thermal: Object.freeze({ state: 'ambient', foodSurfaceY: 0.108 }),
  serving: Object.freeze({ portions: 2, style: 'beeswax_stoneware_mead_set' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze([
      'mead',
      'honey',
      'beeswax',
      'honeycomb',
      'wildflower',
      'stoneware',
      'goblet',
      'small_prop',
    ]),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.3, 0.23, 0.21]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.3, 0.23, 0.21]),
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
 * Stamps the rustic oval bark-edged tree-slice wooden coaster grounded
 * strictly at gy = 0..1 with concentric growth rings (`matte_voxel`).
 */
function buildWoodSliceCoaster(g, pal) {
  for (let y = 0; y <= 1; y += 1) {
    const rx = y === 0 ? 22.0 : 22.6;
    const rz = y === 0 ? 15.2 : 15.8;
    for (let z = 1; z <= GRID_D - 2; z += 1) {
      const dz = z - MAT_CZ;
      for (let x = 1; x <= GRID_W - 2; x += 1) {
        const dx = x - MAT_CX;
        const ang = Math.atan2(dz, dx);
        const barkWobble = Math.sin(ang * 9) * 0.02 + Math.cos(ang * 5) * 0.02;
        const ell = Math.hypot(dx / rx, dz / rz) + barkWobble;
        if (ell > 1.0) continue;

        const isBark = ell >= 0.90 || y === 0;
        const ring = Math.floor(ell * 14);
        let col = pal.woodMid(x, y, z);
        if (isBark) col = pal.barkDark(x, y, z);
        else if (ring % 2 === 0) col = pal.woodLight(x, y, z);
        else if (hash3D(x, y, z, 19) > 0.7) col = pal.woodWarm(x, y, z);
        g.set(x, y, z, col, 'matte_voxel');
      }
    }
  }
}

/**
 * Stamps the hand-thrown two-tone glazed stoneware mead bottle (`gy = 2..37`),
 * shoulder loop-handle, hemp twine wrap with tucked wildflower, dripping golden
 * beeswax seal cap, and stamped crimson wax seal medallion on the shoulder.
 */
function buildStonewareMeadBottle(g, pal) {
  const profile = [
    [2, 6.8], [3, 7.4], [4, 7.8], [5, 8.1], [6, 8.3],
    [7, 8.4], [8, 8.5], [9, 8.5], [10, 8.5], [11, 8.4],
    [12, 8.3], [13, 8.1], [14, 7.8], [15, 7.4], [16, 6.9],
    [17, 6.3], [18, 5.6], [19, 4.9], [20, 4.2], [21, 3.6],
    [22, 3.2], [23, 3.0], [24, 3.0], [25, 3.0], [26, 3.1],
    [27, 3.2], [28, 3.4], [29, 3.7], [30, 3.9], [31, 3.9],
    [32, 3.7], [33, 3.4], [34, 3.0], [35, 2.8], [36, 2.6],
  ];

  for (const [y, rOut] of profile) {
    const span = Math.ceil(rOut) + 1;
    for (let dz = -span; dz <= span; dz += 1) {
      for (let dx = -span; dx <= span; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r > rOut) continue;
        const x = BOT_CX + dx;
        const z = BOT_CZ + dz;
        const ang = Math.atan2(dz, dx);

        // Hemp twine wrap around the neck (gy = 23..25)
        if (y >= 23 && y <= 25 && r >= rOut - 0.85) {
          const isTwineTwist = (Math.floor(ang * 4) + y) % 2 === 0;
          g.set(x, y, z, isTwineTwist ? pal.twineLight(x, y, z) : pal.twineDark(x, y, z), 'matte_voxel');
          continue;
        }

        // Dripping golden beeswax seal crowning the corked bottle mouth (gy = 27..36)
        const dripDepth = 29 - Math.round(Math.max(0, Math.sin(ang * 4 + 0.6)) * 3.2);
        const isBeeswax = y >= 31 || (y >= dripDepth && r >= rOut - 0.95);
        if (isBeeswax) {
          const col = y >= 34 ? pal.beeswaxBright(x, y, z)
            : (y <= dripDepth + 1 ? pal.beeswaxDeep(x, y, z) : pal.beeswaxGold(x, y, z));
          g.set(x, y, z, col, 'glazed_ceramic');
          continue;
        }

        // Two-tone rustic stoneware glaze: warm honey-brown lower dip & speckled cream upper
        const glazeWave = 14 + Math.sin(ang * 3) * 0.7;
        const n = hash3D(x, y, z, 47);
        let col;
        if (y <= glazeWave) {
          col = y <= 4 || n < 0.25 ? pal.clayBrownDark(x, y, z) : pal.clayBrownMid(x, y, z);
        } else {
          col = n > 0.78 ? pal.clayCreamLight(x, y, z)
            : (n < 0.14 ? pal.claySpeck(x, y, z) : pal.clayCreamMid(x, y, z));
        }
        g.set(x, y, z, col, 'glazed_ceramic');
      }
    }
  }

  // Rustic ceramic thumb-loop handle on -X shoulder (gy = 18..28)
  const loopPts = [
    [BOT_CX - 4, 28, BOT_CZ],
    [BOT_CX - 8, 27, BOT_CZ],
    [BOT_CX - 9, 23, BOT_CZ],
    [BOT_CX - 8, 19, BOT_CZ],
    [BOT_CX - 6, 18, BOT_CZ],
  ];
  strand(g, loopPts, (x, y, z) => pal.clayCreamMid(x, y, z), 0, 'glazed_ceramic');
  strand(
    g,
    loopPts.map(([px, py, pz]) => [px, py, pz + 1]),
    (x, y, z) => pal.clayBrownMid(x, y, z),
    0,
    'glazed_ceramic',
  );

  // Stamped crimson-red beeswax seal medallion on +Z front shoulder (gy = 15..20)
  for (let dy = -2; dy <= 2; dy += 1) {
    for (let dx = -2; dx <= 2; dx += 1) {
      const r = Math.hypot(dx, dy);
      if (r > 2.3) continue;
      const x = BOT_CX + dx;
      const y = 17 + dy;
      const z = BOT_CZ + (y <= 16 ? 7 : 6);
      const isEmboss = r <= 1.0;
      const col = isEmboss ? pal.sealGold(x, y, z) : (r >= 1.7 ? pal.sealDeep(x, y, z) : pal.sealCrimson(x, y, z));
      g.set(x, y, z, col, 'glazed_ceramic');
    }
  }

  // Tiny dried wildflower sprig tucked into the neck hemp twine on +X/+Z side
  strand(
    g,
    [[BOT_CX + 3, 24, BOT_CZ + 1], [BOT_CX + 5, 27, BOT_CZ + 3], [BOT_CX + 6, 29, BOT_CZ + 4]],
    (x, y, z) => pal.flowerStem(x, y, z),
    0,
    'matte_voxel',
  );
  g.set(BOT_CX + 6, 29, BOT_CZ + 4, pal.flowerGold(BOT_CX + 6, 29, BOT_CZ + 4), 'matte_voxel');
  g.set(BOT_CX + 5, 28, BOT_CZ + 4, pal.flowerViolet(BOT_CX + 5, 28, BOT_CZ + 4), 'matte_voxel');
  g.set(BOT_CX + 6, 28, BOT_CZ + 3, pal.flowerGold(BOT_CX + 6, 28, BOT_CZ + 3), 'matte_voxel');
}

/**
 * Stamps the stemmed clear glass goblet banded with gilded brass hoops
 * (`metallic_forged`) and brimming with luminous golden amber wildflower mead
 * (`translucent_crystal`, gy = 2..20).
 */
function buildWildflowerMeadGoblet(g, pal) {
  // 1. Circular glass foot with gilded brass edge ring (gy = 2..3)
  for (let y = 2; y <= 3; y += 1) {
    const rLim = y === 2 ? 4.4 : 2.8;
    for (let dz = -5; dz <= 5; dz += 1) {
      for (let dx = -5; dx <= 5; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r > rLim) continue;
        const x = GLASS_CX + dx;
        const z = GLASS_CZ + dz;
        const isBrassRing = y === 2 && r >= rLim - 0.9;
        if (isBrassRing) {
          g.set(x, y, z, pal.brassBright(x, y, z), 'metallic_forged');
        } else {
          g.set(x, y, z, pal.glassClear(x, y, z), 'translucent_crystal');
        }
      }
    }
  }

  // 2. Slender clear glass stem with gilded brass knop collar (gy = 4..9)
  for (let y = 4; y <= 9; y += 1) {
    const isKnop = y === 6 || y === 7;
    const rLim = isKnop ? 1.7 : 1.05;
    for (let dz = -2; dz <= 2; dz += 1) {
      for (let dx = -2; dx <= 2; dx += 1) {
        if (Math.hypot(dx, dz) > rLim) continue;
        const x = GLASS_CX + dx;
        const z = GLASS_CZ + dz;
        if (isKnop) {
          g.set(x, y, z, y === 7 ? pal.brassBright(x, y, z) : pal.brassMid(x, y, z), 'metallic_forged');
        } else {
          g.set(x, y, z, pal.glassHighlight(x, y, z), 'translucent_crystal');
        }
      }
    }
  }

  // 3. Tulip-shaped clear glass bowl brimming with golden wildflower mead (gy = 10..20)
  const bowlProfile = [
    [10, 2.6], [11, 3.8], [12, 4.6], [13, 5.0], [14, 5.1],
    [15, 5.1], [16, 5.0], [17, 4.9], [18, 4.8], [19, 4.8], [20, 4.9],
  ];
  for (const [y, rOut] of bowlProfile) {
    const span = Math.ceil(rOut) + 1;
    for (let dz = -span; dz <= span; dz += 1) {
      for (let dx = -span; dx <= span; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r > rOut) continue;
        const x = GLASS_CX + dx;
        const z = GLASS_CZ + dz;
        const isWall = r >= rOut - 1.1 || y === 10;

        if (y === 20 && isWall) {
          // Gilded brass rim hoop crowning the goblet
          g.set(x, y, z, pal.brassBright(x, y, z), 'metallic_forged');
        } else if (y >= 11 && y <= 17 && !isWall) {
          // Luminous translucent golden-amber wildflower mead
          const col = y === 17 ? pal.meadBright(x, y, z)
            : (y >= 14 ? pal.meadGold(x, y, z) : pal.meadDeep(x, y, z));
          g.set(x, y, z, col, 'translucent_crystal');
        } else if (isWall) {
          const col = y >= 18 ? pal.glassHighlight(x, y, z) : pal.glassClear(x, y, z);
          g.set(x, y, z, col, 'translucent_crystal');
        }
      }
    }
  }
}

/**
 * Stamps the small glazed tasting dish holding a carved hexagonal golden
 * honeycomb chunk glistening with honey and a dried wildflower sprig (`gy = 2..7`).
 */
function buildHoneycombDish(g, pal) {
  // 1. Small cream glazed stoneware tasting saucer (gy = 2..3)
  for (let y = 2; y <= 3; y += 1) {
    const rOut = y === 2 ? 5.2 : 6.0;
    const rIn = y === 2 ? 0 : 4.5;
    for (let dz = -6; dz <= 6; dz += 1) {
      for (let dx = -6; dx <= 6; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r > rOut || r < rIn) continue;
        const x = COMB_CX + dx;
        const z = COMB_CZ + dz;
        const col = y === 3 ? pal.clayCreamLight(x, y, z) : pal.clayCreamMid(x, y, z);
        g.set(x, y, z, col, 'glazed_ceramic');
      }
    }
  }

  // 2. Pooled translucent golden honey inside the tasting dish (gy = 3)
  for (let dz = -4; dz <= 4; dz += 1) {
    for (let dx = -4; dx <= 4; dx += 1) {
      if (Math.hypot(dx, dz) > 4.2) continue;
      g.set(COMB_CX + dx, 3, COMB_CZ + dz, pal.meadGold(COMB_CX + dx, 3, COMB_CZ + dz), 'translucent_crystal');
    }
  }

  // 3. Carved hexagonal golden honeycomb chunk (`六角蜂巢蜜饰`, gy = 4..6)
  for (let y = 4; y <= 6; y += 1) {
    for (let dz = -4; dz <= 4; dz += 1) {
      for (let dx = -4; dx <= 4; dx += 1) {
        // Regular hexagon footprint
        const ax = Math.abs(dx);
        const az = Math.abs(dz);
        if (ax > 3.6 || az > 3.2 || ax * 0.5 + az * 0.866 > 3.4) continue;

        const x = COMB_CX + dx;
        const z = COMB_CZ + dz;
        // Recessed honeycomb cell wells on the top layer (y = 6)
        const isCellWell = y === 6 && ((dx + 6) % 2 === 0) && ((dz + 6) % 2 === 0);
        if (isCellWell) {
          g.set(x, y, z, pal.meadDeep(x, y, z), 'translucent_crystal');
        } else {
          const col = y === 6 ? pal.beeswaxBright(x, y, z) : pal.beeswaxGold(x, y, z);
          g.set(x, y, z, col, 'glazed_ceramic');
        }
      }
    }
  }

  // 4. Tiny dried wildflower sprig resting beside the honeycomb dish on the wood coaster
  strand(
    g,
    [[COMB_CX + 5, 2, COMB_CZ - 3], [COMB_CX + 8, 2, COMB_CZ - 1], [COMB_CX + 10, 3, COMB_CZ + 1]],
    (x, y, z) => pal.flowerStem(x, y, z),
    0,
    'matte_voxel',
  );
  g.set(COMB_CX + 10, 3, COMB_CZ + 1, pal.flowerGold(COMB_CX + 10, 3, COMB_CZ + 1), 'matte_voxel');
  g.set(COMB_CX + 9, 3, COMB_CZ, pal.flowerViolet(COMB_CX + 9, 3, COMB_CZ), 'matte_voxel');
}

export function build(id = ASSET_ID, ctx = {}) {
  if (id && typeof id === 'object') {
    ctx = id;
    id = ASSET_ID;
  }
  const isLod1 = (ctx?.lodLevel ?? ctx?.lod ?? 0) >= 1;
  const g = grid(GRID_W, GRID_H, GRID_D, VS);

  const pal = {
    barkDark: paint('timber', 0x3b2415),
    woodMid: paint('timber', 0x9e7244),
    woodWarm: paint('timber', 0xb88956),
    woodLight: paint('timber', 0xd6b07e),

    clayBrownDark: paint('glaze', 0x63391e),
    clayBrownMid: paint('glaze', 0x8f562e),
    clayCreamMid: paint('glaze', 0xe3d6be),
    clayCreamLight: paint('glaze', 0xf5ecd9),
    claySpeck: paint('glaze', 0xb39a76),

    twineDark: paint('plaster', 0x8a6d43),
    twineLight: paint('plaster', 0xbd9d6b),

    beeswaxDeep: paint('glaze', 0xb87314),
    beeswaxGold: paint('glaze', 0xe09a24),
    beeswaxBright: paint('glaze', 0xffcb4d),

    sealDeep: paint('glaze', 0x6e1218),
    sealCrimson: paint('glaze', 0xa81e28),
    sealGold: paint('glaze', 0xd99b38),

    glassClear: paint('glaze', 0xd4eaf5),
    glassHighlight: paint('glaze', 0xeef8fc),

    meadDeep: paint('glaze', 0xa65c0e),
    meadGold: paint('glaze', 0xde8e1b),
    meadBright: paint('glaze', 0xffc63d),

    brassMid: paint('metal', 0xb88b2e),
    brassBright: paint('metal', 0xebc659),

    flowerStem: paint('timber', 0x4f5c2d),
    flowerGold: paint('plaster', 0xf2c138),
    flowerViolet: paint('plaster', 0x8b5ca6),
  };

  // 1. Rustic oval tree-slice wooden coaster grounded strictly at gy = 0
  buildWoodSliceCoaster(g, pal);

  // 2. Beeswax-sealed two-tone stoneware mead bottle with crimson seal & hemp twine
  buildStonewareMeadBottle(g, pal);

  // 3. Stemmed clear glass goblet with gilded brass hoops & luminous amber mead
  buildWildflowerMeadGoblet(g, pal);

  // 4. Small tasting dish holding a hexagonal golden honeycomb chunk & wildflower
  buildHoneycombDish(g, pal);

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
  min: Object.freeze({ x: -0.141, y: 0, z: -0.099 }),
  max: Object.freeze({ x: 0.141, y: 0.222, z: 0.099 }),
});

export const ASSET_ENTRY = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  itemId: ASSET_ID,
  packId: PACK_ID,
  name: '琥珀蜂蜜酒',
  nameEn: 'Beeswax-Sealed Wildflower Mead',
  lore: '夏末林间百花原蜜兑入甘泉低温慢酵，陶瓶封着天然蜂蜡印泥，倾入高脚杯金黄透亮且花蜜芬芳悠长。',
  category: 'small_prop',
  domain: 'culinary_tableware',
  craftTier: MASTER,
  tags: Object.freeze([
    'culinary',
    'mead',
    'honey',
    'beeswax',
    'honeycomb',
    'wildflower',
    'stoneware',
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
