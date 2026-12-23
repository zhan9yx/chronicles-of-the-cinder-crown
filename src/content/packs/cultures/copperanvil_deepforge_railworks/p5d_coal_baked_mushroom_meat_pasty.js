/**
 * @file src/content/packs/cultures/copperanvil_deepforge_railworks/p5d_coal_baked_mushroom_meat_pasty.js
 * Session 5 Phase 5 (Wave P5F06 / Seat neon03) standalone Culinary V3.2 module:
 * `c4_ca_dish_coal_baked_mushroom_meat_pasty` (pack_c4_culture_copperanvil_deepforge_railworks).
 *
 * Sculpted Copper-Riveted Tin Box Coal-Baked Myconid Beef Miner Pasty
 * (`铜铆铁盒炭烤黑菌牛肉矿工角饼` / `Copper-Riveted Tin Box Coal-Baked Myconid Beef Miner Pasty`):
 * - Heavy forged-iron miner lunchbox reinforced with copper corner brackets,
 *   copper rivets, front swing clasp, and an open rear-hinged lid propped
 *   behind the box, grounded flush at y = 0 across both LOD0 and LOD1
 *   (`metallic_forged`).
 * - Waxed parchment liner cradling a thick-crimped golden-brown coal-baked
 *   crescent miner pasty with a heavy rope-crimped grip ridge and an open
 *   broken end exposing slow-braised rock-beef chunks, dark myconid mushroom
 *   dice, glossy cracked-pepper gravy, and faint bioluminescent myconid flecks
 *   (semantic culinary/tableware materials + `glazed_ceramic` + `emissive_glow`).
 * - Accompanied beside the lunchbox by a small dark stoneware mustard pot and
 *   a stubby copper-riveted iron miner fork grounded flush at y = 0.
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { grid, paint, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c4_ca_dish_coal_baked_mushroom_meat_pasty';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c4_culture_copperanvil_deepforge_railworks';
export const VOXEL_SIZE = 0.006;

const VS = VOXEL_SIZE;
const GRID_W = 62;
const GRID_H = 24;
const GRID_D = 48;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '铜铆铁盒炭烤黑菌牛肉矿工角饼',
  nameEn: 'Copper-Riveted Tin Box Coal-Baked Myconid Beef Miner Pasty',
  category: 'small_prop',
  subCategory: 'culinary_pastry',
  voxelSizeMeters: VOXEL_SIZE,
  thermal: Object.freeze({ state: 'hot', foodSurfaceY: 0.072 }),
  serving: Object.freeze({ portions: 1, style: 'copper_riveted_miner_lunchbox' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['pasty', 'miner_lunchbox', 'myconid_beef', 'copperanvil', 'small_prop']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.34, 0.14, 0.25]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.34, 0.14, 0.25]),
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'tin_box_hinged_lid',
    mode: 'actuator',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([0, 0.06, -0.048]),
    minAngleRad: 0,
    maxAngleRad: 1.75,
    description: 'Copper-riveted forged iron lunchbox lid hinged along the rear edge',
  }),
]);

/**
 * Sculpts the copper-riveted forged iron miner lunchbox grounded strictly
 * flush at gy = 0..10, plus its rear-hinged lid propped open at gy = 9..21.
 */
