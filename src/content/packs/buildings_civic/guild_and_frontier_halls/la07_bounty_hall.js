/**
 * @file src/content/packs/buildings_civic/guild_and_frontier_halls/la07_bounty_hall.js
 * Unified Single Gold Version (`VS = 0.0625m`, Zero-`matte_voxel` PBR):
 * `c6_guild_bounty_board_hall` (悬赏大厅 / Guild Bounty Hall).
 *
 * Frontier Morningstar oak-and-ashlar guild architecture:
 * - Grounded ashlar masonry base (`stone` / `ashlar`) with stepped stone piers, voussoir
 *   portal arches, mossy plinth tufts (`foliage`), and forest-green shuttered leaded windows
 *   (`glassPanes`, `occludedGlassCount === 0`).
 * - Jettied 2nd-floor half-timbered oak-and-plaster facade (`timber` / `plaster`) with
 *   diagonal braces, proclamation balcony, and timber-balustraded quest-master mezzanine.
 * - Deep covered front bounty-board porch with grounded oak columns, cross-gable hood,
 *   hanging forged-iron storm lanterns (`iron` / `emissive_lamp`), and twin pine notice
 *   boards covered in 3D pinned parchment commission sheets (`fabric`).
 * - Pitched slate-shingle gable roof (`tile`) with four timber dormers, louvered ridge vent
 *   cupola with copper-brass cap (`brass`), six pinned crimson-and-gold guild banners
 *   (`clothParts`, `0.00 vox` pin gap), and a west stone hearth with a continuous hollow
 *   vertical chimney flue through the crown and continuous 30-step interior oak staircase
 *   (`levels_disconnected = 0`).
 */

import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c6_guild_bounty_board_hall';
export const entryId = id;

const VOXEL_SIZE = 1 / 16; // 0.0625m
const DIM_X = 216;
const DIM_Y = 176;
const DIM_Z = 184;

// Canonical semantic materials (docs/architecture_research/semantic_material_table.json)
const MAT_STONE = 'stone';
const MAT_ASHLAR = 'ashlar';
const MAT_PLASTER = 'plaster';
const MAT_TIMBER = 'timber';
const MAT_TILE = 'tile';
const MAT_FABRIC = 'fabric';
const MAT_FOLIAGE = 'foliage';
const MAT_IRON = 'iron';
const MAT_BRASS = 'brass';
const MAT_LAMP = 'emissive_lamp';

export const facadePlan = Object.freeze({
  a: 18,
  b: 197,
  c: 20,
  d: 132,
  grade: 8,
  plate: 114,
});

const FLOOR1_Y = facadePlan.grade; // 8 -> 0.50m
const FLOOR2_Y = 68; // 4.25m (slab y = 66..68, clear ground height 9..65 = 3.5625m)
const PLATE_Y = facadePlan.plate; // 114 -> 7.125m

// Exact tight occupied center (minVX=7, maxVX=207 -> cx=107.5; minVZ=11, maxVZ=183 -> cz=97.5)
const STATIC_CX = 107.5;
const STATIC_CZ = 97.5;

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => +n.toFixed(4);
const toLX = (gx, cx = STATIC_CX) => r4((gx - cx) * VOXEL_SIZE);
const toLY = (gy) => r4(gy * VOXEL_SIZE);
const toLZ = (gz, cz = STATIC_CZ) => r4((gz - cz) * VOXEL_SIZE);

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([
    r3((FLOOR2_Y - 2 - FLOOR1_Y) * VOXEL_SIZE),
    r3((PLATE_Y - FLOOR2_Y) * VOXEL_SIZE),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'ground_bounty_main_hall',
      name: '一楼悬赏大厅',
      floor: 1,
      floorYMeters: r3(FLOOR1_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 25, x1: 190, y0: 9, y1: 65, z0: 56, z1: 125 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'ground_clerk_counter_zone',
      name: '一楼书记官核验柜台区',
      floor: 1,
      floorYMeters: r3(FLOOR1_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 122, x1: 190, y0: 9, y1: 65, z0: 26, z1: 55 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'front_bounty_board_porch',
      name: '南侧悬赏榜廊',
      floor: 1,
      floorYMeters: r3(FLOOR1_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 22, x1: 193, y0: 9, y1: 56, z0: 134, z1: 173 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'second_questmaster_mezzanine',
      name: '二楼悬赏官木栏夹层',
      floor: 2,
      floorYMeters: r3(FLOOR2_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 25, x1: 190, y0: 69, y1: 113, z0: 26, z1: 125 }),
      walkable: true,
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'stair_f1_to_f2_northwest',
      fromFloor: 1,
      toFloor: 2,
      boundsVoxels: Object.freeze({ x0: 36, x1: 54, y0: FLOOR1_Y, y1: FLOOR2_Y, z0: 36, z1: 98 }),
      direction: 'north',
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'main_south_portal',
      face: 'front',
      floor: 1,
      clearWidthMeters: r3(48 * VOXEL_SIZE),
      clearHeightMeters: r3(52 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 84, x1: 131, y0: 9, y1: 60, z0: 125, z1: 135 }),
    }),
    Object.freeze({
      id: 'rear_service_portal',
      face: 'rear',
      floor: 1,
      clearWidthMeters: r3(28 * VOXEL_SIZE),
      clearHeightMeters: r3(44 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 94, x1: 121, y0: 9, y1: 52, z0: 18, z1: 27 }),
    }),
    Object.freeze({
      id: 'second_balcony_door',
      face: 'front',
      floor: 2,
      clearWidthMeters: r3(20 * VOXEL_SIZE),
      clearHeightMeters: r3(36 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 98, x1: 117, y0: 69, y1: 104, z0: 125, z1: 136 }),
    }),
  ]),
  flueChannels: Object.freeze([
    Object.freeze({
      id: 'west_hearth_main_flue',
      hearthBoundsVoxels: Object.freeze({ x0: 18, x1: 34, y0: 9, y1: 34, z0: 68, z1: 86 }),
      shaftBoundsVoxels: Object.freeze({ x0: 13, x1: 18, y0: 18, y1: 163, z0: 74, z1: 80 }),
      hollow: true,
    }),
  ]),
});

export const frontageSpec = Object.freeze({
  frontageWidthM: 12.5625,
  depthM: 10.8125,
  storeyHeightsM: Object.freeze([3.625, 2.875]),
  streetNormal: Object.freeze([0, 0, 1]),
  joinEdges: Object.freeze([
    Object.freeze({ side: 'left', kind: 'detached_chimney_flank', offsetM: toLX(18) }),
    Object.freeze({ side: 'right', kind: 'street_gable_flank', offsetM: toLX(198) }),
  ]),
  entranceSockets: Object.freeze(['sock_guild_south_portal']),
  foundationFootprint: Object.freeze([
    Object.freeze([toLX(14), toLZ(16)]),
    Object.freeze([toLX(202), toLZ(16)]),
    Object.freeze([toLX(202), toLZ(176)]),
    Object.freeze([toLX(14), toLZ(176)]),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({ face: 'front', material: MAT_ASHLAR, relief: 'porch_bounty_arcade' }),
    Object.freeze({ face: 'rear', material: MAT_PLASTER, relief: 'half_timber_mezzanine' }),
  ]),
  fixtureSockets: Object.freeze(['sock_porch_bounty_notice_board', 'sock_porch_bounty_lanterns']),
  awningClearanceM: r4(42 * VOXEL_SIZE),
});

export const spec = Object.freeze({
  id: entryId,
  name: '悬赏大厅',
  nameEn: 'Guild Bounty Hall',
  lore: '晨间总挤满接单小队的双层橡木石砌大厅，门廊立着贴满羊皮委托单的松木榜牌，柜台内书记官正核验魔兽讨伐印信。',
  category: 'complex',
  baseClass: 'ArchitecturalComplexBase',
  complexCategory: 'town',
  polityId: 'kingdom_morningstar',
  stories: 2,
  footprintW: 12.5625,
  footprintD: 10.8125,
  wallHeightM: 10.4375,
  doorClearWidthM: 3.0,
  doorClearHeightM: 3.25,
  roofStyle: 'gable_pitched',
  massingTopology: 'T_junction',
  signatureFeature: 'bounty_pavilion',
  voxelSizeMeters: VOXEL_SIZE,
  tags: Object.freeze(['buildings_civic', 'adventurer_guild', 'bounty_hall', 'domain_core', 'complex']),
  frontageSpec,
});

export const moduleMeta = Object.freeze({
  entryId,
  id,
  voxelSizeMeters: VOXEL_SIZE,
  frontageSpec,
});

export const kineticParts = Object.freeze([]);

function makeSocket(sockId, kind, label, approach, contact, exit) {
  return Object.freeze({
    id: sockId,
    kind,
    label,
    approachLocal: Object.freeze({ position: Object.freeze({ x: approach[0], y: approach[1], z: approach[2] }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: contact[0], y: contact[1], z: contact[2] }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: exit[0], y: exit[1], z: exit[2] }) }),
  });
}

