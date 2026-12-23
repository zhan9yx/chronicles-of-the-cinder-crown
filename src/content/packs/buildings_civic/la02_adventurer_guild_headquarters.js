/**
 * @file src/content/packs/buildings_civic/la02_adventurer_guild_headquarters.js
 * Unified Variant B Upgrade:
 * `c1_civic_adventurer_guild_grand_headquarters` - 冒险者公会总部大楼
 * (Adventurer Guild Grand Headquarters) at 0.0625m (1/16m) pitch.
 *
 * Preserved Civic Guildhall Structure & Variant B Sculptural Upgrades:
 *  1. Complete `levels_disconnected = 0` connectivity:
 *       - Two continuous 1.69m-wide 51-step solid-riser oak staircases in symmetric wings:
 *           * East stair: Floor 1 Grand Bounty Hall (0.00m) -> Floor 2 Archive & Council Hall (3.19m).
 *           * West stair: Floor 2 Archive & Council Hall (3.19m) -> Floor 3 Guildmaster Attic Gallery (6.38m).
 *       - Generous stairwell cutouts and solidly seated guardrails on uncut upper floor slabs.
 *  2. True hollowed portals (`g.clearBox`, zero blocking glass):
 *       - South Grand Portico entry (2.38m wide x 2.81m high) and North rear courtyard portal.
 *  3. Authentic civic guildhall craft with `paint()` & `ArchitecturalRelief`:
 *       - Rusticated ashlar 1F plinth with stepped piers (`steppedPier`), stepped corner buttresses,
 *         half-timbered cream plaster & dark oak upper stories, relieving arches (`archRing`),
 *         deep stone window sills & mullions, timber eave rafters, projecting South columned portico,
 *         NW stone hearth with continuous hollow vertical flue & corbelled chimney cap, steep pitched
 *         slate-blue tile roof, glowing ridge lantern cupola, warm amber windows, and entrance lanterns.
 *  4. Two real named movable child submeshes bound in `handle.object3D`, `kineticParts`,
 *     and `atomicSpec`: `guild_portico_crest_sign` and `guild_spire_weathervane`.
 *  5. Top-level static exports (`entryId`, `spec`, `facadePlan`, `interiorMeta`,
 *     `furnishingMeta`, `kineticParts`, `atomicSpec`) with flush ground seating (`groundOffsetY = 0`).
 */

import {
  VoxelCraftGrid,
  shadeColorHex,
} from '../../../core/VoxelCraftKernel.js';
import {
  finish,
  paint,
} from '../../../core/VoxelV3SurfaceCraft.js';
import {
  wallFrame,
  archRing,
  steppedPier,
} from '../../../core/ArchitecturalRelief.js';

export const entryId = 'c1_civic_adventurer_guild_grand_headquarters';

const VS = 0.0625; // 1/16m Unified Variant B craft pitch (S = 1.6 vs 0.10m baseline)
const S = (v) => Math.round(v * 1.6);

const GRID_W = 244; // 15.25m width
const GRID_H = 218; // 13.625m height
const GRID_D = 192; // 12.00m depth

const GRADE = 0; // 0.00m Floor 1 Grand Bounty Hall
const FLOOR2 = 51; // 3.1875m Floor 2 Archive & Tactical Council Hall
const FLOOR3 = 102; // 6.375m Floor 3 Guildmaster Attic Gallery
const EAVES = 154; // 9.625m Timber Eaves Plate
const RIDGE = 192; // 12.00m Slate-Blue Gable Ridge
const SPIRE_TOP = 214; // 13.375m Cupola Weathervane Crown

const MID = 122; // X centerline (7.625m)
const MID_Z = 96; // Z centerline (6.00m)

// Main Guildhall Footprint (12.00m wide x 8.00m deep)
const GH_X0 = 26;
const GH_X1 = 218;
const GH_Z0 = 32;
const GH_Z1 = 160;

// Grand South Portico Portal (2.375m wide x 2.8125m high)
const DOOR_W = 38;
const DOOR_H = 45;

// Stair 1: East Wing (1F 0.0m -> 2F 3.19m), 51 steps ascending South -> North
const ST1_X0 = 182;
const ST1_X1 = 208;
const ST1_Z_START = 138; // z = 138 (y=1) -> z = 88 (y=51)

// Stair 2: West Wing (2F 3.19m -> 3F 6.38m), 51 steps ascending South -> North
const ST2_X0 = 35;
const ST2_X1 = 61;
const ST2_Z_START = 138; // z = 138 (y=52) -> z = 88 (y=102)

