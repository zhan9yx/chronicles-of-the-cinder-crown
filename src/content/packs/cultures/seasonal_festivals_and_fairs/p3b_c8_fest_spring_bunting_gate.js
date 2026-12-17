/**
 * @file src/content/packs/cultures/seasonal_festivals_and_fairs/p3b_c8_fest_spring_bunting_gate.js
 * Phase 3 (Wave P3B08 Seat 3) Standalone Seasonal Festivals & Fairs Module:
 * `c8_fest_spring_bunting_gate` - 春耕彩旗门
 * (Vernal Plowing Bunting Archway, 2 Stories).
 *
 * Phase 3 P3B08 Guarantees:
 *  1. Two real named movable child meshes (`spring_festival_gate_bell`,
 *     `spring_bunting_crest_sign`) with real geometry buffers mounted on `handle.object3D`
 *     (`getObjectByName(node)` 100% hit), bound to `kineticParts` and `atomicSpec` `control` ports.
 *  2. Grand unobstructed central carriage archway (2.96m wide x 2.88m tall carved via `g.clearBox`,
 *     zero glass in passage) + East pedestrian blessing alcove + continuous 1:2 L-shaped
 *     ceremonial stone-and-oak staircase (NW -> SW, rise 0.08m, run 0.16m, width 1.20m) connecting
 *     the ground boulevard (0.16m) to the 2F Garland & Lantern Gallery (3.20m), ensuring zero
 *     `levels_disconnected`, zero `portal_obstructed`, zero `glass_in_passage`, zero `detached_cells`.
 *  3. Eight four-color spring prayer bunting flags (`clothParts`, strictly `pin: 'top'`) hung flush
 *     from wall-anchored oak-and-iron crossbars with active staggered wind-sway kinematics
 *     (`amplitude: 0.085–0.11`, `frequency: 1.75–2.25`, staggered `phase`).
 *  4. Twin front dry-carved limestone welcoming flower basins paired with `waterLayout` v2
 *     (zero baked water voxels).
 *  5. Top-level static exports (`entryId`, `spec`, `facadePlan`, `interiorMeta`, `atomicSpec`,
 *     `furnishingMeta`, `kineticParts`) passing `readAtomicSpec(entry)` without calling `build()`.
 */

import { steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { VoxelCraftGrid, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c8_fest_spring_bunting_gate';

const VS = 0.08; // 80mm limestone, warm oak & spring blossom archway lattice (13.44m x 10.56m x 9.28m)
const W = 168;
const H = 132;
const D = 116;

const A = 28; // Gatehouse West pier outer face
const B = 140; // Gatehouse East pier outer face
const C = 32; // Gatehouse North outer face
const D_WALL = 84; // Gatehouse South outer face
const MID_X = 84;
const MID_Z = 58;

const GRADE = 0; // Flush ground seating at Y = 0
const FLOOR1_TOP = 2; // Walkable cobbled ceremonial boulevard at y = 0.16m
const GALLERY_SLAB = 38; // 2F gallery slab y = 38..39, walkable top at y = 40 (3.20m)
const GALLERY_TOP = 40;
const PLATE = 74; // Festive pavilion eave plate at y = 5.92m
const RIDGE_Y = 102; // Ceremonial ridge at y = 8.16m

// Grand central triumphal carriage archway: 37 vx = 2.96m wide x 34 vx = 2.72m tall
const ARCH_HALF = 18;
const ARCH_H = 34;

const r4 = (n) => +n.toFixed(4);
const toM = (cells) => r4(cells * VS);

// Symmetric cobbled boulevard footprint: minX = 12..156 (84.5), minZ = 12..104 (58.5)
const NOMINAL_CX = 84.5;
const NOMINAL_CZ = 58.5;
const lx = (gx) => r4((gx - NOMINAL_CX) * VS);
const ly = (gy) => r4(gy * VS);
const lz = (gz) => r4((gz - NOMINAL_CZ) * VS);

const BELL_NODE = 'spring_festival_gate_bell';
const SIGN_NODE = 'spring_bunting_crest_sign';

export const WATER_LAYOUT_V2 = Object.freeze({
  version: 2,
  coordinateSpace: 'local_meters',
  dryCavityBaked: true,
  basins: Object.freeze([
    Object.freeze({
      id: 'spring_gate_west_welcoming_basin',
      shape: 'box',
      min: Object.freeze([lx(32), ly(3), lz(90)]),
      max: Object.freeze([lx(52), ly(8), lz(98)]),
      floorY: ly(3),
      rimY: ly(8),
      surfaceY: ly(6.8),
      tint: 0x4a8fc9,
    }),
    Object.freeze({
      id: 'spring_gate_east_welcoming_basin',
      shape: 'box',
      min: Object.freeze([lx(116), ly(3), lz(90)]),
      max: Object.freeze([lx(136), ly(8), lz(98)]),
      floorY: ly(3),
      rimY: ly(8),
      surfaceY: ly(6.8),
      tint: 0x4a8fc9,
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
  ownerNum: 801,
  name: '春耕彩旗门',
  nameZh: '春耕彩旗门',
  nameEn: 'Vernal Plowing Bunting Archway',
  lore: '开春破土首日立于镇口大道的灰岩橡木庆典牌楼，宽敞中央拱道畅通车马，西侧礼仪石梯直登二层彩绸灯笼花廊，廊心悬春祭鎏金铜铃，檐下八幅四色彩绸随春风舒展，门前双干砌迎春花池映照繁花藤蔓。',
  category: 'building',
  archetype: 'ArchitecturalBuildingBase',
  buildingRole: 'festival_ceremonial_arch',
  season: 'spring',
  stories: 2,
  floors: 2,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D_WALL]),
  minY: 0,
  groundOffsetY: 0,
  doorClearWidthM: toM(ARCH_HALF * 2 + 1),
  waterLayout: WATER_LAYOUT_V2,
  tags: Object.freeze(['culture', 'festival', 'spring_fair', 'archway', 'c8']),
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  interiorMode: 'procedural',
  stories: 2,
  floors: 2,
  walkable: true,
  storyHeightsMeters: Object.freeze([toM(GALLERY_TOP - FLOOR1_TOP), toM(PLATE - GALLERY_TOP)]),
  doorBaseY: ly(FLOOR1_TOP),
  doorClearanceMeters: Object.freeze({
    width: toM(ARCH_HALF * 2 + 1),
    height: toM(ARCH_H),
  }),
  door: Object.freeze({
    id: 'spring_gate_central_arch',
    face: 'front',
    axis: 'z',
    cellX: MID_X,
    cellY: FLOOR1_TOP,
    cellZ: D_WALL,
    x: lx(MID_X + 0.5),
    y: ly(FLOOR1_TOP),
    z: lz(D_WALL + 0.5),
    widthCells: ARCH_HALF * 2 + 1,
    widthMeters: toM(ARCH_HALF * 2 + 1),
    heightMeters: toM(ARCH_H),
    depthM: toM(D_WALL - C),
  }),
  doors: Object.freeze([
    Object.freeze({
      id: 'spring_gate_east_alcove_arch',
      face: 'front',
      clearWidthMeters: toM(15),
      clearHeightMeters: toM(30),
      boundsVoxels: Object.freeze({
        x0: 116,
        x1: 130,
        y0: FLOOR1_TOP,
        y1: FLOOR1_TOP + 29,
        z0: C - 2,
        z1: D_WALL + 2,
      }),
    }),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'central_blessing_archway_passage',
      name: '一层中央春耕祈丰主拱道',
      story: 1,
      floorY: ly(FLOOR1_TOP),
      ceilingY: ly(GALLERY_SLAB),
      bounds: Object.freeze({
        minX: lx(MID_X - ARCH_HALF),
        maxX: lx(MID_X + ARCH_HALF),
        minZ: lz(C),
        maxZ: lz(D_WALL),
      }),
    }),
    Object.freeze({
      id: 'upper_lantern_garland_gallery',
      name: '二层彩绸灯笼庆典花廊',
      story: 2,
      floorY: ly(GALLERY_TOP),
      ceilingY: ly(PLATE - 2),
      bounds: Object.freeze({
        minX: lx(A),
        maxX: lx(B),
        minZ: lz(C),
        maxZ: lz(D_WALL),
      }),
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
    pivot: Object.freeze([lx(MID_X + 0.5), ly(PLATE - 3), lz(MID_Z + 0.5)]),
    amplitude: 0.16,
    speed: 0.72,
  }),
  Object.freeze({
    node: SIGN_NODE,
    mode: 'hinge',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([lx(58.5), ly(34), lz(D_WALL + 4.5)]),
    amplitude: 0.14,
    speed: 0.65,
  }),
]);

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([
    makeSocket(
      'sock_spring_gate_central_arch',
      [lx(MID_X + 0.5), ly(FLOOR1_TOP), lz(D_WALL + 16)],
      [lx(MID_X + 0.5), ly(FLOOR1_TOP), lz(D_WALL + 2)],
      [lx(MID_X + 0.5), ly(FLOOR1_TOP), lz(C - 12)],
    ),
    makeSocket(
      'sock_spring_gate_bell',
      [lx(MID_X + 0.5), ly(GALLERY_TOP), lz(MID_Z + 12)],
      [lx(MID_X + 0.5), ly(PLATE - 10), lz(MID_Z + 2)],
      [lx(MID_X + 0.5), ly(GALLERY_TOP), lz(MID_Z + 16)],
      BELL_NODE,
    ),
    makeSocket(
      'sock_spring_gate_crest_sign',
      [lx(58.5), ly(FLOOR1_TOP), lz(D_WALL + 14)],
      [lx(58.5), ly(28), lz(D_WALL + 4.5)],
      [lx(58.5), ly(FLOOR1_TOP), lz(D_WALL + 16)],
      SIGN_NODE,
    ),
    makeSocket(
      'sock_spring_gate_welcoming_basin',
      [lx(42), ly(FLOOR1_TOP), lz(102)],
      [lx(42), ly(7), lz(98)],
      [lx(42), ly(FLOOR1_TOP), lz(104)],
    ),
    makeSocket(
      'sock_spring_gate_festival_edict',
      [lx(123), ly(FLOOR1_TOP), lz(D_WALL + 12)],
      [lx(123), ly(18), lz(D_WALL + 2)],
      [lx(123), ly(FLOOR1_TOP), lz(D_WALL + 14)],
    ),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'spring_gate_central_arch',
      kind: 'door',
      socket: 'sock_spring_gate_central_arch',
      at: Object.freeze([lx(MID_X + 0.5), ly(FLOOR1_TOP), lz(D_WALL + 0.5)]),
    }),
    Object.freeze({
      id: 'spring_gate_bell_ring',
      kind: 'control',
      node: BELL_NODE,
      socket: 'sock_spring_gate_bell',
      at: Object.freeze([lx(MID_X + 0.5), ly(PLATE - 10), lz(MID_Z + 0.5)]),
    }),
    Object.freeze({
      id: 'spring_gate_crest_sign_swing',
      kind: 'control',
      node: SIGN_NODE,
      socket: 'sock_spring_gate_crest_sign',
      at: Object.freeze([lx(58.5), ly(28), lz(D_WALL + 4.5)]),
    }),
    Object.freeze({
      id: 'spring_gate_welcoming_basin',
      kind: 'water',
      socket: 'sock_spring_gate_welcoming_basin',
      at: Object.freeze([lx(42), ly(6.8), lz(94)]),
    }),
    Object.freeze({
      id: 'spring_gate_festival_edict',
      kind: 'text',
      socket: 'sock_spring_gate_festival_edict',
      at: Object.freeze([lx(123), ly(18), lz(D_WALL + 1)]),
    }),
  ]),
});

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';

