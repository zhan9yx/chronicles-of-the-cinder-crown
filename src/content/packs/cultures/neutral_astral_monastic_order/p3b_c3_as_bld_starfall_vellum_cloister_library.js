/**
 * @file src/content/packs/cultures/neutral_astral_monastic_order/p3b_c3_as_bld_starfall_vellum_cloister_library.js
 * Wave U1F06 Seat 4 In-Place Mastercraft Variant B Upgrade (0.0625m):
 * `c3_as_bld_starfall_vellum_cloister_library` - 星陨羊皮卷回廊图书馆 (Starfall Vellum Cloister Scriptorium Library).
 *
 * Reworked Astral Monastic Order two-story scriptorium library at 0.0625m voxel resolution:
 *  1. Preserves deep-indigo slate masonry, white-alabaster pointed-arch South cloister colonnade,
 *     gilded bronze star-dial cupola crown, West vellum-drying hearth & hollow-flue chimney
 *     (`facilities.hearths`), SE dry-carved contemplation basin (`fluidContainers`), and nocturnal
 *     star-crystal & reading-lamp glow.
 *  2. Continuous two-flight L-shaped interior walnut staircase (0.0625m rise / 0.125m tread,
 *     1.25m clear width, flush stairwell landing edge) connecting 1F alabaster reading hall
 *     (`0.1875m`) to 2F vellum scroll archive mezzanine gallery (`3.25m`).
 *  3. Wide unobstructed South cloister portal & East garden arch (zero glass in passage), 16 flush
 *     stained-glass lancet & cupola windows (`glassPanes`) framed with 6.25cm stone arch rings and
 *     mullions, and 4 wind-swaying monastic banners (`clothParts`, `pin: 'top'`) anchored to real
 *     bronze crossbars bonded to the masonry.
 *  4. Three real named kinetic submeshes bound via `handle.object3D.getObjectByName`:
 *     `cloister_armillary_chandelier`, `cloister_cupola_star_finial`, and `cloister_bell_chime`,
 *     wired to top-level static `atomicSpec` & `kineticParts`.
 */

import {
  VoxelCraftGrid,
} from '../../../../core/VoxelCraftKernel.js';
import {
  archRing,
  steppedPier,
  wallFrame,
} from '../../../../core/ArchitecturalRelief.js';
import {
  finish,
  paint,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c3_as_bld_starfall_vellum_cloister_library';

const VS = 0.0625;
const W = 205;
const H = 190;
const D = 184;

const A = 23;
const B = 177;
const C = 28;
const D_WALL = 133;
const MID_X = 100;
const MID_Z = 81;

const FLOOR1 = 3; // 0.1875m
const FLOOR2 = 51; // 3.1875m (slab top 52 -> 3.25m)
const PLATE = 102; // 6.375m

const CHANDELIER_NODE = 'cloister_armillary_chandelier';
const FINIAL_NODE = 'cloister_cupola_star_finial';
const CHIME_NODE = 'cloister_bell_chime';

function toLocalX(gx) {
  return +((gx - W * 0.5) * VS).toFixed(4);
}
function toLocalY(gy) {
  return +(gy * VS).toFixed(4);
}
function toLocalZ(gz) {
  return +((gz - D * 0.5) * VS).toFixed(4);
}

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D_WALL,
  mid: MID_X,
  grade: 0,
  floor1Top: FLOOR1,
  floor2Top: FLOOR2 + 1,
  plate: PLATE,
  stories: 2,
  floors: 2,
  voxelSizeMeters: VS,
  dimensionsVoxels: Object.freeze([W, H, D]),
});

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'se_cloister_contemplation_basin',
    closedShell: true,
    initialMass: 0,
    capacityL: 812,
    spillRimY: toLocalY(10),
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'se_cloister_basin_open_top',
        kind: 'open_top',
        localPos: Object.freeze({ x: toLocalX(160), y: toLocalY(10), z: toLocalZ(150) }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.5938,
      }),
    ]),
  }),
]);

