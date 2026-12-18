/**
 * @file src/content/packs/premises/p3b_c1_prem_karst_wharf_subterranean_post.js
 * Phase 3B / U1A05 Variant B Sculpted Premises Module:
 * `c1_prem_karst_wharf_subterranean_post` - 暗河石阶矿灯商贸栈房
 * (Karst Wharf Subterranean Post).
 *
 * Variant B In-Place Sculpting Upgrade (VS = 0.0625m, 1/16m):
 *  1. Complete `levels_disconnected` fix preserved at 6.25cm resolution:
 *       - Wide stepped stone wharf staircase connecting ground quay apron (0.00m)
 *         to Floor 1 Karst Wharf Trading Hall & Pier Landing (0.8125m).
 *       - Continuous solid-riser timber-and-stone staircase along the West bay
 *         ascending from Floor 1 directly to Floor 2 Expedition Office & Relic Vault
 *         (4.1875m), with generous stairwell cutout and solidly seated 2F railings.
 *  2. True hollowed wharf portals (`g.clearBox`, zero blocking glass) framed by
 *     `ArchitecturalRelief` (`wallFrame`, `archRing`, `steppedPier`) stone voussoir arches,
 *     stepped limestone buttresses, quoins, corbelled chimney cap, and eave rafters.
 *  3. Canonical 3D `waterLayout` v2 (zero baked water voxels) for the dry-carved SW
 *     subterranean dark-river boat slip.
 *  4. Full procedural `paint()` surface craft across all stone, timber, slate, copper,
 *     brass, and forged-iron surfaces.
 *  5. Two real named movable child submeshes bound in `handle.object3D`, `kineticParts`,
 *     and `atomicSpec`: `karst_miner_lantern_sign` and `wharf_cargo_derrick`.
 *  6. Top-level lazy static exports (`entryId`, `spec`, `facadePlan`, `interiorMeta`,
 *     `furnishingMeta`, `kineticParts`, `atomicSpec`, `waterLayout`, `build`, `default`).
 */

import {
  VoxelCraftGrid,
  shadeColorHex,
} from '../../../core/VoxelCraftKernel.js';
import {
  paint,
  finish,
} from '../../../core/VoxelV3SurfaceCraft.js';
import {
  wallFrame,
  archRing,
  steppedPier,
} from '../../../core/ArchitecturalRelief.js';

export const entryId = 'c1_prem_karst_wharf_subterranean_post';

const S = 1.6;
const sc = (v) => Math.round(v * S);

const VS = 0.0625; // 62.5mm (1/16m) karst limestone, riveted brass & dark timber craft
const GRID_W = 224; // 14.00m width (140 * 1.6)
const GRID_H = 180; // 11.25m height (112 * 1.6)
const GRID_D = 192; // 12.00m depth (120 * 1.6)

const GRADE = 0; // 0.00m Subterranean canal bed & quay apron
const DECK = sc(8); // 13 -> 0.8125m Floor 1 Karst Wharf Trading Hall & Stone Pier
const FLOOR2 = sc(42); // 67 -> 4.1875m Floor 2 Expedition Office & Relic Vault
const EAVES = sc(74); // 118 -> 7.375m Riveted Brass & Slate Eaves Plate
const RIDGE = sc(98); // 157 -> 9.8125m Slate-and-Copper-Seam Gable Ridge
const CHIM_TOP = sc(106); // 170 -> 10.625m NE Karst Hearth Hollow-Flue Chimney Crown

const MID = sc(70); // 112 (7.00m)
const MID_Z = sc(60); // 96 (6.00m)

// Main Subterranean Trading Post Footprint (10.44m wide x 6.81m deep)
const KP_X0 = sc(18); // 29
const KP_X1 = sc(122); // 195
const KP_Z0 = sc(20); // 32
const KP_Z1 = sc(88); // 141

// South-West Dry-Carved Subterranean Dark-River Boat Slip (zero baked water voxels)
const SLIP_X0 = sc(14); // 22
const SLIP_X1 = sc(52); // 83
const SLIP_Z0 = sc(88); // 141
const SLIP_Z1 = sc(112); // 179

// South Wharf Main Arch Portal (2.25m wide x 2.625m high)
const DOOR_W = sc(22); // 35 -> use 36 for symmetry
const DOOR_W_SYM = 36;
const DOOR_H = sc(26); // 42

// West Interior Timber-and-Stone Staircase (1F -> 2F), 54 steps South -> North
const ST_X0 = sc(22); // 35
const ST_X1 = sc(38); // 61
const ST_Z_START = sc(78); // 125
const ST_STEPS = FLOOR2 - DECK; // 54 steps (y = 14 .. 67, z = 125 .. 72)

// Northeast Karst Hearth & Continuous Hollow Chimney Flue
const CHIM_X0 = sc(104); // 166
const CHIM_X1 = sc(114); // 182
const CHIM_Z0 = sc(22); // 35
const CHIM_Z1 = sc(32); // 51
const FLUE_X0 = sc(107); // 171
const FLUE_X1 = sc(111); // 178
const FLUE_Z0 = sc(25); // 40
const FLUE_Z1 = sc(29); // 46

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


