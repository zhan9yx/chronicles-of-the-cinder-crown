/**
 * c4_eb_bld_silverloom_brocade_atelier - 银梭织锦圣殿工坊 (Silverloom Brocade Atelier)
 * LA33 Seat 6 standalone mastercraft module (pure-local, zero-conflict).
 *
 * Architectural highlights:
 * - Deep grounded moonstone-root foundation (minY = -1.0m) with courtyard-compound elven massing:
 *   2-story moon-silver fluorite ashlar & ivory plaster Sanctum Loom Hall, east starlight-glass
 *   drying cloister gallery, and southwest courtyard alcove pavilion
 * - Sweeping double-curved emerald-jade glazed scale-tile roof with upturned silver-tipped corner
 *   eaves, filigree veinsilver ridge crest, and a pierced starlight clerestory lantern cupola
 * - Moon-silver root-tracery lancet and rose windows across all four elevations, south arched portal
 *   with overhanging curved canopy, and a second-floor moon-balcony overlooking the entry steps
 * - Walkable 2-story interior featuring a grand central heartwood Jacquard Silverloom dais,
 *   northwest heartwood staircase to the master weaver's gallery, and a west silk-boiling steam stove
 *   with a true continuous hollow vertical smoke flue rising through the silver-collared chimney cap
 * - East starlight-glass cloister houses a dry-carved moonstone & veinsilver star-dew silk-rinsing
 *   basin (strictly zero baked water voxels; registered in spec.waterBasin and interiorMeta.waterBasins)
 * - 6 animated silver-lilac and emerald brocade drapes/banners (clothParts strictly pin: 'top');
 *   loom shuttle, Jacquard heddle frame, and starlight wind-chime specs in kineticMetadata
 */

// Semantic materials (docs/architecture_research/semantic_material_table.json): ashlar, plaster, timber, tile, metal, silk (1-voxel paint())
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

const VS = 1 / 16;
const GRADE = 16;
const ORIGIN_Y = -1.0;
const GROUND_Y = 16;

const W = 208;
const H = 180;
const D = 176;

const CX = 104;
const CZ = 88;

const DECK_Y = 22;
const F2_FLOOR_Y = 78;
const EAVES_Y = 128;

// Main 2-Story Sanctum Loom Hall Bounds (X: 28..156, Z: 24..128)
const HL_X0 = 28;
const HL_X1 = 156;
const HL_Z0 = 24;
const HL_Z1 = 128;
const HLCX = 92;
const HLCZ = 76;

// East Starlight Glass Drying Cloister (X: 156..190, Z: 34..122)
const EC_X1 = 190;
const EC_Z0 = 34;
const EC_Z1 = 122;

// Southwest Courtyard Cloister Pavilion (X: 28..72, Z: 128..152)
const SW_X1 = 72;
const SW_Z1 = 152;

// Dry-Carved Star-Dew Silk-Rinsing Basin (East Starlight Cloister)
const BASIN_X0 = 164;
const BASIN_X1 = 180;
const BASIN_Z0 = 66;
const BASIN_Z1 = 92;
const BASIN_FLOOR_Y = 23;
const BASIN_RIM_Y = 31;

// West Silk-Boiling & Dye Steam Hearth + Continuous Hollow-Flue Chimney
const CHIM_X0 = 18;
const CHIM_X1 = 30;
const CHIM_Z0 = 68;
const CHIM_Z1 = 80;
const CHIM_TOP_Y = 170;
const FLUE_X0 = 22;
const FLUE_X1 = 26;
const FLUE_Z0 = 72;
const FLUE_Z1 = 76;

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
  id: 'stardew_silk_rinsing_basin',
  kind: 'star_dew_silk_rinsing_trough',
  dryCarved: true,
  floorY: toWorldY(BASIN_FLOOR_Y),
  rimY: toWorldY(BASIN_RIM_Y),
  waterLevelY: toWorldY(BASIN_RIM_Y - 2),
  bounds: Object.freeze({
    minX: toWorldX(BASIN_X0 + 2),
    maxX: toWorldX(BASIN_X1 - 2),
    minY: toWorldY(BASIN_FLOOR_Y),
    maxY: toWorldY(BASIN_RIM_Y),
    minZ: toWorldZ(BASIN_Z0 + 2),
    maxZ: toWorldZ(BASIN_Z1 - 2),
  }),
  inlet: Object.freeze({
    x: toWorldX(BASIN_X0 + 2),
    y: toWorldY(BASIN_RIM_Y + 4),
    z: toWorldZ(79),
    source: 'veinsilver_stardew_fountain_spout',
  }),
  outlet: Object.freeze({
    x: toWorldX(BASIN_X1 - 2),
    y: toWorldY(BASIN_FLOOR_Y + 1),
    z: toWorldZ(79),
    target: 'cloister_root_drain_channel',
  }),
});

const DYE_HEARTH_SPEC = Object.freeze({
  id: 'silk_dye_steam_hearth',
  roomId: 'silverloom_ground_hall',
  kind: 'moonstone_silk_boiling_stove',
  firebox: Object.freeze({
    x: toWorldX(27),
    y: toWorldY(DECK_Y + 4),
    z: toWorldZ(74),
    minX: toWorldX(21),
    maxX: toWorldX(34),
    minY: toWorldY(DECK_Y + 1),
    maxY: toWorldY(DECK_Y + 16),
    minZ: toWorldZ(69),
    maxZ: toWorldZ(79),
  }),
  flue: Object.freeze({
    continuousHollow: true,
    minX: toWorldX(FLUE_X0),
    maxX: toWorldX(FLUE_X1),
    minZ: toWorldZ(FLUE_Z0),
    maxZ: toWorldZ(FLUE_Z1),
    startY: toWorldY(DECK_Y + 5),
    exitY: toWorldY(CHIM_TOP_Y),
    capY: toWorldY(CHIM_TOP_Y + 4),
  }),
});

export const entryId = 'c4_eb_bld_silverloom_brocade_atelier';

export const spec = Object.freeze({
  id: entryId,
  name: '银梭织锦圣殿工坊',
  nameEn: 'Silverloom Brocade Atelier',
  culture: 'emerald_bough_starlight_sanctum',
  category: 'building',
  role: 'silverloom_brocade_atelier',
  voxelSizeMeters: VS,
  grade: GRADE,
  originY: ORIGIN_Y,
  gridDims: Object.freeze([W, H, D]),
  stories: 2,
  footprintM: Object.freeze({ width: 10.625, depth: 8.625 }),
  heightM: 11.125,
  interiorMode: 'walkable',
  waterBasin: WATER_BASIN_SPEC,
  palette: Object.freeze({
    moonstonePlinth: 0x7d8ea3,
    fluoriteAshlar: 0xdce4ee,
    moonIvoryPlaster: 0xedf2f7,
    heartwoodTimber: 0x5a3e27,
    warmWalnutFloor: 0x88613f,
    emeraldJadeTile: 0x238274,
    veinsilverMetal: 0xcbd8e8,
    lilacBrocade: 0xc084fc,
    starlightGlow: 0x7dd3fc,
  }),
});

