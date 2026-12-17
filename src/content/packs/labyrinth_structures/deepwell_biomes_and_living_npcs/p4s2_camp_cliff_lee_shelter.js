/**
 * @file src/content/packs/labyrinth_structures/deepwell_biomes_and_living_npcs/p4s2_camp_cliff_lee_shelter.js
 * Phase 4 S2 Mastercraft upgrade module for `pack_c7_deepwell_biomes_and_living_npcs`:
 * `c7_dw_camp_cliff_lee_shelter` (岩壁避风棚 / Rock-Wall Leeward Slate Shelter).
 *
 * Deepwell cliff-edge leeward stone-and-slate expedition shelter architecture:
 * - Solid grounded slate-ashlar plinth, windward cliff-buttressed piers, and stepped south
 *   approach facing +Z from y = 0 (`groundOffsetY = 0`).
 * - Low-slung aerodynamic slate-shingle pitched roof weighted with stone courses, projecting
 *   leeward timber colonnade veranda (+Z), windward stepped stone buttresses and wind-deflector
 *   parapet (-Z), East grounded stone chimney breast and firewood niche (+X), and West dry-carved
 *   cliff-drip water-catching stone trough (-X).
 * - Strict v2 `waterLayout` (2 pools + 1 cliff-seep drip pour flow into the dry-carved west
 *   catchment trough, zero baked static water voxels).
 * - Walkable single-story interior (`leeward_storm_shelter_hall`) with east masonry fireplace
 *   (`emissive_glow` ember firebox), flue-heated warm stone kang sleeping platform, west folding
 *   timber bunk, iron-bound dry-gear storage chest, center expedition map/ration table with
 *   patrol journal, and flush-connected tie-beam miner lanterns.
 * - Eight deep-framed storm-glass windows (`glassPanes`), eight waxed-canvas windbreak curtains
 *   and expedition pennants (`clothParts`), flush-connected brass cliff lanterns (`emissive_glow`)
 *   and cliff-safe ward rune core (`emissive_rune`), plus 3 separable kinetic sub-meshes (zero
 *   double-offset): hinged iron-strapped storm door leaf, rotary forged-iron chimney draft vane,
 *   and swaying brass veranda searchlight lantern.
 */

import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c7_dw_camp_cliff_lee_shelter';

const VS = 0.08; // 12.5 voxels/m
const W = 148; // 11.84m
const H = 100; // 8.00m
const D = 128; // 10.24m

const A = 20;
const B = 118;
const C = 18;
const D_WALL = 88;
const MID_X = 69;
const MID_Z = 53;

const FLOOR_Y = 10; // 0.80m grounded cliff-slate plinth
const PLATE_Y = 56; // 4.48m main eave plate
const RIDGE_Y = 76; // 6.08m offset aerodynamic ridge
const RIDGE_Z = 42; // windward-shifted ridge for rock-shedding slope
const PORCH_Z1 = 106; // leeward veranda outer edge
const CHIMNEY_TOP = 88; // east stone chimney cap

// Nominal occupied bounds midpoint (aligned dynamically via measureOccupied at build time)
const CX = 72;
const CZ = 64;

