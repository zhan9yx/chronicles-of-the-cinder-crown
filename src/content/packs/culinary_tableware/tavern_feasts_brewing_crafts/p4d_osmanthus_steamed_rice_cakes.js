/**
 * @file src/content/packs/culinary_tableware/tavern_feasts_brewing_crafts/p4d_osmanthus_steamed_rice_cakes.js
 * Session 5 Phase 4 (Wave P4F28 / Seat neon02) standalone Culinary V3.2 module:
 * `c7_tav_osmanthus_steamed_rice_cakes` (pack_c7_tavern_feasts_brewing_crafts).
 *
 * Sculpted Osmanthus Steamed Rice Cakes (`桂花蒸米糕` / `Osmanthus Steamed Rice Cakes`):
 * - Pale celadon-glazed rectangular ceramic tea platter with iron-brown kiln
 *   rim, grounded strictly flush at y = 0 (`glazed_ceramic`).
 * - Lined diagonally with a fresh dark-green bamboo leaf (`matte_voxel`) holding
 *   a neat two-tier stack of diamond-cut snowy-white steamed rice cakes crowned
 *   with translucent amber osmanthus honey syrup (`translucent_crystal`) and
 *   tiny golden osmanthus blossoms.
 * - Accompanied by a tiny matching celadon syrup dipping cup and two slender
 *   carved wooden tea picks resting neatly along the platter corner.
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { grid, paint, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c7_tav_osmanthus_steamed_rice_cakes';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c7_tavern_feasts_brewing_crafts';
export const VOXEL_SIZE = 0.006;

const VS = VOXEL_SIZE;
const GRID_W = 56;
const GRID_H = 22;
const GRID_D = 42;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '桂花蒸米糕',
  nameEn: 'Osmanthus Steamed Rice Cakes',
  category: 'small_prop',
  subCategory: 'culinary_pastry',
  voxelSizeMeters: VOXEL_SIZE,
  thermal: Object.freeze({ state: 'warm', foodSurfaceY: 0.078 }),
  serving: Object.freeze({ portions: 3, style: 'celadon_tea_platter' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['rice_cake', 'osmanthus', 'dessert', 'tea_snack', 'celadon', 'small_prop']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.29, 0.09, 0.20]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.29, 0.09, 0.20]),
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
 * Stamps the pale celadon-glazed rectangular ceramic tea platter grounded
 * strictly flush at gy = 0 (`glazed_ceramic`).
 */
function buildCeladonTeaPlatter(g, pal, isLod1) {
  const minX = 5;
  const maxX = 50;
  const minZ = 6;
  const maxZ = 35;

  // 1. Grounded recessed ceramic foot ring (gy = 0..1)
  for (let z = minZ + 3; z <= maxZ - 3; z += 1) {
    for (let x = minX + 3; x <= maxX - 3; x += 1) {
      const isFootRim = x <= minX + 4 || x >= maxX - 4 || z <= minZ + 4 || z >= maxZ - 4;
      if (isFootRim) {
        setSafe(g, x, 0, z, pal.celadonShadow(x, 0, z), 'glazed_ceramic');
      }
      setSafe(g, x, 1, z, pal.celadonBase(x, 1, z), 'glazed_ceramic');
    }
  }

  // 2. Platter deck (gy = 2) & gently raised celadon rim walls with iron-brown edge (gy = 3..4)
  for (let z = minZ; z <= maxZ; z += 1) {
    for (let x = minX; x <= maxX; x += 1) {
      const cornerDist =
        (x < minX + 3 && z < minZ + 3 ? Math.hypot(minX + 3 - x, minZ + 3 - z) : 0) ||
        (x > maxX - 3 && z < minZ + 3 ? Math.hypot(x - (maxX - 3), minZ + 3 - z) : 0) ||
        (x < minX + 3 && z > maxZ - 3 ? Math.hypot(minX + 3 - x, z - (maxZ - 3)) : 0) ||
        (x > maxX - 3 && z > maxZ - 3 ? Math.hypot(x - (maxX - 3), z - (maxZ - 3)) : 0);
      if (cornerDist > 3.1) continue;

      const isOuterLip = x === minX || x === maxX || z === minZ || z === maxZ || cornerDist > 2.2;
      const isInnerStep = x === minX + 1 || x === maxX - 1 || z === minZ + 1 || z === maxZ - 1;

      if (isOuterLip) {
        setSafe(g, x, 3, z, pal.celadonShadow(x, 3, z), 'glazed_ceramic');
        setSafe(g, x, 4, z, pal.kilnRim(x, 4, z), 'glazed_ceramic');
      } else if (isInnerStep) {
        setSafe(g, x, 2, z, pal.celadonShadow(x, 2, z), 'glazed_ceramic');
        setSafe(g, x, 3, z, pal.celadonLight(x, 3, z), 'glazed_ceramic');
      } else {
        const isCrackle = !isLod1 && hash3(x, 2, z) > 0.92;
        const col = isCrackle ? pal.celadonLight(x, 2, z) : pal.celadonBase(x, 2, z);
        setSafe(g, x, 2, z, col, 'glazed_ceramic');
      }
    }
  }
}

