/**
 * @file src/content/packs/settlement_layouts/living_town_streets_and_squares/p4s2_nightwatch_booth.js
 * Phase 4 Wave P4B14 (Seat neon02, Unified Variant B, VS = 0.0625m) Building Asset Upgrade:
 * `c8_str_nightwatch_booth` - 巡夜更夫亭 (Night-Watchman Stove Shelter Booth).
 *
 * Street-Corner Night-Watchman Shelter Architecture:
 *  - Grounded rusticated bluestone plinth and cobblestone street apron (`VS = 0.0625m`,
 *    front +Z, `bufMinY === 0`, `groundOffsetY === 0`) supporting a half-timbered
 *    oak-and-plaster watch booth with stepped stone piers (`steppedPier`), arched watch
 *    doorway (`archRing`), diagonal timber wind-braces, and a watertight grey-slate and
 *    terracotta gable roof with projecting bargeboards and exposed endgrain rafters.
 *  - North brick charcoal-stove corner hearth connected to a TRUE hollow vertical brick
 *    chimney flue rising past the ridge (`interiorMeta.flueChannels`, zero static smoke voxels),
 *    paired with an interior `emissive_glow` ember bed, warming copper kettle,
 *    boot-drying bench, patrol log desk, and watch supply chest.
 *  - South entry porch with stone steps, boot scraper, curfew notice board, twin hanging red
 *    oil-lanterns (`emissive_glow`), west street-side watch fire-brazier (`emissive_glow`),
 *    and 4 recessed shuttered watch-windows (`glassPanes` with positive 2-tuple size).
 *  - East timber lean-to firewood shelter alcove with stacked split logs and a dry-carved
 *    bluestone ember-quench rainwater cistern (`waterLayout` v2: 1 pool + 1 copper downspout
 *    `pour` flow, ZERO static water voxels).
 *  - 4 weather-resistant nightwatch pennants & porch eaves valances (`clothParts`, `pin: 'top'`).
 *  - 3 real separable kinetic sub-meshes aligned to occupied bounds midpoint (zero double-offset):
 *    operable `nightwatch_booth_door_leaf` (`actuator` + `travel: 'rotate'`), swinging brass
 *    `nightwatch_curfew_gong` (`oscillate`), and ridge `nightwatch_roof_vane` (`wind`).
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
  archRing,
  steppedPier,
  wallFrame,
} from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c8_str_nightwatch_booth';

const VS = 0.0625;
const S = 1.28;
const sc = (v) => Math.round(v * S);

const W = 144; // 9.00m
const H = 134; // 8.375m
const D = 124; // 7.75m

// Main booth outer wall bounds
const A = sc(14); // 18
const B = sc(82); // 105
const C = sc(14); // 18
const D_WALL = sc(74); // 95

const GRADE = sc(5); // 6 (0.375m)
const PLATE = sc(54); // 69 (4.3125m)
const RIDGE_Y = sc(82); // 105 (6.5625m)
const CHIMNEY_TOP_Y = sc(96); // 123 (7.6875m)

// Front south door opening
const DOOR_X0 = sc(37); // 47
const DOOR_X1 = sc(59); // 76
const DOOR_MID_X = sc(48); // 61

// East lean-to woodshed & dry-carved rainwater-quench cistern (strict v2 waterLayout)
const LEAN_X1 = sc(102); // 131
const POOL_X0 = sc(86); // 110
const POOL_X1 = sc(98); // 125
const POOL_Z0 = sc(50); // 64
const POOL_Z1 = sc(62); // 79
const POOL_FLOOR_Y = sc(4); // 5
const POOL_LEVEL_Y = sc(10); // 13
const POOL_RIM_Y = sc(12); // 15

const DOOR_NODE = 'nightwatch_booth_door_leaf';
const GONG_NODE = 'nightwatch_curfew_gong';
const VANE_NODE = 'nightwatch_roof_vane';

function makeSocket(id, kind, label, approach, contact, exit, part = undefined) {
  const s = {
    id,
    kind,
    label,
    approachLocal: Object.freeze({ position: Object.freeze({ x: approach[0], y: approach[1], z: approach[2] }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: contact[0], y: contact[1], z: contact[2] }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: exit[0], y: exit[1], z: exit[2] }) }),
  };
  if (part) s.part = part;
  return Object.freeze(s);
}

export const spec = Object.freeze({
  id: entryId,
  name: '巡夜更夫亭',
  nameEn: 'Night-Watchman Stove Shelter Booth',
  category: 'building',
  subCategory: 'town_street_nightwatch_booth',
  polityId: 'kingdom_greyharbor_south',
  buildingRole: 'civic_nightwatch_shelter',
  footprintM: Object.freeze([8.96, 7.68]),
  heightM: 8.32,
  voxelSizeMeters: VS,
  stories: 1,
  frontDir: '+Z',
  doorClearWidthM: 1.84,
  doorClearHeightM: 2.64,
  groundOffsetY: 0,
  style: 'living_town_half_timber_nightwatch_shelter',
});

export const facadePlan = Object.freeze({
  front: Object.freeze({
    facing: '+Z',
    composition: 'south_timber_rain_porch_with_arched_watch_door_curfew_board_and_gong_rack',
    openings: Object.freeze(['south_main_watch_door', 'south_west_watch_window']),
    ornament: Object.freeze(['bluestone_stoop_steps', 'twin_red_watch_lanterns', 'curfew_gong_rack', 'porch_valance_cloth']),
  }),
  rear: Object.freeze({
    facing: '-Z',
    composition: 'north_corbeled_brick_chimney_breast_with_hollow_flue_and_shuttered_watch_window',
    openings: Object.freeze(['north_rear_watch_window']),
    ornament: Object.freeze(['stepped_brick_chimney_stack', 'terracotta_chimney_pots', 'rear_eaves_lantern']),
  }),
  left: Object.freeze({
    facing: '-X',
    composition: 'west_half_timber_street_facade_with_wide_shuttered_window_and_corner_brazier',
    openings: Object.freeze(['west_street_watch_window']),
    ornament: Object.freeze(['diagonal_oak_braces', 'street_corner_fire_brazier', 'nightwatch_guild_banner']),
  }),
  right: Object.freeze({
    facing: '+X',
    composition: 'east_timber_lean_to_firewood_shelter_with_copper_downspout_and_quench_cistern',
    openings: Object.freeze(['east_upper_loft_window']),
    ornament: Object.freeze(['stacked_firewood_bays', 'bluestone_quench_cistern', 'copper_eaves_downspout']),
  }),
});

export const interiorMeta = Object.freeze({
  hasInterior: true,
  passable: true,
  stories: 1,
  clearHeadroomM: Object.freeze([3.6]),
  zones: Object.freeze([
    Object.freeze({ id: 'nightwatch_stove_alcove', floor: 0, purpose: 'brick_charcoal_stove_kettle_and_boot_drying_bench' }),
    Object.freeze({ id: 'patrol_log_desk_corner', floor: 0, purpose: 'curfew_hourglass_logbook_and_tallow_lamp' }),
    Object.freeze({ id: 'watch_supply_storage', floor: 0, purpose: 'lantern_oil_wicks_and_spare_clapper_chest' }),
    Object.freeze({ id: 'east_lean_to_woodshed', floor: 0, purpose: 'seasoned_firewood_stack_and_ember_quench_cistern' }),
  ]),
  flueChannels: Object.freeze([
    Object.freeze({
      id: 'north_charcoal_stove_flue',
      hearthBoundsVoxels: Object.freeze({ x0: sc(24), x1: sc(42), y0: GRADE + 1, y1: sc(28), z0: sc(17), z1: sc(30) }),
      boundsVoxels: Object.freeze({ x0: sc(31), x1: sc(37), y0: sc(14), y1: CHIMNEY_TOP_Y, z0: sc(11), z1: sc(15) }),
      hollow: true,
      hearthFloors: Object.freeze([0]),
    }),
  ]),
});

export const furnishingMeta = Object.freeze({
  storageProfile: Object.freeze({ kind: 'nightwatch_supply_chest', slots: 12 }),
  interactionSockets: Object.freeze([
    makeSocket('south_watch_door_socket', 'door', '推开巡夜更夫亭木门', [-0.6, 0.48, 2.8], [-0.6, 1.3, 2.1], [-0.6, 0.48, 1.4], DOOR_NODE),
    makeSocket('charcoal_stove_socket', 'light', '添炭拨旺暖炉炭火', [-1.8, 0.48, -1.1], [-1.8, 1.0, -1.8], [-1.8, 0.48, -0.9]),
    makeSocket('boot_bench_socket', 'seat', '坐长凳烘烤湿靴', [-1.5, 0.48, -0.3], [-1.5, 0.85, -0.8], [-1.5, 0.48, 0.1]),
    makeSocket('supply_chest_socket', 'storage', '开启值夜油灯补给箱', [-2.2, 0.48, 0.7], [-2.8, 0.9, 1.0], [-2.0, 0.48, 0.7]),
    makeSocket('curfew_board_socket', 'text', '查阅宵禁巡夜更次牌', [1.1, 0.48, 2.7], [1.1, 1.45, 2.1], [1.1, 0.48, 2.9]),
    makeSocket('quench_cistern_socket', 'water', '汲取蓄水石槽灭火水', [3.0, 0.32, 1.5], [3.0, 0.88, 0.9], [3.0, 0.32, 1.7]),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: DOOR_NODE,
    node: DOOR_NODE,
    nodeName: DOOR_NODE,
    label: '巡夜更夫亭包铁橡木门扉',
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([-1.4, 0.48, 2.1]),
    minAngle: 0,
    maxAngle: 1.55,
    speed: 2.1,
    phase: 0,
  }),
  Object.freeze({
    id: GONG_NODE,
    node: GONG_NODE,
    nodeName: GONG_NODE,
    label: '宵禁巡夜悬吊铜锣',
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([1.4, 1.9, 2.2]),
    amplitude: 0.18,
    speed: 1.5,
    phase: 0.35,
  }),
  Object.freeze({
    id: VANE_NODE,
    node: VANE_NODE,
    nodeName: VANE_NODE,
    label: '更夫亭屋脊铁制夜枭风标',
    mode: 'wind',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([-0.6, 6.64, -0.3]),
    amplitude: 0.42,
    speed: 0.95,
    phase: 1.1,
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'south_watch_door',
      kind: 'door',
      socket: 'south_watch_door_socket',
      node: DOOR_NODE,
      at: Object.freeze([-0.6, 1.3, 2.1]),
    }),
    Object.freeze({
      id: 'charcoal_stove_light',
      kind: 'light',
      socket: 'charcoal_stove_socket',
      at: Object.freeze([-1.8, 1.0, -1.8]),
    }),
    Object.freeze({
      id: 'watchman_boot_bench',
      kind: 'seat',
      socket: 'boot_bench_socket',
      at: Object.freeze([-1.5, 0.85, -0.8]),
    }),
    Object.freeze({
      id: 'watch_supply_chest',
      kind: 'storage',
      socket: 'supply_chest_socket',
      at: Object.freeze([-2.8, 0.9, 1.0]),
      accepts: Object.freeze(['oil_lantern', 'dry_tinder', 'patrol_clapper']),
      slots: 12,
    }),
    Object.freeze({
      id: 'curfew_notice_board',
      kind: 'text',
      socket: 'curfew_board_socket',
      at: Object.freeze([1.1, 1.45, 2.1]),
    }),
    Object.freeze({
      id: 'quench_rain_cistern',
      kind: 'water',
      socket: 'quench_cistern_socket',
      at: Object.freeze([3.0, 0.88, 0.9]),
    }),
  ]),
});

function computeOccupiedBounds(g) {
  const { dimX, dimY, dimZ, cells, _strideY, _strideZ } = g;
  let minX = dimX;
  let maxX = -1;
  let minY = dimY;
  let maxY = -1;
  let minZ = dimZ;
  let maxZ = -1;
  for (let y = 0; y < dimY; y += 1) {
    const yOff = y * _strideY;
    for (let z = 0; z < dimZ; z += 1) {
      const yzOff = yOff + z * _strideZ;
      for (let x = 0; x < dimX; x += 1) {
        if (cells[yzOff + x] !== 0) {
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
  if (maxX < 0) {
    return { minX: 0, maxX: dimX - 1, minY: 0, maxY: dimY - 1, minZ: 0, maxZ: dimZ - 1 };
  }
  return { minX, maxX, minY, maxY, minZ, maxZ };
}

function clampBox(g, x0, y0, z0, x1, y1, z1, color, mat = undefined) {
  const ax = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.min(x0, x1))));
  const bx = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.max(x0, x1))));
  const ay = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.min(y0, y1))));
  const by = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.max(y0, y1))));
  const az = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.min(z0, z1))));
  const bz = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1))));
  if (mat !== undefined) {
    g.box(ax, ay, az, bx, by, bz, color, mat);
  } else {
    g.box(ax, ay, az, bx, by, bz, color);
  }
}

function buildKineticSubNode(name, subGrid, pivot, lodLevel) {
  const subHandle = buildCraftAssetHandle(name, subGrid, {
    voxelSizeMeters: VS,
    lodLevel,
    autoCenter: false,
    groundOffsetY: 0,
  });
  const buffers = (subHandle.object3D?.buffers ?? []).map((buf) => ({
    ...buf,
    name: buf.materialKey || 'default',
  }));
  return {
    name,
    position: [pivot[0], pivot[1], pivot[2]],
    pivot: [pivot[0], pivot[1], pivot[2]],
    rotation: [0, 0, 0],
    scale: [1, 1, 1],
    isBone: true,
    buffers,
    children: [],
  };
}

function addShutteredWindow(g, face, plane, uCenter, vBase, halfW, height, P, glassRecs) {
  const isSide = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const u0 = uCenter - halfW;
  const u1 = uCenter + halfW;
  const v1 = vBase + height;

  const stamp = (ua, va, da, ub, vb, db, color, mat = undefined) => {
    if (isSide) {
      clampBox(g, plane + sign * da, va, ua, plane + sign * db, vb, ub, color, mat);
    } else {
      clampBox(g, ua, va, plane + sign * da, ub, vb, plane + sign * db, color, mat);
    }
  };

  // Carve deep window opening through the wall
  if (isSide) {
    g.clearBox(
      Math.min(plane + sign * -5, plane + sign * 2),
      vBase,
      u0,
      Math.max(plane + sign * -5, plane + sign * 2),
      v1,
      u1
    );
  } else {
    g.clearBox(
      u0,
      vBase,
      Math.min(plane + sign * -5, plane + sign * 2),
      u1,
      v1,
      Math.max(plane + sign * -5, plane + sign * 2)
    );
  }

  // Timber frame, projecting stone sill, and overhanging tiled rain hood
  stamp(u0 - 2, vBase, -3, u0 - 1, v1, 2, P.timberDark);
  stamp(u1 + 1, vBase, -3, u1 + 2, v1, 2, P.timberDark);
  stamp(u0 - 2, v1 + 1, -3, u1 + 2, v1 + 3, 2, P.timberDark);
  stamp(u0 - 4, vBase - 2, -2, u1 + 4, vBase - 1, 4, P.stoneTrim);
  stamp(u0 - 3, vBase - 5, 1, u0, vBase - 3, 3, P.timberMid);
  stamp(u1, vBase - 5, 1, u1 + 3, vBase - 3, 3, P.timberMid);
  stamp(u0 - 4, v1 + 3, -1, u1 + 4, v1 + 5, 5, P.roofTerracotta);

  // Recessed interior timber mullions
  for (let u = u0 + 5; u <= u1 - 4; u += 5) {
    stamp(u, vBase, -1, u, v1, -1, P.timberMid);
  }
  for (let v = vBase + 6; v <= v1 - 5; v += 6) {
    stamp(u0, v, -1, u1, v, -1, P.timberMid);
  }

  // Flanking louvered red-oxide wooden watch shutters with iron strap hinges
  const shutterW = 5;
  for (const dir of [-1, 1]) {
    const su0 = dir < 0 ? u0 - 2 - shutterW : u1 + 3;
    const su1 = dir < 0 ? u0 - 3 : u1 + 2 + shutterW;
    stamp(su0, vBase, 1, su1, v1, 1, P.shutterDark);
    stamp(su0, vBase, 2, su0, v1, 2, P.shutterRed);
    stamp(su1, vBase, 2, su1, v1, 2, P.shutterRed);
    for (let lv = vBase + 2; lv <= v1 - 2; lv += 3) {
      stamp(su0 + 1, lv, 2, su1 - 1, lv, 2, P.shutterRed);
    }
    const hingeU = dir < 0 ? su1 - 1 : su0;
    stamp(hingeU, vBase + 4, 2, hingeU + 1, vBase + 5, 3, P.ironDark, 'metal');
    stamp(hingeU, v1 - 5, 2, hingeU + 1, v1 - 4, 3, P.ironDark, 'metal');
  }

  // Record glassPane centered in the recessed opening
  glassRecs.push({
    axis: isSide ? 'x' : 'z',
    x: isSide ? plane + sign * -1.5 : uCenter,
    y: vBase + height * 0.5,
    z: isSide ? uCenter : plane + sign * -1.5,
    w: Number(((halfW * 2 - 1) * VS).toFixed(3)),
    h: Number(((height - 1) * VS).toFixed(3)),
  });
}

function addWatchLantern(g, cx, topY, cz, P) {
  // Forged-iron suspension bracket & brass hood
  clampBox(g, cx, topY - 3, cz, cx, topY, cz, P.ironDark, 'metal');
  clampBox(g, cx - 2, topY - 5, cz - 2, cx + 2, topY - 4, cz + 2, P.brassMid, 'metal');
  // Emissive warm oil-lantern core flush-mounted under brass hood (zero detached cells)
  clampBox(g, cx - 1, topY - 9, cz - 1, cx + 1, topY - 6, cz + 1, P.lanternGlow, 'emissive_glow');
  // Forged-iron corner cage bars connecting hood to brass drip tray
  for (const dx of [-2, 2]) {
    for (const dz of [-2, 2]) {
      clampBox(g, cx + dx, topY - 10, cz + dz, cx + dx, topY - 5, cz + dz, P.ironDark, 'metal');
    }
  }
  // Brass drip tray & crimson finial tassel
  clampBox(g, cx - 2, topY - 10, cz - 2, cx + 2, topY - 10, cz + 2, P.brassMid, 'metal');
  clampBox(g, cx, topY - 12, cz, cx, topY - 11, cz, P.shutterRed);
}


// Blueprint 402B: pure-data dry closed-shell fluid container sidecar
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: "nightwatch_quench_cistern",
    closedShell: true,
    initialMass: 0,
    capacityL: 549,
    spillRimY: 0.938,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "nightwatch_quench_cistern_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: 2.9375,
          y: 0.938,
          z: 0.6875,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 0.3748,
      }),
      Object.freeze({
        id: "nightwatch_quench_cistern_inlet",
        kind: "inlet",
        localPos: Object.freeze({
          x: 2.9375,
          y: 1.088,
          z: 0.369,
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
    id: "nightwatch_quench_cistern_source",
    kind: "spout_inlet",
    flowRateLs: 1.5,
    localPos: Object.freeze({
      x: 2.9375,
      y: 1.188,
      z: 0.6875,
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
  const lodLevel = ctx?.lodLevel ?? ctx?.lod ?? 0;
  const g = grid(W, H, D, VS);

  const P = {
    cobbleApron: paint('ashlar', 0x6f7276),
    plinthDark: paint('ashlar', 0x4b515a),
    plinthMid: paint('ashlar', 0x626973),
    stoneTrim: paint('ashlar', 0x999589),
    stoneCistern: paint('ashlar', 0x5c636c),
    wallPlaster: paint('plaster', 0xe6dcc6),
    wallPlasterInterior: paint('plaster', 0xdacfb6),
    brickWarm: paint('tile', 0x9b4b38),
    brickDark: paint('tile', 0x763729),
    brickSoot: paint('ashlar', 0x3b3532),
    timberDark: paint('timber', 0x432d1c),
    timberMid: paint('timber', 0x6d4a2d),
    timberPlank: paint('timber', 0x8e6540),
    timberLogEnd: paint('endgrain', 0xc29a6a),
    endgrainDark: paint('endgrain', 0x4f3521),
    roofSlate: paint('tile', 0x464e59),
    roofSlateDark: paint('tile', 0x343a44),
    roofTerracotta: paint('tile', 0x9d533c),
    shutterRed: paint('timber', 0x8c342b),
    shutterDark: paint('timber', 0x531f1b),
    ironDark: paint('metal', 0x2f333a),
    brassMid: paint('metal', 0xc59a3d),
    copperPatina: paint('metal', 0x63857a),
    copperBright: paint('metal', 0xb86d42),
    indigoBanner: 0x2c3f63,
    crimsonBanner: 0x8e2c26,
    slateBoard: paint('ashlar', 0x2b3038),
    chalkText: paint('plaster', 0xe5e0d4),
    lanternGlow: paint('glaze', 0xff9b42),
    emberGlow: paint('glaze', 0xff6b24),
    lampGlow: paint('glaze', 0xffd573),
    glassTint: 0xd6e6f2,
  };

  // 1. Grounded Cobblestone Street Apron (y = 0..2) & Rusticated Bluestone Plinth (y = 0..GRADE)
  const apX0 = sc(4);
  const apX1 = sc(107);
  const apZ0 = sc(6);
  const apZ1 = sc(89);
  g.box(apX0, 0, apZ0, apX1, 1, apZ1, P.cobbleApron);
  // Subtle stone curb framing the street corner
  g.box(apX0, 0, apZ1 - 1, apX1, 2, apZ1, P.plinthDark);
  g.box(apX0, 0, apZ0, apX0 + 1, 2, apZ1, P.plinthDark);
  g.box(apX1 - 1, 0, apZ0, apX1, 2, apZ1, P.plinthDark);
  g.box(apX0, 0, apZ0, apX1, 2, apZ0 + 1, P.plinthDark);

  // Main booth solid stone plinth + interior oak floorboards at y = GRADE
  g.box(A - 1, 0, C - 1, B + 1, GRADE, D_WALL + 1, P.plinthDark);
  g.box(A, 1, C, B, GRADE - 1, D_WALL, P.plinthMid);
  g.box(A - 2, GRADE, C - 2, B + 2, GRADE, D_WALL + 2, P.stoneTrim);
  g.box(A + 3, GRADE, C + 3, B - 3, GRADE, D_WALL - 3, P.timberPlank);

  // East lean-to bluestone floor pad (y = 0..4)
  g.box(B + 1, 0, sc(20), LEAN_X1 + 1, 4, sc(68), P.plinthMid);

  // 2. Main Booth Half-Timbered Walls (4 complete facades, y = GRADE+1 .. PLATE)
  const yDadoTop = sc(15); // 19
  const yBelt = sc(16); // 20
  g.box(A, GRADE + 1, C, B, yDadoTop, C + 4, P.plinthMid);
  g.box(A, GRADE + 1, D_WALL - 4, B, yDadoTop, D_WALL, P.plinthMid);
  g.box(A, GRADE + 1, C, A + 4, yDadoTop, D_WALL, P.plinthMid);
  g.box(B - 4, GRADE + 1, C, B, yDadoTop, D_WALL, P.plinthMid);
  // Moulded stone belt course
  g.box(A - 1, yBelt, C - 1, B + 1, yBelt + 1, C + 4, P.stoneTrim);
  g.box(A - 1, yBelt, D_WALL - 4, B + 1, yBelt + 1, D_WALL + 1, P.stoneTrim);
  g.box(A - 1, yBelt, C - 1, A + 4, yBelt + 1, D_WALL + 1, P.stoneTrim);
  g.box(B - 4, yBelt, C - 1, B + 1, yBelt + 1, D_WALL + 1, P.stoneTrim);

  // Upper plaster walls
  g.box(A, yBelt + 2, C, B, PLATE, C + 4, P.wallPlaster);
  g.box(A, yBelt + 2, D_WALL - 4, B, PLATE, D_WALL, P.wallPlaster);
  g.box(A, yBelt + 2, C, A + 4, PLATE, D_WALL, P.wallPlaster);
  g.box(B - 4, yBelt + 2, C, B, PLATE, D_WALL, P.wallPlaster);

  // Interior warm plaster wainscot & hollow interior clear
  g.clearBox(A + 5, GRADE + 1, C + 5, B - 5, PLATE - 1, D_WALL - 5);
  g.box(A + 5, GRADE + 1, C + 5, B - 5, yBelt, C + 5, P.timberMid);
  g.box(A + 5, GRADE + 1, D_WALL - 5, B - 5, yBelt, D_WALL - 5, P.timberMid);
  g.box(A + 5, GRADE + 1, C + 5, A + 5, yBelt, D_WALL - 5, P.timberMid);
  g.box(B - 5, GRADE + 1, C + 5, B - 5, yBelt, D_WALL - 5, P.timberMid);

  // Stepped corner stone piers (`steppedPier`) & half-timber oak posts/beams
  const frontStamp = wallFrame(g, 'front', D_WALL);
  const rearStamp = wallFrame(g, 'rear', C);
  steppedPier(frontStamp, { center: A, base: 0, spring: yBelt, half: 3, stone: P.plinthDark, trim: P.stoneTrim });
  steppedPier(frontStamp, { center: B, base: 0, spring: yBelt, half: 3, stone: P.plinthDark, trim: P.stoneTrim });
  steppedPier(rearStamp, { center: A, base: 0, spring: yBelt, half: 3, stone: P.plinthDark, trim: P.stoneTrim });
  steppedPier(rearStamp, { center: B, base: 0, spring: yBelt, half: 3, stone: P.plinthDark, trim: P.stoneTrim });
  for (const [cx, cz] of [[A, C], [B, C], [A, D_WALL], [B, D_WALL]]) {
    clampBox(g, cx - 2, yBelt + 1, cz - 2, cx + 2, PLATE + 1, cz + 2, P.timberDark);
  }
  // Horizontal oak mid-rails & top wall-plates on all 4 facades
  for (const ry of [yBelt + 2, sc(36), PLATE - 2]) {
    clampBox(g, A - 1, ry, C - 1, B + 1, ry + 2, C + 1, P.timberDark);
    clampBox(g, A - 1, ry, D_WALL - 1, B + 1, ry + 2, D_WALL + 1, P.timberDark);
    clampBox(g, A - 1, ry, C - 1, A + 1, ry + 2, D_WALL + 1, P.timberDark);
    clampBox(g, B - 1, ry, C - 1, B + 1, ry + 2, D_WALL + 1, P.timberDark);
  }
  // Intermediate vertical oak studs along all 4 walls
  for (const sx of [sc(32), sc(64)]) {
    clampBox(g, sx, yBelt + 2, C - 1, sx + 2, PLATE, C + 1, P.timberDark);
    clampBox(g, sx, yBelt + 2, D_WALL - 1, sx + 2, PLATE, D_WALL + 1, P.timberDark);
  }
  for (const sz of [sc(30), sc(58)]) {
    clampBox(g, A - 1, yBelt + 2, sz, A + 1, PLATE, sz + 2, P.timberDark);
    clampBox(g, B - 1, yBelt + 2, sz, B + 1, PLATE, sz + 2, P.timberDark);
  }

  // Diagonal oak wind-braces on west & east facades
  const braceSteps = sc(14);
  for (let i = 0; i <= braceSteps; i += 1) {
    clampBox(g, A - 1, sc(37) + i, C + 4 + i, A, sc(38) + i, C + 5 + i, P.timberDark);
    clampBox(g, A - 1, sc(37) + i, D_WALL - 4 - i, A, sc(38) + i, D_WALL - 5 - i, P.timberDark);
    clampBox(g, B, sc(37) + i, C + 4 + i, B + 1, sc(38) + i, C + 5 + i, P.timberDark);
    clampBox(g, B, sc(37) + i, D_WALL - 4 - i, B + 1, sc(38) + i, D_WALL - 5 - i, P.timberDark);
  }

  // 3. South Front Entrance (+Z), Stone Stoop, Timber Rain Porch, Curfew Board & Gong Rack
  const doorTopY = sc(38); // 49
  g.clearBox(DOOR_X0, GRADE + 1, D_WALL - 6, DOOR_X1, doorTopY, D_WALL + 3);
  g.box(DOOR_X0 - 3, GRADE + 1, D_WALL - 4, DOOR_X0 - 1, doorTopY + 1, D_WALL + 1, P.timberDark);
  g.box(DOOR_X1 + 1, GRADE + 1, D_WALL - 4, DOOR_X1 + 3, doorTopY + 1, D_WALL + 1, P.timberDark);
  g.box(DOOR_X0 - 4, doorTopY + 1, D_WALL - 4, DOOR_X1 + 4, doorTopY + 3, D_WALL + 2, P.timberDark);
  archRing(frontStamp, {
    center: DOOR_MID_X,
    spring: sc(30),
    radius: sc(11),
    thickness: 3,
    depth: 3,
    stone: P.stoneTrim,
    joint: P.brickSoot,
    key: P.plinthDark,
  });

  // Bluestone entry stoop steps (+Z) with flanking low bollards & iron boot scraper
  g.box(sc(34), 0, D_WALL + 1, sc(62), GRADE, D_WALL + sc(8), P.plinthMid);
  g.box(sc(36), 0, D_WALL + sc(9), sc(60), 4, D_WALL + sc(11), P.plinthMid);
  g.box(sc(38), 0, D_WALL + sc(12), sc(58), 2, D_WALL + sc(14), P.stoneTrim);
  // Flanking stone bollards
  clampBox(g, sc(33), 2, D_WALL + sc(10), sc(35), sc(11), D_WALL + sc(12), P.plinthDark);
  clampBox(g, sc(33), sc(12), D_WALL + sc(10), sc(35), sc(12) + 1, D_WALL + sc(12), P.stoneTrim);
  clampBox(g, sc(61), 2, D_WALL + sc(10), sc(63), sc(11), D_WALL + sc(12), P.plinthDark);
  clampBox(g, sc(61), sc(12), D_WALL + sc(10), sc(63), sc(12) + 1, D_WALL + sc(12), P.stoneTrim);
  // Forged-iron wet-boot scraper on west side of top step
  clampBox(g, sc(35), GRADE + 1, D_WALL + sc(5), sc(35) + 1, GRADE + 4, D_WALL + sc(7), P.ironDark, 'metal');
  clampBox(g, sc(35), GRADE + 3, D_WALL + sc(5), sc(38), GRADE + 3, D_WALL + sc(5) + 1, P.ironDark, 'metal');

  // Timber rain-porch canopy supported on chamfered oak posts
  for (const pxRaw of [33, 63]) {
    const px = sc(pxRaw);
    clampBox(g, px - 1, GRADE + 1, D_WALL + sc(7), px + 1, sc(40), D_WALL + sc(9), P.timberDark);
    clampBox(g, px - 2, GRADE + 1, D_WALL + sc(6), px + 2, GRADE + 5, D_WALL + sc(10), P.plinthDark);
    for (let k = 0; k < 8; k += 1) {
      clampBox(g, px, sc(35) + k, D_WALL + sc(7) - k, px, sc(36) + k, D_WALL + sc(8) - k, P.timberMid);
    }
  }
  clampBox(g, sc(31), sc(40), D_WALL + sc(6), sc(65), sc(42), D_WALL + sc(10), P.timberDark);
  // Sloped tiled porch visor roof
  const porchDzMax = sc(12);
  for (let dz = 0; dz <= porchDzMax; dz += 1) {
    const py = sc(49) - Math.floor(dz * 0.65);
    const tileBrush = dz % 4 === 0 ? P.roofTerracotta : P.roofSlate;
    clampBox(g, sc(29), py, D_WALL + dz, sc(67), py + 2, D_WALL + dz, tileBrush);
  }
  clampBox(g, sc(29), sc(40), D_WALL + porchDzMax, sc(67), sc(41) + 1, D_WALL + porchDzMax + 1, P.timberDark);

  // East front curfew slate notice board + bamboo clapper & gong hanging frame
  clampBox(g, sc(64), sc(18), D_WALL + 1, sc(78), sc(34), D_WALL + 3, P.timberDark);
  clampBox(g, sc(65), sc(19), D_WALL + 3, sc(77), sc(33), D_WALL + 3, P.slateBoard);
  clampBox(g, sc(67), sc(30), D_WALL + 3, sc(75), sc(30), D_WALL + 3, P.chalkText);
  clampBox(g, sc(67), sc(27), D_WALL + 3, sc(73), sc(27), D_WALL + 3, P.chalkText);
  clampBox(g, sc(67), sc(24), D_WALL + 3, sc(74), sc(24), D_WALL + 3, P.chalkText);
  clampBox(g, sc(63), sc(35), D_WALL + 1, sc(79), sc(36) + 1, D_WALL + 5, P.roofTerracotta);
  clampBox(g, sc(71), sc(33), D_WALL + 2, sc(77), sc(34) + 1, D_WALL + sc(5), P.ironDark, 'metal');
  clampBox(g, sc(65), sc(11), D_WALL + 1, sc(67), sc(16), D_WALL + 3, P.timberLogEnd);
  clampBox(g, sc(69), sc(12), D_WALL + 1, sc(70), sc(16), D_WALL + 3, P.timberMid);

  // 4. Shuttered Mullioned Watch-Windows on all 4 facades (`glassPanes`)
  const glassRecs = [];
  addShutteredWindow(g, 'front', D_WALL, sc(25), sc(22), sc(6), sc(14), P, glassRecs);
  addShutteredWindow(g, 'left', A, sc(44), sc(22), sc(10), sc(15), P, glassRecs);
  addShutteredWindow(g, 'rear', C, sc(62), sc(22), sc(9), sc(14), P, glassRecs);
  addShutteredWindow(g, 'right', B, sc(44), sc(38), sc(7), sc(11), P, glassRecs);

  // 5. North External Brick Chimney Breast & TRUE Hollow Vertical Flue (Zero static smoke!)
  g.box(sc(24), 0, sc(8), sc(44), sc(36), sc(15), P.plinthDark);
  g.box(sc(25), sc(16), sc(8), sc(43), PLATE, sc(15), P.brickWarm);
  g.box(sc(24), sc(36), sc(7), sc(44), sc(37) + 1, sc(16), P.stoneTrim);
  g.box(sc(27), PLATE + 1, sc(9), sc(41), CHIMNEY_TOP_Y - 5, sc(17), P.brickWarm);
  g.box(sc(26), CHIMNEY_TOP_Y - 4, sc(8), sc(42), CHIMNEY_TOP_Y - 2, sc(18), P.stoneTrim);
  g.box(sc(27), CHIMNEY_TOP_Y - 1, sc(9), sc(41), CHIMNEY_TOP_Y, sc(17), P.brickDark);
  // Twin terracotta chimney pots
  g.box(sc(29), CHIMNEY_TOP_Y + 1, sc(11), sc(33), CHIMNEY_TOP_Y + 5, sc(15), P.roofTerracotta);
  g.box(sc(35), CHIMNEY_TOP_Y + 1, sc(11), sc(39), CHIMNEY_TOP_Y + 5, sc(15), P.roofTerracotta);

  // Carve TRUE unobstructed hollow flue from hearth throat all the way through chimney pots
  g.clearBox(sc(31), sc(14), sc(11), sc(37), CHIMNEY_TOP_Y + 5, sc(15));
  clampBox(g, sc(30), CHIMNEY_TOP_Y, sc(11), sc(30), CHIMNEY_TOP_Y, sc(15), P.brickSoot);
  clampBox(g, sc(38), CHIMNEY_TOP_Y, sc(11), sc(38), CHIMNEY_TOP_Y, sc(15), P.brickSoot);

  // 6. Watertight Pitched Gable Roof (y = PLATE-1 .. RIDGE_Y) with Bargeboards & Endgrain Rafters
  const roofOverhangX = sc(5);
  const roofOverhangZ = sc(6);
  const rx0 = A - roofOverhangX;
  const rx1 = B + roofOverhangX;
  const rz0 = C - roofOverhangZ;
  const rz1 = D_WALL + roofOverhangZ;
  const halfSpanZ = (rz1 - rz0) * 0.5;
  const midRoofZ = (rz0 + rz1) * 0.5;

  // Exposed endgrain rafter tails under North & South eaves
  for (let rx = rx0 + 4; rx <= rx1 - 4; rx += 9) {
    clampBox(g, rx, PLATE - 2, rz0 + 1, rx + 1, PLATE - 1, C, P.endgrainDark);
    clampBox(g, rx, PLATE - 2, D_WALL, rx + 1, PLATE - 1, rz1 - 1, P.endgrainDark);
  }

  // Solid gable end triangles
  for (let z = C; z <= D_WALL; z += 1) {
    const dist = Math.abs(z - midRoofZ);
    const roofY = Math.round(RIDGE_Y - (dist / halfSpanZ) * (RIDGE_Y - PLATE + 2));
    if (roofY > PLATE) {
      g.box(A, PLATE + 1, z, A + 4, roofY - 1, z, P.wallPlaster);
      g.box(B - 4, PLATE + 1, z, B, roofY - 1, z, P.wallPlaster);
      if ((z - C) % 12 === 0) {
        g.box(A - 1, PLATE + 1, z, A, roofY - 1, z, P.timberDark);
        g.box(B, PLATE + 1, z, B + 1, roofY - 1, z, P.timberDark);
      }
    }
  }

  // Pitched roof slopes
  for (let z = rz0; z <= rz1; z += 1) {
    const dist = Math.abs(z - midRoofZ);
    const roofY = Math.round(RIDGE_Y - (dist / halfSpanZ) * (RIDGE_Y - PLATE + 2));
    const isBand = Math.round(dist) % 8 === 0;
    const tileBrush = isBand ? P.roofTerracotta : ((Math.round(dist) % 3 === 0) ? P.roofSlateDark : P.roofSlate);
    g.box(rx0, roofY, z, rx1, roofY + 2, z, tileBrush);
    g.box(rx0 + 2, roofY - 1, z, rx1 - 2, roofY - 1, z, P.timberMid);
    clampBox(g, rx0 - 1, roofY - 1, z, rx0, roofY + 2, z, P.timberDark);
    clampBox(g, rx1, roofY - 1, z, rx1 + 1, roofY + 2, z, P.timberDark);
  }
  // Terracotta ridge cap
  g.box(rx0 - 1, RIDGE_Y + 2, Math.floor(midRoofZ) - 1, rx1 + 1, RIDGE_Y + 5, Math.ceil(midRoofZ) + 1, P.roofTerracotta);
  // Keep chimney shaft clear through roof slope
  g.box(sc(27), PLATE + 2, sc(9), sc(41), CHIMNEY_TOP_Y - 5, sc(17), P.brickWarm);
  g.clearBox(sc(31), sc(14), sc(11), sc(37), CHIMNEY_TOP_Y + 5, sc(15));

  // 7. East Timber Lean-To Firewood Shelter & Dry-Carved Rainwater Quench Cistern
  for (const lzRaw of [22, 46, 66]) {
    const lz = sc(lzRaw);
    clampBox(g, LEAN_X1 - 2, 4, lz - 1, LEAN_X1, sc(33), lz + 1, P.timberDark);
    clampBox(g, LEAN_X1 - 3, 2, lz - 2, LEAN_X1 + 1, 6, lz + 2, P.plinthDark);
  }
  clampBox(g, LEAN_X1 - 2, sc(32), sc(20), LEAN_X1, sc(34), sc(68), P.timberDark);
  for (let x = B; x <= LEAN_X1 + 4; x += 1) {
    const t = (x - B) / (LEAN_X1 + 4 - B);
    const ly = Math.round(sc(41) - t * sc(8));
    const brush = (x - B) % 5 === 0 ? P.roofTerracotta : P.roofSlate;
    clampBox(g, x, ly, sc(19), x, ly + 2, sc(69), brush);
  }
  // Stacked seasoned firewood logs
  for (let row = 0; row < 5; row += 1) {
    const ly = sc(5) + row * 4;
    for (let z = sc(25); z <= sc(43); z += 4) {
      clampBox(g, sc(84), ly, z, sc(96), ly + 3, z + 3, P.timberMid);
      clampBox(g, sc(97), ly, z, sc(97), ly + 3, z + 3, P.timberLogEnd);
    }
  }
  // Chopping stump & forged-iron hatchet
  clampBox(g, sc(86), 5, sc(46), sc(91), sc(10), sc(49), P.timberMid);
  clampBox(g, sc(87), sc(11), sc(47), sc(90), sc(11), sc(48), P.timberLogEnd);
  clampBox(g, sc(88), sc(12), sc(47), sc(89), sc(15), sc(48), P.ironDark, 'metal');

  // Dry-carved bluestone ember-quench rainwater cistern (ZERO static water voxels!)
  g.box(POOL_X0 - 3, 4, POOL_Z0 - 3, POOL_X1 + 3, POOL_RIM_Y, POOL_Z1 + 3, P.stoneCistern);
  g.box(POOL_X0 - 3, POOL_RIM_Y, POOL_Z0 - 3, POOL_X1 + 3, POOL_RIM_Y + 1, POOL_Z1 + 3, P.stoneTrim);
  g.clearBox(POOL_X0, POOL_FLOOR_Y + 1, POOL_Z0, POOL_X1, POOL_RIM_Y + 5, POOL_Z1);
  // Copper eaves gutter & downspout
  clampBox(g, LEAN_X1 + 1, sc(32), sc(20), LEAN_X1 + 3, sc(33) + 1, sc(68), P.copperPatina, 'metal');
  clampBox(g, LEAN_X1, sc(16), sc(55), LEAN_X1 + 2, sc(32), sc(57), P.copperPatina, 'metal');
  clampBox(g, sc(96), sc(15), sc(55), LEAN_X1, sc(16) + 1, sc(57), P.copperBright, 'metal');

  // 8. Exterior Nightwatch Lanterns & West Street-Corner Fire Brazier
  clampBox(g, sc(29), sc(38), D_WALL + sc(9), sc(32), sc(39) + 1, D_WALL + sc(11), P.ironDark, 'metal');
  addWatchLantern(g, sc(29), sc(38), D_WALL + sc(11), P);
  clampBox(g, sc(64), sc(38), D_WALL + sc(9), sc(67), sc(39) + 1, D_WALL + sc(11), P.ironDark, 'metal');
  addWatchLantern(g, sc(67), sc(38), D_WALL + sc(11), P);

  clampBox(g, A - 8, sc(40), sc(26), A - 1, sc(41) + 1, sc(27), P.ironDark, 'metal');
  addWatchLantern(g, A - 8, sc(40), sc(26), P);

  clampBox(g, sc(52), sc(42), C - 6, sc(53), sc(43) + 1, C - 1, P.ironDark, 'metal');
  addWatchLantern(g, sc(52), sc(42), C - 6, P);

  // West street-corner wrought-iron nightwatch warming brazier
  clampBox(g, sc(7), 2, sc(66), sc(12), sc(5), sc(71), P.plinthDark);
  clampBox(g, sc(8), sc(6), sc(67), sc(11), sc(12), sc(70), P.ironDark, 'metal');
  clampBox(g, sc(6), sc(13), sc(65), sc(13), sc(16), sc(72), P.ironDark, 'metal');
  g.clearBox(sc(7), sc(14), sc(66), sc(12), sc(16), sc(71));
  clampBox(g, sc(8), sc(14), sc(67), sc(11), sc(16), sc(70), P.emberGlow, 'emissive_glow');

  // 9. Walkable Furnished Watchman Interior
  g.box(sc(22), GRADE + 1, sc(18), sc(44), sc(24), sc(30), P.brickWarm);
  g.box(sc(21), sc(25), sc(18), sc(45), sc(26) + 1, sc(31), P.stoneTrim);
  g.clearBox(sc(28), GRADE + 4, sc(22), sc(38), sc(17), sc(31));
  clampBox(g, sc(31), GRADE + 4, sc(24), sc(34), GRADE + 7, sc(27), P.emberGlow, 'emissive_glow');
  for (let gx = sc(29); gx <= sc(37); gx += 3) {
    clampBox(g, gx, GRADE + 4, sc(29), gx, sc(14), sc(29), P.ironDark, 'metal');
  }
  clampBox(g, sc(31), sc(27), sc(23), sc(35), sc(31), sc(27), P.copperBright, 'metal');
  clampBox(g, sc(33), sc(32), sc(25), sc(33) + 1, sc(33) + 1, sc(25) + 1, P.brassMid, 'metal');

  // Boot-drying oak bench
  clampBox(g, sc(24), GRADE + 1, sc(36), sc(26), GRADE + sc(6), sc(42), P.timberDark);
  clampBox(g, sc(44), GRADE + 1, sc(36), sc(46), GRADE + sc(6), sc(42), P.timberDark);
  clampBox(g, sc(23), GRADE + sc(7), sc(35), sc(47), GRADE + sc(8) + 1, sc(43), P.timberPlank);
  clampBox(g, sc(28), GRADE + 1, sc(32), sc(30), GRADE + sc(4), sc(34), P.timberDark);
  clampBox(g, sc(33), GRADE + 1, sc(32), sc(35), GRADE + sc(4), sc(34), P.timberDark);

  // Northeast patrol log desk & curfew hourglass + glowing tallow lamp
  clampBox(g, sc(56), GRADE + 1, sc(18), sc(58), GRADE + sc(10), sc(27), P.timberDark);
  clampBox(g, sc(73), GRADE + 1, sc(18), sc(75), GRADE + sc(10), sc(27), P.timberDark);
  clampBox(g, sc(55), GRADE + sc(11), sc(18), sc(76), GRADE + sc(12) + 1, sc(28), P.timberPlank);
  clampBox(g, sc(60), GRADE + sc(13), sc(21), sc(66), GRADE + sc(13) + 1, sc(25), P.chalkText);
  clampBox(g, sc(69), GRADE + sc(13), sc(22), sc(70), GRADE + sc(16), sc(23), P.brassMid, 'metal');
  clampBox(g, sc(57), GRADE + sc(13), sc(21), sc(58) + 1, GRADE + sc(14) + 1, sc(22) + 1, P.lampGlow, 'emissive_glow');

  // Southwest watch supply & oil-lantern chest
  clampBox(g, sc(18), GRADE + 1, sc(54), sc(28), GRADE + sc(9), sc(66), P.timberMid);
  clampBox(g, sc(18), GRADE + sc(9), sc(54), sc(28), GRADE + sc(10) + 1, sc(66), P.timberDark);
  clampBox(g, sc(28), GRADE + sc(5), sc(59), sc(28) + 1, GRADE + sc(7), sc(61), P.brassMid, 'metal');

  // Interior exposed oak ceiling joists
  for (let x = A + 10; x <= B - 10; x += 15) {
    clampBox(g, x, PLATE - 3, C + 5, x + 2, PLATE - 1, D_WALL - 5, P.timberDark);
  }

  // 10. Compute exact occupied voxel bounds for centered multi-channel alignment
  const bounds = computeOccupiedBounds(g);
  const centerX = (bounds.minX + bounds.maxX + 1) * 0.5 * VS;
  const centerZ = (bounds.minZ + bounds.maxZ + 1) * 0.5 * VS;
  const baseY = bounds.minY * VS;
  const toX = (vx) => Number(((vx + 0.5) * VS - centerX).toFixed(3));
  const toY = (vy) => Number((vy * VS - baseY).toFixed(3));
  const toZ = (vz) => Number(((vz + 0.5) * VS - centerZ).toFixed(3));

  const glassPanes = Object.freeze(
    glassRecs.map((rec, idx) =>
      Object.freeze({
        id: `nightwatch_window_glass_${idx + 1}`,
        position: Object.freeze([toX(rec.x), toY(rec.y), toZ(rec.z)]),
        size: Object.freeze([rec.w, rec.h]),
        rotation: Object.freeze([0, rec.axis === 'x' ? Math.PI * 0.5 : 0, 0]),
        tint: P.glassTint,
        opacity: 0.44,
      })
    )
  );

  // 4 Nightwatch Banners & Porch Eaves Valances (`clothParts`, strict `pin: 'top'`)
  const clothSpecs = [
    { id: 'porch_valance_cloth_w', x: sc(39), y: sc(40), z: D_WALL + porchDzMax + 1, w: 1.2, h: 0.45, rotY: 0, tint: P.indigoBanner, phase: 0.0 },
    { id: 'porch_valance_cloth_e', x: sc(57), y: sc(40), z: D_WALL + porchDzMax + 1, w: 1.2, h: 0.45, rotY: 0, tint: P.crimsonBanner, phase: 0.9 },
    { id: 'west_guild_watch_banner', x: A - 3, y: sc(46), z: sc(62), w: 0.65, h: 1.65, rotY: Math.PI * 0.5, tint: P.indigoBanner, phase: 1.8 },
    { id: 'east_leanto_curfew_pennant', x: LEAN_X1 + 3, y: sc(31), z: sc(34), w: 0.55, h: 1.35, rotY: Math.PI * 0.5, tint: P.crimsonBanner, phase: 2.7 },
  ];
  const clothParts = Object.freeze(
    clothSpecs.map((b) =>
      Object.freeze({
        id: b.id,
        position: Object.freeze([toX(b.x), toY(b.y), toZ(b.z)]),
        size: Object.freeze([b.w, b.h]),
        rotation: Object.freeze([0, b.rotY, 0]),
        tint: b.tint,
        pin: 'top',
        amplitude: 0.09,
        phase: b.phase,
      })
    )
  );

  // Strict v2 waterLayout (1 dry-carved ember-quench rainwater cistern + 1 copper downspout pour flow)
  

  // 11. Build 3 Real Separable Kinetic Sub-Meshes (scaled for VS = 0.0625)
  const doorGrid = new VoxelCraftGrid(28, 41, 3, { voxelSizeMeters: VS });
  doorGrid.box(0, 0, 0, 27, 40, 2, P.timberMid);
  doorGrid.box(0, 0, 0, 3, 40, 2, P.timberDark);
  doorGrid.box(24, 0, 0, 27, 40, 2, P.timberDark);
  doorGrid.box(0, 0, 0, 27, 3, 2, P.ironDark);
  doorGrid.box(0, 18, 0, 27, 20, 2, P.ironDark);
  doorGrid.box(0, 37, 0, 27, 40, 2, P.ironDark);
  doorGrid.clearBox(8, 25, 0, 19, 33, 2);
  doorGrid.box(11, 25, 0, 12, 33, 2, P.ironDark);
  doorGrid.box(15, 25, 0, 16, 33, 2, P.ironDark);
  doorGrid.box(22, 16, 1, 23, 19, 2, P.brassMid);
  const doorPivot = Object.freeze([toX(DOOR_X0), toY(GRADE + 1), toZ(D_WALL - 1)]);

  const gongGrid = new VoxelCraftGrid(13, 14, 3, { voxelSizeMeters: VS });
  gongGrid.box(5, 11, 0, 7, 13, 2, P.ironDark);
  gongGrid.box(2, 1, 0, 10, 10, 2, P.brassMid);
  gongGrid.box(3, 0, 0, 9, 11, 2, P.brassMid);
  gongGrid.box(0, 3, 0, 12, 9, 2, P.brassMid);
  gongGrid.box(4, 4, 0, 8, 8, 2, P.copperBright);
  const gongPivot = Object.freeze([toX(sc(73)), toY(sc(22)), toZ(D_WALL + sc(4))]);

  const vaneGrid = new VoxelCraftGrid(16, 13, 4, { voxelSizeMeters: VS });
  vaneGrid.box(7, 0, 1, 8, 12, 2, P.ironDark);
  vaneGrid.box(0, 6, 1, 15, 8, 2, P.ironDark);
  vaneGrid.box(1, 5, 1, 4, 9, 2, P.brassMid);
  vaneGrid.box(10, 4, 1, 14, 10, 2, P.brassMid);
  const vanePivot = Object.freeze([toX(DOOR_MID_X), toY(RIDGE_Y + 5), toZ(midRoofZ)]);

  const resolvedKineticParts = Object.freeze([
    Object.freeze({ ...kineticParts[0], pivot: doorPivot }),
    Object.freeze({ ...kineticParts[1], pivot: gongPivot }),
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
  const gongNode = buildKineticSubNode(GONG_NODE, gongGrid, gongPivot, lodLevel);
  const vaneNode = buildKineticSubNode(VANE_NODE, vaneGrid, vanePivot, lodLevel);

  handle.object3D.children = [
    ...(handle.object3D.children ?? []),
    doorNode,
    gongNode,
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
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[8.375,8.125,6.75],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"chamber","x":0,"z":0,"hx":3.35,"hz":2.7,"floorY":0,"ceiling":6.9063}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
