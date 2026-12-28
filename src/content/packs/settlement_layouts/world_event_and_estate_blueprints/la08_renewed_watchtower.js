/**
 * @file src/content/packs/settlement_layouts/world_event_and_estate_blueprints/la08_renewed_watchtower.js
 * Skill 15 Mastercraft standalone building module for LA08 World Event and Estate Blueprints:
 * `c9_blp_renewed_stone_watchtower` (新石修缮哨塔 / Renewed Stone Watchtower).
 *
 * Post-war reconstructed border watchtower architecture:
 * - Solid grounded battered dark-slate stone plinth (y = 0..12) with stepped corner
 *   buttresses, stone entry steps, flanking garrison braziers, and drainage culvert.
 * - Weathered dark-grey battle-scarred masonry tower shaft (y = 12..152) heavily patched
 *   with freshly dressed pale limestone/ashlar repair courses, forged iron cramp ties,
 *   continuous stone stringcourses, recessed splayed arrow-slits, projecting machicolation
 *   corbels, and asymmetric face features (front arched portal and hoist beam, rear hollow
 *   chimney stack, west diagonal breach repair, east cantilevered watch-oriel).
 * - Crenellated battlement deck (y = 153..170) topped by a fresh golden-oak belfry lookout
 *   pavilion (y = 154..227) housing a cast bronze alarm bell and Morning Star truce banners
 *   (`clothParts`).
 * - Walkable 4-level interior (1F guardroom, 2F armory gallery, 3F watch quarters, 4F
 *   battlement deck and oak belfry) linked by interior timber staircases and landings.
 */

import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c9_blp_renewed_stone_watchtower';

const VOXEL_SIZE = 1 / 16; // 0.0625m
const DIM_X = 144; // occupied X = 142 voxels -> 8.875m
const DIM_Y = 232; // occupied Y = 228 voxels -> 14.25m
const DIM_Z = 140; // occupied Z = 136 voxels -> 8.50m

export const facadePlan = Object.freeze({
  a: 20,
  b: 122,
  c: 18,
  d: 114,
  grade: 12,
  plate: 152,
});

const FLOOR1_Y = facadePlan.grade; // 12 -> 0.75m
const FLOOR2_Y = 59; // 3.6875m (slab 57..59, clear 1F = 13..56 = 2.75m)
const FLOOR3_Y = 106; // 6.625m (slab 104..106, clear 2F = 60..103 = 2.75m)
const FLOOR4_Y = 153; // 9.5625m (slab 151..153, clear 3F = 107..150 = 2.75m)
const BELFRY_EAVE_Y = 198; // 12.375m (clear 4F belfry = 154..197 = 2.75m)

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([
    r3((FLOOR2_Y - 2 - FLOOR1_Y) * VOXEL_SIZE),
    r3((FLOOR3_Y - 2 - FLOOR2_Y) * VOXEL_SIZE),
    r3((FLOOR4_Y - 2 - FLOOR3_Y) * VOXEL_SIZE),
    r3((BELFRY_EAVE_Y - FLOOR4_Y) * VOXEL_SIZE),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'ground_guardroom',
      name: '一楼戍卫厅与门廊',
      floor: 1,
      floorYMeters: r3(FLOOR1_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 27, x1: 115, y0: 13, y1: 56, z0: 25, z1: 107 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'second_armory_gallery',
      name: '二楼箭垛武备层',
      floor: 2,
      floorYMeters: r3(FLOOR2_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 27, x1: 115, y0: 60, y1: 103, z0: 25, z1: 107 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'third_watch_quarters',
      name: '三楼值守营房',
      floor: 3,
      floorYMeters: r3(FLOOR3_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 27, x1: 115, y0: 107, y1: 150, z0: 25, z1: 107 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'fourth_battlement_belfry',
      name: '顶层垛口平台与橡木警钟望楼',
      floor: 4,
      floorYMeters: r3(FLOOR4_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 20, x1: 122, y0: 154, y1: 197, z0: 18, z1: 114 }),
      walkable: true,
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'stair_f1_to_f2_east',
      fromFloor: 1,
      toFloor: 2,
      boundsVoxels: Object.freeze({ x0: 96, x1: 114, y0: FLOOR1_Y, y1: FLOOR2_Y, z0: 34, z1: 84 }),
      direction: 'north',
    }),
    Object.freeze({
      id: 'stair_f2_to_f3_west',
      fromFloor: 2,
      toFloor: 3,
      boundsVoxels: Object.freeze({ x0: 28, x1: 46, y0: FLOOR2_Y, y1: FLOOR3_Y, z0: 36, z1: 86 }),
      direction: 'south',
    }),
    Object.freeze({
      id: 'stair_f3_to_f4_east',
      fromFloor: 3,
      toFloor: 4,
      boundsVoxels: Object.freeze({ x0: 96, x1: 114, y0: FLOOR3_Y, y1: FLOOR4_Y, z0: 36, z1: 86 }),
      direction: 'north',
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'main_south_portal',
      face: 'front',
      floor: 1,
      clearWidthMeters: r3(30 * VOXEL_SIZE),
      clearHeightMeters: r3(45 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 56, x1: 85, y0: 13, y1: 57, z0: 107, z1: 120 }),
    }),
    Object.freeze({
      id: 'belfry_south_archway',
      face: 'front',
      floor: 4,
      clearWidthMeters: r3(24 * VOXEL_SIZE),
      clearHeightMeters: r3(32 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 59, x1: 82, y0: 154, y1: 185, z0: 94, z1: 100 }),
    }),
  ]),
  flueChannels: Object.freeze([
    Object.freeze({
      id: 'north_guard_hearth_flue',
      hearthBoundsVoxels: Object.freeze({ x0: 34, x1: 52, y0: 13, y1: 36, z0: 18, z1: 30 }),
      boundsVoxels: Object.freeze({ x0: 41, x1: 45, y0: 18, y1: 162, z0: 14, z1: 18 }),
      hollow: true,
      hearthFloors: Object.freeze([0]),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '新石修缮哨塔',
  nameZh: '新石修缮哨塔',
  nameEn: 'Renewed Stone Watchtower',
  lore: '旧灰战损塔身嵌满新凿浅白补砌方石，顶层新架橡木望楼与铜制警钟，垛口插上象征停战的晨星旗。',
  category: 'building',
  archetype: 'ArchitecturalMassingAndDecayBase',
  baseClass: 'ArchitecturalMassingAndDecayBase',
  polityId: 'marches_ironthorn',
  stories: 4,
  footprintW: 8.875,
  footprintD: 8.5,
  wallHeightM: 14.25,
  roofStyle: 'timber_belfry_hip',
  massingTopology: 'corner_turret',
  signatureFeature: 'fresh_ashlar_patchwork_and_oak_belfry_bell',
  voxelSize: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
});

function measureOccupiedBounds(g) {
  let minVX = g.dimX;
  let minVY = g.dimY;
  let minVZ = g.dimZ;
  let maxVX = -1;
  let maxVY = -1;
  let maxVZ = -1;
  for (let y = 0; y < g.dimY; y += 1) {
    for (let z = 0; z < g.dimZ; z += 1) {
      for (let x = 0; x < g.dimX; x += 1) {
        if (!g.get(x, y, z)) continue;
        if (x < minVX) minVX = x;
        if (x > maxVX) maxVX = x;
        if (y < minVY) minVY = y;
        if (y > maxVY) maxVY = y;
        if (z < minVZ) minVZ = z;
        if (z > maxVZ) maxVZ = z;
      }
    }
  }
  return { minVX, minVY, minVZ, maxVX, maxVY, maxVZ };
}

function clampBox(g, x0, y0, z0, x1, y1, z1, color, mat = 1) {
  const ax = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.min(x0, x1))));
  const bx = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.max(x0, x1))));
  const ay = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.min(y0, y1))));
  const by = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.max(y0, y1))));
  const az = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.min(z0, z1))));
  const bz = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1))));
  g.box(ax, ay, az, bx, by, bz, color, mat);
}

// Coarse-quantized painter keeps rich architectural tonal variation while allowing greedy meshing
function coarsePaint(kind, base, step = 4) {
  const fn = paint(kind, base);
  return (x, y, z) =>
    fn(Math.floor(x / step) * step, Math.floor(y / step) * step, Math.floor(z / step) * step);
}

