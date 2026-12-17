/**
 * @file src/content/packs/cultures/morningstar_harvest_tourney/p5d_cinnamon_baked_apple_cider_mug.js
 * Session 5 Phase 5 (Wave P5F08 / Seat neon04) standalone dish_tableware module:
 * `c4_ms_dish_cinnamon_baked_apple_cider_mug` (`pack_c4_culture_morningstar_harvest_tourney`).
 *
 * White-Glaze Stoneware Mug of Cinnamon Baked-Apple Cider
 * (白釉陶杯肉桂烤苹果热甜酒):
 * - Beveled oval oak harvest platter strictly grounded at y = 0 (`matte_voxel`).
 * - Thick-walled cream-white glazed stoneware mug with terracotta foot rim and
 *   sturdy ear-handle (`glazed_ceramic`), filled with piping-hot amber spiced
 *   apple cider (`translucent_crystal`), a floating apple slice, and a leaning
 *   rolled cinnamon stick (`matte_voxel`).
 * - Paired with a whole roasted crimson baked apple (`glazed_ceramic`) cored
 *   and stuffed with toasted oat-walnut crumble, a standing cinnamon roll stick,
 *   and cascading golden honey drips, plus a hammered red-copper stirring spoon
 *   (`metallic_forged`) and curling hot cider steam (`translucent_crystal`).
 */

import { grid, paint, strand, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';

export const ASSET_ID = 'c4_ms_dish_cinnamon_baked_apple_cider_mug';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c4_culture_morningstar_harvest_tourney';
export const VOXEL_SIZE = 0.006;

const VS = VOXEL_SIZE;
const GRID_W = 54;
const GRID_H = 34;
const GRID_D = 38;
const TRAY_CX = 27;
const TRAY_CZ = 19;
const MUG_CX = 17;
const MUG_CZ = 19;
const APPLE_CX = 37;
const APPLE_CZ = 17;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '白釉陶杯肉桂烤苹果热甜酒',
  nameEn: 'White-Glaze Stoneware Mug of Cinnamon Baked-Apple Cider',
  category: 'small_prop',
  subCategory: 'harvest_cider_mug_set',
  voxelSizeMeters: VOXEL_SIZE,
  thermal: Object.freeze({ state: 'hot', foodSurfaceY: 0.102 }),
  serving: Object.freeze({ portions: 1, style: 'stoneware_cider_and_baked_apple' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze([
      'cider',
      'apple',
      'baked_apple',
      'cinnamon',
      'stoneware',
      'mug',
      'harvest',
      'small_prop',
    ]),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.32, 0.2, 0.22]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.32, 0.2, 0.22]),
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
 * Stamps the beveled oval oak harvest serving platter strictly grounded at
 * gy = 0..2 (`matte_voxel`).
 */
function buildOakServingPlatter(g, pal) {
  for (let y = 0; y <= 2; y += 1) {
    const rx = y === 0 ? 23.2 : (y === 1 ? 24.4 : 24.8);
    const rz = y === 0 ? 15.0 : (y === 1 ? 16.0 : 16.4);
    for (let z = 1; z <= GRID_D - 2; z += 1) {
      const dz = z - TRAY_CZ;
      for (let x = 1; x <= GRID_W - 2; x += 1) {
        const dx = x - TRAY_CX;
        const ell = Math.hypot(dx / rx, dz / rz);
        if (ell > 1.0) continue;
        if (y === 2 && ell < 0.88) continue;

        const grain = Math.floor(z + Math.sin(x * 0.15) * 1.3);
        let col = pal.oakMid(x, y, z);
        if (y === 0 || y === 2) col = pal.oakDark(x, y, z);
        else if (grain % 4 === 0) col = pal.oakGrain(x, y, z);
        else if (hash3D(x, y, z, 23) > 0.72) col = pal.oakWarm(x, y, z);
        g.set(x, y, z, col, 'matte_voxel');
      }
    }
  }
}

/**
 * Stamps the thick-walled white-glaze stoneware cider mug (`gy = 2..19`),
 * filled with hot amber spiced apple cider (`translucent_crystal`), floating
 * apple slice, and leaning rolled cinnamon stick.
 */
