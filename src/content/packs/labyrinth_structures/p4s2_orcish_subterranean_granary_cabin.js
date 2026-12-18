/**
 * @file src/content/packs/labyrinth_structures/p4s2_orcish_subterranean_granary_cabin.js
 * Unified Variant B (0.0625m + ArchitecturalRelief + paint()) Precision Upgrade:
 * `c1_lab_orcish_subterranean_granary_cabin` (地底储粮厚木石基仓屋 / Subterranean Cyclopean-Plinth Ironwood Granary Cabin).
 *
 * Ironthorn frontier subterranean granary cabin upgraded to 0.0625m (1/16m):
 * - Solid grounded dry-masonry cyclopean basalt skirt from y = 0 (`groundOffsetY = 0`)
 *   elevating the ironwood floor against cave dampness, with stone approach stairs facing +Z.
 * - Forecourt dry-carved basalt seepage-drainage sump trough fed by an iron drainage spout
 *   driven by strict v2 `waterLayout` (1 pool + 1 pour flow, zero static water voxels).
 * - Interlocking log-crib ironwood walls with protruding notched log corners, riveted black-iron
 *   straps, 6.25cm `ArchitecturalRelief` stepped basalt buttress piers (`steppedPier`), wide
 *   arched loading portal (`archRing`) crowned by a glowing Ironthorn clan totem crest
 *   (`emissive_rune`) flanked by carved ivory tusks, arched hearth firebox (`archRing`), and
 *   6 warm-lit iron-barred windows (`glassPanes`).
 * - Walkable interior (`orcish_granary_main_hall`) featuring a damp-proof charcoal brazier and
 *   jerky-smoking hearth (`emissive_glow` firebox + iron kettle + corbelled chimney flue),
 *   iron-hooped salted meat barrels, linen grain sacks, and quartermaster tally desk.
 * - Stepped dark-shingle pitched roof with exposed rafter tails (`endgrain`), tusk-horned ridge
 *   finials, overhanging grain-sack hoist boom, four physically anchored iron-caged oil lanterns
 *   (`emissive_glow`), 4 clan-crimson and ochre banners (`clothParts`), and 3 separable kinetic
 *   sub-meshes (`localMinY === 0`, zero double-offset).
 */

import { archRing, steppedPier, wallFrame } from '../../../core/ArchitecturalRelief.js';
import { VoxelCraftGrid, buildCraftAssetHandle, shadeColorHex } from '../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c1_lab_orcish_subterranean_granary_cabin';

const VS = 0.0625; // 16 voxels/m
const S = 1.28;
const sc = (v) => Math.round(v * S);

const W = 176; // 11.00m
const H = 124; // 7.75m
const D = 134; // 8.375m

const CX = sc(68); // 87
const CZ = sc(52); // 67
const FLOOR_Y = sc(8); // 10
const PLATE_Y = sc(50); // 64

const HOIST_NODE = 'granary_sack_hoist_hook';
const SIGN_NODE = 'granary_clan_tusk_sign';
const VANE_NODE = 'granary_flue_wind_vane';

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

const staticPos = (vx, vy, vz) =>
  Object.freeze({
    x: r4((vx - CX) * VS),
    y: r4(vy * VS),
    z: r4((vz - CZ) * VS),
  });

const staticVec3 = (vx, vy, vz) =>
  Object.freeze([
    r4((vx - CX) * VS),
    r4(vy * VS),
    r4((vz - CZ) * VS),
  ]);

export const facadePlan = Object.freeze({
  a: sc(16),
  b: sc(120),
  c: sc(16),
  d: sc(76),
  grade: FLOOR_Y,
  plate: PLATE_Y,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([r3((PLATE_Y - FLOOR_Y) * VS)]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'orcish_granary_main_hall',
      name: '地底厚木储粮与熏肉仓厅',
      floor: 1,
      floorYMeters: r3(FLOOR_Y * VS),
      boundsVoxels: Object.freeze({ x0: sc(20), x1: sc(116), y0: FLOOR_Y + 1, y1: PLATE_Y - 3, z0: sc(20), z1: sc(72) }),
      walkable: true,
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'south_basalt_granary_steps',
      fromFloor: 0,
      toFloor: 1,
      boundsVoxels: Object.freeze({ x0: sc(50), x1: sc(86), y0: 0, y1: FLOOR_Y, z0: sc(76), z1: sc(90) }),
      direction: 'north',
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'south_granary_loading_portal',
      face: 'front',
      floor: 1,
      clearWidthMeters: r3(sc(24) * VS),
      clearHeightMeters: r3(sc(30) * VS),
      boundsVoxels: Object.freeze({ x0: sc(56), x1: sc(79), y0: FLOOR_Y + 1, y1: sc(39), z0: sc(72), z1: sc(78) }),
    }),
  ]),
  waterCavities: Object.freeze([
    Object.freeze({
      id: 'forecourt_drainage_sump_trough',
      kind: 'seepage_drainage_sump',
      bedYMeters: r4(sc(6) * VS),
      rimYMeters: r4(sc(12) * VS),
      surfaceYMeters: r4(+(10.8 * S) * VS),
      boundsVoxels: Object.freeze({ x0: sc(17), y0: sc(6), z0: sc(85), x1: sc(39), y1: sc(12), z1: sc(91) }),
    }),
  ]),
});

