/**
 * c3_mf_bld_stilted_bamboo_apothecary_hall — 高脚竹构草药堂 (Mistfen Bitter-Bamboo Stilted Apothecary Hall)
 * LA32 Seat 5 standalone mastercraft module (pure-local, zero-conflict).
 *
 * Architectural highlights:
 * - Deep grounded marsh bluestone foundation (minY = -1.0m) with stilted stone pilings and cross-braced
 *   bitter-bamboo struts elevating the main apothecary deck above marsh mist
 * - 2-story warm-lime and bitter-bamboo framed apothecary hall with cantilevered 2F herb-drying balcony,
 *   west covered drying veranda, and east distillation & herb-washing annex
 * - Signature double-eave upturned hip-and-gable reed-and-shingle roof crowned with a bronze medicine-gourd
 *   ridge finial and purple-bamboo cornice beams
 * - Glazed apothecary vial showcase windows (glassPanes), full-wall 1F hundred-herb cabinet, and walkable
 *   bamboo-oak staircase to the 2F shade-drying study loft
 * - East annex dry-carved bluestone herb-washing & distillation cooling trough (strictly zero baked water
 *   voxels; full waterBasin registration) and decoction alchemy furnace with true continuous hollow vertical
 *   smoke flue through the bronze-capped chimney (registered in interiorMeta.facilities.hearths)
 * - 4 indigo-and-madder dyed herb banners (clothParts strictly pin: 'top'); wind-chime/basket/lantern
 *   sway specs mounted in kineticMetadata with kineticParts strictly empty
 */

// Semantic materials (docs/architecture_research/semantic_material_table.json): 1-voxel per-voxel paint() sampling
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

const VS = 1 / 16;
const GRADE = 16;
const ORIGIN_Y = -1.0;
const GROUND_Y = 16;

const W = 192;
const H = 192;
const D = 172;

const CX = 96;
const CZ = 86;

const DECK_Y = 28;
const F2_FLOOR_Y = 82;
const EAVES_Y = 128;

// Main Hall Bounds (X: 30..146, Z: 34..126)
const MH_X0 = 30;
const MH_X1 = 146;
const MH_Z0 = 34;
const MH_Z1 = 126;
const MHCX = 88;
const MHCZ = 80;

// East Distillation & Herb-Washing Annex (X: 146..176, Z: 52..110)
const EA_X1 = 176;
const EA_Z0 = 52;
const EA_Z1 = 110;

// Dry-Carved Bluestone Herb-Washing & Distillation Cooling Trough (East Annex South)
const TROUGH_X0 = 152;
const TROUGH_X1 = 168;
const TROUGH_Z0 = 84;
const TROUGH_Z1 = 102;
const TROUGH_FLOOR_Y = 29;
const TROUGH_RIM_Y = 37;

// Decoction Alchemy Furnace & Continuous Hollow-Flue Stone/Bronze Chimney (East Annex North)
const CHIM_X0 = 152;
const CHIM_X1 = 166;
const CHIM_Z0 = 56;
const CHIM_Z1 = 70;
const CHIM_TOP_Y = 148;
const FLUE_X0 = 156;
const FLUE_X1 = 162;
const FLUE_Z0 = 60;
const FLUE_Z1 = 66;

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
  id: 'apothecary_herb_wash_trough',
  kind: 'herb_washing_cooling_trough',
  dryCarved: true,
  floorY: toWorldY(TROUGH_FLOOR_Y),
  rimY: toWorldY(TROUGH_RIM_Y),
  waterLevelY: toWorldY(TROUGH_RIM_Y - 2),
  bounds: Object.freeze({
    minX: toWorldX(TROUGH_X0 + 2),
    maxX: toWorldX(TROUGH_X1 - 2),
    minY: toWorldY(TROUGH_FLOOR_Y),
    maxY: toWorldY(TROUGH_RIM_Y),
    minZ: toWorldZ(TROUGH_Z0 + 2),
    maxZ: toWorldZ(TROUGH_Z1 - 2),
  }),
  inlet: Object.freeze({
    x: toWorldX(TROUGH_X0 + 2),
    y: toWorldY(TROUGH_RIM_Y + 3),
    z: toWorldZ(93),
    source: 'bamboo_rainwater_condenser_spout',
  }),
  outlet: Object.freeze({
    x: toWorldX(TROUGH_X1 - 2),
    y: toWorldY(TROUGH_FLOOR_Y + 1),
    z: toWorldZ(93),
    target: 'marsh_grate_overflow_drain',
  }),
});

