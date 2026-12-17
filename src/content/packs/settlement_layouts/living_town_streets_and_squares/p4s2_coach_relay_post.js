/**
 * @file src/content/packs/settlement_layouts/living_town_streets_and_squares/p4s2_coach_relay_post.js
 * Phase 4 Wave P4B13 (Seat neon01) Building Asset Upgrade:
 * `c8_str_coach_relay_post` - 马车换乘驿 (Street-Corner Coach Relay Waiting Post).
 *
 * Civic & Street-Corner Architecture Upgrades:
 *  - Grounded cobblestone street-corner coach pad (`12.0m x 10.4m x 8.8m`, VS = 0.1m,
 *    front +Z) with flagstone carriage lane, stone wainscot & half-timbered 1-story
 *    waiting hall (3.4m clear headroom), and projecting +Z timber waiting veranda.
 *  - Solid watertight blue-slate pitched gable roof and veranda lean-to roof (zero
 *    daylight slits) crowned by a central copper-capped cupola finial and a grounded
 *    west brick hearth chimney with glowing embers (`emissive_glow` >= 2x2x2).
 *  - Interior passable waiting hall with north travel-pass & waybill dispatch counter,
 *    route schedule board, passenger timber benches, luggage rack, and iron-bound
 *    waybill & baggage strongbox (`storageProfile: coach_waybill_vault`).
 *  - South forecourt carved bluestone horse-watering trough paired with strict v2
 *    `waterLayout` (1 pool `coach_horse_trough` + 1 bronze pump spout `pour` flow,
 *    zero static water voxels), stepped limestone carriage mounting block, heavy oak
 *    horse-hitching rail with iron tie-rings, and east fodder hay crib.
 *  - 4 warm glowing relay-post lanterns (`emissive_glow` 3x3x3), 8 recessed glazed
 *    mullioned windows (`glassPanes`), 6 crimson-and-ochre coach-line banners &
 *    veranda awnings (`clothParts`), and 3 real separable kinetic sub-meshes:
 *    operable `relay_station_door_leaf` (`actuator`+`rotate`), swinging
 *    `coach_route_signboard` (`oscillate`), and wind-reactive `relay_roof_weathervane`.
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

const VS = 0.1; // 0.10m per voxel
const W = 120;
const H = 88;
const D = 104;

const MID_X = 60;

// Main 1-story coach relay waiting hall footprint
const A = 20;         // West outer wall x
const B = 100;        // East outer wall x
const C = 14;         // North rear wall z
const D_WALL = 58;    // South front wall z (+Z front)
const HALL_CZ = 36;

const GRADE = 2;      // Grounded cobblestone pad top at y=2 (0.2m), solid to y=0
const PLATE = 40;     // Main hall eaves plate at y=40 (4.0m), 3.4m clear interior headroom

// Forecourt carved bluestone horse-watering trough (strict v2 waterLayout, zero static water voxels)
const POOL_X0 = 16;
const POOL_X1 = 36;
const POOL_Z0 = 82;
const POOL_Z1 = 90;
const POOL_FLOOR_Y = 4;
const POOL_LEVEL_Y = 8;
const POOL_RIM_Y = 10;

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
    const z0 = wallCoord - 2;
    const z1 = wallCoord + 2;
    g.box(uStart - 1, yStart - 1, z0, uStart + widthU, yStart + heightY, z1, frameCol);
    g.clearBox(uStart, yStart, z0 - 1, uStart + widthU - 1, yStart + heightY - 1, z1 + 1);
    g.box(uStart - 2, yStart - 2, z0 - 1, uStart + widthU + 1, yStart - 1, z1 + 1, sillCol);
    g.box(uStart - 2, yStart + heightY, z0 - 1, uStart + widthU + 1, yStart + heightY + 1, z1 + 1, sillCol);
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
    const x0 = wallCoord - 2;
    const x1 = wallCoord + 2;
    g.box(x0, yStart - 1, uStart - 1, x1, yStart + heightY, uStart + widthU, frameCol);
    g.clearBox(x0 - 1, yStart, uStart, x1 + 1, yStart + heightY - 1, uStart + widthU - 1);
    g.box(x0 - 1, yStart - 2, uStart - 2, x1 + 1, yStart - 1, uStart + widthU + 1, sillCol);
    g.box(x0 - 1, yStart + heightY, uStart - 2, x1 + 1, yStart + heightY + 1, uStart + widthU + 1, sillCol);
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

export function build(id = entryId, ctx = {}) {
  const g = grid(W, H, D, VS);

  // VoxelV3SurfaceCraft procedural material palette (17 distinct surfaces)
  const cobbleDark = paint('ashlar', 0x4b5158);
  const cobbleMid = paint('ashlar', 0x6c737b);
  const stoneLight = paint('ashlar', 0x9a9f9c);
  const stoneQuoin = paint('ashlar', 0xb6b9b1);
  const bluestone = paint('ashlar', 0x5d6e7b);
  const plasterCream = paint('plaster', 0xe1d6be);
  const oakDark = paint('timber', 0x4c311f);
  const oakBeam = paint('timber', 0x6c482c);
  const oakPlank = paint('timber', 0x916740);
  const oakLight = paint('timber', 0xb08456);
  const slateBlue = paint('tile', 0x3a4d60);
  const slateDeep = paint('tile', 0x283645);
  const brickWarm = paint('ashlar', 0x8e4b3a);
  const ironDark = paint('metal', 0x2c3035);
  const bronzeTrim = paint('metal', 0xb98d3c);
  const strawGold = paint('thatch', 0xd2ad4c);
  const crimsonCloth = paint('silk', 0x8f2b29);

  // 1. Grounded Street-Corner Cobblestone Coach Pad & Carriage Lane (`y = 0..2`, solid to y=0)
  g.box(2, 0, 2, W - 3, GRADE, D - 3, cobbleDark);
  g.box(4, GRADE, 4, W - 5, GRADE, D - 5, cobbleMid);
  // Southern flagstone carriage pull-in lane (`z = 78..99`) with recessed wheel track banding
  for (let px = 6; px <= W - 7; px += 4) {
    g.box(px, GRADE, 78, px + 2, GRADE, 99, (px % 8 === 0) ? stoneLight : cobbleMid);
  }
  g.box(4, GRADE, 77, W - 5, GRADE, 77, stoneQuoin);
  g.box(4, GRADE, 100, W - 5, GRADE, 100, stoneQuoin);
  // Raised dressed-stone plinth beneath main hall & waiting veranda
  g.box(A - 2, 0, C - 2, B + 2, GRADE + 1, 75, stoneLight);
  // Warm planked interior floor inside the waiting hall
  for (let pz = C + 3; pz <= D_WALL - 3; pz += 2) {
    g.box(A + 3, GRADE, pz, B - 3, GRADE, pz + 1, (pz % 4 === 0) ? oakPlank : oakLight);
  }

  // 2. Main 1-Story Stone-Wainscot & Half-Timbered Coach Relay Waiting Hall (`y = 3..40`)
  // Lower cut-stone wainscot (`y = 3..15`)
  g.box(A, GRADE + 1, C, B, 15, D_WALL, stoneLight);
  g.clearBox(A + 3, GRADE + 1, C + 3, B - 3, 15, D_WALL - 3);
  // Dressed-stone belt course (`y = 15..16`)
  g.box(A - 1, 15, C - 1, B + 1, 16, D_WALL + 1, stoneQuoin);
  g.clearBox(A + 3, 15, C + 3, B - 3, 16, D_WALL - 3);
  // Upper warm cream half-timbered plaster walls (`y = 17..40`)
  g.box(A, 17, C, B, PLATE, D_WALL, plasterCream);
  g.clearBox(A + 3, 17, C + 3, B - 3, PLATE - 1, D_WALL - 3);

  // Corner stone quoins (wainscot) & half-timber vertical studs + eaves beam (upper wall)
  for (const px of [A, 40, MID_X, 80, B]) {
    g.box(px - 1, GRADE + 1, C - 1, px + 1, 16, C + 1, stoneQuoin);
    g.box(px - 1, GRADE + 1, D_WALL - 1, px + 1, 16, D_WALL + 1, stoneQuoin);
    g.box(px - 1, 17, C - 1, px + 1, PLATE, C + 1, oakDark);
    g.box(px - 1, 17, D_WALL - 1, px + 1, PLATE, D_WALL + 1, oakDark);
  }
  for (const pz of [C, 28, HALL_CZ, 44, D_WALL]) {
    g.box(A - 1, GRADE + 1, pz - 1, A + 1, 16, pz + 1, stoneQuoin);
    g.box(B - 1, GRADE + 1, pz - 1, B + 1, 16, pz + 1, stoneQuoin);
    g.box(A - 1, 17, pz - 1, A + 1, PLATE, pz + 1, oakDark);
    g.box(B - 1, 17, pz - 1, B + 1, PLATE, pz + 1, oakDark);
  }
  // Horizontal timber eaves plate & decorative half-timber knee rail
  g.box(A - 1, PLATE - 2, C - 1, B + 1, PLATE, C + 1, oakBeam);
  g.box(A - 1, PLATE - 2, D_WALL - 1, B + 1, PLATE, D_WALL + 1, oakBeam);
  g.box(A - 1, PLATE - 2, C - 1, A + 1, PLATE, D_WALL + 1, oakBeam);
  g.box(B - 1, PLATE - 2, C - 1, B + 1, PLATE, D_WALL + 1, oakBeam);

  // Interior timber ceiling joists (`y = 38..39`, giving 3.4m clear headroom above y=3)
  for (let jx = A + 8; jx <= B - 8; jx += 12) {
    g.box(jx, 38, C + 3, jx + 1, 39, D_WALL - 3, oakBeam);
  }

  // 3. South (+Z) Stepped-Pier Waiting Hall Portal (`MID_X = 60`, `2.0m` clear width, `2.6m` height)
  g.clearBox(MID_X - 10, GRADE + 1, D_WALL - 4, MID_X + 10, GRADE + 27, D_WALL + 4);
  const frontStamp = wallFrame(g, 'front', D_WALL);
  steppedPier(frontStamp, {
    center: MID_X - 12, base: GRADE, spring: GRADE + 18, half: 2,
    stone: cobbleMid, trim: stoneQuoin,
  });
  steppedPier(frontStamp, {
    center: MID_X + 12, base: GRADE, spring: GRADE + 18, half: 2,
    stone: cobbleMid, trim: stoneQuoin,
  });
  archRing(frontStamp, {
    center: MID_X, spring: GRADE + 17, radius: 10, thickness: 2, depth: 4,
    stone: stoneQuoin, joint: cobbleDark, key: bronzeTrim,
  });
  // Dressed stone threshold step into the waiting hall
  g.box(MID_X - 11, GRADE, D_WALL - 1, MID_X + 11, GRADE + 1, D_WALL + 2, stoneQuoin);

  // 4. Projecting South (+Z) Timber Waiting Veranda / Arcade (`候车廊`, `x = 18..102, z = 58..74`)
  for (const vx of [22, 42, 78, 98]) {
    // Grounded stone column plinth
    g.box(vx - 2, GRADE, 71, vx + 2, GRADE + 3, 75, stoneQuoin);
    // Heavy oak colonnade post (`y = 5..34`)
    g.box(vx - 1, GRADE + 3, 72, vx + 1, 34, 74, oakDark);
    // Diagonal timber knee braces under eave beam
    g.box(vx - 3, 30, 72, vx - 2, 33, 74, oakBeam);
    g.box(vx + 2, 30, 72, vx + 3, 33, 74, oakBeam);
    // Tie-beam connecting veranda column back to hall front wall
    g.box(vx - 1, 33, D_WALL, vx + 1, 34, 74, oakBeam);
  }
  // Continuous front veranda eave lintel beam (`x = 18..102, y = 33..35, z = 72..74`)
  g.box(18, 33, 72, 102, 35, 74, oakDark);
  // Solid watertight blue-slate lean-to veranda roof (`z = 58..76`, sloping from y=41 down to y=34)
  for (let vz = 58; vz <= 76; vz += 1) {
    const ry = 41 - Math.floor(((vz - 58) * 7) / 18);
    g.box(17, ry - 1, vz, 103, ry, vz, (vz % 2 === 0) ? slateBlue : slateDeep);
  }
  // Bronze veranda gutter & eave fascia
  g.box(17, 33, 76, 103, 34, 76, bronzeTrim);

  // Sheltered Veranda Wooden Passenger Waiting Benches (`木条凳`, West & East)
  for (const [bx0, bx1] of [[24, 44], [76, 96]]) {
    // Bench legs grounded to veranda plinth (`y = 3..6`)
    g.box(bx0 + 1, GRADE + 1, 61, bx0 + 3, GRADE + 4, 65, oakDark);
    g.box(bx1 - 3, GRADE + 1, 61, bx1 - 1, GRADE + 4, 65, oakDark);
    // Bench seat plank (`y = 6..7`)
    g.box(bx0, GRADE + 4, 61, bx1, GRADE + 5, 66, oakPlank);
    // Bench backrest slats (`z = 60..61, y = 7..12`)
    g.box(bx0, GRADE + 5, 60, bx1, GRADE + 10, 61, oakLight);
    g.box(bx0, GRADE + 5, 61, bx0 + 1, GRADE + 8, 66, oakDark);
    g.box(bx1 - 1, GRADE + 5, 61, bx1, GRADE + 8, 66, oakDark);
  }

  // Twin Warm Glowing Veranda Lanterns (`emissive_glow` 3x3x3) + Central Hanging Veranda Lantern
  for (const lx of [42, 78]) {
    g.box(lx - 1, 21, 74, lx + 1, 22, 77, ironDark);
    g.box(lx - 1, 23, 75, lx + 1, 25, 77, 0xffd066, 'emissive_glow');
    g.box(lx - 2, 26, 74, lx + 2, 27, 78, bronzeTrim);
  }
  // Central veranda hanging lantern suspended from ridge beam (`x = 59..61, z = 65..67`)
  g.box(MID_X, 32, 66, MID_X, 36, 66, ironDark);
  g.box(MID_X - 1, 28, 65, MID_X + 1, 28, 67, ironDark);
  g.box(MID_X - 1, 29, 65, MID_X + 1, 31, 67, 0xffd066, 'emissive_glow');
  g.box(MID_X - 2, 32, 64, MID_X + 2, 32, 68, bronzeTrim);

  // Cantilevered Wrought-Iron Signboard Bracket at SE Veranda Corner (`x = 98..109, y = 31..32, z = 73`)
  g.box(98, 31, 73, 109, 32, 73, ironDark);
  g.box(99, 28, 73, 102, 31, 73, ironDark);
  g.box(108, 30, 73, 109, 33, 73, bronzeTrim);

  // 5. Solid Watertight Blue-Slate Pitched Gable Roof (`y = 40..67`) & Central Cupola Finial
  for (let dz = 0; dz <= 26; dz += 1) {
    const ry = 66 - dz;
    const zN = HALL_CZ - dz;
    const zS = HALL_CZ + dz;
    const col = (dz % 2 === 0) ? slateBlue : slateDeep;
    // Overlapping 2-voxel-thick solid roof planes (zero daylight slits)
    g.box(A - 4, ry - 1, zN, B + 4, ry + 1, zN, col);
    g.box(A - 4, ry - 1, zS, B + 4, ry + 1, zS, col);
    // Solid west & east triangular gable tympanums
    if (dz <= 22) {
      g.box(A, PLATE, zN, A + 2, ry - 1, zS, plasterCream);
      g.box(B - 2, PLATE, zN, B, ry - 1, zS, plasterCream);
    }
    // Exposed oak gable bargeboards at both ends
    g.box(A - 3, ry - 1, zN, A - 1, ry + 1, zN, oakDark);
    g.box(A - 3, ry - 1, zS, A - 1, ry + 1, zS, oakDark);
    g.box(B + 1, ry - 1, zN, B + 3, ry + 1, zN, oakDark);
    g.box(B + 1, ry - 1, zS, B + 3, ry + 1, zS, oakDark);
  }
  // Gable end half-timber kingposts & ridge cresting
  g.box(A - 1, PLATE, HALL_CZ - 1, A + 1, 64, HALL_CZ + 1, oakDark);
  g.box(B - 1, PLATE, HALL_CZ - 1, B + 1, 64, HALL_CZ + 1, oakDark);
  g.box(A - 4, 67, HALL_CZ - 1, B + 4, 68, HALL_CZ + 1, bronzeTrim);

  // Central Timber-and-Bronze Roof Cupola Finial (`x = 56..64, z = 32..40, y = 66..76`)
  g.box(MID_X - 4, 65, HALL_CZ - 4, MID_X + 4, 71, HALL_CZ + 4, oakDark);
  g.clearBox(MID_X - 2, 68, HALL_CZ - 2, MID_X + 2, 70, HALL_CZ + 2);
  g.box(MID_X - 5, 72, HALL_CZ - 5, MID_X + 5, 73, HALL_CZ + 5, slateDeep);
  g.box(MID_X - 3, 74, HALL_CZ - 3, MID_X + 3, 75, HALL_CZ + 3, slateBlue);
  g.box(MID_X - 1, 75, HALL_CZ - 1, MID_X + 1, 76, HALL_CZ + 1, bronzeTrim);

  // 6. Grounded West Brick Hearth Stove & Chimney (`x = 15..27, z = 31..41, y = 0..76`)
  g.box(15, 0, 31, 22, 74, 41, brickWarm);
  g.box(14, 74, 30, 23, 76, 42, stoneQuoin);
  g.clearBox(17, 73, 33, 20, 77, 39);
  // Interior hearth firebox with glowing coal embers (`emissive_glow` 3x3x3)
  g.box(22, GRADE + 1, 32, 27, 15, 40, brickWarm);
  g.clearBox(23, GRADE + 2, 34, 28, 11, 38);
  g.box(23, GRADE + 2, 35, 25, GRADE + 4, 37, 0xff8a30, 'emissive_glow');
  g.box(22, 15, 31, 28, 16, 41, oakDark);

  // 7. Interior Furnishings (Travel-Pass Dispatch Counter, Waybill Strongbox, Benches & Luggage Rack)
  // North travel-pass & waybill dispatch counter (`路引核对柜台`, `x = 44..76, z = 23..29`)
  g.box(44, GRADE + 1, 23, 76, 12, 28, oakBeam);
  g.box(43, 12, 22, 77, 13, 29, oakLight);
  g.box(48, 14, 24, 54, 15, 27, plasterCream); // Open waybill ledger
  g.box(68, 14, 24, 71, 15, 27, bronzeTrim);   // Brass dispatch bell & inkstand
  // Dispatch desk glowing oil lamp (`emissive_glow` 3x3x3)
  g.box(MID_X - 1, 14, 25, MID_X + 1, 14, 27, ironDark);
  g.box(MID_X - 1, 15, 25, MID_X + 1, 17, 27, 0xffd066, 'emissive_glow');
  g.box(MID_X - 1, 18, 25, MID_X + 1, 18, 27, bronzeTrim);
  // Wall-mounted Coach Route Timetable Board on North Interior Wall (`x = 46..74, y = 19..31, z = 17..18`)
  g.box(46, 19, 17, 74, 31, 18, oakDark);
  g.box(48, 21, 18, 72, 29, 18, plasterCream);
  g.box(50, 27, 18, 70, 27, 18, crimsonCloth);

  // East Iron-Bound Waybill & Baggage Strongbox (`storageProfile: coach_waybill_vault`, `x = 84..95, z = 21..30`)
  g.box(84, GRADE + 1, 21, 95, 13, 30, oakDark);
  g.box(84, GRADE + 1, 21, 95, 4, 30, ironDark);
  g.box(84, 11, 21, 95, 13, 30, ironDark);
  g.box(88, 7, 30, 91, 10, 31, bronzeTrim);
  // East Passenger Luggage Rack (`x = 85..95, z = 36..50`)
  g.box(85, GRADE + 1, 36, 95, 14, 50, oakBeam);
  g.clearBox(86, GRADE + 2, 37, 94, 8, 49);
  g.clearBox(86, 10, 37, 94, 13, 49);
  g.box(87, GRADE + 2, 39, 93, 6, 46, oakPlank); // Travel trunk
  g.box(88, 10, 41, 93, 13, 47, crimsonCloth);   // Tied valise

  // Interior West Passenger Waiting Bench (`x = 27..41, z = 44..49`)
  g.box(28, GRADE + 1, 45, 30, GRADE + 4, 48, oakDark);
  g.box(38, GRADE + 1, 45, 40, GRADE + 4, 48, oakDark);
  g.box(27, GRADE + 4, 44, 41, GRADE + 5, 49, oakPlank);

  // 8. Forecourt Street-Corner Coach Facilities (`z = 62..93`)
  // 8A. Carved Bluestone Horse-Watering Trough (`饮马石槽`, `x = 14..38, z = 80..92`, zero static water voxels!)
  g.box(POOL_X0 - 2, GRADE + 1, POOL_Z0 - 2, POOL_X1 + 2, POOL_RIM_Y, POOL_Z1 + 2, bluestone);
  g.box(POOL_X0 - 2, POOL_RIM_Y, POOL_Z0 - 2, POOL_X1 + 2, POOL_RIM_Y, POOL_Z1 + 2, stoneQuoin);
  g.clearBox(POOL_X0, POOL_FLOOR_Y + 1, POOL_Z0, POOL_X1, POOL_RIM_Y + 2, POOL_Z1);
  // Bronze hand-pump & cistern spout mounted on north rim (`x = 25..27, z = 78..83, y = 3..15`)
  g.box(25, GRADE + 1, 78, 27, 14, 80, ironDark);
  g.box(25, 13, 80, 27, 14, 83, bronzeTrim);
  g.box(24, 14, 78, 28, 15, 80, bronzeTrim);

  // 8B. Stepped Limestone Carriage Mounting Block (`垫脚上车石`, `x = 50..62, z = 83..93`)
  g.box(50, GRADE + 1, 83, 62, GRADE + 3, 93, stoneLight);
  g.box(50, GRADE + 4, 83, 59, GRADE + 5, 90, stoneQuoin);
  g.box(50, GRADE + 6, 83, 56, GRADE + 7, 88, stoneQuoin);
  g.box(50, GRADE + 1, 83, 51, 14, 84, ironDark); // Iron mounting grab-post

  // 8C. Heavy Oak Horse-Hitching Rail (`拴马横杆`, `x = 75..111, z = 83..85`)
  for (const hx of [77, 93, 109]) {
    g.box(hx - 1, GRADE + 1, 83, hx + 1, 13, 85, oakDark);
    g.box(hx - 1, 13, 83, hx + 1, 14, 85, bronzeTrim);
  }
  g.box(75, 10, 84, 111, 11, 84, oakBeam);
  for (const rx of [85, 101]) {
    g.box(rx, 9, 85, rx + 1, 10, 86, ironDark);
  }

  // 8D. East Fodder Hay Crib & Grooming Crate (`添草槽与马刷箱`, `x = 100..112, z = 62..72`)
  g.box(100, GRADE + 1, 62, 112, 9, 70, oakBeam);
  g.clearBox(102, 5, 64, 110, 10, 68);
  g.box(102, 5, 64, 110, 11, 68, strawGold); // Golden hay fodder mound
  g.box(102, GRADE + 1, 71, 108, 7, 75, oakPlank); // Grooming brush & currycomb crate

  // 9. 8 Recessed Glazed Mullioned Windows across all 4 Facades (`glassPanes = 8`)
  const glassRecords = [];
  // Front (+Z) flanking portal (2)
  addRelayWindow(g, 'front', D_WALL, 29, 17, 10, 12, oakDark, stoneQuoin, glassRecords);
  addRelayWindow(g, 'front', D_WALL, 81, 17, 10, 12, oakDark, stoneQuoin, glassRecords);
  // Rear (-Z) (2)
  addRelayWindow(g, 'rear', C, 32, 17, 10, 12, oakDark, stoneQuoin, glassRecords);
  addRelayWindow(g, 'rear', C, 78, 17, 10, 12, oakDark, stoneQuoin, glassRecords);
  // West (-X) flanking brick chimney (2)
  addRelayWindow(g, 'west', A, 20, 17, 8, 12, oakDark, stoneQuoin, glassRecords);
  addRelayWindow(g, 'west', A, 44, 17, 8, 12, oakDark, stoneQuoin, glassRecords);
  // East (+X) (2)
  addRelayWindow(g, 'east', B, 22, 17, 10, 12, oakDark, stoneQuoin, glassRecords);
  addRelayWindow(g, 'east', B, 40, 17, 10, 12, oakDark, stoneQuoin, glassRecords);

  // Rear iron banner hanger rods (`z = 12..13, y = 35`)
  for (const bx of [36, 84]) {
    g.box(bx - 3, 35, C - 2, bx + 3, 35, C - 1, ironDark);
  }
  // Front veranda corner pennant arms (`x = 22, 98, y = 31, z = 74..76`)
  for (const px of [22, 98]) {
    g.box(px - 3, 31, 75, px + 3, 31, 76, ironDark);
  }

  // Compute exact occupied voxel bounds midpoint so all overlays & kinetics align cleanly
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

  // 6 Crimson-and-Ochre Coach-Line Banners & Veranda Awnings (`clothParts`)
  const clothSpecs = [
    { id: 'veranda_west_awning', x: 32, y: 32, z: 75, w: 1.8, h: 0.65, tint: 0x8f2b29, phase: 0.0 },
    { id: 'veranda_east_awning', x: 88, y: 32, z: 75, w: 1.8, h: 0.65, tint: 0x8f2b29, phase: 0.7 },
    { id: 'veranda_west_pennant', x: 22, y: 30, z: 76, w: 0.55, h: 1.45, tint: 0xb98d3c, phase: 1.4 },
    { id: 'veranda_east_pennant', x: 98, y: 30, z: 76, w: 0.55, h: 1.45, tint: 0xb98d3c, phase: 2.1 },
    { id: 'rear_west_banner', x: 36, y: 34, z: C - 2, w: 0.65, h: 1.55, tint: 0x8f2b29, phase: 2.8 },
    { id: 'rear_east_banner', x: 84, y: 34, z: C - 2, w: 0.65, h: 1.55, tint: 0x8f2b29, phase: 3.5 },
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

  // Strict v2 waterLayout (1 forecourt horse-watering trough pool + 1 bronze pump spout pour flow)
  const waterLayout = Object.freeze({
    version: 2,
    pools: Object.freeze([
      Object.freeze({
        id: 'coach_horse_trough',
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
        id: 'trough_pump_pour',
        kind: 'pour',
        source: Object.freeze([toX(26), toY(13), toZ(83)]),
        receiver: 'coach_horse_trough',
        landingXZ: Object.freeze([toX(26), toZ(85)]),
        widthM: 0.14,
      }),
    ]),
  });

  // 10. Build 3 Real Separable Kinetic Sub-Meshes (local coords relative to pivot, localMinY === 0!)
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;

  // Sub-mesh A: Operable Oak-and-Iron Waiting Hall Door Leaf (10x24x2)
  const doorGrid = new VoxelCraftGrid(10, 24, 2, { voxelSizeMeters: VS });
  doorGrid.box(0, 0, 0, 9, 23, 1, oakPlank);
  doorGrid.box(0, 0, 0, 1, 23, 1, oakDark);
  doorGrid.box(8, 0, 0, 9, 23, 1, oakDark);
  doorGrid.box(0, 0, 0, 9, 2, 1, ironDark);
  doorGrid.box(0, 21, 0, 9, 23, 1, ironDark);
  doorGrid.box(0, 11, 0, 9, 12, 1, ironDark);
  doorGrid.box(7, 10, 0, 8, 13, 1, bronzeTrim);
  const doorPivot = Object.freeze([toX(MID_X - 10), toY(GRADE + 1), toZ(D_WALL + 1)]);

  // Sub-mesh B: Swinging Wrought-Iron & Gilt-Bronze Coach-Wheel Route Signboard (10x12x2)
  const signGrid = new VoxelCraftGrid(10, 12, 2, { voxelSizeMeters: VS });
  // Twin hanging iron chains at top meeting bracket at y = 31 (pivot y = 20 + 11 = 31)
  signGrid.box(2, 9, 0, 2, 11, 1, ironDark);
  signGrid.box(7, 9, 0, 7, 11, 1, ironDark);
  // Framed oak signboard with crimson heraldic field & bronze coach-wheel emblem
  signGrid.box(0, 0, 0, 9, 8, 1, ironDark);
  signGrid.box(1, 1, 0, 8, 7, 1, crimsonCloth);
  signGrid.box(3, 2, 0, 6, 6, 1, bronzeTrim);
  signGrid.box(4, 3, 0, 5, 5, 1, oakDark);
  const signPivot = Object.freeze([toX(104), toY(20), toZ(73)]);

  // Sub-mesh C: Wind-Reactive Gilt-Bronze Coach-Horn Weathervane atop Central Cupola (12x10x4)
  const vaneGrid = new VoxelCraftGrid(12, 10, 4, { voxelSizeMeters: VS });
  vaneGrid.box(5, 0, 1, 6, 9, 2, ironDark);
  vaneGrid.box(0, 6, 1, 11, 7, 2, bronzeTrim);
  vaneGrid.box(0, 5, 1, 3, 8, 2, bronzeTrim);
  vaneGrid.box(9, 5, 1, 11, 8, 2, strawGold);
  const vanePivot = Object.freeze([toX(MID_X), toY(76), toZ(HALL_CZ)]);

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
    waterLayout,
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
