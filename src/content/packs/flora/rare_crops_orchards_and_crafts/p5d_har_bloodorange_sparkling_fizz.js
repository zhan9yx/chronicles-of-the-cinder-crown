/**
 * @file src/content/packs/flora/rare_crops_orchards_and_crafts/p5d_har_bloodorange_sparkling_fizz.js
 * Session 5 Phase 5 - Wave P5F11 (Ruby Blood-Orange Spring Fizz).
 *
 * Implements the V3.2 Mastercraft culinary tableware prop
 * `c9_har_bloodorange_sparkling_fizz`
 * (`pack_c9_rare_crops_orchards_and_crafts`):
 * - Warm orchard-oak oval serving tray grounded strictly flush at y = 0 across
 *   both LOD0 and LOD1 (`matte_organic`).
 * - Thick-walled clear glass swing-top bottle filled with ruby-crimson
 *   sparkling blood-orange fizz and rising effervescent bubbles
 *   (`translucent_crystal`), crowned with a glazed cream porcelain flip-top
 *   stopper (`glazed_ceramic`) and forged wire bail clasp (`metallic_forged`).
 * - Paired with a tall straight glass tumbler brimming with ruby fizz, ice
 *   cubes, a blood-orange wheel perched on the rim, a halved blood orange
 *   showing glistening ruby pulp segments, and fresh orchard mint leaves.
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { grid, paint, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c9_har_bloodorange_sparkling_fizz';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c9_rare_crops_orchards_and_crafts';
export const VOXEL_SIZE = 0.006;

const VS = VOXEL_SIZE;
const GRID_W = 58;
const GRID_H = 48;
const GRID_D = 50;
const CX = 29;
const CZ = 25;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '血橙气泡饮',
  nameEn: 'Ruby Blood-Orange Spring Fizz',
  category: 'dish_tableware',
  subCategory: 'culinary_orchard_sparkling_drink',
  voxelSizeMeters: VOXEL_SIZE,
  thermal: Object.freeze({ state: 'chilled_sparkling', foodSurfaceY: 0.120 }),
  serving: Object.freeze({ portions: 2, style: 'swing_top_bottle_tumbler_tray' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['blood_orange', 'sparkling_fizz', 'swing_top_bottle', 'tumbler', 'beverage', 'dish_tableware']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.30, 0.27, 0.25]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.30, 0.27, 0.25]),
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
 * 1. Builds the warm orchard-oak oval coaster tray grounded strictly flush at
 * gy = 0..2 across both LOD0 and LOD1 with raised perimeter rim.
 */
function buildOrchardOakTray(g, pal) {
  const rx = 24.0;
  const rz = 19.0;
  for (let dx = -25; dx <= 25; dx++) {
    for (let dz = -20; dz <= 20; dz++) {
      const d = Math.hypot(dx / rx, dz / rz);
      if (d > 1.0) continue;
      const x = CX + dx;
      const z = CZ + dz;
      if (!inBounds(x, 0, z)) continue;

      const isRim = d >= 0.89;
      g.set(x, 0, z, pal.woodDark, 'matte_organic');
      g.set(x, 1, z, (dx % 4 === 0 || (dx + dz * 2) % 7 === 0) ? pal.woodGrain : pal.woodMid, 'matte_organic');

      if (isRim) {
        g.set(x, 2, z, d >= 0.95 ? pal.woodLight : pal.woodMid, 'matte_organic');
      }
    }
  }
}

/**
 * 2. Builds the tall thick-walled clear glass swing-top bottle at (bx = CX - 9, bz = CZ - 2)
 * brimming with effervescent ruby blood-orange fizz, parchment orchard label,
 * glazed ceramic flip-top stopper, and forged wire bail clasp.
 */
