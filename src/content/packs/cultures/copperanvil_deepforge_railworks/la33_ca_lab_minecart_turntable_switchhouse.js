/**
 * c4_ca_lab_minecart_turntable_switchhouse - 矿车转盘道岔调度室 (Deepforge Minecart Turntable Switchhouse)
 * LA33 Seat 5 standalone mastercraft module (pure-local, zero-conflict).
 *
 * Architectural highlights:
 * - Deep grounded Stratum-1..4 basalt & cast-iron plinth (minY = -1.0m) carrying a sunken
 *   octagonal cast-iron & riveted-brass minecart turntable pit, rotating girder bridge, 4-way
 *   steel rail approaches, and a docked riveted iron ore minecart
 * - Dry-carved basalt & riveted-copper turntable drainage sump & steam-locomotive refill trough
 *   on the east rail apron (strictly zero baked water voxels; registered in spec.waterBasin and
 *   interiorMeta.waterBasins)
 * - Two-story banded basalt ashlar switchhouse lodge with stepped bastion buttresses on all 4
 *   facades, riveted cast-iron & copper structural bands, a corbelled south arch portal
 *   (2.0m x 2.875m clear entry), and an overhanging cantilevered 2F signal observation cabin
 *   wrapped in panoramic mullioned amber-glazed signal windows
 * - Steep dark-slate & verdigris-copper pitched roof crowned by an east-wing red-copper kerosene
 *   signal lantern tower and steel semaphore arm gantry
 * - Walkable 2-story interior featuring the 1F switchman duty desk & staircase, 2F multi-track
 *   steel throw-lever bank, and a northwest duty coal-stove hearth with a true continuous hollow
 *   vertical basalt-and-iron chimney flue exiting through the rooftop smokestack
 * - Strict zero-error LOD0/LOD1 Y-shift, empty kineticParts (motion specs in kineticMetadata),
 *   and 4 railway signal pennants (clothParts strictly pin: 'top' or 'left')
 */

// Semantic materials (docs/architecture_research/semantic_material_table.json): ashlar, tile, timber, metal (1-voxel paint())
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

const VS = 1 / 16;
const GRADE = 16;
const ORIGIN_Y = -1.0;
const GROUND_Y = 16;

const W = 192;
const H = 196;
const D = 184;

const CX = 96;
const CZ = 92;

const DECK_Y = 22;
const F2_FLOOR_Y = 72;
const WALL_EAVES_Y = 114;

// Rear Two-Story Switchhouse Lodge (X: 24..164, Z: 20..102)
const SH_X0 = 24;
const SH_X1 = 164;
const SH_Z0 = 20;
const SH_Z1 = 102;
const SH_CX = 94;

// Front Octagonal Cast-Iron Minecart Turntable Pit (center X: 96, Z: 140, radius 32)
const TT_CX = 96;
const TT_CZ = 140;
const TT_R = 32;
const TT_PIT_FLOOR_Y = 15;

// East Rail Apron Dry-Carved Drainage Sump & Steam Locomotive Refill Trough (ZERO baked water voxels)
const BASIN_X0 = 142;
const BASIN_X1 = 172;
const BASIN_Z0 = 114;
const BASIN_Z1 = 152;
const BASIN_FLOOR_Y = 15;
const BASIN_RIM_Y = 23;

// Northwest Duty Coal-Stove Hearth & Continuous Hollow Vertical Smokestack Flue
const CHIM_X0 = 32;
const CHIM_X1 = 48;
const CHIM_Z0 = 14;
const CHIM_Z1 = 28;
const CHIM_TOP_Y = 174;
const FLUE_X0 = 37;
const FLUE_X1 = 43;
const FLUE_Z0 = 18;
const FLUE_Z1 = 24;

// East-Wing Red-Copper Kerosene Signal Lantern Tower (X: 130..162, Z: 68..100, top Y = 186)
const SIG_CX = 146;
const SIG_CZ = 84;
const SIG_BASE_Y = 114;
const SIG_TOP_Y = 186;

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
  id: 'switchhouse_turntable_sump_and_refill_trough',
  kind: 'turntable_pit_drainage_sump_and_locomotive_trough',
  dryCarved: true,
  floorY: toWorldY(BASIN_FLOOR_Y),
  rimY: toWorldY(BASIN_RIM_Y),
  waterLevelY: toWorldY(BASIN_RIM_Y - 2),
  bounds: Object.freeze({
    minX: toWorldX(BASIN_X0 + 3),
    maxX: toWorldX(BASIN_X1 - 3),
    minY: toWorldY(BASIN_FLOOR_Y),
    maxY: toWorldY(BASIN_RIM_Y),
    minZ: toWorldZ(BASIN_Z0 + 3),
    maxZ: toWorldZ(BASIN_Z1 - 3),
  }),
  inlet: Object.freeze({
    x: toWorldX(BASIN_X0 + 2),
    y: toWorldY(BASIN_FLOOR_Y + 2),
    z: toWorldZ(134),
    source: 'turntable_pit_cast_iron_drain_culvert',
  }),
  outlet: Object.freeze({
    x: toWorldX(BASIN_X1 - 2),
    y: toWorldY(BASIN_FLOOR_Y + 1),
    z: toWorldZ(148),
    target: 'deepvein_mine_gallery_runoff_gutter',
  }),
});

const COAL_STOVE_HEARTH_SPEC = Object.freeze({
  id: 'switchhouse_duty_coal_stove_hearth',
  kind: 'cast_iron_duty_coal_stove_with_rooftop_smokestack',
  room: 'switchhouse_ground_toolroom',
  firebox: Object.freeze({
    minX: toWorldX(FLUE_X0),
    maxX: toWorldX(FLUE_X1),
    minY: toWorldY(DECK_Y + 4),
    maxY: toWorldY(DECK_Y + 20),
    minZ: toWorldZ(FLUE_Z0),
    maxZ: toWorldZ(FLUE_Z1 + 4),
  }),
  flue: Object.freeze({
    continuousHollow: true,
    minX: toWorldX(FLUE_X0),
    maxX: toWorldX(FLUE_X1),
    minZ: toWorldZ(FLUE_Z0),
    maxZ: toWorldZ(FLUE_Z1),
    baseY: toWorldY(DECK_Y + 8),
    exitY: toWorldY(CHIM_TOP_Y),
    exhaustWorld: Object.freeze([toWorldX(40), toWorldY(CHIM_TOP_Y + 1), toWorldZ(21)]),
  }),
});

export const entryId = 'c4_ca_lab_minecart_turntable_switchhouse';

export const spec = Object.freeze({
  id: entryId,
  name: '矿车转盘道岔调度室',
  nameEn: 'Deepforge Minecart Turntable Switchhouse',
  category: 'buildings_civic',
  buildingRole: 'minecart_turntable_switchhouse',
  polityId: 'commonwealth_copperanvil',
  lore: '铜砧深炉轨工修筑于深脉矿轨交汇处的玄武岩与铆铜调度站，前坪嵌有铸铁八角矿车转盘坑与多向钢轨，二层悬挑信号楼内设六联扳道拉杆台，屋顶东翼矗立红铜煤油信号灯塔。',
  voxelSizeMeters: VS,
  grade: GRADE,
  stories: 2,
  storyHeightsMeters: Object.freeze([3.125, 2.625]),
  doorClearWidthM: 2.0,
  doorClearHeightM: 2.875,
  footprintMeters: Object.freeze({ width: 10.5, depth: 10.25 }),
  waterBasin: WATER_BASIN_SPEC,
  palette: Object.freeze({
    basaltDeep: 0x1e242d,
    basaltMid: 0x2f3744,
    basaltLight: 0x475263,
    ashlarWarm: 0x5d6470,
    slateRoof: 0x293240,
    slateDark: 0x1d2430,
    verdigrisRoof: 0x115e59,
    verdigrisTrim: 0x0f766e,
    darkIron: 0x23272e,
    castIron: 0x3b424d,
    steelBright: 0x94a3b8,
    copperBand: 0xb45309,
    copperDark: 0x853a08,
    brassRiveted: 0xd99b26,
    brassBright: 0xfacc15,
    darkOak: 0x452c1b,
    carvedOak: 0x6b462b,
    slagEmber: 0xf97316,
    moltenCore: 0xfef08a,
    amberLens: 0xf59e0b,
    emberCrimson: 0xb91c1c,
  }),
});

