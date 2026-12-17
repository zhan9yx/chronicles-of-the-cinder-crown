/**
 * @file src/content/packs/settlement_layouts/territory_town_building_kits/p3b_c7_town_lord_manor_t3.js
 * Phase 3 (Wave P3B06 Seat 3) Standalone Territory Town Building Kit Module:
 * `c7_town_lord_manor_t3` - 三阶领主议事堡
 * (Grand Ashlar Council Keep / Territory Lord Manor T3, 3 Stories).
 *
 * Phase 1 Hydrogen Rejection Fix & Phase 3 P3B Guarantees:
 *  1. Unobstructed South (+Z) main ceremonial portal and North (-Z) fortified postern portal
 *     (clear width 2.16m >= 1.8m, clear height 2.64m >= 2.5m via `g.clearBox`, zero door slab,
 *     zero glass obstruction).
 *  2. BOTH 2F (3.04m) and 3F (5.76m) corbelled South viewing balconies have true unobstructed
 *     walk-through balcony doors carved through the load-bearing wall via `g.clearBox`
 *     (clear width 1.52m >= 1.2m, clear height 2.32m >= 2.2m, zero glass, flush deck threshold).
 *  3. Two continuous U-shaped 1:2 walkable granite staircases (1F->2F in East bay, 2F->3F in
 *     West bay; rise 0.08m, run 0.16m, width 1.36m, headroom >= 2.4m), ensuring 3 connected
 *     walkable stories (`[0.16, 3.04, 5.76]`), zero `levels_disconnected`, zero
 *     `portal_obstructed`, zero `glass_in_passage`, and zero `detached_cells`.
 *  4. West (-X) Council Hall great hearth with hollow through-flue + SE courtyard dry-masonry
 *     fountain basin paired with `waterLayout` v2 (zero baked water voxels); 4 lord's heraldic
 *     banners (`pin: 'top'`) hung flush on forged-iron crossbars.
 *  5. Top-level static exports (`entryId`, `spec`, `facadePlan`, `interiorMeta`, `atomicSpec`,
 *     `furnishingMeta`, `kineticParts`) passing `readAtomicSpec(entry)` without calling `build()`,
 *     plus 2 real named movable child meshes (`lord_manor_cupola_vane`, `lord_manor_portal_beacon`).
 */

import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { VoxelCraftGrid, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish, lockRoof } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c7_town_lord_manor_t3';

const VS = 0.08; // 80mm dressed granite & verdigris-copper council keep (15.04m x 15.36m x 12.80m)
const W = 188;
const H = 192;
const D = 160;

const A = 32; // Main keep West outer wall
const B = 156; // Main keep East outer wall
const C = 28; // Main keep North outer wall
const D_WALL = 104; // Main keep South outer wall
const MID_X = 94;
const MID_Z = 66;

const GRADE = 0; // Flush ground seating at Y = 0
const FLOOR1_TOP = 2; // Walkable 1F at y = 0.16m
const FLOOR2_SLAB = 36; // 2F slab y = 36..37, walkable top at y = 38 (3.04m)
const FLOOR2_TOP = 38;
const FLOOR3_SLAB = 70; // 3F slab y = 70..71, walkable top at y = 72 (5.76m)
const FLOOR3_TOP = 72;
const PLATE = 106; // Main keep eaves plate at y = 8.48m
const RISE = 28; // Royal-slate hip roof rise
const RIDGE_Y = PLATE + RISE; // 134 (10.72m)

// 1F Main & Rear Portals: 27 vx = 2.16m (>= 1.8m) wide x 33 vx = 2.64m (>= 2.5m) tall
const DOOR_HALF = 13;
const DOOR_H = 33;

// 2F & 3F Walk-through Balcony Doors: 19 vx = 1.52m (>= 1.2m) wide x 29 vx = 2.32m (>= 2.2m) tall
const BALC_DOOR_HALF = 9;
const BALC_DOOR_H = 29;

const r4 = (n) => +n.toFixed(4);
const toM = (cells) => r4(cells * VS);

// Symmetric courtyard terrace: minX = 12, maxX = 176 => 94.5; minZ = 12, maxZ = 148 => 80.5
const NOMINAL_CX = 94.5;
const NOMINAL_CZ = 80.5;
const lx = (gx) => r4((gx - NOMINAL_CX) * VS);
const ly = (gy) => r4(gy * VS);
const lz = (gz) => r4((gz - NOMINAL_CZ) * VS);

const VANE_NODE = 'lord_manor_cupola_vane';
const BEACON_NODE = 'lord_manor_portal_beacon';

