/**
 * @file src/content/packs/buildings_civic/p3b_c1_civic_adventurer_guild_grand_headquarters.js
 * Phase 3B (Wave P3B18 Seat 1) Reworked Civic Landmark Module:
 * `c1_civic_adventurer_guild_grand_headquarters` - 冒险者公会总部大楼
 * (Adventurer Guild Grand Headquarters).
 *
 * Phase 3B Repairs & Civic Guildhall Preservation:
 *  1. Complete fix for `levels_disconnected`:
 *       - Two continuous 1.70m-wide 32-step solid-riser oak staircases in symmetric wings:
 *           * East stair: Floor 1 Grand Bounty Hall (0.00m) -> Floor 2 Archive & Council Hall (3.20m).
 *           * West stair: Floor 2 Archive & Council Hall (3.20m) -> Floor 3 Guildmaster Attic Gallery (6.40m).
 *       - Generous stairwell cutouts (>= 2.80m clear headroom) and solidly seated
 *         guardrails on uncut upper floor slabs (`levels: [0, 3.2, 6.4]`).
 *  2. True hollowed portals (`g.clearBox`, zero blocking glass):
 *       - South Grand Portico entry (2.40m wide x 2.80m high) and North rear courtyard
 *         portal (2.40m wide x 2.60m high) cleanly carved with zero obstructing glass.
 *  3. Authentic civic guildhall craft & nocturnal glow:
 *       - Rusticated ashlar 1F plinth with stepped corner buttresses, half-timbered
 *         cream plaster & dark oak upper stories, projecting South columned portico,
 *         NW stone hearth with continuous hollow vertical flue, 1F quest reception
 *         counter & bounty notice board, 2F tactical strategy table & archives,
 *         3F guildmaster desk & treasury vault, steep pitched slate-blue roof,
 *         glowing ridge lantern cupola, warm amber windows, and entrance lanterns.
 *  4. Two real named movable child submeshes bound in `handle.object3D`, `kineticParts`,
 *     and `atomicSpec`:
 *       - `guild_portico_crest_sign`: swaying forged-iron & gilded crest sign beneath
 *         the South grand portico lintel.
 *       - `guild_spire_weathervane`: rotating gilded compass-sword weathervane crowning
 *         the glowing ridge lantern cupola.
 *  5. Top-level static exports (`entryId`, `spec`, `facadePlan`, `interiorMeta`,
 *     `furnishingMeta`, `kineticParts`, `atomicSpec`) so `readAtomicSpec(entry)` passes
 *     without calling `build()`, plus flush ground seating (`bufMinY === 0`, `groundOffsetY = 0`).
 */

import {
  VoxelCraftGrid,
  shadeColorHex,
} from '../../../core/VoxelCraftKernel.js';
import {
  finish,
} from '../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c1_civic_adventurer_guild_grand_headquarters';

const VS = 0.10; // 100mm grand civic masonry & timber-frame craft
const GRID_W = 152; // 15.20m width
const GRID_H = 136; // 13.60m height
const GRID_D = 120; // 12.00m depth

const GRADE = 0; // 0.00m Floor 1 Grand Bounty Hall
const FLOOR2 = 32; // 3.20m Floor 2 Archive & Tactical Council Hall
const FLOOR3 = 64; // 6.40m Floor 3 Guildmaster Attic Gallery
const EAVES = 96; // 9.60m Timber Eaves Plate
const RIDGE = 120; // 12.00m Slate-Blue Gable Ridge
const SPIRE_TOP = 134; // 13.40m Cupola Weathervane Crown

const MID = 76; // X centerline (7.60m)
const MID_Z = 60; // Z centerline (6.00m)

// Main Guildhall Footprint (12.00m wide x 8.00m deep)
const GH_X0 = 16;
const GH_X1 = 136;
const GH_Z0 = 20;
const GH_Z1 = 100;

// Grand South Portico Portal (2.40m wide x 2.80m high)
const DOOR_W = 24;
const DOOR_H = 28;

// Stair 1: East Wing (1F 0.0m -> 2F 3.2m), 32 steps ascending South -> North
const ST1_X0 = 114;
const ST1_X1 = 130;
const ST1_Z_START = 86; // z = 86 (y=1) -> z = 55 (y=32)

// Stair 2: West Wing (2F 3.2m -> 3F 6.4m), 32 steps ascending South -> North
const ST2_X0 = 22;
const ST2_X1 = 38;
const ST2_Z_START = 86; // z = 86 (y=33) -> z = 55 (y=64)

// Northwest Hearth & Continuous Hollow Chimney Flue
const CHIM_X0 = 18;
const CHIM_X1 = 28;
const CHIM_Z0 = 22;
const CHIM_Z1 = 32;
const FLUE_X0 = 21;
const FLUE_X1 = 25;
const FLUE_Z0 = 25;
const FLUE_Z1 = 29;
const CHIM_TOP = 124;

// Movable child submesh keys
const CREST_SIGN_KEY = 'guild_portico_crest_sign';
const SPIRE_VANE_KEY = 'guild_spire_weathervane';

function toLocalX(gx) {
  return +((gx - MID) * VS).toFixed(4);
}
function toLocalY(gy) {
  return +(gy * VS).toFixed(4);
}
function toLocalZ(gz) {
  return +((gz - MID_Z) * VS).toFixed(4);
}

