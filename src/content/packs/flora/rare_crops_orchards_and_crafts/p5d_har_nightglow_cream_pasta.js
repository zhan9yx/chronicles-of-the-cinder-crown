/**
 * @file src/content/packs/flora/rare_crops_orchards_and_crafts/p5d_har_nightglow_cream_pasta.js
 * Session 5 Phase 5 - Wave P5F13 (Nightglow Mushroom Cream Fettuccine).
 *
 * Implements the V3.2 Mastercraft culinary tableware prop
 * `c9_har_nightglow_cream_pasta`
 * (`pack_c9_rare_crops_orchards_and_crafts`):
 * - Wide-rimmed deep white porcelain pasta bowl grounded strictly flush at
 *   y = 0 across both LOD0 and LOD1 (`glazed_ceramic`), edged with a delicate
 *   gilt rim hairline (`metallic_forged`) and filled with rich glossy aged-cheese
 *   cream sauce.
 * - High twirled nest of handmade wide egg-fettuccine ribbons coated in rich
 *   cream sauce, topped with pan-seared nightglow mushroom slices featuring
 *   caramelized brown edges (`matte_organic`) and restrained ethereal cyan-blue
 *   bioluminescent spots (`emissive_glow`), shaved parmesan curls, cracked
 *   black pepper, and chopped parsley.
 * - Paired with a polished silver pasta fork resting along the broad right rim.
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { grid, paint, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c9_har_nightglow_cream_pasta';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c9_rare_crops_orchards_and_crafts';
export const VOXEL_SIZE = 0.006;

const VS = VOXEL_SIZE;
const GRID_W = 64;
const GRID_H = 30;
const GRID_D = 60;
const CX = 32;
const CZ = 30;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '夜光奶油面',
  nameEn: 'Nightglow Mushroom Cream Fettuccine',
  category: 'dish_tableware',
  subCategory: 'culinary_orchard_pasta',
  voxelSizeMeters: VOXEL_SIZE,
  thermal: Object.freeze({ state: 'warm_creamy', foodSurfaceY: 0.088 }),
  serving: Object.freeze({ portions: 1, style: 'wide_rim_porcelain_pasta_bowl' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['pasta', 'fettuccine', 'nightglow_mushroom', 'cream_sauce', 'porcelain_bowl', 'dish_tableware']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.33, 0.12, 0.32]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.33, 0.12, 0.32]),
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([]),
});

export const kineticParts = Object.freeze([]);

function inBounds(x, y, z) {
  return x >= 1 && x < GRID_W - 1 && y >= 0 && y < GRID_H - 1 && z >= 1 && z < GRID_D - 1;
}

/**
 * 1. Builds the wide-rimmed deep white porcelain pasta bowl grounded strictly
 * flush at gy = 0..1 with a deep center well, broad flared rim, subtle gilt
 * edge line, and a glossy pool of aged-cheese cream sauce.
 */
function buildWideRimPastaBowl(g, pal) {
  // Grounded foot ring at gy = 0..1
  for (let dx = -15; dx <= 15; dx++) {
    for (let dz = -15; dz <= 15; dz++) {
      const r = Math.hypot(dx, dz);
      if (r > 14.5) continue;
      const x = CX + dx;
      const z = CZ + dz;
      if (r >= 11.2) g.set(x, 0, z, pal.porcelainFoot, 'glazed_ceramic');
      g.set(x, 1, z, pal.porcelainShade, 'glazed_ceramic');
    }
  }

  // Deep central well (gy = 2..5) transitioning into broad horizontal flared rim (gy = 6..8)
  for (let y = 2; y <= 8; y++) {
    let outerR, innerR;
    if (y <= 5) {
      const t = (y - 2) / 3;
      outerR = 14.8 + t * 3.8;
      innerR = y <= 2 ? 0 : outerR - 2.0;
    } else if (y === 6) {
      outerR = 22.8;
      innerR = 16.0;
    } else if (y === 7) {
      outerR = 25.0;
      innerR = 16.8;
    } else {
      outerR = 25.4;
      innerR = 23.6;
    }

    for (let dx = -26; dx <= 26; dx++) {
      for (let dz = -26; dz <= 26; dz++) {
        const r = Math.hypot(dx, dz);
        if (r > outerR) continue;
        const x = CX + dx;
        const z = CZ + dz;
        if (!inBounds(x, y, z)) continue;

        if (r >= innerR) {
          if (y === 8 && r >= outerR - 0.95) {
            // Fine gilt-gold hairline rim accent
            g.set(x, y, z, (x + z) % 2 === 0 ? pal.goldBright : pal.goldMid, 'metallic_forged');
          } else {
            const col = y >= 7 ? pal.porcelainBright : (y <= 3 ? pal.porcelainShade : pal.porcelainWhite);
            g.set(x, y, z, col, 'glazed_ceramic');
          }
        } else if (y >= 3 && y <= 5) {
          // Thick glossy aged-cheese cream sauce pooling in the pasta bowl well
          const hash = ((x * 23 + z * 19) >>> 0) % 11;
          const col = y === 5
            ? (hash <= 2 ? pal.sauceHighlight : pal.sauceCream)
            : pal.sauceWarm;
          g.set(x, y, z, col, 'glazed_ceramic');
        }
      }
    }
  }
}

