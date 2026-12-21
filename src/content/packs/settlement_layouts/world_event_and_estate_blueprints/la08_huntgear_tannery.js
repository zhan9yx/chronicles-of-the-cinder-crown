/**
 * @file src/content/packs/settlement_layouts/world_event_and_estate_blueprints/la08_huntgear_tannery.js
 * Skill 15 Mastercraft standalone building module for LA08 World Event and Estate Blueprints:
 * `c9_blp_huntgear_tannery_branch` (猎具鞣革分号 / Huntgear Tannery Branch).
 *
 * Timber-and-stone hunter outfitter and tannery branch architecture:
 * - Solid grounded highland-granite foundation from y = 0 to grade with stepped piers,
 *   rusticated ashlar base courses, stone portico steps, and zero floating geometry.
 * - Stone-arched front display portico with clear main portal (>= 2.2m x 3.0m), flanked
 *   by recessed multi-pane shopfront bow windows (`glassPanes`) showcasing birch bow racks
 *   and leather saddle cabinets, plus a forged iron antler-and-boot hanging sign bracket.
 * - True two-story walkable interior: ground huntgear retail showroom, rear tannery
 *   workroom with curing stove hearth, carved timber staircase to the 2nd-floor louvered
 *   hide-drying loft with stretching racks and front hoist gable.
 * - Deeply louvered upper leather-drying attic on all four sides with projecting hide-curing
 *   eaves, exposed rafter tails, and draped cured leather hides and guild pennants (`clothParts`).
 * - Rear stone-rimmed tanning soak-vat cavity (`interiorMeta.waterCavities`, zero painted
 *   water planes) under a timber lean-to awning, plus a hollow rear curing stove chimney flue
 *   (`interiorMeta.flueChannels`).
 */

import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c9_blp_huntgear_tannery_branch';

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

const FLOOR1_Y = facadePlan.grade; // 10 -> 0.625m
const FLOOR2_Y = 62; // 3.875m (slab y = 60..62, clear 1F height y = 11..59 = 3.0625m)
const PLATE_Y = facadePlan.plate; // 102 -> 6.375m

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
      id: 'stair_f1_to_f2_west',
      fromFloor: 1,
      toFloor: 2,
      boundsVoxels: Object.freeze({ x0: 25, x1: 41, y0: FLOOR1_Y, y1: FLOOR2_Y, z0: 42, z1: 94 }),
      direction: 'north',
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

function addHangingLantern(g, cx, topY, cz, iron, brass, glow) {
  clampBox(g, cx, topY - 2, cz, cx, topY, cz, iron, 'forged_metal');
  clampBox(g, cx - 2, topY - 4, cz - 2, cx + 2, topY - 3, cz + 2, iron, 'forged_metal');
  clampBox(g, cx - 2, topY - 10, cz - 2, cx + 2, topY - 5, cz + 2, glow, 'emissive_glass');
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

  // Carve recessed ventilation cavity behind the timber slats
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

  // Dark inner shadow backing for crisp louver depth while keeping upper attic ventilated
  stamp(u0 + 1, v0 + 1, -4, u1 - 1, v1 - 1, -4, P.timberDeep);

  // Outer timber frame posts, sill, and header
  stamp(u0 - 1, v0, -1, u0 + 1, v1, 2, P.timberDarkFlat);
  stamp(u1 - 1, v0, -1, u1 + 1, v1, 2, P.timberDarkFlat);
  stamp(u0 - 2, v0 - 2, -2, u1 + 2, v0, 3, P.timberMidFlat);
  stamp(u0 - 2, v1, -2, u1 + 2, v1 + 2, 3, P.timberDarkFlat);

  // Center vertical mullion post
  const uMid = Math.round((u0 + u1) * 0.5);
  stamp(uMid - 1, v0 + 1, -2, uMid, v1 - 1, 1, P.timberDarkFlat);

  // Deeply projecting horizontal louver slats angled outward every 4 voxels
  for (let v = v0 + 3; v <= v1 - 3; v += 4) {
    stamp(u0 + 2, v + 1, -2, u1 - 2, v + 1, 0, P.timberWarmFlat);
    stamp(u0 + 2, v, 0, u1 - 2, v, 2, P.louverCedar);
  }
}

