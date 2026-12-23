/**
 * @file src/content/packs/settlement_layouts/world_event_and_estate_blueprints/p4b_renewed_stone_watchtower.js
 * Phase 4 Wave P4A04 (neon04): Reworked Architectural Mastercraft for
 * `c9_blp_renewed_stone_watchtower` (Renewed Stone Watchtower).
 *
 * Preserves the battered dark-slate plinth, weathered battle-scarred masonry
 * patched with pale limestone ashlar courses and forged iron cramps, corner
 * buttresses, east cantilevered watch-oriel, rear hollow chimney stack,
 * crenellated machicolated battlements, Morning Star truce banners, and golden
 * oak belfry with cast bronze alarm bell. Fixes levels_disconnected with three
 * continuous solid-cribbed even-aligned timber staircases (rise=2, run=3,
 * width=16) connecting all 4 walkable levels with >=38 voxels clear headroom.
 */

import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c9_blp_renewed_stone_watchtower';
export const entryId = id;

const VOXEL_SIZE = 1 / 16; // 0.0625m
const DIM_X = 144;
const DIM_Y = 228;
const DIM_Z = 146;

export const facadePlan = Object.freeze({
  a: 20,
  b: 122,
  c: 16,
  d: 120,
  grade: 12,
  plate: 138,
});

// Even-aligned 4-level floor elevations (42 voxels = 21 steps of rise=2 per story)
const FLOOR1_Y = facadePlan.grade; // 12 (standing surface y=13 -> 0.8125m)
const FLOOR2_Y = 54; // slab 52..54 (standing surface y=55 -> 3.4375m)
const FLOOR3_Y = 96; // slab 94..96 (standing surface y=97 -> 6.0625m)
const FLOOR4_Y = 138; // slab 136..138 (standing surface y=139 -> 8.6875m)
const BELFRY_EAVE_Y = 186; // clear 4F belfry = 139..185 (47 voxels = 2.9375m)

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

