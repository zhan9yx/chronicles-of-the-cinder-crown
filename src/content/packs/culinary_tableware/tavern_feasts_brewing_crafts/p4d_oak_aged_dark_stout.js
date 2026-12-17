/**
 * @file src/content/packs/culinary_tableware/tavern_feasts_brewing_crafts/p4d_oak_aged_dark_stout.js
 * Session 5 Phase 4 (Wave P4F27 / Seat neon04) standalone culinary tableware module:
 * `c7_tav_oak_aged_dark_stout` (pack_c7_tavern_feasts_brewing_crafts).
 *
 * Oak-Aged Dark Stout (橡木陈酿黑啤):
 * - Round beveled oak coaster strictly grounded at y = 0 (`matte_voxel`),
 *   supporting a heavy charred-oak barrel-stave tankard bound with twin
 *   hammered-iron hoops and riveted handle (`metallic_forged`), filled with
 *   pitch-dark mahogany stout (`glazed_ceramic`) crowned by a thick creamy-beige
 *   nitro foam head overflowing the rim (`matte_voxel`), paired with a small
 *   grounded stoneware dish holding glossy salted Bavarian pretzels
 *   (`glazed_ceramic`).
 */

import { grid, paint, strand, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';

export const ASSET_ID = 'c7_tav_oak_aged_dark_stout';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c7_tavern_feasts_brewing_crafts';
export const VOXEL_SIZE = 0.005;

const VS = VOXEL_SIZE;
const GRID_W = 58;
const GRID_H = 44;
const GRID_D = 40;
const MUG_CX = 19;
const MUG_CZ = 20;
const DISH_CX = 43;
const DISH_CZ = 22;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '橡木陈酿黑啤',
  category: 'small_prop',
  subCategory: 'tavern_beverage_tankard',
  voxelSizeMeters: VOXEL_SIZE,
  thermal: Object.freeze({ state: 'cool', foodSurfaceY: 0.19 }),
  serving: Object.freeze({ portions: 1, style: 'barrel_tankard_and_pretzels' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['beverage', 'stout', 'beer', 'tankard', 'pretzels', 'coaster', 'small_prop']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.27, 0.2, 0.16]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.27, 0.2, 0.16]),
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
 * Stamps the round oak coaster strictly grounded at gy = 0 (`matte_voxel`).
 */
function buildOakCoaster(g, pal) {
  for (let y = 0; y <= 2; y += 1) {
    const maxR = y === 0 ? 12.6 : 13.3;
    for (let z = MUG_CZ - 14; z <= MUG_CZ + 14; z += 1) {
      for (let x = MUG_CX - 14; x <= MUG_CX + 14; x += 1) {
        const r = Math.hypot(x - MUG_CX, z - MUG_CZ);
        if (r > maxR) continue;

        const isEdge = r >= maxR - 1.3;
        let col;
        if (y === 0 || isEdge) {
          col = pal.coasterDark(x, y, z);
        } else {
          const ring = Math.floor(r * 0.75) % 2 === 0;
          col = ring ? pal.coasterLight(x, y, z) : pal.coasterMid(x, y, z);
        }
        g.set(x, y, z, col);
      }
    }
  }
}

/**
 * Stamps the heavy charred-oak barrel-stave tankard mug (`matte_voxel`), twin
 * hammered-iron hoops & riveted handle (`metallic_forged`), pitch-dark mahogany
 * stout (`glazed_ceramic`), and thick creamy-beige nitro foam head (`matte_voxel`).
 */