function buildSwingTopBottle(g, pal) {
  const bx = CX - 9;
  const bz = CZ - 2;

  // Thick-walled glass bottle body & tapered neck (gy = 2..39)
  for (let y = 2; y <= 39; y++) {
    let outerR;
    if (y <= 4) outerR = 7.2 + (y - 2) * 0.35;
    else if (y <= 24) outerR = 7.8;
    else if (y <= 32) {
      // Smooth rounded bottle shoulder tapering to neck
      const t = (y - 24) / 8;
      outerR = 7.8 - Math.sin(t * Math.PI * 0.5) * 4.7;
    } else if (y <= 37) outerR = 3.1;
    else outerR = 3.6; // Thick rolled bottle lip

    const innerR = y <= 4 ? 0 : Math.max(0, outerR - 1.35);

    for (let dx = -9; dx <= 9; dx++) {
      for (let dz = -9; dz <= 9; dz++) {
        const r = Math.hypot(dx, dz);
        if (r > outerR) continue;
        const x = bx + dx;
        const z = bz + dz;
        if (!inBounds(x, y, z)) continue;

        if (r >= innerR) {
          // Cream orchard parchment label wrapped on the front face (gy = 11..19)
          const angle = Math.atan2(dz, dx);
          if (y >= 11 && y <= 19 && angle > 0.35 && angle < 2.75 && r >= outerR - 0.9) {
            const isBorder = y === 11 || y === 19;
            const isEmblem = y >= 14 && y <= 16 && Math.abs(angle - 1.55) < 0.32;
            const col = isEmblem ? pal.orangeRind : (isBorder ? pal.labelBorder : pal.labelCream);
            g.set(x, y, z, col, 'matte_organic');
          } else {
            const isHighlight = (dx < -2 && dz > 2) || y >= 38;
            const col = isHighlight ? pal.glassHighlight : pal.glassClear;
            g.set(x, y, z, col, 'translucent_crystal');
          }
        } else if (y >= 5 && y <= 30) {
          // Ruby-crimson sparkling blood-orange liquid with rising fizz bubbles
          const hash = ((x * 23 + y * 19 + z * 31) >>> 0) % 17;
          const isFoamLine = y === 30 && hash <= 6;
          const isBubble = hash === 0 || (hash === 3 && y >= 18);
          let col = pal.fizzRuby;
          if (isFoamLine || isBubble) col = pal.fizzBubble;
          else if (y >= 24) col = pal.fizzBright;
          else if (y <= 11) col = pal.fizzDeep;
          g.set(x, y, z, col, 'translucent_crystal');
        }
      }
    }
  }

  // Crimson rubber gasket ring (gy = 39) & glazed cream porcelain flip-top stopper (gy = 40..43)
  for (let y = 39; y <= 43; y++) {
    const rMax = y === 39 ? 3.2 : (y <= 41 ? 3.4 : (y === 42 ? 2.8 : 2.0));
    for (let dx = -4; dx <= 4; dx++) {
      for (let dz = -4; dz <= 4; dz++) {
        if (Math.hypot(dx, dz) > rMax) continue;
        const x = bx + dx;
        const z = bz + dz;
        if (!inBounds(x, y, z)) continue;
        const col = y === 39 ? pal.gasketRed : (y >= 42 ? pal.ceramicBright : pal.ceramicCream);
        g.set(x, y, z, col, 'glazed_ceramic');
      }
    }
  }

  // Forged steel wire bail neck ring (gy = 34) & side flip-top clasp arms (gy = 32..42)
  for (let dx = -4; dx <= 4; dx++) {
    for (let dz = -4; dz <= 4; dz++) {
      const r = Math.hypot(dx, dz);
      if (r < 3.1 || r > 4.1) continue;
      g.set(bx + dx, 34, bz + dz, pal.wireSteel, 'metallic_forged');
    }
  }
  for (const side of [-1, 1]) {
    for (let y = 34; y <= 41; y++) {
      const wx = bx + side * 4;
      if (inBounds(wx, y, bz)) {
        g.set(wx, y, bz, y >= 39 ? pal.wireBright : pal.wireSteel, 'metallic_forged');
      }
    }
    // Lower cam lever loop hanging cleanly on the +Z side of the neck (gy = 30..34)
    if (side === 1) {
      for (let y = 30; y <= 34; y++) {
        g.set(bx - 2, y, bz + 4, pal.wireSteel, 'metallic_forged');
        g.set(bx + 2, y, bz + 4, pal.wireSteel, 'metallic_forged');
      }
      for (let dx = -2; dx <= 2; dx++) {
        g.set(bx + dx, 30, bz + 4, pal.wireBright, 'metallic_forged');
      }
    }
  }
}

/**
 * 3. Builds the straight-sided clear glass tumbler at (gx = CX + 9, gz = CZ - 3)
 * brimming with sparkling ruby blood-orange fizz, translucent ice cubes, fizz foam,
 * and a notched blood-orange wheel perched on the glass rim.
 */