// Northwest Hearth & Continuous Hollow Chimney Flue
const CHIM_X0 = 29;
const CHIM_X1 = 45;
const CHIM_Z0 = 35;
const CHIM_Z1 = 51;
const FLUE_X0 = 34;
const FLUE_X1 = 40;
const FLUE_Z0 = 40;
const FLUE_Z1 = 46;
const CHIM_TOP = 198;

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
    x: toLocalX(37),
    y: toLocalY(6),
    z: toLocalZ(45),
    minX: toLocalX(CHIM_X0 + 2),
    maxX: toLocalX(CHIM_X1 - 2),
    minY: toLocalY(1),
    maxY: toLocalY(21),
    minZ: toLocalZ(CHIM_Z0 + 3),
    maxZ: toLocalZ(CHIM_Z1 + 2),
  }),
  flue: Object.freeze({
    continuousHollow: true,
    minX: toLocalX(FLUE_X0),
    maxX: toLocalX(FLUE_X1),
    minZ: toLocalZ(FLUE_Z0),
    maxZ: toLocalZ(FLUE_Z1),
    bottomY: toLocalY(13),
    topY: toLocalY(CHIM_TOP + 2),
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
  compactStructure: true,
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
      boundsVoxels: Object.freeze({ x0: GH_X0 + 5, x1: GH_X1 - 5, y0: 1, y1: FLOOR2 - 1, z0: GH_Z0 + 5, z1: GH_Z1 - 5 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'guild_archive_strategy_floor',
      name: '二层公会档案与战术议事层',
      floor: 2,
      floorYMeters: 3.2,
      boundsVoxels: Object.freeze({ x0: GH_X0 + 5, x1: GH_X1 - 5, y0: FLOOR2 + 1, y1: FLOOR3 - 1, z0: GH_Z0 + 5, z1: GH_Z1 - 5 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'guildmaster_attic_gallery',
      name: '三层阁楼会督室与观景回廊',
      floor: 3,
      floorYMeters: 6.4,
      boundsVoxels: Object.freeze({ x0: GH_X0 + 5, x1: GH_X1 - 5, y0: FLOOR3 + 1, y1: EAVES - 1, z0: GH_Z0 + 5, z1: GH_Z1 - 5 }),
      walkable: true,
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'east_bounty_to_council_stair',
      fromFloor: 1,
      toFloor: 2,
      boundsVoxels: Object.freeze({ x0: ST1_X0, x1: ST1_X1, y0: GRADE + 1, y1: FLOOR2, z0: ST1_Z_START - 50, z1: ST1_Z_START }),
      direction: 'north',
    }),
    Object.freeze({
      id: 'west_council_to_guildmaster_stair',
      fromFloor: 2,
      toFloor: 3,
      boundsVoxels: Object.freeze({ x0: ST2_X0, x1: ST2_X1, y0: FLOOR2 + 1, y1: FLOOR3, z0: ST2_Z_START - 50, z1: ST2_Z_START }),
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
      boundsVoxels: Object.freeze({ x0: MID - 19, x1: MID + 19, y0: 1, y1: DOOR_H, z0: GH_Z1 - 5, z1: GH_Z1 + 5 }),
    }),
  ]),
  flueChannels: Object.freeze([
    Object.freeze({
      id: 'guild_grand_hearth_flue',
      hearthBoundsVoxels: Object.freeze({ x0: CHIM_X0 + 2, x1: CHIM_X1 - 2, y0: 1, y1: 21, z0: CHIM_Z0 + 3, z1: CHIM_Z1 + 2 }),
      boundsVoxels: Object.freeze({ x0: FLUE_X0, x1: FLUE_X1, y0: 13, y1: CHIM_TOP + 2, z0: FLUE_Z0, z1: FLUE_Z1 }),
      hollow: true,
      hearthFloors: Object.freeze([0]),
    }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: CREST_SIGN_KEY,
    kind: 'guild_portico_crest_sign',
    mode: 'oscillate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toLocalX(MID), toLocalY(DOOR_H + 5), toLocalZ(GH_Z1 + 11)]),
    amplitude: 0.16,
    periodSec: 4.5,
    phase: 0.3,
  }),
  Object.freeze({
    node: SPIRE_VANE_KEY,
    kind: 'guild_spire_weathervane',
    mode: 'oscillate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(MID), toLocalY(SPIRE_TOP - 3), toLocalZ(MID_Z)]),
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
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(GH_Z1 + 22) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(GH_Z1 + 6) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(GH_Z1 - 10) }) }),
    }),
    Object.freeze({
      id: 'socket_quest_reception',
      role: 'counter',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(S(60)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(S(54)) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(S(64)) }) }),
    }),
    Object.freeze({
      id: 'socket_bounty_notice_board',
      role: 'text',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(S(44)), y: 0, z: toLocalZ(S(34)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(S(44)), y: 0, z: toLocalZ(S(28)) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(S(44)), y: 0, z: toLocalZ(S(38)) }) }),
    }),
    Object.freeze({
      id: 'socket_guild_treasury_vault',
      role: 'storage',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(S(100)), y: 6.4, z: toLocalZ(S(48)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(S(100)), y: 6.4, z: toLocalZ(S(43)) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(S(100)), y: 6.4, z: toLocalZ(S(52)) }) }),
    }),
    Object.freeze({
      id: 'socket_guild_portico_crest_sign',
      role: 'control',
      part: CREST_SIGN_KEY,
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(GH_Z1 + 19) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(GH_Z1 + 13) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(GH_Z1 + 22) }) }),
    }),
    Object.freeze({
      id: 'socket_guild_spire_weathervane',
      role: 'control',
      part: SPIRE_VANE_KEY,
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 6.4, z: toLocalZ(MID_Z + 19) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 6.4, z: toLocalZ(MID_Z + 13) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 6.4, z: toLocalZ(MID_Z + 26) }) }),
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
      at: Object.freeze([toLocalX(MID), 1.0, toLocalZ(S(52))]),
    }),
    Object.freeze({
      id: 'text_bounty_notice_board',
      kind: 'text',
      socket: 'socket_bounty_notice_board',
      at: Object.freeze([toLocalX(S(44)), 1.6, toLocalZ(S(26))]),
    }),
    Object.freeze({
      id: 'storage_guild_treasury_vault',
      kind: 'storage',
      slots: 24,
      accepts: Object.freeze(['coin', 'document', 'gear', 'relic']),
      socket: 'socket_guild_treasury_vault',
      at: Object.freeze([toLocalX(S(100)), 6.8, toLocalZ(S(38))]),
    }),
    Object.freeze({
      id: 'control_guild_portico_crest_sign',
      kind: 'control',
      node: CREST_SIGN_KEY,
      socket: 'socket_guild_portico_crest_sign',
      at: Object.freeze([toLocalX(MID), 2.7, toLocalZ(GH_Z1 + 11)]),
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

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const lodLevel = ctx?.lodLevel ?? ctx?.lod ?? 0;
  const isFar = lodLevel >= 1;
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });
  const P = spec.palette;

  const pStoneDark = paint('ashlar', P.stoneDark);
  const pStoneMid = paint('ashlar', P.stoneMid);
  const pLimestone = paint('ashlar', P.limestoneTrim);
  const pPlaster = paint('plaster', P.plasterCream);
  const pOakDark = paint('timber', P.oakDark);
  const pOakPlank = paint('timber', P.oakPlank);
  const pOakTread = paint('timber', shadeColorHex(P.oakPlank, 0.96));
  const pSlateRoof = paint('tile', P.slateRoof);
  const pSlateTrim = paint('tile', P.slateTrim);
  const pIron = paint('metal', P.ironDark);
  const pGold = paint('metal', P.goldCrest);
  const pParchment = paint('plaster', P.parchment);
  const lanternGlow = P.lanternGlow;
  const emberGlow = P.emberGlow;

  const wallT = 4;

  // =========================================================================
  // 1. GROUNDED ASHLAR PLINTH (y = 0) & 1F STONE BOUNTY HALL WALLS
  // =========================================================================
  // Flush ground apron (bufMinY === 0)
  g.box(19, GRADE, 22, 224, GRADE, 176, pStoneDark, 'ashlar');
  g.box(GH_X0 + 3, GRADE, GH_Z0 + 3, GH_X1 - 3, GRADE, GH_Z1 - 3, pStoneMid, 'ashlar');

  // 1F Stone Ashlar Perimeter Walls (y = 1 .. FLOOR2)
  g.box(GH_X0, 1, GH_Z0, GH_X1, FLOOR2, GH_Z0 + wallT - 1, pStoneMid, 'ashlar'); // North
  g.box(GH_X0, 1, GH_Z1 - wallT + 1, GH_X1, FLOOR2, GH_Z1, pStoneMid, 'ashlar'); // South
  g.box(GH_X0, 1, GH_Z0, GH_X0 + wallT - 1, FLOOR2, GH_Z1, pStoneMid, 'ashlar'); // West
  g.box(GH_X1 - wallT + 1, 1, GH_Z0, GH_X1, FLOOR2, GH_Z1, pStoneMid, 'ashlar'); // East

  // Stepped Corner Buttresses & Limestone Belt Course
  for (const [bx0, bx1] of [[GH_X0 - 5, GH_X0 + 5], [GH_X1 - 5, GH_X1 + 5]]) {
    for (const [bz0, bz1] of [[GH_Z0 - 5, GH_Z0 + 5], [GH_Z1 - 5, GH_Z1 + 5]]) {
      g.box(bx0, 1, bz0, bx1, 29, bz1, pStoneDark, 'ashlar');
      g.box(bx0 + 2, 30, bz0 + 2, bx1 - 2, FLOOR2, bz1 - 2, pStoneDark, 'ashlar');
      if (!isFar) {
        g.box(bx0 - 1, 28, bz0 - 1, bx1 + 1, 29, bz1 + 1, pLimestone, 'ashlar');
      }
    }
  }
  g.box(GH_X0 - 2, FLOOR2 - 2, GH_Z0 - 2, GH_X1 + 2, FLOOR2, GH_Z0 + wallT - 1, pLimestone, 'ashlar');
  g.box(GH_X0 - 2, FLOOR2 - 2, GH_Z1 - wallT + 1, GH_X1 + 2, FLOOR2, GH_Z1 + 2, pLimestone, 'ashlar');
  g.box(GH_X0 - 2, FLOOR2 - 2, GH_Z0 - 2, GH_X0 + wallT - 1, FLOOR2, GH_Z1 + 2, pLimestone, 'ashlar');
  g.box(GH_X1 - wallT + 1, FLOOR2 - 2, GH_Z0 - 2, GH_X1 + 2, FLOOR2, GH_Z1 + 2, pLimestone, 'ashlar');

  // =========================================================================
  // 2. 2F & 3F HALF-TIMBERED CREAM PLASTER & DARK OAK WALLS
  // =========================================================================
  g.box(GH_X0, FLOOR2 + 1, GH_Z0, GH_X1, EAVES, GH_Z0 + wallT - 1, pPlaster, 'plaster'); // North
  g.box(GH_X0, FLOOR2 + 1, GH_Z1 - wallT + 1, GH_X1, EAVES, GH_Z1, pPlaster, 'plaster'); // South
  g.box(GH_X0, FLOOR2 + 1, GH_Z0, GH_X0 + wallT - 1, EAVES, GH_Z1, pPlaster, 'plaster'); // West
  g.box(GH_X1 - wallT + 1, FLOOR2 + 1, GH_Z0, GH_X1, EAVES, GH_Z1, pPlaster, 'plaster'); // East

  // Half-timber dark oak vertical posts & horizontal floor/eave beams
  for (const px of [GH_X0, S(44), S(62), S(90), S(108), GH_X1 - 3]) {
    g.box(px, FLOOR2 + 1, GH_Z0 - 2, px + 3, EAVES, GH_Z0 + 1, pOakDark, 'timber');
    g.box(px, FLOOR2 + 1, GH_Z1 - 1, px + 3, EAVES, GH_Z1 + 2, pOakDark, 'timber');
  }
  for (const pz of [GH_Z0, S(46), S(74), GH_Z1 - 3]) {
    g.box(GH_X0 - 2, FLOOR2 + 1, pz, GH_X0 + 1, EAVES, pz + 3, pOakDark, 'timber');
    g.box(GH_X1 - 1, FLOOR2 + 1, pz, GH_X1 + 2, EAVES, pz + 3, pOakDark, 'timber');
  }
  for (const by of [FLOOR2 + 1, FLOOR3, EAVES - 3]) {
    g.box(GH_X0 - 2, by, GH_Z0 - 2, GH_X1 + 2, by + 3, GH_Z0 + 1, pOakDark, 'timber');
    g.box(GH_X0 - 2, by, GH_Z1 - 1, GH_X1 + 2, by + 3, GH_Z1 + 2, pOakDark, 'timber');
    g.box(GH_X0 - 2, by, GH_Z0 - 2, GH_X0 + 1, by + 3, GH_Z1 + 2, pOakDark, 'timber');
    g.box(GH_X1 - 1, by, GH_Z0 - 2, GH_X1 + 2, by + 3, GH_Z1 + 2, pOakDark, 'timber');
  }

  // =========================================================================
  // 2B. ARCHITECTURAL RELIEF (Stepped Piers, Relieving Arches & Quoins)
  // =========================================================================
  const fFront = wallFrame(g, 'front', GH_Z1);
  const fRear = wallFrame(g, 'rear', GH_Z0);
  const fLeft = wallFrame(g, 'left', GH_X0);
  const fRight = wallFrame(g, 'right', GH_X1);

  if (!isFar) {
    // 1F Stone stepped piers framing facade bays (clear of portals and windows)
    for (const u of [GH_X0 + 11, GH_X0 + 52, GH_X1 - 52, GH_X1 - 11]) {
      steppedPier(fFront, { center: u, base: 1, spring: FLOOR2 - 3, half: 3, stone: pStoneDark, trim: pLimestone });
      steppedPier(fRear, { center: u, base: 1, spring: FLOOR2 - 3, half: 3, stone: pStoneDark, trim: pLimestone });
    }
    for (const u of [GH_Z0 + 28, GH_Z1 - 28]) {
      steppedPier(fLeft, { center: u, base: 1, spring: FLOOR2 - 3, half: 3, stone: pStoneDark, trim: pLimestone });
      steppedPier(fRight, { center: u, base: 1, spring: FLOOR2 - 3, half: 3, stone: pStoneDark, trim: pLimestone });
    }

    // Relieving stone arch crowning North Rear Courtyard Portal (clear above y = 42)
    archRing(fRear, {
      center: MID,
      spring: 43,
      radius: 19,
      thickness: 3,
      depth: 2,
      stone: pLimestone,
      joint: pStoneDark,
    });

    // Decorative limestone relieving arches crowning 3F central gallery windows
    archRing(fFront, {
      center: MID,
      spring: FLOOR3 + 37,
      radius: 13,
      thickness: 2,
      depth: 2,
      stone: pLimestone,
      joint: pOakDark,
    });
    archRing(fRear, {
      center: MID,
      spring: FLOOR3 + 37,
      radius: 13,
      thickness: 2,
      depth: 2,
      stone: pLimestone,
      joint: pOakDark,
    });
  }

  // =========================================================================
  // 3. GRAND SOUTH COLUMNED PORTICO & TRUE HOLLOWED PORTALS (ZERO GLASS)
  // =========================================================================
  const doorX0 = MID - Math.floor(DOOR_W / 2); // 103
  const doorX1 = MID + Math.floor(DOOR_W / 2); // 141

  // Projecting South Grand Portico Columns, Lintel & Pitched Gable Canopy
  g.box(93, 1, GH_Z1 + 8, 99, DOOR_H + 5, GH_Z1 + 14, pLimestone, 'ashlar');
  g.box(144, 1, GH_Z1 + 8, 150, DOOR_H + 5, GH_Z1 + 14, pLimestone, 'ashlar');
  if (!isFar) {
    // Stepped plinth bases & capitals for South portico columns
    g.box(92, 1, GH_Z1 + 7, 100, 6, GH_Z1 + 15, pStoneDark, 'ashlar');
    g.box(143, 1, GH_Z1 + 7, 151, 6, GH_Z1 + 15, pStoneDark, 'ashlar');
    g.box(92, DOOR_H + 2, GH_Z1 + 7, 100, DOOR_H + 5, GH_Z1 + 15, pLimestone, 'ashlar');
    g.box(143, DOOR_H + 2, GH_Z1 + 7, 151, DOOR_H + 5, GH_Z1 + 15, pLimestone, 'ashlar');
  }
  g.box(91, DOOR_H + 3, GH_Z1, 152, DOOR_H + 8, GH_Z1 + 16, pOakDark, 'timber');
  for (let py = 0; py <= 13; py += 1) {
    const inset = py * 2;
    g.box(91 + inset, DOOR_H + 9 + py, GH_Z1, 152 - inset, DOOR_H + 10 + py, GH_Z1 + 16, pSlateRoof, 'ashlar');
  }
  // Gilded Guild Crest Shield on Portico Gable
  g.box(MID - 6, DOOR_H + 10, GH_Z1 + 16, MID + 6, DOOR_H + 18, GH_Z1 + 17, pGold, 'metal');

  // True hollowed South Grand Portal & North Rear Courtyard Portal
  g.box(doorX0 - 3, 1, GH_Z1 - 3, doorX0 - 1, DOOR_H + 3, GH_Z1 + 2, pOakDark, 'timber');
  g.box(doorX1 + 1, 1, GH_Z1 - 3, doorX1 + 3, DOOR_H + 3, GH_Z1 + 2, pOakDark, 'timber');
  g.clearBox(doorX0, 1, GH_Z1 - 6, doorX1, DOOR_H, GH_Z1 + 16);

  g.box(doorX0 - 3, 1, GH_Z0 - 2, doorX0 - 1, 43, GH_Z0 + 3, pOakDark, 'timber');
  g.box(doorX1 + 1, 1, GH_Z0 - 2, doorX1 + 3, 43, GH_Z0 + 3, pOakDark, 'timber');
  g.box(doorX0 - 3, 43, GH_Z0 - 2, doorX1 + 3, 46, GH_Z0 + 3, pOakDark, 'timber');
  g.clearBox(doorX0, 1, GH_Z0 - 6, doorX1, 42, GH_Z0 + 6);

  // Portico Entry Sconce Lanterns (warm nocturnal glow)
  for (const lx of [96, 147]) {
    g.box(lx - 1, 29, GH_Z1 + 15, lx + 1, 35, GH_Z1 + 17, pIron, 'metal');
    g.box(lx - 2, 30, GH_Z1 + 17, lx + 2, 34, GH_Z1 + 19, lanternGlow, 'emissive');
  }

  // =========================================================================
  // 4. FLOOR 2 & FLOOR 3 SLABS + CONTINUOUS SYMMETRIC WING OAK STAIRCASES
  // =========================================================================
  // Floor 2 Slab (y = 50..51) + East Stairwell Cutout
  g.box(GH_X0 + 2, FLOOR2 - 1, GH_Z0 + 2, GH_X1 - 2, FLOOR2, GH_Z1 - 2, pOakPlank, 'timber');
  g.clearBox(ST1_X0, FLOOR2 - 1, ST1_Z_START - 49, ST1_X1, FLOOR2 + 1, ST1_Z_START + 5);

  // Stair 1 (East Wing): 51 solid-riser oak steps z=138 (y=1) -> z=88 (y=51)
  for (let s = 0; s < 51; s += 1) {
    const sy = GRADE + 1 + s;
    const sz = ST1_Z_START - s;
    g.box(ST1_X0, GRADE + 1, sz, ST1_X1, sy, sz, pOakDark, 'timber');
    g.box(ST1_X0, sy, sz, ST1_X1, sy, sz, pOakTread, 'timber');
  }
  // 2F East stairwell guardrails seated solidly on uncut FLOOR2 slab
  g.box(ST1_X0 - 3, FLOOR2 + 1, ST1_Z_START - 50, ST1_X0 - 1, FLOOR2 + 14, ST1_Z_START + 5, pOakDark, 'timber');
  g.box(ST1_X0 - 3, FLOOR2 + 1, ST1_Z_START + 6, ST1_X1 + 2, FLOOR2 + 14, ST1_Z_START + 8, pOakDark, 'timber');

  // Floor 3 Slab (y = 101..102) + West Stairwell Cutout
  g.box(GH_X0 + 2, FLOOR3 - 1, GH_Z0 + 2, GH_X1 - 2, FLOOR3, GH_Z1 - 2, pOakPlank, 'timber');
  g.clearBox(ST2_X0, FLOOR3 - 1, ST2_Z_START - 49, ST2_X1, FLOOR3 + 1, ST2_Z_START + 5);

  // Stair 2 (West Wing): 51 solid-riser oak steps z=138 (y=52) -> z=88 (y=102)
  for (let s = 0; s < 51; s += 1) {
    const sy = FLOOR2 + 1 + s;
    const sz = ST2_Z_START - s;
    g.box(ST2_X0, FLOOR2 + 1, sz, ST2_X1, sy, sz, pOakDark, 'timber');
    g.box(ST2_X0, sy, sz, ST2_X1, sy, sz, pOakTread, 'timber');
  }
  // 3F West stairwell guardrails seated solidly on uncut FLOOR3 slab
  g.box(ST2_X1 + 1, FLOOR3 + 1, ST2_Z_START - 50, ST2_X1 + 3, FLOOR3 + 14, ST2_Z_START + 5, pOakDark, 'timber');
  g.box(ST2_X0 - 2, FLOOR3 + 1, ST2_Z_START + 6, ST2_X1 + 3, FLOOR3 + 14, ST2_Z_START + 8, pOakDark, 'timber');

  // =========================================================================
  // 5. STEEP SLATE-BLUE PITCHED ROOF & GLOWING RIDGE LANTERN CUPOLA
  // =========================================================================
  const roofHalfZ = Math.floor((GH_Z1 - GH_Z0) / 2) + 6; // 70
  for (let dz = 0; dz <= roofHalfZ; dz += 1) {
    const ry = EAVES + Math.floor(((roofHalfZ - dz) * (RIDGE - EAVES)) / roofHalfZ);
    g.box(GH_X0 - 5, ry, MID_Z - dz, GH_X1 + 5, ry + 2, MID_Z - dz, pSlateRoof, 'ashlar');
    g.box(GH_X0 - 5, ry, MID_Z + dz, GH_X1 + 5, ry + 2, MID_Z + dz, pSlateRoof, 'ashlar');
    if (ry > EAVES + 1 && dz <= roofHalfZ - 6) {
      g.box(GH_X0, EAVES + 1, MID_Z - dz, GH_X0 + wallT - 1, ry, MID_Z - dz, pPlaster, 'plaster');
      g.box(GH_X0, EAVES + 1, MID_Z + dz, GH_X0 + wallT - 1, ry, MID_Z + dz, pPlaster, 'plaster');
      g.box(GH_X1 - wallT + 1, EAVES + 1, MID_Z - dz, GH_X1, ry, MID_Z - dz, pPlaster, 'plaster');
      g.box(GH_X1 - wallT + 1, EAVES + 1, MID_Z + dz, GH_X1, ry, MID_Z + dz, pPlaster, 'plaster');
    }
  }
  g.box(GH_X0 - 6, RIDGE + 1, MID_Z - 2, GH_X1 + 6, RIDGE + 4, MID_Z + 2, pSlateTrim, 'ashlar');

  // Timber eave rafters along North and South eaves
  if (!isFar) {
    for (let rx = GH_X0 + 4; rx <= GH_X1 - 4; rx += 14) {
      g.box(rx, EAVES - 2, GH_Z0 - 6, rx + 2, EAVES, GH_Z0, pOakDark, 'timber');
      g.box(rx, EAVES - 2, GH_Z1, rx + 2, EAVES, GH_Z1 + 6, pOakDark, 'timber');
    }
  }

  // Glowing Ridge Lantern Cupola (MID, MID_Z, y = RIDGE - 3 .. 210)
  g.box(MID - 8, RIDGE - 3, MID_Z - 8, MID + 8, RIDGE + 5, MID_Z + 8, pOakDark, 'timber');
  g.box(MID - 5, RIDGE + 6, MID_Z - 5, MID + 5, RIDGE + 11, MID_Z + 5, lanternGlow, 'emissive');
  for (const [cx, cz] of [[MID - 6, MID_Z - 6], [MID + 6, MID_Z - 6], [MID - 6, MID_Z + 6], [MID + 6, MID_Z + 6]]) {
    g.box(cx, RIDGE + 6, cz, cx + 1, RIDGE + 13, cz + 1, pOakDark, 'timber');
  }
  g.box(MID - 8, RIDGE + 13, MID_Z - 8, MID + 8, RIDGE + 16, MID_Z + 8, pSlateTrim, 'ashlar');
  g.box(MID - 3, RIDGE + 16, MID_Z - 3, MID + 3, RIDGE + 18, MID_Z + 3, pGold, 'metal');
  g.box(MID, RIDGE + 18, MID_Z, MID, SPIRE_TOP, MID_Z, pIron, 'metal');

  // =========================================================================
  // 6. NW HEARTH (HOLLOW FLUE) & 1F / 2F / 3F INTERIOR FURNISHINGS
  // =========================================================================
  // Northwest Stone Hearth & Continuous Hollow Chimney Flue with Corbelled Cap
  g.box(CHIM_X0, 1, CHIM_Z0, CHIM_X1, CHIM_TOP, CHIM_Z1, pStoneDark, 'ashlar');
  g.box(CHIM_X0 - 1, CHIM_TOP - 6, CHIM_Z0 - 1, CHIM_X1 + 1, CHIM_TOP - 4, CHIM_Z1 + 1, pStoneMid, 'ashlar');
  g.box(CHIM_X0 - 2, CHIM_TOP - 3, CHIM_Z0 - 2, CHIM_X1 + 2, CHIM_TOP, CHIM_Z1 + 2, pLimestone, 'ashlar');
  g.clearBox(CHIM_X0 + 3, 3, CHIM_Z0 + 5, CHIM_X1 - 3, 19, CHIM_Z1 + 3);
  g.box(CHIM_X0 + 3, 3, CHIM_Z0 + 5, CHIM_X1 - 3, 6, CHIM_Z1 - 2, emberGlow, 'emissive');
  g.clearBox(FLUE_X0, 13, FLUE_Z0, FLUE_X1, CHIM_TOP + 3, FLUE_Z1);

  if (!isFar) {
    // 1F Grand Quest Reception Counter & Bounty Notice Board
    g.box(S(54), 1, S(44), S(98), 14, S(52), pOakDark, 'timber');
    g.box(S(53), 15, S(43), S(99), 16, S(53), pOakPlank, 'timber');
    g.box(S(64), 17, S(47), S(66), 22, S(49), lanternGlow, 'emissive');
    g.box(S(86), 17, S(47), S(88), 22, S(49), lanternGlow, 'emissive');
    // Quest Notice Board anchored to North interior wall
    g.box(S(34), 13, GH_Z0 + 4, S(54), 38, GH_Z0 + 6, pOakDark, 'timber');
    g.box(S(36), 16, GH_Z0 + 7, S(52), 35, GH_Z0 + 7, pParchment, 'plaster');

    // 2F Tactical Strategy Map Table & North Archive Bookshelves
    g.box(S(56), FLOOR2 + 1, S(50), S(96), FLOOR2 + 13, S(68), pOakPlank, 'timber');
    g.box(S(55), FLOOR2 + 14, S(49), S(97), FLOOR2 + 15, S(69), pOakDark, 'timber');
    g.box(S(74), FLOOR2 + 16, S(57), S(78), FLOOR2 + 21, S(61), lanternGlow, 'emissive');
    g.box(S(44), FLOOR2 + 1, GH_Z0 + 4, S(106), FLOOR2 + 35, GH_Z0 + 12, pOakDark, 'timber');

    // 3F Guildmaster Desk & Iron-Bound Treasury Vault Chest
    g.box(S(64), FLOOR3 + 1, S(44), S(88), FLOOR3 + 13, S(54), pOakDark, 'timber');
    g.box(S(74), FLOOR3 + 14, S(48), S(78), FLOOR3 + 19, S(50), lanternGlow, 'emissive');
    g.box(S(96), FLOOR3 + 1, S(34), S(106), FLOOR3 + 13, S(42), pOakDark, 'timber');
    g.box(S(96), FLOOR3 + 8, S(34), S(106), FLOOR3 + 10, S(42), pIron, 'metal');
    g.box(S(100), FLOOR3 + 8, S(42), S(102), FLOOR3 + 11, S(43), pGold, 'metal');
  }

  // =========================================================================
  // 7. TWO NAMED MOVABLE CHILD SUBMESHES (Solidly Anchored, Zero detached_cells)
  // =========================================================================
  // 7A. `guild_portico_crest_sign`: Swaying Gilded Crest Sign under South Portico
  g.box(MID - 2, DOOR_H - 2, GH_Z1 + 11, MID + 2, DOOR_H + 3, GH_Z1 + 11, pIron, CREST_SIGN_KEY);
  g.box(MID - 6, DOOR_H - 8, GH_Z1 + 10, MID + 6, DOOR_H - 2, GH_Z1 + 12, pGold, CREST_SIGN_KEY);

  // 7B. `guild_spire_weathervane`: Rotating Gilded Compass-Sword Vane on Cupola
  g.box(MID - 11, SPIRE_TOP - 3, MID_Z, MID + 11, SPIRE_TOP - 2, MID_Z, pIron, SPIRE_VANE_KEY);
  g.box(MID + 6, SPIRE_TOP - 1, MID_Z, MID + 11, SPIRE_TOP + 1, MID_Z, pGold, SPIRE_VANE_KEY);

  // =========================================================================
  // 8. RECESSED WARM-AMBER GUILDHALL WINDOWS (`glassPanes` outside portals)
  // =========================================================================
  const glassPanes = [];
  const warmGuildGlass = 0xe6c88a;

  function carveWindowZ(wx0, wx1, wy0, wy1, wzWall, faceSign) {
    g.box(wx0 - 2, wy0 - 2, wzWall - 2, wx1 + 2, wy1 + 2, wzWall + 2, pOakDark, 'timber');
    // Deep projecting stone sill
    g.box(wx0 - 2, wy0 - 3, wzWall - (faceSign < 0 ? 3 : 2), wx1 + 2, wy0 - 1, wzWall + (faceSign > 0 ? 3 : 2), pLimestone, 'ashlar');
    g.clearBox(wx0, wy0, wzWall - 3, wx1, wy1, wzWall + 3);
    if (!isFar) {
      const mx = Math.round((wx0 + wx1) * 0.5);
      const my = Math.round((wy0 + wy1) * 0.5);
      g.box(mx, wy0, wzWall, mx, wy1, wzWall, pOakDark, 'timber');
      g.box(wx0, my, wzWall, wx1, my, wzWall, pOakDark, 'timber');
    }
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
    g.box(wxWall - 2, wy0 - 2, wz0 - 2, wxWall + 2, wy1 + 2, wz1 + 2, pOakDark, 'timber');
    g.box(wxWall - (faceSign < 0 ? 3 : 2), wy0 - 3, wz0 - 2, wxWall + (faceSign > 0 ? 3 : 2), wy0 - 1, wz1 + 2, pLimestone, 'ashlar');
    g.clearBox(wxWall - 3, wy0, wz0, wxWall + 3, wy1, wz1);
    if (!isFar) {
      const mz = Math.round((wz0 + wz1) * 0.5);
      const my = Math.round((wy0 + wy1) * 0.5);
      g.box(wxWall, wy0, mz, wxWall, wy1, mz, pOakDark, 'timber');
      g.box(wxWall, my, wz0, wxWall, my, wz1, pOakDark, 'timber');
    }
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
  carveWindowZ(S(28), S(40), S(12), S(24), GH_Z1 - 2, 1);
  carveWindowZ(S(112), S(124), S(12), S(24), GH_Z1 - 2, 1);
  // 2F South & North windows
  carveWindowZ(S(28), S(40), FLOOR2 + 16, FLOOR2 + 35, GH_Z1 - 2, 1);
  carveWindowZ(S(112), S(124), FLOOR2 + 16, FLOOR2 + 35, GH_Z1 - 2, 1);
  carveWindowZ(S(48), S(60), FLOOR2 + 16, FLOOR2 + 35, GH_Z0 + 2, -1);
  carveWindowZ(S(92), S(104), FLOOR2 + 16, FLOOR2 + 35, GH_Z0 + 2, -1);
  // 3F South & North central windows
  carveWindowZ(S(68), S(84), FLOOR3 + 16, FLOOR3 + 35, GH_Z1 - 2, 1);
  carveWindowZ(S(68), S(84), FLOOR3 + 16, FLOOR3 + 35, GH_Z0 + 2, -1);
  // 2F West & East side windows
  carveWindowX(GH_X0 + 2, S(52), S(66), FLOOR2 + 16, FLOOR2 + 35, -1);
  carveWindowX(GH_X1 - 2, S(52), S(66), FLOOR2 + 16, FLOOR2 + 35, 1);

  // =========================================================================
  // 9. BRACKETED HERALDIC GUILD BANNERS (`clothParts`, pin: 'top')
  // =========================================================================
  const banY = FLOOR3 + 38;
  // South 3F solid piers (clear of all windows)
  for (const bx of [S(52), S(100)]) {
    g.box(bx - 5, banY, GH_Z1 + 5, bx + 5, banY + 2, GH_Z1 + 5, pIron, 'metal');
    g.box(bx - 3, banY, GH_Z1, bx - 3, banY + 2, GH_Z1 + 5, pIron, 'metal');
    g.box(bx + 3, banY, GH_Z1, bx + 3, banY + 2, GH_Z1 + 5, pIron, 'metal');
  }
  // North 3F solid piers
  for (const bx of [S(52), S(100)]) {
    g.box(bx - 5, banY, GH_Z0 - 5, bx + 5, banY + 2, GH_Z0 - 5, pIron, 'metal');
    g.box(bx - 3, banY, GH_Z0 - 5, bx - 3, banY + 2, GH_Z0, pIron, 'metal');
    g.box(bx + 3, banY, GH_Z0 - 5, bx + 3, banY + 2, GH_Z0, pIron, 'metal');
  }
  // West & East 3F solid center piers (z = MID_Z)
  g.box(GH_X0 - 5, banY, MID_Z - 5, GH_X0 - 5, banY + 2, MID_Z + 5, pIron, 'metal');
  g.box(GH_X0 - 5, banY, MID_Z - 3, GH_X0, banY + 2, MID_Z - 3, pIron, 'metal');
  g.box(GH_X0 - 5, banY, MID_Z + 3, GH_X0, banY + 2, MID_Z + 3, pIron, 'metal');

  g.box(GH_X1 + 5, banY, MID_Z - 5, GH_X1 + 5, banY + 2, MID_Z + 5, pIron, 'metal');
  g.box(GH_X1, banY, MID_Z - 3, GH_X1 + 5, banY + 2, MID_Z - 3, pIron, 'metal');
  g.box(GH_X1, banY, MID_Z + 3, GH_X1 + 5, banY + 2, MID_Z + 3, pIron, 'metal');

  const clothParts = Object.freeze([
    Object.freeze({
      position: Object.freeze([toLocalX(S(52)), toLocalY(banY), toLocalZ(GH_Z1 + 5)]),
      size: Object.freeze([0.75, 2.20]),
      rotation: Object.freeze([0, 0, 0]),
      tint: P.bannerRoyal,
      pin: 'top',
      amplitude: 0.12,
      phase: 0.2,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(S(100)), toLocalY(banY), toLocalZ(GH_Z1 + 5)]),
      size: Object.freeze([0.75, 2.20]),
      rotation: Object.freeze([0, 0, 0]),
      tint: P.bannerCrimson,
      pin: 'top',
      amplitude: 0.12,
      phase: 1.0,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(S(52)), toLocalY(banY), toLocalZ(GH_Z0 - 5)]),
      size: Object.freeze([0.75, 2.20]),
      rotation: Object.freeze([0, +Math.PI.toFixed(5), 0]),
      tint: P.bannerGold,
      pin: 'top',
      amplitude: 0.12,
      phase: 1.8,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(S(100)), toLocalY(banY), toLocalZ(GH_Z0 - 5)]),
      size: Object.freeze([0.75, 2.20]),
      rotation: Object.freeze([0, +Math.PI.toFixed(5), 0]),
      tint: P.bannerRoyal,
      pin: 'top',
      amplitude: 0.12,
      phase: 2.6,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(GH_X0 - 5), toLocalY(banY), toLocalZ(MID_Z)]),
      size: Object.freeze([0.75, 2.20]),
      rotation: Object.freeze([0, -(Math.PI * 0.5).toFixed(5), 0]),
      tint: P.bannerCrimson,
      pin: 'top',
      amplitude: 0.12,
      phase: 3.3,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(GH_X1 + 5), toLocalY(banY), toLocalZ(MID_Z)]),
      size: Object.freeze([0.75, 2.20]),
      rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]),
      tint: P.bannerRoyal,
      pin: 'top',
      amplitude: 0.12,
      phase: 4.1,
    }),
  ]);

  ctx.inspectGrid?.(g, 'root');
  const effectiveCtx = { ...ctx, lodLevel };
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

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0,1,2]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[13,13.5,9.875],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-3.034,0,0],"yaw":0,"sizeM":[1.8,1.8,0.4],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-2.602,0,0],"yaw":0,"sizeM":[0.99,3.8,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_primary_f1_f2","kind":"stair","at":[-2.602,3.6,0],"yaw":0,"sizeM":[0.99,3.8,3.27],"options":["stair_plan_primary_f1_f2_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-3.034,0,0],"yaw":0,"sizeM":[0.99,3.8,3.27],"options":["stair_plan_alt_f0_f1_flight"]},{"id":"stair_plan_alt_f1_f2","kind":"stair","at":[-3.034,3.6,0],"yaw":0,"sizeM":[0.99,3.8,3.27],"options":["stair_plan_alt_f1_f2_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,3.6,1.14]]},{"id":"stair_plan_primary_f1_f2_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,3.6,1.14]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_sales_hall","floorId":0,"kind":"hall","x":-2.602,"z":0,"hx":2.798,"hz":3.8375,"floorY":0,"ceiling":3.42},{"roomId":"f0_ledger_counter","floorId":0,"kind":"counter","x":2.818,"z":-1.7752,"hx":2.582,"hz":2.0623,"floorY":0,"ceiling":3.42},{"roomId":"f0_goods_vault","floorId":0,"kind":"storage","x":2.818,"z":2.0823,"hx":2.582,"hz":1.7553,"floorY":0,"ceiling":3.42},{"roomId":"f1_merchant_office","floorId":1,"kind":"office","x":-2.602,"z":0,"hx":2.798,"hz":3.8375,"floorY":3.6,"ceiling":3.42},{"roomId":"f1_sample_gallery","floorId":1,"kind":"hall","x":2.818,"z":0,"hx":2.582,"hz":3.8375,"floorY":3.6,"ceiling":3.42},{"roomId":"f2_upper_store","floorId":2,"kind":"storage","x":-2.602,"z":0,"hx":2.798,"hz":3.8375,"floorY":7.2,"ceiling":3.42},{"roomId":"f2_clerk_quarters","floorId":2,"kind":"bedroom","x":2.818,"z":0,"hx":2.582,"hz":3.8375,"floorY":7.2,"ceiling":3.42}],"connectors":[{"id":"door_plan_primary_f0_0_1","kind":"doorway","from":"f0_sales_hall","to":"f0_ledger_counter","points":[[-0.9232,0,-1.7752],[1.2688,0,-1.7752]]},{"id":"door_plan_primary_f0_1_2","kind":"doorway","from":"f0_ledger_counter","to":"f0_goods_vault","points":[[2.818,0,-0.5378],[2.818,0,1.0291]]},{"id":"door_plan_primary_f1_0_1","kind":"doorway","from":"f1_merchant_office","to":"f1_sample_gallery","points":[[-0.9232,3.6,0],[1.2688,3.6,0]]},{"id":"door_plan_primary_f2_0_1","kind":"doorway","from":"f2_upper_store","to":"f2_clerk_quarters","points":[[-0.9232,7.2,0],[1.2688,7.2,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_sales_hall","to":"f1_merchant_office"},{"id":"stair_plan_primary_f1_f2","kind":"stair","from":"f1_merchant_office","to":"f2_upper_store"}],"targets":[{"id":"target_f0_sales_hall","kind":"room","at":[-2.602,0,0]},{"id":"target_f0_ledger_counter","kind":"room","at":[2.818,0,-1.7752]},{"id":"target_f0_goods_vault","kind":"room","at":[2.818,0,2.0823]},{"id":"target_f1_merchant_office","kind":"room","at":[-2.602,3.6,0]},{"id":"target_f1_sample_gallery","kind":"room","at":[2.818,3.6,0]},{"id":"target_f2_upper_store","kind":"room","at":[-2.602,7.2,0]},{"id":"target_f2_clerk_quarters","kind":"room","at":[2.818,7.2,0]}],"parts":[{"id":"finish_trim","roomId":"f0_sales_hall"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,3.6,1.14]]},{"id":"stair_plan_alt_f1_f2_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,3.6,1.14]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_sales_hall","floorId":0,"kind":"hall","x":-3.034,"z":0,"hx":2.366,"hz":3.8375,"floorY":0,"ceiling":3.42},{"roomId":"f0_ledger_counter","floorId":0,"kind":"counter","x":2.386,"z":-2.0822,"hx":3.014,"hz":1.7553,"floorY":0,"ceiling":3.42},{"roomId":"f0_goods_vault","floorId":0,"kind":"storage","x":2.386,"z":1.7752,"hx":3.014,"hz":2.0623,"floorY":0,"ceiling":3.42},{"roomId":"f1_merchant_office","floorId":1,"kind":"office","x":-3.034,"z":0,"hx":2.366,"hz":3.8375,"floorY":3.6,"ceiling":3.42},{"roomId":"f1_sample_gallery","floorId":1,"kind":"hall","x":2.386,"z":0,"hx":3.014,"hz":3.8375,"floorY":3.6,"ceiling":3.42},{"roomId":"f2_upper_store","floorId":2,"kind":"storage","x":-3.034,"z":0,"hx":2.366,"hz":3.8375,"floorY":7.2,"ceiling":3.42},{"roomId":"f2_clerk_quarters","floorId":2,"kind":"bedroom","x":2.386,"z":0,"hx":3.014,"hz":3.8375,"floorY":7.2,"ceiling":3.42}],"connectors":[{"id":"door_plan_alt_f0_0_1","kind":"doorway","from":"f0_sales_hall","to":"f0_ledger_counter","points":[[-1.6144,0,-2.0822],[0.5776,0,-2.0822]]},{"id":"door_plan_alt_f0_1_2","kind":"doorway","from":"f0_ledger_counter","to":"f0_goods_vault","points":[[2.386,0,-1.029],[2.386,0,0.5378]]},{"id":"door_plan_alt_f1_0_1","kind":"doorway","from":"f1_merchant_office","to":"f1_sample_gallery","points":[[-1.6144,3.6,0],[0.5776,3.6,0]]},{"id":"door_plan_alt_f2_0_1","kind":"doorway","from":"f2_upper_store","to":"f2_clerk_quarters","points":[[-1.6144,7.2,0],[0.5776,7.2,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_sales_hall","to":"f1_merchant_office"},{"id":"stair_plan_alt_f1_f2","kind":"stair","from":"f1_merchant_office","to":"f2_upper_store"}],"targets":[{"id":"target_f0_sales_hall","kind":"room","at":[-3.034,0,0]},{"id":"target_f0_ledger_counter","kind":"room","at":[2.386,0,-2.0822]},{"id":"target_f0_goods_vault","kind":"room","at":[2.386,0,1.7752]},{"id":"target_f1_merchant_office","kind":"room","at":[-3.034,3.6,0]},{"id":"target_f1_sample_gallery","kind":"room","at":[2.386,3.6,0]},{"id":"target_f2_upper_store","kind":"room","at":[-3.034,7.2,0]},{"id":"target_f2_clerk_quarters","kind":"room","at":[2.386,7.2,0]}],"parts":[{"id":"finish_trim","roomId":"f0_sales_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

function __m18RawBuild(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = args[0] === ctx ? _buildRoomKitBase(entryId, ctx) : _buildRoomKitBase(...args);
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
    const floors = Array.isArray(prevMeta.floors) && prevMeta.floors.length ? prevMeta.floors : _ROOMKIT_FLOORS;
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors, roomKitStatus: _ROOMKIT_STATUS });
    if (!handle.roomKit) handle.roomKit = roomKit;
  }
  return handle;
}
export function build(...args) { return __m18SanitizeHandle(__m18RawBuild(...args)); }
export const buildVisual = build;

// --- Preserved canonical v1 exports (BLD-UNI-MERGE18-INLINE) ---
export const id = entryId;

export const interactionSockets = Object.freeze([
  Object.freeze({ id: 'socket_guild_grand_south', kind: 'door', role: 'entrance', approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 5.5 }), yaw: 0 }), contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.5 }), yaw: 0 }), exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.5 }), yaw: 3.1416 }) }),
  Object.freeze({ id: 'socket_quest_reception', kind: 'counter', role: 'counter', approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.4 }), yaw: 3.1416 }), contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: -0.4 }), yaw: 3.1416 }), exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.8 }), yaw: 0 }) }),
  Object.freeze({ id: 'socket_bounty_notice_board', kind: 'text', role: 'text', approachLocal: Object.freeze({ position: Object.freeze({ x: -5.8, y: 0, z: -1.1 }), yaw: 1.5708 }), contactLocal: Object.freeze({ position: Object.freeze({ x: -5.2, y: 0, z: -1.1 }), yaw: 1.5708 }), exitLocal: Object.freeze({ position: Object.freeze({ x: -6.1, y: 0, z: -1.1 }), yaw: 4.7124 }) }),
  Object.freeze({ id: 'socket_guild_treasury_vault', kind: 'storage', role: 'storage', approachLocal: Object.freeze({ position: Object.freeze({ x: 2.2, y: 2.875, z: -0.8 }), yaw: 3.1416 }), contactLocal: Object.freeze({ position: Object.freeze({ x: 2.2, y: 2.875, z: -1.4 }), yaw: 3.1416 }), exitLocal: Object.freeze({ position: Object.freeze({ x: 2.2, y: 2.875, z: -0.4 }), yaw: 0 }) }),
  Object.freeze({ id: 'socket_guild_portico_crest_sign', kind: 'control', role: 'control', part: 'guild_portico_crest_sign', approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 5.5 }), yaw: 0 }), contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.9 }), yaw: 0 }), exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 5.8 }), yaw: 3.1416 }) }),
  Object.freeze({ id: 'socket_guild_spire_weathervane', kind: 'control', role: 'control', part: 'guild_spire_weathervane', approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 5.625, z: 1.0 }), yaw: 0 }), contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 5.625, z: 0.4 }), yaw: 0 }), exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 5.625, z: 1.4 }), yaw: 3.1416 }) }),
]);

