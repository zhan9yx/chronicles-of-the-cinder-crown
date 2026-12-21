/**
 * @file src/content/packs/premises/la09_copperanvil_smithy.js
 * Skill 15 Mastercraft standalone building module for LA09 Leasable Premises:
 * `c1_prem_copperanvil_blast_smithy_workshop` (铜砧高炉铁匠锻造工坊 / Copperanvil Blast Smithy Workshop).
 *
 * Dwarf-crafted L-wing dark basalt blast-smithy workshop architecture:
 * - Solid grounded dark basalt ashlar plinth from y = 0 to grade with stepped
 *   buttresses, stone forecourt apron, and heavy basalt entry steps.
 * - L-wing massing: wide two-story north forge hall plus projecting east showroom
 *   and pattern wing framing a sheltered southwest smithy forecourt.
 * - Riveted bronze pilasters, horizontal riveted bronze arch bands, basalt quoins,
 *   forged-iron grilled forge windows (`glassPanes`), blind relieving arches, and
 *   heavy leather-dyed guild awnings (`clothParts`).
 * - Towering tapering basalt-and-firebrick blast-furnace chimney with a TRUE hollow
 *   unobstructed vertical flue from firebox throat straight through the chimney crown
 *   (`interiorMeta.flueChannels`, zero baked fire or smoke).
 * - Clean dry-stone recessed quench trough cavity in the forecourt recorded in both
 *   `spec.waterBasin` and `interiorMeta.waterCavities` (zero baked water planes).
 * - Heavy copper-capped forged-iron anvil signboard mounted on a scrolled wall bracket.
 * - Walkable 2-story interior: ground blast-forge floor and east armor showroom,
 *   carved east oak-and-iron staircase, and 2nd-floor master smith loft and storeroom.
 */

import { archRing, wallFrame } from '../../../core/ArchitecturalRelief.js';
import { finish, grid, paint } from '../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c1_prem_copperanvil_blast_smithy_workshop';

const VOXEL_SIZE = 1 / 16; // 0.0625m
const DIM_X = 226; // 14.125m
const DIM_Y = 164; // 10.25m
const DIM_Z = 180; // 11.25m

export const facadePlan = Object.freeze({
  a: 18,
  b: 206,
  c: 20,
  d: 146,
  grade: 10,
  plate: 104,
});

const FLOOR1_Y = facadePlan.grade; // 10 -> 0.625m
const FLOOR2_Y = 62; // 3.875m (slab y = 60..62, clear 1F height y = 11..59 = 3.0625m)
const PLATE_Y = facadePlan.plate; // 104 -> 6.5m
const WING_X0 = 126; // East projecting L-wing west outer wall plane
const HALL_Z1 = 118; // Main north hall south outer wall plane
const CHIMNEY_TOP_Y = 163; // 10.25m crown

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

// Occupied footprint spans x = 2..223 (cx = 113), z = 2..177 (cz = 90), y = 0..163 (minY = 0)
const NOMINAL_CX = 113;
const NOMINAL_CZ = 90;
const localPos = (x, y, z) =>
  Object.freeze([
    r4((x - NOMINAL_CX) * VOXEL_SIZE),
    r4(y * VOXEL_SIZE),
    r4((z - NOMINAL_CZ) * VOXEL_SIZE),
  ]);