function buildSparklingTumbler(g, pal) {
  const gx = CX + 9;
  const gz = CZ - 3;

  // Heavy glass tumbler base (gy = 2..4) & straight crystal walls (gy = 5..21)
  for (let y = 2; y <= 21; y++) {
    const outerR = y <= 4 ? 5.8 : 6.0 + (y - 4) * 0.04;
    const innerR = y <= 4 ? 0 : outerR - 1.15;

    for (let dx = -7; dx <= 7; dx++) {
      for (let dz = -7; dz <= 7; dz++) {
        const r = Math.hypot(dx, dz);
        if (r > outerR) continue;
        const x = gx + dx;
        const z = gz + dz;
        if (!inBounds(x, y, z)) continue;

        if (r >= innerR) {
          const isRim = y === 21;
          const col = isRim || (dx < -2 && dz > 2) ? pal.glassHighlight : pal.glassClear;
          g.set(x, y, z, col, 'translucent_crystal');
        } else if (y >= 5 && y <= 19) {
          // Two translucent ice cubes floating near the top (gy = 14..19)
          const inIce1 = dx >= -3 && dx <= 0 && dz >= -2 && dz <= 1 && y >= 15 && y <= 19;
          const inIce2 = dx >= 1 && dx <= 3 && dz >= 0 && dz <= 3 && y >= 14 && y <= 18;
          if (inIce1 || inIce2) {
            g.set(x, y, z, y >= 18 ? pal.iceBright : pal.iceClear, 'translucent_crystal');
          } else {
            const hash = ((x * 19 + y * 29 + z * 13) >>> 0) % 15;
            const isBubble = hash === 0 || (y === 19 && hash <= 5);
            let col = pal.fizzRuby;
            if (isBubble) col = pal.fizzBubble;
            else if (y >= 16) col = pal.fizzBright;
            else if (y <= 9) col = pal.fizzDeep;
            g.set(x, y, z, col, 'translucent_crystal');
          }
        }
      }
    }
  }

  // Fresh blood-orange wheel perched vertically on the +X rim of the tumbler (gy = 18..25)
  const wx = gx + 6;
  const wy = 21;
  const wz = gz + 1;
  for (let du = -4; du <= 4; du++) {
    for (let dv = -4; dv <= 4; dv++) {
      const r = Math.hypot(du, dv);
      if (r > 4.2) continue;
      // Only upper 3/4 of the wheel rises above the rim notch
      const x = wx + Math.round(du * 0.45);
      const y = wy + dv;
      const z = wz + du;
      if (!inBounds(x, y, z)) continue;
      if (r >= 3.4) {
        g.set(x, y, z, pal.orangeRind, 'matte_organic');
      } else if (r >= 2.8 || (du === 0 && dv === 0)) {
        g.set(x, y, z, pal.orangePith, 'matte_organic');
      } else {
        g.set(x, y, z, (du + dv) % 2 === 0 ? pal.pulpRuby : pal.pulpCrimson, 'glazed_ceramic');
      }
    }
  }
}

/**
 * 4. Builds a fresh halved blood orange resting cut-face-up on the front-right
 * of the oak tray (showing glossy crimson segments) plus two fresh green mint leaves.
 */
