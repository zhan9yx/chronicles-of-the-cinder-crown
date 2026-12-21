/**
 * @file src/content/packs/settlement_layouts/world_event_and_estate_blueprints/la08_silk_dyehouse.js
 * Skill 15 Mastercraft standalone building module for LA08 World Event and Estate Blueprints:
 * `c9_blp_silk_dyehouse_branch` (丝绸双染分馆 / Silk Dyehouse Branch).
 *
 * Canal-quarter silk dyehouse and merchant guild branch architecture:
 * - Solid grounded rusticated stone plinth (y = 0..10) with canal-side drainage channels,
 *   front street porch steps, and rear stone dye-yard arcade apron.
 * - Rear covered stone-and-timber dye-yard arcade housing twin carved recessed stone dye vats:
 *   madder-red vat (west) and indigo vat (east), with true hollow recessed cavities recorded in
 *   `interiorMeta.waterCavities` and zero flat painted water planes.
 * - Cantilevered 2nd-floor long timber drying poles (`长木桁`) supported by diagonal corbel
 *   brackets, draped with billowing dyed silk bolts (`clothParts`) in madder, indigo, saffron,
 *   celadon, and ivory tones.
 * - Street-facing timber-and-stone portico hung with a gilded-border weaver's shuttle and
 *   brocade guild signboard (`织梭锦缎字号木匾`), flanked by glowing street lanterns and
 *   silk-bolt display windows (`glassPanes`).
 * - True 2-story walkable interior with 1F silk showroom, rear dye-yard passage, carved east
 *   timber staircase, 2F silk drying loft opening onto the cantilevered balcony, and hollow
 *   dye-boiler chimney flue (`flueChannels`).
 */

import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c9_blp_silk_dyehouse_branch';

const VOXEL_SIZE = 1 / 16; // 0.0625m
const DIM_X = 220; // 13.75m
const DIM_Y = 148; // 9.25m
const DIM_Z = 148; // 9.25m

export const facadePlan = Object.freeze({
  a: 18,
  b: 202,
  c: 34,
  d: 124,
  grade: 10,
  plate: 104,
});