export const interactionSockets = Object.freeze([
  makeSocket(
    'sock_guild_south_portal',
    'door_entry',
    '公会悬赏大厅正门',
    [toLX(108), toLY(0), toLZ(184)],
    [toLX(108), toLY(FLOOR1_Y), toLZ(132)],
    [toLX(108), toLY(FLOOR1_Y), toLZ(118)],
  ),
  makeSocket(
    'sock_porch_bounty_notice_board',
    'text_lectern',
    '门廊巨型悬赏告示木牌',
    [toLX(51), toLY(FLOOR1_Y), toLZ(168)],
    [toLX(51), toLY(FLOOR1_Y + 20), toLZ(160)],
    [toLX(51), toLY(FLOOR1_Y), toLZ(170)],
  ),
  makeSocket(
    'sock_clerk_bounty_ledger',
    'clue_desk',
    '一层书记官赏金核验柜台',
    [toLX(156), toLY(FLOOR1_Y), toLZ(62)],
    [toLX(156), toLY(FLOOR1_Y + 17), toLZ(50)],
    [toLX(156), toLY(FLOOR1_Y), toLZ(66)],
  ),
  makeSocket(
    'sock_porch_bounty_lanterns',
    'hearth_light',
    '告示牌暖光提灯与西墙石壁炉',
    [toLX(44), toLY(FLOOR1_Y), toLZ(77)],
    [toLX(30), toLY(FLOOR1_Y + 10), toLZ(77)],
    [toLX(48), toLY(FLOOR1_Y), toLZ(77)],
  ),
  makeSocket(
    'sock_bounty_strongbox_storage',
    'storage',
    '一层赏金铁箍金库箱',
    [toLX(172), toLY(FLOOR1_Y), toLZ(42)],
    [toLX(180), toLY(FLOOR1_Y + 8), toLZ(32)],
    [toLX(170), toLY(FLOOR1_Y), toLZ(44)],
  ),
  makeSocket(
    'sock_hunter_briefing_table',
    'workstation',
    '二层猎手简报与装备整备桌',
    [toLX(147), toLY(FLOOR2_Y), toLZ(60)],
    [toLX(147), toLY(FLOOR2_Y + 13), toLZ(47)],
    [toLX(147), toLY(FLOOR2_Y), toLZ(64)],
  ),
  makeSocket(
    'sock_hunter_rest_bench',
    'bed_rest',
    '二层值班赏金猎手休憩榻',
    [toLX(66), toLY(FLOOR2_Y), toLZ(50)],
    [toLX(56), toLY(FLOOR2_Y + 8), toLZ(50)],
    [toLX(68), toLY(FLOOR2_Y), toLZ(50)],
  ),
]);

export const furnishingMeta = Object.freeze({
  culture: 'morningstar',
  wealthTier: 3,
  theme: 'guild_bounty_board_hall',
  storageProfile: Object.freeze({
    kind: 'bounty_hall_strongbox',
    slots: 12,
  }),
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'guild_south_portal',
      kind: 'door',
      socket: 'sock_guild_south_portal',
      at: Object.freeze([toLX(108), toLY(FLOOR1_Y), toLZ(132)]),
    }),
    Object.freeze({
      id: 'porch_bounty_notice_board',
      kind: 'text',
      socket: 'sock_porch_bounty_notice_board',
      at: Object.freeze([toLX(51), toLY(FLOOR1_Y + 20), toLZ(160)]),
    }),
    Object.freeze({
      id: 'clerk_bounty_ledger',
      kind: 'clue',
      socket: 'sock_clerk_bounty_ledger',
      at: Object.freeze([toLX(156), toLY(FLOOR1_Y + 17), toLZ(50)]),
    }),
    Object.freeze({
      id: 'porch_bounty_lanterns',
      kind: 'light',
      socket: 'sock_porch_bounty_lanterns',
      at: Object.freeze([toLX(30), toLY(FLOOR1_Y + 10), toLZ(77)]),
    }),
    Object.freeze({
      id: 'bounty_strongbox_storage',
      kind: 'storage',
      slots: 12,
      accepts: Object.freeze(['coin', 'bounty_writ', 'supply', 'goods']),
      socket: 'sock_bounty_strongbox_storage',
      at: Object.freeze([toLX(180), toLY(FLOOR1_Y + 8), toLZ(32)]),
    }),
    Object.freeze({
      id: 'hunter_briefing_table',
      kind: 'station',
      domain: 'bounty_briefing',
      socket: 'sock_hunter_briefing_table',
      at: Object.freeze([toLX(147), toLY(FLOOR2_Y + 13), toLZ(47)]),
    }),
    Object.freeze({
      id: 'hunter_rest_bench',
      kind: 'rest',
      socket: 'sock_hunter_rest_bench',
      at: Object.freeze([toLX(56), toLY(FLOOR2_Y + 8), toLZ(50)]),
    }),
  ]),
});

function buildPalette() {
  const ashlarStones = [0x8a9099, 0x7c838d, 0x959aa3, 0x727882];
  const plasterTones = [0xded6c6, 0xd4cbb8, 0xe4ddd0];
  const shingleTones = [0x4b5663, 0x556270, 0x3f4954, 0x5d6a78];

  const ashlarCourse = (x, y, z) => {
    const course = Math.floor(y / 10);
    if (y % 10 === 0) return 0x4b515a;
    const block = Math.floor((x + z + (course % 2) * 9) / 18);
    return ashlarStones[((block * 3 + course * 5) % ashlarStones.length + ashlarStones.length) % ashlarStones.length];
  };

  const plasterWall = (x, y, z) => {
    const band = Math.floor((x + z) / 24) + Math.floor(y / 16);
    return plasterTones[((band % plasterTones.length) + plasterTones.length) % plasterTones.length];
  };

  const floorChecker = (x, y, z) => {
    const tx = Math.floor(x / 10);
    const tz = Math.floor(z / 10);
    return (tx + tz) % 2 === 0 ? 0xb89b78 : 0x8f7353;
  };

  const porchFlagstone = (x, y, z) => {
    const tx = Math.floor(x / 12);
    const tz = Math.floor(z / 12);
    return (tx + tz) % 2 === 0 ? 0x6d737d : 0x5c626c;
  };

  const slateShingle = (x, y, z) => {
    const row = Math.floor(z / 6);
    const col = Math.floor((x + (row % 2) * 5) / 12);
    return shingleTones[((col * 3 + row * 7) % shingleTones.length + shingleTones.length) % shingleTones.length];
  };

  const qBlock = (tones, sx = 8, sy = 8, sz = 8) => (x, y, z) => {
    const h = Math.floor(x / sx) * 3 + Math.floor(y / sy) * 5 + Math.floor(z / sz) * 7;
    return tones[((h % tones.length) + tones.length) % tones.length];
  };

  return {
    foundationA: qBlock([0x565d66, 0x4f565f, 0x5d646e], 10, 6, 10),
    foundationB: qBlock([0x434952, 0x3d434b, 0x494f59], 10, 6, 10),
    mossPlinth: qBlock([0x4f634b, 0x465942], 4, 4, 4),
    mossDark: qBlock([0x3b4d38, 0x344531], 4, 4, 4),
    threshold: qBlock([0x6d737d, 0x656b75], 10, 4, 10),
    quoinLight: qBlock([0x9ea3ac, 0x959aa3], 8, 8, 8),
    quoinMid: qBlock([0x8a9099, 0x818790], 8, 8, 8),
    quoinDark: qBlock([0x646b75, 0x5c636d], 8, 8, 8),
    cornice: qBlock([0xb7b2a6, 0xaea99d], 10, 4, 10),
    ashlarCourse,
    ashlarFine: paint('ashlar', 0x8a9099),
    plasterWall,
    plasterInt: qBlock([0xd8d0c0, 0xd1c8b7], 16, 12, 16),
    plasterShadow: 0xc4b9a5,
    oakDark: qBlock([0x573d29, 0x4f3724, 0x5e422d], 8, 8, 8),
    oakMid: qBlock([0x7d5333, 0x744c2e, 0x855937], 8, 8, 8),
    oakLight: qBlock([0xa67c52, 0x9c744c], 8, 8, 8),
    oakGrain: paint('timber', 0x6e4b2e),
    pineBoard: qBlock([0xc9a36a, 0xc09a62], 8, 6, 8),
    parchment: 0xebe2d0,
    parchmentAged: 0xdccaa8,
    waxRed: 0xa82d26,
    inkDark: 0x342a22,
    floorChecker,
    porchFlagstone,
    oakFloor: (x, y, z) => (Math.floor(x / 8) % 2 === 0 ? 0x8f6743 : 0x7d5333),
    shutter: qBlock([0x3b5949, 0x355142], 6, 8, 6),
    shutterTrim: 0x2a4034,
    roofMain: slateShingle,
    roofDark: qBlock([0x38414b, 0x333b44], 12, 8, 12),
    roofLight: qBlock([0x6c7a89, 0x647280], 10, 8, 10),
    roofRidge: qBlock([0x8c7853, 0x826f4c], 10, 6, 10),
    roofTile: paint('tile', 0x4b5663),
    iron: qBlock([0x2d323a, 0x282d35], 6, 6, 6),
    brass: qBlock([0xd4a44c, 0xc89944], 6, 6, 6),
    copper: qBlock([0x8c6244, 0x825a3e], 8, 6, 8),
    crimson: 0x9c362b,
    bannerGold: 0xd4a44c,
    lanternGlow: 0xffc44d,
    hearthEmber: 0xe86b2a,
    foliageGreen: qBlock([0x4a7d44, 0x42723d, 0x52884b], 4, 4, 4),
    foliageDark: qBlock([0x2f542b, 0x294b25], 4, 4, 4),
  };
}

function semanticWallFrame(g, face, plane, defaultMat = MAT_ASHLAR) {
  const raw = wallFrame(g, face, plane);
  return (u0, v0, d0, u1, v1, d1, col, mat) => raw(u0, v0, d0, u1, v1, d1, col, mat || defaultMat);
}