export const facadePlan = Object.freeze({
  style: 'emerald_bough_curved_eave_starlight_sanctum',
  roofType: 'double_curved_emerald_scale_tile_with_starlight_cupola_and_glass_cloister',
  primaryEntrance: 'south',
  elevations: Object.freeze({
    south: Object.freeze({
      features: Object.freeze([
        'moonstone_stepped_entry_and_starlight_lantern_pedestals',
        'south_arched_sanctum_portal_with_curved_emerald_canopy',
        'second_floor_silver_balustrade_moon_balcony',
        'southwest_courtyard_cloister_pavilion_with_brocade_banners',
        'root_tracery_lancet_windows_and_silver_stringcourses',
      ]),
    }),
    north: Object.freeze({
      features: Object.freeze([
        'tall_moon_silver_root_tracery_sanctuary_lancets',
        'heartwood_stepped_piers_and_curved_knee_brackets',
        'upper_starlight_rose_window_and_eave_finials',
      ]),
    }),
    east: Object.freeze({
      features: Object.freeze([
        'starlight_glass_drying_cloister_gallery_with_silver_ribs',
        'sloped_translucent_skylight_and_arched_cloister_bays',
        'upper_main_hall_clerestory_lancets_and_upturned_jade_eaves',
      ]),
    }),
    west: Object.freeze({
      features: Object.freeze([
        'sculpted_moonstone_and_veinsilver_steam_hearth_chimney_stack',
        'twin_lancet_windows_flanking_chimney_buttress',
        'heartwood_pilasters_and_curved_eave_vergeboards',
      ]),
    }),
  }),
});

export const interiorMeta = Object.freeze({
  interiorMode: 'walkable',
  stories: 2,
  floorHeightsM: Object.freeze([toWorldY(DECK_Y), toWorldY(F2_FLOOR_Y)]),
  portals: Object.freeze([
    Object.freeze({
      id: 'south_sanctum_portal',
      facing: 'south',
      clearWidthM: 2.0,
      clearHeightM: 2.875,
      center: Object.freeze({ x: toWorldX(92), y: toWorldY(DECK_Y + 23), z: toWorldZ(HL_Z1) }),
      thresholdY: toWorldY(DECK_Y),
    }),
    Object.freeze({
      id: 'east_cloister_archway',
      facing: 'east',
      clearWidthM: 1.75,
      clearHeightM: 2.625,
      center: Object.freeze({ x: toWorldX(HL_X1), y: toWorldY(DECK_Y + 21), z: toWorldZ(78) }),
      thresholdY: toWorldY(DECK_Y),
    }),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'silverloom_ground_hall',
      floor: 0,
      label: '银梭提花主殿',
      bounds: Object.freeze({
        minX: toWorldX(HL_X0 + 4),
        maxX: toWorldX(HL_X1 - 4),
        minY: toWorldY(DECK_Y),
        maxY: toWorldY(F2_FLOOR_Y - 2),
        minZ: toWorldZ(HL_Z0 + 4),
        maxZ: toWorldZ(HL_Z1 - 4),
      }),
    }),
    Object.freeze({
      id: 'starlight_glass_drying_cloister',
      floor: 0,
      label: '星光玻璃采光晾锦廊',
      bounds: Object.freeze({
        minX: toWorldX(HL_X1),
        maxX: toWorldX(EC_X1 - 3),
        minY: toWorldY(DECK_Y),
        maxY: toWorldY(84),
        minZ: toWorldZ(EC_Z0 + 3),
        maxZ: toWorldZ(EC_Z1 - 3),
      }),
    }),
    Object.freeze({
      id: 'weaver_gallery_loft',
      floor: 1,
      label: '二层织锦画稿观礼廊',
      bounds: Object.freeze({
        minX: toWorldX(HL_X0 + 4),
        maxX: toWorldX(HL_X1 - 4),
        minY: toWorldY(F2_FLOOR_Y),
        maxY: toWorldY(EAVES_Y - 2),
        minZ: toWorldZ(HL_Z0 + 4),
        maxZ: toWorldZ(HL_Z1 - 4),
      }),
    }),
  ]),
  waterBasins: Object.freeze([WATER_BASIN_SPEC]),
  facilities: Object.freeze({
    hearths: Object.freeze([DYE_HEARTH_SPEC]),
    looms: Object.freeze([
      Object.freeze({
        id: 'grand_jacquard_silverloom',
        roomId: 'silverloom_ground_hall',
        center: Object.freeze({ x: toWorldX(96), y: toWorldY(DECK_Y + 20), z: toWorldZ(66) }),
      }),
    ]),
    stairs: Object.freeze([
      Object.freeze({
        id: 'heartwood_gallery_stair',
        fromFloor: 0,
        toFloor: 1,
        x0: toWorldX(36),
        x1: toWorldX(52),
        z0: toWorldZ(34),
        z1: toWorldZ(82),
      }),
    ]),
  }),
});

function makePalette() {
  const plinthA = 0x7d8ea3;
  const plinthB = 0x6e7f94;
  const plinthDark = 0x5d6e82;

  const ashlarA = 0xdce4ee;
  const ashlarB = 0xd1dbe8;
  const mortarCol = 0xb8c5d6;

  const plasterA = 0xedf2f7;
  const plasterB = 0xe5ecf4;

  const heartA = 0x5a3e27;
  const heartB = 0x4e3521;

  const walnutA = 0x88613f;
  const walnutB = 0x7a5637;

  const jadeA = 0x238274;
  const jadeB = 0x1c6d61;
  const jadeC = 0x2d9484;

  const silverA = 0xcbd8e8;
  const silverHi = 0xdee9f5;

  const lilacA = 0xc084fc;
  const lilacB = 0xa868eb;
  const silkSilver = 0xe2e8f0;
  const mintSilk = 0x8ee6c8;

  const glowStar = 0x7dd3fc;
  const emberGlow = 0xf59e42;
  const ironDark = 0x3b4450;

  return {
    plinthCore: plinthDark,
    plinth: paint('ashlar', plinthA),
    ashlar: paint('ashlar', ashlarA),
    plaster: paint('plaster', plasterA),
    heartwood: paint('timber', heartA),
    walnut: paint('timber', walnutA),
    jadeTile: paint('tile', jadeA),
    silver: paint('metal', silverA),
    lilacSilk: paint('silk', lilacA),
    silverSilk: paint('silk', silkSilver),
    iron: ironDark,
    starGlow: glowStar,
    ember: emberGlow,
    ashlarHex: ashlarA,
    plinthHex: plinthA,
    mortarHex: mortarCol,
    heartHex: heartA,
    silverHex: silverA,
  };
}

function addStarlightLantern(g, x, y, z, pal) {
  g.box(x - 2, y, z - 2, x + 2, y + 2, z + 2, pal.plinthCore);
  g.box(x - 1, y + 3, z - 1, x + 1, y + 9, z + 1, pal.silverHex, 'metal');
  g.box(x - 1, y + 10, z - 1, x + 1, y + 15, z + 1, pal.starGlow, 'glow');
  g.box(x - 2, y + 16, z - 2, x + 2, y + 17, z + 2, pal.silverHex, 'metal');
  g.box(x, y + 18, z, x, y + 20, z, pal.silverHex, 'metal');
}