function buildBarrelStaveTankard(g, pal) {
  // 1. Barrel-stave walls, twin hammered-iron hoops, dark stout & foam cavity
  for (let y = 3; y <= 33; y += 1) {
    const t = (y - 3) / 30;
    // Barrel belly profile: swells slightly in middle, narrows subtly toward lip
    const baseR = 9.9 + Math.sin(t * Math.PI) * 1.35 - t * 0.45;
    const isHoop = (y >= 8 && y <= 11) || (y >= 25 && y <= 28);
    const rOut = baseR + (isHoop ? 0.55 : 0);
    const rIn = y <= 5 ? -1 : baseR - 1.75;

    for (let z = MUG_CZ - 13; z <= MUG_CZ + 13; z += 1) {
      for (let x = MUG_CX - 13; x <= MUG_CX + 13; x += 1) {
        const dx = x - MUG_CX;
        const dz = z - MUG_CZ;
        const r = Math.hypot(dx, dz);
        const ang = Math.atan2(dz, dx);
        if (r > rOut) continue;

        if (rIn < 0 || r >= rIn) {
          if (isHoop && r >= baseR - 0.3) {
            // Twin hammered-iron hoops with 6 raised forged rivets
            const isRivet = (y === 9 || y === 10 || y === 26 || y === 27) && Math.abs(Math.sin(ang * 3)) < 0.14;
            const col = isRivet
              ? pal.ironHighlight(x, y, z)
              : (y === 11 || y === 28 ? pal.ironMid(x, y, z) : pal.ironDark(x, y, z));
            g.set(x, y, z, col, 'metallic_forged');
          } else {
            // 12 vertical charred-oak barrel staves with dark stave seams
            const stavePos = ((ang + Math.PI) / (2 * Math.PI)) * 12;
            const staveIdx = Math.floor(stavePos);
            const staveFrac = stavePos - staveIdx;
            const isSeam = staveFrac < 0.12 || staveFrac > 0.88;

            let col;
            if (isSeam) {
              col = pal.oakSeam(x, y, z);
            } else if (staveIdx % 3 === 0) {
              col = pal.oakChar(x, y, z);
            } else if (staveIdx % 3 === 1) {
              col = pal.oakDark(x, y, z);
            } else {
              col = pal.oakMid(x, y, z);
            }
            g.set(x, y, z, col);
          }
        } else if (y >= 6 && y <= 29) {
          // Pitch-dark mahogany stout (`glazed_ceramic`)
          const col = y >= 27 ? pal.stoutMahogany(x, y, z) : pal.stoutBlack(x, y, z);
          g.set(x, y, z, col, 'glazed_ceramic');
        } else if (y >= 30) {
          // Lower nitro foam layer inside the mug lip (`matte_voxel`)
          g.set(x, y, z, y === 30 ? pal.foamWarm(x, y, z) : pal.foamCream(x, y, z));
        }
      }
    }
  }

  // 2. Riveted barrel-mug handle on -X side (forged iron straps + charred oak grip)
  strand(
    g,
    [
      [MUG_CX - 10, 27, MUG_CZ],
      [MUG_CX - 15, 26, MUG_CZ],
      [MUG_CX - 16, 19, MUG_CZ],
      [MUG_CX - 15, 11, MUG_CZ],
      [MUG_CX - 10, 10, MUG_CZ],
    ],
    (x, y, z) => (y >= 24 || y <= 12 ? pal.ironMid(x, y, z) : pal.oakDark(x, y, z)),
    1
  );
  // Reinforce upper & lower forged iron handle strap mounts (`metallic_forged`)
  for (const hy of [10, 27]) {
    for (let x = MUG_CX - 14; x <= MUG_CX - 10; x += 1) {
      for (let dz = -1; dz <= 1; dz += 1) {
        g.set(x, hy, MUG_CZ + dz, x === MUG_CX - 12 ? pal.ironHighlight(x, hy, MUG_CZ + dz) : pal.ironDark(x, hy, MUG_CZ + dz), 'metallic_forged');
      }
    }
  }

  // 3. Thick creamy-beige nitro foam head billowing above the rim (gy = 33..39, `matte_voxel`)
  for (let y = 33; y <= 39; y += 1) {
    const t = (y - 33) / 6;
    const maxR = 9.8 * Math.sqrt(Math.max(0.06, 1 - t * t * 0.92));
    for (let z = MUG_CZ - 11; z <= MUG_CZ + 11; z += 1) {
      for (let x = MUG_CX - 11; x <= MUG_CX + 11; x += 1) {
        const dx = x - MUG_CX;
        const dz = z - MUG_CZ;
        const ang = Math.atan2(dz, dx);
        const billow = 0.65 * Math.sin(ang * 5 + y * 0.5) + 0.4 * Math.cos(ang * 3);
        const r = Math.hypot(dx, dz);
        if (r > maxR + billow) continue;

        const n = hash3D(x, y, z, 61);
        let col = pal.foamCream(x, y, z);
        if (y >= 37 || (y >= 35 && n > 0.6)) col = pal.foamBright(x, y, z);
        else if (y === 33 || n < 0.25) col = pal.foamWarm(x, y, z);
        g.set(x, y, z, col);
      }
    }
  }

  // Two creamy nitro foam drips spilling over the front-right rim
  const drips = [
    { dx: 7, dz: 7, yBot: 28 },
    { dx: 9, dz: 4, yBot: 30 },
  ];
  for (const d of drips) {
    for (let y = d.yBot; y <= 35; y += 1) {
      const gx = MUG_CX + d.dx;
      const gz = MUG_CZ + d.dz;
      g.set(gx, y, gz, y >= 33 ? pal.foamBright(gx, y, gz) : pal.foamCream(gx, y, gz));
      if (y >= d.yBot + 2) {
        g.set(gx + 1, y, gz, pal.foamWarm(gx + 1, y, gz));
      }
    }
  }
}