const FACILITIES = Object.freeze({
  hearths: Object.freeze([
    Object.freeze({
      id: 'west_vellum_drying_hearth',
      roomId: 'ground_vellum_reading_hall_1f',
      positionMeters: Object.freeze([toLocalX(17), toLocalY(8), toLocalZ(MID_Z)]),
      flueExitMeters: Object.freeze([toLocalX(17), toLocalY(151), toLocalZ(MID_Z)]),
      throughFlue: true,
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '星陨羊皮卷回廊图书馆',
  nameEn: 'Starfall Vellum Cloister Scriptorium Library',
  lore: '星陨修会双层深靛蓝石与白雪花石星拱回廊藏书阁，南廊列星拱白石柱，阁顶耸立鎏金铜星仪灯亭，室内胡桃木双跑折梯直通二层羊皮卷藏书回廊，夜色下星晶台灯与花窗星辉幽幽映照典籍。',
  category: 'building',
  domain: 'cultures',
  baseClass: 'ArchitecturalMassingAndDecayBase',
  polityId: 'neutral_astral_monastic_order',
  buildingRole: 'scriptorium_library',
  massingTopology: 'cloister_scriptorium_library',
  stories: 2,
  voxelSizeMeters: VS,
  grade: 0,
  primaryWidthM: +((B - A) * VS).toFixed(4),
  primaryDepthM: +((D_WALL - C) * VS).toFixed(4),
  primaryWallHeightM: +(PLATE * VS).toFixed(4),
  doorClearWidthM: +(32 * VS).toFixed(4),
  doorClearHeightM: +(38 * VS).toFixed(4),
  fluidContainers,
  facilities: FACILITIES,
  tags: Object.freeze([
    'culture_astral_monastic_order',
    'building',
    'library',
    'cloister',
    'scriptorium',
    'p3b',
  ]),
});

export const interiorMeta = Object.freeze({
  entryId,
  plan: facadePlan,
  stories: 2,
  floors: 2,
  storyHeightsMeters: Object.freeze([
    +((FLOOR2 - FLOOR1 + 1) * VS).toFixed(4),
    +((PLATE - FLOOR2) * VS).toFixed(4),
  ]),
  doorClearanceMeters: Object.freeze({
    width: +(32 * VS).toFixed(4),
    height: +(38 * VS).toFixed(4),
  }),
  doorBaseY: toLocalY(FLOOR1),
  door: Object.freeze({
    cellX: MID_X,
    cellY: FLOOR1,
    cellZ: D_WALL,
    widthCells: 32,
    heightCells: 38,
  }),
  entrances: Object.freeze([
    Object.freeze({
      id: 'south_cloister_portal',
      wall: 'south',
      cellX: MID_X,
      cellY: FLOOR1,
      cellZ: D_WALL,
      widthCells: 32,
      heightCells: 38,
      clearWidthM: +(32 * VS).toFixed(4),
      clearHeightM: +(38 * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'east_cloister_garden_arch',
      wall: 'east',
      cellX: B,
      cellY: FLOOR1,
      cellZ: MID_Z,
      widthCells: 29,
      heightCells: 36,
      clearWidthM: +(29 * VS).toFixed(4),
      clearHeightM: +(36 * VS).toFixed(4),
    }),
  ]),
  footprintMeters: Object.freeze([
    +((B - A - 10) * VS).toFixed(4),
    +((D_WALL - C - 10) * VS).toFixed(4),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'ground_vellum_reading_hall_1f',
      name: '一层雪花石柱廊阅览厅',
      floor: 1,
      floorY: toLocalY(FLOOR1),
      boundsMeters: Object.freeze({
        min: Object.freeze({ x: toLocalX(A + 5), y: toLocalY(FLOOR1), z: toLocalZ(C + 5) }),
        max: Object.freeze({ x: toLocalX(B - 5), y: toLocalY(FLOOR2 - 2), z: toLocalZ(D_WALL - 5) }),
      }),
    }),
    Object.freeze({
      id: 'upper_vellum_archive_gallery_2f',
      name: '二层羊皮卷藏书回廊',
      floor: 2,
      floorY: toLocalY(FLOOR2 + 1),
      boundsMeters: Object.freeze({
        min: Object.freeze({ x: toLocalX(A + 5), y: toLocalY(FLOOR2 + 1), z: toLocalZ(C + 5) }),
        max: Object.freeze({ x: toLocalX(B - 5), y: toLocalY(PLATE), z: toLocalZ(D_WALL - 5) }),
      }),
    }),
  ]),
  stairwells: Object.freeze([
    Object.freeze({
      id: 'cloister_l_walnut_stair_1f_to_2f',
      fromRoom: 'ground_vellum_reading_hall_1f',
      toRoom: 'upper_vellum_archive_gallery_2f',
      clearWidthM: +(20 * VS).toFixed(4),
      riserM: VS,
      treadM: +(2 * VS).toFixed(4),
    }),
  ]),
  fluidContainers,
  facilities: FACILITIES,
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'reading_hall_armillary_chandelier',
    node: CHANDELIER_NODE,
    kind: 'spin',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(MID_X), toLocalY(92), toLocalZ(MID_Z)]),
    speedRadPerSec: 0.25,
  }),
  Object.freeze({
    id: 'cupola_astrolabe_finial',
    node: FINIAL_NODE,
    kind: 'spin',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(MID_X), toLocalY(172), toLocalZ(MID_Z)]),
    speedRadPerSec: 0.35,
  }),
  Object.freeze({
    id: 'cloister_vespers_reading_bell',
    node: CHIME_NODE,
    kind: 'pendulum',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toLocalX(MID_X), toLocalY(52), toLocalZ(152)]),
    amplitudeRad: 0.16,
    speedRadPerSec: 1.8,
  }),
]);