function measureOccupiedBounds(g) {
  let minVX = g.dimX;
  let minVY = g.dimY;
  let minVZ = g.dimZ;
  let maxVX = -1;
  let maxVY = -1;
  let maxVZ = -1;
  for (let y = 0; y < g.dimY; y += 1) {
    for (let z = 0; z < g.dimZ; z += 1) {
      const base = y * g._strideY + z * g._strideZ;
      for (let x = 0; x < g.dimX; x += 1) {
        if (g.cells[base + x] !== 0) {
          if (x < minVX) minVX = x;
          if (y < minVY) minVY = y;
          if (z < minVZ) minVZ = z;
          if (x > maxVX) maxVX = x;
          if (y > maxVY) maxVY = y;
          if (z > maxVZ) maxVZ = z;
        }
      }
    }
  }
  return { minVX, minVY, minVZ, maxVX, maxVY, maxVZ };
}

function stampWallLantern(g, x, y, z, P, dx = 0, dz = 1) {
  g.box(x - 1, y + 6, z - 1, x + 1, y + 8, z + 1, P.iron, MAT_IRON);
  for (let i = 1; i <= 5; i += 1) {
    g.box(x + dx * i, y + 7, z + dz * i, x + dx * i, y + 8, z + dz * i, P.iron, MAT_IRON);
  }
  const lx = x + dx * 5;
  const lz = z + dz * 5;
  g.box(lx, y + 5, lz, lx, y + 6, lz, P.iron, MAT_IRON);
  g.box(lx - 2, y + 4, lz - 2, lx + 2, y + 5, lz + 2, P.iron, MAT_IRON);
  g.box(lx - 1, y, lz - 1, lx + 1, y + 3, lz + 1, P.lanternGlow, MAT_LAMP);
  g.box(lx - 2, y - 1, lz - 2, lx + 2, y, lz + 2, P.iron, MAT_IRON);
  for (const ox of [-2, 2]) {
    for (const oz of [-2, 2]) {
      g.box(lx + ox, y, lz + oz, lx + ox, y + 3, lz + oz, P.iron, MAT_IRON);
    }
  }
}

function stampDiagonalBrace(stamp, u0, v0, u1, v1, d0, d1, color) {
  const steps = Math.max(Math.abs(u1 - u0), Math.abs(v1 - v0));
  for (let i = 0; i <= steps; i += 1) {
    const t = steps === 0 ? 0 : i / steps;
    const u = Math.round(u0 + (u1 - u0) * t);
    const v = Math.round(v0 + (v1 - v0) * t);
    stamp(u - 1, v - 1, d0, u + 1, v + 1, d1, color, MAT_TIMBER);
  }
}

function carveArchedWindow(g, face, plane, stamp, P, opts, glassSpecs) {
  const { center, y0, height, halfW, hasShutters = true, hasBox = false } = opts;
  const side = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const clearUV = (u0, v0, d0, u1, v1, d1) => {
    const p0 = side ? [plane + sign * d0, v0, u0] : [u0, v0, plane + sign * d0];
    const p1 = side ? [plane + sign * d1, v1, u1] : [u1, v1, plane + sign * d1];
    g.clearBox(p0[0], p0[1], p0[2], p1[0], p1[1], p1[2]);
  };

  const yTop = y0 + height;
  clearUV(center - halfW, y0, -7, center + halfW, yTop, 2);

  // Projecting stone sill and under-sill corbels
  stamp(center - halfW - 3, y0 - 3, -4, center + halfW + 3, y0 - 1, 4, P.cornice, MAT_ASHLAR);
  stamp(center - halfW - 2, y0 - 6, 0, center - halfW, y0 - 4, 3, P.quoinDark, MAT_ASHLAR);
  stamp(center + halfW, y0 - 6, 0, center + halfW + 2, y0 - 4, 3, P.quoinDark, MAT_ASHLAR);

  // Stone jambs
  stamp(center - halfW - 2, y0, -3, center - halfW - 1, yTop, 2, P.quoinLight, MAT_ASHLAR);
  stamp(center + halfW + 1, y0, -3, center + halfW + 2, yTop, 2, P.quoinLight, MAT_ASHLAR);

  // Voussoir stone arch ring crowning the opening
  archRing(stamp, {
    center,
    spring: yTop - 3,
    radius: halfW + 1,
    thickness: 3,
    depth: 5,
    stone: P.quoinLight,
    joint: P.quoinDark,
    key: P.cornice,
  });

  // Outer timber mullion cross at d = -1..0; recessed glazing cleanly behind at d = -3.5 (`0` occlusion!)
  stamp(center, y0, -1, center, yTop + 1, 0, P.oakDark, MAT_TIMBER);
  stamp(center - halfW, y0 + Math.floor(height * 0.48), -1, center + halfW, y0 + Math.floor(height * 0.48) + 1, 0, P.oakDark, MAT_TIMBER);

  if (hasShutters) {
    for (const s of [-1, 1]) {
      const su0 = s < 0 ? center - halfW - 7 : center + halfW + 3;
      const su1 = s < 0 ? center - halfW - 3 : center + halfW + 7;
      stamp(su0, y0, 1, su1, yTop - 2, 2, P.shutter, MAT_TIMBER);
      stamp(su0, y0, 2, su1, y0 + 1, 3, P.shutterTrim, MAT_TIMBER);
      stamp(su0, yTop - 3, 2, su1, yTop - 2, 3, P.shutterTrim, MAT_TIMBER);
      for (const hy of [y0 + 5, yTop - 7]) {
        stamp(su0, hy, 2, su1, hy, 3, P.iron, MAT_IRON);
      }
    }
  }

  if (hasBox) {
    stamp(center - halfW - 1, y0 - 5, 2, center + halfW + 1, y0 - 2, 5, P.oakMid, MAT_TIMBER);
    stamp(center - halfW, y0 - 2, 3, center + halfW, y0, 5, P.foliageGreen, MAT_FOLIAGE);
  }

  glassSpecs.push({
    face,
    plane,
    u: center + 0.5,
    v: y0 + (height + 1) * 0.5,
    d: -3.5,
    size: [r3((halfW * 2 - 2) * VOXEL_SIZE), r3((height - 2) * VOXEL_SIZE)],
    tint: 0xe6bc6e,
  });
}

function carveTimberCasement(g, face, plane, stamp, P, opts, glassSpecs) {
  const { center, y0, height, halfW, dBase = 2, hasShutters = true, hasFlowers = true } = opts;
  const side = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const clearUV = (u0, v0, d0, u1, v1, d1) => {
    const p0 = side ? [plane + sign * d0, v0, u0] : [u0, v0, plane + sign * d0];
    const p1 = side ? [plane + sign * d1, v1, u1] : [u1, v1, plane + sign * d1];
    g.clearBox(p0[0], p0[1], p0[2], p1[0], p1[1], p1[2]);
  };

  const yTop = y0 + height;
  clearUV(center - halfW, y0, -7, center + halfW, yTop, dBase + 3);

  // Heavy oak casing around the 2nd-floor casement
  stamp(center - halfW - 2, y0 - 2, dBase - 2, center + halfW + 2, y0 - 1, dBase + 3, P.oakDark, MAT_TIMBER);
  stamp(center - halfW - 3, yTop + 1, dBase - 2, center + halfW + 3, yTop + 3, dBase + 4, P.oakDark, MAT_TIMBER);
  stamp(center - halfW - 2, y0, dBase - 2, center - halfW - 1, yTop, dBase + 2, P.oakDark, MAT_TIMBER);
  stamp(center + halfW + 1, y0, dBase - 2, center + halfW + 2, yTop, dBase + 2, P.oakDark, MAT_TIMBER);

  // Outer mullion cross at dBase-1..dBase; recessed glass cleanly behind at dBase-4.5 (zero occlusion!)
  stamp(center, y0, dBase - 1, center, yTop, dBase, P.oakMid, MAT_TIMBER);
  stamp(center - halfW, y0 + Math.floor(height * 0.5), dBase - 1, center + halfW, y0 + Math.floor(height * 0.5), dBase, P.oakMid, MAT_TIMBER);

  if (hasShutters) {
    for (const s of [-1, 1]) {
      const su0 = s < 0 ? center - halfW - 6 : center + halfW + 3;
      const su1 = s < 0 ? center - halfW - 3 : center + halfW + 6;
      stamp(su0, y0, dBase + 1, su1, yTop, dBase + 2, P.shutter, MAT_TIMBER);
      stamp(su0, y0 + 4, dBase + 2, su1, y0 + 5, dBase + 3, P.iron, MAT_IRON);
      stamp(su0, yTop - 5, dBase + 2, su1, yTop - 4, dBase + 3, P.iron, MAT_IRON);
    }
  }

  if (hasFlowers) {
    stamp(center - halfW - 1, y0 - 5, dBase + 1, center + halfW + 1, y0 - 2, dBase + 4, P.oakMid, MAT_TIMBER);
    stamp(center - halfW, y0 - 2, dBase + 2, center + halfW, y0, dBase + 4, P.foliageGreen, MAT_FOLIAGE);
    stamp(center - halfW + 2, y0, dBase + 3, center - halfW + 3, y0 + 1, dBase + 4, P.crimson, MAT_FOLIAGE);
    stamp(center + halfW - 3, y0, dBase + 3, center + halfW - 2, y0 + 1, dBase + 4, P.bannerGold, MAT_FOLIAGE);
  }

  glassSpecs.push({
    face,
    plane,
    u: center + 0.5,
    v: y0 + (height + 1) * 0.5,
    d: dBase - 4.5,
    size: [r3((halfW * 2 - 2) * VOXEL_SIZE), r3((height - 2) * VOXEL_SIZE)],
    tint: 0xe6bc6e,
  });
}