export const facadePlan = Object.freeze({
  a: SH_X0,
  b: SH_X1,
  c: SH_Z0,
  d: SH_Z1,
  grade: GRADE,
  plate: WALL_EAVES_Y,
  style: 'copperanvil_deepforge_turntable_switchhouse',
  primaryEntrance: 'south',
  facades: Object.freeze({
    south: Object.freeze({
      features: Object.freeze([
        'sunken_octagonal_cast_iron_minecart_turntable_pit_and_docked_ore_cart',
        'corbelled_basalt_arch_switchman_portal_with_brass_keystone',
        'overhanging_2f_cantilevered_signal_cabin_with_panoramic_amber_windows',
        'east_wing_red_copper_kerosene_signal_lantern_tower_and_semaphore_gantry',
      ]),
    }),
    north: Object.freeze({
      features: Object.freeze([
        'northwest_duty_coal_stove_basalt_chimney_and_rooftop_iron_smokestack',
        'stepped_basalt_bastion_buttresses_and_riveted_copper_belt_bands',
        'cantilevered_2f_signal_observation_windows_and_corbel_brackets',
        'verdigris_copper_and_slate_steep_pitched_roof',
      ]),
    }),
    west: Object.freeze({
      features: Object.freeze([
        'two_story_basalt_and_riveted_copper_gable_end_with_stepped_buttresses',
        'overhanging_2f_timber_and_copper_signal_bay_windows',
        'converging_west_steel_minecart_spur_rail_apron',
        'crimson_and_amber_railway_warning_pennant',
      ]),
    }),
    east: Object.freeze({
      features: Object.freeze([
        'east_wing_red_copper_kerosene_signal_lantern_tower_and_semaphore_arm',
        'dry_carved_basalt_turntable_drainage_sump_and_locomotive_refill_trough',
        'stepped_basalt_buttresses_and_overhanging_2f_signal_windows',
        'converging_east_steel_minecart_spur_rail_apron',
      ]),
    }),
  }),
});

export const interiorMeta = Object.freeze({
  walkable: true,
  stories: 2,
  storyHeightsMeters: Object.freeze([3.125, 2.625]),
  plan: Object.freeze({
    entryDoor: Object.freeze({
      face: 'south',
      centerX: toWorldX(SH_CX),
      floorY: toWorldY(DECK_Y),
      clearWidthM: 2.0,
      clearHeightM: 2.875,
    }),
    staircase: Object.freeze({
      fromFloor: 1,
      toFloor: 2,
      minX: toWorldX(32),
      maxX: toWorldX(46),
      minZ: toWorldZ(40),
      maxZ: toWorldZ(88),
      riseMeters: 3.125,
    }),
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'switchhouse_ground_toolroom',
      name: '一层道岔检修与扳道长值班室',
      floor: 1,
      bounds: Object.freeze({
        minX: toWorldX(SH_X0 + 6),
        maxX: toWorldX(SH_X1 - 6),
        minY: toWorldY(DECK_Y),
        maxY: toWorldY(F2_FLOOR_Y),
        minZ: toWorldZ(SH_Z0 + 6),
        maxZ: toWorldZ(SH_Z1 - 6),
      }),
    }),
    Object.freeze({
      id: 'elevated_signal_lever_cabin',
      name: '二层高架悬挑扳道信号楼',
      floor: 2,
      bounds: Object.freeze({
        minX: toWorldX(SH_X0 + 2),
        maxX: toWorldX(SH_X1 - 2),
        minY: toWorldY(F2_FLOOR_Y),
        maxY: toWorldY(WALL_EAVES_Y),
        minZ: toWorldZ(SH_Z0 + 2),
        maxZ: toWorldZ(SH_Z1 + 4),
      }),
    }),
  ]),
  waterBasins: Object.freeze([WATER_BASIN_SPEC]),
  facilities: Object.freeze({
    hearths: Object.freeze([COAL_STOVE_HEARTH_SPEC]),
    switchLeverBank: Object.freeze({
      id: 'six_lever_deepforge_interlocking_frame',
      floor: 2,
      leverCount: 6,
      position: Object.freeze([toWorldX(SH_CX), toWorldY(F2_FLOOR_Y + 12), toWorldZ(SH_Z1 - 6)]),
    }),
    turntablePit: Object.freeze({
      id: 'octagonal_cast_iron_minecart_turntable',
      center: Object.freeze([toWorldX(TT_CX), toWorldY(DECK_Y), toWorldZ(TT_CZ)]),
      radiusMeters: +(TT_R * VS).toFixed(4),
      dockedMinecart: true,
    }),
  }),
});

const KINETIC_METADATA = Object.freeze([
  Object.freeze({
    id: 'octagonal_turntable_bridge_deck',
    kind: 'minecart_turntable_bridge',
    mode: 'rotate',
    axis: 'y',
    pivot: Object.freeze([toWorldX(TT_CX), toWorldY(DECK_Y - 2), toWorldZ(TT_CZ)]),
    stepAngleDeg: 45,
    angularVelocityRadPerSec: 0.25,
  }),
  Object.freeze({
    id: 'turntable_brass_pinion_gear',
    kind: 'bevel_drive_gear',
    mode: 'rotate',
    axis: 'y',
    pivot: Object.freeze([toWorldX(TT_CX + 26), toWorldY(DECK_Y - 1), toWorldZ(TT_CZ - 16)]),
    angularVelocityRadPerSec: 1.2,
  }),
  Object.freeze({
    id: 'east_tower_semaphore_arm',
    kind: 'railway_semaphore_blade',
    mode: 'oscillate',
    axis: 'z',
    pivot: Object.freeze([toWorldX(SIG_CX + 16), toWorldY(164), toWorldZ(SIG_CZ)]),
    angularAmplitudeRad: 0.785,
    periodSec: 8.0,
  }),
  Object.freeze({
    id: 'signal_cabin_interlocking_levers',
    kind: 'manual_switch_lever_bank',
    mode: 'step_toggle',
    axis: 'x',
    pivot: Object.freeze([toWorldX(SH_CX), toWorldY(F2_FLOOR_Y + 6), toWorldZ(SH_Z1 - 6)]),
    throwAngleRad: 0.65,
  }),
]);

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

const PAINT_BASALT = paint('ashlar', 0x475263);
const PAINT_ROOF_SLATE = paint('tile', 0x293240);
const PAINT_ROOF_VERDIGRIS = paint('tile', 0x115e59);