/**
 * 2. Sculpts a twirled mound of handmade wide egg-fettuccine ribbons coated in
 * rich cream sauce, garnished with grated parmesan curls, black pepper, and parsley.
 */
function buildTwirledFettuccineMound(g, pal) {
  const mx = CX - 1;
  const mz = CZ;

  // Base mounded nest of coiled wide egg-fettuccine ribbons (gy = 5..14)
  for (let dx = -15; dx <= 15; dx++) {
    for (let dz = -15; dz <= 15; dz++) {
      const r = Math.hypot(dx, dz);
      if (r > 14.8) continue;

      const angle = Math.atan2(dz, dx);
      // Coiled Archimedean spiral ribbon ridges (wide flat fettuccine strands)
      const spiralPhase = r * 1.45 - angle * 1.9;
      const ribbonRidge = Math.sin(spiralPhase);
      const secondaryFold = Math.cos(r * 0.8 + angle * 3.0) * 0.65;

      const domeH = 8.2 * Math.cos((r / 15.2) * (Math.PI * 0.5));
      const topY = Math.round(5.0 + domeH + ribbonRidge * 1.15 + secondaryFold);

      for (let y = 5; y <= topY; y++) {
        const x = mx + dx;
        const z = mz + dz;
        if (!inBounds(x, y, z)) continue;

        const isSurface = y >= topY - 1;
        const hash = ((x * 19 + y * 31 + z * 13) >>> 0) % 19;

        if (isSurface) {
          if (hash === 0 && r < 12.5) {
            // Cracked black peppercorn fleck
            g.set(x, y, z, pal.pepperDark, 'matte_organic');
          } else if (hash === 1 && r < 11.0 && y >= 9) {
            // Chopped fresh green parsley flake
            g.set(x, y, z, pal.parsleyGreen, 'matte_organic');
          } else if (hash === 2 && r < 9.5 && y >= 10) {
            // Shaved aged parmesan curl
            g.set(x, y, z, pal.parmesanCurl, 'matte_organic');
          } else if (ribbonRidge < -0.35 && hash <= 9) {
            // Glossy cream sauce pooling in the fettuccine ribbon folds
            g.set(x, y, z, pal.sauceCream, 'glazed_ceramic');
          } else {
            // Handmade egg fettuccine ribbon (warm golden egg-yellow to cream-coated highlight)
            const col = ribbonRidge > 0.35 ? pal.pastaLight : (hash % 3 === 0 ? pal.pastaEgg : pal.pastaMid);
            g.set(x, y, z, col, 'matte_organic');
          }
        } else {
          g.set(x, y, z, pal.pastaMid, 'matte_organic');
        }
      }
    }
  }
}

/**
 * 3. Places six pan-seared nightglow mushroom slices resting atop and tucked
 * into the twirled fettuccine nest: golden-brown seared edges, velvety dark
 * indigo caps, and restrained cyan-blue bioluminescent nightglow spots (`emissive_glow`).
 */