function buildWhiteGlazeCiderMug(g, pal) {
  // 1. Unglazed rustic stoneware terracotta foot base (gy = 2..3)
  for (let y = 2; y <= 3; y += 1) {
    const rOut = y === 2 ? 7.0 : 7.6;
    for (let dz = -8; dz <= 8; dz += 1) {
      for (let dx = -8; dx <= 8; dx += 1) {
        if (Math.hypot(dx, dz) > rOut) continue;
        const x = MUG_CX + dx;
        const z = MUG_CZ + dz;
        g.set(x, y, z, pal.terracotta(x, y, z), 'matte_voxel');
      }
    }
  }

  // 2. Thick barrel-bellied cream-white glazed stoneware mug walls (gy = 4..19)
  const mugProfile = [
    [4, 7.9, 0],
    [5, 8.2, 5.8],
    [6, 8.4, 6.1],
    [7, 8.5, 6.2],
    [8, 8.6, 6.3],
    [9, 8.6, 6.3],
    [10, 8.6, 6.3],
    [11, 8.5, 6.3],
    [12, 8.4, 6.3],
    [13, 8.3, 6.2],
    [14, 8.2, 6.2],
    [15, 8.1, 6.2],
    [16, 8.0, 6.2],
    [17, 8.0, 6.2],
    [18, 8.1, 6.3],
    [19, 8.0, 6.4],
  ];

  for (const [y, rOut, rIn] of mugProfile) {
    const span = Math.ceil(rOut) + 1;
    for (let dz = -span; dz <= span; dz += 1) {
      for (let dx = -span; dx <= span; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r > rOut || r < rIn) continue;
        const x = MUG_CX + dx;
        const z = MUG_CZ + dz;

        const isHarvestStripe = (y === 15 || y === 16) && r >= rOut - 1.0;
        const isWarmRim = y === 19 && r >= rOut - 1.0;
        const n = hash3D(x, y, z, 41);
        let col = pal.glazeCream(x, y, z);
        if (isHarvestStripe) col = y === 16 ? pal.glazeGoldBand(x, y, z) : pal.glazeOchreBand(x, y, z);
        else if (isWarmRim) col = pal.glazeRimTan(x, y, z);
        else if (n > 0.72) col = pal.glazeBright(x, y, z);
        else if (n < 0.14) col = pal.glazeSpeck(x, y, z);
        g.set(x, y, z, col, 'glazed_ceramic');
      }
    }
  }

  // 3. Sturdy arched white-glaze stoneware ear-handle on -X side (gy = 7..17)
  const handlePts = [
    [MUG_CX - 8, 17, MUG_CZ],
    [MUG_CX - 12, 16, MUG_CZ],
    [MUG_CX - 13, 12, MUG_CZ],
    [MUG_CX - 12, 8, MUG_CZ],
    [MUG_CX - 8, 7, MUG_CZ],
  ];
  strand(g, handlePts, (x, y, z) => pal.glazeBright(x, y, z), 0, 'glazed_ceramic');
  strand(
    g,
    handlePts.map(([px, py, pz]) => [px, py, pz + 1]),
    (x, y, z) => pal.glazeCream(x, y, z),
    0,
    'glazed_ceramic',
  );
  strand(
    g,
    handlePts.map(([px, py, pz]) => [px, py, pz - 1]),
    (x, y, z) => pal.glazeCream(x, y, z),
    0,
    'glazed_ceramic',
  );

  // 4. Steaming golden-amber spiced apple cider filling the mug (`translucent_crystal`, gy = 13..16)
  for (let y = 13; y <= 16; y += 1) {
    for (let dz = -6; dz <= 6; dz += 1) {
      for (let dx = -6; dx <= 6; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r > 6.1) continue;
        const x = MUG_CX + dx;
        const z = MUG_CZ + dz;
        const col = y === 16 ? pal.ciderBright(x, y, z)
          : (y >= 15 ? pal.ciderAmber(x, y, z) : pal.ciderDeep(x, y, z));
        g.set(x, y, z, col, 'translucent_crystal');
      }
    }
  }

  // 5. Floating pale-gold spiced apple slice crescent on the cider surface (gy = 16..17)
  for (let dz = -3; dz <= 3; dz += 1) {
    for (let dx = -3; dx <= 3; dx += 1) {
      const r = Math.hypot(dx, dz);
      if (r > 3.2 || dx > 0.6) continue;
      const x = MUG_CX - 2 + dx;
      const z = MUG_CZ - 1 + dz;
      const isPeel = r >= 2.5;
      g.set(x, 17, z, isPeel ? pal.appleCrimson(x, 17, z) : pal.appleFlesh(x, 17, z), 'glazed_ceramic');
    }
  }

  // 6. Rolled cinnamon stick leaning out from the cider over the +X/+Z rim (gy = 15..22)
  const mugCinnamon = [
    [MUG_CX + 1, 15, MUG_CZ + 1],
    [MUG_CX + 4, 18, MUG_CZ + 2],
    [MUG_CX + 7, 21, MUG_CZ + 3],
    [MUG_CX + 9, 22, MUG_CZ + 4],
  ];
  strand(g, mugCinnamon, (x, y, z) => pal.cinnamonWarm(x, y, z), 0, 'matte_voxel');
  strand(
    g,
    mugCinnamon.map(([px, py, pz]) => [px, py, pz - 1]),
    (x, y, z) => pal.cinnamonDark(x, y, z),
    0,
    'matte_voxel',
  );
}

