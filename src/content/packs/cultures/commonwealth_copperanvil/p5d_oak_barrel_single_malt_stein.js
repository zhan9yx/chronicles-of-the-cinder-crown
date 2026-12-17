/**
 * @file src/content/packs/cultures/commonwealth_copperanvil/p5d_oak_barrel_single_malt_stein.js
 * Session 5 Phase 5 (Wave P5F02 / Seat neon02) standalone Culinary V3.2 module:
 * `c3_ca_dish_oak_barrel_single_malt_stein` (pack_c3_culture_commonwealth_copperanvil).
 *
 * Sculpted Oak-Barrel Forged-Iron Single Malt Stein (`橡木桶箍锻铁单麦酒大杯` /
 * `Hinged Brass-Lid Carved Stone Stein of Peated Single Malt`):
 * - Heavy dark-oak tavern coaster board grounded strictly flush at y = 0
 *   (`matte_voxel`).
 * - Barrel-bellied aged oak tankard sculpted with vertical wooden staves, twin
 *   forged-iron barrel hoops studded with burnished brass rivets, forged rim
 *   collar, and a thick arched tankard handle with brass thumb-rest (`metallic_forged`).
 * - Brimming with rich amber-gold peated single malt (`translucent_crystal`)
 *   crowned by a thick billowing creamy-white malt foam head (`matte_voxel`).
 * - Accompanied by a small glazed stoneware tavern dish (`glazed_ceramic`)
 *   heaped with salted roasted nuts resting on the board beside the stein.
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { grid, paint, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c3_ca_dish_oak_barrel_single_malt_stein';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c3_culture_commonwealth_copperanvil';
export const VOXEL_SIZE = 0.006;

const VS = VOXEL_SIZE;
const GRID_W = 58;
const GRID_H = 36;
const GRID_D = 44;
const STEIN_X = 20;
const STEIN_Z = 22;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '黄铜盖石雕酒杯泥煤单一麦芽酒',
  nameEn: 'Hinged Brass-Lid Carved Stone Stein of Peated Single Malt',
  category: 'small_prop',
  subCategory: 'culinary_beverage',
  voxelSizeMeters: VOXEL_SIZE,
  thermal: Object.freeze({ state: 'ambient', foodSurfaceY: 0.168 }),
  serving: Object.freeze({ portions: 1, style: 'oak_barrel_tankard_board' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['stein', 'single_malt', 'oak_barrel', 'tavern', 'copperanvil', 'small_prop']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.30, 0.21, 0.21]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.30, 0.21, 0.21]),
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([]),
});

export const kineticParts = Object.freeze([]);

function hash3(x, y, z) {
  let h = ((x * 374761393) ^ (y * 668265263) ^ (z * 1442695041)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function setSafe(g, x, y, z, col, mat) {
  if (x < 0 || x >= GRID_W || y < 0 || y >= GRID_H || z < 0 || z >= GRID_D) return;
  if (col != null && col !== 0) {
    g.set(x, y, z, col, mat);
  }
}

/**
 * Stamps the heavy dark-oak wooden coaster board grounded strictly flush at gy = 0.
 */
function buildOakCoasterBoard(g, pal) {
  const minX = 5;
  const maxX = 52;
  const minZ = 6;
  const maxZ = 37;

  for (let y = 0; y <= 2; y += 1) {
    const inset = y === 0 ? 1 : 0;
    for (let z = minZ + inset; z <= maxZ - inset; z += 1) {
      for (let x = minX + inset; x <= maxX - inset; x += 1) {
        const cornerDist =
          (x < minX + 5 && z < minZ + 5 ? Math.hypot(minX + 5 - x, minZ + 5 - z) : 0) ||
          (x > maxX - 5 && z < minZ + 5 ? Math.hypot(x - (maxX - 5), minZ + 5 - z) : 0) ||
          (x < minX + 5 && z > maxZ - 5 ? Math.hypot(minX + 5 - x, z - (maxZ - 5)) : 0) ||
          (x > maxX - 5 && z > maxZ - 5 ? Math.hypot(x - (maxX - 5), z - (maxZ - 5)) : 0);
        if (cornerDist > 5.2 - inset * 0.5) continue;

        const isEdge = x === minX || x === maxX || z === minZ || z === maxZ || cornerDist > 4.2;
        const isSeam = y === 2 && (z === 16 || z === 27);
        const col = y === 0 || isEdge || isSeam
          ? pal.boardDark(x, y, z)
          : (hash3(x >> 2, y, z) > 0.64 ? pal.boardWarm(x, y, z) : pal.boardBase(x, y, z));
        setSafe(g, x, y, z, col, 'matte_voxel');
      }
    }
  }
}