function addShopBowWindow(g, stamp, face, plane, uCenter, vBase, halfW, height, P, glassSpecs) {
  const side = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const u0 = uCenter - halfW;
  const u1 = uCenter + halfW;
  const v1 = vBase + height;

  // Carve window opening through wall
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

  // Projecting bow window hood lintel with copper drip cap
  stamp(u0 - 3, v1 + 1, -2, u1 + 3, v1 + 3, 4, P.timberDarkFlat);
  stamp(u0 - 4, v1 + 4, 0, u1 + 4, v1 + 5, 5, P.roofSlateFlat);

  // Side timber jambs & projecting bow cheeks
  stamp(u0 - 2, vBase, -2, u0, v1, 3, P.timberDarkFlat);
  stamp(u1, vBase, -2, u1 + 2, v1, 3, P.timberDarkFlat);

  // Recessed warm display backing glow + glazing plane
  const vMid = Math.round((vBase + v1) * 0.5);
  stamp(u0 + 1, vBase + 1, -3, u1 - 1, v1 - 1, -3, P.warmGlow, 'emissive_glass');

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

  // Recessed warm lantern glow behind timber lattice
  stamp(u0 + 1, vBase + 1, -3, u1 - 1, v1 - 1, -3, P.warmGlow, 'emissive_glass');

  // Deep timber frame, stone sill, and lintel
  stamp(u0 - 2, vBase - 2, -2, u1 + 2, vBase - 1, 3, P.stoneTrim);
  stamp(u0 - 2, v1 + 1, -2, u1 + 2, v1 + 3, 3, P.timberDarkFlat);
  stamp(u0 - 2, vBase, -1, u0, v1, 2, P.timberDarkFlat);
  stamp(u1, vBase, -1, u1 + 2, v1, 2, P.timberDarkFlat);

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
  // Forged iron wall plate bolted to the front-right corner pier
  clampBox(g, anchorX - 2, anchorY - 5, anchorZ - 1, anchorX + 1, anchorY + 9, anchorZ + 2, P.ironDark, 'forged_metal');

  // Projecting forged iron cantilever arm with diagonal scroll brace
  clampBox(g, anchorX + 1, anchorY + 5, anchorZ, anchorX + 16, anchorY + 7, anchorZ + 1, P.ironDark, 'forged_metal');
  clampBox(g, anchorX + 15, anchorY + 4, anchorZ, anchorX + 17, anchorY + 8, anchorZ + 1, P.brassAccent, 'forged_metal');
  for (let i = 0; i <= 10; i += 1) {
    clampBox(g, anchorX + 1 + i, anchorY - 4 + i, anchorZ, anchorX + 2 + i, anchorY - 3 + i, anchorZ + 1, P.ironDark, 'forged_metal');
  }

  // Stag antler crown rising above the bracket arm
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

  // Two iron hanging rings
  clampBox(g, anchorX + 5, anchorY + 2, anchorZ, anchorX + 5, anchorY + 4, anchorZ + 1, P.ironDark, 'forged_metal');
  clampBox(g, anchorX + 13, anchorY + 2, anchorZ, anchorX + 13, anchorY + 4, anchorZ + 1, P.ironDark, 'forged_metal');

  // Carved oak signboard plaque
  clampBox(g, anchorX + 3, anchorY - 7, anchorZ, anchorX + 15, anchorY + 1, anchorZ + 1, P.timberWarmFlat);
  clampBox(g, anchorX + 2, anchorY - 8, anchorZ, anchorX + 16, anchorY - 7, anchorZ + 1, P.ironDark, 'forged_metal');
  clampBox(g, anchorX + 2, anchorY + 1, anchorZ, anchorX + 16, anchorY + 2, anchorZ + 1, P.ironDark, 'forged_metal');

  // Sculpted leather hunting boot motif hanging beneath the oak sign
  clampBox(g, anchorX + 8, anchorY - 10, anchorZ, anchorX + 10, anchorY - 8, anchorZ + 1, P.brassAccent, 'forged_metal');
  clampBox(g, anchorX + 7, anchorY - 17, anchorZ, anchorX + 10, anchorY - 11, anchorZ + 1, P.leatherTan);
  clampBox(g, anchorX + 7, anchorY - 19, anchorZ, anchorX + 14, anchorY - 16, anchorZ + 1, P.leatherDark);
  clampBox(g, anchorX + 6, anchorY - 20, anchorZ, anchorX + 14, anchorY - 19, anchorZ + 1, P.timberDeep);
}

