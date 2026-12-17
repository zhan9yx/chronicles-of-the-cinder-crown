/**
 * @file src/content/packs/buildings_rural/homeland_micro_villages_b/p3b_c7_homeb_drow_silk_weaving_shed.js
 * Phase 3B (Wave P3B27 Seat 4) Reworked Homeland Micro Villages B Module:
 * `c7_homeb_drow_silk_weaving_shed` - 蛛丝织造棚 / 卓尔丝织工棚
 * (Drow Silk Weaving Shed).
 *
 * Phase 3B Repairs & Drow Silk Atelier Preservation:
 *  1. Complete fix for `levels_disconnected`:
 *       - Continuous 1.50m-wide 34-step solid-riser basalt-and-violet-timber staircase
 *         along the North-East interior bay ascending from Floor 1 Silk Loom Weaving
 *         Hall (0.00m) directly to Floor 2 Silk-Winding & Drying Loft Gallery (3.40m),
 *         with full-height stairwell clearance (>= 3.00m headroom) and solidly seated
 *         2F guardrails (`levels: [0, 3.4]`).
 *  2. True hollowed portals (`g.clearBox`, zero blocking glass):
 *       - South central pointed-arch weaving portal (2.40m wide x 2.60m high) plus
 *         West dyeing-trough doorway (1.60m wide x 2.50m high) and East silk-frame
 *         courtyard doorway (1.60m wide x 2.50m high), cleanly carved with zero glass.
 *  3. Authentic subterranean basalt & violet-timber silk atelier craft & cool nocturnal glow:
 *       - Dark-basalt plinth flush at y = 0, checkered cavern-slate 1F floor, West
 *         dry-carved basalt silk-dyeing trough, East exterior taut silk-stretching frames,
 *         two-tier curved amethyst fungal-cap canopy roof with pale lavender gill trim,
 *         bioluminescent cyan-violet clerestory band and fungal lanterns, cool cyan/violet
 *         mullioned windows, and flowing violet-and-silver silk brocade drapes.
 *  4. Two real named movable child submeshes bound in `handle.object3D`, `kineticParts`,
 *     and `atomicSpec`:
 *       - `silk_loom_shuttle`: oscillating silver-steel & amethyst shuttle beam suspended
 *         inside the central 1F upright spider-silk loom.
 *       - `silk_spool_spinner`: rotating silver-and-violet cave-silk winding wheel mounted
 *         on the 2F silk-drying loft gallery.
 *  5. Top-level static exports (`entryId`, `spec`, `facadePlan`, `interiorMeta`,
 *     `furnishingMeta`, `kineticParts`, `atomicSpec`) so `readAtomicSpec(entry)` passes
 *     without calling `build()`, plus flush ground seating (`bufMinY === 0`, `groundOffsetY = 0`).
 */

