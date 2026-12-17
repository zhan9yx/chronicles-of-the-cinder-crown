/**
 * @file src/content/packs/settlement_layouts/territory_town_building_kits/p4s2_town_guild_t1.js
 * Phase 4 Wave P4B11 (Seat neon02) Building Asset Upgrade:
 * `c7_town_guild_t1` - 领地公会大厅一阶 / 悬赏联络站 (Bounty Liaison Outpost T1).
 *
 * Architectural & Interactive Upgrades:
 *  - Compact 1.5-story stone-and-timber adventurer guild liaison outpost grounded at
 *    `y = 0` (`11.2m x 7.8m x 9.0m`, VS = 0.1m, front +Z) with a cobblestone courtyard.
 *  - Front (+Z) projecting stone-and-timber gabled porch (`steppedPier` + `archRing`)
 *    with twin wrought-iron guild lanterns (`emissive_glow` >= 2x2x2), a West-front
 *    rain-sheltered oak bounty notice gallery displaying parchment quest writs, and an
 *    East-front horse hitching rail with a dry-masonry horse-watering stone trough
 *    (`waterLayout` v2 pool + brass hand-pump `pour` flow, zero static water voxels).
 *  - West (-X) dressed-stone fireplace with glowing embers (`emissive_glow`) and a
 *    continuous hollow vertical chimney flue rising uninterrupted to the open crown.
 *  - East (+X) timber-framed scout gear alcove, 8 deeply recessed glazed windows
 *    (`glassPanes`), 4 crimson-and-gold guild crest banners (`clothParts`, `pin: 'top'`),
 *    walkable 1F reception hall & briefing table, solid oak stair to 2F mezzanine loft,
 *    and 3 separable kinetic sub-meshes: operable `guild_main_door_leaf` (`actuator`),
 *    oscillating `guild_hanging_crest_sign`, and wind-reactive `guild_roof_weathervane`.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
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

const VS = 0.1; // 0.10m per voxel
const W = 128;
const H = 92;
const D = 108;

const GRADE = 2;
const A = 24;
const B = 96;
const C = 18;
const D_WALL = 70;
const MID_X = 60;
const MEZZ_Y = 32;
const PLATE = 52;
const RIDGE_Y = 74;

// Dry-masonry horse-watering stone trough in East-front forecourt (zero static water voxels)
const POOL_X0 = 84;
const POOL_X1 = 98;
const POOL_Z0 = 78;
const POOL_Z1 = 86;
const POOL_FLOOR_Y = 3;
const POOL_LEVEL_Y = 6;
const POOL_RIM_Y = 8;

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

function addGuildWindow(g, side, wallCoord, uStart, yStart, widthU, heightY, frameCol, sillCol, glassRecords) {
  const uMid = uStart + widthU * 0.5;
  const yMid = yStart + heightY * 0.5;
  if (side === 'front' || side === 'rear') {
    const z0 = wallCoord - 2;
    const z1 = wallCoord + 2;
    g.box(uStart - 1, yStart - 1, z0, uStart + widthU, yStart + heightY, z1, frameCol);
    g.clearBox(uStart, yStart, z0 - 1, uStart + widthU - 1, yStart + heightY - 1, z1 + 1);
    g.box(uStart - 2, yStart - 2, z0 - 1, uStart + widthU + 1, yStart - 1, z1 + 1, sillCol);
    g.box(uStart - 2, yStart + heightY, z0 - 1, uStart + widthU + 1, yStart + heightY + 1, z1 + 1, sillCol);
    const xm = Math.floor(uMid);
    g.box(xm, yStart, wallCoord, xm, yStart + heightY - 1, wallCoord, frameCol);
    glassRecords.push({ axis: 'z', x: uMid, y: yMid, z: wallCoord + 0.5, w: +(widthU * VS).toFixed(3), h: +(heightY * VS).toFixed(3) });
  } else {
    const x0 = wallCoord - 2;
    const x1 = wallCoord + 2;
    g.box(x0, yStart - 1, uStart - 1, x1, yStart + heightY, uStart + widthU, frameCol);
    g.clearBox(x0 - 1, yStart, uStart, x1 + 1, yStart + heightY - 1, uStart + widthU - 1);
    g.box(x0 - 1, yStart - 2, uStart - 2, x1 + 1, yStart - 1, uStart + widthU + 1, sillCol);
    g.box(x0 - 1, yStart + heightY, uStart - 2, x1 + 1, yStart + heightY + 1, uStart + widthU + 1, sillCol);
    const zm = Math.floor(uMid);
    g.box(wallCoord, yStart, zm, wallCoord, yStart + heightY - 1, zm, frameCol);
    glassRecords.push({ axis: 'x', x: wallCoord + 0.5, y: yMid, z: uMid, w: +(widthU * VS).toFixed(3), h: +(heightY * VS).toFixed(3) });
  }
}

export function build(id = entryId, ctx = {}) {
  const g = grid(W, H, D, VS);

  // Immediately evaluated multi-surface palette (17 distinct colors)
  const stoneDeep = paint('ashlar', 0x4b5157);
  const stoneMid = paint('ashlar', 0x6b7278);
  const stoneLight = paint('ashlar', 0x8d9399);
  const stoneQuoin = paint('ashlar', 0xbcb5a6);
  const cobbleYard = paint('ashlar', 0x7a7971);
  const plasterCream = paint('plaster', 0xddd3c0);
  const oakDark = paint('timber', 0x3b281c);
  const oakBeam = paint('timber', 0x543a26);
  const oakPlank = paint('timber', 0x7c5b3e);
  const oakLight = paint('timber', 0xa17c56);
  const slateRoof = paint('tile', 0x384958);
  const slateLight = paint('tile', 0x4f677a);
  const copperTrim = paint('tile', 0x3c7b6d);
  const ironDark = paint('metal', 0x252a32);
  const bronzeCrest = paint('metal', 0xb8903e);
  const parchmentCream = paint('thatch', 0xe8dcb8);
  const guildCrimson = paint('plaster', 0x8f2824);

  // 1. Grounded Cobblestone Courtyard & Dressed-Stone Plinth (y = 0..GRADE=2, solid to y=0)
  g.box(10, 0, 10, 114, 1, 94, stoneDeep);
  g.box(10, GRADE, 10, 114, GRADE, 94, cobbleYard);
  // Main building raised dressed-stone plinth skirt
  g.box(A - 2, 0, C - 2, B + 2, GRADE + 5, D_WALL + 2, stoneMid);
  g.box(A - 3, GRADE + 5, C - 3, B + 3, GRADE + 6, D_WALL + 3, stoneQuoin);
  g.clearBox(A + 3, GRADE + 1, C + 3, B - 3, GRADE + 7, D_WALL - 3);
  // Interior planked guild hall floor (y = GRADE)
  for (let pz = C + 3; pz <= D_WALL - 3; pz += 2) {
    g.box(A + 3, GRADE, pz, B - 3, GRADE, pz + 1, (pz % 4 === 0) ? oakPlank : oakLight);
  }

  // 2. Main 1.5-Story Stone-and-Timber Guild Outpost Shell (x = A..B, z = C..D_WALL, y = 3..PLATE)
  g.box(A, GRADE + 1, C, B, GRADE + 13, D_WALL, stoneLight);
  g.box(A, GRADE + 14, C, B, PLATE, D_WALL, plasterCream);
  g.clearBox(A + 3, GRADE + 1, C + 3, B - 3, PLATE - 1, D_WALL - 3);

  // Corner dressed-stone quoins & dark oak half-timber frame posts + horizontal girts
  for (const [qx, qz] of [[A - 1, C - 1], [B - 2, C - 1], [A - 1, D_WALL - 2], [B - 2, D_WALL - 2]]) {
    g.box(qx, GRADE + 1, qz, qx + 3, GRADE + 15, qz + 3, stoneQuoin);
    g.box(qx, GRADE + 16, qz, qx + 3, PLATE, qz + 3, oakDark);
  }
  for (const px of [38, 48, 72, 82]) {
    g.box(px - 1, GRADE + 14, C - 1, px + 1, PLATE, C + 1, oakBeam);
    g.box(px - 1, GRADE + 14, D_WALL - 1, px + 1, PLATE, D_WALL + 1, oakBeam);
  }
  for (const pz of [34, 54]) {
    g.box(A - 1, GRADE + 14, pz - 1, A + 1, PLATE, pz + 1, oakBeam);
    g.box(B - 1, GRADE + 14, pz - 1, B + 1, PLATE, pz + 1, oakBeam);
  }
  for (const gy of [MEZZ_Y - 1, PLATE - 2]) {
    g.box(A - 1, gy, C - 1, B + 1, gy + 1, C + 1, oakDark);
    g.box(A - 1, gy, D_WALL - 1, B + 1, gy + 1, D_WALL + 1, oakDark);
    g.box(A - 1, gy, C - 1, A + 1, gy + 1, D_WALL + 1, oakDark);
    g.box(B - 1, gy, C - 1, B + 1, gy + 1, D_WALL + 1, oakDark);
  }

  // East (+X) Projecting Timber-Framed Scout Gear Alcove (x = B+1..106, z = 32..56)
  g.box(B + 1, 0, 32, 106, GRADE + 6, 56, stoneMid);
  g.box(B + 1, GRADE + 7, 32, 106, MEZZ_Y + 6, 56, plasterCream);
  g.clearBox(B - 2, GRADE + 1, 35, 103, MEZZ_Y + 4, 53);
  for (let pz = 35; pz <= 53; pz += 2) {
    g.box(B - 2, GRADE, pz, 103, GRADE, pz + 1, oakPlank);
  }
  g.box(104, GRADE + 1, 31, 107, MEZZ_Y + 6, 34, oakDark);
  g.box(104, GRADE + 1, 54, 107, MEZZ_Y + 6, 57, oakDark);
  // Sloped slate lean-to roof over East scout alcove
  for (let dx = 0; dx <= 12; dx += 1) {
    const ry = MEZZ_Y + 13 - Math.floor(dx * 0.6);
    g.box(B + dx, ry, 30, B + dx, ry + 1, 58, (dx % 3 === 0) ? slateLight : slateRoof);
  }

  // 3. Passable Main Front (+Z) Portal, Rear (-Z) Courier Door & Stepped-Pier Gabled Porch
  g.clearBox(MID_X - 8, GRADE + 1, D_WALL - 4, MID_X + 8, GRADE + 24, D_WALL + 4);
  const frontStamp = wallFrame(g, 'front', D_WALL, 0, 0);
  steppedPier(frontStamp, {
    center: MID_X - 11, base: GRADE, spring: GRADE + 17, half: 2,
    stone: stoneMid, trim: stoneQuoin,
  });
  steppedPier(frontStamp, {
    center: MID_X + 11, base: GRADE, spring: GRADE + 17, half: 2,
    stone: stoneMid, trim: stoneQuoin,
  });
  archRing(frontStamp, {
    center: MID_X, spring: GRADE + 16, radius: 9, thickness: 2, depth: 5,
    stone: stoneQuoin, joint: stoneDeep, key: bronzeCrest,
  });

  // Projecting Front (+Z) Timber Gabled Porch Canopy (z = D_WALL+1..84)
  for (const px of [MID_X - 13, MID_X + 13]) {
    g.box(px - 1, GRADE + 1, 80, px + 1, GRADE + 26, 82, oakDark);
    g.box(px - 2, GRADE + 1, 79, px + 2, GRADE + 6, 83, stoneQuoin);
    g.box(px - 1, GRADE + 24, D_WALL + 1, px + 1, GRADE + 26, 82, oakBeam);
  }
  for (let ry = 0; ry <= 10; ry += 1) {
    const hw = 16 - ry;
    g.box(MID_X - hw, GRADE + 26 + ry, D_WALL + 1, MID_X - hw + 2, GRADE + 27 + ry, 84, (ry % 3 === 0) ? slateLight : slateRoof);
    g.box(MID_X + hw - 2, GRADE + 26 + ry, D_WALL + 1, MID_X + hw, GRADE + 27 + ry, 84, (ry % 3 === 0) ? slateLight : slateRoof);
  }
  g.box(MID_X - 1, GRADE + 36, D_WALL, MID_X + 1, GRADE + 38, 85, copperTrim);
  // Projecting iron bracket on SE porch post for swinging guild crest sign
  g.box(MID_X + 13, GRADE + 31, 80, MID_X + 16, GRADE + 32, 82, ironDark);

  // Twin Front Porch Wrought-Iron Guild Lanterns (`emissive_glow` 3x3x3, solidly seated!)
  for (const lx of [MID_X - 13, MID_X + 13]) {
    g.box(lx - 2, GRADE + 17, 83, lx + 2, GRADE + 18, 86, ironDark);
    g.box(lx - 1, GRADE + 19, 83, lx + 1, GRADE + 21, 85, 0xffd066, 'emissive_glow');
    g.box(lx - 2, GRADE + 22, 82, lx + 2, GRADE + 23, 86, bronzeCrest);
  }

  // Rear (-Z) Passable Courier Exit Doorway
  g.clearBox(MID_X - 6, GRADE + 1, C - 4, MID_X + 6, GRADE + 23, C + 4);
  g.box(MID_X - 8, GRADE + 1, C - 2, MID_X - 7, GRADE + 24, C + 2, stoneQuoin);
  g.box(MID_X + 7, GRADE + 1, C - 2, MID_X + 8, GRADE + 24, C + 2, stoneQuoin);
  g.box(MID_X - 8, GRADE + 23, C - 2, MID_X + 8, GRADE + 25, C + 2, oakDark);

  // 4. Recessed Glazed Windows on All Four Facades (8 glassPanes)
  const glassRecords = [];
  addGuildWindow(g, 'front', D_WALL, 31, GRADE + 12, 8, 12, oakDark, stoneQuoin, glassRecords);
  addGuildWindow(g, 'front', D_WALL, 81, GRADE + 12, 8, 12, oakDark, stoneQuoin, glassRecords);
  addGuildWindow(g, 'front', D_WALL, 33, MEZZ_Y + 5, 7, 10, oakDark, stoneQuoin, glassRecords);
  addGuildWindow(g, 'front', D_WALL, 80, MEZZ_Y + 5, 7, 10, oakDark, stoneQuoin, glassRecords);
  addGuildWindow(g, 'rear', C, 32, GRADE + 12, 8, 12, oakDark, stoneQuoin, glassRecords);
  addGuildWindow(g, 'rear', C, 80, GRADE + 12, 8, 12, oakDark, stoneQuoin, glassRecords);
  addGuildWindow(g, 'left', A, 25, GRADE + 14, 7, 11, oakDark, stoneQuoin, glassRecords);
  addGuildWindow(g, 'right', 105, 40, GRADE + 13, 8, 11, oakDark, stoneQuoin, glassRecords);

  // 5. West (-X) Dressed-Stone Hearth & TRUE Continuous Vertical Hollow Chimney Flue
  const chX0 = 15, chX1 = 25, chZ0 = 40, chZ1 = 54;
  g.box(chX0, 0, chZ0, chX1, GRADE + 28, chZ1, stoneMid);
  g.box(chX0 + 1, GRADE + 29, chZ0 + 1, chX1 - 1, 76, chZ1 - 1, stoneLight);
  g.box(chX0, 73, chZ0, chX1, 74, chZ1, copperTrim);
  g.box(chX0, 75, chZ0, chX1, 76, chZ1, stoneQuoin);
  // Interior firebox opening facing East (+X) & glowing embers (`emissive_glow` 4x3x4, seated on hearth!)
  g.clearBox(chX0 + 3, GRADE + 1, chZ0 + 3, chX1 + 4, GRADE + 14, chZ1 - 3);
  g.box(chX0 + 3, GRADE + 1, chZ0 + 5, chX0 + 6, GRADE + 3, chZ1 - 5, 0xff8c2e, 'emissive_glow');
  // Continuous unobstructed vertical hollow through-flue straight out chimney crown
  g.clearBox(chX0 + 4, GRADE + 5, chZ0 + 5, chX1 - 3, 80, chZ1 - 5);

  // 6. Steep Pitched Slate-Shingle Gable Roof (East-West ridge at z = 44, y = PLATE..RIDGE_Y)
  const zMid = Math.floor((C + D_WALL) * 0.5); // 44
  const halfSpan = (D_WALL - C) * 0.5 + 4; // 30
  const rise = RIDGE_Y - PLATE; // 22
  // West & East gable end triangles
  for (let y = PLATE + 1; y <= RIDGE_Y - 1; y += 1) {
    const t = (y - PLATE) / rise;
    const hw = Math.max(1, Math.round((1 - t) * ((D_WALL - C) * 0.5)));
    g.box(A, y, zMid - hw, A + 2, y, zMid + hw, plasterCream);
    g.box(B - 2, y, zMid - hw, B, y, zMid + hw, plasterCream);
  }
  // Roof slopes
  for (let y = PLATE - 1; y <= RIDGE_Y; y += 1) {
    const t = Math.max(0, (y - PLATE) / rise);
    const span = Math.max(1, Math.round((1 - t) * halfSpan));
    const zn = zMid - span;
    const zs = zMid + span;
    const col = (y % 3 === 0) ? slateLight : slateRoof;
    g.box(A - 4, y, zn, B + 4, y, zn + 2, col);
    g.box(A - 4, y, zs - 2, B + 4, y, zs, col);
  }
  g.box(A - 5, RIDGE_Y, zMid - 1, B + 5, RIDGE_Y + 2, zMid + 1, copperTrim);
  // Roof finial pedestal on ridge for wind weathervane
  g.box(MID_X - 1, RIDGE_Y + 2, zMid - 1, MID_X + 1, RIDGE_Y + 4, zMid + 1, bronzeCrest);

  // 7. West-Front Rain-Sheltered Bounty Notice Gallery (`x = 18..42, z = 76..86`)
  g.box(20, GRADE + 1, 79, 22, GRADE + 23, 81, oakDark);
  g.box(38, GRADE + 1, 79, 40, GRADE + 23, 81, oakDark);
  g.box(22, GRADE + 7, 79, 38, GRADE + 20, 80, oakBeam);
  // Pinned parchment quest notices + crimson guild seal header
  g.box(24, GRADE + 14, 81, 28, GRADE + 18, 81, parchmentCream);
  g.box(30, GRADE + 14, 81, 36, GRADE + 18, 81, parchmentCream);
  g.box(25, GRADE + 9, 81, 30, GRADE + 12, 81, parchmentCream);
  g.box(32, GRADE + 9, 81, 36, GRADE + 13, 81, parchmentCream);
  g.box(22, GRADE + 20, 79, 38, GRADE + 21, 81, guildCrimson);
  // Small pitched rain canopy over notice board + hanging warm lamp (connected to canopy!)
  for (let k = 0; k <= 4; k += 1) {
    g.box(18, GRADE + 22 + k, 75 + k, 42, GRADE + 23 + k, 85 - k, (k % 2 === 0) ? slateLight : slateRoof);
  }
  g.box(29, GRADE + 20, 82, 31, GRADE + 22, 83, 0xffd066, 'emissive_glow');

  // 8. East-Front Hitching Rail & Dry-Masonry Horse-Watering Stone Trough (ZERO static water voxels!)
  g.box(76, GRADE + 1, 88, 77, GRADE + 10, 89, oakDark);
  g.box(102, GRADE + 1, 88, 103, GRADE + 10, 89, oakDark);
  g.box(76, GRADE + 9, 88, 103, GRADE + 10, 89, oakBeam);
  // Dry-masonry stone watering trough (`x = 84..98, z = 78..86`)
  g.box(POOL_X0, GRADE + 1, POOL_Z0, POOL_X1, POOL_RIM_Y, POOL_Z1, stoneMid);
  g.clearBox(POOL_X0 + 2, POOL_FLOOR_Y + 1, POOL_Z0 + 2, POOL_X1 - 2, POOL_RIM_Y + 2, POOL_Z1 - 2);
  g.box(POOL_X0, POOL_RIM_Y, POOL_Z0, POOL_X1, POOL_RIM_Y, POOL_Z0 + 1, stoneQuoin);
  g.box(POOL_X0, POOL_RIM_Y, POOL_Z1 - 1, POOL_X1, POOL_RIM_Y, POOL_Z1, stoneQuoin);
  // Brass hand-pump stand on North rim of trough (waterLayout v2 pour source)
  g.box(90, GRADE + 1, POOL_Z0 - 2, 92, GRADE + 12, POOL_Z0, ironDark);
  g.box(90, GRADE + 10, POOL_Z0, 92, GRADE + 11, POOL_Z0 + 2, bronzeCrest);

  // 9. Walkable 1.5-Story Guild Interior (Counter, Briefing Table, Strongbox, Stair & Mezzanine)
  // Mezzanine oak deck on North half (z = C+3..44, y = MEZZ_Y-1..MEZZ_Y) + railing
  g.box(A + 3, MEZZ_Y - 1, C + 3, B - 3, MEZZ_Y, 44, oakPlank);
  g.box(A + 3, MEZZ_Y + 1, 43, B - 16, MEZZ_Y + 8, 44, oakBeam);
  g.clearBox(A + 6, MEZZ_Y + 2, 43, B - 19, MEZZ_Y + 6, 44);
  // 10-tread oak staircase along East interior wall ascending South to North to Mezzanine
  for (let i = 0; i < 10; i += 1) {
    const ty = GRADE + 1 + (i + 1) * 3;
    const tz0 = 60 - i * 2;
    g.box(B - 14, GRADE + 1, tz0, B - 4, ty, tz0 + 1, oakLight);
  }
  // 1F Reception Counter, Bounty Strongbox & Adventurer Briefing Table
  g.box(74, GRADE + 1, 46, 86, GRADE + 10, 56, oakBeam);
  g.box(73, GRADE + 10, 45, 87, GRADE + 11, 57, oakLight);
  g.box(78, GRADE + 12, 49, 82, GRADE + 14, 52, bronzeCrest);
  g.box(82, GRADE + 1, 24, 92, GRADE + 7, 30, ironDark);
  g.box(82, GRADE + 4, 23, 92, GRADE + 5, 31, bronzeCrest);
  g.box(38, GRADE + 1, 44, 54, GRADE + 8, 54, oakPlank);
  g.box(41, GRADE + 9, 46, 51, GRADE + 9, 52, parchmentCream);
  // 2F Mezzanine Scout Gear Rack & Supply Crates
  g.box(34, MEZZ_Y + 1, 22, 52, MEZZ_Y + 10, 28, oakBeam);
  g.box(36, MEZZ_Y + 11, 23, 50, MEZZ_Y + 13, 27, parchmentCream);

  // Interior Warm Hanging Ceiling Lanterns (`emissive_glow` 3x3x3, chained to timber collar beams!)
  g.box(A + 1, PLATE - 2, 43, B - 1, PLATE - 1, 45, oakBeam);
  g.box(MID_X - 1, PLATE - 7, 43, MID_X + 1, PLATE - 5, 45, 0xffd066, 'emissive_glow');
  g.box(MID_X, PLATE - 4, 44, MID_X, PLATE - 2, 44, ironDark);
  g.box(MID_X - 1, MEZZ_Y - 7, 32, MID_X + 1, MEZZ_Y - 5, 34, 0xffd066, 'emissive_glow');
  g.box(MID_X, MEZZ_Y - 4, 33, MID_X, MEZZ_Y, 33, ironDark);

  // 10. 4 Crimson-and-Gold Adventurer Guild Banners (`clothParts`, pin: 'top')
  const clothAnchors = [
    { x: MID_X - 13, y: GRADE + 25, z: 83, w: 0.62, h: 1.35, tint: 0x8f2824, phase: 0.1 },
    { x: MID_X + 13, y: GRADE + 25, z: 83, w: 0.62, h: 1.35, tint: 0x8f2824, phase: 0.8 },
    { x: 30, y: GRADE + 22, z: 84, w: 0.72, h: 0.95, tint: 0xb8862e, phase: 1.5 },
    { x: MID_X, y: GRADE + 25, z: C - 2, w: 0.66, h: 1.25, tint: 0x8f2824, phase: 2.2 },
  ];
  for (const b of clothAnchors) {
    g.box(b.x - 3, b.y, b.z - 1, b.x + 3, b.y + 1, b.z + 1, oakBeam);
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
  const waterLayout = Object.freeze({
    version: 2,
    pools: Object.freeze([
      Object.freeze({
        id: 'guild_horse_trough',
        outlineXZ: Object.freeze([
          Object.freeze([toX(POOL_X0 + 1.5), toZ(POOL_Z0 + 1.5)]),
          Object.freeze([toX(POOL_X1 - 1.5), toZ(POOL_Z0 + 1.5)]),
          Object.freeze([toX(POOL_X1 - 1.5), toZ(POOL_Z1 - 1.5)]),
          Object.freeze([toX(POOL_X0 + 1.5), toZ(POOL_Z1 - 1.5)]),
        ]),
        bottomY: toY(POOL_FLOOR_Y),
        levelY: toY(POOL_LEVEL_Y),
        rimY: toY(POOL_RIM_Y),
        waveM: 0.02,
      }),
    ]),
    flows: Object.freeze([
      Object.freeze({
        id: 'hitching_pump_pour',
        kind: 'pour',
        source: Object.freeze([toX(91), toY(GRADE + 10), toZ(POOL_Z0 + 2)]),
        receiver: 'guild_horse_trough',
        landingXZ: Object.freeze([toX(91), toZ(POOL_Z0 + 4)]),
        widthM: 0.14,
      }),
    ]),
  });

  // 11. Build 3 Real Separable Kinetic Sub-Meshes (local coords relative to pivot, localMinY === 0!)
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;

  // Sub-mesh A: Operable Iron-Bound Oak Guild Entry Door Leaf (16x22x2)
  const doorGrid = new VoxelCraftGrid(16, 22, 2, { voxelSizeMeters: VS });
  doorGrid.box(0, 0, 0, 15, 21, 1, oakPlank);
  doorGrid.box(0, 0, 0, 1, 21, 1, oakDark);
  doorGrid.box(14, 0, 0, 15, 21, 1, oakDark);
  doorGrid.box(0, 3, 0, 15, 4, 1, ironDark);
  doorGrid.box(0, 17, 0, 15, 18, 1, ironDark);
  doorGrid.box(11, 10, 0, 13, 12, 1, bronzeCrest);
  const doorPivot = Object.freeze([toX(MID_X - 8), toY(GRADE + 1), toZ(D_WALL + 1)]);

  // Sub-mesh B: Swinging Gilt-Bronze Sword-and-Shield Guild Crest Signboard (8x10x3)
  const signGrid = new VoxelCraftGrid(8, 10, 3, { voxelSizeMeters: VS });
  signGrid.box(3, 7, 1, 4, 9, 1, ironDark);
  signGrid.box(1, 1, 0, 6, 6, 2, oakDark);
  signGrid.box(2, 2, 0, 5, 5, 2, guildCrimson);
  signGrid.box(3, 2, 0, 4, 5, 2, bronzeCrest);
  const signPivot = Object.freeze([toX(MID_X + 15), toY(GRADE + 22), toZ(81)]);

  // Sub-mesh C: Wind-Reactive Gilded Guild Weathervane atop Roof Ridge (10x10x4)
  const vaneGrid = new VoxelCraftGrid(10, 10, 4, { voxelSizeMeters: VS });
  vaneGrid.box(4, 0, 1, 5, 9, 2, ironDark);
  vaneGrid.box(0, 6, 1, 9, 7, 2, bronzeCrest);
  vaneGrid.box(0, 5, 1, 2, 8, 2, ironDark);
  vaneGrid.box(7, 5, 1, 9, 8, 2, bronzeCrest);
  const vanePivot = Object.freeze([toX(MID_X), toY(RIDGE_Y + 4), toZ(zMid)]);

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
    waterLayout,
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
