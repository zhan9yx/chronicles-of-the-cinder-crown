/**
 * @file src/content/packs/cultures/neutral_astral_monastic_order/p3b_c3_as_bld_starfall_vellum_cloister_library.js
 * Phase 3 Wave P3B10 Seat 3 Standalone Architectural Module:
 * `c3_as_bld_starfall_vellum_cloister_library` - 星陨羊皮卷回廊图书馆 (Starfall Vellum Cloister Scriptorium Library).
 *
 * Reworked Astral Monastic Order two-story scriptorium library:
 *  1. Preserves deep-indigo slate masonry, white-alabaster pointed-arch South cloister colonnade,
 *     gilded bronze star-dial cupola crown, West vellum-drying hearth & hollow-flue chimney
 *     (`facilities.hearths`), SE dry-carved contemplation basin (`waterLayout` v2), and nocturnal
 *     star-crystal & reading-lamp glow.
 *  2. Fixes `levels_disconnected` via a continuous two-flight L-shaped interior walnut staircase
 *     (0.08m rise / 0.16m tread, 1.28m clear width, flush stairwell landing edge) connecting 1F
 *     alabaster reading hall (`0.16m`) to 2F vellum scroll archive mezzanine gallery (`3.28m`).
 *  3. Wide unobstructed South cloister portal & East garden arch (zero glass in passage), 16 flush
 *     stained-glass lancet & cupola windows (`glassPanes`), and 4 wind-swaying monastic banners
 *     (`clothParts`, `pin: 'top'`) anchored to real bronze crossbars bonded to the masonry.
 *  4. Three real named kinetic submeshes bound via `handle.object3D.getObjectByName`:
 *     `cloister_armillary_chandelier`, `cloister_cupola_star_finial`, and `cloister_bell_chime`,
 *     wired to top-level static `atomicSpec` & `kineticParts`.
 */

