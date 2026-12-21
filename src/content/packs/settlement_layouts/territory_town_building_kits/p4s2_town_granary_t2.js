/**
 * @file src/content/packs/settlement_layouts/territory_town_building_kits/p4s2_town_granary_t2.js
 * Unified Variant B Sculptural Upgrade (VS = 0.0625m, S = 1.6):
 * `c7_town_granary_t2` - 砖石双谷仓 (Twin-Bay Masonry Granary).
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

const VS = 0.0625; // 6.25cm per voxel (scaled 1.6x from 0.10m)
const W = 218;
const H = 186;
const D = 180;

const MID_X = 109;
const WEST_CX = 69;
const EAST_CX = 149;

// Main twin-bay granary footprint (scaled 1.6x)
const A = 29;         // West outer wall x
const B = 189;        // East outer wall x
const C = 32;         // North rear wall z
const D_WALL = 131;   // South front wall z (+Z front)
const HALL_CZ = 82;

const GRADE = 3;      // Grounded stone plinth top at y=3 (~0.19m), solid to y=0
const F2_Y = 61;      // Floor 2 drying loft deck top at y=61 (~3.81m)
const PLATE = 112;    // Twin gable roof eaves at y=112 (7.0m)

// East forecourt stone cistern & horse watering trough (v2 waterLayout, zero static water voxels)
const POOL_X0 = 147;
const POOL_X1 = 182;
const POOL_Z0 = 141;
const POOL_Z1 = 157;
const POOL_FLOOR_Y = 5;
const POOL_LEVEL_Y = 13;
const POOL_RIM_Y = 16;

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
    steps: 58,
    riseM: 0.0625,
    treadM: 0.0625,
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
  const dx = facing === '+X' ? 0.6 : facing === '-X' ? -0.6 : 0;
  const dz = facing === '+Z' ? 0.6 : facing === '-Z' ? -0.6 : 0;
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
  style: 'morningstar_masonry_granary',
  interactionSockets: Object.freeze([
    makeSocket('granary_south_portal', 'door', '双谷仓卸粮主门', [0.0, 0.3, 3.2], '+Z'),
    makeSocket('granary_north_loading_door', 'door', '北侧装车后门', [0.0, 0.3, -3.6], '-Z'),
    makeSocket('west_bulk_grain_bins', 'storage', '一层西跨橡木大粮槽', [-2.8, 0.3, -1.2], '+X'),
    makeSocket('grain_sorting_sieve', 'station', '谷物过筛分拣案', [-1.8, 0.3, 1.0], '+Z'),
    makeSocket('harvest_tally_counter', 'counter', '仓管收粮过磅台', [2.4, 0.3, 1.2], '-X'),
    makeSocket('twin_bay_grain_vault', 'storage', '良种封存铁箍箱', [3.2, 0.3, -1.8], '+Z'),
    makeSocket('west_hoist_loft_2f', 'control', '二层吊粮滑轮装卸口', [-2.5, 3.9, 2.2], '+Z'),
    makeSocket('forecourt_cistern_trough', 'water', '前庭防鼠蓄水石槽', [3.5, 0.3, 4.1], '+Z'),
  ]),
  storageProfile: Object.freeze({
    id: 'twin_bay_grain_vault',
    kind: 'granary_vault',
    containerType: 'twin_bay_masonry_granary_vault',
    slots: 36,
    tags: Object.freeze(['wheat_sacks', 'seed_grain', 'flour_barrels', 'harvest_ledgers']),
  }),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: GATE_NODE,
    node: GATE_NODE,
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([-1.2, 0.3, 3.1]),
    range: 1.45,
    speed: 1.7,
    defaultState: 'closed',
  }),
  Object.freeze({
    id: HOIST_NODE,
    node: HOIST_NODE,
    mode: 'oscillate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([-2.5, 4.8, 3.8]),
    amplitude: 0.16,
    speed: 1.25,
    phase: 0.0,
  }),
  Object.freeze({
    id: VANE_NODE,
    node: VANE_NODE,
    mode: 'wind',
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
    Object.freeze({ id: 'granary_south_portal', kind: 'door', socket: 'granary_south_portal', node: GATE_NODE, at: Object.freeze([0.0, 0.3, 3.2]) }),
    Object.freeze({ id: 'granary_north_loading_door', kind: 'door', socket: 'granary_north_loading_door', at: Object.freeze([0.0, 0.3, -3.6]) }),
    Object.freeze({
      id: 'west_bulk_grain_bins',
      kind: 'storage',
      socket: 'west_bulk_grain_bins',
      at: Object.freeze([-2.8, 0.3, -1.2]),
      slots: 24,
      accepts: Object.freeze(['wheat_sacks', 'seed_grain', 'flour_barrels']),
    }),
    Object.freeze({ id: 'grain_sorting_sieve', kind: 'station', socket: 'grain_sorting_sieve', domain: 'grain_milling', at: Object.freeze([-1.8, 0.3, 1.0]) }),
    Object.freeze({ id: 'harvest_tally_counter', kind: 'counter', socket: 'harvest_tally_counter', at: Object.freeze([2.4, 0.3, 1.2]) }),
    Object.freeze({
      id: 'twin_bay_grain_vault',
      kind: 'storage',
      socket: 'twin_bay_grain_vault',
      at: Object.freeze([3.2, 0.3, -1.8]),
      slots: 12,
      accepts: Object.freeze(['seed_grain', 'harvest_ledgers']),
    }),
    Object.freeze({ id: 'west_hoist_loft_2f', kind: 'control', socket: 'west_hoist_loft_2f', node: HOIST_NODE, at: Object.freeze([-2.5, 3.9, 2.2]) }),
    Object.freeze({ id: 'forecourt_cistern_trough', kind: 'water', socket: 'forecourt_cistern_trough', at: Object.freeze([3.5, 0.3, 4.1]) }),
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

function addGranaryWindow(g, side, wallCoord, uStart, yStart, widthU, heightY, frameCol, sillCol, glassRecords, isLod1) {
  const uMid = uStart + widthU * 0.5;
  const yMid = yStart + heightY * 0.5;
  if (side === 'front' || side === 'rear') {
    const z0 = wallCoord - 3;
    const z1 = wallCoord + 3;
    g.box(uStart - 2, yStart - 2, z0, uStart + widthU + 1, yStart + heightY + 1, z1, frameCol);
    g.clearBox(uStart, yStart, z0 - 1, uStart + widthU - 1, yStart + heightY - 1, z1 + 1);
    g.box(uStart - 3, yStart - 3, z0 - 1, uStart + widthU + 2, yStart - 1, z1 + 1, sillCol);
    g.box(uStart - 3, yStart + heightY, z0 - 1, uStart + widthU + 2, yStart + heightY + 2, z1 + 1, sillCol);
    const xm = Math.floor(uMid);
    g.box(xm, yStart, wallCoord, xm + 1, yStart + heightY - 1, wallCoord, frameCol);
    if (!isLod1) {
      const ym = Math.floor(yMid);
      g.box(uStart, ym, wallCoord, uStart + widthU - 1, ym, wallCoord, frameCol);
    }
    glassRecords.push({ axis: 'z', x: uMid, y: yMid, z: wallCoord + 0.5, w: +(widthU * VS).toFixed(3), h: +(heightY * VS).toFixed(3) });
  } else {
    const x0 = wallCoord - 3;
    const x1 = wallCoord + 3;
    g.box(x0, yStart - 2, uStart - 2, x1, yStart + heightY + 1, uStart + widthU + 1, frameCol);
    g.clearBox(x0 - 1, yStart, uStart, x1 + 1, yStart + heightY - 1, uStart + widthU - 1);
    g.box(x0 - 1, yStart - 3, uStart - 3, x1 + 1, yStart - 1, uStart + widthU + 2, sillCol);
    g.box(x0 - 1, yStart + heightY, uStart - 3, x1 + 1, yStart + heightY + 2, uStart + widthU + 2, sillCol);
    const zm = Math.floor(uMid);
    g.box(wallCoord, yStart, zm, wallCoord, yStart + heightY - 1, zm + 1, frameCol);
    if (!isLod1) {
      const ym = Math.floor(yMid);
      g.box(wallCoord, ym, uStart, wallCoord, ym, uStart + widthU - 1, frameCol);
    }
    glassRecords.push({ axis: 'x', x: wallCoord + 0.5, y: yMid, z: uMid, w: +(widthU * VS).toFixed(3), h: +(heightY * VS).toFixed(3) });
  }
}


// Blueprint 402B: pure-data dry closed-shell fluid container sidecar
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: "granary_forecourt_cistern",
    closedShell: true,
    initialMass: 0,
    capacityL: 1504,
    spillRimY: 1,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "granary_forecourt_cistern_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: 3.5,
          y: 1,
          z: 3.5313,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 0.4,
      }),
      Object.freeze({
        id: "granary_forecourt_cistern_inlet",
        kind: "inlet",
        localPos: Object.freeze({
          x: 3.5,
          y: 1.15,
          z: 3.1813,
        }),
        normal: Object.freeze({
          x: 0,
          y: -1,
          z: 0,
        }),
        radiusM: 0.15,
      }),
    ]),
  }),
]);
export const fluidSources = Object.freeze([
  Object.freeze({
    id: "granary_forecourt_cistern_source",
    kind: "spout_inlet",
    flowRateLs: 1.5,
    localPos: Object.freeze({
      x: 3.5,
      y: 1.25,
      z: 3.5313,
    }),
    normal: Object.freeze({
      x: 0,
      y: -1,
      z: 0,
    }),
    radiusM: 0.15,
  }),
]);

function _buildDryRaw(id = entryId, ctx = {}) {
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const isLod1 = lodLevel >= 1;
  const g = grid(W, H, D, VS);

  // Richer 6.25cm painted surface palette
  const stoneDeep = paint('ashlar', 0x4a5056);
  const stoneMid = paint('ashlar', 0x697077);
  const stoneLight = paint('ashlar', 0x8c9298);
  const stoneWarm = paint('ashlar', 0x9e988c);
  const stoneQuoin = paint('ashlar', 0xbcb6a8);
  const cobbleYard = paint('ashlar', 0x7c7b74);
  const plasterCream = paint('plaster', 0xdcd3c1);
  const plasterWarm = paint('plaster', 0xcbc0ab);
  const oakDark = paint('timber', 0x3a281b);
  const oakBeam = paint('timber', 0x523926);
  const oakAged = paint('timber', 0x66472f);
  const oakPlank = paint('timber', 0x7a593c);
  const oakLight = paint('timber', 0x9b7653);
  const slateDeep = paint('tile', 0x293947);
  const slateRoof = paint('tile', 0x334756);
  const slateLight = paint('tile', 0x4b6478);
  const copperRoof = paint('tile', 0x3d7a6c);
  const copperBright = paint('tile', 0x529485);
  const ironDark = paint('metal', 0x262b33);
  const bronzeTrim = paint('metal', 0xb08a3e);
  const strawGold = paint('thatch', 0xd8b04c);
  const strawLight = paint('thatch', 0xe6c368);
  const burlapWarm = paint('thatch', 0xb99d72);

  // 1. Grounded Damp-Proof Cobblestone Yard & Masonry Plinth (y = 0..GRADE=3, solid to y=0)
  g.box(19, 0, 22, 198, 2, 163, stoneDeep);
  g.box(19, GRADE, 22, 198, GRADE, 163, cobbleYard);
  // Perimeter dressed ashlar plinth border around main twin-bay building
  g.box(A - 3, 0, C - 3, B + 3, GRADE + 5, D_WALL + 3, stoneMid);
  g.box(A - 4, GRADE + 5, C - 4, B + 4, GRADE + 6, D_WALL + 4, stoneQuoin);
  g.clearBox(A + 5, GRADE + 1, C + 5, B - 5, GRADE + 8, D_WALL - 5);
  // Interior planked granary floor on Floor 1 (y = GRADE)
  for (let pz = C + 5; pz <= D_WALL - 5; pz += 3) {
    g.box(A + 5, GRADE, pz, B - 5, GRADE, Math.min(D_WALL - 5, pz + 2), (pz % 6 === 0) ? oakPlank : oakLight);
  }

  // 2. Floor 1 Cut-Stone Masonry Shell (y = GRADE+1..F2_Y) & Floor 2 Half-Timber Loft (y = F2_Y+1..PLATE)
  g.box(A, GRADE + 1, C, B, F2_Y, D_WALL, stoneLight);
  g.clearBox(A + 5, GRADE + 1, C + 5, B - 5, F2_Y - 2, D_WALL - 5);
  // Horizontal dressed stone stringcourse & Floor 2 timber-deck slab (`y = F2_Y-2..F2_Y`)
  g.box(A - 2, F2_Y - 2, C - 2, B + 2, F2_Y, D_WALL + 2, oakBeam);
  for (let pz = C + 5; pz <= D_WALL - 5; pz += 3) {
    g.box(A + 5, F2_Y, pz, B - 5, F2_Y, Math.min(D_WALL - 5, pz + 2), (pz % 6 === 0) ? oakPlank : oakLight);
  }
  // Floor 2 Half-Timbered Plaster Walls (`y = F2_Y+1..PLATE`)
  g.box(A, F2_Y + 1, C, B, PLATE, D_WALL, plasterCream);
  g.clearBox(A + 5, F2_Y + 1, C + 5, B - 5, PLATE - 2, D_WALL - 5);

  // Corner stone quoins (1F) + half-timber vertical posts & horizontal rails (2F)
  for (const px of [A, WEST_CX, MID_X, EAST_CX, B]) {
    g.box(px - 2, GRADE + 1, C - 2, px + 2, F2_Y, C + 2, stoneQuoin);
    g.box(px - 2, GRADE + 1, D_WALL - 2, px + 2, F2_Y, D_WALL + 2, stoneQuoin);
    g.box(px - 2, F2_Y + 1, C - 2, px + 2, PLATE, C + 2, oakDark);
    g.box(px - 2, F2_Y + 1, D_WALL - 2, px + 2, PLATE, D_WALL + 2, oakDark);
  }
  for (const pz of [C, 58, 82, 106, D_WALL]) {
    g.box(A - 2, GRADE + 1, pz - 2, A + 2, F2_Y, pz + 2, stoneQuoin);
    g.box(B - 2, GRADE + 1, pz - 2, B + 2, F2_Y, pz + 2, stoneQuoin);
    g.box(A - 2, F2_Y + 1, pz - 2, A + 2, PLATE, pz + 2, oakDark);
    g.box(B - 2, F2_Y + 1, pz - 2, B + 2, PLATE, pz + 2, oakDark);
  }
  // Floor 2 horizontal timber girdle & eaves beam
  g.box(A - 2, F2_Y + 25, C - 2, B + 2, F2_Y + 27, C + 2, oakBeam);
  g.box(A - 2, F2_Y + 25, D_WALL - 2, B + 2, F2_Y + 27, D_WALL + 2, oakBeam);
  g.box(A - 2, F2_Y + 25, C - 2, A + 2, F2_Y + 27, D_WALL + 2, oakBeam);
  g.box(B - 2, F2_Y + 25, C - 2, B + 2, F2_Y + 27, D_WALL + 2, oakBeam);

  // Shared Central Arcade Dividing Wall between West & East Bays (x = 106..112) with Wide Open Passages
  g.box(MID_X - 3, GRADE + 1, C + 5, MID_X + 3, PLATE - 2, D_WALL - 5, stoneMid);
  g.clearBox(MID_X - 4, GRADE + 1, 61, MID_X + 4, F2_Y - 10, 109);
  g.clearBox(MID_X - 4, F2_Y + 1, 64, MID_X + 4, PLATE - 10, 106);

  // 3. Continuous 58-Step Smooth Oak-and-Stone Staircase (`y = 4..61`, East-North Bay, x = 160..181)
  g.clearBox(158, F2_Y - 2, 43, 182, F2_Y + 2, 108);
  for (let s = 0; s < 58; s += 1) {
    const sy = GRADE + 1 + s;
    const sz = 106 - s; // Ascends smoothly northward from z=106 to z=49
    g.box(160, GRADE + 1, sz, 181, sy, sz, (s % 2 === 0) ? oakPlank : oakLight);
  }
  // Oak stairwell safety railing & landing balustrade on Floor 2
  g.box(158, F2_Y + 1, 43, 160, F2_Y + 16, 107, oakBeam);
  g.clearBox(158, F2_Y + 3, 49, 160, F2_Y + 13, 103);
  for (let rz = 51; rz <= 102; rz += 9) {
    g.box(158, F2_Y + 1, rz, 160, F2_Y + 16, rz + 2, oakDark);
  }

  // 4. South (+Z) Monumental Unloading Archway, Timber Ramp, Rear Door & Cantilevered Hoist Beam
  g.clearBox(MID_X - 19, GRADE + 1, D_WALL - 7, MID_X + 19, GRADE + 45, D_WALL + 7);
  const frontStamp = wallFrame(g, 'front', D_WALL);
  steppedPier(frontStamp, {
    center: MID_X - 22, base: GRADE, spring: GRADE + 29, half: 5,
    stone: stoneMid, trim: stoneQuoin,
  });
  steppedPier(frontStamp, {
    center: MID_X + 22, base: GRADE, spring: GRADE + 29, half: 5,
    stone: stoneMid, trim: stoneQuoin,
  });
  archRing(frontStamp, {
    center: MID_X, spring: GRADE + 27, radius: 19, thickness: 5, depth: 7,
    stone: stoneQuoin, joint: stoneDeep, key: bronzeTrim,
  });

  // ArchitecturalRelief on Rear, West & East facades (LOD0 sculptural detail)
  if (!isLod1) {
    const rearStamp = wallFrame(g, 'rear', C);
    const westStamp = wallFrame(g, 'left', A);
    const eastStamp = wallFrame(g, 'right', B);

    // Dressed stone corner stepped piers & horizontal cornice moldings
    for (const st of [frontStamp, rearStamp]) {
      steppedPier(st, { center: A + 3, base: GRADE, spring: F2_Y - 4, half: 3, stone: stoneWarm, trim: stoneQuoin });
      steppedPier(st, { center: B - 3, base: GRADE, spring: F2_Y - 4, half: 3, stone: stoneWarm, trim: stoneQuoin });
      st(A + 6, F2_Y - 4, 0, B - 6, F2_Y - 2, 2, stoneQuoin);
      st(A + 4, PLATE - 3, 0, B - 4, PLATE - 1, 2, oakAged);
    }
    for (const st of [westStamp, eastStamp]) {
      steppedPier(st, { center: C + 3, base: GRADE, spring: F2_Y - 4, half: 3, stone: stoneWarm, trim: stoneQuoin });
      steppedPier(st, { center: D_WALL - 3, base: GRADE, spring: F2_Y - 4, half: 3, stone: stoneWarm, trim: stoneQuoin });
      steppedPier(st, { center: HALL_CZ, base: GRADE, spring: F2_Y - 4, half: 3, stone: stoneMid, trim: stoneQuoin });
      st(C + 6, F2_Y - 4, 0, D_WALL - 6, F2_Y - 2, 2, stoneQuoin);
      st(C + 4, PLATE - 3, 0, D_WALL - 4, PLATE - 1, 2, oakAged);
    }

    // Rear loading doorway stepped piers + stone archRing
    steppedPier(rearStamp, { center: MID_X - 15, base: GRADE, spring: GRADE + 26, half: 3, stone: stoneMid, trim: stoneQuoin });
    steppedPier(rearStamp, { center: MID_X + 15, base: GRADE, spring: GRADE + 26, half: 3, stone: stoneMid, trim: stoneQuoin });
    archRing(rearStamp, {
      center: MID_X, spring: GRADE + 25, radius: 13, thickness: 4, depth: 5,
      stone: stoneQuoin, joint: stoneDeep, key: bronzeTrim,
    });

    // 2F half-timber plaster recess panels & timber corbel brackets
    for (const ux of [49, 89, 129, 169]) {
      frontStamp(ux - 2, F2_Y + 1, 0, ux + 2, F2_Y + 5, 2, oakAged);
      rearStamp(ux - 2, F2_Y + 1, 0, ux + 2, F2_Y + 5, 2, oakAged);
      frontStamp(ux - 1, F2_Y + 6, 0, ux + 1, F2_Y + 24, 1, plasterWarm);
      rearStamp(ux - 1, F2_Y + 6, 0, ux + 1, F2_Y + 24, 1, plasterWarm);
    }
  }

  // Timber cart unloading ramp & twin warm barn lanterns (`emissive_glow`)
  g.box(MID_X - 19, GRADE, D_WALL + 3, MID_X + 19, GRADE + 2, D_WALL + 14, oakLight);
  for (const lx of [MID_X - 22, MID_X + 22]) {
    g.box(lx - 3, GRADE + 30, D_WALL + 3, lx + 3, GRADE + 32, D_WALL + 8, ironDark);
    g.box(lx - 2, GRADE + 33, D_WALL + 5, lx + 2, GRADE + 37, D_WALL + 8, 0xffd066, 'emissive_glow');
    g.box(lx - 3, GRADE + 38, D_WALL + 3, lx + 3, GRADE + 40, D_WALL + 9, bronzeTrim);
  }
  // North (-Z) Rear Cart Loading Doorway
  g.clearBox(MID_X - 13, GRADE + 1, C - 6, MID_X + 13, GRADE + 38, C + 6);
  g.box(MID_X - 16, GRADE + 38, C - 3, MID_X + 16, GRADE + 41, C + 3, oakDark);

  // Floor 2 Twin South Hayloft Hoist Hatches & Projecting West Oak Hoist Beam (z = 131..149)
  for (const hx of [WEST_CX, EAST_CX]) {
    g.clearBox(hx - 10, F2_Y + 5, D_WALL - 5, hx + 10, F2_Y + 34, D_WALL + 5);
    g.box(hx - 11, F2_Y + 3, D_WALL - 3, hx + 11, F2_Y + 5, D_WALL + 3, oakDark);
    g.box(hx - 11, F2_Y + 34, D_WALL - 3, hx + 11, F2_Y + 37, D_WALL + 3, oakDark);
  }
  // Heavy cantilevered oak hoist beam projecting south from West Bay gable at y = 106..110
  g.box(WEST_CX - 3, 106, D_WALL - 13, WEST_CX + 3, 110, 149, oakDark);
  g.box(WEST_CX - 2, 98, D_WALL + 2, WEST_CX + 2, 106, D_WALL + 6, oakBeam);
  g.box(WEST_CX - 3, 106, 146, WEST_CX + 3, 110, 149, ironDark);

  // 5. 10 Recessed Glazed Mullioned Windows (`glassPanes = 10`)
  const glassRecords = [];
  addGranaryWindow(g, 'front', D_WALL, 45, GRADE + 16, 10, 19, oakDark, stoneQuoin, glassRecords, isLod1);
  addGranaryWindow(g, 'front', D_WALL, 163, GRADE + 16, 10, 19, oakDark, stoneQuoin, glassRecords, isLod1);
  addGranaryWindow(g, 'front', D_WALL, 38, F2_Y + 14, 10, 18, oakDark, oakBeam, glassRecords, isLod1);
  addGranaryWindow(g, 'front', D_WALL, 170, F2_Y + 14, 10, 18, oakDark, oakBeam, glassRecords, isLod1);
  addGranaryWindow(g, 'rear', C, 51, GRADE + 16, 10, 19, oakDark, stoneQuoin, glassRecords, isLod1);
  addGranaryWindow(g, 'rear', C, 157, GRADE + 16, 10, 19, oakDark, stoneQuoin, glassRecords, isLod1);
  addGranaryWindow(g, 'left', A, 51, F2_Y + 14, 10, 18, oakDark, oakBeam, glassRecords, isLod1);
  addGranaryWindow(g, 'left', A, 96, F2_Y + 14, 10, 18, oakDark, oakBeam, glassRecords, isLod1);
  addGranaryWindow(g, 'right', B, 51, F2_Y + 14, 10, 18, oakDark, oakBeam, glassRecords, isLod1);
  addGranaryWindow(g, 'right', B, 96, F2_Y + 14, 10, 18, oakDark, oakBeam, glassRecords, isLod1);

  // 6. Twin Solid Watertight Slate-Blue Pitched Gable Roofs (y = PLATE..147, ridge along Z)
  const gableRise = 35;
  for (const bayCX of [WEST_CX, EAST_CX]) {
    for (let dy = 0; dy <= gableRise; dy += 1) {
      const span = Math.max(2, 43 - Math.round((dy / gableRise) * 41));
      const col = (dy % 6 === 0) ? slateLight : ((dy % 3 === 0) ? slateDeep : slateRoof);
      g.box(bayCX - span, PLATE + dy, C - 5, bayCX + span, PLATE + dy + 1, D_WALL + 5, col);
      // Oak gable bargeboard trim on South & North gable ends
      g.box(bayCX - span, PLATE + dy, D_WALL + 3, bayCX - span + 2, PLATE + dy + 1, D_WALL + 5, oakDark);
      g.box(bayCX + span - 2, PLATE + dy, D_WALL + 3, bayCX + span, PLATE + dy + 1, D_WALL + 5, oakDark);
      g.box(bayCX - span, PLATE + dy, C - 5, bayCX - span + 2, PLATE + dy + 1, C - 3, oakDark);
      g.box(bayCX + span - 2, PLATE + dy, C - 5, bayCX + span, PLATE + dy + 1, C - 3, oakDark);
    }
    // Copper ridge crest
    g.box(bayCX - 2, PLATE + gableRise + 1, C - 6, bayCX + 2, PLATE + gableRise + 3, D_WALL + 6, copperRoof);
    if (!isLod1) {
      // Exposed timber eaves rafters & copper ridge finials
      for (let rz = C - 3; rz <= D_WALL + 3; rz += 8) {
        g.box(bayCX - 43, PLATE - 2, rz, bayCX - 39, PLATE - 1, rz + 2, oakAged);
        g.box(bayCX + 39, PLATE - 2, rz, bayCX + 43, PLATE - 1, rz + 2, oakAged);
      }
      g.box(bayCX - 2, PLATE + gableRise + 4, D_WALL + 4, bayCX + 2, PLATE + gableRise + 6, D_WALL + 6, copperBright);
      g.box(bayCX - 2, PLATE + gableRise + 4, C - 6, bayCX + 2, PLATE + gableRise + 6, C - 4, copperBright);
    }
  }
  // Copper-sealed central valley gutter between the two roofs
  g.box(MID_X - 5, PLATE, C - 5, MID_X + 5, PLATE + 5, D_WALL + 5, copperRoof);

  // West Masonry Grain-Drying Kiln Chimney (y = 0..154) & East Roof Copper Ventilation Cupola (y = 146..163)
  g.box(A - 6, 0, 74, A + 2, 150, 86, stoneMid);
  g.box(A - 8, 150, 72, A + 3, 154, 88, stoneQuoin);
  if (!isLod1) {
    g.box(A - 7, 145, 73, A + 2, 147, 87, stoneWarm);
    g.box(A - 7, 110, 73, A + 2, 113, 87, stoneQuoin);
  }
  g.box(EAST_CX - 8, 146, HALL_CZ - 8, EAST_CX + 8, 158, HALL_CZ + 8, stoneQuoin);
  g.box(EAST_CX - 10, 158, HALL_CZ - 10, EAST_CX + 10, 160, HALL_CZ + 10, copperRoof);
  g.box(EAST_CX - 5, 161, HALL_CZ - 5, EAST_CX + 5, 163, HALL_CZ + 5, copperBright);

  // 7. Interior Granary Furnishings (Bulk Wheat Bins, Sieve Table, Tally Desk, Seed Vault, Lanterns)
  for (const bz of [45, 70]) {
    g.box(38, GRADE + 1, bz, 70, GRADE + 16, bz + 19, oakPlank);
    g.box(42, GRADE + 13, bz + 3, 67, GRADE + 18, bz + 16, bz === 45 ? strawGold : strawLight);
  }
  // Grain-sorting sieve table & stacked burlap wheat sacks
  g.box(61, GRADE + 1, 99, 86, GRADE + 13, 112, oakBeam);
  g.box(59, GRADE + 14, 98, 88, GRADE + 15, 114, oakLight);
  g.box(38, GRADE + 1, 102, 53, GRADE + 10, 117, burlapWarm);
  g.box(42, GRADE + 11, 106, 50, GRADE + 16, 114, burlapWarm);
  // Floor 1 East Bay: Harvest weigh-scale tally counter & iron-bound seed vault chest
  g.box(128, GRADE + 1, 90, 150, GRADE + 14, 102, oakBeam);
  g.box(126, GRADE + 15, 88, 152, GRADE + 16, 104, oakLight);
  g.box(128, GRADE + 1, 42, 147, GRADE + 13, 54, ironDark);
  g.box(128, GRADE + 6, 40, 147, GRADE + 8, 56, bronzeTrim);
  // Interior warm glowing lanterns (`emissive_glow` on 1F & 2F)
  g.box(EAST_CX - 2, F2_Y - 11, 80, EAST_CX + 2, F2_Y - 8, 84, 0xffd066, 'emissive_glow');
  g.box(EAST_CX, F2_Y - 7, 82, EAST_CX + 1, F2_Y, 82, ironDark);
  g.box(A + 2, PLATE - 3, 80, B - 2, PLATE - 1, 84, oakBeam);
  g.box(WEST_CX - 2, PLATE - 11, 80, WEST_CX + 2, PLATE - 8, 84, 0xffd066, 'emissive_glow');
  g.box(WEST_CX, PLATE - 7, 82, WEST_CX + 1, PLATE - 3, 82, ironDark);
  g.box(EAST_CX - 2, PLATE - 11, 80, EAST_CX + 2, PLATE - 8, 84, 0xffd066, 'emissive_glow');
  g.box(EAST_CX, PLATE - 7, 82, EAST_CX + 1, PLATE - 3, 82, ironDark);
  // Floor 2 Loft: Stacked bagged-flour & grain-drying racks
  g.box(38, F2_Y + 1, 45, 67, F2_Y + 14, 61, burlapWarm);
  g.box(125, F2_Y + 1, 45, 147, F2_Y + 14, 61, burlapWarm);

  // 8. East Forecourt Anti-Rodent Stone Cistern & Watering Trough (zero static water voxels -> v2 waterLayout)
  g.box(POOL_X0 - 3, 0, POOL_Z0 - 3, POOL_X1 + 3, POOL_RIM_Y, POOL_Z1 + 3, stoneMid);
  g.clearBox(POOL_X0, POOL_FLOOR_Y, POOL_Z0, POOL_X1, POOL_RIM_Y + 3, POOL_Z1);
  g.box(POOL_X0 - 3, POOL_RIM_Y, POOL_Z0 - 3, POOL_X1 + 3, POOL_RIM_Y, POOL_Z0 - 1, stoneQuoin);
  g.box(POOL_X0 - 3, POOL_RIM_Y, POOL_Z1 + 1, POOL_X1 + 3, POOL_RIM_Y, POOL_Z1 + 3, stoneQuoin);
  // Copper roof-gutter downspout feeding the forecourt stone cistern
  g.box(163, 19, D_WALL + 2, 166, PLATE, D_WALL + 5, copperRoof);
  g.box(163, 19, D_WALL + 2, 166, 22, POOL_Z0 + 2, copperRoof);

  // 9. 6 Harvest Guild Banners & Canvas Window Awnings (`clothParts`, pin: 'top', solid crossbars)
  const clothAnchors = [
    { axis: 'z', x: MID_X - 22, y: F2_Y + 29, z: D_WALL + 5, w: 0.65, h: 1.55, tint: 0xc2922e, phase: 0.2 },
    { axis: 'z', x: MID_X + 22, y: F2_Y + 29, z: D_WALL + 5, w: 0.65, h: 1.55, tint: 0x8f342d, phase: 0.9 },
    { axis: 'z', x: 50, y: GRADE + 38, z: D_WALL + 5, w: 1.05, h: 0.95, tint: 0xd9cdb2, phase: 1.5 },
    { axis: 'z', x: 168, y: GRADE + 38, z: D_WALL + 5, w: 1.05, h: 0.95, tint: 0xd9cdb2, phase: 2.1 },
    { axis: 'z', x: WEST_CX, y: F2_Y + 29, z: C - 5, w: 0.62, h: 1.45, tint: 0xc2922e, phase: 2.7 },
    { axis: 'z', x: EAST_CX, y: F2_Y + 29, z: C - 5, w: 0.62, h: 1.45, tint: 0x8f342d, phase: 3.3 },
  ];
  for (const b of clothAnchors) {
    const zWall = b.z > HALL_CZ ? D_WALL : C;
    g.box(b.x - 5, b.y, b.z - 2, b.x + 5, b.y + 2, b.z + 2, bronzeTrim);
    g.box(b.x - 2, b.y, Math.min(zWall, b.z), b.x + 2, b.y + 2, Math.max(zWall, b.z), bronzeTrim);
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
  

  // 10. Build 3 Real Separable Kinetic Sub-Meshes (scaled 1.6x to 0.0625m)
  // Sub-mesh A: Operable Oak-and-Iron Main Barn Unloading Gate Leaf (19x38x3)
  const gateGrid = new VoxelCraftGrid(19, 38, 3, { voxelSizeMeters: VS });
  gateGrid.box(0, 0, 0, 18, 37, 2, oakPlank);
  gateGrid.box(0, 0, 0, 2, 37, 2, oakDark);
  gateGrid.box(16, 0, 0, 18, 37, 2, oakDark);
  gateGrid.box(0, 0, 0, 18, 3, 2, ironDark);
  gateGrid.box(0, 34, 0, 18, 37, 2, ironDark);
  gateGrid.box(0, 18, 0, 18, 21, 2, ironDark);
  gateGrid.box(13, 16, 0, 15, 22, 2, bronzeTrim);
  const gatePivot = Object.freeze([toX(MID_X - 19), toY(GRADE + 1), toZ(D_WALL + 2)]);

  // Sub-mesh B: Swinging Forged-Iron Pulley Block & Slung Grain Sack (13x29x13)
  const hoistGrid = new VoxelCraftGrid(13, 29, 13, { voxelSizeMeters: VS });
  hoistGrid.box(5, 22, 5, 7, 28, 7, ironDark);
  hoistGrid.box(3, 18, 5, 9, 22, 7, bronzeTrim);
  hoistGrid.box(5, 10, 5, 7, 17, 7, burlapWarm);
  hoistGrid.box(2, 0, 2, 10, 9, 10, burlapWarm);
  hoistGrid.box(2, 5, 2, 10, 6, 10, oakDark);
  const hoistPivot = Object.freeze([toX(WEST_CX), toY(78), toZ(146)]);

  // Sub-mesh C: Wind-Reactive Harvest Wheat-Sheaf Weathervane atop East Cupola (19x16x6)
  const vaneGrid = new VoxelCraftGrid(19, 16, 6, { voxelSizeMeters: VS });
  vaneGrid.box(8, 0, 2, 10, 15, 3, ironDark);
  vaneGrid.box(0, 10, 2, 18, 11, 3, bronzeTrim);
  vaneGrid.box(0, 8, 2, 5, 13, 3, strawGold);
  vaneGrid.box(14, 10, 2, 18, 13, 3, bronzeTrim);
  const vanePivot = Object.freeze([toX(EAST_CX), toY(163), toZ(HALL_CZ)]);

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

function _buildRoomKitBase(...args) {
  const h = _buildDryRaw(...args);
  if (h && typeof h === 'object') {
    h.fluidContainers = fluidContainers;
    h.fluidSources = fluidSources;
    if (h.interiorMeta && typeof h.interiorMeta === 'object' && !Object.isFrozen(h.interiorMeta)) {
      h.interiorMeta.fluidContainers = fluidContainers;
    }
  }
  return h;
}

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0,1]);
const _ROOMKIT_STATUS = "partial";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[11.375,10.25,8.875],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.579,0,0],"yaw":0,"sizeM":[1.8,1.8,0.4],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-2.212,0,0],"yaw":0,"sizeM":[0.99,4.3,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-2.579,0,0],"yaw":0,"sizeM":[0.99,4.3,3.27],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,4.1,1.14]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_sales_hall","floorId":0,"kind":"hall","x":-2.212,"z":0,"hx":2.3755,"hz":3.3375,"floorY":0,"ceiling":3.92},{"roomId":"f0_ledger_counter","floorId":0,"kind":"counter","x":2.3955,"z":-1.5452,"hx":2.192,"hz":1.7923,"floorY":0,"ceiling":3.92},{"roomId":"f0_goods_vault","floorId":0,"kind":"storage","x":2.3955,"z":1.8123,"hx":2.192,"hz":1.5253,"floorY":0,"ceiling":3.92},{"roomId":"f1_merchant_office","floorId":1,"kind":"office","x":-2.212,"z":0,"hx":2.3755,"hz":3.3375,"floorY":4.1,"ceiling":3.92},{"roomId":"f1_sample_gallery","floorId":1,"kind":"hall","x":2.3955,"z":0,"hx":2.192,"hz":3.3375,"floorY":4.1,"ceiling":3.92}],"connectors":[{"id":"door_plan_primary_f0_0_1","kind":"doorway","from":"f0_sales_hall","to":"f0_ledger_counter","points":[[-0.7867,0,-1.5452],[1.0803,0,-1.5452]]},{"id":"door_plan_primary_f0_1_2","kind":"doorway","from":"f0_ledger_counter","to":"f0_goods_vault","points":[[2.3955,0,-0.4698],[2.3955,0,0.8971]]},{"id":"door_plan_primary_f1_0_1","kind":"doorway","from":"f1_merchant_office","to":"f1_sample_gallery","points":[[-0.7867,4.1,0],[1.0803,4.1,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_sales_hall","to":"f1_merchant_office"}],"targets":[{"id":"target_f0_sales_hall","kind":"room","at":[-2.212,0,0]},{"id":"target_f0_ledger_counter","kind":"room","at":[2.3955,0,-1.5452]},{"id":"target_f0_goods_vault","kind":"room","at":[2.3955,0,1.8123]},{"id":"target_f1_merchant_office","kind":"room","at":[-2.212,4.1,0]},{"id":"target_f1_sample_gallery","kind":"room","at":[2.3955,4.1,0]}],"parts":[{"id":"finish_trim","roomId":"f0_sales_hall"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,4.1,1.14]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_sales_hall","floorId":0,"kind":"hall","x":-2.579,"z":0,"hx":2.0085,"hz":3.3375,"floorY":0,"ceiling":3.92},{"roomId":"f0_ledger_counter","floorId":0,"kind":"counter","x":2.0285,"z":-1.8122,"hx":2.559,"hz":1.5253,"floorY":0,"ceiling":3.92},{"roomId":"f0_goods_vault","floorId":0,"kind":"storage","x":2.0285,"z":1.5453,"hx":2.559,"hz":1.7923,"floorY":0,"ceiling":3.92},{"roomId":"f1_merchant_office","floorId":1,"kind":"office","x":-2.579,"z":0,"hx":2.0085,"hz":3.3375,"floorY":4.1,"ceiling":3.92},{"roomId":"f1_sample_gallery","floorId":1,"kind":"hall","x":2.0285,"z":0,"hx":2.559,"hz":3.3375,"floorY":4.1,"ceiling":3.92}],"connectors":[{"id":"door_plan_alt_f0_0_1","kind":"doorway","from":"f0_sales_hall","to":"f0_ledger_counter","points":[[-1.3739,0,-1.8122],[0.4931,0,-1.8122]]},{"id":"door_plan_alt_f0_1_2","kind":"doorway","from":"f0_ledger_counter","to":"f0_goods_vault","points":[[2.0285,0,-0.897],[2.0285,0,0.4699]]},{"id":"door_plan_alt_f1_0_1","kind":"doorway","from":"f1_merchant_office","to":"f1_sample_gallery","points":[[-1.3739,4.1,0],[0.4931,4.1,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_sales_hall","to":"f1_merchant_office"}],"targets":[{"id":"target_f0_sales_hall","kind":"room","at":[-2.579,0,0]},{"id":"target_f0_ledger_counter","kind":"room","at":[2.0285,0,-1.8122]},{"id":"target_f0_goods_vault","kind":"room","at":[2.0285,0,1.5453]},{"id":"target_f1_merchant_office","kind":"room","at":[-2.579,4.1,0]},{"id":"target_f1_sample_gallery","kind":"room","at":[2.0285,4.1,0]}],"parts":[{"id":"finish_trim","roomId":"f0_sales_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = args[0] === ctx ? _buildRoomKitBase(entryId, ctx) : _buildRoomKitBase(...args);
  if (handle && typeof handle === 'object') {
    const layout = ctx?.layout;
    const variantKey = layout?.variantKey ?? null;
    const altPlan = (layout?.planId === 'plan_alt') || (Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'plan' && s?.variantId === 'plan_alt'));
    const altTrim = Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'finish_trim' && s?.variantId === 'trim_weathered');
    if (altPlan || altTrim) {
      const bufs = Array.isArray(handle.object3D?.buffers) && handle.object3D.buffers.length
        ? handle.object3D.buffers
        : Array.isArray(handle.buffers) && handle.buffers.length
          ? handle.buffers
          : (handle.object3D?.children ?? []).flatMap((c) => c?.buffers ?? []);
      for (const b of bufs) {
        if (b?.colors && b.colors.length >= 3) {
          const rMul = (altTrim ? 0.94 : 1.0) * (altPlan ? 0.97 : 1.0);
          const gMul = (altTrim ? 0.96 : 1.0) * (altPlan ? 0.99 : 1.0);
          const bMul = (altTrim ? 1.02 : 1.0) * (altPlan ? 0.95 : 1.0);
          b.colors[0] = Math.max(0, Math.min(1, b.colors[0] * rMul));
          b.colors[1] = Math.max(0, Math.min(1, b.colors[1] * gMul));
          b.colors[2] = Math.max(0, Math.min(1, b.colors[2] * bMul));
          break;
        }
      }
    }
    const prevMeta = (handle.interiorMeta && typeof handle.interiorMeta === 'object') ? handle.interiorMeta : {};
    const floors = Array.isArray(prevMeta.floors) && prevMeta.floors.length ? prevMeta.floors : _ROOMKIT_FLOORS;
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors, roomKitStatus: _ROOMKIT_STATUS });
    if (!handle.roomKit) handle.roomKit = roomKit;
  }
  return handle;
}
export const buildVisual = build;