function buildCopperRivetedMinerTin(g, pal) {
  const x0 = 9;
  const x1 = 43;
  const z0 = 16;
  const z1 = 38;

  // 1. Forged-iron miner lunchbox body (gy = 0..10)
  for (let y = 0; y <= 10; y += 1) {
    for (let z = z0; z <= z1; z += 1) {
      for (let x = x0; x <= x1; x += 1) {
        const cornerDist = Math.min(x - x0, x1 - x) + Math.min(z - z0, z1 - z);
        if (cornerDist < 2) continue;

        const isOuterWall = x <= x0 + 1 || x >= x1 - 1 || z <= z0 + 1 || z >= z1 - 1;
        const isBottom = y <= 1;
        if (!isBottom && !isOuterWall) continue;

        const isCornerBracket = cornerDist <= 4;
        const isCopperRivet =
          (y === 2 || y === 8) &&
          ((x === x0 || x === x1) && (z === z0 + 3 || z === z1 - 3 || z === 27) ||
           (z === z0 || z === z1) && (x === x0 + 3 || x === x1 - 3 || x === 26));
        const isRimLip = y === 10;
        const isRib = y === 5 && (x === x0 || x === x1 || z === z1);

        let col;
        if (isCopperRivet) {
          col = pal.copperBright(x, y, z);
        } else if (isCornerBracket || isRimLip) {
          col = pal.copperMain(x, y, z);
        } else if (isRib) {
          col = pal.ironHighlight(x, y, z);
        } else if (y === 0) {
          col = pal.ironDark(x, y, z);
        } else {
          col = pal.ironMain(x, y, z);
        }
        g.set(x, y, z, col, 'metallic_forged');
      }
    }
  }

  // Front brass-copper swing clasp latch (x = 24..28, z = 39, gy = 4..9)
  for (let y = 4; y <= 9; y += 1) {
    for (let x = 24; x <= 28; x += 1) {
      if (y === 6 && x >= 25 && x <= 27) continue;
      const col = (y === 9 || y === 4) ? pal.copperBright(x, y, 39) : pal.copperMain(x, y, 39);
      g.set(x, y, 39, col, 'metallic_forged');
    }
  }

  // Rear copper barrel hinges (x = 15..18 and x = 34..37, z = 15..16, gy = 9..11)
  for (const hxStart of [15, 34]) {
    for (let x = hxStart; x <= hxStart + 3; x += 1) {
      for (let y = 9; y <= 11; y += 1) {
        g.set(x, y, 15, pal.copperBright(x, y, 15), 'metallic_forged');
        g.set(x, y, 16, pal.copperMain(x, y, 16), 'metallic_forged');
      }
    }
  }

  // 2. Propped-open rear-hinged iron-and-copper lid leaning back (gy = 10..21)
  for (let step = 0; step <= 11; step += 1) {
    const y = 10 + step;
    const zBack = 15 - Math.floor(step * 0.45);
    for (let x = x0; x <= x1; x += 1) {
      const isEdge = x <= x0 + 1 || x >= x1 - 1 || step === 0 || step === 11;
      const isStrap = x === x0 + 5 || x === x1 - 5;
      const isRivet = isStrap && (step === 2 || step === 9);
      for (let dz = 0; dz <= 1; dz += 1) {
        const z = zBack - dz;
        let col;
        if (isRivet) {
          col = pal.copperBright(x, y, z);
        } else if (isEdge || isStrap) {
          col = pal.copperMain(x, y, z);
        } else {
          col = dz === 0 ? pal.ironHighlight(x, y, z) : pal.ironDark(x, y, z);
        }
        g.set(x, y, z, col, 'metallic_forged');
      }
    }
  }
}

/**
 * Sculpts the waxed butcher-paper liner and the coal-baked thick-crimped
 * crescent miner pasty with its open end exposing slow-braised rock-beef,
 * dark myconid mushrooms, glossy pepper gravy, and faint glowing myconid flecks.
 */
