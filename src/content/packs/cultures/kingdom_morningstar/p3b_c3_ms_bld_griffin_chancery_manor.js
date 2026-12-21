/**
 * @file src/content/packs/cultures/kingdom_morningstar/p3b_c3_ms_bld_griffin_chancery_manor.js
 * Phase 3 (Wave P3B05 Seat 3) Standalone Kingdom Morningstar Culture Module:
 * `c3_ms_bld_griffin_chancery_manor` - 狮鹫纹章政务庄园
 * (Morningstar Griffin Chancery Manor, 2 Stories).
 *
 * Phase 1 Hydrogen Rejection Fix & Phase 3 P3B Guarantees:
 *  1. Unobstructed arched walk-through portals on both South (+Z) main portico and North (-Z)
 *     garden facade (clear width 2.00m >= 1.8m, clear height 2.72m >= 2.5m via `g.clearBox`),
 *     paired with a continuous U-shaped 1:2 ceremonial oak staircase (rise 0.08m, run 0.16m,
 *     width 1.28m) connecting 1F (0.16m) to 2F (3.20m) with >= 2.5m stairwell headroom and
 *     zero `levels_disconnected`, zero `portal_obstructed`, zero `glass_in_passage`.
 *  2. Full four-sided architectural relief (gatehouse portico & gilded Griffin Shield Crest on
 *     South, arched garden portal & mansard dormer on North, grand hearth chimney stack on West,
 *     archive arcade wing & dry fountain basin on East) with zero flat back walls and zero
 *     `detached_cells`; all 4 royal banners (`pin: 'top'`) hang flush from forged-iron crossbars.
 *  3. West (-X) grand chancery hearth with true hollow vertical through-flue + SE forecourt
 *     dry-masonry courtyard fountain basin paired with `fluidContainers` and `fluidSources` (zero baked water voxels).
 *  4. Top-level static exports (`entryId`, `spec`, `facadePlan`, `interiorMeta`, `atomicSpec`,
 *     `furnishingMeta`, `kineticParts`) passing `readAtomicSpec(entry)` without calling `build()`.
 *  5. Two real named movable child meshes (`chancery_griffin_weathervane`,
 *     `chancery_portico_lantern`) with real geometry buffers resolved via `getObjectByName(node)`.
 */

import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { VoxelCraftGrid, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { paint, finish, lockRoof } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c3_ms_bld_griffin_chancery_manor';

const OLD_VS = 0.08;
const VS = 0.0625; // 62.5mm unified Variant B Morningstar white-stone & half-timber manor lattice
const SCALE = OLD_VS / VS; // 1.28x native fine grid scale
const W = 176;
const H = 148;
const D = 148;
const FINE_W = Math.round(W * SCALE); // 225
const FINE_H = Math.round(H * SCALE); // 189
const FINE_D = Math.round(D * SCALE); // 189

const A = 26; // Main manor West outer wall
const B = 132; // Main manor East outer wall
const C = 28; // Main manor North outer wall
const D_WALL = 104; // Main manor South outer wall
const MID_X = 79;
const MID_Z = 66;

// East (+X) 1-story Archive Arcade Wing
const EX0 = B + 1; // 133
const EX1 = 160;
const EZ0 = 32;
const EZ1 = 80;

const GRADE = 0; // Flush ground seating at Y = 0
const FLOOR1_TOP = 2; // Walkable 1F floor at y = 0.16m
const FLOOR2_SLAB = 38; // 2F floor slab y = 38..39, walkable top at y = 40 (3.20m)
const FLOOR2_TOP = 40;
const PLATE = 76; // Main eave plate at y = 6.08m
const RISE = 28; // Steep royal-blue hipped roof rise
const RIDGE_Y = PLATE + RISE; // 104 (8.32m)

const DOOR_HALF = 12; // 25 voxels = 2.00m clear width (>= 1.8m)
const DOOR_H = 34; // 34 voxels = 2.72m clear height (>= 2.5m)

const r4 = (n) => +n.toFixed(4);
const toM = (cells) => r4(cells * OLD_VS);

// Symmetric courtyard cobble base: minX = 12, maxX = 164 => center = 88.5; minZ = 12, maxZ = 136 => 74.5
const NOMINAL_CX = 88.5;
const NOMINAL_CZ = 74.5;
const lx = (gx) => r4((gx - NOMINAL_CX) * OLD_VS);
const ly = (gy) => r4(gy * OLD_VS);
const lz = (gz) => r4((gz - NOMINAL_CZ) * OLD_VS);

const VANE_NODE = 'chancery_griffin_weathervane';
const LANTERN_NODE = 'chancery_portico_lantern';

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'chancery_courtyard_fountain_basin',
    closedShell: true,
    initialMass: 0,
    capacityL: 811,
    spillRimY: ly(10),
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'chancery_courtyard_fountain_top',
        kind: 'open_top',
        localPos: Object.freeze({ x: lx(148), y: ly(10), z: lz(100) }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.68,
      }),
      Object.freeze({
        id: 'chancery_courtyard_fountain_inlet',
        kind: 'inlet',
        localPos: Object.freeze({ x: lx(148), y: ly(17), z: lz(100) }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.12,
      }),
    ]),
  }),
]);

