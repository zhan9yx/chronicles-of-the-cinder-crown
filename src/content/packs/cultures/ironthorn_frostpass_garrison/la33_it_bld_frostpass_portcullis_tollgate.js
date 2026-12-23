/**
 * c4_it_bld_frostpass_portcullis_tollgate - 霜隘千斤闸税关门楼 (Frostpass Portcullis Tollgate)
 * LA33 Seat 10 standalone mastercraft module (pure-local, zero-conflict).
 *
 * Architectural highlights:
 * - Deep grounded black-basalt & frost-stone twin-tower plinth (minY = -1.0m) straddling a
 *   cobbled North-South caravan trade roadway with a wide arched central gateway
 * - Dry-carved cold-granite caravan horse-watering & fire-quench trough on the southeast forecourt
 *   (strictly zero baked water voxels; registered in spec.waterBasin and interiorMeta.waterBasins)
 * - Twin cold-grey snow-stone bastion towers reinforced with stepped buttresses on all 4 facades,
 *   riveted black-iron corner straps, brass rivets, and steep snow-shedding slate roofs fringed
 *   with pale frost icicles and forged ironthorn ridge spikes
 * - Spanning over-street arrow-gallery & winch bridge with corbelled South and North arch rings,
 *   a massive forged-iron spiked portcullis gate suspended above the carriageway, overhanging
 *   smoked-larch 2F hoardings, and mullioned amber-lit watch & customs toll-collection windows
 * - Walkable 2-story interior featuring the West Tower garrison guardroom & staircase, East Tower
 *   customs toll booth & ledger counter, 2F winch bridge with iron portcullis drum hoist (motion
 *   specs in kineticMetadata; kineticParts strictly []), and a West Tower warming hearth with a
 *   true continuous hollow vertical granite chimney flue rising above the tower roof
 * - 4 Ironthorn slate-wool and crimson tollgate banners (clothParts strictly pin: 'top' or 'left')
 */

// Semantic materials (docs/architecture_research/semantic_material_table.json): ashlar, tile, timber, metal (1-voxel paint())
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

const VS = 1 / 16;
const GRADE = 16;
const ORIGIN_Y = -1.0;
const GROUND_Y = 16;

const W = 200;
const H = 196;
const D = 156;

const CX = 100;
const CZ = 78;

const DECK_Y = 22;
const F2_FLOOR_Y = 80;
const BRIDGE_EAVES_Y = 124;
const TOWER_EAVES_Y = 136;

// West Bastion Tower (X: 22..72, Z: 26..126) & East Bastion Tower (X: 128..178, Z: 26..126)
const WT_X0 = 22;
const WT_X1 = 72;
const ET_X0 = 128;
const ET_X1 = 178;
const TW_Z0 = 26;
const TW_Z1 = 126;

// Central Over-Street Winch Bridge & Caravan Archway (X: 72..128, Z: 32..120)
const BR_X0 = 72;
const BR_X1 = 128;
const BR_Z0 = 32;
const BR_Z1 = 120;
const ARCH_CX = 100;

// Southeast Forecourt Dry-Carved Caravan Antifreeze Horse Trough & Quench Cistern (ZERO baked water voxels)
const BASIN_X0 = 144;
const BASIN_X1 = 178;
const BASIN_Z0 = 130;
const BASIN_Z1 = 148;
const BASIN_FLOOR_Y = 16;
const BASIN_RIM_Y = 25;

// West Tower Garrison Warming Hearth & Continuous Hollow Vertical Stone Chimney Flue
const CHIM_X0 = 28;
const CHIM_X1 = 44;
const CHIM_Z0 = 18;
const CHIM_Z1 = 32;
const CHIM_TOP_Y = 184;
const FLUE_X0 = 33;
const FLUE_X1 = 39;
const FLUE_Z0 = 22;
const FLUE_Z1 = 28;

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
  id: 'frostpass_tollgate_caravan_horse_trough',
  kind: 'caravan_antifreeze_horse_trough_and_quench_cistern',
  dryCarved: true,
  floorY: toWorldY(BASIN_FLOOR_Y),
  rimY: toWorldY(BASIN_RIM_Y),
  waterLevelY: toWorldY(BASIN_RIM_Y - 2),
  bounds: Object.freeze({
    minX: toWorldX(BASIN_X0 + 3),
    maxX: toWorldX(BASIN_X1 - 3),
    minY: toWorldY(BASIN_FLOOR_Y),
    maxY: toWorldY(BASIN_RIM_Y),
    minZ: toWorldZ(BASIN_Z0 + 3),
    maxZ: toWorldZ(BASIN_Z1 - 3),
  }),
  inlet: Object.freeze({
    x: toWorldX(161),
    y: toWorldY(BASIN_RIM_Y + 3),
    z: toWorldZ(BASIN_Z0 + 1),
    source: 'east_tower_geothermal_melt_pipe',
  }),
  outlet: Object.freeze({
    x: toWorldX(BASIN_X1 - 2),
    y: toWorldY(BASIN_FLOOR_Y + 1),
    z: toWorldZ(139),
    target: 'frostpass_roadside_stone_culvert',
  }),
});

const GUARDROOM_HEARTH_SPEC = Object.freeze({
  id: 'frostpass_tollgate_guardroom_hearth',
  kind: 'garrison_warming_hearth_with_tower_chimney',
  room: 'west_tower_garrison_guardroom',
  firebox: Object.freeze({
    minX: toWorldX(FLUE_X0),
    maxX: toWorldX(FLUE_X1),
    minY: toWorldY(DECK_Y + 4),
    maxY: toWorldY(DECK_Y + 20),
    minZ: toWorldZ(FLUE_Z0),
    maxZ: toWorldZ(FLUE_Z1 + 4),
  }),
  flue: Object.freeze({
    continuousHollow: true,
    minX: toWorldX(FLUE_X0),
    maxX: toWorldX(FLUE_X1),
    minZ: toWorldZ(FLUE_Z0),
    maxZ: toWorldZ(FLUE_Z1),
    baseY: toWorldY(DECK_Y + 8),
    exitY: toWorldY(CHIM_TOP_Y),
    exhaustWorld: Object.freeze([toWorldX(36), toWorldY(CHIM_TOP_Y + 1), toWorldZ(25)]),
  }),
});

export const entryId = 'c4_it_bld_frostpass_portcullis_tollgate';