import {
  VoxelCraftGrid,
} from '../../../../core/VoxelCraftKernel.js';
import {
  finish,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c7_homeb_drow_silk_weaving_shed';

const VS = 0.10; // 100mm subterranean basalt & violet-timber craft
const GRID_W = 148; // 14.80m width (west dyeing trough + main shed + east silk frames)
const GRID_H = 110; // 11.00m height
const GRID_D = 116; // 11.60m depth

const GRADE = 0; // 0.00m Floor 1 Silk Loom & Weaving Hall
const FLOOR2 = 34; // 3.40m Floor 2 Silk-Winding & Drying Loft Gallery
const EAVES = 64; // 6.40m Lower Fungal-Cap Canopy Eaves
const CROWN = 96; // 9.60m Upper Fungal-Cap Dome Crown
const SPIRE_TOP = 106; // 10.60m Silver-Steel Web-Spire Finial

const MID = 74; // Grid X centerline (7.40m)
const MID_Z = 58; // Grid Z centerline (5.80m)

// Main Silk Weaving Shed Footprint (9.60m wide x 6.80m deep)
const SH_X0 = 26;
const SH_X1 = 122;
const SH_Z0 = 22;
const SH_Z1 = 90;

// South Central Weaving Portal (2.40m wide x 2.60m high)
const DOOR_W = 24;
const DOOR_H = 26;

// North-East Interior Basalt-and-Timber Staircase (1F 0.0m -> 2F 3.4m), 34 steps South -> North
const ST_X0 = 104;
const ST_X1 = 118;
const ST_Z_START = 68; // z = 68 (y=1) -> z = 35 (y=34)

// Movable child submesh keys
const LOOM_SHUTTLE_KEY = 'silk_loom_shuttle';
const SPOOL_SPINNER_KEY = 'silk_spool_spinner';

function toLocalX(gx) {
  return +((gx - MID) * VS).toFixed(4);
}
function toLocalY(gy) {
  return +(gy * VS).toFixed(4);
}
function toLocalZ(gz) {
  return +((gz - MID_Z) * VS).toFixed(4);
}

export const spec = Object.freeze({
  id: entryId,
  name: '蛛丝织造棚',
  nameEn: 'Drow Silk Weaving Shed',
  buildingRole: 'silk_weaving_atelier',
  homelandGroup: 'drow_underdark',
  polityId: 'neutral_mistfen_apothecary_coven',
  roofStyle: 'fungal_canopy',
  isW01: true,
  isHouse: true,
  stories: 2,
  plan: Object.freeze([SH_X0, SH_X1, SH_Z0, SH_Z1]),
  grade: GRADE,
  plate: EAVES,
  treads: 34,
  origin: Object.freeze([0, 0]),
  span: Object.freeze([GRID_W, GRID_H, GRID_D]),
  minY: 0,
  doorW: +(DOOR_W * VS).toFixed(4),
  doorH: +(DOOR_H * VS).toFixed(4),
});

export const facadePlan = Object.freeze({
  assetId: entryId,
  style: 'drow_underdark_silk_weaving_shed',
  a: SH_X0,
  b: SH_X1,
  c: SH_Z0,
  d: SH_Z1,
  mid: MID,
  grade: GRADE,
  plate: EAVES,
  faces: Object.freeze({
    south: Object.freeze({
      features: Object.freeze([
        'basalt_and_violet_timber_pointed_weaving_portal',
        'bioluminescent_cyan_fungal_lanterns_and_violet_silk_drapes',
        'two_tier_amethyst_fungal_cap_canopy_and_silver_web_spire',
      ]),
    }),
    north: Object.freeze({
      features: Object.freeze([
        'dark_basalt_buttresses_and_cyan_lit_loft_windows',
        'curved_amethyst_fungal_canopy_overhang',
      ]),
    }),
    west: Object.freeze({
      features: Object.freeze([
        'west_dry_carved_basalt_silk_dyeing_trough',
        'west_side_weaver_service_doorway',
      ]),
    }),
    east: Object.freeze({
      features: Object.freeze([
        'exterior_taut_silver_silk_stretching_frames',
        'east_courtyard_doorway_and_hanging_brocade_drapes',
      ]),
    }),
  }),
});

export const interiorMeta = Object.freeze({
  assetId: entryId,
  interiorMode: 'procedural',
  interiorRoomType: 'drow_silk_weaving_shed',
  walkable: true,
  stories: 2,
  floors: Object.freeze([0, 3.4]),
  storyHeightsMeters: Object.freeze([3.4, 3.0]),
  doorClearanceMeters: Object.freeze({
    width: +(DOOR_W * VS).toFixed(4),
    height: +(DOOR_H * VS).toFixed(4),
  }),
  doorBaseY: GRADE,
  door: Object.freeze({
    cellX: MID,
    cellY: GRADE + 1,
    cellZ: SH_Z1,
    widthCells: DOOR_W,
    heightCells: DOOR_H,
  }),
  plan: Object.freeze({
    a: SH_X0,
    b: SH_X1,
    c: SH_Z0,
    d: SH_Z1,
    mid: MID,
    grade: GRADE,
    plate: EAVES,
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'ground_silk_loom_weaving_hall',
      name: '一层立式蛛丝织机作业厅',
      floor: 1,
      floorYMeters: 0,
      boundsVoxels: Object.freeze({ x0: SH_X0 + 3, x1: SH_X1 - 3, y0: 1, y1: FLOOR2 - 1, z0: SH_Z0 + 3, z1: SH_Z1 - 3 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'upper_silk_winding_and_drying_loft',
      name: '二层银丝纺车与晾丝储卷阁楼',
      floor: 2,
      floorYMeters: 3.4,
      boundsVoxels: Object.freeze({ x0: SH_X0 + 3, x1: SH_X1 - 3, y0: FLOOR2 + 1, y1: EAVES - 1, z0: SH_Z0 + 3, z1: SH_Z1 - 3 }),
      walkable: true,
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'northeast_basalt_silk_loft_stair',
      fromFloor: 1,
      toFloor: 2,
      boundsVoxels: Object.freeze({ x0: ST_X0, x1: ST_X1, y0: GRADE + 1, y1: FLOOR2, z0: ST_Z_START - 33, z1: ST_Z_START }),
      direction: 'north',
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'silk_shed_south_portal',
      face: 'south',
      floor: 1,
      clearWidthMeters: +(DOOR_W * VS).toFixed(4),
      clearHeightMeters: +(DOOR_H * VS).toFixed(4),
      boundsVoxels: Object.freeze({ x0: MID - 12, x1: MID + 12, y0: 1, y1: DOOR_H, z0: SH_Z1 - 3, z1: SH_Z1 + 3 }),
    }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: LOOM_SHUTTLE_KEY,
    kind: 'silk_loom_shuttle',
    mode: 'rotate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([toLocalX(62), toLocalY(22), toLocalZ(38)]),
    amplitude: 0.12,
    periodSec: 3.8,
    phase: 0.0,
  }),
  Object.freeze({
    node: SPOOL_SPINNER_KEY,
    kind: 'silk_spool_spinner',
    mode: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(64), toLocalY(FLOOR2 + 8), toLocalZ(56)]),
    amplitude: 1.25,
    periodSec: 5.4,
    phase: 0.7,
  }),
]);

