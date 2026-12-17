/**
 * @file src/content/packs/premises/p3b_c1_prem_karst_wharf_subterranean_post.js
 * Phase 3B (Wave P3B20 Seat 1) Reworked Leasable Premises Module:
 * `c1_prem_karst_wharf_subterranean_post` - 暗河石阶矿灯商贸栈房
 * (Karst Wharf Subterranean Post).
 *
 * Phase 3B Repairs & Subterranean Karst Wharf Preservation:
 *  1. Complete fix for `levels_disconnected`:
 *       - Wide 8-step solid stone wharf staircase connecting ground quay apron (0.00m)
 *         to Floor 1 Karst Wharf Trading Hall & Pier Landing (0.80m).
 *       - Continuous 1.70m-wide 34-step solid-riser timber-and-stone staircase along
 *         the West bay ascending from Floor 1 (0.80m) directly to Floor 2 Expedition
 *         Office & Relic Vault (4.20m), with generous stairwell cutout (>= 2.80m clear
 *         headroom) and solidly seated 2F railings (`levels: [0, 0.8, 4.2]`).
 *  2. True hollowed wharf portals (`g.clearBox`, zero blocking glass):
 *       - South karst wharf arch portal (2.20m wide x 2.60m high) and North rear tunnel
 *         freight door (2.00m wide x 2.50m high) cleanly carved with zero glass.
 *  3. Canonical 3D `waterLayout` v2 (zero baked water voxels):
 *       - Dry-carved South-West subterranean dark-river boat slip declared via `waterLayout`
 *         version 2 (`pools` + `flows`) and `waterBasin` metadata.
 *  4. Authentic karst cavern craft & dual nocturnal glow (cyan crystal + warm amber):
 *       - Mossy karst limestone rock plinth, pale ashlar walls with riveted brass pilasters,
 *         NE stone hearth with continuous hollow vertical flue, glowing cyan subterranean
 *         crystal clusters, warm amber miner lanterns, slate-and-copper-seam pitched roof,
 *         1F trading counter & crystal display, and 2F expedition office & brass relic vault.
 *  5. Two real named movable child submeshes bound in `handle.object3D`, `kineticParts`,
 *     and `atomicSpec`:
 *       - `karst_miner_lantern_sign`: swaying forged-iron & warm-amber miner-lantern
 *         signboard overlooking the South karst wharf landing.
 *       - `wharf_cargo_derrick`: rotating timber-and-iron freight crane boom overlooking
 *         the SW dark-river boat slip.
 *  6. Top-level static exports (`entryId`, `spec`, `facadePlan`, `interiorMeta`,
 *     `furnishingMeta`, `kineticParts`, `atomicSpec`, `waterLayout`) so `readAtomicSpec(entry)`
 *     passes without calling `build()`, plus flush ground seating (`bufMinY === 0`, `groundOffsetY = 0`).
 */

import {
  VoxelCraftGrid,
  shadeColorHex,
} from '../../../core/VoxelCraftKernel.js';
import {
  finish,
} from '../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c1_prem_karst_wharf_subterranean_post';

const VS = 0.10; // 100mm karst limestone, riveted brass & dark timber craft
const GRID_W = 140; // 14.00m width
const GRID_H = 112; // 11.20m height
const GRID_D = 120; // 12.00m depth

const GRADE = 0; // 0.00m Subterranean canal bed & quay apron
const DECK = 8; // 0.80m Floor 1 Karst Wharf Trading Hall & Stone Pier
const FLOOR2 = 42; // 4.20m Floor 2 Expedition Office & Relic Vault
const EAVES = 74; // 7.40m Riveted Brass & Slate Eaves Plate
const RIDGE = 98; // 9.80m Slate-and-Copper-Seam Gable Ridge
const CHIM_TOP = 106; // 10.60m NE Karst Hearth Hollow-Flue Chimney Crown

const MID = 70; // X centerline (7.00m)
const MID_Z = 60; // Z centerline (6.00m)

// Main Subterranean Trading Post Footprint (10.40m wide x 6.80m deep)
const KP_X0 = 18;
const KP_X1 = 122;
const KP_Z0 = 20;
const KP_Z1 = 88;

// South-West Dry-Carved Subterranean Dark-River Boat Slip (zero baked water voxels)
const SLIP_X0 = 14;
const SLIP_X1 = 52;
const SLIP_Z0 = 88;
const SLIP_Z1 = 112;

// South Wharf Main Arch Portal (2.20m wide x 2.60m high)
const DOOR_W = 22;
const DOOR_H = 26;

// West Interior Timber-and-Stone Staircase (1F 0.80m -> 2F 4.20m), 34 steps South -> North
const ST_X0 = 22;
const ST_X1 = 38;
const ST_Z_START = 78; // z = 78 (y=9) -> z = 45 (y=42)

// Northeast Karst Hearth & Continuous Hollow Chimney Flue
const CHIM_X0 = 104;
const CHIM_X1 = 114;
const CHIM_Z0 = 22;
const CHIM_Z1 = 32;
const FLUE_X0 = 107;
const FLUE_X1 = 111;
const FLUE_Z0 = 25;
const FLUE_Z1 = 29;

// Movable child submesh keys
const LANTERN_SIGN_KEY = 'karst_miner_lantern_sign';
const DERRICK_KEY = 'wharf_cargo_derrick';