function buildMinerPastyAndFilling(g, pal) {
  // 1. Folded waxed butcher-paper liner inside the iron box (gy = 2, plus crinkled corner flaps)
  for (let z = 18; z <= 36; z += 1) {
    for (let x = 11; x <= 41; x += 1) {
      const crease = ((x + z) % 7 === 0);
      g.set(x, 2, z, crease ? pal.paperCrease(x, 2, z) : pal.paperWarm(x, 2, z), 'parchment_aged');
    }
  }
  // Parchment flaps curling slightly over the left and right inner walls (gy = 3..11)
  for (let y = 3; y <= 11; y += 1) {
    for (let z = 20; z <= 34; z += 1) {
      if ((z + y) % 5 !== 0) {
        g.set(11, y, z, pal.paperWarm(11, y, z), 'parchment_aged');
      }
    }
  }

  // 2. Thick-crimped coal-baked crescent miner pasty (x = 13..38, z = 20..34, gy = 3..13)
  // Straight/gently curved back spine near z = 21, bulging crescent arc toward z = 34
  const pxCenter = 25.5;
  const pzBack = 21.0;

  for (let x = 13; x <= 38; x += 1) {
    const nx = (x - pxCenter) / 13.0;
    if (Math.abs(nx) > 1.0) continue;
    const maxChord = 11.8 * Math.sqrt(Math.max(0, 1 - nx * nx * 0.92));
    const isOpenCut = x >= 35;

    for (let z = 20; z <= 34; z += 1) {
      const dz = z - pzBack;
      if (dz < -0.5 || dz > maxChord + 1.5) continue;

      const u = dz / Math.max(2.0, maxChord);
      // Thick rope-crimped edge along the outer crescent rim (u >= 0.78)
      const isCrimpedEdge = u >= 0.78 && u <= 1.12;
      const crimpWave = isCrimpedEdge ? Math.sin(x * 1.45 + z * 0.85) * 0.95 : 0;

      // Dome height peaks along the central belly (u ~ 0.42), dips slightly toward the crimped grip rim
      const bellyProfile = isCrimpedEdge
        ? (2.6 + crimpWave * 0.75)
        : (Math.sin(Math.min(1, Math.max(0, u / 0.85)) * Math.PI) * 8.2 * Math.sqrt(Math.max(0.12, 1 - nx * nx * 0.85)));

      const topY = Math.max(4, Math.round(3 + bellyProfile));

      for (let y = 3; y <= topY; y += 1) {
        if (isOpenCut && x === 38 && y >= 5 && y <= topY - 1 && !isCrimpedEdge) {
          // Leave a slight recessed bite hollow on the outermost cut plane
          g.clear(x, y, z);
          continue;
        }

        const isShell = isCrimpedEdge || y === 3 || y >= topY - 1 || dz <= 0.8 || x <= 14;

        if (isShell && !(isOpenCut && !isCrimpedEdge && y >= 4 && y <= topY - 2)) {
          // Coal-baked golden-brown blistered pastry crust with charred highlights
          const isSlashVent = y === topY && !isCrimpedEdge && Math.abs((x - 24) % 5) === 0 && Math.abs(dz - maxChord * 0.42) <= 2;
          const isCharBlister = (y >= topY - 1) && (((x * 7 + z * 11) % 9) === 0);
          let col;
          if (isSlashVent) {
            col = pal.pastryChar(x, y, z);
          } else if (isCrimpedEdge) {
            col = crimpWave > 0.15 ? pal.pastryCrimpGold(x, y, z) : pal.pastryToasted(x, y, z);
          } else if (isCharBlister) {
            col = pal.pastryChar(x, y, z);
          } else {
            col = y === topY ? pal.pastryBakeGold(x, y, z) : pal.pastryWarm(x, y, z);
          }
          g.set(x, y, z, col, 'matte_organic');
        } else if (isOpenCut && !isCrimpedEdge) {
          // Exposed hearty myconid-beef miner filling at the cut end (x = 35..37)
          const hash = (x * 17 + y * 29 + z * 13) % 19;
          if (hash === 0 || hash === 11) {
            // Subtle bioluminescent myconid mushroom fleck (`emissive_glow`)
            g.set(x, y, z, pal.myconidGlow(x, y, z), 'emissive_glow');
          } else if (hash === 2 || hash === 7 || hash === 14) {
            // Glossy dark cracked-pepper beef gravy sheen (`glazed_ceramic`)
            g.set(x, y, z, pal.gravyGloss(x, y, z), 'glazed_ceramic');
          } else if (hash <= 6) {
            // Dark savory myconid mushroom chunk
            g.set(x, y, z, pal.myconidDark(x, y, z), 'matte_organic');
          } else if (hash <= 13) {
            // Slow-braised tender rock-beef chunk
            g.set(x, y, z, pal.beefBraised(x, y, z), 'matte_organic');
          } else {
            // Diced golden potato / root veg
            g.set(x, y, z, pal.rootVegGold(x, y, z), 'matte_organic');
          }
        } else {
          // Solid interior meat filling
          g.set(x, y, z, pal.beefBraised(x, y, z), 'matte_organic');
        }
      }
    }
  }

  // 3. Spilled hearty beef-and-myconid filling & broken pastry corner resting on the paper (x = 38..40, gy = 3..5)
  const spillBits = [
    [38, 3, 25, 'beef'], [39, 3, 26, 'gravy'], [38, 4, 26, 'glow'],
    [39, 3, 24, 'myconid'], [40, 3, 25, 'beef'], [39, 4, 25, 'root'],
    [38, 3, 28, 'pastry'], [39, 3, 28, 'pastry'], [39, 4, 28, 'pastry'],
  ];
  for (const [sx, sy, sz, kind] of spillBits) {
    if (kind === 'glow') {
      g.set(sx, sy, sz, pal.myconidGlow(sx, sy, sz), 'emissive_glow');
    } else if (kind === 'gravy') {
      g.set(sx, sy, sz, pal.gravyGloss(sx, sy, sz), 'glazed_ceramic');
    } else if (kind === 'myconid') {
      g.set(sx, sy, sz, pal.myconidDark(sx, sy, sz), 'matte_organic');
    } else if (kind === 'root') {
      g.set(sx, sy, sz, pal.rootVegGold(sx, sy, sz), 'matte_organic');
    } else if (kind === 'pastry') {
      g.set(sx, sy, sz, pal.pastryCrimpGold(sx, sy, sz), 'baked_pastry');
    } else {
      g.set(sx, sy, sz, pal.beefBraised(sx, sy, sz), 'matte_organic');
    }
  }
}