const WATER_BASIN_SPEC = Object.freeze({
  id: 'karst_subterranean_river_slip',
  kind: 'subterranean_karst_river_slip',
  dryCarved: true,
  floorY: 0.1,
  waterLevelY: 0.5,
  rimY: toLocalY(DECK),
  bounds: Object.freeze({
    minX: toLocalX(SLIP_X0 + 3),
    maxX: toLocalX(SLIP_X1 - 3),
    minY: 0.1,
    maxY: toLocalY(DECK),
    minZ: toLocalZ(SLIP_Z0 + 3),
    maxZ: toLocalZ(SLIP_Z1 - 3),
  }),
  inlet: Object.freeze({
    x: toLocalX(sc(33)),
    y: 0.5,
    z: toLocalZ(SLIP_Z1 - 3),
    source: 'subterranean_karst_channel',
  }),
  outlet: Object.freeze({
    x: toLocalX(sc(33)),
    y: 0.1,
    z: toLocalZ(SLIP_Z0 + 3),
    target: 'cavern_sluice_drain',
  }),
});

const KARST_HEARTH_SPEC = Object.freeze({
  id: 'karst_wharf_warming_hearth',
  roomId: 'ground_wharf_trading_hall',
  kind: 'karst_stone_hearth',
  firebox: Object.freeze({
    x: toLocalX(sc(109)),
    y: toLocalY(DECK + sc(4)),
    z: toLocalZ(sc(28)),
    minX: toLocalX(CHIM_X0 + 2),
    maxX: toLocalX(CHIM_X1 - 2),
    minY: toLocalY(DECK + 2),
    maxY: toLocalY(DECK + sc(13)),
    minZ: toLocalZ(CHIM_Z0 + 3),
    maxZ: toLocalZ(CHIM_Z1 + 2),
  }),
  flue: Object.freeze({
    continuousHollow: true,
    minX: toLocalX(FLUE_X0),
    maxX: toLocalX(FLUE_X1),
    minZ: toLocalZ(FLUE_Z0),
    maxZ: toLocalZ(FLUE_Z1),
    bottomY: toLocalY(DECK + sc(8)),
    topY: toLocalY(CHIM_TOP + 2),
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
  compactStructure: true,
  voxelSizeMeters: VS,
  grade: GRADE,
  stories: 2,
  storyHeightsMeters: Object.freeze([0.8125, 3.375, 3.1875]),
  doorClearWidthM: +(DOOR_W_SYM * VS).toFixed(4),
  doorClearHeightM: +(DOOR_H * VS).toFixed(4),
  footprintMeters: Object.freeze({ width: 10.8, depth: 9.2 }),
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
  floors: Object.freeze([0, toLocalY(DECK), toLocalY(FLOOR2)]),
  storyHeightsMeters: Object.freeze([0.8125, 3.375, 3.1875]),
  waterBasin: WATER_BASIN_SPEC,
  facilities: Object.freeze({
    hearths: Object.freeze([KARST_HEARTH_SPEC]),
  }),
  doorClearanceMeters: Object.freeze({
    width: +(DOOR_W_SYM * VS).toFixed(4),
    height: +(DOOR_H * VS).toFixed(4),
  }),
  doorBaseY: DECK,
  door: Object.freeze({
    cellX: MID,
    cellY: DECK + 1,
    cellZ: KP_Z1,
    widthCells: DOOR_W_SYM,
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
      boundsVoxels: Object.freeze({ x0: sc(54), x1: KP_X1, y0: 1, y1: sc(30), z0: sc(96), z1: sc(112) }),
      walkable: true,
    }),
    Object.freeze({
      id: 'ground_wharf_trading_hall',
      name: '一层暗河渡口商贸正厅与晶石展柜',
      floor: 1,
      floorYMeters: toLocalY(DECK),
      boundsVoxels: Object.freeze({ x0: KP_X0 + 5, x1: KP_X1 - 5, y0: DECK + 1, y1: FLOOR2 - 1, z0: KP_Z0 + 5, z1: KP_Z1 - 5 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'second_expedition_office',
      name: '二层勘探商栈账房与黄铜密库',
      floor: 2,
      floorYMeters: toLocalY(FLOOR2),
      boundsVoxels: Object.freeze({ x0: KP_X0 + 5, x1: KP_X1 - 5, y0: FLOOR2 + 1, y1: EAVES - 1, z0: KP_Z0 + 5, z1: KP_Z1 - 5 }),
      walkable: true,
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'south_wharf_approach_stair',
      fromFloor: 0,
      toFloor: 1,
      boundsVoxels: Object.freeze({ x0: sc(58), x1: sc(82), y0: 1, y1: DECK, z0: sc(97), z1: sc(104) }),
      direction: 'north',
    }),
    Object.freeze({
      id: 'west_karst_post_stair',
      fromFloor: 1,
      toFloor: 2,
      boundsVoxels: Object.freeze({ x0: ST_X0, x1: ST_X1, y0: DECK + 1, y1: FLOOR2, z0: ST_Z_START - ST_STEPS + 1, z1: ST_Z_START }),
      direction: 'north',
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'main_wharf_landing_door',
      face: 'south',
      floor: 1,
      clearWidthMeters: +(DOOR_W_SYM * VS).toFixed(4),
      clearHeightMeters: +(DOOR_H * VS).toFixed(4),
      boundsVoxels: Object.freeze({ x0: MID - 18, x1: MID + 18, y0: DECK + 1, y1: DECK + DOOR_H, z0: KP_Z1 - 5, z1: KP_Z1 + 5 }),
    }),
  ]),
  flueChannels: Object.freeze([
    Object.freeze({
      id: 'north_wharf_hearth_flue',
      hearthBoundsVoxels: Object.freeze({ x0: CHIM_X0 + 2, x1: CHIM_X1 - 2, y0: DECK + 1, y1: DECK + sc(13), z0: CHIM_Z0 + 3, z1: CHIM_Z1 + 2 }),
      boundsVoxels: Object.freeze({ x0: FLUE_X0, x1: FLUE_X1, y0: DECK + sc(8), y1: CHIM_TOP + 2, z0: FLUE_Z0, z1: FLUE_Z1 }),
      hollow: true,
      hearthFloors: Object.freeze([1]),
    }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: LANTERN_SIGN_KEY,
    kind: 'karst_miner_lantern_sign',
    mode: 'oscillate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toLocalX(sc(92)), toLocalY(DECK + sc(24)), toLocalZ(KP_Z1 + sc(5))]),
    amplitude: 0.18,
    periodSec: 4.2,
    phase: 0.3,
  }),
  Object.freeze({
    node: DERRICK_KEY,
    kind: 'wharf_cargo_derrick',
    mode: 'oscillate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(sc(54)), toLocalY(DECK + sc(22)), toLocalZ(sc(94))]),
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
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: toLocalY(DECK), z: toLocalZ(KP_Z1 + sc(7)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: toLocalY(DECK), z: toLocalZ(KP_Z1 + sc(2)) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: toLocalY(DECK), z: toLocalZ(KP_Z1 - sc(6)) }) }),
    }),
    Object.freeze({
      id: 'socket_wharf_trading_counter',
      role: 'counter',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(66)), y: toLocalY(DECK), z: toLocalZ(sc(50)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(66)), y: toLocalY(DECK), z: toLocalZ(sc(44)) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(66)), y: toLocalY(DECK), z: toLocalZ(sc(54)) }) }),
    }),
    Object.freeze({
      id: 'socket_karst_relic_vault',
      role: 'storage',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(102)), y: toLocalY(FLOOR2), z: toLocalZ(sc(50)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(102)), y: toLocalY(FLOOR2), z: toLocalZ(sc(56)) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(102)), y: toLocalY(FLOOR2), z: toLocalZ(sc(46)) }) }),
    }),
    Object.freeze({
      id: 'socket_karst_miner_lantern_sign',
      role: 'control',
      part: LANTERN_SIGN_KEY,
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(92)), y: toLocalY(DECK), z: toLocalZ(KP_Z1 + sc(7)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(92)), y: toLocalY(DECK), z: toLocalZ(KP_Z1 + sc(5)) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(92)), y: toLocalY(DECK), z: toLocalZ(KP_Z1 + sc(9)) }) }),
    }),
    Object.freeze({
      id: 'socket_wharf_cargo_derrick',
      role: 'control',
      part: DERRICK_KEY,
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(60)), y: toLocalY(DECK), z: toLocalZ(sc(94)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(56)), y: toLocalY(DECK), z: toLocalZ(sc(94)) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(64)), y: toLocalY(DECK), z: toLocalZ(sc(94)) }) }),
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
      at: Object.freeze([toLocalX(MID), toLocalY(DECK), toLocalZ(KP_Z1)]),
    }),
    Object.freeze({
      id: 'counter_wharf_trading',
      kind: 'counter',
      socket: 'socket_wharf_trading_counter',
      at: Object.freeze([toLocalX(sc(66)), 1.8, toLocalZ(sc(42))]),
    }),
    Object.freeze({
      id: 'storage_karst_relic_vault',
      kind: 'storage',
      slots: 24,
      accepts: Object.freeze(['ore', 'crystal', 'relic', 'crate']),
      socket: 'socket_karst_relic_vault',
      at: Object.freeze([toLocalX(sc(102)), 4.7, toLocalZ(sc(62))]),
    }),
    Object.freeze({
      id: 'control_karst_miner_lantern_sign',
      kind: 'control',
      node: LANTERN_SIGN_KEY,
      socket: 'socket_karst_miner_lantern_sign',
      at: Object.freeze([toLocalX(sc(92)), 2.8, toLocalZ(KP_Z1 + sc(5))]),
    }),
    Object.freeze({
      id: 'control_wharf_cargo_derrick',
      kind: 'control',
      node: DERRICK_KEY,
      socket: 'socket_wharf_cargo_derrick',
      at: Object.freeze([toLocalX(sc(54)), 3.0, toLocalZ(sc(94))]),
    }),
  ]),
});


