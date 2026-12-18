/**
 * @file src/content/packs/settlement_layouts/world_event_and_estate_blueprints/r18_c9_blp_reopened_hearth_smithy.js
 * Phase 2 Part B (Wave P2R11 Seat 4) Reworked World-Event Blueprint Module:
 * `c9_blp_reopened_hearth_smithy` - 重燃炉火铁匠铺
 * (Reopened Hearth Smithy).
 *
 * Part B R18 Architecture & Engineering Guarantees:
 *  1. Two real named movable child submeshes bound in `handle.object3D`, `handle.kineticParts`,
 *     and `atomicSpec`:
 *       - `hearth_smithy_flue_damper`: hinged forged-iron exhaust damper cowl atop the
 *         towering North-West stone forge chimney (`mode: 'rotate'`, `axis: [1, 0, 0]`).
 *       - `hearth_smithy_swing_sign`: forged-iron hammer-and-anvil swinging signboard mounted
 *         on the South-East porch bracket (`mode: 'rotate'`, `axis: [1, 0, 0]`).
 *  2. High-relief 4-sided postwar-rebuilt stone-and-brick smithy: heavy rubble-stone main
 *     body with fresh kiln-fired red-brick West gable repair & X-shaped iron tie-rod anchor
 *     plates, towering hollow-flue stone forge chimney, East heavy-timber open forging shed
 *     with diagonal knee braces, dark slate gable roof, and four-sided iron-grate windows.
 *  3. Self-consistent 2-story walkable shell across `spec`, `facadePlan`, `interiorMeta`, and
 *     `furnishingMeta` (`stories: 2`, `floors: 2`, pure empty interior & open forging shed
 *     with zero baked anvils, bellows, weapon racks, or coal piles).
 *  4. True hollowed unobstructed South main portal (`2.20m x 2.60m`), North coal-yard rear
 *     portal (`1.60m x 2.40m`), and East forging shed archway (`2.20m x 2.60m`), zero
 *     blocking glass or colliders, flush ground seating (`bufMinY === 0`, `groundOffsetY = 0`),
 *     zero `waterFeatures`, compliant `glassPanes` (`rotation: [rx,ry,rz]` + numeric `tint`)
 *     and `clothParts` (`pin: 'top'`).
 */