function _buildRoomKitBase(ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);

  // Highland granite, seasoned oak, warm plaster, cured leather, and slate shingle palette
  const P = {
    granite: coarsePaint('ashlar', 0x6f6e68, 4),
    graniteDark: coarsePaint('ashlar', 0x4f4e49, 4),
    graniteFlat: 0x6a6963,
    stoneTrim: 0x87847a,
    mortar: 0x3f3e3a,
    keystone: 0x9c9688,
    plaster: coarsePaint('plaster', 0xd7ccb6, 4),
    plasterLower: coarsePaint('plaster', 0xc7baa1, 4),
    plasterFlat: 0xd4c8b2,
    timberDark: coarsePaint('timber', 0x432f21, 4),
    timberDarkFlat: 0x422e20,
    timberMidFlat: 0x5c3f2a,
    timberWarm: coarsePaint('timber', 0x7b5435, 4),
    timberWarmFlat: 0x785234,
    louverCedar: 0x8d633f,
    timberDeep: 0x2a1d15,
    shutterBark: 0x563924,
    floorFlag: coarsePaint('ashlar', 0x615d55, 4),
    floorPlank: coarsePaint('timber', 0x6f4d32, 4),
    birchWood: 0xc9b084,
    leatherTan: 0xa66f3a,
    leatherSaddle: 0x874c26,
    leatherDark: 0x5d321c,
    hideCream: 0xd8c39b,
    roofSlate: coarsePaint('tile', 0x424a52, 4),
    roofSlateFlat: 0x404850,
    roofRidge: 0x2f353b,
    ironDark: 0x2d3035,
    brassAccent: 0xb98c3e,
    copperTrim: 0x627c72,
    antlerBone: 0xe2d8c2,
    antlerTip: 0xf0e8d4,
    hearthBrick: coarsePaint('ashlar', 0x874937, 4),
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

  // Front stone portico podium and stepped granite entry stairs (z = d+2..144)
  clampBox(g, 72, 0, d + 2, 136, grade, 137, P.granite);
  clampBox(g, 76, 0, 138, 132, 7, 140, P.graniteDark);
  clampBox(g, 80, 0, 141, 128, 4, 143, P.granite);
  clampBox(g, 82, 0, 144, 126, 2, 145, P.stoneTrim);

  // Flanking stone garden plinths beneath front bow windows
  clampBox(g, 20, 0, d + 2, 70, 6, d + 6, P.graniteDark);
  clampBox(g, 138, 0, d + 2, 188, 6, d + 6, P.graniteDark);

  // Rear stone tanning soak-vat apron foundation (x = 96..184, z = 4..c)
  clampBox(g, 96, 0, 4, 184, grade, c, P.graniteDark);
  // Carve soak-vat basin down to bed y = 4 (solid floor y = 0..3 underneath)
  g.clearBox(118, 4, 8, 168, 22, 20);
  // Raised stepped stone rim around the soak vat (y = 4..17)
  clampBox(g, 112, 4, 4, 174, 15, 7, P.granite);
  clampBox(g, 112, 4, 21, 174, 15, 24, P.granite);
  clampBox(g, 112, 4, 4, 117, 15, 24, P.granite);
  clampBox(g, 169, 4, 4, 174, 15, 24, P.granite);
  // Chamfered cap stones on vat rim
  clampBox(g, 111, 16, 4, 175, 17, 7, P.stoneTrim);
  clampBox(g, 111, 16, 21, 175, 17, 23, P.stoneTrim);
  clampBox(g, 111, 16, 4, 117, 17, 23, P.stoneTrim);
  clampBox(g, 169, 16, 4, 175, 17, 23, P.stoneTrim);

  // Rear left chimney & curing stove foundation pad (x = 38..66, z = 11..c)
  clampBox(g, 38, 0, 11, 66, grade, c, P.graniteDark);

  // =========================================================================
  // 2. MAIN STRUCTURAL SHELL (1F STONE + 2F TIMBER-AND-PLASTER LOFT)
  // =========================================================================
  // Ground floor stone perimeter walls (thickness 5 voxels, y = grade..FLOOR2_Y)
  clampBox(g, a, grade, c, b, FLOOR2_Y, c + 4, P.granite);
  clampBox(g, a, grade, d - 4, b, FLOOR2_Y, d, P.granite);
  clampBox(g, a, grade, c, a + 4, FLOOR2_Y, d, P.granite);
  clampBox(g, b - 4, grade, c, b, FLOOR2_Y, d, P.granite);

  // Second floor timber-framed plaster walls (y = FLOOR2_Y..plate)
  clampBox(g, a, FLOOR2_Y, c, b, plate, c + 4, P.plaster);
  clampBox(g, a, FLOOR2_Y, d - 4, b, plate, d, P.plaster);
  clampBox(g, a, FLOOR2_Y, c, a + 4, plate, d, P.plaster);
  clampBox(g, b - 4, FLOOR2_Y, c, b, plate, d, P.plaster);

  // Interior floor finishes
  clampBox(g, a + 5, grade - 1, c + 5, b - 5, grade, d - 5, P.floorFlag);
  // Second floor slab (y = 60..62) with stairwell cutout on west side
  clampBox(g, a + 5, FLOOR2_Y - 2, c + 5, b - 5, FLOOR2_Y, d - 5, P.floorPlank);
  // Exposed heavy ceiling joists under 2nd floor
  for (let jx = a + 12; jx <= b - 12; jx += 16) {
    clampBox(g, jx - 1, FLOOR2_Y - 4, c + 5, jx + 1, FLOOR2_Y - 3, d - 5, P.timberDarkFlat);
  }
  // Carve stairwell opening cleanly through 2nd-floor slab
  g.clearBox(25, FLOOR2_Y - 4, 42, 42, FLOOR2_Y + 2, 95);

  // =========================================================================
  // 3. FOUR-SIDE ARCHITECTURAL RELIEF, PIERS, RUSTICATION & LOUVERED ATTIC
  // =========================================================================
  // Continuous projecting granite water-table & 2F stringcourse belt on all 4 faces
  for (const [wall, uMin, uMax] of [
    [frontWall, a, b],
    [rearWall, a, b],
    [leftWall, c, d],
    [rightWall, c, d],
  ]) {
    // Rusticated lower granite plinth courses (y = grade..grade+12)
    wall(uMin, grade, 1, uMax, grade + 2, 3, P.stoneTrim);
    wall(uMin, grade + 5, 1, uMax, grade + 7, 2, P.graniteDark);
    wall(uMin, grade + 11, 1, uMax, grade + 13, 2, P.stoneTrim);

    // Mid-height stone stringcourse and timber jetty beam at FLOOR2_Y
    wall(uMin - 1, FLOOR2_Y - 3, 1, uMax + 1, FLOOR2_Y - 2, 2, P.stoneTrim);
    wall(uMin - 2, FLOOR2_Y - 1, 1, uMax + 2, FLOOR2_Y + 2, 4, P.timberDarkFlat);
    // Projecting timber jetty corbels every 14 voxels
    for (let u = uMin + 6; u <= uMax - 6; u += 14) {
      wall(u - 1, FLOOR2_Y - 6, 1, u + 1, FLOOR2_Y - 2, 3, P.timberMidFlat);
    }

    // Upper eaves wall-plate frieze and corbel table (y = plate-5..plate)
    wall(uMin - 2, plate - 3, 1, uMax + 2, plate, 4, P.timberDarkFlat);
    for (let u = uMin + 6; u <= uMax - 6; u += 12) {
      wall(u - 1, plate - 7, 1, u + 1, plate - 4, 3, P.timberMidFlat);
    }

    // Alternating corner stone quoins on 1F and heavy oak corner posts on 2F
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
  // Stone-arched display portico (x = 74..134, projecting to z = 136)
  steppedPier(frontWall, { center: 79, base: grade, spring: 46, half: 4, stone: P.graniteFlat, trim: P.stoneTrim });
  steppedPier(frontWall, { center: 129, base: grade, spring: 46, half: 4, stone: P.graniteFlat, trim: P.stoneTrim });

  // Outer portico stone piers at z = 133 with arched opening between them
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
  // Stone spandrel fill above portico arch up to portico cornice
  clampBox(g, 74, 46, 130, 134, 62, 135, P.granite);
  // Re-open arch underside cleanly
  for (let dx = -19; dx <= 19; dx += 1) {
    const hArc = Math.floor(Math.sqrt(Math.max(0, 19 * 19 - dx * dx)));
    g.clearBox(104 + dx, 11, 116, 104 + dx, 40 + hArc, 138);
  }
  // Portico side arched walkways & roofed stone porch ceiling (y = 60..66)
  clampBox(g, 72, 60, d, 136, 63, 138, P.timberDarkFlat);
  for (let step = 0; step < 5; step += 1) {
    clampBox(g, 72 + step * 2, 64 + step, d, 136 - step * 2, 64 + step, 139 - step * 2, P.roofSlate);
  }
  // Portico timber trusses and side stone arches
  clampBox(g, 75, 48, d + 1, 82, 60, 132, P.granite);
  clampBox(g, 126, 48, d + 1, 133, 60, 132, P.granite);

  // Main front wall stone arch ring over the clear portal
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

  // Flanking front recessed shopfront bow windows (left x = 46, right x = 162)
  addShopBowWindow(g, frontWall, 'front', d, 46, 22, 17, 29, P, glassSpecs);
  addShopBowWindow(g, frontWall, 'front', d, 162, 22, 17, 29, P, glassSpecs);

  // Flanking stone piers at front corners and bow dividers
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
  // Half-open timber shutter leaves flanking the hoist door
  frontWall(79, 65, 1, 88, 94, 2, P.shutterBark);
  frontWall(119, 65, 1, 128, 94, 2, P.shutterBark);
  for (const hy of [70, 88]) {
    frontWall(79, hy, 2, 89, hy + 1, 3, P.ironDark, 'forged_metal');
    frontWall(118, hy, 2, 128, hy + 1, 3, P.ironDark, 'forged_metal');
  }
  // Projecting hoist beam and iron pulley wheel above loft door
  clampBox(g, 102, 100, d - 2, 106, 103, d + 16, P.timberDarkFlat);
  clampBox(g, 103, 94, d + 12, 105, 99, d + 14, P.ironDark, 'forged_metal');
  clampBox(g, 104, 80, d + 13, 104, 94, d + 13, P.hideCream);
  // Hanging front lanterns flanking the stone portico
  addHangingLantern(g, 79, 59, 136, P.ironDark, P.brassAccent, P.warmGlow);
  addHangingLantern(g, 129, 59, 136, P.ironDark, P.brassAccent, P.warmGlow);

  // Forged iron antler-and-boot hanging sign bracket on front-right pier
  addAntlerAndBootSign(g, b + 1, 48, d - 2, P);

  // --- REAR FACADE (North, z = c = 24) ---
  // Stone buttress piers across rear wall
  for (const px of [24, 68, 106, 148, 184]) {
    steppedPier(rearWall, { center: px, base: grade, spring: 56, half: 3, stone: P.graniteFlat, trim: P.stoneTrim });
  }
  // Rear service door to soak-vat apron (x = 76..99, y = 11..52)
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

  // Rear 1F workshop window above soak-vat apron (x = 128) and right bay (x = 166)
  addSideWindowBay(g, rearWall, 'rear', c, 128, 28, 10, 22, P, glassSpecs);
  addSideWindowBay(g, rearWall, 'rear', c, 166, 28, 9, 22, P, glassSpecs);

  // Rear 2F: Three deeply louvered leather-drying bays
  addLouverBay(g, rearWall, 'rear', c, 28, 62, 68, 95, P);
  addLouverBay(g, rearWall, 'rear', c, 76, 132, 68, 95, P);
  addLouverBay(g, rearWall, 'rear', c, 142, 180, 68, 95, P);

  // Rear timber lean-to shelter roof over the stone tanning soak vat (x = 104..182, z = 4..c)
  for (const sx of [108, 142, 178]) {
    clampBox(g, sx - 2, 16, 4, sx + 2, 42, 8, P.timberDarkFlat);
    clampBox(g, sx - 3, 10, 3, sx + 3, 16, 9, P.stoneTrim);
    // Diagonal knee braces
    for (let k = 0; k < 6; k += 1) {
      clampBox(g, sx - 1, 35 + k, 8 + k, sx + 1, 36 + k, 9 + k, P.timberMidFlat);
    }
  }
  clampBox(g, 105, 42, 4, 181, 45, 8, P.timberDarkFlat);
  for (let z = 3; z <= c; z += 1) {
    const ry = 44 + Math.round(((z - 3) / (c - 3)) * 12);
    clampBox(g, 104, ry, z, 182, ry + 2, z, P.roofSlate);
  }
  // Tanner scraping beam (wooden horse) and oak tannin barrels beside soak vat
  clampBox(g, 102, 11, 10, 109, 24, 18, P.timberWarm);
  clampBox(g, 102, 14, 10, 109, 15, 18, P.ironDark, 'forged_metal');
  clampBox(g, 102, 21, 10, 109, 22, 18, P.ironDark, 'forged_metal');

  // Rear curing stove chimney stack (x = 46..58, z = 12..24, y = 0..146)
  // Hollow vertical flue channel: x = 50..54, z = 16..20, y = 16..146
  clampBox(g, 44, 0, 12, 60, 62, 24, P.granite);
  clampBox(g, 45, 63, 13, 59, 104, 23, P.hearthBrick);
  clampBox(g, 46, 105, 13, 58, 142, 23, P.hearthBrick);
  // Chimney stone necking bands & corbelled crown
  clampBox(g, 44, 102, 12, 60, 104, 24, P.stoneTrim);
  clampBox(g, 45, 141, 12, 59, 144, 24, P.stoneTrim);
  clampBox(g, 46, 145, 13, 58, 146, 23, P.graniteDark);
  // Hollow out flue shaft completely from y = 16..148
  g.clearBox(50, 16, 16, 54, 148, 20);
  // Raised iron spark arrestor cap on corner posts above open flue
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
    // Three stepped granite buttress piers on ground floor
    for (const pz of [30, 73, 116]) {
      steppedPier(wall, { center: pz, base: grade, spring: 56, half: 3, stone: P.graniteFlat, trim: P.stoneTrim });
    }
    // Two 1F shuttered workshop windows
    addSideWindowBay(g, wall, face, plane, 51, 24, 11, 24, P, glassSpecs);
    addSideWindowBay(g, wall, face, plane, 95, 24, 11, 24, P, glassSpecs);

    // Two deeply louvered 2F hide-drying bays + center timber brace post
    addLouverBay(g, wall, face, plane, 31, 68, 68, 95, P);
    addLouverBay(g, wall, face, plane, 78, 115, 68, 95, P);
    wall(71, FLOOR2_Y + 2, 1, 75, plate - 3, 3, P.timberDarkFlat);

    // Exterior timber hide-drying rack beam projecting from side wall under 2F eaves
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
  // 4. TRUE TWO-STORY WALKABLE INTERIOR (SHOWROOM, WORKROOM, STAIRS, LOFT)
  // =========================================================================
  // Ground floor showroom: birch bow display racks along front-left and front-right
  for (const bx of [36, 56, 152, 172]) {
    clampBox(g, bx - 6, 11, 108, bx + 6, 15, 114, P.timberDarkFlat);
    clampBox(g, bx - 5, 16, 110, bx - 4, 38, 112, P.birchWood);
    clampBox(g, bx + 4, 16, 110, bx + 5, 38, 112, P.birchWood);
    for (const ry of [22, 30, 37]) {
      clampBox(g, bx - 5, ry, 110, bx + 5, ry + 1, 112, P.birchWood);
    }
    // Curved leather-wrapped longbows resting on the rack
    clampBox(g, bx - 3, 24, 111, bx + 3, 25, 111, P.leatherSaddle);
    clampBox(g, bx - 3, 32, 111, bx + 3, 33, 111, P.leatherTan);
  }

  // Ground floor retail leather counter & saddle display bench (east-center)
  clampBox(g, 138, 11, 70, 176, 25, 80, P.timberDarkFlat);
  clampBox(g, 136, 26, 69, 178, 28, 81, P.timberWarmFlat);
  // Leather saddle mounted on wooden saddle horse
  clampBox(g, 150, 29, 73, 164, 34, 77, P.leatherSaddle);
  clampBox(g, 154, 35, 74, 160, 36, 76, P.brassAccent, 'forged_metal');

  // Rear curing stove hearth inside ground workroom (x = 42..62, z = 25..40)
  clampBox(g, 42, 11, 25, 62, 32, 38, P.hearthBrick);
  g.clearBox(46, 14, 29, 58, 26, 39);
  clampBox(g, 47, 13, 30, 57, 15, 36, P.emberGlow, 'emissive_glass');
  // Smoke hood tapering back into the hollow flue
  clampBox(g, 44, 33, 25, 60, 44, 34, P.granite);
  g.clearBox(50, 16, 16, 54, 48, 28);

  // Rear leather-cutting workbench and stacked pelts
  clampBox(g, 118, 11, 34, 168, 24, 46, P.timberWarm);
  clampBox(g, 122, 25, 36, 142, 27, 44, P.leatherTan);
  clampBox(g, 146, 25, 36, 162, 27, 44, P.hideCream);

  // Carved timber staircase along west wall climbing from 1F (y=10) to 2F (y=62)
  const stepCount = 17;
  for (let s = 0; s < stepCount; s += 1) {
    const sy = FLOOR1_Y + 1 + s * 3;
    const sz = 92 - s * 3;
    clampBox(g, 25, FLOOR1_Y + 1, sz - 2, 40, sy + 2, sz, P.timberMidFlat);
    clampBox(g, 25, sy + 2, sz - 2, 40, sy + 2, sz, P.timberWarmFlat);
    // Inner balustrade handrail
    clampBox(g, 40, sy + 3, sz - 1, 41, sy + 14, sz, P.timberDarkFlat);
  }
  // 2F stairwell guard railing
  clampBox(g, 41, FLOOR2_Y + 1, 42, 43, FLOOR2_Y + 14, 95, P.timberDarkFlat);
  g.clearBox(41, FLOOR2_Y + 3, 44, 43, FLOOR2_Y + 11, 93);
  for (let rz = 46; rz <= 92; rz += 6) {
    clampBox(g, 41, FLOOR2_Y + 3, rz, 42, FLOOR2_Y + 11, rz + 1, P.timberMidFlat);
  }

  // Second floor louvered hide-drying loft: timber curing racks with hanging cured pelts
  for (const rx of [68, 104, 142, 166]) {
    clampBox(g, rx - 1, FLOOR2_Y + 1, 44, rx + 1, FLOOR2_Y + 32, 46, P.timberDarkFlat);
    clampBox(g, rx - 1, FLOOR2_Y + 1, 96, rx + 1, FLOOR2_Y + 32, 98, P.timberDarkFlat);
    clampBox(g, rx - 1, FLOOR2_Y + 29, 44, rx + 1, FLOOR2_Y + 31, 98, P.timberWarmFlat);
    // Stretched hides hanging on loft drying rails
    clampBox(g, rx, FLOOR2_Y + 12, 52, rx, FLOOR2_Y + 28, 66, P.leatherTan);
    clampBox(g, rx, FLOOR2_Y + 14, 72, rx, FLOOR2_Y + 28, 88, P.hideCream);
  }

  // =========================================================================
  // 5. STEEP GABLE ROOF WITH PROJECTING HIDE-CURING EAVES & FRONT HOIST GABLE
  // =========================================================================
  const roofCz = Math.round((c + d) * 0.5); // 73
  const halfSpanZ = roofCz - c; // 49
  const roofRise = 40; // plate 102 -> ridge 142 (8.875m), ridge cap 145 (9.0625m)
  const overX = 10;
  const overZ = 11;

  // Fill gable end walls (left x = a..a+4 and right x = b-4..b) with timber-and-louver triangles
  for (let z = c; z <= d; z += 1) {
    const dist = Math.abs(z - roofCz);
    const h = plate + Math.round(roofRise * Math.max(0, 1 - dist / halfSpanZ));
    if (h > plate + 1) {
      clampBox(g, a, plate, z, a + 4, h, z, P.plaster);
      clampBox(g, b - 4, plate, z, b, h, z, P.plaster);
      // Gable timber collar beams and vertical king post
      if (Math.abs(z - roofCz) <= 2) {
        clampBox(g, a - 1, plate, z, a + 1, h, z, P.timberDarkFlat);
        clampBox(g, b - 1, plate, z, b + 1, h, z, P.timberDarkFlat);
      }
    }
  }
  // Gable attic ventilation louvers on left and right gable peaks
  for (const [wall, face, plane] of [
    [leftWall, 'left', a],
    [rightWall, 'right', b],
  ]) {
    wall(roofCz - 26, plate + 14, 1, roofCz + 26, plate + 16, 3, P.timberDarkFlat);
    addLouverBay(g, wall, face, plane, roofCz - 12, roofCz + 12, plate + 17, plate + 30, P);
  }

  // Main slate-shingled pitched roof with projecting hide-curing eaves
  for (let z = c - overZ; z <= d + overZ; z += 1) {
    const dist = Math.abs(z - roofCz);
    const t = dist / halfSpanZ;
    const h = plate + 1 + Math.round(roofRise * (1 - t));
    const ridgeKick = t > 0.92 ? Math.round((t - 0.92) * 14) : 0;
    const roofY = Math.max(plate - 7, h + ridgeKick);
    const courseStep = Math.floor(dist) % 5 === 0 ? 1 : 0;
    clampBox(g, a - overX, roofY - 2, z, b + overX, roofY + courseStep, z, P.roofSlate);
  }

  // Exposed timber rafter tails under projecting front and rear eaves
  for (let rx = a - 6; rx <= b + 6; rx += 8) {
    clampBox(g, rx, plate - 6, d + 2, rx + 1, plate - 3, d + overZ - 1, P.timberDarkFlat);
    clampBox(g, rx, plate - 6, c - overZ + 1, rx + 1, plate - 3, c - 2, P.timberDarkFlat);
  }
  // Heavy gable bargeboards at east and west roof overhangs
  for (let z = c - overZ; z <= d + overZ; z += 1) {
    const dist = Math.abs(z - roofCz);
    const roofY = Math.max(plate - 7, plate + 1 + Math.round(roofRise * (1 - dist / halfSpanZ)));
    clampBox(g, a - overX, roofY - 4, z, a - overX + 2, roofY + 1, z, P.timberDarkFlat);
    clampBox(g, b + overX - 2, roofY - 4, z, b + overX, roofY + 1, z, P.timberDarkFlat);
  }

  // Front cross-gable hoist dormer over central 2F loft door (x = 80..128, z = roofCz..d+10)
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
  // Hoist dormer decorative bargeboards and apex finial
  clampBox(g, dormCx - 1, plate + 18, d + 8, dormCx + 1, plate + 30, d + 10, P.timberDarkFlat);
  clampBox(g, dormCx, plate + 29, d + 9, dormCx, plate + 33, d + 9, P.brassAccent, 'forged_metal');

  // Main roof ridge beam and wrought-iron finials (y = 142..147)
  clampBox(g, a - overX - 1, 142, roofCz - 2, b + overX + 1, 145, roofCz + 2, P.roofRidge, 'forged_metal');
  clampBox(g, a - overX, 145, roofCz - 1, b + overX, 146, roofCz + 1, P.copperTrim, 'forged_metal');
  for (const fx of [a - overX + 2, b + overX - 2]) {
    clampBox(g, fx, 145, roofCz, fx, 149, roofCz, P.ironDark, 'forged_metal');
    clampBox(g, fx - 1, 147, roofCz, fx + 1, 147, roofCz, P.brassAccent, 'forged_metal');
  }

  // Re-assert clear main portal, hollow chimney flue, and clean stone soak-vat cavity
  g.clearBox(85, 11, 116, 123, 59, 138);
  g.clearBox(50, 16, 16, 54, 148, 20);
  g.clearBox(118, 4, 8, 168, 40, 20);

  // =========================================================================
  // 6. CURED HIDE DRAPES & GUILD SHOP PENNANTS (`clothParts`)
  // =========================================================================
  // Front guild pennants flanking the stone portico
  clothSpecs.push({
    pos: [71.5, 45, 134.5],
    size: [0.56, 1.48],
    tint: P.bannerForest,
    pin: 'top',
    amplitude: 0.05,
  });
  clothSpecs.push({
    pos: [136.5, 45, 134.5],
    size: [0.56, 1.48],
    tint: P.bannerRusset,
    pin: 'top',
    amplitude: 0.05,
  });
  // Cured leather hides hanging to air-dry under the projecting west and east eaves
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
  // Cured hides hanging under front eaves above the bow windows
  clothSpecs.push({
    pos: [46, 92, d + 7.5],
    size: [0.76, 0.96],
    tint: P.hideBannerOchre,
    pin: 'top',
    amplitude: 0.04,
  });
  clothSpecs.push({
    pos: [162, 92, d + 7.5],
    size: [0.76, 0.96],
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
        phase: r3(idx * 0.79),
      };
      if (cs.rotation) {
        part.rotation = Object.freeze(cs.rotation.map((v) => r4(v)));
      }
      return Object.freeze(part);
    })
  );

  const h = finish(entryId, g, ctx, {
    facadePlan,
    interiorMeta,
    glassPanes,
    clothParts,
    groundOffsetY: 0,
  });
  h.interactionSockets = interactionSockets;
  h.furnishingMeta = furnishingMeta;
  h.atomicSpec = atomicSpec;
  h.kineticParts = kineticParts;
  h.roomKit = roomKit;
  return h;
}

