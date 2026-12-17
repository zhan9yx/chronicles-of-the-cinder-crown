/**
 * @file src/content/packs/culinary_tableware/tavern_feasts_brewing_crafts/p4d_honey_almond_sponge_cake.js
 * Session 5 Phase 4 - Wave P4F27 (Honey Almond Sponge Cake).
 *
 * Implements the V3.2 Mastercraft culinary tableware prop
 * `c7_tav_honey_almond_sponge_cake` (`pack_c7_tavern_feasts_brewing_crafts`):
 * - Scalloped cream porcelain pedestal cake plate with gilded rim trim
 *   (`glazed_ceramic` + `metallic_forged`), grounded strictly flush at y = 0
 *   across both LOD0 and LOD1.
 * - Golden airy double-layer honey sponge cake (`matte_voxel`) layered with
 *   creamy mascarpone filling, drizzled with glossy amber honey glaze and
 *   side drips (`translucent_crystal` + `glazed_ceramic`), studded with
 *   toasted pale almond slivers and piped whipped cream rosettes.
 * - One neat triangular slice cut and angled beside the cake next to a forged
 *   brass dessert fork (`metallic_forged`).
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { grid, paint, lathe, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c7_tav_honey_almond_sponge_cake';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c7_tavern_feasts_brewing_crafts';
export const VOXEL_SIZE = 0.006;

const VS = VOXEL_SIZE;
const GRID_W = 54;
const GRID_H = 34;
const GRID_D = 54;
const CX = 27;
const CZ = 27;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '蜂蜜杏仁海绵蛋糕',
  nameEn: 'Honey Almond Sponge Cake',
  category: 'small_prop',
  subCategory: 'culinary_tavern_dessert',
  voxelSizeMeters: VOXEL_SIZE,
  thermal: Object.freeze({ state: 'ambient', foodSurfaceY: 0.132 }),
  serving: Object.freeze({ portions: 8, style: 'pedestal_sponge_cake' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['tavern', 'dessert', 'cake', 'honey', 'almond', 'pedestal_plate', 'small_prop']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.27, 0.17, 0.27]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.27, 0.17, 0.27]),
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
 * Builds the scalloped cream porcelain pedestal cake plate grounded strictly
 * flush at gy = 0..8 across both LOD0 and LOD1.
 */
function buildScallopedPedestalPlate(g, pal, isLod1) {
  // Pedestal base foot & turned baluster stem (`gy = 0..6`)
  lathe(
    g,
    CX,
    CZ,
    [
      [0, 10.6],
      [1, 9.6],
      [2, 6.2],
      [3, 4.9],
      [4, 4.6],
      [5, 5.6],
      [6, 9.2],
    ],
    pal.porcelainCream,
    'glazed_ceramic',
  );

  // Wide scalloped platter top (`gy = 7..8`) with delicate gilded rim accent
  for (let dz = -22; dz <= 22; dz += 1) {
    for (let dx = -22; dx <= 22; dx += 1) {
      const r = Math.hypot(dx, dz);
      const theta = Math.atan2(dz, dx);
      const scallop = 0.85 * Math.cos(18 * theta);
      const rEdge = 20.2 + scallop;
      if (r > rEdge) continue;
      const x = CX + dx;
      const z = CZ + dz;
      if (!inBounds(x, 8, z)) continue;

      g.set(x, 7, z, pal.porcelainCream(x, 7, z), 'glazed_ceramic');
      if (r <= 18.8) {
        g.set(x, 8, z, pal.porcelainWarm(x, 8, z), 'glazed_ceramic');
      } else {
        const isGoldBead = !isLod1 && r >= rEdge - 0.85;
        g.set(
          x,
          8,
          z,
          isGoldBead ? pal.brassGold(x, 8, z) : pal.porcelainCream(x, 8, z),
          isGoldBead ? 'metallic_forged' : 'glazed_ceramic',
        );
      }
    }
  }
}

/**
 * Helper to paint a single voxel of the double-layer honey almond sponge cake
 * given local cake coordinates (dx, dz, layerY in 0..13) and whether it sits
 * on an exposed outer rim or cut face.
 */
