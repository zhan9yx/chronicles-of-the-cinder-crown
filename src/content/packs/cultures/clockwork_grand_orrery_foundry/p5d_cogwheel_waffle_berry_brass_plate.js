/**
 * @file src/content/packs/cultures/clockwork_grand_orrery_foundry/p5d_cogwheel_waffle_berry_brass_plate.js
 * Session 5 Phase 5 - Wave P5F06 (Copper-Plated Cogwheel Waffles with Forest-Berry Compote).
 *
 * Implements the V3.2 Mastercraft culinary tableware prop
 * `c4_cw_dish_cogwheel_waffle_berry_brass_plate`
 * (`pack_c4_culture_clockwork_grand_orrery_foundry`):
 * - Hammered copper-plated shallow dessert plate with brass rim rivets and
 *   engraved degree tick marks, grounded strictly flush at y = 0 across both
 *   LOD0 and LOD1 (`metallic_forged`).
 * - Two stacked golden-brown butter waffles molded in an octagonal stepped
 *   cogwheel iron with 12 crisp perimeter gear teeth and deep waffle pockets
 *   (`matte_organic`).
 * - Generous pour of glossy simmered raspberry-and-blueberry forest compote
 *   (`glazed_ceramic`) with glistening berry syrup sheen (`translucent_crystal`),
 *   crowned with a swirled clotted-cream rosette, whole forest blueberries,
 *   ruby raspberries, and fresh mint leaves, paired with a small brass pastry fork.
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { grid, paint, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c4_cw_dish_cogwheel_waffle_berry_brass_plate';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c4_culture_clockwork_grand_orrery_foundry';
export const VOXEL_SIZE = 0.006;

const VS = VOXEL_SIZE;
const GRID_W = 62;
const GRID_H = 30;
const GRID_D = 62;
const CX = 31;
const CZ = 31;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '红铜托盘齿轮华夫饼配浆果果酱',
  nameEn: 'Copper-Plated Cogwheel Waffles with Forest-Berry Compote',
  category: 'dish_tableware',
  subCategory: 'culinary_clockwork_pastry',
  voxelSizeMeters: VOXEL_SIZE,
  thermal: Object.freeze({ state: 'warm_fresh_baked', foodSurfaceY: 0.088 }),
  serving: Object.freeze({ portions: 1, style: 'copper_plate_cogwheel_waffle' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['waffle', 'cogwheel', 'berries', 'copper_plate', 'pastry', 'dish_tableware']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.32, 0.12, 0.32]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.32, 0.12, 0.32]),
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
 * 1. Builds the hammered copper-plated shallow dessert plate with brass rim
 * rivets and engraved orrery degree marks, grounded strictly flush at gy = 0..4.
 */
function buildCopperDessertPlate(g, pal) {
  // Grounded foot ring at gy = 0..1
  for (let dx = -19; dx <= 19; dx++) {
    for (let dz = -19; dz <= 19; dz++) {
      const r = Math.hypot(dx, dz);
      if (r > 18.2) continue;
      const x = CX + dx;
      const z = CZ + dz;
      g.set(x, 0, z, r >= 15.8 ? pal.copperDeep : pal.copperDark, 'metallic_forged');
      g.set(x, 1, z, pal.copperMid, 'metallic_forged');
    }
  }

  // Shallow flared copper plate basin & riveted brass lip (gy = 2..4)
  for (let y = 2; y <= 4; y++) {
    const outerR = y === 2 ? 21.5 : (y === 3 ? 23.6 : 24.4);
    const innerR = y === 2 ? 0 : (y === 3 ? 19.6 : 21.8);

    for (let dx = -25; dx <= 25; dx++) {
      for (let dz = -25; dz <= 25; dz++) {
        const r = Math.hypot(dx, dz);
        if (r > outerR) continue;
        const x = CX + dx;
        const z = CZ + dz;
        if (!inBounds(x, y, z)) continue;

        if (r >= innerR) {
          const angle = Math.atan2(dz, dx);
          // 24 subtle engraved orrery degree tick marks along the copper rim
          const isTick = Math.abs(Math.sin(angle * 12)) < 0.14 && r >= outerR - 2.2;
          const isBrassLip = y === 4 && r >= outerR - 1.4;
          let col = pal.copperMid;
          if (isBrassLip) {
            col = (x + z) % 2 === 0 ? pal.brassBright : pal.brassMid;
          } else if (isTick) {
            col = pal.copperDark;
          } else if (y === 2) {
            col = (Math.floor(r) % 3 === 0) ? pal.copperBright : pal.copperMid;
          } else {
            col = pal.copperBright;
          }
          g.set(x, y, z, col, 'metallic_forged');
        }
      }
    }
  }

  // Eight tiny raised brass rivets evenly spaced around the plate rim
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
    const rx = Math.round(CX + Math.cos(a) * 23.0);
    const rz = Math.round(CZ + Math.sin(a) * 23.0);
    if (inBounds(rx, 5, rz)) {
      g.set(rx, 5, rz, pal.brassBright, 'metallic_forged');
    }
  }
}