export default Object.freeze({
  entryId,
  facadePlan,
  interiorMeta,
  spec,
  build,
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_huntgear_tannery_entry',
    role: 'entry',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.8 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.6 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 5.2 }) }),
  }),
  Object.freeze({
    id: 'sock_huntgear_tannery_station',
    role: 'station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.8 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.9, z: 1.0 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 2.2 }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  category: 'building',
  functionalSlotType: 'workbench_anvil',
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'huntgear_tannery_branch_station',
      kind: 'station',
      domain: 'leather_tannery',
      socket: 'sock_huntgear_tannery_station',
      at: Object.freeze([0, 0.9, 1.0]),
    }),
  ]),
});

export const kineticParts = Object.freeze([]);

export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[12.5,9.5,10.5],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"ground_huntgear_showroom","floorId":0,"kind":"hall","x":0,"z":0,"hx":4,"hz":3,"floorY":0,"ceiling":3.6}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"ground_huntgear_showroom"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"ground_huntgear_showroom","floorId":0,"kind":"hall","x":-1.8225,"z":0,"hx":2.1775,"hz":3,"floorY":0,"ceiling":3.6},{"roomId":"ground_huntgear_showroom_alcove","floorId":0,"floorY":0,"ceiling":3.6,"kind":"alcove","x":2.3025,"z":0,"hx":1.6975,"hz":3}],"connectors":[{"id":"door_alt_ground_huntgear_showroom_alcove","kind":"doorway","from":"ground_huntgear_showroom","to":"ground_huntgear_showroom_alcove","points":[[-0.516,0,0],[1.284,0,0]]}],"targets":[{"id":"primary_focus","kind":"room","at":[-1.8225,0,0]},{"id":"ground_huntgear_showroom_alcove_target","kind":"room","at":[2.3025,0,0]}],"parts":[{"id":"finish_trim","roomId":"ground_huntgear_showroom"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

const _ROOMKIT_FLOORS = Object.freeze([0]);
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