function carveLancetWindow(g, face, plane, uCenter, yBase, halfW, straightH, archR, pal, glassPanes, isXWall) {
  const springY = yBase + straightH;
  const topY = springY + archR;

  for (let y = yBase; y <= topY; y++) {
    let hw = halfW;
    if (y > springY) {
      const dy = y - springY;
      const ratio = dy / Math.max(1, archR);
      hw = Math.max(1, Math.round(halfW * Math.sqrt(Math.max(0, 1 - ratio * ratio))));
    }
    if (isXWall) {
      g.clearBox(plane - 3, y, uCenter - hw, plane + 3, y, uCenter + hw);
    } else {
      g.clearBox(uCenter - hw, y, plane - 3, uCenter + hw, y, plane + 3);
    }
  }

  const stamp = wallFrame(g, face, plane);
  if (isXWall) {
    const outX = face === 'right' ? plane + 1 : plane - 1;
    g.box(Math.min(plane, outX), yBase - 2, uCenter - halfW - 2, Math.max(plane, outX), yBase - 1, uCenter + halfW + 2, pal.silverHex, 'metal');
    g.box(Math.min(plane, outX), yBase - 3, uCenter - halfW - 1, Math.max(plane, outX), yBase - 3, uCenter + halfW + 1, pal.heartHex, 'wood');
    g.box(plane, yBase, uCenter, plane, topY - 1, uCenter, pal.silverHex, 'metal');
    g.box(plane, springY, uCenter - halfW, plane, springY, uCenter + halfW, pal.silverHex, 'metal');
    g.box(plane, springY + Math.floor(archR * 0.45), uCenter - 1, plane, springY + Math.floor(archR * 0.45) + 1, uCenter + 1, pal.silverHex, 'metal');
  } else {
    const outZ = face === 'front' ? plane + 1 : plane - 1;
    g.box(uCenter - halfW - 2, yBase - 2, Math.min(plane, outZ), uCenter + halfW + 2, yBase - 1, Math.max(plane, outZ), pal.silverHex, 'metal');
    g.box(uCenter - halfW - 1, yBase - 3, Math.min(plane, outZ), uCenter + halfW + 1, yBase - 3, Math.max(plane, outZ), pal.heartHex, 'wood');
    g.box(uCenter, yBase, plane, uCenter, topY - 1, plane, pal.silverHex, 'metal');
    g.box(uCenter - halfW, springY, plane, uCenter + halfW, springY, plane, pal.silverHex, 'metal');
    g.box(uCenter - 1, springY + Math.floor(archR * 0.45), plane, uCenter + 1, springY + Math.floor(archR * 0.45) + 1, plane, pal.silverHex, 'metal');
  }

  archRing(stamp, {
    center: uCenter,
    spring: springY,
    radius: halfW + 1,
    thickness: 2,
    depth: 2,
    stone: pal.silverHex,
    joint: pal.mortarHex,
    key: pal.ashlarHex,
  });

  const paneH = (topY - yBase) * VS;
  const paneW = (halfW * 2) * VS;
  const midY = toWorldY(yBase + (topY - yBase) * 0.5);
  if (isXWall) {
    glassPanes.push({
      position: [toWorldX(plane), midY, toWorldZ(uCenter)],
      rotation: [0, Math.PI / 2, 0],
      size: [paneW, paneH],
      tint: 0xbae6fd,
      opacity: 0.34,
    });
  } else {
    glassPanes.push({
      position: [toWorldX(uCenter), midY, toWorldZ(plane)],
      rotation: [0, 0, 0],
      size: [paneW, paneH],
      tint: 0xbae6fd,
      opacity: 0.34,
    });
  }
}