const FLOOR_METERS = Object.freeze([
  r4((FLOOR1_Y + 1) * VOXEL_SIZE),
  r4((FLOOR2_Y + 1) * VOXEL_SIZE),
  r4((FLOOR3_Y + 1) * VOXEL_SIZE),
  r4((FLOOR4_Y + 1) * VOXEL_SIZE),
]);

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  floors: FLOOR_METERS,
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
      floorY: FLOOR_METERS[0],
      floorYMeters: FLOOR_METERS[0],
      boundsVoxels: Object.freeze({ x0: 27, x1: 115, y0: 13, y1: 51, z0: 23, z1: 113 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'second_armory_gallery',
      name: '二楼箭垛武备层',
      floor: 2,
      floorY: FLOOR_METERS[1],
      floorYMeters: FLOOR_METERS[1],
      boundsVoxels: Object.freeze({ x0: 27, x1: 115, y0: 55, y1: 93, z0: 23, z1: 113 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'third_watch_quarters',
      name: '三楼值守营房',
      floor: 3,
      floorY: FLOOR_METERS[2],
      floorYMeters: FLOOR_METERS[2],
      boundsVoxels: Object.freeze({ x0: 27, x1: 115, y0: 97, y1: 135, z0: 23, z1: 113 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'fourth_battlement_belfry',
      name: '顶层垛口平台与橡木警钟望楼',
      floor: 4,
      floorY: FLOOR_METERS[3],
      floorYMeters: FLOOR_METERS[3],
      boundsVoxels: Object.freeze({ x0: 20, x1: 122, y0: 139, y1: 185, z0: 16, z1: 120 }),
      walkable: true,
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'stair_f1_to_f2_east',
      fromFloor: 1,
      toFloor: 2,
      boundsVoxels: Object.freeze({ x0: 100, x1: 115, y0: FLOOR1_Y, y1: FLOOR2_Y, z0: 37, z1: 99 }),
      direction: 'north',
    }),
    Object.freeze({
      id: 'stair_f2_to_f3_west',
      fromFloor: 2,
      toFloor: 3,
      boundsVoxels: Object.freeze({ x0: 27, x1: 42, y0: FLOOR2_Y, y1: FLOOR3_Y, z0: 37, z1: 99 }),
      direction: 'south',
    }),
    Object.freeze({
      id: 'stair_f3_to_f4_east',
      fromFloor: 3,
      toFloor: 4,
      boundsVoxels: Object.freeze({ x0: 100, x1: 115, y0: FLOOR3_Y, y1: FLOOR4_Y, z0: 37, z1: 99 }),
      direction: 'north',
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'main_south_portal',
      face: 'front',
      floor: 1,
      clearWidthMeters: r3(30 * VOXEL_SIZE),
      clearHeightMeters: r3(39 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 56, x1: 85, y0: 13, y1: 51, z0: 113, z1: 126 }),
    }),
    Object.freeze({
      id: 'belfry_south_archway',
      face: 'front',
      floor: 4,
      clearWidthMeters: r3(22 * VOXEL_SIZE),
      clearHeightMeters: r3(38 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 52, x1: 73, y0: 139, y1: 176, z0: 94, z1: 100 }),
    }),
  ]),
  flueChannels: Object.freeze([
    Object.freeze({
      id: 'north_guard_hearth_flue',
      hearthBoundsVoxels: Object.freeze({ x0: 34, x1: 52, y0: 13, y1: 34, z0: 16, z1: 28 }),
      boundsVoxels: Object.freeze({ x0: 41, x1: 45, y0: 18, y1: 150, z0: 12, z1: 16 }),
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
  footprintD: 8.875,
  wallHeightM: 13.8125,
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

function coarsePaint(kind, base, step = 4) {
  const fn = paint(kind, base);
  return (x, y, z) =>
    fn(Math.floor(x / step) * step, Math.floor(y / step) * step, Math.floor(z / step) * step);
}

function addArrowSlit(g, stamp, face, plane, uCenter, vBase, height, P, freshFrame = true) {
  const side = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const vTop = vBase + height;
  const vCross = vBase + Math.round(height * 0.58);

  const trimCol = freshFrame ? P.freshAshlarFlat : P.oldStoneTrim;
  stamp(uCenter - 6, vBase - 2, -1, uCenter + 6, vBase, 3, trimCol);
  stamp(uCenter - 6, vTop, -1, uCenter + 6, vTop + 2, 3, trimCol);
  stamp(uCenter - 5, vBase, -1, uCenter - 3, vTop, 2, trimCol);
  stamp(uCenter + 3, vBase, -1, uCenter + 5, vTop, 2, trimCol);
  stamp(uCenter - 5, vBase - 4, 1, uCenter - 3, vBase - 3, 2, P.oldStoneTrim);
  stamp(uCenter + 3, vBase - 4, 1, uCenter + 5, vBase - 3, 2, P.oldStoneTrim);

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
  clearSlit(uCenter - 2, vBase + 1, uCenter + 2, vTop - 1, -4, 1);
  clearSlit(uCenter - 1, vBase + 2, uCenter + 1, vTop - 2, -6, 1);
  clearSlit(uCenter - 3, vCross - 1, uCenter + 3, vCross + 1, -4, 1);
  stamp(uCenter - 1, vBase + 3, -5, uCenter + 1, vTop - 3, -5, P.slitGlow, 'emissive_lamp');
  stamp(uCenter - 2, vCross, -2, uCenter + 2, vCross, -1, P.iron, 'forged_metal');
}

function addWatchWindow(g, stamp, face, plane, uCenter, vBase, halfW, height, P, glassSpecs, isFar) {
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

  if (!isFar) {
    stamp(uCenter, vBase, -3, uCenter, v1, -2, P.oakDarkFlat);
    stamp(u0, vBase + Math.round(height * 0.5), -3, u1, vBase + Math.round(height * 0.5), -2, P.oakDarkFlat);
  }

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

function addFreshAshlarPatch(stamp, u0, v0, u1, v1, P, ironCramps = true) {
  let rowIdx = 0;
  for (let v = v0; v <= v1 - 3; v += 5) {
    const stagger = (rowIdx % 2) * 5;
    for (let u = u0 + stagger; u <= u1 - 4; u += 10) {
      const bu1 = Math.min(u1, u + 8);
      const bv1 = Math.min(v1, v + 3);
      const proud = ((rowIdx + Math.floor(u / 10)) % 2) === 0 ? 2 : 1;
      const col = (rowIdx + Math.floor(u / 10)) % 3 === 0 ? P.freshAshlarBright : P.freshAshlarFlat;
      stamp(u, v, 0, bu1, bv1, proud, col);
      if (bv1 + 1 <= v1) {
        stamp(u, bv1 + 1, 0, bu1, bv1 + 1, 0, P.freshMortar);
      }
    }
    rowIdx += 1;
  }
  if (ironCramps) {
    for (let v = v0 + 3; v <= v1 - 3; v += 10) {
      stamp(u0 - 2, v, 2, u0 + 2, v + 1, 3, P.iron, 'forged_metal');
      stamp(u1 - 2, v, 2, u1 + 2, v + 1, 3, P.iron, 'forged_metal');
    }
  }
}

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

function addWallBrazier(g, cx, y, cz, P) {
  clampBox(g, cx - 2, y, cz - 2, cx + 2, y + 2, cz + 2, P.iron, 'forged_metal');
  clampBox(g, cx - 1, y - 3, cz - 1, cx + 1, y - 1, cz + 1, P.iron, 'forged_metal');
  clampBox(g, cx - 2, y + 3, cz - 2, cx + 2, y + 4, cz + 2, P.bronze, 'forged_metal');
  clampBox(g, cx - 1, y + 4, cz - 1, cx + 1, y + 6, cz + 1, P.hearthGlow, 'emissive_lamp');
}

function _buildRoomKitBase(idOrCtx = {}, maybeCtx) {
  const activeId = typeof idOrCtx === 'string' ? idOrCtx : (idOrCtx?.id ?? spec.id);
  const ctx = typeof idOrCtx === 'string' ? (maybeCtx ?? {}) : (idOrCtx ?? {});
  const isFar = (ctx.lodLevel ?? ctx.lod ?? 0) >= 1;

  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);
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

  const glassSpecs = [];
  const clothSpecs = [];

  // =========================================================================
  // 1. GROUNDED BATTERED DARK-SLATE STONE PLINTH & ENTRY STEPS (y = 0..12)
  // =========================================================================
  clampBox(g, 5, 0, 5, 138, 4, 130, P.plinthDark);
  clampBox(g, 10, 4, 9, 132, 8, 126, P.plinthStone);
  clampBox(g, 15, 8, 12, 127, grade, 123, P.plinthStone);

  clampBox(g, 1, 0, 14, 10, 5, 120, P.plinthDark);
  clampBox(g, 4, 5, 18, 14, 9, 116, P.plinthStone);
  clampBox(g, 133, 0, 14, 142, 5, 120, P.plinthDark);
  clampBox(g, 129, 5, 18, 139, 9, 116, P.plinthStone);
  clampBox(g, 20, 0, 2, 122, 5, 10, P.plinthDark);
  clampBox(g, 24, 5, 5, 118, 9, 12, P.plinthStone);

  // Rear drainage culvert opening in north plinth
  g.clearBox(64, 1, 2, 78, 7, 11);
  clampBox(g, 63, 7, 3, 79, 9, 10, P.oldStoneTrim);
  clampBox(g, 67, 1, 4, 67, 6, 4, P.iron, 'forged_metal');
  clampBox(g, 71, 1, 4, 71, 6, 4, P.iron, 'forged_metal');
  clampBox(g, 75, 1, 4, 75, 6, 4, P.iron, 'forged_metal');

  // South grand stone entry steps (even-aligned rise=2, run=3 from y=0 to y=12)
  clampBox(g, 48, 0, 121, 94, 12, 127, P.plinthStone);
  clampBox(g, 54, 12, 121, 88, 12, 127, P.freshAshlarFlat);
  for (let s = 0; s < 5; s += 1) {
    const sy = 10 - s * 2;
    const sz0 = 128 + s * 3;
    const sz1 = sz0 + 2;
    clampBox(g, 50 + s, 0, sz0, 92 - s, sy, sz1, P.plinthStone);
    clampBox(g, 54, sy, sz0, 88, sy, sz1, P.freshAshlarFlat);
  }

  for (const cx of [48, 90]) {
    clampBox(g, cx, 4, 121, cx + 4, 17, 139, P.oldStone);
    clampBox(g, cx - 1, 18, 135, cx + 5, 19, 140, P.freshAshlarBright);
    addWallBrazier(g, cx + 2, 22, 137, P);
  }

  if (!isFar) {
    for (const [mx, mz] of [[12, 24], [128, 30], [16, 112], [126, 108], [32, 7], [108, 8]]) {
      clampBox(g, mx, 4, mz, mx + 5, 6, mz + 3, P.mossA);
      clampBox(g, mx + 1, 6, mz + 1, mx + 3, 7, mz + 2, P.mossB);
    }
  }

  // =========================================================================
  // 2. WEATHERED BATTLE-SCARRED TOWER SHELL & 4 INTERIOR LEVELS (y = 12..138)
  // =========================================================================
  clampBox(g, a, grade, c, b, plate, d, P.oldStone);

  g.clearBox(a + 7, FLOOR1_Y + 1, c + 7, b - 7, FLOOR2_Y - 3, d - 7);
  g.clearBox(a + 7, FLOOR2_Y + 1, c + 7, b - 7, FLOOR3_Y - 3, d - 7);
  g.clearBox(a + 7, FLOOR3_Y + 1, c + 7, b - 7, FLOOR4_Y - 3, d - 7);

  clampBox(g, a + 7, FLOOR1_Y, c + 7, b - 7, FLOOR1_Y, d - 7, P.cobbleFloor);
  for (const fy of [FLOOR2_Y, FLOOR3_Y, FLOOR4_Y]) {
    clampBox(g, a + 7, fy - 2, c + 7, b - 7, fy, d - 7, fy === FLOOR4_Y ? P.cobbleFloor : P.oakPlank);
    if (!isFar) {
      for (const bx of [54, 72, 88]) {
        clampBox(g, bx - 1, fy - 3, c + 7, bx + 1, fy - 2, d - 7, P.oakDarkFlat);
      }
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
    clampBox(g, cn.x0, 0, cn.z0, cn.x1, FLOOR2_Y - 1, cn.z1, P.oldStoneDark);
    clampBox(g, cn.x0 - 1, FLOOR2_Y - 2, cn.z0 - 1, cn.x1 + 1, FLOOR2_Y, cn.z1 + 1, P.freshAshlarFlat);
    const t2x0 = cn.sx < 0 ? cn.x0 + 2 : cn.x0;
    const t2x1 = cn.sx > 0 ? cn.x1 - 2 : cn.x1;
    const t2z0 = cn.sz < 0 ? cn.z0 + 2 : cn.z0;
    const t2z1 = cn.sz > 0 ? cn.z1 - 2 : cn.z1;
    clampBox(g, t2x0, FLOOR2_Y, t2z0, t2x1, FLOOR3_Y - 1, t2z1, cn.freshMid ? P.freshAshlar : P.oldStone);
    clampBox(g, t2x0 - 1, FLOOR3_Y - 2, t2z0 - 1, t2x1 + 1, FLOOR3_Y, t2z1 + 1, P.freshAshlarBright);
    const t3x0 = cn.sx < 0 ? t2x0 + 2 : t2x0;
    const t3x1 = cn.sx > 0 ? t2x1 - 2 : t2x1;
    const t3z0 = cn.sz < 0 ? t2z0 + 2 : t2z0;
    const t3z1 = cn.sz > 0 ? t2z1 - 2 : t2z1;
    clampBox(g, t3x0, FLOOR3_Y, t3z0, t3x1, plate - 6, t3z1, P.oldStone);
    if (!isFar) {
      for (let y = 16; y <= plate - 10; y += 10) {
        const qx0 = cn.sx < 0 ? t3x0 - 1 : t3x1 - 3;
        const qx1 = cn.sx < 0 ? t3x0 + 3 : t3x1 + 1;
        const qz0 = cn.sz < 0 ? t3z0 - 1 : t3z1 - 3;
        const qz1 = cn.sz < 0 ? t3z0 + 3 : t3z1 + 1;
        clampBox(g, qx0, y, qz0, qx1, y + 4, qz1, P.freshAshlarBright);
      }
    }
  }

  // =========================================================================
  // 4. FOUR-SIDE TRUE 3D ARCHITECTURAL RELIEF, PATCHWORK ASHLAR & OPENINGS
  // =========================================================================
  const fFront = wallFrame(g, 'front', d);
  const fRear = wallFrame(g, 'rear', c);
  const fLeft = wallFrame(g, 'left', a);
  const fRight = wallFrame(g, 'right', b);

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
        s1: [[26, 64]],
        s2: [[44, 98]],
        s3: [[66, 112]],
      },
    },
    {
      stamp: fRight,
      u0: c + 4,
      u1: d - 4,
      freshBands: {
        s1: [[68, 110]],
        s2: [[24, 60]],
        s3: [[38, 88]],
      },
    },
  ];

  for (const fd of faceDefs) {
    addStoneStringcourse(fd.stamp, fd.u0, fd.u1, grade, P, fd.freshBands.s1, false);
    fd.stamp(fd.u0, 32, 1, fd.u1, 33, 2, P.oldStoneTrim);
    addStoneStringcourse(fd.stamp, fd.u0, fd.u1, FLOOR2_Y - 2, P, fd.freshBands.s2, !isFar);
    fd.stamp(fd.u0, 74, 1, fd.u1, 75, 2, P.oldStoneTrim);
    addStoneStringcourse(fd.stamp, fd.u0, fd.u1, FLOOR3_Y - 2, P, fd.freshBands.s3, !isFar);
    fd.stamp(fd.u0, 116, 1, fd.u1, 117, 2, P.oldStoneTrim);
  }

  // --- FRONT (SOUTH) FACADE ---
  for (const px of [34, 52, 90, 108]) {
    steppedPier(fFront, { center: px, base: grade + 3, spring: FLOOR2_Y - 3, half: 2, stone: P.oldStoneTrim, trim: P.freshAshlarFlat });
    steppedPier(fFront, { center: px, base: FLOOR2_Y + 2, spring: FLOOR3_Y - 3, half: 2, stone: P.oldStoneTrim, trim: P.freshAshlarFlat });
    steppedPier(fFront, { center: px, base: FLOOR3_Y + 2, spring: plate - 6, half: 2, stone: P.oldStoneTrim, trim: P.freshAshlarBright });
  }
  fFront(92, 18, 0, 106, 34, 1, P.oldStoneChar);
  addFreshAshlarPatch(fFront, 26, FLOOR2_Y + 4, 54, FLOOR3_Y - 5, P, !isFar);
  addFreshAshlarPatch(fFront, 62, FLOOR3_Y + 4, 112, plate - 8, P, !isFar);
  addFreshAshlarPatch(fFront, 92, FLOOR2_Y + 8, 114, FLOOR3_Y - 8, P, !isFar);

  // Heavy Arched Entrance Portal (x = 56..85, y = 13..51 -> 1.875m x 2.4375m clear)
  g.clearBox(56, FLOOR1_Y + 1, d - 7, 85, FLOOR2_Y - 3, d + 4);
  archRing(fFront, {
    center: 71,
    spring: 38,
    radius: 15,
    thickness: 4,
    depth: 5,
    stone: P.freshAshlarFlat,
    joint: P.mortarDark,
    key: P.freshAshlarBright,
  });
  fFront(53, FLOOR1_Y + 1, -2, 55, 50, 3, P.freshAshlarFlat);
  fFront(86, FLOOR1_Y + 1, -2, 88, 50, 3, P.freshAshlarFlat);
  for (let tx = 60; tx <= 82; tx += 4) {
    clampBox(g, tx, 49, d - 1, tx, 51, d, P.iron, 'forged_metal');
  }
  clampBox(g, 56, FLOOR1_Y + 1, d - 14, 58, 42, d - 7, P.oakDark);
  clampBox(g, 83, FLOOR1_Y + 1, d - 14, 85, 42, d - 7, P.oakDark);
  clampBox(g, 56, 22, d - 13, 58, 23, d - 8, P.iron, 'forged_metal');
  clampBox(g, 83, 22, d - 13, 85, 23, d - 8, P.iron, 'forged_metal');

  addArrowSlit(g, fFront, 'front', d, 42, 20, 22, P, true);
  addArrowSlit(g, fFront, 'front', d, 100, 20, 22, P, false);
  addArrowSlit(g, fFront, 'front', d, 42, 62, 22, P, true);
  addWatchWindow(g, fFront, 'front', d, 71, 62, 7, 20, P, glassSpecs, isFar);
  addArrowSlit(g, fFront, 'front', d, 100, 62, 22, P, true);
  addWatchWindow(g, fFront, 'front', d, 43, 104, 6, 18, P, glassSpecs, isFar);
  addWatchWindow(g, fFront, 'front', d, 99, 104, 6, 18, P, glassSpecs, isFar);

  // 3F central timber supply hoist beam & pulley
  clampBox(g, 69, 122, d - 4, 73, 125, d + 13, P.oakFreshFlat);
  clampBox(g, 70, 113, d + 1, 72, 122, d + 3, P.oakDarkFlat);
  for (let s = 0; s < 8; s += 1) {
    clampBox(g, 70, 114 + s, d + 2 + s, 72, 116 + s, d + 4 + s, P.oakLightFlat);
  }
  clampBox(g, 71, 115, d + 11, 71, 122, d + 11, P.ropeHemp);
  clampBox(g, 70, 113, d + 10, 72, 115, d + 12, P.iron, 'forged_metal');

  // --- REAR (NORTH) FACADE ---
  for (const px of [30, 60, 88, 112]) {
    steppedPier(fRear, { center: px, base: grade + 3, spring: FLOOR2_Y - 3, half: 2, stone: P.oldStoneTrim, trim: P.freshAshlarFlat });
    steppedPier(fRear, { center: px, base: FLOOR2_Y + 2, spring: FLOOR3_Y - 3, half: 2, stone: P.oldStoneTrim, trim: P.freshAshlarFlat });
    steppedPier(fRear, { center: px, base: FLOOR3_Y + 2, spring: plate - 6, half: 2, stone: P.oldStoneTrim, trim: P.freshAshlarBright });
  }
  addFreshAshlarPatch(fRear, 64, 16, 112, 48, P, !isFar);
  addFreshAshlarPatch(fRear, 58, 60, 96, 90, P, !isFar);
  addFreshAshlarPatch(fRear, 86, 102, 114, 130, P, !isFar);
  addArrowSlit(g, fRear, 'rear', c, 74, 20, 22, P, true);
  addArrowSlit(g, fRear, 'rear', c, 100, 20, 22, P, false);
  addArrowSlit(g, fRear, 'rear', c, 74, 62, 22, P, true);
  addWatchWindow(g, fRear, 'rear', c, 100, 62, 6, 18, P, glassSpecs, isFar);
  addWatchWindow(g, fRear, 'rear', c, 74, 104, 7, 20, P, glassSpecs, isFar);
  addArrowSlit(g, fRear, 'rear', c, 100, 104, 22, P, true);

  // External masonry chimney breast on rear-west bay
  clampBox(g, 36, grade, 9, 50, 148, 17, P.oldStoneDark);
  clampBox(g, 36, 66, 8, 50, 88, 10, P.freshAshlar);
  clampBox(g, 34, 146, 7, 52, 148, 18, P.freshAshlarBright);
  clampBox(g, 35, 149, 8, 51, 150, 17, P.oldStoneTrim);

  // --- LEFT (WEST) FACADE ---
  for (const pz of [28, 54, 80, 106]) {
    steppedPier(fLeft, { center: pz, base: grade + 3, spring: FLOOR2_Y - 3, half: 2, stone: P.oldStoneTrim, trim: P.freshAshlarFlat });
    steppedPier(fLeft, { center: pz, base: FLOOR2_Y + 2, spring: FLOOR3_Y - 3, half: 2, stone: P.oldStoneTrim, trim: P.freshAshlarFlat });
    steppedPier(fLeft, { center: pz, base: FLOOR3_Y + 2, spring: plate - 6, half: 2, stone: P.oldStoneTrim, trim: P.freshAshlarBright });
  }
  addFreshAshlarPatch(fLeft, 70, 16, 110, 48, P, !isFar);
  addFreshAshlarPatch(fLeft, 44, 58, 90, 90, P, !isFar);
  addFreshAshlarPatch(fLeft, 24, 100, 70, 130, P, !isFar);
  fLeft(28, 20, 0, 48, 42, 1, P.oldStoneChar);
  addArrowSlit(g, fLeft, 'left', a, 42, 20, 22, P, false);
  addArrowSlit(g, fLeft, 'left', a, 68, 20, 22, P, true);
  addArrowSlit(g, fLeft, 'left', a, 94, 20, 22, P, true);
  addArrowSlit(g, fLeft, 'left', a, 42, 62, 22, P, false);
  addWatchWindow(g, fLeft, 'left', a, 68, 62, 6, 18, P, glassSpecs, isFar);
  addArrowSlit(g, fLeft, 'left', a, 94, 62, 22, P, true);
  addWatchWindow(g, fLeft, 'left', a, 42, 104, 6, 18, P, glassSpecs, isFar);
  addWatchWindow(g, fLeft, 'left', a, 94, 104, 6, 18, P, glassSpecs, isFar);
  addArrowSlit(g, fLeft, 'left', a, 68, 104, 22, P, true);

  // --- RIGHT (EAST) FACADE ---
  for (const pz of [28, 54, 80, 106]) {
    steppedPier(fRight, { center: pz, base: grade + 3, spring: FLOOR2_Y - 3, half: 2, stone: P.oldStoneTrim, trim: P.freshAshlarFlat });
    steppedPier(fRight, { center: pz, base: FLOOR2_Y + 2, spring: FLOOR3_Y - 3, half: 2, stone: P.oldStoneTrim, trim: P.freshAshlarFlat });
    steppedPier(fRight, { center: pz, base: FLOOR3_Y + 2, spring: plate - 6, half: 2, stone: P.oldStoneTrim, trim: P.freshAshlarBright });
  }
  addFreshAshlarPatch(fRight, 26, 18, 64, 48, P, !isFar);
  addFreshAshlarPatch(fRight, 78, 60, 110, 90, P, !isFar);
  addFreshAshlarPatch(fRight, 26, 102, 64, 130, P, !isFar);
  addArrowSlit(g, fRight, 'right', b, 42, 20, 20, P, true);
  addArrowSlit(g, fRight, 'right', b, 68, 28, 20, P, false);
  addArrowSlit(g, fRight, 'right', b, 94, 20, 22, P, true);
  addArrowSlit(g, fRight, 'right', b, 94, 62, 22, P, true);
  addWatchWindow(g, fRight, 'right', b, 42, 104, 6, 18, P, glassSpecs, isFar);
  addArrowSlit(g, fRight, 'right', b, 94, 104, 22, P, true);

  // Cantilevered stone-and-timber watch-oriel bay projecting on East face
  for (let s = 0; s < 4; s += 1) {
    clampBox(g, b + 1, 60 + s * 3, 46 - s, b + 3 + s * 2, 62 + s * 3, 70 + s, P.freshAshlarWarm);
  }
  clampBox(g, b + 1, 72, 44, b + 11, 96, 72, P.oakFresh);
  g.clearBox(b + 1, 74, 47, b + 8, 92, 69);
  for (const oz of [44, 58, 72]) {
    clampBox(g, b + 9, 72, oz - 1, b + 11, 96, oz + 1, P.oakDarkFlat);
  }
  g.clearBox(b + 9, 79, 48, b + 12, 89, 55);
  g.clearBox(b + 9, 79, 61, b + 12, 89, 68);
  clampBox(g, b + 8, 79, 48, b + 8, 89, 55, P.windowGlow, 'emissive_lamp');
  clampBox(g, b + 8, 79, 61, b + 8, 89, 68, P.windowGlow, 'emissive_lamp');
  for (let s = 0; s <= 10; s += 1) {
    clampBox(g, b + 1, 96 + s, 43, b + 13 - s, 97 + s, 73, P.roofSlate);
  }

  // =========================================================================
  // 5. MACHICOLATION CORBELS & CRENELLATED BATTLEMENT PARAPET (y = 130..156)
  // =========================================================================
  const pX0 = a - 6; // 14
  const pX1 = b + 6; // 128
  const pZ0 = c - 6; // 10
  const pZ1 = d + 6; // 126

  for (let x = pX0 + 2; x <= pX1 - 2; x += 8) {
    const fresh = (x > 64 && x < 104);
    const col = fresh ? P.freshAshlarFlat : P.oldStoneTrim;
    clampBox(g, x - 1, 130, d + 1, x + 2, 132, d + 2, col);
    clampBox(g, x - 1, 133, d + 1, x + 2, 135, d + 4, col);
    clampBox(g, x - 1, 136, d + 1, x + 2, 138, d + 6, fresh ? P.freshAshlarBright : P.oldStoneLight);

    clampBox(g, x - 1, 130, c - 2, x + 2, 132, c - 1, col);
    clampBox(g, x - 1, 133, c - 4, x + 2, 135, c - 1, col);
    clampBox(g, x - 1, 136, c - 6, x + 2, 138, c - 1, fresh ? P.freshAshlarBright : P.oldStoneLight);
  }
  for (let z = pZ0 + 2; z <= pZ1 - 2; z += 8) {
    const fresh = (z > 30 && z < 74);
    const col = fresh ? P.freshAshlarFlat : P.oldStoneTrim;
    clampBox(g, a - 2, 130, z - 1, a - 1, 132, z + 2, col);
    clampBox(g, a - 4, 133, z - 1, a - 1, 135, z + 2, col);
    clampBox(g, a - 6, 136, z - 1, a - 1, 138, z + 2, fresh ? P.freshAshlarBright : P.oldStoneLight);

    clampBox(g, b + 1, 130, z - 1, b + 2, 132, z + 2, col);
    clampBox(g, b + 1, 133, z - 1, b + 4, 135, z + 2, col);
    clampBox(g, b + 1, 136, z - 1, b + 6, 138, z + 2, fresh ? P.freshAshlarBright : P.oldStoneLight);
  }

  clampBox(g, pX0, 136, pZ0, pX1, FLOOR4_Y, pZ1, P.oldStone);
  clampBox(g, pX0 + 4, FLOOR4_Y, pZ0 + 4, pX1 - 4, FLOOR4_Y, pZ1 - 4, P.cobbleFloor);
  clampBox(g, pX0, 139, pZ0, pX1, 146, pZ0 + 4, P.oldStone);
  clampBox(g, pX0, 139, pZ1 - 4, pX1, 146, pZ1, P.oldStone);
  clampBox(g, pX0, 139, pZ0, pX0 + 4, 146, pZ1, P.oldStone);
  clampBox(g, pX1 - 4, 139, pZ0, pX1, 146, pZ1, P.oldStone);
  clampBox(g, pX0 - 1, 137, pZ0 - 1, pX1 + 1, 138, pZ0, P.freshAshlarFlat);
  clampBox(g, pX0 - 1, 137, pZ1, pX1 + 1, 138, pZ1 + 1, P.freshAshlarFlat);
  clampBox(g, pX0 - 1, 137, pZ0 - 1, pX0, 138, pZ1 + 1, P.freshAshlarFlat);
  clampBox(g, pX1, 137, pZ0 - 1, pX1 + 1, 138, pZ1 + 1, P.freshAshlarFlat);

  const merlonX = [pX0, 32, 52, 72, 92, 112];
  for (let i = 0; i < merlonX.length; i += 1) {
    const mx0 = merlonX[i];
    const mx1 = Math.min(pX1, mx0 + 13);
    const freshSouth = i === 1 || i === 3 || i === 5;
    const freshNorth = i === 0 || i === 2 || i === 4;
    clampBox(g, mx0, 147, pZ1 - 4, mx1, 154, pZ1, freshSouth ? P.freshAshlar : P.oldStone);
    clampBox(g, mx0 - 1, 155, pZ1 - 5, mx1 + 1, 156, pZ1 + 1, P.freshAshlarBright);
    clampBox(g, mx0, 147, pZ0, mx1, 154, pZ0 + 4, freshNorth ? P.freshAshlar : P.oldStone);
    clampBox(g, mx0 - 1, 155, pZ0 - 1, mx1 + 1, 156, pZ0 + 5, P.freshAshlarBright);
  }
  const merlonZ = [24, 44, 64, 84, 104];
  for (let i = 0; i < merlonZ.length; i += 1) {
    const mz0 = merlonZ[i];
    const mz1 = Math.min(pZ1 - 5, mz0 + 12);
    const freshWest = i % 2 === 0;
    const freshEast = i % 2 === 1;
    clampBox(g, pX0, 147, mz0, pX0 + 4, 154, mz1, freshWest ? P.freshAshlar : P.oldStone);
    clampBox(g, pX0 - 1, 155, mz0 - 1, pX0 + 5, 156, mz1 + 1, P.freshAshlarBright);
    clampBox(g, pX1 - 4, 147, mz0, pX1, 154, mz1, freshEast ? P.freshAshlar : P.oldStone);
    clampBox(g, pX1 - 5, 155, mz0 - 1, pX1 + 1, 156, mz1 + 1, P.freshAshlarBright);
  }

  // Morning Star flagstaffs mounted in three corner merlons
  const flagStaffs = [
    { x: pX0 + 2, z: pZ1 - 2, topY: 182 },
    { x: pX1 - 2, z: pZ1 - 2, topY: 180 },
    { x: pX0 + 2, z: pZ0 + 2, topY: 178 },
  ];
  for (const fs of flagStaffs) {
    clampBox(g, fs.x - 1, 155, fs.z - 1, fs.x + 1, 158, fs.z + 1, P.iron, 'forged_metal');
    clampBox(g, fs.x, 158, fs.z, fs.x, fs.topY, fs.z, P.oakFreshFlat);
    clampBox(g, fs.x - 1, fs.topY, fs.z - 1, fs.x + 1, fs.topY + 2, fs.z + 1, P.bronzeBright, 'forged_metal');
    clothSpecs.push({
      pos: [fs.x + 8, fs.topY - 7, fs.z],
      rotation: [0, 0, 0],
      size: [0.96, 0.56],
      tint: P.bannerBlue,
      pin: 'left',
      amplitude: 0.065,
    });
    clothSpecs.push({
      pos: [fs.x + 7.5, fs.topY - 7, fs.z + 0.3],
      rotation: [0, 0, 0],
      size: [0.42, 0.24],
      tint: P.bannerGold,
      pin: 'left',
      amplitude: 0.065,
    });
  }
  clothSpecs.push(
    { pos: [44, 136, pZ1 + 2.2], rotation: [0, 0, 0], size: [0.68, 1.35], tint: P.bannerBlue, pin: 'top', amplitude: 0.045 },
    { pos: [98, 136, pZ1 + 2.2], rotation: [0, 0, 0], size: [0.68, 1.35], tint: P.bannerCream, pin: 'top', amplitude: 0.045 },
    { pos: [pX0 - 2.2, 136, 68], rotation: [0, -Math.PI * 0.5, 0], size: [0.68, 1.25], tint: P.bannerBlue, pin: 'top', amplitude: 0.045 },
    { pos: [pX1 + 2.2, 136, 68], rotation: [0, Math.PI * 0.5, 0], size: [0.68, 1.25], tint: P.bannerGold, pin: 'top', amplitude: 0.045 }
  );

  // =========================================================================
  // 6. FRESH OAK BELFRY / LOOKOUT PAVILION & BRONZE ALARM BELL (y = 139..216)
  // Positioned west of the east stairwell (bx0=32..bx1=94) so 4F landing stays wide open!
  // =========================================================================
  const bx0 = 32;
  const bx1 = 94;
  const bz0 = 36;
  const bz1 = 98;
  const bcx = Math.round((bx0 + bx1) * 0.5); // 63
  const bcz = Math.round((bz0 + bz1) * 0.5); // 67

  clampBox(g, bx0, 139, bz0, bx1, 141, bz0 + 3, P.oakDarkFlat);
  clampBox(g, bx0, 139, bz1 - 3, bx1, 141, bz1, P.oakDarkFlat);
  clampBox(g, bx0, 139, bz0, bx0 + 3, 141, bz1, P.oakDarkFlat);
  clampBox(g, bx1 - 3, 139, bz0, bx1, 141, bz1, P.oakDarkFlat);
  // Wide south archway into belfry (x = 52..73)
  g.clearBox(52, 139, bz1 - 4, 73, 176, bz1 + 2);

  const belfryPosts = [
    [bx0 + 2, bz0 + 2],
    [bx1 - 2, bz0 + 2],
    [bx0 + 2, bz1 - 2],
    [bx1 - 2, bz1 - 2],
    [50, bz1 - 2],
    [75, bz1 - 2],
    [bcx, bz0 + 2],
    [bx0 + 2, bcz],
    [bx1 - 2, bcz],
  ];
  for (const [px, pz] of belfryPosts) {
    clampBox(g, px - 2, 139, pz - 2, px + 2, 143, pz + 2, P.freshAshlarFlat);
    clampBox(g, px - 1, 143, pz - 1, px + 1, BELFRY_EAVE_Y, pz + 1, P.oakFresh);
    clampBox(g, px - 2, 144, pz - 2, px + 2, 145, pz + 2, P.iron, 'forged_metal');
    clampBox(g, px - 2, 182, pz - 2, px + 2, 183, pz + 2, P.iron, 'forged_metal');
  }

  clampBox(g, bx0 + 1, 142, bz0 + 1, bx1 - 1, 155, bz0 + 2, P.oakLight);
  clampBox(g, bx0 + 1, 142, bz0 + 1, bx0 + 2, 155, bz1 - 1, P.oakLight);
  clampBox(g, bx1 - 2, 142, bz0 + 1, bx1 - 1, 155, bz1 - 1, P.oakLight);
  clampBox(g, bx0 + 1, 142, bz1 - 2, 50, 155, bz1 - 1, P.oakLight);
  clampBox(g, 75, 142, bz1 - 2, bx1 - 1, 155, bz1 - 1, P.oakLight);
  clampBox(g, bx0, 156, bz0, bx1, 157, bz0 + 3, P.oakDarkFlat);
  clampBox(g, bx0, 156, bz0, bx0 + 3, 157, bz1, P.oakDarkFlat);
  clampBox(g, bx1 - 3, 156, bz0, bx1, 157, bz1, P.oakDarkFlat);
  clampBox(g, bx0, 156, bz1 - 3, 51, 157, bz1, P.oakDarkFlat);
  clampBox(g, 74, 156, bz1 - 3, bx1, 157, bz1, P.oakDarkFlat);

  for (let s = 0; s < 9; s += 1) {
    clampBox(g, bx0 + 3 + s, 175 + s, bz1 - 3, bx0 + 4 + s, 177 + s, bz1 - 1, P.oakDarkFlat);
    clampBox(g, bx1 - 4 - s, 175 + s, bz1 - 3, bx1 - 3 - s, 177 + s, bz1 - 1, P.oakDarkFlat);
    clampBox(g, bx0 + 3 + s, 175 + s, bz0 + 1, bx0 + 4 + s, 177 + s, bz0 + 3, P.oakDarkFlat);
    clampBox(g, bx1 - 4 - s, 175 + s, bz0 + 1, bx1 - 3 - s, 177 + s, bz0 + 3, P.oakDarkFlat);
    clampBox(g, bx0 + 1, 175 + s, bz0 + 3 + s, bx0 + 3, 177 + s, bz0 + 4 + s, P.oakDarkFlat);
    clampBox(g, bx0 + 1, 175 + s, bz1 - 4 - s, bx0 + 3, 177 + s, bz1 - 3 - s, P.oakDarkFlat);
    clampBox(g, bx1 - 3, 175 + s, bz0 + 3 + s, bx1 - 1, 177 + s, bz0 + 4 + s, P.oakDarkFlat);
    clampBox(g, bx1 - 3, 175 + s, bz1 - 4 - s, bx1 - 1, 177 + s, bz1 - 3 - s, P.oakDarkFlat);
  }
  clampBox(g, bx0 - 2, 183, bz0 - 2, bx1 + 2, BELFRY_EAVE_Y, bz0 + 2, P.oakDarkFlat);
  clampBox(g, bx0 - 2, 183, bz1 - 2, bx1 + 2, BELFRY_EAVE_Y, bz1 + 2, P.oakDarkFlat);
  clampBox(g, bx0 - 2, 183, bz0 - 2, bx0 + 2, BELFRY_EAVE_Y, bz1 + 2, P.oakDarkFlat);
  clampBox(g, bx1 - 2, 183, bz0 - 2, bx1 + 2, BELFRY_EAVE_Y, bz1 + 2, P.oakDarkFlat);

  // Cast bronze alarm bell suspended in center of oak belfry
  clampBox(g, bx0 + 2, 180, bcz - 2, bx1 - 2, 183, bcz + 2, P.oakDarkFlat);
  clampBox(g, bcx - 10, 177, bcz - 3, bcx + 10, 180, bcz + 3, P.oakFreshFlat);
  clampBox(g, bcx - 9, 178, bcz - 4, bcx - 7, 182, bcz + 4, P.iron, 'forged_metal');
  clampBox(g, bcx + 7, 178, bcz - 4, bcx + 9, 182, bcz + 4, P.iron, 'forged_metal');
  const bellProfile = [
    { y0: 175, y1: 177, r: 4, col: P.bronzeDark },
    { y0: 172, y1: 174, r: 6, col: P.bronze },
    { y0: 168, y1: 171, r: 7, col: P.bronze },
    { y0: 165, y1: 167, r: 9, col: P.bronzeBright },
    { y0: 162, y1: 164, r: 11, col: P.bronze },
    { y0: 161, y1: 161, r: 12, col: P.bronzeBright },
  ];
  for (const bp of bellProfile) {
    for (let y = bp.y0; y <= bp.y1; y += 1) {
      for (let dz = -bp.r; dz <= bp.r; dz += 1) {
        for (let dx = -bp.r; dx <= bp.r; dx += 1) {
          const dist = Math.hypot(dx, dz);
          if (dist <= bp.r + 0.3 && (dist >= bp.r - 2.2 || y >= 174)) {
            const cBell = y === 170 && (dx + dz) % 3 === 0 ? P.verdigris : bp.col;
            g.set(bcx + dx, y, bcz + dz, cBell, 'forged_metal');
          }
        }
      }
    }
  }
  clampBox(g, bcx, 159, bcz, bcx, 174, bcz, P.iron, 'forged_metal');
  clampBox(g, bcx - 1, 158, bcz - 1, bcx + 1, 160, bcz + 1, P.ironLight, 'forged_metal');
  clampBox(g, bx1 - 5, 110, bcz, bx1 - 5, 178, bcz, P.ropeHemp);

  // Steep pitched oak-and-slate hip belfry roof with bronze Morning Star spire
  const rOver = 8;
  const rx0 = bx0 - rOver;
  const rx1 = bx1 + rOver;
  const rz0 = bz0 - rOver;
  const rz1 = bz1 + rOver;
  const halfRX = (rx1 - rx0) * 0.5;
  const halfRZ = (rz1 - rz0) * 0.5;
  const roofRise = 23;

  if (!isFar) {
    for (let x = rx0 + 3; x <= rx1 - 3; x += 6) {
      clampBox(g, x, BELFRY_EAVE_Y - 2, rz0 + 1, x + 1, BELFRY_EAVE_Y - 1, bz0, P.oakFreshFlat);
      clampBox(g, x, BELFRY_EAVE_Y - 2, bz1, x + 1, BELFRY_EAVE_Y - 1, rz1 - 1, P.oakFreshFlat);
    }
    for (let z = rz0 + 3; z <= rz1 - 3; z += 6) {
      clampBox(g, rx0 + 1, BELFRY_EAVE_Y - 2, z, bx0, BELFRY_EAVE_Y - 1, z + 1, P.oakFreshFlat);
      clampBox(g, bx1, BELFRY_EAVE_Y - 2, z, rx1 - 1, BELFRY_EAVE_Y - 1, z + 1, P.oakFreshFlat);
    }
  }

  for (let z = rz0; z <= rz1; z += 1) {
    for (let x = rx0; x <= rx1; x += 1) {
      const u = Math.abs(x - bcx) / halfRX;
      const v = Math.abs(z - bcz) / halfRZ;
      const t = Math.max(u, v);
      if (t > 1.01) continue;
      const kick = Math.round(2.5 * Math.pow(t, 4));
      const h = BELFRY_EAVE_Y + Math.round(roofRise * Math.max(0, 1 - t)) + kick;
      const hipRidge = Math.abs(u - v) < 0.08;
      const col = hipRidge ? P.roofOakTrim : (Math.floor((x + z) / 5) % 2 === 0 ? P.roofSlate : P.roofSlateAlt);
      clampBox(g, x, Math.max(BELFRY_EAVE_Y, h - 2), z, x, h, z, col);
    }
  }
  clampBox(g, bcx - 3, 208, bcz - 3, bcx + 3, 209, bcz + 3, P.bronzeDark, 'forged_metal');
  clampBox(g, bcx - 1, 210, bcz - 1, bcx + 1, 212, bcz + 1, P.bronze, 'forged_metal');
  clampBox(g, bcx, 212, bcz, bcx, 215, bcz, P.bronzeBright, 'forged_metal');
  clampBox(g, bcx - 2, 213, bcz, bcx + 2, 213, bcz, P.bronzeBright, 'forged_metal');
  clampBox(g, bcx, 213, bcz - 2, bcx, 213, bcz + 2, P.bronzeBright, 'forged_metal');

  // =========================================================================
  // 7. SOLID-CRIBBED EVEN-ALIGNED MULTI-STORY STAIRS (rise=2, run=3, w=16)
  // =========================================================================
  // Helper: 21-step solid-cribbed flight along Z
  const buildFlightZ = (x0, x1, baseFloorY, topFloorY, startZ, dirZ, maxHeadY) => {
    const steps = 21;
    const zMin = dirZ < 0 ? startZ - steps * 3 + 1 : startZ;
    const zMax = dirZ < 0 ? startZ : startZ + steps * 3 - 1;
    // Cut stairwell opening in upper slab
    g.clearBox(x0, topFloorY - 3, zMin, x1, topFloorY + 2, zMax);
    for (let s = 0; s < steps; s += 1) {
      const sy = baseFloorY + (s + 1) * 2; // ends flush at topFloorY
      const szA = startZ + dirZ * (s * 3);
      const szB = szA + dirZ * 2;
      const za = Math.min(szA, szB);
      const zb = Math.max(szA, szB);
      // Solid cribbing from base floor up to sy-1, oak plank tread at sy
      clampBox(g, x0, baseFloorY + 1, za, x1, sy - 1, zb, P.oakDark);
      clampBox(g, x0, sy, za, x1, sy, zb, P.oakPlank);
      // Clear >=38 voxels headroom above every tread
      g.clearBox(x0, sy + 1, za, x1, Math.min(maxHeadY, sy + 40), zb);
    }
  };

  // 1F -> 2F staircase along East wall (x=100..115, z=99..37 going north)
  buildFlightZ(100, 115, FLOOR1_Y, FLOOR2_Y, 99, -1, FLOOR3_Y - 3);
  if (!isFar) {
    clampBox(g, 99, FLOOR2_Y + 1, 37, 99, FLOOR2_Y + 10, 100, P.oakDarkFlat);
    clampBox(g, 99, FLOOR2_Y + 1, 100, 115, FLOOR2_Y + 10, 100, P.oakDarkFlat);
  }

  // 2F -> 3F staircase along West wall (x=27..42, z=37..99 going south)
  buildFlightZ(27, 42, FLOOR2_Y, FLOOR3_Y, 37, 1, FLOOR4_Y - 3);
  if (!isFar) {
    clampBox(g, 43, FLOOR3_Y + 1, 36, 43, FLOOR3_Y + 10, 99, P.oakDarkFlat);
    clampBox(g, 27, FLOOR3_Y + 1, 36, 43, FLOOR3_Y + 10, 36, P.oakDarkFlat);
  }

  // 3F -> 4F staircase along East wall (x=100..115, z=99..37 going north) onto open 4F battlement deck
  buildFlightZ(100, 115, FLOOR3_Y, FLOOR4_Y, 99, -1, 210);
  // 4F hatch guardrail ONLY on west (x=99) & south (z=100), leaving north exit (z=36) 100% open!
  if (!isFar) {
    clampBox(g, 99, FLOOR4_Y + 1, 37, 99, FLOOR4_Y + 11, 100, P.oakDarkFlat);
    clampBox(g, 99, FLOOR4_Y + 1, 100, 115, FLOOR4_Y + 11, 100, P.oakDarkFlat);
  }

  // 1F North-West Guard Hearth & True Hollow Flue
  clampBox(g, 34, FLOOR1_Y + 1, 16, 52, 34, 28, P.oldStoneDark);
  g.clearBox(38, FLOOR1_Y + 2, 20, 48, 26, 30);
  clampBox(g, 40, FLOOR1_Y + 2, 21, 46, FLOOR1_Y + 4, 24, P.hearthGlow, 'emissive_lamp');
  clampBox(g, 33, 28, 18, 53, 31, 29, P.freshAshlarFlat);
  g.clearBox(41, 18, 12, 45, 152, 16);

  // Furnishings positioned strictly in central bays with >=14-cell perimeter aisles
  if (!isFar) {
    clampBox(g, 58, FLOOR1_Y + 1, 58, 82, FLOOR1_Y + 8, 74, P.oakDarkFlat);
    g.clearBox(61, FLOOR1_Y + 1, 61, 79, FLOOR1_Y + 6, 71);
    clampBox(g, 62, FLOOR1_Y + 9, 62, 78, FLOOR1_Y + 9, 70, P.parchment);

    clampBox(g, 64, FLOOR2_Y + 1, 56, 82, FLOOR2_Y + 10, 68, P.oakFreshFlat);
    clampBox(g, 65, FLOOR2_Y + 1, 57, 81, FLOOR2_Y + 2, 67, P.iron, 'forged_metal');

    clampBox(g, 58, FLOOR3_Y + 1, 58, 84, FLOOR3_Y + 8, 76, P.oakFreshFlat);
    g.clearBox(61, FLOOR3_Y + 1, 61, 81, FLOOR3_Y + 6, 73);
    clampBox(g, 62, FLOOR3_Y + 9, 62, 80, FLOOR3_Y + 9, 72, P.parchment);
  }

  // Re-assert clear portals, landings, and hollow flue
  g.clearBox(56, FLOOR1_Y + 1, d - 7, 85, FLOOR2_Y - 3, d + 4);
  g.clearBox(52, FLOOR4_Y + 1, bz1 - 4, 73, 176, bz1 + 2);
  g.clearBox(41, 18, 12, 45, 152, 16);
  // Clear 4F north landing directly outside 3F->4F stair exit
  g.clearBox(96, FLOOR4_Y + 1, 20, 118, 190, 36);

  g.pruneFloatingVoxels({ policy: 'ground' });
  ctx.inspectGrid?.(g, 'root');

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
      return Object.freeze({
        position: local(vx, gs.v, vz),
        rotation: Object.freeze(side ? [0, r4(Math.PI * 0.5), 0] : [0, 0, 0]),
        size: Object.freeze(gs.size),
        tint: gs.tint,
      });
    })
  );

  const clothParts = Object.freeze(
    clothSpecs.map((cs, idx) =>
      Object.freeze({
        position: local(cs.pos[0], cs.pos[1], cs.pos[2]),
        rotation: Object.freeze((cs.rotation ?? [0, 0, 0]).map((v) => r4(v))),
        size: Object.freeze(cs.size),
        tint: cs.tint,
        pin: cs.pin,
        amplitude: cs.amplitude,
        phase: r3(idx * 0.83),
      })
    )
  );

  return finish(activeId, g, ctx, {
    facadePlan,
    interiorMeta,
    glassPanes,
    clothParts,
    groundOffsetY: 0,
  });
}

