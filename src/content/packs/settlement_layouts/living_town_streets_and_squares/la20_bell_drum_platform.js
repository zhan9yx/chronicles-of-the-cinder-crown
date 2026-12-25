/**
 * @file src/content/packs/settlement_layouts/living_town_streets_and_squares/la20_bell_drum_platform.js
 * Unified Single Gold Version (Batch L2-Arch #50) - Morning-Bell and Dusk-Drum Terrace:
 * `c8_str_bell_drum_platform` (钟鼓报时台 / Morning-Bell and Dusk-Drum Terrace).
 *
 * Craft & Engineering Guarantees:
 * - Zero `matte_voxel` (ID 29) and zero non-canonical material keys (100% canonical semantic keys:
 *   `stone`, `ashlar`, `timber`, `tile`, `forged_metal`, `iron`, `brass`, `fabric`, `emissive_lamp`).
 * - Orthogonal face-tangent masonry, paving, crimson-lacquered timber, and blue-grey clay-tile
 *   painters (`plane: 'xy' | 'zy' | 'xz'`) on all structural boxes >= 16 x 8 voxels.
 * - Grounded civic plaza apron (y = 0), battered bluestone & ashlar podium with 4-face relief
 *   (`semanticWallFrame`, `steppedPier`, `archRing`), twin ceremonial South stairways, walkable
 *   arched ground timekeeper vault housing bronze water-clock table, supply chest (16 slots),
 *   and inscribed civic timekeeping stele.
 * - Upper carved stone-balustrade terrace with open crimson-timber colonnade, West cast-bronze
 *   Morning Bell with separable kinetic striking ram (`morning_bell_striker_ram`), East crimson
 *   oxhide Dusk Drum on carved oak cradle, double-tier upturned clay-tile roof with grounded
 *   oak soffit collars, carved dougong eave brackets, and glowing clerestory lattice gallery.
 * - Zero occluded glass across all 8 vaulted podium windows (`+0.5 + sign * (-3.0)` offset,
 *   sill-seated `emissive_lamp` backings at `d = -5`), zero floating/dropped/shifted/declipped
 *   cloth across 3 ridge flagpole pennants (`kind: 'bunting'`, `pin: 'left'`, `1x1x1` brass
 *   halyard rings) and 4 colonnade timekeeper banners (`kind: 'bunting'`, `pin: 'top'`,
 *   multiple-of-5 width with `1x1x1` brass collars, all RGB <= 0xf0).
 * - Reconciled 8-socket / 8-port union (`la20 + p3b`), `storageProfile` (`slots: 16`), `roomKit`,
 *   proper 2-arg `_buildRoomKitBase(idArg, ctx)` LOD1 downsampling, and frozen 10-field
 *   `frontageSpec` on all 5 required sites (never attached onto `atomicSpec`).
 *
 * Strict hygiene: zero Unicode emoji, zero spaced middle-dot, zero external IP names, zero `three`.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c8_str_bell_drum_platform';
export const entryId = id;

const VS = 1 / 16; // 0.0625m architectural craft grain
const VOXEL_SIZE = VS;

const MAT_STONE = 'stone';
const MAT_ASHLAR = 'ashlar';
const MAT_TIMBER = 'timber';
const MAT_TILE = 'tile';
const MAT_FORGED = 'forged_metal';
const MAT_IRON = 'iron';
const MAT_BRASS = 'brass';
const MAT_FABRIC = 'fabric';
const MAT_LAMP = 'emissive_lamp';

const RAM_NODE = 'morning_bell_striker_ram';

const DIM_X = 192; // 12.00m (occupied x = 4..187 -> 184 voxels = 11.50m)
const DIM_Y = 160; // 10.00m (occupied y = 0..153 -> 154 voxels = 9.625m)
const DIM_Z = 152; // 9.50m (occupied z = 4..147 -> 144 voxels = 9.00m)

export const facadePlan = Object.freeze({
  a: 20,
  b: 172,
  c: 16,
  d: 108,
  grade: 8,
  plate: 104,
});

const FLOOR1_Y = facadePlan.grade; // 8 -> 0.50m
const TERRACE_Y = 56; // 3.50m
const PLATE_Y = facadePlan.plate; // 104 -> 6.50m

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

// Nominal occupied bounds: x = 4..187 (cx = 96), y = 0..153, z = 4..147 (cz = 76)
const NOM_CX = 96;
const NOM_CZ = 76;
const nomX = (gx) => r4((gx - NOM_CX) * VS);
const nomY = (gy) => r4(gy * VS);
const nomZ = (gz) => r4((gz - NOM_CZ) * VS);

const PAL = Object.freeze({
  plinthDark: 0x454a52,
  podiumStone: 0x626973,
  podiumUpper: 0x777e87,
  quoinLight: 0xa19d94,
  stoneCap: 0xb7b2a6,
  mortarDark: 0x444649,
  cobblePlaza: 0x87867e,
  terraceFlagstone: 0x989488,
  timberDark: 0x3e291b,
  timberOak: 0x6b482c,
  lacquerRed: 0x9b2a23,
  lacquerDark: 0x6d1b16,
  lacquerBright: 0xb5362c,
  drumHeadCream: 0xe2d7bc,
  roofTile: 0x3d4956,
  roofTileAlt: 0x4f5e6e,
  roofRidge: 0x798490,
  bronzeDark: 0x6c5732,
  bronze: 0xb88c3e,
  bronzeBright: 0xd4aa54,
  bronzePatina: 0x4e7366,
  iron: 0x2f353d,
  windowGlow: 0xffd780,
  lanternGlow: 0xffe49c,
  bannerCrimson: 0xa62d26, // RGB <= 0xf0
  bannerGold: 0xd69c3a, // RGB <= 0xf0
  bannerLinen: 0xe4dcc8, // RGB <= 0xf0
});

function orthoPaint(kind, base, { plane = 'xy', step = 2, variance = 0.08, courseH = 8, blockW = 16 } = {}) {
  const fn = paint(kind, base, { plane, variance, courseH, blockW });
  if (plane === 'xy') {
    return (x, y, z) => fn(Math.floor(x / step) * step, Math.floor(y / step) * step, z & ~3);
  }
  if (plane === 'zy') {
    return (x, y, z) => fn(x & ~3, Math.floor(y / step) * step, Math.floor(z / step) * step);
  }
  return (x, y, z) => fn(Math.floor(x / step) * step, y & ~3, Math.floor(z / step) * step);
}

function makePainters() {
  return {
    plinthXY: orthoPaint('ashlar', PAL.plinthDark, { plane: 'xy', step: 2, variance: 0.08, courseH: 6, blockW: 16 }),
    plinthZY: orthoPaint('ashlar', PAL.plinthDark, { plane: 'zy', step: 2, variance: 0.08, courseH: 6, blockW: 16 }),
    plinthXZ: orthoPaint('ashlar', PAL.plinthDark, { plane: 'xz', step: 2, variance: 0.08, courseH: 8, blockW: 14 }),
    podiumXY: orthoPaint('ashlar', PAL.podiumStone, { plane: 'xy', step: 2, variance: 0.09, courseH: 8, blockW: 18 }),
    podiumZY: orthoPaint('ashlar', PAL.podiumStone, { plane: 'zy', step: 2, variance: 0.09, courseH: 8, blockW: 18 }),
    podiumUpperXY: orthoPaint('ashlar', PAL.podiumUpper, { plane: 'xy', step: 2, variance: 0.09, courseH: 8, blockW: 18 }),
    podiumUpperZY: orthoPaint('ashlar', PAL.podiumUpper, { plane: 'zy', step: 2, variance: 0.09, courseH: 8, blockW: 18 }),
    cobbleXZ: orthoPaint('ashlar', PAL.cobblePlaza, { plane: 'xz', step: 2, variance: 0.09, courseH: 8, blockW: 12 }),
    terraceXZ: orthoPaint('ashlar', PAL.terraceFlagstone, { plane: 'xz', step: 2, variance: 0.085, courseH: 10, blockW: 14 }),
    quoinXY: orthoPaint('ashlar', PAL.quoinLight, { plane: 'xy', step: 2, variance: 0.075, courseH: 6, blockW: 12 }),
    quoinZY: orthoPaint('ashlar', PAL.quoinLight, { plane: 'zy', step: 2, variance: 0.075, courseH: 6, blockW: 12 }),
    capXZ: orthoPaint('ashlar', PAL.stoneCap, { plane: 'xz', step: 2, variance: 0.07, courseH: 8, blockW: 14 }),
    timberDarkXY: orthoPaint('timber', PAL.timberDark, { plane: 'xy', step: 2, variance: 0.075, courseH: 6, blockW: 14 }),
    timberDarkZY: orthoPaint('timber', PAL.timberDark, { plane: 'zy', step: 2, variance: 0.075, courseH: 6, blockW: 14 }),
    timberOakXY: orthoPaint('timber', PAL.timberOak, { plane: 'xy', step: 2, variance: 0.085, courseH: 6, blockW: 14 }),
    timberOakXZ: orthoPaint('timber', PAL.timberOak, { plane: 'xz', step: 2, variance: 0.085, courseH: 6, blockW: 14 }),
    lacquerRedXY: orthoPaint('timber', PAL.lacquerRed, { plane: 'xy', step: 2, variance: 0.07, courseH: 8, blockW: 14 }),
    lacquerDarkXY: orthoPaint('timber', PAL.lacquerDark, { plane: 'xy', step: 2, variance: 0.07, courseH: 8, blockW: 14 }),
    lacquerBrightXY: orthoPaint('timber', PAL.lacquerBright, { plane: 'xy', step: 2, variance: 0.07, courseH: 8, blockW: 12 }),
    roofTileXZ: orthoPaint('tile', PAL.roofTile, { plane: 'xz', step: 3, variance: 0.085, courseH: 6, blockW: 12 }),
    roofTileAltXZ: orthoPaint('tile', PAL.roofTileAlt, { plane: 'xz', step: 3, variance: 0.085, courseH: 6, blockW: 12 }),
    roofRidgeXZ: orthoPaint('tile', PAL.roofRidge, { plane: 'xz', step: 2, variance: 0.07, courseH: 6, blockW: 12 }),
    bronzeMetal: orthoPaint('metal', PAL.bronze, { plane: 'xy', step: 2, variance: 0.08 }),
    bronzeBrightMetal: orthoPaint('metal', PAL.bronzeBright, { plane: 'xy', step: 2, variance: 0.07 }),
    bronzePatinaMetal: orthoPaint('metal', PAL.bronzePatina, { plane: 'xy', step: 2, variance: 0.08 }),
    ironMetal: orthoPaint('metal', PAL.iron, { plane: 'xy', step: 2, variance: 0.07 }),
    drumHead: orthoPaint('silk', PAL.drumHeadCream, { plane: 'xy', step: 2, variance: 0.06 }),
  };
}

function clampBox(g, x0, y0, z0, x1, y1, z1, color, mat = MAT_STONE) {
  const ax = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.min(x0, x1))));
  const bx = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.max(x0, x1))));
  const ay = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.min(y0, y1))));
  const by = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.max(y0, y1))));
  const az = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.min(z0, z1))));
  const bz = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1))));
  if (color === 0) {
    g.clearBox(ax, ay, az, bx, by, bz);
    return;
  }
  g.box(ax, ay, az, bx, by, bz, color, mat);
}

function semanticWallFrame(g, face, plane, defaultMat = MAT_ASHLAR) {
  const raw = wallFrame(g, face, plane);
  return (u0, v0, d0, u1, v1, d1, col, mat) => {
    raw(u0, v0, d0, u1, v1, d1, col, mat || defaultMat);
  };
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
      for (let x = 0; x < g.dimX; x += 1) {
        if (!g.get(x, y, z)) continue;
        if (x < minVX) minVX = x;
        if (x > maxVX) maxVX = x;
        if (y < minVY) minVY = y;
        if (y > maxVY) maxVY = y;
        if (z < minVZ) minVZ = z;
        if (z > maxVZ) maxVZ = z;
      }
    }
  }
  return {
    minVX,
    minVY,
    minVZ,
    maxVX,
    maxVY,
    maxVZ,
    cx: (minVX + maxVX + 1) * 0.5,
    cz: (minVZ + maxVZ + 1) * 0.5,
    span: [maxVX - minVX + 1, maxVY - minVY + 1, maxVZ - minVZ + 1],
  };
}

function addCivicLantern(g, cx, topY, cz, P) {
  // Grounded chain to eave soffit at topY + 6
  clampBox(g, cx, topY - 2, cz, cx, topY + 6, cz, P.ironMetal, MAT_IRON);
  clampBox(g, cx - 2, topY - 4, cz - 2, cx + 2, topY - 3, cz + 2, P.lacquerRedXY, MAT_TIMBER);
  clampBox(g, cx - 2, topY - 9, cz - 2, cx + 2, topY - 5, cz + 2, PAL.lanternGlow, MAT_LAMP);
  for (const dx of [-2, 2]) {
    for (const dz of [-2, 2]) {
      clampBox(g, cx + dx, topY - 9, cz + dz, cx + dx, topY - 5, cz + dz, P.timberDarkXY, MAT_TIMBER);
    }
  }
  clampBox(g, cx - 2, topY - 10, cz - 2, cx + 2, topY - 10, cz + 2, P.bronzeMetal, MAT_BRASS);
  clampBox(g, cx, topY - 11, cz, cx, topY - 11, cz, P.bronzeBrightMetal, MAT_BRASS);
}

function addCornerQuoins(stamp, uEdge, inwardSign, y0, y1, P, isSide) {
  const qCol = isSide ? P.quoinZY : P.quoinXY;
  for (let y = y0; y <= y1 - 3; y += 5) {
    const longCourse = Math.floor((y - y0) / 5) % 2 === 0;
    const len = longCourse ? 6 : 3;
    const ua = uEdge;
    const ub = uEdge + inwardSign * len;
    stamp(Math.min(ua, ub), y, 1, Math.max(ua, ub), y + 3, 2, qCol, MAT_ASHLAR);
  }
}

function addStoneBelt(stamp, u0, u1, y, P, isSide, dentils = true) {
  const qCol = isSide ? P.quoinZY : P.quoinXY;
  stamp(u0, y, 1, u1, y + 1, 2, qCol, MAT_ASHLAR);
  stamp(u0, y + 2, 1, u1, y + 3, 3, P.capXZ, MAT_ASHLAR);
  if (dentils) {
    for (let u = u0 + 2; u <= u1 - 2; u += 5) {
      stamp(u, y - 1, 1, u + 1, y, 3, PAL.mortarDark, MAT_STONE);
    }
  }
}

function addVaultWindow(g, stamp, face, plane, uCenter, vBase, halfW, height, P, glassSpecs) {
  const side = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const u0 = uCenter - halfW;
  const u1 = uCenter + halfW;
  const v1 = vBase + height;
  const qCol = side ? P.quoinZY : P.quoinXY;

  // Clear deep window recess d = -6..+2
  const c0 = side ? [plane + sign * -6, vBase, u0] : [u0, vBase, plane + sign * -6];
  const c1 = side ? [plane + sign * 2, v1, u1] : [u1, v1, plane + sign * 2];
  g.clearBox(
    Math.min(c0[0], c1[0]),
    Math.min(c0[1], c1[1]),
    Math.min(c0[2], c1[2]),
    Math.max(c0[0], c1[0]),
    Math.max(c0[1], c1[1]),
    Math.max(c0[2], c1[2])
  );

  // Carved stone jambs & extended sill reaching inward to d = -5 so backing is 6-connected grounded
  stamp(u0 - 2, vBase, -1, u0, v1, 2, qCol, MAT_ASHLAR);
  stamp(u1, vBase, -1, u1 + 2, v1, 2, qCol, MAT_ASHLAR);
  stamp(u0 - 3, vBase - 2, -5, u1 + 3, vBase - 1, 3, P.capXZ, MAT_ASHLAR);

  // Sill-seated warm vault lantern glow at d = -5 (leaves d = -4..-2 clear for glazing at d = -3.0)
  stamp(u0 + 1, vBase, -5, u1 - 1, v1 - 1, -5, PAL.windowGlow, MAT_LAMP);

  // Forged iron grille bars at outer flush face d = -1..0
  for (let u = u0 + 3; u <= u1 - 3; u += 4) {
    stamp(u, vBase, -1, u, v1, 0, P.ironMetal, MAT_IRON);
  }
  stamp(u0, Math.round((vBase + v1) * 0.5), -1, u1, Math.round((vBase + v1) * 0.5), 0, P.ironMetal, MAT_IRON);

  archRing(stamp, {
    center: uCenter,
    spring: v1 - 2,
    radius: Math.max(5, halfW),
    thickness: 3,
    depth: 3,
    stone: qCol,
    joint: PAL.mortarDark,
    key: P.lacquerRedXY,
  });

  glassSpecs.push({
    face,
    plane,
    u: uCenter + 0.5,
    v: vBase + height * 0.5,
    d: -3.0,
    size: [r4((halfW * 2 - 2) * VS), r4((height - 2) * VS)],
    tint: 0xffe2a0,
  });
}

function addEaveBracket(g, x, y, z, dx, dz, P) {
  clampBox(g, x - 1, y, z - 1, x + 1, y + 1, z + 1, P.timberDarkXY, MAT_TIMBER);
  clampBox(g, x - 1 + dx * 2, y + 2, z - 1 + dz * 2, x + 1 + dx * 2, y + 3, z + 1 + dz * 2, P.lacquerRedXY, MAT_TIMBER);
  clampBox(g, x - 2 + dx * 4, y + 4, z - 2 + dz * 4, x + 2 + dx * 4, y + 5, z + 2 + dz * 4, P.timberOakXY, MAT_TIMBER);
  clampBox(g, x - 1 + dx * 6, y + 6, z - 1 + dz * 6, x + 1 + dx * 6, y + 7, z + 1 + dz * 6, P.timberDarkXY, MAT_TIMBER);
}

function buildBellStrikerRamGrid(P) {
  // Compact 7 x 26 x 22 separable kinetic subgrid for suspended striking ram (`撞木`)
  const sg = new VoxelCraftGrid(7, 26, 22, { voxelSizeMeters: VS });
  // Twin vertical iron suspension rods hanging from y = 24 down to ram body y = 4..8
  sg.box(3, 8, 5, 3, 24, 5, P.ironMetal, MAT_IRON);
  sg.box(3, 8, 15, 3, 24, 15, P.ironMetal, MAT_IRON);
  // Top iron clevis yoke pins
  sg.box(2, 23, 4, 4, 24, 6, P.bronzeMetal, MAT_BRASS);
  sg.box(2, 23, 14, 4, 24, 16, P.bronzeMetal, MAT_BRASS);
  // Carved lacquered oak striking log body (z = 2..19, y = 2..7)
  sg.box(1, 2, 3, 5, 7, 19, P.timberOakXZ, MAT_TIMBER);
  // Forged bronze striking nose cap facing -Z toward Morning Bell + bronze strapping bands
  sg.box(1, 2, 1, 5, 7, 2, P.bronzeBrightMetal, MAT_BRASS);
  sg.box(1, 2, 5, 5, 7, 6, P.ironMetal, MAT_IRON);
  sg.box(1, 2, 15, 5, 7, 16, P.ironMetal, MAT_IRON);
  // Crimson lacquer end knob
  sg.box(2, 3, 20, 4, 6, 20, P.lacquerRedXY, MAT_TIMBER);
  return sg;
}

function buildKineticSubmesh(nodeName, subGrid, voxelOffset, pivotGX, pivotGY, pivotGZ, occ, lodLevel, ctx) {
  ctx.inspectGrid?.(subGrid, nodeName, voxelOffset);
  const subOcc = measureOccupiedBounds(subGrid);
  const subHandle = buildCraftAssetHandle(nodeName, subGrid, {
    lodLevel,
    groundOffsetY: 0,
  });
  const dx = (voxelOffset[0] + subOcc.cx - pivotGX) * VS;
  const dy = (voxelOffset[1] + subOcc.minVY - pivotGY) * VS;
  const dz = (voxelOffset[2] + subOcc.cz - pivotGZ) * VS;
  const buffers = (subHandle.object3D?.buffers || []).map((buf) => {
    const pos = new Float32Array(buf.positions);
    for (let i = 0; i < pos.length; i += 3) {
      pos[i] += dx;
      pos[i + 1] += dy;
      pos[i + 2] += dz;
    }
    return { ...buf, positions: pos };
  });
  const pivotWorld = Object.freeze([
    r4((pivotGX - occ.cx) * VS),
    r4((pivotGY - occ.minVY) * VS),
    r4((pivotGZ - occ.cz) * VS),
  ]);
  return {
    pivotWorld,
    node: {
      name: nodeName,
      position: [...pivotWorld],
      rotation: [0, 0, 0],
      buffers,
      children: [],
    },
  };
}

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([
    r3((TERRACE_Y - 3 - FLOOR1_Y) * VS),
    r3((PLATE_Y - TERRACE_Y) * VS),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'ground_timekeeper_vault',
      name: '一层更漏司时石拱厅',
      floor: 1,
      floorYMeters: r3(FLOOR1_Y * VS),
      boundsVoxels: Object.freeze({ x0: 28, x1: 164, y0: FLOOR1_Y + 1, y1: TERRACE_Y - 4, z0: 24, z1: 100 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'upper_bell_drum_terrace',
      name: '二层晨钟暮鼓报时台',
      floor: 2,
      floorYMeters: r3(TERRACE_Y * VS),
      boundsVoxels: Object.freeze({ x0: 24, x1: 168, y0: TERRACE_Y + 1, y1: PLATE_Y - 2, z0: 20, z1: 104 }),
      walkable: true,
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'west_ceremonial_stair',
      fromFloor: 1,
      toFloor: 2,
      boundsVoxels: Object.freeze({ x0: 28, x1: 64, y0: FLOOR1_Y, y1: TERRACE_Y, z0: 109, z1: 143 }),
      direction: 'north',
    }),
    Object.freeze({
      id: 'east_ceremonial_stair',
      fromFloor: 1,
      toFloor: 2,
      boundsVoxels: Object.freeze({ x0: 128, x1: 164, y0: FLOOR1_Y, y1: TERRACE_Y, z0: 109, z1: 143 }),
      direction: 'north',
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'south_vault_arch_portal',
      face: 'front',
      floor: 1,
      clearWidthMeters: r3(36 * VS),
      clearHeightMeters: r3(34 * VS),
      boundsVoxels: Object.freeze({ x0: 78, x1: 113, y0: FLOOR1_Y + 1, y1: 42, z0: 100, z1: 112 }),
    }),
    Object.freeze({
      id: 'north_vault_arch_portal',
      face: 'rear',
      floor: 1,
      clearWidthMeters: r3(32 * VS),
      clearHeightMeters: r3(32 * VS),
      boundsVoxels: Object.freeze({ x0: 80, x1: 111, y0: FLOOR1_Y + 1, y1: 40, z0: 12, z1: 24 }),
    }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: RAM_NODE,
    node: RAM_NODE,
    label: '西轩青铜晨钟撞木',
    mode: 'oscillate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([nomX(62.5), nomY(93), nomZ(82)]),
    amplitude: 0.14,
    speed: 1.15,
    phase: 0.25,
    description: '西轩悬垂橡木青铜撞钟横梁',
  }),
]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'door_south_vault_arch',
    kind: 'door',
    label: '钟鼓台底层石拱通道',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.25, z: 3.8 }), rotation: Object.freeze({ x: 0, y: 1, z: 0, w: 0 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.5, z: 2.375 }), rotation: Object.freeze({ x: 0, y: 1, z: 0, w: 0 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.5, z: 1.5 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }) }),
  }),
  Object.freeze({
    id: 'storage_timekeeper_supplies',
    kind: 'storage',
    label: '司时灯油与鼓槌备品箱',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 1.5, y: 0.5, z: -0.6 }), rotation: Object.freeze({ x: 0, y: 0.707107, z: 0, w: 0.707107 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 2.1, y: 0.85, z: -0.6 }), rotation: Object.freeze({ x: 0, y: 0.707107, z: 0, w: 0.707107 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 1.1, y: 0.5, z: -0.6 }), rotation: Object.freeze({ x: 0, y: -0.707107, z: 0, w: 0.707107 }) }),
  }),
  Object.freeze({
    id: 'station_morning_bell_ram',
    kind: 'station',
    label: '西轩青铜晨钟撞木',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -2.125, y: 3.5, z: 0.9 }), rotation: Object.freeze({ x: 0, y: 1, z: 0, w: 0 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -2.125, y: 4.5, z: 0.35 }), rotation: Object.freeze({ x: 0, y: 1, z: 0, w: 0 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -2.125, y: 3.5, z: 1.25 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }) }),
  }),
  Object.freeze({
    id: 'station_dusk_drum_cradle',
    kind: 'station',
    label: '东轩朱漆报时巨鼓',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 2.125, y: 3.5, z: 0.9 }), rotation: Object.freeze({ x: 0, y: 1, z: 0, w: 0 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 2.125, y: 4.5, z: 0.15 }), rotation: Object.freeze({ x: 0, y: 1, z: 0, w: 0 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 2.125, y: 3.5, z: 1.25 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }) }),
  }),
  Object.freeze({
    id: 'text_civic_timekeeping_stele',
    kind: 'text',
    label: '街市晨钟暮鼓刻漏铭碑',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -1.6, y: 0.5, z: -0.6 }), rotation: Object.freeze({ x: 0, y: -0.707107, z: 0, w: 0.707107 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -2.2, y: 1.15, z: -0.6 }), rotation: Object.freeze({ x: 0, y: -0.707107, z: 0, w: 0.707107 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -1.2, y: 0.5, z: -0.6 }), rotation: Object.freeze({ x: 0, y: 0.707107, z: 0, w: 0.707107 }) }),
  }),
  Object.freeze({
    id: 'light_terrace_brazier_lanterns',
    kind: 'light',
    label: '报时高台火盆与宫灯',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 3.5, z: 1.5 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -1.0, y: 4.5, z: 2.0 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 3.5, z: 1.0 }), rotation: Object.freeze({ x: 0, y: 1, z: 0, w: 0 }) }),
  }),
  Object.freeze({
    id: 'sock_bell_drum_vault_entry',
    role: 'enter_timekeeper_vault',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.25, z: 3.6 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.5, z: 2.375 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.25, z: 4.2 }) }),
  }),
  Object.freeze({
    id: 'sock_bell_drum_upper_station',
    role: 'strike_bell_and_drum',
    part: RAM_NODE,
    approachLocal: Object.freeze({ position: Object.freeze({ x: -2.125, y: 3.5, z: 1.0 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -2.125, y: 4.5, z: 0.35 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -2.125, y: 3.5, z: 1.5 }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  id: entryId,
  category: 'building',
  placement: 'floor',
  style: 'civic_bell_drum_platform',
  footprintM: Object.freeze([11.5, 9.0]),
  heightM: 9.625,
  storageProfile: Object.freeze({ kind: 'timekeeper_supply_chest', slots: 16 }),
  interactionSockets,
  props: Object.freeze([
    'twin_ceremonial_stone_stairs',
    'arched_timekeeper_vault',
    'carved_terrace_balustrade',
    'cast_bronze_morning_bell',
    'crimson_oxhide_dusk_drum',
    'double_tier_clay_tile_pavilion',
    'corner_stone_brazier_pedestals',
    'bronze_timekeeping_waterclock',
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'door_south_vault_arch',
      kind: 'door',
      socket: 'door_south_vault_arch',
      at: Object.freeze([0, 0.5, 2.375]),
    }),
    Object.freeze({
      id: 'storage_timekeeper_supplies',
      kind: 'storage',
      socket: 'storage_timekeeper_supplies',
      slots: 16,
      accepts: Object.freeze(['oil', 'lantern', 'mallet', 'scroll']),
      at: Object.freeze([2.1, 0.85, -0.6]),
    }),
    Object.freeze({
      id: 'station_morning_bell_ram',
      kind: 'station',
      domain: 'civic',
      socket: 'station_morning_bell_ram',
      at: Object.freeze([-2.125, 4.5, 0.35]),
    }),
    Object.freeze({
      id: 'station_dusk_drum_cradle',
      kind: 'station',
      domain: 'civic',
      socket: 'station_dusk_drum_cradle',
      at: Object.freeze([2.125, 4.5, 0.15]),
    }),
    Object.freeze({
      id: 'text_civic_timekeeping_stele',
      kind: 'text',
      socket: 'text_civic_timekeeping_stele',
      at: Object.freeze([-2.2, 1.15, -0.6]),
    }),
    Object.freeze({
      id: 'light_terrace_brazier_lanterns',
      kind: 'light',
      socket: 'light_terrace_brazier_lanterns',
      at: Object.freeze([-1.0, 4.5, 2.0]),
    }),
    Object.freeze({
      id: 'bell_drum_vault_door',
      kind: 'door',
      socket: 'sock_bell_drum_vault_entry',
      at: Object.freeze([0, 0.5, 2.375]),
    }),
    Object.freeze({
      id: 'bell_drum_control',
      kind: 'control',
      node: RAM_NODE,
      socket: 'sock_bell_drum_upper_station',
      at: Object.freeze([-2.125, 4.5, 0.35]),
    }),
  ]),
});

export const frontageSpec = Object.freeze({
  frontageWidthM: 11.5,
  depthM: 9.0,
  storeyHeightsM: Object.freeze([3.0, 3.0]),
  streetNormal: Object.freeze([0, 0, 1]),
  joinEdges: Object.freeze([
    Object.freeze({ side: 'left', kind: 'freestanding_plaza', flushOffsetM: -5.75 }),
    Object.freeze({ side: 'right', kind: 'freestanding_plaza', flushOffsetM: 5.75 }),
    Object.freeze({ side: 'rear', kind: 'freestanding_plaza', flushOffsetM: -4.5 }),
  ]),
  entranceSockets: Object.freeze(['door_south_vault_arch', 'sock_bell_drum_vault_entry']),
  foundationFootprint: Object.freeze([
    Object.freeze([-5.75, -4.5]),
    Object.freeze([5.75, -4.5]),
    Object.freeze([5.75, 4.5]),
    Object.freeze([-5.75, 4.5]),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({ zone: 'podium_plinth', materialKey: MAT_STONE, surfaceKit: 'bluestone_ashlar_coursed' }),
    Object.freeze({ zone: 'podium_body', materialKey: MAT_ASHLAR, surfaceKit: 'dressed_ashlar_quoins' }),
    Object.freeze({ zone: 'upper_colonnade', materialKey: MAT_TIMBER, surfaceKit: 'crimson_lacquer_timber' }),
    Object.freeze({ zone: 'double_tier_roof', materialKey: MAT_TILE, surfaceKit: 'blue_grey_clay_tile' }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({ id: 'fix_brazier_sw', kind: 'brazier', at: Object.freeze([nomX(12), nomY(18), nomZ(138)]) }),
    Object.freeze({ id: 'fix_brazier_se', kind: 'brazier', at: Object.freeze([nomX(179), nomY(18), nomZ(138)]) }),
    Object.freeze({ id: 'fix_colonnade_lantern_sw', kind: 'lantern', at: Object.freeze([nomX(24), nomY(94), nomZ(104)]) }),
    Object.freeze({ id: 'fix_colonnade_lantern_se', kind: 'lantern', at: Object.freeze([nomX(168), nomY(94), nomZ(104)]) }),
  ]),
  awningClearanceM: 2.5,
});

export const spec = Object.freeze({
  id: entryId,
  name: '钟鼓报时台',
  nameZh: '钟鼓报时台',
  nameEn: 'Morning-Bell and Dusk-Drum Terrace',
  lore: '城镇中轴高筑的收分青石二层报时高台，双侧仪礼石阶登临朱漆敞轩，西悬青铜晨钟配撞木，东置朱漆大鼓安木架，重檐青瓦飞角悬司时风旗。',
  category: 'building',
  archetype: 'ArchitecturalBuildingBase',
  baseClass: 'ArchitecturalBuildingBase',
  sectionGroup: 'civic_squares_and_landmarks',
  networkRole: 'civic_timekeeping_terrace',
  stories: 2,
  footprintW: r3(184 * VS),
  footprintD: r3(144 * VS),
  wallHeightM: r3(PLATE_Y * VS),
  totalHeightM: r3(154 * VS),
  roofStyle: 'double_tier_upturned_clay_tile',
  massingTopology: 'two_tier_podium_open_belfry',
  signatureFeature: 'morning_bronze_bell_and_dusk_ceremonial_drum',
  voxelSize: VS,
  voxelSizeMeters: VS,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  tags: Object.freeze(['civic', 'square', 'bell_drum_tower', 'timekeeper_terrace']),
  frontageSpec,
});

export const moduleMeta = Object.freeze({
  id: entryId,
  entryId,
  voxelSizeMeters: VS,
  frontageSpec,
});

export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[11.5,9.625,9],"options":["plan_primary","plan_alt"]},{"id":"entry_door","kind":"door","at":[0,0.5,2.375],"yaw":0,"sizeM":[1.8,2.4,0.5],"options":["vault_arch"]},{"id":"vault_to_terrace_stairs","kind":"stair","at":[-2.5,0.5,0],"yaw":0,"sizeM":[1.6,3.8,4.4],"options":["terrace_stair"]},{"id":"finish_trim","kind":"wall","at":[0,0.5,0],"yaw":0,"sizeM":[1.5,1.5,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"ground_timekeeper_vault","floorId":0,"kind":"vault","x":0,"z":0,"hx":4.25,"hz":2.375,"floorY":0.5,"ceiling":2.75},{"roomId":"upper_bell_drum_terrace","floorId":1,"kind":"terrace","x":0,"z":0,"hx":4.5,"hz":2.625,"floorY":3.5,"ceiling":2.875}],"connectors":[{"id":"vault_to_terrace_stairs","kind":"stair","from":"ground_timekeeper_vault","to":"upper_bell_drum_terrace"}],"targets":[{"id":"vault_target","kind":"room","at":[0,0.5,0]},{"id":"terrace_target","kind":"room","at":[0,3.5,0]}],"parts":[{"id":"entry_door","roomId":"ground_timekeeper_vault"},{"id":"finish_trim","roomId":"ground_timekeeper_vault"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"ground_timekeeper_vault","floorId":0,"kind":"vault","x":0,"z":0,"hx":4.125,"hz":2.375,"floorY":0.5,"ceiling":2.75},{"roomId":"upper_bell_drum_terrace","floorId":1,"kind":"terrace","x":0,"z":0,"hx":4.5,"hz":2.625,"floorY":3.5,"ceiling":2.875}],"connectors":[{"id":"vault_to_terrace_stairs","kind":"stair","from":"ground_timekeeper_vault","to":"upper_bell_drum_terrace"}],"targets":[{"id":"vault_target","kind":"room","at":[0.25,0.5,0]},{"id":"terrace_target","kind":"room","at":[0,3.5,0]}],"parts":[{"id":"entry_door","roomId":"ground_timekeeper_vault"},{"id":"finish_trim","roomId":"ground_timekeeper_vault"}]},{"id":"vault_arch","kind":"door","frame":"stone_arch","sizeM":[1.8,2.4,0.5]},{"id":"terrace_stair","kind":"stair","widthM":1,"points":[[0,0,1.3],[0,3,-1.3]]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

function _buildRoomKitBase(idArg = entryId, ctx = {}) {
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const { a, b, c, d, grade, plate } = facadePlan;
  const P = makePainters();

  const glassSpecs = [];
  const clothSpecs = [];

  // =========================================================================
  // 1. GROUNDED CIVIC PLAZA APRON & BATTERED ASHLAR STONE PODIUM (y = 0..56)
  // =========================================================================
  clampBox(g, 4, 0, 4, 187, 4, 147, P.plinthXZ, MAT_STONE);
  clampBox(g, 8, 5, 8, 183, grade, 143, P.cobbleXZ, MAT_ASHLAR);
  // Perimeter stepped plaza curbs & corner bronze brazier pedestals
  clampBox(g, 4, 4, 4, 187, 7, 7, P.quoinXY, MAT_ASHLAR);
  clampBox(g, 4, 4, 144, 187, 7, 147, P.quoinXY, MAT_ASHLAR);
  clampBox(g, 4, 4, 4, 7, 7, 147, P.quoinZY, MAT_ASHLAR);
  clampBox(g, 184, 4, 4, 187, 7, 147, P.quoinZY, MAT_ASHLAR);
  for (const [bx, bz] of [[12, 138], [179, 138], [12, 12], [179, 12]]) {
    clampBox(g, bx - 3, 5, bz - 3, bx + 3, 14, bz + 3, P.quoinXY, MAT_ASHLAR);
    clampBox(g, bx - 2, 15, bz - 2, bx + 2, 17, bz + 2, P.bronzeMetal, MAT_BRASS);
    clampBox(g, bx - 1, 18, bz - 1, bx + 1, 19, bz + 1, PAL.lanternGlow, MAT_LAMP);
  }

  // Battered ashlar stone podium (x = 20..172, z = 16..108, y = 8..56)
  clampBox(g, a, grade, c, b, 34, d, P.podiumXY, MAT_STONE);
  clampBox(g, a + 1, 35, c + 1, b - 1, TERRACE_Y, d - 1, P.podiumUpperXY, MAT_ASHLAR);
  // Side flank face-tangent overwrites (eliminate ZY barcode striping)
  clampBox(g, a, grade, c + 1, a + 2, 34, d - 1, P.podiumZY, MAT_STONE);
  clampBox(g, b - 2, grade, c + 1, b, 34, d - 1, P.podiumZY, MAT_STONE);
  clampBox(g, a + 1, 35, c + 2, a + 3, TERRACE_Y, d - 2, P.podiumUpperZY, MAT_ASHLAR);
  clampBox(g, b - 3, 35, c + 2, b - 1, TERRACE_Y, d - 2, P.podiumUpperZY, MAT_ASHLAR);

  // Carve walkable Ground Timekeeper Vault (x = 28..164, y = 9..51, z = 24..100)
  g.clearBox(a + 8, grade + 1, c + 8, b - 8, TERRACE_Y - 5, d - 8);
  for (let z = c + 8; z <= d - 8; z += 8) {
    for (let x = a + 8; x <= b - 8; x += 8) {
      const alt = ((Math.floor(x / 8) + Math.floor(z / 8)) % 2) === 0;
      clampBox(g, x, grade, z, Math.min(b - 8, x + 7), grade, Math.min(d - 8, z + 7), alt ? P.cobbleXZ : P.terraceXZ, MAT_ASHLAR);
    }
  }
  for (const px of [62, 130]) {
    for (const pz of [44, 80]) {
      clampBox(g, px - 3, grade + 1, pz - 3, px + 3, TERRACE_Y - 5, pz + 3, P.quoinXY, MAT_ASHLAR);
      clampBox(g, px - 4, TERRACE_Y - 6, pz - 4, px + 4, TERRACE_Y - 5, pz + 4, P.capXZ, MAT_ASHLAR);
    }
  }
  // Upper terrace flagstone slab (y = 52..56)
  clampBox(g, a, TERRACE_Y - 4, c, b, TERRACE_Y, d, P.terraceXZ, MAT_ASHLAR);

  // Interior ground vault furnishings: bronze water-clock table, supply chest (East), civic stele (West)
  clampBox(g, 82, grade + 1, 56, 110, grade + 10, 68, P.timberDarkXY, MAT_TIMBER);
  clampBox(g, 86, grade + 11, 59, 96, grade + 18, 65, P.bronzeMetal, MAT_BRASS);
  clampBox(g, 100, grade + 11, 60, 106, grade + 15, 64, P.bronzeBrightMetal, MAT_BRASS);
  // West inscribed timekeeping stele & striker rack
  clampBox(g, 56, grade + 1, 62, 64, grade + 4, 70, P.quoinXY, MAT_ASHLAR);
  clampBox(g, 57, grade + 5, 64, 63, grade + 20, 68, P.podiumUpperXY, MAT_STONE);
  clampBox(g, 58, grade + 8, 68, 62, grade + 17, 68, P.bronzeBrightMetal, MAT_BRASS);
  // East timekeeper supply chest (16 slots)
  clampBox(g, 126, grade + 1, 61, 138, grade + 11, 71, P.timberOakXY, MAT_TIMBER);
  clampBox(g, 126, grade + 5, 60, 138, grade + 6, 72, P.ironMetal, MAT_IRON);
  clampBox(g, 131, grade + 6, 71, 133, grade + 8, 72, P.bronzeBrightMetal, MAT_BRASS);

  // =========================================================================
  // 2. TWIN WIDE CEREMONIAL SOUTH STAIRWAYS (z = 109..143, y = 8..56)
  // =========================================================================
  const stairSteps = 24;
  for (const [sx0, sx1] of [[28, 64], [128, 164]]) {
    for (let s = 0; s < stairSteps; s += 1) {
      const sy = grade + 2 + s * 2;
      const sz = 143 - Math.round((s / (stairSteps - 1)) * 34);
      clampBox(g, sx0, grade, sz - 2, sx1, sy, sz, P.podiumXY, MAT_STONE);
      clampBox(g, sx0, sy, sz - 2, sx1, sy, sz, P.capXZ, MAT_ASHLAR);
      clampBox(g, sx0 - 3, grade, sz - 2, sx0, sy + 9, sz, P.quoinZY, MAT_ASHLAR);
      clampBox(g, sx1, grade, sz - 2, sx1 + 3, sy + 9, sz, P.quoinZY, MAT_ASHLAR);
    }
    for (const nx of [sx0 - 2, sx1 + 2]) {
      clampBox(g, nx - 2, grade, 141, nx + 2, 24, 146, P.quoinXY, MAT_ASHLAR);
      clampBox(g, nx - 1, 25, 142, nx + 1, 27, 145, P.bronzeMetal, MAT_BRASS);
    }
  }
  for (const nx of [25, 167]) {
    g.clearBox(nx - 2, 12, 114, nx + 2, 32, 128);
    clampBox(g, nx - 1, 12, 114, nx + 1, 14, 128, P.capXZ, MAT_ASHLAR);
  }

  // =========================================================================
  // 3. PODIUM 4-FACE ARCHITECTURAL RELIEF (`semanticWallFrame`, `steppedPier`, `archRing`)
  // =========================================================================
  const fFront = semanticWallFrame(g, 'front', d, MAT_ASHLAR);
  const fRear = semanticWallFrame(g, 'rear', c, MAT_ASHLAR);
  const fLeft = semanticWallFrame(g, 'left', a, MAT_ASHLAR);
  const fRight = semanticWallFrame(g, 'right', b, MAT_ASHLAR);

  for (const [stamp, u0, u1, isSide] of [
    [fFront, a, b, false],
    [fRear, a, b, false],
    [fLeft, c, d, true],
    [fRight, c, d, true],
  ]) {
    addStoneBelt(stamp, u0, u1, 15, P, isSide, true);
    addStoneBelt(stamp, u0, u1, 34, P, isSide, true);
    addStoneBelt(stamp, u0, u1, 52, P, isSide, true);
    addCornerQuoins(stamp, u0, 1, grade + 2, TERRACE_Y - 4, P, isSide);
    addCornerQuoins(stamp, u1, -1, grade + 2, TERRACE_Y - 4, P, isSide);
  }

  for (const px of [24, 70, 122, 168]) {
    steppedPier(fFront, { center: px, base: grade, spring: TERRACE_Y - 2, half: 3, stone: P.quoinXY, trim: P.capXZ });
  }
  g.clearBox(78, grade + 1, d - 8, 113, 42, d + 4);
  archRing(fFront, {
    center: 96,
    spring: 26,
    radius: 17,
    thickness: 4,
    depth: 4,
    stone: P.quoinXY,
    joint: PAL.mortarDark,
    key: P.lacquerRedXY,
  });

  for (const px of [26, 62, 76, 116, 130, 166]) {
    steppedPier(fRear, { center: px, base: grade, spring: TERRACE_Y - 2, half: 3, stone: P.quoinXY, trim: P.capXZ });
  }
  g.clearBox(80, grade + 1, c - 4, 111, 40, c + 8);
  archRing(fRear, {
    center: 96,
    spring: 25,
    radius: 16,
    thickness: 4,
    depth: 4,
    stone: P.quoinXY,
    joint: PAL.mortarDark,
    key: P.lacquerRedXY,
  });
  addVaultWindow(g, fRear, 'rear', c, 44, 20, 6, 18, P, glassSpecs);
  addVaultWindow(g, fRear, 'rear', c, 148, 20, 6, 18, P, glassSpecs);

  for (const [stamp, face, plane] of [
    [fLeft, 'left', a],
    [fRight, 'right', b],
  ]) {
    for (const pz of [24, 48, 76, 100]) {
      steppedPier(stamp, { center: pz, base: grade, spring: TERRACE_Y - 2, half: 3, stone: P.quoinZY, trim: P.capXZ });
    }
    addVaultWindow(g, stamp, face, plane, 36, 20, 5, 18, P, glassSpecs);
    addVaultWindow(g, stamp, face, plane, 62, 20, 6, 20, P, glassSpecs);
    addVaultWindow(g, stamp, face, plane, 88, 20, 5, 18, P, glassSpecs);
  }

  // =========================================================================
  // 4. TIER 2: STONE BALUSTRADE & OPEN-COLONNADE TIMBER BELFRY PAVILION (y = 57..104)
  // =========================================================================
  const balZ0 = c + 1;
  const balZ1 = d - 1;
  const balX0 = a + 1;
  const balX1 = b - 1;
  clampBox(g, balX0, TERRACE_Y + 1, balZ0, balX1, TERRACE_Y + 3, balZ0 + 1, P.quoinXY, MAT_ASHLAR);
  clampBox(g, balX0, TERRACE_Y + 11, balZ0, balX1, TERRACE_Y + 12, balZ0 + 1, P.capXZ, MAT_ASHLAR);
  for (let x = balX0 + 2; x <= balX1 - 2; x += 6) {
    clampBox(g, x, TERRACE_Y + 4, balZ0, x + 1, TERRACE_Y + 10, balZ0 + 1, P.quoinXY, MAT_ASHLAR);
  }
  for (const rx of [balX0, balX1 - 1]) {
    clampBox(g, rx, TERRACE_Y + 1, balZ0, rx + 1, TERRACE_Y + 3, balZ1, P.quoinZY, MAT_ASHLAR);
    clampBox(g, rx, TERRACE_Y + 11, balZ0, rx + 1, TERRACE_Y + 12, balZ1, P.capXZ, MAT_ASHLAR);
    for (let z = balZ0 + 2; z <= balZ1 - 2; z += 6) {
      clampBox(g, rx, TERRACE_Y + 4, z, rx + 1, TERRACE_Y + 10, z + 1, P.quoinZY, MAT_ASHLAR);
    }
  }
  for (const [rx0, rx1] of [[balX0, 27], [65, 127], [165, balX1]]) {
    clampBox(g, rx0, TERRACE_Y + 1, balZ1 - 1, rx1, TERRACE_Y + 3, balZ1, P.quoinXY, MAT_ASHLAR);
    clampBox(g, rx0, TERRACE_Y + 11, balZ1 - 1, rx1, TERRACE_Y + 12, balZ1, P.capXZ, MAT_ASHLAR);
    for (let x = rx0 + 2; x <= rx1 - 2; x += 6) {
      clampBox(g, x, TERRACE_Y + 4, balZ1 - 1, x + 1, TERRACE_Y + 10, balZ1, P.quoinXY, MAT_ASHLAR);
    }
  }
  for (const [px, pz] of [
    [balX0 + 1, balZ0 + 1], [balX1 - 1, balZ0 + 1],
    [balX0 + 1, balZ1 - 1], [balX1 - 1, balZ1 - 1],
    [28, balZ1 - 1], [64, balZ1 - 1], [128, balZ1 - 1], [164, balZ1 - 1],
  ]) {
    clampBox(g, px - 2, TERRACE_Y + 1, pz - 2, px + 2, TERRACE_Y + 14, pz + 2, P.capXZ, MAT_ASHLAR);
    clampBox(g, px - 1, TERRACE_Y + 15, pz - 1, px + 1, TERRACE_Y + 16, pz + 1, P.bronzeMetal, MAT_BRASS);
  }

  // Open-colonnade crimson-lacquered pavilion columns (x = 28..164, z = 24..100, y = 57..104)
  const pavX0 = 28;
  const pavX1 = 164;
  const pavZ0 = 24;
  const pavZ1 = 100;
  const colXs = [28, 62, 96, 130, 164];
  const colZs = [24, 62, 100];
  for (const cx of colXs) {
    for (const cz of colZs) {
      if (cz === 62 && (cx === 62 || cx === 130)) continue;
      clampBox(g, cx - 3, TERRACE_Y + 1, cz - 3, cx + 3, TERRACE_Y + 5, cz + 3, P.capXZ, MAT_ASHLAR);
      clampBox(g, cx - 2, TERRACE_Y + 6, cz - 2, cx + 2, plate, cz + 2, P.lacquerRedXY, MAT_TIMBER);
      clampBox(g, cx - 2, TERRACE_Y + 6, cz - 2, cx + 2, TERRACE_Y + 7, cz + 2, P.bronzeMetal, MAT_BRASS);
      clampBox(g, cx - 3, plate - 6, cz - 3, cx + 3, plate - 3, cz + 3, P.timberDarkXY, MAT_TIMBER);
    }
  }
  clampBox(g, pavX0 - 2, 95, pavZ0 - 2, pavX1 + 2, plate, pavZ0 + 2, P.timberDarkXY, MAT_TIMBER);
  clampBox(g, pavX0 - 2, 95, pavZ1 - 2, pavX1 + 2, plate, pavZ1 + 2, P.timberDarkXY, MAT_TIMBER);
  clampBox(g, pavX0 - 2, 95, pavZ0 - 2, pavX0 + 2, plate, pavZ1 + 2, P.timberDarkZY, MAT_TIMBER);
  clampBox(g, pavX1 - 2, 95, pavZ0 - 2, pavX1 + 2, plate, pavZ1 + 2, P.timberDarkZY, MAT_TIMBER);
  for (const cx of colXs) {
    clampBox(g, cx - 2, 94, pavZ0, cx + 2, 99, pavZ1, P.timberDarkZY, MAT_TIMBER);
  }
  for (const fz of [pavZ0, pavZ1]) {
    clampBox(g, pavX0, 87, fz - 1, pavX1, 88, fz + 1, P.lacquerDarkXY, MAT_TIMBER);
    for (let x = pavX0 + 4; x <= pavX1 - 4; x += 5) {
      clampBox(g, x, 89, fz - 1, x + 1, 94, fz + 1, P.timberOakXY, MAT_TIMBER);
    }
  }
  for (const fx of [pavX0, pavX1]) {
    clampBox(g, fx - 1, 87, pavZ0, fx + 1, 88, pavZ1, P.lacquerDarkXY, MAT_TIMBER);
    for (let z = pavZ0 + 4; z <= pavZ1 - 4; z += 5) {
      clampBox(g, fx - 1, 89, z, fx + 1, 94, z + 1, P.timberOakXY, MAT_TIMBER);
    }
  }
  // Inscribed imperial timekeeper plaque centered over South colonnade bay
  clampBox(g, 82, 86, pavZ1 + 1, 110, 96, pavZ1 + 3, P.lacquerDarkXY, MAT_TIMBER);
  clampBox(g, 84, 88, pavZ1 + 3, 108, 94, pavZ1 + 4, P.bronzeBrightMetal, MAT_BRASS);

  // =========================================================================
  // 5. WEST BAY: SUSPENDED CAST-BRONZE MORNING BELL (`晨钟`) (striker ram is separable kinetic submesh)
  // =========================================================================
  const bellX = 62;
  const bellZ = 62;
  clampBox(g, 28, 92, bellZ - 3, 96, 96, bellZ + 3, P.timberDarkXY, MAT_TIMBER);
  clampBox(g, bellX - 4, 90, bellZ - 4, bellX + 4, 97, bellZ + 4, P.ironMetal, MAT_FORGED);
  clampBox(g, bellX - 3, 87, bellZ - 3, bellX + 3, 91, bellZ + 3, P.bronzeBrightMetal, MAT_BRASS);
  for (let y = 66; y <= 87; y += 1) {
    const t = (87 - y) / 21;
    const r = Math.round(6 + 5.5 * Math.pow(t, 1.35));
    const isBand = y === 67 || y === 68 || y === 75 || y === 83;
    const col = isBand ? P.bronzeBrightMetal : y % 5 === 0 ? P.bronzePatinaMetal : P.bronzeMetal;
    g.ellipsoid(bellX, y, bellZ, r, 0.6, r, col, MAT_BRASS);
  }
  for (let dy = -7; dy <= 7; dy += 1) {
    for (let dz = -7; dz <= 7; dz += 1) {
      for (let dx = -7; dx <= 7; dx += 1) {
        if ((dx * dx + dy * dy + dz * dz) <= 49) {
          g.clear(bellX + dx, 71 + dy, bellZ + dz);
        }
      }
    }
  }
  clampBox(g, bellX - 1, 65, bellZ - 1, bellX + 1, 74, bellZ + 1, P.ironMetal, MAT_FORGED);
  // Overhead beam mounting bracket for the separable kinetic striker ram at z = 75..92
  clampBox(g, bellX - 2, 94, bellZ + 10, bellX + 2, 97, pavZ1, P.timberDarkZY, MAT_TIMBER);

  // =========================================================================
  // 6. EAST BAY: LACQUERED CEREMONIAL DUSK-DRUM (`暮鼓`) ON CARVED CRADLE
  // =========================================================================
  const drumX = 130;
  const drumZ = 62;
  clampBox(g, drumX - 14, TERRACE_Y + 1, drumZ - 12, drumX + 14, TERRACE_Y + 3, drumZ + 12, P.timberDarkXY, MAT_TIMBER);
  for (const dx of [-12, 12]) {
    for (const dz of [-10, 10]) {
      clampBox(g, drumX + dx - 2, TERRACE_Y + 4, drumZ + dz - 2, drumX + dx + 2, 69, drumZ + dz + 2, P.timberOakXY, MAT_TIMBER);
    }
  }
  clampBox(g, drumX - 13, 66, drumZ - 11, drumX + 13, 69, drumZ + 11, P.lacquerDarkXY, MAT_TIMBER);
  for (let dz = -13; dz <= 13; dz += 1) {
    const bulge = Math.cos((dz / 13) * (Math.PI * 0.42));
    const r = Math.round(9 + 3.5 * bulge);
    const isRim = Math.abs(dz) === 11 || Math.abs(dz) === 12;
    const isHead = Math.abs(dz) === 13;
    const col = isRim ? P.bronzeBrightMetal : isHead ? P.drumHead : P.lacquerBrightXY;
    const mat = isRim ? MAT_BRASS : isHead ? MAT_FABRIC : MAT_TIMBER;
    g.ellipsoid(drumX, 79, drumZ + dz, r, r, 0.7, col, mat);
  }
  for (const faceZ of [drumZ - 13, drumZ + 13]) {
    g.ellipsoid(drumX, 79, faceZ, 9, 9, 0.6, P.drumHead, MAT_FABRIC);
    g.ellipsoid(drumX, 79, faceZ, 3, 3, 0.6, P.lacquerRedXY, MAT_FABRIC);
  }
  clampBox(g, drumX + 17, TERRACE_Y + 1, drumZ - 4, drumX + 20, TERRACE_Y + 12, drumZ + 4, P.timberDarkXY, MAT_TIMBER);
  clampBox(g, drumX + 18, TERRACE_Y + 13, drumZ - 6, drumX + 19, TERRACE_Y + 14, drumZ + 6, P.lacquerRedXY, MAT_TIMBER);

  // Hanging civic lanterns grounded into lower roof soffit
  for (const [lx, lz] of [
    [pavX0 - 4, pavZ1 + 4], [pavX1 + 4, pavZ1 + 4],
    [pavX0 - 4, pavZ0 - 4], [pavX1 + 4, pavZ0 - 4],
    [80, pavZ1 + 4], [112, pavZ1 + 4],
  ]) {
    addCivicLantern(g, lx, 98, lz, P);
  }

  // =========================================================================
  // 7. DOUBLE-TIERED UPTURNED CLAY-TILE ROOF WITH GROUNDED SOFFIT COLLARS (y = 96..153)
  // =========================================================================
  for (let bx = pavX0 + 6; bx <= pavX1 - 6; bx += 16) {
    addEaveBracket(g, bx, 96, pavZ1, 0, 1, P);
    addEaveBracket(g, bx, 96, pavZ0, 0, -1, P);
  }
  for (let bz = pavZ0 + 6; bz <= pavZ1 - 6; bz += 16) {
    addEaveBracket(g, pavX0, 96, bz, -1, 0, P);
    addEaveBracket(g, pavX1, 96, bz, 1, 0, P);
  }

  const rcx = 96;
  const rcz = 62;

  // Solid oak ceiling deck / soffit collar bridging colonnade columns to lower roof + upper clerestory neck
  clampBox(g, pavX0 - 6, plate - 1, pavZ0 - 6, pavX1 + 6, plate + 1, pavZ1 + 6, P.timberDarkXY, MAT_TIMBER);
  // Four heavy vertical timber clerestory king-posts connecting plate directly into upper roof collar
  for (const kx of [46, 146]) {
    for (const kz of [36, 88]) {
      clampBox(g, kx - 2, plate, kz - 2, kx + 2, 127, kz + 2, P.timberDarkXY, MAT_TIMBER);
    }
  }

  // Lower Tier Upturned Clay-Tile Skirt Roof (x = 12..180, z = 8..116, y = 103..119)
  const lrHalfX = 84;
  const lrHalfZ = 54;
  for (let z = 8; z <= 116; z += 1) {
    for (let x = 12; x <= 180; x += 1) {
      const u = Math.abs(x - rcx) / lrHalfX;
      const v = Math.abs(z - rcz) / lrHalfZ;
      if (u < 0.56 && v < 0.46) continue;
      const t = Math.max(v, Math.max(0, (u - 0.35) / 0.65));
      const cornerKick = 7.0 * Math.pow(u * v, 2.2);
      const h = plate + Math.round(16 * Math.max(0, 1 - t) + cornerKick);
      const rib = Math.floor(x / 4) % 2 === 0 ? 1 : 0;
      clampBox(g, x, Math.max(plate, h - 2), z, x, h + rib, z, rib ? P.roofTileXZ : P.roofTileAltXZ, MAT_TILE);
    }
  }

  // Upper Clerestory Neck & Lit Lattice Gallery (x = 44..148, z = 34..90, y = 105..126)
  clampBox(g, 44, 114, 34, 148, 126, 90, P.lacquerDarkXY, MAT_TIMBER);
  g.clearBox(49, 115, 39, 143, 125, 85);
  for (let x = 52; x <= 140; x += 12) {
    clampBox(g, x, 118, 89, x + 6, 123, 89, PAL.windowGlow, MAT_LAMP);
    clampBox(g, x, 118, 35, x + 6, 123, 35, PAL.windowGlow, MAT_LAMP);
    clampBox(g, x + 3, 118, 90, x + 3, 123, 91, P.timberDarkXY, MAT_TIMBER);
    clampBox(g, x + 3, 118, 33, x + 3, 123, 34, P.timberDarkXY, MAT_TIMBER);
  }
  for (let z = 42; z <= 82; z += 12) {
    clampBox(g, 45, 118, z, 45, 123, z + 6, PAL.windowGlow, MAT_LAMP);
    clampBox(g, 147, 118, z, 147, 123, z + 6, PAL.windowGlow, MAT_LAMP);
  }
  for (let bx = 50; bx <= 142; bx += 18) {
    addEaveBracket(g, bx, 120, 90, 0, 1, P);
    addEaveBracket(g, bx, 120, 34, 0, -1, P);
  }
  // Upper timber soffit collar tying clerestory wall seamlessly to crown roof
  clampBox(g, 42, 125, 32, 150, 127, 92, P.timberDarkXY, MAT_TIMBER);

  // Upper Tier Crown Upturned Hip-and-Gable Clay-Tile Roof (x = 30..162, z = 20..104, y = 125..147)
  const urHalfX = 66;
  const urHalfZ = 42;
  for (let z = 20; z <= 104; z += 1) {
    for (let x = 30; x <= 162; x += 1) {
      const u = Math.abs(x - rcx) / urHalfX;
      const v = Math.abs(z - rcz) / urHalfZ;
      const t = Math.max(v, Math.max(0, (u - 0.44) / 0.56));
      const sag = 2.5 * (1 - t) * t;
      const cornerKick = 6.5 * Math.pow(u * v, 2.2);
      const h = 125 + Math.round(21 * Math.max(0, 1 - t) - sag + cornerKick);
      const rib = Math.floor(x / 4) % 2 === 0 ? 1 : 0;
      clampBox(g, x, Math.max(125, h - 2), z, x, h + rib, z, rib ? P.roofTileXZ : P.roofTileAltXZ, MAT_TILE);
    }
  }
  // Ornate upper ridge beam, upturned chiwen end finials, & central civic timekeeper spire (y = 145..153)
  clampBox(g, 64, 145, rcz - 2, 128, 147, rcz + 2, P.roofRidgeXZ, MAT_TILE);
  clampBox(g, 66, 148, rcz - 1, 126, 149, rcz + 1, P.bronzeMetal, MAT_BRASS);
  for (const fx of [64, 128]) {
    clampBox(g, fx - 2, 147, rcz - 2, fx + 2, 151, rcz + 2, P.bronzeBrightMetal, MAT_BRASS);
    // 2x2 ridge finial flagpole (y = 148..153) + 3 contrasting 1x1x1 brass halyard rings on +X outer face (fx+2)
    clampBox(g, fx, 148, rcz, fx + 1, 153, rcz + 1, P.ironMetal, MAT_IRON);
    for (const ry of [149, 151, 153]) {
      g.set(fx + 2, ry, rcz, PAL.bronzeBright, MAT_BRASS);
    }
  }
  // Central spire mast (2x2 iron shaft at rcx..rcx+1, rcz..rcz+1, y = 148..155) + 3 1x1x1 brass halyard rings at rcx+2
  clampBox(g, rcx - 1, 148, rcz - 1, rcx + 1, 149, rcz + 1, P.bronzeBrightMetal, MAT_BRASS);
  clampBox(g, rcx, 148, rcz, rcx + 1, 155, rcz + 1, P.ironMetal, MAT_IRON);
  for (const ry of [150, 152, 154]) {
    g.set(rcx + 2, ry, rcz, PAL.bronzeBright, MAT_BRASS);
  }

  // Re-assert clear ground vault portals
  g.clearBox(78, grade + 1, d - 8, 113, 42, d + 4);
  g.clearBox(80, grade + 1, c - 4, 111, 40, c + 8);

  // =========================================================================
  // 8. FLUTTERING TOWN TIMEKEEPER PENNANTS & COLONNADE BANNERS (`clothParts`, 0.00 pin gap)
  // =========================================================================
  const penW = 10 * VS; // 0.625m
  const mainPenH = 5 * VS; // 0.3125m -> t=-0.4,0,+0.4 at y=150,152,154
  clothSpecs.push({
    pos: [rcx + 2.0 + (penW * 0.5) / VS, 152.5, rcz + 0.5],
    rotation: [0, 0, 0],
    size: [r4(penW), r4(mainPenH)],
    tint: PAL.bannerCrimson,
    pin: 'left',
    kind: 'bunting',
    amplitude: 0.08,
  });
  const sidePenH = 5 * VS; // t=-0.4,0,+0.4 at y=149,151,153
  for (const [fx, tint] of [[64, PAL.bannerGold], [128, PAL.bannerCrimson]]) {
    clothSpecs.push({
      pos: [fx + 2.0 + (penW * 0.5) / VS, 151.5, rcz + 0.5],
      rotation: [0, 0, 0],
      size: [r4(penW), r4(sidePenH)],
      tint,
      pin: 'left',
      kind: 'bunting',
      amplitude: 0.075,
    });
  }

  // Four vertical timekeeper banners on solid iron crossbars bolted to South/North colonnade beams
  // Width = 10*VS (0.625m) -> t = ±0.4 lands on exact integer ±4 vox from center bx!
  const banW = 10 * VS;
  const banH = 22 * VS; // 1.375m
  const rodY = 93;
  for (const [bx, faceSign, tint] of [
    [45, 1, PAL.bannerGold],
    [147, 1, PAL.bannerCrimson],
    [45, -1, PAL.bannerGold],
    [147, -1, PAL.bannerCrimson],
  ]) {
    const beamEdgeZ = faceSign > 0 ? pavZ1 + 2 : pavZ0 - 2;
    const barZ0 = faceSign > 0 ? beamEdgeZ + 1 : beamEdgeZ - 2;
    const barZ1 = faceSign > 0 ? beamEdgeZ + 2 : beamEdgeZ - 1;
    const outerZ = faceSign > 0 ? barZ1 : barZ0;
    // Anchor brackets from colonnade header beam (y = 94..95) straight to crossbar (y = 93..94)
    clampBox(g, bx - 5, rodY, Math.min(beamEdgeZ, barZ0), bx - 5, rodY + 1, Math.max(beamEdgeZ, barZ1), P.ironMetal, MAT_IRON);
    clampBox(g, bx + 5, rodY, Math.min(beamEdgeZ, barZ0), bx + 5, rodY + 1, Math.max(beamEdgeZ, barZ1), P.ironMetal, MAT_IRON);
    clampBox(g, bx - 6, rodY, barZ0, bx + 6, rodY + 1, barZ1, P.ironMetal, MAT_IRON);
    // Three contrasting 1x1x1 brass pin rings strictly on exposed outer face at t = -0.4, 0, +0.4
    for (const du of [-4, 0, 4]) {
      g.set(bx + du, rodY, outerZ, PAL.bronzeBright, MAT_BRASS);
    }
    clothSpecs.push({
      pos: [bx + 0.5, rodY - (banH * 0.5) / VS, outerZ + (faceSign > 0 ? 1.05 : 0.05)],
      rotation: [0, faceSign > 0 ? 0 : Math.PI, 0],
      size: [r4(banW), r4(banH)],
      tint,
      pin: 'top',
      kind: 'bunting',
      amplitude: 0.06,
    });
  }

  g.pruneFloatingVoxels({ policy: 'ground' });
  ctx.inspectGrid?.(g, 'root');

  // =========================================================================
  // 9. LOCAL WORLD-SPACE MAPPING FOR `glassPanes`, `clothParts`, & KINETIC SUBMESH
  // =========================================================================
  const occ = measureOccupiedBounds(g);
  const lx = (gx) => r4((gx - occ.cx) * VS);
  const ly = (gy) => r4((gy - occ.minVY) * VS);
  const lz = (gz) => r4((gz - occ.cz) * VS);

  const glassPanes = Object.freeze(
    glassSpecs.map((gs) => {
      const side = gs.face === 'left' || gs.face === 'right';
      const sign = gs.face === 'left' || gs.face === 'rear' ? -1 : 1;
      const vx = side ? gs.plane + 0.5 + sign * gs.d : gs.u;
      const vz = side ? gs.u : gs.plane + 0.5 + sign * gs.d;
      const rotY = gs.face === 'front' ? 0 : gs.face === 'rear' ? Math.PI : gs.face === 'right' ? Math.PI * 0.5 : -Math.PI * 0.5;
      return Object.freeze({
        position: Object.freeze([lx(vx), ly(gs.v), lz(vz)]),
        rotation: Object.freeze([0, r4(rotY), 0]),
        size: Object.freeze([...gs.size]),
        tint: gs.tint,
      });
    })
  );

  const clothParts = Object.freeze(
    clothSpecs.map((cs, idx) =>
      Object.freeze({
        position: Object.freeze([lx(cs.pos[0]), ly(cs.pos[1]), lz(cs.pos[2])]),
        rotation: Object.freeze(cs.rotation.map(r4)),
        size: Object.freeze([...cs.size]),
        tint: cs.tint,
        pin: cs.pin,
        kind: cs.kind,
        amplitude: cs.amplitude,
        phase: r3(idx * 0.77),
      })
    )
  );

  // Separable kinetic striking ram suspended beside the Morning Bell
  const ramBuilt = buildKineticSubmesh(
    RAM_NODE,
    buildBellStrikerRamGrid(P),
    [59, 69, 73],
    62.5,
    93.0,
    83.0,
    occ,
    lodLevel,
    ctx
  );
  const runtimeKineticParts = Object.freeze([
    Object.freeze({ ...kineticParts[0], pivot: ramBuilt.pivotWorld }),
  ]);

  const effectiveCtx = { ...ctx, lodLevel, inspectGrid: undefined };
  const handle = finish(idArg || entryId, g, effectiveCtx, {
    spec,
    moduleMeta,
    frontageSpec,
    facadePlan,
    interiorMeta,
    interiorMode: 'procedural',
    glassPanes,
    clothParts,
    kineticParts: runtimeKineticParts,
    groundOffsetY: 0,
  });

  if (handle.object3D) {
    if (!Array.isArray(handle.object3D.children)) handle.object3D.children = [];
    handle.object3D.children.push(ramBuilt.node);
    handle.object3D.getObjectByName = (name) => {
      if (!name) return null;
      if (handle.object3D.name === name) return handle.object3D;
      return handle.object3D.children.find((ch) => ch?.name === name) ?? null;
    };
    handle.object3D.userData = { ...(handle.object3D.userData || {}), frontageSpec };
  }

  handle.entryId = entryId;
  handle.spec = spec;
  handle.moduleMeta = moduleMeta;
  handle.frontageSpec = frontageSpec;
  handle.facadePlan = facadePlan;
  handle.interiorMeta = interiorMeta;
  handle.kineticParts = runtimeKineticParts;
  handle.furnishingMeta = furnishingMeta;
  handle.interactionSockets = interactionSockets;
  handle.atomicSpec = atomicSpec;
  handle.roomKit = roomKit;
  handle.paletteAccentHex = shadeColorHex(PAL.lacquerRed, 0.96);
  return handle;
}

const _ROOMKIT_FLOORS = Object.freeze([0, 1]);
const _ROOMKIT_STATUS = 'enterable';
export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0]))
    ? args[0]
    : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const resolvedId = typeof args[0] === 'string' ? args[0] : entryId;
  const handle = _buildRoomKitBase(resolvedId, ctx);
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
    const floors = Array.isArray(prevMeta.floors) && prevMeta.floors.length ? prevMeta.floors : _ROOMKIT_FLOORS;
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors, roomKitStatus: _ROOMKIT_STATUS });
    handle.roomKit = roomKit;
    handle.spec = spec;
    handle.moduleMeta = moduleMeta;
    handle.frontageSpec = frontageSpec;
    handle.atomicSpec = atomicSpec;
    handle.interactionSockets = interactionSockets;
    handle.furnishingMeta = furnishingMeta;
    if (handle.object3D && typeof handle.object3D === 'object') {
      handle.object3D.userData = { ...(handle.object3D.userData || {}), frontageSpec };
    }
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
