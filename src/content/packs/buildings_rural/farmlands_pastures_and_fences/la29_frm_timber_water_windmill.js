/**
 * c10_frm_timber_water_windmill — 农田木构抽水风车塔 (Timber Sail Irrigation Windmill)
 * LA29 Seat 6 standalone mastercraft module (pure-local, zero-conflict).
 *
 * Architectural highlights:
 * - Deep grounded fieldstone plinth (minY = -1.0m) with stepped buttresses and corner quoins
 * - 2-story half-timber and warm plaster millhouse with cantilevered 2F jetty and walkable oak stairs
 * - Octagonal timber wind-cap turret with catwalk gallery, golden-ochre shingled dome, and tail-pole rudder
 * - 4 monumental lattice-framed oak-and-canvas windmill sail blades (rotor metadata in kineticMetadata)
 * - West spoked oak lifting waterwheel, dry-carved wooden aqueduct flume, and dry-carved fieldstone
 *   irrigation well/cistern catch basin (strictly zero baked water voxels; full waterBasin registration)
 * - East watchman's stone stove hearth with true continuous hollow-flue chimney through the stone cap
 */

import { shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

const VS = 1 / 16;
const GRADE = 16;
const ORIGIN_Y = 0.0;
const GROUND_Y = 16;

const W = 188;
const D = 164;
const H = 264;

const CX = 94;
const CZ = 82;

const BASE_X0 = 54;
const BASE_X1 = 134;
const BASE_Z0 = 42;
const BASE_Z1 = 122;

const F1_FLOOR_Y = 20;
const F2_FLOOR_Y = 74;
const EAVES_Y = 128;
const TURRET_BASE_Y = 142;
const TURRET_TOP_Y = 176;
const HUB_Y = 170;
const HUB_Z = 143;

const BASIN_X0 = 14;
const BASIN_X1 = 48;
const BASIN_Z0 = 54;
const BASIN_Z1 = 108;
const BASIN_FLOOR_Y = 18;
const BASIN_RIM_Y = 30;

const FLUME_X0 = 18;
const FLUME_X1 = 30;
const FLUME_Z0 = 106;
const FLUME_Z1 = 144;

const CHIM_X0 = 134;
const CHIM_X1 = 152;
const CHIM_Z0 = 70;
const CHIM_Z1 = 94;
const CHIM_TOP_Y = 170;
const FLUE_X0 = 139;
const FLUE_X1 = 145;
const FLUE_Z0 = 79;
const FLUE_Z1 = 85;

function toWorldX(vx) {
  return +((vx - CX) * VS).toFixed(4);
}

function toWorldY(vy) {
  return +(vy * VS + ORIGIN_Y).toFixed(4);
}

function toWorldZ(vz) {
  return +((vz - CZ) * VS).toFixed(4);
}

const WATER_BASIN_SPEC = Object.freeze({
  id: 'irrigation_well_cistern_basin',
  kind: 'irrigation_cistern',
  dryCarved: true,
  floorY: toWorldY(BASIN_FLOOR_Y),
  rimY: toWorldY(BASIN_RIM_Y),
  waterLevelY: toWorldY(BASIN_RIM_Y - 3),
  bounds: Object.freeze({
    minX: toWorldX(BASIN_X0 + 3),
    maxX: toWorldX(BASIN_X1 - 3),
    minY: toWorldY(BASIN_FLOOR_Y),
    maxY: toWorldY(BASIN_RIM_Y),
    minZ: toWorldZ(BASIN_Z0 + 3),
    maxZ: toWorldZ(BASIN_Z1 - 3),
  }),
  inlet: Object.freeze({
    x: toWorldX(42),
    y: toWorldY(44),
    z: toWorldZ(82),
    source: 'west_lifting_waterwheel_chute',
  }),
  outlet: Object.freeze({
    x: toWorldX(24),
    y: toWorldY(32),
    z: toWorldZ(FLUME_Z1),
    target: 'south_field_aqueduct_flume',
  }),
});

const AQUEDUCT_FLUME_SPEC = Object.freeze({
  id: 'south_aqueduct_flume_trough',
  kind: 'aqueduct_flume',
  dryCarved: true,
  floorY: toWorldY(33),
  rimY: toWorldY(38),
  waterLevelY: toWorldY(36),
  bounds: Object.freeze({
    minX: toWorldX(FLUME_X0 + 2),
    maxX: toWorldX(FLUME_X1 - 2),
    minY: toWorldY(33),
    maxY: toWorldY(38),
    minZ: toWorldZ(FLUME_Z0),
    maxZ: toWorldZ(FLUME_Z1),
  }),
  inlet: Object.freeze({
    x: toWorldX(24),
    y: toWorldY(36),
    z: toWorldZ(FLUME_Z0),
    source: 'irrigation_well_cistern_basin',
  }),
  outlet: Object.freeze({
    x: toWorldX(24),
    y: toWorldY(34),
    z: toWorldZ(FLUME_Z1),
    target: 'farmland_irrigation_ditch',
  }),
});

const HEARTH_SPEC = Object.freeze({
  id: 'watchman_warming_stove',
  roomId: 'mill_ground_pump_hall',
  kind: 'stone_stove',
  firebox: Object.freeze({
    x: toWorldX(134),
    y: toWorldY(23),
    z: toWorldZ(82),
    minX: toWorldX(128),
    maxX: toWorldX(142),
    minY: toWorldY(21),
    maxY: toWorldY(36),
    minZ: toWorldZ(77),
    maxZ: toWorldZ(87),
  }),
  flue: Object.freeze({
    continuousHollow: true,
    minX: toWorldX(FLUE_X0),
    maxX: toWorldX(FLUE_X1),
    minZ: toWorldZ(FLUE_Z0),
    maxZ: toWorldZ(FLUE_Z1),
    bottomY: toWorldY(24),
    topY: toWorldY(CHIM_TOP_Y + 1),
  }),
  chimneyCapY: toWorldY(CHIM_TOP_Y),
});

export const entryId = 'c10_frm_timber_water_windmill';

export const spec = Object.freeze({
  id: entryId,
  name: '木翼提水风车',
  nameEn: 'Timber Sail Irrigation Windmill',
  buildingRole: 'irrigation_windmill',
  polityId: 'kingdom_morningstar',
  lore: '干砌石台基托起木构八角塔身与四叶帆布风翼，微风带动木齿连杆从暗渠提水，日夜滋润周边菜畦。',
  voxelSizeMeters: VS,
  grade: GRADE,
  stories: 2,
  storyHeightsMeters: Object.freeze([3.375, 3.0]),
  doorClearWidthM: 2.0,
  doorClearHeightM: 2.875,
  footprintMeters: Object.freeze({ width: 10.625, depth: 9.75 }),
  waterBasin: WATER_BASIN_SPEC,
  palette: Object.freeze({
    plaster: 0xded2ba,
    plasterWarm: 0xd5c6aa,
    timberDark: 0x583820,
    timberMid: 0x734b2c,
    oakPlank: 0x8c603a,
    oakLight: 0xa47449,
    shutterGreen: 0x385c48,
    shingleGold: 0xb68238,
    shingleDark: 0x8f6224,
    sailCream: 0xf2ead9,
    sailShade: 0xd8ccb4,
    stoneDark: 0x5e5a52,
    stoneMid: 0x757067,
    stoneLight: 0x8c877c,
    iron: 0x2b2f36,
    brass: 0xc99c42,
    lanternGlow: 0xffcc5c,
    emberGlow: 0xff7a2b,
  }),
});

export const facadePlan = Object.freeze({
  style: 'morningstar_farmland_half_timber_windmill',
  primaryEntrance: 'south',
  facades: Object.freeze({
    south: Object.freeze({
      features: Object.freeze([
        'stepped_stone_entry_stairs',
        'arched_mill_doorway_with_porch_hood',
        'twin_shuttered_leaded_windows_1f_and_2f',
        'cantilevered_2f_jetty_corbels',
        'octagonal_catwalk_and_four_blade_sail_rotor',
      ]),
    }),
    north: Object.freeze({
      features: Object.freeze([
        'stepped_fieldstone_buttresses',
        'arched_grain_loading_window',
        '2f_timber_pulley_hoist_beam',
        'octagonal_wind_cap_tail_pole_rudder',
      ]),
    }),
    west: Object.freeze({
      features: Object.freeze([
        'spoked_oak_lifting_waterwheel',
        'dry_carved_fieldstone_well_and_cistern_basin',
        'dry_carved_overhead_wooden_aqueduct_flume',
        'shuttered_inspection_windows',
      ]),
    }),
    east: Object.freeze({
      features: Object.freeze([
        'stepped_fieldstone_chimney_with_hollow_flue',
        'firewood_lean_to_shelter',
        'shuttered_1f_and_2f_windows',
        'diagonal_half_timber_bracing',
      ]),
    }),
  }),
});

export const interiorMeta = Object.freeze({
  walkable: true,
  stories: 2,
  storyHeightsMeters: Object.freeze([3.375, 3.0]),
  plan: Object.freeze({
    entryDoor: Object.freeze({
      face: 'south',
      centerX: toWorldX(CX),
      floorY: toWorldY(F1_FLOOR_Y),
      clearWidthM: 2.0,
      clearHeightM: 2.875,
    }),
    staircase: Object.freeze({
      fromFloor: 1,
      toFloor: 2,
      minX: toWorldX(116),
      maxX: toWorldX(128),
      minZ: toWorldZ(50),
      maxZ: toWorldZ(104),
      riseMeters: 3.375,
    }),
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'mill_ground_pump_hall',
      name: '一楼提水传动厅',
      floor: 1,
      floorY: toWorldY(F1_FLOOR_Y),
      ceilingY: toWorldY(F2_FLOOR_Y),
      bounds: Object.freeze({
        minX: toWorldX(BASE_X0 + 4),
        maxX: toWorldX(BASE_X1 - 4),
        minY: toWorldY(F1_FLOOR_Y),
        maxY: toWorldY(F2_FLOOR_Y),
        minZ: toWorldZ(BASE_Z0 + 4),
        maxZ: toWorldZ(BASE_Z1 - 4),
      }),
      features: Object.freeze([
        'vertical_oak_king_shaft',
        'bevel_gear_coupling_to_west_waterwheel',
        'watchman_warming_stove',
        'grain_sacks_and_maintenance_bench',
      ]),
    }),
    Object.freeze({
      id: 'mill_upper_gear_loft',
      name: '二楼齿轮检修阁楼',
      floor: 2,
      floorY: toWorldY(F2_FLOOR_Y + 4),
      ceilingY: toWorldY(EAVES_Y),
      bounds: Object.freeze({
        minX: toWorldX(BASE_X0 + 2),
        maxX: toWorldX(BASE_X1 - 2),
        minY: toWorldY(F2_FLOOR_Y + 4),
        maxY: toWorldY(EAVES_Y),
        minZ: toWorldZ(BASE_Z0 + 2),
        maxZ: toWorldZ(BASE_Z1 - 2),
      }),
      features: Object.freeze([
        'crown_gear_drive_drum',
        'north_hoist_loading_door',
        'spare_sail_canvas_racks',
      ]),
    }),
  ]),
  waterBasins: Object.freeze([WATER_BASIN_SPEC, AQUEDUCT_FLUME_SPEC]),
  facilities: Object.freeze({
    hearths: Object.freeze([HEARTH_SPEC]),
  }),
});