/**
 * Helper to build a single cogwheel-molded golden butter waffle layer with
 * 12 crisp perimeter gear teeth, raised outer rim, and recessed waffle pockets.
 */
function buildCogwheelWaffleLayer(g, pal, cx0, cz0, yBase, height, baseR, toothR, angleOffset) {
  const maxR = Math.ceil(toothR + 1);
  for (let dx = -maxR; dx <= maxR; dx++) {
    for (let dz = -maxR; dz <= maxR; dz++) {
      const r = Math.hypot(dx, dz);
      const angle = Math.atan2(dz, dx) + angleOffset;
      // 12 crisp square-shoulder gear teeth around the perimeter
      const toothWave = Math.cos(angle * 12);
      const isTooth = toothWave > 0.12;
      const limitR = isTooth ? toothR : baseR;
      if (r > limitR) continue;

      const x = cx0 + dx;
      const z = cz0 + dz;

      // Waffle iron grid ribs vs recessed pockets on the top layer
      const onGridRib = (Math.abs(dx) % 3 === 0) || (Math.abs(dz) % 3 === 0);
      const isOuterGearRing = r >= baseR - 1.6;
      const isCenterHub = r <= 2.4;

      for (let dy = 0; dy < height; dy++) {
        const y = yBase + dy;
        if (!inBounds(x, y, z)) continue;

        const isTop = dy === height - 1;
        // Carve crisp waffle grid pockets on the top face (skip top voxel inside pocket cells)
        if (isTop && !isOuterGearRing && !isCenterHub && !onGridRib) {
          continue;
        }

        const hash = ((x * 19 + y * 13 + z * 23) >>> 0) % 9;
        let col = pal.waffleGold;
        if (isOuterGearRing && isTop) {
          col = isTooth ? pal.waffleCrispEdge : pal.waffleToast;
        } else if (isTop) {
          col = hash <= 2 ? pal.waffleToast : pal.waffleGoldLight;
        } else if (dy === height - 2 && !isOuterGearRing && !onGridRib) {
          // Slightly toasted warm waffle pocket floor
          col = pal.wafflePocket;
        } else {
          col = hash % 3 === 0 ? pal.waffleCrumb : pal.waffleGold;
        }
        g.set(x, y, z, col, 'matte_organic');
      }
    }
  }
}

/**
 * 2. Builds two stacked octagonal stepped cogwheel butter waffles (bottom large
 * gear + slightly offset smaller stepped upper gear) with berry compote cascades,
 * swirled clotted cream rosette, whole forest berries, and fresh mint leaves.
 */