/**
 * Lays a sweeping fresh dark-green bamboo leaf diagonally across the celadon platter.
 */
function buildBambooLeafLiner(g, pal, isLod1) {
  for (let x = 8; x <= 46; x += 1) {
    const t = (x - 8) / 38;
    // Gentle S-curve centerline from front-left to rear-right
    const centerZ = 24 - t * 6 + Math.sin(t * Math.PI) * 1.6;
    const halfWidth = Math.sin(Math.pow(t, 0.78) * Math.PI) * 9.8;
    const span = Math.ceil(halfWidth);

    for (let dz = -span; dz <= span; dz += 1) {
      if (Math.abs(dz) > halfWidth) continue;
      const z = Math.round(centerZ + dz);
      const y = (x >= 44 && Math.abs(dz) <= 1) ? 4 : 3;
      const isMidrib = Math.abs(dz) === 0;
      const isFineVein = !isLod1 && (Math.abs(dz) % 3 === 0);
      const col = isMidrib
        ? pal.bambooVein(x, y, z)
        : (isFineVein ? pal.bambooLight(x, y, z) : pal.bambooDark(x, y, z));
      setSafe(g, x, y, z, col, 'matte_voxel');
    }
  }
}

/**
 * Stamps a single diamond-cut (lozenge-shaped) snowy-white steamed rice cake
 * topped with glistening translucent amber osmanthus honey syrup and golden blossoms.
 */
function stampDiamondRiceCake(g, pal, cx, cz, y0, height, halfLenX, halfLenZ, isLod1) {
  const topY = y0 + height - 1;
  for (let y = y0; y <= topY; y += 1) {
    for (let dz = -halfLenZ; dz <= halfLenZ; dz += 1) {
      for (let dx = -halfLenX; dx <= halfLenX; dx += 1) {
        // Crisp diamond / lozenge Manhattan footprint
        const d = Math.abs(dx) / halfLenX + Math.abs(dz) / halfLenZ;
        if (d > 1.0) continue;

        const x = cx + dx;
        const z = cz + dz;
        const h = hash3(x, y, z);

        if (y === topY) {
          // Glossy translucent amber osmanthus honey syrup glaze + golden blossoms on top
          if (h > 0.74) {
            // Tiny golden osmanthus flower petal clusters
            const bCol = h > 0.88 ? pal.osmanthusBright(x, y, z) : pal.osmanthusGold(x, y, z);
            setSafe(g, x, y, z, bCol, 'glazed_ceramic');
          } else if (d < 0.86 || h > 0.35) {
            const sCol = h > 0.5 ? pal.syrupBright(x, y, z) : pal.syrupAmber(x, y, z);
            setSafe(g, x, y, z, sCol, 'translucent_crystal');
          } else {
            setSafe(g, x, y, z, pal.cakeSnow(x, y, z), 'matte_voxel');
          }
        } else {
          // Snowy-white steamed rice cake body with occasional amber honey drips down side facets
          const isSideEdge = d >= 0.84;
          const isHoneyDrip = !isLod1 && isSideEdge && y >= topY - 2 && hash3(x, 0, z) > 0.72;
          if (isHoneyDrip) {
            setSafe(g, x, y, z, pal.syrupAmber(x, y, z), 'translucent_crystal');
          } else {
            const cCol = h > 0.65
              ? pal.cakeSnow(x, y, z)
              : (h < 0.22 ? pal.cakeSoft(x, y, z) : pal.cakeWarmWhite(x, y, z));
            setSafe(g, x, y, z, cCol, 'matte_voxel');
          }
        }
      }
    }
  }
}

/**
 * Sculpts the two-tier stack of diamond-cut rice cakes, tiny celadon syrup cup,
 * and two carved wooden tea picks.
 */