function setBox(g, x0, y0, z0, x1, y1, z1, hex, mat) {
  const ax = clamp(Math.floor(x0), 0, g.dimX - 1);
  const bx = clamp(Math.floor(x1), 0, g.dimX - 1);
  const ay = clamp(Math.floor(y0), 0, g.dimY - 1);
  const by = clamp(Math.floor(y1), 0, g.dimY - 1);
  const az = clamp(Math.floor(z0), 0, g.dimZ - 1);
  const bz = clamp(Math.floor(z1), 0, g.dimZ - 1);
  const isFn = typeof hex === 'function';
  for (let y = ay; y <= by; y++) {
    for (let z = az; z <= bz; z++) {
      for (let x = ax; x <= bx; x++) {
        g.set(x, y, z, isFn ? hex(x, y, z) : hex, mat);
      }
    }
  }
}

function clearBox(g, x0, y0, z0, x1, y1, z1) {
  const ax = clamp(Math.floor(x0), 0, g.dimX - 1);
  const bx = clamp(Math.floor(x1), 0, g.dimX - 1);
  const ay = clamp(Math.floor(y0), 0, g.dimY - 1);
  const by = clamp(Math.floor(y1), 0, g.dimY - 1);
  const az = clamp(Math.floor(z0), 0, g.dimZ - 1);
  const bz = clamp(Math.floor(z1), 0, g.dimZ - 1);
  for (let y = ay; y <= by; y++) {
    for (let z = az; z <= bz; z++) {
      for (let x = ax; x <= bx; x++) {
        g.clear(x, y, z);
      }
    }
  }
}

function pickBasalt(y, x, z, coarse) {
  if (coarse) return (y >> 3) & 1 ? 0x2f3744 : 0x475263;
  return PAINT_BASALT(x, y, z);
}

function setBandedBasalt(g, x0, y0, z0, x1, y1, z1, coarse) {
  const ax = clamp(Math.floor(x0), 0, g.dimX - 1);
  const bx = clamp(Math.floor(x1), 0, g.dimX - 1);
  const ay = clamp(Math.floor(y0), 0, g.dimY - 1);
  const by = clamp(Math.floor(y1), 0, g.dimY - 1);
  const az = clamp(Math.floor(z0), 0, g.dimZ - 1);
  const bz = clamp(Math.floor(z1), 0, g.dimZ - 1);
  for (let y = ay; y <= by; y++) {
    for (let z = az; z <= bz; z++) {
      for (let x = ax; x <= bx; x++) {
        g.set(x, y, z, pickBasalt(y, x, z, coarse), undefined);
      }
    }
  }
}

function pickRoof(step, coarse) {
  if (coarse) return 0x293240;
  return step % 4 === 0 ? PAINT_ROOF_VERDIGRIS : PAINT_ROOF_SLATE;
}

function addSignalWindow(g, face, plane, uCenter, yBot, w, h, coarse, glassPanes) {
  const halfW = Math.floor(w / 2);
  const u0 = uCenter - halfW;
  const u1 = uCenter + halfW;
  const yTop = yBot + h;
  const wallDepth = 7;

  if (face === 'front') {
    clearBox(g, u0, yBot, plane - wallDepth, u1, yTop, plane + 1);
    setBox(g, u0 - 2, yBot - 2, plane - 1, u1 + 2, yBot - 1, plane + 2, 0xb45309, 'metal');
    setBox(g, u0 - 2, yTop + 1, plane - 1, u1 + 2, yTop + 2, plane + 2, 0xb45309, 'metal');
    setBox(g, u0 - 2, yBot, plane, u0 - 1, yTop, plane + 1, 0x23272e, 'metal');
    setBox(g, u1 + 1, yBot, plane, u1 + 2, yTop, plane + 1, 0x23272e, 'metal');
    if (!coarse) {
      setBox(g, uCenter, yBot, plane - 1, uCenter, yTop, plane, 0xd99b26, 'metal');
      setBox(g, u0, yBot + Math.floor(h * 0.5), plane - 1, u1, yBot + Math.floor(h * 0.5), plane, 0xd99b26, 'metal');
    }
  } else if (face === 'rear') {
    clearBox(g, u0, yBot, plane - 1, u1, yTop, plane + wallDepth);
    setBox(g, u0 - 2, yBot - 2, plane - 2, u1 + 2, yBot - 1, plane + 1, 0xb45309, 'metal');
    setBox(g, u0 - 2, yTop + 1, plane - 2, u1 + 2, yTop + 2, plane + 1, 0xb45309, 'metal');
    setBox(g, u0 - 2, yBot, plane - 1, u0 - 1, yTop, plane, 0x23272e, 'metal');
    setBox(g, u1 + 1, yBot, plane - 1, u1 + 2, yTop, plane, 0x23272e, 'metal');
    if (!coarse) {
      setBox(g, uCenter, yBot, plane, uCenter, yTop, plane + 1, 0xd99b26, 'metal');
      setBox(g, u0, yBot + Math.floor(h * 0.5), plane, u1, yBot + Math.floor(h * 0.5), plane + 1, 0xd99b26, 'metal');
    }
  } else if (face === 'left') {
    clearBox(g, plane - 1, yBot, u0, plane + wallDepth, yTop, u1);
    setBox(g, plane - 2, yBot - 2, u0 - 2, plane + 1, yBot - 1, u1 + 2, 0xb45309, 'metal');
    setBox(g, plane - 2, yTop + 1, u0 - 2, plane + 1, yTop + 2, u1 + 2, 0xb45309, 'metal');
    setBox(g, plane - 1, yBot, u0 - 2, plane, yTop, u0 - 1, 0x23272e, 'metal');
    setBox(g, plane - 1, yBot, u1 + 1, plane, yTop, u1 + 2, 0x23272e, 'metal');
    if (!coarse) {
      setBox(g, plane, yBot, uCenter, plane + 1, yTop, uCenter, 0xd99b26, 'metal');
      setBox(g, plane, yBot + Math.floor(h * 0.5), u0, plane + 1, yBot + Math.floor(h * 0.5), u1, 0xd99b26, 'metal');
    }
  } else if (face === 'right') {
    clearBox(g, plane - wallDepth, yBot, u0, plane + 1, yTop, u1);
    setBox(g, plane - 1, yBot - 2, u0 - 2, plane + 2, yBot - 1, u1 + 2, 0xb45309, 'metal');
    setBox(g, plane - 1, yTop + 1, u0 - 2, plane + 2, yTop + 2, u1 + 2, 0xb45309, 'metal');
    setBox(g, plane, yBot, u0 - 2, plane + 1, yTop, u0 - 1, 0x23272e, 'metal');
    setBox(g, plane, yBot, u1 + 1, plane + 1, yTop, u1 + 2, 0x23272e, 'metal');
    if (!coarse) {
      setBox(g, plane - 1, yBot, uCenter, plane, yTop, uCenter, 0xd99b26, 'metal');
      setBox(g, plane - 1, yBot + Math.floor(h * 0.5), u0, plane, yBot + Math.floor(h * 0.5), u1, 0xd99b26, 'metal');
    }
  }

  const paneW = +(w * VS).toFixed(4);
  const paneH = +(h * VS).toFixed(4);
  const cy = toWorldY(yBot + h * 0.5);
  if (face === 'front') {
    glassPanes.push({
      position: [toWorldX(uCenter), cy, toWorldZ(plane - 1.5)],
      rotation: [0, 0, 0],
      size: [paneW, paneH],
      tint: 0xf59e0b,
    });
  } else if (face === 'rear') {
    glassPanes.push({
      position: [toWorldX(uCenter), cy, toWorldZ(plane + 1.5)],
      rotation: [0, Math.PI, 0],
      size: [paneW, paneH],
      tint: 0xf59e0b,
    });
  } else if (face === 'right') {
    glassPanes.push({
      position: [toWorldX(plane - 1.5), cy, toWorldZ(uCenter)],
      rotation: [0, Math.PI / 2, 0],
      size: [paneW, paneH],
      tint: 0xf59e0b,
    });
  } else {
    glassPanes.push({
      position: [toWorldX(plane + 1.5), cy, toWorldZ(uCenter)],
      rotation: [0, -Math.PI / 2, 0],
      size: [paneW, paneH],
      tint: 0xf59e0b,
    });
  }
}

