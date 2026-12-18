/**
 * @file src/content/packs/buildings_rural/homeland_micro_villages_b/p3b_c7_homeb_gnome_brass_pipe_organ_house.js
 * Phase 3B (Wave P3B28 Seat 3) Reworked Homeland Micro Villages B Module:
 * `c7_homeb_gnome_brass_pipe_organ_house` - 铜管风琴屋 / 侏儒黄铜管风琴音乐屋
 * (Gnome Brass Pipe-Organ House).
 *
 * Phase 3B Repairs & Gnome Brass Pipe-Organ House Preservation:
 *  1. Complete fix for `levels_disconnected`:
 *       - Continuous 1.50m-wide 34-step solid-riser walnut-and-brass staircase along the
 *         North-East interior bay ascending from Floor 1 Organ Recital Hall & Bellows
 *         Chamber (0.00m) directly to Floor 2 Pipe-Tuning & Harmonic Score Loft (3.40m),
 *         with full-height stairwell clearance (>= 3.00m headroom) and solidly seated
 *         2F brass-railed guardrails (`levels: [0, 3.4]`).
 *  2. True hollowed portals (`g.clearBox`, zero blocking glass):
 *       - South copper-hooded main recital portal (2.20m wide x 2.60m high) and North
 *         rear service doorway (1.60m wide x 2.50m high), cleanly carved with zero glass.
 *  3. Authentic Gnome Brass Pipe-Organ House craft & nocturnal warm-gold glow:
 *       - Dark-slate ashlar plinth flush at y = 0, deep walnut half-timbering and warm
 *         ivory plaster walls, staggered gilded brass & red-copper facade organ pipe
 *         arrays, East exterior acoustic resonance pipe box, West copper wind-duct and
 *         bellows annex, curved copper-and-verdigris barrel vault roof crowned by a
 *         harmonic pipe cupola, West warmup hearth with continuous hollow smoke flue,
 *         warm brass score lamps, arched stained-glass windows, and burgundy-and-gold
 *         music banners.
 *  4. Two real named movable child submeshes bound in `handle.object3D`, `kineticParts`,
 *     and `atomicSpec`:
 *       - `organ_bellows_gear`: rotating gilded-brass clockwork wind-drive gear mounted
 *         on the South-West bellows wind-duct wall.
 *       - `organ_bellows_lever`: pumping walnut-and-brass bellows rocker lever anchored
 *         atop the 1F West windchest bellows box.
 *  5. Top-level static exports (`entryId`, `spec`, `facadePlan`, `interiorMeta`,
 *     `furnishingMeta`, `kineticParts`, `atomicSpec`) so `readAtomicSpec(entry)` passes
 *     without calling `build()`, plus flush ground seating (`bufMinY === 0`, `groundOffsetY = 0`).
 */

import {
  VoxelCraftGrid,
} from '../../../../core/VoxelCraftKernel.js';
import {
  paint,
  finish,
} from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  wallFrame,
  archRing,
  steppedPier,
} from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c7_homeb_gnome_brass_pipe_organ_house';

const OLD_VS = 0.10;
const VS = 0.0625; // 62.5mm unified Variant B clockwork brass & walnut acoustic craft
const SCALE = OLD_VS / VS; // 1.6x native fine grid scale
const GRID_W = 136; // 13.60m width
const GRID_H = 114; // 11.40m height
const GRID_D = 112; // 11.20m depth
const FINE_W = Math.round(GRID_W * SCALE); // 218
const FINE_H = Math.round(GRID_H * SCALE); // 182
const FINE_D = Math.round(GRID_D * SCALE); // 179

const GRADE = 0; // 0.00m Floor 1 Organ Recital Hall & Bellows Chamber
const FLOOR2 = 34; // 3.40m Floor 2 Pipe-Tuning & Harmonic Score Loft
const EAVES = 66; // 6.60m Walnut & Brass Cornice Eaves
const VAULT_TOP = 92; // 9.20m Curved Copper & Verdigris Barrel Vault Crest
const CUPOLA_TOP = 108; // 10.80m Roof Crest Harmonic Organ Pipe Cupola
const CHIM_TOP = 102; // 10.20m West Warmup Hearth Chimney Crown

const MID = 68; // Grid X centerline (6.80m)
const MID_Z = 56; // Grid Z centerline (5.60m)

// Main Pipe-Organ House Footprint (8.80m wide x 6.80m deep)
const OH_X0 = 24;
const OH_X1 = 112;
const OH_Z0 = 20;
const OH_Z1 = 88;

// South Main Recital Portal (2.20m wide x 2.60m high)
const DOOR_W = 22;
const DOOR_H = 26;

// North-East Interior Walnut-and-Brass Staircase (1F 0.0m -> 2F 3.4m), 34 steps South -> North
const ST_X0 = 94;
const ST_X1 = 108;
const ST_Z_START = 68; // z = 68 (y=1) -> z = 35 (y=34)

// West Warmup Hearth & Continuous Hollow Chimney Flue
const CHIM_X0 = 18;
const CHIM_X1 = 28;
const CHIM_Z0 = 26;
const CHIM_Z1 = 38;
const FLUE_X0 = 21;
const FLUE_X1 = 25;
const FLUE_Z0 = 30;
const FLUE_Z1 = 34;

// Movable child submesh keys
const BELLOWS_GEAR_KEY = 'organ_bellows_gear';
const BELLOWS_LEVER_KEY = 'organ_bellows_lever';

function toLocalX(gx) {
  return +((gx - MID) * OLD_VS).toFixed(4);
}
function toLocalY(gy) {
  return +(gy * OLD_VS).toFixed(4);
}
function toLocalZ(gz) {
  return +((gz - MID_Z) * OLD_VS).toFixed(4);
}

const WARMUP_HEARTH_SPEC = Object.freeze({
  id: 'organ_house_warmup_hearth',
  roomId: 'organ_recital_hall_1f',
  kind: 'gnome_acoustic_warmup_hearth',
  firebox: Object.freeze({
    x: toLocalX(26),
    y: toLocalY(4),
    z: toLocalZ(32),
    minX: toLocalX(CHIM_X0 + 3),
    maxX: toLocalX(CHIM_X1 + 2),
    minY: toLocalY(1),
    maxY: toLocalY(12),
    minZ: toLocalZ(CHIM_Z0 + 2),
    maxZ: toLocalZ(CHIM_Z1 - 2),
  }),
  flue: Object.freeze({
    continuousHollow: true,
    minX: toLocalX(FLUE_X0),
    maxX: toLocalX(FLUE_X1),
    minZ: toLocalZ(FLUE_Z0),
    maxZ: toLocalZ(FLUE_Z1),
    bottomY: toLocalY(8),
    topY: toLocalY(CHIM_TOP + 1),
  }),
  smokeExit: Object.freeze({
    x: toLocalX(23),
    y: toLocalY(CHIM_TOP + 2),
    z: toLocalZ(32),
  }),
});