function toLocalX(gx) {
  return +((gx - MID) * VS).toFixed(4);
}
function toLocalY(gy) {
  return +(gy * VS).toFixed(4);
}
function toLocalZ(gz) {
  return +((gz - MID_Z) * VS).toFixed(4);
}

// Canonical 3D waterLayout v2 for the dry-carved SW dark-river boat slip (zero baked water voxels)
export const waterLayout = Object.freeze({
  version: 2,
  pools: Object.freeze([
    Object.freeze({
      id: 'karst_subterranean_river_slip',
      outlineXZ: Object.freeze([
        Object.freeze([toLocalX(SLIP_X0 + 2), toLocalZ(SLIP_Z0 + 2)]),
        Object.freeze([toLocalX(SLIP_X1 - 2), toLocalZ(SLIP_Z0 + 2)]),
        Object.freeze([toLocalX(SLIP_X1 - 2), toLocalZ(SLIP_Z1 - 2)]),
        Object.freeze([toLocalX(SLIP_X0 + 2), toLocalZ(SLIP_Z1 - 2)]),
      ]),
      bottomY: 0.1,
      levelY: 0.5,
      rimY: toLocalY(DECK),
      waveM: 0.02,
    }),
  ]),
  flows: Object.freeze([]),
});

const WATER_BASIN_SPEC = Object.freeze({
  id: 'karst_subterranean_river_slip',
  kind: 'subterranean_karst_river_slip',
  dryCarved: true,
  floorY: 0.1,
  waterLevelY: 0.5,
  rimY: toLocalY(DECK),
  bounds: Object.freeze({
    minX: toLocalX(SLIP_X0 + 2),
    maxX: toLocalX(SLIP_X1 - 2),
    minY: 0.1,
    maxY: toLocalY(DECK),
    minZ: toLocalZ(SLIP_Z0 + 2),
    maxZ: toLocalZ(SLIP_Z1 - 2),
  }),
  inlet: Object.freeze({
    x: toLocalX(33),
    y: 0.5,
    z: toLocalZ(SLIP_Z1 - 2),
    source: 'subterranean_karst_channel',
  }),
  outlet: Object.freeze({
    x: toLocalX(33),
    y: 0.1,
    z: toLocalZ(SLIP_Z0 + 2),
    target: 'cavern_sluice_drain',
  }),
});

const KARST_HEARTH_SPEC = Object.freeze({
  id: 'karst_wharf_warming_hearth',
  roomId: 'ground_wharf_trading_hall',
  kind: 'karst_stone_hearth',
  firebox: Object.freeze({
    x: toLocalX(109),
    y: toLocalY(DECK + 4),
    z: toLocalZ(28),
    minX: toLocalX(CHIM_X0 + 1),
    maxX: toLocalX(CHIM_X1 - 1),
    minY: toLocalY(DECK + 1),
    maxY: toLocalY(DECK + 13),
    minZ: toLocalZ(CHIM_Z0 + 2),
    maxZ: toLocalZ(CHIM_Z1 + 1),
  }),
  flue: Object.freeze({
    continuousHollow: true,
    minX: toLocalX(FLUE_X0),
    maxX: toLocalX(FLUE_X1),
    minZ: toLocalZ(FLUE_Z0),
    maxZ: toLocalZ(FLUE_Z1),
    bottomY: toLocalY(DECK + 8),
    topY: toLocalY(CHIM_TOP + 1),
  }),
  chimneyCapY: toLocalY(CHIM_TOP),
});

export const spec = Object.freeze({
  id: entryId,
  name: '暗河石阶矿灯商贸栈房',
  nameZh: '暗河石阶矿灯商贸栈房',
  nameEn: 'Karst Wharf Subterranean Post',
  buildingRole: 'subterranean_river_post',
  premisesCategory: 'subterranean_river_post',
  polityId: 'neutral_clockwork_relic_expedition',
  tier: 2,
  voxelSizeMeters: VS,
  grade: GRADE,
  stories: 2,
  storyHeightsMeters: Object.freeze([0.8, 3.4, 3.2]),
  doorClearWidthM: 2.2,
  doorClearHeightM: 2.6,
  footprintMeters: Object.freeze({ width: 10.8, depth: 9.2 }),
  waterLayout,
  waterBasin: WATER_BASIN_SPEC,
  palette: Object.freeze({
    karstDark: 0x6c6b64,
    karstMid: 0x939086,
    karstPale: 0xb8b5ab,
    cavernMoss: 0x4e6348,
    timberDark: 0x4b3828,
    timberPlank: 0x75593f,
    brassRivet: 0xb58b3c,
    slateRoof: 0x3e4954,
    copperSeam: 0x46786b,
    ironDark: 0x2d3138,
    bannerTeal: 0x2e646c,
    bannerOchre: 0xc28c32,
    bannerSlate: 0x424d59,
    crystalGlow: 0x4ed4e8,
    minerGlow: 0xffb547,
    emberGlow: 0xff6e24,
  }),
});