const DECOCTION_HEARTH_SPEC = Object.freeze({
  id: 'apothecary_decoction_hearth',
  roomId: 'east_distillation_annex',
  kind: 'herb_decoction_alchemy_furnace',
  firebox: Object.freeze({
    x: toWorldX(159),
    y: toWorldY(DECK_Y + 4),
    z: toWorldZ(63),
    minX: toWorldX(152),
    maxX: toWorldX(165),
    minY: toWorldY(DECK_Y + 1),
    maxY: toWorldY(DECK_Y + 16),
    minZ: toWorldZ(57),
    maxZ: toWorldZ(71),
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

export const entryId = 'c3_mf_bld_stilted_bamboo_apothecary_hall';

export const spec = Object.freeze({
  id: entryId,
  name: '雾沼苦竹吊脚百草诊堂',
  nameEn: 'Mistfen Bitter-Bamboo Stilted Apothecary Hall',
  buildingRole: 'apothecary_hall',
  factionId: 'neutral_mistfen_apothecary_coven',
  lore: '专为雾沼潮湿瘴气地带营造的双层吊脚百草诊堂，底层以苍苔青石防潮墩柱与矮墙架空隔绝地湿，二层采用苦竹榫卯挑梁悬挑出宽敞晒药问诊廊，坡顶覆深褐蒲草与叠瓦并悬百草药香灯笼。',
  voxelSizeMeters: VS,
  grade: GRADE,
  stories: 2,
  storyHeightsMeters: Object.freeze([3.375, 2.875]),
  doorClearWidthM: 2.0,
  doorClearHeightM: 2.75,
  footprintMeters: Object.freeze({ width: 10.25, depth: 8.875 }),
  waterBasin: WATER_BASIN_SPEC,
  palette: Object.freeze({
    bluestoneDark: 0x42504a,
    bluestoneMid: 0x596962,
    warmLime: 0xcfcab8,
    warmLimeLight: 0xdfdace,
    bambooGreen: 0x758854,
    bambooAged: 0x5e6c43,
    purpleBamboo: 0x4a3945,
    floorPlank: 0x886c48,
    reedDark: 0x423327,
    reedMid: 0x564333,
    mossGreen: 0x4c6e46,
    bronze: 0xb88e44,
    copper: 0xc47b46,
    indigoCloth: 0x2c476b,
    madderCloth: 0x9c4943,
    jadeVial: 0x66c496,
    lanternGlow: 0xffc864,
    emberGlow: 0xff7a30,
  }),
});

export const facadePlan = Object.freeze({
  style: 'mistfen_coven_stilted_bamboo_double_eave_apothecary',
  primaryEntrance: 'south',
  facades: Object.freeze({
    south: Object.freeze({
      features: Object.freeze([
        'stilted_bluestone_landing_dock_and_bamboo_stairs',
        'arched_bamboo_portal_with_upturned_eave_and_herb_lanterns',
        'cantilevered_2f_herb_drying_balcony_with_indigo_madder_banners',
        'double_eave_hip_and_gable_roof_with_bronze_gourd_finial',
      ]),
    }),
    north: Object.freeze({
      features: Object.freeze([
        'elevated_marsh_bluestone_pilings_and_cross_braces',
        'stepped_stone_buttresses_and_bamboo_pilasters',
        '1f_and_2f_lattice_apothecary_windows',
        'double_eave_reed_shingle_roofline',
      ]),
    }),
    west: Object.freeze({
      features: Object.freeze([
        'west_covered_bamboo_herb_drying_veranda_and_racks',
        'cantilevered_2f_jetty_brackets_and_lattice_windows',
        'hip_and_gable_louvered_bamboo_gable_screen',
        'mossy_bluestone_marsh_stilts',
      ]),
    }),
    east: Object.freeze({
      features: Object.freeze([
        'east_distillation_and_herb_washing_annex',
        'tall_bluestone_and_bronze_decoction_chimney_with_hollow_flue',
        'glazed_apothecary_vial_windows',
        'upturned_double_eave_roof_corners',
      ]),
    }),
  }),
});

export const interiorMeta = Object.freeze({
  walkable: true,
  stories: 2,
  storyHeightsMeters: Object.freeze([3.375, 2.875]),
  plan: Object.freeze({
    entryDoor: Object.freeze({
      face: 'south',
      centerX: toWorldX(MHCX),
      floorY: toWorldY(DECK_Y),
      clearWidthM: 2.0,
      clearHeightM: 2.75,
    }),
    staircase: Object.freeze({
      fromFloor: 1,
      toFloor: 2,
      minX: toWorldX(36),
      maxX: toWorldX(48),
      minZ: toWorldZ(52),
      maxZ: toWorldZ(106),
      riseMeters: 3.375,
    }),
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'apothecary_consultation_hall_1f',
      name: '一楼百草问诊与药柜大堂',
      floor: 1,
      floorY: toWorldY(DECK_Y),
      ceilingY: toWorldY(F2_FLOOR_Y),
      bounds: Object.freeze({
        minX: toWorldX(MH_X0 + 5),
        maxX: toWorldX(MH_X1 - 5),
        minY: toWorldY(DECK_Y),
        maxY: toWorldY(F2_FLOOR_Y),
        minZ: toWorldZ(MH_Z0 + 5),
        maxZ: toWorldZ(MH_Z1 - 5),
      }),
      features: Object.freeze([
        'full_wall_hundred_herb_apothecary_cabinet',
        'consultation_counter_and_glazed_vial_shelves',
        'west_bamboo_oak_staircase',
      ]),
    }),
    Object.freeze({
      id: 'east_distillation_annex',
      name: '东翼煎药炼露与洗药偏阁',
      floor: 1,
      floorY: toWorldY(DECK_Y),
      ceilingY: toWorldY(76),
      bounds: Object.freeze({
        minX: toWorldX(MH_X1),
        maxX: toWorldX(EA_X1 - 4),
        minY: toWorldY(DECK_Y),
        maxY: toWorldY(76),
        minZ: toWorldZ(EA_Z0 + 4),
        maxZ: toWorldZ(EA_Z1 - 4),
      }),
      features: Object.freeze([
        'apothecary_decoction_hearth',
        'apothecary_herb_wash_trough',
        'copper_alembic_still',
      ]),
    }),
    Object.freeze({
      id: 'upper_herb_drying_loft_2f',
      name: '二楼阴干晾药与配药阁楼',
      floor: 2,
      floorY: toWorldY(F2_FLOOR_Y + 2),
      ceilingY: toWorldY(EAVES_Y),
      bounds: Object.freeze({
        minX: toWorldX(MH_X0 + 2),
        maxX: toWorldX(MH_X1 - 2),
        minY: toWorldY(F2_FLOOR_Y + 2),
        maxY: toWorldY(EAVES_Y),
        minZ: toWorldZ(MH_Z0 + 2),
        maxZ: toWorldZ(MH_Z1 - 2),
      }),
      features: Object.freeze([
        'cantilevered_south_herb_drying_balcony',
        'bamboo_drying_trays_and_study_table',
      ]),
    }),
  ]),
  waterBasins: Object.freeze([WATER_BASIN_SPEC]),
  facilities: Object.freeze({
    hearths: Object.freeze([DECOCTION_HEARTH_SPEC]),
  }),
});

function pickBluestone(y, coarse) {
  if (coarse) return 0x42504a;
  return Math.floor(y / 5) % 2 === 0 ? 0x42504a : 0x596962;
}

function pickLime(y, coarse) {
  if (coarse) return 0xcfcab8;
  return Math.floor(y / 10) % 2 === 0 ? 0xcfcab8 : 0xdfdace;
}

function pickReed(y, coarse) {
  if (coarse) return 0x564333;
  return Math.floor(y / 3) % 2 === 0 ? 0x564333 : 0x423327;
}

function setBox(g, x0, y0, z0, x1, y1, z1, color, key) {
  const ix0 = Math.max(0, Math.floor(Math.min(x0, x1)));
  const ix1 = Math.min(W - 1, Math.floor(Math.max(x0, x1)));
  const iy0 = Math.max(0, Math.floor(Math.min(y0, y1)));
  const iy1 = Math.min(H - 1, Math.floor(Math.max(y0, y1)));
  const iz0 = Math.max(0, Math.floor(Math.min(z0, z1)));
  const iz1 = Math.min(D - 1, Math.floor(Math.max(z0, z1)));
  const resolvedKey = key || 'timber';
  for (let y = iy0; y <= iy1; y++) {
    for (let z = iz0; z <= iz1; z++) {
      for (let x = ix0; x <= ix1; x++) {
        g.set(x, y, z, color, resolvedKey);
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

const P_BLUESTONE = paint('ashlar', 0x526068); // marsh_bluestone_pier
const P_LIME = paint('plaster', 0xe2dac8); // apothecary_lime_plaster

function setBandedBluestone(g, x0, y0, z0, x1, y1, z1, coarse) {
  const ix0 = Math.max(0, Math.floor(Math.min(x0, x1)));
  const ix1 = Math.min(W - 1, Math.floor(Math.max(x0, x1)));
  const iy0 = Math.max(0, Math.floor(Math.min(y0, y1)));
  const iy1 = Math.min(H - 1, Math.floor(Math.max(y0, y1)));
  const iz0 = Math.max(0, Math.floor(Math.min(z0, z1)));
  const iz1 = Math.min(D - 1, Math.floor(Math.max(z0, z1)));
  for (let y = iy0; y <= iy1; y++) {
    for (let z = iz0; z <= iz1; z++) {
      for (let x = ix0; x <= ix1; x++) {
        g.set(x, y, z, coarse ? pickBluestone(y, true) : P_BLUESTONE(x, y, z), 'ashlar');
      }
    }
  }
}

function setBandedLime(g, x0, y0, z0, x1, y1, z1, coarse) {
  const ix0 = Math.max(0, Math.floor(Math.min(x0, x1)));
  const ix1 = Math.min(W - 1, Math.floor(Math.max(x0, x1)));
  const iy0 = Math.max(0, Math.floor(Math.min(y0, y1)));
  const iy1 = Math.min(H - 1, Math.floor(Math.max(y0, y1)));
  const iz0 = Math.max(0, Math.floor(Math.min(z0, z1)));
  const iz1 = Math.min(D - 1, Math.floor(Math.max(z0, z1)));
  for (let y = iy0; y <= iy1; y++) {
    for (let z = iz0; z <= iz1; z++) {
      for (let x = ix0; x <= ix1; x++) {
        g.set(x, y, z, coarse ? pickLime(y, true) : P_LIME(x, y, z), 'plaster');
      }
    }
  }
}

function addBambooLatticeWindow(g, face, plane, uCenter, vBottom, w, h, coarse, glassPanes, showVials) {
  const stamp = wallFrame(g, face, plane);
  const hw = Math.floor(w / 2);
  const u0 = uCenter - hw;
  const u1 = uCenter + hw;
  const v0 = vBottom;
  const v1 = vBottom + h;

  for (let v = v0; v <= v1; v++) {
    for (let u = u0; u <= u1; u++) {
      for (let d = -4; d <= 2; d++) {
        if (face === 'front') g.clear(u, v, plane + d);
        else if (face === 'rear') g.clear(u, v, plane - d);
        else if (face === 'right') g.clear(plane + d, v, u);
        else g.clear(plane - d, v, u);
      }
    }
  }

  // Purple-bamboo sill & bitter-bamboo outer frame
  stamp(u0 - 2, v0 - 2, -1, u1 + 2, v0, 3, 0x4a3945, 'wood');
  stamp(u0 - 2, v1, -1, u1 + 2, v1 + 2, 3, 0x4a3945, 'wood');
  stamp(u0 - 2, v0, -1, u0 - 1, v1, 2, 0x758854, 'wood');
  stamp(u1 + 1, v0, -1, u1 + 2, v1, 2, 0x758854, 'wood');

  if (!coarse) {
    stamp(uCenter, v0 + 1, -1, uCenter, v1 - 1, 0, 0x758854, 'wood');
    const vm = Math.floor((v0 + v1) * 0.5);
    stamp(u0 + 1, vm, -1, u1 - 1, vm, 0, 0x758854, 'wood');
    if (showVials) {
      // Jade & amber glazed apothecary vials arrayed on interior sill
      stamp(u0 + 2, v0 + 1, -3, u0 + 4, v0 + 4, -2, 0x66c496, undefined);
      stamp(u1 - 4, v0 + 1, -3, u1 - 2, v0 + 5, -2, 0xffc864, 'glow');
    }
  }

  const paneW = +((w - 1) * VS).toFixed(4);
  const paneH = +((h - 1) * VS).toFixed(4);
  const cy = toWorldY((v0 + v1) * 0.5);
  if (face === 'front') {
    glassPanes.push({
      position: [toWorldX(uCenter), cy, toWorldZ(plane - 1.0)],
      rotation: [0, 0, 0],
      size: [paneW, paneH],
      tint: 0xc2e6d8,
    });
  } else if (face === 'rear') {
    glassPanes.push({
      position: [toWorldX(uCenter), cy, toWorldZ(plane + 1.0)],
      rotation: [0, Math.PI, 0],
      size: [paneW, paneH],
      tint: 0xc2e6d8,
    });
  } else if (face === 'right') {
    glassPanes.push({
      position: [toWorldX(plane - 1.0), cy, toWorldZ(uCenter)],
      rotation: [0, Math.PI / 2, 0],
      size: [paneW, paneH],
      tint: 0xc2e6d8,
    });
  } else {
    glassPanes.push({
      position: [toWorldX(plane + 1.0), cy, toWorldZ(uCenter)],
      rotation: [0, -Math.PI / 2, 0],
      size: [paneW, paneH],
      tint: 0xc2e6d8,
    });
  }
}

function buildApothecaryVoxels(lodLevel) {
  const coarse = lodLevel >= 1;
  const g = grid(W, H, D, VS);
  g.materialKeys[0] = 'timber';
  g._matIndexByKey.clear();
  g._matIndexByKey.set('timber', 1);
  const glassPanes = [];
  const clothParts = [];

  // 1. Deep Grounded Marsh Bluestone Foundation (Y: 0..16 = -1.0m to 0.0m) & Stilted Pilings (Y: 16..28)
  setBandedBluestone(g, 14, 0, 30, EA_X1 + 2, GROUND_Y, 134, coarse);
  setBandedBluestone(g, MHCX - 24, 0, 130, MHCX + 24, GROUND_Y, 158, coarse);

  // Stilted marsh bluestone piling piers elevating the apothecary deck (Y: 16..27)
  const stiltXs = [18, 32, 60, 88, 116, 144, 172];
  const stiltZs = [36, 66, 96, 124];
  for (const sx of stiltXs) {
    for (const sz of stiltZs) {
      if (sx === 18 && (sz < 46 || sz > 116)) continue;
      if (sx === 172 && (sz < 52 || sz > 110)) continue;
      setBandedBluestone(g, sx - 3, GROUND_Y, sz - 3, sx + 3, DECK_Y - 2, sz + 3, coarse);
      // Damp marsh moss collar around piling base
      setBox(g, sx - 4, GROUND_Y, sz - 4, sx + 4, GROUND_Y + 2, sz + 4, 0x4c6e46, undefined);
    }
  }
  // Low damp-proof bluestone dwarf wall under main hall core + bitter-bamboo cross-braces
  setBandedBluestone(g, MH_X0 + 4, GROUND_Y, MH_Z0 + 4, MH_X1 - 4, DECK_Y - 3, MH_Z1 - 4, coarse);
  // Heavy bitter-bamboo floor girders supporting elevated plank deck (Y: 26..28)
  setBox(g, 16, DECK_Y - 2, 46, MH_X0, DECK_Y, 116, 0x886c48, 'wood');
  setBox(g, MH_X0 - 2, DECK_Y - 2, MH_Z0 - 2, MH_X1 + 2, DECK_Y, MH_Z1 + 6, 0x886c48, 'wood');
  setBox(g, MH_X1, DECK_Y - 2, EA_Z0 - 2, EA_X1 + 2, DECK_Y, EA_Z1 + 2, 0x886c48, 'wood');
  // South elevated landing dock & stepped timber-and-bluestone entry stairs (Z: 132..156)
  setBox(g, MHCX - 20, DECK_Y - 2, MH_Z1 + 4, MHCX + 20, DECK_Y, 142, 0x886c48, 'wood');
  setBandedBluestone(g, MHCX - 20, GROUND_Y, 134, MHCX - 15, DECK_Y - 2, 140, coarse);
  setBandedBluestone(g, MHCX + 15, GROUND_Y, 134, MHCX + 20, DECK_Y - 2, 140, coarse);
  for (let s = 0; s < 6; s++) {
    const sy = DECK_Y - 2 - s * 2;
    const sz = 143 + s * 2;
    setBox(g, MHCX - 16, GROUND_Y, sz, MHCX + 16, sy, sz + 2, 0x886c48, 'wood');
  }

  // 2. 1F Main Apothecary Hall (X: 30..146, Z: 34..126, Y: 28..82)
  setBandedLime(g, MH_X0, DECK_Y + 1, MH_Z0, MH_X1, F2_FLOOR_Y, MH_Z1, coarse);
  setBandedBluestone(g, MH_X0 - 1, DECK_Y + 1, MH_Z0 - 1, MH_X1 + 1, 41, MH_Z1 + 1, coarse);
  clearBox(g, MH_X0 + 5, DECK_Y + 1, MH_Z0 + 5, MH_X1 - 5, F2_FLOOR_Y - 1, MH_Z1 - 5);

  // Bitter-bamboo corner culms, intermediate pilasters & purple-bamboo horizontal beams
  for (const [px, pz] of [
    [MH_X0 - 1, MH_Z0 - 1],
    [MH_X1 - 3, MH_Z0 - 1],
    [MH_X0 - 1, MH_Z1 - 3],
    [MH_X1 - 3, MH_Z1 - 3],
  ]) {
    setBox(g, px, DECK_Y + 1, pz, px + 4, F2_FLOOR_Y, pz + 4, 0x4a3945, 'wood');
  }
  for (const tx of [60, 116]) {
    setBox(g, tx - 1, DECK_Y + 1, MH_Z0 - 1, tx + 1, F2_FLOOR_Y, MH_Z0, 0x758854, 'wood');
    setBox(g, tx - 1, DECK_Y + 1, MH_Z1, tx + 1, F2_FLOOR_Y, MH_Z1 + 1, 0x758854, 'wood');
  }
  setBox(g, MH_X0 - 1, 42, MH_Z0 - 1, MH_X1 + 1, 44, MH_Z1 + 1, 0x4a3945, 'wood');
  clearBox(g, MH_X0 + 4, 41, MH_Z0 + 4, MH_X1 - 4, 45, MH_Z1 - 4);

  // South Arched Bamboo Portal (clear width 2.0m, clear height 2.75m) + Upturned Porch Eave & Lanterns
  clearBox(g, MHCX - 16, DECK_Y + 1, MH_Z1 - 6, MHCX + 16, 72, MH_Z1 + 3);
  const f1FrontStamp = wallFrame(g, 'front', MH_Z1);
  archRing(f1FrontStamp, {
    center: MHCX,
    spring: 60,
    radius: 16,
    thickness: 3,
    depth: 4,
    stone: 0x758854,
    joint: 0x4a3945,
    key: 0xb88e44,
  });
  // Twin glowing amber herb-lanterns flanking portal
  for (const lx of [MHCX - 20, MHCX + 20]) {
    setBox(g, lx, 60, MH_Z1 + 4, lx, 64, MH_Z1 + 4, 0xb88e44, 'metal');
    setBox(g, lx - 1, 55, MH_Z1 + 3, lx + 1, 59, MH_Z1 + 5, 0xffc864, 'glow');
  }

  // Stepped bluestone buttresses on North & South 1F facades
  const f1RearStamp = wallFrame(g, 'rear', MH_Z0);
  steppedPier(f1RearStamp, { center: 46, base: GROUND_Y, spring: 76, half: 3, stone: 0x596962, trim: 0x758854 });
  steppedPier(f1RearStamp, { center: 88, base: GROUND_Y, spring: 76, half: 3, stone: 0x596962, trim: 0x758854 });
  steppedPier(f1RearStamp, { center: 130, base: GROUND_Y, spring: 76, half: 3, stone: 0x596962, trim: 0x758854 });

  // 1F Glazed Apothecary Vial Showcase Windows
  addBambooLatticeWindow(g, 'front', MH_Z1, 46, 46, 14, 20, coarse, glassPanes, true);
  addBambooLatticeWindow(g, 'front', MH_Z1, 130, 46, 14, 20, coarse, glassPanes, true);
  addBambooLatticeWindow(g, 'rear', MH_Z0, 67, 46, 14, 20, coarse, glassPanes, false);
  addBambooLatticeWindow(g, 'rear', MH_Z0, 109, 46, 14, 20, coarse, glassPanes, false);
  addBambooLatticeWindow(g, 'left', MH_X0, 62, 46, 14, 20, coarse, glassPanes, true);
  addBambooLatticeWindow(g, 'left', MH_X0, 98, 46, 14, 20, coarse, glassPanes, true);

  // 3. West Covered Herb-Drying Bamboo Veranda (X: 16..30, Z: 46..116)
  for (const pz of [48, 70, 92, 114]) {
    setBox(g, 17, DECK_Y + 1, pz - 1, 19, 72, pz + 1, 0x758854, 'wood');
  }
  setBox(g, 17, DECK_Y + 8, 48, 19, DECK_Y + 10, 114, 0x4a3945, 'wood');
  // Bamboo herb-drying racks on west veranda
  for (const rz of [54, 76, 98]) {
    setBox(g, 21, DECK_Y + 1, rz, 28, DECK_Y + 12, rz + 10, 0x5e6c43, 'wood');
    setBox(g, 22, DECK_Y + 13, rz + 1, 27, DECK_Y + 14, rz + 9, 0x4c6e46, undefined);
  }
  // West veranda lean-to reed roof
  for (let s = 0; s <= 16; s++) {
    const ry = 72 + Math.floor(s * 0.55);
    setBox(g, 14 + s, ry - 1, 44, 14 + s, ry, 118, pickReed(ry, coarse), undefined);
  }

  // 4. East Distillation & Herb-Washing Annex (X: 146..176, Z: 52..110, Y: 28..76)
  setBandedLime(g, MH_X1, DECK_Y + 1, EA_Z0, EA_X1, 74, EA_Z1, coarse);
  setBandedBluestone(g, MH_X1, DECK_Y + 1, EA_Z0 - 1, EA_X1 + 1, 41, EA_Z1 + 1, coarse);
  clearBox(g, MH_X1 - 5, DECK_Y + 1, EA_Z0 + 4, EA_X1 - 4, 72, EA_Z1 - 4);
  // Open arched passage from 1F Main Hall into East Annex
  clearBox(g, MH_X1 - 6, DECK_Y + 1, 72, MH_X1 + 2, 64, 92);
  // Sloped reed roof over East Annex
  for (let s = 0; s <= 32; s++) {
    const ry = 74 + Math.floor((32 - s) * 0.48);
    setBox(g, MH_X1 + s, ry - 1, EA_Z0 - 2, MH_X1 + s, ry, EA_Z1 + 2, pickReed(ry, coarse), undefined);
  }
  addBambooLatticeWindow(g, 'right', EA_X1, 88, 44, 14, 18, coarse, glassPanes, true);
  addBambooLatticeWindow(g, 'front', EA_Z1, 161, 44, 12, 18, coarse, glassPanes, false);

  // Dry-Carved Bluestone Herb-Washing & Cooling Trough (STRICTLY ZERO BAKED WATER VOXELS)
  setBandedBluestone(g, TROUGH_X0, DECK_Y + 1, TROUGH_Z0, TROUGH_X1, TROUGH_RIM_Y, TROUGH_Z1, coarse);
  setBox(g, TROUGH_X0, TROUGH_RIM_Y, TROUGH_Z0, TROUGH_X1, TROUGH_RIM_Y + 1, TROUGH_Z1, 0x758854, 'wood');
  clearBox(g, TROUGH_X0 + 2, TROUGH_FLOOR_Y + 1, TROUGH_Z0 + 2, TROUGH_X1 - 2, TROUGH_RIM_Y + 2, TROUGH_Z1 - 2);
  // Bamboo condenser spout over dry trough
  setBox(g, TROUGH_X0, TROUGH_RIM_Y + 2, 92, TROUGH_X0 + 4, TROUGH_RIM_Y + 4, 94, 0x758854, 'wood');

  // Decoction Alchemy Furnace & Continuous Hollow-Flue Stone/Bronze Chimney
  setBandedBluestone(g, CHIM_X0, GROUND_Y, CHIM_Z0, CHIM_X1, 74, CHIM_Z1, coarse);
  setBandedBluestone(g, CHIM_X0 + 1, 75, CHIM_Z0 + 1, CHIM_X1 - 1, CHIM_TOP_Y - 5, CHIM_Z1 - 1, coarse);
  // Tiered bronze chimney cap (open center for flue!)
  setBox(g, CHIM_X0 - 1, CHIM_TOP_Y - 4, CHIM_Z0 - 1, CHIM_X1 + 1, CHIM_TOP_Y, CHIM_Z1 + 1, 0xb88e44, 'metal');
  // Firebox opening on south face of furnace + copper alembic dome beside flue
  clearBox(g, 155, DECK_Y + 1, 61, 163, DECK_Y + 14, 71);
  setBox(g, 156, DECK_Y + 1, 62, 162, DECK_Y + 2, 66, 0x42504a, undefined);
  setBox(g, 157, DECK_Y + 2, 63, 161, DECK_Y + 3, 65, 0xff7a30, 'glow');
  setBox(g, 154, DECK_Y + 13, 66, 164, DECK_Y + 22, 74, 0xc47b46, 'metal');
  // CRITICAL: True continuous hollow vertical smoke flue from firebox through bronze chimney cap
  clearBox(g, FLUE_X0, DECK_Y + 5, FLUE_Z0, FLUE_X1, CHIM_TOP_Y + 2, FLUE_Z1);

  // 5. 2F Jettied Cantilevered Herb-Drying Gallery & Upper Apothecary Loft (Y: 82..128)
  const J2_X0 = MH_X0 - 4;
  const J2_X1 = MH_X1 + 4;
  const J2_Z0 = MH_Z0 - 4;
  const J2_Z1 = MH_Z1 + 10; // wide south cantilevered herb-drying balcony!

  setBox(g, J2_X0, F2_FLOOR_Y, J2_Z0, J2_X1, F2_FLOOR_Y + 2, J2_Z1, 0x886c48, 'wood');
  // Angled bitter-bamboo cantilever corbel brackets supporting 2F overhang
  const brkStep = coarse ? 18 : 12;
  for (let x = MH_X0 + 4; x <= MH_X1 - 4; x += brkStep) {
    setBox(g, x, F2_FLOOR_Y - 5, MH_Z1, x + 2, F2_FLOOR_Y, MH_Z1 + 8, 0x758854, 'wood');
    setBox(g, x, F2_FLOOR_Y - 4, MH_Z0 - 4, x + 2, F2_FLOOR_Y, MH_Z0, 0x758854, 'wood');
  }
  // South cantilevered balcony lattice railing
  setBox(g, J2_X0, F2_FLOOR_Y + 9, J2_Z1 - 1, J2_X1, F2_FLOOR_Y + 11, J2_Z1, 0x4a3945, 'wood');
  for (let x = J2_X0; x <= J2_X1; x += 8) {
    setBox(g, x, F2_FLOOR_Y + 3, J2_Z1 - 1, x + 1, F2_FLOOR_Y + 9, J2_Z1, 0x758854, 'wood');
  }
  // Lower sweeping skirt eave around south & north 1F/2F transition
  for (let s = 0; s < 6; s++) {
    setBox(g, J2_X0 - 4, 80 - s, J2_Z0 - 4 - s, J2_X1 + 4, 81 - s, J2_Z0 - 2 - s, pickReed(80 - s, coarse), undefined);
  }

  // 2F Walls (set back slightly from south balcony edge: Z: J2_Z0..MH_Z1)
  setBandedLime(g, J2_X0, F2_FLOOR_Y + 3, J2_Z0, J2_X1, EAVES_Y, MH_Z1, coarse);
  clearBox(g, J2_X0 + 5, F2_FLOOR_Y + 3, J2_Z0 + 5, J2_X1 - 5, EAVES_Y - 2, MH_Z1 - 5);
  // Purple-bamboo 2F corner columns & eaves fascia
  for (const [px, pz] of [
    [J2_X0 - 1, J2_Z0 - 1],
    [J2_X1 - 3, J2_Z0 - 1],
    [J2_X0 - 1, MH_Z1 - 3],
    [J2_X1 - 3, MH_Z1 - 3],
  ]) {
    setBox(g, px, F2_FLOOR_Y + 3, pz, px + 4, EAVES_Y, pz + 4, 0x4a3945, 'wood');
  }
  setBox(g, J2_X0 - 2, EAVES_Y - 2, J2_Z0 - 2, J2_X1 + 2, EAVES_Y, MH_Z1 + 2, 0x4a3945, 'wood');
  clearBox(g, J2_X0 + 4, EAVES_Y - 3, J2_Z0 + 4, J2_X1 - 4, EAVES_Y + 1, MH_Z1 - 4);

  // 2F Glazed Apothecary Windows & Balcony Access Doorway
  clearBox(g, MHCX - 10, F2_FLOOR_Y + 3, MH_Z1 - 6, MHCX + 10, 114, MH_Z1 + 2);
  addBambooLatticeWindow(g, 'front', MH_Z1, 50, 94, 16, 20, coarse, glassPanes, true);
  addBambooLatticeWindow(g, 'front', MH_Z1, 126, 94, 16, 20, coarse, glassPanes, true);
  addBambooLatticeWindow(g, 'rear', J2_Z0, 56, 94, 16, 20, coarse, glassPanes, false);
  addBambooLatticeWindow(g, 'rear', J2_Z0, 120, 94, 16, 20, coarse, glassPanes, false);
  addBambooLatticeWindow(g, 'left', J2_X0, 80, 94, 18, 20, coarse, glassPanes, false);
  addBambooLatticeWindow(g, 'right', J2_X1, 80, 94, 18, 20, coarse, glassPanes, false);

  // 6. Signature Upturned Hip-and-Gable Reed & Shingle Roof (重檐歇山顶, Y: 128..174)
  for (let step = 0; step <= 44; step++) {
    const ry = EAVES_Y + step;
    const zInset = Math.floor(step * 1.15);
    const xInset = step < 18 ? Math.floor(step * 0.9) : 16;
    const rx0 = J2_X0 - 8 + xInset;
    const rx1 = J2_X1 + 8 - xInset;
    const rz0 = J2_Z0 - 10 + zInset;
    const rz1 = J2_Z1 + 6 - zInset;
    if (rz0 > rz1 || rx0 > rx1) break;
    const rCol = pickReed(ry, coarse);
    setBox(g, rx0, ry, rz0, rx1, ry + 1, rz0 + 2, rCol, undefined);
    setBox(g, rx0, ry, rz1 - 2, rx1, ry + 1, rz1, rCol, undefined);
    setBox(g, rx0, ry, rz0, rx0 + 2, ry + 1, rz1, rCol, undefined);
    setBox(g, rx1 - 2, ry, rz0, rx1, ry + 1, rz1, rCol, undefined);
    // Bamboo louvered gable infill on West & East upper gable triangles (step >= 18)
    if (step >= 18 && step % 3 === 0) {
      setBox(g, rx0 + 2, ry, rz0 + 2, rx0 + 4, ry + 1, rz1 - 2, 0x758854, 'wood');
      setBox(g, rx1 - 4, ry, rz0 + 2, rx1 - 2, ry + 1, rz1 - 2, 0x758854, 'wood');
    }
  }
  // Upturned purple-bamboo corner eaves tips
  for (const [ex, ez] of [
    [J2_X0 - 8, J2_Z0 - 10],
    [J2_X1 + 6, J2_Z0 - 10],
    [J2_X0 - 8, J2_Z1 + 4],
    [J2_X1 + 6, J2_Z1 + 4],
  ]) {
    setBox(g, ex, EAVES_Y + 1, ez, ex + 2, EAVES_Y + 4, ez + 2, 0x4a3945, 'wood');
  }
  // Bronze ridge crest & central medicine-gourd finial (Y: 171..186)
  setBox(g, J2_X0 + 8, 171, MHCZ - 1, J2_X1 - 8, 174, MHCZ + 1, 0xb88e44, 'metal');
  setBox(g, MHCX - 3, 174, MHCZ - 3, MHCX + 3, 179, MHCZ + 3, 0xb88e44, 'metal');
  setBox(g, MHCX - 2, 180, MHCZ - 2, MHCX + 2, 184, MHCZ + 2, 0xc47b46, 'metal');
  setBox(g, MHCX - 1, 184, MHCZ - 1, MHCX + 1, 187, MHCZ + 1, 0xb88e44, 'metal');

  // 7. Walkable Interior: Full-Wall Hundred-Herb Cabinet, Consultation Counter & Bamboo Staircase
  // 1F North full-wall hundred-herb apothecary cabinet with bronze pulls
  setBox(g, 52, DECK_Y + 1, MH_Z0 + 6, 134, DECK_Y + 34, MH_Z0 + 13, 0x4a3945, 'wood');
  if (!coarse) {
    for (let y = DECK_Y + 5; y <= DECK_Y + 30; y += 6) {
      for (let x = 56; x <= 130; x += 8) {
        g.set(x, y, MH_Z0 + 14, 0xb88e44, 'metal');
      }
    }
  }
  // Consultation counter
  setBox(g, 66, DECK_Y + 1, 86, 114, DECK_Y + 11, 94, 0x886c48, 'wood');
  setBox(g, 74, DECK_Y + 12, 88, 78, DECK_Y + 15, 92, 0x66c496, undefined);

  // Walkable bamboo-oak staircase along west interior wall (1F -> 2F)
  clearBox(g, 35, F2_FLOOR_Y, 50, 49, F2_FLOOR_Y + 4, 108);
  for (let s = 0; s < 18; s++) {
    const sy = DECK_Y + 1 + s * 3;
    const sz = 104 - s * 3;
    setBox(g, 36, DECK_Y + 1, sz - 2, 48, sy + 2, sz, 0x886c48, 'wood');
    setBox(g, 48, sy + 2, sz - 2, 49, sy + 10, sz, 0x758854, 'wood');
  }

  // 8. Four Indigo & Madder Dyed Herb Banners (clothParts strictly pin: 'top')
  clothParts.push(
    {
      position: [toWorldX(48), toWorldY(80), toWorldZ(J2_Z1 + 2)],
      rotation: [0, 0, 0],
      size: [0.65, 2.0],
      tint: 0x2c476b,
      pin: 'top',
      amplitude: 0.08,
      phase: 0.0,
    },
    {
      position: [toWorldX(128), toWorldY(80), toWorldZ(J2_Z1 + 2)],
      rotation: [0, 0, 0],
      size: [0.65, 2.0],
      tint: 0x9c4943,
      pin: 'top',
      amplitude: 0.08,
      phase: 1.6,
    },
    {
      position: [toWorldX(15), toWorldY(68), toWorldZ(66)],
      rotation: [0, -Math.PI / 2, 0],
      size: [0.6, 1.75],
      tint: 0x2c476b,
      pin: 'top',
      amplitude: 0.08,
      phase: 3.1,
    },
    {
      position: [toWorldX(15), toWorldY(68), toWorldZ(96)],
      rotation: [0, -Math.PI / 2, 0],
      size: [0.6, 1.75],
      tint: 0x9c4943,
      pin: 'top',
      amplitude: 0.08,
      phase: 4.5,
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


export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'apothecary_herb_wash_trough',
    closedShell: true,
    initialMass: 0,
    capacityL: 328,
    spillRimY: toWorldY(TROUGH_RIM_Y),
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'apothecary_herb_wash_trough_top',
        kind: 'open_top',
        localPos: Object.freeze({ x: toWorldX((TROUGH_X0 + TROUGH_X1) * 0.5), y: toWorldY(TROUGH_RIM_Y), z: toWorldZ((TROUGH_Z0 + TROUGH_Z1) * 0.5) }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.375,
      }),
    ]),
  }),
]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'apothecary_portal_station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(MHCX), y: 0, z: toWorldZ(MH_Z1) + 2.2 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(MHCX), y: toWorldY(DECK_Y), z: toWorldZ(MH_Z1) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(MHCX), y: 0, z: toWorldZ(MH_Z1) + 2.2 }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'apothecary_consultation',
      kind: 'station',
      domain: 'apothecary_service',
      socket: 'apothecary_portal_station',
      at: Object.freeze([toWorldX(MHCX), toWorldY(DECK_Y), toWorldZ(MH_Z1)]),
    }),
  ]),
});

