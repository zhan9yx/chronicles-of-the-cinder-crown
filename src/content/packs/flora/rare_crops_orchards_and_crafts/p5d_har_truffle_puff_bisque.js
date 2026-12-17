/**
 * @file src/content/packs/flora/rare_crops_orchards_and_crafts/p5d_har_truffle_puff_bisque.js
 * Session 5 Phase 5 (Wave P5F14 / Seat neon03) standalone Culinary V3.2 module:
 * `c9_har_truffle_puff_bisque` (pack_c9_rare_crops_orchards_and_crafts).
 *
 * Sculpted Black Truffle Puff-Crust Bisque
 * (`松露酥浓汤` / `Black Truffle Puff-Crust Bisque`):
 * - Gilded-rim white porcelain underplate saucer grounded flush at y = 0
 *   across both LOD0 and LOD1 (`glazed_ceramic` + `metallic_forged`).
 * - Classic lion-head two-handled white porcelain soup tureen with sculpted
 *   fluted lower belly and twin lion-head ring bosses (`glazed_ceramic` +
 *   `metallic_forged`).
 * - Towering golden flaky mille-feuille puff-pastry dome baked over the rim,
 *   cracked and poked open on the front-right quadrant to reveal velvety
 *   ivory cream bisque studded with shaved black truffle bits and sautéed
 *   golden wild mushroom slices (`matte_voxel` + `glazed_ceramic`).
 * - Accompanied along the front underplate rim by a chased sterling-silver
 *   soup spoon (`metallic_forged`).
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { grid, paint, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c9_har_truffle_puff_bisque';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c9_rare_crops_orchards_and_crafts';
export const VOXEL_SIZE = 0.006;

const VS = VOXEL_SIZE;
const GRID_W = 60;
const GRID_H = 26;
const GRID_D = 50;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '松露酥浓汤',
  nameEn: 'Black Truffle Puff-Crust Bisque',
  category: 'small_prop',
  subCategory: 'culinary_soup',
  voxelSizeMeters: VOXEL_SIZE,
  thermal: Object.freeze({ state: 'hot', foodSurfaceY: 0.084 }),
  serving: Object.freeze({ portions: 1, style: 'lion_head_puff_crust_tureen' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['soup', 'bisque', 'truffle', 'puff_pastry', 'rare_crops', 'small_prop']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.27, 0.14, 0.27]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.27, 0.14, 0.27]),
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'silver_bisque_spoon',
    mode: 'actuator',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([0, 0.018, 0.096]),
    minOffsetMeters: 0,
    maxOffsetMeters: 0.036,
    description: 'Chased sterling-silver soup spoon resting along the front porcelain underplate',
  }),
]);

/**
 * Sculpts the gilded-rim circular white porcelain underplate saucer grounded
 * strictly flush at gy = 0..2.
 */
function buildWhitePorcelainSaucer(g, pal) {
  const cx = 30;
  const cz = 25;
  const rMax = 21.5;

  for (let z = 3; z <= 47; z += 1) {
    for (let x = 8; x <= 52; x += 1) {
      const r = Math.hypot(x - cx, z - cz);
      if (r > rMax) continue;

      // Grounded flat foot ring (gy = 0)
      if (r <= 17.5) {
        g.set(x, 0, z, pal.porcelainShadow(x, 0, z), 'glazed_ceramic');
      }

      // Main ivory porcelain saucer plate (gy = 1)
      if (r <= 20.2) {
        const isInnerGoldLine = r >= 13.8 && r <= 14.6;
        g.set(
          x,
          1,
          z,
          isInnerGoldLine ? pal.goldTrim(x, 1, z) : pal.porcelainMain(x, 1, z),
          isInnerGoldLine ? 'metallic_forged' : 'glazed_ceramic',
        );
      }

      // Gently upturned porcelain saucer lip with gilded gold edge (gy = 2)
      if (r >= 17.8) {
        const isGoldEdge = r >= 20.5;
        g.set(
          x,
          2,
          z,
          isGoldEdge ? pal.goldTrim(x, 2, z) : pal.porcelainBright(x, 2, z),
          isGoldEdge ? 'metallic_forged' : 'glazed_ceramic',
        );
      }
    }
  }
}

/**
 * Sculpts the lion-head two-handled white porcelain soup tureen, creamy black
 * truffle bisque with sautéed wild mushroom slices, and the towering golden
 * flaky puff-pastry dome cracked open on the front-right quadrant.
 */