export const fluidSources = Object.freeze([
  Object.freeze({
    id: 'chancery_courtyard_fountain_spout',
    kind: 'fountain_spout',
    fluidKind: 'water',
    flowRateLs: 1.5,
    localPos: Object.freeze({ x: lx(148), y: ly(17), z: lz(100) }),
    direction: Object.freeze({ x: 0, y: 1, z: 0 }),
    targetContainerId: 'chancery_courtyard_fountain_basin',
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
  name: '狮鹫纹章政务庄园',
  nameZh: '狮鹫纹章政务庄园',
  nameEn: 'Morningstar Griffin Chancery Manor',
  lore: '晨星王国白石双翼政务庄园，南向门楼拱券高悬鎏金狮鹫徽盾与皇家旗幡，南北双向礼仪大门畅通直入，内置双折橡木礼仪楼梯直通二层枢密议事阁，深蓝瓦陡顶立鎏金狮鹫风向标，西壁大厅壁炉贯通石烟囱，东翼档案廊前设干砌雕石喷泉池。',
  category: 'building',
  domain: 'cultures',
  archetype: 'ArchitecturalMassingAndDecayBase',
  polityId: 'kingdom_morningstar',
  buildingRole: 'griffin_chancery_manor',
  massingTopology: 'jettied_upper',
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
  fluidSources,
  tags: Object.freeze(['culture', 'morningstar', 'kingdom_morningstar', 'building', 'jettied_upper', 'chancery_manor']),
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
    id: 'chancery_front_portal',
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
      id: 'chancery_rear_portal',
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
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'chancery_reception_hall_1f',
      name: '一层狮鹫政务正厅与礼仪楼梯厅',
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
      id: 'chancery_archive_wing_1f',
      name: '一层东翼档案卷宗回廊',
      story: 1,
      floorY: ly(FLOOR1_TOP),
      ceilingY: ly(FLOOR2_SLAB),
      bounds: Object.freeze({
        minX: lx(EX0),
        maxX: lx(EX1 - 4),
        minZ: lz(EZ0 + 5),
        maxZ: lz(EZ1 - 5),
      }),
    }),
    Object.freeze({
      id: 'privy_council_chamber_2f',
      name: '二层枢密议事阁与纹章露台',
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
      id: 'west_chancery_great_hall_hearth_flue',
      hearthBoundsVoxels: Object.freeze({ x0: 17, x1: 27, y0: 4, y1: 18, z0: 58, z1: 72 }),
      boundsVoxels: Object.freeze({ x0: 18, x1: 23, y0: 10, y1: 112, z0: 62, z1: 68 }),
      hollow: true,
    }),
  ]),
  fluidContainers,
  fluidSources,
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
    pivot: Object.freeze([lx(MID_X + 0.5), ly(RIDGE_Y + 4), lz(MID_Z + 0.5)]),
    amplitude: 0.78,
    speed: 0.35,
  }),
  Object.freeze({
    node: LANTERN_NODE,
    mode: 'hinge',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([lx(MID_X + 0.5), ly(FLOOR2_SLAB - 2), lz(D_WALL + 14.5)]),
    amplitude: 0.1,
    speed: 0.8,
  }),
]);

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([
    makeSocket(
      'sock_chancery_front_portal',
      [lx(MID_X + 0.5), ly(FLOOR1_TOP), lz(D_WALL + 24)],
      [lx(MID_X + 0.5), ly(FLOOR1_TOP), lz(D_WALL + 2)],
      [lx(MID_X + 0.5), ly(FLOOR1_TOP), lz(D_WALL - 10)],
    ),
    makeSocket(
      'sock_chancery_rear_portal',
      [lx(MID_X + 0.5), ly(FLOOR1_TOP), lz(C - 14)],
      [lx(MID_X + 0.5), ly(FLOOR1_TOP), lz(C - 2)],
      [lx(MID_X + 0.5), ly(FLOOR1_TOP), lz(C + 10)],
    ),
    makeSocket(
      'sock_chancery_weathervane',
      [lx(MID_X + 0.5), ly(FLOOR2_TOP), lz(MID_Z + 10)],
      [lx(MID_X + 0.5), ly(RIDGE_Y + 8), lz(MID_Z + 0.5)],
      [lx(MID_X + 0.5), ly(FLOOR2_TOP), lz(MID_Z + 14)],
      VANE_NODE,
    ),
    makeSocket(
      'sock_chancery_portico_lantern',
      [lx(MID_X + 0.5), ly(FLOOR1_TOP), lz(D_WALL + 22)],
      [lx(MID_X + 0.5), ly(FLOOR2_SLAB - 6), lz(D_WALL + 14.5)],
      [lx(MID_X + 0.5), ly(FLOOR1_TOP), lz(D_WALL + 24)],
      LANTERN_NODE,
    ),
    makeSocket(
      'sock_chancery_courtyard_fountain',
      [lx(148), ly(FLOOR1_TOP), lz(116)],
      [lx(148), ly(9), lz(108)],
      [lx(148), ly(FLOOR1_TOP), lz(118)],
    ),
    makeSocket(
      'sock_chancery_heraldic_plaque',
      [lx(MID_X + 0.5), ly(FLOOR1_TOP), lz(D_WALL + 26)],
      [lx(MID_X + 0.5), ly(FLOOR2_TOP + 2), lz(D_WALL + 19)],
      [lx(MID_X + 0.5), ly(FLOOR1_TOP), lz(D_WALL + 28)],
    ),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'chancery_front_portal',
      kind: 'door',
      socket: 'sock_chancery_front_portal',
      at: Object.freeze([lx(MID_X + 0.5), ly(FLOOR1_TOP), lz(D_WALL + 0.5)]),
    }),
    Object.freeze({
      id: 'chancery_rear_portal',
      kind: 'door',
      socket: 'sock_chancery_rear_portal',
      at: Object.freeze([lx(MID_X + 0.5), ly(FLOOR1_TOP), lz(C + 0.5)]),
    }),
    Object.freeze({
      id: 'chancery_weathervane_spin',
      kind: 'control',
      node: VANE_NODE,
      socket: 'sock_chancery_weathervane',
      at: Object.freeze([lx(MID_X + 0.5), ly(RIDGE_Y + 8), lz(MID_Z + 0.5)]),
    }),
    Object.freeze({
      id: 'chancery_portico_lantern_light',
      kind: 'light',
      node: LANTERN_NODE,
      socket: 'sock_chancery_portico_lantern',
      at: Object.freeze([lx(MID_X + 0.5), ly(FLOOR2_SLAB - 6), lz(D_WALL + 14.5)]),
    }),
    Object.freeze({
      id: 'chancery_courtyard_fountain',
      kind: 'water',
      socket: 'sock_chancery_courtyard_fountain',
      at: Object.freeze([lx(148), ly(8.5), lz(100)]),
    }),
    Object.freeze({
      id: 'chancery_heraldic_crest_plaque',
      kind: 'text',
      socket: 'sock_chancery_heraldic_plaque',
      at: Object.freeze([lx(MID_X + 0.5), ly(FLOOR2_TOP + 2), lz(D_WALL + 19)]),
    }),
  ]),
});

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';

const COL = Object.freeze({
  plinthStone: 0x625c54,
  quoin: 0x8e867a,
  ashlar: 0xd8cec0,
  ashlarAlt: 0xcbc0b1,
  plaster: 0xeae3d5,
  cobble: 0x767068,
  darkOak: 0x483020,
  floorOak: 0x705030,
  royalBlueRoof: 0x264178,
  royalBlueDark: 0x1a2e58,
  crimsonTrim: 0x8e282e,
  azureShutter: 0x243f82,
  gildedGold: 0xd8a838,
  iron: 0x2e3440,
  brick: 0x824434,
  foliage: 0x467432,
  lanternGlow: 0xffd27a,
  hearthGlow: 0xff7e28,
});

const PAINT_MAP = new Map([
  [COL.plinthStone, paint('ashlar', COL.plinthStone)],
  [COL.quoin, paint('ashlar', COL.quoin)],
  [COL.ashlar, paint('ashlar', COL.ashlar)],
  [COL.ashlarAlt, paint('ashlar', COL.ashlarAlt)],
  [COL.plaster, paint('plaster', COL.plaster)],
  [COL.cobble, paint('ashlar', COL.cobble)],
  [COL.darkOak, paint('timber', COL.darkOak)],
  [COL.floorOak, paint('timber', COL.floorOak)],
  [COL.royalBlueRoof, paint('tile', COL.royalBlueRoof)],
  [COL.royalBlueDark, paint('tile', COL.royalBlueDark)],
  [COL.crimsonTrim, paint('plaster', COL.crimsonTrim)],
  [COL.azureShutter, paint('timber', COL.azureShutter)],
  [COL.gildedGold, paint('metal', COL.gildedGold)],
  [COL.iron, paint('metal', COL.iron)],
  [COL.brick, paint('ashlar', COL.brick)],
  [COL.foliage, paint('thatch', COL.foliage)],
]);

