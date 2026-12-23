/**
 * @file src/content/packs/biomes/ancient_ruins_and_shrines/p3b_c10_run_sunken_stairwell_mouth.js
 * Session 5 Unified Variant B Upgrade (Wave U1F01 Seat 3) - In-Place 6.25cm Refinement:
 * `c10_run_sunken_stairwell_mouth` - 沉降地宫石阶井口遗迹 / 下沉石阶入口遗址
 * (Overgrown Subterranean Stairwell Mouth).
 *
 * Unified Variant B (0.0625m / 1/16m) Mastercraft Upgrades:
 *  1. 0.0625m (6.25cm) grid resolution (`S = 1.6x` from 0.10m) preserving exact
 *     metric envelope, South megalithic portal clearance, and continuous 52-step
 *     monumental bluestone crypt staircase (`levels: [0, 3.25]`) with >= 2.80m
 *     unobstructed headroom and pierced stone balustrades.
 *  2. ArchitecturalRelief (`wallFrame`, `archRing`, `steppedPier`) sculpted across
 *     the South megalithic portal arch, flanking gatehouse pylons, four-face stepped
 *     buttress piers, corner quoins, projecting stringcourse & corbeled dentil
 *     cornice, and arched recessed leaded crypt lancet surrounds.
 *  3. Full `paint()` surface craft replacing flat fills with weathered ashlar
 *     bluestone, pale sandstone, damp moss-stained masonry, lichen ledges, carved
 *     stair treads, verdigris bronze, and forged iron accents.
 *  4. 100% preservation of all named exports (`entryId`, `spec`, `facadePlan`,
 *     `interiorMeta`, `furnishingMeta`, `kineticParts`, `atomicSpec`, `build`,
 *     `default`), kinetic submeshes (`sunken_waystone_crystal`, `sunken_crypt_censer`),
 *     4 interaction sockets, 8 leaded lancet glass panes, and 4 bracketed banners.
 */

import {
  VoxelCraftGrid,
} from '../../../../core/VoxelCraftKernel.js';
import {
  paint,
  finish,
} from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  wallFrame,
  archRing,
  steppedPier,
} from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c10_run_sunken_stairwell_mouth';

const VS = 0.0625; // 62.5mm (1/16m) Unified Variant B micro-masonry craft
const GRID_W = 192; // 12.00m width
const GRID_H = 168; // 10.50m height
const GRID_D = 200; // 12.50m depth

const GRADE = 0; // Flush ground seating at Y = 0
const FLOOR2 = 52; // Upper overgrown retaining terrace & reliquary deck at 3.25m
const PLATE = 109; // Monumental weathered cornice & ruin crown at 6.8125m

// Main ruin enclosure footprint (8.375m x 8.625m, matching 8.40m x 8.60m baseline)
const A = 29;
const B = 163;
const C = 29;
const D = 167;
const MID = 96;
const MID_Z = 98;

// Unobstructed South megalithic portal
const DOOR_W = 38; // 2.375m clear width
const DOOR_H = 48; // 3.00m clear height

// Grand central continuous 52-step bluestone crypt staircase (ascending South->North)
const STAIR_X = 77;
const STAIR_W = 38; // 2.375m monumental stair width
const STAIR_Z_START = 123; // South bottom step
const STAIR_TREADS = 52; // 52 risers of 0.0625m = 3.25m rise
const STAIR_RUN = 1;

// Named movable child submesh keys & anchor coordinates
const WAYSTONE_KEY = 'sunken_waystone_crystal';
const CENSER_KEY = 'sunken_crypt_censer';
const WAYSTONE_X = MID; // 96
const WAYSTONE_Y = 63; // 3.9375m atop South portal keystone
const WAYSTONE_Z = D + 3; // 170
const CENSER_X = MID; // 96
const CENSER_Y = FLOOR2 + 41; // 93 (5.8125m over upper reliquary terrace)
const CENSER_Z = C + 19; // 48

function toLocalX(gx) {
  return +((gx - GRID_W * 0.5) * VS).toFixed(4);
}
function toLocalY(gy) {
  return +(gy * VS).toFixed(4);
}
function toLocalZ(gz) {
  return +((gz - GRID_D * 0.5) * VS).toFixed(4);
}

const STORY1_M = +((FLOOR2 - GRADE) * VS).toFixed(4); // 3.25m
const STORY2_M = +((PLATE - FLOOR2) * VS).toFixed(4); // 3.5625m

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D,
  mid: MID,
  grade: GRADE,
  plate: PLATE,
  stories: 2,
  floors: 2,
});

export const interiorMeta = Object.freeze({
  assetId: entryId,
  interiorMode: 'procedural',
  interiorRoomType: 'sunken_stairwell_mouth',
  plan: Object.freeze({
    a: A,
    b: B,
    c: C,
    d: D,
    mid: MID,
    grade: GRADE,
    plate: PLATE,
  }),
  floors: Object.freeze([0, STORY1_M]),
  stories: 2,
  storyHeightsMeters: Object.freeze([STORY1_M, STORY2_M]),
  furnitureZones: Object.freeze([]),
  stairwell: Object.freeze({
    x: STAIR_X,
    z: STAIR_Z_START,
    width: STAIR_W,
    run: STAIR_RUN,
    treads: STAIR_TREADS,
  }),
  doorClearanceMeters: Object.freeze({
    width: +(DOOR_W * VS).toFixed(4),
    height: +(DOOR_H * VS).toFixed(4),
  }),
  doorBaseY: 0,
  door: Object.freeze({
    cellX: MID,
    cellY: GRADE,
    cellZ: D,
    widthCells: DOOR_W,
    heightCells: DOOR_H,
  }),
  footprintMeters: Object.freeze([
    +((B - A) * VS).toFixed(4),
    +((D - C) * VS).toFixed(4),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'sunken_crypt_vestibule_0f',
      name: '底层沉降地宫石阶井口前厅',
      floor: 0,
      floorY: 0,
      ceilingM: STORY1_M,
      kind: 'crypt_vestibule',
      walkable: true,
    }),
    Object.freeze({
      id: 'overgrown_reliquary_terrace_1f',
      name: '上层覆苔挡墙露台与圣龛巡廊',
      floor: 1,
      floorY: STORY1_M,
      ceilingM: STORY2_M,
      kind: 'ruin_terrace',
      walkable: true,
    }),
  ]),
});

