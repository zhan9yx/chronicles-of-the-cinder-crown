/**
 * @file src/content/packs/cultures/astral_order_scriptorium_sanctuary/p3b_c4_as_lab_starfall_resonator_vault.js
 * Session 5 Unified Variant B In-Place 6.25cm Refinement Module:
 * `c4_as_lab_starfall_resonator_vault` - 星坠共鸣密室工坊
 * (Starfall Resonator Vault Workshop, 2 Stories).
 *
 * Upgraded to 0.0625m (1/16m) micro-voxel precision (S = 1.28) with:
 *  1. Full `paint()` surface craft across cavern basalt plinth, banded alabaster walls
 *     (with plinth dampness & under-eave shadow), blue-slate roof tiles, ribbed acoustic
 *     dome, smoked-walnut gallery & L-shaped staircase, and gilded bronze trims.
 *  2. `ArchitecturalRelief` (`wallFrame`, `steppedPier`, `archRing`) 6.25cm stepped bastion
 *     buttresses, corbelled South star-arch portal, and arched lancet window hoods.
 *  3. Preserved unobstructed South portal (zero glass), continuous 1:2 L-shaped walnut
 *     staircase (`1F -> 2F`, headroom >= 2.0m), twin dry-carved acoustic reflection basins
 *     with `fluidContainers`, hollow North star-sand crucible flue, 16 `glassPanes`,
 *     4 active wind-sway `clothParts`, 2 named movable submeshes (`starfall_resonator_ring`,
 *     `starfall_dome_tuning_fork`), 5 `interactionSockets`, and all 9 named exports.
 */