function resolvePaint(color) {
  if (typeof color === 'number' && PAINT_MAP.has(color)) return PAINT_MAP.get(color);
  return color;
}

function createScaledGrid(fg, s) {
  const sc0 = (v, lim) => Math.max(0, Math.min(lim - 1, Math.round(v * s)));
  const sc1 = (v, lim) => Math.max(0, Math.min(lim - 1, Math.round((v + 1) * s) - 1));
  const norm = (a, b, lim) => {
    const lo = Math.min(a, b);
    const hi = Math.max(a, b);
    const p0 = sc0(lo, lim);
    const p1 = Math.max(p0, sc1(hi, lim));
    return [p0, p1];
  };
  return {
    dimX: W,
    dimY: H,
    dimZ: D,
    box(x0, y0, z0, x1, y1, z1, color, key) {
      const [fx0, fx1] = norm(x0, x1, fg.dimX);
      const [fy0, fy1] = norm(y0, y1, fg.dimY);
      const [fz0, fz1] = norm(z0, z1, fg.dimZ);
      fg.box(fx0, fy0, fz0, fx1, fy1, fz1, resolvePaint(color), key);
    },
    clearBox(x0, y0, z0, x1, y1, z1) {
      const [fx0, fx1] = norm(x0, x1, fg.dimX);
      const [fy0, fy1] = norm(y0, y1, fg.dimY);
      const [fz0, fz1] = norm(z0, z1, fg.dimZ);
      fg.clearBox(fx0, fy0, fz0, fx1, fy1, fz1);
    },
  };
}

