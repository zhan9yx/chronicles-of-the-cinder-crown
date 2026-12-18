/**
 * @file src/content/packs/settlement_layouts/living_town_streets_and_squares/p4s2_coach_relay_post.js
 * Unified Variant B (VS = 0.0625m) Building Upgrade:
 * `c8_str_coach_relay_post` - 马车换乘驿 (Street-Corner Coach Relay Waiting Post).
 *
 * In-place S = 1.6 micro-voxel refinement with `paint()` surface craft and
 * `ArchitecturalRelief` (`wallFrame`, `archRing`, `steppedPier`):
 *  - Grounded cobblestone street-corner coach pad (`12.0m x 10.4m x 8.8m`, VS = 0.0625m),
 *    stone wainscot & half-timbered 1-story waiting hall with `steppedPier` corner/portal
 *    piers, South portal `archRing`, and projecting +Z timber waiting veranda with rafter tails.
 *  - Solid watertight blue-slate pitched gable roof and veranda lean-to roof crowned by
 *    central copper-capped cupola finial and grounded west brick hearth chimney with corbeled cap.
 *  - Interior passable waiting hall, forecourt horse-watering trough (`waterLayout` v2),
 *    4 glowing lanterns, 8 glazed windows (`glassPanes`), 6 banners/awnings (`clothParts`),
 *    and 3 separable kinetic sub-meshes (`relay_station_door_leaf`, `coach_route_signboard`,
 *    `relay_roof_weathervane`). Zero top-level build/grid side effects.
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

export const entryId = 'c8_str_coach_relay_post';

const VS = 0.0625;
const W = 192;
const H = 141;
const D = 166;

const MID_X = 96;

// Main 1-story coach relay waiting hall footprint
const A = 32;
const B = 160;
const C = 22;
const D_WALL = 93;
const HALL_CZ = 58;

const GRADE = 3; // 0.1875m
const PLATE = 64; // 4.00m

// Forecourt carved bluestone horse-watering trough (strict v2 waterLayout, zero static water voxels)
const POOL_X0 = 26;
const POOL_X1 = 58;
const POOL_Z0 = 131;
const POOL_Z1 = 144;
const POOL_FLOOR_Y = 6;
const POOL_LEVEL_Y = 13;
const POOL_RIM_Y = 16;

const DOOR_NODE = 'relay_station_door_leaf';
const SIGN_NODE = 'coach_route_signboard';
const VANE_NODE = 'relay_roof_weathervane';

export const spec = Object.freeze({
  id: entryId,
  name: '马车换乘驿',
  nameEn: 'Street-Corner Coach Relay Waiting Post',
  category: 'building',
  subCategory: 'town_street_transit_post',
  polityId: 'kingdom_morningstar',
  buildingRole: 'caravan_gate',
  footprintM: Object.freeze([12.0, 10.4]),
  heightM: 8.8,
  voxelSizeMeters: VS,
  stories: 1,
  frontDir: '+Z',
  doorClearWidthM: 1.8,
  doorClearHeightM: 2.6,
  groundOffsetY: 0,
  style: 'morningstar_street_corner_half_timber_coach_post',
});

export const facadePlan = Object.freeze({
  front: Object.freeze({
    facing: '+Z',
    composition: 'projecting_timber_waiting_veranda_with_stepped_stone_portal_and_coach_forecourt',
    openings: Object.freeze(['south_waiting_hall_portal', 'front_windows_2']),
    ornament: Object.freeze(['veranda_oak_colonnade', 'twin_veranda_lanterns', 'coach_route_signboard', 'veranda_awnings_and_pennants', 'forecourt_horse_trough_and_mounting_stone']),
  }),
  rear: Object.freeze({
    facing: '-Z',
    composition: 'stone_wainscot_and_half_timber_rear_wall_with_mullioned_windows_and_heraldic_banners',
    openings: Object.freeze(['rear_windows_2']),
    ornament: Object.freeze(['dressed_stone_quoins', 'timber_bracing', 'rear_coach_banners']),
  }),
  left: Object.freeze({
    facing: '-X',
    composition: 'west_gable_flank_with_grounded_brick_hearth_chimney_and_flanking_windows',
    openings: Object.freeze(['west_windows_2']),
    ornament: Object.freeze(['brick_hearth_chimney', 'gable_oak_bargeboards', 'stone_plinth_trim']),
  }),
  right: Object.freeze({
    facing: '+X',
    composition: 'east_gable_flank_with_fodder_hay_crib_hitching_rail_and_mullioned_windows',
    openings: Object.freeze(['east_windows_2']),
    ornament: Object.freeze(['east_fodder_crib', 'gable_oak_bargeboards', 'cantilevered_signboard_bracket']),
  }),
});

export const interiorMeta = Object.freeze({
  hasInterior: true,
  passable: true,
  stories: 1,
  clearHeadroomM: Object.freeze([3.4]),
  zones: Object.freeze([
    Object.freeze({ id: 'south_waiting_veranda', floor: 0, purpose: 'sheltered_passenger_benches_and_coach_boarding' }),
    Object.freeze({ id: 'north_dispatch_counter', floor: 0, purpose: 'travel_pass_inspection_and_route_dispatch' }),
    Object.freeze({ id: 'west_hearth_lounge', floor: 0, purpose: 'warm_brick_stove_and_passenger_waiting_bench' }),
    Object.freeze({ id: 'east_baggage_vault', floor: 0, purpose: 'waybill_strongbox_and_passenger_luggage_rack' }),
  ]),
});

function makeSocket(id, kind, label, pos, approachOffset, facing, part) {
  const [x, y, z] = pos;
  const [ax, ay, az] = approachOffset;
  const ap = Object.freeze({ x: +(x + ax).toFixed(3), y: +(y + ay).toFixed(3), z: +(z + az).toFixed(3) });
  const cp = Object.freeze({ x, y, z });
  return Object.freeze({
    id,
    kind,
    label,
    facing,
    ...(part ? { part } : {}),
    position: Object.freeze([x, y, z]),
    approachLocal: Object.freeze({ position: ap }),
    contactLocal: Object.freeze({ position: cp }),
    exitLocal: Object.freeze({ position: ap }),
  });
}

export const furnishingMeta = Object.freeze({
  style: 'morningstar_coach_relay_post',
  storageProfile: Object.freeze({
    id: 'waybill_strongbox',
    kind: 'iron_bound_waybill_strongbox',
    slots: 20,
    tags: Object.freeze(['waybills', 'travel_passes', 'luggage', 'coach_parcels']),
  }),
  interactionSockets: Object.freeze([
    makeSocket('relay_door_operate', 'door', '开关驿厅木门', [0.0, 1.3, 0.7], [0, 0, 0.9], '+Z', DOOR_NODE),
    makeSocket('waybill_dispatch_desk', 'counter', '核对路引登记', [0.0, 1.0, -2.5], [0, 0, 0.8], '+Z'),
    makeSocket('waybill_strongbox', 'storage', '开启行囊路引铁柜', [3.0, 0.9, -2.5], [-0.8, 0, 0], '-X'),
    makeSocket('veranda_west_bench', 'seat', '候车廊西条凳歇脚', [-2.6, 0.5, 1.2], [0, 0, 0.7], '+Z'),
    makeSocket('veranda_east_bench', 'seat', '候车廊东条凳歇脚', [2.6, 0.5, 1.2], [0, 0, 0.7], '+Z'),
    makeSocket('forecourt_horse_trough', 'water', '饮马石槽取水饮马', [-3.4, 0.8, 3.4], [0, 0, 0.8], '+Z'),
    makeSocket('route_timetable_board', 'text', '查阅驿路车次牌', [0.0, 2.2, -3.4], [0, 0, 0.9], '+Z'),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: DOOR_NODE,
    node: DOOR_NODE,
    label: '驿厅橡木门扉',
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([-1.0, 0.3, 0.7]),
    minAngle: 0,
    maxAngle: 1.55,
    speed: 2.2,
    phase: 0,
  }),
  Object.freeze({
    id: SIGN_NODE,
    node: SIGN_NODE,
    label: '铁艺驿站马车招牌',
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([4.4, 2.0, 2.1]),
    amplitude: 0.14,
    speed: 1.45,
    phase: 0.5,
  }),
  Object.freeze({
    id: VANE_NODE,
    node: VANE_NODE,
    label: '屋脊铜号风向标',
    mode: 'wind',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([0.0, 7.6, -1.6]),
    amplitude: 0.42,
    speed: 0.85,
    phase: 1.1,
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'relay_door_operate', kind: 'door', socket: 'relay_door_operate', node: DOOR_NODE, at: Object.freeze([0.0, 1.3, 0.7]) }),
    Object.freeze({ id: 'waybill_dispatch_desk', kind: 'counter', socket: 'waybill_dispatch_desk', at: Object.freeze([0.0, 1.0, -2.5]) }),
    Object.freeze({
      id: 'waybill_strongbox',
      kind: 'storage',
      socket: 'waybill_strongbox',
      at: Object.freeze([3.0, 0.9, -2.5]),
      slots: 20,
      accepts: Object.freeze(['waybills', 'travel_passes', 'luggage', 'coach_parcels']),
    }),
    Object.freeze({ id: 'veranda_west_bench', kind: 'seat', socket: 'veranda_west_bench', at: Object.freeze([-2.6, 0.5, 1.2]) }),
    Object.freeze({ id: 'veranda_east_bench', kind: 'seat', socket: 'veranda_east_bench', at: Object.freeze([2.6, 0.5, 1.2]) }),
    Object.freeze({ id: 'forecourt_horse_trough', kind: 'water', socket: 'forecourt_horse_trough', at: Object.freeze([-3.4, 0.8, 3.4]) }),
    Object.freeze({ id: 'route_timetable_board', kind: 'text', socket: 'route_timetable_board', at: Object.freeze([0.0, 2.2, -3.4]) }),
  ]),
});

function computeOccupiedBounds(g) {
  const gx = g.dimX ?? g.w ?? g.width;
  const gy = g.dimY ?? g.h ?? g.height;
  const gz = g.dimZ ?? g.d ?? g.depth;
  let minX = gx;
  let maxX = -1;
  let minY = gy;
  let maxY = -1;
  let minZ = gz;
  let maxZ = -1;
  for (let z = 0; z < gz; z += 1) {
    for (let y = 0; y < gy; y += 1) {
      for (let x = 0; x < gx; x += 1) {
        if (g.get(x, y, z) !== 0) {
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
  return {
    cx: (minX + maxX + 1) * 0.5,
    cz: (minZ + maxZ + 1) * 0.5,
    minY,
  };
}

function buildKineticSubNode(name, subGrid, pivot, lodLevel) {
  const handle = buildCraftAssetHandle(`${entryId}_${name}`, subGrid, {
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

function addRelayWindow(g, side, wallCoord, uStart, yStart, widthU, heightY, frameCol, sillCol, glassRecords) {
  const uMid = uStart + widthU * 0.5;
  const yMid = yStart + heightY * 0.5;
  if (side === 'front' || side === 'rear') {
    const z0 = wallCoord - 3;
    const z1 = wallCoord + 3;
    g.box(uStart - 2, yStart - 2, z0, uStart + widthU + 1, yStart + heightY + 1, z1, frameCol);
    g.clearBox(uStart, yStart, z0 - 2, uStart + widthU - 1, yStart + heightY - 1, z1 + 2);
    g.box(uStart - 3, yStart - 3, z0 - 2, uStart + widthU + 2, yStart - 1, z1 + 2, sillCol);
    g.box(uStart - 3, yStart + heightY, z0 - 2, uStart + widthU + 2, yStart + heightY + 2, z1 + 2, sillCol);
    const xm = Math.floor(uMid);
    const ym = Math.floor(yMid);
    g.box(xm, yStart, wallCoord, xm, yStart + heightY - 1, wallCoord, frameCol);
    g.box(uStart, ym, wallCoord, uStart + widthU - 1, ym, wallCoord, frameCol);
    glassRecords.push({
      axis: 'z',
      x: uMid,
      y: yMid,
      z: wallCoord + 0.5,
      w: +(widthU * VS).toFixed(3),
      h: +(heightY * VS).toFixed(3),
    });
  } else {
    const x0 = wallCoord - 3;
    const x1 = wallCoord + 3;
    g.box(x0, yStart - 2, uStart - 2, x1, yStart + heightY + 1, uStart + widthU + 1, frameCol);
    g.clearBox(x0 - 2, yStart, uStart, x1 + 2, yStart + heightY - 1, uStart + widthU - 1);
    g.box(x0 - 2, yStart - 3, uStart - 3, x1 + 2, yStart - 1, uStart + widthU + 2, sillCol);
    g.box(x0 - 2, yStart + heightY, uStart - 3, x1 + 2, yStart + heightY + 2, uStart + widthU + 2, sillCol);
    const zm = Math.floor(uMid);
    const ym = Math.floor(yMid);
    g.box(wallCoord, yStart, zm, wallCoord, yStart + heightY - 1, zm, frameCol);
    g.box(wallCoord, ym, uStart, wallCoord, ym, uStart + widthU - 1, frameCol);
    glassRecords.push({
      axis: 'x',
      x: wallCoord + 0.5,
      y: yMid,
      z: uMid,
      w: +(widthU * VS).toFixed(3),
      h: +(heightY * VS).toFixed(3),
    });
  }
}


// Blueprint 402B: pure-data dry closed-shell fluid container sidecar
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: "coach_horse_trough",
    closedShell: true,
    initialMass: 0,
    capacityL: 1016,
    spillRimY: 1,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "coach_horse_trough_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: -3.3438,
          y: 1,
          z: 3.4375,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 0.325,
      }),
      Object.freeze({
        id: "coach_horse_trough_inlet",
        kind: "inlet",
        localPos: Object.freeze({
          x: -3.3438,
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
    id: "coach_horse_trough_source",
    kind: "spout_inlet",
    flowRateLs: 1.5,
    localPos: Object.freeze({
      x: -3.3438,
      y: 1.25,
      z: 3.4375,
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
  const g = grid(W, H, D, VS);

  // VoxelV3SurfaceCraft procedural material palette (20 distinct surfaces for 6.25cm craft)
  const cobbleDark = paint('ashlar', 0x4b5158);
  const cobbleMid = paint('ashlar', 0x6c737b);
  const cobbleWarm = paint('ashlar', 0x7b7870);
  const stoneLight = paint('ashlar', 0x9a9f9c);
  const stoneQuoin = paint('ashlar', 0xb6b9b1);
  const bluestone = paint('ashlar', 0x5d6e7b);
  const plasterCream = paint('plaster', 0xe1d6be);
  const plasterShade = paint('plaster', 0xd1c4a8);
  const oakDark = paint('timber', 0x4c311f);
  const oakBeam = paint('timber', 0x6c482c);
  const oakPlank = paint('timber', 0x916740);
  const oakLight = paint('timber', 0xb08456);
  const slateBlue = paint('tile', 0x3a4d60);
  const slateMid = paint('tile', 0x475c70);
  const slateDeep = paint('tile', 0x283645);
  const brickWarm = paint('ashlar', 0x8e4b3a);
  const brickDark = paint('ashlar', 0x723b2d);
  const ironDark = paint('metal', 0x2c3035);
  const bronzeTrim = paint('metal', 0xb98d3c);
  const strawGold = paint('thatch', 0xd2ad4c);
  const crimsonCloth = paint('silk', 0x8f2b29);

  // 1. Grounded Street-Corner Cobblestone Coach Pad & Carriage Lane (y = 0..3)
  g.box(3, 0, 3, W - 4, GRADE, D - 4, cobbleDark);
  g.box(6, GRADE, 6, W - 7, GRADE, D - 7, cobbleMid);
  for (let px = 10; px <= W - 11; px += 6) {
    const tone = (px % 18 === 0) ? stoneLight : (px % 12 === 0) ? cobbleWarm : cobbleMid;
    g.box(px, GRADE, 125, px + 4, GRADE, 158, tone);
  }
  g.box(6, GRADE, 123, W - 7, GRADE, 124, stoneQuoin);
  g.box(6, GRADE, 160, W - 7, GRADE, 161, stoneQuoin);
  // Raised dressed-stone plinth beneath main hall & waiting veranda
  g.box(A - 3, 0, C - 3, B + 3, GRADE + 2, 120, stoneLight);
  // Warm planked interior floor inside the waiting hall
  for (let pz = C + 5; pz <= D_WALL - 5; pz += 3) {
    g.box(A + 5, GRADE, pz, B - 5, GRADE + 1, pz + 2, (pz % 6 === 0) ? oakPlank : oakLight);
  }

  // 2. Main 1-Story Stone-Wainscot & Half-Timbered Coach Relay Waiting Hall (y = 5..64)
  g.box(A, GRADE + 2, C, B, 24, D_WALL, stoneLight);
  g.clearBox(A + 5, GRADE + 2, C + 5, B - 5, 24, D_WALL - 5);
  // Dressed-stone belt course (y = 24..26)
  g.box(A - 2, 24, C - 2, B + 2, 26, D_WALL + 2, stoneQuoin);
  g.clearBox(A + 5, 24, C + 5, B - 5, 26, D_WALL - 5);
  // Upper warm cream half-timbered plaster walls (y = 27..64)
  g.box(A, 27, C, B, PLATE, D_WALL, (x, y, z) => ((y > 54) ? plasterShade(x, y, z) : plasterCream(x, y, z)));
  g.clearBox(A + 5, 27, C + 5, B - 5, PLATE - 2, D_WALL - 5);

  // Corner stone quoins & half-timber vertical studs
  for (const px of [A, 64, MID_X, 128, B]) {
    g.box(px - 2, GRADE + 2, C - 2, px + 2, 26, C + 2, stoneQuoin);
    g.box(px - 2, GRADE + 2, D_WALL - 2, px + 2, 26, D_WALL + 2, stoneQuoin);
    g.box(px - 2, 27, C - 2, px + 2, PLATE, C + 2, oakDark);
    g.box(px - 2, 27, D_WALL - 2, px + 2, PLATE, D_WALL + 2, oakDark);
  }
  for (const pz of [C, 45, HALL_CZ, 70, D_WALL]) {
    g.box(A - 2, GRADE + 2, pz - 2, A + 2, 26, pz + 2, stoneQuoin);
    g.box(B - 2, GRADE + 2, pz - 2, B + 2, 26, pz + 2, stoneQuoin);
    g.box(A - 2, 27, pz - 2, A + 2, PLATE, pz + 2, oakDark);
    g.box(B - 2, 27, pz - 2, B + 2, PLATE, pz + 2, oakDark);
  }
  // Horizontal timber eaves plate & decorative half-timber knee rail
  g.box(A - 2, PLATE - 3, C - 2, B + 2, PLATE, C + 2, oakBeam);
  g.box(A - 2, PLATE - 3, D_WALL - 2, B + 2, PLATE, D_WALL + 2, oakBeam);
  g.box(A - 2, PLATE - 3, C - 2, A + 2, PLATE, D_WALL + 2, oakBeam);
  g.box(B - 2, PLATE - 3, C - 2, B + 2, PLATE, D_WALL + 2, oakBeam);

  // Interior timber ceiling joists
  for (let jx = A + 13; jx <= B - 13; jx += 19) {
    g.box(jx, 60, C + 5, jx + 2, 62, D_WALL - 5, oakBeam);
  }

  // 3. ArchitecturalRelief: South Stepped-Pier Waiting Hall Portal + Rear/East Buttress Piers
  g.clearBox(MID_X - 16, GRADE + 2, D_WALL - 6, MID_X + 16, GRADE + 43, D_WALL + 6);
  const frontStamp = wallFrame(g, 'front', D_WALL);
  const rearStamp = wallFrame(g, 'rear', C);
  const eastStamp = wallFrame(g, 'right', B);
  steppedPier(frontStamp, {
    center: MID_X - 19, base: GRADE, spring: GRADE + 29, half: 3,
    stone: cobbleMid, trim: stoneQuoin,
  });
  steppedPier(frontStamp, {
    center: MID_X + 19, base: GRADE, spring: GRADE + 29, half: 3,
    stone: cobbleMid, trim: stoneQuoin,
  });
  archRing(frontStamp, {
    center: MID_X, spring: GRADE + 27, radius: 16, thickness: 3, depth: 5,
    stone: stoneQuoin, joint: cobbleDark, key: bronzeTrim,
  });
  // Rear & East stepped stone piers grounding the half-timbered corners
  steppedPier(rearStamp, { center: MID_X, base: GRADE, spring: 26, half: 3, stone: cobbleMid, trim: stoneQuoin });
  steppedPier(eastStamp, { center: HALL_CZ, base: GRADE, spring: 26, half: 3, stone: cobbleMid, trim: stoneQuoin });
  // Dressed stone threshold step into waiting hall
  g.box(MID_X - 18, GRADE, D_WALL - 2, MID_X + 18, GRADE + 2, D_WALL + 3, stoneQuoin);

  // 4. Projecting South (+Z) Timber Waiting Veranda / Arcade (x = 29..163, z = 93..118)
  for (const vx of [35, 67, 125, 157]) {
    g.box(vx - 3, GRADE, 113, vx + 3, GRADE + 5, 120, stoneQuoin);
    g.box(vx - 2, GRADE + 5, 115, vx + 2, 54, 118, oakDark);
    g.box(vx - 5, 48, 115, vx - 3, 53, 118, oakBeam);
    g.box(vx + 3, 48, 115, vx + 5, 53, 118, oakBeam);
    g.box(vx - 2, 53, D_WALL, vx + 2, 55, 118, oakBeam);
  }
  g.box(29, 53, 115, 163, 56, 118, oakDark);
  // Solid watertight blue-slate lean-to veranda roof (z = 93..122)
  for (let vz = 93; vz <= 122; vz += 1) {
    const ry = 66 - Math.floor(((vz - 93) * 11) / 29);
    const col = (vz % 3 === 0) ? slateMid : (vz % 2 === 0) ? slateBlue : slateDeep;
    g.box(27, ry - 2, vz, 165, ry, vz, col);
  }
  // Exposed veranda rafter tails & bronze gutter
  for (let rx = 31; rx <= 161; rx += 10) {
    g.box(rx, 52, 116, rx + 1, 53, 122, oakDark);
  }
  g.box(27, 53, 121, 165, 55, 122, bronzeTrim);

  // Sheltered Veranda Wooden Passenger Waiting Benches
  for (const [bx0, bx1] of [[38, 70], [122, 154]]) {
    g.box(bx0 + 2, GRADE + 2, 98, bx0 + 5, GRADE + 6, 104, oakDark);
    g.box(bx1 - 5, GRADE + 2, 98, bx1 - 2, GRADE + 6, 104, oakDark);
    g.box(bx0, GRADE + 6, 98, bx1, GRADE + 8, 106, oakPlank);
    g.box(bx0, GRADE + 8, 96, bx1, GRADE + 16, 98, oakLight);
    g.box(bx0, GRADE + 8, 98, bx0 + 2, GRADE + 13, 106, oakDark);
    g.box(bx1 - 2, GRADE + 8, 98, bx1, GRADE + 13, 106, oakDark);
  }

  // Twin Warm Glowing Veranda Lanterns + Central Hanging Veranda Lantern
  for (const lx of [67, 125]) {
    g.box(lx - 2, 34, 118, lx + 2, 35, 123, ironDark);
    g.box(lx - 2, 36, 120, lx + 2, 40, 123, 0xffd066, 'emissive_glow');
    g.box(lx - 3, 41, 118, lx + 3, 43, 125, bronzeTrim);
  }
  g.box(MID_X, 51, 105, MID_X + 1, 58, 106, ironDark);
  g.box(MID_X - 2, 45, 104, MID_X + 2, 46, 107, ironDark);
  g.box(MID_X - 2, 47, 104, MID_X + 2, 50, 107, 0xffd066, 'emissive_glow');
  g.box(MID_X - 3, 51, 102, MID_X + 3, 52, 109, bronzeTrim);

  // Cantilevered Wrought-Iron Signboard Bracket at SE Veranda Corner
  g.box(157, 50, 117, 174, 52, 117, ironDark);
  g.box(158, 45, 117, 163, 50, 117, ironDark);
  g.box(173, 48, 117, 174, 53, 117, bronzeTrim);

  // 5. Solid Watertight Blue-Slate Pitched Gable Roof (y = 64..107) & Central Cupola Finial
  for (let dz = 0; dz <= 42; dz += 1) {
    const ry = 106 - dz;
    const zN = HALL_CZ - dz;
    const zS = HALL_CZ + dz;
    const col = (dz % 3 === 0) ? slateMid : (dz % 2 === 0) ? slateBlue : slateDeep;
    g.box(A - 6, ry - 2, zN, B + 6, ry + 1, zN, col);
    g.box(A - 6, ry - 2, zS, B + 6, ry + 1, zS, col);
    if (dz <= 35) {
      g.box(A, PLATE, zN, A + 3, ry - 1, zS, plasterCream);
      g.box(B - 3, PLATE, zN, B, ry - 1, zS, plasterCream);
    }
    g.box(A - 5, ry - 2, zN, A - 2, ry + 1, zN, oakDark);
    g.box(A - 5, ry - 2, zS, A - 2, ry + 1, zS, oakDark);
    g.box(B + 2, ry - 2, zN, B + 5, ry + 1, zN, oakDark);
    g.box(B + 2, ry - 2, zS, B + 5, ry + 1, zS, oakDark);
  }
  // Eaves rafter tails along North roof overhang
  for (let rx = A - 4; rx <= B + 4; rx += 10) {
    g.box(rx, PLATE - 2, HALL_CZ - 42, rx + 1, PLATE - 1, C, oakDark);
  }
  g.box(A - 2, PLATE, HALL_CZ - 2, A + 2, 102, HALL_CZ + 2, oakDark);
  g.box(B - 2, PLATE, HALL_CZ - 2, B + 2, 102, HALL_CZ + 2, oakDark);
  g.box(A - 6, 107, HALL_CZ - 2, B + 6, 109, HALL_CZ + 2, bronzeTrim);

  // Central Timber-and-Bronze Roof Cupola Finial
  g.box(MID_X - 6, 104, HALL_CZ - 6, MID_X + 6, 114, HALL_CZ + 6, oakDark);
  g.clearBox(MID_X - 3, 109, HALL_CZ - 3, MID_X + 3, 112, HALL_CZ + 3);
  g.box(MID_X - 8, 115, HALL_CZ - 8, MID_X + 8, 117, HALL_CZ + 8, slateDeep);
  g.box(MID_X - 5, 118, HALL_CZ - 5, MID_X + 5, 120, HALL_CZ + 5, slateBlue);
  g.box(MID_X - 2, 120, HALL_CZ - 2, MID_X + 2, 122, HALL_CZ + 2, bronzeTrim);

  // 6. Grounded West Brick Hearth Stove & Chimney with Corbeled Cap
  g.box(24, 0, 50, 35, 118, 66, (x, y, z) => ((((y / 4) | 0) & 1) === 0 ? brickWarm(x, y, z) : brickDark(x, y, z)));
  g.box(23, 116, 49, 36, 118, 67, stoneQuoin);
  g.box(22, 119, 48, 37, 122, 68, stoneQuoin);
  g.clearBox(27, 116, 53, 32, 123, 62);
  g.box(35, GRADE + 2, 51, 43, 24, 64, brickWarm);
  g.clearBox(37, GRADE + 3, 54, 45, 18, 61);
  g.box(37, GRADE + 3, 56, 40, GRADE + 6, 59, 0xff8a30, 'emissive_glow');
  g.box(35, 24, 50, 45, 26, 66, oakDark);

  // 7. Interior Furnishings
  g.box(70, GRADE + 2, 37, 122, 19, 45, oakBeam);
  g.box(69, 19, 35, 123, 21, 46, oakLight);
  g.box(77, 22, 38, 86, 24, 43, plasterCream);
  g.box(109, 22, 38, 114, 24, 43, bronzeTrim);
  g.box(MID_X - 2, 22, 40, MID_X + 2, 23, 43, ironDark);
  g.box(MID_X - 2, 24, 40, MID_X + 2, 27, 43, 0xffd066, 'emissive_glow');
  g.box(MID_X - 2, 28, 40, MID_X + 2, 29, 43, bronzeTrim);
  g.box(74, 30, 27, 118, 50, 29, oakDark);
  g.box(77, 34, 29, 115, 46, 29, plasterCream);
  g.box(80, 43, 29, 112, 44, 29, crimsonCloth);

  // East Iron-Bound Waybill & Baggage Strongbox
  g.box(134, GRADE + 2, 34, 152, 21, 48, oakDark);
  g.box(134, GRADE + 2, 34, 152, 7, 48, ironDark);
  g.box(134, 18, 34, 152, 21, 48, ironDark);
  g.box(141, 11, 48, 146, 16, 50, bronzeTrim);
  // East Passenger Luggage Rack
  g.box(136, GRADE + 2, 58, 152, 22, 80, oakBeam);
  g.clearBox(138, GRADE + 3, 59, 150, 13, 78);
  g.clearBox(138, 16, 59, 150, 21, 78);
  g.box(139, GRADE + 3, 62, 149, 10, 74, oakPlank);
  g.box(141, 16, 66, 149, 21, 75, crimsonCloth);

  // Interior West Passenger Waiting Bench
  g.box(45, GRADE + 2, 72, 48, GRADE + 6, 77, oakDark);
  g.box(61, GRADE + 2, 72, 64, GRADE + 6, 77, oakDark);
  g.box(43, GRADE + 6, 70, 66, GRADE + 8, 78, oakPlank);

  // 8. Forecourt Street-Corner Coach Facilities
  g.box(POOL_X0 - 3, GRADE + 2, POOL_Z0 - 3, POOL_X1 + 3, POOL_RIM_Y, POOL_Z1 + 3, bluestone);
  g.box(POOL_X0 - 3, POOL_RIM_Y, POOL_Z0 - 3, POOL_X1 + 3, POOL_RIM_Y, POOL_Z1 + 3, stoneQuoin);
  g.clearBox(POOL_X0, POOL_FLOOR_Y + 1, POOL_Z0, POOL_X1, POOL_RIM_Y + 3, POOL_Z1);
  g.box(40, GRADE + 2, 125, 43, 22, 128, ironDark);
  g.box(40, 21, 128, 43, 22, 133, bronzeTrim);
  g.box(38, 22, 125, 45, 24, 128, bronzeTrim);

  // Stepped Limestone Carriage Mounting Block
  g.box(80, GRADE + 2, 133, 99, GRADE + 5, 149, stoneLight);
  g.box(80, GRADE + 6, 133, 94, GRADE + 8, 144, stoneQuoin);
  g.box(80, GRADE + 9, 133, 90, GRADE + 11, 141, stoneQuoin);
  g.box(80, GRADE + 2, 133, 82, 22, 135, ironDark);

  // Heavy Oak Horse-Hitching Rail
  for (const hx of [123, 149, 174]) {
    g.box(hx - 2, GRADE + 2, 133, hx + 2, 21, 136, oakDark);
    g.box(hx - 2, 21, 133, hx + 2, 23, 136, bronzeTrim);
  }
  g.box(120, 16, 134, 178, 18, 135, oakBeam);
  for (const rx of [136, 162]) {
    g.box(rx, 14, 136, rx + 2, 16, 138, ironDark);
  }

  // East Fodder Hay Crib & Grooming Crate
  g.box(160, GRADE + 2, 99, 179, 14, 112, oakBeam);
  g.clearBox(163, 8, 102, 176, 16, 109);
  g.box(163, 8, 102, 176, 18, 109, strawGold);
  g.box(163, GRADE + 2, 114, 173, 11, 120, oakPlank);

  // 9. 8 Recessed Glazed Mullioned Windows across all 4 Facades
  const glassRecords = [];
  addRelayWindow(g, 'front', D_WALL, 46, 27, 16, 19, oakDark, stoneQuoin, glassRecords);
  addRelayWindow(g, 'front', D_WALL, 130, 27, 16, 19, oakDark, stoneQuoin, glassRecords);
  addRelayWindow(g, 'rear', C, 51, 27, 16, 19, oakDark, stoneQuoin, glassRecords);
  addRelayWindow(g, 'rear', C, 125, 27, 16, 19, oakDark, stoneQuoin, glassRecords);
  addRelayWindow(g, 'west', A, 32, 27, 13, 19, oakDark, stoneQuoin, glassRecords);
  addRelayWindow(g, 'west', A, 70, 27, 13, 19, oakDark, stoneQuoin, glassRecords);
  addRelayWindow(g, 'east', B, 35, 27, 16, 19, oakDark, stoneQuoin, glassRecords);
  addRelayWindow(g, 'east', B, 64, 27, 16, 19, oakDark, stoneQuoin, glassRecords);

  for (const bx of [58, 134]) {
    g.box(bx - 5, 56, C - 3, bx + 5, 57, C - 1, ironDark);
  }
  for (const px of [35, 157]) {
    g.box(px - 5, 50, 120, px + 5, 51, 122, ironDark);
  }

  const { cx, cz, minY } = computeOccupiedBounds(g);
  const toX = (vx) => +((vx - cx) * VS).toFixed(4);
  const toY = (vy) => +((vy - minY) * VS).toFixed(4);
  const toZ = (vz) => +((vz - cz) * VS).toFixed(4);

  const glassPanes = Object.freeze(
    glassRecords.map((rec, idx) =>
      Object.freeze({
        id: `relay_window_glass_${idx + 1}`,
        position: Object.freeze([toX(rec.x), toY(rec.y), toZ(rec.z)]),
        size: Object.freeze([rec.w, rec.h]),
        rotation: Object.freeze([0, rec.axis === 'x' ? Math.PI * 0.5 : 0, 0]),
        tint: 0xd9e8f2,
        opacity: 0.42,
      })
    )
  );

  const clothSpecs = [
    { id: 'veranda_west_awning', x: 51, y: 51, z: 120, w: 1.8, h: 0.65, tint: 0x8f2b29, phase: 0.0 },
    { id: 'veranda_east_awning', x: 141, y: 51, z: 120, w: 1.8, h: 0.65, tint: 0x8f2b29, phase: 0.7 },
    { id: 'veranda_west_pennant', x: 35, y: 48, z: 122, w: 0.55, h: 1.45, tint: 0xb98d3c, phase: 1.4 },
    { id: 'veranda_east_pennant', x: 157, y: 48, z: 122, w: 0.55, h: 1.45, tint: 0xb98d3c, phase: 2.1 },
    { id: 'rear_west_banner', x: 58, y: 54, z: C - 3, w: 0.65, h: 1.55, tint: 0x8f2b29, phase: 2.8 },
    { id: 'rear_east_banner', x: 134, y: 54, z: C - 3, w: 0.65, h: 1.55, tint: 0x8f2b29, phase: 3.5 },
  ];
  const clothParts = Object.freeze(
    clothSpecs.map((b) =>
      Object.freeze({
        id: b.id,
        position: Object.freeze([
          toX(b.x),
          toY(b.y),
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

  

  // 10. Build 3 Real Separable Kinetic Sub-Meshes (scaled S = 1.6)
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;

  const doorGrid = new VoxelCraftGrid(16, 38, 3, { voxelSizeMeters: VS });
  doorGrid.box(0, 0, 0, 15, 37, 2, oakPlank);
  doorGrid.box(0, 0, 0, 2, 37, 2, oakDark);
  doorGrid.box(13, 0, 0, 15, 37, 2, oakDark);
  doorGrid.box(0, 0, 0, 15, 4, 2, ironDark);
  doorGrid.box(0, 33, 0, 15, 37, 2, ironDark);
  doorGrid.box(0, 17, 0, 15, 20, 2, ironDark);
  doorGrid.box(11, 16, 0, 13, 21, 2, bronzeTrim);
  const doorPivot = Object.freeze([toX(MID_X - 16), toY(GRADE + 2), toZ(D_WALL + 2)]);

  const signGrid = new VoxelCraftGrid(16, 19, 3, { voxelSizeMeters: VS });
  signGrid.box(3, 14, 0, 4, 18, 2, ironDark);
  signGrid.box(11, 14, 0, 12, 18, 2, ironDark);
  signGrid.box(0, 0, 0, 15, 13, 2, ironDark);
  signGrid.box(2, 2, 0, 13, 11, 2, crimsonCloth);
  signGrid.box(5, 3, 0, 10, 10, 2, bronzeTrim);
  signGrid.box(6, 5, 0, 9, 8, 2, oakDark);
  const signPivot = Object.freeze([toX(166), toY(32), toZ(117)]);

  const vaneGrid = new VoxelCraftGrid(19, 16, 6, { voxelSizeMeters: VS });
  vaneGrid.box(8, 0, 2, 10, 15, 3, ironDark);
  vaneGrid.box(0, 10, 2, 18, 12, 3, bronzeTrim);
  vaneGrid.box(0, 8, 2, 5, 13, 3, bronzeTrim);
  vaneGrid.box(14, 8, 2, 18, 13, 3, strawGold);
  const vanePivot = Object.freeze([toX(MID_X), toY(122), toZ(HALL_CZ)]);

  const resolvedKineticParts = Object.freeze([
    Object.freeze({ ...kineticParts[0], pivot: doorPivot }),
    Object.freeze({ ...kineticParts[1], pivot: signPivot }),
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

  const doorNode = buildKineticSubNode(DOOR_NODE, doorGrid, doorPivot, lodLevel);
  const signNode = buildKineticSubNode(SIGN_NODE, signGrid, signPivot, lodLevel);
  const vaneNode = buildKineticSubNode(VANE_NODE, vaneGrid, vanePivot, lodLevel);

  handle.object3D.children = [
    ...(handle.object3D.children ?? []),
    doorNode,
    signNode,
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
const _ROOMKIT_FLOORS = Object.freeze([0]);
const _ROOMKIT_STATUS = "partial";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[11.75,7.75,10.125],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"chamber","x":0,"z":0,"hx":4.7,"hz":4.05,"floorY":0,"ceiling":6.5875}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = args[0] === ctx ? _buildRoomKitBase(entryId, ctx) : _buildRoomKitBase(...args);
  if (handle && typeof handle === 'object') {
    const layout = ctx?.layout;
    const variantKey = layout?.variantKey ?? null;
    const altTrim = Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'finish_trim' && s?.variantId === 'trim_weathered');
    if (altTrim) {
      const bufs = Array.isArray(handle.object3D?.buffers) && handle.object3D.buffers.length
        ? handle.object3D.buffers
        : Array.isArray(handle.buffers) && handle.buffers.length
          ? handle.buffers
          : (handle.object3D?.children ?? []).flatMap((c) => c?.buffers ?? []);
      for (const b of bufs) {
        if (b?.colors && b.colors.length >= 3) {
          b.colors[0] = Math.max(0, b.colors[0] * 0.94);
          b.colors[1] = Math.max(0, b.colors[1] * 0.96);
          b.colors[2] = Math.min(1, b.colors[2] * 1.02);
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
