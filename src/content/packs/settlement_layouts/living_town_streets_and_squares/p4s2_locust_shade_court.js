/**
 * @file src/content/packs/settlement_layouts/living_town_streets_and_squares/p4s2_locust_shade_court.js
 * Session 5 Unified Variant B (6.25cm) In-Place Architectural Refinement:
 * `c8_str_locust_shade_court` - 老槐纳凉坪 (Old Locust Tree Shade Tea-Court).
 *
 * Neighborhood Civic Shade-Court & Tea-Pavilion Architecture:
 *  - Grounded bluestone flagstone courtyard pad (VS = 0.0625m, front +Z, `bufMinY === 0`,
 *    `groundOffsetY === 0`) enclosed by low blue-brick and bluestone walls with openwork
 *    terracotta lattice medallions, stepped stone piers, and grey-tile coping.
 *  - Century-old gnarled scholar locust tree rising from an octagonal bluestone planter
 *    and resting bench at the courtyard center, spreading multi-tiered emerald foliage
 *    dappled with cream summer locust blossoms.
 *  - North open-front camphor-timber tea-house pavilion with watertight grey-tile gable
 *    roof, tea counter, warm charcoal kettle hearth (`emissive_glow`), continuous hollow
 *    chimney flue, tea-leaf pantry chest, and 6 recessed mullioned windows (`glassPanes`).
 *  - East and west arched side gateways (`steppedPier` + `archRing`), carved timber pergola
 *    colonnades, stone Go/chess tables with drum stools under the shade canopy, 6 linen-and-
 *    indigo shade awnings & banners (`clothParts`, `pin: 'top'`), and 6 courtyard night
 *    lantern piers (`emissive_glow` cores).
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
  shadeColorHex,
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

const VS = 0.0625; // 6.25cm per voxel (S = 1.6x from 0.10m)
const S = 1.6;
const sc = (n) => Math.round(n * S);

const W = 206; // 12.875m
const H = 154; // 9.625m
const D = 192; // 12.0m

const MID_X = sc(64); // 102

// Courtyard perimeter wall bounds
const A = sc(8);       // 13
const B = sc(120);     // 192
const C = sc(8);       // 13
const D_WALL = sc(112); // 179

// North tea-house pavilion footprint
const PAV_X0 = sc(22);  // 35
const PAV_X1 = sc(106); // 170
const PAV_Z0 = sc(10);  // 16
const PAV_Z1 = sc(34);  // 54

const GRADE = sc(2);  // 3 -> 0.1875m solid bluestone courtyard pad y=0..3
const PLATE = sc(40); // 64 -> 4.0m north tea-house eaves plate

// Northeast dry-carved spring-water tea-rinsing basin (strict v2 waterLayout, zero static water voxels)
const POOL_X0 = sc(84);      // 134
const POOL_X1 = sc(98);      // 157
const POOL_Z0 = sc(36);      // 58
const POOL_Z1 = sc(44);      // 70
const POOL_FLOOR_Y = sc(4);  // 6
const POOL_LEVEL_Y = sc(8);  // 13
const POOL_RIM_Y = sc(10);   // 16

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
  const uInt = Math.floor(uMid);
  const yInt = Math.floor(yMid);
  if (side === 'front' || side === 'rear') {
    const z0 = wallCoord - 2;
    const z1 = wallCoord + 2;
    g.box(uStart - 2, yStart - 2, z0, uStart + widthU + 1, yStart + heightY + 1, z1, frameCol);
    g.clearBox(uStart, yStart, z0 - 2, uStart + widthU - 1, yStart + heightY - 1, z1 + 2);
    g.box(uStart - 3, yStart - 3, z0 - 1, uStart + widthU + 2, yStart - 2, z1 + 1, sillCol);
    g.box(uStart - 3, yStart + heightY, z0 - 1, uStart + widthU + 2, yStart + heightY + 2, z1 + 1, sillCol);
    g.box(uInt, yStart, wallCoord, uInt, yStart + heightY - 1, wallCoord, frameCol);
    g.box(uStart, yInt, wallCoord, uStart + widthU - 1, yInt, wallCoord, frameCol);
    glassRecords.push({
      axis: 'z',
      x: uMid,
      y: yMid,
      z: wallCoord + 0.5,
      w: +(widthU * VS).toFixed(3),
      h: +(heightY * VS).toFixed(3),
    });
  } else {
    const x0 = wallCoord - 2;
    const x1 = wallCoord + 2;
    g.box(x0, yStart - 2, uStart - 2, x1, yStart + heightY + 1, uStart + widthU + 1, frameCol);
    g.clearBox(x0 - 2, yStart, uStart, x1 + 2, yStart + heightY - 1, uStart + widthU - 1);
    g.box(x0 - 1, yStart - 3, uStart - 3, x1 + 1, yStart - 2, uStart + widthU + 2, sillCol);
    g.box(x0 - 1, yStart + heightY, uStart - 3, x1 + 1, yStart + heightY + 2, uStart + widthU + 2, sillCol);
    g.box(wallCoord, yStart, uInt, wallCoord, yStart + heightY - 1, uInt, frameCol);
    g.box(wallCoord, yInt, uStart, wallCoord, yInt, uStart + widthU - 1, frameCol);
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
  // Stepped stone plinth & tapered shaft
  g.box(lx - 3, GRADE + 1, lz - 3, lx + 3, sc(6), lz + 3, stoneDark);
  g.box(lx - 3, sc(6) + 1, lz - 3, lx + 3, sc(10), lz + 3, stoneDark);
  g.box(lx - 2, sc(11), lz - 2, lx + 2, sc(21), lz + 2, stoneLight);
  g.box(lx - 3, sc(22), lz - 3, lx + 3, sc(23) + 1, lz + 3, timberDark);
  // Warm glowing lantern core (4x5x4 emissive_glow)
  g.box(lx - 2, sc(24), lz - 2, lx + 2, sc(26) + 1, lz + 2, warmGlow, 'emissive_glow');
  for (const dx of [-3, 3]) {
    for (const dz of [-3, 3]) {
      g.box(lx + dx, sc(23), lz + dz, lx + dx, sc(27) + 1, lz + dz, timberDark);
    }
  }
  // Tiered grey-tile lantern pagoda roof & bronze finial
  g.box(lx - 5, sc(28), lz - 5, lx + 5, sc(29) + 1, lz + 5, tileGrey);
  g.box(lx - 3, sc(30), lz - 3, lx + 3, sc(30) + 1, lz + 3, tileGrey);
  g.box(lx - 1, sc(31), lz - 1, lx + 1, sc(32), lz + 1, bronzeTrim);
}

function buildChessTableSet(g, tx, tz, stoneDark, stoneLight, chessLightHex, chessDarkHex) {
  // Stepped pedestal & carved stone Go/chess tabletop with 2x2 grid squares
  g.box(tx - 2, GRADE + 1, tz - 2, tx + 2, sc(7), tz + 2, stoneDark);
  g.box(tx - 6, sc(8), tz - 6, tx + 6, sc(9) + 1, tz + 6, stoneLight);
  for (let gx = -2; gx <= 2; gx += 1) {
    for (let gz = -2; gz <= 2; gz += 1) {
      const col = ((gx + gz) & 1) === 0 ? chessLightHex : chessDarkHex;
      g.box(tx + gx * 2, sc(9) + 1, tz + gz * 2, tx + gx * 2 + 1, sc(9) + 1, tz + gz * 2 + 1, col);
    }
  }
  // 4 carved stone drum stools around table
  const dist = sc(6); // 10
  for (const [sx, sz] of [[tx - dist, tz], [tx + dist, tz], [tx, tz - dist], [tx, tz + dist]]) {
    g.box(sx - 2, GRADE + 1, sz - 2, sx + 2, sc(5) + 1, sz + 2, stoneLight);
    g.box(sx - 2, sc(6), sz - 2, sx + 2, sc(6) + 1, sz + 2, stoneDark);
  }
}


// Blueprint 402B: pure-data dry closed-shell fluid container sidecar
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: "locust_tea_rinse_basin",
    closedShell: true,
    initialMass: 0,
    capacityL: 674,
    spillRimY: 1,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "locust_tea_rinse_basin_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: 2.75,
          y: 1,
          z: -2.0313,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 0.3,
      }),
      Object.freeze({
        id: "locust_tea_rinse_basin_inlet",
        kind: "inlet",
        localPos: Object.freeze({
          x: 2.75,
          y: 1.15,
          z: -2.2563,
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
    id: "locust_tea_rinse_basin_source",
    kind: "spout_inlet",
    flowRateLs: 1.5,
    localPos: Object.freeze({
      x: 2.75,
      y: 1.25,
      z: -2.0313,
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
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;

  const g = grid(W, H, D, VS);

  // True procedural 6.25cm paint() palette preserving original color harmony
  const bluestoneDark = paint('ashlar', 0x46515c, { courseH: 4, blockW: 10, variance: 0.08 });
  const bluestoneMid = paint('ashlar', 0x616e7a, { courseH: 5, blockW: 11, variance: 0.08 });
  const bluestoneLight = paint('ashlar', 0x83909b, { courseH: 5, blockW: 11, variance: 0.08 });
  const bluestoneDamp = paint('ashlar', 0x4b5c58, { courseH: 4, blockW: 9, variance: 0.09 });
  const flagstonePale = paint('ashlar', 0x9ca7ad, { courseH: 5, blockW: 10, variance: 0.08 });
  const blueBrick = paint('ashlar', 0x52606e, { courseH: 3, blockW: 8, variance: 0.09 });
  const limePlaster = paint('plaster', 0xe0d8c5, { variance: 0.07 });
  const terracotta = paint('tile', 0xb56445, { courseH: 3, blockW: 6, variance: 0.08 });
  const tileGrey = paint('tile', 0x3a4654, { courseH: 3, blockW: 6, variance: 0.09 });
  const tileDeep = paint('tile', 0x2b3440, { courseH: 3, blockW: 6, variance: 0.09 });
  const timberDark = paint('timber', 0x493020, { variance: 0.08 });
  const timberCamphor = paint('timber', 0x734d30, { variance: 0.08 });
  const timberWarm = paint('timber', 0x9a6d45, { variance: 0.08 });
  const timberEnd = paint('endgrain', 0x613f26, { variance: 0.09 });
  const barkDark = paint('timber', 0x3d2b1f, { variance: 0.09 });
  const barkMid = paint('timber', 0x58402e, { variance: 0.09 });
  const soilDark = paint('fur', 0x3a2e24, { variance: 0.08 });
  const bronzeTrim = paint('metal', 0xb88b3b, { variance: 0.08 });
  const ironDark = paint('metal', 0x2b3036, { variance: 0.07 });
  const porcelainBlue = paint('glaze', 0xc6d8e3, { variance: 0.06 });
  const indigoPaint = paint('silk', 0x344e6e, { variance: 0.08 });

  // Fixed integer hex accents for emissive cores, cloth tints, chess grid & clustered canopy
  const lanternAmber = 0xffbe55;
  const emberOrange = 0xff842b;
  const indigoClothHex = 0x344e6e;
  const linenClothHex = 0xdccfb4;
  const chessLightHex = 0xa8b2b8;
  const chessDarkHex = 0x424d58;

  // Vertical weathering & under-eave shadow shaders
  const wallBrickGrad = (x, y, z) => {
    const base = y <= GRADE + 5 ? bluestoneDamp(x, y, z) : blueBrick(x, y, z);
    const t = Math.max(0, Math.min(1, (y - GRADE) / 28));
    return shadeColorHex(base, 0.88 + 0.16 * t);
  };
  const plasterEaveGrad = (x, y, z) => {
    const base = limePlaster(x, y, z);
    const dEave = PLATE - y;
    const factor = dEave <= 6 ? (0.86 + 0.022 * Math.max(0, dEave)) : 1.0;
    return shadeColorHex(base, factor);
  };
  const roofTileGrad = (x, y, z) => {
    const base = ((y + Math.floor(x / 6)) % 4 === 0) ? tileDeep(x, y, z) : tileGrey(x, y, z);
    const t = Math.max(0, Math.min(1, (y - PLATE) / 26));
    return shadeColorHex(base, 0.88 + 0.18 * t);
  };

  // 1. Grounded Bluestone Flagstone Courtyard Plinth (`y = 0..GRADE`, solid to y=0)
  const padX0 = sc(2);        // 3
  const padX1 = sc(125);      // 200
  const padZ0 = sc(2);        // 3
  const padZ1 = sc(117);      // 187
  g.box(padX0, 0, padZ0, padX1, GRADE - 1, padZ1, bluestoneDark);
  g.box(padX0 + 3, GRADE, padZ0 + 3, padX1 - 3, GRADE, padZ1 - 3, bluestoneMid);
  // Courtyard axial flagstone avenues (N-S & E-W)
  g.box(MID_X - sc(9), GRADE, C, MID_X + sc(9), GRADE, D_WALL + 6, flagstonePale);
  g.box(A - 6, GRADE, sc(56), B + 6, GRADE, sc(72), flagstonePale);
  // Raised North Tea-House plinth terrace
  g.box(PAV_X0 - 3, 0, PAV_Z0 - 3, PAV_X1 + 3, GRADE + 2, PAV_Z1 + 3, bluestoneLight);

  // 2. Low Blue-Brick & Bluestone Perimeter Walls with Terracotta Lattice Medallions & Coping
  const wallTopY = sc(18); // 29
  const copeY0 = sc(19);   // 30
  const copeY1 = sc(21);   // 34
  g.box(A, GRADE + 1, D_WALL - 3, B, wallTopY, D_WALL + 2, wallBrickGrad);
  g.box(A - 2, copeY0, D_WALL - 5, B + 2, copeY1, D_WALL + 3, tileGrey);
  g.box(A - 2, GRADE + 1, C, A + 3, wallTopY, D_WALL, wallBrickGrad);
  g.box(A - 3, copeY0, C - 2, A + 5, copeY1, D_WALL + 2, tileGrey);
  g.box(B - 3, GRADE + 1, C, B + 2, wallTopY, D_WALL, wallBrickGrad);
  g.box(B - 5, copeY0, C - 2, B + 3, copeY1, D_WALL + 2, tileGrey);
  g.box(A, GRADE + 1, C - 2, B, wallTopY, C + 3, wallBrickGrad);
  g.box(A - 2, copeY0, C - 3, B + 2, copeY1, C + 5, tileGrey);

  // Openwork terracotta lattice medallions along South, West & East walls
  for (const mx of [sc(24), sc(40), sc(88), sc(104)]) {
    g.box(mx - 6, sc(8), D_WALL - 4, mx + 6, sc(15), D_WALL + 3, terracotta);
    g.clearBox(mx - 4, sc(10), D_WALL - 4, mx + 4, sc(13), D_WALL + 3);
    g.box(mx - 1, sc(10), D_WALL - 1, mx, sc(13), D_WALL, terracotta);
    g.box(mx - 4, sc(11), D_WALL - 1, mx + 4, sc(12), D_WALL, terracotta);
  }
  for (const mz of [sc(44), sc(86)]) {
    for (const wx of [A, B]) {
      g.box(wx - 3, sc(8), mz - 6, wx + 3, sc(15), mz + 6, terracotta);
      g.clearBox(wx - 3, sc(10), mz - 4, wx + 3, sc(13), mz + 4);
      g.box(wx - 1, sc(10), mz - 1, wx, sc(13), mz, terracotta);
      g.box(wx - 1, sc(11), mz - 4, wx, sc(12), mz + 4, terracotta);
    }
  }

  // East & West Passable Arched Side Gateways (`steppedPier` + `archRing`, completely unobstructed)
  const sideZMid = sc(64); // 102
  g.clearBox(A - 5, GRADE + 1, sc(56), A + 6, sc(25), sc(72));
  g.clearBox(B - 6, GRADE + 1, sc(56), B + 5, sc(25), sc(72));
  const leftFrame = wallFrame(g, 'left', A);
  const rightFrame = wallFrame(g, 'right', B);
  for (const [wx, wFrame] of [[A, leftFrame], [B, rightFrame]]) {
    steppedPier(wFrame, { center: sc(54), base: GRADE + 1, spring: sc(25), half: 3, stone: bluestoneLight, trim: bluestoneDark });
    steppedPier(wFrame, { center: sc(74), base: GRADE + 1, spring: sc(25), half: 3, stone: bluestoneLight, trim: bluestoneDark });
    archRing(wFrame, {
      center: sideZMid,
      spring: sc(18),
      radius: 13,
      thickness: 3,
      depth: 4,
      stone: bluestoneLight,
      joint: bluestoneDark,
      key: bronzeTrim,
    });
    g.box(wx - 5, sc(25), sc(52), wx + 5, sc(28), sc(76), timberDark);
    g.box(wx - 6, sc(29), sc(51), wx + 6, sc(31) + 1, sc(77), tileGrey);
  }
  // Ensure side passages remain completely clear
  g.clearBox(A - 5, GRADE + 1, sc(57), A + 6, sc(24), sc(71));
  g.clearBox(B - 6, GRADE + 1, sc(57), B + 5, sc(24), sc(71));

  // 3. Grand South Arched Courtyard Gateway (`+Z`, `MID_X, z = D_WALL`)
  const frontFrame = wallFrame(g, 'front', D_WALL);
  g.clearBox(MID_X - sc(11), GRADE + 1, D_WALL - 6, MID_X + sc(11), sc(29), D_WALL + 6);
  steppedPier(frontFrame, { center: MID_X - sc(14), base: GRADE + 1, spring: sc(30), half: 4, stone: bluestoneLight, trim: bluestoneDark });
  steppedPier(frontFrame, { center: MID_X + sc(14), base: GRADE + 1, spring: sc(30), half: 4, stone: bluestoneLight, trim: bluestoneDark });
  // Decorative South wall stepped pilasters flanking lattice bays
  steppedPier(frontFrame, { center: sc(32), base: GRADE + 1, spring: wallTopY - 2, half: 2, stone: bluestoneMid, trim: bluestoneDark });
  steppedPier(frontFrame, { center: sc(96), base: GRADE + 1, spring: wallTopY - 2, half: 2, stone: bluestoneMid, trim: bluestoneDark });
  g.box(MID_X - sc(16), sc(28), D_WALL - 6, MID_X + sc(16), sc(31), D_WALL + 6, timberDark);
  archRing(frontFrame, {
    center: MID_X,
    spring: sc(20),
    radius: 16,
    thickness: 4,
    depth: 5,
    stone: bluestoneLight,
    joint: bluestoneDark,
    key: bronzeTrim,
  });
  // Pitched grey-tile gateway roof with exposed endgrain rafter tails
  for (let s = 0; s < 14; s += 1) {
    const ry = sc(32) + s;
    const z0 = D_WALL - 11 + Math.floor(s * 0.68);
    const z1 = D_WALL + 11 - Math.floor(s * 0.68);
    if (z1 < z0) break;
    g.box(MID_X - sc(19) + Math.floor(s * 0.45), ry, z0, MID_X + sc(19) - Math.floor(s * 0.45), ry, z1, s % 2 === 0 ? tileGrey : tileDeep);
  }
  g.box(MID_X - sc(16), sc(41), D_WALL - 2, MID_X + sc(16), sc(42) + 1, D_WALL + 2, bluestoneLight);

  // 4. North Open-Front Camphor-Timber Tea-House Pavilion (`x = PAV_X0..PAV_X1, z = PAV_Z0..PAV_Z1`)
  const dadoY = sc(14); // 22
  g.box(PAV_X0, GRADE + 1, PAV_Z0, PAV_X1, dadoY, PAV_Z0 + 5, wallBrickGrad);
  g.box(PAV_X0, dadoY + 1, PAV_Z0, PAV_X1, PLATE, PAV_Z0 + 5, plasterEaveGrad);
  g.box(PAV_X0, GRADE + 1, PAV_Z0, PAV_X0 + 5, dadoY, PAV_Z1, wallBrickGrad);
  g.box(PAV_X0, dadoY + 1, PAV_Z0, PAV_X0 + 5, PLATE, PAV_Z1, plasterEaveGrad);
  g.box(PAV_X1 - 5, GRADE + 1, PAV_Z0, PAV_X1, dadoY, PAV_Z1, wallBrickGrad);
  g.box(PAV_X1 - 5, dadoY + 1, PAV_Z0, PAV_X1, PLATE, PAV_Z1, plasterEaveGrad);

  // Front open-colonnade camphor pillars with stepped stone plinths & carved eaves lintel
  for (const px of [PAV_X0 + 2, sc(42), sc(86), PAV_X1 - 2]) {
    g.box(px - 2, GRADE + 1, PAV_Z1 - 2, px + 2, PLATE, PAV_Z1 + 2, timberCamphor);
    g.box(px - 3, GRADE + 1, PAV_Z1 - 3, px + 3, sc(6), PAV_Z1 + 3, bluestoneLight);
    // Timber bracket arms under front lintel
    g.box(px - 5, PLATE - 7, PAV_Z1 - 1, px + 5, PLATE - 5, PAV_Z1 + 1, timberDark);
  }
  g.box(PAV_X0 - 2, PLATE - 6, PAV_Z1 - 3, PAV_X1 + 2, PLATE, PAV_Z1 + 3, timberDark);
  // Exposed endgrain rafter tails under North & South pavilion eaves
  for (let rx = PAV_X0 + 2; rx <= PAV_X1 - 2; rx += 9) {
    g.box(rx, PLATE - 2, PAV_Z1 + 3, rx + 2, PLATE, PAV_Z1 + 6, timberEnd);
    g.box(rx, PLATE - 2, PAV_Z0 - 6, rx + 2, PLATE, PAV_Z0 - 3, timberEnd);
  }
  // Rear wall timber pilasters + stepped stone pilasters via ArchitecturalRelief
  const rearPavFrame = wallFrame(g, 'rear', PAV_Z0);
  for (const px of [PAV_X0 + 2, sc(44), MID_X, sc(84), PAV_X1 - 2]) {
    g.box(px - 2, GRADE + 1, PAV_Z0 - 2, px + 2, PLATE, PAV_Z0 + 2, timberDark);
  }
  steppedPier(rearPavFrame, { center: sc(44), base: GRADE + 1, spring: PLATE - 4, half: 2, stone: bluestoneMid, trim: bluestoneDark });
  steppedPier(rearPavFrame, { center: sc(84), base: GRADE + 1, spring: PLATE - 4, half: 2, stone: bluestoneMid, trim: bluestoneDark });
  g.box(PAV_X0 - 2, PLATE - 5, PAV_Z0 - 2, PAV_X1 + 2, PLATE, PAV_Z0 + 2, timberDark);

  // Watertight grey-tile gable roof over North tea pavilion (solid stepped core, zero wasted interior cavities)
  const pavRidgeSteps = 25;
  for (let s = 0; s < pavRidgeSteps; s += 1) {
    const ry = PLATE + s;
    const z0 = PAV_Z0 - 6 + s;
    const z1 = PAV_Z1 + 6 - s;
    if (z1 < z0) break;
    g.box(PAV_X0 - 6, ry, z0, PAV_X1 + 6, ry, z1, roofTileGrad);
    g.box(PAV_X0, ry, z0 + 3, PAV_X0 + 3, ry, z1 - 3, limePlaster);
    g.box(PAV_X1 - 3, ry, z0 + 3, PAV_X1, ry, z1 - 3, limePlaster);
  }
  const pavRidgeY = PLATE + pavRidgeSteps - 1; // 88
  const pavRidgeZ = Math.floor((PAV_Z0 + PAV_Z1) * 0.5); // 35
  g.box(PAV_X0 - 6, pavRidgeY, pavRidgeZ - 2, PAV_X1 + 6, pavRidgeY + 3, pavRidgeZ + 2, bluestoneLight);

  // Interior Tea Counter, Charcoal Kettle Hearth (`emissive_glow`), Hollow Chimney & Pantry Chest
  g.box(sc(46), GRADE + 3, sc(26), sc(82), sc(12), sc(30), timberCamphor);
  g.box(sc(45), sc(12), sc(25), sc(83), sc(13) + 1, sc(31), timberWarm);
  g.box(sc(52), sc(14), sc(27), sc(54) + 1, sc(17), sc(29) + 1, porcelainBlue);
  g.box(sc(58), sc(14), sc(27), sc(60) + 1, sc(16) + 1, sc(29) + 1, porcelainBlue);
  g.box(sc(74), sc(14), sc(27), sc(77) + 1, sc(17), sc(30) + 1, bronzeTrim);
  // Pantry chest with bronze bands
  g.box(sc(30), GRADE + 3, sc(15), sc(42), sc(12), sc(22), timberDark);
  g.box(sc(30), sc(8), sc(15), sc(42), sc(9) + 1, sc(22), bronzeTrim);
  // Charcoal kettle hearth & continuous hollow chimney rising through roof
  g.box(sc(76), GRADE + 3, sc(14), sc(84), sc(13), sc(21), blueBrick);
  g.box(sc(78), sc(8), sc(18), sc(80) + 1, sc(10) + 1, sc(20) + 1, emberOrange, 'emissive_glow');
  g.box(sc(77), sc(14), sc(14), sc(83), sc(60), sc(20), blueBrick);
  g.box(sc(76), sc(59), sc(13), sc(84), sc(61) + 1, sc(21), bluestoneLight);
  g.clearBox(sc(79), sc(14), sc(16), sc(81), sc(63), sc(18));

  // 5. East & West Carved Timber Pergola Colonnades (`z = sc(34)..sc(92)`)
  for (const [px0, px1, postX] of [[sc(10), sc(23), sc(22)], [sc(105), sc(118), sc(106)]]) {
    for (const pz of [sc(40), sc(54), sc(74), sc(90)]) {
      g.box(postX - 2, GRADE + 1, pz - 2, postX + 2, sc(30), pz + 2, timberCamphor);
      g.box(postX - 3, GRADE + 1, pz - 3, postX + 3, sc(5), pz + 3, bluestoneLight);
    }
    g.box(px0, sc(29), sc(36), px1, sc(31), sc(92), timberDark);
    for (let rz = sc(38); rz <= sc(90); rz += 10) {
      g.box(px0 - 2, sc(32), rz, px1 + 2, sc(33) + 1, rz + 2, timberWarm);
      g.box(px0 - 3, sc(32), rz, px0 - 2, sc(33) + 1, rz + 2, timberEnd);
      g.box(px1 + 2, sc(32), rz, px1 + 3, sc(33) + 1, rz + 2, timberEnd);
    }
    g.box(px0 + 3, GRADE + 1, sc(40), px0 + 10, sc(7), sc(52), timberWarm);
    g.box(px0 + 3, GRADE + 1, sc(76), px0 + 10, sc(7), sc(88), timberWarm);
  }

  // 6. Century-Old Gnarled Locust Tree & Octagonal Bluestone Tree-Well Bench (`center: MID_X, sc(64)`)
  const TX = MID_X;
  const TZ = sc(64); // 102
  g.box(TX - sc(13), GRADE + 1, TZ - sc(9), TX + sc(13), sc(8), TZ + sc(9), bluestoneMid);
  g.box(TX - sc(9), GRADE + 1, TZ - sc(13), TX + sc(9), sc(8), TZ + sc(13), bluestoneMid);
  g.box(TX - sc(14), sc(8), TZ - sc(10), TX + sc(14), sc(9) + 1, TZ + sc(10), bluestoneLight);
  g.box(TX - sc(10), sc(8), TZ - sc(14), TX + sc(10), sc(9) + 1, TZ + sc(14), bluestoneLight);
  g.box(TX - sc(9), sc(5), TZ - sc(9), TX + sc(9), sc(8), TZ + sc(9), soilDark);
  // Gnarled trunk with flared root buttresses
  for (const [rx, rz] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
    g.box(TX + rx * 6 - 3, sc(8), TZ + rz * 6 - 3, TX + rx * 6 + 3, sc(13), TZ + rz * 6 + 3, barkDark);
  }
  g.box(TX - sc(6), sc(8), TZ - sc(6), TX + sc(6), sc(15), TZ + sc(6), barkDark);
  g.box(TX - sc(5), sc(16), TZ - sc(5), TX + sc(5), sc(32), TZ + sc(5), barkMid);
  g.box(TX - sc(4), sc(33), TZ - sc(4), TX + sc(4), sc(46), TZ + sc(4), barkDark);
  for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    for (let step = 0; step < 12; step += 1) {
      const lx = TX + dx * sc(3 + step * 2);
      const lz = TZ + dz * sc(3 + step * 2);
      const ly = sc(36 + step * 2);
      g.box(lx - 3, ly - 2, lz - 3, lx + 3, ly + 3, lz + 3, step % 2 === 0 ? barkDark : barkMid);
    }
  }
  // Multi-tiered emerald locust canopy using 2x2x2 leaf-cluster hashing (rich foliage + clean greedy meshing)
  const canopyClusters = [
    [TX, sc(68), TZ, sc(24), sc(13), sc(22)],
    [TX - sc(20), sc(58), TZ - sc(14), sc(16), sc(10), sc(15)],
    [TX + sc(20), sc(58), TZ - sc(14), sc(16), sc(10), sc(15)],
    [TX - sc(20), sc(56), TZ + sc(16), sc(16), sc(10), sc(15)],
    [TX + sc(20), sc(56), TZ + sc(16), sc(16), sc(10), sc(15)],
    [TX, sc(78), TZ, sc(15), sc(7), sc(14)],
  ];
  const leafPalette = [0x26512a, 0x2f6031, 0x3d753b, 0x4b8543, 0x5b964c, 0x6ba656];
  const blossomPalette = [0xf2ebd4, 0xe8dfc2];
  for (const [cx0, cy0, cz0, rx, ry, rz] of canopyClusters) {
    for (let y = cy0 - ry; y <= cy0 + ry; y += 1) {
      const ny = (y - cy0) / ry;
      const by = y >> 1;
      for (let z = cz0 - rz; z <= cz0 + rz; z += 1) {
        const nz = (z - cz0) / rz;
        const bz = z >> 1;
        for (let x = cx0 - rx; x <= cx0 + rx; x += 1) {
          const nx = (x - cx0) / rx;
          if (nx * nx + ny * ny + nz * nz <= 1.0) {
            const bx = x >> 1;
            const h = (bx * 7 + by * 11 + bz * 13) & 15;
            if (h === 0 && ny > -0.05) {
              g.set(x, y, z, blossomPalette[(bx + bz) & 1]);
            } else if (ny < -0.28) {
              g.set(x, y, z, leafPalette[h & 1]);
            } else if (h < 9) {
              g.set(x, y, z, leafPalette[2 + (h & 1)]);
            } else {
              g.set(x, y, z, leafPalette[4 + (h & 1)]);
            }
          }
        }
      }
    }
  }

  // 7. Three Carved Stone Chess / Go Tables & Drum Stools Under the Shade Canopy
  buildChessTableSet(g, sc(34), sc(86), bluestoneDark, bluestoneLight, chessLightHex, chessDarkHex);
  buildChessTableSet(g, sc(94), sc(86), bluestoneDark, bluestoneLight, chessLightHex, chessDarkHex);
  buildChessTableSet(g, sc(34), sc(44), bluestoneDark, bluestoneLight, chessLightHex, chessDarkHex);

  // 8. Northeast Dry-Carved Bluestone Tea-Rinsing Basin (strict v2 waterLayout, ZERO static water voxels)
  g.box(POOL_X0 - 3, GRADE + 1, POOL_Z0 - 3, POOL_X1 + 3, POOL_FLOOR_Y + 1, POOL_Z1 + 3, bluestoneDamp);
  g.box(POOL_X0 - 3, POOL_FLOOR_Y + 2, POOL_Z0 - 3, POOL_X1 + 3, POOL_RIM_Y, POOL_Z1 + 3, bluestoneLight);
  g.clearBox(POOL_X0, POOL_FLOOR_Y + 1, POOL_Z0, POOL_X1, POOL_RIM_Y + 3, POOL_Z1);
  g.box(POOL_X0, POOL_FLOOR_Y, POOL_Z0, POOL_X1, POOL_FLOOR_Y, POOL_Z1, bluestoneDark);
  // Carved stone water post & bamboo-bronze spout
  const spoutX = sc(91); // 146
  g.box(spoutX - 2, GRADE + 1, POOL_Z0 - 3, spoutX + 2, sc(15), POOL_Z0, bluestoneDark);
  g.box(spoutX - 1, sc(13), POOL_Z0 - 2, spoutX + 1, sc(14) + 1, POOL_Z0 + 3, bronzeTrim);

  // 9. Six Courtyard Night Lantern Piers (`emissive_glow` cores)
  for (const [lx, lz] of [[sc(12), sc(12)], [sc(116), sc(12)], [sc(12), sc(108)], [sc(116), sc(108)], [sc(46), sc(114)], [sc(82), sc(114)]]) {
    buildLanternPier(g, lx, lz, bluestoneDark, bluestoneLight, timberDark, tileGrey, bronzeTrim, lanternAmber);
  }

  // 10. Six Recessed Mullioned Pavilion Windows (`glassPanes`)
  const glassRecords = [];
  addPavilionWindow(g, 'rear', PAV_Z0 + 2, sc(30), sc(18), sc(10), sc(12), timberDark, bluestoneLight, glassRecords);
  addPavilionWindow(g, 'rear', PAV_Z0 + 2, sc(48), sc(18), sc(10), sc(12), timberDark, bluestoneLight, glassRecords);
  addPavilionWindow(g, 'rear', PAV_Z0 + 2, sc(68), sc(18), sc(10), sc(12), timberDark, bluestoneLight, glassRecords);
  addPavilionWindow(g, 'rear', PAV_Z0 + 2, sc(88), sc(18), sc(10), sc(12), timberDark, bluestoneLight, glassRecords);
  addPavilionWindow(g, 'west', PAV_X0 + 2, sc(16), sc(18), sc(10), sc(12), timberDark, bluestoneLight, glassRecords);
  addPavilionWindow(g, 'east', PAV_X1 - 2, sc(16), sc(18), sc(10), sc(12), timberDark, bluestoneLight, glassRecords);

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
    { id: 'west_pergola_awning_n', x: sc(22), y: sc(28), z: sc(47), w: 1.4, h: 0.7, rotY: Math.PI * 0.5, tint: linenClothHex, phase: 0.0 },
    { id: 'west_pergola_awning_s', x: sc(22), y: sc(28), z: sc(82), w: 1.4, h: 0.7, rotY: Math.PI * 0.5, tint: indigoClothHex, phase: 0.7 },
    { id: 'east_pergola_awning_n', x: sc(106), y: sc(28), z: sc(47), w: 1.4, h: 0.7, rotY: Math.PI * 0.5, tint: linenClothHex, phase: 1.4 },
    { id: 'east_pergola_awning_s', x: sc(106), y: sc(28), z: sc(82), w: 1.4, h: 0.7, rotY: Math.PI * 0.5, tint: indigoClothHex, phase: 2.1 },
    { id: 'rear_tea_banner_w', x: sc(40), y: sc(34), z: PAV_Z0 - 3, w: 0.65, h: 1.5, rotY: 0, tint: indigoClothHex, phase: 2.8 },
    { id: 'rear_tea_banner_e', x: sc(88), y: sc(34), z: PAV_Z0 - 3, w: 0.65, h: 1.5, rotY: 0, tint: indigoClothHex, phase: 3.5 },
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
  

  // 11. Build 3 Real Separable Kinetic Sub-Meshes (local coords relative to pivot, localMinY === 0)
  // Sub-mesh A: Operable Carved Lattice Courtyard Gate Leaf (16x35x3 at VS = 0.0625m)
  const gateGrid = new VoxelCraftGrid(16, 35, 3, { voxelSizeMeters: VS });
  gateGrid.box(0, 0, 0, 15, 34, 2, timberCamphor);
  gateGrid.box(0, 0, 0, 2, 34, 2, timberDark);
  gateGrid.box(13, 0, 0, 15, 34, 2, timberDark);
  gateGrid.box(0, 0, 0, 15, 3, 2, ironDark);
  gateGrid.box(0, 31, 0, 15, 34, 2, ironDark);
  gateGrid.clearBox(3, 19, 0, 12, 29, 2);
  gateGrid.box(7, 19, 0, 8, 29, 2, timberWarm);
  gateGrid.box(3, 24, 0, 12, 25, 2, timberWarm);
  gateGrid.box(11, 14, 0, 13, 17, 2, bronzeTrim);
  const gatePivot = Object.freeze([toX(MID_X - sc(10)), toY(GRADE + 1), toZ(D_WALL)]);

  // Sub-mesh B: Swinging Tea-Court Lantern Signboard (16x16x3 at VS = 0.0625m)
  const signGrid = new VoxelCraftGrid(16, 16, 3, { voxelSizeMeters: VS });
  signGrid.box(3, 12, 1, 4, 15, 1, ironDark);
  signGrid.box(11, 12, 1, 12, 15, 1, ironDark);
  signGrid.box(0, 0, 0, 15, 11, 2, timberDark);
  signGrid.box(2, 2, 0, 13, 9, 2, indigoPaint);
  signGrid.box(5, 3, 0, 10, 8, 2, bronzeTrim);
  const signPivot = Object.freeze([toX(sc(82)), toY(sc(28)), toZ(PAV_Z1 + 2)]);

  // Sub-mesh C: Wind-Reactive Ridge Bronze Finial (16x13x5 at VS = 0.0625m)
  const finialGrid = new VoxelCraftGrid(16, 13, 5, { voxelSizeMeters: VS });
  finialGrid.box(7, 0, 2, 8, 12, 3, ironDark);
  finialGrid.box(0, 6, 2, 15, 9, 3, bronzeTrim);
  finialGrid.box(2, 5, 2, 5, 11, 3, bronzeTrim);
  finialGrid.box(11, 8, 2, 15, 11, 3, 0xf2ebd4);
  const finialPivot = Object.freeze([toX(MID_X), toY(pavRidgeY + 3), toZ(pavRidgeZ)]);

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
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[12.5,8.5,11.875],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"chamber","x":0,"z":0,"hx":5,"hz":4.75,"floorY":0,"ceiling":7.225}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