function buildSwitchhouseVoxels(lodLevel) {
  const coarse = lodLevel >= 1;
  const g = grid(W, H, D, VS);
  const glassPanes = [];
  const clothParts = [];

  // 1. Deep Grounded Basalt Plinth (Y: 0..16 = -1.0m..0.0m) & Rail Apron Deck (Y: 16..22)
  setBox(g, 12, 0, 12, 180, GROUND_Y, 176, 0x1e242d, undefined);
  setBox(g, 16, GROUND_Y, 16, 176, DECK_Y - 1, 172, 0x2f3744, undefined);
  setBox(g, 18, DECK_Y - 1, 18, 174, DECK_Y, 170, 0x475263, undefined);

  // 2. Front Octagonal Cast-Iron Minecart Turntable Pit, Bridge Girder, 4-Way Steel Rails & Docked Ore Cart
  for (let z = TT_CZ - TT_R - 2; z <= TT_CZ + TT_R + 2; z++) {
    for (let x = TT_CX - TT_R - 2; x <= TT_CX + TT_R + 2; x++) {
      const dx = Math.abs(x - TT_CX);
      const dz = Math.abs(z - TT_CZ);
      const oct = Math.max(dx, dz, Math.floor((dx + dz) * 0.72));
      if (oct <= TT_R - 2) {
        clearBox(g, x, TT_PIT_FLOOR_Y + 1, z, x, DECK_Y + 2, z);
        g.set(x, TT_PIT_FLOOR_Y, z, 0x23272e, 'metal');
      } else if (oct <= TT_R + 1) {
        // Riveted brass & cast-iron octagonal pit gear ring lip
        g.set(x, DECK_Y, z, (x + z) % 4 === 0 ? 0xd99b26 : 0x3b424d, 'metal');
      }
    }
  }
  // Central cast-iron pivot drum inside pit
  setBox(g, TT_CX - 6, TT_PIT_FLOOR_Y + 1, TT_CZ - 6, TT_CX + 6, DECK_Y - 1, TT_CZ + 6, 0x3b424d, 'metal');
  setBox(g, TT_CX - 4, DECK_Y - 1, TT_CZ - 4, TT_CX + 4, DECK_Y, TT_CZ + 4, 0xd99b26, 'metal');
  // Rotating cast-iron & copper turntable bridge girder (oriented East-West across pit)
  setBox(g, TT_CX - TT_R + 2, DECK_Y - 2, TT_CZ - 8, TT_CX + TT_R - 2, DECK_Y, TT_CZ + 8, 0x3b424d, 'metal');
  setBox(g, TT_CX - TT_R + 2, DECK_Y, TT_CZ - 9, TT_CX + TT_R - 2, DECK_Y + 2, TT_CZ - 8, 0xb45309, 'metal');
  setBox(g, TT_CX - TT_R + 2, DECK_Y, TT_CZ + 8, TT_CX + TT_R - 2, DECK_Y + 2, TT_CZ + 9, 0xb45309, 'metal');
  // 4-Way Converging Steel Minecart Rails & Dark-Oak Sleepers
  for (let rx = 18; rx <= 174; rx += 5) {
    if (Math.abs(rx - TT_CX) > TT_R) {
      setBox(g, rx, DECK_Y, TT_CZ - 7, rx + 2, DECK_Y, TT_CZ + 7, 0x452c1b, 'wood');
    }
  }
  setBox(g, 18, DECK_Y + 1, TT_CZ - 5, 174, DECK_Y + 2, TT_CZ - 4, 0x94a3b8, 'metal');
  setBox(g, 18, DECK_Y + 1, TT_CZ + 4, 174, DECK_Y + 2, TT_CZ + 5, 0x94a3b8, 'metal');
  // South spur rail approaching turntable from Z = 172..176
  setBox(g, TT_CX - 5, DECK_Y + 1, TT_CZ + TT_R, TT_CX - 4, DECK_Y + 2, 174, 0x94a3b8, 'metal');
  setBox(g, TT_CX + 4, DECK_Y + 1, TT_CZ + TT_R, TT_CX + 5, DECK_Y + 2, 174, 0x94a3b8, 'metal');
  // Docked Riveted Iron Ore Minecart resting on Turntable Bridge
  setBox(g, TT_CX - 12, DECK_Y + 3, TT_CZ - 5, TT_CX - 9, DECK_Y + 5, TT_CZ - 4, 0x23272e, 'metal');
  setBox(g, TT_CX + 9, DECK_Y + 3, TT_CZ - 5, TT_CX + 12, DECK_Y + 5, TT_CZ - 4, 0x23272e, 'metal');
  setBox(g, TT_CX - 12, DECK_Y + 3, TT_CZ + 4, TT_CX - 9, DECK_Y + 5, TT_CZ + 5, 0x23272e, 'metal');
  setBox(g, TT_CX + 9, DECK_Y + 3, TT_CZ + 4, TT_CX + 12, DECK_Y + 5, TT_CZ + 5, 0x23272e, 'metal');
  setBox(g, TT_CX - 14, DECK_Y + 5, TT_CZ - 7, TT_CX + 14, DECK_Y + 14, TT_CZ + 7, 0x3b424d, 'metal');
  clearBox(g, TT_CX - 12, DECK_Y + 7, TT_CZ - 5, TT_CX + 12, DECK_Y + 15, TT_CZ + 5);
  // Glowing quartz & copper ore heap inside minecart
  setBox(g, TT_CX - 10, DECK_Y + 7, TT_CZ - 4, TT_CX + 10, DECK_Y + 13, TT_CZ + 4, 0x5d6470, undefined);
  setBox(g, TT_CX - 6, DECK_Y + 13, TT_CZ - 2, TT_CX + 6, DECK_Y + 16, TT_CZ + 2, 0xf97316, 'glow');

  // 3. Dry-Carved Basalt & Copper Turntable Drainage Sump & Locomotive Refill Trough (ZERO baked water voxels)
  setBox(g, BASIN_X0, BASIN_FLOOR_Y - 2, BASIN_Z0, BASIN_X1, BASIN_RIM_Y, BASIN_Z1, 0x2f3744, undefined);
  setBox(g, BASIN_X0 - 1, BASIN_RIM_Y - 1, BASIN_Z0 - 1, BASIN_X1 + 1, BASIN_RIM_Y, BASIN_Z1 + 1, 0xb45309, 'metal');
  clearBox(g, BASIN_X0 + 3, BASIN_FLOOR_Y, BASIN_Z0 + 3, BASIN_X1 - 3, BASIN_RIM_Y + 4, BASIN_Z1 - 3);
  // Copper water-crane standpipe beside the dry-carved trough
  setBox(g, BASIN_X1 - 3, BASIN_RIM_Y + 1, BASIN_Z0 + 4, BASIN_X1 - 1, BASIN_RIM_Y + 26, BASIN_Z0 + 6, 0xb45309, 'metal');
  setBox(g, BASIN_X1 - 12, BASIN_RIM_Y + 24, BASIN_Z0 + 4, BASIN_X1 - 1, BASIN_RIM_Y + 26, BASIN_Z0 + 6, 0xd99b26, 'metal');

  // 4. Rear Two-Story Basalt & Riveted-Copper Switchhouse Lodge (X: 24..164, Z: 20..102, Y: 22..114)
  // 1F Heavy Basalt Ashlar Base (Y: 22..72)
  setBandedBasalt(g, SH_X0, DECK_Y + 1, SH_Z0, SH_X1, F2_FLOOR_Y, SH_Z1, coarse);
  clearBox(g, SH_X0 + 6, DECK_Y + 1, SH_Z0 + 6, SH_X1 - 6, F2_FLOOR_Y - 1, SH_Z1 - 6);

  // 2F Overhanging Cantilevered Signal Observation Cabin (X: 20..168, Z: 18..108, Y: 72..114)
  setBox(g, SH_X0 - 4, F2_FLOOR_Y, SH_Z0 - 2, SH_X1 + 4, F2_FLOOR_Y + 2, SH_Z1 + 6, 0x452c1b, 'wood');
  setBox(g, SH_X0 - 4, F2_FLOOR_Y + 3, SH_Z0 - 2, SH_X1 + 4, WALL_EAVES_Y, SH_Z1 + 6, 0x6b462b, 'wood');
  clearBox(g, SH_X0 + 1, F2_FLOOR_Y + 3, SH_Z0 + 3, SH_X1 - 1, WALL_EAVES_Y - 2, SH_Z1 + 1);
  // Riveted copper belt & dark-iron corner straps on 2F cabin
  for (const by of [F2_FLOOR_Y + 1, WALL_EAVES_Y - 2]) {
    setBox(g, SH_X0 - 5, by, SH_Z0 - 3, SH_X1 + 5, by + 1, SH_Z1 + 7, 0xb45309, 'metal');
    clearBox(g, SH_X0 + 1, by - 1, SH_Z0 + 3, SH_X1 - 1, by + 2, SH_Z1 + 1);
  }
  // Heavy Cast-Iron & Dark-Oak Diagonal Corbel Brackets supporting 2F Cantilever on all 4 sides
  for (let bx = SH_X0 + 4; bx <= SH_X1 - 4; bx += 16) {
    setBox(g, bx, F2_FLOOR_Y - 8, SH_Z1, bx + 2, F2_FLOOR_Y, SH_Z1 + 5, 0x23272e, 'metal');
    setBox(g, bx, F2_FLOOR_Y - 6, SH_Z0 - 2, bx + 2, F2_FLOOR_Y, SH_Z0, 0x23272e, 'metal');
  }
  for (let bz = SH_Z0 + 6; bz <= SH_Z1 - 6; bz += 16) {
    setBox(g, SH_X0 - 4, F2_FLOOR_Y - 8, bz, SH_X0, F2_FLOOR_Y, bz + 2, 0x23272e, 'metal');
    setBox(g, SH_X1, F2_FLOOR_Y - 8, bz, SH_X1 + 4, F2_FLOOR_Y, bz + 2, 0x23272e, 'metal');
  }

  // Stepped Basalt Bastion Buttresses on ALL 4 Facades (1F full height into 2F cantilever)
  const southStamp = wallFrame(g, 'front', SH_Z1);
  const northStamp = wallFrame(g, 'rear', SH_Z0);
  const westStamp = wallFrame(g, 'left', SH_X0);
  const eastStamp = wallFrame(g, 'right', SH_X1);

  for (const bx of [32, 62, 126, 156]) {
    steppedPier(southStamp, { center: bx, base: DECK_Y, spring: F2_FLOOR_Y - 2, half: 3, stone: 0x3b424d, trim: 0xb45309 });
  }
  for (const bx of [32, 66, 98, 130, 156]) {
    steppedPier(northStamp, { center: bx, base: DECK_Y, spring: F2_FLOOR_Y - 2, half: 3, stone: 0x3b424d, trim: 0xb45309 });
  }
  for (const bz of [30, 60, 92]) {
    steppedPier(westStamp, { center: bz, base: DECK_Y, spring: F2_FLOOR_Y - 2, half: 3, stone: 0x3b424d, trim: 0xb45309 });
    steppedPier(eastStamp, { center: bz, base: DECK_Y, spring: F2_FLOOR_Y - 2, half: 3, stone: 0x3b424d, trim: 0xb45309 });
  }

  // Corbelled South Switchman Arch Portal (X: 74..114, Z: 102..108, clear entry 2.0m x 2.875m)
  setBandedBasalt(g, SH_CX - 20, DECK_Y + 1, SH_Z1, SH_CX + 20, F2_FLOOR_Y - 1, SH_Z1 + 6, coarse);
  clearBox(g, SH_CX - 16, DECK_Y + 1, SH_Z1 - 8, SH_CX + 16, 68, SH_Z1 + 8);
  const porchStamp = wallFrame(g, 'front', SH_Z1 + 6);
  archRing(porchStamp, {
    center: SH_CX,
    spring: 56,
    radius: 16,
    thickness: 3,
    depth: 5,
    stone: 0x5d6470,
    joint: 0x23272e,
    key: 0xd99b26,
  });
  // Flanking Amber Kerosene Signal Lanterns at South Portal
  for (const lx of [SH_CX - 19, SH_CX + 19]) {
    setBox(g, lx, 52, SH_Z1 + 7, lx, 57, SH_Z1 + 9, 0xb45309, 'metal');
    setBox(g, lx - 1, 47, SH_Z1 + 7, lx + 1, 51, SH_Z1 + 9, 0xf59e0b, 'glow');
  }

  // Cut-Through Mullioned Signal Windows on ALL 4 Facades (1F workshop + 2F panoramic signal cabin)
  // South (front): 1F flanking portal + 2F panoramic 4-bay signal cabin windows
  addSignalWindow(g, 'front', SH_Z1, 47, 36, 10, 18, coarse, glassPanes);
  addSignalWindow(g, 'front', SH_Z1, 141, 36, 10, 18, coarse, glassPanes);
  for (const wx of [44, 76, 112, 144]) {
    addSignalWindow(g, 'front', SH_Z1 + 6, wx, 82, 16, 20, coarse, glassPanes);
  }
  // North (rear): 1F + 2F bays
  for (const wx of [82, 114, 144]) {
    addSignalWindow(g, 'rear', SH_Z0, wx, 36, 10, 18, coarse, glassPanes);
    addSignalWindow(g, 'rear', SH_Z0 - 2, wx, 82, 14, 20, coarse, glassPanes);
  }
  addSignalWindow(g, 'rear', SH_Z0 - 2, 58, 82, 10, 20, coarse, glassPanes);
  // West (left) & East (right): 1F + 2F bays
  for (const wz of [45, 76]) {
    addSignalWindow(g, 'left', SH_X0, wz, 36, 10, 18, coarse, glassPanes);
    addSignalWindow(g, 'left', SH_X0 - 4, wz, 82, 14, 20, coarse, glassPanes);
    addSignalWindow(g, 'right', SH_X1, wz, 36, 10, 18, coarse, glassPanes);
    addSignalWindow(g, 'right', SH_X1 + 4, wz, 82, 14, 20, coarse, glassPanes);
  }
  // Riveted cast-iron & copper vertical structural ribs + steam-pipe brackets on West & East facades
  for (const rz of [22, 34, 60, 88, 102]) {
    setBox(g, SH_X0 - 6, F2_FLOOR_Y, rz, SH_X0 - 4, WALL_EAVES_Y, rz + 2, 0x23272e, 'metal');
    setBox(g, SH_X1 + 4, F2_FLOOR_Y, rz, SH_X1 + 6, WALL_EAVES_Y, rz + 2, 0x23272e, 'metal');
    setBox(g, SH_X0 - 6, F2_FLOOR_Y + 18, rz, SH_X0 - 5, F2_FLOOR_Y + 20, rz + 2, 0xd99b26, 'metal');
    setBox(g, SH_X1 + 5, F2_FLOOR_Y + 18, rz, SH_X1 + 6, F2_FLOOR_Y + 20, rz + 2, 0xd99b26, 'metal');
  }
  // Horizontal riveted copper belt & steam-pressure conduit along 1F West & East walls
  setBox(g, SH_X0 - 3, 56, SH_Z0, SH_X0 - 1, 58, SH_Z1, 0xb45309, 'metal');
  setBox(g, SH_X1 + 1, 56, SH_Z0, SH_X1 + 3, 58, SH_Z1, 0xb45309, 'metal');
  setBox(g, SH_X0 - 3, 28, SH_Z0, SH_X0 - 1, 30, SH_Z1, 0x23272e, 'metal');
  setBox(g, SH_X1 + 1, 28, SH_Z0, SH_X1 + 3, 30, SH_Z1, 0x23272e, 'metal');

  // 5. Steep Dark-Slate & Verdigris-Copper Pitched Roof (Y: 114..152, ridge along X axis)
  const roofRise = 36;
  for (let ry = 0; ry <= roofRise; ry++) {
    const zInset = Math.floor((ry / roofRise) * 44);
    const zMin = SH_Z0 - 6 + zInset;
    const zMax = SH_Z1 + 10 - zInset;
    if (zMin > zMax) break;
    const tCol = pickRoof(ry, coarse);
    // West & East basalt gable infill
    setBandedBasalt(g, SH_X0 - 4, WALL_EAVES_Y + ry, Math.max(SH_Z0 - 2, zMin + 2), SH_X0, WALL_EAVES_Y + ry, Math.min(SH_Z1 + 6, zMax - 2), coarse);
    setBandedBasalt(g, SH_X1, WALL_EAVES_Y + ry, Math.max(SH_Z0 - 2, zMin + 2), SH_X1 + 4, WALL_EAVES_Y + ry, Math.min(SH_Z1 + 6, zMax - 2), coarse);
    // Roof slopes
    setBox(g, SH_X0 - 7, WALL_EAVES_Y + ry, zMin, SH_X1 + 7, WALL_EAVES_Y + ry, zMin + 3, tCol, undefined);
    setBox(g, SH_X0 - 7, WALL_EAVES_Y + ry, zMax - 3, SH_X1 + 7, WALL_EAVES_Y + ry, zMax, tCol, undefined);
  }
  // Riveted copper ridge beam
  setBox(g, SH_X0 - 7, WALL_EAVES_Y + roofRise, 61, SH_X1 + 7, WALL_EAVES_Y + roofRise + 2, 65, 0xb45309, 'metal');

  // 6. East-Wing Red-Copper Kerosene Signal Lantern Tower & Semaphore Arm Gantry (Y: 114..188)
  const SIG_R = 14;
  for (let y = SIG_BASE_Y; y <= 162; y++) {
    for (let z = SIG_CZ - SIG_R; z <= SIG_CZ + SIG_R; z++) {
      for (let x = SIG_CX - SIG_R; x <= SIG_CX + SIG_R; x++) {
        const dx = Math.abs(x - SIG_CX);
        const dz = Math.abs(z - SIG_CZ);
        const oct = Math.max(dx, dz, Math.floor((dx + dz) * 0.72));
        if (oct <= SIG_R && oct >= SIG_R - 3) {
          const isBand = y % 12 === 0 || dx <= 1 || dz <= 1;
          g.set(x, y, z, isBand ? 0x853a08 : 0xb45309, 'metal');
        }
      }
    }
  }
  // Glowing 4-way Kerosene Signal Lantern Drum (Y: 150..162)
  clearBox(g, SIG_CX - 8, 150, SIG_CZ - SIG_R - 1, SIG_CX + 8, 160, SIG_CZ + SIG_R + 1);
  clearBox(g, SIG_CX - SIG_R - 1, 150, SIG_CZ - 8, SIG_CX + SIG_R + 1, 160, SIG_CZ + 8);
  setBox(g, SIG_CX - 5, 151, SIG_CZ - 5, SIG_CX + 5, 159, SIG_CZ + 5, 0xf59e0b, 'glow');
  // Riveted Verdigris-Copper Lantern Dome & Lightning Finial (Y: 163..188)
  for (let dy = 0; dy <= 16; dy++) {
    const r = Math.max(2, Math.round((SIG_R + 1) * Math.cos((dy / 16) * (Math.PI / 2))));
    setBox(g, SIG_CX - r, 163 + dy, SIG_CZ - r, SIG_CX + r, 163 + dy, SIG_CZ + r, dy % 3 === 0 ? 0xb45309 : 0x115e59, 'metal');
  }
  setBox(g, SIG_CX - 1, 179, SIG_CZ - 1, SIG_CX + 1, 188, SIG_CZ + 1, 0xd99b26, 'metal');
  // Steel Semaphore Signal Arm projecting East from Tower
  setBox(g, SIG_CX + SIG_R, 162, SIG_CZ - 1, SIG_CX + SIG_R + 18, 165, SIG_CZ + 1, 0xb91c1c, 'metal');
  setBox(g, SIG_CX + SIG_R + 12, 163, SIG_CZ - 1, SIG_CX + SIG_R + 14, 164, SIG_CZ + 1, 0xfacc15, 'glow');

  // 7. Northwest Duty Coal-Stove Hearth & Continuous Hollow Vertical Smokestack Flue
  setBandedBasalt(g, CHIM_X0, DECK_Y + 1, CHIM_Z0, CHIM_X1, 148, CHIM_Z1, coarse);
  // Cast-iron cylindrical rooftop smokestack rising from 148..174
  setBox(g, CHIM_X0 + 2, 148, CHIM_Z0 + 2, CHIM_X1 - 2, CHIM_TOP_Y, CHIM_Z1 - 2, 0x23272e, 'metal');
  setBox(g, CHIM_X0 + 1, CHIM_TOP_Y - 2, CHIM_Z0 + 1, CHIM_X1 - 1, CHIM_TOP_Y, CHIM_Z1 - 1, 0xb45309, 'metal');
  // True continuous hollow vertical flue from coal stove firebox straight out top of smokestack
  clearBox(g, FLUE_X0, DECK_Y + 5, FLUE_Z0, FLUE_X1, CHIM_TOP_Y + 4, FLUE_Z1);
  clearBox(g, FLUE_X0, DECK_Y + 4, FLUE_Z1, FLUE_X1, DECK_Y + 20, CHIM_Z1 + 4);
  // Glowing coal stove embers inside firebox
  setBox(g, FLUE_X0 + 1, DECK_Y + 4, FLUE_Z0 + 1, FLUE_X1 - 1, DECK_Y + 6, FLUE_Z1 - 1, 0xf97316, 'glow');

  // 8. Walkable 2-Story Interior: 1F Duty Desk, Staircase, 2F Multi-Track Steel Switch-Lever Bank
  // Walkable Dark-Oak Staircase (X: 32..46, Z: 40..88)
  clearBox(g, 32, F2_FLOOR_Y - 2, 40, 46, F2_FLOOR_Y + 18, 68);
  for (let st = 0; st < 16; st++) {
    const sy = DECK_Y + 1 + st * 3;
    const sz = 86 - st * 3;
    setBox(g, 32, sy, sz - 2, 46, sy + 2, sz, 0x452c1b, 'wood');
  }
  // 1F Switchman Logbook Desk & Tool Rack
  setBox(g, 126, DECK_Y + 1, 34, 152, DECK_Y + 12, 54, 0x452c1b, 'wood');
  setBox(g, 130, DECK_Y + 13, 38, 146, DECK_Y + 13, 48, 0xf5eedc, undefined);
  // 2F Six-Lever Steel & Brass Interlocking Throw-Lever Frame facing South panoramic windows
  setBox(g, 64, F2_FLOOR_Y + 3, SH_Z1 - 8, 124, F2_FLOOR_Y + 10, SH_Z1 - 2, 0x23272e, 'metal');
  const leverColors = [0xb91c1c, 0xf59e0b, 0x94a3b8, 0xb91c1c, 0xd99b26, 0x94a3b8];
  for (let li = 0; li < 6; li++) {
    const lx = 70 + li * 10;
    const slant = li % 2 === 0 ? 2 : -2;
    setBox(g, lx, F2_FLOOR_Y + 10, SH_Z1 - 6, lx + 1, F2_FLOOR_Y + 20, SH_Z1 - 5 + slant, leverColors[li], 'metal');
    setBox(g, lx, F2_FLOOR_Y + 21, SH_Z1 - 6 + slant, lx + 1, F2_FLOOR_Y + 22, SH_Z1 - 5 + slant, 0xd99b26, 'metal');
  }

  // 9. Copperanvil Railway Signal Pennants (clothParts strictly pin: 'top' or 'left')
  clothParts.push(
    {
      id: 'south_portal_west_rail_banner',
      pin: 'top',
      position: [toWorldX(SH_CX - 18), toWorldY(74), toWorldZ(SH_Z1 + 7.5)],
      size: [0.55, 1.4],
      color: 0xb91c1c,
      trimColor: 0xd99b26,
    },
    {
      id: 'south_portal_east_rail_banner',
      pin: 'top',
      position: [toWorldX(SH_CX + 18), toWorldY(74), toWorldZ(SH_Z1 + 7.5)],
      size: [0.55, 1.4],
      color: 0xb91c1c,
      trimColor: 0xd99b26,
    },
    {
      id: 'west_cabin_warning_pennant',
      pin: 'left',
      position: [toWorldX(SH_X0 - 5), toWorldY(102), toWorldZ(64)],
      size: [0.5, 1.2],
      color: 0xf59e0b,
      trimColor: 0x23272e,
    },
    {
      id: 'east_signal_tower_wind_pennant',
      pin: 'left',
      position: [toWorldX(SIG_CX + SIG_R + 2), toWorldY(170), toWorldZ(SIG_CZ)],
      size: [0.5, 1.2],
      color: 0xb91c1c,
      trimColor: 0xfacc15,
    },
  );

  return { g, glassPanes, clothParts };
}