export const furnishingMeta = Object.freeze({
  entryId,
  roomType: 'sunken_stairwell_mouth',
  stories: 2,
  floors: 2,
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_crypt_south_portal',
      role: 'sunken_stairwell_entrance',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(D + 19) }),
        facingRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(D + 3) }),
        facingRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(D + 26) }),
        facingRad: Math.PI,
      }),
    }),
    Object.freeze({
      id: 'sock_waystone_crystal',
      role: 'waystone_resonance_control',
      part: WAYSTONE_KEY,
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(WAYSTONE_X), y: 0, z: toLocalZ(D + 16) }),
        facingRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(WAYSTONE_X), y: 0, z: toLocalZ(D + 6) }),
        facingRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(WAYSTONE_X), y: 0, z: toLocalZ(D + 22) }),
        facingRad: Math.PI,
      }),
    }),
    Object.freeze({
      id: 'sock_reliquary_censer',
      role: 'crypt_censer_control',
      part: CENSER_KEY,
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(CENSER_X), y: STORY1_M, z: toLocalZ(CENSER_Z + 16) }),
        facingRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(CENSER_X), y: STORY1_M, z: toLocalZ(CENSER_Z + 5) }),
        facingRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(CENSER_X), y: STORY1_M, z: toLocalZ(CENSER_Z + 22) }),
        facingRad: Math.PI,
      }),
    }),
    Object.freeze({
      id: 'sock_sentinel_hearth',
      role: 'sentinel_watch_hearth',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(141), y: 0, z: toLocalZ(54) }),
        facingRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(141), y: 0, z: toLocalZ(42) }),
        facingRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(141), y: 0, z: toLocalZ(61) }),
        facingRad: Math.PI,
      }),
    }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: WAYSTONE_KEY,
    mode: 'oscillate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(WAYSTONE_X), toLocalY(WAYSTONE_Y), toLocalZ(WAYSTONE_Z)]),
    amplitude: 3.1416,
    speed: 0.48,
  }),
  Object.freeze({
    node: CENSER_KEY,
    mode: 'oscillate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toLocalX(CENSER_X), toLocalY(CENSER_Y + 6), toLocalZ(CENSER_Z)]),
    amplitude: 0.14,
    speed: 0.72,
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'door_sunken_stairwell_portal',
      kind: 'door',
      socket: 'sock_crypt_south_portal',
      at: Object.freeze([toLocalX(MID), toLocalY(24), toLocalZ(D)]),
    }),
    Object.freeze({
      id: 'control_waystone_crystal',
      kind: 'control',
      socket: 'sock_waystone_crystal',
      at: Object.freeze([toLocalX(WAYSTONE_X), toLocalY(WAYSTONE_Y), toLocalZ(WAYSTONE_Z)]),
      node: WAYSTONE_KEY,
    }),
    Object.freeze({
      id: 'control_crypt_censer',
      kind: 'control',
      socket: 'sock_reliquary_censer',
      at: Object.freeze([toLocalX(CENSER_X), toLocalY(CENSER_Y), toLocalZ(CENSER_Z)]),
      node: CENSER_KEY,
    }),
    Object.freeze({
      id: 'station_sentinel_hearth',
      kind: 'station',
      domain: 'camp_hearth',
      socket: 'sock_sentinel_hearth',
      at: Object.freeze([toLocalX(141), 0.7, toLocalZ(42)]),
    }),
    Object.freeze({
      id: 'text_crypt_stele',
      kind: 'text',
      socket: 'sock_crypt_south_portal',
      at: Object.freeze([toLocalX(MID), toLocalY(DOOR_H + 8), toLocalZ(D + 3)]),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'sunken_stairwell_mouth',
  name: '沉降地宫石阶井口遗迹',
  nameEn: 'Overgrown Subterranean Stairwell Mouth',
  lore: '风化青石与砂岩砌筑的初纪元沉降地宫石阶井口遗迹，南向巨石拱门两侧矗立苔藓残柱与夜间幽光火盆，中央宽阔青石阶梯贯通底层前厅与上层覆苔圣龛露台，拱顶旋转青铜引路晶石与幽蓝微光指引旅人。',
  category: 'building',
  domain: 'biomes',
  polityId: 'neutral_ancient_ruins',
  buildingRole: 'sunken_stairwell_mouth',
  massingTopology: 'sunken_crypt_portal',
  stories: 2,
  floors: 2,
  voxelSizeMeters: VS,
  groundOffsetY: 0,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D]),
  tags: Object.freeze([
    'biomes',
    'ancient_ruins',
    'crypt',
    'stairwell',
    'p3b10',
  ]),
});

/**
 * Carves a recessed arched crypt lancet window on a Z-aligned wall (North/South)
 * and stamps a projecting sill, jamb moldings, and a 6.25cm `archRing` crown.
 */
function carveCryptLancetZ(g, stamp, cx, y0, wallZ, halfW, straightH, trimCol, jointCol, keyCol, outDir) {
  const zMin = outDir > 0 ? wallZ - 6 : wallZ - 2;
  const zMax = outDir > 0 ? wallZ + 2 : wallZ + 6;
  const springY = y0 + straightH;
  // Clear straight lancet shaft + semicircular head
  g.clearBox(cx - halfW, y0, zMin, cx + halfW, springY, zMax);
  for (let dx = -halfW; dx <= halfW; dx += 1) {
    const ah = Math.floor(Math.sqrt(Math.max(0, halfW * halfW - dx * dx)));
    g.clearBox(cx + dx, springY, zMin, cx + dx, springY + ah, zMax);
  }
  // Stepped window sill & jambs via wallFrame
  stamp(cx - halfW - 2, y0 - 2, -1, cx + halfW + 2, y0 - 1, 2, trimCol);
  stamp(cx - halfW - 1, y0 - 3, 0, cx + halfW + 1, y0 - 3, 1, jointCol);
  stamp(cx - halfW - 2, y0, -1, cx - halfW - 1, springY, 1, trimCol);
  stamp(cx + halfW + 1, y0, -1, cx + halfW + 2, springY, 1, trimCol);
  // Sculpted masonry arch ring over the lancet head (radius = 5 >= 5)
  archRing(stamp, {
    center: cx,
    spring: springY,
    radius: halfW,
    thickness: 2,
    depth: 3,
    stone: trimCol,
    joint: jointCol,
    key: keyCol,
  });
}