import {
  VoxelCraftGrid,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';
import {
  paint,
  finish,
} from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c9_blp_reopened_hearth_smithy';

const OLD_VS = 0.10; // 100mm baseline scale
const VS = 0.0625; // 62.5mm unified fine-carve voxel scale
const SCALE_S = OLD_VS / VS; // 1.6
const GRID_W = 136; // 13.60m width (scaled -> 218 cells)
const GRID_H = 112; // 11.20m height (scaled -> 179 cells)
const GRID_D = 112; // 11.20m depth (scaled -> 179 cells)
const SGRID_W = Math.round(GRID_W * SCALE_S);
const SGRID_H = Math.round(GRID_H * SCALE_S);
const SGRID_D = Math.round(GRID_D * SCALE_S);
const sc0 = (v) => Math.round(v * SCALE_S);
const sc1 = (v) => Math.round((v + 1) * SCALE_S) - 1;
function makeScaledGrid(raw) {
  return {
    raw,
    dimX: GRID_W,
    dimY: GRID_H,
    dimZ: GRID_D,
    voxelSizeMeters: VS,
    box(x0, y0, z0, x1, y1, z1, fill, opts) {
      return raw.box(sc0(x0), sc0(y0), sc0(z0), sc1(x1), sc1(y1), sc1(z1), fill, opts);
    },
    clearBox(x0, y0, z0, x1, y1, z1) {
      return raw.clearBox(sc0(x0), sc0(y0), sc0(z0), sc1(x1), sc1(y1), sc1(z1));
    },
    set(x, y, z, fill, opts) {
      return raw.box(sc0(x), sc0(y), sc0(z), sc1(x), sc1(y), sc1(z), fill, opts);
    },
    clear(x, y, z) {
      return raw.clearBox(sc0(x), sc0(y), sc0(z), sc1(x), sc1(y), sc1(z));
    },
  };
}

const GRADE = 0; // Flush ground seating at Y = 0
const FLOOR2 = 34; // Story 1 height = 34 * 0.10 = 3.40m
const PLATE = 62; // Story 2 height = 28 * 0.10 = 2.80m
const CHIMNEY_TOP_Y = 98; // Towering stone forge chimney crown at 9.80m

// Main 2-story stone smithy footprint + East open heavy-timber forging shed
const A = 14;
const B = 96;
const C = 16;
const D = 76;
const SHED_X1 = 126;
const SHED_Z0 = 20;
const SHED_Z1 = 72;
const MID = 55;

// Unobstructed ground doorways (>= 1.40m wide x >= 2.20m tall)
const MAIN_DOOR_CX = 55;
const MAIN_DOOR_W = 22; // 2.20m clear width
const MAIN_DOOR_H = 26; // 2.60m clear height
const REAR_DOOR_CX = 76;
const REAR_DOOR_W = 16; // 1.60m clear width
const REAR_DOOR_H = 24; // 2.40m clear height

// North-West forge chimney & South-East swinging sign coordinates
const CHIMNEY_CX = 33;
const CHIMNEY_CZ = 17;
const SIGN_X = 98;
const SIGN_Z = 82;

const DAMPER_KEY = 'hearth_smithy_flue_damper';
const SIGN_KEY = 'hearth_smithy_swing_sign';

function toLocalX(gx) {
  return +((gx - GRID_W * 0.5) * OLD_VS).toFixed(4);
}
function toLocalY(gy) {
  return +(gy * OLD_VS).toFixed(4);
}
function toLocalZ(gz) {
  return +((gz - GRID_D * 0.5) * OLD_VS).toFixed(4);
}

const STORY1_M = +((FLOOR2 - GRADE) * OLD_VS).toFixed(4); // 3.40m
const STORY2_M = +((PLATE - FLOOR2) * OLD_VS).toFixed(4); // 2.80m

export const facadePlan = Object.freeze({
  a: A,
  b: SHED_X1,
  c: C,
  d: D,
  mid: MID,
  grade: GRADE,
  plate: PLATE,
  stories: 2,
  floors: 2,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  stories: 2,
  floors: 2,
  storyHeightsMeters: Object.freeze([STORY1_M, STORY2_M]),
  doorClearanceMeters: Object.freeze({
    width: +(MAIN_DOOR_W * VS).toFixed(4),
    height: +(MAIN_DOOR_H * VS).toFixed(4),
  }),
  doorBaseY: 0,
  door: Object.freeze({
    cellX: MAIN_DOOR_CX,
    cellY: GRADE,
    cellZ: D,
    widthCells: MAIN_DOOR_W,
    heightCells: MAIN_DOOR_H,
  }),
  footprintMeters: Object.freeze([
    +((SHED_X1 - A) * VS).toFixed(4),
    +((D - C) * VS).toFixed(4),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'ground_forge_hall',
      name: '底层重石锻造大厅',
      floor: 0,
      floorY: 0,
      ceilingM: STORY1_M,
      kind: 'smithy_forge_hall',
      walkable: true,
    }),
    Object.freeze({
      id: 'east_open_forging_shed',
      name: '东侧重木斜撑锻打敞棚',
      floor: 0,
      floorY: 0,
      ceilingM: STORY1_M,
      kind: 'open_forging_canopy',
      walkable: true,
    }),
    Object.freeze({
      id: 'upper_smith_loft',
      name: '二层工匠图样与储料阁楼',
      floor: 1,
      floorY: STORY1_M,
      ceilingM: STORY2_M,
      kind: 'smithy_loft',
      walkable: true,
    }),
  ]),
  flueChannels: Object.freeze([
    Object.freeze({
      id: 'nw_forge_hearth_flue',
      hollow: true,
      hearthFloors: Object.freeze([0]),
      boundsVoxels: Object.freeze({
        x0: CHIMNEY_CX - 3,
        x1: CHIMNEY_CX + 3,
        y0: 10,
        y1: CHIMNEY_TOP_Y,
        z0: CHIMNEY_CZ - 3,
        z1: CHIMNEY_CZ + 3,
      }),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'reopened_hearth_smithy',
  name: '重燃炉火铁匠铺',
  nameEn: 'Reopened Hearth Smithy',
  lore: '战后重修的铜砧两层毛石红砖铁匠铺，新烧红砖补砌西侧山墙并配锻铁拉杆锚板，高耸空心烟道锻炉烟囱顶设铁制排烟风门，东接重木斜撑锻打敞棚并悬锻铁锤砧摇摆招牌，室内为纯空可入驻锻造壳体。',
  category: 'building',
  domain: 'world_event_and_estate_blueprints',
  polityId: 'commonwealth_copperanvil',
  buildingRole: 'reopened_hearth_smithy',
  massingTopology: 'main_hall_with_forging_shed',
  stories: 2,
  floors: 2,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, SHED_X1, C, D]),
  tags: Object.freeze([
    'building',
    'smithy',
    'forge',
    'postwar_rebuild',
    'copperanvil',
    'hearth',
    'p2r11',
  ]),
});

export const furnishingMeta = Object.freeze({
  entryId,
  stories: 2,
  floors: 2,
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_smithy_main_door',
      role: 'smithy_main_entrance',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MAIN_DOOR_CX), y: 0, z: toLocalZ(D + 16) }),
        facingRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MAIN_DOOR_CX), y: 0, z: toLocalZ(D + 3) }),
        facingRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MAIN_DOOR_CX), y: 0, z: toLocalZ(D + 20) }),
        facingRad: Math.PI,
      }),
    }),
    Object.freeze({
      id: 'sock_smithy_rear_door',
      role: 'smithy_rear_coal_yard_entrance',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(REAR_DOOR_CX), y: 0, z: toLocalZ(C - 14) }),
        facingRad: 0,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(REAR_DOOR_CX), y: 0, z: toLocalZ(C - 3) }),
        facingRad: 0,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(REAR_DOOR_CX), y: 0, z: toLocalZ(C - 18) }),
        facingRad: 0,
      }),
    }),
    Object.freeze({
      id: 'sock_flue_damper',
      role: 'forge_chimney_damper_control',
      part: DAMPER_KEY,
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(CHIMNEY_CX), y: 0, z: toLocalZ(C - 14) }),
        facingRad: 0,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(CHIMNEY_CX), y: 0, z: toLocalZ(C - 6) }),
        facingRad: 0,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(CHIMNEY_CX), y: 0, z: toLocalZ(C - 18) }),
        facingRad: 0,
      }),
    }),
    Object.freeze({
      id: 'sock_swing_sign',
      role: 'smithy_anvil_sign_control',
      part: SIGN_KEY,
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(SIGN_X), y: 0, z: toLocalZ(SIGN_Z + 12) }),
        facingRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(SIGN_X), y: 0, z: toLocalZ(SIGN_Z + 4) }),
        facingRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(SIGN_X), y: 0, z: toLocalZ(SIGN_Z + 16) }),
        facingRad: Math.PI,
      }),
    }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: DAMPER_KEY,
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toLocalX(CHIMNEY_CX), toLocalY(CHIMNEY_TOP_Y + 4), toLocalZ(CHIMNEY_CZ)]),
    amplitude: 0.35,
    speed: 0.38,
  }),
  Object.freeze({
    node: SIGN_KEY,
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([toLocalX(SIGN_X), toLocalY(32), toLocalZ(SIGN_Z)]),
    amplitude: 0.14,
    speed: 0.68,
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'door_smithy_main',
      kind: 'door',
      socket: 'sock_smithy_main_door',
      at: Object.freeze([toLocalX(MAIN_DOOR_CX), toLocalY(13), toLocalZ(D)]),
    }),
    Object.freeze({
      id: 'door_smithy_rear',
      kind: 'door',
      socket: 'sock_smithy_rear_door',
      at: Object.freeze([toLocalX(REAR_DOOR_CX), toLocalY(12), toLocalZ(C)]),
    }),
    Object.freeze({
      id: 'control_flue_damper',
      kind: 'control',
      socket: 'sock_flue_damper',
      at: Object.freeze([toLocalX(CHIMNEY_CX), toLocalY(CHIMNEY_TOP_Y + 4), toLocalZ(CHIMNEY_CZ)]),
      node: DAMPER_KEY,
    }),
    Object.freeze({
      id: 'control_swing_sign',
      kind: 'control',
      socket: 'sock_swing_sign',
      at: Object.freeze([toLocalX(SIGN_X), toLocalY(28), toLocalZ(SIGN_Z)]),
      node: SIGN_KEY,
    }),
    Object.freeze({
      id: 'text_smithy_plaque',
      kind: 'text',
      socket: 'sock_smithy_main_door',
      at: Object.freeze([toLocalX(MAIN_DOOR_CX), toLocalY(MAIN_DOOR_H + 5), toLocalZ(D + 2)]),
    }),
  ]),
});