/**
 * Stamps the small grounded stoneware snack dish (`glazed_ceramic`) holding
 * three twisted dark-brown salted Bavarian pretzels (`glazed_ceramic`).
 */
function buildStonewarePretzelDish(g, pal) {
  // 1. Small rustic glazed stoneware dish grounded strictly at gy = 0..6
  for (let y = 0; y <= 6; y += 1) {
    const t = y / 6;
    const rOut = y === 0 ? 8.6 : (9.2 + t * 2.2);
    const rIn = y <= 2 ? -1 : rOut - 1.45;
    for (let z = DISH_CZ - 12; z <= DISH_CZ + 12; z += 1) {
      for (let x = DISH_CX - 12; x <= DISH_CX + 12; x += 1) {
        const r = Math.hypot(x - DISH_CX, z - DISH_CZ);
        if (r > rOut) continue;

        if (rIn < 0 || r >= rIn) {
          let col;
          if (y === 0) col = pal.stoneDark(x, y, z);
          else if (y >= 5) col = pal.stoneCream(x, y, z);
          else col = pal.stoneOchre(x, y, z);
          g.set(x, y, z, col, 'glazed_ceramic');
        }
      }
    }
  }

  // 2. Three knotted glossy salted Bavarian pretzels nestled in the stoneware dish
  const stampPretzel = (pcx, pcy, pcz, yaw) => {
    const cosY = Math.cos(yaw);
    const sinY = Math.sin(yaw);
    // Parametric classic pretzel knot loop (outer heart loop + twisted inner bridge)
    const steps = 44;
    for (let i = 0; i <= steps; i += 1) {
      const a = (i / steps) * Math.PI * 2;
      const u = Math.sin(a) * 4.4;
      const v = Math.cos(a) * 3.4 + Math.cos(a * 2) * 0.9;

      const gx = Math.round(pcx + u * cosY - v * sinY);
      const gz = Math.round(pcz + u * sinY + v * cosY);
      const gy = Math.round(pcy + (Math.abs(u) < 1.2 && v > 0 ? 1 : 0));
      if (gx < 2 || gx >= GRID_W - 2 || gy < 3 || gy >= GRID_H - 1 || gz < 2 || gz >= GRID_D - 2) continue;

      for (const [ox, oy, oz] of [[0, 0, 0], [1, 0, 0], [0, 1, 0]]) {
        const px = gx + ox;
        const py = gy + oy;
        const pz = gz + oz;
        if (px >= GRID_W - 1 || py >= GRID_H - 1 || pz >= GRID_D - 1) continue;
        const isSalt = oy === 1 && hash3D(px * 7, py * 3, pz * 5, 83) > 0.78;
        let col;
        if (isSalt) col = pal.saltWhite(px, py, pz);
        else if (oy === 1) col = pal.pretzelGlaze(px, py, pz);
        else col = i % 3 === 0 ? pal.pretzelDark(px, py, pz) : pal.pretzelMid(px, py, pz);
        g.set(px, py, pz, col, 'glazed_ceramic');
      }
    }
    // Crossed pretzel twist arms across the center
    strand(
      g,
      [
        [Math.round(pcx - 3 * cosY), pcy + 1, Math.round(pcz - 3 * sinY)],
        [Math.round(pcx), pcy + 1, Math.round(pcz)],
        [Math.round(pcx + 3 * cosY), pcy + 1, Math.round(pcz + 3 * sinY)],
      ],
      (x, y, z) => (hash3D(x, y, z, 91) > 0.75 ? pal.saltWhite(x, y, z) : pal.pretzelMid(x, y, z)),
      0,
      'glazed_ceramic'
    );
  };

  stampPretzel(DISH_CX - 3, 4, DISH_CZ - 2, 0.35);
  stampPretzel(DISH_CX + 3, 5, DISH_CZ + 2, -0.45);
  stampPretzel(DISH_CX, 7, DISH_CZ - 1, 0.85);
}