export const spec = Object.freeze({
  id: entryId,
  name: '霜隘千斤闸税关门楼',
  nameEn: 'Frostpass Portcullis Tollgate',
  category: 'buildings_civic',
  buildingRole: 'military_portcullis_tollgate',
  polityId: 'marches_ironthorn',
  lore: '扼守霜脊南北商道咽喉的冷灰雪石双塔税关门楼，中拱悬垂粗重锻铁破骑尖刺千斤闸门，二层跨街箭楼廊桥内置铁链绞盘室，东西塔底分设戍卫暖炉哨房与关税收税窗。',
  voxelSizeMeters: VS,
  grade: GRADE,
  stories: 2,
  storyHeightsMeters: Object.freeze([3.625, 2.75]),
  doorClearWidthM: 3.0,
  doorClearHeightM: 2.25,
  footprintMeters: Object.freeze({ width: 11.0, depth: 8.5 }),
  waterBasin: WATER_BASIN_SPEC,
  palette: Object.freeze({
    foundationStone: 0x2a2e35,
    foundationTrim: 0x434954,
    wallPrimary: 0x484f59,
    wallSecondary: 0x383e47,
    wallQuoin: 0x1f2328,
    timberFrame: 0x332216,
    timberPlank: 0x5e412c,
    roofPrimary: 0x3d4652,
    roofSecondary: 0x2d343d,
    roofRidge: 0x181b20,
    metalPrimary: 0x22262c,
    metalAccent: 0x94a3b8,
    brassRivet: 0xc8963e,
    windowGlow: 0xffa43d,
    emberGlow: 0xff591a,
    frostIcicle: 0x93c5fd,
    snowCap: 0xe2e8f0,
    marchwardenWool: 0x2c3645,
    crimsonCord: 0x881b1b,
  }),
});

export const facadePlan = Object.freeze({
  a: WT_X0,
  b: ET_X1,
  c: TW_Z0,
  d: TW_Z1,
  grade: GRADE,
  plate: TOWER_EAVES_Y,
  style: 'ironthorn_frostpass_twin_tower_portcullis_tollgate',
  primaryEntrance: 'south',
  facades: Object.freeze({
    south: Object.freeze({
      features: Object.freeze([
        'twin_cold_grey_snow_stone_bastion_towers_with_stepped_buttresses',
        'spanning_over_street_archway_with_spiked_forged_iron_portcullis_gate',
        'cantilevered_2f_smoked_larch_arrow_gallery_winch_bridge',
        'southeast_dry_carved_caravan_horse_trough_and_icicle_slate_eaves',
      ]),
    }),
    north: Object.freeze({
      features: Object.freeze([
        'north_exit_archway_with_hanging_iron_chain_storm_lanterns',
        'west_tower_warming_hearth_stone_chimney_with_hollow_flue',
        'cantilevered_2f_arrow_gallery_bridge_and_mullioned_watch_windows',
        'twin_steep_snow_shedding_slate_tower_roofs_with_icicles',
      ]),
    }),
    west: Object.freeze({
      features: Object.freeze([
        'west_bastion_tower_with_stepped_granite_buttresses_and_iron_straps',
        'northwest_warming_chimney_stack_and_recessed_watch_windows',
        'steep_slate_roof_with_frost_icicle_eaves_and_ironthorn_finial',
        'slate_wool_and_crimson_garrison_wind_pennant',
      ]),
    }),
    east: Object.freeze({
      features: Object.freeze([
        'east_customs_tower_with_stepped_granite_buttresses_and_iron_straps',
        'customs_tax_collection_bay_windows_and_ledger_notice_board',
        'southeast_dry_carved_caravan_antifreeze_horse_trough',
        'steep_slate_roof_with_frost_icicle_eaves_and_ironthorn_finial',
      ]),
    }),
  }),
});

export const interiorMeta = Object.freeze({
  walkable: true,
  stories: 2,
  storyHeightsMeters: Object.freeze([3.625, 2.75]),
  plan: Object.freeze({
    entryDoor: Object.freeze({
      face: 'south',
      centerX: toWorldX(ARCH_CX),
      floorY: toWorldY(DECK_Y),
      clearWidthM: 3.0,
      clearHeightM: 2.25,
    }),
    staircase: Object.freeze({
      fromFloor: 1,
      toFloor: 2,
      minX: toWorldX(34),
      maxX: toWorldX(48),
      minZ: toWorldZ(46),
      maxZ: toWorldZ(96),
      riseMeters: 3.625,
    }),
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'west_tower_garrison_guardroom',
      name: '西塔戍卫暖炉哨房',
      floor: 1,
      bounds: Object.freeze({
        minX: toWorldX(WT_X0 + 6),
        maxX: toWorldX(WT_X1 - 6),
        minY: toWorldY(DECK_Y),
        maxY: toWorldY(F2_FLOOR_Y),
        minZ: toWorldZ(TW_Z0 + 6),
        maxZ: toWorldZ(TW_Z1 - 6),
      }),
    }),
    Object.freeze({
      id: 'east_tower_customs_toll_office',
      name: '东塔关税收税房',
      floor: 1,
      bounds: Object.freeze({
        minX: toWorldX(ET_X0 + 6),
        maxX: toWorldX(ET_X1 - 6),
        minY: toWorldY(DECK_Y),
        maxY: toWorldY(F2_FLOOR_Y),
        minZ: toWorldZ(TW_Z0 + 6),
        maxZ: toWorldZ(TW_Z1 - 6),
      }),
    }),
    Object.freeze({
      id: 'overstreet_portcullis_winch_gallery',
      name: '二层跨街千斤闸绞盘箭廊',
      floor: 2,
      bounds: Object.freeze({
        minX: toWorldX(WT_X0 + 6),
        maxX: toWorldX(ET_X1 - 6),
        minY: toWorldY(F2_FLOOR_Y),
        maxY: toWorldY(BRIDGE_EAVES_Y),
        minZ: toWorldZ(BR_Z0 + 4),
        maxZ: toWorldZ(BR_Z1 - 4),
      }),
    }),
  ]),
  waterBasins: Object.freeze([WATER_BASIN_SPEC]),
  facilities: Object.freeze({
    hearths: Object.freeze([GUARDROOM_HEARTH_SPEC]),
    portcullisWinch: Object.freeze({
      id: 'frostpass_iron_portcullis_drum_hoist',
      floor: 2,
      position: Object.freeze([toWorldX(ARCH_CX), toWorldY(F2_FLOOR_Y + 14), toWorldZ(106)]),
    }),
    customsTollWindow: Object.freeze({
      id: 'east_tower_caravan_tax_window',
      floor: 1,
      position: Object.freeze([toWorldX(ET_X0), toWorldY(DECK_Y + 20), toWorldZ(76)]),
    }),
  }),
});

