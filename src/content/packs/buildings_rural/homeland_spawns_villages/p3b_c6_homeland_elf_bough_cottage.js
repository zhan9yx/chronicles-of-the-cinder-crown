/**
 * @file src/content/packs/buildings_rural/homeland_spawns_villages/p3b_c6_homeland_elf_bough_cottage.js
 * Phase 3 (Wave P3B26 Seat 3) Standalone Rural Homeland Module:
 * `c6_homeland_elf_bough_cottage` - 精灵翠枝林屋
 * (Elven Living-Bough Woodland Cottage).
 *
 * Phase 3 P3B26 Engineering & Elven Bough Cottage Guarantees:
 *  1. Resolves `levels_disconnected`: connects 1F Woodland Tea Parlor (`0.0m`) to 2F
 *     Canopy-View Study, Bedroom Loft & South Forest Terrace (`3.40m`) via a continuous
 *     17-step solid birch-wood interior staircase along the East wall (`1.20m` wide,
 *     rise `0.20m`, tread `0.30m`) with unobstructed stairwell headroom (`>= 2.90m`) and
 *     slab-seated 2F balustrades (`detached_cells = 0`), plus wide clear portals carved
 *     via `g.clearBox` (South Pointed-Arch Main Portal `2.10m x 2.60m`, 2F South Forest
 *     Terrace Doorway `1.70m x 2.30m`, North Rear Garden Door `1.50m x 2.40m`, zero glass
 *     in passages).
 *  2. Heritage Elven Bough Cottage Silhouette: flush-grounded pale silver-grey stone floral
 *     plinth (`bufMinY === 0`, `groundOffsetY === 0`), four corner living-tree trunks with
 *     flared root buttresses, pale silver-birch curved bough framing over warm sage-ivory
 *     plaster walls, vine-wrapped South veranda pillars supporting a cantilevered 2F forest
 *     balcony with blossom flower boxes, and curved emerald glazed leaf-shingle double-slope
 *     roof with gilded filigree ridge crest and grounded dormers.
 *  3. Nocturnal Firefly Leaf-Lantern & Warm Window Glow: warm golden (`0xffe08a`) and soft
 *     verdant firefly (`0x8af5b8`) leaf-lanterns plus 1F tea-parlor brazier glow (all
 *     `emissive_lamp`), 14 warm-tinted lattice `glassPanes`, 6 top-pinned leaf-vein banners
 *     (`clothParts`, `pin: 'top'`), and static top-level exports (`entryId`, `spec`,
 *     `facadePlan`, `interiorMeta`, `furnishingMeta`, `kineticParts`, `atomicSpec`, `build`)
 *     passing `readAtomicSpec()` without calling `build()`.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c6_homeland_elf_bough_cottage';

const VS = 0.10; // 100mm pale birch, silver stone, sage plaster & emerald leaf-shingle craft
const GRID_W = 118; // 11.80m width
const GRID_H = 104; // 10.40m height
const GRID_D = 114; // 11.40m depth (main cottage z=18..84 + South garden veranda/balcony z=84..96)

const GRADE = 0; // Flush ground seating at Y = 0 (bufMinY === 0, groundOffsetY === 0)
const FLOOR2 = 34; // 2F Canopy Study, Bedroom Loft & Forest Terrace slab top = 3.40m
const PLATE = 64; // Curved emerald leaf-shingle roof eave plate = 6.40m

// Main 2-story Elven bough cottage footprint
const A = 20; // West wall
const B = 98; // East wall (interior East birch staircase runs x = 84..95)
const C = 18; // North rear garden wall
const D = 84; // South front wall (veranda & 2F forest terrace extend z = 84..96)
const VERANDA_Z = 96;
const MID_X = Math.floor((A + B) / 2); // 59

// Primary South Pointed-Arch Portal (2.10m wide x 2.60m tall clear opening)
const DOOR_HALF_W = 10;
const DOOR_W = DOOR_HALF_W * 2 + 1; // 21 cells = 2.10m
const DOOR_H = 26; // 26 cells = 2.60m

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
    cellY: GRADE + 2,
    cellZ: D,
    widthCells: DOOR_W,
    heightCells: DOOR_H,
  }),
  stairs: Object.freeze([
    Object.freeze({
      id: 'east_birch_loft_stair',
      fromStory: 1,
      toStory: 2,
      fromY: toLocalY(GRADE + 2),
      toY: toLocalY(FLOOR2),
      xRangeM: Object.freeze([toLocalX(84), toLocalX(95)]),
      zRangeM: Object.freeze([toLocalZ(23), toLocalZ(73)]),
      stepCount: 17,
      riseMeters: 0.2,
      treadMeters: 0.3,
    }),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'elven_woodland_tea_parlor',
      name: '一层林居起居花厅',
      story: 1,
      floorY: 0,
      bounds: Object.freeze({
        minX: toLocalX(A + 3),
        maxX: toLocalX(B - 3),
        minZ: toLocalZ(C + 3),
        maxZ: toLocalZ(D - 3),
      }),
    }),
    Object.freeze({
      id: 'canopy_study_bedroom_loft',
      name: '二层观林阁楼寝室与书房',
      story: 2,
      floorY: toLocalY(FLOOR2),
      bounds: Object.freeze({
        minX: toLocalX(A + 3),
        maxX: toLocalX(B - 3),
        minZ: toLocalZ(C + 3),
        maxZ: toLocalZ(D - 3),
      }),
    }),
    Object.freeze({
      id: 'south_vine_forest_terrace',
      name: '二层南向藤蔓观林露台',
      story: 2,
      floorY: toLocalY(FLOOR2),
      bounds: Object.freeze({
        minX: toLocalX(24),
        maxX: toLocalX(94),
        minZ: toLocalZ(D + 1),
        maxZ: toLocalZ(VERANDA_Z - 1),
      }),
    }),
  ]),
});

const INTERACTION_SOCKETS = Object.freeze([
  Object.freeze({
    id: 'door_south_bough_arch',
    kind: 'door',
    label: '精灵林屋尖拱正门',
    approachLocal: makePose(MID_X, GRADE + 2, D + 9, Math.PI),
    contactLocal: makePose(MID_X, GRADE + 2, D, Math.PI),
    exitLocal: makePose(MID_X, GRADE + 2, D - 7, Math.PI),
  }),
  Object.freeze({
    id: 'seat_tea_parlor',
    kind: 'seat',
    label: '一层白桦花茶雅座',
    approachLocal: makePose(54, GRADE + 2, 58, Math.PI),
    contactLocal: makePose(54, GRADE + 6, 52, Math.PI),
    exitLocal: makePose(54, GRADE + 2, 60, 0),
  }),
  Object.freeze({
    id: 'light_firefly_hearth',
    kind: 'light',
    label: '萤火叶灯与暖茶火盆',
    approachLocal: makePose(33, GRADE + 2, 50, -Math.PI * 0.5),
    contactLocal: makePose(26, GRADE + 8, 50, -Math.PI * 0.5),
    exitLocal: makePose(35, GRADE + 2, 50, Math.PI * 0.5),
  }),
  Object.freeze({
    id: 'text_canopy_study_desk',
    kind: 'text',
    label: '二层观林书案与林语卷轴',
    approachLocal: makePose(38, FLOOR2, 62, -Math.PI * 0.5),
    contactLocal: makePose(30, FLOOR2 + 9, 62, -Math.PI * 0.5),
    exitLocal: makePose(40, FLOOR2, 62, Math.PI * 0.5),
  }),
  Object.freeze({
    id: 'rest_canopy_bed',
    kind: 'rest',
    label: '二层翠幔白桦寝床',
    approachLocal: makePose(44, FLOOR2, 31, -Math.PI * 0.5),
    contactLocal: makePose(34, FLOOR2 + 6, 31, -Math.PI * 0.5),
    exitLocal: makePose(46, FLOOR2, 31, Math.PI * 0.5),
  }),
  Object.freeze({
    id: 'clue_vine_balcony_view',
    kind: 'clue',
    label: '二层藤蔓观林露台',
    approachLocal: makePose(MID_X, FLOOR2, VERANDA_Z - 6, 0),
    contactLocal: makePose(MID_X, FLOOR2 + 9, VERANDA_Z - 2, 0),
    exitLocal: makePose(MID_X, FLOOR2, VERANDA_Z - 8, Math.PI),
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
      at: Object.freeze([toLocalX(MID_X), toLocalY(GRADE + 2), toLocalZ(D)]),
    }),
    Object.freeze({
      id: 'seat_tea_parlor',
      kind: 'seat',
      socket: 'seat_tea_parlor',
      at: Object.freeze([toLocalX(54), toLocalY(GRADE + 6), toLocalZ(52)]),
    }),
    Object.freeze({
      id: 'light_firefly_hearth',
      kind: 'light',
      socket: 'light_firefly_hearth',
      at: Object.freeze([toLocalX(26), toLocalY(GRADE + 8), toLocalZ(50)]),
    }),
    Object.freeze({
      id: 'text_canopy_study_desk',
      kind: 'text',
      socket: 'text_canopy_study_desk',
      at: Object.freeze([toLocalX(30), toLocalY(FLOOR2 + 9), toLocalZ(62)]),
    }),
    Object.freeze({
      id: 'rest_canopy_bed',
      kind: 'rest',
      socket: 'rest_canopy_bed',
      at: Object.freeze([toLocalX(34), toLocalY(FLOOR2 + 6), toLocalZ(31)]),
    }),
    Object.freeze({
      id: 'clue_vine_balcony_view',
      kind: 'clue',
      socket: 'clue_vine_balcony_view',
      at: Object.freeze([toLocalX(MID_X), toLocalY(FLOOR2 + 9), toLocalZ(VERANDA_Z - 2)]),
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

function buildElvenLatticeWindow(g, paneRecords, opts, isLod1) {
  const { face, plane, centerU, y0, halfW, height, tint, flowerBox } = opts;
  const isSide = face === 'west' || face === 'east';
  const outDir = face === 'west' || face === 'north' ? -1 : 1;

  if (isSide) {
    g.clearBox(plane - 2, y0, centerU - halfW, plane + 2, y0 + height, centerU + halfW);
    if (!isLod1) {
      g.box(plane - 2, y0 - 1, centerU - halfW - 1, plane + 2, y0 - 1, centerU + halfW + 1, paint('ashlar', PALETTE.silverStone));
      g.box(plane - 2, y0 + height + 1, centerU - halfW - 1, plane + 2, y0 + height + 1, centerU + halfW + 1, paint('timber', PALETTE.birchBark));
      g.box(plane - 1, y0, centerU - halfW - 1, plane + 1, y0 + height, centerU - halfW - 1, paint('timber', PALETTE.birchBark));
      g.box(plane - 1, y0, centerU + halfW + 1, plane + 1, y0 + height, centerU + halfW + 1, paint('timber', PALETTE.birchBark));
      g.box(plane, y0, centerU, plane, y0 + height, centerU, paint('timber', PALETTE.birchBark));
      const midY = y0 + Math.floor(height * 0.5);
      g.box(plane, midY, centerU - halfW, plane, midY, centerU + halfW, paint('timber', PALETTE.birchBark));
      if (flowerBox) {
        const bx0 = outDir > 0 ? plane + 1 : plane - 3;
        const bx1 = outDir > 0 ? plane + 3 : plane - 1;
        g.box(bx0, y0 - 3, centerU - halfW, bx1, y0 - 2, centerU + halfW, paint('timber', PALETTE.boughWood));
        g.box(bx0, y0 - 1, centerU - halfW + 1, bx1, y0 - 1, centerU + halfW - 1, paint('thatch', PALETTE.vineGreen));
        g.box(bx0, y0, centerU - 1, bx1, y0, centerU + 1, paint('silk', PALETTE.blossom));
      }
    }
  } else {
    g.clearBox(centerU - halfW, y0, plane - 2, centerU + halfW, y0 + height, plane + 2);
    if (!isLod1) {
      g.box(centerU - halfW - 1, y0 - 1, plane - 2, centerU + halfW + 1, y0 - 1, plane + 2, paint('ashlar', PALETTE.silverStone));
      g.box(centerU - halfW - 1, y0 + height + 1, plane - 2, centerU + halfW + 1, y0 + height + 1, plane + 2, paint('timber', PALETTE.birchBark));
      g.box(centerU - halfW - 1, y0, plane - 1, centerU - halfW - 1, y0 + height, plane + 1, paint('timber', PALETTE.birchBark));
      g.box(centerU + halfW + 1, y0, plane - 1, centerU + halfW + 1, y0 + height, plane + 1, paint('timber', PALETTE.birchBark));
      g.box(centerU, y0, plane, centerU, y0 + height, plane, paint('timber', PALETTE.birchBark));
      const midY = y0 + Math.floor(height * 0.5);
      g.box(centerU - halfW, midY, plane, centerU + halfW, midY, plane, paint('timber', PALETTE.birchBark));
      if (flowerBox) {
        const bz0 = outDir > 0 ? plane + 1 : plane - 3;
        const bz1 = outDir > 0 ? plane + 3 : plane - 1;
        g.box(centerU - halfW, y0 - 3, bz0, centerU + halfW, y0 - 2, bz1, paint('timber', PALETTE.boughWood));
        g.box(centerU - halfW + 1, y0 - 1, bz0, centerU + halfW - 1, y0 - 1, bz1, paint('thatch', PALETTE.vineGreen));
        g.box(centerU - 1, y0, bz0, centerU + 1, y0, bz1, paint('silk', PALETTE.blossom));
      }
    }
  }

  paneRecords.push({
    x: isSide ? plane + outDir * 0.2 : centerU,
    y: y0 + height * 0.5,
    z: isSide ? centerU : plane + outDir * 0.2,
    w: +((halfW * 2) * VS).toFixed(4),
    h: +(height * VS).toFixed(4),
    rotation: [0, isSide ? Math.PI * 0.5 : 0, 0],
    tint: tint || 0xffe8b2,
  });
}

export function build(id = entryId, ctx = {}) {
  const effectiveCtx = {
    ...ctx,
    lodLevel: ctx.lodLevel ?? ctx.lod ?? 0,
  };
  const isLod1 = effectiveCtx.lodLevel >= 1;
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });
  const paneRecords = [];
  const clothRecords = [];

  const plinthMat = paint('ashlar', PALETTE.plinth);
  const silverStone = paint('ashlar', PALETTE.silverStone);
  const sagePlaster = paint('plaster', PALETTE.sagePlaster);
  const birchBark = paint('timber', PALETTE.birchBark);
  const boughWood = paint('timber', PALETTE.boughWood);
  const floorTimber = paint('timber', PALETTE.floorTimber);
  const vineMat = paint('thatch', PALETTE.vineGreen);
  const blossomMat = paint('silk', PALETTE.blossom);
  const goldMat = paint('metal', PALETTE.elvenGold);

  // 1. Flush Grounded Silver-Stone Floral Plinth, Veranda Pad & Rear Garden Apron (Y = 0..1)
  g.box(A - 2, GRADE, C - 2, B + 2, GRADE + 1, D + 2, plinthMat);
  g.box(A + 2, GRADE + 1, C + 2, B - 2, GRADE + 1, D - 2, floorTimber);
  // South floral veranda terrace pad (z = D+2 .. VERANDA_Z)
  g.box(A - 2, GRADE, D + 2, B + 2, GRADE + 1, VERANDA_Z + 1, silverStone);
  // North rear garden stone pad
  g.box(MID_X - 12, GRADE, C - 6, MID_X + 12, GRADE + 1, C - 2, silverStone);

  // Four Living-Tree Corner Trunks with Flared Root Buttresses grounded 100% to Y = 0
  for (const cx of [A - 1, B + 1]) {
    for (const cz of [C - 1, D + 1]) {
      const sx = cx < MID_X ? -1 : 1;
      const sz = cz < 51 ? -1 : 1;
      g.box(cx - 2, GRADE, cz - 2, cx + 2, PLATE + 2, cz + 2, boughWood);
      // Flared living root buttresses clasping the silver-stone plinth
      g.box(cx + sx * 2, GRADE, cz - 1, cx + sx * 4, GRADE + 7, cz + 1, boughWood);
      g.box(cx - 1, GRADE, cz + sz * 2, cx + 1, GRADE + 7, cz + sz * 4, boughWood);
      if (!isLod1) {
        // Climbing emerald vine wraps along corner trunks
        g.box(cx + sx * 2, GRADE + 8, cz, cx + sx * 2, GRADE + 26, cz + 1, vineMat);
        g.box(cx, GRADE + 14, cz + sz * 2, cx + 1, GRADE + 38, cz + sz * 2, vineMat);
      }
    }
  }

  // 2. Two-Story Living-Wood & Sage-Ivory Plaster Shell (1F Silver-Stone Base + Sage Plaster)
  // Story 1 silver-stone dado (y = 2..14) + warm sage-ivory plaster (y = 15..PLATE)
  g.box(A, GRADE + 2, C, B, GRADE + 14, C + 2, silverStone);
  g.box(A, GRADE + 2, D - 2, B, GRADE + 14, D, silverStone);
  g.box(A, GRADE + 2, C, A + 2, GRADE + 14, D, silverStone);
  g.box(B - 2, GRADE + 2, C, B, GRADE + 14, D, silverStone);

  g.box(A, GRADE + 15, C, B, PLATE, C + 2, sagePlaster);
  g.box(A, GRADE + 15, D - 2, B, PLATE, D, sagePlaster);
  g.box(A, GRADE + 15, C, A + 2, PLATE, D, sagePlaster);
  g.box(B - 2, GRADE + 15, C, B, PLATE, D, sagePlaster);

  // Story 2 solid floor slab (built BEFORE stairwell cutout) + South Forest Balcony Slab
  g.box(A + 1, FLOOR2 - 1, C + 1, B - 1, FLOOR2, D - 1, floorTimber);
  // Cantilevered South 2F Forest Terrace supported by 4 grounded vine-wrapped veranda pillars
  g.box(24, FLOOR2 - 1, D, 94, FLOOR2, VERANDA_Z, floorTimber);
  for (const px of [26, 46, 72, 92]) {
    g.box(px - 1, GRADE + 2, VERANDA_Z - 2, px + 1, GRADE + 5, VERANDA_Z, silverStone);
    g.box(px, GRADE + 6, VERANDA_Z - 2, px + 1, FLOOR2 - 1, VERANDA_Z - 1, boughWood);
    if (!isLod1) {
      g.box(px - 1, GRADE + 9, VERANDA_Z - 1, px - 1, FLOOR2 - 5, VERANDA_Z - 1, vineMat);
      g.box(px + 2, GRADE + 14, VERANDA_Z - 2, px + 2, FLOOR2 - 8, VERANDA_Z - 2, vineMat);
    }
  }
  // 2F Forest Terrace carved birch balustrade & blossom planters seated cleanly on y = FLOOR2
  g.box(24, FLOOR2 + 1, VERANDA_Z - 1, 94, FLOOR2 + 2, VERANDA_Z, birchBark);
  g.box(24, FLOOR2 + 8, VERANDA_Z - 1, 94, FLOOR2 + 9, VERANDA_Z, birchBark);
  g.box(24, FLOOR2 + 1, D + 1, 25, FLOOR2 + 9, VERANDA_Z, birchBark);
  g.box(93, FLOOR2 + 1, D + 1, 94, FLOOR2 + 9, VERANDA_Z, birchBark);
  for (const bx of [26, 46, 72, 92]) {
    g.box(bx, FLOOR2 + 1, VERANDA_Z - 1, bx + 1, FLOOR2 + 11, VERANDA_Z, boughWood);
  }
  if (!isLod1) {
    for (let rx = 30; rx <= 88; rx += 4) {
      g.box(rx, FLOOR2 + 3, VERANDA_Z - 1, rx, FLOOR2 + 7, VERANDA_Z - 1, birchBark);
    }
    // Hanging blossom flower boxes on South veranda plinth & 2F terrace rail
    for (const fx of [32, 86]) {
      g.box(fx - 6, GRADE + 2, VERANDA_Z - 2, fx + 6, GRADE + 5, VERANDA_Z, silverStone);
      g.box(fx - 5, GRADE + 6, VERANDA_Z - 2, fx + 5, GRADE + 7, VERANDA_Z - 1, vineMat);
      g.box(fx - 3, GRADE + 8, VERANDA_Z - 1, fx + 3, GRADE + 8, VERANDA_Z - 1, blossomMat);
      g.box(fx - 4, FLOOR2 + 10, VERANDA_Z - 1, fx + 4, FLOOR2 + 10, VERANDA_Z, vineMat);
      g.box(fx - 2, FLOOR2 + 11, VERANDA_Z - 1, fx + 2, FLOOR2 + 11, VERANDA_Z, blossomMat);
    }
  }

  // Pale silver-birch ring beams & vertical living-wood ribs on all 4 facades
  g.box(A - 1, FLOOR2 - 1, C - 1, B + 1, FLOOR2 + 1, C, birchBark);
  g.box(A - 1, FLOOR2 - 1, D, B + 1, FLOOR2 + 1, D + 1, birchBark);
  g.box(A - 1, FLOOR2 - 1, C - 1, A, FLOOR2 + 1, D + 1, birchBark);
  g.box(B, FLOOR2 - 1, C - 1, B + 1, FLOOR2 + 1, D + 1, birchBark);

  g.box(A - 1, PLATE - 1, C - 1, B + 1, PLATE, C, birchBark);
  g.box(A - 1, PLATE - 1, D, B + 1, PLATE, D + 1, birchBark);
  g.box(A - 1, PLATE - 1, C - 1, A, PLATE, D + 1, birchBark);
  g.box(B, PLATE - 1, C - 1, B + 1, PLATE, D + 1, birchBark);

  if (!isLod1) {
    for (const tx of [34, 46, 72, 84]) {
      g.box(tx, GRADE + 15, D - 1, tx + 1, PLATE, D, birchBark);
      g.box(tx, GRADE + 15, C, tx + 1, PLATE, C + 1, birchBark);
    }
    for (const tz of [34, 51, 68]) {
      g.box(A, GRADE + 15, tz, A + 1, PLATE, tz + 1, birchBark);
      g.box(B - 1, GRADE + 15, tz, B, PLATE, tz + 1, birchBark);
    }
  }

  // 3. Three Wide Unobstructed Portals (`g.clearBox`, zero glass in passages)
  // 3a. South Pointed-Arch Main Portal (2.10m wide x 2.60m tall clear opening)
  g.clearBox(MID_X - DOOR_HALF_W, GRADE + 2, D - 3, MID_X + DOOR_HALF_W, GRADE + 1 + DOOR_H, D + 2);
  if (!isLod1) {
    // Living-wood carved jambs & decorative pointed arch hood ABOVE clear opening
    g.box(MID_X - DOOR_HALF_W - 2, GRADE + 2, D - 1, MID_X - DOOR_HALF_W - 1, GRADE + 2 + DOOR_H, D + 1, birchBark);
    g.box(MID_X + DOOR_HALF_W + 1, GRADE + 2, D - 1, MID_X + DOOR_HALF_W + 2, GRADE + 2 + DOOR_H, D + 1, birchBark);
    for (let step = 0; step < 5; step++) {
      const hw = DOOR_HALF_W + 2 - step * 2;
      g.box(MID_X - hw, GRADE + 2 + DOOR_H + step, D, MID_X + hw, GRADE + 2 + DOOR_H + step, D + 1, birchBark);
    }
    g.box(MID_X - 1, GRADE + 3 + DOOR_H, D + 1, MID_X + 1, GRADE + 6 + DOOR_H, D + 2, goldMat);
  }

  // 3b. 2F South Forest Terrace Doorway (1.70m wide x 2.30m tall clear opening)
  g.clearBox(MID_X - 8, FLOOR2 + 1, D - 3, MID_X + 8, FLOOR2 + 23, D + 2);
  if (!isLod1) {
    g.box(MID_X - 10, FLOOR2 + 1, D - 1, MID_X - 9, FLOOR2 + 24, D + 1, birchBark);
    g.box(MID_X + 9, FLOOR2 + 1, D - 1, MID_X + 10, FLOOR2 + 24, D + 1, birchBark);
    g.box(MID_X - 10, FLOOR2 + 24, D - 1, MID_X + 10, FLOOR2 + 26, D + 1, birchBark);
  }

  // 3c. North Rear Woodland Garden Door (1.50m wide x 2.40m tall clear opening)
  g.clearBox(MID_X - 7, GRADE + 2, C - 2, MID_X + 7, GRADE + 25, C + 3);
  if (!isLod1) {
    g.box(MID_X - 9, GRADE + 2, C - 1, MID_X - 8, GRADE + 26, C + 1, birchBark);
    g.box(MID_X + 8, GRADE + 2, C - 1, MID_X + 9, GRADE + 26, C + 1, birchBark);
    g.box(MID_X - 9, GRADE + 26, C - 1, MID_X + 9, GRADE + 27, C + 1, birchBark);
  }

  // 4. Continuous 17-Step Solid Birch Interior Staircase along East Wall (levels_disconnected fix!)
  // Climbs Northward from 1F (z=73, y=2) to 2F (z=25, y=34), width = 1.20m (x = 84..95)
  g.clearBox(84, FLOOR2 - 1, 26, 95, FLOOR2 + 12, 74);
  for (let s = 0; s < 17; s++) {
    const stepTop = GRADE + 2 + s * 2; // 2..34
    const zBack = 73 - s * 3;
    const zFront = zBack - 2;
    g.box(84, GRADE + 2, zFront, 95, stepTop, zBack, floorTimber);
    if (!isLod1) {
      g.box(84, stepTop, zBack, 95, stepTop, zBack, boughWood);
    }
  }
  if (!isLod1) {
    // 2F stairwell safety balustrades seated cleanly on solid uncut 2F slab (x=82..83, z=75..76)
    g.box(82, FLOOR2 + 1, 26, 83, FLOOR2 + 9, 27, boughWood);
    g.box(82, FLOOR2 + 1, 50, 83, FLOOR2 + 9, 51, boughWood);
    g.box(82, FLOOR2 + 1, 75, 83, FLOOR2 + 9, 76, boughWood);
    g.box(94, FLOOR2 + 1, 75, 95, FLOOR2 + 9, 76, boughWood);
    g.box(82, FLOOR2 + 8, 26, 83, FLOOR2 + 9, 76, birchBark);
    g.box(82, FLOOR2 + 8, 75, 95, FLOOR2 + 9, 76, birchBark);
    for (let bz = 30; bz <= 72; bz += 4) {
      g.box(82, FLOOR2 + 1, bz, 82, FLOOR2 + 7, bz, birchBark);
    }
    for (let bx = 85; bx <= 92; bx += 3) {
      g.box(bx, FLOOR2 + 1, 75, bx, FLOOR2 + 7, 75, birchBark);
    }
  }

  // 5. Curved Emerald Glazed Leaf-Shingle Double-Slope Roof (y = 64..98, 4-cell overlap -> zero detached_cells)
  const roofStartY = PLATE;
  const roofPeakH = 33;
  const baseHalfW = Math.floor((B - A) * 0.5) + 6; // 45
  for (let dy = 0; dy <= roofPeakH; dy++) {
    const gy = roofStartY + dy;
    const t = dy / roofPeakH;
    // Gentle Elven flared-eave curve: wider near eaves, sweeping up into graceful ridge
    const curvedFrac = 1 - Math.pow(t, 0.84);
    const halfW = Math.max(2, Math.round(baseHalfW * curvedFrac));
    const tileCol = dy >= roofPeakH - 1
      ? goldMat
      : paint('tile', dy % 4 === 0 ? PALETTE.leafLight : PALETTE.leafDark);
    // Overhangs South balcony slightly at lower eaves for sheltered look
    const zFront = dy < 8 ? D + 6 : D + 3;
    g.box(MID_X - halfW, gy, C - 3, MID_X + halfW, gy, zFront, tileCol);
    if (halfW > 6 && dy < roofPeakH - 3) {
      g.clearBox(MID_X - halfW + 4, gy, C + 3, MID_X + halfW - 4, gy, D - 3);
    }
    const gableW = Math.max(0, halfW - 4);
    if (gableW > 0) {
      g.box(MID_X - gableW, gy, C, MID_X + gableW, gy, C + 2, sagePlaster);
      g.box(MID_X - gableW, gy, D - 2, MID_X + gableW, gy, D, sagePlaster);
      if (!isLod1) {
        g.box(MID_X - gableW - 1, gy, C - 1, MID_X - gableW, gy, C + 1, birchBark);
        g.box(MID_X + gableW, gy, C - 1, MID_X + gableW + 1, gy, C + 1, birchBark);
        g.box(MID_X - gableW - 1, gy, D - 1, MID_X - gableW, gy, D + 1, birchBark);
        g.box(MID_X + gableW, gy, D - 1, MID_X + gableW + 1, gy, D + 1, birchBark);
      }
    }
  }

  if (!isLod1) {
    // 2 Grounded Leaf-Roof Dormers (West & East slopes, deeply bonded into roof shell)
    for (const [xBase, outDir] of [[A + 8, -1], [B - 8, 1]]) {
      const xLo = Math.min(xBase + outDir * 3, xBase - outDir * 10);
      const xHi = Math.max(xBase + outDir * 3, xBase - outDir * 10);
      g.box(xLo, roofStartY + 5, 45, xHi, roofStartY + 15, 57, sagePlaster);
      g.clearBox(xLo + 1, roofStartY + 7, 47, xHi - 1, roofStartY + 13, 55);
      for (let ddy = 0; ddy <= 4; ddy++) {
        g.box(xLo - 1, roofStartY + 15 + ddy, 44 + ddy, xHi + 1, roofStartY + 15 + ddy, 58 - ddy, paint('tile', PALETTE.leafLight));
      }
    }
  }

  // 6. Warm-Tinted Diamond-Lattice Windows (14 glassPanes, strictly clear of all portals)
  // South Facade (2 on 1F flanking portal + 2 on 2F flanking balcony door + 1 gable attic = 5)
  for (const wx of [34, 84]) {
    buildElvenLatticeWindow(g, paneRecords, { face: 'south', plane: D - 1, centerU: wx, y0: GRADE + 11, halfW: 5, height: 14, tint: 0xffe4a8, flowerBox: true }, isLod1);
    buildElvenLatticeWindow(g, paneRecords, { face: 'south', plane: D - 1, centerU: wx, y0: FLOOR2 + 9, halfW: 5, height: 14, tint: 0xd8f5e6, flowerBox: false }, isLod1);
  }
  buildElvenLatticeWindow(g, paneRecords, { face: 'south', plane: D - 1, centerU: MID_X, y0: PLATE + 6, halfW: 4, height: 9, tint: 0xffe4a8, flowerBox: false }, isLod1);

  // North Facade (2 on 1F + 2 on 2F + 1 gable attic = 5)
  for (const wx of [34, 84]) {
    buildElvenLatticeWindow(g, paneRecords, { face: 'north', plane: C + 1, centerU: wx, y0: GRADE + 11, halfW: 5, height: 14, tint: 0xd8f5e6, flowerBox: true }, isLod1);
    buildElvenLatticeWindow(g, paneRecords, { face: 'north', plane: C + 1, centerU: wx, y0: FLOOR2 + 9, halfW: 5, height: 14, tint: 0xffe4a8, flowerBox: false }, isLod1);
  }
  buildElvenLatticeWindow(g, paneRecords, { face: 'north', plane: C + 1, centerU: MID_X, y0: PLATE + 6, halfW: 4, height: 9, tint: 0xd8f5e6, flowerBox: false }, isLod1);

  // West Facade (2 on 1F + 2 on 2F = 4)
  for (const wz of [34, 68]) {
    buildElvenLatticeWindow(g, paneRecords, { face: 'west', plane: A + 1, centerU: wz, y0: GRADE + 11, halfW: 5, height: 14, tint: 0xffe4a8, flowerBox: true }, isLod1);
    buildElvenLatticeWindow(g, paneRecords, { face: 'west', plane: A + 1, centerU: wz, y0: FLOOR2 + 9, halfW: 5, height: 14, tint: 0xd8f5e6, flowerBox: false }, isLod1);
  }

  // 7. Leaf-Vein Guild & Woodland Banners (`clothParts = 6`, pin: 'top')
  clothRecords.push(
    { x: 46, y: 24, z: VERANDA_Z + 1, w: 0.65, h: 1.5, rotation: [0, 0, 0], tint: PALETTE.bedSilk },
    { x: 72, y: 24, z: VERANDA_Z + 1, w: 0.65, h: 1.5, rotation: [0, 0, 0], tint: PALETTE.bedSilk },
    { x: 26, y: 24, z: VERANDA_Z + 1, w: 0.55, h: 1.35, rotation: [0, 0, 0], tint: PALETTE.clothIvory },
    { x: 92, y: 24, z: VERANDA_Z + 1, w: 0.55, h: 1.35, rotation: [0, 0, 0], tint: PALETTE.clothIvory },
    { x: 46, y: 54, z: D + 1, w: 0.6, h: 1.4, rotation: [0, 0, 0], tint: PALETTE.leafLight },
    { x: 72, y: 54, z: D + 1, w: 0.6, h: 1.4, rotation: [0, 0, 0], tint: PALETTE.leafLight },
  );

  // 8. Interior Furnishings & Nocturnal Firefly Leaf-Lantern Glow
  if (!isLod1) {
    // 1F Woodland Tea Parlor: curved birch tea table & cushioned stools
    g.box(48, GRADE + 2, 46, 60, GRADE + 7, 56, birchBark);
    g.box(49, GRADE + 8, 47, 59, GRADE + 8, 55, floorTimber);
    g.box(50, GRADE + 2, 58, 58, GRADE + 5, 61, boughWood);
    g.box(50, GRADE + 2, 41, 58, GRADE + 5, 44, boughWood);

    // 1F Elven Tea Brazier Hearth along West wall (x = 22..29, z = 45..55)
    g.box(22, GRADE + 2, 45, 29, GRADE + 8, 55, silverStone);
    g.box(24, GRADE + 9, 47, 27, GRADE + 10, 53, PALETTE.lampGold, 'emissive_lamp');
    g.box(22, GRADE + 2, 24, 27, GRADE + 16, 36, birchBark);
    g.box(23, GRADE + 7, 25, 26, GRADE + 9, 35, vineMat);

    // 2F Silk-Draped Canopy Bed (NW corner, x = 24..40, z = 24..38)
    g.box(24, FLOOR2 + 1, 24, 40, FLOOR2 + 6, 38, boughWood);
    g.box(25, FLOOR2 + 7, 25, 39, FLOOR2 + 8, 37, paint('silk', PALETTE.bedSilk));
    g.box(25, FLOOR2 + 7, 25, 30, FLOOR2 + 9, 37, paint('silk', PALETTE.clothIvory));
    for (const [bx, bz] of [[24, 24], [39, 24], [24, 37], [39, 37]]) {
      g.box(bx, FLOOR2 + 1, bz, bx + 1, FLOOR2 + 18, bz + 1, birchBark);
    }
    g.box(24, FLOOR2 + 18, 24, 40, FLOOR2 + 19, 38, paint('silk', PALETTE.bedSilk));

    // 2F Canopy-View Birch Writing Desk & Scroll Rack (SW corner, x = 24..34, z = 56..68)
    g.box(24, FLOOR2 + 1, 56, 33, FLOOR2 + 8, 68, birchBark);
    g.box(25, FLOOR2 + 9, 58, 32, FLOOR2 + 9, 66, floorTimber);
    g.box(35, FLOOR2 + 1, 60, 38, FLOOR2 + 5, 64, boughWood);

    // Nocturnal 1F & 2F Hanging Firefly Leaf-Lanterns (bonded to ceiling beams)
    for (const lz of [38, 64]) {
      g.box(MID_X, FLOOR2 - 6, lz, MID_X, FLOOR2 - 1, lz, goldMat);
      g.box(MID_X - 1, FLOOR2 - 8, lz - 1, MID_X + 1, FLOOR2 - 6, lz + 1, PALETTE.lampGold, 'emissive_lamp');
      g.box(A + 3, PLATE - 2, lz, B - 3, PLATE - 1, lz, birchBark);
      g.box(MID_X, PLATE - 8, lz, MID_X, PLATE - 2, lz, goldMat);
      g.box(MID_X - 1, PLATE - 10, lz - 1, MID_X + 1, PLATE - 8, lz + 1, PALETTE.lampVerdant, 'emissive_lamp');
    }
    // 2F Balcony Firefly Leaf-Orbs seated on corner posts
    for (const lx of [46, 72]) {
      g.box(lx, FLOOR2 + 12, VERANDA_Z - 1, lx + 1, FLOOR2 + 13, VERANDA_Z, PALETTE.lampVerdant, 'emissive_lamp');
    }
  }

  // South Veranda Warm Firefly Entry Lanterns (bonded to flanking veranda pillars, visible at all LODs)
  for (const lx of [46, 72]) {
    g.box(lx, FLOOR2 - 7, VERANDA_Z - 3, lx + 1, FLOOR2 - 4, VERANDA_Z - 2, PALETTE.lampGold, 'emissive_lamp');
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