function stampBountyBoard(g, x0, x1, yBase, zCenter, P) {
  g.box(x0, yBase, zCenter - 2, x0 + 3, yBase + 34, zCenter + 2, P.oakDark, MAT_TIMBER);
  g.box(x1 - 3, yBase, zCenter - 2, x1, yBase + 34, zCenter + 2, P.oakDark, MAT_TIMBER);
  g.box(x0 - 1, yBase, zCenter - 3, x0 + 4, yBase + 4, zCenter + 3, P.quoinDark, MAT_ASHLAR);
  g.box(x1 - 4, yBase, zCenter - 3, x1 + 1, yBase + 4, zCenter + 3, P.quoinDark, MAT_ASHLAR);
  g.box(x0 + 3, yBase + 10, zCenter - 1, x1 - 3, yBase + 30, zCenter + 1, P.pineBoard, MAT_TIMBER);
  g.box(x0 + 2, yBase + 9, zCenter - 2, x1 - 2, yBase + 11, zCenter + 2, P.oakMid, MAT_TIMBER);
  g.box(x0 + 2, yBase + 29, zCenter - 2, x1 - 2, yBase + 31, zCenter + 2, P.oakMid, MAT_TIMBER);

  // Pinned parchment commission notices in 3D relief on both faces (MAT_FABRIC)
  const sheetStarts = [];
  for (let sx = x0 + 6; sx <= x1 - 12; sx += 9) {
    sheetStarts.push(sx);
  }
  for (const sx of sheetStarts) {
    for (const [sy, sh] of [
      [yBase + 21, 7],
      [yBase + 12, 7],
    ]) {
      const tone = (sx + sy) % 2 === 0 ? P.parchment : P.parchmentAged;
      g.box(sx, sy, zCenter + 2, sx + 6, sy + sh, zCenter + 2, tone, MAT_FABRIC);
      g.box(sx, sy, zCenter - 2, sx + 6, sy + sh, zCenter - 2, tone, MAT_FABRIC);
      g.box(sx + 2, sy + sh - 1, zCenter + 3, sx + 3, sy + sh, zCenter + 3, P.waxRed, MAT_FABRIC);
      g.box(sx + 1, sy + 2, zCenter + 2, sx + 5, sy + 2, zCenter + 2, P.inkDark, MAT_FABRIC);
      g.box(sx + 1, sy + 4, zCenter + 2, sx + 4, sy + 4, zCenter + 2, P.inkDark, MAT_FABRIC);
    }
  }

  for (let i = 0; i <= 5; i += 1) {
    const hy = yBase + 32 + i;
    const hz = 5 - i;
    g.box(x0 - 2, hy, zCenter - hz, x1 + 2, hy + 1, zCenter + hz, P.roofDark, MAT_TILE);
  }
  g.box(x0 - 2, yBase + 38, zCenter, x1 + 2, yBase + 39, zCenter, P.roofRidge, MAT_TILE);
}

function stampHalfTimberPanel(stamp, u0, u1, v0, v1, dWall, P, postSpacing = 18) {
  stamp(u0, v0, 0, u1, v1, dWall, P.plasterWall, MAT_PLASTER);
  stamp(u0, v0, dWall, u1, v0 + 2, dWall + 2, P.oakDark, MAT_TIMBER);
  const vMid = Math.floor((v0 + v1) * 0.5);
  stamp(u0, vMid - 1, dWall, u1, vMid + 1, dWall + 2, P.oakDark, MAT_TIMBER);
  stamp(u0, v1 - 2, dWall, u1, v1, dWall + 2, P.oakDark, MAT_TIMBER);

  for (let u = u0 + 4; u <= u1 - 4; u += 10) {
    stamp(u - 1, v0 - 4, 0, u + 1, v0 - 1, dWall + 1, P.oakMid, MAT_TIMBER);
    stamp(u - 1, v0 - 2, dWall + 1, u + 1, v0 - 1, dWall + 2, P.oakDark, MAT_TIMBER);
  }

  const posts = [];
  for (let u = u0; u <= u1; u += postSpacing) {
    posts.push(u);
  }
  if (posts[posts.length - 1] < u1 - 6) posts.push(u1);
  for (const pu of posts) {
    stamp(Math.max(u0, pu - 1), v0, dWall, Math.min(u1, pu + 1), v1, dWall + 2, P.oakDark, MAT_TIMBER);
  }
  for (let i = 0; i < posts.length - 1; i += 1) {
    const a = posts[i];
    const b = posts[i + 1];
    if (b - a >= 12) {
      stampDiagonalBrace(stamp, a + 2, v0 + 3, a + 8, vMid - 2, dWall + 1, dWall + 2, P.oakMid);
      stampDiagonalBrace(stamp, b - 2, v0 + 3, b - 8, vMid - 2, dWall + 1, dWall + 2, P.oakMid);
    }
  }
}

