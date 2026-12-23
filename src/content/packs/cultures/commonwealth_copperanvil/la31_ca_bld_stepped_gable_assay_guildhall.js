/**
 * c3_ca_bld_stepped_gable_assay_guildhall — 阶梯山墙矿石验金公馆 (Copperanvil Stepped-Gable Ore Assay Guildhall)
 * LA31 Seat 5 standalone mastercraft module (pure-local, zero-conflict).
 *
 * Architectural highlights:
 * - Deep grounded basalt ashlar plinth (minY = -1.0m) with T-junction 2-story dwarven guildhall massing
 * - Iconic multi-tier stepped granite gables with riveted brass straps, copper ridge caps, and verdigris
 *   slate roofs on front hall and rear furnace wing
 * - South basalt arcade portal with granite/brass archRing, monumental forged-iron & brass balance-scale
 *   emblem on the stepped gable, gold bullion showcase windows, and 4 crimson guild banners (pin: 'top')
 * - Rear geothermal ore-assay smelting furnace with red-copper hood and true continuous hollow vertical
 *   smoke flue rising unobstructed through the tall stone ridge chimney (registered in facilities.hearths)
 * - Dry-carved basalt & copper-rimmed ingot-quenching/acid-wash cooling trough (strictly zero baked water
 *   voxels; full waterBasin registration in spec and interiorMeta)
 * - Walkable 2-story interior with walnut weighing counter, staircase, and 2F circular brass cogwheel vault
 *   door (motion metadata in kineticMetadata; kineticParts strictly empty)
 */

// Semantic materials (docs/architecture_research/semantic_material_table.json): ashlar, tile, timber, metal (1-voxel paint())
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

const VS = 1 / 16;
const GRADE = 16;
const ORIGIN_Y = -1.0;
const GROUND_Y = 16;

const W = 176;
const H = 196;
const D = 160;

const CX = 88;
const CZ = 80;

const DECK_Y = 22;
const F2_FLOOR_Y = 76;
const EAVES_Y = 122;

// Front Main Hall (X: 20..156, Z: 62..124)
const MH_X0 = 20;
const MH_X1 = 156;
const MH_Z0 = 62;
const MH_Z1 = 124;

// Rear Assay Furnace & Vault Wing (X: 54..122, Z: 24..62)
const RW_X0 = 54;
const RW_X1 = 122;
const RW_Z0 = 24;

// Dry-Carved Acid-Wash & Quenching Trough (Rear Wing East)
const TROUGH_X0 = 102;
const TROUGH_X1 = 116;
const TROUGH_Z0 = 36;
const TROUGH_Z1 = 54;
const TROUGH_FLOOR_Y = 23;
const TROUGH_RIM_Y = 31;

// Rear Smelting Furnace & Hollow-Flue Chimney Stack
const CHIM_X0 = 80;
const CHIM_X1 = 96;
const CHIM_Z0 = 16;
const CHIM_Z1 = 32;
const CHIM_TOP_Y = 186;
const FLUE_X0 = 85;
const FLUE_X1 = 91;
const FLUE_Z0 = 21;
const FLUE_Z1 = 27;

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
  id: 'assay_acid_quench_trough',
  kind: 'ingot_quenching_trough',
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
    x: toWorldX(TROUGH_X1 - 2),
    y: toWorldY(TROUGH_RIM_Y + 2),
    z: toWorldZ(45),
    source: 'copper_quench_supply_valve',
  }),
  outlet: Object.freeze({
    x: toWorldX(TROUGH_X0 + 2),
    y: toWorldY(TROUGH_FLOOR_Y + 1),
    z: toWorldZ(45),
    target: 'basalt_floor_drain_channel',
  }),
});