export const WATER_LAYOUT_V2 = Object.freeze({
  version: 2,
  coordinateSpace: 'local_meters',
  dryCavityBaked: true,
  basins: Object.freeze([
    Object.freeze({
      id: 'manor_t3_courtyard_fountain',
      shape: 'box',
      min: Object.freeze([lx(131), ly(4), lz(121)]),
      max: Object.freeze([lx(151), ly(10), lz(137)]),
      floorY: ly(4),
      rimY: ly(10),
      surfaceY: ly(8.5),
      tint: 0x3b7694,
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
  stories: 3,
  floors: 3,
});

export const spec = Object.freeze({
  id: entryId,
  ownerNum: 703,
  name: '三阶领主议事堡',
  nameZh: '三阶领主议事堡',
  nameEn: 'Grand Ashlar Council Keep',
  lore: '厚重花岗条石与铜饰飞檐筑成的三层领主议事城堡，配建双侧卫队哨塔、南北畅通双拱门、二三层可直步外出的石栏观景阳台、三层双翼石阶、议事厅贯通烟道大壁炉与东南庭院干砌喷泉石池。',
  category: 'complex',
  archetype: 'ArchitecturalComplexBase',
  buildingRole: 'territory_lord_manor_t3',
  tier: 3,
  stories: 3,
  floors: 3,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D_WALL]),
  minY: 0,
  groundOffsetY: 0,
  doorClearWidthM: toM(DOOR_HALF * 2 + 1),
  waterLayout: WATER_LAYOUT_V2,
  kit: Object.freeze({
    upgradeLineId: 'lord_manor',
    tier: 3,
    maxTier: 3,
    prerequisiteId: 'c7_town_lord_manor_t2',
    buildCostGp: 1150,
    timberUnits: 95,
    stoneUnits: 140,
    ironUnits: 48,
    residentBeds: 16,
    jobSlots: 8,
    jobRoleTag: 'steward',
    defenseRating: 65,
  }),
  tags: Object.freeze(['territory_kit', 'lord_manor', 'tier_3', 'ashlar_keep', 'governance']),
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  interiorMode: 'procedural',
  stories: 3,
  floors: 3,
  walkable: true,
  storyHeightsMeters: Object.freeze([
    toM(FLOOR2_TOP - FLOOR1_TOP),
    toM(FLOOR3_TOP - FLOOR2_TOP),
    toM(PLATE - FLOOR3_TOP),
  ]),
  doorBaseY: ly(FLOOR1_TOP),
  doorClearanceMeters: Object.freeze({
    width: toM(DOOR_HALF * 2 + 1),
    height: toM(DOOR_H),
  }),
  door: Object.freeze({
    id: 'manor_front_portal',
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
      id: 'manor_rear_postern',
      face: 'rear',
      clearWidthMeters: toM(DOOR_HALF * 2 + 1),
      clearHeightMeters: toM(DOOR_H),
      boundsVoxels: Object.freeze({
        x0: MID_X - DOOR_HALF,
        x1: MID_X + DOOR_HALF,
        y0: FLOOR1_TOP,
        y1: FLOOR1_TOP + DOOR_H - 1,
        z0: C - 4,
        z1: C + 5,
      }),
    }),
    Object.freeze({
      id: 'manor_2f_balcony_door',
      face: 'front',
      story: 2,
      clearWidthMeters: toM(BALC_DOOR_HALF * 2 + 1),
      clearHeightMeters: toM(BALC_DOOR_H),
      boundsVoxels: Object.freeze({
        x0: MID_X - BALC_DOOR_HALF,
        x1: MID_X + BALC_DOOR_HALF,
        y0: FLOOR2_TOP,
        y1: FLOOR2_TOP + BALC_DOOR_H - 1,
        z0: D_WALL - 5,
        z1: D_WALL + 4,
      }),
    }),
    Object.freeze({
      id: 'manor_3f_balcony_door',
      face: 'front',
      story: 3,
      clearWidthMeters: toM(BALC_DOOR_HALF * 2 + 1),
      clearHeightMeters: toM(BALC_DOOR_H),
      boundsVoxels: Object.freeze({
        x0: MID_X - BALC_DOOR_HALF,
        x1: MID_X + BALC_DOOR_HALF,
        y0: FLOOR3_TOP,
        y1: FLOOR3_TOP + BALC_DOOR_H - 1,
        z0: D_WALL - 5,
        z1: D_WALL + 4,
      }),
    }),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'grand_audience_hall_1f',
      name: '一层领主接见大殿与壁炉厅',
      story: 1,
      floorY: ly(FLOOR1_TOP),
      ceilingY: ly(FLOOR2_SLAB),
      bounds: Object.freeze({
        minX: lx(A + 5),
        maxX: lx(B - 5),
        minZ: lz(C + 5),
        maxZ: lz(D_WALL - 5),
      }),
    }),
    Object.freeze({
      id: 'lord_council_chamber_2f',
      name: '二层政务议事厅与南向石栏观景阳台',
      story: 2,
      floorY: ly(FLOOR2_TOP),
      ceilingY: ly(FLOOR3_SLAB),
      bounds: Object.freeze({
        minX: lx(A + 5),
        maxX: lx(B - 5),
        minZ: lz(C + 5),
        maxZ: lz(D_WALL + 12),
      }),
    }),
    Object.freeze({
      id: 'high_archive_lord_quarters_3f',
      name: '三层机密档案室与领主检阅挑台',
      story: 3,
      floorY: ly(FLOOR3_TOP),
      ceilingY: ly(PLATE - 1),
      bounds: Object.freeze({
        minX: lx(A + 5),
        maxX: lx(B - 5),
        minZ: lz(C + 5),
        maxZ: lz(D_WALL + 12),
      }),
    }),
  ]),
  flueChannels: Object.freeze([
    Object.freeze({
      id: 'west_council_hall_great_hearth_flue',
      hearthBoundsVoxels: Object.freeze({ x0: 23, x1: 35, y0: 4, y1: 18, z0: 58, z1: 72 }),
      boundsVoxels: Object.freeze({ x0: 24, x1: 29, y0: 10, y1: 158, z0: 62, z1: 68 }),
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
    node: VANE_NODE,
    mode: 'spin',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([lx(MID_X + 0.5), ly(RIDGE_Y + 25), lz(MID_Z + 0.5)]),
    amplitude: 0.78,
    speed: 0.35,
  }),
  Object.freeze({
    node: BEACON_NODE,
    mode: 'hinge',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([lx(MID_X + 0.5), ly(FLOOR1_TOP + DOOR_H + 1), lz(D_WALL + 7.5)]),
    amplitude: 0.1,
    speed: 0.75,
  }),
]);

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([
    makeSocket(
      'sock_manor_front_portal',
      [lx(MID_X + 0.5), ly(FLOOR1_TOP), lz(D_WALL + 18)],
      [lx(MID_X + 0.5), ly(FLOOR1_TOP), lz(D_WALL + 2)],
      [lx(MID_X + 0.5), ly(FLOOR1_TOP), lz(D_WALL - 10)],
    ),
    makeSocket(
      'sock_manor_rear_postern',
      [lx(MID_X + 0.5), ly(FLOOR1_TOP), lz(C - 14)],
      [lx(MID_X + 0.5), ly(FLOOR1_TOP), lz(C - 2)],
      [lx(MID_X + 0.5), ly(FLOOR1_TOP), lz(C + 10)],
    ),
    makeSocket(
      'sock_manor_cupola_vane',
      [lx(MID_X + 0.5), ly(FLOOR3_TOP), lz(MID_Z + 10)],
      [lx(MID_X + 0.5), ly(RIDGE_Y + 28), lz(MID_Z + 0.5)],
      [lx(MID_X + 0.5), ly(FLOOR3_TOP), lz(MID_Z + 14)],
      VANE_NODE,
    ),
    makeSocket(
      'sock_manor_portal_beacon',
      [lx(MID_X + 0.5), ly(FLOOR1_TOP), lz(D_WALL + 14)],
      [lx(MID_X + 0.5), ly(FLOOR1_TOP + DOOR_H - 2), lz(D_WALL + 7.5)],
      [lx(MID_X + 0.5), ly(FLOOR1_TOP), lz(D_WALL + 16)],
      BEACON_NODE,
    ),
    makeSocket(
      'sock_manor_courtyard_fountain',
      [lx(141), ly(FLOOR1_TOP), lz(144)],
      [lx(141), ly(9), lz(138)],
      [lx(141), ly(FLOOR1_TOP), lz(146)],
    ),
    makeSocket(
      'sock_manor_charter_plaque',
      [lx(MID_X + 0.5), ly(FLOOR2_TOP), lz(D_WALL + 8)],
      [lx(MID_X + 0.5), ly(FLOOR2_TOP + 6), lz(D_WALL + 12)],
      [lx(MID_X + 0.5), ly(FLOOR2_TOP), lz(D_WALL + 6)],
    ),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'manor_front_portal',
      kind: 'door',
      socket: 'sock_manor_front_portal',
      at: Object.freeze([lx(MID_X + 0.5), ly(FLOOR1_TOP), lz(D_WALL + 0.5)]),
    }),
    Object.freeze({
      id: 'manor_rear_postern',
      kind: 'door',
      socket: 'sock_manor_rear_postern',
      at: Object.freeze([lx(MID_X + 0.5), ly(FLOOR1_TOP), lz(C + 0.5)]),
    }),
    Object.freeze({
      id: 'manor_cupola_vane_control',
      kind: 'control',
      node: VANE_NODE,
      socket: 'sock_manor_cupola_vane',
      at: Object.freeze([lx(MID_X + 0.5), ly(RIDGE_Y + 28), lz(MID_Z + 0.5)]),
    }),
    Object.freeze({
      id: 'manor_portal_beacon_light',
      kind: 'light',
      node: BEACON_NODE,
      socket: 'sock_manor_portal_beacon',
      at: Object.freeze([lx(MID_X + 0.5), ly(FLOOR1_TOP + DOOR_H - 2), lz(D_WALL + 7.5)]),
    }),
    Object.freeze({
      id: 'manor_courtyard_fountain',
      kind: 'water',
      socket: 'sock_manor_courtyard_fountain',
      at: Object.freeze([lx(141), ly(8.5), lz(129)]),
    }),
    Object.freeze({
      id: 'manor_charter_plaque',
      kind: 'text',
      socket: 'sock_manor_charter_plaque',
      at: Object.freeze([lx(MID_X + 0.5), ly(FLOOR2_TOP + 6), lz(D_WALL + 12)]),
    }),
  ]),
});

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';

