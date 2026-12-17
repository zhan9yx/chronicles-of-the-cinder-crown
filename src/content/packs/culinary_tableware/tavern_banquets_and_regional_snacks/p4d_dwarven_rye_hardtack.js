/**
 * @file src/content/packs/culinary_tableware/tavern_banquets_and_regional_snacks/p4d_dwarven_rye_hardtack.js
 * Session 5 Phase 4 (Wave P4F13 / Seat neon03) standalone Culinary V3.2 module:
 * `c11_snk_dwarven_rye_hardtack` (pack_c11_tavern_banquets_and_regional_snacks).
 *
 * Sculpted Dwarven Rye Hardtack (`矮人黑麦干粮饼盘` / `Dwarven Rye Hardtack`):
 * - Heavy dark-oak trencher board reinforced with forged iron corner straps
 *   and hammered rivets (`metallic_forged` + `matte_voxel`), grounded flush at
 *   y = 0 across both LOD0 and LOD1.
 * - Four neatly stacked dark-brown rye hardtack biscuits stamped with docking
 *   pin-holes and geometric dwarven diamond embossing, paired with an aged
 *   hard cheese wedge, a miniature glazed stoneware malt-syrup cup filled with
 *   amber translucent syrup (`glazed_ceramic` + `translucent_crystal`), and a
 *   short-handled forged iron table knife (`metallic_forged`).
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { grid, paint, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c11_snk_dwarven_rye_hardtack';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c11_tavern_banquets_and_regional_snacks';
export const VOXEL_SIZE = 0.006;

const VS = VOXEL_SIZE;
const GRID_W = 54;
const GRID_H = 18;
const GRID_D = 44;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '矮人黑麦干粮饼盘',
  nameEn: 'Dwarven Rye Hardtack',
  category: 'small_prop',
  subCategory: 'culinary_rations',
  voxelSizeMeters: VOXEL_SIZE,
  thermal: Object.freeze({ state: 'ambient', foodSurfaceY: 0.066 }),
  serving: Object.freeze({ portions: 4, style: 'trencher_board' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['rations', 'hardtack', 'board', 'snack', 'small_prop']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.32, 0.10, 0.26]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.32, 0.10, 0.26]),
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([]),
});

export const kineticParts = Object.freeze([]);

/**
 * Stamps the heavy dark-oak dwarven cutting board with forged iron corner
 * straps and hammered rivets grounded strictly flat at gy = 0..2.
 */
function buildOakTrencherBoard(g, pal, isLod1) {
  // Main rectangular dark oak plank (x = 6..49, z = 6..37, gy = 0..2)
  for (let z = 6; z <= 37; z += 1) {
    for (let x = 6; x <= 49; x += 1) {
      // Chamfer the 4 outer corners cleanly
      const cornerDist = Math.min(x - 6, 49 - x) + Math.min(z - 6, 37 - z);
      if (cornerDist < 2) continue;

      const isEdge = x <= 7 || x >= 48 || z <= 7 || z >= 36;
      const isCornerIron = (x <= 10 || x >= 45) && (z <= 10 || z >= 33) && isEdge;
      const isRivet = (x === 9 || x === 46) && (z === 9 || z === 34);

      for (let y = 0; y <= 2; y += 1) {
        if (isCornerIron) {
          g.set(x, y, z, pal.ironBand(x, y, z), 'metallic_forged');
        } else {
          const woodCol = y === 0 ? pal.oakDeep(x, y, z) : (isEdge ? pal.oakEdge(x, y, z) : pal.oakMain(x, y, z));
          g.set(x, y, z, woodCol, 'matte_voxel');
        }
      }
      if (isRivet) {
        g.set(x, 2, z, pal.ironRivet(x, 2, z), 'metallic_forged');
        if (!isLod1) g.set(x, 3, z, pal.ironRivet(x, 3, z), 'metallic_forged');
      }
    }
  }

  // Carved handle tab protruding on -X with iron hanging ring slot (x = 1..5, z = 18..25)
  for (let z = 18; z <= 25; z += 1) {
    for (let x = 1; x <= 5; x += 1) {
      if (x === 1 && (z === 18 || z === 25)) continue;
      if (x === 3 && z >= 21 && z <= 22) continue; // Hanging hole
      for (let y = 0; y <= 2; y += 1) {
        g.set(x, y, z, y === 0 ? pal.oakDeep(x, y, z) : pal.oakEdge(x, y, z), 'matte_voxel');
      }
    }
  }
}

/**
 * Sculpts a single thick square dwarven rye hardtack biscuit with baked docking
 * pin-holes and geometric dwarven diamond embossing on top.
 */