function setCakeVoxel(g, pal, isLod1, x, y, z, r, rMax, theta, layerY) {
  if (!inBounds(x, y, z)) return;

  // Creamy honey-mascarpone center filling band (layerY = 5..6)
  if (layerY === 5 || layerY === 6) {
    g.set(x, y, z, pal.creamFilling(x, y, z), 'glazed_ceramic');
    return;
  }

  // Glossy amber honey glaze cap on top (layerY = 12..13)
  if (layerY >= 12) {
    const isAlmondSliver =
      !isLod1 &&
      layerY === 13 &&
      r < rMax - 1.6 &&
      ((Math.round(x * 13 + z * 29) & 11) === 0);
    if (isAlmondSliver) {
      g.set(x, y, z, pal.almondPale(x, y, z), 'matte_voxel');
    } else if (layerY === 13 && r < rMax - 0.8) {
      g.set(x, y, z, pal.honeyGlazeTop(x, y, z), 'translucent_crystal');
    } else {
      g.set(x, y, z, pal.honeyGlazeAmber(x, y, z), 'glazed_ceramic');
    }
    return;
  }

  // Outer perimeter wall: golden sponge crust with cascading amber honey drips
  if (r >= rMax - 1.25) {
    const dripReach = 11.5 - (Math.sin(theta * 9) * 2.2 + Math.cos(theta * 15) * 1.4 + 2.2);
    if (layerY >= dripReach) {
      g.set(x, y, z, pal.honeyGlazeTop(x, y, z), 'translucent_crystal');
    } else if (!isLod1 && layerY >= 1 && layerY <= 9 && ((Math.round(theta * 20) + layerY * 3) & 7) === 0) {
      g.set(x, y, z, pal.almondToasted(x, y, z), 'matte_voxel');
    } else {
      g.set(x, y, z, pal.spongeCrust(x, y, z), 'matte_voxel');
    }
    return;
  }

  // Airy golden honey sponge crumb interior (visible along cut faces)
  const isCrumbPore = !isLod1 && ((x * 23 + y * 17 + z * 31) & 15) === 0;
  const col = isCrumbPore ? pal.spongePore(x, y, z) : pal.spongeCrumb(x, y, z);
  g.set(x, y, z, col, 'matte_voxel');
}

/**
 * Builds a piped whipped cream rosette crowned with a toasted almond sliver.
 */
function buildCreamRosette(g, pal, rx, ry, rz, isLod1) {
  for (let dy = 0; dy <= 3; dy += 1) {
    const rad = dy === 0 ? 2.1 : dy === 1 ? 1.8 : dy === 2 ? 1.3 : 0.7;
    for (let dz = -2; dz <= 2; dz += 1) {
      for (let dx = -2; dx <= 2; dx += 1) {
        if (Math.hypot(dx, dz) > rad) continue;
        const x = rx + dx;
        const y = ry + dy;
        const z = rz + dz;
        if (!inBounds(x, y, z)) continue;
        const col = dy >= 2 ? pal.whippedLight(x, y, z) : pal.whippedCream(x, y, z);
        g.set(x, y, z, col, 'glazed_ceramic');
      }
    }
  }
  // Tiny toasted almond sliver tucked beside the rosette peak
  if (!isLod1 && inBounds(rx + 1, ry + 3, rz)) {
    g.set(rx + 1, ry + 3, rz, pal.almondPale(rx + 1, ry + 3, rz), 'matte_voxel');
  }
}

/**
 * Builds the golden airy double-layer honey almond sponge cake (`gy = 9..22`)
 * with one 46-degree slice cut out toward (+X, +Z), plus piped whipped cream
 * rosettes and toasted almond slivers on top.
 */
function buildHoneySpongeCake(g, pal, isLod1) {
  const cakeX = CX - 2;
  const cakeZ = CZ - 1;
  const rCake = 13.4;
  const cutStart = 0.08;
  const cutEnd = 0.88;

  for (let layerY = 0; layerY <= 13; layerY += 1) {
    const y = 9 + layerY;
    for (let dz = -14; dz <= 14; dz += 1) {
      for (let dx = -14; dx <= 14; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r > rCake) continue;
        const theta = Math.atan2(dz, dx);
        if (theta >= cutStart && theta <= cutEnd) continue;

        setCakeVoxel(g, pal, isLod1, cakeX + dx, y, cakeZ + dz, r, rCake, theta, layerY);
      }
    }
  }

  // Piped whipped cream rosettes spaced around the top perimeter (skipping cut wedge)
  for (let k = 0; k < 8; k += 1) {
    const ang = -Math.PI + (k + 0.5) * ((Math.PI * 2) / 8);
    if (ang >= cutStart - 0.12 && ang <= cutEnd + 0.12) continue;
    const rx = Math.round(cakeX + Math.cos(ang) * 9.8);
    const rz = Math.round(cakeZ + Math.sin(ang) * 9.8);
    buildCreamRosette(g, pal, rx, 23, rz, isLod1);
  }

  // Central cluster of toasted pale almond slivers fanning on top of the honey glaze
  const slivers = [
    [-2, 0], [-1, 0], [0, 0], [1, 1], [2, 1],
    [0, -2], [1, -1], [-2, 2], [-1, 2], [2, -2],
  ];
  for (const [sdx, sdz] of slivers) {
    const x = cakeX + sdx;
    const z = cakeZ + sdz;
    if (inBounds(x, 23, z)) {
      g.set(x, 23, z, pal.almondPale(x, 23, z), 'matte_voxel');
    }
  }
}

/**
 * Builds the neat triangular cut slice pulled slightly outward and angled on
 * the front-right of the scalloped cake plate (`gy = 9..22`).
 */