export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10.375,10.75,8.6875],"options":["plan_primary","plan_alt"]},{"id":"west_bamboo_stair","kind":"stair","at":[-3.375,0.75,0.75],"yaw":0,"sizeM":[1.5,3.75,7],"options":["stair_bamboo"]},{"id":"finish_trim","kind":"wall","at":[-0.5,0.75,-0.375],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_lime","trim_weathered"]},{"id":"west_bamboo_stair_alt","kind":"stair","at":[3.375,0.75,0.75],"yaw":0,"sizeM":[1.5,3.75,7],"options":["stair_bamboo_alt"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"apothecary_consultation_hall_1f","floorId":0,"kind":"hall","x":-0.5,"z":-0.375,"hx":3.3125,"hz":2.5625,"floorY":0.75,"ceiling":3.375},{"roomId":"east_distillation_annex","floorId":0,"kind":"workshop","x":3.9375,"z":-0.3125,"hx":0.8125,"hz":1.5625,"floorY":0.75,"ceiling":3},{"roomId":"upper_herb_drying_loft_2f","floorId":1,"kind":"loft","x":-0.5,"z":-0.375,"hx":3.5,"hz":2.75,"floorY":4.25,"ceiling":2.75}],"connectors":[{"id":"annex_passage","kind":"doorway","from":"apothecary_consultation_hall_1f","to":"east_distillation_annex","points":[[2.8125,0.75,-0.3125],[3.125,0.75,-0.3125]]},{"id":"west_bamboo_stair","kind":"stair","from":"apothecary_consultation_hall_1f","to":"upper_herb_drying_loft_2f"}],"targets":[{"id":"consultation_focus","kind":"room","at":[-0.5,0.75,-0.375]},{"id":"annex_focus","kind":"room","at":[3.9375,0.75,-0.3125]},{"id":"loft_focus","kind":"room","at":[-0.5,4.25,-0.375]}],"parts":[{"id":"finish_trim","roomId":"apothecary_consultation_hall_1f"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"apothecary_consultation_hall_1f","floorId":0,"kind":"hall","x":0.5,"z":-0.375,"hx":3.3125,"hz":2.5625,"floorY":0.75,"ceiling":3.375},{"roomId":"east_distillation_annex","floorId":0,"kind":"workshop","x":-3.9375,"z":-0.3125,"hx":0.8125,"hz":1.5625,"floorY":0.75,"ceiling":3},{"roomId":"upper_herb_drying_loft_2f","floorId":1,"kind":"loft","x":0.5,"z":-0.375,"hx":3.5,"hz":2.75,"floorY":4.25,"ceiling":2.75}],"connectors":[{"id":"annex_passage_alt","kind":"doorway","from":"apothecary_consultation_hall_1f","to":"east_distillation_annex","points":[[-2.8125,0.75,-0.3125],[-3.125,0.75,-0.3125]]},{"id":"west_bamboo_stair_alt","kind":"stair","from":"apothecary_consultation_hall_1f","to":"upper_herb_drying_loft_2f"}],"targets":[{"id":"consultation_focus","kind":"room","at":[0.5,0.75,-0.375]},{"id":"annex_focus","kind":"room","at":[-3.9375,0.75,-0.3125]},{"id":"loft_focus","kind":"room","at":[0.5,4.25,-0.375]}],"parts":[{"id":"finish_trim","roomId":"apothecary_consultation_hall_1f"}]},{"id":"stair_bamboo","kind":"stair","widthM":0.75,"points":[[0,0,0],[0,3.5,-2.5]]},{"id":"trim_lime","kind":"wall","material":"plaster"},{"id":"trim_weathered","kind":"wall","material":"ashlar"},{"id":"stair_bamboo_alt","kind":"stair","widthM":0.75,"points":[[0,0,0],[0,3.5,-2.5]]}]};

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const lodLevel = ctx?.lodLevel ?? 0;
  const { g, glassPanes, clothParts } = buildApothecaryVoxels(lodLevel);
  ctx.inspectGrid?.(g, 'root');

  const kineticMetadata = Object.freeze({
    bambooWindChimes: Object.freeze({
      mode: 'oscillate',
      axis: Object.freeze([0, 0, 1]),
      pivot: Object.freeze([toWorldX(MHCX), toWorldY(126), toWorldZ(MH_Z1 + 10)]),
      amplitudeRad: 0.12,
      periodSeconds: 3.8,
    }),
    hangingHerbBaskets: Object.freeze({
      mode: 'oscillate',
      axis: Object.freeze([1, 0, 0]),
      pivot: Object.freeze([toWorldX(22), toWorldY(68), toWorldZ(80)]),
      amplitudeRad: 0.07,
      periodSeconds: 4.6,
    }),
  });

  const handle = finish(id, g, ctx, {
    interiorMeta,
    interiorMode: 'walkable',
    shellSpec: spec,
    foundationMeta: {
      minY: ORIGIN_Y,
      groundY: 0,
      plinthHeightM: 0.75,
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

  handle.fluidContainers = fluidContainers;
  handle.interactionSockets = interactionSockets;
  handle.furnishingMeta = furnishingMeta;
  handle.atomicSpec = atomicSpec;
  handle.roomKit = roomKit;
  return handle;
}

const _ROOMKIT_FLOORS = Object.freeze([0,1]);
export function build(...args) {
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