const KINETIC_METADATA = Object.freeze([
  Object.freeze({
    id: 'forged_iron_spiked_portcullis_gate',
    kind: 'vertical_portcullis_hoist',
    mode: 'translate',
    axis: 'y',
    pivot: Object.freeze([toWorldX(ARCH_CX), toWorldY(70), toWorldZ(115)]),
    travelMeters: 2.25,
  }),
  Object.freeze({
    id: 'winch_gallery_chain_drum',
    kind: 'portcullis_winch_drum',
    mode: 'rotate',
    axis: 'x',
    pivot: Object.freeze([toWorldX(ARCH_CX), toWorldY(F2_FLOOR_Y + 14), toWorldZ(106)]),
    angularVelocityRadPerSec: 0.9,
  }),
  Object.freeze({
    id: 'south_arch_chain_storm_lantern',
    kind: 'suspended_chain_lantern',
    mode: 'oscillate',
    axis: 'z',
    pivot: Object.freeze([toWorldX(ARCH_CX), toWorldY(76), toWorldZ(119)]),
    angularAmplitudeRad: 0.14,
    periodSec: 3.4,
  }),
  Object.freeze({
    id: 'north_arch_chain_storm_lantern',
    kind: 'suspended_chain_lantern',
    mode: 'oscillate',
    axis: 'z',
    pivot: Object.freeze([toWorldX(ARCH_CX), toWorldY(76), toWorldZ(33)]),
    angularAmplitudeRad: 0.14,
    periodSec: 3.8,
  }),
]);

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

const PAINT_FROST_STONE = paint('ashlar', 0x484f59);
const PAINT_SLATE = paint('tile', 0x3d4652);

function setBox(g, x0, y0, z0, x1, y1, z1, hex, mat) {
  const ax = clamp(Math.floor(x0), 0, g.dimX - 1);
  const bx = clamp(Math.floor(x1), 0, g.dimX - 1);
  const ay = clamp(Math.floor(y0), 0, g.dimY - 1);
  const by = clamp(Math.floor(y1), 0, g.dimY - 1);
  const az = clamp(Math.floor(z0), 0, g.dimZ - 1);
  const bz = clamp(Math.floor(z1), 0, g.dimZ - 1);
  const isFn = typeof hex === 'function';
  for (let y = ay; y <= by; y++) {
    for (let z = az; z <= bz; z++) {
      for (let x = ax; x <= bx; x++) {
        g.set(x, y, z, isFn ? hex(x, y, z) : hex, mat);
      }
    }
  }
}

function clearBox(g, x0, y0, z0, x1, y1, z1) {
  const ax = clamp(Math.floor(x0), 0, g.dimX - 1);
  const bx = clamp(Math.floor(x1), 0, g.dimX - 1);
  const ay = clamp(Math.floor(y0), 0, g.dimY - 1);
  const by = clamp(Math.floor(y1), 0, g.dimY - 1);
  const az = clamp(Math.floor(z0), 0, g.dimZ - 1);
  const bz = clamp(Math.floor(z1), 0, g.dimZ - 1);
  for (let y = ay; y <= by; y++) {
    for (let z = az; z <= bz; z++) {
      for (let x = ax; x <= bx; x++) {
        g.clear(x, y, z);
      }
    }
  }
}

function pickFrostStone(y, x, z, coarse) {
  if (coarse) return (y >> 3) & 1 ? 0x484f59 : 0x383e47;
  return PAINT_FROST_STONE(x, y, z);
}

function setFrostAshlar(g, x0, y0, z0, x1, y1, z1, coarse) {
  const ax = clamp(Math.floor(x0), 0, g.dimX - 1);
  const bx = clamp(Math.floor(x1), 0, g.dimX - 1);
  const ay = clamp(Math.floor(y0), 0, g.dimY - 1);
  const by = clamp(Math.floor(y1), 0, g.dimY - 1);
  const az = clamp(Math.floor(z0), 0, g.dimZ - 1);
  const bz = clamp(Math.floor(z1), 0, g.dimZ - 1);
  for (let y = ay; y <= by; y++) {
    for (let z = az; z <= bz; z++) {
      for (let x = ax; x <= bx; x++) {
        g.set(x, y, z, pickFrostStone(y, x, z, coarse), undefined);
      }
    }
  }
}

function pickSlate(step, coarse) {
  if (coarse) return 0x3d4652;
  if (step % 5 === 0) return 0xe2e8f0;
  return PAINT_SLATE;
}