export const furnishingMeta = Object.freeze({
  buildingRole: 'silk_weaving_atelier',
  storageProfile: Object.freeze({
    kind: 'drow_silk_bolt_chest',
    slots: 20,
  }),
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'socket_silk_shed_south_portal',
      role: 'entrance',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(SH_Z1 + 12) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(SH_Z1 + 4) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(SH_Z1 - 6) }) }),
    }),
    Object.freeze({
      id: 'socket_spider_silk_loom_station',
      role: 'station',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(62), y: 0, z: toLocalZ(48) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(62), y: 0, z: toLocalZ(42) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(62), y: 0, z: toLocalZ(52) }) }),
    }),
    Object.freeze({
      id: 'socket_silk_brocade_counter',
      role: 'counter',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(44), y: 0, z: toLocalZ(72) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(44), y: 0, z: toLocalZ(66) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(44), y: 0, z: toLocalZ(76) }) }),
    }),
    Object.freeze({
      id: 'socket_silk_bolt_chest_storage',
      role: 'storage',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(46), y: 3.4, z: toLocalZ(38) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(46), y: 3.4, z: toLocalZ(32) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(46), y: 3.4, z: toLocalZ(42) }) }),
    }),
    Object.freeze({
      id: 'socket_silk_loom_shuttle',
      role: 'control',
      part: LOOM_SHUTTLE_KEY,
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(62), y: 0, z: toLocalZ(46) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(62), y: 0, z: toLocalZ(40) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(62), y: 0, z: toLocalZ(50) }) }),
    }),
    Object.freeze({
      id: 'socket_silk_spool_spinner',
      role: 'control',
      part: SPOOL_SPINNER_KEY,
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(64), y: 3.4, z: toLocalZ(64) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(64), y: 3.4, z: toLocalZ(58) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(64), y: 3.4, z: toLocalZ(68) }) }),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'door_silk_shed_south',
      kind: 'door',
      socket: 'socket_silk_shed_south_portal',
      at: Object.freeze([toLocalX(MID), 0, toLocalZ(SH_Z1)]),
    }),
    Object.freeze({
      id: 'station_spider_silk_loom',
      kind: 'station',
      domain: 'crafting',
      socket: 'socket_spider_silk_loom_station',
      at: Object.freeze([toLocalX(62), 1.1, toLocalZ(38)]),
    }),
    Object.freeze({
      id: 'counter_silk_brocade_bench',
      kind: 'counter',
      socket: 'socket_silk_brocade_counter',
      at: Object.freeze([toLocalX(44), 0.9, toLocalZ(64)]),
    }),
    Object.freeze({
      id: 'storage_silk_bolt_chest',
      kind: 'storage',
      slots: 20,
      accepts: Object.freeze(['cloth', 'silk', 'dye', 'material']),
      socket: 'socket_silk_bolt_chest_storage',
      at: Object.freeze([toLocalX(46), 3.9, toLocalZ(28)]),
    }),
    Object.freeze({
      id: 'control_silk_loom_shuttle',
      kind: 'control',
      node: LOOM_SHUTTLE_KEY,
      socket: 'socket_silk_loom_shuttle',
      at: Object.freeze([toLocalX(62), 2.2, toLocalZ(38)]),
    }),
    Object.freeze({
      id: 'control_silk_spool_spinner',
      kind: 'control',
      node: SPOOL_SPINNER_KEY,
      socket: 'socket_silk_spool_spinner',
      at: Object.freeze([toLocalX(64), 4.2, toLocalZ(56)]),
    }),
  ]),
});

const PALETTE = Object.freeze({
  // Subterranean dark-basalt plinth & cavern-slate masonry
  plinthDark: 0x232533,
  plinthMid: 0x303342,
  plinthTrim: 0x5b607a,
  wallPrimary: 0x4d5169,
  wallSecondary: 0x3b3e52,
  floorA: 0x585c75,
  floorB: 0x424559,

  // Violet-stained underdark timber & silver-grey trim
  timberSilver: 0x757f99,
  timberViolet: 0x524278,
  roofMain: 0x523b75,
  roofAlt: 0x674b91,
  roofGill: 0x8a6bc2,

  // Cave-silk threads, amethyst brocade, silver-steel & bioluminescent cyan/violet glow
  silkWhite: 0xe3e8f0,
  silkSilver: 0xd8e0eb,
  silkViolet: 0x61428c,
  silkAmethyst: 0x8f68d9,
  metalSilver: 0x9ab0c7,
  ironDark: 0x2a2d3b,
  fungalGlow: 0x70f5e8,
  violetGlow: 0xb68cff,
  windowCyan: 0x7de3f5,
});

function buildFungalLantern(g, x, y, z, glowColor = PALETTE.fungalGlow) {
  g.box(x - 1, y + 3, z - 1, x + 1, y + 3, z + 1, PALETTE.metalSilver, 'metal');
  g.box(x - 1, y, z - 1, x + 1, y, z + 1, PALETTE.ironDark, 'metal');
  g.box(x, y + 1, z, x, y + 2, z, glowColor, 'emissive_lamp');
  g.set(x - 1, y + 1, z - 1, PALETTE.metalSilver, 'metal');
  g.set(x + 1, y + 1, z - 1, PALETTE.metalSilver, 'metal');
  g.set(x - 1, y + 1, z + 1, PALETTE.metalSilver, 'metal');
  g.set(x + 1, y + 1, z + 1, PALETTE.metalSilver, 'metal');
}