export default Object.freeze({
  id,
  entryId,
  facadePlan,
  interiorMeta,
  spec,
  build,
});

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0,1,2]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[9,11.75,8.875],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-1.642,0,-1.879],"yaw":0,"sizeM":[1.8,1.8,0.4],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-1.642,0,0],"yaw":0,"sizeM":[0.99,3.3333,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_primary_f1_f2","kind":"stair","at":[-1.642,3.1333,0],"yaw":0,"sizeM":[0.99,3.3333,3.27],"options":["stair_plan_primary_f1_f2_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[0,0,-1.879],"yaw":0,"sizeM":[3.27,3.3333,0.99],"options":["stair_plan_alt_f0_f1_flight"]},{"id":"stair_plan_alt_f1_f2","kind":"stair","at":[0,3.1333,-1.879],"yaw":0,"sizeM":[3.27,3.3333,0.99],"options":["stair_plan_alt_f1_f2_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,3.1333,1.14]]},{"id":"stair_plan_primary_f1_f2_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,3.1333,1.14]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_gate_hall","floorId":0,"kind":"hall","x":-1.642,"z":0,"hx":1.758,"hz":3.3375,"floorY":0,"ceiling":2.9533},{"roomId":"f0_guard_room","floorId":0,"kind":"guard","x":1.778,"z":-1.5452,"hx":1.622,"hz":1.7923,"floorY":0,"ceiling":2.9533},{"roomId":"f0_armory_store","floorId":0,"kind":"storage","x":1.778,"z":1.8123,"hx":1.622,"hz":1.5253,"floorY":0,"ceiling":2.9533},{"roomId":"f1_watch_deck","floorId":1,"kind":"hall","x":-1.642,"z":0,"hx":1.758,"hz":3.3375,"floorY":3.1333,"ceiling":2.9533},{"roomId":"f1_captain_office","floorId":1,"kind":"office","x":1.778,"z":0,"hx":1.622,"hz":3.3375,"floorY":3.1333,"ceiling":2.9533},{"roomId":"f2_signal_chamber","floorId":2,"kind":"observatory","x":-1.642,"z":0,"hx":1.758,"hz":3.3375,"floorY":6.2666,"ceiling":2.9533},{"roomId":"f2_lookout_loft","floorId":2,"kind":"guard","x":1.778,"z":0,"hx":1.622,"hz":3.3375,"floorY":6.2666,"ceiling":2.9533}],"connectors":[{"id":"door_plan_primary_f0_0_1","kind":"doorway","from":"f0_gate_hall","to":"f0_guard_room","points":[[-0.5872,0,-1.5452],[0.8048,0,-1.5452]]},{"id":"door_plan_primary_f0_1_2","kind":"doorway","from":"f0_guard_room","to":"f0_armory_store","points":[[1.778,0,-0.4698],[1.778,0,0.8971]]},{"id":"door_plan_primary_f1_0_1","kind":"doorway","from":"f1_watch_deck","to":"f1_captain_office","points":[[-0.5872,3.1333,0],[0.8048,3.1333,0]]},{"id":"door_plan_primary_f2_0_1","kind":"doorway","from":"f2_signal_chamber","to":"f2_lookout_loft","points":[[-0.5872,6.2666,0],[0.8048,6.2666,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_gate_hall","to":"f1_watch_deck"},{"id":"stair_plan_primary_f1_f2","kind":"stair","from":"f1_watch_deck","to":"f2_signal_chamber"}],"targets":[{"id":"target_f0_gate_hall","kind":"room","at":[-1.642,0,0]},{"id":"target_f0_guard_room","kind":"room","at":[1.778,0,-1.5452]},{"id":"target_f0_armory_store","kind":"room","at":[1.778,0,1.8123]},{"id":"target_f1_watch_deck","kind":"room","at":[-1.642,3.1333,0]},{"id":"target_f1_captain_office","kind":"room","at":[1.778,3.1333,0]},{"id":"target_f2_signal_chamber","kind":"room","at":[-1.642,6.2666,0]},{"id":"target_f2_lookout_loft","kind":"room","at":[1.778,6.2666,0]}],"parts":[{"id":"finish_trim","roomId":"f0_gate_hall"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[-1.14,0,0],[1.14,3.1333,0]]},{"id":"stair_plan_alt_f1_f2_flight","kind":"stair","widthM":0.95,"points":[[-1.14,0,0],[1.14,3.1333,0]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_gate_hall","floorId":0,"kind":"hall","x":0,"z":-1.879,"hx":3.4,"hz":1.4585,"floorY":0,"ceiling":2.9533},{"roomId":"f0_guard_room","floorId":0,"kind":"guard","x":-1.846,"z":1.4785,"hx":1.554,"hz":1.859,"floorY":0,"ceiling":2.9533},{"roomId":"f0_armory_store","floorId":0,"kind":"storage","x":1.574,"z":1.4785,"hx":1.826,"hz":1.859,"floorY":0,"ceiling":2.9533},{"roomId":"f1_watch_deck","floorId":1,"kind":"hall","x":0,"z":-1.879,"hx":3.4,"hz":1.4585,"floorY":3.1333,"ceiling":2.9533},{"roomId":"f1_captain_office","floorId":1,"kind":"office","x":0,"z":1.4785,"hx":3.4,"hz":1.859,"floorY":3.1333,"ceiling":2.9533},{"roomId":"f2_signal_chamber","floorId":2,"kind":"observatory","x":0,"z":-1.879,"hx":3.4,"hz":1.4585,"floorY":6.2666,"ceiling":2.9533},{"roomId":"f2_lookout_loft","floorId":2,"kind":"guard","x":0,"z":1.4785,"hx":3.4,"hz":1.859,"floorY":6.2666,"ceiling":2.9533}],"connectors":[{"id":"door_plan_alt_f0_0_1","kind":"doorway","from":"f0_gate_hall","to":"f0_guard_room","points":[[-1.846,0,-1.0039],[-1.846,0,0.3631]]},{"id":"door_plan_alt_f0_1_2","kind":"doorway","from":"f0_guard_room","to":"f0_armory_store","points":[[-0.9136,0,1.4785],[0.4784,0,1.4785]]},{"id":"door_plan_alt_f1_0_1","kind":"doorway","from":"f1_watch_deck","to":"f1_captain_office","points":[[0,3.1333,-1.0039],[0,3.1333,0.3631]]},{"id":"door_plan_alt_f2_0_1","kind":"doorway","from":"f2_signal_chamber","to":"f2_lookout_loft","points":[[0,6.2666,-1.0039],[0,6.2666,0.3631]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_gate_hall","to":"f1_watch_deck"},{"id":"stair_plan_alt_f1_f2","kind":"stair","from":"f1_watch_deck","to":"f2_signal_chamber"}],"targets":[{"id":"target_f0_gate_hall","kind":"room","at":[0,0,-1.879]},{"id":"target_f0_guard_room","kind":"room","at":[-1.846,0,1.4785]},{"id":"target_f0_armory_store","kind":"room","at":[1.574,0,1.4785]},{"id":"target_f1_watch_deck","kind":"room","at":[0,3.1333,-1.879]},{"id":"target_f1_captain_office","kind":"room","at":[0,3.1333,1.4785]},{"id":"target_f2_signal_chamber","kind":"room","at":[0,6.2666,-1.879]},{"id":"target_f2_lookout_loft","kind":"room","at":[0,6.2666,1.4785]}],"parts":[{"id":"finish_trim","roomId":"f0_gate_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

function _s2w6BaseBuild(...args) {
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

// [s2w6-upgrade] Pure-data Wave 6 interface upgrade (zero geometry rewrite)
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0.8125,"z":5.1563},"yaw":0},"contactLocal":{"position":{"x":0,"y":0.8125,"z":4.2563},"yaw":0},"exitLocal":{"position":{"x":0,"y":0.8125,"z":5.1563},"yaw":3.1416}},{"id":"sock_site_inscription_clue","kind":"clue","approachLocal":{"position":{"x":-0.7987,"y":1.7125,"z":0.1712},"yaw":3.1416},"contactLocal":{"position":{"x":-0.7987,"y":1.7125,"z":-0.5288},"yaw":3.1416},"exitLocal":{"position":{"x":-0.7987,"y":1.7125,"z":0.1712},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":0.9319,"y":0.8125,"z":-0.0931},"yaw":3.1416},"contactLocal":{"position":{"x":0.9319,"y":0.8125,"z":-0.7931},"yaw":3.1416},"exitLocal":{"position":{"x":0.9319,"y":0.8125,"z":-0.0931},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":2.2125,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":2.2125,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":2.2125,"z":0.65},"yaw":3.1416}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0.8125,4.2563]},{"id":"site_inscription_clue","kind":"clue","socket":"sock_site_inscription_clue","at":[-0.7987,1.7125,-0.5288]},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[0.9319,0.8125,-0.7931],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,2.2125,0]}]});
export const kineticParts = Object.freeze([]);
export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = _s2w6BaseBuild(...args);
  if (handle && typeof handle === 'object') {
    handle.atomicSpec = atomicSpec;
    if (Array.isArray(handle.glassPanes) && handle.glassPanes.length) {
      handle.glassPanes = handle.glassPanes.map((gp) => {
        const rawP = Array.isArray(gp.position) ? gp.position : (Array.isArray(gp.pos) ? gp.pos : (Array.isArray(gp.center) ? gp.center : (Array.isArray(gp.origin) ? gp.origin : (Number.isFinite(gp.cx) && Number.isFinite(gp.cy) && Number.isFinite(gp.cz) ? [gp.cx, gp.cy, gp.cz] : (Number.isFinite(gp.x) && Number.isFinite(gp.y) && Number.isFinite(gp.z) ? [gp.x, gp.y, gp.z] : [0, 1.5, 0])))));
        const pos = [0, 1, 2].map((i) => (Number.isFinite(rawP[i]) ? rawP[i] : (i === 1 ? 1.5 : 0)));
        const nrm = Array.isArray(gp.normal) && gp.normal.length >= 3 ? gp.normal : null;
        const s3 = Array.isArray(gp.size) && gp.size.length === 3 ? gp.size : null;
        const yaw = typeof gp.rotationY === 'number' ? gp.rotationY : (typeof gp.rotY === 'number' ? gp.rotY : (gp.axis === 'x' ? Math.PI / 2 : (nrm && (nrm[0] || nrm[2]) ? Math.atan2(nrm[0], nrm[2]) : (s3 && s3[0] <= s3[1] && s3[0] <= s3[2] ? Math.PI / 2 : 0))));
        const rawR = Array.isArray(gp.rotation) ? gp.rotation : (Array.isArray(gp.rot) ? gp.rot : [0, yaw, 0]);
        const rot = [0, 1, 2].map((i) => (Number.isFinite(rawR[i]) ? rawR[i] : 0));
        const sz = Array.isArray(gp.size) && gp.size.length === 2 ? gp.size : (s3 ? (s3[2] <= s3[0] && s3[2] <= s3[1] ? [s3[0], s3[1]] : (s3[0] <= s3[1] && s3[0] <= s3[2] ? [s3[2], s3[1]] : [s3[0], s3[2]])) : [gp.w ?? gp.width ?? 0.5, gp.h ?? gp.height ?? 0.7]);
        const tint = typeof gp.tint === 'number' && Number.isFinite(gp.tint) ? gp.tint : (typeof gp.color === 'number' && Number.isFinite(gp.color) ? gp.color : 0x8ea4a8);
        return gp.opacity !== undefined ? { position: pos, rotation: rot, size: sz, tint, opacity: gp.opacity } : { position: pos, rotation: rot, size: sz, tint };
      });
    }
    if (Array.isArray(handle.clothParts) && handle.clothParts.length) {
      handle.clothParts = handle.clothParts.map((cp) => {
        const rawP = Array.isArray(cp.position) ? cp.position : (Array.isArray(cp.pos) ? cp.pos : (Array.isArray(cp.center) ? cp.center : (Array.isArray(cp.origin) ? cp.origin : (Number.isFinite(cp.cx) && Number.isFinite(cp.cy) && Number.isFinite(cp.cz) ? [cp.cx, cp.cy, cp.cz] : (Number.isFinite(cp.x) && Number.isFinite(cp.y) && Number.isFinite(cp.z) ? [cp.x, cp.y, cp.z] : [0, 2.0, 0])))));
        const pos = [0, 1, 2].map((i) => (Number.isFinite(rawP[i]) ? rawP[i] : (i === 1 ? 2.0 : 0)));
        const nrm = Array.isArray(cp.normal) && cp.normal.length >= 3 ? cp.normal : null;
        const s3 = Array.isArray(cp.size) && cp.size.length === 3 ? cp.size : null;
        const yaw = typeof cp.rotationY === 'number' ? cp.rotationY : (typeof cp.rotY === 'number' ? cp.rotY : (cp.axis === 'x' ? Math.PI / 2 : (nrm && (nrm[0] || nrm[2]) ? Math.atan2(nrm[0], nrm[2]) : (s3 && s3[0] <= s3[1] && s3[0] <= s3[2] ? Math.PI / 2 : 0))));
        const rawR = Array.isArray(cp.rotation) ? cp.rotation : (Array.isArray(cp.rot) ? cp.rot : [0, yaw, 0]);
        const rot = [0, 1, 2].map((i) => (Number.isFinite(rawR[i]) ? rawR[i] : 0));
        const sz = Array.isArray(cp.size) && cp.size.length === 2 ? cp.size : (s3 ? (s3[2] <= s3[0] && s3[2] <= s3[1] ? [s3[0], s3[1]] : (s3[0] <= s3[1] && s3[0] <= s3[2] ? [s3[2], s3[1]] : [s3[0], s3[2]])) : [cp.w ?? cp.width ?? 0.45, cp.h ?? cp.height ?? 1.1]);
        const tint = typeof cp.tint === 'number' && Number.isFinite(cp.tint) ? cp.tint : (typeof cp.color === 'number' && Number.isFinite(cp.color) ? cp.color : 0x8b3a2e);
        const out = { position: pos, rotation: rot, size: sz, tint };
        const pin = cp.pin ?? cp.pinnedEdge;
        if (pin === 'top' || pin === 'left') out.pin = pin;
        if (typeof cp.amplitude === 'number' && Number.isFinite(cp.amplitude)) out.amplitude = cp.amplitude;
        if (typeof cp.phase === 'number' && Number.isFinite(cp.phase)) out.phase = cp.phase;
        return out;
      });
    }
    handle.interactionSockets = interactionSockets;
    handle.furnishingMeta = Object.freeze({ ...(handle.furnishingMeta && typeof handle.furnishingMeta === 'object' ? handle.furnishingMeta : {}), interactionSockets });
    if (Array.isArray(handle.kineticParts) && handle.kineticParts.length) {
      const childNames = new Set((handle.object3D?.children ?? []).map((c) => c?.name).filter(Boolean));
      const validModes = new Set(['rotate', 'oscillate', 'clock', 'gear', 'actuator', 'wind']);
      const validK = handle.kineticParts.filter((p) => p && typeof p.node === 'string' && validModes.has(p.mode) && childNames.has(p.node));
      if (validK.length !== handle.kineticParts.length) {
        handle.kineticMetadata = handle.kineticMetadata ?? handle.kineticParts;
        handle.kineticParts = validK;
      }
    } else if (!Array.isArray(handle.kineticParts)) {
      handle.kineticParts = kineticParts;
    }
  }
  return handle;
}
export const buildVisual = build;
