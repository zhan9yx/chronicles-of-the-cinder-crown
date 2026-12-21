/**
 * @file src/content/packs/biomes/ancient_ruins_and_shrines/p3b_c10_run_vine_broken_belfry.js
 * Session 2 Unified Variant B (0.0625m + ArchitecturalRelief + paint()) Upgrade:
 * `c10_run_vine_broken_belfry` - 藤蔓断钟楼遗迹
 * (Ivy-Wrapped Collapsed Stone Belfry, 2 Stories).
 *
 * Preserves 100% of original gothic belfry silhouette, collapsed NE crown, 2-story layout,
 * exports (`entryId`, `WATER_LAYOUT_V2`, `facadePlan`, `spec`, `interiorMeta`, `kineticParts`,
 * `furnishingMeta`, `atomicSpec`, `build`), movable child submeshes (`belfry_verdigris_great_bell`,
 * `belfry_keeper_lantern`), glassPanes, clothParts, and unobstructed portals/L-staircase while
 * upgrading voxel resolution to 0.0625m (1/16m) with paint() surface craft and ArchitecturalRelief.
 */

import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { VoxelCraftGrid, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_run_vine_broken_belfry';

const VS = 0.0625; // 62.5mm (1/16m) First-Age limestone & sandstone gothic masonry
const S = 1.28; // Scale factor from 0.08m -> 0.0625m
const sc = (v) => Math.round(v * S);

const W = sc(148); // 189 (11.8125m)
const H = sc(164); // 210 (13.125m)
const D = sc(148); // 189 (11.8125m)

const A = sc(28); // 36 West outer tower wall
const B = sc(120); // 154 East outer tower wall
const C = sc(28); // 36 North outer tower wall
const D_WALL = sc(120); // 154 South outer tower wall
const MID_X = sc(74); // 95
const MID_Z = sc(74); // 95

const GRADE = 0; // Flush ground seating at Y = 0
const FLOOR1_TOP = 3; // Walkable 1F flagstone surface at y = 0.1875m
const FLOOR2_SLAB = sc(32); // 41 -> 2F floor slab y = 41..43, walkable top at y = 44 (2.75m)
const FLOOR2_TOP = FLOOR2_SLAB + 3; // 44
const BELFRY_SILL = sc(78); // 100 -> 6.25m belfry open sound-arch sill
const PLATE = sc(114); // 146 -> 9.125m tower cornice / eave plate

const DOOR_HALF = sc(12); // 15 -> 31 voxels = 1.9375m clear width (>= 1.6m)
const DOOR_H = sc(32); // 41 -> 2.5625m clear height (>= 2.4m)

const r4 = (n) => +n.toFixed(4);
const toM = (cells) => r4(cells * VS);

// Symmetric churchyard base footprint: minX = 15, maxX = 174 => center = 95.0
const NOMINAL_CX = 95.0;
const NOMINAL_CZ = 95.0;
const lx = (gx) => r4((gx - NOMINAL_CX) * VS);
const ly = (gy) => r4(gy * VS);
const lz = (gz) => r4((gz - NOMINAL_CZ) * VS);

const BELL_NODE = 'belfry_verdigris_great_bell';
const LANTERN_NODE = 'belfry_keeper_lantern';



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
    depthM: toM(10),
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
        z0: C - 3,
        z1: C + 8,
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
        minX: lx(A + 8),
        maxX: lx(B - 8),
        minZ: lz(C + 8),
        maxZ: lz(D_WALL - 8),
      }),
    }),
    Object.freeze({
      id: 'belfry_ringing_chamber_2f',
      name: '二层敲钟阁与断顶悬钟室',
      story: 2,
      floorY: ly(FLOOR2_TOP),
      ceilingY: ly(PLATE - 3),
      bounds: Object.freeze({
        minX: lx(A + 8),
        maxX: lx(B - 8),
        minZ: lz(C + 8),
        maxZ: lz(D_WALL - 8),
      }),
    }),
  ]),
  flueChannels: Object.freeze([
    Object.freeze({
      id: 'west_bellkeeper_ruined_hearth_flue',
      hearthBoundsVoxels: Object.freeze({ x0: sc(21), x1: sc(30), y0: sc(4), y1: sc(18), z0: sc(68), z1: sc(80) }),
      boundsVoxels: Object.freeze({ x0: sc(22), x1: sc(26), y0: sc(12), y1: sc(108), z0: sc(71), z1: sc(77) }),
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
    pivot: Object.freeze([lx(MID_X + 0.5), ly(PLATE - 9), lz(MID_Z + 0.5)]),
    amplitude: 0.14,
    speed: 0.55,
  }),
  Object.freeze({
    node: LANTERN_NODE,
    mode: 'hinge',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([lx(MID_X + 0.5), ly(FLOOR1_TOP + DOOR_H + 1), lz(D_WALL + 6)]),
    amplitude: 0.1,
    speed: 0.85,
  }),
]);

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([
    makeSocket(
      'sock_belfry_south_portal',
      [lx(MID_X + 0.5), ly(FLOOR1_TOP), lz(D_WALL + sc(14))],
      [lx(MID_X + 0.5), ly(FLOOR1_TOP), lz(D_WALL + sc(2))],
      [lx(MID_X + 0.5), ly(FLOOR1_TOP), lz(D_WALL - sc(10))],
    ),
    makeSocket(
      'sock_belfry_north_portal',
      [lx(MID_X + 0.5), ly(FLOOR1_TOP), lz(C - sc(14))],
      [lx(MID_X + 0.5), ly(FLOOR1_TOP), lz(C - sc(2))],
      [lx(MID_X + 0.5), ly(FLOOR1_TOP), lz(C + sc(10))],
    ),
    makeSocket(
      'sock_belfry_great_bell',
      [lx(MID_X + 0.5), ly(FLOOR2_TOP), lz(MID_Z + sc(12))],
      [lx(MID_X + 0.5), ly(FLOOR2_TOP + sc(12)), lz(MID_Z + sc(2))],
      [lx(MID_X + 0.5), ly(FLOOR2_TOP), lz(MID_Z + sc(16))],
      BELL_NODE,
    ),
    makeSocket(
      'sock_belfry_keeper_lantern',
      [lx(MID_X + 0.5), ly(FLOOR1_TOP), lz(D_WALL + sc(12))],
      [lx(MID_X + 0.5), ly(FLOOR1_TOP + DOOR_H - 4), lz(D_WALL + 6)],
      [lx(MID_X + 0.5), ly(FLOOR1_TOP), lz(D_WALL + sc(14))],
      LANTERN_NODE,
    ),
    makeSocket(
      'sock_belfry_rainwater_trough',
      [lx(sc(138)), ly(FLOOR1_TOP), lz(MID_Z + 0.5)],
      [lx(sc(132)), ly(sc(9)), lz(MID_Z + 0.5)],
      [lx(sc(140)), ly(FLOOR1_TOP), lz(MID_Z + 0.5)],
    ),
    makeSocket(
      'sock_belfry_fallen_bell_inscription',
      [lx(sc(24)), ly(FLOOR1_TOP), lz(sc(136))],
      [lx(sc(24)), ly(sc(6)), lz(sc(129))],
      [lx(sc(24)), ly(FLOOR1_TOP), lz(sc(138))],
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
      at: Object.freeze([lx(MID_X + 0.5), ly(PLATE - 9), lz(MID_Z + 0.5)]),
    }),
    Object.freeze({
      id: 'belfry_keeper_lantern_light',
      kind: 'light',
      node: LANTERN_NODE,
      socket: 'sock_belfry_keeper_lantern',
      at: Object.freeze([lx(MID_X + 0.5), ly(FLOOR1_TOP + DOOR_H - 4), lz(D_WALL + 6)]),
    }),
    Object.freeze({
      id: 'belfry_rainwater_trough',
      kind: 'water',
      socket: 'sock_belfry_rainwater_trough',
      at: Object.freeze([lx(sc(128)), ly(sc(8.5)), lz(MID_Z + 0.5)]),
    }),
    Object.freeze({
      id: 'belfry_fallen_bell_inscription',
      kind: 'text',
      socket: 'sock_belfry_fallen_bell_inscription',
      at: Object.freeze([lx(sc(24)), ly(sc(6)), lz(sc(127))]),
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
  stoneDamp: 0x6c685e,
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

function addLancetWindowZ(g, x0, x1, y0, y1, wallZ, outDir, rawPanes, M) {
  const zMin = outDir > 0 ? wallZ - 8 : wallZ - 2;
  const zMax = outDir > 0 ? wallZ + 2 : wallZ + 8;
  g.clearBox(x0 + 2, y0 + 2, zMin, x1 - 2, y1 - 2, zMax);
  const jMin = outDir > 0 ? wallZ - 7 : wallZ;
  const jMax = outDir > 0 ? wallZ + 2 : wallZ + 7;
  g.box(x0, y0, jMin, x0 + 1, y1, jMax, M.sandstone);
  g.box(x1 - 1, y0, jMin, x1, y1, jMax, M.sandstone);
  g.box(x0 - 1, y0 - 2, jMin, x1 + 1, y0 + 1, jMax + (outDir > 0 ? 1 : 0), M.sandstone);
  g.box(x0 - 1, y1 - 1, jMin, x1 + 1, y1 + 1, jMax + (outDir > 0 ? 1 : 0), M.sandstone);
  const midX = Math.floor((x0 + x1) * 0.5);
  const midY = Math.floor((y0 + y1) * 0.5);
  const mullZ = wallZ - outDir * 3;
  g.box(midX, y0 + 2, mullZ, midX, y1 - 2, mullZ, M.iron, MAT_METAL);
  g.box(x0 + 2, midY, mullZ, x1 - 2, midY, mullZ, M.iron, MAT_METAL);
  const paneZ = wallZ - outDir * 4;
  rawPanes.push({
    gx: (x0 + x1 + 1) * 0.5,
    gy: (y0 + y1 + 1) * 0.5,
    gz: paneZ + 0.5,
    size: [toM(x1 - x0 - 4), toM(y1 - y0 - 4)],
    rotation: [0, 0, 0],
    tint: 0xbcccd4,
  });
}

function addLancetWindowX(g, z0, z1, y0, y1, wallX, outDir, rawPanes, M) {
  const xMin = outDir > 0 ? wallX - 8 : wallX - 2;
  const xMax = outDir > 0 ? wallX + 2 : wallX + 8;
  g.clearBox(xMin, y0 + 2, z0 + 2, xMax, y1 - 2, z1 - 2);
  const jMin = outDir > 0 ? wallX - 7 : wallX;
  const jMax = outDir > 0 ? wallX + 2 : wallX + 7;
  g.box(jMin, y0, z0, jMax, y1, z0 + 1, M.sandstone);
  g.box(jMin, y0, z1 - 1, jMax, y1, z1, M.sandstone);
  g.box(jMin, y0 - 2, z0 - 1, jMax + (outDir > 0 ? 1 : 0), y0 + 1, z1 + 1, M.sandstone);
  g.box(jMin, y1 - 1, z0 - 1, jMax + (outDir > 0 ? 1 : 0), y1 + 1, z1 + 1, M.sandstone);
  const midZ = Math.floor((z0 + z1) * 0.5);
  const midY = Math.floor((y0 + y1) * 0.5);
  const mullX = wallX - outDir * 3;
  g.box(mullX, y0 + 2, midZ, mullX, y1 - 2, midZ, M.iron, MAT_METAL);
  g.box(mullX, midY, z0 + 2, mullX, midY, z1 - 2, M.iron, MAT_METAL);
  const paneX = wallX - outDir * 4;
  rawPanes.push({
    gx: paneX + 0.5,
    gy: (y0 + y1 + 1) * 0.5,
    gz: (z0 + z1 + 1) * 0.5,
    size: [toM(z1 - z0 - 4), toM(y1 - y0 - 4)],
    rotation: [0, 1.5708, 0],
    tint: 0xbcccd4,
  });
}

function addWallIvyZ(g, xStart, yStart, wallZ, outDir, dxPerStep, steps, M) {
  let prevX = xStart;
  for (let i = 0; i < steps; i += 1) {
    const cy = yStart + i * 2;
    const cx = Math.round(xStart + i * dxPerStep);
    const xMin = Math.min(prevX, cx) - 1;
    const xMax = Math.max(prevX, cx) + 1;
    const col = i % 3 === 0 ? M.turf : i % 3 === 1 ? M.mossMid : M.mossLight;
    g.box(xMin, cy, outDir > 0 ? wallZ - 1 : wallZ - 3, xMax, cy + 2, outDir > 0 ? wallZ + 3 : wallZ + 1, col);
    if (i % 5 === 2) {
      const fz = outDir > 0 ? wallZ + 3 : wallZ - 3;
      g.box(cx, cy + 1, fz, cx + 1, cy + 2, fz, i % 10 === 2 ? M.flowerGold : M.flowerViolet);
    }
    prevX = cx;
  }
}

function addWallIvyX(g, zStart, yStart, wallX, outDir, dzPerStep, steps, M) {
  let prevZ = zStart;
  for (let i = 0; i < steps; i += 1) {
    const cy = yStart + i * 2;
    const cz = Math.round(zStart + i * dzPerStep);
    const zMin = Math.min(prevZ, cz) - 1;
    const zMax = Math.max(prevZ, cz) + 1;
    const col = i % 3 === 0 ? M.turf : i % 3 === 1 ? M.mossMid : M.mossLight;
    g.box(outDir > 0 ? wallX - 1 : wallX - 3, cy, zMin, outDir > 0 ? wallX + 3 : wallX + 1, cy + 2, zMax, col);
    if (i % 5 === 2) {
      const fx = outDir > 0 ? wallX + 3 : wallX - 3;
      g.box(fx, cy + 1, cz, fx, cy + 2, cz + 1, i % 10 === 2 ? M.flowerGold : M.flowerViolet);
    }
    prevZ = cz;
  }
}


// Blueprint 402B: pure-data dry closed-shell fluid container sidecar
export const fluidContainers = Object.freeze([{"id": "p3b_c10_run_vine_broken_belfry_basin", "closedShell": true, "initialMass": 0, "capacityL": 220, "spillRimY": 0.875, "allowedKinds": ["water"], "ports": [{"id": "p3b_c10_run_vine_broken_belfry_basin_open_top", "kind": "open_top", "localPos": {"x": 0, "y": 0.875, "z": 0}, "normal": {"x": 0, "y": 1, "z": 0}, "radiusM": 0.45}]}]);

function _buildDryRaw(id = entryId, ctx = {}) {
  const g = new VoxelCraftGrid(W, H, D, { voxelSizeMeters: VS });
  const rawPanes = [];
  const rawCloths = [];

  // Rich paint() surface craft palette (zero large flat-color regions)
  const M = {
    flagDark: paint('ashlar', COL.flagDark),
    flagLight: paint('ashlar', COL.flagLight),
    limestone: paint('ashlar', COL.limestone),
    limestoneAlt: paint('ashlar', COL.limestoneAlt),
    stoneWeathered: paint('ashlar', COL.stoneWeathered),
    stoneDamp: paint('ashlar', COL.stoneDamp),
    sandstone: paint('ashlar', COL.sandstone),
    slate: paint('tile', COL.slate),
    slateDark: paint('tile', COL.slateDark),
    oak: paint('timber', COL.oak),
    oakDark: paint('endgrain', COL.oakDark),
    plank: paint('timber', COL.plank),
    bronze: paint('metal', COL.bronze),
    bronzeDark: paint('metal', COL.bronzeDark),
    brass: paint('metal', COL.brass),
    iron: paint('metal', COL.iron),
    turf: paint('fur', COL.turf),
    mossMid: paint('fur', COL.mossMid),
    mossLight: paint('thatch', COL.mossLight),
    flowerGold: paint('plaster', COL.flowerGold),
    flowerViolet: paint('plaster', COL.flowerViolet),
  };

  // =========================================================================
  // 1. FLUSH MOSSY CHURCHYARD TERRACE & FALLEN CHIME BELL (bufMinY === 0)
  // =========================================================================
  g.box(15, 0, 15, 174, 0, 174, M.turf);
  g.box(20, 0, 20, 169, 0, 169, M.mossMid);
  g.box(26, 0, 26, 164, 2, 164, M.flagDark);
  g.box(31, 1, 31, 159, 2, 159, M.flagLight);

  // Smooth South (+Z) & North (-Z) approach aprons flushed into 1F floor (y = 0..2)
  g.box(MID_X - 23, 0, D_WALL, MID_X + 23, 2, 169, M.sandstone);
  g.box(MID_X - 23, 0, 20, MID_X + 23, 2, C, M.sandstone);

  // Fallen cracked verdigris bronze chime bell resting solidly on front-west flagstones
  g.box(23, 2, 156, 36, 8, 169, M.bronze, MAT_METAL);
  g.box(26, 9, 159, 33, 12, 166, M.bronzeDark, MAT_METAL);
  g.box(24, 2, 166, 31, 4, 170, M.mossMid);
  g.box(26, 5, 168, 28, 6, 169, M.flowerGold);

  // =========================================================================
  // 2. TWO-STORY GOTHIC LIMESTONE BELFRY SHELL & STEPPED CORNER BUTTRESSES
  // =========================================================================
  g.box(A, FLOOR1_TOP, C, B, PLATE, D_WALL, M.limestone);
  g.clearBox(A + 8, FLOOR1_TOP, C + 8, B - 8, PLATE + 3, D_WALL - 8);

  // Coursed limestone banding & damp base skirt
  g.box(A, FLOOR1_TOP, C, B, FLOOR1_TOP + 8, C + 1, M.stoneDamp);
  g.box(A, FLOOR1_TOP, D_WALL - 1, B, FLOOR1_TOP + 8, D_WALL, M.stoneDamp);
  g.box(A, FLOOR1_TOP, C, A + 1, FLOOR1_TOP + 8, D_WALL, M.stoneDamp);
  g.box(B - 1, FLOOR1_TOP, C, B, FLOOR1_TOP + 8, D_WALL, M.stoneDamp);
  for (let y = FLOOR1_TOP + 10; y < PLATE - 5; y += 10) {
    const col = y % 20 === 3 ? M.limestoneAlt : M.stoneWeathered;
    g.box(A, y, C, B, y + 1, C + 1, col);
    g.box(A, y, D_WALL - 1, B, y + 1, D_WALL, col);
    g.box(A, y, C, A + 1, y + 1, D_WALL, col);
    g.box(B - 1, y, C, B, y + 1, D_WALL, col);
  }

  // Molded plinth & sandstone stringcourses on all 4 facades
  for (const [yB, hB, col] of [
    [FLOOR1_TOP, 5, M.stoneWeathered],
    [FLOOR2_SLAB - 1, 4, M.sandstone],
    [BELFRY_SILL - 3, 4, M.sandstone],
    [PLATE - 4, 4, M.sandstone],
  ]) {
    g.box(A - 3, yB, C - 3, B + 3, yB + hB, C + 1, col);
    g.box(A - 3, yB, D_WALL - 1, B + 3, yB + hB, D_WALL + 3, col);
    g.box(A - 3, yB, C - 3, A + 1, yB + hB, D_WALL + 3, col);
    g.box(B - 1, yB, C - 3, B + 3, yB + hB, D_WALL + 3, col);
  }

  // 4-tier stepped Gothic corner buttresses anchored solidly from y = 0
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const cx = sx < 0 ? A : B;
      const cz = sz < 0 ? C : D_WALL;
      for (let tier = 0; tier < 4; tier += 1) {
        const reach = 9 - tier;
        const yLo = tier === 0 ? 0 : FLOOR1_TOP + tier * 33;
        const maxH = sx > 0 && sz < 0 ? 118 : PLATE - 2;
        const yHi = Math.min(maxH, FLOOR1_TOP + (tier + 1) * 33 - 1);
        if (yLo >= yHi) continue;
        g.box(
          Math.min(cx, cx + sx * reach),
          yLo,
          cz - 4,
          Math.max(cx, cx + sx * reach),
          yHi,
          cz + 4,
          M.stoneWeathered,
        );
        g.box(
          cx - 4,
          yLo,
          Math.min(cz, cz + sz * reach),
          cx + 4,
          yHi,
          Math.max(cz, cz + sz * reach),
          M.stoneWeathered,
        );
        g.box(
          Math.min(cx, cx + sx * reach),
          yHi,
          Math.min(cz, cz + sz * reach),
          Math.max(cx, cx + sx * reach),
          yHi + 2,
          Math.max(cz, cz + sz * reach),
          M.sandstone,
        );
      }
    }
  }

  // Engaged stepped pilasters flanking portals & windows (ArchitecturalRelief)
  const frontStamp = wallFrame(g, 'front', D_WALL);
  const rearStamp = wallFrame(g, 'rear', C);
  const leftStamp = wallFrame(g, 'left', A);
  const rightStamp = wallFrame(g, 'right', B);
  for (const px of [A + 23, B - 23]) {
    steppedPier(frontStamp, { center: px, base: FLOOR1_TOP, spring: PLATE - 5, half: 3, stone: M.stoneWeathered, trim: M.sandstone });
    steppedPier(rearStamp, { center: px, base: FLOOR1_TOP, spring: PLATE - 5, half: 3, stone: M.stoneWeathered, trim: M.sandstone });
  }
  for (const pz of [C + 23, D_WALL - 23]) {
    steppedPier(leftStamp, { center: pz, base: FLOOR1_TOP, spring: PLATE - 5, half: 3, stone: M.stoneWeathered, trim: M.sandstone });
    steppedPier(rightStamp, { center: pz, base: FLOOR1_TOP, spring: PLATE - 5, half: 3, stone: M.stoneWeathered, trim: M.sandstone });
  }

  // =========================================================================
  // 3. UNOBSTRUCTED SOUTH & NORTH ARCHED ENTRANCE PORTALS (1.9375m x 2.5625m)
  // =========================================================================
  g.clearBox(MID_X - DOOR_HALF, FLOOR1_TOP, D_WALL - 8, MID_X + DOOR_HALF, FLOOR1_TOP + DOOR_H - 1, D_WALL + 5);
  g.clearBox(MID_X - DOOR_HALF, FLOOR1_TOP, C - 5, MID_X + DOOR_HALF, FLOOR1_TOP + DOOR_H - 1, C + 8);

  archRing(frontStamp, {
    center: MID_X,
    spring: FLOOR1_TOP + DOOR_H - 13,
    radius: DOOR_HALF,
    thickness: 4,
    depth: 4,
    stone: M.sandstone,
    joint: M.stoneWeathered,
    key: M.brass,
  });
  archRing(rearStamp, {
    center: MID_X,
    spring: FLOOR1_TOP + DOOR_H - 13,
    radius: DOOR_HALF,
    thickness: 4,
    depth: 4,
    stone: M.sandstone,
    joint: M.stoneWeathered,
    key: M.brass,
  });

  // Projecting iron lantern arm anchored solidly above South portal keystone
  g.box(MID_X - 1, FLOOR1_TOP + DOOR_H + 1, D_WALL - 1, MID_X + 1, FLOOR1_TOP + DOOR_H + 2, D_WALL + 7, M.iron, MAT_METAL);
  // Movable Keeper's Iron Lantern child mesh (`LANTERN_NODE`), hanging cleanly outside portal clearance
  g.box(MID_X, FLOOR1_TOP + DOOR_H - 1, D_WALL + 6, MID_X, FLOOR1_TOP + DOOR_H, D_WALL + 6, M.iron, LANTERN_NODE);
  g.box(MID_X - 2, FLOOR1_TOP + DOOR_H - 6, D_WALL + 4, MID_X + 2, FLOOR1_TOP + DOOR_H - 2, D_WALL + 8, COL.lanternGlow, LANTERN_NODE);
  g.box(MID_X - 1, FLOOR1_TOP + DOOR_H - 7, D_WALL + 5, MID_X + 1, FLOOR1_TOP + DOOR_H - 7, D_WALL + 7, M.brass, LANTERN_NODE);

  // =========================================================================
  // 4. BELFRY SOUND ARCHES, COLLAPSED NE BREACH, YOKE & MOVABLE GREAT BELL
  // =========================================================================
  g.clearBox(MID_X - 14, BELFRY_SILL, D_WALL - 8, MID_X + 14, PLATE - 10, D_WALL + 4);
  g.clearBox(MID_X - 14, BELFRY_SILL, C - 4, MID_X + 14, PLATE - 10, C + 8);
  g.clearBox(A - 4, BELFRY_SILL, MID_Z - 14, A + 8, PLATE - 10, MID_Z + 14);
  g.clearBox(B - 8, BELFRY_SILL, MID_Z - 14, B + 4, PLATE - 10, MID_Z + 14);

  archRing(frontStamp, { center: MID_X, spring: PLATE - 20, radius: 14, thickness: 4, depth: 4, stone: M.sandstone, joint: M.stoneWeathered, key: M.brass });
  archRing(rearStamp, { center: MID_X, spring: PLATE - 20, radius: 14, thickness: 4, depth: 4, stone: M.sandstone, joint: M.stoneWeathered, key: M.brass });
  archRing(leftStamp, { center: MID_Z, spring: PLATE - 20, radius: 14, thickness: 4, depth: 4, stone: M.sandstone, joint: M.stoneWeathered, key: M.brass });
  archRing(rightStamp, { center: MID_Z, spring: PLATE - 20, radius: 14, thickness: 4, depth: 4, stone: M.sandstone, joint: M.stoneWeathered, key: M.brass });

  // Clean top-down collapsed North-East crown breach (zero detached masonry chips)
  g.clearBox(MID_X + 13, 123, C - 5, B + 8, PLATE + 10, MID_Z - 10);
  g.clearBox(MID_X + 23, 115, C - 5, B + 8, 124, C + 18);
  g.clearBox(B - 18, 118, C - 5, B + 8, 124, MID_Z + 3);
  g.box(MID_X + 15, 118, C, MID_X + 22, 131, C + 6, M.stoneWeathered);
  g.box(B - 6, 115, MID_Z + 15, B, 128, MID_Z + 23, M.stoneWeathered);

  // Half-intact steep slate-shingle spire roof with corbelled eaves & rafters
  for (let step = 0; step <= 33; step += 1) {
    const ry = PLATE + step;
    const x0 = A - 4 + step;
    const x1 = Math.min(B + 4 - step, MID_X + 10);
    const z0 = C - 4 + step;
    const z1 = D_WALL + 4 - step;
    if (x0 >= x1 || z0 >= z1) break;
    const col = step % 3 === 0 ? M.slateDark : M.slate;
    g.box(x0, ry, z0, x1, ry, z1, col);
    if (x1 - x0 > 8 && z1 - z0 > 8) {
      g.clearBox(x0 + 4, ry, z0 + 4, x1 - 3, ry, z1 - 4);
    }
  }
  g.box(A - 3, PLATE + 1, D_WALL - 3, MID_X + 8, PLATE + 3, D_WALL + 3, M.mossMid);
  g.box(A - 3, PLATE + 1, C + 8, A + 3, PLATE + 3, D_WALL - 8, M.mossLight);
  for (const rz of [C + 18, MID_Z - 8, MID_Z + 15, D_WALL - 18]) {
    g.box(MID_X - 5, PLATE + 5, rz - 1, MID_X + 20, PLATE + 8, rz + 1, M.oak);
  }

  // Heavy Oak Bell Yoke Beam spanning West-to-East inside intact belfry walls
  g.box(A + 5, PLATE - 6, MID_Z - 3, B - 5, PLATE - 3, MID_Z + 3, M.oakDark);
  g.box(MID_X - 10, PLATE - 9, MID_Z - 3, MID_X + 10, PLATE - 6, MID_Z + 3, M.oak);

  // Movable Sculpted Verdigris Bronze Great Bell (`BELL_NODE`), solidly hung from oak yoke
  const bellTop = PLATE - 10;
  g.box(MID_X - 3, bellTop - 2, MID_Z - 3, MID_X + 3, bellTop, MID_Z + 3, M.iron, BELL_NODE);
  g.box(MID_X - 5, bellTop - 5, MID_Z - 5, MID_X + 5, bellTop - 3, MID_Z + 5, M.bronze, BELL_NODE);
  g.box(MID_X - 8, bellTop - 12, MID_Z - 8, MID_X + 8, bellTop - 6, MID_Z + 8, M.bronze, BELL_NODE);
  g.box(MID_X - 10, bellTop - 18, MID_Z - 10, MID_X + 10, bellTop - 13, MID_Z + 10, M.bronzeDark, BELL_NODE);
  g.box(MID_X - 13, bellTop - 22, MID_Z - 13, MID_X + 13, bellTop - 19, MID_Z + 13, M.bronze, BELL_NODE);
  // Hollow bell mouth underneath & brass clapper
  g.clearBox(MID_X - 9, bellTop - 22, MID_Z - 9, MID_X + 9, bellTop - 14, MID_Z + 9);
  g.box(MID_X - 1, bellTop - 24, MID_Z - 1, MID_X + 1, bellTop - 13, MID_Z + 1, M.brass, BELL_NODE);
  g.box(MID_X - 3, bellTop - 26, MID_Z - 3, MID_X + 3, bellTop - 23, MID_Z + 3, M.brass, BELL_NODE);

  // =========================================================================
  // 5. WEST (-X) BELL-KEEPER'S RUINED HEARTH (HOLLOW FLUE) & EAST RAIN TROUGH
  // =========================================================================
  g.box(23, 0, 82, A + 3, FLOOR1_TOP + 31, 108, M.stoneWeathered);
  g.box(22, FLOOR1_TOP, 81, A + 3, FLOOR1_TOP + 5, 109, M.sandstone);
  g.box(26, FLOOR1_TOP + 32, 84, A, 87, 105, M.limestone);
  g.box(27, 88, 87, 36, 138, 102, M.stoneWeathered);
  // Stepped corbelled chimney cap
  g.box(26, 135, 86, 37, 137, 103, M.limestoneAlt);
  g.box(25, 138, 85, 38, 140, 104, M.sandstone);
  g.clearBox(28, FLOOR1_TOP + 4, 88, A + 8, FLOOR1_TOP + 19, 101);
  g.box(28, FLOOR1_TOP + 3, 90, 37, FLOOR1_TOP + 5, 100, COL.emberGlow, MAT_LAMP);
  g.clearBox(28, FLOOR1_TOP + 6, 91, 33, 143, 99);

  // East (+X) Dry-Masonry Tower-Base Rainwater Catchment Stone Trough (zero baked water voxels!)
  g.box(156, 0, 81, 172, 12, 109, M.stoneWeathered);
  g.box(155, 12, 79, 173, 13, 110, M.sandstone);
  g.clearBox(159, 5, 83, 169, 15, 106);
  g.box(B, FLOOR2_SLAB, MID_Z - 3, B + 9, FLOOR2_SLAB + 3, MID_Z + 3, M.sandstone);
  g.box(155, 13, 105, 161, 14, 110, M.mossMid);

  // =========================================================================
  // 6. 2F FLOOR SLAB, CONTINUOUS 1:2 WALKABLE L-STAIRCASE & INTERIOR DETAILS
  // =========================================================================
  g.box(A + 8, FLOOR2_SLAB, C + 8, B - 8, FLOOR2_TOP - 1, D_WALL - 8, M.plank);
  for (const jz of [C + 20, MID_Z, D_WALL - 23]) {
    g.box(A + 8, FLOOR2_SLAB - 3, jz - 1, 122, FLOOR2_SLAB - 1, jz + 1, M.oakDark);
  }

  // Stairwell opening on East side (x = 125..145, z = 57..145) with generous >= 2.0m headroom
  g.clearBox(125, FLOOR2_SLAB - 3, 57, 145, FLOOR2_TOP + 3, 145);

  // Lower short 1:2 flight going East (+X) along SE interior (6 steps, x = 113..124, z = 125..145)
  for (let i = 0; i < 6; i += 1) {
    const sx0 = 113 + i * 2;
    const syTop = FLOOR1_TOP + i;
    g.box(sx0, FLOOR1_TOP, 125, sx0 + 1, syTop, 145, M.stoneWeathered);
    g.box(sx0, syTop, 125, sx0 + 1, syTop, 145, M.plank);
  }
  // SE corner turning landing (x = 125..145, z = 125..145, top = 9)
  g.box(125, FLOOR1_TOP, 125, 145, 8, 145, M.stoneWeathered);
  g.box(125, 9, 125, 145, 9, 145, M.plank);

  // Main East 1:2 flight going North (-Z) along East wall (34 steps, z = 124..57, top = 10..43)
  for (let i = 0; i < 34; i += 1) {
    const sz1 = 124 - i * 2;
    const sz0 = sz1 - 1;
    const syTop = 10 + i;
    g.box(125, FLOOR1_TOP, sz0, 145, syTop - 1, sz1, M.stoneWeathered);
    g.box(125, syTop, sz0, 145, syTop, sz1, M.plank);
  }

  // Solid 2F oak-and-iron stairwell parapet along West edge of opening (x = 122..124, z = 59..145)
  g.box(122, FLOOR2_TOP, 59, 124, FLOOR2_TOP + 12, 145, M.oakDark);
  g.box(122, FLOOR2_TOP + 13, 59, 124, FLOOR2_TOP + 13, 145, M.iron, MAT_METAL);

  // Grounded bell-keeper's weathered oak chest in 1F NW corner
  g.box(A + 10, FLOOR1_TOP, C + 10, A + 26, FLOOR1_TOP + 9, C + 22, M.oak);
  g.box(A + 10, FLOOR1_TOP + 5, C + 10, A + 26, FLOOR1_TOP + 6, C + 22, M.iron, MAT_METAL);

  // =========================================================================
  // 7. 2F LANCET WINDOWS (8 glassPanes), WALL-ANCHORED IVY & 4 BELFRY BANNERS
  // =========================================================================
  addLancetWindowZ(g, MID_X - 31, MID_X - 15, FLOOR2_TOP + 10, FLOOR2_TOP + 38, D_WALL, 1, rawPanes, M);
  addLancetWindowZ(g, MID_X + 15, MID_X + 31, FLOOR2_TOP + 10, FLOOR2_TOP + 38, D_WALL, 1, rawPanes, M);
  addLancetWindowZ(g, MID_X - 31, MID_X - 15, FLOOR2_TOP + 10, FLOOR2_TOP + 38, C, -1, rawPanes, M);
  addLancetWindowZ(g, MID_X + 15, MID_X + 31, FLOOR2_TOP + 10, FLOOR2_TOP + 38, C, -1, rawPanes, M);
  addLancetWindowX(g, MID_Z - 28, MID_Z - 13, FLOOR2_TOP + 10, FLOOR2_TOP + 38, A, -1, rawPanes, M);
  addLancetWindowX(g, MID_Z + 13, MID_Z + 28, FLOOR2_TOP + 10, FLOOR2_TOP + 38, A, -1, rawPanes, M);
  addLancetWindowX(g, MID_Z - 28, MID_Z - 13, FLOOR2_TOP + 10, FLOOR2_TOP + 38, B, 1, rawPanes, M);
  addLancetWindowX(g, MID_Z + 13, MID_Z + 28, FLOOR2_TOP + 10, FLOOR2_TOP + 38, B, 1, rawPanes, M);

  // Continuous wall-anchored spiraling ivy vines on all 4 facades (zero detached voxels)
  addWallIvyZ(g, A + 8, FLOOR1_TOP + 3, D_WALL, 1, 0.3, 54, M);
  addWallIvyZ(g, B - 10, FLOOR1_TOP + 3, C, -1, -0.25, 46, M);
  addWallIvyX(g, C + 15, FLOOR2_TOP + 3, A, -1, 0.3, 38, M);
  addWallIvyX(g, D_WALL - 13, FLOOR1_TOP + 5, B, 1, -0.3, 46, M);

  // 4 Weathered Belfry Guild Banners (`clothParts`, `pin: 'top'`, real iron crossbar brackets)
  const bannerDefs = [
    { cx: MID_X - 26, topY: FLOOR2_SLAB + 3, wallZ: D_WALL, outDir: 1, tint: 0x7c2d2a, ph: 0.4 },
    { cx: MID_X + 26, topY: FLOOR2_SLAB + 3, wallZ: D_WALL, outDir: 1, tint: 0x495664, ph: 1.6 },
    { cx: MID_X - 26, topY: FLOOR2_SLAB + 3, wallZ: C, outDir: -1, tint: 0x495664, ph: 2.8 },
    { cx: MID_X + 26, topY: FLOOR2_SLAB + 3, wallZ: C, outDir: -1, tint: 0x7c2d2a, ph: 4.0 },
  ];
  for (const bd of bannerDefs) {
    const barZ = bd.wallZ + bd.outDir * 5;
    const armZ0 = Math.min(bd.wallZ - bd.outDir, barZ);
    const armZ1 = Math.max(bd.wallZ - bd.outDir, barZ);
    g.box(bd.cx, bd.topY, armZ0, bd.cx, bd.topY + 1, armZ1, M.iron, MAT_METAL);
    g.box(bd.cx - 5, bd.topY, barZ, bd.cx + 5, bd.topY, barZ, M.iron, MAT_METAL);
    rawCloths.push({
      gx: bd.cx + 0.5,
      gy: bd.topY - 10,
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
  g.clearBox(MID_X - DOOR_HALF, FLOOR1_TOP, D_WALL - 8, MID_X + DOOR_HALF, FLOOR1_TOP + DOOR_H - 1, D_WALL + 3);
  g.clearBox(MID_X - DOOR_HALF, FLOOR1_TOP, C - 5, MID_X + DOOR_HALF, FLOOR1_TOP + DOOR_H - 1, C + 8);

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

function _buildRoomKitBase(...args) {
  const h = _buildDryRaw(...args);
  if (h && typeof h === 'object') {
    h.fluidContainers = fluidContainers;
    if (h.interiorMeta && typeof h.interiorMeta === 'object' && !Object.isFrozen(h.interiorMeta)) {
      h.interiorMeta.fluidContainers = fluidContainers;
    }
  }
  return h;
}

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0,1]);
const _ROOMKIT_STATUS = "ruin";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10.125,11.25,10.125],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-1.912,0,-2.229],"yaw":0,"sizeM":[1.8,1.8,0.4],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-1.912,0,0],"yaw":0,"sizeM":[0.99,4.4,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[0,0,-2.229],"yaw":0,"sizeM":[3.27,4.4,0.99],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,4.2,1.14]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_entry_vestibule","floorId":0,"kind":"hall","x":-1.912,"z":0,"hx":2.0505,"hz":3.9625,"floorY":0,"ceiling":4.02},{"roomId":"f0_archive_study","floorId":0,"kind":"office","x":2.0705,"z":0,"hx":1.892,"hz":3.9625,"floorY":0,"ceiling":4.02},{"roomId":"f1_mechanism_chamber","floorId":1,"kind":"workshop","x":-1.912,"z":0,"hx":2.0505,"hz":3.9625,"floorY":4.2,"ceiling":4.02},{"roomId":"f1_chart_room","floorId":1,"kind":"office","x":2.0705,"z":0,"hx":1.892,"hz":3.9625,"floorY":4.2,"ceiling":4.02}],"connectors":[{"id":"door_plan_primary_f0_0_1","kind":"doorway","from":"f0_entry_vestibule","to":"f0_archive_study","points":[[-0.6817,0,0],[0.9353,0,0]]},{"id":"door_plan_primary_f1_0_1","kind":"doorway","from":"f1_mechanism_chamber","to":"f1_chart_room","points":[[-0.6817,4.2,0],[0.9353,4.2,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_entry_vestibule","to":"f1_mechanism_chamber"}],"targets":[{"id":"target_f0_entry_vestibule","kind":"room","at":[-1.912,0,0]},{"id":"target_f0_archive_study","kind":"room","at":[2.0705,0,0]},{"id":"target_f1_mechanism_chamber","kind":"room","at":[-1.912,4.2,0]},{"id":"target_f1_chart_room","kind":"room","at":[2.0705,4.2,0]}],"parts":[{"id":"finish_trim","roomId":"f0_entry_vestibule"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[-1.14,0,0],[1.14,4.2,0]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_entry_vestibule","floorId":0,"kind":"hall","x":0,"z":-2.229,"hx":3.9625,"hz":1.7335,"floorY":0,"ceiling":4.02},{"roomId":"f0_archive_study","floorId":0,"kind":"office","x":0,"z":1.7535,"hx":3.9625,"hz":2.209,"floorY":0,"ceiling":4.02},{"roomId":"f1_mechanism_chamber","floorId":1,"kind":"workshop","x":0,"z":-2.229,"hx":3.9625,"hz":1.7335,"floorY":4.2,"ceiling":4.02},{"roomId":"f1_chart_room","floorId":1,"kind":"office","x":0,"z":1.7535,"hx":3.9625,"hz":2.209,"floorY":4.2,"ceiling":4.02}],"connectors":[{"id":"door_plan_alt_f0_0_1","kind":"doorway","from":"f0_entry_vestibule","to":"f0_archive_study","points":[[0,0,-1.1889],[0,0,0.4281]]},{"id":"door_plan_alt_f1_0_1","kind":"doorway","from":"f1_mechanism_chamber","to":"f1_chart_room","points":[[0,4.2,-1.1889],[0,4.2,0.4281]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_entry_vestibule","to":"f1_mechanism_chamber"}],"targets":[{"id":"target_f0_entry_vestibule","kind":"room","at":[0,0,-2.229]},{"id":"target_f0_archive_study","kind":"room","at":[0,0,1.7535]},{"id":"target_f1_mechanism_chamber","kind":"room","at":[0,4.2,-2.229]},{"id":"target_f1_chart_room","kind":"room","at":[0,4.2,1.7535]}],"parts":[{"id":"finish_trim","roomId":"f0_entry_vestibule"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = args[0] === ctx ? _buildRoomKitBase(entryId, ctx) : _buildRoomKitBase(...args);
  if (handle && typeof handle === 'object') {
    const layout = ctx?.layout;
    const variantKey = layout?.variantKey ?? null;
    const altPlan = (layout?.planId === 'plan_alt') || (Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'plan' && s?.variantId === 'plan_alt'));
    const altTrim = Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'finish_trim' && s?.variantId === 'trim_weathered');
    if (altPlan || altTrim) {
      const bufs = Array.isArray(handle.object3D?.buffers) && handle.object3D.buffers.length
        ? handle.object3D.buffers
        : Array.isArray(handle.buffers) && handle.buffers.length
          ? handle.buffers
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
    if (!handle.roomKit) handle.roomKit = roomKit;
  }
  return handle;
}
export const buildVisual = build;