function buildCakesCupAndTeaPicks(g, pal, isLod1) {
  // 1. Bottom tier: 4 diamond-cut snowy-white steamed rice cakes (gy = 4..8)
  stampDiamondRiceCake(g, pal, 17, 16, 4, 5, 5.4, 4.4, isLod1);
  stampDiamondRiceCake(g, pal, 28, 16, 4, 5, 5.4, 4.4, isLod1);
  stampDiamondRiceCake(g, pal, 19, 25, 4, 5, 5.4, 4.4, isLod1);
  stampDiamondRiceCake(g, pal, 30, 25, 4, 5, 5.4, 4.4, isLod1);

  // 2. Top tier: 2 diamond-cut rice cakes neatly stacked across the center (gy = 9..13)
  stampDiamondRiceCake(g, pal, 21, 20, 9, 5, 5.2, 4.2, isLod1);
  stampDiamondRiceCake(g, pal, 29, 21, 9, 5, 5.2, 4.2, isLod1);

  // 3. Scattered loose golden osmanthus blossoms on the bamboo leaf (LOD0)
  if (!isLod1) {
    const petals = [
      [11, 22], [13, 27], [36, 19], [34, 29], [25, 11], [23, 30],
    ];
    for (const [px, pz] of petals) {
      setSafe(g, px, 4, pz, pal.osmanthusBright(px, 4, pz), 'glazed_ceramic');
    }
  }

  // 4. Tiny matching celadon dipping cup of osmanthus honey syrup (x = 43, z = 14, gy = 3..6)
  const cx = 43;
  const cz = 14;
  for (let y = 3; y <= 6; y += 1) {
    const rOut = y === 3 ? 3.2 : (y === 4 ? 3.9 : 4.2);
    const rIn = y === 3 ? -1 : rOut - 1.1;
    const span = Math.ceil(rOut);
    for (let dz = -span; dz <= span; dz += 1) {
      for (let dx = -span; dx <= span; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r > rOut) continue;
        const x = cx + dx;
        const z = cz + dz;
        if (r >= rIn) {
          setSafe(g, x, y, z, y === 6 ? pal.kilnRim(x, y, z) : pal.celadonBase(x, y, z), 'glazed_ceramic');
        } else if (y <= 5) {
          const isBlossom = y === 5 && hash3(x, y, z) > 0.78;
          setSafe(
            g,
            x,
            y,
            z,
            isBlossom ? pal.osmanthusBright(x, y, z) : pal.syrupBright(x, y, z),
            isBlossom ? 'glazed_ceramic' : 'translucent_crystal',
          );
        }
      }
    }
  }

  // 5. Two slender carved wooden tea picks resting parallel on the front-right platter (gy = 3..4)
  const picks = [
    { x0: 36, z0: 27 },
    { x0: 37, z0: 30 },
  ];
  for (const pk of picks) {
    for (let i = 0; i <= 11; i += 1) {
      const x = pk.x0 + i;
      const z = pk.z0;
      const isFinial = i >= 10;
      const col = isFinial ? pal.pickDark(x, 3, z) : pal.pickWood(x, 3, z);
      setSafe(g, x, 3, z, col, 'matte_voxel');
      if (isFinial) {
        setSafe(g, x, 4, z, pal.pickLight(x, 4, z), 'matte_voxel');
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
  const isLod1 = lodLevel >= 1;
  const g = grid(GRID_W, GRID_H, GRID_D, VS);

  const pal = {
    celadonBase: paint('glaze', 0xc2d9c5),
    celadonLight: paint('glaze', 0xd9ebd9),
    celadonShadow: paint('glaze', 0x9ab59e),
    kilnRim: paint('glaze', 0x6e5440),

    bambooDark: paint('silk', 0x246932),
    bambooLight: paint('silk', 0x3b8c47),
    bambooVein: paint('silk', 0x6db368),

    cakeSnow: paint('plaster', 0xfaf8f0),
    cakeWarmWhite: paint('plaster', 0xedeae0),
    cakeSoft: paint('plaster', 0xdcd7ca),

    syrupAmber: paint('glaze', 0xd98c1c),
    syrupBright: paint('glaze', 0xf2b938),
    osmanthusBright: paint('glaze', 0xfad02c),
    osmanthusGold: paint('glaze', 0xe09614),

    pickWood: paint('timber', 0x8c5a32),
    pickLight: paint('timber', 0xb37c4d),
    pickDark: paint('timber', 0x59361b),
  };

  // 1. Pale celadon-glazed rectangular ceramic tea platter grounded at gy = 0
  buildCeladonTeaPlatter(g, pal, isLod1);

  // 2. Dark-green bamboo leaf liner
  buildBambooLeafLiner(g, pal, isLod1);

  // 3. Stacked diamond-cut osmanthus rice cakes, tiny honey cup & wooden tea picks
  buildCakesCupAndTeaPicks(g, pal, isLod1);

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
  min: Object.freeze({ x: -0.138, y: 0, z: -0.090 }),
  max: Object.freeze({ x: 0.138, y: 0.084, z: 0.090 }),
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
  name: '桂花蒸米糕',
  nameEn: 'Osmanthus Steamed Rice Cakes',
  lore: '淡青釉铁口长方瓷茶盘中斜铺深绿鲜竹叶，整齐叠放菱形切块雪白蒸米糕，顶淋晶莹琥珀桂花蜜糖浆与金黄桂花碎，盘角配小巧青瓷蜜盏与两根雕木茶签。',
  category: 'small_prop',
  domain: 'culinary_tableware',
  craftTier: MASTER,
  tags: Object.freeze(['culinary', 'tableware', 'rice_cake', 'osmanthus', 'dessert', 'celadon']),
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
    maxVertices: 36000,
    declaredVertices: 16000,
    maxDrawCalls: 3,
    declaredDrawCalls: 3,
    sharedMaterialKeys: Object.freeze(['glazed_ceramic', 'matte_voxel', 'translucent_crystal']),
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