// Recessed splayed stone arrow-slit with cross-oilette, pale ashlar lintel/sill, and warm interior slit glow
function addArrowSlit(g, stamp, face, plane, uCenter, vBase, height, P, freshFrame = true) {
  const side = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const vTop = vBase + height;
  const vCross = vBase + Math.round(height * 0.58);

  // Outer stone surround (steps outward by 2 voxels for crisp facade relief)
  const trimCol = freshFrame ? P.freshAshlarFlat : P.oldStoneTrim;
  stamp(uCenter - 6, vBase - 2, -1, uCenter + 6, vBase, 3, trimCol);
  stamp(uCenter - 6, vTop, -1, uCenter + 6, vTop + 2, 3, trimCol);
  stamp(uCenter - 5, vBase, -1, uCenter - 3, vTop, 2, trimCol);
  stamp(uCenter + 3, vBase, -1, uCenter + 5, vTop, 2, trimCol);
  // Corbel feet under sill
  stamp(uCenter - 5, vBase - 4, 1, uCenter - 3, vBase - 3, 2, P.oldStoneTrim);
  stamp(uCenter + 3, vBase - 4, 1, uCenter + 5, vBase - 3, 2, P.oldStoneTrim);

  // Deeply recessed vertical slit embrasure
  const clearSlit = (u0, v0, u1, v1, dMin, dMax) => {
    const c0 = side ? [plane + sign * dMin, v0, u0] : [u0, v0, plane + sign * dMin];
    const c1 = side ? [plane + sign * dMax, v1, u1] : [u1, v1, plane + sign * dMax];
    g.clearBox(
      Math.min(c0[0], c1[0]),
      Math.min(c0[1], c1[1]),
      Math.min(c0[2], c1[2]),
      Math.max(c0[0], c1[0]),
      Math.max(c0[1], c1[1]),
      Math.max(c0[2], c1[2])
    );
  };
  // Outer splay recess
  clearSlit(uCenter - 2, vBase + 1, uCenter + 2, vTop - 1, -4, 1);
  // Narrow through-slit and cross-oilette
  clearSlit(uCenter - 1, vBase + 2, uCenter + 1, vTop - 2, -6, 1);
  clearSlit(uCenter - 3, vCross - 1, uCenter + 3, vCross + 1, -4, 1);
  // Warm subtle torchlight backing deep inside slit
  stamp(uCenter - 1, vBase + 3, -5, uCenter + 1, vTop - 3, -5, P.slitGlow, 'emissive_rune');
  // Iron crossbar
  stamp(uCenter - 2, vCross, -2, uCenter + 2, vCross, -1, P.iron, 'forged_metal');
}

// Glazed upper watch window with arched limestone surround, mullions, and warm glazing
function addWatchWindow(g, stamp, face, plane, uCenter, vBase, halfW, height, P, glassSpecs) {
  const side = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const u0 = uCenter - halfW;
  const u1 = uCenter + halfW;
  const v1 = vBase + height;

  const c0 = side ? [plane + sign * -6, vBase, u0] : [u0, vBase, plane + sign * -6];
  const c1 = side ? [plane + sign * 2, v1, u1] : [u1, v1, plane + sign * 2];
  g.clearBox(
    Math.min(c0[0], c1[0]),
    Math.min(c0[1], c1[1]),
    Math.min(c0[2], c1[2]),
    Math.max(c0[0], c1[0]),
    Math.max(c0[1], c1[1]),
    Math.max(c0[2], c1[2])
  );

  // Recessed warm interior glow & timber mullions
  stamp(u0 + 1, vBase + 1, -4, u1 - 1, v1 - 1, -4, P.windowGlow, 'emissive_rune');
  stamp(uCenter, vBase, -3, uCenter, v1, -2, P.oakDarkFlat);
  stamp(u0, vBase + Math.round(height * 0.5), -3, u1, vBase + Math.round(height * 0.5), -2, P.oakDarkFlat);

  // Fresh pale limestone jambs, projecting sill, and arched hood
  stamp(u0 - 2, vBase, -2, u0, v1, 2, P.freshAshlarFlat);
  stamp(u1, vBase, -2, u1 + 2, v1, 2, P.freshAshlarFlat);
  stamp(u0 - 4, vBase - 2, -2, u1 + 4, vBase - 1, 3, P.freshAshlarWarm);
  stamp(u0 - 3, vBase - 4, 1, u0 - 1, vBase - 3, 2, P.oldStoneTrim);
  stamp(u1 + 1, vBase - 4, 1, u1 + 3, vBase - 3, 2, P.oldStoneTrim);

  archRing(stamp, {
    center: uCenter,
    spring: v1 - 2,
    radius: Math.max(5, halfW - 1),
    thickness: 3,
    depth: 4,
    stone: P.freshAshlarFlat,
    joint: P.mortarDark,
    key: P.freshAshlarBright,
  });

  glassSpecs.push({
    face,
    plane,
    u: uCenter,
    v: vBase + height * 0.5,
    d: -2.4,
    size: [r3((halfW * 2 - 1) * VOXEL_SIZE), r3((height - 1) * VOXEL_SIZE)],
    tint: 0xffe2a4,
  });
}

// Freshly dressed pale limestone repair patch stitched over battle-scarred dark grey stone
function addFreshAshlarPatch(stamp, u0, v0, u1, v1, P, ironCramps = true) {
  let rowIdx = 0;
  for (let v = v0; v <= v1 - 3; v += 5) {
    const stagger = (rowIdx % 2) * 5;
    for (let u = u0 + stagger; u <= u1 - 4; u += 10) {
      const bu1 = Math.min(u1, u + 8);
      const bv1 = Math.min(v1, v + 3);
      // Alternate proud (d=2) and flush-proud (d=1) dressed blocks for crisp masonry relief
      const proud = ((rowIdx + Math.floor(u / 10)) % 2) === 0 ? 2 : 1;
      const col = (rowIdx + Math.floor(u / 10)) % 3 === 0 ? P.freshAshlarBright : P.freshAshlarFlat;
      stamp(u, v, 0, bu1, bv1, proud, col);
      // Clean recessed pale mortar bed joint
      if (bv1 + 1 <= v1) {
        stamp(u, bv1 + 1, 0, bu1, bv1 + 1, 0, P.freshMortar);
      }
    }
    rowIdx += 1;
  }
  // Forged iron structural tie cramps bridging old grey stone and new pale ashlar
  if (ironCramps) {
    for (let v = v0 + 3; v <= v1 - 3; v += 10) {
      stamp(u0 - 2, v, 2, u0 + 2, v + 1, 3, P.iron, 'forged_metal');
      stamp(u1 - 2, v, 2, u1 + 2, v + 1, 3, P.iron, 'forged_metal');
    }
  }
}

// Continuous weathered + patched stone stringcourse belt with dentil blocks
function addStoneStringcourse(stamp, u0, u1, y, P, freshSections = [], dentils = true) {
  stamp(u0, y, 1, u1, y + 1, 2, P.oldStoneTrim);
  stamp(u0, y + 2, 1, u1, y + 3, 3, P.oldStoneLight);
  for (const [fu0, fu1] of freshSections) {
    stamp(fu0, y, 1, fu1, y + 1, 2, P.freshAshlarWarm);
    stamp(fu0, y + 2, 1, fu1, y + 3, 4, P.freshAshlarBright);
  }
  if (dentils) {
    for (let u = u0 + 3; u <= u1 - 3; u += 6) {
      const isFresh = freshSections.some(([fu0, fu1]) => u >= fu0 && u <= fu1);
      stamp(u, y - 2, 1, u + 2, y - 1, 3, isFresh ? P.freshAshlarFlat : P.oldStoneTrim);
    }
  }
}

// Garrison iron wall brazier / torch sconce
function addWallBrazier(g, cx, y, cz, P) {
  clampBox(g, cx - 2, y, cz - 2, cx + 2, y + 2, cz + 2, P.iron, 'forged_metal');
  clampBox(g, cx - 1, y - 3, cz - 1, cx + 1, y - 1, cz + 1, P.iron, 'forged_metal');
  clampBox(g, cx - 2, y + 3, cz - 2, cx + 2, y + 4, cz + 2, P.bronze, 'forged_metal');
  clampBox(g, cx - 1, y + 4, cz - 1, cx + 1, y + 6, cz + 1, P.hearthGlow, 'emissive_rune');
}