function buildAtelierVoxels(lodLevel) {
  const coarse = lodLevel >= 1;
  const g = grid(W, H, D, VS);
  const pal = makePalette();
  const glassPanes = [];
  const clothParts = [];

  // =========================================================================
  // 1. DEEP MOONSTONE-ROOT FOUNDATION PLINTH (Y = 0..22, minY = -1.0m)
  // =========================================================================
  g.box(HL_X0 - 4, 0, HL_Z0 - 4, HL_X1 + 4, GROUND_Y - 1, HL_Z1 + 4, pal.plinthCore);
  g.box(HL_X1, 0, EC_Z0 - 3, EC_X1 + 3, GROUND_Y - 1, EC_Z1 + 3, pal.plinthCore);
  g.box(HL_X0 - 4, 0, HL_Z1, SW_X1 + 3, GROUND_Y - 1, SW_Z1 + 3, pal.plinthCore);
  g.box(74, 0, HL_Z1, 114, GROUND_Y - 1, SW_Z1 + 8, pal.plinthCore);

  g.box(HL_X0 - 3, GROUND_Y, HL_Z0 - 3, HL_X1 + 3, DECK_Y - 1, HL_Z1 + 3, pal.plinth);
  g.box(HL_X0 - 2, DECK_Y - 1, HL_Z0 - 2, HL_X1 + 2, DECK_Y, HL_Z1 + 2, pal.ashlarHex);
  g.box(HL_X1, GROUND_Y, EC_Z0 - 2, EC_X1 + 2, DECK_Y - 1, EC_Z1 + 2, pal.plinth);
  g.box(HL_X1, DECK_Y - 1, EC_Z0 - 1, EC_X1 + 1, DECK_Y, EC_Z1 + 1, pal.ashlarHex);
  g.box(HL_X0 - 3, GROUND_Y, HL_Z1, SW_X1 + 2, DECK_Y - 1, SW_Z1 + 2, pal.plinth);
  g.box(HL_X0 - 2, DECK_Y - 1, HL_Z1, SW_X1 + 1, DECK_Y, SW_Z1 + 1, pal.ashlarHex);

  // South terraced entry landing and 3 broad moonstone steps
  g.box(76, GROUND_Y, HL_Z1 + 1, 108, DECK_Y, HL_Z1 + 14, pal.ashlarHex);
  g.box(78, GROUND_Y, HL_Z1 + 14, 106, GROUND_Y + 4, HL_Z1 + 19, pal.plinthHex);
  g.box(80, GROUND_Y, HL_Z1 + 19, 104, GROUND_Y + 2, HL_Z1 + 24, pal.plinthHex);

  // Twin starlight crystal lantern pedestals flanking the south steps
  addStarlightLantern(g, 74, DECK_Y + 1, HL_Z1 + 12, pal);
  addStarlightLantern(g, 110, DECK_Y + 1, HL_Z1 + 12, pal);

  // Corner root-buttress spurs anchoring plinth into ground
  const rootCorners = [
    [HL_X0 - 2, HL_Z0 - 2],
    [HL_X1 + 2, HL_Z0 - 2],
    [HL_X0 - 2, SW_Z1 + 1],
    [EC_X1 + 1, EC_Z0 - 1],
    [EC_X1 + 1, EC_Z1 + 1],
  ];
  for (const [rx, rz] of rootCorners) {
    g.box(rx - 3, GROUND_Y, rz - 3, rx + 3, DECK_Y + 4, rz + 3, pal.heartHex, 'wood');
    g.box(rx - 2, DECK_Y + 5, rz - 2, rx + 2, DECK_Y + 10, rz + 2, pal.heartHex, 'wood');
  }

  // Interior walnut & moonstone-inlaid ground floor
  g.box(HL_X0 + 4, DECK_Y, HL_Z0 + 4, HL_X1 - 4, DECK_Y, HL_Z1 - 4, pal.walnut, 'wood');
  g.box(HL_X1 - 3, DECK_Y, EC_Z0 + 3, EC_X1 - 3, DECK_Y, EC_Z1 - 3, pal.ashlarHex);
  g.box(HL_X0 + 3, DECK_Y, HL_Z1 - 2, SW_X1 - 3, DECK_Y, SW_Z1 - 3, pal.ashlarHex);

  // =========================================================================
  // 2. MAIN 2-STORY SANCTUM LOOM HALL WALLS (X: 28..156, Z: 24..128)
  // =========================================================================
  g.box(HL_X0, DECK_Y + 1, HL_Z0, HL_X1, F2_FLOOR_Y, HL_Z0 + 3, pal.ashlar);
  g.box(HL_X0, DECK_Y + 1, HL_Z1 - 3, HL_X1, F2_FLOOR_Y, HL_Z1, pal.ashlar);
  g.box(HL_X0, DECK_Y + 1, HL_Z0, HL_X0 + 3, F2_FLOOR_Y, HL_Z1, pal.ashlar);
  g.box(HL_X1 - 3, DECK_Y + 1, HL_Z0, HL_X1, F2_FLOOR_Y, HL_Z1, pal.ashlar);

  g.box(HL_X0, F2_FLOOR_Y + 1, HL_Z0, HL_X1, EAVES_Y, HL_Z0 + 3, pal.plaster);
  g.box(HL_X0, F2_FLOOR_Y + 1, HL_Z1 - 3, HL_X1, EAVES_Y, HL_Z1, pal.plaster);
  g.box(HL_X0, F2_FLOOR_Y + 1, HL_Z0, HL_X0 + 3, EAVES_Y, HL_Z1, pal.plaster);
  g.box(HL_X1 - 3, F2_FLOOR_Y + 1, HL_Z0, HL_X1, EAVES_Y, HL_Z1, pal.plaster);

  // Continuous horizontal heartwood & veinsilver stringcourses
  for (const yBand of [DECK_Y + 2, DECK_Y + 28, F2_FLOOR_Y - 1, F2_FLOOR_Y + 24, EAVES_Y - 2]) {
    const isMetal = yBand === F2_FLOOR_Y - 1 || yBand === EAVES_Y - 2;
    const mat = isMetal ? 'metal' : 'wood';
    const col = isMetal ? pal.silverHex : pal.heartHex;
    g.box(HL_X0 - 1, yBand, HL_Z0 - 1, HL_X1 + 1, yBand + 1, HL_Z0 + 1, col, mat);
    g.box(HL_X0 - 1, yBand, HL_Z1 - 1, HL_X1 + 1, yBand + 1, HL_Z1 + 1, col, mat);
    g.box(HL_X0 - 1, yBand, HL_Z0 - 1, HL_X0 + 1, yBand + 1, HL_Z1 + 1, col, mat);
    g.box(HL_X1 - 1, yBand, HL_Z0 - 1, HL_X1 + 1, yBand + 1, HL_Z1 + 1, col, mat);
  }

  // Heartwood stepped piers along all 4 main elevations
  const frontStamp = wallFrame(g, 'front', HL_Z1);
  const rearStamp = wallFrame(g, 'rear', HL_Z0);
  const leftStamp = wallFrame(g, 'left', HL_X0);
  const rightStamp = wallFrame(g, 'right', HL_X1);

  for (const px of [30, 56, 74, 110, 128, 154]) {
    steppedPier(frontStamp, {
      center: px,
      base: DECK_Y + 1,
      spring: EAVES_Y - 2,
      half: 2,
      stone: pal.heartHex,
      trim: pal.silverHex,
    });
  }
  for (const px of [30, 56, 80, 104, 128, 154]) {
    steppedPier(rearStamp, {
      center: px,
      base: DECK_Y + 1,
      spring: EAVES_Y - 2,
      half: 2,
      stone: pal.heartHex,
      trim: pal.silverHex,
    });
  }
  for (const pz of [26, 50, 98, 126]) {
    steppedPier(leftStamp, {
      center: pz,
      base: DECK_Y + 1,
      spring: EAVES_Y - 2,
      half: 2,
      stone: pal.heartHex,
      trim: pal.silverHex,
    });
  }
  for (const pz of [26, 52, 78, 104, 126]) {
    steppedPier(rightStamp, {
      center: pz,
      base: F2_FLOOR_Y + 2,
      spring: EAVES_Y - 2,
      half: 2,
      stone: pal.heartHex,
      trim: pal.silverHex,
    });
  }

  // =========================================================================
  // 3. SOUTH GRAND ARCHED PORTAL, CURVED CANOPY & 2F MOON-BALCONY
  // =========================================================================
  const portalSpring = DECK_Y + 34;
  for (let y = DECK_Y + 1; y <= DECK_Y + 46; y++) {
    let hw = 16;
    if (y > portalSpring) {
      const dy = y - portalSpring;
      hw = Math.max(2, Math.round(16 * Math.sqrt(Math.max(0, 1 - (dy / 13) * (dy / 13)))));
    }
    g.clearBox(HLCX - hw, y, HL_Z1 - 5, HLCX + hw, y, HL_Z1 + 3);
  }
  archRing(frontStamp, {
    center: HLCX,
    spring: portalSpring,
    radius: 17,
    thickness: 3,
    depth: 3,
    stone: pal.silverHex,
    joint: pal.mortarHex,
    key: pal.ashlarHex,
  });

  // Curved-eave entrance canopy above portal
  const canopyStep = coarse ? 4 : 2;
  for (let dz = 1; dz <= 14; dz += canopyStep) {
    const droop = Math.round(dz * 0.45 - Math.max(0, dz - 9) * 0.55);
    const cy = 77 - droop;
    g.box(72, cy, HL_Z1 + dz, 112, cy + 1, HL_Z1 + Math.min(14, dz + canopyStep - 1), pal.jadeTile);
  }
  g.box(71, 72, HL_Z1 + 14, 113, 73, HL_Z1 + 15, pal.silverHex, 'metal');
  for (const bx of [74, 110]) {
    for (let s = 0; s < 10; s += 2) {
      g.box(bx - 1, 62 + s, HL_Z1 + 1 + s, bx + 1, 64 + s, HL_Z1 + 2 + s, pal.heartHex, 'wood');
    }
  }

  // Second-floor moon-balcony above canopy
  g.box(72, F2_FLOOR_Y, HL_Z1 + 1, 112, F2_FLOOR_Y + 1, HL_Z1 + 12, pal.walnut, 'wood');
  g.box(72, F2_FLOOR_Y + 13, HL_Z1 + 11, 112, F2_FLOOR_Y + 14, HL_Z1 + 12, pal.silverHex, 'metal');
  g.box(72, F2_FLOOR_Y + 13, HL_Z1 + 1, 73, F2_FLOOR_Y + 14, HL_Z1 + 12, pal.silverHex, 'metal');
  g.box(111, F2_FLOOR_Y + 13, HL_Z1 + 1, 112, F2_FLOOR_Y + 14, HL_Z1 + 12, pal.silverHex, 'metal');
  for (let bx = 74; bx <= 110; bx += 6) {
    g.box(bx, F2_FLOOR_Y + 2, HL_Z1 + 11, bx + 1, F2_FLOOR_Y + 12, HL_Z1 + 12, pal.heartHex, 'wood');
  }
  for (let bz = HL_Z1 + 4; bz <= HL_Z1 + 10; bz += 5) {
    g.box(72, F2_FLOOR_Y + 2, bz, 73, F2_FLOOR_Y + 12, bz + 1, pal.heartHex, 'wood');
    g.box(111, F2_FLOOR_Y + 2, bz, 112, F2_FLOOR_Y + 12, bz + 1, pal.heartHex, 'wood');
  }
  carveLancetWindow(g, 'front', HL_Z1, HLCX, F2_FLOOR_Y + 3, 9, 24, 9, pal, glassPanes, false);

  // =========================================================================
  // 4. MOON-SILVER ROOT-TRACERY WINDOWS ACROSS ALL 4 ELEVATIONS
  // =========================================================================
  carveLancetWindow(g, 'front', HL_Z1, 141, DECK_Y + 12, 6, 20, 6, pal, glassPanes, false);
  carveLancetWindow(g, 'front', HL_Z1, 141, F2_FLOOR_Y + 10, 6, 18, 6, pal, glassPanes, false);
  carveLancetWindow(g, 'front', HL_Z1, 43, F2_FLOOR_Y + 10, 6, 18, 6, pal, glassPanes, false);

  for (const nx of [43, 68, 116, 141]) {
    carveLancetWindow(g, 'rear', HL_Z0, nx, DECK_Y + 12, 6, 22, 6, pal, glassPanes, false);
    carveLancetWindow(g, 'rear', HL_Z0, nx, F2_FLOOR_Y + 10, 6, 18, 6, pal, glassPanes, false);
  }
  carveLancetWindow(g, 'rear', HL_Z0, 92, DECK_Y + 14, 7, 24, 7, pal, glassPanes, false);
  carveLancetWindow(g, 'rear', HL_Z0, 92, F2_FLOOR_Y + 12, 8, 16, 8, pal, glassPanes, false);

  for (const wz of [38, 112]) {
    carveLancetWindow(g, 'left', HL_X0, wz, DECK_Y + 12, 6, 22, 6, pal, glassPanes, true);
    carveLancetWindow(g, 'left', HL_X0, wz, F2_FLOOR_Y + 10, 6, 18, 6, pal, glassPanes, true);
  }

  for (const ez of [39, 65, 91, 115]) {
    carveLancetWindow(g, 'right', HL_X1, ez, F2_FLOOR_Y + 16, 6, 15, 6, pal, glassPanes, true);
  }

  // =========================================================================
  // 5. EAST STARLIGHT GLASS DRYING CLOISTER GALLERY (X: 156..190, Z: 34..122)
  // =========================================================================
  g.clearBox(HL_X1 - 4, DECK_Y + 1, 64, HL_X1 + 2, DECK_Y + 42, 92);
  g.box(HL_X1 - 3, DECK_Y + 42, 62, HL_X1, DECK_Y + 45, 94, pal.heartHex, 'wood');

  g.box(HL_X1, DECK_Y + 1, EC_Z0, EC_X1, DECK_Y + 14, EC_Z0 + 2, pal.ashlar);
  g.box(HL_X1, DECK_Y + 1, EC_Z1 - 2, EC_X1, DECK_Y + 14, EC_Z1, pal.ashlar);
  g.box(EC_X1 - 2, DECK_Y + 1, EC_Z0, EC_X1, DECK_Y + 14, EC_Z1, pal.ashlar);
  g.box(HL_X1, DECK_Y + 15, EC_Z0 - 1, EC_X1 + 1, DECK_Y + 16, EC_Z0 + 2, pal.silverHex, 'metal');
  g.box(HL_X1, DECK_Y + 15, EC_Z1 - 2, EC_X1 + 1, DECK_Y + 16, EC_Z1 + 1, pal.silverHex, 'metal');
  g.box(EC_X1 - 2, DECK_Y + 15, EC_Z0 - 1, EC_X1 + 1, DECK_Y + 16, EC_Z1 + 1, pal.silverHex, 'metal');

  const ribZs = [EC_Z0 + 1, EC_Z0 + 22, EC_Z0 + 44, EC_Z0 + 66, EC_Z1 - 1];
  const rafterStep = coarse ? 4 : 2;
  for (const rz of ribZs) {
    g.box(EC_X1 - 2, DECK_Y + 1, rz - 1, EC_X1 + 1, 70, rz + 1, pal.heartHex, 'wood');
    g.box(EC_X1 - 1, DECK_Y + 16, rz, EC_X1 + 1, 68, rz, pal.silverHex, 'metal');
    for (let dx = 0; dx <= 38; dx += rafterStep) {
      const rx = HL_X1 + dx;
      const ry = Math.round(88 - dx * 0.56 + Math.max(0, dx - 30) * 0.3);
      g.box(rx, ry, rz - 1, rx + rafterStep - 1, ry + 2, rz + 1, pal.heartHex, 'wood');
      g.box(rx, ry + 3, rz, rx + rafterStep - 1, ry + 3, rz, pal.silverHex, 'metal');
    }
  }
  g.box(EC_X1 - 1, 68, EC_Z0 - 2, EC_X1 + 4, 70, EC_Z1 + 2, pal.jadeTile);
  g.box(EC_X1 + 3, 70, EC_Z0 - 2, EC_X1 + 5, 71, EC_Z1 + 2, pal.silverHex, 'metal');
  g.box(HL_X1 + 16, 79, EC_Z0, HL_X1 + 18, 80, EC_Z1, pal.silverHex, 'metal');
  g.box(172, 64, EC_Z0 + 4, 174, 66, EC_Z1 - 4, pal.heartHex, 'wood');

  const cloisterBays = [
    [EC_Z0 + 12, 19],
    [EC_Z0 + 33, 19],
    [EC_Z0 + 55, 19],
    [EC_Z0 + 77, 19],
  ];
  for (const [bz, bw] of cloisterBays) {
    glassPanes.push({
      position: [toWorldX(EC_X1 - 1), toWorldY(52), toWorldZ(bz)],
      rotation: [0, Math.PI / 2, 0],
      size: [bw * VS, 30 * VS],
      tint: 0xbae6fd,
      opacity: 0.3,
    });
  }
  glassPanes.push(
    {
      position: [toWorldX(173), toWorldY(54), toWorldZ(EC_Z0 + 1)],
      rotation: [0, 0, 0],
      size: [30 * VS, 32 * VS],
      tint: 0xbae6fd,
      opacity: 0.3,
    },
    {
      position: [toWorldX(173), toWorldY(54), toWorldZ(EC_Z1 - 1)],
      rotation: [0, 0, 0],
      size: [30 * VS, 32 * VS],
      tint: 0xbae6fd,
      opacity: 0.3,
    },
    {
      position: [toWorldX(173), toWorldY(79), toWorldZ(78)],
      rotation: [Math.PI / 2, 0.51, 0],
      size: [36 * VS, 84 * VS],
      tint: 0x7dd3fc,
      opacity: 0.28,
    }
  );

  // Dry-carved Star-Dew Silk-Rinsing Basin (ZERO baked water voxels)
  g.box(BASIN_X0, DECK_Y + 1, BASIN_Z0, BASIN_X1, BASIN_RIM_Y, BASIN_Z1, pal.ashlarHex);
  g.box(BASIN_X0 - 1, BASIN_RIM_Y, BASIN_Z0 - 1, BASIN_X1 + 1, BASIN_RIM_Y + 1, BASIN_Z1 + 1, pal.silverHex, 'metal');
  g.clearBox(BASIN_X0 + 2, BASIN_FLOOR_Y + 1, BASIN_Z0 + 2, BASIN_X1 - 2, BASIN_RIM_Y + 3, BASIN_Z1 - 2);
  g.box(BASIN_X0 + 2, BASIN_FLOOR_Y, BASIN_Z0 + 2, BASIN_X1 - 2, BASIN_FLOOR_Y, BASIN_Z1 - 2, pal.plinthHex);
  g.box(BASIN_X0 - 1, DECK_Y + 1, 77, BASIN_X0 + 1, BASIN_RIM_Y + 7, 81, pal.silverHex, 'metal');
  g.box(BASIN_X0 + 1, BASIN_RIM_Y + 4, 78, BASIN_X0 + 4, BASIN_RIM_Y + 5, 80, pal.silverHex, 'metal');
  g.box(BASIN_X0, BASIN_RIM_Y + 8, 79, BASIN_X0, BASIN_RIM_Y + 10, 79, pal.starGlow, 'glow');

  // =========================================================================
  // 6. SOUTHWEST COURTYARD CLOISTER PAVILION (X: 28..72, Z: 128..152)
  // =========================================================================
  for (const px of [30, 50, 70]) {
    g.box(px - 2, DECK_Y + 1, SW_Z1 - 2, px + 2, 62, SW_Z1 + 1, pal.heartHex, 'wood');
    g.box(px - 1, DECK_Y + 1, SW_Z1 + 1, px + 1, 60, SW_Z1 + 1, pal.silverHex, 'metal');
  }
  g.box(28, DECK_Y + 1, 139, 32, 62, 142, pal.heartHex, 'wood');
  g.box(28, 60, SW_Z1 - 2, 72, 63, SW_Z1 + 1, pal.heartHex, 'wood');
  g.box(28, 60, HL_Z1, 31, 63, SW_Z1, pal.heartHex, 'wood');
  const pavStep = coarse ? 4 : 2;
  for (let dz = 0; dz <= 28; dz += pavStep) {
    const ry = Math.round(77 - dz * 0.52 + Math.max(0, dz - 20) * 0.45);
    g.box(25, ry, HL_Z1 + 1 + dz, 73, ry + 1, HL_Z1 + 1 + Math.min(28, dz + pavStep - 1), pal.jadeTile);
  }
  g.box(24, 65, SW_Z1 + 4, 74, 66, SW_Z1 + 6, pal.silverHex, 'metal');
  g.box(34, DECK_Y + 1, 134, 62, DECK_Y + 8, 142, pal.walnut, 'wood');
  g.box(36, DECK_Y + 9, 136, 46, DECK_Y + 12, 140, pal.lilacSilk);
  g.box(49, DECK_Y + 9, 136, 59, DECK_Y + 12, 140, pal.silverSilk);

  // =========================================================================
  // 7. WEST SILK-BOILING STEAM HEARTH & TRUE CONTINUOUS HOLLOW FLUE CHIMNEY
  // =========================================================================
  g.box(CHIM_X0, GROUND_Y, CHIM_Z0, CHIM_X1, 90, CHIM_Z1, pal.plinth);
  g.box(CHIM_X0 + 1, 91, CHIM_Z0 + 1, CHIM_X1 - 1, CHIM_TOP_Y, CHIM_Z1 - 1, pal.ashlar);
  for (const cy of [62, 92, 128, 156, CHIM_TOP_Y - 1]) {
    g.box(CHIM_X0, cy, CHIM_Z0, CHIM_X1, cy + 1, CHIM_Z1, pal.silverHex, 'metal');
  }
  g.box(CHIM_X0 + 1, CHIM_TOP_Y + 1, CHIM_Z0 + 1, CHIM_X0 + 2, CHIM_TOP_Y + 4, CHIM_Z0 + 2, pal.silverHex, 'metal');
  g.box(CHIM_X1 - 2, CHIM_TOP_Y + 1, CHIM_Z0 + 1, CHIM_X1 - 1, CHIM_TOP_Y + 4, CHIM_Z0 + 2, pal.silverHex, 'metal');
  g.box(CHIM_X0 + 1, CHIM_TOP_Y + 1, CHIM_Z1 - 2, CHIM_X0 + 2, CHIM_TOP_Y + 4, CHIM_Z1 - 1, pal.silverHex, 'metal');
  g.box(CHIM_X1 - 2, CHIM_TOP_Y + 1, CHIM_Z1 - 2, CHIM_X1 - 1, CHIM_TOP_Y + 4, CHIM_Z1 - 1, pal.silverHex, 'metal');
  g.box(CHIM_X0, CHIM_TOP_Y + 4, CHIM_Z0, CHIM_X1, CHIM_TOP_Y + 5, CHIM_Z1, pal.jadeTile);

  g.box(28, DECK_Y + 1, 68, 36, DECK_Y + 18, 80, pal.plinthHex);
  g.clearBox(24, DECK_Y + 3, 70, 36, DECK_Y + 13, 78);
  g.box(24, DECK_Y + 2, 71, 31, DECK_Y + 3, 77, pal.ember, 'glow');
  g.box(29, DECK_Y + 14, 70, 35, DECK_Y + 15, 78, pal.iron, 'metal');
  g.box(30, DECK_Y + 19, 71, 35, DECK_Y + 23, 77, pal.silverHex, 'metal');
  g.clearBox(31, DECK_Y + 20, 72, 34, DECK_Y + 23, 76);

  // Carve TRUE continuous hollow vertical smoke flue (Y = DECK_Y+5 .. CHIM_TOP_Y+3)
  g.clearBox(FLUE_X0, DECK_Y + 5, FLUE_Z0, FLUE_X1, CHIM_TOP_Y + 3, FLUE_Z1);

  // =========================================================================
  // 8. WALKABLE 2F GALLERY SLAB, HEARTWOOD STAIRCASE & GIANT JACQUARD SILVERLOOM
  // =========================================================================
  g.box(HL_X0 + 4, F2_FLOOR_Y - 1, HL_Z0 + 4, HL_X1 - 4, F2_FLOOR_Y, HL_Z1 - 4, pal.walnut, 'wood');
  g.clearBox(64, F2_FLOOR_Y - 2, 44, 128, F2_FLOOR_Y + 1, 94);
  g.box(63, F2_FLOOR_Y + 1, 43, 129, F2_FLOOR_Y + 12, 44, pal.heartHex, 'wood');
  g.box(63, F2_FLOOR_Y + 1, 94, 129, F2_FLOOR_Y + 12, 95, pal.heartHex, 'wood');
  g.box(63, F2_FLOOR_Y + 1, 43, 64, F2_FLOOR_Y + 12, 95, pal.heartHex, 'wood');
  g.box(128, F2_FLOOR_Y + 1, 43, 129, F2_FLOOR_Y + 12, 95, pal.heartHex, 'wood');
  g.clearBox(65, F2_FLOOR_Y + 2, 43, 127, F2_FLOOR_Y + 10, 44);
  g.clearBox(65, F2_FLOOR_Y + 2, 94, 127, F2_FLOOR_Y + 10, 95);
  g.box(63, F2_FLOOR_Y + 12, 43, 129, F2_FLOOR_Y + 13, 44, pal.silverHex, 'metal');
  g.box(63, F2_FLOOR_Y + 12, 94, 129, F2_FLOOR_Y + 13, 95, pal.silverHex, 'metal');

  // Northwest Heartwood Staircase
  g.clearBox(35, F2_FLOOR_Y - 2, 33, 53, F2_FLOOR_Y + 2, 82);
  const numSteps = 14;
  for (let i = 0; i < numSteps; i++) {
    const sy = DECK_Y + 1 + (i + 1) * 4;
    const sz1 = 82 - i * 3;
    const sz0 = sz1 - 3;
    g.box(36, sy - 3, sz0, 52, sy, sz1, pal.walnut, 'wood');
    g.box(52, sy + 1, sz0, 53, sy + 11, sz0 + 1, pal.heartHex, 'wood');
  }

  // Grand Central Jacquard Silverloom Dais
  g.box(70, DECK_Y + 1, 48, 122, DECK_Y + 3, 84, pal.ashlarHex);
  for (const lx of [76, 116]) {
    for (const lz of [54, 78]) {
      g.box(lx - 2, DECK_Y + 4, lz - 2, lx + 2, DECK_Y + 56, lz + 2, pal.heartHex, 'wood');
      g.box(lx - 1, DECK_Y + 57, lz - 1, lx + 1, DECK_Y + 60, lz + 1, pal.silverHex, 'metal');
    }
  }
  g.box(74, DECK_Y + 52, 52, 118, DECK_Y + 56, 80, pal.heartHex, 'wood');
  g.clearBox(78, DECK_Y + 52, 56, 114, DECK_Y + 56, 76);
  g.box(78, DECK_Y + 42, 64, 114, DECK_Y + 45, 68, pal.silverHex, 'metal');
  g.box(78, DECK_Y + 20, 55, 114, DECK_Y + 23, 58, pal.silverHex, 'metal');
  g.box(78, DECK_Y + 20, 74, 114, DECK_Y + 23, 77, pal.silverHex, 'metal');
  // Cascading lilac & silver brocade web stretched across the loom
  g.box(82, DECK_Y + 21, 58, 110, DECK_Y + 22, 74, pal.lilacSilk);
  g.box(82, DECK_Y + 24, 65, 110, DECK_Y + 42, 66, pal.silverSilk);
  g.box(92, DECK_Y + 23, 66, 100, DECK_Y + 25, 68, pal.silverHex, 'metal');
  g.box(94, DECK_Y + 46, 65, 98, DECK_Y + 48, 67, pal.starGlow, 'glow');

  // 2F Weaver's Design Table & Silk Bolt Racks
  g.box(134, F2_FLOOR_Y + 1, 54, 148, F2_FLOOR_Y + 11, 84, pal.walnut, 'wood');
  g.box(136, F2_FLOOR_Y + 12, 58, 145, F2_FLOOR_Y + 13, 78, pal.silverSilk);
  g.box(140, F2_FLOOR_Y + 12, 81, 142, F2_FLOOR_Y + 16, 83, pal.starGlow, 'glow');

  // =========================================================================
  // 9. DOUBLE-CURVED EMERALD-JADE GLAZED TILE ROOF & STARLIGHT CUPOLA
  // =========================================================================
  const roofStep = coarse ? 4 : 2;
  const halfSpanZ = 56;
  const ridgeY = 160;
  for (let dz = -halfSpanZ; dz <= halfSpanZ; dz += roofStep) {
    const az = Math.abs(dz);
    const t = az / halfSpanZ;
    const curveDrop = Math.round((1 - (1 - t) * (1 - t)) * 34 - Math.max(0, az - 46) * 0.45);
    const ry = ridgeY - curveDrop;
    const z = HLCZ + dz;
    const xFlare = Math.round(t * t * 8);
    const rx0 = HL_X0 - 6 - xFlare;
    const rx1 = HL_X1 + 6 + xFlare;

    g.box(rx0, ry, z, rx1, ry + 2, z + roofStep - 1, pal.jadeTile);
    if (az <= 52) {
      g.box(rx0 + 2, ry - 1, z, rx1 - 2, ry - 1, z + roofStep - 1, pal.heartHex, 'wood');
    }
    g.box(rx0 - 1, ry + 1, z, rx0, ry + 3, z + roofStep - 1, pal.silverHex, 'metal');
    g.box(rx1, ry + 1, z, rx1 + 1, ry + 3, z + roofStep - 1, pal.silverHex, 'metal');
  }

  for (let dz = -48; dz <= 48; dz += roofStep) {
    const az = Math.abs(dz);
    const t = az / halfSpanZ;
    const ry = ridgeY - Math.round((1 - (1 - t) * (1 - t)) * 34) - 2;
    if (ry > EAVES_Y) {
      g.box(HL_X0, EAVES_Y + 1, HLCZ + dz, HL_X0 + 3, ry, HLCZ + dz + roofStep - 1, pal.plaster);
      g.box(HL_X1 - 3, EAVES_Y + 1, HLCZ + dz, HL_X1, ry, HLCZ + dz + roofStep - 1, pal.plaster);
    }
  }

  for (const [fx, fz] of [
    [HL_X0 - 14, HLCZ - halfSpanZ],
    [HL_X1 + 14, HLCZ - halfSpanZ],
    [HL_X0 - 14, HLCZ + halfSpanZ],
    [HL_X1 + 14, HLCZ + halfSpanZ],
  ]) {
    g.box(fx - 1, 131, fz - 1, fx + 1, 137, fz + 1, pal.silverHex, 'metal');
    g.box(fx, 138, fz, fx, 141, fz, pal.starGlow, 'glow');
  }

  g.box(HL_X0 - 8, ridgeY + 2, HLCZ - 1, HL_X1 + 8, ridgeY + 4, HLCZ + 1, pal.silverHex, 'metal');
  for (let rx = HL_X0 - 4; rx <= HL_X1 + 4; rx += 10) {
    g.box(rx, ridgeY + 5, HLCZ, rx + 1, ridgeY + 7, HLCZ, pal.silverHex, 'metal');
  }

  // Central Starlight Clerestory Lantern Cupola
  g.clearBox(78, 150, 64, 106, 165, 88);
  for (const cx of [77, 107]) {
    for (const cz of [63, 89]) {
      g.box(cx - 1, 152, cz - 1, cx + 1, 167, cz + 1, pal.silverHex, 'metal');
    }
  }
  const cupStep = coarse ? 4 : 2;
  for (let i = 0; i <= 8; i += cupStep) {
    const cy = 167 + i;
    g.box(74 + i * 2, cy, 60 + i * 2, 110 - i * 2, cy + cupStep - 1, 92 - i * 2, pal.jadeTile);
  }
  g.box(91, 175, 75, 93, 178, 77, pal.silverHex, 'metal');
  g.box(92, 178, 76, 92, 179, 76, pal.starGlow, 'glow');

  glassPanes.push(
    {
      position: [toWorldX(92), toWorldY(161), toWorldZ(63)],
      rotation: [0, 0, 0],
      size: [26 * VS, 10 * VS],
      tint: 0x7dd3fc,
      opacity: 0.36,
    },
    {
      position: [toWorldX(92), toWorldY(161), toWorldZ(89)],
      rotation: [0, 0, 0],
      size: [26 * VS, 10 * VS],
      tint: 0x7dd3fc,
      opacity: 0.36,
    },
    {
      position: [toWorldX(77), toWorldY(161), toWorldZ(76)],
      rotation: [0, Math.PI / 2, 0],
      size: [22 * VS, 10 * VS],
      tint: 0x7dd3fc,
      opacity: 0.36,
    },
    {
      position: [toWorldX(107), toWorldY(161), toWorldZ(76)],
      rotation: [0, Math.PI / 2, 0],
      size: [22 * VS, 10 * VS],
      tint: 0x7dd3fc,
      opacity: 0.36,
    }
  );

  // Re-ensure continuous hollow smoke flue clearance after roof placement
  g.clearBox(FLUE_X0, DECK_Y + 5, FLUE_Z0, FLUE_X1, CHIM_TOP_Y + 3, FLUE_Z1);

  // =========================================================================
  // 10. ANIMATED SILVER-LILAC BROCADE BANNERS & DRYING DRAPES (STRICTLY pin: 'top')
  // =========================================================================
  clothParts.push(
    {
      position: [toWorldX(74), toWorldY(62), toWorldZ(HL_Z1 + 3)],
      rotation: [0, 0, 0],
      size: [0.68, 2.2],
      tint: 0xc084fc,
      pin: 'top',
      amplitude: 0.08,
      phase: 0.0,
    },
    {
      position: [toWorldX(110), toWorldY(62), toWorldZ(HL_Z1 + 3)],
      rotation: [0, 0, 0],
      size: [0.68, 2.2],
      tint: 0xe2e8f0,
      pin: 'top',
      amplitude: 0.08,
      phase: 1.4,
    },
    {
      position: [toWorldX(40), toWorldY(56), toWorldZ(SW_Z1 + 2)],
      rotation: [0, 0, 0],
      size: [0.62, 1.85],
      tint: 0x2e9787,
      pin: 'top',
      amplitude: 0.075,
      phase: 2.3,
    },
    {
      position: [toWorldX(60), toWorldY(56), toWorldZ(SW_Z1 + 2)],
      rotation: [0, 0, 0],
      size: [0.62, 1.85],
      tint: 0xc084fc,
      pin: 'top',
      amplitude: 0.075,
      phase: 3.6,
    },
    {
      position: [toWorldX(173), toWorldY(62), toWorldZ(50)],
      rotation: [0, Math.PI / 2, 0],
      size: [0.85, 2.35],
      tint: 0xe2e8f0,
      pin: 'top',
      amplitude: 0.065,
      phase: 0.8,
    },
    {
      position: [toWorldX(173), toWorldY(62), toWorldZ(106)],
      rotation: [0, Math.PI / 2, 0],
      size: [0.85, 2.35],
      tint: 0x8ee6c8,
      pin: 'top',
      amplitude: 0.065,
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

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const lodLevel = ctx?.lodLevel ?? 0;
  const { g, glassPanes, clothParts } = buildAtelierVoxels(lodLevel);
  ctx.inspectGrid?.(g, 'root');

  const kineticMetadata = Object.freeze({
    silverloomShuttle: Object.freeze({
      mode: 'reciprocate',
      axis: Object.freeze([1, 0, 0]),
      pivot: Object.freeze([toWorldX(96), toWorldY(DECK_Y + 24), toWorldZ(67)]),
      strokeMeters: 1.6,
      periodSeconds: 1.8,
    }),
    jacquardHeddleFrame: Object.freeze({
      mode: 'reciprocate',
      axis: Object.freeze([0, 1, 0]),
      pivot: Object.freeze([toWorldX(96), toWorldY(DECK_Y + 43), toWorldZ(66)]),
      strokeMeters: 0.28,
      periodSeconds: 1.8,
    }),
    starlightWindChimes: Object.freeze({
      mode: 'oscillate',
      axis: Object.freeze([0, 0, 1]),
      pivot: Object.freeze([toWorldX(92), toWorldY(70), toWorldZ(HL_Z1 + 12)]),
      amplitudeRad: 0.14,
      periodSeconds: 2.6,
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

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[11.5,10.25,9],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"hall","x":0,"z":0,"hx":4.6,"hz":3.6,"floorY":0,"ceiling":8.7125}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

function _s2w6BaseBuild(...args) {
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

// [s2w6-upgrade] Pure-data Wave 6 interface upgrade (zero geometry rewrite)
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0,"z":5.1875},"yaw":0},"contactLocal":{"position":{"x":0,"y":0,"z":4.2875},"yaw":0},"exitLocal":{"position":{"x":0,"y":0,"z":5.1875},"yaw":3.1416}},{"id":"sock_primary_work_station","kind":"station","approachLocal":{"position":{"x":-1.2009,"y":0,"z":0.0844},"yaw":3.1416},"contactLocal":{"position":{"x":-1.2009,"y":0,"z":-0.6656},"yaw":3.1416},"exitLocal":{"position":{"x":-1.2009,"y":0,"z":0.0844},"yaw":6.2832}},{"id":"sock_service_counter","kind":"counter","approachLocal":{"position":{"x":1.2009,"y":0,"z":1.1494},"yaw":3.1416},"contactLocal":{"position":{"x":1.2009,"y":0,"z":0.3994},"yaw":3.1416},"exitLocal":{"position":{"x":1.2009,"y":0,"z":1.1494},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":1.2009,"y":0,"z":-0.0987},"yaw":3.1416},"contactLocal":{"position":{"x":1.2009,"y":0,"z":-0.7987},"yaw":3.1416},"exitLocal":{"position":{"x":1.2009,"y":0,"z":-0.0987},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.4,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":3.1416}},{"id":"sock_basin_water_draw","kind":"water","approachLocal":{"position":{"x":0,"y":0.6,"z":4.0875},"yaw":3.1416},"contactLocal":{"position":{"x":0,"y":0.6,"z":3.2375},"yaw":3.1416},"exitLocal":{"position":{"x":0,"y":0.6,"z":4.0875},"yaw":6.2832}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0,4.2875]},{"id":"primary_work_station","kind":"station","socket":"sock_primary_work_station","at":[-1.2009,0,-0.6656],"domain":"tailoring"},{"id":"service_counter","kind":"counter","socket":"sock_service_counter","at":[1.2009,0,0.3994]},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[1.2009,0,-0.7987],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.4,0]},{"id":"basin_water_draw","kind":"water","socket":"sock_basin_water_draw","at":[0,0.6,3.2375]}]});
export const kineticParts = Object.freeze([]);
export const fluidContainers = Object.freeze([{"id":"c4_eb_bld_silverloom_brocade_atelier_basin","closedShell":true,"initialMass":0,"capacityL":240,"spillRimY":0.75,"allowedKinds":["water"],"ports":[{"id":"c4_eb_bld_silverloom_brocade_atelier_basin_open_top","kind":"open_top","localPos":{"x":0,"y":0.75,"z":0},"normal":{"x":0,"y":1,"z":0},"radiusM":0.65}]}]);
function __arch46OrigBuild(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = _s2w6BaseBuild(...args);
  if (handle && typeof handle === 'object') {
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