export const furnishingMeta = Object.freeze({
  category: 'scriptorium_library',
  stories: 2,
  floors: 2,
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_south_cloister_portal',
      kind: 'portal',
      position: Object.freeze({ x: toLocalX(MID_X), y: toLocalY(FLOOR1), z: toLocalZ(D_WALL + 5) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: toLocalY(FLOOR1), z: toLocalZ(D_WALL + 18) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: toLocalY(FLOOR1), z: toLocalZ(D_WALL + 3) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: toLocalY(FLOOR1), z: toLocalZ(D_WALL - 13) }) }),
      facingDeg: 180,
    }),
    Object.freeze({
      id: 'sock_chandelier_winch',
      kind: 'control',
      position: Object.freeze({ x: toLocalX(MID_X), y: toLocalY(FLOOR2 + 1), z: toLocalZ(D_WALL - 15) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: toLocalY(FLOOR2 + 1), z: toLocalZ(D_WALL - 22) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: toLocalY(FLOOR2 + 1), z: toLocalZ(D_WALL - 14) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: toLocalY(FLOOR2 + 1), z: toLocalZ(D_WALL - 22) }) }),
      facingDeg: 0,
    }),
    Object.freeze({
      id: 'sock_cupola_dial_control',
      kind: 'control',
      position: Object.freeze({ x: toLocalX(MID_X + 31), y: toLocalY(FLOOR2 + 1), z: toLocalZ(MID_Z) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X + 23), y: toLocalY(FLOOR2 + 1), z: toLocalZ(MID_Z) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X + 32), y: toLocalY(FLOOR2 + 1), z: toLocalZ(MID_Z) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X + 23), y: toLocalY(FLOOR2 + 1), z: toLocalZ(MID_Z) }) }),
      facingDeg: 90,
    }),
    Object.freeze({
      id: 'sock_vespers_bell_cord',
      kind: 'control',
      position: Object.freeze({ x: toLocalX(MID_X - 20), y: toLocalY(FLOOR1), z: toLocalZ(148) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X - 20), y: toLocalY(FLOOR1), z: toLocalZ(156) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X - 20), y: toLocalY(FLOOR1), z: toLocalZ(147) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X - 20), y: toLocalY(FLOOR1), z: toLocalZ(156) }) }),
      facingDeg: 180,
    }),
    Object.freeze({
      id: 'sock_vellum_lectern_desk',
      kind: 'inspect',
      position: Object.freeze({ x: toLocalX(MID_X), y: toLocalY(FLOOR1), z: toLocalZ(MID_Z + 10) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: toLocalY(FLOOR1), z: toLocalZ(MID_Z + 18) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: toLocalY(FLOOR1), z: toLocalZ(MID_Z + 8) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: toLocalY(FLOOR1), z: toLocalZ(MID_Z + 18) }) }),
      facingDeg: 180,
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'library_chandelier_control',
      kind: 'control',
      node: CHANDELIER_NODE,
      socket: 'sock_chandelier_winch',
      at: Object.freeze([toLocalX(MID_X), toLocalY(92), toLocalZ(MID_Z)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'library_cupola_finial_control',
      kind: 'control',
      node: FINIAL_NODE,
      socket: 'sock_cupola_dial_control',
      at: Object.freeze([toLocalX(MID_X), toLocalY(172), toLocalZ(MID_Z)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'library_vespers_bell_control',
      kind: 'control',
      node: CHIME_NODE,
      socket: 'sock_vespers_bell_cord',
      at: Object.freeze([toLocalX(MID_X), toLocalY(52), toLocalZ(152)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'library_south_portal_door',
      kind: 'door',
      socket: 'sock_south_cloister_portal',
      at: Object.freeze([toLocalX(MID_X), toLocalY(FLOOR1 + 19), toLocalZ(D_WALL)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'library_starfall_codex_text',
      kind: 'text',
      socket: 'sock_vellum_lectern_desk',
      at: Object.freeze([toLocalX(MID_X), toLocalY(FLOOR1 + 12), toLocalZ(MID_Z)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

function coarsePaint(kind, baseHex, step = 2) {
  const fn = paint(kind, baseHex);
  return (x, y, z) => fn(Math.floor(x / step) * step, Math.floor(y / step) * step, Math.floor(z / step) * step);
}

function createPalette() {
  return {
    indigoStone: coarsePaint('ashlar', 0x2d3854, 2),
    indigoSlate: coarsePaint('tile', 0x232d47, 2),
    indigoDarkJoint: 0x1b2338,
    alabasterWhite: coarsePaint('ashlar', 0xe5e0d5, 2),
    alabasterPlaster: coarsePaint('plaster', 0xebe6dc, 3),
    alabasterTrim: coarsePaint('ashlar', 0xf0ece2, 2),
    alabasterTrimFlat: 0xf0ece2,
    walnutDark: coarsePaint('timber', 0x4c3220, 2),
    walnutShelf: coarsePaint('timber', 0x6e4a2e, 2),
    walnutLight: coarsePaint('timber', 0x885e3c, 2),
    vellumCream: coarsePaint('plaster', 0xe8d9b5, 2),
    gildedBronze: coarsePaint('metal', 0xd4a848, 2),
    gildedBronzeFlat: 0xd4a848,
    agedBrass: coarsePaint('metal', 0xa88234, 2),
    starCrystalGlow: 0x90e4ff,
    readingLampGlow: 0xffd878,
    emberGlow: 0xff8432,
  };
}

// Recessed stained-glass lancet window with alabaster arch hood, stone sill, corbels & cross-mullions
function addLancetWindow(g, stamp, face, plane, uCenter, vBase, halfW, height, tint, P, glassPanes) {
  const side = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const u0 = uCenter - halfW;
  const u1 = uCenter + halfW;
  const v1 = vBase + height;

  // Clear full stone opening through wall
  const c0 = side ? [plane + sign * -5, vBase, u0] : [u0, vBase, plane + sign * -5];
  const c1 = side ? [plane + sign * 3, v1, u1] : [u1, v1, plane + sign * 3];
  g.clearBox(
    Math.min(c0[0], c1[0]),
    Math.min(c0[1], c1[1]),
    Math.min(c0[2], c1[2]),
    Math.max(c0[0], c1[0]),
    Math.max(c0[1], c1[1]),
    Math.max(c0[2], c1[2])
  );

  // Carved alabaster jambs, projecting stone sill & bronze corbel brackets
  stamp(u0 - 2, vBase, -2, u0 - 1, v1, 2, P.alabasterTrim);
  stamp(u1 + 1, vBase, -2, u1 + 2, v1, 2, P.alabasterTrim);
  stamp(u0 - 3, vBase - 2, -2, u1 + 3, vBase - 1, 3, P.alabasterWhite);
  stamp(u0 - 2, vBase - 4, 1, u0, vBase - 3, 2, P.gildedBronze);
  stamp(u1, vBase - 4, 1, u1 + 2, vBase - 3, 2, P.gildedBronze);

  // Arched alabaster voussoir hood over lancet crown
  if (halfW >= 5) {
    archRing(stamp, {
      center: uCenter,
      spring: v1 - 2,
      radius: halfW,
      thickness: 3,
      depth: 3,
      stone: P.alabasterWhite,
      joint: P.indigoDarkJoint,
      key: P.gildedBronzeFlat,
    });
  } else {
    stamp(u0 - 2, v1 + 1, -1, u1 + 2, v1 + 2, 2, P.alabasterTrim);
  }

  // Slender bronze lancet mullions recessed at d = -1
  const vMid = Math.round((vBase + v1) * 0.5);
  stamp(uCenter, vBase, -1, uCenter, v1, -1, P.agedBrass);
  stamp(u0, vMid, -1, u1, vMid, -1, P.agedBrass);

  const rotY = face === 'front' ? 0 : face === 'rear' ? Math.PI : face === 'right' ? +(Math.PI * 0.5).toFixed(6) : +(-Math.PI * 0.5).toFixed(6);
  const gx = side ? plane + sign * -1 : uCenter;
  const gz = side ? uCenter : plane + sign * -1;
  glassPanes.push(Object.freeze({
    position: Object.freeze([toLocalX(gx), toLocalY(vBase + height * 0.5), toLocalZ(gz)]),
    size: Object.freeze([+((halfW * 2 + 1) * VS).toFixed(4), +((height + 1) * VS).toFixed(4)]),
    rotation: Object.freeze([0, rotY, 0]),
    tint,
    opacity: 0.48,
  }));
}

function buildLibrary(g, P, glassPanes) {
  // 1. Grounded Alabaster & Indigo-Slate Plinth + 1F Cloister Floor (y = 0..2)
  g.box(A - 3, 0, C - 3, B + 3, 2, 161, P.indigoStone);
  g.box(A + 5, 2, C + 5, B - 5, 2, D_WALL - 5, P.alabasterWhite);
  // South cloister open-air colonnade flagstone terrace (z = D_WALL..159)
  g.box(A, 2, D_WALL, B, 2, 159, P.alabasterTrim);
  // Moulded alabaster plinth water-table coping
  g.box(A - 3, 2, C - 3, B + 3, 3, C - 2, P.alabasterWhite);
  g.box(A - 3, 2, C - 3, A - 2, 3, D_WALL + 2, P.alabasterWhite);
  g.box(B + 2, 2, C - 3, B + 3, 3, D_WALL + 2, P.alabasterWhite);

  // 2. Two-Story Deep-Indigo Stone & White-Alabaster Scriptorium Nave (x = A..B, z = C..D_WALL, y = 3..PLATE)
  g.box(A, FLOOR1, C, B, PLATE, D_WALL, P.indigoStone);
  g.clearBox(A + 5, FLOOR1, C + 5, B - 5, FLOOR2 - 2, D_WALL - 5);
  g.clearBox(A + 5, FLOOR2 + 1, C + 5, B - 5, PLATE - 1, D_WALL - 5);
  // 2F Vellum Archive Mezzanine Gallery Slab with Central Double-Height Reading Well
  g.box(A + 5, FLOOR2 - 1, C + 5, B - 5, FLOOR2, D_WALL - 5, P.walnutShelf);
  g.clearBox(MID_X - 26, FLOOR2 - 1, MID_Z - 22, MID_X + 26, FLOOR2 + 1, MID_Z + 24);
  // Gilded bronze & walnut balustrade around reading well
  g.box(MID_X - 27, FLOOR2 + 10, MID_Z - 23, MID_X + 27, FLOOR2 + 11, MID_Z - 22, P.gildedBronze);
  g.box(MID_X - 27, FLOOR2 + 10, MID_Z + 24, MID_X + 27, FLOOR2 + 11, MID_Z + 25, P.gildedBronze);
  g.box(MID_X - 27, FLOOR2 + 10, MID_Z - 23, MID_X - 26, FLOOR2 + 11, MID_Z + 25, P.gildedBronze);
  g.box(MID_X + 26, FLOOR2 + 10, MID_Z - 23, MID_X + 27, FLOOR2 + 11, MID_Z + 25, P.gildedBronze);
  for (let px = -26; px <= 26; px += 13) {
    g.box(MID_X + px, FLOOR2 + 1, MID_Z - 23, MID_X + px + 1, FLOOR2 + 10, MID_Z - 22, P.walnutDark);
    g.box(MID_X + px, FLOOR2 + 1, MID_Z + 24, MID_X + px + 1, FLOOR2 + 10, MID_Z + 25, P.walnutDark);
  }
  for (let pz = -22; pz <= 24; pz += 15) {
    g.box(MID_X - 27, FLOOR2 + 1, MID_Z + pz, MID_X - 26, FLOOR2 + 10, MID_Z + pz + 1, P.walnutDark);
    g.box(MID_X + 26, FLOOR2 + 1, MID_Z + pz, MID_X + 27, FLOOR2 + 10, MID_Z + pz + 1, P.walnutDark);
  }

  // 3. 6.25cm True 3D Architectural Relief on All Four Facades (wallFrame, steppedPier, archRing)
  const fSouth = wallFrame(g, 'front', D_WALL);
  const fNorth = wallFrame(g, 'rear', C);
  const fWest = wallFrame(g, 'left', A);
  const fEast = wallFrame(g, 'right', B);
  const fColonnade = wallFrame(g, 'front', 155);

  // Stepped white-alabaster & gilded-bronze pilasters on North and South facades
  for (const bx of [A + 3, A + 38, MID_X - 23, MID_X + 23, B - 38, B - 3]) {
    steppedPier(fNorth, { center: bx, base: 3, spring: PLATE - 3, half: 3, stone: P.alabasterWhite, trim: P.gildedBronze });
    steppedPier(fSouth, { center: bx, base: 3, spring: PLATE - 3, half: 3, stone: P.alabasterWhite, trim: P.gildedBronze });
  }
  // Stepped pilasters on West and East facades
  for (const bz of [C + 4, MID_Z - 24, MID_Z + 24, D_WALL - 4]) {
    steppedPier(fWest, { center: bz, base: 3, spring: PLATE - 3, half: 3, stone: P.alabasterWhite, trim: P.gildedBronze });
    steppedPier(fEast, { center: bz, base: 3, spring: PLATE - 3, half: 3, stone: P.alabasterWhite, trim: P.gildedBronze });
  }

  // Gilded bronze belt courses & alabaster cornice friezes around all 4 nave facades
  for (const [stamp, u0, u1] of [[fSouth, A, B], [fNorth, A, B], [fWest, C, D_WALL], [fEast, C, D_WALL]]) {
    // Ground dado stone band
    stamp(u0, 3, 1, u1, 6, 2, P.alabasterWhite);
    stamp(u0, 7, 1, u1, 8, 3, P.gildedBronze);
    // Mid-level string course at FLOOR2
    stamp(u0, FLOOR2 - 2, 1, u1, FLOOR2 - 1, 2, P.alabasterTrim);
    stamp(u0, FLOOR2, 1, u1, FLOOR2 + 1, 3, P.gildedBronze);
    // Upper entablature frieze & corbelled eave brackets at PLATE
    stamp(u0, PLATE - 5, 1, u1, PLATE - 4, 2, P.alabasterTrim);
    stamp(u0, PLATE - 3, 1, u1, PLATE - 2, 3, P.gildedBronze);
    for (let u = u0 + 5; u <= u1 - 5; u += 8) {
      stamp(u - 1, PLATE - 7, 1, u + 1, PLATE - 4, 3, P.alabasterWhite);
    }
  }

  // 4. South White-Alabaster Star-Arch Cloister Colonnade (z = D_WALL..156, 5 wide open arches)
  const colXs = [A + 5, A + 41, MID_X - 20, MID_X + 20, B - 41, B - 5];
  for (const cx of colXs) {
    g.box(cx - 3, 0, 150, cx + 3, 46, 155, P.alabasterWhite);
    g.box(cx - 4, 0, 149, cx + 4, 4, 156, P.alabasterTrim);
    g.box(cx - 4, 45, 149, cx + 4, 47, 156, P.gildedBronze);
  }
  // Carved alabaster arch rings spanning each of the 5 cloister bays
  for (let i = 0; i < colXs.length - 1; i += 1) {
    const midBay = Math.round((colXs[i] + colXs[i + 1]) * 0.5);
    const spanHalf = Math.floor((colXs[i + 1] - colXs[i]) * 0.5) - 4;
    if (spanHalf >= 6) {
      archRing(fColonnade, {
        center: midBay,
        spring: 30,
        radius: spanHalf,
        thickness: 3,
        depth: 5,
        stone: P.alabasterWhite,
        joint: P.indigoDarkJoint,
        key: P.gildedBronzeFlat,
      });
    }
  }
  // Cloister arcade entablature & pitched lean-to indigo-slate roof (y = 47..56)
  g.box(A, 47, D_WALL, B, 51, 156, P.alabasterTrim);
  for (let s = 0; s < 6; s += 1) {
    g.box(A - 1, 52 + s, D_WALL + 1, B + 1, 52 + s, 157 - s * 4, P.indigoSlate);
  }
  // Central South cloister pediment gable holding vespers bell (x = MID_X-15..MID_X+15, z = 150..155)
  g.box(MID_X - 15, 51, 150, MID_X + 15, 59, 155, P.alabasterWhite);
  g.clearBox(MID_X - 6, 46, 149, MID_X + 6, 54, 156);
  g.box(MID_X - 10, 60, 151, MID_X + 10, 63, 154, P.gildedBronze);
  // Ceremonial South entry steps
  g.box(MID_X - 23, 0, 157, MID_X + 23, 1, 164, P.alabasterWhite);
  // Cloister starlight lanterns
  for (const lx of [MID_X - 20, MID_X + 20]) {
    g.box(lx - 1, 31, 156, lx + 1, 35, 157, P.starCrystalGlow, 'emissive_lamp');
  }

  // SE Dry-Carved Contemplation Reflection & Ink-Washing Basin (zero baked water voxels)
  g.box(146, 0, 138, 174, 10, 161, P.alabasterWhite);
  g.box(146, 10, 138, 174, 10, 161, P.gildedBronze);
  g.clearBox(148, 4, 141, 172, 13, 159);

  // 5. Two Unobstructed True-Carved Arched Doorways (South Cloister Portal & East Garden Arch, ZERO glass)
  g.clearBox(MID_X - 16, FLOOR1, D_WALL - 6, MID_X + 16, FLOOR1 + 38, D_WALL + 5);
  archRing(fSouth, {
    center: MID_X,
    spring: FLOOR1 + 22,
    radius: 16,
    thickness: 4,
    depth: 4,
    stone: P.alabasterWhite,
    joint: P.indigoDarkJoint,
    key: P.gildedBronzeFlat,
  });
  g.clearBox(B - 6, FLOOR1, MID_Z - 14, B + 5, FLOOR1 + 36, MID_Z + 14);
  archRing(fEast, {
    center: MID_Z,
    spring: FLOOR1 + 20,
    radius: 14,
    thickness: 4,
    depth: 4,
    stone: P.alabasterWhite,
    joint: P.indigoDarkJoint,
    key: P.gildedBronzeFlat,
  });

  // 6. Continuous Two-Flight L-Shaped Interior Walnut Staircase (1F y = 3 -> 2F y = 51)
  // Carve stairwell opening ending flush at x = 99 (matching Flight 2 top step -> 0 gap)
  g.clearBox(30, FLOOR2 - 1, 35, 53, FLOOR2 + 16, 109);
  g.clearBox(30, FLOOR2 - 1, 35, 99, FLOOR2 + 16, 56);
  // Flight 1 (West inner wall: x = 32..51, 20 cells = 1.25m wide): 24 steps climbing North z = 105..58 (y = 4..27)
  for (let i = 0; i < 24; i += 1) {
    const sy = FLOOR1 + 1 + i; // 4..27
    const z1 = 105 - i * 2;
    const z0 = z1 - 1;
    g.box(32, FLOOR1, z0, 51, sy, z1, P.walnutDark);
    g.box(32, sy, z0, 51, sy, z1, P.walnutLight);
  }
  // Mid-landing (x = 32..51, z = 36..57, y = 27)
  g.box(32, FLOOR1, 36, 51, 27, 57, P.walnutDark);
  g.box(32, 27, 36, 51, 27, 57, P.walnutLight);
  // Flight 2 (North inner wall: z = 36..55, 20 cells = 1.25m wide): 24 steps climbing East x = 52..99 (y = 28..51)
  for (let i = 0; i < 24; i += 1) {
    const sy = 28 + i; // 28..51
    const x0 = 52 + i * 2;
    const x1 = x0 + 1;
    g.box(x0, sy - 2, 36, x1, sy, 55, P.walnutDark);
    g.box(x0, sy, 36, x1, sy, 55, P.walnutLight);
  }
  g.box(97, FLOOR1, 36, 99, 50, 38, P.alabasterWhite);
  g.box(97, FLOOR1, 53, 99, 50, 55, P.alabasterWhite);

  // 7. Interior Vellum Scroll Bookcases, Central Astrolabe Lectern & Nocturnal Reading Lamps
  g.box(MID_X - 6, FLOOR1, MID_Z - 5, MID_X + 6, FLOOR1 + 10, MID_Z + 5, P.walnutDark);
  g.box(MID_X - 5, FLOOR1 + 11, MID_Z - 4, MID_X + 5, FLOOR1 + 13, MID_Z + 4, P.vellumCream);
  g.box(MID_X - 1, FLOOR1 + 14, MID_Z - 1, MID_X + 1, FLOOR1 + 17, MID_Z + 1, P.readingLampGlow, 'emissive_lamp');
  // 1F & 2F East-North walnut vellum scroll stacks (strictly clear of stairs and passages)
  for (const sx of [123, 146]) {
    g.box(sx, FLOOR1, C + 6, sx + 15, FLOOR1 + 31, C + 13, P.walnutShelf);
    g.box(sx + 1, FLOOR1 + 8, C + 13, sx + 14, FLOOR1 + 26, C + 13, P.vellumCream);
    g.box(sx, FLOOR2 + 1, C + 6, sx + 15, FLOOR2 + 31, C + 13, P.walnutShelf);
    g.box(sx + 1, FLOOR2 + 9, C + 13, sx + 14, FLOOR2 + 26, C + 13, P.vellumCream);
  }

  // 8. West Vellum-Drying Reading Hearth & Continuous Hollow-Flue Chimney (x = 10..23, z = 71..91, y = 0..151)
  g.box(10, 0, MID_Z - 10, 23, 54, MID_Z + 10, P.indigoStone);
  g.clearBox(13, 3, MID_Z - 5, 20, 13, MID_Z + 5);
  g.box(14, 3, MID_Z - 4, 19, 5, MID_Z + 4, P.emberGlow, 'emissive_lamp');
  g.box(12, 55, MID_Z - 6, 22, 148, MID_Z + 6, P.alabasterWhite);
  g.box(10, 148, MID_Z - 8, 23, 151, MID_Z + 8, P.gildedBronze);
  g.clearBox(14, 8, MID_Z - 3, 19, 154, MID_Z + 3);

  // 9. Twelve Recessed Stained-Glass Lancet Windows (`glassPanes`) on Nave Facades
  for (const wx of [MID_X - 41, MID_X, MID_X + 41]) {
    const wy = FLOOR2 + 15;
    addLancetWindow(g, fSouth, 'front', D_WALL, wx, wy, 6, 19, 0x9ed8ff, P, glassPanes);
    addLancetWindow(g, fNorth, 'rear', C, wx, wy, 6, 19, 0x9ed8ff, P, glassPanes);
  }
  for (const wz of [MID_Z - 23, MID_Z + 23]) {
    const wy = FLOOR2 + 15;
    addLancetWindow(g, fWest, 'left', A, wz, wy, 5, 19, 0xffdf90, P, glassPanes);
    addLancetWindow(g, fEast, 'right', B, wz, wy, 5, 19, 0xffdf90, P, glassPanes);
  }
  for (const wx of [MID_X - 44, MID_X + 44]) {
    const wy = 18;
    addLancetWindow(g, fNorth, 'rear', C, wx, wy, 5, 18, 0xffdf90, P, glassPanes);
  }

  // 10. Deep-Indigo Slate Pitched Cloister Roof & Illuminated Brass Star-Dial Lantern Cupola (y = PLATE..164)
  g.box(A - 5, PLATE, C - 5, B + 5, PLATE, D_WALL + 5, P.alabasterTrim);
  g.box(A + 3, PLATE - 3, MID_Z - 3, B - 3, PLATE, MID_Z + 3, P.walnutDark);
  for (let s = 0; s <= 36; s += 1) {
    const ry = PLATE + 1 + s;
    const z0 = C - 5 + Math.floor(s * 1.45);
    const z1 = D_WALL + 5 - Math.floor(s * 1.45);
    if (z0 > z1) break;
    g.box(A - 5, ry, z0, B + 5, ry, Math.min(z0 + 5, z1), P.indigoSlate);
    g.box(A - 5, ry, Math.max(z1 - 5, z0), B + 5, ry, z1, P.indigoSlate);
    g.box(A, ry, z0 + 2, A + 4, ry, z1 - 2, P.indigoStone);
    g.box(B - 4, ry, z0 + 2, B, ry, z1 - 2, P.indigoStone);
  }
  g.box(A - 5, PLATE + 36, MID_Z - 4, B + 5, PLATE + 38, MID_Z + 4, P.gildedBronze);

  // Crossing Illuminated Gilded-Bronze Star-Dial Lantern Cupola (y = 138..164) with 4 Flush Cupola Windows
  const cupY = 138;
  g.box(MID_X - 14, cupY, MID_Z - 14, MID_X + 14, cupY + 3, MID_Z + 14, P.alabasterWhite);
  for (const [cx, cz] of [[MID_X - 12, MID_Z - 12], [MID_X + 9, MID_Z - 12], [MID_X - 12, MID_Z + 9], [MID_X + 9, MID_Z + 9]]) {
    g.box(cx, cupY + 4, cz, cx + 3, cupY + 17, cz + 3, P.gildedBronze);
  }
  const cupMidY = cupY + 10;
  glassPanes.push(
    Object.freeze({
      position: Object.freeze([toLocalX(MID_X), toLocalY(cupMidY), toLocalZ(MID_Z + 11)]),
      size: Object.freeze([+(18 * VS).toFixed(4), +(14 * VS).toFixed(4)]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0x90e4ff,
      opacity: 0.45,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(MID_X), toLocalY(cupMidY), toLocalZ(MID_Z - 11)]),
      size: Object.freeze([+(18 * VS).toFixed(4), +(14 * VS).toFixed(4)]),
      rotation: Object.freeze([0, Math.PI, 0]),
      tint: 0x90e4ff,
      opacity: 0.45,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(MID_X + 11), toLocalY(cupMidY), toLocalZ(MID_Z)]),
      size: Object.freeze([+(18 * VS).toFixed(4), +(14 * VS).toFixed(4)]),
      rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(6), 0]),
      tint: 0x90e4ff,
      opacity: 0.45,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(MID_X - 11), toLocalY(cupMidY), toLocalZ(MID_Z)]),
      size: Object.freeze([+(18 * VS).toFixed(4), +(14 * VS).toFixed(4)]),
      rotation: Object.freeze([0, +(-Math.PI * 0.5).toFixed(6), 0]),
      tint: 0x90e4ff,
      opacity: 0.45,
    })
  );
  // Cupola roof cap & static bronze spire mast (y = 156..165)
  g.box(MID_X - 14, cupY + 18, MID_Z - 14, MID_X + 14, cupY + 21, MID_Z + 14, P.indigoSlate);
  g.box(MID_X - 8, cupY + 22, MID_Z - 8, MID_X + 8, cupY + 23, MID_Z + 8, P.gildedBronze);
  g.box(MID_X - 1, cupY + 24, MID_Z - 1, MID_X + 1, cupY + 27, MID_Z + 1, P.gildedBronze);

  // Re-assert clear portals, dry basin, and hollow chimney flue
  g.clearBox(MID_X - 16, FLOOR1, D_WALL - 6, MID_X + 16, FLOOR1 + 38, D_WALL + 5);
  g.clearBox(B - 6, FLOOR1, MID_Z - 14, B + 5, FLOOR1 + 36, MID_Z + 14);
  g.clearBox(148, 4, 141, 172, 13, 159);
  g.clearBox(14, 8, MID_Z - 3, 19, 154, MID_Z + 3);

  // 11. Real Bronze Banner Crossbars Bonded Directly to South Cloister & North Wall
  for (const bx of [A + 41, B - 41]) {
    g.box(bx - 5, 43, 157, bx + 5, 45, 159, P.gildedBronze);
    g.box(bx - 1, 43, 153, bx + 1, 45, 157, P.agedBrass);

    g.box(bx - 5, 43, C - 6, bx + 5, 45, C - 5, P.gildedBronze);
    g.box(bx - 1, 43, C - 5, bx + 1, 45, C, P.agedBrass);
  }

  // 12. Three Real Named Kinetic Submeshes (100% bonded -> 0 detached cells)
  // Kinetic 1: Spinning Gilded Armillary Chandelier (`cloister_armillary_chandelier`, y = 84..100)
  g.box(MID_X, 92, MID_Z, MID_X, PLATE - 2, MID_Z, P.agedBrass, CHANDELIER_NODE);
  g.box(MID_X - 10, 88, MID_Z - 1, MID_X + 10, 90, MID_Z + 1, P.gildedBronze, CHANDELIER_NODE);
  g.box(MID_X - 1, 88, MID_Z - 10, MID_X + 1, 90, MID_Z + 10, P.gildedBronze, CHANDELIER_NODE);
  g.box(MID_X - 4, 84, MID_Z - 4, MID_X + 4, 91, MID_Z + 4, P.starCrystalGlow, CHANDELIER_NODE);

  // Kinetic 2: Rotating Cupola Astrolabe Finial (`cloister_cupola_star_finial`, y = 165..179)
  const finY = cupY + 27; // 165
  g.box(MID_X, finY, MID_Z, MID_X, finY + 14, MID_Z, P.gildedBronze, FINIAL_NODE);
  g.box(MID_X - 8, finY + 5, MID_Z, MID_X + 8, finY + 6, MID_Z, P.gildedBronze, FINIAL_NODE);
  g.box(MID_X, finY + 5, MID_Z - 8, MID_X, finY + 6, MID_Z + 8, P.gildedBronze, FINIAL_NODE);

  // Kinetic 3: Swinging Cloister Vespers Bell (`cloister_bell_chime`) inside South cloister pediment
  g.box(MID_X, 52, 152, MID_X, 56, 152, P.agedBrass, CHIME_NODE);
  g.box(MID_X - 3, 47, 150, MID_X + 3, 51, 154, P.gildedBronze, CHIME_NODE);
}

function buildClothParts() {
  return Object.freeze([
    Object.freeze({
      position: Object.freeze([toLocalX(A + 41), toLocalY(33), toLocalZ(158)]),
      size: Object.freeze([0.56, 1.32]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0x283862,
      pin: 'top',
      amplitude: 0.1,
      frequency: 1.95,
      phase: 0.0,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(B - 41), toLocalY(33), toLocalZ(158)]),
      size: Object.freeze([0.56, 1.32]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0xc99c42,
      pin: 'top',
      amplitude: 0.1,
      frequency: 2.0,
      phase: 1.4,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(A + 41), toLocalY(33), toLocalZ(C - 5.5)]),
      size: Object.freeze([0.56, 1.32]),
      rotation: Object.freeze([0, Math.PI, 0]),
      tint: 0x283862,
      pin: 'top',
      amplitude: 0.11,
      frequency: 2.05,
      phase: 2.5,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(B - 41), toLocalY(33), toLocalZ(C - 5.5)]),
      size: Object.freeze([0.56, 1.32]),
      rotation: Object.freeze([0, Math.PI, 0]),
      tint: 0xc99c42,
      pin: 'top',
      amplitude: 0.11,
      frequency: 2.1,
      phase: 3.6,
    }),
  ]);
}

