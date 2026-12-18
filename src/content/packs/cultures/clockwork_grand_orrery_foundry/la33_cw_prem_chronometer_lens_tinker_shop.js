/**
 * c4_cw_prem_chronometer_lens_tinker_shop — 精密钟表透镜修配铺 (Chronometer & Lens Tinker Shop)
 * LA33 Seat 3 standalone mastercraft module (pure-local, zero-conflict).
 *
 * Architectural highlights:
 * - Deep grounded charcoal-stone foundation (minY = -1.0m) with asymmetric L-wing workshop massing:
 *   2-story red-brick & cream-plaster horology shop + east sloped-glass optical lens-grinding conservatory
 * - South shopfront featuring a protruding copper-framed bay showcase window displaying brass chronometers,
 *   an arched stone-and-copper portal, and a cantilevered brass monocle & toothed-gear shop signboard
 * - Pitched dark-slate roof inset with large copper-mullioned studio glass skylights on both slopes
 * - East optical conservatory housing a brass grinding turntable and a dry-carved stone/brass lens-grinding
 *   cooling trough (strictly zero baked water voxels; full waterBasin registration in spec and interiorMeta)
 * - West cast-iron soldering & heating stove with true continuous hollow vertical brick/iron smoke flue
 *   rising unobstructed through the brass-collared chimney cap (registered in interiorMeta.facilities.hearths)
 * - Walkable 2-story interior with repair counter, wall pendulum clock, and walnut stairs; 4 shop banners
 *   (clothParts strictly pin: 'top'); signboard gear, grinding turntable & pendulum specs in kineticMetadata
 */

// Semantic materials (docs/architecture_research/semantic_material_table.json): 1-voxel per-voxel paint() sampling
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

const VS = 1 / 16;
const GRADE = 16;
const ORIGIN_Y = -1.0;
const GROUND_Y = 16;

const W = 200;
const H = 168;
const D = 160;

const CX = 100;
const CZ = 80;

const DECK_Y = 22;
const F2_FLOOR_Y = 76;
const EAVES_Y = 122;

// Main 2-Story Shop Bounds (X: 18..146, Z: 24..130)
const SH_X0 = 18;
const SH_X1 = 146;
const SH_Z0 = 24;
const SH_Z1 = 130;
const SHCX = 82;
const SHCZ = 77;

// East Optical Lens-Grinding Conservatory (X: 146..184, Z: 38..118)
const EC_X1 = 184;
const EC_Z0 = 38;
const EC_Z1 = 118;

// Dry-Carved Lens-Grinding Cooling Trough (East Conservatory South)
const TROUGH_X0 = 158;
const TROUGH_X1 = 174;
const TROUGH_Z0 = 84;
const TROUGH_Z1 = 102;
const TROUGH_FLOOR_Y = 23;
const TROUGH_RIM_Y = 31;

// West Soldering & Heating Stove + Continuous Hollow-Flue Chimney
const CHIM_X0 = 8;
const CHIM_X1 = 20;
const CHIM_Z0 = 64;
const CHIM_Z1 = 76;
const CHIM_TOP_Y = 162;
const FLUE_X0 = 12;
const FLUE_X1 = 16;
const FLUE_Z0 = 68;
const FLUE_Z1 = 72;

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
  id: 'lens_grinding_cooling_trough',
  kind: 'optical_grinding_cooling_basin',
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
    source: 'copper_drip_coolant_cock',
  }),
  outlet: Object.freeze({
    x: toWorldX(TROUGH_X1 - 2),
    y: toWorldY(TROUGH_FLOOR_Y + 1),
    z: toWorldZ(93),
    target: 'conservatory_slurry_drain',
  }),
});

const SOLDER_HEARTH_SPEC = Object.freeze({
  id: 'tinker_soldering_hearth',
  roomId: 'horology_ground_shop',
  kind: 'cast_iron_soldering_stove',
  firebox: Object.freeze({
    x: toWorldX(17),
    y: toWorldY(DECK_Y + 4),
    z: toWorldZ(70),
    minX: toWorldX(11),
    maxX: toWorldX(24),
    minY: toWorldY(DECK_Y + 1),
    maxY: toWorldY(DECK_Y + 15),
    minZ: toWorldZ(66),
    maxZ: toWorldZ(74),
  }),
  flue: Object.freeze({
    continuousHollow: true,
    minX: toWorldX(FLUE_X0),
    maxX: toWorldX(FLUE_X1),
    minZ: toWorldZ(FLUE_Z0),
    maxZ: toWorldZ(FLUE_Z1),
    bottomY: toWorldY(DECK_Y + 5),
    topY: toWorldY(CHIM_TOP_Y + 1),
  }),
  chimneyCapY: toWorldY(CHIM_TOP_Y),
});

export const entryId = 'c4_cw_prem_chronometer_lens_tinker_shop';