export const facadePlan = Object.freeze({
  style: 'subterranean_karst_limestone_and_riveted_brass_wharf_post',
  primaryEntrance: 'south',
  secondaryEntrance: 'north',
  facades: Object.freeze({
    south: Object.freeze({
      features: Object.freeze([
        'stepped_stone_wharf_stair_and_dry_carved_sw_dark_river_slip',
        'pale_karst_limestone_arches_with_riveted_brass_pilasters',
        'swaying_clockwork_miner_lantern_sign_and_rotating_wharf_cargo_derrick',
        'glowing_cyan_subterranean_crystal_clusters_and_warm_amber_windows',
      ]),
    }),
    north: Object.freeze({
      features: Object.freeze([
        'rear_tunnel_freight_portal_and_ne_karst_hearth_chimney',
        'riveted_brass_pilasters_and_recessed_amber_windows',
      ]),
    }),
    west: Object.freeze({
      features: Object.freeze([
        'mossy_karst_rock_piers_overlooking_dark_river_slip',
        'slate_and_copper_seam_gable_with_teal_expedition_banner',
      ]),
    }),
    east: Object.freeze({
      features: Object.freeze([
        'stepped_limestone_buttresses_and_crystal_gallery_window',
        'slate_and_copper_seam_gable_with_ochre_expedition_banner',
      ]),
    }),
  }),
});

export const interiorMeta = Object.freeze({
  assetId: entryId,
  interiorMode: 'procedural',
  interiorRoomType: 'karst_wharf_subterranean_post',
  walkable: true,
  stories: 2,
  floors: Object.freeze([0, 0.8, 4.2]),
  storyHeightsMeters: Object.freeze([0.8, 3.4, 3.2]),
  waterLayout,
  waterBasin: WATER_BASIN_SPEC,
  facilities: Object.freeze({
    hearths: Object.freeze([KARST_HEARTH_SPEC]),
  }),
  doorClearanceMeters: Object.freeze({
    width: +(DOOR_W * VS).toFixed(4),
    height: +(DOOR_H * VS).toFixed(4),
  }),
  doorBaseY: DECK,
  door: Object.freeze({
    cellX: MID,
    cellY: DECK + 1,
    cellZ: KP_Z1,
    widthCells: DOOR_W,
    heightCells: DOOR_H,
  }),
  plan: Object.freeze({
    a: KP_X0,
    b: KP_X1,
    c: KP_Z0,
    d: KP_Z1,
    mid: MID,
    grade: GRADE,
    plate: EAVES,
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'subterranean_quay_apron',
      name: '暗河石阶栈桥码头平台',
      floor: 0,
      floorYMeters: 0,
      boundsVoxels: Object.freeze({ x0: 54, x1: 122, y0: 1, y1: 30, z0: 96, z1: 112 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'ground_wharf_trading_hall',
      name: '一层暗河渡口商贸正厅与晶石展柜',
      floor: 1,
      floorYMeters: 0.8,
      boundsVoxels: Object.freeze({ x0: KP_X0 + 3, x1: KP_X1 - 3, y0: DECK + 1, y1: FLOOR2 - 1, z0: KP_Z0 + 3, z1: KP_Z1 - 3 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'second_expedition_office',
      name: '二层勘探商栈账房与黄铜密库',
      floor: 2,
      floorYMeters: 4.2,
      boundsVoxels: Object.freeze({ x0: KP_X0 + 3, x1: KP_X1 - 3, y0: FLOOR2 + 1, y1: EAVES - 1, z0: KP_Z0 + 3, z1: KP_Z1 - 3 }),
      walkable: true,
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'south_wharf_approach_stair',
      fromFloor: 0,
      toFloor: 1,
      boundsVoxels: Object.freeze({ x0: 58, x1: 82, y0: 1, y1: DECK, z0: 97, z1: 104 }),
      direction: 'north',
    }),
    Object.freeze({
      id: 'west_karst_post_stair',
      fromFloor: 1,
      toFloor: 2,
      boundsVoxels: Object.freeze({ x0: ST_X0, x1: ST_X1, y0: DECK + 1, y1: FLOOR2, z0: ST_Z_START - 33, z1: ST_Z_START }),
      direction: 'north',
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'main_wharf_landing_door',
      face: 'south',
      floor: 1,
      clearWidthMeters: +(DOOR_W * VS).toFixed(4),
      clearHeightMeters: +(DOOR_H * VS).toFixed(4),
      boundsVoxels: Object.freeze({ x0: MID - 11, x1: MID + 11, y0: DECK + 1, y1: DECK + DOOR_H, z0: KP_Z1 - 3, z1: KP_Z1 + 3 }),
    }),
  ]),
  flueChannels: Object.freeze([
    Object.freeze({
      id: 'north_wharf_hearth_flue',
      hearthBoundsVoxels: Object.freeze({ x0: CHIM_X0 + 1, x1: CHIM_X1 - 1, y0: DECK + 1, y1: DECK + 13, z0: CHIM_Z0 + 2, z1: CHIM_Z1 + 1 }),
      boundsVoxels: Object.freeze({ x0: FLUE_X0, x1: FLUE_X1, y0: DECK + 8, y1: CHIM_TOP + 1, z0: FLUE_Z0, z1: FLUE_Z1 }),
      hollow: true,
      hearthFloors: Object.freeze([1]),
    }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: LANTERN_SIGN_KEY,
    kind: 'karst_miner_lantern_sign',
    mode: 'rotate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toLocalX(92), toLocalY(DECK + 24), toLocalZ(KP_Z1 + 5)]),
    amplitude: 0.18,
    periodSec: 4.2,
    phase: 0.3,
  }),
  Object.freeze({
    node: DERRICK_KEY,
    kind: 'wharf_cargo_derrick',
    mode: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(54), toLocalY(DECK + 22), toLocalZ(94)]),
    amplitude: 0.55,
    periodSec: 8.0,
    phase: 1.0,
  }),
]);

export const furnishingMeta = Object.freeze({
  buildingRole: 'subterranean_river_post',
  storageProfile: Object.freeze({
    kind: 'karst_relic_vault',
    slots: 24,
  }),
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'socket_wharf_main_door',
      role: 'entrance',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 0.8, z: toLocalZ(KP_Z1 + 7) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 0.8, z: toLocalZ(KP_Z1 + 2) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 0.8, z: toLocalZ(KP_Z1 - 6) }) }),
    }),
    Object.freeze({
      id: 'socket_wharf_trading_counter',
      role: 'counter',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(66), y: 0.8, z: toLocalZ(50) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(66), y: 0.8, z: toLocalZ(44) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(66), y: 0.8, z: toLocalZ(54) }) }),
    }),
    Object.freeze({
      id: 'socket_karst_relic_vault',
      role: 'storage',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(102), y: 4.2, z: toLocalZ(50) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(102), y: 4.2, z: toLocalZ(56) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(102), y: 4.2, z: toLocalZ(46) }) }),
    }),
    Object.freeze({
      id: 'socket_karst_miner_lantern_sign',
      role: 'control',
      part: LANTERN_SIGN_KEY,
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(92), y: 0.8, z: toLocalZ(KP_Z1 + 7) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(92), y: 0.8, z: toLocalZ(KP_Z1 + 5) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(92), y: 0.8, z: toLocalZ(KP_Z1 + 9) }) }),
    }),
    Object.freeze({
      id: 'socket_wharf_cargo_derrick',
      role: 'control',
      part: DERRICK_KEY,
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(60), y: 0.8, z: toLocalZ(94) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(56), y: 0.8, z: toLocalZ(94) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(64), y: 0.8, z: toLocalZ(94) }) }),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'door_wharf_main',
      kind: 'door',
      socket: 'socket_wharf_main_door',
      at: Object.freeze([toLocalX(MID), 0.8, toLocalZ(KP_Z1)]),
    }),
    Object.freeze({
      id: 'counter_wharf_trading',
      kind: 'counter',
      socket: 'socket_wharf_trading_counter',
      at: Object.freeze([toLocalX(66), 1.8, toLocalZ(42)]),
    }),
    Object.freeze({
      id: 'storage_karst_relic_vault',
      kind: 'storage',
      slots: 24,
      accepts: Object.freeze(['ore', 'crystal', 'relic', 'crate']),
      socket: 'socket_karst_relic_vault',
      at: Object.freeze([toLocalX(102), 4.7, toLocalZ(62)]),
    }),
    Object.freeze({
      id: 'control_karst_miner_lantern_sign',
      kind: 'control',
      node: LANTERN_SIGN_KEY,
      socket: 'socket_karst_miner_lantern_sign',
      at: Object.freeze([toLocalX(92), 2.8, toLocalZ(KP_Z1 + 5)]),
    }),
    Object.freeze({
      id: 'control_wharf_cargo_derrick',
      kind: 'control',
      node: DERRICK_KEY,
      socket: 'socket_wharf_cargo_derrick',
      at: Object.freeze([toLocalX(54), 3.0, toLocalZ(94)]),
    }),
  ]),
});