function _buildRoomKitBase(idOrCtx = {}, maybeCtx) {
  const ctx = (typeof idOrCtx === 'string' ? maybeCtx : idOrCtx) || {};
  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, { voxelSizeMeters: VOXEL_SIZE, materialKeys: ['ashlar'] });
  const { a, b, c, d, grade, plate } = facadePlan;

  const P = {
    plinthDark: coarsePaint('ashlar', 0x454442, 4),
    plinthStone: coarsePaint('ashlar', 0x5c5a56, 4),
    oldStone: coarsePaint('ashlar', 0x676560, 4),
    oldStoneDark: coarsePaint('ashlar', 0x4f4e4b, 4),
    oldStoneChar: 0x3b3a38,
    oldStoneTrim: 0x7b7871,
    oldStoneLight: 0x8d8983,
    mortarDark: 0x3d3c39,
    freshAshlar: coarsePaint('ashlar', 0xe6dfd0, 4),
    freshAshlarBright: 0xf0eadc,
    freshAshlarFlat: 0xe3dbc9,
    freshAshlarWarm: 0xd4cab4,
    freshMortar: 0xc2b8a3,
    cobbleFloor: coarsePaint('ashlar', 0x7f7b73, 4),
    oakFresh: coarsePaint('timber', 0xa87a46, 4),
    oakFreshFlat: 0xa87a46,
    oakLight: coarsePaint('timber', 0xc4955c, 4),
    oakLightFlat: 0xc4955c,
    oakDark: coarsePaint('timber', 0x684829, 4),
    oakDarkFlat: 0x684829,
    oakPlank: coarsePaint('timber', 0x946a3c, 4),
    roofSlate: coarsePaint('tile', 0x4d5661, 4),
    roofSlateAlt: coarsePaint('tile', 0x5f6a77, 4),
    roofOakTrim: 0x7b5530,
    iron: 0x32373e,
    ironLight: 0x4b525c,
    bronze: 0xc5933d,
    bronzeDark: 0x946924,
    bronzeBright: 0xe0b254,
    verdigris: 0x568473,
    bannerBlue: 0x224b82,
    bannerCream: 0xf3ede0,
    bannerGold: 0xe0ae42,
    windowGlow: 0xffd77c,
    slitGlow: 0xffb85c,
    hearthGlow: 0xff6e2c,
    mossA: 0x4b6b41,
    mossB: 0x648352,
    ropeHemp: 0xc5aa78,
    parchment: 0xe8d9b4,
  };

  const matMap = new Map([
    [P.plinthDark, 'stone'],
    [P.plinthStone, 'stone'],
    [P.oldStone, 'stone'],
    [P.oldStoneDark, 'stone'],
    [P.oldStoneChar, 'stone'],
    [P.oldStoneTrim, 'ashlar'],
    [P.oldStoneLight, 'ashlar'],
    [P.mortarDark, 'stone'],
    [P.freshAshlar, 'ashlar'],
    [P.freshAshlarBright, 'ashlar'],
    [P.freshAshlarFlat, 'ashlar'],
    [P.freshAshlarWarm, 'ashlar'],
    [P.freshMortar, 'ashlar'],
    [P.cobbleFloor, 'stone'],
    [P.oakFresh, 'timber'],
    [P.oakFreshFlat, 'timber'],
    [P.oakLight, 'timber'],
    [P.oakLightFlat, 'timber'],
    [P.oakDark, 'timber'],
    [P.oakDarkFlat, 'timber'],
    [P.oakPlank, 'timber'],
    [P.roofSlate, 'tile'],
    [P.roofSlateAlt, 'tile'],
    [P.roofOakTrim, 'timber'],
    [P.iron, 'forged_metal'],
    [P.ironLight, 'forged_metal'],
    [P.bronze, 'brass'],
    [P.bronzeDark, 'brass'],
    [P.bronzeBright, 'brass'],
    [P.verdigris, 'brass'],
    [P.bannerBlue, 'fabric'],
    [P.bannerCream, 'fabric'],
    [P.bannerGold, 'fabric'],
    [P.windowGlow, 'emissive_rune'],
    [P.slitGlow, 'emissive_rune'],
    [P.hearthGlow, 'emissive_rune'],
    [P.mossA, 'foliage'],
    [P.mossB, 'foliage'],
    [P.ropeHemp, 'fabric'],
    [P.parchment, 'fabric'],
  ]);
  const resolveMat = (col, mat) => {
    if (typeof mat === 'string' && mat.length > 0) {
      if (mat === 'emissive_glass' || mat === 'emissive_lamp') return 'emissive_rune';
      return mat;
    }
    if (matMap.has(col)) return matMap.get(col);
    return 'ashlar';
  };
  const origBox = g.box.bind(g);
  const origSet = g.set.bind(g);
  g.box = (x0, y0, z0, x1, y1, z1, col, mat) => origBox(x0, y0, z0, x1, y1, z1, col, resolveMat(col, mat));
  g.set = (x, y, z, col, mat) => origSet(x, y, z, col, resolveMat(col, mat));

  const glassSpecs = [];
  const clothSpecs = [];

  // =========================================================================
  // 1. GROUNDED BATTERED DARK-SLATE STONE PLINTH & ENTRY STEPS (y = 0..12)
  // =========================================================================
  // Broad solid foundation skirt reaching x = 1..142 (span 142 = 8.875m), z = 2..137 (span 136 = 8.50m)
  clampBox(g, 5, 0, 6, 138, 4, 126, P.plinthDark);
  clampBox(g, 10, 4, 10, 132, 8, 122, P.plinthStone);
  clampBox(g, 15, 8, 14, 127, grade, 118, P.plinthStone);

  // Outer stepped retaining rock/plinth aprons touching exact X=1, X=142, Z=2, Z=137
  clampBox(g, 1, 0, 16, 10, 5, 116, P.plinthDark);
  clampBox(g, 4, 5, 20, 14, 9, 112, P.plinthStone);
  clampBox(g, 133, 0, 16, 142, 5, 116, P.plinthDark);
  clampBox(g, 129, 5, 20, 139, 9, 112, P.plinthStone);
  clampBox(g, 20, 0, 2, 122, 5, 12, P.plinthDark);
  clampBox(g, 24, 5, 5, 118, 9, 14, P.plinthStone);

  // Rear drainage culvert opening in north plinth
  g.clearBox(64, 1, 2, 78, 7, 13);
  clampBox(g, 63, 7, 3, 79, 9, 12, P.oldStoneTrim);
  clampBox(g, 67, 1, 4, 67, 6, 4, P.iron, 'forged_metal');
  clampBox(g, 71, 1, 4, 71, 6, 4, P.iron, 'forged_metal');
  clampBox(g, 75, 1, 4, 75, 6, 4, P.iron, 'forged_metal');

  // South grand stone entry steps (z = 115..137) with fresh pale limestone treads
  clampBox(g, 48, 0, 115, 94, 12, 124, P.plinthStone);
  clampBox(g, 50, 0, 125, 92, 9, 128, P.plinthStone);
  clampBox(g, 52, 0, 129, 90, 6, 132, P.plinthStone);
  clampBox(g, 54, 0, 133, 88, 3, 137, P.plinthDark);
  clampBox(g, 54, 12, 116, 88, 12, 124, P.freshAshlarFlat);
  clampBox(g, 54, 9, 125, 88, 9, 128, P.freshAshlarFlat);
  clampBox(g, 54, 6, 129, 88, 6, 132, P.freshAshlarFlat);
  clampBox(g, 54, 3, 133, 88, 3, 137, P.freshAshlarFlat);

  // Entry cheek walls with fresh coping and iron garrison braziers
  for (const cx of [48, 90]) {
    clampBox(g, cx, 4, 115, cx + 4, 17, 134, P.oldStone);
    clampBox(g, cx - 1, 18, 130, cx + 5, 19, 135, P.freshAshlarBright);
    addWallBrazier(g, cx + 2, 22, 132, P);
  }

  // Moss patches tucked into weathered lower plinth joints
  for (const [mx, mz] of [[12, 24], [128, 30], [16, 108], [126, 104], [32, 8], [108, 9]]) {
    clampBox(g, mx, 4, mz, mx + 5, 6, mz + 3, P.mossA);
    clampBox(g, mx + 1, 6, mz + 1, mx + 3, 7, mz + 2, P.mossB);
  }

  // =========================================================================
  // 2. WEATHERED BATTLE-SCARRED TOWER SHELL & 3 INTERIOR FLOORS (y = 12..153)
  // =========================================================================
  clampBox(g, a, grade, c, b, plate, d, P.oldStone);

  // Carve walkable interior chambers (7-voxel thick stone walls: inner x = 27..115, z = 25..107)
  g.clearBox(a + 7, FLOOR1_Y + 1, c + 7, b - 7, FLOOR2_Y - 3, d - 7);
  g.clearBox(a + 7, FLOOR2_Y + 1, c + 7, b - 7, FLOOR3_Y - 3, d - 7);
  g.clearBox(a + 7, FLOOR3_Y + 1, c + 7, b - 7, FLOOR4_Y - 3, d - 7);

  // 1F flagstone floor & 2F/3F/4F fresh oak structural timber slabs + ceiling beams
  clampBox(g, a + 7, FLOOR1_Y, c + 7, b - 7, FLOOR1_Y, d - 7, P.cobbleFloor);
  for (const fy of [FLOOR2_Y, FLOOR3_Y, FLOOR4_Y]) {
    clampBox(g, a + 7, fy - 2, c + 7, b - 7, fy, d - 7, fy === FLOOR4_Y ? P.cobbleFloor : P.oakPlank);
    for (let bx = a + 16; bx <= b - 16; bx += 18) {
      clampBox(g, bx - 1, fy - 4, c + 7, bx + 1, fy - 2, d - 7, P.oakDarkFlat);
    }
  }

  // =========================================================================
  // 3. STEPPED CORNER BUTTRESSES (4 CORNERS, 3 TAPERING TIERS)
  // =========================================================================
  const corners = [
    { x0: a - 8, x1: a + 4, z0: c - 8, z1: c + 4, sx: -1, sz: -1, freshMid: true },
    { x0: b - 4, x1: b + 8, z0: c - 8, z1: c + 4, sx: 1, sz: -1, freshMid: false },
    { x0: a - 8, x1: a + 4, z0: d - 4, z1: d + 8, sx: -1, sz: 1, freshMid: true },
    { x0: b - 4, x1: b + 8, z0: d - 4, z1: d + 8, sx: 1, sz: 1, freshMid: true },
  ];
  for (const cn of corners) {
    // Tier 1 (y = 0..58): broadest weathered battered stone buttress
    clampBox(g, cn.x0, 0, cn.z0, cn.x1, 58, cn.z1, P.oldStoneDark);
    clampBox(g, cn.x0 - 1, 57, cn.z0 - 1, cn.x1 + 1, 59, cn.z1 + 1, P.freshAshlarFlat);
    // Tier 2 (y = 59..105): stepped inward by 2 voxels, patched with pale limestone
    const t2x0 = cn.sx < 0 ? cn.x0 + 2 : cn.x0;
    const t2x1 = cn.sx > 0 ? cn.x1 - 2 : cn.x1;
    const t2z0 = cn.sz < 0 ? cn.z0 + 2 : cn.z0;
    const t2z1 = cn.sz > 0 ? cn.z1 - 2 : cn.z1;
    clampBox(g, t2x0, 59, t2z0, t2x1, 105, t2z1, cn.freshMid ? P.freshAshlar : P.oldStone);
    clampBox(g, t2x0 - 1, 104, t2z0 - 1, t2x1 + 1, 106, t2z1 + 1, P.freshAshlarBright);
    // Tier 3 (y = 106..145): stepped inward another 2 voxels
    const t3x0 = cn.sx < 0 ? t2x0 + 2 : t2x0;
    const t3x1 = cn.sx > 0 ? t2x1 - 2 : t2x1;
    const t3z0 = cn.sz < 0 ? t2z0 + 2 : t2z0;
    const t3z1 = cn.sz > 0 ? t2z1 - 2 : t2z1;
    clampBox(g, t3x0, 106, t3z0, t3x1, 145, t3z1, P.oldStone);
    // Fresh pale limestone quoins climbing the outer buttress corner
    for (let y = 16; y <= 140; y += 10) {
      const qx0 = cn.sx < 0 ? t3x0 - 1 : t3x1 - 3;
      const qx1 = cn.sx < 0 ? t3x0 + 3 : t3x1 + 1;
      const qz0 = cn.sz < 0 ? t3z0 - 1 : t3z1 - 3;
      const qz1 = cn.sz < 0 ? t3z0 + 3 : t3z1 + 1;
      clampBox(g, qx0, y, qz0, qx1, y + 4, qz1, P.freshAshlarBright);
    }
  }

  // =========================================================================
  // 4. FOUR-SIDE TRUE 3D ARCHITECTURAL RELIEF, PATCHWORK ASHLAR & OPENINGS
  // =========================================================================
  const fFront = wallFrame(g, 'front', d);
  const fRear = wallFrame(g, 'rear', c);
  const fLeft = wallFrame(g, 'left', a);
  const fRight = wallFrame(g, 'right', b);

  // Continuous horizontal stringcourses & battle-scarred pale ashlar belts on all 4 faces
  // Spacing every ~22-25 voxels keeps blankM well under 1.5m and drives high relief
  const faceDefs = [
    {
      stamp: fFront,
      u0: a + 4,
      u1: b - 4,
      freshBands: {
        s1: [[28, 50], [92, 114]],
        s2: [[30, 74]],
        s3: [[60, 112]],
      },
    },
    {
      stamp: fRear,
      u0: a + 4,
      u1: b - 4,
      freshBands: {
        s1: [[60, 114]],
        s2: [[26, 68], [94, 116]],
        s3: [[52, 102]],
      },
    },
    {
      stamp: fLeft,
      u0: c + 4,
      u1: d - 4,
      freshBands: {
        s1: [[26, 62]],
        s2: [[44, 96]],
        s3: [[64, 108]],
      },
    },
    {
      stamp: fRight,
      u0: c + 4,
      u1: d - 4,
      freshBands: {
        s1: [[66, 106]],
        s2: [[24, 58]],
        s3: [[38, 86]],
      },
    },
  ];

  for (const fd of faceDefs) {
    // Plinth cap & dado
    addStoneStringcourse(fd.stamp, fd.u0, fd.u1, grade, P, fd.freshBands.s1, false);
    // Mid-1F relief band
    fd.stamp(fd.u0, 34, 1, fd.u1, 35, 2, P.oldStoneTrim);
    // 2F floor stringcourse with dentils
    addStoneStringcourse(fd.stamp, fd.u0, fd.u1, 56, P, fd.freshBands.s2, true);
    // Mid-2F relief band
    fd.stamp(fd.u0, 81, 1, fd.u1, 82, 2, P.oldStoneTrim);
    // 3F floor stringcourse with dentils
    addStoneStringcourse(fd.stamp, fd.u0, fd.u1, 103, P, fd.freshBands.s3, true);
    // Mid-3F relief band
    fd.stamp(fd.u0, 128, 1, fd.u1, 129, 2, P.oldStoneTrim);
  }

  // --- FRONT (SOUTH) FACADE: Heavy arched portal, stepped piers, patches, arrow-slits, hoist ---
  for (const px of [34, 52, 90, 108]) {
    steppedPier(fFront, { center: px, base: grade + 3, spring: 55, half: 2, stone: P.oldStoneTrim, trim: P.freshAshlarFlat });
    steppedPier(fFront, { center: px, base: 60, spring: 102, half: 2, stone: P.oldStoneTrim, trim: P.freshAshlarFlat });
    steppedPier(fFront, { center: px, base: 107, spring: 144, half: 2, stone: P.oldStoneTrim, trim: P.freshAshlarBright });
  }
  // Battle-scarred scorch mark on lower right + large freshly patched pale ashlar chevrons
  fFront(92, 18, 0, 106, 36, 1, P.oldStoneChar);
  addFreshAshlarPatch(fFront, 26, 62, 54, 98, P, true);
  addFreshAshlarPatch(fFront, 62, 108, 112, 140, P, true);
  addFreshAshlarPatch(fFront, 92, 66, 114, 92, P, true);

  // Heavy Arched Entrance Portal (x = 56..85, y = 13..57 -> 1.875m x 2.8125m clear)
  g.clearBox(56, FLOOR1_Y + 1, d - 7, 85, 57, d + 4);
  archRing(fFront, {
    center: 71,
    spring: 42,
    radius: 15,
    thickness: 4,
    depth: 5,
    stone: P.freshAshlarFlat,
    joint: P.mortarDark,
    key: P.freshAshlarBright,
  });
  // Portal jamb piers & forged iron portcullis teeth under the arch crown
  fFront(53, FLOOR1_Y + 1, -2, 55, 54, 3, P.freshAshlarFlat);
  fFront(86, FLOOR1_Y + 1, -2, 88, 54, 3, P.freshAshlarFlat);
  for (let tx = 60; tx <= 82; tx += 4) {
    clampBox(g, tx, 52, d - 1, tx, 56, d, P.iron, 'forged_metal');
  }
  // Open heavy oak-and-iron double door leaves folded back inside the entry passage
  clampBox(g, 56, FLOOR1_Y + 1, d - 16, 58, 44, d - 7, P.oakDark);
  clampBox(g, 83, FLOOR1_Y + 1, d - 16, 85, 44, d - 7, P.oakDark);
  clampBox(g, 56, 22, d - 15, 58, 23, d - 8, P.iron, 'forged_metal');
  clampBox(g, 83, 22, d - 15, 85, 23, d - 8, P.iron, 'forged_metal');

  // Front 1F flanking slits, 2F arrow-slits & central watch window, 3F watch windows
  addArrowSlit(g, fFront, 'front', d, 42, 22, 24, P, true);
  addArrowSlit(g, fFront, 'front', d, 100, 22, 24, P, false);
  addArrowSlit(g, fFront, 'front', d, 42, 68, 26, P, true);
  addWatchWindow(g, fFront, 'front', d, 71, 68, 7, 22, P, glassSpecs);
  addArrowSlit(g, fFront, 'front', d, 100, 68, 26, P, true);
  addWatchWindow(g, fFront, 'front', d, 43, 114, 6, 20, P, glassSpecs);
  addWatchWindow(g, fFront, 'front', d, 99, 114, 6, 20, P, glassSpecs);
  // 3F central timber supply hoist beam & pulley projecting over the front portal
  clampBox(g, 69, 134, d - 4, 73, 137, d + 14, P.oakFreshFlat);
  clampBox(g, 70, 124, d + 1, 72, 134, d + 3, P.oakDarkFlat);
  for (let s = 0; s < 9; s += 1) {
    clampBox(g, 70, 125 + s, d + 2 + s, 72, 127 + s, d + 4 + s, P.oakLightFlat);
  }
  clampBox(g, 71, 126, d + 12, 71, 134, d + 12, P.ropeHemp);
  clampBox(g, 70, 124, d + 11, 72, 126, d + 13, P.iron, 'forged_metal');

  // --- REAR (NORTH) FACADE: Projecting hollow chimney stack, asymmetric repair bands, slits ---
  for (const px of [30, 60, 88, 112]) {
    steppedPier(fRear, { center: px, base: grade + 3, spring: 55, half: 2, stone: P.oldStoneTrim, trim: P.freshAshlarFlat });
    steppedPier(fRear, { center: px, base: 60, spring: 102, half: 2, stone: P.oldStoneTrim, trim: P.freshAshlarFlat });
    steppedPier(fRear, { center: px, base: 107, spring: 144, half: 2, stone: P.oldStoneTrim, trim: P.freshAshlarBright });
  }
  addFreshAshlarPatch(fRear, 64, 16, 112, 52, P, true);
  addFreshAshlarPatch(fRear, 58, 64, 96, 100, P, true);
  addFreshAshlarPatch(fRear, 86, 110, 114, 140, P, true);
  addArrowSlit(g, fRear, 'rear', c, 74, 22, 24, P, true);
  addArrowSlit(g, fRear, 'rear', c, 100, 22, 24, P, false);
  addArrowSlit(g, fRear, 'rear', c, 74, 68, 26, P, true);
  addWatchWindow(g, fRear, 'rear', c, 100, 69, 6, 20, P, glassSpecs);
  addWatchWindow(g, fRear, 'rear', c, 74, 114, 7, 22, P, glassSpecs);
  addArrowSlit(g, fRear, 'rear', c, 100, 114, 24, P, true);

  // External masonry chimney breast on rear-west bay (x = 36..50, z = 11..19, y = 12..164)
  clampBox(g, 36, grade, 11, 50, 162, 19, P.oldStoneDark);
  // Patch chimney mid-shaft with pale ashlar courses
  clampBox(g, 36, 72, 10, 50, 96, 12, P.freshAshlar);
  clampBox(g, 34, 160, 9, 52, 162, 20, P.freshAshlarBright);
  clampBox(g, 35, 163, 10, 51, 164, 19, P.oldStoneTrim);

  // --- LEFT (WEST) FACADE: Dramatic diagonal battle-breach ashlar scar & watch windows ---
  for (const pz of [30, 54, 78, 102]) {
    steppedPier(fLeft, { center: pz, base: grade + 3, spring: 55, half: 2, stone: P.oldStoneTrim, trim: P.freshAshlarFlat });
    steppedPier(fLeft, { center: pz, base: 60, spring: 102, half: 2, stone: P.oldStoneTrim, trim: P.freshAshlarFlat });
    steppedPier(fLeft, { center: pz, base: 107, spring: 144, half: 2, stone: P.oldStoneTrim, trim: P.freshAshlarBright });
  }
  // Diagonal breach repair climbing from south-low to north-high
  addFreshAshlarPatch(fLeft, 68, 16, 106, 52, P, true);
  addFreshAshlarPatch(fLeft, 44, 62, 88, 100, P, true);
  addFreshAshlarPatch(fLeft, 24, 108, 68, 142, P, true);
  // Scorched siege impact scar next to repair
  fLeft(28, 22, 0, 48, 46, 1, P.oldStoneChar);
  addArrowSlit(g, fLeft, 'left', a, 42, 22, 24, P, false);
  addArrowSlit(g, fLeft, 'left', a, 66, 22, 24, P, true);
  addArrowSlit(g, fLeft, 'left', a, 90, 22, 24, P, true);
  addArrowSlit(g, fLeft, 'left', a, 42, 68, 26, P, false);
  addWatchWindow(g, fLeft, 'left', a, 66, 69, 6, 20, P, glassSpecs);
  addArrowSlit(g, fLeft, 'left', a, 90, 68, 26, P, true);
  addWatchWindow(g, fLeft, 'left', a, 42, 114, 6, 20, P, glassSpecs);
  addWatchWindow(g, fLeft, 'left', a, 90, 114, 6, 20, P, glassSpecs);
  addArrowSlit(g, fLeft, 'left', a, 66, 114, 24, P, true);

  // --- RIGHT (EAST) FACADE: Cantilevered corbelled watch-oriel, staggered stair slits, patches ---
  for (const pz of [30, 54, 78, 102]) {
    steppedPier(fRight, { center: pz, base: grade + 3, spring: 55, half: 2, stone: P.oldStoneTrim, trim: P.freshAshlarFlat });
    steppedPier(fRight, { center: pz, base: 60, spring: 102, half: 2, stone: P.oldStoneTrim, trim: P.freshAshlarFlat });
    steppedPier(fRight, { center: pz, base: 107, spring: 144, half: 2, stone: P.oldStoneTrim, trim: P.freshAshlarBright });
  }
  addFreshAshlarPatch(fRight, 26, 18, 64, 52, P, true);
  addFreshAshlarPatch(fRight, 76, 64, 106, 98, P, true);
  addFreshAshlarPatch(fRight, 26, 110, 62, 140, P, true);
  // Staggered arrow-slits tracking interior east staircase
  addArrowSlit(g, fRight, 'right', b, 42, 20, 22, P, true);
  addArrowSlit(g, fRight, 'right', b, 66, 30, 22, P, false);
  addArrowSlit(g, fRight, 'right', b, 90, 22, 24, P, true);
  addArrowSlit(g, fRight, 'right', b, 90, 68, 26, P, true);
  addWatchWindow(g, fRight, 'right', b, 42, 114, 6, 20, P, glassSpecs);
  addArrowSlit(g, fRight, 'right', b, 90, 114, 24, P, true);

  // Cantilevered stone-and-timber watch-oriel bay projecting on East face (y = 66..114, z = 44..72)
  for (let s = 0; s < 4; s += 1) {
    clampBox(g, b + 1, 66 + s * 3, 46 - s, b + 3 + s * 2, 68 + s * 3, 70 + s, P.freshAshlarWarm);
  }
  clampBox(g, b + 1, 78, 44, b + 11, 106, 72, P.oakFresh);
  g.clearBox(b + 1, 80, 47, b + 8, 102, 69);
  // Oriel timber corner posts, narrow lookouts & pitched slate rooflet
  for (const oz of [44, 58, 72]) {
    clampBox(g, b + 9, 78, oz - 1, b + 11, 106, oz + 1, P.oakDarkFlat);
  }
  g.clearBox(b + 9, 86, 48, b + 12, 98, 55);
  g.clearBox(b + 9, 86, 61, b + 12, 98, 68);
  clampBox(g, b + 8, 86, 48, b + 8, 98, 55, P.windowGlow, 'emissive_rune');
  clampBox(g, b + 8, 86, 61, b + 8, 98, 68, P.windowGlow, 'emissive_rune');
  for (let s = 0; s <= 10; s += 1) {
    clampBox(g, b + 1, 106 + s, 43, b + 13 - s, 107 + s, 73, P.roofSlate);
  }

  // =========================================================================
  // 5. MACHICOLATION CORBELS & CRENELLATED BATTLEMENT PARAPET (y = 144..170)
  // =========================================================================
  const pX0 = a - 6; // 14
  const pX1 = b + 6; // 128
  const pZ0 = c - 6; // 12
  const pZ1 = d + 6; // 120

  // Stepped stone machicolation corbels supporting the overhanging battlement parapet
  for (let x = pX0 + 2; x <= pX1 - 2; x += 8) {
    const fresh = (x > 64 && x < 104);
    const col = fresh ? P.freshAshlarFlat : P.oldStoneTrim;
    clampBox(g, x - 1, 144, d + 1, x + 2, 146, d + 2, col);
    clampBox(g, x - 1, 147, d + 1, x + 2, 149, d + 4, col);
    clampBox(g, x - 1, 150, d + 1, x + 2, 152, d + 6, fresh ? P.freshAshlarBright : P.oldStoneLight);

    clampBox(g, x - 1, 144, c - 2, x + 2, 146, c - 1, col);
    clampBox(g, x - 1, 147, c - 4, x + 2, 149, c - 1, col);
    clampBox(g, x - 1, 150, c - 6, x + 2, 152, c - 1, fresh ? P.freshAshlarBright : P.oldStoneLight);
  }
  for (let z = pZ0 + 2; z <= pZ1 - 2; z += 8) {
    const fresh = (z > 30 && z < 74);
    const col = fresh ? P.freshAshlarFlat : P.oldStoneTrim;
    clampBox(g, a - 2, 144, z - 1, a - 1, 146, z + 2, col);
    clampBox(g, a - 4, 147, z - 1, a - 1, 149, z + 2, col);
    clampBox(g, a - 6, 150, z - 1, a - 1, 152, z + 2, fresh ? P.freshAshlarBright : P.oldStoneLight);

    clampBox(g, b + 1, 144, z - 1, b + 2, 146, z + 2, col);
    clampBox(g, b + 1, 147, z - 1, b + 4, 149, z + 2, col);
    clampBox(g, b + 1, 150, z - 1, b + 6, 152, z + 2, fresh ? P.freshAshlarBright : P.oldStoneLight);
  }

  // Overhanging battlement deck ring & breastwork (y = 151..161)
  clampBox(g, pX0, 151, pZ0, pX1, 153, pZ1, P.oldStone);
  clampBox(g, pX0 + 4, 153, pZ0 + 4, pX1 - 4, 153, pZ1 - 4, P.cobbleFloor);
  // Breastwork perimeter wall (4 voxels thick, y = 154..161)
  clampBox(g, pX0, 154, pZ0, pX1, 161, pZ0 + 4, P.oldStone);
  clampBox(g, pX0, 154, pZ1 - 4, pX1, 161, pZ1, P.oldStone);
  clampBox(g, pX0, 154, pZ0, pX0 + 4, 161, pZ1, P.oldStone);
  clampBox(g, pX1 - 4, 154, pZ0, pX1, 161, pZ1, P.oldStone);
  // Continuous pale limestone parapet moulding
  clampBox(g, pX0 - 1, 152, pZ0 - 1, pX1 + 1, 153, pZ0, P.freshAshlarFlat);
  clampBox(g, pX0 - 1, 152, pZ1, pX1 + 1, 153, pZ1 + 1, P.freshAshlarFlat);
  clampBox(g, pX0 - 1, 152, pZ0 - 1, pX0, 153, pZ1 + 1, P.freshAshlarFlat);
  clampBox(g, pX1, 152, pZ0 - 1, pX1 + 1, 153, pZ1 + 1, P.freshAshlarFlat);

  // Crenellated merlons (y = 162..170) alternating weathered stone and freshly rebuilt pale ashlar
  const merlonX = [pX0, 32, 52, 72, 92, 112];
  for (let i = 0; i < merlonX.length; i += 1) {
    const mx0 = merlonX[i];
    const mx1 = Math.min(pX1, mx0 + 13);
    const freshSouth = i === 1 || i === 3 || i === 5;
    const freshNorth = i === 0 || i === 2 || i === 4;
    clampBox(g, mx0, 162, pZ1 - 4, mx1, 169, pZ1, freshSouth ? P.freshAshlar : P.oldStone);
    clampBox(g, mx0 - 1, 170, pZ1 - 5, mx1 + 1, 171, pZ1 + 1, P.freshAshlarBright);
    clampBox(g, mx0, 162, pZ0, mx1, 169, pZ0 + 4, freshNorth ? P.freshAshlar : P.oldStone);
    clampBox(g, mx0 - 1, 170, pZ0 - 1, mx1 + 1, 171, pZ0 + 5, P.freshAshlarBright);
  }
  const merlonZ = [26, 46, 66, 86, 104];
  for (let i = 0; i < merlonZ.length; i += 1) {
    const mz0 = merlonZ[i];
    const mz1 = Math.min(pZ1 - 5, mz0 + 12);
    const freshWest = i % 2 === 0;
    const freshEast = i % 2 === 1;
    clampBox(g, pX0, 162, mz0, pX0 + 4, 169, mz1, freshWest ? P.freshAshlar : P.oldStone);
    clampBox(g, pX0 - 1, 170, mz0 - 1, pX0 + 5, 171, mz1 + 1, P.freshAshlarBright);
    clampBox(g, pX1 - 4, 162, mz0, pX1, 169, mz1, freshEast ? P.freshAshlar : P.oldStone);
    clampBox(g, pX1 - 5, 170, mz0 - 1, pX1 + 1, 171, mz1 + 1, P.freshAshlarBright);
  }

  // Morning Star flagstaffs mounted in three corner merlons
  const flagStaffs = [
    { x: pX0 + 2, z: pZ1 - 2, topY: 196, dirX: 1, dirZ: 0 },
    { x: pX1 - 2, z: pZ1 - 2, topY: 194, dirX: 1, dirZ: 0 },
    { x: pX0 + 2, z: pZ0 + 2, topY: 192, dirX: 1, dirZ: 0 },
  ];
  for (const fs of flagStaffs) {
    clampBox(g, fs.x - 1, 170, fs.z - 1, fs.x + 1, 173, fs.z + 1, P.iron, 'forged_metal');
    clampBox(g, fs.x, 173, fs.z, fs.x, fs.topY, fs.z, P.oakFreshFlat);
    clampBox(g, fs.x - 1, fs.topY, fs.z - 1, fs.x + 1, fs.topY + 2, fs.z + 1, P.bronzeBright, 'forged_metal');
    // Morning Star truce flag flying from each corner merlon staff (`clothParts`)
    clothSpecs.push({
      pos: [fs.x + 8, fs.topY - 7, fs.z],
      size: [0.96, 0.56],
      tint: P.bannerBlue,
      pin: 'left',
      amplitude: 0.065,
    });
    clothSpecs.push({
      pos: [fs.x + 7.5, fs.topY - 7, fs.z + 0.3],
      size: [0.42, 0.24],
      tint: P.bannerGold,
      pin: 'left',
      amplitude: 0.065,
    });
  }
  // Draped Morning Star truce parapet banners hanging over front & side battlements
  clothSpecs.push(
    { pos: [44, 151, pZ1 + 2.2], size: [0.68, 1.35], tint: P.bannerBlue, pin: 'top', amplitude: 0.045 },
    { pos: [98, 151, pZ1 + 2.2], size: [0.68, 1.35], tint: P.bannerCream, pin: 'top', amplitude: 0.045 },
    { pos: [pX0 - 2.2, 151, 66], size: [0.68, 1.25], rotation: [0, -Math.PI * 0.5, 0], tint: P.bannerBlue, pin: 'top', amplitude: 0.045 },
    { pos: [pX1 + 2.2, 151, 66], size: [0.68, 1.25], rotation: [0, Math.PI * 0.5, 0], tint: P.bannerGold, pin: 'top', amplitude: 0.045 }
  );

  // =========================================================================
  // 6. FRESH OAK BELFRY / LOOKOUT PAVILION & BRONZE ALARM BELL (y = 154..227)
  // =========================================================================
  const bx0 = 38;
  const bx1 = 104;
  const bz0 = 34;
  const bz1 = 98;
  const bcx = Math.round((bx0 + bx1) * 0.5); // 71
  const bcz = Math.round((bz0 + bz1) * 0.5); // 66

  // Fresh oak sill beams anchored onto the stone battlement deck
  clampBox(g, bx0, 154, bz0, bx1, 156, bz0 + 3, P.oakDarkFlat);
  clampBox(g, bx0, 154, bz1 - 3, bx1, 156, bz1, P.oakDarkFlat);
  clampBox(g, bx0, 154, bz0, bx0 + 3, 156, bz1, P.oakDarkFlat);
  clampBox(g, bx1 - 3, 154, bz0, bx1, 156, bz1, P.oakDarkFlat);
  // Clear south entrance into oak belfry (x = 59..82)
  g.clearBox(59, 154, bz1 - 4, 82, 185, bz1 + 2);

  // 8 heavy fresh oak pavilion posts (4 corners + 4 mid-bay piers) rising to eave plate y = 198
  const belfryPosts = [
    [bx0 + 2, bz0 + 2],
    [bx1 - 2, bz0 + 2],
    [bx0 + 2, bz1 - 2],
    [bx1 - 2, bz1 - 2],
    [57, bz1 - 2],
    [84, bz1 - 2],
    [bcx, bz0 + 2],
    [bx0 + 2, bcz],
    [bx1 - 2, bcz],
  ];
  for (const [px, pz] of belfryPosts) {
    clampBox(g, px - 2, 154, pz - 2, px + 2, 158, pz + 2, P.freshAshlarFlat);
    clampBox(g, px - 1, 158, pz - 1, px + 1, BELFRY_EAVE_Y, pz + 1, P.oakFresh);
    // Forged iron post tie bands
    clampBox(g, px - 2, 159, pz - 2, px + 2, 160, pz + 2, P.iron, 'forged_metal');
    clampBox(g, px - 2, 194, pz - 2, px + 2, 195, pz + 2, P.iron, 'forged_metal');
  }

  // Half-height fresh oak clapboard waist walls & diagonal X-braces around belfry (y = 156..170)
  clampBox(g, bx0 + 1, 157, bz0 + 1, bx1 - 1, 170, bz0 + 2, P.oakLight);
  clampBox(g, bx0 + 1, 157, bz0 + 1, bx0 + 2, 170, bz1 - 1, P.oakLight);
  clampBox(g, bx1 - 2, 157, bz0 + 1, bx1 - 1, 170, bz1 - 1, P.oakLight);
  clampBox(g, bx0 + 1, 157, bz1 - 2, 57, 170, bz1 - 1, P.oakLight);
  clampBox(g, 84, 157, bz1 - 2, bx1 - 1, 170, bz1 - 1, P.oakLight);
  // Handrail caps at y = 171
  clampBox(g, bx0, 171, bz0, bx1, 172, bz0 + 3, P.oakDarkFlat);
  clampBox(g, bx0, 171, bz0, bx0 + 3, 172, bz1, P.oakDarkFlat);
  clampBox(g, bx1 - 3, 171, bz0, bx1, 172, bz1, P.oakDarkFlat);
  clampBox(g, bx0, 171, bz1 - 3, 58, 172, bz1, P.oakDarkFlat);
  clampBox(g, 83, 171, bz1 - 3, bx1, 172, bz1, P.oakDarkFlat);

  // Diagonal oak knee braces supporting the upper belfry eave beam (y = 186..196)
  for (let s = 0; s < 9; s += 1) {
    // South & North braces
    clampBox(g, bx0 + 3 + s, 187 + s, bz1 - 3, bx0 + 4 + s, 189 + s, bz1 - 1, P.oakDarkFlat);
    clampBox(g, bx1 - 4 - s, 187 + s, bz1 - 3, bx1 - 3 - s, 189 + s, bz1 - 1, P.oakDarkFlat);
    clampBox(g, bx0 + 3 + s, 187 + s, bz0 + 1, bx0 + 4 + s, 189 + s, bz0 + 3, P.oakDarkFlat);
    clampBox(g, bx1 - 4 - s, 187 + s, bz0 + 1, bx1 - 3 - s, 189 + s, bz0 + 3, P.oakDarkFlat);
    // West & East braces
    clampBox(g, bx0 + 1, 187 + s, bz0 + 3 + s, bx0 + 3, 189 + s, bz0 + 4 + s, P.oakDarkFlat);
    clampBox(g, bx0 + 1, 187 + s, bz1 - 4 - s, bx0 + 3, 189 + s, bz1 - 3 - s, P.oakDarkFlat);
    clampBox(g, bx1 - 3, 187 + s, bz0 + 3 + s, bx1 - 1, 189 + s, bz0 + 4 + s, P.oakDarkFlat);
    clampBox(g, bx1 - 3, 187 + s, bz1 - 4 - s, bx1 - 1, 189 + s, bz1 - 3 - s, P.oakDarkFlat);
  }
  // Upper eave tie beams around all 4 sides
  clampBox(g, bx0 - 2, 195, bz0 - 2, bx1 + 2, 198, bz0 + 2, P.oakDarkFlat);
  clampBox(g, bx0 - 2, 195, bz1 - 2, bx1 + 2, 198, bz1 + 2, P.oakDarkFlat);
  clampBox(g, bx0 - 2, 195, bz0 - 2, bx0 + 2, 198, bz1 + 2, P.oakDarkFlat);
  clampBox(g, bx1 - 2, 195, bz0 - 2, bx1 + 2, 198, bz1 + 2, P.oakDarkFlat);

  // --- CAST BRONZE ALARM BELL SUSPENDED IN CENTER OF OAK BELFRY (y = 172..196) ---
  // Heavy oak bell-yoke crossbeam & twin iron gudgeon hangers
  clampBox(g, bx0 + 2, 192, bcz - 2, bx1 - 2, 195, bcz + 2, P.oakDarkFlat);
  clampBox(g, bcx - 10, 189, bcz - 3, bcx + 10, 192, bcz + 3, P.oakFreshFlat);
  clampBox(g, bcx - 9, 190, bcz - 4, bcx - 7, 194, bcz + 4, P.iron, 'forged_metal');
  clampBox(g, bcx + 7, 190, bcz - 4, bcx + 9, 194, bcz + 4, P.iron, 'forged_metal');
  // Sculpted flared bronze bell body (crown at y=188, waist at y=180, wide sound bow rim at y=173..175)
  const bellProfile = [
    { y0: 187, y1: 189, r: 4, col: P.bronzeDark },
    { y0: 184, y1: 186, r: 6, col: P.bronze },
    { y0: 180, y1: 183, r: 7, col: P.bronze },
    { y0: 177, y1: 179, r: 9, col: P.bronzeBright },
    { y0: 174, y1: 176, r: 11, col: P.bronze },
    { y0: 173, y1: 173, r: 12, col: P.bronzeBright },
  ];
  for (const bp of bellProfile) {
    for (let y = bp.y0; y <= bp.y1; y += 1) {
      for (let dz = -bp.r; dz <= bp.r; dz += 1) {
        for (let dx = -bp.r; dx <= bp.r; dx += 1) {
          const dist = Math.hypot(dx, dz);
          if (dist <= bp.r + 0.3 && (dist >= bp.r - 2.2 || y >= 186)) {
            const cBell = y === 182 && (dx + dz) % 3 === 0 ? P.verdigris : bp.col;
            g.set(bcx + dx, y, bcz + dz, cBell, 'forged_metal');
          }
        }
      }
    }
  }
  // Iron bell clapper & hemp pull-rope descending to 3F watch room
  clampBox(g, bcx, 171, bcz, bcx, 186, bcz, P.iron, 'forged_metal');
  clampBox(g, bcx - 1, 170, bcz - 1, bcx + 1, 172, bcz + 1, P.ironLight, 'forged_metal');
  clampBox(g, bcx + 11, 118, bcz, bcx + 11, 190, bcz, P.ropeHemp);

  // Steep pitched oak-and-slate pyramid/hip belfry roof (y = 197..221) with bronze Morning Star spire (y = 227)
  const rOver = 9;
  const rx0 = bx0 - rOver;
  const rx1 = bx1 + rOver;
  const rz0 = bz0 - rOver;
  const rz1 = bz1 + rOver;
  const halfRX = (rx1 - rx0) * 0.5;
  const halfRZ = (rz1 - rz0) * 0.5;
  const roofRise = 23; // 198 + 23 = 221

  // Exposed fresh oak rafter tails under all 4 belfry eaves
  for (let x = rx0 + 3; x <= rx1 - 3; x += 6) {
    clampBox(g, x, 196, rz0 + 1, x + 1, 197, bz0, P.oakFreshFlat);
    clampBox(g, x, 196, bz1, x + 1, 197, rz1 - 1, P.oakFreshFlat);
  }
  for (let z = rz0 + 3; z <= rz1 - 3; z += 6) {
    clampBox(g, rx0 + 1, 196, z, bx0, 197, z + 1, P.oakFreshFlat);
    clampBox(g, bx1, 196, z, rx1 - 1, 197, z + 1, P.oakFreshFlat);
  }

  for (let z = rz0; z <= rz1; z += 1) {
    for (let x = rx0; x <= rx1; x += 1) {
      const u = Math.abs(x - bcx) / halfRX;
      const v = Math.abs(z - bcz) / halfRZ;
      const t = Math.max(u, v);
      if (t > 1.01) continue;
      // Subtle flared kick near eave
      const kick = Math.round(2.5 * Math.pow(t, 4));
      const h = BELFRY_EAVE_Y + Math.round(roofRise * Math.max(0, 1 - t)) + kick;
      const hipRidge = Math.abs(u - v) < 0.08;
      const col = hipRidge ? P.roofOakTrim : (Math.floor((x + z) / 5) % 2 === 0 ? P.roofSlate : P.roofSlateAlt);
      clampBox(g, x, Math.max(BELFRY_EAVE_Y, h - 2), z, x, h, z, col);
    }
  }
  // Bronze pinnacle & Morning Star finial spire reaching y = 227 (total height 228 voxels = 14.25m)
  clampBox(g, bcx - 3, 220, bcz - 3, bcx + 3, 221, bcz + 3, P.bronzeDark, 'forged_metal');
  clampBox(g, bcx - 1, 222, bcz - 1, bcx + 1, 224, bcz + 1, P.bronze, 'forged_metal');
  clampBox(g, bcx, 224, bcz, bcx, 227, bcz, P.bronzeBright, 'forged_metal');
  clampBox(g, bcx - 2, 225, bcz, bcx + 2, 225, bcz, P.bronzeBright, 'forged_metal');
  clampBox(g, bcx, 225, bcz - 2, bcx, 225, bcz + 2, P.bronzeBright, 'forged_metal');

  // =========================================================================
  // 7. WALKABLE MULTI-STORY INTERIOR STAIRS, HEARTH FLUE & FURNISHINGS
  // =========================================================================
  // 1F -> 2F staircase along East interior wall (x = 96..114, z = 36..82)
  g.clearBox(96, FLOOR2_Y - 2, 34, 114, FLOOR2_Y + 1, 82);
  for (let s = 0; s < 23; s += 1) {
    const sy = FLOOR1_Y + 1 + s * 2;
    const sz = 82 - s * 2;
    clampBox(g, 97, FLOOR1_Y + 1, sz - 1, 114, sy, sz, P.oakPlank);
    clampBox(g, 96, sy + 1, sz, 97, sy + 10, sz, P.oakDarkFlat);
  }
  clampBox(g, 95, FLOOR2_Y + 1, 34, 96, FLOOR2_Y + 10, 82, P.oakDarkFlat);

  // 2F -> 3F staircase along West interior wall (x = 28..46, z = 38..84)
  g.clearBox(28, FLOOR3_Y - 2, 38, 46, FLOOR3_Y + 1, 86);
  for (let s = 0; s < 23; s += 1) {
    const sy = FLOOR2_Y + 1 + s * 2;
    const sz = 38 + s * 2;
    clampBox(g, 28, FLOOR2_Y + 1, sz, 45, sy, sz + 1, P.oakPlank);
    clampBox(g, 45, sy + 1, sz, 46, sy + 10, sz, P.oakDarkFlat);
  }
  clampBox(g, 46, FLOOR3_Y + 1, 38, 47, FLOOR3_Y + 10, 86, P.oakDarkFlat);

  // 3F -> 4F staircase along East interior wall (x = 96..114, z = 38..84) emerging onto battlement deck
  g.clearBox(96, FLOOR4_Y - 2, 36, 114, FLOOR4_Y + 1, 84);
  for (let s = 0; s < 23; s += 1) {
    const sy = FLOOR3_Y + 1 + s * 2;
    const sz = 84 - s * 2;
    clampBox(g, 97, FLOOR3_Y + 1, sz - 1, 114, sy, sz, P.oakPlank);
    clampBox(g, 96, sy + 1, sz, 97, sy + 10, sz, P.oakDarkFlat);
  }
  // Safety timber hatch rail on 4F battlement deck
  clampBox(g, 95, FLOOR4_Y + 1, 36, 96, FLOOR4_Y + 11, 84, P.oakDarkFlat);
  clampBox(g, 95, FLOOR4_Y + 1, 36, 114, FLOOR4_Y + 11, 37, P.oakDarkFlat);

  // 1F North-West Guard Hearth & True Hollow Flue (connecting to rear chimney stack)
  clampBox(g, 34, FLOOR1_Y + 1, 18, 52, 36, 30, P.oldStoneDark);
  g.clearBox(38, FLOOR1_Y + 2, 22, 48, 28, 32);
  clampBox(g, 40, FLOOR1_Y + 2, 23, 46, FLOOR1_Y + 4, 26, P.hearthGlow, 'emissive_rune');
  clampBox(g, 33, 30, 20, 53, 33, 31, P.freshAshlarFlat);
  // Carve hollow flue channel continuously from hearth throat through chimney crown (y = 18..165)
  g.clearBox(41, 18, 14, 45, 166, 18);

  // 1F Guard Table & Weapon Rack
  clampBox(g, 58, FLOOR1_Y + 1, 56, 82, FLOOR1_Y + 8, 72, P.oakDarkFlat);
  g.clearBox(61, FLOOR1_Y + 1, 59, 79, FLOOR1_Y + 6, 69);
  clampBox(g, 62, FLOOR1_Y + 9, 60, 78, FLOOR1_Y + 9, 68, P.parchment);

  // 2F Armory Supply Crates & Arrow Barrels
  clampBox(g, 64, FLOOR2_Y + 1, 30, 82, FLOOR2_Y + 10, 42, P.oakFreshFlat);
  clampBox(g, 65, FLOOR2_Y + 1, 31, 81, FLOOR2_Y + 2, 41, P.iron, 'forged_metal');

  // 3F Watch Commander Map Table
  clampBox(g, 58, FLOOR3_Y + 1, 56, 84, FLOOR3_Y + 8, 74, P.oakFreshFlat);
  g.clearBox(61, FLOOR3_Y + 1, 59, 81, FLOOR3_Y + 6, 71);
  clampBox(g, 62, FLOOR3_Y + 9, 60, 80, FLOOR3_Y + 9, 70, P.parchment);

  // Re-assert clear main south portal, belfry entrance, and hollow flue
  g.clearBox(56, FLOOR1_Y + 1, d - 7, 85, 57, d + 4);
  g.clearBox(59, 154, bz1 - 4, 82, 185, bz1 + 2);
  g.clearBox(41, 18, 14, 45, 166, 18);

  // =========================================================================
  // 8. LOCAL WORLD-SPACE MAPPING FOR `glassPanes` & `clothParts`
  // =========================================================================
  const { minVX, minVY, minVZ, maxVX, maxVZ } = measureOccupiedBounds(g);
  const cx = (minVX + maxVX + 1) * 0.5;
  const cz = (minVZ + maxVZ + 1) * 0.5;
  const local = (x, y, z) =>
    Object.freeze([
      r4((x - cx) * VOXEL_SIZE),
      r4((y - minVY) * VOXEL_SIZE),
      r4((z - cz) * VOXEL_SIZE),
    ]);

  const glassPanes = Object.freeze(
    glassSpecs.map((gs) => {
      const side = gs.face === 'left' || gs.face === 'right';
      const sign = gs.face === 'left' || gs.face === 'rear' ? -1 : 1;
      const vx = side ? gs.plane + sign * gs.d : gs.u;
      const vz = side ? gs.u : gs.plane + sign * gs.d;
      const pane = {
        position: local(vx, gs.v, vz),
        size: Object.freeze(gs.size),
        tint: gs.tint,
      };
      if (side) {
        pane.rotation = Object.freeze([0, r4(Math.PI * 0.5), 0]);
      }
      return Object.freeze(pane);
    })
  );

  const clothParts = Object.freeze(
    clothSpecs.map((cs, idx) => {
      const part = {
        position: local(cs.pos[0], cs.pos[1], cs.pos[2]),
        size: Object.freeze(cs.size),
        tint: cs.tint,
        pin: cs.pin,
        amplitude: cs.amplitude,
        phase: r3(idx * 0.83),
      };
      if (cs.rotation) {
        part.rotation = Object.freeze(cs.rotation.map((v) => r4(v)));
      }
      return Object.freeze(part);
    })
  );


  return finish(entryId, g, ctx, {
    facadePlan,
    interiorMeta,
    glassPanes,
    clothParts,
    groundOffsetY: 0,
  });
}


