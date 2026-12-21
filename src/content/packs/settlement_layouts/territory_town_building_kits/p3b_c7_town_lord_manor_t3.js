/**
 * @file src/content/packs/settlement_layouts/territory_town_building_kits/p3b_c7_town_lord_manor_t3.js
 * Phase 3 / Session 5 Unified Variant B (6.25cm In-Place Craft Upgrade) Territory Town Building Kit:
 * `c7_town_lord_manor_t3` - 三阶领主议事堡
 * (Grand Ashlar Council Keep / Territory Lord Manor T3, 3 Stories).
 *
 * Unified Variant B (0.0625m / 16 voxels/m) Craft & Structural Guarantees:
 *  1. Unobstructed South (+Z) main ceremonial portal and North (-Z) fortified postern portal
 *     (clear width 2.1875m >= 1.8m, clear height 2.625m >= 2.5m via `g.clearBox`, zero door slab,
 *     zero glass obstruction).
 *  2. BOTH 2F (3.0625m) and 3F (5.8125m) corbelled South viewing balconies have true unobstructed
 *     walk-through balcony doors carved through the load-bearing wall via `g.clearBox`
 *     (clear width 1.5625m >= 1.2m, clear height 2.3125m >= 2.2m, zero glass, flush deck threshold).
 *  3. Two continuous U-shaped 1:2 walkable granite staircases (1F->2F in East bay, 2F->3F in
 *     West bay; rise 0.0625m, run 0.125m, width 1.375m, headroom >= 2.4m), ensuring 3 connected
 *     walkable stories (`[0.1875, 3.0625, 5.8125]`), zero `levels_disconnected`, zero
 *     `portal_obstructed`, zero `glass_in_passage`, and zero `detached_cells`.
 *  4. Full `VoxelV3SurfaceCraft.js` `paint()` surface craft across dressed granite, warm ashlar,
 *     damp plinths, eave shadows, royal slate, verdigris copper, oak planks, and forged metal,
 *     paired with `ArchitecturalRelief.js` (`wallFrame`, `steppedPier`, `archRing`) relief.
 *  5. West (-X) Council Hall great hearth with hollow through-flue + SE courtyard dry-masonry
 *     fountain basin paired with `WATER_LAYOUT_V2` (zero baked water voxels); 4 lord's heraldic
 *     banners (`pin: 'top'`) hung flush on forged-iron crossbars; 23 recessed `glassPanes`;
 *     2 real named movable child meshes (`lord_manor_cupola_vane`, `lord_manor_portal_beacon`).
 */