const INTERACTION_SOCKETS = Object.freeze([
  Object.freeze({
    id: 'sock_sack_hoist_control',
    role: 'control',
    label: '拉动山墙铁滑轮粮袋吊钩',
    approachLocal: Object.freeze({ position: staticPos(sc(68), FLOOR_Y, sc(86)) }),
    contactLocal: Object.freeze({ position: staticPos(sc(68), sc(52), sc(85)) }),
    exitLocal: Object.freeze({ position: staticPos(sc(68), FLOOR_Y, sc(92)) }),
  }),
  Object.freeze({
    id: 'sock_ration_barrel_crib',
    role: 'storage',
    label: '开启铁箍腌肉桶与干菌粮柜',
    approachLocal: Object.freeze({ position: staticPos(sc(36), FLOOR_Y, sc(34)) }),
    contactLocal: Object.freeze({ position: staticPos(sc(36), FLOOR_Y + sc(12), sc(24)) }),
    exitLocal: Object.freeze({ position: staticPos(sc(36), FLOOR_Y, sc(40)) }),
  }),
  Object.freeze({
    id: 'sock_ration_tally_journal',
    role: 'text',
    label: '翻阅地底冬储军粮与盐渍清册',
    approachLocal: Object.freeze({ position: staticPos(sc(68), FLOOR_Y, sc(52)) }),
    contactLocal: Object.freeze({ position: staticPos(sc(68), FLOOR_Y + sc(11), sc(44)) }),
    exitLocal: Object.freeze({ position: staticPos(sc(68), FLOOR_Y, sc(58)) }),
  }),
  Object.freeze({
    id: 'sock_drainage_sump_trough',
    role: 'water',
    label: '检视防潮排水集水石槽',
    approachLocal: Object.freeze({ position: staticPos(sc(28), sc(2), sc(97)) }),
    contactLocal: Object.freeze({ position: staticPos(sc(28), sc(10), sc(91)) }),
    exitLocal: Object.freeze({ position: staticPos(sc(28), sc(2), sc(99)) }),
  }),
  Object.freeze({
    id: 'sock_brazier_lantern_switch',
    role: 'light',
    label: '拨旺防潮炭火盆与檐下铁灯',
    approachLocal: Object.freeze({ position: staticPos(sc(104), FLOOR_Y, sc(42)) }),
    contactLocal: Object.freeze({ position: staticPos(sc(104), FLOOR_Y + sc(10), sc(34)) }),
    exitLocal: Object.freeze({ position: staticPos(sc(104), FLOOR_Y, sc(48)) }),
  }),
  Object.freeze({
    id: 'sock_clan_totem_clue',
    role: 'clue',
    label: '检视铁棘图腾符文徽记',
    approachLocal: Object.freeze({ position: staticPos(sc(68), FLOOR_Y, sc(82)) }),
    contactLocal: Object.freeze({ position: staticPos(sc(68), sc(43), sc(77)) }),
    exitLocal: Object.freeze({ position: staticPos(sc(68), FLOOR_Y, sc(88)) }),
  }),
  Object.freeze({
    id: 'sock_tusk_sign_control',
    role: 'control',
    label: '拨动野猪獠牙军粮店招',
    approachLocal: Object.freeze({ position: staticPos(sc(126), sc(2), sc(84)) }),
    contactLocal: Object.freeze({ position: staticPos(sc(126), sc(29), sc(77)) }),
    exitLocal: Object.freeze({ position: staticPos(sc(126), sc(2), sc(88)) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  familyId: 'orcish_granary_cribs',
  variantId: 'p4s2_orcish_subterranean_granary_cabin',
  interactionSockets: INTERACTION_SOCKETS,
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: HOIST_NODE,
    node: HOIST_NODE,
    label: '粮袋铁滑轮吊钩',
    mode: 'oscillate',
    axis: Object.freeze([1, 0, 0]),
    amplitude: 0.2,
    speed: 1.35,
    phase: 0.0,
    pivot: staticVec3(sc(68), sc(55), sc(85)),
  }),
  Object.freeze({
    id: SIGN_NODE,
    node: SIGN_NODE,
    label: '野猪獠牙军粮店招',
    mode: 'wind',
    axis: Object.freeze([0, 0, 1]),
    amplitude: 0.16,
    speed: 1.5,
    phase: 0.5,
    pivot: staticVec3(sc(126) + 0.5, sc(29), sc(77)),
  }),
  Object.freeze({
    id: VANE_NODE,
    node: VANE_NODE,
    label: '烟囱战斧铁风标',
    mode: 'oscillate',
    axis: Object.freeze([0, 1, 0]),
    amplitude: 0.4,
    speed: 1.1,
    phase: 0.9,
    pivot: staticVec3(sc(104), sc(84), sc(28)),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'port_sack_hoist_control',
      kind: 'control',
      socket: 'sock_sack_hoist_control',
      node: HOIST_NODE,
      at: staticVec3(sc(68), sc(55), sc(85)),
    }),
    Object.freeze({
      id: 'port_ration_barrel_crib',
      kind: 'storage',
      socket: 'sock_ration_barrel_crib',
      at: staticVec3(sc(36), FLOOR_Y + sc(12), sc(24)),
      slots: 24,
      accepts: Object.freeze(['salted_jerky', 'fungus_biscuits', 'grain_sacks', 'firewood']),
    }),
    Object.freeze({
      id: 'port_ration_tally_journal',
      kind: 'text',
      socket: 'sock_ration_tally_journal',
      at: staticVec3(sc(68), FLOOR_Y + sc(11), sc(44)),
    }),
    Object.freeze({
      id: 'port_drainage_sump_trough',
      kind: 'water',
      socket: 'sock_drainage_sump_trough',
      at: staticVec3(sc(28), sc(10), sc(88)),
    }),
    Object.freeze({
      id: 'port_brazier_lantern_switch',
      kind: 'light',
      socket: 'sock_brazier_lantern_switch',
      at: staticVec3(sc(104), FLOOR_Y + sc(10), sc(34)),
    }),
    Object.freeze({
      id: 'port_clan_totem_clue',
      kind: 'clue',
      socket: 'sock_clan_totem_clue',
      at: staticVec3(sc(68), sc(43), sc(77)),
    }),
    Object.freeze({
      id: 'port_tusk_sign_control',
      kind: 'control',
      socket: 'sock_tusk_sign_control',
      node: SIGN_NODE,
      at: staticVec3(sc(126) + 0.5, sc(29), sc(77)),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '地底储粮厚木石基仓屋',
  nameEn: 'Subterranean Cyclopean-Plinth Ironwood Granary Cabin',
  category: 'building',
  baseClass: 'ArchitecturalBuildingBase',
  familyId: 'orcish_granary_cribs',
  variantId: 'p4s2_orcish_subterranean_granary_cabin',
  voxelSize: VS,
  dimensions: Object.freeze([W, H, D]),
  doorClearWidthM: r3(sc(24) * VS),
  facadePlan,
  interiorMeta,
  furnishingMeta,
  kineticParts,
  atomicSpec,
});

function measureOccupied(g) {
  const gx = g.dimX ?? g.w ?? g.width;
  const gy = g.dimY ?? g.h ?? g.height;
  const gz = g.dimZ ?? g.d ?? g.depth;
  let minX = gx;
  let maxX = -1;
  let minY = gy;
  let maxY = -1;
  let minZ = gz;
  let maxZ = -1;
  for (let z = 0; z < gz; z += 1) {
    for (let y = 0; y < gy; y += 1) {
      for (let x = 0; x < gx; x += 1) {
        if (g.get(x, y, z) !== 0) {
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
  const handle = buildCraftAssetHandle(`${entryId}__${name}`, subGrid, {
    lodLevel,
    roughness: 0.78,
    metalness: 0.3,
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

function weathered(fn) {
  return (x, y, z) => {
    const c = fn(x, y, z);
    if (y <= FLOOR_Y + 4) return shadeColorHex(c, 0.88);
    if (y <= FLOOR_Y + 14) return shadeColorHex(c, 0.94);
    if (y >= PLATE_Y - 6 && y <= PLATE_Y) return shadeColorHex(c, 0.91);
    return c;
  };
}


// Blueprint 402B: pure-data dry closed-shell fluid container sidecar
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: "forecourt_drainage_sump_pool",
    closedShell: true,
    initialMass: 0,
    capacityL: 335,
    spillRimY: 0.9375,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "forecourt_drainage_sump_pool_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: -3.1563,
          y: 0.9375,
          z: 2.9063,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 0.175,
      }),
      Object.freeze({
        id: "forecourt_drainage_sump_pool_inlet",
        kind: "inlet",
        localPos: Object.freeze({
          x: -3.1563,
          y: 1.0875,
          z: 2.8375,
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
    id: "forecourt_drainage_sump_pool_source",
    kind: "spout_inlet",
    flowRateLs: 1.5,
    localPos: Object.freeze({
      x: -3.1563,
      y: 1.1875,
      z: 2.9063,
    }),
    normal: Object.freeze({
      x: 0,
      y: -1,
      z: 0,
    }),
    radiusM: 0.15,
  }),
]);

function _buildDryRaw(id = entryId, ctx = {}) {
  const g = grid(W, H, D, VS);
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;

  // VoxelV3SurfaceCraft procedural Ironthorn Orcish subterranean palette with quantized weathering
  const basaltBed = weathered(paint('ashlar', 0x3b3938));
  const basaltMegalith = weathered(paint('ashlar', 0x4f4c49));
  const basaltTrim = weathered(paint('ashlar', 0x6e6a65));
  const caveMoss = weathered(paint('thatch', 0x4c6138));
  const ironwoodDark = weathered(paint('timber', 0x3f2a1d));
  const ironwoodMid = weathered(paint('timber', 0x664935));
  const ironwoodWarm = weathered(paint('timber', 0x855c3c));
  const ironwoodEnd = weathered(paint('endgrain', 0x8d6342));
  const shingleDark = weathered(paint('tile', 0x342820));
  const shingleMid = weathered(paint('tile', 0x4f3d30));
  const forgedIron = weathered(paint('metal', 0x2c3036));
  const bronzeRivet = weathered(paint('metal', 0xb8863c));
  const tuskIvory = weathered(paint('ashlar', 0xe4dcc8));
  const clanCrimson = weathered(paint('silk', 0x8f382c));
  const sackLinen = weathered(paint('silk', 0xc4b592));
  const bunkHide = weathered(paint('fur', 0x6b3b2e));

  const A = sc(16);
  const B = sc(120);
  const C = sc(16);
  const D_WALL = sc(76);

  // 1. Grounded Dry-Masonry Cyclopean Basalt Plinth (y = 0..10, solid to y = 0)
  g.box(sc(4), 0, sc(4), sc(131), 2, sc(99), basaltBed);
  g.box(sc(10), 3, sc(12), sc(125), 5, sc(80), caveMoss);
  g.box(sc(12), 5, sc(14), sc(123), FLOOR_Y, sc(78), basaltMegalith);
  g.box(sc(12), FLOOR_Y, sc(14), sc(123), FLOOR_Y, sc(15), basaltTrim);
  g.box(sc(12), FLOOR_Y, sc(77), sc(123), FLOOR_Y, sc(78), basaltTrim);
  g.box(sc(12), FLOOR_Y, sc(14), sc(13), FLOOR_Y, sc(78), basaltTrim);
  g.box(sc(122), FLOOR_Y, sc(14), sc(123), FLOOR_Y, sc(78), basaltTrim);

  // Heavy Stepped Basalt Front Approach Stairs
  for (let s = 0; s < 4; s += 1) {
    const sy = FLOOR_Y - s * 2;
    g.box(sc(50 - s), 3, sc(79 + s * 3), sc(86 + s), sy, sc(81 + s * 3), s === 0 ? basaltTrim : basaltMegalith);
  }

  // 2. Forecourt Dry-Carved Basalt Seepage-Drainage Sump Trough
  g.box(sc(14), 3, sc(82), sc(42), sc(12), sc(94), basaltMegalith);
  g.box(sc(13), sc(11), sc(81), sc(43), sc(12), sc(95), basaltTrim);
  g.clearBox(sc(17), sc(6), sc(85), sc(39), sc(12), sc(91));
  g.box(sc(25), 3, sc(79), sc(31), sc(17), sc(82), basaltMegalith);
  g.box(sc(27), sc(13), sc(82), sc(29), sc(15), sc(86), forgedIron);

  // 3. Interlocking Log-Crib Ironwood Cabin Walls
  for (let ly = FLOOR_Y + 1; ly <= PLATE_Y - 3; ly += 1) {
    const logMat = (Math.floor((ly - FLOOR_Y) / 4) % 2 === 0) ? ironwoodMid : ironwoodDark;
    g.box(A, ly, C, B, ly, C + 4, logMat);
    g.box(A, ly, D_WALL - 4, B, ly, D_WALL, logMat);
    g.box(A, ly, C, A + 4, ly, D_WALL, logMat);
    g.box(B - 4, ly, C, B, ly, D_WALL, logMat);
    // Protruding notched log-crib corner joints with endgrain tips
    if ((ly - FLOOR_Y) % 4 === 1) {
      g.box(A - 4, ly, C, A, ly + 1, C + 4, ironwoodEnd);
      g.box(B, ly, C, B + 4, ly + 1, C + 4, ironwoodEnd);
      g.box(A - 4, ly, D_WALL - 4, A, ly + 1, D_WALL, ironwoodEnd);
      g.box(B, ly, D_WALL - 4, B + 4, ly + 1, D_WALL, ironwoodEnd);
      g.box(A, ly, C - 4, A + 4, ly + 1, C, ironwoodEnd);
      g.box(B - 4, ly, C - 4, B, ly + 1, C, ironwoodEnd);
      g.box(A, ly, D_WALL, A + 4, ly + 1, D_WALL + 4, ironwoodEnd);
      g.box(B - 4, ly, D_WALL, B, ly + 1, D_WALL + 4, ironwoodEnd);
    }
  }
  // Riveted Black-Iron Structural Straps & Wall Plates
  for (const px of [A, sc(52), sc(81), B - 4]) {
    g.box(px, FLOOR_Y + 1, D_WALL - 4, px + 4, PLATE_Y, D_WALL, forgedIron);
    g.box(px, FLOOR_Y + 1, C, px + 4, PLATE_Y, C + 4, forgedIron);
  }
  g.box(A, PLATE_Y - 3, C, B, PLATE_Y, C + 4, forgedIron);
  g.box(A, PLATE_Y - 3, D_WALL - 4, B, PLATE_Y, D_WALL, forgedIron);
  g.box(A, PLATE_Y - 3, C, A + 4, PLATE_Y, D_WALL, forgedIron);
  g.box(B - 4, PLATE_Y - 3, C, B, PLATE_Y, D_WALL, forgedIron);

  // 6.25cm ArchitecturalRelief: Stepped Basalt Buttress Piers anchoring all 4 facades
  const frontStamp = wallFrame(g, 'front', D_WALL);
  const rearStamp = wallFrame(g, 'rear', C);
  const leftStamp = wallFrame(g, 'left', A);
  const rightStamp = wallFrame(g, 'right', B);
  for (const px of [sc(53), sc(83)]) {
    steppedPier(frontStamp, { center: px, base: 2, spring: 22, half: 3, stone: basaltMegalith, trim: basaltTrim });
  }
  for (const px of [sc(24), sc(60), sc(100)]) {
    steppedPier(rearStamp, { center: px, base: 2, spring: 22, half: 3, stone: basaltMegalith, trim: basaltTrim });
  }
  for (const pz of [sc(28), sc(62)]) {
    steppedPier(leftStamp, { center: pz, base: 2, spring: 22, half: 3, stone: basaltMegalith, trim: basaltTrim });
    steppedPier(rightStamp, { center: pz, base: 2, spring: 22, half: 3, stone: basaltMegalith, trim: basaltTrim });
  }

  // Carve Wide Front Granary Loading Portal + iron-banded archRing
  g.clearBox(sc(56), FLOOR_Y + 1, D_WALL - 5, sc(79), sc(38), D_WALL + 2);
  archRing(frontStamp, {
    center: CX,
    spring: sc(27),
    radius: sc(12),
    thickness: 3,
    depth: 3,
    stone: forgedIron,
    joint: ironwoodDark,
    key: bronzeRivet,
  });
  // Glowing Ironthorn Clan Totem Crest (`emissive_rune`) & Carved Ivory Tusks above portal
  g.box(sc(63), sc(40), D_WALL, sc(73), sc(47), D_WALL + 3, forgedIron);
  g.box(sc(66), sc(42), D_WALL + 1, sc(69), sc(45), D_WALL + 3, 0xdc5d2a, 'emissive_rune');
  g.box(sc(60), sc(41), D_WALL, sc(62), sc(46), D_WALL + 3, tuskIvory);
  g.box(sc(74), sc(41), D_WALL, sc(76), sc(46), D_WALL + 3, tuskIvory);

  // 4. Six Iron-Barred Warm-Amber Granary Windows (`glassPanes`) with beveled sills & cross-bars
  const glassRecords = [];
  for (const [wx0, wx1] of [[sc(26), sc(40)], [sc(94), sc(108)]]) {
    g.clearBox(wx0, sc(23), D_WALL - 5, wx1, sc(36), D_WALL + 2);
    g.box(wx0 - 2, sc(21), D_WALL - 4, wx1 + 2, sc(22), D_WALL + 2, basaltTrim);
    g.box(wx0 - 2, sc(37), D_WALL - 4, wx1 + 2, sc(38), D_WALL + 2, forgedIron);
    const mx = Math.floor((wx0 + wx1) * 0.5);
    const my = Math.floor((sc(23) + sc(36)) * 0.5);
    g.box(mx, sc(23), D_WALL - 2, mx, sc(36), D_WALL - 1, forgedIron);
    g.box(wx0, my, D_WALL - 2, wx1, my, D_WALL - 1, forgedIron);
    glassRecords.push({ axis: 'z', x: (wx0 + wx1 + 1) * 0.5, y: sc(30), z: D_WALL - 1, w: (wx1 - wx0 + 1) * VS, h: (sc(36) - sc(23) + 1) * VS });
  }
  for (const [sx, gx] of [[A, A + 2], [B - 4, B - 2]]) {
    g.clearBox(sx - 2, sc(23), sc(36), sx + 6, sc(36), sc(52));
    g.box(sx - 1, sc(21), sc(35), sx + 5, sc(22), sc(53), basaltTrim);
    g.box(sx - 1, sc(37), sc(35), sx + 5, sc(38), sc(53), forgedIron);
    const mz = sc(44);
    const my = Math.floor((sc(23) + sc(36)) * 0.5);
    g.box(sx + 1, sc(23), mz, sx + 2, sc(36), mz, forgedIron);
    g.box(sx + 1, my, sc(36), sx + 2, my, sc(52), forgedIron);
    glassRecords.push({ axis: 'x', x: gx, y: sc(30), z: sc(44) + 0.5, w: (sc(52) - sc(36) + 1) * VS, h: (sc(36) - sc(23) + 1) * VS });
  }
  for (const [wx0, wx1] of [[sc(30), sc(44)], [sc(76), sc(90)]]) {
    g.clearBox(wx0, sc(23), C - 2, wx1, sc(36), C + 5);
    g.box(wx0 - 2, sc(21), C - 2, wx1 + 2, sc(22), C + 4, basaltTrim);
    g.box(wx0 - 2, sc(37), C - 2, wx1 + 2, sc(38), C + 4, forgedIron);
    const mx = Math.floor((wx0 + wx1) * 0.5);
    const my = Math.floor((sc(23) + sc(36)) * 0.5);
    g.box(mx, sc(23), C + 1, mx, sc(36), C + 2, forgedIron);
    g.box(wx0, my, C + 1, wx1, my, C + 2, forgedIron);
    glassRecords.push({ axis: 'z', x: (wx0 + wx1 + 1) * 0.5, y: sc(30), z: C + 1.5, w: (wx1 - wx0 + 1) * VS, h: (sc(36) - sc(23) + 1) * VS });
  }

  // 5. Interior Furnishings: Charcoal Brazier & Jerky-Smoking Hearth (with archRing), Barrels, Sacks & Desk
  g.box(sc(96), FLOOR_Y + 1, sc(22), sc(112), FLOOR_Y + sc(12), sc(36), basaltMegalith);
  g.clearBox(sc(100), FLOOR_Y + 4, sc(27), sc(108), FLOOR_Y + sc(10), sc(37));
  const hearthStamp = wallFrame(g, 'front', sc(36));
  archRing(hearthStamp, {
    center: sc(104),
    spring: FLOOR_Y + 7,
    radius: 5,
    thickness: 2,
    depth: 2,
    stone: basaltTrim,
    joint: basaltBed,
    key: bronzeRivet,
  });
  g.box(sc(102), FLOOR_Y + 4, sc(28), sc(105), FLOOR_Y + 7, sc(31), 0xdc5d2a, 'emissive_glow');
  // Iron jerky-smoking kettle & corbelled chimney stack rising through roof
  g.box(sc(101), FLOOR_Y + sc(13), sc(26), sc(107), FLOOR_Y + sc(17), sc(32), forgedIron);
  g.box(sc(101), FLOOR_Y + sc(17), sc(25), sc(107), sc(84), sc(31), forgedIron);
  g.box(sc(100), sc(81), sc(24), sc(108), sc(84), sc(32), bronzeRivet);
  g.box(sc(99), sc(83), sc(23), sc(109), sc(84), sc(33), forgedIron);

  // NW Salted Cave-Boar & Fungal-Jerky Barrel Crib
  g.box(sc(22), FLOOR_Y + 1, sc(20), sc(52), FLOOR_Y + sc(22), sc(26), ironwoodDark);
  for (let bx = sc(24); bx <= sc(46); bx += 9) {
    g.box(bx, FLOOR_Y + 1, sc(24), bx + 6, FLOOR_Y + sc(9), sc(29), ironwoodWarm);
    g.box(bx, FLOOR_Y + 4, sc(24), bx + 6, FLOOR_Y + 5, sc(29), forgedIron);
    g.box(bx, FLOOR_Y + 9, sc(24), bx + 6, FLOOR_Y + 10, sc(29), forgedIron);
  }
  g.box(sc(22), FLOOR_Y + 1, sc(56), sc(38), FLOOR_Y + sc(8), sc(68), sackLinen);
  g.box(sc(24), FLOOR_Y + sc(9), sc(58), sc(35), FLOOR_Y + sc(13), sc(66), sackLinen);
  g.box(sc(58), FLOOR_Y + 1, sc(38), sc(78), FLOOR_Y + sc(9), sc(48), ironwoodDark);
  g.box(sc(57), FLOOR_Y + sc(10), sc(37), sc(79), FLOOR_Y + sc(11), sc(49), ironwoodWarm);
  g.box(sc(63), FLOOR_Y + sc(12), sc(41), sc(71), FLOOR_Y + sc(12), sc(46), tuskIvory);
  g.box(sc(96), FLOOR_Y + 1, sc(54), sc(114), FLOOR_Y + sc(7), sc(66), ironwoodDark);
  g.box(sc(97), FLOOR_Y + sc(8), sc(55), sc(113), FLOOR_Y + sc(10), sc(65), bunkHide);

  // 6. Stepped Dark-Shingle Pitched Roof, Exposed Rafters, Hoist Boom & Tusk-Horned Ridge Finials
  g.box(A, PLATE_Y, C, B, PLATE_Y + 1, D_WALL, ironwoodDark);
  for (let bx = sc(18); bx <= sc(118); bx += 14) {
    g.box(bx, PLATE_Y - 3, sc(10), bx + 2, PLATE_Y + 1, sc(82), ironwoodWarm);
    g.box(bx, PLATE_Y - 3, sc(9), bx + 2, PLATE_Y - 1, sc(10), ironwoodEnd);
    g.box(bx, PLATE_Y - 3, sc(82), bx + 2, PLATE_Y - 1, sc(83), ironwoodEnd);
  }
  for (let t = 0; t < 18; t += 1) {
    const ry = PLATE_Y + 2 + t * 2;
    const insetZ = Math.min(sc(28), t * 2);
    const insetX = Math.min(sc(14), Math.floor(t * 1.1));
    const x0 = sc(10) + insetX;
    const x1 = sc(126) - insetX;
    const z0 = sc(10) + insetZ;
    const z1 = sc(82) - insetZ;
    if (x0 <= x1 && z0 <= z1) {
      g.box(x0, ry, z0, x1, ry + 1, z1, t % 2 === 0 ? shingleMid : shingleDark);
    }
  }
  // Heavy ironwood ridge beam & carved ivory tusk-horn ridge finials
  g.box(sc(24), sc(78), sc(44), sc(112), sc(80), sc(48), forgedIron);
  g.box(sc(22), sc(80), sc(44), sc(26), sc(84), sc(48), tuskIvory);
  g.box(sc(110), sc(80), sc(44), sc(114), sc(84), sc(48), tuskIvory);
  // Central Front Loft Hoist Gable & Iron Pulley Boom
  g.box(sc(62), PLATE_Y + 2, sc(70), sc(74), sc(68), sc(79), ironwoodMid);
  g.box(sc(66), sc(66), sc(76), sc(70), sc(68), sc(86), forgedIron);

  // 7. Four Physically Anchored Iron-Caged Oil Lanterns (`emissive_glow`, zero detached cells)
  const lanternCoords = [
    [sc(16), sc(80)],
    [sc(120), sc(80)],
    [sc(16), sc(12)],
    [sc(120), sc(12)],
  ];
  for (const [lx, lz] of lanternCoords) {
    g.box(lx, sc(48), lz, lx + 1, sc(52), lz + 1, forgedIron);
    g.box(lx - 1, sc(46), lz - 1, lx + 2, sc(47), lz + 2, bronzeRivet);
    g.box(lx - 1, sc(42), lz - 1, lx + 1, sc(45), lz + 1, 0xeda347, 'emissive_glow');
    g.box(lx - 1, sc(40), lz - 1, lx + 2, sc(41), lz + 2, forgedIron);
  }

  // 8. Fixed Support Brackets for SE Tusk Sign & Clan Banners (`clothParts`)
  g.box(sc(120), sc(40), sc(76), sc(128), sc(42), sc(78), forgedIron);
  for (const bx of [sc(26), sc(46), sc(88), sc(108)]) {
    g.box(bx, sc(47), sc(76), bx + 1, sc(51), sc(81), forgedIron);
  }

  // Align all overlays, waterLayout v2, and kinetic pivots to exact occupied bounds midpoint
  const { cx, cz, minY } = measureOccupied(g);
  const toX = (vx) => r4((vx - cx) * VS);
  const toY = (vy) => r4((vy - minY) * VS);
  const toZ = (vz) => r4((vz - cz) * VS);

  const glassPanes = Object.freeze(
    glassRecords.map((rec, idx) =>
      Object.freeze({
        id: `granary_cabin_glass_${idx + 1}`,
        position: Object.freeze([toX(rec.x), toY(rec.y), toZ(rec.z)]),
        size: Object.freeze([r4(rec.w), r4(rec.h)]),
        rotation: Object.freeze([0, rec.axis === 'x' ? r4(Math.PI * 0.5) : 0, 0]),
        tint: 0xeda347,
        opacity: 0.44,
      })
    )
  );

  // 4 Clan-Crimson & Ochre Ration Banners (`clothParts`, pin: 'top')
  const clothSpecs = [
    { id: 'granary_banner_w1', x: sc(26) + 0.5, y: sc(47), z: sc(81) + 0.3, w: 0.48, h: 1.0, tint: 0x8f382c, phase: 0.0 },
    { id: 'granary_banner_w2', x: sc(46) + 0.5, y: sc(47), z: sc(81) + 0.3, w: 0.48, h: 1.0, tint: 0xc99238, phase: 0.7 },
    { id: 'granary_banner_e1', x: sc(88) + 0.5, y: sc(47), z: sc(81) + 0.3, w: 0.48, h: 1.0, tint: 0xc99238, phase: 1.4 },
    { id: 'granary_banner_e2', x: sc(108) + 0.5, y: sc(47), z: sc(81) + 0.3, w: 0.48, h: 1.0, tint: 0x8f382c, phase: 2.1 },
  ];
  const clothParts = Object.freeze(
    clothSpecs.map((b) =>
      Object.freeze({
        id: b.id,
        position: Object.freeze([toX(b.x), r4(toY(b.y) - b.h * 0.5), toZ(b.z)]),
        size: Object.freeze([b.w, b.h]),
        rotation: Object.freeze([0, 0, 0]),
        tint: b.tint,
        pin: 'top',
        amplitude: 0.08,
        phase: b.phase,
      })
    )
  );

  // Strict v2 waterLayout inside the dry-carved seepage-drainage sump trough
  

  // 9. Build 3 Real Separable Kinetic Sub-Meshes (`localMinY === 0`, zero double-offset)
  const hoistGrid = new VoxelCraftGrid(8, 16, 8, { voxelSizeMeters: VS });
  hoistGrid.box(3, 8, 3, 4, 14, 4, forgedIron);
  hoistGrid.box(1, 9, 1, 6, 13, 6, bronzeRivet);
  hoistGrid.box(3, 3, 3, 4, 8, 4, sackLinen);
  hoistGrid.box(1, 0, 3, 6, 3, 4, forgedIron);
  const hoistPivot = Object.freeze([toX(sc(68)), toY(sc(54)), toZ(sc(85))]);

  const signGrid = new VoxelCraftGrid(13, 14, 6, { voxelSizeMeters: VS });
  signGrid.box(5, 11, 2, 7, 13, 3, forgedIron);
  signGrid.box(1, 1, 2, 11, 10, 3, ironwoodDark);
  signGrid.box(2, 2, 1, 10, 9, 4, clanCrimson);
  signGrid.box(3, 4, 1, 4, 8, 4, tuskIvory);
  signGrid.box(8, 4, 1, 9, 8, 4, tuskIvory);
  const signPivot = Object.freeze([toX(sc(126) + 0.5), toY(sc(29)), toZ(sc(77))]);

  const vaneGrid = new VoxelCraftGrid(16, 13, 6, { voxelSizeMeters: VS });
  vaneGrid.box(7, 0, 2, 8, 10, 3, forgedIron);
  vaneGrid.box(1, 6, 2, 14, 8, 3, bronzeRivet);
  vaneGrid.box(0, 5, 2, 4, 10, 3, forgedIron);
  vaneGrid.box(12, 6, 2, 15, 9, 3, clanCrimson);
  const vanePivot = Object.freeze([toX(sc(104)), toY(sc(84)), toZ(sc(28))]);

  const resolvedKineticParts = Object.freeze([
    Object.freeze({ ...kineticParts[0], pivot: hoistPivot }),
    Object.freeze({ ...kineticParts[1], pivot: signPivot }),
    Object.freeze({ ...kineticParts[2], pivot: vanePivot }),
  ]);

  ctx?.inspectGrid?.(g, 'root');
  const handle = finish(id, g, { ...ctx, lodLevel }, {
    roughness: 0.8,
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

  const hoistNode = buildKineticSubNode(HOIST_NODE, hoistGrid, hoistPivot, lodLevel);
  const signNode = buildKineticSubNode(SIGN_NODE, signGrid, signPivot, lodLevel);
  const vaneNode = buildKineticSubNode(VANE_NODE, vaneGrid, vanePivot, lodLevel);

  handle.object3D.children = [
    ...(handle.object3D.children ?? []),
    hoistNode,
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
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10.375,6.875,7.75],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"hall","x":0,"z":0,"hx":4.15,"hz":3.1,"floorY":0,"ceiling":5.8438}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = args[0] === ctx ? _buildRoomKitBase(entryId, ctx) : _buildRoomKitBase(...args);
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