export const spec = Object.freeze({
  id: entryId,
  name: '铜管风琴屋',
  nameEn: 'Gnome Brass Pipe-Organ House',
  buildingRole: 'gnome_music_atelier',
  homelandGroup: 'gnome_clockwork',
  polityId: 'neutral_clockwork_relic_expedition',
  isW01: true,
  isHouse: true,
  stories: 2,
  plan: Object.freeze([OH_X0, OH_X1, OH_Z0, OH_Z1]),
  grade: GRADE,
  plate: EAVES,
  treads: 34,
  origin: Object.freeze([0, 0]),
  span: Object.freeze([GRID_W, GRID_H, GRID_D]),
  minY: 0,
  doorW: +(DOOR_W * OLD_VS).toFixed(4),
  doorH: +(DOOR_H * OLD_VS).toFixed(4),
});

export const facadePlan = Object.freeze({
  assetId: entryId,
  style: 'gnome_clockwork_brass_pipe_organ_house',
  a: OH_X0,
  b: OH_X1,
  c: OH_Z0,
  d: OH_Z1,
  mid: MID,
  grade: GRADE,
  plate: EAVES,
  faces: Object.freeze({
    south: Object.freeze({
      features: Object.freeze([
        'staggered_gilded_brass_and_copper_organ_pipe_towers',
        'copper_hooded_recital_portal_and_brass_music_lamps',
        'curved_copper_verdigris_barrel_vault_with_harmonic_cupola',
      ]),
    }),
    north: Object.freeze({
      features: Object.freeze([
        'north_rear_service_doorway_and_stained_glass_loft_windows',
        'walnut_half_timbering_and_burgundy_music_banners',
      ]),
    }),
    west: Object.freeze({
      features: Object.freeze([
        'exposed_copper_wind_duct_manifold_and_rotating_bellows_gear',
        'west_warmup_hearth_and_continuous_hollow_chimney',
      ]),
    }),
    east: Object.freeze({
      features: Object.freeze([
        'east_exterior_acoustic_resonance_bass_pipe_box',
        'brass_collared_verdigris_copper_cornice',
      ]),
    }),
  }),
});

export const interiorMeta = Object.freeze({
  assetId: entryId,
  interiorMode: 'procedural',
  interiorRoomType: 'gnome_brass_pipe_organ_house',
  walkable: true,
  stories: 2,
  floors: Object.freeze([0, 3.4]),
  storyHeightsMeters: Object.freeze([3.4, 3.2]),
  facilities: Object.freeze({
    hearths: Object.freeze([WARMUP_HEARTH_SPEC]),
  }),
  doorClearanceMeters: Object.freeze({
    width: +(DOOR_W * OLD_VS).toFixed(4),
    height: +(DOOR_H * OLD_VS).toFixed(4),
  }),
  doorBaseY: GRADE,
  door: Object.freeze({
    cellX: MID,
    cellY: GRADE + 1,
    cellZ: OH_Z1,
    widthCells: DOOR_W,
    heightCells: DOOR_H,
  }),
  plan: Object.freeze({
    a: OH_X0,
    b: OH_X1,
    c: OH_Z0,
    d: OH_Z1,
    mid: MID,
    grade: GRADE,
    plate: EAVES,
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'organ_recital_hall_1f',
      name: '一层黄铜管风琴演奏厅与风箱室',
      floor: 1,
      floorYMeters: 0,
      boundsVoxels: Object.freeze({ x0: OH_X0 + 3, x1: OH_X1 - 3, y0: 1, y1: FLOOR2 - 1, z0: OH_Z0 + 3, z1: OH_Z1 - 3 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'acoustic_tuning_and_score_loft_2f',
      name: '二层琴管调音与乐谱档案阁楼',
      floor: 2,
      floorYMeters: 3.4,
      boundsVoxels: Object.freeze({ x0: OH_X0 + 3, x1: OH_X1 - 3, y0: FLOOR2 + 1, y1: EAVES - 1, z0: OH_Z0 + 3, z1: OH_Z1 - 3 }),
      walkable: true,
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'northeast_walnut_brass_organ_stair',
      fromFloor: 1,
      toFloor: 2,
      boundsVoxels: Object.freeze({ x0: ST_X0, x1: ST_X1, y0: GRADE + 1, y1: FLOOR2, z0: ST_Z_START - 33, z1: ST_Z_START }),
      direction: 'north',
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'organ_house_south_portal',
      face: 'south',
      floor: 1,
      clearWidthMeters: +(DOOR_W * OLD_VS).toFixed(4),
      clearHeightMeters: +(DOOR_H * OLD_VS).toFixed(4),
      boundsVoxels: Object.freeze({ x0: MID - 11, x1: MID + 11, y0: 1, y1: DOOR_H, z0: OH_Z1 - 3, z1: OH_Z1 + 3 }),
    }),
  ]),
  flueChannels: Object.freeze([
    Object.freeze({
      id: 'organ_house_warmup_hearth_flue',
      hearthBoundsVoxels: Object.freeze({ x0: CHIM_X0 + 3, x1: CHIM_X1 + 2, y0: 1, y1: 12, z0: CHIM_Z0 + 2, z1: CHIM_Z1 - 2 }),
      boundsVoxels: Object.freeze({ x0: FLUE_X0, x1: FLUE_X1, y0: 8, y1: CHIM_TOP + 1, z0: FLUE_Z0, z1: FLUE_Z1 }),
      hollow: true,
      hearthFloors: Object.freeze([0]),
    }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: BELLOWS_GEAR_KEY,
    kind: 'organ_bellows_gear',
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([toLocalX(19), toLocalY(20), toLocalZ(72)]),
    amplitude: 1.57,
    periodSec: 6.2,
    phase: 0.0,
  }),
  Object.freeze({
    node: BELLOWS_LEVER_KEY,
    kind: 'organ_bellows_lever',
    mode: 'oscillate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toLocalX(36), toLocalY(11), toLocalZ(54)]),
    amplitude: 0.22,
    periodSec: 3.4,
    phase: 0.6,
  }),
]);

export const furnishingMeta = Object.freeze({
  buildingRole: 'gnome_music_atelier',
  storageProfile: Object.freeze({
    kind: 'gnome_score_archive_cabinet',
    slots: 20,
  }),
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'socket_organ_house_south_portal',
      role: 'entrance',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(OH_Z1 + 12) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(OH_Z1 + 4) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(OH_Z1 - 6) }) }),
    }),
    Object.freeze({
      id: 'socket_brass_pipe_organ_console',
      role: 'station',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(62), y: 0, z: toLocalZ(48) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(62), y: 0, z: toLocalZ(42) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(62), y: 0, z: toLocalZ(52) }) }),
    }),
    Object.freeze({
      id: 'socket_harmonic_desk_counter',
      role: 'counter',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(44), y: 0, z: toLocalZ(72) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(44), y: 0, z: toLocalZ(66) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(44), y: 0, z: toLocalZ(76) }) }),
    }),
    Object.freeze({
      id: 'socket_harmonic_score_cabinet',
      role: 'storage',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(46), y: 3.4, z: toLocalZ(38) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(46), y: 3.4, z: toLocalZ(32) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(46), y: 3.4, z: toLocalZ(42) }) }),
    }),
    Object.freeze({
      id: 'socket_organ_bellows_gear',
      role: 'control',
      part: BELLOWS_GEAR_KEY,
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(19), y: 0, z: toLocalZ(78) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(19), y: 0, z: toLocalZ(74) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(19), y: 0, z: toLocalZ(82) }) }),
    }),
    Object.freeze({
      id: 'socket_organ_bellows_lever',
      role: 'control',
      part: BELLOWS_LEVER_KEY,
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(42), y: 0, z: toLocalZ(54) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(38), y: 0, z: toLocalZ(54) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(46), y: 0, z: toLocalZ(54) }) }),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'door_organ_house_south',
      kind: 'door',
      socket: 'socket_organ_house_south_portal',
      at: Object.freeze([toLocalX(MID), 0, toLocalZ(OH_Z1)]),
    }),
    Object.freeze({
      id: 'station_brass_pipe_organ',
      kind: 'station',
      domain: 'music',
      socket: 'socket_brass_pipe_organ_console',
      at: Object.freeze([toLocalX(62), 1.0, toLocalZ(38)]),
    }),
    Object.freeze({
      id: 'counter_harmonic_desk',
      kind: 'counter',
      socket: 'socket_harmonic_desk_counter',
      at: Object.freeze([toLocalX(44), 0.9, toLocalZ(64)]),
    }),
    Object.freeze({
      id: 'storage_harmonic_score_cabinet',
      kind: 'storage',
      slots: 20,
      accepts: Object.freeze(['document', 'instrument', 'component', 'key']),
      socket: 'socket_harmonic_score_cabinet',
      at: Object.freeze([toLocalX(46), 3.9, toLocalZ(28)]),
    }),
    Object.freeze({
      id: 'control_organ_bellows_gear',
      kind: 'control',
      node: BELLOWS_GEAR_KEY,
      socket: 'socket_organ_bellows_gear',
      at: Object.freeze([toLocalX(19), 2.0, toLocalZ(72)]),
    }),
    Object.freeze({
      id: 'control_organ_bellows_lever',
      kind: 'control',
      node: BELLOWS_LEVER_KEY,
      socket: 'socket_organ_bellows_lever',
      at: Object.freeze([toLocalX(36), 1.1, toLocalZ(54)]),
    }),
  ]),
});