const QUENCH_TROUGH = Object.freeze({
  id: 'forecourt_stone_quench_trough',
  kind: 'quench_trough',
  bedY: r4(12 * VOXEL_SIZE),
  lipY: r4(20 * VOXEL_SIZE),
  surfaceY: r4(18.2 * VOXEL_SIZE),
  boundsVoxels: Object.freeze({ x0: 34, y0: 12, z0: 132, x1: 54, y1: 20, z1: 142 }),
  min: localPos(34, 12, 132),
  max: localPos(55, 20.5, 143),
  liveShaderWater: true,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([
    r3((FLOOR2_Y - 2 - FLOOR1_Y) * VOXEL_SIZE),
    r3((PLATE_Y - FLOOR2_Y) * VOXEL_SIZE),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'ground_forge_floor',
      name: '一楼高炉锻造主厅',
      floor: 1,
      floorYMeters: r3(FLOOR1_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 24, x1: 200, y0: 11, y1: 59, z0: 26, z1: 112 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'ground_showroom_wing',
      name: '一楼东翼甲胄陈列厅',
      floor: 1,
      floorYMeters: r3(FLOOR1_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 132, x1: 200, y0: 11, y1: 59, z0: 113, z1: 140 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'second_smith_loft',
      name: '二楼工匠制图阁楼',
      floor: 2,
      floorYMeters: r3(FLOOR2_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 24, x1: 200, y0: 63, y1: 103, z0: 26, z1: 112 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'second_wing_storeroom',
      name: '二楼东翼锭料模范库',
      floor: 2,
      floorYMeters: r3(FLOOR2_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 132, x1: 200, y0: 63, y1: 103, z0: 113, z1: 140 }),
      walkable: true,
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'stair_f1_to_f2_east',
      fromFloor: 1,
      toFloor: 2,
      boundsVoxels: Object.freeze({ x0: 178, x1: 198, y0: FLOOR1_Y, y1: FLOOR2_Y, z0: 44, z1: 96 }),
      direction: 'north',
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'main_forge_double_portal',
      face: 'front',
      floor: 1,
      clearWidthMeters: r3(38 * VOXEL_SIZE),
      clearHeightMeters: r3(44 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 68, x1: 105, y0: 11, y1: 54, z0: 112, z1: 124 }),
    }),
    Object.freeze({
      id: 'wing_showroom_entry',
      face: 'left',
      floor: 1,
      clearWidthMeters: r3(18 * VOXEL_SIZE),
      clearHeightMeters: r3(38 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 122, x1: 133, y0: 11, y1: 48, z0: 121, z1: 138 }),
    }),
    Object.freeze({
      id: 'rear_coke_yard_door',
      face: 'rear',
      floor: 1,
      clearWidthMeters: r3(24 * VOXEL_SIZE),
      clearHeightMeters: r3(40 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 136, x1: 159, y0: 11, y1: 50, z0: 16, z1: 26 }),
    }),
  ]),
  flueChannels: Object.freeze([
    Object.freeze({
      id: 'north_blast_furnace_flue',
      hearthBoundsVoxels: Object.freeze({ x0: 42, x1: 58, y0: 14, y1: 32, z0: 28, z1: 44 }),
      boundsVoxels: Object.freeze({ x0: 46, x1: 54, y0: 22, y1: CHIMNEY_TOP_Y, z0: 22, z1: 30 }),
      hollow: true,
      hearthFloors: Object.freeze([0]),
    }),
  ]),
  waterCavities: Object.freeze([QUENCH_TROUGH]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '铜砧高炉铁匠锻造工坊',
  nameZh: '铜砧高炉铁匠锻造工坊',
  nameEn: 'Copperanvil Blast Smithy Workshop',
  lore: '铜砧矮人行会砌筑的L翼耐火玄武岩锻造工坊，立面嵌厚重黄铜铆钉壁柱与拱券束带，高耸耐火砖高炉烟囱贯通炉膛与烟道口，前院设干石凹凿淬火水槽与铜顶铁砧悬招，内部双层通达锻造厅与工匠阁楼。',
  category: 'building',
  archetype: 'LeasablePremisesArchetypeBase',
  baseClass: 'LeasablePremisesArchetypeBase',
  premisesCategory: 'smithy_workshop',
  polityId: 'commonwealth_copperanvil',
  stories: 2,
  footprintW: r3(DIM_X * VOXEL_SIZE),
  footprintD: r3(DIM_Z * VOXEL_SIZE),
  wallHeightM: r3(PLATE_Y * VOXEL_SIZE),
  totalHeightM: r3(DIM_Y * VOXEL_SIZE),
  roofStyle: 'gabled_L_wing_slate',
  massingTopology: 'L_wing',
  wingSide: 'right',
  signatureFeature: 'blast_furnace_chimney_and_copper_anvil_sign',
  voxelSize: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  waterBasin: QUENCH_TROUGH,
  tags: Object.freeze(['premises', 'smithy', 'dwarf_crafted', 'leasable', 'blast_furnace']),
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

// Broad-course quantized painter preserves rich basalt/brick/timber variation while greedy-meshing cleanly
function coarsePaint(kind, base, step = 10) {
  const fn = paint(kind, base);
  return (x, y, z) => fn(Math.floor(x / step) * step, Math.floor(y / step) * step, Math.floor(z / step) * step);
}

// Riveted bronze-strapped dwarf pilaster with stepped basalt base, rivet bosses, and capital
function addRivetedBronzePilaster(stamp, uCenter, y0, y1, P) {
  stamp(uCenter - 3, y0, 1, uCenter + 3, y0 + 4, 4, P.basaltQuoin);
  stamp(uCenter - 2, y0 + 5, 1, uCenter + 2, y1 - 4, 3, P.basaltTrim);
  stamp(uCenter - 3, y1 - 3, 1, uCenter + 3, y1, 4, P.basaltQuoin);
  stamp(uCenter - 1, y0 + 5, 3, uCenter + 1, y1 - 4, 4, P.bronzeDark, 'forged_metal');
  for (let y = y0 + 8; y <= y1 - 6; y += 10) {
    stamp(uCenter - 3, y, 2, uCenter + 3, y + 1, 4, P.bronze, 'forged_metal');
    stamp(uCenter - 2, y, 5, uCenter - 2, y + 1, 5, P.copperBright, 'forged_metal');
    stamp(uCenter + 2, y, 5, uCenter + 2, y + 1, 5, P.copperBright, 'forged_metal');
  }
  stamp(uCenter - 3, y1 - 2, 3, uCenter + 3, y1 - 1, 5, P.copperBright, 'forged_metal');
}

// Horizontal riveted bronze arch band / stringcourse with corbel brackets
function addRivetedBronzeBand(stamp, u0, u1, y, P, brackets = true) {
  stamp(u0, y, 1, u1, y + 1, 2, P.basaltQuoin);
  stamp(u0, y + 2, 1, u1, y + 3, 4, P.bronze, 'forged_metal');
  stamp(u0, y + 4, 1, u1, y + 4, 3, P.bronzeDark, 'forged_metal');
  for (let u = u0 + 4; u <= u1 - 4; u += 8) {
    stamp(u, y + 2, 5, u + 1, y + 3, 5, P.copperBright, 'forged_metal');
    if (brackets) {
      stamp(u, y - 2, 1, u + 1, y - 1, 3, P.basaltQuoin);
    }
  }
}

// Alternating basalt ashlar corner quoins with deep relief step
function addBasaltQuoins(stamp, uEdge, inwardSign, y0, y1, P) {
  for (let y = y0; y <= y1 - 4; y += 6) {
    const longCourse = Math.floor((y - y0) / 6) % 2 === 0;
    const len = longCourse ? 7 : 4;
    const ua = uEdge;
    const ub = uEdge + inwardSign * len;
    stamp(Math.min(ua, ub), y, 1, Math.max(ua, ub), y + 3, 3, P.basaltQuoin);
  }
}

// Dwarf-arched forge window bay with recessed warm glazing, iron bars, bronze arch ring, and iron shutters
function addSmithyWindowBay(g, stamp, face, plane, uCenter, vBase, halfW, height, P, glassSpecs) {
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

  // Recessed warm forge-amber interior glazing at d = -4
  stamp(u0 + 1, vBase + 1, -4, u1 - 1, v1 - 1, -4, P.windowAmber, 'emissive_glass');

  // Heavy forged iron mullions and security bars at d = -3..-2
  for (let u = u0; u <= u1; u += 5) {
    stamp(u, vBase, -3, u, v1, -2, P.darkIron, 'forged_metal');
  }
  for (let v = vBase; v <= v1; v += 8) {
    stamp(u0, v, -3, u1, v, -2, P.darkIron, 'forged_metal');
  }

  // Stepped basalt jambs + projecting bronze-capped sill + corbels
  stamp(u0 - 2, vBase, -2, u0, v1, 2, P.basaltQuoin);
  stamp(u1, vBase, -2, u1 + 2, v1, 2, P.basaltQuoin);
  stamp(u0 - 4, vBase - 2, -2, u1 + 4, vBase - 1, 4, P.bronze, 'forged_metal');
  stamp(u0 - 3, vBase - 4, 1, u0 - 1, vBase - 3, 3, P.basaltQuoin);
  stamp(u1 + 1, vBase - 4, 1, u1 + 3, vBase - 3, 3, P.basaltQuoin);

  // Arched basalt-and-bronze archivolt ring
  if (halfW >= 6) {
    archRing(stamp, {
      center: uCenter,
      spring: v1 - 2,
      radius: halfW - 1,
      thickness: 3,
      depth: 4,
      stone: P.basaltQuoin,
      joint: P.basaltMortar,
      key: P.copperBright,
    });
  } else {
    stamp(u0 - 3, v1 + 1, -1, u1 + 3, v1 + 2, 4, P.bronze, 'forged_metal');
    stamp(u0 - 2, v1 + 3, 1, u1 + 2, v1 + 3, 3, P.basaltQuoin);
  }

  // Iron-strapped timber storm shutters flanking the window bay
  const shutterW = 5;
  for (const dir of [-1, 1]) {
    const su0 = dir < 0 ? u0 - 2 - shutterW : u1 + 3;
    const su1 = dir < 0 ? u0 - 3 : u1 + 2 + shutterW;
    stamp(su0, vBase + 1, 1, su1, v1 - 1, 2, P.charredOakFlat);
    stamp(su0, vBase + 3, 3, su1, vBase + 4, 3, P.darkIron, 'forged_metal');
    stamp(su0, v1 - 4, 3, su1, v1 - 3, 3, P.darkIron, 'forged_metal');
    const midV = Math.round((vBase + v1) * 0.5);
    stamp(su0, midV, 3, su1, midV + 1, 3, P.bronze, 'forged_metal');
  }

  glassSpecs.push({
    face,
    plane,
    u: uCenter,
    v: vBase + height * 0.5,
    d: -2.4,
    size: [r3((halfW * 2 - 1) * VOXEL_SIZE), r3((height - 1) * VOXEL_SIZE)],
    tint: 0xffb860,
  });
}

// Blind dwarf relieving arch with forged bronze shield medallion
function addDwarfReliefArch(stamp, uCenter, vBase, halfW, height, P) {
  const u0 = uCenter - halfW;
  const u1 = uCenter + halfW;
  const v1 = vBase + height;
  stamp(u0 - 2, vBase, 1, u0 - 1, v1, 3, P.basaltQuoin);
  stamp(u1 + 1, vBase, 1, u1 + 2, v1, 3, P.basaltQuoin);
  stamp(u0 - 3, vBase - 1, 1, u1 + 3, vBase, 4, P.bronze, 'forged_metal');
  for (let v = vBase + 4; v <= v1 - 4; v += 6) {
    stamp(u0, v, 1, u1, v + 1, 3, P.basaltTrim);
  }
  const vm = Math.round((vBase + v1) * 0.5);
  stamp(uCenter - 3, vm - 3, 1, uCenter + 3, vm + 3, 3, P.bronzeDark, 'forged_metal');
  stamp(uCenter - 2, vm - 2, 3, uCenter + 2, vm + 2, 4, P.bronze, 'forged_metal');
  stamp(uCenter - 1, vm - 1, 4, uCenter + 1, vm + 1, 5, P.copperBright, 'forged_metal');
  if (halfW >= 6) {
    archRing(stamp, {
      center: uCenter,
      spring: v1 - 2,
      radius: halfW - 1,
      thickness: 3,
      depth: 4,
      stone: P.basaltQuoin,
      joint: P.basaltMortar,
      key: P.copperBright,
    });
  }
}

// Hanging iron-and-copper forge lantern
function addForgeLantern(g, cx, topY, cz, P) {
  clampBox(g, cx, topY - 2, cz, cx, topY, cz, P.darkIron, 'forged_metal');
  clampBox(g, cx - 2, topY - 4, cz - 2, cx + 2, topY - 3, cz + 2, P.copperBright, 'forged_metal');
  clampBox(g, cx - 2, topY - 9, cz - 2, cx + 2, topY - 5, cz + 2, P.lanternAmber, 'emissive_glass');
  for (const dx of [-2, 2]) {
    for (const dz of [-2, 2]) {
      clampBox(g, cx + dx, topY - 9, cz + dz, cx + dx, topY - 5, cz + dz, P.darkIron, 'forged_metal');
    }
  }
  clampBox(g, cx - 2, topY - 10, cz - 2, cx + 2, topY - 10, cz + 2, P.bronze, 'forged_metal');
  clampBox(g, cx, topY - 11, cz, cx, topY - 11, cz, P.darkIron, 'forged_metal');
}

function _buildRoomKitBase(ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);
  const { a, b, c, d, grade, plate } = facadePlan;

  const P = {
    plinthBasalt: coarsePaint('ashlar', 0x2a2e36, 12),
    plinthLight: coarsePaint('ashlar', 0x3b414c, 12),
    flagstoneFlat: 0x4c515a,
    flagstoneDark: 0x3b414c,
    wallBasalt: coarsePaint('ashlar', 0x383e47, 10),
    wallBasaltUpper: coarsePaint('ashlar', 0x454c57, 10),
    basaltQuoin: 0x5c6472,
    basaltTrim: 0x4b525e,
    basaltMortar: 0x24282f,
    firebrick: coarsePaint('ashlar', 0x7a4738, 8),
    firebrickDark: coarsePaint('ashlar', 0x57332a, 8),
    sootStone: 0x2b292b,
    slateRoofA: 0x2c3440,
    slateRoofB: 0x3b4452,
    slateRoofC: 0x333c48,
    charredOak: coarsePaint('timber', 0x3f2c1f, 10),
    charredOakFlat: 0x3f2c1f,
    timberWarmFlat: 0x735035,
    timberPlank: 0x8a6140,
    timberPlankAlt: 0x7a5538,
    bronze: 0xb87a3d,
    bronzeDark: 0x855528,
    copperBright: 0xd68c4e,
    copperOxidized: 0x4e8a7a,
    darkIron: 0x242830,
    forgedSteel: 0x7f8b99,
    brightSteel: 0xb2becb,
    windowAmber: 0xffa842,
    lanternAmber: 0xffc668,
    hearthBedWarm: 0x8a3a22,
    awningRust: 0x8f3929,
    awningOchre: 0xc28a3d,
    leatherDark: 0x4d2f22,
    parchment: 0xe2d2b0,
  };

  const glassSpecs = [];
  const clothSpecs = [];

  // =========================================================================
  // 1. GROUNDED DARK BASALT PLINTH & FORECOURT APRON (y = 0..10)
  // =========================================================================
  // Broad solid basalt foundation spanning x = 2..223, z = 2..177 (strictly grounded at y = 0)
  clampBox(g, 2, 0, 2, 223, 3, 177, P.plinthBasalt);
  clampBox(g, 8, 4, 8, 218, 7, 168, P.plinthLight);
  clampBox(g, 14, 8, 14, 212, grade, 158, P.flagstoneFlat);

  // Stepped front forge-yard apron & cart ramp reaching z = 176
  clampBox(g, 54, 4, 158, 122, 8, 166, P.flagstoneDark);
  clampBox(g, 58, 4, 167, 118, 6, 172, P.flagstoneFlat);
  clampBox(g, 62, 4, 173, 114, 4, 176, P.flagstoneFlat);

  // Flanking basalt forecourt bollards with copper caps
  for (const bx of [54, 120]) {
    clampBox(g, bx, 8, 158, bx + 4, 18, 162, P.basaltQuoin);
    clampBox(g, bx - 1, 19, 157, bx + 5, 20, 163, P.copperBright, 'forged_metal');
  }

  // Carved plinth drainage arches along perimeter skirt
  for (const ax of [34, 70, 152, 186]) {
    g.clearBox(ax - 6, 2, 155, ax + 6, 7, 160);
    clampBox(g, ax - 7, 7, 154, ax + 7, 9, 158, P.basaltQuoin);
    g.clearBox(ax - 6, 2, 8, ax + 6, 7, 15);
    clampBox(g, ax - 7, 7, 10, ax + 7, 9, 15, P.basaltQuoin);
  }

  // =========================================================================
  // 2. L-WING TWO-STORY BASALT SHELL & INTERIOR FLOORS
  // =========================================================================
  // Main north forge hall outer box: x = 18..206, z = 20..118, y = 10..104
  clampBox(g, a, grade, c, b, plate, HALL_Z1, P.wallBasalt);
  // Projecting east L-wing showroom & pattern loft: x = 126..206, z = 118..146, y = 10..104
  clampBox(g, WING_X0, grade, HALL_Z1, b, plate, d, P.wallBasalt);

  // Lighter upper-story basalt band (y = 63..103) for architectural stratification
  clampBox(g, a, FLOOR2_Y + 1, c, b, plate - 1, HALL_Z1, P.wallBasaltUpper);
  clampBox(g, WING_X0, FLOOR2_Y + 1, HALL_Z1, b, plate - 1, d, P.wallBasaltUpper);

  // Carve walkable 1F interior (main hall + connected east L-wing showroom)
  g.clearBox(a + 6, grade + 1, c + 6, b - 6, FLOOR2_Y - 3, HALL_Z1 - 6);
  g.clearBox(WING_X0 + 6, grade + 1, HALL_Z1 - 6, b - 6, FLOOR2_Y - 3, d - 6);

  // Carve walkable 2F interior (smith loft + connected east L-wing storeroom)
  g.clearBox(a + 6, FLOOR2_Y + 1, c + 6, b - 6, plate - 1, HALL_Z1 - 6);
  g.clearBox(WING_X0 + 6, FLOOR2_Y + 1, HALL_Z1 - 6, b - 6, plate - 1, d - 6);

  // 1F heat-resistant basalt flagstone checker floor (broad 16-voxel slabs for clean greedy mesh)
  for (let z = c + 6; z <= d - 6; z += 16) {
    for (let x = a + 6; x <= b - 6; x += 16) {
      if (z > HALL_Z1 - 6 && x < WING_X0 + 6) continue;
      const alt = ((Math.floor(x / 16) + Math.floor(z / 16)) % 2) === 0;
      clampBox(g, x, grade, z, Math.min(b - 6, x + 15), grade, Math.min(d - 6, z + 15), alt ? P.flagstoneFlat : P.flagstoneDark);
    }
  }

  // 2F structural heavy oak plank floor slab & dark charred-oak joists (y = 60..62)
  clampBox(g, a + 6, FLOOR2_Y - 2, c + 6, b - 6, FLOOR2_Y, HALL_Z1 - 6, P.timberPlank);
  clampBox(g, WING_X0 + 6, FLOOR2_Y - 2, HALL_Z1 - 6, b - 6, FLOOR2_Y, d - 6, P.timberPlankAlt);
  for (let bx = a + 22; bx <= b - 22; bx += 26) {
    clampBox(g, bx - 1, FLOOR2_Y - 4, c + 6, bx + 1, FLOOR2_Y - 2, HALL_Z1 - 6, P.charredOakFlat);
    clampBox(g, bx - 1, plate - 3, c + 6, bx + 1, plate - 1, HALL_Z1 - 6, P.charredOakFlat);
  }
  for (let bz = HALL_Z1 + 6; bz <= d - 10; bz += 16) {
    clampBox(g, WING_X0 + 6, FLOOR2_Y - 4, bz - 1, b - 6, FLOOR2_Y - 2, bz + 1, P.charredOakFlat);
  }

  // Interior dwarf basalt-and-bronze structural columns supporting 2F loft
  for (const [px, pz] of [[78, 66], [134, 66], [134, 112]]) {
    clampBox(g, px - 3, grade + 1, pz - 3, px + 3, grade + 4, pz + 3, P.basaltQuoin);
    clampBox(g, px - 2, grade + 5, pz - 2, px + 2, FLOOR2_Y - 5, pz + 2, P.basaltTrim);
    clampBox(g, px - 3, 34, pz - 3, px + 3, 36, pz + 3, P.bronze, 'forged_metal');
    clampBox(g, px - 3, FLOOR2_Y - 4, pz - 3, px + 3, FLOOR2_Y - 3, pz + 3, P.basaltQuoin);
  }

  // =========================================================================
  // 3. FOUR-SIDE TRUE 3D ARCHITECTURAL RELIEF (RIVETED BRONZE PILASTERS & ARCH BANDS)
  // =========================================================================
  const fHallSouth = wallFrame(g, 'front', HALL_Z1);
  const fWingSouth = wallFrame(g, 'front', d);
  const fWingWest = wallFrame(g, 'left', WING_X0);
  const fRear = wallFrame(g, 'rear', c);
  const fLeft = wallFrame(g, 'left', a);
  const fRight = wallFrame(g, 'right', b);

  // Horizontal riveted bronze bands, sill courses, and corner quoins on all exterior planes
  const facadeSpans = [
    [fHallSouth, a, WING_X0 - 1],
    [fWingSouth, WING_X0, b],
    [fWingWest, HALL_Z1, d],
    [fRear, a, b],
    [fLeft, c, HALL_Z1],
    [fRight, c, d],
  ];
  for (const [stamp, u0, u1] of facadeSpans) {
    stamp(u0, grade, 1, u1, grade + 3, 2, P.flagstoneDark);
    addRivetedBronzeBand(stamp, u0, u1, grade + 3, P, false);
    stamp(u0, 32, 1, u1, 34, 2, P.basaltQuoin);
    stamp(u0, 76, 1, u1, 78, 2, P.basaltQuoin);
    addRivetedBronzeBand(stamp, u0, u1, FLOOR2_Y - 4, P, true);
    addRivetedBronzeBand(stamp, u0, u1, plate - 5, P, true);
    addBasaltQuoins(stamp, u0, 1, grade + 8, plate - 6, P);
    addBasaltQuoins(stamp, u1, -1, grade + 8, plate - 6, P);
  }

  // --- FRONT (SOUTH) PART A: MAIN FORGE HALL SOUTH WALL (z = 118, x = 18..125) ---
  for (const px of [28, 60, 112]) {
    addRivetedBronzePilaster(fHallSouth, px, grade + 1, FLOOR2_Y - 5, P);
    addRivetedBronzePilaster(fHallSouth, px, FLOOR2_Y + 1, plate - 6, P);
  }
  // Wide arched main forge double portal (x = 68..105, y = 11..54)
  g.clearBox(68, grade + 1, HALL_Z1 - 6, 105, 54, HALL_Z1 + 6);
  archRing(fHallSouth, {
    center: 87,
    spring: 36,
    radius: 19,
    thickness: 4,
    depth: 5,
    stone: P.basaltQuoin,
    joint: P.basaltMortar,
    key: P.copperBright,
  });
  fHallSouth(64, grade + 1, -2, 67, 54, 3, P.basaltQuoin);
  fHallSouth(106, grade + 1, -2, 109, 54, 3, P.basaltQuoin);
  fHallSouth(64, 35, 2, 67, 37, 4, P.bronze, 'forged_metal');
  fHallSouth(106, 35, 2, 109, 37, 4, P.bronze, 'forged_metal');
  addSmithyWindowBay(g, fHallSouth, 'front', HALL_Z1, 44, 22, 8, 26, P, glassSpecs);
  addSmithyWindowBay(g, fHallSouth, 'front', HALL_Z1, 44, 70, 8, 22, P, glassSpecs);
  addSmithyWindowBay(g, fHallSouth, 'front', HALL_Z1, 87, 70, 10, 22, P, glassSpecs);

  // --- FRONT (SOUTH) PART B: PROJECTING EAST L-WING FRONT WALL (z = 146, x = 126..206) ---
  for (const px of [136, 166, 196]) {
    addRivetedBronzePilaster(fWingSouth, px, grade + 1, FLOOR2_Y - 5, P);
    addRivetedBronzePilaster(fWingSouth, px, FLOOR2_Y + 1, plate - 6, P);
  }
  addSmithyWindowBay(g, fWingSouth, 'front', d, 151, 22, 8, 26, P, glassSpecs);
  addSmithyWindowBay(g, fWingSouth, 'front', d, 181, 22, 8, 26, P, glassSpecs);
  addSmithyWindowBay(g, fWingSouth, 'front', d, 151, 70, 8, 22, P, glassSpecs);
  addSmithyWindowBay(g, fWingSouth, 'front', d, 181, 70, 8, 22, P, glassSpecs);

  // --- PROJECTING EAST L-WING WEST FLANK FACING FORECOURT (x = 126, z = 118..146) ---
  addRivetedBronzePilaster(fWingWest, 142, grade + 1, FLOOR2_Y - 5, P);
  addRivetedBronzePilaster(fWingWest, 142, FLOOR2_Y + 1, plate - 6, P);
  g.clearBox(WING_X0 - 4, grade + 1, 121, WING_X0 + 6, 48, 138);
  archRing(fWingWest, {
    center: 130,
    spring: 38,
    radius: 9,
    thickness: 3,
    depth: 4,
    stone: P.basaltQuoin,
    joint: P.basaltMortar,
    key: P.copperBright,
  });
  addSmithyWindowBay(g, fWingWest, 'left', WING_X0, 132, 70, 6, 22, P, glassSpecs);

  // --- REAR (NORTH) FACADE (z = 20, x = 18..206) ---
  for (const px of [28, 76, 120, 174, 196]) {
    addRivetedBronzePilaster(fRear, px, grade + 1, FLOOR2_Y - 5, P);
    addRivetedBronzePilaster(fRear, px, FLOOR2_Y + 1, plate - 6, P);
  }
  g.clearBox(136, grade + 1, c - 4, 159, 50, c + 6);
  archRing(fRear, {
    center: 148,
    spring: 38,
    radius: 12,
    thickness: 3,
    depth: 4,
    stone: P.basaltQuoin,
    joint: P.basaltMortar,
    key: P.copperBright,
  });
  addSmithyWindowBay(g, fRear, 'rear', c, 98, 22, 9, 26, P, glassSpecs);
  addSmithyWindowBay(g, fRear, 'rear', c, 98, 70, 9, 22, P, glassSpecs);
  addSmithyWindowBay(g, fRear, 'rear', c, 148, 70, 9, 22, P, glassSpecs);
  addDwarfReliefArch(fRear, 185, 22, 6, 26, P);
  addDwarfReliefArch(fRear, 185, 70, 6, 22, P);

  // --- LEFT (WEST) FACADE (x = 18, z = 20..118) ---
  for (const pz of [30, 56, 82, 108]) {
    addRivetedBronzePilaster(fLeft, pz, grade + 1, FLOOR2_Y - 5, P);
    addRivetedBronzePilaster(fLeft, pz, FLOOR2_Y + 1, plate - 6, P);
  }
  addDwarfReliefArch(fLeft, 43, 22, 6, 26, P);
  addSmithyWindowBay(g, fLeft, 'left', a, 69, 22, 7, 26, P, glassSpecs);
  addSmithyWindowBay(g, fLeft, 'left', a, 95, 22, 7, 26, P, glassSpecs);
  addSmithyWindowBay(g, fLeft, 'left', a, 43, 70, 6, 22, P, glassSpecs);
  addSmithyWindowBay(g, fLeft, 'left', a, 69, 70, 7, 22, P, glassSpecs);
  addSmithyWindowBay(g, fLeft, 'left', a, 95, 70, 7, 22, P, glassSpecs);

  // --- RIGHT (EAST) FACADE (x = 206, z = 20..146) ---
  for (const pz of [30, 58, 86, 114, 138]) {
    addRivetedBronzePilaster(fRight, pz, grade + 1, FLOOR2_Y - 5, P);
    addRivetedBronzePilaster(fRight, pz, FLOOR2_Y + 1, plate - 6, P);
  }
  for (const wz of [44, 100, 126]) {
    addSmithyWindowBay(g, fRight, 'right', b, wz, 22, 7, 26, P, glassSpecs);
    addSmithyWindowBay(g, fRight, 'right', b, wz, 70, 7, 22, P, glassSpecs);
  }
  addDwarfReliefArch(fRight, 72, 22, 7, 26, P);
  addSmithyWindowBay(g, fRight, 'right', b, 72, 70, 7, 22, P, glassSpecs);

  // =========================================================================
  // 4. TOWERING BLAST-FURNACE CHIMNEY WITH TRUE HOLLOW FLUE (ZERO FIRE/SMOKE)
  // =========================================================================
  clampBox(g, 34, grade + 1, 14, 66, 56, 44, P.firebrick);
  clampBox(g, 32, grade, 12, 68, 22, 46, P.plinthBasalt);
  clampBox(g, 36, 22, 13, 64, 54, 42, P.firebrickDark);
  // Heavy riveted bronze furnace tension hoops wrapping the firebox
  for (const hy of [24, 36, 48]) {
    clampBox(g, 33, hy, 12, 67, hy + 2, 45, P.bronze, 'forged_metal');
    for (let rx = 36; rx <= 64; rx += 9) {
      clampBox(g, rx, hy, 11, rx + 1, hy + 2, 12, P.copperBright, 'forged_metal');
      clampBox(g, rx, hy, 45, rx + 1, hy + 2, 46, P.copperBright, 'forged_metal');
    }
  }
  // Open firebox arch mouth facing south into 1F forge floor (x = 42..58, y = 14..32, z = 28..46)
  g.clearBox(42, 14, 28, 58, 32, 46);
  // Refractory brick hearth bed & iron grate at bottom of firebox (ZERO static fire flames!)
  clampBox(g, 42, 12, 28, 58, 13, 42, P.hearthBedWarm);
  for (let gx = 44; gx <= 56; gx += 4) {
    clampBox(g, gx, 14, 30, gx, 14, 41, P.darkIron, 'forged_metal');
  }
  // Tapered dwarf chimney stack rising straight through 2F and slate roof to y = 163
  clampBox(g, 39, 56, 15, 61, 116, 37, P.firebrick);
  clampBox(g, 41, 117, 17, 59, 156, 35, P.firebrickDark);
  for (const cy of [78, 102, 126, 144]) {
    clampBox(g, 38, cy, 14, 62, cy + 2, 38, P.darkIron, 'forged_metal');
    clampBox(g, 40, cy + 1, 16, 60, cy + 1, 36, P.bronze, 'forged_metal');
  }
  // Corbelled basalt & copper chimney crown collar (y = 157..163)
  clampBox(g, 39, 157, 15, 61, 159, 37, P.basaltQuoin);
  clampBox(g, 40, 160, 16, 60, 161, 36, P.copperBright, 'forged_metal');
  clampBox(g, 41, 162, 17, 59, 163, 35, P.sootStone);
  // Carve TRUE unobstructed hollow vertical flue (x = 46..54, y = 22..163, z = 22..30)
  g.clearBox(46, 22, 22, 54, CHIMNEY_TOP_Y, 30);

  // =========================================================================
  // 5. DRY-STONE RECESSED QUENCH TROUGH CAVITY (ZERO BAKED WATER PLANES!)
  // =========================================================================
  clampBox(g, 30, grade, 128, 58, 20, 146, P.flagstoneDark);
  clampBox(g, 31, 18, 129, 57, 20, 145, P.basaltQuoin);
  clampBox(g, 29, 14, 127, 59, 15, 147, P.bronze, 'forged_metal');
  // Carved bronze water-fill spout mounted on west rim feeding the hollow basin
  clampBox(g, 28, 21, 135, 34, 24, 139, P.bronzeDark, 'forged_metal');
  clampBox(g, 33, 21, 136, 36, 22, 138, P.copperBright, 'forged_metal');
  // Carve 100% empty recessed cavity matching QUENCH_TROUGH (x = 34..54, y = 12..20, z = 132..142)
  g.clearBox(34, 12, 132, 54, 21, 142);

  // =========================================================================
  // 6. HEAVY COPPER-CAPPED ANVIL SIGN & FORECOURT LEAN-TO CANOPY
  // =========================================================================
  clampBox(g, 122, 48, 146, 126, 66, 148, P.darkIron, 'forged_metal');
  clampBox(g, 123, 59, 148, 125, 61, 166, P.darkIron, 'forged_metal');
  for (let s = 0; s <= 12; s += 1) {
    clampBox(g, 124, 48 + s, 148 + s, 124, 49 + s, 149 + s, P.bronze, 'forged_metal');
  }
  clampBox(g, 120, 62, 149, 128, 63, 166, P.copperBright, 'forged_metal');
  clampBox(g, 122, 64, 150, 126, 64, 165, P.copperOxidized, 'forged_metal');
  clampBox(g, 124, 55, 153, 124, 58, 153, P.darkIron, 'forged_metal');
  clampBox(g, 124, 55, 161, 124, 58, 161, P.darkIron, 'forged_metal');
  // Heavy sculpted iron anvil signboard (y = 42..54, z = 150..165) with gleaming copper cap
  clampBox(g, 122, 52, 150, 126, 54, 165, P.copperBright, 'forged_metal');
  clampBox(g, 123, 53, 166, 125, 54, 168, P.copperBright, 'forged_metal');
  clampBox(g, 122, 48, 152, 126, 51, 162, P.darkIron, 'forged_metal');
  clampBox(g, 123, 45, 154, 125, 47, 160, P.darkIron, 'forged_metal');
  clampBox(g, 121, 42, 151, 127, 44, 163, P.bronzeDark, 'forged_metal');

  // Sheltered forecourt timber awning porch framing the quench yard & main forge portal
  clampBox(g, 24, grade + 1, 148, 28, 44, 152, P.charredOakFlat);
  clampBox(g, 23, grade + 1, 147, 29, grade + 5, 153, P.basaltQuoin);
  clampBox(g, 60, grade + 1, 148, 64, 44, 152, P.charredOakFlat);
  clampBox(g, 59, grade + 1, 147, 65, grade + 5, 153, P.basaltQuoin);
  clampBox(g, 24, 42, 148, 64, 45, 152, P.charredOakFlat);
  // Sloped copper-ribbed lean-to canopy over quench trough (x = 22..66, z = 119..154, y = 44..56)
  for (let z = 119; z <= 154; z += 1) {
    const t = (z - 119) / (154 - 119);
    const yRoof = Math.round(56 - t * 11);
    clampBox(g, 22, yRoof - 1, z, 66, yRoof, z, P.slateRoofA);
    for (let x = 24; x <= 64; x += 10) {
      clampBox(g, x, yRoof + 1, z, x + 1, yRoof + 1, z, P.copperBright, 'forged_metal');
    }
  }

  // Hanging forge lanterns flanking the main forge portal and L-wing showroom entry
  addForgeLantern(g, 66, 56, 123, P);
  addForgeLantern(g, 108, 56, 123, P);
  addForgeLantern(g, 121, 50, 130, P);

  // =========================================================================
  // 7. INTERIOR STAIRCASE, FORGE ANVIL, BELLOWS, WEAPON RACKS & LOFT
  // =========================================================================
  g.clearBox(176, FLOOR2_Y - 2, 42, 200, FLOOR2_Y + 1, 96);
  const stairSteps = 26;
  for (let s = 0; s < stairSteps; s += 1) {
    const sy = FLOOR1_Y + 1 + s * 2;
    const sz = 94 - s * 2;
    clampBox(g, 179, FLOOR1_Y + 1, sz - 1, 198, sy, sz, P.timberPlank);
    clampBox(g, 178, sy + 1, sz, 179, sy + 11, sz, P.darkIron, 'forged_metal');
    clampBox(g, 178, sy + 11, sz - 1, 179, sy + 12, sz + 1, P.bronze, 'forged_metal');
  }
  clampBox(g, 176, FLOOR2_Y + 1, 42, 177, FLOOR2_Y + 12, 96, P.darkIron, 'forged_metal');
  for (let z = 46; z <= 92; z += 6) {
    g.clearBox(176, FLOOR2_Y + 3, z, 177, FLOOR2_Y + 10, z + 3);
  }

  // Centerpiece 1F master forging anvil on iron-banded oak stump (x = 80..94, z = 64..74)
  clampBox(g, 83, grade + 1, 66, 91, grade + 10, 72, P.charredOak);
  clampBox(g, 82, grade + 4, 65, 92, grade + 5, 73, P.darkIron, 'forged_metal');
  clampBox(g, 83, grade + 11, 67, 91, grade + 13, 71, P.darkIron, 'forged_metal');
  clampBox(g, 84, grade + 14, 68, 90, grade + 16, 70, P.forgedSteel, 'forged_metal');
  clampBox(g, 81, grade + 17, 67, 94, grade + 19, 71, P.brightSteel, 'forged_metal');

  // Timber-and-leather blast bellows beside the furnace (x = 68..84, z = 30..44)
  clampBox(g, 68, grade + 1, 32, 82, grade + 8, 42, P.charredOakFlat);
  clampBox(g, 69, grade + 9, 33, 81, grade + 14, 41, P.leatherDark);
  clampBox(g, 67, grade + 10, 35, 70, grade + 12, 39, P.bronze, 'forged_metal');

  // East L-wing showroom armor & weapon display racks
  for (const rx of [154, 174]) {
    clampBox(g, rx - 5, grade + 1, 134, rx + 5, grade + 4, 138, P.charredOakFlat);
    clampBox(g, rx - 4, grade + 5, 136, rx + 4, grade + 20, 137, P.timberWarmFlat);
    clampBox(g, rx - 2, grade + 10, 134, rx + 2, grade + 18, 135, P.forgedSteel, 'forged_metal');
    clampBox(g, rx - 1, grade + 19, 134, rx + 1, grade + 22, 135, P.copperBright, 'forged_metal');
  }

  // 2F Master Smith loft drafting table & ingot storage racks
  clampBox(g, 76, FLOOR2_Y + 1, 56, 114, FLOOR2_Y + 9, 74, P.timberWarmFlat);
  g.clearBox(79, FLOOR2_Y + 1, 59, 111, FLOOR2_Y + 7, 71);
  clampBox(g, 82, FLOOR2_Y + 10, 60, 108, FLOOR2_Y + 10, 70, P.parchment);
  for (const ix of [144, 162]) {
    clampBox(g, ix - 4, FLOOR2_Y + 1, 128, ix + 4, FLOOR2_Y + 16, 134, P.charredOakFlat);
    clampBox(g, ix - 3, FLOOR2_Y + 6, 129, ix + 3, FLOOR2_Y + 8, 133, P.copperBright, 'forged_metal');
    clampBox(g, ix - 3, FLOOR2_Y + 12, 129, ix + 3, FLOOR2_Y + 14, 133, P.forgedSteel, 'forged_metal');
  }

  // =========================================================================
  // 8. INTERLOCKING L-WING GABLED SLATE ROOFS WITH COPPER RIDGE CRESTING
  // =========================================================================
  const over = 7;
  // 8a. Main North Hall gabled roof (ridge runs along X at z = 69)
  const hallMidZ = (c + HALL_Z1) * 0.5; // 69
  const hallHalfZ = (HALL_Z1 - c) * 0.5 + over; // 56
  const hallRise = 36; // peaks at y = 140
  for (let z = c - over; z <= HALL_Z1 + over; z += 1) {
    const t = Math.abs(z - hallMidZ) / hallHalfZ;
    const h = plate + Math.round(hallRise * Math.max(0, 1 - t));
    // Fill east/west gable end walls inside [a..b] up to roof line
    if (z >= c && z <= HALL_Z1 && h > plate) {
      clampBox(g, a, plate, z, a + 4, h - 2, z, P.wallBasaltUpper);
      clampBox(g, b - 4, plate, z, b, h - 2, z, P.wallBasaltUpper);
    }
    const courseCol = Math.floor(z / 8) % 2 === 0 ? P.slateRoofA : P.slateRoofB;
    clampBox(g, a - over, Math.max(plate, h - 2), z, b + over, h, z, courseCol);
    // Standing bronze roof ribs every 18 voxels for clean dwarf-metal roof silhouette
    for (let x = a - over + 4; x <= b + over - 4; x += 18) {
      clampBox(g, x, h + 1, z, x + 1, h + 1, z, P.slateRoofC);
    }
  }
  clampBox(g, a - over, plate + hallRise, hallMidZ - 2, b + over, plate + hallRise + 2, hallMidZ + 2, P.bronzeDark, 'forged_metal');
  clampBox(g, a - over + 2, plate + hallRise + 3, hallMidZ - 1, b + over - 2, plate + hallRise + 4, hallMidZ + 1, P.copperBright, 'forged_metal');
  for (const fx of [a + 4, 112, b - 4]) {
    clampBox(g, fx - 1, plate + hallRise + 4, hallMidZ - 1, fx + 1, plate + hallRise + 8, hallMidZ + 1, P.copperBright, 'forged_metal');
  }

  // 8b. Projecting East L-Wing cross-gabled roof (ridge runs along Z at x = 166)
  const wingMidX = (WING_X0 + b) * 0.5; // 166
  const wingHalfX = (b - WING_X0) * 0.5 + over; // 47
  const wingRise = 32; // peaks at y = 136
  for (let x = WING_X0 - over; x <= b + over; x += 1) {
    const t = Math.abs(x - wingMidX) / wingHalfX;
    const h = plate + Math.round(wingRise * Math.max(0, 1 - t));
    if (x >= WING_X0 && x <= b && h > plate) {
      clampBox(g, x, plate, d - 4, x, h - 2, d, P.wallBasaltUpper);
    }
    const courseCol = Math.floor(x / 8) % 2 === 0 ? P.slateRoofA : P.slateRoofB;
    clampBox(g, x, Math.max(plate, h - 2), hallMidZ, x, h, d + over, courseCol);
    for (let z = hallMidZ + 6; z <= d + over - 4; z += 16) {
      clampBox(g, x, h + 1, z, x, h + 1, z + 1, P.slateRoofC);
    }
  }
  // South gable bronze oculus medallion & copper ridge crest on L-wing
  clampBox(g, wingMidX - 1, plate + wingRise, hallMidZ, wingMidX + 1, plate + wingRise + 3, d + over, P.copperBright, 'forged_metal');
  clampBox(g, wingMidX - 2, plate + wingRise + 3, d + over - 2, wingMidX + 2, plate + wingRise + 7, d + over, P.copperOxidized, 'forged_metal');
  clampBox(g, wingMidX - 6, plate + 8, d + 1, wingMidX + 6, plate + 20, d + 3, P.bronze, 'forged_metal');
  clampBox(g, wingMidX - 4, plate + 10, d + 2, wingMidX + 4, plate + 18, d + 4, P.windowAmber, 'emissive_glass');

  // Exposed dark-oak rafter tails under eaves
  for (let x = a - over + 6; x <= b + over - 6; x += 8) {
    clampBox(g, x, plate - 2, c - over + 1, x + 1, plate - 1, c, P.charredOakFlat);
  }
  for (let z = c - over + 6; z <= d + over - 6; z += 8) {
    clampBox(g, b, plate - 2, z, b + over - 1, plate - 1, z + 1, P.charredOakFlat);
  }

  // Re-assert clear portals, hollow quench trough cavity, and TRUE unobstructed chimney flue
  g.clearBox(68, grade + 1, HALL_Z1 - 6, 105, 54, HALL_Z1 + 6);
  g.clearBox(WING_X0 - 4, grade + 1, 121, WING_X0 + 6, 48, 138);
  g.clearBox(136, grade + 1, c - 4, 159, 50, c + 6);
  g.clearBox(34, 12, 132, 54, 21, 142);
  g.clearBox(46, 22, 22, 54, CHIMNEY_TOP_Y, 30);

  // =========================================================================
  // 9. FORGE-YARD AWNINGS & GUILD PENNANT (`clothParts`)
  // =========================================================================
  for (const ax of [151, 181]) {
    clothSpecs.push({
      pos: [ax, 54, d + 5.0],
      size: [1.28, 0.68],
      rotation: [0.42, 0, 0],
      tint: P.awningRust,
      pin: 'top',
      amplitude: 0.035,
    });
  }
  clothSpecs.push({
    pos: [112, 42, HALL_Z1 + 5.2],
    size: [0.64, 1.45],
    tint: P.awningOchre,
    pin: 'top',
    amplitude: 0.055,
  });
  clothSpecs.push({
    pos: [b + 4.8, 54, 100],
    size: [1.18, 0.64],
    rotation: [0, Math.PI * 0.5, -0.36],
    tint: P.awningRust,
    pin: 'top',
    amplitude: 0.04,
  });

  // =========================================================================
  // 10. LOCAL WORLD-SPACE MAPPING FOR `glassPanes` & `clothParts`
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

  const handle = finish(entryId, g, ctx, {
    facadePlan,
    interiorMeta,
    glassPanes,
    clothParts,
    groundOffsetY: 0,
  });

  // Ensure strict y = 0 grounding alignment on vertex buffers if min.y != 0
  if (handle.bounds && Math.abs(handle.bounds.min.y) > 1e-6) {
    const dy = -handle.bounds.min.y;
    for (const buf of handle.object3D?.buffers ?? []) {
      const pos = buf.positions;
      if (!pos) continue;
      for (let k = 0; k < pos.length; k += 3) {
        pos[k + 1] += dy;
      }
    }
    handle.bounds.min.y = 0;
    handle.bounds.max.y = r4(handle.bounds.max.y + dy);
    handle.groundOffsetY = 0;
  }

    handle.interactionSockets = interactionSockets;
  handle.furnishingMeta = furnishingMeta;
  handle.atomicSpec = atomicSpec;
  handle.kineticParts = kineticParts;
  handle.fluidContainers = fluidContainers;
  handle.roomKit = roomKit;
  return handle;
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
    id: 'sock_copperanvil_smithy_entry',
    role: 'entry',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.8 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.6 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 5.2 }) }),
  }),
  Object.freeze({
    id: 'sock_copperanvil_smithy_station',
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
      id: 'copperanvil_smithy_station',
      kind: 'station',
      domain: 'blast_smithy',
      socket: 'sock_copperanvil_smithy_station',
      at: Object.freeze([0, 0.9, 1.0]),
    }),
  ]),
});