function addFrostWindow(g, face, plane, uCenter, yBot, w, h, coarse, glassPanes) {
  const halfW = Math.floor(w / 2);
  const u0 = uCenter - halfW;
  const u1 = uCenter + halfW;
  const yTop = yBot + h;
  const wallDepth = 7;

  if (face === 'front') {
    clearBox(g, u0, yBot, plane - wallDepth, u1, yTop, plane + 1);
    setBox(g, u0 - 2, yBot - 2, plane - 1, u1 + 2, yBot - 1, plane + 2, 0x1f2328, undefined);
    setBox(g, u0 - 2, yTop + 1, plane - 1, u1 + 2, yTop + 2, plane + 2, 0x1f2328, undefined);
    setBox(g, u0 - 2, yBot, plane, u0 - 1, yTop, plane + 1, 0x22262c, 'metal');
    setBox(g, u1 + 1, yBot, plane, u1 + 2, yTop, plane + 1, 0x22262c, 'metal');
    if (!coarse) {
      setBox(g, uCenter, yBot, plane - 1, uCenter, yTop, plane, 0x22262c, 'metal');
      setBox(g, u0, yBot + Math.floor(h * 0.5), plane - 1, u1, yBot + Math.floor(h * 0.5), plane, 0x22262c, 'metal');
    }
  } else if (face === 'rear') {
    clearBox(g, u0, yBot, plane - 1, u1, yTop, plane + wallDepth);
    setBox(g, u0 - 2, yBot - 2, plane - 2, u1 + 2, yBot - 1, plane + 1, 0x1f2328, undefined);
    setBox(g, u0 - 2, yTop + 1, plane - 2, u1 + 2, yTop + 2, plane + 1, 0x1f2328, undefined);
    setBox(g, u0 - 2, yBot, plane - 1, u0 - 1, yTop, plane, 0x22262c, 'metal');
    setBox(g, u1 + 1, yBot, plane - 1, u1 + 2, yTop, plane, 0x22262c, 'metal');
    if (!coarse) {
      setBox(g, uCenter, yBot, plane, uCenter, yTop, plane + 1, 0x22262c, 'metal');
      setBox(g, u0, yBot + Math.floor(h * 0.5), plane, u1, yBot + Math.floor(h * 0.5), plane + 1, 0x22262c, 'metal');
    }
  } else if (face === 'left') {
    clearBox(g, plane - 1, yBot, u0, plane + wallDepth, yTop, u1);
    setBox(g, plane - 2, yBot - 2, u0 - 2, plane + 1, yBot - 1, u1 + 2, 0x1f2328, undefined);
    setBox(g, plane - 2, yTop + 1, u0 - 2, plane + 1, yTop + 2, u1 + 2, 0x1f2328, undefined);
    setBox(g, plane - 1, yBot, u0 - 2, plane, yTop, u0 - 1, 0x22262c, 'metal');
    setBox(g, plane - 1, yBot, u1 + 1, plane, yTop, u1 + 2, 0x22262c, 'metal');
    if (!coarse) {
      setBox(g, plane, yBot, uCenter, plane + 1, yTop, uCenter, 0x22262c, 'metal');
      setBox(g, plane, yBot + Math.floor(h * 0.5), u0, plane + 1, yBot + Math.floor(h * 0.5), u1, 0x22262c, 'metal');
    }
  } else if (face === 'right') {
    clearBox(g, plane - wallDepth, yBot, u0, plane + 1, yTop, u1);
    setBox(g, plane - 1, yBot - 2, u0 - 2, plane + 2, yBot - 1, u1 + 2, 0x1f2328, undefined);
    setBox(g, plane - 1, yTop + 1, u0 - 2, plane + 2, yTop + 2, u1 + 2, 0x1f2328, undefined);
    setBox(g, plane, yBot, u0 - 2, plane + 1, yTop, u0 - 1, 0x22262c, 'metal');
    setBox(g, plane, yBot, u1 + 1, plane + 1, yTop, u1 + 2, 0x22262c, 'metal');
    if (!coarse) {
      setBox(g, plane - 1, yBot, uCenter, plane, yTop, uCenter, 0x22262c, 'metal');
      setBox(g, plane - 1, yBot + Math.floor(h * 0.5), u0, plane, yBot + Math.floor(h * 0.5), u1, 0x22262c, 'metal');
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
      tint: 0xffa43d,
    });
  } else if (face === 'rear') {
    glassPanes.push({
      position: [toWorldX(uCenter), cy, toWorldZ(plane + 1.5)],
      rotation: [0, Math.PI, 0],
      size: [paneW, paneH],
      tint: 0xffa43d,
    });
  } else if (face === 'right') {
    glassPanes.push({
      position: [toWorldX(plane - 1.5), cy, toWorldZ(uCenter)],
      rotation: [0, Math.PI / 2, 0],
      size: [paneW, paneH],
      tint: 0xffa43d,
    });
  } else {
    glassPanes.push({
      position: [toWorldX(plane + 1.5), cy, toWorldZ(uCenter)],
      rotation: [0, -Math.PI / 2, 0],
      size: [paneW, paneH],
      tint: 0xffa43d,
    });
  }
}

function buildTowerRoof(g, x0, x1, z0, z1, baseY, rise, coarse) {
  const halfX = Math.floor((x1 - x0) / 2);
  const cx = Math.floor((x0 + x1) / 2);
  for (let ry = 0; ry <= rise; ry++) {
    const xInset = Math.floor((ry / rise) * (halfX + 2));
    const zInset = Math.floor((ry / rise) * 16);
    const rx0 = x0 - 4 + xInset;
    const rx1 = x1 + 4 - xInset;
    const rz0 = z0 - 4 + zInset;
    const rz1 = z1 + 4 - zInset;
    if (rx0 > rx1 || rz0 > rz1) break;
    const col = pickSlate(ry, coarse);
    setBox(g, rx0, baseY + ry, rz0, rx1, baseY + ry, rz0 + 2, col, undefined);
    setBox(g, rx0, baseY + ry, rz1 - 2, rx1, baseY + ry, rz1, col, undefined);
    setBox(g, rx0, baseY + ry, rz0, rx0 + 2, baseY + ry, rz1, col, undefined);
    setBox(g, rx1 - 2, baseY + ry, rz0, rx1, baseY + ry, rz1, col, undefined);
  }
  // Ironthorn ridge beam & twin anti-perch iron finials
  setBox(g, cx - 2, baseY + rise, z0 + 12, cx + 2, baseY + rise + 2, z1 - 12, 0x181b20, 'metal');
  setBox(g, cx - 1, baseY + rise + 3, z0 + 16, cx + 1, baseY + rise + 10, z0 + 18, 0x94a3b8, 'metal');
  setBox(g, cx - 1, baseY + rise + 3, z1 - 18, cx + 1, baseY + rise + 10, z1 - 16, 0x94a3b8, 'metal');

  // Pale frost icicles hanging along the steep slate roof eaves
  if (!coarse) {
    for (let ix = x0 - 3; ix <= x1 + 3; ix += 8) {
      const len = 3 + ((ix * 7) % 4);
      setBox(g, ix, baseY - len, z1 + 4, ix, baseY - 1, z1 + 4, 0x93c5fd, 'metal');
      setBox(g, ix, baseY - len, z0 - 4, ix, baseY - 1, z0 - 4, 0x93c5fd, 'metal');
    }
    for (let iz = z0 - 2; iz <= z1 + 2; iz += 9) {
      const len = 3 + ((iz * 5) % 4);
      setBox(g, x0 - 4, baseY - len, iz, x0 - 4, baseY - 1, iz, 0x93c5fd, 'metal');
      setBox(g, x1 + 4, baseY - len, iz, x1 + 4, baseY - 1, iz, 0x93c5fd, 'metal');
    }
  }
}