export function build(id = entryId, ctx = {}) {
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });
  const P = spec.palette;

  const karstDark = P.karstDark;
  const karstMid = P.karstMid;
  const karstPale = P.karstPale;
  const moss = P.cavernMoss;
  const timberDark = P.timberDark;
  const timberPlank = P.timberPlank;
  const brass = P.brassRivet;
  const slateRoof = P.slateRoof;
  const copperSeam = P.copperSeam;
  const iron = P.ironDark;
  const crystalGlow = P.crystalGlow;
  const minerGlow = P.minerGlow;
  const emberGlow = P.emberGlow;

  // =========================================================================
  // 1. KARST QUAY PLINTH (y = 0), DRY-CARVED SW RIVER SLIP & STONE WHARF STAIR
  // =========================================================================
  // Flush cavern floor apron (bufMinY === 0)
  g.box(12, GRADE, 16, 128, GRADE, 114, karstDark, 'ashlar');
  // Raised mossy karst limestone deck foundation (y = 1 .. DECK) under post & SE quay
  g.box(KP_X0, 1, KP_Z0, KP_X1, DECK, KP_Z1, karstDark, 'ashlar');
  g.box(52, 1, KP_Z1, KP_X1, DECK, 98, karstDark, 'ashlar');
  g.box(KP_X0 + 2, DECK, KP_Z0 + 2, KP_X1 - 2, DECK, KP_Z1 - 2, karstMid, 'ashlar');
  g.box(54, DECK, KP_Z1, KP_X1 - 2, DECK, 97, karstMid, 'ashlar');

  // Dry-carved SW dark-river boat slip rim walls (zero baked water voxels; water via waterLayout v2)
  g.box(SLIP_X0, 1, SLIP_Z0, SLIP_X0 + 2, DECK, SLIP_Z1, karstDark, 'ashlar');
  g.box(SLIP_X0, 1, SLIP_Z0, SLIP_X1, DECK, SLIP_Z0 + 2, karstDark, 'ashlar');
  g.box(SLIP_X0, 1, SLIP_Z0, SLIP_X0 + 2, 3, SLIP_Z1, moss, 'ashlar');
  g.box(52, 1, SLIP_Z0, 54, 3, 98, moss, 'ashlar');

  // Wide 8-step solid stone wharf staircase connecting y = 0 quay apron -> y = DECK (0.80m)
  for (let s = 0; s < DECK; s += 1) {
    const sy = 1 + s;
    const sz = 105 - s; // z = 105 (y=1) -> z = 98 (y=8)
    g.box(58, 1, sz, 82, sy, sz, karstPale, 'ashlar');
  }
  // Glowing cyan subterranean crystal clusters on mossy karst quay piers
  g.box(14, DECK + 1, 90, 16, DECK + 5, 92, crystalGlow, 'emissive');
  g.box(116, DECK + 1, 94, 119, DECK + 6, 97, crystalGlow, 'emissive');
  // Timber mooring bollards on SE wharf landing
  g.box(54, DECK + 1, 96, 56, DECK + 6, 98, timberDark, 'timber');
  g.box(110, DECK + 1, 95, 112, DECK + 6, 97, timberDark, 'timber');

  // =========================================================================
  // 2. 1F KARST LIMESTONE WALLS & 2F RIVETED BRASS-PILASTER VAULT WALLS
  // =========================================================================
  g.box(KP_X0, DECK + 1, KP_Z0, KP_X1, FLOOR2, KP_Z0 + 2, karstPale, 'ashlar'); // North
  g.box(KP_X0, DECK + 1, KP_Z1 - 2, KP_X1, FLOOR2, KP_Z1, karstPale, 'ashlar'); // South
  g.box(KP_X0, DECK + 1, KP_Z0, KP_X0 + 2, FLOOR2, KP_Z1, karstPale, 'ashlar'); // West
  g.box(KP_X1 - 2, DECK + 1, KP_Z0, KP_X1, FLOOR2, KP_Z1, karstPale, 'ashlar'); // East

  // 2F Karst Limestone & Dark Timber Upper Story Walls (y = FLOOR2 + 1 .. EAVES)
  g.box(KP_X0, FLOOR2 + 1, KP_Z0, KP_X1, EAVES, KP_Z0 + 2, karstMid, 'ashlar');
  g.box(KP_X0, FLOOR2 + 1, KP_Z1 - 2, KP_X1, EAVES, KP_Z1, karstMid, 'ashlar');
  g.box(KP_X0, FLOOR2 + 1, KP_Z0, KP_X0 + 2, EAVES, KP_Z1, karstMid, 'ashlar');
  g.box(KP_X1 - 2, FLOOR2 + 1, KP_Z0, KP_X1, EAVES, KP_Z1, karstMid, 'ashlar');

  // Riveted Brass Vertical Pilasters & Horizontal Cornice Bands
  for (const px of [KP_X0, 46, 94, KP_X1 - 2]) {
    g.box(px, DECK + 1, KP_Z0 - 1, px + 2, EAVES, KP_Z0 + 1, brass, 'metal');
    g.box(px, DECK + 1, KP_Z1 - 1, px + 2, EAVES, KP_Z1 + 1, brass, 'metal');
  }
  for (const pz of [KP_Z0, 54, KP_Z1 - 2]) {
    g.box(KP_X0 - 1, DECK + 1, pz, KP_X0 + 1, EAVES, pz + 2, brass, 'metal');
    g.box(KP_X1 - 1, DECK + 1, pz, KP_X1 + 1, EAVES, pz + 2, brass, 'metal');
  }
  for (const by of [FLOOR2, EAVES - 2]) {
    g.box(KP_X0 - 1, by, KP_Z0 - 1, KP_X1 + 1, by + 2, KP_Z0 + 1, brass, 'metal');
    g.box(KP_X0 - 1, by, KP_Z1 - 1, KP_X1 + 1, by + 2, KP_Z1 + 1, brass, 'metal');
    g.box(KP_X0 - 1, by, KP_Z0 - 1, KP_X0 + 1, by + 2, KP_Z1 + 1, brass, 'metal');
    g.box(KP_X1 - 1, by, KP_Z0 - 1, KP_X1 + 1, by + 2, KP_Z1 + 1, brass, 'metal');
  }

  // =========================================================================
  // 3. SOUTH WHARF MAIN ARCH PORTAL & NORTH FREIGHT DOOR (ZERO GLASS)
  // =========================================================================
  const doorX0 = MID - Math.floor(DOOR_W / 2); // 59
  const doorX1 = MID + Math.floor(DOOR_W / 2); // 81

  g.box(doorX0 - 3, DECK + 1, KP_Z1 - 2, doorX0 - 1, DECK + DOOR_H + 3, KP_Z1 + 2, karstDark, 'ashlar');
  g.box(doorX1 + 1, DECK + 1, KP_Z1 - 2, doorX1 + 3, DECK + DOOR_H + 3, KP_Z1 + 2, karstDark, 'ashlar');
  g.box(doorX0 - 4, DECK + DOOR_H + 1, KP_Z1 - 2, doorX1 + 4, DECK + DOOR_H + 4, KP_Z1 + 2, brass, 'metal');
  g.clearBox(doorX0, DECK + 1, KP_Z1 - 4, doorX1, DECK + DOOR_H, KP_Z1 + 6);

  // North Rear Tunnel Freight Door (2.00m wide x 2.50m high)
  g.box(MID - 12, DECK + 1, KP_Z0 - 1, MID - 11, DECK + 27, KP_Z0 + 2, timberDark, 'timber');
  g.box(MID + 11, DECK + 1, KP_Z0 - 1, MID + 12, DECK + 27, KP_Z0 + 2, timberDark, 'timber');
  g.box(MID - 12, DECK + 26, KP_Z0 - 1, MID + 12, DECK + 28, KP_Z0 + 2, brass, 'metal');
  g.clearBox(MID - 10, DECK + 1, KP_Z0 - 4, MID + 10, DECK + 25, KP_Z0 + 4);

  // Entry Miner Sconce Lanterns (warm amber nocturnal glow)
  for (const lx of [doorX0 - 4, doorX1 + 4]) {
    g.box(lx, DECK + 17, KP_Z1 + 1, lx, DECK + 21, KP_Z1 + 2, iron, 'metal');
    g.box(lx - 1, DECK + 18, KP_Z1 + 2, lx + 1, DECK + 20, KP_Z1 + 3, minerGlow, 'emissive');
  }

  // =========================================================================
  // 4. FLOOR 2 SLAB & CONTINUOUS WEST TIMBER-AND-STONE STAIRCASE (0.8m -> 4.2m)
  // =========================================================================
  g.box(KP_X0 + 1, FLOOR2 - 1, KP_Z0 + 1, KP_X1 - 1, FLOOR2, KP_Z1 - 1, timberPlank, 'timber');
  // Generous stairwell cutout in FLOOR2 slab above West stair
  g.clearBox(ST_X0, FLOOR2 - 1, ST_Z_START - 32, ST_X1, FLOOR2 + 1, ST_Z_START + 3);

  // 34 continuous solid-riser steps: z = 78 (y=9) -> z = 45 (y=42)
  for (let s = 0; s < 34; s += 1) {
    const sy = DECK + 1 + s;
    const sz = ST_Z_START - s;
    g.box(ST_X0, DECK + 1, sz, ST_X1, sy, sz, timberDark, 'timber');
    g.box(ST_X0, sy, sz, ST_X1, sy, sz, shadeColorHex(P.timberPlank, 0.96), 'timber');
  }
  // 2F stairwell guardrails solidly seated on uncut FLOOR2 slab
  g.box(ST_X1 + 1, FLOOR2 + 1, ST_Z_START - 33, ST_X1 + 2, FLOOR2 + 9, ST_Z_START + 3, timberDark, 'timber');
  g.box(ST_X0 - 1, FLOOR2 + 1, ST_Z_START + 4, ST_X1 + 2, FLOOR2 + 9, ST_Z_START + 5, timberDark, 'timber');

  // =========================================================================
  // 5. SLATE-AND-COPPER-SEAM PITCHED ROOF & NE KARST HEARTH (HOLLOW FLUE)
  // =========================================================================
  const roofHalfZ = Math.floor((KP_Z1 - KP_Z0) / 2) + 4; // 38
  for (let dz = 0; dz <= roofHalfZ; dz += 1) {
    const ry = EAVES + Math.floor(((roofHalfZ - dz) * (RIDGE - EAVES)) / roofHalfZ);
    const rCol = dz % 6 === 0 ? copperSeam : slateRoof;
    g.box(KP_X0 - 3, ry, MID_Z - dz, KP_X1 + 3, ry + 2, MID_Z - dz, rCol, 'ashlar');
    g.box(KP_X0 - 3, ry, MID_Z + dz, KP_X1 + 3, ry + 2, MID_Z + dz, rCol, 'ashlar');
    if (ry > EAVES + 1 && dz <= roofHalfZ - 4) {
      g.box(KP_X0, EAVES + 1, MID_Z - dz, KP_X0 + 2, ry, MID_Z - dz, karstMid, 'ashlar');
      g.box(KP_X0, EAVES + 1, MID_Z + dz, KP_X0 + 2, ry, MID_Z + dz, karstMid, 'ashlar');
      g.box(KP_X1 - 2, EAVES + 1, MID_Z - dz, KP_X1, ry, MID_Z - dz, karstMid, 'ashlar');
      g.box(KP_X1 - 2, EAVES + 1, MID_Z + dz, KP_X1, ry, MID_Z + dz, karstMid, 'ashlar');
    }
  }
  g.box(KP_X0 - 4, RIDGE + 1, MID_Z - 1, KP_X1 + 4, RIDGE + 3, MID_Z + 1, copperSeam, 'metal');

  // Northeast Karst Stone Hearth & Continuous Hollow Chimney Flue
  g.box(CHIM_X0, DECK + 1, CHIM_Z0, CHIM_X1, CHIM_TOP, CHIM_Z1, karstDark, 'ashlar');
  g.box(CHIM_X0 - 1, CHIM_TOP - 2, CHIM_Z0 - 1, CHIM_X1 + 1, CHIM_TOP, CHIM_Z1 + 1, karstPale, 'ashlar');
  g.clearBox(CHIM_X0 + 2, DECK + 2, CHIM_Z0 + 3, CHIM_X1 - 2, DECK + 12, CHIM_Z1 + 2);
  g.box(CHIM_X0 + 2, DECK + 2, CHIM_Z0 + 3, CHIM_X1 - 2, DECK + 4, CHIM_Z1 - 1, emberGlow, 'emissive');
  g.clearBox(FLUE_X0, DECK + 8, FLUE_Z0, FLUE_X1, CHIM_TOP + 2, FLUE_Z1);

  // =========================================================================
  // 6. 1F WHARF TRADING COUNTER & CRYSTAL GALLERY + 2F OFFICE & RELIC VAULT
  // =========================================================================
  // 1F Brass-Trimmed Wharf Trading Counter & Miner Desk Lamp
  g.box(50, DECK + 1, 34, 82, DECK + 8, 42, timberDark, 'timber');
  g.box(49, DECK + 9, 33, 83, DECK + 9, 43, brass, 'metal');
  g.box(65, DECK + 10, 37, 67, DECK + 13, 39, minerGlow, 'emissive');
  // 1F East Glowing Crystal Specimen Pedestals
  g.box(94, DECK + 1, 56, 114, DECK + 7, 74, karstDark, 'ashlar');
  g.box(98, DECK + 8, 60, 102, DECK + 14, 64, crystalGlow, 'emissive');
  g.box(106, DECK + 8, 66, 110, DECK + 13, 70, crystalGlow, 'emissive');

  // 2F Expedition Mapping Desk & Brass-Bound Relic Vault Chest
  g.box(52, FLOOR2 + 1, 44, 80, FLOOR2 + 8, 54, timberPlank, 'timber');
  g.box(65, FLOOR2 + 9, 48, 67, FLOOR2 + 12, 50, minerGlow, 'emissive');
  g.box(94, FLOOR2 + 1, 56, 112, FLOOR2 + 9, 70, timberDark, 'timber');
  g.box(94, FLOOR2 + 5, 56, 112, FLOOR2 + 6, 70, brass, 'metal');

  // =========================================================================
  // 7. TWO NAMED MOVABLE CHILD SUBMESHES (Solidly Anchored, Zero detached_cells)
  // =========================================================================
  // 7A. `karst_miner_lantern_sign`: Swaying Clockwork Miner-Lantern Bracket Signboard
  g.box(92, DECK + 24, KP_Z1, 92, DECK + 25, KP_Z1 + 6, iron, 'metal');
  g.box(92, DECK + 21, KP_Z1 + 5, 92, DECK + 23, KP_Z1 + 5, iron, LANTERN_SIGN_KEY);
  g.box(90, DECK + 17, KP_Z1 + 4, 94, DECK + 21, KP_Z1 + 6, minerGlow, LANTERN_SIGN_KEY);

  // 7B. `wharf_cargo_derrick`: Rotating Subterranean Freight Derrick over SW River Slip
  g.box(53, DECK + 1, 93, 55, DECK + 22, 95, timberDark, 'timber');
  g.box(44, DECK + 21, 94, 55, DECK + 23, 94, iron, DERRICK_KEY);
  g.box(44, DECK + 15, 94, 44, DECK + 20, 94, iron, DERRICK_KEY);
  g.box(42, DECK + 12, 92, 46, DECK + 15, 96, brass, DERRICK_KEY);

  // =========================================================================
  // 8. RECESSED AMBER MINER-LAMP WINDOWS (`glassPanes`, strictly outside portals)
  // =========================================================================
  const glassPanes = [];
  const warmAmberGlass = 0xebd094;

  function carveWindowZ(wx0, wx1, wy0, wy1, wzWall, faceSign) {
    g.box(wx0 - 1, wy0 - 1, wzWall - 1, wx1 + 1, wy1 + 1, wzWall + 1, brass, 'metal');
    g.clearBox(wx0, wy0, wzWall - 2, wx1, wy1, wzWall + 2);
    const cx = (wx0 + wx1) * 0.5;
    const cy = (wy0 + wy1) * 0.5;
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(cx), toLocalY(cy), toLocalZ(wzWall)]),
      size: Object.freeze([+((wx1 - wx0 + 1) * VS).toFixed(3), +((wy1 - wy0 + 1) * VS).toFixed(3)]),
      rotation: Object.freeze([0, faceSign > 0 ? 0 : +Math.PI.toFixed(5), 0]),
      tint: warmAmberGlass,
      opacity: 0.42,
    }));
  }

  function carveWindowX(wxWall, wz0, wz1, wy0, wy1, faceSign) {
    g.box(wxWall - 1, wy0 - 1, wz0 - 1, wxWall + 1, wy1 + 1, wz1 + 1, brass, 'metal');
    g.clearBox(wxWall - 2, wy0, wz0, wxWall + 2, wy1, wz1);
    const cz = (wz0 + wz1) * 0.5;
    const cy = (wy0 + wy1) * 0.5;
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(wxWall), toLocalY(cy), toLocalZ(cz)]),
      size: Object.freeze([+((wz1 - wz0 + 1) * VS).toFixed(3), +((wy1 - wy0 + 1) * VS).toFixed(3)]),
      rotation: Object.freeze([0, faceSign > 0 ? +(Math.PI * 0.5).toFixed(5) : -(Math.PI * 0.5).toFixed(5), 0]),
      tint: warmAmberGlass,
      opacity: 0.42,
    }));
  }

  // 1F South flanking windows (clear of main arch portal 59..81)
  carveWindowZ(28, 38, DECK + 10, DECK + 20, KP_Z1 - 1, 1);
  carveWindowZ(102, 112, DECK + 10, DECK + 20, KP_Z1 - 1, 1);
  // 2F South & North windows
  carveWindowZ(28, 38, FLOOR2 + 10, FLOOR2 + 20, KP_Z1 - 1, 1);
  carveWindowZ(102, 112, FLOOR2 + 10, FLOOR2 + 20, KP_Z1 - 1, 1);
  carveWindowZ(58, 82, FLOOR2 + 10, FLOOR2 + 20, KP_Z1 - 1, 1);
  carveWindowZ(58, 82, FLOOR2 + 10, FLOOR2 + 20, KP_Z0 + 1, -1);
  // 2F West & East gable windows
  carveWindowX(KP_X0 + 1, 46, 62, FLOOR2 + 10, FLOOR2 + 20, -1);
  carveWindowX(KP_X1 - 1, 46, 62, FLOOR2 + 10, FLOOR2 + 20, 1);

  // =========================================================================
  // 9. BRACKETED EXPEDITION BANNERS (`clothParts`, pin: 'top')
  // =========================================================================
  // South 2F solid piers at x = 48 & x = 92 (clear of windows 28..38, 58..82, 102..112)
  for (const bx of [48, 92]) {
    g.box(bx - 3, FLOOR2 + 24, KP_Z1 + 3, bx + 3, FLOOR2 + 25, KP_Z1 + 3, iron, 'metal');
    g.box(bx - 2, FLOOR2 + 24, KP_Z1, bx - 2, FLOOR2 + 25, KP_Z1 + 3, iron, 'metal');
    g.box(bx + 2, FLOOR2 + 24, KP_Z1, bx + 2, FLOOR2 + 25, KP_Z1 + 3, iron, 'metal');
  }
  // West & East 2F solid piers South of side windows (z = 74)
  g.box(KP_X0 - 3, FLOOR2 + 24, 70, KP_X0 - 3, FLOOR2 + 25, 78, iron, 'metal');
  g.box(KP_X0 - 3, FLOOR2 + 24, 71, KP_X0, FLOOR2 + 25, 71, iron, 'metal');
  g.box(KP_X0 - 3, FLOOR2 + 24, 77, KP_X0, FLOOR2 + 25, 77, iron, 'metal');

  g.box(KP_X1 + 3, FLOOR2 + 24, 70, KP_X1 + 3, FLOOR2 + 25, 78, iron, 'metal');
  g.box(KP_X1, FLOOR2 + 24, 71, KP_X1 + 3, FLOOR2 + 25, 71, iron, 'metal');
  g.box(KP_X1, FLOOR2 + 24, 77, KP_X1 + 3, FLOOR2 + 25, 77, iron, 'metal');

  const clothParts = Object.freeze([
    Object.freeze({
      position: Object.freeze([toLocalX(48), toLocalY(FLOOR2 + 24), toLocalZ(KP_Z1 + 3)]),
      size: Object.freeze([0.70, 1.85]),
      rotation: Object.freeze([0, 0, 0]),
      tint: P.bannerTeal,
      pin: 'top',
      amplitude: 0.12,
      phase: 0.2,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(92), toLocalY(FLOOR2 + 24), toLocalZ(KP_Z1 + 3)]),
      size: Object.freeze([0.70, 1.85]),
      rotation: Object.freeze([0, 0, 0]),
      tint: P.bannerOchre,
      pin: 'top',
      amplitude: 0.12,
      phase: 1.1,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(KP_X0 - 3), toLocalY(FLOOR2 + 24), toLocalZ(74)]),
      size: Object.freeze([0.70, 1.85]),
      rotation: Object.freeze([0, -(Math.PI * 0.5).toFixed(5), 0]),
      tint: P.bannerTeal,
      pin: 'top',
      amplitude: 0.12,
      phase: 2.0,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(KP_X1 + 3), toLocalY(FLOOR2 + 24), toLocalZ(74)]),
      size: Object.freeze([0.70, 1.85]),
      rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]),
      tint: P.bannerSlate,
      pin: 'top',
      amplitude: 0.12,
      phase: 2.9,
    }),
  ]);

  ctx.inspectGrid?.(g, 'root');
  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const handle = finish(id, g, effectiveCtx, {
    roughness: 0.85,
    metalness: 0.18,
    groundOffsetY: 0,
    facadePlan,
    interiorMeta,
    waterLayout,
    glassPanes: Object.freeze(glassPanes),
    clothParts,
    kineticParts,
  });

  // Bind named movable submesh buffers, children, and getObjectByName(node)
  if (handle.object3D && Array.isArray(handle.object3D.buffers)) {
    if (!Array.isArray(handle.object3D.children)) handle.object3D.children = [];
    for (let i = 0; i < handle.object3D.buffers.length; i += 1) {
      const buf = handle.object3D.buffers[i];
      if (buf && (buf.materialKey === LANTERN_SIGN_KEY || buf.materialKey === DERRICK_KEY)) {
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
  handle.waterLayout = waterLayout;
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
  waterLayout,
  build,
});
