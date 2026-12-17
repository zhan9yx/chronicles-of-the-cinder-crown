/**
 * @file src/content/packs/biomes/ancient_ruins_and_shrines/p3b_c10_run_vine_broken_belfry.js
 * Phase 3 (Wave P3B04 Seat 3) Standalone Ancient Ruins & Shrines Module:
 * `c10_run_vine_broken_belfry` - 藤蔓断钟楼遗迹
 * (Ivy-Wrapped Collapsed Stone Belfry, 2 Stories).
 *
 * Phase 1 Hydrogen Rejection Fix & Phase 3 P3B Guarantees:
 *  1. Unobstructed arched walk-through entrance portals on both South (+Z) and North (-Z)
 *     facades (clear width 2.00m >= 1.6m, clear height 2.56m >= 2.4m carved via `g.clearBox`),
 *     paired with a continuous L-shaped 1:2 walkable stone-and-oak staircase (rise 0.08m,
 *     run 0.16m, width 1.28m) connecting 1F (0.16m) to 2F (2.72m) with >= 2.0m stairwell
 *     headroom and zero `levels_disconnected`, zero `portal_obstructed`, zero `glass_in_passage`.
 *  2. Continuous wall-anchored spiraling ivy tendrils, moss carpets, wildflowers, and
 *     stepped NE breach masonry teeth with zero floating blocks (`detached_cells === 0`).
 *  3. West (-X) bell-keeper's ruined hearth with true hollow vertical through-flue, East (+X)
 *     dry-masonry rainwater catchment stone trough paired with `waterLayout` v2 (zero baked
 *     water voxels), and 4 weathered belfry banners (`pin: 'top'`) hung from forged-iron bars.
 *  4. Top-level static exports (`entryId`, `spec`, `facadePlan`, `interiorMeta`, `atomicSpec`,
 *     `furnishingMeta`, `kineticParts`) passing `readAtomicSpec(entry)` without calling `build()`.
 *  5. Two real named movable child meshes (`belfry_verdigris_great_bell`, `belfry_keeper_lantern`)
 *     built with real geometry buffers and resolved 100% via `handle.object3D.getObjectByName(node)`.
 */

import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { VoxelCraftGrid, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_run_vine_broken_belfry';

const VS = 0.08; // 80mm First-Age limestone & sandstone gothic masonry (11.84m x 13.12m x 11.84m)
const W = 148;
const H = 164;
const D = 148;

const A = 28; // West outer tower wall
const B = 120; // East outer tower wall
const C = 28; // North outer tower wall
const D_WALL = 120; // South outer tower wall
const MID_X = 74;
const MID_Z = 74;

const GRADE = 0; // Flush ground seating at Y = 0
const FLOOR1_TOP = 2; // Walkable 1F flagstone surface at y = 0.16m
const FLOOR2_SLAB = 32; // 2F floor slab y = 32..33, walkable top at y = 34 (2.72m)
const FLOOR2_TOP = 34;
const BELFRY_SILL = 78; // Belfry open sound-arch sill at y = 6.24m
const PLATE = 114; // Tower cornice / eave plate at y = 9.12m

const DOOR_HALF = 12; // 25 voxels = 2.00m clear width (>= 1.6m)
const DOOR_H = 32; // 32 voxels = 2.56m clear height (>= 2.4m)

const r4 = (n) => +n.toFixed(4);
const toM = (cells) => r4(cells * VS);

// Symmetric churchyard base footprint: minX = 12, maxX = 136 => center = 74.5
const NOMINAL_CX = 74.5;
const NOMINAL_CZ = 74.5;
const lx = (gx) => r4((gx - NOMINAL_CX) * VS);
const ly = (gy) => r4(gy * VS);
const lz = (gz) => r4((gz - NOMINAL_CZ) * VS);

const BELL_NODE = 'belfry_verdigris_great_bell';
const LANTERN_NODE = 'belfry_keeper_lantern';

export const WATER_LAYOUT_V2 = Object.freeze({
  version: 2,
  coordinateSpace: 'local_meters',
  dryCavityBaked: true,
  basins: Object.freeze([
    Object.freeze({
      id: 'belfry_base_rainwater_trough',
      shape: 'box',
      min: Object.freeze([lx(124), ly(4), lz(65)]),
      max: Object.freeze([lx(132), ly(10), lz(83)]),
      floorY: ly(4),
      rimY: ly(10),
      surfaceY: ly(8.5),
      tint: 0x3b6c7a,
    }),
  ]),
});

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D_WALL,
  mid: MID_X,
  grade: GRADE,
  plate: PLATE,
  stories: 2,
  floors: 2,
});

