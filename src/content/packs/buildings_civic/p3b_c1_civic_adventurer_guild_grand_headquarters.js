/**
 * @file src/content/packs/buildings_civic/p3b_c1_civic_adventurer_guild_grand_headquarters.js
 * Batch L2-Arch #6 Flagship Single-Gold-Version Deep-Polish (`0.0625m`):
 * `c1_civic_adventurer_guild_grand_headquarters` - 冒险者公会总部大楼
 * (Adventurer Guild Grand Headquarters).
 *
 * Architecture & Engineering Guarantees:
 *  1. Complete `levels_disconnected = 0` connectivity: two continuous 1.69m-wide 51-step
 *     solid-riser oak staircases (East 1F->2F, West 2F->3F) + unobstructed South & North portals.
 *  2. 100% semantic materials (`0` `matte_voxel`, `0` undeclared keys): orthogonal `xy`/`zy`/`xz`
 *     `paint()` brushes, typed `wallFrame` wrapping `steppedPier`/`archRing`, `emissive_lamp`
 *     for warm amber windows & lanterns, and two dedicated semantic-tagged kinetic child
 *     `VoxelCraftGrid` submeshes (`guild_portico_crest_sign`, `guild_spire_weathervane`).
 *  3. High-density civic guildhall storytelling: columned portico with sculpted crossed-swords
 *     crest relief, outdoor hooded bounty notice kiosk, dispatch bench & iron lantern bollards,
 *     striped royal-blue-and-gold window awnings (`>= 2.4375m` headroom), Tudor diagonal timber
 *     bracing, 3F wrought-iron oriel balcony, louvered shutters, herb flower boxes, 4 pitched
 *     slate roof dormers, attic gable oculus windows, rear service canopy, corner downspouts,
 *     expedition crates/barrels/firewood, and frozen pure-data `frontageSpec` across all 5 sites.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  shadeColorHex,
} from '../../../core/VoxelCraftKernel.js';
import {
  finish,
  paint,
} from '../../../core/VoxelV3SurfaceCraft.js';
import {
  wallFrame,
  archRing,
  steppedPier,
} from '../../../core/ArchitecturalRelief.js';

export const entryId = 'c1_civic_adventurer_guild_grand_headquarters';

const VS = 0.0625; // 1/16m single gold version craft pitch
const S = (v) => Math.round(v * 1.6);

const GRID_W = 244; // 15.25m width
const GRID_H = 218; // 13.625m height
const GRID_D = 192; // 12.00m depth

const GRADE = 0; // 0.00m Floor 1 Grand Bounty Hall
const FLOOR2 = 51; // 3.1875m Floor 2 Archive & Tactical Council Hall
const FLOOR3 = 102; // 6.375m Floor 3 Guildmaster Attic Gallery
const EAVES = 154; // 9.625m Timber Eaves Plate
const RIDGE = 192; // 12.00m Slate-Blue Gable Ridge
const SPIRE_TOP = 214; // 13.375m Cupola Weathervane Crown

const MID = 122; // X centerline (7.625m)
const MID_Z = 96; // Z centerline (6.00m)

// Main Guildhall Footprint (12.00m wide x 8.00m deep)
const GH_X0 = 26;
const GH_X1 = 218;
const GH_Z0 = 32;
const GH_Z1 = 160;

// Grand South Portico Portal (2.375m wide x 2.8125m high)
const DOOR_W = 38;
const DOOR_H = 45;

// Stair 1: East Wing (1F 0.0m -> 2F 3.19m), 51 steps ascending South -> North
const ST1_X0 = 182;
const ST1_X1 = 208;
const ST1_Z_START = 138;

// Stair 2: West Wing (2F 3.19m -> 3F 6.38m), 51 steps ascending South -> North
const ST2_X0 = 35;
const ST2_X1 = 61;
const ST2_Z_START = 138;

// Northwest Hearth & Continuous Hollow Chimney Flue
const CHIM_X0 = 29;
const CHIM_X1 = 45;
const CHIM_Z0 = 35;
const CHIM_Z1 = 51;
const FLUE_X0 = 34;
const FLUE_X1 = 40;
const FLUE_Z0 = 40;
const FLUE_Z1 = 46;
const CHIM_TOP = 198;

// Movable child submesh keys
const CREST_SIGN_KEY = 'guild_portico_crest_sign';
const SPIRE_VANE_KEY = 'guild_spire_weathervane';

function toLocalX(gx) {
  return +((gx - MID) * VS).toFixed(4);
}
function toLocalY(gy) {
  return +(gy * VS).toFixed(4);
}
function toLocalZ(gz) {
  return +((gz - MID_Z) * VS).toFixed(4);
}

function typedWallFrame(g, face, plane, defaultMat = 'ashlar') {
  const wf = wallFrame(g, face, plane);
  return (u0, v0, d0, u1, v1, d1, color, key = defaultMat) => wf(u0, v0, d0, u1, v1, d1, color, key);
}

function measureOccupiedVoxelBounds(g) {
  let minX = g.dimX;
  let minY = g.dimY;
  let minZ = g.dimZ;
  let maxX = -1;
  let maxY = -1;
  let maxZ = -1;
  for (let y = 0; y < g.dimY; y += 1) {
    for (let z = 0; z < g.dimZ; z += 1) {
      for (let x = 0; x < g.dimX; x += 1) {
        if (g.isSolid(x, y, z)) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
          if (z < minZ) minZ = z;
          if (z > maxZ) maxZ = z;
        }
      }
    }
  }
  return { minX, minY, minZ, maxX, maxY, maxZ };
}

function buildKineticChildNode(name, subGrid, pivotVox, pivotWorld, lodLevel) {
  const occ = measureOccupiedVoxelBounds(subGrid);
  const subHandle = buildCraftAssetHandle(name, subGrid, {
    lodLevel,
    pivotOrigin: 'feet_bottom_center',
    heightGroundShade: 0.04,
  });
  const shiftX = ((occ.minX + occ.maxX + 1) * 0.5 - (pivotVox.x + 0.5)) * VS;
  const shiftY = (occ.minY - pivotVox.y) * VS;
  const shiftZ = ((occ.minZ + occ.maxZ + 1) * 0.5 - (pivotVox.z + 0.5)) * VS;
  const bufs = (subHandle.object3D?.buffers ?? []).map((b) => {
    const pos = b?.positions;
    if (pos) {
      for (let i = 0; i < pos.length; i += 3) {
        pos[i] += shiftX;
        pos[i + 1] += shiftY;
        pos[i + 2] += shiftZ;
      }
    }
    b.name = b.materialKey || name;
    return b;
  });
  const localBounds = {
    min: {
      x: +(subHandle.bounds.min.x + shiftX).toFixed(4),
      y: +(subHandle.bounds.min.y + shiftY).toFixed(4),
      z: +(subHandle.bounds.min.z + shiftZ).toFixed(4),
    },
    max: {
      x: +(subHandle.bounds.max.x + shiftX).toFixed(4),
      y: +(subHandle.bounds.max.y + shiftY).toFixed(4),
      z: +(subHandle.bounds.max.z + shiftZ).toFixed(4),
    },
  };
  return {
    node: {
      isObject3D: true,
      isGroup: true,
      type: 'Group',
      name,
      position: Object.freeze({ x: pivotWorld[0], y: pivotWorld[1], z: pivotWorld[2] }),
      pivot: Object.freeze([...pivotWorld]),
      rotation: Object.freeze([0, 0, 0]),
      buffers: bufs,
      bounds: localBounds,
      children: subHandle.object3D?.children ?? [],
      stats: subHandle.stats,
      userData: { kineticNode: name },
    },
    localBounds,
    stats: subHandle.stats,
  };
}

function mergeBounds(baseBounds, childLocalBounds, pivotWorld) {
  return {
    min: {
      x: +Math.min(baseBounds.min.x, pivotWorld[0] + childLocalBounds.min.x).toFixed(4),
      y: +Math.min(baseBounds.min.y, pivotWorld[1] + childLocalBounds.min.y).toFixed(4),
      z: +Math.min(baseBounds.min.z, pivotWorld[2] + childLocalBounds.min.z).toFixed(4),
    },
    max: {
      x: +Math.max(baseBounds.max.x, pivotWorld[0] + childLocalBounds.max.x).toFixed(4),
      y: +Math.max(baseBounds.max.y, pivotWorld[1] + childLocalBounds.max.y).toFixed(4),
      z: +Math.max(baseBounds.max.z, pivotWorld[2] + childLocalBounds.max.z).toFixed(4),
    },
  };
}

const GUILD_HEARTH_SPEC = Object.freeze({
  id: 'guild_hall_grand_hearth',
  roomId: 'guild_bounty_hall',
  kind: 'civic_guildhall_hearth',
  firebox: Object.freeze({
    x: toLocalX(37),
    y: toLocalY(6),
    z: toLocalZ(45),
    minX: toLocalX(CHIM_X0 + 2),
    maxX: toLocalX(CHIM_X1 - 2),
    minY: toLocalY(1),
    maxY: toLocalY(21),
    minZ: toLocalZ(CHIM_Z0 + 3),
    maxZ: toLocalZ(CHIM_Z1 + 2),
  }),
  flue: Object.freeze({
    continuousHollow: true,
    minX: toLocalX(FLUE_X0),
    maxX: toLocalX(FLUE_X1),
    minZ: toLocalZ(FLUE_Z0),
    maxZ: toLocalZ(FLUE_Z1),
    bottomY: toLocalY(13),
    topY: toLocalY(CHIM_TOP + 2),
  }),
  chimneyCapY: toLocalY(CHIM_TOP),
});

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 12.875,
  depthM: 9.875,
  storeyHeightsM: Object.freeze([3.1875, 3.1875, 3.25]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 2.4375,
  joinEdges: Object.freeze([
    Object.freeze({
      side: 'front',
      kind: 'street_primary',
      planeCoordM: toLocalZ(GH_Z1),
      normal: Object.freeze([0, 0, 1]),
      spanM: 12.0,
      flushFace: false,
      cornerType: 'portico_civic_guildhall',
    }),
    Object.freeze({
      side: 'rear',
      kind: 'alley_service',
      planeCoordM: toLocalZ(GH_Z0),
      normal: Object.freeze([0, 0, -1]),
      spanM: 12.0,
      flushFace: false,
      cornerType: 'courtyard_service_portal',
    }),
    Object.freeze({
      side: 'left',
      kind: 'freestanding_side',
      planeCoordM: toLocalX(GH_X0),
      normal: Object.freeze([-1, 0, 0]),
      spanM: 8.0,
      flushFace: false,
      cornerType: 'stepped_buttress_gable',
    }),
    Object.freeze({
      side: 'right',
      kind: 'freestanding_side',
      planeCoordM: toLocalX(GH_X1),
      normal: Object.freeze([1, 0, 0]),
      spanM: 8.0,
      flushFace: false,
      cornerType: 'stepped_buttress_gable',
    }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'socket_guild_grand_south',
      portId: 'door_guild_grand_south',
      role: 'primary_guild_portal',
      at: Object.freeze([toLocalX(MID), 0.0, toLocalZ(GH_Z1)]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: +(DOOR_W * VS).toFixed(4),
      clearHeightM: +(DOOR_H * VS).toFixed(4),
      thresholdY: 0.0,
    }),
    Object.freeze({
      socketId: 'socket_guild_rear_courtyard',
      portId: null,
      role: 'rear_service_portal',
      at: Object.freeze([toLocalX(MID), 0.0, toLocalZ(GH_Z0)]),
      normal: Object.freeze([0, 0, -1]),
      clearWidthM: +(DOOR_W * VS).toFixed(4),
      clearHeightM: +(42 * VS).toFixed(4),
      thresholdY: 0.0,
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze({
      id: 'plinth_guild_hq_main',
      minX: toLocalX(19),
      maxX: toLocalX(224),
      minZ: toLocalZ(22),
      maxZ: toLocalZ(176),
      baseY: 0.0,
      topY: 0.0625,
      profile: 'buttressed_ashlar_guild_plinth',
    }),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({
      zone: 'ground_plinth_sockle',
      coordMode: 'wall_triplanar',
      facadeKitId: 'facade_ashlar_plinth_damp_moss',
      semanticMaterial: 'stone',
      yRangeM: Object.freeze([0.0, 0.5625]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'ground_bounty_hall_ashlar',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_ashlar_dressed_limestone',
      semanticMaterial: 'ashlar',
      yRangeM: Object.freeze([0.5625, 3.1875]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'upper_half_timber_guildhall',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_half_timber_lime_plaster',
      semanticMaterial: 'plaster',
      yRangeM: Object.freeze([3.1875, 9.625]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'steep_slate_gable_roof',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_slate_roof_shingles_layered',
      semanticMaterial: 'tile',
      yRangeM: Object.freeze([9.625, 12.25]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({
      id: 'fix_guild_portico_crest_sign',
      kind: 'sign_bracket',
      at: Object.freeze([toLocalX(MID), toLocalY(DOOR_H + 3), toLocalZ(GH_Z1 + 11)]),
      normal: Object.freeze([0, 0, 1]),
      clearanceM: 2.3125,
    }),
    Object.freeze({
      id: 'fix_guild_outdoor_bounty_kiosk',
      kind: 'notice_board',
      at: Object.freeze([toLocalX(83), toLocalY(24), toLocalZ(GH_Z1 + 5)]),
      normal: Object.freeze([0, 0, 1]),
      clearanceM: 2.4375,
    }),
    Object.freeze({
      id: 'fix_guild_portico_sconce_west',
      kind: 'lantern',
      at: Object.freeze([toLocalX(96), toLocalY(32), toLocalZ(GH_Z1 + 18)]),
      normal: Object.freeze([0, 0, 1]),
      clearanceM: 1.875,
    }),
    Object.freeze({
      id: 'fix_guild_portico_sconce_east',
      kind: 'lantern',
      at: Object.freeze([toLocalX(147), toLocalY(32), toLocalZ(GH_Z1 + 18)]),
      normal: Object.freeze([0, 0, 1]),
      clearanceM: 1.875,
    }),
    Object.freeze({
      id: 'fix_guild_rear_portal_lantern',
      kind: 'lantern',
      at: Object.freeze([toLocalX(MID - 24), toLocalY(34), toLocalZ(GH_Z0 - 4)]),
      normal: Object.freeze([0, 0, -1]),
      clearanceM: 2.0,
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '冒险者公会总部大楼',
  nameZh: '冒险者公会总部大楼',
  nameEn: 'Adventurer Guild Grand Headquarters',
  buildingRole: 'adventurer_guild_headquarters',
  category: 'civic_landmark',
  compactStructure: true,
  tier: 3,
  voxelSizeMeters: VS,
  grade: GRADE,
  stories: 3,
  storyHeightsMeters: Object.freeze([3.2, 3.2, 3.2]),
  doorClearWidthM: 2.4,
  doorClearHeightM: 2.8,
  footprintMeters: Object.freeze({ width: 12.0, depth: 8.8 }),
  frontageSpec,
  palette: Object.freeze({
    stoneDark: 0x62605b,
    stoneMid: 0x827f77,
    limestoneTrim: 0xbcb5a3,
    plasterCream: 0xe4d9c3,
    oakDark: 0x4b3322,
    oakPlank: 0x7c573a,
    slateRoof: 0x3b4d63,
    slateTrim: 0x2c3a4c,
    ironDark: 0x2e3239,
    goldCrest: 0xd8a93e,
    parchment: 0xe8dcc2,
    bannerRoyal: 0x284b7a,
    bannerCrimson: 0x942b28,
    bannerGold: 0xd49c32,
    lanternGlow: 0xffb84d,
    emberGlow: 0xff7024,
  }),
});

export const facadePlan = Object.freeze({
  style: 'civic_ashlar_and_half_timbered_adventurer_guildhall',
  primaryEntrance: 'south',
  secondaryEntrance: 'north',
  facades: Object.freeze({
    south: Object.freeze({
      features: Object.freeze([
        'columned_grand_south_portico_with_swaying_guild_crest_sign_and_crossed_swords_gable',
        'rusticated_1f_ashlar_plinth_outdoor_bounty_kiosk_lantern_bollards_and_striped_awnings',
        'half_timbered_2f_and_3f_cream_plaster_bays_with_diagonal_braces_3f_oriel_balcony_and_banners',
        'steep_slate_blue_roof_with_twin_gabled_dormers_glowing_cupola_and_gilded_weathervane',
      ]),
    }),
    north: Object.freeze({
      features: Object.freeze([
        'rear_courtyard_arch_portal_with_slate_canopy_and_nw_hearth_chimney_pots',
        'symmetric_half_timbered_archive_and_gallery_windows_with_shutters',
        'heraldic_gold_and_royal_guild_banners_and_expedition_crates',
      ]),
    }),
    west: Object.freeze({
      features: Object.freeze([
        'stepped_stone_buttresses_firewood_shelter_and_nw_chimney_stack',
        'tall_half_timbered_gable_wall_with_recessed_shuttered_windows_and_attic_oculus',
        'crimson_heraldic_guild_banner_and_iron_downspouts',
      ]),
    }),
    east: Object.freeze({
      features: Object.freeze([
        'stepped_stone_buttresses_hitching_rail_and_supply_barrels',
        'tall_half_timbered_gable_wall_with_three_story_windows_and_attic_oculus',
        'royal_blue_heraldic_guild_banner_and_iron_downspouts',
      ]),
    }),
  }),
});

export const interiorMeta = Object.freeze({
  assetId: entryId,
  interiorMode: 'procedural',
  interiorRoomType: 'adventurer_guild_headquarters',
  walkable: true,
  stories: 3,
  floors: Object.freeze([0, 3.2, 6.4]),
  storyHeightsMeters: Object.freeze([3.2, 3.2, 3.2]),
  facilities: Object.freeze({
    hearths: Object.freeze([GUILD_HEARTH_SPEC]),
  }),
  doorClearanceMeters: Object.freeze({
    width: +(DOOR_W * VS).toFixed(4),
    height: +(DOOR_H * VS).toFixed(4),
  }),
  doorBaseY: GRADE,
  door: Object.freeze({
    cellX: MID,
    cellY: GRADE + 1,
    cellZ: GH_Z1,
    widthCells: DOOR_W,
    heightCells: DOOR_H,
  }),
  plan: Object.freeze({
    a: GH_X0,
    b: GH_X1,
    c: GH_Z0,
    d: GH_Z1,
    mid: MID,
    grade: GRADE,
    plate: EAVES,
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'guild_bounty_hall',
      name: '一层悬赏大厅与柜台挑空区',
      floor: 1,
      floorYMeters: 0,
      boundsVoxels: Object.freeze({ x0: GH_X0 + 5, x1: GH_X1 - 5, y0: 1, y1: FLOOR2 - 1, z0: GH_Z0 + 5, z1: GH_Z1 - 5 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'guild_archive_strategy_floor',
      name: '二层公会档案与战术议事层',
      floor: 2,
      floorYMeters: 3.2,
      boundsVoxels: Object.freeze({ x0: GH_X0 + 5, x1: GH_X1 - 5, y0: FLOOR2 + 1, y1: FLOOR3 - 1, z0: GH_Z0 + 5, z1: GH_Z1 - 5 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'guildmaster_attic_gallery',
      name: '三层阁楼会督室与观景回廊',
      floor: 3,
      floorYMeters: 6.4,
      boundsVoxels: Object.freeze({ x0: GH_X0 + 5, x1: GH_X1 - 5, y0: FLOOR3 + 1, y1: EAVES - 1, z0: GH_Z0 + 5, z1: GH_Z1 - 5 }),
      walkable: true,
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'east_bounty_to_council_stair',
      fromFloor: 1,
      toFloor: 2,
      boundsVoxels: Object.freeze({ x0: ST1_X0, x1: ST1_X1, y0: GRADE + 1, y1: FLOOR2, z0: ST1_Z_START - 50, z1: ST1_Z_START }),
      direction: 'north',
    }),
    Object.freeze({
      id: 'west_council_to_guildmaster_stair',
      fromFloor: 2,
      toFloor: 3,
      boundsVoxels: Object.freeze({ x0: ST2_X0, x1: ST2_X1, y0: FLOOR2 + 1, y1: FLOOR3, z0: ST2_Z_START - 50, z1: ST2_Z_START }),
      direction: 'north',
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'guild_grand_south_portal',
      face: 'south',
      floor: 1,
      clearWidthMeters: +(DOOR_W * VS).toFixed(4),
      clearHeightMeters: +(DOOR_H * VS).toFixed(4),
      boundsVoxels: Object.freeze({ x0: MID - 19, x1: MID + 19, y0: 1, y1: DOOR_H, z0: GH_Z1 - 5, z1: GH_Z1 + 5 }),
    }),
  ]),
  flueChannels: Object.freeze([
    Object.freeze({
      id: 'guild_grand_hearth_flue',
      hearthBoundsVoxels: Object.freeze({ x0: CHIM_X0 + 2, x1: CHIM_X1 - 2, y0: 1, y1: 21, z0: CHIM_Z0 + 3, z1: CHIM_Z1 + 2 }),
      boundsVoxels: Object.freeze({ x0: FLUE_X0, x1: FLUE_X1, y0: 13, y1: CHIM_TOP + 2, z0: FLUE_Z0, z1: FLUE_Z1 }),
      hollow: true,
      hearthFloors: Object.freeze([0]),
    }),
  ]),
});

const CREST_SIGN_PIVOT = Object.freeze([toLocalX(MID), toLocalY(DOOR_H + 3), toLocalZ(GH_Z1 + 11)]);
const SPIRE_VANE_PIVOT = Object.freeze([toLocalX(MID), toLocalY(SPIRE_TOP - 3), toLocalZ(MID_Z)]);

export const kineticParts = Object.freeze([
  Object.freeze({
    node: CREST_SIGN_KEY,
    kind: 'guild_portico_crest_sign',
    mode: 'oscillate',
    axis: Object.freeze([1, 0, 0]),
    pivot: CREST_SIGN_PIVOT,
    amplitude: 0.16,
    periodSec: 4.5,
    phase: 0.3,
  }),
  Object.freeze({
    node: SPIRE_VANE_KEY,
    kind: 'guild_spire_weathervane',
    mode: 'oscillate',
    axis: Object.freeze([0, 1, 0]),
    pivot: SPIRE_VANE_PIVOT,
    amplitude: 0.85,
    periodSec: 8.6,
    phase: 1.0,
  }),
]);

export const furnishingMeta = Object.freeze({
  buildingRole: 'adventurer_guild_headquarters',
  storageProfile: Object.freeze({
    kind: 'guild_treasury_vault',
    slots: 24,
  }),
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'socket_guild_grand_south',
      role: 'entrance',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(GH_Z1 + 22) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(GH_Z1 + 6) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(GH_Z1 - 10) }) }),
    }),
    Object.freeze({
      id: 'socket_quest_reception',
      role: 'counter',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(S(60)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(S(54)) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(S(64)) }) }),
    }),
    Object.freeze({
      id: 'socket_bounty_notice_board',
      role: 'text',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(S(44)), y: 0, z: toLocalZ(S(34)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(S(44)), y: 0, z: toLocalZ(S(28)) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(S(44)), y: 0, z: toLocalZ(S(38)) }) }),
    }),
    Object.freeze({
      id: 'socket_guild_treasury_vault',
      role: 'storage',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(S(100)), y: 6.4, z: toLocalZ(S(48)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(S(100)), y: 6.4, z: toLocalZ(S(43)) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(S(100)), y: 6.4, z: toLocalZ(S(52)) }) }),
    }),
    Object.freeze({
      id: 'socket_guild_portico_crest_sign',
      role: 'control',
      part: CREST_SIGN_KEY,
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(GH_Z1 + 19) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(GH_Z1 + 13) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(GH_Z1 + 22) }) }),
    }),
    Object.freeze({
      id: 'socket_guild_spire_weathervane',
      role: 'control',
      part: SPIRE_VANE_KEY,
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 6.4, z: toLocalZ(MID_Z + 19) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 6.4, z: toLocalZ(MID_Z + 13) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 6.4, z: toLocalZ(MID_Z + 26) }) }),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'door_guild_grand_south',
      kind: 'door',
      socket: 'socket_guild_grand_south',
      at: Object.freeze([toLocalX(MID), 0, toLocalZ(GH_Z1)]),
    }),
    Object.freeze({
      id: 'counter_quest_reception',
      kind: 'counter',
      socket: 'socket_quest_reception',
      at: Object.freeze([toLocalX(MID), 1.0, toLocalZ(S(52))]),
    }),
    Object.freeze({
      id: 'text_bounty_notice_board',
      kind: 'text',
      socket: 'socket_bounty_notice_board',
      at: Object.freeze([toLocalX(S(44)), 1.6, toLocalZ(S(26))]),
    }),
    Object.freeze({
      id: 'storage_guild_treasury_vault',
      kind: 'storage',
      slots: 24,
      accepts: Object.freeze(['coin', 'document', 'gear', 'relic']),
      socket: 'socket_guild_treasury_vault',
      at: Object.freeze([toLocalX(S(100)), 6.8, toLocalZ(S(38))]),
    }),
    Object.freeze({
      id: 'control_guild_portico_crest_sign',
      kind: 'control',
      node: CREST_SIGN_KEY,
      socket: 'socket_guild_portico_crest_sign',
      at: Object.freeze([toLocalX(MID), 2.7, toLocalZ(GH_Z1 + 11)]),
    }),
    Object.freeze({
      id: 'control_guild_spire_weathervane',
      kind: 'control',
      node: SPIRE_VANE_KEY,
      socket: 'socket_guild_spire_weathervane',
      at: Object.freeze([toLocalX(MID), 13.2, toLocalZ(MID_Z)]),
    }),
  ]),
});

export const moduleMeta = Object.freeze({
  entryId,
  nameZh: spec.nameZh,
  nameEn: spec.nameEn,
  voxelSizeMeters: VS,
  stories: 3,
  facadePlan,
  interiorMeta,
  furnishingMeta,
  kineticParts,
  atomicSpec,
  frontageSpec,
});

function stampDiagonalTimber(wf, u0, v0, u1, v1, col) {
  const steps = Math.max(Math.abs(u1 - u0), Math.abs(v1 - v0), 1);
  for (let i = 0; i <= steps; i += 2) {
    const t = i / steps;
    const u = Math.round(u0 + (u1 - u0) * t);
    const v = Math.round(v0 + (v1 - v0) * t);
    wf(u - 1, v - 1, 0, u + 1, v + 1, 2, col, 'timber');
  }
}

function stampOakBarrel(g, cx, baseY, cz, oakCol, ironCol) {
  g.box(cx - 4, baseY, cz - 4, cx + 4, baseY + 12, cz + 4, oakCol, 'timber');
  g.box(cx - 5, baseY + 2, cz - 4, cx + 5, baseY + 10, cz + 4, oakCol, 'timber');
  g.box(cx - 4, baseY + 2, cz - 5, cx + 4, baseY + 10, cz + 5, oakCol, 'timber');
  g.box(cx - 5, baseY + 3, cz - 5, cx + 5, baseY + 4, cz + 5, ironCol, 'iron');
  g.box(cx - 5, baseY + 8, cz - 5, cx + 5, baseY + 9, cz + 5, ironCol, 'iron');
}

function stampCrate(g, x0, y0, z0, x1, y1, z1, plankCol, frameCol, ironCol) {
  g.box(x0, y0, z0, x1, y1, z1, plankCol, 'timber');
  g.box(x0, y0, z0, x1, y0 + 1, z1, frameCol, 'timber');
  g.box(x0, y1 - 1, z0, x1, y1, z1, frameCol, 'timber');
  g.box(x0, y0, z0, x0 + 1, y1, z0 + 1, ironCol, 'iron');
  g.box(x1 - 1, y0, z0, x1, y1, z0 + 1, ironCol, 'iron');
  g.box(x0, y0, z1 - 1, x0 + 1, y1, z1, ironCol, 'iron');
  g.box(x1 - 1, y0, z1 - 1, x1, y1, z1, ironCol, 'iron');
}

function stampDownspout(g, gx, gz, y0, y1, ironCol, brassCol, stoneCol) {
  g.box(gx - 2, y0, gz - 2, gx + 2, y0 + 2, gz + 2, stoneCol, 'stone');
  g.box(gx, y0 + 3, gz, gx + 1, y1, gz + 1, ironCol, 'iron');
  for (let cy = y0 + 14; cy < y1 - 6; cy += 22) {
    g.box(gx - 1, cy, gz - 1, gx + 2, cy + 1, gz + 2, brassCol, 'brass');
  }
  g.box(gx - 2, y1 - 4, gz - 2, gx + 3, y1, gz + 3, ironCol, 'iron');
}

function buildCrestSignGrid(pIron, pGold, pOakDark, pRoyal) {
  const sg = new VoxelCraftGrid(20, 18, 10, { voxelSizeMeters: VS });
  // Pivot at (10, 14, 5): wrought-iron suspension links + gilded guild crest shield
  sg.box(6, 10, 4, 7, 15, 5, pIron, 'iron');
  sg.box(13, 10, 4, 14, 15, 5, pIron, 'iron');
  sg.box(5, 9, 4, 15, 11, 5, pIron, 'iron');
  sg.box(3, 2, 4, 17, 10, 6, pOakDark, 'timber');
  sg.box(4, 1, 3, 16, 10, 7, pGold, 'brass');
  sg.box(6, 3, 3, 14, 8, 7, pRoyal, 'glaze');
  // Crossed-sword gold center inlay
  sg.box(9, 2, 2, 11, 9, 8, pGold, 'brass');
  sg.box(7, 5, 2, 13, 6, 8, pGold, 'brass');
  return { grid: sg, pivotVox: { x: 10, y: 14, z: 5 } };
}

function buildWeathervaneGrid(pIron, pGold) {
  const vg = new VoxelCraftGrid(28, 14, 8, { voxelSizeMeters: VS });
  // Pivot at (14, 4, 4): vertical spindle + compass sword arrow + fletched tail
  vg.box(13, 1, 3, 14, 11, 4, pIron, 'iron');
  vg.box(2, 4, 3, 25, 6, 4, pIron, 'iron');
  vg.box(20, 3, 3, 25, 7, 4, pGold, 'brass');
  vg.box(24, 4, 3, 27, 6, 4, pGold, 'brass');
  vg.box(2, 2, 3, 7, 8, 4, pGold, 'brass');
  vg.box(12, 9, 3, 15, 12, 4, pGold, 'brass');
  return { grid: vg, pivotVox: { x: 14, y: 4, z: 4 } };
}

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const lodLevel = ctx?.lodLevel ?? ctx?.lod ?? 0;
  const isFar = lodLevel >= 1;
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });
  const P = spec.palette;

  // Orthogonal face-tangent painters (Skill 24 §4.3)
  const pStoneXZ = paint('ashlar', P.stoneDark, { plane: 'xz', blockW: 16, blockD: 12, variance: 0.08 });
  const pStoneDarkXY = paint('ashlar', P.stoneDark, { plane: 'xy', courseH: 8, blockW: 18, variance: 0.08 });
  const pStoneDarkZY = paint('ashlar', P.stoneDark, { plane: 'zy', courseH: 8, blockW: 18, variance: 0.08 });
  const pStoneMidXY = paint('ashlar', P.stoneMid, { plane: 'xy', courseH: 8, blockW: 20, variance: 0.08 });
  const pStoneMidZY = paint('ashlar', P.stoneMid, { plane: 'zy', courseH: 8, blockW: 20, variance: 0.08 });
  const pLimestone = paint('ashlar', P.limestoneTrim, { plane: 'xy', courseH: 8, blockW: 16, variance: 0.06 });
  const pPlasterXY = paint('plaster', P.plasterCream, { plane: 'xy', variance: 0.065 });
  const pPlasterZY = paint('plaster', P.plasterCream, { plane: 'zy', variance: 0.065 });
  const pPlasterShadow = paint('plaster', shadeColorHex(P.plasterCream, 0.9), { plane: 'xy', variance: 0.05 });
  const pOakDark = paint('timber', P.oakDark, { plane: 'xy', plankW: 10, plankLen: 48, variance: 0.07 });
  const pOakPlank = paint('timber', P.oakPlank, { plane: 'xz', plankW: 12, plankLen: 56, variance: 0.07 });
  const pOakTread = paint('timber', shadeColorHex(P.oakPlank, 0.96), { plane: 'xz', plankW: 10, plankLen: 48, variance: 0.06 });
  const pRafterEnd = paint('endgrain', 0x674730);
  const pSlateRoof = paint('tile', P.slateRoof, { plane: 'xz', courseH: 8, blockW: 16, variance: 0.075 });
  const pSlateTrim = paint('tile', P.slateTrim);
  const pCopper = paint('metal', 0x4d7e6c);
  const pIron = paint('metal', P.ironDark);
  const pGold = paint('metal', P.goldCrest);
  const pParchment = paint('plaster', P.parchment);
  const pRoyal = paint('silk', P.bannerRoyal);
  const pShutter = paint('timber', 0x26436a, { plane: 'xy', plankW: 4, variance: 0.06 });
  const pAwningGold = paint('silk', P.bannerGold);
  const pTerracotta = paint('tile', 0xa6543d);
  const pHerb = paint('fur', 0x4a763a);
  const lanternGlow = P.lanternGlow;
  const emberGlow = P.emberGlow;

  const wallT = 4;

  // =========================================================================
  // 1. GROUNDED ASHLAR PLINTH (y = 0) & 1F STONE BOUNTY HALL WALLS
  // =========================================================================
  g.box(19, GRADE, 22, 224, GRADE, 176, pStoneXZ, 'stone');
  g.box(GH_X0 + 3, GRADE, GH_Z0 + 3, GH_X1 - 3, GRADE, GH_Z1 - 3, pStoneMidXY, 'ashlar');
  // Dressed South entrance threshold steps
  g.box(MID - 24, GRADE, GH_Z1 + 1, MID + 24, GRADE + 1, GH_Z1 + 15, pLimestone, 'ashlar');

  const wall1FXY = (x, y, z) => (y <= 8 ? pStoneDarkXY(x, y, z) : pStoneMidXY(x, y, z));
  const wall1FZY = (x, y, z) => (y <= 8 ? pStoneDarkZY(x, y, z) : pStoneMidZY(x, y, z));
  g.box(GH_X0, 1, GH_Z0, GH_X1, FLOOR2, GH_Z0 + wallT - 1, wall1FXY, 'ashlar'); // North
  g.box(GH_X0, 1, GH_Z1 - wallT + 1, GH_X1, FLOOR2, GH_Z1, wall1FXY, 'ashlar'); // South
  g.box(GH_X0, 1, GH_Z0, GH_X0 + wallT - 1, FLOOR2, GH_Z1, wall1FZY, 'ashlar'); // West
  g.box(GH_X1 - wallT + 1, 1, GH_Z0, GH_X1, FLOOR2, GH_Z1, wall1FZY, 'ashlar'); // East

  // Stepped Corner Buttresses, Alternating Quoins & Molded Limestone Belt Course
  for (const [bx0, bx1] of [[GH_X0 - 5, GH_X0 + 5], [GH_X1 - 5, GH_X1 + 5]]) {
    for (const [bz0, bz1] of [[GH_Z0 - 5, GH_Z0 + 5], [GH_Z1 - 5, GH_Z1 + 5]]) {
      g.box(bx0, 1, bz0, bx1, 29, bz1, pStoneDarkXY, 'stone');
      g.box(bx0 + 2, 30, bz0 + 2, bx1 - 2, FLOOR2, bz1 - 2, pStoneDarkXY, 'ashlar');
      if (!isFar) {
        g.box(bx0 - 1, 28, bz0 - 1, bx1 + 1, 29, bz1 + 1, pLimestone, 'ashlar');
        g.box(bx0 + 1, 47, bz0 + 1, bx1 - 1, 48, bz1 - 1, pLimestone, 'ashlar');
      }
    }
  }
  g.box(GH_X0 - 2, FLOOR2 - 2, GH_Z0 - 2, GH_X1 + 2, FLOOR2, GH_Z0 + wallT - 1, pLimestone, 'ashlar');
  g.box(GH_X0 - 2, FLOOR2 - 2, GH_Z1 - wallT + 1, GH_X1 + 2, FLOOR2, GH_Z1 + 2, pLimestone, 'ashlar');
  g.box(GH_X0 - 2, FLOOR2 - 2, GH_Z0 - 2, GH_X0 + wallT - 1, FLOOR2, GH_Z1 + 2, pLimestone, 'ashlar');
  g.box(GH_X1 - wallT + 1, FLOOR2 - 2, GH_Z0 - 2, GH_X1 + 2, FLOOR2, GH_Z1 + 2, pLimestone, 'ashlar');

  // =========================================================================
  // 2. 2F & 3F HALF-TIMBERED CREAM PLASTER, DIAGONAL BRACES & CORBELS
  // =========================================================================
  const upperPlasterXY = (x, y, z) => (
    (y >= FLOOR3 - 5 && y < FLOOR3) || y >= EAVES - 6 ? pPlasterShadow(x, y, z) : pPlasterXY(x, y, z)
  );
  const upperPlasterZY = (x, y, z) => (
    (y >= FLOOR3 - 5 && y < FLOOR3) || y >= EAVES - 6 ? pPlasterShadow(x, y, z) : pPlasterZY(x, y, z)
  );
  g.box(GH_X0, FLOOR2 + 1, GH_Z0, GH_X1, EAVES, GH_Z0 + wallT - 1, upperPlasterXY, 'plaster');
  g.box(GH_X0, FLOOR2 + 1, GH_Z1 - wallT + 1, GH_X1, EAVES, GH_Z1, upperPlasterXY, 'plaster');
  g.box(GH_X0, FLOOR2 + 1, GH_Z0, GH_X0 + wallT - 1, EAVES, GH_Z1, upperPlasterZY, 'plaster');
  g.box(GH_X1 - wallT + 1, FLOOR2 + 1, GH_Z0, GH_X1, EAVES, GH_Z1, upperPlasterZY, 'plaster');

  // Half-timber dark oak vertical posts & horizontal floor/eave beams + jetty corbels
  const postsX = [GH_X0, S(44), S(62), S(90), S(108), GH_X1 - 3];
  for (const px of postsX) {
    g.box(px, FLOOR2 + 1, GH_Z0 - 2, px + 3, EAVES, GH_Z0 + 1, pOakDark, 'timber');
    g.box(px, FLOOR2 + 1, GH_Z1 - 1, px + 3, EAVES, GH_Z1 + 2, pOakDark, 'timber');
    if (!isFar) {
      g.box(px, FLOOR3 - 6, GH_Z1 + 1, px + 3, FLOOR3, GH_Z1 + 4, pOakDark, 'timber');
      g.box(px, FLOOR3 - 6, GH_Z0 - 4, px + 3, FLOOR3, GH_Z0 - 1, pOakDark, 'timber');
    }
  }
  const postsZ = [GH_Z0, S(46), S(74), GH_Z1 - 3];
  for (const pz of postsZ) {
    g.box(GH_X0 - 2, FLOOR2 + 1, pz, GH_X0 + 1, EAVES, pz + 3, pOakDark, 'timber');
    g.box(GH_X1 - 1, FLOOR2 + 1, pz, GH_X1 + 2, EAVES, pz + 3, pOakDark, 'timber');
    if (!isFar) {
      g.box(GH_X0 - 4, FLOOR3 - 6, pz, GH_X0 - 1, FLOOR3, pz + 3, pOakDark, 'timber');
      g.box(GH_X1 + 1, FLOOR3 - 6, pz, GH_X1 + 4, FLOOR3, pz + 3, pOakDark, 'timber');
    }
  }
  for (const by of [FLOOR2 + 1, FLOOR3, EAVES - 3]) {
    g.box(GH_X0 - 2, by, GH_Z0 - 2, GH_X1 + 2, by + 3, GH_Z0 + 1, pOakDark, 'timber');
    g.box(GH_X0 - 2, by, GH_Z1 - 1, GH_X1 + 2, by + 3, GH_Z1 + 2, pOakDark, 'timber');
    g.box(GH_X0 - 2, by, GH_Z0 - 2, GH_X0 + 1, by + 3, GH_Z1 + 2, pOakDark, 'timber');
    g.box(GH_X1 - 1, by, GH_Z0 - 2, GH_X1 + 2, by + 3, GH_Z1 + 2, pOakDark, 'timber');
  }
  // Carved timber horizontal sill rails across 2F & 3F
  for (const ry of [FLOOR2 + 13, FLOOR3 + 13]) {
    g.box(GH_X0, ry, GH_Z1, GH_X1, ry + 1, GH_Z1 + 1, pOakDark, 'timber');
    g.box(GH_X0, ry, GH_Z0 - 1, GH_X1, ry + 1, GH_Z0, pOakDark, 'timber');
    g.box(GH_X0 - 1, ry, GH_Z0, GH_X0, ry + 1, GH_Z1, pOakDark, 'timber');
    g.box(GH_X1, ry, GH_Z0, GH_X1 + 1, ry + 1, GH_Z1, pOakDark, 'timber');
  }

  // =========================================================================
  // 2B. ARCHITECTURAL RELIEF (Typed wallFrames -> 0 matte_voxel!)
  // =========================================================================
  const fFront = typedWallFrame(g, 'front', GH_Z1, 'ashlar');
  const fRear = typedWallFrame(g, 'rear', GH_Z0, 'ashlar');
  const fLeft = typedWallFrame(g, 'left', GH_X0, 'ashlar');
  const fRight = typedWallFrame(g, 'right', GH_X1, 'ashlar');

  if (!isFar) {
    // 1F Stone stepped piers framing facade bays
    for (const u of [GH_X0 + 11, GH_X0 + 52, GH_X1 - 52, GH_X1 - 11]) {
      steppedPier(fFront, { center: u, base: 1, spring: FLOOR2 - 3, half: 3, stone: pStoneDarkXY, trim: pLimestone });
      steppedPier(fRear, { center: u, base: 1, spring: FLOOR2 - 3, half: 3, stone: pStoneDarkXY, trim: pLimestone });
    }
    for (const u of [GH_Z0 + 28, GH_Z1 - 28]) {
      steppedPier(fLeft, { center: u, base: 1, spring: FLOOR2 - 3, half: 3, stone: pStoneDarkZY, trim: pLimestone });
      steppedPier(fRight, { center: u, base: 1, spring: FLOOR2 - 3, half: 3, stone: pStoneDarkZY, trim: pLimestone });
    }

    // Authentic Tudor diagonal timber bracing across 2F & 3F plaster panels (all 4 facades!)
    for (const fy of [FLOOR2, FLOOR3]) {
      const yLo = fy + 5;
      const yMid = fy + 14;
      const yHi = fy === FLOOR2 ? FLOOR3 - 3 : EAVES - 5;
      // Front & Rear inner bays X-bracing & corner knee braces
      for (const wf of [fFront, fRear]) {
        stampDiagonalTimber(wf, GH_X0 + 4, yLo, GH_X0 + 18, yMid, pOakDark);
        stampDiagonalTimber(wf, GH_X1 - 4, yLo, GH_X1 - 18, yMid, pOakDark);
        stampDiagonalTimber(wf, S(44) + 3, yLo, S(62) - 1, yMid, pOakDark);
        stampDiagonalTimber(wf, S(62) - 1, yLo, S(44) + 3, yMid, pOakDark);
        stampDiagonalTimber(wf, S(90) + 3, yLo, S(108) - 1, yMid, pOakDark);
        stampDiagonalTimber(wf, S(108) - 1, yLo, S(90) + 3, yMid, pOakDark);
        stampDiagonalTimber(wf, S(44) + 3, yHi, S(54), yHi - 12, pOakDark);
        stampDiagonalTimber(wf, S(108) - 1, yHi, S(98), yHi - 12, pOakDark);
      }
      // Side facades diagonal corner braces flanking central windows
      for (const wf of [fLeft, fRight]) {
        stampDiagonalTimber(wf, GH_Z0 + 4, yLo, S(46) - 2, yHi, pOakDark);
        stampDiagonalTimber(wf, S(46) - 2, yLo, GH_Z0 + 4, yHi, pOakDark);
        stampDiagonalTimber(wf, S(74) + 4, yLo, GH_Z1 - 4, yHi, pOakDark);
        stampDiagonalTimber(wf, GH_Z1 - 4, yLo, S(74) + 4, yHi, pOakDark);
      }
    }

    // Relieving stone arch crowning North Rear Courtyard Portal
    archRing(fRear, {
      center: MID,
      spring: 43,
      radius: 19,
      thickness: 3,
      depth: 2,
      stone: pLimestone,
      joint: pStoneDarkXY,
      key: pGold,
    });

    // Decorative limestone relieving arches crowning 3F central gallery windows
    archRing(fFront, {
      center: MID,
      spring: FLOOR3 + 37,
      radius: 13,
      thickness: 2,
      depth: 2,
      stone: pLimestone,
      joint: pOakDark,
      key: pGold,
    });
    archRing(fRear, {
      center: MID,
      spring: FLOOR3 + 37,
      radius: 13,
      thickness: 2,
      depth: 2,
      stone: pLimestone,
      joint: pOakDark,
      key: pGold,
    });
  }

  // =========================================================================
  // 3. GRAND SOUTH PORTICO, BOUNTY KIOSK, STRIPED AWNINGS & PORTALS
  // =========================================================================
  const doorX0 = MID - Math.floor(DOOR_W / 2); // 103
  const doorX1 = MID + Math.floor(DOOR_W / 2); // 141

  // Projecting South Grand Portico Columns, Lintel & Pitched Slate Gable Canopy
  g.box(93, 1, GH_Z1 + 8, 99, DOOR_H + 5, GH_Z1 + 14, pLimestone, 'ashlar');
  g.box(144, 1, GH_Z1 + 8, 150, DOOR_H + 5, GH_Z1 + 14, pLimestone, 'ashlar');
  if (!isFar) {
    g.box(92, 1, GH_Z1 + 7, 100, 6, GH_Z1 + 15, pStoneDarkXY, 'stone');
    g.box(143, 1, GH_Z1 + 7, 151, 6, GH_Z1 + 15, pStoneDarkXY, 'stone');
    g.box(92, DOOR_H + 2, GH_Z1 + 7, 100, DOOR_H + 5, GH_Z1 + 15, pLimestone, 'ashlar');
    g.box(143, DOOR_H + 2, GH_Z1 + 7, 151, DOOR_H + 5, GH_Z1 + 15, pLimestone, 'ashlar');
  }
  g.box(91, DOOR_H + 3, GH_Z1, 152, DOOR_H + 8, GH_Z1 + 16, pOakDark, 'timber');
  for (let py = 0; py <= 13; py += 1) {
    const inset = py * 2;
    g.box(91 + inset, DOOR_H + 9 + py, GH_Z1, 152 - inset, DOOR_H + 10 + py, GH_Z1 + 16, pSlateRoof, 'tile');
    // Bargeboard oak trim on portico gable face
    g.box(91 + inset, DOOR_H + 9 + py, GH_Z1 + 16, 93 + inset, DOOR_H + 10 + py, GH_Z1 + 17, pOakDark, 'timber');
    g.box(150 - inset, DOOR_H + 9 + py, GH_Z1 + 16, 152 - inset, DOOR_H + 10 + py, GH_Z1 + 17, pOakDark, 'timber');
  }
  // Sculpted Crossed-Swords & Royal-Blue Shield Heraldic Crest on Portico Gable
  g.box(MID - 8, DOOR_H + 9, GH_Z1 + 16, MID + 8, DOOR_H + 19, GH_Z1 + 17, pGold, 'brass');
  g.box(MID - 6, DOOR_H + 11, GH_Z1 + 17, MID + 6, DOOR_H + 17, GH_Z1 + 18, pRoyal, 'glaze');
  g.box(MID - 1, DOOR_H + 10, GH_Z1 + 18, MID + 1, DOOR_H + 18, GH_Z1 + 18, pGold, 'brass');
  g.box(MID - 5, DOOR_H + 13, GH_Z1 + 18, MID + 5, DOOR_H + 15, GH_Z1 + 18, pGold, 'brass');
  g.box(MID - 1, DOOR_H + 22, GH_Z1 + 14, MID + 1, DOOR_H + 27, GH_Z1 + 16, pGold, 'brass');
  // Iron hanger bar for swinging kinetic crest sign
  g.box(MID - 7, DOOR_H + 2, GH_Z1 + 10, MID + 7, DOOR_H + 3, GH_Z1 + 12, pIron, 'iron');

  // Striped Royal-Blue-and-Gold Projecting Awnings over 1F Flanking South Windows (`headroom = 2.4375m` at y=39)
  for (const [ax0, ax1] of [[S(26), S(42)], [S(110), S(126)]]) {
    for (let step = 1; step <= 8; step += 1) {
      const ay = 45 - Math.floor(step * 0.55);
      for (let ax = ax0; ax <= ax1; ax += 1) {
        const stripe = Math.floor((ax - ax0) / 4) % 2 === 0 ? pRoyal : pAwningGold;
        g.box(ax, ay, GH_Z1 + step, ax, ay + 1, GH_Z1 + step, stripe, 'fabric');
      }
    }
    for (let ax = ax0; ax <= ax1; ax += 2) {
      const stripe = Math.floor((ax - ax0) / 4) % 2 === 0 ? pRoyal : pAwningGold;
      g.box(ax, 39, GH_Z1 + 8, ax, 40, GH_Z1 + 8, stripe, 'fabric');
    }
    for (const sx of [ax0 + 1, ax1 - 1]) {
      g.box(sx, 36, GH_Z1 + 1, sx + 1, 41, GH_Z1 + 7, pIron, 'iron');
    }
  }

  // Outdoor Covered Bounty & Quest Notice Kiosk (West of South portico, `x = 76..89`)
  g.box(76, 1, GH_Z1 + 1, 89, 10, GH_Z1 + 5, pStoneDarkXY, 'stone');
  g.box(76, 11, GH_Z1 + 1, 89, 34, GH_Z1 + 3, pOakDark, 'timber');
  g.box(78, 14, GH_Z1 + 3, 87, 31, GH_Z1 + 4, pParchment, 'plaster');
  // Pinned quest flyers in crimson & wax seals
  g.box(79, 24, GH_Z1 + 4, 82, 29, GH_Z1 + 4, 0xf2e7ce, 'plaster');
  g.box(84, 22, GH_Z1 + 4, 86, 28, GH_Z1 + 4, 0xeedbb8, 'plaster');
  g.box(80, 16, GH_Z1 + 4, 85, 20, GH_Z1 + 4, 0xf5ebd2, 'plaster');
  g.box(75, 35, GH_Z1 + 1, 90, 38, GH_Z1 + 7, pSlateRoof, 'tile');

  // East of South Portico: Oak Dispatch Bench & Forged-Iron Weapon-Check Rack (`x = 154..170`)
  g.box(155, 1, GH_Z1 + 2, 157, 7, GH_Z1 + 7, pOakDark, 'timber');
  g.box(168, 1, GH_Z1 + 2, 170, 7, GH_Z1 + 7, pOakDark, 'timber');
  g.box(154, 7, GH_Z1 + 1, 171, 8, GH_Z1 + 8, pOakPlank, 'timber');
  g.box(154, 9, GH_Z1 + 1, 171, 15, GH_Z1 + 2, pOakDark, 'timber');
  // Flanking Entrance Iron Lantern Bollards
  for (const bx of [89, 153]) {
    g.box(bx - 2, 1, GH_Z1 + 14, bx + 2, 5, GH_Z1 + 18, pStoneDarkXY, 'stone');
    g.box(bx - 1, 6, GH_Z1 + 15, bx + 1, 18, GH_Z1 + 17, pIron, 'iron');
    g.box(bx - 2, 19, GH_Z1 + 14, bx + 2, 23, GH_Z1 + 18, lanternGlow, 'emissive_lamp');
    g.box(bx - 2, 24, GH_Z1 + 14, bx + 2, 25, GH_Z1 + 18, pIron, 'iron');
  }

  // True hollowed South Grand Portal & North Rear Courtyard Portal
  g.box(doorX0 - 3, 1, GH_Z1 - 3, doorX0 - 1, DOOR_H + 3, GH_Z1 + 2, pOakDark, 'timber');
  g.box(doorX1 + 1, 1, GH_Z1 - 3, doorX1 + 3, DOOR_H + 3, GH_Z1 + 2, pOakDark, 'timber');
  g.clearBox(doorX0, 1, GH_Z1 - 6, doorX1, DOOR_H, GH_Z1 + 16);

  g.box(doorX0 - 3, 1, GH_Z0 - 2, doorX0 - 1, 43, GH_Z0 + 3, pOakDark, 'timber');
  g.box(doorX1 + 1, 1, GH_Z0 - 2, doorX1 + 3, 43, GH_Z0 + 3, pOakDark, 'timber');
  g.box(doorX0 - 3, 43, GH_Z0 - 2, doorX1 + 3, 46, GH_Z0 + 3, pOakDark, 'timber');
  g.clearBox(doorX0, 1, GH_Z0 - 6, doorX1, 42, GH_Z0 + 6);
  // North Rear Service Canopy Hood + Sconce Lanterns
  for (let step = 0; step < 5; step += 1) {
    g.box(doorX0 - 6, 46 + Math.floor((4 - step) * 0.8), GH_Z0 - 10 + step * 2, doorX1 + 6, 48 + Math.floor((4 - step) * 0.8), GH_Z0 - 8 + step * 2, pSlateRoof, 'tile');
  }
  g.box(doorX0 - 5, 36, GH_Z0 - 8, doorX0 - 3, 45, GH_Z0 - 1, pOakDark, 'timber');
  g.box(doorX1 + 3, 36, GH_Z0 - 8, doorX1 + 5, 45, GH_Z0 - 1, pOakDark, 'timber');
  for (const rlx of [doorX0 - 5, doorX1 + 5]) {
    g.box(rlx - 1, 29, GH_Z0 - 4, rlx + 1, 35, GH_Z0 - 1, pIron, 'iron');
    g.box(rlx - 2, 30, GH_Z0 - 6, rlx + 2, 34, GH_Z0 - 4, lanternGlow, 'emissive_lamp');
  }

  // Portico Entry Sconce Lanterns (emissive_lamp!)
  for (const lx of [96, 147]) {
    g.box(lx - 1, 29, GH_Z1 + 15, lx + 1, 35, GH_Z1 + 17, pIron, 'iron');
    g.box(lx - 2, 30, GH_Z1 + 17, lx + 2, 34, GH_Z1 + 19, lanternGlow, 'emissive_lamp');
  }

  // 3F Central South Projecting Oriel Balcony with Stone Corbels & Wrought-Iron Balustrade
  g.box(MID - 19, FLOOR3 + 1, GH_Z1 + 1, MID + 19, FLOOR3 + 4, GH_Z1 + 9, pLimestone, 'ashlar');
  for (const cx of [MID - 15, MID - 5, MID + 5, MID + 15]) {
    g.box(cx - 1, FLOOR3 - 4, GH_Z1 + 1, cx + 1, FLOOR3, GH_Z1 + 7, pStoneDarkXY, 'ashlar');
  }
  g.box(MID - 18, FLOOR3 + 14, GH_Z1 + 7, MID + 18, FLOOR3 + 15, GH_Z1 + 9, pGold, 'brass');
  g.box(MID - 18, FLOOR3 + 5, GH_Z1 + 7, MID - 17, FLOOR3 + 14, GH_Z1 + 9, pIron, 'iron');
  g.box(MID + 17, FLOOR3 + 5, GH_Z1 + 7, MID + 18, FLOOR3 + 14, GH_Z1 + 9, pIron, 'iron');
  for (let bx = MID - 13; bx <= MID + 13; bx += 5) {
    g.box(bx, FLOOR3 + 5, GH_Z1 + 8, bx, FLOOR3 + 14, GH_Z1 + 8, pIron, 'iron');
  }

  // =========================================================================
  // 4. FLOOR 2 & FLOOR 3 SLABS + CONTINUOUS SYMMETRIC WING OAK STAIRCASES
  // =========================================================================
  g.box(GH_X0 + 2, FLOOR2 - 1, GH_Z0 + 2, GH_X1 - 2, FLOOR2, GH_Z1 - 2, pOakPlank, 'timber');
  g.clearBox(ST1_X0, FLOOR2 - 1, ST1_Z_START - 49, ST1_X1, FLOOR2 + 1, ST1_Z_START + 5);
  for (let s = 0; s < 51; s += 1) {
    const sy = GRADE + 1 + s;
    const sz = ST1_Z_START - s;
    g.box(ST1_X0, GRADE + 1, sz, ST1_X1, sy, sz, pOakDark, 'timber');
    g.box(ST1_X0, sy, sz, ST1_X1, sy, sz, pOakTread, 'timber');
  }
  g.box(ST1_X0 - 3, FLOOR2 + 1, ST1_Z_START - 50, ST1_X0 - 1, FLOOR2 + 14, ST1_Z_START + 5, pOakDark, 'timber');
  g.box(ST1_X0 - 3, FLOOR2 + 1, ST1_Z_START + 6, ST1_X1 + 2, FLOOR2 + 14, ST1_Z_START + 8, pOakDark, 'timber');

  g.box(GH_X0 + 2, FLOOR3 - 1, GH_Z0 + 2, GH_X1 - 2, FLOOR3, GH_Z1 - 2, pOakPlank, 'timber');
  g.clearBox(ST2_X0, FLOOR3 - 1, ST2_Z_START - 49, ST2_X1, FLOOR3 + 1, ST2_Z_START + 5);
  for (let s = 0; s < 51; s += 1) {
    const sy = FLOOR2 + 1 + s;
    const sz = ST2_Z_START - s;
    g.box(ST2_X0, FLOOR2 + 1, sz, ST2_X1, sy, sz, pOakDark, 'timber');
    g.box(ST2_X0, sy, sz, ST2_X1, sy, sz, pOakTread, 'timber');
  }
  g.box(ST2_X1 + 1, FLOOR3 + 1, ST2_Z_START - 50, ST2_X1 + 3, FLOOR3 + 14, ST2_Z_START + 5, pOakDark, 'timber');
  g.box(ST2_X0 - 2, FLOOR3 + 1, ST2_Z_START + 6, ST2_X1 + 3, FLOOR3 + 14, ST2_Z_START + 8, pOakDark, 'timber');

  // =========================================================================
  // 5. STEEP SLATE-BLUE PITCHED ROOF, 4 GABLED DORMERS & GLOWING CUPOLA
  // =========================================================================
  const roofHalfZ = Math.floor((GH_Z1 - GH_Z0) / 2) + 8; // 72
  for (let dz = 0; dz <= roofHalfZ; dz += 1) {
    const ry = EAVES + Math.floor(((roofHalfZ - dz) * (RIDGE - EAVES)) / roofHalfZ);
    g.box(GH_X0 - 6, ry, MID_Z - dz, GH_X1 + 6, ry + 2, MID_Z - dz, pSlateRoof, 'tile');
    g.box(GH_X0 - 6, ry, MID_Z + dz, GH_X1 + 6, ry + 2, MID_Z + dz, pSlateRoof, 'tile');
    // Standing-seam slate ribs every 14 cells
    if (dz % 3 === 0 && dz > 3 && dz < roofHalfZ - 2) {
      for (let rx = GH_X0; rx <= GH_X1; rx += 14) {
        g.box(rx, ry + 3, MID_Z - dz, rx, ry + 3, MID_Z - dz, pSlateTrim, 'tile');
        g.box(rx, ry + 3, MID_Z + dz, rx, ry + 3, MID_Z + dz, pSlateTrim, 'tile');
      }
    }
    if (ry > EAVES + 1 && dz <= roofHalfZ - 8) {
      g.box(GH_X0, EAVES + 1, MID_Z - dz, GH_X0 + wallT - 1, ry, MID_Z - dz, pPlasterZY, 'plaster');
      g.box(GH_X0, EAVES + 1, MID_Z + dz, GH_X0 + wallT - 1, ry, MID_Z + dz, pPlasterZY, 'plaster');
      g.box(GH_X1 - wallT + 1, EAVES + 1, MID_Z - dz, GH_X1, ry, MID_Z - dz, pPlasterZY, 'plaster');
      g.box(GH_X1 - wallT + 1, EAVES + 1, MID_Z + dz, GH_X1, ry, MID_Z + dz, pPlasterZY, 'plaster');
    }
  }
  g.box(GH_X0 - 7, RIDGE + 1, MID_Z - 2, GH_X1 + 7, RIDGE + 4, MID_Z + 2, pSlateTrim, 'tile');
  // Gable end king-post timber & circular glowing attic oculus window on West & East gables
  for (const gx of [GH_X0, GH_X1 - 3]) {
    const outX = gx === GH_X0 ? GH_X0 - 2 : GH_X1 + 1;
    g.box(outX, EAVES + 1, MID_Z - 1, outX + 1, RIDGE - 2, MID_Z + 1, pOakDark, 'timber');
    g.box(outX, EAVES + 12, MID_Z - 24, outX + 1, EAVES + 14, MID_Z + 24, pOakDark, 'timber');
    // Glowing recessed attic oculus window (`MID_Z +- 6`, `EAVES + 16..28`)
    g.box(gx - 1, EAVES + 15, MID_Z - 7, gx + 4, EAVES + 29, MID_Z + 7, pOakDark, 'timber');
    g.clearBox(gx - 1, EAVES + 17, MID_Z - 5, gx + 4, EAVES + 27, MID_Z + 5);
    g.box(gx + 1, EAVES + 17, MID_Z - 4, gx + 2, EAVES + 27, MID_Z + 4, lanternGlow, 'emissive_lamp');
    g.box(gx, EAVES + 17, MID_Z, gx + 3, EAVES + 27, MID_Z, pOakDark, 'timber');
    g.box(gx, EAVES + 22, MID_Z - 5, gx + 3, EAVES + 22, MID_Z + 5, pOakDark, 'timber');
  }

  // Timber eave rafters with endgrain caps along North and South eaves
  if (!isFar) {
    for (let rx = GH_X0 + 2; rx <= GH_X1 - 2; rx += 10) {
      g.box(rx, EAVES - 2, GH_Z0 - 6, rx + 2, EAVES, GH_Z0, pOakDark, 'timber');
      g.box(rx, EAVES - 2, GH_Z0 - 7, rx + 2, EAVES, GH_Z0 - 7, pRafterEnd, 'endgrain');
      g.box(rx, EAVES - 2, GH_Z1, rx + 2, EAVES, GH_Z1 + 6, pOakDark, 'timber');
      g.box(rx, EAVES - 2, GH_Z1 + 7, rx + 2, EAVES, GH_Z1 + 7, pRafterEnd, 'endgrain');
    }
  }

  // Four Pitched Slate Gabled Roof Dormers (2 South + 2 North)
  for (const dx of [66, 178]) {
    // South dormer
    g.box(dx - 9, EAVES + 4, GH_Z1 - 24, dx + 9, EAVES + 22, GH_Z1 - 2, pPlasterXY, 'plaster');
    g.box(dx - 9, EAVES + 4, GH_Z1 - 3, dx - 7, EAVES + 22, GH_Z1 - 1, pOakDark, 'timber');
    g.box(dx + 7, EAVES + 4, GH_Z1 - 3, dx + 9, EAVES + 22, GH_Z1 - 1, pOakDark, 'timber');
    g.clearBox(dx - 5, EAVES + 8, GH_Z1 - 10, dx + 5, EAVES + 19, GH_Z1);
    g.box(dx - 4, EAVES + 9, GH_Z1 - 6, dx + 4, EAVES + 18, GH_Z1 - 5, lanternGlow, 'emissive_lamp');
    g.box(dx, EAVES + 8, GH_Z1 - 4, dx + 1, EAVES + 19, GH_Z1 - 3, pOakDark, 'timber');
    g.box(dx - 5, EAVES + 13, GH_Z1 - 4, dx + 5, EAVES + 14, GH_Z1 - 3, pOakDark, 'timber');
    for (let gy = 0; gy <= 10; gy += 1) {
      const hw = Math.max(0, 11 - gy);
      g.box(dx - hw, EAVES + 22 + gy, GH_Z1 - 28, dx + hw, EAVES + 22 + gy, GH_Z1 + 2, pSlateRoof, 'tile');
    }
    g.box(dx - 1, EAVES + 32, GH_Z1, dx + 1, EAVES + 36, GH_Z1 + 2, pGold, 'brass');

    // North dormer
    g.box(dx - 9, EAVES + 4, GH_Z0 + 2, dx + 9, EAVES + 22, GH_Z0 + 24, pPlasterXY, 'plaster');
    g.box(dx - 9, EAVES + 4, GH_Z0 + 1, dx - 7, EAVES + 22, GH_Z0 + 3, pOakDark, 'timber');
    g.box(dx + 7, EAVES + 4, GH_Z0 + 1, dx + 9, EAVES + 22, GH_Z0 + 3, pOakDark, 'timber');
    g.clearBox(dx - 5, EAVES + 8, GH_Z0, dx + 5, EAVES + 19, GH_Z0 + 10);
    g.box(dx - 4, EAVES + 9, GH_Z0 + 5, dx + 4, EAVES + 18, GH_Z0 + 6, lanternGlow, 'emissive_lamp');
    g.box(dx, EAVES + 8, GH_Z0 + 3, dx + 1, EAVES + 19, GH_Z0 + 4, pOakDark, 'timber');
    g.box(dx - 5, EAVES + 13, GH_Z0 + 3, dx + 5, EAVES + 14, GH_Z0 + 4, pOakDark, 'timber');
    for (let gy = 0; gy <= 10; gy += 1) {
      const hw = Math.max(0, 11 - gy);
      g.box(dx - hw, EAVES + 22 + gy, GH_Z0 - 2, dx + hw, EAVES + 22 + gy, GH_Z0 + 28, pSlateRoof, 'tile');
    }
    g.box(dx - 1, EAVES + 32, GH_Z0 - 2, dx + 1, EAVES + 36, GH_Z0, pGold, 'brass');
  }

  // Glowing Ridge Lantern Cupola with Copper Rooflet (MID, MID_Z, y = RIDGE - 3 .. SPIRE_TOP)
  g.box(MID - 9, RIDGE - 3, MID_Z - 9, MID + 9, RIDGE + 5, MID_Z + 9, pOakDark, 'timber');
  g.box(MID - 5, RIDGE + 6, MID_Z - 5, MID + 5, RIDGE + 12, MID_Z + 5, lanternGlow, 'emissive_lamp');
  for (const [cx, cz] of [[MID - 7, MID_Z - 7], [MID + 6, MID_Z - 7], [MID - 7, MID_Z + 6], [MID + 6, MID_Z + 6]]) {
    g.box(cx, RIDGE + 6, cz, cx + 1, RIDGE + 13, cz + 1, pOakDark, 'timber');
  }
  g.box(MID - 10, RIDGE + 13, MID_Z - 10, MID + 10, RIDGE + 15, MID_Z + 10, pCopper, 'metal');
  g.box(MID - 7, RIDGE + 16, MID_Z - 7, MID + 7, RIDGE + 17, MID_Z + 7, pCopper, 'metal');
  g.box(MID - 3, RIDGE + 18, MID_Z - 3, MID + 3, RIDGE + 19, MID_Z + 3, pGold, 'brass');
  g.box(MID, RIDGE + 19, MID_Z, MID, SPIRE_TOP - 2, MID_Z, pIron, 'iron');

  // =========================================================================
  // 6. NW HEARTH (HOLLOW FLUE), SIDE-ALLEY PROPS & 1F/2F/3F FURNISHINGS
  // =========================================================================
  g.box(CHIM_X0, 1, CHIM_Z0, CHIM_X1, CHIM_TOP, CHIM_Z1, pStoneDarkXY, 'ashlar');
  g.box(CHIM_X0 - 1, CHIM_TOP - 6, CHIM_Z0 - 1, CHIM_X1 + 1, CHIM_TOP - 4, CHIM_Z1 + 1, pStoneMidXY, 'ashlar');
  g.box(CHIM_X0 - 2, CHIM_TOP - 3, CHIM_Z0 - 2, CHIM_X1 + 2, CHIM_TOP, CHIM_Z1 + 2, pLimestone, 'ashlar');
  // Twin terracotta chimney pots
  g.box(CHIM_X0 + 3, CHIM_TOP + 1, CHIM_Z0 + 5, CHIM_X0 + 6, CHIM_TOP + 5, CHIM_Z0 + 8, pTerracotta, 'tile');
  g.box(CHIM_X1 - 6, CHIM_TOP + 1, CHIM_Z0 + 5, CHIM_X1 - 3, CHIM_TOP + 5, CHIM_Z0 + 8, pTerracotta, 'tile');
  g.clearBox(CHIM_X0 + 3, 3, CHIM_Z0 + 5, CHIM_X1 - 3, 19, CHIM_Z1 + 3);
  g.box(CHIM_X0 + 3, 3, CHIM_Z0 + 5, CHIM_X1 - 3, 6, CHIM_Z1 - 2, emberGlow, 'emissive_lamp');
  g.clearBox(FLUE_X0, 13, FLUE_Z0, FLUE_X1, CHIM_TOP + 5, FLUE_Z1);

  // Corner Iron Rainwater Downspouts (all 4 corners)
  stampDownspout(g, GH_X0 - 3, GH_Z0 + 6, 1, EAVES - 2, pIron, pGold, pStoneDarkXY);
  stampDownspout(g, GH_X1 + 2, GH_Z0 + 6, 1, EAVES - 2, pIron, pGold, pStoneDarkXY);
  stampDownspout(g, GH_X0 - 3, GH_Z1 - 7, 1, EAVES - 2, pIron, pGold, pStoneDarkXY);
  stampDownspout(g, GH_X1 + 2, GH_Z1 - 7, 1, EAVES - 2, pIron, pGold, pStoneDarkXY);

  // Side-Alley & Rear Courtyard Storytelling Props (Zero Blank Side Walls!)
  // West side: firewood shelter + supply barrel
  g.box(GH_X0 - 7, 1, GH_Z0 + 38, GH_X0 - 1, 13, GH_Z0 + 58, pOakDark, 'timber');
  for (let fy = 3; fy <= 11; fy += 3) {
    g.box(GH_X0 - 6, fy, GH_Z0 + 40, GH_X0 - 2, fy + 1, GH_Z0 + 56, pRafterEnd, 'endgrain');
  }
  g.box(GH_X0 - 8, 14, GH_Z0 + 37, GH_X0, 15, GH_Z0 + 59, pSlateRoof, 'tile');
  stampOakBarrel(g, GH_X0 - 6, 1, GH_Z1 - 26, pOakPlank, pIron);
  // East side: expedition crates, supply barrel & horse hitching rail
  stampCrate(g, GH_X1 + 1, 1, GH_Z0 + 36, GH_X1 + 11, 11, GH_Z0 + 48, pOakPlank, pOakDark, pIron);
  stampCrate(g, GH_X1 + 2, 12, GH_Z0 + 38, GH_X1 + 9, 19, GH_Z0 + 46, pOakPlank, pOakDark, pIron);
  stampOakBarrel(g, GH_X1 + 6, 1, GH_Z0 + 56, pOakPlank, pIron);
  g.box(GH_X1 + 8, 1, GH_Z1 - 44, GH_X1 + 10, 15, GH_Z1 - 42, pOakDark, 'timber');
  g.box(GH_X1 + 8, 1, GH_Z1 - 20, GH_X1 + 10, 15, GH_Z1 - 18, pOakDark, 'timber');
  g.box(GH_X1 + 8, 13, GH_Z1 - 44, GH_X1 + 10, 15, GH_Z1 - 18, pOakDark, 'timber');
  // North rear courtyard supply crates
  stampCrate(g, GH_X0 + 28, 1, GH_Z0 - 10, GH_X0 + 40, 12, GH_Z0 - 1, pOakPlank, pOakDark, pIron);
  stampOakBarrel(g, GH_X1 - 34, 1, GH_Z0 - 6, pOakPlank, pIron);

  if (!isFar) {
    // 1F Grand Quest Reception Counter & Bounty Notice Board
    g.box(S(54), 1, S(44), S(98), 14, S(52), pOakDark, 'timber');
    g.box(S(53), 15, S(43), S(99), 16, S(53), pOakPlank, 'timber');
    g.box(S(64), 17, S(47), S(66), 22, S(49), lanternGlow, 'emissive_lamp');
    g.box(S(86), 17, S(47), S(88), 22, S(49), lanternGlow, 'emissive_lamp');
    g.box(S(34), 13, GH_Z0 + 4, S(54), 38, GH_Z0 + 6, pOakDark, 'timber');
    g.box(S(36), 16, GH_Z0 + 7, S(52), 35, GH_Z0 + 7, pParchment, 'plaster');

    // 2F Tactical Strategy Map Table & North Archive Bookshelves
    g.box(S(56), FLOOR2 + 1, S(50), S(96), FLOOR2 + 13, S(68), pOakPlank, 'timber');
    g.box(S(55), FLOOR2 + 14, S(49), S(97), FLOOR2 + 15, S(69), pOakDark, 'timber');
    g.box(S(74), FLOOR2 + 16, S(57), S(78), FLOOR2 + 21, S(61), lanternGlow, 'emissive_lamp');
    g.box(S(44), FLOOR2 + 1, GH_Z0 + 4, S(106), FLOOR2 + 35, GH_Z0 + 12, pOakDark, 'timber');

    // 3F Guildmaster Desk & Iron-Bound Treasury Vault Chest
    g.box(S(64), FLOOR3 + 1, S(44), S(88), FLOOR3 + 13, S(54), pOakDark, 'timber');
    g.box(S(74), FLOOR3 + 14, S(48), S(78), FLOOR3 + 19, S(50), lanternGlow, 'emissive_lamp');
    g.box(S(96), FLOOR3 + 1, S(34), S(106), FLOOR3 + 13, S(42), pOakDark, 'timber');
    g.box(S(96), FLOOR3 + 8, S(34), S(106), FLOOR3 + 10, S(42), pIron, 'iron');
    g.box(S(100), FLOOR3 + 8, S(42), S(102), FLOOR3 + 11, S(43), pGold, 'brass');
  }

  // =========================================================================
  // 7. RECESSED WARM-AMBER GUILDHALL WINDOWS (Carved after frames + 2-vox glow + shutters)
  // =========================================================================
  const glassPanes = [];
  const warmGuildGlass = 0xe6c88a;

  function carveWindowZ(wx0, wx1, wy0, wy1, wzWall, faceSign, opts = {}) {
    const { shutters = false, flowerBox = false } = opts;
    // Outer oak frame & projecting stone sill + corbels FIRST
    g.box(wx0 - 2, wy0 - 2, wzWall - 2, wx1 + 2, wy1 + 2, wzWall + 2, pOakDark, 'timber');
    g.box(wx0 - 2, wy0 - 3, wzWall - (faceSign < 0 ? 3 : 2), wx1 + 2, wy0 - 1, wzWall + (faceSign > 0 ? 3 : 2), pLimestone, 'ashlar');
    g.box(wx0 - 1, wy0 - 5, wzWall - (faceSign < 0 ? 3 : 1), wx0 + 1, wy0 - 4, wzWall + (faceSign > 0 ? 3 : 1), pStoneDarkXY, 'ashlar');
    g.box(wx1 - 1, wy0 - 5, wzWall - (faceSign < 0 ? 3 : 1), wx1 + 1, wy0 - 4, wzWall + (faceSign > 0 ? 3 : 1), pStoneDarkXY, 'ashlar');
    // Carve aperture AFTER outer frame
    g.clearBox(wx0, wy0, wzWall - 3, wx1, wy1, wzWall + 3);
    // 2-vox luminous amber interior pane behind 2-vox cross-mullions
    const glowZ0 = wzWall - faceSign;
    const glowZ1 = wzWall - faceSign * 2;
    const gA = Math.min(glowZ0, glowZ1);
    const gB = Math.max(glowZ0, glowZ1);
    const warmPane = (x, y) => (y < wy0 + Math.floor((wy1 - wy0) * 0.45) ? 0xffc462 : 0xe59c40);
    g.box(wx0 + 1, wy0 + 1, gA, wx1 - 1, wy1 - 1, gB, warmPane, 'emissive_lamp');
    if (!isFar) {
      const mx = Math.round((wx0 + wx1) * 0.5);
      const my = Math.round((wy0 + wy1) * 0.5);
      const mA = Math.min(wzWall, wzWall + faceSign);
      const mB = Math.max(wzWall, wzWall + faceSign);
      g.box(mx, wy0, mA, mx + 1, wy1, mB, pOakDark, 'timber');
      g.box(wx0, my, mA, wx1, my + 1, mB, pOakDark, 'timber');
    }
    if (shutters && !isFar) {
      const sZ = wzWall + faceSign * 2;
      for (const [sx0, sx1] of [[wx0 - 7, wx0 - 3], [wx1 + 3, wx1 + 7]]) {
        g.box(sx0, wy0, sZ, sx1, wy1, sZ + faceSign, pShutter, 'timber');
        for (let ly = wy0 + 3; ly <= wy1 - 3; ly += 4) {
          g.box(sx0 + 1, ly, sZ, sx1 - 1, ly, sZ + faceSign, pOakDark, 'timber');
        }
      }
    }
    if (flowerBox && !isFar) {
      const fA = Math.min(wzWall + faceSign * 2, wzWall + faceSign * 5);
      const fB = Math.max(wzWall + faceSign * 2, wzWall + faceSign * 5);
      g.box(wx0 - 1, wy0 - 4, fA, wx1 + 1, wy0 - 1, fB, pOakDark, 'timber');
      g.box(wx0, wy0, fA, wx1, wy0 + 2, fB, pHerb, 'foliage');
    }
    const cx = (wx0 + wx1) * 0.5;
    const cy = (wy0 + wy1) * 0.5;
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(cx), toLocalY(cy), toLocalZ(wzWall)]),
      size: Object.freeze([+((wx1 - wx0 + 1) * VS).toFixed(3), +((wy1 - wy0 + 1) * VS).toFixed(3)]),
      rotation: Object.freeze([0, faceSign > 0 ? 0 : +Math.PI.toFixed(5), 0]),
      tint: warmGuildGlass,
      opacity: 0.42,
    }));
  }

  function carveWindowX(wxWall, wz0, wz1, wy0, wy1, faceSign, opts = {}) {
    const { shutters = false, flowerBox = false } = opts;
    g.box(wxWall - 2, wy0 - 2, wz0 - 2, wxWall + 2, wy1 + 2, wz1 + 2, pOakDark, 'timber');
    g.box(wxWall - (faceSign < 0 ? 3 : 2), wy0 - 3, wz0 - 2, wxWall + (faceSign > 0 ? 3 : 2), wy0 - 1, wz1 + 2, pLimestone, 'ashlar');
    g.clearBox(wxWall - 3, wy0, wz0, wxWall + 3, wy1, wz1);
    const glowX0 = wxWall - faceSign;
    const glowX1 = wxWall - faceSign * 2;
    const gA = Math.min(glowX0, glowX1);
    const gB = Math.max(glowX0, glowX1);
    const warmPane = (x, y) => (y < wy0 + Math.floor((wy1 - wy0) * 0.45) ? 0xffc462 : 0xe59c40);
    g.box(gA, wy0 + 1, wz0 + 1, gB, wy1 - 1, wz1 - 1, warmPane, 'emissive_lamp');
    if (!isFar) {
      const mz = Math.round((wz0 + wz1) * 0.5);
      const my = Math.round((wy0 + wy1) * 0.5);
      const mA = Math.min(wxWall, wxWall + faceSign);
      const mB = Math.max(wxWall, wxWall + faceSign);
      g.box(mA, wy0, mz, mB, wy1, mz + 1, pOakDark, 'timber');
      g.box(mA, my, wz0, mB, my + 1, wz1, pOakDark, 'timber');
    }
    if (shutters && !isFar) {
      const sX = wxWall + faceSign * 2;
      for (const [sz0, sz1] of [[wz0 - 7, wz0 - 3], [wz1 + 3, wz1 + 7]]) {
        g.box(sX, wy0, sz0, sX + faceSign, wy1, sz1, pShutter, 'timber');
      }
    }
    if (flowerBox && !isFar) {
      const fA = Math.min(wxWall + faceSign * 2, wxWall + faceSign * 5);
      const fB = Math.max(wxWall + faceSign * 2, wxWall + faceSign * 5);
      g.box(fA, wy0 - 4, wz0 - 1, fB, wy0 - 1, wz1 + 1, pOakDark, 'timber');
      g.box(fA, wy0, wz0, fB, wy0 + 2, wz1, pHerb, 'foliage');
    }
    const cz = (wz0 + wz1) * 0.5;
    const cy = (wy0 + wy1) * 0.5;
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(wxWall), toLocalY(cy), toLocalZ(cz)]),
      size: Object.freeze([+((wz1 - wz0 + 1) * VS).toFixed(3), +((wy1 - wy0 + 1) * VS).toFixed(3)]),
      rotation: Object.freeze([0, faceSign > 0 ? +(Math.PI * 0.5).toFixed(5) : -(Math.PI * 0.5).toFixed(5), 0]),
      tint: warmGuildGlass,
      opacity: 0.42,
    }));
  }

  // 1F South flanking windows + North flanking windows
  carveWindowZ(S(28), S(40), S(12), S(24), GH_Z1 - 2, 1);
  carveWindowZ(S(112), S(124), S(12), S(24), GH_Z1 - 2, 1);
  carveWindowZ(S(48), S(60), S(12), S(24), GH_Z0 + 2, -1);
  carveWindowZ(S(92), S(104), S(12), S(24), GH_Z0 + 2, -1);
  // 2F South & North windows (with shutters & flower boxes!)
  carveWindowZ(S(28), S(40), FLOOR2 + 16, FLOOR2 + 35, GH_Z1 - 2, 1, { shutters: true, flowerBox: true });
  carveWindowZ(S(112), S(124), FLOOR2 + 16, FLOOR2 + 35, GH_Z1 - 2, 1, { shutters: true, flowerBox: true });
  carveWindowZ(S(68), S(84), FLOOR2 + 16, FLOOR2 + 35, GH_Z1 - 2, 1, { shutters: true, flowerBox: false });
  carveWindowZ(S(48), S(60), FLOOR2 + 16, FLOOR2 + 35, GH_Z0 + 2, -1, { shutters: true });
  carveWindowZ(S(92), S(104), FLOOR2 + 16, FLOOR2 + 35, GH_Z0 + 2, -1, { shutters: true });
  // 3F South & North central + flanking guild windows (breaks formerly bare 3F wall!)
  carveWindowZ(S(68), S(84), FLOOR3 + 16, FLOOR3 + 35, GH_Z1 - 2, 1, { shutters: false, flowerBox: true });
  carveWindowZ(S(28), S(40), FLOOR3 + 16, FLOOR3 + 34, GH_Z1 - 2, 1, { shutters: true, flowerBox: true });
  carveWindowZ(S(112), S(124), FLOOR3 + 16, FLOOR3 + 34, GH_Z1 - 2, 1, { shutters: true, flowerBox: true });
  carveWindowZ(S(68), S(84), FLOOR3 + 16, FLOOR3 + 35, GH_Z0 + 2, -1, { shutters: true });
  carveWindowZ(S(28), S(40), FLOOR3 + 16, FLOOR3 + 34, GH_Z0 + 2, -1, { shutters: true });
  carveWindowZ(S(112), S(124), FLOOR3 + 16, FLOOR3 + 34, GH_Z0 + 2, -1, { shutters: true });
  // West & East side windows across 1F, 2F & 3F (eliminates blank side elevations!)
  carveWindowX(GH_X0 + 2, S(52), S(66), S(12), S(24), -1);
  carveWindowX(GH_X1 - 2, S(52), S(66), S(12), S(24), 1);
  carveWindowX(GH_X0 + 2, S(52), S(66), FLOOR2 + 16, FLOOR2 + 35, -1, { shutters: true, flowerBox: true });
  carveWindowX(GH_X1 - 2, S(52), S(66), FLOOR2 + 16, FLOOR2 + 35, 1, { shutters: true, flowerBox: true });
  carveWindowX(GH_X0 + 2, S(52), S(66), FLOOR3 + 16, FLOOR3 + 34, -1, { shutters: true });
  carveWindowX(GH_X1 - 2, S(52), S(66), FLOOR3 + 16, FLOOR3 + 34, 1, { shutters: true });

  // =========================================================================
  // 8. BRACKETED HERALDIC GUILD BANNERS (`clothParts`, pin: 'top')
  // =========================================================================
  const banY = FLOOR3 + 38;
  for (const bx of [S(52), S(100)]) {
    g.box(bx - 5, banY, GH_Z1 + 5, bx + 5, banY + 2, GH_Z1 + 5, pIron, 'iron');
    g.box(bx - 3, banY, GH_Z1, bx - 3, banY + 2, GH_Z1 + 5, pIron, 'iron');
    g.box(bx + 3, banY, GH_Z1, bx + 3, banY + 2, GH_Z1 + 5, pIron, 'iron');
  }
  for (const bx of [S(52), S(100)]) {
    g.box(bx - 5, banY, GH_Z0 - 5, bx + 5, banY + 2, GH_Z0 - 5, pIron, 'iron');
    g.box(bx - 3, banY, GH_Z0 - 5, bx - 3, banY + 2, GH_Z0, pIron, 'iron');
    g.box(bx + 3, banY, GH_Z0 - 5, bx + 3, banY + 2, GH_Z0, pIron, 'iron');
  }
  g.box(GH_X0 - 5, banY, MID_Z - 5, GH_X0 - 5, banY + 2, MID_Z + 5, pIron, 'iron');
  g.box(GH_X0 - 5, banY, MID_Z - 3, GH_X0, banY + 2, MID_Z - 3, pIron, 'iron');
  g.box(GH_X0 - 5, banY, MID_Z + 3, GH_X0, banY + 2, MID_Z + 3, pIron, 'iron');
  g.box(GH_X1 + 5, banY, MID_Z - 5, GH_X1 + 5, banY + 2, MID_Z + 5, pIron, 'iron');
  g.box(GH_X1, banY, MID_Z - 3, GH_X1 + 5, banY + 2, MID_Z - 3, pIron, 'iron');
  g.box(GH_X1, banY, MID_Z + 3, GH_X1 + 5, banY + 2, MID_Z + 3, pIron, 'iron');

  const clothParts = Object.freeze([
    Object.freeze({
      position: Object.freeze([toLocalX(S(52)), toLocalY(banY), toLocalZ(GH_Z1 + 5)]),
      size: Object.freeze([0.75, 2.20]),
      rotation: Object.freeze([0, 0, 0]),
      tint: P.bannerRoyal,
      pin: 'top',
      amplitude: 0.12,
      phase: 0.2,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(S(100)), toLocalY(banY), toLocalZ(GH_Z1 + 5)]),
      size: Object.freeze([0.75, 2.20]),
      rotation: Object.freeze([0, 0, 0]),
      tint: P.bannerCrimson,
      pin: 'top',
      amplitude: 0.12,
      phase: 1.0,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(S(52)), toLocalY(banY), toLocalZ(GH_Z0 - 5)]),
      size: Object.freeze([0.75, 2.20]),
      rotation: Object.freeze([0, +Math.PI.toFixed(5), 0]),
      tint: P.bannerGold,
      pin: 'top',
      amplitude: 0.12,
      phase: 1.8,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(S(100)), toLocalY(banY), toLocalZ(GH_Z0 - 5)]),
      size: Object.freeze([0.75, 2.20]),
      rotation: Object.freeze([0, +Math.PI.toFixed(5), 0]),
      tint: P.bannerRoyal,
      pin: 'top',
      amplitude: 0.12,
      phase: 2.6,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(GH_X0 - 5), toLocalY(banY), toLocalZ(MID_Z)]),
      size: Object.freeze([0.75, 2.20]),
      rotation: Object.freeze([0, -(Math.PI * 0.5).toFixed(5), 0]),
      tint: P.bannerCrimson,
      pin: 'top',
      amplitude: 0.12,
      phase: 3.3,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(GH_X1 + 5), toLocalY(banY), toLocalZ(MID_Z)]),
      size: Object.freeze([0.75, 2.20]),
      rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]),
      tint: P.bannerRoyal,
      pin: 'top',
      amplitude: 0.12,
      phase: 4.1,
    }),
  ]);

  ctx.inspectGrid?.(g, 'root');
  const effectiveCtx = { ...ctx, lodLevel };
  const handle = finish(id, g, effectiveCtx, {
    roughness: 0.85,
    metalness: 0.16,
    groundOffsetY: 0,
    facadePlan,
    interiorMeta,
    furnishingMeta,
    atomicSpec,
    frontageSpec,
    moduleMeta,
    spec,
    glassPanes: Object.freeze(glassPanes),
    clothParts,
    kineticParts,
  });

  // =========================================================================
  // 9. TWO DEDICATED SEMANTIC-TAGGED KINETIC CHILD SUBMESHES (0 undeclared keys!)
  // =========================================================================
  const signSpec = buildCrestSignGrid(pIron, pGold, pOakDark, pRoyal);
  const vaneSpec = buildWeathervaneGrid(pIron, pGold);
  ctx.inspectGrid?.(signSpec.grid, CREST_SIGN_KEY);
  ctx.inspectGrid?.(vaneSpec.grid, SPIRE_VANE_KEY);

  const signChild = buildKineticChildNode(CREST_SIGN_KEY, signSpec.grid, signSpec.pivotVox, CREST_SIGN_PIVOT, lodLevel);
  const vaneChild = buildKineticChildNode(SPIRE_VANE_KEY, vaneSpec.grid, vaneSpec.pivotVox, SPIRE_VANE_PIVOT, lodLevel);

  if (handle.object3D) {
    handle.object3D.children = [
      ...(handle.object3D.children ?? []),
      signChild.node,
      vaneChild.node,
    ];
    let mergedBounds = mergeBounds(handle.bounds, signChild.localBounds, CREST_SIGN_PIVOT);
    mergedBounds = mergeBounds(mergedBounds, vaneChild.localBounds, SPIRE_VANE_PIVOT);
    handle.bounds = mergedBounds;
    handle.object3D.bounds = mergedBounds;
    handle.object3D.userData = { ...(handle.object3D.userData || {}), frontageSpec };
    handle.object3D.getObjectByName = function getObjectByName(targetName) {
      const walk = (node) => {
        if (!node) return null;
        if (node.name === targetName) return node;
        for (const ch of (node.children || [])) {
          const hit = walk(ch);
          if (hit) return hit;
        }
        return null;
      };
      return walk(this);
    };
  }

  handle.entryId = entryId;
  handle.spec = spec;
  handle.moduleMeta = moduleMeta;
  handle.frontageSpec = frontageSpec;
  handle.facadePlan = facadePlan;
  handle.interiorMeta = interiorMeta;
  handle.furnishingMeta = furnishingMeta;
  handle.kineticParts = kineticParts;
  handle.atomicSpec = atomicSpec;
  return handle;
}

export const id = entryId;
export const interactionSockets = furnishingMeta.interactionSockets;

export const entry = Object.freeze({
  id,
  entryId,
  spec,
  moduleMeta,
  frontageSpec,
  facadePlan,
  interiorMeta,
  furnishingMeta,
  interactionSockets,
  kineticParts,
  atomicSpec,
  build,
  buildVisual: build,
});

export default Object.freeze({
  id,
  entryId,
  spec,
  moduleMeta,
  frontageSpec,
  facadePlan,
  interiorMeta,
  furnishingMeta,
  interactionSockets,
  kineticParts,
  atomicSpec,
  build,
});

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0,1,2]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[13,13.5,9.875],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-3.034,0,0],"yaw":0,"sizeM":[1.8,1.8,0.4],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-2.602,0,0],"yaw":0,"sizeM":[0.99,3.8,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_primary_f1_f2","kind":"stair","at":[-2.602,3.6,0],"yaw":0,"sizeM":[0.99,3.8,3.27],"options":["stair_plan_primary_f1_f2_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-3.034,0,0],"yaw":0,"sizeM":[0.99,3.8,3.27],"options":["stair_plan_alt_f0_f1_flight"]},{"id":"stair_plan_alt_f1_f2","kind":"stair","at":[-3.034,3.6,0],"yaw":0,"sizeM":[0.99,3.8,3.27],"options":["stair_plan_alt_f1_f2_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,3.6,1.14]]},{"id":"stair_plan_primary_f1_f2_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,3.6,1.14]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_sales_hall","floorId":0,"kind":"hall","x":-2.602,"z":0,"hx":2.798,"hz":3.8375,"floorY":0,"ceiling":3.42},{"roomId":"f0_ledger_counter","floorId":0,"kind":"counter","x":2.818,"z":-1.7752,"hx":2.582,"hz":2.0623,"floorY":0,"ceiling":3.42},{"roomId":"f0_goods_vault","floorId":0,"kind":"storage","x":2.818,"z":2.0823,"hx":2.582,"hz":1.7553,"floorY":0,"ceiling":3.42},{"roomId":"f1_merchant_office","floorId":1,"kind":"office","x":-2.602,"z":0,"hx":2.798,"hz":3.8375,"floorY":3.6,"ceiling":3.42},{"roomId":"f1_sample_gallery","floorId":1,"kind":"hall","x":2.818,"z":0,"hx":2.582,"hz":3.8375,"floorY":3.6,"ceiling":3.42},{"roomId":"f2_upper_store","floorId":2,"kind":"storage","x":-2.602,"z":0,"hx":2.798,"hz":3.8375,"floorY":7.2,"ceiling":3.42},{"roomId":"f2_clerk_quarters","floorId":2,"kind":"bedroom","x":2.818,"z":0,"hx":2.582,"hz":3.8375,"floorY":7.2,"ceiling":3.42}],"connectors":[{"id":"door_plan_primary_f0_0_1","kind":"doorway","from":"f0_sales_hall","to":"f0_ledger_counter","points":[[-0.9232,0,-1.7752],[1.2688,0,-1.7752]]},{"id":"door_plan_primary_f0_1_2","kind":"doorway","from":"f0_ledger_counter","to":"f0_goods_vault","points":[[2.818,0,-0.5378],[2.818,0,1.0291]]},{"id":"door_plan_primary_f1_0_1","kind":"doorway","from":"f1_merchant_office","to":"f1_sample_gallery","points":[[-0.9232,3.6,0],[1.2688,3.6,0]]},{"id":"door_plan_primary_f2_0_1","kind":"doorway","from":"f2_upper_store","to":"f2_clerk_quarters","points":[[-0.9232,7.2,0],[1.2688,7.2,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_sales_hall","to":"f1_merchant_office"},{"id":"stair_plan_primary_f1_f2","kind":"stair","from":"f1_merchant_office","to":"f2_upper_store"}],"targets":[{"id":"target_f0_sales_hall","kind":"room","at":[-2.602,0,0]},{"id":"target_f0_ledger_counter","kind":"room","at":[2.818,0,-1.7752]},{"id":"target_f0_goods_vault","kind":"room","at":[2.818,0,2.0823]},{"id":"target_f1_merchant_office","kind":"room","at":[-2.602,3.6,0]},{"id":"target_f1_sample_gallery","kind":"room","at":[2.818,3.6,0]},{"id":"target_f2_upper_store","kind":"room","at":[-2.602,7.2,0]},{"id":"target_f2_clerk_quarters","kind":"room","at":[2.818,7.2,0]}],"parts":[{"id":"finish_trim","roomId":"f0_sales_hall"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,3.6,1.14]]},{"id":"stair_plan_alt_f1_f2_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,3.6,1.14]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_sales_hall","floorId":0,"kind":"hall","x":-3.034,"z":0,"hx":2.366,"hz":3.8375,"floorY":0,"ceiling":3.42},{"roomId":"f0_ledger_counter","floorId":0,"kind":"counter","x":2.386,"z":-2.0822,"hx":3.014,"hz":1.7553,"floorY":0,"ceiling":3.42},{"roomId":"f0_goods_vault","floorId":0,"kind":"storage","x":2.386,"z":1.7752,"hx":3.014,"hz":2.0623,"floorY":0,"ceiling":3.42},{"roomId":"f1_merchant_office","floorId":1,"kind":"office","x":-3.034,"z":0,"hx":2.366,"hz":3.8375,"floorY":3.6,"ceiling":3.42},{"roomId":"f1_sample_gallery","floorId":1,"kind":"hall","x":2.386,"z":0,"hx":3.014,"hz":3.8375,"floorY":3.6,"ceiling":3.42},{"roomId":"f2_upper_store","floorId":2,"kind":"storage","x":-3.034,"z":0,"hx":2.366,"hz":3.8375,"floorY":7.2,"ceiling":3.42},{"roomId":"f2_clerk_quarters","floorId":2,"kind":"bedroom","x":2.386,"z":0,"hx":3.014,"hz":3.8375,"floorY":7.2,"ceiling":3.42}],"connectors":[{"id":"door_plan_alt_f0_0_1","kind":"doorway","from":"f0_sales_hall","to":"f0_ledger_counter","points":[[-1.6144,0,-2.0822],[0.5776,0,-2.0822]]},{"id":"door_plan_alt_f0_1_2","kind":"doorway","from":"f0_ledger_counter","to":"f0_goods_vault","points":[[2.386,0,-1.029],[2.386,0,0.5378]]},{"id":"door_plan_alt_f1_0_1","kind":"doorway","from":"f1_merchant_office","to":"f1_sample_gallery","points":[[-1.6144,3.6,0],[0.5776,3.6,0]]},{"id":"door_plan_alt_f2_0_1","kind":"doorway","from":"f2_upper_store","to":"f2_clerk_quarters","points":[[-1.6144,7.2,0],[0.5776,7.2,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_sales_hall","to":"f1_merchant_office"},{"id":"stair_plan_alt_f1_f2","kind":"stair","from":"f1_merchant_office","to":"f2_upper_store"}],"targets":[{"id":"target_f0_sales_hall","kind":"room","at":[-3.034,0,0]},{"id":"target_f0_ledger_counter","kind":"room","at":[2.386,0,-2.0822]},{"id":"target_f0_goods_vault","kind":"room","at":[2.386,0,1.7752]},{"id":"target_f1_merchant_office","kind":"room","at":[-3.034,3.6,0]},{"id":"target_f1_sample_gallery","kind":"room","at":[2.386,3.6,0]},{"id":"target_f2_upper_store","kind":"room","at":[-3.034,7.2,0]},{"id":"target_f2_clerk_quarters","kind":"room","at":[2.386,7.2,0]}],"parts":[{"id":"finish_trim","roomId":"f0_sales_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = args[0] === ctx ? _buildRoomKitBase(entryId, ctx) : _buildRoomKitBase(...args);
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
    const floors = Array.isArray(prevMeta.floors) && prevMeta.floors.length ? prevMeta.floors : _ROOMKIT_FLOORS;
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors, roomKitStatus: _ROOMKIT_STATUS });
    handle.frontageSpec = frontageSpec;
    handle.moduleMeta = moduleMeta;
    handle.spec = spec;
    if (handle.object3D) {
      handle.object3D.userData = { ...(handle.object3D.userData || {}), frontageSpec };
    }
    if (!handle.roomKit) handle.roomKit = roomKit;
  }
  return handle;
}
export const buildVisual = build;