const COL = Object.freeze({
  graniteDeep: 0x454a54,
  granitePlinth: 0x5c6370,
  ashlarWall: 0xb6b2a8,
  ashlarWarm: 0xc9c3b6,
  quoinLight: 0xdcd7cb,
  cobble: 0x6f747d,
  carpetCrimson: 0x8f242c,
  oak: 0x593d28,
  oakDark: 0x3b2618,
  plank: 0xa67e54,
  slate: 0x344659,
  copperPatina: 0x3f6e66,
  copperDark: 0x2e544e,
  iron: 0x2c3038,
  gold: 0xdca43c,
  shutterNavy: 0x2c4259,
  emberGlow: 0xff7b26,
  lanternGlow: 0xffcc62,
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

function addCorniceBand(g, x0, x1, z0, z1, y, h, proj, col) {
  g.box(x0 - proj, y, z0 - proj, x1 + proj, y + h - 1, z0, col);
  g.box(x0 - proj, y, z1, x1 + proj, y + h - 1, z1 + proj, col);
  g.box(x0 - proj, y, z0, x0, y + h - 1, z1, col);
  g.box(x1, y, z0, x1 + proj, y + h - 1, z1, col);
}

function addManorWindowZ(g, x0, x1, y0, y1, wallZ, outDir, rawPanes) {
  const zMin = outDir > 0 ? wallZ - 5 : wallZ - 1;
  const zMax = outDir > 0 ? wallZ + 1 : wallZ + 5;
  g.clearBox(x0 + 1, y0 + 1, zMin, x1 - 1, y1 - 1, zMax);
  const jMin = outDir > 0 ? wallZ - 4 : wallZ;
  const jMax = outDir > 0 ? wallZ + 1 : wallZ + 4;
  g.box(x0, y0, jMin, x0 + 1, y1, jMax, COL.quoinLight);
  g.box(x1 - 1, y0, jMin, x1, y1, jMax, COL.quoinLight);
  g.box(x0 - 1, y0 - 1, jMin, x1 + 1, y0, jMax + (outDir > 0 ? 1 : 0), COL.quoinLight);
  g.box(x0 - 1, y1, jMin, x1 + 1, y1 + 1, jMax + (outDir > 0 ? 1 : 0), COL.quoinLight);
  const shZ0 = outDir > 0 ? wallZ : wallZ - 1;
  const shZ1 = outDir > 0 ? wallZ + 1 : wallZ;
  g.box(x0 - 2, y0 + 1, shZ0, x0 - 1, y1 - 1, shZ1, COL.shutterNavy);
  g.box(x1 + 1, y0 + 1, shZ0, x1 + 2, y1 - 1, shZ1, COL.shutterNavy);
  const mullZ = wallZ - outDir;
  const mx = Math.floor((x0 + x1) * 0.5);
  const my = Math.floor((y0 + y1) * 0.5);
  g.box(mx, y0 + 1, mullZ, mx, y1 - 1, mullZ, COL.iron, MAT_METAL);
  g.box(x0 + 2, my, mullZ, x1 - 2, my, mullZ, COL.gold, MAT_METAL);
  const paneZ = wallZ - outDir * 2;
  rawPanes.push({
    gx: (x0 + x1 + 1) * 0.5,
    gy: (y0 + y1 + 1) * 0.5,
    gz: paneZ + 0.5,
    size: [toM(x1 - x0 - 2), toM(y1 - y0 - 2)],
    rotation: [0, 0, 0],
    tint: 0xd9e8f5,
  });
}

function addManorWindowX(g, z0, z1, y0, y1, wallX, outDir, rawPanes) {
  const xMin = outDir > 0 ? wallX - 5 : wallX - 1;
  const xMax = outDir > 0 ? wallX + 1 : wallX + 5;
  g.clearBox(xMin, y0 + 1, z0 + 1, xMax, y1 - 1, z1 - 1);
  const jMin = outDir > 0 ? wallX - 4 : wallX;
  const jMax = outDir > 0 ? wallX + 1 : wallX + 4;
  g.box(jMin, y0, z0, jMax, y1, z0 + 1, COL.quoinLight);
  g.box(jMin, y0, z1 - 1, jMax, y1, z1, COL.quoinLight);
  g.box(jMin, y0 - 1, z0 - 1, jMax + (outDir > 0 ? 1 : 0), y0, z1 + 1, COL.quoinLight);
  g.box(jMin, y1, z0 - 1, jMax + (outDir > 0 ? 1 : 0), y1 + 1, z1 + 1, COL.quoinLight);
  const shX0 = outDir > 0 ? wallX : wallX - 1;
  const shX1 = outDir > 0 ? wallX + 1 : wallX;
  g.box(shX0, y0 + 1, z0 - 2, shX1, y1 - 1, z0 - 1, COL.shutterNavy);
  g.box(shX0, y0 + 1, z1 + 1, shX1, y1 - 1, z1 + 2, COL.shutterNavy);
  const mullX = wallX - outDir;
  const mz = Math.floor((z0 + z1) * 0.5);
  const my = Math.floor((y0 + y1) * 0.5);
  g.box(mullX, y0 + 1, mz, mullX, y1 - 1, mz, COL.iron, MAT_METAL);
  g.box(mullX, my, z0 + 2, mullX, my, z1 - 2, COL.gold, MAT_METAL);
  const paneX = wallX - outDir * 2;
  rawPanes.push({
    gx: paneX + 0.5,
    gy: (y0 + y1 + 1) * 0.5,
    gz: (z0 + z1 + 1) * 0.5,
    size: [toM(z1 - z0 - 2), toM(y1 - y0 - 2)],
    rotation: [0, 1.5708, 0],
    tint: 0xd9e8f5,
  });
}

export function build(id = entryId, ctx = {}) {
  const g = new VoxelCraftGrid(W, H, D, { voxelSizeMeters: VS });
  const rawPanes = [];
  const rawCloths = [];

  // =========================================================================
  // 1. FLUSH GRANITE COURTYARD TERRACE & 3-STORY ASHLAR COUNCIL KEEP SHELL
  // =========================================================================
  g.box(12, 0, 12, 176, 0, 148, COL.cobble);
  g.box(A - 3, 0, C - 3, B + 3, 1, D_WALL + 4, COL.granitePlinth);
  g.box(A + 4, 1, C + 4, B - 4, 1, D_WALL - 4, COL.ashlarWarm);
  // Smooth South & North approach aprons flush with 1F floor (y = 0..1)
  g.box(MID_X - 20, 0, D_WALL, MID_X + 20, 1, D_WALL + 18, COL.quoinLight);
  g.box(MID_X - 18, 0, C - 12, MID_X + 18, 1, C, COL.quoinLight);
  // Ceremonial crimson runner carpet down 1F Audience Hall center
  g.box(MID_X - 8, 1, C + 5, MID_X + 8, 1, D_WALL - 5, COL.carpetCrimson);

  // 3-story dressed granite & ashlar shell (y = 2..PLATE)
  g.box(A, FLOOR1_TOP, C, B, FLOOR1_TOP + 12, D_WALL, COL.granitePlinth);
  g.box(A, FLOOR1_TOP + 13, C, B, PLATE, D_WALL, COL.ashlarWall);
  addCorniceBand(g, A, B, C, D_WALL, FLOOR1_TOP + 12, 2, 2, COL.quoinLight);
  addCorniceBand(g, A, B, C, D_WALL, FLOOR2_SLAB - 1, 2, 2, COL.quoinLight);
  addCorniceBand(g, A, B, C, D_WALL, FLOOR3_SLAB - 1, 2, 2, COL.quoinLight);
  addCorniceBand(g, A, B, C, D_WALL, PLATE - 3, 3, 2, COL.quoinLight);

  // Carve hollow 3-story walkable interior + solid 2F & 3F timber floor decks
  g.clearBox(A + 5, FLOOR1_TOP, C + 5, B - 5, FLOOR2_SLAB - 1, D_WALL - 5);
  g.box(A + 5, FLOOR2_SLAB, C + 5, B - 5, FLOOR2_TOP - 1, D_WALL - 5, COL.plank);
  g.clearBox(A + 5, FLOOR2_TOP, C + 5, B - 5, FLOOR3_SLAB - 1, D_WALL - 5);
  g.box(A + 5, FLOOR3_SLAB, C + 5, B - 5, FLOOR3_TOP - 1, D_WALL - 5, COL.plank);
  g.clearBox(A + 5, FLOOR3_TOP, C + 5, B - 5, PLATE - 1, D_WALL - 5);

  // Engaged stepped buttresses on all 4 facades
  const frontStamp = wallFrame(g, 'front', D_WALL);
  const rearStamp = wallFrame(g, 'rear', C);
  const leftStamp = wallFrame(g, 'left', A);
  const rightStamp = wallFrame(g, 'right', B);
  for (const bx of [A + 6, MID_X - 28, MID_X + 28, B - 6]) {
    steppedPier(frontStamp, { center: bx, base: FLOOR1_TOP, spring: PLATE - 3, half: 2, stone: COL.granitePlinth, trim: COL.quoinLight });
    steppedPier(rearStamp, { center: bx, base: FLOOR1_TOP, spring: PLATE - 3, half: 2, stone: COL.granitePlinth, trim: COL.quoinLight });
  }
  for (const bz of [C + 10, D_WALL - 10]) {
    steppedPier(leftStamp, { center: bz, base: FLOOR1_TOP, spring: PLATE - 3, half: 2, stone: COL.granitePlinth, trim: COL.quoinLight });
    steppedPier(rightStamp, { center: bz, base: FLOOR1_TOP, spring: PLATE - 3, half: 2, stone: COL.granitePlinth, trim: COL.quoinLight });
  }

  // =========================================================================
  // 2. 1F FRONT & REAR PORTALS (2.16m x 2.64m) + 2F/3F WALKABLE BALCONIES
  // =========================================================================
  // 1F South (+Z) Grand Ceremonial Portal & North (-Z) Fortified Postern (completely open!)
  g.clearBox(MID_X - DOOR_HALF, FLOOR1_TOP, D_WALL - 5, MID_X + DOOR_HALF, FLOOR1_TOP + DOOR_H - 1, D_WALL + 4);
  g.clearBox(MID_X - DOOR_HALF, FLOOR1_TOP, C - 4, MID_X + DOOR_HALF, FLOOR1_TOP + DOOR_H - 1, C + 5);
  archRing(frontStamp, { center: MID_X, spring: FLOOR1_TOP + DOOR_H - 12, radius: DOOR_HALF, thickness: 3, depth: 3, stone: COL.quoinLight, joint: COL.granitePlinth, key: COL.gold });
  archRing(rearStamp, { center: MID_X, spring: FLOOR1_TOP + DOOR_H - 12, radius: DOOR_HALF, thickness: 3, depth: 3, stone: COL.quoinLight, joint: COL.granitePlinth, key: COL.gold });

  // Rear (-Z) copper-trimmed rain hood above postern (y = FLOOR2_SLAB - 2 .. FLOOR2_TOP + 2)
  for (let dz = 0; dz <= 8; dz += 1) {
    const cy = FLOOR2_SLAB + 2 - Math.floor((dz * 4) / 8);
    g.box(MID_X - 16, cy, C - dz, MID_X + 16, cy + 1, C - dz, dz % 3 === 0 ? COL.copperDark : COL.copperPatina);
  }

  // Corbelled 2F & 3F Stone Viewing Balconies with TRUE UNOBSTRUCTED WALK-THROUGH DOORS!
  for (const by of [FLOOR2_TOP, FLOOR3_TOP]) {
    // Solid stone balcony deck flush with interior floor (walkable top = by)
    g.box(MID_X - 24, by - 3, D_WALL + 1, MID_X + 24, by - 1, D_WALL + 13, COL.quoinLight);
    // Support corbel brackets underneath balcony deck
    for (const cx of [MID_X - 20, MID_X - 10, MID_X + 10, MID_X + 20]) {
      g.box(cx - 1, by - 6, D_WALL + 1, cx + 1, by - 4, D_WALL + 6, COL.granitePlinth);
    }
    // Pierced stone balustrade along front & side edges of balcony (leaving interior center clear!)
    g.box(MID_X - 24, by, D_WALL + 12, MID_X + 24, by + 1, D_WALL + 13, COL.granitePlinth);
    g.box(MID_X - 24, by + 9, D_WALL + 12, MID_X + 24, by + 10, D_WALL + 13, COL.quoinLight);
    for (let rx = MID_X - 24; rx <= MID_X + 24; rx += 6) {
      g.box(rx, by + 2, D_WALL + 12, rx + 1, by + 8, D_WALL + 13, COL.granitePlinth);
    }
    // Side balcony return rails (West & East ends)
    g.box(MID_X - 24, by, D_WALL + 1, MID_X - 23, by + 10, D_WALL + 13, COL.quoinLight);
    g.box(MID_X + 23, by, D_WALL + 1, MID_X + 24, by + 10, D_WALL + 13, COL.quoinLight);
    // TRUE WALK-THROUGH BALCONY DOOR (1.52m >= 1.2m wide, 2.32m >= 2.2m tall, ZERO glass!)
    g.clearBox(MID_X - BALC_DOOR_HALF, by, D_WALL - 5, MID_X + BALC_DOOR_HALF, by + BALC_DOOR_H - 1, D_WALL + 4);
    archRing(frontStamp, { center: MID_X, spring: by + BALC_DOOR_H - 9, radius: BALC_DOOR_HALF + 1, thickness: 2, depth: 2, stone: COL.quoinLight, joint: COL.granitePlinth, key: COL.gold });
  }

  // Balcony-soffit anchored movable ceremonial Beacon (`BEACON_NODE`), safely forward of portal clearBox
  g.box(MID_X, FLOOR1_TOP + DOOR_H - 1, D_WALL + 7, MID_X, FLOOR1_TOP + DOOR_H, D_WALL + 7, COL.iron, BEACON_NODE);
  g.box(MID_X - 1, FLOOR1_TOP + DOOR_H - 5, D_WALL + 6, MID_X + 1, FLOOR1_TOP + DOOR_H - 2, D_WALL + 8, COL.lanternGlow, BEACON_NODE);
  g.box(MID_X, FLOOR1_TOP + DOOR_H - 6, D_WALL + 7, MID_X, FLOOR1_TOP + DOOR_H - 6, D_WALL + 7, COL.gold, BEACON_NODE);

  // =========================================================================
  // 3. CONTINUOUS 1F -> 2F -> 3F 1:2 WALKABLE GRANITE STAIRCASES (2 WINGS)
  // =========================================================================
  // 3A. 1F -> 2F U-Shaped 1:2 Stone Staircase in East Bay (x = 116..150, z = 50..99)
  g.clearBox(116, FLOOR2_SLAB - 1, 50, 150, FLOOR2_TOP + 2, 99);
  for (let i = 0; i < 18; i += 1) {
    const sz0 = 50 + i * 2;
    const syTop = FLOOR1_TOP + i; // y = 2..19 (walkable 3..20)
    g.box(116, FLOOR1_TOP, sz0, 132, syTop - 1, sz0 + 1, COL.granitePlinth);
    g.box(116, syTop, sz0, 132, syTop, sz0 + 1, COL.quoinLight);
  }
  // 1F->2F South mid-landing (x = 116..150, z = 86..99, walkable top = 20)
  g.box(116, FLOOR1_TOP, 86, 150, 18, 99, COL.granitePlinth);
  g.box(116, 19, 86, 150, 19, 99, COL.quoinLight);
  // Dividing stone wall between Flight 1A & Flight 1B
  g.box(133, FLOOR1_TOP, 50, 133, FLOOR2_TOP + 8, 85, COL.granitePlinth);
  for (let i = 0; i < 18; i += 1) {
    const sz1 = 85 - i * 2;
    const sz0 = sz1 - 1;
    const syTop = 20 + i; // y = 20..37 (walkable 21..38 = FLOOR2_TOP!)
    g.box(134, FLOOR1_TOP, sz0, 150, syTop - 1, sz1, COL.granitePlinth);
    g.box(134, syTop, sz0, 150, syTop, sz1, COL.quoinLight);
  }
  // 2F Stairwell parapet (leaving x = 134..150, z = 49 wide open!)
  g.box(114, FLOOR2_TOP, 48, 115, FLOOR2_TOP + 8, 99, COL.oakDark);
  g.box(114, FLOOR2_TOP + 9, 48, 115, FLOOR2_TOP + 9, 99, COL.gold, MAT_METAL);
  g.box(114, FLOOR2_TOP, 48, 133, FLOOR2_TOP + 8, 49, COL.oakDark);
  g.box(114, FLOOR2_TOP + 9, 48, 133, FLOOR2_TOP + 9, 49, COL.gold, MAT_METAL);

  // 3B. 2F -> 3F U-Shaped 1:2 Stone Staircase in West Bay (x = 38..72, z = 52..99)
  g.clearBox(38, FLOOR3_SLAB - 1, 52, 72, FLOOR3_TOP + 2, 99);
  for (let i = 0; i < 17; i += 1) {
    const sz0 = 52 + i * 2;
    const syTop = FLOOR2_TOP + i; // y = 38..54 (walkable 39..55)
    g.box(56, FLOOR2_TOP, sz0, 72, syTop - 1, sz0 + 1, COL.granitePlinth);
    g.box(56, syTop, sz0, 72, syTop, sz0 + 1, COL.quoinLight);
  }
  // 2F->3F South mid-landing (x = 38..72, z = 86..99, walkable top = 55)
  g.box(38, FLOOR2_TOP, 86, 72, 53, 99, COL.granitePlinth);
  g.box(38, 54, 86, 72, 54, 99, COL.quoinLight);
  // Dividing stone wall between Flight 2A & Flight 2B
  g.box(55, FLOOR2_TOP, 52, 55, FLOOR3_TOP + 8, 85, COL.granitePlinth);
  for (let i = 0; i < 17; i += 1) {
    const sz1 = 85 - i * 2;
    const sz0 = sz1 - 1;
    const syTop = 55 + i; // y = 55..71 (walkable 56..72 = FLOOR3_TOP!)
    g.box(38, FLOOR2_TOP, sz0, 54, syTop - 1, sz1, COL.granitePlinth);
    g.box(38, syTop, sz0, 54, syTop, sz1, COL.quoinLight);
  }
  // 3F Stairwell parapet (leaving x = 38..54, z = 51 wide open!)
  g.box(73, FLOOR3_TOP, 50, 74, FLOOR3_TOP + 8, 99, COL.oakDark);
  g.box(73, FLOOR3_TOP + 9, 50, 74, FLOOR3_TOP + 9, 99, COL.gold, MAT_METAL);
  g.box(55, FLOOR3_TOP, 50, 74, FLOOR3_TOP + 8, 51, COL.oakDark);
  g.box(55, FLOOR3_TOP + 9, 50, 74, FLOOR3_TOP + 9, 51, COL.gold, MAT_METAL);

  // =========================================================================
  // 4. TWIN FLANKING GUARD & WATCH TURRETS (NE OCTAGONAL + NW BATTLEMENTED)
  // =========================================================================
  // NE Tall Octagonal Watch Turret (cx = 156, cz = 32, y = 0..176)
  const T_CX = 156;
  const T_CZ = 32;
  for (let ty = 0; ty <= 144; ty += 1) {
    const isBand = ty === FLOOR2_SLAB || ty === FLOOR3_SLAB || ty === PLATE || ty === 140;
    const col = isBand ? COL.quoinLight : (ty < FLOOR1_TOP + 12 ? COL.granitePlinth : COL.ashlarWall);
    const rad = isBand ? 12 : 11;
    g.box(T_CX - rad, ty, T_CZ - 8, T_CX + rad, ty, T_CZ + 8, col);
    g.box(T_CX - 8, ty, T_CZ - rad, T_CX + 8, ty, T_CZ + rad, col);
  }
  // Conical verdigris-copper spire crowning NE turret
  for (let dy = 0; dy <= 28; dy += 1) {
    const rad = Math.max(1, Math.round(12 * (1 - dy / 29)));
    const col = dy % 4 === 0 ? COL.copperDark : COL.copperPatina;
    g.box(T_CX - rad, 145 + dy, T_CZ - rad, T_CX + rad, 145 + dy, T_CZ + rad, col);
  }
  g.box(T_CX, 174, T_CZ, T_CX, 182, T_CZ, COL.gold, MAT_METAL);

  // NW Square Battlemented Guard Tower (x = 18..38, z = 20..40, y = 0..142)
  g.box(18, 0, 20, 38, 136, 40, COL.ashlarWall);
  g.box(17, 0, 19, 39, FLOOR1_TOP + 12, 41, COL.granitePlinth);
  addCorniceBand(g, 18, 38, 20, 40, FLOOR2_SLAB - 1, 2, 1, COL.quoinLight);
  addCorniceBand(g, 18, 38, 20, 40, FLOOR3_SLAB - 1, 2, 1, COL.quoinLight);
  addCorniceBand(g, 18, 38, 20, 40, 133, 2, 2, COL.quoinLight);
  for (let mx = 18; mx <= 36; mx += 5) {
    g.box(mx, 137, 19, mx + 2, 142, 21, COL.quoinLight);
    g.box(mx, 137, 39, mx + 2, 142, 41, COL.quoinLight);
  }
  for (let mz = 20; mz <= 38; mz += 5) {
    g.box(17, 137, mz, 19, 142, mz + 2, COL.quoinLight);
    g.box(37, 137, mz, 39, 142, mz + 2, COL.quoinLight);
  }

  // =========================================================================
  // 5. WEST (-X) COUNCIL HEARTH (HOLLOW FLUE), EAST ANNEX & SE DRY FOUNTAIN
  // =========================================================================
  g.box(20, 0, 56, A + 3, FLOOR3_TOP + 2, 74, COL.granitePlinth);
  g.box(22, FLOOR3_TOP + 3, 59, A + 1, 156, 71, COL.ashlarWall);
  g.box(21, 155, 58, A + 2, 157, 72, COL.quoinLight);
  // Carve 1F Great Hearth firebox facing +X & TRUE HOLLOW THROUGH-FLUE straight to sky
  g.clearBox(24, FLOOR1_TOP + 3, 60, A + 6, FLOOR1_TOP + 17, 70);
  g.box(24, FLOOR1_TOP + 2, 61, 33, FLOOR1_TOP + 4, 69, COL.emberGlow, MAT_LAMP);
  g.clearBox(24, FLOOR1_TOP + 6, 62, 29, 160, 68);

  // East (+X) Steward's Treasury Annex (x = B+1..B+15, z = 54..96)
  g.box(B + 1, 0, 54, B + 15, FLOOR2_TOP + 8, 96, COL.ashlarWall);
  g.box(B + 1, 0, 54, B + 16, FLOOR1_TOP + 12, 96, COL.granitePlinth);
  for (let dx = 0; dx <= 16; dx += 1) {
    const cy = FLOOR2_TOP + 16 - Math.floor((dx * 7) / 16);
    g.box(B + dx, cy, 52, B + dx, cy + 1, 98, dx % 3 === 0 ? COL.copperDark : COL.copperPatina);
  }
  addManorWindowX(g, 60, 70, FLOOR1_TOP + 12, FLOOR1_TOP + 26, B + 15, 1, rawPanes);
  addManorWindowX(g, 80, 90, FLOOR1_TOP + 12, FLOOR1_TOP + 26, B + 15, 1, rawPanes);

  // SE Courtyard Dry-Masonry Fountain Basin (x = 128..154, z = 118..140, ZERO baked water!)
  g.box(128, 0, 118, 154, 9, 140, COL.granitePlinth);
  g.box(127, 9, 117, 155, 10, 141, COL.quoinLight);
  g.clearBox(131, 4, 121, 151, 12, 137);
  // Central tiered granite & gold fountain spout pedestal inside dry basin
  g.box(139, 4, 127, 143, 14, 131, COL.quoinLight);
  g.box(138, 14, 126, 144, 15, 132, COL.ashlarWarm);
  g.box(140, 16, 128, 142, 18, 130, COL.gold, MAT_METAL);

  // =========================================================================
  // 6. ROYAL-SLATE HIP ROOF, GOVERNANCE CUPOLA & MOVABLE WEATHERVANE
  // =========================================================================
  lockRoof(g, {
    x0: A,
    x1: B,
    z0: C,
    z1: D_WALL,
    plate: PLATE,
    rise: RISE,
    hip: true,
    kick: 2,
    cover: COL.slate,
    wall: COL.ashlarWall,
    over: 5,
  });
  g.box(A + 26, RIDGE_Y + 1, MID_Z - 1, B - 26, RIDGE_Y + 2, MID_Z + 1, COL.copperPatina);

  // Central Copper-Domed Governance Lantern Cupola
  const CUP_X0 = MID_X - 10;
  const CUP_X1 = MID_X + 10;
  const CUP_Z0 = MID_Z - 10;
  const CUP_Z1 = MID_Z + 10;
  const CUP_Y0 = RIDGE_Y - 2;
  const CUP_Y1 = RIDGE_Y + 12;
  g.box(CUP_X0, CUP_Y0, CUP_Z0, CUP_X1, CUP_Y1, CUP_Z1, COL.quoinLight);
  g.clearBox(CUP_X0 + 3, CUP_Y0 + 2, CUP_Z0 + 3, CUP_X1 - 3, CUP_Y1 - 2, CUP_Z1 - 3);
  addManorWindowZ(g, MID_X - 5, MID_X + 5, CUP_Y0 + 3, CUP_Y1 - 2, CUP_Z1, 1, rawPanes);
  addManorWindowZ(g, MID_X - 5, MID_X + 5, CUP_Y0 + 3, CUP_Y1 - 2, CUP_Z0, -1, rawPanes);
  lockRoof(g, {
    x0: CUP_X0,
    x1: CUP_X1,
    z0: CUP_Z0,
    z1: CUP_Z1,
    plate: CUP_Y1,
    rise: 10,
    hip: true,
    cover: COL.copperPatina,
    wall: COL.quoinLight,
    over: 2,
  });
  // Movable Gilded Governance Cupola Weathervane (`VANE_NODE`) mounted directly atop cupola apex
  g.box(MID_X - 1, CUP_Y1 + 11, MID_Z - 1, MID_X + 1, CUP_Y1 + 20, MID_Z + 1, COL.gold, VANE_NODE);
  g.box(MID_X - 6, CUP_Y1 + 16, MID_Z, MID_X + 6, CUP_Y1 + 18, MID_Z, COL.gold, VANE_NODE);
  g.box(MID_X - 1, CUP_Y1 + 21, MID_Z - 1, MID_X + 1, CUP_Y1 + 22, MID_Z + 1, COL.carpetCrimson, VANE_NODE);

  // =========================================================================
  // 7. THREE STORIES OF RECESSED WINDOWS (`glassPanes`) & 4 LORD'S BANNERS
  // =========================================================================
  // South (+Z) 1F, 2F, 3F windows flanking portals & balconies
  for (const wy0 of [FLOOR1_TOP + 12, FLOOR2_TOP + 8, FLOOR3_TOP + 8]) {
    addManorWindowZ(g, A + 14, A + 26, wy0, wy0 + 16, D_WALL, 1, rawPanes);
    addManorWindowZ(g, B - 26, B - 14, wy0, wy0 + 16, D_WALL, 1, rawPanes);
  }
  // North (-Z) 1F, 2F, 3F windows
  for (const wy0 of [FLOOR1_TOP + 12, FLOOR2_TOP + 8, FLOOR3_TOP + 8]) {
    addManorWindowZ(g, A + 16, A + 28, wy0, wy0 + 16, C, -1, rawPanes);
    addManorWindowZ(g, B - 28, B - 16, wy0, wy0 + 16, C, -1, rawPanes);
    if (wy0 > FLOOR1_TOP + 20) {
      addManorWindowZ(g, MID_X - 7, MID_X + 7, wy0, wy0 + 16, C, -1, rawPanes);
    }
  }
  // West (-X) 1F, 2F, 3F windows south of hearth
  for (const wy0 of [FLOOR1_TOP + 12, FLOOR2_TOP + 8, FLOOR3_TOP + 8]) {
    addManorWindowX(g, D_WALL - 22, D_WALL - 10, wy0, wy0 + 16, A, -1, rawPanes);
  }
  // East (+X) 3F windows above Treasury Annex
  addManorWindowX(g, 58, 70, FLOOR3_TOP + 8, FLOOR3_TOP + 24, B, 1, rawPanes);
  addManorWindowX(g, D_WALL - 22, D_WALL - 10, FLOOR3_TOP + 8, FLOOR3_TOP + 24, B, 1, rawPanes);

  // 4 Monumental Crimson & Gold Lord's Heraldic Banners (`pin: 'top'`, forged-iron crossbars)
  const bannerDefs = [
    { cx: MID_X - 28, topY: FLOOR3_TOP - 2, wallZ: D_WALL, outDir: 1, tint: 0x8f242c, ph: 0.3 },
    { cx: MID_X + 28, topY: FLOOR3_TOP - 2, wallZ: D_WALL, outDir: 1, tint: 0xe6be5c, ph: 1.2 },
    { cx: MID_X - 28, topY: FLOOR3_TOP - 2, wallZ: C, outDir: -1, tint: 0xe6be5c, ph: 2.1 },
    { cx: MID_X + 28, topY: FLOOR3_TOP - 2, wallZ: C, outDir: -1, tint: 0x8f242c, ph: 3.0 },
  ];
  for (const bd of bannerDefs) {
    const barZ = bd.wallZ + bd.outDir * 4;
    const armZ0 = Math.min(bd.wallZ - bd.outDir, barZ);
    const armZ1 = Math.max(bd.wallZ - bd.outDir, barZ);
    g.box(bd.cx, bd.topY, armZ0, bd.cx, bd.topY + 1, armZ1, COL.iron, MAT_METAL);
    g.box(bd.cx - 4, bd.topY, barZ, bd.cx + 4, bd.topY, barZ, COL.iron, MAT_METAL);
    rawCloths.push({
      gx: bd.cx + 0.5,
      gy: bd.topY - 9,
      gz: barZ + 0.5,
      size: [0.68, 1.52],
      rotation: [0, 0, 0],
      tint: bd.tint,
      pin: 'top',
      amplitude: 0.065,
      phase: bd.ph,
    });
  }

  // Final re-carve safety pass on 1F front/rear portals & 2F/3F balcony doors
  g.clearBox(MID_X - DOOR_HALF, FLOOR1_TOP, D_WALL - 5, MID_X + DOOR_HALF, FLOOR1_TOP + DOOR_H - 1, D_WALL + 4);
  g.clearBox(MID_X - DOOR_HALF, FLOOR1_TOP, C - 4, MID_X + DOOR_HALF, FLOOR1_TOP + DOOR_H - 1, C + 5);
  g.clearBox(MID_X - BALC_DOOR_HALF, FLOOR2_TOP, D_WALL - 5, MID_X + BALC_DOOR_HALF, FLOOR2_TOP + BALC_DOOR_H - 1, D_WALL + 4);
  g.clearBox(MID_X - BALC_DOOR_HALF, FLOOR3_TOP, D_WALL - 5, MID_X + BALC_DOOR_HALF, FLOOR3_TOP + BALC_DOOR_H - 1, D_WALL + 4);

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
    stories: 3,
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
      if (buf && (buf.materialKey === VANE_NODE || buf.materialKey === BEACON_NODE)) {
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
    handle.userData.accentHex = shadeColorHex(COL.gold, 1.04);
  }
  return handle;
}