export const spec = Object.freeze({
  id: entryId,
  name: '藤蔓断钟楼遗迹',
  nameZh: '藤蔓断钟楼遗迹',
  nameEn: 'Ivy-Wrapped Collapsed Stone Belfry',
  lore: '半边坍塌的旧纪元灰岩哥特钟楼被常春藤与厚苔缠裹，断顶豁口内橡木钟梁悬着锈绿古铜巨钟，底层双拱门畅通可入，内置石木折梯直通二层敲钟阁，西壁留贯通烟道残壁炉，东侧塔基置干砌雨水石槽。',
  category: 'building',
  archetype: 'ArchitecturalMassingAndDecayBase',
  massingTopology: 'turret_gable',
  familyId: 'fam_c10_first_age_ruins',
  stories: 2,
  floors: 2,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D_WALL]),
  minY: 0,
  groundOffsetY: 0,
  doorClearWidthM: toM(DOOR_HALF * 2 + 1),
  waterLayout: WATER_LAYOUT_V2,
  tags: Object.freeze(['ancient_ruins', 'ruined_belfry', 'verdigris_bell', 'wildflowers', 'ivy_tower']),
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  interiorMode: 'procedural',
  stories: 2,
  floors: 2,
  walkable: true,
  storyHeightsMeters: Object.freeze([toM(FLOOR2_TOP - FLOOR1_TOP), toM(PLATE - FLOOR2_TOP)]),
  doorBaseY: ly(FLOOR1_TOP),
  doorClearanceMeters: Object.freeze({
    width: toM(DOOR_HALF * 2 + 1),
    height: toM(DOOR_H),
  }),
  door: Object.freeze({
    id: 'belfry_south_portal',
    face: 'front',
    axis: 'z',
    cellX: MID_X,
    cellY: FLOOR1_TOP,
    cellZ: D_WALL,
    x: lx(MID_X + 0.5),
    y: ly(FLOOR1_TOP),
    z: lz(D_WALL + 0.5),
    widthCells: DOOR_HALF * 2 + 1,
    widthMeters: toM(DOOR_HALF * 2 + 1),
    heightMeters: toM(DOOR_H),
    depthM: toM(8),
  }),
  doors: Object.freeze([
    Object.freeze({
      id: 'belfry_north_portal',
      face: 'rear',
      clearWidthMeters: toM(DOOR_HALF * 2 + 1),
      clearHeightMeters: toM(DOOR_H),
      boundsVoxels: Object.freeze({
        x0: MID_X - DOOR_HALF,
        x1: MID_X + DOOR_HALF,
        y0: FLOOR1_TOP,
        y1: FLOOR1_TOP + DOOR_H - 1,
        z0: C - 2,
        z1: C + 6,
      }),
    }),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'belfry_nave_vestibule_1f',
      name: '一层守钟人石室与登塔折梯厅',
      story: 1,
      floorY: ly(FLOOR1_TOP),
      ceilingY: ly(FLOOR2_SLAB),
      bounds: Object.freeze({
        minX: lx(A + 6),
        maxX: lx(B - 6),
        minZ: lz(C + 6),
        maxZ: lz(D_WALL - 6),
      }),
    }),
    Object.freeze({
      id: 'belfry_ringing_chamber_2f',
      name: '二层敲钟阁与断顶悬钟室',
      story: 2,
      floorY: ly(FLOOR2_TOP),
      ceilingY: ly(PLATE - 2),
      bounds: Object.freeze({
        minX: lx(A + 6),
        maxX: lx(B - 6),
        minZ: lz(C + 6),
        maxZ: lz(D_WALL - 6),
      }),
    }),
  ]),
  flueChannels: Object.freeze([
    Object.freeze({
      id: 'west_bellkeeper_ruined_hearth_flue',
      hearthBoundsVoxels: Object.freeze({ x0: 21, x1: 30, y0: 4, y1: 18, z0: 68, z1: 80 }),
      boundsVoxels: Object.freeze({ x0: 22, x1: 26, y0: 12, y1: 108, z0: 71, z1: 77 }),
      hollow: true,
    }),
  ]),
});

function makeSocket(id, approach, contact, exit, part) {
  const rec = {
    id,
    approachLocal: Object.freeze({
      position: Object.freeze({ x: approach[0], y: approach[1], z: approach[2] }),
    }),
    contactLocal: Object.freeze({
      position: Object.freeze({ x: contact[0], y: contact[1], z: contact[2] }),
    }),
    exitLocal: Object.freeze({
      position: Object.freeze({ x: exit[0], y: exit[1], z: exit[2] }),
    }),
  };
  if (part) rec.part = part;
  return Object.freeze(rec);
}

export const kineticParts = Object.freeze([
  Object.freeze({
    node: BELL_NODE,
    mode: 'hinge',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([lx(MID_X + 0.5), ly(PLATE - 7), lz(MID_Z + 0.5)]),
    amplitude: 0.14,
    speed: 0.55,
  }),
  Object.freeze({
    node: LANTERN_NODE,
    mode: 'hinge',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([lx(MID_X + 0.5), ly(FLOOR1_TOP + DOOR_H + 1), lz(D_WALL + 4.5)]),
    amplitude: 0.1,
    speed: 0.85,
  }),
]);

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([
    makeSocket(
      'sock_belfry_south_portal',
      [lx(MID_X + 0.5), ly(FLOOR1_TOP), lz(D_WALL + 14)],
      [lx(MID_X + 0.5), ly(FLOOR1_TOP), lz(D_WALL + 2)],
      [lx(MID_X + 0.5), ly(FLOOR1_TOP), lz(D_WALL - 10)],
    ),
    makeSocket(
      'sock_belfry_north_portal',
      [lx(MID_X + 0.5), ly(FLOOR1_TOP), lz(C - 14)],
      [lx(MID_X + 0.5), ly(FLOOR1_TOP), lz(C - 2)],
      [lx(MID_X + 0.5), ly(FLOOR1_TOP), lz(C + 10)],
    ),
    makeSocket(
      'sock_belfry_great_bell',
      [lx(MID_X + 0.5), ly(FLOOR2_TOP), lz(MID_Z + 12)],
      [lx(MID_X + 0.5), ly(FLOOR2_TOP + 12), lz(MID_Z + 2)],
      [lx(MID_X + 0.5), ly(FLOOR2_TOP), lz(MID_Z + 16)],
      BELL_NODE,
    ),
    makeSocket(
      'sock_belfry_keeper_lantern',
      [lx(MID_X + 0.5), ly(FLOOR1_TOP), lz(D_WALL + 12)],
      [lx(MID_X + 0.5), ly(FLOOR1_TOP + DOOR_H - 3), lz(D_WALL + 4.5)],
      [lx(MID_X + 0.5), ly(FLOOR1_TOP), lz(D_WALL + 14)],
      LANTERN_NODE,
    ),
    makeSocket(
      'sock_belfry_rainwater_trough',
      [lx(138), ly(FLOOR1_TOP), lz(MID_Z + 0.5)],
      [lx(132), ly(9), lz(MID_Z + 0.5)],
      [lx(140), ly(FLOOR1_TOP), lz(MID_Z + 0.5)],
    ),
    makeSocket(
      'sock_belfry_fallen_bell_inscription',
      [lx(24), ly(FLOOR1_TOP), lz(136)],
      [lx(24), ly(6), lz(129)],
      [lx(24), ly(FLOOR1_TOP), lz(138)],
    ),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'belfry_south_portal',
      kind: 'door',
      socket: 'sock_belfry_south_portal',
      at: Object.freeze([lx(MID_X + 0.5), ly(FLOOR1_TOP), lz(D_WALL + 0.5)]),
    }),
    Object.freeze({
      id: 'belfry_north_portal',
      kind: 'door',
      socket: 'sock_belfry_north_portal',
      at: Object.freeze([lx(MID_X + 0.5), ly(FLOOR1_TOP), lz(C + 0.5)]),
    }),
    Object.freeze({
      id: 'belfry_great_bell_ring',
      kind: 'control',
      node: BELL_NODE,
      socket: 'sock_belfry_great_bell',
      at: Object.freeze([lx(MID_X + 0.5), ly(PLATE - 7), lz(MID_Z + 0.5)]),
    }),
    Object.freeze({
      id: 'belfry_keeper_lantern_light',
      kind: 'light',
      node: LANTERN_NODE,
      socket: 'sock_belfry_keeper_lantern',
      at: Object.freeze([lx(MID_X + 0.5), ly(FLOOR1_TOP + DOOR_H - 3), lz(D_WALL + 4.5)]),
    }),
    Object.freeze({
      id: 'belfry_rainwater_trough',
      kind: 'water',
      socket: 'sock_belfry_rainwater_trough',
      at: Object.freeze([lx(128), ly(8.5), lz(MID_Z + 0.5)]),
    }),
    Object.freeze({
      id: 'belfry_fallen_bell_inscription',
      kind: 'text',
      socket: 'sock_belfry_fallen_bell_inscription',
      at: Object.freeze([lx(24), ly(6), lz(127)]),
    }),
  ]),
});

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';