export const kineticParts = Object.freeze([]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_renewed_tower_entry',
    role: 'enter_watchtower_guardroom',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.4 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.75, z: 2.5625 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.7 }) }),
  }),
  Object.freeze({
    id: 'sock_renewed_tower_belfry',
    role: 'ring_watchtower_belfry_bell',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 9.563, z: 1.0 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 9.563, z: 0.0 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 9.563, z: 1.2 }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  id: entryId,
  category: 'building',
  placement: 'floor',
  footprintM: Object.freeze([8.875, 8.5]),
  heightM: 14.25,
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'renewed_tower_door',
      kind: 'door',
      socket: 'sock_renewed_tower_entry',
      at: Object.freeze([0, 0.75, 2.5625]),
    }),
    Object.freeze({
      id: 'renewed_tower_bell_control',
      kind: 'control',
      socket: 'sock_renewed_tower_belfry',
      at: Object.freeze([0, 9.563, 0.0]),
    }),
  ]),
});

export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[9,14.5,8.5],"options":["plan_primary","plan_alt"]},{"id":"entry_door","kind":"door","at":[0,0.75,2.5625],"yaw":0,"sizeM":[1.75,2.5,0.5],"options":["tower_portal"]},{"id":"stair_1_2","kind":"stair","at":[1.5,0.75,0],"yaw":0,"sizeM":[1,3.2,3.6],"options":["flight_1_2"]},{"id":"stair_2_3","kind":"stair","at":[-1.5,3.688,0],"yaw":0,"sizeM":[1,3.2,3.6],"options":["flight_2_3"]},{"id":"stair_3_4","kind":"stair","at":[1.5,6.625,0],"yaw":0,"sizeM":[1,3.2,3.6],"options":["flight_3_4"]},{"id":"finish_trim","kind":"wall","at":[0,0.75,0],"yaw":0,"sizeM":[1.5,1.5,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"ground_guardroom","floorId":0,"kind":"guardroom","x":0,"z":0,"hx":2.75,"hz":2.5625,"floorY":0.75,"ceiling":2.75},{"roomId":"second_armory_gallery","floorId":1,"kind":"armory","x":0,"z":0,"hx":2.75,"hz":2.5625,"floorY":3.688,"ceiling":2.75},{"roomId":"third_watch_quarters","floorId":2,"kind":"quarters","x":0,"z":0,"hx":2.75,"hz":2.5625,"floorY":6.625,"ceiling":2.75},{"roomId":"fourth_battlement_belfry","floorId":3,"kind":"belfry","x":0,"z":0,"hx":3.1875,"hz":3,"floorY":9.563,"ceiling":2.75}],"connectors":[{"id":"stair_1_2","kind":"stair","from":"ground_guardroom","to":"second_armory_gallery"},{"id":"stair_2_3","kind":"stair","from":"second_armory_gallery","to":"third_watch_quarters"},{"id":"stair_3_4","kind":"stair","from":"third_watch_quarters","to":"fourth_battlement_belfry"}],"targets":[{"id":"guard_target","kind":"room","at":[0,0.75,0]},{"id":"armory_target","kind":"room","at":[0,3.688,0]},{"id":"quarters_target","kind":"room","at":[0,6.625,0]},{"id":"belfry_target","kind":"room","at":[0,9.563,0]}],"parts":[{"id":"entry_door","roomId":"ground_guardroom"},{"id":"finish_trim","roomId":"ground_guardroom"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"ground_guardroom","floorId":0,"kind":"guardroom","x":0,"z":0,"hx":2.625,"hz":2.5625,"floorY":0.75,"ceiling":2.75},{"roomId":"second_armory_gallery","floorId":1,"kind":"armory","x":0,"z":0,"hx":2.75,"hz":2.5625,"floorY":3.688,"ceiling":2.75},{"roomId":"third_watch_quarters","floorId":2,"kind":"quarters","x":0,"z":0,"hx":2.75,"hz":2.5625,"floorY":6.625,"ceiling":2.75},{"roomId":"fourth_battlement_belfry","floorId":3,"kind":"belfry","x":0,"z":0,"hx":3.1875,"hz":3,"floorY":9.563,"ceiling":2.75}],"connectors":[{"id":"stair_1_2","kind":"stair","from":"ground_guardroom","to":"second_armory_gallery"},{"id":"stair_2_3","kind":"stair","from":"second_armory_gallery","to":"third_watch_quarters"},{"id":"stair_3_4","kind":"stair","from":"third_watch_quarters","to":"fourth_battlement_belfry"}],"targets":[{"id":"guard_target","kind":"room","at":[0.25,0.75,0]},{"id":"armory_target","kind":"room","at":[0,3.688,0]},{"id":"quarters_target","kind":"room","at":[0,6.625,0]},{"id":"belfry_target","kind":"room","at":[0,9.563,0]}],"parts":[{"id":"entry_door","roomId":"ground_guardroom"},{"id":"finish_trim","roomId":"ground_guardroom"}]},{"id":"tower_portal","kind":"door","frame":"stone_arch","sizeM":[1.75,2.5,0.5]},{"id":"flight_1_2","kind":"stair","widthM":0.6,"points":[[0,0,1.2],[0,2.938,-1.2]]},{"id":"flight_2_3","kind":"stair","widthM":0.6,"points":[[0,0,-1.2],[0,2.937,1.2]]},{"id":"flight_3_4","kind":"stair","widthM":0.6,"points":[[0,0,1.2],[0,2.938,-1.2]]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export default Object.freeze({
  entryId,
  facadePlan,
  interiorMeta,
  spec,
  kineticParts,
  interactionSockets,
  furnishingMeta,
  atomicSpec,
  roomKit,
  build,
});

const _ROOMKIT_FLOORS = Object.freeze([0,1,2,3]);
export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = args[0] === ctx ? _buildRoomKitBase(entryId, ctx) : _buildRoomKitBase(...args);
  if (handle && typeof handle === 'object') {
    const layout = ctx?.layout;
    const variantKey = layout?.variantKey ?? null;
    const altPlan = (layout?.planId === 'plan_alt') || (Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'plan' && s?.variantId === 'plan_alt'));
    const altTrim = Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === "finish_trim" && s?.variantId === "trim_weathered");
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
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors });
    if (!handle.roomKit) handle.roomKit = roomKit;
    if (!handle.atomicSpec) handle.atomicSpec = atomicSpec;
    if (!handle.interactionSockets) handle.interactionSockets = interactionSockets;
    if (!handle.furnishingMeta) handle.furnishingMeta = furnishingMeta;
  }
  return handle;
}
export const buildVisual = build;
