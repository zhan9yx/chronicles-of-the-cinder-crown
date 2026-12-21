/**
 * @file src/content/packs/settlement_layouts/world_event_and_estate_blueprints/la08_baycliff_villa.js
 * Skill 15 Mastercraft standalone building module for LA08 World Event and Estate Blueprints:
 * `c9_blp_baycliff_belvedere_villa` (海湾崖观景墅 / Baycliff Belvedere Villa).
 *
 * Coastal cliffside limestone villa architecture:
 * - Solid grounded rusticated arched limestone cliff plinth from y = 0 to grade with
 *   stepped buttress piers, recessed relieving arches, and stone entry steps.
 * - Dramatic three-sided cantilevered timber-lattice sea-viewing belvedere pavilion
 *   projecting from the south eave, supported underneath by carved diagonal timber
 *   brackets anchored into the south limestone piers (zero floating geometry).
 * - Continuous terracotta drip-course stringcourses, corbelled eave cornices,
 *   rusticated corner quoins, arched window surrounds, salt-spray louvered shutters,
 *   warm lit windows (`glassPanes`), and coastal striped awnings (`clothParts`).
 * - True 2-story walkable interior: ground arched coastal gallery and hall with stone
 *   hearth (hollow flue channel) and west study alcove, carved east timber-and-stone
 *   staircase, and 2nd-floor sunlit sea parlor opening directly onto the belvedere.
 */

import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c9_blp_baycliff_belvedere_villa';

const VOXEL_SIZE = 1 / 16; // 0.0625m
const DIM_X = 228; // 14.25m
const DIM_Y = 156; // 9.75m
const DIM_Z = 156; // 9.75m

export const facadePlan = Object.freeze({
  a: 20,
  b: 208,
  c: 18,
  d: 118,
  grade: 12,
  plate: 108,
});