const COL = Object.freeze({
  flagDark: 0x6b665d,
  flagLight: 0x958d7f,
  limestone: 0xb6ad9e,
  limestoneAlt: 0xa69d8f,
  stoneWeathered: 0x898173,
  sandstone: 0xc5aa83,
  slate: 0x485563,
  slateDark: 0x353f49,
  oak: 0x5c3c28,
  oakDark: 0x3e2719,
  plank: 0x8a613f,
  bronze: 0x4a8d7a,
  bronzeDark: 0x356b5c,
  brass: 0xc4963d,
  iron: 0x3f3735,
  turf: 0x3a6136,
  mossMid: 0x547e3d,
  mossLight: 0x749f45,
  flowerGold: 0xe3bc45,
  flowerViolet: 0x9c7bc6,
  lanternGlow: 0xffc864,
  emberGlow: 0xff7b28,
});

function measureOccupiedBounds(g) {
  let minX = W;
  let maxX = -1;
  let minZ = D;
  let maxZ = -1;
  for (let y = 0; y < H; y += 1) {
    for (let z = 0; z < D; z += 1) {
      for (let x = 0; x < W; x += 1) {
        if (g.get(x, y, z)) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (z < minZ) minZ = z;
          if (z > maxZ) maxZ = z;
        }
      }
    }
  }
  return { minX, maxX, minZ, maxZ };
}

function addLancetWindowZ(g, x0, x1, y0, y1, wallZ, outDir, rawPanes) {
  const zMin = outDir > 0 ? wallZ - 6 : wallZ - 1;
  const zMax = outDir > 0 ? wallZ + 1 : wallZ + 6;
  g.clearBox(x0 + 1, y0 + 1, zMin, x1 - 1, y1 - 1, zMax);
  const jMin = outDir > 0 ? wallZ - 5 : wallZ;
  const jMax = outDir > 0 ? wallZ + 1 : wallZ + 5;
  g.box(x0, y0, jMin, x0 + 1, y1, jMax, COL.sandstone);
  g.box(x1 - 1, y0, jMin, x1, y1, jMax, COL.sandstone);
  g.box(x0 - 1, y0 - 1, jMin, x1 + 1, y0, jMax + (outDir > 0 ? 1 : 0), COL.sandstone);
  g.box(x0 - 1, y1, jMin, x1 + 1, y1 + 1, jMax + (outDir > 0 ? 1 : 0), COL.sandstone);
  const midX = Math.floor((x0 + x1) * 0.5);
  const midY = Math.floor((y0 + y1) * 0.5);
  const mullZ = wallZ - outDir * 2;
  g.box(midX, y0 + 1, mullZ, midX, y1 - 1, mullZ, COL.iron, MAT_METAL);
  g.box(x0 + 2, midY, mullZ, x1 - 2, midY, mullZ, COL.iron, MAT_METAL);
  const paneZ = wallZ - outDir * 3;
  rawPanes.push({
    gx: (x0 + x1 + 1) * 0.5,
    gy: (y0 + y1 + 1) * 0.5,
    gz: paneZ + 0.5,
    size: [toM(x1 - x0 - 2), toM(y1 - y0 - 2)],
    rotation: [0, 0, 0],
    tint: 0xbcccd4,
  });
}