function buildTollgateVoxels(lodLevel) {
  const coarse = lodLevel >= 1;
  const g = grid(W, H, D, VS);
  const glassPanes = [];
  const clothParts = [];

  // 1. Deep Grounded Black-Basalt Plinth (Y: 0..16 = -1.0m..0.0m) & Cobble Roadway Terrace (Y: 16..22)
  setBox(g, 14, 0, 12, 186, GROUND_Y, 150, 0x2a2e35, undefined);
  setBox(g, 18, GROUND_Y, 16, 182, DECK_Y - 1, 146, 0x333840, undefined);
  setBox(g, 20, DECK_Y - 1, 18, 180, DECK_Y, 144, 0x454b54, undefined);
  // Central Caravan Wheel-Rut Cobble Roadway running North-South (X: 76..124, Z: 16..146)
  setBox(g, 76, DECK_Y, 16, 124, DECK_Y, 146, 0x333840, undefined);
  setBox(g, 84, DECK_Y, 16, 88, DECK_Y, 146, 0x2a2e35, undefined);
  setBox(g, 112, DECK_Y, 16, 116, DECK_Y, 146, 0x2a2e35, undefined);

  // 2. Southeast Forecourt Dry-Carved Caravan Horse Trough & Quench Cistern (ZERO baked water voxels)
  setBox(g, BASIN_X0, BASIN_FLOOR_Y - 2, BASIN_Z0, BASIN_X1, BASIN_RIM_Y, BASIN_Z1, 0x383e47, undefined);
  setBox(g, BASIN_X0 - 1, BASIN_RIM_Y - 1, BASIN_Z0 - 1, BASIN_X1 + 1, BASIN_RIM_Y, BASIN_Z1 + 1, 0x22262c, 'metal');
  clearBox(g, BASIN_X0 + 3, BASIN_FLOOR_Y, BASIN_Z0 + 3, BASIN_X1 - 3, BASIN_RIM_Y + 4, BASIN_Z1 - 3);
  // Iron geothermal snow-melt feed pipe curving into trough from East Tower wall
  setBox(g, 160, BASIN_RIM_Y + 1, TW_Z1, 162, BASIN_RIM_Y + 4, BASIN_Z0 + 3, 0x22262c, 'metal');

  // 3. Twin Cold-Grey Snow-Stone Bastion Towers (West: 22..72, East: 128..178, Z: 26..126, Y: 22..136)
  for (const [tx0, tx1] of [[WT_X0, WT_X1], [ET_X0, ET_X1]]) {
    setFrostAshlar(g, tx0, DECK_Y + 1, TW_Z0, tx1, TOWER_EAVES_Y, TW_Z1, coarse);
    clearBox(g, tx0 + 6, DECK_Y + 1, TW_Z0 + 6, tx1 - 6, TOWER_EAVES_Y - 2, TW_Z1 - 6);
    // 2F smoked-larch floor slab inside each tower
    setBox(g, tx0 + 5, F2_FLOOR_Y, TW_Z0 + 5, tx1 - 5, F2_FLOOR_Y + 2, TW_Z1 - 5, 0x5e412c, 'wood');
    // Riveted black-iron horizontal belt bands & corner straps with brass rivets
    for (const by of [36, F2_FLOOR_Y, TOWER_EAVES_Y - 3]) {
      setBox(g, tx0 - 1, by, TW_Z0 - 1, tx1 + 1, by + 1, TW_Z1 + 1, 0x22262c, 'metal');
      clearBox(g, tx0 + 5, by - 1, TW_Z0 + 5, tx1 - 5, by + 2, TW_Z1 - 5);
    }
    for (const [cx, cz] of [[tx0, TW_Z0], [tx1, TW_Z0], [tx0, TW_Z1], [tx1, TW_Z1]]) {
      setBox(g, cx - 1, DECK_Y + 1, cz - 1, cx + 1, TOWER_EAVES_Y, cz + 1, 0x1f2328, 'metal');
      if (!coarse) {
        for (let ry = DECK_Y + 10; ry <= TOWER_EAVES_Y - 6; ry += 14) {
          setBox(g, cx - 1, ry, cz - 1, cx + 1, ry + 1, cz + 1, 0xc8963e, 'metal');
        }
      }
    }
  }

  // Stepped Bastion Buttresses on ALL 4 Outer Facades of the Twin Towers
  const southStamp = wallFrame(g, 'front', TW_Z1);
  const northStamp = wallFrame(g, 'rear', TW_Z0);
  const westStamp = wallFrame(g, 'left', WT_X0);
  const eastStamp = wallFrame(g, 'right', ET_X1);

  for (const bx of [28, 66, 134, 172]) {
    steppedPier(southStamp, { center: bx, base: DECK_Y, spring: 128, half: 3, stone: 0x383e47, trim: 0x1f2328 });
    steppedPier(northStamp, { center: bx, base: DECK_Y, spring: 128, half: 3, stone: 0x383e47, trim: 0x1f2328 });
  }
  for (const bz of [34, 64, 92, 118]) {
    steppedPier(westStamp, { center: bz, base: DECK_Y, spring: 128, half: 3, stone: 0x383e47, trim: 0x1f2328 });
    steppedPier(eastStamp, { center: bz, base: DECK_Y, spring: 128, half: 3, stone: 0x383e47, trim: 0x1f2328 });
  }

  // Twin-Tower Steep Snow-Shedding Slate Roofs with Frost Icicle Eaves
  buildTowerRoof(g, WT_X0, WT_X1, TW_Z0, TW_Z1, TOWER_EAVES_Y, 44, coarse);
  buildTowerRoof(g, ET_X0, ET_X1, TW_Z0, TW_Z1, TOWER_EAVES_Y, 44, coarse);

  // 4. Spanning Over-Street Portcullis Winch Gallery Bridge (X: 72..128, Z: 32..120, Y: 78..124)
  setFrostAshlar(g, BR_X0, F2_FLOOR_Y - 2, BR_Z0, BR_X1, BRIDGE_EAVES_Y, BR_Z1, coarse);
  clearBox(g, BR_X0 - 4, F2_FLOOR_Y + 3, BR_Z0 + 5, BR_X1 + 4, BRIDGE_EAVES_Y - 2, BR_Z1 - 5);
  // Smoked-larch 2F bridge floor connecting West & East Towers
  setBox(g, WT_X1 - 6, F2_FLOOR_Y, BR_Z0 + 4, ET_X0 + 6, F2_FLOOR_Y + 2, BR_Z1 - 4, 0x5e412c, 'wood');
  // Open archway doorways connecting West & East Towers into 2F Winch Bridge
  clearBox(g, WT_X1 - 8, F2_FLOOR_Y + 3, 62, WT_X1 + 4, F2_FLOOR_Y + 32, 90);
  clearBox(g, ET_X0 - 4, F2_FLOOR_Y + 3, 62, ET_X0 + 8, F2_FLOOR_Y + 32, 90);

  // Corbelled South & North Caravan Archway Rings framing the central roadway
  const southArchStamp = wallFrame(g, 'front', BR_Z1);
  const northArchStamp = wallFrame(g, 'rear', BR_Z0);
  archRing(southArchStamp, {
    center: ARCH_CX,
    spring: 54,
    radius: 24,
    thickness: 4,
    depth: 6,
    stone: 0x484f59,
    joint: 0x1f2328,
    key: 0x94a3b8,
  });
  archRing(northArchStamp, {
    center: ARCH_CX,
    spring: 54,
    radius: 24,
    thickness: 4,
    depth: 6,
    stone: 0x484f59,
    joint: 0x1f2328,
    key: 0x94a3b8,
  });
  // Clear unobstructed lower carriageway beneath the arches (2.25m clear below spiked portcullis)
  clearBox(g, ARCH_CX - 22, DECK_Y + 1, BR_Z0 - 2, ARCH_CX + 22, 57, BR_Z1 + 2);

  // Heavy Forged-Iron Spiked Portcullis Gate suspended in South Arch Slot (X: 78..122, Z: 114..116, Y: 58..80)
  for (let px = 78; px <= 122; px += 6) {
    setBox(g, px, 60, 114, px + 1, 79, 116, 0x22262c, 'metal');
    // Razor-sharp anti-cavalry steel spikes along bottom of portcullis
    setBox(g, px, 58, 114, px + 1, 59, 116, 0x94a3b8, 'metal');
  }
  for (const py of [62, 68, 74]) {
    setBox(g, 77, py, 114, 123, py + 1, 116, 0x22262c, 'metal');
  }

  // Overhanging Smoked-Larch 2F Arrow-Gallery Hoardings on South & North Bridge Faces
  setBox(g, BR_X0 + 2, F2_FLOOR_Y + 2, BR_Z1, BR_X1 - 2, BRIDGE_EAVES_Y - 2, BR_Z1 + 6, 0x5e412c, 'wood');
  clearBox(g, BR_X0 + 6, F2_FLOOR_Y + 5, BR_Z1 - 4, BR_X1 - 6, BRIDGE_EAVES_Y - 5, BR_Z1 + 4);
  setBox(g, BR_X0 + 2, F2_FLOOR_Y + 2, BR_Z0 - 6, BR_X1 - 2, BRIDGE_EAVES_Y - 2, BR_Z0, 0x5e412c, 'wood');
  clearBox(g, BR_X0 + 6, F2_FLOOR_Y + 5, BR_Z0 - 4, BR_X1 - 6, BRIDGE_EAVES_Y - 5, BR_Z0 + 4);
  for (let kx = BR_X0 + 6; kx <= BR_X1 - 6; kx += 12) {
    setBox(g, kx, F2_FLOOR_Y - 5, BR_Z1, kx + 2, F2_FLOOR_Y + 2, BR_Z1 + 6, 0x332216, 'wood');
    setBox(g, kx, F2_FLOOR_Y - 5, BR_Z0 - 6, kx + 2, F2_FLOOR_Y + 2, BR_Z0, 0x332216, 'wood');
  }
  // Steep Snow-Shedding Slate Bridge Roof (Y: 124..152)
  const brRise = 26;
  for (let ry = 0; ry <= brRise; ry++) {
    const zInset = Math.floor((ry / brRise) * 44);
    const rz0 = BR_Z0 - 8 + zInset;
    const rz1 = BR_Z1 + 8 - zInset;
    if (rz0 > rz1) break;
    const col = pickSlate(ry, coarse);
    setBox(g, BR_X0, BRIDGE_EAVES_Y + ry, rz0, BR_X1, BRIDGE_EAVES_Y + ry, rz0 + 2, col, undefined);
    setBox(g, BR_X0, BRIDGE_EAVES_Y + ry, rz1 - 2, BR_X1, BRIDGE_EAVES_Y + ry, rz1, col, undefined);
  }
  setBox(g, BR_X0, BRIDGE_EAVES_Y + brRise, 74, BR_X1, BRIDGE_EAVES_Y + brRise + 2, 78, 0x181b20, 'metal');

  // Suspended Iron-Chain Storm Lanterns hanging under South & North Archways
  for (const lz of [118, 34]) {
    setBox(g, ARCH_CX, 66, lz, ARCH_CX, 77, lz, 0x22262c, 'metal');
    setBox(g, ARCH_CX - 1, 61, lz - 1, ARCH_CX + 1, 65, lz + 1, 0xffa43d, 'glow');
  }

  // Cut-Through Mullioned Watch & Customs Windows on ALL 4 Facades
  // South (front): Twin Towers 1F + 2F + Bridge 2F arrow-gallery windows
  addFrostWindow(g, 'front', TW_Z1, 47, 38, 10, 18, coarse, glassPanes);
  addFrostWindow(g, 'front', TW_Z1, 47, 92, 10, 20, coarse, glassPanes);
  addFrostWindow(g, 'front', TW_Z1, 153, 38, 10, 18, coarse, glassPanes);
  addFrostWindow(g, 'front', TW_Z1, 153, 92, 10, 20, coarse, glassPanes);
  addFrostWindow(g, 'front', BR_Z1 + 6, 86, 92, 10, 16, coarse, glassPanes);
  addFrostWindow(g, 'front', BR_Z1 + 6, 114, 92, 10, 16, coarse, glassPanes);

  // North (rear): Twin Towers 1F + 2F + Bridge 2F arrow-gallery windows
  addFrostWindow(g, 'rear', TW_Z0, 52, 38, 10, 18, coarse, glassPanes);
  addFrostWindow(g, 'rear', TW_Z0, 52, 92, 10, 20, coarse, glassPanes);
  addFrostWindow(g, 'rear', TW_Z0, 153, 38, 10, 18, coarse, glassPanes);
  addFrostWindow(g, 'rear', TW_Z0, 153, 92, 10, 20, coarse, glassPanes);
  addFrostWindow(g, 'rear', BR_Z0 - 6, 86, 92, 10, 16, coarse, glassPanes);
  addFrostWindow(g, 'rear', BR_Z0 - 6, 114, 92, 10, 16, coarse, glassPanes);

  // West (left) & East (right): 3 bays x 2 stories
  for (const wz of [49, 78, 105]) {
    addFrostWindow(g, 'left', WT_X0, wz, 38, 10, 18, coarse, glassPanes);
    addFrostWindow(g, 'left', WT_X0, wz, 92, 10, 20, coarse, glassPanes);
    addFrostWindow(g, 'right', ET_X1, wz, 38, 10, 18, coarse, glassPanes);
    addFrostWindow(g, 'right', ET_X1, wz, 92, 10, 20, coarse, glassPanes);
  }

  // East Tower Inner Archway Customs Tax-Collection Window (facing carriageway at X = ET_X0, Z = 76)
  clearBox(g, ET_X0 - 2, 36, 66, ET_X0 + 7, 54, 86);
  setBox(g, ET_X0 - 3, 34, 64, ET_X0 + 2, 35, 88, 0x5e412c, 'wood');
  for (let bz = 68; bz <= 84; bz += 4) {
    setBox(g, ET_X0, 36, bz, ET_X0 + 1, 54, bz, 0x22262c, 'metal');
  }
  setBox(g, ET_X0 - 1, 56, 75, ET_X0, 59, 77, 0xffa43d, 'glow');

  // 5. West Tower Garrison Warming Hearth & Continuous Hollow Vertical Stone Chimney Flue
  setFrostAshlar(g, CHIM_X0, DECK_Y + 1, CHIM_Z0, CHIM_X1, CHIM_TOP_Y, CHIM_Z1, coarse);
  setBox(g, CHIM_X0 - 1, CHIM_TOP_Y - 3, CHIM_Z0 - 1, CHIM_X1 + 1, CHIM_TOP_Y - 1, CHIM_Z1 + 1, 0x22262c, 'metal');
  // Continuous unobstructed hollow vertical flue from guardroom hearth firebox to sky
  clearBox(g, FLUE_X0, DECK_Y + 5, FLUE_Z0, FLUE_X1, CHIM_TOP_Y + 4, FLUE_Z1);
  clearBox(g, FLUE_X0, DECK_Y + 4, FLUE_Z1, FLUE_X1, DECK_Y + 20, CHIM_Z1 + 4);
  setBox(g, FLUE_X0 + 1, DECK_Y + 4, FLUE_Z0 + 1, FLUE_X1 - 1, DECK_Y + 6, FLUE_Z1 - 1, 0xff591a, 'glow');

  // 6. Walkable Interior: West Tower Staircase, East Customs Desk, 2F Iron Portcullis Drum Winch
  // Walkable Smoked-Larch Staircase inside West Tower (X: 34..48, Z: 46..96)
  clearBox(g, 34, F2_FLOOR_Y - 2, 46, 48, F2_FLOOR_Y + 18, 76);
  for (let st = 0; st < 18; st++) {
    const sy = DECK_Y + 1 + st * 3;
    const sz = 96 - st * 3;
    setBox(g, 34, sy, sz - 2, 48, sy + 2, sz, 0x332216, 'wood');
  }
  // Guardroom & Customs Office Ground Entry Doors from Central Archway
  clearBox(g, WT_X1 - 7, DECK_Y + 1, 66, WT_X1 + 2, DECK_Y + 34, 86);
  clearBox(g, ET_X0 - 2, DECK_Y + 1, 96, ET_X0 + 7, DECK_Y + 34, 114);
  // East Tower Customs Ledger Desk & Iron Tax Chest
  setBox(g, ET_X0 + 8, DECK_Y + 1, 64, ET_X0 + 22, DECK_Y + 12, 88, 0x5e412c, 'wood');
  setBox(g, ET_X0 + 28, DECK_Y + 1, 38, ET_X0 + 40, DECK_Y + 10, 48, 0x22262c, 'metal');
  setBox(g, ET_X0 + 30, DECK_Y + 5, 48, ET_X0 + 38, DECK_Y + 7, 49, 0xc8963e, 'metal');

  // 2F Portcullis Iron Drum Winch & Chain Hoist inside Over-Street Winch Bridge
  setBox(g, ARCH_CX - 14, F2_FLOOR_Y + 3, 102, ARCH_CX - 11, F2_FLOOR_Y + 20, 110, 0x332216, 'wood');
  setBox(g, ARCH_CX + 11, F2_FLOOR_Y + 3, 102, ARCH_CX + 14, F2_FLOOR_Y + 20, 110, 0x332216, 'wood');
  setBox(g, ARCH_CX - 12, F2_FLOOR_Y + 11, 104, ARCH_CX + 12, F2_FLOOR_Y + 17, 108, 0x22262c, 'metal');
  setBox(g, ARCH_CX - 16, F2_FLOOR_Y + 8, 105, ARCH_CX - 14, F2_FLOOR_Y + 20, 107, 0x94a3b8, 'metal');
  setBox(g, ARCH_CX + 14, F2_FLOOR_Y + 8, 105, ARCH_CX + 16, F2_FLOOR_Y + 20, 107, 0x94a3b8, 'metal');

  // 7. Four Ironthorn Slate-Wool & Crimson Tollgate Banners (clothParts strictly pin: 'top' or 'left')
  clothParts.push(
    {
      id: 'south_west_tower_tollgate_banner',
      pin: 'top',
      position: [toWorldX(47), toWorldY(84), toWorldZ(TW_Z1 + 2.5)],
      size: [0.65, 1.7],
      color: 0x2c3645,
      trimColor: 0x881b1b,
    },
    {
      id: 'south_east_tower_tollgate_banner',
      pin: 'top',
      position: [toWorldX(153), toWorldY(84), toWorldZ(TW_Z1 + 2.5)],
      size: [0.65, 1.7],
      color: 0x2c3645,
      trimColor: 0x881b1b,
    },
    {
      id: 'west_tower_frostpass_pennant',
      pin: 'left',
      position: [toWorldX(WT_X0 - 3), toWorldY(122), toWorldZ(78)],
      size: [0.55, 1.3],
      color: 0x881b1b,
      trimColor: 0xc8963e,
    },
    {
      id: 'east_tower_frostpass_pennant',
      pin: 'left',
      position: [toWorldX(ET_X1 + 3), toWorldY(122), toWorldZ(78)],
      size: [0.55, 1.3],
      color: 0x881b1b,
      trimColor: 0xc8963e,
    },
  );

  return { g, glassPanes, clothParts };
}