const DOOR_NODE = 'cliff_shelter_storm_door';
const VANE_NODE = 'cliff_chimney_draft_vane';
const LANTERN_NODE = 'cliff_veranda_searchlight';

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
  mid: MID_X,
  grade: FLOOR_Y,
  plate: PLATE_Y,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([r3((PLATE_Y - FLOOR_Y) * VS)]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'leeward_storm_shelter_hall',
      name: '岩壁避风石棚暖炕主厅',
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
      id: 'leeward_veranda_portal',
      face: '+z',
      x0: MID_X - 10,
      x1: MID_X + 10,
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
    id: 'sock_storm_door',
    role: 'door',
    label: '推开包铁厚橡木避风门进入石棚',
    approachLocal: Object.freeze({ position: staticPos(MID_X, FLOOR_Y, D_WALL + 8) }),
    contactLocal: Object.freeze({ position: staticPos(MID_X, FLOOR_Y + 12, D_WALL) }),
    exitLocal: Object.freeze({ position: staticPos(MID_X, FLOOR_Y, D_WALL - 10) }),
  }),
  Object.freeze({
    id: 'sock_cliff_hearth_stove',
    role: 'station',
    label: '拨旺避风石壁炉柴火烘干靴袜与热食',
    approachLocal: Object.freeze({ position: staticPos(100, FLOOR_Y, MID_Z) }),
    contactLocal: Object.freeze({ position: staticPos(109, FLOOR_Y + 8, MID_Z) }),
    exitLocal: Object.freeze({ position: staticPos(94, FLOOR_Y, MID_Z + 4) }),
  }),
  Object.freeze({
    id: 'sock_warm_stone_kang',
    role: 'rest',
    label: '在烟道烘热的避风石炕上歇脚恢复体力',
    approachLocal: Object.freeze({ position: staticPos(92, FLOOR_Y, 34) }),
    contactLocal: Object.freeze({ position: staticPos(104, FLOOR_Y + 8, 32) }),
    exitLocal: Object.freeze({ position: staticPos(88, FLOOR_Y, 40) }),
  }),
  Object.freeze({
    id: 'sock_dry_gear_chest',
    role: 'storage',
    label: '开启防潮铁箍干衣与干粮补给箱',
    approachLocal: Object.freeze({ position: staticPos(44, FLOOR_Y, 68) }),
    contactLocal: Object.freeze({ position: staticPos(33, FLOOR_Y + 6, 68) }),
    exitLocal: Object.freeze({ position: staticPos(48, FLOOR_Y, 64) }),
  }),
  Object.freeze({
    id: 'sock_cliff_drip_trough',
    role: 'water',
    label: '于西侧岩壁滴水集水石槽舀取清泉',
    approachLocal: Object.freeze({ position: staticPos(13, 2, 78) }),
    contactLocal: Object.freeze({ position: staticPos(13, 11, 66) }),
    exitLocal: Object.freeze({ position: staticPos(14, 2, 84) }),
  }),
  Object.freeze({
    id: 'sock_cliff_searchlight',
    role: 'light',
    label: '点亮背风廊探照矿灯与岩壁安全符文',
    approachLocal: Object.freeze({ position: staticPos(MID_X, FLOOR_Y, PORCH_Z1 - 6) }),
    contactLocal: Object.freeze({ position: staticPos(MID_X, FLOOR_Y + 26, PORCH_Z1 - 4) }),
    exitLocal: Object.freeze({ position: staticPos(MID_X, FLOOR_Y, PORCH_Z1) }),
  }),
  Object.freeze({
    id: 'sock_patrol_journal',
    role: 'text',
    label: '翻阅巡路老兵留下的避风石棚烘衣记',
    approachLocal: Object.freeze({ position: staticPos(MID_X, FLOOR_Y, 52) }),
    contactLocal: Object.freeze({ position: staticPos(MID_X, FLOOR_Y + 11, 41) }),
    exitLocal: Object.freeze({ position: staticPos(MID_X, FLOOR_Y, 56) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  familyId: 'deepwell_cliff_lee_shelter',
  variantId: 'p4s2_camp_cliff_lee_shelter',
  storageProfile: Object.freeze({
    kind: 'cliff_shelter_dry_chest',
    slots: 18,
  }),
  interactionSockets: INTERACTION_SOCKETS,
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: DOOR_NODE,
    node: DOOR_NODE,
    label: '背风廊包铁厚橡木避风门扇',
    mode: 'actuator',
    axis: Object.freeze([0, 1, 0]),
    range: Object.freeze([0, 1.4]),
    speed: 2.1,
    phase: 0.0,
    pivot: staticVec3(MID_X + 9.5, FLOOR_Y, D_WALL + 0.5),
  }),
  Object.freeze({
    id: VANE_NODE,
    node: VANE_NODE,
    label: '东侧石烟囱锻铁测风排烟旋转帽',
    mode: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    speed: 1.25,
    phase: 0.0,
    pivot: staticVec3(126.5, CHIMNEY_TOP + 1, MID_Z + 0.5),
  }),
  Object.freeze({
    id: LANTERN_NODE,
    node: LANTERN_NODE,
    label: '背风木廊悬挂黄铜探照矿灯',
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    amplitude: 0.13,
    speed: 1.65,
    phase: 0.35,
    pivot: staticVec3(MID_X + 0.5, FLOOR_Y + 34, PORCH_Z1 - 4),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'port_storm_door',
      kind: 'door',
      socket: 'sock_storm_door',
      node: DOOR_NODE,
      at: staticVec3(MID_X + 9.5, FLOOR_Y, D_WALL + 0.5),
    }),
    Object.freeze({
      id: 'port_cliff_hearth_stove',
      kind: 'station',
      domain: 'cooking',
      socket: 'sock_cliff_hearth_stove',
      at: staticVec3(109, FLOOR_Y + 8, MID_Z),
    }),
    Object.freeze({
      id: 'port_warm_stone_kang',
      kind: 'rest',
      socket: 'sock_warm_stone_kang',
      at: staticVec3(104, FLOOR_Y + 8, 32),
    }),
    Object.freeze({
      id: 'port_dry_gear_chest',
      kind: 'storage',
      socket: 'sock_dry_gear_chest',
      at: staticVec3(33, FLOOR_Y + 6, 68),
      slots: 18,
      accepts: Object.freeze(['dried_rations', 'firewood', 'dry_boots', 'mining_lanterns']),
    }),
    Object.freeze({
      id: 'port_cliff_drip_trough',
      kind: 'water',
      socket: 'sock_cliff_drip_trough',
      at: staticVec3(13, 11, 66),
    }),
    Object.freeze({
      id: 'port_cliff_searchlight',
      kind: 'light',
      socket: 'sock_cliff_searchlight',
      node: LANTERN_NODE,
      at: staticVec3(MID_X + 0.5, FLOOR_Y + 30, PORCH_Z1 - 4),
    }),
    Object.freeze({
      id: 'port_patrol_journal',
      kind: 'text',
      socket: 'sock_patrol_journal',
      at: staticVec3(MID_X, FLOOR_Y + 11, 41),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '岩壁避风棚',
  nameEn: 'Rock-Wall Leeward Slate Shelter',
  category: 'building',
  baseClass: 'ArchitecturalBuildingBase',
  familyId: 'deepwell_cliff_lee_shelter',
  variantId: 'p4s2_camp_cliff_lee_shelter',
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
    roughness: 0.76,
    metalness: 0.24,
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

function addWallMinerLantern(g, x, y, z, dxWall, dzWall, ironDark, copperLamp, emberGlow) {
  const x0 = Math.min(x, x + dxWall);
  const x1 = Math.max(x, x + dxWall);
  const z0 = Math.min(z, z + dzWall);
  const z1 = Math.max(z, z + dzWall);
  g.box(x0, y + 3, z0, x1, y + 4, z1, ironDark);
  g.box(x - 1, y + 2, z - 1, x + 1, y + 2, z + 1, copperLamp);
  g.box(x - 1, y - 2, z - 1, x + 1, y - 1, z + 1, ironDark);
  g.box(x - 1, y - 1, z - 1, x - 1, y + 2, z - 1, ironDark);
  g.box(x + 1, y - 1, z + 1, x + 1, y + 2, z + 1, ironDark);
  g.box(x, y, z, x + 1, y + 1, z + 1, emberGlow, 'emissive_glow');
}

function carveStormWindowZ(g, wx, wy, zWall, dirZ, halfW, height, pal, windowDefs, id) {
  const zIn0 = dirZ > 0 ? zWall - 3 : zWall;
  const zIn1 = dirZ > 0 ? zWall : zWall + 3;
  const zOut1 = zWall + dirZ;
  const zOut2 = zWall + dirZ * 2;

  g.clearBox(wx - halfW, wy, zIn0, wx + halfW, wy + height, zIn1);

  // Deep slate stone sill & timber storm shutters/jambs
  g.box(wx - halfW - 2, wy - 2, zWall, wx + halfW + 2, wy - 1, zOut2, pal.cliffLight);
  g.box(wx - halfW - 2, wy, zWall, wx - halfW - 1, wy + height + 1, zOut1, pal.timberDark);
  g.box(wx + halfW + 1, wy, zWall, wx + halfW + 2, wy + height + 1, zOut1, pal.timberDark);
  g.box(wx - halfW - 2, wy + height + 1, zWall, wx + halfW + 2, wy + height + 2, zOut2, pal.cliffDark);
  // Iron storm mullion bars
  g.box(wx, wy, zWall, wx, wy + height, zOut1, pal.ironDark);
  g.box(wx - halfW, wy + Math.floor(height * 0.5), zWall, wx + halfW, wy + Math.floor(height * 0.5), zOut1, pal.ironDark);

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

function carveStormWindowX(g, wz, wy, xWall, dirX, halfW, height, pal, windowDefs, id) {
  const xIn0 = dirX > 0 ? xWall - 3 : xWall;
  const xIn1 = dirX > 0 ? xWall : xWall + 3;
  const xOut1 = xWall + dirX;
  const xOut2 = xWall + dirX * 2;

  g.clearBox(xIn0, wy, wz - halfW, xIn1, wy + height, wz + halfW);

  g.box(xWall, wy - 2, wz - halfW - 2, xOut2, wy - 1, wz + halfW + 2, pal.cliffLight);
  g.box(xWall, wy, wz - halfW - 2, xOut1, wy + height + 1, wz - halfW - 1, pal.timberDark);
  g.box(xWall, wy, wz + halfW + 1, xOut1, wy + height + 1, wz + halfW + 2, pal.timberDark);
  g.box(xWall, wy + height + 1, wz - halfW - 2, xOut2, wy + height + 2, wz + halfW + 2, pal.cliffDark);
  g.box(xWall, wy, wz, xOut1, wy + height, wz, pal.ironDark);
  g.box(xWall, wy + Math.floor(height * 0.5), wz - halfW, xOut1, wy + Math.floor(height * 0.5), wz + halfW, pal.ironDark);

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
  const cliffDark = paint('ashlar', 0x343b43);
  const cliffMid = paint('ashlar', 0x525861);
  const cliffLight = paint('ashlar', 0x767e87);
  const slateRoof = paint('tile', 0x3d4650);
  const slateTrim = paint('tile', 0x5c6670);
  const lichenStone = paint('ashlar', 0x4b5b4e);
  const timberDark = paint('timber', 0x443022);
  const timberMid = paint('timber', 0x674931);
  const timberWarm = paint('timber', 0x876242);
  const blanketWool = paint('fur', 0xbab09b);
  const blanketRed = paint('silk', 0x8a3b30);
  const ironDark = paint('metal', 0x2b3036);
  const copperLamp = paint('metal', 0xb07540);
  const glazeMug = paint('glaze', 0x4d7e85);
  const emberGlow = 0xffa63d;
  const wardRune = 0x5ce6c8;

  const pal = {
    cliffDark,
    cliffMid,
    cliffLight,
    slateRoof,
    slateTrim,
    lichenStone,
    timberDark,
    timberMid,
    timberWarm,
    blanketWool,
    blanketRed,
    ironDark,
    copperLamp,
    glazeMug,
  };

  const windowDefs = [];

  // 1. Solid Grounded Cliff-Slate Plinth & Leeward Veranda Platform (y = 0..FLOOR_Y-1)
  g.box(A - 4, 0, C - 4, B + 4, 3, PORCH_Z1 + 2, cliffDark);
  g.box(A - 2, 4, C - 2, B + 2, FLOOR_Y - 2, PORCH_Z1 + 1, cliffMid);
  g.box(A - 3, FLOOR_Y - 1, C - 3, B + 3, FLOOR_Y - 1, PORCH_Z1 + 2, cliffLight);
  // Warm planked timber floor inside shelter & veranda
  g.box(A + 3, FLOOR_Y - 1, C + 3, B - 3, FLOOR_Y - 1, PORCH_Z1 - 1, timberMid);

  // Smooth 1:2 rise/run stepped cliff-stone entrance stairs down to y = 0 (z = 107..116)
  for (let s = 0; s < 5; s += 1) {
    const stepTop = FLOOR_Y - 2 - s * 2;
    const z0 = PORCH_Z1 + 2 + s * 2;
    const z1 = z0 + 1;
    g.box(MID_X - 13, 0, z0, MID_X + 13, Math.max(0, stepTop), z1, s % 2 === 0 ? cliffLight : cliffMid);
  }
  // Flanking stone cheek walls on front stairs
  g.box(MID_X - 16, 0, PORCH_Z1 + 2, MID_X - 14, FLOOR_Y + 2, PORCH_Z1 + 11, cliffDark);
  g.box(MID_X + 14, 0, PORCH_Z1 + 2, MID_X + 16, FLOOR_Y + 2, PORCH_Z1 + 11, cliffDark);
  g.box(MID_X - 16, FLOOR_Y + 3, PORCH_Z1 + 2, MID_X - 14, FLOOR_Y + 3, PORCH_Z1 + 11, cliffLight);
  g.box(MID_X + 14, FLOOR_Y + 3, PORCH_Z1 + 2, MID_X + 16, FLOOR_Y + 3, PORCH_Z1 + 11, cliffLight);

  // 2. Heavy Ashlar Stone Walls with Timber Tie-Courses (4 complete facades)
  const WALL_T = 3;
  // Lower lichen-touched stone dado (y = FLOOR_Y..FLOOR_Y+14)
  g.box(A, FLOOR_Y, C, B, FLOOR_Y + 14, C + WALL_T, cliffDark);
  g.box(A, FLOOR_Y, D_WALL - WALL_T, B, FLOOR_Y + 14, D_WALL, cliffDark);
  g.box(A, FLOOR_Y, C, A + WALL_T, FLOOR_Y + 14, D_WALL, lichenStone);
  g.box(B - WALL_T, FLOOR_Y, C, B, FLOOR_Y + 14, D_WALL, cliffDark);
  // Belt course
  g.box(A - 1, FLOOR_Y + 15, C - 1, B + 1, FLOOR_Y + 16, C + WALL_T, cliffLight);
  g.box(A - 1, FLOOR_Y + 15, D_WALL - WALL_T, B + 1, FLOOR_Y + 16, D_WALL + 1, cliffLight);
  g.box(A - 1, FLOOR_Y + 15, C - 1, A + WALL_T, FLOOR_Y + 16, D_WALL + 1, cliffLight);
  g.box(B - WALL_T, FLOOR_Y + 15, C - 1, B + 1, FLOOR_Y + 16, D_WALL + 1, cliffLight);
  // Upper cliff-ashlar walls (y = FLOOR_Y+17..PLATE_Y)
  g.box(A, FLOOR_Y + 17, C, B, PLATE_Y, C + WALL_T, cliffMid);
  g.box(A, FLOOR_Y + 17, D_WALL - WALL_T, B, PLATE_Y, D_WALL, cliffMid);
  g.box(A, FLOOR_Y + 17, C, A + WALL_T, PLATE_Y, D_WALL, cliffMid);
  g.box(B - WALL_T, FLOOR_Y + 17, C, B, PLATE_Y, D_WALL, cliffMid);
  // Heavy timber corner quoins & eave ring beam
  for (const [cx, cz] of [[A, C], [B, C], [A, D_WALL], [B, D_WALL]]) {
    g.box(cx - 1, FLOOR_Y, cz - 1, cx + 1, PLATE_Y, cz + 1, timberDark);
  }
  g.box(A - 1, PLATE_Y - 2, C - 1, B + 1, PLATE_Y, C + 1, timberDark);
  g.box(A - 1, PLATE_Y - 2, D_WALL - 1, B + 1, PLATE_Y, D_WALL + 1, timberDark);
  g.box(A - 1, PLATE_Y - 2, C - 1, A + 1, PLATE_Y, D_WALL + 1, timberDark);
  g.box(B - 1, PLATE_Y - 2, C - 1, B + 1, PLATE_Y, D_WALL + 1, timberDark);

  // Rear (-Z) Windward Stepped Stone Buttresses & Wind-Deflector Parapet
  const rearFrame = wallFrame(g, 'rear', C);
  for (const bx of [A + 16, MID_X, B - 16]) {
    steppedPier(rearFrame, {
      center: bx,
      base: 0,
      spring: FLOOR_Y + 30,
      half: 3,
      stone: cliffDark,
      trim: cliffLight,
    });
  }
  // Wind-deflector stone parapet lip along rear eave
  g.box(A - 3, PLATE_Y, C - 3, B + 3, PLATE_Y + 5, C, cliffLight);

  // 3. Leeward Front Timber Colonnade Veranda (+Z, z = D_WALL..PORCH_Z1)
  const verandaPostsX = [A + 3, MID_X - 18, MID_X + 18, B - 3];
  for (const px of verandaPostsX) {
    g.box(px - 2, FLOOR_Y, PORCH_Z1 - 3, px + 2, FLOOR_Y + 4, PORCH_Z1 + 1, cliffLight);
    g.box(px - 1, FLOOR_Y + 4, PORCH_Z1 - 2, px + 1, PLATE_Y - 6, PORCH_Z1, timberDark);
    // Diagonal timber knee-brace back toward main wall
    g.box(px - 1, PLATE_Y - 12, PORCH_Z1 - 6, px + 1, PLATE_Y - 8, PORCH_Z1 - 2, timberMid);
  }
  // Front veranda header beam & railing flanks
  g.box(A + 1, PLATE_Y - 8, PORCH_Z1 - 3, B - 1, PLATE_Y - 5, PORCH_Z1 + 1, timberDark);
  g.box(A + 3, FLOOR_Y + 8, PORCH_Z1 - 2, MID_X - 18, FLOOR_Y + 10, PORCH_Z1, timberWarm);
  g.box(MID_X + 18, FLOOR_Y + 8, PORCH_Z1 - 2, B - 3, FLOOR_Y + 10, PORCH_Z1, timberWarm);
  // Veranda side knee walls
  g.box(A + 2, FLOOR_Y, D_WALL + 1, A + 4, FLOOR_Y + 10, PORCH_Z1 - 2, cliffDark);
  g.box(B - 4, FLOOR_Y, D_WALL + 1, B - 2, FLOOR_Y + 10, PORCH_Z1 - 2, cliffDark);

  // Carved Stone Arch Relief on the Main Front Portal (+Z wall)
  const frontFrame = wallFrame(g, 'front', D_WALL + 1);
  archRing(frontFrame, {
    center: MID_X,
    spring: FLOOR_Y + 22,
    radius: 11,
    thickness: 2,
    depth: 2,
    stone: cliffLight,
    joint: cliffDark,
    key: copperLamp,
  });

  // Engraved Cliff-Safe Ward Rune Core (>= 2x2x2 emissive_rune) above front portal arch
  g.box(MID_X - 3, FLOOR_Y + 34, D_WALL, MID_X + 3, FLOOR_Y + 40, D_WALL + 2, cliffDark);
  g.box(MID_X - 1, FLOOR_Y + 36, D_WALL + 1, MID_X + 1, FLOOR_Y + 38, D_WALL + 2, wardRune, 'emissive_rune');

  // Clear Main Entry Doorway (1.60m wide x 2.40m tall, 100% unobstructed)
  g.clearBox(MID_X - 10, FLOOR_Y, D_WALL - 6, MID_X + 10, FLOOR_Y + 30, D_WALL + 2);
  g.box(MID_X - 12, FLOOR_Y, D_WALL - 3, MID_X - 11, FLOOR_Y + 31, D_WALL + 1, timberDark);
  g.box(MID_X + 11, FLOOR_Y, D_WALL - 3, MID_X + 12, FLOOR_Y + 31, D_WALL + 1, timberDark);
  g.box(MID_X - 12, FLOOR_Y + 31, D_WALL - 3, MID_X + 12, FLOOR_Y + 33, D_WALL + 1, timberDark);

  // 4. Aerodynamic Asymmetric Rock-Shedding Slate Roof (offset ridge at z = RIDGE_Z = 42)
  // Rear windward slope (z = C-4 .. RIDGE_Z)
  for (let z = C - 4; z <= RIDGE_Z; z += 1) {
    const frac = (z - (C - 4)) / (RIDGE_Z - (C - 4));
    const ry = PLATE_Y - 2 + Math.round(frac * (RIDGE_Y - (PLATE_Y - 2)));
    const col = z % 5 === 0 ? slateTrim : slateRoof;
    g.box(A - 4, ry, z, B + 4, ry + 2, z, col);
    // Stone roof-weight boulders along alternating windward courses
    if (z % 8 === 0 && z > C && z < RIDGE_Z - 2) {
      for (const bx of [A + 12, MID_X - 18, MID_X + 18, B - 12]) {
        g.box(bx - 2, ry + 3, z - 1, bx + 2, ry + 4, z + 1, cliffLight);
      }
    }
  }
  // Forward leeward long rock-shedding slope covering main hall + veranda (z = RIDGE_Z .. PORCH_Z1 + 3)
  for (let z = RIDGE_Z; z <= PORCH_Z1 + 3; z += 1) {
    const frac = (z - RIDGE_Z) / (PORCH_Z1 + 3 - RIDGE_Z);
    const ry = RIDGE_Y - Math.round(frac * (RIDGE_Y - (PLATE_Y - 8)));
    const col = z % 6 === 0 ? timberDark : z % 3 === 0 ? slateTrim : slateRoof;
    g.box(A - 4, ry, z, B + 4, ry + 2, z, col);
  }
  // Fill East & West Asymmetric Gable Triangles
  for (let z = C; z <= D_WALL; z += 1) {
    let roofY;
    if (z <= RIDGE_Z) {
      const frac = (z - (C - 4)) / (RIDGE_Z - (C - 4));
      roofY = PLATE_Y - 2 + Math.round(frac * (RIDGE_Y - (PLATE_Y - 2)));
    } else {
      const frac = (z - RIDGE_Z) / (PORCH_Z1 + 3 - RIDGE_Z);
      roofY = RIDGE_Y - Math.round(frac * (RIDGE_Y - (PLATE_Y - 8)));
    }
    if (roofY > PLATE_Y) {
      g.box(A, PLATE_Y, z, A + 2, roofY, z, cliffMid);
      g.box(B - 2, PLATE_Y, z, B, roofY, z, cliffMid);
    }
  }
  // Heavy Ridge Beam & Interior Tie-Beams
  g.box(A - 6, RIDGE_Y, RIDGE_Z - 2, B + 6, RIDGE_Y + 3, RIDGE_Z + 2, timberDark);
  for (const bx of [A + 26, MID_X, B - 26]) {
    g.box(bx - 1, PLATE_Y - 3, C + 2, bx + 1, PLATE_Y - 1, D_WALL - 2, timberDark);
  }

  // 5. Eight Deep-Framed Storm-Glass Windows Across All 4 Facades
  carveStormWindowZ(g, A + 18, FLOOR_Y + 18, D_WALL, 1, 5, 11, pal, windowDefs, 'win_front_w');
  carveStormWindowZ(g, B - 18, FLOOR_Y + 18, D_WALL, 1, 5, 11, pal, windowDefs, 'win_front_e');
  carveStormWindowZ(g, A + 32, FLOOR_Y + 22, C, -1, 5, 9, pal, windowDefs, 'win_rear_w');
  carveStormWindowZ(g, B - 32, FLOOR_Y + 22, C, -1, 5, 9, pal, windowDefs, 'win_rear_e');
  carveStormWindowX(g, C + 20, FLOOR_Y + 20, A, -1, 5, 11, pal, windowDefs, 'win_west_n');
  carveStormWindowX(g, D_WALL - 20, FLOOR_Y + 20, A, -1, 5, 11, pal, windowDefs, 'win_west_s');
  carveStormWindowX(g, C + 14, FLOOR_Y + 20, B, 1, 4, 11, pal, windowDefs, 'win_east_n');
  carveStormWindowX(g, D_WALL - 14, FLOOR_Y + 20, B, 1, 4, 11, pal, windowDefs, 'win_east_s');

  // 6. Exterior West (-X): Dry-Carved Cliff-Drip Water-Catching Stone Trough & Slate Gutter Spout
  // Grounded catchment masonry plinth & basin rim (x = 6..19, z = 30..74, ZERO static water voxels!)
  g.box(6, 0, 30, A - 1, 5, 74, cliffDark);
  g.box(6, 6, 30, A - 1, 14, 74, lichenStone);
  g.box(6, 14, 30, A - 1, 15, 74, cliffLight);
  // Carve dry interior cavity (x = 9..17, y = 7..15, z = 33..71)
  g.clearBox(9, 7, 33, 17, 15, 71);
  // Dark slate trough floor at y = 6
  g.box(9, 6, 33, 17, 6, 71, cliffDark);

  // Elevated Slate Eave Drip-Gutter Spout at y = 44..48, z = 48..58 (dry-carved trough)
  g.box(12, 44, 48, A, 47, 58, cliffDark);
  g.clearBox(12, 46, 50, A - 1, 48, 56);
  g.box(16, 41, 49, A - 1, 43, 51, timberDark);
  g.box(16, 41, 55, A - 1, 43, 57, timberDark);

  // 7. Exterior East (+X): Grounded Stone Hearth Chimney Stack & Split-Firewood Niche
  // Massive battered stone chimney breast rising cleanly through slate roof to CHIMNEY_TOP (88)
  g.box(B, 0, MID_Z - 11, 134, FLOOR_Y + 12, MID_Z + 11, cliffDark);
  g.box(B, FLOOR_Y + 13, MID_Z - 9, 132, PLATE_Y, MID_Z + 9, cliffMid);
  g.box(B + 1, PLATE_Y + 1, MID_Z - 7, 131, CHIMNEY_TOP - 3, MID_Z + 7, cliffDark);
  g.box(B, CHIMNEY_TOP - 2, MID_Z - 8, 132, CHIMNEY_TOP, MID_Z + 8, cliffLight);
  // Covered split-firewood rack grounded south of chimney (x = B+1..130, z = 66..84)
  g.box(B + 1, 0, 66, 130, 4, 84, cliffDark);
  g.box(B + 1, 5, 67, 129, 5, 83, timberDark);
  for (let ly = 6; ly <= 15; ly += 2) {
    for (let lz = 68; lz <= 81; lz += 3) {
      g.box(B + 2, ly, lz, 128, ly + 1, lz + 1, (ly + lz) % 2 === 0 ? timberWarm : timberMid);
    }
  }
  g.box(B + 1, 17, 66, 130, 19, 84, slateRoof);

  // 8. Walkable Interior: East Stone Fireplace, Warm Stone Kang, West Bunk, Table & Dry-Gear Chest
  // East Masonry Fireplace & Recessed Glowing Ember Core (`emissive_glow` 3x3x3)
  g.box(B - 12, FLOOR_Y, MID_Z - 9, B - 2, FLOOR_Y + 26, MID_Z + 9, cliffDark);
  g.box(B - 13, FLOOR_Y + 18, MID_Z - 10, B - 2, FLOOR_Y + 20, MID_Z + 10, cliffLight);
  g.clearBox(B - 12, FLOOR_Y + 2, MID_Z - 5, B - 5, FLOOR_Y + 15, MID_Z + 5);
  // Hearth floor & >= 2x2x2 glowing charcoal/ember bed
  g.box(B - 11, FLOOR_Y, MID_Z - 5, B - 4, FLOOR_Y + 1, MID_Z + 5, cliffDark);
  g.box(B - 9, FLOOR_Y + 2, MID_Z - 2, B - 6, FLOOR_Y + 4, MID_Z + 2, emberGlow, 'emissive_glow');
  // Iron stew-pot crane & kettle suspended inside hearth
  g.box(B - 9, FLOOR_Y + 10, MID_Z - 1, B - 6, FLOOR_Y + 14, MID_Z + 1, ironDark);
  g.box(B - 8, FLOOR_Y + 14, MID_Z, B - 7, FLOOR_Y + 17, MID_Z, ironDark);

  // Flue-Heated Warm Stone Kang Sleeping Platform (North-East corner, x = 96..114, z = 22..42)
  g.box(96, FLOOR_Y, 22, 114, FLOOR_Y + 6, 42, cliffMid);
  g.box(96, FLOOR_Y + 7, 22, 114, FLOOR_Y + 7, 42, cliffLight);
  g.box(98, FLOOR_Y + 8, 24, 112, FLOOR_Y + 9, 40, blanketWool);
  g.box(99, FLOOR_Y + 9, 25, 111, FLOOR_Y + 10, 35, blanketRed);

  // West Folding Timber Expedition Bunk (North-West corner, x = 26..44, z = 22..44)
  g.box(26, FLOOR_Y, 22, 44, FLOOR_Y + 5, 44, timberDark);
  g.box(27, FLOOR_Y + 6, 23, 43, FLOOR_Y + 8, 43, blanketWool);
  g.box(28, FLOOR_Y + 8, 24, 42, FLOOR_Y + 9, 34, blanketRed);

  // Iron-Bound Dry-Gear & Ration Storage Chest (South-West interior, x = 26..40, z = 62..76)
  g.box(26, FLOOR_Y, 62, 40, FLOOR_Y + 8, 76, timberDark);
  g.box(26, FLOOR_Y + 9, 62, 40, FLOOR_Y + 10, 76, timberWarm);
  g.box(26, FLOOR_Y + 2, 62, 40, FLOOR_Y + 3, 76, ironDark);
  g.box(39, FLOOR_Y + 6, 67, 41, FLOOR_Y + 9, 71, copperLamp);

  // Center-Rear Expedition Map & Ration Table + Patrol Veteran's Journal (x = 56..82, z = 34..46)
  g.box(58, FLOOR_Y, 36, 80, FLOOR_Y + 8, 44, timberMid);
  g.box(56, FLOOR_Y + 9, 34, 82, FLOOR_Y + 10, 46, timberWarm);
  g.box(66, FLOOR_Y + 11, 38, 72, FLOOR_Y + 12, 43, blanketWool);
  g.box(75, FLOOR_Y + 11, 37, 77, FLOOR_Y + 13, 39, glazeMug);
  // Low timber bench on north side of table
  g.box(60, FLOOR_Y, 27, 78, FLOOR_Y + 5, 31, timberDark);

  // Flush-Connected Interior Hanging Miner Lanterns suspended from tie-beams (ZERO detached cells)
  for (const lx of [A + 26, B - 26]) {
    g.box(lx, FLOOR_Y + 34, MID_Z, lx, PLATE_Y - 1, MID_Z, ironDark);
    g.box(lx - 2, FLOOR_Y + 33, MID_Z - 2, lx + 2, FLOOR_Y + 34, MID_Z + 2, copperLamp);
    g.box(lx - 1, FLOOR_Y + 30, MID_Z - 1, lx + 1, FLOOR_Y + 32, MID_Z + 1, emberGlow, 'emissive_glow');
    g.box(lx - 2, FLOOR_Y + 28, MID_Z - 2, lx + 2, FLOOR_Y + 29, MID_Z + 2, ironDark);
  }

  // 9. Exterior Caged Copper Cliff Miner Lanterns (`emissive_glow` >= 2x2x2, flush-connected)
  addWallMinerLantern(g, MID_X - 18, FLOOR_Y + 24, PORCH_Z1 + 1, 0, -2, ironDark, copperLamp, emberGlow);
  addWallMinerLantern(g, MID_X + 18, FLOOR_Y + 24, PORCH_Z1 + 1, 0, -2, ironDark, copperLamp, emberGlow);
  addWallMinerLantern(g, MID_X, FLOOR_Y + 26, C - 2, 0, 2, ironDark, copperLamp, emberGlow);
  addWallMinerLantern(g, A - 2, FLOOR_Y + 26, MID_Z, 2, 0, ironDark, copperLamp, emberGlow);

  // Measure actual occupied bounds for exact channel & kinetic alignment
  const occ = measureOccupied(g);
  const toX = (vx) => r4((vx - occ.cx) * VS);
  const toY = (vy) => r4((vy - occ.minY) * VS);
  const toZ = (vz) => r4((vz - occ.cz) * VS);

  // 10. Eight Deep-Framed Storm-Glass Window Panes (positive 2-tuple size)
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
        tint: 0xd9e8f0,
        opacity: 0.44,
      });
    })
  );

  // 11. Eight Waxed-Canvas Windbreak Curtains & Expedition Pennants (clothParts, positive 2-tuple size)
  const clothSpecs = [
    { id: 'veranda_canvas_w', x: A + 16, y: PLATE_Y - 8, z: PORCH_Z1 + 0.8, w: 0.78, h: 1.65, tint: 0x8f7e5e, rotY: 0, pin: 'top', phase: 0.0 },
    { id: 'veranda_canvas_e', x: B - 16, y: PLATE_Y - 8, z: PORCH_Z1 + 0.8, w: 0.78, h: 1.65, tint: 0x8f7e5e, rotY: 0, pin: 'top', phase: 0.7 },
    { id: 'portal_wind_curtain_w', x: MID_X - 6, y: FLOOR_Y + 29, z: D_WALL + 0.8, w: 0.52, h: 1.75, tint: 0x8a3b30, rotY: 0, pin: 'top', phase: 1.2 },
    { id: 'portal_wind_curtain_e', x: MID_X + 6, y: FLOOR_Y + 29, z: D_WALL + 0.8, w: 0.52, h: 1.75, tint: 0x8a3b30, rotY: 0, pin: 'top', phase: 1.9 },
    { id: 'rear_storm_flap_w', x: A + 32, y: PLATE_Y - 4, z: C - 1.4, w: 0.68, h: 1.2, tint: 0x4c5d4b, rotY: 0, pin: 'top', phase: 0.5 },
    { id: 'rear_storm_flap_e', x: B - 32, y: PLATE_Y - 4, z: C - 1.4, w: 0.68, h: 1.2, tint: 0x4c5d4b, rotY: 0, pin: 'top', phase: 1.5 },
    { id: 'ridge_flag_w', x: A - 5, y: RIDGE_Y + 1, z: RIDGE_Z, w: 0.86, h: 0.46, tint: 0x8a3b30, rotY: 0, pin: 'left', phase: 0.3 },
    { id: 'ridge_flag_e', x: B + 5, y: RIDGE_Y + 1, z: RIDGE_Z, w: 0.86, h: 0.46, tint: 0xb07540, rotY: 0, pin: 'left', phase: 1.6 },
  ];
  const clothParts = Object.freeze(
    clothSpecs.map((cp) =>
      Object.freeze({
        id: cp.id,
        position: Object.freeze([
          toX(cp.x),
          r4(cp.pin === 'top' ? toY(cp.y) - cp.h * 0.5 : toY(cp.y)),
          toZ(cp.z),
        ]),
        size: Object.freeze([cp.w, cp.h]),
        rotation: Object.freeze([0, cp.rotY, 0]),
        tint: cp.tint,
        pin: cp.pin,
        amplitude: 0.085,
        phase: cp.phase,
      })
    )
  );

  // 12. Strict v2 waterLayout inside the dry-carved West cliff-drip catchment trough & slate gutter
  const waterLayout = Object.freeze({
    version: 2,
    pools: Object.freeze([
      Object.freeze({
        id: 'cliff_drip_catchment_trough',
        outlineXZ: Object.freeze([
          Object.freeze([toX(9.5), toZ(33.5)]),
          Object.freeze([toX(16.5), toZ(33.5)]),
          Object.freeze([toX(16.5), toZ(70.5)]),
          Object.freeze([toX(9.5), toZ(70.5)]),
        ]),
        bottomY: toY(7),
        levelY: toY(12.2),
        rimY: toY(15),
        waveM: 0.024,
      }),
      Object.freeze({
        id: 'eave_slate_gutter_spout',
        outlineXZ: Object.freeze([
          Object.freeze([toX(12.5), toZ(50.5)]),
          Object.freeze([toX(18.5), toZ(50.5)]),
          Object.freeze([toX(18.5), toZ(55.5)]),
          Object.freeze([toX(12.5), toZ(55.5)]),
        ]),
        bottomY: toY(46),
        levelY: toY(47.2),
        rimY: toY(48),
        waveM: 0.015,
      }),
    ]),
    flows: Object.freeze([
      Object.freeze({
        id: 'cliff_seep_drip_pour',
        kind: 'pour',
        source: Object.freeze([toX(12.5), toY(47.2), toZ(53.0)]),
        receiver: 'cliff_drip_catchment_trough',
        landingXZ: Object.freeze([toX(12.5), toZ(53.0)]),
        widthM: 0.22,
      }),
    ]),
  });

  // 13. Build 3 Separable Kinetic Sub-Meshes (zero double-offset, worldMinY >= 0)
  // Sub-mesh A: Hinged Heavy Iron-Strapped Storm Door Leaf (pivoted at right jamb, localMinY === 0)
  const doorGrid = new VoxelCraftGrid(18, 28, 3, { voxelSizeMeters: VS });
  doorGrid.box(0, 0, 0, 17, 27, 2, timberDark);
  doorGrid.box(2, 2, 1, 15, 25, 2, timberMid);
  doorGrid.box(0, 5, 0, 17, 6, 2, ironDark);
  doorGrid.box(0, 21, 0, 17, 22, 2, ironDark);
  doorGrid.box(2, 12, 2, 4, 15, 2, copperLamp);
  const doorPivot = Object.freeze([toX(MID_X + 9.5), toY(FLOOR_Y), toZ(D_WALL + 0.5)]);

  // Sub-mesh B: Rotary Forged-Iron Chimney Draft Wind-Vane (seated atop chimney cap at y = CHIMNEY_TOP + 1)
  const vaneGrid = new VoxelCraftGrid(12, 8, 12, { voxelSizeMeters: VS });
  vaneGrid.box(4, 0, 4, 7, 6, 7, ironDark);
  vaneGrid.box(3, 6, 3, 8, 7, 8, copperLamp);
  vaneGrid.box(1, 2, 5, 10, 5, 6, ironDark);
  vaneGrid.box(5, 2, 1, 6, 5, 10, ironDark);
  vaneGrid.box(1, 3, 4, 2, 4, 4, copperLamp);
  vaneGrid.box(9, 3, 7, 10, 4, 7, copperLamp);
  const vanePivot = Object.freeze([toX(126.5), toY(CHIMNEY_TOP + 1), toZ(MID_Z + 0.5)]);

  // Sub-mesh C: Swaying Brass Veranda Searchlight Lantern (top-pivoted under veranda lintel)
  const lanternGrid = new VoxelCraftGrid(6, 10, 6, { voxelSizeMeters: VS });
  lanternGrid.box(2, 7, 2, 3, 9, 3, ironDark);
  lanternGrid.box(1, 6, 1, 4, 6, 4, copperLamp);
  lanternGrid.box(2, 3, 2, 3, 5, 3, emberGlow, 'emissive_glow');
  lanternGrid.box(1, 1, 1, 4, 2, 4, ironDark);
  lanternGrid.box(2, 0, 2, 3, 0, 3, copperLamp);
  const lanternPivot = Object.freeze([toX(MID_X + 0.5), toY(FLOOR_Y + 34), toZ(PORCH_Z1 - 4)]);

  const resolvedKineticParts = Object.freeze([
    Object.freeze({ ...kineticParts[0], pivot: doorPivot }),
    Object.freeze({ ...kineticParts[1], pivot: vanePivot }),
    Object.freeze({ ...kineticParts[2], pivot: lanternPivot }),
  ]);

  ctx?.inspectGrid?.(g, 'root');
  const handle = finish(id, g, { ...ctx, lodLevel }, {
    roughness: 0.84,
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

  const doorNode = buildKineticSubNode(DOOR_NODE, doorGrid, doorPivot, lodLevel, {
    alignX: 'right',
    alignY: 'bottom',
  });
  const vaneNode = buildKineticSubNode(VANE_NODE, vaneGrid, vanePivot, lodLevel, {
    alignY: 'bottom',
  });
  const lanternNode = buildKineticSubNode(LANTERN_NODE, lanternGrid, lanternPivot, lodLevel, {
    alignY: 'top',
  });

  handle.object3D.children = [
    ...(handle.object3D.children ?? []),
    doorNode,
    vaneNode,
    lanternNode,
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