function applyFoundationYShift(handle, shiftY) {
  const obj = handle && handle.object3D;
  if (!obj || !Array.isArray(obj.buffers)) return;
  let minX = Infinity;
  let minY = Infinity;
  let minZ = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  let maxZ = -Infinity;

  for (const buf of obj.buffers) {
    const pos = buf && buf.positions;
    if (!pos || !pos.length) continue;
    let bMinX = Infinity;
    let bMinY = Infinity;
    let bMinZ = Infinity;
    let bMaxX = -Infinity;
    let bMaxY = -Infinity;
    let bMaxZ = -Infinity;
    for (let k = 0; k < pos.length; k += 3) {
      pos[k + 1] += shiftY;
      const x = pos[k];
      const y = pos[k + 1];
      const z = pos[k + 2];
      if (x < bMinX) bMinX = x;
      if (y < bMinY) bMinY = y;
      if (z < bMinZ) bMinZ = z;
      if (x > bMaxX) bMaxX = x;
      if (y > bMaxY) bMaxY = y;
      if (z > bMaxZ) bMaxZ = z;
    }
    if (bMinX < minX) minX = bMinX;
    if (bMinY < minY) minY = bMinY;
    if (bMinZ < minZ) minZ = bMinZ;
    if (bMaxX > maxX) maxX = bMaxX;
    if (bMaxY > maxY) maxY = bMaxY;
    if (bMaxZ > maxZ) maxZ = bMaxZ;
    buf.bounds = {
      min: { x: bMinX, y: bMinY, z: bMinZ },
      max: { x: bMaxX, y: bMaxY, z: bMaxZ },
    };
  }

  if (Number.isFinite(minY)) {
    const syncedBounds = {
      min: { x: minX, y: minY, z: minZ },
      max: { x: maxX, y: maxY, z: maxZ },
    };
    obj.bounds = syncedBounds;
    handle.bounds = syncedBounds;
  }
  handle.groundOffsetY = 0;
}

