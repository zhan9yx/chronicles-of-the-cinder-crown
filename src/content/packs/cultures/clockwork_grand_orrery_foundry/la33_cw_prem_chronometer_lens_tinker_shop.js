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

function resolveLa33Mat(color, key) {
  if (key === 'wood') return 'timber';
  if (key === 'glow') return 'emissive_rune';
  if (key === 'metal') return color === 0x383840 ? 'iron' : 'brass';
  if (key !== undefined && key !== null) return key;
  if (color === 0x485058 || color === 0x58626c) return 'tile';
  if (color === 0x686070) return 'ashlar';
  return 'stone';
}

function setBox(g, x0, y0, z0, x1, y1, z1, color, key) {
  const mat = resolveLa33Mat(color, key);
  const ix0 = Math.max(0, Math.floor(Math.min(x0, x1)));
  const ix1 = Math.min(W - 1, Math.floor(Math.max(x0, x1)));
  const iy0 = Math.max(0, Math.floor(Math.min(y0, y1)));
  const iy1 = Math.min(H - 1, Math.floor(Math.max(y0, y1)));
  const iz0 = Math.max(0, Math.floor(Math.min(z0, z1)));
  const iz1 = Math.min(D - 1, Math.floor(Math.max(z0, z1)));
  for (let y = iy0; y <= iy1; y++) {
    for (let z = iz0; z <= iz1; z++) {
      for (let x = ix0; x <= ix1; x++) {
        g.set(x, y, z, color, mat);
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
        g.set(x, y, z, coarse ? pickBrick(y, true) : P_BRICK(x, y, z), 'ashlar');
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
        g.set(x, y, z, coarse ? pickPlaster(y, true) : P_PLASTER(x, y, z), 'plaster');
      }
    }
  }
}