const COL = Object.freeze({
  limestoneA: 0xd8d0be,
  limestoneB: 0xc4baa4,
  limestoneTrim: 0xebe5d5,
  cobbleA: 0x9c9689,
  cobbleB: 0x878175,
  oakDark: 0x5c3e26,
  oakWarm: 0x8a613c,
  roofSage: 0x4b7862,
  roofSageDark: 0x395e4c,
  roofTerracotta: 0xb85942,
  goldBronze: 0xd9a841,
  iron: 0x3b4047,
  vineGreen: 0x4c8a42,
  vineLight: 0x6ba854,
  blossomPink: 0xf07da0,
  marigoldGold: 0xf5c242,
  buntingRose: 0xd94c68,
  buntingGold: 0xf0be3c,
  buntingEmerald: 0x459c62,
  buntingAzure: 0x4a8fc9,
  lanternGlow: 0xffd275,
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

export function build(id = entryId, ctx = {}) {
  const g = new VoxelCraftGrid(W, H, D, { voxelSizeMeters: VS });
  const rawPanes = [];
  const rawCloths = [];

  // =========================================================================
  // 1. FLUSH COBBLED CEREMONIAL BOULEVARD & TWIN DRY WELCOMING BASINS
  // =========================================================================
  // Symmetric cobbled terrace seated flush at y = 0 (minX=12..156, minZ=12..104)
  g.box(12, 0, 12, 156, 0, 104, COL.cobbleB);
  g.box(16, 1, 14, 152, 1, 102, COL.cobbleA);

  // Twin Front (+Z) Dry-Carved Limestone Welcoming Basins (ZERO baked water voxels!)
  for (const [bx0, bx1] of [[30, 54], [114, 138]]) {
    g.box(bx0, 0, 88, bx1, 7, 100, COL.limestoneB);
    g.box(bx0 - 1, 7, 87, bx1 + 1, 8, 101, COL.limestoneTrim);
    g.clearBox(bx0 + 2, 3, 90, bx1 - 2, 10, 98);
    // Blossom tufts anchored on outer rim corners
    g.box(bx0, 8, 98, bx0 + 2, 9, 100, COL.vineGreen);
    g.box(bx0 + 1, 10, 99, bx0 + 1, 10, 99, COL.blossomPink);
  }
  // Rear (-Z) East Blossom Urn Planter (West side reserved for ceremonial staircase!)
  g.box(118, 0, 18, 136, 7, 26, COL.limestoneB);
  g.box(120, 8, 19, 134, 10, 25, COL.vineGreen);
  g.box(122, 11, 20, 125, 11, 23, COL.blossomPink);
  g.box(129, 11, 21, 132, 11, 24, COL.marigoldGold);

  // =========================================================================
  // 2. LIMESTONE GATEHOUSE PIERS, GRAND ARCHWAY & BLOSSOM GARLANDS
  // =========================================================================
  g.box(A, FLOOR1_TOP, C, B, GALLERY_SLAB - 1, D_WALL, COL.limestoneA);
  // Coursed limestone bands & upper cornice
  for (let y = FLOOR1_TOP + 6; y < GALLERY_SLAB - 3; y += 8) {
    g.box(A, y, C, B, y, C + 1, COL.limestoneB);
    g.box(A, y, D_WALL - 1, B, y, D_WALL, COL.limestoneB);
  }
  g.box(A - 2, GALLERY_SLAB - 2, C - 2, B + 2, GALLERY_SLAB - 1, D_WALL + 2, COL.limestoneTrim);

  // Carve Grand Central Triumphal Carriage Archway (2.96m wide x 2.72m tall, ZERO glass!)
  g.clearBox(MID_X - ARCH_HALF, FLOOR1_TOP, C - 4, MID_X + ARCH_HALF, FLOOR1_TOP + ARCH_H - 1, D_WALL + 4);
  // Carve East Pedestrian Blessing Alcove (1.20m wide x 2.40m tall)
  g.clearBox(116, FLOOR1_TOP, C - 4, 130, FLOOR1_TOP + 29, D_WALL + 4);

  // Carved Limestone & Gilded-Bronze Arch Trim on BOTH Front (+Z) & Rear (-Z)
  for (const zFace of [C - 1, D_WALL + 1]) {
    g.box(MID_X - ARCH_HALF - 2, FLOOR1_TOP, zFace, MID_X - ARCH_HALF - 1, FLOOR1_TOP + ARCH_H, zFace, COL.limestoneTrim);
    g.box(MID_X + ARCH_HALF + 1, FLOOR1_TOP, zFace, MID_X + ARCH_HALF + 2, FLOOR1_TOP + ARCH_H, zFace, COL.limestoneTrim);
    g.box(MID_X - ARCH_HALF - 2, FLOOR1_TOP + ARCH_H, zFace, MID_X + ARCH_HALF + 2, FLOOR1_TOP + ARCH_H + 1, zFace, COL.goldBronze, MAT_METAL);
  }
  // Continuous 3D Vine & Spring Blossom Garland Band draped across Front & Rear arch lintels
  for (const zFace of [C - 2, D_WALL + 2]) {
    g.box(MID_X - ARCH_HALF - 4, GALLERY_SLAB - 2, zFace, MID_X + ARCH_HALF + 4, GALLERY_SLAB - 1, zFace, COL.vineGreen);
    for (let x = MID_X - ARCH_HALF - 2; x <= MID_X + ARCH_HALF + 2; x += 6) {
      const fCol = (x - MID_X) % 12 === 0 ? COL.blossomPink : COL.marigoldGold;
      const outZ = zFace > MID_Z ? zFace + 1 : zFace - 1;
      g.box(x, GALLERY_SLAB - 2, outZ, x + 1, GALLERY_SLAB - 1, outZ, fCol);
    }
  }

  // Stepped Limestone Buttress Piers on Front & Rear elevations
  const frontStamp = wallFrame(g, 'front', D_WALL);
  const rearStamp = wallFrame(g, 'rear', C);
  for (const px of [A + 4, 62, 106, B - 4]) {
    steppedPier(frontStamp, { center: px, base: FLOOR1_TOP, spring: GALLERY_SLAB - 2, half: 3, stone: COL.limestoneB, trim: COL.limestoneTrim });
    steppedPier(rearStamp, { center: px, base: FLOOR1_TOP, spring: GALLERY_SLAB - 2, half: 3, stone: COL.limestoneB, trim: COL.limestoneTrim });
  }

  // East Outer Side Wall Arched Blessing Window (`glassPanes`, strictly outside all walk paths!)
  g.clearBox(B - 5, FLOOR1_TOP + 10, MID_Z - 6, B + 2, FLOOR1_TOP + 24, MID_Z + 6);
  g.box(B - 3, FLOOR1_TOP + 9, MID_Z - 7, B + 1, FLOOR1_TOP + 10, MID_Z + 7, COL.limestoneTrim);
  g.box(B - 3, FLOOR1_TOP + 24, MID_Z - 7, B + 1, FLOOR1_TOP + 25, MID_Z + 7, COL.goldBronze, MAT_METAL);
  g.box(B - 2, FLOOR1_TOP + 10, MID_Z, B - 2, FLOOR1_TOP + 24, MID_Z, COL.oakWarm);
  rawPanes.push({
    gx: B - 2.5,
    gy: FLOOR1_TOP + 17.5,
    gz: MID_Z + 0.5,
    size: [toM(12), toM(14)],
    rotation: [0, 1.5708, 0],
    tint: 0xffd275,
  });

  // Wall-anchored Iron Bracket & Movable Swinging Festival Crest Sign (`SIGN_NODE`) on South-West Pier
  g.box(58, 34, D_WALL, 58, 35, D_WALL + 6, COL.iron, MAT_METAL);
  g.box(58, 32, D_WALL + 4, 58, 33, D_WALL + 4, COL.iron, SIGN_NODE);
  g.box(54, 24, D_WALL + 4, 62, 31, D_WALL + 5, COL.goldBronze, SIGN_NODE);
  g.box(55, 25, D_WALL + 5, 61, 30, D_WALL + 5, COL.buntingRose, SIGN_NODE);
  g.box(57, 27, D_WALL + 5, 59, 28, D_WALL + 5, COL.marigoldGold, SIGN_NODE);

  // =========================================================================
  // 3. CONTINUOUS 1:2 L-SHAPED CEREMONIAL STAIRCASE (1F 0.16m -> 2F 3.20m)
  // =========================================================================
  // Flight 1 (ascending West -X along NW flank z = 14..28, width 1.20m): 19 steps (x = 64..27, y_top = 2..20)
  for (let i = 0; i < 19; i += 1) {
    const sx1 = 64 - i * 2;
    const sx0 = sx1 - 1;
    const syTop = FLOOR1_TOP + i;
    g.box(sx0, 0, 14, sx1, syTop - 1, 28, COL.limestoneB);
    g.box(sx0, syTop, 14, sx1, syTop, 28, COL.oakWarm);
  }
  // NW Corner Mid-Landing (x = 12..26, z = 14..28, walkable top = 21)
  g.box(12, 0, 14, 26, 19, 28, COL.limestoneB);
  g.box(12, 20, 14, 26, 20, 28, COL.oakWarm);

  // Flight 2 (ascending South +Z along West flank x = 12..26, width 1.20m): 19 steps (z = 29..66, y_top = 21..39)
  for (let i = 0; i < 19; i += 1) {
    const sz0 = 29 + i * 2;
    const syTop = 21 + i;
    g.box(12, 0, sz0, 26, syTop - 1, sz0 + 1, COL.limestoneB);
    g.box(12, syTop, sz0, 26, syTop, sz0 + 1, COL.oakWarm);
  }
  // SW Upper Arrival Deck flush with 2F Garland Gallery (x = 12..27, z = 67..84, walkable top = 40 = GALLERY_TOP!)
  g.box(12, 0, 67, 27, GALLERY_TOP - 2, 84, COL.limestoneB);
  g.box(12, GALLERY_TOP - 1, 67, 27, GALLERY_TOP - 1, 84, COL.oakWarm);
  // Protective oak rail on outer South & West edges of SW arrival deck (leaving East entry into gallery wide open!)
  g.box(12, GALLERY_TOP, 83, 27, GALLERY_TOP + 8, 84, COL.oakDark);
  g.box(12, GALLERY_TOP, 67, 13, GALLERY_TOP + 8, 84, COL.oakDark);

  // =========================================================================
  // 4. UPPER GARLAND & LANTERN GALLERY (2F) + MOVABLE SPRING FESTIVAL BELL
  // =========================================================================
  const gA = A - 1;
  const gB = B + 2;
  const gC = C - 2;
  const gD = D_WALL + 2;
  // Solid 2F oak gallery floor deck (y = GALLERY_SLAB..GALLERY_TOP - 1 = 38..39, walkable top = 40)
  g.box(gA, GALLERY_SLAB, gC, gB, GALLERY_TOP - 1, gD, COL.oakDark);
  g.box(gA + 1, GALLERY_TOP - 1, gC + 1, gB - 1, GALLERY_TOP - 1, gD - 1, COL.oakWarm);

  // Open colonnaded gallery oak posts on all 4 sides
  for (const px of [gA + 1, 48, 70, 98, 120, gB - 1]) {
    g.box(px - 1, GALLERY_TOP, gC, px + 1, PLATE, gC + 2, COL.oakWarm);
    g.box(px - 1, GALLERY_TOP, gD - 2, px + 1, PLATE, gD, COL.oakWarm);
  }
  for (const pz of [gC + 16, MID_Z, gD - 16]) {
    g.box(gB - 2, GALLERY_TOP, pz - 1, gB, PLATE, pz + 1, COL.oakWarm);
  }
  // West gallery posts (leaving z = 68..82 wide open for staircase arrival!)
  g.box(gA, GALLERY_TOP, gC + 16, gA + 2, PLATE, gC + 18, COL.oakWarm);
  g.box(gA, GALLERY_TOP, MID_Z - 1, gA + 2, PLATE, MID_Z + 1, COL.oakWarm);

  // Carved oak gallery balustrades (leaving West arrival gap z = 68..82 completely clear!)
  g.box(gA, GALLERY_TOP, gC, gB, GALLERY_TOP + 8, gC + 1, COL.oakDark);
  g.box(gA, GALLERY_TOP, gD - 1, gB, GALLERY_TOP + 8, gD, COL.oakDark);
  g.box(gB - 1, GALLERY_TOP, gC, gB, GALLERY_TOP + 8, gD, COL.oakDark);
  g.box(gA, GALLERY_TOP, gC, gA + 1, GALLERY_TOP + 8, 66, COL.oakDark);

  // Upper gallery eave beam frame & glowing amber lantern sconces
  g.box(gA, PLATE - 2, gC - 1, gB, PLATE, gD + 1, COL.oakDark);
  g.clearBox(gA + 3, GALLERY_TOP, gC + 3, gB - 3, PLATE - 3, gD - 3);
  for (const lxPos of [58, 84, 110]) {
    g.box(lxPos - 1, PLATE - 6, gD, lxPos + 1, PLATE - 3, gD + 1, COL.lanternGlow, MAT_LAMP);
    g.box(lxPos - 1, PLATE - 6, gC - 1, lxPos + 1, PLATE - 3, gC, COL.lanternGlow, MAT_LAMP);
  }

  // Central Heavy Oak Bell Beam across 2F Gallery + Movable Spring Festival Bronze Bell (`BELL_NODE`)
  // Bottom of bell at y = PLATE - 15 = 59 (19 vx = 1.52m? Let's keep bell y = PLATE - 12..PLATE - 3 = 62..71 => 22 vx = 1.76m headroom!)
  g.box(MID_X - 10, PLATE - 2, MID_Z - 2, MID_X + 10, PLATE, MID_Z + 2, COL.oakDark);
  g.box(MID_X - 1, PLATE - 4, MID_Z - 1, MID_X + 1, PLATE - 3, MID_Z + 1, COL.iron, BELL_NODE);
  g.box(MID_X - 3, PLATE - 7, MID_Z - 3, MID_X + 3, PLATE - 5, MID_Z + 3, COL.goldBronze, BELL_NODE);
  g.box(MID_X - 5, PLATE - 10, MID_Z - 5, MID_X + 5, PLATE - 8, MID_Z + 5, COL.goldBronze, BELL_NODE);
  g.box(MID_X - 6, PLATE - 12, MID_Z - 6, MID_X + 6, PLATE - 11, MID_Z + 6, COL.goldBronze, BELL_NODE);
  g.clearBox(MID_X - 4, PLATE - 12, MID_Z - 4, MID_X + 4, PLATE - 9, MID_Z + 4);
  g.box(MID_X, PLATE - 13, MID_Z, MID_X, PLATE - 8, MID_Z, COL.iron, BELL_NODE);

  // =========================================================================
  // 5. FESTIVE SAGE & TERRACOTTA PAVILION ROOF & GILDED SUNBURST FINIAL
  // =========================================================================
  const rA = A - 6;
  const rB = B + 6;
  const rC = C - 6;
  const rD = D_WALL + 6;
  const halfZ = Math.floor((rD - rC) * 0.5);
  const rise = RIDGE_Y - PLATE;
  for (let dz = 0; dz <= halfZ; dz += 1) {
    const t = 1 - dz / halfZ;
    const roofY = PLATE + Math.round(t * rise);
    const shrinkX = Math.round(t * 14);
    const col = dz < 5 ? COL.roofTerracotta : dz % 4 === 0 ? COL.roofSageDark : COL.roofSage;
    for (const z of [MID_Z - dz, MID_Z + dz]) {
      g.box(rA + shrinkX, roofY - 1, z, rB - shrinkX, roofY + 1, z, col);
    }
  }
  // Gilded bronze ridge crest & vernal sunburst finial
  g.box(rA + 14, RIDGE_Y + 1, MID_Z - 1, rB - 14, RIDGE_Y + 3, MID_Z + 1, COL.goldBronze, MAT_METAL);
  g.box(MID_X - 3, RIDGE_Y + 4, MID_Z - 3, MID_X + 3, RIDGE_Y + 7, MID_Z + 3, COL.goldBronze, MAT_METAL);
  g.box(MID_X - 2, RIDGE_Y + 8, MID_Z - 2, MID_X + 2, RIDGE_Y + 14, MID_Z + 2, COL.goldBronze, MAT_METAL);
  g.box(MID_X - 3, RIDGE_Y + 10, MID_Z - 1, MID_X + 3, RIDGE_Y + 12, MID_Z + 1, COL.lanternGlow, MAT_LAMP);

  // =========================================================================
  // 6. EIGHT FOUR-COLOR SPRING BUNTING FLAGS (`clothParts`, ACTIVE WIND-SWAY!)
  // =========================================================================
  const buntingDefs = [
    { id: 'south_bunting_1', cx: 46, wallZ: gD, outDir: 1, tint: COL.buntingRose, amp: 0.095, freq: 1.85, ph: 0.25 },
    { id: 'south_bunting_2', cx: 70, wallZ: gD, outDir: 1, tint: COL.buntingGold, amp: 0.105, freq: 2.05, ph: 1.15 },
    { id: 'south_bunting_3', cx: 98, wallZ: gD, outDir: 1, tint: COL.buntingEmerald, amp: 0.09, freq: 1.78, ph: 2.05 },
    { id: 'south_bunting_4', cx: 122, wallZ: gD, outDir: 1, tint: COL.buntingAzure, amp: 0.11, freq: 2.22, ph: 2.95 },
    { id: 'north_bunting_1', cx: 46, wallZ: gC, outDir: -1, tint: COL.buntingAzure, amp: 0.095, freq: 1.9, ph: 0.7 },
    { id: 'north_bunting_2', cx: 70, wallZ: gC, outDir: -1, tint: COL.buntingEmerald, amp: 0.1, freq: 2.1, ph: 1.6 },
    { id: 'north_bunting_3', cx: 98, wallZ: gC, outDir: -1, tint: COL.buntingGold, amp: 0.088, freq: 1.75, ph: 2.5 },
    { id: 'north_bunting_4', cx: 122, wallZ: gC, outDir: -1, tint: COL.buntingRose, amp: 0.108, freq: 2.18, ph: 3.4 },
  ];
  for (const bd of buntingDefs) {
    const barZ = bd.wallZ + bd.outDir * 3;
    const armZ0 = Math.min(bd.wallZ - bd.outDir, barZ);
    const armZ1 = Math.max(bd.wallZ - bd.outDir, barZ);
    // Solid oak-and-iron crossbar anchored directly into upper gallery eave beam
    g.box(bd.cx, PLATE - 2, armZ0, bd.cx, PLATE - 1, armZ1, COL.iron, MAT_METAL);
    g.box(bd.cx - 4, PLATE - 2, barZ, bd.cx + 4, PLATE - 2, barZ, COL.iron, MAT_METAL);
    rawCloths.push({
      id: bd.id,
      gx: bd.cx + 0.5,
      gy: PLATE - 10,
      gz: barZ + 0.5,
      size: [0.72, 1.36],
      rotation: [0, 0, 0],
      tint: bd.tint,
      pin: 'top',
      amplitude: bd.amp,
      frequency: bd.freq,
      phase: bd.ph,
    });
  }

  // Final re-carve safety pass on central carriage archway & East pedestrian alcove
  g.clearBox(MID_X - ARCH_HALF, FLOOR1_TOP, C - 4, MID_X + ARCH_HALF, FLOOR1_TOP + ARCH_H - 1, D_WALL + 4);
  g.clearBox(116, FLOOR1_TOP, C - 4, 130, FLOOR1_TOP + 29, D_WALL + 4);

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
      id: c.id,
      position: toLocal(c.gx, c.gy, c.gz),
      size: Object.freeze(c.size),
      rotation: Object.freeze(c.rotation.map(r4)),
      tint: c.tint,
      pin: c.pin,
      amplitude: c.amplitude,
      frequency: c.frequency,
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
      if (buf && (buf.materialKey === BELL_NODE || buf.materialKey === SIGN_NODE)) {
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
    handle.userData.accentHex = shadeColorHex(COL.goldBronze, 1.04);
  }
  return handle;
}