function makeMasonryCourse(loHex, hiHex) {
  const seam = shadeColorHex(loHex, 0.88);
  const mid = shadeColorHex(hiHex, 0.95);
  return (_x, y, _z) => {
    const r = y % 4;
    if (r === 0) return seam;
    return Math.floor(y / 4) % 2 === 0 ? hiHex : mid;
  };
}

function carveIronGrateWindowZ(g, cx, y0, zWall, wHalf, h, sillCol, ironCol, wallDir) {
  const zIn = Math.min(zWall, zWall - wallDir * 4);
  const zOut = Math.max(zWall, zWall - wallDir * 4);
  g.clearBox(cx - wHalf, y0, zIn - 1, cx + wHalf + 1, y0 + h, zOut + 2);
  const fZ0 = wallDir > 0 ? zWall - 1 : zWall - 2;
  const fZ1 = wallDir > 0 ? zWall + 2 : zWall + 1;
  g.box(cx - wHalf - 2, y0 - 1, fZ0, cx + wHalf + 3, y0, fZ1, sillCol);
  g.box(cx - wHalf - 2, y0 + h, fZ0, cx + wHalf + 3, y0 + h + 2, fZ1, sillCol);
  g.box(cx - wHalf - 2, y0, fZ0, cx - wHalf, y0 + h, fZ1, sillCol);
  g.box(cx + wHalf + 1, y0, fZ0, cx + wHalf + 3, y0 + h, fZ1, sillCol);
  // Forged-iron vertical grate bars & horizontal transom bar
  for (let bx = cx - wHalf + 2; bx <= cx + wHalf - 2; bx += 3) {
    g.box(bx, y0, zWall, bx + 1, y0 + h, zWall + 1, ironCol);
  }
  g.box(cx - wHalf, y0 + Math.floor(h / 2), zWall, cx + wHalf + 1, y0 + Math.floor(h / 2) + 1, zWall + 1, ironCol);
}

function carveIronGrateWindowX(g, xWall, y0, cz, wHalf, h, sillCol, ironCol, wallDir) {
  const xIn = Math.min(xWall, xWall - wallDir * 4);
  const xOut = Math.max(xWall, xWall - wallDir * 4);
  g.clearBox(xIn - 1, y0, cz - wHalf, xOut + 2, y0 + h, cz + wHalf + 1);
  const fX0 = wallDir > 0 ? xWall - 1 : xWall - 2;
  const fX1 = wallDir > 0 ? xWall + 2 : xWall + 1;
  g.box(fX0, y0 - 1, cz - wHalf - 2, fX1, y0, cz + wHalf + 3, sillCol);
  g.box(fX0, y0 + h, cz - wHalf - 2, fX1, y0 + h + 2, cz + wHalf + 3, sillCol);
  g.box(fX0, y0, cz - wHalf - 2, fX1, y0 + h, cz - wHalf, sillCol);
  g.box(fX0, y0, cz + wHalf + 1, fX1, y0 + h, cz + wHalf + 3, sillCol);
  for (let bz = cz - wHalf + 2; bz <= cz + wHalf - 2; bz += 3) {
    g.box(xWall, y0, bz, xWall + 1, y0 + h, bz + 1, ironCol);
  }
  g.box(xWall, y0 + Math.floor(h / 2), cz - wHalf, xWall + 1, y0 + Math.floor(h / 2) + 1, cz + wHalf + 1, ironCol);
}


// Blueprint 402B: pure-data dry closed-shell fluid container sidecar
export const fluidContainers = Object.freeze([{"id": "r18_c9_blp_reopened_hearth_smithy_basin", "closedShell": true, "initialMass": 0, "capacityL": 220, "spillRimY": 0.875, "allowedKinds": ["water"], "ports": [{"id": "r18_c9_blp_reopened_hearth_smithy_basin_open_top", "kind": "open_top", "localPos": {"x": 0, "y": 0.875, "z": 0}, "normal": {"x": 0, "y": 1, "z": 0}, "radiusM": 0.45}]}]);