function buildDrowWindow(g, face, wallPos, centerU, yBot, halfW, height, panes, tint = PALETTE.windowCyan) {
  const yTop = yBot + height;
  if (face === 'south' || face === 'north') {
    const zIn = face === 'south' ? wallPos - 2 : wallPos;
    const zOut = face === 'south' ? wallPos : wallPos + 2;
    const zTrim = face === 'south' ? wallPos + 1 : wallPos - 1;
    g.clearBox(centerU - halfW + 1, yBot + 1, zIn, centerU + halfW - 1, yTop - 1, zOut);
    g.box(centerU - halfW - 1, yBot - 1, zIn, centerU + halfW + 1, yBot, zTrim, PALETTE.plinthTrim, 'stone');
    g.box(centerU - halfW - 1, yTop, zIn, centerU + halfW + 1, yTop + 1, zTrim, PALETTE.metalSilver, 'metal');
    g.box(centerU - halfW, yBot, zIn, centerU - halfW, yTop, zOut, PALETTE.timberViolet, 'timber');
    g.box(centerU + halfW, yBot, zIn, centerU + halfW, yTop, zOut, PALETTE.timberViolet, 'timber');
    // Delicate silver-steel vertical mullion
    g.box(centerU, yBot + 1, zOut, centerU, yTop - 1, zOut, PALETTE.metalSilver, 'metal');
    panes.push(Object.freeze({
      position: Object.freeze([
        toLocalX(centerU),
        toLocalY((yBot + yTop) * 0.5),
        toLocalZ((zIn + zOut) * 0.5),
      ]),
      size: Object.freeze([+((halfW * 2 - 2) * VS).toFixed(4), +((height - 2) * VS).toFixed(4)]),
      rotation: Object.freeze([0, face === 'south' ? 0 : +Math.PI.toFixed(5), 0]),
      tint,
      opacity: 0.48,
    }));
  } else {
    const xIn = face === 'east' ? wallPos - 2 : wallPos;
    const xOut = face === 'east' ? wallPos : wallPos + 2;
    const xTrim = face === 'east' ? wallPos + 1 : wallPos - 1;
    g.clearBox(xIn, yBot + 1, centerU - halfW + 1, xOut, yTop - 1, centerU + halfW - 1);
    g.box(xIn, yBot - 1, centerU - halfW - 1, xTrim, yBot, centerU + halfW + 1, PALETTE.plinthTrim, 'stone');
    g.box(xIn, yTop, centerU - halfW - 1, xTrim, yTop + 1, centerU + halfW + 1, PALETTE.metalSilver, 'metal');
    g.box(xIn, yBot, centerU - halfW, xOut, yTop, centerU - halfW, PALETTE.timberViolet, 'timber');
    g.box(xIn, yBot, centerU + halfW, xOut, yTop, centerU + halfW, PALETTE.timberViolet, 'timber');
    g.box(xOut, yBot + 1, centerU, xOut, yTop - 1, centerU, PALETTE.metalSilver, 'metal');
    panes.push(Object.freeze({
      position: Object.freeze([
        toLocalX((xIn + xOut) * 0.5),
        toLocalY((yBot + yTop) * 0.5),
        toLocalZ(centerU),
      ]),
      size: Object.freeze([+((halfW * 2 - 2) * VS).toFixed(4), +((height - 2) * VS).toFixed(4)]),
      rotation: Object.freeze([0, face === 'east' ? +(Math.PI * 0.5).toFixed(5) : -(Math.PI * 0.5).toFixed(5), 0]),
      tint,
      opacity: 0.48,
    }));
  }
}

