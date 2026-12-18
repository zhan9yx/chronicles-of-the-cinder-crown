/**
 * @file src/content/packs/settlement_layouts/territory_town_building_kits/p4s2_town_lumber_t1.js
 * Session 5 Unified Standard (Variant B) In-Place 0.0625m Architectural Refinement:
 * `c7_town_lumber_t1` - 林边伐木棚 (Forest-Edge Logging Shed).
 *
 * Key Upgrades:
 *  - 0.0625m (1/16m) fine voxel grid (1.6x proportional scale-up from 0.10m): preserves exact
 *    packed-earth & cobble logging yard (`10.5m x 7.1m x 7.7m`, front +Z), West enclosed
 *    Woodsman Cabin with golden-thatch gable roof & stone woodstove chimney, 6 recessed glazed
 *    cabin windows (`glassPanes`), East open-sided bark-log Saw-Shed with cedar-shingle lean-to
 *    roof, two-man crosscut saw trestle, log pyramid & sawn planks, South-East fieldstone
 *    blade-cooling trough (`waterLayout` v2, dry cavity), 4 forestry banners & windbreaks
 *    (`clothParts`), and 3 separable kinetic sub-meshes (`lumber_shed_door_leaf`,
 *    `lumber_grindstone_wheel`, `lumber_yard_lantern_swing`).
 *  - `paint()` surface craft (`VoxelV3SurfaceCraft.js`) with band-quantized vertical weathering
 *    (`shadeColorHex`) across stone, plaster, bark timber, thatch, cedar shingle, and iron.
 *  - 6.25cm `ArchitecturalRelief` (`wallFrame`, `steppedPier`, `archRing`): adds stepped stone
 *    and timber corner piers along the Woodsman Cabin and arched timber-and-stone lintel rings
 *    over the South, North, and East doorways while keeping all passages unobstructed.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';
import {
  finish,
  grid,
  paint,
} from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  archRing,
  steppedPier,
  wallFrame,
} from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c7_town_lumber_t1';

const VS = 0.0625; // 1/16m per voxel (1.6x scale-up from 0.10m)
const W = 192;
const H = 136;
const D = 154;

const GRADE = 3;      // Grounded yard/plinth top at y=3 (0.1875m), solid to y=0

// West enclosed woodsman cabin footprint (1.6x scaled)
const CAB_X0 = 22;
const CAB_X1 = 102;
const CAB_Z0 = 29;
const CAB_Z1 = 109;
const CAB_PLATE = 64; // Eaves at 4.0m (3.6m+ clear interior headroom)
const CAB_CX = 62;
const CAB_CZ = 69;

// East open-sided saw-shed canopy footprint (1.6x scaled)
const SHED_X0 = 102;
const SHED_X1 = 173;
const SHED_Z0 = 29;
const SHED_Z1 = 109;

// South-East fieldstone blade-cooling & whetstone trough (v2 waterLayout, zero static water)
const POOL_X0 = 128;
const POOL_X1 = 163;
const POOL_Z0 = 117;
const POOL_Z1 = 131;
const POOL_FLOOR_Y = 5;
const POOL_LEVEL_Y = 11;
const POOL_RIM_Y = 14;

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

function weatherMat(fn, yMin, yMax, lo = 0.89, hi = 1.08, bandShift = 2) {
  const span = Math.max(1, yMax - yMin);
  return (x, y, z) => {
    const qy = (y >> bandShift) << bandShift;
    const t = Math.max(0, Math.min(1, (qy - yMin) / span));
    return shadeColorHex(fn(x, y, z), lo + t * (hi - lo));
  };
}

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
    const z0 = wallCoord - 3;
    const z1 = wallCoord + 3;
    g.box(uStart - 2, yStart - 2, z0, uStart + widthU + 1, yStart + heightY + 1, z1, frameCol);
    g.clearBox(uStart, yStart, z0 - 2, uStart + widthU - 1, yStart + heightY - 1, z1 + 2);
    g.box(uStart - 3, yStart - 3, z0 - 2, uStart + widthU + 2, yStart - 1, z1 + 2, sillCol);
    const xm = Math.floor(uMid);
    const ym = Math.floor(yMid);
    g.box(xm, yStart, wallCoord, xm, yStart + heightY - 1, wallCoord, frameCol);
    g.box(uStart, ym, wallCoord, uStart + widthU - 1, ym, wallCoord, frameCol);
    glassRecords.push({ axis: 'z', x: uMid, y: yMid, z: wallCoord + 0.5, w: +(widthU * VS).toFixed(3), h: +(heightY * VS).toFixed(3) });
  } else {
    const x0 = wallCoord - 3;
    const x1 = wallCoord + 3;
    g.box(x0, yStart - 2, uStart - 2, x1, yStart + heightY + 1, uStart + widthU + 1, frameCol);
    g.clearBox(x0 - 2, yStart, uStart, x1 + 2, yStart + heightY - 1, uStart + widthU - 1);
    g.box(x0 - 2, yStart - 3, uStart - 3, x1 + 2, yStart - 1, uStart + widthU + 2, sillCol);
    const zm = Math.floor(uMid);
    const ym = Math.floor(yMid);
    g.box(wallCoord, yStart, zm, wallCoord, yStart + heightY - 1, zm, frameCol);
    g.box(wallCoord, ym, uStart, wallCoord, ym, uStart + widthU - 1, frameCol);
    glassRecords.push({ axis: 'x', x: wallCoord + 0.5, y: yMid, z: uMid, w: +(widthU * VS).toFixed(3), h: +(heightY * VS).toFixed(3) });
  }
}

function addRawLog(g, x0, y0, z0, lengthX, barkCol, endCol) {
  g.box(x0, y0, z0, x0 + lengthX - 1, y0 + 5, z0 + 5, barkCol);
  g.box(x0, y0 + 1, z0 + 1, x0, y0 + 4, z0 + 4, endCol);
  g.box(x0 + lengthX - 1, y0 + 1, z0 + 1, x0 + lengthX - 1, y0 + 4, z0 + 4, endCol);
}


// Blueprint 402B: pure-data dry closed-shell fluid container sidecar
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: "sawmill_cooling_trough",
    closedShell: true,
    initialMass: 0,
    capacityL: 1077,
    spillRimY: 0.875,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "sawmill_cooling_trough_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: 3.0625,
          y: 0.875,
          z: 2.9375,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 0.35,
      }),
      Object.freeze({
        id: "sawmill_cooling_trough_inlet",
        kind: "inlet",
        localPos: Object.freeze({
          x: 3.0625,
          y: 1.025,
          z: 2.65,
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
    id: "sawmill_cooling_trough_source",
    kind: "spout_inlet",
    flowRateLs: 1.5,
    localPos: Object.freeze({
      x: 3.0625,
      y: 1.125,
      z: 2.9375,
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

  const earthPacked = paint("plaster", 0x6d5c49);
  const yardCobble = paint("ashlar", 0x7c7b73);
  const fieldStone = weatherMat(paint("ashlar", 0x666b6e), 0, 114, 0.89, 1.07, 2);
  const stoneQuoin = paint("ashlar", 0x9ea29e);
  const logBark = weatherMat(paint("timber", 0x3e2b1d), 3, 66, 0.90, 1.07, 3);
  const oakBeam = paint("timber", 0x5a3e28);
  const oakPlank = weatherMat(paint("timber", 0x7e5b3c), 3, 64, 0.91, 1.08, 3);
  const cedarHeart = weatherMat(paint("timber", 0xa67c52), 3, 40, 0.91, 1.08, 2);
  const cutEndGrain = paint("endgrain", 0xd4b483);
  const plasterWarm = weatherMat(paint("plaster", 0xd8cfc0), 14, 65, 0.90, 1.08, 2);
  const thatchMain = weatherMat(paint("thatch", 0xb8964e), 60, 102, 0.89, 1.09, 2);
  const thatchShadow = weatherMat(paint("thatch", 0x8c6f34), 60, 102, 0.89, 1.08, 2);
  const shingleRoof = weatherMat(paint("tile", 0x524034), 54, 72, 0.90, 1.08, 2);
  const ironDark = paint("metal", 0x262a31);
  const ironSteel = paint("metal", 0x6a7685);
  const bronzeTrim = paint("metal", 0xab853c);

  const frames = {
    front: wallFrame(g, 'front', CAB_Z1),
    rear: wallFrame(g, 'rear', CAB_Z0),
    left: wallFrame(g, 'left', CAB_X0),
    right: wallFrame(g, 'right', CAB_X1),
  };

  // 1. Grounded Packed-Earth & Cobblestone Logging Yard (y = 0..GRADE=3, solid to y=0)
  // Merge hidden y=0 underside flat for clean vertex budget; paint() on y=1..GRADE
  g.box(13, 0, 16, 180, 0, 138, 0x666b6e);
  g.box(13, 1, 16, 180, 2, 138, fieldStone);
  g.box(13, GRADE, 16, 180, GRADE, 138, earthPacked);
  g.box(38, GRADE, 109, 125, GRADE, 134, yardCobble);
  // Sawdust & plank floor inside West Woodsman Cabin
  for (let pz = CAB_Z0 + 5; pz <= CAB_Z1 - 5; pz += 3) {
    g.box(CAB_X0 + 5, GRADE, pz, CAB_X1 - 5, GRADE, Math.min(CAB_Z1 - 5, pz + 2), (pz % 6 === 0) ? oakPlank : cedarHeart);
  }

  // 2. West Enclosed Woodsman Cabin & Tool Store (x = 22..102, z = 29..109, y = 4..64)
  g.box(CAB_X0, GRADE + 1, CAB_Z0, CAB_X1, GRADE + 11, CAB_Z1, fieldStone);
  g.box(CAB_X0, GRADE + 12, CAB_Z0, CAB_X1, CAB_PLATE, CAB_Z1, plasterWarm);
  g.clearBox(CAB_X0 + 5, GRADE + 1, CAB_Z0 + 5, CAB_X1 - 5, CAB_PLATE - 2, CAB_Z1 - 5);

  // Bark-on oak corner logs, wall studs, eaves beams & horizontal timber girts
  for (const px of [CAB_X0, 48, 77, CAB_X1]) {
    g.box(px - 2, GRADE + 1, CAB_Z0 - 1, px + 2, CAB_PLATE, CAB_Z0 + 1, logBark);
    g.box(px - 2, GRADE + 1, CAB_Z1 - 1, px + 2, CAB_PLATE, CAB_Z1 + 1, logBark);
  }
  for (const pz of [CAB_Z0, 54, 83, CAB_Z1]) {
    g.box(CAB_X0 - 1, GRADE + 1, pz - 2, CAB_X0 + 1, CAB_PLATE, pz + 2, logBark);
    g.box(CAB_X1 - 1, GRADE + 1, pz - 2, CAB_X1 + 1, CAB_PLATE, pz + 2, logBark);
  }
  g.box(CAB_X0 - 1, GRADE + 35, CAB_Z0 - 1, CAB_X1 + 1, GRADE + 37, CAB_Z1 + 1, oakBeam);
  g.clearBox(CAB_X0 + 3, GRADE + 35, CAB_Z0 + 3, CAB_X1 - 3, GRADE + 37, CAB_Z1 - 3);

  // 6.25cm ArchitecturalRelief steppedPier corner buttresses on Woodsman Cabin
  for (const u of [CAB_X0 + 2, CAB_X1 - 2]) {
    steppedPier(frames.front, { center: u, base: GRADE + 1, spring: CAB_PLATE - 4, half: 3, stone: 0x666b6e, trim: 0x9ea29e });
    steppedPier(frames.rear, { center: u, base: GRADE + 1, spring: CAB_PLATE - 4, half: 3, stone: 0x666b6e, trim: 0x9ea29e });
  }
  for (const u of [CAB_Z0 + 2, CAB_Z1 - 2]) {
    steppedPier(frames.left, { center: u, base: GRADE + 1, spring: CAB_PLATE - 4, half: 3, stone: 0x666b6e, trim: 0x9ea29e });
    steppedPier(frames.right, { center: u, base: GRADE + 1, spring: CAB_PLATE - 4, half: 3, stone: 0x666b6e, trim: 0x9ea29e });
  }

  // South (+Z) Main Cabin Doorway, North (-Z) Back Door & East (+X) Saw-Shed Pass-Through
  g.clearBox(51, GRADE + 1, CAB_Z1 - 6, 74, GRADE + 38, CAB_Z1 + 6);
  g.box(49, GRADE + 38, CAB_Z1 - 3, 76, GRADE + 41, CAB_Z1 + 3, logBark);
  archRing(frames.front, {
    center: CAB_CX,
    spring: GRADE + 31,
    radius: 11,
    thickness: 3,
    depth: 3,
    stone: 0x5a3e28,
    joint: 0x3e2b1d,
    key: 0x9ea29e,
  });

  g.clearBox(54, GRADE + 1, CAB_Z0 - 6, 70, GRADE + 35, CAB_Z0 + 6);
  g.box(52, GRADE + 35, CAB_Z0 - 3, 72, GRADE + 38, CAB_Z0 + 3, logBark);
  archRing(frames.rear, {
    center: CAB_CX,
    spring: GRADE + 29,
    radius: 8,
    thickness: 3,
    depth: 3,
    stone: 0x5a3e28,
    joint: 0x3e2b1d,
    key: 0x9ea29e,
  });

  g.clearBox(CAB_X1 - 6, GRADE + 1, 58, CAB_X1 + 6, GRADE + 38, 83);
  g.box(CAB_X1 - 3, GRADE + 38, 56, CAB_X1 + 3, GRADE + 41, 85, logBark);
  archRing(frames.right, {
    center: 70,
    spring: GRADE + 31,
    radius: 12,
    thickness: 3,
    depth: 3,
    stone: 0x5a3e28,
    joint: 0x3e2b1d,
    key: 0x9ea29e,
  });

  // South (+Z) Projecting Log Porch Canopy & Twin Warm Woodsman Lanterns (`emissive_glow`)
  for (const px of [45, 80]) {
    g.box(px - 2, GRADE + 1, CAB_Z1 + 13, px + 2, GRADE + 40, CAB_Z1 + 16, logBark);
  }
  g.box(42, GRADE + 40, CAB_Z1, 83, GRADE + 43, CAB_Z1 + 18, thatchMain);
  g.box(42, GRADE + 43, CAB_Z1, 83, GRADE + 45, CAB_Z1 + 10, thatchShadow);
  for (const lx of [48, 77]) {
    g.box(lx - 2, GRADE + 29, CAB_Z1 + 3, lx + 2, GRADE + 30, CAB_Z1 + 8, ironDark);
    g.box(lx - 1, GRADE + 31, CAB_Z1 + 5, lx + 1, GRADE + 35, CAB_Z1 + 8, 0xffcc5c, 'emissive_glow');
    g.box(lx - 3, GRADE + 36, CAB_Z1 + 3, lx + 3, GRADE + 37, CAB_Z1 + 9, bronzeTrim);
  }

  // 6 Recessed Glazed Cabin Windows (`glassPanes = 6`)
  const glassRecords = [];
  addCabinWindow(g, 'front', CAB_Z1, 30, GRADE + 16, 10, 16, logBark, stoneQuoin, glassRecords);
  addCabinWindow(g, 'rear', CAB_Z0, 32, GRADE + 16, 10, 16, logBark, stoneQuoin, glassRecords);
  addCabinWindow(g, 'rear', CAB_Z0, 80, GRADE + 16, 10, 16, logBark, stoneQuoin, glassRecords);
  addCabinWindow(g, 'left', CAB_X0, 38, GRADE + 16, 10, 16, logBark, stoneQuoin, glassRecords);
  addCabinWindow(g, 'left', CAB_X0, 86, GRADE + 16, 10, 16, logBark, stoneQuoin, glassRecords);
  addCabinWindow(g, 'right', CAB_X1, 38, GRADE + 16, 10, 16, logBark, stoneQuoin, glassRecords);

  // Solid Watertight Golden-Thatch Pitched Gable Roof over West Cabin (ridge along X, y = 64..100)
  const gableRise = 35;
  for (let dy = 0; dy <= gableRise; dy += 1) {
    const spanZ = Math.max(2, 45 - Math.round((dy / gableRise) * 43));
    const col = (dy % 4 === 0) ? thatchShadow : thatchMain;
    g.box(CAB_X0 - 5, CAB_PLATE + dy, CAB_CZ - spanZ, CAB_X1 + 5, CAB_PLATE + dy + 1, CAB_CZ + spanZ, col);
    // Dark oak gable bargeboards on West & East gable ends
    g.box(CAB_X0 - 5, CAB_PLATE + dy, CAB_CZ - spanZ, CAB_X0 - 3, CAB_PLATE + dy + 1, CAB_CZ - spanZ + 2, logBark);
    g.box(CAB_X0 - 5, CAB_PLATE + dy, CAB_CZ + spanZ - 2, CAB_X0 - 3, CAB_PLATE + dy + 1, CAB_CZ + spanZ, logBark);
    g.box(CAB_X1 + 3, CAB_PLATE + dy, CAB_CZ - spanZ, CAB_X1 + 5, CAB_PLATE + dy + 1, CAB_CZ - spanZ + 2, logBark);
    g.box(CAB_X1 + 3, CAB_PLATE + dy, CAB_CZ + spanZ - 2, CAB_X1 + 5, CAB_PLATE + dy + 1, CAB_CZ + spanZ, logBark);
  }
  g.box(CAB_X0 - 6, CAB_PLATE + gableRise + 1, CAB_CZ - 2, CAB_X1 + 6, CAB_PLATE + gableRise + 3, CAB_CZ + 2, oakBeam);

  // West Fieldstone Woodstove Hearth & Grounded Masonry Chimney (`y = 0..113` -> 7.125m)
  g.box(CAB_X0 - 5, 0, 61, CAB_X0 + 6, 109, 77, fieldStone);
  g.box(CAB_X0 - 6, 109, 59, CAB_X0 + 8, 113, 79, stoneQuoin);
  g.clearBox(CAB_X0 + 2, GRADE + 1, 64, CAB_X0 + 8, GRADE + 19, 74);
  // Glowing hearth embers (`emissive_glow`)
  g.box(CAB_X0 + 2, GRADE + 3, 67, CAB_X0 + 5, GRADE + 6, 71, 0xff9438, 'emissive_glow');

  // Cabin Interior: Carpenter Workbench, Iron-Bound Axe/Saw Chest & Ceiling Lantern
  g.box(61, GRADE + 1, 38, 90, GRADE + 13, 50, oakBeam);
  g.box(59, GRADE + 14, 37, 91, GRADE + 15, 51, cedarHeart);
  g.box(35, GRADE + 1, 37, 51, GRADE + 11, 46, ironDark);
  g.box(35, GRADE + 6, 35, 51, GRADE + 8, 48, bronzeTrim);
  g.box(CAB_X0 + 2, CAB_PLATE - 3, CAB_CZ - 2, CAB_X1 - 2, CAB_PLATE - 1, CAB_CZ + 2, oakBeam);
  g.box(CAB_CX - 2, CAB_PLATE - 11, CAB_CZ - 2, CAB_CX + 2, CAB_PLATE - 8, CAB_CZ + 2, 0xffcc5c, 'emissive_glow');
  g.box(CAB_CX, CAB_PLATE - 7, CAB_CZ, CAB_CX, CAB_PLATE - 3, CAB_CZ, ironDark);

  // 3. East Open-Sided Timber Saw-Shed Canopy (`x = 102..173, z = 29..109`)
  for (const px of [138, 170]) {
    for (const pz of [32, 70, 106]) {
      g.box(px - 2, 0, pz - 2, px + 2, 59, pz + 2, logBark);
      g.box(px - 3, GRADE + 1, pz - 3, px + 3, GRADE + 5, pz + 3, fieldStone);
    }
  }
  // Longitudinal tie-beams & sloped watertight cedar-shingle lean-to roof (`y = 56..69`)
  for (const px of [138, 170]) {
    g.box(px - 2, 56, SHED_Z0, px + 2, 59, SHED_Z1, oakBeam);
  }
  for (let dx = 0; dx <= 74; dx += 1) {
    const ry = 69 - Math.floor((dx / 74) * 13);
    const col = (dx % 6 === 0) ? oakBeam : shingleRoof;
    g.box(SHED_X0 + dx, ry, SHED_Z0 - 3, SHED_X0 + dx, ry + 3, SHED_Z1 + 3, col);
  }
  // Saw-Shed Hanging Work Lantern (`emissive_glow`)
  g.box(152, 50, 69, 155, 53, 72, 0xffcc5c, 'emissive_glow');
  g.box(153, 54, 70, 154, 59, 71, ironDark);

  // Two-Man Crosscut Sawing Trestle (`双人拉锯木马`), Peeled Cedar Log & Steel Crosscut Saw
  for (const tx of [122, 147]) {
    g.box(tx, GRADE + 1, 64, tx + 3, GRADE + 14, 66, oakBeam);
    g.box(tx, GRADE + 1, 74, tx + 3, GRADE + 14, 76, oakBeam);
    g.box(tx, GRADE + 13, 62, tx + 3, GRADE + 15, 77, oakBeam);
  }
  addRawLog(g, 117, GRADE + 16, 67, 38, cedarHeart, cutEndGrain);
  // Two-man steel crosscut saw blade resting across log
  g.box(134, GRADE + 19, 61, 136, GRADE + 24, 78, ironSteel);
  g.box(134, GRADE + 22, 59, 136, GRADE + 27, 61, oakPlank);
  g.box(134, GRADE + 22, 78, 136, GRADE + 27, 80, oakPlank);

  // Stacked Raw Bark Log Pyramid (North Saw-Shed Bay) & Sawn Lumber Planks (South Saw-Shed Bay)
  addRawLog(g, 118, GRADE + 1, 35, 42, logBark, cutEndGrain);
  addRawLog(g, 118, GRADE + 1, 43, 42, logBark, cutEndGrain);
  addRawLog(g, 122, GRADE + 7, 39, 35, logBark, cutEndGrain);
  g.box(122, GRADE + 1, 88, 157, GRADE + 5, 101, oakPlank);
  g.box(125, GRADE + 6, 90, 154, GRADE + 10, 99, cedarHeart);
  g.box(128, GRADE + 11, 91, 150, GRADE + 13, 98, cutEndGrain);

  // 4. South-East Fieldstone Cooling Trough (zero static water voxels -> v2 waterLayout) & Grindstone Frame
  g.box(POOL_X0 - 3, 0, POOL_Z0 - 3, POOL_X1 + 3, POOL_RIM_Y, POOL_Z1 + 3, fieldStone);
  g.clearBox(POOL_X0, POOL_FLOOR_Y, POOL_Z0, POOL_X1, POOL_RIM_Y + 3, POOL_Z1);
  g.box(POOL_X0 - 3, POOL_RIM_Y, POOL_Z0 - 3, POOL_X1 + 3, POOL_RIM_Y, POOL_Z0 - 1, stoneQuoin);
  g.box(POOL_X0 - 3, POOL_RIM_Y, POOL_Z1 + 1, POOL_X1 + 3, POOL_RIM_Y, POOL_Z1 + 3, stoneQuoin);
  // Rain-barrel & wooden spout feeding the cooling trough
  g.box(141, GRADE + 1, 107, 150, GRADE + 19, 115, oakPlank);
  g.box(141, GRADE + 6, 107, 150, GRADE + 8, 115, ironDark);
  g.box(141, GRADE + 14, 107, 150, GRADE + 16, 115, ironDark);
  g.box(144, GRADE + 16, 114, 147, GRADE + 18, POOL_Z0 + 2, bronzeTrim);

  // Oak A-Frame Stand for Rotating Grindstone Wheel (`x = 115, z = 122`)
  g.box(110, GRADE + 1, 118, 112, GRADE + 13, 125, oakBeam);
  g.box(118, GRADE + 1, 118, 120, GRADE + 13, 125, oakBeam);
  g.box(110, GRADE + 1, 117, 120, GRADE + 3, 126, oakBeam);

  // Projecting iron bracket on SE Saw-Shed post for `lumber_yard_lantern_swing`
  g.box(169, 50, 106, 171, 51, 114, ironDark);

  // 5. 4 Forestry Guild Banners & Canvas Windbreak Curtains (`clothParts`, pin: 'top')
  const clothAnchors = [
    { axis: 'z', x: 45, y: GRADE + 38, z: CAB_Z1 + 16, w: 0.58, h: 1.35, tint: 0x2f5e3e, phase: 0.2 },
    { axis: 'z', x: 80, y: GRADE + 38, z: CAB_Z1 + 16, w: 0.58, h: 1.35, tint: 0xb8862e, phase: 0.9 },
    { axis: 'z', x: 154, y: 54, z: SHED_Z0 - 2, w: 1.30, h: 1.50, tint: 0xd2c4a6, phase: 1.6 },
    { axis: 'z', x: 154, y: 54, z: SHED_Z1 + 2, w: 1.30, h: 1.50, tint: 0xd2c4a6, phase: 2.3 },
  ];
  for (const b of clothAnchors) {
    g.box(b.x - 6, b.y, b.z - 1, b.x + 6, b.y + 2, b.z + 1, oakBeam);
    if (b.x === 154) {
      g.box(b.x - 5, b.y + 2, b.z, b.x - 5, b.y + 8, b.z, oakBeam);
      g.box(b.x + 5, b.y + 2, b.z, b.x + 5, b.y + 8, b.z, oakBeam);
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
  

  // 6. Build 3 Real Separable Kinetic Sub-Meshes (local coords relative to pivot, localMinY === 0!)
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;

  // Sub-mesh A: Operable Planked Oak Woodsman Cabin Door Leaf (22x35x3)
  const doorGrid = new VoxelCraftGrid(22, 35, 3, { voxelSizeMeters: VS });
  doorGrid.box(0, 0, 0, 21, 34, 2, oakPlank);
  doorGrid.box(0, 0, 0, 2, 34, 2, logBark);
  doorGrid.box(19, 0, 0, 21, 34, 2, logBark);
  doorGrid.box(0, 5, 0, 21, 7, 2, ironDark);
  doorGrid.box(0, 27, 0, 21, 29, 2, ironDark);
  doorGrid.box(16, 16, 0, 18, 19, 2, bronzeTrim);
  const doorPivot = Object.freeze([toX(51), toY(GRADE + 1), toZ(CAB_Z1 + 2)]);

  // Sub-mesh B: Rotating Sandstone Axe-Sharpening Grindstone Wheel (6x13x13)
  const wheelGrid = new VoxelCraftGrid(6, 13, 13, { voxelSizeMeters: VS });
  wheelGrid.box(1, 2, 0, 4, 10, 12, stoneQuoin);
  wheelGrid.box(1, 0, 2, 4, 12, 10, stoneQuoin);
  wheelGrid.box(0, 5, 5, 5, 7, 7, ironDark);
  const wheelPivot = Object.freeze([toX(115), toY(GRADE + 6), toZ(122)]);

  // Sub-mesh C: Swinging Logging-Yard Signboard & Lantern (10x14x6)
  const signGrid = new VoxelCraftGrid(10, 14, 6, { voxelSizeMeters: VS });
  signGrid.box(4, 10, 2, 5, 13, 3, ironDark);
  signGrid.box(0, 2, 2, 9, 9, 3, oakPlank);
  signGrid.box(2, 4, 1, 7, 7, 4, bronzeTrim);
  signGrid.box(4, 0, 2, 5, 1, 3, ironDark);
  const signPivot = Object.freeze([toX(170), toY(37), toZ(110)]);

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
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10.625,7.125,7.75],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"chamber","x":0,"z":0,"hx":4.25,"hz":3.1,"floorY":0,"ceiling":6.0562}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