function buildLionHeadBowlAndPuffCrust(g, pal) {
  const bx = 30;
  const bz = 23;

  // 1. Lion-head two-handled white porcelain soup bowl (gy = 2..14)
  for (let y = 2; y <= 14; y += 1) {
    const t = (y - 2) / 12;
    const baseR = y <= 3 ? 8.2 : (8.8 + Math.pow(t, 0.62) * 3.5);
    const rIn = y <= 4 ? 0 : (baseR - 1.6);

    for (let dz = -14; dz <= 14; dz += 1) {
      for (let dx = -14; dx <= 14; dx += 1) {
        const r = Math.hypot(dx, dz);
        const ang = Math.atan2(dz, dx);
        // Subtle classical vertical fluting on lower belly (gy = 4..9)
        const flute = (y >= 4 && y <= 9) ? 0.28 * Math.sin(ang * 16) : 0;
        const rOut = baseR + flute;
        if (r > rOut) continue;

        const gx = bx + dx;
        const gz = bz + dz;

        if (r >= rIn) {
          const isGoldBand = y === 4 && r >= rOut - 0.9;
          if (isGoldBand) {
            g.set(gx, y, gz, pal.goldTrim(gx, y, gz), 'metallic_forged');
          } else {
            const col = y <= 3 ? pal.porcelainShadow(gx, y, gz) : pal.porcelainBright(gx, y, gz);
            g.set(gx, y, gz, col, 'glazed_ceramic');
          }
        } else if (y >= 5 && y <= 13) {
          // Velvety ivory-cream black truffle bisque inside the bowl (`glazed_ceramic`)
          const col = y === 13 ? pal.bisqueCreamBright(gx, y, gz) : pal.bisqueCreamDeep(gx, y, gz);
          g.set(gx, y, gz, col, 'glazed_ceramic');
        }
      }
    }
  }

  // 2. Sculpted lion-head embossed handles on -X and +X flanks (gy = 8..12)
  for (const side of [-1, 1]) {
    for (let y = 8; y <= 12; y += 1) {
      for (let dz = -2; dz <= 2; dz += 1) {
        const reach = (y >= 9 && y <= 11 && Math.abs(dz) <= 1) ? 2 : 1;
        for (let step = 0; step <= reach; step += 1) {
          const gx = bx + side * (11 + step);
          const gz = bz + dz;
          // Miniature gilded lion-mouth ring boss at lower center of lion head
          const isRingBoss = y === 8 && Math.abs(dz) <= 1 && step === 1;
          if (isRingBoss) {
            g.set(gx, y, gz, pal.goldTrim(gx, y, gz), 'metallic_forged');
          } else {
            const isMane = Math.abs(dz) === 2 || y === 12;
            g.set(gx, y, gz, isMane ? pal.porcelainMain(gx, y, gz) : pal.porcelainBright(gx, y, gz), 'glazed_ceramic');
          }
        }
      }
    }
  }

  // 3. Shaved black truffle bits & golden butter-sautéed mushroom slices floating atop the bisque (gy = 13..14)
  const truffleBits = [
    [2, 2], [4, 1], [3, 4], [5, 3], [1, 5], [6, 2], [2, 6], [4, 5], [0, 3],
  ];
  for (const [ox, oz] of truffleBits) {
    const gx = bx + ox;
    const gz = bz + oz;
    g.set(gx, 13, gz, pal.truffleBlack(gx, 13, gz), 'matte_voxel');
    if ((ox + oz) % 2 === 0) {
      g.set(gx, 14, gz, pal.truffleCharcoal(gx, 14, gz), 'matte_voxel');
    }
  }

  const mushroomSlices = [
    { ox: 3, oz: 2 },
    { ox: 5, oz: 5 },
    { ox: 1, oz: 4 },
  ];
  for (const ms of mushroomSlices) {
    const gx = bx + ms.ox;
    const gz = bz + ms.oz;
    g.set(gx, 14, gz, pal.shroomGolden(gx, 14, gz), 'matte_voxel');
    g.set(gx + 1, 14, gz, pal.shroomCapBrown(gx + 1, 14, gz), 'matte_voxel');
    g.set(gx, 14, gz + 1, pal.shroomCream(gx, 14, gz + 1), 'matte_voxel');
  }
  // Tiny fresh thyme/chive garnish floating on the exposed cream bisque
  g.set(bx + 2, 14, bz + 3, pal.herbEmerald(bx + 2, 14, bz + 3), 'matte_voxel');
  g.set(bx + 4, 14, bz + 2, pal.herbEmerald(bx + 4, 14, bz + 2), 'matte_voxel');

  // 4. Towering golden flaky mille-feuille puff-pastry dome (gy = 12..22), cracked open on front-right
  for (let y = 12; y <= 22; y += 1) {
    for (let dz = -14; dz <= 14; dz += 1) {
      for (let dx = -14; dx <= 14; dx += 1) {
        const r = Math.hypot(dx, dz);
        const ang = Math.atan2(dz, dx);
        const gx = bx + dx;
        const gz = bz + dz;

        if (y <= 14) {
          // Scalloped crispy puff-pastry skirt hugging the outer porcelain bowl lip
          const skirtR = 13.0 + 0.55 * Math.sin(ang * 14);
          if (r >= 11.4 && r <= skirtR) {
            const isFlake = (y === 13) || ((Math.floor(ang * 10) & 1) === 0);
            g.set(gx, y, gz, isFlake ? pal.pastryGold(gx, y, gz) : pal.pastryToasted(gx, y, gz), 'matte_voxel');
          }
          continue;
        }

        // Puff dome profile (gy = 15..22)
        const dy = (y - 14.2) / 7.8;
        const domeNorm = Math.hypot(r / 12.6, dy);
        if (domeNorm > 1.0) continue;

        // Cracked / poked-in opening in the front-right quadrant (dx > 0, dz > 0)
        const crackDist = Math.hypot(dx - 4.2, dz - 3.8);
        const crackR = 5.4 + 0.65 * Math.sin(ang * 7);
        if (crackDist < crackR) {
          // Hollow out the poked opening so the creamy truffle bisque below is clearly visible
          g.clear(gx, y, gz);
          continue;
        }

        // Outer puff-pastry shell thickness (leave hollow above the soup)
        const isShell = domeNorm >= 0.72 || crackDist <= crackR + 1.45;
        if (!isShell) continue;

        const isCrackedEdge = crackDist <= crackR + 1.25;
        const isEggWashSheen = y >= 19 && !isCrackedEdge && ((gx * 3 + gz * 5) % 4 !== 0);
        const isFlakeLayer = (y % 2 === 0);

        if (isCrackedEdge) {
          // Exposed pale-golden flaky interior pastry layers along the broken edge
          const col = isFlakeLayer ? pal.pastryCrumbLight(gx, y, gz) : pal.pastryButter(gx, y, gz);
          g.set(gx, y, gz, col, 'matte_voxel');
        } else if (isEggWashSheen) {
          g.set(gx, y, gz, pal.pastryEggGlaze(gx, y, gz), 'glazed_ceramic');
        } else {
          const col = y >= 20
            ? pal.pastryToasted(gx, y, gz)
            : (isFlakeLayer ? pal.pastryGold(gx, y, gz) : pal.pastryButter(gx, y, gz));
          g.set(gx, y, gz, col, 'matte_voxel');
        }
      }
    }
  }

  // Two crisp broken puff-pastry shards tilted near the cracked rim (gy = 14..16)
  const shards = [
    [bx + 7, 15, bz + 5], [bx + 8, 15, bz + 5], [bx + 7, 16, bz + 6],
    [bx + 1, 15, bz + 8], [bx + 2, 15, bz + 8], [bx + 2, 16, bz + 7],
  ];
  for (const [sx, sy, sz] of shards) {
    g.set(sx, sy, sz, pal.pastryGold(sx, sy, sz), 'matte_voxel');
  }
}