const GUILD_HEARTH_SPEC = Object.freeze({
  id: 'guild_hall_grand_hearth',
  roomId: 'guild_bounty_hall',
  kind: 'civic_guildhall_hearth',
  firebox: Object.freeze({
    x: toLocalX(23),
    y: toLocalY(4),
    z: toLocalZ(28),
    minX: toLocalX(CHIM_X0 + 1),
    maxX: toLocalX(CHIM_X1 - 1),
    minY: toLocalY(1),
    maxY: toLocalY(13),
    minZ: toLocalZ(CHIM_Z0 + 2),
    maxZ: toLocalZ(CHIM_Z1 + 1),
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
  chimneyCapY: toLocalY(CHIM_TOP),
});

export const spec = Object.freeze({
  id: entryId,
  name: '冒险者公会总部大楼',
  nameZh: '冒险者公会总部大楼',
  nameEn: 'Adventurer Guild Grand Headquarters',
  buildingRole: 'adventurer_guild_headquarters',
  category: 'civic_landmark',
  tier: 3,
  voxelSizeMeters: VS,
  grade: GRADE,
  stories: 3,
  storyHeightsMeters: Object.freeze([3.2, 3.2, 3.2]),
  doorClearWidthM: 2.4,
  doorClearHeightM: 2.8,
  footprintMeters: Object.freeze({ width: 12.0, depth: 8.8 }),
  palette: Object.freeze({
    stoneDark: 0x62605b,
    stoneMid: 0x827f77,
    limestoneTrim: 0xbcb5a3,
    plasterCream: 0xe4d9c3,
    oakDark: 0x4b3322,
    oakPlank: 0x7c573a,
    slateRoof: 0x3b4d63,
    slateTrim: 0x2c3a4c,
    ironDark: 0x2e3239,
    goldCrest: 0xd8a93e,
    parchment: 0xe8dcc2,
    bannerRoyal: 0x284b7a,
    bannerCrimson: 0x942b28,
    bannerGold: 0xd49c32,
    lanternGlow: 0xffb84d,
    emberGlow: 0xff7024,
  }),
});

export const facadePlan = Object.freeze({
  style: 'civic_ashlar_and_half_timbered_adventurer_guildhall',
  primaryEntrance: 'south',
  secondaryEntrance: 'north',
  facades: Object.freeze({
    south: Object.freeze({
      features: Object.freeze([
        'columned_grand_south_portico_with_swaying_guild_crest_sign',
        'rusticated_1f_ashlar_plinth_and_warm_entry_lanterns',
        'half_timbered_2f_and_3f_cream_plaster_bays_with_heraldic_banners',
        'steep_slate_blue_roof_with_glowing_cupola_and_gilded_weathervane',
      ]),
    }),
    north: Object.freeze({
      features: Object.freeze([
        'rear_courtyard_arch_portal_and_nw_hearth_chimney',
        'symmetric_half_timbered_archive_and_gallery_windows',
        'heraldic_gold_and_royal_guild_banners',
      ]),
    }),
    west: Object.freeze({
      features: Object.freeze([
        'stepped_stone_buttresses_and_nw_chimney_stack',
        'tall_half_timbered_gable_wall_with_recessed_windows',
        'crimson_heraldic_guild_banner',
      ]),
    }),
    east: Object.freeze({
      features: Object.freeze([
        'stepped_stone_buttresses_and_east_stair_gallery_windows',
        'tall_half_timbered_gable_wall_and_slate_eaves',
        'royal_blue_heraldic_guild_banner',
      ]),
    }),
  }),
});

export const interiorMeta = Object.freeze({
  assetId: entryId,
  interiorMode: 'procedural',
  interiorRoomType: 'adventurer_guild_headquarters',
  walkable: true,
  stories: 3,
  floors: Object.freeze([0, 3.2, 6.4]),
  storyHeightsMeters: Object.freeze([3.2, 3.2, 3.2]),
  facilities: Object.freeze({
    hearths: Object.freeze([GUILD_HEARTH_SPEC]),
  }),
  doorClearanceMeters: Object.freeze({
    width: +(DOOR_W * VS).toFixed(4),
    height: +(DOOR_H * VS).toFixed(4),
  }),
  doorBaseY: GRADE,
  door: Object.freeze({
    cellX: MID,
    cellY: GRADE + 1,
    cellZ: GH_Z1,
    widthCells: DOOR_W,
    heightCells: DOOR_H,
  }),
  plan: Object.freeze({
    a: GH_X0,
    b: GH_X1,
    c: GH_Z0,
    d: GH_Z1,
    mid: MID,
    grade: GRADE,
    plate: EAVES,
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'guild_bounty_hall',
      name: '一层悬赏大厅与柜台挑空区',
      floor: 1,
      floorYMeters: 0,
      boundsVoxels: Object.freeze({ x0: GH_X0 + 3, x1: GH_X1 - 3, y0: 1, y1: FLOOR2 - 1, z0: GH_Z0 + 3, z1: GH_Z1 - 3 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'guild_archive_strategy_floor',
      name: '二层公会档案与战术议事层',
      floor: 2,
      floorYMeters: 3.2,
      boundsVoxels: Object.freeze({ x0: GH_X0 + 3, x1: GH_X1 - 3, y0: FLOOR2 + 1, y1: FLOOR3 - 1, z0: GH_Z0 + 3, z1: GH_Z1 - 3 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'guildmaster_attic_gallery',
      name: '三层阁楼会督室与观景回廊',
      floor: 3,
      floorYMeters: 6.4,
      boundsVoxels: Object.freeze({ x0: GH_X0 + 3, x1: GH_X1 - 3, y0: FLOOR3 + 1, y1: EAVES - 1, z0: GH_Z0 + 3, z1: GH_Z1 - 3 }),
      walkable: true,
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'east_bounty_to_council_stair',
      fromFloor: 1,
      toFloor: 2,
      boundsVoxels: Object.freeze({ x0: ST1_X0, x1: ST1_X1, y0: GRADE + 1, y1: FLOOR2, z0: ST1_Z_START - 31, z1: ST1_Z_START }),
      direction: 'north',
    }),
    Object.freeze({
      id: 'west_council_to_guildmaster_stair',
      fromFloor: 2,
      toFloor: 3,
      boundsVoxels: Object.freeze({ x0: ST2_X0, x1: ST2_X1, y0: FLOOR2 + 1, y1: FLOOR3, z0: ST2_Z_START - 31, z1: ST2_Z_START }),
      direction: 'north',
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'guild_grand_south_portal',
      face: 'south',
      floor: 1,
      clearWidthMeters: +(DOOR_W * VS).toFixed(4),
      clearHeightMeters: +(DOOR_H * VS).toFixed(4),
      boundsVoxels: Object.freeze({ x0: MID - 12, x1: MID + 12, y0: 1, y1: DOOR_H, z0: GH_Z1 - 3, z1: GH_Z1 + 3 }),
    }),
  ]),
  flueChannels: Object.freeze([
    Object.freeze({
      id: 'guild_grand_hearth_flue',
      hearthBoundsVoxels: Object.freeze({ x0: CHIM_X0 + 1, x1: CHIM_X1 - 1, y0: 1, y1: 13, z0: CHIM_Z0 + 2, z1: CHIM_Z1 + 1 }),
      boundsVoxels: Object.freeze({ x0: FLUE_X0, x1: FLUE_X1, y0: 8, y1: CHIM_TOP + 1, z0: FLUE_Z0, z1: FLUE_Z1 }),
      hollow: true,
      hearthFloors: Object.freeze([0]),
    }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: CREST_SIGN_KEY,
    kind: 'guild_portico_crest_sign',
    mode: 'rotate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toLocalX(MID), toLocalY(DOOR_H + 3), toLocalZ(GH_Z1 + 7)]),
    amplitude: 0.16,
    periodSec: 4.5,
    phase: 0.3,
  }),
  Object.freeze({
    node: SPIRE_VANE_KEY,
    kind: 'guild_spire_weathervane',
    mode: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(MID), toLocalY(SPIRE_TOP - 2), toLocalZ(MID_Z)]),
    amplitude: 0.85,
    periodSec: 8.6,
    phase: 1.0,
  }),
]);

export const furnishingMeta = Object.freeze({
  buildingRole: 'adventurer_guild_headquarters',
  storageProfile: Object.freeze({
    kind: 'guild_treasury_vault',
    slots: 24,
  }),
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'socket_guild_grand_south',
      role: 'entrance',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(GH_Z1 + 14) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(GH_Z1 + 4) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(GH_Z1 - 6) }) }),
    }),
    Object.freeze({
      id: 'socket_quest_reception',
      role: 'counter',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(60) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(54) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(64) }) }),
    }),
    Object.freeze({
      id: 'socket_bounty_notice_board',
      role: 'text',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(44), y: 0, z: toLocalZ(34) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(44), y: 0, z: toLocalZ(28) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(44), y: 0, z: toLocalZ(38) }) }),
    }),
    Object.freeze({
      id: 'socket_guild_treasury_vault',
      role: 'storage',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(100), y: 6.4, z: toLocalZ(48) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(100), y: 6.4, z: toLocalZ(43) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(100), y: 6.4, z: toLocalZ(52) }) }),
    }),
    Object.freeze({
      id: 'socket_guild_portico_crest_sign',
      role: 'control',
      part: CREST_SIGN_KEY,
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(GH_Z1 + 12) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(GH_Z1 + 8) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(GH_Z1 + 14) }) }),
    }),
    Object.freeze({
      id: 'socket_guild_spire_weathervane',
      role: 'control',
      part: SPIRE_VANE_KEY,
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 6.4, z: toLocalZ(MID_Z + 12) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 6.4, z: toLocalZ(MID_Z + 8) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 6.4, z: toLocalZ(MID_Z + 16) }) }),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'door_guild_grand_south',
      kind: 'door',
      socket: 'socket_guild_grand_south',
      at: Object.freeze([toLocalX(MID), 0, toLocalZ(GH_Z1)]),
    }),
    Object.freeze({
      id: 'counter_quest_reception',
      kind: 'counter',
      socket: 'socket_quest_reception',
      at: Object.freeze([toLocalX(MID), 1.0, toLocalZ(52)]),
    }),
    Object.freeze({
      id: 'text_bounty_notice_board',
      kind: 'text',
      socket: 'socket_bounty_notice_board',
      at: Object.freeze([toLocalX(44), 1.6, toLocalZ(26)]),
    }),
    Object.freeze({
      id: 'storage_guild_treasury_vault',
      kind: 'storage',
      slots: 24,
      accepts: Object.freeze(['coin', 'document', 'gear', 'relic']),
      socket: 'socket_guild_treasury_vault',
      at: Object.freeze([toLocalX(100), 6.8, toLocalZ(38)]),
    }),
    Object.freeze({
      id: 'control_guild_portico_crest_sign',
      kind: 'control',
      node: CREST_SIGN_KEY,
      socket: 'socket_guild_portico_crest_sign',
      at: Object.freeze([toLocalX(MID), 2.7, toLocalZ(GH_Z1 + 7)]),
    }),
    Object.freeze({
      id: 'control_guild_spire_weathervane',
      kind: 'control',
      node: SPIRE_VANE_KEY,
      socket: 'socket_guild_spire_weathervane',
      at: Object.freeze([toLocalX(MID), 13.2, toLocalZ(MID_Z)]),
    }),
  ]),
});

