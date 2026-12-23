/**
 * @file src/content/packs/settlement_layouts/world_event_and_estate_blueprints/p4b_huntgear_tannery_branch.js
 * Phase 4 refined standalone building module for c9_blp_huntgear_tannery_branch (猎具鞣革分号 / Huntgear Tannery Branch).
 * Preserves the granite-and-timber hunter outfitter architecture, stone-arched front portico,
 * recessed shopfront bow windows, antler-and-boot forged sign, louvered 2F hide-drying loft,
 * rear stone tanning soak vat & hollow curing chimney flue, while providing a continuous
 * L-shaped even-aligned solid timber staircase (rise=2, run=4, width=16) connecting F1 and F2
 * across both LOD0 and LOD1 with zero detached cells and zero portal obstructions.
 */

import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c9_blp_huntgear_tannery_branch';
export const id = entryId;

const VOXEL_SIZE = 1 / 16; // 0.0625m exact ceiling for building
const DIM_X = 210; // 13.125m
const DIM_Y = 152; // 9.5m
const DIM_Z = 148; // 9.25m

export const facadePlan = Object.freeze({
  a: 18,
  b: 190,
  c: 24,
  d: 122,
  grade: 10,
  plate: 102,
});

const FLOOR1_Y = facadePlan.grade; // 10 (even) -> 0.625m
const FLOOR2_Y = 62;               // 62 (even) -> 3.875m (rise = 52 = 26 * 2)
const PLATE_Y = facadePlan.plate;  // 102 -> 6.375m

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([
    r3((FLOOR2_Y - 2 - FLOOR1_Y) * VOXEL_SIZE),
    r3((PLATE_Y - FLOOR2_Y) * VOXEL_SIZE),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'ground_huntgear_showroom',
      name: '一楼猎具陈列厅',
      floor: 1,
      floorYMeters: r3(FLOOR1_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 24, x1: 184, y0: 11, y1: 59, z0: 66, z1: 116 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'ground_tannery_workroom',
      name: '一楼后间熟革工坊',
      floor: 1,
      floorYMeters: r3(FLOOR1_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 24, x1: 184, y0: 11, y1: 59, z0: 30, z1: 65 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'rear_tanning_vat_apron',
      name: '后檐石砌浸皮槽廊',
      floor: 1,
      floorYMeters: r3(FLOOR1_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 98, x1: 184, y0: 11, y1: 52, z0: 6, z1: 23 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'second_hide_drying_loft',
      name: '二楼百叶晾革阁楼',
      floor: 2,
      floorYMeters: r3(FLOOR2_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 24, x1: 184, y0: 63, y1: 101, z0: 30, z1: 116 }),
      walkable: true,
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'stair_f1_to_f2_west_lshape',
      fromFloor: 1,
      toFloor: 2,
      boundsVoxels: Object.freeze({ x0: 24, x1: 93, y0: FLOOR1_Y, y1: FLOOR2_Y, z0: 42, z1: 103 }),
      direction: 'north_then_east',
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'main_south_portico_portal',
      face: 'front',
      floor: 1,
      clearWidthMeters: r3(39 * VOXEL_SIZE),
      clearHeightMeters: r3(49 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 85, x1: 123, y0: 11, y1: 59, z0: 116, z1: 138 }),
    }),
    Object.freeze({
      id: 'rear_tanning_vat_door',
      face: 'rear',
      floor: 1,
      clearWidthMeters: r3(24 * VOXEL_SIZE),
      clearHeightMeters: r3(42 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 76, x1: 99, y0: 11, y1: 52, z0: 18, z1: 30 }),
    }),
    Object.freeze({
      id: 'second_hoist_loft_door',
      face: 'front',
      floor: 2,
      clearWidthMeters: r3(24 * VOXEL_SIZE),
      clearHeightMeters: r3(32 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 92, x1: 115, y0: 64, y1: 95, z0: 116, z1: 126 }),
    }),
  ]),
  waterCavities: Object.freeze([
    Object.freeze({
      id: 'rear_stone_tanning_soak_vat',
      kind: 'tanning_soak_vat',
      bedYMeters: r4(4 * VOXEL_SIZE),
      rimYMeters: r4(16 * VOXEL_SIZE),
      surfaceYMeters: r4(13.5 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 118, x1: 168, y0: 4, y1: 15, z0: 8, z1: 20 }),
      rimBoundsVoxels: Object.freeze({ x0: 112, x1: 174, y0: 4, y1: 17, z0: 4, z1: 24 }),
    }),
  ]),
  flueChannels: Object.freeze([
    Object.freeze({
      id: 'rear_curing_stove_flue',
      hearthBoundsVoxels: Object.freeze({ x0: 42, x1: 62, y0: 11, y1: 32, z0: 25, z1: 40 }),
      boundsVoxels: Object.freeze({ x0: 50, x1: 54, y0: 16, y1: 146, z0: 16, z1: 20 }),
      hollow: true,
      hearthFloors: Object.freeze([0]),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '猎具鞣革分号',
  nameEn: 'Huntgear Tannery Branch',
  lore: '通风百叶阁楼专供悬挂熟革晾晒，底层石砌门廊陈列桦木弓架与鞍具木柜，门侧立鹿角猎靴铁艺招牌，后檐设浸皮石槽与烘干炉烟道。',
  category: 'building',
  baseClass: 'LeasablePremisesArchetypeBase',
  premisesCategory: 'artisan_workshop',
  polityId: 'marches_ironthorn',
  stories: 2,
  footprintW: 12.75,
  footprintD: 8.75,
  wallHeightM: 9.0,
  roofStyle: 'gable_louvered_eaves',
  massingTopology: 'rectangular_portico_rear_vat',
  signatureFeature: 'louvered_hide_drying_attic',
  voxelSizeMeters: VOXEL_SIZE,
  groundOffsetY: 0,
  build,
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

// Coarse-quantized painter keeps rich architectural tonal variation while keeping vertex count well under 220k
function coarsePaint(kind, base, step = 8) {
  const fn = paint(kind, base);
  return (x, y, z) =>
    fn(Math.floor(x / step) * step, Math.floor(y / step) * step, Math.floor(z / step) * step);
}

function addHangingLantern(g, cx, topY, cz, iron, brass, glow) {
  clampBox(g, cx, topY - 2, cz, cx, topY, cz, iron, 'forged_metal');
  clampBox(g, cx - 2, topY - 4, cz - 2, cx + 2, topY - 3, cz + 2, iron, 'forged_metal');
  clampBox(g, cx - 2, topY - 10, cz - 2, cx + 2, topY - 5, cz + 2, glow, 'emissive_lamp');
  for (const dx of [-2, 2]) {
    for (const dz of [-2, 2]) {
      clampBox(g, cx + dx, topY - 10, cz + dz, cx + dx, topY - 5, cz + dz, iron, 'forged_metal');
    }
  }
  clampBox(g, cx - 2, topY - 11, cz - 2, cx + 2, topY - 11, cz + 2, brass, 'forged_metal');
  clampBox(g, cx, topY - 12, cz, cx, topY - 12, cz, brass, 'forged_metal');
}

function addLouverBay(g, stamp, face, plane, u0, u1, v0, v1, P) {
  const side = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;

  const c0 = side ? [plane + sign * -5, v0 + 1, u0 + 1] : [u0 + 1, v0 + 1, plane + sign * -5];
  const c1 = side ? [plane + sign * 2, v1 - 1, u1 - 1] : [u1 - 1, v1 - 1, plane + sign * 2];
  g.clearBox(
    Math.min(c0[0], c1[0]),
    Math.min(c0[1], c1[1]),
    Math.min(c0[2], c1[2]),
    Math.max(c0[0], c1[0]),
    Math.max(c0[1], c1[1]),
    Math.max(c0[2], c1[2])
  );

  // Inner shadow backing anchored directly into surrounding wall & frame (zero detached cells)
  stamp(u0, v0, -4, u1, v1, -4, P.timberDeep);

  // Outer timber frame posts, sill, and header
  stamp(u0 - 1, v0, -3, u0 + 1, v1, 2, P.timberDarkFlat);
  stamp(u1 - 1, v0, -3, u1 + 1, v1, 2, P.timberDarkFlat);
  stamp(u0 - 2, v0 - 2, -3, u1 + 2, v0, 3, P.timberMidFlat);
  stamp(u0 - 2, v1, -3, u1 + 2, v1 + 2, 3, P.timberDarkFlat);

  // Center vertical mullion post
  const uMid = Math.round((u0 + u1) * 0.5);
  stamp(uMid - 1, v0 + 1, -3, uMid, v1 - 1, 1, P.timberDarkFlat);

  // Deeply projecting horizontal louver slats angled outward every 4 voxels
  for (let v = v0 + 3; v <= v1 - 3; v += 4) {
    stamp(u0 + 1, v + 1, -2, u1 - 1, v + 1, 0, P.timberWarmFlat);
    stamp(u0 + 1, v, 0, u1 - 1, v, 2, P.louverCedar);
  }
}

function addShopBowWindow(g, stamp, face, plane, uCenter, vBase, halfW, height, P, glassSpecs) {
  const side = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const u0 = uCenter - halfW;
  const u1 = uCenter + halfW;
  const v1 = vBase + height;

  const c0 = side ? [plane + sign * -6, vBase, u0] : [u0, vBase, plane + sign * -6];
  const c1 = side ? [plane + sign * 3, v1, u1] : [u1, v1, plane + sign * 3];
  g.clearBox(
    Math.min(c0[0], c1[0]),
    Math.min(c0[1], c1[1]),
    Math.min(c0[2], c1[2]),
    Math.max(c0[0], c1[0]),
    Math.max(c0[1], c1[1]),
    Math.max(c0[2], c1[2])
  );

  // Bow projection stone apron and timber sill
  stamp(u0 - 2, vBase - 4, -2, u1 + 2, vBase - 2, 3, P.stoneTrim);
  stamp(u0 - 3, vBase - 2, -2, u1 + 3, vBase - 1, 4, P.timberDarkFlat);
  for (const cu of [u0 - 1, uCenter, u1 + 1]) {
    stamp(cu - 1, vBase - 7, 0, cu + 1, vBase - 4, 2, P.stoneTrim);
  }

  // Projecting bow window hood lintel with slate drip cap
  stamp(u0 - 3, v1 + 1, -2, u1 + 3, v1 + 3, 4, P.timberDarkFlat);
  stamp(u0 - 4, v1 + 4, 0, u1 + 4, v1 + 5, 5, P.roofSlateFlat);

  // Side timber jambs & projecting bow cheeks
  stamp(u0 - 2, vBase, -2, u0, v1, 3, P.timberDarkFlat);
  stamp(u1, vBase, -2, u1 + 2, v1, 3, P.timberDarkFlat);

  // Recessed warm display backing glow anchored directly to jambs/sill/header at d = -2 (zero detached cells!)
  const vMid = Math.round((vBase + v1) * 0.5);
  stamp(u0 + 1, vBase, -2, u1 - 1, v1, -2, P.warmGlow, 'emissive_lamp');

  // Timber mullions and transoms creating 6-pane bow shopfront
  const stepU = Math.max(6, Math.round((u1 - u0) / 3));
  for (let u = u0 + stepU; u < u1 - 2; u += stepU) {
    stamp(u, vBase, -1, u + 1, v1, 2, P.timberMidFlat);
  }
  stamp(u0 + 1, vMid, -1, u1 - 1, vMid + 1, 2, P.timberMidFlat);
  stamp(u0 + 1, vBase + 1, 1, u1 - 1, vBase + 2, 3, P.timberWarmFlat);
  stamp(u0 + 1, v1 - 1, 1, u1 - 1, v1, 3, P.timberWarmFlat);

  glassSpecs.push({
    face,
    plane,
    u: uCenter,
    v: vBase + height * 0.5,
    d: 2.2,
    size: [r3((u1 - u0 - 1) * VOXEL_SIZE), r3((height - 1) * VOXEL_SIZE)],
    tint: 0xd8d0b8,
  });
}

function addSideWindowBay(g, stamp, face, plane, uCenter, vBase, halfW, height, P, glassSpecs) {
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

  // Recessed warm lantern glow anchored directly to sill, header, and jambs at d = -2 (zero detached cells!)
  stamp(u0 + 1, vBase, -2, u1 - 1, v1, -2, P.warmGlow, 'emissive_lamp');

  // Deep timber frame, stone sill, and lintel
  stamp(u0 - 2, vBase - 2, -2, u1 + 2, vBase - 1, 3, P.stoneTrim);
  stamp(u0 - 2, v1 + 1, -2, u1 + 2, v1 + 3, 3, P.timberDarkFlat);
  stamp(u0 - 2, vBase, -2, u0, v1, 2, P.timberDarkFlat);
  stamp(u1, vBase, -2, u1 + 2, v1, 2, P.timberDarkFlat);

  // Mullions and shutters
  stamp(uCenter, vBase, -1, uCenter, v1, 1, P.timberMidFlat);
  const vMid = Math.round((vBase + v1) * 0.5);
  stamp(u0 + 1, vMid, -1, u1 - 1, vMid, 1, P.timberMidFlat);

  // Hinged dark-leather-brown wooden shutters flanking the jambs
  for (const s of [-1, 1]) {
    const su0 = s < 0 ? u0 - 6 : u1 + 3;
    const su1 = s < 0 ? u0 - 3 : u1 + 6;
    stamp(su0, vBase + 1, 1, su1, v1 - 1, 2, P.shutterBark);
    stamp(su0, vBase + 3, 2, su1, vBase + 4, 3, P.ironDark, 'forged_metal');
    stamp(su0, v1 - 4, 2, su1, v1 - 3, 3, P.ironDark, 'forged_metal');
  }

  glassSpecs.push({
    face,
    plane,
    u: uCenter,
    v: vBase + height * 0.5,
    d: -0.5,
    size: [r3((u1 - u0 - 1) * VOXEL_SIZE), r3((height - 1) * VOXEL_SIZE)],
    tint: 0xd4c9ae,
  });
}

function addAntlerAndBootSign(g, anchorX, anchorY, anchorZ, P) {
  clampBox(g, anchorX - 2, anchorY - 5, anchorZ - 1, anchorX + 1, anchorY + 9, anchorZ + 2, P.ironDark, 'forged_metal');
  clampBox(g, anchorX + 1, anchorY + 5, anchorZ, anchorX + 16, anchorY + 7, anchorZ + 1, P.ironDark, 'forged_metal');
  clampBox(g, anchorX + 15, anchorY + 4, anchorZ, anchorX + 17, anchorY + 8, anchorZ + 1, P.brassAccent, 'forged_metal');
  for (let i = 0; i <= 10; i += 1) {
    clampBox(g, anchorX + 1 + i, anchorY - 4 + i, anchorZ, anchorX + 2 + i, anchorY - 3 + i, anchorZ + 1, P.ironDark, 'forged_metal');
  }

  const midX = anchorX + 9;
  clampBox(g, midX - 1, anchorY + 7, anchorZ, midX + 1, anchorY + 9, anchorZ + 1, P.antlerBone);
  for (const dir of [-1, 1]) {
    for (let s = 1; s <= 6; s += 1) {
      const ax = midX + dir * (1 + s);
      const ay = anchorY + 8 + Math.round(s * 0.9);
      clampBox(g, ax, ay, anchorZ, ax, ay + 1, anchorZ + 1, P.antlerBone);
      if (s === 3 || s === 5) {
        clampBox(g, ax, ay + 1, anchorZ, ax, ay + 4, anchorZ + 1, P.antlerTip);
      }
    }
  }

  clampBox(g, anchorX + 5, anchorY + 2, anchorZ, anchorX + 5, anchorY + 4, anchorZ + 1, P.ironDark, 'forged_metal');
  clampBox(g, anchorX + 13, anchorY + 2, anchorZ, anchorX + 13, anchorY + 4, anchorZ + 1, P.ironDark, 'forged_metal');

  clampBox(g, anchorX + 3, anchorY - 7, anchorZ, anchorX + 15, anchorY + 1, anchorZ + 1, P.timberWarmFlat);
  clampBox(g, anchorX + 2, anchorY - 8, anchorZ, anchorX + 16, anchorY - 7, anchorZ + 1, P.ironDark, 'forged_metal');
  clampBox(g, anchorX + 2, anchorY + 1, anchorZ, anchorX + 16, anchorY + 2, anchorZ + 1, P.ironDark, 'forged_metal');

  clampBox(g, anchorX + 8, anchorY - 10, anchorZ, anchorX + 10, anchorY - 8, anchorZ + 1, P.brassAccent, 'forged_metal');
  clampBox(g, anchorX + 7, anchorY - 17, anchorZ, anchorX + 10, anchorY - 11, anchorZ + 1, P.leatherTan);
  clampBox(g, anchorX + 7, anchorY - 19, anchorZ, anchorX + 14, anchorY - 16, anchorZ + 1, P.leatherDark);
  clampBox(g, anchorX + 6, anchorY - 20, anchorZ, anchorX + 14, anchorY - 19, anchorZ + 1, P.timberDeep);
}

function _buildRoomKitBase(idOrCtx = {}, maybeCtx) {
  const ctx = (typeof idOrCtx === 'string' ? maybeCtx : idOrCtx) || {};
  const resolvedId = typeof idOrCtx === 'string' ? idOrCtx : (ctx.id || entryId);

  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);

  // Highland granite, seasoned oak, warm plaster, cured leather, and slate shingle palette
  const P = {
    granite: coarsePaint('ashlar', 0x6f6e68, 8),
    graniteDark: coarsePaint('ashlar', 0x4f4e49, 8),
    graniteFlat: 0x6a6963,
    stoneTrim: 0x87847a,
    mortar: 0x3f3e3a,
    keystone: 0x9c9688,
    plaster: coarsePaint('plaster', 0xd7ccb6, 8),
    plasterLower: coarsePaint('plaster', 0xc7baa1, 8),
    plasterFlat: 0xd4c8b2,
    timberDark: coarsePaint('timber', 0x432f21, 8),
    timberDarkFlat: 0x422e20,
    timberMidFlat: 0x5c3f2a,
    timberWarm: coarsePaint('timber', 0x7b5435, 8),
    timberWarmFlat: 0x785234,
    louverCedar: 0x8d633f,
    timberDeep: 0x2a1d15,
    shutterBark: 0x563924,
    floorFlag: coarsePaint('ashlar', 0x615d55, 8),
    floorPlank: coarsePaint('timber', 0x6f4d32, 8),
    birchWood: 0xc9b084,
    leatherTan: 0xa66f3a,
    leatherSaddle: 0x874c26,
    leatherDark: 0x5d321c,
    hideCream: 0xd8c39b,
    roofSlate: coarsePaint('tile', 0x424a52, 8),
    roofSlateFlat: 0x404850,
    roofRidge: 0x2f353b,
    ironDark: 0x2d3035,
    brassAccent: 0xb98c3e,
    copperTrim: 0x627c72,
    antlerBone: 0xe2d8c2,
    antlerTip: 0xf0e8d4,
    hearthBrick: coarsePaint('ashlar', 0x874937, 8),
    emberGlow: 0xff8a30,
    warmGlow: 0xffcf78,
    bannerForest: 0x2e5339,
    bannerRusset: 0x8c3c28,
    hideBannerOchre: 0xb57d3e,
  };

  const { a, b, c, d, grade, plate } = facadePlan;
  const frontWall = wallFrame(g, 'front', d);
  const rearWall = wallFrame(g, 'rear', c);
  const leftWall = wallFrame(g, 'left', a);
  const rightWall = wallFrame(g, 'right', b);

  const glassSpecs = [];
  const clothSpecs = [];

  // =========================================================================
  // 1. SOLID GROUNDED FOUNDATION (y = 0..grade) & SITE PLINTH
  // =========================================================================
  clampBox(g, a - 4, 0, c - 4, b + 4, 4, d + 4, P.graniteDark);
  clampBox(g, a - 2, 5, c - 2, b + 2, grade, d + 2, P.granite);

  // Front stone portico podium and stepped granite entry stairs (z = d+2..145)
  clampBox(g, 72, 0, d + 2, 136, grade, 137, P.granite);
  clampBox(g, 76, 0, 138, 132, 7, 140, P.graniteDark);
  clampBox(g, 80, 0, 141, 128, 4, 143, P.granite);
  clampBox(g, 82, 0, 144, 126, 2, 145, P.stoneTrim);

  // Flanking stone garden plinths beneath front bow windows
  clampBox(g, 20, 0, d + 2, 70, 6, d + 6, P.graniteDark);
  clampBox(g, 138, 0, d + 2, 188, 6, d + 6, P.graniteDark);

  // Rear stone tanning soak-vat apron foundation (x = 96..184, z = 4..c)
  clampBox(g, 96, 0, 4, 184, grade, c, P.graniteDark);
  g.clearBox(118, 4, 8, 168, 22, 20);
  // Raised stepped stone rim around soak vat (y = 4..17)
  clampBox(g, 112, 4, 4, 174, 15, 7, P.granite);
  clampBox(g, 112, 4, 21, 174, 15, 24, P.granite);
  clampBox(g, 112, 4, 4, 117, 15, 24, P.granite);
  clampBox(g, 169, 4, 4, 174, 15, 24, P.granite);
  clampBox(g, 111, 16, 4, 175, 17, 7, P.stoneTrim);
  clampBox(g, 111, 16, 21, 175, 17, 23, P.stoneTrim);
  clampBox(g, 111, 16, 4, 117, 17, 23, P.stoneTrim);
  clampBox(g, 169, 16, 4, 175, 17, 23, P.stoneTrim);

  // Rear left chimney & curing stove foundation pad
  clampBox(g, 38, 0, 11, 66, grade, c, P.graniteDark);

  // =========================================================================
  // 2. MAIN STRUCTURAL SHELL (1F STONE + 2F TIMBER-AND-PLASTER LOFT)
  // =========================================================================
  clampBox(g, a, grade, c, b, FLOOR2_Y, c + 4, P.granite);
  clampBox(g, a, grade, d - 4, b, FLOOR2_Y, d, P.granite);
  clampBox(g, a, grade, c, a + 4, FLOOR2_Y, d, P.granite);
  clampBox(g, b - 4, grade, c, b, FLOOR2_Y, d, P.granite);

  clampBox(g, a, FLOOR2_Y, c, b, plate, c + 4, P.plaster);
  clampBox(g, a, FLOOR2_Y, d - 4, b, plate, d, P.plaster);
  clampBox(g, a, FLOOR2_Y, c, a + 4, plate, d, P.plaster);
  clampBox(g, b - 4, FLOOR2_Y, c, b, plate, d, P.plaster);

  // Interior floor finishes
  clampBox(g, a + 5, grade - 1, c + 5, b - 5, grade, d - 5, P.floorFlag);
  // Second floor slab (y = 60..62)
  clampBox(g, a + 5, FLOOR2_Y - 2, c + 5, b - 5, FLOOR2_Y, d - 5, P.floorPlank);
  // Exposed heavy ceiling joists under 2nd floor
  for (let jx = a + 12; jx <= b - 12; jx += 18) {
    clampBox(g, jx - 1, FLOOR2_Y - 4, c + 5, jx + 1, FLOOR2_Y - 3, d - 5, P.timberDarkFlat);
  }

  // =========================================================================
  // 3. FOUR-SIDE ARCHITECTURAL RELIEF, PIERS, RUSTICATION & LOUVERED ATTIC
  // =========================================================================
  for (const [wall, uMin, uMax] of [
    [frontWall, a, b],
    [rearWall, a, b],
    [leftWall, c, d],
    [rightWall, c, d],
  ]) {
    wall(uMin, grade, 1, uMax, grade + 2, 3, P.stoneTrim);
    wall(uMin, grade + 5, 1, uMax, grade + 7, 2, P.graniteDark);
    wall(uMin, grade + 11, 1, uMax, grade + 13, 2, P.stoneTrim);

    wall(uMin - 1, FLOOR2_Y - 3, 1, uMax + 1, FLOOR2_Y - 2, 2, P.stoneTrim);
    wall(uMin - 2, FLOOR2_Y - 1, 1, uMax + 2, FLOOR2_Y + 2, 4, P.timberDarkFlat);
    for (let u = uMin + 6; u <= uMax - 6; u += 16) {
      wall(u - 1, FLOOR2_Y - 6, 1, u + 1, FLOOR2_Y - 2, 3, P.timberMidFlat);
    }

    wall(uMin - 2, plate - 3, 1, uMax + 2, plate, 4, P.timberDarkFlat);
    for (let u = uMin + 6; u <= uMax - 6; u += 14) {
      wall(u - 1, plate - 7, 1, u + 1, plate - 4, 3, P.timberMidFlat);
    }

    for (const cu of [uMin, uMax]) {
      const s = cu === uMin ? 1 : -1;
      for (let qy = grade + 2; qy < FLOOR2_Y - 6; qy += 8) {
        wall(cu, qy, 1, cu + s * 6, qy + 3, 3, P.stoneTrim);
        wall(cu, qy + 4, 1, cu + s * 4, qy + 7, 2, P.graniteFlat);
      }
      wall(cu, FLOOR2_Y + 2, 1, cu + s * 4, plate - 3, 3, P.timberDarkFlat);
    }
  }

  // --- FRONT FACADE (South, z = d = 122) ---
  steppedPier(frontWall, { center: 79, base: grade, spring: 46, half: 4, stone: P.graniteFlat, trim: P.stoneTrim });
  steppedPier(frontWall, { center: 129, base: grade, spring: 46, half: 4, stone: P.graniteFlat, trim: P.stoneTrim });

  const porticoWall = wallFrame(g, 'front', 134);
  steppedPier(porticoWall, { center: 79, base: grade, spring: 44, half: 4, stone: P.graniteFlat, trim: P.stoneTrim });
  steppedPier(porticoWall, { center: 129, base: grade, spring: 44, half: 4, stone: P.graniteFlat, trim: P.stoneTrim });
  archRing(porticoWall, {
    center: 104,
    spring: 40,
    radius: 20,
    thickness: 5,
    depth: 5,
    stone: P.graniteFlat,
    joint: P.mortar,
    key: P.keystone,
  });
  clampBox(g, 74, 46, 130, 134, 62, 135, P.granite);
  for (let dx = -19; dx <= 19; dx += 1) {
    const hArc = Math.floor(Math.sqrt(Math.max(0, 19 * 19 - dx * dx)));
    g.clearBox(104 + dx, 11, 116, 104 + dx, 40 + hArc, 138);
  }
  clampBox(g, 72, 60, d, 136, 63, 138, P.timberDarkFlat);
  for (let step = 0; step < 5; step += 1) {
    clampBox(g, 72 + step * 2, 64 + step, d, 136 - step * 2, 64 + step, 139 - step * 2, P.roofSlate);
  }
  clampBox(g, 75, 48, d + 1, 82, 60, 132, P.granite);
  clampBox(g, 126, 48, d + 1, 133, 60, 132, P.granite);

  archRing(frontWall, {
    center: 104,
    spring: 41,
    radius: 20,
    thickness: 4,
    depth: 4,
    stone: P.graniteFlat,
    joint: P.mortar,
    key: P.keystone,
  });

  // Flanking front recessed shopfront bow windows
  addShopBowWindow(g, frontWall, 'front', d, 46, 22, 17, 29, P, glassSpecs);
  addShopBowWindow(g, frontWall, 'front', d, 162, 22, 17, 29, P, glassSpecs);

  steppedPier(frontWall, { center: 24, base: grade, spring: 56, half: 3, stone: P.graniteFlat, trim: P.stoneTrim });
  steppedPier(frontWall, { center: 68, base: grade, spring: 56, half: 3, stone: P.graniteFlat, trim: P.stoneTrim });
  steppedPier(frontWall, { center: 140, base: grade, spring: 56, half: 3, stone: P.graniteFlat, trim: P.stoneTrim });
  steppedPier(frontWall, { center: 184, base: grade, spring: 56, half: 3, stone: P.graniteFlat, trim: P.stoneTrim });

  // Front 2F: Deeply louvered hide-drying bays flanking the central hoist loft door
  addLouverBay(g, frontWall, 'front', d, 28, 74, 68, 95, P);
  addLouverBay(g, frontWall, 'front', d, 134, 180, 68, 95, P);

  // Central 2F hoist loft double-door opening (x = 92..115, y = 64..95)
  g.clearBox(92, 64, d - 5, 115, 95, d + 4);
  frontWall(89, 63, -1, 91, 96, 3, P.timberDarkFlat);
  frontWall(116, 63, -1, 118, 96, 3, P.timberDarkFlat);
  frontWall(87, 96, -1, 120, 99, 4, P.timberDarkFlat);
  frontWall(79, 65, 1, 88, 94, 2, P.shutterBark);
  frontWall(119, 65, 1, 128, 94, 2, P.shutterBark);
  for (const hy of [70, 88]) {
    frontWall(79, hy, 2, 89, hy + 1, 3, P.ironDark, 'forged_metal');
    frontWall(118, hy, 2, 128, hy + 1, 3, P.ironDark, 'forged_metal');
  }
  clampBox(g, 102, 100, d - 2, 106, 103, d + 16, P.timberDarkFlat);
  clampBox(g, 103, 94, d + 12, 105, 99, d + 14, P.ironDark, 'forged_metal');
  clampBox(g, 104, 80, d + 13, 104, 94, d + 13, P.hideCream);
  addHangingLantern(g, 79, 59, 136, P.ironDark, P.brassAccent, P.warmGlow);
  addHangingLantern(g, 129, 59, 136, P.ironDark, P.brassAccent, P.warmGlow);

  addAntlerAndBootSign(g, b + 1, 48, d - 2, P);

  // --- REAR FACADE (North, z = c = 24) ---
  for (const px of [24, 68, 106, 148, 184]) {
    steppedPier(rearWall, { center: px, base: grade, spring: 56, half: 3, stone: P.graniteFlat, trim: P.stoneTrim });
  }
  g.clearBox(76, 11, c - 4, 99, 52, c + 6);
  rearWall(73, 11, -1, 75, 53, 3, P.stoneTrim);
  rearWall(100, 11, -1, 102, 53, 3, P.stoneTrim);
  archRing(rearWall, {
    center: 88,
    spring: 44,
    radius: 12,
    thickness: 4,
    depth: 4,
    stone: P.graniteFlat,
    joint: P.mortar,
    key: P.keystone,
  });

  addSideWindowBay(g, rearWall, 'rear', c, 128, 28, 10, 22, P, glassSpecs);
  addSideWindowBay(g, rearWall, 'rear', c, 166, 28, 9, 22, P, glassSpecs);

  addLouverBay(g, rearWall, 'rear', c, 28, 62, 68, 95, P);
  addLouverBay(g, rearWall, 'rear', c, 76, 132, 68, 95, P);
  addLouverBay(g, rearWall, 'rear', c, 142, 180, 68, 95, P);

  // Rear timber lean-to shelter roof over stone tanning soak vat
  for (const sx of [108, 142, 178]) {
    clampBox(g, sx - 2, 16, 4, sx + 2, 42, 8, P.timberDarkFlat);
    clampBox(g, sx - 3, 10, 3, sx + 3, 16, 9, P.stoneTrim);
    for (let k = 0; k < 6; k += 1) {
      clampBox(g, sx - 1, 35 + k, 8 + k, sx + 1, 36 + k, 9 + k, P.timberMidFlat);
    }
  }
  clampBox(g, 105, 42, 4, 181, 45, 8, P.timberDarkFlat);
  for (let z = 3; z <= c; z += 1) {
    const ry = 44 + Math.round(((z - 3) / (c - 3)) * 12);
    clampBox(g, 104, ry, z, 182, ry + 2, z, P.roofSlate);
  }
  clampBox(g, 102, 11, 10, 109, 24, 18, P.timberWarm);
  clampBox(g, 102, 14, 10, 109, 15, 18, P.ironDark, 'forged_metal');
  clampBox(g, 102, 21, 10, 109, 22, 18, P.ironDark, 'forged_metal');

  // Rear curing stove chimney stack (hollow vertical flue channel x=50..54, z=16..20, y=16..146)
  clampBox(g, 44, 0, 12, 60, 62, 24, P.granite);
  clampBox(g, 45, 63, 13, 59, 104, 23, P.hearthBrick);
  clampBox(g, 46, 105, 13, 58, 142, 23, P.hearthBrick);
  clampBox(g, 44, 102, 12, 60, 104, 24, P.stoneTrim);
  clampBox(g, 45, 141, 12, 59, 144, 24, P.stoneTrim);
  clampBox(g, 46, 145, 13, 58, 146, 23, P.graniteDark);
  g.clearBox(50, 16, 16, 54, 148, 20);
  for (const cx of [47, 57]) {
    for (const cz of [14, 22]) {
      clampBox(g, cx, 146, cz, cx, 149, cz, P.ironDark, 'forged_metal');
    }
  }
  clampBox(g, 46, 150, 13, 58, 151, 23, P.ironDark, 'forged_metal');

  // --- LEFT FACADE (West, x = a = 18) & RIGHT FACADE (East, x = b = 190) ---
  for (const [wall, face, plane] of [
    [leftWall, 'left', a],
    [rightWall, 'right', b],
  ]) {
    for (const pz of [30, 73, 116]) {
      steppedPier(wall, { center: pz, base: grade, spring: 56, half: 3, stone: P.graniteFlat, trim: P.stoneTrim });
    }
    addSideWindowBay(g, wall, face, plane, 51, 24, 11, 24, P, glassSpecs);
    addSideWindowBay(g, wall, face, plane, 95, 24, 11, 24, P, glassSpecs);

    addLouverBay(g, wall, face, plane, 31, 68, 68, 95, P);
    addLouverBay(g, wall, face, plane, 78, 115, 68, 95, P);
    wall(71, FLOOR2_Y + 2, 1, 75, plate - 3, 3, P.timberDarkFlat);

    wall(34, 96, 3, 112, 98, 5, P.timberWarmFlat);
    for (const bz of [38, 73, 108]) {
      wall(bz - 1, 90, 1, bz + 1, 96, 4, P.timberDarkFlat);
    }
  }

  // Timber firewood lean-to rack stacked against west ground wall
  clampBox(g, 11, 0, 66, 17, 6, 80, P.graniteDark);
  clampBox(g, 12, 7, 68, 17, 18, 78, P.timberWarm);
  clampBox(g, 11, 19, 66, 17, 21, 80, P.roofSlateFlat);

  // =========================================================================
  // 4. TRUE TWO-STORY WALKABLE INTERIOR WITH EVEN-ALIGNED L-STAIRCASE (F1 -> F2)
  // =========================================================================
  // Ground floor showroom: birch bow display racks (shifted clear of west stair approach)
  for (const bx of [54, 70, 152, 172]) {
    clampBox(g, bx - 6, 11, 108, bx + 6, 15, 114, P.timberDarkFlat);
    clampBox(g, bx - 5, 16, 110, bx - 4, 38, 112, P.birchWood);
    clampBox(g, bx + 4, 16, 110, bx + 5, 38, 112, P.birchWood);
    for (const ry of [22, 30, 37]) {
      clampBox(g, bx - 5, ry, 110, bx + 5, ry + 1, 112, P.birchWood);
    }
    clampBox(g, bx - 3, 24, 111, bx + 3, 25, 111, P.leatherSaddle);
    clampBox(g, bx - 3, 32, 111, bx + 3, 33, 111, P.leatherTan);
  }

  // Ground floor retail leather counter & saddle display bench (east-center)
  clampBox(g, 138, 11, 70, 176, 25, 80, P.timberDarkFlat);
  clampBox(g, 136, 26, 69, 178, 28, 81, P.timberWarmFlat);
  clampBox(g, 150, 29, 73, 164, 34, 77, P.leatherSaddle);
  clampBox(g, 154, 35, 74, 160, 36, 76, P.brassAccent, 'forged_metal');

  // Rear curing stove hearth inside ground workroom (x = 42..62, z = 25..40)
  clampBox(g, 42, 11, 25, 62, 32, 38, P.hearthBrick);
  g.clearBox(46, 14, 29, 58, 26, 39);
  clampBox(g, 47, 13, 30, 57, 15, 36, P.emberGlow, 'emissive_lamp');
  clampBox(g, 44, 33, 25, 60, 44, 34, P.granite);
  g.clearBox(50, 16, 16, 54, 48, 28);

  // Rear leather-cutting workbench and stacked pelts
  clampBox(g, 118, 11, 34, 168, 24, 46, P.timberWarm);
  clampBox(g, 122, 25, 36, 142, 27, 44, P.leatherTan);
  clampBox(g, 146, 25, 36, 162, 27, 44, P.hideCream);

  // L-Shaped Even-Aligned Solid Timber Staircase climbing from FLOOR1_Y (10) -> FLOOR2_Y (62)
  // Rise = 52 = 26 steps * 2; gentle slope rise=2, run=4 (26.6 deg), full 16-voxel (1.0m) width throughout -> unbroken at LOD0 & LOD1!
  const midY = 34; // 10 + 12 * 2 = 34 (even)
  // Flight 1A: West wall x = 24..39 (width 16), ascending North (-Z) from z = 103 down to z = 56 (12 steps, y = 10 -> 34)
  for (let s = 0; s < 12; s += 1) {
    const syTop = FLOOR1_Y + (s + 1) * 2; // 12, 14, ..., 34
    const sz1 = 103 - s * 4;              // 103, 99, ..., 59
    const sz0 = sz1 - 3;                  // 100, 96, ..., 56
    clampBox(g, 24, FLOOR1_Y + 1, sz0, 39, syTop, sz1, P.timberMidFlat);
    clampBox(g, 24, syTop - 1, sz0, 39, syTop, sz1, P.timberWarmFlat);
    // Guarantee >= 44 voxels (> 2.75m) headroom directly above every step
    g.clearBox(24, syTop + 1, sz0, 39, Math.min(PLATE_Y - 1, syTop + 46), sz1);
  }
  // Open bottom approach landing at z = 104..116, x = 24..46
  g.clearBox(24, FLOOR1_Y + 1, 104, 46, FLOOR2_Y - 3, 116);

  // NW Mid-Landing (x = 24..41, z = 40..55, top at midY = 34): shares FULL 16-voxel width with Flight 1A (x=24..39) & Flight 1B (z=40..55)
  clampBox(g, 24, FLOOR1_Y + 1, 40, 41, midY, 55, P.timberDarkFlat);
  clampBox(g, 24, midY - 1, 40, 41, midY, 55, P.timberWarmFlat);
  g.clearBox(24, midY + 1, 40, 41, PLATE_Y - 1, 55);

  // Flight 1B: z = 40..55 (width 16), ascending East (+X) from x = 42 to x = 97 (14 steps, y = 34 -> 62 = FLOOR2_Y)
  // Positioned cleanly South of curing stove hearth (z=25..38) and rear door (z=24..30)
  for (let s = 0; s < 14; s += 1) {
    const syTop = midY + (s + 1) * 2; // 36, 38, ..., 62 (FLOOR2_Y)
    const sx0 = 42 + s * 4;           // 42, 46, ..., 94
    const sx1 = sx0 + 3;              // 45, 49, ..., 97
    clampBox(g, sx0, FLOOR1_Y + 1, 40, sx1, syTop, 55, P.timberMidFlat);
    clampBox(g, sx0, syTop - 1, 40, sx1, syTop, 55, P.timberWarmFlat);
    // Clear full stairwell headroom above every Flight 1B step up to PLATE_Y - 1 (minimum 39 voxels!)
    g.clearBox(sx0, syTop + 1, 40, sx1, PLATE_Y - 1, 55);
  }
  // Clear wide 2F upper landing exit (x = 98..126, z = 38..62) completely unobstructed
  g.clearBox(98, FLOOR2_Y + 1, 38, 126, PLATE_Y - 1, 62);

  // Protective 2F oak stairwell guardrail along open edges (stopping cleanly before upper landing at x = 98)
  clampBox(g, 40, FLOOR2_Y + 1, 56, 41, FLOOR2_Y + 11, 86, P.timberDarkFlat);
  clampBox(g, 40, FLOOR2_Y + 12, 56, 41, FLOOR2_Y + 12, 86, P.timberWarmFlat);
  clampBox(g, 40, FLOOR2_Y + 1, 56, 93, FLOOR2_Y + 11, 57, P.timberDarkFlat);
  clampBox(g, 40, FLOOR2_Y + 12, 56, 93, FLOOR2_Y + 12, 57, P.timberWarmFlat);

  // Second floor louvered hide-drying loft: timber curing racks with hanging cured pelts (clear of stairwell landing)
  for (const [rx, rz0, rz1] of [
    [68, 66, 98],
    [104, 68, 98],
    [142, 44, 98],
    [166, 44, 98],
  ]) {
    clampBox(g, rx - 1, FLOOR2_Y + 1, rz0, rx + 1, FLOOR2_Y + 32, rz0 + 2, P.timberDarkFlat);
    clampBox(g, rx - 1, FLOOR2_Y + 1, rz1 - 2, rx + 1, FLOOR2_Y + 32, rz1, P.timberDarkFlat);
    clampBox(g, rx - 1, FLOOR2_Y + 29, rz0, rx + 1, FLOOR2_Y + 31, rz1, P.timberWarmFlat);
    clampBox(g, rx, FLOOR2_Y + 14, rz0 + 6, rx, FLOOR2_Y + 28, Math.min(rz1 - 6, rz0 + 22), P.leatherTan);
    if (rz1 - rz0 > 40) {
      clampBox(g, rx, FLOOR2_Y + 14, rz0 + 28, rx, FLOOR2_Y + 28, rz1 - 8, P.hideCream);
    }
  }

  // =========================================================================
  // 5. STEEP GABLE ROOF WITH PROJECTING HIDE-CURING EAVES & FRONT HOIST GABLE
  // =========================================================================
  const roofCz = Math.round((c + d) * 0.5); // 73
  const halfSpanZ = roofCz - c; // 49
  const roofRise = 40;
  const overX = 10;
  const overZ = 11;

  for (let z = c; z <= d; z += 1) {
    const dist = Math.abs(z - roofCz);
    const h = plate + Math.round(roofRise * Math.max(0, 1 - dist / halfSpanZ));
    if (h > plate + 1) {
      clampBox(g, a, plate, z, a + 4, h, z, P.plaster);
      clampBox(g, b - 4, plate, z, b, h, z, P.plaster);
      if (Math.abs(z - roofCz) <= 2) {
        clampBox(g, a - 1, plate, z, a + 1, h, z, P.timberDarkFlat);
        clampBox(g, b - 1, plate, z, b + 1, h, z, P.timberDarkFlat);
      }
    }
  }
  for (const [wall, face, plane] of [
    [leftWall, 'left', a],
    [rightWall, 'right', b],
  ]) {
    wall(roofCz - 26, plate + 14, 1, roofCz + 26, plate + 16, 3, P.timberDarkFlat);
    addLouverBay(g, wall, face, plane, roofCz - 12, roofCz + 12, plate + 17, plate + 30, P);
  }

  for (let z = c - overZ; z <= d + overZ; z += 1) {
    const dist = Math.abs(z - roofCz);
    const t = dist / halfSpanZ;
    const h = plate + 1 + Math.round(roofRise * (1 - t));
    const ridgeKick = t > 0.92 ? Math.round((t - 0.92) * 14) : 0;
    const roofY = Math.max(plate - 7, h + ridgeKick);
    const courseStep = Math.floor(dist) % 5 === 0 ? 1 : 0;
    clampBox(g, a - overX, roofY - 2, z, b + overX, roofY + courseStep, z, P.roofSlate);
  }

  for (let rx = a - 6; rx <= b + 6; rx += 8) {
    clampBox(g, rx, plate - 6, d + 2, rx + 1, plate - 3, d + overZ - 1, P.timberDarkFlat);
    clampBox(g, rx, plate - 6, c - overZ + 1, rx + 1, plate - 3, c - 2, P.timberDarkFlat);
  }
  for (let z = c - overZ; z <= d + overZ; z += 1) {
    const dist = Math.abs(z - roofCz);
    const roofY = Math.max(plate - 7, plate + 1 + Math.round(roofRise * (1 - dist / halfSpanZ)));
    clampBox(g, a - overX, roofY - 4, z, a - overX + 2, roofY + 1, z, P.timberDarkFlat);
    clampBox(g, b + overX - 2, roofY - 4, z, b + overX, roofY + 1, z, P.timberDarkFlat);
  }

  const dormCx = 104;
  const dormHalf = 24;
  for (let x = dormCx - dormHalf; x <= dormCx + dormHalf; x += 1) {
    const dx = Math.abs(x - dormCx);
    const dh = plate + 2 + Math.round(24 * (1 - dx / dormHalf));
    clampBox(g, x, dh - 2, roofCz + 6, x, dh + 1, d + 10, P.roofSlate);
    if (dx < dormHalf - 2 && dh > plate + 1) {
      clampBox(g, x, plate, d - 3, x, dh - 2, d, P.plaster);
    }
  }
  clampBox(g, dormCx - 1, plate + 18, d + 8, dormCx + 1, plate + 30, d + 10, P.timberDarkFlat);
  clampBox(g, dormCx, plate + 29, d + 9, dormCx, plate + 33, d + 9, P.brassAccent, 'forged_metal');

  clampBox(g, a - overX - 1, 142, roofCz - 2, b + overX + 1, 145, roofCz + 2, P.roofRidge, 'forged_metal');
  clampBox(g, a - overX, 145, roofCz - 1, b + overX, 146, roofCz + 1, P.copperTrim, 'forged_metal');
  for (const fx of [a - overX + 2, b + overX - 2]) {
    clampBox(g, fx, 145, roofCz, fx, 149, roofCz, P.ironDark, 'forged_metal');
    clampBox(g, fx - 1, 147, roofCz, fx + 1, 147, roofCz, P.brassAccent, 'forged_metal');
  }

  // Re-assert clear main portal, hollow chimney flue, and clean stone soak-vat cavity (y <= 32 keeps lean-to braces intact!)
  g.clearBox(85, 11, 116, 123, 59, 138);
  g.clearBox(50, 16, 16, 54, 148, 20);
  g.clearBox(118, 4, 8, 168, 32, 20);

  // =========================================================================
  // 6. CURED HIDE DRAPES & GUILD SHOP PENNANTS (`clothParts`)
  // =========================================================================
  clothSpecs.push({
    pos: [71.5, 45, 134.5],
    size: [0.56, 1.48],
    rotation: [0, 0, 0],
    tint: P.bannerForest,
    pin: 'top',
    amplitude: 0.05,
  });
  clothSpecs.push({
    pos: [136.5, 45, 134.5],
    size: [0.56, 1.48],
    rotation: [0, 0, 0],
    tint: P.bannerRusset,
    pin: 'top',
    amplitude: 0.05,
  });
  for (const [idx, hz] of [48, 62, 86, 100].entries()) {
    clothSpecs.push({
      pos: [a - 4.2, 88, hz],
      size: [0.68, 1.12],
      rotation: [0, Math.PI * 0.5, 0],
      tint: idx % 2 === 0 ? P.hideBannerOchre : P.leatherSaddle,
      pin: 'top',
      amplitude: 0.045,
    });
    clothSpecs.push({
      pos: [b + 4.2, 88, hz],
      size: [0.68, 1.12],
      rotation: [0, Math.PI * 0.5, 0],
      tint: idx % 2 === 0 ? P.leatherTan : P.hideCream,
      pin: 'top',
      amplitude: 0.045,
    });
  }
  clothSpecs.push({
    pos: [46, 92, d + 7.5],
    size: [0.76, 0.96],
    rotation: [0, 0, 0],
    tint: P.hideBannerOchre,
    pin: 'top',
    amplitude: 0.04,
  });
  clothSpecs.push({
    pos: [162, 92, d + 7.5],
    size: [0.76, 0.96],
    rotation: [0, 0, 0],
    tint: P.leatherSaddle,
    pin: 'top',
    amplitude: 0.04,
  });

  // =========================================================================
  // 7. LOCAL WORLD-SPACE MAPPING FOR `glassPanes` & `clothParts`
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
        size: Object.freeze(gs.size),
        rotation: Object.freeze([0, side ? r4(Math.PI * 0.5) : 0, 0]),
        tint: gs.tint,
      });
    })
  );

  const clothParts = Object.freeze(
    clothSpecs.map((cs, idx) =>
      Object.freeze({
        position: local(cs.pos[0], cs.pos[1], cs.pos[2]),
        size: Object.freeze(cs.size),
        rotation: Object.freeze((cs.rotation || [0, 0, 0]).map((v) => r4(v))),
        tint: cs.tint,
        pin: cs.pin,
        amplitude: cs.amplitude,
        phase: r3(idx * 0.79),
      })
    )
  );

  return finish(resolvedId, g, ctx, {
    facadePlan,
    interiorMeta,
    glassPanes,
    clothParts,
    groundOffsetY: 0,
  });
}