function stampHardtackBiscuit(g, cx, cz, yBase, halfW, halfD, pal, isLod1) {
  for (let dz = -halfD; dz <= halfD; dz += 1) {
    for (let dx = -halfW; dx <= halfW; dx += 1) {
      // Slightly chamfered biscuit corners
      if (Math.abs(dx) === halfW && Math.abs(dz) === halfD) continue;
      const x = cx + dx;
      const z = cz + dz;
      const isCrust = Math.abs(dx) >= halfW - 1 || Math.abs(dz) >= halfD - 1;

      // Solid lower & mid rye crumb layers (yBase .. yBase + 1)
      g.set(x, yBase, z, pal.ryeDeep(x, yBase, z), 'matte_voxel');
      g.set(x, yBase + 1, z, isCrust ? pal.ryeCrust(x, yBase + 1, z) : pal.ryeMid(x, yBase + 1, z), 'matte_voxel');

      // Top stamped crust layer (yBase + 2) with docking holes & dwarven geometric diamond ridge
      const isDockHole = (Math.abs(dx) === 3 || dx === 0) && (Math.abs(dz) === 3 || dz === 0) && !(dx === 0 && dz === 0);
      if (isDockHole) {
        // Recessed dark docking pin-hole
        g.set(x, yBase + 1, z, pal.ryeDeep(x, yBase + 1, z), 'matte_voxel');
        continue;
      }

      const manhattan = Math.abs(dx) + Math.abs(dz);
      const isDwarvenStamp = !isLod1 && (manhattan === 2 || manhattan === 5) && !isCrust;
      const topCol = isCrust
        ? pal.ryeCrust(x, yBase + 2, z)
        : (isDwarvenStamp ? pal.ryeStamp(x, yBase + 2, z) : pal.ryeTop(x, yBase + 2, z));
      g.set(x, yBase + 2, z, topCol, 'matte_voxel');
    }
  }
}

/**
 * Arranges four neatly stacked dwarven rye hardtack biscuits on the oak board.
 */
function buildHardtackStack(g, pal, isLod1) {
  // Bottom layer: two biscuits side-by-side (gy = 3..5)
  stampHardtackBiscuit(g, 15, 16, 3, 5, 5, pal, isLod1);
  stampHardtackBiscuit(g, 24, 24, 3, 5, 5, pal, isLod1);
  // Middle layer: third biscuit bridging cleanly atop (gy = 6..8)
  stampHardtackBiscuit(g, 18, 19, 6, 5, 5, pal, isLod1);
  // Top layer: fourth biscuit perched neatly offset with clear embossed pattern (gy = 9..11)
  stampHardtackBiscuit(g, 16, 17, 9, 5, 5, pal, isLod1);
}

/**
 * Sculpts an aged alpine hard cheese wedge and a square salted butter pat.
 */
function buildCheeseAndButter(g, pal) {
  // Triangular aged hard cheese wedge (x = 31..43, z = 9..19, gy = 3..8)
  for (let dx = 0; dx <= 11; dx += 1) {
    const t = dx / 11;
    const zSpan = Math.round(1 + t * 8);
    const maxY = Math.round(5 + t * 3);
    for (let dz = 0; dz <= zSpan; dz += 1) {
      const gx = 31 + dx;
      const gz = 10 + dz;
      for (let y = 3; y <= maxY; y += 1) {
        const isRind = dx >= 10 || y === maxY && dz === zSpan;
        g.set(gx, y, gz, isRind ? pal.cheeseRind(gx, y, gz) : pal.cheeseCore(gx, y, gz), 'matte_voxel');
      }
    }
  }

  // Crisp salted butter pat beside the cheese (x = 25..29, z = 10..14, gy = 3..5)
  for (let y = 3; y <= 5; y += 1) {
    for (let z = 10; z <= 14; z += 1) {
      for (let x = 25; x <= 29; x += 1) {
        g.set(x, y, z, y === 5 ? pal.butterBright(x, y, z) : pal.butterWarm(x, y, z), 'matte_voxel');
      }
    }
  }
}

/**
 * Sculpts a squat glazed dwarven stoneware dipping cup filled with glossy
 * amber-brown translucent malt syrup (`glazed_ceramic` + `translucent_crystal`).
 */
function buildMaltSyrupCup(g, pal) {
  const cx = 38;
  const cz = 27;
  for (let y = 3; y <= 10; y += 1) {
    const rOut = y === 3 ? 4.2 : (y <= 8 ? 5.0 : 5.2);
    const rIn = y <= 4 ? 0 : 3.6;
    for (let dz = -6; dz <= 6; dz += 1) {
      for (let dx = -6; dx <= 6; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d > rOut) continue;
        const gx = cx + dx;
        const gz = cz + dz;
        if (d >= rIn) {
          const col = y === 10 ? pal.cupRim(gx, y, gz) : pal.cupGlaze(gx, y, gz);
          g.set(gx, y, gz, col, 'glazed_ceramic');
        } else if (y >= 5 && y <= 9) {
          // Thick glistening translucent amber malt syrup (`translucent_crystal`)
          const sCol = y === 9 ? pal.syrupBright(gx, y, gz) : pal.syrupAmber(gx, y, gz);
          g.set(gx, y, gz, sCol, 'translucent_crystal');
        }
      }
    }
  }
}