function applyFoundationYShift(handle, shiftY) {
  const obj = handle && handle.object3D;
  if (!obj || !Array.isArray(obj.buffers)) return;
  let minX = Infinity;
  let minY = Infinity;
  let minZ = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  let maxZ = -Infinity;

  for (const buf of obj.buffers) {
    const pos = buf && buf.positions;
    if (!pos || !pos.length) continue;
    let bMinX = Infinity;
    let bMinY = Infinity;
    let bMinZ = Infinity;
    let bMaxX = -Infinity;
    let bMaxY = -Infinity;
    let bMaxZ = -Infinity;
    for (let k = 0; k < pos.length; k += 3) {
      pos[k + 1] += shiftY;
      const x = pos[k];
      const y = pos[k + 1];
      const z = pos[k + 2];
      if (x < bMinX) bMinX = x;
      if (y < bMinY) bMinY = y;
      if (z < bMinZ) bMinZ = z;
      if (x > bMaxX) bMaxX = x;
      if (y > bMaxY) bMaxY = y;
      if (z > bMaxZ) bMaxZ = z;
    }
    if (bMinX < minX) minX = bMinX;
    if (bMinY < minY) minY = bMinY;
    if (bMinZ < minZ) minZ = bMinZ;
    if (bMaxX > maxX) maxX = bMaxX;
    if (bMaxY > maxY) maxY = bMaxY;
    if (bMaxZ > maxZ) maxZ = bMaxZ;
    buf.bounds = {
      min: { x: bMinX, y: bMinY, z: bMinZ },
      max: { x: bMaxX, y: bMaxY, z: bMaxZ },
    };
  }

  if (Number.isFinite(minY)) {
    const syncedBounds = {
      min: { x: minX, y: minY, z: minZ },
      max: { x: maxX, y: maxY, z: maxZ },
    };
    obj.bounds = syncedBounds;
    handle.bounds = syncedBounds;
  }
  handle.groundOffsetY = 0;
}