import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { VoxelCraftGrid, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c4_as_lab_starfall_resonator_vault';

const VS = 0.0625; // 62.5mm Stratum-3 basalt, banded alabaster & gilded bronze lattice (~11.31m x 12.88m x 10.69m)
const W = 210;
const H = 220;
const D = 200;

const A = 31; // Main vault West outer wall
const B = 179; // Main vault East outer wall
const C = 28; // Main vault North outer wall
const D_WALL = 143; // Main vault South outer wall
const MID_X = 105;
const MID_Z = 86;
const WT = 6; // 0.375m exterior wall thickness

const GRADE = 0; // Flush ground seating at Y = 0
const FLOOR1_TOP = 3; // Walkable 1F floor at y = 0.1875m
const FLOOR2_SLAB = 44; // 2F gallery slab y = 44..45, walkable top at y = 46 (2.875m)
const FLOOR2_TOP = 46;
const PLATE = 95; // Main eaves plate at y = 5.9375m

// South Star-Arch Vault Portal: 35 vx = 2.1875m wide x 41 vx = 2.5625m tall
const DOOR_HALF = 17;
const DOOR_H = 41;

const r4 = (n) => +n.toFixed(4);
const toM = (cells) => r4(cells * VS);

// Symmetric cavern-basalt plinth footprint: minX = 15..195 (105.5), minZ = 15..185 (100.5)
const NOMINAL_CX = 105.5;
const NOMINAL_CZ = 100.5;
const lx = (gx) => r4((gx - NOMINAL_CX) * VS);
const ly = (gy) => r4(gy * VS);
const lz = (gz) => r4((gz - NOMINAL_CZ) * VS);

const RING_NODE = 'starfall_resonator_ring';
const FORK_NODE = 'starfall_dome_tuning_fork';

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'starfall_vault_west_reflection_basin',
    closedShell: true,
    initialMass: 0,
    capacityL: 1336,
    spillRimY: ly(11),
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'starfall_vault_west_reflection_basin_top',
        kind: 'open_top',
        localPos: Object.freeze({ x: lx(52.5), y: ly(11), z: lz(166) }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.5938,
      }),
    ]),
  }),
  Object.freeze({
    id: 'starfall_vault_east_reflection_basin',
    closedShell: true,
    initialMass: 0,
    capacityL: 1336,
    spillRimY: ly(11),
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'starfall_vault_east_reflection_basin_top',
        kind: 'open_top',
        localPos: Object.freeze({ x: lx(157.5), y: ly(11), z: lz(166) }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.5938,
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
});

export const spec = Object.freeze({
  id: entryId,
  name: '星坠共鸣密室工坊',
  nameZh: '星坠共鸣密室工坊',
  nameEn: 'Starfall Resonator Vault Workshop',
  lore: '星象修道院抄经圣所构筑于地下溶洞静水桥畔的雪花石膏厚壁拱顶共鸣密室，殿心设陨星碎晶核心台座与旋转鎏金音叉共鸣环，南北立面悬四幅迎风舒展的星律帷幔，两侧干雕声波反射静水池与北壁星砂坩埚烟囱共同校准谐振频率。',
  category: 'buildings_civic',
  archetype: 'SubterraneanSparseEnclaveBase',
  buildingRole: 'astral_resonator_vault_workshop',
  polityId: 'neutral_astral_monastic_order',
  stories: 2,
  floors: 2,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D_WALL]),
  minY: 0,
  groundOffsetY: 0,
  doorClearWidthM: toM(DOOR_HALF * 2 + 1),
  fluidContainers,
  tags: Object.freeze(['culture', 'astral_order', 'resonator_vault', 'starfall', 'monastic']),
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
    id: 'vault_south_portal',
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
    depthM: toM(15),
  }),
  doors: Object.freeze([]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'resonator_vault_main_floor',
      name: '一层星坠共鸣主密室',
      story: 1,
      floorY: ly(FLOOR1_TOP),
      ceilingY: ly(FLOOR2_SLAB),
      bounds: Object.freeze({
        minX: lx(A + WT),
        maxX: lx(B - WT),
        minZ: lz(C + WT),
        maxZ: lz(D_WALL - WT),
      }),
    }),
    Object.freeze({
      id: 'harmonic_observation_gallery',
      name: '二层星律观测回廊',
      story: 2,
      floorY: ly(FLOOR2_TOP),
      ceilingY: ly(PLATE - 1),
      bounds: Object.freeze({
        minX: lx(A + WT),
        maxX: lx(B - WT),
        minZ: lz(C + WT),
        maxZ: lz(D_WALL - WT),
      }),
    }),
  ]),
  flueChannels: Object.freeze([
    Object.freeze({
      id: 'starfall_starsand_crucible_hearth_flue',
      hearthBoundsVoxels: Object.freeze({ x0: MID_X - 6, x1: MID_X + 6, y0: 5, y1: 23, z0: 19, z1: 32 }),
      boundsVoxels: Object.freeze({ x0: MID_X - 4, x1: MID_X + 4, y0: 13, y1: 172, z0: 21, z1: 27 }),
      hollow: true,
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
    node: RING_NODE,
    mode: 'spin',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([lx(MID_X + 0.5), ly(FLOOR1_TOP + 28), lz(MID_Z + 0.5)]),
    amplitude: 1.57,
    speed: 0.42,
  }),
  Object.freeze({
    node: FORK_NODE,
    mode: 'spin',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([lx(MID_X + 0.5), ly(187), lz(MID_Z + 0.5)]),
    amplitude: 0.65,
    speed: 0.3,
  }),
]);

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([
    makeSocket(
      'sock_vault_south_portal',
      [lx(MID_X + 0.5), ly(FLOOR1_TOP), lz(D_WALL + 28)],
      [lx(MID_X + 0.5), ly(FLOOR1_TOP), lz(D_WALL + 5)],
      [lx(MID_X + 0.5), ly(FLOOR1_TOP), lz(D_WALL - 13)],
    ),
    makeSocket(
      'sock_vault_resonator_ring',
      [lx(MID_X + 0.5), ly(FLOOR1_TOP), lz(MID_Z + 23)],
      [lx(MID_X + 0.5), ly(FLOOR1_TOP + 20), lz(MID_Z + 10)],
      [lx(MID_X + 0.5), ly(FLOOR1_TOP), lz(MID_Z + 28)],
      RING_NODE,
    ),
    makeSocket(
      'sock_vault_dome_tuning_fork',
      [lx(MID_X + 0.5), ly(FLOOR2_TOP), lz(MID_Z + 33)],
      [lx(MID_X + 0.5), ly(189), lz(MID_Z + 0.5)],
      [lx(MID_X + 0.5), ly(FLOOR2_TOP), lz(MID_Z + 36)],
      FORK_NODE,
    ),
    makeSocket(
      'sock_vault_reflection_basin',
      [lx(52), ly(FLOOR1_TOP), lz(182)],
      [lx(52), ly(10), lz(174)],
      [lx(52), ly(FLOOR1_TOP), lz(184)],
    ),
    makeSocket(
      'sock_vault_star_chart_plaque',
      [lx(154), ly(FLOOR1_TOP), lz(105)],
      [lx(161), ly(15), lz(97)],
      [lx(151), ly(FLOOR1_TOP), lz(108)],
    ),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'vault_south_portal',
      kind: 'door',
      socket: 'sock_vault_south_portal',
      at: Object.freeze([lx(MID_X + 0.5), ly(FLOOR1_TOP), lz(D_WALL + 0.5)]),
    }),
    Object.freeze({
      id: 'vault_resonator_ring_control',
      kind: 'control',
      node: RING_NODE,
      socket: 'sock_vault_resonator_ring',
      at: Object.freeze([lx(MID_X + 0.5), ly(FLOOR1_TOP + 28), lz(MID_Z + 0.5)]),
    }),
    Object.freeze({
      id: 'vault_dome_tuning_fork_control',
      kind: 'control',
      node: FORK_NODE,
      socket: 'sock_vault_dome_tuning_fork',
      at: Object.freeze([lx(MID_X + 0.5), ly(189), lz(MID_Z + 0.5)]),
    }),
    Object.freeze({
      id: 'vault_acoustic_reflection_basin',
      kind: 'water',
      socket: 'sock_vault_reflection_basin',
      at: Object.freeze([lx(52), ly(9.5), lz(166)]),
    }),
    Object.freeze({
      id: 'vault_star_chart_plaque',
      kind: 'text',
      socket: 'sock_vault_star_chart_plaque',
      at: Object.freeze([lx(161), ly(15), lz(97)]),
    }),
  ]),
});

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';

const COL = Object.freeze({
  cavernBasalt: 0x313542,
  plinthDark: 0x474c5c,
  plinthMid: 0x5c6273,
  plinthQuoin: 0x7a8196,
  alabasterBright: 0xe8e5dd,
  alabasterShade: 0xcfcbbd,
  alabasterTrim: 0xb8b3a4,
  walnutDark: 0x4a3b32,
  walnutMid: 0x695346,
  slateRoofMain: 0x485063,
  slateRoofDark: 0x383e4f,
  mudGoldLeaf: 0xdbae4b,
  orreryBrass: 0xc9a24b,
  agedBronze: 0x8f6f33,
  meteorSilver: 0xbad2eb,
  meteorGlass: 0xb8e6fc,
  starGlow: 0xffe89c,
  lapisPigment: 0x2d5aa8,
  vellumCream: 0xefe3ba,
});