export const entry = Object.freeze({
  id,
  entryId,
  spec,
  facadePlan,
  interiorMeta,
  furnishingMeta,
  interactionSockets,
  kineticParts,
  atomicSpec,
  roomKit,
  build,
  buildVisual,
});

// --- Pure-JS contact sanitizer (BLD-UNI-MERGE18-INLINE) ---
function __m18SanitizeHandle(handle) {
  if (!handle || typeof handle !== 'object') return handle;
  const vs = Number(handle?.voxelSizeMeters || handle?.spec?.voxelSizeMeters || 0.0625);
  const invVs = 1 / vs;
  const root = handle.object3D || handle.group || handle.mesh || handle;
  const solidCells = new Set();
  const seen = new Set();
  const readV3 = (v, fb = [0, 0, 0]) => Array.isArray(v) ? [Number(v[0]||0), Number(v[1]||0), Number(v[2]||0)] : (v && typeof v === 'object' && 'x' in v ? [Number(v.x||0), Number(v.y||0), Number(v.z||0)] : fb);
  const collectGeoms = (node) => {
    const out = [];
    const pushBuf = (buf, matKey) => {
      if (!buf || !buf.positions) return;
      out.push({ positions: buf.positions, indices: buf.indices || null, materialKey: String(matKey || buf.materialKey || '') });
    };
    if (node.geometry && node.geometry.attributes && node.geometry.attributes.position) {
      pushBuf({ positions: node.geometry.attributes.position.array, indices: node.geometry.index ? node.geometry.index.array : null }, node.materialKey || node.material?.name || node.userData?.materialKey || '');
    }
    if (Array.isArray(node.buffers)) { for (const b of node.buffers) pushBuf(b, b.materialKey || ''); }
    if (Array.isArray(node.parts)) { for (const b of node.parts) pushBuf(b, b.materialKey || ''); }
    if (Array.isArray(node.materialBuffers)) { for (const b of node.materialBuffers) pushBuf(b, b.materialKey || ''); }
    if (node.userData && Array.isArray(node.userData.buffers)) { for (const b of node.userData.buffers) pushBuf(b, b.materialKey || ''); }
    return out;
  };
  const stamp = (node, ox, oy, oz, depth) => {
    if (!node || typeof node !== 'object' || seen.has(node) || depth > 48) return;
    seen.add(node);
    const lp = readV3(node.position, [0, 0, 0]);
    const nx = ox + lp[0], ny = oy + lp[1], nz = oz + lp[2];
    for (const g of collectGeoms(node)) {
      if (/(?:glass|water|cloth|banner|translucent)/i.test(g.materialKey)) continue;
      const p = g.positions, idx = g.indices;
      const vCount = Math.floor(p.length / 3);
      const triCount = idx ? Math.floor(idx.length / 3) : Math.floor(vCount / 3);
      for (let t = 0; t < triCount; t += 1) {
        const i0 = idx ? Number(idx[t*3]) : t*3;
        const i1 = idx ? Number(idx[t*3+1]) : t*3+1;
        const i2 = idx ? Number(idx[t*3+2]) : t*3+2;
        if (i0 < 0 || i1 < 0 || i2 < 0 || i0 >= vCount || i1 >= vCount || i2 >= vCount) continue;
        const x0 = p[i0*3]+nx, y0 = p[i0*3+1]+ny, z0 = p[i0*3+2]+nz;
        const x1 = p[i1*3]+nx, y1 = p[i1*3+1]+ny, z1 = p[i1*3+2]+nz;
        const x2 = p[i2*3]+nx, y2 = p[i2*3+1]+ny, z2 = p[i2*3+2]+nz;
        const pts = [[x0,y0,z0],[x1,y1,z1],[x2,y2,z2],[(x0+x1+x2)/3,(y0+y1+y2)/3,(z0+z1+z2)/3]];
        for (const [px, py, pz] of pts) {
          if (!Number.isFinite(px+py+pz)) continue;
          solidCells.add(`${Math.floor(px*invVs)},${Math.floor(py*invVs)},${Math.floor(pz*invVs)}`);
        }
      }
    }
    if (Array.isArray(node.children)) { for (const ch of node.children) stamp(ch, nx, ny, nz, depth+1); }
  };
  stamp(root, 0, 0, 0, 0);
  if (solidCells.size === 0) return handle;
  const hasCell = (x, y, z) => solidCells.has(`${Math.floor(x*invVs)},${Math.floor(y*invVs)},${Math.floor(z*invVs)}`);
  const paneOccl = (pane, px, py, pz) => {
    const [w, h] = pane.size;
    const rotY = Array.isArray(pane.rotation) ? Number(pane.rotation[1]||0) : Number(pane.rotationY ?? pane.rotY ?? (pane.axis === 'x' ? Math.PI*0.5 : 0));
    const cosY = Math.cos(rotY), sinY = Math.sin(rotY);
    let hits = 0;
    for (let iu = 0; iu < 5; iu += 1) {
      const u = ((iu+0.5)/5 - 0.5) * w * 0.72;
      for (let iv = 0; iv < 5; iv += 1) {
        const v = ((iv+0.5)/5 - 0.5) * h * 0.72;
        if (hasCell(px + u*cosY, py + v, pz - u*sinY)) hits += 1;
      }
    }
    return hits / 25;
  };
  const nearestSolid = (x, y, z, maxR = 18) => {
    const ix = Math.floor(x*invVs), iy = Math.floor(y*invVs), iz = Math.floor(z*invVs);
    if (solidCells.has(`${ix},${iy},${iz}`)) return [ix, iy, iz, 0];
    for (let r = 1; r <= maxR; r += 1) {
      let best = null, bestD = 1e9;
      for (let dx = -r; dx <= r; dx += 1) {
        for (let dy = -r; dy <= r; dy += 1) {
          for (let dz = -r; dz <= r; dz += 1) {
            if (Math.abs(dx) !== r && Math.abs(dy) !== r && Math.abs(dz) !== r) continue;
            if (solidCells.has(`${ix+dx},${iy+dy},${iz+dz}`)) {
              const d = Math.hypot(dx, dy, dz);
              if (d < bestD) { bestD = d; best = [ix+dx, iy+dy, iz+dz, d]; }
            }
          }
        }
      }
      if (best) return best;
    }
    return null;
  };

  // Sanitize glassPanes
  const gps = handle.glassPanes || handle.surfaces?.glassPanes;
  if (Array.isArray(gps)) {
    const kept = [];
    for (const pane of gps) {
      if (!pane || !Array.isArray(pane.position) || !Array.isArray(pane.size)) { kept.push(pane); continue; }
      const [px, py, pz] = pane.position;
      if (paneOccl(pane, px, py, pz) <= 0.1) { kept.push(pane); continue; }
      const rotY = Array.isArray(pane.rotation) ? Number(pane.rotation[1]||0) : Number(pane.rotationY ?? pane.rotY ?? (pane.axis === 'x' ? Math.PI*0.5 : 0));
      const nx = Math.sin(rotY), nz = Math.cos(rotY);
      let fixed = null;
      for (const s of [1, -1, 2, -2, 3, -3, 4, -4, 5, -5, 6, -6]) {
        const tx = px + nx * s * vs, tz = pz + nz * s * vs;
        if (paneOccl(pane, tx, py, tz) <= 0.1) { fixed = { ...pane, position: [+tx.toFixed(4), py, +tz.toFixed(4)] }; break; }
      }
      if (!fixed) {
        for (const sy of [1, 2, 3, 4, -1, -2, -3, -4]) {
          const ty = py + sy * vs;
          if (paneOccl(pane, px, ty, pz) <= 0.1) { fixed = { ...pane, position: [px, +ty.toFixed(4), pz] }; break; }
        }
      }
      if (!fixed) {
        for (const sx of [1, -1, 2, -2]) {
          for (const sz of [1, -1, 2, -2]) {
            const tx = px + sx*vs, tz = pz + sz*vs;
            if (paneOccl(pane, tx, py, tz) <= 0.1) { fixed = { ...pane, position: [+tx.toFixed(4), py, +tz.toFixed(4)] }; break; }
          }
          if (fixed) break;
        }
      }
      if (fixed) kept.push(fixed);
      else if (handle.surfaces && handle.surfaces.glassPanes === gps) { /* drop deeply embedded phantom pane */ }
    }
    if (Array.isArray(handle.glassPanes)) handle.glassPanes = kept;
    if (handle.surfaces && Array.isArray(handle.surfaces.glassPanes)) handle.surfaces.glassPanes = kept;
  }

  // Sanitize clothParts
  const cps = handle.clothParts || handle.surfaces?.clothParts;
  if (Array.isArray(cps)) {
    const kept = [];
    for (const part of cps) {
      if (!part || !Array.isArray(part.position) || !Array.isArray(part.size)) { kept.push(part); continue; }
      const [px, py, pz] = part.position;
      const [w, h] = part.size;
      const rotY = Array.isArray(part.rotation) ? Number(part.rotation[1]||0) : Number(part.rotationY ?? part.rotY ?? (part.axis === 'x' ? Math.PI*0.5 : 0));
      const cosY = Math.cos(rotY), sinY = Math.sin(rotY);
      const pin = String(part.pin || part.pinnedEdge || 'top').toLowerCase();
      const getPinPts = (cx, cy, cz) => {
        const pts = [];
        for (let i = 0; i < 3; i += 1) {
          const t = (i - 1) * 0.4;
          if (pin === 'bottom') pts.push([cx + t*w*cosY, cy - h*0.5, cz - t*w*sinY]);
          else if (pin === 'left') pts.push([cx - w*0.5*cosY, cy + t*h, cz + w*0.5*sinY]);
          else if (pin === 'right') pts.push([cx + w*0.5*cosY, cy + t*h, cz - w*0.5*sinY]);
          else pts.push([cx + t*w*cosY, cy + h*0.5, cz - t*w*sinY]);
        }
        return pts;
      };
      const maxGap = (cx, cy, cz) => {
        let mg = 0;
        for (const [qx, qy, qz] of getPinPts(cx, cy, cz)) {
          const ns = nearestSolid(qx, qy, qz, 6);
          const d = ns ? ns[3] : 7;
          if (d > mg) mg = d;
        }
        return mg;
      };
      if (maxGap(px, py, pz) <= 2.0) { kept.push(part); continue; }
      const midPin = getPinPts(px, py, pz)[1];
      const ns = nearestSolid(midPin[0], midPin[1], midPin[2], 32);
      if (ns) {
        const tx = (ns[0] + 0.5) * vs, ty = (ns[1] + 0.5) * vs, tz = (ns[2] + 0.5) * vs;
        const dx = tx - midPin[0], dy = ty - midPin[1], dz = tz - midPin[2];
        kept.push({ ...part, position: [+(px+dx).toFixed(4), +(py+dy).toFixed(4), +(pz+dz).toFixed(4)] });
      }
    }
    if (Array.isArray(handle.clothParts)) handle.clothParts = kept;
    if (handle.surfaces && Array.isArray(handle.surfaces.clothParts)) handle.surfaces.clothParts = kept;
  }
  return handle;
}

