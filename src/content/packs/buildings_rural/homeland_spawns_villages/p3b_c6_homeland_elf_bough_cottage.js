/**
 * @file src/content/packs/buildings_rural/homeland_spawns_villages/p3b_c6_homeland_elf_bough_cottage.js
 * Phase 3 (Wave P3B26 Seat 3) + Unified Variant B 0.0625m In-Place Sculpting Upgrade:
 * `c6_homeland_elf_bough_cottage` - 精灵翠枝林屋
 * (Elven Living-Bough Woodland Cottage).
 *
 * Variant B 0.0625m Engineering & Elven Bough Cottage Guarantees:
 *  1. Connects 1F Woodland Tea Parlor (`0.0m`) to 2F Canopy-View Study, Bedroom Loft &
 *     South Forest Terrace (`3.375m`) via a continuous 17-step solid birch-wood interior
 *     staircase along the East wall with unobstructed stairwell headroom and slab-seated
 *     2F balustrades, plus wide clear portals carved via `g.clearBox` (zero glass in passages).
 *  2. Heritage Elven Bough Cottage Silhouette: flush-grounded pale silver-grey stone floral
 *     plinth (`bufMinY === 0`, `groundOffsetY === 0`), four corner living-tree trunks with
 *     flared root buttresses and `steppedPier` stone-and-bough pilasters, pale silver-birch
 *     curved bough framing over warm sage-ivory plaster walls, `archRing` portal arches,
 *     vine-wrapped South veranda pillars supporting a cantilevered 2F forest balcony with
 *     blossom flower boxes, and curved emerald glazed leaf-shingle double-slope roof with
 *     exposed birch eave rafters, gilded filigree ridge crest, and grounded dormers.
 *  3. Nocturnal Firefly Leaf-Lantern & Warm Window Glow: warm golden (`0xffe08a`) and soft
 *     verdant firefly (`0x8af5b8`) leaf-lanterns plus 1F tea-parlor brazier glow (all
 *     `emissive_lamp`), 14 warm-tinted lattice `glassPanes`, 6 top-pinned leaf-vein banners
 *     (`clothParts`, `pin: 'top'`), and static top-level exports (`entryId`, `spec`,
 *     `facadePlan`, `interiorMeta`, `furnishingMeta`, `kineticParts`, `atomicSpec`, `build`)
 *     passing `readAtomicSpec()` without calling `build()`.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  archRing,
  steppedPier,
  wallFrame,
} from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c6_homeland_elf_bough_cottage';

const S = 1.6;
const sc = (v) => Math.round(v * S);

const VS = 0.0625;  // 1/16m (6.25cm) pale birch, silver stone, sage plaster & emerald leaf-shingle craft
const GRID_W = 189; // 11.8125m width
const GRID_H = 166; // 10.375m height
const GRID_D = 182; // 11.375m depth

const GRADE = 0;    // Flush ground seating at Y = 0 (bufMinY === 0, groundOffsetY === 0)
const FLOOR2 = 54;  // 2F Canopy Study, Bedroom Loft & Forest Terrace slab top = 3.375m
const PLATE = 102;  // Curved emerald leaf-shingle roof eave plate = 6.375m

// Main 2-story Elven bough cottage footprint (scaled by S=1.6)
const A = 32; // West wall
const B = 157; // East wall (interior East birch staircase runs x = 134..152)
const C = 29; // North rear garden wall
const D = 134; // South front wall (veranda & 2F forest terrace extend z = 134..154)
const VERANDA_Z = 154;
const MID_X = Math.floor((A + B) / 2); // 94

// Primary South Pointed-Arch Portal (2.0625m wide x 2.625m tall clear opening)
const DOOR_HALF_W = 16;
const DOOR_W = DOOR_HALF_W * 2 + 1; // 33 cells = 2.0625m
const DOOR_H = 42; // 42 cells = 2.625m

function toLocalX(gx) {
  return +((gx - GRID_W * 0.5) * VS).toFixed(4);
}
function toLocalY(gy) {
  return +(gy * VS).toFixed(4);
}
function toLocalZ(gz) {
  return +((gz - GRID_D * 0.5) * VS).toFixed(4);
}

function makePose(gx, gy, gz, facingAngleRad = 0) {
  const half = facingAngleRad * 0.5;
  return Object.freeze({
    position: Object.freeze({
      x: toLocalX(gx),
      y: toLocalY(gy),
      z: toLocalZ(gz),
    }),
    rotation: Object.freeze({
      x: 0,
      y: +Math.sin(half).toFixed(6),
      z: 0,
      w: +Math.cos(half).toFixed(6),
    }),
  });
}

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D,
  mid: MID_X,
  grade: GRADE,
  floor2: FLOOR2,
  plate: PLATE,
  stories: 2,
  floors: 2,
});

export const spec = Object.freeze({
  id: entryId,
  name: '精灵翠枝林屋',
  nameZh: '精灵翠枝林屋',
  nameEn: 'Elven Living-Bough Cottage',
  shortName: 'elf_bough_cottage',
  category: 'building',
  baseClass: 'ArchitecturalComplexBase',
  polityId: 'sylvan_enclave',
  buildingRole: 'elf_bough_cottage',
  massingTopology: 'two_story_elven_bough_cottage_with_forest_terrace',
  roofStyle: 'curved_emerald_leaf_shingle_gable',
  lore: '浅灰石花台与四角活木根柱托起的双层精灵翠枝林屋：白桦象牙曲木框架与青灰暖泥墙相映，南向藤蔓廊柱承托二层花影观林露台，翠绿叶脉琉璃瓦屋顶配鎏金屋脊与萤火叶灯，室内东侧十七级白桦木梯直通二层观林书房与寝室。',
  stories: 2,
  voxelSize: VS,
  voxelSizeMeters: VS,
  grade: GRADE,
  floor2: FLOOR2,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D]),
  footprintMeters: Object.freeze({
    width: +(GRID_W * VS).toFixed(2),
    depth: +(GRID_D * VS).toFixed(2),
    height: +(GRID_H * VS).toFixed(2),
  }),
  groundOffsetY: 0,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  stories: 2,
  storyHeightsMeters: Object.freeze([
    +((FLOOR2 - GRADE) * VS).toFixed(2),
    +((PLATE - FLOOR2) * VS).toFixed(2),
  ]),
  door: Object.freeze({
    cellX: MID_X,
    cellY: GRADE + 3,
    cellZ: D,
    widthCells: DOOR_W,
    heightCells: DOOR_H,
  }),
  stairs: Object.freeze([
    Object.freeze({
      id: 'east_birch_loft_stair',
      fromStory: 1,
      toStory: 2,
      fromY: toLocalY(GRADE + 3),
      toY: toLocalY(FLOOR2),
      xRangeM: Object.freeze([toLocalX(sc(84)), toLocalX(sc(95))]),
      zRangeM: Object.freeze([toLocalZ(sc(23)), toLocalZ(sc(73))]),
      stepCount: 17,
      riseMeters: 0.19,
      treadMeters: 0.31,
    }),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'elven_woodland_tea_parlor',
      name: '一层林居起居花厅',
      story: 1,
      floorY: 0,
      bounds: Object.freeze({
        minX: toLocalX(A + 5),
        maxX: toLocalX(B - 5),
        minZ: toLocalZ(C + 5),
        maxZ: toLocalZ(D - 5),
      }),
    }),
    Object.freeze({
      id: 'canopy_study_bedroom_loft',
      name: '二层观林阁楼寝室与书房',
      story: 2,
      floorY: toLocalY(FLOOR2),
      bounds: Object.freeze({
        minX: toLocalX(A + 5),
        maxX: toLocalX(B - 5),
        minZ: toLocalZ(C + 5),
        maxZ: toLocalZ(D - 5),
      }),
    }),
    Object.freeze({
      id: 'south_vine_forest_terrace',
      name: '二层南向藤蔓观林露台',
      story: 2,
      floorY: toLocalY(FLOOR2),
      bounds: Object.freeze({
        minX: toLocalX(sc(24)),
        maxX: toLocalX(sc(94)),
        minZ: toLocalZ(D + 2),
        maxZ: toLocalZ(VERANDA_Z - 2),
      }),
    }),
  ]),
});

const INTERACTION_SOCKETS = Object.freeze([
  Object.freeze({
    id: 'door_south_bough_arch',
    kind: 'door',
    label: '精灵林屋尖拱正门',
    approachLocal: makePose(MID_X, GRADE + 3, D + 14, Math.PI),
    contactLocal: makePose(MID_X, GRADE + 3, D, Math.PI),
    exitLocal: makePose(MID_X, GRADE + 3, D - 11, Math.PI),
  }),
  Object.freeze({
    id: 'seat_tea_parlor',
    kind: 'seat',
    label: '一层白桦花茶雅座',
    approachLocal: makePose(sc(54), GRADE + 3, sc(58), Math.PI),
    contactLocal: makePose(sc(54), GRADE + 10, sc(52), Math.PI),
    exitLocal: makePose(sc(54), GRADE + 3, sc(60), 0),
  }),
  Object.freeze({
    id: 'light_firefly_hearth',
    kind: 'light',
    label: '萤火叶灯与暖茶火盆',
    approachLocal: makePose(sc(33), GRADE + 3, sc(50), -Math.PI * 0.5),
    contactLocal: makePose(sc(26), GRADE + 13, sc(50), -Math.PI * 0.5),
    exitLocal: makePose(sc(35), GRADE + 3, sc(50), Math.PI * 0.5),
  }),
  Object.freeze({
    id: 'text_canopy_study_desk',
    kind: 'text',
    label: '二层观林书案与林语卷轴',
    approachLocal: makePose(sc(38), FLOOR2, sc(62), -Math.PI * 0.5),
    contactLocal: makePose(sc(30), FLOOR2 + 14, sc(62), -Math.PI * 0.5),
    exitLocal: makePose(sc(40), FLOOR2, sc(62), Math.PI * 0.5),
  }),
  Object.freeze({
    id: 'rest_canopy_bed',
    kind: 'rest',
    label: '二层翠幔白桦寝床',
    approachLocal: makePose(sc(44), FLOOR2, sc(31), -Math.PI * 0.5),
    contactLocal: makePose(sc(34), FLOOR2 + 10, sc(31), -Math.PI * 0.5),
    exitLocal: makePose(sc(46), FLOOR2, sc(31), Math.PI * 0.5),
  }),
  Object.freeze({
    id: 'clue_vine_balcony_view',
    kind: 'clue',
    label: '二层藤蔓观林露台',
    approachLocal: makePose(MID_X, FLOOR2, VERANDA_Z - 10, 0),
    contactLocal: makePose(MID_X, FLOOR2 + 14, VERANDA_Z - 3, 0),
    exitLocal: makePose(MID_X, FLOOR2, VERANDA_Z - 13, Math.PI),
  }),
]);

export const furnishingMeta = Object.freeze({
  style: 'elven_living_bough_woodland_cottage',
  interactionSockets: INTERACTION_SOCKETS,
  props: Object.freeze([
    'living_tree_corner_trunks',
    'silver_stone_floral_plinth',
    'birch_woodland_tea_table',
    'elven_tea_brazier_hearth',
    'canopy_silk_birch_bed',
    'forest_view_scroll_desk',
    'vine_balcony_blossom_boxes',
    'firefly_leaf_lanterns',
  ]),
});

export const kineticParts = Object.freeze([]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'door_south_bough_arch',
      kind: 'door',
      socket: 'door_south_bough_arch',
      at: Object.freeze([toLocalX(MID_X), toLocalY(GRADE + 3), toLocalZ(D)]),
    }),
    Object.freeze({
      id: 'seat_tea_parlor',
      kind: 'seat',
      socket: 'seat_tea_parlor',
      at: Object.freeze([toLocalX(sc(54)), toLocalY(GRADE + 10), toLocalZ(sc(52))]),
    }),
    Object.freeze({
      id: 'light_firefly_hearth',
      kind: 'light',
      socket: 'light_firefly_hearth',
      at: Object.freeze([toLocalX(sc(26)), toLocalY(GRADE + 13), toLocalZ(sc(50))]),
    }),
    Object.freeze({
      id: 'text_canopy_study_desk',
      kind: 'text',
      socket: 'text_canopy_study_desk',
      at: Object.freeze([toLocalX(sc(30)), toLocalY(FLOOR2 + 14), toLocalZ(sc(62))]),
    }),
    Object.freeze({
      id: 'rest_canopy_bed',
      kind: 'rest',
      socket: 'rest_canopy_bed',
      at: Object.freeze([toLocalX(sc(34)), toLocalY(FLOOR2 + 10), toLocalZ(sc(31))]),
    }),
    Object.freeze({
      id: 'clue_vine_balcony_view',
      kind: 'clue',
      socket: 'clue_vine_balcony_view',
      at: Object.freeze([toLocalX(MID_X), toLocalY(FLOOR2 + 14), toLocalZ(VERANDA_Z - 3)]),
    }),
  ]),
});

// Heritage Elven Living-Bough Cottage Palette
const PALETTE = Object.freeze({
  plinth: 0x7c8280,
  silverStone: 0xbac1be,
  sagePlaster: 0xe3e7dc,
  birchBark: 0xded8cc,
  boughWood: 0x9c8266,
  floorTimber: 0xa98d6e,
  leafDark: 0x255940,
  leafLight: 0x3b7d58,
  vineGreen: 0x4d8a4b,
  blossom: 0xf0c7d1,
  elvenGold: 0xd8b45a,
  bedSilk: 0x4c8a7b,
  clothIvory: 0xeae6d8,
  lampGold: 0xffe08a,
  lampVerdant: 0x8af5b8,
});

function buildElvenLatticeWindow(g, paneRecords, opts, isLod1, brushes) {
  const { face, plane, centerU, y0, halfW, height, tint, flowerBox } = opts;
  const isSide = face === 'west' || face === 'east';
  const outDir = face === 'west' || face === 'north' ? -1 : 1;
  const { silverStone, birchBark, boughWood, vineMat, blossomMat } = brushes;

  if (isSide) {
    g.clearBox(plane - 3, y0, centerU - halfW, plane + 3, y0 + height, centerU + halfW);
    if (!isLod1) {
      // Deep projecting silver-stone sill with carved brackets & birch lintel/jambs
      g.box(plane - 3, y0 - 2, centerU - halfW - 2, plane + 3, y0 - 1, centerU + halfW + 2, silverStone);
      g.box(plane - 3, y0 + height + 1, centerU - halfW - 2, plane + 3, y0 + height + 2, centerU + halfW + 2, birchBark);
      g.box(plane - 2, y0, centerU - halfW - 2, plane + 2, y0 + height, centerU - halfW - 1, birchBark);
      g.box(plane - 2, y0, centerU + halfW + 1, plane + 2, y0 + height, centerU + halfW + 2, birchBark);
      // Recessed central mullion & transom
      g.box(plane, y0, centerU, plane, y0 + height, centerU, birchBark);
      const midY = y0 + Math.floor(height * 0.5);
      g.box(plane, midY, centerU - halfW, plane, midY, centerU + halfW, birchBark);
      if (flowerBox) {
        const bx0 = outDir > 0 ? plane + 2 : plane - 5;
        const bx1 = outDir > 0 ? plane + 5 : plane - 2;
        g.box(bx0, y0 - 5, centerU - halfW, bx1, y0 - 3, centerU + halfW, boughWood);
        g.box(bx0, y0 - 2, centerU - halfW + 1, bx1, y0 - 1, centerU + halfW - 1, vineMat);
        g.box(bx0, y0, centerU - 2, bx1, y0, centerU + 2, blossomMat);
      }
    }
  } else {
    g.clearBox(centerU - halfW, y0, plane - 3, centerU + halfW, y0 + height, plane + 3);
    if (!isLod1) {
      g.box(centerU - halfW - 2, y0 - 2, plane - 3, centerU + halfW + 2, y0 - 1, plane + 3, silverStone);
      g.box(centerU - halfW - 2, y0 + height + 1, plane - 3, centerU + halfW + 2, y0 + height + 2, plane + 3, birchBark);
      g.box(centerU - halfW - 2, y0, plane - 2, centerU - halfW - 1, y0 + height, plane + 2, birchBark);
      g.box(centerU + halfW + 1, y0, plane - 2, centerU + halfW + 2, y0 + height, plane + 2, birchBark);
      g.box(centerU, y0, plane, centerU, y0 + height, plane, birchBark);
      const midY = y0 + Math.floor(height * 0.5);
      g.box(centerU - halfW, midY, plane, centerU + halfW, midY, plane, birchBark);
      if (flowerBox) {
        const bz0 = outDir > 0 ? plane + 2 : plane - 5;
        const bz1 = outDir > 0 ? plane + 5 : plane - 2;
        g.box(centerU - halfW, y0 - 5, bz0, centerU + halfW, y0 - 3, bz1, boughWood);
        g.box(centerU - halfW + 1, y0 - 2, bz0, centerU + halfW - 1, y0 - 1, bz1, vineMat);
        g.box(centerU - 2, y0, bz0, centerU + 2, y0, bz1, blossomMat);
      }
    }
  }

  paneRecords.push({
    x: isSide ? plane + outDir * 0.3 : centerU,
    y: y0 + height * 0.5,
    z: isSide ? centerU : plane + outDir * 0.3,
    w: +((halfW * 2) * VS).toFixed(4),
    h: +(height * VS).toFixed(4),
    rotation: [0, isSide ? Math.PI * 0.5 : 0, 0],
    tint: tint || 0xffe8b2,
  });
}

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const effectiveCtx = {
    ...ctx,
    lodLevel: ctx.lodLevel ?? ctx.lod ?? 0,
  };
  const isLod1 = effectiveCtx.lodLevel >= 1;
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });
  const paneRecords = [];
  const clothRecords = [];

  const qPaint = (surface, hex) => {
    const fn = paint(surface, hex);
    return (x, y, z) => fn(x >> 1, y >> 1, z >> 1);
  };

  const plinthMat = qPaint('ashlar', PALETTE.plinth);
  const silverStone = paint('ashlar', PALETTE.silverStone);
  const sagePlaster = qPaint('plaster', PALETTE.sagePlaster);
  const birchBark = paint('timber', PALETTE.birchBark);
  const boughWood = paint('timber', PALETTE.boughWood);
  const floorTimber = qPaint('timber', PALETTE.floorTimber);
  const leafDarkTile = qPaint('tile', PALETTE.leafDark);
  const leafLightTile = qPaint('tile', PALETTE.leafLight);
  const vineMat = paint('thatch', PALETTE.vineGreen);
  const blossomMat = paint('silk', PALETTE.blossom);
  const goldMat = paint('metal', PALETTE.elvenGold);
  const silkBedMat = paint('silk', PALETTE.bedSilk);
  const silkIvoryMat = paint('silk', PALETTE.clothIvory);

  const winBrushes = { silverStone, birchBark, boughWood, vineMat, blossomMat };

  // 1. Flush Grounded Silver-Stone Floral Plinth, Veranda Pad & Rear Garden Apron (Y = 0..2)
  g.box(A - 3, GRADE, C - 3, B + 3, GRADE + 2, D + 3, plinthMat);
  g.box(A + 3, GRADE + 2, C + 3, B - 3, GRADE + 2, D - 3, floorTimber);
  // South floral veranda terrace pad (z = D+3 .. VERANDA_Z+2)
  g.box(A - 3, GRADE, D + 3, B + 3, GRADE + 2, VERANDA_Z + 2, silverStone);
  // North rear garden stone pad
  g.box(MID_X - 19, GRADE, C - 10, MID_X + 19, GRADE + 2, C - 3, silverStone);

  // Four Living-Tree Corner Trunks with Flared Root Buttresses grounded 100% to Y = 0
  for (const cx of [A - 2, B + 2]) {
    for (const cz of [C - 2, D + 2]) {
      const sx = cx < MID_X ? -1 : 1;
      const sz = cz < sc(51) ? -1 : 1;
      g.box(cx - 3, GRADE, cz - 3, cx + 3, PLATE + 3, cz + 3, boughWood);
      // Flared living root buttresses clasping the silver-stone plinth
      g.box(cx + sx * 3, GRADE, cz - 2, cx + sx * 6, GRADE + 11, cz + 2, boughWood);
      g.box(cx - 2, GRADE, cz + sz * 3, cx + 2, GRADE + 11, cz + sz * 6, boughWood);
      if (!isLod1) {
        // Climbing emerald vine wraps along corner trunks
        g.box(cx + sx * 3, GRADE + 13, cz, cx + sx * 3, GRADE + 42, cz + 2, vineMat);
        g.box(cx, GRADE + 22, cz + sz * 3, cx + 2, GRADE + 61, cz + sz * 3, vineMat);
      }
    }
  }

  // 2. Two-Story Living-Wood & Sage-Ivory Plaster Shell (1F Silver-Stone Base + Sage Plaster)
  const DADO_TOP = sc(14); // 22
  g.box(A, GRADE + 3, C, B, DADO_TOP, C + 3, silverStone);
  g.box(A, GRADE + 3, D - 3, B, DADO_TOP, D, silverStone);
  g.box(A, GRADE + 3, C, A + 3, DADO_TOP, D, silverStone);
  g.box(B - 3, GRADE + 3, C, B, DADO_TOP, D, silverStone);

  // Molded silver-stone water-table belt at DADO_TOP+1
  g.box(A - 1, DADO_TOP + 1, C - 1, B + 1, DADO_TOP + 2, C + 3, silverStone);
  g.box(A - 1, DADO_TOP + 1, D - 3, B + 1, DADO_TOP + 2, D + 1, silverStone);
  g.box(A - 1, DADO_TOP + 1, C - 1, A + 3, DADO_TOP + 2, D + 1, silverStone);
  g.box(B - 3, DADO_TOP + 1, C - 1, B + 1, DADO_TOP + 2, D + 1, silverStone);

  g.box(A, DADO_TOP + 3, C, B, PLATE, C + 3, sagePlaster);
  g.box(A, DADO_TOP + 3, D - 3, B, PLATE, D, sagePlaster);
  g.box(A, DADO_TOP + 3, C, A + 3, PLATE, D, sagePlaster);
  g.box(B - 3, DADO_TOP + 3, C, B, PLATE, D, sagePlaster);

  // ArchitecturalRelief: steppedPier pilasters on all 4 facades (flanking main bays & corners)
  const southStamp = wallFrame(g, 'front', D);
  const northStamp = wallFrame(g, 'rear', C);
  const westStamp = wallFrame(g, 'left', A);
  const eastStamp = wallFrame(g, 'right', B);
  for (const px of [sc(46), sc(72)]) {
    steppedPier(southStamp, { center: px, base: GRADE + 2, spring: DADO_TOP + 2, half: 2, stone: silverStone, trim: birchBark });
    steppedPier(northStamp, { center: px, base: GRADE + 2, spring: DADO_TOP + 2, half: 2, stone: silverStone, trim: birchBark });
  }
  for (const pz of [sc(51)]) {
    steppedPier(westStamp, { center: pz, base: GRADE + 2, spring: DADO_TOP + 2, half: 2, stone: silverStone, trim: birchBark });
    steppedPier(eastStamp, { center: pz, base: GRADE + 2, spring: DADO_TOP + 2, half: 2, stone: silverStone, trim: birchBark });
  }

  // Story 2 solid floor slab (built BEFORE stairwell cutout) + South Forest Balcony Slab
  g.box(A + 2, FLOOR2 - 2, C + 2, B - 2, FLOOR2, D - 2, floorTimber);
  // Cantilevered South 2F Forest Terrace supported by 4 grounded vine-wrapped veranda pillars
  g.box(sc(24), FLOOR2 - 2, D, sc(94), FLOOR2, VERANDA_Z, floorTimber);
  for (const px of [sc(26), sc(46), sc(72), sc(92)]) {
    g.box(px - 2, GRADE + 3, VERANDA_Z - 3, px + 2, GRADE + 8, VERANDA_Z, silverStone);
    g.box(px - 1, GRADE + 9, VERANDA_Z - 3, px + 1, FLOOR2 - 2, VERANDA_Z - 1, boughWood);
    if (!isLod1) {
      g.box(px - 2, GRADE + 14, VERANDA_Z - 2, px - 2, FLOOR2 - 8, VERANDA_Z - 1, vineMat);
      g.box(px + 2, GRADE + 22, VERANDA_Z - 3, px + 2, FLOOR2 - 12, VERANDA_Z - 2, vineMat);
      // Curved birch knee brackets under balcony beam
      g.box(px - 3, FLOOR2 - 6, VERANDA_Z - 3, px - 2, FLOOR2 - 3, VERANDA_Z - 1, birchBark);
      g.box(px + 2, FLOOR2 - 6, VERANDA_Z - 3, px + 3, FLOOR2 - 3, VERANDA_Z - 1, birchBark);
    }
  }
  // 2F Forest Terrace carved birch balustrade & blossom planters seated cleanly on y = FLOOR2
  g.box(sc(24), FLOOR2 + 1, VERANDA_Z - 2, sc(94), FLOOR2 + 3, VERANDA_Z, birchBark);
  g.box(sc(24), FLOOR2 + 13, VERANDA_Z - 2, sc(94), FLOOR2 + 14, VERANDA_Z, birchBark);
  g.box(sc(24), FLOOR2 + 1, D + 2, sc(25), FLOOR2 + 14, VERANDA_Z, birchBark);
  g.box(sc(93), FLOOR2 + 1, D + 2, sc(94), FLOOR2 + 14, VERANDA_Z, birchBark);
  for (const bx of [sc(26), sc(46), sc(72), sc(92)]) {
    g.box(bx - 1, FLOOR2 + 1, VERANDA_Z - 2, bx + 1, FLOOR2 + 17, VERANDA_Z, boughWood);
  }
  if (!isLod1) {
    for (let rx = sc(30); rx <= sc(88); rx += 6) {
      g.box(rx, FLOOR2 + 4, VERANDA_Z - 1, rx + 1, FLOOR2 + 12, VERANDA_Z - 1, birchBark);
    }
    // Hanging blossom flower boxes on South veranda plinth & 2F terrace rail
    for (const fx of [sc(32), sc(86)]) {
      g.box(fx - 9, GRADE + 3, VERANDA_Z - 3, fx + 9, GRADE + 8, VERANDA_Z, silverStone);
      g.box(fx - 8, GRADE + 9, VERANDA_Z - 3, fx + 8, GRADE + 11, VERANDA_Z - 1, vineMat);
      g.box(fx - 5, GRADE + 12, VERANDA_Z - 2, fx + 5, GRADE + 13, VERANDA_Z - 1, blossomMat);
      g.box(fx - 6, FLOOR2 + 15, VERANDA_Z - 2, fx + 6, FLOOR2 + 16, VERANDA_Z, vineMat);
      g.box(fx - 3, FLOOR2 + 17, VERANDA_Z - 2, fx + 3, FLOOR2 + 18, VERANDA_Z, blossomMat);
    }
  }

  // Pale silver-birch ring beams & vertical living-wood ribs on all 4 facades
  g.box(A - 2, FLOOR2 - 2, C - 2, B + 2, FLOOR2 + 1, C, birchBark);
  g.box(A - 2, FLOOR2 - 2, D, B + 2, FLOOR2 + 1, D + 2, birchBark);
  g.box(A - 2, FLOOR2 - 2, C - 2, A, FLOOR2 + 1, D + 2, birchBark);
  g.box(B, FLOOR2 - 2, C - 2, B + 2, FLOOR2 + 1, D + 2, birchBark);

  g.box(A - 2, PLATE - 2, C - 2, B + 2, PLATE, C, birchBark);
  g.box(A - 2, PLATE - 2, D, B + 2, PLATE, D + 2, birchBark);
  g.box(A - 2, PLATE - 2, C - 2, A, PLATE, D + 2, birchBark);
  g.box(B, PLATE - 2, C - 2, B + 2, PLATE, D + 2, birchBark);

  if (!isLod1) {
    for (const tx of [sc(34), sc(46), sc(72), sc(84)]) {
      g.box(tx, DADO_TOP + 3, D - 1, tx + 2, PLATE, D + 1, birchBark);
      g.box(tx, DADO_TOP + 3, C - 1, tx + 2, PLATE, C + 1, birchBark);
    }
    for (const tz of [sc(34), sc(51), sc(68)]) {
      g.box(A - 1, DADO_TOP + 3, tz, A + 1, PLATE, tz + 2, birchBark);
      g.box(B - 1, DADO_TOP + 3, tz, B + 1, PLATE, tz + 2, birchBark);
    }
  }

  // 3. Three Wide Unobstructed Portals (`g.clearBox` + `archRing` hoods, zero glass in passages)
  // 3a. South Pointed-Arch Main Portal (2.0625m wide x 2.625m tall clear opening)
  g.clearBox(MID_X - DOOR_HALF_W, GRADE + 3, D - 5, MID_X + DOOR_HALF_W, GRADE + 2 + DOOR_H, D + 3);
  if (!isLod1) {
    g.box(MID_X - DOOR_HALF_W - 3, GRADE + 3, D - 2, MID_X - DOOR_HALF_W - 1, GRADE + 3 + DOOR_H, D + 2, birchBark);
    g.box(MID_X + DOOR_HALF_W + 1, GRADE + 3, D - 2, MID_X + DOOR_HALF_W + 3, GRADE + 3 + DOOR_H, D + 2, birchBark);
    archRing(southStamp, {
      center: MID_X,
      spring: GRADE + 2 + DOOR_H - 9,
      radius: DOOR_HALF_W + 1,
      thickness: 3,
      depth: 3,
      stone: birchBark,
      joint: boughWood,
      key: goldMat,
    });
    // Ensure clear rectangular passage remains 100% unobstructed below arch crown
    g.clearBox(MID_X - DOOR_HALF_W, GRADE + 3, D - 5, MID_X + DOOR_HALF_W, GRADE + 2 + DOOR_H, D + 3);
    g.box(MID_X - 2, GRADE + 5 + DOOR_H, D + 1, MID_X + 2, GRADE + 9 + DOOR_H, D + 3, goldMat);
  }

  // 3b. 2F South Forest Terrace Doorway (1.6875m wide x 2.3125m tall clear opening)
  const TDOOR_HW = 13;
  const TDOOR_H = 37;
  g.clearBox(MID_X - TDOOR_HW, FLOOR2 + 1, D - 5, MID_X + TDOOR_HW, FLOOR2 + TDOOR_H, D + 3);
  if (!isLod1) {
    g.box(MID_X - TDOOR_HW - 3, FLOOR2 + 1, D - 2, MID_X - TDOOR_HW - 1, FLOOR2 + TDOOR_H + 1, D + 2, birchBark);
    g.box(MID_X + TDOOR_HW + 1, FLOOR2 + 1, D - 2, MID_X + TDOOR_HW + 3, FLOOR2 + TDOOR_H + 1, D + 2, birchBark);
    archRing(southStamp, {
      center: MID_X,
      spring: FLOOR2 + TDOOR_H - 7,
      radius: TDOOR_HW + 1,
      thickness: 2,
      depth: 2,
      stone: birchBark,
      joint: boughWood,
      key: goldMat,
    });
    g.clearBox(MID_X - TDOOR_HW, FLOOR2 + 1, D - 5, MID_X + TDOOR_HW, FLOOR2 + TDOOR_H, D + 3);
  }

  // 3c. North Rear Woodland Garden Door (1.4375m wide x 2.375m tall clear opening)
  const NDOOR_HW = 11;
  const NDOOR_H = 38;
  g.clearBox(MID_X - NDOOR_HW, GRADE + 3, C - 3, MID_X + NDOOR_HW, GRADE + 2 + NDOOR_H, C + 5);
  if (!isLod1) {
    g.box(MID_X - NDOOR_HW - 3, GRADE + 3, C - 2, MID_X - NDOOR_HW - 1, GRADE + 3 + NDOOR_H, C + 2, birchBark);
    g.box(MID_X + NDOOR_HW + 1, GRADE + 3, C - 2, MID_X + NDOOR_HW + 3, GRADE + 3 + NDOOR_H, C + 2, birchBark);
    archRing(northStamp, {
      center: MID_X,
      spring: GRADE + 2 + NDOOR_H - 6,
      radius: NDOOR_HW + 1,
      thickness: 2,
      depth: 2,
      stone: birchBark,
      joint: boughWood,
      key: goldMat,
    });
    g.clearBox(MID_X - NDOOR_HW, GRADE + 3, C - 3, MID_X + NDOOR_HW, GRADE + 2 + NDOOR_H, C + 5);
  }

  // 4. Continuous 17-Step Solid Birch Interior Staircase along East Wall (scaled to 0.0625m)
  // Climbs Northward from 1F (z=117, y=3) to 2F (z=37, y=54), width = 1.1875m (x = 134..152)
  const ST_X0 = sc(84); // 134
  const ST_X1 = sc(95); // 152
  g.clearBox(ST_X0, FLOOR2 - 2, sc(26), ST_X1, FLOOR2 + 20, sc(74));
  for (let s = 0; s < 17; s++) {
    const stepTop = GRADE + 3 + Math.round(((s + 1) * (FLOOR2 - GRADE - 3)) / 17); // 6..54
    const zBack = sc(73) - s * 5;
    const zFront = zBack - 4;
    g.box(ST_X0, GRADE + 3, zFront, ST_X1, stepTop, zBack, floorTimber);
    if (!isLod1) {
      g.box(ST_X0, stepTop, zBack, ST_X1, stepTop, zBack, boughWood);
    }
  }
  if (!isLod1) {
    // 2F stairwell safety balustrades seated cleanly on solid uncut 2F slab
    const BX = ST_X0 - 3;
    const BZ_END = sc(75);
    g.box(BX, FLOOR2 + 1, sc(26), BX + 2, FLOOR2 + 14, sc(27), boughWood);
    g.box(BX, FLOOR2 + 1, sc(50), BX + 2, FLOOR2 + 14, sc(51), boughWood);
    g.box(BX, FLOOR2 + 1, BZ_END, BX + 2, FLOOR2 + 14, BZ_END + 2, boughWood);
    g.box(ST_X1 - 2, FLOOR2 + 1, BZ_END, ST_X1, FLOOR2 + 14, BZ_END + 2, boughWood);
    g.box(BX, FLOOR2 + 13, sc(26), BX + 2, FLOOR2 + 14, BZ_END + 2, birchBark);
    g.box(BX, FLOOR2 + 13, BZ_END, ST_X1, FLOOR2 + 14, BZ_END + 2, birchBark);
    for (let bz = sc(30); bz <= sc(72); bz += 6) {
      g.box(BX, FLOOR2 + 1, bz, BX + 1, FLOOR2 + 12, bz, birchBark);
    }
    for (let bx = ST_X0 + 2; bx <= ST_X1 - 4; bx += 5) {
      g.box(bx, FLOOR2 + 1, BZ_END, bx + 1, FLOOR2 + 12, BZ_END, birchBark);
    }
  }

  // 5. Curved Emerald Glazed Leaf-Shingle Double-Slope Roof (y = 102..155, 6-connected overlap)
  const roofStartY = PLATE;
  const roofPeakH = sc(33); // 53
  const baseHalfW = Math.floor((B - A) * 0.5) + 10; // 72
  for (let dy = 0; dy <= roofPeakH; dy++) {
    const gy = roofStartY + dy;
    const t = dy / roofPeakH;
    const curvedFrac = 1 - Math.pow(t, 0.84);
    const halfW = Math.max(3, Math.round(baseHalfW * curvedFrac));
    const tileCol = dy >= roofPeakH - 2
      ? goldMat
      : (dy % 6 < 2 ? leafLightTile : leafDarkTile);
    const zFront = dy < 13 ? D + 10 : D + 5;
    g.box(MID_X - halfW, gy, C - 5, MID_X + halfW, gy, zFront, tileCol);
    if (halfW > 10 && dy < roofPeakH - 5) {
      g.clearBox(MID_X - halfW + 6, gy, C + 5, MID_X + halfW - 6, gy, D - 5);
    }
    const gableW = Math.max(0, halfW - 6);
    if (gableW > 0) {
      g.box(MID_X - gableW, gy, C, MID_X + gableW, gy, C + 3, sagePlaster);
      g.box(MID_X - gableW, gy, D - 3, MID_X + gableW, gy, D, sagePlaster);
      if (!isLod1) {
        g.box(MID_X - gableW - 2, gy, C - 2, MID_X - gableW, gy, C + 2, birchBark);
        g.box(MID_X + gableW, gy, C - 2, MID_X + gableW + 2, gy, C + 2, birchBark);
        g.box(MID_X - gableW - 2, gy, D - 2, MID_X - gableW, gy, D + 2, birchBark);
        g.box(MID_X + gableW, gy, D - 2, MID_X + gableW + 2, gy, D + 2, birchBark);
      }
    }
  }

  if (!isLod1) {
    // Exposed birch eave rafter tails along West & East flared eaves
    for (let rz = C - 2; rz <= D + 2; rz += 10) {
      g.box(MID_X - baseHalfW + 1, roofStartY - 2, rz, A, roofStartY - 1, rz + 1, boughWood);
      g.box(B, roofStartY - 2, rz, MID_X + baseHalfW - 1, roofStartY - 1, rz + 1, boughWood);
    }
    // Gilded filigree ridge finials at North & South gable peaks
    for (const fz of [C - 4, D + 4]) {
      g.box(MID_X - 1, roofStartY + roofPeakH + 1, fz, MID_X + 1, roofStartY + roofPeakH + 6, fz + 1, goldMat);
    }

    // 2 Grounded Leaf-Roof Dormers (West & East slopes, deeply bonded into roof shell)
    for (const [xBase, outDir] of [[A + 13, -1], [B - 13, 1]]) {
      const xLo = Math.min(xBase + outDir * 5, xBase - outDir * 16);
      const xHi = Math.max(xBase + outDir * 5, xBase - outDir * 16);
      g.box(xLo, roofStartY + 8, sc(45), xHi, roofStartY + 24, sc(57), sagePlaster);
      g.clearBox(xLo + 2, roofStartY + 11, sc(47), xHi - 2, roofStartY + 21, sc(55));
      for (let ddy = 0; ddy <= 6; ddy++) {
        g.box(xLo - 2, roofStartY + 24 + ddy, sc(44) + ddy, xHi + 2, roofStartY + 24 + ddy, sc(58) - ddy, leafLightTile);
      }
    }
  }

  // 6. Warm-Tinted Diamond-Lattice Windows (14 glassPanes, strictly clear of all portals)
  for (const wx of [sc(34), sc(84)]) {
    buildElvenLatticeWindow(g, paneRecords, { face: 'south', plane: D - 2, centerU: wx, y0: GRADE + 18, halfW: 8, height: 22, tint: 0xffe4a8, flowerBox: true }, isLod1, winBrushes);
    buildElvenLatticeWindow(g, paneRecords, { face: 'south', plane: D - 2, centerU: wx, y0: FLOOR2 + 14, halfW: 8, height: 22, tint: 0xd8f5e6, flowerBox: false }, isLod1, winBrushes);
  }
  buildElvenLatticeWindow(g, paneRecords, { face: 'south', plane: D - 2, centerU: MID_X, y0: PLATE + 10, halfW: 6, height: 14, tint: 0xffe4a8, flowerBox: false }, isLod1, winBrushes);

  for (const wx of [sc(34), sc(84)]) {
    buildElvenLatticeWindow(g, paneRecords, { face: 'north', plane: C + 2, centerU: wx, y0: GRADE + 18, halfW: 8, height: 22, tint: 0xd8f5e6, flowerBox: true }, isLod1, winBrushes);
    buildElvenLatticeWindow(g, paneRecords, { face: 'north', plane: C + 2, centerU: wx, y0: FLOOR2 + 14, halfW: 8, height: 22, tint: 0xffe4a8, flowerBox: false }, isLod1, winBrushes);
  }
  buildElvenLatticeWindow(g, paneRecords, { face: 'north', plane: C + 2, centerU: MID_X, y0: PLATE + 10, halfW: 6, height: 14, tint: 0xd8f5e6, flowerBox: false }, isLod1, winBrushes);

  for (const wz of [sc(34), sc(68)]) {
    buildElvenLatticeWindow(g, paneRecords, { face: 'west', plane: A + 2, centerU: wz, y0: GRADE + 18, halfW: 8, height: 22, tint: 0xffe4a8, flowerBox: true }, isLod1, winBrushes);
    buildElvenLatticeWindow(g, paneRecords, { face: 'west', plane: A + 2, centerU: wz, y0: FLOOR2 + 14, halfW: 8, height: 22, tint: 0xd8f5e6, flowerBox: false }, isLod1, winBrushes);
  }

  // 7. Leaf-Vein Guild & Woodland Banners (`clothParts = 6`, pin: 'top')
  clothRecords.push(
    { x: sc(46), y: sc(24), z: VERANDA_Z + 2, w: 0.65, h: 1.5, rotation: [0, 0, 0], tint: PALETTE.bedSilk },
    { x: sc(72), y: sc(24), z: VERANDA_Z + 2, w: 0.65, h: 1.5, rotation: [0, 0, 0], tint: PALETTE.bedSilk },
    { x: sc(26), y: sc(24), z: VERANDA_Z + 2, w: 0.55, h: 1.35, rotation: [0, 0, 0], tint: PALETTE.clothIvory },
    { x: sc(92), y: sc(24), z: VERANDA_Z + 2, w: 0.55, h: 1.35, rotation: [0, 0, 0], tint: PALETTE.clothIvory },
    { x: sc(46), y: sc(54), z: D + 2, w: 0.6, h: 1.4, rotation: [0, 0, 0], tint: PALETTE.leafLight },
    { x: sc(72), y: sc(54), z: D + 2, w: 0.6, h: 1.4, rotation: [0, 0, 0], tint: PALETTE.leafLight },
  );

  // 8. Interior Furnishings & Nocturnal Firefly Leaf-Lantern Glow
  if (!isLod1) {
    // 1F Woodland Tea Parlor: curved birch tea table & cushioned stools
    g.box(sc(48), GRADE + 3, sc(46), sc(60), GRADE + 11, sc(56), birchBark);
    g.box(sc(49), GRADE + 12, sc(47), sc(59), GRADE + 13, sc(55), floorTimber);
    g.box(sc(50), GRADE + 3, sc(58), sc(58), GRADE + 8, sc(61), boughWood);
    g.box(sc(50), GRADE + 3, sc(41), sc(58), GRADE + 8, sc(44), boughWood);

    // 1F Elven Tea Brazier Hearth along West wall
    g.box(sc(22), GRADE + 3, sc(45), sc(29), GRADE + 13, sc(55), silverStone);
    g.box(sc(24), GRADE + 14, sc(47), sc(27), GRADE + 16, sc(53), PALETTE.lampGold, 'emissive_lamp');
    g.box(sc(22), GRADE + 3, sc(24), sc(27), GRADE + 26, sc(36), birchBark);
    g.box(sc(23), GRADE + 11, sc(25), sc(26), GRADE + 14, sc(35), vineMat);

    // 2F Silk-Draped Canopy Bed (NW corner)
    g.box(sc(24), FLOOR2 + 1, sc(24), sc(40), FLOOR2 + 10, sc(38), boughWood);
    g.box(sc(25), FLOOR2 + 11, sc(25), sc(39), FLOOR2 + 13, sc(37), silkBedMat);
    g.box(sc(25), FLOOR2 + 11, sc(25), sc(30), FLOOR2 + 14, sc(37), silkIvoryMat);
    for (const [bx, bz] of [[sc(24), sc(24)], [sc(39), sc(24)], [sc(24), sc(37)], [sc(39), sc(37)]]) {
      g.box(bx, FLOOR2 + 1, bz, bx + 2, FLOOR2 + 29, bz + 2, birchBark);
    }
    g.box(sc(24), FLOOR2 + 29, sc(24), sc(40), FLOOR2 + 30, sc(38), silkBedMat);

    // 2F Canopy-View Birch Writing Desk & Scroll Rack (SW corner)
    g.box(sc(24), FLOOR2 + 1, sc(56), sc(33), FLOOR2 + 13, sc(68), birchBark);
    g.box(sc(25), FLOOR2 + 14, sc(58), sc(32), FLOOR2 + 15, sc(66), floorTimber);
    g.box(sc(35), FLOOR2 + 1, sc(60), sc(38), FLOOR2 + 8, sc(64), boughWood);

    // Nocturnal 1F & 2F Hanging Firefly Leaf-Lanterns (bonded to ceiling beams)
    for (const lz of [sc(38), sc(64)]) {
      g.box(MID_X, FLOOR2 - 10, lz, MID_X + 1, FLOOR2 - 2, lz + 1, goldMat);
      g.box(MID_X - 2, FLOOR2 - 13, lz - 2, MID_X + 2, FLOOR2 - 10, lz + 2, PALETTE.lampGold, 'emissive_lamp');
      g.box(A + 5, PLATE - 3, lz, B - 5, PLATE - 1, lz + 1, birchBark);
      g.box(MID_X, PLATE - 13, lz, MID_X + 1, PLATE - 3, lz + 1, goldMat);
      g.box(MID_X - 2, PLATE - 16, lz - 2, MID_X + 2, PLATE - 13, lz + 2, PALETTE.lampVerdant, 'emissive_lamp');
    }
    // 2F Balcony Firefly Leaf-Orbs seated on corner posts
    for (const lx of [sc(46), sc(72)]) {
      g.box(lx - 1, FLOOR2 + 18, VERANDA_Z - 2, lx + 1, FLOOR2 + 21, VERANDA_Z, PALETTE.lampVerdant, 'emissive_lamp');
    }
  }

  // South Veranda Warm Firefly Entry Lanterns (bonded to flanking veranda pillars, visible at all LODs)
  for (const lx of [sc(46), sc(72)]) {
    g.box(lx - 1, FLOOR2 - 11, VERANDA_Z - 5, lx + 1, FLOOR2 - 6, VERANDA_Z - 3, PALETTE.lampGold, 'emissive_lamp');
  }

  ctx.inspectGrid?.(g, 'root');

  const glassPanes = isLod1
    ? []
    : paneRecords.map((p) => ({
        position: [toLocalX(p.x), toLocalY(p.y), toLocalZ(p.z)],
        size: [p.w, p.h],
        rotation: p.rotation,
        tint: p.tint,
      }));

  const clothParts = isLod1
    ? []
    : clothRecords.map((c, idx) => ({
        position: [toLocalX(c.x), toLocalY(c.y), toLocalZ(c.z)],
        size: [c.w, c.h],
        rotation: c.rotation,
        tint: c.tint,
        pin: 'top',
        amplitude: 0.06,
        phase: +(idx * 0.6).toFixed(3),
      }));

  return finish(id, g, effectiveCtx, {
    interiorMode: 'procedural',
    interiorMeta,
    facadePlan,
    furnishingMeta,
    kineticParts,
    atomicSpec,
    glassPanes,
    clothParts,
    groundOffsetY: 0,
  });
}

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[9.125,9.75,8.75],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"hall","x":0,"z":0,"hx":3.65,"hz":3.5,"floorY":0,"ceiling":8.2875}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = args[0] === ctx ? _buildRoomKitBase(entryId, ctx) : _buildRoomKitBase(...args);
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