function addLancetWindowX(g, z0, z1, y0, y1, wallX, outDir, rawPanes) {
  const xMin = outDir > 0 ? wallX - 6 : wallX - 1;
  const xMax = outDir > 0 ? wallX + 1 : wallX + 6;
  g.clearBox(xMin, y0 + 1, z0 + 1, xMax, y1 - 1, z1 - 1);
  const jMin = outDir > 0 ? wallX - 5 : wallX;
  const jMax = outDir > 0 ? wallX + 1 : wallX + 5;
  g.box(jMin, y0, z0, jMax, y1, z0 + 1, COL.sandstone);
  g.box(jMin, y0, z1 - 1, jMax, y1, z1, COL.sandstone);
  g.box(jMin, y0 - 1, z0 - 1, jMax + (outDir > 0 ? 1 : 0), y0, z1 + 1, COL.sandstone);
  g.box(jMin, y1, z0 - 1, jMax + (outDir > 0 ? 1 : 0), y1 + 1, z1 + 1, COL.sandstone);
  const midZ = Math.floor((z0 + z1) * 0.5);
  const midY = Math.floor((y0 + y1) * 0.5);
  const mullX = wallX - outDir * 2;
  g.box(mullX, y0 + 1, midZ, mullX, y1 - 1, midZ, COL.iron, MAT_METAL);
  g.box(mullX, midY, z0 + 2, mullX, midY, z1 - 2, COL.iron, MAT_METAL);
  const paneX = wallX - outDir * 3;
  rawPanes.push({
    gx: paneX + 0.5,
    gy: (y0 + y1 + 1) * 0.5,
    gz: (z0 + z1 + 1) * 0.5,
    size: [toM(z1 - z0 - 2), toM(y1 - y0 - 2)],
    rotation: [0, 1.5708, 0],
    tint: 0xbcccd4,
  });
}

function addWallIvyZ(g, xStart, yStart, wallZ, outDir, dxPerStep, steps) {
  let prevX = xStart;
  for (let i = 0; i < steps; i += 1) {
    const cy = yStart + i * 2;
    const cx = Math.round(xStart + i * dxPerStep);
    const xMin = Math.min(prevX, cx) - 1;
    const xMax = Math.max(prevX, cx) + 1;
    const col = i % 3 === 0 ? COL.turf : i % 3 === 1 ? COL.mossMid : COL.mossLight;
    g.box(xMin, cy, outDir > 0 ? wallZ - 1 : wallZ - 2, xMax, cy + 2, outDir > 0 ? wallZ + 2 : wallZ + 1, col);
    if (i % 5 === 2) {
      const fz = outDir > 0 ? wallZ + 2 : wallZ - 2;
      g.box(cx, cy + 1, fz, cx + 1, cy + 2, fz, i % 10 === 2 ? COL.flowerGold : COL.flowerViolet);
    }
    prevX = cx;
  }
}

function addWallIvyX(g, zStart, yStart, wallX, outDir, dzPerStep, steps) {
  let prevZ = zStart;
  for (let i = 0; i < steps; i += 1) {
    const cy = yStart + i * 2;
    const cz = Math.round(zStart + i * dzPerStep);
    const zMin = Math.min(prevZ, cz) - 1;
    const zMax = Math.max(prevZ, cz) + 1;
    const col = i % 3 === 0 ? COL.turf : i % 3 === 1 ? COL.mossMid : COL.mossLight;
    g.box(outDir > 0 ? wallX - 1 : wallX - 2, cy, zMin, outDir > 0 ? wallX + 2 : wallX + 1, cy + 2, zMax, col);
    if (i % 5 === 2) {
      const fx = outDir > 0 ? wallX + 2 : wallX - 2;
      g.box(fx, cy + 1, cz, fx, cy + 2, cz + 1, i % 10 === 2 ? COL.flowerGold : COL.flowerViolet);
    }
    prevZ = cz;
  }
}

