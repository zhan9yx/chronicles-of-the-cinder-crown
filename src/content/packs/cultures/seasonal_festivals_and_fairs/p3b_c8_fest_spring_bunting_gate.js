/**
 * @file src/content/packs/cultures/seasonal_festivals_and_fairs/p3b_c8_fest_spring_bunting_gate.js
 * Phase 3 (Wave U1F17 Variant B 0.0625m) Standalone Seasonal Festivals & Fairs Module:
 * `c8_fest_spring_bunting_gate` - 春耕彩旗门
 * (Vernal Plowing Bunting Archway, 2 Stories).
 *
 * Variant B 6.25cm Guarantees (`VS = 0.0625m`, `S = 1.28`):
 *  1. Two real named movable child meshes (`spring_festival_gate_bell`,
 *     `spring_bunting_crest_sign`) with real geometry buffers mounted on `handle.object3D`
 *     (`getObjectByName(node)` 100% hit), bound to `kineticParts` and `atomicSpec` `control` ports.
 *  2. Grand unobstructed central carriage archway (`2.9375m` wide x `2.75m` tall, framed by
 *     `ArchitecturalRelief.js` `archRing` voussoirs and carved via `g.clearBox`, zero glass in
 *     passage) + East pedestrian blessing alcove (`archRing`-framed) + continuous 1:2 L-shaped
 *     ceremonial stone-and-oak staircase connecting the ground boulevard (`0.1875m`) to the 2F
 *     Garland & Lantern Gallery (`3.1875m`).
 *  3. Full `VoxelV3SurfaceCraft.js` `paint()` surface craft across all limestone, oak, cobble,
 *     sage/terracotta roof, and gilded bronze surfaces, plus 6.25cm `steppedPier` pilasters.
 *  4. Eight four-color spring prayer bunting flags (`clothParts`, strictly `pin: 'top'`) and
 *     twin front dry-carved limestone welcoming flower basins declared via `fluidContainers`.
 *  5. Top-level static exports (`entryId`, `spec`, `facadePlan`, `interiorMeta`, `atomicSpec`,
 *     `furnishingMeta`, `kineticParts`, `fluidContainers`) passing `readAtomicSpec(entry)` without
 *     calling `build()`.
 */