function _s2w6BaseBuild(ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);
  const P = buildPalette();
  const { a, b, c, d, grade, plate } = facadePlan;
  const midX = 108;
  const midZ = Math.floor((c + d) * 0.5); // 76

  const front = semanticWallFrame(g, 'front', d, MAT_ASHLAR);
  const rear = semanticWallFrame(g, 'rear', c, MAT_ASHLAR);
  const left = semanticWallFrame(g, 'left', a, MAT_ASHLAR);
  const right = semanticWallFrame(g, 'right', b, MAT_ASHLAR);

  const glassSpecs = [];
  const clothSpecs = [];

  // =========================================================================
  // 1. GROUNDED STONE FOUNDATION & WALKABLE 2-STORY SHELL
  // =========================================================================
  g.box(a - 4, 0, c - 4, b + 4, 3, d + 4, P.foundationB, MAT_STONE);
  g.box(a - 2, 4, c - 2, b + 2, grade, d + 2, P.foundationA, MAT_STONE);
  for (const mx of [a - 3, a + 10, b - 12, b + 2]) {
    g.box(mx, 1, c - 4, mx + 5, 3, c - 3, P.mossPlinth, MAT_FOLIAGE);
    g.box(mx, 1, d + 3, mx + 5, 3, d + 4, P.mossPlinth, MAT_FOLIAGE);
  }
  for (const mz of [c + 8, c + 44, d - 16]) {
    g.box(a - 4, 1, mz, a - 3, 3, mz + 6, P.mossDark, MAT_FOLIAGE);
    g.box(b + 3, 1, mz, b + 4, 3, mz + 6, P.mossPlinth, MAT_FOLIAGE);
  }

  // Deep covered front porch solid grounded stone platform (z = 133..175, y = 0..8)
  const porchZ = 174;
  g.box(a + 2, 0, d + 1, b - 2, 3, porchZ + 2, P.foundationB, MAT_STONE);
  g.box(a + 4, 4, d + 1, b - 4, grade, porchZ, P.foundationA, MAT_STONE);
  g.box(a + 6, grade, d + 1, b - 6, grade, porchZ - 1, P.porchFlagstone, MAT_ASHLAR);

  // Front stone entrance stairs descending cleanly from y = 8 to y = 0 (z = 175..182)
  for (let s = 0; s < 4; s += 1) {
    const sy = grade - s * 2;
    const sz0 = porchZ + 1 + s * 2;
    const sz1 = sz0 + 1;
    g.box(80 - s, 0, sz0, 135 + s, Math.max(1, sy), sz1, s === 0 ? P.threshold : P.foundationA, MAT_ASHLAR);
  }
  g.box(74, 0, porchZ - 1, 79, grade + 4, porchZ + 8, P.quoinDark, MAT_STONE);
  g.box(73, grade + 5, porchZ - 2, 80, grade + 6, porchZ + 9, P.cornice, MAT_ASHLAR);
  g.box(136, 0, porchZ - 1, 141, grade + 4, porchZ + 8, P.quoinDark, MAT_STONE);
  g.box(135, grade + 5, porchZ - 2, 142, grade + 6, porchZ + 9, P.cornice, MAT_ASHLAR);

  // Rear service stone steps descending cleanly to y = 0 (z = 11..19)
  for (let s = 0; s < 4; s += 1) {
    const sy = grade - s * 2;
    const sz = c - 2 - s * 2;
    g.box(90 - s, 0, sz - 1, 125 + s, Math.max(1, sy), sz, s === 0 ? P.threshold : P.foundationA, MAT_ASHLAR);
  }

  // Ground-floor ashlar masonry outer shell (y = 9..65)
  g.box(a, grade + 1, c, b, FLOOR2_Y - 2, d, P.ashlarCourse, MAT_ASHLAR);
  g.clearBox(a + 6, grade + 1, c + 6, b - 6, FLOOR2_Y - 3, d - 6);
  g.box(a + 6, grade, c + 6, b - 6, grade, d - 6, P.floorChecker, MAT_ASHLAR);

  // Ground-floor stone water-table & 2nd-floor belt cornice
  g.box(a - 2, grade + 1, c - 2, b + 2, grade + 4, d + 2, P.quoinDark, MAT_ASHLAR);
  g.clearBox(a + 6, grade + 1, c + 6, b - 6, grade + 4, d - 6);
  g.box(a - 3, FLOOR2_Y - 3, c - 3, b + 3, FLOOR2_Y - 1, d + 3, P.cornice, MAT_ASHLAR);
  g.clearBox(a + 6, FLOOR2_Y - 3, c + 6, b - 6, FLOOR2_Y - 1, d - 6);

  // Second-floor jettied oak-and-plaster shell (y = 68..113)
  g.box(a, FLOOR2_Y, c, b, plate, d, P.plasterInt, MAT_PLASTER);
  g.clearBox(a + 6, FLOOR2_Y + 1, c + 6, b - 6, plate, d - 6);

  // Second-floor timber deck slab (y = 66..68) with central double-height atrium & stairwell cutout
  g.box(a + 6, FLOOR2_Y - 2, c + 6, b - 6, FLOOR2_Y - 1, d - 6, P.oakDark, MAT_TIMBER);
  g.box(a + 6, FLOOR2_Y, c + 6, b - 6, FLOOR2_Y, d - 6, P.oakFloor, MAT_TIMBER);
  g.clearBox(74, FLOOR2_Y - 2, 74, 142, FLOOR2_Y + 1, 116);

  // Timber-balustraded quest-master mezzanine railing around the atrium well
  for (let x = 73; x <= 143; x += 6) {
    g.box(x, FLOOR2_Y + 1, 73, x + 1, FLOOR2_Y + 12, 74, P.oakMid, MAT_TIMBER);
    g.box(x, FLOOR2_Y + 1, 116, x + 1, FLOOR2_Y + 12, 117, P.oakMid, MAT_TIMBER);
  }
  for (let z = 73; z <= 117; z += 6) {
    g.box(73, FLOOR2_Y + 1, z, 74, FLOOR2_Y + 12, z + 1, P.oakMid, MAT_TIMBER);
    g.box(142, FLOOR2_Y + 1, z, 143, FLOOR2_Y + 12, z + 1, P.oakMid, MAT_TIMBER);
  }
  g.box(72, FLOOR2_Y + 13, 72, 144, FLOOR2_Y + 14, 75, P.oakDark, MAT_TIMBER);
  g.box(72, FLOOR2_Y + 13, 115, 144, FLOOR2_Y + 14, 118, P.oakDark, MAT_TIMBER);
  g.box(72, FLOOR2_Y + 13, 72, 75, FLOOR2_Y + 14, 118, P.oakDark, MAT_TIMBER);
  g.box(141, FLOOR2_Y + 13, 72, 144, FLOOR2_Y + 14, 118, P.oakDark, MAT_TIMBER);
  for (const [nx, nz] of [[73, 73], [143, 73], [73, 117], [143, 117]]) {
    g.box(nx - 2, FLOOR2_Y + 1, nz - 2, nx + 2, FLOOR2_Y + 16, nz + 2, P.oakDark, MAT_TIMBER);
    g.box(nx - 1, FLOOR2_Y + 17, nz - 1, nx + 1, FLOOR2_Y + 18, nz + 1, P.brass, MAT_BRASS);
  }

  // Exposed ceiling joists under Floor 2 mezzanine
  for (let x = a + 12; x <= b - 12; x += 18) {
    g.box(x, FLOOR2_Y - 5, c + 6, x + 3, FLOOR2_Y - 3, 73, P.oakDark, MAT_TIMBER);
    if (x < 72 || x > 144) {
      g.box(x, FLOOR2_Y - 5, 74, x + 3, FLOOR2_Y - 3, d - 6, P.oakDark, MAT_TIMBER);
    }
  }
  // Heavy interior timber support columns seated at atrium corners (ground floor)
  for (const [cx, cz] of [[72, 72], [144, 72], [72, 118], [144, 118]]) {
    g.box(cx - 3, grade + 1, cz - 3, cx + 3, grade + 7, cz + 3, P.quoinDark, MAT_ASHLAR);
    g.box(cx - 2, grade + 8, cz - 2, cx + 2, FLOOR2_Y - 2, cz + 2, P.oakDark, MAT_TIMBER);
    g.box(cx - 3, FLOOR2_Y - 6, cz - 3, cx + 3, FLOOR2_Y - 3, cz + 3, P.oakMid, MAT_TIMBER);
  }

  // =========================================================================
  // 2. WALKABLE INTERIOR: STAIRCASE, CLERK COUNTER & QUEST-MASTER MEZZANINE
  // =========================================================================
  g.clearBox(36, FLOOR2_Y - 2, 36, 54, FLOOR2_Y + 1, 102);

  // Continuous 30-step oak staircase rising from z = 98 (y = 9) north to z = 38 (y = 68)
  for (let step = 0; step < 30; step += 1) {
    const sy = FLOOR1_Y + 1 + step * 2;
    const sz = 98 - step * 2;
    g.box(37, Math.max(FLOOR1_Y + 1, sy - 3), sz - 1, 53, sy, sz + 1, P.oakMid, MAT_TIMBER);
    g.box(36, sy - 2, sz - 1, 37, sy + 2, sz + 1, P.oakDark, MAT_TIMBER);
    g.box(53, sy - 2, sz - 1, 54, sy + 2, sz + 1, P.oakDark, MAT_TIMBER);
    if (step % 3 === 0) {
      g.box(53, sy + 1, sz, 54, sy + 12, sz + 1, P.oakLight, MAT_TIMBER);
    }
    g.box(53, sy + 12, sz - 1, 54, sy + 14, sz + 1, P.oakDark, MAT_TIMBER);
  }
  g.box(35, FLOOR2_Y + 1, 35, 36, FLOOR2_Y + 14, 103, P.oakDark, MAT_TIMBER);
  g.box(54, FLOOR2_Y + 1, 35, 55, FLOOR2_Y + 14, 103, P.oakDark, MAT_TIMBER);
  g.box(35, FLOOR2_Y + 13, 102, 55, FLOOR2_Y + 14, 103, P.oakDark, MAT_TIMBER);

  // Ground-floor Clerk Verification Counter Zone (North-East, x = 128..184, z = 44..54)
  g.box(128, grade + 1, 46, 184, grade + 15, 54, P.oakMid, MAT_TIMBER);
  g.box(127, grade + 16, 45, 185, grade + 17, 55, P.oakDark, MAT_TIMBER);
  for (let px = 132; px <= 176; px += 12) {
    g.box(px, grade + 3, 55, px + 8, grade + 13, 55, P.oakLight, MAT_TIMBER);
  }
  g.box(142, grade + 18, 48, 150, grade + 18, 52, P.parchment, MAT_FABRIC);
  g.box(164, grade + 18, 49, 165, grade + 25, 50, P.brass, MAT_BRASS);
  g.box(160, grade + 24, 49, 169, grade + 24, 50, P.brass, MAT_BRASS);

  // Iron-bound strongbox & archive shelves tucked cleanly against North-East rear wall
  g.box(174, grade + 1, 28, 186, grade + 10, 35, P.oakDark, MAT_TIMBER);
  g.box(174, grade + 5, 28, 186, grade + 6, 36, P.iron, MAT_IRON);
  g.box(179, grade + 6, 36, 181, grade + 8, 36, P.brass, MAT_BRASS);

  // Second-floor Quest-Master Briefing Table (North-East gallery, x = 130..164, z = 40..54)
  g.box(132, FLOOR2_Y + 1, 42, 136, FLOOR2_Y + 11, 52, P.oakDark, MAT_TIMBER);
  g.box(158, FLOOR2_Y + 1, 42, 162, FLOOR2_Y + 11, 52, P.oakDark, MAT_TIMBER);
  g.box(130, FLOOR2_Y + 12, 40, 164, FLOOR2_Y + 13, 54, P.oakMid, MAT_TIMBER);
  g.box(136, FLOOR2_Y + 14, 43, 158, FLOOR2_Y + 14, 51, P.parchmentAged, MAT_FABRIC);
  // Second-floor Duty Hunter Rest Bench (West gallery)
  g.box(56, FLOOR2_Y + 1, 40, 66, FLOOR2_Y + 7, 60, P.oakDark, MAT_TIMBER);
  g.box(57, FLOOR2_Y + 8, 41, 65, FLOOR2_Y + 9, 59, P.crimson, MAT_FABRIC);

  // =========================================================================
  // 3. FOUR-SIDE TRUE 3D ARCHITECTURAL RELIEF (FRONT, REAR, LEFT, RIGHT)
  // =========================================================================

  // --- FRONT FACADE (+Z, d = 132) ---
  stampHalfTimberPanel(front, a, b, FLOOR2_Y, plate - 2, 2, P, 18);
  for (const px of [a + 4, 56, 80, 135, 159, b - 4]) {
    g.box(px - 4, 0, d - 2, px + 4, grade, d + 4, P.foundationA, MAT_STONE);
    steppedPier(front, { center: px, base: grade, spring: FLOOR2_Y - 4, half: 3, stone: P.quoinLight, trim: P.cornice });
  }
  g.clearBox(84, FLOOR1_Y + 1, d - 7, 131, 60, d + 4);
  g.box(83, grade, d - 6, 132, grade, d + 2, P.threshold, MAT_ASHLAR);
  front(82, FLOOR1_Y + 1, -4, 83, 60, 3, P.quoinLight, MAT_ASHLAR);
  front(132, FLOOR1_Y + 1, -4, 133, 60, 3, P.quoinLight, MAT_ASHLAR);
  front(81, 61, -4, 134, 64, 4, P.quoinLight, MAT_ASHLAR);
  front(80, 64, -3, 135, 65, 5, P.cornice, MAT_ASHLAR);
  front(midX - 4, 61, 1, midX + 4, 66, 6, P.cornice, MAT_ASHLAR);

  for (const wx of [39, 177]) {
    carveArchedWindow(g, 'front', d, front, P, {
      center: wx,
      y0: 20,
      height: 28,
      halfW: 7,
      hasShutters: true,
      hasBox: false,
    }, glassSpecs);
  }
  // Second-floor front proclamation balcony door + flanking casement windows
  g.clearBox(98, FLOOR2_Y + 1, d - 7, 117, 104, d + 6);
  front(96, FLOOR2_Y, 0, 97, 105, 4, P.oakDark, MAT_TIMBER);
  front(118, FLOOR2_Y, 0, 119, 105, 4, P.oakDark, MAT_TIMBER);
  front(95, 105, 0, 120, 108, 5, P.oakDark, MAT_TIMBER);
  for (const wx of [44, 72, 144, 172]) {
    carveTimberCasement(g, 'front', d, front, P, {
      center: wx,
      y0: 76,
      height: 24,
      halfW: 6,
      dBase: 2,
      hasShutters: true,
      hasFlowers: true,
    }, glassSpecs);
  }

  // --- DEEP COVERED BOUNTY-BOARD PORCH (z = 133..175) ---
  const porchColX = [24, 54, 78, 138, 162, 191];
  for (const px of porchColX) {
    g.box(px - 4, 0, porchZ - 4, px + 4, grade + 8, porchZ + 4, P.quoinDark, MAT_ASHLAR);
    g.box(px - 5, grade + 8, porchZ - 5, px + 5, grade + 9, porchZ + 5, P.cornice, MAT_ASHLAR);
    g.box(px - 3, grade + 10, porchZ - 3, px + 3, 52, porchZ + 3, P.oakDark, MAT_TIMBER);
    for (let k = 0; k < 7; k += 1) {
      g.box(px - 3 - k, 44 + k, porchZ - 1, px - 2 - k, 46 + k, porchZ + 1, P.oakMid, MAT_TIMBER);
      g.box(px + 2 + k, 44 + k, porchZ - 1, px + 3 + k, 46 + k, porchZ + 1, P.oakMid, MAT_TIMBER);
    }
  }
  g.box(20, 50, porchZ - 3, 195, 55, porchZ + 3, P.oakDark, MAT_TIMBER);
  g.box(20, 52, d + 1, 26, 55, porchZ, P.oakDark, MAT_TIMBER);
  g.box(189, 52, d + 1, 195, 55, porchZ, P.oakDark, MAT_TIMBER);
  for (const [bx0, bx1] of [[28, 74], [142, 187]]) {
    g.box(bx0, grade + 1, porchZ - 2, bx1, grade + 4, porchZ + 2, P.quoinDark, MAT_ASHLAR);
    g.box(bx0, grade + 14, porchZ - 2, bx1, grade + 16, porchZ + 2, P.oakDark, MAT_TIMBER);
    for (let rx = bx0 + 3; rx <= bx1 - 3; rx += 5) {
      g.box(rx, grade + 5, porchZ - 1, rx + 1, grade + 13, porchZ + 1, P.oakMid, MAT_TIMBER);
    }
  }
  // Left & Right porch Bounty Notice Boards (clear of central walkway x = 78..138!)
  stampBountyBoard(g, 32, 70, grade + 1, 158, P);
  stampBountyBoard(g, 146, 184, grade + 1, 158, P);

  // Side lean-to porch slate roofs (x = 16..76 and x = 140..199, z = 133..179)
  for (let z = d + 1; z <= porchZ + 5; z += 1) {
    const t = (z - (d + 1)) / (porchZ + 5 - (d + 1));
    const yRoof = Math.round(67 - t * 14);
    g.box(16, yRoof - 2, z, 77, yRoof - 1, z, P.roofDark, MAT_TILE);
    g.box(16, yRoof, z, 77, yRoof, z, P.roofMain, MAT_TILE);
    g.box(139, yRoof - 2, z, 199, yRoof - 1, z, P.roofDark, MAT_TILE);
    g.box(139, yRoof, z, 199, yRoof, z, P.roofMain, MAT_TILE);
  }
  // Central projecting T-junction cross-gable over the main bounty porch (x = 74..142, z = 133..180)
  const pgSpan = 35;
  const pgBaseY = 55;
  const pgPeakY = 82;
  for (let x = midX - pgSpan; x <= midX + pgSpan; x += 1) {
    const dist = Math.abs(x - midX) / pgSpan;
    const yTop = pgBaseY + Math.round((pgPeakY - pgBaseY) * (1 - dist));
    g.box(x, yTop - 2, d + 1, x, yTop - 1, porchZ + 6, P.roofDark, MAT_TILE);
    g.box(x, yTop, d + 1, x, yTop, porchZ + 6, P.roofMain, MAT_TILE);
    if (yTop > pgBaseY + 1) {
      g.box(x, pgBaseY, porchZ - 1, x, yTop - 2, porchZ + 2, P.plasterWall, MAT_PLASTER);
    }
    g.box(x, yTop - 1, porchZ + 2, x, yTop + 1, porchZ + 5, P.oakDark, MAT_TIMBER);
  }
  g.box(midX - 1, pgPeakY + 1, d + 1, midX + 1, pgPeakY + 3, porchZ + 6, P.roofRidge, MAT_TILE);
  // Guild crest medallion & timber king-post in porch pediment
  g.box(midX - 1, pgBaseY, porchZ + 2, midX + 1, pgPeakY - 2, porchZ + 4, P.oakDark, MAT_TIMBER);
  g.box(midX - 6, pgBaseY + 7, porchZ + 2, midX + 6, pgBaseY + 17, porchZ + 4, P.crimson, MAT_FABRIC);
  g.box(midX - 4, pgBaseY + 9, porchZ + 4, midX + 4, pgBaseY + 15, porchZ + 5, P.brass, MAT_BRASS);
  g.box(midX - 2, pgBaseY + 11, porchZ + 5, midX + 2, pgBaseY + 13, porchZ + 5, P.iron, MAT_IRON);

  // Hanging porch lanterns mounted cleanly on bounty-board flanking columns (x = 54, 162 -> clear of banners!)
  stampWallLantern(g, 54, 34, porchZ + 2, P, 0, 1);
  stampWallLantern(g, 162, 34, porchZ + 2, P, 0, 1);

  // --- REAR FACADE (-Z, c = 20) ---
  stampHalfTimberPanel(rear, a, b, FLOOR2_Y, plate - 2, 2, P, 18);
  for (const px of [a + 4, 54, 88, 128, 162, b - 4]) {
    g.box(px - 4, 0, c - 4, px + 4, grade, c + 2, P.foundationA, MAT_STONE);
    steppedPier(rear, { center: px, base: grade, spring: FLOOR2_Y - 4, half: 3, stone: P.quoinLight, trim: P.cornice });
  }
  g.clearBox(94, FLOOR1_Y + 1, c - 4, 121, 52, c + 7);
  g.box(93, grade, c - 2, 122, grade, c + 6, P.threshold, MAT_ASHLAR);
  archRing(rear, {
    center: midX,
    spring: 38,
    radius: 14,
    thickness: 3,
    depth: 5,
    stone: P.quoinLight,
    joint: P.quoinDark,
    key: P.cornice,
  });
  for (let i = 0; i <= 5; i += 1) {
    rear(88, 56 + i, 1, 128, 57 + i, 9 - i, P.roofDark, MAT_TILE);
  }
  stampWallLantern(g, 88, 36, c - 2, P, 0, -1);
  stampWallLantern(g, 128, 36, c - 2, P, 0, -1);

  for (const wx of [38, 71, 145, 178]) {
    carveArchedWindow(g, 'rear', c, rear, P, {
      center: wx,
      y0: 20,
      height: 28,
      halfW: 7,
      hasShutters: true,
      hasBox: true,
    }, glassSpecs);
    carveTimberCasement(g, 'rear', c, rear, P, {
      center: wx,
      y0: 76,
      height: 24,
      halfW: 6,
      dBase: 2,
      hasShutters: true,
      hasFlowers: true,
    }, glassSpecs);
  }
  carveTimberCasement(g, 'rear', c, rear, P, {
    center: midX,
    y0: 76,
    height: 24,
    halfW: 7,
    dBase: 2,
    hasShutters: true,
    hasFlowers: false,
  }, glassSpecs);

  // --- LEFT FACADE (-X, a = 18) ---
  stampHalfTimberPanel(left, c, d, FLOOR2_Y, plate - 2, 2, P, 18);
  for (const pz of [c + 4, 58, 96, d - 4]) {
    g.box(a - 4, 0, pz - 4, a + 2, grade, pz + 4, P.foundationA, MAT_STONE);
    steppedPier(left, { center: pz, base: grade, spring: FLOOR2_Y - 4, half: 3, stone: P.quoinLight, trim: P.cornice });
  }
  for (const wz of [40, 114]) {
    carveArchedWindow(g, 'left', a, left, P, {
      center: wz,
      y0: 20,
      height: 28,
      halfW: 7,
      hasShutters: true,
      hasBox: true,
    }, glassSpecs);
    carveTimberCasement(g, 'left', a, left, P, {
      center: wz,
      y0: 76,
      height: 24,
      halfW: 6,
      dBase: 2,
      hasShutters: true,
      hasFlowers: true,
    }, glassSpecs);
  }

  // --- RIGHT FACADE (+X, b = 197) ---
  stampHalfTimberPanel(right, c, d, FLOOR2_Y, plate - 2, 2, P, 18);
  for (const pz of [c + 4, 50, 76, 102, d - 4]) {
    g.box(b - 2, 0, pz - 4, b + 4, grade, pz + 4, P.foundationA, MAT_STONE);
    steppedPier(right, { center: pz, base: grade, spring: FLOOR2_Y - 4, half: 3, stone: P.quoinLight, trim: P.cornice });
  }
  for (const wz of [36, 63, 89, 116]) {
    carveArchedWindow(g, 'right', b, right, P, {
      center: wz,
      y0: 20,
      height: 28,
      halfW: 6,
      hasShutters: true,
      hasBox: wz === 63 || wz === 89,
    }, glassSpecs);
    carveTimberCasement(g, 'right', b, right, P, {
      center: wz,
      y0: 76,
      height: 24,
      halfW: 6,
      dBase: 2,
      hasShutters: true,
      hasFlowers: true,
    }, glassSpecs);
  }
  stampWallLantern(g, b + 2, 36, 76, P, 1, 0);

  // =========================================================================
  // 4. PITCHED SLATE/SHINGLE GABLE ROOF, TIMBER DORMERS & RIDGE VENT CUPOLA
  // =========================================================================
  const eaveOverX = 10;
  const eaveOverZ = 8;
  const roofMaxY = 150;
  const roofRise = roofMaxY - plate; // 36 voxels
  const halfDepth = midZ - (c - eaveOverZ); // 64

  for (let z = c - eaveOverZ; z <= d + eaveOverZ; z += 1) {
    const dist = Math.abs(z - midZ) / halfDepth;
    const yTop = plate + Math.round(roofRise * Math.max(0, 1 - dist));
    g.box(a - eaveOverX, yTop - 2, z, b + eaveOverX, yTop - 1, z, P.roofDark, MAT_TILE);
    g.box(a - eaveOverX, yTop, z, b + eaveOverX, yTop, z, P.roofMain, MAT_TILE);
    for (let x = a - 4; x <= b + 4; x += 28) {
      g.box(x, yTop + 1, z, x + 1, yTop + 1, z, P.roofLight, MAT_TILE);
    }
  }
  g.box(a - eaveOverX, roofMaxY + 1, midZ - 1, b + eaveOverX, roofMaxY + 3, midZ + 1, P.roofRidge, MAT_TILE);
  for (let x = a; x <= b; x += 12) {
    g.box(x, roofMaxY + 4, midZ, x + 1, roofMaxY + 5, midZ, P.brass, MAT_BRASS);
  }

  for (const [gx0, gx1, gFace, gPlane] of [
    [a - 2, a + 3, 'left', a],
    [b - 3, b + 2, 'right', b],
  ]) {
    const gStamp = semanticWallFrame(g, gFace, gPlane, MAT_TIMBER);
    for (let z = c; z <= d; z += 1) {
      const dist = Math.abs(z - midZ) / halfDepth;
      const yTop = plate + Math.round(roofRise * Math.max(0, 1 - dist));
      if (yTop > plate) {
        g.box(gx0, plate, z, gx1, yTop - 2, z, P.plasterWall, MAT_PLASTER);
      }
      g.box(gx0 - (gFace === 'left' ? 3 : 0), yTop - 1, z, gx1 + (gFace === 'right' ? 3 : 0), yTop + 1, z, P.oakDark, MAT_TIMBER);
    }
    gStamp(midZ - 1, plate, 1, midZ + 1, roofMaxY - 3, 3, P.oakDark, MAT_TIMBER);
    gStamp(c + 16, plate + 14, 1, d - 16, plate + 16, 3, P.oakDark, MAT_TIMBER);
    if (gFace === 'right') {
      carveTimberCasement(g, gFace, gPlane, gStamp, P, {
        center: midZ,
        y0: plate + 4,
        height: 18,
        halfW: 6,
        dBase: 2,
        hasShutters: false,
        hasFlowers: false,
      }, glassSpecs);
    }
  }

  for (let x = a + 22; x <= b - 22; x += 24) {
    g.box(x, plate - 2, c + 6, x + 2, plate, d - 6, P.oakDark, MAT_TIMBER);
    g.box(x, plate, midZ - 1, x + 2, roofMaxY - 3, midZ + 1, P.oakDark, MAT_TIMBER);
    g.box(x, plate + 16, midZ - 24, x + 2, plate + 18, midZ + 24, P.oakMid, MAT_TIMBER);
  }

  // Four Pitched Timber Dormers (2 South slope, 2 North slope)
  const dormers = [
    { cx: 52, side: 'front', zFace: 120, zBack: 96 },
    { cx: 164, side: 'front', zFace: 120, zBack: 96 },
    { cx: 62, side: 'rear', zFace: 32, zBack: 56 },
    { cx: 154, side: 'rear', zFace: 32, zBack: 56 },
  ];
  for (const dm of dormers) {
    const z0 = Math.min(dm.zFace, dm.zBack);
    const z1 = Math.max(dm.zFace, dm.zBack);
    const yBase = plate + 6;
    const yHead = yBase + 16;
    g.box(dm.cx - 9, yBase, z0, dm.cx + 9, yHead, z1, P.plasterWall, MAT_PLASTER);
    g.clearBox(dm.cx - 6, yBase + 2, z0 + 2, dm.cx + 6, yHead - 2, z1 - 2);
    for (const dx of [-9, 9]) {
      g.box(dm.cx + dx - 1, yBase, dm.zFace - 1, dm.cx + dx + 1, yHead + 1, dm.zFace + 1, P.oakDark, MAT_TIMBER);
    }
    const dzSign = dm.side === 'front' ? 1 : -1;
    g.clearBox(dm.cx - 5, yBase + 3, dm.zFace - 3, dm.cx + 5, yHead - 2, dm.zFace + 3);
    g.box(dm.cx - 6, yBase + 2, dm.zFace + dzSign, dm.cx + 6, yBase + 2, dm.zFace + dzSign * 2, P.oakDark, MAT_TIMBER);
    g.box(dm.cx, yBase + 3, dm.zFace, dm.cx, yHead - 2, dm.zFace, P.oakMid, MAT_TIMBER);
    g.box(dm.cx - 5, yBase + 9, dm.zFace, dm.cx + 5, yBase + 9, dm.zFace, P.oakMid, MAT_TIMBER);
    glassSpecs.push({
      face: dm.side,
      plane: dm.zFace,
      u: dm.cx + 0.5,
      v: yBase + 8.5,
      d: -2.0,
      size: [r3(9 * VOXEL_SIZE), r3(10 * VOXEL_SIZE)],
      tint: 0xe6bc6e,
    });
    for (let dx = -12; dx <= 12; dx += 1) {
      const hy = yHead + 1 + Math.round((12 - Math.abs(dx)) * 0.75);
      g.box(dm.cx + dx, hy - 1, z0 - 2, dm.cx + dx, hy, z1 + 2, P.roofTile, MAT_TILE);
    }
    g.box(dm.cx, yHead + 10, z0 - 2, dm.cx, yHead + 11, z1 + 2, P.roofRidge, MAT_TILE);
  }

  // Louvered Timber Ridge Vent Cupola centered on main ridge (x = 88..128, z = 70..82, y = 148..162)
  g.box(88, roofMaxY - 4, midZ - 6, 128, roofMaxY + 1, midZ + 6, P.oakDark, MAT_TIMBER);
  g.box(90, roofMaxY + 2, midZ - 5, 126, roofMaxY + 8, midZ + 5, P.oakMid, MAT_TIMBER);
  g.clearBox(92, roofMaxY + 2, midZ - 3, 124, roofMaxY + 7, midZ + 3);
  for (let x = 92; x <= 124; x += 4) {
    g.box(x, roofMaxY + 2, midZ - 5, x + 1, roofMaxY + 8, midZ - 4, P.oakDark, MAT_TIMBER);
    g.box(x, roofMaxY + 2, midZ + 4, x + 1, roofMaxY + 8, midZ + 5, P.oakDark, MAT_TIMBER);
  }
  for (let dz = -8; dz <= 8; dz += 1) {
    const ry = roofMaxY + 9 + Math.round((8 - Math.abs(dz)) * 0.55);
    g.box(86, ry, midZ + dz, 130, ry + 1, midZ + dz, P.copper, MAT_BRASS);
  }
  g.box(86, roofMaxY + 14, midZ, 130, roofMaxY + 15, midZ, P.brass, MAT_BRASS);
  for (const fx of [90, 126]) {
    g.box(fx, roofMaxY + 14, midZ, fx, roofMaxY + 16, midZ, P.iron, MAT_IRON);
    g.box(fx - 3, roofMaxY + 15, midZ, fx + 3, roofMaxY + 15, midZ, P.brass, MAT_BRASS);
  }

  // =========================================================================
  // 5. STONE HEARTH & TRUE HOLLOW VERTICAL CHIMNEY FLUE (y = 0 -> y = 166)
  // =========================================================================
  g.box(8, 0, 66, 22, FLOOR2_Y - 2, 88, P.ashlarFine, MAT_ASHLAR);
  g.box(7, FLOOR2_Y - 2, 65, 23, FLOOR2_Y, 89, P.cornice, MAT_ASHLAR);
  g.box(9, FLOOR2_Y + 1, 68, 22, plate, 86, P.quoinLight, MAT_ASHLAR);
  g.box(8, plate, 67, 23, plate + 2, 87, P.cornice, MAT_ASHLAR);
  for (const cy of [24, 42, 84, 100]) {
    g.box(7, cy, 67, 9, cy + 2, 87, P.quoinDark, MAT_ASHLAR);
  }
  g.box(10, plate + 3, 70, 22, 161, 84, P.ashlarFine, MAT_ASHLAR);
  g.box(9, 162, 69, 23, 163, 85, P.cornice, MAT_ASHLAR);

  g.box(22, grade + 1, 66, 34, 38, 88, P.quoinDark, MAT_STONE);
  g.box(22, 39, 64, 36, 42, 90, P.oakDark, MAT_TIMBER);
  g.clearBox(16, grade + 1, 70, 35, 30, 84);
  g.box(15, grade + 1, 70, 16, 26, 84, P.iron, MAT_IRON);
  g.box(19, grade + 2, 72, 24, grade + 3, 82, P.iron, MAT_IRON);
  g.box(18, grade + 1, 73, 23, grade + 2, 81, P.hearthEmber, MAT_LAMP);

  // Continuous hollow vertical chimney flue from hearth throat (y = 18) to crown (y = 163)
  g.clearBox(13, 18, 74, 18, 163, 80);
  for (const cx of [10, 20]) {
    for (const cz of [70, 82]) {
      g.box(cx, 164, cz, cx + 2, 165, cz + 2, P.quoinDark, MAT_ASHLAR);
    }
  }
  g.box(9, 166, 69, 23, 166, 85, P.iron, MAT_IRON);

  // =========================================================================
  // 6. WARM GUILD BANNERS (`clothParts`) — 0.00 VOX PIN GAP & ZERO WINDOW OVERLAP
  // =========================================================================
  // 1-2. Front porch main approach columns (bx = 78, 138; rodY = 50, outerZ = porchZ + 7 = 181 -> proud of gable eave!)
  const porchBarZ = porchZ + 7; // 181
  for (const bx of [78, 138]) {
    g.box(bx - 5, 50, porchZ + 3, bx + 5, 51, porchBarZ, P.iron, MAT_IRON);
    for (const dx of [-4, 0, 4]) {
      g.set(bx + dx, 50, porchBarZ, P.brass(bx + dx, 50, porchBarZ), MAT_BRASS);
    }
    clothSpecs.push({
      kind: 'bunting',
      pos: [bx + 0.5, 50 - 12, porchBarZ + 1.05],
      size: [r4(10 * VOXEL_SIZE), r4(24 * VOXEL_SIZE)],
      tint: P.crimson,
      pin: 'top',
      amplitude: 0.055,
    });
  }
  // 3-4. Front 2nd-floor solid proclamation piers flanking balcony (bx = 89, 127; clear of windows, shutters & porch gable!)
  const front2BarZ = d + 6; // 138
  for (const bx of [89, 127]) {
    g.box(bx - 4, 104, d + 2, bx + 4, 105, front2BarZ, P.iron, MAT_IRON);
    for (const dx of [-4, 0, 4]) {
      g.set(bx + dx, 104, front2BarZ, P.brass(bx + dx, 104, front2BarZ), MAT_BRASS);
    }
    clothSpecs.push({
      pos: [bx + 0.5, 104 - 9, front2BarZ + 1.05],
      size: [r4(10 * VOXEL_SIZE), r4(18 * VOXEL_SIZE)],
      tint: P.bannerGold,
      pin: 'top',
      amplitude: 0.06,
    });
  }
  // 5-6. Rear 2nd-floor solid piers flanking central rear window (bx = 89, 127; sign < 0 -> outerZ + 0.05!)
  const rear2BarZ = c - 6; // 14
  for (const bx of [89, 127]) {
    g.box(bx - 4, 104, rear2BarZ, bx + 4, 105, c - 2, P.iron, MAT_IRON);
    for (const dx of [-4, 0, 4]) {
      g.set(bx + dx, 104, rear2BarZ, P.brass(bx + dx, 104, rear2BarZ), MAT_BRASS);
    }
    clothSpecs.push({
      pos: [bx + 0.5, 104 - 13, rear2BarZ + 0.05],
      size: [r4(10 * VOXEL_SIZE), r4(26 * VOXEL_SIZE)],
      rotation: [0, Math.PI, 0],
      tint: P.bannerGold,
      pin: 'top',
      amplitude: 0.06,
    });
  }

  // =========================================================================
  // 7. LOCAL WORLD-SPACE MAPPING FOR `glassPanes` & `clothParts`
  // =========================================================================
  const { minVX, minVY, minVZ, maxVX, maxVZ } = measureOccupiedBounds(g);
  const cx = (minVX + maxVX + 1) * 0.5;
  const cz = (minVZ + maxVZ + 1) * 0.5;
  const local = (x, y, z) =>
    Object.freeze([
      r4((x - cx) * VOXEL_SIZE),
      r4((y - minVY) * VOXEL_SIZE),
      r4((z - cz) * VOXEL_SIZE),
    ]);

  const glassPanes = Object.freeze(
    glassSpecs.map((gs) => {
      const side = gs.face === 'left' || gs.face === 'right';
      const sign = gs.face === 'left' || gs.face === 'rear' ? -1 : 1;
      const vx = side ? gs.plane + 0.5 + sign * gs.d : gs.u;
      const vz = side ? gs.u : gs.plane + 0.5 + sign * gs.d;
      const pane = {
        position: local(vx, gs.v, vz),
        size: Object.freeze(gs.size),
        tint: gs.tint,
      };
      if (side) {
        pane.rotation = Object.freeze([0, +(Math.PI * 0.5).toFixed(4), 0]);
      }
      return Object.freeze(pane);
    }),
  );

  const clothParts = Object.freeze(
    clothSpecs.map((cs, idx) => {
      const part = {
        position: local(cs.pos[0], cs.pos[1], cs.pos[2]),
        size: Object.freeze(cs.size),
        tint: cs.tint,
        pin: cs.pin,
        amplitude: cs.amplitude,
        phase: +(idx * 0.79).toFixed(3),
      };
      if (cs.kind) part.kind = cs.kind;
      if (cs.rotation) {
        part.rotation = Object.freeze(cs.rotation.map((v) => +v.toFixed(4)));
      }
      return Object.freeze(part);
    }),
  );

  const handle = finish(entryId, g, ctx, {
    spec,
    moduleMeta,
    frontageSpec,
    facadePlan,
    interiorMeta,
    glassPanes,
    clothParts,
    kineticParts,
    groundOffsetY: 0,
  });
  handle.entryId = entryId;
  handle.spec = spec;
  handle.moduleMeta = moduleMeta;
  handle.frontageSpec = frontageSpec;
  handle.facadePlan = facadePlan;
  handle.interiorMeta = interiorMeta;
  handle.interactionSockets = interactionSockets;
  handle.furnishingMeta = furnishingMeta;
  handle.atomicSpec = atomicSpec;
  handle.kineticParts = kineticParts;
  handle.roomKit = roomKit;
  if (handle.object3D && typeof handle.object3D === 'object') {
    handle.object3D.userData = { ...(handle.object3D.userData || {}), frontageSpec };
  }
  return handle;
}

