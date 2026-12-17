/**
 * @file src/content/packs/labyrinth_structures/deepwell_secret_floors_and_bosses/p4s2_blind_smith_forgehut.js
 * Phase 4 S2 Mastercraft upgrade module for `pack_c9_deepwell_secret_floors_and_bosses`:
 * `c9_dws_enc_blind_smith_forgehut` (盲铁匠残炉坊 / Blind-Smith Geothermal Remnant Forge).
 *
 * Subterranean geothermal-rift smithy architecture:
 * - Solid grounded black-basalt ashlar plinth, buttressed rear forge piers, and stepped south
 *   approach facing +Z from y = 0 (`groundOffsetY = 0`).
 * - Dark basalt stone walls banded with iron-strapped heavy timber beams, colossal stepped
 *   geothermal forge chimney (`CHIMNEY_TOP = 100`) with spark-arrestor crown, pitched riveted
 *   iron-tile roof with raised heat-vent clerestory cupola, West acoustic bronze blade-testing
 *   bell frame, and East dry-carved basalt quenching trough.
 * - Strict v2 `waterLayout` (3 dry-carved pools: exterior basalt quench trough, bronze feed
 *   spout, and interior tempering water basin + 1 quench pour flow, zero baked static water voxels).
 * - Walkable single-story smithy interior (`blind_smith_forge_hall`) with rear-east molten-iron
 *   geothermal hearth (`emissive_glow` 4x4x4 ember core), double-horned anvil, dry-carved
 *   tempering basin, weapon-testing blade racks, acoustic guidance rune plaque (`emissive_rune`),
 *   ingot storage chest, smith's tempering ledger, and flush-connected tie-beam forge lanterns.
 * - Eight iron-mullioned forge observation windows (`glassPanes`), eight spark-resistant heavy
 *   leather curtains and forgehouse banners (`clothParts`), flush-connected molten-amber lanterns
 *   (`emissive_glow`) and acoustic guidance rune cores (`emissive_rune`), plus 3 separable kinetic
 *   sub-meshes (zero double-offset): pumping forge leather bellows, pivoting forging trip-hammer
 *   lever, and swaying forged-iron anvil signboard.
 */

import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c9_dws_enc_blind_smith_forgehut';

const VS = 0.08; // 12.5 voxels/m
const W = 148; // 11.84m
const H = 112; // 8.96m
const D = 128; // 10.24m

const A = 20;
const B = 122;
const C = 22;
const D_WALL = 88;
const PORCH_Z1 = 104;
const MID_X = 71;
const MID_Z = 55;
const DOOR_X = 63;

const FLOOR_Y = 10; // 0.80m grounded black-basalt plinth
const PLATE_Y = 56; // 4.48m smithy eave plate
const RIDGE_Y = 78; // 6.24m roof ridge
const CUPOLA_TOP = 88; // raised heat-vent clerestory cupola
const CHIMNEY_TOP = 100; // 8.00m stepped basalt chimney crown

// Nominal occupied bounds midpoint (aligned dynamically via measureOccupied at build time)
const CX = 74;
const CZ = 63;

const BELLOWS_NODE = 'forge_leather_bellows';
const HAMMER_NODE = 'forge_trip_hammer';
const SIGN_NODE = 'forge_hanging_sign';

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
  a: A,
  b: B,
  c: C,
  d: D_WALL,
  mid: DOOR_X,
  grade: FLOOR_Y,
  plate: PLATE_Y,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([r3((PLATE_Y - FLOOR_Y) * VS)]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'blind_smith_forge_hall',
      name: '盲铁匠地热残炉与锻砧主坊',
      floor: 1,
      floorYMeters: r3(FLOOR_Y * VS),
      boundsVoxels: Object.freeze({
        x0: A + 4,
        x1: B - 4,
        y0: FLOOR_Y + 1,
        y1: PLATE_Y - 2,
        z0: C + 4,
        z1: D_WALL - 4,
      }),
      walkable: true,
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'forgehut_front_portal',
      face: '+z',
      x0: DOOR_X - 10,
      x1: DOOR_X + 10,
      y0: FLOOR_Y,
      y1: FLOOR_Y + 30,
      z: D_WALL,
      widthMeters: r3(20 * VS),
      heightMeters: r3(30 * VS),
      floorYMeters: r3(FLOOR_Y * VS),
    }),
  ]),
});