const P_STONE_XY = paint('ashlar', 0x757067, { plane: 'xy', courseH: 6, blockW: 14, variance: 0.045, mortar: true });
const P_STONE_ZY = paint('ashlar', 0x757067, { plane: 'zy', courseH: 6, blockD: 14, variance: 0.045, mortar: true });
const P_STONE_XZ = paint('ashlar', 0x757067, { plane: 'xz', blockW: 12, blockD: 12, variance: 0.04, mortar: true });
const P_STONE_TRIM_XY = paint('ashlar', 0x8c877c, { plane: 'xy', courseH: 6, blockW: 12, variance: 0.03, mortar: false });
const P_STONE_TRIM_ZY = paint('ashlar', 0x8c877c, { plane: 'zy', courseH: 6, blockD: 12, variance: 0.03, mortar: false });
const P_STONE_TRIM_XZ = paint('ashlar', 0x8c877c, { plane: 'xz', blockW: 12, blockD: 12, variance: 0.03, mortar: false });
const P_PLASTER_XY = paint('plaster', 0xded2ba, { plane: 'xy', variance: 0.04 });
const P_PLASTER_ZY = paint('plaster', 0xded2ba, { plane: 'zy', variance: 0.04 });
const P_TIMBER_DARK_XY = paint('timber', 0x583820, { plane: 'xy', plankW: 5, plankLen: 24, variance: 0.04, mortar: false });
const P_TIMBER_DARK_ZY = paint('timber', 0x583820, { plane: 'zy', plankW: 5, plankLen: 24, variance: 0.04, mortar: false });
const P_TIMBER_DARK_XZ = paint('timber', 0x583820, { plane: 'xz', plankW: 5, plankLen: 24, variance: 0.04, mortar: false });
const P_TIMBER_MID_XY = paint('timber', 0x734b2c, { plane: 'xy', plankW: 5, plankLen: 24, variance: 0.04, mortar: false });
const P_TIMBER_MID_ZY = paint('timber', 0x734b2c, { plane: 'zy', plankW: 5, plankLen: 24, variance: 0.04, mortar: false });
const P_TIMBER_MID_XZ = paint('timber', 0x734b2c, { plane: 'xz', plankW: 5, plankLen: 24, variance: 0.04, mortar: false });
const P_OAK_XY = paint('timber', 0x8c603a, { plane: 'xy', plankW: 5, plankLen: 24, variance: 0.04, mortar: false });
const P_OAK_ZY = paint('timber', 0x8c603a, { plane: 'zy', plankW: 5, plankLen: 24, variance: 0.04, mortar: false });
const P_OAK_XZ = paint('timber', 0x8c603a, { plane: 'xz', plankW: 5, plankLen: 24, variance: 0.04, mortar: false });
const P_SHUTTER_XY = paint('timber', 0x385c48, { plane: 'xy', plankW: 4, plankLen: 16, variance: 0.035, mortar: false });
const P_SHUTTER_ZY = paint('timber', 0x385c48, { plane: 'zy', plankW: 4, plankLen: 16, variance: 0.035, mortar: false });
const P_SHINGLE_XZ = paint('tile', 0xb68238, { plane: 'xz', courseH: 5, blockW: 10, variance: 0.045, mortar: true });
const P_SHINGLE_XY = paint('tile', 0xb68238, { plane: 'xy', courseH: 5, blockW: 10, variance: 0.045, mortar: true });
const P_SHINGLE_ZY = paint('tile', 0xb68238, { plane: 'zy', courseH: 5, blockW: 10, variance: 0.045, mortar: true });
const P_SAIL_XY = paint('silk', 0xede5d4, { plane: 'xy', variance: 0.035 });
const P_SACK_XY = paint('plaster', 0xd8ccb4, { plane: 'xy', variance: 0.04 });
const P_IRON = paint('metal', 0x2b2f36, { variance: 0.035 });
const P_BRASS = paint('metal', 0xc99c42, { variance: 0.035 });

const STONE_BRUSH = { xy: P_STONE_XY, zy: P_STONE_ZY, xz: P_STONE_XZ };
const STONE_TRIM_BRUSH = { xy: P_STONE_TRIM_XY, zy: P_STONE_TRIM_ZY, xz: P_STONE_TRIM_XZ };
const TIMBER_DARK_BRUSH = { xy: P_TIMBER_DARK_XY, zy: P_TIMBER_DARK_ZY, xz: P_TIMBER_DARK_XZ };
const TIMBER_MID_BRUSH = { xy: P_TIMBER_MID_XY, zy: P_TIMBER_MID_ZY, xz: P_TIMBER_MID_XZ };
const OAK_BRUSH = { xy: P_OAK_XY, zy: P_OAK_ZY, xz: P_OAK_XZ };
const SHINGLE_BRUSH = { xy: P_SHINGLE_XY, zy: P_SHINGLE_ZY, xz: P_SHINGLE_XZ };

function semanticWallFrame(g, face, plane, defaultMat = 'ashlar') {
  const raw = wallFrame(g, face, plane);
  return (u0, v0, d0, u1, v1, d1, col, mat) => raw(u0, v0, d0, u1, v1, d1, col, mat || defaultMat);
}

function sampleWeatheredStone(brush, x, y, z, facePlane, coarse) {
  const fn = facePlane === 'xz' ? brush.xz : facePlane === 'zy' ? brush.zy : brush.xy;
  const col = coarse ? fn(x & ~1, y & ~1, z & ~1) : fn(x, y, z);
  if (y <= GROUND_Y + 4) return shadeColorHex(col, 0.84, -0.02);
  if (y <= GROUND_Y + 10) return shadeColorHex(col, 0.92, -0.01);
  return col;
}

function sampleWeatheredPlaster(x, y, z, facePlane, coarse) {
  const fn = facePlane === 'zy' ? P_PLASTER_ZY : P_PLASTER_XY;
  const col = coarse ? fn(x & ~1, y & ~1, z & ~1) : fn(x, y, z);
  if (y <= 42) return shadeColorHex(col, 0.91, -0.01);
  return col;
}