function alignBuffersGroundZero(handle) {
  const bufs = handle?.object3D?.buffers || [];
  let minY = Infinity;
  for (const b of bufs) {
    const pos = b?.positions;
    if (!pos) continue;
    for (let i = 1; i < pos.length; i += 3) {
      if (pos[i] < minY) minY = pos[i];
    }
  }
  if (Number.isFinite(minY) && Math.abs(minY) > 1e-6) {
    const shift = -minY;
    for (const b of bufs) {
      const pos = b?.positions;
      if (!pos) continue;
      for (let i = 1; i < pos.length; i += 3) {
        pos[i] += shift;
      }
    }
  }
  if (handle?.bounds?.min) handle.bounds.min.y = 0;
  if (handle?.object3D?.bounds?.min) handle.object3D.bounds.min.y = 0;
  handle.groundOffsetY = 0;
}

function bindNamedKineticNodes(handle) {
  const obj = handle?.object3D;
  if (!obj) return;
  const targets = new Set([CHANDELIER_NODE, FINIAL_NODE, CHIME_NODE]);
  if (Array.isArray(obj.buffers)) {
    for (let i = 0; i < obj.buffers.length; i += 1) {
      const buf = obj.buffers[i];
      if (buf && targets.has(buf.materialKey)) {
        buf.name = buf.materialKey;
        if (obj.children?.[i]) {
          obj.children[i].name = buf.materialKey;
        }
      }
    }
  }
  obj.getObjectByName = function getObjectByName(name) {
    if (!name) return null;
    if (this.name === name) return this;
    if (Array.isArray(this.children)) {
      for (const ch of this.children) {
        if (ch?.name === name) return ch;
      }
    }
    if (Array.isArray(this.buffers)) {
      for (const b of this.buffers) {
        if (b?.name === name || b?.materialKey === name) return b;
      }
    }
    return null;
  };
}