function buildCogwheelWafflesAndToppings(g, pal) {
  // Bottom primary cogwheel waffle (gy = 3..6)
  buildCogwheelWaffleLayer(g, pal, CX - 1, CZ, 3, 4, 13.5, 16.2, 0.0);

  // Upper stepped smaller cogwheel waffle slightly offset for artisan plating (gy = 7..10)
  buildCogwheelWaffleLayer(g, pal, CX - 2, CZ - 1, 7, 4, 10.2, 12.6, Math.PI / 12);

  // Glossy simmered raspberry-blueberry forest compote cascading across the waffles & plate
  for (let dx = -16; dx <= 16; dx++) {
    for (let dz = -16; dz <= 16; dz++) {
      const r = Math.hypot(dx + 1, dz + 0.5);
      const angle = Math.atan2(dz, dx);
      // Organic 5-lobed sauce cascade reaching toward the gear teeth
      const dripReach = 9.2 + Math.sin(angle * 5 + 0.6) * 3.8 + Math.cos(angle * 3 - 0.4) * 2.2;
      if (r > dripReach) continue;

      const x = CX + dx;
      const z = CZ + dz;
      const hash = ((x * 29 + z * 17) >>> 0) % 11;

      if (r <= 8.5) {
        // Thick ruby-violet compote pooling on top of the upper waffle (gy = 10..11)
        const sy = r <= 6.2 ? 11 : 10;
        if (inBounds(x, sy, z)) {
          const mat = hash === 0 ? 'translucent_crystal' : 'glazed_ceramic';
          const col = hash <= 2 ? pal.compoteBright : (hash <= 6 ? pal.compoteRuby : pal.compoteDeep);
          g.set(x, sy, z, col, mat);
        }
      } else if (r <= 13.2 && Math.sin(angle * 5 + 0.6) > 0.15) {
        // Sauce drips cascading onto the lower cogwheel waffle (gy = 6..7)
        if (inBounds(x, 7, z)) {
          g.set(x, 7, z, hash % 2 === 0 ? pal.compoteRuby : pal.compoteDeep, 'glazed_ceramic');
        }
        if (inBounds(x, 6, z) && hash <= 4) {
          g.set(x, 6, z, pal.compoteDeep, 'glazed_ceramic');
        }
      } else if (r > 13.2 && r <= 17.5 && Math.sin(angle * 5 + 0.6) > 0.55) {
        // Small ruby compote drizzle pools on the copper plate surface (gy = 3)
        if (inBounds(x, 3, z)) {
          const mat = hash <= 3 ? 'translucent_crystal' : 'glazed_ceramic';
          g.set(x, 3, z, hash % 2 === 0 ? pal.compoteBright : pal.compoteRuby, mat);
        }
      }
    }
  }

  // Swirled ivory clotted-cream rosette crowning the center of the upper waffle (gy = 11..16)
  const crX = CX - 2;
  const crZ = CZ - 1;
  for (let dy = 0; dy <= 5; dy++) {
    const t = dy / 5;
    const rad = 5.2 * (1 - t * 0.78);
    const swirlShiftX = Math.cos(dy * 1.1) * 0.45;
    const swirlShiftZ = Math.sin(dy * 1.1) * 0.45;
    for (let dx = -6; dx <= 6; dx++) {
      for (let dz = -6; dz <= 6; dz++) {
        const a = Math.atan2(dz, dx);
        const flutedR = rad + Math.cos(a * 6 + dy * 0.8) * 0.45;
        if (Math.hypot(dx - swirlShiftX, dz - swirlShiftZ) > flutedR) continue;
        const x = crX + dx;
        const y = 11 + dy;
        const z = crZ + dz;
        if (!inBounds(x, y, z)) continue;
        const col = dy >= 4 ? pal.creamHighlight : ((dx + dz + dy) % 3 === 0 ? pal.creamWarm : pal.creamIvory);
        g.set(x, y, z, col, 'matte_organic');
      }
    }
  }

  // Plump whole forest blueberries nestled around the cream and lower waffle rim
  const blueberries = [
    [CX + 3, 12, CZ - 2],
    [CX - 6, 12, CZ + 2],
    [CX - 1, 12, CZ + 4],
    [CX + 6, 8, CZ + 5],
    [CX - 10, 8, CZ - 4],
    [CX + 8, 8, CZ - 5],
  ];
  for (const [bx, by, bz] of blueberries) {
    for (let dx = -1; dx <= 1; dx++) {
      for (let dy = 0; dy <= 1; dy++) {
        for (let dz = -1; dz <= 1; dz++) {
          if (Math.abs(dx) + Math.abs(dz) === 2) continue;
          const x = bx + dx;
          const y = by + dy;
          const z = bz + dz;
          if (!inBounds(x, y, z)) continue;
          g.set(x, y, z, dy === 1 ? pal.blueberryBloom : pal.blueberryDark, 'matte_organic');
        }
      }
    }
  }

  // Plump ruby raspberries paired beside the blueberries
  const raspberries = [
    [CX - 5, 12, CZ - 5],
    [CX + 2, 12, CZ + 2],
    [CX - 8, 8, CZ + 6],
    [CX + 9, 8, CZ + 1],
  ];
  for (const [rx0, ry0, rz0] of raspberries) {
    for (let dx = -1; dx <= 1; dx++) {
      for (let dy = 0; dy <= 2; dy++) {
        for (let dz = -1; dz <= 1; dz++) {
          if (dy === 2 && (Math.abs(dx) + Math.abs(dz) > 0)) continue;
          if (Math.abs(dx) === 1 && Math.abs(dz) === 1) continue;
          const x = rx0 + dx;
          const y = ry0 + dy;
          const z = rz0 + dz;
          if (!inBounds(x, y, z)) continue;
          const col = (dx + dy + dz) % 2 === 0 ? pal.raspberryBright : pal.raspberryDeep;
          g.set(x, y, z, col, 'matte_organic');
        }
      }
    }
  }

  // Two crisp fresh mint leaves tucked beside the clotted-cream rosette
  const mintLeaves = [
    { x: CX + 1, y: 15, z: CZ - 4, dxDir: 1, dzDir: -1 },
    { x: CX - 6, y: 14, z: CZ - 2, dxDir: -1, dzDir: 1 },
  ];
  for (const ml of mintLeaves) {
    for (let s = 0; s <= 4; s++) {
      const x = ml.x + ml.dxDir * s;
      const z = ml.z + ml.dzDir * Math.round(s * 0.6);
      const y = ml.y + (s >= 2 && s <= 3 ? 1 : 0);
      if (inBounds(x, y, z)) g.set(x, y, z, s % 2 === 0 ? pal.mintBright : pal.mintDeep, 'matte_organic');
      if (s >= 1 && s <= 3) {
        if (inBounds(x, y, z + 1)) g.set(x, y, z + 1, pal.mintMid, 'matte_organic');
        if (inBounds(x + 1, y, z)) g.set(x + 1, y, z, pal.mintBright, 'matte_organic');
      }
    }
  }
}