/**
 * Sculpts a stout short-handled forged iron dwarven table knife resting flat
 * along the front of the cutting board (`metallic_forged` + `matte_voxel`).
 */
function buildShortIronKnife(g, pal, isLod1) {
  const kz = 33;
  // Riveted dark-wood handle (x = 12..22, gy = 3..4)
  for (let x = 12; x <= 22; x += 1) {
    for (let dz = 0; dz <= 1; dz += 1) {
      const isPin = !isLod1 && (x === 15 || x === 19) && dz === 0;
      g.set(x, 3, kz + dz, pal.handleWood(x, 3, kz + dz), 'matte_voxel');
      g.set(x, 4, kz + dz, isPin ? pal.ironRivet(x, 4, kz + dz) : pal.handleWood(x, 4, kz + dz), isPin ? 'metallic_forged' : 'matte_voxel');
    }
  }
  // Forged steel bolster (x = 23..24)
  for (let x = 23; x <= 24; x += 1) {
    for (let dz = 0; dz <= 1; dz += 1) {
      g.set(x, 3, kz + dz, pal.ironBand(x, 3, kz + dz), 'metallic_forged');
      g.set(x, 4, kz + dz, pal.bladeSteel(x, 4, kz + dz), 'metallic_forged');
    }
  }
  // Broad forged steel utility blade tapering to tip (x = 25..42)
  for (let x = 25; x <= 42; x += 1) {
    const zMax = x >= 39 ? 0 : (x >= 35 ? 1 : 2);
    for (let dz = 0; dz <= zMax; dz += 1) {
      const isEdge = dz === zMax;
      g.set(x, 3, kz + dz, isEdge ? pal.bladeEdge(x, 3, kz + dz) : pal.bladeSteel(x, 3, kz + dz), 'metallic_forged');
    }
  }
}

export function build(id = ASSET_ID, ctx = {}) {
  const lodLevel = Number(ctx?.lodLevel ?? ctx?.lod ?? 0) >= 1 ? 1 : 0;
  const isLod1 = lodLevel >= 1;
  const g = grid(GRID_W, GRID_H, GRID_D, VS);

  const pal = {
    oakMain: paint('timber', 0x634128),
    oakEdge: paint('timber', 0x4f321e),
    oakDeep: paint('timber', 0x3b2415),
    handleWood: paint('timber', 0x452b1c),

    ironBand: paint('metal', 0x5c626b),
    ironRivet: paint('metal', 0x8a939e),
    bladeSteel: paint('metal', 0xb8c3cf),
    bladeEdge: paint('metal', 0xdbe3ec),

    ryeTop: paint('plaster', 0x875d3b),
    ryeMid: paint('plaster', 0x734c2e),
    ryeCrust: paint('plaster', 0x5c3a21),
    ryeDeep: paint('plaster', 0x422816),
    ryeStamp: paint('plaster', 0xa67951),

    cheeseCore: paint('plaster', 0xf2d988),
    cheeseRind: paint('plaster', 0xc9963c),
    butterWarm: paint('plaster', 0xf5e5a6),
    butterBright: paint('plaster', 0xfcf4cc),

    cupGlaze: paint('glaze', 0x4a5566),
    cupRim: paint('glaze', 0x7a8799),
    syrupAmber: paint('glaze', 0xb85e14),
    syrupBright: paint('glaze', 0xe68822),
  };

  // 1. Thick iron-riveted dark oak trencher board grounded flush at gy = 0
  buildOakTrencherBoard(g, pal, isLod1);

  // 2. Four stacked dwarven rye hardtack biscuits with docking holes & geometric stamp
  buildHardtackStack(g, pal, isLod1);

  // 3. Aged hard cheese wedge & salted butter pat
  buildCheeseAndButter(g, pal);

  // 4. Glazed stoneware malt-syrup cup with translucent amber syrup
  buildMaltSyrupCup(g, pal);

  // 5. Short-handled forged iron table knife
  buildShortIronKnife(g, pal, isLod1);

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
  min: Object.freeze({ x: -0.162, y: 0, z: -0.132 }),
  max: Object.freeze({ x: 0.162, y: 0.084, z: 0.132 }),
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
  name: '矮人黑麦干粮饼盘',
  nameEn: 'Dwarven Rye Hardtack',
  lore: '厚实铁铆钉深橡木切板上整齐叠放四块带气孔印纹与矮人几何压花的深褐黑麦硬饼，旁配陈年硬奶酪、黄油块、釉面陶盅麦芽糖浆与一把短柄锻铁餐刀。',
  category: 'small_prop',
  domain: 'culinary_tableware',
  craftTier: MASTER,
  tags: Object.freeze(['culinary', 'tableware', 'rations', 'hardtack', 'dwarven', 'tavern_banquet']),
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
    declaredVertices: 22000,
    maxDrawCalls: 4,
    declaredDrawCalls: 4,
    sharedMaterialKeys: Object.freeze(['matte_voxel', 'metallic_forged', 'glazed_ceramic', 'translucent_crystal']),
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
