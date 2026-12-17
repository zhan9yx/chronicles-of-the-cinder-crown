/**
 * @file src/content/packs/settlement_layouts/territory_town_building_kits/p4s2_town_granary_t2.js
 * Phase 4 Wave P4B11 (Seat neon01) Building Asset Upgrade:
 * `c7_town_granary_t2` - 砖石双谷仓 (Twin-Bay Masonry Granary).
 *
 * Civic & Agricultural Architecture Upgrades:
 *  - Twin side-by-side 2-story cut-stone & half-timber granary bays with twin solid
 *    watertight slate-blue pitched gable roofs and a copper-sealed central valley
 *    (`13.6m x 11.2m x 11.2m`, VS = 0.1m, front +Z).
 *  - Floor 1 (3.5m clear headroom) with +Z stepped-pier unloading arch, timber cart
 *    ramp, warm barn lanterns (`emissive_glow` >= 2x2x2), shared central stone arcade,
 *    bulk oak grain bins filled with golden wheat, grain-sorting sieve table, harvest
 *    tally desk, and iron-bound seed vault (`storageProfile: twin_bay_grain_vault`).
 *  - Continuous 36-step smooth oak-and-stone staircase (0.10m rise x 0.10m tread, 1.4m
 *    wide, >= 3.0m clear headroom) ascending cleanly to Floor 2 half-timbered drying
 *    loft with grain-sack storage racks and twin gable hoist hatches.
 *  - East forecourt stone rainwater cistern & watering trough paired with strict v2
 *    `waterLayout` (1 pool + 1 copper roof-downspout `pour` flow, zero static water
 *    voxels), 10 recessed glazed windows (`glassPanes`), 6 harvest banners/awnings
 *    (`clothParts`), and 3 separable kinetic sub-meshes: operable `granary_main_gate_leaf`
 *    (`actuator`+`rotate`), swinging `granary_hoist_pulley` sack-hoist block, and
 *    wind-reactive `granary_cupola_vane`.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
} from '../../../../core/VoxelCraftKernel.js';
import {
  finish,
  grid,
  paint,
} from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  wallFrame,
  archRing,
  steppedPier,
} from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c7_town_granary_t2';

const VS = 0.1; // 0.10m per voxel
const W = 136;
const H = 116;
const D = 112;

const MID_X = 68;
const WEST_CX = 43;
const EAST_CX = 93;

// Main twin-bay granary footprint
const A = 18;         // West outer wall x
const B = 118;        // East outer wall x
const C = 20;         // North rear wall z
const D_WALL = 82;    // South front wall z (+Z front)
const HALL_CZ = 51;

const GRADE = 2;      // Grounded stone plinth top at y=2 (0.2m), solid to y=0
const F2_Y = 38;      // Floor 2 drying loft deck top at y=38 (3.8m)
const PLATE = 70;     // Twin gable roof eaves at y=70 (7.0m)

// East forecourt stone cistern & horse watering trough (v2 waterLayout, zero static water voxels)
const POOL_X0 = 92;
const POOL_X1 = 114;
const POOL_Z0 = 88;
const POOL_Z1 = 98;
const POOL_FLOOR_Y = 3;
const POOL_LEVEL_Y = 8;
const POOL_RIM_Y = 10;

const GATE_NODE = 'granary_main_gate_leaf';
const HOIST_NODE = 'granary_hoist_pulley';
const VANE_NODE = 'granary_cupola_vane';

export const spec = Object.freeze({
  id: entryId,
  name: '砖石双谷仓',
  nameEn: 'Twin-Bay Masonry Granary',
  category: 'building',
  subCategory: 'territory_agricultural_storage',
  polityId: 'kingdom_morningstar',
  buildingRole: 'territory_granary_t2',
  footprintM: Object.freeze([13.6, 11.2]),
  heightM: 11.2,
  voxelSizeMeters: VS,
  stories: 2,
  frontDir: '+Z',
  doorClearWidthM: 2.4,
  doorClearHeightM: 2.8,
  style: 'morningstar_twin_bay_half_timber_granary',
});

export const facadePlan = Object.freeze({
  front: Object.freeze({
    facing: '+Z',
    composition: 'twin_gable_masonry_and_half_timber_facade_with_central_unloading_arch_and_hoist_beam',
    openings: Object.freeze(['central_unloading_arch', 'west_2f_hoist_hatch', 'east_2f_hoist_hatch', 'front_windows_4']),
    ornament: Object.freeze(['stepped_stone_gate_piers', 'cantilevered_oak_hoist_beam', 'twin_barn_lanterns', 'harvest_banners_and_awnings']),
  }),
  rear: Object.freeze({
    facing: '-Z',
    composition: 'twin_gable_stone_rear_facade_with_cart_loading_door_and_ventilation_windows',
    openings: Object.freeze(['north_loading_door', 'rear_windows_2']),
    ornament: Object.freeze(['ashlar_corner_quoins', 'timber_gable_bargeboards', 'rear_pennants']),
  }),
  left: Object.freeze({
    facing: '-X',
    composition: 'west_masonry_flank_with_drying_kiln_chimney_buttresses_and_loft_windows',
    openings: Object.freeze(['west_2f_windows_2']),
    ornament: Object.freeze(['stone_kiln_chimney', 'dressed_stone_buttresses', 'half_timber_bracing']),
  }),
  right: Object.freeze({
    facing: '+X',
    composition: 'east_masonry_flank_with_buttresses_loft_windows_and_forecourt_cistern',
    openings: Object.freeze(['east_2f_windows_2']),
    ornament: Object.freeze(['copper_roof_downspout', 'dressed_stone_buttresses', 'east_ventilation_cupola']),
  }),
});

export const interiorMeta = Object.freeze({
  hasInterior: true,
  passable: true,
  stories: 2,
  clearHeadroomM: Object.freeze([3.5, 3.1]),
  staircase: Object.freeze({
    type: 'continuous_straight_flight',
    steps: 36,
    riseM: 0.1,
    treadM: 0.1,
    widthM: 1.4,
    clearHeadroomM: 3.1,
    fromFloor: 0,
    toFloor: 1,
  }),
  zones: Object.freeze([
    Object.freeze({ id: 'west_grain_bin_bay_1f', floor: 0, purpose: 'bulk_wheat_bins_and_sorting_sieve' }),
    Object.freeze({ id: 'east_tally_and_vault_1f', floor: 0, purpose: 'harvest_weighing_counter_and_seed_vault' }),
    Object.freeze({ id: 'west_hoist_drying_loft_2f', floor: 1, purpose: 'upper_sack_hoist_and_grain_drying' }),
    Object.freeze({ id: 'east_reserve_loft_2f', floor: 1, purpose: 'bagged_flour_racks_and_cupola_ventilation' }),
  ]),
});

function makeSocket(id, kind, label, pos, facing) {
  const [x, y, z] = pos;
  const dx = facing === "+X" ? 0.6 : facing === "-X" ? -0.6 : 0;
  const dz = facing === "+Z" ? 0.6 : facing === "-Z" ? -0.6 : 0;
  return Object.freeze({
    id,
    kind,
    label,
    position: Object.freeze([x, y, z]),
    facing,
    approachLocal: Object.freeze({ position: Object.freeze({ x: +(x + dx).toFixed(3), y, z: +(z + dz).toFixed(3) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x, y, z }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: +(x + dx * 1.2).toFixed(3), y, z: +(z + dz * 1.2).toFixed(3) }) }),
  });
}

export const furnishingMeta = Object.freeze({
  style: "morningstar_masonry_granary",
  interactionSockets: Object.freeze([
    makeSocket("granary_south_portal", "door", "双谷仓卸粮主门", [0.0, 0.3, 3.2], "+Z"),
    makeSocket("granary_north_loading_door", "door", "北侧装车后门", [0.0, 0.3, -3.6], "-Z"),
    makeSocket("west_bulk_grain_bins", "storage", "一层西跨橡木大粮槽", [-2.8, 0.3, -1.2], "+X"),
    makeSocket("grain_sorting_sieve", "station", "谷物过筛分拣案", [-1.8, 0.3, 1.0], "+Z"),
    makeSocket("harvest_tally_counter", "counter", "仓管收粮过磅台", [2.4, 0.3, 1.2], "-X"),
    makeSocket("twin_bay_grain_vault", "storage", "良种封存铁箍箱", [3.2, 0.3, -1.8], "+Z"),
    makeSocket("west_hoist_loft_2f", "control", "二层吊粮滑轮装卸口", [-2.5, 3.9, 2.2], "+Z"),
    makeSocket("forecourt_cistern_trough", "water", "前庭防鼠蓄水石槽", [3.5, 0.3, 4.1], "+Z"),
  ]),
  storageProfile: Object.freeze({
    id: "twin_bay_grain_vault",
    kind: "granary_vault",
    containerType: "twin_bay_masonry_granary_vault",
    slots: 36,
    tags: Object.freeze(["wheat_sacks", "seed_grain", "flour_barrels", "harvest_ledgers"]),
  }),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: GATE_NODE,
    node: GATE_NODE,
    mode: "actuator",
    travel: "rotate",
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([-1.2, 0.3, 3.1]),
    range: 1.45,
    speed: 1.7,
    defaultState: "closed",
  }),
  Object.freeze({
    id: HOIST_NODE,
    node: HOIST_NODE,
    mode: "oscillate",
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([-2.5, 4.8, 3.8]),
    amplitude: 0.16,
    speed: 1.25,
    phase: 0.0,
  }),
  Object.freeze({
    id: VANE_NODE,
    node: VANE_NODE,
    mode: "wind",
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([2.5, 10.2, -0.1]),
    amplitude: 0.38,
    speed: 1.4,
    phase: 0.5,
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: "granary_south_portal", kind: "door", socket: "granary_south_portal", node: GATE_NODE, at: Object.freeze([0.0, 0.3, 3.2]) }),
    Object.freeze({ id: "granary_north_loading_door", kind: "door", socket: "granary_north_loading_door", at: Object.freeze([0.0, 0.3, -3.6]) }),
    Object.freeze({
      id: "west_bulk_grain_bins",
      kind: "storage",
      socket: "west_bulk_grain_bins",
      at: Object.freeze([-2.8, 0.3, -1.2]),
      slots: 24,
      accepts: Object.freeze(["wheat_sacks", "seed_grain", "flour_barrels"]),
    }),
    Object.freeze({ id: "grain_sorting_sieve", kind: "station", socket: "grain_sorting_sieve", domain: "grain_milling", at: Object.freeze([-1.8, 0.3, 1.0]) }),
    Object.freeze({ id: "harvest_tally_counter", kind: "counter", socket: "harvest_tally_counter", at: Object.freeze([2.4, 0.3, 1.2]) }),
    Object.freeze({
      id: "twin_bay_grain_vault",
      kind: "storage",
      socket: "twin_bay_grain_vault",
      at: Object.freeze([3.2, 0.3, -1.8]),
      slots: 12,
      accepts: Object.freeze(["seed_grain", "harvest_ledgers"]),
    }),
    Object.freeze({ id: "west_hoist_loft_2f", kind: "control", socket: "west_hoist_loft_2f", node: HOIST_NODE, at: Object.freeze([-2.5, 3.9, 2.2]) }),
    Object.freeze({ id: "forecourt_cistern_trough", kind: "water", socket: "forecourt_cistern_trough", at: Object.freeze([3.5, 0.3, 4.1]) }),
  ]),
});

function measureOccupied(g) {
  const gx = g.dimX ?? g.width;
  const gy = g.dimY ?? g.height;
  const gz = g.dimZ ?? g.depth;
  let minX = gx, maxX = -1;
  let minY = gy, maxY = -1;
  let minZ = gz, maxZ = -1;
  for (let z = 0; z < gz; z += 1) {
    for (let y = 0; y < gy; y += 1) {
      for (let x = 0; x < gx; x += 1) {
        if (g.isSolid ? g.isSolid(x, y, z) : g.get(x, y, z) !== 0) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
          if (z < minZ) minZ = z;
          if (z > maxZ) maxZ = z;
        }
      }
    }
  }
  return { minX, maxX, minY, maxY, minZ, maxZ };
}

function buildKineticSubNode(name, subGrid, pivot, lodLevel) {
  const handle = buildCraftAssetHandle(`${entryId}__${name}`, subGrid, {
    lodLevel,
    roughness: 0.72,
    metalness: 0.28,
    groundOffsetY: 0,
  });
  const buffers = [];
  for (const buf of (handle.object3D?.buffers ?? handle.buffers ?? [])) {
    if (buf.positions && buf.positions.length > 0) {
      let minY = Infinity;
      for (let i = 1; i < buf.positions.length; i += 3) {
        if (buf.positions[i] < minY) minY = buf.positions[i];
      }
      if (Number.isFinite(minY) && Math.abs(minY) > 1e-6) {
        const shifted = new Float32Array(buf.positions.length);
        for (let i = 0; i < buf.positions.length; i += 3) {
          shifted[i] = buf.positions[i];
          shifted[i + 1] = buf.positions[i + 1] - minY;
          shifted[i + 2] = buf.positions[i + 2];
        }
        buf.positions = shifted;
      }
    }
    buf.name = buf.materialKey || name;
    buffers.push(buf);
  }
  return {
    name,
    isBone: true,
    position: [...pivot],
    pivot: [...pivot],
    rotation: [0, 0, 0],
    buffers,
    children: [],
  };
}

function addGranaryWindow(g, side, wallCoord, uStart, yStart, widthU, heightY, frameCol, sillCol, glassRecords) {
  const uMid = uStart + widthU * 0.5;
  const yMid = yStart + heightY * 0.5;
  if (side === 'front' || side === 'rear') {
    const z0 = wallCoord - 2;
    const z1 = wallCoord + 2;
    g.box(uStart - 1, yStart - 1, z0, uStart + widthU, yStart + heightY, z1, frameCol);
    g.clearBox(uStart, yStart, z0 - 1, uStart + widthU - 1, yStart + heightY - 1, z1 + 1);
    g.box(uStart - 2, yStart - 2, z0 - 1, uStart + widthU + 1, yStart - 1, z1 + 1, sillCol);
    g.box(uStart - 2, yStart + heightY, z0 - 1, uStart + widthU + 1, yStart + heightY + 1, z1 + 1, sillCol);
    const xm = Math.floor(uMid);
    g.box(xm, yStart, wallCoord, xm, yStart + heightY - 1, wallCoord, frameCol);
    glassRecords.push({ axis: 'z', x: uMid, y: yMid, z: wallCoord + 0.5, w: +(widthU * VS).toFixed(3), h: +(heightY * VS).toFixed(3) });
  } else {
    const x0 = wallCoord - 2;
    const x1 = wallCoord + 2;
    g.box(x0, yStart - 1, uStart - 1, x1, yStart + heightY, uStart + widthU, frameCol);
    g.clearBox(x0 - 1, yStart, uStart, x1 + 1, yStart + heightY - 1, uStart + widthU - 1);
    g.box(x0 - 1, yStart - 2, uStart - 2, x1 + 1, yStart - 1, uStart + widthU + 1, sillCol);
    g.box(x0 - 1, yStart + heightY, uStart - 2, x1 + 1, yStart + heightY + 1, uStart + widthU + 1, sillCol);
    const zm = Math.floor(uMid);
    g.box(wallCoord, yStart, zm, wallCoord, yStart + heightY - 1, zm, frameCol);
    glassRecords.push({ axis: 'x', x: wallCoord + 0.5, y: yMid, z: uMid, w: +(widthU * VS).toFixed(3), h: +(heightY * VS).toFixed(3) });
  }
}

export function build(id = entryId, ctx = {}) {
  const g = grid(W, H, D, VS);

  // Immediately evaluated integer hex palette (17 distinct colors)
  const stoneDeep = paint("ashlar", 0x4a5056);
  const stoneMid = paint("ashlar", 0x697077);
  const stoneLight = paint("ashlar", 0x8c9298);
  const stoneQuoin = paint("ashlar", 0xbcb6a8);
  const cobbleYard = paint("ashlar", 0x7c7b74);
  const plasterCream = paint("plaster", 0xdcd3c1);
  const oakDark = paint("timber", 0x3a281b);
  const oakBeam = paint("timber", 0x523926);
  const oakPlank = paint("timber", 0x7a593c);
  const oakLight = paint("timber", 0x9b7653);
  const slateRoof = paint("tile", 0x334756);
  const slateLight = paint("tile", 0x4b6478);
  const copperRoof = paint("tile", 0x3d7a6c);
  const ironDark = paint("metal", 0x262b33);
  const bronzeTrim = paint("metal", 0xb08a3e);
  const strawGold = paint("thatch", 0xd8b04c);
  const burlapWarm = paint("thatch", 0xb99d72);

  // 1. Grounded Damp-Proof Cobblestone Yard & Masonry Plinth (y = 0..GRADE=2, solid to y=0)
  g.box(12, 0, 14, 124, 1, 102, stoneDeep);
  g.box(12, GRADE, 14, 124, GRADE, 102, cobbleYard);
  // Perimeter dressed ashlar plinth border around main twin-bay building
  g.box(A - 2, 0, C - 2, B + 2, GRADE + 3, D_WALL + 2, stoneMid);
  g.box(A - 3, GRADE + 3, C - 3, B + 3, GRADE + 4, D_WALL + 3, stoneQuoin);
  g.clearBox(A + 3, GRADE + 1, C + 3, B - 3, GRADE + 5, D_WALL - 3);
  // Interior planked granary floor on Floor 1 (y = GRADE)
  for (let pz = C + 3; pz <= D_WALL - 3; pz += 2) {
    g.box(A + 3, GRADE, pz, B - 3, GRADE, pz + 1, (pz % 4 === 0) ? oakPlank : oakLight);
  }

  // 2. Floor 1 Cut-Stone Masonry Shell (y = GRADE+1..F2_Y) & Floor 2 Half-Timber Loft (y = F2_Y+1..PLATE)
  g.box(A, GRADE + 1, C, B, F2_Y, D_WALL, stoneLight);
  g.clearBox(A + 3, GRADE + 1, C + 3, B - 3, F2_Y - 1, D_WALL - 3);
  // Horizontal dressed stone stringcourse & Floor 2 timber-deck slab (`y = F2_Y-1..F2_Y`)
  g.box(A - 1, F2_Y - 1, C - 1, B + 1, F2_Y, D_WALL + 1, oakBeam);
  for (let pz = C + 3; pz <= D_WALL - 3; pz += 2) {
    g.box(A + 3, F2_Y, pz, B - 3, F2_Y, pz + 1, (pz % 4 === 0) ? oakPlank : oakLight);
  }
  // Floor 2 Half-Timbered Plaster Walls (`y = F2_Y+1..PLATE`)
  g.box(A, F2_Y + 1, C, B, PLATE, D_WALL, plasterCream);
  g.clearBox(A + 3, F2_Y + 1, C + 3, B - 3, PLATE - 1, D_WALL - 3);

  // Corner stone quoins (1F) + half-timber vertical posts & horizontal rails (2F)
  for (const px of [A, WEST_CX, MID_X, EAST_CX, B]) {
    g.box(px - 1, GRADE + 1, C - 1, px + 1, F2_Y, C + 1, stoneQuoin);
    g.box(px - 1, GRADE + 1, D_WALL - 1, px + 1, F2_Y, D_WALL + 1, stoneQuoin);
    g.box(px - 1, F2_Y + 1, C - 1, px + 1, PLATE, C + 1, oakDark);
    g.box(px - 1, F2_Y + 1, D_WALL - 1, px + 1, PLATE, D_WALL + 1, oakDark);
  }
  for (const pz of [C, 36, 51, 66, D_WALL]) {
    g.box(A - 1, GRADE + 1, pz - 1, A + 1, F2_Y, pz + 1, stoneQuoin);
    g.box(B - 1, GRADE + 1, pz - 1, B + 1, F2_Y, pz + 1, stoneQuoin);
    g.box(A - 1, F2_Y + 1, pz - 1, A + 1, PLATE, pz + 1, oakDark);
    g.box(B - 1, F2_Y + 1, pz - 1, B + 1, PLATE, pz + 1, oakDark);
  }
  // Floor 2 horizontal timber girdle & eaves beam
  g.box(A - 1, F2_Y + 16, C - 1, B + 1, F2_Y + 17, C + 1, oakBeam);
  g.box(A - 1, F2_Y + 16, D_WALL - 1, B + 1, F2_Y + 17, D_WALL + 1, oakBeam);
  g.box(A - 1, F2_Y + 16, C - 1, A + 1, F2_Y + 17, D_WALL + 1, oakBeam);
  g.box(B - 1, F2_Y + 16, C - 1, B + 1, F2_Y + 17, D_WALL + 1, oakBeam);

  // Shared Central Arcade Dividing Wall between West & East Bays (x = 66..70) with Wide Open Passages
  g.box(MID_X - 2, GRADE + 1, C + 3, MID_X + 2, PLATE - 1, D_WALL - 3, stoneMid);
  g.clearBox(MID_X - 3, GRADE + 1, 38, MID_X + 3, F2_Y - 6, 68);
  g.clearBox(MID_X - 3, F2_Y + 1, 40, MID_X + 3, PLATE - 6, 66);

  // 3. Continuous 36-Step Smooth Oak-and-Stone Staircase (`y = 3..38`, East-North Bay, x = 100..113)
  // Clear generous stairwell opening in Floor 2 slab (`>= 3.0m` headroom along entire ascent)
  g.clearBox(99, F2_Y - 1, 27, 114, F2_Y + 1, 67);
  for (let s = 0; s < 36; s += 1) {
    const sy = GRADE + 1 + s;
    const sz = 66 - s; // Ascends smoothly northward from z=66 to z=31
    g.box(100, GRADE + 1, sz, 113, sy, sz, (s % 2 === 0) ? oakPlank : oakLight);
  }
  // Oak stairwell safety railing & landing balustrade on Floor 2
  g.box(99, F2_Y + 1, 27, 100, F2_Y + 10, 67, oakBeam);
  g.clearBox(99, F2_Y + 2, 31, 100, F2_Y + 8, 64);
  for (let rz = 32; rz <= 64; rz += 6) {
    g.box(99, F2_Y + 1, rz, 100, F2_Y + 10, rz + 1, oakDark);
  }

  // 4. South (+Z) Monumental Unloading Archway, Timber Ramp, Rear Door & Cantilevered Hoist Beam
  g.clearBox(MID_X - 12, GRADE + 1, D_WALL - 5, MID_X + 12, GRADE + 28, D_WALL + 5);
  const frontStamp = wallFrame(g, 'front', D_WALL, 0, 0);
  steppedPier(frontStamp, {
    center: MID_X - 14, base: GRADE, spring: GRADE + 18, half: 3, depth: 5,
    stone: stoneMid, trim: stoneQuoin, dark: stoneDeep,
  });
  steppedPier(frontStamp, {
    center: MID_X + 14, base: GRADE, spring: GRADE + 18, half: 3, depth: 5,
    stone: stoneMid, trim: stoneQuoin, dark: stoneDeep,
  });
  archRing(frontStamp, {
    center: MID_X, spring: GRADE + 17, radius: 12, thickness: 3, depth: 5,
    stone: stoneQuoin, joint: stoneDeep, key: bronzeTrim,
  });
  // Timber cart unloading ramp & twin warm barn lanterns (`emissive_glow` 3x3x3)
  g.box(MID_X - 12, GRADE, D_WALL + 2, MID_X + 12, GRADE + 1, D_WALL + 9, oakLight);
  for (const lx of [MID_X - 14, MID_X + 14]) {
    g.box(lx - 2, GRADE + 19, D_WALL + 2, lx + 2, GRADE + 20, D_WALL + 5, ironDark);
    g.box(lx - 1, GRADE + 21, D_WALL + 3, lx + 1, GRADE + 23, D_WALL + 5, 0xffd066, 'emissive_glow');
    g.box(lx - 2, GRADE + 24, D_WALL + 2, lx + 2, GRADE + 25, D_WALL + 6, bronzeTrim);
  }
  // North (-Z) Rear Cart Loading Doorway
  g.clearBox(MID_X - 8, GRADE + 1, C - 4, MID_X + 8, GRADE + 24, C + 4);
  g.box(MID_X - 10, GRADE + 24, C - 2, MID_X + 10, GRADE + 26, C + 2, oakDark);

  // Floor 2 Twin South Hayloft Hoist Hatches & Projecting West Oak Hoist Beam (z = 82..93)
  for (const hx of [WEST_CX, EAST_CX]) {
    g.clearBox(hx - 6, F2_Y + 3, D_WALL - 3, hx + 6, F2_Y + 21, D_WALL + 3);
    g.box(hx - 7, F2_Y + 2, D_WALL - 2, hx + 7, F2_Y + 3, D_WALL + 2, oakDark);
    g.box(hx - 7, F2_Y + 21, D_WALL - 2, hx + 7, F2_Y + 23, D_WALL + 2, oakDark);
  }
  // Heavy cantilevered oak hoist beam projecting south from West Bay gable at y = 66..69
  g.box(WEST_CX - 2, 66, D_WALL - 8, WEST_CX + 2, 69, 93, oakDark);
  g.box(WEST_CX - 1, 61, D_WALL + 1, WEST_CX + 1, 66, D_WALL + 4, oakBeam);
  g.box(WEST_CX - 2, 66, 91, WEST_CX + 2, 69, 93, ironDark);

  // 5. 10 Recessed Glazed Mullioned Windows (`glassPanes = 10`)
  const glassRecords = [];
  addGranaryWindow(g, 'front', D_WALL, 28, GRADE + 10, 6, 12, oakDark, stoneQuoin, glassRecords);
  addGranaryWindow(g, 'front', D_WALL, 102, GRADE + 10, 6, 12, oakDark, stoneQuoin, glassRecords);
  addGranaryWindow(g, 'front', D_WALL, 24, F2_Y + 9, 6, 11, oakDark, oakBeam, glassRecords);
  addGranaryWindow(g, 'front', D_WALL, 106, F2_Y + 9, 6, 11, oakDark, oakBeam, glassRecords);
  addGranaryWindow(g, 'rear', C, 32, GRADE + 10, 6, 12, oakDark, stoneQuoin, glassRecords);
  addGranaryWindow(g, 'rear', C, 98, GRADE + 10, 6, 12, oakDark, stoneQuoin, glassRecords);
  addGranaryWindow(g, 'left', A, 32, F2_Y + 9, 6, 11, oakDark, oakBeam, glassRecords);
  addGranaryWindow(g, 'left', A, 60, F2_Y + 9, 6, 11, oakDark, oakBeam, glassRecords);
  addGranaryWindow(g, 'right', B, 32, F2_Y + 9, 6, 11, oakDark, oakBeam, glassRecords);
  addGranaryWindow(g, 'right', B, 60, F2_Y + 9, 6, 11, oakDark, oakBeam, glassRecords);

  // 6. Twin Solid Watertight Slate-Blue Pitched Gable Roofs (y = PLATE..92, ridge along Z, zero slits)
  const gableRise = 22;
  for (const bayCX of [WEST_CX, EAST_CX]) {
    for (let dy = 0; dy <= gableRise; dy += 1) {
      const span = Math.max(1, 27 - Math.round((dy / gableRise) * 26));
      const col = (dy % 4 === 0) ? slateLight : slateRoof;
      g.box(bayCX - span, PLATE + dy, C - 3, bayCX + span, PLATE + dy + 1, D_WALL + 3, col);
      // Oak gable bargeboard trim on South & North gable ends
      g.box(bayCX - span, PLATE + dy, D_WALL + 2, bayCX - span + 1, PLATE + dy + 1, D_WALL + 3, oakDark);
      g.box(bayCX + span - 1, PLATE + dy, D_WALL + 2, bayCX + span, PLATE + dy + 1, D_WALL + 3, oakDark);
      g.box(bayCX - span, PLATE + dy, C - 3, bayCX - span + 1, PLATE + dy + 1, C - 2, oakDark);
      g.box(bayCX + span - 1, PLATE + dy, C - 3, bayCX + span, PLATE + dy + 1, C - 2, oakDark);
    }
    // Copper ridge crest
    g.box(bayCX - 1, PLATE + gableRise + 1, C - 4, bayCX + 1, PLATE + gableRise + 2, D_WALL + 4, copperRoof);
  }
  // Copper-sealed central valley gutter between the two roofs (zero gap!)
  g.box(MID_X - 3, PLATE, C - 3, MID_X + 3, PLATE + 3, D_WALL + 3, copperRoof);

  // West Masonry Grain-Drying Kiln Chimney (y = 0..96) & East Roof Copper Ventilation Cupola (y = 92..102)
  g.box(A - 4, 0, 46, A + 1, 94, 54, stoneMid);
  g.box(A - 5, 94, 45, A + 2, 96, 55, stoneQuoin);
  g.box(EAST_CX - 5, 91, HALL_CZ - 5, EAST_CX + 5, 99, HALL_CZ + 5, stoneQuoin);
  g.box(EAST_CX - 6, 99, HALL_CZ - 6, EAST_CX + 6, 100, HALL_CZ + 6, copperRoof);
  g.box(EAST_CX - 3, 101, HALL_CZ - 3, EAST_CX + 3, 102, HALL_CZ + 3, copperRoof);

  // 7. Interior Granary Furnishings (Bulk Wheat Bins, Sieve Table, Tally Desk, Seed Vault, Lanterns)
  // Floor 1 West Bay: Twin oak bulk grain bins filled with golden wheat & stacked burlap sacks
  for (const bz of [28, 44]) {
    g.box(24, GRADE + 1, bz, 44, GRADE + 10, bz + 12, oakPlank);
    g.box(26, GRADE + 8, bz + 2, 42, GRADE + 11, bz + 10, strawGold);
  }
  // Grain-sorting sieve table & stacked burlap wheat sacks
  g.box(38, GRADE + 1, 62, 54, GRADE + 8, 70, oakBeam);
  g.box(37, GRADE + 9, 61, 55, GRADE + 9, 71, oakLight);
  g.box(24, GRADE + 1, 64, 33, GRADE + 6, 73, burlapWarm);
  g.box(26, GRADE + 7, 66, 31, GRADE + 10, 71, burlapWarm);
  // Floor 1 East Bay: Harvest weigh-scale tally counter & iron-bound seed vault chest
  g.box(80, GRADE + 1, 56, 94, GRADE + 9, 64, oakBeam);
  g.box(79, GRADE + 10, 55, 95, GRADE + 10, 65, oakLight);
  g.box(80, GRADE + 1, 26, 92, GRADE + 8, 34, ironDark);
  g.box(80, GRADE + 4, 25, 92, GRADE + 5, 35, bronzeTrim);
  // Interior warm glowing lanterns (`emissive_glow` 3x3x3 on 1F & 2F)
  g.box(EAST_CX - 1, F2_Y - 7, 50, EAST_CX + 1, F2_Y - 5, 52, 0xffd066, 'emissive_glow');
  g.box(EAST_CX, F2_Y - 4, 51, EAST_CX, F2_Y, 51, ironDark);
  g.box(A + 1, PLATE - 2, 50, B - 1, PLATE - 1, 52, oakBeam);
  g.box(WEST_CX - 1, PLATE - 7, 50, WEST_CX + 1, PLATE - 5, 52, 0xffd066, 'emissive_glow');
  g.box(WEST_CX, PLATE - 4, 51, WEST_CX, PLATE - 2, 51, ironDark);
  g.box(EAST_CX - 1, PLATE - 7, 50, EAST_CX + 1, PLATE - 5, 52, 0xffd066, 'emissive_glow');
  g.box(EAST_CX, PLATE - 4, 51, EAST_CX, PLATE - 2, 51, ironDark);
  // Floor 2 Loft: Stacked bagged-flour & grain-drying racks
  g.box(24, F2_Y + 1, 28, 42, F2_Y + 9, 38, burlapWarm);
  g.box(78, F2_Y + 1, 28, 92, F2_Y + 9, 38, burlapWarm);

  // 8. East Forecourt Anti-Rodent Stone Cistern & Watering Trough (zero static water voxels -> v2 waterLayout)
  g.box(POOL_X0 - 2, 0, POOL_Z0 - 2, POOL_X1 + 2, POOL_RIM_Y, POOL_Z1 + 2, stoneMid);
  g.clearBox(POOL_X0, POOL_FLOOR_Y, POOL_Z0, POOL_X1, POOL_RIM_Y + 2, POOL_Z1);
  g.box(POOL_X0 - 2, POOL_RIM_Y, POOL_Z0 - 2, POOL_X1 + 2, POOL_RIM_Y, POOL_Z0 - 1, stoneQuoin);
  g.box(POOL_X0 - 2, POOL_RIM_Y, POOL_Z1 + 1, POOL_X1 + 2, POOL_RIM_Y, POOL_Z1 + 2, stoneQuoin);
  // Copper roof-gutter downspout feeding the forecourt stone cistern
  g.box(102, 12, D_WALL + 1, 104, PLATE, D_WALL + 3, copperRoof);
  g.box(102, 12, D_WALL + 1, 104, 14, POOL_Z0 + 1, copperRoof);

  // 9. 6 Harvest Guild Banners & Canvas Window Awnings (`clothParts`, pin: 'top', solid crossbars)
  const clothAnchors = [
    { axis: 'z', x: MID_X - 14, y: F2_Y + 18, z: D_WALL + 3, w: 0.65, h: 1.55, tint: 0xc2922e, phase: 0.2 },
    { axis: 'z', x: MID_X + 14, y: F2_Y + 18, z: D_WALL + 3, w: 0.65, h: 1.55, tint: 0x8f342d, phase: 0.9 },
    { axis: 'z', x: 31, y: GRADE + 24, z: D_WALL + 3, w: 1.05, h: 0.95, tint: 0xd9cdb2, phase: 1.5 },
    { axis: 'z', x: 105, y: GRADE + 24, z: D_WALL + 3, w: 1.05, h: 0.95, tint: 0xd9cdb2, phase: 2.1 },
    { axis: 'z', x: WEST_CX, y: F2_Y + 18, z: C - 3, w: 0.62, h: 1.45, tint: 0xc2922e, phase: 2.7 },
    { axis: 'z', x: EAST_CX, y: F2_Y + 18, z: C - 3, w: 0.62, h: 1.45, tint: 0x8f342d, phase: 3.3 },
  ];
  for (const b of clothAnchors) {
    const zWall = b.z > HALL_CZ ? D_WALL : C;
    g.box(b.x - 3, b.y, b.z - 1, b.x + 3, b.y + 1, b.z + 1, bronzeTrim);
    g.box(b.x - 1, b.y, Math.min(zWall, b.z), b.x + 1, b.y + 1, Math.max(zWall, b.z), bronzeTrim);
  }

  // Exact tight occupied bounds alignment matching meshWithBakedAO()
  const occ = measureOccupied(g);
  const cx = (occ.minX + occ.maxX + 1) * 0.5;
  const cz = (occ.minZ + occ.maxZ + 1) * 0.5;
  const toX = (x) => +((x - cx) * VS).toFixed(4);
  const toY = (y) => +((y - occ.minY) * VS).toFixed(4);
  const toZ = (z) => +((z - cz) * VS).toFixed(4);

  const glassPanes = Object.freeze(
    glassRecords.map((w) =>
      Object.freeze({
        position: Object.freeze([toX(w.x), toY(w.y), toZ(w.z)]),
        size: Object.freeze([w.w, w.h]),
        rotation: Object.freeze(w.axis === 'x' ? [0, +(Math.PI * 0.5).toFixed(6), 0] : [0, 0, 0]),
        tint: 0xf4dfa6,
        opacity: 0.42,
      })
    )
  );

  const clothParts = Object.freeze(
    clothAnchors.map((b) =>
      Object.freeze({
        position: Object.freeze([
          toX(b.x),
          +(toY(b.y) - b.h * 0.5).toFixed(4),
          toZ(b.z + (b.z > cz ? 0.5 : -0.5)),
        ]),
        size: Object.freeze([b.w, b.h]),
        rotation: Object.freeze([0, 0, 0]),
        tint: b.tint,
        pin: 'top',
        amplitude: 0.08,
        phase: b.phase,
      })
    )
  );

  // Strict v2 waterLayout (1 forecourt stone cistern pool + 1 copper roof-downspout pour flow)
  const waterLayout = Object.freeze({
    version: 2,
    pools: Object.freeze([
      Object.freeze({
        id: 'granary_forecourt_cistern',
        outlineXZ: Object.freeze([
          Object.freeze([toX(POOL_X0 + 0.5), toZ(POOL_Z0 + 0.5)]),
          Object.freeze([toX(POOL_X1 + 0.5), toZ(POOL_Z0 + 0.5)]),
          Object.freeze([toX(POOL_X1 + 0.5), toZ(POOL_Z1 + 0.5)]),
          Object.freeze([toX(POOL_X0 + 0.5), toZ(POOL_Z1 + 0.5)]),
        ]),
        bottomY: toY(POOL_FLOOR_Y),
        levelY: toY(POOL_LEVEL_Y),
        rimY: toY(POOL_RIM_Y),
        waveM: 0.02,
      }),
    ]),
    flows: Object.freeze([
      Object.freeze({
        id: 'cistern_downspout_pour',
        kind: 'pour',
        source: Object.freeze([toX(103), toY(13), toZ(POOL_Z0 + 1)]),
        receiver: 'granary_forecourt_cistern',
        landingXZ: Object.freeze([toX(103), toZ(POOL_Z0 + 3)]),
        widthM: 0.16,
      }),
    ]),
  });

  // 10. Build 3 Real Separable Kinetic Sub-Meshes (local coords relative to pivot, localMinY === 0!)
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;

  // Sub-mesh A: Operable Oak-and-Iron Main Barn Unloading Gate Leaf (12x24x2)
  const gateGrid = new VoxelCraftGrid(12, 24, 2, { voxelSizeMeters: VS });
  gateGrid.box(0, 0, 0, 11, 23, 1, oakPlank);
  gateGrid.box(0, 0, 0, 1, 23, 1, oakDark);
  gateGrid.box(10, 0, 0, 11, 23, 1, oakDark);
  gateGrid.box(0, 0, 0, 11, 2, 1, ironDark);
  gateGrid.box(0, 21, 0, 11, 23, 1, ironDark);
  gateGrid.box(0, 11, 0, 11, 13, 1, ironDark);
  gateGrid.box(8, 10, 0, 9, 14, 1, bronzeTrim);
  const gatePivot = Object.freeze([toX(MID_X - 12), toY(GRADE + 1), toZ(D_WALL + 1)]);

  // Sub-mesh B: Swinging Forged-Iron Pulley Block & Slung Grain Sack (8x18x8)
  const hoistGrid = new VoxelCraftGrid(8, 18, 8, { voxelSizeMeters: VS });
  hoistGrid.box(3, 14, 3, 4, 17, 4, ironDark);
  hoistGrid.box(2, 11, 3, 5, 14, 4, bronzeTrim);
  hoistGrid.box(3, 6, 3, 4, 10, 4, burlapWarm);
  hoistGrid.box(1, 0, 1, 6, 5, 6, burlapWarm);
  hoistGrid.box(1, 3, 1, 6, 3, 6, oakDark);
  const hoistPivot = Object.freeze([toX(WEST_CX), toY(49), toZ(91)]);

  // Sub-mesh C: Wind-Reactive Harvest Wheat-Sheaf Weathervane atop East Cupola (12x10x4)
  const vaneGrid = new VoxelCraftGrid(12, 10, 4, { voxelSizeMeters: VS });
  vaneGrid.box(5, 0, 1, 6, 9, 2, ironDark);
  vaneGrid.box(0, 6, 1, 11, 7, 2, bronzeTrim);
  vaneGrid.box(0, 5, 1, 3, 8, 2, strawGold);
  vaneGrid.box(9, 6, 1, 11, 8, 2, bronzeTrim);
  const vanePivot = Object.freeze([toX(EAST_CX), toY(102), toZ(HALL_CZ)]);

  const resolvedKineticParts = Object.freeze([
    Object.freeze({ ...kineticParts[0], pivot: gatePivot }),
    Object.freeze({ ...kineticParts[1], pivot: hoistPivot }),
    Object.freeze({ ...kineticParts[2], pivot: vanePivot }),
  ]);

  ctx?.inspectGrid?.(g, 'root');
  const handle = finish(id, g, { ...ctx, lodLevel }, {
    roughness: 0.78,
    metalness: 0.22,
    groundOffsetY: 0,
    spec,
    facadePlan,
    interiorMeta,
    furnishingMeta,
    atomicSpec,
    glassPanes,
    clothParts,
    waterLayout,
    kineticParts: resolvedKineticParts,
  });

  const gateNode = buildKineticSubNode(GATE_NODE, gateGrid, gatePivot, lodLevel);
  const hoistNode = buildKineticSubNode(HOIST_NODE, hoistGrid, hoistPivot, lodLevel);
  const vaneNode = buildKineticSubNode(VANE_NODE, vaneGrid, vanePivot, lodLevel);

  handle.object3D.children = [
    ...(handle.object3D.children ?? []),
    gateNode,
    hoistNode,
    vaneNode,
  ];
  if (typeof handle.object3D.getObjectByName !== 'function') {
    handle.object3D.getObjectByName = function getObjectByName(targetName) {
      const walk = (node) => {
        if (!node) return null;
        if (node.name === targetName) return node;
        for (const c of (node.children ?? [])) {
          const hit = walk(c);
          if (hit) return hit;
        }
        return null;
      };
      return walk(handle.object3D);
    };
  }

  return handle;
}

export default Object.freeze({
  entryId,
  spec,
  facadePlan,
  interiorMeta,
  furnishingMeta,
  kineticParts,
  atomicSpec,
  build,
});