import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { VoxelCraftGrid, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c8_fest_spring_bunting_gate';

const VS = 0.0625; // 62.5mm limestone, warm oak & spring blossom archway lattice
const S = 1.28; // 0.08 / 0.0625
const sc = (n) => Math.round(n * S);

const W = 216;
const H = 170;
const D = 150;

const A = sc(28); // 36 Gatehouse West pier outer face
const B = sc(140); // 179 Gatehouse East pier outer face
const C = sc(32); // 41 Gatehouse North outer face
const D_WALL = sc(84); // 108 Gatehouse South outer face
const MID_X = sc(84); // 108
const MID_Z = sc(58); // 74

const GRADE = 0; // Flush ground seating at Y = 0
const FLOOR1_TOP = sc(2); // 3 -> 0.1875m walkable cobbled ceremonial boulevard
const GALLERY_SLAB = sc(38); // 49 -> 2F gallery slab
const GALLERY_TOP = sc(40); // 51 -> 3.1875m walkable 2F gallery top
const PLATE = sc(74); // 95 -> 5.9375m festive pavilion eave plate
const RIDGE_Y = sc(102); // 131 -> 8.1875m ceremonial ridge

// Grand central triumphal carriage archway: 47 vx = 2.9375m wide x 44 vx = 2.75m tall
const ARCH_HALF = sc(18); // 23
const ARCH_H = sc(34); // 44

const r4 = (n) => +n.toFixed(4);
const toM = (cells) => r4(cells * VS);

// Symmetric cobbled boulevard footprint: minX = 15..200, minZ = 15..133
const BOUL_X0 = sc(12); // 15
const BOUL_X1 = sc(156); // 200
const BOUL_Z0 = sc(12); // 15
const BOUL_Z1 = sc(104); // 133
const NOMINAL_CX = (BOUL_X0 + BOUL_X1 + 1) * 0.5;
const NOMINAL_CZ = (BOUL_Z0 + BOUL_Z1 + 1) * 0.5;
const lx = (gx) => r4((gx - NOMINAL_CX) * VS);
const ly = (gy) => r4(gy * VS);
const lz = (gz) => r4((gz - NOMINAL_CZ) * VS);

const BELL_NODE = 'spring_festival_gate_bell';
const SIGN_NODE = 'spring_bunting_crest_sign';

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'spring_gate_west_welcoming_basin',
    closedShell: true,
    initialMass: 0,
    capacityL: 419,
    spillRimY: ly(sc(8)),
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'spring_gate_west_basin_open_top',
        kind: 'open_top',
        localPos: Object.freeze({
          x: lx((sc(30) + sc(54) + 1) * 0.5),
          y: ly(sc(8)),
          z: lz((sc(90) + sc(98) + 1) * 0.5),
        }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: r4(toM(sc(98) - sc(90) + 1) * 0.5),
      }),
    ]),
  }),
  Object.freeze({
    id: 'spring_gate_east_welcoming_basin',
    closedShell: true,
    initialMass: 0,
    capacityL: 419,
    spillRimY: ly(sc(8)),
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'spring_gate_east_basin_open_top',
        kind: 'open_top',
        localPos: Object.freeze({
          x: lx((sc(114) + sc(138) + 1) * 0.5),
          y: ly(sc(8)),
          z: lz((sc(90) + sc(98) + 1) * 0.5),
        }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: r4(toM(sc(98) - sc(90) + 1) * 0.5),
      }),
    ]),
  }),
]);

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
  voxelSizeMeters: VS,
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
  fluidContainers,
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
      clearWidthMeters: toM(sc(15)),
      clearHeightMeters: toM(sc(30)),
      boundsVoxels: Object.freeze({
        x0: sc(116),
        x1: sc(130),
        y0: FLOOR1_TOP,
        y1: FLOOR1_TOP + sc(29),
        z0: C - 3,
        z1: D_WALL + 3,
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
      ceilingY: ly(PLATE - 3),
      bounds: Object.freeze({
        minX: lx(A),
        maxX: lx(B),
        minZ: lz(C),
        maxZ: lz(D_WALL),
      }),
    }),
  ]),
  fluidContainers,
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
    pivot: Object.freeze([lx(MID_X + 0.5), ly(PLATE - 4), lz(MID_Z + 0.5)]),
    amplitude: 0.16,
    speed: 0.72,
  }),
  Object.freeze({
    node: SIGN_NODE,
    mode: 'hinge',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([lx(sc(58) + 0.5), ly(sc(34)), lz(D_WALL + 6)]),
    amplitude: 0.14,
    speed: 0.65,
  }),
]);

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([
    makeSocket(
      'sock_spring_gate_central_arch',
      [lx(MID_X + 0.5), ly(FLOOR1_TOP), lz(D_WALL + sc(16))],
      [lx(MID_X + 0.5), ly(FLOOR1_TOP), lz(D_WALL + 3)],
      [lx(MID_X + 0.5), ly(FLOOR1_TOP), lz(C - sc(12))],
    ),
    makeSocket(
      'sock_spring_gate_bell',
      [lx(MID_X + 0.5), ly(GALLERY_TOP), lz(MID_Z + sc(12))],
      [lx(MID_X + 0.5), ly(PLATE - sc(10)), lz(MID_Z + 3)],
      [lx(MID_X + 0.5), ly(GALLERY_TOP), lz(MID_Z + sc(16))],
      BELL_NODE,
    ),
    makeSocket(
      'sock_spring_gate_crest_sign',
      [lx(sc(58) + 0.5), ly(FLOOR1_TOP), lz(D_WALL + sc(14))],
      [lx(sc(58) + 0.5), ly(sc(28)), lz(D_WALL + 6)],
      [lx(sc(58) + 0.5), ly(FLOOR1_TOP), lz(D_WALL + sc(16))],
      SIGN_NODE,
    ),
    makeSocket(
      'sock_spring_gate_welcoming_basin',
      [lx(sc(42)), ly(FLOOR1_TOP), lz(sc(102))],
      [lx(sc(42)), ly(sc(7)), lz(sc(98))],
      [lx(sc(42)), ly(FLOOR1_TOP), lz(sc(104))],
    ),
    makeSocket(
      'sock_spring_gate_festival_edict',
      [lx(sc(123)), ly(FLOOR1_TOP), lz(D_WALL + sc(12))],
      [lx(sc(123)), ly(sc(18)), lz(D_WALL + 3)],
      [lx(sc(123)), ly(FLOOR1_TOP), lz(D_WALL + sc(14))],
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
      at: Object.freeze([lx(MID_X + 0.5), ly(PLATE - sc(10)), lz(MID_Z + 0.5)]),
    }),
    Object.freeze({
      id: 'spring_gate_crest_sign_swing',
      kind: 'control',
      node: SIGN_NODE,
      socket: 'sock_spring_gate_crest_sign',
      at: Object.freeze([lx(sc(58) + 0.5), ly(sc(28)), lz(D_WALL + 6)]),
    }),
    Object.freeze({
      id: 'spring_gate_welcoming_basin',
      kind: 'water',
      socket: 'sock_spring_gate_welcoming_basin',
      at: Object.freeze([lx(sc(42)), ly(sc(7) - 0.3), lz(sc(94))]),
    }),
    Object.freeze({
      id: 'spring_gate_festival_edict',
      kind: 'text',
      socket: 'sock_spring_gate_festival_edict',
      at: Object.freeze([lx(sc(123)), ly(sc(18)), lz(D_WALL + 2)]),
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

function makeMats() {
  return {
    limestoneA: paint('ashlar', COL.limestoneA),
    limestoneB: paint('ashlar', COL.limestoneB),
    limestoneTrim: paint('ashlar', COL.limestoneTrim),
    cobbleA: paint('ashlar', COL.cobbleA),
    cobbleB: paint('ashlar', COL.cobbleB),
    oakDark: paint('timber', COL.oakDark),
    oakWarm: paint('timber', COL.oakWarm),
    roofSage: paint('ashlar', COL.roofSage),
    roofSageDark: paint('ashlar', COL.roofSageDark),
    roofTerracotta: paint('ashlar', COL.roofTerracotta),
    goldBronze: paint('metal', COL.goldBronze),
    iron: paint('metal', COL.iron),
    vineGreen: paint('plaster', COL.vineGreen),
    blossomPink: paint('plaster', COL.blossomPink),
    marigoldGold: paint('plaster', COL.marigoldGold),
    buntingRose: paint('plaster', COL.buntingRose),
  };
}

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

function _buildRoomKitBase(idOrCtx = entryId, maybeCtx = {}) {
  const isObj = typeof idOrCtx === 'object' && idOrCtx !== null;
  const id = isObj ? (idOrCtx.id ?? entryId) : (idOrCtx || entryId);
  const ctx = isObj ? idOrCtx : (maybeCtx || {});
  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };

  const g = new VoxelCraftGrid(W, H, D, { voxelSizeMeters: VS });
  const mats = makeMats();
  const rawPanes = [];
  const rawCloths = [];

  // =========================================================================
  // 1. FLUSH COBBLED CEREMONIAL BOULEVARD & TWIN DRY WELCOMING BASINS
  // =========================================================================
  // Symmetric cobbled terrace seated flush at y = 0
  g.box(BOUL_X0, 0, BOUL_Z0, BOUL_X1, 0, BOUL_Z1, COL.cobbleB);
  g.box(sc(16), 1, sc(14), sc(152), 2, sc(102), mats.cobbleA);

  // Twin Front (+Z) Dry-Carved Limestone Welcoming Basins (ZERO baked water voxels)
  for (const [bx0, bx1] of [
    [sc(30), sc(54)],
    [sc(114), sc(138)],
  ]) {
    g.box(bx0, 0, sc(88), bx1, sc(7), sc(100), mats.limestoneB);
    g.box(bx0 - 1, sc(7), sc(87), bx1 + 1, sc(8), sc(101), mats.limestoneTrim);
    g.clearBox(bx0 + 3, sc(3), sc(90), bx1 - 3, sc(10), sc(98));
    // Blossom tufts anchored on outer rim corners
    g.box(bx0, sc(8), sc(98), bx0 + 3, sc(9) + 1, sc(100), mats.vineGreen);
    g.box(bx0 + 1, sc(10), sc(99), bx0 + 2, sc(10) + 1, sc(99), mats.blossomPink);
  }
  // Rear (-Z) East Blossom Urn Planter (West side reserved for ceremonial staircase)
  g.box(sc(118), 0, sc(18), sc(136), sc(7), sc(26), mats.limestoneB);
  g.box(sc(120), sc(8), sc(19), sc(134), sc(10), sc(25), mats.vineGreen);
  g.box(sc(122), sc(11), sc(20), sc(125), sc(11) + 1, sc(23), mats.blossomPink);
  g.box(sc(129), sc(11), sc(21), sc(132), sc(11) + 1, sc(24), mats.marigoldGold);

  // =========================================================================
  // 2. LIMESTONE GATEHOUSE PIERS, GRAND ARCHWAY & 6.25cm ARCHITECTURAL RELIEF
  // =========================================================================
  g.box(A, FLOOR1_TOP, C, B, GALLERY_SLAB - 1, D_WALL, mats.limestoneA);
  // Coursed limestone bands & upper cornice
  for (let y = FLOOR1_TOP + 8; y < GALLERY_SLAB - 4; y += 10) {
    g.box(A, y, C, B, y + 1, C + 1, mats.limestoneB);
    g.box(A, y, D_WALL - 1, B, y + 1, D_WALL, mats.limestoneB);
  }
  g.box(A - 3, GALLERY_SLAB - 3, C - 3, B + 3, GALLERY_SLAB - 1, D_WALL + 3, mats.limestoneTrim);

  // ArchitecturalRelief: stepped piers + radial archRings on Front & Rear elevations
  const frontStamp = wallFrame(g, 'front', D_WALL);
  const rearStamp = wallFrame(g, 'rear', C);
  for (const px of [A + 5, sc(62), sc(106), B - 5]) {
    steppedPier(frontStamp, { center: px, base: FLOOR1_TOP, spring: GALLERY_SLAB - 3, half: 3, stone: mats.limestoneB, trim: mats.limestoneTrim });
    steppedPier(rearStamp, { center: px, base: FLOOR1_TOP, spring: GALLERY_SLAB - 3, half: 3, stone: mats.limestoneB, trim: mats.limestoneTrim });
  }

  // Grand Central Carriage Archway radial stone archRings (front & rear)
  const mainArchSpring = FLOOR1_TOP + 22;
  archRing(frontStamp, {
    center: MID_X,
    spring: mainArchSpring,
    radius: ARCH_HALF,
    thickness: 4,
    depth: 5,
    stone: mats.limestoneTrim,
    joint: mats.limestoneB,
    key: mats.goldBronze,
  });
  archRing(rearStamp, {
    center: MID_X,
    spring: mainArchSpring,
    radius: ARCH_HALF,
    thickness: 4,
    depth: 5,
    stone: mats.limestoneTrim,
    joint: mats.limestoneB,
    key: mats.goldBronze,
  });

  // East Pedestrian Blessing Alcove radial stone archRings (front & rear)
  const eastAlcX0 = sc(116); // 148
  const eastAlcX1 = sc(130); // 166
  const eastAlcMid = Math.round((eastAlcX0 + eastAlcX1) * 0.5); // 157
  const eastAlcRad = 9;
  const eastAlcSpring = FLOOR1_TOP + sc(29) - eastAlcRad;
  archRing(frontStamp, {
    center: eastAlcMid,
    spring: eastAlcSpring,
    radius: eastAlcRad,
    thickness: 3,
    depth: 4,
    stone: mats.limestoneTrim,
    joint: mats.limestoneB,
    key: mats.goldBronze,
  });
  archRing(rearStamp, {
    center: eastAlcMid,
    spring: eastAlcSpring,
    radius: eastAlcRad,
    thickness: 3,
    depth: 4,
    stone: mats.limestoneTrim,
    joint: mats.limestoneB,
    key: mats.goldBronze,
  });

  // Carve Grand Central Triumphal Carriage Archway & East Pedestrian Alcove (zero glass)
  g.clearBox(MID_X - ARCH_HALF, FLOOR1_TOP, C - 5, MID_X + ARCH_HALF, FLOOR1_TOP + ARCH_H - 1, D_WALL + 5);
  g.clearBox(eastAlcX0, FLOOR1_TOP, C - 5, eastAlcX1, FLOOR1_TOP + sc(29), D_WALL + 5);

  // Carved Limestone & Gilded-Bronze Arch Jambs on BOTH Front (+Z) & Rear (-Z)
  for (const zFace of [C - 1, D_WALL + 1]) {
    g.box(MID_X - ARCH_HALF - 3, FLOOR1_TOP, zFace, MID_X - ARCH_HALF - 1, mainArchSpring, zFace, mats.limestoneTrim);
    g.box(MID_X + ARCH_HALF + 1, FLOOR1_TOP, zFace, MID_X + ARCH_HALF + 3, mainArchSpring, zFace, mats.limestoneTrim);
  }
  // Continuous 3D Vine & Spring Blossom Garland Band draped across Front & Rear upper lintels
  for (const zFace of [C - 3, D_WALL + 3]) {
    g.box(MID_X - ARCH_HALF - 5, GALLERY_SLAB - 3, zFace, MID_X + ARCH_HALF + 5, GALLERY_SLAB - 1, zFace, mats.vineGreen);
    for (let x = MID_X - ARCH_HALF - 3; x <= MID_X + ARCH_HALF + 3; x += 8) {
      const fCol = (x - MID_X) % 16 === 0 ? mats.blossomPink : mats.marigoldGold;
      const outZ = zFace > MID_Z ? zFace + 1 : zFace - 1;
      g.box(x, GALLERY_SLAB - 3, outZ, x + 2, GALLERY_SLAB - 1, outZ, fCol);
    }
  }

  // East Outer Side Wall Arched Blessing Window (`glassPanes`, strictly outside all walk paths)
  const eastStamp = wallFrame(g, 'right', B);
  g.clearBox(B - 6, FLOOR1_TOP + sc(10), MID_Z - sc(6), B + 3, FLOOR1_TOP + sc(24), MID_Z + sc(6));
  eastStamp(MID_Z - sc(7), FLOOR1_TOP + sc(9), -3, MID_Z + sc(7), FLOOR1_TOP + sc(10), 2, mats.limestoneTrim);
  eastStamp(MID_Z - sc(7), FLOOR1_TOP + sc(24), -3, MID_Z + sc(7), FLOOR1_TOP + sc(25), 2, mats.goldBronze, MAT_METAL);
  g.box(B - 2, FLOOR1_TOP + sc(10), MID_Z, B - 2, FLOOR1_TOP + sc(24), MID_Z + 1, mats.oakWarm);
  rawPanes.push({
    gx: B - 3,
    gy: FLOOR1_TOP + sc(17) + 0.5,
    gz: MID_Z + 0.5,
    size: [toM(sc(12)), toM(sc(14))],
    rotation: [0, 1.5708, 0],
    tint: 0xffd275,
  });

  // Wall-anchored Iron Bracket & Movable Swinging Festival Crest Sign (`SIGN_NODE`) on South-West Pier
  const signX = sc(58); // 74
  g.box(signX, sc(34), D_WALL, signX + 1, sc(35) + 1, D_WALL + 8, mats.iron, MAT_METAL);
  g.box(signX, sc(32), D_WALL + 5, signX + 1, sc(33) + 1, D_WALL + 6, mats.iron, SIGN_NODE);
  g.box(signX - 5, sc(24), D_WALL + 5, signX + 5, sc(31), D_WALL + 7, mats.goldBronze, SIGN_NODE);
  g.box(signX - 4, sc(25), D_WALL + 7, signX + 4, sc(30), D_WALL + 7, mats.buntingRose, SIGN_NODE);
  g.box(signX - 1, sc(27), D_WALL + 7, signX + 2, sc(28) + 1, D_WALL + 7, mats.marigoldGold, SIGN_NODE);

  // =========================================================================
  // 3. CONTINUOUS 1:2 L-SHAPED CEREMONIAL STAIRCASE (1F 0.1875m -> 2F 3.1875m)
  // =========================================================================
  const stZ0 = sc(14); // 18
  const stZ1 = sc(28); // 36
  const stX0 = BOUL_X0; // 15
  const stXMid = sc(26); // 33
  const flight1Steps = 24; // 24 steps -> y_top = 3..26
  const flight1StartX = stXMid + 1 + flight1Steps * 2; // 82 (~sc(64))
  for (let i = 0; i < flight1Steps; i += 1) {
    const sx1 = flight1StartX - i * 2;
    const sx0 = sx1 - 1;
    const syTop = FLOOR1_TOP + i;
    g.box(sx0, 0, stZ0, sx1, syTop - 1, stZ1, mats.limestoneB);
    g.box(sx0, syTop, stZ0, sx1, syTop, stZ1, mats.oakWarm);
  }
  // NW Corner Mid-Landing (y_top = FLOOR1_TOP + flight1Steps = 27)
  const midLandY = FLOOR1_TOP + flight1Steps; // 27
  g.box(stX0, 0, stZ0, stXMid, midLandY - 1, stZ1, mats.limestoneB);
  g.box(stX0, midLandY, stZ0, stXMid, midLandY, stZ1, mats.oakWarm);

  // Flight 2 (ascending South +Z along West flank): 23 steps (y_top = 28..50)
  const flight2Steps = GALLERY_TOP - 1 - midLandY; // 23
  for (let i = 0; i < flight2Steps; i += 1) {
    const sz0 = stZ1 + 1 + i * 2;
    const syTop = midLandY + 1 + i;
    g.box(stX0, 0, sz0, stXMid, syTop - 1, sz0 + 1, mats.limestoneB);
    g.box(stX0, syTop, sz0, stXMid, syTop, sz0 + 1, mats.oakWarm);
  }
  const arrZ0 = stZ1 + 1 + flight2Steps * 2; // 83 (~sc(65))
  // SW Upper Arrival Deck flush with 2F Garland Gallery
  g.box(stX0, 0, arrZ0, A - 1, GALLERY_TOP - 2, D_WALL, mats.limestoneB);
  g.box(stX0, GALLERY_TOP - 1, arrZ0, A - 1, GALLERY_TOP - 1, D_WALL, mats.oakWarm);
  // Protective oak rail on outer South & West edges of SW arrival deck (leaving East entry open)
  g.box(stX0, GALLERY_TOP, D_WALL - 2, A - 1, GALLERY_TOP + sc(8), D_WALL, mats.oakDark);
  g.box(stX0, GALLERY_TOP, arrZ0, stX0 + 2, GALLERY_TOP + sc(8), D_WALL, mats.oakDark);

  // =========================================================================
  // 4. UPPER GARLAND & LANTERN GALLERY (2F) + MOVABLE SPRING FESTIVAL BELL
  // =========================================================================
  const gA = A - 1;
  const gB = B + 3;
  const gC = C - 3;
  const gD = D_WALL + 3;
  // Solid 2F oak gallery floor deck
  g.box(gA, GALLERY_SLAB, gC, gB, GALLERY_TOP - 1, gD, mats.oakDark);
  g.box(gA + 1, GALLERY_TOP - 1, gC + 1, gB - 1, GALLERY_TOP - 1, gD - 1, mats.oakWarm);

  // Open colonnaded gallery oak posts on all 4 sides
  for (const px of [gA + 1, sc(48), sc(70), sc(98), sc(120), gB - 1]) {
    g.box(px - 1, GALLERY_TOP, gC, px + 2, PLATE, gC + 3, mats.oakWarm);
    g.box(px - 1, GALLERY_TOP, gD - 3, px + 2, PLATE, gD, mats.oakWarm);
  }
  for (const pz of [gC + sc(16), MID_Z, gD - sc(16)]) {
    g.box(gB - 3, GALLERY_TOP, pz - 1, gB, PLATE, pz + 2, mats.oakWarm);
  }
  // West gallery posts (leaving arrival gap wide open for staircase arrival)
  g.box(gA, GALLERY_TOP, gC + sc(16), gA + 3, PLATE, gC + sc(18), mats.oakWarm);
  g.box(gA, GALLERY_TOP, MID_Z - 1, gA + 3, PLATE, MID_Z + 2, mats.oakWarm);

  // Carved oak gallery balustrades (leaving West arrival gap completely clear)
  g.box(gA, GALLERY_TOP, gC, gB, GALLERY_TOP + sc(8), gC + 2, mats.oakDark);
  g.box(gA, GALLERY_TOP, gD - 2, gB, GALLERY_TOP + sc(8), gD, mats.oakDark);
  g.box(gB - 2, GALLERY_TOP, gC, gB, GALLERY_TOP + sc(8), gD, mats.oakDark);
  g.box(gA, GALLERY_TOP, gC, gA + 2, GALLERY_TOP + sc(8), arrZ0 - 1, mats.oakDark);

  // Upper gallery eave beam frame & glowing amber lantern sconces
  g.box(gA, PLATE - 3, gC - 1, gB, PLATE, gD + 1, mats.oakDark);
  g.clearBox(gA + 4, GALLERY_TOP, gC + 4, gB - 4, PLATE - 4, gD - 4);
  for (const lxPos of [sc(58), MID_X, sc(110)]) {
    g.box(lxPos - 2, PLATE - sc(6), gD, lxPos + 2, PLATE - 4, gD + 2, COL.lanternGlow, MAT_LAMP);
    g.box(lxPos - 2, PLATE - sc(6), gC - 2, lxPos + 2, PLATE - 4, gC, COL.lanternGlow, MAT_LAMP);
  }

  // Central Heavy Oak Bell Beam across 2F Gallery + Movable Spring Festival Bronze Bell (`BELL_NODE`)
  g.box(MID_X - sc(10), PLATE - 3, MID_Z - 3, MID_X + sc(10), PLATE, MID_Z + 3, mats.oakDark);
  g.box(MID_X - 1, PLATE - 5, MID_Z - 1, MID_X + 1, PLATE - 4, MID_Z + 1, mats.iron, BELL_NODE);
  g.box(MID_X - 4, PLATE - 9, MID_Z - 4, MID_X + 4, PLATE - 6, MID_Z + 4, mats.goldBronze, BELL_NODE);
  g.box(MID_X - 6, PLATE - 13, MID_Z - 6, MID_X + 6, PLATE - 10, MID_Z + 6, mats.goldBronze, BELL_NODE);
  g.box(MID_X - 8, PLATE - 15, MID_Z - 8, MID_X + 8, PLATE - 14, MID_Z + 8, mats.goldBronze, BELL_NODE);
  g.clearBox(MID_X - 5, PLATE - 15, MID_Z - 5, MID_X + 5, PLATE - 11, MID_Z + 5);
  g.box(MID_X, PLATE - 17, MID_Z, MID_X + 1, PLATE - 10, MID_Z + 1, mats.iron, BELL_NODE);

  // =========================================================================
  // 5. FESTIVE SAGE & TERRACOTTA PAVILION ROOF & GILDED SUNBURST FINIAL
  // =========================================================================
  const rA = A - sc(6);
  const rB = B + sc(6);
  const rC = C - sc(6);
  const rD = D_WALL + sc(6);
  const halfZ = Math.floor((rD - rC) * 0.5);
  const rise = RIDGE_Y - PLATE;
  for (let dz = 0; dz <= halfZ; dz += 1) {
    const t = 1 - dz / halfZ;
    const roofY = PLATE + Math.round(t * rise);
    const shrinkX = Math.round(t * sc(14));
    const col = dz < 6 ? mats.roofTerracotta : dz % 5 === 0 ? mats.roofSageDark : mats.roofSage;
    for (const z of [MID_Z - dz, MID_Z + dz]) {
      g.box(rA + shrinkX, roofY - 1, z, rB - shrinkX, roofY + 2, z, col);
    }
  }
  // Gilded bronze ridge crest & vernal sunburst finial
  g.box(rA + sc(14), RIDGE_Y + 2, MID_Z - 2, rB - sc(14), RIDGE_Y + 4, MID_Z + 2, mats.goldBronze, MAT_METAL);
  g.box(MID_X - 4, RIDGE_Y + 5, MID_Z - 4, MID_X + 4, RIDGE_Y + 9, MID_Z + 4, mats.goldBronze, MAT_METAL);
  g.box(MID_X - 3, RIDGE_Y + 10, MID_Z - 3, MID_X + 3, RIDGE_Y + sc(14), MID_Z + 3, mats.goldBronze, MAT_METAL);
  g.box(MID_X - 4, RIDGE_Y + sc(10), MID_Z - 2, MID_X + 4, RIDGE_Y + sc(12), MID_Z + 2, COL.lanternGlow, MAT_LAMP);

  // =========================================================================
  // 6. EIGHT FOUR-COLOR SPRING BUNTING FLAGS (`clothParts`, ACTIVE WIND-SWAY)
  // =========================================================================
  const buntingDefs = [
    { id: 'south_bunting_1', cx: sc(46), wallZ: gD, outDir: 1, tint: COL.buntingRose, amp: 0.095, freq: 1.85, ph: 0.25 },
    { id: 'south_bunting_2', cx: sc(70), wallZ: gD, outDir: 1, tint: COL.buntingGold, amp: 0.105, freq: 2.05, ph: 1.15 },
    { id: 'south_bunting_3', cx: sc(98), wallZ: gD, outDir: 1, tint: COL.buntingEmerald, amp: 0.09, freq: 1.78, ph: 2.05 },
    { id: 'south_bunting_4', cx: sc(122), wallZ: gD, outDir: 1, tint: COL.buntingAzure, amp: 0.11, freq: 2.22, ph: 2.95 },
    { id: 'north_bunting_1', cx: sc(46), wallZ: gC, outDir: -1, tint: COL.buntingAzure, amp: 0.095, freq: 1.9, ph: 0.7 },
    { id: 'north_bunting_2', cx: sc(70), wallZ: gC, outDir: -1, tint: COL.buntingEmerald, amp: 0.1, freq: 2.1, ph: 1.6 },
    { id: 'north_bunting_3', cx: sc(98), wallZ: gC, outDir: -1, tint: COL.buntingGold, amp: 0.088, freq: 1.75, ph: 2.5 },
    { id: 'north_bunting_4', cx: sc(122), wallZ: gC, outDir: -1, tint: COL.buntingRose, amp: 0.108, freq: 2.18, ph: 3.4 },
  ];
  for (const bd of buntingDefs) {
    const barZ = bd.wallZ + bd.outDir * 4;
    const armZ0 = Math.min(bd.wallZ - bd.outDir, barZ);
    const armZ1 = Math.max(bd.wallZ - bd.outDir, barZ);
    // Solid oak-and-iron crossbar anchored directly into upper gallery eave beam
    g.box(bd.cx, PLATE - 3, armZ0, bd.cx + 1, PLATE - 1, armZ1, mats.iron, MAT_METAL);
    g.box(bd.cx - 5, PLATE - 3, barZ, bd.cx + 5, PLATE - 2, barZ, mats.iron, MAT_METAL);
    rawCloths.push({
      id: bd.id,
      gx: bd.cx + 0.5,
      gy: PLATE - sc(10),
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
  g.clearBox(MID_X - ARCH_HALF, FLOOR1_TOP, C - 5, MID_X + ARCH_HALF, mainArchSpring, D_WALL + 5);
  for (let dx = -ARCH_HALF; dx <= ARCH_HALF; dx += 1) {
    const ah = Math.floor(Math.sqrt(Math.max(0, ARCH_HALF * ARCH_HALF - dx * dx)));
    g.clearBox(MID_X + dx, mainArchSpring, C - 5, MID_X + dx, mainArchSpring + ah - 1, D_WALL + 5);
  }
  g.clearBox(eastAlcX0, FLOOR1_TOP, C - 5, eastAlcX1, eastAlcSpring, D_WALL + 5);
  for (let dx = -eastAlcRad; dx <= eastAlcRad; dx += 1) {
    const ah = Math.floor(Math.sqrt(Math.max(0, eastAlcRad * eastAlcRad - dx * dx)));
    g.clearBox(eastAlcMid + dx, eastAlcSpring, C - 5, eastAlcMid + dx, eastAlcSpring + ah - 1, D_WALL + 5);
  }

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
    fluidContainers,
  });

  effectiveCtx.inspectGrid?.(g, 'root');
  const handle = finish(id, g, effectiveCtx, {
    interiorMode: 'procedural',
    interiorMeta,
    facadePlan,
    shellSpec,
    furnishingMeta,
    atomicSpec,
    fluidContainers,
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
  handle.fluidContainers = fluidContainers;
  handle.kineticParts = kineticParts;
  handle.groundOffsetY = 0;

  if (handle.userData) {
    handle.userData.accentHex = shadeColorHex(COL.goldBronze, 1.04);
  }
  return handle;
}

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0]);
const _ROOMKIT_STATUS = "shell";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[11.75,9.375,7.5],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"shell","x":0,"z":0,"hx":4.7,"hz":3,"floorY":0,"ceiling":7.9688}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = _buildRoomKitBase(...args);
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