export default spec;

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0,1]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[12.75,9.5,9],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.964,0,0],"yaw":0,"sizeM":[1.8,1.8,0.4],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-2.542,0,0],"yaw":0,"sizeM":[0.99,4,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-2.964,0,0],"yaw":0,"sizeM":[0.99,4,3.27],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,3.8,1.14]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_stall_aisle","floorId":0,"kind":"hall","x":-2.542,"z":0,"hx":2.733,"hz":3.4,"floorY":0,"ceiling":3.62},{"roomId":"f0_tack_room","floorId":0,"kind":"storage","x":2.753,"z":0,"hx":2.522,"hz":3.4,"floorY":0,"ceiling":3.62},{"roomId":"f1_hay_loft","floorId":1,"kind":"storage","x":-2.542,"z":0,"hx":2.733,"hz":3.4,"floorY":3.8,"ceiling":3.62},{"roomId":"f1_groom_quarters","floorId":1,"kind":"bedroom","x":2.753,"z":0,"hx":2.522,"hz":3.4,"floorY":3.8,"ceiling":3.62}],"connectors":[{"id":"door_plan_primary_f0_0_1","kind":"doorway","from":"f0_stall_aisle","to":"f0_tack_room","points":[[-0.9022,0,0],[1.2398,0,0]]},{"id":"door_plan_primary_f1_0_1","kind":"doorway","from":"f1_hay_loft","to":"f1_groom_quarters","points":[[-0.9022,3.8,0],[1.2398,3.8,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_stall_aisle","to":"f1_hay_loft"}],"targets":[{"id":"target_f0_stall_aisle","kind":"room","at":[-2.542,0,0]},{"id":"target_f0_tack_room","kind":"room","at":[2.753,0,0]},{"id":"target_f1_hay_loft","kind":"room","at":[-2.542,3.8,0]},{"id":"target_f1_groom_quarters","kind":"room","at":[2.753,3.8,0]}],"parts":[{"id":"finish_trim","roomId":"f0_stall_aisle"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,3.8,1.14]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_stall_aisle","floorId":0,"kind":"hall","x":-2.964,"z":0,"hx":2.311,"hz":3.4,"floorY":0,"ceiling":3.62},{"roomId":"f0_tack_room","floorId":0,"kind":"storage","x":2.331,"z":0,"hx":2.944,"hz":3.4,"floorY":0,"ceiling":3.62},{"roomId":"f1_hay_loft","floorId":1,"kind":"storage","x":-2.964,"z":0,"hx":2.311,"hz":3.4,"floorY":3.8,"ceiling":3.62},{"roomId":"f1_groom_quarters","floorId":1,"kind":"bedroom","x":2.331,"z":0,"hx":2.944,"hz":3.4,"floorY":3.8,"ceiling":3.62}],"connectors":[{"id":"door_plan_alt_f0_0_1","kind":"doorway","from":"f0_stall_aisle","to":"f0_tack_room","points":[[-1.5774,0,0],[0.5646,0,0]]},{"id":"door_plan_alt_f1_0_1","kind":"doorway","from":"f1_hay_loft","to":"f1_groom_quarters","points":[[-1.5774,3.8,0],[0.5646,3.8,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_stall_aisle","to":"f1_hay_loft"}],"targets":[{"id":"target_f0_stall_aisle","kind":"room","at":[-2.964,0,0]},{"id":"target_f0_tack_room","kind":"room","at":[2.331,0,0]},{"id":"target_f1_hay_loft","kind":"room","at":[-2.964,3.8,0]},{"id":"target_f1_groom_quarters","kind":"room","at":[2.331,3.8,0]}],"parts":[{"id":"finish_trim","roomId":"f0_stall_aisle"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0,"z":5.2188},"yaw":0},"contactLocal":{"position":{"x":0,"y":0,"z":4.3188},"yaw":0},"exitLocal":{"position":{"x":0,"y":0,"z":5.2188},"yaw":3.1416}},{"id":"sock_site_inscription_clue","kind":"clue","approachLocal":{"position":{"x":-1.1362,"y":0.9,"z":0.1637},"yaw":3.1416},"contactLocal":{"position":{"x":-1.1362,"y":0.9,"z":-0.5363},"yaw":3.1416},"exitLocal":{"position":{"x":-1.1362,"y":0.9,"z":0.1637},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":1.3256,"y":0,"z":-0.1044},"yaw":3.1416},"contactLocal":{"position":{"x":1.3256,"y":0,"z":-0.8044},"yaw":3.1416},"exitLocal":{"position":{"x":1.3256,"y":0,"z":-0.1044},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.4,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":3.1416}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0,4.3188]},{"id":"site_inscription_clue","kind":"clue","socket":"sock_site_inscription_clue","at":[-1.1362,0.9,-0.5363]},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[1.3256,0,-0.8044],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.4,0]}]});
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