// Surface craft paint functions (6.25cm micro-voxel precision, zero large flat fills)
const P_BASALT = paint('ashlar', COL.cavernBasalt, { courseH: 5, blockW: 12, variance: 0.08 });
const P_PLINTH_DK = paint('ashlar', COL.plinthDark, { courseH: 5, blockW: 11, variance: 0.08 });
const P_PLINTH_MD = paint('ashlar', COL.plinthMid, { courseH: 5, blockW: 10, variance: 0.08 });
const P_QUOIN = paint('ashlar', COL.plinthQuoin, { courseH: 4, blockW: 8, variance: 0.07 });
const P_ALABASTER_BR = paint('ashlar', COL.alabasterBright, { courseH: 6, blockW: 12, variance: 0.07 });
const P_ALABASTER_SH = paint('ashlar', COL.alabasterShade, { courseH: 5, blockW: 10, variance: 0.07 });
const P_ALABASTER_TR = paint('ashlar', COL.alabasterTrim, { courseH: 5, blockW: 10, variance: 0.07 });
const P_WALNUT_DK = paint('timber', COL.walnutDark, { variance: 0.08 });
const P_WALNUT_MD = paint('timber', COL.walnutMid, { variance: 0.08 });
const P_SLATE_MAIN = paint('tile', COL.slateRoofMain, { variance: 0.09 });
const P_SLATE_DARK = paint('tile', COL.slateRoofDark, { variance: 0.08 });
const P_GOLD = paint('metal', COL.mudGoldLeaf, { variance: 0.08 });
const P_BRASS = paint('metal', COL.orreryBrass, { variance: 0.08 });
const P_BRONZE = paint('metal', COL.agedBronze, { variance: 0.08 });
const P_CRYSTAL = paint('glaze', COL.meteorGlass, { variance: 0.08 });
const P_VELLUM = paint('silk', COL.vellumCream, { variance: 0.06 });