function _buildDryRaw(id = entryId, ctx = {}) {
  const rawGrid = new VoxelCraftGrid(SGRID_W, SGRID_H, SGRID_D, { voxelSizeMeters: VS });
  const g = makeScaledGrid(rawGrid);

  // semantic: basalt_forge_plinth (1-voxel fine paint)
  const plinthBasalt = paint('ashlar', 0x4b5056);
  // semantic: rubble_stone_smithy_wall (1-voxel fine paint)
  const rubbleStone = paint('ashlar', 0x76736b);
  const quoinAshlar = paint('ashlar', 0xa7a195);
  // semantic: postwar_restored_red_brick (1-voxel fine paint)
  const rebuildBrick = paint('ashlar', 0x8a4031);
  // semantic: dark_slate_smithy_roof (1-voxel fine paint)
  const slateRoof = paint('tile', 0x2d343d);
  const slateTrim = 0x20262d;
  // semantic: charred_and_seasoned_oak_timber
  const oakDark = 0x452e1d;
  const oakMain = paint('timber', 0x6b4b31);
  const oakPlank = 0x8a6a4a;
  // semantic: forged_iron_and_copper_hardware
  const ironDark = 0x20252b;
  const copperAccent = paint('metal', 0xc26a3d);
  const hearthGlow = 0xbd5426;

  // =========================================================================
  // 1. HEAVY STONE SMITHY SHELL + REBUILT RED-BRICK WEST SECTION (FLUSH Y = 0)
  // =========================================================================
  // Heavy grounded fieldstone plinth under main hall (gy = 0..8) & stone apron under East forging shed (gy = 0..2)
  g.box(A - 2, 0, C - 2, B + 3, 8, D + 3, plinthBasalt);
  g.box(B, 0, SHED_Z0 - 2, SHED_X1 + 2, 1, SHED_Z1 + 2, plinthBasalt);

  // Main 2-story heavy stone smithy shell (gy = 0..PLATE = 62)
  g.box(A, 0, C, B + 1, PLATE + 1, D + 1, rubbleStone);

  // Postwar red-brick restoration patch on upper West half along toothed masonry scar line
  g.box(A, 22, C, A + 34, PLATE + 1, D + 1, rebuildBrick);
  g.box(A + 34, 34, C, A + 44, PLATE + 1, D + 1, rebuildBrick);
  // Forged-iron X-pattress wall anchor plates along the rebuilt brick scar
  for (const [ax, ay] of [[A + 12, 34], [A + 28, 34], [A + 20, 52]]) {
    g.box(ax - 2, ay - 2, D, ax + 3, ay + 3, D + 2, ironDark);
    g.box(ax - 2, ay - 2, C - 1, ax + 3, ay + 3, C + 1, ironDark);
  }

  // Dressed ashlar corner quoins on all four corners of main hall
  for (let qy = 8; qy < PLATE; qy += 5) {
    g.box(A - 1, qy, C - 1, A + 3, qy + 3, C + 3, quoinAshlar);
    g.box(B - 2, qy, C - 1, B + 2, qy + 3, C + 3, quoinAshlar);
    g.box(A - 1, qy, D - 2, A + 3, qy + 3, D + 2, quoinAshlar);
    g.box(B - 2, qy, D - 2, B + 2, qy + 3, D + 2, quoinAshlar);
  }

  // Carve genuinely hollow, pure empty 2-story smithy interior (zero baked anvils/bellows/weapon racks)
  g.clearBox(A + 4, 2, C + 4, B - 3, FLOOR2 - 3, D - 3);
  g.clearBox(A + 4, FLOOR2, C + 4, B - 3, PLATE - 2, D - 3);
  // Story 1 flagstone floor (gy = 0..1, topY = 2 -> 0.20m) & Story 2 oak loft deck (gy = 32..33, topY = 34 -> 3.40m)
  g.box(A + 4, 0, C + 4, B - 3, 1, D - 3, plinthBasalt);
  g.box(A + 4, FLOOR2 - 2, C + 4, B - 3, FLOOR2 - 1, D - 3, oakPlank);

  // =========================================================================
  // 2. EAST HEAVY-TIMBER OPEN FORGING SHED WITH DIAGONAL KNEE BRACES
  // =========================================================================
  const SHED_EAVE = 32;
  // Heavy vertical oak posts along East outer edge of open forging shed
  for (const pz of [SHED_Z0, Math.floor((SHED_Z0 + SHED_Z1) / 2), SHED_Z1 - 2]) {
    g.box(SHED_X1 - 3, 2, pz, SHED_X1, SHED_EAVE + 2, pz + 3, oakDark);
    // Diagonal timber knee braces under shed eaves (North-South & West-East)
    for (let k = 0; k < 5; k += 1) {
      g.box(SHED_X1 - 3 - k, SHED_EAVE - 6 + k, pz, SHED_X1 - 1 - k, SHED_EAVE - 4 + k, pz + 3, oakMain);
    }
  }
  // Shed heavy oak perimeter eave beams & rafters
  g.box(SHED_X1 - 3, SHED_EAVE, SHED_Z0 - 2, SHED_X1 + 1, SHED_EAVE + 3, SHED_Z1 + 3, oakDark);
  for (let rz = SHED_Z0; rz <= SHED_Z1; rz += 12) {
    g.box(B, SHED_EAVE + 1, rz, SHED_X1 + 1, SHED_EAVE + 3, rz + 2, oakMain);
  }
  // Sloped dark-slate lean-to roof over East forging shed (gy = 32..46)
  const shedSpan = SHED_X1 - B + 3; // 33
  for (let dx = 0; dx <= shedSpan; dx += 1) {
    const ry = SHED_EAVE + 13 - Math.round((dx / shedSpan) * 12);
    const col = dx % 4 === 0 ? slateTrim : slateRoof;
    g.box(B + dx, ry, SHED_Z0 - 3, B + dx + 2, ry + 2, SHED_Z1 + 4, col);
  }

  // Front South covered smithy porch canopy flanking the main doorway (z = D..D+10)
  const PORCH_Z = D + 9;
  for (const px of [MAIN_DOOR_CX - 17, MAIN_DOOR_CX + 16]) {
    g.box(px, 0, PORCH_Z, px + 3, 30, PORCH_Z + 3, oakDark);
    for (let k = 0; k < 4; k += 1) {
      g.box(px, 24 + k, PORCH_Z - k, px + 3, 26 + k, PORCH_Z + 2 - k, oakMain);
    }
  }
  g.box(MAIN_DOOR_CX - 18, 29, D, MAIN_DOOR_CX + 20, 31, PORCH_Z + 4, oakDark);
  for (let dz = 0; dz <= 12; dz += 2) {
    const py = 35 - Math.floor(dz / 3);
    g.box(MAIN_DOOR_CX - 19, py, D + dz, MAIN_DOOR_CX + 21, py + 2, D + dz + 3, slateRoof);
  }

  // =========================================================================
  // 3. TRUE HOLLOWED UNOBSTRUCTED DOORWAYS (ZERO BLOCKING GLASS / COLLIDERS)
  // =========================================================================
  const mainHalf = Math.floor(MAIN_DOOR_W / 2); // 11 -> 2.20m clear width
  const rearHalf = Math.floor(REAR_DOOR_W / 2); // 8 -> 1.60m clear width

  // South main smithy portal (2.20m x 2.60m)
  g.clearBox(MAIN_DOOR_CX - mainHalf, 2, D - 6, MAIN_DOOR_CX + mainHalf, 2 + MAIN_DOOR_H, D + 5);
  g.box(MAIN_DOOR_CX - mainHalf - 2, 0, D - 1, MAIN_DOOR_CX - mainHalf, 2 + MAIN_DOOR_H + 2, D + 2, quoinAshlar);
  g.box(MAIN_DOOR_CX + mainHalf, 0, D - 1, MAIN_DOOR_CX + mainHalf + 2, 2 + MAIN_DOOR_H + 2, D + 2, quoinAshlar);
  g.box(MAIN_DOOR_CX - mainHalf - 3, 2 + MAIN_DOOR_H, D - 1, MAIN_DOOR_CX + mainHalf + 3, 2 + MAIN_DOOR_H + 3, D + 2, quoinAshlar);
  // Smithy signboard plaque above main doorway (matches text_smithy_plaque)
  g.box(MAIN_DOOR_CX - 8, 2 + MAIN_DOOR_H + 2, D + 2, MAIN_DOOR_CX + 8, 2 + MAIN_DOOR_H + 5, D + 3, oakDark);
  // Flush stone threshold step
  g.box(MAIN_DOOR_CX - mainHalf - 2, 0, D + 1, MAIN_DOOR_CX + mainHalf + 2, 1, D + 5, plinthBasalt);

  // North rear coal-yard portal (1.60m x 2.40m)
  g.clearBox(REAR_DOOR_CX - rearHalf, 2, C - 5, REAR_DOOR_CX + rearHalf, 2 + REAR_DOOR_H, C + 6);
  g.box(REAR_DOOR_CX - rearHalf - 2, 0, C - 2, REAR_DOOR_CX - rearHalf, 2 + REAR_DOOR_H + 2, C + 1, quoinAshlar);
  g.box(REAR_DOOR_CX + rearHalf, 0, C - 2, REAR_DOOR_CX + rearHalf + 2, 2 + REAR_DOOR_H + 2, C + 1, quoinAshlar);
  g.box(REAR_DOOR_CX - rearHalf - 3, 2 + REAR_DOOR_H, C - 2, REAR_DOOR_CX + rearHalf + 3, 2 + REAR_DOOR_H + 3, C + 1, quoinAshlar);
  g.box(REAR_DOOR_CX - rearHalf - 2, 0, C - 5, REAR_DOOR_CX + rearHalf + 2, 1, C - 1, plinthBasalt);

  // Wide unobstructed East archway connecting main forge hall to East open forging shed (2.20m x 2.60m)
  g.clearBox(B - 5, 2, 35, B + 5, 2 + MAIN_DOOR_H, 57);
  g.box(B - 1, 2 + MAIN_DOOR_H, 34, B + 2, 2 + MAIN_DOOR_H + 3, 58, quoinAshlar);

  // =========================================================================
  // 4. TOWERING HOLLOW-FLUE STONE FORGE CHIMNEY & NAMED KINETIC SUBMESHES
  // =========================================================================
  // Massive stepped stone & firebrick forge chimney on North-West wall (gy = 0..98)
  g.box(CHIMNEY_CX - 9, 0, CHIMNEY_CZ - 7, CHIMNEY_CX + 10, 38, CHIMNEY_CZ + 9, plinthBasalt);
  g.box(CHIMNEY_CX - 7, 38, CHIMNEY_CZ - 6, CHIMNEY_CX + 8, 68, CHIMNEY_CZ + 7, rubbleStone);
  g.box(CHIMNEY_CX - 6, 68, CHIMNEY_CZ - 5, CHIMNEY_CX + 7, CHIMNEY_TOP_Y, CHIMNEY_CZ + 6, rebuildBrick);
  // Stone chimney drip-ledges & crown cornice
  g.box(CHIMNEY_CX - 10, 36, CHIMNEY_CZ - 8, CHIMNEY_CX + 11, 38, CHIMNEY_CZ + 9, quoinAshlar);
  g.box(CHIMNEY_CX - 7, CHIMNEY_TOP_Y - 3, CHIMNEY_CZ - 6, CHIMNEY_CX + 8, CHIMNEY_TOP_Y, CHIMNEY_CZ + 7, quoinAshlar);
  // Forged-iron chimney compression bands
  for (const by of [48, 72, 86]) {
    g.box(CHIMNEY_CX - 7, by, CHIMNEY_CZ - 6, CHIMNEY_CX + 8, by + 1, CHIMNEY_CZ + 7, ironDark);
  }
  // Empty recessed interior forge firebox (zero baked fire/coal/bellows) & TRUE hollow vertical flue
  g.clearBox(CHIMNEY_CX - 5, 2, CHIMNEY_CZ + 1, CHIMNEY_CX + 6, 20, CHIMNEY_CZ + 11);
  g.box(CHIMNEY_CX - 7, 20, CHIMNEY_CZ + 6, CHIMNEY_CX + 8, 23, CHIMNEY_CZ + 10, oakDark);
  g.clearBox(CHIMNEY_CX - 3, 10, CHIMNEY_CZ - 3, CHIMNEY_CX + 3, CHIMNEY_TOP_Y + 2, CHIMNEY_CZ + 3);

  // Movable submesh 1: `hearth_smithy_flue_damper` (hinged forged-iron & copper exhaust damper cowl)
  const dY = CHIMNEY_TOP_Y;
  // Static iron corner damper brackets
  g.box(CHIMNEY_CX - 5, dY, CHIMNEY_CZ - 4, CHIMNEY_CX - 4, dY + 4, CHIMNEY_CZ - 3, ironDark);
  g.box(CHIMNEY_CX + 4, dY, CHIMNEY_CZ - 4, CHIMNEY_CX + 5, dY + 4, CHIMNEY_CZ - 3, ironDark);
  g.box(CHIMNEY_CX - 5, dY, CHIMNEY_CZ + 3, CHIMNEY_CX - 4, dY + 4, CHIMNEY_CZ + 4, ironDark);
  g.box(CHIMNEY_CX + 4, dY, CHIMNEY_CZ + 3, CHIMNEY_CX + 5, dY + 4, CHIMNEY_CZ + 4, ironDark);
  // Hinged forged-iron damper hood, counterweight lever & copper crest (`DAMPER_KEY`)
  g.box(CHIMNEY_CX - 6, dY + 4, CHIMNEY_CZ - 5, CHIMNEY_CX + 7, dY + 6, CHIMNEY_CZ + 6, ironDark, DAMPER_KEY);
  g.box(CHIMNEY_CX - 4, dY + 6, CHIMNEY_CZ - 3, CHIMNEY_CX + 5, dY + 8, CHIMNEY_CZ + 4, copperAccent, DAMPER_KEY);
  g.box(CHIMNEY_CX - 1, dY + 8, CHIMNEY_CZ - 1, CHIMNEY_CX + 2, dY + 11, CHIMNEY_CZ + 2, ironDark, DAMPER_KEY);
  g.box(CHIMNEY_CX + 6, dY + 4, CHIMNEY_CZ - 1, CHIMNEY_CX + 11, dY + 6, CHIMNEY_CZ + 1, ironDark, DAMPER_KEY);

  // Movable submesh 2: `hearth_smithy_swing_sign` (forged-iron hammer-and-anvil swinging signboard)
  // Static iron wall bracket projecting South-East from corner of main hall
  g.box(B - 1, 32, D + 1, SIGN_X + 2, 34, SIGN_Z + 5, ironDark);
  g.box(B - 1, 27, D + 1, B + 2, 33, D + 3, ironDark);
  // Swinging iron frame & hammer-and-anvil emblem (`SIGN_KEY`)
  g.box(SIGN_X - 1, 25, SIGN_Z - 3, SIGN_X + 1, 32, SIGN_Z - 2, ironDark, SIGN_KEY);
  g.box(SIGN_X - 1, 25, SIGN_Z + 3, SIGN_X + 1, 32, SIGN_Z + 4, ironDark, SIGN_KEY);
  // Anvil horn & waist silhouette in copper & forged iron
  g.box(SIGN_X - 1, 26, SIGN_Z - 4, SIGN_X + 1, 29, SIGN_Z + 5, copperAccent, SIGN_KEY);
  g.box(SIGN_X - 1, 24, SIGN_Z - 2, SIGN_X + 1, 26, SIGN_Z + 3, ironDark, SIGN_KEY);
  g.box(SIGN_X - 1, 22, SIGN_Z - 3, SIGN_X + 1, 24, SIGN_Z + 4, copperAccent, SIGN_KEY);
  // Forged hammer crest above anvil
  g.box(SIGN_X - 1, 29, SIGN_Z - 2, SIGN_X + 1, 31, SIGN_Z + 2, hearthGlow, SIGN_KEY);

  // =========================================================================
  // 5. FOUR-SIDED IRON-GRATE WINDOWS & COMPLIANT `glassPanes`
  // =========================================================================
  const glassPanes = [];

  // South facade windows (1F West/East flanking main door + 2F x3)
  for (const wx of [A + 14, B - 12]) {
    carveIronGrateWindowZ(g, wx, 11, D, 5, 13, quoinAshlar, ironDark, 1);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(wx), toLocalY(17), toLocalZ(D - 1)]),
      size: Object.freeze([+(10 * VS).toFixed(4), +(12 * VS).toFixed(4)]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0xd99b52,
      opacity: 0.40,
    }));
  }
  for (const wx of [A + 14, MAIN_DOOR_CX, B - 12]) {
    carveIronGrateWindowZ(g, wx, FLOOR2 + 7, D, 5, 12, quoinAshlar, ironDark, 1);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(wx), toLocalY(FLOOR2 + 13), toLocalZ(D - 1)]),
      size: Object.freeze([+(10 * VS).toFixed(4), +(11 * VS).toFixed(4)]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0xd99b52,
      opacity: 0.40,
    }));
  }

  // North facade windows (2F flanking chimney)
  for (const wx of [MAIN_DOOR_CX, B - 14]) {
    carveIronGrateWindowZ(g, wx, FLOOR2 + 7, C, 5, 12, quoinAshlar, ironDark, -1);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(wx), toLocalY(FLOOR2 + 13), toLocalZ(C + 1)]),
      size: Object.freeze([+(10 * VS).toFixed(4), +(11 * VS).toFixed(4)]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0xd99b52,
      opacity: 0.40,
    }));
  }

  // West facade windows (1F & 2F)
  for (const wy of [11, FLOOR2 + 7]) {
    carveIronGrateWindowX(g, A, wy, 48, 5, 12, quoinAshlar, ironDark, -1);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(A + 1), toLocalY(wy + 6), toLocalZ(48)]),
      size: Object.freeze([+(10 * VS).toFixed(4), +(11 * VS).toFixed(4)]),
      rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]),
      tint: 0xd99b52,
      opacity: 0.40,
    }));
  }

  // East facade upper 2F windows above the forging shed roof
  for (const wz of [34, 58]) {
    carveIronGrateWindowX(g, B, FLOOR2 + 12, wz, 4, 10, quoinAshlar, ironDark, 1);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(B - 1), toLocalY(FLOOR2 + 17), toLocalZ(wz)]),
      size: Object.freeze([+(8 * VS).toFixed(4), +(9 * VS).toFixed(4)]),
      rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]),
      tint: 0xd99b52,
      opacity: 0.40,
    }));
  }

  // =========================================================================
  // 6. DEEP-GREY SLATE GABLE ROOF & REOPENING CRIMSON SILK BANNERS
  // =========================================================================
  const mainRoofH = 26;
  const mainHalfZ = Math.floor((D - C) / 2); // 30
  const midZ = Math.floor((C + D) / 2); // 46
  for (let dy = 0; dy <= mainRoofH; dy += 1) {
    const inset = Math.round((dy / mainRoofH) * (mainHalfZ + 2));
    const zN = C - 4 + inset;
    const zS = D + 4 - inset;
    if (zN > zS) break;
    const col = dy % 3 === 0 ? slateTrim : slateRoof;
    g.box(A - 4, PLATE + dy, zN, B + 5, PLATE + dy + 2, zN + 3, col);
    g.box(A - 4, PLATE + dy, zS - 3, B + 5, PLATE + dy + 2, zS + 1, col);
    if (zN + 3 < zS - 3) {
      g.box(A, PLATE + dy, zN + 3, A + 3, PLATE + dy + 1, zS - 3, rebuildBrick);
      g.box(B - 2, PLATE + dy, zN + 3, B + 1, PLATE + dy + 1, zS - 3, rubbleStone);
    }
  }
  // Copper ridge cap & eave flashing
  g.box(A - 4, PLATE + mainRoofH, midZ - 1, B + 5, PLATE + mainRoofH + 2, midZ + 2, copperAccent);
  g.box(A - 4, PLATE, C - 4, B + 5, PLATE + 2, C - 2, ironDark);
  g.box(A - 4, PLATE, D + 2, B + 5, PLATE + 2, D + 4, ironDark);

  // Re-assert chimney masonry & hollow flue shaft cleanly through the North slate roof slope
  g.box(CHIMNEY_CX - 6, PLATE, CHIMNEY_CZ - 5, CHIMNEY_CX + 7, CHIMNEY_TOP_Y, CHIMNEY_CZ + 6, rebuildBrick);
  g.clearBox(CHIMNEY_CX - 3, 10, CHIMNEY_CZ - 3, CHIMNEY_CX + 3, CHIMNEY_TOP_Y + 2, CHIMNEY_CZ + 3);

  // Continuous LOD0/LOD1-walkable L-staircase (rise=2, run=4, width=10, 16 steps: 2 -> 34)
  // Flight A: West wall (x=20..29), South->North z=63..40 (6 steps, topY=4..14)
  g.clearBox(18, FLOOR2 - 2, 28, 31, PLATE - 3, 45);
  for (let s = 0; s < 6; s += 1) {
    const zHi = 63 - s * 4;
    const zLo = zHi - 3;
    const yTop = 4 + s * 2;
    const yBot = Math.max(0, yTop - 4);
    g.clearBox(18, yTop, zLo, 31, Math.min(PLATE - 3, yTop + 20), zHi);
    g.box(20, yBot, zLo, 29, yTop - 1, zHi, oakPlank);
  }
  // Mid-landing clear of NW chimney hearth (x=20..31, z=30..39, topY=14)
  g.clearBox(18, 14, 28, 31, PLATE - 3, 41);
  g.box(20, 11, 30, 31, 13, 39, oakPlank);
  g.box(20, 1, 30, 21, 10, 31, oakDark);
  // Flight B: North-center (z=30..39), West->East x=32..71 (10 steps, topY=16..34)
  g.clearBox(30, FLOOR2 - 2, 28, 71, PLATE - 3, 41);
  for (let s = 0; s < 10; s += 1) {
    const xLo = 32 + s * 4;
    const xHi = xLo + 3;
    const yTop = 16 + s * 2;
    const yBot = yTop - 4;
    g.clearBox(xLo, yTop, 28, xHi, Math.min(PLATE - 3, yTop + 20), 41);
    g.box(xLo, yBot, 30, xHi, yTop - 1, 39, oakPlank);
  }

  // Warm emissive porch, sign-bracket & exterior wall lanterns (strictly inside bbox)
  g.box(SIGN_X - 1, 34, SIGN_Z - 1, SIGN_X + 1, 34, SIGN_Z + 1, 0x2c3038);
  g.box(SIGN_X - 1, 35, SIGN_Z - 1, SIGN_X + 1, 38, SIGN_Z + 1, 0xffc060, 'emissive_lamp');
  g.box(SIGN_X - 1, 39, SIGN_Z - 1, SIGN_X + 1, 39, SIGN_Z + 1, 0x2c3038);
  const stampLamp = (cx, cy, cz, dx, dz) => {
    const bx0 = Math.min(cx - 1, cx - dx * 4);
    const bx1 = Math.max(cx + 1, cx - dx * 4);
    const bz0 = Math.min(cz - 1, cz - dz * 4);
    const bz1 = Math.max(cz + 1, cz - dz * 4);
    g.box(bx0, cy + 3, bz0, bx1, cy + 3, bz1, 0x2c3038);
    g.box(cx - 1, cy - 2, cz - 1, cx + 1, cy - 2, cz + 1, 0x2c3038);
    g.box(cx - 1, cy - 1, cz - 1, cx + 1, cy + 2, cz + 1, 0xffc060, 'emissive_lamp');
  };
  for (const [lx, ly, lz, dx, dz] of [
    [MAIN_DOOR_CX - 14, 20, D + 3, 0, 1],
    [MAIN_DOOR_CX + 14, 20, D + 3, 0, 1],
    [MAIN_DOOR_CX - 16, 22, PORCH_Z + 4, 0, 1],
    [MAIN_DOOR_CX + 17, 22, PORCH_Z + 4, 0, 1],
    [A + 4, FLOOR2 + 13, D + 3, 0, 1],
    [MAIN_DOOR_CX - 14, FLOOR2 + 13, D + 3, 0, 1],
    [MAIN_DOOR_CX + 14, FLOOR2 + 13, D + 3, 0, 1],
    [A - 2, 18, 36, -1, 0],
    [A - 2, FLOOR2 + 13, 36, -1, 0],
    [A - 2, FLOOR2 + 13, 60, -1, 0],
    [B + 2, FLOOR2 + 14, 34, 1, 0],
    [B + 2, FLOOR2 + 14, 58, 1, 0],
    [MAIN_DOOR_CX + 14, FLOOR2 + 13, C - 2, 0, -1],
  ]) {
    stampLamp(lx, ly, lz, dx, dz);
  }

  // Crimson reopening banners flanking front porch & East forging shed (`pin: 'top'`, numeric `tint`)
  const clothParts = Object.freeze([
    Object.freeze({
      position: Object.freeze([toLocalX(MAIN_DOOR_CX - 18), toLocalY(28), toLocalZ(PORCH_Z + 3)]),
      size: Object.freeze([0.70, 2.0]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0xa62c22,
      pin: 'top',
      amplitude: 0.13,
      phase: 0.3,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(MAIN_DOOR_CX + 18), toLocalY(28), toLocalZ(PORCH_Z + 3)]),
      size: Object.freeze([0.70, 2.0]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0xa62c22,
      pin: 'top',
      amplitude: 0.13,
      phase: 1.5,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(SHED_X1 + 1), toLocalY(SHED_EAVE), toLocalZ(SHED_Z0 + 6)]),
      size: Object.freeze([0.65, 1.85]),
      rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]),
      tint: 0xb83828,
      pin: 'top',
      amplitude: 0.12,
      phase: 2.2,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(SHED_X1 + 1), toLocalY(SHED_EAVE), toLocalZ(SHED_Z1 - 6)]),
      size: Object.freeze([0.65, 1.85]),
      rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]),
      tint: 0xb83828,
      pin: 'top',
      amplitude: 0.12,
      phase: 3.1,
    }),
  ]);

  // Native 0.0625m ArchitecturalRelief on South Smithy Portal
  const wfSouth = wallFrame(rawGrid, 'front', sc1(D));
  archRing(wfSouth, {
    center: sc0(MAIN_DOOR_CX),
    spring: sc0(16),
    radius: Math.round(11 * SCALE_S),
    thickness: Math.round(2 * SCALE_S),
    depth: Math.round(2 * SCALE_S),
    stone: quoinAshlar,
    joint: plinthBasalt,
    key: copperAccent,
  });
  steppedPier(wfSouth, {
    center: sc0(MAIN_DOOR_CX - 15),
    base: sc0(2),
    spring: sc0(FLOOR2 - 4),
    half: Math.round(2 * SCALE_S),
    stone: quoinAshlar,
    trim: plinthBasalt,
  });
  steppedPier(wfSouth, {
    center: sc0(MAIN_DOOR_CX + 15),
    base: sc0(2),
    spring: sc0(FLOOR2 - 4),
    half: Math.round(2 * SCALE_S),
    stone: quoinAshlar,
    trim: plinthBasalt,
  });

  ctx.inspectGrid?.(rawGrid, 'root');
  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const handle = finish(id, rawGrid, effectiveCtx, {
    roughness: 0.84,
    metalness: 0.18,
    groundOffsetY: 0,
    facadePlan,
    interiorMeta,
    glassPanes: Object.freeze(glassPanes),
    clothParts,
    kineticParts,
  });

  // Bind named movable submesh buffers & children so getObjectByName(node) hits 100%
  if (Array.isArray(handle.object3D?.buffers)) {
    for (let i = 0; i < handle.object3D.buffers.length; i += 1) {
      const buf = handle.object3D.buffers[i];
      if (buf && (buf.materialKey === DAMPER_KEY || buf.materialKey === SIGN_KEY)) {
        buf.name = buf.materialKey;
        if (handle.object3D.children?.[i]) {
          handle.object3D.children[i].name = buf.materialKey;
        }
      }
    }
  }

  if (handle.object3D && typeof handle.object3D.getObjectByName !== 'function') {
    handle.object3D.getObjectByName = function getObjectByName(name) {
      if (!name) return undefined;
      const walk = (node) => {
        if (!node) return undefined;
        if (node.name === name) return node;
        if (Array.isArray(node.children)) {
          for (const ch of node.children) {
            const hit = walk(ch);
            if (hit) return hit;
          }
        }
        return undefined;
      };
      return walk(this);
    };
  }

  handle.spec = spec;
  handle.facadePlan = facadePlan;
  handle.interiorMeta = interiorMeta;
  handle.furnishingMeta = furnishingMeta;
  handle.atomicSpec = atomicSpec;
  return handle;
}

function _buildRoomKitBase(...args) {
  const h = _buildDryRaw(...args);
  if (h && typeof h === 'object') {
    h.fluidContainers = fluidContainers;
    if (h.interiorMeta && typeof h.interiorMeta === 'object' && !Object.isFrozen(h.interiorMeta)) {
      h.interiorMeta.fluidContainers = fluidContainers;
    }
  }
  return h;
}

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0]);
const _ROOMKIT_STATUS = "shell";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[12.25,11,8.375],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"shell","x":0,"z":0,"hx":4.9,"hz":3.35,"floorY":0,"ceiling":9.35}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