/**
 * Outer radius profile of the barrel-bellied oak tankard (gy = 3..29).
 */
function barrelRadiusAt(y) {
  const t = (y - 3) / 26; // 0 = base, 1 = rim
  return 8.3 + Math.sin(t * Math.PI) * 1.45 - t * 0.25;
}

/**
 * Sculpts the oak-stave barrel stein with forged-iron hoops, brass rivets,
 * arched tankard handle, amber single-malt surface, and billowing foam head.
 */
function buildOakBarrelStein(g, pal) {
  // 1. Solid oak tankard bottom (gy = 3..5)
  for (let y = 3; y <= 5; y += 1) {
    const rOut = barrelRadiusAt(y);
    const span = Math.ceil(rOut) + 1;
    for (let dz = -span; dz <= span; dz += 1) {
      for (let dx = -span; dx <= span; dx += 1) {
        if (Math.hypot(dx, dz) > rOut) continue;
        setSafe(g, STEIN_X + dx, y, STEIN_Z + dz, pal.oakDark(STEIN_X + dx, y, STEIN_Z + dz), 'matte_voxel');
      }
    }
  }

  // 2. Oak-stave barrel walls, twin forged-iron hoops with brass rivets & rim collar (gy = 6..29)
  const maltTopY = 26;
  for (let y = 6; y <= 29; y += 1) {
    const rBase = barrelRadiusAt(y);
    const isHoop = (y >= 8 && y <= 10) || (y >= 21 && y <= 23);
    const isRimCollar = y >= 28;
    const rOut = isHoop ? rBase + 0.55 : rBase;
    const rIn = rBase - 1.75;
    const span = Math.ceil(rOut) + 1;

    for (let dz = -span; dz <= span; dz += 1) {
      for (let dx = -span; dx <= span; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r > rOut) continue;
        const x = STEIN_X + dx;
        const z = STEIN_Z + dz;

        if (r >= rIn) {
          const ang = Math.atan2(dz, dx);
          if (isHoop && r >= rBase - 0.5) {
            // Forged iron barrel hoop studded with 8 burnished brass rivets on center row
            const isRivetRow = y === 9 || y === 22;
            const rivetPhase = Math.abs(Math.sin(ang * 4));
            const isRivet = isRivetRow && rivetPhase < 0.14 && r >= rOut - 0.85;
            const col = isRivet
              ? pal.brassRivet(x, y, z)
              : (y === 10 || y === 23 ? pal.ironEdge(x, y, z) : pal.ironForged(x, y, z));
            setSafe(g, x, y, z, col, 'metallic_forged');
          } else if (isRimCollar) {
            // Forged iron & brass-trimmed lip collar
            const col = y === 29 && r >= rOut - 0.8 ? pal.brassRivet(x, y, z) : pal.ironEdge(x, y, z);
            setSafe(g, x, y, z, col, 'metallic_forged');
          } else {
            // Deep oak vertical barrel staves with distinct stave seam grooves
            const stavePhase = ((ang + Math.PI) / (Math.PI * 2)) * 16;
            const staveIdx = Math.floor(stavePhase);
            const isSeam = Math.abs(stavePhase - Math.round(stavePhase)) < 0.12;
            const col = isSeam
              ? pal.oakSeam(x, y, z)
              : ((staveIdx & 1) === 0 ? pal.oakStaveLight(x, y, z) : pal.oakStaveBase(x, y, z));
            setSafe(g, x, y, z, col, 'matte_voxel');
          }
        } else if (y <= maltTopY) {
          // Rich amber-gold peated single malt inside the stein
          const h = hash3(x, y, z);
          if (y >= maltTopY - 1) {
            const col = h > 0.72 ? pal.maltGold(x, y, z) : pal.maltAmber(x, y, z);
            setSafe(g, x, y, z, col, 'translucent_crystal');
          } else {
            setSafe(g, x, y, z, pal.maltDeep(x, y, z), 'matte_voxel');
          }
        }
      }
    }
  }

  // 3. Sturdy arched oak tankard handle on +X with forged iron straps & brass thumb-rest (gy = 8..27)
  for (let y = 8; y <= 26; y += 1) {
    const t = (y - 8) / 18;
    const archOut = Math.sin(t * Math.PI) * 5.2;
    const rWall = barrelRadiusAt(y);
    const hx = Math.round(STEIN_X + rWall + archOut);
    const connectX = (y <= 10 || y >= 24) ? Math.round(STEIN_X + rWall - 0.5) : hx - 1;
    const isIronStrap = y === 9 || y === 10 || y === 24 || y === 25;

    for (let x = connectX; x <= hx; x += 1) {
      for (let dz = -1; dz <= 1; dz += 1) {
        const z = STEIN_Z + dz;
        if (isIronStrap) {
          setSafe(g, x, y, z, dz === 0 ? pal.brassRivet(x, y, z) : pal.ironForged(x, y, z), 'metallic_forged');
        } else {
          const col = dz === 0 ? pal.oakStaveLight(x, y, z) : pal.oakDark(x, y, z);
          setSafe(g, x, y, z, col, 'matte_voxel');
        }
      }
    }
  }
  // Dwarven forged brass thumb-rest lever perched at top of handle (gy = 27..29)
  for (let y = 27; y <= 29; y += 1) {
    const tx = STEIN_X + 9 + (y - 27);
    for (let dz = -1; dz <= 1; dz += 1) {
      setSafe(g, tx, y, STEIN_Z + dz, y === 29 ? pal.brassRivet(tx, y, STEIN_Z + dz) : pal.brassDark(tx, y, STEIN_Z + dz), 'metallic_forged');
    }
  }

  // 4. Lush billowing creamy-white malt foam head crowning the stein (gy = 27..33)
  for (let y = 27; y <= 33; y += 1) {
    const rMax = y <= 29 ? 7.6 : (y === 30 ? 7.8 : (y === 31 ? 6.8 : (y === 32 ? 5.2 : 3.2)));
    const span = Math.ceil(rMax) + 1;
    for (let dz = -span; dz <= span; dz += 1) {
      for (let dx = -span; dx <= span; dx += 1) {
        const d = Math.hypot(dx, dz);
        // Leave a small amber single-malt crescent peek window on the front-right rim (gy = 27)
        if (y === 27 && dx > 3 && dz > 2 && d < 6.4) continue;
        const puff = (hash3(STEIN_X + dx, y, STEIN_Z + dz) - 0.5) * 1.3;
        if (d + puff > rMax) continue;
        const x = STEIN_X + dx;
        const z = STEIN_Z + dz;
        const col = y >= 31 ? pal.foamBright(x, y, z) : (y === 27 ? pal.foamGolden(x, y, z) : pal.foamCream(x, y, z));
        setSafe(g, x, y, z, col, 'matte_voxel');
      }
    }
  }

  // Overflowing creamy foam cascade dripping down the front-left rim (gy = 24..29)
  for (let y = 24; y <= 29; y += 1) {
    const rOuter = Math.round(barrelRadiusAt(y)) + 1;
    const fx = STEIN_X - Math.round(rOuter * 0.55);
    const fz = STEIN_Z + Math.round(rOuter * 0.85);
    setSafe(g, fx, y, fz, pal.foamBright(fx, y, fz), 'matte_voxel');
    if (y >= 26) {
      setSafe(g, fx + 1, y, fz, pal.foamCream(fx + 1, y, fz), 'matte_voxel');
    }
  }
}

