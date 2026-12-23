/**
 * c3_ms_bld_abbey_meadery_cloister — 修道院蜂蜜酒坊回廊 (Golden-Ear Abbey Meadery Cloister)
 * LA31 Seat 10 standalone mastercraft module (pure-local, zero-conflict).
 *
 * Architectural highlights:
 * - Deep grounded warm-limestone plinth (minY = -1.0m) enclosing a complete monastic courtyard compound
 * - South arched gatehouse portal with golden honeycomb crest, flanking crimson-terracotta pitched wings,
 *   and east/west shaded limestone cloister arcades lined with oak mead aging casks
 * - Central herb-and-moss cloister garth with a dry-carved octagonal limestone bottle-washing and brewing
 *   cistern basin (strictly zero baked water voxels; full waterBasin registration in spec and interiorMeta)
 * - Towering 2-story north abbey meadery nave with stepped Gothic buttresses, stained-glass rose window,
 *   crimson-terracotta roof, copper cupola lantern, and walkable oak staircase to the 2F loft
 * - Burnished-copper honey-boiling kettle hearth with true continuous hollow vertical stone chimney flue
 *   rising unobstructed through the chimney cap (registered in interiorMeta.facilities.hearths)
 * - 4 abbey crimson-and-gold banners (clothParts strictly pin: 'top'); hoist/weathervane/chandelier
 *   motion specs stored in kineticMetadata with kineticParts strictly empty
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
// Semantic material surface alignment: docs/architecture_research/semantic_material_table.json
const LIMESTONE_PAINT = paint('ashlar', 0xe4dac9);
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

const VS = 1 / 16;
const GRADE = 16;
const ORIGIN_Y = -1.0;
const GROUND_Y = 16;

const W = 192;
const H = 188;
const D = 176;

const CX = 96;
const CZ = 88;

const DECK_Y = 22;
const F2_FLOOR_Y = 74;
const NAVE_EAVES_Y = 118;
const CLOISTER_EAVES_Y = 66;

// North Abbey Meadery Nave (X: 16..176, Z: 20..76)
const NV_X0 = 16;
const NV_X1 = 176;
const NV_Z0 = 20;
const NV_Z1 = 76;

// Cloister Compound Bounds (X: 16..176, Z: 76..156)
const CL_Z1 = 156;
const WC_X1 = 44;
const EC_X0 = 148;

// Central Dry-Carved Octagonal Cistern Basin (Courtyard Garth)
const BASIN_CX = 96;
const BASIN_CZ = 114;
const BASIN_FLOOR_Y = 23;
const BASIN_RIM_Y = 32;
const BASIN_INNER_R = 11;

// Northeast Copper Kettle Hearth & Continuous Hollow-Flue Stone Chimney
const CHIM_X0 = 144;
const CHIM_X1 = 160;
const CHIM_Z0 = 12;
const CHIM_Z1 = 28;
const CHIM_TOP_Y = 176;
const FLUE_X0 = 149;
const FLUE_X1 = 155;
const FLUE_Z0 = 17;
const FLUE_Z1 = 23;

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
  id: 'abbey_meadery_cistern_basin',
  kind: 'monastic_brewing_cistern',
  dryCarved: true,
  floorY: toWorldY(BASIN_FLOOR_Y),
  rimY: toWorldY(BASIN_RIM_Y),
  waterLevelY: toWorldY(BASIN_RIM_Y - 3),
  bounds: Object.freeze({
    minX: toWorldX(BASIN_CX - BASIN_INNER_R),
    maxX: toWorldX(BASIN_CX + BASIN_INNER_R),
    minY: toWorldY(BASIN_FLOOR_Y),
    maxY: toWorldY(BASIN_RIM_Y),
    minZ: toWorldZ(BASIN_CZ - BASIN_INNER_R),
    maxZ: toWorldZ(BASIN_CZ + BASIN_INNER_R),
  }),
  inlet: Object.freeze({
    x: toWorldX(BASIN_CX),
    y: toWorldY(39),
    z: toWorldZ(BASIN_CZ),
    source: 'central_limestone_well_copper_spout',
  }),
  outlet: Object.freeze({
    x: toWorldX(BASIN_CX + BASIN_INNER_R),
    y: toWorldY(BASIN_FLOOR_Y + 1),
    z: toWorldZ(BASIN_CZ),
    target: 'cloister_garth_stone_runnel',
  }),
});

const KETTLE_HEARTH_SPEC = Object.freeze({
  id: 'abbey_kettle_hearth',
  roomId: 'abbey_brewhouse_nave_1f',
  kind: 'copper_mead_boiling_hearth',
  firebox: Object.freeze({
    x: toWorldX(152),
    y: toWorldY(DECK_Y + 4),
    z: toWorldZ(25),
    minX: toWorldX(145),
    maxX: toWorldX(159),
    minY: toWorldY(DECK_Y + 1),
    maxY: toWorldY(DECK_Y + 16),
    minZ: toWorldZ(19),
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

export const entryId = 'c3_ms_bld_abbey_meadery_cloister';

export const spec = Object.freeze({
  id: entryId,
  name: '金穗修道院蜂蜜酿酒回廊坊',
  nameEn: 'Golden-Ear Abbey Meadery Cloister',
  buildingRole: 'courtyard_compound',
  polityId: 'kingdom_morningstar',
  lore: '围合式暖白灰岩修道院酿酒坊，中庭设干挖蓄水洗瓶石池与药草苔坪，拱廊下成排橡木蜂蜜酒桶与后殿绛红陶瓦坡顶石烟囱相映。',
  voxelSizeMeters: VS,
  grade: GRADE,
  stories: 2,
  storyHeightsMeters: Object.freeze([3.25, 2.75]),
  doorClearWidthM: 2.0,
  doorClearHeightM: 2.875,
  footprintMeters: Object.freeze({ width: 10.5, depth: 9.75 }),
  waterBasin: WATER_BASIN_SPEC,
  palette: Object.freeze({
    limestone: 0xd8ccb8,
    limestoneLight: 0xe4dac9,
    quoinWarm: 0x9e9584,
    plinthDark: 0x665e54,
    terracottaRoof: 0x9c4034,
    terracottaDark: 0x823228,
    oakBarrel: 0x7d5432,
    oakDark: 0x4e3320,
    forgedIron: 0x2e3138,
    copperKettle: 0xc2703a,
    honeyGold: 0xe3b13c,
    herbMoss: 0x4e7c3e,
    herbBright: 0x68964e,
    bannerCrimson: 0xa63434,
    emberGlow: 0xff7a28,
    lanternGlow: 0xffd97d,
  }),
});

export const facadePlan = Object.freeze({
  style: 'morningstar_abbey_limestone_terracotta_cloister',
  primaryEntrance: 'south',
  facades: Object.freeze({
    south: Object.freeze({
      features: Object.freeze([
        'arched_abbey_gatehouse_portal_with_golden_honeycomb_crest',
        'flanking_crimson_terracotta_cloister_wings_and_buttresses',
        'visible_north_nave_stained_glass_rose_window_and_cupola',
        'crimson_and_gold_abbey_banners',
      ]),
    }),
    north: Object.freeze({
      features: Object.freeze([
        'tall_nave_stepped_gothic_buttresses_and_lancet_windows',
        'northeast_stone_brewhouse_chimney_with_hollow_flue',
        'crimson_terracotta_pitched_roof_and_copper_cupola',
        'warm_limestone_corner_quoins',
      ]),
    }),
    west: Object.freeze({
      features: Object.freeze([
        'two_story_nave_west_gable_with_arched_stained_windows',
        'west_cloister_arcade_outer_wall_with_stepped_buttresses',
        'terracotta_lean_to_roof_and_leaded_cloister_windows',
        'limestone_water_table_plinth',
      ]),
    }),
    east: Object.freeze({
      features: Object.freeze([
        'two_story_nave_east_gable_with_arched_stained_windows',
        'east_cloister_cask_gallery_wall_with_stepped_buttresses',
        'northeast_stone_chimney_and_terracotta_roofline',
        'leaded_cloister_windows_and_plinth',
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
      centerX: toWorldX(CX),
      floorY: toWorldY(DECK_Y),
      clearWidthM: 2.0,
      clearHeightM: 2.875,
    }),
    staircase: Object.freeze({
      fromFloor: 1,
      toFloor: 2,
      minX: toWorldX(24),
      maxX: toWorldX(36),
      minZ: toWorldZ(28),
      maxZ: toWorldZ(70),
      riseMeters: 3.25,
    }),
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'abbey_cloister_garth',
      name: '修道院药草中庭与拱廊',
      floor: 1,
      floorY: toWorldY(DECK_Y),
      ceilingY: toWorldY(CLOISTER_EAVES_Y),
      bounds: Object.freeze({
        minX: toWorldX(22),
        maxX: toWorldX(170),
        minY: toWorldY(DECK_Y),
        maxY: toWorldY(CLOISTER_EAVES_Y),
        minZ: toWorldZ(NV_Z1),
        maxZ: toWorldZ(CL_Z1 - 6),
      }),
      features: Object.freeze([
        'dry_carved_octagonal_brewing_cistern',
        'medicinal_herb_and_moss_beds',
        'east_arcade_oak_mead_cask_racks',
      ]),
    }),
    Object.freeze({
      id: 'abbey_brewhouse_nave_1f',
      name: '一楼蜂蜜酿酒主殿',
      floor: 1,
      floorY: toWorldY(DECK_Y),
      ceilingY: toWorldY(F2_FLOOR_Y),
      bounds: Object.freeze({
        minX: toWorldX(NV_X0 + 5),
        maxX: toWorldX(NV_X1 - 5),
        minY: toWorldY(DECK_Y),
        maxY: toWorldY(F2_FLOOR_Y),
        minZ: toWorldZ(NV_Z0 + 5),
        maxZ: toWorldZ(NV_Z1 - 5),
      }),
      features: Object.freeze([
        'abbey_kettle_hearth',
        'oak_fermentation_vats_and_casks',
        'west_oak_staircase_to_scriptorium',
      ]),
    }),
    Object.freeze({
      id: 'abbey_honey_loft_2f',
      name: '二楼蜂蜡储藏与花窗阁楼',
      floor: 2,
      floorY: toWorldY(F2_FLOOR_Y + 2),
      ceilingY: toWorldY(NAVE_EAVES_Y),
      bounds: Object.freeze({
        minX: toWorldX(NV_X0 + 5),
        maxX: toWorldX(NV_X1 - 5),
        minY: toWorldY(F2_FLOOR_Y + 2),
        maxY: toWorldY(NAVE_EAVES_Y),
        minZ: toWorldZ(NV_Z0 + 5),
        maxZ: toWorldZ(NV_Z1 - 5),
      }),
      features: Object.freeze([
        'south_stained_glass_rose_window',
        'cask_hoist_beam_and_wax_shelves',
      ]),
    }),
  ]),
  waterBasins: Object.freeze([WATER_BASIN_SPEC]),
  facilities: Object.freeze({
    hearths: Object.freeze([KETTLE_HEARTH_SPEC]),
  }),
});

function pickLimestone(y, coarse) {
  if (coarse) return 0xd8ccb8;
  const b = Math.floor(y / 6) % 3;
  if (b === 0) return 0xd8ccb8;
  if (b === 1) return 0xe4dac9;
  return 0xcabca6;
}

function pickTile(y, coarse) {
  if (coarse) return 0x9c4034;
  return Math.floor(y / 3) % 2 === 0 ? 0x9c4034 : 0x823228;
}

function setBox(g, x0, y0, z0, x1, y1, z1, color, key) {
  const ix0 = Math.max(0, Math.floor(Math.min(x0, x1)));
  const ix1 = Math.min(W - 1, Math.floor(Math.max(x0, x1)));
  const iy0 = Math.max(0, Math.floor(Math.min(y0, y1)));
  const iy1 = Math.min(H - 1, Math.floor(Math.max(y0, y1)));
  const iz0 = Math.max(0, Math.floor(Math.min(z0, z1)));
  const iz1 = Math.min(D - 1, Math.floor(Math.max(z0, z1)));
  for (let y = iy0; y <= iy1; y++) {
    for (let z = iz0; z <= iz1; z++) {
      for (let x = ix0; x <= ix1; x++) {
        g.set(x, y, z, color, key);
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

function setBandedLimestone(g, x0, y0, z0, x1, y1, z1, coarse) {
  const ix0 = Math.max(0, Math.floor(Math.min(x0, x1)));
  const ix1 = Math.min(W - 1, Math.floor(Math.max(x0, x1)));
  const iy0 = Math.max(0, Math.floor(Math.min(y0, y1)));
  const iy1 = Math.min(H - 1, Math.floor(Math.max(y0, y1)));
  const iz0 = Math.max(0, Math.floor(Math.min(z0, z1)));
  const iz1 = Math.min(D - 1, Math.floor(Math.max(z0, z1)));
  for (let y = iy0; y <= iy1; y++) {
    const fallbackCol = pickLimestone(y, coarse);
    for (let z = iz0; z <= iz1; z++) {
      for (let x = ix0; x <= ix1; x++) {
        g.set(x, y, z, coarse ? fallbackCol : LIMESTONE_PAINT(x, y, z), undefined);
      }
    }
  }
}

function addAbbeyWindow(g, face, plane, uCenter, vBottom, w, h, coarse, glassPanes) {
  const stamp = wallFrame(g, face, plane);
  const hw = Math.floor(w / 2);
  const u0 = uCenter - hw;
  const u1 = uCenter + hw;
  const v0 = vBottom;
  const v1 = vBottom + h;

  for (let v = v0; v <= v1; v++) {
    for (let u = u0; u <= u1; u++) {
      for (let d = -5; d <= 2; d++) {
        if (face === 'front') g.clear(u, v, plane + d);
        else if (face === 'rear') g.clear(u, v, plane - d);
        else if (face === 'right') g.clear(plane + d, v, u);
        else g.clear(plane - d, v, u);
      }
    }
  }

  // Warm limestone sill, jambs & Gothic arch crown
  stamp(u0 - 2, v0 - 2, -1, u1 + 2, v0, 3, 0x9e9584, undefined);
  stamp(u0 - 2, v0, -1, u0 - 1, v1, 2, 0xe4dac9, undefined);
  stamp(u1 + 1, v0, -1, u1 + 2, v1, 2, 0xe4dac9, undefined);
  archRing(stamp, {
    center: uCenter,
    spring: v1 - 2,
    radius: Math.max(5, hw),
    thickness: 2,
    depth: 3,
    stone: 0xe4dac9,
    joint: 0x9e9584,
    key: 0xe3b13c,
  });

  if (!coarse) {
    stamp(uCenter, v0 + 1, -1, uCenter, v1 - 1, 0, 0x9e9584, undefined);
    const vm = Math.floor((v0 + v1) * 0.5);
    stamp(u0 + 1, vm, -1, u1 - 1, vm, 0, 0xe3b13c, 'metal');
  }

  const paneW = +((w - 1) * VS).toFixed(4);
  const paneH = +((h - 1) * VS).toFixed(4);
  const cy = toWorldY((v0 + v1) * 0.5);
  if (face === 'front') {
    glassPanes.push({
      position: [toWorldX(uCenter), cy, toWorldZ(plane - 1.5)],
      rotation: [0, 0, 0],
      size: [paneW, paneH],
      tint: 0xf0d68a,
    });
  } else if (face === 'rear') {
    glassPanes.push({
      position: [toWorldX(uCenter), cy, toWorldZ(plane + 1.5)],
      rotation: [0, Math.PI, 0],
      size: [paneW, paneH],
      tint: 0xf0d68a,
    });
  } else if (face === 'right') {
    glassPanes.push({
      position: [toWorldX(plane - 1.5), cy, toWorldZ(uCenter)],
      rotation: [0, Math.PI / 2, 0],
      size: [paneW, paneH],
      tint: 0xf0d68a,
    });
  } else {
    glassPanes.push({
      position: [toWorldX(plane + 1.5), cy, toWorldZ(uCenter)],
      rotation: [0, -Math.PI / 2, 0],
      size: [paneW, paneH],
      tint: 0xf0d68a,
    });
  }
}

function addMeadCask(g, x0, y0, z0, lenX, coarse) {
  // Horizontal oak mead cask on wooden cradle with iron hoops
  setBox(g, x0, y0, z0, x0 + lenX, y0 + 1, z0 + 9, 0x4e3320, 'wood');
  setBox(g, x0 + 1, y0 + 2, z0 + 1, x0 + lenX - 1, y0 + 10, z0 + 8, 0x7d5432, 'wood');
  setBox(g, x0 + 2, y0 + 1, z0 + 2, x0 + lenX - 2, y0 + 11, z0 + 7, 0x7d5432, 'wood');
  if (!coarse) {
    setBox(g, x0 + 3, y0 + 2, z0 + 1, x0 + 4, y0 + 10, z0 + 8, 0x2e3138, 'metal');
    setBox(g, x0 + lenX - 4, y0 + 2, z0 + 1, x0 + lenX - 3, y0 + 10, z0 + 8, 0x2e3138, 'metal');
    setBox(g, x0 + Math.floor(lenX / 2), y0 + 4, z0 + 8, x0 + Math.floor(lenX / 2) + 1, y0 + 6, z0 + 9, 0xe3b13c, 'metal');
  }
}

function buildAbbeyVoxels(lodLevel) {
  const coarse = lodLevel >= 1;
  const g = grid(W, H, D, VS);
  const glassPanes = [];
  const clothParts = [];

  // 1. Deep Grounded Limestone Foundation (Y: 0..16 = -1.0m to 0.0m) & Monastic Terrace (Y: 16..22)
  setBox(g, 12, 0, 12, 180, GROUND_Y, 166, 0x665e54, undefined);
  setBox(g, 14, GROUND_Y, 16, 178, DECK_Y - 1, 158, 0x665e54, undefined);
  // Warm limestone ambulatory & nave floor deck
  setBox(g, 16, DECK_Y - 1, 18, 176, DECK_Y, 156, 0xd8ccb8, undefined);

  // Ceremonial south entry stairs into the abbey cloister gatehouse
  setBox(g, CX - 22, GROUND_Y, CL_Z1 + 1, CX + 22, DECK_Y - 1, CL_Z1 + 7, 0x9e9584, undefined);
  setBox(g, CX - 20, GROUND_Y, CL_Z1 + 8, CX + 20, DECK_Y - 3, CL_Z1 + 12, 0x665e54, undefined);

  // Courtyard herb-and-moss garth & cross flagstone walkways
  setBox(g, WC_X1 + 2, DECK_Y, NV_Z1 + 2, EC_X0 - 2, DECK_Y, CL_Z1 - 8, 0x4e7c3e, undefined);
  if (!coarse) {
    setBox(g, 52, DECK_Y, 82, 84, DECK_Y, 104, 0x68964e, undefined);
    setBox(g, 108, DECK_Y, 82, 140, DECK_Y, 104, 0x68964e, undefined);
    setBox(g, 52, DECK_Y, 124, 84, DECK_Y, 144, 0x68964e, undefined);
    setBox(g, 108, DECK_Y, 124, 140, DECK_Y, 144, 0x68964e, undefined);
  }
  setBox(g, CX - 10, DECK_Y, NV_Z1, CX + 10, DECK_Y + 1, CL_Z1, 0xcabca6, undefined);
  setBox(g, WC_X1, DECK_Y, BASIN_CZ - 8, EC_X0, DECK_Y + 1, BASIN_CZ + 8, 0xcabca6, undefined);

  // 2. Dry-Carved Octagonal Limestone Bottle-Washing / Brewing Cistern Basin (STRICTLY ZERO BAKED WATER VOXELS)
  const outerR = 15;
  const innerR = BASIN_INNER_R;
  for (let z = BASIN_CZ - outerR - 1; z <= BASIN_CZ + outerR + 1; z++) {
    for (let x = BASIN_CX - outerR - 1; x <= BASIN_CX + outerR + 1; x++) {
      const dx = Math.abs(x - BASIN_CX);
      const dz = Math.abs(z - BASIN_CZ);
      const oct = Math.max(dx, dz, Math.floor((dx + dz) * 0.72));
      if (oct <= outerR) {
        setBox(g, x, DECK_Y + 1, z, x, BASIN_FLOOR_Y, z, 0x9e9584, undefined);
        if (oct >= innerR) {
          setBandedLimestone(g, x, BASIN_FLOOR_Y + 1, z, x, BASIN_RIM_Y - 1, z, coarse);
          g.set(x, BASIN_RIM_Y, z, 0xe4dac9, undefined);
        }
      }
      if (oct === outerR + 1) {
        g.set(x, BASIN_RIM_Y, z, 0x9e9584, undefined);
      }
    }
  }
  // Central dry carved stone well-pillar with copper spouts & golden finial
  setBandedLimestone(g, BASIN_CX - 3, BASIN_FLOOR_Y + 1, BASIN_CZ - 3, BASIN_CX + 3, 42, BASIN_CZ + 3, coarse);
  setBox(g, BASIN_CX - 5, 38, BASIN_CZ - 1, BASIN_CX + 5, 39, BASIN_CZ + 1, 0xc2703a, 'metal');
  setBox(g, BASIN_CX - 1, 38, BASIN_CZ - 5, BASIN_CX + 1, 39, BASIN_CZ + 5, 0xc2703a, 'metal');
  setBox(g, BASIN_CX - 2, 43, BASIN_CZ - 2, BASIN_CX + 2, 46, BASIN_CZ + 2, 0xe3b13c, 'metal');

  // 3. Enclosed South Gatehouse & East/West Covered Cloister Arcade Wings (Y: 22..66)
  // Outer perimeter walls (West X: 16..21, East X: 171..176, South Z: 151..156)
  setBandedLimestone(g, NV_X0, DECK_Y + 1, NV_Z1, NV_X0 + 4, CLOISTER_EAVES_Y, CL_Z1, coarse);
  setBandedLimestone(g, NV_X1 - 4, DECK_Y + 1, NV_Z1, NV_X1, CLOISTER_EAVES_Y, CL_Z1, coarse);
  setBandedLimestone(g, NV_X0, DECK_Y + 1, CL_Z1 - 5, NV_X1, CLOISTER_EAVES_Y, CL_Z1, coarse);

  // South Gatehouse Central Portal & Stepped Gable Pediment (clear doorway 2.0m x 2.875m)
  clearBox(g, CX - 16, DECK_Y + 1, CL_Z1 - 6, CX + 16, 68, CL_Z1 + 2);
  const southStamp = wallFrame(g, 'front', CL_Z1);
  // Taller gatehouse gable massing (X: 66..126, Y: 66..96)
  for (let row = 0; row < 28; row++) {
    const gy = 66 + row;
    const xSpan = Math.max(4, 30 - row);
    setBandedLimestone(g, CX - xSpan, gy, CL_Z1 - 6, CX + xSpan, gy, CL_Z1, coarse);
    setBox(g, CX - xSpan - 1, gy, CL_Z1 - 7, CX - xSpan, gy + 1, CL_Z1 + 1, 0x9c4034, undefined);
    setBox(g, CX + xSpan, gy, CL_Z1 - 7, CX + xSpan + 1, gy + 1, CL_Z1 + 1, 0x9c4034, undefined);
  }
  archRing(southStamp, {
    center: CX,
    spring: 56,
    radius: 16,
    thickness: 3,
    depth: 5,
    stone: 0xe4dac9,
    joint: 0x9e9584,
    key: 0xe3b13c,
  });
  // Golden Honeycomb & Sheaf Abbey Crest mounted on South Gatehouse Gable
  setBox(g, CX - 6, 76, CL_Z1 + 1, CX + 6, 86, CL_Z1 + 3, 0xe3b13c, 'metal');
  setBox(g, CX - 4, 78, CL_Z1 + 2, CX + 4, 84, CL_Z1 + 4, 0xc2703a, 'metal');
  setBox(g, CX - 1, 94, CL_Z1 - 3, CX + 1, 106, CL_Z1 - 1, 0x2e3138, 'metal');
  setBox(g, CX - 5, 102, CL_Z1 - 2, CX + 5, 103, CL_Z1 - 2, 0xe3b13c, 'metal');
  // Twin glowing lanterns flanking South Gatehouse Portal
  for (const lx of [CX - 20, CX + 20]) {
    setBox(g, lx, 52, CL_Z1 + 3, lx, 56, CL_Z1 + 3, 0x2e3138, 'metal');
    setBox(g, lx - 1, 47, CL_Z1 + 2, lx + 1, 51, CL_Z1 + 4, 0xffd97d, 'glow');
  }

  // Stepped buttresses & arched windows along South, West, and East outer cloister walls
  for (const bx of [26, 62, 130, 166]) {
    steppedPier(southStamp, { center: bx, base: DECK_Y, spring: 60, half: 3, stone: 0x9e9584, trim: 0xe4dac9 });
  }
  addAbbeyWindow(g, 'front', CL_Z1, 44, 34, 12, 18, coarse, glassPanes);
  addAbbeyWindow(g, 'front', CL_Z1, 148, 34, 12, 18, coarse, glassPanes);

  const westCloisterStamp = wallFrame(g, 'left', NV_X0);
  const eastCloisterStamp = wallFrame(g, 'right', NV_X1);
  for (const bz of [92, 122, 150]) {
    steppedPier(westCloisterStamp, { center: bz, base: DECK_Y, spring: 60, half: 3, stone: 0x9e9584, trim: 0xe4dac9 });
    steppedPier(eastCloisterStamp, { center: bz, base: DECK_Y, spring: 60, half: 3, stone: 0x9e9584, trim: 0xe4dac9 });
  }
  addAbbeyWindow(g, 'left', NV_X0, 107, 34, 12, 18, coarse, glassPanes);
  addAbbeyWindow(g, 'left', NV_X0, 136, 34, 12, 18, coarse, glassPanes);
  addAbbeyWindow(g, 'right', NV_X1, 107, 34, 12, 18, coarse, glassPanes);
  addAbbeyWindow(g, 'right', NV_X1, 136, 34, 12, 18, coarse, glassPanes);

  // Inner West & East Cloister Colonnade Arcades facing the courtyard garth
  const wArcadeStamp = wallFrame(g, 'right', WC_X1);
  const eArcadeStamp = wallFrame(g, 'left', EC_X0);
  for (const pz of [76, 102, 128, 152]) {
    setBandedLimestone(g, WC_X1 - 3, DECK_Y + 1, pz - 3, WC_X1 + 1, CLOISTER_EAVES_Y, pz + 3, coarse);
    setBandedLimestone(g, EC_X0 - 1, DECK_Y + 1, pz - 3, EC_X0 + 3, CLOISTER_EAVES_Y, pz + 3, coarse);
  }
  for (const bz of [89, 115, 140]) {
    archRing(wArcadeStamp, { center: bz, spring: 48, radius: 10, thickness: 3, depth: 4, stone: 0xe4dac9, joint: 0x9e9584, key: 0xe3b13c });
    archRing(eArcadeStamp, { center: bz, spring: 48, radius: 10, thickness: 3, depth: 4, stone: 0xe4dac9, joint: 0x9e9584, key: 0xe3b13c });
  }
  // Crimson-terracotta lean-to roofs over West, East, and South cloister wings
  for (let s = 0; s <= 28; s++) {
    const ry = CLOISTER_EAVES_Y + Math.floor((28 - s) * 0.45);
    const tCol = pickTile(ry, coarse);
    setBox(g, NV_X0 - 2 + s, ry - 1, NV_Z1, NV_X0 - 2 + s, ry, CL_Z1 + 2, tCol, undefined);
    setBox(g, NV_X1 + 2 - s, ry - 1, NV_Z1, NV_X1 + 2 - s, ry, CL_Z1 + 2, tCol, undefined);
  }
  for (let s = 0; s <= 12; s++) {
    const ry = CLOISTER_EAVES_Y + Math.floor((12 - s) * 0.45);
    const tCol = pickTile(ry, coarse);
    setBox(g, NV_X0 + 24, ry - 1, CL_Z1 + 1 - s, CX - 28, ry, CL_Z1 + 1 - s, tCol, undefined);
    setBox(g, CX + 28, ry - 1, CL_Z1 + 1 - s, NV_X1 - 24, ry, CL_Z1 + 1 - s, tCol, undefined);
  }

  // Oak mead aging casks lined under East Cloister Arcade
  for (const cz of [84, 100, 116, 132]) {
    addMeadCask(g, EC_X0 + 6, DECK_Y + 1, cz, 14, coarse);
  }

  // 4. Tall 2-Story North Abbey Meadery Nave (X: 16..176, Z: 20..76, Y: 22..172)
  setBandedLimestone(g, NV_X0, DECK_Y + 1, NV_Z0, NV_X1, NAVE_EAVES_Y, NV_Z1, coarse);
  clearBox(g, NV_X0 + 5, DECK_Y + 1, NV_Z0 + 5, NV_X1 - 5, NAVE_EAVES_Y - 2, NV_Z1 - 5);
  // 2F oak floor slab
  setBox(g, NV_X0 + 4, F2_FLOOR_Y, NV_Z0 + 4, NV_X1 - 4, F2_FLOOR_Y + 2, NV_Z1 - 4, 0x7d5432, 'wood');
  // Moulded stone belt courses on Nave
  for (const by of [34, F2_FLOOR_Y, NAVE_EAVES_Y - 2]) {
    setBox(g, NV_X0 - 1, by, NV_Z0 - 1, NV_X1 + 1, by + 1, NV_Z1 + 1, 0x9e9584, undefined);
    clearBox(g, NV_X0 + 4, by - 1, NV_Z0 + 4, NV_X1 - 4, by + 2, NV_Z1 - 4);
  }

  // Nave Stepped Gothic Buttresses (North, West, East, South Courtyard-facing)
  const northStamp = wallFrame(g, 'rear', NV_Z0);
  const naveSouthStamp = wallFrame(g, 'front', NV_Z1);
  for (const bx of [26, 62, 96, 130, 166]) {
    steppedPier(northStamp, { center: bx, base: DECK_Y, spring: 110, half: 3, stone: 0x9e9584, trim: 0xe4dac9 });
  }
  for (const bx of [62, 130]) {
    steppedPier(naveSouthStamp, { center: bx, base: DECK_Y, spring: 110, half: 3, stone: 0x9e9584, trim: 0xe4dac9 });
  }
  steppedPier(westCloisterStamp, { center: 28, base: DECK_Y, spring: 110, half: 3, stone: 0x9e9584, trim: 0xe4dac9 });
  steppedPier(westCloisterStamp, { center: 68, base: DECK_Y, spring: 110, half: 3, stone: 0x9e9584, trim: 0xe4dac9 });
  steppedPier(eastCloisterStamp, { center: 28, base: DECK_Y, spring: 110, half: 3, stone: 0x9e9584, trim: 0xe4dac9 });
  steppedPier(eastCloisterStamp, { center: 68, base: DECK_Y, spring: 110, half: 3, stone: 0x9e9584, trim: 0xe4dac9 });

  // Wide arched Nave entrance from courtyard garth (X: 80..112, Y: 22..68)
  clearBox(g, CX - 16, DECK_Y + 1, NV_Z1 - 6, CX + 16, 68, NV_Z1 + 2);
  archRing(naveSouthStamp, { center: CX, spring: 56, radius: 16, thickness: 3, depth: 4, stone: 0xe4dac9, joint: 0x9e9584, key: 0xe3b13c });

  // Nave Lancet Windows (North, West, East, South 1F)
  addAbbeyWindow(g, 'rear', NV_Z0, 44, 38, 12, 22, coarse, glassPanes);
  addAbbeyWindow(g, 'rear', NV_Z0, 79, 38, 12, 22, coarse, glassPanes);
  addAbbeyWindow(g, 'rear', NV_Z0, 113, 38, 12, 22, coarse, glassPanes);
  addAbbeyWindow(g, 'rear', NV_Z0, 44, 84, 12, 22, coarse, glassPanes);
  addAbbeyWindow(g, 'rear', NV_Z0, 79, 84, 12, 22, coarse, glassPanes);
  addAbbeyWindow(g, 'rear', NV_Z0, 113, 84, 12, 22, coarse, glassPanes);
  addAbbeyWindow(g, 'left', NV_X0, 48, 38, 14, 22, coarse, glassPanes);
  addAbbeyWindow(g, 'left', NV_X0, 48, 84, 14, 22, coarse, glassPanes);
  addAbbeyWindow(g, 'right', NV_X1, 48, 38, 14, 22, coarse, glassPanes);
  addAbbeyWindow(g, 'right', NV_X1, 48, 84, 14, 22, coarse, glassPanes);

  // Monumental Circular Stained-Glass Abbey Rose Window on South Nave Wall overlooking Garth (Y = 98, R = 11)
  const roseR = 11;
  for (let dy = -roseR - 2; dy <= roseR + 2; dy++) {
    for (let dx = -roseR - 2; dx <= roseR + 2; dx++) {
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist <= roseR + 2 && dist >= roseR - 1) {
        setBox(g, CX + dx, 98 + dy, NV_Z1 - 2, CX + dx, 98 + dy, NV_Z1 + 2, 0xe4dac9, undefined);
      } else if (dist < roseR - 1) {
        clearBox(g, CX + dx, 98 + dy, NV_Z1 - 5, CX + dx, 98 + dy, NV_Z1 + 2);
        if (Math.abs(dx) <= 1 || Math.abs(dy) <= 1) {
          setBox(g, CX + dx, 98 + dy, NV_Z1 - 1, CX + dx, 98 + dy, NV_Z1, 0xe3b13c, 'metal');
        }
      }
    }
  }
  glassPanes.push({
    position: [toWorldX(CX), toWorldY(98), toWorldZ(NV_Z1 - 1.5)],
    rotation: [0, 0, 0],
    size: [1.25, 1.25],
    tint: 0xffd97d,
  });

  // 5. Steep Crimson-Terracotta Pitched Nave Roof (Y: 118..162) & Copper Ventilation Cupola (Y: 160..184)
  const NV_CZ = 48;
  for (let dz = 0; dz <= 31; dz++) {
    const ry = NAVE_EAVES_Y + Math.round((31 - dz) * 1.35);
    const tCol = pickTile(ry, coarse);
    setBox(g, NV_X0 - 3, ry - 2, NV_CZ - dz, NV_X1 + 3, ry, NV_CZ - dz, tCol, undefined);
    setBox(g, NV_X0 - 3, ry - 2, NV_CZ + dz, NV_X1 + 3, ry, NV_CZ + dz, tCol, undefined);
    // Limestone gable triangle infill on West & East Nave ends
    setBandedLimestone(g, NV_X0, NAVE_EAVES_Y, NV_CZ - dz, NV_X0 + 4, ry - 2, NV_CZ + dz, coarse);
    setBandedLimestone(g, NV_X1 - 4, NAVE_EAVES_Y, NV_CZ - dz, NV_X1, ry - 2, NV_CZ + dz, coarse);
  }
  // Copper ridge cap
  setBox(g, NV_X0 - 3, 159, NV_CZ - 1, NV_X1 + 3, 162, NV_CZ + 1, 0xc2703a, 'metal');

  // Central Octagonal Copper-Domed Ventilation Cupola Lantern atop Nave Ridge
  for (const [cx0, cz0] of [
    [CX - 7, NV_CZ - 7],
    [CX + 5, NV_CZ - 7],
    [CX - 7, NV_CZ + 5],
    [CX + 5, NV_CZ + 5],
  ]) {
    setBox(g, cx0, 160, cz0, cx0 + 2, 172, cz0 + 2, 0xe4dac9, undefined);
  }
  for (let y = 172; y <= 180; y++) {
    const r = Math.max(2, 9 - (y - 172));
    setBox(g, CX - r, y, NV_CZ - r, CX + r, y, NV_CZ + r, 0xc2703a, 'metal');
  }
  setBox(g, CX - 1, 180, NV_CZ - 1, CX + 1, 186, NV_CZ + 1, 0xe3b13c, 'metal');

  // 6. Northeast Copper Honey-Boiling Kettle Hearth & Continuous Hollow-Flue Stone Chimney
  setBox(g, CHIM_X0 - 1, GROUND_Y, CHIM_Z0, CHIM_X1 + 1, 74, CHIM_Z1, 0x665e54, undefined);
  setBandedLimestone(g, CHIM_X0, 75, CHIM_Z0 + 1, CHIM_X1, CHIM_TOP_Y - 4, CHIM_Z1 - 1, coarse);
  setBox(g, CHIM_X0 - 1, CHIM_TOP_Y - 3, CHIM_Z0, CHIM_X1 + 1, CHIM_TOP_Y, CHIM_Z1, 0xc2703a, 'metal');

  // Interior brick firebox & massive burnished-copper boiling kettle
  setBox(g, 144, DECK_Y + 1, 20, 160, 42, 34, 0x9c4034, undefined);
  clearBox(g, 147, DECK_Y + 1, 20, 157, 36, 35);
  setBox(g, 149, DECK_Y + 1, 22, 155, DECK_Y + 2, 28, 0x2e3138, 'metal');
  setBox(g, 150, DECK_Y + 2, 23, 154, DECK_Y + 3, 27, 0xff7a28, 'glow');
  // Burnished copper kettle hood & dome sitting over firebox (leaves flue behind it open!)
  setBox(g, 145, 36, 26, 159, 52, 37, 0xc2703a, 'metal');
  // CRITICAL: True continuous hollow vertical stone smoke flue from firebox through chimney cap
  clearBox(g, FLUE_X0, DECK_Y + 5, FLUE_Z0, FLUE_X1, CHIM_TOP_Y + 2, FLUE_Z1);

  // 7. Walkable Nave Interior: Oak Fermentation Casks & Staircase to 2F Honey Loft
  addMeadCask(g, 50, DECK_Y + 1, 28, 18, coarse);
  addMeadCask(g, 50, DECK_Y + 1, 44, 18, coarse);
  addMeadCask(g, 114, DECK_Y + 1, 44, 18, coarse);

  // Walkable oak staircase along west nave wall (1F -> 2F)
  clearBox(g, 23, F2_FLOOR_Y, 26, 37, F2_FLOOR_Y + 4, 70);
  for (let s = 0; s < 17; s++) {
    const sy = DECK_Y + 1 + s * 3;
    const sz = 68 - s * 2;
    setBox(g, 24, DECK_Y + 1, sz - 1, 36, sy + 2, sz, 0x7d5432, 'wood');
    setBox(g, 36, sy + 2, sz - 1, 37, sy + 10, sz, 0x4e3320, 'wood');
  }

  // 8. Four Abbey Crimson-and-Gold Banners (clothParts strictly pin: 'top')
  clothParts.push(
    {
      position: [toWorldX(62), toWorldY(56), toWorldZ(CL_Z1 + 4)],
      rotation: [0, 0, 0],
      size: [0.6, 1.9],
      tint: 0xa63434,
      pin: 'top',
      amplitude: 0.075,
      phase: 0.0,
    },
    {
      position: [toWorldX(130), toWorldY(56), toWorldZ(CL_Z1 + 4)],
      rotation: [0, 0, 0],
      size: [0.6, 1.9],
      tint: 0xa63434,
      pin: 'top',
      amplitude: 0.075,
      phase: 1.5,
    },
    {
      position: [toWorldX(62), toWorldY(104), toWorldZ(NV_Z1 + 4)],
      rotation: [0, 0, 0],
      size: [0.65, 2.2],
      tint: 0xe3b13c,
      pin: 'top',
      amplitude: 0.075,
      phase: 2.9,
    },
    {
      position: [toWorldX(130), toWorldY(104), toWorldZ(NV_Z1 + 4)],
      rotation: [0, 0, 0],
      size: [0.65, 2.2],
      tint: 0xe3b13c,
      pin: 'top',
      amplitude: 0.075,
      phase: 4.3,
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

function _s2w6BaseBuild(id = entryId, ctx = {}) {
  const lodLevel = ctx?.lodLevel ?? 0;
  const { g, glassPanes, clothParts } = buildAbbeyVoxels(lodLevel);
  ctx.inspectGrid?.(g, 'root');

  const kineticMetadata = Object.freeze({
    gatehouseWeathervane: Object.freeze({
      mode: 'oscillate',
      axis: Object.freeze([0, 1, 0]),
      pivot: Object.freeze([toWorldX(CX), toWorldY(103), toWorldZ(CL_Z1 - 2)]),
      amplitudeRad: 0.35,
      periodSeconds: 7.0,
    }),
    naveChandelier: Object.freeze({
      mode: 'oscillate',
      axis: Object.freeze([1, 0, 0]),
      pivot: Object.freeze([toWorldX(CX), toWorldY(68), toWorldZ(48)]),
      amplitudeRad: 0.05,
      periodSeconds: 5.0,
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

  return handle;
}

// [s2w6-upgrade] Pure-data Wave 6 interface upgrade (zero geometry rewrite)
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0.375,"z":5.6563},"yaw":0},"contactLocal":{"position":{"x":0,"y":0.375,"z":4.7563},"yaw":0},"exitLocal":{"position":{"x":0,"y":0.375,"z":5.6563},"yaw":3.1416}},{"id":"sock_primary_work_station","kind":"station","approachLocal":{"position":{"x":-1.1222,"y":0.375,"z":0.0141},"yaw":3.1416},"contactLocal":{"position":{"x":-1.1222,"y":0.375,"z":-0.7359},"yaw":3.1416},"exitLocal":{"position":{"x":-1.1222,"y":0.375,"z":0.0141},"yaw":6.2832}},{"id":"sock_service_counter","kind":"counter","approachLocal":{"position":{"x":1.1222,"y":0.375,"z":1.1916},"yaw":3.1416},"contactLocal":{"position":{"x":1.1222,"y":0.375,"z":0.4416},"yaw":3.1416},"exitLocal":{"position":{"x":1.1222,"y":0.375,"z":1.1916},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":1.1222,"y":0.375,"z":-0.1831},"yaw":3.1416},"contactLocal":{"position":{"x":1.1222,"y":0.375,"z":-0.8831},"yaw":3.1416},"exitLocal":{"position":{"x":1.1222,"y":0.375,"z":-0.1831},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.775,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.775,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.775,"z":0.65},"yaw":3.1416}},{"id":"sock_basin_water_draw","kind":"water","approachLocal":{"position":{"x":0,"y":0.975,"z":4.5563},"yaw":3.1416},"contactLocal":{"position":{"x":0,"y":0.975,"z":3.7063},"yaw":3.1416},"exitLocal":{"position":{"x":0,"y":0.975,"z":4.5563},"yaw":6.2832}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0.375,4.7563]},{"id":"primary_work_station","kind":"station","socket":"sock_primary_work_station","at":[-1.1222,0.375,-0.7359],"domain":"cooking"},{"id":"service_counter","kind":"counter","socket":"sock_service_counter","at":[1.1222,0.375,0.4416]},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[1.1222,0.375,-0.8831],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.775,0]},{"id":"basin_water_draw","kind":"water","socket":"sock_basin_water_draw","at":[0,0.975,3.7063]}]});
export const kineticParts = Object.freeze([]);
const _S2W6_FLOORS = Object.freeze([0,1]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[11.4876,12.4875,10.6126],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.2743,0.5,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-1.9494,0.5,0],"yaw":0,"sizeM":[0.93,3.45,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-2.2743,0.5,0],"yaw":0,"sizeM":[0.93,3.45,3.27],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.85,"points":[[0,0,-1.15],[0,3.25,1.15]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_common_room","floorId":0,"kind":"hall","x":-1.9494,"z":0,"hx":2.1119,"hz":3.7288,"floorY":0.5,"ceiling":3.1},{"roomId":"f0_hearth_kitchen","floorId":0,"kind":"kitchen","x":2.1519,"z":0,"hx":1.9094,"hz":3.7288,"floorY":0.5,"ceiling":3.1},{"roomId":"f1_guest_gallery","floorId":1,"kind":"storage","x":-1.9494,"z":0,"hx":2.1119,"hz":3.7288,"floorY":3.75,"ceiling":3.25},{"roomId":"f1_keeper_quarters","floorId":1,"kind":"bedroom","x":2.1519,"z":0,"hx":1.9094,"hz":3.7288,"floorY":3.75,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_common_room","to":"f0_hearth_kitchen","points":[[-0.8934,0.5,0],[1.1972,0.5,0]]},{"id":"door_plan_primary_f1","kind":"doorway","from":"f1_guest_gallery","to":"f1_keeper_quarters","points":[[-0.8934,3.75,0],[1.1972,3.75,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_common_room","to":"f1_guest_gallery"}],"targets":[{"id":"target_f0_common_room","kind":"room","at":[-1.9494,0.5,0]},{"id":"target_f0_hearth_kitchen","kind":"room","at":[2.1519,0.5,0]},{"id":"target_f1_guest_gallery","kind":"room","at":[-1.9494,3.75,0]},{"id":"target_f1_keeper_quarters","kind":"room","at":[2.1519,3.75,0]}],"parts":[{"id":"finish_trim","roomId":"f0_common_room"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.85,"points":[[0,0,-1.15],[0,3.25,1.15]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_common_room","floorId":0,"kind":"hall","x":-2.2743,"z":0,"hx":1.787,"hz":3.7288,"floorY":0.5,"ceiling":3.1},{"roomId":"f0_hearth_kitchen","floorId":0,"kind":"kitchen","x":1.827,"z":0,"hx":2.2344,"hz":3.7288,"floorY":0.5,"ceiling":3.1},{"roomId":"f1_guest_gallery","floorId":1,"kind":"storage","x":-2.2743,"z":0,"hx":1.787,"hz":3.7288,"floorY":3.75,"ceiling":3.25},{"roomId":"f1_keeper_quarters","floorId":1,"kind":"bedroom","x":1.827,"z":0,"hx":2.2344,"hz":3.7288,"floorY":3.75,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_common_room","to":"f0_hearth_kitchen","points":[[-1.3808,0.5,0],[0.7098,0.5,0]]},{"id":"door_plan_alt_f1","kind":"doorway","from":"f1_guest_gallery","to":"f1_keeper_quarters","points":[[-1.3808,3.75,0],[0.7098,3.75,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_common_room","to":"f1_guest_gallery"}],"targets":[{"id":"target_f0_common_room","kind":"room","at":[-2.2743,0.5,0]},{"id":"target_f0_hearth_kitchen","kind":"room","at":[1.827,0.5,0]},{"id":"target_f1_guest_gallery","kind":"room","at":[-2.2743,3.75,0]},{"id":"target_f1_keeper_quarters","kind":"room","at":[1.827,3.75,0]}],"parts":[{"id":"finish_trim","roomId":"f0_common_room"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};
export const fluidContainers = Object.freeze([{"id":"c3_ms_bld_abbey_meadery_cloister_basin","closedShell":true,"initialMass":0,"capacityL":240,"spillRimY":0.75,"allowedKinds":["water"],"ports":[{"id":"c3_ms_bld_abbey_meadery_cloister_basin_open_top","kind":"open_top","localPos":{"x":0,"y":0.75,"z":0},"normal":{"x":0,"y":1,"z":0},"radiusM":0.65}]}]);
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