function buildSearedNightglowMushrooms(g, pal) {
  const slices = [
    { x: CX - 5, y: 12, z: CZ - 4, rot: 0.4 },
    { x: CX + 4, y: 12, z: CZ - 3, rot: -0.6 },
    { x: CX - 1, y: 14, z: CZ + 1, rot: 0.15 },
    { x: CX - 7, y: 10, z: CZ + 4, rot: 1.1 },
    { x: CX + 5, y: 10, z: CZ + 5, rot: -1.2 },
    { x: CX - 1, y: 11, z: CZ - 8, rot: 0.85 },
  ];

  for (let idx = 0; idx < slices.length; idx++) {
    const sl = slices[idx];
    const cosR = Math.cos(sl.rot);
    const sinR = Math.sin(sl.rot);

    // Classic sliced mushroom cross-section: rounded cap (u in [-3..3], v in [0..3]) + short stem (v in [-2..0])
    for (let u = -3; u <= 3; u++) {
      for (let v = -2; v <= 3; v++) {
        const inCap = v >= 0 && (u * u) / 10.5 + ((v - 0.5) * (v - 0.5)) / 7.5 <= 1.0;
        const inStem = v < 0 && Math.abs(u) <= 1;
        if (!inCap && !inStem) continue;

        const x = Math.round(sl.x + u * cosR - v * sinR);
        const z = Math.round(sl.z + u * sinR + v * cosR);
        const y = sl.y + (v >= 2 ? 1 : 0);
        if (!inBounds(x, y, z)) continue;

        const isCapRim = inCap && (Math.abs(u) >= 2 && v >= 1 || v === 3);
        const isGlowSpot = inCap && ((u === 0 && v === 2) || (Math.abs(u) === 2 && v === 1 && idx % 2 === 0));

        if (isGlowSpot) {
          // Restrained ethereal cyan-blue bioluminescent nightglow mushroom marking
          g.set(x, y, z, v === 2 ? pal.nightglowBright : pal.nightglowCyan, 'emissive_glow');
        } else if (isCapRim) {
          // Caramelized pan-seared golden-brown mushroom edge
          g.set(x, y, z, pal.mushSearBrown, 'matte_organic');
        } else if (inCap) {
          g.set(x, y, z, v === 0 ? pal.mushGillIndigo : pal.mushCapSlate, 'matte_organic');
        } else {
          // Tender seared cream-tan mushroom stem
          g.set(x, y, z, v === -2 ? pal.mushSearBrown : pal.mushStemCream, 'matte_organic');
        }
      }
    }
  }
}

/**
 * 4. Places a sleek polished silver pasta fork resting cleanly along the broad
 * right rim of the porcelain pasta bowl (`dx = +19..+22`, `gy = 8..10`).
 */
function buildSilverPastaFork(g, pal) {
  const fx = CX + 20;
  for (let dz = -12; dz <= 11; dz++) {
    const z = CZ + dz;
    const y = Math.abs(dz) > 7 ? 9 : 8;
    if (!inBounds(fx, y, z)) continue;

    if (dz <= -8) {
      // Flared silver handle tail
      g.set(fx, y, z, pal.silverBright, 'metallic_forged');
      if (dz <= -9) {
        g.set(fx - 1, y, z, pal.silverMid, 'metallic_forged');
        g.set(fx + 1, y, z, pal.silverMid, 'metallic_forged');
      }
    } else if (dz <= 4) {
      g.set(fx, y, z, dz % 2 === 0 ? pal.silverBright : pal.silverMid, 'metallic_forged');
      if (dz === 4) {
        g.set(fx - 1, y, z, pal.silverMid, 'metallic_forged');
        g.set(fx + 1, y, z, pal.silverMid, 'metallic_forged');
      }
    } else {
      // Three curved silver pasta fork tines
      const tineY = dz >= 9 ? 10 : 9;
      g.set(fx - 1, tineY, z, pal.silverBright, 'metallic_forged');
      g.set(fx, tineY, z, pal.silverMid, 'metallic_forged');
      g.set(fx + 1, tineY, z, pal.silverBright, 'metallic_forged');
    }
  }
}