export function build(id = entryId, ctx = {}) {
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });
  const glassPanes = [];
  const clothParts = [];

  // 1. Dark-Basalt Plinth & Checkered Cavern-Slate Floor Flush at y = 0
  g.box(12, 0, 16, 136, 0, 102, PALETTE.plinthDark, 'stone');
  g.box(22, 0, 20, 126, 0, 96, PALETTE.plinthMid, 'stone');
  // 1F Interior checkered cavern-slate floor flush at y = 0
  g.box(SH_X0 + 3, 0, SH_Z0 + 3, SH_X1 - 3, 0, SH_Z1 - 3, PALETTE.floorA, 'stone');
  for (let fx = SH_X0 + 4; fx <= SH_X1 - 4; fx += 8) {
    for (let fz = SH_Z0 + 4; fz <= SH_Z1 - 4; fz += 8) {
      if (((fx + fz) >> 3) % 2 === 0) {
        g.box(fx, 0, fz, Math.min(fx + 5, SH_X1 - 4), 0, Math.min(fz + 5, SH_Z1 - 4), PALETTE.floorB, 'stone');
      }
    }
  }

  // 2. Main Silk Weaving Shed Walls (1F Basalt Masonry y=1..33, 2F Violet-Timber & Slate y=34..64)
  g.box(SH_X0, 1, SH_Z0, SH_X0 + 2, FLOOR2 - 1, SH_Z1, PALETTE.wallPrimary, 'stone');
  g.box(SH_X0, FLOOR2, SH_Z0, SH_X0 + 2, EAVES, SH_Z1, PALETTE.wallSecondary, 'stone');
  g.box(SH_X1 - 2, 1, SH_Z0, SH_X1, FLOOR2 - 1, SH_Z1, PALETTE.wallPrimary, 'stone');
  g.box(SH_X1 - 2, FLOOR2, SH_Z0, SH_X1, EAVES, SH_Z1, PALETTE.wallSecondary, 'stone');
  g.box(SH_X0, 1, SH_Z0, SH_X1, FLOOR2 - 1, SH_Z0 + 2, PALETTE.wallPrimary, 'stone');
  g.box(SH_X0, FLOOR2, SH_Z0, SH_X1, EAVES, SH_Z0 + 2, PALETTE.wallSecondary, 'stone');
  g.box(SH_X0, 1, SH_Z1 - 2, SH_X1, FLOOR2 - 1, SH_Z1, PALETTE.wallPrimary, 'stone');
  g.box(SH_X0, FLOOR2, SH_Z1 - 2, SH_X1, EAVES, SH_Z1, PALETTE.wallSecondary, 'stone');

  // Stepped dark-basalt corner buttresses & violet-timber pilasters
  const corners = [
    [SH_X0 - 2, SH_Z0 - 2],
    [SH_X1 - 1, SH_Z0 - 2],
    [SH_X0 - 2, SH_Z1 - 1],
    [SH_X1 - 1, SH_Z1 - 1],
  ];
  for (const [cx, cz] of corners) {
    g.box(cx, 1, cz, cx + 3, 16, cz + 3, PALETTE.plinthDark, 'stone');
    g.box(cx, 17, cz, cx + 3, EAVES, cz + 3, PALETTE.timberViolet, 'timber');
  }
  // Silver-trimmed belt courses at FLOOR2 and EAVES
  for (const by of [FLOOR2 - 1, EAVES - 1]) {
    g.box(SH_X0 - 1, by, SH_Z0 - 1, SH_X1 + 1, by + 1, SH_Z0, PALETTE.plinthTrim, 'stone');
    g.box(SH_X0 - 1, by, SH_Z1, SH_X1 + 1, by + 1, SH_Z1 + 1, PALETTE.plinthTrim, 'stone');
    g.box(SH_X0 - 1, by, SH_Z0 - 1, SH_X0, by + 1, SH_Z1 + 1, PALETTE.plinthTrim, 'stone');
    g.box(SH_X1, by, SH_Z0 - 1, SH_X1 + 1, by + 1, SH_Z1 + 1, PALETTE.plinthTrim, 'stone');
  }
  for (const px of [44, 60, 88, 104]) {
    g.box(px, 1, SH_Z1, px + 1, EAVES, SH_Z1 + 1, PALETTE.timberViolet, 'timber');
    g.box(px, 1, SH_Z0 - 1, px + 1, EAVES, SH_Z0, PALETTE.timberViolet, 'timber');
  }

  // 3. Floor 2 Silver-Trimmed Violet-Timber Loft Deck (y = FLOOR2 - 1 .. FLOOR2)
  g.box(SH_X0 + 2, FLOOR2 - 1, SH_Z0 + 2, SH_X1 - 2, FLOOR2, SH_Z1 - 2, PALETTE.timberSilver, 'timber');
  for (let jz = SH_Z0 + 12; jz <= SH_Z1 - 12; jz += 14) {
    g.box(SH_X0 + 3, FLOOR2 - 3, jz, SH_X1 - 3, FLOOR2 - 2, jz + 1, PALETTE.timberViolet, 'timber');
  }

  // 4. True Hollowed Portals (g.clearBox, ZERO blocking glass)
  // 4a. South Central Pointed-Arch Weaving Portal (2.40m wide x 2.60m high)
  g.clearBox(MID - 12, 1, SH_Z1 - 4, MID + 12, DOOR_H, SH_Z1 + 2);
  g.box(MID - 14, 1, SH_Z1 - 2, MID - 13, DOOR_H + 2, SH_Z1 + 1, PALETTE.plinthTrim, 'stone');
  g.box(MID + 13, 1, SH_Z1 - 2, MID + 14, DOOR_H + 2, SH_Z1 + 1, PALETTE.plinthTrim, 'stone');
  g.box(MID - 15, DOOR_H + 1, SH_Z1 - 2, MID + 15, DOOR_H + 3, SH_Z1 + 2, PALETTE.timberViolet, 'timber');
  g.box(MID - 8, DOOR_H + 4, SH_Z1, MID + 8, DOOR_H + 5, SH_Z1 + 2, PALETTE.metalSilver, 'metal');
  g.box(MID - 12, 0, SH_Z1 - 3, MID + 12, 0, SH_Z1 + 3, PALETTE.plinthTrim, 'stone');
  // Twin bioluminescent cyan fungal lanterns flanking the South portal
  g.box(MID - 17, 23, SH_Z1, MID - 17, 23, SH_Z1 + 3, PALETTE.metalSilver, 'metal');
  g.box(MID + 17, 23, SH_Z1, MID + 17, 23, SH_Z1 + 3, PALETTE.metalSilver, 'metal');
  buildFungalLantern(g, MID - 17, 20, SH_Z1 + 3, PALETTE.fungalGlow);
  buildFungalLantern(g, MID + 17, 20, SH_Z1 + 3, PALETTE.fungalGlow);

  // 4b. West Dyeing-Trough Service Doorway (1.60m wide x 2.50m high)
  g.clearBox(SH_X0 - 2, 1, 50, SH_X0 + 4, 25, 66);
  g.box(SH_X0 - 1, 26, 49, SH_X0 + 3, 27, 67, PALETTE.timberViolet, 'timber');
  g.box(SH_X0 - 2, 0, 50, SH_X0 + 3, 0, 66, PALETTE.plinthTrim, 'stone');

  // 4c. East Silk-Stretching Courtyard Doorway (1.60m wide x 2.50m high)
  g.clearBox(SH_X1 - 4, 1, 70, SH_X1 + 2, 25, 86);
  g.box(SH_X1 - 3, 26, 69, SH_X1 + 1, 27, 87, PALETTE.timberViolet, 'timber');
  g.box(SH_X1 - 3, 0, 70, SH_X1 + 2, 0, 86, PALETTE.plinthTrim, 'stone');

  // 5. Continuous Walkable Interior Basalt-and-Timber Staircase (1F 0.0m -> 2F 3.4m, fixing levels_disconnected)
  g.clearBox(ST_X0, 1, 35, ST_X1, EAVES - 2, 70);
  for (let s = 0; s < 34; s++) {
    const sy = 1 + s;
    const sz = ST_Z_START - s;
    g.box(ST_X0, 1, sz, ST_X1, sy - 1, sz, PALETTE.plinthMid, 'stone');
    g.box(ST_X0, sy, sz, ST_X1, sy, sz, PALETTE.timberSilver, 'timber');
  }
  // Solidly seated 2F violet-timber stair guardrails on uncut FLOOR2 slab (West edge x=103, South edge z=71)
  g.box(ST_X0 - 1, FLOOR2 + 1, 35, ST_X0 - 1, FLOOR2 + 9, 36, PALETTE.timberViolet, 'timber');
  g.box(ST_X0 - 1, FLOOR2 + 1, 53, ST_X0 - 1, FLOOR2 + 9, 54, PALETTE.timberViolet, 'timber');
  g.box(ST_X0 - 1, FLOOR2 + 1, 71, ST_X0 - 1, FLOOR2 + 9, 72, PALETTE.timberViolet, 'timber');
  g.box(ST_X0 - 1, FLOOR2 + 8, 35, ST_X0 - 1, FLOOR2 + 9, 72, PALETTE.metalSilver, 'metal');
  g.box(ST_X0 - 1, FLOOR2 + 4, 35, ST_X0 - 1, FLOOR2 + 5, 72, PALETTE.timberViolet, 'timber');
  g.box(ST_X0 - 1, FLOOR2 + 1, 71, ST_X1, FLOOR2 + 9, 71, PALETTE.timberViolet, 'timber');
  g.box(ST_X0, FLOOR2 + 1, 71, ST_X1, FLOOR2 + 7, 71, PALETTE.metalSilver, 'metal');

  // 6. West Dry-Carved Basalt Silk-Dyeing Trough & East Exterior Silk-Stretching Frames
  // 6a. West dry-carved basalt silk-dyeing trough (x = 14..23, z = 40..72, zero baked water voxels)
  g.box(14, 1, 40, 23, 7, 72, PALETTE.plinthMid, 'stone');
  g.clearBox(16, 2, 42, 21, 8, 70);
  g.box(14, 8, 40, 23, 8, 41, PALETTE.plinthTrim, 'stone');
  g.box(14, 8, 71, 23, 8, 72, PALETTE.plinthTrim, 'stone');
  g.box(14, 8, 40, 15, 8, 72, PALETTE.plinthTrim, 'stone');
  g.box(22, 8, 40, 23, 8, 72, PALETTE.plinthTrim, 'stone');
  // Silver-steel silk-rinsing drying bar spanning above trough
  g.box(18, 8, 41, 19, 18, 41, PALETTE.metalSilver, 'metal');
  g.box(18, 8, 71, 19, 18, 71, PALETTE.metalSilver, 'metal');
  g.box(18, 17, 41, 19, 18, 71, PALETTE.metalSilver, 'metal');
  g.box(18, 12, 48, 19, 16, 62, PALETTE.silkAmethyst, 'timber');

  // 6b. East exterior taut silk-stretching frames (x = 126..134, z = 30..64)
  for (const fz of [32, 50]) {
    g.box(128, 1, fz, 130, 20, fz + 1, PALETTE.timberViolet, 'timber');
    g.box(128, 1, fz + 12, 130, 20, fz + 13, PALETTE.timberViolet, 'timber');
    g.box(128, 3, fz + 1, 130, 4, fz + 12, PALETTE.metalSilver, 'metal');
    g.box(128, 18, fz + 1, 130, 19, fz + 12, PALETTE.metalSilver, 'metal');
    g.box(129, 5, fz + 2, 129, 17, fz + 11, (fz === 32) ? PALETTE.silkWhite : PALETTE.silkSilver, 'timber');
  }

  // 7. Two-Tier Curved Amethyst Fungal-Cap Canopy Roof & Glowing Clerestory Band
  // 7a. Lower sweeping fungal-cap skirt (y = EAVES .. EAVES + 12) with lavender underside gill rim
  g.box(SH_X0 - 6, EAVES, SH_Z0 - 6, SH_X1 + 6, EAVES + 1, SH_Z1 + 6, PALETTE.roofGill, 'timber');
  g.clearBox(SH_X0 + 3, EAVES, SH_Z0 + 3, SH_X1 - 3, EAVES + 1, SH_Z1 - 3);
  for (let step = 0; step <= 12; step++) {
    const ry = EAVES + 1 + step;
    const inset = Math.round((step / 12) * 16);
    const rx0 = SH_X0 - 6 + inset;
    const rx1 = SH_X1 + 6 - inset;
    const rz0 = SH_Z0 - 6 + inset;
    const rz1 = SH_Z1 + 6 - inset;
    const col = (step % 3 === 0) ? PALETTE.roofAlt : PALETTE.roofMain;
    const band = 4;
    g.box(rx0, ry, rz0, rx1, ry, Math.min(rz0 + band, rz1), col, 'timber');
    g.box(rx0, ry, Math.max(rz1 - band, rz0), rx1, ry, rz1, col, 'timber');
    g.box(rx0, ry, rz0, Math.min(rx0 + band, rx1), ry, rz1, col, 'timber');
    g.box(Math.max(rx1 - band, rx0), ry, rz0, rx1, ry, rz1, col, 'timber');
  }
  // 7b. Bioluminescent Clerestory Drum (y = 77..82)
  const CL_X0 = SH_X0 + 10;
  const CL_X1 = SH_X1 - 10;
  const CL_Z0 = SH_Z0 + 10;
  const CL_Z1 = SH_Z1 - 10;
  g.box(CL_X0, 77, CL_Z0, CL_X1, 82, CL_Z0 + 2, PALETTE.plinthMid, 'stone');
  g.box(CL_X0, 77, CL_Z1 - 2, CL_X1, 82, CL_Z1, PALETTE.plinthMid, 'stone');
  g.box(CL_X0, 77, CL_Z0, CL_X0 + 2, 82, CL_Z1, PALETTE.plinthMid, 'stone');
  g.box(CL_X1 - 2, 77, CL_Z0, CL_X1, 82, CL_Z1, PALETTE.plinthMid, 'stone');
  // Glowing cyan-violet clerestory light slits around the drum
  for (let cx = CL_X0 + 8; cx <= CL_X1 - 8; cx += 12) {
    g.box(cx, 78, CL_Z1, cx + 4, 80, CL_Z1, PALETTE.fungalGlow, 'emissive_lamp');
    g.box(cx, 78, CL_Z0, cx + 4, 80, CL_Z0, PALETTE.violetGlow, 'emissive_lamp');
  }
  // 7c. Upper Amethyst Fungal-Cap Dome (y = 83..CROWN = 96) with horizontal overlap
  for (let step = 0; step <= 13; step++) {
    const ry = 83 + step;
    const inset = Math.round((step / 13) * 28);
    const rx0 = CL_X0 - 4 + inset;
    const rx1 = CL_X1 + 4 - inset;
    const rz0 = CL_Z0 - 4 + Math.min(inset, 20);
    const rz1 = CL_Z1 + 4 - Math.min(inset, 20);
    if (rx0 >= rx1 || rz0 >= rz1) break;
    const col = (step % 2 === 0) ? PALETTE.roofAlt : PALETTE.roofMain;
    const band = 5;
    if (step >= 11) {
      g.box(rx0, ry, rz0, rx1, ry, rz1, col, 'timber');
    } else {
      g.box(rx0, ry, rz0, rx1, ry, Math.min(rz0 + band, rz1), col, 'timber');
      g.box(rx0, ry, Math.max(rz1 - band, rz0), rx1, ry, rz1, col, 'timber');
      g.box(rx0, ry, rz0, Math.min(rx0 + band, rx1), ry, rz1, col, 'timber');
      g.box(Math.max(rx1 - band, rx0), ry, rz0, rx1, ry, rz1, col, 'timber');
    }
  }
  // Sculpted Silver-Steel Web-Spire Finial crowning the dome (y = 97..106)
  g.box(MID - 2, CROWN, MID_Z - 2, MID + 2, CROWN + 2, MID_Z + 2, PALETTE.metalSilver, 'metal');
  g.box(MID - 1, CROWN + 3, MID_Z - 1, MID + 1, CROWN + 6, MID_Z + 1, PALETTE.metalSilver, 'metal');
  g.box(MID, CROWN + 7, MID_Z, MID, SPIRE_TOP, MID_Z, PALETTE.metalSilver, 'metal');
  g.set(MID, CROWN + 6, MID_Z, PALETTE.fungalGlow, 'emissive_lamp');

  // 8. Interior 1F & 2F Silk Atelier Furnishings & Two Named Movable Submeshes
  // 8a. 1F Monumental Upright Spider-Silk Loom (x = 48..76, z = 36..41)
  g.box(48, 1, 36, 51, 26, 40, PALETTE.timberViolet, 'timber');
  g.box(73, 1, 36, 76, 26, 40, PALETTE.timberViolet, 'timber');
  g.box(48, 25, 36, 76, 27, 40, PALETTE.timberViolet, 'timber');
  g.box(51, 5, 38, 73, 7, 38, PALETTE.metalSilver, 'metal');
  // Taut silver warp threads & woven amethyst brocade panel
  for (let wx = 53; wx <= 71; wx += 3) {
    g.box(wx, 8, 38, wx, 24, 38, PALETTE.silkWhite, 'timber');
  }
  g.box(52, 8, 38, 72, 16, 38, PALETTE.silkAmethyst, 'timber');
  // Named movable submesh #1: `silk_loom_shuttle` suspended from top loom beam (touching y=25)
  g.box(61, 18, 38, 63, 25, 38, PALETTE.metalSilver, LOOM_SHUTTLE_KEY);
  g.box(55, 17, 37, 69, 19, 39, PALETTE.metalSilver, LOOM_SHUTTLE_KEY);
  g.box(58, 18, 37, 66, 19, 39, PALETTE.violetGlow, LOOM_SHUTTLE_KEY);

  // 8b. 1F Silk-Brocade Inspection Counter & Bioluminescent Task Lantern (x = 34..54, z = 62..67)
  g.box(34, 1, 62, 54, 8, 67, PALETTE.timberViolet, 'timber');
  g.box(33, 9, 61, 55, 9, 68, PALETTE.timberSilver, 'timber');
  g.box(38, 10, 63, 46, 11, 66, PALETTE.silkAmethyst, 'timber');
  buildFungalLantern(g, 51, 10, 64, PALETTE.fungalGlow);

  // 8c. 2F Silk-Winding & Drying Loft Gallery + Rotating Spool Spinner (`silk_spool_spinner`)
  // Base pedestal for the 2F silk-winding wheel (x = 60..68, z = 52..60)
  g.box(61, FLOOR2 + 1, 53, 67, FLOOR2 + 5, 59, PALETTE.timberViolet, 'timber');
  // Named movable submesh #2: `silk_spool_spinner` mounted solidly atop the pedestal (touching FLOOR2+5)
  g.box(63, FLOOR2 + 5, 55, 65, FLOOR2 + 12, 57, PALETTE.metalSilver, SPOOL_SPINNER_KEY);
  g.box(59, FLOOR2 + 8, 55, 69, FLOOR2 + 10, 57, PALETTE.metalSilver, SPOOL_SPINNER_KEY);
  g.box(63, FLOOR2 + 8, 51, 65, FLOOR2 + 10, 61, PALETTE.metalSilver, SPOOL_SPINNER_KEY);
  g.box(60, FLOOR2 + 9, 56, 68, FLOOR2 + 9, 56, PALETTE.silkWhite, SPOOL_SPINNER_KEY);
  g.box(64, FLOOR2 + 9, 52, 64, FLOOR2 + 9, 60, PALETTE.silkAmethyst, SPOOL_SPINNER_KEY);

  // 8d. 2F Silk Bolt Storage Chest (storage_silk_bolt_chest) & Silk Drying Rack
  g.box(40, FLOOR2 + 1, 26, 52, FLOOR2 + 7, 32, PALETTE.timberViolet, 'timber');
  g.box(40, FLOOR2 + 7, 26, 52, FLOOR2 + 8, 32, PALETTE.metalSilver, 'metal');
  g.box(45, FLOOR2 + 4, 32, 47, FLOOR2 + 6, 32, PALETTE.fungalGlow, 'emissive_lamp');
  // 2F silk skein hanging rack along North-West bay
  g.box(62, FLOOR2 + 1, 26, 64, FLOOR2 + 16, 28, PALETTE.timberViolet, 'timber');
  g.box(88, FLOOR2 + 1, 26, 90, FLOOR2 + 16, 28, PALETTE.timberViolet, 'timber');
  g.box(62, FLOOR2 + 15, 26, 90, FLOOR2 + 16, 28, PALETTE.metalSilver, 'metal');
  g.box(68, FLOOR2 + 6, 27, 74, FLOOR2 + 14, 27, PALETTE.silkWhite, 'timber');
  g.box(78, FLOOR2 + 6, 27, 84, FLOOR2 + 14, 27, PALETTE.silkAmethyst, 'timber');
  buildFungalLantern(g, 35, FLOOR2 + 1, 28, PALETTE.violetGlow);

  // 9. Cool Cyan & Bioluminescent Violet Mullioned Windows (8 windows)
  buildDrowWindow(g, 'south', SH_Z1, 44, 12, 5, 11, glassPanes, PALETTE.windowCyan);
  buildDrowWindow(g, 'south', SH_Z1, 104, 12, 5, 11, glassPanes, PALETTE.windowCyan);
  buildDrowWindow(g, 'south', SH_Z1, 44, FLOOR2 + 10, 5, 11, glassPanes, PALETTE.violetGlow);
  buildDrowWindow(g, 'south', SH_Z1, 74, FLOOR2 + 10, 5, 11, glassPanes, PALETTE.windowCyan);
  buildDrowWindow(g, 'south', SH_Z1, 104, FLOOR2 + 10, 5, 11, glassPanes, PALETTE.violetGlow);
  buildDrowWindow(g, 'north', SH_Z0, 48, FLOOR2 + 10, 5, 11, glassPanes, PALETTE.windowCyan);
  buildDrowWindow(g, 'north', SH_Z0, 86, FLOOR2 + 10, 5, 11, glassPanes, PALETTE.violetGlow);
  buildDrowWindow(g, 'west', SH_X0, 74, FLOOR2 + 10, 5, 11, glassPanes, PALETTE.windowCyan);

  // 10. Flowing Violet-and-Silver Cave-Silk Brocade Drapes anchored to solid brackets (4 clothParts)
  const drapeSpecs = [
    { x: 34, z: SH_Z1 + 2, yTop: 58, rotY: 0, tint: 0x61428c, phase: 0.2 },
    { x: 114, z: SH_Z1 + 2, yTop: 58, rotY: 0, tint: 0xd8e0eb, phase: 1.1 },
    { x: SH_X1 + 2, z: 42, yTop: 58, rotY: +(Math.PI * 0.5).toFixed(5), tint: 0x8f68d9, phase: 2.0 },
    { x: SH_X0 - 2, z: 42, yTop: 58, rotY: -(Math.PI * 0.5).toFixed(5), tint: 0xd8e0eb, phase: 2.9 },
  ];
  for (const d of drapeSpecs) {
    if (d.rotY === 0) {
      g.box(d.x - 3, d.yTop, SH_Z1, d.x + 3, d.yTop, SH_Z1 + 2, PALETTE.metalSilver, 'metal');
    } else if (d.rotY > 0) {
      g.box(SH_X1, d.yTop, d.z - 3, SH_X1 + 2, d.yTop, d.z + 3, PALETTE.metalSilver, 'metal');
    } else {
      g.box(SH_X0 - 2, d.yTop, d.z - 3, SH_X0, d.yTop, d.z + 3, PALETTE.metalSilver, 'metal');
    }
    clothParts.push(Object.freeze({
      position: Object.freeze([toLocalX(d.x), toLocalY(d.yTop), toLocalZ(d.z)]),
      size: Object.freeze([0.80, 1.85]),
      rotation: Object.freeze([0, d.rotY, 0]),
      tint: d.tint,
      pin: 'top',
      amplitude: 0.14,
      phase: d.phase,
    }));
  }

  ctx.inspectGrid?.(g, 'root');
  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const handle = finish(id || entryId, g, effectiveCtx, {
    roughness: 0.82,
    metalness: 0.20,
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
      if (buf && (buf.materialKey === LOOM_SHUTTLE_KEY || buf.materialKey === SPOOL_SPINNER_KEY)) {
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
