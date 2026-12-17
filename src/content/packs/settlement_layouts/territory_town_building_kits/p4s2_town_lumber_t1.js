/**
 * @file src/content/packs/settlement_layouts/territory_town_building_kits/p4s2_town_lumber_t1.js
 * Phase 4 Wave P4B12 (Seat neon01) Building Asset Upgrade:
 * `c7_town_lumber_t1` - 林边伐木棚 (Forest-Edge Logging Shed).
 *
 * Frontier Forestry & Timberworks Upgrades:
 *  - Grounded packed-earth & cobble logging yard (`12.0m x 7.0m x 9.6m`, VS = 0.1m,
 *    front +Z) pairing a passable timber-and-fieldstone Woodsman Cabin on the west
 *    with an open-sided bark-log Saw-Shed Canopy on the east.
 *  - Woodsman Cabin features a solid watertight golden-thatch pitched gable roof,
 *    west stone woodstove chimney with glowing hearth embers (`emissive_glow` >= 2x2x2),
 *    6 recessed glazed cabin windows (`glassPanes`), carpenter's workbench, iron-bound
 *    axe & saw tool chest (`storageProfile: lumber_tool_chest`), and warm lanterns.
 *  - East Open-Sided Saw-Shed features bark-on oak log posts, diagonal knee braces,
 *    watertight cedar-shingle lean-to roof, two-man crosscut sawing trestle with
 *    peeled cedar log & steel saw blade, stacked raw bark log pyramid, and sawn plank
 *    stacks.
 *  - South-East fieldstone blade-cooling & whetstone water trough paired with strict
 *    v2 `waterLayout` (1 pool + 1 rain-barrel spout `pour` flow, zero static water
 *    voxels), 4 forestry guild banners & canvas windbreaks (`clothParts`), and 3
 *    separable kinetic sub-meshes: operable `lumber_shed_door_leaf` (`actuator`+`rotate`),
 *    spinning `lumber_grindstone_wheel`, and swinging `lumber_yard_lantern_swing`.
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

export const entryId = 'c7_town_lumber_t1';

const VS = 0.1; // 0.10m per voxel
const W = 120;
const H = 84;
const D = 96;

const GRADE = 2;      // Grounded yard/plinth top at y=2 (0.2m), solid to y=0

// West enclosed woodsman cabin footprint
const CAB_X0 = 14;
const CAB_X1 = 64;
const CAB_Z0 = 18;
const CAB_Z1 = 68;
const CAB_PLATE = 40; // Eaves at 4.0m (3.6m clear interior headroom)
const CAB_CX = 39;
const CAB_CZ = 43;

// East open-sided saw-shed canopy footprint
const SHED_X0 = 64;
const SHED_X1 = 108;
const SHED_Z0 = 18;
const SHED_Z1 = 68;

// South-East fieldstone blade-cooling & whetstone trough (v2 waterLayout, zero static water)
const POOL_X0 = 80;
const POOL_X1 = 102;
const POOL_Z0 = 73;
const POOL_Z1 = 82;
const POOL_FLOOR_Y = 3;
const POOL_LEVEL_Y = 7;
const POOL_RIM_Y = 9;

const DOOR_NODE = 'lumber_shed_door_leaf';
const WHEEL_NODE = 'lumber_grindstone_wheel';
const SIGN_NODE = 'lumber_yard_lantern_swing';

export const spec = Object.freeze({
  id: entryId,
  name: '林边伐木棚',
  nameEn: 'Forest-Edge Logging Shed',
  category: 'building',
  subCategory: 'territory_forestry_production',
  polityId: 'kingdom_morningstar',
  buildingRole: 'territory_lumber_t1',
  footprintM: Object.freeze([12.0, 9.6]),
  heightM: 7.0,
  voxelSizeMeters: VS,
  stories: 1,
  frontDir: '+Z',
  doorClearWidthM: 1.8,
  doorClearHeightM: 2.4,
  style: 'frontier_bark_log_and_thatch_shed',
});

export const facadePlan = Object.freeze({
  front: Object.freeze({
    facing: '+Z',
    composition: 'woodsman_cabin_porch_door_with_open_east_saw_shed_and_cooling_trough',
    openings: Object.freeze(['cabin_south_door', 'cabin_south_window', 'open_saw_shed_bay']),
    ornament: Object.freeze(['log_porch_canopy', 'twin_entry_lanterns', 'forestry_banners', 'rotating_grindstone']),
  }),
  rear: Object.freeze({
    facing: '-Z',
    composition: 'fieldstone_and_plaster_rear_wall_with_back_door_windows_and_log_stack',
    openings: Object.freeze(['cabin_north_door', 'cabin_north_windows_2']),
    ornament: Object.freeze(['thatch_overhang', 'canvas_windbreak_curtain', 'bark_log_pyramid']),
  }),
  left: Object.freeze({
    facing: '-X',
    composition: 'west_gable_wall_with_fieldstone_stove_chimney_and_timber_windows',
    openings: Object.freeze(['cabin_west_windows_2']),
    ornament: Object.freeze(['fieldstone_hearth_chimney', 'crossed_oak_gable_bargeboards']),
  }),
  right: Object.freeze({
    facing: '+X',
    composition: 'open_timber_post_saw_shed_with_sloped_shingle_roof_and_hanging_sign_lantern',
    openings: Object.freeze(['east_saw_shed_arcade']),
    ornament: Object.freeze(['bark_log_posts_and_braces', 'swinging_yard_lantern', 'stacked_lumber_planks']),
  }),
});

export const interiorMeta = Object.freeze({
  hasInterior: true,
  passable: true,
  stories: 1,
  clearHeadroomM: Object.freeze([3.6]),
  zones: Object.freeze([
    Object.freeze({ id: 'woodsman_cabin_hall', floor: 0, purpose: 'workbench_tool_chest_and_hearth' }),
    Object.freeze({ id: 'east_open_saw_shed', floor: 0, purpose: 'two_man_sawhorse_and_log_stacking' }),
    Object.freeze({ id: 'south_sharpening_yard', floor: 0, purpose: 'grindstone_and_blade_cooling_trough' }),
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
  style: "frontier_logging_shed",
  interactionSockets: Object.freeze([
    makeSocket("lumber_south_door", "door", "伐木棚木屋正门", [-2.1, 0.3, 2.2], "+Z"),
    makeSocket("lumber_north_door", "door", "林侧后门", [-2.1, 0.3, -3.2], "-Z"),
    makeSocket("crosscut_sawhorse_station", "station", "双人拉锯木马", [2.4, 0.3, -0.4], "+Z"),
    makeSocket("carpenter_workbench", "station", "木工刨木长案", [-1.6, 0.3, -1.6], "+Z"),
    makeSocket("lumber_tool_chest", "storage", "伐木斧锯铁箍箱", [-3.2, 0.3, -1.8], "+X"),
    makeSocket("raw_log_stockpile", "storage", "带皮原木堆垛", [2.8, 0.3, -2.0], "+Z"),
    makeSocket("grindstone_sharpening_post", "control", "砂轮磨斧架", [1.2, 0.3, 2.8], "+Z"),
    makeSocket("blade_cooling_trough", "water", "锯片淬冷石水槽", [3.1, 0.3, 3.0], "+Z"),
  ]),
  storageProfile: Object.freeze({
    id: "lumber_tool_chest",
    kind: "forestry_chest",
    containerType: "iron_bound_forestry_chest",
    slots: 18,
    tags: Object.freeze(["felling_axes", "crosscut_saws", "timber_planks", "pine_resin"]),
  }),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: DOOR_NODE,
    node: DOOR_NODE,
    mode: "actuator",
    travel: "rotate",
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([-2.8, 0.3, 2.1]),
    range: 1.45,
    speed: 1.7,
    defaultState: "closed",
  }),
  Object.freeze({
    id: WHEEL_NODE,
    node: WHEEL_NODE,
    mode: "rotate",
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([1.2, 0.8, 2.8]),
    speed: 1.4,
    phase: 0.0,
  }),
  Object.freeze({
    id: SIGN_NODE,
    node: SIGN_NODE,
    mode: "oscillate",
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([4.6, 2.4, 2.1]),
    amplitude: 0.14,
    speed: 1.3,
    phase: 0.5,
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: "lumber_south_door", kind: "door", socket: "lumber_south_door", node: DOOR_NODE, at: Object.freeze([-2.1, 0.3, 2.2]) }),
    Object.freeze({ id: "lumber_north_door", kind: "door", socket: "lumber_north_door", at: Object.freeze([-2.1, 0.3, -3.2]) }),
    Object.freeze({ id: "crosscut_sawhorse_station", kind: "station", socket: "crosscut_sawhorse_station", domain: "lumber_sawing", at: Object.freeze([2.4, 0.3, -0.4]) }),
    Object.freeze({ id: "carpenter_workbench", kind: "station", socket: "carpenter_workbench", domain: "woodworking", at: Object.freeze([-1.6, 0.3, -1.6]) }),
    Object.freeze({
      id: "lumber_tool_chest",
      kind: "storage",
      socket: "lumber_tool_chest",
      at: Object.freeze([-3.2, 0.3, -1.8]),
      slots: 10,
      accepts: Object.freeze(["felling_axes", "crosscut_saws", "pine_resin"]),
    }),
    Object.freeze({
      id: "raw_log_stockpile",
      kind: "storage",
      socket: "raw_log_stockpile",
      at: Object.freeze([2.8, 0.3, -2.0]),
      slots: 8,
      accepts: Object.freeze(["timber_planks", "pine_resin"]),
    }),
    Object.freeze({ id: "grindstone_sharpening_post", kind: "control", socket: "grindstone_sharpening_post", node: WHEEL_NODE, at: Object.freeze([1.2, 0.3, 2.8]) }),
    Object.freeze({ id: "blade_cooling_trough", kind: "water", socket: "blade_cooling_trough", at: Object.freeze([3.1, 0.3, 3.0]) }),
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
    roughness: 0.78,
    metalness: 0.24,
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

function addCabinWindow(g, side, wallCoord, uStart, yStart, widthU, heightY, frameCol, sillCol, glassRecords) {
  const uMid = uStart + widthU * 0.5;
  const yMid = yStart + heightY * 0.5;
  if (side === 'front' || side === 'rear') {
    const z0 = wallCoord - 2;
    const z1 = wallCoord + 2;
    g.box(uStart - 1, yStart - 1, z0, uStart + widthU, yStart + heightY, z1, frameCol);
    g.clearBox(uStart, yStart, z0 - 1, uStart + widthU - 1, yStart + heightY - 1, z1 + 1);
    g.box(uStart - 2, yStart - 2, z0 - 1, uStart + widthU + 1, yStart - 1, z1 + 1, sillCol);
    const xm = Math.floor(uMid);
    g.box(xm, yStart, wallCoord, xm, yStart + heightY - 1, wallCoord, frameCol);
    glassRecords.push({ axis: 'z', x: uMid, y: yMid, z: wallCoord + 0.5, w: +(widthU * VS).toFixed(3), h: +(heightY * VS).toFixed(3) });
  } else {
    const x0 = wallCoord - 2;
    const x1 = wallCoord + 2;
    g.box(x0, yStart - 1, uStart - 1, x1, yStart + heightY, uStart + widthU, frameCol);
    g.clearBox(x0 - 1, yStart, uStart, x1 + 1, yStart + heightY - 1, uStart + widthU - 1);
    g.box(x0 - 1, yStart - 2, uStart - 2, x1 + 1, yStart - 1, uStart + widthU + 1, sillCol);
    const zm = Math.floor(uMid);
    g.box(wallCoord, yStart, zm, wallCoord, yStart + heightY - 1, zm, frameCol);
    glassRecords.push({ axis: 'x', x: wallCoord + 0.5, y: yMid, z: uMid, w: +(widthU * VS).toFixed(3), h: +(heightY * VS).toFixed(3) });
  }
}

function addRawLog(g, x0, y0, z0, lengthX, barkCol, endCol) {
  g.box(x0, y0, z0, x0 + lengthX - 1, y0 + 3, z0 + 3, barkCol);
  g.box(x0, y0 + 1, z0 + 1, x0, y0 + 2, z0 + 2, endCol);
  g.box(x0 + lengthX - 1, y0 + 1, z0 + 1, x0 + lengthX - 1, y0 + 2, z0 + 2, endCol);
}

export function build(id = entryId, ctx = {}) {
  const g = grid(W, H, D, VS);

  // Immediately evaluated integer hex palette (16 distinct colors)
  const earthPacked = paint("plaster", 0x6d5c49);
  const yardCobble = paint("ashlar", 0x7c7b73);
  const fieldStone = paint("ashlar", 0x666b6e);
  const stoneQuoin = paint("ashlar", 0x9ea29e);
  const logBark = paint("timber", 0x3e2b1d);
  const oakBeam = paint("timber", 0x5a3e28);
  const oakPlank = paint("timber", 0x7e5b3c);
  const cedarHeart = paint("timber", 0xa67c52);
  const cutEndGrain = paint("endgrain", 0xd4b483);
  const plasterWarm = paint("plaster", 0xd8cfc0);
  const thatchMain = paint("thatch", 0xb8964e);
  const thatchShadow = paint("thatch", 0x8c6f34);
  const shingleRoof = paint("tile", 0x524034);
  const ironDark = paint("metal", 0x262a31);
  const ironSteel = paint("metal", 0x6a7685);
  const bronzeTrim = paint("metal", 0xab853c);

  // 1. Grounded Packed-Earth & Cobblestone Logging Yard (y = 0..GRADE=2, solid to y=0)
  g.box(8, 0, 10, 112, 1, 86, fieldStone);
  g.box(8, GRADE, 10, 112, GRADE, 86, earthPacked);
  g.box(24, GRADE, 68, 78, GRADE, 84, yardCobble);
  // Sawdust & plank floor inside West Woodsman Cabin
  for (let pz = CAB_Z0 + 3; pz <= CAB_Z1 - 3; pz += 2) {
    g.box(CAB_X0 + 3, GRADE, pz, CAB_X1 - 3, GRADE, pz + 1, (pz % 4 === 0) ? oakPlank : cedarHeart);
  }

  // 2. West Enclosed Woodsman Cabin & Tool Store (x = 14..64, z = 18..68, y = 3..40)
  g.box(CAB_X0, GRADE + 1, CAB_Z0, CAB_X1, GRADE + 7, CAB_Z1, fieldStone);
  g.box(CAB_X0, GRADE + 8, CAB_Z0, CAB_X1, CAB_PLATE, CAB_Z1, plasterWarm);
  g.clearBox(CAB_X0 + 3, GRADE + 1, CAB_Z0 + 3, CAB_X1 - 3, CAB_PLATE - 1, CAB_Z1 - 3);
  // Bark-on oak corner logs, wall studs, eaves beams & horizontal timber girts
  for (const px of [CAB_X0, 30, 48, CAB_X1]) {
    g.box(px - 1, GRADE + 1, CAB_Z0 - 1, px + 1, CAB_PLATE, CAB_Z0 + 1, logBark);
    g.box(px - 1, GRADE + 1, CAB_Z1 - 1, px + 1, CAB_PLATE, CAB_Z1 + 1, logBark);
  }
  for (const pz of [CAB_Z0, 34, 52, CAB_Z1]) {
    g.box(CAB_X0 - 1, GRADE + 1, pz - 1, CAB_X0 + 1, CAB_PLATE, pz + 1, logBark);
    g.box(CAB_X1 - 1, GRADE + 1, pz - 1, CAB_X1 + 1, CAB_PLATE, pz + 1, logBark);
  }
  g.box(CAB_X0 - 1, GRADE + 22, CAB_Z0 - 1, CAB_X1 + 1, GRADE + 23, CAB_Z1 + 1, oakBeam);
  g.clearBox(CAB_X0 + 2, GRADE + 22, CAB_Z0 + 2, CAB_X1 - 2, GRADE + 23, CAB_Z1 - 2);

  // South (+Z) Main Cabin Doorway, North (-Z) Back Door & East (+X) Saw-Shed Pass-Through
  g.clearBox(32, GRADE + 1, CAB_Z1 - 4, 46, GRADE + 24, CAB_Z1 + 4);
  g.box(31, GRADE + 24, CAB_Z1 - 2, 47, GRADE + 26, CAB_Z1 + 2, logBark);
  g.clearBox(34, GRADE + 1, CAB_Z0 - 4, 44, GRADE + 22, CAB_Z0 + 4);
  g.box(33, GRADE + 22, CAB_Z0 - 2, 45, GRADE + 24, CAB_Z0 + 2, logBark);
  g.clearBox(CAB_X1 - 4, GRADE + 1, 36, CAB_X1 + 4, GRADE + 24, 52);
  g.box(CAB_X1 - 2, GRADE + 24, 35, CAB_X1 + 2, GRADE + 26, 53, logBark);

  // South (+Z) Projecting Log Porch Canopy & Twin Warm Woodsman Lanterns (`emissive_glow` 3x3x3)
  for (const px of [28, 50]) {
    g.box(px - 1, GRADE + 1, CAB_Z1 + 8, px + 1, GRADE + 25, CAB_Z1 + 10, logBark);
  }
  g.box(26, GRADE + 25, CAB_Z1, 52, GRADE + 27, CAB_Z1 + 11, thatchMain);
  g.box(26, GRADE + 27, CAB_Z1, 52, GRADE + 28, CAB_Z1 + 6, thatchShadow);
  for (const lx of [30, 48]) {
    g.box(lx - 1, GRADE + 18, CAB_Z1 + 2, lx + 1, GRADE + 19, CAB_Z1 + 5, ironDark);
    g.box(lx - 1, GRADE + 20, CAB_Z1 + 3, lx + 1, GRADE + 22, CAB_Z1 + 5, 0xffcc5c, 'emissive_glow');
    g.box(lx - 2, GRADE + 23, CAB_Z1 + 2, lx + 2, GRADE + 23, CAB_Z1 + 6, bronzeTrim);
  }

  // 6 Recessed Glazed Cabin Windows (`glassPanes = 6`)
  const glassRecords = [];
  addCabinWindow(g, 'front', CAB_Z1, 19, GRADE + 10, 6, 10, logBark, stoneQuoin, glassRecords);
  addCabinWindow(g, 'rear', CAB_Z0, 20, GRADE + 10, 6, 10, logBark, stoneQuoin, glassRecords);
  addCabinWindow(g, 'rear', CAB_Z0, 50, GRADE + 10, 6, 10, logBark, stoneQuoin, glassRecords);
  addCabinWindow(g, 'left', CAB_X0, 24, GRADE + 10, 6, 10, logBark, stoneQuoin, glassRecords);
  addCabinWindow(g, 'left', CAB_X0, 54, GRADE + 10, 6, 10, logBark, stoneQuoin, glassRecords);
  addCabinWindow(g, 'right', CAB_X1, 24, GRADE + 10, 6, 10, logBark, stoneQuoin, glassRecords);

  // Solid Watertight Golden-Thatch Pitched Gable Roof over West Cabin (ridge along X, y = 40..62)
  const gableRise = 22;
  for (let dy = 0; dy <= gableRise; dy += 1) {
    const spanZ = Math.max(1, 28 - Math.round((dy / gableRise) * 27));
    const col = (dy % 3 === 0) ? thatchShadow : thatchMain;
    g.box(CAB_X0 - 3, CAB_PLATE + dy, CAB_CZ - spanZ, CAB_X1 + 3, CAB_PLATE + dy + 1, CAB_CZ + spanZ, col);
    // Dark oak gable bargeboards on West & East gable ends
    g.box(CAB_X0 - 3, CAB_PLATE + dy, CAB_CZ - spanZ, CAB_X0 - 2, CAB_PLATE + dy + 1, CAB_CZ - spanZ + 1, logBark);
    g.box(CAB_X0 - 3, CAB_PLATE + dy, CAB_CZ + spanZ - 1, CAB_X0 - 2, CAB_PLATE + dy + 1, CAB_CZ + spanZ, logBark);
    g.box(CAB_X1 + 2, CAB_PLATE + dy, CAB_CZ - spanZ, CAB_X1 + 3, CAB_PLATE + dy + 1, CAB_CZ - spanZ + 1, logBark);
    g.box(CAB_X1 + 2, CAB_PLATE + dy, CAB_CZ + spanZ - 1, CAB_X1 + 3, CAB_PLATE + dy + 1, CAB_CZ + spanZ, logBark);
  }
  g.box(CAB_X0 - 4, CAB_PLATE + gableRise + 1, CAB_CZ - 1, CAB_X1 + 4, CAB_PLATE + gableRise + 2, CAB_CZ + 1, oakBeam);

  // West Fieldstone Woodstove Hearth & Grounded Masonry Chimney (`y = 0..70`)
  g.box(CAB_X0 - 3, 0, 38, CAB_X0 + 4, 68, 48, fieldStone);
  g.box(CAB_X0 - 4, 68, 37, CAB_X0 + 5, 70, 49, stoneQuoin);
  g.clearBox(CAB_X0 + 1, GRADE + 1, 40, CAB_X0 + 5, GRADE + 12, 46);
  // Glowing hearth embers (`emissive_glow` 3x3x3)
  g.box(CAB_X0 + 1, GRADE + 2, 42, CAB_X0 + 3, GRADE + 4, 44, 0xff9438, 'emissive_glow');

  // Cabin Interior: Carpenter Workbench, Iron-Bound Axe/Saw Chest & Ceiling Lantern
  g.box(38, GRADE + 1, 24, 56, GRADE + 8, 31, oakBeam);
  g.box(37, GRADE + 9, 23, 57, GRADE + 9, 32, cedarHeart);
  g.box(22, GRADE + 1, 23, 32, GRADE + 7, 29, ironDark);
  g.box(22, GRADE + 4, 22, 32, GRADE + 5, 30, bronzeTrim);
  g.box(CAB_X0 + 1, CAB_PLATE - 2, CAB_CZ - 1, CAB_X1 - 1, CAB_PLATE - 1, CAB_CZ + 1, oakBeam);
  g.box(CAB_CX - 1, CAB_PLATE - 7, CAB_CZ - 1, CAB_CX + 1, CAB_PLATE - 5, CAB_CZ + 1, 0xffcc5c, 'emissive_glow');
  g.box(CAB_CX, CAB_PLATE - 4, CAB_CZ, CAB_CX, CAB_PLATE - 2, CAB_CZ, ironDark);

  // 3. East Open-Sided Timber Saw-Shed Canopy (`x = 64..108, z = 18..68`)
  for (const px of [86, 106]) {
    for (const pz of [20, 44, 66]) {
      g.box(px - 1, 0, pz - 1, px + 1, 37, pz + 1, logBark);
      g.box(px - 2, GRADE + 1, pz - 2, px + 2, GRADE + 3, pz + 2, fieldStone);
    }
  }
  // Longitudinal tie-beams & sloped watertight cedar-shingle lean-to roof (`y = 35..43`)
  for (const px of [86, 106]) {
    g.box(px - 1, 35, SHED_Z0, px + 1, 37, SHED_Z1, oakBeam);
  }
  for (let dx = 0; dx <= 46; dx += 1) {
    const ry = 43 - Math.floor((dx / 46) * 8);
    const col = (dx % 4 === 0) ? oakBeam : shingleRoof;
    g.box(SHED_X0 + dx, ry, SHED_Z0 - 2, SHED_X0 + dx, ry + 2, SHED_Z1 + 2, col);
  }
  // Saw-Shed Hanging Work Lantern (`emissive_glow` 3x3x3)
  g.box(95, 31, 43, 97, 33, 45, 0xffcc5c, 'emissive_glow');
  g.box(96, 34, 44, 96, 37, 44, ironDark);

  // Two-Man Crosscut Sawing Trestle (`双人拉锯木马`), Peeled Cedar Log & Steel Crosscut Saw
  for (const tx of [76, 92]) {
    g.box(tx, GRADE + 1, 40, tx + 2, GRADE + 9, 41, oakBeam);
    g.box(tx, GRADE + 1, 46, tx + 2, GRADE + 9, 47, oakBeam);
    g.box(tx, GRADE + 8, 39, tx + 2, GRADE + 9, 48, oakBeam);
  }
  addRawLog(g, 73, GRADE + 10, 42, 24, cedarHeart, cutEndGrain);
  // Two-man steel crosscut saw blade resting across log
  g.box(84, GRADE + 12, 38, 85, GRADE + 15, 49, ironSteel);
  g.box(84, GRADE + 14, 37, 85, GRADE + 17, 38, oakPlank);
  g.box(84, GRADE + 14, 49, 85, GRADE + 17, 50, oakPlank);

  // Stacked Raw Bark Log Pyramid (North Saw-Shed Bay) & Sawn Lumber Planks (South Saw-Shed Bay)
  addRawLog(g, 74, GRADE + 1, 22, 26, logBark, cutEndGrain);
  addRawLog(g, 74, GRADE + 1, 27, 26, logBark, cutEndGrain);
  addRawLog(g, 76, GRADE + 5, 24, 22, logBark, cutEndGrain);
  g.box(76, GRADE + 1, 55, 98, GRADE + 3, 63, oakPlank);
  g.box(78, GRADE + 4, 56, 96, GRADE + 6, 62, cedarHeart);
  g.box(80, GRADE + 7, 57, 94, GRADE + 8, 61, cutEndGrain);

  // 4. South-East Fieldstone Cooling Trough (zero static water voxels -> v2 waterLayout) & Grindstone Frame
  g.box(POOL_X0 - 2, 0, POOL_Z0 - 2, POOL_X1 + 2, POOL_RIM_Y, POOL_Z1 + 2, fieldStone);
  g.clearBox(POOL_X0, POOL_FLOOR_Y, POOL_Z0, POOL_X1, POOL_RIM_Y + 2, POOL_Z1);
  g.box(POOL_X0 - 2, POOL_RIM_Y, POOL_Z0 - 2, POOL_X1 + 2, POOL_RIM_Y, POOL_Z0 - 1, stoneQuoin);
  g.box(POOL_X0 - 2, POOL_RIM_Y, POOL_Z1 + 1, POOL_X1 + 2, POOL_RIM_Y, POOL_Z1 + 2, stoneQuoin);
  // Rain-barrel & wooden spout feeding the cooling trough
  g.box(88, GRADE + 1, 67, 94, GRADE + 12, 72, oakPlank);
  g.box(88, GRADE + 4, 67, 94, GRADE + 5, 72, ironDark);
  g.box(88, GRADE + 9, 67, 94, GRADE + 10, 72, ironDark);
  g.box(90, GRADE + 10, 71, 92, GRADE + 11, POOL_Z0 + 1, bronzeTrim);

  // Oak A-Frame Stand for Rotating Grindstone Wheel (`x = 72, z = 76`)
  g.box(69, GRADE + 1, 74, 70, GRADE + 8, 78, oakBeam);
  g.box(74, GRADE + 1, 74, 75, GRADE + 8, 78, oakBeam);
  g.box(69, GRADE + 1, 73, 75, GRADE + 2, 79, oakBeam);

  // Projecting iron bracket on SE Saw-Shed post for `lumber_yard_lantern_swing`
  g.box(106, 31, 66, 107, 32, 71, ironDark);

  // 5. 4 Forestry Guild Banners & Canvas Windbreak Curtains (`clothParts`, pin: 'top')
  const clothAnchors = [
    { axis: 'z', x: 28, y: GRADE + 24, z: CAB_Z1 + 10, w: 0.58, h: 1.35, tint: 0x2f5e3e, phase: 0.2 },
    { axis: 'z', x: 50, y: GRADE + 24, z: CAB_Z1 + 10, w: 0.58, h: 1.35, tint: 0xb8862e, phase: 0.9 },
    { axis: 'z', x: 96, y: 34, z: SHED_Z0 - 1, w: 1.30, h: 1.50, tint: 0xd2c4a6, phase: 1.6 },
    { axis: 'z', x: 96, y: 34, z: SHED_Z1 + 1, w: 1.30, h: 1.50, tint: 0xd2c4a6, phase: 2.3 },
  ];
  for (const b of clothAnchors) {
    g.box(b.x - 4, b.y, b.z - 1, b.x + 4, b.y + 1, b.z + 1, oakBeam);
    if (b.x === 96) {
      g.box(b.x - 3, b.y + 1, b.z, b.x - 3, b.y + 5, b.z, oakBeam);
      g.box(b.x + 3, b.y + 1, b.z, b.x + 3, b.y + 5, b.z, oakBeam);
    }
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
        amplitude: 0.09,
        phase: b.phase,
      })
    )
  );

  // Strict v2 waterLayout (1 stone blade-cooling trough pool + 1 rain-barrel spout pour flow)
  const waterLayout = Object.freeze({
    version: 2,
    pools: Object.freeze([
      Object.freeze({
        id: 'sawmill_cooling_trough',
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
        id: 'barrel_cooling_spout_pour',
        kind: 'pour',
        source: Object.freeze([toX(91), toY(GRADE + 10), toZ(POOL_Z0 + 1)]),
        receiver: 'sawmill_cooling_trough',
        landingXZ: Object.freeze([toX(91), toZ(POOL_Z0 + 3)]),
        widthM: 0.14,
      }),
    ]),
  });

  // 6. Build 3 Real Separable Kinetic Sub-Meshes (local coords relative to pivot, localMinY === 0!)
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;

  // Sub-mesh A: Operable Planked Oak Woodsman Cabin Door Leaf (14x22x2)
  const doorGrid = new VoxelCraftGrid(14, 22, 2, { voxelSizeMeters: VS });
  doorGrid.box(0, 0, 0, 13, 21, 1, oakPlank);
  doorGrid.box(0, 0, 0, 1, 21, 1, logBark);
  doorGrid.box(12, 0, 0, 13, 21, 1, logBark);
  doorGrid.box(0, 3, 0, 13, 4, 1, ironDark);
  doorGrid.box(0, 17, 0, 13, 18, 1, ironDark);
  doorGrid.box(10, 10, 0, 11, 12, 1, bronzeTrim);
  const doorPivot = Object.freeze([toX(32), toY(GRADE + 1), toZ(CAB_Z1 + 1)]);

  // Sub-mesh B: Rotating Sandstone Axe-Sharpening Grindstone Wheel (4x8x8)
  const wheelGrid = new VoxelCraftGrid(4, 8, 8, { voxelSizeMeters: VS });
  wheelGrid.box(1, 1, 0, 2, 6, 7, stoneQuoin);
  wheelGrid.box(1, 0, 1, 2, 7, 6, stoneQuoin);
  wheelGrid.box(0, 3, 3, 3, 4, 4, ironDark);
  const wheelPivot = Object.freeze([toX(72), toY(GRADE + 4), toZ(76)]);

  // Sub-mesh C: Swinging Logging-Yard Signboard & Lantern (6x9x4)
  const signGrid = new VoxelCraftGrid(6, 9, 4, { voxelSizeMeters: VS });
  signGrid.box(2, 6, 1, 3, 8, 2, ironDark);
  signGrid.box(0, 1, 1, 5, 5, 2, oakPlank);
  signGrid.box(1, 2, 1, 4, 4, 2, bronzeTrim);
  signGrid.box(2, 0, 1, 3, 0, 2, ironDark);
  const signPivot = Object.freeze([toX(106), toY(23), toZ(69)]);

  const resolvedKineticParts = Object.freeze([
    Object.freeze({ ...kineticParts[0], pivot: doorPivot }),
    Object.freeze({ ...kineticParts[1], pivot: wheelPivot }),
    Object.freeze({ ...kineticParts[2], pivot: signPivot }),
  ]);

  ctx?.inspectGrid?.(g, 'root');
  const handle = finish(id, g, { ...ctx, lodLevel }, {
    roughness: 0.82,
    metalness: 0.2,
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
  const wheelNode = buildKineticSubNode(WHEEL_NODE, wheelGrid, wheelPivot, lodLevel);
  const signNode = buildKineticSubNode(SIGN_NODE, signGrid, signPivot, lodLevel);

  handle.object3D.children = [
    ...(handle.object3D.children ?? []),
    doorNode,
    wheelNode,
    signNode,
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
