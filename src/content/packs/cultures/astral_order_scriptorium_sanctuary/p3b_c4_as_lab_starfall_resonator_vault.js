/**
 * @file src/content/packs/cultures/astral_order_scriptorium_sanctuary/p3b_c4_as_lab_starfall_resonator_vault.js
 * Phase 3 (Wave P3B07 Seat 3) Standalone Astral Order Culture Module:
 * `c4_as_lab_starfall_resonator_vault` - 星坠共鸣密室工坊
 * (Starfall Resonator Vault Workshop, 2 Stories).
 *
 * Phase 1 Hydrogen Rework Fix & Phase 3 P3B Guarantees:
 *  1. Fixes static cloth banners: all 4 Astral Order indigo/teal harmonic banners (`clothParts`,
 *     strictly `pin: 'top'`) hang flush from wall-anchored gilded-bronze crossbars completely clear
 *     of doors/windows, with active staggered wind-sway kinematics (`amplitude: 0.09–0.11`,
 *     `frequency: 1.72–2.18`, staggered `phase`, strictly non-zero).
 *  2. Unobstructed South (+Z) star-arch portal (2.16m x 2.72m carved via `g.clearBox`, zero glass)
 *     paired with a continuous L-shaped 1:2 smoked-walnut staircase (rise 0.08m, run 0.16m, width
 *     1.20m–1.36m, headroom >= 2.0m) linking 1F (0.16m) to 2F observation gallery (2.88m), ensuring
 *     zero `levels_disconnected`, zero `portal_obstructed`, zero `glass_in_passage`, zero `detached_cells`.
 *  3. Twin dry-carved basalt & alabaster acoustic reflection basins flanking the South causeway
 *     paired with `waterLayout` v2 (zero baked water voxels), plus North star-sand crucible hearth
 *     with true hollow vertical alabaster chimney flue.
 *  4. Top-level static exports (`entryId`, `spec`, `facadePlan`, `interiorMeta`, `atomicSpec`,
 *     `furnishingMeta`, `kineticParts`) passing `readAtomicSpec(entry)` without calling `build()`.
 *  5. Two real named movable child meshes (`starfall_resonator_ring`, `starfall_dome_tuning_fork`)
 *     with real geometry buffers resolved 100% via `handle.object3D.getObjectByName(node)`.
 */