export function build(id = ASSET_ID, ctx = {}) {
  if (id && typeof id === 'object') {
    ctx = id;
    id = ASSET_ID;
  }
  const isLod1 = (ctx?.lodLevel ?? ctx?.lod ?? 0) >= 1;
  const g = grid(GRID_W, GRID_H, GRID_D, VS);

  const pal = {
    coasterDark: paint('timber', 0x5c3c22),
    coasterMid: paint('timber', 0x8a5d36),
    coasterLight: paint('timber', 0xb07c4c),

    oakSeam: paint('timber', 0x24140c),
    oakChar: paint('timber', 0x382014),
    oakDark: paint('timber', 0x54321e),
    oakMid: paint('timber', 0x73472a),

    ironDark: paint('metal', 0x20242b),
    ironMid: paint('metal', 0x3b424d),
    ironHighlight: paint('metal', 0x626c7a),

    stoutBlack: paint('glaze', 0x1c0b09),
    stoutMahogany: paint('glaze', 0x381510),

    foamWarm: paint('plaster', 0xdcc49c),
    foamCream: paint('plaster', 0xf2e3c4),
    foamBright: paint('plaster', 0xfcf4e3),

    stoneDark: paint('ashlar', 0x6e533e),
    stoneOchre: paint('glaze', 0xb38a62),
    stoneCream: paint('glaze', 0xebe0cc),

    pretzelDark: paint('glaze', 0x693414),
    pretzelMid: paint('glaze', 0x944b1c),
    pretzelGlaze: paint('glaze', 0xb86426),
    saltWhite: paint('plaster', 0xfaf8f2),
  };

  // 1. Round oak coaster strictly grounded at gy = 0
  buildOakCoaster(g, pal);

  // 2. Heavy charred-oak barrel-stave tankard with twin iron hoops, stout & nitro foam head
  buildBarrelStaveTankard(g, pal);

  // 3. Small grounded stoneware dish of glossy salted Bavarian pretzels
  buildStonewarePretzelDish(g, pal);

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
  min: Object.freeze({ x: -0.14, y: 0, z: -0.075 }),
  max: Object.freeze({ x: 0.14, y: 0.2, z: 0.075 }),
});

export const ASSET_ENTRY = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  itemId: ASSET_ID,
  packId: PACK_ID,
  name: '橡木陈酿黑啤',
  nameEn: 'Oak-Aged Dark Stout',
  lore: '橡木圆杯垫稳贴桌面，厚重焦橡木桶板啤酒杯以双道锤纹铁箍与铆接杯柄加固，盛满漆黑醇厚红褐黑啤并覆以绵密溢出杯沿的奶白氮气泡沫头，旁配粗陶小碟盛装粗盐碱水结。',
  category: 'small_prop',
  domain: 'culinary_tableware',
  craftTier: MASTER,
  tags: Object.freeze(['culinary', 'beverage', 'stout', 'beer', 'tankard', 'pretzels', 'coaster', 'small_prop']),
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