export function build(id = ASSET_ID, ctx = {}) {
  if (id && typeof id === 'object') {
    ctx = id;
    id = ASSET_ID;
  }
  const lodLevel = (ctx?.lodLevel ?? ctx?.lod ?? 0) >= 1 ? 1 : 0;
  const isLod1 = lodLevel >= 1;

  const g = grid(GRID_W, GRID_H, GRID_D, VS, { lodStep: isLod1 ? 2 : 1 });
  const _rawSet = g.set.bind(g);
  g.set = (x, y, z, col, mat) => _rawSet(x, y, z, typeof col === 'function' ? col(x, y, z) : col, mat);

  const pal = {
    // Wide-rimmed white porcelain pasta bowl & aged-cheese cream sauce (glazed_ceramic)
    porcelainFoot: paint('glaze', 0xc8c6be),
    porcelainShade: paint('glaze', 0xe2e0d8),
    porcelainWhite: paint('glaze', 0xf3f2ec),
    porcelainBright: paint('glaze', 0xfcfcf8),
    sauceWarm: paint('glaze', 0xe8d9b4),
    sauceCream: paint('glaze', 0xf4ebd0),
    sauceHighlight: paint('glaze', 0xfcf6e6),
    // Handmade egg-fettuccine ribbons, parmesan, pepper & parsley (matte_organic)
    pastaEgg: paint('plaster', 0xe6c36c),
    pastaMid: paint('plaster', 0xedd28a),
    pastaLight: paint('plaster', 0xf5e2ac),
    parmesanCurl: paint('plaster', 0xf8f0d6),
    pepperDark: paint('ashlar', 0x2a2624),
    parsleyGreen: paint('silk', 0x3f8a3c),
    // Pan-seared nightglow mushroom slices
    mushSearBrown: paint('timber', 0x7c4a26),
    mushCapSlate: paint('ashlar', 0x3b4868),
    mushGillIndigo: paint('ashlar', 0x26324d),
    mushStemCream: paint('plaster', 0xdccbb0),
    // Restrained cyan-blue nightglow bioluminescent accents (emissive_glow)
    nightglowCyan: paint('glaze', 0x3ec8f5),
    nightglowBright: paint('glaze', 0x8ef2ff),
    // Polished silver fork & subtle gilt rim (metallic_forged)
    silverMid: paint('metal', 0xaeb8c4),
    silverBright: paint('metal', 0xdce6f0),
    goldMid: paint('metal', 0xc89e3e),
    goldBright: paint('metal', 0xe8c968),
  };

  // 1. Wide-rimmed white porcelain pasta bowl with cream sauce pool grounded at gy = 0
  buildWideRimPastaBowl(g, pal);

  // 2. Twirled handmade egg-fettuccine mound with parmesan, pepper & parsley
  buildTwirledFettuccineMound(g, pal);

  // 3. Pan-seared nightglow mushroom slices with restrained cyan-blue glow spots
  buildSearedNightglowMushrooms(g, pal);

  // 4. Polished silver pasta fork resting along the right broad rim
  buildSilverPastaFork(g, pal);

  const handle = finish(id, g, { ...ctx, lodLevel }, {
    spec,
    atomicSpec,
    groundOffsetY: 0,
    kineticParts: [],
  });
  handle.spec = spec;
  handle.atomicSpec = atomicSpec;
  handle.furnishingMeta = furnishingMeta;
  handle.groundOffsetY = 0;
  handle.lodLevel = lodLevel;
  handle.kineticParts = [];
  return handle;
}

export function buildVisual(ctx = {}) {
  return build(ASSET_ID, ctx);
}

export function createInstance(ctx = {}) {
  return buildVisual(ctx);
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.160, y: 0, z: -0.160 }),
  max: Object.freeze({ x: 0.160, y: 0.110, z: 0.160 }),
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
  name: '夜光奶油面',
  nameEn: 'Nightglow Mushroom Cream Fettuccine',
  lore: '手工宽扁蛋面裹满熟成硬酪与淡奶油浓汁，点缀煎至微焦的幽蓝夜光菇片，菌香浓郁且面条劲道爽滑。',
  category: 'dish_tableware',
  domain: 'flora',
  craftTier: MASTER,
  tags: Object.freeze(['culinary', 'tableware', 'pasta', 'fettuccine', 'nightglow_mushroom', 'orchard']),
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
    declaredPrimitives: 4,
    maxVertices: 40000,
    declaredVertices: 24000,
    maxDrawCalls: 4,
    declaredDrawCalls: 4,
    sharedMaterialKeys: Object.freeze(['glazed_ceramic', 'matte_organic', 'emissive_glow', 'metallic_forged']),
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