/**
 * Sculpts the chased sterling-silver soup spoon resting gracefully along the
 * front rim of the white porcelain underplate (`gy = 2..3`).
 */
function buildSilverBisqueSpoon(g, pal) {
  const spz = 40;
  // Chased silver handle with flared palmette end (x = 18..35)
  for (let x = 18; x <= 35; x += 1) {
    const isEnd = x <= 21;
    const isChase = x % 4 === 0;
    g.set(x, 2, spz, isChase ? pal.silverShadow(x, 2, spz) : pal.silverMain(x, 2, spz), 'metallic_forged');
    if (isEnd) {
      g.set(x, 2, spz - 1, pal.silverBright(x, 2, spz - 1), 'metallic_forged');
      g.set(x, 2, spz + 1, pal.silverBright(x, 2, spz + 1), 'metallic_forged');
    }
  }
  // Deep oval silver bisque spoon bowl (x = 36..44, z = spz-2 .. spz+2, gy = 2..3)
  for (let dz = -2; dz <= 2; dz += 1) {
    for (let dx = -4; dx <= 4; dx += 1) {
      const e = Math.hypot(dx / 4.2, dz / 2.6);
      if (e > 1.0) continue;
      const gx = 40 + dx;
      const gz = spz + dz;
      g.set(gx, 2, gz, pal.silverMain(gx, 2, gz), 'metallic_forged');
      if (e >= 0.62) {
        g.set(gx, 3, gz, pal.silverBright(gx, 3, gz), 'metallic_forged');
      }
    }
  }
}