import {
  VoxelCraftGrid,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';
import {
  finish,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c3_as_bld_starfall_vellum_cloister_library';

const VS = 0.08;
const W = 160;
const H = 148;
const D = 144;

const A = 18;
const B = 138;
const C = 22;
const D_WALL = 104;
const MID_X = 78;
const MID_Z = 63;

const FLOOR1 = 2; // 0.16m
const FLOOR2 = 40; // 3.20m (slab top 41 -> 3.28m)
const PLATE = 80; // 6.40m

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

const WATER_LAYOUT_V2 = Object.freeze({
  version: 2,
  basins: Object.freeze([
    Object.freeze({
      id: 'se_cloister_contemplation_basin',
      kind: 'contemplation_ink_washing_pool',
      dryCarved: true,
      floorY: toLocalY(3),
      rimY: toLocalY(8),
      waterLevelY: toLocalY(6),
      boundsMeters: Object.freeze({
        min: Object.freeze({ x: toLocalX(116), y: toLocalY(3), z: toLocalZ(110) }),
        max: Object.freeze({ x: toLocalX(134), y: toLocalY(8), z: toLocalZ(124) }),
      }),
    }),
  ]),
  channels: Object.freeze([]),
});

const FACILITIES = Object.freeze({
  hearths: Object.freeze([
    Object.freeze({
      id: 'west_vellum_drying_hearth',
      roomId: 'ground_vellum_reading_hall_1f',
      positionMeters: Object.freeze([toLocalX(13), toLocalY(6), toLocalZ(MID_Z)]),
      flueExitMeters: Object.freeze([toLocalX(13), toLocalY(118), toLocalZ(MID_Z)]),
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
  doorClearWidthM: +(25 * VS).toFixed(4),
  doorClearHeightM: +(30 * VS).toFixed(4),
  waterLayout: WATER_LAYOUT_V2,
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
    width: +(25 * VS).toFixed(4),
    height: +(30 * VS).toFixed(4),
  }),
  doorBaseY: toLocalY(FLOOR1),
  door: Object.freeze({
    cellX: MID_X,
    cellY: FLOOR1,
    cellZ: D_WALL,
    widthCells: 25,
    heightCells: 30,
  }),
  entrances: Object.freeze([
    Object.freeze({
      id: 'south_cloister_portal',
      wall: 'south',
      cellX: MID_X,
      cellY: FLOOR1,
      cellZ: D_WALL,
      widthCells: 25,
      heightCells: 30,
      clearWidthM: +(25 * VS).toFixed(4),
      clearHeightM: +(30 * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'east_cloister_garden_arch',
      wall: 'east',
      cellX: B,
      cellY: FLOOR1,
      cellZ: MID_Z,
      widthCells: 23,
      heightCells: 28,
      clearWidthM: +(23 * VS).toFixed(4),
      clearHeightM: +(28 * VS).toFixed(4),
    }),
  ]),
  footprintMeters: Object.freeze([
    +((B - A - 8) * VS).toFixed(4),
    +((D_WALL - C - 8) * VS).toFixed(4),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'ground_vellum_reading_hall_1f',
      name: '一层雪花石柱廊阅览厅',
      floor: 1,
      floorY: toLocalY(FLOOR1),
      boundsMeters: Object.freeze({
        min: Object.freeze({ x: toLocalX(A + 4), y: toLocalY(FLOOR1), z: toLocalZ(C + 4) }),
        max: Object.freeze({ x: toLocalX(B - 4), y: toLocalY(FLOOR2 - 1), z: toLocalZ(D_WALL - 4) }),
      }),
    }),
    Object.freeze({
      id: 'upper_vellum_archive_gallery_2f',
      name: '二层羊皮卷藏书回廊',
      floor: 2,
      floorY: toLocalY(FLOOR2 + 1),
      boundsMeters: Object.freeze({
        min: Object.freeze({ x: toLocalX(A + 4), y: toLocalY(FLOOR2 + 1), z: toLocalZ(C + 4) }),
        max: Object.freeze({ x: toLocalX(B - 4), y: toLocalY(PLATE), z: toLocalZ(D_WALL - 4) }),
      }),
    }),
  ]),
  stairwells: Object.freeze([
    Object.freeze({
      id: 'cloister_l_walnut_stair_1f_to_2f',
      fromRoom: 'ground_vellum_reading_hall_1f',
      toRoom: 'upper_vellum_archive_gallery_2f',
      clearWidthM: +(16 * VS).toFixed(4),
      riserM: VS,
      treadM: +(2 * VS).toFixed(4),
    }),
  ]),
  waterLayout: WATER_LAYOUT_V2,
  facilities: FACILITIES,
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'reading_hall_armillary_chandelier',
    node: CHANDELIER_NODE,
    kind: 'spin',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(MID_X), toLocalY(72), toLocalZ(MID_Z)]),
    speedRadPerSec: 0.25,
  }),
  Object.freeze({
    id: 'cupola_astrolabe_finial',
    node: FINIAL_NODE,
    kind: 'spin',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(MID_X), toLocalY(134), toLocalZ(MID_Z)]),
    speedRadPerSec: 0.35,
  }),
  Object.freeze({
    id: 'cloister_vespers_reading_bell',
    node: CHIME_NODE,
    kind: 'pendulum',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toLocalX(MID_X), toLocalY(41), toLocalZ(119)]),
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
      position: Object.freeze({ x: toLocalX(MID_X), y: toLocalY(FLOOR1), z: toLocalZ(D_WALL + 4) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: toLocalY(FLOOR1), z: toLocalZ(D_WALL + 14) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: toLocalY(FLOOR1), z: toLocalZ(D_WALL + 2) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: toLocalY(FLOOR1), z: toLocalZ(D_WALL - 10) }) }),
      facingDeg: 180,
    }),
    Object.freeze({
      id: 'sock_chandelier_winch',
      kind: 'control',
      position: Object.freeze({ x: toLocalX(MID_X), y: toLocalY(FLOOR2 + 1), z: toLocalZ(D_WALL - 12) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: toLocalY(FLOOR2 + 1), z: toLocalZ(D_WALL - 17) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: toLocalY(FLOOR2 + 1), z: toLocalZ(D_WALL - 11) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: toLocalY(FLOOR2 + 1), z: toLocalZ(D_WALL - 17) }) }),
      facingDeg: 0,
    }),
    Object.freeze({
      id: 'sock_cupola_dial_control',
      kind: 'control',
      position: Object.freeze({ x: toLocalX(MID_X + 24), y: toLocalY(FLOOR2 + 1), z: toLocalZ(MID_Z) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X + 18), y: toLocalY(FLOOR2 + 1), z: toLocalZ(MID_Z) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X + 25), y: toLocalY(FLOOR2 + 1), z: toLocalZ(MID_Z) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X + 18), y: toLocalY(FLOOR2 + 1), z: toLocalZ(MID_Z) }) }),
      facingDeg: 90,
    }),
    Object.freeze({
      id: 'sock_vespers_bell_cord',
      kind: 'control',
      position: Object.freeze({ x: toLocalX(MID_X - 16), y: toLocalY(FLOOR1), z: toLocalZ(116) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X - 16), y: toLocalY(FLOOR1), z: toLocalZ(122) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X - 16), y: toLocalY(FLOOR1), z: toLocalZ(115) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X - 16), y: toLocalY(FLOOR1), z: toLocalZ(122) }) }),
      facingDeg: 180,
    }),
    Object.freeze({
      id: 'sock_vellum_lectern_desk',
      kind: 'inspect',
      position: Object.freeze({ x: toLocalX(MID_X), y: toLocalY(FLOOR1), z: toLocalZ(MID_Z + 8) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: toLocalY(FLOOR1), z: toLocalZ(MID_Z + 14) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: toLocalY(FLOOR1), z: toLocalZ(MID_Z + 6) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: toLocalY(FLOOR1), z: toLocalZ(MID_Z + 14) }) }),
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
      at: Object.freeze([toLocalX(MID_X), toLocalY(72), toLocalZ(MID_Z)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'library_cupola_finial_control',
      kind: 'control',
      node: FINIAL_NODE,
      socket: 'sock_cupola_dial_control',
      at: Object.freeze([toLocalX(MID_X), toLocalY(134), toLocalZ(MID_Z)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'library_vespers_bell_control',
      kind: 'control',
      node: CHIME_NODE,
      socket: 'sock_vespers_bell_cord',
      at: Object.freeze([toLocalX(MID_X), toLocalY(41), toLocalZ(119)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'library_south_portal_door',
      kind: 'door',
      socket: 'sock_south_cloister_portal',
      at: Object.freeze([toLocalX(MID_X), toLocalY(FLOOR1 + 15), toLocalZ(D_WALL)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'library_starfall_codex_text',
      kind: 'text',
      socket: 'sock_vellum_lectern_desk',
      at: Object.freeze([toLocalX(MID_X), toLocalY(FLOOR1 + 9), toLocalZ(MID_Z)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

function makeStone(baseHex, lightHex) {
  return (_x, y, _z) => ((Math.floor(y / 6) & 1) === 0 ? baseHex : lightHex);
}
function makeSolid(hex) {
  return () => hex;
}

function createPalette() {
  return {
    indigoStone: makeStone(0x2d3854, 0x384566),
    indigoSlate: makeStone(0x232d47, 0x2c3858),
    alabasterWhite: makeStone(0xe5e0d5, 0xd9d3c6),
    alabasterTrim: makeSolid(0xf0ece2),
    walnutDark: makeSolid(0x4c3220),
    walnutShelf: makeSolid(0x6e4a2e),
    walnutLight: makeSolid(0x885e3c),
    vellumCream: makeSolid(0xe8d9b5),
    gildedBronze: makeSolid(0xd4a848),
    agedBrass: makeSolid(0xa88234),
    starCrystalGlow: makeSolid(0x90e4ff),
    readingLampGlow: makeSolid(0xffd878),
    emberGlow: makeSolid(0xff8432),
  };
}

function buildLibrary(g, P, glassPanes) {
  // 1. Grounded Alabaster & Indigo-Slate Plinth + 1F Cloister Floor (y = 0..1)
  g.box(A - 2, 0, C - 2, B + 2, 1, 126, P.indigoStone(MID_X, 0, MID_Z));
  g.box(A + 4, 1, C + 4, B - 4, 1, D_WALL - 4, P.alabasterWhite(MID_X, 1, MID_Z));
  // South cloister open-air colonnade flagstone terrace (z = D_WALL..124)
  g.box(A, 1, D_WALL, B, 1, 124, P.alabasterTrim(MID_X, 1, 114));

  // 2. Two-Story Deep-Indigo Stone & White-Alabaster Scriptorium Nave (x = A..B, z = C..D_WALL, y = 2..PLATE)
  g.box(A, 2, C, B, PLATE, D_WALL, P.indigoStone(MID_X, 40, MID_Z));
  g.clearBox(A + 4, FLOOR1, C + 4, B - 4, FLOOR2 - 2, D_WALL - 4);
  g.clearBox(A + 4, FLOOR2 + 1, C + 4, B - 4, PLATE - 1, D_WALL - 4);
  // 2F Vellum Archive Mezzanine Gallery Slab with Central Double-Height Reading Well (x = 58..98, z = 46..82)
  g.box(A + 4, FLOOR2 - 1, C + 4, B - 4, FLOOR2, D_WALL - 4, P.walnutShelf(MID_X, FLOOR2, MID_Z));
  g.clearBox(MID_X - 20, FLOOR2 - 1, MID_Z - 17, MID_X + 20, FLOOR2 + 1, MID_Z + 19);
  // Gilded bronze & walnut balustrade around reading well
  g.box(MID_X - 21, FLOOR2 + 8, MID_Z - 18, MID_X + 21, FLOOR2 + 9, MID_Z - 17, P.gildedBronze(MID_X, FLOOR2 + 8, MID_Z - 18));
  g.box(MID_X - 21, FLOOR2 + 8, MID_Z + 19, MID_X + 21, FLOOR2 + 9, MID_Z + 20, P.gildedBronze(MID_X, FLOOR2 + 8, MID_Z + 19));
  g.box(MID_X - 21, FLOOR2 + 8, MID_Z - 18, MID_X - 20, FLOOR2 + 9, MID_Z + 20, P.gildedBronze(MID_X - 21, FLOOR2 + 8, MID_Z));
  g.box(MID_X + 20, FLOOR2 + 8, MID_Z - 18, MID_X + 21, FLOOR2 + 9, MID_Z + 20, P.gildedBronze(MID_X + 21, FLOOR2 + 8, MID_Z));
  for (let px = -20; px <= 20; px += 10) {
    g.box(MID_X + px, FLOOR2 + 1, MID_Z - 18, MID_X + px + 1, FLOOR2 + 8, MID_Z - 17, P.walnutDark(MID_X + px, FLOOR2 + 4, MID_Z - 18));
    g.box(MID_X + px, FLOOR2 + 1, MID_Z + 19, MID_X + px + 1, FLOOR2 + 8, MID_Z + 20, P.walnutDark(MID_X + px, FLOOR2 + 4, MID_Z + 19));
  }
  for (let pz = -17; pz <= 19; pz += 12) {
    g.box(MID_X - 21, FLOOR2 + 1, MID_Z + pz, MID_X - 20, FLOOR2 + 8, MID_Z + pz + 1, P.walnutDark(MID_X - 21, FLOOR2 + 4, MID_Z + pz));
    g.box(MID_X + 20, FLOOR2 + 1, MID_Z + pz, MID_X + 21, FLOOR2 + 8, MID_Z + pz + 1, P.walnutDark(MID_X + 21, FLOOR2 + 4, MID_Z + pz));
  }

  // White-alabaster quoins, star-arch pilasters & gilded bronze belt courses
  for (const bx of [A, A + 30, MID_X - 18, MID_X + 18, B - 30, B]) {
    g.box(bx - 2, 0, C - 2, bx + 2, PLATE, C + 1, P.alabasterWhite(bx, 40, C));
    g.box(bx - 2, 0, D_WALL - 1, bx + 2, PLATE, D_WALL + 2, P.alabasterWhite(bx, 40, D_WALL));
  }
  for (const by of [FLOOR2 - 1, PLATE - 2]) {
    g.box(A - 2, by, C - 2, B + 2, by + 1, C + 1, P.gildedBronze(MID_X, by, C));
    g.box(A - 2, by, D_WALL - 1, B + 2, by + 1, D_WALL + 2, P.gildedBronze(MID_X, by, D_WALL));
    g.box(A - 2, by, C - 2, A + 1, by + 1, D_WALL + 2, P.gildedBronze(A, by, MID_Z));
    g.box(B - 1, by, C - 2, B + 2, by + 1, D_WALL + 2, P.gildedBronze(B, by, MID_Z));
  }

  // 3. South White-Alabaster Star-Arch Cloister Colonnade (z = D_WALL..122, 5 wide open arches)
  for (const cx of [A + 4, A + 32, MID_X - 16, MID_X + 16, B - 32, B - 4]) {
    g.box(cx - 2, 0, 117, cx + 2, 36, 121, P.alabasterWhite(cx, 18, 119));
    g.box(cx - 3, 35, 116, cx + 3, 37, 122, P.gildedBronze(cx, 36, 119));
  }
  // Cloister arcade entablature & pitched lean-to indigo-slate roof (y = 37..44)
  g.box(A, 37, D_WALL, B, 40, 122, P.alabasterTrim(MID_X, 38, 113));
  for (let s = 0; s < 5; s += 1) {
    g.box(A - 1, 41 + s, D_WALL + 1, B + 1, 41 + s, 123 - s * 3, P.indigoSlate(MID_X, 41 + s, 113));
  }
  // Central South cloister pediment gable holding vespers bell (x = MID_X-14..MID_X+14, z = 117..121)
  g.box(MID_X - 12, 40, 117, MID_X + 12, 46, 121, P.alabasterWhite(MID_X, 43, 119));
  g.clearBox(MID_X - 5, 36, 116, MID_X + 5, 42, 122);
  g.box(MID_X - 8, 47, 118, MID_X + 8, 49, 120, P.gildedBronze(MID_X, 48, 119));
  // Ceremonial South entry steps
  g.box(MID_X - 18, 0, 123, MID_X + 18, 0, 128, P.alabasterWhite(MID_X, 0, 125));
  // Cloister starlight lanterns
  for (const lx of [MID_X - 16, MID_X + 16]) {
    g.box(lx - 1, 24, 122, lx + 1, 27, 123, P.starCrystalGlow(lx, 25, 122), 'emissive_lamp');
  }

  // SE Dry-Carved Contemplation Reflection & Ink-Washing Basin (zero baked water voxels)
  g.box(114, 0, 108, 136, 8, 126, P.alabasterWhite(125, 4, 117));
  g.box(114, 8, 108, 136, 8, 126, P.gildedBronze(125, 8, 117));
  g.clearBox(116, 3, 110, 134, 10, 124);

  // 4. Two Unobstructed True-Carved Doorways (South Cloister Portal & East Garden Arch, ZERO glass)
  g.clearBox(MID_X - 12, FLOOR1, D_WALL - 5, MID_X + 12, FLOOR1 + 30, D_WALL + 4);
  g.clearBox(B - 5, FLOOR1, MID_Z - 11, B + 4, FLOOR1 + 28, MID_Z + 11);

  // 5. Continuous Two-Flight L-Shaped Interior Walnut Staircase (1F y = 2 -> 2F y = 40)
  // Carve stairwell opening ending flush at x = 80 (matching Flight 2 top step -> 0 gap)
  g.clearBox(24, FLOOR2 - 1, 28, 42, FLOOR2 + 12, 86);
  g.clearBox(24, FLOOR2 - 1, 28, 80, FLOOR2 + 12, 44);
  // Flight 1 (West inner wall: x = 25..40, 16 cells = 1.28m wide): 18 steps climbing North z = 82..47 (y = 3..20)
  for (let i = 0; i < 18; i += 1) {
    const sy = FLOOR1 + 1 + i; // 3..20
    const z1 = 82 - i * 2;
    const z0 = z1 - 1;
    g.box(25, FLOOR1, z0, 40, sy, z1, P.walnutDark(32, sy, z0));
    g.box(25, sy, z0, 40, sy, z1, P.walnutLight(32, sy, z0));
  }
  // Mid-landing (x = 25..40, z = 28..46, y = 20)
  g.box(25, FLOOR1, 28, 40, 20, 46, P.walnutDark(32, 18, 37));
  g.box(25, 20, 28, 40, 20, 46, P.walnutLight(32, 20, 37));
  // Flight 2 (North inner wall: z = 28..43, 16 cells = 1.28m wide): 20 steps climbing East x = 41..80 (y = 21..40)
  for (let i = 0; i < 20; i += 1) {
    const sy = 21 + i; // 21..40
    const x0 = 41 + i * 2;
    const x1 = x0 + 1;
    g.box(x0, sy - 2, 28, x1, sy, 43, P.walnutDark(x0, sy, 35));
    g.box(x0, sy, 28, x1, sy, 43, P.walnutLight(x0, sy, 35));
  }
  g.box(78, FLOOR1, 28, 80, 39, 30, P.alabasterWhite(79, 20, 29));
  g.box(78, FLOOR1, 41, 80, 39, 43, P.alabasterWhite(79, 20, 42));

  // 6. Interior Vellum Scroll Bookcases, Central Astrolabe Lectern & Nocturnal Reading Lamps
  // Central reading lectern & glowing star-crystal reading lamp
  g.box(MID_X - 5, FLOOR1, MID_Z - 4, MID_X + 5, FLOOR1 + 8, MID_Z + 4, P.walnutDark(MID_X, FLOOR1 + 4, MID_Z));
  g.box(MID_X - 4, FLOOR1 + 9, MID_Z - 3, MID_X + 4, FLOOR1 + 10, MID_Z + 3, P.vellumCream(MID_X, FLOOR1 + 9, MID_Z));
  g.box(MID_X - 1, FLOOR1 + 11, MID_Z - 1, MID_X + 1, FLOOR1 + 13, MID_Z + 1, P.readingLampGlow(MID_X, FLOOR1 + 12, MID_Z), 'emissive_lamp');
  // 1F & 2F East-North walnut vellum scroll stacks (strictly clear of stairs and passages)
  for (const sx of [96, 114]) {
    g.box(sx, FLOOR1, C + 5, sx + 12, FLOOR1 + 24, C + 10, P.walnutShelf(sx + 6, FLOOR1 + 12, C + 7));
    g.box(sx + 1, FLOOR1 + 6, C + 10, sx + 11, FLOOR1 + 20, C + 10, P.vellumCream(sx + 6, FLOOR1 + 12, C + 10));
    g.box(sx, FLOOR2 + 1, C + 5, sx + 12, FLOOR2 + 24, C + 10, P.walnutShelf(sx + 6, FLOOR2 + 12, C + 7));
    g.box(sx + 1, FLOOR2 + 7, C + 10, sx + 11, FLOOR2 + 20, C + 10, P.vellumCream(sx + 6, FLOOR2 + 12, C + 10));
  }

  // 7. West Vellum-Drying Reading Hearth & Continuous Hollow-Flue Chimney (x = 8..18, z = 55..71, y = 0..118)
  g.box(8, 0, MID_Z - 8, 18, 42, MID_Z + 8, P.indigoStone(13, 20, MID_Z));
  g.clearBox(10, 2, MID_Z - 4, 16, 10, MID_Z + 4);
  g.box(11, 2, MID_Z - 3, 15, 4, MID_Z + 3, P.emberGlow(13, 3, MID_Z), 'emissive_lamp');
  g.box(9, 43, MID_Z - 5, 17, 116, MID_Z + 5, P.alabasterWhite(13, 80, MID_Z));
  g.box(8, 116, MID_Z - 6, 18, 118, MID_Z + 6, P.gildedBronze(13, 117, MID_Z));
  g.clearBox(11, 6, MID_Z - 2, 15, 120, MID_Z + 2);

  // 8. Twelve Recessed Stained-Glass Lancet Windows (`glassPanes`) on Nave Facades
  for (const wx of [MID_X - 32, MID_X, MID_X + 32]) {
    const wy = FLOOR2 + 12;
    g.clearBox(wx - 5, wy, D_WALL - 4, wx + 5, wy + 15, D_WALL + 2);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(wx), toLocalY(wy + 7.5), toLocalZ(D_WALL - 1)]),
      size: Object.freeze([+(11 * VS).toFixed(4), +(16 * VS).toFixed(4)]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0x9ed8ff,
      opacity: 0.48,
    }));
    g.clearBox(wx - 5, wy, C - 2, wx + 5, wy + 15, C + 4);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(wx), toLocalY(wy + 7.5), toLocalZ(C + 1)]),
      size: Object.freeze([+(11 * VS).toFixed(4), +(16 * VS).toFixed(4)]),
      rotation: Object.freeze([0, Math.PI, 0]),
      tint: 0x9ed8ff,
      opacity: 0.48,
    }));
  }
  for (const wz of [MID_Z - 18, MID_Z + 18]) {
    const wy = FLOOR2 + 12;
    g.clearBox(A - 2, wy, wz - 4, A + 4, wy + 15, wz + 4);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(A + 1), toLocalY(wy + 7.5), toLocalZ(wz)]),
      size: Object.freeze([+(9 * VS).toFixed(4), +(16 * VS).toFixed(4)]),
      rotation: Object.freeze([0, +(-Math.PI * 0.5).toFixed(6), 0]),
      tint: 0xffdf90,
      opacity: 0.48,
    }));
    g.clearBox(B - 4, wy, wz - 4, B + 2, wy + 15, wz + 4);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(B - 1), toLocalY(wy + 7.5), toLocalZ(wz)]),
      size: Object.freeze([+(9 * VS).toFixed(4), +(16 * VS).toFixed(4)]),
      rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(6), 0]),
      tint: 0xffdf90,
      opacity: 0.48,
    }));
  }
  for (const wx of [MID_X - 34, MID_X + 34]) {
    const wy = 14;
    g.clearBox(wx - 4, wy, C - 2, wx + 4, wy + 14, C + 4);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(wx), toLocalY(wy + 7), toLocalZ(C + 1)]),
      size: Object.freeze([+(9 * VS).toFixed(4), +(15 * VS).toFixed(4)]),
      rotation: Object.freeze([0, Math.PI, 0]),
      tint: 0xffdf90,
      opacity: 0.48,
    }));
  }

  // 9. Deep-Indigo Slate Pitched Cloister Roof & Illuminated Brass Star-Dial Lantern Cupola (y = PLATE..128)
  // Continuous eave soffit ring + structural crossing tie-beam
  g.box(A - 4, PLATE, C - 4, B + 4, PLATE, D_WALL + 4, P.alabasterTrim(MID_X, PLATE, MID_Z));
  g.box(A + 2, PLATE - 2, MID_Z - 2, B - 2, PLATE, MID_Z + 2, P.walnutDark(MID_X, PLATE - 1, MID_Z));
  for (let s = 0; s <= 28; s += 1) {
    const ry = PLATE + 1 + s;
    const z0 = C - 4 + Math.floor(s * 1.45);
    const z1 = D_WALL + 4 - Math.floor(s * 1.45);
    if (z0 > z1) break;
    g.box(A - 4, ry, z0, B + 4, ry, Math.min(z0 + 4, z1), P.indigoSlate(MID_X, ry, z0));
    g.box(A - 4, ry, Math.max(z1 - 4, z0), B + 4, ry, z1, P.indigoSlate(MID_X, ry, z1));
    g.box(A, ry, z0 + 2, A + 3, ry, z1 - 2, P.indigoStone(A, ry, MID_Z));
    g.box(B - 3, ry, z0 + 2, B, ry, z1 - 2, P.indigoStone(B, ry, MID_Z));
  }
  g.box(A - 4, PLATE + 28, MID_Z - 3, B + 4, PLATE + 30, MID_Z + 3, P.gildedBronze(MID_X, PLATE + 29, MID_Z));

  // Crossing Illuminated Gilded-Bronze Star-Dial Lantern Cupola (y = 108..126) with 4 Flush Cupola Windows
  const cupY = 108;
  g.box(MID_X - 11, cupY, MID_Z - 11, MID_X + 11, cupY + 2, MID_Z + 11, P.alabasterWhite(MID_X, cupY, MID_Z));
  for (const [cx, cz] of [[MID_X - 9, MID_Z - 9], [MID_X + 7, MID_Z - 9], [MID_X - 9, MID_Z + 7], [MID_X + 7, MID_Z + 7]]) {
    g.box(cx, cupY + 3, cz, cx + 2, cupY + 13, cz + 2, P.gildedBronze(cx, cupY + 8, cz));
  }
  const cupMidY = cupY + 8;
  glassPanes.push(
    Object.freeze({
      position: Object.freeze([toLocalX(MID_X), toLocalY(cupMidY), toLocalZ(MID_Z + 8.5)]),
      size: Object.freeze([+(14 * VS).toFixed(4), +(11 * VS).toFixed(4)]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0x90e4ff,
      opacity: 0.45,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(MID_X), toLocalY(cupMidY), toLocalZ(MID_Z - 8.5)]),
      size: Object.freeze([+(14 * VS).toFixed(4), +(11 * VS).toFixed(4)]),
      rotation: Object.freeze([0, Math.PI, 0]),
      tint: 0x90e4ff,
      opacity: 0.45,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(MID_X + 8.5), toLocalY(cupMidY), toLocalZ(MID_Z)]),
      size: Object.freeze([+(14 * VS).toFixed(4), +(11 * VS).toFixed(4)]),
      rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(6), 0]),
      tint: 0x90e4ff,
      opacity: 0.45,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(MID_X - 8.5), toLocalY(cupMidY), toLocalZ(MID_Z)]),
      size: Object.freeze([+(14 * VS).toFixed(4), +(11 * VS).toFixed(4)]),
      rotation: Object.freeze([0, +(-Math.PI * 0.5).toFixed(6), 0]),
      tint: 0x90e4ff,
      opacity: 0.45,
    })
  );
  // Cupola roof cap & static bronze spire mast (y = 122..128)
  g.box(MID_X - 11, cupY + 14, MID_Z - 11, MID_X + 11, cupY + 16, MID_Z + 11, P.indigoSlate(MID_X, cupY + 15, MID_Z));
  g.box(MID_X - 6, cupY + 17, MID_Z - 6, MID_X + 6, cupY + 18, MID_Z + 6, P.gildedBronze(MID_X, cupY + 17, MID_Z));
  g.box(MID_X - 1, cupY + 19, MID_Z - 1, MID_X + 1, cupY + 21, MID_Z + 1, P.gildedBronze(MID_X, cupY + 20, MID_Z));

  // 10. Real Bronze Banner Crossbars Bonded Directly to South Cloister & North Wall
  for (const bx of [A + 32, B - 32]) {
    g.box(bx - 4, 34, 123, bx + 4, 35, 124, P.gildedBronze(bx, 34, 123));
    g.box(bx - 1, 34, 120, bx + 1, 35, 123, P.agedBrass(bx, 34, 121));

    g.box(bx - 4, 34, C - 5, bx + 4, 35, C - 4, P.gildedBronze(bx, 34, C - 4));
    g.box(bx - 1, 34, C - 4, bx + 1, 35, C, P.agedBrass(bx, 34, C - 2));
  }

  // 11. Three Real Named Kinetic Submeshes (100% bonded -> 0 detached cells)
  // Kinetic 1: Spinning Gilded Armillary Chandelier (`cloister_armillary_chandelier`, y = 66..78)
  g.box(MID_X, 72, MID_Z, MID_X, PLATE - 2, MID_Z, P.agedBrass(MID_X, 75, MID_Z), CHANDELIER_NODE);
  g.box(MID_X - 8, 69, MID_Z - 1, MID_X + 8, 70, MID_Z + 1, P.gildedBronze(MID_X, 69, MID_Z), CHANDELIER_NODE);
  g.box(MID_X - 1, 69, MID_Z - 8, MID_X + 1, 70, MID_Z + 8, P.gildedBronze(MID_X, 69, MID_Z), CHANDELIER_NODE);
  g.box(MID_X - 3, 66, MID_Z - 3, MID_X + 3, 71, MID_Z + 3, P.starCrystalGlow(MID_X, 68, MID_Z), CHANDELIER_NODE);

  // Kinetic 2: Rotating Cupola Astrolabe Finial (`cloister_cupola_star_finial`, y = 129..140)
  const finY = cupY + 21; // 129
  g.box(MID_X, finY, MID_Z, MID_X, finY + 11, MID_Z, P.gildedBronze(MID_X, finY + 5, MID_Z), FINIAL_NODE);
  g.box(MID_X - 6, finY + 4, MID_Z, MID_X + 6, finY + 5, MID_Z, P.gildedBronze(MID_X, finY + 4, MID_Z), FINIAL_NODE);
  g.box(MID_X, finY + 4, MID_Z - 6, MID_X, finY + 5, MID_Z + 6, P.gildedBronze(MID_X, finY + 4, MID_Z), FINIAL_NODE);

  // Kinetic 3: Swinging Cloister Vespers Bell (`cloister_bell_chime`) inside South cloister pediment
  g.box(MID_X, 41, 119, MID_X, 44, 119, P.agedBrass(MID_X, 42, 119), CHIME_NODE);
  g.box(MID_X - 2, 37, 117, MID_X + 2, 40, 121, P.gildedBronze(MID_X, 38, 119), CHIME_NODE);
}

function buildClothParts() {
  return Object.freeze([
    Object.freeze({
      position: Object.freeze([toLocalX(A + 32), toLocalY(26), toLocalZ(123.5)]),
      size: Object.freeze([0.56, 1.32]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0x283862,
      pin: 'top',
      amplitude: 0.1,
      frequency: 1.95,
      phase: 0.0,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(B - 32), toLocalY(26), toLocalZ(123.5)]),
      size: Object.freeze([0.56, 1.32]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0xc99c42,
      pin: 'top',
      amplitude: 0.1,
      frequency: 2.0,
      phase: 1.4,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(A + 32), toLocalY(26), toLocalZ(C - 4.5)]),
      size: Object.freeze([0.56, 1.32]),
      rotation: Object.freeze([0, Math.PI, 0]),
      tint: 0x283862,
      pin: 'top',
      amplitude: 0.11,
      frequency: 2.05,
      phase: 2.5,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(B - 32), toLocalY(26), toLocalZ(C - 4.5)]),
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

export function build(id = entryId, ctx = {}) {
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
  handle.groundOffsetY = 0;

  return handle;
}