// Blueprint 402B: pure-data dry closed-shell fluid container sidecar
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: "karst_subterranean_river_slip",
    closedShell: true,
    initialMass: 0,
    capacityL: 4898,
    spillRimY: 0.8125,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "karst_subterranean_river_slip_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: -3.7188,
          y: 0.8125,
          z: 4,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 0.8,
      }),
    ]),
  }),
]);

function _buildDryRaw(id = entryId, ctx = {}) {
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });
  const P = spec.palette;

  // Procedural paint() surface craft across all architectural materials
  const pKarstDark = paint('ashlar', P.karstDark);
  const pKarstMid = paint('ashlar', P.karstMid);
  const pKarstPale = paint('ashlar', P.karstPale);
  const pMoss = paint('plaster', P.cavernMoss);
  const pTimberDark = paint('timber', P.timberDark);
  const pTimberPlank = paint('timber', P.timberPlank);
  const pTimberTread = paint('timber', shadeColorHex(P.timberPlank, 0.96));
  const pBrass = paint('metal', P.brassRivet);
  const pSlateRoof = paint('tile', P.slateRoof);
  const pCopperSeam = paint('metal', P.copperSeam);
  const pIron = paint('metal', P.ironDark);

  const crystalGlow = P.crystalGlow;
  const minerGlow = P.minerGlow;
  const emberGlow = P.emberGlow;

  // =========================================================================
  // 1. KARST QUAY PLINTH (y = 0), DRY-CARVED SW RIVER SLIP & STONE WHARF STAIR
  // =========================================================================
  // Flush cavern floor apron (bufMinY === 0)
  g.box(sc(12), GRADE, sc(16), sc(128), GRADE, sc(114), pKarstDark, 'ashlar');
  // Raised mossy karst limestone deck foundation (y = 1 .. DECK) under post & SE quay
  g.box(KP_X0, 1, KP_Z0, KP_X1, DECK, KP_Z1, pKarstDark, 'ashlar');
  g.box(sc(52), 1, KP_Z1, KP_X1, DECK, sc(98), pKarstDark, 'ashlar');
  g.box(KP_X0 + 3, DECK, KP_Z0 + 3, KP_X1 - 3, DECK, KP_Z1 - 3, pKarstMid, 'ashlar');
  g.box(sc(54), DECK, KP_Z1, KP_X1 - 3, DECK, sc(97), pKarstMid, 'ashlar');
  // Molded quay coping stones along South & East waterfront edge
  g.box(sc(52), DECK, sc(97), KP_X1, DECK, sc(98), pKarstPale, 'ashlar');

  // Dry-carved SW dark-river boat slip rim walls (zero baked water voxels; water via waterLayout v2)
  g.box(SLIP_X0, 1, SLIP_Z0, SLIP_X0 + 3, DECK, SLIP_Z1, pKarstDark, 'ashlar');
  g.box(SLIP_X0, 1, SLIP_Z0, SLIP_X1, DECK, SLIP_Z0 + 3, pKarstDark, 'ashlar');
  g.box(SLIP_X0, DECK, SLIP_Z0, SLIP_X0 + 3, DECK, SLIP_Z1, pKarstPale, 'ashlar');
  g.box(SLIP_X0, 1, SLIP_Z0, SLIP_X0 + 3, 5, SLIP_Z1, pMoss, 'ashlar');
  g.box(sc(52), 1, SLIP_Z0, sc(54), 5, sc(98), pMoss, 'ashlar');

  // Wide 13-step solid stone wharf staircase connecting y = 0 quay apron -> y = DECK (0.8125m)
  for (let s = 0; s < DECK; s += 1) {
    const sy = 1 + s;
    const sz = sc(105) - s;
    g.box(sc(58), 1, sz, sc(82), sy, sz, pKarstPale, 'ashlar');
  }
  // Low flanking stone cheek walls beside South wharf approach stair
  g.box(sc(58) - 2, 1, sc(98), sc(58) - 1, DECK + 2, sc(105), pKarstDark, 'ashlar');
  g.box(sc(82) + 1, 1, sc(98), sc(82) + 2, DECK + 2, sc(105), pKarstDark, 'ashlar');

  // Glowing cyan subterranean crystal clusters on mossy karst quay piers
  g.box(sc(14), DECK + 1, sc(90), sc(16), DECK + 8, sc(92), crystalGlow, 'emissive');
  g.box(sc(116), DECK + 1, sc(94), sc(119), DECK + 10, sc(97), crystalGlow, 'emissive');
  // Timber mooring bollards with brass caps on SE wharf landing
  g.box(sc(54), DECK + 1, sc(96), sc(56), DECK + 9, sc(98), pTimberDark, 'timber');
  g.box(sc(54), DECK + 9, sc(96), sc(56), DECK + 10, sc(98), pBrass, 'metal');
  g.box(sc(110), DECK + 1, sc(95), sc(112), DECK + 9, sc(97), pTimberDark, 'timber');
  g.box(sc(110), DECK + 9, sc(95), sc(112), DECK + 10, sc(97), pBrass, 'metal');

  // =========================================================================
  // 2. 1F KARST LIMESTONE WALLS & 2F RIVETED BRASS-PILASTER VAULT WALLS
  // =========================================================================
  const wt = 4; // 0.25m thick stone walls at 6.25cm scale
  g.box(KP_X0, DECK + 1, KP_Z0, KP_X1, FLOOR2, KP_Z0 + wt - 1, pKarstPale, 'ashlar'); // North 1F
  g.box(KP_X0, DECK + 1, KP_Z1 - wt + 1, KP_X1, FLOOR2, KP_Z1, pKarstPale, 'ashlar'); // South 1F
  g.box(KP_X0, DECK + 1, KP_Z0, KP_X0 + wt - 1, FLOOR2, KP_Z1, pKarstPale, 'ashlar'); // West 1F
  g.box(KP_X1 - wt + 1, DECK + 1, KP_Z0, KP_X1, FLOOR2, KP_Z1, pKarstPale, 'ashlar'); // East 1F

  // 2F Karst Limestone Upper Story Walls (y = FLOOR2 + 1 .. EAVES)
  g.box(KP_X0, FLOOR2 + 1, KP_Z0, KP_X1, EAVES, KP_Z0 + wt - 1, pKarstMid, 'ashlar');
  g.box(KP_X0, FLOOR2 + 1, KP_Z1 - wt + 1, KP_X1, EAVES, KP_Z1, pKarstMid, 'ashlar');
  g.box(KP_X0, FLOOR2 + 1, KP_Z0, KP_X0 + wt - 1, EAVES, KP_Z1, pKarstMid, 'ashlar');
  g.box(KP_X1 - wt + 1, FLOOR2 + 1, KP_Z0, KP_X1, EAVES, KP_Z1, pKarstMid, 'ashlar');

  // Stepped corner quoins & ArchitecturalRelief pilasters across all 4 facades
  const southWall = wallFrame(g, 'front', KP_Z1);
  const northWall = wallFrame(g, 'rear', KP_Z0);
  const westWall = wallFrame(g, 'left', KP_X0);
  const eastWall = wallFrame(g, 'right', KP_X1);

  for (const px of [KP_X0 + 4, sc(46), sc(94), KP_X1 - 4]) {
    steppedPier(southWall, { center: px, base: DECK + 1, spring: EAVES - 2, half: 3, stone: pKarstDark, trim: pBrass });
    steppedPier(northWall, { center: px, base: DECK + 1, spring: EAVES - 2, half: 3, stone: pKarstDark, trim: pBrass });
  }
  for (const pz of [KP_Z0 + 5, sc(54), KP_Z1 - 5]) {
    steppedPier(westWall, { center: pz, base: DECK + 1, spring: EAVES - 2, half: 3, stone: pKarstDark, trim: pBrass });
    steppedPier(eastWall, { center: pz, base: DECK + 1, spring: EAVES - 2, half: 3, stone: pKarstDark, trim: pBrass });
  }

  // Horizontal Riveted Brass Belt-Course & Eaves Cornice Bands
  for (const by of [FLOOR2 - 1, EAVES - 3]) {
    g.box(KP_X0 - 2, by, KP_Z0 - 2, KP_X1 + 2, by + 2, KP_Z0 + 1, pBrass, 'metal');
    g.box(KP_X0 - 2, by, KP_Z1 - 1, KP_X1 + 2, by + 2, KP_Z1 + 2, pBrass, 'metal');
    g.box(KP_X0 - 2, by, KP_Z0 - 2, KP_X0 + 1, by + 2, KP_Z1 + 2, pBrass, 'metal');
    g.box(KP_X1 - 1, by, KP_Z0 - 2, KP_X1 + 2, by + 2, KP_Z1 + 2, pBrass, 'metal');
  }

  // =========================================================================
  // 3. SOUTH WHARF MAIN ARCH PORTAL & NORTH FREIGHT DOOR (ZERO GLASS)
  // =========================================================================
  const doorX0 = MID - Math.floor(DOOR_W_SYM / 2); // 94
  const doorX1 = MID + Math.floor(DOOR_W_SYM / 2); // 130

  // Carved stone voussoir archRing & jambs framing South Wharf Main Arch Portal
  g.box(doorX0 - 4, DECK + 1, KP_Z1 - 3, doorX0 - 1, DECK + DOOR_H + 3, KP_Z1 + 3, pKarstDark, 'ashlar');
  g.box(doorX1 + 1, DECK + 1, KP_Z1 - 3, doorX1 + 4, DECK + DOOR_H + 3, KP_Z1 + 3, pKarstDark, 'ashlar');
  archRing(southWall, {
    center: MID,
    spring: DECK + DOOR_H - 12,
    radius: 19,
    thickness: 4,
    depth: 3,
    stone: pKarstDark,
    joint: pKarstMid,
    key: pBrass,
  });
  g.box(doorX0 - 5, DECK + DOOR_H + 2, KP_Z1 - 2, doorX1 + 5, DECK + DOOR_H + 5, KP_Z1 + 3, pBrass, 'metal');
  g.clearBox(doorX0, DECK + 1, KP_Z1 - 6, doorX1, DECK + DOOR_H, KP_Z1 + 7);

  // North Rear Tunnel Freight Door (2.00m wide x 2.50m high) with relieving archRing
  const nDoorHalf = sc(10); // 16
  const nDoorH = sc(25); // 40
  g.box(MID - nDoorHalf - 3, DECK + 1, KP_Z0 - 2, MID - nDoorHalf - 1, DECK + nDoorH + 3, KP_Z0 + 3, pTimberDark, 'timber');
  g.box(MID + nDoorHalf + 1, DECK + 1, KP_Z0 - 2, MID + nDoorHalf + 3, DECK + nDoorH + 3, KP_Z0 + 3, pTimberDark, 'timber');
  archRing(northWall, {
    center: MID,
    spring: DECK + nDoorH - 10,
    radius: 17,
    thickness: 4,
    depth: 3,
    stone: pKarstDark,
    joint: pKarstMid,
    key: pBrass,
  });
  g.box(MID - nDoorHalf - 3, DECK + nDoorH + 1, KP_Z0 - 2, MID + nDoorHalf + 3, DECK + nDoorH + 4, KP_Z0 + 3, pBrass, 'metal');
  g.clearBox(MID - nDoorHalf, DECK + 1, KP_Z0 - 6, MID + nDoorHalf, DECK + nDoorH, KP_Z0 + 6);

  // Entry Miner Sconce Lanterns (warm amber nocturnal glow)
  for (const lx of [doorX0 - 6, doorX1 + 6]) {
    g.box(lx, DECK + sc(17), KP_Z1 + 1, lx + 1, DECK + sc(21), KP_Z1 + 3, pIron, 'metal');
    g.box(lx - 1, DECK + sc(18), KP_Z1 + 3, lx + 2, DECK + sc(20), KP_Z1 + 5, minerGlow, 'emissive');
  }

  // =========================================================================
  // 4. FLOOR 2 SLAB & CONTINUOUS WEST TIMBER-AND-STONE STAIRCASE (1F -> 2F)
  // =========================================================================
  g.box(KP_X0 + 2, FLOOR2 - 2, KP_Z0 + 2, KP_X1 - 2, FLOOR2, KP_Z1 - 2, pTimberPlank, 'timber');
  // Generous stairwell cutout in FLOOR2 slab above West stair
  g.clearBox(ST_X0, FLOOR2 - 2, ST_Z_START - ST_STEPS + 1, ST_X1, FLOOR2 + 2, ST_Z_START + 4);

  // 54 continuous solid-riser steps: z = 125 (y=14) -> z = 72 (y=67)
  for (let s = 0; s < ST_STEPS; s += 1) {
    const sy = DECK + 1 + s;
    const sz = ST_Z_START - s;
    g.box(ST_X0, DECK + 1, sz, ST_X1, sy - 1, sz, pTimberDark, 'timber');
    g.box(ST_X0, sy, sz, ST_X1, sy, sz, pTimberTread, 'timber');
  }
  // 2F stairwell guardrails solidly seated on uncut FLOOR2 slab
  g.box(ST_X1 + 1, FLOOR2 + 1, ST_Z_START - ST_STEPS, ST_X1 + 3, FLOOR2 + 14, ST_Z_START + 4, pTimberDark, 'timber');
  g.box(ST_X1 + 1, FLOOR2 + 14, ST_Z_START - ST_STEPS, ST_X1 + 3, FLOOR2 + 15, ST_Z_START + 4, pBrass, 'metal');
  g.box(ST_X0 - 2, FLOOR2 + 1, ST_Z_START + 5, ST_X1 + 3, FLOOR2 + 14, ST_Z_START + 7, pTimberDark, 'timber');

  // =========================================================================
  // 5. SLATE-AND-COPPER-SEAM PITCHED ROOF & NE KARST HEARTH (HOLLOW FLUE)
  // =========================================================================
  const roofHalfZ = Math.floor((KP_Z1 - KP_Z0) / 2) + 6; // 60
  for (let dz = 0; dz <= roofHalfZ; dz += 1) {
    const ry = EAVES + Math.floor(((roofHalfZ - dz) * (RIDGE - EAVES)) / roofHalfZ);
    const rPaint = dz % 9 === 0 ? pCopperSeam : pSlateRoof;
    const rMat = dz % 9 === 0 ? 'metal' : 'ashlar';
    g.box(KP_X0 - 5, ry, MID_Z - dz, KP_X1 + 5, ry + 3, MID_Z - dz, rPaint, rMat);
    g.box(KP_X0 - 5, ry, MID_Z + dz, KP_X1 + 5, ry + 3, MID_Z + dz, rPaint, rMat);
    if (ry > EAVES + 1 && dz <= roofHalfZ - 6) {
      g.box(KP_X0, EAVES + 1, MID_Z - dz, KP_X0 + wt - 1, ry, MID_Z - dz, pKarstMid, 'ashlar');
      g.box(KP_X0, EAVES + 1, MID_Z + dz, KP_X0 + wt - 1, ry, MID_Z + dz, pKarstMid, 'ashlar');
      g.box(KP_X1 - wt + 1, EAVES + 1, MID_Z - dz, KP_X1, ry, MID_Z - dz, pKarstMid, 'ashlar');
      g.box(KP_X1 - wt + 1, EAVES + 1, MID_Z + dz, KP_X1, ry, MID_Z + dz, pKarstMid, 'ashlar');
    }
  }
  // Exposed timber eave rafters along North & South eaves
  for (let rx = KP_X0 - 2; rx <= KP_X1 + 2; rx += 10) {
    g.box(rx, EAVES - 2, KP_Z0 - 5, rx + 2, EAVES, KP_Z0, pTimberDark, 'timber');
    g.box(rx, EAVES - 2, KP_Z1, rx + 2, EAVES, KP_Z1 + 5, pTimberDark, 'timber');
  }
  // Copper-seam ridge beam & cresting
  g.box(KP_X0 - 6, RIDGE + 1, MID_Z - 2, KP_X1 + 6, RIDGE + 4, MID_Z + 2, pCopperSeam, 'metal');

  // Northeast Karst Stone Hearth & Continuous Hollow Chimney Flue with Corbelled Cap
  g.box(CHIM_X0, DECK + 1, CHIM_Z0, CHIM_X1, CHIM_TOP, CHIM_Z1, pKarstDark, 'ashlar');
  g.box(CHIM_X0 - 1, CHIM_TOP - 6, CHIM_Z0 - 1, CHIM_X1 + 1, CHIM_TOP - 4, CHIM_Z1 + 1, pKarstMid, 'ashlar');
  g.box(CHIM_X0 - 2, CHIM_TOP - 3, CHIM_Z0 - 2, CHIM_X1 + 2, CHIM_TOP, CHIM_Z1 + 2, pKarstPale, 'ashlar');
  g.clearBox(CHIM_X0 + 3, DECK + 3, CHIM_Z0 + 5, CHIM_X1 - 3, DECK + sc(12), CHIM_Z1 + 3);
  g.box(CHIM_X0 + 3, DECK + 3, CHIM_Z0 + 5, CHIM_X1 - 3, DECK + 6, CHIM_Z1 - 2, emberGlow, 'emissive');
  g.clearBox(FLUE_X0, DECK + sc(8), FLUE_Z0, FLUE_X1, CHIM_TOP + 3, FLUE_Z1);

  // =========================================================================
  // 6. 1F WHARF TRADING COUNTER & CRYSTAL GALLERY + 2F OFFICE & RELIC VAULT
  // =========================================================================
  // 1F Brass-Trimmed Wharf Trading Counter & Miner Desk Lamp
  g.box(sc(50), DECK + 1, sc(34), sc(82), DECK + sc(8), sc(42), pTimberDark, 'timber');
  g.box(sc(49), DECK + sc(9), sc(33), sc(83), DECK + sc(9) + 1, sc(43), pBrass, 'metal');
  g.box(sc(65), DECK + sc(10) + 1, sc(37), sc(67), DECK + sc(13), sc(39), minerGlow, 'emissive');
  // 1F East Glowing Crystal Specimen Pedestals
  g.box(sc(94), DECK + 1, sc(56), sc(114), DECK + sc(7), sc(74), pKarstDark, 'ashlar');
  g.box(sc(98), DECK + sc(8), sc(60), sc(102), DECK + sc(14), sc(64), crystalGlow, 'emissive');
  g.box(sc(106), DECK + sc(8), sc(66), sc(110), DECK + sc(13), sc(70), crystalGlow, 'emissive');

  // 2F Expedition Mapping Desk & Brass-Bound Relic Vault Chest
  g.box(sc(52), FLOOR2 + 1, sc(44), sc(80), FLOOR2 + sc(8), sc(54), pTimberPlank, 'timber');
  g.box(sc(65), FLOOR2 + sc(9), sc(48), sc(67), FLOOR2 + sc(12), sc(50), minerGlow, 'emissive');
  g.box(sc(94), FLOOR2 + 1, sc(56), sc(112), FLOOR2 + sc(9), sc(70), pTimberDark, 'timber');
  g.box(sc(94), FLOOR2 + sc(5), sc(56), sc(112), FLOOR2 + sc(6), sc(70), pBrass, 'metal');

  // =========================================================================
  // 7. TWO NAMED MOVABLE CHILD SUBMESHES (Solidly Anchored, Zero detached_cells)
  // =========================================================================
  // 7A. `karst_miner_lantern_sign`: Swaying Clockwork Miner-Lantern Bracket Signboard
  const lsx = sc(92);
  g.box(lsx, DECK + sc(24), KP_Z1, lsx + 1, DECK + sc(25), KP_Z1 + sc(6), pIron, 'metal');
  g.box(lsx, DECK + sc(21), KP_Z1 + sc(5), lsx + 1, DECK + sc(23), KP_Z1 + sc(5) + 1, pIron, LANTERN_SIGN_KEY);
  g.box(lsx - 3, DECK + sc(17), KP_Z1 + sc(4), lsx + 3, DECK + sc(21), KP_Z1 + sc(6), minerGlow, LANTERN_SIGN_KEY);

  // 7B. `wharf_cargo_derrick`: Rotating Subterranean Freight Derrick over SW River Slip
  g.box(sc(53), DECK + 1, sc(93), sc(55), DECK + sc(22), sc(95), pTimberDark, 'timber');
  g.box(sc(44), DECK + sc(21), sc(94), sc(55), DECK + sc(23), sc(94) + 1, pIron, DERRICK_KEY);
  g.box(sc(44), DECK + sc(15), sc(94), sc(44) + 1, DECK + sc(20), sc(94) + 1, pIron, DERRICK_KEY);
  g.box(sc(42), DECK + sc(12), sc(92), sc(46), DECK + sc(15), sc(96), pBrass, DERRICK_KEY);

  // =========================================================================
  // 8. RECESSED AMBER MINER-LAMP WINDOWS (`glassPanes`, strictly outside portals)
  // =========================================================================
  const glassPanes = [];
  const warmAmberGlass = 0xebd094;

  function carveWindowZ(wx0, wx1, wy0, wy1, wzWall, faceSign) {
    const outZ = faceSign > 0 ? wzWall + 2 : wzWall - 2;
    g.box(wx0 - 2, wy0 - 2, wzWall - 2, wx1 + 2, wy1 + 2, wzWall + 2, pBrass, 'metal');
    // Deep projecting stone sill & lintel
    g.box(wx0 - 3, wy0 - 3, Math.min(wzWall, outZ), wx1 + 3, wy0 - 1, Math.max(wzWall, outZ), pKarstPale, 'ashlar');
    g.box(wx0 - 3, wy1 + 1, Math.min(wzWall, outZ), wx1 + 3, wy1 + 3, Math.max(wzWall, outZ), pKarstDark, 'ashlar');
    g.clearBox(wx0, wy0, wzWall - 4, wx1, wy1, wzWall + 4);
    // Fine brass mullion cross
    const mx = Math.floor((wx0 + wx1) * 0.5);
    const my = Math.floor((wy0 + wy1) * 0.5);
    g.box(mx, wy0, wzWall, mx, wy1, wzWall, pIron, 'metal');
    g.box(wx0, my, wzWall, wx1, my, wzWall, pIron, 'metal');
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
    const outX = faceSign > 0 ? wxWall + 2 : wxWall - 2;
    g.box(wxWall - 2, wy0 - 2, wz0 - 2, wxWall + 2, wy1 + 2, wz1 + 2, pBrass, 'metal');
    g.box(Math.min(wxWall, outX), wy0 - 3, wz0 - 3, Math.max(wxWall, outX), wy0 - 1, wz1 + 3, pKarstPale, 'ashlar');
    g.box(Math.min(wxWall, outX), wy1 + 1, wz0 - 3, Math.max(wxWall, outX), wy1 + 3, wz1 + 3, pKarstDark, 'ashlar');
    g.clearBox(wxWall - 4, wy0, wz0, wxWall + 4, wy1, wz1);
    const mz = Math.floor((wz0 + wz1) * 0.5);
    const my = Math.floor((wy0 + wy1) * 0.5);
    g.box(wxWall, wy0, mz, wxWall, wy1, mz, pIron, 'metal');
    g.box(wxWall, my, wz0, wxWall, my, wz1, pIron, 'metal');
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

  // 1F South flanking windows (clear of main arch portal)
  carveWindowZ(sc(28), sc(38), DECK + sc(10), DECK + sc(20), KP_Z1 - 2, 1);
  carveWindowZ(sc(102), sc(112), DECK + sc(10), DECK + sc(20), KP_Z1 - 2, 1);
  // 2F South & North windows
  carveWindowZ(sc(28), sc(38), FLOOR2 + sc(10), FLOOR2 + sc(20), KP_Z1 - 2, 1);
  carveWindowZ(sc(102), sc(112), FLOOR2 + sc(10), FLOOR2 + sc(20), KP_Z1 - 2, 1);
  carveWindowZ(sc(58), sc(82), FLOOR2 + sc(10), FLOOR2 + sc(20), KP_Z1 - 2, 1);
  carveWindowZ(sc(58), sc(82), FLOOR2 + sc(10), FLOOR2 + sc(20), KP_Z0 + 2, -1);
  // 2F West & East gable windows
  carveWindowX(KP_X0 + 2, sc(46), sc(62), FLOOR2 + sc(10), FLOOR2 + sc(20), -1);
  carveWindowX(KP_X1 - 2, sc(46), sc(62), FLOOR2 + sc(10), FLOOR2 + sc(20), 1);

  // =========================================================================
  // 9. BRACKETED EXPEDITION BANNERS (`clothParts`, pin: 'top')
  // =========================================================================
  for (const bx of [sc(48), sc(92)]) {
    g.box(bx - 5, FLOOR2 + sc(24), KP_Z1 + 5, bx + 5, FLOOR2 + sc(24) + 2, KP_Z1 + 6, pIron, 'metal');
    g.box(bx - 3, FLOOR2 + sc(24), KP_Z1, bx - 2, FLOOR2 + sc(24) + 2, KP_Z1 + 5, pIron, 'metal');
    g.box(bx + 2, FLOOR2 + sc(24), KP_Z1, bx + 3, FLOOR2 + sc(24) + 2, KP_Z1 + 5, pIron, 'metal');
  }
  g.box(KP_X0 - 5, FLOOR2 + sc(24), sc(70), KP_X0 - 4, FLOOR2 + sc(24) + 2, sc(78), pIron, 'metal');
  g.box(KP_X0 - 5, FLOOR2 + sc(24), sc(71), KP_X0, FLOOR2 + sc(24) + 2, sc(71) + 1, pIron, 'metal');
  g.box(KP_X0 - 5, FLOOR2 + sc(24), sc(77), KP_X0, FLOOR2 + sc(24) + 2, sc(77) + 1, pIron, 'metal');

  g.box(KP_X1 + 4, FLOOR2 + sc(24), sc(70), KP_X1 + 5, FLOOR2 + sc(24) + 2, sc(78), pIron, 'metal');
  g.box(KP_X1, FLOOR2 + sc(24), sc(71), KP_X1 + 5, FLOOR2 + sc(24) + 2, sc(71) + 1, pIron, 'metal');
  g.box(KP_X1, FLOOR2 + sc(24), sc(77), KP_X1 + 5, FLOOR2 + sc(24) + 2, sc(77) + 1, pIron, 'metal');

  const clothParts = Object.freeze([
    Object.freeze({
      position: Object.freeze([toLocalX(sc(48)), toLocalY(FLOOR2 + sc(24)), toLocalZ(KP_Z1 + 5)]),
      size: Object.freeze([0.70, 1.85]),
      rotation: Object.freeze([0, 0, 0]),
      tint: P.bannerTeal,
      pin: 'top',
      amplitude: 0.12,
      phase: 0.2,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(sc(92)), toLocalY(FLOOR2 + sc(24)), toLocalZ(KP_Z1 + 5)]),
      size: Object.freeze([0.70, 1.85]),
      rotation: Object.freeze([0, 0, 0]),
      tint: P.bannerOchre,
      pin: 'top',
      amplitude: 0.12,
      phase: 1.1,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(KP_X0 - 5), toLocalY(FLOOR2 + sc(24)), toLocalZ(sc(74))]),
      size: Object.freeze([0.70, 1.85]),
      rotation: Object.freeze([0, -(Math.PI * 0.5).toFixed(5), 0]),
      tint: P.bannerTeal,
      pin: 'top',
      amplitude: 0.12,
      phase: 2.0,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(KP_X1 + 5), toLocalY(FLOOR2 + sc(24)), toLocalZ(sc(74))]),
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
    if (h.interiorMeta && typeof h.interiorMeta === 'object' && !Object.isFrozen(h.interiorMeta)) {
      h.interiorMeta.fluidContainers = fluidContainers;
    }
  }
  return h;
}

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0,0.8125,4.1875]);
const _ROOMKIT_STATUS = "shell";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[11.75,10.75,9.875],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"shell","x":0,"z":0,"hx":4.7,"hz":3.95,"floorY":0,"ceiling":9.1375}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