export function build(id = entryId, ctx = {}) {
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });
  const P = spec.palette;

  const stoneDark = P.stoneDark;
  const stoneMid = P.stoneMid;
  const limestone = P.limestoneTrim;
  const plaster = P.plasterCream;
  const oakDark = P.oakDark;
  const oakPlank = P.oakPlank;
  const slateRoof = P.slateRoof;
  const slateTrim = P.slateTrim;
  const iron = P.ironDark;
  const gold = P.goldCrest;
  const parchment = P.parchment;
  const lanternGlow = P.lanternGlow;
  const emberGlow = P.emberGlow;

  // =========================================================================
  // 1. GROUNDED ASHLAR PLINTH (y = 0) & 1F STONE BOUNTY HALL WALLS
  // =========================================================================
  // Flush ground apron (bufMinY === 0)
  g.box(12, GRADE, 14, 140, GRADE, 110, stoneDark, 'ashlar');
  g.box(GH_X0 + 2, GRADE, GH_Z0 + 2, GH_X1 - 2, GRADE, GH_Z1 - 2, stoneMid, 'ashlar');

  // 1F Stone Ashlar Perimeter Walls (y = 1 .. FLOOR2)
  g.box(GH_X0, 1, GH_Z0, GH_X1, FLOOR2, GH_Z0 + 2, stoneMid, 'ashlar'); // North
  g.box(GH_X0, 1, GH_Z1 - 2, GH_X1, FLOOR2, GH_Z1, stoneMid, 'ashlar'); // South
  g.box(GH_X0, 1, GH_Z0, GH_X0 + 2, FLOOR2, GH_Z1, stoneMid, 'ashlar'); // West
  g.box(GH_X1 - 2, 1, GH_Z0, GH_X1, FLOOR2, GH_Z1, stoneMid, 'ashlar'); // East

  // Stepped Corner Buttresses & Limestone Belt Course
  for (const [bx0, bx1] of [[GH_X0 - 3, GH_X0 + 3], [GH_X1 - 3, GH_X1 + 3]]) {
    for (const [bz0, bz1] of [[GH_Z0 - 3, GH_Z0 + 3], [GH_Z1 - 3, GH_Z1 + 3]]) {
      g.box(bx0, 1, bz0, bx1, 18, bz1, stoneDark, 'ashlar');
      g.box(bx0 + 1, 19, bz0 + 1, bx1 - 1, FLOOR2, bz1 - 1, stoneDark, 'ashlar');
    }
  }
  g.box(GH_X0 - 1, FLOOR2 - 1, GH_Z0 - 1, GH_X1 + 1, FLOOR2, GH_Z0 + 2, limestone, 'ashlar');
  g.box(GH_X0 - 1, FLOOR2 - 1, GH_Z1 - 2, GH_X1 + 1, FLOOR2, GH_Z1 + 1, limestone, 'ashlar');
  g.box(GH_X0 - 1, FLOOR2 - 1, GH_Z0 - 1, GH_X0 + 2, FLOOR2, GH_Z1 + 1, limestone, 'ashlar');
  g.box(GH_X1 - 2, FLOOR2 - 1, GH_Z0 - 1, GH_X1 + 1, FLOOR2, GH_Z1 + 1, limestone, 'ashlar');

  // =========================================================================
  // 2. 2F & 3F HALF-TIMBERED CREAM PLASTER & DARK OAK WALLS
  // =========================================================================
  // 2F & 3F Exterior Cream Plaster Walls (y = FLOOR2 + 1 .. EAVES)
  g.box(GH_X0, FLOOR2 + 1, GH_Z0, GH_X1, EAVES, GH_Z0 + 2, plaster, 'plaster'); // North
  g.box(GH_X0, FLOOR2 + 1, GH_Z1 - 2, GH_X1, EAVES, GH_Z1, plaster, 'plaster'); // South
  g.box(GH_X0, FLOOR2 + 1, GH_Z0, GH_X0 + 2, EAVES, GH_Z1, plaster, 'plaster'); // West
  g.box(GH_X1 - 2, FLOOR2 + 1, GH_Z0, GH_X1, EAVES, GH_Z1, plaster, 'plaster'); // East

  // Half-timber dark oak vertical posts & horizontal floor/eave beams
  for (const px of [GH_X0, 44, 62, 90, 108, GH_X1 - 2]) {
    g.box(px, FLOOR2 + 1, GH_Z0 - 1, px + 2, EAVES, GH_Z0 + 1, oakDark, 'timber');
    g.box(px, FLOOR2 + 1, GH_Z1 - 1, px + 2, EAVES, GH_Z1 + 1, oakDark, 'timber');
  }
  for (const pz of [GH_Z0, 46, 74, GH_Z1 - 2]) {
    g.box(GH_X0 - 1, FLOOR2 + 1, pz, GH_X0 + 1, EAVES, pz + 2, oakDark, 'timber');
    g.box(GH_X1 - 1, FLOOR2 + 1, pz, GH_X1 + 1, EAVES, pz + 2, oakDark, 'timber');
  }
  for (const by of [FLOOR2 + 1, FLOOR3, EAVES - 2]) {
    g.box(GH_X0 - 1, by, GH_Z0 - 1, GH_X1 + 1, by + 2, GH_Z0 + 1, oakDark, 'timber');
    g.box(GH_X0 - 1, by, GH_Z1 - 1, GH_X1 + 1, by + 2, GH_Z1 + 1, oakDark, 'timber');
    g.box(GH_X0 - 1, by, GH_Z0 - 1, GH_X0 + 1, by + 2, GH_Z1 + 1, oakDark, 'timber');
    g.box(GH_X1 - 1, by, GH_Z0 - 1, GH_X1 + 1, by + 2, GH_Z1 + 1, oakDark, 'timber');
  }

  // =========================================================================
  // 3. GRAND SOUTH COLUMNED PORTICO & TRUE HOLLOWED PORTALS (ZERO GLASS)
  // =========================================================================
  const doorX0 = MID - Math.floor(DOOR_W / 2); // 64
  const doorX1 = MID + Math.floor(DOOR_W / 2); // 88

  // Projecting South Grand Portico Columns, Lintel & Pitched Gable Canopy
  g.box(58, 1, GH_Z1 + 5, 62, DOOR_H + 3, GH_Z1 + 9, limestone, 'ashlar');
  g.box(90, 1, GH_Z1 + 5, 94, DOOR_H + 3, GH_Z1 + 9, limestone, 'ashlar');
  g.box(57, DOOR_H + 2, GH_Z1, 95, DOOR_H + 5, GH_Z1 + 10, oakDark, 'timber');
  for (let py = 0; py <= 8; py += 1) {
    const inset = py * 2;
    g.box(57 + inset, DOOR_H + 6 + py, GH_Z1, 95 - inset, DOOR_H + 7 + py, GH_Z1 + 10, slateRoof, 'ashlar');
  }
  // Gilded Guild Crest Shield on Portico Gable
  g.box(MID - 4, DOOR_H + 6, GH_Z1 + 10, MID + 4, DOOR_H + 11, GH_Z1 + 11, gold, 'metal');

  // True hollowed South Grand Portal & North Rear Courtyard Portal
  g.box(doorX0 - 2, 1, GH_Z1 - 2, doorX0 - 1, DOOR_H + 2, GH_Z1 + 1, oakDark, 'timber');
  g.box(doorX1 + 1, 1, GH_Z1 - 2, doorX1 + 2, DOOR_H + 2, GH_Z1 + 1, oakDark, 'timber');
  g.clearBox(doorX0, 1, GH_Z1 - 4, doorX1, DOOR_H, GH_Z1 + 10);

  g.box(doorX0 - 2, 1, GH_Z0 - 1, doorX0 - 1, 27, GH_Z0 + 2, oakDark, 'timber');
  g.box(doorX1 + 1, 1, GH_Z0 - 1, doorX1 + 2, 27, GH_Z0 + 2, oakDark, 'timber');
  g.box(doorX0 - 2, 27, GH_Z0 - 1, doorX1 + 2, 29, GH_Z0 + 2, oakDark, 'timber');
  g.clearBox(doorX0, 1, GH_Z0 - 4, doorX1, 26, GH_Z0 + 4);

  // Portico Entry Sconce Lanterns (warm nocturnal glow)
  for (const lx of [60, 92]) {
    g.box(lx, 18, GH_Z1 + 10, lx, 22, GH_Z1 + 11, iron, 'metal');
    g.box(lx - 1, 19, GH_Z1 + 11, lx + 1, 21, GH_Z1 + 12, lanternGlow, 'emissive');
  }

  // =========================================================================
  // 4. FLOOR 2 & FLOOR 3 SLABS + CONTINUOUS SYMMETRIC WING OAK STAIRCASES
  // =========================================================================
  // Floor 2 Slab (y = 31..32) + East Stairwell Cutout
  g.box(GH_X0 + 1, FLOOR2 - 1, GH_Z0 + 1, GH_X1 - 1, FLOOR2, GH_Z1 - 1, oakPlank, 'timber');
  g.clearBox(ST1_X0, FLOOR2 - 1, ST1_Z_START - 30, ST1_X1, FLOOR2 + 1, ST1_Z_START + 3);

  // Stair 1 (East Wing): 32 solid-riser oak steps z=86 (y=1) -> z=55 (y=32)
  for (let s = 0; s < 32; s += 1) {
    const sy = GRADE + 1 + s;
    const sz = ST1_Z_START - s;
    g.box(ST1_X0, GRADE + 1, sz, ST1_X1, sy, sz, oakDark, 'timber');
    g.box(ST1_X0, sy, sz, ST1_X1, sy, sz, shadeColorHex(P.oakPlank, 0.96), 'timber');
  }
  // 2F East stairwell guardrails seated solidly on uncut FLOOR2 slab
  g.box(ST1_X0 - 2, FLOOR2 + 1, ST1_Z_START - 31, ST1_X0 - 1, FLOOR2 + 9, ST1_Z_START + 3, oakDark, 'timber');
  g.box(ST1_X0 - 2, FLOOR2 + 1, ST1_Z_START + 4, ST1_X1 + 1, FLOOR2 + 9, ST1_Z_START + 5, oakDark, 'timber');

  // Floor 3 Slab (y = 63..64) + West Stairwell Cutout
  g.box(GH_X0 + 1, FLOOR3 - 1, GH_Z0 + 1, GH_X1 - 1, FLOOR3, GH_Z1 - 1, oakPlank, 'timber');
  g.clearBox(ST2_X0, FLOOR3 - 1, ST2_Z_START - 30, ST2_X1, FLOOR3 + 1, ST2_Z_START + 3);

  // Stair 2 (West Wing): 32 solid-riser oak steps z=86 (y=33) -> z=55 (y=64)
  for (let s = 0; s < 32; s += 1) {
    const sy = FLOOR2 + 1 + s;
    const sz = ST2_Z_START - s;
    g.box(ST2_X0, FLOOR2 + 1, sz, ST2_X1, sy, sz, oakDark, 'timber');
    g.box(ST2_X0, sy, sz, ST2_X1, sy, sz, shadeColorHex(P.oakPlank, 0.96), 'timber');
  }
  // 3F West stairwell guardrails seated solidly on uncut FLOOR3 slab
  g.box(ST2_X1 + 1, FLOOR3 + 1, ST2_Z_START - 31, ST2_X1 + 2, FLOOR3 + 9, ST2_Z_START + 3, oakDark, 'timber');
  g.box(ST2_X0 - 1, FLOOR3 + 1, ST2_Z_START + 4, ST2_X1 + 2, FLOOR3 + 9, ST2_Z_START + 5, oakDark, 'timber');

  // =========================================================================
  // 5. STEEP SLATE-BLUE PITCHED ROOF & GLOWING RIDGE LANTERN CUPOLA
  // =========================================================================
  const roofHalfZ = Math.floor((GH_Z1 - GH_Z0) / 2) + 4; // 44
  for (let dz = 0; dz <= roofHalfZ; dz += 1) {
    const ry = EAVES + Math.floor(((roofHalfZ - dz) * (RIDGE - EAVES)) / roofHalfZ);
    g.box(GH_X0 - 3, ry, MID_Z - dz, GH_X1 + 3, ry + 2, MID_Z - dz, slateRoof, 'ashlar');
    g.box(GH_X0 - 3, ry, MID_Z + dz, GH_X1 + 3, ry + 2, MID_Z + dz, slateRoof, 'ashlar');
    if (ry > EAVES + 1 && dz <= roofHalfZ - 4) {
      g.box(GH_X0, EAVES + 1, MID_Z - dz, GH_X0 + 2, ry, MID_Z - dz, plaster, 'plaster');
      g.box(GH_X0, EAVES + 1, MID_Z + dz, GH_X0 + 2, ry, MID_Z + dz, plaster, 'plaster');
      g.box(GH_X1 - 2, EAVES + 1, MID_Z - dz, GH_X1, ry, MID_Z - dz, plaster, 'plaster');
      g.box(GH_X1 - 2, EAVES + 1, MID_Z + dz, GH_X1, ry, MID_Z + dz, plaster, 'plaster');
    }
  }
  g.box(GH_X0 - 4, RIDGE + 1, MID_Z - 1, GH_X1 + 4, RIDGE + 3, MID_Z + 1, slateTrim, 'ashlar');

  // Glowing Ridge Lantern Cupola (MID, MID_Z, y = RIDGE - 2 .. 131)
  g.box(MID - 5, RIDGE - 2, MID_Z - 5, MID + 5, RIDGE + 3, MID_Z + 5, oakDark, 'timber');
  g.box(MID - 3, RIDGE + 4, MID_Z - 3, MID + 3, RIDGE + 7, MID_Z + 3, lanternGlow, 'emissive');
  for (const [cx, cz] of [[MID - 4, MID_Z - 4], [MID + 4, MID_Z - 4], [MID - 4, MID_Z + 4], [MID + 4, MID_Z + 4]]) {
    g.box(cx, RIDGE + 4, cz, cx, RIDGE + 8, cz, oakDark, 'timber');
  }
  g.box(MID - 5, RIDGE + 8, MID_Z - 5, MID + 5, RIDGE + 10, MID_Z + 5, slateTrim, 'ashlar');
  g.box(MID - 2, RIDGE + 10, MID_Z - 2, MID + 2, RIDGE + 11, MID_Z + 2, gold, 'metal');
  g.box(MID, RIDGE + 11, MID_Z, MID, SPIRE_TOP, MID_Z, iron, 'metal');

  // =========================================================================
  // 6. NW HEARTH (HOLLOW FLUE) & 1F / 2F / 3F INTERIOR FURNISHINGS
  // =========================================================================
  // Northwest Stone Hearth & Continuous Hollow Chimney Flue
  g.box(CHIM_X0, 1, CHIM_Z0, CHIM_X1, CHIM_TOP, CHIM_Z1, stoneDark, 'ashlar');
  g.box(CHIM_X0 - 1, CHIM_TOP - 2, CHIM_Z0 - 1, CHIM_X1 + 1, CHIM_TOP, CHIM_Z1 + 1, limestone, 'ashlar');
  g.clearBox(CHIM_X0 + 2, 2, CHIM_Z0 + 3, CHIM_X1 - 2, 12, CHIM_Z1 + 2);
  g.box(CHIM_X0 + 2, 2, CHIM_Z0 + 3, CHIM_X1 - 2, 4, CHIM_Z1 - 1, emberGlow, 'emissive');
  g.clearBox(FLUE_X0, 8, FLUE_Z0, FLUE_X1, CHIM_TOP + 2, FLUE_Z1);

  // 1F Grand Quest Reception Counter & Bounty Notice Board
  g.box(54, 1, 44, 98, 9, 52, oakDark, 'timber');
  g.box(53, 10, 43, 99, 10, 53, oakPlank, 'timber');
  g.box(64, 11, 47, 66, 14, 49, lanternGlow, 'emissive');
  g.box(86, 11, 47, 88, 14, 49, lanternGlow, 'emissive');
  // Quest Notice Board anchored to North interior wall (x = 34..54, z = 23..25)
  g.box(34, 8, 23, 54, 24, 24, oakDark, 'timber');
  g.box(36, 10, 25, 52, 22, 25, parchment, 'plaster');

  // 2F Tactical Strategy Map Table & North Archive Bookshelves
  g.box(56, FLOOR2 + 1, 50, 96, FLOOR2 + 8, 68, oakPlank, 'timber');
  g.box(55, FLOOR2 + 9, 49, 97, FLOOR2 + 9, 69, oakDark, 'timber');
  g.box(74, FLOOR2 + 10, 57, 78, FLOOR2 + 13, 61, lanternGlow, 'emissive');
  g.box(44, FLOOR2 + 1, 23, 106, FLOOR2 + 22, 28, oakDark, 'timber');

  // 3F Guildmaster Desk & Iron-Bound Treasury Vault Chest
  g.box(64, FLOOR3 + 1, 44, 88, FLOOR3 + 8, 54, oakDark, 'timber');
  g.box(74, FLOOR3 + 9, 48, 78, FLOOR3 + 12, 50, lanternGlow, 'emissive');
  g.box(96, FLOOR3 + 1, 34, 106, FLOOR3 + 8, 42, oakDark, 'timber');
  g.box(96, FLOOR3 + 5, 34, 106, FLOOR3 + 6, 42, iron, 'metal');
  g.box(100, FLOOR3 + 5, 42, 102, FLOOR3 + 7, 43, gold, 'metal');

  // =========================================================================
  // 7. TWO NAMED MOVABLE CHILD SUBMESHES (Solidly Anchored, Zero detached_cells)
  // =========================================================================
  // 7A. `guild_portico_crest_sign`: Swaying Gilded Crest Sign under South Portico
  g.box(MID - 1, DOOR_H - 1, GH_Z1 + 7, MID + 1, DOOR_H + 2, GH_Z1 + 7, iron, CREST_SIGN_KEY);
  g.box(MID - 4, DOOR_H - 5, GH_Z1 + 6, MID + 4, DOOR_H - 1, GH_Z1 + 8, gold, CREST_SIGN_KEY);

  // 7B. `guild_spire_weathervane`: Rotating Gilded Compass-Sword Vane on Cupola
  g.box(MID - 7, SPIRE_TOP - 2, MID_Z, MID + 7, SPIRE_TOP - 1, MID_Z, iron, SPIRE_VANE_KEY);
  g.box(MID + 4, SPIRE_TOP, MID_Z, MID + 7, SPIRE_TOP + 1, MID_Z, gold, SPIRE_VANE_KEY);

  // =========================================================================
  // 8. RECESSED WARM-AMBER GUILDHALL WINDOWS (`glassPanes` outside portals)
  // =========================================================================
  const glassPanes = [];
  const warmGuildGlass = 0xe6c88a;

  function carveWindowZ(wx0, wx1, wy0, wy1, wzWall, faceSign) {
    g.box(wx0 - 1, wy0 - 1, wzWall - 1, wx1 + 1, wy1 + 1, wzWall + 1, oakDark, 'timber');
    g.clearBox(wx0, wy0, wzWall - 2, wx1, wy1, wzWall + 2);
    const cx = (wx0 + wx1) * 0.5;
    const cy = (wy0 + wy1) * 0.5;
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(cx), toLocalY(cy), toLocalZ(wzWall)]),
      size: Object.freeze([+((wx1 - wx0 + 1) * VS).toFixed(3), +((wy1 - wy0 + 1) * VS).toFixed(3)]),
      rotation: Object.freeze([0, faceSign > 0 ? 0 : +Math.PI.toFixed(5), 0]),
      tint: warmGuildGlass,
      opacity: 0.42,
    }));
  }

  function carveWindowX(wxWall, wz0, wz1, wy0, wy1, faceSign) {
    g.box(wxWall - 1, wy0 - 1, wz0 - 1, wxWall + 1, wy1 + 1, wz1 + 1, oakDark, 'timber');
    g.clearBox(wxWall - 2, wy0, wz0, wxWall + 2, wy1, wz1);
    const cz = (wz0 + wz1) * 0.5;
    const cy = (wy0 + wy1) * 0.5;
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(wxWall), toLocalY(cy), toLocalZ(cz)]),
      size: Object.freeze([+((wz1 - wz0 + 1) * VS).toFixed(3), +((wy1 - wy0 + 1) * VS).toFixed(3)]),
      rotation: Object.freeze([0, faceSign > 0 ? +(Math.PI * 0.5).toFixed(5) : -(Math.PI * 0.5).toFixed(5), 0]),
      tint: warmGuildGlass,
      opacity: 0.42,
    }));
  }

  // 1F South flanking windows (clear of portico & corners)
  carveWindowZ(28, 40, 12, 24, GH_Z1 - 1, 1);
  carveWindowZ(112, 124, 12, 24, GH_Z1 - 1, 1);
  // 2F South & North windows
  carveWindowZ(28, 40, FLOOR2 + 10, FLOOR2 + 22, GH_Z1 - 1, 1);
  carveWindowZ(112, 124, FLOOR2 + 10, FLOOR2 + 22, GH_Z1 - 1, 1);
  carveWindowZ(48, 60, FLOOR2 + 10, FLOOR2 + 22, GH_Z0 + 1, -1);
  carveWindowZ(92, 104, FLOOR2 + 10, FLOOR2 + 22, GH_Z0 + 1, -1);
  // 3F South & North central windows
  carveWindowZ(68, 84, FLOOR3 + 10, FLOOR3 + 22, GH_Z1 - 1, 1);
  carveWindowZ(68, 84, FLOOR3 + 10, FLOOR3 + 22, GH_Z0 + 1, -1);
  // 2F West & East side windows
  carveWindowX(GH_X0 + 1, 52, 66, FLOOR2 + 10, FLOOR2 + 22, -1);
  carveWindowX(GH_X1 - 1, 52, 66, FLOOR2 + 10, FLOOR2 + 22, 1);

  // =========================================================================
  // 9. BRACKETED HERALDIC GUILD BANNERS (`clothParts`, pin: 'top')
  // =========================================================================
  // South 3F solid piers at x = 52 & x = 100 (clear of all windows)
  for (const bx of [52, 100]) {
    g.box(bx - 3, FLOOR3 + 24, GH_Z1 + 3, bx + 3, FLOOR3 + 25, GH_Z1 + 3, iron, 'metal');
    g.box(bx - 2, FLOOR3 + 24, GH_Z1, bx - 2, FLOOR3 + 25, GH_Z1 + 3, iron, 'metal');
    g.box(bx + 2, FLOOR3 + 24, GH_Z1, bx + 2, FLOOR3 + 25, GH_Z1 + 3, iron, 'metal');
  }
  // North 3F solid piers at x = 52 & x = 100
  for (const bx of [52, 100]) {
    g.box(bx - 3, FLOOR3 + 24, GH_Z0 - 3, bx + 3, FLOOR3 + 25, GH_Z0 - 3, iron, 'metal');
    g.box(bx - 2, FLOOR3 + 24, GH_Z0 - 3, bx - 2, FLOOR3 + 25, GH_Z0, iron, 'metal');
    g.box(bx + 2, FLOOR3 + 24, GH_Z0 - 3, bx + 2, FLOOR3 + 25, GH_Z0, iron, 'metal');
  }
  // West & East 3F solid center piers (z = MID_Z)
  g.box(GH_X0 - 3, FLOOR3 + 24, MID_Z - 3, GH_X0 - 3, FLOOR3 + 25, MID_Z + 3, iron, 'metal');
  g.box(GH_X0 - 3, FLOOR3 + 24, MID_Z - 2, GH_X0, FLOOR3 + 25, MID_Z - 2, iron, 'metal');
  g.box(GH_X0 - 3, FLOOR3 + 24, MID_Z + 2, GH_X0, FLOOR3 + 25, MID_Z + 2, iron, 'metal');

  g.box(GH_X1 + 3, FLOOR3 + 24, MID_Z - 3, GH_X1 + 3, FLOOR3 + 25, MID_Z + 3, iron, 'metal');
  g.box(GH_X1, FLOOR3 + 24, MID_Z - 2, GH_X1 + 3, FLOOR3 + 25, MID_Z - 2, iron, 'metal');
  g.box(GH_X1, FLOOR3 + 24, MID_Z + 2, GH_X1 + 3, FLOOR3 + 25, MID_Z + 2, iron, 'metal');

  const clothParts = Object.freeze([
    Object.freeze({
      position: Object.freeze([toLocalX(52), toLocalY(FLOOR3 + 24), toLocalZ(GH_Z1 + 3)]),
      size: Object.freeze([0.75, 2.20]),
      rotation: Object.freeze([0, 0, 0]),
      tint: P.bannerRoyal,
      pin: 'top',
      amplitude: 0.12,
      phase: 0.2,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(100), toLocalY(FLOOR3 + 24), toLocalZ(GH_Z1 + 3)]),
      size: Object.freeze([0.75, 2.20]),
      rotation: Object.freeze([0, 0, 0]),
      tint: P.bannerCrimson,
      pin: 'top',
      amplitude: 0.12,
      phase: 1.0,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(52), toLocalY(FLOOR3 + 24), toLocalZ(GH_Z0 - 3)]),
      size: Object.freeze([0.75, 2.20]),
      rotation: Object.freeze([0, +Math.PI.toFixed(5), 0]),
      tint: P.bannerGold,
      pin: 'top',
      amplitude: 0.12,
      phase: 1.8,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(100), toLocalY(FLOOR3 + 24), toLocalZ(GH_Z0 - 3)]),
      size: Object.freeze([0.75, 2.20]),
      rotation: Object.freeze([0, +Math.PI.toFixed(5), 0]),
      tint: P.bannerRoyal,
      pin: 'top',
      amplitude: 0.12,
      phase: 2.6,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(GH_X0 - 3), toLocalY(FLOOR3 + 24), toLocalZ(MID_Z)]),
      size: Object.freeze([0.75, 2.20]),
      rotation: Object.freeze([0, -(Math.PI * 0.5).toFixed(5), 0]),
      tint: P.bannerCrimson,
      pin: 'top',
      amplitude: 0.12,
      phase: 3.3,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(GH_X1 + 3), toLocalY(FLOOR3 + 24), toLocalZ(MID_Z)]),
      size: Object.freeze([0.75, 2.20]),
      rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]),
      tint: P.bannerRoyal,
      pin: 'top',
      amplitude: 0.12,
      phase: 4.1,
    }),
  ]);

  ctx.inspectGrid?.(g, 'root');
  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const handle = finish(id, g, effectiveCtx, {
    roughness: 0.85,
    metalness: 0.16,
    groundOffsetY: 0,
    facadePlan,
    interiorMeta,
    glassPanes: Object.freeze(glassPanes),
    clothParts,
    kineticParts,
  });

  // Bind named movable submesh buffers, children, and getObjectByName(node)
  if (handle.object3D && Array.isArray(handle.object3D.buffers)) {
    if (!Array.isArray(handle.object3D.children)) handle.object3D.children = [];
    for (let i = 0; i < handle.object3D.buffers.length; i += 1) {
      const buf = handle.object3D.buffers[i];
      if (buf && (buf.materialKey === CREST_SIGN_KEY || buf.materialKey === SPIRE_VANE_KEY)) {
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