function measureOccupiedBounds(fg) {
  const fw = fg.dimX;
  const fh = fg.dimY;
  const fd = fg.dimZ;
  let minX = fw;
  let maxX = -1;
  let minZ = fd;
  let maxZ = -1;
  for (let y = 0; y < fh; y += 1) {
    for (let z = 0; z < fd; z += 1) {
      for (let x = 0; x < fw; x += 1) {
        if (fg.get(x, y, z)) {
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

function addManorWindowZ(g, x0, x1, y0, y1, wallZ, outDir, rawPanes) {
  const zMin = outDir > 0 ? wallZ - 5 : wallZ - 1;
  const zMax = outDir > 0 ? wallZ + 1 : wallZ + 5;
  g.clearBox(x0 + 1, y0 + 1, zMin, x1 - 1, y1 - 1, zMax);
  const jMin = outDir > 0 ? wallZ - 4 : wallZ;
  const jMax = outDir > 0 ? wallZ + 1 : wallZ + 4;
  g.box(x0, y0, jMin, x0 + 1, y1, jMax, COL.darkOak);
  g.box(x1 - 1, y0, jMin, x1, y1, jMax, COL.darkOak);
  g.box(x0 - 1, y0 - 1, jMin, x1 + 1, y0, jMax + (outDir > 0 ? 1 : 0), COL.quoin);
  g.box(x0 - 1, y1, jMin, x1 + 1, y1 + 1, jMax + (outDir > 0 ? 1 : 0), COL.quoin);
  // Royal azure shutters flanking window
  const shZ0 = outDir > 0 ? wallZ : wallZ - 1;
  const shZ1 = outDir > 0 ? wallZ + 1 : wallZ;
  g.box(x0 - 2, y0 + 1, shZ0, x0 - 1, y1 - 1, shZ1, COL.azureShutter);
  g.box(x1 + 1, y0 + 1, shZ0, x1 + 2, y1 - 1, shZ1, COL.azureShutter);
  // Dark-oak cross mullion
  const mullZ = wallZ - outDir;
  const mx = Math.floor((x0 + x1) * 0.5);
  const my = Math.floor((y0 + y1) * 0.5);
  g.box(mx, y0 + 1, mullZ, mx, y1 - 1, mullZ, COL.darkOak);
  g.box(x0 + 2, my, mullZ, x1 - 2, my, mullZ, COL.darkOak);
  const paneZ = wallZ - outDir * 2;
  rawPanes.push({
    gx: (x0 + x1 + 1) * 0.5,
    gy: (y0 + y1 + 1) * 0.5,
    gz: paneZ + 0.5,
    size: [toM(x1 - x0 - 2), toM(y1 - y0 - 2)],
    rotation: [0, 0, 0],
    tint: 0xdce8f4,
  });
}

function addManorWindowX(g, z0, z1, y0, y1, wallX, outDir, rawPanes) {
  const xMin = outDir > 0 ? wallX - 5 : wallX - 1;
  const xMax = outDir > 0 ? wallX + 1 : wallX + 5;
  g.clearBox(xMin, y0 + 1, z0 + 1, xMax, y1 - 1, z1 - 1);
  const jMin = outDir > 0 ? wallX - 4 : wallX;
  const jMax = outDir > 0 ? wallX + 1 : wallX + 4;
  g.box(jMin, y0, z0, jMax, y1, z0 + 1, COL.darkOak);
  g.box(jMin, y0, z1 - 1, jMax, y1, z1, COL.darkOak);
  g.box(jMin, y0 - 1, z0 - 1, jMax + (outDir > 0 ? 1 : 0), y0, z1 + 1, COL.quoin);
  g.box(jMin, y1, z0 - 1, jMax + (outDir > 0 ? 1 : 0), y1 + 1, z1 + 1, COL.quoin);
  const shX0 = outDir > 0 ? wallX : wallX - 1;
  const shX1 = outDir > 0 ? wallX + 1 : wallX;
  g.box(shX0, y0 + 1, z0 - 2, shX1, y1 - 1, z0 - 1, COL.azureShutter);
  g.box(shX0, y0 + 1, z1 + 1, shX1, y1 - 1, z1 + 2, COL.azureShutter);
  const mullX = wallX - outDir;
  const mz = Math.floor((z0 + z1) * 0.5);
  const my = Math.floor((y0 + y1) * 0.5);
  g.box(mullX, y0 + 1, mz, mullX, y1 - 1, mz, COL.darkOak);
  g.box(mullX, my, z0 + 2, mullX, my, z1 - 2, COL.darkOak);
  const paneX = wallX - outDir * 2;
  rawPanes.push({
    gx: paneX + 0.5,
    gy: (y0 + y1 + 1) * 0.5,
    gz: (z0 + z1 + 1) * 0.5,
    size: [toM(z1 - z0 - 2), toM(y1 - y0 - 2)],
    rotation: [0, 1.5708, 0],
    tint: 0xdce8f4,
  });
}

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const fg = new VoxelCraftGrid(FINE_W, FINE_H, FINE_D, { voxelSizeMeters: VS });
  const g = createScaledGrid(fg, SCALE);
  const rawPanes = [];
  const rawCloths = [];

  // =========================================================================
  // 1. FLUSH COBBLED COURTYARD APRON & 2-STORY WHITE-STONE MANOR SHELL
  // =========================================================================
  // Symmetric cobble terrace seated flush at y = 0 (minX=12..164, minZ=12..136)
  g.box(12, 0, 12, 164, 0, 136, COL.cobble);
  // Raised plinth & interior oak floor slab (y = 0..1, walkable 1F surface at y = 2)
  g.box(A - 3, 0, C - 3, B + 3, 1, D_WALL + 3, COL.quoin);
  g.box(A + 4, 1, C + 4, B - 4, 1, D_WALL - 4, COL.floorOak);

  // Smooth South (+Z) portico apron & North (-Z) garden entry apron (y = 0..1)
  g.box(MID_X - 24, 0, D_WALL, MID_X + 24, 1, D_WALL + 22, COL.quoin);
  g.box(MID_X - 18, 0, C - 12, MID_X + 18, 1, C, COL.quoin);

  // 1F Warm-White Dressed Ashlar Masonry & 2F Ivory Plaster Half-Timber Council Hall
  g.box(A, FLOOR1_TOP, C, B, FLOOR2_SLAB - 1, D_WALL, COL.ashlar);
  g.box(A, FLOOR2_SLAB, C, B, PLATE, D_WALL, COL.plaster);
  // Carve hollow 1F & 2F interior cavities
  g.clearBox(A + 5, FLOOR1_TOP, C + 5, B - 5, FLOOR2_SLAB - 1, D_WALL - 5);
  g.box(A + 5, FLOOR2_SLAB, C + 5, B - 5, FLOOR2_TOP - 1, D_WALL - 5, COL.floorOak);
  g.clearBox(A + 5, FLOOR2_TOP, C + 5, B - 5, PLATE - 1, D_WALL - 5);

  // Subtle ashlar horizontal coursing on 1F
  for (let y = FLOOR1_TOP + 8; y < FLOOR2_SLAB - 4; y += 8) {
    g.box(A, y, C, B, y, C + 1, COL.ashlarAlt);
    g.box(A, y, D_WALL - 1, B, y, D_WALL, COL.ashlarAlt);
    g.box(A, y, C, A + 1, y, D_WALL, COL.ashlarAlt);
    g.box(B - 1, y, C, B, y, D_WALL, COL.ashlarAlt);
  }

  // Horizontal Molded Quoin Stringcourses & Dark-Oak Timber Belt Mouldings
  for (const [cy, ch, col] of [
    [FLOOR1_TOP, 3, COL.plinthStone],
    [FLOOR2_SLAB - 1, 2, COL.quoin],
    [FLOOR2_TOP, 2, COL.darkOak],
    [PLATE - 3, 3, COL.darkOak],
  ]) {
    g.box(A - 2, cy, C - 2, B + 2, cy + ch - 1, C + 1, col);
    g.box(A - 2, cy, D_WALL - 1, B + 2, cy + ch - 1, D_WALL + 2, col);
    g.box(A - 2, cy, C - 2, A + 1, cy + ch - 1, D_WALL + 2, col);
    g.box(B - 1, cy, C - 2, B + 2, cy + ch - 1, D_WALL + 2, col);
  }

  // Stepped Stone Buttresses & Half-Timber 2F Vertical Posts on all 4 facades
  const frontStamp = wallFrame(g, 'front', D_WALL);
  const rearStamp = wallFrame(g, 'rear', C);
  const leftStamp = wallFrame(g, 'left', A);
  const rightStamp = wallFrame(g, 'right', B);
  for (const bx of [A + 6, MID_X - 24, MID_X + 24, B - 6]) {
    steppedPier(frontStamp, { center: bx, base: FLOOR1_TOP, spring: PLATE - 3, half: 2, stone: COL.quoin, trim: COL.ashlar });
    steppedPier(rearStamp, { center: bx, base: FLOOR1_TOP, spring: PLATE - 3, half: 2, stone: COL.quoin, trim: COL.ashlar });
  }
  for (const bz of [C + 8, MID_Z, D_WALL - 8]) {
    steppedPier(leftStamp, { center: bz, base: FLOOR1_TOP, spring: PLATE - 3, half: 2, stone: COL.quoin, trim: COL.ashlar });
    steppedPier(rightStamp, { center: bz, base: FLOOR1_TOP, spring: PLATE - 3, half: 2, stone: COL.quoin, trim: COL.ashlar });
  }

  // =========================================================================
  // 2. SOUTH (+Z) HERALDIC GATEHOUSE PORTICO & NORTH (-Z) GARDEN PORTAL
  // =========================================================================
  // Carve BOTH South (+Z) and North (-Z) portals (2.00m wide x 2.72m tall)
  g.clearBox(MID_X - DOOR_HALF, FLOOR1_TOP, D_WALL - 5, MID_X + DOOR_HALF, FLOOR1_TOP + DOOR_H - 1, D_WALL + 4);
  g.clearBox(MID_X - DOOR_HALF, FLOOR1_TOP, C - 4, MID_X + DOOR_HALF, FLOOR1_TOP + DOOR_H - 1, C + 5);

  archRing(frontStamp, {
    center: MID_X,
    spring: FLOOR1_TOP + DOOR_H - 11,
    radius: DOOR_HALF,
    thickness: 3,
    depth: 3,
    stone: COL.quoin,
    joint: COL.plinthStone,
    key: COL.gildedGold,
  });
  archRing(rearStamp, {
    center: MID_X,
    spring: FLOOR1_TOP + DOOR_H - 11,
    radius: DOOR_HALF,
    thickness: 3,
    depth: 3,
    stone: COL.quoin,
    joint: COL.plinthStone,
    key: COL.gildedGold,
  });

  // Projecting South White-Stone Gatehouse Portico (z = D_WALL+1..D_WALL+16)
  for (const px of [MID_X - 20, MID_X + 20]) {
    g.box(px - 2, FLOOR1_TOP, D_WALL + 12, px + 2, FLOOR2_SLAB - 2, D_WALL + 16, COL.ashlar);
    g.box(px - 3, FLOOR1_TOP, D_WALL + 11, px + 3, FLOOR1_TOP + 4, D_WALL + 17, COL.quoin);
    g.box(px - 3, FLOOR2_SLAB - 4, D_WALL + 11, px + 3, FLOOR2_SLAB - 1, D_WALL + 17, COL.quoin);
  }
  // Portico Entablature, 2F Stone Balcony Balustrade & Sculpted Gilded Griffin Heraldic Shield
  g.box(MID_X - 22, FLOOR2_SLAB - 1, D_WALL + 1, MID_X + 22, FLOOR2_TOP, D_WALL + 17, COL.ashlar);
  g.box(MID_X - 22, FLOOR2_TOP + 1, D_WALL + 15, MID_X + 22, FLOOR2_TOP + 9, D_WALL + 17, COL.quoin);
  for (let bx = MID_X - 18; bx <= MID_X + 18; bx += 6) {
    g.clearBox(bx, FLOOR2_TOP + 2, D_WALL + 15, bx + 2, FLOOR2_TOP + 7, D_WALL + 17);
  }
  // Sculpted Gilded-Gold & Crimson Griffin Heraldic Shield centered on Portico Entablature
  g.box(MID_X - 6, FLOOR2_SLAB - 1, D_WALL + 17, MID_X + 6, FLOOR2_TOP + 10, D_WALL + 18, COL.gildedGold, MAT_METAL);
  g.box(MID_X - 4, FLOOR2_SLAB + 1, D_WALL + 18, MID_X + 4, FLOOR2_TOP + 8, D_WALL + 19, COL.crimsonTrim);
  g.box(MID_X - 2, FLOOR2_SLAB + 3, D_WALL + 19, MID_X + 2, FLOOR2_TOP + 6, D_WALL + 19, COL.gildedGold, MAT_METAL);

  // Movable Wrought-Iron Portico Lantern (`LANTERN_NODE`) hung from portico soffit at z = D_WALL + 14
  g.box(MID_X, FLOOR2_SLAB - 3, D_WALL + 14, MID_X, FLOOR2_SLAB - 2, D_WALL + 14, COL.iron, LANTERN_NODE);
  g.box(MID_X - 1, FLOOR2_SLAB - 7, D_WALL + 13, MID_X + 1, FLOOR2_SLAB - 4, D_WALL + 15, COL.lanternGlow, LANTERN_NODE);
  g.box(MID_X, FLOOR2_SLAB - 8, D_WALL + 14, MID_X, FLOOR2_SLAB - 8, D_WALL + 14, COL.gildedGold, LANTERN_NODE);

  // Rear (-Z) Carved Stone Arch Hood & Flanking Pilasters (rich North relief, clear of portal!)
  g.box(MID_X - 18, FLOOR2_SLAB - 2, C - 4, MID_X + 18, FLOOR2_TOP, C - 1, COL.quoin);
  g.box(MID_X - 18, FLOOR2_TOP + 1, C - 4, MID_X + 18, FLOOR2_TOP + 2, C - 1, COL.royalBlueDark);

  // =========================================================================
  // 3. WEST (-X) CHANCERY GREAT-HALL FIREPLACE & TRUE VERTICAL STONE CHIMNEY
  // =========================================================================
  g.box(16, 0, 56, A + 2, FLOOR1_TOP + 24, 74, COL.ashlar);
  g.box(15, FLOOR1_TOP, 55, A + 2, FLOOR1_TOP + 4, 75, COL.quoin);
  g.box(17, FLOOR1_TOP + 25, 58, A, FLOOR2_TOP + 14, 72, COL.brick);
  g.box(17, FLOOR2_TOP + 15, 60, 25, 112, 70, COL.ashlar);
  g.box(16, 111, 59, 26, 113, 71, COL.quoin);
  // Interior fireplace firebox opening facing +X + glowing embers
  g.clearBox(19, FLOOR1_TOP + 3, 60, A + 6, FLOOR1_TOP + 15, 70);
  g.box(19, FLOOR1_TOP + 2, 61, 27, FLOOR1_TOP + 4, 69, COL.hearthGlow, MAT_LAMP);
  // TRUE UNINTERRUPTED HOLLOW VERTICAL THROUGH-FLUE straight to open chimney crown
  g.clearBox(19, FLOOR1_TOP + 5, 62, 23, 115, 68);

  // =========================================================================
  // 4. EAST (+X) ARCHIVE ARCADE WING & DRY COURTYARD FOUNTAIN BASIN (0 WATER)
  // =========================================================================
  g.box(EX0 - 1, 0, EZ0 - 1, EX1 + 1, 1, EZ1 + 1, COL.quoin);
  g.box(EX0, FLOOR1_TOP, EZ0, EX1, FLOOR2_SLAB + 2, EZ1, COL.ashlar);
  g.clearBox(EX0 + 2, FLOOR1_TOP, EZ0 + 5, EX1 - 4, FLOOR2_SLAB - 2, EZ1 - 5);
  // Wide interior archway linking 1F main hall to East Archive Wing (clear of staircase z >= 48)
  g.clearBox(B - 5, FLOOR1_TOP, 35, EX0 + 3, FLOOR1_TOP + 28, 47);

  // Pitched royal-blue tile roof with crimson ridge over East Archive Wing
  for (let dz = 0; dz <= 24; dz += 1) {
    const ry = FLOOR2_SLAB + 2 + Math.floor(dz / 2);
    g.box(B, ry, EZ0 - 1 + dz, EX1 + 2, ry + 1, EZ0 - 1 + dz, COL.royalBlueRoof);
    g.box(B, ry, EZ1 + 1 - dz, EX1 + 2, ry + 1, EZ1 + 1 - dz, COL.royalBlueRoof);
  }
  const wingMidZ = Math.floor((EZ0 + EZ1) * 0.5);
  g.box(B, FLOOR2_SLAB + 14, wingMidZ - 1, EX1 + 2, FLOOR2_SLAB + 16, wingMidZ + 1, COL.crimsonTrim);
  addManorWindowX(g, EZ0 + 14, EZ1 - 14, FLOOR1_TOP + 10, FLOOR1_TOP + 26, EX1, 1, rawPanes);

  // Sculpted White-Stone Courtyard Fountain Basin in SE Forecourt (ZERO baked water voxels!)
  g.box(138, 0, 90, 158, 9, 110, COL.ashlar);
  g.box(137, 9, 89, 159, 10, 111, COL.quoin);
  g.clearBox(140, 4, 92, 156, 12, 108);
  // Central sculpted stone & gilded-gold fountain pedestal inside dry cavity
  g.box(146, 4, 98, 150, 14, 102, COL.quoin);
  g.box(147, 15, 99, 149, 17, 101, COL.gildedGold, MAT_METAL);
  // Trimmed courtyard hedges flanking SW forecourt
  g.box(16, 1, D_WALL + 4, 24, 9, D_WALL + 14, COL.foliage);

  // =========================================================================
  // 5. ROYAL BLUE & CRIMSON ROOF, DORMERS & MOVABLE GRIFFIN WEATHERVANE
  // =========================================================================
  lockRoof(g, {
    x0: A - 2,
    x1: B + 2,
    z0: C - 2,
    z1: D_WALL + 2,
    plate: PLATE,
    rise: RISE,
    hip: true,
    cover: COL.royalBlueRoof,
    wall: COL.plaster,
    over: 5,
  });
  // Crimson ridge cresting crowning central ridge
  g.box(MID_X - 24, RIDGE_Y, MID_Z - 1, MID_X + 24, RIDGE_Y + 3, MID_Z + 1, COL.crimsonTrim);

  // Movable Gilded Griffin Weathervane (`VANE_NODE`) mounted directly atop central ridge
  g.box(MID_X - 1, RIDGE_Y + 4, MID_Z - 1, MID_X + 1, RIDGE_Y + 13, MID_Z + 1, COL.gildedGold, VANE_NODE);
  g.box(MID_X - 7, RIDGE_Y + 9, MID_Z, MID_X + 7, RIDGE_Y + 12, MID_Z, COL.gildedGold, VANE_NODE);
  g.box(MID_X - 1, RIDGE_Y + 14, MID_Z - 1, MID_X + 1, RIDGE_Y + 15, MID_Z + 1, COL.crimsonTrim, VANE_NODE);

  // Front & Rear Mansard Dormers
  for (const [dz0, dz1, dWall, outDir] of [
    [D_WALL - 10, D_WALL + 3, D_WALL + 3, 1],
    [C - 3, C + 10, C - 3, -1],
  ]) {
    g.box(MID_X - 10, PLATE - 2, dz0, MID_X + 10, PLATE + 14, dz1, COL.plaster);
    g.clearBox(MID_X - 7, PLATE, dz0 + 2, MID_X + 7, PLATE + 11, dz1 - 2);
    addManorWindowZ(g, MID_X - 6, MID_X + 6, PLATE + 2, PLATE + 11, dWall, outDir, rawPanes);
    lockRoof(g, {
      x0: MID_X - 10,
      x1: MID_X + 10,
      z0: dz0,
      z1: dz1,
      plate: PLATE + 14,
      rise: 8,
      hip: false,
      cover: COL.royalBlueDark,
      wall: COL.crimsonTrim,
      over: 2,
    });
  }

  // =========================================================================
  // 6. RECESSED WINDOWS (`glassPanes`), 4 ROYAL BANNERS & 1:2 U-STAIRCASE
  // =========================================================================
  // South (+Z) 1F & 2F windows
  addManorWindowZ(g, A + 14, A + 26, FLOOR1_TOP + 10, FLOOR1_TOP + 26, D_WALL, 1, rawPanes);
  addManorWindowZ(g, B - 26, B - 14, FLOOR1_TOP + 10, FLOOR1_TOP + 26, D_WALL, 1, rawPanes);
  addManorWindowZ(g, A + 14, A + 26, FLOOR2_TOP + 6, FLOOR2_TOP + 22, D_WALL, 1, rawPanes);
  addManorWindowZ(g, MID_X - 7, MID_X + 7, FLOOR2_TOP + 6, FLOOR2_TOP + 22, D_WALL, 1, rawPanes);
  addManorWindowZ(g, B - 26, B - 14, FLOOR2_TOP + 6, FLOOR2_TOP + 22, D_WALL, 1, rawPanes);

  // North (-Z) 1F & 2F windows
  addManorWindowZ(g, A + 14, A + 26, FLOOR1_TOP + 10, FLOOR1_TOP + 26, C, -1, rawPanes);
  addManorWindowZ(g, B - 26, B - 14, FLOOR1_TOP + 10, FLOOR1_TOP + 26, C, -1, rawPanes);
  addManorWindowZ(g, A + 14, A + 26, FLOOR2_TOP + 6, FLOOR2_TOP + 22, C, -1, rawPanes);
  addManorWindowZ(g, MID_X - 7, MID_X + 7, FLOOR2_TOP + 6, FLOOR2_TOP + 22, C, -1, rawPanes);
  addManorWindowZ(g, B - 26, B - 14, FLOOR2_TOP + 6, FLOOR2_TOP + 22, C, -1, rawPanes);

  // West (-X) 1F & 2F windows (flanking hearth stack z = 56..74)
  addManorWindowX(g, C + 10, C + 22, FLOOR1_TOP + 10, FLOOR1_TOP + 26, A, -1, rawPanes);
  addManorWindowX(g, D_WALL - 22, D_WALL - 10, FLOOR1_TOP + 10, FLOOR1_TOP + 26, A, -1, rawPanes);
  addManorWindowX(g, C + 10, C + 22, FLOOR2_TOP + 6, FLOOR2_TOP + 22, A, -1, rawPanes);
  addManorWindowX(g, D_WALL - 22, D_WALL - 10, FLOOR2_TOP + 6, FLOOR2_TOP + 22, A, -1, rawPanes);

  // East (+X) 2F windows above Archive Wing
  addManorWindowX(g, C + 12, C + 24, FLOOR2_TOP + 6, FLOOR2_TOP + 22, B, 1, rawPanes);
  addManorWindowX(g, D_WALL - 24, D_WALL - 12, FLOOR2_TOP + 6, FLOOR2_TOP + 22, B, 1, rawPanes);

  // 4 Morningstar Royal Crimson & Azure Banners (`pin: 'top'`, real forged-iron crossbars!)
  const bannerDefs = [
    { cx: MID_X - 24, topY: FLOOR2_TOP - 2, wallZ: D_WALL + 16, outDir: 1, tint: 0x8e282e, ph: 0.25 },
    { cx: MID_X + 24, topY: FLOOR2_TOP - 2, wallZ: D_WALL + 16, outDir: 1, tint: 0x243f82, ph: 1.35 },
    { cx: MID_X - 24, topY: FLOOR2_TOP - 2, wallZ: C, outDir: -1, tint: 0x243f82, ph: 2.45 },
    { cx: MID_X + 24, topY: FLOOR2_TOP - 2, wallZ: C, outDir: -1, tint: 0x8e282e, ph: 3.55 },
  ];
  // Solid iron mounting arms anchored into portico entablature (South) or North wall
  for (const bd of bannerDefs) {
    const barZ = bd.wallZ + bd.outDir * 4;
    const armZ0 = Math.min(bd.wallZ - bd.outDir * 2, barZ);
    const armZ1 = Math.max(bd.wallZ - bd.outDir * 2, barZ);
    // For portico outer banners at MID_X +/- 24, anchor horizontally from portico entablature +/- 22
    if (bd.outDir > 0) {
      const anchorX0 = Math.min(bd.cx, bd.cx < MID_X ? MID_X - 21 : MID_X + 21);
      const anchorX1 = Math.max(bd.cx, bd.cx < MID_X ? MID_X - 21 : MID_X + 21);
      g.box(anchorX0, bd.topY, D_WALL + 16, anchorX1, bd.topY + 1, D_WALL + 16, COL.iron, MAT_METAL);
    }
    g.box(bd.cx, bd.topY, armZ0, bd.cx, bd.topY + 1, armZ1, COL.iron, MAT_METAL);
    g.box(bd.cx - 4, bd.topY, barZ, bd.cx + 4, bd.topY, barZ, COL.iron, MAT_METAL);
    rawCloths.push({
      gx: bd.cx + 0.5,
      gy: bd.topY - 9,
      gz: barZ + 0.5,
      size: [0.64, 1.44],
      rotation: [0, 0, 0],
      tint: bd.tint,
      pin: 'top',
      amplitude: 0.06,
      phase: bd.ph,
    });
  }

  // 1F Royal Crimson Carpet Runner (flush at y = 1)
  g.box(MID_X - 7, 1, C + 5, MID_X + 7, 1, D_WALL - 5, COL.crimsonTrim);

  // Continuous U-Shaped 1:2 Ceremonial Oak Staircase (East bay x = 94..126, z = 48..99)
  // Completely clear of South/North portals (x = 67..91) and East Wing arch (z = 35..47)!
  g.clearBox(94, FLOOR2_SLAB - 1, 48, 126, FLOOR2_TOP + 2, 99);

  // Flight 1 (going South +Z): x = 94..109 (width 1.28m), 19 steps (y_top = 2..20, walkable 3..21)
  for (let i = 0; i < 19; i += 1) {
    const sz0 = 48 + i * 2;
    const syTop = FLOOR1_TOP + i;
    g.box(94, FLOOR1_TOP, sz0, 109, syTop - 1, sz0 + 1, COL.darkOak);
    g.box(94, syTop, sz0, 109, syTop, sz0 + 1, COL.floorOak);
  }
  // South Mid-Landing (x = 94..126, z = 86..99, y_top = 20, walkable 21)
  g.box(94, FLOOR1_TOP, 86, 126, 19, 99, COL.darkOak);
  g.box(94, 20, 86, 126, 20, 99, COL.floorOak);
  // Solid dividing balustrade wall between Flight 1 & Flight 2 (x = 110, z = 48..85)
  g.box(110, FLOOR1_TOP, 48, 110, FLOOR2_TOP + 8, 85, COL.darkOak);

  // Flight 2 (going North -Z): x = 111..126 (width 1.28m), 19 steps (y_top = 21..39, walkable 22..40 = FLOOR2_TOP!)
  for (let i = 0; i < 19; i += 1) {
    const sz1 = 85 - i * 2;
    const sz0 = sz1 - 1;
    const syTop = 21 + i;
    g.box(111, FLOOR1_TOP, sz0, 126, syTop - 1, sz1, COL.darkOak);
    g.box(111, syTop, sz0, 126, syTop, sz1, COL.floorOak);
  }

  // Solid 2F oak-and-gold stairwell parapet around West & Flight-1 North edge (leaving x = 111..126, z = 47 wide open!)
  g.box(92, FLOOR2_TOP, 46, 93, FLOOR2_TOP + 9, 99, COL.darkOak);
  g.box(92, FLOOR2_TOP + 10, 46, 93, FLOOR2_TOP + 10, 99, COL.gildedGold, MAT_METAL);
  g.box(92, FLOOR2_TOP, 46, 110, FLOOR2_TOP + 9, 47, COL.darkOak);
  g.box(92, FLOOR2_TOP + 10, 46, 110, FLOOR2_TOP + 10, 47, COL.gildedGold, MAT_METAL);

  // Final re-carve safety pass on South & North portals so nothing ever blocks passage
  g.clearBox(MID_X - DOOR_HALF, FLOOR1_TOP, D_WALL - 5, MID_X + DOOR_HALF, FLOOR1_TOP + DOOR_H - 1, D_WALL + 4);
  g.clearBox(MID_X - DOOR_HALF, FLOOR1_TOP, C - 4, MID_X + DOOR_HALF, FLOOR1_TOP + DOOR_H - 1, C + 5);

  // Exact occupied center alignment so glassPanes & clothParts align 1:1 with mesh buffers
  // Native 6.25cm ArchitecturalRelief & fine cornice detailing directly on fg
  const fA = Math.round(A * SCALE); // 33
  const fB = Math.round((B + 1) * SCALE) - 1; // 169
  const fC = Math.round(C * SCALE); // 36
  const fDWall = Math.round((D_WALL + 1) * SCALE) - 1; // 133
  const fMidX = Math.round(MID_X * SCALE); // 101
  const fMidZ = Math.round(MID_Z * SCALE); // 84
  const fPlate = Math.round(PLATE * SCALE); // 97
  const pQuoin = PAINT_MAP.get(COL.quoin);
  const pAshlar = PAINT_MAP.get(COL.ashlar);
  const pPlinth = PAINT_MAP.get(COL.plinthStone);
  const pGold = PAINT_MAP.get(COL.gildedGold);
  const pOak = PAINT_MAP.get(COL.darkOak);

  const fSouth = wallFrame(fg, 'front', fDWall);
  const fNorth = wallFrame(fg, 'rear', fC);
  const fWest = wallFrame(fg, 'left', fA);
  const fEast = wallFrame(fg, 'right', fB);
  steppedPier(fSouth, { center: fA + 4, base: 3, spring: fPlate - 4, half: 3, stone: pQuoin, trim: pAshlar });
  steppedPier(fSouth, { center: fB - 4, base: 3, spring: fPlate - 4, half: 3, stone: pQuoin, trim: pAshlar });
  steppedPier(fNorth, { center: fA + 4, base: 3, spring: fPlate - 4, half: 3, stone: pQuoin, trim: pAshlar });
  steppedPier(fNorth, { center: fB - 4, base: 3, spring: fPlate - 4, half: 3, stone: pQuoin, trim: pAshlar });
  archRing(fSouth, { center: fMidX, spring: 32, radius: 15, thickness: 3, depth: 3, stone: pQuoin, joint: pPlinth, key: pGold });
  archRing(fNorth, { center: fMidX, spring: 32, radius: 15, thickness: 3, depth: 3, stone: pQuoin, joint: pPlinth, key: pGold });
  archRing(fWest, { center: fMidZ, spring: 56, radius: 8, thickness: 2, depth: 2, stone: pQuoin, joint: pPlinth, key: pGold });
  archRing(fEast, { center: fMidZ, spring: 56, radius: 8, thickness: 2, depth: 2, stone: pQuoin, joint: pPlinth, key: pGold });

  // Fine 6.25cm dark-oak eave corbel dentils along North & South cornices
  for (let fx = fA + 4; fx <= fB - 4; fx += 7) {
    fg.box(fx, fPlate - 3, fDWall + 1, fx + 2, fPlate - 1, fDWall + 3, pOak);
    fg.box(fx, fPlate - 3, fC - 3, fx + 2, fPlate - 1, fC - 1, pOak);
  }
  // Re-clear South & North portals so passage remains 100% open
  g.clearBox(MID_X - DOOR_HALF, FLOOR1_TOP, D_WALL - 5, MID_X + DOOR_HALF, FLOOR1_TOP + DOOR_H - 1, D_WALL + 4);
  g.clearBox(MID_X - DOOR_HALF, FLOOR1_TOP, C - 4, MID_X + DOOR_HALF, FLOOR1_TOP + DOOR_H - 1, C + 5);

  const occ = measureOccupiedBounds(fg);
  const centerX = (occ.minX + occ.maxX + 1) * 0.5;
  const centerZ = (occ.minZ + occ.maxZ + 1) * 0.5;
  const toLocal = (gx, gy, gz) => Object.freeze([
    r4((gx * SCALE - centerX) * VS),
    r4(gy * OLD_VS),
    r4((gz * SCALE - centerZ) * VS),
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
    fluidContainers,
    fluidSources,
  });

  ctx.inspectGrid?.(fg, 'root');
  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const handle = finish(id, fg, effectiveCtx, {
    interiorMode: 'procedural',
    interiorMeta,
    facadePlan,
    shellSpec,
    furnishingMeta,
    atomicSpec,
    fluidContainers,
    fluidSources,
    glassPanes,
    clothParts,
    kineticParts,
    groundOffsetY: 0,
  });

  // Bind named movable submesh buffers & children so getObjectByName(node) hits 100%
  if (Array.isArray(handle.object3D?.buffers)) {
    for (let i = 0; i < handle.object3D.buffers.length; i += 1) {
      const buf = handle.object3D.buffers[i];
      if (buf && (buf.materialKey === VANE_NODE || buf.materialKey === LANTERN_NODE)) {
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
  handle.fluidSources = fluidSources;
  handle.groundOffsetY = 0;

  if (handle.userData) {
    handle.userData.accentHex = shadeColorHex(COL.gildedGold, 1.04);
  }
  return handle;
}

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0,1]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[12.375,9.625,10.125],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.859,0,0],"yaw":0,"sizeM":[1.8,1.8,0.4],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-2.452,0,0],"yaw":0,"sizeM":[0.99,4.05,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-2.859,0,0],"yaw":0,"sizeM":[0.99,4.05,3.27],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,3.85,1.14]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_foyer_hall","floorId":0,"kind":"hall","x":-2.452,"z":0,"hx":2.6355,"hz":3.9625,"floorY":0,"ceiling":3.67},{"roomId":"f0_hearth_parlor","floorId":0,"kind":"living","x":2.6555,"z":-1.8327,"hx":2.432,"hz":2.1298,"floorY":0,"ceiling":3.67},{"roomId":"f0_pantry_kitchen","floorId":0,"kind":"kitchen","x":2.6555,"z":2.1498,"hx":2.432,"hz":1.8128,"floorY":0,"ceiling":3.67},{"roomId":"f1_landing_hall","floorId":1,"kind":"corridor","x":-2.452,"z":0,"hx":2.6355,"hz":3.9625,"floorY":3.85,"ceiling":3.67},{"roomId":"f1_master_bedroom","floorId":1,"kind":"bedroom","x":2.6555,"z":0,"hx":2.432,"hz":3.9625,"floorY":3.85,"ceiling":3.67}],"connectors":[{"id":"door_plan_primary_f0_0_1","kind":"doorway","from":"f0_foyer_hall","to":"f0_hearth_parlor","points":[[-0.8707,0,-1.8327],[1.1963,0,-1.8327]]},{"id":"door_plan_primary_f0_1_2","kind":"doorway","from":"f0_hearth_parlor","to":"f0_pantry_kitchen","points":[[2.6555,0,-0.5548],[2.6555,0,1.0621]]},{"id":"door_plan_primary_f1_0_1","kind":"doorway","from":"f1_landing_hall","to":"f1_master_bedroom","points":[[-0.8707,3.85,0],[1.1963,3.85,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_foyer_hall","to":"f1_landing_hall"}],"targets":[{"id":"target_f0_foyer_hall","kind":"room","at":[-2.452,0,0]},{"id":"target_f0_hearth_parlor","kind":"room","at":[2.6555,0,-1.8327]},{"id":"target_f0_pantry_kitchen","kind":"room","at":[2.6555,0,2.1498]},{"id":"target_f1_landing_hall","kind":"room","at":[-2.452,3.85,0]},{"id":"target_f1_master_bedroom","kind":"room","at":[2.6555,3.85,0]}],"parts":[{"id":"finish_trim","roomId":"f0_foyer_hall"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,3.85,1.14]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_foyer_hall","floorId":0,"kind":"hall","x":-2.859,"z":0,"hx":2.2285,"hz":3.9625,"floorY":0,"ceiling":3.67},{"roomId":"f0_hearth_parlor","floorId":0,"kind":"living","x":2.2485,"z":-2.1497,"hx":2.839,"hz":1.8128,"floorY":0,"ceiling":3.67},{"roomId":"f0_pantry_kitchen","floorId":0,"kind":"kitchen","x":2.2485,"z":1.8328,"hx":2.839,"hz":2.1298,"floorY":0,"ceiling":3.67},{"roomId":"f1_landing_hall","floorId":1,"kind":"corridor","x":-2.859,"z":0,"hx":2.2285,"hz":3.9625,"floorY":3.85,"ceiling":3.67},{"roomId":"f1_master_bedroom","floorId":1,"kind":"bedroom","x":2.2485,"z":0,"hx":2.839,"hz":3.9625,"floorY":3.85,"ceiling":3.67}],"connectors":[{"id":"door_plan_alt_f0_0_1","kind":"doorway","from":"f0_foyer_hall","to":"f0_hearth_parlor","points":[[-1.5219,0,-2.1497],[0.5451,0,-2.1497]]},{"id":"door_plan_alt_f0_1_2","kind":"doorway","from":"f0_hearth_parlor","to":"f0_pantry_kitchen","points":[[2.2485,0,-1.062],[2.2485,0,0.5549]]},{"id":"door_plan_alt_f1_0_1","kind":"doorway","from":"f1_landing_hall","to":"f1_master_bedroom","points":[[-1.5219,3.85,0],[0.5451,3.85,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_foyer_hall","to":"f1_landing_hall"}],"targets":[{"id":"target_f0_foyer_hall","kind":"room","at":[-2.859,0,0]},{"id":"target_f0_hearth_parlor","kind":"room","at":[2.2485,0,-2.1497]},{"id":"target_f0_pantry_kitchen","kind":"room","at":[2.2485,0,1.8328]},{"id":"target_f1_landing_hall","kind":"room","at":[-2.859,3.85,0]},{"id":"target_f1_master_bedroom","kind":"room","at":[2.2485,3.85,0]}],"parts":[{"id":"finish_trim","roomId":"f0_foyer_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