function sampleBrushBox(g, x0, y0, z0, x1, y1, z1, brush, key, coarse = false, weatherStone = false) {
  const ix0 = Math.max(0, Math.floor(Math.min(x0, x1)));
  const ix1 = Math.min(W - 1, Math.floor(Math.max(x0, x1)));
  const iy0 = Math.max(0, Math.floor(Math.min(y0, y1)));
  const iy1 = Math.min(H - 1, Math.floor(Math.max(y0, y1)));
  const iz0 = Math.max(0, Math.floor(Math.min(z0, z1)));
  const iz1 = Math.min(D - 1, Math.floor(Math.max(z0, z1)));
  const mat = key || 'stone';
  for (let y = iy0; y <= iy1; y++) {
    const isTopBot = y === iy0 || y === iy1;
    for (let z = iz0; z <= iz1; z++) {
      const isZFace = z === iz0 || z === iz1;
      for (let x = ix0; x <= ix1; x++) {
        const isXFace = x === ix0 || x === ix1;
        const plane = (isTopBot && !isXFace && !isZFace) ? 'xz' : (isXFace && !isZFace) ? 'zy' : 'xy';
        const col = weatherStone
          ? sampleWeatheredStone(brush, x, y, z, plane, coarse)
          : (plane === 'xz' ? brush.xz : plane === 'zy' ? brush.zy : brush.xy)(coarse ? (x & ~1) : x, coarse ? (y & ~1) : y, coarse ? (z & ~1) : z);
        g.set(x, y, z, col, mat);
      }
    }
  }
}

function setBox(g, x0, y0, z0, x1, y1, z1, color, key = 'stone') {
  const ix0 = Math.max(0, Math.floor(Math.min(x0, x1)));
  const ix1 = Math.min(W - 1, Math.floor(Math.max(x0, x1)));
  const iy0 = Math.max(0, Math.floor(Math.min(y0, y1)));
  const iy1 = Math.min(H - 1, Math.floor(Math.max(y0, y1)));
  const iz0 = Math.max(0, Math.floor(Math.min(z0, z1)));
  const iz1 = Math.min(D - 1, Math.floor(Math.max(z0, z1)));
  const isFn = typeof color === 'function';
  const mat = key || 'stone';
  for (let y = iy0; y <= iy1; y++) {
    for (let z = iz0; z <= iz1; z++) {
      for (let x = ix0; x <= ix1; x++) {
        g.set(x, y, z, isFn ? color(x, y, z) : color, mat);
      }
    }
  }
}

function clearBox(g, x0, y0, z0, x1, y1, z1) {
  const ix0 = Math.max(0, Math.floor(Math.min(x0, x1)));
  const ix1 = Math.min(W - 1, Math.floor(Math.max(x0, x1)));
  const iy0 = Math.max(0, Math.floor(Math.min(y0, y1)));
  const iy1 = Math.min(H - 1, Math.floor(Math.max(y0, y1)));
  const iz0 = Math.max(0, Math.floor(Math.min(z0, z1)));
  const iz1 = Math.min(D - 1, Math.floor(Math.max(z0, z1)));
  for (let y = iy0; y <= iy1; y++) {
    for (let z = iz0; z <= iz1; z++) {
      for (let x = ix0; x <= ix1; x++) {
        g.clear(x, y, z);
      }
    }
  }
}

function setStoneBox(g, x0, y0, z0, x1, y1, z1, coarse) {
  sampleBrushBox(g, x0, y0, z0, x1, y1, z1, STONE_BRUSH, 'stone', coarse, true);
}

function addWindow(g, face, plane, uCenter, vBottom, w, h, coarse, glassPanes) {
  const stamp = semanticWallFrame(g, face, plane, 'ashlar');
  const hw = Math.floor(w / 2);
  const u0 = uCenter - hw;
  const u1 = uCenter + hw;
  const v0 = vBottom;
  const v1 = vBottom + h;
  const isSide = face === 'left' || face === 'right';
  const timberCol = isSide ? P_TIMBER_DARK_ZY : P_TIMBER_DARK_XY;
  const shutterCol = isSide ? P_SHUTTER_ZY : P_SHUTTER_XY;
  const sillCol = isSide ? P_STONE_TRIM_ZY : P_STONE_TRIM_XY;

  // Carve window opening through the wall
  for (let v = v0; v <= v1; v++) {
    for (let u = u0; u <= u1; u++) {
      for (let d = -3; d <= 2; d++) {
        if (face === 'front') g.clear(u, v, plane + d);
        else if (face === 'rear') g.clear(u, v, plane - d);
        else if (face === 'right') g.clear(plane + d, v, u);
        else g.clear(plane - d, v, u);
      }
    }
  }

  // Proud stone sill & oak lintel
  stamp(u0 - 2, v0 - 2, 0, u1 + 2, v0, 3, sillCol, 'ashlar');
  stamp(u0 - 2, v1, 0, u1 + 2, v1 + 2, 2, timberCol, 'timber');
  // Timber jamb frame
  stamp(u0 - 1, v0, 0, u0, v1, 1, timberCol, 'timber');
  stamp(u1, v0, 0, u1 + 1, v1, 1, timberCol, 'timber');

  // Mullion crossbars
  if (!coarse) {
    stamp(uCenter, v0 + 1, -1, uCenter, v1 - 1, 0, timberCol, 'timber');
    const vm = Math.floor((v0 + v1) / 2);
    stamp(u0 + 1, vm, -1, u1 - 1, vm, 0, timberCol, 'timber');
  }

  // Forest-green open wooden shutters on both sides
  const shW = Math.max(4, Math.floor(w * 0.42));
  stamp(u0 - 1 - shW, v0 + 1, 1, u0 - 2, v1 - 1, 2, shutterCol, 'timber');
  stamp(u1 + 2, v0 + 1, 1, u1 + 1 + shW, v1 - 1, 2, shutterCol, 'timber');
  if (!coarse) {
    stamp(u0 - 1 - shW, v0 + 3, 2, u0 - 2, v0 + 4, 2, P_IRON, 'iron');
    stamp(u1 + 2, v0 + 3, 2, u1 + 1 + shW, v0 + 4, 2, P_IRON, 'iron');
  }

  // Register leaded glass pane
  const paneW = +((w - 1) * VS).toFixed(4);
  const paneH = +((h - 1) * VS).toFixed(4);
  const cy = toWorldY((v0 + v1) * 0.5);
  if (face === 'front') {
    glassPanes.push({
      position: [toWorldX(uCenter), cy, toWorldZ(plane - 0.5)],
      rotation: [0, 0, 0],
      size: [paneW, paneH],
      tint: 0xaad4e6,
    });
  } else if (face === 'rear') {
    glassPanes.push({
      position: [toWorldX(uCenter), cy, toWorldZ(plane + 0.5)],
      rotation: [0, Math.PI, 0],
      size: [paneW, paneH],
      tint: 0xaad4e6,
    });
  } else if (face === 'right') {
    glassPanes.push({
      position: [toWorldX(plane - 0.5), cy, toWorldZ(uCenter)],
      rotation: [0, Math.PI / 2, 0],
      size: [paneW, paneH],
      tint: 0xaad4e6,
    });
  } else {
    glassPanes.push({
      position: [toWorldX(plane + 0.5), cy, toWorldZ(uCenter)],
      rotation: [0, -Math.PI / 2, 0],
      size: [paneW, paneH],
      tint: 0xaad4e6,
    });
  }
}