/**
 * Sculpts the small dark stoneware mustard/pepper dipping pot and the stubby
 * copper-riveted iron miner fork grounded flush at gy = 0 beside the lunchbox.
 */
function buildMustardPotAndMinerFork(g, pal) {
  // 1. Small dark glazed stoneware coarse-mustard pot (sx = 52, sz = 22, gy = 0..6)
  const sx = 52;
  const sz = 22;
  for (let y = 0; y <= 6; y += 1) {
    const rOut = y === 0 ? 4.2 : (y <= 4 ? 4.8 : 4.3);
    const rIn = y <= 1 ? 0 : 3.2;
    for (let dz = -5; dz <= 5; dz += 1) {
      for (let dx = -5; dx <= 5; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r > rOut) continue;
        const gx = sx + dx;
        const gz = sz + dz;
        if (r >= rIn) {
          const col = y >= 5 ? pal.potRim(gx, y, gz) : pal.potGlaze(gx, y, gz);
          g.set(gx, y, gz, col, 'glazed_ceramic');
        } else if (y <= 5) {
          const speck = ((gx * 5 + gz * 7) % 5) === 0;
          g.set(gx, y, gz, speck ? pal.mustardSeed(gx, y, gz) : pal.mustardGold(gx, y, gz), 'glazed_amber');
        }
      }
    }
  }

  // 2. Stubby forged-iron miner field fork with copper-riveted wood handle (x = 47..56, z = 31..35, gy = 0..1)
  // Riveted hardwood grip (z = 35..38, x = 51..52)
  for (let z = 34; z <= 38; z += 1) {
    const isRivet = z === 35 || z === 37;
    g.set(51, 0, z, pal.handleWood(51, 0, z), 'timber_oak');
    g.set(52, 0, z, pal.handleWood(52, 0, z), 'timber_oak');
    g.set(51, 1, z, isRivet ? pal.copperBright(51, 1, z) : pal.handleWood(51, 1, z), isRivet ? 'metallic_forged' : 'timber_walnut');
    g.set(52, 1, z, pal.handleWood(52, 1, z), 'timber_oak');
  }
  // Forged iron neck & 3 stubby tines (z = 29..33)
  for (let z = 32; z <= 33; z += 1) {
    g.set(51, 0, z, pal.ironMain(51, 0, z), 'metallic_forged');
    g.set(52, 0, z, pal.ironHighlight(52, 0, z), 'metallic_forged');
  }
  for (let x = 50; x <= 53; x += 1) {
    g.set(x, 0, 31, pal.ironHighlight(x, 0, 31), 'metallic_forged');
  }
  for (const tx of [50, 51, 53]) {
    g.set(tx, 0, 29, pal.ironHighlight(tx, 0, 29), 'metallic_forged');
    g.set(tx, 0, 30, pal.ironMain(tx, 0, 30), 'metallic_forged');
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
    ironDark: paint('metal', 0x3b4047),
    ironMain: paint('metal', 0x596069),
    ironHighlight: paint('metal', 0x7c848f),

    copperMain: paint('metal', 0xb36434),
    copperBright: paint('metal', 0xdc884a),

    paperWarm: paint('plaster', 0xe8dcc2),
    paperCrease: paint('plaster', 0xd1c1a3),

    pastryWarm: paint('plaster', 0xc98a3a),
    pastryBakeGold: paint('plaster', 0xde9e43),
    pastryCrimpGold: paint('plaster', 0xe8b258),
    pastryToasted: paint('plaster', 0x9c5e22),
    pastryChar: paint('plaster', 0x5c3618),

    beefBraised: paint('plaster', 0x54261a),
    myconidDark: paint('plaster', 0x2c2838),
    myconidGlow: paint('glaze', 0x4de6d9),
    rootVegGold: paint('plaster', 0xd9a84e),
    gravyGloss: paint('glaze', 0x3b1a10),

    potGlaze: paint('glaze', 0x453024),
    potRim: paint('glaze', 0x694a36),
    mustardGold: paint('plaster', 0xd49c2a),
    mustardSeed: paint('plaster', 0x6b4514),
    handleWood: paint('timber', 0x5e3c23),
  };

  // 1. Copper-riveted forged iron miner lunchbox & propped open lid grounded at gy = 0
  buildCopperRivetedMinerTin(g, pal);

  // 2. Waxed parchment liner & coal-baked thick-crimped crescent miner pasty with myconid-beef filling
  buildMinerPastyAndFilling(g, pal);

  // 3. Glazed stoneware mustard pot & copper-riveted iron miner fork
  buildMustardPotAndMinerFork(g, pal);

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
  min: Object.freeze({ x: -0.156, y: 0, z: -0.108 }),
  max: Object.freeze({ x: 0.156, y: 0.132, z: 0.108 }),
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
  name: '铜铆铁盒炭烤黑菌牛肉矿工角饼',
  nameEn: 'Copper-Riveted Tin Box Coal-Baked Myconid Beef Miner Pasty',
  lore: '铜铆加固的深井矿工锻铁饭盒敞开盒盖，蜡纸中盛着厚褶酥皮炭烤月牙角饼，切开端露出慢炖岩牛肉块、黑椒荧光巨蕈丁与浓稠肉汁，旁配粗粒芥末陶罐与铜铆短铁叉。',
  category: 'small_prop',
  domain: 'culinary_tableware',
  craftTier: MASTER,
  tags: Object.freeze(['culinary', 'tableware', 'pasty', 'miner_lunchbox', 'myconid_beef', 'copperanvil', 'cultures']),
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
    sharedMaterialKeys: Object.freeze(['metallic_forged', 'parchment_aged', 'matte_organic', 'emissive_glow', 'glazed_ceramic', 'baked_pastry', 'glazed_amber', 'timber_oak', 'timber_walnut']),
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