export const spec = Object.freeze({
  id: entryId,
  name: '精密钟表透镜修配铺',
  nameEn: 'Chronometer and Crystal Lens Tinker Shop',
  buildingRole: 'clockwork_tinker_shop',
  factionId: 'clockwork_grand_orrery_foundry',
  lore: '发条大太阳仪铸造厂街区核心的精密修表与水晶磨镜工坊，红砖铜框凸窗陈列黄铜时计，悬挑单目镜齿轮招牌迎风微转，东翼玻璃花房专设磨镜转盘与冷却石槽。',
  voxelSizeMeters: VS,
  grade: GRADE,
  stories: 2,
  storyHeightsMeters: Object.freeze([3.375, 2.875]),
  doorClearWidthM: 2.0,
  doorClearHeightM: 2.875,
  footprintMeters: Object.freeze({ width: 10.75, depth: 7.75 }),
  waterBasin: WATER_BASIN_SPEC,
  palette: Object.freeze({
    deepStone: 0x484850,
    quoinStone: 0x686070,
    brickRed: 0x884838,
    brickLight: 0x9c5544,
    plasterWarm: 0xd8c8b8,
    plasterLight: 0xe2d4c6,
    walnut: 0x684830,
    darkTimber: 0x483020,
    slateDark: 0x485058,
    slateLight: 0x58626c,
    redCopper: 0xb86838,
    agedBrass: 0xd0a048,
    goldBrass: 0xebbf54,
    darkIron: 0x383840,
    bannerTeal: 0x2e4e64,
    bannerBurgundy: 0x7d2c36,
    emberGlow: 0xff7a2b,
    lampGlow: 0xffd87a,
  }),
});

export const facadePlan = Object.freeze({
  style: 'orrery_foundry_brick_copper_horology_shop',
  primaryEntrance: 'south',
  facades: Object.freeze({
    south: Object.freeze({
      features: Object.freeze([
        'protruding_copper_framed_bay_showcase_window',
        'arched_shop_portal_with_copper_canopy_and_streetlamps',
        'cantilevered_brass_monocle_and_gear_shop_signboard',
        'half_timbered_2f_and_sloped_glass_roof_skylights',
      ]),
    }),
    north: Object.freeze({
      features: Object.freeze([
        'stepped_stone_buttresses_and_copper_belt_course',
        '1f_brick_and_2f_plaster_copper_mullioned_windows',
        'sloped_north_studio_glass_skylights',
        'east_optical_conservatory_rear_window',
      ]),
    }),
    west: Object.freeze({
      features: Object.freeze([
        'external_brick_and_iron_soldering_chimney_with_hollow_flue',
        'stepped_stone_buttresses_and_gable_timber_framing',
        'arched_workshop_windows_1f_and_2f',
        'slate_gable_bargeboards',
      ]),
    }),
    east: Object.freeze({
      features: Object.freeze([
        'sloped_glass_optical_lens_grinding_conservatory',
        'copper_mullioned_conservatory_windows_and_brick_knee_wall',
        '2f_horology_loft_gable_windows',
        'copper_ridge_weathervane',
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
      centerX: toWorldX(96),
      floorY: toWorldY(DECK_Y),
      clearWidthM: 2.0,
      clearHeightM: 2.875,
    }),
    staircase: Object.freeze({
      fromFloor: 1,
      toFloor: 2,
      minX: toWorldX(26),
      maxX: toWorldX(38),
      minZ: toWorldZ(32),
      maxZ: toWorldZ(84),
      riseMeters: 3.375,
    }),
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'horology_ground_shop',
      name: '一楼精密修表与展示大厅',
      floor: 1,
      floorY: toWorldY(DECK_Y),
      ceilingY: toWorldY(F2_FLOOR_Y),
      bounds: Object.freeze({
        minX: toWorldX(SH_X0 + 5),
        maxX: toWorldX(SH_X1 - 5),
        minY: toWorldY(DECK_Y),
        maxY: toWorldY(F2_FLOOR_Y),
        minZ: toWorldZ(SH_Z0 + 5),
        maxZ: toWorldZ(SH_Z1 - 5),
      }),
      features: Object.freeze([
        'bay_window_chronometer_display_shelf',
        'walnut_clock_repair_counter',
        'tinker_soldering_hearth',
      ]),
    }),
    Object.freeze({
      id: 'east_optical_conservatory',
      name: '东翼光学磨镜采光花房',
      floor: 1,
      floorY: toWorldY(DECK_Y),
      ceilingY: toWorldY(74),
      bounds: Object.freeze({
        minX: toWorldX(SH_X1),
        maxX: toWorldX(EC_X1 - 4),
        minY: toWorldY(DECK_Y),
        maxY: toWorldY(74),
        minZ: toWorldZ(EC_Z0 + 4),
        maxZ: toWorldZ(EC_Z1 - 4),
      }),
      features: Object.freeze([
        'brass_lens_grinding_turntable',
        'lens_grinding_cooling_trough',
        'sloped_glass_skylight_roof',
      ]),
    }),
    Object.freeze({
      id: 'upper_master_horology_loft',
      name: '二楼天窗精调工坊阁楼',
      floor: 2,
      floorY: toWorldY(F2_FLOOR_Y + 2),
      ceilingY: toWorldY(EAVES_Y),
      bounds: Object.freeze({
        minX: toWorldX(SH_X0 + 5),
        maxX: toWorldX(SH_X1 - 5),
        minY: toWorldY(F2_FLOOR_Y + 2),
        maxY: toWorldY(EAVES_Y),
        minZ: toWorldZ(SH_Z0 + 5),
        maxZ: toWorldZ(SH_Z1 - 5),
      }),
      features: Object.freeze([
        'north_and_south_studio_skylights',
        'master_calibration_bench',
      ]),
    }),
  ]),
  waterBasins: Object.freeze([WATER_BASIN_SPEC]),
  facilities: Object.freeze({
    hearths: Object.freeze([SOLDER_HEARTH_SPEC]),
  }),
});