const FLOOR1_Y = facadePlan.grade; // 10 -> 0.625m
const FLOOR2_Y = 60; // 3.75m (slab y = 58..60, clear 1F height y = 11..57 = 2.9375m)
const PLATE_Y = facadePlan.plate; // 104 -> 6.50m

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
      id: 'ground_silk_showroom',
      name: '一楼临街锦缎门市大厅',
      floor: 1,
      floorYMeters: r3(FLOOR1_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 24, x1: 196, y0: 11, y1: 57, z0: 40, z1: 118 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'rear_dyeyard_arcade',
      name: '后院双色染缸石槽廊庭',
      floor: 1,
      floorYMeters: r3(FLOOR1_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 20, x1: 200, y0: 11, y1: 55, z0: 8, z1: 33 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'second_dye_loft_gallery',
      name: '二楼彩绸理匹与整烫工坊',
      floor: 2,
      floorYMeters: r3(FLOOR2_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 24, x1: 196, y0: 61, y1: 103, z0: 40, z1: 118 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'second_drying_balcony',
      name: '二楼南挑晾绸长木桁露台',
      floor: 2,
      floorYMeters: r3(FLOOR2_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 66, x1: 154, y0: 61, y1: 100, z0: 125, z1: 141 }),
      walkable: true,
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'stair_f1_to_f2_east',
      fromFloor: 1,
      toFloor: 2,
      boundsVoxels: Object.freeze({ x0: 174, x1: 195, y0: FLOOR1_Y, y1: FLOOR2_Y, z0: 46, z1: 102 }),
      direction: 'north',
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'main_street_portal',
      face: 'front',
      floor: 1,
      clearWidthMeters: r3(36 * VOXEL_SIZE),
      clearHeightMeters: r3(43 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 92, x1: 127, y0: 11, y1: 53, z0: 118, z1: 130 }),
    }),
    Object.freeze({
      id: 'rear_dyeyard_portal',
      face: 'rear',
      floor: 1,
      clearWidthMeters: r3(26 * VOXEL_SIZE),
      clearHeightMeters: r3(41 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 97, x1: 122, y0: 11, y1: 51, z0: 28, z1: 40 }),
    }),
    Object.freeze({
      id: 'second_drying_balcony_door',
      face: 'front',
      floor: 2,
      clearWidthMeters: r3(32 * VOXEL_SIZE),
      clearHeightMeters: r3(34 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 94, x1: 125, y0: 61, y1: 94, z0: 118, z1: 126 }),
    }),
  ]),
  waterCavities: Object.freeze([
    Object.freeze({
      id: 'rear_madder_red_dye_vat',
      kind: 'madder_red_dye_vat',
      dyeColor: '#a82834',
      bedYMeters: r4(5 * VOXEL_SIZE),
      rimYMeters: r4(18 * VOXEL_SIZE),
      surfaceYMeters: r4(15.5 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 39, x1: 93, y0: 5, y1: 17, z0: 14, z1: 26 }),
      rimBoundsVoxels: Object.freeze({ x0: 34, x1: 98, y0: 4, y1: 18, z0: 10, z1: 30 }),
    }),
    Object.freeze({
      id: 'rear_indigo_dye_vat',
      kind: 'indigo_dye_vat',
      dyeColor: '#1f3b73',
      bedYMeters: r4(5 * VOXEL_SIZE),
      rimYMeters: r4(18 * VOXEL_SIZE),
      surfaceYMeters: r4(15.5 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 127, x1: 181, y0: 5, y1: 17, z0: 14, z1: 26 }),
      rimBoundsVoxels: Object.freeze({ x0: 122, x1: 186, y0: 4, y1: 18, z0: 10, z1: 30 }),
    }),
  ]),
  flueChannels: Object.freeze([
    Object.freeze({
      id: 'rear_dye_boiler_flue',
      hearthBoundsVoxels: Object.freeze({ x0: 26, x1: 42, y0: 11, y1: 32, z0: 38, z1: 50 }),
      boundsVoxels: Object.freeze({ x0: 31, x1: 35, y0: 16, y1: 145, z0: 31, z1: 35 }),
      hollow: true,
      hearthFloors: Object.freeze([0]),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '丝绸双染分馆',
  nameZh: '丝绸双染分馆',
  nameEn: 'Silk Dyehouse Branch',
  lore: '后院石槽设茜草与靛蓝双色染缸，二层挑出长木桁晾晒彩绸匹布，临街门廊挂织梭锦缎字号木匾。',
  category: 'building',
  archetype: 'LeasablePremisesArchetypeBase',
  baseClass: 'LeasablePremisesArchetypeBase',
  premisesCategory: 'artisan_workshop',
  polityId: 'kingdom_greyharbor_south',
  stories: 2,
  footprintW: 13.75,
  footprintD: 9.25,
  wallHeightM: 9.2,
  roofStyle: 'hip_and_clerestory_monitor',
  massingTopology: 'street_portico_cantilever_drying_rear_vat_arcade',
  signatureFeature: 'dual_madder_indigo_dye_vats_and_silk_drying_beams',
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

// Coarse-quantized painter keeps rich surface variation while staying greedy-mesh friendly
function coarsePaint(kind, base, step = 4) {
  const fn = paint(kind, base);
  return (x, y, z) => fn(Math.floor(x / step) * step, Math.floor(y / step) * step, Math.floor(z / step) * step);
}

function addStreetLantern(g, cx, topY, cz, bronze, iron, glow) {
  clampBox(g, cx, topY - 2, cz, cx, topY, cz, iron, 'forged_metal');
  clampBox(g, cx - 2, topY - 4, cz - 2, cx + 2, topY - 3, cz + 2, bronze, 'forged_metal');
  clampBox(g, cx - 2, topY - 9, cz - 2, cx + 2, topY - 5, cz + 2, glow, 'emissive_glass');
  for (const dx of [-2, 2]) {
    for (const dz of [-2, 2]) {
      clampBox(g, cx + dx, topY - 9, cz + dz, cx + dx, topY - 5, cz + dz, iron, 'forged_metal');
    }
  }
  clampBox(g, cx - 2, topY - 10, cz - 2, cx + 2, topY - 10, cz + 2, bronze, 'forged_metal');
  clampBox(g, cx, topY - 11, cz, cx, topY - 11, cz, bronze, 'forged_metal');
}

function addDyehouseWindowBay(g, stamp, face, plane, uCenter, vBase, halfW, height, P, glassSpecs, shutterColor) {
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

  // Recessed warm interior window glow at d = -4
  stamp(u0 + 1, vBase + 1, -4, u1 - 1, v1 - 1, -4, P.windowGlow, 'emissive_glass');

  // Fine dark timber mullions at d = -3..-2
  for (let u = u0; u <= u1; u += 4) {
    stamp(u, vBase, -3, u, v1, -2, P.timberDarkFlat);
  }
  for (let v = vBase; v <= v1; v += 6) {
    stamp(u0, v, -3, u1, v, -2, P.timberDarkFlat);
  }

  // Carved stone jambs, projecting stone sill, and twin corbels
  stamp(u0 - 2, vBase, -2, u0, v1, 2, P.stoneTrim);
  stamp(u1, vBase, -2, u1 + 2, v1, 2, P.stoneTrim);
  stamp(u0 - 4, vBase - 2, -2, u1 + 4, vBase - 1, 3, P.terracottaTrim);
  stamp(u0 - 3, vBase - 4, 1, u0 - 1, vBase - 3, 2, P.stoneTrim);
  stamp(u1 + 1, vBase - 4, 1, u1 + 3, vBase - 3, 2, P.stoneTrim);

  // Arched stone lintel or molded timber hood
  if (halfW >= 7) {
    archRing(stamp, {
      center: uCenter,
      spring: v1 - 2,
      radius: halfW - 1,
      thickness: 3,
      depth: 4,
      stone: P.stoneTrim,
      joint: P.mortarJoint,
      key: P.giltBronze,
    });
  } else {
    stamp(u0 - 3, v1 + 1, -1, u1 + 3, v1 + 2, 3, P.timberDarkFlat);
    stamp(u0 - 2, v1 + 3, 1, u1 + 2, v1 + 3, 2, P.terracottaTrim);
  }

  // Louvered dye-guild shutters flanking both sides with deep slats
  const shutterW = 5;
  for (const dir of [-1, 1]) {
    const su0 = dir < 0 ? u0 - 2 - shutterW : u1 + 3;
    const su1 = dir < 0 ? u0 - 3 : u1 + 2 + shutterW;
    stamp(su0, vBase, 1, su1, v1, 1, P.timberDarkFlat);
    stamp(su0, vBase, 2, su0, v1, 2, shutterColor);
    stamp(su1, vBase, 2, su1, v1, 2, shutterColor);
    stamp(su0, vBase, 2, su1, vBase + 1, 2, shutterColor);
    stamp(su0, v1 - 1, 2, su1, v1, 2, shutterColor);
    for (let lv = vBase + 3; lv <= v1 - 3; lv += 3) {
      stamp(su0 + 1, lv, 2, su1 - 1, lv, 3, shutterColor);
    }
    stamp(dir < 0 ? su1 - 1 : su0, vBase + 3, 3, dir < 0 ? su1 : su0 + 1, vBase + 4, 3, P.iron, 'forged_metal');
    stamp(dir < 0 ? su1 - 1 : su0, v1 - 4, 3, dir < 0 ? su1 : su0 + 1, v1 - 3, 3, P.iron, 'forged_metal');
  }

  glassSpecs.push({
    face,
    plane,
    u: uCenter,
    v: vBase + height * 0.5,
    d: -2.4,
    size: [r3((halfW * 2 - 1) * VOXEL_SIZE), r3((height - 1) * VOXEL_SIZE)],
    tint: 0xffe4b0,
  });
}

function addShuttleReliefPanel(stamp, uCenter, vBase, halfW, height, P, accentColor) {
  const u0 = uCenter - halfW;
  const u1 = uCenter + halfW;
  const v1 = vBase + height;
  stamp(u0 - 2, vBase, 1, u0 - 1, v1, 2, P.timberDarkFlat);
  stamp(u1 + 1, vBase, 1, u1 + 2, v1, 2, P.timberDarkFlat);
  stamp(u0 - 3, vBase - 1, 1, u1 + 3, vBase, 3, P.stoneTrim);
  stamp(u0 - 2, v1, 1, u1 + 2, v1 + 1, 3, P.timberLightFlat);
  for (let v = vBase + 4; v <= v1 - 4; v += 5) {
    stamp(u0, v, 1, u1, v + 1, 2, P.wallSecondaryFlat);
  }
  const vm = Math.round((vBase + v1) * 0.5);
  // Sculpted silk shuttle medallion in high relief
  stamp(uCenter - 3, vm - 2, 1, uCenter + 3, vm + 2, 3, accentColor);
  stamp(uCenter - 4, vm - 1, 2, uCenter + 4, vm + 1, 3, P.giltBronze, 'forged_metal');
  stamp(uCenter - 1, vm - 3, 2, uCenter + 1, vm + 3, 4, P.giltBronze, 'forged_metal');
  if (halfW >= 6) {
    archRing(stamp, {
      center: uCenter,
      spring: v1 - 2,
      radius: halfW - 1,
      thickness: 3,
      depth: 3,
      stone: P.stoneTrim,
      joint: P.mortarJoint,
      key: accentColor,
    });
  }
}

function addBeltStringcourse(stamp, u0, u1, y, P, dentils = true) {
  stamp(u0, y, 1, u1, y + 1, 2, P.stoneTrim);
  stamp(u0, y + 2, 1, u1, y + 3, 4, P.timberDarkFlat);
  stamp(u0, y + 4, 1, u1, y + 4, 3, P.terracottaTrim);
  if (dentils) {
    for (let u = u0 + 2; u <= u1 - 2; u += 5) {
      stamp(u, y - 1, 1, u + 1, y, 3, P.timberLightFlat);
    }
  }
}

function addCornerQuoins(stamp, uEdge, inwardSign, y0, y1, P) {
  for (let y = y0; y <= y1 - 3; y += 5) {
    const longCourse = Math.floor((y - y0) / 5) % 2 === 0;
    const len = longCourse ? 6 : 4;
    const ua = uEdge;
    const ub = uEdge + inwardSign * len;
    stamp(Math.min(ua, ub), y, 1, Math.max(ua, ub), y + 3, 2, P.stoneTrim);
  }
}

function addTimberHalfFraming(stamp, u0, u1, y0, y1, P) {
  stamp(u0, y0, 1, u1, y0 + 1, 2, P.timberDarkFlat);
  stamp(u0, y1 - 1, 1, u1, y1, 2, P.timberDarkFlat);
  const steps = Math.max(4, Math.min(12, Math.floor((u1 - u0) / 2)));
  for (let s = 0; s <= steps; s += 1) {
    const t = s / steps;
    const u = Math.round(u0 + t * (u1 - u0));
    const v = Math.round(y0 + t * (y1 - y0));
    stamp(u, v, 1, u + 1, v + 1, 2, P.timberLightFlat);
  }
}

function _buildRoomKitBase(ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);
  const { a, b, c, d, grade, plate } = facadePlan;

  const P = {
    plinthDark: coarsePaint('ashlar', 0x4b4a46, 4),
    plinthStone: coarsePaint('ashlar', 0x6c6860, 4),
    plinthWet: 0x3b3d3e,
    stoneTrim: 0xa99e8a,
    mortarJoint: 0x766e60,
    cobbleFloor: coarsePaint('ashlar', 0x948d80, 4),
    wallPrimary: coarsePaint('plaster', 0xeee4cf, 6),
    wallUpper: coarsePaint('plaster', 0xf4eddc, 6),
    wallSecondaryFlat: 0xd9cdb4,
    terracottaTrim: 0xb95a3d,
    terracottaDark: 0x8e3f28,
    roofSlate: coarsePaint('tile', 0x35485e, 4),
    roofSlateAlt: coarsePaint('tile', 0x465d76, 4),
    roofRidge: 0x263547,
    timberDark: coarsePaint('timber', 0x4e3524, 4),
    timberDarkFlat: 0x4e3524,
    timberLight: coarsePaint('timber', 0x8a5f3b, 4),
    timberLightFlat: 0x8a5f3b,
    timberPlank: coarsePaint('timber', 0xa6794d, 4),
    madderRed: 0xb42f39,
    madderDark: 0x7e1f27,
    madderStain: 0x6f393c,
    indigoBlue: 0x22427c,
    indigoDark: 0x162c54,
    indigoStain: 0x36435b,
    saffronGold: 0xdfb24c,
    celadonJade: 0x3c8b78,
    vermilionSilk: 0xd4564d,
    royalPlum: 0x6b3266,
    ivorySilk: 0xf4ead2,
    shutterIndigo: 0x294c7a,
    shutterMadder: 0x9a3038,
    windowGlow: 0xffd982,
    lanternGlow: 0xffe6a2,
    hearthGlow: 0xff6e2b,
    iron: 0x343a42,
    giltBronze: 0xd6a642,
    copperKettle: 0xb86d3b,
    foliage: 0x3f7640,
  };

  const glassSpecs = [];
  const clothSpecs = [];

  // =========================================================================
  // 1. GROUNDED CANAL-QUARTER STONE PLINTH & YARD APRON (y = 0..10)
  // =========================================================================
  // Main stone foundation pad spanning full footprint x = 4..215, z = 4..143
  clampBox(g, 8, 0, 8, 212, 4, 134, P.plinthDark);
  clampBox(g, 12, 4, 10, 208, grade, 130, P.plinthStone);
  // West and east stepped stone canal-side curbs reaching x = 4 and x = 215
  clampBox(g, 4, 0, 28, 12, 5, 128, P.plinthDark);
  clampBox(g, 6, 5, 32, 16, 9, 124, P.plinthStone);
  clampBox(g, 208, 0, 28, 215, 5, 128, P.plinthDark);
  clampBox(g, 204, 5, 32, 213, 9, 124, P.plinthStone);
  // Rear stone dye-yard paving terrace reaching z = 4
  clampBox(g, 14, 0, 4, 206, 4, 34, P.plinthDark);
  clampBox(g, 18, 4, 6, 202, grade, 34, P.cobbleFloor);
  // Front street-facing portico plinth and broad stone entry steps reaching z = 145
  clampBox(g, 74, 0, 124, 146, grade, 138, P.plinthStone);
  clampBox(g, 84, 0, 139, 136, 7, 141, P.plinthStone);
  clampBox(g, 86, 0, 142, 134, 4, 144, P.cobbleFloor);
  clampBox(g, 88, 0, 145, 132, 2, 145, P.plinthDark);
  // Flanking entry cheek piers with gilded bronze finials
  for (const sx of [78, 138]) {
    clampBox(g, sx, 4, 134, sx + 4, 14, 143, P.stoneTrim);
    clampBox(g, sx - 1, 15, 139, sx + 5, 16, 144, P.terracottaTrim);
    clampBox(g, sx + 1, 17, 141, sx + 3, 19, 143, P.giltBronze, 'forged_metal');
  }

  // Carved drainage arches in the plinth skirt on left, right, and front wings
  for (const ax of [34, 58, 162, 186]) {
    g.clearBox(ax - 5, 2, 127, ax + 5, 7, 134);
    clampBox(g, ax - 6, 7, 128, ax + 6, 9, 131, P.stoneTrim);
  }
  for (const az of [50, 79, 108]) {
    g.clearBox(6, 2, az - 5, 14, 7, az + 5);
    clampBox(g, 10, 7, az - 6, 14, 9, az + 6, P.stoneTrim);
    g.clearBox(206, 2, az - 5, 214, 7, az + 5);
    clampBox(g, 206, 7, az - 6, 210, 9, az + 6, P.stoneTrim);
  }

  // =========================================================================
  // 2. MAIN TWO-STORY DYEHOUSE SHELL & WALKABLE INTERIOR FLOORS
  // =========================================================================
  // Exterior shell walls (thickness = 6 voxels: outer planes at a=18, b=202, c=34, d=124)
  clampBox(g, a, grade, c, b, FLOOR2_Y - 1, d, P.wallPrimary);
  clampBox(g, a, FLOOR2_Y, c, b, plate, d, P.wallUpper);
  // Carve 1F walkable interior (x = 24..196, y = 11..57, z = 40..118)
  g.clearBox(a + 6, grade + 1, c + 6, b - 6, FLOOR2_Y - 3, d - 6);
  // Carve 2F walkable interior (x = 24..196, y = 61..103, z = 40..118)
  g.clearBox(a + 6, FLOOR2_Y + 1, c + 6, b - 6, plate - 1, d - 6);

  // 1F stone-and-slate checker showroom floor (y = 10)
  for (let z = c + 6; z <= d - 6; z += 8) {
    for (let x = a + 6; x <= b - 6; x += 8) {
      const alt = ((Math.floor(x / 8) + Math.floor(z / 8)) % 2) === 0;
      clampBox(g, x, grade, z, Math.min(b - 6, x + 7), grade, Math.min(d - 6, z + 7), alt ? P.cobbleFloor : P.wallSecondaryFlat);
    }
  }
  // 2F heavy timber floor slab and exposed ceiling beams (y = 58..60)
  clampBox(g, a + 6, FLOOR2_Y - 2, c + 6, b - 6, FLOOR2_Y, d - 6, P.timberPlank);
  for (let bx = a + 20; bx <= b - 20; bx += 22) {
    clampBox(g, bx - 1, FLOOR2_Y - 4, c + 6, bx + 1, FLOOR2_Y - 2, d - 6, P.timberDarkFlat);
    clampBox(g, bx - 1, plate - 3, c + 6, bx + 1, plate - 1, d - 6, P.timberDarkFlat);
  }
  // Interior 1F timber colonnade posts supporting the dye loft floor
  for (const px of [72, 148]) {
    for (const pz of [64, 96]) {
      clampBox(g, px - 2, grade + 1, pz - 2, px + 2, grade + 3, pz + 2, P.stoneTrim);
      clampBox(g, px - 1, grade + 4, pz - 1, px + 1, FLOOR2_Y - 5, pz + 1, P.timberDarkFlat);
      clampBox(g, px - 2, FLOOR2_Y - 4, pz - 2, px + 2, FLOOR2_Y - 3, pz + 2, P.timberLightFlat);
    }
  }

  // =========================================================================
  // 3. FOUR-SIDE TRUE 3D ARCHITECTURAL RELIEF (wallFrame, steppedPier, archRing)
  // =========================================================================
  const fFront = wallFrame(g, 'front', d);
  const fRear = wallFrame(g, 'rear', c);
  const fLeft = wallFrame(g, 'left', a);
  const fRight = wallFrame(g, 'right', b);

  // Continuous plinth dado, belt stringcourses, eave cornices, and corner quoins on all 4 facades
  for (const [stamp, u0, u1] of [
    [fFront, a, b],
    [fRear, a, b],
    [fLeft, c, d],
    [fRight, c, d],
  ]) {
    stamp(u0, grade, 1, u1, grade + 3, 2, P.plinthStone);
    addBeltStringcourse(stamp, u0, u1, grade + 3, P, false);
    stamp(u0, 30, 1, u1, 31, 2, P.stoneTrim);
    stamp(u0, 72, 1, u1, 73, 2, P.stoneTrim);
    addBeltStringcourse(stamp, u0, u1, 56, P, true);
    addBeltStringcourse(stamp, u0, u1, 99, P, true);
    addCornerQuoins(stamp, u0, 1, grade + 8, plate - 5, P);
    addCornerQuoins(stamp, u1, -1, grade + 8, plate - 5, P);
  }

  // --- FRONT (SOUTH) FACADE: Street portico, silk display bays, stepped piers, 2F balcony doors ---
  for (const px of [28, 72, 88, 132, 148, 192]) {
    steppedPier(fFront, { center: px, base: grade, spring: 55, half: 3, stone: P.stoneTrim, trim: P.timberDarkFlat });
    steppedPier(fFront, { center: px, base: 61, spring: 98, half: 3, stone: P.timberDarkFlat, trim: P.giltBronze });
  }
  // Main Street Portal (clear x = 92..127, y = 11..53)
  g.clearBox(92, grade + 1, d - 6, 127, 53, d + 6);
  archRing(fFront, {
    center: 110,
    spring: 38,
    radius: 18,
    thickness: 4,
    depth: 5,
    stone: P.stoneTrim,
    joint: P.mortarJoint,
    key: P.madderRed,
  });
  fFront(89, grade + 1, -2, 91, 53, 3, P.stoneTrim);
  fFront(128, grade + 1, -2, 130, 53, 3, P.stoneTrim);

  // Flanking 1F silk-bolt display windows and 2F shuttered loft windows on Front
  addDyehouseWindowBay(g, fFront, 'front', d, 50, 21, 9, 26, P, glassSpecs, P.shutterMadder);
  addDyehouseWindowBay(g, fFront, 'front', d, 170, 21, 9, 26, P, glassSpecs, P.shutterIndigo);
  addDyehouseWindowBay(g, fFront, 'front', d, 50, 68, 9, 24, P, glassSpecs, P.shutterIndigo);
  addDyehouseWindowBay(g, fFront, 'front', d, 170, 68, 9, 24, P, glassSpecs, P.shutterMadder);
  // Exposed timber framing accents between front bays
  addTimberHalfFraming(fFront, 75, 85, 62, 97, P);
  addTimberHalfFraming(fFront, 135, 145, 62, 97, P);

  // 2F double doorway opening directly onto the cantilevered silk-drying balcony (x = 94..125, y = 61..94)
  g.clearBox(94, FLOOR2_Y + 1, d - 6, 125, 94, d + 4);
  fFront(91, FLOOR2_Y + 1, -2, 93, 95, 2, P.timberDarkFlat);
  fFront(126, FLOOR2_Y + 1, -2, 128, 95, 2, P.timberDarkFlat);
  fFront(91, 94, -2, 128, 96, 3, P.timberDarkFlat);

  // --- REAR (NORTH) FACADE: Dye-yard portal, boiler chimney breast, 2F loft windows ---
  for (const px of [28, 66, 92, 128, 154, 192]) {
    steppedPier(fRear, { center: px, base: grade, spring: 55, half: 3, stone: P.stoneTrim, trim: P.timberDarkFlat });
    steppedPier(fRear, { center: px, base: 61, spring: 98, half: 3, stone: P.timberDarkFlat, trim: P.terracottaTrim });
  }
  // Rear dye-yard portal (clear x = 97..122, y = 11..51)
  g.clearBox(97, grade + 1, c - 6, 122, 51, c + 6);
  archRing(fRear, {
    center: 110,
    spring: 39,
    radius: 13,
    thickness: 3,
    depth: 4,
    stone: P.stoneTrim,
    joint: P.mortarJoint,
    key: P.indigoBlue,
  });
  // Rear 1F & 2F shuttered workshop windows
  addDyehouseWindowBay(g, fRear, 'rear', c, 79, 21, 7, 25, P, glassSpecs, P.shutterMadder);
  addDyehouseWindowBay(g, fRear, 'rear', c, 141, 21, 7, 25, P, glassSpecs, P.shutterIndigo);
  addDyehouseWindowBay(g, fRear, 'rear', c, 173, 21, 7, 25, P, glassSpecs, P.shutterMadder);
  addDyehouseWindowBay(g, fRear, 'rear', c, 52, 68, 7, 24, P, glassSpecs, P.shutterMadder);
  addDyehouseWindowBay(g, fRear, 'rear', c, 110, 68, 9, 24, P, glassSpecs, P.shutterIndigo);
  addDyehouseWindowBay(g, fRear, 'rear', c, 168, 68, 8, 24, P, glassSpecs, P.shutterMadder);
  addShuttleReliefPanel(fRear, 79, 68, 6, 22, P, P.madderRed);
  addShuttleReliefPanel(fRear, 141, 68, 6, 22, P, P.indigoBlue);

  // --- LEFT (WEST) FACADE: 3-bay canal facade with piers, shuttered windows, shuttle medallion ---
  for (const pz of [42, 66, 92, 116]) {
    steppedPier(fLeft, { center: pz, base: grade, spring: 55, half: 3, stone: P.stoneTrim, trim: P.timberDarkFlat });
    steppedPier(fLeft, { center: pz, base: 61, spring: 98, half: 3, stone: P.timberDarkFlat, trim: P.giltBronze });
  }
  addDyehouseWindowBay(g, fLeft, 'left', a, 54, 21, 6, 25, P, glassSpecs, P.shutterMadder);
  addDyehouseWindowBay(g, fLeft, 'left', a, 104, 21, 6, 25, P, glassSpecs, P.shutterIndigo);
  addShuttleReliefPanel(fLeft, 79, 21, 6, 25, P, P.madderRed);
  addDyehouseWindowBay(g, fLeft, 'left', a, 54, 68, 6, 24, P, glassSpecs, P.shutterIndigo);
  addDyehouseWindowBay(g, fLeft, 'left', a, 79, 68, 6, 24, P, glassSpecs, P.shutterMadder);
  addDyehouseWindowBay(g, fLeft, 'left', a, 104, 68, 6, 24, P, glassSpecs, P.shutterIndigo);

  // --- RIGHT (EAST) FACADE: 3-bay canal facade matching east stairwell & loft ---
  for (const pz of [42, 66, 92, 116]) {
    steppedPier(fRight, { center: pz, base: grade, spring: 55, half: 3, stone: P.stoneTrim, trim: P.timberDarkFlat });
    steppedPier(fRight, { center: pz, base: 61, spring: 98, half: 3, stone: P.timberDarkFlat, trim: P.giltBronze });
  }
  addDyehouseWindowBay(g, fRight, 'right', b, 54, 21, 6, 25, P, glassSpecs, P.shutterIndigo);
  addDyehouseWindowBay(g, fRight, 'right', b, 104, 21, 6, 25, P, glassSpecs, P.shutterMadder);
  addShuttleReliefPanel(fRight, 79, 21, 6, 25, P, P.indigoBlue);
  addDyehouseWindowBay(g, fRight, 'right', b, 54, 68, 6, 24, P, glassSpecs, P.shutterMadder);
  addDyehouseWindowBay(g, fRight, 'right', b, 79, 68, 6, 24, P, glassSpecs, P.shutterIndigo);
  addDyehouseWindowBay(g, fRight, 'right', b, 104, 68, 6, 24, P, glassSpecs, P.shutterMadder);

  // =========================================================================
  // 4. REAR COVERED DYE-YARD ARCADE & TWIN RECESSED STONE DYE VATS
  //    (STRICTLY HOLLOW waterCavities - ZERO BAKED WATER PLANES!)
  // =========================================================================
  // Rear stone-and-timber open arcade columns along z = 8..11
  for (const cx of [22, 62, 100, 120, 158, 198]) {
    clampBox(g, cx - 2, grade + 1, 7, cx + 2, grade + 5, 11, P.stoneTrim);
    clampBox(g, cx - 1, grade + 6, 8, cx + 1, 51, 10, P.timberDarkFlat);
    // Diagonal timber knee braces under arcade tie beam
    for (let s = 0; s < 5; s += 1) {
      clampBox(g, cx - 1, 44 + s, 11 + s, cx + 1, 46 + s, 12 + s, P.timberLightFlat);
    }
  }
  // Rear arcade horizontal lintel beam & side tie beams
  clampBox(g, 20, 50, 7, 200, 53, 11, P.timberDarkFlat);
  for (const sx of [21, 199]) {
    clampBox(g, sx - 1, 50, 11, sx + 1, 53, c, P.timberDarkFlat);
  }
  // Sloped slate-tile lean-to arcade roof sheltering the rear dye vats (z = 5..34, y = 52..62)
  for (let z = 5; z <= c - 1; z += 1) {
    const t = (z - 5) / (c - 6);
    const h = 52 + Math.round(t * 9);
    for (let x = 18; x <= 202; x += 1) {
      const rib = Math.floor(x / 5) % 2 === 0 ? 1 : 0;
      clampBox(g, x, h - 1, z, x, h + rib, z, rib ? P.roofSlate : P.roofSlateAlt);
    }
  }
  // Exposed rafter tails under rear arcade eave
  for (let x = 24; x <= 196; x += 8) {
    clampBox(g, x, 50, 5, x + 1, 51, 10, P.timberDarkFlat);
  }

  // --- WEST VAT: Madder-Red Stone Dye Vat (`rear_madder_red_dye_vat`) ---
  // Outer carved limestone trough walls (x = 34..98, y = 4..18, z = 10..30)
  clampBox(g, 34, 4, 10, 98, 17, 30, P.plinthStone);
  // Madder-stained carved stone rim coping & inner stepped lip
  clampBox(g, 33, 17, 9, 99, 18, 31, P.stoneTrim);
  clampBox(g, 36, 18, 11, 96, 18, 29, P.madderStain);
  // Wet stone basin floor at y = 4, then CARVE 100% HOLLOW CAVITY (x=39..93, y=5..19, z=14..26)
  clampBox(g, 39, 4, 14, 93, 4, 26, P.plinthWet);
  g.clearBox(39, 5, 14, 93, 21, 26);
  // Brass dye-vat drain valve & wooden stirring pole resting across west corner
  clampBox(g, 65, 12, 8, 67, 14, 10, P.giltBronze, 'forged_metal');
  clampBox(g, 42, 19, 10, 44, 19, 30, P.timberLightFlat);
  // Stacked dyed madder silk skeins on a stone bench beside the west vat
  clampBox(g, 24, grade + 1, 14, 32, grade + 6, 26, P.timberDarkFlat);
  clampBox(g, 25, grade + 7, 16, 31, grade + 10, 24, P.madderRed);

  // --- EAST VAT: Indigo Stone Dye Vat (`rear_indigo_dye_vat`) ---
  // Outer carved limestone trough walls (x = 122..186, y = 4..18, z = 10..30)
  clampBox(g, 122, 4, 10, 186, 17, 30, P.plinthStone);
  // Indigo-stained carved stone rim coping & inner stepped lip
  clampBox(g, 121, 17, 9, 187, 18, 31, P.stoneTrim);
  clampBox(g, 124, 18, 11, 184, 18, 29, P.indigoStain);
  // Wet stone basin floor at y = 4, then CARVE 100% HOLLOW CAVITY (x=127..181, y=5..19, z=14..26)
  clampBox(g, 127, 4, 14, 181, 4, 26, P.plinthWet);
  g.clearBox(127, 5, 14, 181, 21, 26);
  // Brass dye-vat drain valve & wooden stirring pole resting across east corner
  clampBox(g, 153, 12, 8, 155, 14, 10, P.giltBronze, 'forged_metal');
  clampBox(g, 176, 19, 10, 178, 19, 30, P.timberLightFlat);
  // Stacked dyed indigo silk skeins on a stone bench beside the east vat
  clampBox(g, 188, grade + 1, 14, 196, grade + 6, 26, P.timberDarkFlat);
  clampBox(g, 189, grade + 7, 16, 195, grade + 10, 24, P.indigoBlue);

  // =========================================================================
  // 5. STREET PORTICO, WEAVER'S SHUTTLE SIGNBOARD, & 2F CANTILEVERED DRYING RACK
  // =========================================================================
  const bx0 = 64;
  const bx1 = 156;
  const bz0 = d + 1; // 125
  const bz1 = 142;

  // Ground-floor street portico columns anchored on the stone plinth (y = 10..58)
  for (const px of [78, 92, 128, 142]) {
    clampBox(g, px - 2, grade + 1, 134, px + 2, grade + 5, 138, P.stoneTrim);
    clampBox(g, px - 1, grade + 6, 135, px + 1, 57, 137, P.timberDarkFlat);
    clampBox(g, px - 2, 54, 134, px + 2, 57, 138, P.timberLightFlat);
  }
  // Portico overhead beam and arched timber spandrels (y = 55..59)
  clampBox(g, 74, 56, 134, 146, 59, 139, P.timberDarkFlat);
  clampBox(g, 74, 58, 139, 146, 59, 140, P.giltBronze, 'forged_metal');

  // --- STREET-FACING GUILD SIGNBOARD (`织梭锦缎字号木匾`) ---
  // Suspended cleanly under the portico lintel (x = 92..128, y = 46..54, z = 138..141)
  // Forged-iron suspension chains from portico beam y = 56 down to signboard top y = 54
  clampBox(g, 97, 54, 139, 98, 56, 139, P.iron, 'forged_metal');
  clampBox(g, 122, 54, 139, 123, 56, 139, P.iron, 'forged_metal');
  // Carved dark lacquer timber plaque body with gilded bronze molding frame
  clampBox(g, 92, 46, 138, 128, 54, 140, P.timberDarkFlat);
  clampBox(g, 91, 45, 139, 129, 46, 141, P.giltBronze, 'forged_metal');
  clampBox(g, 91, 54, 139, 129, 55, 141, P.giltBronze, 'forged_metal');
  clampBox(g, 91, 46, 139, 92, 54, 141, P.giltBronze, 'forged_metal');
  clampBox(g, 128, 46, 139, 129, 54, 141, P.giltBronze, 'forged_metal');
  // Sculpted weaver's shuttle (`织梭`) & twin madder/indigo brocade ribbons in relief on signboard
  clampBox(g, 96, 48, 141, 104, 52, 141, P.madderRed);
  clampBox(g, 116, 48, 141, 124, 52, 141, P.indigoBlue);
  clampBox(g, 104, 49, 141, 116, 51, 142, P.giltBronze, 'forged_metal');
  clampBox(g, 108, 48, 141, 112, 52, 142, P.saffronGold, 'forged_metal');

  // Street portico warm bronze lanterns flanking the signboard
  addStreetLantern(g, 85, 55, 137, P.giltBronze, P.iron, P.lanternGlow);
  addStreetLantern(g, 135, 55, 137, P.giltBronze, P.iron, P.lanternGlow);

  // --- 2F CANTILEVERED SILK-DRYING BALCONY & LONG TIMBER DRYING POLES (`长木桁`) ---
  // Diagonal timber corbel brackets supporting the cantilevered balcony deck (zero floating parts)
  for (const kx of [68, 86, 134, 152]) {
    clampBox(g, kx - 1, 38, d + 1, kx + 1, 58, d + 3, P.timberDarkFlat);
    for (let step = 0; step <= 16; step += 1) {
      const sy = 42 + step;
      const sz = d + 2 + Math.round((step / 16) * 15);
      clampBox(g, kx - 1, sy, sz - 2, kx + 1, sy + 2, sz, P.timberLightFlat);
    }
    clampBox(g, kx - 1, 57, d + 1, kx + 1, 59, bz1, P.timberDarkFlat);
  }
  // 2F drying balcony plank deck (y = 58..60)
  clampBox(g, bx0, 58, bz0, bx1, 60, bz1, P.timberPlank);
  clampBox(g, bx0 - 1, 58, bz1, bx1 + 1, 59, bz1 + 1, P.terracottaTrim);

  // Balcony timber balustrade (y = 61..73)
  clampBox(g, bx0 + 1, 61, bz1 - 1, bx1 - 1, 63, bz1, P.timberDarkFlat);
  clampBox(g, bx0 + 1, 72, bz1 - 1, bx1 - 1, 73, bz1, P.timberLightFlat);
  for (let x = bx0 + 4; x <= bx1 - 4; x += 4) {
    clampBox(g, x, 64, bz1 - 1, x + 1, 71, bz1 - 1, P.timberLightFlat);
  }
  for (const rx of [bx0 + 1, bx1 - 1]) {
    clampBox(g, rx, 61, bz0 + 1, rx, 63, bz1 - 1, P.timberDarkFlat);
    clampBox(g, rx, 72, bz0 + 1, rx, 73, bz1 - 1, P.timberLightFlat);
    for (let z = bz0 + 3; z <= bz1 - 3; z += 4) {
      clampBox(g, rx, 64, z, rx, 71, z + 1, P.timberLightFlat);
    }
  }

  // Tall 2F balcony drying frame posts rising to y = 100 and supporting the long projecting silk poles
  for (const px of [66, 92, 128, 154]) {
    clampBox(g, px - 1, 61, bz1 - 2, px + 1, 100, bz1, P.timberDarkFlat);
    // Horizontal cantilever outrigger arms projecting outward to z = 146 for hanging silk bolts
    clampBox(g, px - 1, 94, d + 1, px + 1, 96, 146, P.timberLightFlat);
    // Diagonal knee braces tying outriggers back to vertical posts
    for (let s = 0; s < 5; s += 1) {
      clampBox(g, px - 1, 89 + s, bz1 + s, px + 1, 90 + s, bz1 + s + 1, P.timberDarkFlat);
    }
  }
  // Long horizontal timber silk-drying poles (`长木桁`) spanning across x = 30..190!
  // Anchor outer wing outriggers at x = 36 and x = 184 into the 2F front piers so nothing floats
  for (const ox of [36, 184]) {
    clampBox(g, ox - 1, 86, d + 1, ox + 1, 96, d + 3, P.timberDarkFlat);
    for (let s = 0; s <= 10; s += 1) {
      clampBox(g, ox - 1, 86 + s, d + 2 + s, ox + 1, 87 + s, d + 3 + s, P.timberLightFlat);
    }
    clampBox(g, ox - 1, 94, d + 1, ox + 1, 96, 138, P.timberLightFlat);
  }
  // Continuous front upper silk-drying pole (outer rank at z = 144, inner rank at z = 136)
  clampBox(g, 62, 95, 143, 158, 96, 145, P.timberPlank);
  clampBox(g, 32, 95, 135, 188, 96, 137, P.timberPlank);
  // Brass pole end-caps
  for (const ex of [61, 159]) {
    clampBox(g, ex, 95, 143, ex, 96, 145, P.giltBronze, 'forged_metal');
  }
  for (const ex of [31, 189]) {
    clampBox(g, ex, 95, 135, ex, 96, 137, P.giltBronze, 'forged_metal');
  }

  // Rear 2F cantilevered timber drying pole above the dye-yard arcade (x = 46..174, z = 22..24, y = 94..95)
  for (const rx of [50, 92, 128, 170]) {
    clampBox(g, rx - 1, 85, c - 3, rx + 1, 95, c - 1, P.timberDarkFlat);
    for (let s = 0; s <= 9; s += 1) {
      clampBox(g, rx - 1, 85 + s, c - 2 - s, rx + 1, 86 + s, c - 1 - s, P.timberLightFlat);
    }
    clampBox(g, rx - 1, 94, 21, rx + 1, 95, c - 1, P.timberLightFlat);
  }
  clampBox(g, 46, 94, 22, 174, 95, 24, P.timberPlank);

  // =========================================================================
  // 6. INTERIOR STAIRCASE, DYE-BOILER CHIMNEY (HOLLOW FLUE), & WORKSHOP PROPS
  // =========================================================================
  // Carved timber staircase along east wall (x = 174..195, z = 46..102, y = 10..60)
  g.clearBox(174, FLOOR2_Y - 2, 46, 196, FLOOR2_Y + 1, 100);
  const stairSteps = 25;
  for (let s = 0; s < stairSteps; s += 1) {
    const sy = FLOOR1_Y + 1 + s * 2;
    const sz = 98 - s * 2;
    clampBox(g, 176, FLOOR1_Y + 1, sz - 1, 195, sy, sz, P.timberPlank);
    clampBox(g, 175, sy + 1, sz, 176, sy + 10, sz, P.timberDarkFlat);
    clampBox(g, 175, sy + 10, sz - 1, 176, sy + 11, sz + 1, P.timberLightFlat);
  }
  // 2F stairwell railing
  clampBox(g, 173, FLOOR2_Y + 1, 46, 174, FLOOR2_Y + 11, 100, P.timberDarkFlat);
  for (let z = 50; z <= 96; z += 6) {
    g.clearBox(173, FLOOR2_Y + 3, z, 174, FLOOR2_Y + 9, z + 3);
  }

  // Rear-west dye-liquor boiling stove & TRUE HOLLOW CHIMNEY FLUE (x = 31..35, z = 31..35, y = 16..145)
  clampBox(g, 26, grade + 1, 36, 42, 32, 48, P.plinthStone);
  g.clearBox(30, grade + 2, 41, 38, 24, 49);
  clampBox(g, 31, grade + 2, 42, 37, grade + 4, 46, P.hearthGlow, 'emissive_glass');
  // Copper dye-boiling cauldron embedded atop the stove
  clampBox(g, 29, 27, 39, 39, 33, 47, P.copperKettle, 'forged_metal');
  g.clearBox(31, 31, 41, 37, 34, 45);
  // Masonry chimney stack rising cleanly through the roof to y = 144
  clampBox(g, 28, 28, 28, 38, 143, 38, P.plinthStone);
  clampBox(g, 26, 142, 26, 40, 144, 40, P.terracottaTrim);
  clampBox(g, 27, 145, 27, 39, 145, 39, P.stoneTrim);
  g.clearBox(31, 16, 31, 35, 147, 35);

  // 1F Silk Showroom Furnishings: brocade display counters & folded dyed silk bolt shelves
  // West showroom counter with stacked madder & saffron silk bolts
  clampBox(g, 38, grade + 1, 76, 66, grade + 10, 88, P.timberDarkFlat);
  clampBox(g, 37, grade + 11, 75, 67, grade + 11, 89, P.timberPlank);
  clampBox(g, 41, grade + 12, 78, 50, grade + 15, 86, P.madderRed);
  clampBox(g, 53, grade + 12, 78, 63, grade + 15, 86, P.saffronGold);
  // East showroom counter with indigo & celadon silk bolts
  clampBox(g, 134, grade + 1, 76, 162, grade + 10, 88, P.timberDarkFlat);
  clampBox(g, 133, grade + 11, 75, 163, grade + 11, 89, P.timberPlank);
  clampBox(g, 137, grade + 12, 78, 147, grade + 15, 86, P.indigoBlue);
  clampBox(g, 150, grade + 12, 78, 159, grade + 15, 86, P.celadonJade);

  // 2F Silk Loft Furnishings: central silk-inspection worktable & wooden spool racks
  clampBox(g, 82, FLOOR2_Y + 1, 68, 138, FLOOR2_Y + 9, 86, P.timberLightFlat);
  g.clearBox(85, FLOOR2_Y + 1, 71, 135, FLOOR2_Y + 7, 83);
  clampBox(g, 88, FLOOR2_Y + 10, 72, 110, FLOOR2_Y + 10, 82, P.vermilionSilk);
  clampBox(g, 114, FLOOR2_Y + 10, 72, 132, FLOOR2_Y + 10, 82, P.ivorySilk);

  // =========================================================================
  // 7. SLATE-TILE HIPPED ROOF WITH CLERESTORY STEAM-VENT MONITOR (y = 104..146)
  // =========================================================================
  const over = 8;
  const rx0 = a - over;
  const rx1 = b + over;
  const rz0 = c - over;
  const rz1 = d + over;
  const rcx = (a + b) * 0.5;
  const rcz = (c + d) * 0.5;
  const halfSpanX = (b - a) * 0.5 + over;
  const halfSpanZ = (d - c) * 0.5 + over;
  const roofRise = 28; // main hip roof rises to y = 132

  // Exposed carved timber rafter tails under all 4 eaves (y = 102..103)
  for (let x = rx0 + 4; x <= rx1 - 4; x += 6) {
    clampBox(g, x, plate - 2, rz0 + 1, x + 1, plate - 1, c, P.timberDarkFlat);
    clampBox(g, x, plate - 2, d, x + 1, plate - 1, rz1 - 1, P.timberDarkFlat);
  }
  for (let z = rz0 + 4; z <= rz1 - 4; z += 6) {
    clampBox(g, rx0 + 1, plate - 2, z, a, plate - 1, z + 1, P.timberDarkFlat);
    clampBox(g, b, plate - 2, z, rx1 - 1, plate - 1, z + 1, P.timberDarkFlat);
  }

  // Main hipped canal-slate tile roof
  for (let z = rz0; z <= rz1; z += 1) {
    for (let x = rx0; x <= rx1; x += 1) {
      const u = Math.abs(x - rcx) / halfSpanX;
      const v = Math.abs(z - rcz) / halfSpanZ;
      const hipT = Math.max(v, Math.max(0, (u - 0.44) / 0.56));
      if (hipT > 1.02) continue;
      const h = plate + Math.round(roofRise * Math.max(0, 1 - hipT));
      const rib = Math.floor(x / 5) % 2 === 0 && v > 0.08 ? 1 : 0;
      clampBox(g, x, Math.max(plate, h - 2), z, x, h + rib, z, rib ? P.roofSlate : P.roofSlateAlt);
    }
  }

  // Dyehouse Clerestory Steam-Vent Lantern Monitor along the roof spine (x = 70..150, z = 69..89, y = 126..144)
  clampBox(g, 72, 126, 70, 148, 136, 88, P.timberDarkFlat);
  g.clearBox(75, 127, 73, 145, 134, 85);
  // Louvered steam-vent openings along north and south monitor faces
  for (let lx = 78; lx <= 142; lx += 8) {
    clampBox(g, lx, 129, 70, lx + 4, 133, 70, P.timberLightFlat);
    clampBox(g, lx, 129, 88, lx + 4, 133, 88, P.timberLightFlat);
  }
  // Pitched monitor cap roof rising to y = 143 + gilded bronze ridge crest at y = 144..146
  for (let z = 66; z <= 92; z += 1) {
    const v = Math.abs(z - rcz) / 13;
    const h = 136 + Math.round(7 * Math.max(0, 1 - v));
    for (let x = 68; x <= 152; x += 1) {
      const rib = Math.floor(x / 4) % 2 === 0 ? 1 : 0;
      clampBox(g, x, Math.max(136, h - 1), z, x, h + rib, z, rib ? P.roofSlate : P.roofSlateAlt);
    }
  }
  clampBox(g, 68, 143, rcz - 1, 152, 144, rcz + 1, P.roofRidge);
  clampBox(g, 70, 145, rcz, 150, 145, rcz, P.giltBronze, 'forged_metal');
  for (const fx of [72, 110, 148]) {
    clampBox(g, fx - 1, 145, rcz - 1, fx + 1, 146, rcz + 1, P.giltBronze, 'forged_metal');
  }

  // Front street-facing eaves canopy roof over the 2F balcony drying gallery (x = 62..158, z = 122..144, y = 100..107)
  for (let z = 122; z <= 144; z += 1) {
    const t = Math.max(0, (z - 122) / 22);
    const h = 107 - Math.round(t * 7);
    for (let x = 62; x <= 158; x += 1) {
      const rib = Math.floor(x / 5) % 2 === 0 ? 1 : 0;
      clampBox(g, x, h - 1, z, x, h + rib, z, rib ? P.roofSlate : P.roofSlateAlt);
    }
  }

  // Street-side terracotta dye-herb planters flanking the front portico
  for (const px of [28, 192]) {
    clampBox(g, px - 5, grade + 1, d + 1, px + 5, grade + 5, d + 5, P.terracottaTrim);
    clampBox(g, px - 4, grade + 6, d + 2, px + 4, grade + 10, d + 4, P.foliage);
    clampBox(g, px - 2, grade + 9, d + 4, px + 2, grade + 11, d + 5, px < 100 ? P.madderRed : P.indigoBlue);
  }

  // Re-assert clear walkable portals, hollow dye vats, and hollow chimney flue
  g.clearBox(92, grade + 1, d - 6, 127, 53, d + 6);
  g.clearBox(97, grade + 1, c - 6, 122, 51, c + 6);
  g.clearBox(94, FLOOR2_Y + 1, d - 6, 125, 94, d + 4);
  g.clearBox(39, 5, 14, 93, 21, 26);
  g.clearBox(127, 5, 14, 181, 21, 26);
  g.clearBox(31, 16, 31, 35, 147, 35);

  // =========================================================================
  // 8. HANGING DYED SILK BOLTS & BROCADE BANNERS (`clothParts`)
  // =========================================================================
  // Outer cantilevered 2F front drying pole (z = 144.2, pole y = 95.5) - billowing colored silk bolts!
  const frontOuterBolts = [
    { x: 74, tint: P.madderRed, w: 0.78, h: 1.85 },
    { x: 87, tint: P.saffronGold, w: 0.72, h: 1.65 },
    { x: 103, tint: P.ivorySilk, w: 0.76, h: 1.75 },
    { x: 117, tint: P.vermilionSilk, w: 0.76, h: 1.8 },
    { x: 133, tint: P.indigoBlue, w: 0.74, h: 1.9 },
    { x: 146, tint: P.celadonJade, w: 0.78, h: 1.7 },
  ];
  for (const bolt of frontOuterBolts) {
    clothSpecs.push({
      pos: [bolt.x, 81, 144.5],
      size: [bolt.w, bolt.h],
      tint: bolt.tint,
      pin: 'top',
      amplitude: 0.065,
    });
  }
  // Inner flanking 2F front wing drying poles (x = 46, 174, z = 136.5)
  clothSpecs.push(
    { pos: [44, 82, 136.5], size: [0.82, 1.72], tint: P.madderRed, pin: 'top', amplitude: 0.06 },
    { pos: [55, 83, 136.5], size: [0.68, 1.56], tint: P.royalPlum, pin: 'top', amplitude: 0.055 },
    { pos: [165, 83, 136.5], size: [0.68, 1.56], tint: P.saffronGold, pin: 'top', amplitude: 0.055 },
    { pos: [176, 82, 136.5], size: [0.82, 1.72], tint: P.indigoBlue, pin: 'top', amplitude: 0.06 }
  );

  // Rear 2F drying pole overlooking the twin dye vats (z = 22.8, pole y = 94.5)
  const rearBolts = [
    { x: 60, tint: P.madderRed, w: 0.85, h: 1.75 },
    { x: 78, tint: P.vermilionSilk, w: 0.78, h: 1.62 },
    { x: 142, tint: P.indigoBlue, w: 0.85, h: 1.75 },
    { x: 160, tint: P.celadonJade, w: 0.78, h: 1.62 },
  ];
  for (const bolt of rearBolts) {
    clothSpecs.push({
      pos: [bolt.x, 81, 22.4],
      size: [bolt.w, bolt.h],
      rotation: [0, Math.PI, 0],
      tint: bolt.tint,
      pin: 'top',
      amplitude: 0.06,
    });
  }

  // =========================================================================
  // 9. LOCAL WORLD-SPACE MAPPING FOR `glassPanes` & `clothParts`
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
        phase: r3(idx * 0.73),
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
    id: 'sock_silk_dyehouse_entry',
    role: 'entry',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.8 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.6 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 5.2 }) }),
  }),
  Object.freeze({
    id: 'sock_silk_dyehouse_station',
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
      id: 'silk_dyehouse_branch_station',
      kind: 'station',
      domain: 'silk_dyehouse',
      socket: 'sock_silk_dyehouse_station',
      at: Object.freeze([0, 0.9, 1.0]),
    }),
  ]),
});

export const kineticParts = Object.freeze([]);

export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[12.5,9.5,10.5],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"ground_silk_showroom","floorId":0,"kind":"hall","x":0,"z":0,"hx":4,"hz":3,"floorY":0,"ceiling":3.6}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"ground_silk_showroom"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"ground_silk_showroom","floorId":0,"kind":"hall","x":-1.8225,"z":0,"hx":2.1775,"hz":3,"floorY":0,"ceiling":3.6},{"roomId":"ground_silk_showroom_alcove","floorId":0,"floorY":0,"ceiling":3.6,"kind":"alcove","x":2.3025,"z":0,"hx":1.6975,"hz":3}],"connectors":[{"id":"door_alt_ground_silk_showroom_alcove","kind":"doorway","from":"ground_silk_showroom","to":"ground_silk_showroom_alcove","points":[[-0.516,0,0],[1.284,0,0]]}],"targets":[{"id":"primary_focus","kind":"room","at":[-1.8225,0,0]},{"id":"ground_silk_showroom_alcove_target","kind":"room","at":[2.3025,0,0]}],"parts":[{"id":"finish_trim","roomId":"ground_silk_showroom"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
