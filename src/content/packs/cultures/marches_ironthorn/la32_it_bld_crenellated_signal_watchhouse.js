/**
 * c3_it_bld_crenellated_signal_watchhouse - 霜脊黑花岗岩烽火边防哨楼 (Frostspine Black-Granite Crenellated Signal Watchhouse)
 * LA32 Seat 2 standalone mastercraft module (pure-local, zero-conflict).
 *
 * Architectural highlights:
 * - Deep grounded Frostspine black-granite foundation plinth (minY = -1.0m) with battered rampart skirt
 * - Two-story black-granite & obsidian ashlar garrison watchhouse reinforced with riveted black-iron corner
 *   straps, stepped bastion buttresses on all 4 facades, overhanging smoked-larch 2F arrow-gallery hoardings,
 *   and a steep snow-shedding slate pitched roof with ironthorn ridge spikes
 * - Corbelled south portcullis gatehouse porch (2.0m x 2.875m clear entry) with iron portcullis teeth,
 *   draft-baffle foyer screen, and walkable smoked-larch staircase to the 2F officer watch gallery
 * - Towering northeast chamfered crenellated signal beacon turret crowned with ironthorn sawtooth merlons,
 *   a giant forged-iron pine-resin signal beacon brazier (unobstructed sky flue registered in hearths),
 *   and a timber alarm-bell gantry (motion specs in kineticMetadata; kineticParts strictly empty)
 * - Northwest garrison warming hearth with true continuous hollow vertical granite chimney flue
 * - Southeast fortified supply yard with dry-carved black-granite fire-quench cistern & horse trough
 *   (strictly zero baked water voxels; registered in spec.waterBasin and interiorMeta.waterBasins)
 * - 4 Ironthorn slate-wool and crimson-trimmed watch banners (clothParts strictly pin: 'top' or 'left')
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
// Semantic material surface alignment: docs/architecture_research/semantic_material_table.json
const GRANITE_PAINT = paint('ashlar', 0x4e5561);
const SLATE_PAINT = paint('tile', 0x3f4854);
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

const VS = 1 / 16;
const GRADE = 16;
const ORIGIN_Y = -1.0;
const GROUND_Y = 16;

const W = 192;
const H = 204;
const D = 160;

const CX = 96;
const CZ = 80;

const DECK_Y = 22;
const F2_FLOOR_Y = 74;
const KEEP_EAVES_Y = 118;

// Main 2-Story Garrison Watchhouse Keep (X: 20..136, Z: 24..136)
const KP_X0 = 20;
const KP_X1 = 136;
const KP_Z0 = 24;
const KP_Z1 = 136;
const KP_CX = 78;

// Northeast Crenellated Signal Beacon Turret (X: 128..174, Z: 18..76, crown deck Y = 166)
const TR_X0 = 128;
const TR_X1 = 174;
const TR_Z0 = 18;
const TR_Z1 = 76;
const TR_CX = 151;
const TR_CZ = 47;
const TR_DECK_Y = 166;

// Southeast Fortified Quench-Cistern & Supply Yard (X: 136..174, Z: 76..136)
const YD_X1 = 174;
const YD_Z1 = 136;
const YD_WALL_Y = 58;

// Dry-Carved Black-Granite Fire-Quench Cistern & Horse Trough (strictly zero baked water voxels)
const BASIN_X0 = 144;
const BASIN_X1 = 166;
const BASIN_Z0 = 92;
const BASIN_Z1 = 116;
const BASIN_FLOOR_Y = 23;
const BASIN_RIM_Y = 32;

// Northwest Garrison Warming Hearth & Continuous Hollow Vertical Stone Chimney
const CHIM_X0 = 34;
const CHIM_X1 = 50;
const CHIM_Z0 = 16;
const CHIM_Z1 = 32;
const CHIM_TOP_Y = 178;
const FLUE_X0 = 39;
const FLUE_X1 = 45;
const FLUE_Z0 = 21;
const FLUE_Z1 = 27;

// Turret Crown Pine-Resin Signal Beacon Brazier
const BEACON_X0 = 144;
const BEACON_X1 = 158;
const BEACON_Z0 = 40;
const BEACON_Z1 = 54;
const BEACON_BASE_Y = 167;
const BEACON_TOP_Y = 186;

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
  id: 'ironthorn_watchhouse_quench_cistern',
  kind: 'fortified_fire_quench_cistern_and_trough',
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
    x: toWorldX(155),
    y: toWorldY(36),
    z: toWorldZ(BASIN_Z0 + 2),
    source: 'roof_snowmelt_iron_downspout',
  }),
  outlet: Object.freeze({
    x: toWorldX(BASIN_X1 - 2),
    y: toWorldY(BASIN_FLOOR_Y + 1),
    z: toWorldZ(104),
    target: 'southeast_bastion_stone_drain',
  }),
});

const GUARDROOM_HEARTH_SPEC = Object.freeze({
  id: 'watchhouse_guardroom_hearth',
  roomId: 'garrison_guardroom_1f',
  kind: 'granite_garrison_warming_hearth',
  firebox: Object.freeze({
    x: toWorldX(42),
    y: toWorldY(DECK_Y + 4),
    z: toWorldZ(28),
    minX: toWorldX(36),
    maxX: toWorldX(48),
    minY: toWorldY(DECK_Y + 1),
    maxY: toWorldY(DECK_Y + 16),
    minZ: toWorldZ(21),
    maxZ: toWorldZ(34),
  }),
  flue: Object.freeze({
    continuousHollow: true,
    minX: toWorldX(FLUE_X0),
    maxX: toWorldX(FLUE_X1),
    minZ: toWorldZ(FLUE_Z0),
    maxZ: toWorldZ(FLUE_Z1),
    bottomY: toWorldY(DECK_Y + 6),
    topY: toWorldY(CHIM_TOP_Y + 1),
  }),
  chimneyCapY: toWorldY(CHIM_TOP_Y),
});

const SIGNAL_BEACON_HEARTH_SPEC = Object.freeze({
  id: 'turret_crown_signal_beacon_brazier',
  roomId: 'beacon_turret_crown_deck',
  kind: 'forged_iron_pine_resin_signal_brazier',
  firebox: Object.freeze({
    x: toWorldX(TR_CX),
    y: toWorldY(BEACON_BASE_Y + 8),
    z: toWorldZ(TR_CZ),
    minX: toWorldX(BEACON_X0),
    maxX: toWorldX(BEACON_X1),
    minY: toWorldY(BEACON_BASE_Y + 4),
    maxY: toWorldY(BEACON_TOP_Y),
    minZ: toWorldZ(BEACON_Z0),
    maxZ: toWorldZ(BEACON_Z1),
  }),
  flue: Object.freeze({
    continuousHollow: true,
    openSkyVent: true,
    minX: toWorldX(BEACON_X0 + 2),
    maxX: toWorldX(BEACON_X1 - 2),
    minZ: toWorldZ(BEACON_Z0 + 2),
    maxZ: toWorldZ(BEACON_Z1 - 2),
    bottomY: toWorldY(BEACON_BASE_Y + 8),
    topY: toWorldY(H - 1),
  }),
  chimneyCapY: toWorldY(BEACON_TOP_Y),
});

export const entryId = 'c3_it_bld_crenellated_signal_watchhouse';

export const spec = Object.freeze({
  id: entryId,
  name: '霜脊黑花岗岩烽火边防哨楼',
  nameEn: 'Frostspine Black-Granite Crenellated Signal Watchhouse',
  buildingRole: 'frontier_signal_watchhouse',
  polityId: 'marches_ironthorn',
  lore: '修筑于霜脊山隘迎风崖口的双层棱堡式烽火哨楼，墙体采用抗冻裂黑花岗岩错缝叠砌并配黑铁铆带加固，东北角塔顶端铁棘锯齿雉堞垛口内设昼夜不熄的松脂铁烽火盆。',
  voxelSizeMeters: VS,
  grade: GRADE,
  stories: 2,
  storyHeightsMeters: Object.freeze([3.25, 2.75]),
  doorClearWidthM: 2.0,
  doorClearHeightM: 2.875,
  footprintMeters: Object.freeze({ width: 10.5, depth: 8.5 }),
  waterBasin: WATER_BASIN_SPEC,
  palette: Object.freeze({
    blackGranite: 0x2d3138,
    granitePrimary: 0x4e5561,
    graniteSecondary: 0x3d434d,
    obsidianQuoin: 0x23272e,
    slateRoof: 0x3f4854,
    slateRoofDark: 0x2f3640,
    smokedLarch: 0x5e412c,
    deepLarch: 0x362417,
    forgedSteel: 0x64748b,
    brassRivet: 0xc9973e,
    slateWool: 0x2c3747,
    crimsonTrim: 0x882020,
    beaconEmber: 0xff621a,
    lanternGlow: 0xffa33e,
  }),
});

export const facadePlan = Object.freeze({
  a: KP_X0,
  b: YD_X1,
  c: TR_Z0,
  d: KP_Z1,
  grade: GRADE,
  plate: KEEP_EAVES_Y,
  style: 'ironthorn_frostspine_granite_crenellated_watchhouse',
  primaryEntrance: 'south',
  facades: Object.freeze({
    south: Object.freeze({
      features: Object.freeze([
        'corbelled_portcullis_gatehouse_porch_with_iron_teeth',
        'riveted_black_iron_corner_straps_and_stepped_buttresses',
        'southeast_crenellated_quench_yard_wall_and_lanterns',
        'slate_wool_and_crimson_ironthorn_watch_banners',
      ]),
    }),
    north: Object.freeze({
      features: Object.freeze([
        'northwest_granite_warming_chimney_with_hollow_flue',
        'northeast_crenellated_signal_beacon_turret_and_brazier',
        'overhanging_smoked_larch_2f_arrow_gallery_hoarding',
        'stepped_bastion_buttresses_and_mullioned_embrasures',
      ]),
    }),
    west: Object.freeze({
      features: Object.freeze([
        'two_story_bastion_gable_with_steep_snow_slate_roof',
        'cantilevered_smoked_larch_timber_arrow_gallery',
        'stepped_black_granite_buttresses_and_iron_straps',
        'recessed_mullioned_watch_windows_and_plinth',
      ]),
    }),
    east: Object.freeze({
      features: Object.freeze([
        'towering_northeast_chamfered_beacon_turret_with_ironthorn_merlons',
        'giant_forged_iron_pine_resin_signal_brazier_and_alarm_bell_gantry',
        'southeast_crenellated_curtain_wall_and_supply_yard_cistern',
        'stepped_granite_buttresses_and_arrow_slit_glazing',
      ]),
    }),
  }),
});

export const interiorMeta = Object.freeze({
  walkable: true,
  stories: 2,
  storyHeightsMeters: Object.freeze([3.25, 2.75]),
  plan: Object.freeze({
    entryDoor: Object.freeze({
      face: 'south',
      centerX: toWorldX(KP_CX),
      floorY: toWorldY(DECK_Y),
      clearWidthM: 2.0,
      clearHeightM: 2.875,
    }),
    staircase: Object.freeze({
      fromFloor: 1,
      toFloor: 2,
      minX: toWorldX(26),
      maxX: toWorldX(40),
      minZ: toWorldZ(38),
      maxZ: toWorldZ(86),
      riseMeters: 3.25,
    }),
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'garrison_guardroom_1f',
      name: '一楼边防值班大厅与火塘',
      floor: 1,
      floorY: toWorldY(DECK_Y),
      ceilingY: toWorldY(F2_FLOOR_Y),
      bounds: Object.freeze({
        minX: toWorldX(KP_X0 + 5),
        maxX: toWorldX(KP_X1 - 5),
        minY: toWorldY(DECK_Y),
        maxY: toWorldY(F2_FLOOR_Y),
        minZ: toWorldZ(KP_Z0 + 5),
        maxZ: toWorldZ(KP_Z1 - 5),
      }),
      features: Object.freeze([
        'draft_baffle_larch_windbreak_screen',
        'granite_warming_hearth_with_hollow_flue',
        'heavy_oak_garrison_map_table',
        'smoked_larch_staircase_to_2f',
      ]),
    }),
    Object.freeze({
      id: 'officer_watch_gallery_2f',
      name: '二楼箭楼巡视廊与哨官室',
      floor: 2,
      floorY: toWorldY(F2_FLOOR_Y + 2),
      ceilingY: toWorldY(KEEP_EAVES_Y),
      bounds: Object.freeze({
        minX: toWorldX(KP_X0 + 5),
        maxX: toWorldX(KP_X1 - 5),
        minY: toWorldY(F2_FLOOR_Y + 2),
        maxY: toWorldY(KEEP_EAVES_Y),
        minZ: toWorldZ(KP_Z0 + 5),
        maxZ: toWorldZ(KP_Z1 - 5),
      }),
      features: Object.freeze([
        'cantilevered_arrow_gallery_hoarding',
        'mullioned_frostspine_watch_windows',
        'turret_passage_portal',
      ]),
    }),
    Object.freeze({
      id: 'beacon_turret_crown_deck',
      name: '东北烽火角塔顶层雉堞平台',
      floor: 3,
      floorY: toWorldY(TR_DECK_Y),
      ceilingY: toWorldY(H - 2),
      bounds: Object.freeze({
        minX: toWorldX(TR_X0 + 4),
        maxX: toWorldX(TR_X1 - 4),
        minY: toWorldY(TR_DECK_Y),
        maxY: toWorldY(H - 2),
        minZ: toWorldZ(TR_Z0 + 4),
        maxZ: toWorldZ(TR_Z1 - 4),
      }),
      features: Object.freeze([
        'ironthorn_sawtooth_crenellations',
        'giant_forged_iron_signal_beacon_brazier',
        'alarm_bell_timber_gantry',
      ]),
    }),
    Object.freeze({
      id: 'southeast_quench_supply_yard',
      name: '东南灭火蓄水与马饮石槽小院',
      floor: 1,
      floorY: toWorldY(DECK_Y),
      ceilingY: toWorldY(YD_WALL_Y),
      bounds: Object.freeze({
        minX: toWorldX(KP_X1),
        maxX: toWorldX(YD_X1 - 4),
        minY: toWorldY(DECK_Y),
        maxY: toWorldY(YD_WALL_Y),
        minZ: toWorldZ(TR_Z1),
        maxZ: toWorldZ(YD_Z1 - 4),
      }),
      features: Object.freeze([
        'dry_carved_fire_quench_cistern_and_trough',
        'pine_resin_barrel_rack',
        'crenellated_curtain_wall',
      ]),
    }),
  ]),
  waterBasins: Object.freeze([WATER_BASIN_SPEC]),
  facilities: Object.freeze({
    hearths: Object.freeze([GUARDROOM_HEARTH_SPEC, SIGNAL_BEACON_HEARTH_SPEC]),
  }),
});

function setBox(g, x0, y0, z0, x1, y1, z1, color, mat) {
  const xa = Math.max(0, Math.min(W - 1, Math.round(x0)));
  const xb = Math.max(0, Math.min(W - 1, Math.round(x1)));
  const ya = Math.max(0, Math.min(H - 1, Math.round(y0)));
  const yb = Math.max(0, Math.min(H - 1, Math.round(y1)));
  const za = Math.max(0, Math.min(D - 1, Math.round(z0)));
  const zb = Math.max(0, Math.min(D - 1, Math.round(z1)));
  for (let y = ya; y <= yb; y++) {
    for (let z = za; z <= zb; z++) {
      for (let x = xa; x <= xb; x++) {
        g.set(x, y, z, color, mat);
      }
    }
  }
}

function clearBox(g, x0, y0, z0, x1, y1, z1) {
  const xa = Math.max(0, Math.min(W - 1, Math.round(x0)));
  const xb = Math.max(0, Math.min(W - 1, Math.round(x1)));
  const ya = Math.max(0, Math.min(H - 1, Math.round(y0)));
  const yb = Math.max(0, Math.min(H - 1, Math.round(y1)));
  const za = Math.max(0, Math.min(D - 1, Math.round(z0)));
  const zb = Math.max(0, Math.min(D - 1, Math.round(z1)));
  for (let y = ya; y <= yb; y++) {
    for (let z = za; z <= zb; z++) {
      for (let x = xa; x <= xb; x++) {
        g.clear(x, y, z);
      }
    }
  }
}

function pickGranite(x, y, z, coarse) {
  if (coarse) return 0x4e5561;
  return GRANITE_PAINT(x, y, z);
}

function setBandedGranite(g, x0, y0, z0, x1, y1, z1, coarse) {
  const xa = Math.max(0, Math.min(W - 1, Math.round(x0)));
  const xb = Math.max(0, Math.min(W - 1, Math.round(x1)));
  const ya = Math.max(0, Math.min(H - 1, Math.round(y0)));
  const yb = Math.max(0, Math.min(H - 1, Math.round(y1)));
  const za = Math.max(0, Math.min(D - 1, Math.round(z0)));
  const zb = Math.max(0, Math.min(D - 1, Math.round(z1)));
  for (let y = ya; y <= yb; y++) {
    for (let z = za; z <= zb; z++) {
      for (let x = xa; x <= xb; x++) {
        g.set(x, y, z, pickGranite(x, y, z, coarse), undefined);
      }
    }
  }
}

function pickSlate(y, coarse) {
  if (coarse) return 0x3f4854;
  return SLATE_PAINT(0, y, 0);
}

function addWatchWindow(g, face, plane, uCenter, yBot, w, h, coarse, glassPanes) {
  const half = Math.floor(w / 2);
  const u0 = uCenter - half;
  const u1 = uCenter + half;
  const yTop = yBot + h;
  const wallDepth = 6;

  if (face === 'front') {
    clearBox(g, u0, yBot, plane - wallDepth, u1, yTop, plane + 1);
    setBox(g, u0 - 2, yBot - 2, plane - 1, u1 + 2, yBot - 1, plane + 2, 0x23272e, undefined);
    setBox(g, u0 - 2, yTop + 1, plane - 1, u1 + 2, yTop + 2, plane + 2, 0x23272e, undefined);
    setBox(g, u0 - 2, yBot, plane, u0 - 1, yTop, plane + 1, 0x23272e, 'metal');
    setBox(g, u1 + 1, yBot, plane, u1 + 2, yTop, plane + 1, 0x23272e, 'metal');
    if (!coarse) {
      setBox(g, uCenter, yBot, plane - 1, uCenter, yTop, plane, 0x23272e, 'metal');
      setBox(g, u0, yBot + Math.floor(h / 2), plane - 1, u1, yBot + Math.floor(h / 2), plane, 0x23272e, 'metal');
    }
  } else if (face === 'rear') {
    clearBox(g, u0, yBot, plane - 1, u1, yTop, plane + wallDepth);
    setBox(g, u0 - 2, yBot - 2, plane - 2, u1 + 2, yBot - 1, plane + 1, 0x23272e, undefined);
    setBox(g, u0 - 2, yTop + 1, plane - 2, u1 + 2, yTop + 2, plane + 1, 0x23272e, undefined);
    setBox(g, u0 - 2, yBot, plane - 1, u0 - 1, yTop, plane, 0x23272e, 'metal');
    setBox(g, u1 + 1, yBot, plane - 1, u1 + 2, yTop, plane, 0x23272e, 'metal');
    if (!coarse) {
      setBox(g, uCenter, yBot, plane, uCenter, yTop, plane + 1, 0x23272e, 'metal');
      setBox(g, u0, yBot + Math.floor(h / 2), plane, u1, yBot + Math.floor(h / 2), plane + 1, 0x23272e, 'metal');
    }
  } else if (face === 'left') {
    clearBox(g, plane - 1, yBot, u0, plane + wallDepth, yTop, u1);
    setBox(g, plane - 2, yBot - 2, u0 - 2, plane + 1, yBot - 1, u1 + 2, 0x23272e, undefined);
    setBox(g, plane - 2, yTop + 1, u0 - 2, plane + 1, yTop + 2, u1 + 2, 0x23272e, undefined);
    setBox(g, plane - 1, yBot, u0 - 2, plane, yTop, u0 - 1, 0x23272e, 'metal');
    setBox(g, plane - 1, yBot, u1 + 1, plane, yTop, u1 + 2, 0x23272e, 'metal');
    if (!coarse) {
      setBox(g, plane, yBot, uCenter, plane + 1, yTop, uCenter, 0x23272e, 'metal');
      setBox(g, plane, yBot + Math.floor(h / 2), u0, plane + 1, yBot + Math.floor(h / 2), u1, 0x23272e, 'metal');
    }
  } else if (face === 'right') {
    clearBox(g, plane - wallDepth, yBot, u0, plane + 1, yTop, u1);
    setBox(g, plane - 1, yBot - 2, u0 - 2, plane + 2, yBot - 1, u1 + 2, 0x23272e, undefined);
    setBox(g, plane - 1, yTop + 1, u0 - 2, plane + 2, yTop + 2, u1 + 2, 0x23272e, undefined);
    setBox(g, plane, yBot, u0 - 2, plane + 1, yTop, u0 - 1, 0x23272e, 'metal');
    setBox(g, plane, yBot, u1 + 1, plane + 1, yTop, u1 + 2, 0x23272e, 'metal');
    if (!coarse) {
      setBox(g, plane - 1, yBot, uCenter, plane, yTop, uCenter, 0x23272e, 'metal');
      setBox(g, plane - 1, yBot + Math.floor(h / 2), u0, plane, yBot + Math.floor(h / 2), u1, 0x23272e, 'metal');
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
      tint: 0xd8a866,
    });
  } else if (face === 'rear') {
    glassPanes.push({
      position: [toWorldX(uCenter), cy, toWorldZ(plane + 1.5)],
      rotation: [0, Math.PI, 0],
      size: [paneW, paneH],
      tint: 0xd8a866,
    });
  } else if (face === 'right') {
    glassPanes.push({
      position: [toWorldX(plane - 1.5), cy, toWorldZ(uCenter)],
      rotation: [0, Math.PI / 2, 0],
      size: [paneW, paneH],
      tint: 0xd8a866,
    });
  } else {
    glassPanes.push({
      position: [toWorldX(plane + 1.5), cy, toWorldZ(uCenter)],
      rotation: [0, -Math.PI / 2, 0],
      size: [paneW, paneH],
      tint: 0xd8a866,
    });
  }
}

function buildWatchhouseVoxels(lodLevel) {
  const coarse = lodLevel >= 1;
  const g = grid(W, H, D, VS);
  const glassPanes = [];
  const clothParts = [];

  // 1. Deep Grounded Frostspine Black-Granite Plinth (Y: 0..16 = -1.0m to 0.0m) & Bastion Terrace (Y: 16..22)
  setBox(g, 12, 0, 12, 180, GROUND_Y, 148, 0x2d3138, undefined);
  setBox(g, 16, GROUND_Y, 16, 176, DECK_Y - 1, 144, 0x353940, undefined);
  // Granite flagstone deck across keep, turret, and southeast yard
  setBox(g, 18, DECK_Y - 1, 18, 174, DECK_Y, 138, 0x474c54, undefined);

  // Fortified south approach steps up to portcullis porch
  setBox(g, KP_CX - 22, GROUND_Y, KP_Z1 + 1, KP_CX + 22, DECK_Y - 1, KP_Z1 + 7, 0x3d434d, undefined);
  setBox(g, KP_CX - 20, GROUND_Y, KP_Z1 + 8, KP_CX + 20, DECK_Y - 3, KP_Z1 + 12, 0x2d3138, undefined);

  // 2. Main 2-Story Black-Granite Garrison Watchhouse Keep (X: 20..136, Z: 24..136, Y: 22..118)
  setBandedGranite(g, KP_X0, DECK_Y + 1, KP_Z0, KP_X1, KEEP_EAVES_Y, KP_Z1, coarse);
  clearBox(g, KP_X0 + 5, DECK_Y + 1, KP_Z0 + 5, KP_X1 - 5, KEEP_EAVES_Y - 2, KP_Z1 - 5);
  // 2F smoked-larch floor deck & heavy cross-beams
  setBox(g, KP_X0 + 4, F2_FLOOR_Y, KP_Z0 + 4, KP_X1 - 4, F2_FLOOR_Y + 2, KP_Z1 - 4, 0x5e412c, 'wood');
  // Riveted obsidian-iron belt courses & corner reinforcement straps on Keep
  for (const by of [34, F2_FLOOR_Y, KEEP_EAVES_Y - 2]) {
    setBox(g, KP_X0 - 1, by, KP_Z0 - 1, KP_X1 + 1, by + 1, KP_Z1 + 1, 0x23272e, 'metal');
    clearBox(g, KP_X0 + 4, by - 1, KP_Z0 + 4, KP_X1 - 4, by + 2, KP_Z1 - 4);
  }
  for (const [cx, cz] of [[KP_X0, KP_Z0], [KP_X0, KP_Z1], [KP_X1, KP_Z1]]) {
    setBox(g, cx - 1, DECK_Y + 1, cz - 1, cx + 1, KEEP_EAVES_Y, cz + 1, 0x23272e, 'metal');
    if (!coarse) {
      for (let ry = DECK_Y + 8; ry <= KEEP_EAVES_Y - 6; ry += 12) {
        setBox(g, cx - 1, ry, cz - 1, cx + 1, ry + 1, cz + 1, 0xc9973e, 'metal');
      }
    }
  }

  // Stepped Bastion Buttresses on South, West, and North Keep Walls
  const southStamp = wallFrame(g, 'front', KP_Z1);
  const northStamp = wallFrame(g, 'rear', KP_Z0);
  const westStamp = wallFrame(g, 'left', KP_X0);

  for (const bx of [28, 56, 100, 128]) {
    steppedPier(southStamp, { center: bx, base: DECK_Y, spring: 112, half: 3, stone: 0x3d434d, trim: 0x23272e });
  }
  for (const bx of [28, 66, 98, 124]) {
    steppedPier(northStamp, { center: bx, base: DECK_Y, spring: 112, half: 3, stone: 0x3d434d, trim: 0x23272e });
  }
  for (const bz of [34, 66, 98, 128]) {
    steppedPier(westStamp, { center: bz, base: DECK_Y, spring: 112, half: 3, stone: 0x3d434d, trim: 0x23272e });
  }
  const eastKeepStamp = wallFrame(g, 'right', KP_X1);
  for (const bz of [84, 108, 128]) {
    steppedPier(eastKeepStamp, { center: bz, base: DECK_Y, spring: 112, half: 3, stone: 0x3d434d, trim: 0x23272e });
  }
  // Overhanging Smoked-Larch 2F Arrow-Gallery Hoarding on East Keep Wall overlooking Supply Yard
  setBox(g, KP_X1, F2_FLOOR_Y + 2, 82, KP_X1 + 6, KEEP_EAVES_Y - 2, 130, 0x5e412c, 'wood');
  clearBox(g, KP_X1 - 4, F2_FLOOR_Y + 5, 86, KP_X1 + 4, KEEP_EAVES_Y - 5, 126);
  for (let kz = 84; kz <= 128; kz += 10) {
    setBox(g, KP_X1, F2_FLOOR_Y - 4, kz, KP_X1 + 6, F2_FLOOR_Y + 2, kz + 2, 0x362417, 'wood');
  }
  for (let s = 0; s <= 7; s++) {
    setBox(g, KP_X1 + 7 - s, KEEP_EAVES_Y - 2 + Math.floor(s * 0.5), 80, KP_X1 + 7 - s, KEEP_EAVES_Y - 1 + Math.floor(s * 0.5), 132, pickSlate(s, coarse), undefined);
  }
  addWatchWindow(g, 'right', KP_X1 + 6, 96, 86, 10, 16, coarse, glassPanes);
  addWatchWindow(g, 'right', KP_X1 + 6, 118, 86, 10, 16, coarse, glassPanes);

  // Corbelled South Portcullis Gatehouse Porch (X: 60..96, Z: 136..143, clear door 2.0m x 2.875m)
  setBandedGranite(g, KP_CX - 20, DECK_Y + 1, KP_Z1, KP_CX + 20, 74, KP_Z1 + 6, coarse);
  clearBox(g, KP_CX - 16, DECK_Y + 1, KP_Z1 - 6, KP_CX + 16, 68, KP_Z1 + 8);
  const porchStamp = wallFrame(g, 'front', KP_Z1 + 6);
  archRing(porchStamp, {
    center: KP_CX,
    spring: 56,
    radius: 16,
    thickness: 3,
    depth: 5,
    stone: 0x4e5561,
    joint: 0x23272e,
    key: 0x64748b,
  });
  // Forged iron portcullis teeth & ironthorn crest over porch
  for (let px = KP_CX - 13; px <= KP_CX + 13; px += 4) {
    setBox(g, px, 64, KP_Z1 + 3, px + 1, 69, KP_Z1 + 4, 0x23272e, 'metal');
  }
  setBox(g, KP_CX - 15, 67, KP_Z1 + 3, KP_CX + 15, 68, KP_Z1 + 4, 0x23272e, 'metal');
  // Sawtooth crenellations atop portcullis porch
  for (let mx = KP_CX - 20; mx <= KP_CX + 16; mx += 8) {
    setBox(g, mx, 75, KP_Z1 + 4, mx + 4, 80, KP_Z1 + 6, 0x3d434d, undefined);
    setBox(g, mx + 1, 81, KP_Z1 + 4, mx + 3, 82, KP_Z1 + 6, 0x23272e, 'metal');
  }
  // Twin glowing ironthorn lanterns flanking porch entrance
  for (const lx of [KP_CX - 20, KP_CX + 20]) {
    setBox(g, lx, 52, KP_Z1 + 7, lx, 57, KP_Z1 + 9, 0x23272e, 'metal');
    setBox(g, lx - 1, 47, KP_Z1 + 7, lx + 1, 51, KP_Z1 + 9, 0xffa33e, 'glow');
  }

  // Overhanging Smoked-Larch 2F Arrow-Gallery Hoardings on West & North Keep Facades
  setBox(g, KP_X0 - 6, F2_FLOOR_Y + 2, 40, KP_X0, KEEP_EAVES_Y - 2, 122, 0x5e412c, 'wood');
  clearBox(g, KP_X0 - 4, F2_FLOOR_Y + 5, 44, KP_X0 + 4, KEEP_EAVES_Y - 5, 118);
  for (let kz = 42; kz <= 120; kz += 12) {
    setBox(g, KP_X0 - 6, F2_FLOOR_Y - 4, kz, KP_X0, F2_FLOOR_Y + 2, kz + 2, 0x362417, 'wood');
  }
  // Sloped slate hood over West arrow gallery
  for (let s = 0; s <= 7; s++) {
    setBox(g, KP_X0 - 7 + s, KEEP_EAVES_Y - 2 + Math.floor(s * 0.5), 38, KP_X0 - 7 + s, KEEP_EAVES_Y - 1 + Math.floor(s * 0.5), 124, pickSlate(s, coarse), undefined);
  }

  // Cut-Through Mullioned Watch Windows on Keep (South, North, West)
  addWatchWindow(g, 'front', KP_Z1, 42, 36, 10, 18, coarse, glassPanes);
  addWatchWindow(g, 'front', KP_Z1, 114, 36, 10, 18, coarse, glassPanes);
  addWatchWindow(g, 'front', KP_Z1, 42, 86, 10, 18, coarse, glassPanes);
  addWatchWindow(g, 'front', KP_Z1, KP_CX, 88, 12, 18, coarse, glassPanes);
  addWatchWindow(g, 'front', KP_Z1, 114, 86, 10, 18, coarse, glassPanes);

  addWatchWindow(g, 'rear', KP_Z0, 82, 36, 10, 18, coarse, glassPanes);
  addWatchWindow(g, 'rear', KP_Z0, 112, 36, 10, 18, coarse, glassPanes);
  addWatchWindow(g, 'rear', KP_Z0, 82, 86, 10, 18, coarse, glassPanes);
  addWatchWindow(g, 'rear', KP_Z0, 112, 86, 10, 18, coarse, glassPanes);

  addWatchWindow(g, 'left', KP_X0, 50, 36, 10, 18, coarse, glassPanes);
  addWatchWindow(g, 'left', KP_X0, 82, 36, 10, 18, coarse, glassPanes);
  addWatchWindow(g, 'left', KP_X0, 112, 36, 10, 18, coarse, glassPanes);
  addWatchWindow(g, 'left', KP_X0 - 6, 62, 86, 10, 16, coarse, glassPanes);
  addWatchWindow(g, 'left', KP_X0 - 6, 98, 86, 10, 16, coarse, glassPanes);

  // 3. Steep Snow-Shedding Slate Pitched Roof on Keep (Y: 118..162, ridge along X axis)
  const roofRise = 42;
  for (let ry = 0; ry <= roofRise; ry++) {
    const zInset = Math.floor((ry / roofRise) * 56);
    const zMin = KP_Z0 - 4 + zInset;
    const zMax = KP_Z1 + 4 - zInset;
    if (zMin > zMax) break;
    const tCol = pickSlate(ry, coarse);
    // West & East granite gable end infill
    setBandedGranite(g, KP_X0, KEEP_EAVES_Y + ry, Math.max(KP_Z0, zMin + 2), KP_X0 + 4, KEEP_EAVES_Y + ry, Math.min(KP_Z1, zMax - 2), coarse);
    setBandedGranite(g, KP_X1 - 4, KEEP_EAVES_Y + ry, Math.max(KP_Z0, zMin + 2), KP_X1, KEEP_EAVES_Y + ry, Math.min(KP_Z1, zMax - 2), coarse);
    // Steep slate roof slopes
    setBox(g, KP_X0 - 4, KEEP_EAVES_Y + ry, zMin, KP_X1 + 2, KEEP_EAVES_Y + ry, zMin + 3, tCol, undefined);
    setBox(g, KP_X0 - 4, KEEP_EAVES_Y + ry, zMax - 3, KP_X1 + 2, KEEP_EAVES_Y + ry, zMax, tCol, undefined);
  }
  // Forged black-iron roof ridge beam & ironthorn anti-perch spikes
  setBox(g, KP_X0 - 4, KEEP_EAVES_Y + roofRise, 78, KP_X1 + 2, KEEP_EAVES_Y + roofRise + 2, 82, 0x23272e, 'metal');
  if (!coarse) {
    for (let sx = KP_X0; sx <= KP_X1 - 4; sx += 14) {
      setBox(g, sx, KEEP_EAVES_Y + roofRise + 3, 79, sx + 1, KEEP_EAVES_Y + roofRise + 7, 81, 0x64748b, 'metal');
    }
  }
  // South roof dormer watch window
  setBandedGranite(g, KP_CX - 10, 126, 108, KP_CX + 10, 144, 122, coarse);
  addWatchWindow(g, 'front', 122, KP_CX, 128, 8, 12, coarse, glassPanes);
  for (let dr = 0; dr <= 8; dr++) {
    setBox(g, KP_CX - 12 + dr, 144 + dr, 106, KP_CX + 12 - dr, 145 + dr, 124, pickSlate(dr, coarse), undefined);
  }

  // 4. Towering Northeast Crenellated Signal Beacon Turret (X: 128..174, Z: 18..76, Y: 22..198)
  setBandedGranite(g, TR_X0, DECK_Y + 1, TR_Z0, TR_X1, TR_DECK_Y, TR_Z1, coarse);
  clearBox(g, TR_X0 + 5, DECK_Y + 1, TR_Z0 + 5, TR_X1 - 5, TR_DECK_Y - 2, TR_Z1 - 5);
  // Internal floor slabs inside turret + doorway from 2F Keep into Turret
  setBox(g, TR_X0 + 4, F2_FLOOR_Y, TR_Z0 + 4, TR_X1 - 4, F2_FLOOR_Y + 2, TR_Z1 - 4, 0x5e412c, 'wood');
  setBox(g, TR_X0 + 4, 120, TR_Z0 + 4, TR_X1 - 4, 122, TR_Z1 - 4, 0x5e412c, 'wood');
  clearBox(g, KP_X1 - 6, F2_FLOOR_Y + 3, 40, TR_X0 + 6, F2_FLOOR_Y + 36, 56);

  // Turret Stepped Buttresses on North and East Facades
  const trNorthStamp = wallFrame(g, 'rear', TR_Z0);
  const trEastStamp = wallFrame(g, 'right', TR_X1);
  for (const bx of [136, 166]) {
    steppedPier(trNorthStamp, { center: bx, base: DECK_Y, spring: 154, half: 3, stone: 0x3d434d, trim: 0x23272e });
  }
  for (const bz of [28, 66]) {
    steppedPier(trEastStamp, { center: bz, base: DECK_Y, spring: 154, half: 3, stone: 0x3d434d, trim: 0x23272e });
  }
  // Riveted iron bands ringing the Beacon Turret
  for (const by of [62, 114, 158]) {
    setBox(g, TR_X0 - 1, by, TR_Z0 - 1, TR_X1 + 1, by + 2, TR_Z1 + 1, 0x23272e, 'metal');
    clearBox(g, TR_X0 + 4, by - 1, TR_Z0 + 4, TR_X1 - 4, by + 3, TR_Z1 - 4);
  }
  // Cut-Through Watch & Arrow-Slit Windows on Beacon Turret (East, North, South-Upper)
  addWatchWindow(g, 'right', TR_X1, TR_CZ, 40, 8, 18, coarse, glassPanes);
  addWatchWindow(g, 'right', TR_X1, TR_CZ, 86, 10, 20, coarse, glassPanes);
  addWatchWindow(g, 'right', TR_X1, TR_CZ, 130, 10, 18, coarse, glassPanes);
  addWatchWindow(g, 'rear', TR_Z0, TR_CX, 86, 10, 20, coarse, glassPanes);
  addWatchWindow(g, 'rear', TR_Z0, TR_CX, 130, 10, 18, coarse, glassPanes);
  addWatchWindow(g, 'front', TR_Z1, TR_CX, 130, 10, 18, coarse, glassPanes);
  addWatchWindow(g, 'front', TR_Z1, TR_CX, 84, 10, 18, coarse, glassPanes);

  // Corbelled Machicolation Crown (Y: 160..166) & Ironthorn Sawtooth Crenellations (Y: 167..179)
  setBox(g, TR_X0 - 3, 160, TR_Z0 - 3, TR_X1 + 3, TR_DECK_Y, TR_Z1 + 3, 0x3d434d, undefined);
  clearBox(g, TR_X0 + 2, TR_DECK_Y + 1, TR_Z0 + 2, TR_X1 - 2, H - 1, TR_Z1 - 2);
  // Solid parapet wall (Y: 167..172)
  setBox(g, TR_X0 - 3, TR_DECK_Y + 1, TR_Z0 - 3, TR_X1 + 3, TR_DECK_Y + 6, TR_Z0, 0x4e5561, undefined);
  setBox(g, TR_X0 - 3, TR_DECK_Y + 1, TR_Z1, TR_X1 + 3, TR_DECK_Y + 6, TR_Z1 + 3, 0x4e5561, undefined);
  setBox(g, TR_X0 - 3, TR_DECK_Y + 1, TR_Z0 - 3, TR_X0, TR_DECK_Y + 6, TR_Z1 + 3, 0x4e5561, undefined);
  setBox(g, TR_X1, TR_DECK_Y + 1, TR_Z0 - 3, TR_X1 + 3, TR_DECK_Y + 6, TR_Z1 + 3, 0x4e5561, undefined);
  // Ironthorn Sawtooth Merlons with forged steel spikes
  for (let mx = TR_X0 - 3; mx <= TR_X1 - 1; mx += 10) {
    setBox(g, mx, TR_DECK_Y + 7, TR_Z0 - 3, mx + 5, TR_DECK_Y + 12, TR_Z0, 0x3d434d, undefined);
    setBox(g, mx + 2, TR_DECK_Y + 13, TR_Z0 - 2, mx + 3, TR_DECK_Y + 15, TR_Z0 - 1, 0x64748b, 'metal');
    setBox(g, mx, TR_DECK_Y + 7, TR_Z1, mx + 5, TR_DECK_Y + 12, TR_Z1 + 3, 0x3d434d, undefined);
    setBox(g, mx + 2, TR_DECK_Y + 13, TR_Z1 + 1, mx + 3, TR_DECK_Y + 15, TR_Z1 + 2, 0x64748b, 'metal');
  }
  for (let mz = TR_Z0 + 6; mz <= TR_Z1 - 8; mz += 10) {
    setBox(g, TR_X0 - 3, TR_DECK_Y + 7, mz, TR_X0, TR_DECK_Y + 12, mz + 5, 0x3d434d, undefined);
    setBox(g, TR_X0 - 2, TR_DECK_Y + 13, mz + 2, TR_X0 - 1, TR_DECK_Y + 15, mz + 3, 0x64748b, 'metal');
    setBox(g, TR_X1, TR_DECK_Y + 7, mz, TR_X1 + 3, TR_DECK_Y + 12, mz + 5, 0x3d434d, undefined);
    setBox(g, TR_X1 + 1, TR_DECK_Y + 13, mz + 2, TR_X1 + 2, TR_DECK_Y + 15, mz + 3, 0x64748b, 'metal');
  }

  // Giant Forged-Iron Pine-Resin Signal Beacon Brazier on Turret Crown (unobstructed sky flue)
  for (const [lx, lz] of [[BEACON_X0 + 1, BEACON_Z0 + 1], [BEACON_X1 - 1, BEACON_Z0 + 1], [BEACON_X0 + 1, BEACON_Z1 - 1], [BEACON_X1 - 1, BEACON_Z1 - 1]]) {
    setBox(g, lx - 1, BEACON_BASE_Y, lz - 1, lx + 1, BEACON_BASE_Y + 6, lz + 1, 0x23272e, 'metal');
  }
  setBox(g, BEACON_X0, BEACON_BASE_Y + 5, BEACON_Z0, BEACON_X1, BEACON_BASE_Y + 12, BEACON_Z1, 0x23272e, 'metal');
  clearBox(g, BEACON_X0 + 2, BEACON_BASE_Y + 7, BEACON_Z0 + 2, BEACON_X1 - 2, BEACON_BASE_Y + 14, BEACON_Z1 - 2);
  setBox(g, BEACON_X0 + 2, BEACON_BASE_Y + 7, BEACON_Z0 + 2, BEACON_X1 - 2, BEACON_BASE_Y + 11, BEACON_Z1 - 2, 0xff621a, 'glow');
  setBox(g, BEACON_X0 + 4, BEACON_BASE_Y + 12, BEACON_Z0 + 4, BEACON_X1 - 4, BEACON_TOP_Y, BEACON_Z1 - 4, 0xffa33e, 'glow');

  // Timber Alarm-Bell Belfry Gantry & Signal Flagstaff on Southeast Turret Corner
  setBox(g, TR_X1 - 8, TR_DECK_Y + 1, TR_Z1 - 8, TR_X1 - 6, TR_DECK_Y + 26, TR_Z1 - 6, 0x362417, 'wood');
  setBox(g, TR_X1 - 18, TR_DECK_Y + 1, TR_Z1 - 8, TR_X1 - 16, TR_DECK_Y + 26, TR_Z1 - 6, 0x362417, 'wood');
  setBox(g, TR_X1 - 19, TR_DECK_Y + 24, TR_Z1 - 9, TR_X1 - 5, TR_DECK_Y + 27, TR_Z1 - 5, 0x5e412c, 'wood');
  setBox(g, TR_X1 - 14, TR_DECK_Y + 16, TR_Z1 - 9, TR_X1 - 10, TR_DECK_Y + 22, TR_Z1 - 5, 0xc9973e, 'metal');
  // Tall black-iron signal flagstaff on Northeast Turret Corner
  setBox(g, TR_X1 - 3, TR_DECK_Y + 1, TR_Z0 + 2, TR_X1 - 2, H - 3, TR_Z0 + 3, 0x23272e, 'metal');

  // 5. Northwest Garrison Warming Hearth & Continuous Hollow Vertical Stone Chimney (Y: 22..178)
  setBandedGranite(g, CHIM_X0, DECK_Y + 1, CHIM_Z0, CHIM_X1, CHIM_TOP_Y, CHIM_Z1, coarse);
  // Carve firebox opening inside 1F guardroom + continuous unobstructed vertical flue through chimney cap
  clearBox(g, CHIM_X0 + 3, DECK_Y + 2, CHIM_Z0 + 4, CHIM_X1 - 3, DECK_Y + 15, CHIM_Z1 + 3);
  clearBox(g, FLUE_X0, DECK_Y + 6, FLUE_Z0, FLUE_X1, CHIM_TOP_Y + 2, FLUE_Z1);
  // Glowing hearth embers & iron fender grate
  setBox(g, CHIM_X0 + 4, DECK_Y + 2, CHIM_Z0 + 5, CHIM_X1 - 4, DECK_Y + 5, CHIM_Z1 - 2, 0xff621a, 'glow');
  setBox(g, CHIM_X0 + 3, DECK_Y + 15, CHIM_Z1 - 1, CHIM_X1 - 3, DECK_Y + 17, CHIM_Z1 + 2, 0x23272e, 'metal');
  // Stepped chimney cap collar preserving hollow flue exit
  setBox(g, CHIM_X0 - 2, CHIM_TOP_Y - 2, CHIM_Z0 - 2, CHIM_X1 + 2, CHIM_TOP_Y, CHIM_Z1 + 2, 0x23272e, 'metal');
  clearBox(g, FLUE_X0, CHIM_TOP_Y - 3, FLUE_Z0, FLUE_X1, CHIM_TOP_Y + 2, FLUE_Z1);

  // 6. Southeast Fortified Quench-Cistern & Supply Yard (X: 136..174, Z: 76..136)
  setBandedGranite(g, KP_X1, DECK_Y + 1, YD_Z1 - 5, YD_X1, YD_WALL_Y, YD_Z1, coarse);
  setBandedGranite(g, YD_X1 - 5, DECK_Y + 1, TR_Z1, YD_X1, YD_WALL_Y, YD_Z1, coarse);
  // Stepped buttresses & crenellations on Southeast curtain walls
  const ydSouthStamp = wallFrame(g, 'front', YD_Z1);
  const ydEastStamp = wallFrame(g, 'right', YD_X1);
  steppedPier(ydSouthStamp, { center: 155, base: DECK_Y, spring: YD_WALL_Y - 4, half: 3, stone: 0x3d434d, trim: 0x23272e });
  steppedPier(ydEastStamp, { center: 92, base: DECK_Y, spring: YD_WALL_Y - 4, half: 3, stone: 0x3d434d, trim: 0x23272e });
  steppedPier(ydEastStamp, { center: 120, base: DECK_Y, spring: YD_WALL_Y - 4, half: 3, stone: 0x3d434d, trim: 0x23272e });
  for (let mx = KP_X1 + 4; mx <= YD_X1 - 4; mx += 10) {
    setBox(g, mx, YD_WALL_Y + 1, YD_Z1 - 5, mx + 5, YD_WALL_Y + 6, YD_Z1, 0x3d434d, undefined);
  }
  for (let mz = TR_Z1 + 4; mz <= YD_Z1 - 6; mz += 10) {
    setBox(g, YD_X1 - 5, YD_WALL_Y + 1, mz, YD_X1, YD_WALL_Y + 6, mz + 5, 0x3d434d, undefined);
  }
  // Cut-through lookout embrasures on Southeast yard curtain walls
  addWatchWindow(g, 'right', YD_X1, 106, 36, 8, 14, coarse, glassPanes);

  // Dry-Carved Black-Granite Fire-Quench Cistern & Horse Trough (STRICTLY ZERO BAKED WATER VOXELS)
  setBandedGranite(g, BASIN_X0, DECK_Y + 1, BASIN_Z0, BASIN_X1, BASIN_RIM_Y, BASIN_Z1, coarse);
  clearBox(g, BASIN_X0 + 3, BASIN_FLOOR_Y + 1, BASIN_Z0 + 3, BASIN_X1 - 3, BASIN_RIM_Y + 2, BASIN_Z1 - 3);
  setBox(g, BASIN_X0 - 1, BASIN_RIM_Y, BASIN_Z0 - 1, BASIN_X1 + 1, BASIN_RIM_Y, BASIN_Z1 + 1, 0x23272e, undefined);
  clearBox(g, BASIN_X0 + 3, BASIN_RIM_Y, BASIN_Z0 + 3, BASIN_X1 - 3, BASIN_RIM_Y, BASIN_Z1 - 3);
  // Iron snowmelt downspout feeding cistern
  setBox(g, 154, BASIN_RIM_Y + 1, TR_Z1 + 1, 156, 42, BASIN_Z0 + 2, 0x23272e, 'metal');

  // 7. Walkable Interior Details (1F Draft-Baffle Screen, Oak Staircase, Garrison Table)
  // Smoked-larch draft-baffle foyer screen inside south entrance
  setBox(g, KP_CX - 12, DECK_Y + 1, 114, KP_CX + 12, DECK_Y + 28, 116, 0x5e412c, 'wood');
  // Walkable smoked-larch staircase ascending West interior wall (1F -> 2F)
  for (let step = 0; step < 16; step++) {
    const sy = DECK_Y + 1 + step * 3;
    const sz = 84 - step * 3;
    setBox(g, 26, sy, sz - 2, 40, sy + 2, sz, 0x5e412c, 'wood');
    if (sy + 3 >= F2_FLOOR_Y - 12) {
      clearBox(g, 26, F2_FLOOR_Y, sz - 4, 41, F2_FLOOR_Y + 3, sz + 2);
    }
  }
  // Heavy oak garrison map table in 1F guardroom
  setBox(g, 76, DECK_Y + 1, 66, 108, DECK_Y + 12, 84, 0x362417, 'wood');
  setBox(g, 74, DECK_Y + 13, 64, 110, DECK_Y + 14, 86, 0x5e412c, 'wood');
  clearBox(g, 79, DECK_Y + 1, 69, 105, DECK_Y + 11, 81);

  // 8. Ironthorn Slate-Wool & Crimson-Trimmed Watch Banners (clothParts strictly pin: 'top' or 'left')
  for (const bx of [56, 100]) {
    setBox(g, bx, 104, KP_Z1 + 1, bx + 1, 105, KP_Z1 + 5, 0x23272e, 'metal');
  }
  setBox(g, TR_X1 + 1, 150, TR_CZ, TR_X1 + 5, 151, TR_CZ + 1, 0x23272e, 'metal');

  clothParts.push(
    {
      position: [toWorldX(56), toWorldY(92), toWorldZ(KP_Z1 + 4.5)],
      rotation: [0, 0, 0],
      size: [0.68, 1.95],
      tint: 0x2c3747,
      pin: 'top',
      pinnedEdge: 'top',
      amplitude: 0.085,
      phase: 0.3,
    },
    {
      position: [toWorldX(100), toWorldY(92), toWorldZ(KP_Z1 + 4.5)],
      rotation: [0, 0, 0],
      size: [0.68, 1.95],
      tint: 0x882020,
      pin: 'top',
      pinnedEdge: 'top',
      amplitude: 0.085,
      phase: 1.7,
    },
    {
      position: [toWorldX(TR_X1 + 4.5), toWorldY(138), toWorldZ(TR_CZ)],
      rotation: [0, Math.PI / 2, 0],
      size: [0.72, 2.1],
      tint: 0x2c3747,
      pin: 'top',
      pinnedEdge: 'top',
      amplitude: 0.095,
      phase: 2.8,
    },
    {
      position: [toWorldX(TR_X1 + 8), toWorldY(H - 8), toWorldZ(TR_Z0 + 2.5)],
      rotation: [0, 0, 0],
      size: [1.35, 0.55],
      tint: 0x882020,
      pin: 'left',
      pinnedEdge: 'left',
      amplitude: 0.12,
      phase: 4.1,
    }
  );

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

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const lodLevel = ctx?.lodLevel ?? 0;
  const { g, glassPanes, clothParts } = buildWatchhouseVoxels(lodLevel);
  ctx.inspectGrid?.(g, 'root');

  const kineticMetadata = Object.freeze({
    turretAlarmBell: Object.freeze({
      mode: 'oscillate',
      axis: Object.freeze([0, 0, 1]),
      pivot: Object.freeze([toWorldX(TR_X1 - 12), toWorldY(TR_DECK_Y + 23), toWorldZ(TR_Z1 - 7)]),
      amplitudeRad: 0.42,
      periodSeconds: 2.2,
    }),
    signalFlagstaffVane: Object.freeze({
      mode: 'oscillate',
      axis: Object.freeze([0, 1, 0]),
      pivot: Object.freeze([toWorldX(TR_X1 - 2.5), toWorldY(H - 5), toWorldZ(TR_Z0 + 2.5)]),
      amplitudeRad: 0.3,
      periodSeconds: 6.5,
    }),
  });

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

  shiftBuffersY(handle, ORIGIN_Y);

  handle.spec = spec;
  handle.facadePlan = facadePlan;
  handle.interiorMeta = interiorMeta;
  handle.kineticParts = Object.freeze([]);
  handle.kineticMetadata = kineticMetadata;
  handle.furnishingMeta = furnishingMeta;
  handle.interactionSockets = interactionSockets;
  handle.atomicSpec = atomicSpec;
  handle.fluidContainers = fluidContainers;
  handle.roomKit = roomKit;

  return handle;
}

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_watchhouse_guardroom_hearth',
    role: 'warm_at_hearth',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -1.125, y: 0.375, z: 1.5 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -1.125, y: 0.375, z: 0.0 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -1.125, y: 0.375, z: 2.25 }) }),
  }),
  Object.freeze({
    id: 'sock_watchhouse_quench_cistern',
    role: 'draw_water',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 3.5625, y: 0.375, z: 2.25 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 3.5625, y: 0.375, z: 1.5 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 3.5625, y: 0.375, z: 2.75 }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  id: entryId,
  category: 'building',
  placement: 'floor',
  footprintM: Object.freeze([10.5, 8.5]),
  heightM: 12.25,
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'watchhouse_hearth_station',
      kind: 'station',
      domain: 'heating',
      socket: 'sock_watchhouse_guardroom_hearth',
      at: Object.freeze([-1.125, 0.375, 0.0]),
    }),
    Object.freeze({
      id: 'watchhouse_quench_water',
      kind: 'water',
      socket: 'sock_watchhouse_quench_cistern',
      at: Object.freeze([3.5625, 0.375, 1.5]),
    }),
  ]),
});

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: WATER_BASIN_SPEC.id,
    kind: WATER_BASIN_SPEC.kind,
    closedShell: true,
    initialMass: 0,
    floorY: WATER_BASIN_SPEC.floorY,
    rimY: WATER_BASIN_SPEC.rimY,
    maxLevelY: WATER_BASIN_SPEC.waterLevelY,
    bounds: WATER_BASIN_SPEC.bounds,
    inlet: WATER_BASIN_SPEC.inlet,
    outlet: WATER_BASIN_SPEC.outlet,
  }),
]);

export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10.5,12.25,8.5],"options":["plan_primary","plan_alt"]},{"id":"entry_door","kind":"door","at":[0,0.375,3.1875],"yaw":0,"sizeM":[2,2.875,0.5],"options":["gate_arch"]},{"id":"yard_door","kind":"door","at":[2.1875,0.375,1.5],"yaw":1.5707963267948966,"sizeM":[1.5,2.25,0.625],"options":["yard_arch"]},{"id":"stair_1_2","kind":"stair","at":[-1.25,0.375,0],"yaw":0,"sizeM":[2.25,3.5,4.75],"options":["larch_stair_1_2"]},{"id":"stair_2_3","kind":"stair","at":[2,3.75,-2],"yaw":0,"sizeM":[3,6,2],"options":["turret_stair_2_3"]},{"id":"finish_trim","kind":"wall","at":[-1.125,0.375,0],"yaw":0,"sizeM":[1.5,1.5,0.25],"options":["trim_standard","trim_weathered"]},{"id":"stair_1_2_alt","kind":"stair","at":[1.25,0.375,0],"yaw":0,"sizeM":[2.25,3.5,4.75],"options":["larch_stair_1_2_alt"]},{"id":"stair_2_3_alt","kind":"stair","at":[-2,3.75,-2],"yaw":0,"sizeM":[3,6,2],"options":["turret_stair_2_3_alt"]},{"id":"yard_door_alt","kind":"door","at":[-2.1875,0.375,1.5],"yaw":-1.5708,"sizeM":[1.5,2.25,0.625],"options":["yard_arch_alt"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"garrison_guardroom_1f","floorId":0,"kind":"guardroom","x":-1.125,"z":0,"hx":3.3125,"hz":3.1875,"floorY":0.375,"ceiling":3.25},{"roomId":"officer_watch_gallery_2f","floorId":1,"kind":"gallery","x":-1.125,"z":0,"hx":3.3125,"hz":3.1875,"floorY":3.75,"ceiling":2.625},{"roomId":"beacon_turret_crown_deck","floorId":2,"kind":"deck","x":3.4375,"z":-2.0625,"hx":1.1875,"hz":1.5625,"floorY":9.375,"ceiling":2.25},{"roomId":"southeast_quench_supply_yard","floorId":0,"kind":"yard","x":3.5625,"z":1.5,"hx":1.0625,"hz":1.75,"floorY":0.375,"ceiling":2.25}],"connectors":[{"id":"guardroom_to_yard","kind":"door","from":"garrison_guardroom_1f","to":"southeast_quench_supply_yard","points":[[1.75,0.375,1.5],[2.75,0.375,1.5]]},{"id":"stair_1_2","kind":"stair","from":"garrison_guardroom_1f","to":"officer_watch_gallery_2f"},{"id":"stair_2_3","kind":"stair","from":"officer_watch_gallery_2f","to":"beacon_turret_crown_deck"}],"targets":[{"id":"guardroom_target","kind":"room","at":[-1.125,0.375,0]},{"id":"gallery_target","kind":"room","at":[-1.125,3.75,0]},{"id":"beacon_target","kind":"room","at":[3.4375,9.375,-2.0625]},{"id":"yard_target","kind":"room","at":[3.5625,0.375,1.5]}],"parts":[{"id":"entry_door","roomId":"garrison_guardroom_1f"},{"id":"yard_door","roomId":"garrison_guardroom_1f"},{"id":"finish_trim","roomId":"garrison_guardroom_1f"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"garrison_guardroom_1f","floorId":0,"kind":"guardroom","x":1.125,"z":0,"hx":3.3125,"hz":3.1875,"floorY":0.375,"ceiling":3.25},{"roomId":"officer_watch_gallery_2f","floorId":1,"kind":"gallery","x":1.125,"z":0,"hx":3.3125,"hz":3.1875,"floorY":3.75,"ceiling":2.625},{"roomId":"beacon_turret_crown_deck","floorId":2,"kind":"deck","x":-3.4375,"z":-2.0625,"hx":1.1875,"hz":1.5625,"floorY":9.375,"ceiling":2.25},{"roomId":"southeast_quench_supply_yard","floorId":0,"kind":"yard","x":-3.5625,"z":1.5,"hx":1.0625,"hz":1.75,"floorY":0.375,"ceiling":2.25}],"connectors":[{"id":"guardroom_to_yard_alt","kind":"door","from":"garrison_guardroom_1f","to":"southeast_quench_supply_yard","points":[[-1.75,0.375,1.5],[-2.75,0.375,1.5]]},{"id":"stair_1_2_alt","kind":"stair","from":"garrison_guardroom_1f","to":"officer_watch_gallery_2f"},{"id":"stair_2_3_alt","kind":"stair","from":"officer_watch_gallery_2f","to":"beacon_turret_crown_deck"}],"targets":[{"id":"guardroom_target","kind":"room","at":[1.125,0.375,0]},{"id":"gallery_target","kind":"room","at":[1.125,3.75,0]},{"id":"beacon_target","kind":"room","at":[-3.4375,9.375,-2.0625]},{"id":"yard_target","kind":"room","at":[-3.5625,0.375,1.5]}],"parts":[{"id":"entry_door","roomId":"garrison_guardroom_1f"},{"id":"yard_door_alt","roomId":"garrison_guardroom_1f"},{"id":"finish_trim","roomId":"garrison_guardroom_1f"}]},{"id":"gate_arch","kind":"door","frame":"granite_arch","sizeM":[2,2.875,0.5]},{"id":"yard_arch","kind":"door","frame":"timber_door","sizeM":[1.5,2.25,0.625]},{"id":"larch_stair_1_2","kind":"stair","widthM":1,"points":[[0,0,1.5],[0,3.375,-1.5]]},{"id":"turret_stair_2_3","kind":"stair","widthM":0.9,"points":[[-0.5,0,0],[0.875,5.625,0]]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"},{"id":"larch_stair_1_2_alt","kind":"stair","widthM":1,"points":[[0,0,1.5],[0,3.375,-1.5]]},{"id":"turret_stair_2_3_alt","kind":"stair","widthM":0.9,"points":[[0.5,0,0],[-0.875,5.625,0]]},{"id":"yard_arch_alt","kind":"door","frame":"timber_door","sizeM":[1.5,2.25,0.625]}]};

const _ROOMKIT_FLOORS = Object.freeze([0,1,2]);
function __arch46OrigBuild(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = args[0] === ctx ? _buildRoomKitBase(entryId, ctx) : _buildRoomKitBase(...args);
  if (handle && typeof handle === 'object') {
    const layout = ctx?.layout;
    const variantKey = layout?.variantKey ?? null;
    const altPlan = (layout?.planId === 'plan_alt') || (Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'plan' && s?.variantId === 'plan_alt'));
    const altTrim = Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === "finish_trim" && s?.variantId === "trim_weathered");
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
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors });
    if (!handle.roomKit) handle.roomKit = roomKit;
    if (!handle.atomicSpec) handle.atomicSpec = atomicSpec;
    if (!handle.interactionSockets) handle.interactionSockets = interactionSockets;
    if (!handle.furnishingMeta) handle.furnishingMeta = furnishingMeta;
    if (!handle.fluidContainers) handle.fluidContainers = fluidContainers;
  }
  return handle;
}
export const buildVisual = build;


// BLD-QA29-ARCH-46: pure-data glass occlusion clearance & cloth pin support snap (zero three, preserves cloth size)
function __arch46SanitizeHandle(handle) {
  if (!handle || typeof handle !== 'object') return handle;
  const vs = Number(handle?.stats?.voxelSizeMeters || handle?.voxelSizeMeters || 0.0625) || 0.0625;
  const invVs = 1 / vs;
  const glassPanes = Array.isArray(handle.glassPanes) ? handle.glassPanes : null;
  const clothParts = Array.isArray(handle.clothParts) ? handle.clothParts : null;
  if ((!glassPanes || glassPanes.length === 0) && (!clothParts || clothParts.length === 0)) return handle;

  const solidCells = new Set();
  const seen = new Set();
  const readVec3 = (v) => {
    if (Array.isArray(v)) return [Number(v[0] || 0), Number(v[1] || 0), Number(v[2] || 0)];
    if (v && typeof v === 'object') return [Number(v.x || 0), Number(v.y || 0), Number(v.z || 0)];
    return [0, 0, 0];
  };
  const collectGeoms = (node) => {
    const out = [];
    const pushArr = (arr, defKey) => {
      if (!Array.isArray(arr)) return;
      for (const item of arr) {
        if (!item || typeof item !== 'object') continue;
        const pos = item.positions || item.position || item.geometry?.attributes?.position?.array || item.attributes?.position?.array;
        if (pos && pos.length >= 9) {
          out.push({
            materialKey: String(item.materialKey || item.material?.name || item.name || defKey || ''),
            positions: pos,
            indices: item.indices || item.index || item.geometry?.index?.array || null,
          });
        }
      }
    };
    pushArr(node.geometryGroups, '');
    pushArr(node.meshes, '');
    pushArr(node.groups, '');
    if (node.buffers && typeof node.buffers === 'object') {
      const b = node.buffers;
      const pos = b.positions || b.position;
      if (pos && pos.length >= 9) out.push({ materialKey: String(b.materialKey || node.name || ''), positions: pos, indices: b.indices || b.index || null });
      else if (Array.isArray(b)) pushArr(b, '');
      else {
        for (const [k, v] of Object.entries(b)) {
          if (v && typeof v === 'object') {
            const p2 = v.positions || v.position;
            if (p2 && p2.length >= 9) out.push({ materialKey: String(v.materialKey || k), positions: p2, indices: v.indices || v.index || null });
          }
        }
      }
    }
    const geoPos = node.geometry?.attributes?.position?.array;
    if (geoPos && geoPos.length >= 9) {
      out.push({
        materialKey: String(node.materialKey || node.material?.name || node.name || ''),
        positions: geoPos,
        indices: node.geometry?.index?.array || null,
      });
    }
    return out;
  };
  const stampSolid = (node, ox, oy, oz, depth) => {
    if (!node || typeof node !== 'object' || seen.has(node) || depth > 48) return;
    seen.add(node);
    const lp = readVec3(node.position);
    const nx = ox + lp[0], ny = oy + lp[1], nz = oz + lp[2];
    const geoms = collectGeoms(node);
    for (const g of geoms) {
      if (/(?:glass|water|cloth|banner|translucent)/i.test(g.materialKey)) continue;
      const p = g.positions;
      const idx = g.indices;
      const vCount = Math.floor(p.length / 3);
      const triCount = idx ? Math.floor(idx.length / 3) : Math.floor(vCount / 3);
      for (let t = 0; t < triCount; t += 1) {
        const i0 = idx ? Number(idx[t * 3]) : t * 3;
        const i1 = idx ? Number(idx[t * 3 + 1]) : t * 3 + 1;
        const i2 = idx ? Number(idx[t * 3 + 2]) : t * 3 + 2;
        if (i0 < 0 || i1 < 0 || i2 < 0 || i0 >= vCount || i1 >= vCount || i2 >= vCount) continue;
        const x0 = p[i0 * 3] + nx, y0 = p[i0 * 3 + 1] + ny, z0 = p[i0 * 3 + 2] + nz;
        const x1 = p[i1 * 3] + nx, y1 = p[i1 * 3 + 1] + ny, z1 = p[i1 * 3 + 2] + nz;
        const x2 = p[i2 * 3] + nx, y2 = p[i2 * 3 + 1] + ny, z2 = p[i2 * 3 + 2] + nz;
        const cx = (x0 + x1 + x2) / 3, cy = (y0 + y1 + y2) / 3, cz = (z0 + z1 + z2) / 3;
        if (Number.isFinite(x0 + y0 + z0)) solidCells.add(`${Math.floor(x0 * invVs)},${Math.floor(y0 * invVs)},${Math.floor(z0 * invVs)}`);
        if (Number.isFinite(x1 + y1 + z1)) solidCells.add(`${Math.floor(x1 * invVs)},${Math.floor(y1 * invVs)},${Math.floor(z1 * invVs)}`);
        if (Number.isFinite(x2 + y2 + z2)) solidCells.add(`${Math.floor(x2 * invVs)},${Math.floor(y2 * invVs)},${Math.floor(z2 * invVs)}`);
        if (Number.isFinite(cx + cy + cz)) solidCells.add(`${Math.floor(cx * invVs)},${Math.floor(cy * invVs)},${Math.floor(cz * invVs)}`);
      }
    }
    if (Array.isArray(node.children)) {
      for (const ch of node.children) stampSolid(ch, nx, ny, nz, depth + 1);
    }
  };
  const root = handle.object3D || handle.root || handle.group || handle.scene || handle;
  stampSolid(root, 0, 0, 0, 0);
  if (solidCells.size === 0) return handle;

  const hasSolid = (wx, wy, wz) => solidCells.has(`${Math.floor(wx * invVs)},${Math.floor(wy * invVs)},${Math.floor(wz * invVs)}`);
  const paneOcc = (px, py, pz, w, h, cosY, sinY) => {
    let hits = 0;
    for (let iu = 0; iu < 5; iu += 1) {
      const u = ((iu + 0.5) / 5 - 0.5) * w * 0.72;
      for (let iv = 0; iv < 5; iv += 1) {
        const v = ((iv + 0.5) / 5 - 0.5) * h * 0.72;
        if (hasSolid(px + u * cosY, py + v, pz - u * sinY)) hits += 1;
      }
    }
    return hits / 25;
  };
  const r4 = (n) => Math.round(n * 10000) / 10000;

  if (glassPanes && glassPanes.length > 0) {
    const fixedGlass = glassPanes.map((pane) => {
      if (!pane || !Array.isArray(pane.position) || !Array.isArray(pane.size)) return pane;
      const [px, py, pz] = pane.position;
      const [w, h] = pane.size;
      if (!(w > 0 && h > 0)) return pane;
      const rotY = Array.isArray(pane.rotation)
        ? Number(pane.rotation[1] || 0)
        : Number(pane.rotationY ?? pane.rotY ?? (pane.axis === 'x' ? Math.PI * 0.5 : 0));
      const cosY = Math.cos(rotY);
      const sinY = Math.sin(rotY);
      if (paneOcc(px, py, pz, w, h, cosY, sinY) <= 0.08) return pane;
      const nX = sinY;
      const nZ = cosY;
      let bestPos = pane.position;
      let bestRatio = paneOcc(px, py, pz, w, h, cosY, sinY);
      const candidates = [1, -1, 1.5, -1.5, 2, -2, 2.5, -2.5, 3, -3, 4, -4, 5, -5, 6, -6];
      for (const s of candidates) {
        const tx = px + nX * s * vs;
        const tz = pz + nZ * s * vs;
        const r = paneOcc(tx, py, tz, w, h, cosY, sinY);
        if (r < bestRatio) {
          bestRatio = r;
          bestPos = [r4(tx), r4(py), r4(tz)];
          if (bestRatio <= 0.04) break;
        }
      }
      if (bestPos === pane.position) return pane;
      return Object.freeze({ ...pane, position: Object.freeze(bestPos) });
    });
    handle.glassPanes = Object.freeze(fixedGlass);
  }

  const findNearestSolidDelta = (qx, qy, qz, maxR) => {
    const ix = Math.floor(qx * invVs);
    const iy = Math.floor(qy * invVs);
    const iz = Math.floor(qz * invVs);
    if (solidCells.has(`${ix},${iy},${iz}`)) return { dist: 0, dx: 0, dy: 0, dz: 0 };
    let bestD2 = Infinity;
    let best = null;
    for (let r = 1; r <= maxR; r += 1) {
      let foundAtR = false;
      for (let dx = -r; dx <= r; dx += 1) {
        for (let dy = -r; dy <= r; dy += 1) {
          for (let dz = -r; dz <= r; dz += 1) {
            if (Math.max(Math.abs(dx), Math.abs(dy), Math.abs(dz)) !== r) continue;
            if (solidCells.has(`${ix + dx},${iy + dy},${iz + dz}`)) {
              const d2 = dx * dx + dy * dy + dz * dz;
              if (d2 < bestD2) {
                bestD2 = d2;
                best = {
                  dist: Math.sqrt(d2),
                  dx: (ix + dx + 0.5) * vs - qx,
                  dy: (iy + dy + 0.5) * vs - qy,
                  dz: (iz + dz + 0.5) * vs - qz,
                };
              }
              foundAtR = true;
            }
          }
        }
      }
      if (foundAtR && best && best.dist <= r) break;
    }
    return best;
  };

  if (clothParts && clothParts.length > 0) {
    const fixedCloth = clothParts.map((part) => {
      if (!part || !Array.isArray(part.position) || !Array.isArray(part.size)) return part;
      const [px, py, pz] = part.position;
      const [w, h] = part.size;
      if (!(w > 0 && h > 0)) return part;
      const rotY = Array.isArray(part.rotation)
        ? Number(part.rotation[1] || 0)
        : Number(part.rotationY ?? part.rotY ?? (part.axis === 'x' ? Math.PI * 0.5 : 0));
      const cosY = Math.cos(rotY);
      const sinY = Math.sin(rotY);
      const pin = String(part.pin || part.pinnedEdge || 'top').toLowerCase();
      const pinPts = [];
      for (let i = 0; i < 3; i += 1) {
        const t = (i - 1) * 0.4;
        if (pin === 'bottom') pinPts.push([px + t * w * cosY, py - h * 0.5, pz - t * w * sinY]);
        else if (pin === 'left') pinPts.push([px - w * 0.5 * cosY, py + t * h, pz + w * 0.5 * sinY]);
        else if (pin === 'right') pinPts.push([px + w * 0.5 * cosY, py + t * h, pz - w * 0.5 * sinY]);
        else pinPts.push([px + t * w * cosY, py + h * 0.5, pz - t * w * sinY]);
      }
      let best = null;
      for (const [qx, qy, qz] of pinPts) {
        const cand = findNearestSolidDelta(qx, qy, qz, 12);
        if (cand && (!best || cand.dist < best.dist)) best = cand;
      }
      if (!best || best.dist <= 1.5) return part;
      return Object.freeze({
        ...part,
        position: Object.freeze([r4(px + best.dx), r4(py + best.dy), r4(pz + best.dz)]),
      });
    });
    handle.clothParts = Object.freeze(fixedCloth);
  }
  return handle;
}

export function build(...args) {
  return __arch46SanitizeHandle(__arch46OrigBuild(...args));
}