/**
 * Sculpts the small glazed stoneware tavern dish beside the stein heaped with
 * salted roasted almonds, walnuts, and coarse sea-salt crystals.
 */
function buildSaltedNutsDish(g, pal) {
  const nx = 42;
  const nz = 24;

  // 1. Small dark slate-brown glazed stoneware saucer (gy = 3..6)
  for (let y = 3; y <= 6; y += 1) {
    const rOut = y === 3 ? 5.2 : (y === 4 ? 6.2 : (y === 5 ? 6.8 : 7.0));
    const rIn = y === 3 ? -1 : rOut - 1.35;
    const span = Math.ceil(rOut) + 1;
    for (let dz = -span; dz <= span; dz += 1) {
      for (let dx = -span; dx <= span; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r > rOut || r < rIn) continue;
        const x = nx + dx;
        const z = nz + dz;
        const col = y === 6
          ? pal.dishRim(x, y, z)
          : (y === 3 ? pal.dishDark(x, y, z) : pal.dishGlaze(x, y, z));
        setSafe(g, x, y, z, col, 'glazed_ceramic');
      }
    }
  }

  // 2. Mound of roasted salted almonds, cashews & toasted walnuts (gy = 4..8)
  for (let y = 4; y <= 8; y += 1) {
    const rMax = y <= 5 ? 5.1 : (y === 6 ? 4.6 : (y === 7 ? 3.5 : 2.1));
    const span = Math.ceil(rMax);
    for (let dz = -span; dz <= span; dz += 1) {
      for (let dx = -span; dx <= span; dx += 1) {
        const d = Math.hypot(dx, dz);
        const lumpy = (hash3(nx + dx, y, nz + dz) - 0.5) * 0.9;
        if (d + lumpy > rMax) continue;
        const x = nx + dx;
        const z = nz + dz;
        const h = hash3(x, y, z);
        if (y >= 6 && h > 0.86) {
          // Sparkling coarse sea-salt crystal on top of roasted nuts
          setSafe(g, x, y, z, pal.seaSalt(x, y, z), 'glazed_ceramic');
        } else {
          const col = h > 0.62
            ? pal.nutCashew(x, y, z)
            : (h < 0.28 ? pal.nutAlmond(x, y, z) : pal.nutWalnut(x, y, z));
          setSafe(g, x, y, z, col, 'matte_voxel');
        }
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
    boardBase: paint('timber', 0x6b4528),
    boardWarm: paint('timber', 0x855835),
    boardDark: paint('timber', 0x452a16),

    oakStaveBase: paint('timber', 0x5c371e),
    oakStaveLight: paint('timber', 0x784a2a),
    oakDark: paint('timber', 0x3d2312),
    oakSeam: paint('timber', 0x26140a),

    ironForged: paint('metal', 0x242830),
    ironEdge: paint('metal', 0x4b5361),
    brassRivet: paint('metal', 0xdba944),
    brassDark: paint('metal', 0x9c7224),

    maltAmber: paint('glaze', 0xc97414),
    maltGold: paint('glaze', 0xf0ae2e),
    maltDeep: paint('glaze', 0x824208),

    foamBright: paint('plaster', 0xfcf8ee),
    foamCream: paint('plaster', 0xebe0c7),
    foamGolden: paint('plaster', 0xdec590),

    dishGlaze: paint('glaze', 0x4a433d),
    dishDark: paint('glaze', 0x302b27),
    dishRim: paint('glaze', 0x8a6d52),

    nutAlmond: paint('timber', 0x995d2e),
    nutWalnut: paint('timber', 0xb8814a),
    nutCashew: paint('plaster', 0xe3c388),
    seaSalt: paint('glaze', 0xf7f7f2),
  };

  // 1. Heavy dark-oak coaster board grounded flush at gy = 0
  buildOakCoasterBoard(g, pal);

  // 2. Oak-barrel forged-iron single-malt stein with brass rivets, handle & foam
  buildOakBarrelStein(g, pal);

  // 3. Small glazed stoneware dish heaped with salted roasted nuts
  buildSaltedNutsDish(g, pal);

  const handle = finish(id, g, { ...ctx, lod: lodLevel, lodLevel }, {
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
  min: Object.freeze({ x: -0.144, y: 0, z: -0.096 }),
  max: Object.freeze({ x: 0.144, y: 0.204, z: 0.096 }),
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
  name: '黄铜盖石雕酒杯泥煤单一麦芽酒',
  nameEn: 'Hinged Brass-Lid Carved Stone Stein of Peated Single Malt',
  lore: '厚重深橡木酒垫上坐着一只竖条橡木桶身、镶双道锻铁桶箍与黄铜铆钉的单麦啤酒大杯，粗实弧柄配黄铜指托，杯顶翻涌丰厚乳白麦芽酒沫与琥珀烈酒光泽，旁佐一碟海盐烤坚果。',
  category: 'small_prop',
  domain: 'culinary_tableware',
  craftTier: MASTER,
  tags: Object.freeze(['culinary', 'tableware', 'stein', 'single_malt', 'oak_barrel', 'copperanvil']),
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
    sharedMaterialKeys: Object.freeze(['matte_voxel', 'metallic_forged', 'translucent_crystal', 'glazed_ceramic']),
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
