/**
 * @file src/content/packs/settlement_layouts/territory_town_building_kits/p4s2_town_guild_t1.js
 * Session 5 Unified Variant B (6.25cm) In-Place Architectural Refinement:
 * `c7_town_guild_t1` - 领地公会大厅一阶 / 悬赏联络站 (Bounty Liaison Outpost T1).
 *
 * Architectural & Interactive Highlights:
 *  - Compact 1.5-story stone-and-timber adventurer guild liaison outpost grounded at
 *    `y = 0` (VS = 0.0625m, front +Z) with a cobblestone courtyard and flagstone paths.
 *  - Front (+Z) projecting stone-and-timber gabled porch (`steppedPier` + `archRing`)
 *    with twin wrought-iron guild lanterns (`emissive_glow`), a West-front rain-sheltered
 *    oak bounty notice gallery displaying parchment quest writs, and an East-front horse
 *    hitching rail with a dry-masonry horse-watering stone trough (`waterLayout` v2 pool
 *    + brass hand-pump `pour` flow, zero static water voxels).
 *  - West (-X) dressed-stone fireplace with glowing embers (`emissive_glow`), stepped
 *    buttress piers, and a continuous hollow vertical chimney flue rising uninterrupted
 *    to the open crown.
 *  - East (+X) timber-framed scout gear alcove, 8 deeply recessed glazed windows
 *    (`glassPanes`) with mullions and stone sills/hoods, 4 crimson-and-gold guild crest
 *    banners (`clothParts`, `pin: 'top'`), walkable 1F reception hall & briefing table,
 *    solid oak stair to 2F mezzanine loft, and 3 separable kinetic sub-meshes: operable
 *    `guild_main_door_leaf` (`actuator`), oscillating `guild_hanging_crest_sign`, and
 *    wind-reactive `guild_roof_weathervane`.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';
import {
  finish,
  grid,
  paint,
} from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  wallFrame,
  archRing,
  steppedPier,
} from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c7_town_guild_t1';

const VS = 0.0625; // 6.25cm per voxel (S = 1.6x from 0.10m)
const S = 1.6;
const sc = (n) => Math.round(n * S);

const W = 206;
const H = 148;
const D = 174;

const GRADE = sc(2);     // 3
const A = sc(24);        // 38
const B = sc(96);        // 154
const C = sc(18);        // 29
const D_WALL = sc(70);   // 112
const MID_X = sc(60);    // 96
const MEZZ_Y = sc(32);   // 51
const PLATE = sc(52);    // 83
const RIDGE_Y = sc(74);  // 118

// Dry-masonry horse-watering stone trough in East-front forecourt (zero static water voxels)
const POOL_X0 = sc(84);      // 134
const POOL_X1 = sc(98);      // 157
const POOL_Z0 = sc(78);      // 125
const POOL_Z1 = sc(86);      // 138
const POOL_FLOOR_Y = sc(3);  // 5
const POOL_LEVEL_Y = sc(6);  // 10
const POOL_RIM_Y = sc(8);    // 13

const DOOR_NODE = 'guild_main_door_leaf';
const SIGN_NODE = 'guild_hanging_crest_sign';
const VANE_NODE = 'guild_roof_weathervane';

export const spec = Object.freeze({
  id: entryId,
  ownerNum: 716,
  name: '悬赏联络站',
  nameEn: 'Bounty Liaison Outpost',
  lore: '石木半挑高领地冒险者悬赏联络站，门前立遮雨橡木悬赏告示廊、拴马桩与干砌饮马石槽，厅内设贯通烟道石砌壁炉、委托接待柜台与冒险者议事长桌，实木楼梯通往二层斥候储藏夹层。',
  category: 'building',
  baseClass: 'ArchitecturalBuildingBase',
  polityId: 'kingdom_morningstar',
  buildingRole: 'territory_guild_t1',
  footprintM: Object.freeze([11.2, 9.0]),
  heightM: 7.8,
  voxelSizeMeters: VS,
  stories: 2,
  frontDir: '+Z',
  doorClearWidthM: 1.7,
  doorClearHeightM: 2.3,
  groundOffsetY: 0,
  style: 'morningstar_frontier_guild_outpost',
  tags: Object.freeze(['territory_kit', 'adventurer_branch', 'tier_1', 'bounty_board', 'guild']),
  kit: Object.freeze({
    upgradeLineId: 'adventurer_branch',
    tier: 1,
    maxTier: 3,
    prerequisiteId: null,
    buildCostGp: 140,
    timberUnits: 34,
    stoneUnits: 14,
    ironUnits: 6,
    residentBeds: 2,
    jobSlots: 2,
    jobRoleTag: 'guild_clerk',
    defenseRating: 10,
  }),
});

export const facadePlan = Object.freeze({
  front: Object.freeze({
    facing: '+Z',
    composition: 'gabled_stone_porch_with_west_bounty_board_gallery_and_east_hitching_trough',
    openings: Object.freeze(['guild_south_portal', 'south_hall_window_w', 'south_hall_window_e']),
    ornament: Object.freeze(['stepped_stone_piers', 'ashlar_archivolt', 'hanging_guild_crest_sign', 'crimson_guild_banners']),
  }),
  rear: Object.freeze({
    facing: '-Z',
    composition: 'half_timber_rear_gable_with_courier_exit_and_recessed_windows',
    openings: Object.freeze(['guild_north_courier_door', 'north_hall_window_w', 'north_hall_window_e']),
    ornament: Object.freeze(['corner_stone_quoins', 'oak_timber_framing', 'slate_eaves_rafters']),
  }),
  left: Object.freeze({
    facing: '-X',
    composition: 'stepped_stone_hearth_chimney_flanked_by_recessed_windows',
    openings: Object.freeze(['west_hall_window_n', 'west_hall_window_s']),
    ornament: Object.freeze(['hollow_flue_stone_chimney', 'verdigris_chimney_collar', 'oak_timber_girts']),
  }),
  right: Object.freeze({
    facing: '+X',
    composition: 'projecting_timber_scout_alcove_and_courtyard_water_trough',
    openings: Object.freeze(['east_alcove_window_n', 'east_alcove_window_s']),
    ornament: Object.freeze(['timber_scout_alcove', 'supply_barrels', 'hitching_rail_and_trough']),
  }),
});

export const interiorMeta = Object.freeze({
  hasInterior: true,
  passable: true,
  stories: 2,
  clearHeadroomM: Object.freeze([2.8, 2.0]),
  zones: Object.freeze([
    Object.freeze({ id: 'guild_reception_hall_1f', floor: 0, purpose: 'bounty_reception_briefing_and_hearth' }),
    Object.freeze({ id: 'mezzanine_scout_loft_2f', floor: 1, purpose: 'scout_equipment_and_quest_archive' }),
    Object.freeze({ id: 'front_bounty_courtyard', floor: 0, purpose: 'bounty_notice_board_and_horse_hitching' }),
  ]),
});

function makeSocket(id, kind, label, pos, facing) {
  const [x, y, z] = pos;
  const dx = facing === '+X' ? 0.6 : facing === '-X' ? -0.6 : 0;
  const dz = facing === '+Z' ? 0.6 : facing === '-Z' ? -0.6 : 0;
  return Object.freeze({
    id,
    kind,
    label,
    position: Object.freeze([x, y, z]),
    facing,
    approachLocal: Object.freeze({ position: Object.freeze({ x: +(x + dx).toFixed(3), y, z: +(z + dz).toFixed(3) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x, y, z }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: +(x + dx * 1.2).toFixed(3), y, z: +(z + dz * 1.2).toFixed(3) }) }),
  });
}

export const furnishingMeta = Object.freeze({
  style: 'morningstar_adventurer_outpost',
  interactionSockets: Object.freeze([
    makeSocket('guild_south_portal', 'door', '公会联络站正门', [0.0, 0.3, 2.2], '+Z'),
    makeSocket('guild_north_courier_door', 'door', '北侧信使后门', [0.0, 0.3, -3.2], '-Z'),
    makeSocket('bounty_notice_board', 'text', '门前遮雨悬赏告示榜', [-3.1, 0.3, 3.0], '+Z'),
    makeSocket('guild_reception_counter', 'counter', '委托核发接待柜台', [1.8, 0.3, 0.2], '-X'),
    makeSocket('guild_bounty_strongbox', 'storage', '赏金封存铁箍箱', [2.6, 0.3, -1.6], '+Z'),
    makeSocket('mezzanine_gear_rack', 'storage', '二层斥候装备储物架', [-1.8, 3.3, -2.0], '+Z'),
    makeSocket('briefing_map_table', 'station', '冒险者清剿议事桌', [-1.2, 0.3, 0.4], '+Z'),
    makeSocket('hitching_horse_trough', 'water', '拴马桩饮马石槽', [3.0, 0.3, 3.3], '+Z'),
  ]),
  storageProfile: Object.freeze({
    id: 'guild_bounty_strongbox',
    kind: 'guild_chest',
    containerType: 'iron_bound_bounty_strongbox',
    slots: 24,
    tags: Object.freeze(['bounty_writs', 'guild_seals', 'patrol_coin', 'scout_maps', 'rope_coils', 'lantern_oil']),
  }),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: DOOR_NODE,
    node: DOOR_NODE,
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([-0.8, 0.3, 2.2]),
    range: 1.45,
    speed: 1.7,
    defaultState: 'closed',
  }),
  Object.freeze({
    id: SIGN_NODE,
    node: SIGN_NODE,
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([1.4, 2.8, 3.2]),
    amplitude: 0.14,
    speed: 1.35,
    phase: 0.2,
  }),
  Object.freeze({
    id: VANE_NODE,
    node: VANE_NODE,
    mode: 'wind',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([0.0, 7.3, 1.8]),
    amplitude: 0.36,
    speed: 1.45,
    phase: 0.6,
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'guild_south_portal', kind: 'door', socket: 'guild_south_portal', node: DOOR_NODE, at: Object.freeze([0.0, 0.3, 2.2]) }),
    Object.freeze({ id: 'guild_north_courier_door', kind: 'door', socket: 'guild_north_courier_door', at: Object.freeze([0.0, 0.3, -3.2]) }),
    Object.freeze({ id: 'bounty_notice_board', kind: 'text', socket: 'bounty_notice_board', at: Object.freeze([-3.1, 0.3, 3.0]) }),
    Object.freeze({ id: 'guild_reception_counter', kind: 'counter', socket: 'guild_reception_counter', at: Object.freeze([1.8, 0.3, 0.2]) }),
    Object.freeze({
      id: 'guild_bounty_strongbox',
      kind: 'storage',
      socket: 'guild_bounty_strongbox',
      at: Object.freeze([2.6, 0.3, -1.6]),
      slots: 16,
      accepts: Object.freeze(['bounty_writs', 'guild_seals', 'patrol_coin', 'scout_maps']),
    }),
    Object.freeze({
      id: 'mezzanine_gear_rack',
      kind: 'storage',
      socket: 'mezzanine_gear_rack',
      at: Object.freeze([-1.8, 3.3, -2.0]),
      slots: 8,
      accepts: Object.freeze(['scout_maps', 'rope_coils', 'lantern_oil']),
    }),
    Object.freeze({ id: 'briefing_map_table', kind: 'station', socket: 'briefing_map_table', domain: 'bounty_planning', at: Object.freeze([-1.2, 0.3, 0.4]) }),
    Object.freeze({ id: 'hitching_horse_trough', kind: 'water', socket: 'hitching_horse_trough', at: Object.freeze([3.0, 0.3, 3.3]) }),
  ]),
});

function measureOccupied(g) {
  const gx = g.dimX ?? g.width;
  const gy = g.dimY ?? g.height;
  const gz = g.dimZ ?? g.depth;
  let minX = gx, maxX = -1;
  let minY = gy, maxY = -1;
  let minZ = gz, maxZ = -1;
  for (let z = 0; z < gz; z += 1) {
    for (let y = 0; y < gy; y += 1) {
      for (let x = 0; x < gx; x += 1) {
        if (g.isSolid ? g.isSolid(x, y, z) : g.get(x, y, z) !== 0) {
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
  return { minX, maxX, minY, maxY, minZ, maxZ };
}

function buildKineticSubNode(name, subGrid, pivot, lodLevel) {
  const handle = buildCraftAssetHandle(`${entryId}__${name}`, subGrid, {
    lodLevel,
    roughness: 0.72,
    metalness: 0.28,
    groundOffsetY: 0,
  });
  const buffers = [];
  for (const buf of (handle.object3D?.buffers ?? handle.buffers ?? [])) {
    if (buf.positions && buf.positions.length > 0) {
      let minY = Infinity;
      for (let i = 1; i < buf.positions.length; i += 3) {
        if (buf.positions[i] < minY) minY = buf.positions[i];
      }
      if (Number.isFinite(minY) && Math.abs(minY) > 1e-6) {
        const shifted = new Float32Array(buf.positions.length);
        for (let i = 0; i < buf.positions.length; i += 3) {
          shifted[i] = buf.positions[i];
          shifted[i + 1] = buf.positions[i + 1] - minY;
          shifted[i + 2] = buf.positions[i + 2];
        }
        buf.positions = shifted;
      }
    }
    buf.name = buf.materialKey || name;
    buffers.push(buf);
  }
  return {
    name,
    isBone: true,
    position: [...pivot],
    pivot: [...pivot],
    rotation: [0, 0, 0],
    buffers,
    children: [],
  };
}

function addGuildWindow(g, side, wallCoord, uStart, yStart, widthU, heightY, frameCol, sillCol, shutterCol, glassRecords) {
  const uMid = uStart + widthU * 0.5;
  const yMid = yStart + heightY * 0.5;
  const uInt = Math.floor(uMid);
  const yTransom = yStart + Math.floor(heightY * 0.58);
  if (side === 'front' || side === 'rear') {
    const z0 = wallCoord - 3;
    const z1 = wallCoord + 3;
    const outDir = side === 'front' ? 1 : -1;
    // Deep oak outer casing
    g.box(uStart - 2, yStart - 2, z0, uStart + widthU + 1, yStart + heightY + 1, z1, frameCol);
    // Clear window recess completely
    g.clearBox(uStart, yStart, z0 - 2, uStart + widthU - 1, yStart + heightY - 1, z1 + 2);
    // Two-tier dressed stone sill with drip lip & corbelled lintel
    g.box(uStart - 3, yStart - 3, z0 - 1, uStart + widthU + 2, yStart - 2, z1 + 1, sillCol);
    g.box(uStart - 4, yStart - 2, wallCoord + outDir * 2, uStart + widthU + 3, yStart - 1, wallCoord + outDir * 4, sillCol);
    g.box(uStart - 3, yStart + heightY, z0 - 1, uStart + widthU + 2, yStart + heightY + 2, z1 + 1, sillCol);
    g.box(uStart - 4, yStart + heightY + 2, wallCoord + outDir * 2, uStart + widthU + 3, yStart + heightY + 3, wallCoord + outDir * 4, sillCol);
    // Flanking timber shutter strips on exterior
    g.box(uStart - 4, yStart, wallCoord + outDir * 3, uStart - 3, yStart + heightY - 1, wallCoord + outDir * 3, shutterCol);
    g.box(uStart + widthU + 2, yStart, wallCoord + outDir * 3, uStart + widthU + 3, yStart + heightY - 1, wallCoord + outDir * 3, shutterCol);
    // Central oak mullion & horizontal transom bar
    g.box(uInt, yStart, wallCoord, uInt + 1, yStart + heightY - 1, wallCoord, frameCol);
    g.box(uStart, yTransom, wallCoord, uStart + widthU - 1, yTransom, wallCoord, frameCol);
    glassRecords.push({
      axis: 'z',
      x: uMid,
      y: yMid,
      z: wallCoord + 0.5,
      w: +(widthU * VS).toFixed(3),
      h: +(heightY * VS).toFixed(3),
    });
  } else {
    const x0 = wallCoord - 3;
    const x1 = wallCoord + 3;
    const outDir = side === 'right' ? 1 : -1;
    g.box(x0, yStart - 2, uStart - 2, x1, yStart + heightY + 1, uStart + widthU + 1, frameCol);
    g.clearBox(x0 - 2, yStart, uStart, x1 + 2, yStart + heightY - 1, uStart + widthU - 1);
    g.box(x0 - 1, yStart - 3, uStart - 3, x1 + 1, yStart - 2, uStart + widthU + 2, sillCol);
    g.box(wallCoord + outDir * 2, yStart - 2, uStart - 4, wallCoord + outDir * 4, yStart - 1, uStart + widthU + 3, sillCol);
    g.box(x0 - 1, yStart + heightY, uStart - 3, x1 + 1, yStart + heightY + 2, uStart + widthU + 2, sillCol);
    g.box(wallCoord + outDir * 2, yStart + heightY + 2, uStart - 4, wallCoord + outDir * 4, yStart + heightY + 3, uStart + widthU + 3, sillCol);
    g.box(wallCoord + outDir * 3, yStart, uStart - 4, wallCoord + outDir * 3, yStart + heightY - 1, uStart - 3, shutterCol);
    g.box(wallCoord + outDir * 3, yStart, uStart + widthU + 2, wallCoord + outDir * 3, yStart + heightY - 1, uStart + widthU + 3, shutterCol);
    g.box(wallCoord, yStart, uInt, wallCoord, yStart + heightY - 1, uInt + 1, frameCol);
    g.box(wallCoord, yTransom, uStart, wallCoord, yTransom, uStart + widthU - 1, frameCol);
    glassRecords.push({
      axis: 'x',
      x: wallCoord + 0.5,
      y: yMid,
      z: uMid,
      w: +(widthU * VS).toFixed(3),
      h: +(heightY * VS).toFixed(3),
    });
  }
}


// Blueprint 402B: pure-data dry closed-shell fluid container sidecar
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: "guild_horse_trough",
    closedShell: true,
    initialMass: 0,
    capacityL: 281,
    spillRimY: 0.8125,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "guild_horse_trough_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: 2.875,
          y: 0.8125,
          z: 3,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 0.2,
      }),
      Object.freeze({
        id: "guild_horse_trough_inlet",
        kind: "inlet",
        localPos: Object.freeze({
          x: 2.875,
          y: 0.9625,
          z: 2.9,
        }),
        normal: Object.freeze({
          x: 0,
          y: -1,
          z: 0,
        }),
        radiusM: 0.15,
      }),
    ]),
  }),
]);
export const fluidSources = Object.freeze([
  Object.freeze({
    id: "guild_horse_trough_source",
    kind: "spout_inlet",
    flowRateLs: 1.5,
    localPos: Object.freeze({
      x: 2.875,
      y: 1.0625,
      z: 3,
    }),
    normal: Object.freeze({
      x: 0,
      y: -1,
      z: 0,
    }),
    radiusM: 0.15,
  }),
]);

function _buildDryRaw(idOrCtx = entryId, maybeCtx = {}) {
  const isObj = idOrCtx && typeof idOrCtx === 'object';
  const id = isObj ? (idOrCtx.id || entryId) : (idOrCtx || entryId);
  const ctx = isObj ? idOrCtx : (maybeCtx || {});

  const g = grid(W, H, D, VS);

  // Immediately evaluated multi-surface 6.25cm palette preserving original color scheme
  const stoneDeep = paint('ashlar', 0x4b5157, { courseH: 4, blockW: 10, variance: 0.09 });
  const stoneMid = paint('ashlar', 0x6b7278, { courseH: 5, blockW: 11, variance: 0.09 });
  const stoneLight = paint('ashlar', 0x8d9399, { courseH: 5, blockW: 12, variance: 0.09 });
  const stoneQuoin = paint('ashlar', 0xbcb5a6, { courseH: 4, blockW: 8, variance: 0.08 });
  const stoneDamp = paint('ashlar', 0x566059, { courseH: 4, blockW: 9, variance: 0.10 });
  const cobbleYard = paint('ashlar', 0x7a7971, { courseH: 3, blockW: 6, variance: 0.11 });
  const flagstonePath = paint('ashlar', 0x9b978c, { courseH: 4, blockW: 8, variance: 0.09 });
  const plasterCream = paint('plaster', 0xddd3c0, { variance: 0.08 });
  const plasterEave = paint('plaster', 0xc2b6a0, { variance: 0.08 });
  const oakDark = paint('timber', 0x3b281c, { variance: 0.08 });
  const oakBeam = paint('timber', 0x543a26, { variance: 0.08 });
  const oakPlank = paint('timber', 0x7c5b3e, { variance: 0.09 });
  const oakLight = paint('timber', 0xa17c56, { variance: 0.09 });
  const oakEnd = paint('endgrain', 0x6a492f, { variance: 0.09 });
  const slateRoof = paint('tile', 0x384958, { courseH: 3, blockW: 6, variance: 0.10 });
  const slateLight = paint('tile', 0x4f677a, { courseH: 3, blockW: 6, variance: 0.10 });
  const copperTrim = paint('metal', 0x3c7b6d, { variance: 0.09 });
  const ironDark = paint('metal', 0x252a32, { variance: 0.08 });
  const bronzeCrest = paint('metal', 0xb8903e, { variance: 0.09 });
  const parchmentCream = paint('thatch', 0xe8dcb8, { variance: 0.09 });
  const guildCrimson = paint('silk', 0x8f2824, { variance: 0.09 });

  // Elevation-modulated wall & roof shaders for subtle vertical weathering & under-eave shadow
  const stoneWallGrad = (x, y, z) => {
    const base = stoneLight(x, y, z);
    const t = Math.max(0, Math.min(1, (y - (GRADE + 1)) / (sc(13))));
    const factor = 0.87 + 0.17 * t;
    return shadeColorHex(base, factor);
  };
  const plasterWallGrad = (x, y, z) => {
    const base = plasterCream(x, y, z);
    const dEave = PLATE - y;
    const factor = dEave <= 5 ? (0.86 + 0.025 * Math.max(0, dEave)) : (0.97 + 0.05 * ((y - (GRADE + sc(14))) / Math.max(1, PLATE - (GRADE + sc(14)))));
    return shadeColorHex(base, factor);
  };
  const roofSlateGrad = (x, y, z) => {
    const base = ((y + Math.floor(x / 6)) % 5 === 0) ? slateLight(x, y, z) : slateRoof(x, y, z);
    const t = Math.max(0, Math.min(1, (y - PLATE) / Math.max(1, RIDGE_Y - PLATE)));
    return shadeColorHex(base, 0.88 + 0.20 * t);
  };

  // 1. Grounded Cobblestone Courtyard & Dressed-Stone Plinth (y = 0..GRADE, solid to y=0)
  const ydX0 = sc(10);  // 16
  const ydX1 = sc(114); // 182
  const ydZ0 = sc(10);  // 16
  const ydZ1 = sc(94);  // 150
  g.box(ydX0, 0, ydZ0, ydX1, GRADE - 1, ydZ1, stoneDeep);
  g.box(ydX0, GRADE, ydZ0, ydX1, GRADE, ydZ1, cobbleYard);
  // Courtyard curb border & flagstone walkways to main portal, notice board & trough
  g.box(ydX0, GRADE, ydZ0, ydX1, GRADE, ydZ0 + 1, stoneMid);
  g.box(ydX0, GRADE, ydZ1 - 1, ydX1, GRADE, ydZ1, stoneMid);
  g.box(ydX0, GRADE, ydZ0, ydX0 + 1, GRADE, ydZ1, stoneMid);
  g.box(ydX1 - 1, GRADE, ydZ0, ydX1, GRADE, ydZ1, stoneMid);
  g.box(MID_X - 16, GRADE, D_WALL + 2, MID_X + 16, GRADE, ydZ1 - 2, flagstonePath);
  g.box(sc(22), GRADE, sc(78), MID_X - 16, GRADE, sc(88), flagstonePath);
  g.box(MID_X + 16, GRADE, sc(78), sc(98), GRADE, sc(88), flagstonePath);
  g.box(MID_X - 11, GRADE, ydZ0 + 2, MID_X + 11, GRADE, C - 2, flagstonePath);

  // Main building raised dressed-stone plinth skirt with base dampness & bevelled water-table
  g.box(A - 3, 0, C - 3, B + 3, GRADE + 3, D_WALL + 3, stoneDamp);
  g.box(A - 3, GRADE + 4, C - 3, B + 3, GRADE + 8, D_WALL + 3, stoneMid);
  g.box(A - 4, GRADE + 8, C - 4, B + 4, GRADE + 10, D_WALL + 4, stoneQuoin);
  g.clearBox(A + 5, GRADE + 1, C + 5, B - 5, GRADE + 11, D_WALL - 5);

  // Interior planked oak guild hall floor (y = GRADE)
  for (let pz = C + 5; pz <= D_WALL - 5; pz += 3) {
    g.box(A + 5, GRADE, pz, B - 5, GRADE, Math.min(D_WALL - 5, pz + 2), ((pz >> 1) % 2 === 0) ? oakPlank : oakLight);
  }

  // 2. Main 1.5-Story Stone-and-Timber Guild Outpost Shell (x = A..B, z = C..D_WALL, y = GRADE+1..PLATE)
  const stoneTopY = GRADE + sc(13); // 24
  g.box(A, GRADE + 1, C, B, stoneTopY, D_WALL, stoneWallGrad);
  g.box(A - 1, stoneTopY, C - 1, B + 1, stoneTopY + 1, D_WALL + 1, stoneQuoin); // Stone string course
  g.box(A, stoneTopY + 2, C, B, PLATE, D_WALL, plasterWallGrad);
  g.clearBox(A + 5, GRADE + 1, C + 5, B - 5, PLATE - 2, D_WALL - 5);

  // Alternating dressed-stone corner quoins & dark oak half-timber corner posts
  for (const [qx, qz] of [[A - 2, C - 2], [B - 3, C - 2], [A - 2, D_WALL - 3], [B - 3, D_WALL - 3]]) {
    for (let qy = GRADE + 1; qy <= stoneTopY + 2; qy += 4) {
      const longSide = ((qy - GRADE) % 8) < 4;
      g.box(qx, qy, qz, qx + (longSide ? 5 : 4), Math.min(stoneTopY + 2, qy + 3), qz + (longSide ? 4 : 5), stoneQuoin);
    }
    g.box(qx, stoneTopY + 3, qz, qx + 5, PLATE, qz + 5, oakDark);
  }
  // Vertical half-timber studs & diagonal corner wind braces
  for (const px of [sc(38), sc(48), sc(72), sc(82)]) {
    g.box(px - 1, stoneTopY + 2, C - 1, px + 2, PLATE, C + 1, oakBeam);
    g.box(px - 1, stoneTopY + 2, D_WALL - 1, px + 2, PLATE, D_WALL + 1, oakBeam);
  }
  for (const pz of [sc(34), sc(54)]) {
    g.box(A - 1, stoneTopY + 2, pz - 1, A + 1, PLATE, pz + 2, oakBeam);
    g.box(B - 1, stoneTopY + 2, pz - 1, B + 1, PLATE, pz + 2, oakBeam);
  }
  // Diagonal timber braces on upper plaster band
  for (let k = 0; k < 7; k += 1) {
    g.box(A + 5 + k, PLATE - 10 + k, D_WALL + 1, A + 6 + k, PLATE - 9 + k, D_WALL + 1, oakBeam);
    g.box(B - 6 - k, PLATE - 10 + k, D_WALL + 1, B - 5 - k, PLATE - 9 + k, D_WALL + 1, oakBeam);
    g.box(A + 5 + k, PLATE - 10 + k, C - 1, A + 6 + k, PLATE - 9 + k, C - 1, oakBeam);
    g.box(B - 6 - k, PLATE - 10 + k, C - 1, B - 5 - k, PLATE - 9 + k, C - 1, oakBeam);
  }
  // Horizontal timber girts & under-eave fascia corbels
  for (const gy of [MEZZ_Y - 1, PLATE - 3]) {
    g.box(A - 2, gy, C - 2, B + 2, gy + 2, C + 1, oakDark);
    g.box(A - 2, gy, D_WALL - 1, B + 2, gy + 2, D_WALL + 2, oakDark);
    g.box(A - 2, gy, C - 2, A + 1, gy + 2, D_WALL + 2, oakDark);
    g.box(B - 1, gy, C - 2, B + 2, gy + 2, D_WALL + 2, oakDark);
  }
  // Under-eave timber rafter tails (endgrain) along South & North eaves
  for (let rx = A + 2; rx <= B - 2; rx += 8) {
    g.box(rx, PLATE - 2, D_WALL + 2, rx + 2, PLATE, D_WALL + 5, oakEnd);
    g.box(rx, PLATE - 2, C - 5, rx + 2, PLATE, C - 2, oakEnd);
  }

  // East (+X) Projecting Timber-Framed Scout Gear Alcove (x = B+1..sc(106)=170, z = sc(32)=51..sc(56)=90)
  const alcX1 = sc(106); // 170
  const alcZ0 = sc(32);  // 51
  const alcZ1 = sc(56);  // 90
  const alcTopY = MEZZ_Y + sc(6); // 61
  g.box(B + 1, 0, alcZ0, alcX1, GRADE + 3, alcZ1, stoneDamp);
  g.box(B + 1, GRADE + 4, alcZ0, alcX1, GRADE + sc(6), alcZ1, stoneMid);
  g.box(B + 1, GRADE + sc(6), alcZ0 - 1, alcX1 + 1, GRADE + sc(6) + 1, alcZ1 + 1, stoneQuoin);
  g.box(B + 1, GRADE + sc(7), alcZ0, alcX1, alcTopY, alcZ1, plasterWallGrad);
  g.clearBox(B - 4, GRADE + 1, alcZ0 + 5, alcX1 - 5, alcTopY - 3, alcZ1 - 5);
  for (let pz = alcZ0 + 5; pz <= alcZ1 - 5; pz += 3) {
    g.box(B - 4, GRADE, pz, alcX1 - 5, GRADE, Math.min(alcZ1 - 5, pz + 2), oakPlank);
  }
  // Alcove corner oak posts, horizontal beam & stepped pier relief on East wall
  g.box(alcX1 - 3, GRADE + 1, alcZ0 - 1, alcX1 + 1, alcTopY, alcZ0 + 3, oakDark);
  g.box(alcX1 - 3, GRADE + 1, alcZ1 - 3, alcX1 + 1, alcTopY, alcZ1 + 1, oakDark);
  g.box(B + 1, alcTopY - 2, alcZ0 - 1, alcX1 + 1, alcTopY, alcZ1 + 1, oakBeam);
  const rightAlcStamp = wallFrame(g, 'right', alcX1);
  steppedPier(rightAlcStamp, {
    center: alcZ0 + 5, base: GRADE, spring: alcTopY - 6, half: 2,
    stone: stoneMid, trim: stoneQuoin,
  });
  steppedPier(rightAlcStamp, {
    center: alcZ1 - 5, base: GRADE, spring: alcTopY - 6, half: 2,
    stone: stoneMid, trim: stoneQuoin,
  });
  // Sloped slate lean-to roof over East scout alcove with exposed endgrain rafter tails
  for (let dx = 0; dx <= sc(12); dx += 1) {
    const ry = MEZZ_Y + sc(13) - Math.floor(dx * 0.6);
    g.box(B + dx, ry, alcZ0 - 3, B + dx, ry + 2, alcZ1 + 3, roofSlateGrad);
  }
  for (let rz = alcZ0 - 1; rz <= alcZ1 + 1; rz += 7) {
    g.box(alcX1 + 1, MEZZ_Y + 9, rz, alcX1 + 4, MEZZ_Y + 11, rz + 1, oakEnd);
  }

  // 3. Passable Main Front (+Z) Portal, Rear (-Z) Courier Door & Stepped-Pier Gabled Porch
  g.clearBox(MID_X - 13, GRADE + 1, D_WALL - 6, MID_X + 13, GRADE + 38, D_WALL + 6);
  const frontStamp = wallFrame(g, 'front', D_WALL);
  steppedPier(frontStamp, {
    center: MID_X - 18, base: GRADE, spring: GRADE + 28, half: 3,
    stone: stoneMid, trim: stoneQuoin,
  });
  steppedPier(frontStamp, {
    center: MID_X + 18, base: GRADE, spring: GRADE + 28, half: 3,
    stone: stoneMid, trim: stoneQuoin,
  });
  archRing(frontStamp, {
    center: MID_X, spring: GRADE + 26, radius: 15, thickness: 3, depth: 5,
    stone: stoneQuoin, joint: stoneDeep, key: bronzeCrest,
  });

  // Projecting Front (+Z) Timber Gabled Porch Canopy (z = D_WALL+1..sc(84)=134)
  const porchZ0 = sc(80); // 128
  const porchZ1 = sc(82); // 131
  const porchRoofZ1 = sc(84); // 134
  for (const px of [MID_X - 21, MID_X + 21]) {
    // Stepped dressed-stone plinth & oak porch pillar
    g.box(px - 3, GRADE + 1, porchZ0 - 2, px + 3, GRADE + 6, porchZ1 + 2, stoneMid);
    g.box(px - 4, GRADE + 6, porchZ0 - 3, px + 4, GRADE + 9, porchZ1 + 3, stoneQuoin);
    g.box(px - 2, GRADE + 10, porchZ0 - 1, px + 2, GRADE + 42, porchZ1 + 1, oakDark);
    // Longitudinal tie beam to main wall
    g.box(px - 2, GRADE + 39, D_WALL + 1, px + 2, GRADE + 42, porchZ1 + 1, oakBeam);
    // Diagonal timber knee braces under porch tie beam
    for (let kb = 0; kb < 6; kb += 1) {
      g.box(px - 1, GRADE + 33 + kb, porchZ0 - 6 + kb, px + 1, GRADE + 34 + kb, porchZ0 - 5 + kb, oakBeam);
    }
  }
  // Porch front tie beam & recessed plaster gable infill
  g.box(MID_X - 22, GRADE + 40, porchZ0 - 1, MID_X + 22, GRADE + 42, porchZ1 + 1, oakBeam);
  for (let ry = 0; ry <= 16; ry += 1) {
    const hw = 25 - ry;
    if (hw > 3) {
      g.box(MID_X - hw + 3, GRADE + 42 + ry, porchZ0, MID_X + hw - 3, GRADE + 42 + ry, porchZ0 + 1, plasterEave);
    }
    g.box(MID_X - hw, GRADE + 42 + ry, D_WALL + 1, MID_X - hw + 3, GRADE + 44 + ry, porchRoofZ1, roofSlateGrad);
    g.box(MID_X + hw - 3, GRADE + 42 + ry, D_WALL + 1, MID_X + hw, GRADE + 44 + ry, porchRoofZ1, roofSlateGrad);
  }
  // Copper ridge cap & bargeboard finial on porch gable
  g.box(MID_X - 2, GRADE + 58, D_WALL, MID_X + 2, GRADE + 61, porchRoofZ1 + 2, copperTrim);
  g.box(MID_X - 1, GRADE + 52, porchRoofZ1 - 1, MID_X + 1, GRADE + 58, porchRoofZ1, bronzeCrest);
  // Projecting wrought-iron bracket on SE porch post for swinging guild crest sign
  g.box(MID_X + 21, GRADE + 49, porchZ0, MID_X + 26, GRADE + 51, porchZ1, ironDark);
  g.box(MID_X + 21, GRADE + 46, porchZ0 + 1, MID_X + 23, GRADE + 49, porchZ0 + 2, ironDark);

  // Twin Front Porch Wrought-Iron Guild Lanterns (`emissive_glow` 4x4x4, solidly seated!)
  for (const lx of [MID_X - 21, MID_X + 21]) {
    g.box(lx - 3, GRADE + 27, porchZ1 + 1, lx + 3, GRADE + 29, porchZ1 + 6, ironDark);
    g.box(lx - 2, GRADE + 30, porchZ1 + 2, lx + 2, GRADE + 34, porchZ1 + 5, 0xffd066, 'emissive_glow');
    g.box(lx - 3, GRADE + 35, porchZ1 + 1, lx + 3, GRADE + 37, porchZ1 + 6, bronzeCrest);
    g.box(lx - 1, GRADE + 38, porchZ1 + 2, lx + 1, GRADE + 39, porchZ1 + 4, ironDark);
  }

  // Rear (-Z) Passable Courier Exit Doorway with ArchitecturalRelief steppedPier + archRing
  g.clearBox(MID_X - 10, GRADE + 1, C - 6, MID_X + 10, GRADE + 36, C + 6);
  const rearStamp = wallFrame(g, 'rear', C);
  steppedPier(rearStamp, {
    center: MID_X - 13, base: GRADE, spring: GRADE + 26, half: 2,
    stone: stoneMid, trim: stoneQuoin,
  });
  steppedPier(rearStamp, {
    center: MID_X + 13, base: GRADE, spring: GRADE + 26, half: 2,
    stone: stoneMid, trim: stoneQuoin,
  });
  archRing(rearStamp, {
    center: MID_X, spring: GRADE + 24, radius: 11, thickness: 3, depth: 4,
    stone: stoneQuoin, joint: stoneDeep, key: bronzeCrest,
  });
  // Ensure rear door passage remains completely unobstructed
  g.clearBox(MID_X - 9, GRADE + 1, C - 5, MID_X + 9, GRADE + 33, C + 5);

  // 4. Recessed Glazed Windows on All Four Facades (8 glassPanes, exact parity)
  const glassRecords = [];
  addGuildWindow(g, 'front', D_WALL, sc(31), GRADE + sc(12), sc(8), sc(12), oakDark, stoneQuoin, oakBeam, glassRecords);
  addGuildWindow(g, 'front', D_WALL, sc(81), GRADE + sc(12), sc(8), sc(12), oakDark, stoneQuoin, oakBeam, glassRecords);
  addGuildWindow(g, 'front', D_WALL, sc(33), MEZZ_Y + sc(5), sc(7), sc(10), oakDark, stoneQuoin, oakBeam, glassRecords);
  addGuildWindow(g, 'front', D_WALL, sc(80), MEZZ_Y + sc(5), sc(7), sc(10), oakDark, stoneQuoin, oakBeam, glassRecords);
  addGuildWindow(g, 'rear', C, sc(32), GRADE + sc(12), sc(8), sc(12), oakDark, stoneQuoin, oakBeam, glassRecords);
  addGuildWindow(g, 'rear', C, sc(80), GRADE + sc(12), sc(8), sc(12), oakDark, stoneQuoin, oakBeam, glassRecords);
  addGuildWindow(g, 'left', A, sc(25), GRADE + sc(14), sc(7), sc(11), oakDark, stoneQuoin, oakBeam, glassRecords);
  addGuildWindow(g, 'right', alcX1 - 1, sc(40), GRADE + sc(13), sc(8), sc(11), oakDark, stoneQuoin, oakBeam, glassRecords);

  // Subtle decorative stone arch hoods over South 1F windows
  archRing(frontStamp, {
    center: sc(35), spring: GRADE + sc(24) + 1, radius: 7, thickness: 2, depth: 3,
    stone: stoneQuoin, joint: stoneDeep, key: stoneMid,
  });
  archRing(frontStamp, {
    center: sc(85), spring: GRADE + sc(24) + 1, radius: 7, thickness: 2, depth: 3,
    stone: stoneQuoin, joint: stoneDeep, key: stoneMid,
  });

  // 5. West (-X) Dressed-Stone Hearth & TRUE Continuous Vertical Hollow Chimney Flue
  const chX0 = sc(15); // 24
  const chX1 = sc(25); // 40
  const chZ0 = sc(40); // 64
  const chZ1 = sc(54); // 86
  g.box(chX0, 0, chZ0, chX1, GRADE + 4, chZ1, stoneDamp);
  g.box(chX0, GRADE + 5, chZ0, chX1, GRADE + sc(28), chZ1, stoneMid);
  // Stepped masonry shoulder transition on chimney breast
  g.box(chX0 + 1, GRADE + sc(28) + 1, chZ0 + 1, chX1 - 1, GRADE + sc(31), chZ1 - 1, stoneQuoin);
  g.box(chX0 + 2, GRADE + sc(32), chZ0 + 2, chX1 - 2, sc(76), chZ1 - 2, stoneWallGrad);
  // Verdigris copper flashing collar & crenelated stone chimney crown
  g.box(chX0, sc(73), chZ0, chX1, sc(74) + 1, chZ1, copperTrim);
  g.box(chX0, sc(75), chZ0, chX1, sc(76) + 1, chZ1, stoneQuoin);
  // West wall stepped buttress piers flanking chimney
  const leftStamp = wallFrame(g, 'left', A);
  steppedPier(leftStamp, {
    center: chZ0 - 5, base: GRADE, spring: PLATE - 8, half: 2,
    stone: stoneMid, trim: stoneQuoin,
  });
  steppedPier(leftStamp, {
    center: chZ1 + 5, base: GRADE, spring: PLATE - 8, half: 2,
    stone: stoneMid, trim: stoneQuoin,
  });
  // Interior firebox opening facing East (+X) & glowing embers (seated solidly on hearth)
  g.clearBox(chX0 + 5, GRADE + 1, chZ0 + 5, chX1 + 6, GRADE + sc(14), chZ1 - 5);
  g.box(chX1 + 1, GRADE + sc(14), chZ0 + 2, chX1 + 4, GRADE + sc(15) + 1, chZ1 - 2, oakDark); // Timber mantel beam
  g.box(chX0 + 5, GRADE + 1, chZ0 + 8, chX0 + 10, GRADE + 5, chZ1 - 8, 0xff8c2e, 'emissive_glow');
  // Continuous unobstructed vertical hollow through-flue straight out chimney crown
  g.clearBox(chX0 + 6, GRADE + 8, chZ0 + 8, chX1 - 5, sc(80), chZ1 - 8);

  // 6. Steep Pitched Slate-Shingle Gable Roof (East-West ridge at z = zMid, y = PLATE..RIDGE_Y)
  const zMid = Math.floor((C + D_WALL) * 0.5); // 70
  const halfSpan = Math.round((D_WALL - C) * 0.5) + 6; // 48
  const rise = RIDGE_Y - PLATE; // 35
  // West & East gable end triangles with half-timber king-post & collar framing
  for (let y = PLATE + 1; y <= RIDGE_Y - 1; y += 1) {
    const t = (y - PLATE) / rise;
    const hw = Math.max(2, Math.round((1 - t) * ((D_WALL - C) * 0.5)));
    g.box(A, y, zMid - hw, A + 3, y, zMid + hw, plasterEave);
    g.box(B - 3, y, zMid - hw, B, y, zMid + hw, plasterEave);
  }
  g.box(A - 1, PLATE + 1, zMid - 1, A + 1, RIDGE_Y - 2, zMid + 1, oakBeam);
  g.box(B - 1, PLATE + 1, zMid - 1, B + 1, RIDGE_Y - 2, zMid + 1, oakBeam);
  g.box(A - 1, PLATE + 15, zMid - 20, A + 1, PLATE + 17, zMid + 20, oakBeam);
  g.box(B - 1, PLATE + 15, zMid - 20, B + 1, PLATE + 17, zMid + 20, oakBeam);

  // Roof slopes (thick outer shell so interior ridge stays cleanly vaulted without leaks)
  for (let y = PLATE - 2; y <= RIDGE_Y; y += 1) {
    const t = Math.max(0, (y - PLATE) / rise);
    const span = Math.max(2, Math.round((1 - t) * halfSpan));
    const zn = zMid - span;
    const zs = zMid + span;
    g.box(A - 6, y, zn, B + 6, y, zn + 3, roofSlateGrad);
    g.box(A - 6, y, zs - 3, B + 6, y, zs, roofSlateGrad);
  }
  // Copper-clad main ridge beam with decorative ridge cresting & weathervane pedestal
  g.box(A - 8, RIDGE_Y, zMid - 2, B + 8, RIDGE_Y + 3, zMid + 2, copperTrim);
  for (let cx = A; cx <= B; cx += 12) {
    g.box(cx - 1, RIDGE_Y + 3, zMid - 1, cx + 1, RIDGE_Y + 4, zMid + 1, bronzeCrest);
  }
  g.box(MID_X - 2, RIDGE_Y + 3, zMid - 2, MID_X + 2, RIDGE_Y + 6, zMid + 2, bronzeCrest);

  // 7. West-Front Rain-Sheltered Bounty Notice Gallery (`x = sc(18)..sc(42), z = sc(76)..sc(86)`)
  const nbZ0 = sc(79); // 126
  const nbZ1 = sc(81); // 130
  // Twin stone plinths & oak support posts
  for (const bx of [sc(20), sc(38)]) {
    g.box(bx - 1, GRADE + 1, nbZ0 - 1, bx + 4, GRADE + 5, nbZ1 + 1, stoneQuoin);
    g.box(bx, GRADE + 6, nbZ0, bx + 3, GRADE + sc(23), nbZ1, oakDark);
  }
  // Timber backing board with framed border
  g.box(sc(22), GRADE + sc(7), nbZ0, sc(38), GRADE + sc(20), nbZ0 + 2, oakBeam);
  g.box(sc(22), GRADE + sc(7), nbZ0 + 1, sc(38), GRADE + sc(7) + 1, nbZ1, oakDark);
  // Pinned parchment quest notices + crimson wax seals & crimson guild seal header
  g.box(sc(24), GRADE + sc(14), nbZ1, sc(28), GRADE + sc(18), nbZ1, parchmentCream);
  g.box(sc(26), GRADE + sc(18), nbZ1 + 1, sc(26), GRADE + sc(18), nbZ1 + 1, guildCrimson);
  g.box(sc(30), GRADE + sc(14), nbZ1, sc(36), GRADE + sc(18), nbZ1, parchmentCream);
  g.box(sc(33), GRADE + sc(18), nbZ1 + 1, sc(33), GRADE + sc(18), nbZ1 + 1, guildCrimson);
  g.box(sc(25), GRADE + sc(9), nbZ1, sc(30), GRADE + sc(12), nbZ1, parchmentCream);
  g.box(sc(32), GRADE + sc(9), nbZ1, sc(36), GRADE + sc(13), nbZ1, parchmentCream);
  g.box(sc(22), GRADE + sc(20), nbZ0, sc(38), GRADE + sc(21) + 1, nbZ1, guildCrimson);
  g.box(sc(29), GRADE + sc(20), nbZ1 + 1, sc(31), GRADE + sc(21) + 1, nbZ1 + 1, bronzeCrest);
  // Small pitched slate rain canopy over notice board + hanging warm lamp (connected to canopy!)
  for (let k = 0; k <= 6; k += 1) {
    g.box(sc(18), GRADE + sc(22) + k, sc(75) + k, sc(42), GRADE + sc(23) + k, sc(85) - k, roofSlateGrad);
  }
  g.box(sc(18), GRADE + sc(22) + 7, nbZ0 + 1, sc(42), GRADE + sc(22) + 8, nbZ0 + 2, copperTrim);
  g.box(sc(29), GRADE + sc(20), sc(82), sc(31) + 1, GRADE + sc(22) + 1, sc(83) + 1, 0xffd066, 'emissive_glow');

  // 8. East-Front Hitching Rail & Dry-Masonry Horse-Watering Stone Trough (ZERO static water voxels!)
  const hrZ0 = sc(88); // 141
  const hrZ1 = sc(89); // 142
  g.box(sc(76), GRADE + 1, hrZ0, sc(77) + 1, GRADE + sc(10), hrZ1 + 1, oakDark);
  g.box(sc(102), GRADE + 1, hrZ0, sc(103) + 1, GRADE + sc(10), hrZ1 + 1, oakDark);
  g.box(sc(76), GRADE + sc(9), hrZ0, sc(103) + 1, GRADE + sc(10) + 1, hrZ1 + 1, oakBeam);
  // Iron hitching rings along rail
  for (const rx of [sc(82), sc(90), sc(97)]) {
    g.box(rx, GRADE + sc(8), hrZ1 + 1, rx + 1, GRADE + sc(9), hrZ1 + 2, ironDark);
  }
  // Dry-masonry stone watering trough (hollow basin, zero static water voxels)
  g.box(POOL_X0, GRADE + 1, POOL_Z0, POOL_X1, POOL_FLOOR_Y + 1, POOL_Z1, stoneDamp);
  g.box(POOL_X0, POOL_FLOOR_Y + 2, POOL_Z0, POOL_X1, POOL_RIM_Y, POOL_Z1, stoneMid);
  g.clearBox(POOL_X0 + 3, POOL_FLOOR_Y + 1, POOL_Z0 + 3, POOL_X1 - 3, POOL_RIM_Y + 3, POOL_Z1 - 3);
  g.box(POOL_X0 - 1, POOL_RIM_Y, POOL_Z0 - 1, POOL_X1 + 1, POOL_RIM_Y + 1, POOL_Z0 + 2, stoneQuoin);
  g.box(POOL_X0 - 1, POOL_RIM_Y, POOL_Z1 - 2, POOL_X1 + 1, POOL_RIM_Y + 1, POOL_Z1 + 1, stoneQuoin);
  g.box(POOL_X0 - 1, POOL_RIM_Y, POOL_Z0, POOL_X0 + 2, POOL_RIM_Y + 1, POOL_Z1, stoneQuoin);
  g.box(POOL_X1 - 2, POOL_RIM_Y, POOL_Z0, POOL_X1 + 1, POOL_RIM_Y + 1, POOL_Z1, stoneQuoin);
  // Brass hand-pump stand on North rim of trough (waterLayout v2 pour source)
  const pumpX = sc(90); // 144
  g.box(pumpX, GRADE + 1, POOL_Z0 - 3, pumpX + 3, GRADE + sc(12), POOL_Z0, ironDark);
  g.box(pumpX + 3, GRADE + sc(8), POOL_Z0 - 2, pumpX + 6, GRADE + sc(9), POOL_Z0 - 1, ironDark);
  g.box(pumpX, GRADE + sc(10), POOL_Z0, pumpX + 3, GRADE + sc(11) + 1, POOL_Z0 + 3, bronzeCrest);

  // 9. Walkable 1.5-Story Guild Interior (Counter, Briefing Table, Strongbox, Stair & Mezzanine)
  const mezzZ1 = sc(44); // 70
  g.box(A + 5, MEZZ_Y - 2, C + 5, B - 5, MEZZ_Y, mezzZ1, oakPlank);
  // Mezzanine front oak balustrade with carved balusters
  g.box(A + 5, MEZZ_Y + 1, mezzZ1 - 2, B - sc(16), MEZZ_Y + 2, mezzZ1, oakDark);
  g.box(A + 5, MEZZ_Y + 11, mezzZ1 - 2, B - sc(16), MEZZ_Y + 13, mezzZ1, oakBeam);
  for (let bx = A + 7; bx <= B - sc(16); bx += 5) {
    g.box(bx, MEZZ_Y + 3, mezzZ1 - 2, bx + 1, MEZZ_Y + 10, mezzZ1 - 1, oakLight);
  }
  // 12-tread solid oak staircase along East interior wall ascending South to North to Mezzanine
  for (let i = 0; i < 12; i += 1) {
    const ty = GRADE + 1 + Math.round(((i + 1) * (MEZZ_Y - GRADE)) / 12);
    const tz0 = sc(60) - i * 3;
    g.box(B - sc(14), GRADE + 1, tz0, B - 6, ty, tz0 + 2, (i % 2 === 0) ? oakLight : oakPlank);
  }
  // 1F Reception Counter with ledger & brass scales
  g.box(sc(74), GRADE + 1, sc(46), sc(86), GRADE + sc(10), sc(56), oakBeam);
  g.box(sc(73), GRADE + sc(10), sc(45), sc(87), GRADE + sc(11) + 1, sc(57), oakLight);
  g.box(sc(78), GRADE + sc(12), sc(49), sc(82), GRADE + sc(14), sc(52), bronzeCrest);
  g.box(sc(75), GRADE + sc(12), sc(47), sc(77), GRADE + sc(12) + 1, sc(50), parchmentCream);
  // Bounty Strongbox with iron straps & bronze clasp
  g.box(sc(82), GRADE + 1, sc(24), sc(92), GRADE + sc(7), sc(30), ironDark);
  g.box(sc(82), GRADE + sc(4), sc(23), sc(92), GRADE + sc(5) + 1, sc(31), bronzeCrest);
  // Adventurer Briefing Table with pinned campaign map
  g.box(sc(38), GRADE + 1, sc(44), sc(54), GRADE + sc(8), sc(54), oakPlank);
  g.box(sc(41), GRADE + sc(9), sc(46), sc(51), GRADE + sc(9) + 1, sc(52), parchmentCream);
  g.box(sc(43), GRADE + sc(10), sc(48), sc(44), GRADE + sc(10), sc(49), guildCrimson);
  // 2F Mezzanine Scout Gear Rack & Supply Crates
  g.box(sc(34), MEZZ_Y + 1, sc(22), sc(52), MEZZ_Y + sc(10), sc(28), oakBeam);
  g.box(sc(36), MEZZ_Y + sc(11), sc(23), sc(50), MEZZ_Y + sc(13), sc(27), parchmentCream);

  // Interior Warm Hanging Ceiling Lanterns (`emissive_glow` 4x4x4, chained to timber collar beams!)
  g.box(A + 2, PLATE - 3, mezzZ1 - 2, B - 2, PLATE - 1, mezzZ1 + 1, oakBeam);
  g.box(MID_X - 2, PLATE - 11, mezzZ1 - 2, MID_X + 2, PLATE - 7, mezzZ1 + 2, 0xffd066, 'emissive_glow');
  g.box(MID_X - 1, PLATE - 6, mezzZ1 - 1, MID_X, PLATE - 3, mezzZ1, ironDark);
  g.box(MID_X - 2, MEZZ_Y - 11, sc(32), MID_X + 2, MEZZ_Y - 7, sc(34) + 1, 0xffd066, 'emissive_glow');
  g.box(MID_X - 1, MEZZ_Y - 6, sc(33), MID_X, MEZZ_Y - 2, sc(33), ironDark);

  // 10. 4 Crimson-and-Gold Adventurer Guild Banners (`clothParts`, pin: 'top')
  const clothAnchors = [
    { x: MID_X - 21, y: GRADE + sc(25), z: sc(83), w: 0.62, h: 1.35, tint: 0x8f2824, phase: 0.1 },
    { x: MID_X + 21, y: GRADE + sc(25), z: sc(83), w: 0.62, h: 1.35, tint: 0x8f2824, phase: 0.8 },
    { x: sc(30), y: GRADE + sc(22), z: sc(84), w: 0.72, h: 0.95, tint: 0xb8862e, phase: 1.5 },
    { x: MID_X, y: GRADE + sc(25), z: C - 3, w: 0.66, h: 1.25, tint: 0x8f2824, phase: 2.2 },
  ];
  for (const b of clothAnchors) {
    g.box(b.x - 5, b.y, b.z - 1, b.x + 5, b.y + 1, b.z + 1, oakBeam);
    g.box(b.x - 6, b.y, b.z - 1, b.x - 5, b.y + 1, b.z + 1, bronzeCrest);
    g.box(b.x + 5, b.y, b.z - 1, b.x + 6, b.y + 1, b.z + 1, bronzeCrest);
  }

  // Exact tight occupied bounds alignment matching meshWithBakedAO()
  const occ = measureOccupied(g);
  const cx = (occ.minX + occ.maxX + 1) * 0.5;
  const cz = (occ.minZ + occ.maxZ + 1) * 0.5;
  const toX = (x) => +((x - cx) * VS).toFixed(4);
  const toY = (y) => +((y - occ.minY) * VS).toFixed(4);
  const toZ = (z) => +((z - cz) * VS).toFixed(4);

  const glassPanes = Object.freeze(
    glassRecords.map((w) =>
      Object.freeze({
        position: Object.freeze([toX(w.x), toY(w.y), toZ(w.z)]),
        size: Object.freeze([w.w, w.h]),
        rotation: Object.freeze(w.axis === 'x' ? [0, +(Math.PI * 0.5).toFixed(6), 0] : [0, 0, 0]),
        tint: 0xf4e3b5,
        opacity: 0.42,
      })
    )
  );

  const clothParts = Object.freeze(
    clothAnchors.map((b) =>
      Object.freeze({
        position: Object.freeze([
          toX(b.x),
          +(toY(b.y) - b.h * 0.5).toFixed(4),
          toZ(b.z + (b.z > cz ? 0.5 : -0.5)),
        ]),
        size: Object.freeze([b.w, b.h]),
        rotation: Object.freeze([0, 0, 0]),
        tint: b.tint,
        pin: 'top',
        amplitude: 0.08,
        phase: b.phase,
      })
    )
  );

  // Strict v2 waterLayout (1 dry-masonry horse-watering trough pool + 1 brass hand-pump pour flow)
  

  // 11. Build 3 Real Separable Kinetic Sub-Meshes (local coords relative to pivot, localMinY === 0!)
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;

  // Sub-mesh A: Operable Iron-Bound Oak Guild Entry Door Leaf (26x35x3 at VS = 0.0625m)
  const doorGrid = new VoxelCraftGrid(26, 35, 3, { voxelSizeMeters: VS });
  doorGrid.box(0, 0, 0, 25, 34, 2, oakPlank);
  doorGrid.box(0, 0, 0, 2, 34, 2, oakDark);
  doorGrid.box(23, 0, 0, 25, 34, 2, oakDark);
  doorGrid.box(0, 0, 0, 25, 2, 2, oakDark);
  doorGrid.box(0, 32, 0, 25, 34, 2, oakDark);
  // Wrought-iron hinge straps & bronze door-knocker ring
  doorGrid.box(0, 5, 0, 25, 7, 2, ironDark);
  doorGrid.box(0, 27, 0, 25, 29, 2, ironDark);
  doorGrid.box(17, 15, 0, 21, 19, 2, bronzeCrest);
  const doorPivot = Object.freeze([toX(MID_X - 13), toY(GRADE + 1), toZ(D_WALL + 1)]);

  // Sub-mesh B: Swinging Gilt-Bronze Sword-and-Shield Guild Crest Signboard (13x16x4 at VS = 0.0625m)
  const signGrid = new VoxelCraftGrid(13, 16, 4, { voxelSizeMeters: VS });
  signGrid.box(3, 11, 1, 4, 15, 2, ironDark);
  signGrid.box(8, 11, 1, 9, 15, 2, ironDark);
  signGrid.box(1, 1, 0, 11, 10, 3, oakDark);
  signGrid.box(2, 2, 0, 10, 9, 3, guildCrimson);
  signGrid.box(5, 2, 0, 7, 9, 3, bronzeCrest);
  signGrid.box(3, 5, 0, 9, 6, 3, bronzeCrest);
  const signPivot = Object.freeze([toX(MID_X + 24), toY(GRADE + sc(22)), toZ(porchZ0 + 1)]);

  // Sub-mesh C: Wind-Reactive Gilded Guild Weathervane atop Roof Ridge (16x16x5 at VS = 0.0625m)
  const vaneGrid = new VoxelCraftGrid(16, 16, 5, { voxelSizeMeters: VS });
  vaneGrid.box(7, 0, 2, 8, 15, 3, ironDark);
  vaneGrid.box(6, 4, 1, 9, 6, 4, bronzeCrest);
  vaneGrid.box(0, 10, 2, 15, 11, 3, bronzeCrest);
  vaneGrid.box(0, 8, 2, 3, 13, 3, ironDark);
  vaneGrid.box(12, 9, 2, 15, 12, 3, bronzeCrest);
  const vanePivot = Object.freeze([toX(MID_X), toY(RIDGE_Y + 6), toZ(zMid)]);

  const resolvedKineticParts = Object.freeze([
    Object.freeze({ ...kineticParts[0], pivot: doorPivot }),
    Object.freeze({ ...kineticParts[1], pivot: signPivot }),
    Object.freeze({ ...kineticParts[2], pivot: vanePivot }),
  ]);

  ctx?.inspectGrid?.(g, 'root');
  const handle = finish(id, g, { ...ctx, lodLevel }, {
    roughness: 0.78,
    metalness: 0.24,
    groundOffsetY: 0,
    spec,
    facadePlan,
    interiorMeta,
    furnishingMeta,
    atomicSpec,
    glassPanes,
    clothParts,
    kineticParts: resolvedKineticParts,
  });

  const doorNode = buildKineticSubNode(DOOR_NODE, doorGrid, doorPivot, lodLevel);
  const signNode = buildKineticSubNode(SIGN_NODE, signGrid, signPivot, lodLevel);
  const vaneNode = buildKineticSubNode(VANE_NODE, vaneGrid, vanePivot, lodLevel);

  handle.object3D.children = [
    ...(handle.object3D.children ?? []),
    doorNode,
    signNode,
    vaneNode,
  ];
  if (typeof handle.object3D.getObjectByName !== 'function') {
    handle.object3D.getObjectByName = function getObjectByName(targetName) {
      const walk = (node) => {
        if (!node) return null;
        if (node.name === targetName) return node;
        for (const c of (node.children ?? [])) {
          const hit = walk(c);
          if (hit) return hit;
        }
        return null;
      };
      return walk(handle.object3D);
    };
  }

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

function _buildRoomKitBase(...args) {
  const h = _buildDryRaw(...args);
  if (h && typeof h === 'object') {
    h.fluidContainers = fluidContainers;
    h.fluidSources = fluidSources;
    if (h.interiorMeta && typeof h.interiorMeta === 'object' && !Object.isFrozen(h.interiorMeta)) {
      h.interiorMeta.fluidContainers = fluidContainers;
    }
  }
  return h;
}

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0]);
const _ROOMKIT_STATUS = "partial";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10.5,7.875,8.5],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"chamber","x":0,"z":0,"hx":4.2,"hz":3.4,"floorY":0,"ceiling":6.6937}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = _buildRoomKitBase(...args);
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
export const buildVisual = build;
