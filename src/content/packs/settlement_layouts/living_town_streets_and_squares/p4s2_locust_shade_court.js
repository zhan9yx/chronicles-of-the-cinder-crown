/**
 * @file src/content/packs/settlement_layouts/living_town_streets_and_squares/p4s2_locust_shade_court.js
 * Phase 4 Wave P4B14 (Seat neon01) Building Asset Upgrade:
 * `c8_str_locust_shade_court` - 老槐纳凉坪 (Old Locust Tree Shade Tea-Court).
 *
 * Neighborhood Civic Shade-Court & Tea-Pavilion Architecture:
 *  - Grounded bluestone flagstone courtyard pad (`12.8m x 9.6m x 12.0m`, VS = 0.1m,
 *    front +Z, `bufMinY === 0`, `groundOffsetY === 0`) enclosed by low blue-brick and
 *    bluestone walls with openwork terracotta lattice medallions and grey-tile coping.
 *  - Century-old gnarled scholar locust tree rising from an octagonal bluestone planter
 *    and resting bench at the courtyard center, spreading multi-tiered emerald foliage
 *    dappled with cream summer locust blossoms.
 *  - North open-front camphor-timber tea-house pavilion with watertight grey-tile gable
 *    roof, tea counter, warm charcoal kettle hearth (`emissive_glow` >= 2x2x2), tea-leaf
 *    pantry chest, and 6 recessed mullioned windows (`glassPanes` with positive 2-tuple size).
 *  - East and west carved timber pergola colonnades, stone Go/chess tables with drum
 *    stools under the shade canopy, 6 linen-and-indigo shade awnings & banners (`clothParts`,
 *    `pin: 'top'`), and 6 courtyard night lantern piers (`emissive_glow` 3x3x3 cores).
 *  - Dry-carved northeast bluestone spring-water tea-rinsing basin paired with strict v2
 *    `waterLayout` (1 pool `locust_tea_rinse_basin` + 1 bamboo-and-bronze `pour` flow,
 *    ZERO static water voxels).
 *  - 3 real separable kinetic sub-meshes aligned to occupied bounds midpoint (zero
 *    double-offset): operable `locust_court_gate_leaf` (`actuator` + `travel: 'rotate'`),
 *    swinging `tea_court_lantern_sign` (`oscillate`), and `pavilion_ridge_wind_finial` (`wind`).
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
  archRing,
  steppedPier,
  wallFrame,
} from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c8_str_locust_shade_court';

const VS = 0.1; // 0.10m per voxel
const W = 128;  // 12.8m
const H = 96;   // 9.6m
const D = 120;  // 12.0m

const MID_X = 64;

// Courtyard perimeter wall bounds
const A = 8;
const B = 120;
const C = 8;
const D_WALL = 112;

// North tea-house pavilion footprint
const PAV_X0 = 22;
const PAV_X1 = 106;
const PAV_Z0 = 10;
const PAV_Z1 = 34;

const GRADE = 2;  // Solid bluestone courtyard pad y=0..2 (0.2m)
const PLATE = 40; // North tea-house eaves plate at y=40 (4.0m)

// Northeast dry-carved spring-water tea-rinsing basin (strict v2 waterLayout, zero static water voxels)
const POOL_X0 = 84;
const POOL_X1 = 98;
const POOL_Z0 = 36;
const POOL_Z1 = 44;
const POOL_FLOOR_Y = 4;
const POOL_LEVEL_Y = 8;
const POOL_RIM_Y = 10;

const GATE_NODE = 'locust_court_gate_leaf';
const SIGN_NODE = 'tea_court_lantern_sign';
const FINIAL_NODE = 'pavilion_ridge_wind_finial';

function makeSocket(id, kind, label, approach, contact, exit, part = undefined) {
  const s = {
    id,
    kind,
    label,
    approachLocal: Object.freeze({ position: Object.freeze({ x: approach[0], y: approach[1], z: approach[2] }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: contact[0], y: contact[1], z: contact[2] }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: exit[0], y: exit[1], z: exit[2] }) }),
  };
  if (part) s.part = part;
  return Object.freeze(s);
}

export const spec = Object.freeze({
  id: entryId,
  name: '老槐纳凉坪',
  nameEn: 'Old Locust Tree Shade Tea-Court',
  category: 'building',
  subCategory: 'town_street_shade_court',
  polityId: 'kingdom_morningstar',
  buildingRole: 'civic_tea_court',
  footprintM: Object.freeze([12.8, 12.0]),
  heightM: 9.6,
  voxelSizeMeters: VS,
  stories: 1,
  frontDir: '+Z',
  doorClearWidthM: 2.0,
  doorClearHeightM: 2.6,
  groundOffsetY: 0,
  style: 'living_town_bluebrick_timber_locust_tea_court',
});

export const facadePlan = Object.freeze({
  front: Object.freeze({
    facing: '+Z',
    composition: 'south_arched_bluestone_gateway_with_pitched_tile_cap_and_lattice_walls',
    openings: Object.freeze(['south_main_courtyard_gate']),
    ornament: Object.freeze(['stepped_stone_gate_piers', 'terracotta_lattice_medallions', 'twin_gate_lanterns', 'corner_lantern_piers']),
  }),
  rear: Object.freeze({
    facing: '-Z',
    composition: 'north_tea_pavilion_rear_bluebrick_wall_with_mullioned_windows_and_tile_gable',
    openings: Object.freeze(['rear_tea_windows_4']),
    ornament: Object.freeze(['timber_pilasters', 'grey_tile_eaves', 'rear_indigo_banners']),
  }),
  left: Object.freeze({
    facing: '-X',
    composition: 'west_courtyard_wall_with_side_arch_and_timber_pergola_colonnade',
    openings: Object.freeze(['west_courtyard_passage', 'west_pavilion_window']),
    ornament: Object.freeze(['terracotta_medallions', 'west_pergola_awnings', 'corner_lantern_piers']),
  }),
  right: Object.freeze({
    facing: '+X',
    composition: 'east_courtyard_wall_with_side_arch_and_timber_pergola_colonnade',
    openings: Object.freeze(['east_courtyard_passage', 'east_pavilion_window']),
    ornament: Object.freeze(['terracotta_medallions', 'east_pergola_awnings', 'corner_lantern_piers']),
  }),
});

export const interiorMeta = Object.freeze({
  hasInterior: true,
  passable: true,
  stories: 1,
  clearHeadroomM: Object.freeze([3.5]),
  zones: Object.freeze([
    Object.freeze({ id: 'central_locust_shade_plaza', floor: 0, purpose: 'century_locust_tree_bench_and_chess_tables' }),
    Object.freeze({ id: 'north_tea_house_alcove', floor: 0, purpose: 'coarse_tea_counter_kettle_hearth_and_pantry' }),
    Object.freeze({ id: 'west_timber_pergola', floor: 0, purpose: 'shaded_colonnade_benches_and_chess_nook' }),
    Object.freeze({ id: 'east_spring_rinse_terrace', floor: 0, purpose: 'spring_water_tea_rinse_basin_and_colonnade' }),
  ]),
});

export const furnishingMeta = Object.freeze({
  storageProfile: Object.freeze({ kind: 'teahouse_pantry_chest', slots: 12 }),
  interactionSockets: Object.freeze([
    makeSocket('south_gate_socket', 'door', '推开纳凉坪木栅门', [0.0, 0.3, 5.7], [0.0, 1.1, 5.2], [0.0, 0.3, 4.5], GATE_NODE),
    makeSocket('tea_counter_socket', 'counter', '茶棚讨碗粗茶', [0.0, 0.3, -2.4], [0.0, 1.0, -3.1], [0.0, 0.3, -2.2]),
    makeSocket('tea_pantry_socket', 'storage', '打开茶叶瓷罐储柜', [-2.8, 0.3, -3.3], [-2.8, 0.9, -4.0], [-2.8, 0.3, -3.1]),
    makeSocket('locust_bench_socket', 'seat', '老槐树下石台纳凉', [0.0, 0.3, 2.2], [0.0, 0.8, 1.5], [0.0, 0.3, 2.4]),
    makeSocket('tea_rinse_socket', 'water', '泉水石盆洗杯沏茶', [2.7, 0.3, -1.2], [2.7, 0.8, -1.9], [2.7, 0.3, -1.0]),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: GATE_NODE,
    node: GATE_NODE,
    nodeName: GATE_NODE,
    label: '纳凉坪南门花格木扉',
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([-1.0, 0.3, 5.2]),
    minAngle: 0,
    maxAngle: 1.5,
    speed: 2.0,
    phase: 0,
  }),
  Object.freeze({
    id: SIGN_NODE,
    node: SIGN_NODE,
    nodeName: SIGN_NODE,
    label: '老槐茶寮悬木招牌',
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([1.8, 2.8, -2.5]),
    amplitude: 0.14,
    speed: 1.35,
    phase: 0.4,
  }),
  Object.freeze({
    id: FINIAL_NODE,
    node: FINIAL_NODE,
    nodeName: FINIAL_NODE,
    label: '茶棚脊顶铜雀风饰',
    mode: 'wind',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([0.0, 5.7, -3.8]),
    amplitude: 0.38,
    speed: 0.9,
    phase: 1.0,
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'south_courtyard_gate',
      kind: 'door',
      socket: 'south_gate_socket',
      node: GATE_NODE,
      at: Object.freeze([0.0, 1.1, 5.2]),
    }),
    Object.freeze({
      id: 'north_tea_counter',
      kind: 'counter',
      socket: 'tea_counter_socket',
      at: Object.freeze([0.0, 1.0, -3.1]),
    }),
    Object.freeze({
      id: 'teahouse_pantry',
      kind: 'storage',
      socket: 'tea_pantry_socket',
      at: Object.freeze([-2.8, 0.9, -4.0]),
      accepts: Object.freeze(['tea_leaf', 'ceramic_cup', 'dry_provision']),
      slots: 12,
    }),
    Object.freeze({
      id: 'locust_shade_bench',
      kind: 'seat',
      socket: 'locust_bench_socket',
      at: Object.freeze([0.0, 0.8, 1.5]),
    }),
    Object.freeze({
      id: 'spring_rinse_basin',
      kind: 'water',
      socket: 'tea_rinse_socket',
      at: Object.freeze([2.7, 0.8, -1.9]),
    }),
  ]),
});

function computeOccupiedBounds(g) {
  const { dimX, dimY, dimZ, cells, _strideY, _strideZ } = g;
  let minX = dimX;
  let maxX = -1;
  let minY = dimY;
  let maxY = -1;
  let minZ = dimZ;
  let maxZ = -1;
  for (let y = 0; y < dimY; y += 1) {
    const yOff = y * _strideY;
    for (let z = 0; z < dimZ; z += 1) {
      const row = yOff + z * _strideZ;
      for (let x = 0; x < dimX; x += 1) {
        if (cells[row + x] !== 0) {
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
  return {
    cx: (minX + maxX + 1) * 0.5,
    cz: (minZ + maxZ + 1) * 0.5,
    minY,
  };
}

function buildKineticSubNode(name, subGrid, pivot, lodLevel) {
  const handle = buildCraftAssetHandle(`${entryId}_${name}`, subGrid, {
    lodLevel,
    roughness: 0.72,
    metalness: 0.25,
    groundOffsetY: 0,
  });
  const srcBuffers = handle?.object3D?.buffers ?? handle?.buffers ?? [];
  const buffers = [];
  for (const buf of srcBuffers) {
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

function addPavilionWindow(g, side, wallCoord, uStart, yStart, widthU, heightY, frameCol, sillCol, glassRecords) {
  const uMid = uStart + widthU * 0.5;
  const yMid = yStart + heightY * 0.5;
  if (side === 'front' || side === 'rear') {
    const z0 = wallCoord - 1;
    const z1 = wallCoord + 1;
    g.box(uStart - 1, yStart - 1, z0, uStart + widthU, yStart + heightY, z1, frameCol);
    g.clearBox(uStart, yStart, z0 - 1, uStart + widthU - 1, yStart + heightY - 1, z1 + 1);
    g.box(uStart - 2, yStart - 2, z0 - 1, uStart + widthU + 1, yStart - 1, z1 + 1, sillCol);
    g.box(uStart - 2, yStart + heightY, z0 - 1, uStart + widthU + 1, yStart + heightY + 1, z1 + 1, sillCol);
    const xm = Math.floor(uMid);
    const ym = Math.floor(yMid);
    g.box(xm, yStart, wallCoord, xm, yStart + heightY - 1, wallCoord, frameCol);
    g.box(uStart, ym, wallCoord, uStart + widthU - 1, ym, wallCoord, frameCol);
    glassRecords.push({
      axis: 'z',
      x: uMid,
      y: yMid,
      z: wallCoord + 0.5,
      w: +(widthU * VS).toFixed(3),
      h: +(heightY * VS).toFixed(3),
    });
  } else {
    const x0 = wallCoord - 1;
    const x1 = wallCoord + 1;
    g.box(x0, yStart - 1, uStart - 1, x1, yStart + heightY, uStart + widthU, frameCol);
    g.clearBox(x0 - 1, yStart, uStart, x1 + 1, yStart + heightY - 1, uStart + widthU - 1);
    g.box(x0 - 1, yStart - 2, uStart - 2, x1 + 1, yStart - 1, uStart + widthU + 1, sillCol);
    g.box(x0 - 1, yStart + heightY, uStart - 2, x1 + 1, yStart + heightY + 1, uStart + widthU + 1, sillCol);
    const zm = Math.floor(uMid);
    const ym = Math.floor(yMid);
    g.box(wallCoord, yStart, zm, wallCoord, yStart + heightY - 1, zm, frameCol);
    g.box(wallCoord, ym, uStart, wallCoord, ym, uStart + widthU - 1, frameCol);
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

function buildLanternPier(g, lx, lz, stoneDark, stoneLight, timberDark, tileGrey, bronzeTrim, warmGlow) {
  g.box(lx - 2, GRADE + 1, lz - 2, lx + 2, 10, lz + 2, stoneDark);
  g.box(lx - 1, 11, lz - 1, lx + 1, 21, lz + 1, stoneLight);
  g.box(lx - 2, 22, lz - 2, lx + 2, 23, lz + 2, timberDark);
  g.box(lx - 1, 24, lz - 1, lx + 1, 26, lz + 1, warmGlow, 'emissive_glow');
  for (const dx of [-2, 2]) {
    for (const dz of [-2, 2]) {
      g.box(lx + dx, 23, lz + dz, lx + dx, 27, lz + dz, timberDark);
    }
  }
  g.box(lx - 3, 28, lz - 3, lx + 3, 29, lz + 3, tileGrey);
  g.box(lx - 2, 30, lz - 2, lx + 2, 30, lz + 2, tileGrey);
  g.box(lx, 31, lz, lx, 32, lz, bronzeTrim);
}

function buildChessTableSet(g, tx, tz, stoneDark, stoneLight, chessLight, chessDark) {
  g.box(tx - 1, GRADE + 1, tz - 1, tx + 1, 7, tz + 1, stoneDark);
  g.box(tx - 4, 8, tz - 4, tx + 4, 9, tz + 4, stoneLight);
  for (let dx = -3; dx <= 3; dx += 1) {
    for (let dz = -3; dz <= 3; dz += 1) {
      g.set(tx + dx, 9, tz + dz, ((dx + dz) & 1) === 0 ? chessLight : chessDark);
    }
  }
  for (const [sx, sz] of [[tx - 6, tz], [tx + 6, tz], [tx, tz - 6], [tx, tz + 6]]) {
    g.box(sx - 1, GRADE + 1, sz - 1, sx + 1, 6, sz + 1, stoneLight);
    g.box(sx - 1, 6, sz - 1, sx + 1, 6, sz + 1, stoneDark);
  }
}

export function build(id = entryId, ctx = {}) {
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const g = grid(W, H, D, VS);

  // Immediately evaluated integer hex palette via legal surface names (26 distinct colors)
  const evalColor = (surface, hex) => paint(surface, hex)(0, 0, 0);
  const bluestoneDark = evalColor('ashlar', 0x46515c);
  const bluestoneMid = evalColor('ashlar', 0x616e7a);
  const bluestoneLight = evalColor('ashlar', 0x83909b);
  const flagstonePale = evalColor('ashlar', 0x9ca7ad);
  const blueBrick = evalColor('ashlar', 0x52606e);
  const limePlaster = evalColor('plaster', 0xe0d8c5);
  const terracotta = evalColor('tile', 0xb56445);
  const tileGrey = evalColor('tile', 0x3a4654);
  const tileDeep = evalColor('tile', 0x2b3440);
  const timberDark = evalColor('timber', 0x493020);
  const timberCamphor = evalColor('timber', 0x734d30);
  const timberWarm = evalColor('timber', 0x9a6d45);
  const barkDark = evalColor('timber', 0x3d2b1f);
  const barkMid = evalColor('timber', 0x58402e);
  const soilDark = evalColor('fur', 0x3a2e24);
  const leafDeep = evalColor('thatch', 0x28542c);
  const leafMid = evalColor('thatch', 0x3d753b);
  const leafBright = evalColor('thatch', 0x5b964c);
  const locustBlossom = evalColor('plaster', 0xf2ebd4);
  const bronzeTrim = evalColor('metal', 0xb88b3b);
  const ironDark = evalColor('metal', 0x2b3036);
  const lanternAmber = evalColor('glaze', 0xffbe55);
  const emberOrange = evalColor('glaze', 0xff842b);
  const porcelainBlue = evalColor('glaze', 0xc6d8e3);
  const indigoCloth = evalColor('silk', 0x344e6e);
  const linenCloth = evalColor('silk', 0xdccfb4);

  // 1. Grounded Bluestone Flagstone Courtyard Plinth (`y = 0..2`, solid to y=0)
  g.box(2, 0, 2, W - 3, GRADE, D - 3, bluestoneDark);
  g.box(4, GRADE, 4, W - 5, GRADE, D - 5, bluestoneMid);
  g.box(MID_X - 9, GRADE, C, MID_X + 9, GRADE, D_WALL + 4, flagstonePale);
  g.box(A - 4, GRADE, 56, B + 4, GRADE, 72, flagstonePale);
  g.box(PAV_X0 - 2, 0, PAV_Z0 - 2, PAV_X1 + 2, GRADE + 1, PAV_Z1 + 2, bluestoneLight);

  // 2. Low Blue-Brick & Bluestone Perimeter Walls with Terracotta Lattice Medallions & Coping
  g.box(A, GRADE + 1, D_WALL - 2, B, 18, D_WALL + 1, blueBrick);
  g.box(A - 1, 19, D_WALL - 3, B + 1, 21, D_WALL + 2, tileGrey);
  g.box(A - 1, GRADE + 1, C, A + 2, 18, D_WALL, blueBrick);
  g.box(A - 2, 19, C - 1, A + 3, 21, D_WALL + 1, tileGrey);
  g.box(B - 2, GRADE + 1, C, B + 1, 18, D_WALL, blueBrick);
  g.box(B - 3, 19, C - 1, B + 2, 21, D_WALL + 1, tileGrey);
  g.box(A, GRADE + 1, C - 1, B, 18, C + 2, blueBrick);
  g.box(A - 1, 19, C - 2, B + 1, 21, C + 3, tileGrey);

  for (const mx of [24, 40, 88, 104]) {
    g.box(mx - 4, 8, D_WALL - 3, mx + 4, 15, D_WALL + 2, terracotta);
    g.clearBox(mx - 2, 10, D_WALL - 3, mx + 2, 13, D_WALL + 2);
    g.box(mx, 10, D_WALL - 1, mx, 13, D_WALL, terracotta);
    g.box(mx - 2, 11, D_WALL - 1, mx + 2, 12, D_WALL, terracotta);
  }
  for (const mz of [44, 86]) {
    for (const wx of [A, B]) {
      g.box(wx - 2, 8, mz - 4, wx + 2, 15, mz + 4, terracotta);
      g.clearBox(wx - 2, 10, mz - 2, wx + 2, 13, mz + 2);
      g.box(wx, 10, mz, wx, 13, mz, terracotta);
      g.box(wx, 11, mz - 2, wx, 12, mz + 2, terracotta);
    }
  }

  g.clearBox(A - 3, GRADE + 1, 56, A + 4, 24, 72);
  g.clearBox(B - 4, GRADE + 1, 56, B + 3, 24, 72);
  for (const wx of [A, B]) {
    g.box(wx - 2, GRADE + 1, 53, wx + 2, 26, 56, bluestoneLight);
    g.box(wx - 2, GRADE + 1, 72, wx + 2, 26, 75, bluestoneLight);
    g.box(wx - 3, 25, 52, wx + 3, 28, 76, timberDark);
    g.box(wx - 4, 29, 51, wx + 4, 31, 77, tileGrey);
  }

  // 3. Grand South Arched Courtyard Gateway (`+Z`, `MID_X = 64, z = D_WALL = 112`)
  const frontFrame = wallFrame(g, 'front', D_WALL);
  g.clearBox(MID_X - 11, GRADE + 1, D_WALL - 4, MID_X + 11, 29, D_WALL + 4);
  steppedPier(frontFrame, { center: MID_X - 14, base: GRADE + 1, spring: 30, half: 3, stone: bluestoneLight, trim: bluestoneDark });
  steppedPier(frontFrame, { center: MID_X + 14, base: GRADE + 1, spring: 30, half: 3, stone: bluestoneLight, trim: bluestoneDark });
  g.box(MID_X - 16, 28, D_WALL - 4, MID_X + 16, 31, D_WALL + 4, timberDark);
  archRing(frontFrame, {
    center: MID_X,
    spring: 20,
    radius: 10,
    thickness: 3,
    depth: 4,
    stone: bluestoneLight,
    joint: bluestoneDark,
    key: bronzeTrim,
  });
  for (let s = 0; s < 9; s += 1) {
    const ry = 32 + s;
    const z0 = D_WALL - 7 + Math.floor(s * 0.65);
    const z1 = D_WALL + 7 - Math.floor(s * 0.65);
    if (z1 < z0) break;
    g.box(MID_X - 19 + Math.floor(s * 0.4), ry, z0, MID_X + 19 - Math.floor(s * 0.4), ry, z1, s % 2 === 0 ? tileGrey : tileDeep);
  }
  g.box(MID_X - 16, 41, D_WALL - 1, MID_X + 16, 42, D_WALL + 1, bluestoneLight);

  // 4. North Open-Front Camphor-Timber Tea-House Pavilion (`x = 22..106, z = 10..34, y = 3..56`)
  g.box(PAV_X0, GRADE + 1, PAV_Z0, PAV_X1, 14, PAV_Z0 + 3, blueBrick);
  g.box(PAV_X0, 15, PAV_Z0, PAV_X1, PLATE, PAV_Z0 + 3, limePlaster);
  g.box(PAV_X0, GRADE + 1, PAV_Z0, PAV_X0 + 3, 14, PAV_Z1, blueBrick);
  g.box(PAV_X0, 15, PAV_Z0, PAV_X0 + 3, PLATE, PAV_Z1, limePlaster);
  g.box(PAV_X1 - 3, GRADE + 1, PAV_Z0, PAV_X1, 14, PAV_Z1, blueBrick);
  g.box(PAV_X1 - 3, 15, PAV_Z0, PAV_X1, PLATE, PAV_Z1, limePlaster);
  for (const px of [PAV_X0 + 1, 42, 86, PAV_X1 - 1]) {
    g.box(px - 1, GRADE + 1, PAV_Z1 - 1, px + 1, PLATE, PAV_Z1 + 1, timberCamphor);
    g.box(px - 2, GRADE + 1, PAV_Z1 - 2, px + 2, 6, PAV_Z1 + 2, bluestoneLight);
  }
  g.box(PAV_X0 - 1, PLATE - 4, PAV_Z1 - 2, PAV_X1 + 1, PLATE, PAV_Z1 + 2, timberDark);
  for (const px of [PAV_X0 + 1, 44, 64, 84, PAV_X1 - 1]) {
    g.box(px - 1, GRADE + 1, PAV_Z0 - 1, px + 1, PLATE, PAV_Z0 + 1, timberDark);
  }
  g.box(PAV_X0 - 1, PLATE - 3, PAV_Z0 - 1, PAV_X1 + 1, PLATE, PAV_Z0 + 1, timberDark);
  for (let s = 0; s < 16; s += 1) {
    const ry = PLATE + s;
    const z0 = PAV_Z0 - 4 + s;
    const z1 = PAV_Z1 + 4 - s;
    if (z1 < z0) break;
    g.box(PAV_X0 - 4, ry, z0, PAV_X1 + 4, ry, z1, s % 2 === 0 ? tileGrey : tileDeep);
    g.box(PAV_X0, ry, z0 + 2, PAV_X0 + 2, ry, z1 - 2, limePlaster);
    g.box(PAV_X1 - 2, ry, z0 + 2, PAV_X1, ry, z1 - 2, limePlaster);
  }
  g.box(PAV_X0 - 4, PLATE + 15, 21, PAV_X1 + 4, PLATE + 17, 23, bluestoneLight);

  // Interior Tea Counter, Charcoal Kettle Hearth (`emissive_glow` 3x3x3), Chimney & Pantry Chest
  g.box(46, GRADE + 2, 26, 82, 12, 30, timberCamphor);
  g.box(45, 12, 25, 83, 13, 31, timberWarm);
  g.box(52, 14, 27, 54, 17, 29, porcelainBlue);
  g.box(58, 14, 27, 60, 16, 29, porcelainBlue);
  g.box(74, 14, 27, 77, 17, 30, bronzeTrim);
  g.box(30, GRADE + 2, 15, 42, 12, 22, timberDark);
  g.box(30, 8, 15, 42, 9, 22, bronzeTrim);
  g.box(76, GRADE + 2, 14, 84, 13, 21, blueBrick);
  g.box(78, 8, 18, 80, 10, 20, emberOrange, 'emissive_glow');
  g.box(77, 14, 14, 83, 60, 20, blueBrick);
  g.box(76, 59, 13, 84, 61, 21, bluestoneLight);
  g.clearBox(79, 14, 16, 81, 63, 18);

  // 5. East & West Carved Timber Pergola Colonnades (`z = 34..92`)
  for (const [px0, px1, postX] of [[10, 23, 22], [105, 118, 106]]) {
    for (const pz of [40, 54, 74, 90]) {
      g.box(postX - 1, GRADE + 1, pz - 1, postX + 1, 30, pz + 1, timberCamphor);
      g.box(postX - 2, GRADE + 1, pz - 2, postX + 2, 5, pz + 2, bluestoneLight);
    }
    g.box(px0, 29, 36, px1, 31, 92, timberDark);
    for (let rz = 38; rz <= 90; rz += 6) {
      g.box(px0 - 1, 32, rz, px1 + 1, 33, rz + 1, timberWarm);
    }
    g.box(px0 + 2, GRADE + 1, 40, px0 + 6, 7, 52, timberWarm);
    g.box(px0 + 2, GRADE + 1, 76, px0 + 6, 7, 88, timberWarm);
  }

  // 6. Century-Old Gnarled Locust Tree & Octagonal Bluestone Tree-Well Bench (`center: 64, 64`)
  const TX = MID_X;
  const TZ = 64;
  g.box(TX - 13, GRADE + 1, TZ - 9, TX + 13, 8, TZ + 9, bluestoneMid);
  g.box(TX - 9, GRADE + 1, TZ - 13, TX + 9, 8, TZ + 13, bluestoneMid);
  g.box(TX - 14, 8, TZ - 10, TX + 14, 9, TZ + 10, bluestoneLight);
  g.box(TX - 10, 8, TZ - 14, TX + 10, 9, TZ + 14, bluestoneLight);
  g.box(TX - 9, 5, TZ - 9, TX + 9, 8, TZ + 9, soilDark);
  g.box(TX - 6, 8, TZ - 6, TX + 6, 15, TZ + 6, barkDark);
  g.box(TX - 5, 16, TZ - 5, TX + 5, 32, TZ + 5, barkMid);
  g.box(TX - 4, 33, TZ - 4, TX + 4, 46, TZ + 4, barkDark);
  for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    for (let step = 0; step < 12; step += 1) {
      const lx = TX + dx * (3 + step * 2);
      const lz = TZ + dz * (3 + step * 2);
      const ly = 36 + step * 2;
      g.box(lx - 2, ly - 1, lz - 2, lx + 2, ly + 2, lz + 2, step % 2 === 0 ? barkDark : barkMid);
    }
  }
  const canopyClusters = [
    [TX, 68, TZ, 24, 13, 22],
    [TX - 20, 58, TZ - 14, 16, 10, 15],
    [TX + 20, 58, TZ - 14, 16, 10, 15],
    [TX - 20, 56, TZ + 16, 16, 10, 15],
    [TX + 20, 56, TZ + 16, 16, 10, 15],
    [TX, 78, TZ, 15, 7, 14],
  ];
  for (const [cx0, cy0, cz0, rx, ry, rz] of canopyClusters) {
    for (let y = cy0 - ry; y <= cy0 + ry; y += 1) {
      const ny = (y - cy0) / ry;
      for (let z = cz0 - rz; z <= cz0 + rz; z += 1) {
        const nz = (z - cz0) / rz;
        for (let x = cx0 - rx; x <= cx0 + rx; x += 1) {
          const nx = (x - cx0) / rx;
          if (nx * nx + ny * ny + nz * nz <= 1.0) {
            const h = (x * 7 + y * 11 + z * 13) & 15;
            if (h === 0 && ny > -0.1) g.set(x, y, z, locustBlossom);
            else if (ny < -0.25) g.set(x, y, z, leafDeep);
            else if (h < 9) g.set(x, y, z, leafMid);
            else g.set(x, y, z, leafBright);
          }
        }
      }
    }
  }

  // 7. Three Carved Stone Chess / Go Tables & Drum Stools Under the Shade Canopy
  buildChessTableSet(g, 34, 86, bluestoneDark, bluestoneLight, flagstonePale, bluestoneDark);
  buildChessTableSet(g, 94, 86, bluestoneDark, bluestoneLight, flagstonePale, bluestoneDark);
  buildChessTableSet(g, 34, 44, bluestoneDark, bluestoneLight, flagstonePale, bluestoneDark);

  // 8. Northeast Dry-Carved Bluestone Tea-Rinsing Basin (strict v2 waterLayout, ZERO static water voxels)
  g.box(POOL_X0 - 2, GRADE + 1, POOL_Z0 - 2, POOL_X1 + 2, POOL_RIM_Y, POOL_Z1 + 2, bluestoneLight);
  g.clearBox(POOL_X0, POOL_FLOOR_Y + 1, POOL_Z0, POOL_X1, POOL_RIM_Y + 2, POOL_Z1);
  g.box(POOL_X0, POOL_FLOOR_Y, POOL_Z0, POOL_X1, POOL_FLOOR_Y, POOL_Z1, bluestoneDark);
  g.box(90, GRADE + 1, POOL_Z0 - 2, 92, 15, POOL_Z0, bluestoneDark);
  g.box(91, 13, POOL_Z0 - 1, 91, 14, POOL_Z0 + 2, bronzeTrim);

  // 9. Six Courtyard Night Lantern Piers (`emissive_glow` 3x3x3 cores)
  for (const [lx, lz] of [[12, 12], [116, 12], [12, 108], [116, 108], [46, 114], [82, 114]]) {
    buildLanternPier(g, lx, lz, bluestoneDark, bluestoneLight, timberDark, tileGrey, bronzeTrim, lanternAmber);
  }

  // 10. Six Recessed Mullioned Pavilion Windows (`glassPanes`)
  const glassRecords = [];
  addPavilionWindow(g, 'rear', PAV_Z0 + 1, 30, 18, 10, 12, timberDark, bluestoneLight, glassRecords);
  addPavilionWindow(g, 'rear', PAV_Z0 + 1, 48, 18, 10, 12, timberDark, bluestoneLight, glassRecords);
  addPavilionWindow(g, 'rear', PAV_Z0 + 1, 68, 18, 10, 12, timberDark, bluestoneLight, glassRecords);
  addPavilionWindow(g, 'rear', PAV_Z0 + 1, 88, 18, 10, 12, timberDark, bluestoneLight, glassRecords);
  addPavilionWindow(g, 'west', PAV_X0 + 1, 16, 18, 10, 12, timberDark, bluestoneLight, glassRecords);
  addPavilionWindow(g, 'east', PAV_X1 - 1, 16, 18, 10, 12, timberDark, bluestoneLight, glassRecords);

  // Compute exact occupied voxel bounds midpoint so all overlays & kinetics align cleanly
  const { cx, cz, minY } = computeOccupiedBounds(g);
  const toX = (vx) => +((vx - cx) * VS).toFixed(4);
  const toY = (vy) => +((vy - minY) * VS).toFixed(4);
  const toZ = (vz) => +((vz - cz) * VS).toFixed(4);

  const glassPanes = Object.freeze(
    glassRecords.map((rec, idx) =>
      Object.freeze({
        id: `pavilion_window_glass_${idx + 1}`,
        position: Object.freeze([toX(rec.x), toY(rec.y), toZ(rec.z)]),
        size: Object.freeze([rec.w, rec.h]),
        rotation: Object.freeze([0, rec.axis === 'x' ? Math.PI * 0.5 : 0, 0]),
        tint: 0xd9e8f2,
        opacity: 0.42,
      })
    )
  );

  // 6 Linen-and-Indigo Pergola Shade Awnings & Tea Pavilion Banners (`clothParts`, strict `pin: 'top'`)
  const clothSpecs = [
    { id: 'west_pergola_awning_n', x: 22, y: 28, z: 47, w: 1.4, h: 0.7, rotY: Math.PI * 0.5, tint: linenCloth, phase: 0.0 },
    { id: 'west_pergola_awning_s', x: 22, y: 28, z: 82, w: 1.4, h: 0.7, rotY: Math.PI * 0.5, tint: indigoCloth, phase: 0.7 },
    { id: 'east_pergola_awning_n', x: 106, y: 28, z: 47, w: 1.4, h: 0.7, rotY: Math.PI * 0.5, tint: linenCloth, phase: 1.4 },
    { id: 'east_pergola_awning_s', x: 106, y: 28, z: 82, w: 1.4, h: 0.7, rotY: Math.PI * 0.5, tint: indigoCloth, phase: 2.1 },
    { id: 'rear_tea_banner_w', x: 40, y: 34, z: PAV_Z0 - 2, w: 0.65, h: 1.5, rotY: 0, tint: indigoCloth, phase: 2.8 },
    { id: 'rear_tea_banner_e', x: 88, y: 34, z: PAV_Z0 - 2, w: 0.65, h: 1.5, rotY: 0, tint: indigoCloth, phase: 3.5 },
  ];
  const clothParts = Object.freeze(
    clothSpecs.map((b) =>
      Object.freeze({
        id: b.id,
        position: Object.freeze([toX(b.x), toY(b.y), toZ(b.z)]),
        size: Object.freeze([b.w, b.h]),
        rotation: Object.freeze([0, b.rotY, 0]),
        tint: b.tint,
        pin: 'top',
        amplitude: 0.08,
        phase: b.phase,
      })
    )
  );

  // Strict v2 waterLayout (1 dry-carved tea-rinse basin pool + 1 bamboo-bronze pour flow)
  const waterLayout = Object.freeze({
    version: 2,
    pools: Object.freeze([
      Object.freeze({
        id: 'locust_tea_rinse_basin',
        outlineXZ: Object.freeze([
          Object.freeze([toX(POOL_X0 + 0.5), toZ(POOL_Z0 + 0.5)]),
          Object.freeze([toX(POOL_X1 + 0.5), toZ(POOL_Z0 + 0.5)]),
          Object.freeze([toX(POOL_X1 + 0.5), toZ(POOL_Z1 + 0.5)]),
          Object.freeze([toX(POOL_X0 + 0.5), toZ(POOL_Z1 + 0.5)]),
        ]),
        bottomY: toY(POOL_FLOOR_Y),
        levelY: toY(POOL_LEVEL_Y),
        rimY: toY(POOL_RIM_Y),
        waveM: 0.015,
      }),
    ]),
    flows: Object.freeze([
      Object.freeze({
        id: 'bamboo_spring_spout',
        kind: 'pour',
        source: Object.freeze([toX(91), toY(13.5), toZ(POOL_Z0 + 1.5)]),
        receiver: 'locust_tea_rinse_basin',
        landingXZ: Object.freeze([toX(91), toZ(POOL_Z0 + 3.0)]),
        widthM: 0.12,
      }),
    ]),
  });

  // 11. Build 3 Real Separable Kinetic Sub-Meshes (local coords relative to pivot, localMinY === 0)
  const gateGrid = new VoxelCraftGrid(10, 22, 2, { voxelSizeMeters: VS });
  gateGrid.box(0, 0, 0, 9, 21, 1, timberCamphor);
  gateGrid.box(0, 0, 0, 1, 21, 1, timberDark);
  gateGrid.box(8, 0, 0, 9, 21, 1, timberDark);
  gateGrid.box(0, 0, 0, 9, 2, 1, ironDark);
  gateGrid.box(0, 19, 0, 9, 21, 1, ironDark);
  gateGrid.clearBox(2, 12, 0, 7, 18, 1);
  gateGrid.box(4, 12, 0, 5, 18, 1, timberWarm);
  gateGrid.box(2, 15, 0, 7, 15, 1, timberWarm);
  gateGrid.box(7, 9, 0, 8, 11, 1, bronzeTrim);
  const gatePivot = Object.freeze([toX(MID_X - 10), toY(GRADE + 1), toZ(D_WALL)]);

  const signGrid = new VoxelCraftGrid(10, 10, 2, { voxelSizeMeters: VS });
  signGrid.box(2, 8, 0, 2, 9, 1, ironDark);
  signGrid.box(7, 8, 0, 7, 9, 1, ironDark);
  signGrid.box(0, 0, 0, 9, 7, 1, timberDark);
  signGrid.box(1, 1, 0, 8, 6, 1, indigoCloth);
  signGrid.box(3, 2, 0, 6, 5, 1, bronzeTrim);
  const signPivot = Object.freeze([toX(82), toY(28), toZ(PAV_Z1 + 1)]);

  const finialGrid = new VoxelCraftGrid(10, 8, 4, { voxelSizeMeters: VS });
  finialGrid.box(4, 0, 1, 5, 7, 2, ironDark);
  finialGrid.box(0, 4, 1, 9, 6, 2, bronzeTrim);
  finialGrid.box(1, 3, 1, 3, 7, 2, bronzeTrim);
  finialGrid.box(7, 5, 1, 9, 7, 2, locustBlossom);
  const finialPivot = Object.freeze([toX(MID_X), toY(PLATE + 17), toZ(22)]);

  const resolvedKineticParts = Object.freeze([
    Object.freeze({ ...kineticParts[0], pivot: gatePivot }),
    Object.freeze({ ...kineticParts[1], pivot: signPivot }),
    Object.freeze({ ...kineticParts[2], pivot: finialPivot }),
  ]);

  ctx?.inspectGrid?.(g, 'root');
  const handle = finish(id, g, { ...ctx, lodLevel }, {
    roughness: 0.78,
    metalness: 0.2,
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

  const gateNode = buildKineticSubNode(GATE_NODE, gateGrid, gatePivot, lodLevel);
  const signNode = buildKineticSubNode(SIGN_NODE, signGrid, signPivot, lodLevel);
  const finialNode = buildKineticSubNode(FINIAL_NODE, finialGrid, finialPivot, lodLevel);

  handle.object3D.children = [
    ...(handle.object3D.children ?? []),
    gateNode,
    signNode,
    finialNode,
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