function _s2w6BaseBuild(id = entryId, ctx = {}) {
  const lodLevel = Number(ctx.lodLevel) >= 1 ? 1 : 0;
  const { g, glassPanes, clothParts } = buildSwitchhouseVoxels(lodLevel);
  ctx.inspectGrid?.(g, 'root');

  const handle = finish(id, g, ctx, {
    interiorMeta,
    interiorMode: 'walkable',
    shellSpec: spec,
    foundationMeta: {
      minY: ORIGIN_Y,
      groundY: 0,
      plinthHeightM: 0.375,
      deepFoundation: true,
    },
    groundOffsetY: 0,
    glassPanes,
    clothParts,
    kineticParts: [],
  });

  applyFoundationYShift(handle, -GRADE * VS);

  handle.spec = spec;
  handle.facadePlan = facadePlan;
  handle.interiorMeta = interiorMeta;
  handle.glassPanes = glassPanes;
  handle.clothParts = clothParts;
  handle.kineticParts = [];
  handle.kineticMetadata = KINETIC_METADATA;
  return handle;
}

export default build;

// [s2w6-upgrade] Pure-data Wave 6 interface upgrade (zero geometry rewrite)
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0,"z":5.9063},"yaw":0},"contactLocal":{"position":{"x":0,"y":0,"z":5.0063},"yaw":0},"exitLocal":{"position":{"x":0,"y":0,"z":5.9063},"yaw":3.1416}},{"id":"sock_primary_work_station","kind":"station","approachLocal":{"position":{"x":-1.1091,"y":0,"z":-0.0234},"yaw":3.1416},"contactLocal":{"position":{"x":-1.1091,"y":0,"z":-0.7734},"yaw":3.1416},"exitLocal":{"position":{"x":-1.1091,"y":0,"z":-0.0234},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":1.1091,"y":0,"z":-0.2281},"yaw":3.1416},"contactLocal":{"position":{"x":1.1091,"y":0,"z":-0.9281},"yaw":3.1416},"exitLocal":{"position":{"x":1.1091,"y":0,"z":-0.2281},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.4,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":3.1416}},{"id":"sock_basin_water_draw","kind":"water","approachLocal":{"position":{"x":0,"y":0.6,"z":4.8062},"yaw":3.1416},"contactLocal":{"position":{"x":0,"y":0.6,"z":3.9563},"yaw":3.1416},"exitLocal":{"position":{"x":0,"y":0.6,"z":4.8062},"yaw":6.2832}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0,5.0063]},{"id":"primary_work_station","kind":"station","socket":"sock_primary_work_station","at":[-1.1091,0,-0.7734],"domain":"cooking"},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[1.1091,0,-0.9281],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.4,0]},{"id":"basin_water_draw","kind":"water","socket":"sock_basin_water_draw","at":[0,0.6,3.9563]}]});
export const kineticParts = Object.freeze([]);
const _S2W6_FLOORS = Object.freeze([0]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[11.3625,12.6125,11.1125],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.2477,0,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_hearth_hall","floorId":0,"kind":"hall","x":-1.9266,"z":0,"hx":2.0872,"hz":3.9188,"floorY":0,"ceiling":3.25},{"roomId":"f0_pantry_store","floorId":0,"kind":"storage","x":2.1272,"z":0,"hx":1.8866,"hz":3.9188,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_hearth_hall","to":"f0_pantry_store","points":[[-0.883,0,0],[1.1839,0,0]]}],"targets":[{"id":"target_f0_hearth_hall","kind":"room","at":[-1.9266,0,0]},{"id":"target_f0_pantry_store","kind":"room","at":[2.1272,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_hearth_hall"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_hearth_hall","floorId":0,"kind":"hall","x":-2.2477,"z":0,"hx":1.7661,"hz":3.9188,"floorY":0,"ceiling":3.25},{"roomId":"f0_pantry_store","floorId":0,"kind":"storage","x":1.8061,"z":0,"hx":2.2078,"hz":3.9188,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_hearth_hall","to":"f0_pantry_store","points":[[-1.3647,0,0],[0.7022,0,0]]}],"targets":[{"id":"target_f0_hearth_hall","kind":"room","at":[-2.2477,0,0]},{"id":"target_f0_pantry_store","kind":"room","at":[1.8061,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_hearth_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};
export const fluidContainers = Object.freeze([{"id":"c4_ca_lab_minecart_turntable_switchhouse_basin","closedShell":true,"initialMass":0,"capacityL":240,"spillRimY":0.75,"allowedKinds":["water"],"ports":[{"id":"c4_ca_lab_minecart_turntable_switchhouse_basin_open_top","kind":"open_top","localPos":{"x":0,"y":0.75,"z":0},"normal":{"x":0,"y":1,"z":0},"radiusM":0.65}]}]);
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
        const rawP = Array.isArray(gp.position) ? gp.position : (Array.isArray(gp.pos) ? gp.pos : (Array.isArray(gp.center) ? gp.center : (Array.isArray(gp.origin) ? gp.origin : (Number.isFinite(gp.cx) && Number.isFinite(gp.cy) && Number.isFinite(gp.cz) ? [gp.cx, gp.cy, gp.cz] : (Number.isFinite(gp.x) && Number.isFinite(gp.y) && Number.isFinite(gp.z) ? [gp.x, gp.y, gp.z] : [0, 1.5, 0])))));
        const pos = [0, 1, 2].map((i) => (Number.isFinite(rawP[i]) ? rawP[i] : (i === 1 ? 1.5 : 0)));
        const nrm = Array.isArray(gp.normal) && gp.normal.length >= 3 ? gp.normal : null;
        const s3 = Array.isArray(gp.size) && gp.size.length === 3 ? gp.size : null;
        const yaw = typeof gp.rotationY === 'number' ? gp.rotationY : (typeof gp.rotY === 'number' ? gp.rotY : (gp.axis === 'x' ? Math.PI / 2 : (nrm && (nrm[0] || nrm[2]) ? Math.atan2(nrm[0], nrm[2]) : (s3 && s3[0] <= s3[1] && s3[0] <= s3[2] ? Math.PI / 2 : 0))));
        const rawR = Array.isArray(gp.rotation) ? gp.rotation : (Array.isArray(gp.rot) ? gp.rot : [0, yaw, 0]);
        const rot = [0, 1, 2].map((i) => (Number.isFinite(rawR[i]) ? rawR[i] : 0));
        const sz = Array.isArray(gp.size) && gp.size.length === 2 ? gp.size : (s3 ? (s3[2] <= s3[0] && s3[2] <= s3[1] ? [s3[0], s3[1]] : (s3[0] <= s3[1] && s3[0] <= s3[2] ? [s3[2], s3[1]] : [s3[0], s3[2]])) : [gp.w ?? gp.width ?? 0.5, gp.h ?? gp.height ?? 0.7]);
        const tint = typeof gp.tint === 'number' && Number.isFinite(gp.tint) ? gp.tint : (typeof gp.color === 'number' && Number.isFinite(gp.color) ? gp.color : 0x8ea4a8);
        return gp.opacity !== undefined ? { position: pos, rotation: rot, size: sz, tint, opacity: gp.opacity } : { position: pos, rotation: rot, size: sz, tint };
      });
    }
    if (Array.isArray(handle.clothParts) && handle.clothParts.length) {
      handle.clothParts = handle.clothParts.map((cp) => {
        const rawP = Array.isArray(cp.position) ? cp.position : (Array.isArray(cp.pos) ? cp.pos : (Array.isArray(cp.center) ? cp.center : (Array.isArray(cp.origin) ? cp.origin : (Number.isFinite(cp.cx) && Number.isFinite(cp.cy) && Number.isFinite(cp.cz) ? [cp.cx, cp.cy, cp.cz] : (Number.isFinite(cp.x) && Number.isFinite(cp.y) && Number.isFinite(cp.z) ? [cp.x, cp.y, cp.z] : [0, 2.0, 0])))));
        const pos = [0, 1, 2].map((i) => (Number.isFinite(rawP[i]) ? rawP[i] : (i === 1 ? 2.0 : 0)));
        const nrm = Array.isArray(cp.normal) && cp.normal.length >= 3 ? cp.normal : null;
        const s3 = Array.isArray(cp.size) && cp.size.length === 3 ? cp.size : null;
        const yaw = typeof cp.rotationY === 'number' ? cp.rotationY : (typeof cp.rotY === 'number' ? cp.rotY : (cp.axis === 'x' ? Math.PI / 2 : (nrm && (nrm[0] || nrm[2]) ? Math.atan2(nrm[0], nrm[2]) : (s3 && s3[0] <= s3[1] && s3[0] <= s3[2] ? Math.PI / 2 : 0))));
        const rawR = Array.isArray(cp.rotation) ? cp.rotation : (Array.isArray(cp.rot) ? cp.rot : [0, yaw, 0]);
        const rot = [0, 1, 2].map((i) => (Number.isFinite(rawR[i]) ? rawR[i] : 0));
        const sz = Array.isArray(cp.size) && cp.size.length === 2 ? cp.size : (s3 ? (s3[2] <= s3[0] && s3[2] <= s3[1] ? [s3[0], s3[1]] : (s3[0] <= s3[1] && s3[0] <= s3[2] ? [s3[2], s3[1]] : [s3[0], s3[2]])) : [cp.w ?? cp.width ?? 0.45, cp.h ?? cp.height ?? 1.1]);
        const tint = typeof cp.tint === 'number' && Number.isFinite(cp.tint) ? cp.tint : (typeof cp.color === 'number' && Number.isFinite(cp.color) ? cp.color : 0x8b3a2e);
        const out = { position: pos, rotation: rot, size: sz, tint };
        const pin = cp.pin ?? cp.pinnedEdge;
        if (pin === 'top' || pin === 'left') out.pin = pin;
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