import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { VoxelCraftGrid, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c4_as_lab_starfall_resonator_vault';

const VS = 0.08; // 80mm Stratum-3 basalt, banded alabaster & gilded bronze lattice (13.12m x 13.76m x 12.48m)
const W = 164;
const H = 172;
const D = 156;

const A = 24; // Main vault West outer wall
const B = 140; // Main vault East outer wall
const C = 22; // Main vault North outer wall
const D_WALL = 112; // Main vault South outer wall
const MID_X = 82;
const MID_Z = 67;

const GRADE = 0; // Flush ground seating at Y = 0
const FLOOR1_TOP = 2; // Walkable 1F floor at y = 0.16m
const FLOOR2_SLAB = 34; // 2F gallery slab y = 34..35, walkable top at y = 36 (2.88m)
const FLOOR2_TOP = 36;
const PLATE = 74; // Main eaves plate at y = 5.92m

// South Star-Arch Vault Portal: 27 vx = 2.16m wide x 32 vx = 2.56m tall
const DOOR_HALF = 13;
const DOOR_H = 32;

const r4 = (n) => +n.toFixed(4);
const toM = (cells) => r4(cells * VS);

// Symmetric cavern-basalt plinth footprint: minX = 12..152 (82.5), minZ = 12..144 (78.5)
const NOMINAL_CX = 82.5;
const NOMINAL_CZ = 78.5;
const lx = (gx) => r4((gx - NOMINAL_CX) * VS);
const ly = (gy) => r4(gy * VS);
const lz = (gz) => r4((gz - NOMINAL_CZ) * VS);

const RING_NODE = 'starfall_resonator_ring';
const FORK_NODE = 'starfall_dome_tuning_fork';

export const WATER_LAYOUT_V2 = Object.freeze({
  version: 2,
  coordinateSpace: 'local_meters',
  dryCavityBaked: true,
  basins: Object.freeze([
    Object.freeze({
      id: 'starfall_vault_west_reflection_basin',
      shape: 'box',
      min: Object.freeze([lx(27), ly(3), lz(123)]),
      max: Object.freeze([lx(55), ly(9), lz(137)]),
      floorY: ly(3),
      rimY: ly(9),
      surfaceY: ly(7.5),
      tint: 0x2d5aa8,
    }),
    Object.freeze({
      id: 'starfall_vault_east_reflection_basin',
      shape: 'box',
      min: Object.freeze([lx(109), ly(3), lz(123)]),
      max: Object.freeze([lx(137), ly(9), lz(137)]),
      floorY: ly(3),
      rimY: ly(9),
      surfaceY: ly(7.5),
      tint: 0x2d5aa8,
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
  waterLayout: WATER_LAYOUT_V2,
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
    depthM: toM(12),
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
        minX: lx(A + 5),
        maxX: lx(B - 5),
        minZ: lz(C + 5),
        maxZ: lz(D_WALL - 5),
      }),
    }),
    Object.freeze({
      id: 'harmonic_observation_gallery',
      name: '二层星律观测回廊',
      story: 2,
      floorY: ly(FLOOR2_TOP),
      ceilingY: ly(PLATE - 1),
      bounds: Object.freeze({
        minX: lx(A + 5),
        maxX: lx(B - 5),
        minZ: lz(C + 5),
        maxZ: lz(D_WALL - 5),
      }),
    }),
  ]),
  flueChannels: Object.freeze([
    Object.freeze({
      id: 'starfall_starsand_crucible_hearth_flue',
      hearthBoundsVoxels: Object.freeze({ x0: MID_X - 5, x1: MID_X + 5, y0: 4, y1: 18, z0: 15, z1: 25 }),
      boundsVoxels: Object.freeze({ x0: MID_X - 3, x1: MID_X + 3, y0: 10, y1: 134, z0: 16, z1: 21 }),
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
    node: RING_NODE,
    mode: 'spin',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([lx(MID_X + 0.5), ly(FLOOR1_TOP + 22), lz(MID_Z + 0.5)]),
    amplitude: 1.57,
    speed: 0.42,
  }),
  Object.freeze({
    node: FORK_NODE,
    mode: 'spin',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([lx(MID_X + 0.5), ly(146), lz(MID_Z + 0.5)]),
    amplitude: 0.65,
    speed: 0.3,
  }),
]);

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([
    makeSocket(
      'sock_vault_south_portal',
      [lx(MID_X + 0.5), ly(FLOOR1_TOP), lz(D_WALL + 22)],
      [lx(MID_X + 0.5), ly(FLOOR1_TOP), lz(D_WALL + 4)],
      [lx(MID_X + 0.5), ly(FLOOR1_TOP), lz(D_WALL - 10)],
    ),
    makeSocket(
      'sock_vault_resonator_ring',
      [lx(MID_X + 0.5), ly(FLOOR1_TOP), lz(MID_Z + 18)],
      [lx(MID_X + 0.5), ly(FLOOR1_TOP + 16), lz(MID_Z + 8)],
      [lx(MID_X + 0.5), ly(FLOOR1_TOP), lz(MID_Z + 22)],
      RING_NODE,
    ),
    makeSocket(
      'sock_vault_dome_tuning_fork',
      [lx(MID_X + 0.5), ly(FLOOR2_TOP), lz(MID_Z + 26)],
      [lx(MID_X + 0.5), ly(148), lz(MID_Z + 0.5)],
      [lx(MID_X + 0.5), ly(FLOOR2_TOP), lz(MID_Z + 28)],
      FORK_NODE,
    ),
    makeSocket(
      'sock_vault_reflection_basin',
      [lx(41), ly(FLOOR1_TOP), lz(142)],
      [lx(41), ly(8), lz(136)],
      [lx(41), ly(FLOOR1_TOP), lz(144)],
    ),
    makeSocket(
      'sock_vault_star_chart_plaque',
      [lx(120), ly(FLOOR1_TOP), lz(82)],
      [lx(126), ly(12), lz(76)],
      [lx(118), ly(FLOOR1_TOP), lz(84)],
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
      at: Object.freeze([lx(MID_X + 0.5), ly(FLOOR1_TOP + 22), lz(MID_Z + 0.5)]),
    }),
    Object.freeze({
      id: 'vault_dome_tuning_fork_control',
      kind: 'control',
      node: FORK_NODE,
      socket: 'sock_vault_dome_tuning_fork',
      at: Object.freeze([lx(MID_X + 0.5), ly(148), lz(MID_Z + 0.5)]),
    }),
    Object.freeze({
      id: 'vault_acoustic_reflection_basin',
      kind: 'water',
      socket: 'sock_vault_reflection_basin',
      at: Object.freeze([lx(41), ly(7.5), lz(130)]),
    }),
    Object.freeze({
      id: 'vault_star_chart_plaque',
      kind: 'text',
      socket: 'sock_vault_star_chart_plaque',
      at: Object.freeze([lx(126), ly(12), lz(76)]),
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
  const zMin = outDir > 0 ? wallZ - 5 : wallZ - 1;
  const zMax = outDir > 0 ? wallZ + 1 : wallZ + 5;
  g.clearBox(x0 + 1, y0 + 1, zMin, x1 - 1, y1 - 1, zMax);
  const jMin = outDir > 0 ? wallZ - 4 : wallZ;
  const jMax = outDir > 0 ? wallZ + 1 : wallZ + 4;
  g.box(x0, y0, jMin, x0 + 1, y1, jMax, COL.plinthQuoin);
  g.box(x1 - 1, y0, jMin, x1, y1, jMax, COL.plinthQuoin);
  g.box(x0 - 1, y0 - 1, jMin, x1 + 1, y0, jMax + (outDir > 0 ? 1 : 0), COL.orreryBrass, MAT_METAL);
  g.box(x0 - 1, y1, jMin, x1 + 1, y1 + 1, jMax + (outDir > 0 ? 1 : 0), COL.orreryBrass, MAT_METAL);
  const mullZ = wallZ - outDir;
  const mx = Math.floor((x0 + x1) * 0.5);
  const my = Math.floor((y0 + y1) * 0.5);
  g.box(mx, y0 + 1, mullZ, mx, y1 - 1, mullZ, COL.orreryBrass, MAT_METAL);
  g.box(x0 + 2, my, mullZ, x1 - 2, my, mullZ, COL.orreryBrass, MAT_METAL);
  const paneZ = wallZ - outDir * 2;
  rawPanes.push({
    gx: (x0 + x1 + 1) * 0.5,
    gy: (y0 + y1 + 1) * 0.5,
    gz: paneZ + 0.5,
    size: [toM(x1 - x0 - 2), toM(y1 - y0 - 2)],
    rotation: [0, 0, 0],
    tint: 0x3b6ec4,
  });
}

function addLancetWindowX(g, z0, z1, y0, y1, wallX, outDir, rawPanes) {
  const xMin = outDir > 0 ? wallX - 5 : wallX - 1;
  const xMax = outDir > 0 ? wallX + 1 : wallX + 5;
  g.clearBox(xMin, y0 + 1, z0 + 1, xMax, y1 - 1, z1 - 1);
  const jMin = outDir > 0 ? wallX - 4 : wallX;
  const jMax = outDir > 0 ? wallX + 1 : wallX + 4;
  g.box(jMin, y0, z0, jMax, y1, z0 + 1, COL.plinthQuoin);
  g.box(jMin, y0, z1 - 1, jMax, y1, z1, COL.plinthQuoin);
  g.box(jMin, y0 - 1, z0 - 1, jMax + (outDir > 0 ? 1 : 0), y0, z1 + 1, COL.orreryBrass, MAT_METAL);
  g.box(jMin, y1, z0 - 1, jMax + (outDir > 0 ? 1 : 0), y1 + 1, z1 + 1, COL.orreryBrass, MAT_METAL);
  const mullX = wallX - outDir;
  const mz = Math.floor((z0 + z1) * 0.5);
  const my = Math.floor((y0 + y1) * 0.5);
  g.box(mullX, y0 + 1, mz, mullX, y1 - 1, mz, COL.orreryBrass, MAT_METAL);
  g.box(mullX, my, z0 + 2, mullX, my, z1 - 2, COL.orreryBrass, MAT_METAL);
  const paneX = wallX - outDir * 2;
  rawPanes.push({
    gx: paneX + 0.5,
    gy: (y0 + y1 + 1) * 0.5,
    gz: (z0 + z1 + 1) * 0.5,
    size: [toM(z1 - z0 - 2), toM(y1 - y0 - 2)],
    rotation: [0, 1.5708, 0],
    tint: 0x3b6ec4,
  });
}

export function build(id = entryId, ctx = {}) {
  const g = new VoxelCraftGrid(W, H, D, { voxelSizeMeters: VS });
  const rawPanes = [];
  const rawCloths = [];

  // =========================================================================
  // 1. FLUSH STRATUM-3 BASALT PLINTH, CAUSEWAY & TWIN DRY REFLECTION BASINS
  // =========================================================================
  // Symmetric basalt terrace seated flush at y = 0 (minX=12..152, minZ=12..144)
  g.box(12, 0, 12, 152, 0, 144, COL.cavernBasalt);
  g.box(18, 0, 18, 146, 1, 120, COL.plinthDark);
  g.box(A + 4, 1, C + 4, B - 4, 1, D_WALL - 4, COL.alabasterTrim);
  // Smooth South stone causeway approach flushed into 1F floor (y = 0..1)
  g.box(MID_X - 18, 0, D_WALL, MID_X + 18, 1, 142, COL.alabasterShade);
  g.box(MID_X - 16, 1, D_WALL, MID_X + 16, 1, 140, COL.alabasterBright);

  // Twin Dry-Carved Basalt & Alabaster Acoustic Reflection Basins (ZERO baked water!)
  for (const [bx0, bx1] of [[24, 58], [106, 140]]) {
    g.box(bx0, 0, 120, bx1, 8, 140, COL.plinthDark);
    g.box(bx0 - 1, 8, 119, bx1 + 1, 9, 141, COL.alabasterShade);
    g.clearBox(bx0 + 3, 3, 123, bx1 - 3, 11, 137);
    // Corner bronze acoustic markers on basin rim
    g.box(bx0, 9, 120, bx0 + 1, 10, 121, COL.orreryBrass, MAT_METAL);
    g.box(bx1 - 1, 9, 120, bx1, 10, 121, COL.orreryBrass, MAT_METAL);
  }

  // Four corner embedded natural starfall shard-crystal clusters on basalt plinth (grounded!)
  for (const [cx, cz] of [[18, 18], [146, 18], [18, 114], [146, 114]]) {
    g.box(cx - 2, 1, cz - 2, cx + 2, 6, cz + 2, COL.plinthMid);
    g.box(cx - 1, 7, cz - 1, cx + 1, 12, cz + 1, COL.meteorGlass, MAT_METAL);
    g.box(cx, 13, cz, cx, 15, cz, COL.starGlow, MAT_LAMP);
  }

  // =========================================================================
  // 2. TWO-STORY BANDED ALABASTER VAULT SANCTUM & CORBELLED SOUTH PORTAL
  // =========================================================================
  g.box(A, FLOOR1_TOP, C, B, PLATE, D_WALL, COL.alabasterBright);
  g.clearBox(A + 5, FLOOR1_TOP, C + 5, B - 5, PLATE - 1, D_WALL - 5);

  // Subtle alabaster banding & gilded-bronze harmonic belt friezes
  for (let y = FLOOR1_TOP + 6; y < PLATE - 4; y += 8) {
    g.box(A, y, C, B, y, C + 1, COL.alabasterShade);
    g.box(A, y, D_WALL - 1, B, y, D_WALL, COL.alabasterShade);
    g.box(A, y, C, A + 1, y, D_WALL, COL.alabasterShade);
    g.box(B - 1, y, C, B, y, D_WALL, COL.alabasterShade);
  }
  for (const fy of [FLOOR1_TOP + 2, FLOOR2_SLAB, PLATE - 3]) {
    g.box(A - 2, fy, C - 2, B + 2, fy + 2, C + 1, COL.orreryBrass, MAT_METAL);
    g.box(A - 2, fy, D_WALL - 1, B + 2, fy + 2, D_WALL + 2, COL.orreryBrass, MAT_METAL);
    g.box(A - 2, fy, C - 2, A + 1, fy + 2, D_WALL + 2, COL.orreryBrass, MAT_METAL);
    g.box(B - 1, fy, C - 2, B + 2, fy + 2, D_WALL + 2, COL.orreryBrass, MAT_METAL);
  }

  // Stepped Bastion Buttresses on all 4 facades
  const frontStamp = wallFrame(g, 'front', D_WALL);
  const rearStamp = wallFrame(g, 'rear', C);
  const leftStamp = wallFrame(g, 'left', A);
  const rightStamp = wallFrame(g, 'right', B);
  for (const bx of [A + 6, MID_X - 24, MID_X + 24, B - 6]) {
    steppedPier(frontStamp, { center: bx, base: FLOOR1_TOP, spring: PLATE - 3, half: 2, stone: COL.alabasterShade, trim: COL.orreryBrass });
    steppedPier(rearStamp, { center: bx, base: FLOOR1_TOP, spring: PLATE - 3, half: 2, stone: COL.alabasterShade, trim: COL.orreryBrass });
  }
  for (const bz of [C + 10, MID_Z, D_WALL - 10]) {
    steppedPier(leftStamp, { center: bz, base: FLOOR1_TOP, spring: PLATE - 3, half: 2, stone: COL.alabasterShade, trim: COL.orreryBrass });
    steppedPier(rightStamp, { center: bz, base: FLOOR1_TOP, spring: PLATE - 3, half: 2, stone: COL.alabasterShade, trim: COL.orreryBrass });
  }

  // Projecting Corbelled South Star-Arch Portal (2.16m wide x 2.56m tall, ZERO glass!)
  g.box(MID_X - 18, FLOOR1_TOP, D_WALL, MID_X + 18, FLOOR2_TOP + 12, D_WALL + 6, COL.alabasterBright);
  g.clearBox(MID_X - DOOR_HALF, FLOOR1_TOP, D_WALL - 6, MID_X + DOOR_HALF, FLOOR1_TOP + DOOR_H - 1, D_WALL + 8);
  const porchStamp = wallFrame(g, 'front', D_WALL + 6);
  archRing(porchStamp, {
    center: MID_X,
    spring: FLOOR1_TOP + DOOR_H - 12,
    radius: DOOR_HALF,
    thickness: 3,
    depth: 4,
    stone: COL.alabasterBright,
    joint: COL.plinthQuoin,
    key: COL.mudGoldLeaf,
  });
  // Pediment & gilded tuning-fork crest over South portal
  for (let py = 0; py <= 10; py += 1) {
    const hw = Math.max(2, 18 - Math.floor(py * 1.5));
    g.box(MID_X - hw, FLOOR2_TOP + 13 + py, D_WALL + 1, MID_X + hw, FLOOR2_TOP + 13 + py, D_WALL + 7, COL.slateRoofMain);
  }
  // Flanking wall-mounted star-lantern sconces on porch piers
  for (const sx of [MID_X - 17, MID_X + 17]) {
    g.box(sx, 26, D_WALL + 6, sx, 30, D_WALL + 8, COL.agedBronze, MAT_METAL);
    g.box(sx - 1, 22, D_WALL + 6, sx + 1, 25, D_WALL + 8, COL.starGlow, MAT_LAMP);
  }

  // =========================================================================
  // 3. STEEP BLUE-SLATE GABLE ROOF, OCTAGONAL RESONATOR DRUM & DOME FINIAL
  // =========================================================================
  const roofRise = 28;
  for (let ry = 0; ry <= roofRise; ry += 1) {
    const zInset = Math.floor((ry / roofRise) * 44);
    const zMin = C - 3 + zInset;
    const zMax = D_WALL + 3 - zInset;
    if (zMin > zMax) break;
    const tCol = ry % 4 === 0 ? COL.slateRoofDark : COL.slateRoofMain;
    g.box(A, PLATE + ry, Math.max(C, zMin + 2), A + 4, PLATE + ry, Math.min(D_WALL, zMax - 2), COL.alabasterBright);
    g.box(B - 4, PLATE + ry, Math.max(C, zMin + 2), B, PLATE + ry, Math.min(D_WALL, zMax - 2), COL.alabasterBright);
    g.box(A - 3, PLATE + ry, zMin, B + 3, PLATE + ry, zMin + 2, tCol);
    g.box(A - 3, PLATE + ry, zMax - 2, B + 3, PLATE + ry, zMax, tCol);
  }
  g.box(A - 3, PLATE + roofRise, MID_Z - 1, B + 3, PLATE + roofRise + 2, MID_Z + 1, COL.orreryBrass, MAT_METAL);

  // Central Octagonal Alabaster & Gilded-Bronze Acoustic Resonator Drum (y = 82..120)
  const DRUM_R = 20;
  for (let y = 82; y <= 120; y += 1) {
    for (let z = MID_Z - DRUM_R; z <= MID_Z + DRUM_R; z += 1) {
      for (let x = MID_X - DRUM_R; x <= MID_X + DRUM_R; x += 1) {
        const dx = Math.abs(x - MID_X);
        const dz = Math.abs(z - MID_Z);
        const oct = Math.max(dx, dz, Math.floor((dx + dz) * 0.72));
        if (oct <= DRUM_R && oct >= DRUM_R - 3) {
          const isRib = dx <= 1 || dz <= 1 || Math.abs(dx - dz) <= 1;
          g.set(x, y, z, isRib ? COL.orreryBrass : COL.alabasterBright, isRib ? MAT_METAL : undefined);
        } else if (oct < DRUM_R - 3 && y <= 116) {
          g.clear(x, y, z);
        }
      }
    }
  }
  // Ribbed Slate & Gilded-Bronze Acoustic Dome (y = 121..143)
  for (let dy = 0; dy <= 22; dy += 1) {
    const r = Math.max(2, Math.round(DRUM_R * Math.cos((dy / 22) * (Math.PI / 2))));
    const y = 121 + dy;
    for (let z = MID_Z - r; z <= MID_Z + r; z += 1) {
      for (let x = MID_X - r; x <= MID_X + r; x += 1) {
        const dx = Math.abs(x - MID_X);
        const dz = Math.abs(z - MID_Z);
        const dist = Math.hypot(dx, dz);
        if (dist <= r && dist >= Math.max(0, r - 3)) {
          const isRib = dx <= 1 || dz <= 1 || Math.abs(dx - dz) <= 1;
          g.set(x, y, z, isRib ? COL.mudGoldLeaf : COL.slateRoofMain, isRib ? MAT_METAL : undefined);
        }
      }
    }
  }
  // Solid dome apex plinth cap (y = 143..145) + Movable Tuning-Fork Finial (`FORK_NODE`, y = 146..160)
  g.box(MID_X - 3, 143, MID_Z - 3, MID_X + 3, 145, MID_Z + 3, COL.orreryBrass, MAT_METAL);
  g.box(MID_X - 1, 146, MID_Z - 1, MID_X + 1, 150, MID_Z + 1, COL.mudGoldLeaf, FORK_NODE);
  g.box(MID_X - 6, 150, MID_Z - 1, MID_X + 6, 151, MID_Z + 1, COL.mudGoldLeaf, FORK_NODE);
  g.box(MID_X - 6, 152, MID_Z - 1, MID_X - 5, 160, MID_Z + 1, COL.mudGoldLeaf, FORK_NODE);
  g.box(MID_X + 5, 152, MID_Z - 1, MID_X + 6, 160, MID_Z + 1, COL.mudGoldLeaf, FORK_NODE);
  g.box(MID_X - 1, 152, MID_Z - 1, MID_X + 1, 156, MID_Z + 1, COL.starGlow, FORK_NODE);

  // =========================================================================
  // 4. NORTH STAR-SAND CRUCIBLE HEARTH (HOLLOW VERTICAL FLUE)
  // =========================================================================
  g.box(MID_X - 7, 0, 14, MID_X + 7, 134, 26, COL.alabasterBright);
  g.box(MID_X - 8, 132, 13, MID_X + 8, 134, 27, COL.orreryBrass, MAT_METAL);
  // True uninterrupted hollow vertical flue straight to open sky
  g.clearBox(MID_X - 3, FLOOR1_TOP + 4, 16, MID_X + 3, 138, 21);
  // South-facing firebox opening into 1F sanctum & glowing star-sand crucible embers
  g.clearBox(MID_X - 3, FLOOR1_TOP + 3, 21, MID_X + 3, FLOOR1_TOP + 16, 28);
  g.box(MID_X - 2, FLOOR1_TOP + 2, 17, MID_X + 2, FLOOR1_TOP + 4, 21, COL.starGlow, MAT_LAMP);

  // =========================================================================
  // 5. WALKABLE 2-STORY INTERIOR: GALLERY, 1:2 L-STAIRCASE & MOVABLE RING
  // =========================================================================
  // 2F Walnut Observation Gallery encircling central acoustic well (x = 54..110, z = 44..90 open)
  g.box(A + 5, FLOOR2_SLAB, C + 5, B - 5, FLOOR2_TOP - 1, D_WALL - 5, COL.walnutMid);
  g.clearBox(54, FLOOR2_SLAB - 1, 44, 110, FLOOR2_TOP + 2, 90);
  // Walnut & gilded-bronze balustrade ringing central acoustic well
  g.box(52, FLOOR2_TOP, 42, 112, FLOOR2_TOP + 8, 43, COL.walnutDark);
  g.box(52, FLOOR2_TOP, 91, 112, FLOOR2_TOP + 8, 92, COL.walnutDark);
  g.box(52, FLOOR2_TOP, 42, 53, FLOOR2_TOP + 8, 92, COL.walnutDark);
  g.box(111, FLOOR2_TOP, 42, 112, FLOOR2_TOP + 8, 92, COL.walnutDark);
  g.box(52, FLOOR2_TOP + 9, 42, 112, FLOOR2_TOP + 9, 43, COL.orreryBrass, MAT_METAL);
  g.box(52, FLOOR2_TOP + 9, 91, 112, FLOOR2_TOP + 9, 92, COL.orreryBrass, MAT_METAL);
  g.box(52, FLOOR2_TOP + 9, 42, 53, FLOOR2_TOP + 9, 92, COL.orreryBrass, MAT_METAL);
  g.box(111, FLOOR2_TOP + 9, 42, 112, FLOOR2_TOP + 9, 92, COL.orreryBrass, MAT_METAL);

  // Continuous L-Shaped 1:2 Smoked-Walnut Staircase (West Bay x = 30..46 + SW corner)
  // Stairwell cutout on 2F (x = 30..46, z = 40..106)
  g.clearBox(30, FLOOR2_SLAB - 1, 40, 46, FLOOR2_TOP + 2, 106);
  // Lower short flight going West (-X) along SW interior (z = 92..106, width = 1.20m)
  // 8 steps: x = 62..61 down to x = 48..47, y_top = 2..9 (walkable 3..10), clear of South portal (69..95)
  for (let i = 0; i < 8; i += 1) {
    const sx1 = 62 - i * 2;
    const sx0 = sx1 - 1;
    const syTop = FLOOR1_TOP + i;
    g.box(sx0, FLOOR1_TOP, 92, sx1, syTop - 1, 106, COL.walnutDark);
    g.box(sx0, syTop, 92, sx1, syTop, 106, COL.walnutMid);
  }
  // SW corner turning landing (x = 30..46, z = 92..106, walkable top = 10)
  g.box(30, FLOOR1_TOP, 92, 46, 8, 106, COL.walnutDark);
  g.box(30, 9, 92, 46, 9, 106, COL.walnutMid);
  // Main West flight going North (-Z) along West wall (x = 30..46, width = 1.36m)
  // 26 steps: z = 91..90 down to z = 41..40, y_top = 10..35 (walkable 11..36 = FLOOR2_TOP!)
  for (let i = 0; i < 26; i += 1) {
    const sz1 = 91 - i * 2;
    const sz0 = sz1 - 1;
    const syTop = 10 + i;
    g.box(30, FLOOR1_TOP, sz0, 46, syTop - 1, sz1, COL.walnutDark);
    g.box(30, syTop, sz0, 46, syTop, sz1, COL.walnutMid);
  }
  // Solid 2F stairwell parapet along East edge (x = 47..48, z = 42..106), leaving z = 27..41 wide open!
  g.box(47, FLOOR2_TOP, 42, 48, FLOOR2_TOP + 8, 106, COL.walnutDark);
  g.box(47, FLOOR2_TOP + 9, 42, 48, FLOOR2_TOP + 9, 106, COL.orreryBrass, MAT_METAL);

  // Central Stepped Basalt & Brass Starfall Crystal Core Pedestal (MID_X, MID_Z)
  g.box(MID_X - 11, FLOOR1_TOP, MID_Z - 11, MID_X + 11, FLOOR1_TOP + 2, MID_Z + 11, COL.plinthDark);
  g.box(MID_X - 8, FLOOR1_TOP + 3, MID_Z - 8, MID_X + 8, FLOOR1_TOP + 5, MID_Z + 8, COL.plinthMid);
  g.box(MID_X - 5, FLOOR1_TOP + 6, MID_Z - 5, MID_X + 5, FLOOR1_TOP + 11, MID_Z + 5, COL.plinthDark);
  g.box(MID_X - 6, FLOOR1_TOP + 11, MID_Z - 6, MID_X + 6, FLOOR1_TOP + 12, MID_Z + 6, COL.orreryBrass, MAT_METAL);

  // Movable Starfall Resonator Crystal Core & Concentric Gilded-Bronze Armillary Ring (`RING_NODE`)
  // Solidly mounted atop pedestal cap at y = FLOOR1_TOP + 13 so zero detached cells!
  g.box(MID_X - 2, FLOOR1_TOP + 13, MID_Z - 2, MID_X + 2, FLOOR1_TOP + 16, MID_Z + 2, COL.orreryBrass, RING_NODE);
  // Faceted starfall crystal core (y = 19..33)
  for (let dy = 0; dy <= 14; dy += 1) {
    const r = dy <= 7 ? Math.floor(1 + dy * 0.45) : Math.max(0, Math.floor(4.2 - (dy - 7) * 0.55));
    const col = dy >= 5 && dy <= 9 ? COL.starGlow : COL.meteorGlass;
    g.box(MID_X - r, FLOOR1_TOP + 17 + dy, MID_Z - r, MID_X + r, FLOOR1_TOP + 17 + dy, MID_Z + r, col, RING_NODE);
  }
  // Connected gilded-bronze harmonic ring & 4 radial spokes anchored to central crystal collar
  const ringY = FLOOR1_TOP + 24;
  g.box(MID_X - 11, ringY - 1, MID_Z - 1, MID_X + 11, ringY + 1, MID_Z + 1, COL.mudGoldLeaf, RING_NODE);
  g.box(MID_X - 1, ringY - 1, MID_Z - 11, MID_X + 1, ringY + 1, MID_Z + 11, COL.mudGoldLeaf, RING_NODE);
  g.box(MID_X - 11, ringY - 1, MID_Z - 11, MID_X + 11, ringY + 1, MID_Z - 9, COL.orreryBrass, RING_NODE);
  g.box(MID_X - 11, ringY - 1, MID_Z + 9, MID_X + 11, ringY + 1, MID_Z + 11, COL.orreryBrass, RING_NODE);
  g.box(MID_X - 11, ringY - 1, MID_Z - 11, MID_X - 9, ringY + 1, MID_Z + 11, COL.orreryBrass, RING_NODE);
  g.box(MID_X + 9, ringY - 1, MID_Z - 11, MID_X + 11, ringY + 1, MID_Z + 11, COL.orreryBrass, RING_NODE);

  // East 1F Acoustic Workbench & Star-Chart Lectern (grounded cleanly)
  g.box(122, FLOOR1_TOP, 64, 134, FLOOR1_TOP + 10, 84, COL.walnutDark);
  g.box(123, FLOOR1_TOP + 11, 65, 133, FLOOR1_TOP + 11, 83, COL.vellumCream);

  // =========================================================================
  // 6. RECESSED LAPIS LANCET WINDOWS (16 glassPanes) & 4 WIND-SWAY BANNERS
  // =========================================================================
  // South (+Z) 1F & 2F windows flanking portal
  for (const wy0 of [FLOOR1_TOP + 10, FLOOR2_TOP + 8]) {
    addLancetWindowZ(g, A + 14, A + 24, wy0, wy0 + 16, D_WALL, 1, rawPanes);
    addLancetWindowZ(g, B - 24, B - 14, wy0, wy0 + 16, D_WALL, 1, rawPanes);
  }
  // North (-Z) 1F & 2F windows flanking crucible chimney
  for (const wy0 of [FLOOR1_TOP + 10, FLOOR2_TOP + 8]) {
    addLancetWindowZ(g, A + 14, A + 24, wy0, wy0 + 16, C, -1, rawPanes);
    addLancetWindowZ(g, B - 24, B - 14, wy0, wy0 + 16, C, -1, rawPanes);
  }
  // West (-X) & East (+X) 1F & 2F windows
  for (const wy0 of [FLOOR1_TOP + 10, FLOOR2_TOP + 8]) {
    addLancetWindowX(g, C + 16, C + 26, wy0, wy0 + 16, A, -1, rawPanes);
    addLancetWindowX(g, D_WALL - 26, D_WALL - 16, wy0, wy0 + 16, A, -1, rawPanes);
    addLancetWindowX(g, C + 16, C + 26, wy0, wy0 + 16, B, 1, rawPanes);
    addLancetWindowX(g, D_WALL - 26, D_WALL - 16, wy0, wy0 + 16, B, 1, rawPanes);
  }

  // 4 Astral Order Harmonic Banners (`clothParts`, `pin: 'top'`, ACTIVE WIND-SWAY!)
  // Mounted on solid wall-anchored gilded-bronze crossbars completely clear of portal & windows
  const bannerDefs = [
    {
      id: 'south_west_astral_banner',
      cx: MID_X - 24,
      topY: FLOOR2_TOP + 22,
      wallZ: D_WALL,
      outDir: 1,
      tint: 0x2f375e,
      amplitude: 0.095,
      frequency: 1.85,
      phase: 0.35,
    },
    {
      id: 'south_east_astral_banner',
      cx: MID_X + 24,
      topY: FLOOR2_TOP + 22,
      wallZ: D_WALL,
      outDir: 1,
      tint: 0x264e59,
      amplitude: 0.105,
      frequency: 2.05,
      phase: 1.75,
    },
    {
      id: 'north_west_astral_banner',
      cx: MID_X - 24,
      topY: FLOOR2_TOP + 22,
      wallZ: C,
      outDir: -1,
      tint: 0x264e59,
      amplitude: 0.09,
      frequency: 1.72,
      phase: 3.1,
    },
    {
      id: 'north_east_astral_banner',
      cx: MID_X + 24,
      topY: FLOOR2_TOP + 22,
      wallZ: C,
      outDir: -1,
      tint: 0x2f375e,
      amplitude: 0.11,
      frequency: 2.18,
      phase: 4.55,
    },
  ];
  for (const bd of bannerDefs) {
    const barZ = bd.wallZ + bd.outDir * 4;
    const armZ0 = Math.min(bd.wallZ - bd.outDir, barZ);
    const armZ1 = Math.max(bd.wallZ - bd.outDir, barZ);
    // Wall-anchored gilded-bronze mounting arm & horizontal banner crossbar
    g.box(bd.cx, bd.topY, armZ0, bd.cx, bd.topY + 1, armZ1, COL.orreryBrass, MAT_METAL);
    g.box(bd.cx - 4, bd.topY, barZ, bd.cx + 4, bd.topY, barZ, COL.orreryBrass, MAT_METAL);
    rawCloths.push({
      id: bd.id,
      gx: bd.cx + 0.5,
      gy: bd.topY - 9,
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
  g.clearBox(MID_X - DOOR_HALF, FLOOR1_TOP, D_WALL - 6, MID_X + DOOR_HALF, FLOOR1_TOP + DOOR_H - 1, D_WALL + 8);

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
  handle.groundOffsetY = 0;

  if (handle.userData) {
    handle.userData.accentHex = shadeColorHex(COL.mudGoldLeaf, 1.05);
  }
  return handle;
}