function _s2w6BaseBuild(id = entryId, ctx = {}) {
  const lodLevel = Number(ctx.lodLevel) >= 1 ? 1 : 0;
  const { g, glassPanes, clothParts } = buildTollgateVoxels(lodLevel);
  ctx.inspectGrid?.(g, 'root');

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

  applyFoundationYShift(handle, -GRADE * VS);

  handle.spec = spec;
  handle.facadePlan = facadePlan;
  handle.interiorMeta = interiorMeta;
  handle.glassPanes = glassPanes;
  handle.clothParts = clothParts;
  handle.kineticParts = [];
  handle.kineticMetadata = KINETIC_METADATA;
  return handle;
}

export default build;

// [s2w6-upgrade] Pure-data Wave 6 interface upgrade (zero geometry rewrite)
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0,"z":5.0938},"yaw":0},"contactLocal":{"position":{"x":0,"y":0,"z":4.1938},"yaw":0},"exitLocal":{"position":{"x":0,"y":0,"z":5.0938},"yaw":3.1416}},{"id":"sock_site_inscription_clue","kind":"clue","approachLocal":{"position":{"x":-0.9731,"y":0.9,"z":0.1787},"yaw":3.1416},"contactLocal":{"position":{"x":-0.9731,"y":0.9,"z":-0.5212},"yaw":3.1416},"exitLocal":{"position":{"x":-0.9731,"y":0.9,"z":0.1787},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":1.1353,"y":0,"z":-0.0819},"yaw":3.1416},"contactLocal":{"position":{"x":1.1353,"y":0,"z":-0.7819},"yaw":3.1416},"exitLocal":{"position":{"x":1.1353,"y":0,"z":-0.0819},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.4,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":3.1416}},{"id":"sock_basin_water_draw","kind":"water","approachLocal":{"position":{"x":0,"y":0.6,"z":3.9938},"yaw":3.1416},"contactLocal":{"position":{"x":0,"y":0.6,"z":3.1438},"yaw":3.1416},"exitLocal":{"position":{"x":0,"y":0.6,"z":3.9938},"yaw":6.2832}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0,4.1938]},{"id":"site_inscription_clue","kind":"clue","socket":"sock_site_inscription_clue","at":[-0.9731,0.9,-0.5212]},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[1.1353,0,-0.7819],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.4,0]},{"id":"basin_water_draw","kind":"water","socket":"sock_basin_water_draw","at":[0,0.6,3.1438]}]});
export const kineticParts = Object.freeze([]);
const _S2W6_FLOORS = Object.freeze([0]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[11.6125,12.7375,9.4875],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.3009,0,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_guard_chamber","floorId":0,"kind":"hall","x":-1.9722,"z":0,"hx":2.1366,"hz":3.3013,"floorY":0,"ceiling":3.25},{"roomId":"f0_watch_alcove","floorId":0,"kind":"storage","x":2.1766,"z":0,"hx":1.9322,"hz":3.3013,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_guard_chamber","to":"f0_watch_alcove","points":[[-0.9039,0,0],[1.2105,0,0]]}],"targets":[{"id":"target_f0_guard_chamber","kind":"room","at":[-1.9722,0,0]},{"id":"target_f0_watch_alcove","kind":"room","at":[2.1766,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_guard_chamber"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_guard_chamber","floorId":0,"kind":"hall","x":-2.3009,"z":0,"hx":1.8079,"hz":3.3013,"floorY":0,"ceiling":3.25},{"roomId":"f0_watch_alcove","floorId":0,"kind":"storage","x":1.8478,"z":0,"hx":2.2609,"hz":3.3013,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_guard_chamber","to":"f0_watch_alcove","points":[[-1.3969,0,0],[0.7174,0,0]]}],"targets":[{"id":"target_f0_guard_chamber","kind":"room","at":[-2.3009,0,0]},{"id":"target_f0_watch_alcove","kind":"room","at":[1.8478,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_guard_chamber"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};
export const fluidContainers = Object.freeze([{"id":"c4_it_bld_frostpass_portcullis_tollgate_basin","closedShell":true,"initialMass":0,"capacityL":240,"spillRimY":0.75,"allowedKinds":["water"],"ports":[{"id":"c4_it_bld_frostpass_portcullis_tollgate_basin_open_top","kind":"open_top","localPos":{"x":0,"y":0.75,"z":0},"normal":{"x":0,"y":1,"z":0},"radiusM":0.65}]}]);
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