const _S2W6_FLOORS = Object.freeze([0, 1]);
export const roomKit = {
  slots: [
    { id: 'plan', kind: 'plan', at: [0, 0, 0], yaw: 0, sizeM: [12.5625, 10.4375, 10.8125], options: ['plan_primary', 'plan_alt'] },
    { id: 'finish_trim', kind: 'wall', at: [-2.6733, 0.5, 0], yaw: 0, sizeM: [0.8, 1.4, 0.25], options: ['trim_standard', 'trim_weathered'] },
  ],
  variants: [
    {
      id: 'plan_primary',
      kind: 'plan',
      use: 'residential',
      rooms: [
        { roomId: 'f0_common_room', floorId: 0, kind: 'hall', x: -2.2914, z: 0, hx: 2.4824, hz: 4.1088, floorY: 0.5, ceiling: 4.125 },
        { roomId: 'f0_clerk_counter', floorId: 0, kind: 'counter', x: 2.5224, z: 0, hx: 2.2514, hz: 4.1088, floorY: 0.5, ceiling: 4.125 },
      ],
      connectors: [
        { id: 'door_plan_primary_f0', kind: 'doorway', from: 'f0_common_room', to: 'f0_clerk_counter', points: [[-1.0502, 0.5, 0], [1.3967, 0.5, 0]] },
      ],
      targets: [
        { id: 'target_f0_common_room', kind: 'room', at: [-2.2914, 0.5, 0] },
        { id: 'target_f0_clerk_counter', kind: 'room', at: [2.5224, 0.5, 0] },
      ],
      parts: [{ id: 'finish_trim', roomId: 'f0_common_room' }],
    },
    {
      id: 'plan_alt',
      kind: 'plan',
      use: 'residential',
      rooms: [
        { roomId: 'f0_common_room', floorId: 0, kind: 'hall', x: -2.6733, z: 0, hx: 2.1005, hz: 4.1088, floorY: 0.5, ceiling: 4.125 },
        { roomId: 'f0_clerk_counter', floorId: 0, kind: 'counter', x: 2.1404, z: 0, hx: 2.6334, hz: 4.1088, floorY: 0.5, ceiling: 4.125 },
      ],
      connectors: [
        { id: 'door_plan_alt_f0', kind: 'doorway', from: 'f0_common_room', to: 'f0_clerk_counter', points: [[-1.623, 0.5, 0], [0.8237, 0.5, 0]] },
      ],
      targets: [
        { id: 'target_f0_common_room', kind: 'room', at: [-2.6733, 0.5, 0] },
        { id: 'target_f0_clerk_counter', kind: 'room', at: [2.1404, 0.5, 0] },
      ],
      parts: [{ id: 'finish_trim', roomId: 'f0_common_room' }],
    },
    { id: 'trim_standard', kind: 'wall', material: 'stone' },
    { id: 'trim_weathered', kind: 'wall', material: 'ashlar' },
  ],
};

export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = _s2w6BaseBuild(ctx);
  if (handle && typeof handle === 'object') {
    const layout = ctx?.layout;
    const variantKey = layout?.variantKey ?? null;
    const altPlan = (layout?.planId === 'plan_alt') || (Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'plan' && s?.variantId === 'plan_alt'));
    const altTrim = Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'finish_trim' && s?.variantId === 'trim_weathered');
    if (altPlan || altTrim) {
      const bufs = Array.isArray(handle.object3D?.buffers) && handle.object3D.buffers.length
        ? handle.object3D.buffers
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
    handle.interactionSockets = interactionSockets;
    handle.furnishingMeta = furnishingMeta;
    handle.kineticParts = kineticParts;
    handle.frontageSpec = frontageSpec;
    handle.moduleMeta = moduleMeta;
    handle.spec = spec;
  }
  return handle;
}
export const buildVisual = build;

export default Object.freeze({
  id,
  entryId,
  spec,
  moduleMeta,
  frontageSpec,
  facadePlan,
  interiorMeta,
  roomKit,
  interactionSockets,
  furnishingMeta,
  atomicSpec,
  kineticParts,
  build,
  buildVisual,
});
