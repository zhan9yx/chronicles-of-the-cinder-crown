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

// Semantic materials (docs/architecture_research/semantic_material_table.json): 1-voxel per-voxel paint() sampling
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

const VS = 1 / 16;
const GRADE = 16;
const ORIGIN_Y = -1.0;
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
const HUB_Y = 166;
const HUB_Z = 126;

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

function pickStone(y, coarse) {
  if (coarse) return 0x757067;
  const band = Math.floor(y / 5) % 3;
  if (band === 0) return 0x5e5a52;
  if (band === 1) return 0x757067;
  return 0x868177;
}

function pickPlaster(y, coarse) {
  if (coarse) return 0xded2ba;
  return Math.floor(y / 14) % 2 === 0 ? 0xded2ba : 0xd7c9ae;
}

function pickShingle(y, coarse) {
  if (coarse) return 0xb68238;
  return Math.floor(y / 3) % 2 === 0 ? 0xb68238 : 0x9c6e2c;
}

const P_STONE = paint('ashlar', 0x757067); // dry_fieldstone_plinth
const P_PLASTER = paint('plaster', 0xded2ba); // lime_plaster_tower
const P_SHINGLE = paint('tile', 0xb68238); // golden_oak_shingle
const P_TIMBER = paint('timber', 0x734b2c); // half_timber_frame
const P_METAL = paint('metal', 0x2b2f36); // forged_iron