const PALETTE = Object.freeze({
  // Dark slate plinth & ashlar masonry
  plinthDark: 0x3f424d,
  plinthMid: 0x525561,
  quoinLight: 0x7a7e8a,

  // Deep walnut timbering & warm ivory acoustic plaster
  walnutDark: 0x452c1f,
  walnutMid: 0x66422c,
  walnutLight: 0x8a5d3e,
  plasterIvory: 0xeadfcd,
  plasterWarm: 0xdccbb2,
  floorParquetA: 0x8f6644,
  floorParquetB: 0x6e4a30,

  // Burnished red-copper, verdigris copper vault & gilded brass organ pipes
  copperMain: 0xb5623a,
  copperBright: 0xcf7748,
  verdigris: 0x4e857a,
  verdigrisDark: 0x3a665e,
  brassBright: 0xe6b84c,
  brassMid: 0xc29334,
  brassDark: 0x8c6620,
  ironDark: 0x2b2e33,

  // Burgundy music banners, ivory keys, leather bellows & warm amber/gold lamps
  burgundy: 0x7d2630,
  ivoryKey: 0xf2ece0,
  bellowsLeather: 0x7d4c32,
  hearthBrick: 0x754236,
  emberGlow: 0xff9330,
  lampGold: 0xffd97a,
  amberGlass: 0xffcc66,
  rubyGlass: 0xe07078,
});

const PAINT_MAP = new Map([
  [PALETTE.plinthDark, paint('ashlar', PALETTE.plinthDark)],
  [PALETTE.plinthMid, paint('ashlar', PALETTE.plinthMid)],
  [PALETTE.plasterIvory, paint('plaster', PALETTE.plasterIvory)],
  [PALETTE.plasterWarm, paint('plaster', PALETTE.plasterWarm)],
  [PALETTE.walnutDark, paint('timber', PALETTE.walnutDark)],
  [PALETTE.walnutMid, paint('timber', PALETTE.walnutMid)],
  [PALETTE.floorParquetA, paint('timber', PALETTE.floorParquetA)],
  [PALETTE.floorParquetB, paint('timber', PALETTE.floorParquetB)],
  [PALETTE.brassMid, paint('metal', PALETTE.brassMid)],
  [PALETTE.brassBright, paint('metal', PALETTE.brassBright)],
  [PALETTE.copperMain, paint('metal', PALETTE.copperMain)],
  [PALETTE.copperBright, paint('metal', PALETTE.copperBright)],
  [PALETTE.verdigris, paint('tile', PALETTE.verdigris)],
  [PALETTE.verdigrisDark, paint('tile', PALETTE.verdigrisDark)],
  [PALETTE.ironDark, paint('metal', PALETTE.ironDark)],
  [PALETTE.velvetBurgundy, paint('silk', PALETTE.velvetBurgundy)],
  [PALETTE.ivoryKey, paint('plaster', PALETTE.ivoryKey)],
].filter(([k]) => typeof k === 'number'));

function resolvePaint(color) {
  if (typeof color === 'number' && PAINT_MAP.has(color)) return PAINT_MAP.get(color);
  return color;
}

function createScaledGrid(fg, s) {
  const sc0 = (v, lim) => Math.max(0, Math.min(lim - 1, Math.round(v * s)));
  const sc1 = (v, lim) => Math.max(0, Math.min(lim - 1, Math.round((v + 1) * s) - 1));
  const norm = (a, b, lim) => {
    const lo = Math.min(a, b);
    const hi = Math.max(a, b);
    const p0 = sc0(lo, lim);
    const p1 = Math.max(p0, sc1(hi, lim));
    return [p0, p1];
  };
  return {
    box(x0, y0, z0, x1, y1, z1, color, key) {
      const [fx0, fx1] = norm(x0, x1, fg.dimX);
      const [fy0, fy1] = norm(y0, y1, fg.dimY);
      const [fz0, fz1] = norm(z0, z1, fg.dimZ);
      fg.box(fx0, fy0, fz0, fx1, fy1, fz1, resolvePaint(color), key);
    },
    clearBox(x0, y0, z0, x1, y1, z1) {
      const [fx0, fx1] = norm(x0, x1, fg.dimX);
      const [fy0, fy1] = norm(y0, y1, fg.dimY);
      const [fz0, fz1] = norm(z0, z1, fg.dimZ);
      fg.clearBox(fx0, fy0, fz0, fx1, fy1, fz1);
    },
    set(x, y, z, color, key) {
      this.box(x, y, z, x, y, z, color, key);
    },
  };
}