function pickBrick(y, coarse) {
  if (coarse) return 0x884838;
  return Math.floor(y / 5) % 2 === 0 ? 0x884838 : 0x9c5544;
}

function pickPlaster(y, coarse) {
  if (coarse) return 0xd8c8b8;
  return Math.floor(y / 10) % 2 === 0 ? 0xd8c8b8 : 0xe2d4c6;
}

function pickSlate(y, coarse) {
  if (coarse) return 0x485058;
  return Math.floor(y / 3) % 2 === 0 ? 0x485058 : 0x58626c;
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

const P_BRICK = paint('ashlar', 0x924f3e); // clockwork_kiln_brick
const P_PLASTER = paint('plaster', 0xd8c8b8); // workshop_lime_plaster

function setBandedBrick(g, x0, y0, z0, x1, y1, z1, coarse) {
  const ix0 = Math.max(0, Math.floor(Math.min(x0, x1)));
  const ix1 = Math.min(W - 1, Math.floor(Math.max(x0, x1)));
  const iy0 = Math.max(0, Math.floor(Math.min(y0, y1)));
  const iy1 = Math.min(H - 1, Math.floor(Math.max(y0, y1)));
  const iz0 = Math.max(0, Math.floor(Math.min(z0, z1)));
  const iz1 = Math.min(D - 1, Math.floor(Math.max(z0, z1)));
  for (let y = iy0; y <= iy1; y++) {
    for (let z = iz0; z <= iz1; z++) {
      for (let x = ix0; x <= ix1; x++) {
        g.set(x, y, z, coarse ? pickBrick(y, true) : P_BRICK(x, y, z), undefined);
      }
    }
  }
}

function setBandedPlaster(g, x0, y0, z0, x1, y1, z1, coarse) {
  const ix0 = Math.max(0, Math.floor(Math.min(x0, x1)));
  const ix1 = Math.min(W - 1, Math.floor(Math.max(x0, x1)));
  const iy0 = Math.max(0, Math.floor(Math.min(y0, y1)));
  const iy1 = Math.min(H - 1, Math.floor(Math.max(y0, y1)));
  const iz0 = Math.max(0, Math.floor(Math.min(z0, z1)));
  const iz1 = Math.min(D - 1, Math.floor(Math.max(z0, z1)));
  for (let y = iy0; y <= iy1; y++) {
    for (let z = iz0; z <= iz1; z++) {
      for (let x = ix0; x <= ix1; x++) {
        g.set(x, y, z, coarse ? pickPlaster(y, true) : P_PLASTER(x, y, z), undefined);
      }
    }
  }
}

function addCopperWindow(g, face, plane, uCenter, vBottom, w, h, coarse, glassPanes) {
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

  stamp(u0 - 2, v0 - 2, -1, u1 + 2, v0, 3, 0x686070, undefined);
  stamp(u0 - 2, v1, -1, u1 + 2, v1 + 2, 3, 0xb86838, 'metal');
  stamp(u0 - 2, v0, -1, u0 - 1, v1, 2, 0x383840, 'metal');
  stamp(u1 + 1, v0, -1, u1 + 2, v1, 2, 0x383840, 'metal');

  if (!coarse) {
    stamp(uCenter, v0 + 1, -1, uCenter, v1 - 1, 0, 0xd0a048, 'metal');
    const vm = Math.floor((v0 + v1) * 0.5);
    stamp(u0 + 1, vm, -1, u1 - 1, vm, 0, 0xd0a048, 'metal');
  }

  const paneW = +((w - 1) * VS).toFixed(4);
  const paneH = +((h - 1) * VS).toFixed(4);
  const cy = toWorldY((v0 + v1) * 0.5);
  if (face === 'front') {
    glassPanes.push({
      position: [toWorldX(uCenter), cy, toWorldZ(plane - 1.5)],
      rotation: [0, 0, 0],
      size: [paneW, paneH],
      tint: 0x99e0f5,
    });
  } else if (face === 'rear') {
    glassPanes.push({
      position: [toWorldX(uCenter), cy, toWorldZ(plane + 1.5)],
      rotation: [0, Math.PI, 0],
      size: [paneW, paneH],
      tint: 0x99e0f5,
    });
  } else if (face === 'right') {
    glassPanes.push({
      position: [toWorldX(plane - 1.5), cy, toWorldZ(uCenter)],
      rotation: [0, Math.PI / 2, 0],
      size: [paneW, paneH],
      tint: 0x99e0f5,
    });
  } else {
    glassPanes.push({
      position: [toWorldX(plane + 1.5), cy, toWorldZ(uCenter)],
      rotation: [0, -Math.PI / 2, 0],
      size: [paneW, paneH],
      tint: 0x99e0f5,
    });
  }
}

function buildShopVoxels(lodLevel) {
  const coarse = lodLevel >= 1;
  const g = grid(W, H, D, VS);
  const glassPanes = [];
  const clothParts = [];

  // 1. Deep Grounded Charcoal Stone Foundation (Y: 0..16 = -1.0m to 0.0m) & Plinth (Y: 16..22)
  setBox(g, CHIM_X0, 0, SH_Z0 - 4, SH_X1 + 4, GROUND_Y, SH_Z1 + 14, 0x484850, undefined);
  setBox(g, SH_X1, 0, EC_Z0 - 2, EC_X1 + 2, GROUND_Y, EC_Z1 + 2, 0x484850, undefined);

  setBox(g, SH_X0 - 2, GROUND_Y, SH_Z0 - 2, SH_X1 + 2, DECK_Y - 1, SH_Z1 + 2, 0x484850, undefined);
  setBox(g, SH_X1, GROUND_Y, EC_Z0 - 1, EC_X1 + 1, DECK_Y - 1, EC_Z1 + 1, 0x484850, undefined);
  // Walnut interior shop floor
  setBox(g, SH_X0 + 2, DECK_Y - 1, SH_Z0 + 2, SH_X1 - 2, DECK_Y, SH_Z1 - 2, 0x684830, 'wood');
  setBox(g, SH_X1 - 2, DECK_Y - 1, EC_Z0 + 2, EC_X1 - 2, DECK_Y, EC_Z1 - 2, 0x684830, 'wood');

  // South ceremonial entry steps (centered at X = 96) & bay window stone plinth (X: 26..66)
  setBox(g, 76, GROUND_Y, SH_Z1 + 1, 116, DECK_Y - 1, SH_Z1 + 8, 0x686070, undefined);
  setBox(g, 78, GROUND_Y, SH_Z1 + 9, 114, DECK_Y - 3, SH_Z1 + 13, 0x484850, undefined);
  setBox(g, 24, GROUND_Y, SH_Z1 + 1, 68, 32, SH_Z1 + 11, 0x686070, undefined);

  // 2. Main 2-Story Horology Shop Shell (1F Red Brick Y: 22..76, 2F Cream Plaster Y: 77..122)
  setBandedBrick(g, SH_X0, DECK_Y + 1, SH_Z0, SH_X1, F2_FLOOR_Y, SH_Z1, coarse);
  setBandedPlaster(g, SH_X0, F2_FLOOR_Y + 1, SH_Z0, SH_X1, EAVES_Y, SH_Z1, coarse);
  clearBox(g, SH_X0 + 5, DECK_Y + 1, SH_Z0 + 5, SH_X1 - 5, EAVES_Y - 2, SH_Z1 - 5);
  // 2F walnut floor slab
  setBox(g, SH_X0 + 4, F2_FLOOR_Y, SH_Z0 + 4, SH_X1 - 4, F2_FLOOR_Y + 2, SH_Z1 - 4, 0x684830, 'wood');

  // Horizontal riveted red-copper belt cornice & 2F dark walnut half-timber framing
  setBox(g, SH_X0 - 2, F2_FLOOR_Y - 1, SH_Z0 - 2, SH_X1 + 2, F2_FLOOR_Y + 1, SH_Z1 + 2, 0xb86838, 'metal');
  clearBox(g, SH_X0 + 4, F2_FLOOR_Y - 2, SH_Z0 + 4, SH_X1 - 4, F2_FLOOR_Y + 2, SH_Z1 - 4);
  for (const tx of [SH_X0, 46, 74, 118, SH_X1 - 2]) {
    setBox(g, tx - 1, F2_FLOOR_Y + 2, SH_Z1, tx + 2, EAVES_Y, SH_Z1 + 1, 0x483020, 'wood');
    setBox(g, tx - 1, F2_FLOOR_Y + 2, SH_Z0 - 1, tx + 2, EAVES_Y, SH_Z0, 0x483020, 'wood');
  }
  for (const tz of [SH_Z0, 56, 98, SH_Z1 - 2]) {
    setBox(g, SH_X0 - 1, F2_FLOOR_Y + 2, tz - 1, SH_X0, EAVES_Y, tz + 2, 0x483020, 'wood');
    setBox(g, SH_X1, F2_FLOOR_Y + 2, tz - 1, SH_X1 + 1, EAVES_Y, tz + 2, 0x483020, 'wood');
  }

  // Stepped corner stone buttresses
  const frontStamp = wallFrame(g, 'front', SH_Z1);
  const rearStamp = wallFrame(g, 'rear', SH_Z0);
  const leftStamp = wallFrame(g, 'left', SH_X0);
  steppedPier(frontStamp, { center: 22, base: DECK_Y, spring: 72, half: 3, stone: 0x686070, trim: 0xb86838 });
  steppedPier(frontStamp, { center: 142, base: DECK_Y, spring: 72, half: 3, stone: 0x686070, trim: 0xb86838 });
  steppedPier(rearStamp, { center: 26, base: DECK_Y, spring: 112, half: 3, stone: 0x686070, trim: 0xb86838 });
  steppedPier(rearStamp, { center: 82, base: DECK_Y, spring: 112, half: 3, stone: 0x686070, trim: 0xb86838 });
  steppedPier(rearStamp, { center: 138, base: DECK_Y, spring: 112, half: 3, stone: 0x686070, trim: 0xb86838 });
  steppedPier(leftStamp, { center: 34, base: DECK_Y, spring: 112, half: 3, stone: 0x686070, trim: 0xb86838 });
  steppedPier(leftStamp, { center: 120, base: DECK_Y, spring: 112, half: 3, stone: 0x686070, trim: 0xb86838 });

  // 3. South Arched Shop Portal (X: 80..112, clear width 2.0m, clear height 2.875m) & Copper Canopy
  clearBox(g, 80, DECK_Y + 1, SH_Z1 - 6, 112, 68, SH_Z1 + 3);
  archRing(frontStamp, {
    center: 96,
    spring: 56,
    radius: 16,
    thickness: 3,
    depth: 4,
    stone: 0x686070,
    joint: 0x484850,
    key: 0xd0a048,
  });
  for (let s = 0; s < 5; s++) {
    setBox(g, 76, 72 + s, SH_Z1 + 1, 116, 72 + s, SH_Z1 + 11 - s * 2, 0xb86838, 'metal');
  }
  for (const lx of [76, 116]) {
    setBox(g, lx, 52, SH_Z1 + 4, lx, 56, SH_Z1 + 4, 0x383840, 'metal');
    setBox(g, lx - 1, 47, SH_Z1 + 3, lx + 1, 51, SH_Z1 + 5, 0xffd87a, 'glow');
  }

  // 4. Protruding Copper-Framed Bay Showcase Window (South-West, X: 26..66, Z: 130..140, Y: 33..66)
  clearBox(g, 28, 33, SH_Z1 - 5, 64, 64, SH_Z1 + 10);
  // Copper mullions & bay roof hood
  for (const bx of [26, 39, 53, 66]) {
    setBox(g, bx, 32, SH_Z1 + 8, bx + 1, 66, SH_Z1 + 10, 0xb86838, 'metal');
  }
  setBox(g, 25, 32, SH_Z1 + 1, 67, 34, SH_Z1 + 11, 0x686070, undefined);
  for (let s = 0; s < 5; s++) {
    setBox(g, 24, 66 + s, SH_Z1 + 1, 68, 66 + s, SH_Z1 + 12 - s * 2, 0xb86838, 'metal');
  }
  // Brass tabletop chronometers & crystal lenses displayed inside the bay showcase
  setBox(g, 32, 35, SH_Z1 + 2, 38, 43, SH_Z1 + 6, 0xebbf54, 'metal');
  setBox(g, 45, 35, SH_Z1 + 2, 51, 45, SH_Z1 + 6, 0xd0a048, 'metal');
  setBox(g, 56, 35, SH_Z1 + 2, 62, 42, SH_Z1 + 6, 0xffd87a, 'glow');
  // Bay showcase glass panes (front + left/right cheeks)
  glassPanes.push(
    {
      position: [toWorldX(46), toWorldY(49), toWorldZ(SH_Z1 + 9.5)],
      rotation: [0, 0, 0],
      size: [2.4, 1.95],
      tint: 0xb2ecff,
    },
    {
      position: [toWorldX(26.5), toWorldY(49), toWorldZ(SH_Z1 + 5)],
      rotation: [0, -Math.PI / 2, 0],
      size: [0.55, 1.95],
      tint: 0xb2ecff,
    },
    {
      position: [toWorldX(66.5), toWorldY(49), toWorldZ(SH_Z1 + 5)],
      rotation: [0, Math.PI / 2, 0],
      size: [0.55, 1.95],
      tint: 0xb2ecff,
    }
  );

  // 5. Signature Cantilevered Brass Monocle & Toothed Gear Shop Signboard (South-East, X: 120..144, Y: 60..84)
  setBox(g, 122, 82, SH_Z1 + 1, 142, 84, SH_Z1 + 10, 0x383840, 'metal');
  setBox(g, 122, 74, SH_Z1 + 1, 124, 82, SH_Z1 + 3, 0x383840, 'metal');
  // Brass magnifying monocle ring (radius 6) & interlocked brass gearwheel (radius 5)
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    const mx = Math.round(130 + Math.cos(a) * 6);
    const my = Math.round(70 + Math.sin(a) * 6);
    setBox(g, mx, my, SH_Z1 + 7, mx, my, SH_Z1 + 9, 0xebbf54, 'metal');
    const gx = Math.round(140 + Math.cos(a) * 5);
    const gy = Math.round(74 + Math.sin(a) * 5);
    setBox(g, gx, gy, SH_Z1 + 7, gx, gy, SH_Z1 + 9, 0xb86838, 'metal');
  }
  setBox(g, 129, 60, SH_Z1 + 7, 131, 64, SH_Z1 + 9, 0xd0a048, 'metal');

  // 6. Copper-Mullioned Shop Windows on all 4 facades (1F & 2F)
  addCopperWindow(g, 'front', SH_Z1, 46, 86, 16, 22, coarse, glassPanes);
  addCopperWindow(g, 'front', SH_Z1, 96, 86, 16, 22, coarse, glassPanes);
  addCopperWindow(g, 'front', SH_Z1, 132, 86, 14, 22, coarse, glassPanes);
  addCopperWindow(g, 'front', SH_Z1, 132, 38, 12, 20, coarse, glassPanes);

  addCopperWindow(g, 'rear', SH_Z0, 54, 38, 16, 22, coarse, glassPanes);
  addCopperWindow(g, 'rear', SH_Z0, 110, 38, 16, 22, coarse, glassPanes);
  addCopperWindow(g, 'rear', SH_Z0, 54, 86, 16, 22, coarse, glassPanes);
  addCopperWindow(g, 'rear', SH_Z0, 110, 86, 16, 22, coarse, glassPanes);

  addCopperWindow(g, 'left', SH_X0, 48, 38, 12, 20, coarse, glassPanes);
  addCopperWindow(g, 'left', SH_X0, 102, 38, 12, 20, coarse, glassPanes);
  addCopperWindow(g, 'left', SH_X0, 48, 86, 12, 20, coarse, glassPanes);
  addCopperWindow(g, 'left', SH_X0, 102, 86, 12, 20, coarse, glassPanes);

  addCopperWindow(g, 'right', SH_X1, 56, 86, 14, 20, coarse, glassPanes);
  addCopperWindow(g, 'right', SH_X1, 98, 86, 14, 20, coarse, glassPanes);

  // 7. East Sloped-Glass Optical Lens-Grinding Conservatory (X: 146..184, Z: 38..118)
  setBandedBrick(g, SH_X1, DECK_Y + 1, EC_Z0, EC_X1, 44, EC_Z1, coarse);
  clearBox(g, SH_X1 - 5, DECK_Y + 1, EC_Z0 + 4, EC_X1 - 4, 46, EC_Z1 - 4);
  // Wide arched internal passage between Main Shop 1F and East Conservatory
  clearBox(g, SH_X1 - 6, DECK_Y + 1, 64, SH_X1 + 2, 64, 92);
  // Copper conservatory corner columns & sloped glass roof mullions (Y: 45..76)
  for (const cz of [EC_Z0, 64, 92, EC_Z1]) {
    setBox(g, EC_X1 - 2, 44, cz - 1, EC_X1, 58, cz + 1, 0xb86838, 'metal');
    for (let s = 0; s <= 38; s++) {
      const ry = 58 + Math.floor((38 - s) * 0.45);
      setBox(g, SH_X1 + s, ry, cz - 1, SH_X1 + s, ry + 1, cz + 1, 0xb86838, 'metal');
    }
  }
  // Copper eaves beam along conservatory perimeter
  setBox(g, EC_X1 - 2, 57, EC_Z0, EC_X1, 59, EC_Z1, 0xb86838, 'metal');
  // Conservatory side & sloped skylight glass panes
  glassPanes.push(
    {
      position: [toWorldX(EC_X1 - 1), toWorldY(51), toWorldZ(78)],
      rotation: [0, Math.PI / 2, 0],
      size: [4.8, 0.85],
      tint: 0x99e0f5,
    },
    {
      position: [toWorldX(165), toWorldY(67), toWorldZ(78)],
      rotation: [0, Math.PI / 2, 0.42],
      size: [4.8, 2.45],
      tint: 0x99e0f5,
    }
  );

  // Brass optical lens-grinding turntable bench inside East Conservatory
  setBox(g, 156, DECK_Y + 1, 50, 174, DECK_Y + 12, 70, 0x684830, 'wood');
  setBox(g, 160, DECK_Y + 13, 54, 170, DECK_Y + 15, 66, 0xebbf54, 'metal');
  setBox(g, 164, DECK_Y + 15, 58, 166, DECK_Y + 18, 62, 0x383840, 'metal');

  // Dry-Carved Stone & Brass Lens-Grinding Cooling Trough (STRICTLY ZERO BAKED WATER VOXELS)
  setBox(g, TROUGH_X0, DECK_Y + 1, TROUGH_Z0, TROUGH_X1, TROUGH_RIM_Y, TROUGH_Z1, 0x484850, undefined);
  setBox(g, TROUGH_X0, TROUGH_RIM_Y, TROUGH_Z0, TROUGH_X1, TROUGH_RIM_Y + 1, TROUGH_Z1, 0xd0a048, 'metal');
  clearBox(g, TROUGH_X0 + 2, TROUGH_FLOOR_Y + 1, TROUGH_Z0 + 2, TROUGH_X1 - 2, TROUGH_RIM_Y + 2, TROUGH_Z1 - 2);
  setBox(g, TROUGH_X0, TROUGH_RIM_Y + 2, 92, TROUGH_X0 + 4, TROUGH_RIM_Y + 4, 94, 0xb86838, 'metal');

  // 8. West Cast-Iron Soldering & Heating Stove + Continuous Hollow-Flue Chimney
  setBandedBrick(g, CHIM_X0, GROUND_Y, CHIM_Z0, CHIM_X1, 108, CHIM_Z1, coarse);
  setBox(g, CHIM_X0 + 1, 109, CHIM_Z0 + 1, CHIM_X1 - 1, CHIM_TOP_Y - 3, CHIM_Z1 - 1, 0x383840, 'metal');
  setBox(g, CHIM_X0, CHIM_TOP_Y - 2, CHIM_Z0, CHIM_X1, CHIM_TOP_Y, CHIM_Z1, 0xd0a048, 'metal');
  // Interior cast-iron stove firebox facing 1F shop
  clearBox(g, 13, DECK_Y + 1, 67, 25, DECK_Y + 14, 73);
  setBox(g, 15, DECK_Y + 1, 68, 22, DECK_Y + 2, 72, 0x383840, 'metal');
  setBox(g, 16, DECK_Y + 2, 69, 21, DECK_Y + 3, 71, 0xff7a2b, 'glow');
  // CRITICAL: True continuous hollow vertical smoke flue from firebox through brass chimney cap
  clearBox(g, FLUE_X0, DECK_Y + 5, FLUE_Z0, FLUE_X1, CHIM_TOP_Y + 2, FLUE_Z1);

  // 9. Pitched Dark-Slate Roof with Flush Copper-Mullioned Studio Skylights (Y: 122..158)
  for (let dz = 0; dz <= 55; dz++) {
    const ry = EAVES_Y + Math.round((55 - dz) * 0.65);
    const sCol = pickSlate(ry, coarse);
    // Leave skylight cutout bays (X: 52..112, dz: 14..38) on both south & north slopes
    const inSkylightZ = dz >= 14 && dz <= 38;
    if (inSkylightZ) {
      setBox(g, SH_X0 - 3, ry - 2, SHCZ - dz, 51, ry, SHCZ - dz, sCol, undefined);
      setBox(g, 113, ry - 2, SHCZ - dz, SH_X1 + 3, ry, SHCZ - dz, sCol, undefined);
      setBox(g, SH_X0 - 3, ry - 2, SHCZ + dz, 51, ry, SHCZ + dz, sCol, undefined);
      setBox(g, 113, ry - 2, SHCZ + dz, SH_X1 + 3, ry, SHCZ + dz, sCol, undefined);
      // Copper skylight mullions across cutout
      for (const mx of [52, 72, 92, 112]) {
        setBox(g, mx, ry - 1, SHCZ - dz, mx + 1, ry, SHCZ - dz, 0xb86838, 'metal');
        setBox(g, mx, ry - 1, SHCZ + dz, mx + 1, ry, SHCZ + dz, 0xb86838, 'metal');
      }
    } else {
      setBox(g, SH_X0 - 3, ry - 2, SHCZ - dz, SH_X1 + 3, ry, SHCZ - dz, sCol, undefined);
      setBox(g, SH_X0 - 3, ry - 2, SHCZ + dz, SH_X1 + 3, ry, SHCZ + dz, sCol, undefined);
    }
    // West & East plaster gable infill triangles
    setBandedPlaster(g, SH_X0, EAVES_Y, SHCZ - dz, SH_X0 + 4, ry - 2, SHCZ + dz, coarse);
    setBandedPlaster(g, SH_X1 - 4, EAVES_Y, SHCZ - dz, SH_X1, ry - 2, SHCZ + dz, coarse);
  }
  // Copper ridge cap & brass astronomical weathervane
  setBox(g, SH_X0 - 3, 156, SHCZ - 1, SH_X1 + 3, 159, SHCZ + 1, 0xb86838, 'metal');
  setBox(g, SHCX - 1, 159, SHCZ - 1, SHCX + 1, 166, SHCZ + 1, 0xebbf54, 'metal');
  setBox(g, SHCX - 6, 163, SHCZ, SHCX + 6, 164, SHCZ, 0xd0a048, 'metal');
  // Flush studio skylight glass panes on South & North roof slopes
  glassPanes.push(
    {
      position: [toWorldX(82), toWorldY(141), toWorldZ(SHCZ + 26)],
      rotation: [0.58, 0, 0],
      size: [3.65, 1.75],
      tint: 0x99e0f5,
    },
    {
      position: [toWorldX(82), toWorldY(141), toWorldZ(SHCZ - 26)],
      rotation: [-0.58, 0, 0],
      size: [3.65, 1.75],
      tint: 0x99e0f5,
    }
  );

  // 10. Walkable Shop Interior: Clock-Repair Counter, Wall Pendulum Clock & Walnut Staircase
  setBox(g, 56, DECK_Y + 1, 74, 118, DECK_Y + 11, 84, 0x684830, 'wood');
  setBox(g, 55, DECK_Y + 11, 73, 119, DECK_Y + 12, 85, 0xd0a048, 'metal');
  // Tall brass grandfather pendulum clock on north wall
  setBox(g, 78, DECK_Y + 1, SH_Z0 + 6, 88, DECK_Y + 38, SH_Z0 + 12, 0x483020, 'wood');
  setBox(g, 80, DECK_Y + 26, SH_Z0 + 12, 86, DECK_Y + 34, SH_Z0 + 13, 0xffd87a, 'glow');

  // Walkable walnut staircase along NW interior wall (1F -> 2F Loft)
  clearBox(g, 25, F2_FLOOR_Y, 30, 39, F2_FLOOR_Y + 4, 86);
  for (let s = 0; s < 18; s++) {
    const sy = DECK_Y + 1 + s * 3;
    const sz = 82 - s * 3;
    setBox(g, 26, DECK_Y + 1, sz - 2, 38, sy + 2, sz, 0x684830, 'wood');
    setBox(g, 38, sy + 2, sz - 2, 39, sy + 10, sz, 0xb86838, 'metal');
  }

  // 11. Four Shop Banners (clothParts strictly pin: 'top')
  clothParts.push(
    {
      position: [toWorldX(74), toWorldY(112), toWorldZ(SH_Z1 + 3)],
      rotation: [0, 0, 0],
      size: [0.6, 1.9],
      tint: 0x2e4e64,
      pin: 'top',
      amplitude: 0.075,
      phase: 0.0,
    },
    {
      position: [toWorldX(118), toWorldY(112), toWorldZ(SH_Z1 + 3)],
      rotation: [0, 0, 0],
      size: [0.6, 1.9],
      tint: 0x7d2c36,
      pin: 'top',
      amplitude: 0.075,
      phase: 1.5,
    },
    {
      position: [toWorldX(185), toWorldY(56), toWorldZ(56)],
      rotation: [0, Math.PI / 2, 0],
      size: [0.55, 1.6],
      tint: 0x2e4e64,
      pin: 'top',
      amplitude: 0.075,
      phase: 3.0,
    },
    {
      position: [toWorldX(185), toWorldY(56), toWorldZ(100)],
      rotation: [0, Math.PI / 2, 0],
      size: [0.55, 1.6],
      tint: 0x7d2c36,
      pin: 'top',
      amplitude: 0.075,
      phase: 4.4,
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

export function build(id = entryId, ctx = {}) {
  const lodLevel = ctx?.lodLevel ?? 0;
  const { g, glassPanes, clothParts } = buildShopVoxels(lodLevel);
  ctx.inspectGrid?.(g, 'root');

  const kineticMetadata = Object.freeze({
    signboardGear: Object.freeze({
      mode: 'rotate',
      axis: Object.freeze([0, 0, 1]),
      pivot: Object.freeze([toWorldX(140), toWorldY(74), toWorldZ(SH_Z1 + 8)]),
      rpm: 4.5,
    }),
    lensGrindingTurntable: Object.freeze({
      mode: 'rotate',
      axis: Object.freeze([0, 1, 0]),
      pivot: Object.freeze([toWorldX(165), toWorldY(DECK_Y + 14), toWorldZ(60)]),
      rpm: 18.0,
    }),
    shopPendulumClock: Object.freeze({
      mode: 'oscillate',
      axis: Object.freeze([0, 0, 1]),
      pivot: Object.freeze([toWorldX(83), toWorldY(DECK_Y + 24), toWorldZ(SH_Z0 + 10)]),
      amplitudeRad: 0.16,
      periodSeconds: 2.0,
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