/**
 * Stamps the whole roasted crimson baked apple stuffed with oat-walnut crumble,
 * a standing rolled cinnamon stick, and cascading golden honey drips (`gy = 2..19`).
 */
function buildBakedAppleAndCopperSpoon(g, pal) {
  // 1. Plump roasted crimson-red baked apple with cored center (gy = 2..13)
  const centerY = 7.6;
  for (let y = 2; y <= 13; y += 1) {
    const dy = (y - centerY) / 5.7;
    const rBase = Math.sqrt(Math.max(0, 1 - dy * dy)) * 6.5;
    if (rBase < 1.2) continue;
    const span = Math.ceil(rBase) + 1;

    for (let dz = -span; dz <= span; dz += 1) {
      for (let dx = -span; dx <= span; dx += 1) {
        const r = Math.hypot(dx, dz);
        const ang = Math.atan2(dz, dx);
        const lobe = Math.cos(ang * 5) * 0.25;
        const effR = rBase + lobe;
        if (r > effR) continue;

        const x = APPLE_CX + dx;
        const z = APPLE_CZ + dz;

        // Cored top hollow filled with caramelized crumble & bubbling honey (gy = 11..13)
        if (y >= 11 && r <= 2.3) {
          if (y === 13 && r <= 1.6) continue;
          const isHoney = r <= 1.4 || hash3D(x, y, z, 83) > 0.6;
          if (isHoney) {
            g.set(x, y, z, pal.honeyBright(x, y, z), 'glazed_ceramic');
          } else {
            g.set(x, y, z, pal.crumbleGold(x, y, z), 'matte_voxel');
          }
          continue;
        }

        // Roasted blistered crimson-red & caramelized mahogany apple skin
        const n = hash3D(x * 3, y * 5, z * 7, 101);
        const isCaramelBlister = y >= 9 && n > 0.72;
        const isDripBand = Math.sin(ang * 4 + 0.5) > 0.78 && r >= effR - 1.0 && y >= 4 && y <= 12;
        let col = pal.appleCrimson(x, y, z);
        if (isDripBand) col = y >= 10 ? pal.honeyBright(x, y, z) : pal.honeyAmber(x, y, z);
        else if (isCaramelBlister) col = pal.appleCaramel(x, y, z);
        else if (y <= 4 || n < 0.25) col = pal.appleDeep(x, y, z);
        else if (n > 0.78) col = pal.appleHighlight(x, y, z);
        g.set(x, y, z, col, 'glazed_ceramic');
      }
    }
  }

  // 2. Pooled golden honey sheen around the baked apple base on the oak platter (gy = 2)
  for (let dz = -7; dz <= 7; dz += 1) {
    for (let dx = -7; dx <= 7; dx += 1) {
      const r = Math.hypot(dx, dz);
      if (r < 4.5 || r > 7.2) continue;
      const wobble = Math.sin(Math.atan2(dz, dx) * 4) * 0.7;
      if (r > 6.5 + wobble) continue;
      const x = APPLE_CX + dx;
      const z = APPLE_CZ + dz;
      g.set(x, 2, z, pal.honeyAmber(x, 2, z), 'glazed_ceramic');
    }
  }

  // 3. Standing rolled cinnamon stick stuffed into the cored baked apple (gy = 11..19)
  const appleCinnamon = [
    [APPLE_CX, 11, APPLE_CZ],
    [APPLE_CX + 1, 15, APPLE_CZ - 1],
    [APPLE_CX + 2, 19, APPLE_CZ - 1],
  ];
  strand(g, appleCinnamon, (x, y, z) => pal.cinnamonWarm(x, y, z), 0, 'matte_voxel');
  strand(
    g,
    appleCinnamon.map(([px, py, pz]) => [px - 1, py, pz]),
    (x, y, z) => pal.cinnamonDark(x, y, z),
    0,
    'matte_voxel',
  );

  // 4. Slender hammered red-copper stirring spoon resting along front oak platter (gy = 2..3)
  const spoonZ = 28;
  for (let x = 23; x <= 40; x += 1) {
    if (x <= 27) {
      for (let dz = -1; dz <= 1; dz += 1) {
        if (x === 23 && Math.abs(dz) > 0) continue;
        g.set(x, 2, spoonZ + dz, pal.copperMid(x, 2, spoonZ + dz), 'metallic_forged');
      }
    } else {
      g.set(x, 2, spoonZ, x >= 38 ? pal.copperBright(x, 2, spoonZ) : pal.copperMid(x, 2, spoonZ), 'metallic_forged');
      if (x === 39) {
        g.set(x, 3, spoonZ, pal.copperBright(x, 3, spoonZ), 'metallic_forged');
      }
    }
  }

  // 5. Three curling wisps of hot harvest-cider & baked-apple steam (`translucent_crystal`)
  const plumes = [
    { x0: MUG_CX - 2, z0: MUG_CZ - 1, y0: 20, y1: 31, phase: 0.4 },
    { x0: MUG_CX + 2, z0: MUG_CZ + 1, y0: 20, y1: 29, phase: 2.3 },
    { x0: APPLE_CX, z0: APPLE_CZ + 1, y0: 15, y1: 24, phase: 4.0 },
  ];
  for (let p = 0; p < plumes.length; p += 1) {
    const pl = plumes[p];
    const pts = [];
    for (let y = pl.y0; y <= pl.y1; y += 2) {
      const t = (y - pl.y0) / Math.max(1, pl.y1 - pl.y0);
      const sx = Math.round(pl.x0 + Math.sin(t * Math.PI * 1.8 + pl.phase) * 1.5);
      const sz = Math.round(pl.z0 + Math.cos(t * Math.PI * 1.5 + pl.phase) * 1.2);
      pts.push([sx, y, sz]);
    }
    strand(g, pts, (x, y, z) => (y >= 26 ? pal.steamLight(x, y, z) : pal.steamMid(x, y, z)), 0, 'translucent_crystal');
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
    oakDark: paint('timber', 0x57371d),
    oakMid: paint('timber', 0x8a5b32),
    oakGrain: paint('timber', 0x6e4624),
    oakWarm: paint('timber', 0xad7849),

    terracotta: paint('ashlar', 0x9e5938),

    glazeCream: paint('glaze', 0xebe4d5),
    glazeBright: paint('glaze', 0xfaf6ed),
    glazeSpeck: paint('glaze', 0xc9bba3),
    glazeRimTan: paint('glaze', 0xb88b58),
    glazeOchreBand: paint('glaze', 0xa66326),
    glazeGoldBand: paint('glaze', 0xd99b38),

    ciderDeep: paint('glaze', 0x8f3f0c),
    ciderAmber: paint('glaze', 0xc96c16),
    ciderBright: paint('glaze', 0xeda034),

    appleDeep: paint('glaze', 0x701218),
    appleCrimson: paint('glaze', 0xb81f28),
    appleHighlight: paint('glaze', 0xe03d3d),
    appleCaramel: paint('glaze', 0x8a3717),
    appleFlesh: paint('glaze', 0xf2d99b),

    honeyAmber: paint('glaze', 0xd48317),
    honeyBright: paint('glaze', 0xffc43d),
    crumbleGold: paint('plaster', 0xb87a3b),

    cinnamonDark: paint('timber', 0x5c2b14),
    cinnamonWarm: paint('timber', 0x8c4723),

    copperMid: paint('metal', 0xb8592e),
    copperBright: paint('metal', 0xe6844e),

    steamMid: paint('silk', 0xdfe9f2),
    steamLight: paint('silk', 0xf4f9fc),
  };

  // 1. Beveled oval oak serving platter grounded strictly at gy = 0
  buildOakServingPlatter(g, pal);

  // 2. Thick-walled white-glaze stoneware cider mug, spiced cider, apple slice & cinnamon
  buildWhiteGlazeCiderMug(g, pal);

  // 3. Whole honey-dripping baked red apple, standing cinnamon stick, copper spoon & steam
  buildBakedAppleAndCopperSpoon(g, pal);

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
  min: Object.freeze({ x: -0.15, y: 0, z: -0.099 }),
  max: Object.freeze({ x: 0.15, y: 0.192, z: 0.099 }),
});

export const ASSET_ENTRY = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  itemId: ASSET_ID,
  packId: PACK_ID,
  name: '白釉陶杯肉桂烤苹果热甜酒',
  nameEn: 'White-Glaze Stoneware Mug of Cinnamon Baked-Apple Cider',
  lore: '秋收市集摊头热气腾腾的厚壁白釉陶杯苹果甜酒，佐以整颗插着肉桂卷烤至酥软流蜜的红苹果。',
  category: 'small_prop',
  domain: 'culinary_tableware',
  craftTier: MASTER,
  tags: Object.freeze([
    'culinary',
    'cider',
    'apple',
    'baked_apple',
    'cinnamon',
    'stoneware',
    'mug',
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