const FLOOR1_Y = facadePlan.grade; // 12 -> 0.75m
const FLOOR2_Y = 66; // 4.125m (slab y = 64..66, clear 1F height y = 13..63 = 3.1875m)
const PLATE_Y = facadePlan.plate; // 108 -> 6.75m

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
      id: 'ground_coastal_gallery',
      name: '一楼海崖拱廊大厅',
      floor: 1,
      floorYMeters: r3(FLOOR1_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 26, x1: 202, y0: 13, y1: 63, z0: 24, z1: 112 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'second_sea_parlor',
      name: '二楼海景会客正厅',
      floor: 2,
      floorYMeters: r3(FLOOR2_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 26, x1: 202, y0: 67, y1: 107, z0: 24, z1: 112 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'second_cantilever_belvedere',
      name: '二楼南挑三面观景凉亭',
      floor: 2,
      floorYMeters: r3(FLOOR2_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 78, x1: 150, y0: 67, y1: 106, z0: 119, z1: 146 }),
      walkable: true,
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'stair_f1_to_f2_east',
      fromFloor: 1,
      toFloor: 2,
      boundsVoxels: Object.freeze({ x0: 176, x1: 198, y0: FLOOR1_Y, y1: FLOOR2_Y, z0: 34, z1: 96 }),
      direction: 'north',
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'main_south_portal',
      face: 'front',
      floor: 1,
      clearWidthMeters: r3(40 * VOXEL_SIZE),
      clearHeightMeters: r3(49 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 94, x1: 133, y0: 13, y1: 61, z0: 112, z1: 124 }),
    }),
    Object.freeze({
      id: 'rear_garden_portal',
      face: 'rear',
      floor: 1,
      clearWidthMeters: r3(24 * VOXEL_SIZE),
      clearHeightMeters: r3(42 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 146, x1: 169, y0: 13, y1: 54, z0: 14, z1: 24 }),
    }),
    Object.freeze({
      id: 'second_belvedere_archway',
      face: 'front',
      floor: 2,
      clearWidthMeters: r3(44 * VOXEL_SIZE),
      clearHeightMeters: r3(36 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 92, x1: 135, y0: 67, y1: 102, z0: 112, z1: 122 }),
    }),
  ]),
  flueChannels: Object.freeze([
    Object.freeze({
      id: 'north_coastal_hearth_flue',
      hearthBoundsVoxels: Object.freeze({ x0: 54, x1: 76, y0: 13, y1: 38, z0: 18, z1: 32 }),
      boundsVoxels: Object.freeze({ x0: 62, x1: 68, y0: 18, y1: 146, z0: 14, z1: 20 }),
      hollow: true,
      hearthFloors: Object.freeze([0]),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '海湾崖观景墅',
  nameEn: 'Baycliff Belvedere Villa',
  lore: '石灰岩拱券基座顺应海崖落差，三面通透木格观景凉亭挑出南檐，外墙嵌红陶滴水线与防盐雾百叶。',
  category: 'building',
  baseClass: 'ArchitecturalBuildingBase',
  polityId: 'kingdom_greyharbor_south',
  stories: 2,
  footprintW: 13.75,
  footprintD: 9.25,
  wallHeightM: 9.125,
  roofStyle: 'hip_and_gable',
  massingTopology: 'cantilever_belvedere',
  signatureFeature: 'south_cantilever_belvedere',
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
  return (x, y, z) => fn(Math.floor(x / step) * step, Math.floor(y / step) * step, Math.floor(z / step) * step);
}

function addCoastalLantern(g, cx, topY, cz, bronze, iron, glow) {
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

// Arched limestone window with warm recessed glazing, timber mullions, terracotta sill,
// and maritime salt-spray louvered shutters
function addCoastalWindowBay(g, stamp, face, plane, uCenter, vBase, halfW, height, P, glassSpecs) {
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

  // Timber mullions at d = -3..-2
  for (let u = u0; u <= u1; u += 5) {
    stamp(u, vBase, -3, u, v1, -2, P.timberDarkFlat);
  }
  for (let v = vBase; v <= v1; v += 7) {
    stamp(u0, v, -3, u1, v, -2, P.timberDarkFlat);
  }

  // Carved stone jambs and projecting terracotta drip sill + corbels
  stamp(u0 - 2, vBase, -2, u0, v1, 2, P.limestoneQuoin);
  stamp(u1, vBase, -2, u1 + 2, v1, 2, P.limestoneQuoin);
  stamp(u0 - 4, vBase - 2, -2, u1 + 4, vBase - 1, 3, P.terracottaFlat);
  stamp(u0 - 3, vBase - 4, 1, u0 - 1, vBase - 3, 2, P.limestoneQuoin);
  stamp(u1 + 1, vBase - 4, 1, u1 + 3, vBase - 3, 2, P.limestoneQuoin);

  // Limestone arch ring or terracotta pediment lintel
  if (halfW >= 7) {
    archRing(stamp, {
      center: uCenter,
      spring: v1 - 2,
      radius: halfW - 1,
      thickness: 3,
      depth: 4,
      stone: P.limestoneQuoin,
      joint: P.mortarJoint,
      key: P.terracottaFlat,
    });
  } else {
    stamp(u0 - 3, v1 + 1, -1, u1 + 3, v1 + 2, 3, P.terracottaFlat);
    stamp(u0 - 2, v1 + 3, 1, u1 + 2, v1 + 3, 2, P.limestoneQuoin);
  }

  // Salt-spray louvered shutters flanking both sides with deep angled horizontal slats
  const shutterW = 6;
  for (const dir of [-1, 1]) {
    const su0 = dir < 0 ? u0 - 2 - shutterW : u1 + 3;
    const su1 = dir < 0 ? u0 - 3 : u1 + 2 + shutterW;
    // Outer shutter stile frame
    stamp(su0, vBase, 1, su1, v1, 1, P.shutterDark);
    stamp(su0, vBase, 2, su0, v1, 2, P.shutterBlue);
    stamp(su1, vBase, 2, su1, v1, 2, P.shutterBlue);
    stamp(su0, vBase, 2, su1, vBase + 1, 2, P.shutterBlue);
    stamp(su0, v1 - 1, 2, su1, v1, 2, P.shutterBlue);
    // Horizontal louvered slats alternating depth for crisp coastal relief
    for (let lv = vBase + 3; lv <= v1 - 3; lv += 3) {
      stamp(su0 + 1, lv, 2, su1 - 1, lv, 3, P.shutterBlue);
    }
    // Forged iron shutter hinges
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
    tint: 0xffe4a8,
  });
}

// Blind limestone relieving arch panel with terracotta rosette for rich non-window bays
function addBlindReliefArch(stamp, uCenter, vBase, halfW, height, P) {
  const u0 = uCenter - halfW;
  const u1 = uCenter + halfW;
  const v1 = vBase + height;
  // Projecting outer frame + recessed stone tympanum
  stamp(u0 - 2, vBase, 1, u0 - 1, v1, 2, P.limestoneQuoin);
  stamp(u1 + 1, vBase, 1, u1 + 2, v1, 2, P.limestoneQuoin);
  stamp(u0 - 3, vBase - 1, 1, u1 + 3, vBase, 3, P.terracottaFlat);
  // Horizontal relief dado bands inside blind arch
  for (let v = vBase + 4; v <= v1 - 4; v += 6) {
    stamp(u0, v, 1, u1, v + 1, 2, P.wallSecondaryFlat);
  }
  // Central terracotta medallion
  const vm = Math.round((vBase + v1) * 0.5);
  stamp(uCenter - 2, vm - 2, 1, uCenter + 2, vm + 2, 3, P.terracottaFlat);
  stamp(uCenter - 1, vm - 1, 3, uCenter + 1, vm + 1, 4, P.bronze, 'forged_metal');
  if (halfW >= 6) {
    archRing(stamp, {
      center: uCenter,
      spring: v1 - 2,
      radius: halfW - 1,
      thickness: 3,
      depth: 3,
      stone: P.limestoneQuoin,
      joint: P.mortarJoint,
      key: P.terracottaFlat,
    });
  }
}

function addTerracottaStringcourse(stamp, u0, u1, y, P, dentils = true) {
  stamp(u0, y, 1, u1, y + 1, 2, P.limestoneQuoin);
  stamp(u0, y + 2, 1, u1, y + 3, 4, P.terracottaFlat);
  stamp(u0, y + 4, 1, u1, y + 4, 3, P.terracottaDark);
  if (dentils) {
    for (let u = u0 + 2; u <= u1 - 2; u += 5) {
      stamp(u, y - 1, 1, u + 1, y, 3, P.limestoneQuoin);
    }
  }
}

function addCornerQuoins(stamp, uEdge, inwardSign, y0, y1, P) {
  for (let y = y0; y <= y1 - 3; y += 5) {
    const longCourse = Math.floor((y - y0) / 5) % 2 === 0;
    const len = longCourse ? 7 : 4;
    const ua = uEdge;
    const ub = uEdge + inwardSign * len;
    stamp(Math.min(ua, ub), y, 1, Math.max(ua, ub), y + 3, 2, P.limestoneQuoin);
  }
}

function _buildRoomKitBase(ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);
  const { a, b, c, d, grade, plate } = facadePlan;

  const P = {
    plinthStone: coarsePaint('ashlar', 0x6b665c, 4),
    plinthDark: coarsePaint('ashlar', 0x524e46, 4),
    plinthTrim: 0x8f887b,
    cobbleFloor: coarsePaint('ashlar', 0x9c9587, 4),
    wallPrimary: coarsePaint('plaster', 0xe8dec7, 6),
    wallSecondary: coarsePaint('ashlar', 0xd5c8ad, 5),
    wallSecondaryFlat: 0xd5c8ad,
    wallPlaster: coarsePaint('plaster', 0xf3ecdc, 6),
    limestoneQuoin: 0xb0a38b,
    mortarJoint: 0x7b7263,
    terracotta: coarsePaint('tile', 0xc46341, 4),
    terracottaFlat: 0xc46341,
    terracottaDark: 0x9b482e,
    roofTile: coarsePaint('tile', 0xa94f33, 4),
    roofTileAlt: coarsePaint('tile', 0xc26344, 4),
    roofWeather: 0x893e27,
    timberDark: coarsePaint('timber', 0x543b27, 4),
    timberDarkFlat: 0x543b27,
    timberLight: coarsePaint('timber', 0x886343, 4),
    timberLightFlat: 0x886343,
    timberPlank: coarsePaint('timber', 0x9e7449, 4),
    shutterBlue: 0x2b6b84,
    shutterDark: 0x1e4c5f,
    awningBlue: 0x256485,
    awningCream: 0xf4eee0,
    windowGlow: 0xffd880,
    lanternGlow: 0xffe49c,
    hearthGlow: 0xff7230,
    iron: 0x373e46,
    bronze: 0xc69645,
    roofRidgeBronze: 0xd6ab52,
    foliageA: 0x3d753b,
    foliageB: 0x619953,
    bloomA: 0xe4667b,
    bloomB: 0xf4c954,
    velvetTeal: 0x2d6d7e,
    mapParchment: 0xe9dcb9,
  };

  const glassSpecs = [];
  const clothSpecs = [];

  // =========================================================================
  // 1. GROUNDED RUSTICATED ARCHED LIMESTONE CLIFF PLINTH (y = 0..12)
  // =========================================================================
  // Broad solid cliffside plinth apron grounding the entire footprint (x = 4..223, z = 4..128)
  clampBox(g, 8, 0, 8, 220, 4, 128, P.plinthDark);
  clampBox(g, 14, 4, 12, 214, grade, 124, P.plinthStone);
  // Coastal cliff rock terrace ledges on west and east flanks reaching x = 4 and x = 223
  clampBox(g, 4, 0, 14, 14, 6, 120, P.plinthDark);
  clampBox(g, 6, 6, 18, 16, 11, 116, P.plinthStone);
  clampBox(g, 214, 0, 14, 223, 6, 120, P.plinthDark);
  clampBox(g, 212, 6, 18, 221, 11, 116, P.plinthStone);
  // North garden stone terrace apron reaching z = 4
  clampBox(g, 16, 0, 4, 212, 5, 14, P.plinthDark);
  clampBox(g, 20, 5, 6, 208, 10, 16, P.plinthStone);
  // South coastal viewing terrace & grand stone entry steps reaching z = 151
  clampBox(g, 74, 0, 124, 154, 4, 148, P.plinthDark);
  clampBox(g, 84, 0, 124, 144, 12, 134, P.plinthStone);
  clampBox(g, 86, 0, 135, 142, 9, 139, P.plinthStone);
  clampBox(g, 88, 0, 140, 140, 6, 144, P.plinthStone);
  clampBox(g, 90, 0, 145, 138, 3, 151, P.cobbleFloor);
  // Flanking entry step cheek walls with limestone coping and bronze finials
  for (const sx of [84, 140]) {
    clampBox(g, sx, 4, 124, sx + 4, 16, 144, P.limestoneQuoin);
    clampBox(g, sx - 1, 17, 141, sx + 5, 18, 145, P.terracottaFlat);
    clampBox(g, sx + 1, 19, 142, sx + 3, 21, 144, P.bronze, 'forged_metal');
  }

  // Carved blind cliffside relieving arches cut into the plinth skirt (front, rear, left, right)
  for (const ax of [36, 64, 164, 192]) {
    g.clearBox(ax - 7, 2, 121, ax + 7, 9, 128);
    clampBox(g, ax - 8, 9, 122, ax + 8, 11, 125, P.plinthTrim);
    g.clearBox(ax - 7, 2, 6, ax + 7, 8, 14);
    clampBox(g, ax - 8, 8, 10, ax + 8, 10, 14, P.plinthTrim);
  }
  for (const az of [36, 68, 100]) {
    g.clearBox(6, 2, az - 7, 15, 8, az + 7);
    clampBox(g, 11, 8, az - 8, 15, 10, az + 8, P.plinthTrim);
    g.clearBox(213, 2, az - 7, 222, 8, az + 7);
    clampBox(g, 213, 8, az - 8, 217, 10, az + 8, P.plinthTrim);
  }

  // =========================================================================
  // 2. MAIN TWO-STORY LIMESTONE SHELL & INTERIOR FLOORS
  // =========================================================================
  // Exterior shell walls (thickness = 6 voxels: outer planes at a=20, b=208, c=18, d=118)
  clampBox(g, a, grade, c, b, plate, d, P.wallPrimary);
  // Carve 1F walkable interior (x = 26..202, y = 13..63, z = 24..112)
  g.clearBox(a + 6, grade + 1, c + 6, b - 6, FLOOR2_Y - 3, d - 6);
  // Carve 2F walkable interior (x = 26..202, y = 67..107, z = 24..112)
  g.clearBox(a + 6, FLOOR2_Y + 1, c + 6, b - 6, plate - 1, d - 6);

  // Interior floor finishes: 1F limestone & terracotta checker, 2F warm timber planks
  for (let z = c + 6; z <= d - 6; z += 8) {
    for (let x = a + 6; x <= b - 6; x += 8) {
      const alt = ((Math.floor(x / 8) + Math.floor(z / 8)) % 2) === 0;
      clampBox(g, x, grade, z, Math.min(b - 6, x + 7), grade, Math.min(d - 6, z + 7), alt ? P.cobbleFloor : P.wallSecondaryFlat);
    }
  }
  // 2F structural timber floor slab & ceiling beams (y = 64..66)
  clampBox(g, a + 6, FLOOR2_Y - 2, c + 6, b - 6, FLOOR2_Y, d - 6, P.timberPlank);
  for (let bx = a + 20; bx <= b - 20; bx += 24) {
    clampBox(g, bx - 1, FLOOR2_Y - 4, c + 6, bx + 1, FLOOR2_Y - 2, d - 6, P.timberDarkFlat);
    clampBox(g, bx - 1, plate - 3, c + 6, bx + 1, plate - 1, d - 6, P.timberDarkFlat);
  }

  // Interior ground-floor limestone colonnade piers supporting 2F gallery
  for (const px of [72, 156]) {
    for (const pz of [52, 84]) {
      clampBox(g, px - 3, grade + 1, pz - 3, px + 3, grade + 3, pz + 3, P.limestoneQuoin);
      clampBox(g, px - 2, grade + 4, pz - 2, px + 2, FLOOR2_Y - 5, pz + 2, P.wallSecondaryFlat);
      clampBox(g, px - 3, FLOOR2_Y - 4, pz - 3, px + 3, FLOOR2_Y - 3, pz + 3, P.limestoneQuoin);
    }
  }

  // =========================================================================
  // 3. FOUR-SIDE TRUE 3D ARCHITECTURAL RELIEF (wallFrame, steppedPier, archRing)
  // =========================================================================
  const fFront = wallFrame(g, 'front', d);
  const fRear = wallFrame(g, 'rear', c);
  const fLeft = wallFrame(g, 'left', a);
  const fRight = wallFrame(g, 'right', b);

  // Plinth dado rusticated band + terracotta drip-course stringcourses on all 4 facades
  for (const [stamp, u0, u1] of [
    [fFront, a, b],
    [fRear, a, b],
    [fLeft, c, d],
    [fRight, c, d],
  ]) {
    // Lower rusticated limestone plinth cap & dado courses (y = 12..22)
    stamp(u0, grade, 1, u1, grade + 3, 2, P.plinthStone);
    addTerracottaStringcourse(stamp, u0, u1, grade + 3, P, false);
    // Mid-story sill relief band (y = 33..35) and upper 2F sill band (y = 75..77)
    stamp(u0, 33, 1, u1, 34, 2, P.limestoneQuoin);
    stamp(u0, 75, 1, u1, 76, 2, P.limestoneQuoin);
    // Primary 1F-to-2F terracotta drip-course belt (y = 61..65)
    addTerracottaStringcourse(stamp, u0, u1, 61, P, true);
    // Upper corbelled terracotta eave cornice (y = 103..107)
    addTerracottaStringcourse(stamp, u0, u1, 103, P, true);
    // Corner quoins at both ends of every facade
    addCornerQuoins(stamp, u0, 1, grade + 8, plate - 5, P);
    addCornerQuoins(stamp, u1, -1, grade + 8, plate - 5, P);
  }

  // --- FRONT (SOUTH) FACADE: Grand arched portal, stepped piers, windows, louvered shutters ---
  for (const px of [30, 76, 90, 138, 152, 198]) {
    steppedPier(fFront, { center: px, base: grade, spring: 60, half: 3, stone: P.limestoneQuoin, trim: P.terracottaFlat });
    steppedPier(fFront, { center: px, base: 66, spring: 102, half: 3, stone: P.limestoneQuoin, trim: P.terracottaFlat });
  }
  // Main Ground Portal (clear x = 94..133, y = 13..61, z = 112..124 -> 2.50m x 3.0625m)
  g.clearBox(94, grade + 1, d - 6, 133, 61, d + 6);
  archRing(fFront, {
    center: 114,
    spring: 43,
    radius: 20,
    thickness: 4,
    depth: 5,
    stone: P.limestoneQuoin,
    joint: P.mortarJoint,
    key: P.terracottaFlat,
  });
  // Carved limestone portal jamb pilasters
  fFront(90, grade + 1, -2, 93, 60, 3, P.limestoneQuoin);
  fFront(134, grade + 1, -2, 137, 60, 3, P.limestoneQuoin);
  // Flanking 1F & 2F coastal louvered windows on Front
  for (const wx of [53, 175]) {
    addCoastalWindowBay(g, fFront, 'front', d, wx, 24, 9, 28, P, glassSpecs);
    addCoastalWindowBay(g, fFront, 'front', d, wx, 72, 9, 24, P, glassSpecs);
  }
  // 2F wide archway opening directly onto cantilevered south belvedere (x = 92..135, y = 67..102)
  g.clearBox(92, FLOOR2_Y + 1, d - 6, 135, 102, d + 4);
  fFront(89, FLOOR2_Y + 1, -2, 91, 102, 2, P.timberDarkFlat);
  fFront(136, FLOOR2_Y + 1, -2, 138, 102, 2, P.timberDarkFlat);
  fFront(89, 101, -2, 138, 102, 2, P.timberDarkFlat);

  // --- REAR (NORTH) FACADE: Stepped piers, chimney breast, rear portal, coastal windows ---
  for (const px of [30, 86, 134, 182, 198]) {
    steppedPier(fRear, { center: px, base: grade, spring: 60, half: 3, stone: P.limestoneQuoin, trim: P.terracottaFlat });
    steppedPier(fRear, { center: px, base: 66, spring: 102, half: 3, stone: P.limestoneQuoin, trim: P.terracottaFlat });
  }
  // Rear garden portal (x = 146..169, y = 13..54)
  g.clearBox(146, grade + 1, c - 4, 169, 54, c + 6);
  archRing(fRear, {
    center: 158,
    spring: 42,
    radius: 12,
    thickness: 3,
    depth: 4,
    stone: P.limestoneQuoin,
    joint: P.mortarJoint,
    key: P.terracottaFlat,
  });
  // Rear coastal windows (1F & 2F)
  for (const wx of [110]) {
    addCoastalWindowBay(g, fRear, 'rear', c, wx, 24, 9, 28, P, glassSpecs);
  }
  for (const wx of [110, 158]) {
    addCoastalWindowBay(g, fRear, 'rear', c, wx, 72, 9, 24, P, glassSpecs);
  }
  // Rear blind relief arches flanking the chimney on west bay
  addBlindReliefArch(fRear, 42, 24, 6, 26, P);
  addBlindReliefArch(fRear, 42, 72, 6, 22, P);

  // --- LEFT (WEST) FACADE: 3-bay coastal arcade with piers, windows & blind relief ---
  for (const pz of [28, 56, 80, 108]) {
    steppedPier(fLeft, { center: pz, base: grade, spring: 60, half: 3, stone: P.limestoneQuoin, trim: P.terracottaFlat });
    steppedPier(fLeft, { center: pz, base: 66, spring: 102, half: 3, stone: P.limestoneQuoin, trim: P.terracottaFlat });
  }
  for (const wz of [42, 94]) {
    addCoastalWindowBay(g, fLeft, 'left', a, wz, 24, 8, 28, P, glassSpecs);
    addCoastalWindowBay(g, fLeft, 'left', a, wz, 72, 8, 24, P, glassSpecs);
  }
  addBlindReliefArch(fLeft, 68, 24, 6, 28, P);
  addCoastalWindowBay(g, fLeft, 'left', a, 68, 72, 7, 24, P, glassSpecs);

  // --- RIGHT (EAST) FACADE: 3-bay coastal facade with stair landing windows & piers ---
  for (const pz of [28, 56, 80, 108]) {
    steppedPier(fRight, { center: pz, base: grade, spring: 60, half: 3, stone: P.limestoneQuoin, trim: P.terracottaFlat });
    steppedPier(fRight, { center: pz, base: 66, spring: 102, half: 3, stone: P.limestoneQuoin, trim: P.terracottaFlat });
  }
  for (const wz of [42, 94]) {
    addCoastalWindowBay(g, fRight, 'right', b, wz, 24, 8, 28, P, glassSpecs);
    addCoastalWindowBay(g, fRight, 'right', b, wz, 72, 8, 24, P, glassSpecs);
  }
  addBlindReliefArch(fRight, 68, 24, 6, 28, P);
  addCoastalWindowBay(g, fRight, 'right', b, 68, 72, 7, 24, P, glassSpecs);

  // =========================================================================
  // 4. THREE-SIDED CANTILEVERED TIMBER-LATTICE SEA-VIEWING BELVEDERE (SOUTH)
  // =========================================================================
  const bx0 = 76;
  const bx1 = 152;
  const bz0 = d + 1; // 119
  const bz1 = 148; // 30 voxels = 1.875m south cantilever projection

  // Carved diagonal timber brackets supporting the cantilevered deck (anchored solidly at z = d)
  // Placed at x = 78, 90, 138, 150 so the central main portal (x = 94..133) remains 100% clear!
  for (const kx of [78, 90, 138, 150]) {
    // Wall vertical corbel post anchored into the south limestone piers
    clampBox(g, kx - 2, 38, d + 1, kx + 2, 63, d + 3, P.timberDarkFlat);
    // Stepped diagonal knee brace rising from (y=40, z=120) to (y=63, z=146)
    for (let step = 0; step <= 22; step += 1) {
      const sy = 40 + step;
      const sz = d + 2 + Math.round((step / 22) * 24);
      clampBox(g, kx - 1, sy, sz - 2, kx + 1, sy + 2, sz + 1, P.timberLightFlat);
    }
    // Horizontal cantilever joist beam directly under the belvedere deck
    clampBox(g, kx - 2, 62, d + 1, kx + 2, 64, bz1, P.timberDarkFlat);
    // Forged bronze bracket tie-strap
    clampBox(g, kx - 2, 50, d + 1, kx + 2, 51, d + 4, P.bronze, 'forged_metal');
  }
  // Cross-bracing beam under the outer belvedere lip
  clampBox(g, bx0, 62, bz1 - 2, bx1, 64, bz1, P.timberDarkFlat);

  // Belvedere viewing deck floor (y = 64..66) with terracotta fascia drip edge
  clampBox(g, bx0, 64, bz0, bx1, 66, bz1, P.timberPlank);
  clampBox(g, bx0 - 1, 64, bz1, bx1 + 1, 65, bz1 + 1, P.terracottaFlat);
  clampBox(g, bx0 - 1, 64, bz0, bx0, 65, bz1 + 1, P.terracottaFlat);
  clampBox(g, bx1, 64, bz0, bx1 + 1, 65, bz1 + 1, P.terracottaFlat);

  // Corner and intermediate carved cedar pavilion columns (y = 67..106)
  for (const [cx, cz] of [
    [bx0 + 1, bz0 + 1],
    [bx1 - 1, bz0 + 1],
    [bx0 + 1, bz1 - 1],
    [bx1 - 1, bz1 - 1],
    [100, bz1 - 1],
    [128, bz1 - 1],
    [bx0 + 1, 134],
    [bx1 - 1, 134],
  ]) {
    clampBox(g, cx - 1, 67, cz - 1, cx + 1, 106, cz + 1, P.timberDarkFlat);
    clampBox(g, cx - 2, 67, cz - 2, cx + 2, 69, cz + 2, P.limestoneQuoin);
    clampBox(g, cx - 2, 103, cz - 2, cx + 2, 105, cz + 2, P.timberLightFlat);
  }

  // Three-sided timber-lattice balustrade (y = 67..81) along south, west, east edges
  // South railing
  clampBox(g, bx0 + 2, 67, bz1 - 1, bx1 - 2, 69, bz1, P.timberDarkFlat);
  clampBox(g, bx0 + 2, 80, bz1 - 1, bx1 - 2, 81, bz1, P.timberLightFlat);
  for (let x = bx0 + 4; x <= bx1 - 4; x += 4) {
    clampBox(g, x, 70, bz1 - 1, x + 1, 79, bz1 - 1, P.timberLightFlat);
  }
  clampBox(g, bx0 + 2, 74, bz1 - 1, bx1 - 2, 75, bz1 - 1, P.terracottaFlat);
  // West & East railings
  for (const rx of [bx0 + 1, bx1 - 1]) {
    clampBox(g, rx, 67, bz0 + 2, rx, 69, bz1 - 2, P.timberDarkFlat);
    clampBox(g, rx, 80, bz0 + 2, rx, 81, bz1 - 2, P.timberLightFlat);
    for (let z = bz0 + 4; z <= bz1 - 4; z += 4) {
      clampBox(g, rx, 70, z, rx, 79, z + 1, P.timberLightFlat);
    }
    clampBox(g, rx, 74, bz0 + 2, rx, 75, bz1 - 2, P.terracottaFlat);
  }

  // Upper three-sided open timber-lattice frieze (y = 97..106)
  clampBox(g, bx0, 105, bz0, bx1, 107, bz1, P.timberDarkFlat);
  g.clearBox(bx0 + 3, 105, bz0 + 1, bx1 - 3, 106, bz1 - 3);
  clampBox(g, bx0 + 2, 97, bz1 - 1, bx1 - 2, 98, bz1, P.timberLightFlat);
  for (let x = bx0 + 4; x <= bx1 - 4; x += 4) {
    clampBox(g, x, 99, bz1 - 1, x + 1, 104, bz1 - 1, P.timberLightFlat);
  }
  for (const rx of [bx0 + 1, bx1 - 1]) {
    clampBox(g, rx, 97, bz0 + 2, rx, 98, bz1 - 2, P.timberLightFlat);
    for (let z = bz0 + 4; z <= bz1 - 4; z += 4) {
      clampBox(g, rx, 99, z, rx, 104, z + 1, P.timberLightFlat);
    }
  }

  // Subtle sea-windscreen glass panes in the upper side bays of the belvedere
  glassSpecs.push(
    { face: 'left', plane: bx0 + 1, u: 126, v: 89, d: 0, size: [r3(10 * VOXEL_SIZE), r3(14 * VOXEL_SIZE)], tint: 0xd9f1fa },
    { face: 'right', plane: bx1 - 1, u: 126, v: 89, d: 0, size: [r3(10 * VOXEL_SIZE), r3(14 * VOXEL_SIZE)], tint: 0xd9f1fa }
  );

  // Built-in belvedere perimeter timber benches & brass compass viewing pedestal
  clampBox(g, bx0 + 4, 67, bz1 - 6, 98, 73, bz1 - 3, P.timberLightFlat);
  clampBox(g, bx0 + 5, 74, bz1 - 6, 97, 74, bz1 - 3, P.velvetTeal);
  clampBox(g, 130, 67, bz1 - 6, bx1 - 4, 73, bz1 - 3, P.timberLightFlat);
  clampBox(g, 131, 74, bz1 - 6, bx1 - 5, 74, bz1 - 3, P.velvetTeal);
  // Central brass sea-compass / spyglass pedestal
  clampBox(g, 112, 67, 134, 116, 77, 138, P.limestoneQuoin);
  clampBox(g, 113, 78, 135, 115, 81, 137, P.bronze, 'forged_metal');
  clampBox(g, 114, 82, 135, 114, 83, 141, P.roofRidgeBronze, 'forged_metal');

  // Hanging coastal brass lanterns under the belvedere eaves & main portal
  addCoastalLantern(g, 92, 61, 123, P.bronze, P.iron, P.lanternGlow);
  addCoastalLantern(g, 136, 61, 123, P.bronze, P.iron, P.lanternGlow);
  addCoastalLantern(g, 88, 104, 144, P.bronze, P.iron, P.lanternGlow);
  addCoastalLantern(g, 140, 104, 144, P.bronze, P.iron, P.lanternGlow);

  // =========================================================================
  // 5. INTERIOR STAIRCASE, NORTH HEARTH WITH HOLLOW FLUE, & FURNISHINGS
  // =========================================================================
  // Carved timber-and-stone staircase along east wall (x = 176..198, z = 34..96, y = 12..66)
  // Cut clean stairwell opening in 2F slab
  g.clearBox(176, FLOOR2_Y - 2, 32, 200, FLOOR2_Y + 1, 92);
  const stairSteps = 27;
  for (let s = 0; s < stairSteps; s += 1) {
    const sy = FLOOR1_Y + 1 + s * 2;
    const sz = 92 - s * 2;
    clampBox(g, 178, FLOOR1_Y + 1, sz - 1, 198, sy, sz, P.timberPlank);
    // Carved timber handrail & balusters on the open west side of the stair
    clampBox(g, 177, sy + 1, sz, 178, sy + 11, sz, P.timberDarkFlat);
    clampBox(g, 177, sy + 11, sz - 1, 178, sy + 12, sz + 1, P.timberLightFlat);
  }
  // 2F stairwell safety balustrade
  clampBox(g, 175, FLOOR2_Y + 1, 32, 176, FLOOR2_Y + 12, 92, P.timberDarkFlat);
  for (let z = 36; z <= 88; z += 6) {
    g.clearBox(175, FLOOR2_Y + 3, z, 176, FLOOR2_Y + 10, z + 3);
  }

  // North coastal hearth & masonry chimney breast with TRUE HOLLOW FLUE (x = 62..68, z = 14..20)
  clampBox(g, 54, grade + 1, 12, 76, 38, 30, P.plinthStone);
  // Hearth firebox opening facing south into 1F gallery
  g.clearBox(59, grade + 2, 21, 71, 29, 32);
  clampBox(g, 61, grade + 2, 22, 69, grade + 4, 26, P.hearthGlow, 'emissive_glass');
  // Carved limestone mantelpiece
  clampBox(g, 52, 32, 20, 78, 35, 32, P.limestoneQuoin);
  clampBox(g, 54, 36, 22, 76, 37, 31, P.terracottaFlat);
  // Chimney stack rising through 2F and main roof to y = 146
  clampBox(g, 58, 38, 11, 72, 144, 24, P.plinthStone);
  clampBox(g, 56, 143, 9, 74, 145, 26, P.terracottaFlat);
  clampBox(g, 57, 146, 10, 73, 146, 25, P.limestoneQuoin);
  // Carve hollow flue channel from hearth throat through chimney crown
  g.clearBox(62, 18, 14, 68, 148, 20);

  // 1F coastal chart table, terracotta amphorae, and seating
  clampBox(g, 102, grade + 1, 58, 126, grade + 9, 76, P.timberDarkFlat);
  g.clearBox(105, grade + 1, 61, 123, grade + 7, 73);
  clampBox(g, 105, grade + 10, 61, 123, grade + 10, 73, P.mapParchment);
  // Terracotta coastal amphorae near entry piers
  for (const [ax, az] of [[84, 102], [144, 102], [36, 36]]) {
    clampBox(g, ax - 2, grade + 1, az - 2, ax + 2, grade + 8, az + 2, P.terracottaFlat);
    clampBox(g, ax - 1, grade + 9, az - 1, ax + 1, grade + 11, az + 1, P.terracottaDark);
  }

  // 2F parlor dining/chart table and velvet coastal benches
  clampBox(g, 96, FLOOR2_Y + 1, 56, 132, FLOOR2_Y + 9, 76, P.timberLightFlat);
  g.clearBox(99, FLOOR2_Y + 1, 59, 129, FLOOR2_Y + 7, 73);
  clampBox(g, 102, FLOOR2_Y + 10, 62, 126, FLOOR2_Y + 10, 70, P.awningCream);
  clampBox(g, 98, FLOOR2_Y + 1, 46, 130, FLOOR2_Y + 6, 51, P.velvetTeal);
  clampBox(g, 98, FLOOR2_Y + 1, 81, 130, FLOOR2_Y + 6, 86, P.velvetTeal);

  // =========================================================================
  // 6. TERRACOTTA HIP-AND-GABLE VILLA ROOF + BELVEDERE PAVILION ROOF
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
  const roofRise = 33; // peaks at y = 108 + 33 = 141, ridge cap at 142..144

  // Exposed timber rafter tails under all 4 eaves (y = 106..108)
  for (let x = rx0 + 4; x <= rx1 - 4; x += 6) {
    clampBox(g, x, plate - 2, rz0 + 1, x + 1, plate - 1, c, P.timberDarkFlat);
    clampBox(g, x, plate - 2, d, x + 1, plate - 1, rz1 - 1, P.timberDarkFlat);
  }
  for (let z = rz0 + 4; z <= rz1 - 4; z += 6) {
    clampBox(g, rx0 + 1, plate - 2, z, a, plate - 1, z + 1, P.timberDarkFlat);
    clampBox(g, b, plate - 2, z, rx1 - 1, plate - 1, z + 1, P.timberDarkFlat);
  }

  // Main hipped terracotta tile roof
  for (let z = rz0; z <= rz1; z += 1) {
    for (let x = rx0; x <= rx1; x += 1) {
      const u = Math.abs(x - rcx) / halfSpanX;
      const v = Math.abs(z - rcz) / halfSpanZ;
      // Elongated hipped ridge along X (ridge length ~90 voxels)
      const hipT = Math.max(v, Math.max(0, (u - 0.42) / 0.58));
      if (hipT > 1.02) continue;
      const h = plate + Math.round(roofRise * Math.max(0, 1 - hipT));
      const rib = (Math.floor(x / 5) % 2 === 0 && v > 0.08) ? 1 : 0;
      const tileCol = rib ? P.roofTile : P.roofTileAlt;
      clampBox(g, x, Math.max(plate, h - 2), z, x, h + rib, z, tileCol);
    }
  }
  // Terracotta & bronze ridge crest along the main roof spine (y = 141..145)
  clampBox(g, 70, 141, rcz - 2, 158, 143, rcz + 2, P.terracottaDark);
  clampBox(g, 72, 144, rcz - 1, 156, 144, rcz + 1, P.roofRidgeBronze, 'forged_metal');
  for (const fx of [72, 114, 156]) {
    clampBox(g, fx - 1, 144, rcz - 1, fx + 1, 146, rcz + 1, P.bronze, 'forged_metal');
  }

  // Three-sided cantilevered belvedere pavilion pitched roof (x = 70..158, z = 114..151, y = 107..127)
  const brcx = (bx0 + bx1) * 0.5;
  const bHalfX = (bx1 - bx0) * 0.5 + 5;
  const bLenZ = 151 - 114;
  for (let z = 114; z <= 151; z += 1) {
    for (let x = bx0 - 5; x <= bx1 + 5; x += 1) {
      const u = Math.abs(x - brcx) / bHalfX;
      const vSouth = Math.max(0, (z - 122) / (151 - 122));
      const t = Math.max(u, vSouth * 0.92);
      const h = plate + Math.round(20 * Math.max(0, 1 - t));
      const rib = Math.floor(x / 4) % 2 === 0 ? 1 : 0;
      clampBox(g, x, Math.max(plate, h - 2), z, x, h + rib, z, rib ? P.roofTile : P.roofTileAlt);
    }
  }
  // Belvedere roof bronze ridge finial & harbor admiral pennant mast (reaching y = 145)
  clampBox(g, brcx - 1, 127, 122, brcx + 1, 129, 134, P.roofRidgeBronze, 'forged_metal');
  clampBox(g, brcx, 129, 133, brcx, 145, 133, P.iron, 'forged_metal');
  clampBox(g, brcx - 1, 145, 132, brcx + 1, 145, 134, P.roofRidgeBronze, 'forged_metal');

  // Coastal planter boxes with bougainvillea blooms on the front terrace ledges
  for (const px of [28, 194]) {
    clampBox(g, px - 6, grade + 1, d + 1, px + 6, grade + 6, d + 6, P.terracottaFlat);
    clampBox(g, px - 5, grade + 7, d + 2, px + 5, grade + 11, d + 5, P.foliageA);
    clampBox(g, px - 3, grade + 9, d + 3, px + 3, grade + 12, d + 5, P.foliageB);
    clampBox(g, px - 4, grade + 10, d + 5, px - 2, grade + 12, d + 6, P.bloomA);
    clampBox(g, px + 2, grade + 10, d + 5, px + 4, grade + 12, d + 6, P.bloomB);
  }

  // Re-assert clear main portal, rear portal, 2F belvedere archway, and hollow chimney flue
  g.clearBox(94, grade + 1, d - 6, 133, 61, d + 6);
  g.clearBox(146, grade + 1, c - 4, 169, 54, c + 6);
  g.clearBox(92, FLOOR2_Y + 1, d - 6, 135, 102, d + 4);
  g.clearBox(62, 18, 14, 68, 148, 20);

  // =========================================================================
  // 7. COASTAL AWNINGS & HARBOR PENNANT (`clothParts`)
  // =========================================================================
  // Striped coastal sun/salt awnings over 1F front flanking windows
  for (const ax of [53, 175]) {
    clothSpecs.push({
      pos: [ax - 5.5, 57, d + 5.2],
      size: [0.68, 0.72],
      rotation: [0.42, 0, 0],
      tint: P.awningBlue,
      pin: 'top',
      amplitude: 0.04,
    });
    clothSpecs.push({
      pos: [ax + 5.5, 57, d + 5.2],
      size: [0.68, 0.72],
      rotation: [0.42, 0, 0],
      tint: P.awningCream,
      pin: 'top',
      amplitude: 0.04,
    });
  }
  // Belvedere south eave coastal valances / awnings
  for (const [idx, vx] of [88, 114, 140].entries()) {
    clothSpecs.push({
      pos: [vx, 104.5, bz1 + 3.2],
      size: [1.32, 0.56],
      rotation: [0.35, 0, 0],
      tint: idx % 2 === 0 ? P.awningBlue : P.awningCream,
      pin: 'top',
      amplitude: 0.045,
    });
  }
  // West & East coastal terrace window awnings
  clothSpecs.push({
    pos: [a - 4.8, 57, 42],
    size: [1.18, 0.68],
    rotation: [0, -Math.PI * 0.5, 0.36],
    tint: P.awningBlue,
    pin: 'top',
    amplitude: 0.04,
  });
  clothSpecs.push({
    pos: [b + 4.8, 57, 94],
    size: [1.18, 0.68],
    rotation: [0, Math.PI * 0.5, -0.36],
    tint: P.awningCream,
    pin: 'top',
    amplitude: 0.04,
  });
  // Harbor admiral wind pennant flying from belvedere ridge mast
  clothSpecs.push({
    pos: [brcx + 7.5, 141, 133],
    size: [0.95, 0.42],
    tint: P.awningBlue,
    pin: 'left',
    amplitude: 0.07,
  });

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
    id: 'sock_baycliff_villa_entry',
    role: 'entry',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.8 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.6 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 5.2 }) }),
  }),
  Object.freeze({
    id: 'sock_baycliff_villa_station',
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
      id: 'baycliff_belvedere_villa_station',
      kind: 'station',
      domain: 'coastal_villa',
      socket: 'sock_baycliff_villa_station',
      at: Object.freeze([0, 0.9, 1.0]),
    }),
  ]),
});

export const kineticParts = Object.freeze([]);

export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[12.5,9.5,10.5],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"ground_coastal_gallery","floorId":0,"kind":"hall","x":0,"z":0,"hx":4,"hz":3,"floorY":0,"ceiling":3.6}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"ground_coastal_gallery"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"ground_coastal_gallery","floorId":0,"kind":"hall","x":-1.8225,"z":0,"hx":2.1775,"hz":3,"floorY":0,"ceiling":3.6},{"roomId":"ground_coastal_gallery_alcove","floorId":0,"floorY":0,"ceiling":3.6,"kind":"alcove","x":2.3025,"z":0,"hx":1.6975,"hz":3}],"connectors":[{"id":"door_alt_ground_coastal_gallery_alcove","kind":"doorway","from":"ground_coastal_gallery","to":"ground_coastal_gallery_alcove","points":[[-0.516,0,0],[1.284,0,0]]}],"targets":[{"id":"primary_focus","kind":"room","at":[-1.8225,0,0]},{"id":"ground_coastal_gallery_alcove_target","kind":"room","at":[2.3025,0,0]}],"parts":[{"id":"finish_trim","roomId":"ground_coastal_gallery"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