/**
 * 3. Places a slender forged brass clockwork-finial pastry fork resting along
 * the right rim of the copper plate (`dx = +18..+22`, `gy = 4..6`).
 */
function buildBrassPastryFork(g, pal) {
  const fx = CX + 19;
  for (let dz = -11; dz <= 10; dz++) {
    const z = CZ + dz;
    // Slight arc following the plate slope
    const y = Math.abs(dz) > 7 ? 5 : 4;
    if (dz <= -8) {
      // Gear-ring finial handle end
      g.set(fx, y, z, pal.brassBright, 'metallic_forged');
      if (dz === -10 || dz === -9) {
        g.set(fx - 1, y, z, pal.brassMid, 'metallic_forged');
        g.set(fx + 1, y, z, pal.brassMid, 'metallic_forged');
      }
    } else if (dz <= 4) {
      // Slender brass stem
      g.set(fx, y, z, dz % 2 === 0 ? pal.brassBright : pal.brassMid, 'metallic_forged');
      if (dz === 4) {
        g.set(fx - 1, y, z, pal.brassMid, 'metallic_forged');
        g.set(fx + 1, y, z, pal.brassMid, 'metallic_forged');
      }
    } else {
      // Three delicate pastry fork tines
      const tineY = dz >= 8 ? 6 : 5;
      g.set(fx - 1, tineY, z, pal.brassBright, 'metallic_forged');
      g.set(fx, tineY, z, pal.brassMid, 'metallic_forged');
      g.set(fx + 1, tineY, z, pal.brassBright, 'metallic_forged');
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
  const rawSet = g.set.bind(g);
  g.set = (x, y, z, color, ...rest) => rawSet(x, y, z, typeof color === 'function' ? color(x, y, z) : color, ...rest);

  const pal = {
    // Hammered copper plate & brass rivets/fork
    copperDark: paint('metal', 0x7c3e24),
    copperDeep: paint('metal', 0x994e2d),
    copperMid: paint('metal', 0xb8653b),
    copperBright: paint('metal', 0xd67f52),
    brassMid: paint('metal', 0xc7983e),
    brassBright: paint('metal', 0xe5bc62),
    // Golden-brown cogwheel butter waffles
    waffleGold: paint('timber', 0xc98b3a),
    waffleGoldLight: paint('timber', 0xdca24e),
    waffleToast: paint('timber', 0xa66724),
    waffleCrispEdge: paint('timber', 0x874c18),
    wafflePocket: paint('timber', 0x9c5e20),
    waffleCrumb: paint('plaster', 0xe6c37a),
    // Simmered forest-berry compote (glazed_ceramic & translucent_crystal)
    compoteDeep: paint('glaze', 0x5c1028),
    compoteRuby: paint('glaze', 0x8f1c3a),
    compoteBright: paint('glaze', 0xc22b4d),
    // Clotted cream rosette
    creamIvory: paint('plaster', 0xf6f0e2),
    creamWarm: paint('plaster', 0xe8ddc6),
    creamHighlight: paint('plaster', 0xfcf9f0),
    // Forest berries & fresh mint leaves
    blueberryDark: paint('silk', 0x262a58),
    blueberryBloom: paint('silk', 0x4b558f),
    raspberryDeep: paint('silk', 0x9e1836),
    raspberryBright: paint('silk', 0xd42c4c),
    mintDeep: paint('silk', 0x2d6b34),
    mintMid: paint('silk', 0x428f44),
    mintBright: paint('silk', 0x62b35a),
  };

  // 1. Hammered copper-plated dessert plate grounded strictly at gy = 0..4
  buildCopperDessertPlate(g, pal);

  // 2. Stacked cogwheel butter waffles, forest-berry compote, cream rosette & berries
  buildCogwheelWafflesAndToppings(g, pal);

  // 3. Slender forged brass pastry fork resting on the right rim
  buildBrassPastryFork(g, pal);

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
  min: Object.freeze({ x: -0.155, y: 0, z: -0.155 }),
  max: Object.freeze({ x: 0.155, y: 0.115, z: 0.155 }),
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
  name: '红铜托盘齿轮华夫饼配浆果果酱',
  nameEn: 'Copper-Plated Cogwheel Waffles with Forest-Berry Compote',
  lore: '大天象仪馆午后观星讲席供应的招牌茶点，以定制八角阶梯齿轮铸铁模具烘出外脆内软的黄油华夫饼，盛于红铜浅盘并浇淋熬煮树莓蓝莓果酱与凝脂奶油。',
  category: 'dish_tableware',
  domain: 'cultures',
  craftTier: MASTER,
  tags: Object.freeze(['culinary', 'tableware', 'waffle', 'cogwheel', 'berries', 'clockwork_foundry']),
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
    sharedMaterialKeys: Object.freeze(['metallic_forged', 'matte_organic', 'glazed_ceramic', 'translucent_crystal']),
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