function alabasterWallPaint(x, y, z) {
  const base = P_ALABASTER_BR(x, y, z);
  // Subtle damp stone shadow near cavern basalt plinth
  if (y <= FLOOR1_TOP + 8) {
    const t = Math.max(0, 1 - (y - FLOOR1_TOP) / 8);
    return shadeColorHex(base, 1 - 0.12 * t);
  }
  // Under-eave shadow band below roof plate
  if (y >= PLATE - 7) {
    const t = (y - (PLATE - 7)) / 7;
    return shadeColorHex(base, 1 - 0.13 * t);
  }
  return base;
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

function addLancetWindowZ(g, x0, x1, y0, y1, wallZ, outDir, rawPanes) {
  const zMin = outDir > 0 ? wallZ - 6 : wallZ - 2;
  const zMax = outDir > 0 ? wallZ + 2 : wallZ + 6;
  g.clearBox(x0 + 2, y0 + 2, zMin, x1 - 2, y1 - 2, zMax);
  const jMin = outDir > 0 ? wallZ - 5 : wallZ;
  const jMax = outDir > 0 ? wallZ + 1 : wallZ + 5;
  g.box(x0, y0, jMin, x0 + 1, y1, jMax, P_QUOIN);
  g.box(x1 - 1, y0, jMin, x1, y1, jMax, P_QUOIN);
  g.box(x0 - 1, y0 - 1, jMin, x1 + 1, y0 + 1, jMax + (outDir > 0 ? 1 : 0), P_BRASS, MAT_METAL);
  g.box(x0 - 1, y1 - 1, jMin, x1 + 1, y1 + 1, jMax + (outDir > 0 ? 1 : 0), P_BRASS, MAT_METAL);
  // ArchitecturalRelief blind stone arch crown above each lancet window
  const face = outDir > 0 ? 'front' : 'rear';
  const st = wallFrame(g, face, wallZ);
  const cx = Math.floor((x0 + x1) * 0.5);
  archRing(st, { center: cx, spring: y1 - 3, radius: Math.max(5, Math.floor((x1 - x0) * 0.5)), thickness: 2, depth: 2, stone: P_QUOIN, joint: P_PLINTH_DK, key: P_GOLD });
  const mullZ = wallZ - outDir;
  const my = Math.floor((y0 + y1) * 0.5);
  g.box(cx, y0 + 2, mullZ, cx, y1 - 2, mullZ, P_BRASS, MAT_METAL);
  g.box(x0 + 2, my, mullZ, x1 - 2, my, mullZ, P_BRASS, MAT_METAL);
  const paneZ = wallZ - outDir * 2;
  rawPanes.push({
    gx: (x0 + x1 + 1) * 0.5,
    gy: (y0 + y1 + 1) * 0.5,
    gz: paneZ + 0.5,
    size: [toM(x1 - x0 - 3), toM(y1 - y0 - 3)],
    rotation: [0, 0, 0],
    tint: 0x3b6ec4,
  });
}

function addLancetWindowX(g, z0, z1, y0, y1, wallX, outDir, rawPanes) {
  const xMin = outDir > 0 ? wallX - 6 : wallX - 2;
  const xMax = outDir > 0 ? wallX + 2 : wallX + 6;
  g.clearBox(xMin, y0 + 2, z0 + 2, xMax, y1 - 2, z1 - 2);
  const jMin = outDir > 0 ? wallX - 5 : wallX;
  const jMax = outDir > 0 ? wallX + 1 : wallX + 5;
  g.box(jMin, y0, z0, jMax, y1, z0 + 1, P_QUOIN);
  g.box(jMin, y0, z1 - 1, jMax, y1, z1, P_QUOIN);
  g.box(jMin, y0 - 1, z0 - 1, jMax + (outDir > 0 ? 1 : 0), y0 + 1, z1 + 1, P_BRASS, MAT_METAL);
  g.box(jMin, y1 - 1, z0 - 1, jMax + (outDir > 0 ? 1 : 0), y1 + 1, z1 + 1, P_BRASS, MAT_METAL);
  const face = outDir > 0 ? 'right' : 'left';
  const st = wallFrame(g, face, wallX);
  const cz = Math.floor((z0 + z1) * 0.5);
  archRing(st, { center: cz, spring: y1 - 3, radius: Math.max(5, Math.floor((z1 - z0) * 0.5)), thickness: 2, depth: 2, stone: P_QUOIN, joint: P_PLINTH_DK, key: P_GOLD });
  const mullX = wallX - outDir;
  const my = Math.floor((y0 + y1) * 0.5);
  g.box(mullX, y0 + 2, cz, mullX, y1 - 2, cz, P_BRASS, MAT_METAL);
  g.box(mullX, my, z0 + 2, mullX, my, z1 - 2, P_BRASS, MAT_METAL);
  const paneX = wallX - outDir * 2;
  rawPanes.push({
    gx: paneX + 0.5,
    gy: (y0 + y1 + 1) * 0.5,
    gz: (z0 + z1 + 1) * 0.5,
    size: [toM(z1 - z0 - 3), toM(y1 - y0 - 3)],
    rotation: [0, 1.5708, 0],
    tint: 0x3b6ec4,
  });
}

function _buildRoomKitBase(id = entryId, ctx = {}) {
  let resolvedId = id;
  let resolvedCtx = ctx;
  if (typeof id === 'object' && id !== null) {
    resolvedCtx = id;
    resolvedId = entryId;
  }

  const g = new VoxelCraftGrid(W, H, D, { voxelSizeMeters: VS });
  const rawPanes = [];
  const rawCloths = [];

  // =========================================================================
  // 1. FLUSH STRATUM-3 BASALT PLINTH, CAUSEWAY & TWIN DRY REFLECTION BASINS
  // =========================================================================
  // Symmetric basalt terrace seated flush at y = 0 (minX=15..195, minZ=15..185)
  g.box(15, 0, 15, 195, 1, 185, P_BASALT);
  g.box(23, 0, 23, 187, 2, 154, P_PLINTH_DK);
  g.box(A + WT, 2, C + WT, B - WT, 2, D_WALL - WT, P_ALABASTER_TR);
  // Smooth South stone causeway approach flushed into 1F floor (y = 0..2)
  g.box(MID_X - 23, 0, D_WALL, MID_X + 23, 2, 182, P_ALABASTER_SH);
  g.box(MID_X - 20, 2, D_WALL, MID_X + 20, 2, 179, P_ALABASTER_BR);

  // Twin Dry-Carved Basalt & Alabaster Acoustic Reflection Basins (ZERO baked water!)
  for (const [bx0, bx1] of [[31, 74], [136, 179]]) {
    g.box(bx0, 0, 154, bx1, 10, 179, P_PLINTH_DK);
    g.box(bx0 - 1, 10, 153, bx1 + 1, 11, 180, P_ALABASTER_SH);
    g.clearBox(bx0 + 4, 4, 157, bx1 - 4, 14, 175);
    // Corner bronze acoustic markers on basin rim
    g.box(bx0, 11, 154, bx0 + 2, 13, 156, P_BRASS, MAT_METAL);
    g.box(bx1 - 2, 11, 154, bx1, 13, 156, P_BRASS, MAT_METAL);
  }

  // Four corner embedded natural starfall shard-crystal clusters on basalt plinth (grounded!)
  for (const [cx, cz] of [[23, 23], [187, 23], [23, 146], [187, 146]]) {
    g.box(cx - 3, 2, cz - 3, cx + 3, 8, cz + 3, P_PLINTH_MD);
    g.box(cx - 2, 9, cz - 2, cx + 2, 15, cz + 2, P_CRYSTAL, MAT_METAL);
    g.box(cx - 1, 16, cz - 1, cx + 1, 19, cz + 1, COL.starGlow, MAT_LAMP);
  }

  // =========================================================================
  // 2. TWO-STORY BANDED ALABASTER VAULT SANCTUM & CORBELLED SOUTH PORTAL
  // =========================================================================
  g.box(A, FLOOR1_TOP, C, B, PLATE, D_WALL, alabasterWallPaint);
  g.clearBox(A + WT, FLOOR1_TOP, C + WT, B - WT, PLATE - 1, D_WALL - WT);

  // Subtle alabaster banding & gilded-bronze harmonic belt friezes
  for (let y = FLOOR1_TOP + 8; y < PLATE - 5; y += 10) {
    g.box(A, y, C, B, y + 1, C + 1, P_ALABASTER_SH);
    g.box(A, y, D_WALL - 1, B, y + 1, D_WALL, P_ALABASTER_SH);
    g.box(A, y, C, A + 1, y + 1, D_WALL, P_ALABASTER_SH);
    g.box(B - 1, y, C, B, y + 1, D_WALL, P_ALABASTER_SH);
  }
  for (const fy of [FLOOR1_TOP + 3, FLOOR2_SLAB, PLATE - 4]) {
    g.box(A - 2, fy, C - 2, B + 2, fy + 2, C + 1, P_BRASS, MAT_METAL);
    g.box(A - 2, fy, D_WALL - 1, B + 2, fy + 2, D_WALL + 2, P_BRASS, MAT_METAL);
    g.box(A - 2, fy, C - 2, A + 1, fy + 2, D_WALL + 2, P_BRASS, MAT_METAL);
    g.box(B - 1, fy, C - 2, B + 2, fy + 2, D_WALL + 2, P_BRASS, MAT_METAL);
  }

  // Stepped Bastion Buttresses on all 4 facades via ArchitecturalRelief
  const frontStamp = wallFrame(g, 'front', D_WALL);
  const rearStamp = wallFrame(g, 'rear', C);
  const leftStamp = wallFrame(g, 'left', A);
  const rightStamp = wallFrame(g, 'right', B);
  for (const bx of [A + 8, MID_X - 31, MID_X + 31, B - 8]) {
    steppedPier(frontStamp, { center: bx, base: FLOOR1_TOP, spring: PLATE - 4, half: 3, stone: P_ALABASTER_SH, trim: P_BRASS });
    steppedPier(rearStamp, { center: bx, base: FLOOR1_TOP, spring: PLATE - 4, half: 3, stone: P_ALABASTER_SH, trim: P_BRASS });
  }
  for (const bz of [C + 13, MID_Z, D_WALL - 13]) {
    steppedPier(leftStamp, { center: bz, base: FLOOR1_TOP, spring: PLATE - 4, half: 3, stone: P_ALABASTER_SH, trim: P_BRASS });
    steppedPier(rightStamp, { center: bz, base: FLOOR1_TOP, spring: PLATE - 4, half: 3, stone: P_ALABASTER_SH, trim: P_BRASS });
  }

  // Projecting Corbelled South Star-Arch Portal (2.1875m wide x 2.5625m tall, ZERO glass!)
  g.box(MID_X - 23, FLOOR1_TOP, D_WALL, MID_X + 23, FLOOR2_TOP + 15, D_WALL + 8, alabasterWallPaint);
  g.clearBox(MID_X - DOOR_HALF, FLOOR1_TOP, D_WALL - 7, MID_X + DOOR_HALF, FLOOR1_TOP + DOOR_H - 1, D_WALL + 10);
  const porchStamp = wallFrame(g, 'front', D_WALL + 8);
  steppedPier(porchStamp, { center: MID_X - 20, base: FLOOR1_TOP, spring: FLOOR2_TOP + 12, half: 2, stone: P_ALABASTER_SH, trim: P_BRASS });
  steppedPier(porchStamp, { center: MID_X + 20, base: FLOOR1_TOP, spring: FLOOR2_TOP + 12, half: 2, stone: P_ALABASTER_SH, trim: P_BRASS });
  archRing(porchStamp, {
    center: MID_X,
    spring: FLOOR1_TOP + DOOR_H - 15,
    radius: DOOR_HALF,
    thickness: 4,
    depth: 4,
    stone: P_ALABASTER_BR,
    joint: P_QUOIN,
    key: P_GOLD,
  });
  // Pediment & gilded tuning-fork crest over South portal
  for (let py = 0; py <= 13; py += 1) {
    const hw = Math.max(3, 23 - Math.floor(py * 1.5));
    g.box(MID_X - hw, FLOOR2_TOP + 16 + py, D_WALL + 1, MID_X + hw, FLOOR2_TOP + 16 + py, D_WALL + 9, P_SLATE_MAIN);
  }
  // Flanking wall-mounted star-lantern sconces on porch piers
  for (const sx of [MID_X - 22, MID_X + 22]) {
    g.box(sx, 33, D_WALL + 8, sx + 1, 38, D_WALL + 10, P_BRONZE, MAT_METAL);
    g.box(sx - 1, 28, D_WALL + 8, sx + 1, 32, D_WALL + 10, COL.starGlow, MAT_LAMP);
  }

  // =========================================================================
  // 3. STEEP BLUE-SLATE GABLE ROOF, OCTAGONAL RESONATOR DRUM & DOME FINIAL
  // =========================================================================
  const roofRise = 36;
  for (let ry = 0; ry <= roofRise; ry += 1) {
    const zInset = Math.floor((ry / roofRise) * 56);
    const zMin = C - 4 + zInset;
    const zMax = D_WALL + 4 - zInset;
    if (zMin > zMax) break;
    const tCol = ry % 5 === 0 ? P_SLATE_DARK : P_SLATE_MAIN;
    g.box(A, PLATE + ry, Math.max(C, zMin + 3), A + 5, PLATE + ry, Math.min(D_WALL, zMax - 3), P_ALABASTER_BR);
    g.box(B - 5, PLATE + ry, Math.max(C, zMin + 3), B, PLATE + ry, Math.min(D_WALL, zMax - 3), P_ALABASTER_BR);
    g.box(A - 4, PLATE + ry, zMin, B + 4, PLATE + ry, zMin + 3, tCol);
    g.box(A - 4, PLATE + ry, zMax - 3, B + 4, PLATE + ry, zMax, tCol);
  }
  g.box(A - 4, PLATE + roofRise, MID_Z - 2, B + 4, PLATE + roofRise + 2, MID_Z + 2, P_BRASS, MAT_METAL);

  // Central Octagonal Alabaster & Gilded-Bronze Acoustic Resonator Drum (y = 105..154)
  const DRUM_R = 26;
  for (let y = 105; y <= 154; y += 1) {
    for (let z = MID_Z - DRUM_R; z <= MID_Z + DRUM_R; z += 1) {
      for (let x = MID_X - DRUM_R; x <= MID_X + DRUM_R; x += 1) {
        const dx = Math.abs(x - MID_X);
        const dz = Math.abs(z - MID_Z);
        const oct = Math.max(dx, dz, Math.floor((dx + dz) * 0.72));
        if (oct <= DRUM_R && oct >= DRUM_R - 4) {
          const isRib = dx <= 1 || dz <= 1 || Math.abs(dx - dz) <= 1;
          g.set(x, y, z, (isRib ? P_BRASS : P_ALABASTER_BR)(x, y, z), isRib ? MAT_METAL : undefined);
        } else if (oct < DRUM_R - 4 && y <= 148) {
          g.clear(x, y, z);
        }
      }
    }
  }
  // Ribbed Slate & Gilded-Bronze Acoustic Dome (y = 155..183)
  for (let dy = 0; dy <= 28; dy += 1) {
    const r = Math.max(3, Math.round(DRUM_R * Math.cos((dy / 28) * (Math.PI / 2))));
    const y = 155 + dy;
    for (let z = MID_Z - r; z <= MID_Z + r; z += 1) {
      for (let x = MID_X - r; x <= MID_X + r; x += 1) {
        const dx = Math.abs(x - MID_X);
        const dz = Math.abs(z - MID_Z);
        const dist = Math.hypot(dx, dz);
        if (dist <= r && dist >= Math.max(0, r - 4)) {
          const isRib = dx <= 1 || dz <= 1 || Math.abs(dx - dz) <= 1;
          g.set(x, y, z, (isRib ? P_GOLD : P_SLATE_MAIN)(x, y, z), isRib ? MAT_METAL : undefined);
        }
      }
    }
  }
  // Solid dome apex plinth cap (y = 183..186) + Movable Tuning-Fork Finial (`FORK_NODE`, y = 187..205 -> 12.875m)
  g.box(MID_X - 4, 183, MID_Z - 4, MID_X + 4, 186, MID_Z + 4, P_BRASS, MAT_METAL);
  g.box(MID_X - 1, 187, MID_Z - 1, MID_X + 1, 192, MID_Z + 1, P_GOLD, FORK_NODE);
  g.box(MID_X - 8, 192, MID_Z - 1, MID_X + 8, 193, MID_Z + 1, P_GOLD, FORK_NODE);
  g.box(MID_X - 8, 194, MID_Z - 1, MID_X - 6, 205, MID_Z + 1, P_GOLD, FORK_NODE);
  g.box(MID_X + 6, 194, MID_Z - 1, MID_X + 8, 205, MID_Z + 1, P_GOLD, FORK_NODE);
  g.box(MID_X - 1, 194, MID_Z - 1, MID_X + 1, 200, MID_Z + 1, COL.starGlow, FORK_NODE);

  // =========================================================================
  // 4. NORTH STAR-SAND CRUCIBLE HEARTH (HOLLOW VERTICAL FLUE)
  // =========================================================================
  g.box(MID_X - 9, 0, 18, MID_X + 9, 172, 33, alabasterWallPaint);
  g.box(MID_X - 10, 169, 17, MID_X + 10, 172, 34, P_BRASS, MAT_METAL);
  // True uninterrupted hollow vertical flue straight to open sky
  g.clearBox(MID_X - 4, FLOOR1_TOP + 5, 21, MID_X + 4, 177, 27);
  // South-facing firebox opening into 1F sanctum & glowing star-sand crucible embers
  g.clearBox(MID_X - 4, FLOOR1_TOP + 4, 27, MID_X + 4, FLOOR1_TOP + 20, 36);
  g.box(MID_X - 3, FLOOR1_TOP + 3, 22, MID_X + 3, FLOOR1_TOP + 5, 27, COL.starGlow, MAT_LAMP);

  // =========================================================================
  // 5. WALKABLE 2-STORY INTERIOR: GALLERY, 1:2 L-STAIRCASE & MOVABLE RING
  // =========================================================================
  // 2F Walnut Observation Gallery encircling central acoustic well (x = 69..141, z = 56..115 open)
  g.box(A + WT, FLOOR2_SLAB, C + WT, B - WT, FLOOR2_TOP - 1, D_WALL - WT, P_WALNUT_MD);
  g.clearBox(69, FLOOR2_SLAB - 1, 56, 141, FLOOR2_TOP + 3, 115);
  // Walnut & gilded-bronze balustrade ringing central acoustic well
  g.box(67, FLOOR2_TOP, 54, 143, FLOOR2_TOP + 10, 55, P_WALNUT_DK);
  g.box(67, FLOOR2_TOP, 116, 143, FLOOR2_TOP + 10, 117, P_WALNUT_DK);
  g.box(67, FLOOR2_TOP, 54, 68, FLOOR2_TOP + 10, 117, P_WALNUT_DK);
  g.box(142, FLOOR2_TOP, 54, 143, FLOOR2_TOP + 10, 117, P_WALNUT_DK);
  g.box(67, FLOOR2_TOP + 11, 54, 143, FLOOR2_TOP + 12, 55, P_BRASS, MAT_METAL);
  g.box(67, FLOOR2_TOP + 11, 116, 143, FLOOR2_TOP + 12, 117, P_BRASS, MAT_METAL);
  g.box(67, FLOOR2_TOP + 11, 54, 68, FLOOR2_TOP + 12, 117, P_BRASS, MAT_METAL);
  g.box(142, FLOOR2_TOP + 11, 54, 143, FLOOR2_TOP + 12, 117, P_BRASS, MAT_METAL);

  // Continuous L-Shaped 1:2 Smoked-Walnut Staircase (West Bay x = 38..58 + SW corner)
  // Stairwell cutout on 2F (x = 38..59, z = 54..136)
  g.clearBox(38, FLOOR2_SLAB - 1, 54, 59, FLOOR2_TOP + 3, 136);
  // Lower short flight going West (-X) along SW interior (z = 118..136, width = 1.1875m)
  // 11 steps: x = 80..79 down to x = 60..59, y_top = 3..13 (walkable 4..14), clear of South portal (88..122)
  for (let i = 0; i < 11; i += 1) {
    const sx1 = 80 - i * 2;
    const sx0 = sx1 - 1;
    const syTop = FLOOR1_TOP + i;
    g.box(sx0, FLOOR1_TOP, 118, sx1, syTop - 1, 136, P_WALNUT_DK);
    g.box(sx0, syTop, 118, sx1, syTop, 136, P_WALNUT_MD);
  }
  // SW corner turning landing (x = 38..58, z = 118..136, solid top = 13, walkable = 14)
  g.box(38, FLOOR1_TOP, 118, 58, 12, 136, P_WALNUT_DK);
  g.box(38, 13, 118, 58, 13, 136, P_WALNUT_MD);
  // Main West flight going North (-Z) along West wall (x = 38..58, width = 1.3125m)
  // 32 steps: z = 117..116 down to z = 55..54, y_top = 14..45 (walkable 15..46 = FLOOR2_TOP!)
  for (let i = 0; i < 32; i += 1) {
    const sz1 = 117 - i * 2;
    const sz0 = sz1 - 1;
    const syTop = 14 + i;
    g.box(38, FLOOR1_TOP, sz0, 58, syTop - 1, sz1, P_WALNUT_DK);
    g.box(38, syTop, sz0, 58, syTop, sz1, P_WALNUT_MD);
  }
  // Solid 2F stairwell parapet along East edge (x = 60..61, z = 54..136), leaving z = 34..53 wide open!
  g.box(60, FLOOR2_TOP, 54, 61, FLOOR2_TOP + 10, 136, P_WALNUT_DK);
  g.box(60, FLOOR2_TOP + 11, 54, 61, FLOOR2_TOP + 12, 136, P_BRASS, MAT_METAL);

  // Central Stepped Basalt & Brass Starfall Crystal Core Pedestal (MID_X, MID_Z)
  g.box(MID_X - 14, FLOOR1_TOP, MID_Z - 14, MID_X + 14, FLOOR1_TOP + 3, MID_Z + 14, P_PLINTH_DK);
  g.box(MID_X - 10, FLOOR1_TOP + 4, MID_Z - 10, MID_X + 10, FLOOR1_TOP + 7, MID_Z + 10, P_PLINTH_MD);
  g.box(MID_X - 6, FLOOR1_TOP + 8, MID_Z - 6, MID_X + 6, FLOOR1_TOP + 14, MID_Z + 6, P_PLINTH_DK);
  g.box(MID_X - 8, FLOOR1_TOP + 14, MID_Z - 8, MID_X + 8, FLOOR1_TOP + 16, MID_Z + 8, P_BRASS, MAT_METAL);

  // Movable Starfall Resonator Crystal Core & Concentric Gilded-Bronze Armillary Ring (`RING_NODE`)
  // Solidly mounted atop pedestal cap at y = FLOOR1_TOP + 17 so zero detached cells!
  g.box(MID_X - 3, FLOOR1_TOP + 17, MID_Z - 3, MID_X + 3, FLOOR1_TOP + 21, MID_Z + 3, P_BRASS, RING_NODE);
  // Faceted starfall crystal core (y = 25..43)
  for (let dy = 0; dy <= 18; dy += 1) {
    const r = dy <= 9 ? Math.floor(1 + dy * 0.48) : Math.max(0, Math.floor(5.4 - (dy - 9) * 0.56));
    const col = dy >= 6 && dy <= 12 ? COL.starGlow : P_CRYSTAL;
    g.box(MID_X - r, FLOOR1_TOP + 22 + dy, MID_Z - r, MID_X + r, FLOOR1_TOP + 22 + dy, MID_Z + r, col, RING_NODE);
  }
  // Connected gilded-bronze harmonic ring & 4 radial spokes anchored to central crystal collar
  const ringY = FLOOR1_TOP + 31;
  g.box(MID_X - 14, ringY - 1, MID_Z - 1, MID_X + 14, ringY + 1, MID_Z + 1, P_GOLD, RING_NODE);
  g.box(MID_X - 1, ringY - 1, MID_Z - 14, MID_X + 1, ringY + 1, MID_Z + 14, P_GOLD, RING_NODE);
  g.box(MID_X - 14, ringY - 1, MID_Z - 14, MID_X + 14, ringY + 1, MID_Z - 12, P_BRASS, RING_NODE);
  g.box(MID_X - 14, ringY - 1, MID_Z + 12, MID_X + 14, ringY + 1, MID_Z + 14, P_BRASS, RING_NODE);
  g.box(MID_X - 14, ringY - 1, MID_Z - 14, MID_X - 12, ringY + 1, MID_Z + 14, P_BRASS, RING_NODE);
  g.box(MID_X + 12, ringY - 1, MID_Z - 14, MID_X + 14, ringY + 1, MID_Z + 14, P_BRASS, RING_NODE);

  // East 1F Acoustic Workbench & Star-Chart Lectern (grounded cleanly)
  g.box(156, FLOOR1_TOP, 82, 172, FLOOR1_TOP + 13, 108, P_WALNUT_DK);
  g.box(157, FLOOR1_TOP + 14, 83, 171, FLOOR1_TOP + 14, 107, P_VELLUM);

  // =========================================================================
  // 6. RECESSED LAPIS LANCET WINDOWS (16 glassPanes) & 4 WIND-SWAY BANNERS
  // =========================================================================
  // South (+Z) 1F & 2F windows flanking portal
  for (const wy0 of [FLOOR1_TOP + 13, FLOOR2_TOP + 10]) {
    addLancetWindowZ(g, A + 18, A + 31, wy0, wy0 + 21, D_WALL, 1, rawPanes);
    addLancetWindowZ(g, B - 31, B - 18, wy0, wy0 + 21, D_WALL, 1, rawPanes);
  }
  // North (-Z) 1F & 2F windows flanking crucible chimney
  for (const wy0 of [FLOOR1_TOP + 13, FLOOR2_TOP + 10]) {
    addLancetWindowZ(g, A + 18, A + 31, wy0, wy0 + 21, C, -1, rawPanes);
    addLancetWindowZ(g, B - 31, B - 18, wy0, wy0 + 21, C, -1, rawPanes);
  }
  // West (-X) & East (+X) 1F & 2F windows
  for (const wy0 of [FLOOR1_TOP + 13, FLOOR2_TOP + 10]) {
    addLancetWindowX(g, C + 20, C + 33, wy0, wy0 + 21, A, -1, rawPanes);
    addLancetWindowX(g, D_WALL - 33, D_WALL - 20, wy0, wy0 + 21, A, -1, rawPanes);
    addLancetWindowX(g, C + 20, C + 33, wy0, wy0 + 21, B, 1, rawPanes);
    addLancetWindowX(g, D_WALL - 33, D_WALL - 20, wy0, wy0 + 21, B, 1, rawPanes);
  }

  // 4 Astral Order Harmonic Banners (`clothParts`, `pin: 'top'`, ACTIVE WIND-SWAY!)
  // Mounted on solid wall-anchored gilded-bronze crossbars completely clear of portal & windows
  const bannerDefs = [
    {
      id: 'south_west_astral_banner',
      cx: MID_X - 31,
      topY: FLOOR2_TOP + 28,
      wallZ: D_WALL,
      outDir: 1,
      tint: 0x2f375e,
      amplitude: 0.095,
      frequency: 1.85,
      phase: 0.35,
    },
    {
      id: 'south_east_astral_banner',
      cx: MID_X + 31,
      topY: FLOOR2_TOP + 28,
      wallZ: D_WALL,
      outDir: 1,
      tint: 0x264e59,
      amplitude: 0.105,
      frequency: 2.05,
      phase: 1.75,
    },
    {
      id: 'north_west_astral_banner',
      cx: MID_X - 31,
      topY: FLOOR2_TOP + 28,
      wallZ: C,
      outDir: -1,
      tint: 0x264e59,
      amplitude: 0.09,
      frequency: 1.72,
      phase: 3.1,
    },
    {
      id: 'north_east_astral_banner',
      cx: MID_X + 31,
      topY: FLOOR2_TOP + 28,
      wallZ: C,
      outDir: -1,
      tint: 0x2f375e,
      amplitude: 0.11,
      frequency: 2.18,
      phase: 4.55,
    },
  ];
  for (const bd of bannerDefs) {
    const barZ = bd.wallZ + bd.outDir * 5;
    const armZ0 = Math.min(bd.wallZ - bd.outDir, barZ);
    const armZ1 = Math.max(bd.wallZ - bd.outDir, barZ);
    // Wall-anchored gilded-bronze mounting arm & horizontal banner crossbar
    g.box(bd.cx, bd.topY, armZ0, bd.cx + 1, bd.topY + 1, armZ1, P_BRASS, MAT_METAL);
    g.box(bd.cx - 5, bd.topY, barZ, bd.cx + 5, bd.topY + 1, barZ, P_BRASS, MAT_METAL);
    rawCloths.push({
      id: bd.id,
      gx: bd.cx + 0.5,
      gy: bd.topY - 12,
      gz: barZ + 0.5,
      size: [0.64, 1.52],
      rotation: [0, 0, 0],
      tint: bd.tint,
      pin: 'top',
      amplitude: bd.amplitude,
      frequency: bd.frequency,
      phase: bd.phase,
    });
  }

  // Final re-carve safety pass on South Star-Arch Portal
  g.clearBox(MID_X - DOOR_HALF, FLOOR1_TOP, D_WALL - 7, MID_X + DOOR_HALF, FLOOR1_TOP + DOOR_H - 1, D_WALL + 10);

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

  resolvedCtx.inspectGrid?.(g, 'root');
  const effectiveCtx = { ...resolvedCtx, lodLevel: resolvedCtx.lodLevel ?? resolvedCtx.lod ?? 0 };
  const handle = finish(resolvedId, g, effectiveCtx, {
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
      if (buf && (buf.materialKey === RING_NODE || buf.materialKey === FORK_NODE)) {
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
  handle.fluidContainers = fluidContainers;
  handle.groundOffsetY = 0;

  if (handle.userData) {
    handle.userData.accentHex = shadeColorHex(COL.mudGoldLeaf, 1.05);
  }
  return handle;
}

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[11.375,12.875,10.75],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"hall","x":0,"z":0,"hx":4.55,"hz":4.3,"floorY":0,"ceiling":10.9437}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