function setBox(g, x0, y0, z0, x1, y1, z1, color, key) {
  const ix0 = Math.max(0, Math.floor(Math.min(x0, x1)));
  const ix1 = Math.min(W - 1, Math.floor(Math.max(x0, x1)));
  const iy0 = Math.max(0, Math.floor(Math.min(y0, y1)));
  const iy1 = Math.min(H - 1, Math.floor(Math.max(y0, y1)));
  const iz0 = Math.max(0, Math.floor(Math.min(z0, z1)));
  const iz1 = Math.min(D - 1, Math.floor(Math.max(z0, z1)));
  const isFn = typeof color === 'function';
  for (let y = iy0; y <= iy1; y++) {
    for (let z = iz0; z <= iz1; z++) {
      for (let x = ix0; x <= ix1; x++) {
        g.set(x, y, z, isFn ? color(x, y, z) : color, key);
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
  const ix0 = Math.max(0, Math.floor(Math.min(x0, x1)));
  const ix1 = Math.min(W - 1, Math.floor(Math.max(x0, x1)));
  const iy0 = Math.max(0, Math.floor(Math.min(y0, y1)));
  const iy1 = Math.min(H - 1, Math.floor(Math.max(y0, y1)));
  const iz0 = Math.max(0, Math.floor(Math.min(z0, z1)));
  const iz1 = Math.min(D - 1, Math.floor(Math.max(z0, z1)));
  for (let y = iy0; y <= iy1; y++) {
    for (let z = iz0; z <= iz1; z++) {
      for (let x = ix0; x <= ix1; x++) {
        g.set(x, y, z, coarse ? pickStone(y, true) : P_STONE(x, y, z), undefined);
      }
    }
  }
}

function addWindow(g, face, plane, uCenter, vBottom, w, h, coarse, glassPanes) {
  const stamp = wallFrame(g, face, plane);
  const hw = Math.floor(w / 2);
  const u0 = uCenter - hw;
  const u1 = uCenter + hw;
  const v0 = vBottom;
  const v1 = vBottom + h;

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
  stamp(u0 - 2, v0 - 2, 0, u1 + 2, v0, 3, 0x8c877c, undefined);
  stamp(u0 - 2, v1, 0, u1 + 2, v1 + 2, 2, 0x583820, 'wood');
  // Timber jamb frame
  stamp(u0 - 1, v0, 0, u0, v1, 1, 0x583820, 'wood');
  stamp(u1, v0, 0, u1 + 1, v1, 1, 0x583820, 'wood');

  // Mullion crossbars
  if (!coarse) {
    stamp(uCenter, v0 + 1, -1, uCenter, v1 - 1, 0, 0x583820, 'wood');
    const vm = Math.floor((v0 + v1) / 2);
    stamp(u0 + 1, vm, -1, u1 - 1, vm, 0, 0x583820, 'wood');
  }

  // Forest-green open wooden shutters on both sides
  const shW = Math.max(4, Math.floor(w * 0.42));
  stamp(u0 - 1 - shW, v0 + 1, 1, u0 - 2, v1 - 1, 2, 0x385c48, 'wood');
  stamp(u1 + 2, v0 + 1, 1, u1 + 1 + shW, v1 - 1, 2, 0x385c48, 'wood');
  if (!coarse) {
    stamp(u0 - 1 - shW, v0 + 3, 2, u0 - 2, v0 + 4, 2, 0x2b2f36, 'metal');
    stamp(u1 + 2, v0 + 3, 2, u1 + 1 + shW, v0 + 4, 2, 0x2b2f36, 'metal');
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
  setBox(g, BASE_X0 - 2, 34, BASE_Z0 - 2, BASE_X1 + 2, 35, BASE_Z1 + 2, 0x8c877c, undefined);

  // Carve 1F interior hollow & lay flagstone floor
  clearBox(g, BASE_X0 + 4, F1_FLOOR_Y + 1, BASE_Z0 + 4, BASE_X1 - 4, 36, BASE_Z1 - 4);
  setBox(g, BASE_X0 + 4, F1_FLOOR_Y - 1, BASE_Z0 + 4, BASE_X1 - 4, F1_FLOOR_Y, BASE_Z1 - 4, 0x757067, undefined);

  // 3. 1F Plaster & Half-Timber Walls (Y: 36..74)
  for (let y = 36; y <= F2_FLOOR_Y; y++) {
    const pCol = pickPlaster(y, coarse);
    setBox(g, BASE_X0, y, BASE_Z0, BASE_X1, y, BASE_Z0 + 3, pCol, undefined);
    setBox(g, BASE_X0, y, BASE_Z1 - 3, BASE_X1, y, BASE_Z1, pCol, undefined);
    setBox(g, BASE_X0, y, BASE_Z0, BASE_X0 + 3, y, BASE_Z1, pCol, undefined);
    setBox(g, BASE_X1 - 3, y, BASE_Z0, BASE_X1, y, BASE_Z1, pCol, undefined);
  }

  // Corner stone quoins & proud 1F timber framing
  const corners = [
    [BASE_X0 - 1, BASE_Z0 - 1],
    [BASE_X1 - 3, BASE_Z0 - 1],
    [BASE_X0 - 1, BASE_Z1 - 3],
    [BASE_X1 - 3, BASE_Z1 - 3],
  ];
  for (const [cx, cz] of corners) {
    setBox(g, cx, 35, cz, cx + 4, F2_FLOOR_Y, cz + 4, 0x583820, 'wood');
    if (!coarse) {
      for (let y = 18; y <= 33; y += 4) {
        setBox(g, cx - 1, y, cz - 1, cx + 5, y + 1, cz + 5, 0x8c877c, undefined);
      }
    }
  }

  // Horizontal 1F girt beams & vertical half-timber studs
  for (const y of [36, 56, 72]) {
    setBox(g, BASE_X0 - 1, y, BASE_Z0 - 1, BASE_X1 + 1, y + 1, BASE_Z0, 0x583820, 'wood');
    setBox(g, BASE_X0 - 1, y, BASE_Z1, BASE_X1 + 1, y + 1, BASE_Z1 + 1, 0x583820, 'wood');
    setBox(g, BASE_X0 - 1, y, BASE_Z0 - 1, BASE_X0, y + 1, BASE_Z1 + 1, 0x583820, 'wood');
    setBox(g, BASE_X1, y, BASE_Z0 - 1, BASE_X1 + 1, y + 1, BASE_Z1 + 1, 0x583820, 'wood');
  }
  for (const x of [74, 114]) {
    setBox(g, x - 1, 36, BASE_Z0 - 1, x + 1, F2_FLOOR_Y, BASE_Z0, 0x583820, 'wood');
    setBox(g, x - 1, 36, BASE_Z1, x + 1, F2_FLOOR_Y, BASE_Z1 + 1, 0x583820, 'wood');
  }
  for (const z of [62, 102]) {
    setBox(g, BASE_X0 - 1, 36, z - 1, BASE_X0, F2_FLOOR_Y, z + 1, 0x583820, 'wood');
    setBox(g, BASE_X1, 36, z - 1, BASE_X1 + 1, F2_FLOOR_Y, z + 1, 0x583820, 'wood');
  }

  // Stepped stone buttresses on north & west walls
  const rearStamp = wallFrame(g, 'rear', BASE_Z0);
  const leftStamp = wallFrame(g, 'left', BASE_X0);
  steppedPier(rearStamp, { center: 64, base: GROUND_Y, spring: 44, half: 3, stone: 0x757067, trim: 0x8c877c });
  steppedPier(rearStamp, { center: 124, base: GROUND_Y, spring: 44, half: 3, stone: 0x757067, trim: 0x8c877c });
  steppedPier(leftStamp, { center: 52, base: GROUND_Y, spring: 44, half: 3, stone: 0x757067, trim: 0x8c877c });
  steppedPier(leftStamp, { center: 112, base: GROUND_Y, spring: 44, half: 3, stone: 0x757067, trim: 0x8c877c });

  // 4. 2F Cantilevered Jetty & Floor Slab (Y: 74..78)
  const J2_X0 = BASE_X0 - 2;
  const J2_X1 = BASE_X1 + 2;
  const J2_Z0 = BASE_Z0 - 2;
  const J2_Z1 = BASE_Z1 + 2;

  setBox(g, J2_X0, F2_FLOOR_Y, J2_Z0, J2_X1, F2_FLOOR_Y + 3, J2_Z1, 0x8c603a, 'wood');
  // Exterior jetty rim beam & carved corbel brackets
  setBox(g, J2_X0 - 1, F2_FLOOR_Y + 1, J2_Z0 - 1, J2_X1 + 1, F2_FLOOR_Y + 3, J2_Z0, 0x583820, 'wood');
  setBox(g, J2_X0 - 1, F2_FLOOR_Y + 1, J2_Z1, J2_X1 + 1, F2_FLOOR_Y + 3, J2_Z1 + 1, 0x583820, 'wood');
  setBox(g, J2_X0 - 1, F2_FLOOR_Y + 1, J2_Z0 - 1, J2_X0, F2_FLOOR_Y + 3, J2_Z1 + 1, 0x583820, 'wood');
  setBox(g, J2_X1, F2_FLOOR_Y + 1, J2_Z0 - 1, J2_X1 + 1, F2_FLOOR_Y + 3, J2_Z1 + 1, 0x583820, 'wood');

  const corbelStep = coarse ? 16 : 10;
  for (let x = BASE_X0 + 4; x <= BASE_X1 - 4; x += corbelStep) {
    setBox(g, x, F2_FLOOR_Y - 3, BASE_Z0 - 2, x + 2, F2_FLOOR_Y, BASE_Z0, 0x583820, 'wood');
    setBox(g, x, F2_FLOOR_Y - 3, BASE_Z1, x + 2, F2_FLOOR_Y, BASE_Z1 + 2, 0x583820, 'wood');
  }
  for (let z = BASE_Z0 + 4; z <= BASE_Z1 - 4; z += corbelStep) {
    setBox(g, BASE_X0 - 2, F2_FLOOR_Y - 3, z, BASE_X0, F2_FLOOR_Y, z + 2, 0x583820, 'wood');
    setBox(g, BASE_X1, F2_FLOOR_Y - 3, z, BASE_X1 + 2, F2_FLOOR_Y, z + 2, 0x583820, 'wood');
  }

  // 2F Plaster & Half-Timber Walls (Y: 78..128)
  for (let y = F2_FLOOR_Y + 4; y <= EAVES_Y; y++) {
    const pCol = pickPlaster(y, coarse);
    setBox(g, J2_X0, y, J2_Z0, J2_X1, y, J2_Z0 + 3, pCol, undefined);
    setBox(g, J2_X0, y, J2_Z1 - 3, J2_X1, y, J2_Z1, pCol, undefined);
    setBox(g, J2_X0, y, J2_Z0, J2_X0 + 3, y, J2_Z1, pCol, undefined);
    setBox(g, J2_X1 - 3, y, J2_Z0, J2_X1, y, J2_Z1, pCol, undefined);
  }

  // 2F proud timber posts & horizontal beams
  for (const y of [78, 102, 125]) {
    setBox(g, J2_X0 - 1, y, J2_Z0 - 1, J2_X1 + 1, y + 2, J2_Z0, 0x583820, 'wood');
    setBox(g, J2_X0 - 1, y, J2_Z1, J2_X1 + 1, y + 2, J2_Z1 + 1, 0x583820, 'wood');
    setBox(g, J2_X0 - 1, y, J2_Z0 - 1, J2_X0, y + 2, J2_Z1 + 1, 0x583820, 'wood');
    setBox(g, J2_X1, y, J2_Z0 - 1, J2_X1 + 1, y + 2, J2_Z1 + 1, 0x583820, 'wood');
  }
  for (const x of [J2_X0, 74, 94, 114, J2_X1 - 1]) {
    setBox(g, x - 1, 78, J2_Z0 - 1, x + 1, EAVES_Y, J2_Z0, 0x583820, 'wood');
    setBox(g, x - 1, 78, J2_Z1, x + 1, EAVES_Y, J2_Z1 + 1, 0x583820, 'wood');
  }
  for (const z of [J2_Z0, 62, 82, 102, J2_Z1 - 1]) {
    setBox(g, J2_X0 - 1, 78, z - 1, J2_X0, EAVES_Y, z + 1, 0x583820, 'wood');
    setBox(g, J2_X1, 78, z - 1, J2_X1 + 1, EAVES_Y, z + 1, 0x583820, 'wood');
  }

  // Diagonal X-bracing on 2F corner bays
  if (!coarse) {
    for (let i = 0; i <= 18; i += 2) {
      const y = 80 + i;
      setBox(g, J2_X0 + 2 + i, y, J2_Z1, J2_X0 + 3 + i, y + 1, J2_Z1 + 1, 0x583820, 'wood');
      setBox(g, J2_X1 - 3 - i, y, J2_Z1, J2_X1 - 2 - i, y + 1, J2_Z1 + 1, 0x583820, 'wood');
      setBox(g, J2_X0 + 2 + i, y, J2_Z0 - 1, J2_X0 + 3 + i, y + 1, J2_Z0, 0x583820, 'wood');
      setBox(g, J2_X1 - 3 - i, y, J2_Z0 - 1, J2_X1 - 2 - i, y + 1, J2_Z0, 0x583820, 'wood');
    }
  }

  // 5. South Arched Mill Entrance (wide unobstructed doorway >= 2.0m x 2.875m) & Porch Hood
  clearBox(g, CX - 16, F1_FLOOR_Y + 1, BASE_Z1 - 4, CX + 16, 66, BASE_Z1 + 3);
  archRing(wallFrame(g, 'front', BASE_Z1), { center: CX, spring: 50, radius: 16, thickness: 3, depth: 3, stone: 0x8c877c, joint: 0x5e5a52, key: 0xa47449 });
  setBox(g, CX - 18, F1_FLOOR_Y + 1, BASE_Z1, CX - 17, 56, BASE_Z1 + 2, 0x583820, 'wood');
  setBox(g, CX + 17, F1_FLOOR_Y + 1, BASE_Z1, CX + 18, 56, BASE_Z1 + 2, 0x583820, 'wood');

  // South stepped stone entrance stairs
  setStoneBox(g, CX - 20, GROUND_Y, BASE_Z1 + 1, CX + 20, F1_FLOOR_Y, BASE_Z1 + 9, coarse);
  setStoneBox(g, CX - 18, GROUND_Y, BASE_Z1 + 10, CX + 18, F1_FLOOR_Y - 2, BASE_Z1 + 14, coarse);
  setStoneBox(g, CX - 16, GROUND_Y, BASE_Z1 + 15, CX + 16, F1_FLOOR_Y - 4, BASE_Z1 + 18, coarse);

  // Timber entrance porch hood & knee braces (clear of doorway)
  for (let step = 0; step < 6; step++) {
    const ry = 69 + step;
    const rz1 = BASE_Z1 + 14 - step * 2;
    setBox(g, CX - 22, ry, BASE_Z1 + 1, CX + 22, ry, rz1, pickShingle(ry, coarse), undefined);
  }
  setBox(g, CX - 20, 67, BASE_Z1 + 11, CX - 18, 69, BASE_Z1 + 13, 0x583820, 'wood');
  setBox(g, CX + 18, 67, BASE_Z1 + 11, CX + 20, 69, BASE_Z1 + 13, 0x583820, 'wood');
  for (let k = 0; k < 10; k++) {
    setBox(g, CX - 20, 58 + k, BASE_Z1 + 1 + k, CX - 18, 59 + k, BASE_Z1 + 3 + k, 0x583820, 'wood');
    setBox(g, CX + 18, 58 + k, BASE_Z1 + 1 + k, CX + 20, 59 + k, BASE_Z1 + 3 + k, 0x583820, 'wood');
  }
  // Twin hanging iron lanterns flanking doorway
  for (const lx of [CX - 20, CX + 20]) {
    setBox(g, lx, 52, BASE_Z1 + 4, lx, 56, BASE_Z1 + 4, 0x2b2f36, 'metal');
    setBox(g, lx - 1, 47, BASE_Z1 + 3, lx + 1, 51, BASE_Z1 + 5, 0xffcc5c, 'glow');
    setBox(g, lx - 1, 51, BASE_Z1 + 3, lx + 1, 52, BASE_Z1 + 5, 0x2b2f36, 'metal');
    setBox(g, lx - 1, 46, BASE_Z1 + 3, lx + 1, 46, BASE_Z1 + 5, 0x2b2f36, 'metal');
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
  setBox(g, CX - 9, 80, J2_Z0 - 2, CX + 9, 82, J2_Z0 + 1, 0x583820, 'wood');
  setBox(g, CX - 9, 108, J2_Z0 - 2, CX + 9, 110, J2_Z0 + 1, 0x583820, 'wood');
  setBox(g, CX - 7, 83, J2_Z0, CX - 1, 107, J2_Z0 + 1, 0x8c603a, 'wood');
  setBox(g, CX + 1, 83, J2_Z0, CX + 7, 107, J2_Z0 + 1, 0x8c603a, 'wood');
  setBox(g, CX - 2, 114, J2_Z0 - 14, CX + 2, 118, J2_Z0 + 2, 0x583820, 'wood');
  setBox(g, CX - 1, 106, J2_Z0 - 11, CX + 1, 113, J2_Z0 - 9, 0x2b2f36, 'metal');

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
    const sCol = pickShingle(ry, coarse);
    setBox(g, rx0, ry, rz0, rx1, ry, rz0 + 3, sCol, undefined);
    setBox(g, rx0, ry, rz1 - 3, rx1, ry, rz1, sCol, undefined);
    setBox(g, rx0, ry, rz0, rx0 + 3, ry, rz1, sCol, undefined);
    setBox(g, rx1 - 3, ry, rz0, rx1, ry, rz1, sCol, undefined);
  }
  // 2F ceiling / turret floor deck
  setBox(g, BASE_X0 + 2, EAVES_Y - 1, BASE_Z0 + 2, BASE_X1 - 2, EAVES_Y + 1, BASE_Z1 - 2, 0x8c603a, 'wood');

  // Octagonal timber catwalk gallery (Y: 141..152)
  const catR = 39;
  for (let z = CZ - catR; z <= CZ + catR; z++) {
    for (let x = CX - catR; x <= CX + catR; x++) {
      const dx = Math.abs(x - CX);
      const dz = Math.abs(z - CZ);
      const oct = Math.max(dx, dz, Math.floor((dx + dz) * 0.72));
      if (oct >= 28 && oct <= catR) {
        g.set(x, 141, z, 0x8c603a, 'wood');
        g.set(x, 142, z, 0x8c603a, 'wood');
        if (oct === catR || oct === catR - 1) {
          g.set(x, 150, z, 0x583820, 'wood');
          g.set(x, 151, z, 0x583820, 'wood');
          if ((x + z) % (coarse ? 8 : 5) === 0) {
            for (let py = 143; py <= 149; py++) {
              g.set(x, py, z, 0x734b2c, 'wood');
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
    const col = isBand ? 0x583820 : (Math.floor(y / 4) % 2 === 0 ? 0x8c603a : 0x734b2c);
    for (let z = CZ - rOuter; z <= CZ + rOuter; z++) {
      for (let x = CX - rOuter; x <= CX + rOuter; x++) {
        const dx = Math.abs(x - CX);
        const dz = Math.abs(z - CZ);
        const oct = Math.max(dx, dz, Math.floor((dx + dz) * 0.72));
        if (oct <= rOuter && oct >= rInner) {
          g.set(x, y, z, col, isBand ? 'wood' : 'wood');
        }
      }
    }
  }

  // Conical golden-ochre shingled wind-cap dome (Y: 176..204)
  for (let y = TURRET_TOP_Y; y <= 204; y++) {
    const t = (y - TURRET_TOP_Y) / 28;
    const rOuter = Math.max(1, Math.round(31 * (1 - t * 0.96)));
    const rInner = Math.max(0, rOuter - 3);
    const sCol = pickShingle(y, coarse);
    for (let z = CZ - rOuter; z <= CZ + rOuter; z++) {
      for (let x = CX - rOuter; x <= CX + rOuter; x++) {
        const dx = Math.abs(x - CX);
        const dz = Math.abs(z - CZ);
        const oct = Math.max(dx, dz, Math.floor((dx + dz) * 0.72));
        if (oct <= rOuter && oct >= rInner) {
          g.set(x, y, z, sCol, undefined);
        }
      }
    }
  }

  // Forged-iron finial & weathervane atop dome (Y: 204..218)
  setBox(g, CX - 1, 204, CZ - 1, CX + 1, 218, CZ + 1, 0x2b2f36, 'metal');
  setBox(g, CX - 7, 213, CZ, CX + 7, 215, CZ, 0xc99c42, 'metal');
  setBox(g, CX, 213, CZ - 6, CX, 215, CZ + 6, 0xc99c42, 'metal');

  // North wooden tail-pole rudder brace (for turning the cap into the wind)
  for (let i = 0; i <= 34; i++) {
    const tz = CZ - 24 - i;
    const ty = 174 - Math.floor(i * 0.85);
    if (tz >= 8 && ty >= 120) {
      setBox(g, CX - 1, ty, tz, CX + 1, ty + 2, tz + 1, 0x583820, 'wood');
    }
  }
  // Cross brace struts on tail-pole
  for (const sgn of [-1, 1]) {
    for (let i = 0; i <= 20; i++) {
      const tx = CX + sgn * (2 + Math.floor(i * 0.75));
      const tz = CZ - 24 - i;
      const ty = 162 - Math.floor(i * 0.65);
      setBox(g, tx, ty, tz, tx + 1, ty + 1, tz + 1, 0x734b2c, 'wood');
    }
  }

  // 8. Monumental 4-Blade Timber & Canvas Windmill Sails (South Turret Front)
  // Forged-iron & oak wind-shaft protruding south from turret
  setBox(g, CX - 4, HUB_Y - 4, CZ + 16, CX + 4, HUB_Y + 4, HUB_Z + 4, 0x583820, 'wood');
  setBox(g, CX - 5, HUB_Y - 5, HUB_Z - 1, CX + 5, HUB_Y + 5, HUB_Z + 5, 0x2b2f36, 'metal');
  setBox(g, CX - 3, HUB_Y - 3, HUB_Z + 5, CX + 3, HUB_Y + 3, HUB_Z + 7, 0xc99c42, 'metal');

  const BLADE_LEN = 74;
  const SAIL_START = 14;
  const SAIL_WIDTH = 16;
  const latticeStep = coarse ? 12 : 8;

  // Top blade (+Y)
  setBox(g, CX - 1, HUB_Y + 4, HUB_Z, CX + 1, HUB_Y + BLADE_LEN, HUB_Z + 2, 0x583820, 'wood');
  setBox(g, CX + 2, HUB_Y + SAIL_START, HUB_Z + 1, CX + SAIL_WIDTH, HUB_Y + BLADE_LEN - 2, HUB_Z + 1, 0xf2ead9, undefined);
  setBox(g, CX + SAIL_WIDTH, HUB_Y + SAIL_START, HUB_Z, CX + SAIL_WIDTH + 1, HUB_Y + BLADE_LEN - 2, HUB_Z + 2, 0x734b2c, 'wood');
  for (let r = SAIL_START; r <= BLADE_LEN - 2; r += latticeStep) {
    setBox(g, CX - 2, HUB_Y + r, HUB_Z, CX + SAIL_WIDTH + 1, HUB_Y + r + 1, HUB_Z + 2, 0x734b2c, 'wood');
  }

  // Bottom blade (-Y, stops at Y = 92 = +4.75m, clear above porch & doorway)
  setBox(g, CX - 1, HUB_Y - BLADE_LEN, HUB_Z, CX + 1, HUB_Y - 4, HUB_Z + 2, 0x583820, 'wood');
  setBox(g, CX - SAIL_WIDTH, HUB_Y - BLADE_LEN + 2, HUB_Z + 1, CX - 2, HUB_Y - SAIL_START, HUB_Z + 1, 0xf2ead9, undefined);
  setBox(g, CX - SAIL_WIDTH - 1, HUB_Y - BLADE_LEN + 2, HUB_Z, CX - SAIL_WIDTH, HUB_Y - SAIL_START, HUB_Z + 2, 0x734b2c, 'wood');
  for (let r = SAIL_START; r <= BLADE_LEN - 2; r += latticeStep) {
    setBox(g, CX - SAIL_WIDTH - 1, HUB_Y - r - 1, HUB_Z, CX + 2, HUB_Y - r, HUB_Z + 2, 0x734b2c, 'wood');
  }

  // Right blade (+X)
  setBox(g, CX + 4, HUB_Y - 1, HUB_Z, CX + BLADE_LEN, HUB_Y + 1, HUB_Z + 2, 0x583820, 'wood');
  setBox(g, CX + SAIL_START, HUB_Y - SAIL_WIDTH, HUB_Z + 1, CX + BLADE_LEN - 2, HUB_Y - 2, HUB_Z + 1, 0xf2ead9, undefined);
  setBox(g, CX + SAIL_START, HUB_Y - SAIL_WIDTH - 1, HUB_Z, CX + BLADE_LEN - 2, HUB_Y - SAIL_WIDTH, HUB_Z + 2, 0x734b2c, 'wood');
  for (let r = SAIL_START; r <= BLADE_LEN - 2; r += latticeStep) {
    setBox(g, CX + r, HUB_Y - SAIL_WIDTH - 1, HUB_Z, CX + r + 1, HUB_Y + 2, HUB_Z + 2, 0x734b2c, 'wood');
  }

  // Left blade (-X)
  setBox(g, CX - BLADE_LEN, HUB_Y - 1, HUB_Z, CX - 4, HUB_Y + 1, HUB_Z + 2, 0x583820, 'wood');
  setBox(g, CX - BLADE_LEN + 2, HUB_Y + 2, HUB_Z + 1, CX - SAIL_START, HUB_Y + SAIL_WIDTH, HUB_Z + 1, 0xf2ead9, undefined);
  setBox(g, CX - BLADE_LEN + 2, HUB_Y + SAIL_WIDTH, HUB_Z, CX - SAIL_START, HUB_Y + SAIL_WIDTH + 1, HUB_Z + 2, 0x734b2c, 'wood');
  for (let r = SAIL_START; r <= BLADE_LEN - 2; r += latticeStep) {
    setBox(g, CX - r - 1, HUB_Y - 2, HUB_Z, CX - r, HUB_Y + SAIL_WIDTH + 1, HUB_Z + 2, 0x734b2c, 'wood');
  }

  // Wind-fluttering cloth pennants (strictly pin: 'top' or 'left')
  clothParts.push(
    {
      position: [toWorldX(CX + 9), toWorldY(HUB_Y + 44), toWorldZ(HUB_Z + 3)],
      rotation: [0, 0, 0],
      size: [0.85, 2.2],
      tint: 0xf2ead9,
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
  setBox(g, BASIN_X0 - 1, BASIN_RIM_Y, BASIN_Z0 - 1, BASIN_X1 + 1, BASIN_RIM_Y + 1, BASIN_Z1 + 1, 0x8c877c, undefined);
  // Carve dry interior cistern cavity completely empty (air only, ZERO water voxels)
  clearBox(g, BASIN_X0 + 3, BASIN_FLOOR_Y + 1, BASIN_Z0 + 3, BASIN_X1 - 3, BASIN_RIM_Y + 2, BASIN_Z1 - 3);
  // Carve deeper dry draw-well shaft in north half of cistern (still grounded stone walls & floor)
  clearBox(g, 20, 8, 60, 34, BASIN_FLOOR_Y, 74);
  setBox(g, 19, 6, 59, 35, 7, 75, 0x5e5a52, undefined);

  // Twin outer stone bearing piers for the lifting waterwheel
  setStoneBox(g, 32, GROUND_Y, 77, 38, 49, 87, coarse);
  setBox(g, 31, 49, 76, 39, 50, 88, 0x8c877c, undefined);

  // Horizontal oak drive-shaft connecting 1F gear train to west waterwheel
  const WHEEL_CY = 46;
  const WHEEL_CZ = 82;
  setBox(g, 34, WHEEL_CY - 2, WHEEL_CZ - 2, CX, WHEEL_CY + 2, WHEEL_CZ + 2, 0x583820, 'wood');
  setBox(g, 39, WHEEL_CY - 3, WHEEL_CZ - 3, 47, WHEEL_CY + 3, WHEEL_CZ + 3, 0x2b2f36, 'metal');

  // Spoked oak lifting waterwheel (X: 40..46, radius 22 vox = 1.375m, dry oak & iron)
  const WHEEL_R = 22;
  const wheelSteps = coarse ? 36 : 64;
  for (let i = 0; i < wheelSteps; i++) {
    const a = (i / wheelSteps) * Math.PI * 2;
    const wy = Math.round(WHEEL_CY + Math.sin(a) * WHEEL_R);
    const wz = Math.round(WHEEL_CZ + Math.cos(a) * WHEEL_R);
    setBox(g, 40, wy - 1, wz - 1, 46, wy + 1, wz + 1, 0x734b2c, 'wood');
    if (i % (coarse ? 6 : 8) === 0) {
      // Lifting wooden scoop paddles
      const py = Math.round(WHEEL_CY + Math.sin(a) * (WHEEL_R + 3));
      const pz = Math.round(WHEEL_CZ + Math.cos(a) * (WHEEL_R + 3));
      setBox(g, 40, py - 1, pz - 1, 46, py + 1, pz + 1, 0x8c603a, 'wood');
    }
  }
  // 8 radial oak spokes
  for (let s = 0; s < 8; s++) {
    const a = (s / 8) * Math.PI * 2;
    for (let r = 3; r <= WHEEL_R - 1; r++) {
      const sy = Math.round(WHEEL_CY + Math.sin(a) * r);
      const sz = Math.round(WHEEL_CZ + Math.cos(a) * r);
      setBox(g, 42, sy, sz, 44, sy, sz, 0x583820, 'wood');
    }
  }

  // 9b. Dry-carved wooden discharge chute & overhead irrigation aqueduct flume (ZERO water voxels)
  // Upper discharge box beside wheel feeding south flume
  setBox(g, 38, 36, 94, 48, 42, 108, 0x8c603a, 'wood');
  clearBox(g, 40, 38, 95, 46, 43, 107);
  // Connecting trough from basin south rim to aqueduct flume
  setBox(g, FLUME_X0, 32, FLUME_Z0, FLUME_X1, 38, FLUME_Z1, 0x8c603a, 'wood');
  // Carve dry hollow U-channel (ZERO water voxels)
  clearBox(g, FLUME_X0 + 2, 34, FLUME_Z0, FLUME_X1 - 2, 39, FLUME_Z1);
  // Oak trestle supports under aqueduct flume (grounded to Y = 0)
  for (const tz of [116, 130, 142]) {
    setStoneBox(g, FLUME_X0 - 1, 0, tz - 2, FLUME_X1 + 1, GROUND_Y, tz + 2, coarse);
    setBox(g, FLUME_X0, GROUND_Y, tz - 1, FLUME_X0 + 2, 32, tz + 1, 0x583820, 'wood');
    setBox(g, FLUME_X1 - 2, GROUND_Y, tz - 1, FLUME_X1, 32, tz + 1, 0x583820, 'wood');
    setBox(g, FLUME_X0 - 1, 24, tz - 1, FLUME_X1 + 1, 26, tz + 1, 0x734b2c, 'wood');
  }

  // 10. East Watchman's Hearth, Continuous Hollow-Flue Chimney & Firewood Lean-To
  // Stepped stone chimney stack rising from Y=0 to Y=170
  setStoneBox(g, CHIM_X0, GROUND_Y, CHIM_Z0, CHIM_X1, 68, CHIM_Z1, coarse);
  setStoneBox(g, CHIM_X0 + 1, 69, CHIM_Z0 + 2, CHIM_X1 - 2, 126, CHIM_Z1 - 2, coarse);
  setStoneBox(g, CHIM_X0 + 2, 127, CHIM_Z0 + 4, CHIM_X1 - 3, CHIM_TOP_Y - 4, CHIM_Z1 - 4, coarse);
  // Corbelled stone chimney crown rim (strictly perimeter only so flue remains open!)
  setBox(g, CHIM_X0 + 1, CHIM_TOP_Y - 3, CHIM_Z0 + 3, CHIM_X1 - 2, CHIM_TOP_Y, CHIM_Z1 - 3, 0x8c877c, undefined);

  // Interior 1F stone hearth surround & firebox
  setStoneBox(g, 126, F1_FLOOR_Y, 74, 136, 38, 90, coarse);
  setBox(g, 125, 38, 73, 135, 40, 91, 0x583820, 'wood');
  // Carve firebox opening on west side (facing 1F hall) & connect to vertical flue
  clearBox(g, 126, F1_FLOOR_Y + 1, 77, 144, 35, 87);
  // Glowing ember bed at firebox floor (leaves flue above completely clear)
  setBox(g, 131, F1_FLOOR_Y + 1, 79, 136, F1_FLOOR_Y + 2, 85, 0x2b2f36, 'metal');
  setBox(g, 132, F1_FLOOR_Y + 2, 80, 135, F1_FLOOR_Y + 3, 84, 0xff7a2b, 'glow');

  // CRITICAL: Carve true continuous hollow vertical smoke flue from firebox to above chimney cap
  clearBox(g, FLUE_X0, F1_FLOOR_Y + 4, FLUE_Z0, FLUE_X1, CHIM_TOP_Y + 2, FLUE_Z1);

  // East firewood storage lean-to shelter (south of chimney, X: 135..152, Z: 96..118)
  setBox(g, 149, GROUND_Y, 97, 151, 44, 99, 0x583820, 'wood');
  setBox(g, 149, GROUND_Y, 115, 151, 44, 117, 0x583820, 'wood');
  for (let s = 0; s < 7; s++) {
    setBox(g, 135 + s * 2, 50 - s, 95, 138 + s * 2, 51 - s, 119, pickShingle(50 - s, coarse), undefined);
  }
  // Stacked firewood logs under lean-to
  setBox(g, 136, GROUND_Y + 1, 99, 146, 30, 114, 0x734b2c, 'wood');

  // 11. Walkable 2-Story Interior: Central King-Shaft, Gears, Grain Sacks & Oak Staircase
  // Central vertical oak king-shaft rising from 1F floor through 2F into turret
  setBox(g, CX - 3, F1_FLOOR_Y + 1, CZ - 3, CX + 3, TURRET_TOP_Y - 4, CZ + 3, 0x583820, 'wood');
  // 1F horizontal bevel gear & bronze rim coupling to west drive-shaft
  setBox(g, CX - 10, WHEEL_CY - 2, CZ - 10, CX + 10, WHEEL_CY + 2, CZ + 10, 0x8c603a, 'wood');
  setBox(g, CX - 11, WHEEL_CY - 1, CZ - 11, CX + 11, WHEEL_CY + 1, CZ + 11, 0xc99c42, 'metal');
  // 2F crown gear drum
  setBox(g, CX - 12, 102, CZ - 12, CX + 12, 108, CZ + 12, 0x8c603a, 'wood');
  setBox(g, CX - 13, 104, CZ - 13, CX + 13, 106, CZ + 13, 0xc99c42, 'metal');

  // Walkable oak staircase ascending from 1F to 2F along north-east wall
  clearBox(g, 115, F2_FLOOR_Y, 48, 129, F2_FLOOR_Y + 5, 102);
  const stairSteps = 18;
  for (let s = 0; s < stairSteps; s++) {
    const sy = F1_FLOOR_Y + 1 + s * 3;
    const sz = 100 - s * 3;
    setBox(g, 116, F1_FLOOR_Y + 1, sz - 2, 128, sy + 2, sz, 0x8c603a, 'wood');
    setBox(g, 115, sy + 2, sz - 2, 116, sy + 11, sz, 0x583820, 'wood');
  }

  // 1F grain sacks & wooden tool bench along north-west corner
  setBox(g, 60, F1_FLOOR_Y + 1, 48, 78, F1_FLOOR_Y + 12, 58, 0x8c603a, 'wood');
  setBox(g, 62, F1_FLOOR_Y + 1, 62, 70, F1_FLOOR_Y + 11, 70, 0xd8ccb4, undefined);
  setBox(g, 64, F1_FLOOR_Y + 1, 72, 72, F1_FLOOR_Y + 9, 80, 0xf2ead9, undefined);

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

function _s2w6BaseBuild(id = entryId, ctx = {}) {
  const lodLevel = ctx?.lodLevel ?? 0;
  const { g, glassPanes, clothParts } = buildMillVoxels(lodLevel);
  ctx.inspectGrid?.(g, 'root');

  const kineticMetadata = Object.freeze({
    windSailRotor: Object.freeze({
      axis: 'z',
      pivot: Object.freeze([toWorldX(CX), toWorldY(HUB_Y), toWorldZ(HUB_Z)]),
      rpm: 6.5,
      bladeCount: 4,
      diameterMeters: 9.25,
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

// [s2w6-upgrade] Pure-data Wave 6 interface upgrade (zero geometry rewrite)
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0.25,"z":4.5313},"yaw":0},"contactLocal":{"position":{"x":0,"y":0.25,"z":3.6313},"yaw":0},"exitLocal":{"position":{"x":0,"y":0.25,"z":4.5313},"yaw":3.1416}},{"id":"sock_primary_work_station","kind":"station","approachLocal":{"position":{"x":-1.0303,"y":0.25,"z":0.1828},"yaw":3.1416},"contactLocal":{"position":{"x":-1.0303,"y":0.25,"z":-0.5672},"yaw":3.1416},"exitLocal":{"position":{"x":-1.0303,"y":0.25,"z":0.1828},"yaw":6.2832}},{"id":"sock_service_counter","kind":"counter","approachLocal":{"position":{"x":1.0303,"y":0.25,"z":1.0903},"yaw":3.1416},"contactLocal":{"position":{"x":1.0303,"y":0.25,"z":0.3403},"yaw":3.1416},"exitLocal":{"position":{"x":1.0303,"y":0.25,"z":1.0903},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":1.0303,"y":0.25,"z":0.0194},"yaw":3.1416},"contactLocal":{"position":{"x":1.0303,"y":0.25,"z":-0.6806},"yaw":3.1416},"exitLocal":{"position":{"x":1.0303,"y":0.25,"z":0.0194},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.65,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.65,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.65,"z":0.65},"yaw":3.1416}},{"id":"sock_basin_water_draw","kind":"water","approachLocal":{"position":{"x":0,"y":0.85,"z":3.4313},"yaw":3.1416},"contactLocal":{"position":{"x":0,"y":0.85,"z":2.5813},"yaw":3.1416},"exitLocal":{"position":{"x":0,"y":0.85,"z":3.4313},"yaw":6.2832}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0.25,3.6313]},{"id":"primary_work_station","kind":"station","socket":"sock_primary_work_station","at":[-1.0303,0.25,-0.5672],"domain":"cooking"},{"id":"service_counter","kind":"counter","socket":"sock_service_counter","at":[1.0303,0.25,0.3403]},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[1.0303,0.25,-0.6806],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.65,0]},{"id":"basin_water_draw","kind":"water","socket":"sock_basin_water_draw","at":[0,0.85,2.5813]}]});
export const kineticParts = Object.freeze([]);
const _S2W6_FLOORS = Object.freeze([0,1]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10.6126,15.8625,8.3626],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.0881,0.25,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-1.7898,0.25,0],"yaw":0,"sizeM":[0.93,3.95,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-2.0881,0.25,0],"yaw":0,"sizeM":[0.93,3.95,3.27],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.85,"points":[[0,0,-1.15],[0,3.75,1.15]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_common_room","floorId":0,"kind":"hall","x":-1.7898,"z":0,"hx":1.939,"hz":2.8738,"floorY":0.25,"ceiling":3.6},{"roomId":"f0_hearth_kitchen","floorId":0,"kind":"kitchen","x":1.979,"z":0,"hx":1.7498,"hz":2.8738,"floorY":0.25,"ceiling":3.6},{"roomId":"f1_guest_gallery","floorId":1,"kind":"storage","x":-1.7898,"z":0,"hx":1.939,"hz":2.8738,"floorY":4,"ceiling":3.25},{"roomId":"f1_keeper_quarters","floorId":1,"kind":"bedroom","x":1.979,"z":0,"hx":1.7498,"hz":2.8738,"floorY":4,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_common_room","to":"f0_hearth_kitchen","points":[[-0.8203,0.25,0],[1.1041,0.25,0]]},{"id":"door_plan_primary_f1","kind":"doorway","from":"f1_guest_gallery","to":"f1_keeper_quarters","points":[[-0.8203,4,0],[1.1041,4,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_common_room","to":"f1_guest_gallery"}],"targets":[{"id":"target_f0_common_room","kind":"room","at":[-1.7898,0.25,0]},{"id":"target_f0_hearth_kitchen","kind":"room","at":[1.979,0.25,0]},{"id":"target_f1_guest_gallery","kind":"room","at":[-1.7898,4,0]},{"id":"target_f1_keeper_quarters","kind":"room","at":[1.979,4,0]}],"parts":[{"id":"finish_trim","roomId":"f0_common_room"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.85,"points":[[0,0,-1.15],[0,3.75,1.15]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_common_room","floorId":0,"kind":"hall","x":-2.0881,"z":0,"hx":1.6407,"hz":2.8738,"floorY":0.25,"ceiling":3.6},{"roomId":"f0_hearth_kitchen","floorId":0,"kind":"kitchen","x":1.6807,"z":0,"hx":2.0482,"hz":2.8738,"floorY":0.25,"ceiling":3.6},{"roomId":"f1_guest_gallery","floorId":1,"kind":"storage","x":-2.0881,"z":0,"hx":1.6407,"hz":2.8738,"floorY":4,"ceiling":3.25},{"roomId":"f1_keeper_quarters","floorId":1,"kind":"bedroom","x":1.6807,"z":0,"hx":2.0482,"hz":2.8738,"floorY":4,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_common_room","to":"f0_hearth_kitchen","points":[[-1.2677,0.25,0],[0.6566,0.25,0]]},{"id":"door_plan_alt_f1","kind":"doorway","from":"f1_guest_gallery","to":"f1_keeper_quarters","points":[[-1.2677,4,0],[0.6566,4,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_common_room","to":"f1_guest_gallery"}],"targets":[{"id":"target_f0_common_room","kind":"room","at":[-2.0881,0.25,0]},{"id":"target_f0_hearth_kitchen","kind":"room","at":[1.6807,0.25,0]},{"id":"target_f1_guest_gallery","kind":"room","at":[-2.0881,4,0]},{"id":"target_f1_keeper_quarters","kind":"room","at":[1.6807,4,0]}],"parts":[{"id":"finish_trim","roomId":"f0_common_room"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};
export const fluidContainers = Object.freeze([{"id":"c10_frm_timber_water_windmill_basin","closedShell":true,"initialMass":0,"capacityL":240,"spillRimY":0.75,"allowedKinds":["water"],"ports":[{"id":"c10_frm_timber_water_windmill_basin_open_top","kind":"open_top","localPos":{"x":0,"y":0.75,"z":0},"normal":{"x":0,"y":1,"z":0},"radiusM":0.65}]}]);
export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = _s2w6BaseBuild(...args);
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
    const floors = Array.isArray(prevMeta.floors) && prevMeta.floors.length ? prevMeta.floors : _S2W6_FLOORS;
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors, roomKitStatus: 'enterable' });
    handle.roomKit = roomKit;
    handle.atomicSpec = atomicSpec;
    if (Array.isArray(handle.glassPanes) && handle.glassPanes.length) {
      handle.glassPanes = handle.glassPanes.map((gp) => {
        const pos = Array.isArray(gp.position) ? gp.position : (Array.isArray(gp.pos) ? gp.pos : [0, 1.5, 0]);
        const yaw = typeof gp.rotationY === 'number' ? gp.rotationY : (typeof gp.rotY === 'number' ? gp.rotY : 0);
        const rot = Array.isArray(gp.rotation) ? gp.rotation : (Array.isArray(gp.rot) ? gp.rot : [0, yaw, 0]);
        const sz = Array.isArray(gp.size) && gp.size.length === 2 ? gp.size : [gp.w ?? gp.width ?? 0.5, gp.h ?? gp.height ?? 0.7];
        const tint = typeof gp.tint === 'number' && Number.isFinite(gp.tint) ? gp.tint : (typeof gp.color === 'number' && Number.isFinite(gp.color) ? gp.color : 0x8ea4a8);
        return gp.opacity !== undefined ? { position: pos, rotation: rot, size: sz, tint, opacity: gp.opacity } : { position: pos, rotation: rot, size: sz, tint };
      });
    }
    if (Array.isArray(handle.clothParts) && handle.clothParts.length) {
      handle.clothParts = handle.clothParts.map((cp) => {
        const pos = Array.isArray(cp.position) ? cp.position : (Array.isArray(cp.pos) ? cp.pos : [0, 2.0, 0]);
        const yaw = typeof cp.rotationY === 'number' ? cp.rotationY : (typeof cp.rotY === 'number' ? cp.rotY : 0);
        const rot = Array.isArray(cp.rotation) ? cp.rotation : (Array.isArray(cp.rot) ? cp.rot : [0, yaw, 0]);
        const sz = Array.isArray(cp.size) && cp.size.length === 2 ? cp.size : [cp.w ?? cp.width ?? 0.45, cp.h ?? cp.height ?? 1.1];
        const tint = typeof cp.tint === 'number' && Number.isFinite(cp.tint) ? cp.tint : (typeof cp.color === 'number' && Number.isFinite(cp.color) ? cp.color : 0x8b3a2e);
        const out = { position: pos, rotation: rot, size: sz, tint };
        if (cp.pin === 'top' || cp.pin === 'left') out.pin = cp.pin;
        if (typeof cp.amplitude === 'number' && Number.isFinite(cp.amplitude)) out.amplitude = cp.amplitude;
        if (typeof cp.phase === 'number' && Number.isFinite(cp.phase)) out.phase = cp.phase;
        return out;
      });
    }
    handle.interactionSockets = interactionSockets;
    handle.furnishingMeta = Object.freeze({ ...(handle.furnishingMeta && typeof handle.furnishingMeta === 'object' ? handle.furnishingMeta : {}), interactionSockets });
    if (Array.isArray(handle.kineticParts) && handle.kineticParts.length) {
      const childNames = new Set((handle.object3D?.children ?? []).map((c) => c?.name).filter(Boolean));
      const validModes = new Set(['rotate', 'oscillate', 'clock', 'gear', 'actuator', 'wind']);
      const validK = handle.kineticParts.filter((p) => p && typeof p.node === 'string' && validModes.has(p.mode) && childNames.has(p.node));
      if (validK.length !== handle.kineticParts.length) {
        handle.kineticMetadata = handle.kineticMetadata ?? handle.kineticParts;
        handle.kineticParts = validK;
      }
    } else if (!Array.isArray(handle.kineticParts)) {
      handle.kineticParts = kineticParts;
    }
    handle.fluidContainers = fluidContainers;
    delete handle.waterLayout;
    delete handle.waterFeatures;
  }
  return handle;
}
export const buildVisual = build;