function buildMillVoxels(lodLevel) {
  const coarse = lodLevel >= 1;
  const g = grid(W, H, D, VS);
  const glassPanes = [];
  const clothParts = [];

  // 1. Deep grounded foundation (Y: 0..16 = -1.0m to 0.0m)
  setStoneBox(g, BASE_X0 - 4, 0, BASE_Z0 - 4, BASE_X1 + 4, GROUND_Y, BASE_Z1 + 4, coarse);
  // Foundation under west irrigation cistern & waterwheel piers
  setStoneBox(g, BASIN_X0 - 2, 0, BASIN_Z0 - 2, BASE_X0, GROUND_Y, BASIN_Z1 + 2, coarse);
  // Foundation under east chimney & firewood lean-to
  setStoneBox(g, BASE_X1, 0, CHIM_Z0 - 2, CHIM_X1 + 2, GROUND_Y, BASE_Z1 - 2, coarse);
  // Foundation under south entrance stairs
  setStoneBox(g, CX - 22, 0, BASE_Z1, CX + 22, GROUND_Y, BASE_Z1 + 18, coarse);

  // 2. Stepped fieldstone plinth (Y: 16..34)
  setStoneBox(g, BASE_X0 - 2, GROUND_Y, BASE_Z0 - 2, BASE_X1 + 2, 24, BASE_Z1 + 2, coarse);
  setStoneBox(g, BASE_X0 - 1, 25, BASE_Z0 - 1, BASE_X1 + 1, 34, BASE_Z1 + 1, coarse);
  // Water-table stone cap belt
  sampleBrushBox(g, BASE_X0 - 2, 34, BASE_Z0 - 2, BASE_X1 + 2, 35, BASE_Z1 + 2, STONE_TRIM_BRUSH, 'ashlar', coarse);

  // Carve 1F interior hollow & lay flagstone floor
  clearBox(g, BASE_X0 + 4, F1_FLOOR_Y + 1, BASE_Z0 + 4, BASE_X1 - 4, 36, BASE_Z1 - 4);
  setBox(g, BASE_X0 + 4, F1_FLOOR_Y - 1, BASE_Z0 + 4, BASE_X1 - 4, F1_FLOOR_Y, BASE_Z1 - 4, P_STONE_XZ, 'ashlar');

  // 3. 1F Plaster & Half-Timber Walls (Y: 36..74)
  setBox(g, BASE_X0, 36, BASE_Z0, BASE_X1, F2_FLOOR_Y, BASE_Z0 + 3, (x, y, z) => sampleWeatheredPlaster(x, y, z, 'xy', coarse), 'plaster');
  setBox(g, BASE_X0, 36, BASE_Z1 - 3, BASE_X1, F2_FLOOR_Y, BASE_Z1, (x, y, z) => sampleWeatheredPlaster(x, y, z, 'xy', coarse), 'plaster');
  setBox(g, BASE_X0, 36, BASE_Z0, BASE_X0 + 3, F2_FLOOR_Y, BASE_Z1, (x, y, z) => sampleWeatheredPlaster(x, y, z, 'zy', coarse), 'plaster');
  setBox(g, BASE_X1 - 3, 36, BASE_Z0, BASE_X1, F2_FLOOR_Y, BASE_Z1, (x, y, z) => sampleWeatheredPlaster(x, y, z, 'zy', coarse), 'plaster');

  // Corner stone quoins & proud 1F timber framing
  const corners = [
    [BASE_X0 - 1, BASE_Z0 - 1],
    [BASE_X1 - 3, BASE_Z0 - 1],
    [BASE_X0 - 1, BASE_Z1 - 3],
    [BASE_X1 - 3, BASE_Z1 - 3],
  ];
  for (const [cx, cz] of corners) {
    sampleBrushBox(g, cx, 35, cz, cx + 4, F2_FLOOR_Y, cz + 4, TIMBER_DARK_BRUSH, 'timber', coarse);
    if (!coarse) {
      for (let y = 18; y <= 33; y += 4) {
        sampleBrushBox(g, cx - 1, y, cz - 1, cx + 5, y + 1, cz + 5, STONE_TRIM_BRUSH, 'ashlar', coarse);
      }
    }
  }

  // Horizontal 1F girt beams & vertical half-timber studs
  for (const y of [36, 56, 72]) {
    setBox(g, BASE_X0 - 1, y, BASE_Z0 - 1, BASE_X1 + 1, y + 1, BASE_Z0, P_TIMBER_DARK_XY, 'timber');
    setBox(g, BASE_X0 - 1, y, BASE_Z1, BASE_X1 + 1, y + 1, BASE_Z1 + 1, P_TIMBER_DARK_XY, 'timber');
    setBox(g, BASE_X0 - 1, y, BASE_Z0 - 1, BASE_X0, y + 1, BASE_Z1 + 1, P_TIMBER_DARK_ZY, 'timber');
    setBox(g, BASE_X1, y, BASE_Z0 - 1, BASE_X1 + 1, y + 1, BASE_Z1 + 1, P_TIMBER_DARK_ZY, 'timber');
  }
  for (const x of [74, 114]) {
    setBox(g, x - 1, 36, BASE_Z0 - 1, x + 1, F2_FLOOR_Y, BASE_Z0, P_TIMBER_DARK_XY, 'timber');
    setBox(g, x - 1, 36, BASE_Z1, x + 1, F2_FLOOR_Y, BASE_Z1 + 1, P_TIMBER_DARK_XY, 'timber');
  }
  for (const z of [62, 102]) {
    setBox(g, BASE_X0 - 1, 36, z - 1, BASE_X0, F2_FLOOR_Y, z + 1, P_TIMBER_DARK_ZY, 'timber');
    setBox(g, BASE_X1, 36, z - 1, BASE_X1 + 1, F2_FLOOR_Y, z + 1, P_TIMBER_DARK_ZY, 'timber');
  }

  // Stepped stone buttresses on north & west walls
  const rearStamp = semanticWallFrame(g, 'rear', BASE_Z0, 'ashlar');
  const leftStamp = semanticWallFrame(g, 'left', BASE_X0, 'ashlar');
  steppedPier(rearStamp, { center: 64, base: GROUND_Y, spring: 44, half: 3, stone: P_STONE_XY, trim: P_STONE_TRIM_XY });
  steppedPier(rearStamp, { center: 124, base: GROUND_Y, spring: 44, half: 3, stone: P_STONE_XY, trim: P_STONE_TRIM_XY });
  steppedPier(leftStamp, { center: 52, base: GROUND_Y, spring: 44, half: 3, stone: P_STONE_ZY, trim: P_STONE_TRIM_ZY });
  steppedPier(leftStamp, { center: 112, base: GROUND_Y, spring: 44, half: 3, stone: P_STONE_ZY, trim: P_STONE_TRIM_ZY });

  // 4. 2F Cantilevered Jetty & Floor Slab (Y: 74..78)
  const J2_X0 = BASE_X0 - 2;
  const J2_X1 = BASE_X1 + 2;
  const J2_Z0 = BASE_Z0 - 2;
  const J2_Z1 = BASE_Z1 + 2;

  sampleBrushBox(g, J2_X0, F2_FLOOR_Y, J2_Z0, J2_X1, F2_FLOOR_Y + 3, J2_Z1, OAK_BRUSH, 'timber', coarse);
  // Exterior jetty rim beam & carved corbel brackets
  setBox(g, J2_X0 - 1, F2_FLOOR_Y + 1, J2_Z0 - 1, J2_X1 + 1, F2_FLOOR_Y + 3, J2_Z0, P_TIMBER_DARK_XY, 'timber');
  setBox(g, J2_X0 - 1, F2_FLOOR_Y + 1, J2_Z1, J2_X1 + 1, F2_FLOOR_Y + 3, J2_Z1 + 1, P_TIMBER_DARK_XY, 'timber');
  setBox(g, J2_X0 - 1, F2_FLOOR_Y + 1, J2_Z0 - 1, J2_X0, F2_FLOOR_Y + 3, J2_Z1 + 1, P_TIMBER_DARK_ZY, 'timber');
  setBox(g, J2_X1, F2_FLOOR_Y + 1, J2_Z0 - 1, J2_X1 + 1, F2_FLOOR_Y + 3, J2_Z1 + 1, P_TIMBER_DARK_ZY, 'timber');

  const corbelStep = coarse ? 16 : 10;
  for (let x = BASE_X0 + 4; x <= BASE_X1 - 4; x += corbelStep) {
    setBox(g, x, F2_FLOOR_Y - 3, BASE_Z0 - 2, x + 2, F2_FLOOR_Y, BASE_Z0, P_TIMBER_DARK_XY, 'timber');
    setBox(g, x, F2_FLOOR_Y - 3, BASE_Z1, x + 2, F2_FLOOR_Y, BASE_Z1 + 2, P_TIMBER_DARK_XY, 'timber');
  }
  for (let z = BASE_Z0 + 4; z <= BASE_Z1 - 4; z += corbelStep) {
    setBox(g, BASE_X0 - 2, F2_FLOOR_Y - 3, z, BASE_X0, F2_FLOOR_Y, z + 2, P_TIMBER_DARK_ZY, 'timber');
    setBox(g, BASE_X1, F2_FLOOR_Y - 3, z, BASE_X1 + 2, F2_FLOOR_Y, z + 2, P_TIMBER_DARK_ZY, 'timber');
  }

  // 2F Plaster & Half-Timber Walls (Y: 78..128)
  setBox(g, J2_X0, F2_FLOOR_Y + 4, J2_Z0, J2_X1, EAVES_Y, J2_Z0 + 3, P_PLASTER_XY, 'plaster');
  setBox(g, J2_X0, F2_FLOOR_Y + 4, J2_Z1 - 3, J2_X1, EAVES_Y, J2_Z1, P_PLASTER_XY, 'plaster');
  setBox(g, J2_X0, F2_FLOOR_Y + 4, J2_Z0, J2_X0 + 3, EAVES_Y, J2_Z1, P_PLASTER_ZY, 'plaster');
  setBox(g, J2_X1 - 3, F2_FLOOR_Y + 4, J2_Z0, J2_X1, EAVES_Y, J2_Z1, P_PLASTER_ZY, 'plaster');

  // 2F proud timber posts & horizontal beams
  for (const y of [78, 102, 125]) {
    setBox(g, J2_X0 - 1, y, J2_Z0 - 1, J2_X1 + 1, y + 2, J2_Z0, P_TIMBER_DARK_XY, 'timber');
    setBox(g, J2_X0 - 1, y, J2_Z1, J2_X1 + 1, y + 2, J2_Z1 + 1, P_TIMBER_DARK_XY, 'timber');
    setBox(g, J2_X0 - 1, y, J2_Z0 - 1, J2_X0, y + 2, J2_Z1 + 1, P_TIMBER_DARK_ZY, 'timber');
    setBox(g, J2_X1, y, J2_Z0 - 1, J2_X1 + 1, y + 2, J2_Z1 + 1, P_TIMBER_DARK_ZY, 'timber');
  }
  for (const x of [J2_X0, 74, 94, 114, J2_X1 - 1]) {
    setBox(g, x - 1, 78, J2_Z0 - 1, x + 1, EAVES_Y, J2_Z0, P_TIMBER_DARK_XY, 'timber');
    setBox(g, x - 1, 78, J2_Z1, x + 1, EAVES_Y, J2_Z1 + 1, P_TIMBER_DARK_XY, 'timber');
  }
  for (const z of [J2_Z0, 62, 82, 102, J2_Z1 - 1]) {
    setBox(g, J2_X0 - 1, 78, z - 1, J2_X0, EAVES_Y, z + 1, P_TIMBER_DARK_ZY, 'timber');
    setBox(g, J2_X1, 78, z - 1, J2_X1 + 1, EAVES_Y, z + 1, P_TIMBER_DARK_ZY, 'timber');
  }

  // Diagonal X-bracing on 2F corner bays
  if (!coarse) {
    for (let i = 0; i <= 18; i += 2) {
      const y = 80 + i;
      setBox(g, J2_X0 + 2 + i, y, J2_Z1, J2_X0 + 3 + i, y + 1, J2_Z1 + 1, P_TIMBER_DARK_XY, 'timber');
      setBox(g, J2_X1 - 3 - i, y, J2_Z1, J2_X1 - 2 - i, y + 1, J2_Z1 + 1, P_TIMBER_DARK_XY, 'timber');
      setBox(g, J2_X0 + 2 + i, y, J2_Z0 - 1, J2_X0 + 3 + i, y + 1, J2_Z0, P_TIMBER_DARK_XY, 'timber');
      setBox(g, J2_X1 - 3 - i, y, J2_Z0 - 1, J2_X1 - 2 - i, y + 1, J2_Z0, P_TIMBER_DARK_XY, 'timber');
    }
  }

  // 5. South Arched Mill Entrance (wide unobstructed doorway >= 2.0m x 2.875m) & Porch Hood
  clearBox(g, CX - 16, F1_FLOOR_Y + 1, BASE_Z1 - 4, CX + 16, 66, BASE_Z1 + 3);
  archRing(semanticWallFrame(g, 'front', BASE_Z1, 'ashlar'), {
    center: CX,
    spring: 50,
    radius: 16,
    thickness: 3,
    depth: 3,
    stone: P_STONE_TRIM_XY,
    joint: 0x5e5a52,
    key: 0xa47449,
  });
  setBox(g, CX - 18, F1_FLOOR_Y + 1, BASE_Z1, CX - 17, 56, BASE_Z1 + 2, P_TIMBER_DARK_XY, 'timber');
  setBox(g, CX + 17, F1_FLOOR_Y + 1, BASE_Z1, CX + 18, 56, BASE_Z1 + 2, P_TIMBER_DARK_XY, 'timber');

  // South stepped stone entrance stairs
  setStoneBox(g, CX - 20, GROUND_Y, BASE_Z1 + 1, CX + 20, F1_FLOOR_Y, BASE_Z1 + 9, coarse);
  setStoneBox(g, CX - 18, GROUND_Y, BASE_Z1 + 10, CX + 18, F1_FLOOR_Y - 2, BASE_Z1 + 14, coarse);
  setStoneBox(g, CX - 16, GROUND_Y, BASE_Z1 + 15, CX + 16, F1_FLOOR_Y - 4, BASE_Z1 + 18, coarse);

  // Timber entrance porch hood & knee braces (clear of doorway)
  for (let step = 0; step < 6; step++) {
    const ry = 69 + step;
    const rz1 = BASE_Z1 + 14 - step * 2;
    setBox(g, CX - 22, ry, BASE_Z1 + 1, CX + 22, ry, rz1, P_SHINGLE_XZ, 'tile');
  }
  setBox(g, CX - 20, 67, BASE_Z1 + 11, CX - 18, 69, BASE_Z1 + 13, P_TIMBER_DARK_XY, 'timber');
  setBox(g, CX + 18, 67, BASE_Z1 + 11, CX + 20, 69, BASE_Z1 + 13, P_TIMBER_DARK_XY, 'timber');
  for (let k = 0; k < 10; k++) {
    setBox(g, CX - 20, 58 + k, BASE_Z1 + 1 + k, CX - 18, 59 + k, BASE_Z1 + 3 + k, P_TIMBER_DARK_ZY, 'timber');
    setBox(g, CX + 18, 58 + k, BASE_Z1 + 1 + k, CX + 20, 59 + k, BASE_Z1 + 3 + k, P_TIMBER_DARK_ZY, 'timber');
  }
  // Twin hanging iron lanterns flanking doorway
  for (const lx of [CX - 20, CX + 20]) {
    setBox(g, lx, 52, BASE_Z1 + 4, lx, 56, BASE_Z1 + 4, P_IRON, 'iron');
    setBox(g, lx - 1, 47, BASE_Z1 + 3, lx + 1, 51, BASE_Z1 + 5, 0xffcc5c, 'emissive_rune');
    setBox(g, lx - 1, 51, BASE_Z1 + 3, lx + 1, 52, BASE_Z1 + 5, P_IRON, 'iron');
    setBox(g, lx - 1, 46, BASE_Z1 + 3, lx + 1, 46, BASE_Z1 + 5, P_IRON, 'iron');
  }

  // 6. Shuttered Leaded Windows on all 4 facades (1F & 2F)
  // South 1F flanking & 2F
  addWindow(g, 'front', BASE_Z1, 64, 40, 10, 14, coarse, glassPanes);
  addWindow(g, 'front', BASE_Z1, 124, 40, 10, 14, coarse, glassPanes);
  addWindow(g, 'front', J2_Z1, 68, 86, 12, 16, coarse, glassPanes);
  addWindow(g, 'front', J2_Z1, 120, 86, 12, 16, coarse, glassPanes);

  // North 1F & 2F
  addWindow(g, 'rear', BASE_Z0, 74, 40, 12, 16, coarse, glassPanes);
  addWindow(g, 'rear', BASE_Z0, 114, 40, 12, 16, coarse, glassPanes);
  addWindow(g, 'rear', J2_Z0, 68, 86, 12, 16, coarse, glassPanes);
  addWindow(g, 'rear', J2_Z0, 120, 86, 12, 16, coarse, glassPanes);

  // North 2F central grain-hoist loading bay & protruding pulley beam
  clearBox(g, CX - 8, 82, J2_Z0 - 2, CX + 8, 108, J2_Z0 + 4);
  setBox(g, CX - 9, 80, J2_Z0 - 2, CX + 9, 82, J2_Z0 + 1, P_TIMBER_DARK_XY, 'timber');
  setBox(g, CX - 9, 108, J2_Z0 - 2, CX + 9, 110, J2_Z0 + 1, P_TIMBER_DARK_XY, 'timber');
  setBox(g, CX - 7, 83, J2_Z0, CX - 1, 107, J2_Z0 + 1, P_OAK_XY, 'timber');
  setBox(g, CX + 1, 83, J2_Z0, CX + 7, 107, J2_Z0 + 1, P_OAK_XY, 'timber');
  setBox(g, CX - 2, 114, J2_Z0 - 14, CX + 2, 118, J2_Z0 + 2, P_TIMBER_DARK_ZY, 'timber');
  setBox(g, CX - 1, 106, J2_Z0 - 11, CX + 1, 113, J2_Z0 - 9, P_IRON, 'iron');

  // West 1F & 2F
  addWindow(g, 'left', BASE_X0, 56, 42, 10, 14, coarse, glassPanes);
  addWindow(g, 'left', BASE_X0, 108, 42, 10, 14, coarse, glassPanes);
  addWindow(g, 'left', J2_X0, 66, 86, 12, 16, coarse, glassPanes);
  addWindow(g, 'left', J2_X0, 98, 86, 12, 16, coarse, glassPanes);

  // East 1F & 2F (flanking the central chimney breast)
  addWindow(g, 'right', BASE_X1, 54, 40, 10, 14, coarse, glassPanes);
  addWindow(g, 'right', BASE_X1, 110, 40, 10, 14, coarse, glassPanes);
  addWindow(g, 'right', J2_X1, 56, 86, 12, 16, coarse, glassPanes);
  addWindow(g, 'right', J2_X1, 108, 86, 12, 16, coarse, glassPanes);

  // 7. Transition Hipped Skirt Roof (Y: 126..144) + Octagonal Wind-Cap Turret (Y: 142..202)
  for (let step = 0; step < 18; step++) {
    const ry = 126 + step;
    const inset = Math.floor(step * 0.9);
    const rx0 = J2_X0 - 6 + inset;
    const rx1 = J2_X1 + 6 - inset;
    const rz0 = J2_Z0 - 6 + inset;
    const rz1 = J2_Z1 + 6 - inset;
    setBox(g, rx0, ry, rz0, rx1, ry, rz0 + 3, P_SHINGLE_XY, 'tile');
    setBox(g, rx0, ry, rz1 - 3, rx1, ry, rz1, P_SHINGLE_XY, 'tile');
    setBox(g, rx0, ry, rz0, rx0 + 3, ry, rz1, P_SHINGLE_ZY, 'tile');
    setBox(g, rx1 - 3, ry, rz0, rx1, ry, rz1, P_SHINGLE_ZY, 'tile');
  }
  // 2F ceiling / turret floor deck
  setBox(g, BASE_X0 + 2, EAVES_Y - 1, BASE_Z0 + 2, BASE_X1 - 2, EAVES_Y + 1, BASE_Z1 - 2, P_OAK_XZ, 'timber');

  // Octagonal timber catwalk gallery (Y: 141..152)
  const catR = 39;
  for (let z = CZ - catR; z <= CZ + catR; z++) {
    for (let x = CX - catR; x <= CX + catR; x++) {
      const dx = Math.abs(x - CX);
      const dz = Math.abs(z - CZ);
      const oct = Math.max(dx, dz, Math.floor((dx + dz) * 0.72));
      if (oct >= 28 && oct <= catR) {
        g.set(x, 141, z, P_OAK_XZ(x, 141, z), 'timber');
        g.set(x, 142, z, P_OAK_XZ(x, 142, z), 'timber');
        if (oct === catR || oct === catR - 1) {
          const railCol = dx >= dz ? P_TIMBER_DARK_ZY(x, 150, z) : P_TIMBER_DARK_XY(x, 150, z);
          g.set(x, 150, z, railCol, 'timber');
          g.set(x, 151, z, railCol, 'timber');
          if ((x + z) % (coarse ? 8 : 5) === 0) {
            for (let py = 143; py <= 149; py++) {
              g.set(x, py, z, P_TIMBER_MID_XY(x, py, z), 'timber');
            }
          }
        }
      }
    }
  }

  // Octagonal timber & shingle turret drum (Y: 142..176)
  for (let y = TURRET_BASE_Y; y <= TURRET_TOP_Y; y++) {
    const rOuter = 29 - Math.floor((y - TURRET_BASE_Y) * 0.12);
    const rInner = rOuter - 3;
    const isBand = y === TURRET_BASE_Y + 2 || y === 158 || y === TURRET_TOP_Y - 1;
    for (let z = CZ - rOuter; z <= CZ + rOuter; z++) {
      for (let x = CX - rOuter; x <= CX + rOuter; x++) {
        const dx = Math.abs(x - CX);
        const dz = Math.abs(z - CZ);
        const oct = Math.max(dx, dz, Math.floor((dx + dz) * 0.72));
        if (oct <= rOuter && oct >= rInner) {
          const col = isBand
            ? (dx >= dz ? P_TIMBER_DARK_ZY(x, y, z) : P_TIMBER_DARK_XY(x, y, z))
            : (dx >= dz ? P_OAK_ZY(x, y, z) : P_OAK_XY(x, y, z));
          g.set(x, y, z, col, 'timber');
        }
      }
    }
  }

  // Conical golden-ochre shingled wind-cap dome (Y: 176..204)
  for (let y = TURRET_TOP_Y; y <= 204; y++) {
    const t = (y - TURRET_TOP_Y) / 28;
    const rOuter = Math.max(1, Math.round(31 * (1 - t * 0.96)));
    const rInner = Math.max(0, rOuter - 3);
    for (let z = CZ - rOuter; z <= CZ + rOuter; z++) {
      for (let x = CX - rOuter; x <= CX + rOuter; x++) {
        const dx = Math.abs(x - CX);
        const dz = Math.abs(z - CZ);
        const oct = Math.max(dx, dz, Math.floor((dx + dz) * 0.72));
        if (oct <= rOuter && oct >= rInner) {
          const sCol = dx >= dz ? P_SHINGLE_ZY(x, y, z) : P_SHINGLE_XY(x, y, z);
          g.set(x, y, z, sCol, 'tile');
        }
      }
    }
  }

  // Forged-iron finial & weathervane atop dome (Y: 204..218)
  setBox(g, CX - 1, 204, CZ - 1, CX + 1, 218, CZ + 1, P_IRON, 'iron');
  setBox(g, CX - 7, 213, CZ, CX + 7, 215, CZ, P_BRASS, 'brass');
  setBox(g, CX, 213, CZ - 6, CX, 215, CZ + 6, P_BRASS, 'brass');

  // North wooden tail-pole rudder brace (for turning the cap into the wind)
  for (let i = 0; i <= 34; i++) {
    const tz = CZ - 24 - i;
    const ty = 174 - Math.floor(i * 0.85);
    if (tz >= 8 && ty >= 120) {
      setBox(g, CX - 1, ty, tz, CX + 1, ty + 2, tz + 1, P_TIMBER_DARK_ZY, 'timber');
    }
  }
  // Cross brace struts on tail-pole
  for (const sgn of [-1, 1]) {
    for (let i = 0; i <= 20; i++) {
      const tx = CX + sgn * (2 + Math.floor(i * 0.75));
      const tz = CZ - 24 - i;
      const ty = 162 - Math.floor(i * 0.65);
      setBox(g, tx, ty, tz, tx + 1, ty + 1, tz + 1, P_TIMBER_MID_ZY, 'timber');
    }
  }

  // 8. Monumental 4-Blade Timber & Canvas Windmill Sails (South Turret Front)
  // Forged-iron & oak wind-shaft protruding south from turret
  sampleBrushBox(g, CX - 4, HUB_Y - 4, CZ + 16, CX + 4, HUB_Y + 4, HUB_Z + 4, TIMBER_DARK_BRUSH, 'timber', coarse);
  setBox(g, CX - 5, HUB_Y - 5, HUB_Z - 1, CX + 5, HUB_Y + 5, HUB_Z + 5, P_IRON, 'iron');
  setBox(g, CX - 3, HUB_Y - 3, HUB_Z + 5, CX + 3, HUB_Y + 3, HUB_Z + 7, P_BRASS, 'brass');

  const BLADE_LEN = 52;
  const SAIL_START = 12;
  const SAIL_WIDTH = 20;
  const SAIL_MID = 11;
  const latticeStep = coarse ? 10 : 6;

  // Top blade (+Y)
  setBox(g, CX - 1, HUB_Y + 4, HUB_Z, CX + 1, HUB_Y + BLADE_LEN, HUB_Z + 2, P_TIMBER_DARK_XY, 'timber');
  setBox(g, CX + 2, HUB_Y + SAIL_START, HUB_Z, CX + SAIL_WIDTH, HUB_Y + BLADE_LEN - 2, HUB_Z + 1, P_SAIL_XY, 'fabric');
  setBox(g, CX + SAIL_MID, HUB_Y + SAIL_START, HUB_Z, CX + SAIL_MID, HUB_Y + BLADE_LEN - 2, HUB_Z + 2, P_TIMBER_MID_XY, 'timber');
  setBox(g, CX + SAIL_WIDTH, HUB_Y + SAIL_START, HUB_Z, CX + SAIL_WIDTH + 1, HUB_Y + BLADE_LEN - 2, HUB_Z + 2, P_TIMBER_MID_XY, 'timber');
  for (let r = SAIL_START; r <= BLADE_LEN - 2; r += latticeStep) {
    setBox(g, CX - 2, HUB_Y + r, HUB_Z, CX + SAIL_WIDTH + 1, HUB_Y + r + 1, HUB_Z + 2, P_TIMBER_MID_XY, 'timber');
  }

  // Bottom blade (-Y, stops at Y = 108, well clear above porch, eaves & 2F windows)
  setBox(g, CX - 1, HUB_Y - BLADE_LEN, HUB_Z, CX + 1, HUB_Y - 4, HUB_Z + 2, P_TIMBER_DARK_XY, 'timber');
  setBox(g, CX - SAIL_WIDTH, HUB_Y - BLADE_LEN + 2, HUB_Z, CX - 2, HUB_Y - SAIL_START, HUB_Z + 1, P_SAIL_XY, 'fabric');
  setBox(g, CX - SAIL_MID, HUB_Y - BLADE_LEN + 2, HUB_Z, CX - SAIL_MID, HUB_Y - SAIL_START, HUB_Z + 2, P_TIMBER_MID_XY, 'timber');
  setBox(g, CX - SAIL_WIDTH - 1, HUB_Y - BLADE_LEN + 2, HUB_Z, CX - SAIL_WIDTH, HUB_Y - SAIL_START, HUB_Z + 2, P_TIMBER_MID_XY, 'timber');
  for (let r = SAIL_START; r <= BLADE_LEN - 2; r += latticeStep) {
    setBox(g, CX - SAIL_WIDTH - 1, HUB_Y - r - 1, HUB_Z, CX + 2, HUB_Y - r, HUB_Z + 2, P_TIMBER_MID_XY, 'timber');
  }

  // Right blade (+X)
  setBox(g, CX + 4, HUB_Y - 1, HUB_Z, CX + BLADE_LEN, HUB_Y + 1, HUB_Z + 2, P_TIMBER_DARK_XY, 'timber');
  setBox(g, CX + SAIL_START, HUB_Y - SAIL_WIDTH, HUB_Z, CX + BLADE_LEN - 2, HUB_Y - 2, HUB_Z + 1, P_SAIL_XY, 'fabric');
  setBox(g, CX + SAIL_START, HUB_Y - SAIL_MID, HUB_Z, CX + BLADE_LEN - 2, HUB_Y - SAIL_MID, HUB_Z + 2, P_TIMBER_MID_XY, 'timber');
  setBox(g, CX + SAIL_START, HUB_Y - SAIL_WIDTH - 1, HUB_Z, CX + BLADE_LEN - 2, HUB_Y - SAIL_WIDTH, HUB_Z + 2, P_TIMBER_MID_XY, 'timber');
  for (let r = SAIL_START; r <= BLADE_LEN - 2; r += latticeStep) {
    setBox(g, CX + r, HUB_Y - SAIL_WIDTH - 1, HUB_Z, CX + r + 1, HUB_Y + 2, HUB_Z + 2, P_TIMBER_MID_XY, 'timber');
  }

  // Left blade (-X)
  setBox(g, CX - BLADE_LEN, HUB_Y - 1, HUB_Z, CX - 4, HUB_Y + 1, HUB_Z + 2, P_TIMBER_DARK_XY, 'timber');
  setBox(g, CX - BLADE_LEN + 2, HUB_Y + 2, HUB_Z, CX - SAIL_START, HUB_Y + SAIL_WIDTH, HUB_Z + 1, P_SAIL_XY, 'fabric');
  setBox(g, CX - BLADE_LEN + 2, HUB_Y + SAIL_MID, HUB_Z, CX - SAIL_START, HUB_Y + SAIL_MID, HUB_Z + 2, P_TIMBER_MID_XY, 'timber');
  setBox(g, CX - BLADE_LEN + 2, HUB_Y + SAIL_WIDTH, HUB_Z, CX - SAIL_START, HUB_Y + SAIL_WIDTH + 1, HUB_Z + 2, P_TIMBER_MID_XY, 'timber');
  for (let r = SAIL_START; r <= BLADE_LEN - 2; r += latticeStep) {
    setBox(g, CX - r - 1, HUB_Y - 2, HUB_Z, CX - r, HUB_Y + SAIL_WIDTH + 1, HUB_Z + 2, P_TIMBER_MID_XY, 'timber');
  }

  // Wind-fluttering cloth pennants (strictly pin: 'top' or 'left', RGB <= 0xf0)
  clothParts.push(
    {
      position: [toWorldX(CX + 9), toWorldY(HUB_Y + 44), toWorldZ(HUB_Z + 3)],
      rotation: [0, 0, 0],
      size: [0.85, 2.2],
      tint: 0xede5d4,
      pin: 'top',
      amplitude: 0.06,
      phase: 0.0,
    },
    {
      position: [toWorldX(CX - 9), toWorldY(HUB_Y - 44), toWorldZ(HUB_Z + 3)],
      rotation: [0, 0, 0],
      size: [0.85, 2.2],
      tint: 0xd8ccb4,
      pin: 'top',
      amplitude: 0.06,
      phase: 1.57,
    },
    {
      position: [toWorldX(CX - 28), toWorldY(138), toWorldZ(BASE_Z1 + 4)],
      rotation: [0, 0, 0],
      size: [0.45, 1.35],
      tint: 0x385c48,
      pin: 'top',
      amplitude: 0.08,
      phase: 0.8,
    },
    {
      position: [toWorldX(CX + 28), toWorldY(138), toWorldZ(BASE_Z1 + 4)],
      rotation: [0, 0, 0],
      size: [0.45, 1.35],
      tint: 0x385c48,
      pin: 'top',
      amplitude: 0.08,
      phase: 2.4,
    }
  );

  // 9. West Irrigation Apparatus (STRICTLY ZERO BAKED WATER VOXELS)
  // 9a. Dry-carved fieldstone irrigation well & cistern catch basin
  setStoneBox(g, BASIN_X0, GROUND_Y, BASIN_Z0, BASIN_X1, BASIN_RIM_Y, BASIN_Z1, coarse);
  // Moulded stone coping rim
  sampleBrushBox(g, BASIN_X0 - 1, BASIN_RIM_Y, BASIN_Z0 - 1, BASIN_X1 + 1, BASIN_RIM_Y + 1, BASIN_Z1 + 1, STONE_TRIM_BRUSH, 'ashlar', coarse);
  // Carve dry interior cistern cavity completely empty (air only, ZERO water voxels)
  clearBox(g, BASIN_X0 + 3, BASIN_FLOOR_Y + 1, BASIN_Z0 + 3, BASIN_X1 - 3, BASIN_RIM_Y + 2, BASIN_Z1 - 3);
  // Carve deeper dry draw-well shaft in north half of cistern (still grounded stone walls & floor)
  clearBox(g, 20, 8, 60, 34, BASIN_FLOOR_Y, 74);
  setStoneBox(g, 19, 6, 59, 35, 7, 75, coarse);

  // Twin outer stone bearing piers for the lifting waterwheel
  setStoneBox(g, 32, GROUND_Y, 77, 38, 49, 87, coarse);
  sampleBrushBox(g, 31, 49, 76, 39, 50, 88, STONE_TRIM_BRUSH, 'ashlar', coarse);

  // Horizontal oak drive-shaft connecting 1F gear train to west waterwheel
  const WHEEL_CY = 46;
  const WHEEL_CZ = 82;
  setBox(g, 34, WHEEL_CY - 2, WHEEL_CZ - 2, CX, WHEEL_CY + 2, WHEEL_CZ + 2, P_TIMBER_DARK_XY, 'timber');
  setBox(g, 39, WHEEL_CY - 3, WHEEL_CZ - 3, 47, WHEEL_CY + 3, WHEEL_CZ + 3, P_IRON, 'iron');

  // Spoked oak lifting waterwheel (X: 40..46, radius 22 vox = 1.375m, dry oak & iron)
  const WHEEL_R = 22;
  const wheelSteps = coarse ? 36 : 64;
  for (let i = 0; i < wheelSteps; i++) {
    const a = (i / wheelSteps) * Math.PI * 2;
    const wy = Math.round(WHEEL_CY + Math.sin(a) * WHEEL_R);
    const wz = Math.round(WHEEL_CZ + Math.cos(a) * WHEEL_R);
    setBox(g, 40, wy - 1, wz - 1, 46, wy + 1, wz + 1, P_TIMBER_MID_ZY, 'timber');
    if (i % (coarse ? 6 : 8) === 0) {
      // Lifting wooden scoop paddles
      const py = Math.round(WHEEL_CY + Math.sin(a) * (WHEEL_R + 3));
      const pz = Math.round(WHEEL_CZ + Math.cos(a) * (WHEEL_R + 3));
      setBox(g, 40, py - 1, pz - 1, 46, py + 1, pz + 1, P_OAK_ZY, 'timber');
    }
  }
  // 8 radial oak spokes
  for (let s = 0; s < 8; s++) {
    const a = (s / 8) * Math.PI * 2;
    for (let r = 3; r <= WHEEL_R - 1; r++) {
      const sy = Math.round(WHEEL_CY + Math.sin(a) * r);
      const sz = Math.round(WHEEL_CZ + Math.cos(a) * r);
      setBox(g, 42, sy, sz, 44, sy, sz, P_TIMBER_DARK_ZY, 'timber');
    }
  }

  // 9b. Dry-carved wooden discharge chute & overhead irrigation aqueduct flume (ZERO water voxels)
  // Upper discharge box beside wheel feeding south flume
  sampleBrushBox(g, 38, 36, 94, 48, 42, 108, OAK_BRUSH, 'timber', coarse);
  clearBox(g, 40, 38, 95, 46, 43, 107);
  // Connecting trough from basin south rim to aqueduct flume
  sampleBrushBox(g, FLUME_X0, 32, FLUME_Z0, FLUME_X1, 38, FLUME_Z1, OAK_BRUSH, 'timber', coarse);
  // Carve dry hollow U-channel (ZERO water voxels)
  clearBox(g, FLUME_X0 + 2, 34, FLUME_Z0, FLUME_X1 - 2, 39, FLUME_Z1);
  // Oak trestle supports under aqueduct flume (grounded to Y = 0)
  for (const tz of [116, 130, 142]) {
    setStoneBox(g, FLUME_X0 - 1, 0, tz - 2, FLUME_X1 + 1, GROUND_Y, tz + 2, coarse);
    setBox(g, FLUME_X0, GROUND_Y, tz - 1, FLUME_X0 + 2, 32, tz + 1, P_TIMBER_DARK_ZY, 'timber');
    setBox(g, FLUME_X1 - 2, GROUND_Y, tz - 1, FLUME_X1, 32, tz + 1, P_TIMBER_DARK_ZY, 'timber');
    setBox(g, FLUME_X0 - 1, 24, tz - 1, FLUME_X1 + 1, 26, tz + 1, P_TIMBER_MID_XY, 'timber');
  }

  // 10. East Watchman's Hearth, Continuous Hollow-Flue Chimney & Firewood Lean-To
  // Stepped stone chimney stack rising from Y=0 to Y=170
  setStoneBox(g, CHIM_X0, GROUND_Y, CHIM_Z0, CHIM_X1, 68, CHIM_Z1, coarse);
  setStoneBox(g, CHIM_X0 + 1, 69, CHIM_Z0 + 2, CHIM_X1 - 2, 126, CHIM_Z1 - 2, coarse);
  setStoneBox(g, CHIM_X0 + 2, 127, CHIM_Z0 + 4, CHIM_X1 - 3, CHIM_TOP_Y - 4, CHIM_Z1 - 4, coarse);
  // Corbelled stone chimney crown rim (strictly perimeter only so flue remains open!)
  sampleBrushBox(g, CHIM_X0 + 1, CHIM_TOP_Y - 3, CHIM_Z0 + 3, CHIM_X1 - 2, CHIM_TOP_Y, CHIM_Z1 - 3, STONE_TRIM_BRUSH, 'ashlar', coarse);

  // Interior 1F stone hearth surround & firebox
  setStoneBox(g, 126, F1_FLOOR_Y, 74, 136, 38, 90, coarse);
  sampleBrushBox(g, 125, 38, 73, 135, 40, 91, TIMBER_DARK_BRUSH, 'timber', coarse);
  // Carve firebox opening on west side (facing 1F hall) & connect to vertical flue
  clearBox(g, 126, F1_FLOOR_Y + 1, 77, 144, 35, 87);
  // Glowing ember bed at firebox floor (leaves flue above completely clear)
  setBox(g, 131, F1_FLOOR_Y + 1, 79, 136, F1_FLOOR_Y + 2, 85, P_IRON, 'iron');
  setBox(g, 132, F1_FLOOR_Y + 2, 80, 135, F1_FLOOR_Y + 3, 84, 0xff7a2b, 'emissive_rune');

  // CRITICAL: Carve true continuous hollow vertical smoke flue from firebox to above chimney cap
  clearBox(g, FLUE_X0, F1_FLOOR_Y + 4, FLUE_Z0, FLUE_X1, CHIM_TOP_Y + 2, FLUE_Z1);

  // East firewood storage lean-to shelter (south of chimney, X: 135..152, Z: 96..118)
  setBox(g, 149, GROUND_Y, 97, 151, 44, 99, P_TIMBER_DARK_ZY, 'timber');
  setBox(g, 149, GROUND_Y, 115, 151, 44, 117, P_TIMBER_DARK_ZY, 'timber');
  for (let s = 0; s < 7; s++) {
    sampleBrushBox(g, 135 + s * 2, 50 - s, 95, 138 + s * 2, 51 - s, 119, SHINGLE_BRUSH, 'tile', coarse);
  }
  // Stacked firewood logs under lean-to
  sampleBrushBox(g, 136, GROUND_Y + 1, 99, 146, 30, 114, TIMBER_MID_BRUSH, 'timber', coarse);

  // 11. Walkable 2-Story Interior: Central King-Shaft, Gears, Grain Sacks & Oak Staircase
  // Central vertical oak king-shaft rising from 1F floor through 2F into turret
  sampleBrushBox(g, CX - 3, F1_FLOOR_Y + 1, CZ - 3, CX + 3, TURRET_TOP_Y - 4, CZ + 3, TIMBER_DARK_BRUSH, 'timber', coarse);
  // 1F horizontal bevel gear & bronze rim coupling to west drive-shaft
  sampleBrushBox(g, CX - 10, WHEEL_CY - 2, CZ - 10, CX + 10, WHEEL_CY + 2, CZ + 10, OAK_BRUSH, 'timber', coarse);
  setBox(g, CX - 11, WHEEL_CY - 1, CZ - 11, CX + 11, WHEEL_CY + 1, CZ + 11, P_BRASS, 'brass');
  // 2F crown gear drum
  sampleBrushBox(g, CX - 12, 102, CZ - 12, CX + 12, 108, CZ + 12, OAK_BRUSH, 'timber', coarse);
  setBox(g, CX - 13, 104, CZ - 13, CX + 13, 106, CZ + 13, P_BRASS, 'brass');

  // Walkable oak staircase ascending from 1F to 2F along north-east wall
  clearBox(g, 115, F2_FLOOR_Y, 48, 129, F2_FLOOR_Y + 5, 102);
  const stairSteps = 18;
  for (let s = 0; s < stairSteps; s++) {
    const sy = F1_FLOOR_Y + 1 + s * 3;
    const sz = 100 - s * 3;
    sampleBrushBox(g, 116, F1_FLOOR_Y + 1, sz - 2, 128, sy + 2, sz, OAK_BRUSH, 'timber', coarse);
    setBox(g, 115, sy + 2, sz - 2, 116, sy + 11, sz, P_TIMBER_DARK_ZY, 'timber');
  }

  // 1F grain sacks & wooden tool bench along north-west corner
  sampleBrushBox(g, 60, F1_FLOOR_Y + 1, 48, 78, F1_FLOOR_Y + 12, 58, OAK_BRUSH, 'timber', coarse);
  setBox(g, 62, F1_FLOOR_Y + 1, 62, 70, F1_FLOOR_Y + 11, 70, P_SACK_XY, 'fabric');
  setBox(g, 64, F1_FLOOR_Y + 1, 72, 72, F1_FLOOR_Y + 9, 80, P_SAIL_XY, 'fabric');

  return { g, glassPanes, clothParts };
}