/**
 * Carves a recessed arched crypt lancet window on an X-aligned wall (West/East)
 * and stamps a projecting sill, jamb moldings, and a 6.25cm `archRing` crown.
 */
function carveCryptLancetX(g, stamp, cz, y0, wallX, halfW, straightH, trimCol, jointCol, keyCol, outDir) {
  const xMin = outDir > 0 ? wallX - 6 : wallX - 2;
  const xMax = outDir > 0 ? wallX + 2 : wallX + 6;
  const springY = y0 + straightH;
  g.clearBox(xMin, y0, cz - halfW, xMax, springY, cz + halfW);
  for (let dz = -halfW; dz <= halfW; dz += 1) {
    const ah = Math.floor(Math.sqrt(Math.max(0, halfW * halfW - dz * dz)));
    g.clearBox(xMin, springY, cz + dz, xMax, springY + ah, cz + dz);
  }
  stamp(cz - halfW - 2, y0 - 2, -1, cz + halfW + 2, y0 - 1, 2, trimCol);
  stamp(cz - halfW - 1, y0 - 3, 0, cz + halfW + 1, y0 - 3, 1, jointCol);
  stamp(cz - halfW - 2, y0, -1, cz - halfW - 1, springY, 1, trimCol);
  stamp(cz + halfW + 1, y0, -1, cz + halfW + 2, springY, 1, trimCol);
  archRing(stamp, {
    center: cz,
    spring: springY,
    radius: halfW,
    thickness: 2,
    depth: 3,
    stone: trimCol,
    joint: jointCol,
    key: keyCol,
  });
}

/**
 * Stamps alternating corner quoins, mid-level stringcourse, and corbeled dentil
 * cornice along one exterior wall frame.
 */