function buildBrassLamp(g, x, y, z) {
  g.box(x - 1, y + 3, z - 1, x + 1, y + 3, z + 1, PALETTE.brassMid, 'metal');
  g.box(x - 1, y, z - 1, x + 1, y, z + 1, PALETTE.brassDark, 'metal');
  g.box(x, y + 1, z, x, y + 2, z, PALETTE.lampGold, 'emissive_lamp');
  g.set(x - 1, y + 1, z - 1, PALETTE.brassDark, 'metal');
  g.set(x + 1, y + 1, z - 1, PALETTE.brassDark, 'metal');
  g.set(x - 1, y + 1, z + 1, PALETTE.brassDark, 'metal');
  g.set(x + 1, y + 1, z + 1, PALETTE.brassDark, 'metal');
}

function buildOrganWindow(g, face, wallPos, centerU, yBot, halfW, height, panes, tint = PALETTE.amberGlass) {
  const yTop = yBot + height;
  if (face === 'south' || face === 'north') {
    const zIn = face === 'south' ? wallPos - 2 : wallPos;
    const zOut = face === 'south' ? wallPos : wallPos + 2;
    const zTrim = face === 'south' ? wallPos + 1 : wallPos - 1;
    g.clearBox(centerU - halfW + 1, yBot + 1, zIn, centerU + halfW - 1, yTop - 1, zOut);
    g.box(centerU - halfW - 1, yBot - 1, zIn, centerU + halfW + 1, yBot, zTrim, PALETTE.brassMid, 'metal');
    g.box(centerU - halfW - 1, yTop, zIn, centerU + halfW + 1, yTop + 1, zTrim, PALETTE.copperMain, 'metal');
    g.box(centerU - halfW + 1, yTop + 2, zTrim, centerU + halfW - 1, yTop + 2, zTrim, PALETTE.copperBright, 'metal');
    g.box(centerU - halfW, yBot, zIn, centerU - halfW, yTop, zOut, PALETTE.walnutDark, 'timber');
    g.box(centerU + halfW, yBot, zIn, centerU + halfW, yTop, zOut, PALETTE.walnutDark, 'timber');
    g.box(centerU, yBot + 1, zOut, centerU, yTop - 1, zOut, PALETTE.brassMid, 'metal');
    panes.push(Object.freeze({
      position: Object.freeze([
        toLocalX(centerU),
        toLocalY((yBot + yTop) * 0.5),
        toLocalZ((zIn + zOut) * 0.5),
      ]),
      size: Object.freeze([+((halfW * 2 - 2) * OLD_VS).toFixed(4), +((height - 2) * OLD_VS).toFixed(4)]),
      rotation: Object.freeze([0, face === 'south' ? 0 : +Math.PI.toFixed(5), 0]),
      tint,
      opacity: 0.46,
    }));
  } else {
    const xIn = face === 'east' ? wallPos - 2 : wallPos;
    const xOut = face === 'east' ? wallPos : wallPos + 2;
    const xTrim = face === 'east' ? wallPos + 1 : wallPos - 1;
    g.clearBox(xIn, yBot + 1, centerU - halfW + 1, xOut, yTop - 1, centerU + halfW - 1);
    g.box(xIn, yBot - 1, centerU - halfW - 1, xTrim, yBot, centerU + halfW + 1, PALETTE.brassMid, 'metal');
    g.box(xIn, yTop, centerU - halfW - 1, xTrim, yTop + 1, centerU + halfW + 1, PALETTE.copperMain, 'metal');
    g.box(xIn, yBot, centerU - halfW, xOut, yTop, centerU - halfW, PALETTE.walnutDark, 'timber');
    g.box(xIn, yBot, centerU + halfW, xOut, yTop, centerU + halfW, PALETTE.walnutDark, 'timber');
    g.box(xOut, yBot + 1, centerU, xOut, yTop - 1, centerU, PALETTE.brassMid, 'metal');
    panes.push(Object.freeze({
      position: Object.freeze([
        toLocalX((xIn + xOut) * 0.5),
        toLocalY((yBot + yTop) * 0.5),
        toLocalZ(centerU),
      ]),
      size: Object.freeze([+((halfW * 2 - 2) * OLD_VS).toFixed(4), +((height - 2) * OLD_VS).toFixed(4)]),
      rotation: Object.freeze([0, face === 'east' ? +(Math.PI * 0.5).toFixed(5) : -(Math.PI * 0.5).toFixed(5), 0]),
      tint,
      opacity: 0.46,
    }));
  }
}