export const kineticParts = Object.freeze([]);

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'forecourt_stone_quench_trough',
    closedShell: true,
    initialMass: 0,
    shape: 'quench_trough',
    floorY: 0.75,
    rimY: 1.25,
  }),
]);

export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[12,9.5,10],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"ground_forge_floor","floorId":0,"kind":"hall","x":0,"z":0,"hx":4,"hz":3,"floorY":0,"ceiling":3.5}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"ground_forge_floor"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"ground_forge_floor","floorId":0,"kind":"hall","x":-1.8225,"z":0,"hx":2.1775,"hz":3,"floorY":0,"ceiling":3.5},{"roomId":"ground_forge_floor_alcove","floorId":0,"floorY":0,"ceiling":3.5,"kind":"alcove","x":2.3025,"z":0,"hx":1.6975,"hz":3}],"connectors":[{"id":"door_alt_ground_forge_floor_alcove","kind":"doorway","from":"ground_forge_floor","to":"ground_forge_floor_alcove","points":[[-0.516,0,0],[1.284,0,0]]}],"targets":[{"id":"primary_focus","kind":"room","at":[-1.8225,0,0]},{"id":"ground_forge_floor_alcove_target","kind":"room","at":[2.3025,0,0]}],"parts":[{"id":"finish_trim","roomId":"ground_forge_floor"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
    if (!handle.fluidContainers) handle.fluidContainers = fluidContainers;
  }
  return handle;
}
export const buildVisual = build;