function dressWallMasonry(stamp, uStart, uEnd, pal) {
  // Alternating corner quoins from gy = 17..PLATE-5
  for (let y = 17; y <= PLATE - 6; y += 6) {
    const wide = ((y - 17) / 6) % 2 === 0;
    const len = wide ? 6 : 4;
    const col = wide ? pal.sandstonePale : pal.bluestoneMid;
    stamp(uStart, y, 0, uStart + len, Math.min(PLATE - 5, y + 4), 1, col);
    stamp(uEnd - len, y, 0, uEnd, Math.min(PLATE - 5, y + 4), 1, col);
  }
  // Projecting stringcourse belt at Floor 1 terrace line (gy = FLOOR2-2..FLOOR2+1)
  stamp(uStart - 1, FLOOR2 - 2, 1, uEnd + 1, FLOOR2 - 2, 1, pal.bluestoneDark);
  stamp(uStart - 1, FLOOR2 - 1, 1, uEnd + 1, FLOOR2, 2, pal.sandstonePale);
  stamp(uStart - 1, FLOOR2 + 1, 1, uEnd + 1, FLOOR2 + 1, 1, pal.dampMossStone);

  // Stepped corbeled dentil cornice below upper ruin crown (gy = PLATE-5..PLATE)
  stamp(uStart - 1, PLATE - 5, 1, uEnd + 1, PLATE - 5, 1, pal.bluestoneDark);
  for (let u = uStart + 2; u <= uEnd - 3; u += 6) {
    stamp(u, PLATE - 4, 1, u + 2, PLATE - 3, 2, pal.sandstonePale);
  }
  stamp(uStart - 1, PLATE - 2, 1, uEnd + 1, PLATE, 2, pal.sandstonePale);
  stamp(uStart - 1, PLATE, 2, uEnd + 1, PLATE, 2, pal.lichenStone);
}

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });
  const glassPanes = [];

  // Overgrown bluestone, weathered sandstone, damp moss & verdigris-bronze palette (100% paint())
  const pal = {
    bluestoneDark: paint('ashlar', 0x414a4e),
    bluestoneMid: paint('ashlar', 0x5a656a),
    bluestoneTreadAlt: paint('ashlar', 0x4d575c),
    bluestoneSeam: paint('ashlar', 0x353d42),
    dampMossStone: paint('ashlar', 0x4c5f50),
    sandstone: paint('ashlar', 0x9b9282),
    sandstoneWarm: paint('ashlar', 0xa89d8a),
    sandstonePale: paint('ashlar', 0xbdb39f),
    lichenStone: paint('plaster', 0x8f9882),
    mossDark: paint('thatch', 0x3b6636),
    mossBright: paint('thatch', 0x5c8e49),
    mossOlive: paint('thatch', 0x6d8446),
    bronzeVerdigris: paint('metal', 0x4d8272),
    bronzeAntique: paint('metal', 0x768567),
    ironDark: paint('metal', 0x33373f),
    emberGlow: paint('glaze', 0xff9a44),
    waystoneGlow: paint('glaze', 0x7ef2d4),
  };

  // Wall frames for all 4 exterior faces (positive d points strictly outdoors)
  const southWall = wallFrame(g, 'front', D);
  const northWall = wallFrame(g, 'rear', C);
  const westWall = wallFrame(g, 'left', A);
  const eastWall = wallFrame(g, 'right', B);

  // =========================================================================
  // 1. GROUND SLAB (gy = 0) & MONUMENTAL RUIN ENCLOSURE WALLS
  // =========================================================================
  // Flush dark bluestone ground slab strictly at gy = 0
  g.box(A - 3, 0, C - 3, B + 3, 0, D + 11, pal.bluestoneDark);
  g.box(A + 5, 0, C + 5, B - 5, 0, D - 5, pal.bluestoneMid);
  // Subtle paving seam inlays across vestibule floor at gy = 0
  for (let gx = A + 12; gx <= B - 12; gx += 12) {
    g.box(gx, 0, C + 6, gx, 0, D - 6, pal.bluestoneSeam);
  }
  for (let gz = C + 12; gz <= D - 12; gz += 12) {
    g.box(A + 6, 0, gz, B - 6, 0, gz, pal.bluestoneSeam);
  }

  // Monumental stone perimeter walls (6 voxels = 0.375m thick) from gy = 1..PLATE
  g.box(A, 1, C, B, PLATE, C + 5, pal.sandstone);
  g.box(A, 1, D - 5, B, PLATE, D, pal.sandstone);
  g.box(A, 1, C, A + 5, PLATE, D, pal.sandstone);
  g.box(B - 5, 1, C, B, PLATE, D, pal.sandstone);

  // Damp mossy lower retaining dado courses (gy = 1..16) around all 4 exteriors
  southWall(A - 1, 1, 1, B + 1, 16, 2, pal.bluestoneDark);
  southWall(A - 1, 15, 2, B + 1, 16, 2, pal.dampMossStone);
  northWall(A - 1, 1, 1, B + 1, 16, 2, pal.bluestoneDark);
  northWall(A - 1, 15, 2, B + 1, 16, 2, pal.dampMossStone);
  westWall(C - 1, 1, 1, D + 1, 16, 2, pal.bluestoneDark);
  westWall(C - 1, 15, 2, D + 1, 16, 2, pal.dampMossStone);
  eastWall(C - 1, 1, 1, D + 1, 16, 2, pal.bluestoneDark);
  eastWall(C - 1, 15, 2, D + 1, 16, 2, pal.dampMossStone);

  // Dress all 4 exterior walls with quoins, Floor 1 stringcourse & corbeled dentil cornice
  dressWallMasonry(southWall, A, B, pal);
  dressWallMasonry(northWall, A, B, pal);
  dressWallMasonry(westWall, C, D, pal);
  dressWallMasonry(eastWall, C, D, pal);

  // Stepped architectural buttress piers (`steppedPier`) on all four faces
  for (const bx of [A + 4, 61, 131, B - 4]) {
    steppedPier(northWall, {
      center: bx,
      base: 1,
      spring: FLOOR2,
      half: 3,
      stone: pal.bluestoneMid,
      trim: pal.sandstonePale,
    });
    northWall(bx - 2, FLOOR2 + 1, 1, bx + 2, PLATE - 3, 2, pal.sandstoneWarm);
    if (bx === A + 4 || bx === B - 4) {
      steppedPier(southWall, {
        center: bx,
        base: 1,
        spring: FLOOR2,
        half: 3,
        stone: pal.bluestoneMid,
        trim: pal.sandstonePale,
      });
      southWall(bx - 2, FLOOR2 + 1, 1, bx + 2, PLATE - 3, 2, pal.sandstoneWarm);
    }
  }
  for (const bz of [C + 13, MID_Z, D - 13]) {
    steppedPier(westWall, {
      center: bz,
      base: 1,
      spring: FLOOR2,
      half: 3,
      stone: pal.bluestoneMid,
      trim: pal.sandstonePale,
    });
    westWall(bz - 2, FLOOR2 + 1, 1, bz + 2, PLATE - 3, 2, pal.sandstoneWarm);
    steppedPier(eastWall, {
      center: bz,
      base: 1,
      spring: FLOOR2,
      half: 3,
      stone: pal.bluestoneMid,
      trim: pal.sandstonePale,
    });
    eastWall(bz - 2, FLOOR2 + 1, 1, bz + 2, PLATE - 3, 2, pal.sandstoneWarm);
  }

  // Clear Floor 0 sunken crypt vestibule & Floor 1 upper terrace gallery cleanly
  g.clearBox(A + 6, 1, C + 6, B - 6, FLOOR2 - 3, D - 6);
  g.clearBox(A + 6, FLOOR2 + 1, C + 6, B - 6, PLATE - 1, D - 6);

  // Floor 1 upper retaining terrace stone deck at gy = FLOOR2 - 2..FLOOR2 (open air at FLOOR2 + 1)
  g.box(A + 5, FLOOR2 - 2, C + 5, B - 5, FLOOR2, D - 5, pal.bluestoneMid);
  // Subtle damp moss patches along upper terrace perimeter edges
  g.box(A + 6, FLOOR2, C + 6, A + 10, FLOOR2, D - 6, pal.dampMossStone);
  g.box(B - 10, FLOOR2, C + 6, B - 6, FLOOR2, D - 6, pal.dampMossStone);

  // =========================================================================
  // 2. GRAND CENTRAL CONTINUOUS 52-STEP BLUESTONE STAIRCASE (FLOOR 0 -> 1)
  // =========================================================================
  // Carve generous central stairwell opening through upper terrace slab
  g.clearBox(STAIR_X - 2, FLOOR2 - 3, 70, STAIR_X + STAIR_W + 1, FLOOR2 + 3, STAIR_Z_START + 6);

  // Build continuous solid 52-step bluestone crypt staircase ascending South->North
  for (let s = 0; s < STAIR_TREADS; s += 1) {
    const sy = 1 + s; // 1..52 (top tread flush with FLOOR2 = 52)
    const sz = STAIR_Z_START - s * STAIR_RUN; // 123 down to 72
    const treadCol = s % 2 === 0 ? pal.bluestoneMid : pal.bluestoneTreadAlt;
    g.box(STAIR_X, 1, sz, STAIR_X + STAIR_W - 1, sy, sz, treadCol);
    // Subtle mossy stone edges along outer stair risers
    if (s % 5 === 0) {
      g.box(STAIR_X, sy, sz, STAIR_X + 1, sy, sz, pal.dampMossStone);
      g.box(STAIR_X + STAIR_W - 2, sy, sz, STAIR_X + STAIR_W - 1, sy, sz, pal.dampMossStone);
    }
  }
  // Ensure generous unobstructed headroom (>= 2.80m / 45 voxels) along entire ascent
  for (let s = 0; s < STAIR_TREADS; s += 1) {
    const sy = 1 + s;
    const sz = STAIR_Z_START - s * STAIR_RUN;
    g.clearBox(STAIR_X, sy + 1, sz, STAIR_X + STAIR_W - 1, Math.min(PLATE - 2, sy + 46), sz);
  }

  // Carved open-work stone balustrades seated solidly on uncut upper terrace slab (North/South open)
  for (const bx of [STAIR_X - 4, STAIR_X + STAIR_W + 2]) {
    // Base plinth rail & top molded coping rail (gy = FLOOR2+1..FLOOR2+11)
    g.box(bx, FLOOR2 + 1, 72, bx + 1, FLOOR2 + 2, STAIR_Z_START + 8, pal.bluestoneDark);
    g.box(bx, FLOOR2 + 10, 72, bx + 1, FLOOR2 + 11, STAIR_Z_START + 8, pal.sandstonePale);
    // Pierced rhythmic stone balusters between rails
    for (let bz = 74; bz <= STAIR_Z_START + 6; bz += 5) {
      g.box(bx, FLOOR2 + 3, bz, bx + 1, FLOOR2 + 9, bz + 1, pal.sandstoneWarm);
    }
    // Stepped end newel posts at North & South balustrade ends with moss caps
    for (const nz of [72, STAIR_Z_START + 7]) {
      g.box(bx - 1, FLOOR2 + 1, nz - 1, bx + 2, FLOOR2 + 13, nz + 2, pal.sandstonePale);
      g.box(bx, FLOOR2 + 14, nz, bx + 1, FLOOR2 + 14, nz + 1, pal.mossBright);
    }
  }

  // Stepped recessed stairwell mouth apron & weathered stone curbing around opening
  g.box(STAIR_X - 7, FLOOR2 + 1, 69, STAIR_X + STAIR_W + 6, FLOOR2 + 1, 71, pal.bluestoneDark);
  g.box(STAIR_X - 6, FLOOR2 + 2, 69, STAIR_X + STAIR_W + 5, FLOOR2 + 2, 70, pal.sandstonePale);
  // Subtle sunken lip step flanking East/West balustrades on the terrace deck
  g.box(STAIR_X - 6, FLOOR2 + 1, 72, STAIR_X - 5, FLOOR2 + 1, STAIR_Z_START + 8, pal.bluestoneDark);
  g.box(STAIR_X + STAIR_W + 4, FLOOR2 + 1, 72, STAIR_X + STAIR_W + 5, FLOOR2 + 1, STAIR_Z_START + 8, pal.bluestoneDark);
  // Scattered damp moss drifts & fallen ashlar rubble on upper terrace corners (clear of stair & censer)
  const terraceRubble = [
    [A + 8, FLOOR2 + 1, C + 8, A + 14, FLOOR2 + 4, C + 13, pal.sandstoneWarm],
    [A + 10, FLOOR2 + 5, C + 9, A + 13, FLOOR2 + 6, C + 12, pal.mossBright],
    [A + 15, FLOOR2 + 1, C + 8, A + 19, FLOOR2 + 2, C + 11, pal.bluestoneMid],
    [B - 14, FLOOR2 + 1, D - 14, B - 8, FLOOR2 + 4, D - 8, pal.sandstone],
    [B - 12, FLOOR2 + 5, D - 12, B - 9, FLOOR2 + 6, D - 10, pal.mossDark],
    [A + 9, FLOOR2 + 1, D - 16, A + 16, FLOOR2 + 3, D - 9, pal.bluestoneMid],
    [A + 10, FLOOR2 + 4, D - 14, A + 13, FLOOR2 + 5, D - 11, pal.mossOlive],
    [B - 16, FLOOR2 + 1, C + 10, B - 9, FLOOR2 + 3, C + 16, pal.sandstonePale],
    [B - 14, FLOOR2 + 4, C + 12, B - 11, FLOOR2 + 4, C + 15, pal.mossBright],
    // Stepped flat stone pavers edging the moss patches
    [A + 11, FLOOR2 + 1, 90, A + 22, FLOOR2 + 1, 108, pal.mossOlive],
    [B - 22, FLOOR2 + 1, 86, B - 11, FLOOR2 + 1, 104, pal.mossDark],
  ];
  for (const [rx0, ry0, rz0, rx1, ry1, rz1, col] of terraceRubble) {
    g.box(rx0, ry0, rz0, rx1, ry1, rz1, col);
  }

  // =========================================================================
  // 3. SOUTH MEGALITHIC ARCH PORTAL, STEPPED PYLONS & NIGHT-GLOW BRAZIERS
  // =========================================================================
  const doorHalf = Math.floor(DOOR_W / 2); // 19 (gx = 77..115)
  const doorStraight = 29; // 1.8125m straight jambs
  const doorArchR = doorHalf; // 19 -> 29 + 19 = 48 (3.00m clear arch height)
  for (let dx = -doorHalf; dx <= doorHalf; dx += 1) {
    const ah = doorStraight + Math.floor(Math.sqrt(Math.max(0, doorArchR * doorArchR - dx * dx)));
    g.clearBox(MID + dx, 1, D - 7, MID + dx, ah, D + 11);
  }

  // Projecting weathered gatehouse pylons via steppedPier flanking the South portal
  for (const px of [69, 123]) {
    steppedPier(southWall, {
      center: px,
      base: 1,
      spring: 55,
      half: 6,
      stone: pal.sandstone,
      trim: pal.bluestoneDark,
    });
    // Mossy weathered crown cap atop each gatehouse pylon
    southWall(px - 6, 56, 0, px + 6, 58, 7, pal.mossBright);
    southWall(px - 5, 58, 2, px + 5, 59, 6, pal.mossOlive);
    // Verdigris-bronze night-glow fire brazier pedestal on each pylon front
    g.box(px - 3, 14, D + 8, px + 3, 21, D + 11, pal.bronzeVerdigris, 'metal');
    g.box(px - 4, 20, D + 8, px + 4, 21, D + 11, pal.bronzeAntique, 'metal');
    g.box(px - 2, 22, D + 8, px + 2, 24, D + 11, pal.emberGlow, 'emissive_lamp');
  }

  // Sculpted 6.25cm monumental sandstone arch voussoir ring & bronze keystone (`archRing`)
  archRing(southWall, {
    center: MID,
    spring: doorStraight,
    radius: doorArchR,
    thickness: 5,
    depth: 6,
    stone: pal.sandstonePale,
    joint: pal.bluestoneDark,
    key: pal.bronzeVerdigris,
  });

  // Arcane teal-jade waystone crystal accent inlaid inside portal keystone
  g.box(MID - 2, doorStraight + doorArchR + 3, D + 4, MID + 2, doorStraight + doorArchR + 5, D + 6, pal.waystoneGlow, 'emissive_lamp');

  // Dry-carved bluestone seepage drainage trough in SW vestibule (ZERO baked water voxels)
  g.box(38, 1, 138, 64, 8, 154, pal.bluestoneDark);
  g.box(38, 8, 138, 64, 8, 154, pal.dampMossStone);
  g.clearBox(41, 3, 141, 61, 9, 151);

  // =========================================================================
  // 4. WEATHERED RUIN CROWN, BROKEN OBELISK FINIALS & NORTHEAST SENTINEL FLUE
  // =========================================================================
  // Ruined upper terrace parapet coping
  g.box(A - 1, PLATE - 3, C - 1, B + 1, PLATE, C + 5, pal.sandstonePale);
  g.box(A - 1, PLATE - 3, D - 5, B + 1, PLATE, D + 1, pal.sandstonePale);
  g.box(A - 1, PLATE - 3, C - 1, A + 5, PLATE, D + 1, pal.sandstonePale);
  g.box(B - 5, PLATE - 3, C - 1, B + 1, PLATE, D + 1, pal.sandstonePale);

  // Carve asymmetric weathered ruin breaches & stepped parapet notches to break up boxy square crown
  g.clearBox(A + 22, PLATE - 4, C - 2, A + 42, PLATE + 2, C + 6);
  g.clearBox(A + 48, PLATE - 2, C - 2, A + 66, PLATE + 2, C + 6);
  g.clearBox(B - 46, PLATE - 6, C - 2, B - 28, PLATE + 2, C + 6);
  g.clearBox(A + 20, PLATE - 3, D - 6, A + 34, PLATE + 2, D + 2);
  g.clearBox(B - 36, PLATE - 5, D - 6, B - 20, PLATE + 2, D + 2);
  g.clearBox(A - 2, PLATE - 5, C + 28, A + 6, PLATE + 2, C + 48);
  g.clearBox(A - 2, PLATE - 2, D - 44, A + 6, PLATE + 2, D - 26);
  g.clearBox(B - 6, PLATE - 4, C + 22, B + 2, PLATE + 2, C + 40);
  g.clearBox(B - 6, PLATE - 7, D - 52, B + 2, PLATE + 2, D - 34);

  // Broken mossy corner obelisk spires (asymmetric ruin silhouette matching 8.7m peak)
  const obelisks = [
    [A, C, 26, pal.mossBright],
    [B - 10, C, 19, pal.mossDark],
    [A, D - 10, 16, pal.mossBright],
    [B - 10, D - 10, 22, pal.mossDark],
  ];
  for (const [ox, oz, oh, mossCol] of obelisks) {
    g.box(ox, PLATE + 1, oz, ox + 10, PLATE + oh, oz + 10, pal.sandstone);
    g.box(ox + 1, PLATE + 4, oz - 1, ox + 9, PLATE + oh - 3, oz + 11, pal.sandstoneWarm);
    g.box(ox - 1, PLATE + 1, oz - 1, ox + 11, PLATE + 3, oz + 11, pal.sandstonePale);
    // Stepped mossy ruined top
    g.box(ox, PLATE + oh + 1, oz, ox + 10, PLATE + oh + 2, oz + 10, mossCol);
    g.box(ox + 2, PLATE + oh + 3, oz + 2, ox + 8, PLATE + oh + 3, oz + 8, pal.mossOlive);
  }

  // Overgrown moss & lichen cascades along stepped parapet breaches and upper wall crests
  g.box(A + 16, PLATE + 1, D - 3, A + 21, PLATE + 3, D + 1, pal.mossBright);
  g.box(A + 20, PLATE - 4, D - 4, A + 34, PLATE - 3, D + 2, pal.mossDark);
  g.box(A + 34, PLATE + 1, D - 3, A + 44, PLATE + 2, D + 1, pal.mossBright);
  g.box(B - 42, PLATE + 1, D - 3, B - 36, PLATE + 3, D + 1, pal.mossDark);
  g.box(B - 36, PLATE - 6, D - 4, B - 20, PLATE - 5, D + 2, pal.mossBright);
  g.box(B - 20, PLATE + 1, D - 3, B - 16, PLATE + 2, D + 1, pal.mossOlive);
  g.box(A - 1, PLATE - 6, C + 28, A + 4, PLATE - 5, C + 48, pal.mossBright);
  g.box(A - 1, PLATE + 1, 78, A + 3, PLATE + 3, 120, pal.mossOlive);
  g.box(B - 3, PLATE - 5, C + 22, B + 1, PLATE - 4, C + 40, pal.mossDark);
  g.box(B - 3, PLATE - 8, D - 52, B + 1, PLATE - 7, D - 34, pal.mossBright);
  g.box(B - 3, PLATE + 1, 72, B + 1, PLATE + 3, 114, pal.mossDark);
  g.box(A + 22, PLATE - 5, C - 1, A + 42, PLATE - 4, C + 4, pal.mossBright);
  g.box(B - 46, PLATE - 7, C - 1, B - 28, PLATE - 6, C + 4, pal.mossOlive);

  // Grounded exterior ruin rubble blocks flanking outer corners (clear of South portal)
  g.box(A - 3, 1, C - 3, A + 2, 5, C + 1, pal.sandstoneWarm);
  g.box(A - 2, 6, C - 2, A + 1, 7, C, pal.mossBright);
  g.box(B - 2, 1, C - 3, B + 3, 4, C + 2, pal.bluestoneMid);
  g.box(A - 3, 1, D + 2, A + 4, 4, D + 7, pal.sandstone);
  g.box(A - 2, 5, D + 3, A + 2, 6, D + 6, pal.mossDark);
  g.box(B - 4, 1, D + 2, B + 3, 5, D + 7, pal.bluestoneMid);
  g.box(B - 2, 6, D + 3, B + 2, 7, D + 5, pal.mossOlive);

  // Northeast sentinel watch-hearth chimney with continuous hollow vertical through-flue
  g.box(134, 0, C - 6, 150, FLOOR2 + 6, C + 3, pal.bluestoneDark);
  g.box(136, FLOOR2 + 7, C - 5, 148, PLATE + 25, C + 2, pal.bluestoneMid);
  g.box(134, PLATE + 25, C - 6, 150, PLATE + 29, C + 3, pal.sandstonePale);
  g.box(135, PLATE + 29, C - 5, 149, PLATE + 29, C + 2, pal.mossDark);
  g.clearBox(139, 9, C - 3, 145, PLATE + 31, C);

  // Subtle arcane alcove glow lanterns on upper reliquary North wall
  for (const lx of [70, 122]) {
    g.box(lx, FLOOR2 + 19, C + 6, lx + 2, FLOOR2 + 24, C + 8, pal.waystoneGlow, 'emissive_lamp');
    g.box(lx - 1, FLOOR2 + 25, C + 6, lx + 3, FLOOR2 + 26, C + 9, pal.bronzeVerdigris, 'metal');
    g.box(lx - 1, FLOOR2 + 17, C + 6, lx + 3, FLOOR2 + 18, C + 9, pal.bronzeAntique, 'metal');
  }

  // =========================================================================
  // 5. RECESSED ARCHED LEADED CRYPT LANCETS (8 GLASS PANES, ZERO IN PASSAGE)
  // =========================================================================
  const lancetHalfW = 5; // radius = 5 (>= 5 for archRing), clear width ~0.6875m
  const lancetStraightH = 18;
  const lancetBaseY = FLOOR2 + 16;
  const lancetMidY = lancetBaseY + 11;

  for (const wx of [48, 144]) {
    carveCryptLancetZ(
      g, southWall, wx, lancetBaseY, D, lancetHalfW, lancetStraightH,
      pal.sandstonePale, pal.bluestoneDark, pal.bronzeVerdigris, 1
    );
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(wx), toLocalY(lancetMidY), toLocalZ(D - 2)]),
      size: Object.freeze([+(6 * VS).toFixed(4), +(21 * VS).toFixed(4)]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0x7ea8b4,
      opacity: 0.42,
    }));

    carveCryptLancetZ(
      g, northWall, wx, lancetBaseY, C, lancetHalfW, lancetStraightH,
      pal.sandstonePale, pal.bluestoneDark, pal.bronzeVerdigris, -1
    );
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(wx), toLocalY(lancetMidY), toLocalZ(C + 2)]),
      size: Object.freeze([+(6 * VS).toFixed(4), +(21 * VS).toFixed(4)]),
      rotation: Object.freeze([0, +Math.PI.toFixed(5), 0]),
      tint: 0x7ea8b4,
      opacity: 0.42,
    }));
  }

  for (const wz of [61, 134]) {
    carveCryptLancetX(
      g, westWall, wz, lancetBaseY, A, lancetHalfW, lancetStraightH,
      pal.sandstonePale, pal.bluestoneDark, pal.bronzeVerdigris, -1
    );
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(A + 2), toLocalY(lancetMidY), toLocalZ(wz)]),
      size: Object.freeze([+(6 * VS).toFixed(4), +(21 * VS).toFixed(4)]),
      rotation: Object.freeze([0, -(Math.PI * 0.5).toFixed(5), 0]),
      tint: 0x7ea8b4,
      opacity: 0.42,
    }));

    carveCryptLancetX(
      g, eastWall, wz, lancetBaseY, B, lancetHalfW, lancetStraightH,
      pal.sandstonePale, pal.bluestoneDark, pal.bronzeVerdigris, 1
    );
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(B - 2), toLocalY(lancetMidY), toLocalZ(wz)]),
      size: Object.freeze([+(6 * VS).toFixed(4), +(21 * VS).toFixed(4)]),
      rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]),
      tint: 0x7ea8b4,
      opacity: 0.42,
    }));
  }

  // =========================================================================
  // 6. TWO NAMED MOVABLE CHILD SUBMESHES (`WAYSTONE_KEY` & `CENSER_KEY`)
  // =========================================================================
  // Submesh 1: `sunken_waystone_crystal` (rotating bronze & jade waystone atop South portal)
  g.box(WAYSTONE_X - 3, 53, D, WAYSTONE_X + 3, 58, WAYSTONE_Z + 2, pal.bronzeVerdigris, 'metal');
  g.box(WAYSTONE_X - 2, 58, WAYSTONE_Z - 1, WAYSTONE_X + 2, 59, WAYSTONE_Z + 1, pal.bronzeAntique, 'metal');
  // Movable rotating waystone spindle & arcane jade crystal (`WAYSTONE_KEY`)
  g.box(WAYSTONE_X - 1, 59, WAYSTONE_Z - 1, WAYSTONE_X + 1, 61, WAYSTONE_Z + 1, pal.bronzeVerdigris, WAYSTONE_KEY);
  g.box(WAYSTONE_X - 2, 62, WAYSTONE_Z - 2, WAYSTONE_X + 2, 68, WAYSTONE_Z + 2, pal.waystoneGlow, WAYSTONE_KEY);
  g.box(WAYSTONE_X - 1, 69, WAYSTONE_Z - 1, WAYSTONE_X + 1, 71, WAYSTONE_Z + 1, pal.bronzeVerdigris, WAYSTONE_KEY);

  // Submesh 2: `sunken_crypt_censer` (swinging verdigris-bronze funerary censer over 2F reliquary)
  g.box(CENSER_X - 2, CENSER_Y + 6, C + 3, CENSER_X + 2, CENSER_Y + 8, CENSER_Z + 2, pal.ironDark, 'metal');
  // Movable bronze censer chain & glowing bowl (`CENSER_KEY`)
  g.box(CENSER_X, CENSER_Y, CENSER_Z, CENSER_X + 1, CENSER_Y + 6, CENSER_Z + 1, pal.ironDark, CENSER_KEY);
  g.box(CENSER_X - 3, CENSER_Y - 3, CENSER_Z - 3, CENSER_X + 3, CENSER_Y, CENSER_Z + 3, pal.bronzeVerdigris, CENSER_KEY);
  g.box(CENSER_X - 2, CENSER_Y, CENSER_Z - 2, CENSER_X + 2, CENSER_Y + 2, CENSER_Z + 2, pal.emberGlow, CENSER_KEY);

  // =========================================================================
  // 7. PHYSICALLY BRACKETED WEATHERED SANCTUARY BANNERS (4 CLOTH PARTS)
  // =========================================================================
  // South (+Z = D + 5) bronze crossbars on solid upper piers at gx = 69, 123 (clear of lancets)
  for (const bx of [69, 123]) {
    g.box(bx - 6, PLATE - 7, D + 5, bx + 6, PLATE - 5, D + 5, pal.bronzeVerdigris, 'metal');
    g.box(bx - 5, PLATE - 7, D, bx - 4, PLATE - 5, D + 5, pal.bronzeVerdigris, 'metal');
    g.box(bx + 4, PLATE - 7, D, bx + 5, PLATE - 5, D + 5, pal.bronzeVerdigris, 'metal');
  }
  // West (-X = A - 5) & East (+X = B + 5) bronze crossbars on solid central piers at gz = MID_Z
  g.box(A - 5, PLATE - 7, MID_Z - 6, A - 5, PLATE - 5, MID_Z + 6, pal.bronzeVerdigris, 'metal');
  g.box(A - 5, PLATE - 7, MID_Z - 5, A, PLATE - 5, MID_Z - 4, pal.bronzeVerdigris, 'metal');
  g.box(A - 5, PLATE - 7, MID_Z + 4, A, PLATE - 5, MID_Z + 5, pal.bronzeVerdigris, 'metal');

  g.box(B + 5, PLATE - 7, MID_Z - 6, B + 5, PLATE - 5, MID_Z + 6, pal.bronzeVerdigris, 'metal');
  g.box(B, PLATE - 7, MID_Z - 5, B + 5, PLATE - 5, MID_Z - 4, pal.bronzeVerdigris, 'metal');
  g.box(B, PLATE - 7, MID_Z + 4, B + 5, PLATE - 5, MID_Z + 5, pal.bronzeVerdigris, 'metal');

  const clothParts = Object.freeze([
    Object.freeze({
      position: Object.freeze([toLocalX(69), toLocalY(PLATE - 6), toLocalZ(D + 5)]),
      size: Object.freeze([0.75, 1.85]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0x7b2c32,
      pin: 'top',
      amplitude: 0.11,
      phase: 0.3,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(123), toLocalY(PLATE - 6), toLocalZ(D + 5)]),
      size: Object.freeze([0.75, 1.85]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0x3b6e64,
      pin: 'top',
      amplitude: 0.11,
      phase: 1.4,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(A - 5), toLocalY(PLATE - 6), toLocalZ(MID_Z)]),
      size: Object.freeze([0.75, 1.85]),
      rotation: Object.freeze([0, -(Math.PI * 0.5).toFixed(5), 0]),
      tint: 0x7b2c32,
      pin: 'top',
      amplitude: 0.11,
      phase: 2.2,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(B + 5), toLocalY(PLATE - 6), toLocalZ(MID_Z)]),
      size: Object.freeze([0.75, 1.85]),
      rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]),
      tint: 0x3b6e64,
      pin: 'top',
      amplitude: 0.11,
      phase: 3.1,
    }),
  ]);

  ctx.inspectGrid?.(g, 'root');
  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const handle = finish(id, g, effectiveCtx, {
    roughness: 0.86,
    metalness: 0.18,
    groundOffsetY: 0,
    facadePlan,
    interiorMeta,
    glassPanes: Object.freeze(glassPanes),
    clothParts,
    kineticParts,
  });

  // Bind named movable submesh buffers, children, and getObjectByName(node)
  if (handle.object3D && Array.isArray(handle.object3D.buffers)) {
    if (!Array.isArray(handle.object3D.children)) handle.object3D.children = [];
    for (let i = 0; i < handle.object3D.buffers.length; i += 1) {
      const buf = handle.object3D.buffers[i];
      if (buf && (buf.materialKey === WAYSTONE_KEY || buf.materialKey === CENSER_KEY)) {
        buf.name = buf.materialKey;
        let child = handle.object3D.children.find((c) => c?.name === buf.materialKey);
        if (!child) {
          child = { name: buf.materialKey, buffers: [buf], children: [] };
          handle.object3D.children.push(child);
        } else if (!child.geometry && !Array.isArray(child.buffers)) {
          child.buffers = [buf];
        }
      }
    }
    if (typeof handle.object3D.getObjectByName !== 'function') {
      handle.object3D.getObjectByName = function getObjectByName(targetName) {
        if (this.name === targetName) return this;
        for (const ch of (this.children || [])) {
          if (ch?.name === targetName) return ch;
          if (typeof ch?.getObjectByName === 'function') {
            const hit = ch.getObjectByName(targetName);
            if (hit) return hit;
          }
        }
        return null;
      };
    }
  }

  handle.entryId = entryId;
  handle.spec = spec;
  handle.facadePlan = facadePlan;
  handle.interiorMeta = interiorMeta;
  handle.furnishingMeta = furnishingMeta;
  handle.kineticParts = kineticParts;
  handle.atomicSpec = atomicSpec;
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

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0,3.25]);
const _ROOMKIT_STATUS = "ruin";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[9.125,8.75,9.875],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"shell","x":0,"z":0,"hx":3.65,"hz":3.95,"floorY":0,"ceiling":7.4375}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export const fluidContainers = Object.freeze([{"id":"c10_run_sunken_stairwell_mouth_basin","closedShell":true,"initialMass":0,"capacityL":240,"spillRimY":0.75,"allowedKinds":["water"],"ports":[{"id":"c10_run_sunken_stairwell_mouth_basin_open_top","kind":"open_top","localPos":{"x":0,"y":0.75,"z":0},"normal":{"x":0,"y":1,"z":0},"radiusM":0.65}]}]);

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
    if (!Array.isArray(handle.fluidContainers) || !handle.fluidContainers.length) handle.fluidContainers = fluidContainers;
  }
  return handle;
}
export const buildVisual = build;