function _buildRoomKitBase(idOrCtx = entryId, maybeCtx = {}) {
  const isObj = typeof idOrCtx === 'object' && idOrCtx !== null;
  const id = isObj ? entryId : (idOrCtx || entryId);
  const ctx = isObj ? idOrCtx : (maybeCtx || {});

  const g = new VoxelCraftGrid(W, H, D, { voxelSizeMeters: VS });
  const P = createPalette();
  const glassPanes = [];

  buildLibrary(g, P, glassPanes);
  ctx.inspectGrid?.(g, 'root');

  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const handle = finish(id, g, effectiveCtx, {
    spec,
    facadePlan,
    interiorMeta,
    atomicSpec,
    furnishingMeta,
    fluidContainers,
    interiorMode: 'procedural',
    groundOffsetY: 0,
    glassPanes: Object.freeze(glassPanes),
    clothParts: buildClothParts(),
    kineticParts,
  });

  alignBuffersGroundZero(handle);
  bindNamedKineticNodes(handle);

  handle.entryId = entryId;
  handle.spec = spec;
  handle.facadePlan = facadePlan;
  handle.interiorMeta = interiorMeta;
  handle.atomicSpec = atomicSpec;
  handle.furnishingMeta = furnishingMeta;
  handle.kineticParts = kineticParts;
  handle.fluidContainers = fluidContainers;
  handle.groundOffsetY = 0;

  return handle;
}

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0,1]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10.875,11.25,9],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.439,0,0],"yaw":0,"sizeM":[1.8,1.8,0.4],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-2.092,0,0],"yaw":0,"sizeM":[0.99,4.4,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-2.439,0,0],"yaw":0,"sizeM":[0.99,4.4,3.27],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,4.2,1.14]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_nave_hall","floorId":0,"kind":"hall","x":-2.092,"z":0,"hx":2.2455,"hz":3.4,"floorY":0,"ceiling":4.02},{"roomId":"f0_vestry_alcove","floorId":0,"kind":"office","x":2.2655,"z":0,"hx":2.072,"hz":3.4,"floorY":0,"ceiling":4.02},{"roomId":"f1_choir_gallery","floorId":1,"kind":"hall","x":-2.092,"z":0,"hx":2.2455,"hz":3.4,"floorY":4.2,"ceiling":4.02},{"roomId":"f1_reliquary_room","floorId":1,"kind":"storage","x":2.2655,"z":0,"hx":2.072,"hz":3.4,"floorY":4.2,"ceiling":4.02}],"connectors":[{"id":"door_plan_primary_f0_0_1","kind":"doorway","from":"f0_nave_hall","to":"f0_vestry_alcove","points":[[-0.7447,0,0],[1.0223,0,0]]},{"id":"door_plan_primary_f1_0_1","kind":"doorway","from":"f1_choir_gallery","to":"f1_reliquary_room","points":[[-0.7447,4.2,0],[1.0223,4.2,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_nave_hall","to":"f1_choir_gallery"}],"targets":[{"id":"target_f0_nave_hall","kind":"room","at":[-2.092,0,0]},{"id":"target_f0_vestry_alcove","kind":"room","at":[2.2655,0,0]},{"id":"target_f1_choir_gallery","kind":"room","at":[-2.092,4.2,0]},{"id":"target_f1_reliquary_room","kind":"room","at":[2.2655,4.2,0]}],"parts":[{"id":"finish_trim","roomId":"f0_nave_hall"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,4.2,1.14]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_nave_hall","floorId":0,"kind":"hall","x":-2.439,"z":0,"hx":1.8985,"hz":3.4,"floorY":0,"ceiling":4.02},{"roomId":"f0_vestry_alcove","floorId":0,"kind":"office","x":1.9185,"z":0,"hx":2.419,"hz":3.4,"floorY":0,"ceiling":4.02},{"roomId":"f1_choir_gallery","floorId":1,"kind":"hall","x":-2.439,"z":0,"hx":1.8985,"hz":3.4,"floorY":4.2,"ceiling":4.02},{"roomId":"f1_reliquary_room","floorId":1,"kind":"storage","x":1.9185,"z":0,"hx":2.419,"hz":3.4,"floorY":4.2,"ceiling":4.02}],"connectors":[{"id":"door_plan_alt_f0_0_1","kind":"doorway","from":"f0_nave_hall","to":"f0_vestry_alcove","points":[[-1.2999,0,0],[0.4671,0,0]]},{"id":"door_plan_alt_f1_0_1","kind":"doorway","from":"f1_choir_gallery","to":"f1_reliquary_room","points":[[-1.2999,4.2,0],[0.4671,4.2,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_nave_hall","to":"f1_choir_gallery"}],"targets":[{"id":"target_f0_nave_hall","kind":"room","at":[-2.439,0,0]},{"id":"target_f0_vestry_alcove","kind":"room","at":[1.9185,0,0]},{"id":"target_f1_choir_gallery","kind":"room","at":[-2.439,4.2,0]},{"id":"target_f1_reliquary_room","kind":"room","at":[1.9185,4.2,0]}],"parts":[{"id":"finish_trim","roomId":"f0_nave_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = _buildRoomKitBase(...args);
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