function shiftBuffersY(handle, deltaY) {
  if (!handle?.object3D?.buffers) return;
  for (let bi = 0; bi < handle.object3D.buffers.length; bi++) {
    const buf = handle.object3D.buffers[bi];
    const pos = buf.positions;
    if (pos) {
      for (let i = 1; i < pos.length; i += 3) {
        pos[i] += deltaY;
      }
    }
    if (buf.bounds) {
      buf.bounds.min.y = +(buf.bounds.min.y + deltaY).toFixed(4);
      buf.bounds.max.y = +(buf.bounds.max.y + deltaY).toFixed(4);
    }
  }
  if (handle.bounds) {
    handle.bounds.min.y = +(handle.bounds.min.y + deltaY).toFixed(4);
    handle.bounds.max.y = +(handle.bounds.max.y + deltaY).toFixed(4);
  }
  handle.groundOffsetY = 0;
  if (handle.object3D) {
    handle.object3D.bounds = handle.bounds;
  }
}

export function build(id = entryId, ctx = {}) {
  const lodLevel = ctx?.lodLevel ?? 0;
  const { g, glassPanes, clothParts } = buildMillVoxels(lodLevel);
  ctx.inspectGrid?.(g, 'root');

  const kineticMetadata = Object.freeze({
    windSailRotor: Object.freeze({
      axis: 'z',
      pivot: Object.freeze([toWorldX(CX), toWorldY(HUB_Y), toWorldZ(HUB_Z)]),
      rpm: 6.5,
      bladeCount: 4,
      diameterMeters: 7.75,
    }),
    liftingWaterwheel: Object.freeze({
      axis: 'x',
      pivot: Object.freeze([toWorldX(43), toWorldY(46), toWorldZ(82)]),
      rpm: 4.0,
      diameterMeters: 2.75,
    }),
  });

  const handle = finish(id, g, ctx, {
    interiorMeta,
    interiorMode: 'walkable',
    shellSpec: spec,
    foundationMeta: {
      minY: ORIGIN_Y,
      groundY: 0,
      plinthHeightM: 1.125,
      deepFoundation: true,
    },
    groundOffsetY: 0,
    glassPanes,
    clothParts,
    kineticParts: [],
  });

  shiftBuffersY(handle, ORIGIN_Y);

  handle.spec = spec;
  handle.facadePlan = facadePlan;
  handle.interiorMeta = interiorMeta;
  handle.kineticParts = Object.freeze([]);
  handle.kineticMetadata = kineticMetadata;

  return handle;
}