function addCopperWindow(g, face, plane, uCenter, vBottom, w, h, coarse, glassPanes) {
  const rawStamp = wallFrame(g, face, plane);
  const stamp = (u0, v0, d0, u1, v1, d1, col, key) => rawStamp(u0, v0, d0, u1, v1, d1, col, resolveLa33Mat(col, key));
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
  const wrapLa33Stamp = (fn) => (u0, v0, d0, u1, v1, d1, col, key) => fn(u0, v0, d0, u1, v1, d1, col, resolveLa33Mat(col, key));
  const frontStamp = wrapLa33Stamp(wallFrame(g, 'front', SH_Z1));
  const rearStamp = wrapLa33Stamp(wallFrame(g, 'rear', SH_Z0));
  const leftStamp = wrapLa33Stamp(wallFrame(g, 'left', SH_X0));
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

function _s2w6BaseBuild(id = entryId, ctx = {}) {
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

// [s2w6-upgrade] Pure-data Wave 6 interface upgrade (zero geometry rewrite)
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0.375,"z":4.6875},"yaw":0},"contactLocal":{"position":{"x":0,"y":0.375,"z":3.7875},"yaw":0},"exitLocal":{"position":{"x":0,"y":0.375,"z":4.6875},"yaw":3.1416}},{"id":"sock_site_inscription_clue","kind":"clue","approachLocal":{"position":{"x":-1.0069,"y":1.275,"z":0.2275},"yaw":3.1416},"contactLocal":{"position":{"x":-1.0069,"y":1.275,"z":-0.4725},"yaw":3.1416},"exitLocal":{"position":{"x":-1.0069,"y":1.275,"z":0.2275},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":1.1747,"y":0.375,"z":-0.0087},"yaw":3.1416},"contactLocal":{"position":{"x":1.1747,"y":0.375,"z":-0.7087},"yaw":3.1416},"exitLocal":{"position":{"x":1.1747,"y":0.375,"z":-0.0087},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.775,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.775,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.775,"z":0.65},"yaw":3.1416}},{"id":"sock_basin_water_draw","kind":"water","approachLocal":{"position":{"x":0,"y":0.975,"z":3.5875},"yaw":3.1416},"contactLocal":{"position":{"x":0,"y":0.975,"z":2.7375},"yaw":3.1416},"exitLocal":{"position":{"x":0,"y":0.975,"z":3.5875},"yaw":6.2832}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0.375,3.7875]},{"id":"site_inscription_clue","kind":"clue","socket":"sock_site_inscription_clue","at":[-1.0069,1.275,-0.4725]},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[1.1747,0.375,-0.7087],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.775,0]},{"id":"basin_water_draw","kind":"water","socket":"sock_basin_water_draw","at":[0,0.975,2.7375]}]});
export const kineticParts = Object.freeze([]);
const _S2W6_FLOORS = Object.freeze([0,1]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[11.9876,11.2375,8.675],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.3807,0.5,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-2.0406,0.5,0],"yaw":0,"sizeM":[0.93,3.7,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-2.3807,0.5,0],"yaw":0,"sizeM":[0.93,3.7,3.27],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.85,"points":[[0,0,-1.15],[0,3.5,1.15]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_guard_chamber","floorId":0,"kind":"hall","x":-2.0406,"z":0,"hx":2.2107,"hz":2.9925,"floorY":0.5,"ceiling":3.35},{"roomId":"f0_watch_alcove","floorId":0,"kind":"storage","x":2.2507,"z":0,"hx":2.0006,"hz":2.9925,"floorY":0.5,"ceiling":3.35},{"roomId":"f1_upper_landing","floorId":1,"kind":"storage","x":-2.0406,"z":0,"hx":2.2107,"hz":2.9925,"floorY":4,"ceiling":3.25},{"roomId":"f1_lookout_bay","floorId":1,"kind":"bedroom","x":2.2507,"z":0,"hx":2.0006,"hz":2.9925,"floorY":4,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_guard_chamber","to":"f0_watch_alcove","points":[[-0.9352,0.5,0],[1.2504,0.5,0]]},{"id":"door_plan_primary_f1","kind":"doorway","from":"f1_upper_landing","to":"f1_lookout_bay","points":[[-0.9352,4,0],[1.2504,4,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_guard_chamber","to":"f1_upper_landing"}],"targets":[{"id":"target_f0_guard_chamber","kind":"room","at":[-2.0406,0.5,0]},{"id":"target_f0_watch_alcove","kind":"room","at":[2.2507,0.5,0]},{"id":"target_f1_upper_landing","kind":"room","at":[-2.0406,4,0]},{"id":"target_f1_lookout_bay","kind":"room","at":[2.2507,4,0]}],"parts":[{"id":"finish_trim","roomId":"f0_guard_chamber"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.85,"points":[[0,0,-1.15],[0,3.5,1.15]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_guard_chamber","floorId":0,"kind":"hall","x":-2.3807,"z":0,"hx":1.8706,"hz":2.9925,"floorY":0.5,"ceiling":3.35},{"roomId":"f0_watch_alcove","floorId":0,"kind":"storage","x":1.9105,"z":0,"hx":2.3408,"hz":2.9925,"floorY":0.5,"ceiling":3.35},{"roomId":"f1_upper_landing","floorId":1,"kind":"storage","x":-2.3807,"z":0,"hx":1.8706,"hz":2.9925,"floorY":4,"ceiling":3.25},{"roomId":"f1_lookout_bay","floorId":1,"kind":"bedroom","x":1.9105,"z":0,"hx":2.3408,"hz":2.9925,"floorY":4,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_guard_chamber","to":"f0_watch_alcove","points":[[-1.4454,0.5,0],[0.7401,0.5,0]]},{"id":"door_plan_alt_f1","kind":"doorway","from":"f1_upper_landing","to":"f1_lookout_bay","points":[[-1.4454,4,0],[0.7401,4,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_guard_chamber","to":"f1_upper_landing"}],"targets":[{"id":"target_f0_guard_chamber","kind":"room","at":[-2.3807,0.5,0]},{"id":"target_f0_watch_alcove","kind":"room","at":[1.9105,0.5,0]},{"id":"target_f1_upper_landing","kind":"room","at":[-2.3807,4,0]},{"id":"target_f1_lookout_bay","kind":"room","at":[1.9105,4,0]}],"parts":[{"id":"finish_trim","roomId":"f0_guard_chamber"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};
export const fluidContainers = Object.freeze([{"id":"c4_cw_prem_chronometer_lens_tinker_shop_basin","closedShell":true,"initialMass":0,"capacityL":240,"spillRimY":0.75,"allowedKinds":["water"],"ports":[{"id":"c4_cw_prem_chronometer_lens_tinker_shop_basin_open_top","kind":"open_top","localPos":{"x":0,"y":0.75,"z":0},"normal":{"x":0,"y":1,"z":0},"radiusM":0.65}]}]);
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
