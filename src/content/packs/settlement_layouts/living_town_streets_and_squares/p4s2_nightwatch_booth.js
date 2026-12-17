/**
 * @file src/content/packs/settlement_layouts/living_town_streets_and_squares/p4s2_nightwatch_booth.js
 * Phase 4 Wave P4B14 (Seat neon02) Building Asset Upgrade:
 * `c8_str_nightwatch_booth` - 巡夜更夫亭 (Night-Watchman Stove Shelter Booth).
 *
 * Street-Corner Night-Watchman Shelter Architecture:
 *  - Grounded rusticated bluestone plinth and cobblestone street apron (`8.96m x 8.32m x 7.68m`,
 *    VS = 0.08m, front +Z, `bufMinY === 0`, `groundOffsetY === 0`) supporting a half-timbered
 *    oak-and-plaster watch booth with stepped stone quoins, diagonal timber wind-braces, and
 *    a watertight grey-slate and terracotta gable roof with projecting bargeboards.
 *  - North brick charcoal-stove corner hearth connected to a TRUE hollow vertical brick
 *    chimney flue rising past the ridge (`interiorMeta.flueChannels`, zero static smoke voxels),
 *    paired with an interior `emissive_glow` ember bed (`>= 4x3x4`), warming copper kettle,
 *    boot-drying bench, patrol log desk, and watch supply chest.
 *  - South entry porch with stone steps, boot scraper, curfew notice board, twin hanging red
 *    oil-lanterns (`emissive_glow` 3x3x3 cores), west street-side watch fire-brazier (`emissive_glow`
 *    4x3x4 core), and 4 recessed shuttered watch-windows (`glassPanes` with positive 2-tuple size).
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

const VS = 0.08; // 0.08m per voxel
const W = 112;   // 8.96m
const H = 104;   // 8.32m
const D = 96;    // 7.68m

// Main booth outer wall bounds
const A = 14;
const B = 82;
const C = 14;
const D_WALL = 74;

const GRADE = 5;   // Interior oak floor & plinth crown at y=5 (0.40m)
const PLATE = 54;  // Main eaves wall-plate at y=54 (4.32m)
const RIDGE_Y = 82; // Main roof ridge at y=82 (6.56m)
const CHIMNEY_TOP_Y = 96; // Brick chimney crown at y=96 (7.68m)

// Front south door opening (clear width = 23 * 0.08 = 1.84m, clear height = 33 * 0.08 = 2.64m)
const DOOR_X0 = 37;
const DOOR_X1 = 59;
const DOOR_MID_X = 48;

// East lean-to woodshed & dry-carved rainwater-quench cistern (strict v2 waterLayout)
const LEAN_X1 = 102;
const POOL_X0 = 86;
const POOL_X1 = 98;
const POOL_Z0 = 50;
const POOL_Z1 = 62;
const POOL_FLOOR_Y = 4;
const POOL_LEVEL_Y = 10;
const POOL_RIM_Y = 12;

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
      hearthBoundsVoxels: Object.freeze({ x0: 24, x1: 42, y0: GRADE + 1, y1: 28, z0: 17, z1: 30 }),
      boundsVoxels: Object.freeze({ x0: 31, x1: 37, y0: 14, y1: CHIMNEY_TOP_Y, z0: 11, z1: 15 }),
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
      Math.min(plane + sign * -4, plane + sign * 2),
      vBase,
      u0,
      Math.max(plane + sign * -4, plane + sign * 2),
      v1,
      u1
    );
  } else {
    g.clearBox(
      u0,
      vBase,
      Math.min(plane + sign * -4, plane + sign * 2),
      u1,
      v1,
      Math.max(plane + sign * -4, plane + sign * 2)
    );
  }

  // Timber frame, projecting stone sill, and overhanging tiled rain hood
  stamp(u0 - 2, vBase, -2, u0 - 1, v1, 2, P.timberDarkFlat);
  stamp(u1 + 1, vBase, -2, u1 + 2, v1, 2, P.timberDarkFlat);
  stamp(u0 - 2, v1 + 1, -2, u1 + 2, v1 + 2, 2, P.timberDarkFlat);
  stamp(u0 - 3, vBase - 2, -2, u1 + 3, vBase - 1, 3, P.stoneTrim);
  stamp(u0 - 2, vBase - 4, 1, u0, vBase - 3, 2, P.timberMidFlat);
  stamp(u1, vBase - 4, 1, u1 + 2, vBase - 3, 2, P.timberMidFlat);
  stamp(u0 - 3, v1 + 3, -1, u1 + 3, v1 + 4, 4, P.roofTerracottaFlat);

  // Recessed interior timber mullions
  for (let u = u0 + 4; u <= u1 - 3; u += 4) {
    stamp(u, vBase, -1, u, v1, -1, P.timberMidFlat);
  }
  for (let v = vBase + 5; v <= v1 - 4; v += 5) {
    stamp(u0, v, -1, u1, v, -1, P.timberMidFlat);
  }

  // Flanking louvered red-oxide wooden watch shutters with iron strap hinges
  const shutterW = 4;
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
    stamp(hingeU, vBase + 3, 2, hingeU + 1, vBase + 4, 3, P.ironDark, 'metal');
    stamp(hingeU, v1 - 4, 2, hingeU + 1, v1 - 3, 3, P.ironDark, 'metal');
  }

  // Record glassPane centered in the recessed opening
  glassRecs.push({
    axis: isSide ? 'x' : 'z',
    x: isSide ? plane + sign * -1.2 : uCenter,
    y: vBase + height * 0.5,
    z: isSide ? uCenter : plane + sign * -1.2,
    w: Number(((halfW * 2 - 1) * VS).toFixed(3)),
    h: Number(((height - 1) * VS).toFixed(3)),
  });
}

function addWatchLantern(g, cx, topY, cz, P) {
  // Forged-iron suspension bracket & brass hood
  clampBox(g, cx, topY - 2, cz, cx, topY, cz, P.ironDark, 'metal');
  clampBox(g, cx - 2, topY - 4, cz - 2, cx + 2, topY - 3, cz + 2, P.brassMid, 'metal');
  // Emissive 3x3x3 warm oil-lantern core flush-mounted under brass hood (zero detached cells)
  clampBox(g, cx - 1, topY - 7, cz - 1, cx + 1, topY - 5, cz + 1, P.lanternGlow, 'emissive_glow');
  // Forged-iron corner cage bars connecting hood to brass drip tray
  for (const dx of [-2, 2]) {
    for (const dz of [-2, 2]) {
      clampBox(g, cx + dx, topY - 8, cz + dz, cx + dx, topY - 4, cz + dz, P.ironDark, 'metal');
    }
  }
  // Brass drip tray & crimson finial tassel
  clampBox(g, cx - 2, topY - 8, cz - 2, cx + 2, topY - 8, cz + 2, P.brassMid, 'metal');
  clampBox(g, cx, topY - 10, cz, cx, topY - 9, cz, P.shutterRed);
}

export function build(id = entryId, ctx = {}) {
  const lodLevel = ctx?.lodLevel ?? ctx?.lod ?? 0;
  const g = grid(W, H, D, VS);

  // Immediately evaluated integer flat colors + rich surface-craft brushes (all legal surface names)
  const evalColor = (surface, hex) => paint(surface, hex)(0, 0, 0);

  const P = {
    cobbleApron: paint('ashlar', 0x6f7276),
    plinthDark: paint('ashlar', 0x4b515a),
    plinthMid: paint('ashlar', 0x626973),
    stoneTrim: evalColor('ashlar', 0x999589),
    stoneCistern: paint('ashlar', 0x5c636c),
    wallPlaster: paint('plaster', 0xe6dcc6),
    wallPlasterInterior: paint('plaster', 0xdacfb6),
    brickWarm: paint('tile', 0x9b4b38),
    brickDark: evalColor('tile', 0x763729),
    brickSoot: evalColor('ashlar', 0x3b3532),
    timberDark: paint('timber', 0x432d1c),
    timberDarkFlat: evalColor('timber', 0x432d1c),
    timberMid: paint('timber', 0x6d4a2d),
    timberMidFlat: evalColor('timber', 0x6d4a2d),
    timberPlank: paint('timber', 0x8e6540),
    timberLogEnd: evalColor('timber', 0xc29a6a),
    roofSlate: paint('tile', 0x464e59),
    roofSlateDark: evalColor('tile', 0x343a44),
    roofTerracotta: paint('tile', 0x9d533c),
    roofTerracottaFlat: evalColor('tile', 0x9d533c),
    shutterRed: evalColor('timber', 0x8c342b),
    shutterDark: evalColor('timber', 0x531f1b),
    ironDark: evalColor('metal', 0x2f333a),
    brassMid: evalColor('metal', 0xc59a3d),
    copperPatina: evalColor('metal', 0x63857a),
    copperBright: evalColor('metal', 0xb86d42),
    indigoBanner: evalColor('silk', 0x2c3f63),
    crimsonBanner: evalColor('silk', 0x8e2c26),
    linenTrim: evalColor('silk', 0xd9cfb8),
    slateBoard: evalColor('ashlar', 0x2b3038),
    chalkText: evalColor('plaster', 0xe5e0d4),
    lanternGlow: evalColor('glaze', 0xff9b42),
    emberGlow: evalColor('glaze', 0xff6b24),
    lampGlow: evalColor('glaze', 0xffd573),
    glassTint: evalColor('glaze', 0xd6e6f2),
  };

  // 1. Grounded Cobblestone Street Apron (y = 0..2) & Rusticated Bluestone Plinth (y = 0..GRADE)
  g.box(4, 0, 6, 107, 1, 89, P.cobbleApron);
  // Subtle stone curb framing the street corner
  g.box(4, 0, 88, 107, 2, 89, P.plinthDark);
  g.box(4, 0, 6, 5, 2, 89, P.plinthDark);
  g.box(106, 0, 6, 107, 2, 89, P.plinthDark);
  g.box(4, 0, 6, 107, 2, 7, P.plinthDark);

  // Main booth solid stone plinth + interior oak floorboards at y = GRADE
  g.box(A - 1, 0, C - 1, B + 1, GRADE, D_WALL + 1, P.plinthDark);
  g.box(A, 1, C, B, GRADE - 1, D_WALL, P.plinthMid);
  g.box(A - 2, GRADE, C - 2, B + 2, GRADE, D_WALL + 2, P.stoneTrim);
  g.box(A + 2, GRADE, C + 2, B - 2, GRADE, D_WALL - 2, P.timberPlank);

  // East lean-to bluestone floor pad (y = 0..3)
  g.box(B + 1, 0, 20, LEAN_X1 + 1, 3, 68, P.plinthMid);

  // 2. Main Booth Half-Timbered Walls (4 complete facades, y = GRADE+1 .. PLATE)
  // Bluestone lower dado course (y = 6..15)
  g.box(A, GRADE + 1, C, B, 15, C + 3, P.plinthMid);
  g.box(A, GRADE + 1, D_WALL - 3, B, 15, D_WALL, P.plinthMid);
  g.box(A, GRADE + 1, C, A + 3, 15, D_WALL, P.plinthMid);
  g.box(B - 3, GRADE + 1, C, B, 15, D_WALL, P.plinthMid);
  // Moulded stone belt course at y = 16
  g.box(A - 1, 16, C - 1, B + 1, 16, C + 3, P.stoneTrim);
  g.box(A - 1, 16, D_WALL - 3, B + 1, 16, D_WALL + 1, P.stoneTrim);
  g.box(A - 1, 16, C - 1, A + 3, 16, D_WALL + 1, P.stoneTrim);
  g.box(B - 3, 16, C - 1, B + 1, 16, D_WALL + 1, P.stoneTrim);

  // Upper plaster walls (y = 17..PLATE)
  g.box(A, 17, C, B, PLATE, C + 3, P.wallPlaster);
  g.box(A, 17, D_WALL - 3, B, PLATE, D_WALL, P.wallPlaster);
  g.box(A, 17, C, A + 3, PLATE, D_WALL, P.wallPlaster);
  g.box(B - 3, 17, C, B, PLATE, D_WALL, P.wallPlaster);

  // Interior warm plaster wainscot & hollow interior clear
  g.clearBox(A + 4, GRADE + 1, C + 4, B - 4, PLATE - 1, D_WALL - 4);
  g.box(A + 4, GRADE + 1, C + 4, B - 4, 16, C + 4, P.timberMid);
  g.box(A + 4, GRADE + 1, D_WALL - 4, B - 4, 16, D_WALL - 4, P.timberMid);
  g.box(A + 4, GRADE + 1, C + 4, A + 4, 16, D_WALL - 4, P.timberMid);
  g.box(B - 4, GRADE + 1, C + 4, B - 4, 16, D_WALL - 4, P.timberMid);

  // Stepped corner stone piers & quoins + half-timber oak posts/beams
  const frontStamp = wallFrame(g, 'front', D_WALL);
  const rearStamp = wallFrame(g, 'rear', C);
  steppedPier(frontStamp, { center: A, base: 0, spring: 16, half: 2, stone: P.plinthDark, trim: P.stoneTrim });
  steppedPier(frontStamp, { center: B, base: 0, spring: 16, half: 2, stone: P.plinthDark, trim: P.stoneTrim });
  steppedPier(rearStamp, { center: A, base: 0, spring: 16, half: 2, stone: P.plinthDark, trim: P.stoneTrim });
  steppedPier(rearStamp, { center: B, base: 0, spring: 16, half: 2, stone: P.plinthDark, trim: P.stoneTrim });
  for (const [cx, cz] of [[A, C], [B, C], [A, D_WALL], [B, D_WALL]]) {
    clampBox(g, cx - 1, 17, cz - 1, cx + 1, PLATE + 1, cz + 1, P.timberDark);
  }
  // Horizontal oak mid-rails & top wall-plates on all 4 facades
  for (const ry of [17, 36, PLATE - 1]) {
    clampBox(g, A - 1, ry, C - 1, B + 1, ry + 1, C + 1, P.timberDark);
    clampBox(g, A - 1, ry, D_WALL - 1, B + 1, ry + 1, D_WALL + 1, P.timberDark);
    clampBox(g, A - 1, ry, C - 1, A + 1, ry + 1, D_WALL + 1, P.timberDark);
    clampBox(g, B - 1, ry, C - 1, B + 1, ry + 1, D_WALL + 1, P.timberDark);
  }
  // Intermediate vertical oak studs along all 4 walls
  for (const sx of [32, 64]) {
    clampBox(g, sx, 17, C - 1, sx + 1, PLATE, C + 1, P.timberDarkFlat);
    clampBox(g, sx, 17, D_WALL - 1, sx + 1, PLATE, D_WALL + 1, P.timberDarkFlat);
  }
  for (const sz of [30, 58]) {
    clampBox(g, A - 1, 17, sz, A + 1, PLATE, sz + 1, P.timberDarkFlat);
    clampBox(g, B - 1, 17, sz, B + 1, PLATE, sz + 1, P.timberDarkFlat);
  }

  // Diagonal oak wind-braces on west & east facades for authentic half-timber silhouette
  for (let i = 0; i <= 14; i += 1) {
    clampBox(g, A - 1, 37 + i, C + 3 + i, A, 38 + i, C + 4 + i, P.timberDarkFlat);
    clampBox(g, A - 1, 37 + i, D_WALL - 3 - i, A, 38 + i, D_WALL - 4 - i, P.timberDarkFlat);
    clampBox(g, B, 37 + i, C + 3 + i, B + 1, 38 + i, C + 4 + i, P.timberDarkFlat);
    clampBox(g, B, 37 + i, D_WALL - 3 - i, B + 1, 38 + i, D_WALL - 4 - i, P.timberDarkFlat);
  }

  // 3. South Front Entrance (+Z), Stone Stoop, Timber Rain Porch, Curfew Board & Gong Rack
  // Clear arched south doorway
  g.clearBox(DOOR_X0, GRADE + 1, D_WALL - 5, DOOR_X1, 38, D_WALL + 2);
  // Heavy oak doorway jambs & arched lintel
  g.box(DOOR_X0 - 2, GRADE + 1, D_WALL - 3, DOOR_X0 - 1, 39, D_WALL + 1, P.timberDark);
  g.box(DOOR_X1 + 1, GRADE + 1, D_WALL - 3, DOOR_X1 + 2, 39, D_WALL + 1, P.timberDark);
  g.box(DOOR_X0 - 3, 39, D_WALL - 3, DOOR_X1 + 3, 41, D_WALL + 2, P.timberDark);
  archRing(frontStamp, {
    center: DOOR_MID_X,
    spring: 30,
    radius: 11,
    thickness: 2,
    depth: 2,
    stone: P.stoneTrim,
    joint: P.brickSoot,
    key: P.plinthDark,
  });

  // Bluestone entry stoop steps (+Z) with flanking low bollards & iron boot scraper
  g.box(34, 0, D_WALL + 1, 62, GRADE, D_WALL + 8, P.plinthMid);
  g.box(36, 0, D_WALL + 9, 60, 3, D_WALL + 11, P.plinthMid);
  g.box(38, 0, D_WALL + 12, 58, 2, D_WALL + 14, P.stoneTrim);
  // Flanking stone bollards
  clampBox(g, 33, 2, D_WALL + 10, 35, 11, D_WALL + 12, P.plinthDark);
  clampBox(g, 33, 12, D_WALL + 10, 35, 12, D_WALL + 12, P.stoneTrim);
  clampBox(g, 61, 2, D_WALL + 10, 63, 11, D_WALL + 12, P.plinthDark);
  clampBox(g, 61, 12, D_WALL + 10, 63, 12, D_WALL + 12, P.stoneTrim);
  // Forged-iron wet-boot scraper on west side of top step
  clampBox(g, 35, GRADE + 1, D_WALL + 5, 35, GRADE + 3, D_WALL + 7, P.ironDark, 'metal');
  clampBox(g, 35, GRADE + 2, D_WALL + 5, 38, GRADE + 2, D_WALL + 5, P.ironDark, 'metal');

  // Timber rain-porch canopy supported on chamfered oak posts
  for (const px of [33, 63]) {
    clampBox(g, px - 1, GRADE + 1, D_WALL + 7, px + 1, 40, D_WALL + 9, P.timberDark);
    clampBox(g, px - 2, GRADE + 1, D_WALL + 6, px + 2, GRADE + 4, D_WALL + 10, P.plinthDark);
    // Knee braces
    for (let k = 0; k < 6; k += 1) {
      clampBox(g, px, 35 + k, D_WALL + 7 - k, px, 36 + k, D_WALL + 8 - k, P.timberMidFlat);
    }
  }
  clampBox(g, 31, 40, D_WALL + 6, 65, 42, D_WALL + 10, P.timberDark);
  // Sloped tiled porch visor roof
  for (let dz = 0; dz <= 12; dz += 1) {
    const py = 49 - Math.floor(dz * 0.65);
    const tileBrush = dz % 3 === 0 ? P.roofTerracotta : P.roofSlate;
    clampBox(g, 29, py, D_WALL + dz, 67, py + 1, D_WALL + dz, tileBrush);
  }
  // Porch eave trim board
  clampBox(g, 29, 40, D_WALL + 12, 67, 41, D_WALL + 13, P.timberDarkFlat);

  // East front curfew slate notice board + bamboo clapper & gong hanging frame (x = 64..79)
  clampBox(g, 64, 18, D_WALL + 1, 78, 34, D_WALL + 2, P.timberDarkFlat);
  clampBox(g, 65, 19, D_WALL + 2, 77, 33, D_WALL + 2, P.slateBoard);
  // Chalk patrol-hour marks on the slate board
  clampBox(g, 67, 30, D_WALL + 2, 75, 30, D_WALL + 2, P.chalkText);
  clampBox(g, 67, 27, D_WALL + 2, 73, 27, D_WALL + 2, P.chalkText);
  clampBox(g, 67, 24, D_WALL + 2, 74, 24, D_WALL + 2, P.chalkText);
  // Small tiled notice-board hood
  clampBox(g, 63, 35, D_WALL + 1, 79, 36, D_WALL + 4, P.roofTerracottaFlat);
  // Hanging gong bracket arm extending at x = 72..78, y = 33, z = D_WALL + 3..5
  clampBox(g, 71, 33, D_WALL + 2, 77, 34, D_WALL + 5, P.ironDark, 'metal');
  // Bamboo nightwatch clapper & wooden striker hung beside the notice board
  clampBox(g, 65, 11, D_WALL + 1, 67, 16, D_WALL + 2, P.timberLogEnd);
  clampBox(g, 69, 12, D_WALL + 1, 70, 16, D_WALL + 2, P.timberMidFlat);

  // 4. Shuttered Mullioned Watch-Windows on all 4 facades (`glassPanes`)
  const glassRecs = [];
  addShutteredWindow(g, 'front', D_WALL, 25, 22, 6, 14, P, glassRecs);
  addShutteredWindow(g, 'left', A, 44, 22, 10, 15, P, glassRecs);
  addShutteredWindow(g, 'rear', C, 62, 22, 9, 14, P, glassRecs);
  addShutteredWindow(g, 'right', B, 44, 38, 7, 11, P, glassRecs);

  // 5. North External Brick Chimney Breast & TRUE Hollow Vertical Flue (Zero static smoke!)
  // Exterior chimney breast (x = 24..44, z = 8..16, tapering above y = 54)
  g.box(24, 0, 8, 44, 36, 15, P.plinthDark);
  g.box(25, 16, 8, 43, 54, 15, P.brickWarm);
  g.box(24, 36, 7, 44, 37, 16, P.stoneTrim);
  // Upper tapered chimney stack rising past roof ridge (y = 55..CHIMNEY_TOP_Y)
  g.box(27, 55, 9, 41, CHIMNEY_TOP_Y - 4, 17, P.brickWarm);
  // Corbeled stone & brick chimney crown
  g.box(26, CHIMNEY_TOP_Y - 3, 8, 42, CHIMNEY_TOP_Y - 2, 18, P.stoneTrim);
  g.box(27, CHIMNEY_TOP_Y - 1, 9, 41, CHIMNEY_TOP_Y, 17, P.brickDark);
  // Twin terracotta chimney pots
  g.box(29, CHIMNEY_TOP_Y + 1, 11, 33, CHIMNEY_TOP_Y + 4, 15, P.roofTerracotta);
  g.box(35, CHIMNEY_TOP_Y + 1, 11, 39, CHIMNEY_TOP_Y + 4, 15, P.roofTerracotta);

  // Carve TRUE unobstructed hollow flue from hearth throat (y = 14) all the way through chimney pots!
  g.clearBox(31, 14, 11, 37, CHIMNEY_TOP_Y + 4, 15);
  // Soot-darkened inner flue lining rim
  clampBox(g, 30, CHIMNEY_TOP_Y, 11, 30, CHIMNEY_TOP_Y, 15, P.brickSoot);
  clampBox(g, 38, CHIMNEY_TOP_Y, 11, 38, CHIMNEY_TOP_Y, 15, P.brickSoot);

  // 6. Watertight Pitched Gable Roof (y = PLATE-1 .. RIDGE_Y) with Bargeboards & Timber Gables
  const roofOverhangX = 5;
  const roofOverhangZ = 6;
  const rx0 = A - roofOverhangX;
  const rx1 = B + roofOverhangX;
  const rz0 = C - roofOverhangZ;
  const rz1 = D_WALL + roofOverhangZ;
  const halfSpanZ = (rz1 - rz0) * 0.5;
  const midRoofZ = (rz0 + rz1) * 0.5;

  // Solid gable end triangles (west x = A..A+3 and east x = B-3..B)
  for (let z = C; z <= D_WALL; z += 1) {
    const dist = Math.abs(z - midRoofZ);
    const roofY = Math.round(RIDGE_Y - (dist / halfSpanZ) * (RIDGE_Y - PLATE + 2));
    if (roofY > PLATE) {
      g.box(A, PLATE + 1, z, A + 3, roofY - 1, z, P.wallPlaster);
      g.box(B - 3, PLATE + 1, z, B, roofY - 1, z, P.wallPlaster);
      // Vertical gable timber studs
      if ((z - C) % 10 === 0) {
        g.box(A - 1, PLATE + 1, z, A, roofY - 1, z, P.timberDarkFlat);
        g.box(B, PLATE + 1, z, B + 1, roofY - 1, z, P.timberDarkFlat);
      }
    }
  }

  // Pitched roof slopes (slate courses + terracotta accent bands + oak rafters/bargeboards)
  for (let z = rz0; z <= rz1; z += 1) {
    const dist = Math.abs(z - midRoofZ);
    const roofY = Math.round(RIDGE_Y - (dist / halfSpanZ) * (RIDGE_Y - PLATE + 2));
    const isBand = Math.round(dist) % 6 === 0;
    const tileBrush = isBand ? P.roofTerracotta : P.roofSlate;
    g.box(rx0, roofY, z, rx1, roofY + 2, z, tileBrush);
    // Underside timber roof sheathing
    g.box(rx0 + 2, roofY - 1, z, rx1 - 2, roofY - 1, z, P.timberMid);
    // Carved oak bargeboards at west and east gable edges
    clampBox(g, rx0 - 1, roofY - 1, z, rx0, roofY + 2, z, P.timberDarkFlat);
    clampBox(g, rx1, roofY - 1, z, rx1 + 1, roofY + 2, z, P.timberDarkFlat);
  }
  // Terracotta ridge cap & decorative ridge crest
  g.box(rx0 - 1, RIDGE_Y + 2, Math.floor(midRoofZ) - 1, rx1 + 1, RIDGE_Y + 4, Math.ceil(midRoofZ) + 1, P.roofTerracotta);
  // Keep chimney shaft clear through roof slope
  g.box(27, PLATE + 2, 9, 41, CHIMNEY_TOP_Y - 4, 17, P.brickWarm);
  g.clearBox(31, 14, 11, 37, CHIMNEY_TOP_Y + 4, 15);

  // 7. East Timber Lean-To Firewood Shelter & Dry-Carved Rainwater Quench Cistern
  // Timber corner posts & mid post
  for (const lz of [22, 46, 66]) {
    clampBox(g, LEAN_X1 - 2, 3, lz - 1, LEAN_X1, 33, lz + 1, P.timberDark);
    clampBox(g, LEAN_X1 - 3, 2, lz - 2, LEAN_X1 + 1, 5, lz + 2, P.plinthDark);
  }
  // Lean-to eaves beam & rafters
  clampBox(g, LEAN_X1 - 2, 32, 20, LEAN_X1, 34, 68, P.timberDark);
  // Sloped lean-to tile roof (x = B..LEAN_X1+3, y = 41 down to 33)
  for (let x = B; x <= LEAN_X1 + 3; x += 1) {
    const t = (x - B) / (LEAN_X1 + 3 - B);
    const ly = Math.round(41 - t * 8);
    const brush = (x - B) % 4 === 0 ? P.roofTerracotta : P.roofSlate;
    clampBox(g, x, ly, 19, x, ly + 1, 69, brush);
  }
  // Stacked seasoned firewood logs in north half of lean-to (x = 84..97, z = 24..44)
  for (let row = 0; row < 5; row += 1) {
    const ly = 5 + row * 3;
    for (let z = 25; z <= 43; z += 3) {
      clampBox(g, 84, ly, z, 96, ly + 2, z + 2, P.timberMid);
      clampBox(g, 97, ly, z, 97, ly + 2, z + 2, P.timberLogEnd);
    }
  }
  // Chopping stump & forged-iron hatchet beside firewood
  clampBox(g, 86, 4, 46, 91, 10, 49, P.timberMid);
  clampBox(g, 87, 11, 47, 90, 11, 48, P.timberLogEnd);
  clampBox(g, 88, 12, 47, 89, 15, 48, P.ironDark, 'metal');

  // Dry-carved bluestone ember-quench rainwater cistern (strict v2 waterLayout, ZERO static water voxels!)
  g.box(POOL_X0 - 2, 3, POOL_Z0 - 2, POOL_X1 + 2, POOL_RIM_Y, POOL_Z1 + 2, P.stoneCistern);
  g.box(POOL_X0 - 2, POOL_RIM_Y, POOL_Z0 - 2, POOL_X1 + 2, POOL_RIM_Y, POOL_Z1 + 2, P.stoneTrim);
  // Dry-carve basin cavity down to POOL_FLOOR_Y
  g.clearBox(POOL_X0, POOL_FLOOR_Y + 1, POOL_Z0, POOL_X1, POOL_RIM_Y + 4, POOL_Z1);
  // Copper eaves gutter & downspout feeding the cistern from lean-to roof
  clampBox(g, LEAN_X1 + 1, 32, 20, LEAN_X1 + 2, 33, 68, P.copperPatina, 'metal');
  clampBox(g, LEAN_X1, 16, 55, LEAN_X1 + 1, 32, 57, P.copperPatina, 'metal');
  clampBox(g, 96, 15, 55, LEAN_X1, 16, 57, P.copperBright, 'metal');

  // 8. Exterior Nightwatch Lanterns & West Street-Corner Fire Brazier (all emissive_glow >= 3x3x3)
  // Twin hanging red porch watch-lanterns (south +Z)
  clampBox(g, 29, 38, D_WALL + 9, 32, 39, D_WALL + 11, P.ironDark, 'metal');
  addWatchLantern(g, 29, 38, D_WALL + 11, P);
  clampBox(g, 64, 38, D_WALL + 9, 67, 39, D_WALL + 11, P.ironDark, 'metal');
  addWatchLantern(g, 67, 38, D_WALL + 11, P);

  // West wall bracket lantern (-X)
  clampBox(g, A - 6, 40, 26, A - 1, 41, 27, P.ironDark, 'metal');
  addWatchLantern(g, A - 6, 40, 26, P);

  // Rear north eaves watch-lantern (-Z)
  clampBox(g, 52, 42, C - 5, 53, 43, C - 1, P.ironDark, 'metal');
  addWatchLantern(g, 52, 42, C - 5, P);

  // West street-corner wrought-iron nightwatch warming brazier (emissive_glow 4x3x4 core!)
  clampBox(g, 7, 2, 66, 12, 5, 71, P.plinthDark);
  clampBox(g, 8, 6, 67, 11, 12, 70, P.ironDark, 'metal');
  clampBox(g, 6, 13, 65, 13, 16, 72, P.ironDark, 'metal');
  g.clearBox(7, 14, 66, 12, 16, 71);
  clampBox(g, 8, 14, 67, 11, 16, 70, P.emberGlow, 'emissive_glow');

  // 9. Walkable Furnished Watchman Interior
  // Northwest brick charcoal-stove hearth (x = 22..44, z = 18..31) connected to north flue
  g.box(22, GRADE + 1, 18, 44, 24, 30, P.brickWarm);
  g.box(21, 25, 18, 45, 26, 31, P.stoneTrim);
  // Recessed firebox with iron grate & glowing 4x3x4 charcoal ember bed
  g.clearBox(28, GRADE + 3, 22, 38, 17, 31);
  clampBox(g, 31, GRADE + 3, 24, 34, GRADE + 5, 27, P.emberGlow, 'emissive_glow');
  for (let gx = 29; gx <= 37; gx += 2) {
    clampBox(g, gx, GRADE + 3, 29, gx, 14, 29, P.ironDark, 'metal');
  }
  // Copper tea/soup kettle warming on top of the stove shelf
  clampBox(g, 31, 27, 23, 35, 31, 27, P.copperBright, 'metal');
  clampBox(g, 33, 32, 25, 33, 33, 25, P.brassMid, 'metal');

  // Boot-drying oak bench facing the charcoal stove (x = 24..46, z = 36..42)
  clampBox(g, 24, GRADE + 1, 36, 26, GRADE + 6, 42, P.timberDarkFlat);
  clampBox(g, 44, GRADE + 1, 36, 46, GRADE + 6, 42, P.timberDarkFlat);
  clampBox(g, 23, GRADE + 7, 35, 47, GRADE + 8, 43, P.timberPlank);
  // Pair of wet leather boots drying beside the stove
  clampBox(g, 28, GRADE + 1, 32, 30, GRADE + 4, 34, P.timberDarkFlat);
  clampBox(g, 33, GRADE + 1, 32, 35, GRADE + 4, 34, P.timberDarkFlat);

  // Northeast patrol log desk & curfew hourglass + glowing 2x2x2 tallow lamp (x = 56..75, z = 18..28)
  clampBox(g, 56, GRADE + 1, 18, 58, GRADE + 10, 27, P.timberDarkFlat);
  clampBox(g, 73, GRADE + 1, 18, 75, GRADE + 10, 27, P.timberDarkFlat);
  clampBox(g, 55, GRADE + 11, 18, 76, GRADE + 12, 28, P.timberPlank);
  // Open patrol logbook & brass curfew hourglass
  clampBox(g, 60, GRADE + 13, 21, 66, GRADE + 13, 25, P.chalkText);
  clampBox(g, 69, GRADE + 13, 22, 70, GRADE + 16, 23, P.brassMid, 'metal');
  // Warm interior desk tallow lamp (2x2x2 emissive_glow)
  clampBox(g, 57, GRADE + 13, 21, 58, GRADE + 14, 22, P.lampGlow, 'emissive_glow');

  // Southwest watch supply & oil-lantern chest (x = 18..28, z = 54..66)
  clampBox(g, 18, GRADE + 1, 54, 28, GRADE + 9, 66, P.timberMid);
  clampBox(g, 18, GRADE + 9, 54, 28, GRADE + 10, 66, P.timberDarkFlat);
  clampBox(g, 28, GRADE + 5, 59, 28, GRADE + 7, 61, P.brassMid, 'metal');

  // Interior exposed oak ceiling joists at y = PLATE - 2
  for (let x = A + 8; x <= B - 8; x += 12) {
    clampBox(g, x, PLATE - 2, C + 4, x + 1, PLATE - 1, D_WALL - 4, P.timberDarkFlat);
  }

  // 10. Compute exact occupied voxel bounds for centered multi-channel alignment
  const bounds = computeOccupiedBounds(g);
  const centerX = (bounds.minX + bounds.maxX + 1) * 0.5 * VS;
  const centerZ = (bounds.minZ + bounds.maxZ + 1) * 0.5 * VS;
  const baseY = bounds.minY * VS; // 0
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

  // 4 Nightwatch Banners & Porch Eaves Valances (`clothParts`, strict `pin: 'top'`, 2-tuple positive `size`)
  const clothSpecs = [
    { id: 'porch_valance_cloth_w', x: 39, y: 40, z: D_WALL + 13, w: 1.2, h: 0.45, rotY: 0, tint: P.indigoBanner, phase: 0.0 },
    { id: 'porch_valance_cloth_e', x: 57, y: 40, z: D_WALL + 13, w: 1.2, h: 0.45, rotY: 0, tint: P.crimsonBanner, phase: 0.9 },
    { id: 'west_guild_watch_banner', x: A - 2, y: 46, z: 62, w: 0.65, h: 1.65, rotY: Math.PI * 0.5, tint: P.indigoBanner, phase: 1.8 },
    { id: 'east_leanto_curfew_pennant', x: LEAN_X1 + 2, y: 31, z: 34, w: 0.55, h: 1.35, rotY: Math.PI * 0.5, tint: P.crimsonBanner, phase: 2.7 },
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
  const waterLayout = Object.freeze({
    version: 2,
    pools: Object.freeze([
      Object.freeze({
        id: 'nightwatch_quench_cistern',
        outlineXZ: Object.freeze([
          Object.freeze([toX(POOL_X0 + 0.5), toZ(POOL_Z0 + 0.5)]),
          Object.freeze([toX(POOL_X1 + 0.5), toZ(POOL_Z0 + 0.5)]),
          Object.freeze([toX(POOL_X1 + 0.5), toZ(POOL_Z1 + 0.5)]),
          Object.freeze([toX(POOL_X0 + 0.5), toZ(POOL_Z1 + 0.5)]),
        ]),
        bottomY: toY(POOL_FLOOR_Y),
        levelY: toY(POOL_LEVEL_Y),
        rimY: toY(POOL_RIM_Y),
        waveM: 0.014,
      }),
    ]),
    flows: Object.freeze([
      Object.freeze({
        id: 'eaves_copper_downspout',
        kind: 'pour',
        source: Object.freeze([toX(96.5), toY(15.5), toZ(56)]),
        receiver: 'nightwatch_quench_cistern',
        landingXZ: Object.freeze([toX(94.5), toZ(56)]),
        widthM: 0.1,
      }),
    ]),
  });

  // 11. Build 3 Real Separable Kinetic Sub-Meshes (local coords relative to pivot, localMinY === 0)
  // (a) Operable iron-banded oak watch door leaf (`actuator` + `travel: 'rotate'`)
  const doorGrid = new VoxelCraftGrid(22, 32, 2, { voxelSizeMeters: VS });
  doorGrid.box(0, 0, 0, 21, 31, 1, P.timberMidFlat);
  doorGrid.box(0, 0, 0, 2, 31, 1, P.timberDarkFlat);
  doorGrid.box(19, 0, 0, 21, 31, 1, P.timberDarkFlat);
  doorGrid.box(0, 0, 0, 21, 2, 1, P.ironDark);
  doorGrid.box(0, 14, 0, 21, 16, 1, P.ironDark);
  doorGrid.box(0, 29, 0, 21, 31, 1, P.ironDark);
  // Small barred watch peep-window in upper door leaf
  doorGrid.clearBox(6, 20, 0, 15, 26, 1);
  doorGrid.box(9, 20, 0, 9, 26, 1, P.ironDark);
  doorGrid.box(12, 20, 0, 12, 26, 1, P.ironDark);
  // Brass pull ring handle
  doorGrid.box(17, 13, 1, 18, 15, 1, P.brassMid);
  const doorPivot = Object.freeze([toX(DOOR_X0), toY(GRADE + 1), toZ(D_WALL - 1)]);

  // (b) Swinging brass curfew gong suspended from east-front iron bracket (`oscillate`)
  const gongGrid = new VoxelCraftGrid(10, 11, 2, { voxelSizeMeters: VS });
  gongGrid.box(4, 9, 0, 5, 10, 1, P.ironDark);
  gongGrid.box(1, 1, 0, 8, 8, 1, P.brassMid);
  gongGrid.box(2, 0, 0, 7, 9, 1, P.brassMid);
  gongGrid.box(0, 2, 0, 9, 7, 1, P.brassMid);
  gongGrid.box(3, 3, 0, 6, 6, 1, P.copperBright);
  const gongPivot = Object.freeze([toX(73), toY(22), toZ(D_WALL + 4)]);

  // (c) Wrought-iron nightwatch owl/crescent weathervane at roof ridge (`wind`)
  const vaneGrid = new VoxelCraftGrid(12, 10, 3, { voxelSizeMeters: VS });
  vaneGrid.box(5, 0, 1, 6, 9, 1, P.ironDark);
  vaneGrid.box(0, 5, 1, 11, 6, 1, P.ironDark);
  vaneGrid.box(1, 4, 1, 3, 7, 1, P.brassMid);
  vaneGrid.box(8, 3, 1, 11, 8, 1, P.brassMid);
  const vanePivot = Object.freeze([toX(DOOR_MID_X), toY(RIDGE_Y + 4), toZ(midRoofZ)]);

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
    waterLayout,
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