function buildCutCakeSlice(g, pal, isLod1) {
  const ox = CX + 3;
  const oz = CZ + 3;
  const rSlice = 11.4;
  const angMin = 0.22;
  const angMax = 0.86;

  for (let layerY = 0; layerY <= 13; layerY += 1) {
    const y = 9 + layerY;
    for (let dz = 0; dz <= 12; dz += 1) {
      for (let dx = 0; dx <= 12; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r < 0.8 || r > rSlice) continue;
        const theta = Math.atan2(dz, dx);
        if (theta < angMin || theta > angMax) continue;

        setCakeVoxel(g, pal, isLod1, ox + dx, y, oz + dz, r, rSlice, theta, layerY);
      }
    }
  }

  // Whipped cream rosette crowning the cut slice
  const midAng = (angMin + angMax) * 0.5;
  const rx = Math.round(ox + Math.cos(midAng) * 8.2);
  const rz = Math.round(oz + Math.sin(midAng) * 8.2);
  buildCreamRosette(g, pal, rx, 23, rz, isLod1);
}

/**
 * Builds the forged brass dessert fork resting along the right edge of the
 * scalloped cake platter beside the cut slice (`gy = 9..10`, `metallic_forged`).
 */
function buildBrassDessertFork(g, pal) {
  const fx0 = CX + 15;
  const fz0 = CZ + 2;
  const yaw = 1.48; // nearly along +Z
  const cosY = Math.cos(yaw);
  const sinY = Math.sin(yaw);

  // Handle (-7..2), neck (3..4), 3 pastry fork tines (5..8)
  for (let s = -7; s <= 8; s += 1) {
    if (s >= 5) {
      for (const tine of [-1, 0, 1]) {
        const x = Math.round(fx0 + s * cosY - tine * sinY);
        const z = Math.round(fz0 + s * sinY + tine * cosY);
        if (inBounds(x, 9, z)) {
          g.set(x, 9, z, pal.brassBright(x, 9, z), 'metallic_forged');
        }
      }
      continue;
    }
    const halfW = s <= -5 ? 1 : s <= 2 ? 0 : 1;
    for (let w = -halfW; w <= halfW; w += 1) {
      const x = Math.round(fx0 + s * cosY - w * sinY);
      const z = Math.round(fz0 + s * sinY + w * cosY);
      if (inBounds(x, 9, z)) {
        g.set(x, 9, z, pal.brassGold(x, 9, z), 'metallic_forged');
      }
      if (s <= -5 && inBounds(x, 10, z)) {
        g.set(x, 10, z, pal.brassBright(x, 10, z), 'metallic_forged');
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
  const isLod1 = lodLevel === 1;
  const g = grid(GRID_W, GRID_H, GRID_D, VS, {
    pivotX: CX,
    pivotY: 0,
    pivotZ: CZ,
    lodStep: isLod1 ? 2 : 1,
  });

  const pal = {
    porcelainCream: paint('glaze', 0xf3ede0),
    porcelainWarm: paint('glaze', 0xe8decb),
    brassGold: paint('metal', 0xc99c3c),
    brassBright: paint('metal', 0xe4bd5c),
    spongeCrumb: paint('plaster', 0xebbd5c),
    spongePore: paint('plaster', 0xd6a140),
    spongeCrust: paint('plaster', 0xc48232),
    creamFilling: paint('glaze', 0xfaf3e3),
    whippedCream: paint('glaze', 0xf7efe0),
    whippedLight: paint('glaze', 0xfffcf5),
    honeyGlazeAmber: paint('glaze', 0xd6841c),
    honeyGlazeTop: paint('glaze', 0xf0ad2e),
    almondPale: paint('plaster', 0xf2e4c6),
    almondToasted: paint('timber', 0xc99a5e),
  };

  // 1. Scalloped cream porcelain pedestal cake plate grounded at gy = 0..8
  buildScallopedPedestalPlate(g, pal, isLod1);

  // 2. Golden airy double-layer honey almond sponge cake
  buildHoneySpongeCake(g, pal, isLod1);

  // 3. Neat cut triangular slice angled beside the cake
  buildCutCakeSlice(g, pal, isLod1);

  // 4. Forged brass dessert fork
  buildBrassDessertFork(g, pal);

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
  min: Object.freeze({ x: -0.130, y: 0, z: -0.130 }),
  max: Object.freeze({ x: 0.130, y: 0.165, z: 0.130 }),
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
  name: '蜂蜜杏仁海绵蛋糕',
  nameEn: 'Honey Almond Sponge Cake',
  lore: '花边金沿奶油白瓷高脚蛋糕盘上端放着金黄松软的双层蜂蜜海绵蛋糕，夹层抹满绵密奶油，顶面淋满晶莹琥珀蜂蜜糖浆并沿边缘垂落，撒满烤淡杏仁片与裱花鲜奶油卷，切出一块三角蛋糕斜置盘侧，旁配锻造黄铜甜品叉。',
  category: 'small_prop',
  domain: 'culinary_tableware',
  craftTier: MASTER,
  tags: Object.freeze(['culinary', 'tableware', 'tavern', 'dessert', 'cake', 'honey', 'almond', 'feast']),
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
    declaredVertices: 26000,
    maxDrawCalls: 4,
    declaredDrawCalls: 4,
    sharedMaterialKeys: Object.freeze(['matte_voxel', 'glazed_ceramic', 'metallic_forged', 'translucent_crystal']),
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