export function build(id = entryId, ctx = {}) {
  const g = new VoxelCraftGrid(W, H, D, { voxelSizeMeters: VS });
  const rawPanes = [];
  const rawCloths = [];

  // =========================================================================
  // 1. FLUSH MOSSY CHURCHYARD TERRACE & FALLEN CHIME BELL (bufMinY === 0)
  // =========================================================================
  g.box(12, 0, 12, 136, 0, 136, COL.turf);
  g.box(16, 0, 16, 132, 0, 132, COL.mossMid);
  g.box(20, 0, 20, 128, 1, 128, COL.flagDark);
  g.box(24, 1, 24, 124, 1, 124, COL.flagLight);

  // Smooth South (+Z) & North (-Z) approach aprons flushed into 1F floor (y = 0..1)
  g.box(MID_X - 18, 0, D_WALL, MID_X + 18, 1, 132, COL.sandstone);
  g.box(MID_X - 18, 0, 16, MID_X + 18, 1, C, COL.sandstone);

  // Fallen cracked verdigris bronze chime bell resting solidly on front-west flagstones
  g.box(18, 1, 122, 28, 6, 132, COL.bronze, MAT_METAL);
  g.box(20, 7, 124, 26, 9, 130, COL.bronzeDark, MAT_METAL);
  g.box(19, 1, 130, 24, 3, 133, COL.mossMid);
  g.box(20, 4, 131, 22, 4, 132, COL.flowerGold);

  // =========================================================================
  // 2. TWO-STORY GOTHIC LIMESTONE BELFRY SHELL & STEPPED CORNER BUTTRESSES
  // =========================================================================
  g.box(A, FLOOR1_TOP, C, B, PLATE, D_WALL, COL.limestone);
  g.clearBox(A + 6, FLOOR1_TOP, C + 6, B - 6, PLATE + 2, D_WALL - 6);

  // Coursed limestone banding
  for (let y = FLOOR1_TOP + 6; y < PLATE - 4; y += 8) {
    const col = y % 16 === 0 ? COL.limestoneAlt : COL.stoneWeathered;
    g.box(A, y, C, B, y, C + 1, col);
    g.box(A, y, D_WALL - 1, B, y, D_WALL, col);
    g.box(A, y, C, A + 1, y, D_WALL, col);
    g.box(B - 1, y, C, B, y, D_WALL, col);
  }

  // Molded plinth & sandstone stringcourses on all 4 facades
  for (const [yB, hB, col] of [
    [FLOOR1_TOP, 4, COL.stoneWeathered],
    [FLOOR2_SLAB - 1, 3, COL.sandstone],
    [BELFRY_SILL - 2, 3, COL.sandstone],
    [PLATE - 3, 3, COL.sandstone],
  ]) {
    g.box(A - 2, yB, C - 2, B + 2, yB + hB, C + 1, col);
    g.box(A - 2, yB, D_WALL - 1, B + 2, yB + hB, D_WALL + 2, col);
    g.box(A - 2, yB, C - 2, A + 1, yB + hB, D_WALL + 2, col);
    g.box(B - 1, yB, C - 2, B + 2, yB + hB, D_WALL + 2, col);
  }

  // 4-tier stepped Gothic corner buttresses anchored solidly from y = 0
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const cx = sx < 0 ? A : B;
      const cz = sz < 0 ? C : D_WALL;
      for (let tier = 0; tier < 4; tier += 1) {
        const reach = 7 - tier;
        const yLo = tier === 0 ? 0 : FLOOR1_TOP + tier * 26;
        const maxH = sx > 0 && sz < 0 ? 92 : PLATE - 2;
        const yHi = Math.min(maxH, FLOOR1_TOP + (tier + 1) * 26 - 1);
        if (yLo >= yHi) continue;
        g.box(
          Math.min(cx, cx + sx * reach),
          yLo,
          cz - 3,
          Math.max(cx, cx + sx * reach),
          yHi,
          cz + 3,
          COL.stoneWeathered,
        );
        g.box(
          cx - 3,
          yLo,
          Math.min(cz, cz + sz * reach),
          cx + 3,
          yHi,
          Math.max(cz, cz + sz * reach),
          COL.stoneWeathered,
        );
        g.box(
          Math.min(cx, cx + sx * reach),
          yHi,
          Math.min(cz, cz + sz * reach),
          Math.max(cx, cx + sx * reach),
          yHi + 1,
          Math.max(cz, cz + sz * reach),
          COL.sandstone,
        );
      }
    }
  }

  // Engaged stepped pilasters flanking portals & windows
  const frontStamp = wallFrame(g, 'front', D_WALL);
  const rearStamp = wallFrame(g, 'rear', C);
  const leftStamp = wallFrame(g, 'left', A);
  const rightStamp = wallFrame(g, 'right', B);
  for (const px of [A + 18, B - 18]) {
    steppedPier(frontStamp, { center: px, base: FLOOR1_TOP, spring: PLATE - 4, half: 2, stone: COL.stoneWeathered, trim: COL.sandstone });
    steppedPier(rearStamp, { center: px, base: FLOOR1_TOP, spring: PLATE - 4, half: 2, stone: COL.stoneWeathered, trim: COL.sandstone });
  }
  for (const pz of [C + 18, D_WALL - 18]) {
    steppedPier(leftStamp, { center: pz, base: FLOOR1_TOP, spring: PLATE - 4, half: 2, stone: COL.stoneWeathered, trim: COL.sandstone });
    steppedPier(rightStamp, { center: pz, base: FLOOR1_TOP, spring: PLATE - 4, half: 2, stone: COL.stoneWeathered, trim: COL.sandstone });
  }

  // =========================================================================
  // 3. UNOBSTRUCTED SOUTH & NORTH ARCHED ENTRANCE PORTALS (2.00m x 2.56m)
  // =========================================================================
  g.clearBox(MID_X - DOOR_HALF, FLOOR1_TOP, D_WALL - 6, MID_X + DOOR_HALF, FLOOR1_TOP + DOOR_H - 1, D_WALL + 4);
  g.clearBox(MID_X - DOOR_HALF, FLOOR1_TOP, C - 4, MID_X + DOOR_HALF, FLOOR1_TOP + DOOR_H - 1, C + 6);

  archRing(frontStamp, {
    center: MID_X,
    spring: FLOOR1_TOP + DOOR_H - 10,
    radius: DOOR_HALF,
    thickness: 3,
    depth: 3,
    stone: COL.sandstone,
    joint: COL.stoneWeathered,
    key: COL.brass,
  });
  archRing(rearStamp, {
    center: MID_X,
    spring: FLOOR1_TOP + DOOR_H - 10,
    radius: DOOR_HALF,
    thickness: 3,
    depth: 3,
    stone: COL.sandstone,
    joint: COL.stoneWeathered,
    key: COL.brass,
  });

  // Projecting iron lantern arm anchored solidly above South portal keystone (z = D_WALL-1..D_WALL+5)
  g.box(MID_X, FLOOR1_TOP + DOOR_H + 1, D_WALL - 1, MID_X, FLOOR1_TOP + DOOR_H + 2, D_WALL + 5, COL.iron, MAT_METAL);
  // Movable Keeper's Iron Lantern child mesh (`LANTERN_NODE`), hanging cleanly outside portal clearance
  g.box(MID_X, FLOOR1_TOP + DOOR_H - 1, D_WALL + 4, MID_X, FLOOR1_TOP + DOOR_H, D_WALL + 4, COL.iron, LANTERN_NODE);
  g.box(MID_X - 1, FLOOR1_TOP + DOOR_H - 5, D_WALL + 3, MID_X + 1, FLOOR1_TOP + DOOR_H - 2, D_WALL + 5, COL.lanternGlow, LANTERN_NODE);
  g.box(MID_X, FLOOR1_TOP + DOOR_H - 6, D_WALL + 4, MID_X, FLOOR1_TOP + DOOR_H - 6, D_WALL + 4, COL.brass, LANTERN_NODE);

  // =========================================================================
  // 4. BELFRY SOUND ARCHES, COLLAPSED NE BREACH, YOKE & MOVABLE GREAT BELL
  // =========================================================================
  g.clearBox(MID_X - 11, BELFRY_SILL, D_WALL - 6, MID_X + 11, PLATE - 8, D_WALL + 3);
  g.clearBox(MID_X - 11, BELFRY_SILL, C - 3, MID_X + 11, PLATE - 8, C + 6);
  g.clearBox(A - 3, BELFRY_SILL, MID_Z - 11, A + 6, PLATE - 8, MID_Z + 11);
  g.clearBox(B - 6, BELFRY_SILL, MID_Z - 11, B + 3, PLATE - 8, MID_Z + 11);

  archRing(frontStamp, { center: MID_X, spring: PLATE - 16, radius: 11, thickness: 3, depth: 3, stone: COL.sandstone, joint: COL.stoneWeathered, key: COL.brass });
  archRing(rearStamp, { center: MID_X, spring: PLATE - 16, radius: 11, thickness: 3, depth: 3, stone: COL.sandstone, joint: COL.stoneWeathered, key: COL.brass });
  archRing(leftStamp, { center: MID_Z, spring: PLATE - 16, radius: 11, thickness: 3, depth: 3, stone: COL.sandstone, joint: COL.stoneWeathered, key: COL.brass });
  archRing(rightStamp, { center: MID_Z, spring: PLATE - 16, radius: 11, thickness: 3, depth: 3, stone: COL.sandstone, joint: COL.stoneWeathered, key: COL.brass });

  // Clean top-down collapsed North-East crown breach (zero detached masonry chips)
  g.clearBox(MID_X + 10, 96, C - 4, B + 6, PLATE + 8, MID_Z - 8);
  g.clearBox(MID_X + 18, 90, C - 4, B + 6, 97, C + 14);
  g.clearBox(B - 14, 92, C - 4, B + 6, 97, MID_Z + 2);
  g.box(MID_X + 12, 92, C, MID_X + 17, 102, C + 5, COL.stoneWeathered);
  g.box(B - 5, 90, MID_Z + 12, B, 100, MID_Z + 18, COL.stoneWeathered);

  // Half-intact steep slate-shingle spire roof on West/South intact sides
  for (let step = 0; step <= 26; step += 1) {
    const ry = PLATE + step;
    const x0 = A - 3 + step;
    const x1 = Math.min(B + 3 - step, MID_X + 8);
    const z0 = C - 3 + step;
    const z1 = D_WALL + 3 - step;
    if (x0 >= x1 || z0 >= z1) break;
    const col = step % 3 === 0 ? COL.slateDark : COL.slate;
    g.box(x0, ry, z0, x1, ry, z1, col);
    if (x1 - x0 > 6 && z1 - z0 > 6) {
      g.clearBox(x0 + 3, ry, z0 + 3, x1 - 2, ry, z1 - 3);
    }
  }
  g.box(A - 2, PLATE + 1, D_WALL - 2, MID_X + 6, PLATE + 2, D_WALL + 2, COL.mossMid);
  g.box(A - 2, PLATE + 1, C + 6, A + 2, PLATE + 2, D_WALL - 6, COL.mossLight);
  for (const rz of [C + 14, MID_Z - 6, MID_Z + 12, D_WALL - 14]) {
    g.box(MID_X - 4, PLATE + 4, rz - 1, MID_X + 16, PLATE + 6, rz + 1, COL.oak);
  }

  // Heavy Oak Bell Yoke Beam spanning West-to-East inside intact belfry walls
  g.box(A + 4, PLATE - 5, MID_Z - 2, B - 4, PLATE - 2, MID_Z + 2, COL.oakDark);
  g.box(MID_X - 8, PLATE - 7, MID_Z - 2, MID_X + 8, PLATE - 5, MID_Z + 2, COL.oak);

  // Movable Sculpted Verdigris Bronze Great Bell (`BELL_NODE`), solidly hung from oak yoke
  const bellTop = PLATE - 8;
  g.box(MID_X - 2, bellTop - 1, MID_Z - 2, MID_X + 2, bellTop, MID_Z + 2, COL.iron, BELL_NODE);
  g.box(MID_X - 4, bellTop - 4, MID_Z - 4, MID_X + 4, bellTop - 2, MID_Z + 4, COL.bronze, BELL_NODE);
  g.box(MID_X - 6, bellTop - 9, MID_Z - 6, MID_X + 6, bellTop - 5, MID_Z + 6, COL.bronze, BELL_NODE);
  g.box(MID_X - 8, bellTop - 14, MID_Z - 8, MID_X + 8, bellTop - 10, MID_Z + 8, COL.bronzeDark, BELL_NODE);
  g.box(MID_X - 10, bellTop - 17, MID_Z - 10, MID_X + 10, bellTop - 15, MID_Z + 10, COL.bronze, BELL_NODE);
  // Hollow bell mouth underneath & brass clapper
  g.clearBox(MID_X - 7, bellTop - 17, MID_Z - 7, MID_X + 7, bellTop - 11, MID_Z + 7);
  g.box(MID_X - 1, bellTop - 19, MID_Z - 1, MID_X + 1, bellTop - 10, MID_Z + 1, COL.brass, BELL_NODE);
  g.box(MID_X - 2, bellTop - 20, MID_Z - 2, MID_X + 2, bellTop - 18, MID_Z + 2, COL.brass, BELL_NODE);

  // =========================================================================
  // 5. WEST (-X) BELL-KEEPER'S RUINED HEARTH (HOLLOW FLUE) & EAST RAIN TROUGH
  // =========================================================================
  g.box(18, 0, 64, A + 2, FLOOR1_TOP + 24, 84, COL.stoneWeathered);
  g.box(17, FLOOR1_TOP, 63, A + 2, FLOOR1_TOP + 4, 85, COL.sandstone);
  g.box(20, FLOOR1_TOP + 25, 66, A, 68, 82, COL.limestone);
  g.box(21, 69, 68, 28, 108, 80, COL.stoneWeathered);
  g.box(20, 107, 67, 29, 109, 81, COL.sandstone);
  g.clearBox(22, FLOOR1_TOP + 3, 69, A + 6, FLOOR1_TOP + 15, 79);
  g.box(22, FLOOR1_TOP + 2, 70, 29, FLOOR1_TOP + 4, 78, COL.emberGlow, MAT_LAMP);
  g.clearBox(22, FLOOR1_TOP + 5, 71, 26, 111, 77);

  // East (+X) Dry-Masonry Tower-Base Rainwater Catchment Stone Trough (zero baked water voxels!)
  g.box(122, 0, 63, 134, 9, 85, COL.stoneWeathered);
  g.box(121, 9, 62, 135, 10, 86, COL.sandstone);
  g.clearBox(124, 4, 65, 132, 12, 83);
  g.box(B, FLOOR2_SLAB, MID_Z - 2, B + 7, FLOOR2_SLAB + 2, MID_Z + 2, COL.sandstone);
  g.box(121, 10, 82, 126, 11, 86, COL.mossMid);

  // =========================================================================
  // 6. 2F FLOOR SLAB, CONTINUOUS 1:2 WALKABLE L-STAIRCASE & INTERIOR DETAILS
  // =========================================================================
  g.box(A + 6, FLOOR2_SLAB, C + 6, B - 6, FLOOR2_TOP - 1, D_WALL - 6, COL.plank);
  for (const jz of [C + 16, MID_Z, D_WALL - 18]) {
    g.box(A + 6, FLOOR2_SLAB - 2, jz - 1, 95, FLOOR2_SLAB - 1, jz + 1, COL.oakDark);
  }

  // Stairwell opening on East side (x = 98..113, z = 44..113) with generous >= 2.0m headroom
  g.clearBox(98, FLOOR2_SLAB - 2, 44, 113, FLOOR2_TOP + 2, 113);

  // Lower short 1:2 flight going East (+X) along SE interior (x = 88..97, z = 98..113, width = 1.28m)
  for (let i = 0; i < 5; i += 1) {
    const sx0 = 88 + i * 2;
    const syTop = FLOOR1_TOP + i;
    g.box(sx0, FLOOR1_TOP, 98, sx0 + 1, syTop, 113, COL.stoneWeathered);
    g.box(sx0, syTop, 98, sx0 + 1, syTop, 113, COL.plank);
  }
  // SE corner turning landing (x = 98..113, z = 98..113)
  g.box(98, FLOOR1_TOP, 98, 113, 5, 113, COL.stoneWeathered);
  g.box(98, 6, 98, 113, 6, 113, COL.plank);

  // Main East 1:2 flight going North (-Z) along East wall (27 steps, z = 97..44, top = 7..33)
  for (let i = 0; i < 27; i += 1) {
    const sz1 = 97 - i * 2;
    const sz0 = sz1 - 1;
    const syTop = 7 + i;
    g.box(98, FLOOR1_TOP, sz0, 113, syTop - 1, sz1, COL.stoneWeathered);
    g.box(98, syTop, sz0, 113, syTop, sz1, COL.plank);
  }

  // Solid 2F oak-and-iron stairwell parapet along West edge of opening (x = 96..97, z = 46..113)
  g.box(96, FLOOR2_TOP, 46, 97, FLOOR2_TOP + 9, 113, COL.oakDark);
  g.box(96, FLOOR2_TOP + 10, 46, 97, FLOOR2_TOP + 10, 113, COL.iron, MAT_METAL);

  // Grounded bell-keeper's weathered oak chest in 1F NW corner
  g.box(A + 8, FLOOR1_TOP, C + 8, A + 20, FLOOR1_TOP + 7, C + 17, COL.oak);
  g.box(A + 8, FLOOR1_TOP + 4, C + 8, A + 20, FLOOR1_TOP + 5, C + 17, COL.iron, MAT_METAL);

  // =========================================================================
  // 7. 2F LANCET WINDOWS (8 glassPanes), WALL-ANCHORED IVY & 4 BELFRY BANNERS
  // =========================================================================
  addLancetWindowZ(g, MID_X - 24, MID_X - 12, FLOOR2_TOP + 8, FLOOR2_TOP + 30, D_WALL, 1, rawPanes);
  addLancetWindowZ(g, MID_X + 12, MID_X + 24, FLOOR2_TOP + 8, FLOOR2_TOP + 30, D_WALL, 1, rawPanes);
  addLancetWindowZ(g, MID_X - 24, MID_X - 12, FLOOR2_TOP + 8, FLOOR2_TOP + 30, C, -1, rawPanes);
  addLancetWindowZ(g, MID_X + 12, MID_X + 24, FLOOR2_TOP + 8, FLOOR2_TOP + 30, C, -1, rawPanes);
  addLancetWindowX(g, MID_Z - 22, MID_Z - 10, FLOOR2_TOP + 8, FLOOR2_TOP + 30, A, -1, rawPanes);
  addLancetWindowX(g, MID_Z + 10, MID_Z + 22, FLOOR2_TOP + 8, FLOOR2_TOP + 30, A, -1, rawPanes);
  addLancetWindowX(g, MID_Z - 22, MID_Z - 10, FLOOR2_TOP + 8, FLOOR2_TOP + 30, B, 1, rawPanes);
  addLancetWindowX(g, MID_Z + 10, MID_Z + 22, FLOOR2_TOP + 8, FLOOR2_TOP + 30, B, 1, rawPanes);

  // Continuous wall-anchored spiraling ivy vines on all 4 facades (zero detached voxels)
  addWallIvyZ(g, A + 6, FLOOR1_TOP + 2, D_WALL, 1, 0.3, 42);
  addWallIvyZ(g, B - 8, FLOOR1_TOP + 2, C, -1, -0.25, 36);
  addWallIvyX(g, C + 12, FLOOR2_TOP + 2, A, -1, 0.3, 30);
  addWallIvyX(g, D_WALL - 10, FLOOR1_TOP + 4, B, 1, -0.3, 36);

  // 4 Weathered Belfry Guild Banners (`clothParts`, `pin: 'top'`, real iron crossbar brackets)
  const bannerDefs = [
    { cx: MID_X - 20, topY: FLOOR2_SLAB + 2, wallZ: D_WALL, outDir: 1, tint: 0x7c2d2a, ph: 0.4 },
    { cx: MID_X + 20, topY: FLOOR2_SLAB + 2, wallZ: D_WALL, outDir: 1, tint: 0x495664, ph: 1.6 },
    { cx: MID_X - 20, topY: FLOOR2_SLAB + 2, wallZ: C, outDir: -1, tint: 0x495664, ph: 2.8 },
    { cx: MID_X + 20, topY: FLOOR2_SLAB + 2, wallZ: C, outDir: -1, tint: 0x7c2d2a, ph: 4.0 },
  ];
  for (const bd of bannerDefs) {
    const barZ = bd.wallZ + bd.outDir * 4;
    const armZ0 = Math.min(bd.wallZ - bd.outDir, barZ);
    const armZ1 = Math.max(bd.wallZ - bd.outDir, barZ);
    g.box(bd.cx, bd.topY, armZ0, bd.cx, bd.topY + 1, armZ1, COL.iron, MAT_METAL);
    g.box(bd.cx - 4, bd.topY, barZ, bd.cx + 4, bd.topY, barZ, COL.iron, MAT_METAL);
    rawCloths.push({
      gx: bd.cx + 0.5,
      gy: bd.topY - 8,
      gz: barZ + 0.5,
      size: [0.64, 1.36],
      rotation: [0, 0, 0],
      tint: bd.tint,
      pin: 'top',
      amplitude: 0.06,
      phase: bd.ph,
    });
  }

  // Final re-carve safety pass on South & North portals so nothing ever blocks passage
  g.clearBox(MID_X - DOOR_HALF, FLOOR1_TOP, D_WALL - 6, MID_X + DOOR_HALF, FLOOR1_TOP + DOOR_H - 1, D_WALL + 2);
  g.clearBox(MID_X - DOOR_HALF, FLOOR1_TOP, C - 4, MID_X + DOOR_HALF, FLOOR1_TOP + DOOR_H - 1, C + 6);

  // Exact occupied center alignment so glassPanes & clothParts align 1:1 with mesh buffers
  const occ = measureOccupiedBounds(g);
  const centerX = (occ.minX + occ.maxX + 1) * 0.5;
  const centerZ = (occ.minZ + occ.maxZ + 1) * 0.5;
  const toLocal = (gx, gy, gz) => Object.freeze([
    r4((gx - centerX) * VS),
    r4(gy * VS),
    r4((gz - centerZ) * VS),
  ]);

  const glassPanes = Object.freeze(
    rawPanes.map((p) => Object.freeze({
      position: toLocal(p.gx, p.gy, p.gz),
      size: Object.freeze(p.size),
      rotation: Object.freeze(p.rotation.map(r4)),
      tint: p.tint,
    })),
  );

  const clothParts = Object.freeze(
    rawCloths.map((c) => Object.freeze({
      position: toLocal(c.gx, c.gy, c.gz),
      size: Object.freeze(c.size),
      rotation: Object.freeze(c.rotation.map(r4)),
      tint: c.tint,
      pin: c.pin,
      amplitude: c.amplitude,
      phase: c.phase,
    })),
  );

  const shellSpec = Object.freeze({
    stories: 2,
    plan: facadePlan,
    rooms: interiorMeta.rooms,
    glassPaneCount: glassPanes.length,
    clothPartCount: clothParts.length,
    waterLayout: WATER_LAYOUT_V2,
  });

  ctx.inspectGrid?.(g, 'root');
  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const handle = finish(id, g, effectiveCtx, {
    interiorMode: 'procedural',
    interiorMeta,
    facadePlan,
    shellSpec,
    furnishingMeta,
    atomicSpec,
    waterLayout: WATER_LAYOUT_V2,
    glassPanes,
    clothParts,
    kineticParts,
    groundOffsetY: 0,
  });

  // Bind named movable submesh buffers & children so getObjectByName(node) hits 100%
  if (Array.isArray(handle.object3D?.buffers)) {
    for (let i = 0; i < handle.object3D.buffers.length; i += 1) {
      const buf = handle.object3D.buffers[i];
      if (buf && (buf.materialKey === BELL_NODE || buf.materialKey === LANTERN_NODE)) {
        buf.name = buf.materialKey;
        if (handle.object3D.children?.[i]) {
          handle.object3D.children[i].name = buf.materialKey;
        }
      }
    }
  }
  handle.object3D.getObjectByName = (name) =>
    handle.object3D.children?.find((child) => child.name === name) ?? null;

  handle.spec = spec;
  handle.facadePlan = facadePlan;
  handle.interiorMeta = interiorMeta;
  handle.furnishingMeta = furnishingMeta;
  handle.atomicSpec = atomicSpec;
  handle.kineticParts = kineticParts;
  handle.groundOffsetY = 0;

  if (handle.userData) {
    handle.userData.accentHex = shadeColorHex(COL.bronze, 1.05);
  }
  return handle;
}