const FURNACE_HEARTH_SPEC = Object.freeze({
  id: 'assay_smelting_hearth',
  roomId: 'rear_assay_furnace_wing',
  kind: 'geothermal_cupellation_furnace',
  firebox: Object.freeze({
    x: toWorldX(CX),
    y: toWorldY(DECK_Y + 4),
    z: toWorldZ(26),
    minX: toWorldX(81),
    maxX: toWorldX(95),
    minY: toWorldY(DECK_Y + 1),
    maxY: toWorldY(DECK_Y + 20),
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

export const entryId = 'c3_ca_bld_stepped_gable_assay_guildhall';

export const spec = Object.freeze({
  id: entryId,
  name: '铜砧阶梯山墙矿石验金公所',
  nameEn: 'Copperanvil Stepped-Gable Ore Assay Guildhall',
  buildingRole: 'assay_guildhall',
  factionId: 'commonwealth_copperanvil',
  lore: '铜砧炉堡主街核心的T字形双层矿石验金与度量公所，深灰玄武岩阶梯山墙镶嵌黄铜铆钉箍带，后翼直通地热试金高炉烟道。',
  voxelSizeMeters: VS,
  grade: GRADE,
  stories: 2,
  storyHeightsMeters: Object.freeze([3.375, 2.875]),
  doorClearWidthM: 2.0,
  doorClearHeightM: 2.875,
  footprintMeters: Object.freeze({ width: 8.75, depth: 7.75 }),
  waterBasin: WATER_BASIN_SPEC,
  palette: Object.freeze({
    basaltDark: 0x43464d,
    graniteMid: 0x5e626b,
    ashlarLight: 0x7d818b,
    trimStone: 0x9ea2ab,
    verdigrisSlate: 0x436a64,
    verdigrisDark: 0x345550,
    redCopper: 0xb5643c,
    rivetedBrass: 0xdca944,
    bullionGold: 0xf2c94c,
    forgedIron: 0x282b32,
    walnut: 0x563928,
    bannerCrimson: 0x8c2e2e,
    furnaceGlow: 0xff6a24,
    lanternGlow: 0xffcc66,
  }),
});

export const facadePlan = Object.freeze({
  style: 'commonwealth_copperanvil_stepped_gable_basalt_brass',
  primaryEntrance: 'south',
  facades: Object.freeze({
    south: Object.freeze({
      features: Object.freeze([
        'grand_basalt_arcade_portal_with_brass_arch_and_lanterns',
        'monumental_stepped_granite_gable_with_riveted_brass_straps',
        'forged_iron_and_brass_balance_scale_guild_emblem',
        'gold_bullion_showcase_windows_and_crimson_banners',
      ]),
    }),
    north: Object.freeze({
      features: Object.freeze([
        'tall_ridge_assay_chimney_with_brass_collar_and_hollow_flue',
        'rear_furnace_wing_stepped_gable_and_buttresses',
        'leaded_workshop_windows_and_verdigris_slate_roof',
        'crimson_guild_banners',
      ]),
    }),
    west: Object.freeze({
      features: Object.freeze([
        'west_stepped_granite_gable_with_brass_anvil_finial',
        'stepped_basalt_buttresses_and_riveted_brass_belt_courses',
        '1f_and_2f_arched_leaded_windows',
        'rear_wing_side_arcade_windows',
      ]),
    }),
    east: Object.freeze({
      features: Object.freeze([
        'east_stepped_granite_gable_with_brass_anvil_finial',
        'stepped_basalt_buttresses_and_riveted_brass_belt_courses',
        '1f_bullion_display_window_and_2f_gallery_windows',
        'rear_wing_copper_vent_and_buttresses',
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
      centerX: toWorldX(CX),
      floorY: toWorldY(DECK_Y),
      clearWidthM: 2.0,
      clearHeightM: 2.875,
    }),
    staircase: Object.freeze({
      fromFloor: 1,
      toFloor: 2,
      minX: toWorldX(26),
      maxX: toWorldX(38),
      minZ: toWorldZ(68),
      maxZ: toWorldZ(114),
      riseMeters: 3.375,
    }),
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'main_assay_weighing_hall',
      name: '一楼矿石度量与金锭陈列厅',
      floor: 1,
      floorY: toWorldY(DECK_Y),
      ceilingY: toWorldY(F2_FLOOR_Y),
      bounds: Object.freeze({
        minX: toWorldX(MH_X0 + 5),
        maxX: toWorldX(MH_X1 - 5),
        minY: toWorldY(DECK_Y),
        maxY: toWorldY(F2_FLOOR_Y),
        minZ: toWorldZ(MH_Z0 + 4),
        maxZ: toWorldZ(MH_Z1 - 5),
      }),
      features: Object.freeze([
        'walnut_and_brass_weighing_counter',
        'stacked_gold_bullion_display_racks',
        'west_walnut_staircase_to_2f',
      ]),
    }),
    Object.freeze({
      id: 'rear_assay_furnace_wing',
      name: '后翼地热试金熔样室',
      floor: 1,
      floorY: toWorldY(DECK_Y),
      ceilingY: toWorldY(F2_FLOOR_Y),
      bounds: Object.freeze({
        minX: toWorldX(RW_X0 + 5),
        maxX: toWorldX(RW_X1 - 5),
        minY: toWorldY(DECK_Y),
        maxY: toWorldY(F2_FLOOR_Y),
        minZ: toWorldZ(RW_Z0 + 5),
        maxZ: toWorldZ(MH_Z0 + 4),
      }),
      features: Object.freeze([
        'assay_smelting_hearth',
        'assay_acid_quench_trough',
        'copper_cupellation_hood',
      ]),
    }),
    Object.freeze({
      id: 'upper_bullion_vault_gallery',
      name: '二楼齿轮金库与度量长廊',
      floor: 2,
      floorY: toWorldY(F2_FLOOR_Y + 3),
      ceilingY: toWorldY(EAVES_Y),
      bounds: Object.freeze({
        minX: toWorldX(MH_X0 + 5),
        maxX: toWorldX(MH_X1 - 5),
        minY: toWorldY(F2_FLOOR_Y + 3),
        maxY: toWorldY(EAVES_Y),
        minZ: toWorldZ(MH_Z0 + 4),
        maxZ: toWorldZ(MH_Z1 - 5),
      }),
      features: Object.freeze([
        'circular_brass_cogwheel_vault_door',
        'bullion_ledger_desks',
        'stepped_gable_light_windows',
      ]),
    }),
  ]),
  waterBasins: Object.freeze([WATER_BASIN_SPEC]),
  facilities: Object.freeze({
    hearths: Object.freeze([FURNACE_HEARTH_SPEC]),
  }),
});

const PAINT_GRANITE = paint('ashlar', 0x5e626b);
const PAINT_SLATE = paint('tile', 0x436a64);

function pickSlate(y, coarse) {
  if (coarse) return 0x436a64;
  return PAINT_SLATE;
}

function setBox(g, x0, y0, z0, x1, y1, z1, color, key) {
  const ix0 = Math.max(0, Math.floor(Math.min(x0, x1)));
  const ix1 = Math.min(W - 1, Math.floor(Math.max(x0, x1)));
  const iy0 = Math.max(0, Math.floor(Math.min(y0, y1)));
  const iy1 = Math.min(H - 1, Math.floor(Math.max(y0, y1)));
  const iz0 = Math.max(0, Math.floor(Math.min(z0, z1)));
  const iz1 = Math.min(D - 1, Math.floor(Math.max(z0, z1)));
  const isFn = typeof color === 'function';
  for (let y = iy0; y <= iy1; y++) {
    for (let z = iz0; z <= iz1; z++) {
      for (let x = ix0; x <= ix1; x++) {
        g.set(x, y, z, isFn ? color(x, y, z) : color, key);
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

function setBandedGranite(g, x0, y0, z0, x1, y1, z1, coarse) {
  const ix0 = Math.max(0, Math.floor(Math.min(x0, x1)));
  const ix1 = Math.min(W - 1, Math.floor(Math.max(x0, x1)));
  const iy0 = Math.max(0, Math.floor(Math.min(y0, y1)));
  const iy1 = Math.min(H - 1, Math.floor(Math.max(y0, y1)));
  const iz0 = Math.max(0, Math.floor(Math.min(z0, z1)));
  const iz1 = Math.min(D - 1, Math.floor(Math.max(z0, z1)));
  for (let y = iy0; y <= iy1; y++) {
    for (let z = iz0; z <= iz1; z++) {
      for (let x = ix0; x <= ix1; x++) {
        g.set(x, y, z, coarse ? 0x5e626b : PAINT_GRANITE(x, y, z), undefined);
      }
    }
  }
}

function addDwarvenWindow(g, face, plane, uCenter, vBottom, w, h, coarse, glassPanes) {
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

  // Stepped bevelled stone sill & brass-strapped lintel
  stamp(u0 - 2, v0 - 2, -1, u1 + 2, v0, 3, 0x9ea2ab, undefined);
  stamp(u0 - 2, v1, -1, u1 + 2, v1 + 2, 3, 0xdca944, 'metal');
  stamp(u0 - 2, v0, -1, u0 - 1, v1, 2, 0x43464d, undefined);
  stamp(u1 + 1, v0, -1, u1 + 2, v1, 2, 0x43464d, undefined);

  if (!coarse) {
    stamp(uCenter, v0 + 1, -1, uCenter, v1 - 1, 0, 0x282b32, 'metal');
    const vm = Math.floor((v0 + v1) * 0.5);
    stamp(u0 + 1, vm, -1, u1 - 1, vm, 0, 0x282b32, 'metal');
  }

  const paneW = +((w - 1) * VS).toFixed(4);
  const paneH = +((h - 1) * VS).toFixed(4);
  const cy = toWorldY((v0 + v1) * 0.5);
  if (face === 'front') {
    glassPanes.push({
      position: [toWorldX(uCenter), cy, toWorldZ(plane - 1.5)],
      rotation: [0, 0, 0],
      size: [paneW, paneH],
      tint: 0xc2dce6,
    });
  } else if (face === 'rear') {
    glassPanes.push({
      position: [toWorldX(uCenter), cy, toWorldZ(plane + 1.5)],
      rotation: [0, Math.PI, 0],
      size: [paneW, paneH],
      tint: 0xc2dce6,
    });
  } else if (face === 'right') {
    glassPanes.push({
      position: [toWorldX(plane - 1.5), cy, toWorldZ(uCenter)],
      rotation: [0, Math.PI / 2, 0],
      size: [paneW, paneH],
      tint: 0xc2dce6,
    });
  } else {
    glassPanes.push({
      position: [toWorldX(plane + 1.5), cy, toWorldZ(uCenter)],
      rotation: [0, -Math.PI / 2, 0],
      size: [paneW, paneH],
      tint: 0xc2dce6,
    });
  }
}

function buildGuildhallVoxels(lodLevel) {
  const coarse = lodLevel >= 1;
  const g = grid(W, H, D, VS);
  const glassPanes = [];
  const clothParts = [];

  // 1. Deep Grounded Basalt Foundation (Y: 0..16 = -1.0m to 0.0m) & Stepped Terrace Plinth (Y: 16..22)
  setBox(g, MH_X0 - 6, 0, MH_Z0 - 4, MH_X1 + 6, GROUND_Y, MH_Z1 + 14, 0x43464d, undefined);
  setBox(g, RW_X0 - 4, 0, CHIM_Z0 - 2, RW_X1 + 4, GROUND_Y, MH_Z0, 0x43464d, undefined);

  setBox(g, MH_X0 - 4, GROUND_Y, MH_Z0 - 2, MH_X1 + 4, DECK_Y - 1, MH_Z1 + 4, 0x43464d, undefined);
  setBox(g, RW_X0 - 2, GROUND_Y, RW_Z0 - 2, RW_X1 + 2, DECK_Y - 1, MH_Z0, 0x43464d, undefined);
  // Polished granite interior floor slab
  setBox(g, MH_X0 + 2, DECK_Y - 1, MH_Z0 + 2, MH_X1 - 2, DECK_Y, MH_Z1 - 2, 0x7d818b, undefined);
  setBox(g, RW_X0 + 2, DECK_Y - 1, RW_Z0 + 2, RW_X1 - 2, DECK_Y, MH_Z0 + 2, 0x7d818b, undefined);

  // Ceremonial south entrance stairs & twin brass-capped anvil bollards
  setBox(g, CX - 22, GROUND_Y, MH_Z1 + 1, CX + 22, DECK_Y - 1, MH_Z1 + 9, 0x5e626b, undefined);
  setBox(g, CX - 20, GROUND_Y, MH_Z1 + 10, CX + 20, DECK_Y - 3, MH_Z1 + 14, 0x43464d, undefined);
  for (const bx of [CX - 22, CX + 20]) {
    setBox(g, bx, DECK_Y, MH_Z1 + 6, bx + 3, DECK_Y + 9, MH_Z1 + 9, 0x43464d, undefined);
    setBox(g, bx - 1, DECK_Y + 9, MH_Z1 + 5, bx + 4, DECK_Y + 11, MH_Z1 + 10, 0xdca944, 'metal');
  }

  // 2. Main Front Hall (X: 20..156, Z: 62..124, Y: 22..122) & Rear Furnace Wing (X: 54..122, Z: 24..62, Y: 22..118)
  setBandedGranite(g, MH_X0, DECK_Y + 1, MH_Z0, MH_X1, EAVES_Y, MH_Z1, coarse);
  clearBox(g, MH_X0 + 5, DECK_Y + 1, MH_Z0 + 5, MH_X1 - 5, EAVES_Y - 2, MH_Z1 - 5);

  setBandedGranite(g, RW_X0, DECK_Y + 1, RW_Z0, RW_X1, EAVES_Y - 4, MH_Z0 + 4, coarse);
  clearBox(g, RW_X0 + 5, DECK_Y + 1, RW_Z0 + 5, RW_X1 - 5, EAVES_Y - 6, MH_Z0 + 5);
  // Wide arched passage connecting Main Hall 1F to Rear Furnace Wing
  clearBox(g, CX - 16, DECK_Y + 1, MH_Z0 - 2, CX + 16, 62, MH_Z0 + 6);

  // 2F Walnut & Granite Floor Slab across both wings
  setBox(g, MH_X0 + 4, F2_FLOOR_Y, MH_Z0 + 4, MH_X1 - 4, F2_FLOOR_Y + 2, MH_Z1 - 4, 0x563928, 'wood');
  setBox(g, RW_X0 + 4, F2_FLOOR_Y, RW_Z0 + 4, RW_X1 - 4, F2_FLOOR_Y + 2, MH_Z0 + 4, 0x563928, 'wood');

  // Heavy battered basalt lower wainscot & horizontal riveted brass belt straps
  setBox(g, MH_X0 - 1, DECK_Y + 1, MH_Z0 - 1, MH_X1 + 1, 34, MH_Z1 + 1, 0x43464d, undefined);
  clearBox(g, MH_X0 + 5, DECK_Y + 1, MH_Z0 + 5, MH_X1 - 5, 35, MH_Z1 - 5);
  for (const by of [35, 76, 120]) {
    setBox(g, MH_X0 - 2, by, MH_Z0 - 2, MH_X1 + 2, by + 1, MH_Z1 + 2, 0xdca944, 'metal');
    clearBox(g, MH_X0 + 4, by - 1, MH_Z0 + 4, MH_X1 - 4, by + 2, MH_Z1 - 4);
    if (by < 118) {
      setBox(g, RW_X0 - 2, by, RW_Z0 - 2, RW_X1 + 2, by + 1, MH_Z0, 0xdca944, 'metal');
      clearBox(g, RW_X0 + 4, by - 1, RW_Z0 + 4, RW_X1 - 4, by + 2, MH_Z0);
    }
  }

  // Stepped Basalt & Brass Buttresses on all 4 facades
  const frontStamp = wallFrame(g, 'front', MH_Z1);
  const rearHallStamp = wallFrame(g, 'rear', MH_Z0);
  const rearWingStamp = wallFrame(g, 'rear', RW_Z0);
  const leftStamp = wallFrame(g, 'left', MH_X0);
  const rightStamp = wallFrame(g, 'right', MH_X1);

  for (const bx of [26, 66, 110, 150]) {
    steppedPier(frontStamp, { center: bx, base: DECK_Y, spring: 114, half: 3, stone: 0x43464d, trim: 0x9ea2ab });
  }
  steppedPier(rearHallStamp, { center: 28, base: DECK_Y, spring: 114, half: 3, stone: 0x43464d, trim: 0x9ea2ab });
  steppedPier(rearHallStamp, { center: 148, base: DECK_Y, spring: 114, half: 3, stone: 0x43464d, trim: 0x9ea2ab });
  steppedPier(rearWingStamp, { center: 60, base: DECK_Y, spring: 110, half: 3, stone: 0x43464d, trim: 0x9ea2ab });
  steppedPier(rearWingStamp, { center: 116, base: DECK_Y, spring: 110, half: 3, stone: 0x43464d, trim: 0x9ea2ab });
  steppedPier(leftStamp, { center: 70, base: DECK_Y, spring: 114, half: 3, stone: 0x43464d, trim: 0x9ea2ab });
  steppedPier(leftStamp, { center: 116, base: DECK_Y, spring: 114, half: 3, stone: 0x43464d, trim: 0x9ea2ab });
  steppedPier(rightStamp, { center: 70, base: DECK_Y, spring: 114, half: 3, stone: 0x43464d, trim: 0x9ea2ab });
  steppedPier(rightStamp, { center: 116, base: DECK_Y, spring: 114, half: 3, stone: 0x43464d, trim: 0x9ea2ab });

  // 3. Grand South Basalt Arcade Portal (clear width 2.0m, clear height 2.875m) & Lanterns
  clearBox(g, CX - 16, DECK_Y + 1, MH_Z1 - 6, CX + 16, 68, MH_Z1 + 3);
  archRing(frontStamp, {
    center: CX,
    spring: 56,
    radius: 16,
    thickness: 4,
    depth: 5,
    stone: 0x9ea2ab,
    joint: 0x43464d,
    key: 0xdca944,
  });
  // Twin glowing brass lanterns flanking the main portal
  for (const lx of [CX - 20, CX + 20]) {
    setBox(g, lx, 52, MH_Z1 + 4, lx, 57, MH_Z1 + 4, 0x282b32, 'metal');
    setBox(g, lx - 1, 47, MH_Z1 + 3, lx + 1, 51, MH_Z1 + 5, 0xffcc66, 'glow');
  }

  // 4. Windows on all 4 facades (1F & 2F)
  // South 1F bullion showcase windows & 2F tall guild windows
  addDwarvenWindow(g, 'front', MH_Z1, 46, 38, 16, 22, coarse, glassPanes);
  addDwarvenWindow(g, 'front', MH_Z1, 130, 38, 16, 22, coarse, glassPanes);
  addDwarvenWindow(g, 'front', MH_Z1, 46, 86, 14, 20, coarse, glassPanes);
  addDwarvenWindow(g, 'front', MH_Z1, 88, 86, 16, 20, coarse, glassPanes);
  addDwarvenWindow(g, 'front', MH_Z1, 130, 86, 14, 20, coarse, glassPanes);

  // North rear wing & main hall rear windows
  addDwarvenWindow(g, 'rear', MH_Z0, 42, 40, 12, 20, coarse, glassPanes);
  addDwarvenWindow(g, 'rear', MH_Z0, 134, 40, 12, 20, coarse, glassPanes);
  addDwarvenWindow(g, 'rear', MH_Z0, 42, 86, 12, 20, coarse, glassPanes);
  addDwarvenWindow(g, 'rear', MH_Z0, 134, 86, 12, 20, coarse, glassPanes);
  addDwarvenWindow(g, 'rear', RW_Z0, 70, 40, 10, 18, coarse, glassPanes);
  addDwarvenWindow(g, 'rear', RW_Z0, 106, 40, 10, 18, coarse, glassPanes);

  // West & East main hall windows + rear wing side windows
  addDwarvenWindow(g, 'left', MH_X0, 93, 38, 16, 22, coarse, glassPanes);
  addDwarvenWindow(g, 'left', MH_X0, 93, 86, 16, 22, coarse, glassPanes);
  addDwarvenWindow(g, 'right', MH_X1, 93, 38, 16, 22, coarse, glassPanes);
  addDwarvenWindow(g, 'right', MH_X1, 93, 86, 16, 22, coarse, glassPanes);
  addDwarvenWindow(g, 'left', RW_X0, 43, 40, 12, 18, coarse, glassPanes);
  addDwarvenWindow(g, 'right', RW_X1, 43, 40, 12, 18, coarse, glassPanes);

  // 5. Iconic Multi-Tier Stepped Granite Gables & Verdigris Slate Pitched Roofs (Y: 122..176)
  // Main Hall East-West Pitched Verdigris Slate Roof (ridge along Z = 93, Y = 158)
  const MH_CZ = 93;
  for (let dz = 0; dz <= 33; dz++) {
    const ry = EAVES_Y + Math.round((33 - dz) * 1.05);
    const sCol = pickSlate(ry, coarse);
    setBox(g, MH_X0 - 2, ry - 2, MH_CZ - dz, MH_X1 + 2, ry, MH_CZ - dz, sCol, undefined);
    setBox(g, MH_X0 - 2, ry - 2, MH_CZ + dz, MH_X1 + 2, ry, MH_CZ + dz, sCol, undefined);
  }
  // Copper ridge cap along main hall roof
  setBox(g, MH_X0 - 2, 156, MH_CZ - 1, MH_X1 + 2, 159, MH_CZ + 1, 0xb5643c, 'metal');

  // West & East Stepped Granite Gables on Main Hall (7 crisp dwarven tiers + brass coping + anvil finials)
  const tiers = 7;
  for (let t = 0; t < tiers; t++) {
    const ty0 = EAVES_Y + t * 6;
    const ty1 = ty0 + 6;
    const zSpan = Math.max(4, 32 - t * 4);
    for (const gx of [MH_X0 - 1, MH_X1 - 3]) {
      setBandedGranite(g, gx, ty0, MH_CZ - zSpan, gx + 4, ty1, MH_CZ + zSpan, coarse);
      // Brass riveted coping ledge on each step
      setBox(g, gx - 1, ty1, MH_CZ - zSpan - 1, gx + 5, ty1 + 1, MH_CZ + zSpan + 1, 0xdca944, 'metal');
    }
  }
  // Brass anvil finials atop West & East stepped gables
  for (const fx of [MH_X0 + 1, MH_X1 - 1]) {
    setBox(g, fx - 1, 166, MH_CZ - 2, fx + 1, 173, MH_CZ + 2, 0xdca944, 'metal');
    setBox(g, fx - 2, 172, MH_CZ - 4, fx + 2, 174, MH_CZ + 4, 0xb5643c, 'metal');
  }

  // Grand Center South Stepped Gable Dormer Facade (X: 56..120, Z: 122..126, Y: 120..174)
  for (let t = 0; t < 7; t++) {
    const ty0 = 122 + t * 7;
    const ty1 = ty0 + 7;
    const xSpan = Math.max(5, 32 - t * 4);
    setBandedGranite(g, CX - xSpan, ty0, MH_Z1 - 3, CX + xSpan, ty1, MH_Z1 + 1, coarse);
    setBox(g, CX - xSpan - 1, ty1, MH_Z1 - 4, CX + xSpan + 1, ty1 + 1, MH_Z1 + 2, 0xdca944, 'metal');
    // Connecting cross-roof slate behind south stepped gable
    setBox(g, CX - xSpan + 2, ty0, MH_CZ, CX + xSpan - 2, ty1, MH_Z1 - 3, pickSlate(ty0, coarse), undefined);
  }
  // Crown brass anvil crest atop South Stepped Gable
  setBox(g, CX - 3, 172, MH_Z1 - 2, CX + 3, 178, MH_Z1 + 1, 0xdca944, 'metal');
  setBox(g, CX - 6, 176, MH_Z1 - 2, CX + 6, 179, MH_Z1 + 1, 0xb5643c, 'metal');

  // Monumental Forged-Iron & Brass Balance-Scale Guild Emblem mounted on South Stepped Gable
  // Central vertical pillar & horizontal weighing beam (Y = 148)
  setBox(g, CX - 1, 134, MH_Z1 + 2, CX + 1, 156, MH_Z1 + 4, 0x282b32, 'metal');
  setBox(g, CX - 16, 149, MH_Z1 + 2, CX + 16, 151, MH_Z1 + 4, 0x282b32, 'metal');
  setBox(g, CX - 2, 148, MH_Z1 + 3, CX + 2, 152, MH_Z1 + 5, 0xdca944, 'metal');
  // Twin suspended polished-brass weighing pans
  for (const px of [CX - 14, CX + 14]) {
    setBox(g, px, 137, MH_Z1 + 3, px, 149, MH_Z1 + 3, 0x282b32, 'metal');
    setBox(g, px - 5, 134, MH_Z1 + 2, px + 5, 137, MH_Z1 + 5, 0xf2c94c, 'metal');
  }

  // Rear Wing North-South Pitched Verdigris Slate Roof & North Stepped Gable
  for (let dx = 0; dx <= 35; dx++) {
    const ry = EAVES_Y - 4 + Math.round((35 - dx) * 0.92);
    const sCol = pickSlate(ry, coarse);
    setBox(g, CX - dx, ry - 2, RW_Z0 - 2, CX - dx, ry, MH_Z0 + 6, sCol, undefined);
    setBox(g, CX + dx, ry - 2, RW_Z0 - 2, CX + dx, ry, MH_Z0 + 6, sCol, undefined);
  }
  setBox(g, CX - 1, 150, RW_Z0 - 2, CX + 1, 153, MH_Z0 + 6, 0xb5643c, 'metal');
  for (let t = 0; t < 6; t++) {
    const ty0 = 118 + t * 6;
    const ty1 = ty0 + 6;
    const xSpan = Math.max(6, 34 - t * 5);
    setBandedGranite(g, CX - xSpan, ty0, RW_Z0 - 1, CX + xSpan, ty1, RW_Z0 + 3, coarse);
    setBox(g, CX - xSpan - 1, ty1, RW_Z0 - 2, CX + xSpan + 1, ty1 + 1, RW_Z0 + 4, 0xdca944, 'metal');
  }

  // 6. Rear Geothermal Ore-Assay Smelting Furnace & Continuous Hollow-Flue Ridge Chimney
  // Massive stepped basalt-and-copper chimney stack rising to Y=186
  setBox(g, CHIM_X0 - 2, GROUND_Y, CHIM_Z0, CHIM_X1 + 2, 74, CHIM_Z1, 0x43464d, undefined);
  setBandedGranite(g, CHIM_X0, 75, CHIM_Z0 + 1, CHIM_X1, CHIM_TOP_Y - 5, CHIM_Z1 - 1, coarse);
  // Brass & copper chimney crown collar
  setBox(g, CHIM_X0 - 1, CHIM_TOP_Y - 4, CHIM_Z0, CHIM_X1 + 1, CHIM_TOP_Y, CHIM_Z1, 0xdca944, 'metal');
  setBox(g, CHIM_X0 - 1, 154, CHIM_Z0, CHIM_X1 + 1, 157, CHIM_Z1, 0xb5643c, 'metal');

  // Interior red-copper cupellation furnace hood & firebox (Rear Wing 1F)
  setBox(g, 79, DECK_Y + 1, 24, 97, 46, 36, 0x43464d, undefined);
  setBox(g, 78, 46, 25, 98, 56, 37, 0xb5643c, 'metal');
  clearBox(g, 82, DECK_Y + 1, 23, 94, 42, 37);
  // Glowing molten-amber crucible embers
  setBox(g, 84, DECK_Y + 1, 24, 92, DECK_Y + 3, 30, 0x282b32, 'metal');
  setBox(g, 85, DECK_Y + 3, 25, 91, DECK_Y + 4, 29, 0xff6a24, 'glow');
  // CRITICAL: True continuous hollow vertical smoke flue from firebox through chimney cap
  clearBox(g, FLUE_X0, DECK_Y + 5, FLUE_Z0, FLUE_X1, CHIM_TOP_Y + 2, FLUE_Z1);

  // 7. Dry-Carved Basalt & Copper Acid-Wash / Ingot-Quenching Cooling Trough (ZERO baked water voxels!)
  setBox(g, TROUGH_X0, DECK_Y + 1, TROUGH_Z0, TROUGH_X1, TROUGH_RIM_Y, TROUGH_Z1, 0x43464d, undefined);
  setBox(g, TROUGH_X0, TROUGH_RIM_Y, TROUGH_Z0, TROUGH_X1, TROUGH_RIM_Y + 1, TROUGH_Z1, 0xb5643c, 'metal');
  clearBox(g, TROUGH_X0 + 2, TROUGH_FLOOR_Y + 1, TROUGH_Z0 + 2, TROUGH_X1 - 2, TROUGH_RIM_Y + 2, TROUGH_Z1 - 2);
  setBox(g, TROUGH_X1 - 3, TROUGH_RIM_Y + 1, 44, TROUGH_X1, TROUGH_RIM_Y + 4, 46, 0xdca944, 'metal');

  // 8. Walkable Interior Furnishings: Weighing Counter, Gold Bullion Racks, Staircase & 2F Cogwheel Vault Door
  // 1F central walnut & brass weighing counter
  setBox(g, 66, DECK_Y + 1, 86, 110, DECK_Y + 11, 95, 0x563928, 'wood');
  setBox(g, 65, DECK_Y + 11, 85, 111, DECK_Y + 12, 96, 0xdca944, 'metal');
  // Stacked gold bullion ingots displayed near east & west showcase windows
  for (const bx of [42, 126]) {
    setBox(g, bx, DECK_Y + 1, 108, bx + 10, DECK_Y + 9, 116, 0x563928, 'wood');
    setBox(g, bx + 2, DECK_Y + 10, 110, bx + 8, DECK_Y + 13, 114, 0xf2c94c, 'metal');
  }

  // Walkable 1F -> 2F walnut-and-iron staircase along west wall
  clearBox(g, 25, F2_FLOOR_Y, 66, 39, F2_FLOOR_Y + 4, 116);
  for (let s = 0; s < 18; s++) {
    const sy = DECK_Y + 1 + s * 3;
    const sz = 114 - s * 3;
    setBox(g, 26, DECK_Y + 1, sz - 2, 38, sy + 2, sz, 0x563928, 'wood');
    setBox(g, 38, sy + 2, sz - 2, 39, sy + 10, sz, 0x282b32, 'metal');
  }

  // 2F Circular Brass & Iron Cogwheel Bullion Vault Door (Z = 62..65, centered at CX, Y = 94)
  for (let dy = -11; dy <= 11; dy++) {
    for (let dx = -11; dx <= 11; dx++) {
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist <= 11 && dist >= 8) {
        setBox(g, CX + dx, 94 + dy, MH_Z0 + 1, CX + dx, 94 + dy, MH_Z0 + 4, 0xdca944, 'metal');
      } else if (dist < 8) {
        setBox(g, CX + dx, 94 + dy, MH_Z0 + 2, CX + dx, 94 + dy, MH_Z0 + 3, 0x282b32, 'metal');
      }
    }
  }
  setBox(g, CX - 6, 93, MH_Z0 + 4, CX + 6, 95, MH_Z0 + 5, 0xf2c94c, 'metal');
  setBox(g, CX - 1, 88, MH_Z0 + 4, CX + 1, 100, MH_Z0 + 5, 0xf2c94c, 'metal');

  // 9. Four Crimson-and-Brass Guild Banners (clothParts strictly pin: 'top')
  clothParts.push(
    {
      position: [toWorldX(66), toWorldY(108), toWorldZ(MH_Z1 + 5)],
      rotation: [0, 0, 0],
      size: [0.65, 2.2],
      tint: 0x8c2e2e,
      pin: 'top',
      amplitude: 0.075,
      phase: 0.0,
    },
    {
      position: [toWorldX(110), toWorldY(108), toWorldZ(MH_Z1 + 5)],
      rotation: [0, 0, 0],
      size: [0.65, 2.2],
      tint: 0x8c2e2e,
      pin: 'top',
      amplitude: 0.075,
      phase: 1.6,
    },
    {
      position: [toWorldX(60), toWorldY(104), toWorldZ(RW_Z0 - 5)],
      rotation: [0, Math.PI, 0],
      size: [0.6, 2.0],
      tint: 0xdca944,
      pin: 'top',
      amplitude: 0.075,
      phase: 3.1,
    },
    {
      position: [toWorldX(116), toWorldY(104), toWorldZ(RW_Z0 - 5)],
      rotation: [0, Math.PI, 0],
      size: [0.6, 2.0],
      tint: 0xdca944,
      pin: 'top',
      amplitude: 0.075,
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

function _s2w6BaseBuild(id = entryId, ctx = {}) {
  const lodLevel = ctx?.lodLevel ?? 0;
  const { g, glassPanes, clothParts } = buildGuildhallVoxels(lodLevel);
  ctx.inspectGrid?.(g, 'root');

  const kineticMetadata = Object.freeze({
    gableBalanceScale: Object.freeze({
      mode: 'oscillate',
      axis: Object.freeze([0, 0, 1]),
      pivot: Object.freeze([toWorldX(CX), toWorldY(150), toWorldZ(MH_Z1 + 3)]),
      amplitudeRad: 0.08,
      periodSeconds: 6.0,
    }),
    bullionVaultGearDoor: Object.freeze({
      mode: 'rotate',
      axis: Object.freeze([0, 0, 1]),
      pivot: Object.freeze([toWorldX(CX), toWorldY(94), toWorldZ(MH_Z0 + 3)]),
      locked: true,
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
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0.375,"z":4.6563},"yaw":0},"contactLocal":{"position":{"x":0,"y":0.375,"z":3.7563},"yaw":0},"exitLocal":{"position":{"x":0,"y":0.375,"z":4.6563},"yaw":3.1416}},{"id":"sock_primary_work_station","kind":"station","approachLocal":{"position":{"x":-0.9778,"y":0.375,"z":0.1641},"yaw":3.1416},"contactLocal":{"position":{"x":-0.9778,"y":0.375,"z":-0.5859},"yaw":3.1416},"exitLocal":{"position":{"x":-0.9778,"y":0.375,"z":0.1641},"yaw":6.2832}},{"id":"sock_service_counter","kind":"counter","approachLocal":{"position":{"x":0.9778,"y":0.375,"z":1.1016},"yaw":3.1416},"contactLocal":{"position":{"x":0.9778,"y":0.375,"z":0.3516},"yaw":3.1416},"exitLocal":{"position":{"x":0.9778,"y":0.375,"z":1.1016},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":0.9778,"y":0.375,"z":-0.0031},"yaw":3.1416},"contactLocal":{"position":{"x":0.9778,"y":0.375,"z":-0.7031},"yaw":3.1416},"exitLocal":{"position":{"x":0.9778,"y":0.375,"z":-0.0031},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.775,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.775,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.775,"z":0.65},"yaw":3.1416}},{"id":"sock_basin_water_draw","kind":"water","approachLocal":{"position":{"x":0,"y":0.975,"z":3.5563},"yaw":3.1416},"contactLocal":{"position":{"x":0,"y":0.975,"z":2.7063},"yaw":3.1416},"exitLocal":{"position":{"x":0,"y":0.975,"z":3.5563},"yaw":6.2832}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0.375,3.7563]},{"id":"primary_work_station","kind":"station","socket":"sock_primary_work_station","at":[-0.9778,0.375,-0.5859],"domain":"cooking"},{"id":"service_counter","kind":"counter","socket":"sock_service_counter","at":[0.9778,0.375,0.3516]},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[0.9778,0.375,-0.7031],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.775,0]},{"id":"basin_water_draw","kind":"water","socket":"sock_basin_water_draw","at":[0,0.975,2.7063]}]});
export const kineticParts = Object.freeze([]);
const _S2W6_FLOORS = Object.freeze([0,1]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10.1126,12.4875,8.6126],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-1.9817,0.5,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-1.6986,0.5,0],"yaw":0,"sizeM":[0.93,3.7,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-1.9817,0.5,0],"yaw":0,"sizeM":[0.93,3.7,3.27],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.85,"points":[[0,0,-1.15],[0,3.5,1.15]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_common_room","floorId":0,"kind":"hall","x":-1.6986,"z":0,"hx":1.8402,"hz":2.9688,"floorY":0.5,"ceiling":3.35},{"roomId":"f0_hearth_kitchen","floorId":0,"kind":"kitchen","x":1.8802,"z":0,"hx":1.6586,"hz":2.9688,"floorY":0.5,"ceiling":3.35},{"roomId":"f1_guest_gallery","floorId":1,"kind":"storage","x":-1.6986,"z":0,"hx":1.8402,"hz":2.9688,"floorY":4,"ceiling":3.25},{"roomId":"f1_keeper_quarters","floorId":1,"kind":"bedroom","x":1.8802,"z":0,"hx":1.6586,"hz":2.9688,"floorY":4,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_common_room","to":"f0_hearth_kitchen","points":[[-0.7785,0.5,0],[1.0509,0.5,0]]},{"id":"door_plan_primary_f1","kind":"doorway","from":"f1_guest_gallery","to":"f1_keeper_quarters","points":[[-0.7785,4,0],[1.0509,4,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_common_room","to":"f1_guest_gallery"}],"targets":[{"id":"target_f0_common_room","kind":"room","at":[-1.6986,0.5,0]},{"id":"target_f0_hearth_kitchen","kind":"room","at":[1.8802,0.5,0]},{"id":"target_f1_guest_gallery","kind":"room","at":[-1.6986,4,0]},{"id":"target_f1_keeper_quarters","kind":"room","at":[1.8802,4,0]}],"parts":[{"id":"finish_trim","roomId":"f0_common_room"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.85,"points":[[0,0,-1.15],[0,3.5,1.15]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_common_room","floorId":0,"kind":"hall","x":-1.9817,"z":0,"hx":1.5571,"hz":2.9688,"floorY":0.5,"ceiling":3.35},{"roomId":"f0_hearth_kitchen","floorId":0,"kind":"kitchen","x":1.5971,"z":0,"hx":1.9418,"hz":2.9688,"floorY":0.5,"ceiling":3.35},{"roomId":"f1_guest_gallery","floorId":1,"kind":"storage","x":-1.9817,"z":0,"hx":1.5571,"hz":2.9688,"floorY":4,"ceiling":3.25},{"roomId":"f1_keeper_quarters","floorId":1,"kind":"bedroom","x":1.5971,"z":0,"hx":1.9418,"hz":2.9688,"floorY":4,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_common_room","to":"f0_hearth_kitchen","points":[[-1.2031,0.5,0],[0.6262,0.5,0]]},{"id":"door_plan_alt_f1","kind":"doorway","from":"f1_guest_gallery","to":"f1_keeper_quarters","points":[[-1.2031,4,0],[0.6262,4,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_common_room","to":"f1_guest_gallery"}],"targets":[{"id":"target_f0_common_room","kind":"room","at":[-1.9817,0.5,0]},{"id":"target_f0_hearth_kitchen","kind":"room","at":[1.5971,0.5,0]},{"id":"target_f1_guest_gallery","kind":"room","at":[-1.9817,4,0]},{"id":"target_f1_keeper_quarters","kind":"room","at":[1.5971,4,0]}],"parts":[{"id":"finish_trim","roomId":"f0_common_room"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};
export const fluidContainers = Object.freeze([{"id":"c3_ca_bld_stepped_gable_assay_guildhall_basin","closedShell":true,"initialMass":0,"capacityL":240,"spillRimY":0.75,"allowedKinds":["water"],"ports":[{"id":"c3_ca_bld_stepped_gable_assay_guildhall_basin_open_top","kind":"open_top","localPos":{"x":0,"y":0.75,"z":0},"normal":{"x":0,"y":1,"z":0},"radiusM":0.65}]}]);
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