export function build(id = ASSET_ID, ctx = {}) {
  if (id && typeof id === 'object') {
    ctx = id;
    id = ASSET_ID;
  }
  const lodLevel = Number(ctx?.lodLevel ?? ctx?.lod ?? 0) >= 1 ? 1 : 0;
  const g = grid(GRID_W, GRID_H, GRID_D, VS);

  const pal = {
    porcelainShadow: paint('glaze', 0xd6d9de),
    porcelainMain: paint('glaze', 0xf0f2f5),
    porcelainBright: paint('glaze', 0xfcfdfe),

    goldTrim: paint('metal', 0xd9ab3e),
    silverShadow: paint('metal', 0x9aa4b0),
    silverMain: paint('metal', 0xc8d0da),
    silverBright: paint('metal', 0xe8eef5),

    bisqueCreamDeep: paint('glaze', 0xdfd3ba),
    bisqueCreamBright: paint('glaze', 0xf5eedb),

    truffleBlack: paint('plaster', 0x241f1c),
    truffleCharcoal: paint('plaster', 0x3b332e),
    shroomCapBrown: paint('plaster', 0x8c5c32),
    shroomGolden: paint('plaster', 0xc28c44),
    shroomCream: paint('plaster', 0xe6d2ab),
    herbEmerald: paint('plaster', 0x3f8c47),

    pastryCrumbLight: paint('plaster', 0xf2d58a),
    pastryButter: paint('plaster', 0xe3ad4b),
    pastryGold: paint('plaster', 0xd48e2c),
    pastryToasted: paint('plaster', 0xa65f19),
    pastryEggGlaze: paint('glaze', 0xc97b22),
  };

  // 1. Gilded-rim white porcelain underplate saucer grounded flush at gy = 0
  buildWhitePorcelainSaucer(g, pal);

  // 2. Lion-head two-handled porcelain soup bowl, truffle bisque & cracked golden puff-pastry dome
  buildLionHeadBowlAndPuffCrust(g, pal);

  // 3. Chased sterling-silver bisque spoon resting along the front rim
  buildSilverBisqueSpoon(g, pal);

  const handle = finish(id, g, { ...ctx, lodLevel, lod: lodLevel }, {
    spec,
    atomicSpec,
    groundOffsetY: 0,
    kineticParts,
  });
  handle.spec = spec;
  handle.atomicSpec = atomicSpec;
  handle.furnishingMeta = furnishingMeta;
  handle.groundOffsetY = 0;
  handle.lodLevel = lodLevel;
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
  min: Object.freeze({ x: -0.132, y: 0, z: -0.132 }),
  max: Object.freeze({ x: 0.132, y: 0.138, z: 0.132 }),
});

const COLLIDERS = Object.freeze([
  Object.freeze({
    id: `col_${ASSET_ID}`,
    kind: 'aabb',
    layerMask: 2,
    isTrigger: false,
    ownerId: ASSET_ID,
    floorId: 0,
    revision: 1,
    tag: 'prop_tableware',
    bounds: DEFAULT_BOUNDS,
  }),
]);

export const ASSET_ENTRY = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  itemId: ASSET_ID,
  entryId: ASSET_ID,
  packId: PACK_ID,
  name: '松露酥浓汤',
  nameEn: 'Black Truffle Puff-Crust Bisque',
  lore: '描金白瓷托碟上坐着狮头双耳白瓷汤盅，顶覆隆起的金黄千层起酥穹盖，一侧微裂戳破露出内里乳白黑松露碎浓汤与焦黄炒菌片，旁配锻银汤勺。',
  category: 'small_prop',
  domain: 'culinary_tableware',
  craftTier: MASTER,
  tags: Object.freeze(['culinary', 'tableware', 'soup', 'bisque', 'truffle', 'puff_pastry', 'rare_crops']),
  units: CANONICAL_UNITS.length,
  upAxis: CANONICAL_COORDINATES.up,
  forwardAxis: CANONICAL_COORDINATES.characterForward,
  pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
  pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
  bounds: DEFAULT_BOUNDS,
  colliders: COLLIDERS,
  budget: Object.freeze({
    category: 'small_prop',
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: 64,
    declaredPrimitives: 3,
    maxVertices: 40000,
    declaredVertices: 24000,
    maxDrawCalls: 4,
    declaredDrawCalls: 3,
    sharedMaterialKeys: Object.freeze(['glazed_ceramic', 'matte_voxel', 'metallic_forged']),
    instanced: true,
    voxelSizeMeters: VOXEL_SIZE,
    usesSmoothPrimitives: false,
    geometryPrimitives: Object.freeze(['greedy_voxel_quads']),
  }),
  spec,
  atomicSpec,
  furnishingMeta,
  kineticParts,
  build,
  buildVisual,
  createInstance,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