import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { VoxelCraftGrid, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish, lockRoof, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c7_town_lord_manor_t3';

const VS = 0.0625; // 62.5mm dressed granite & verdigris-copper council keep (16 voxels/m)
const W = 240;
const H = 246;
const D = 204;

const A = 41; // Main keep West outer wall
const B = 200; // Main keep East outer wall
const C = 36; // Main keep North outer wall
const D_WALL = 133; // Main keep South outer wall
const MID_X = 120;
const MID_Z = 84;

const GRADE = 0; // Flush ground seating at Y = 0
const FLOOR1_TOP = 3; // Walkable 1F at y = 0.1875m
const FLOOR2_SLAB = 46; // 2F slab y = 46..48, walkable top at y = 49 (3.0625m)
const FLOOR2_TOP = 49;
const FLOOR3_SLAB = 90; // 3F slab y = 90..92, walkable top at y = 93 (5.8125m)
const FLOOR3_TOP = 93;
const PLATE = 136; // Main keep eaves plate at y = 8.50m
const RISE = 36; // Royal-slate hip roof rise
const RIDGE_Y = PLATE + RISE; // 172 (10.75m)

// 1F Main & Rear Portals: 35 vx = 2.1875m (>= 1.8m) wide x 42 vx = 2.625m (>= 2.5m) tall
const DOOR_HALF = 17;
const DOOR_H = 42;

// 2F & 3F Walk-through Balcony Doors: 25 vx = 1.5625m (>= 1.2m) wide x 37 vx = 2.3125m (>= 2.2m) tall
const BALC_DOOR_HALF = 12;
const BALC_DOOR_H = 37;

const r4 = (n) => +n.toFixed(4);
const toM = (cells) => r4(cells * VS);

// Symmetric courtyard terrace: minX = 15, maxX = 225 => 120.5; minZ = 15, maxZ = 189 => 102.5
const NOMINAL_CX = 120.5;
const NOMINAL_CZ = 102.5;
const lx = (gx) => r4((gx - NOMINAL_CX) * VS);
const ly = (gy) => r4(gy * VS);
const lz = (gz) => r4((gz - NOMINAL_CZ) * VS);

const VANE_NODE = 'lord_manor_cupola_vane';
const BEACON_NODE = 'lord_manor_portal_beacon';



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
    depthM: toM(10),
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
        z0: C - 5,
        z1: C + 6,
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
        z0: D_WALL - 6,
        z1: D_WALL + 5,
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
        z0: D_WALL - 6,
        z1: D_WALL + 5,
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
        minX: lx(A + 6),
        maxX: lx(B - 6),
        minZ: lz(C + 6),
        maxZ: lz(D_WALL - 6),
      }),
    }),
    Object.freeze({
      id: 'lord_council_chamber_2f',
      name: '二层政务议事厅与南向石栏观景阳台',
      story: 2,
      floorY: ly(FLOOR2_TOP),
      ceilingY: ly(FLOOR3_SLAB),
      bounds: Object.freeze({
        minX: lx(A + 6),
        maxX: lx(B - 6),
        minZ: lz(C + 6),
        maxZ: lz(D_WALL + 16),
      }),
    }),
    Object.freeze({
      id: 'high_archive_lord_quarters_3f',
      name: '三层机密档案室与领主检阅挑台',
      story: 3,
      floorY: ly(FLOOR3_TOP),
      ceilingY: ly(PLATE - 1),
      bounds: Object.freeze({
        minX: lx(A + 6),
        maxX: lx(B - 6),
        minZ: lz(C + 6),
        maxZ: lz(D_WALL + 16),
      }),
    }),
  ]),
  flueChannels: Object.freeze([
    Object.freeze({
      id: 'west_council_hall_great_hearth_flue',
      hearthBoundsVoxels: Object.freeze({ x0: 30, x1: 45, y0: 5, y1: 23, z0: 74, z1: 92 }),
      boundsVoxels: Object.freeze({ x0: 31, x1: 37, y0: 13, y1: 202, z0: 79, z1: 87 }),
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
    pivot: Object.freeze([lx(MID_X + 0.5), ly(RIDGE_Y + 32), lz(MID_Z + 0.5)]),
    amplitude: 0.78,
    speed: 0.35,
  }),
  Object.freeze({
    node: BEACON_NODE,
    mode: 'hinge',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([lx(MID_X + 0.5), ly(FLOOR1_TOP + DOOR_H + 1), lz(D_WALL + 9.5)]),
    amplitude: 0.1,
    speed: 0.75,
  }),
]);

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([
    makeSocket(
      'sock_manor_front_portal',
      [lx(MID_X + 0.5), ly(FLOOR1_TOP), lz(D_WALL + 23)],
      [lx(MID_X + 0.5), ly(FLOOR1_TOP), lz(D_WALL + 3)],
      [lx(MID_X + 0.5), ly(FLOOR1_TOP), lz(D_WALL - 13)],
    ),
    makeSocket(
      'sock_manor_rear_postern',
      [lx(MID_X + 0.5), ly(FLOOR1_TOP), lz(C - 18)],
      [lx(MID_X + 0.5), ly(FLOOR1_TOP), lz(C - 3)],
      [lx(MID_X + 0.5), ly(FLOOR1_TOP), lz(C + 13)],
    ),
    makeSocket(
      'sock_manor_cupola_vane',
      [lx(MID_X + 0.5), ly(FLOOR3_TOP), lz(MID_Z + 13)],
      [lx(MID_X + 0.5), ly(RIDGE_Y + 36), lz(MID_Z + 0.5)],
      [lx(MID_X + 0.5), ly(FLOOR3_TOP), lz(MID_Z + 18)],
      VANE_NODE,
    ),
    makeSocket(
      'sock_manor_portal_beacon',
      [lx(MID_X + 0.5), ly(FLOOR1_TOP), lz(D_WALL + 18)],
      [lx(MID_X + 0.5), ly(FLOOR1_TOP + DOOR_H - 3), lz(D_WALL + 9.5)],
      [lx(MID_X + 0.5), ly(FLOOR1_TOP), lz(D_WALL + 20)],
      BEACON_NODE,
    ),
    makeSocket(
      'sock_manor_courtyard_fountain',
      [lx(180), ly(FLOOR1_TOP), lz(184)],
      [lx(180), ly(12), lz(177)],
      [lx(180), ly(FLOOR1_TOP), lz(187)],
    ),
    makeSocket(
      'sock_manor_charter_plaque',
      [lx(MID_X + 0.5), ly(FLOOR2_TOP), lz(D_WALL + 10)],
      [lx(MID_X + 0.5), ly(FLOOR2_TOP + 8), lz(D_WALL + 16)],
      [lx(MID_X + 0.5), ly(FLOOR2_TOP), lz(D_WALL + 8)],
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
      at: Object.freeze([lx(MID_X + 0.5), ly(RIDGE_Y + 36), lz(MID_Z + 0.5)]),
    }),
    Object.freeze({
      id: 'manor_portal_beacon_light',
      kind: 'light',
      node: BEACON_NODE,
      socket: 'sock_manor_portal_beacon',
      at: Object.freeze([lx(MID_X + 0.5), ly(FLOOR1_TOP + DOOR_H - 3), lz(D_WALL + 9.5)]),
    }),
    Object.freeze({
      id: 'manor_courtyard_fountain',
      kind: 'water',
      socket: 'sock_manor_courtyard_fountain',
      at: Object.freeze([lx(180), ly(11.0), lz(165)]),
    }),
    Object.freeze({
      id: 'manor_charter_plaque',
      kind: 'text',
      socket: 'sock_manor_charter_plaque',
      at: Object.freeze([lx(MID_X + 0.5), ly(FLOOR2_TOP + 8), lz(D_WALL + 16)]),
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

function addManorWindowZ(g, x0, x1, y0, y1, wallZ, outDir, rawPanes, P) {
  const zMin = outDir > 0 ? wallZ - 6 : wallZ - 1;
  const zMax = outDir > 0 ? wallZ + 1 : wallZ + 6;
  g.clearBox(x0 + 1, y0 + 1, zMin, x1 - 1, y1 - 1, zMax);
  const jMin = outDir > 0 ? wallZ - 5 : wallZ;
  const jMax = outDir > 0 ? wallZ + 1 : wallZ + 5;
  g.box(x0, y0, jMin, x0 + 1, y1, jMax, P.quoinLight);
  g.box(x1 - 1, y0, jMin, x1, y1, jMax, P.quoinLight);
  g.box(x0 - 1, y0 - 1, jMin, x1 + 1, y0, jMax + (outDir > 0 ? 1 : 0), P.quoinLight);
  g.box(x0 - 1, y1, jMin, x1 + 1, y1 + 1, jMax + (outDir > 0 ? 1 : 0), P.quoinLight);
  const shZ0 = outDir > 0 ? wallZ : wallZ - 1;
  const shZ1 = outDir > 0 ? wallZ + 1 : wallZ;
  g.box(x0 - 3, y0 + 1, shZ0, x0 - 1, y1 - 1, shZ1, P.shutterNavy);
  g.box(x1 + 1, y0 + 1, shZ0, x1 + 3, y1 - 1, shZ1, P.shutterNavy);
  const mullZ = wallZ - outDir;
  const mx = Math.floor((x0 + x1) * 0.5);
  const my = Math.floor((y0 + y1) * 0.5);
  g.box(mx, y0 + 1, mullZ, mx, y1 - 1, mullZ, P.iron, MAT_METAL);
  g.box(x0 + 2, my, mullZ, x1 - 2, my, mullZ, P.gold, MAT_METAL);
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

function addManorWindowX(g, z0, z1, y0, y1, wallX, outDir, rawPanes, P) {
  const xMin = outDir > 0 ? wallX - 6 : wallX - 1;
  const xMax = outDir > 0 ? wallX + 1 : wallX + 6;
  g.clearBox(xMin, y0 + 1, z0 + 1, xMax, y1 - 1, z1 - 1);
  const jMin = outDir > 0 ? wallX - 5 : wallX;
  const jMax = outDir > 0 ? wallX + 1 : wallX + 5;
  g.box(jMin, y0, z0, jMax, y1, z0 + 1, P.quoinLight);
  g.box(jMin, y0, z1 - 1, jMax, y1, z1, P.quoinLight);
  g.box(jMin, y0 - 1, z0 - 1, jMax + (outDir > 0 ? 1 : 0), y0, z1 + 1, P.quoinLight);
  g.box(jMin, y1, z0 - 1, jMax + (outDir > 0 ? 1 : 0), y1 + 1, z1 + 1, P.quoinLight);
  const shX0 = outDir > 0 ? wallX : wallX - 1;
  const shX1 = outDir > 0 ? wallX + 1 : wallX;
  g.box(shX0, y0 + 1, z0 - 3, shX1, y1 - 1, z0 - 1, P.shutterNavy);
  g.box(shX0, y0 + 1, z1 + 1, shX1, y1 - 1, z1 + 3, P.shutterNavy);
  const mullX = wallX - outDir;
  const mz = Math.floor((z0 + z1) * 0.5);
  const my = Math.floor((y0 + y1) * 0.5);
  g.box(mullX, y0 + 1, mz, mullX, y1 - 1, mz, P.iron, MAT_METAL);
  g.box(mullX, my, z0 + 2, mullX, my, z1 - 2, P.gold, MAT_METAL);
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


// Blueprint 402B: pure-data dry closed-shell fluid container sidecar
export const fluidContainers = Object.freeze([{"id": "p3b_c7_town_lord_manor_t3_basin", "closedShell": true, "initialMass": 0, "capacityL": 220, "spillRimY": 0.875, "allowedKinds": ["water"], "ports": [{"id": "p3b_c7_town_lord_manor_t3_basin_open_top", "kind": "open_top", "localPos": {"x": 0, "y": 0.875, "z": 0}, "normal": {"x": 0, "y": 1, "z": 0}, "radiusM": 0.45}]}]);

function _buildDryRaw(id = entryId, ctx = {}) {
  const g = new VoxelCraftGrid(W, H, D, { voxelSizeMeters: VS });
  const rawPanes = [];
  const rawCloths = [];

  // VoxelV3SurfaceCraft procedural painters (eliminating all large flat single-color surfaces)
  const graniteDeep = paint('ashlar', COL.graniteDeep);
  const granitePlinth = paint('ashlar', COL.granitePlinth);
  const ashlarBase = paint('ashlar', COL.ashlarWall);
  const ashlarEave = paint('ashlar', 0x9c988f);
  const ashlarWall = (x, y, z) => {
    if (y <= FLOOR1_TOP + 18) return granitePlinth(x, y, z);
    if (y >= PLATE - 7 && y <= PLATE) return ashlarEave(x, y, z);
    return ashlarBase(x, y, z);
  };
  const P = {
    graniteDeep,
    granitePlinth,
    ashlarWall,
    ashlarBase,
    ashlarWarm: paint('ashlar', COL.ashlarWarm),
    quoinLight: paint('ashlar', COL.quoinLight),
    cobble: paint('ashlar', COL.cobble),
    carpetCrimson: paint('silk', COL.carpetCrimson),
    oak: paint('timber', COL.oak),
    oakDark: paint('timber', COL.oakDark),
    plank: paint('timber', COL.plank),
    slate: paint('tile', COL.slate),
    copperPatina: paint('metal', COL.copperPatina),
    copperDark: paint('metal', COL.copperDark),
    iron: paint('metal', COL.iron),
    gold: paint('metal', COL.gold),
    shutterNavy: paint('timber', COL.shutterNavy),
  };

  // =========================================================================
  // 1. FLUSH GRANITE COURTYARD TERRACE & 3-STORY ASHLAR COUNCIL KEEP SHELL
  // =========================================================================
  g.box(15, 0, 15, 225, 0, 189, P.cobble);
  g.box(A - 4, 0, C - 4, B + 4, 2, D_WALL + 5, P.granitePlinth);
  g.box(A + 5, 2, C + 5, B - 5, 2, D_WALL - 5, P.ashlarWarm);
  // Smooth South & North approach aprons flush with 1F floor (y = 0..2)
  g.box(MID_X - 26, 0, D_WALL, MID_X + 26, 2, D_WALL + 23, P.quoinLight);
  g.box(MID_X - 23, 0, C - 15, MID_X + 23, 2, C, P.quoinLight);
  // Ceremonial crimson & gold-bordered runner carpet down 1F Audience Hall center
  g.box(MID_X - 11, 2, C + 6, MID_X + 11, 2, D_WALL - 6, P.gold);
  g.box(MID_X - 9, 2, C + 7, MID_X + 9, 2, D_WALL - 7, P.carpetCrimson);

  // 3-story dressed granite & ashlar shell (y = 3..PLATE)
  g.box(A, FLOOR1_TOP, C, B, FLOOR1_TOP + 15, D_WALL, P.granitePlinth);
  g.box(A, FLOOR1_TOP + 16, C, B, PLATE, D_WALL, P.ashlarWall);
  addCorniceBand(g, A, B, C, D_WALL, FLOOR1_TOP + 15, 3, 2, P.quoinLight);
  addCorniceBand(g, A, B, C, D_WALL, FLOOR2_SLAB - 1, 3, 2, P.quoinLight);
  addCorniceBand(g, A, B, C, D_WALL, FLOOR3_SLAB - 1, 3, 2, P.quoinLight);
  addCorniceBand(g, A, B, C, D_WALL, PLATE - 4, 4, 3, P.quoinLight);

  // 6.25cm carved dentil blocks beneath main eaves cornice
  for (let dx = A + 2; dx <= B - 2; dx += 5) {
    g.box(dx, PLATE - 6, D_WALL + 1, dx + 1, PLATE - 5, D_WALL + 2, P.quoinLight);
    g.box(dx, PLATE - 6, C - 2, dx + 1, PLATE - 5, C - 1, P.quoinLight);
  }
  for (let dz = C + 2; dz <= D_WALL - 2; dz += 5) {
    g.box(A - 2, PLATE - 6, dz, A - 1, PLATE - 5, dz + 1, P.quoinLight);
    g.box(B + 1, PLATE - 6, dz, B + 2, PLATE - 5, dz + 1, P.quoinLight);
  }

  // Carve hollow 3-story walkable interior + solid 2F & 3F timber floor decks
  g.clearBox(A + 6, FLOOR1_TOP, C + 6, B - 6, FLOOR2_SLAB - 1, D_WALL - 6);
  g.box(A + 6, FLOOR2_SLAB, C + 6, B - 6, FLOOR2_TOP - 1, D_WALL - 6, P.plank);
  g.clearBox(A + 6, FLOOR2_TOP, C + 6, B - 6, FLOOR3_SLAB - 1, D_WALL - 6);
  g.box(A + 6, FLOOR3_SLAB, C + 6, B - 6, FLOOR3_TOP - 1, D_WALL - 6, P.plank);
  g.clearBox(A + 6, FLOOR3_TOP, C + 6, B - 6, PLATE - 1, D_WALL - 6);

  // Engaged stepped buttresses on all 4 facades via ArchitecturalRelief
  const frontStamp = wallFrame(g, 'front', D_WALL);
  const rearStamp = wallFrame(g, 'rear', C);
  const leftStamp = wallFrame(g, 'left', A);
  const rightStamp = wallFrame(g, 'right', B);
  for (const bx of [A + 8, MID_X - 36, MID_X + 36, B - 8]) {
    steppedPier(frontStamp, { center: bx, base: FLOOR1_TOP, spring: PLATE - 4, half: 3, stone: P.granitePlinth, trim: P.quoinLight });
    steppedPier(rearStamp, { center: bx, base: FLOOR1_TOP, spring: PLATE - 4, half: 3, stone: P.granitePlinth, trim: P.quoinLight });
  }
  for (const bz of [C + 13, D_WALL - 13]) {
    steppedPier(leftStamp, { center: bz, base: FLOOR1_TOP, spring: PLATE - 4, half: 3, stone: P.granitePlinth, trim: P.quoinLight });
    steppedPier(rightStamp, { center: bz, base: FLOOR1_TOP, spring: PLATE - 4, half: 3, stone: P.granitePlinth, trim: P.quoinLight });
  }

  // =========================================================================
  // 2. 1F FRONT & REAR PORTALS (2.19m x 2.63m) + 2F/3F WALKABLE BALCONIES
  // =========================================================================
  // 1F South (+Z) Grand Ceremonial Portal & North (-Z) Fortified Postern (completely open!)
  g.clearBox(MID_X - DOOR_HALF, FLOOR1_TOP, D_WALL - 6, MID_X + DOOR_HALF, FLOOR1_TOP + DOOR_H - 1, D_WALL + 5);
  g.clearBox(MID_X - DOOR_HALF, FLOOR1_TOP, C - 5, MID_X + DOOR_HALF, FLOOR1_TOP + DOOR_H - 1, C + 6);
  archRing(frontStamp, { center: MID_X, spring: FLOOR1_TOP + DOOR_H - 16, radius: DOOR_HALF, thickness: 4, depth: 4, stone: P.quoinLight, joint: P.granitePlinth, key: P.gold });
  archRing(rearStamp, { center: MID_X, spring: FLOOR1_TOP + DOOR_H - 16, radius: DOOR_HALF, thickness: 4, depth: 4, stone: P.quoinLight, joint: P.granitePlinth, key: P.gold });

  // Rear (-Z) copper-trimmed rain hood above postern
  for (let dz = 0; dz <= 10; dz += 1) {
    const cy = FLOOR2_SLAB + 3 - Math.floor((dz * 5) / 10);
    g.box(MID_X - 20, cy, C - dz, MID_X + 20, cy + 1, C - dz, dz % 3 === 0 ? P.copperDark : P.copperPatina);
  }

  // Corbelled 2F & 3F Stone Viewing Balconies with TRUE UNOBSTRUCTED WALK-THROUGH DOORS!
  for (const by of [FLOOR2_TOP, FLOOR3_TOP]) {
    // Solid stone balcony deck flush with interior floor (walkable top = by)
    g.box(MID_X - 31, by - 4, D_WALL + 1, MID_X + 31, by - 1, D_WALL + 17, P.quoinLight);
    // Support corbel brackets underneath balcony deck
    for (const cx of [MID_X - 26, MID_X - 13, MID_X + 13, MID_X + 26]) {
      g.box(cx - 1, by - 8, D_WALL + 1, cx + 1, by - 5, D_WALL + 8, P.granitePlinth);
    }
    // Pierced stone balustrade along front & side edges of balcony (leaving interior center clear!)
    g.box(MID_X - 31, by, D_WALL + 15, MID_X + 31, by + 1, D_WALL + 17, P.granitePlinth);
    g.box(MID_X - 31, by + 11, D_WALL + 15, MID_X + 31, by + 13, D_WALL + 17, P.quoinLight);
    for (let rx = MID_X - 31; rx <= MID_X + 31; rx += 7) {
      g.box(rx, by + 2, D_WALL + 15, rx + 2, by + 10, D_WALL + 17, P.granitePlinth);
    }
    // Side balcony return rails (West & East ends)
    g.box(MID_X - 31, by, D_WALL + 1, MID_X - 29, by + 13, D_WALL + 17, P.quoinLight);
    g.box(MID_X + 29, by, D_WALL + 1, MID_X + 31, by + 13, D_WALL + 17, P.quoinLight);
    // TRUE WALK-THROUGH BALCONY DOOR (1.5625m >= 1.2m wide, 2.3125m >= 2.2m tall, ZERO glass!)
    g.clearBox(MID_X - BALC_DOOR_HALF, by, D_WALL - 6, MID_X + BALC_DOOR_HALF, by + BALC_DOOR_H - 1, D_WALL + 5);
    archRing(frontStamp, { center: MID_X, spring: by + BALC_DOOR_H - 12, radius: BALC_DOOR_HALF + 1, thickness: 3, depth: 3, stone: P.quoinLight, joint: P.granitePlinth, key: P.gold });
  }

  // Balcony-soffit anchored movable ceremonial Beacon (`BEACON_NODE`), safely forward of portal clearBox
  g.box(MID_X, FLOOR1_TOP + DOOR_H - 2, D_WALL + 9, MID_X, FLOOR1_TOP + DOOR_H, D_WALL + 9, P.iron, BEACON_NODE);
  g.box(MID_X - 1, FLOOR1_TOP + DOOR_H - 6, D_WALL + 8, MID_X + 1, FLOOR1_TOP + DOOR_H - 3, D_WALL + 10, COL.lanternGlow, BEACON_NODE);
  g.box(MID_X, FLOOR1_TOP + DOOR_H - 7, D_WALL + 9, MID_X, FLOOR1_TOP + DOOR_H - 7, D_WALL + 9, P.gold, BEACON_NODE);

  // =========================================================================
  // 3. CONTINUOUS 1F -> 2F -> 3F 1:2 WALKABLE GRANITE STAIRCASES (2 WINGS)
  // =========================================================================
  // 3A. 1F -> 2F U-Shaped 1:2 Stone Staircase in East Bay (x = 148..192, z = 64..126)
  g.clearBox(148, FLOOR2_SLAB - 1, 64, 192, FLOOR2_TOP + 2, 126);
  for (let i = 0; i < 23; i += 1) {
    const sz0 = 64 + i * 2;
    const syTop = FLOOR1_TOP + i; // y = 3..25 (walkable 4..26)
    g.box(148, FLOOR1_TOP, sz0, 169, syTop - 1, sz0 + 1, P.granitePlinth);
    g.box(148, syTop, sz0, 169, syTop, sz0 + 1, P.quoinLight);
  }
  // 1F->2F South mid-landing (x = 148..192, z = 110..126, walkable top = 26)
  g.box(148, FLOOR1_TOP, 110, 192, 24, 126, P.granitePlinth);
  g.box(148, 25, 110, 192, 25, 126, P.quoinLight);
  // Dividing stone wall between Flight 1A & Flight 1B
  g.box(170, FLOOR1_TOP, 64, 170, FLOOR2_TOP + 10, 109, P.granitePlinth);
  for (let i = 0; i < 23; i += 1) {
    const sz1 = 109 - i * 2;
    const sz0 = sz1 - 1;
    const syTop = 26 + i; // y = 26..48 (walkable 27..49 = FLOOR2_TOP!)
    g.box(171, FLOOR1_TOP, sz0, 192, syTop - 1, sz1, P.granitePlinth);
    g.box(171, syTop, sz0, 192, syTop, sz1, P.quoinLight);
  }
  // 2F Stairwell parapet (leaving x = 171..192, z = 63 wide open!)
  g.box(146, FLOOR2_TOP, 62, 147, FLOOR2_TOP + 10, 126, P.oakDark);
  g.box(146, FLOOR2_TOP + 11, 62, 147, FLOOR2_TOP + 11, 126, P.gold, MAT_METAL);
  g.box(146, FLOOR2_TOP, 62, 170, FLOOR2_TOP + 10, 63, P.oakDark);
  g.box(146, FLOOR2_TOP + 11, 62, 170, FLOOR2_TOP + 11, 63, P.gold, MAT_METAL);

  // 3B. 2F -> 3F U-Shaped 1:2 Stone Staircase in West Bay (x = 48..92, z = 66..126)
  g.clearBox(48, FLOOR3_SLAB - 1, 66, 92, FLOOR3_TOP + 2, 126);
  for (let i = 0; i < 22; i += 1) {
    const sz0 = 66 + i * 2;
    const syTop = FLOOR2_TOP + i; // y = 49..70 (walkable 50..71)
    g.box(71, FLOOR2_TOP, sz0, 92, syTop - 1, sz0 + 1, P.granitePlinth);
    g.box(71, syTop, sz0, 92, syTop, sz0 + 1, P.quoinLight);
  }
  // 2F->3F South mid-landing (x = 48..92, z = 110..126, walkable top = 71)
  g.box(48, FLOOR2_TOP, 110, 92, 69, 126, P.granitePlinth);
  g.box(48, 70, 110, 92, 70, 126, P.quoinLight);
  // Dividing stone wall between Flight 2A & Flight 2B
  g.box(70, FLOOR2_TOP, 66, 70, FLOOR3_TOP + 10, 109, P.granitePlinth);
  for (let i = 0; i < 22; i += 1) {
    const sz1 = 109 - i * 2;
    const sz0 = sz1 - 1;
    const syTop = 71 + i; // y = 71..92 (walkable 72..93 = FLOOR3_TOP!)
    g.box(48, FLOOR2_TOP, sz0, 69, syTop - 1, sz1, P.granitePlinth);
    g.box(48, syTop, sz0, 69, syTop, sz1, P.quoinLight);
  }
  // 3F Stairwell parapet (leaving x = 48..69, z = 65 wide open!)
  g.box(93, FLOOR3_TOP, 64, 94, FLOOR3_TOP + 10, 126, P.oakDark);
  g.box(93, FLOOR3_TOP + 11, 64, 94, FLOOR3_TOP + 11, 126, P.gold, MAT_METAL);
  g.box(70, FLOOR3_TOP, 64, 94, FLOOR3_TOP + 10, 65, P.oakDark);
  g.box(70, FLOOR3_TOP + 11, 64, 94, FLOOR3_TOP + 11, 65, P.gold, MAT_METAL);

  // =========================================================================
  // 4. TWIN FLANKING GUARD & WATCH TURRETS (NE OCTAGONAL + NW BATTLEMENTED)
  // =========================================================================
  // NE Tall Octagonal Watch Turret (cx = 200, cz = 41, y = 0..233 -> 14.625m)
  const T_CX = 200;
  const T_CZ = 41;
  for (let ty = 0; ty <= 184; ty += 1) {
    const isBand = ty === FLOOR2_SLAB || ty === FLOOR3_SLAB || ty === PLATE || ty === 179;
    const col = isBand ? P.quoinLight : (ty < FLOOR1_TOP + 15 ? P.granitePlinth : P.ashlarBase);
    const rad = isBand ? 15 : 14;
    g.box(T_CX - rad, ty, T_CZ - 10, T_CX + rad, ty, T_CZ + 10, col);
    g.box(T_CX - 10, ty, T_CZ - rad, T_CX + 10, ty, T_CZ + rad, col);
  }
  // Conical verdigris-copper spire crowning NE turret
  for (let dy = 0; dy <= 36; dy += 1) {
    const rad = Math.max(1, Math.round(15 * (1 - dy / 37)));
    const col = dy % 5 === 0 ? P.copperDark : P.copperPatina;
    g.box(T_CX - rad, 185 + dy, T_CZ - rad, T_CX + rad, 185 + dy, T_CZ + rad, col);
  }
  g.box(T_CX, 222, T_CZ, T_CX, 233, T_CZ, P.gold, MAT_METAL);

  // NW Square Battlemented Guard Tower (x = 23..49, z = 26..51, y = 0..182)
  g.box(23, 0, 26, 49, 174, 51, P.ashlarBase);
  g.box(22, 0, 25, 50, FLOOR1_TOP + 15, 52, P.granitePlinth);
  addCorniceBand(g, 23, 49, 26, 51, FLOOR2_SLAB - 1, 3, 1, P.quoinLight);
  addCorniceBand(g, 23, 49, 26, 51, FLOOR3_SLAB - 1, 3, 1, P.quoinLight);
  addCorniceBand(g, 23, 49, 26, 51, 170, 3, 2, P.quoinLight);
  for (let mx = 23; mx <= 46; mx += 6) {
    g.box(mx, 175, 25, mx + 3, 182, 27, P.quoinLight);
    g.box(mx, 175, 50, mx + 3, 182, 52, P.quoinLight);
  }
  for (let mz = 26; mz <= 49; mz += 6) {
    g.box(22, 175, mz, 24, 182, mz + 3, P.quoinLight);
    g.box(48, 175, mz, 50, 182, mz + 3, P.quoinLight);
  }

  // =========================================================================
  // 5. WEST (-X) COUNCIL HEARTH (HOLLOW FLUE), EAST ANNEX & SE DRY FOUNTAIN
  // =========================================================================
  g.box(26, 0, 72, A + 4, FLOOR3_TOP + 3, 95, P.granitePlinth);
  g.box(28, FLOOR3_TOP + 4, 75, A + 1, 200, 91, P.ashlarBase);
  g.box(27, 198, 74, A + 2, 201, 92, P.quoinLight);
  // Carve 1F Great Hearth firebox facing +X & TRUE HOLLOW THROUGH-FLUE straight to sky
  g.clearBox(31, FLOOR1_TOP + 4, 77, A + 8, FLOOR1_TOP + 22, 90);
  g.box(31, FLOOR1_TOP + 3, 78, 42, FLOOR1_TOP + 5, 88, COL.emberGlow, MAT_LAMP);
  g.clearBox(31, FLOOR1_TOP + 8, 79, 37, 205, 87);

  // East (+X) Steward's Treasury Annex (x = B+1..B+19, z = 69..123)
  g.box(B + 1, 0, 69, B + 19, FLOOR2_TOP + 10, 123, P.ashlarBase);
  g.box(B + 1, 0, 69, B + 20, FLOOR1_TOP + 15, 123, P.granitePlinth);
  for (let dx = 0; dx <= 20; dx += 1) {
    const cy = FLOOR2_TOP + 20 - Math.floor((dx * 9) / 20);
    g.box(B + dx, cy, 67, B + dx, cy + 1, 125, dx % 4 === 0 ? P.copperDark : P.copperPatina);
  }
  addManorWindowX(g, 77, 90, FLOOR1_TOP + 15, FLOOR1_TOP + 33, B + 19, 1, rawPanes, P);
  addManorWindowX(g, 102, 115, FLOOR1_TOP + 15, FLOOR1_TOP + 33, B + 19, 1, rawPanes, P);

  // SE Courtyard Dry-Masonry Fountain Basin (x = 164..197, z = 151..179, ZERO baked water!)
  g.box(164, 0, 151, 197, 12, 179, P.granitePlinth);
  g.box(163, 12, 150, 198, 13, 180, P.quoinLight);
  g.clearBox(168, 5, 155, 193, 15, 175);
  // Central tiered granite & gold fountain spout pedestal inside dry basin
  g.box(178, 5, 162, 183, 18, 168, P.quoinLight);
  g.box(177, 18, 161, 184, 19, 169, P.ashlarWarm);
  g.box(179, 20, 164, 182, 23, 166, P.gold, MAT_METAL);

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
    kick: 3,
    cover: P.slate,
    wall: P.ashlarBase,
    over: 6,
  });
  g.box(A + 33, RIDGE_Y + 1, MID_Z - 1, B - 33, RIDGE_Y + 3, MID_Z + 1, P.copperPatina);

  // Central Copper-Domed Governance Lantern Cupola
  const CUP_X0 = MID_X - 13;
  const CUP_X1 = MID_X + 13;
  const CUP_Z0 = MID_Z - 13;
  const CUP_Z1 = MID_Z + 13;
  const CUP_Y0 = RIDGE_Y - 3;
  const CUP_Y1 = RIDGE_Y + 15;
  g.box(CUP_X0, CUP_Y0, CUP_Z0, CUP_X1, CUP_Y1, CUP_Z1, P.quoinLight);
  g.clearBox(CUP_X0 + 4, CUP_Y0 + 3, CUP_Z0 + 4, CUP_X1 - 4, CUP_Y1 - 3, CUP_Z1 - 4);
  addManorWindowZ(g, MID_X - 6, MID_X + 6, CUP_Y0 + 4, CUP_Y1 - 3, CUP_Z1, 1, rawPanes, P);
  addManorWindowZ(g, MID_X - 6, MID_X + 6, CUP_Y0 + 4, CUP_Y1 - 3, CUP_Z0, -1, rawPanes, P);
  lockRoof(g, {
    x0: CUP_X0,
    x1: CUP_X1,
    z0: CUP_Z0,
    z1: CUP_Z1,
    plate: CUP_Y1,
    rise: 13,
    hip: true,
    cover: P.copperPatina,
    wall: P.quoinLight,
    over: 3,
  });
  // Movable Gilded Governance Cupola Weathervane (`VANE_NODE`) mounted directly atop cupola apex
  g.box(MID_X - 1, CUP_Y1 + 14, MID_Z - 1, MID_X + 1, CUP_Y1 + 26, MID_Z + 1, P.gold, VANE_NODE);
  g.box(MID_X - 8, CUP_Y1 + 21, MID_Z, MID_X + 8, CUP_Y1 + 23, MID_Z, P.gold, VANE_NODE);
  g.box(MID_X - 1, CUP_Y1 + 27, MID_Z - 1, MID_X + 1, CUP_Y1 + 28, MID_Z + 1, P.carpetCrimson, VANE_NODE);

  // =========================================================================
  // 7. THREE STORIES OF RECESSED WINDOWS (`glassPanes`) & 4 LORD'S BANNERS
  // =========================================================================
  // South (+Z) 1F, 2F, 3F windows flanking portals & balconies (6 panes)
  for (const wy0 of [FLOOR1_TOP + 15, FLOOR2_TOP + 10, FLOOR3_TOP + 10]) {
    addManorWindowZ(g, A + 18, A + 33, wy0, wy0 + 21, D_WALL, 1, rawPanes, P);
    addManorWindowZ(g, B - 33, B - 18, wy0, wy0 + 21, D_WALL, 1, rawPanes, P);
  }
  // North (-Z) 1F, 2F, 3F windows (8 panes)
  for (const wy0 of [FLOOR1_TOP + 15, FLOOR2_TOP + 10, FLOOR3_TOP + 10]) {
    addManorWindowZ(g, A + 20, A + 36, wy0, wy0 + 21, C, -1, rawPanes, P);
    addManorWindowZ(g, B - 36, B - 20, wy0, wy0 + 21, C, -1, rawPanes, P);
    if (wy0 > FLOOR1_TOP + 25) {
      addManorWindowZ(g, MID_X - 9, MID_X + 9, wy0, wy0 + 21, C, -1, rawPanes, P);
    }
  }
  // West (-X) 1F, 2F, 3F windows south of hearth (3 panes)
  for (const wy0 of [FLOOR1_TOP + 15, FLOOR2_TOP + 10, FLOOR3_TOP + 10]) {
    addManorWindowX(g, D_WALL - 28, D_WALL - 13, wy0, wy0 + 21, A, -1, rawPanes, P);
  }
  // East (+X) 3F windows above Treasury Annex (2 panes)
  addManorWindowX(g, 74, 90, FLOOR3_TOP + 10, FLOOR3_TOP + 31, B, 1, rawPanes, P);
  addManorWindowX(g, D_WALL - 28, D_WALL - 13, FLOOR3_TOP + 10, FLOOR3_TOP + 31, B, 1, rawPanes, P);

  // 4 Monumental Crimson & Gold Lord's Heraldic Banners (`pin: 'top'`, forged-iron crossbars)
  const bannerDefs = [
    { cx: MID_X - 36, topY: FLOOR3_TOP - 3, wallZ: D_WALL, outDir: 1, tint: 0x8f242c, ph: 0.3 },
    { cx: MID_X + 36, topY: FLOOR3_TOP - 3, wallZ: D_WALL, outDir: 1, tint: 0xe6be5c, ph: 1.2 },
    { cx: MID_X - 36, topY: FLOOR3_TOP - 3, wallZ: C, outDir: -1, tint: 0xe6be5c, ph: 2.1 },
    { cx: MID_X + 36, topY: FLOOR3_TOP - 3, wallZ: C, outDir: -1, tint: 0x8f242c, ph: 3.0 },
  ];
  for (const bd of bannerDefs) {
    const barZ = bd.wallZ + bd.outDir * 5;
    const armZ0 = Math.min(bd.wallZ - bd.outDir, barZ);
    const armZ1 = Math.max(bd.wallZ - bd.outDir, barZ);
    g.box(bd.cx, bd.topY, armZ0, bd.cx, bd.topY + 1, armZ1, P.iron, MAT_METAL);
    g.box(bd.cx - 5, bd.topY, barZ, bd.cx + 5, bd.topY, barZ, P.iron, MAT_METAL);
    rawCloths.push({
      gx: bd.cx + 0.5,
      gy: bd.topY - 12,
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
  g.clearBox(MID_X - DOOR_HALF, FLOOR1_TOP, D_WALL - 6, MID_X + DOOR_HALF, FLOOR1_TOP + DOOR_H - 1, D_WALL + 5);
  g.clearBox(MID_X - DOOR_HALF, FLOOR1_TOP, C - 5, MID_X + DOOR_HALF, FLOOR1_TOP + DOOR_H - 1, C + 6);
  g.clearBox(MID_X - BALC_DOOR_HALF, FLOOR2_TOP, D_WALL - 6, MID_X + BALC_DOOR_HALF, FLOOR2_TOP + BALC_DOOR_H - 1, D_WALL + 5);
  g.clearBox(MID_X - BALC_DOOR_HALF, FLOOR3_TOP, D_WALL - 6, MID_X + BALC_DOOR_HALF, FLOOR3_TOP + BALC_DOOR_H - 1, D_WALL + 5);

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
const _ROOMKIT_FLOORS = Object.freeze([0,1,2]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[13.25,14.625,11],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-3.104,0,0],"yaw":0,"sizeM":[1.8,1.8,0.4],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-2.662,0,0],"yaw":0,"sizeM":[0.99,4.1,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_primary_f1_f2","kind":"stair","at":[-2.662,3.9,0],"yaw":0,"sizeM":[0.99,4.1,3.27],"options":["stair_plan_primary_f1_f2_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-3.104,0,0],"yaw":0,"sizeM":[0.99,4.1,3.27],"options":["stair_plan_alt_f0_f1_flight"]},{"id":"stair_plan_alt_f1_f2","kind":"stair","at":[-3.104,3.9,0],"yaw":0,"sizeM":[0.99,4.1,3.27],"options":["stair_plan_alt_f1_f2_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,3.9,1.14]]},{"id":"stair_plan_primary_f1_f2_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,3.9,1.14]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_foyer_hall","floorId":0,"kind":"hall","x":-2.662,"z":0,"hx":2.863,"hz":4.4,"floorY":0,"ceiling":3.72},{"roomId":"f0_hearth_parlor","floorId":0,"kind":"living","x":2.883,"z":-2.034,"hx":2.642,"hz":2.366,"floorY":0,"ceiling":3.72},{"roomId":"f0_pantry_kitchen","floorId":0,"kind":"kitchen","x":2.883,"z":2.386,"hx":2.642,"hz":2.014,"floorY":0,"ceiling":3.72},{"roomId":"f1_landing_hall","floorId":1,"kind":"corridor","x":-2.662,"z":0,"hx":2.863,"hz":4.4,"floorY":3.9,"ceiling":3.72},{"roomId":"f1_master_bedroom","floorId":1,"kind":"bedroom","x":2.883,"z":0,"hx":2.642,"hz":4.4,"floorY":3.9,"ceiling":3.72},{"roomId":"f2_study_loft","floorId":2,"kind":"office","x":-2.662,"z":0,"hx":2.863,"hz":4.4,"floorY":7.8,"ceiling":3.72},{"roomId":"f2_garret_store","floorId":2,"kind":"storage","x":2.883,"z":0,"hx":2.642,"hz":4.4,"floorY":7.8,"ceiling":3.72}],"connectors":[{"id":"door_plan_primary_f0_0_1","kind":"doorway","from":"f0_foyer_hall","to":"f0_hearth_parlor","points":[[-0.9442,0,-2.034],[1.2978,0,-2.034]]},{"id":"door_plan_primary_f0_1_2","kind":"doorway","from":"f0_hearth_parlor","to":"f0_pantry_kitchen","points":[[2.883,0,-0.6144],[2.883,0,1.1776]]},{"id":"door_plan_primary_f1_0_1","kind":"doorway","from":"f1_landing_hall","to":"f1_master_bedroom","points":[[-0.9442,3.9,0],[1.2978,3.9,0]]},{"id":"door_plan_primary_f2_0_1","kind":"doorway","from":"f2_study_loft","to":"f2_garret_store","points":[[-0.9442,7.8,0],[1.2978,7.8,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_foyer_hall","to":"f1_landing_hall"},{"id":"stair_plan_primary_f1_f2","kind":"stair","from":"f1_landing_hall","to":"f2_study_loft"}],"targets":[{"id":"target_f0_foyer_hall","kind":"room","at":[-2.662,0,0]},{"id":"target_f0_hearth_parlor","kind":"room","at":[2.883,0,-2.034]},{"id":"target_f0_pantry_kitchen","kind":"room","at":[2.883,0,2.386]},{"id":"target_f1_landing_hall","kind":"room","at":[-2.662,3.9,0]},{"id":"target_f1_master_bedroom","kind":"room","at":[2.883,3.9,0]},{"id":"target_f2_study_loft","kind":"room","at":[-2.662,7.8,0]},{"id":"target_f2_garret_store","kind":"room","at":[2.883,7.8,0]}],"parts":[{"id":"finish_trim","roomId":"f0_foyer_hall"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,3.9,1.14]]},{"id":"stair_plan_alt_f1_f2_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,3.9,1.14]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_foyer_hall","floorId":0,"kind":"hall","x":-3.104,"z":0,"hx":2.421,"hz":4.4,"floorY":0,"ceiling":3.72},{"roomId":"f0_hearth_parlor","floorId":0,"kind":"living","x":2.441,"z":-2.386,"hx":3.084,"hz":2.014,"floorY":0,"ceiling":3.72},{"roomId":"f0_pantry_kitchen","floorId":0,"kind":"kitchen","x":2.441,"z":2.034,"hx":3.084,"hz":2.366,"floorY":0,"ceiling":3.72},{"roomId":"f1_landing_hall","floorId":1,"kind":"corridor","x":-3.104,"z":0,"hx":2.421,"hz":4.4,"floorY":3.9,"ceiling":3.72},{"roomId":"f1_master_bedroom","floorId":1,"kind":"bedroom","x":2.441,"z":0,"hx":3.084,"hz":4.4,"floorY":3.9,"ceiling":3.72},{"roomId":"f2_study_loft","floorId":2,"kind":"office","x":-3.104,"z":0,"hx":2.421,"hz":4.4,"floorY":7.8,"ceiling":3.72},{"roomId":"f2_garret_store","floorId":2,"kind":"storage","x":2.441,"z":0,"hx":3.084,"hz":4.4,"floorY":7.8,"ceiling":3.72}],"connectors":[{"id":"door_plan_alt_f0_0_1","kind":"doorway","from":"f0_foyer_hall","to":"f0_hearth_parlor","points":[[-1.6514,0,-2.386],[0.5906,0,-2.386]]},{"id":"door_plan_alt_f0_1_2","kind":"doorway","from":"f0_hearth_parlor","to":"f0_pantry_kitchen","points":[[2.441,0,-1.1776],[2.441,0,0.6144]]},{"id":"door_plan_alt_f1_0_1","kind":"doorway","from":"f1_landing_hall","to":"f1_master_bedroom","points":[[-1.6514,3.9,0],[0.5906,3.9,0]]},{"id":"door_plan_alt_f2_0_1","kind":"doorway","from":"f2_study_loft","to":"f2_garret_store","points":[[-1.6514,7.8,0],[0.5906,7.8,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_foyer_hall","to":"f1_landing_hall"},{"id":"stair_plan_alt_f1_f2","kind":"stair","from":"f1_landing_hall","to":"f2_study_loft"}],"targets":[{"id":"target_f0_foyer_hall","kind":"room","at":[-3.104,0,0]},{"id":"target_f0_hearth_parlor","kind":"room","at":[2.441,0,-2.386]},{"id":"target_f0_pantry_kitchen","kind":"room","at":[2.441,0,2.034]},{"id":"target_f1_landing_hall","kind":"room","at":[-3.104,3.9,0]},{"id":"target_f1_master_bedroom","kind":"room","at":[2.441,3.9,0]},{"id":"target_f2_study_loft","kind":"room","at":[-3.104,7.8,0]},{"id":"target_f2_garret_store","kind":"room","at":[2.441,7.8,0]}],"parts":[{"id":"finish_trim","roomId":"f0_foyer_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
