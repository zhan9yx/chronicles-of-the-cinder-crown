/**
 * @file src/content/packs/buildings_rural/homeland_micro_villages_b/p3b_c7_homeb_drow_silk_weaving_shed.js
 * Phase 3B (Wave P3B27 Seat 4) Reworked Homeland Micro Villages B Module (Upgraded to Unified Variant B 0.0625m):
 * `c7_homeb_drow_silk_weaving_shed` - 蛛丝织造棚 / 卓尔丝织工棚
 * (Drow Silk Weaving Shed).
 *
 * Phase 3B Repairs & Drow Silk Atelier Preservation:
 *  1. Complete fix for `levels_disconnected`:
 *       - Continuous walkable solid-riser basalt-and-violet-timber staircase along the North-East
 *         interior bay ascending from Floor 1 Silk Loom Weaving Hall (0.00m) directly to Floor 2
 *         Silk-Winding & Drying Loft Gallery (3.375m), with full-height stairwell clearance and
 *         solidly seated 2F guardrails.
 *  2. True hollowed portals (`g.clearBox`, zero blocking glass):
 *       - South central pointed-arch weaving portal plus West dyeing-trough doorway and East
 *         silk-frame courtyard doorway, cleanly carved with zero glass.
 *  3. Authentic subterranean basalt & violet-timber silk atelier craft & cool nocturnal glow:
 *       - Dark-basalt plinth flush at y = 0, checkered cavern-slate 1F floor, West dry-carved
 *         basalt silk-dyeing trough, East exterior taut silk-stretching frames, two-tier curved
 *         amethyst fungal-cap canopy roof with pale lavender gill trim, bioluminescent cyan-violet
 *         clerestory band and fungal lanterns, cool cyan/violet mullioned windows, and flowing
 *         violet-and-silver silk brocade drapes.
 *  4. Two real named movable child submeshes bound in `handle.object3D`, `kineticParts`,
 *     and `atomicSpec`:
 *       - `silk_loom_shuttle`: oscillating silver-steel & amethyst shuttle beam suspended inside
 *         the central 1F upright spider-silk loom.
 *       - `silk_spool_spinner`: rotating silver-and-violet cave-silk winding wheel mounted on the
 *         2F silk-drying loft gallery.
 *  5. Top-level static exports (`entryId`, `spec`, `facadePlan`, `interiorMeta`,
 *     `furnishingMeta`, `kineticParts`, `atomicSpec`) so `readAtomicSpec(entry)` passes without
 *     calling `build()`, plus flush ground seating (`bufMinY === 0`, `groundOffsetY = 0`).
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

export const entryId = 'c7_homeb_drow_silk_weaving_shed';

const S = 1.6;
const sc = (v) => Math.round(v * S);

const VS = 0.0625; // 62.5mm subterranean basalt & violet-timber craft
const GRID_W = 238; // 14.875m width
const GRID_H = 176; // 11.00m height
const GRID_D = 186; // 11.625m depth

const GRADE = 0; // 0.00m Floor 1 Silk Loom & Weaving Hall
const FLOOR2 = sc(34); // 3.375m Floor 2 Silk-Winding & Drying Loft Gallery
const EAVES = sc(64); // 6.375m Lower Fungal-Cap Canopy Eaves
const CROWN = sc(96); // 9.625m Upper Fungal-Cap Dome Crown
const SPIRE_TOP = sc(106); // 10.625m Silver-Steel Web-Spire Finial

const MID = sc(74);
const MID_Z = sc(58);

// Main Silk Weaving Shed Footprint
const SH_X0 = sc(26);
const SH_X1 = sc(122);
const SH_Z0 = sc(22);
const SH_Z1 = sc(90);

// South Central Weaving Portal
const DOOR_W = sc(24);
const DOOR_H = sc(26);

// North-East Interior Basalt-and-Timber Staircase (1F -> 2F), 54 steps South -> North
const ST_X0 = sc(104);
const ST_X1 = sc(118);
const ST_Z_START = sc(68);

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
  treads: FLOOR2,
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
  floors: Object.freeze([0, toLocalY(FLOOR2)]),
  storyHeightsMeters: Object.freeze([toLocalY(FLOOR2), +((EAVES - FLOOR2) * VS).toFixed(4)]),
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
      boundsVoxels: Object.freeze({ x0: SH_X0 + 4, x1: SH_X1 - 4, y0: 1, y1: FLOOR2 - 1, z0: SH_Z0 + 4, z1: SH_Z1 - 4 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'upper_silk_winding_and_drying_loft',
      name: '二层银丝纺车与晾丝储卷阁楼',
      floor: 2,
      floorYMeters: toLocalY(FLOOR2),
      boundsVoxels: Object.freeze({ x0: SH_X0 + 4, x1: SH_X1 - 4, y0: FLOOR2 + 1, y1: EAVES - 1, z0: SH_Z0 + 4, z1: SH_Z1 - 4 }),
      walkable: true,
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'northeast_basalt_silk_loft_stair',
      fromFloor: 1,
      toFloor: 2,
      boundsVoxels: Object.freeze({ x0: ST_X0, x1: ST_X1, y0: GRADE + 1, y1: FLOOR2, z0: ST_Z_START - FLOOR2 + 1, z1: ST_Z_START }),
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
      boundsVoxels: Object.freeze({ x0: MID - sc(12), x1: MID + sc(12), y0: 1, y1: DOOR_H, z0: SH_Z1 - 4, z1: SH_Z1 + 4 }),
    }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: LOOM_SHUTTLE_KEY,
    kind: 'silk_loom_shuttle',
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([toLocalX(sc(62)), toLocalY(sc(22)), toLocalZ(sc(38))]),
    amplitude: 0.12,
    periodSec: 3.8,
    phase: 0.0,
  }),
  Object.freeze({
    node: SPOOL_SPINNER_KEY,
    kind: 'silk_spool_spinner',
    mode: 'oscillate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(sc(64)), toLocalY(FLOOR2 + sc(8)), toLocalZ(sc(56))]),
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
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(SH_Z1 + sc(12)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(SH_Z1 + sc(4)) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(SH_Z1 - sc(6)) }) }),
    }),
    Object.freeze({
      id: 'socket_spider_silk_loom_station',
      role: 'station',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(62)), y: 0, z: toLocalZ(sc(48)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(62)), y: 0, z: toLocalZ(sc(42)) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(62)), y: 0, z: toLocalZ(sc(52)) }) }),
    }),
    Object.freeze({
      id: 'socket_silk_brocade_counter',
      role: 'counter',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(44)), y: 0, z: toLocalZ(sc(72)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(44)), y: 0, z: toLocalZ(sc(66)) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(44)), y: 0, z: toLocalZ(sc(76)) }) }),
    }),
    Object.freeze({
      id: 'socket_silk_bolt_chest_storage',
      role: 'storage',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(46)), y: toLocalY(FLOOR2), z: toLocalZ(sc(38)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(46)), y: toLocalY(FLOOR2), z: toLocalZ(sc(32)) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(46)), y: toLocalY(FLOOR2), z: toLocalZ(sc(42)) }) }),
    }),
    Object.freeze({
      id: 'socket_silk_loom_shuttle',
      role: 'control',
      part: LOOM_SHUTTLE_KEY,
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(62)), y: 0, z: toLocalZ(sc(46)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(62)), y: 0, z: toLocalZ(sc(40)) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(62)), y: 0, z: toLocalZ(sc(50)) }) }),
    }),
    Object.freeze({
      id: 'socket_silk_spool_spinner',
      role: 'control',
      part: SPOOL_SPINNER_KEY,
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(64)), y: toLocalY(FLOOR2), z: toLocalZ(sc(64)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(64)), y: toLocalY(FLOOR2), z: toLocalZ(sc(58)) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(64)), y: toLocalY(FLOOR2), z: toLocalZ(sc(68)) }) }),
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
      at: Object.freeze([toLocalX(sc(62)), 1.1, toLocalZ(sc(38))]),
    }),
    Object.freeze({
      id: 'counter_silk_brocade_bench',
      kind: 'counter',
      socket: 'socket_silk_brocade_counter',
      at: Object.freeze([toLocalX(sc(44)), 0.9, toLocalZ(sc(64))]),
    }),
    Object.freeze({
      id: 'storage_silk_bolt_chest',
      kind: 'storage',
      slots: 20,
      accepts: Object.freeze(['cloth', 'silk', 'dye', 'material']),
      socket: 'socket_silk_bolt_chest_storage',
      at: Object.freeze([toLocalX(sc(46)), 3.9, toLocalZ(sc(28))]),
    }),
    Object.freeze({
      id: 'control_silk_loom_shuttle',
      kind: 'control',
      node: LOOM_SHUTTLE_KEY,
      socket: 'socket_silk_loom_shuttle',
      at: Object.freeze([toLocalX(sc(62)), 2.2, toLocalZ(sc(38))]),
    }),
    Object.freeze({
      id: 'control_silk_spool_spinner',
      kind: 'control',
      node: SPOOL_SPINNER_KEY,
      socket: 'socket_silk_spool_spinner',
      at: Object.freeze([toLocalX(sc(64)), 4.2, toLocalZ(sc(56))]),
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

function makePaints() {
  return {
    plinthDark: paint('ashlar', PALETTE.plinthDark),
    plinthMid: paint('ashlar', PALETTE.plinthMid),
    plinthTrim: paint('ashlar', PALETTE.plinthTrim),
    wallPrimary: paint('ashlar', PALETTE.wallPrimary),
    wallSecondary: paint('ashlar', PALETTE.wallSecondary),
    floorA: paint('ashlar', PALETTE.floorA),
    floorB: paint('ashlar', PALETTE.floorB),
    timberSilver: paint('timber', PALETTE.timberSilver),
    timberViolet: paint('timber', PALETTE.timberViolet),
    roofMain: paint('tile', PALETTE.roofMain),
    roofAlt: paint('tile', PALETTE.roofAlt),
    roofGill: paint('plaster', PALETTE.roofGill),
    silkWhite: paint('silk', PALETTE.silkWhite),
    silkSilver: paint('silk', PALETTE.silkSilver),
    silkAmethyst: paint('silk', PALETTE.silkAmethyst),
    metalSilver: paint('metal', PALETTE.metalSilver),
    ironDark: paint('metal', PALETTE.ironDark),
  };
}

function buildFungalLantern(g, P, x, y, z, glowColor = PALETTE.fungalGlow) {
  g.box(x - 1, y + 4, z - 1, x + 1, y + 4, z + 1, P.metalSilver, 'metal');
  g.box(x - 1, y, z - 1, x + 1, y, z + 1, P.ironDark, 'metal');
  g.box(x, y + 1, z, x, y + 3, z, glowColor, 'emissive_lamp');
  g.set(x - 1, y + 2, z - 1, PALETTE.metalSilver, 'metal');
  g.set(x + 1, y + 2, z - 1, PALETTE.metalSilver, 'metal');
  g.set(x - 1, y + 2, z + 1, PALETTE.metalSilver, 'metal');
  g.set(x + 1, y + 2, z + 1, PALETTE.metalSilver, 'metal');
}

function buildDrowWindow(g, P, face, wallPos, centerU, yBot, halfW, height, panes, tint = PALETTE.windowCyan) {
  const yTop = yBot + height;
  if (face === 'south' || face === 'north') {
    const zIn = face === 'south' ? wallPos - 4 : wallPos;
    const zOut = face === 'south' ? wallPos : wallPos + 4;
    const zTrim = face === 'south' ? wallPos + 1 : wallPos - 1;
    g.clearBox(centerU - halfW + 1, yBot + 1, zIn, centerU + halfW - 1, yTop - 1, zOut);
    g.box(centerU - halfW - 1, yBot - 1, zIn, centerU + halfW + 1, yBot, zTrim, P.plinthTrim, 'stone');
    g.box(centerU - halfW - 1, yTop, zIn, centerU + halfW + 1, yTop + 1, zTrim, P.metalSilver, 'metal');
    g.box(centerU - halfW, yBot, zIn, centerU - halfW, yTop, zOut, P.timberViolet, 'timber');
    g.box(centerU + halfW, yBot, zIn, centerU + halfW, yTop, zOut, P.timberViolet, 'timber');
    g.box(centerU, yBot + 1, zOut, centerU, yTop - 1, zOut, P.metalSilver, 'metal');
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
    const xIn = face === 'east' ? wallPos - 4 : wallPos;
    const xOut = face === 'east' ? wallPos : wallPos + 4;
    const xTrim = face === 'east' ? wallPos + 1 : wallPos - 1;
    g.clearBox(xIn, yBot + 1, centerU - halfW + 1, xOut, yTop - 1, centerU + halfW - 1);
    g.box(xIn, yBot - 1, centerU - halfW - 1, xTrim, yBot, centerU + halfW + 1, P.plinthTrim, 'stone');
    g.box(xIn, yTop, centerU - halfW - 1, xTrim, yTop + 1, centerU + halfW + 1, P.metalSilver, 'metal');
    g.box(xIn, yBot, centerU - halfW, xOut, yTop, centerU - halfW, P.timberViolet, 'timber');
    g.box(xIn, yBot, centerU + halfW, xOut, yTop, centerU + halfW, P.timberViolet, 'timber');
    g.box(xOut, yBot + 1, centerU, xOut, yTop - 1, centerU, P.metalSilver, 'metal');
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

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });
  const P = makePaints();
  const glassPanes = [];
  const clothParts = [];
  const wallT = 4;

  // 1. Dark-Basalt Plinth & Checkered Cavern-Slate Floor Flush at y = 0
  g.box(sc(12), 0, sc(16), sc(136), 0, sc(102), P.plinthDark, 'stone');
  g.box(sc(22), 0, sc(20), sc(126), 0, sc(96), P.plinthMid, 'stone');
  g.box(SH_X0 + wallT, 0, SH_Z0 + wallT, SH_X1 - wallT, 0, SH_Z1 - wallT, P.floorA, 'stone');
  for (let fx = SH_X0 + sc(4); fx <= SH_X1 - sc(4); fx += sc(8)) {
    for (let fz = SH_Z0 + sc(4); fz <= SH_Z1 - sc(4); fz += sc(8)) {
      if ((((fx + fz) / sc(8)) | 0) % 2 === 0) {
        g.box(fx, 0, fz, Math.min(fx + sc(5), SH_X1 - sc(4)), 0, Math.min(fz + sc(5), SH_Z1 - sc(4)), P.floorB, 'stone');
      }
    }
  }

  // 2. Main Silk Weaving Shed Walls (1F Basalt Masonry, 2F Violet-Timber & Slate)
  g.box(SH_X0, 1, SH_Z0, SH_X0 + wallT, FLOOR2 - 1, SH_Z1, P.wallPrimary, 'stone');
  g.box(SH_X0, FLOOR2, SH_Z0, SH_X0 + wallT, EAVES, SH_Z1, P.wallSecondary, 'stone');
  g.box(SH_X1 - wallT, 1, SH_Z0, SH_X1, FLOOR2 - 1, SH_Z1, P.wallPrimary, 'stone');
  g.box(SH_X1 - wallT, FLOOR2, SH_Z0, SH_X1, EAVES, SH_Z1, P.wallSecondary, 'stone');
  g.box(SH_X0, 1, SH_Z0, SH_X1, FLOOR2 - 1, SH_Z0 + wallT, P.wallPrimary, 'stone');
  g.box(SH_X0, FLOOR2, SH_Z0, SH_X1, EAVES, SH_Z0 + wallT, P.wallSecondary, 'stone');
  g.box(SH_X0, 1, SH_Z1 - wallT, SH_X1, FLOOR2 - 1, SH_Z1, P.wallPrimary, 'stone');
  g.box(SH_X0, FLOOR2, SH_Z1 - wallT, SH_X1, EAVES, SH_Z1, P.wallSecondary, 'stone');

  // Stepped dark-basalt corner buttresses & violet-timber pilasters
  const corners = [
    [SH_X0 - 3, SH_Z0 - 3],
    [SH_X1 - 2, SH_Z0 - 3],
    [SH_X0 - 3, SH_Z1 - 2],
    [SH_X1 - 2, SH_Z1 - 2],
  ];
  for (const [cx, cz] of corners) {
    g.box(cx, 1, cz, cx + 5, sc(16), cz + 5, P.plinthDark, 'stone');
    g.box(cx, sc(17), cz, cx + 5, EAVES, cz + 5, P.timberViolet, 'timber');
  }
  // Silver-trimmed belt courses at FLOOR2 and EAVES
  for (const by of [FLOOR2 - 1, EAVES - 1]) {
    g.box(SH_X0 - 1, by, SH_Z0 - 1, SH_X1 + 1, by + 1, SH_Z0, P.plinthTrim, 'stone');
    g.box(SH_X0 - 1, by, SH_Z1, SH_X1 + 1, by + 1, SH_Z1 + 1, P.plinthTrim, 'stone');
    g.box(SH_X0 - 1, by, SH_Z0 - 1, SH_X0, by + 1, SH_Z1 + 1, P.plinthTrim, 'stone');
    g.box(SH_X1, by, SH_Z0 - 1, SH_X1 + 1, by + 1, SH_Z1 + 1, P.plinthTrim, 'stone');
  }
  for (const px of [sc(44), sc(60), sc(88), sc(104)]) {
    g.box(px, 1, SH_Z1, px + 2, EAVES, SH_Z1 + 1, P.timberViolet, 'timber');
    g.box(px, 1, SH_Z0 - 1, px + 2, EAVES, SH_Z0, P.timberViolet, 'timber');
  }

  // 2b. 6.25cm ArchitecturalRelief: molded plinths, stepped basalt piers & portal arch rings
  const front = wallFrame(g, 'front', SH_Z1);
  const rear = wallFrame(g, 'rear', SH_Z0);
  const left = wallFrame(g, 'left', SH_X0);
  const right = wallFrame(g, 'right', SH_X1);

  for (const [st, u0, u1] of [
    [front, SH_X0, SH_X1],
    [rear, SH_X0, SH_X1],
    [left, SH_Z0, SH_Z1],
    [right, SH_Z0, SH_Z1],
  ]) {
    st(u0, 1, 1, u1, sc(6), 1, P.plinthDark, 'stone');
    st(u0, sc(7), 1, u1, sc(7), 1, P.plinthTrim, 'stone');
    st(u0, FLOOR2 - 3, 1, u1, FLOOR2 - 2, 1, P.metalSilver, 'metal');
  }
  steppedPier(front, { center: SH_X0 + 6, base: 1, spring: FLOOR2 - 2, half: 3, stone: P.plinthMid, trim: P.plinthTrim });
  steppedPier(front, { center: SH_X1 - 6, base: 1, spring: FLOOR2 - 2, half: 3, stone: P.plinthMid, trim: P.plinthTrim });
  steppedPier(rear, { center: SH_X0 + 6, base: 1, spring: FLOOR2 - 2, half: 3, stone: P.plinthMid, trim: P.plinthTrim });
  steppedPier(rear, { center: SH_X1 - 6, base: 1, spring: FLOOR2 - 2, half: 3, stone: P.plinthMid, trim: P.plinthTrim });

  // 3. Floor 2 Silver-Trimmed Violet-Timber Loft Deck
  g.box(SH_X0 + 3, FLOOR2 - 1, SH_Z0 + 3, SH_X1 - 3, FLOOR2, SH_Z1 - 3, P.timberSilver, 'timber');
  for (let jz = SH_Z0 + sc(12); jz <= SH_Z1 - sc(12); jz += sc(14)) {
    g.box(SH_X0 + wallT, FLOOR2 - 4, jz, SH_X1 - wallT, FLOOR2 - 2, jz + 2, P.timberViolet, 'timber');
  }

  // 4. True Hollowed Portals + ArchitecturalRelief Arch Rings (ZERO blocking glass)
  // 4a. South Central Pointed-Arch Weaving Portal
  archRing(front, {
    center: MID,
    spring: sc(16),
    radius: sc(12),
    thickness: 3,
    depth: 3,
    stone: P.plinthTrim,
    joint: P.plinthDark,
    key: P.metalSilver,
  });
  g.clearBox(MID - sc(12), 1, SH_Z1 - 5, MID + sc(12), DOOR_H, SH_Z1 + 3);
  g.box(MID - sc(14), 1, SH_Z1 - 3, MID - sc(13), DOOR_H + 2, SH_Z1 + 1, P.plinthTrim, 'stone');
  g.box(MID + sc(13), 1, SH_Z1 - 3, MID + sc(14), DOOR_H + 2, SH_Z1 + 1, P.plinthTrim, 'stone');
  g.box(MID - sc(12), 0, SH_Z1 - 4, MID + sc(12), 0, SH_Z1 + 4, P.plinthTrim, 'stone');
  // Twin bioluminescent cyan fungal lanterns flanking the South portal
  g.box(MID - sc(17), sc(23), SH_Z1, MID - sc(17), sc(23), SH_Z1 + sc(3), P.metalSilver, 'metal');
  g.box(MID + sc(17), sc(23), SH_Z1, MID + sc(17), sc(23), SH_Z1 + sc(3), P.metalSilver, 'metal');
  buildFungalLantern(g, P, MID - sc(17), sc(20), SH_Z1 + sc(3), PALETTE.fungalGlow);
  buildFungalLantern(g, P, MID + sc(17), sc(20), SH_Z1 + sc(3), PALETTE.fungalGlow);

  // 4b. West Dyeing-Trough Service Doorway
  archRing(left, {
    center: sc(58),
    spring: sc(17),
    radius: sc(8),
    thickness: 2,
    depth: 2,
    stone: P.plinthTrim,
    joint: P.plinthDark,
    key: P.metalSilver,
  });
  g.clearBox(SH_X0 - 3, 1, sc(50), SH_X0 + 5, sc(25), sc(66));
  g.box(SH_X0 - 3, 0, sc(50), SH_X0 + 4, 0, sc(66), P.plinthTrim, 'stone');

  // 4c. East Silk-Stretching Courtyard Doorway
  archRing(right, {
    center: sc(78),
    spring: sc(17),
    radius: sc(8),
    thickness: 2,
    depth: 2,
    stone: P.plinthTrim,
    joint: P.plinthDark,
    key: P.metalSilver,
  });
  g.clearBox(SH_X1 - 5, 1, sc(70), SH_X1 + 3, sc(25), sc(86));
  g.box(SH_X1 - 4, 0, sc(70), SH_X1 + 3, 0, sc(86), P.plinthTrim, 'stone');

  // 5. Continuous Walkable Interior Basalt-and-Timber Staircase (1F -> 2F)
  const stZTop = ST_Z_START - FLOOR2 + 1;
  g.clearBox(ST_X0, 1, stZTop + 1, ST_X1, EAVES - 2, ST_Z_START + 2);
  for (let s = 0; s < FLOOR2; s++) {
    const sy = 1 + s;
    const sz = ST_Z_START - s;
    g.box(ST_X0, 1, sz, ST_X1, sy - 1, sz, P.plinthMid, 'stone');
    g.box(ST_X0, sy, sz, ST_X1, sy, sz, P.timberSilver, 'timber');
  }
  g.box(ST_X0 - 1, FLOOR2 + 1, stZTop, ST_X0 - 1, FLOOR2 + sc(9), stZTop + 1, P.timberViolet, 'timber');
  g.box(ST_X0 - 1, FLOOR2 + 1, sc(53), ST_X0 - 1, FLOOR2 + sc(9), sc(53) + 1, P.timberViolet, 'timber');
  g.box(ST_X0 - 1, FLOOR2 + 1, ST_Z_START + 3, ST_X0 - 1, FLOOR2 + sc(9), ST_Z_START + 4, P.timberViolet, 'timber');
  g.box(ST_X0 - 1, FLOOR2 + sc(8), stZTop, ST_X0 - 1, FLOOR2 + sc(9), ST_Z_START + 4, P.metalSilver, 'metal');
  g.box(ST_X0 - 1, FLOOR2 + sc(4), stZTop, ST_X0 - 1, FLOOR2 + sc(5), ST_Z_START + 4, P.timberViolet, 'timber');
  g.box(ST_X0 - 1, FLOOR2 + 1, ST_Z_START + 3, ST_X1, FLOOR2 + sc(9), ST_Z_START + 3, P.timberViolet, 'timber');
  g.box(ST_X0, FLOOR2 + 1, ST_Z_START + 3, ST_X1, FLOOR2 + sc(7), ST_Z_START + 3, P.metalSilver, 'metal');

  // 6. West Dry-Carved Basalt Silk-Dyeing Trough & East Exterior Silk-Stretching Frames
  g.box(sc(14), 1, sc(40), sc(23), sc(7), sc(72), P.plinthMid, 'stone');
  g.clearBox(sc(16), 2, sc(42), sc(21), sc(8), sc(70));
  g.box(sc(14), sc(8), sc(40), sc(23), sc(8), sc(41), P.plinthTrim, 'stone');
  g.box(sc(14), sc(8), sc(71), sc(23), sc(8), sc(72), P.plinthTrim, 'stone');
  g.box(sc(14), sc(8), sc(40), sc(15), sc(8), sc(72), P.plinthTrim, 'stone');
  g.box(sc(22), sc(8), sc(40), sc(23), sc(8), sc(72), P.plinthTrim, 'stone');
  // Silver-steel silk-rinsing drying bar spanning above trough
  g.box(sc(18), sc(8), sc(41), sc(19), sc(18), sc(41), P.metalSilver, 'metal');
  g.box(sc(18), sc(8), sc(71), sc(19), sc(18), sc(71), P.metalSilver, 'metal');
  g.box(sc(18), sc(17), sc(41), sc(19), sc(18), sc(71), P.metalSilver, 'metal');
  g.box(sc(18), sc(12), sc(48), sc(19), sc(16), sc(62), P.silkAmethyst, 'timber');

  // 6b. East exterior taut silk-stretching frames
  for (const fz of [sc(32), sc(50)]) {
    g.box(sc(128), 1, fz, sc(130), sc(20), fz + 2, P.timberViolet, 'timber');
    g.box(sc(128), 1, fz + sc(12), sc(130), sc(20), fz + sc(13), P.timberViolet, 'timber');
    g.box(sc(128), sc(3), fz + 1, sc(130), sc(4), fz + sc(12), P.metalSilver, 'metal');
    g.box(sc(128), sc(18), fz + 1, sc(130), sc(19), fz + sc(12), P.metalSilver, 'metal');
    g.box(sc(129), sc(5), fz + sc(2), sc(129), sc(17), fz + sc(11), (fz === sc(32)) ? P.silkWhite : P.silkSilver, 'timber');
  }

  // 7. Two-Tier Curved Amethyst Fungal-Cap Canopy Roof & Glowing Clerestory Band
  g.box(SH_X0 - sc(6), EAVES, SH_Z0 - sc(6), SH_X1 + sc(6), EAVES + 1, SH_Z1 + sc(6), P.roofGill, 'timber');
  g.clearBox(SH_X0 + wallT, EAVES, SH_Z0 + wallT, SH_X1 - wallT, EAVES + 1, SH_Z1 - wallT);
  const skirtSteps = sc(12);
  for (let step = 0; step <= skirtSteps; step++) {
    const ry = EAVES + 1 + step;
    const inset = Math.round((step / skirtSteps) * sc(16));
    const rx0 = SH_X0 - sc(6) + inset;
    const rx1 = SH_X1 + sc(6) - inset;
    const rz0 = SH_Z0 - sc(6) + inset;
    const rz1 = SH_Z1 + sc(6) - inset;
    const col = (step % 3 === 0) ? P.roofAlt : P.roofMain;
    const band = 6;
    g.box(rx0, ry, rz0, rx1, ry, Math.min(rz0 + band, rz1), col, 'timber');
    g.box(rx0, ry, Math.max(rz1 - band, rz0), rx1, ry, rz1, col, 'timber');
    g.box(rx0, ry, rz0, Math.min(rx0 + band, rx1), ry, rz1, col, 'timber');
    g.box(Math.max(rx1 - band, rx0), ry, rz0, rx1, ry, rz1, col, 'timber');
  }
  // 7b. Bioluminescent Clerestory Drum
  const CL_X0 = SH_X0 + sc(10);
  const CL_X1 = SH_X1 - sc(10);
  const CL_Z0 = SH_Z0 + sc(10);
  const CL_Z1 = SH_Z1 - sc(10);
  const clY0 = sc(77);
  const clY1 = sc(82);
  g.box(CL_X0, clY0, CL_Z0, CL_X1, clY1, CL_Z0 + 3, P.plinthMid, 'stone');
  g.box(CL_X0, clY0, CL_Z1 - 3, CL_X1, clY1, CL_Z1, P.plinthMid, 'stone');
  g.box(CL_X0, clY0, CL_Z0, CL_X0 + 3, clY1, CL_Z1, P.plinthMid, 'stone');
  g.box(CL_X1 - 3, clY0, CL_Z0, CL_X1, clY1, CL_Z1, P.plinthMid, 'stone');
  for (let cx = CL_X0 + sc(8); cx <= CL_X1 - sc(8); cx += sc(12)) {
    g.box(cx, clY0 + 2, CL_Z1, cx + sc(4), clY1 - 2, CL_Z1, PALETTE.fungalGlow, 'emissive_lamp');
    g.box(cx, clY0 + 2, CL_Z0, cx + sc(4), clY1 - 2, CL_Z0, PALETTE.violetGlow, 'emissive_lamp');
  }
  // 7c. Upper Amethyst Fungal-Cap Dome (clY1 + 1..CROWN)
  const domeY0 = clY1 + 1;
  const domeSteps = CROWN - domeY0;
  for (let step = 0; step <= domeSteps; step++) {
    const ry = domeY0 + step;
    const inset = Math.round((step / domeSteps) * sc(28));
    const rx0 = CL_X0 - sc(4) + inset;
    const rx1 = CL_X1 + sc(4) - inset;
    const rz0 = CL_Z0 - sc(4) + Math.min(inset, sc(20));
    const rz1 = CL_Z1 + sc(4) - Math.min(inset, sc(20));
    if (rx0 >= rx1 || rz0 >= rz1) break;
    const col = (step % 2 === 0) ? P.roofAlt : P.roofMain;
    const band = 7;
    if (step >= domeSteps - 3) {
      g.box(rx0, ry, rz0, rx1, ry, rz1, col, 'timber');
    } else {
      g.box(rx0, ry, rz0, rx1, ry, Math.min(rz0 + band, rz1), col, 'timber');
      g.box(rx0, ry, Math.max(rz1 - band, rz0), rx1, ry, rz1, col, 'timber');
      g.box(rx0, ry, rz0, Math.min(rx0 + band, rx1), ry, rz1, col, 'timber');
      g.box(Math.max(rx1 - band, rx0), ry, rz0, rx1, ry, rz1, col, 'timber');
    }
  }
  // Sculpted Silver-Steel Web-Spire Finial crowning the dome
  g.box(MID - 3, CROWN, MID_Z - 3, MID + 3, CROWN + 3, MID_Z + 3, P.metalSilver, 'metal');
  g.box(MID - 1, CROWN + 4, MID_Z - 1, MID + 1, CROWN + sc(6), MID_Z + 1, P.metalSilver, 'metal');
  g.box(MID, CROWN + sc(7), MID_Z, MID, SPIRE_TOP, MID_Z, P.metalSilver, 'metal');
  g.set(MID, CROWN + sc(6), MID_Z, PALETTE.fungalGlow, 'emissive_lamp');

  // 8. Interior 1F & 2F Silk Atelier Furnishings & Two Named Movable Submeshes
  g.box(sc(48), 1, sc(36), sc(51), sc(26), sc(40), P.timberViolet, 'timber');
  g.box(sc(73), 1, sc(36), sc(76), sc(26), sc(40), P.timberViolet, 'timber');
  g.box(sc(48), sc(25), sc(36), sc(76), sc(27), sc(40), P.timberViolet, 'timber');
  g.box(sc(51), sc(5), sc(38), sc(73), sc(7), sc(38), P.metalSilver, 'metal');
  for (let wx = sc(53); wx <= sc(71); wx += sc(3)) {
    g.box(wx, sc(8), sc(38), wx, sc(24), sc(38), P.silkWhite, 'timber');
  }
  g.box(sc(52), sc(8), sc(38), sc(72), sc(16), sc(38), P.silkAmethyst, 'timber');
  // Named movable submesh #1: `silk_loom_shuttle`
  g.box(sc(61), sc(18), sc(38), sc(63), sc(25), sc(38), P.metalSilver, LOOM_SHUTTLE_KEY);
  g.box(sc(55), sc(17), sc(37), sc(69), sc(19), sc(39), P.metalSilver, LOOM_SHUTTLE_KEY);
  g.box(sc(58), sc(18), sc(37), sc(66), sc(19), sc(39), PALETTE.violetGlow, LOOM_SHUTTLE_KEY);

  // 8b. 1F Silk-Brocade Inspection Counter & Bioluminescent Task Lantern
  g.box(sc(34), 1, sc(62), sc(54), sc(8), sc(67), P.timberViolet, 'timber');
  g.box(sc(33), sc(9), sc(61), sc(55), sc(9), sc(68), P.timberSilver, 'timber');
  g.box(sc(38), sc(10), sc(63), sc(46), sc(11), sc(66), P.silkAmethyst, 'timber');
  buildFungalLantern(g, P, sc(51), sc(10), sc(64), PALETTE.fungalGlow);

  // 8c. 2F Silk-Winding & Drying Loft Gallery + Rotating Spool Spinner
  g.box(sc(61), FLOOR2 + 1, sc(53), sc(67), FLOOR2 + sc(5), sc(59), P.timberViolet, 'timber');
  g.box(sc(63), FLOOR2 + sc(5), sc(55), sc(65), FLOOR2 + sc(12), sc(57), P.metalSilver, SPOOL_SPINNER_KEY);
  g.box(sc(59), FLOOR2 + sc(8), sc(55), sc(69), FLOOR2 + sc(10), sc(57), P.metalSilver, SPOOL_SPINNER_KEY);
  g.box(sc(63), FLOOR2 + sc(8), sc(51), sc(65), FLOOR2 + sc(10), sc(61), P.metalSilver, SPOOL_SPINNER_KEY);
  g.box(sc(60), FLOOR2 + sc(9), sc(56), sc(68), FLOOR2 + sc(9), sc(56), P.silkWhite, SPOOL_SPINNER_KEY);
  g.box(sc(64), FLOOR2 + sc(9), sc(52), sc(64), FLOOR2 + sc(9), sc(60), P.silkAmethyst, SPOOL_SPINNER_KEY);

  // 8d. 2F Silk Bolt Storage Chest & Silk Drying Rack
  g.box(sc(40), FLOOR2 + 1, sc(26), sc(52), FLOOR2 + sc(7), sc(32), P.timberViolet, 'timber');
  g.box(sc(40), FLOOR2 + sc(7), sc(26), sc(52), FLOOR2 + sc(8), sc(32), P.metalSilver, 'metal');
  g.box(sc(45), FLOOR2 + sc(4), sc(32), sc(47), FLOOR2 + sc(6), sc(32), PALETTE.fungalGlow, 'emissive_lamp');
  g.box(sc(62), FLOOR2 + 1, sc(26), sc(64), FLOOR2 + sc(16), sc(28), P.timberViolet, 'timber');
  g.box(sc(88), FLOOR2 + 1, sc(26), sc(90), FLOOR2 + sc(16), sc(28), P.timberViolet, 'timber');
  g.box(sc(62), FLOOR2 + sc(15), sc(26), sc(90), FLOOR2 + sc(16), sc(28), P.metalSilver, 'metal');
  g.box(sc(68), FLOOR2 + sc(6), sc(27), sc(74), FLOOR2 + sc(14), sc(27), P.silkWhite, 'timber');
  g.box(sc(78), FLOOR2 + sc(6), sc(27), sc(84), FLOOR2 + sc(14), sc(27), P.silkAmethyst, 'timber');
  buildFungalLantern(g, P, sc(35), FLOOR2 + 1, sc(28), PALETTE.violetGlow);

  // 9. Cool Cyan & Bioluminescent Violet Mullioned Windows (8 windows)
  const wHW = sc(5);
  const wH = sc(11);
  buildDrowWindow(g, P, 'south', SH_Z1, sc(44), sc(12), wHW, wH, glassPanes, PALETTE.windowCyan);
  buildDrowWindow(g, P, 'south', SH_Z1, sc(104), sc(12), wHW, wH, glassPanes, PALETTE.windowCyan);
  buildDrowWindow(g, P, 'south', SH_Z1, sc(44), FLOOR2 + sc(10), wHW, wH, glassPanes, PALETTE.violetGlow);
  buildDrowWindow(g, P, 'south', SH_Z1, sc(74), FLOOR2 + sc(10), wHW, wH, glassPanes, PALETTE.windowCyan);
  buildDrowWindow(g, P, 'south', SH_Z1, sc(104), FLOOR2 + sc(10), wHW, wH, glassPanes, PALETTE.violetGlow);
  buildDrowWindow(g, P, 'north', SH_Z0, sc(48), FLOOR2 + sc(10), wHW, wH, glassPanes, PALETTE.windowCyan);
  buildDrowWindow(g, P, 'north', SH_Z0, sc(86), FLOOR2 + sc(10), wHW, wH, glassPanes, PALETTE.violetGlow);
  buildDrowWindow(g, P, 'west', SH_X0, sc(74), FLOOR2 + sc(10), wHW, wH, glassPanes, PALETTE.windowCyan);

  // 9b. Light Rear (North) Wall Articulation: central basalt buttress, blind lancet vent & sconces
  const rearMidX = MID;
  g.box(rearMidX - 2, 1, SH_Z0 - 2, rearMidX + 2, FLOOR2 - 1, SH_Z0, P.plinthMid, 'stone');
  g.box(rearMidX - 1, FLOOR2, SH_Z0 - 1, rearMidX + 1, EAVES - 2, SH_Z0, P.timberViolet, 'timber');
  g.box(rearMidX - 3, sc(16), SH_Z0 - 2, rearMidX + 3, sc(17), SH_Z0, P.plinthTrim, 'stone');
  // Recessed stone-framed blind lancet niches on lower north wall
  for (const nx of [sc(52), sc(94)]) {
    g.box(nx - 4, sc(8), SH_Z0 - 1, nx + 4, sc(22), SH_Z0, P.plinthDark, 'stone');
    g.box(nx - 5, sc(7), SH_Z0 - 2, nx + 5, sc(8), SH_Z0, P.plinthTrim, 'stone');
    g.box(nx - 2, sc(10), SH_Z0 - 1, nx + 2, sc(19), SH_Z0 - 1, P.wallSecondary, 'stone');
    g.box(nx, sc(12), SH_Z0 - 1, nx, sc(17), SH_Z0 - 1, P.ironDark, 'metal');
  }
  // Subtle lower silver-rimmed fungal sconces flanking central rear buttress (with wall bracket arms)
  g.box(rearMidX - sc(6), sc(18) + 3, SH_Z0 - sc(2), rearMidX - sc(6), sc(18) + 3, SH_Z0, P.metalSilver, 'metal');
  g.box(rearMidX + sc(6), sc(18) + 3, SH_Z0 - sc(2), rearMidX + sc(6), sc(18) + 3, SH_Z0, P.metalSilver, 'metal');
  buildFungalLantern(g, P, rearMidX - sc(6), sc(18), SH_Z0 - sc(2), PALETTE.fungalGlow);
  buildFungalLantern(g, P, rearMidX + sc(6), sc(18), SH_Z0 - sc(2), PALETTE.violetGlow);

  // 10. Woven Cave-Silk Banners with Silver Trim, Fringe & Geometric Emblem (replacing flat solid quads)
  function buildWovenSilkBanner(cx, cz, yTop, facing, bodyPaint, trimPaint, emblemColor, fringePaint) {
    const hw = 4; // 9 voxels wide (~0.56m)
    const len = 18; // 18 voxels tall (~1.12m)
    const yBot = yTop - len;
    const isNS = facing === 'south' || facing === 'north';
    const setUV = (u, y, d, col, mat) => {
      if (isNS) {
        g.set(cx + u, y, cz + (facing === 'south' ? d : -d), col, mat);
      } else {
        g.set(cx + (facing === 'east' ? d : -d), y, cz + u, col, mat);
      }
    };
    // Ornate silver suspension rod & scrolled end finials
    for (let u = -hw - 1; u <= hw + 1; u += 1) {
      setUV(u, yTop, 0, P.metalSilver, 'metal');
      if (u === -hw - 1 || u === hw + 1) setUV(u, yTop - 1, 0, P.metalSilver, 'metal');
    }
    // Mount bracket connecting banner rod into wall
    for (const u of [-hw + 1, hw - 1]) {
      setUV(u, yTop, -1, P.ironDark, 'metal');
      setUV(u, yTop, -2, P.ironDark, 'metal');
    }
    // Main silk cloth body with vertical pleat shading, silver border trim & woven diamond/web emblem
    const midY = Math.round((yTop - 1 + yBot + 4) * 0.5);
    for (let y = yBot + 3; y <= yTop - 1; y += 1) {
      for (let u = -hw; u <= hw; u += 1) {
        const isBorder = Math.abs(u) === hw || y === yTop - 1 || y === yBot + 3;
        const isInnerLine = Math.abs(u) === hw - 1 && (y % 2 === 0);
        const du = Math.abs(u);
        const dy = Math.abs(y - midY);
        const isDiamondOuter = du + Math.floor(dy * 0.85) === 3;
        const isDiamondCore = du <= 1 && dy <= 1 && (du === 0 || dy === 0);
        const isWebCross = (du === 0 && dy <= 4) || (dy === 0 && du <= 2);
        const pleatOut = (Math.abs(u) % 2 === 0 && !isBorder) ? 1 : 0;

        let col = bodyPaint;
        let mat = 'silk';
        if (isBorder) {
          col = trimPaint;
          mat = 'metal';
        } else if (isDiamondCore || isDiamondOuter) {
          col = emblemColor;
          mat = 'silk';
        } else if (isWebCross || isInnerLine) {
          col = trimPaint;
          mat = 'silk';
        }
        setUV(u, y, pleatOut, col, mat);
        // Back thickness so banner reads cleanly from oblique angles
        setUV(u, y, 0, isBorder ? trimPaint : bodyPaint, isBorder ? 'metal' : 'silk');
      }
    }
    // Stepped tasseled fringe hem along the bottom
    for (let u = -hw; u <= hw; u += 1) {
      const drop = (Math.abs(u) % 2 === 0) ? 3 : 2;
      for (let k = 1; k <= drop; k += 1) {
        const fy = yBot + 3 - k;
        const fCol = (k === drop && Math.abs(u) % 2 === 0) ? P.metalSilver : fringePaint;
        setUV(u, fy, 0, fCol, k === drop ? 'metal' : 'silk');
      }
    }
  }

  // Front (South) upper facade banners: lavender (left) & pale grey (right)
  buildWovenSilkBanner(sc(34), SH_Z1 + sc(2), sc(58), 'south', P.silkAmethyst, P.metalSilver, PALETTE.silkWhite, P.timberViolet);
  buildWovenSilkBanner(sc(114), SH_Z1 + sc(2), sc(58), 'south', P.silkSilver, P.metalSilver, PALETTE.silkViolet, P.timberSilver);
  // Side upper banners matching the woven motif
  buildWovenSilkBanner(SH_X1 + sc(2), sc(42), sc(58), 'east', P.silkAmethyst, P.metalSilver, PALETTE.silkWhite, P.timberViolet);
  buildWovenSilkBanner(SH_X0 - sc(2), sc(42), sc(58), 'west', P.silkSilver, P.metalSilver, PALETTE.silkViolet, P.timberSilver);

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

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0,3.375]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[12.625,10.625,8.75],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"hall","x":0,"z":0,"hx":5.05,"hz":3.5,"floorY":0,"ceiling":9.0313}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export const fluidContainers = Object.freeze([{"id":"c7_homeb_drow_silk_weaving_shed_basin","closedShell":true,"initialMass":0,"capacityL":240,"spillRimY":0.75,"allowedKinds":["water"],"ports":[{"id":"c7_homeb_drow_silk_weaving_shed_basin_open_top","kind":"open_top","localPos":{"x":0,"y":0.75,"z":0},"normal":{"x":0,"y":1,"z":0},"radiusM":0.65}]}]);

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
    if (!Array.isArray(handle.fluidContainers) || !handle.fluidContainers.length) handle.fluidContainers = fluidContainers;
  }
  return handle;
}
export const buildVisual = build;