const INTERACTION_SOCKETS = Object.freeze([
  Object.freeze({
    id: 'sock_anvil_smithing_station',
    role: 'station',
    label: '在双角残砧与熔铁炉前锤锻修补重兵',
    approachLocal: Object.freeze({ position: staticPos(76, FLOOR_Y, 54) }),
    contactLocal: Object.freeze({ position: staticPos(88, FLOOR_Y + 10, 52) }),
    exitLocal: Object.freeze({ position: staticPos(72, FLOOR_Y, 60) }),
  }),
  Object.freeze({
    id: 'sock_forge_bellows_control',
    role: 'control',
    label: '拉动皮质鼓风风箱催旺地热熔铁炉火',
    approachLocal: Object.freeze({ position: staticPos(78, FLOOR_Y, 42) }),
    contactLocal: Object.freeze({ position: staticPos(82, FLOOR_Y + 12, 32) }),
    exitLocal: Object.freeze({ position: staticPos(74, FLOOR_Y, 46) }),
  }),
  Object.freeze({
    id: 'sock_ingot_storage_chest',
    role: 'storage',
    label: '开启铁箍深井矿锭与锻材储物箱',
    approachLocal: Object.freeze({ position: staticPos(42, FLOOR_Y, 72) }),
    contactLocal: Object.freeze({ position: staticPos(32, FLOOR_Y + 6, 72) }),
    exitLocal: Object.freeze({ position: staticPos(46, FLOOR_Y, 70) }),
  }),
  Object.freeze({
    id: 'sock_quench_water_trough',
    role: 'water',
    label: '于玄武岩淬火水槽与回火水盆浸刃淬火',
    approachLocal: Object.freeze({ position: staticPos(130, 2, 82) }),
    contactLocal: Object.freeze({ position: staticPos(130, 11, 70) }),
    exitLocal: Object.freeze({ position: staticPos(130, 2, 86) }),
  }),
  Object.freeze({
    id: 'sock_acoustic_rune_lanterns',
    role: 'light',
    label: '轻敲引路声律符文并拨亮铁铺挂灯',
    approachLocal: Object.freeze({ position: staticPos(DOOR_X, FLOOR_Y, PORCH_Z1 - 6) }),
    contactLocal: Object.freeze({ position: staticPos(DOOR_X, FLOOR_Y + 28, D_WALL) }),
    exitLocal: Object.freeze({ position: staticPos(DOOR_X, FLOOR_Y, PORCH_Z1) }),
  }),
  Object.freeze({
    id: 'sock_tempering_ledger',
    role: 'text',
    label: '触读盲铁匠刻录的听音辨火锻造手记',
    approachLocal: Object.freeze({ position: staticPos(46, FLOOR_Y, 38) }),
    contactLocal: Object.freeze({ position: staticPos(36, FLOOR_Y + 11, 32) }),
    exitLocal: Object.freeze({ position: staticPos(50, FLOOR_Y, 42) }),
  }),
  Object.freeze({
    id: 'sock_blade_testing_rack',
    role: 'display',
    label: '检视西墙试锋兵架上已回火的深井重兵',
    approachLocal: Object.freeze({ position: staticPos(38, FLOOR_Y, 54) }),
    contactLocal: Object.freeze({ position: staticPos(28, FLOOR_Y + 12, 54) }),
    exitLocal: Object.freeze({ position: staticPos(44, FLOOR_Y, 54) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  familyId: 'deepwell_blind_smith_forgehut',
  variantId: 'p4s2_blind_smith_forgehut',
  storageProfile: Object.freeze({
    kind: 'forge_ingot_and_temper_chest',
    slots: 24,
  }),
  interactionSockets: INTERACTION_SOCKETS,
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: BELLOWS_NODE,
    node: BELLOWS_NODE,
    label: '地热锻炉旁鼓风皮质风箱上叶',
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    amplitude: 0.22,
    speed: 1.85,
    phase: 0.0,
    pivot: staticVec3(86, FLOOR_Y + 11, 31),
  }),
  Object.freeze({
    id: HAMMER_NODE,
    node: HAMMER_NODE,
    label: '残砧侧机械锤锻铁锤杠杆臂',
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    amplitude: 0.26,
    speed: 2.1,
    phase: 0.5,
    pivot: staticVec3(94, FLOOR_Y + 14, 52),
  }),
  Object.freeze({
    id: SIGN_NODE,
    node: SIGN_NODE,
    label: '铁铺门廊悬吊锻铁铁砧招牌',
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    amplitude: 0.14,
    speed: 1.45,
    phase: 0.25,
    pivot: staticVec3(114, FLOOR_Y + 32, PORCH_Z1 + 1),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'port_anvil_smithing_station',
      kind: 'station',
      domain: 'smithing',
      socket: 'sock_anvil_smithing_station',
      node: HAMMER_NODE,
      at: staticVec3(88, FLOOR_Y + 10, 52),
    }),
    Object.freeze({
      id: 'port_forge_bellows_control',
      kind: 'control',
      socket: 'sock_forge_bellows_control',
      node: BELLOWS_NODE,
      at: staticVec3(86, FLOOR_Y + 11, 31),
    }),
    Object.freeze({
      id: 'port_ingot_storage_chest',
      kind: 'storage',
      socket: 'sock_ingot_storage_chest',
      at: staticVec3(32, FLOOR_Y + 6, 72),
      slots: 24,
      accepts: Object.freeze(['iron_ingots', 'abyssal_ore', 'whetstones', 'coal_chunks']),
    }),
    Object.freeze({
      id: 'port_quench_water_trough',
      kind: 'water',
      socket: 'sock_quench_water_trough',
      at: staticVec3(130, 11, 70),
    }),
    Object.freeze({
      id: 'port_acoustic_rune_lanterns',
      kind: 'light',
      socket: 'sock_acoustic_rune_lanterns',
      node: SIGN_NODE,
      at: staticVec3(DOOR_X, FLOOR_Y + 28, D_WALL),
    }),
    Object.freeze({
      id: 'port_tempering_ledger',
      kind: 'text',
      socket: 'sock_tempering_ledger',
      at: staticVec3(36, FLOOR_Y + 11, 32),
    }),
    Object.freeze({
      id: 'port_blade_testing_rack',
      kind: 'display',
      socket: 'sock_blade_testing_rack',
      at: staticVec3(28, FLOOR_Y + 12, 54),
      accepts: Object.freeze(['weapons', 'blades', 'forged_gear']),
      clearanceM: Object.freeze([0.5, 1.4, 1.4]),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '盲铁匠残炉坊',
  nameEn: 'Blind-Smith Geothermal Remnant Forge',
  category: 'building',
  baseClass: 'LabyrinthInhabitedStructureBase',
  familyId: 'deepwell_blind_smith_forgehut',
  variantId: 'p4s2_blind_smith_forgehut',
  voxelSize: VS,
  dimensions: Object.freeze([W, H, D]),
  doorClearWidthM: r3(20 * VS),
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
  const cells = g.cells;
  const strideY = g._strideY ?? gx * gz;
  const strideZ = g._strideZ ?? gx;
  let minX = gx;
  let maxX = -1;
  let minY = gy;
  let maxY = -1;
  let minZ = gz;
  let maxZ = -1;
  for (let y = 0; y < gy; y += 1) {
    const yOff = y * strideY;
    for (let z = 0; z < gz; z += 1) {
      const zOff = yOff + z * strideZ;
      for (let x = 0; x < gx; x += 1) {
        if (cells[zOff + x] !== 0) {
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
    minX,
    maxX,
    minY,
    maxY,
    minZ,
    maxZ,
    cx: (minX + maxX + 1) * 0.5,
    cz: (minZ + maxZ + 1) * 0.5,
  };
}

function buildKineticSubNode(name, subGrid, pivot, lodLevel, opts = {}) {
  const { alignY = 'bottom', alignX = 'center', alignZ = 'center' } = opts;
  const subHandle = buildCraftAssetHandle(`${entryId}__${name}`, subGrid, {
    voxelSizeMeters: VS,
    lodLevel,
    autoCenter: false,
    groundOffsetY: 0,
    roughness: 0.74,
    metalness: 0.36,
  });
  const buffers = subHandle.object3D?.buffers ?? [];
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  let minZ = Infinity;
  let maxZ = -Infinity;
  for (const buf of buffers) {
    const pos = buf.positions;
    if (!pos) continue;
    for (let i = 0; i < pos.length; i += 3) {
      if (pos[i] < minX) minX = pos[i];
      if (pos[i] > maxX) maxX = pos[i];
      if (pos[i + 1] < minY) minY = pos[i + 1];
      if (pos[i + 1] > maxY) maxY = pos[i + 1];
      if (pos[i + 2] < minZ) minZ = pos[i + 2];
      if (pos[i + 2] > maxZ) maxZ = pos[i + 2];
    }
  }
  const ox = Number.isFinite(minX) ? (alignX === 'right' ? maxX : alignX === 'left' ? minX : (minX + maxX) * 0.5) : 0;
  const oy = Number.isFinite(minY) ? (alignY === 'top' ? maxY : alignY === 'center' ? (minY + maxY) * 0.5 : minY) : 0;
  const oz = Number.isFinite(minZ) ? (alignZ === 'front' ? maxZ : alignZ === 'back' ? minZ : (minZ + maxZ) * 0.5) : 0;
  for (const buf of buffers) {
    const pos = buf.positions;
    if (!pos) continue;
    for (let i = 0; i < pos.length; i += 3) {
      pos[i] -= ox;
      pos[i + 1] -= oy;
      pos[i + 2] -= oz;
    }
    buf.name = buf.materialKey || name;
  }
  return {
    name,
    isBone: true,
    position: [...pivot],
    pivot: [...pivot],
    rotation: [0, 0, 0],
    scale: [1, 1, 1],
    buffers,
    children: [],
  };
}

function addForgeLantern(g, x, y, z, dxWall, dzWall, ironDark, bronzeBell, emberGlow) {
  const x0 = Math.min(x, x + dxWall);
  const x1 = Math.max(x, x + dxWall);
  const z0 = Math.min(z, z + dzWall);
  const z1 = Math.max(z, z + dzWall);
  g.box(x0, y + 3, z0, x1, y + 4, z1, ironDark);
  g.box(x - 1, y + 2, z - 1, x + 1, y + 2, z + 1, bronzeBell);
  g.box(x - 1, y - 2, z - 1, x + 1, y - 1, z + 1, ironDark);
  g.box(x - 1, y - 1, z - 1, x - 1, y + 2, z - 1, ironDark);
  g.box(x + 1, y - 1, z + 1, x + 1, y + 2, z + 1, ironDark);
  g.box(x, y, z, x + 1, y + 1, z + 1, emberGlow, 'emissive_glow');
}

function carveForgeWindowZ(g, wx, wy, zWall, dirZ, halfW, height, pal, windowDefs, id) {
  const zIn0 = dirZ > 0 ? zWall - 3 : zWall;
  const zIn1 = dirZ > 0 ? zWall : zWall + 3;
  const zOut1 = zWall + dirZ;
  const zOut2 = zWall + dirZ * 2;

  g.clearBox(wx - halfW, wy, zIn0, wx + halfW, wy + height, zIn1);

  g.box(wx - halfW - 2, wy - 2, zWall, wx + halfW + 2, wy - 1, zOut2, pal.basaltLight);
  g.box(wx - halfW - 2, wy, zWall, wx - halfW - 1, wy + height + 1, zOut1, pal.ironDark);
  g.box(wx + halfW + 1, wy, zWall, wx + halfW + 2, wy + height + 1, zOut1, pal.ironDark);
  g.box(wx - halfW - 2, wy + height + 1, zWall, wx + halfW + 2, wy + height + 2, zOut2, pal.ironDark);
  g.box(wx, wy, zWall, wx, wy + height, zOut1, pal.ironMid);
  g.box(wx - halfW, wy + Math.floor(height * 0.5), zWall, wx + halfW, wy + Math.floor(height * 0.5), zOut1, pal.ironMid);

  windowDefs.push({
    id,
    axis: 'z',
    x0: wx - halfW + 1,
    x1: wx + halfW - 1,
    y0: wy + 1,
    y1: wy + height - 1,
    z0: zWall - dirZ,
    z1: zWall - dirZ,
  });
}

function carveForgeWindowX(g, wz, wy, xWall, dirX, halfW, height, pal, windowDefs, id) {
  const xIn0 = dirX > 0 ? xWall - 3 : xWall;
  const xIn1 = dirX > 0 ? xWall : xWall + 3;
  const xOut1 = xWall + dirX;
  const xOut2 = xWall + dirX * 2;

  g.clearBox(xIn0, wy, wz - halfW, xIn1, wy + height, wz + halfW);

  g.box(xWall, wy - 2, wz - halfW - 2, xOut2, wy - 1, wz + halfW + 2, pal.basaltLight);
  g.box(xWall, wy, wz - halfW - 2, xOut1, wy + height + 1, wz - halfW - 1, pal.ironDark);
  g.box(xWall, wy, wz + halfW + 1, xOut1, wy + height + 1, wz + halfW + 2, pal.ironDark);
  g.box(xWall, wy + height + 1, wz - halfW - 2, xOut2, wy + height + 2, wz + halfW + 2, pal.ironDark);
  g.box(xWall, wy, wz, xOut1, wy + height, wz, pal.ironMid);
  g.box(xWall, wy + Math.floor(height * 0.5), wz - halfW, xOut1, wy + Math.floor(height * 0.5), wz + halfW, pal.ironMid);

  windowDefs.push({
    id,
    axis: 'x',
    x0: xWall - dirX,
    x1: xWall - dirX,
    y0: wy + 1,
    y1: wy + height - 1,
    z0: wz - halfW + 1,
    z1: wz + halfW - 1,
  });
}

export function build(id = entryId, ctx = {}) {
  const lodLevel = ctx?.lodLevel ?? ctx?.lod ?? 0;
  const g = grid(W, H, D, VS);

  // Immediate integer-evaluated painted surface palette (legal surfaces, high color richness)
  const basaltDark = paint('ashlar', 0x2c2f36);
  const basaltMid = paint('ashlar', 0x454952);
  const basaltLight = paint('ashlar', 0x676d78);
  const timberDark = paint('timber', 0x3d281c);
  const timberWarm = paint('timber', 0x765134);
  const ironDark = paint('metal', 0x23262c);
  const ironMid = paint('metal', 0x4a505c);
  const roofIron = paint('tile', 0x333944);
  const roofSeam = paint('tile', 0x4f5866);
  const bronzeBell = paint('metal', 0xb8843c);
  const leatherDark = paint('fur', 0x5c3724);
  const sootCrimson = paint('silk', 0x7c2a22);
  const parchmentTone = paint('plaster', 0xb8aa8e);
  const emberGlow = 0xff8c2b;
  const echoRune = 0x5ce6e6;

  const pal = {
    basaltDark,
    basaltMid,
    basaltLight,
    timberDark,
    timberWarm,
    ironDark,
    ironMid,
    roofIron,
    roofSeam,
    bronzeBell,
    leatherDark,
    sootCrimson,
    parchmentTone,
  };

  const windowDefs = [];

  // 1. Solid Grounded Black-Basalt Plinth & Front Porch Deck (y = 0..FLOOR_Y-1)
  g.box(A - 4, 0, C - 4, B + 4, 3, PORCH_Z1 + 2, basaltDark);
  g.box(A - 2, 4, C - 2, B + 2, FLOOR_Y - 2, PORCH_Z1 + 1, basaltMid);
  g.box(A - 3, FLOOR_Y - 1, C - 3, B + 3, FLOOR_Y - 1, PORCH_Z1 + 2, basaltLight);
  // Dark basalt flagstone interior smithy floor flush at y = FLOOR_Y - 1
  g.box(A + 3, FLOOR_Y - 1, C + 3, B - 3, FLOOR_Y - 1, D_WALL - 3, basaltDark);

  // Smooth 1:2 rise/run basalt approach steps on +Z (z = PORCH_Z1+2 .. PORCH_Z1+11)
  for (let s = 0; s < 5; s += 1) {
    const stepTop = FLOOR_Y - 2 - s * 2;
    const z0 = PORCH_Z1 + 2 + s * 2;
    const z1 = z0 + 1;
    g.box(DOOR_X - 13, 0, z0, DOOR_X + 13, Math.max(0, stepTop), z1, s % 2 === 0 ? basaltLight : basaltMid);
  }
  g.box(DOOR_X - 16, 0, PORCH_Z1 + 2, DOOR_X - 14, FLOOR_Y + 2, PORCH_Z1 + 11, basaltDark);
  g.box(DOOR_X + 14, 0, PORCH_Z1 + 2, DOOR_X + 16, FLOOR_Y + 2, PORCH_Z1 + 11, basaltDark);

  // 2. Dark Basalt Ashlar Walls Banded with Iron-Strapped Heavy Timber Beams (4 facades)
  const WALL_T = 3;
  // Lower heavy basalt dado (y = FLOOR_Y..FLOOR_Y+14)
  g.box(A, FLOOR_Y, C, B, FLOOR_Y + 14, C + WALL_T, basaltDark);
  g.box(A, FLOOR_Y, D_WALL - WALL_T, B, FLOOR_Y + 14, D_WALL, basaltDark);
  g.box(A, FLOOR_Y, C, A + WALL_T, FLOOR_Y + 14, D_WALL, basaltDark);
  g.box(B - WALL_T, FLOOR_Y, C, B, FLOOR_Y + 14, D_WALL, basaltDark);
  // Iron-bolted belt course
  g.box(A - 1, FLOOR_Y + 15, C - 1, B + 1, FLOOR_Y + 16, C + WALL_T, basaltLight);
  g.box(A - 1, FLOOR_Y + 15, D_WALL - WALL_T, B + 1, FLOOR_Y + 16, D_WALL + 1, basaltLight);
  g.box(A - 1, FLOOR_Y + 15, C - 1, A + WALL_T, FLOOR_Y + 16, D_WALL + 1, basaltLight);
  g.box(B - WALL_T, FLOOR_Y + 15, C - 1, B + 1, FLOOR_Y + 16, D_WALL + 1, basaltLight);
  // Upper basalt walls (y = FLOOR_Y+17..PLATE_Y)
  g.box(A, FLOOR_Y + 17, C, B, PLATE_Y, C + WALL_T, basaltMid);
  g.box(A, FLOOR_Y + 17, D_WALL - WALL_T, B, PLATE_Y, D_WALL, basaltMid);
  g.box(A, FLOOR_Y + 17, C, A + WALL_T, PLATE_Y, D_WALL, basaltMid);
  g.box(B - WALL_T, FLOOR_Y + 17, C, B, PLATE_Y, D_WALL, basaltMid);
  // Heavy iron-strapped timber corner posts & eave ring beam
  for (const [cx, cz] of [[A, C], [B, C], [A, D_WALL], [B, D_WALL]]) {
    g.box(cx - 1, FLOOR_Y, cz - 1, cx + 1, PLATE_Y, cz + 1, timberDark);
    for (let sy = FLOOR_Y + 8; sy < PLATE_Y; sy += 14) {
      g.box(cx - 2, sy, cz - 2, cx + 2, sy + 1, cz + 2, ironDark);
    }
  }
  g.box(A - 1, PLATE_Y - 2, C - 1, B + 1, PLATE_Y, C + 1, timberDark);
  g.box(A - 1, PLATE_Y - 2, D_WALL - 1, B + 1, PLATE_Y, D_WALL + 1, timberDark);

  // Rear (-Z) Buttressed Stone Piers & Colossal Stepped Basalt Forge Chimney (x = 92..112, z = 10..24)
  const rearFrame = wallFrame(g, 'rear', C);
  steppedPier(rearFrame, {
    center: A + 18,
    base: 0,
    spring: FLOOR_Y + 28,
    half: 3,
    stone: basaltDark,
    trim: basaltLight,
  });
  steppedPier(rearFrame, {
    center: MID_X - 8,
    base: 0,
    spring: FLOOR_Y + 28,
    half: 3,
    stone: basaltDark,
    trim: basaltLight,
  });

  // Colossal Stepped Geothermal Forge Chimney grounded to y = 0 rising to CHIMNEY_TOP (100)
  g.box(92, 0, 10, 114, FLOOR_Y + 16, C + 2, basaltDark);
  g.box(94, FLOOR_Y + 17, 12, 112, PLATE_Y + 8, C + 2, basaltMid);
  g.box(96, PLATE_Y + 9, 14, 110, CHIMNEY_TOP - 6, C + 1, basaltDark);
  g.box(95, CHIMNEY_TOP - 5, 13, 111, CHIMNEY_TOP - 3, C + 2, basaltLight);
  // Forged-iron spark-arrestor crown atop chimney
  g.box(96, CHIMNEY_TOP - 2, 14, 110, CHIMNEY_TOP, C + 1, ironDark);
  g.box(95, CHIMNEY_TOP + 1, 13, 111, CHIMNEY_TOP + 2, C + 2, bronzeBell);

  // 3. Front (+Z) Forge Porch Canopy, Arched Portal & Acoustic Guidance Rune Stele
  const frontFrame = wallFrame(g, 'front', D_WALL + 1);
  archRing(frontFrame, {
    center: DOOR_X,
    spring: FLOOR_Y + 22,
    radius: 11,
    thickness: 2,
    depth: 2,
    stone: basaltLight,
    joint: basaltDark,
    key: bronzeBell,
  });
  // Acoustic guidance rune core (`emissive_rune` >= 2x2x2) recessed into front arch lintel
  g.box(DOOR_X - 3, FLOOR_Y + 34, D_WALL, DOOR_X + 3, FLOOR_Y + 40, D_WALL + 2, basaltDark);
  g.box(DOOR_X - 1, FLOOR_Y + 36, D_WALL + 1, DOOR_X + 1, FLOOR_Y + 38, D_WALL + 2, echoRune, 'emissive_rune');

  // Clear Main Entry Doorway (1.60m wide x 2.40m tall, 100% unobstructed)
  g.clearBox(DOOR_X - 10, FLOOR_Y, D_WALL - 6, DOOR_X + 10, FLOOR_Y + 30, D_WALL + 2);
  g.box(DOOR_X - 12, FLOOR_Y, D_WALL - 3, DOOR_X - 11, FLOOR_Y + 31, D_WALL + 1, ironDark);
  g.box(DOOR_X + 11, FLOOR_Y, D_WALL - 3, DOOR_X + 12, FLOOR_Y + 31, D_WALL + 1, ironDark);
  g.box(DOOR_X - 12, FLOOR_Y + 31, D_WALL - 3, DOOR_X + 12, FLOOR_Y + 33, D_WALL + 1, ironDark);

  // Front Porch Iron-Strapped Timber Posts & Sloped Iron-Tile Canopy (z = D_WALL..PORCH_Z1)
  for (const px of [A + 4, DOOR_X - 15, DOOR_X + 15, B - 4]) {
    g.box(px - 2, FLOOR_Y, PORCH_Z1 - 3, px + 2, FLOOR_Y + 3, PORCH_Z1 + 1, basaltLight);
    g.box(px - 1, FLOOR_Y + 3, PORCH_Z1 - 2, px + 1, PLATE_Y - 12, PORCH_Z1, timberDark);
  }
  g.box(A + 2, PLATE_Y - 13, PORCH_Z1 - 3, B - 2, PLATE_Y - 10, PORCH_Z1 + 1, ironDark);
  for (let dz = 0; dz <= 18; dz += 1) {
    const ry = PLATE_Y - 4 - Math.round((dz / 18) * 8);
    g.box(A, ry, D_WALL + dz, B, ry + 1, D_WALL + dz, dz % 4 === 0 ? roofSeam : roofIron);
  }
  // Wrought-iron cantilevered signboard bracket on front-east porch post (supports kinetic sign at x = 114)
  g.box(112, FLOOR_Y + 32, PORCH_Z1 - 2, B - 4, FLOOR_Y + 34, PORCH_Z1 + 2, ironDark);

  // 4. Pitched Riveted Iron-Tile Roof with Raised Heat-Vent Clerestory Cupola
  const halfSpanZ = Math.floor((D_WALL - C) / 2) + 4; // 37
  for (let dz = 0; dz <= halfSpanZ; dz += 1) {
    const rise = Math.round(((halfSpanZ - dz) / halfSpanZ) * (RIDGE_Y - PLATE_Y));
    const ry = PLATE_Y + rise;
    const zN = MID_Z - dz;
    const zS = MID_Z + dz;
    const col = dz % 5 === 0 ? ironDark : dz % 3 === 0 ? roofSeam : roofIron;
    if (zN >= C - 4) g.box(A - 4, ry, zN, B + 4, ry + 2, zN, col);
    if (zS <= D_WALL + 4) g.box(A - 4, ry, zS, B + 4, ry + 2, zS, col);
  }
  // Fill East & West Gable Triangles
  for (let gy = PLATE_Y; gy <= RIDGE_Y; gy += 1) {
    const frac = (RIDGE_Y - gy) / (RIDGE_Y - PLATE_Y);
    const span = Math.max(1, Math.round(frac * (D_WALL - C) * 0.5));
    g.box(A, gy, MID_Z - span, A + 2, gy, MID_Z + span, basaltMid);
    g.box(B - 2, gy, MID_Z - span, B, gy, MID_Z + span, basaltMid);
  }
  // Raised Heat-Vent Clerestory Cupola along central ridge (x = 42..90, z = MID_Z-8..MID_Z+8)
  g.box(42, RIDGE_Y - 2, MID_Z - 8, 90, CUPOLA_TOP - 3, MID_Z + 8, ironDark);
  g.clearBox(45, RIDGE_Y, MID_Z - 6, 87, CUPOLA_TOP - 4, MID_Z + 6);
  for (let cx = 44; cx <= 88; cx += 6) {
    g.box(cx, RIDGE_Y - 1, MID_Z - 8, cx + 1, CUPOLA_TOP - 3, MID_Z - 7, bronzeBell);
    g.box(cx, RIDGE_Y - 1, MID_Z + 7, cx + 1, CUPOLA_TOP - 3, MID_Z + 8, bronzeBell);
  }
  g.box(40, CUPOLA_TOP - 2, MID_Z - 10, 92, CUPOLA_TOP, MID_Z + 10, roofSeam);

  // Interior Tie-Beams at exact X positions for flush-connected forge lanterns
  for (const bx of [A + 24, B - 32]) {
    g.box(bx - 1, PLATE_Y - 3, C + 2, bx + 1, PLATE_Y - 1, D_WALL - 2, timberDark);
  }

  // 5. Eight Iron-Mullioned Forge Observation Windows Across All 4 Facades
  carveForgeWindowZ(g, A + 18, FLOOR_Y + 18, D_WALL, 1, 5, 11, pal, windowDefs, 'win_front_w');
  carveForgeWindowZ(g, B - 18, FLOOR_Y + 18, D_WALL, 1, 5, 11, pal, windowDefs, 'win_front_e');
  carveForgeWindowZ(g, A + 26, FLOOR_Y + 18, C, -1, 5, 11, pal, windowDefs, 'win_rear_w');
  carveForgeWindowZ(g, MID_X, FLOOR_Y + 18, C, -1, 5, 11, pal, windowDefs, 'win_rear_e');
  carveForgeWindowX(g, C + 18, FLOOR_Y + 18, A, -1, 5, 11, pal, windowDefs, 'win_west_n');
  carveForgeWindowX(g, D_WALL - 18, FLOOR_Y + 18, A, -1, 5, 11, pal, windowDefs, 'win_west_s');
  carveForgeWindowX(g, C + 18, FLOOR_Y + 18, B, 1, 5, 11, pal, windowDefs, 'win_east_n');
  carveForgeWindowX(g, D_WALL - 18, FLOOR_Y + 18, B, 1, 5, 11, pal, windowDefs, 'win_east_s');

  // 6. Exterior West (-X): Grounded Acoustic Bronze Blade-Testing Bell & Chime Frame
  g.box(8, 0, 38, 18, 4, 62, basaltDark);
  g.box(12, 5, 40, 14, 30, 42, timberDark);
  g.box(12, 5, 58, 14, 30, 60, timberDark);
  g.box(11, 29, 39, 15, 31, 61, ironDark);
  // Suspended acoustic bronze testing bell (flush-connected to beam)
  g.box(12, 24, 49, 14, 29, 51, ironDark);
  g.box(11, 17, 48, 15, 24, 52, bronzeBell);
  g.box(10, 15, 47, 16, 17, 53, bronzeBell);

  // 7. Exterior East (+X): Dry-Carved Basalt Blade-Quenching Trough & Bronze Feed Spout
  // Grounded stone basin (x = B+1..138, z = 44..78, ZERO baked static water voxels!)
  g.box(B + 1, 0, 44, 138, 5, 78, basaltDark);
  g.box(B + 1, 6, 44, 138, 14, 78, basaltMid);
  g.box(B + 1, 14, 44, 138, 15, 78, basaltLight);
  g.clearBox(B + 4, 7, 47, 135, 15, 75);
  g.box(B + 4, 6, 47, 135, 6, 75, ironDark);
  // Bronze feed spout trough emerging from east wall (y = 21..25, z = 58..64)
  g.box(B, 21, 58, B + 7, 24, 64, bronzeBell);
  g.clearBox(B + 1, 23, 59, B + 7, 25, 63);

  // 8. Walkable Smithy Interior: Molten Geothermal Forge, Anvil, Dry Tempering Basin, Racks & Chest
  // Rear-East Geothermal Molten-Iron Forge Hearth (x = 92..114, z = 25..38)
  g.box(92, FLOOR_Y, 25, 114, FLOOR_Y + 12, 38, basaltDark);
  g.box(91, FLOOR_Y + 11, 24, 115, FLOOR_Y + 12, 39, basaltLight);
  // Raised forge hood connecting cleanly to rear chimney breast
  g.box(93, FLOOR_Y + 22, 25, 113, PLATE_Y, 37, ironDark);
  g.box(94, FLOOR_Y + 12, 25, 96, FLOOR_Y + 22, 27, ironDark);
  g.box(110, FLOOR_Y + 12, 25, 112, FLOOR_Y + 22, 27, ironDark);
  // Glowing molten-iron & ember coal bed (`emissive_glow` 4x4x4 flush-connected on hearth bed!)
  g.box(99, FLOOR_Y + 12, 29, 106, FLOOR_Y + 15, 34, emberGlow, 'emissive_glow');

  // Static Bellows Stand & Bronze Tuyere Nozzle beside Hearth (x = 80..91, z = 27..35)
  g.box(80, FLOOR_Y, 28, 86, FLOOR_Y + 10, 34, timberDark);
  g.box(86, FLOOR_Y + 9, 30, 93, FLOOR_Y + 11, 32, bronzeBell);

  // Heavy Double-Horned Anvil on Oak Stump & Fulcrum Post for Kinetic Trip-Hammer (x = 84..96, z = 48..57)
  g.box(84, FLOOR_Y, 49, 90, FLOOR_Y + 7, 55, timberDark);
  g.box(83, FLOOR_Y + 8, 50, 91, FLOOR_Y + 11, 54, ironDark);
  g.box(81, FLOOR_Y + 10, 51, 93, FLOOR_Y + 11, 53, ironMid);
  // Fulcrum post east of anvil supporting kinetic trip-hammer lever pivot at (94, FLOOR_Y + 14, 52)
  g.box(93, FLOOR_Y, 50, 96, FLOOR_Y + 15, 54, timberDark);

  // Interior Dry-Carved Basalt Tempering Water Basin (x = 104..116, z = 54..66, ZERO static water voxels!)
  g.box(104, FLOOR_Y, 54, 116, FLOOR_Y + 7, 66, basaltMid);
  g.clearBox(106, FLOOR_Y + 2, 56, 114, FLOOR_Y + 8, 64);
  g.box(106, FLOOR_Y + 1, 56, 114, FLOOR_Y + 1, 64, basaltDark);

  // West Interior Weapon-Testing Blade Rack & Acoustic Resonance Rune Plaque
  g.box(26, FLOOR_Y, 44, 32, FLOOR_Y + 22, 62, timberDark);
  g.clearBox(27, FLOOR_Y + 2, 46, 32, FLOOR_Y + 20, 60);
  for (const bz of [48, 54, 60]) {
    g.box(28, FLOOR_Y + 3, bz, 29, FLOOR_Y + 19, bz, ironMid);
    g.box(27, FLOOR_Y + 6, bz - 1, 30, FLOOR_Y + 7, bz + 1, bronzeBell);
  }
  // Acoustic resonance wall rune (`emissive_rune` 2x2x2 flush-connected to west wall)
  g.box(A + 3, FLOOR_Y + 24, 51, A + 5, FLOOR_Y + 28, 57, basaltDark);
  g.box(A + 4, FLOOR_Y + 25, 53, A + 5, FLOOR_Y + 27, 55, echoRune, 'emissive_rune');

  // North-West Smith's Acoustic Tempering Ledger Desk (x = 30..42, z = 26..36)
  g.box(30, FLOOR_Y, 26, 42, FLOOR_Y + 9, 36, timberDark);
  g.box(29, FLOOR_Y + 10, 25, 43, FLOOR_Y + 11, 37, timberWarm);
  g.box(33, FLOOR_Y + 12, 29, 39, FLOOR_Y + 13, 34, parchmentTone);

  // South-West Iron-Bound Ingot & Forge-Material Storage Chest (x = 26..38, z = 66..78)
  g.box(26, FLOOR_Y, 66, 38, FLOOR_Y + 8, 78, timberDark);
  g.box(26, FLOOR_Y + 9, 66, 38, FLOOR_Y + 10, 78, timberWarm);
  g.box(26, FLOOR_Y + 2, 66, 38, FLOOR_Y + 3, 78, ironDark);
  g.box(37, FLOOR_Y + 6, 70, 39, FLOOR_Y + 9, 74, bronzeBell);

  // Flush-Connected Interior Hanging Forge Lanterns mounted directly on tie-beams (ZERO detached cells)
  for (const lx of [A + 24, B - 32]) {
    g.box(lx, FLOOR_Y + 34, MID_Z + 10, lx, PLATE_Y - 1, MID_Z + 10, ironDark);
    g.box(lx - 2, FLOOR_Y + 33, MID_Z + 8, lx + 2, FLOOR_Y + 34, MID_Z + 12, bronzeBell);
    g.box(lx - 1, FLOOR_Y + 30, MID_Z + 9, lx + 1, FLOOR_Y + 32, MID_Z + 11, emberGlow, 'emissive_glow');
    g.box(lx - 2, FLOOR_Y + 28, MID_Z + 8, lx + 2, FLOOR_Y + 29, MID_Z + 12, ironDark);
  }

  // 9. Exterior Molten-Amber Forge Lanterns (`emissive_glow` >= 2x2x2, flush-connected brackets)
  addForgeLantern(g, DOOR_X - 15, FLOOR_Y + 24, PORCH_Z1 + 1, 0, -2, ironDark, bronzeBell, emberGlow);
  addForgeLantern(g, DOOR_X + 15, FLOOR_Y + 24, PORCH_Z1 + 1, 0, -2, ironDark, bronzeBell, emberGlow);
  addForgeLantern(g, MID_X - 10, FLOOR_Y + 26, C - 2, 0, 2, ironDark, bronzeBell, emberGlow);
  addForgeLantern(g, A - 2, FLOOR_Y + 26, MID_Z, 2, 0, ironDark, bronzeBell, emberGlow);

  // Measure actual occupied bounds for exact channel & kinetic alignment
  const occ = measureOccupied(g);
  const toX = (vx) => r4((vx - occ.cx) * VS);
  const toY = (vy) => r4((vy - occ.minY) * VS);
  const toZ = (vz) => r4((vz - occ.cz) * VS);

  // 10. Eight Iron-Mullioned Forge Observation Window Glass Panes (positive 2-tuple size)
  const glassPanes = Object.freeze(
    windowDefs.map((w) => {
      const mx = (w.x0 + w.x1 + 1) * 0.5;
      const my = (w.y0 + w.y1 + 1) * 0.5;
      const mz = (w.z0 + w.z1 + 1) * 0.5;
      const widthM = r4((w.axis === 'z' ? w.x1 - w.x0 + 1 : w.z1 - w.z0 + 1) * VS);
      const heightM = r4((w.y1 - w.y0 + 1) * VS);
      return Object.freeze({
        id: w.id,
        position: Object.freeze([toX(mx), toY(my), toZ(mz)]),
        size: Object.freeze([widthM, heightM]),
        rotation: Object.freeze([0, w.axis === 'x' ? r4(Math.PI * 0.5) : 0, 0]),
        tint: 0xf0c990,
        opacity: 0.44,
      });
    })
  );

  // 11. Eight Spark-Resistant Heavy Leather Curtains & Forgehouse Banners (clothParts)
  const clothSpecs = [
    { id: 'porch_spark_curtain_w', x: DOOR_X - 15, y: PLATE_Y - 12, z: PORCH_Z1 + 0.8, w: 0.68, h: 1.55, tint: 0x7c2a22, pin: 'top', phase: 0.0 },
    { id: 'porch_spark_curtain_e', x: DOOR_X + 15, y: PLATE_Y - 12, z: PORCH_Z1 + 0.8, w: 0.68, h: 1.55, tint: 0x7c2a22, pin: 'top', phase: 0.7 },
    { id: 'portal_leather_curtain_w', x: DOOR_X - 6, y: FLOOR_Y + 29, z: D_WALL + 0.8, w: 0.54, h: 1.75, tint: 0x5c3724, pin: 'top', phase: 1.2 },
    { id: 'portal_leather_curtain_e', x: DOOR_X + 6, y: FLOOR_Y + 29, z: D_WALL + 0.8, w: 0.54, h: 1.75, tint: 0x5c3724, pin: 'top', phase: 1.9 },
    { id: 'front_forge_banner_w', x: A + 18, y: PLATE_Y - 4, z: D_WALL + 1.4, w: 0.62, h: 1.35, tint: 0x9c6827, pin: 'top', phase: 0.4 },
    { id: 'front_forge_banner_e', x: B - 18, y: PLATE_Y - 4, z: D_WALL + 1.4, w: 0.62, h: 1.35, tint: 0x9c6827, pin: 'top', phase: 1.4 },
    { id: 'rear_forge_banner_w', x: A + 26, y: PLATE_Y - 4, z: C - 1.4, w: 0.64, h: 1.3, tint: 0x7c2a22, pin: 'top', phase: 0.9 },
    { id: 'rear_forge_banner_e', x: MID_X, y: PLATE_Y - 4, z: C - 1.4, w: 0.64, h: 1.3, tint: 0x7c2a22, pin: 'top', phase: 2.1 },
  ];
  const clothParts = Object.freeze(
    clothSpecs.map((cp) =>
      Object.freeze({
        id: cp.id,
        position: Object.freeze([toX(cp.x), r4(toY(cp.y) - cp.h * 0.5), toZ(cp.z)]),
        size: Object.freeze([cp.w, cp.h]),
        rotation: Object.freeze([0, 0, 0]),
        tint: cp.tint,
        pin: cp.pin,
        amplitude: 0.075,
        phase: cp.phase,
      })
    )
  );

  // 12. Strict v2 waterLayout inside the dry-carved quenching trough, feed spout & interior temper basin
  const waterLayout = Object.freeze({
    version: 2,
    pools: Object.freeze([
      Object.freeze({
        id: 'basalt_quench_trough',
        outlineXZ: Object.freeze([
          Object.freeze([toX(B + 4.5), toZ(47.5)]),
          Object.freeze([toX(134.5), toZ(47.5)]),
          Object.freeze([toX(134.5), toZ(74.5)]),
          Object.freeze([toX(B + 4.5), toZ(74.5)]),
        ]),
        bottomY: toY(7),
        levelY: toY(12.4),
        rimY: toY(15),
        waveM: 0.022,
      }),
      Object.freeze({
        id: 'quench_feed_spout',
        outlineXZ: Object.freeze([
          Object.freeze([toX(B + 1.5), toZ(59.5)]),
          Object.freeze([toX(B + 6.5), toZ(59.5)]),
          Object.freeze([toX(B + 6.5), toZ(62.5)]),
          Object.freeze([toX(B + 1.5), toZ(62.5)]),
        ]),
        bottomY: toY(23),
        levelY: toY(24.2),
        rimY: toY(25),
        waveM: 0.014,
      }),
      Object.freeze({
        id: 'interior_temper_basin',
        outlineXZ: Object.freeze([
          Object.freeze([toX(106.5), toZ(56.5)]),
          Object.freeze([toX(113.5), toZ(56.5)]),
          Object.freeze([toX(113.5), toZ(63.5)]),
          Object.freeze([toX(106.5), toZ(63.5)]),
        ]),
        bottomY: toY(FLOOR_Y + 2),
        levelY: toY(FLOOR_Y + 5.8),
        rimY: toY(FLOOR_Y + 7),
        waveM: 0.016,
      }),
    ]),
    flows: Object.freeze([
      Object.freeze({
        id: 'quench_water_pour',
        kind: 'pour',
        source: Object.freeze([toX(B + 6.5), toY(24.2), toZ(61.0)]),
        receiver: 'basalt_quench_trough',
        landingXZ: Object.freeze([toX(B + 9.0), toZ(61.0)]),
        widthM: 0.22,
      }),
    ]),
  });

  // 13. Build 3 Separable Kinetic Sub-Meshes (pivot-centered, zero double-offset, worldMinY >= 0)
  // Sub-mesh A: Pumping Leather Forge Bellows Upper Leaf (pivoted at right nozzle end x = 86)
  const bellowsGrid = new VoxelCraftGrid(12, 6, 8, { voxelSizeMeters: VS });
  bellowsGrid.box(0, 4, 0, 11, 5, 7, timberWarm);
  bellowsGrid.box(1, 0, 1, 9, 3, 6, leatherDark);
  bellowsGrid.box(0, 4, 3, 2, 5, 4, ironDark);
  const bellowsPivot = Object.freeze([toX(86), toY(FLOOR_Y + 11), toZ(31)]);

  // Sub-mesh B: Pivoting Forging Trip-Hammer Lever Arm (pivoted at fulcrum post x = 94)
  const hammerGrid = new VoxelCraftGrid(14, 7, 5, { voxelSizeMeters: VS });
  hammerGrid.box(2, 2, 2, 13, 4, 3, timberWarm);
  hammerGrid.box(0, 0, 0, 4, 6, 4, ironDark);
  hammerGrid.box(1, 1, 0, 3, 5, 4, bronzeBell);
  const hammerPivot = Object.freeze([toX(94), toY(FLOOR_Y + 14), toZ(52)]);

  // Sub-mesh C: Swaying Forged-Iron Anvil Signboard (top-pivoted under front porch bracket)
  const signGrid = new VoxelCraftGrid(10, 10, 2, { voxelSizeMeters: VS });
  signGrid.box(2, 8, 0, 3, 9, 1, ironDark);
  signGrid.box(6, 8, 0, 7, 9, 1, ironDark);
  signGrid.box(0, 0, 0, 9, 7, 1, ironDark);
  signGrid.box(1, 1, 0, 8, 6, 1, timberDark);
  // Bronze anvil emblem on both faces
  signGrid.box(3, 2, 0, 6, 5, 1, bronzeBell);
  signGrid.box(2, 4, 0, 7, 5, 1, bronzeBell);
  const signPivot = Object.freeze([toX(114), toY(FLOOR_Y + 32), toZ(PORCH_Z1 + 1)]);

  const resolvedKineticParts = Object.freeze([
    Object.freeze({ ...kineticParts[0], pivot: bellowsPivot }),
    Object.freeze({ ...kineticParts[1], pivot: hammerPivot }),
    Object.freeze({ ...kineticParts[2], pivot: signPivot }),
  ]);

  ctx?.inspectGrid?.(g, 'root');
  const handle = finish(id, g, { ...ctx, lodLevel }, {
    roughness: 0.78,
    metalness: 0.34,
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

  const bellowsNode = buildKineticSubNode(BELLOWS_NODE, bellowsGrid, bellowsPivot, lodLevel, {
    alignX: 'right',
    alignY: 'bottom',
  });
  const hammerNode = buildKineticSubNode(HAMMER_NODE, hammerGrid, hammerPivot, lodLevel, {
    alignX: 'right',
    alignY: 'center',
  });
  const signNode = buildKineticSubNode(SIGN_NODE, signGrid, signPivot, lodLevel, {
    alignY: 'top',
  });

  handle.object3D.children = [
    ...(handle.object3D.children ?? []),
    bellowsNode,
    hammerNode,
    signNode,
  ];
  const prevGetByName = handle.object3D.getObjectByName?.bind(handle.object3D);
  handle.object3D.getObjectByName = (targetName) => {
    const found = handle.object3D.children.find((c) => c?.name === targetName);
    if (found) return found;
    return prevGetByName ? prevGetByName(targetName) : null;
  };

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