function buildPipeColumn(g, x0, z0, yBot, yTop, col, collarCol) {
  g.box(x0, yBot, z0, x0 + 1, yTop, z0 + 1, col, 'metal');
  g.box(x0, yBot + 2, z0, x0 + 1, yBot + 3, z0 + 1, collarCol, 'metal');
  g.box(x0, yTop - 1, z0, x0 + 1, yTop, z0 + 1, collarCol, 'metal');
}

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const fg = new VoxelCraftGrid(FINE_W, FINE_H, FINE_D, { voxelSizeMeters: VS });
  const g = createScaledGrid(fg, SCALE);
  const glassPanes = [];
  const clothParts = [];

  // 1. Dark-Slate Ashlar Plinth & Acoustic Walnut Parquet Floor Flush at y = 0
  g.box(12, 0, 14, 126, 0, 100, PALETTE.plinthDark, 'stone');
  g.box(20, 0, 18, 118, 0, 94, PALETTE.plinthMid, 'stone');
  g.box(OH_X0 + 3, 0, OH_Z0 + 3, OH_X1 - 3, 0, OH_Z1 - 3, PALETTE.floorParquetA, 'timber');
  for (let fx = OH_X0 + 4; fx <= OH_X1 - 4; fx += 8) {
    for (let fz = OH_Z0 + 4; fz <= OH_Z1 - 4; fz += 8) {
      if (((fx + fz) >> 3) % 2 === 0) {
        g.box(fx, 0, fz, Math.min(fx + 5, OH_X1 - 4), 0, Math.min(fz + 5, OH_Z1 - 4), PALETTE.floorParquetB, 'timber');
      }
    }
  }

  // 2. Main Recital Hall Perimeter Walls (1F Stone Plinth + Warm Plaster, 2F Walnut & Ivory)
  g.box(OH_X0, 1, OH_Z0, OH_X0 + 2, 10, OH_Z1, PALETTE.plinthMid, 'stone');
  g.box(OH_X1 - 2, 1, OH_Z0, OH_X1, 10, OH_Z1, PALETTE.plinthMid, 'stone');
  g.box(OH_X0, 1, OH_Z0, OH_X1, 10, OH_Z0 + 2, PALETTE.plinthMid, 'stone');
  g.box(OH_X0, 1, OH_Z1 - 2, OH_X1, 10, OH_Z1, PALETTE.plinthMid, 'stone');

  g.box(OH_X0, 11, OH_Z0, OH_X0 + 2, EAVES, OH_Z1, PALETTE.plasterIvory, 'plaster');
  g.box(OH_X1 - 2, 11, OH_Z0, OH_X1, EAVES, OH_Z1, PALETTE.plasterIvory, 'plaster');
  g.box(OH_X0, 11, OH_Z0, OH_X1, EAVES, OH_Z0 + 2, PALETTE.plasterIvory, 'plaster');
  g.box(OH_X0, 11, OH_Z1 - 2, OH_X1, EAVES, OH_Z1, PALETTE.plasterIvory, 'plaster');

  // Stepped stone corner piers & deep walnut half-timber pilasters
  for (const [cx, cz] of [[OH_X0 - 2, OH_Z0 - 2], [OH_X1 - 1, OH_Z0 - 2], [OH_X0 - 2, OH_Z1 - 1], [OH_X1 - 1, OH_Z1 - 1]]) {
    g.box(cx, 1, cz, cx + 3, 14, cz + 3, PALETTE.plinthDark, 'stone');
    g.box(cx, 15, cz, cx + 3, EAVES, cz + 3, PALETTE.walnutDark, 'timber');
  }
  for (const by of [FLOOR2 - 1, EAVES - 1]) {
    g.box(OH_X0 - 1, by, OH_Z0 - 1, OH_X1 + 1, by + 1, OH_Z0, PALETTE.walnutDark, 'timber');
    g.box(OH_X0 - 1, by, OH_Z1, OH_X1 + 1, by + 1, OH_Z1 + 1, PALETTE.walnutDark, 'timber');
    g.box(OH_X0 - 1, by, OH_Z0 - 1, OH_X0, by + 1, OH_Z1 + 1, PALETTE.walnutDark, 'timber');
    g.box(OH_X1, by, OH_Z0 - 1, OH_X1 + 1, by + 1, OH_Z1 + 1, PALETTE.walnutDark, 'timber');
  }
  // Brass trim strips under EAVES cornice
  g.box(OH_X0 - 1, EAVES - 2, OH_Z1, OH_X1 + 1, EAVES - 2, OH_Z1 + 1, PALETTE.brassMid, 'metal');
  g.box(OH_X0 - 1, EAVES - 2, OH_Z0 - 1, OH_X1 + 1, EAVES - 2, OH_Z0, PALETTE.brassMid, 'metal');

  // 3. Floor 2 Acoustic Walnut Loft Deck (y = FLOOR2 - 1 .. FLOOR2)
  g.box(OH_X0 + 2, FLOOR2 - 1, OH_Z0 + 2, OH_X1 - 2, FLOOR2, OH_Z1 - 2, PALETTE.walnutLight, 'timber');
  for (let jz = OH_Z0 + 12; jz <= OH_Z1 - 12; jz += 14) {
    g.box(OH_X0 + 3, FLOOR2 - 3, jz, OH_X1 - 3, FLOOR2 - 2, jz + 1, PALETTE.walnutDark, 'timber');
  }

  // 4. True Hollowed Portals (g.clearBox, ZERO blocking glass)
  // 4a. South Main Recital Portal (2.20m wide x 2.60m high) with copper-hooded arch
  g.clearBox(MID - 11, 1, OH_Z1 - 4, MID + 11, DOOR_H, OH_Z1 + 2);
  g.box(MID - 13, 1, OH_Z1 - 2, MID - 12, DOOR_H + 2, OH_Z1 + 1, PALETTE.walnutDark, 'timber');
  g.box(MID + 12, 1, OH_Z1 - 2, MID + 13, DOOR_H + 2, OH_Z1 + 1, PALETTE.walnutDark, 'timber');
  g.box(MID - 14, DOOR_H + 1, OH_Z1 - 2, MID + 14, DOOR_H + 3, OH_Z1 + 3, PALETTE.copperMain, 'metal');
  g.box(MID - 10, DOOR_H + 4, OH_Z1, MID + 10, DOOR_H + 5, OH_Z1 + 3, PALETTE.brassBright, 'metal');
  g.box(MID - 11, 0, OH_Z1 - 3, MID + 11, 0, OH_Z1 + 3, PALETTE.quoinLight, 'stone');
  // Twin wall-bracketed warm brass music lamps flanking the South portal (solidly bridged to OH_Z1)
  g.box(MID - 16, 23, OH_Z1, MID - 16, 23, OH_Z1 + 3, PALETTE.brassDark, 'metal');
  g.box(MID + 16, 23, OH_Z1, MID + 16, 23, OH_Z1 + 3, PALETTE.brassDark, 'metal');
  buildBrassLamp(g, MID - 16, 20, OH_Z1 + 3);
  buildBrassLamp(g, MID + 16, 20, OH_Z1 + 3);

  // 4b. North Rear Service Doorway (1.60m wide x 2.50m high)
  g.clearBox(60, 1, OH_Z0 - 2, 76, 25, OH_Z0 + 4);
  g.box(59, 26, OH_Z0 - 1, 77, 27, OH_Z0 + 3, PALETTE.walnutDark, 'timber');
  g.box(60, 0, OH_Z0 - 2, 76, 0, OH_Z0 + 3, PALETTE.quoinLight, 'stone');

  // 5. Iconic Exterior Staggered Brass & Red-Copper Organ Pipe Arrays + Wind-Duct Annex
  // 5a. South Facade Twin Organ Pipe Towers anchored to solid corbelled walnut windchests
  for (const baseX of [30, 92]) {
    g.box(baseX, 24, OH_Z1, baseX + 14, 28, OH_Z1 + 4, PALETTE.walnutDark, 'timber');
    g.box(baseX + 1, 28, OH_Z1 + 1, baseX + 13, 29, OH_Z1 + 4, PALETTE.brassDark, 'metal');
    const pipeHeights = [60, 68, 76, 68, 60];
    for (let i = 0; i < 5; i++) {
      const px = baseX + 1 + i * 3;
      const col = (i % 2 === 0) ? PALETTE.brassBright : PALETTE.copperBright;
      buildPipeColumn(g, px, OH_Z1 + 2, 30, pipeHeights[i], col, PALETTE.brassDark);
      // Anchor pipe collar back to South facade wall at y = 46 and y = 58
      g.box(px, 46, OH_Z1, px + 1, 47, OH_Z1 + 2, PALETTE.ironDark, 'metal');
      if (pipeHeights[i] >= 60) {
        g.box(px, 58, OH_Z1, px + 1, 59, OH_Z1 + 2, PALETTE.ironDark, 'metal');
      }
    }
  }

  // 5b. East Exterior Acoustic Resonance Bass Pipe Box (x = OH_X1..122, z = 36..72)
  g.box(OH_X1, 1, 36, 121, 14, 72, PALETTE.walnutDark, 'timber');
  g.box(OH_X1, 14, 36, 122, 16, 72, PALETTE.brassMid, 'metal');
  const eastPipeZs = [40, 47, 54, 61, 68];
  const eastPipeHs = [48, 56, 64, 56, 48];
  for (let i = 0; i < 5; i++) {
    const pz = eastPipeZs[i];
    const col = (i % 2 === 0) ? PALETTE.copperMain : PALETTE.brassBright;
    buildPipeColumn(g, 116, pz, 17, eastPipeHs[i], col, PALETTE.brassDark);
    g.box(OH_X1, 32, pz, 116, 33, pz + 1, PALETTE.ironDark, 'metal');
    g.box(OH_X1, 44, pz, 116, 45, pz + 1, PALETTE.ironDark, 'metal');
  }

  // 5c. West Exterior Copper Wind-Duct Annex & Named Movable Submesh #1: `organ_bellows_gear`
  g.box(14, 1, 46, OH_X0, 28, 70, PALETTE.plinthMid, 'stone');
  g.box(14, 28, 46, OH_X0, 30, 70, PALETTE.copperMain, 'metal');
  // Curved copper wind-duct rising from West annex into 2F wall
  g.box(17, 30, 56, 21, 46, 60, PALETTE.copperBright, 'metal');
  g.box(17, 44, 56, OH_X0, 47, 60, PALETTE.copperBright, 'metal');
  // Rotating clockwork brass bellows-drive gear mounted on South wall of West annex (z = 70..72)
  g.box(18, 19, 70, 20, 21, 72, PALETTE.ironDark, BELLOWS_GEAR_KEY);
  g.box(15, 19, 71, 23, 21, 72, PALETTE.brassBright, BELLOWS_GEAR_KEY);
  g.box(18, 16, 71, 20, 24, 72, PALETTE.brassBright, BELLOWS_GEAR_KEY);
  g.box(16, 17, 71, 22, 23, 72, PALETTE.brassMid, BELLOWS_GEAR_KEY);
  g.box(18, 19, 72, 20, 21, 72, PALETTE.copperMain, BELLOWS_GEAR_KEY);

  // 6. Continuous Walkable Interior Walnut-and-Brass Staircase (1F 0.0m -> 2F 3.4m, fixing levels_disconnected)
  g.clearBox(ST_X0, 1, 35, ST_X1, EAVES - 2, 70);
  for (let s = 0; s < 34; s++) {
    const sy = 1 + s;
    const sz = ST_Z_START - s;
    g.box(ST_X0, 1, sz, ST_X1, sy - 1, sz, PALETTE.walnutDark, 'timber');
    g.box(ST_X0, sy, sz, ST_X1, sy, sz, PALETTE.walnutLight, 'timber');
  }
  // Solidly seated 2F brass-railed walnut stair guardrails on uncut FLOOR2 slab
  g.box(ST_X0 - 1, FLOOR2 + 1, 35, ST_X0 - 1, FLOOR2 + 9, 36, PALETTE.walnutDark, 'timber');
  g.box(ST_X0 - 1, FLOOR2 + 1, 53, ST_X0 - 1, FLOOR2 + 9, 54, PALETTE.walnutDark, 'timber');
  g.box(ST_X0 - 1, FLOOR2 + 1, 71, ST_X0 - 1, FLOOR2 + 9, 72, PALETTE.walnutDark, 'timber');
  g.box(ST_X0 - 1, FLOOR2 + 8, 35, ST_X0 - 1, FLOOR2 + 9, 72, PALETTE.brassBright, 'metal');
  g.box(ST_X0 - 1, FLOOR2 + 4, 35, ST_X0 - 1, FLOOR2 + 5, 72, PALETTE.brassMid, 'metal');
  g.box(ST_X0 - 1, FLOOR2 + 1, 71, ST_X1, FLOOR2 + 9, 71, PALETTE.walnutDark, 'timber');
  g.box(ST_X0, FLOOR2 + 1, 71, ST_X1, FLOOR2 + 7, 71, PALETTE.brassMid, 'metal');

  // 7. West Warmup Hearth & Continuous Hollow Chimney Flue
  g.box(CHIM_X0, 1, CHIM_Z0, CHIM_X1, CHIM_TOP, CHIM_Z1, PALETTE.plinthMid, 'stone');
  g.box(CHIM_X0 - 1, CHIM_TOP - 2, CHIM_Z0 - 1, CHIM_X1 + 1, CHIM_TOP, CHIM_Z1 + 1, PALETTE.copperMain, 'metal');
  g.clearBox(CHIM_X0 + 3, 1, CHIM_Z0 + 3, CHIM_X1 + 2, 12, CHIM_Z1 - 3);
  g.clearBox(FLUE_X0, 8, FLUE_Z0, FLUE_X1, CHIM_TOP + 2, FLUE_Z1);
  g.box(CHIM_X0 + 2, 1, CHIM_Z0 + 3, CHIM_X0 + 2, 12, CHIM_Z1 - 3, PALETTE.hearthBrick, 'stone');
  g.box(CHIM_X0 + 4, 1, CHIM_Z0 + 4, CHIM_X1 - 2, 2, CHIM_Z1 - 4, PALETTE.emberGlow, 'emissive_lamp');
  g.box(CHIM_X1 - 1, 13, CHIM_Z0 + 1, CHIM_X1 + 2, 14, CHIM_Z1 - 1, PALETTE.walnutDark, 'timber');

  // 8. Curved Copper & Verdigris Barrel Vault Roof (EAVES = 66 -> VAULT_TOP = 92) + Harmonic Pipe Cupola
  const halfZ = Math.floor((OH_Z1 - OH_Z0) / 2); // 34
  for (let step = 0; step <= 26; step++) {
    const ry = EAVES + step;
    const t = step / 26;
    const inset = Math.round((1 - Math.sqrt(Math.max(0, 1 - t * t))) * (halfZ - 2));
    const rz0 = OH_Z0 - 3 + inset;
    const rz1 = OH_Z1 + 3 - inset;
    if (rz0 >= rz1) break;
    // West & East warm plaster vault tympanum infill
    if (step < 25) {
      g.box(OH_X0, ry, rz0 + 2, OH_X0 + 2, ry, rz1 - 2, PALETTE.plasterWarm, 'plaster');
      g.box(OH_X1 - 2, ry, rz0 + 2, OH_X1, ry, rz1 - 2, PALETTE.plasterWarm, 'plaster');
    }
    const vaultCol = (step % 4 === 0) ? PALETTE.copperMain : ((step % 2 === 0) ? PALETTE.verdigris : PALETTE.verdigrisDark);
    if (step >= 24) {
      g.box(OH_X0 - 2, ry, rz0, OH_X1 + 2, ry, rz1, PALETTE.copperMain, 'metal');
    } else {
      const band = 4;
      g.box(OH_X0 - 2, ry, rz0, OH_X1 + 2, ry, Math.min(rz0 + band, rz1), vaultCol, 'metal');
      g.box(OH_X0 - 2, ry, Math.max(rz1 - band, rz0), OH_X1 + 2, ry, rz1, vaultCol, 'metal');
    }
  }
  // Brass ridge crest beam
  g.box(OH_X0 - 2, VAULT_TOP, MID_Z - 3, OH_X1 + 2, VAULT_TOP + 1, MID_Z - 1, PALETTE.brassBright, 'metal');

  // Rooftop Harmonic Brass Pipe Cupola (x = 58..78, z = 48..62, y = 90..108)
  g.box(58, VAULT_TOP - 2, 48, 78, VAULT_TOP + 2, 62, PALETTE.walnutDark, 'timber');
  g.box(59, VAULT_TOP + 3, 49, 77, VAULT_TOP + 4, 61, PALETTE.brassMid, 'metal');
  // Central glowing cupola lantern surrounded by 4 corner brass organ pipes
  g.box(66, VAULT_TOP + 5, 53, 70, VAULT_TOP + 9, 57, PALETTE.lampGold, 'emissive_lamp');
  buildPipeColumn(g, 60, 50, VAULT_TOP + 5, CUPOLA_TOP - 2, PALETTE.brassBright, PALETTE.brassDark);
  buildPipeColumn(g, 74, 50, VAULT_TOP + 5, CUPOLA_TOP - 2, PALETTE.brassBright, PALETTE.brassDark);
  buildPipeColumn(g, 60, 58, VAULT_TOP + 5, CUPOLA_TOP - 2, PALETTE.copperBright, PALETTE.brassDark);
  buildPipeColumn(g, 74, 58, VAULT_TOP + 5, CUPOLA_TOP - 2, PALETTE.copperBright, PALETTE.brassDark);
  // Central tallest harmonic spire pipe
  buildPipeColumn(g, 67, 54, VAULT_TOP + 10, CUPOLA_TOP, PALETTE.brassBright, PALETTE.copperMain);

  // Re-clear chimney flue cleanly through the barrel vault slope
  g.clearBox(FLUE_X0, EAVES, FLUE_Z0, FLUE_X1, CHIM_TOP + 2, FLUE_Z1);

  // 9. Interior 1F & 2F Musical Atelier Furnishings & Named Movable Submesh #2
  // 9a. 1F Grand Brass Pipe-Organ Console (x = 48..76, z = 30..40)
  g.box(48, 1, 30, 76, 10, 39, PALETTE.walnutDark, 'timber');
  g.box(50, 9, 36, 74, 10, 40, PALETTE.ivoryKey, 'timber');
  g.box(52, 11, 34, 72, 12, 37, PALETTE.ivoryKey, 'timber');
  // Interior towering brass organ pipes rising behind the console
  for (let ix = 50; ix <= 74; ix += 4) {
    const ih = (ix === 62) ? 30 : ((ix === 58 || ix === 66) ? 27 : 24);
    buildPipeColumn(g, ix, 31, 11, ih, PALETTE.brassBright, PALETTE.brassDark);
  }
  buildBrassLamp(g, 52, 13, 35);
  buildBrassLamp(g, 72, 13, 35);

  // 9b. 1F West Windchest Bellows Box & Named Movable Submesh #2: `organ_bellows_lever`
  g.box(30, 1, 48, 42, 8, 60, PALETTE.walnutMid, 'timber');
  g.box(31, 8, 49, 41, 10, 59, PALETTE.bellowsLeather, 'timber');
  // Pumping walnut-and-brass bellows rocker lever anchored atop the windchest (touching y=10)
  g.box(35, 10, 53, 37, 13, 55, PALETTE.ironDark, BELLOWS_LEVER_KEY);
  g.box(35, 12, 48, 37, 13, 60, PALETTE.walnutDark, BELLOWS_LEVER_KEY);
  g.box(35, 12, 59, 37, 14, 62, PALETTE.brassBright, BELLOWS_LEVER_KEY);

  // 9c. 1F Sheet-Music & Tuning-Fork Counter (x = 34..54, z = 62..67)
  g.box(34, 1, 62, 54, 8, 67, PALETTE.walnutDark, 'timber');
  g.box(33, 9, 61, 55, 9, 68, PALETTE.walnutLight, 'timber');
  g.box(40, 10, 63, 48, 10, 66, PALETTE.ivoryKey, 'timber');
  buildBrassLamp(g, 50, 10, 64);

  // 9d. 2F Harmonic Score Archive Cabinet (storage_harmonic_score_cabinet) & Tuning Desk
  g.box(38, FLOOR2 + 1, 25, 54, FLOOR2 + 14, 31, PALETTE.walnutDark, 'timber');
  g.box(39, FLOOR2 + 14, 25, 53, FLOOR2 + 15, 31, PALETTE.brassMid, 'metal');
  g.box(45, FLOOR2 + 7, 31, 47, FLOOR2 + 9, 31, PALETTE.brassBright, 'metal');
  // 2F Pipe-Tuning Workbench & Warm Lamp (x = 60..80, z = 44..52)
  g.box(60, FLOOR2 + 1, 44, 62, FLOOR2 + 8, 52, PALETTE.walnutDark, 'timber');
  g.box(78, FLOOR2 + 1, 44, 80, FLOOR2 + 8, 52, PALETTE.walnutDark, 'timber');
  g.box(59, FLOOR2 + 9, 43, 81, FLOOR2 + 9, 53, PALETTE.walnutLight, 'timber');
  g.box(64, FLOOR2 + 10, 46, 72, FLOOR2 + 10, 50, PALETTE.brassBright, 'metal');
  buildBrassLamp(g, 76, FLOOR2 + 10, 46);

  // 10. Arched Warm-Amber & Ruby Stained-Glass Windows (8 windows)
  buildOrganWindow(g, 'south', OH_Z1, 48, 12, 4, 11, glassPanes, PALETTE.amberGlass);
  buildOrganWindow(g, 'south', OH_Z1, 88, 12, 4, 11, glassPanes, PALETTE.amberGlass);
  buildOrganWindow(g, 'south', OH_Z1, 68, FLOOR2 + 10, 6, 12, glassPanes, PALETTE.rubyGlass);
  buildOrganWindow(g, 'north', OH_Z0, 42, 12, 5, 11, glassPanes, PALETTE.amberGlass);
  buildOrganWindow(g, 'north', OH_Z0, 92, 12, 5, 11, glassPanes, PALETTE.amberGlass);
  buildOrganWindow(g, 'north', OH_Z0, 46, FLOOR2 + 10, 5, 11, glassPanes, PALETTE.amberGlass);
  buildOrganWindow(g, 'north', OH_Z0, 82, FLOOR2 + 10, 5, 11, glassPanes, PALETTE.rubyGlass);
  buildOrganWindow(g, 'west', OH_X0, 76, FLOOR2 + 10, 5, 11, glassPanes, PALETTE.amberGlass);

  // 11. Burgundy-and-Gold Acoustic Music Banners anchored to solid exterior brass brackets (4 clothParts)
  const bannerSpecs = [
    { x: 54, z: OH_Z1 + 2, yTop: 60, rotY: 0, tint: 0x7d2630, phase: 0.2 },
    { x: 82, z: OH_Z1 + 2, yTop: 60, rotY: 0, tint: 0xe6b84c, phase: 1.1 },
    { x: 64, z: OH_Z0 - 2, yTop: 60, rotY: +Math.PI.toFixed(5), tint: 0x7d2630, phase: 2.0 },
    { x: OH_X1 + 2, z: 78, yTop: 60, rotY: +(Math.PI * 0.5).toFixed(5), tint: 0xe6b84c, phase: 2.9 },
  ];
  for (const b of bannerSpecs) {
    if (b.rotY === 0) {
      g.box(b.x - 3, b.yTop, OH_Z1, b.x + 3, b.yTop, OH_Z1 + 2, PALETTE.brassMid, 'metal');
    } else if (b.rotY > 2) {
      g.box(b.x - 3, b.yTop, OH_Z0 - 2, b.x + 3, b.yTop, OH_Z0, PALETTE.brassMid, 'metal');
    } else {
      g.box(OH_X1, b.yTop, b.z - 3, OH_X1 + 2, b.yTop, b.z + 3, PALETTE.brassMid, 'metal');
    }
    clothParts.push(Object.freeze({
      position: Object.freeze([toLocalX(b.x), toLocalY(b.yTop), toLocalZ(b.z)]),
      size: Object.freeze([0.75, 1.75]),
      rotation: Object.freeze([0, b.rotY, 0]),
      tint: b.tint,
      pin: 'top',
      amplitude: 0.12,
      phase: b.phase,
    }));
  }

  // Native 6.25cm ArchitecturalRelief & Acoustic Walnut/Brass Masonry Detailing
  const fOhX0 = Math.round(OH_X0 * SCALE); // 38
  const fOhX1 = Math.round((OH_X1 + 1) * SCALE) - 1; // 180
  const fOhZ0 = Math.round(OH_Z0 * SCALE); // 32
  const fOhZ1 = Math.round((OH_Z1 + 1) * SCALE) - 1; // 141
  const fMid = Math.round(MID * SCALE); // 109
  const fMidZ = Math.round(MID_Z * SCALE); // 90
  const fEaves = Math.round(EAVES * SCALE); // 106
  const pStone = paint('ashlar', PALETTE.plinthMid);
  const pStoneDk = paint('ashlar', PALETTE.plinthDark);
  const pBrass = paint('metal', PALETTE.brassMid);
  const pWalnut = paint('timber', PALETTE.walnutDark);

  const southFrame = wallFrame(fg, 'front', fOhZ1);
  steppedPier(southFrame, { center: fOhX0 + 4, base: 1, spring: fEaves - 4, half: 3, stone: pStoneDk, trim: pBrass });
  steppedPier(southFrame, { center: fOhX1 - 4, base: 1, spring: fEaves - 4, half: 3, stone: pStoneDk, trim: pBrass });
  archRing(southFrame, { center: fMid, spring: 44, radius: 15, thickness: 3, depth: 3, stone: pStone, joint: pWalnut, key: 'ashlar' });

  const northFrame = wallFrame(fg, 'rear', fOhZ0);
  steppedPier(northFrame, { center: fOhX0 + 4, base: 1, spring: fEaves - 4, half: 3, stone: pStoneDk, trim: pBrass });
  steppedPier(northFrame, { center: fOhX1 - 4, base: 1, spring: fEaves - 4, half: 3, stone: pStoneDk, trim: pBrass });
  archRing(northFrame, { center: fMid, spring: 46, radius: 11, thickness: 2, depth: 2, stone: pStone, joint: pWalnut, key: 'ashlar' });

  const westFrame = wallFrame(fg, 'left', fOhX0);
  steppedPier(westFrame, { center: Math.round(32 * SCALE), base: 1, spring: 76, half: 4, stone: pStoneDk, trim: pBrass });
  archRing(westFrame, { center: fMidZ, spring: 54, radius: 8, thickness: 2, depth: 2, stone: pStone, joint: pWalnut, key: 'ashlar' });

  const eastFrame = wallFrame(fg, 'right', fOhX1);
  steppedPier(eastFrame, { center: fOhZ0 + 8, base: 1, spring: fEaves - 4, half: 2, stone: pStoneDk, trim: pBrass });
  steppedPier(eastFrame, { center: fOhZ1 - 8, base: 1, spring: fEaves - 4, half: 2, stone: pStoneDk, trim: pBrass });
  archRing(eastFrame, { center: fMidZ, spring: 54, radius: 8, thickness: 2, depth: 2, stone: pStone, joint: pWalnut, key: 'ashlar' });

  // Fine 6.25cm brass-and-walnut eave dentil cornice along South & North facades
  for (let fx = fOhX0 + 4; fx <= fOhX1 - 4; fx += 7) {
    fg.box(fx, fEaves - 2, fOhZ1 + 1, fx + 2, fEaves, fOhZ1 + 2, pBrass, 'metal');
    fg.box(fx, fEaves - 2, fOhZ0 - 2, fx + 2, fEaves, fOhZ0 - 1, pBrass, 'metal');
  }
  // Re-clear South recital portal & West chimney flue
  g.clearBox(MID - Math.floor(DOOR_W / 2), 1, OH_Z1 - 4, MID + Math.floor(DOOR_W / 2), DOOR_H, OH_Z1 + 4);
  g.clearBox(FLUE_X0, 8, FLUE_Z0, FLUE_X1, CHIM_TOP + 2, FLUE_Z1);

  ctx.inspectGrid?.(fg, 'root');
  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const handle = finish(id || entryId, fg, effectiveCtx, {
    roughness: 0.80,
    metalness: 0.28,
    groundOffsetY: 0,
    facadePlan,
    interiorMeta,
    glassPanes: Object.freeze(glassPanes),
    clothParts: Object.freeze(clothParts),
    kineticParts,
  });

  // Bind named movable submesh buffers, children, and getObjectByName(node)
  if (handle.object3D && Array.isArray(handle.object3D.buffers)) {
    if (!Array.isArray(handle.object3D.children)) handle.object3D.children = [];
    for (let i = 0; i < handle.object3D.buffers.length; i += 1) {
      const buf = handle.object3D.buffers[i];
      if (buf && (buf.materialKey === BELLOWS_GEAR_KEY || buf.materialKey === BELLOWS_LEVER_KEY)) {
        buf.name = buf.materialKey;
        let child = handle.object3D.children.find((c) => c?.name === buf.materialKey);
        if (!child) {
          child = { name: buf.materialKey, buffers: [buf], children: [] };
          handle.object3D.children.push(child);
        } else if (!child.geometry && !Array.isArray(child.buffers)) {
          child.buffers = [buf];
        }
      }
    }
    if (typeof handle.object3D.getObjectByName !== 'function') {
      handle.object3D.getObjectByName = function getObjectByName(targetName) {
        if (this.name === targetName) return this;
        for (const ch of (this.children || [])) {
          if (ch?.name === targetName) return ch;
          if (typeof ch?.getObjectByName === 'function') {
            const hit = ch.getObjectByName(targetName);
            if (hit) return hit;
          }
        }
        return null;
      };
    }
  }

  handle.entryId = entryId;
  handle.spec = spec;
  handle.facadePlan = facadePlan;
  handle.interiorMeta = interiorMeta;
  handle.furnishingMeta = furnishingMeta;
  handle.kineticParts = kineticParts;
  handle.atomicSpec = atomicSpec;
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

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0,3.4]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[11.625,10.875,8.75],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"hall","x":0,"z":0,"hx":4.65,"hz":3.5,"floorY":0,"ceiling":9.2438}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