function buildHalvedBloodOrangeAndMint(g, pal) {
  const ox = CX + 7;
  const oz = CZ + 10;

  // Lower dome of halved blood orange (gy = 2..7), slightly tilted toward the viewer
  for (let dx = -5; dx <= 5; dx++) {
    for (let dz = -5; dz <= 5; dz++) {
      const r = Math.hypot(dx, dz);
      if (r > 5.2) continue;
      const cutY = 6 + Math.round(-dz * 0.2);
      const botY = Math.max(2, Math.round(6 - Math.sqrt(Math.max(0, 27 - r * r))));

      for (let y = botY; y <= cutY; y++) {
        const x = ox + dx;
        const z = oz + dz;
        if (!inBounds(x, y, z)) continue;

        if (y === cutY) {
          // Cut cross-section showing orange rind, cream pith & 8 glossy ruby pulp segments
          if (r >= 4.3) {
            g.set(x, y, z, pal.orangeRind, 'matte_organic');
          } else if (r >= 3.6) {
            g.set(x, y, z, pal.orangePith, 'matte_organic');
          } else {
            const angle = Math.atan2(dz, dx);
            const isMembrane = Math.abs(Math.sin(angle * 4)) < 0.14 || r < 0.9;
            if (isMembrane) {
              g.set(x, y, z, pal.orangePith, 'matte_organic');
            } else {
              const col = r < 2.2 ? pal.pulpDeepRuby : pal.pulpRuby;
              g.set(x, y, z, col, 'glazed_ceramic');
            }
          }
        } else {
          // Dimpled blood-orange skin exterior
          const dimple = ((x * 13 + y * 7 + z * 19) >>> 0) % 5 === 0;
          g.set(x, y, z, dimple ? pal.orangeRindDark : pal.orangeRind, 'matte_organic');
        }
      }
    }
  }

  // Two crisp green orchard mint leaves tucked beside the halved orange & glass
  const leaves = [
    { x: CX + 1, y: 2, z: CZ + 9, dx: -1, dz: 1 },
    { x: CX + 13, y: 2, z: CZ + 6, dx: 1, dz: 1 },
  ];
  for (const lf of leaves) {
    for (let s = 0; s <= 4; s++) {
      const x = lf.x + lf.dx * s;
      const z = lf.z + lf.dz * Math.round(s * 0.7);
      const y = lf.y + (s >= 2 && s <= 3 ? 1 : 0);
      if (inBounds(x, y, z)) g.set(x, y, z, s % 2 === 0 ? pal.mintBright : pal.mintDeep, 'matte_organic');
      if (s >= 1 && s <= 3 && inBounds(x, y, z - 1)) {
        g.set(x, y, z - 1, pal.mintMid, 'matte_organic');
      }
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
    // Orchard oak serving tray
    woodDark: paint('timber', 0x52341e),
    woodMid: paint('timber', 0x764d2e),
    woodLight: paint('timber', 0x94643d),
    woodGrain: paint('timber', 0x643f24),
    // Clear glass bottle, tumbler, ice cubes & sparkling ruby blood-orange fizz (translucent_crystal)
    glassClear: paint('glaze', 0xd8eaef),
    glassHighlight: paint('glaze', 0xf0f8fa),
    iceClear: paint('glaze', 0xe2f2f7),
    iceBright: paint('glaze', 0xf6fcff),
    fizzDeep: paint('glaze', 0x8a1024),
    fizzRuby: paint('glaze', 0xc91e36),
    fizzBright: paint('glaze', 0xe84248),
    fizzBubble: paint('glaze', 0xfcb8b2),
    // Glazed porcelain swing-top stopper, gasket & glossy blood-orange pulp (glazed_ceramic)
    ceramicCream: paint('glaze', 0xf2ede2),
    ceramicBright: paint('glaze', 0xfcfaf4),
    gasketRed: paint('glaze', 0xb82428),
    pulpDeepRuby: paint('glaze', 0x8f1226),
    pulpRuby: paint('glaze', 0xc82234),
    pulpCrimson: paint('glaze', 0xe64a38),
    // Forged steel wire bail clasp (metallic_forged)
    wireSteel: paint('metal', 0x8a949e),
    wireBright: paint('metal', 0xc4ced6),
    // Parchment label, blood-orange rind/pith & fresh mint leaves (matte_organic)
    labelCream: paint('plaster', 0xf0e6ce),
    labelBorder: paint('timber', 0x9c282c),
    orangeRind: paint('timber', 0xd8581e),
    orangeRindDark: paint('timber', 0xb03a18),
    orangePith: paint('plaster', 0xf4ebd2),
    mintDeep: paint('silk', 0x2c6b34),
    mintMid: paint('silk', 0x428f44),
    mintBright: paint('silk', 0x62b35a),
  };

  // 1. Orchard oak oval coaster tray grounded strictly at gy = 0..2
  buildOrchardOakTray(g, pal);

  // 2. Thick-walled swing-top glass bottle with ruby fizz, porcelain stopper & wire bail
  buildSwingTopBottle(g, pal);

  // 3. Straight glass tumbler with ruby fizz, ice cubes & perched blood-orange wheel
  buildSparklingTumbler(g, pal);

  // 4. Halved blood orange showing ruby segments & fresh orchard mint leaves
  buildHalvedBloodOrangeAndMint(g, pal);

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
  min: Object.freeze({ x: -0.155, y: 0, z: -0.125 }),
  max: Object.freeze({ x: 0.155, y: 0.265, z: 0.125 }),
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
  name: '血橙气泡饮',
  nameEn: 'Ruby Blood-Orange Spring Fizz',
  lore: '古藤鲜榨血橙汁调入天然山泉发酵气水，厚壁扣盖玻瓶内细密气泡升腾，绯红果液酸爽解腻沁人心脾。',
  category: 'dish_tableware',
  domain: 'flora',
  craftTier: MASTER,
  tags: Object.freeze(['culinary', 'tableware', 'blood_orange', 'sparkling_fizz', 'beverage', 'orchard']),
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
    sharedMaterialKeys: Object.freeze(['matte_organic', 'translucent_crystal', 'glazed_ceramic', 'metallic_forged']),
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
