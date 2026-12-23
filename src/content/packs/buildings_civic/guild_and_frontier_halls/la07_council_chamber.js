/**
 * @file src/content/packs/buildings_civic/guild_and_frontier_halls/la07_council_chamber.js
 * Standalone Skill 15 Mastercraft building module for LA07 (pack_c6_guild_and_frontier_halls):
 * c6_guild_lord_council_chamber (领主议事堂 / Lord Council Chamber).
 *
 * Architectural specification:
 * - Footprint ~10.5m x 11.25m, height ~10.8m at 1/16m (0.0625m) micro-voxel resolution.
 * - Solid grounded stone foundation podium (y = 0..10) with rusticated plinth, water-table
 *   molding, and moss base weathering.
 * - Two-story monumental stone-colonnade frontier council chamber (Kingdom of Morningstar):
 *   grand stepped front portico with four fluted two-story stone columns, moulded entablature,
 *   triangular pediment with sculpted bronze Morningstar crest, and acroteria finials.
 * - Steep hipped blue-slate roof with bronze hip ridges, dormer vents, and a central glazed
 *   rooftop council cupola with arched lantern glazing and bronze spire.
 * - Four-side deep 3D architectural relief with stepped piers, rusticated ashlar courses,
 *   recessed tall council lancets, stone voussoir arches, carved sills, and wall sconces.
 * - True walkable two-story interior: grand council hall with territory sand-table map,
 *   tax ledgers, raised north Lord dais, west stone hearth with true hollow vertical flue,
 *   carved east staircase, and recessed second-floor diplomatic gallery overlooking the hall.
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c6_guild_lord_council_chamber';

const VOXEL_SIZE = 1 / 16; // 0.0625m exact mastercraft scale
const DIM_X = 176;
const DIM_Y = 182;
const DIM_Z = 186;

export const facadePlan = Object.freeze({
  a: 14,
  b: 162,
  c: 16,
  d: 132,
  grade: 10,
  plate: 120,
});

const MID_X = 88;
const MID_Z = 74;
const WALL_T = 6;
const FLOOR1_Y = facadePlan.grade; // 10 -> 0.625m
const FLOOR2_Y = 70; // 4.375m

// Second-floor recessed diplomatic gallery overlook void
const WELL_X0 = 44;
const WELL_X1 = 132;
const WELL_Z0 = 46;
const WELL_Z1 = 106;

// West stone hearth and continuous hollow vertical flue channel
const FLUE_SHAFT = Object.freeze({
  x0: 10,
  x1: 13,
  y0: 20,
  y1: 164,
  z0: 72,
  z1: 76,
});

const r3 = (n) => Number(n.toFixed(3));

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([
    r3((FLOOR2_Y - 3 - FLOOR1_Y) * VOXEL_SIZE),
    r3((facadePlan.plate - FLOOR2_Y) * VOXEL_SIZE),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'ground_grand_council_hall',
      name: '一层领主议事大厅',
      floor: 1,
      floorYMeters: r3(FLOOR1_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 20, x1: 156, y0: 11, y1: 66, z0: 22, z1: 126 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'ground_lord_dais',
      name: '北侧执政官高台',
      floor: 1,
      floorYMeters: r3((FLOOR1_Y + 4) * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 56, x1: 120, y0: 15, y1: 66, z0: 24, z1: 44 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'second_diplomatic_gallery',
      name: '二层使节观议回廊',
      floor: 2,
      floorYMeters: r3(FLOOR2_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 20, x1: 156, y0: 71, y1: 119, z0: 22, z1: 126 }),
      overlookVoidVoxels: Object.freeze({ x0: WELL_X0, x1: WELL_X1, z0: WELL_Z0, z1: WELL_Z1 }),
      walkable: true,
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'stair_east_f1_to_f2',
      fromFloor: 1,
      toFloor: 2,
      boundsVoxels: Object.freeze({ x0: 136, x1: 155, y0: FLOOR1_Y, y1: FLOOR2_Y, z0: 26, z1: 118 }),
      direction: 'north_with_landing',
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'main_south_portico_portal',
      face: 'front',
      floor: 1,
      clearWidthMeters: r3(44 * VOXEL_SIZE), // 2.75m >= 2.6m
      clearHeightMeters: r3(54 * VOXEL_SIZE), // 3.375m >= 3.3m
      boundsVoxels: Object.freeze({ x0: 66, x1: 109, y0: 11, y1: 64, z0: 126, z1: 142 }),
    }),
  ]),
  flueChannels: Object.freeze([
    Object.freeze({
      id: 'west_council_hearth_flue',
      hearthBoundsVoxels: Object.freeze({ x0: 16, x1: 26, y0: 11, y1: 32, z0: 64, z1: 84 }),
      shaftBoundsVoxels: FLUE_SHAFT,
      hollow: true,
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '领主议事堂',
  nameEn: 'Lord Council Chamber',
  lore:
    '领地核心的双层石柱门廊议事厅，长案铺着疆域沙盘与赋税账册，执政官在此接见开拓团代表并签发筑城工单。',
  category: 'complex',
  baseClass: 'ArchitecturalComplexBase',
  complexCategory: 'stronghold',
  polityId: 'kingdom_morningstar',
  stories: 2,
  roofStyle: 'hipped_slate_cupola',
  massingTopology: 'colonnade_portico_hall',
  signatureFeature: 'council_portico_and_cupola',
  footprintW: 10.5,
  footprintD: 11.25,
  heightM: 10.8,
  doorClearWidthM: 2.75,
  doorClearHeightM: 3.375,
  voxelSizeMeters: VOXEL_SIZE,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  tags: Object.freeze(['buildings_civic', 'lord_council', 'domain_governance', 'complex']),
});

function buildPalette() {
  const base = {
    foundation: 0x595e66,
    foundationAlt: 0x464a52,
    mossPlinth: 0x52634d,
    quoin: 0x91969e,
    quoinLight: 0xaab0b8,
    wallPrimary: 0xe6dfd1,
    wallSecondary: 0xcbc2b0,
    wallWarm: 0xd9d0be,
    wallShadow: 0x9e9584,
    columnStone: 0xede6d8,
    columnFlute: 0xc7bfb0,
    timberDark: 0x5c402b,
    timberMid: 0x785538,
    timberLight: 0x9c734c,
    floorA: 0xc7b396,
    floorB: 0x9c8567,
    threshold: 0x737880,
    shutter: 0x6e2f37,
    crimson: 0x8c2d35,
    crimsonDark: 0x5e1c22,
    creamCloth: 0xf0e7d5,
    bronzeBright: 0xe3b44c,
    bronzeAntique: 0xa68953,
    bronzeDark: 0x6e5832,
    roofMain: 0x475261,
    roofAlt: 0x586678,
    roofDark: 0x343d4a,
    iron: 0x2e323b,
    ironLight: 0x494f5c,
    glassTint: 0x96c6d9,
    lanternGlow: 0xffc957,
    hearthEmber: 0xff7b36,
    foliageGreen: 0x4c7d44,
    foliageDark: 0x31542b,
    parchment: 0xefe5c8,
    mapRiver: 0x4b87a8,
    mapSand: 0xd1ba8a,
    mapHill: 0x7c8a5e,
  };

  return {
    ...base,
    pFoundation: paint('ashlar', base.foundation, { courseH: 12, blockW: 26, mortar: false, variance: 0.025 }),
    pFoundationAlt: paint('ashlar', base.foundationAlt, { courseH: 12, blockW: 26, mortar: false, variance: 0.025 }),
    pQuoin: paint('ashlar', base.quoin, { courseH: 12, blockW: 24, mortar: false, variance: 0.02 }),
    pWallPrimary: paint('ashlar', base.wallPrimary, { courseH: 12, blockW: 28, mortar: false, variance: 0.025 }),
    pWallSecondary: paint('ashlar', base.wallSecondary, { courseH: 12, blockW: 28, mortar: false, variance: 0.025 }),
    pWallPlaster: paint('plaster', base.wallWarm, { variance: 0.015 }),
    pColumn: paint('ashlar', base.columnStone, { courseH: 14, blockW: 24, mortar: false, variance: 0.02 }),
    pTimberDark: paint('timber', base.timberDark, { plankW: 10, plankLen: 44, variance: 0.02 }),
    pTimberMid: paint('timber', base.timberMid, { plankW: 10, plankLen: 44, variance: 0.02 }),
    pRoofMain: paint('tile', base.roofMain, { courseH: 8, blockW: 18, mortar: false, variance: 0.025 }),
    pRoofAlt: paint('tile', base.roofAlt, { courseH: 8, blockW: 18, mortar: false, variance: 0.025 }),
    pBronze: paint('metal', base.bronzeAntique),
    pIron: paint('metal', base.iron),
    pCrimson: paint('silk', base.crimson),
  };
}

function measureOccupiedBounds(g) {
  let minVX = g.dimX;
  let minVY = g.dimY;
  let minVZ = g.dimZ;
  let maxVX = -1;
  let maxVY = -1;
  let maxVZ = -1;
  for (let y = 0; y < g.dimY; y += 1) {
    for (let z = 0; z < g.dimZ; z += 1) {
      const base = y * g._strideY + z * g._strideZ;
      for (let x = 0; x < g.dimX; x += 1) {
        if (g.cells[base + x] !== 0) {
          if (x < minVX) minVX = x;
          if (y < minVY) minVY = y;
          if (z < minVZ) minVZ = z;
          if (x > maxVX) maxVX = x;
          if (y > maxVY) maxVY = y;
          if (z > maxVZ) maxVZ = z;
        }
      }
    }
  }
  return { minVX, minVY, minVZ, maxVX, maxVY, maxVZ };
}

function stampRusticatedWallBand(stamp, u0, u1, v0, v1, P) {
  // Deeply channeled horizontal ashlar rustication courses (2-voxel grooves)
  for (let v = v0; v <= v1; v += 6) {
    const hi = Math.min(v1, v + 4);
    stamp(u0, v, 0, u1, hi, 2, P.pWallSecondary);
    for (let u = u0; u <= u1; u += 10) {
      const shift = ((v - v0) / 6) % 2 === 0 ? 0 : 5;
      const su = Math.min(u1, u + shift);
      if (su >= u0 && su <= u1) {
        stamp(su, v, 1, Math.min(u1, su + 1), hi, 1, P.wallShadow);
      }
    }
  }
}

function stampTallCouncilLancet(g, stamp, face, plane, uCenter, vBase, height, halfW, P, glassSpecs, withShutters = true) {
  const side = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const spring = vBase + height - halfW - 2;
  const topY = spring + halfW + 2;

  // Clear deep window opening straight through the 6-voxel wall
  const clearLine = (uA, vA, dA, uB, vB, dB) => {
    const pA = side ? [plane + sign * dA, vA, uA] : [uA, vA, plane + sign * dA];
    const pB = side ? [plane + sign * dB, vB, uB] : [uB, vB, plane + sign * dB];
    g.clearBox(
      Math.min(pA[0], pB[0]),
      Math.min(pA[1], pB[1]),
      Math.min(pA[2], pB[2]),
      Math.max(pA[0], pB[0]),
      Math.max(pA[1], pB[1]),
      Math.max(pA[2], pB[2])
    );
  };

  // Rectangular lower opening + arched head clearance
  clearLine(uCenter - halfW + 1, vBase, -WALL_T + 1, uCenter + halfW - 1, spring, 2);
  for (let du = -halfW + 1; du <= halfW - 1; du += 1) {
    const archH = Math.round(Math.sqrt(Math.max(0, (halfW - 1) ** 2 - du * du)));
    clearLine(uCenter + du, spring, -WALL_T + 1, uCenter + du, spring + archH, 2);
  }

  // Recessed selective warm emissive / reflective glazing at d=-3
  const _isWarm = ((uCenter + vBase) % 3 !== 0);
  stamp(uCenter - halfW + 1, vBase, -3, uCenter + halfW - 1, spring, -3, _isWarm ? 0xffd27a : 0x5c7f8f, _isWarm ? 'emissive_lamp' : 'glass');

  // Deep splayed stone jambs projecting outward
  for (const s of [-1, 1]) {
    stamp(uCenter + s * halfW, vBase, -4, uCenter + s * (halfW + 1), spring + 1, 2, P.pQuoin);
    stamp(uCenter + s * (halfW + 2), vBase + 1, 0, uCenter + s * (halfW + 2), spring, 3, P.quoinLight);
  }

  // Molded projecting sill with corbel brackets
  stamp(uCenter - halfW - 3, vBase - 2, -2, uCenter + halfW + 3, vBase - 1, 4, P.pQuoin);
  stamp(uCenter - halfW - 2, vBase - 4, 0, uCenter - halfW, vBase - 3, 3, P.quoinLight);
  stamp(uCenter + halfW, vBase - 4, 0, uCenter + halfW + 2, vBase - 3, 3, P.quoinLight);
  stamp(uCenter - 1, vBase - 4, 0, uCenter + 1, vBase - 3, 3, P.quoinLight);

  // Stone voussoir arch ring with protruding keystone
  archRing(stamp, {
    center: uCenter,
    spring,
    radius: Math.max(5, halfW),
    thickness: 3,
    depth: 4,
    stone: P.pQuoin,
    joint: P.wallShadow,
    key: P.quoinLight,
  });

  // Recessed stone mullion and forged iron transoms
  stamp(uCenter, vBase, -3, uCenter, spring + halfW - 2, -1, P.pQuoin);
  const transomStep = Math.max(9, Math.floor((spring - vBase) / 3));
  for (let ty = vBase + transomStep; ty <= spring; ty += transomStep) {
    stamp(uCenter - halfW + 1, ty, -2, uCenter + halfW - 1, ty, -1, P.iron, 'forged_metal');
  }
  // Pointed lancet tracery circle at head
  stamp(uCenter - 2, spring + 2, -2, uCenter + 2, spring + 2, -1, P.iron, 'forged_metal');

  // Optional louvered crimson shutters flanking the lancet for color and depth rhythm
  if (withShutters) {
    for (const s of [-1, 1]) {
      const sh0 = s < 0 ? uCenter - halfW - 6 : uCenter + halfW + 3;
      const sh1 = s < 0 ? uCenter - halfW - 3 : uCenter + halfW + 6;
      stamp(sh0, vBase, 1, sh1, spring - 1, 2, P.shutter);
      for (let ly = vBase + 3; ly < spring - 2; ly += 4) {
        stamp(sh0, ly, 2, sh1, ly, 3, P.crimsonDark);
      }
      stamp(sh0, vBase + 2, 3, sh1, vBase + 2, 3, P.iron, 'forged_metal');
      stamp(sh0, spring - 4, 3, sh1, spring - 4, 3, P.iron, 'forged_metal');
    }
  }

  // Register translucent glass pane recessed inside the lancet opening
  const paneH = (spring + halfW - 2 - vBase) * VOXEL_SIZE;
  const paneW = (halfW * 2 - 2) * VOXEL_SIZE;
  glassSpecs.push({
    face,
    plane,
    u: uCenter + 0.5,
    v: vBase + (spring + halfW - 2 - vBase) * 0.5,
    d: -2.2,
    size: [r3(paneW), r3(paneH)],
    tint: P.glassTint,
  });

  return topY;
}

function stampWallSconce(stamp, u, v, P) {
  stamp(u - 1, v - 3, 1, u + 1, v + 3, 2, P.iron, 'forged_metal');
  stamp(u, v, 2, u, v + 1, 5, P.iron, 'forged_metal');
  stamp(u - 1, v + 1, 4, u + 1, v + 4, 6, P.lanternGlow, 'emissive_lamp');
  stamp(u - 1, v + 5, 4, u + 1, v + 5, 6, P.bronzeAntique, 'forged_metal');
}

function stampHeraldicShield(stamp, u, v, P) {
  stamp(u - 4, v - 4, 1, u + 4, v + 4, 2, P.bronzeDark, 'forged_metal');
  stamp(u - 3, v - 3, 2, u + 3, v + 3, 3, P.crimson);
  stamp(u - 2, v - 5, 2, u + 2, v - 4, 3, P.crimson);
  stamp(u - 1, v - 6, 2, u + 1, v - 6, 3, P.bronzeBright, 'forged_metal');
  stamp(u - 1, v - 2, 3, u + 1, v + 2, 4, P.bronzeBright, 'forged_metal');
  stamp(u - 2, v, 3, u + 2, v, 4, P.bronzeBright, 'forged_metal');
}

function buildFlutedColumn(g, cx, cz, y0, y1, P) {
  // Molded square plinth base
  g.box(cx - 5, y0, cz - 5, cx + 5, y0 + 4, cz + 5, P.pQuoin);
  g.box(cx - 4, y0 + 5, cz - 4, cx + 4, y0 + 8, cz + 4, P.quoinLight);
  g.box(cx - 4, y0 + 9, cz - 4, cx + 4, y0 + 10, cz + 4, P.bronzeAntique, 'forged_metal');

  // Tall fluted column shaft (octagonal with carved vertical flutes)
  for (let y = y0 + 11; y <= y1 - 10; y += 1) {
    g.box(cx - 3, y, cz - 3, cx + 3, y, cz + 3, P.pColumn);
    // Projecting ribs between recessed flutes on all 4 cardinal sides
    for (const s of [-1, 1]) {
      g.set(cx + s * 4, y, cz - 2, P.columnStone);
      g.set(cx + s * 4, y, cz + 2, P.columnStone);
      g.set(cx + s * 3, y, cz, P.columnFlute);
      g.set(cx - 2, y, cz + s * 4, P.columnStone);
      g.set(cx + 2, y, cz + s * 4, P.columnStone);
      g.set(cx, y, cz + s * 3, P.columnFlute);
    }
    // Mid-shaft bronze collar ring
    if (y === FLOOR2_Y - 1 || y === FLOOR2_Y) {
      g.box(cx - 4, y, cz - 4, cx + 4, y, cz + 4, P.bronzeAntique, 'forged_metal');
    }
  }

  // Carved capital: necking, echinus, and wide abacus
  g.box(cx - 4, y1 - 9, cz - 4, cx + 4, y1 - 8, cz + 4, P.bronzeBright, 'forged_metal');
  g.box(cx - 4, y1 - 7, cz - 4, cx + 4, y1 - 4, cz + 4, P.quoinLight);
  g.box(cx - 5, y1 - 3, cz - 5, cx + 5, y1, cz + 5, P.pQuoin);
}

function _s2w6BaseBuild(ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);
  const P = buildPalette();
  const { a, b, c, d, grade, plate } = facadePlan;

  const glassSpecs = [];
  const clothSpecs = [];

  // =========================================================================
  // 1. SOLID GROUNDED FOUNDATION PODIUM & GRAND STEPPED PORTICO BASE (y = 0..10)
  // =========================================================================
  // Main hall foundation podium (solid from y = 0 to grade = 10)
  g.box(a - 4, 0, c - 4, b + 4, grade - 4, d + 4, P.pFoundationAlt);
  g.box(a - 2, grade - 3, c - 2, b + 2, grade, d + 2, P.pFoundation);
  // Water-table stone cap molding around main body
  g.box(a - 3, grade - 1, c - 3, b + 3, grade, d + 3, P.pQuoin);
  // Subtle moss base weathering along lowest 3 voxel courses
  for (let x = a - 4; x <= b + 4; x += 5) {
    g.box(x, 0, c - 4, Math.min(b + 4, x + 2), 2, c - 3, P.mossPlinth);
    g.box(x, 0, d + 3, Math.min(b + 4, x + 2), 2, d + 4, P.mossPlinth);
  }
  for (let z = c - 4; z <= d + 4; z += 5) {
    g.box(a - 4, 0, z, a - 3, 2, Math.min(d + 4, z + 2), P.mossPlinth);
    g.box(b + 3, 0, z, b + 4, 2, Math.min(d + 4, z + 2), P.mossPlinth);
  }

  // Grand projecting portico podium (z = 132..168, x = 28..148, solid from y = 0..10)
  g.box(28, 0, d, 148, grade - 3, 168, P.pFoundationAlt);
  g.box(30, grade - 2, d, 146, grade, 167, P.pFoundation);
  // Portico paving slab with stone border
  g.box(32, grade, d, 144, grade, 166, P.pQuoin);
  for (let z = d + 2; z <= 164; z += 4) {
    for (let x = 36; x <= 140; x += 4) {
      const tile = ((x + z) >> 2) % 2 === 0 ? P.floorA : P.floorB;
      g.box(x, grade, z, Math.min(140, x + 3), grade, Math.min(164, z + 3), tile);
    }
  }
  // Crimson ceremonial runner up portico center
  g.box(MID_X - 10, grade, d, MID_X + 10, grade, 166, P.crimson);
  g.box(MID_X - 11, grade, d, MID_X - 11, grade, 166, P.bronzeBright);
  g.box(MID_X + 11, grade, d, MID_X + 11, grade, 166, P.bronzeBright);

  // Monumental 5-step front staircase (z = 168..182, x = 48..128, y = 0..10)
  for (let step = 0; step < 5; step += 1) {
    const sy = grade - step * 2;
    const sz0 = 168 + step * 3;
    const sz1 = sz0 + 2;
    g.box(48, 0, sz0, 128, sy, sz1, P.pFoundation);
    g.box(48, sy, sz0, 128, sy, sz1, P.quoinLight);
    // Crimson carpet strip down steps
    g.box(MID_X - 10, sy, sz0, MID_X + 10, sy, sz1, P.crimson);
  }
  // Flanking stepped stone cheek walls with bronze brazier lanterns
  for (const s of [-1, 1]) {
    const cx0 = s < 0 ? 40 : 129;
    const cx1 = s < 0 ? 47 : 136;
    g.box(cx0, 0, 167, cx1, grade + 4, 174, P.pFoundationAlt);
    g.box(cx0, 0, 175, cx1, grade + 2, 183, P.pQuoin);
    // Pedestal cap & glowing bronze brazier
    const bx = s < 0 ? 43 : 132;
    g.box(bx - 3, grade + 3, 176, bx + 3, grade + 5, 182, P.quoinLight);
    g.box(bx - 2, grade + 6, 177, bx + 2, grade + 8, 181, P.bronzeAntique, 'forged_metal');
    g.box(bx - 1, grade + 9, 178, bx + 1, grade + 12, 180, P.lanternGlow, 'emissive_lamp');
  }
  // Flanking portico stone balustrades (x = 30..40 and x = 136..146 at z = 165)
  for (const [bx0, bx1] of [
    [30, 44],
    [132, 146],
  ]) {
    g.box(bx0, grade + 1, 164, bx1, grade + 2, 167, P.pQuoin);
    for (let x = bx0 + 2; x <= bx1 - 2; x += 4) {
      g.box(x, grade + 3, 165, x + 1, grade + 10, 166, P.quoinLight);
    }
    g.box(bx0, grade + 11, 164, bx1, grade + 12, 167, P.pQuoin);
  }
  // Side portico balustrades (z = 134..165 at x = 31 and x = 144)
  for (const bx of [31, 144]) {
    g.box(bx, grade + 1, d + 2, bx + 2, grade + 2, 165, P.pQuoin);
    for (let z = d + 4; z <= 162; z += 4) {
      g.box(bx, grade + 3, z, bx + 2, grade + 10, z + 1, P.quoinLight);
    }
    g.box(bx, grade + 11, d + 2, bx + 2, grade + 12, 165, P.pQuoin);
  }

  // =========================================================================
  // 2. MAIN STRUCTURAL SHELL (TWO-STORY STONE WALLS, FLOORS & INTERIOR VOID)
  // =========================================================================
  // Exterior shell box
  g.box(a, grade, c, b, plate, d, P.pWallPrimary);
  // Carve hollow two-story interior chamber
  g.clearBox(a + WALL_T, grade + 1, c + WALL_T, b - WALL_T, plate - 1, d - WALL_T);

  // Ground floor checkerboard travertine paving (y = grade = 10)
  for (let z = c + WALL_T; z <= d - WALL_T; z += 6) {
    for (let x = a + WALL_T; x <= b - WALL_T; x += 6) {
      const tile = (((x - a) / 6 + (z - c) / 6) | 0) % 2 === 0 ? P.floorA : P.floorB;
      g.box(
        x,
        grade,
        z,
        Math.min(b - WALL_T, x + 5),
        grade,
        Math.min(d - WALL_T, z + 5),
        tile
      );
    }
  }
  // Ceremonial crimson-and-gold hall runner from south portal to north dais
  g.box(MID_X - 9, grade, 44, MID_X + 9, grade, d - WALL_T, P.crimson);
  g.box(MID_X - 10, grade, 44, MID_X - 10, grade, d - WALL_T, P.bronzeBright);
  g.box(MID_X + 10, grade, 44, MID_X + 10, grade, d - WALL_T, P.bronzeBright);

  // Second-floor diplomatic gallery slab (y = 67..70) with central overlook void
  g.box(a + WALL_T, FLOOR2_Y - 3, c + WALL_T, b - WALL_T, FLOOR2_Y, d - WALL_T, P.pTimberDark);
  g.box(a + WALL_T, FLOOR2_Y, c + WALL_T, b - WALL_T, FLOOR2_Y, d - WALL_T, P.pTimberMid);
  // Carve central double-height council chamber void
  g.clearBox(WELL_X0, FLOOR2_Y - 3, WELL_Z0, WELL_X1, FLOOR2_Y + 1, WELL_Z1);
  // Carve stairwell opening on east gallery
  g.clearBox(137, FLOOR2_Y - 3, 28, 155, FLOOR2_Y + 1, 74);

  // Second-floor molded gallery cornice & carved balustrade around the central void
  g.box(WELL_X0 - 2, FLOOR2_Y - 3, WELL_Z0 - 2, WELL_X1 + 2, FLOOR2_Y, WELL_Z0, P.pQuoin);
  g.box(WELL_X0 - 2, FLOOR2_Y - 3, WELL_Z1, WELL_X1 + 2, FLOOR2_Y, WELL_Z1 + 2, P.pQuoin);
  g.box(WELL_X0 - 2, FLOOR2_Y - 3, WELL_Z0, WELL_X0, FLOOR2_Y, WELL_Z1, P.pQuoin);
  g.box(WELL_X1, FLOOR2_Y - 3, WELL_Z0, WELL_X1 + 2, FLOOR2_Y, WELL_Z1, P.pQuoin);
  // Gallery railings (y = 71..84)
  for (let x = WELL_X0 - 1; x <= WELL_X1 + 1; x += 4) {
    g.box(x, FLOOR2_Y + 1, WELL_Z0 - 1, x + 1, FLOOR2_Y + 12, WELL_Z0, P.pTimberMid);
    g.box(x, FLOOR2_Y + 1, WELL_Z1, x + 1, FLOOR2_Y + 12, WELL_Z1 + 1, P.pTimberMid);
  }
  for (let z = WELL_Z0; z <= WELL_Z1; z += 4) {
    g.box(WELL_X0 - 1, FLOOR2_Y + 1, z, WELL_X0, FLOOR2_Y + 12, z + 1, P.pTimberMid);
    g.box(WELL_X1, FLOOR2_Y + 1, z, WELL_X1 + 1, FLOOR2_Y + 12, z + 1, P.pTimberMid);
  }
  // Top timber handrails
  g.box(WELL_X0 - 2, FLOOR2_Y + 13, WELL_Z0 - 2, WELL_X1 + 2, FLOOR2_Y + 14, WELL_Z0, P.pTimberDark);
  g.box(WELL_X0 - 2, FLOOR2_Y + 13, WELL_Z1, WELL_X1 + 2, FLOOR2_Y + 14, WELL_Z1 + 2, P.pTimberDark);
  g.box(WELL_X0 - 2, FLOOR2_Y + 13, WELL_Z0, WELL_X0, FLOOR2_Y + 14, WELL_Z1, P.pTimberDark);
  g.box(WELL_X1, FLOOR2_Y + 13, WELL_Z0, WELL_X1 + 2, FLOOR2_Y + 14, WELL_Z1, P.pTimberDark);

  // =========================================================================
  // 3. FOUR-SIDE ARCHITECTURAL RELIEF, PIERS, CORNICE & COUNCIL LANCETS
  // =========================================================================
  const front = wallFrame(g, 'front', d);
  const rear = wallFrame(g, 'rear', c);
  const left = wallFrame(g, 'left', a);
  const right = wallFrame(g, 'right', b);

  // Continuous lower rusticated plinth band (y = 10..24), mid-story belt course (y = 66..71),
  // and corbeled eaves cornice (y = 113..120) on all 4 facades
  for (const [frame, u0, u1] of [
    [front, a, b],
    [rear, a, b],
    [left, c, d],
    [right, c, d],
  ]) {
    stampRusticatedWallBand(frame, u0 + 1, u1 - 1, grade + 1, grade + 14, P);
    // Mid-story molded stringcourse with dentils
    frame(u0 - 1, 66, 0, u1 + 1, 67, 2, P.pQuoin);
    frame(u0 - 1, 68, 0, u1 + 1, 70, 4, P.quoinLight);
    for (let u = u0 + 2; u <= u1 - 2; u += 4) {
      frame(u, 65, 1, u + 1, 66, 3, P.wallShadow);
    }
    // Upper frieze and corbeled eaves cornice
    frame(u0 - 1, 113, 0, u1 + 1, 114, 2, P.pQuoin);
    for (let u = u0 + 2; u <= u1 - 2; u += 4) {
      frame(u, 115, 1, u + 1, 117, 3, P.quoinLight);
    }
    frame(u0 - 2, 118, 0, u1 + 2, 120, 5, P.pQuoin);
    // Corner quoins alternating deep/shallow for strong silhouette
    for (let y = grade + 2; y <= 112; y += 6) {
      const wide = ((y - grade) / 6) % 2 === 0 ? 5 : 3;
      frame(u0, y, 0, u0 + wide, Math.min(112, y + 4), 2, P.pQuoin);
      frame(u1 - wide, y, 0, u1, Math.min(112, y + 4), 2, P.pQuoin);
    }
  }

  // --- FRONT FACADE (South, z = d = 132) ---
  // Stepped masonry piers framing the main portal and flanking bays
  for (const px of [20, 42, 62, 114, 134, 156]) {
    steppedPier(front, { center: px, base: grade, spring: 65, half: 3, stone: P.pQuoin, trim: P.quoinLight });
    steppedPier(front, { center: px, base: 71, spring: 112, half: 3, stone: P.pQuoin, trim: P.quoinLight });
  }
  // Main South Portal (clear x = 66..109, y = 11..64 -> 2.75m x 3.375m)
  g.clearBox(66, grade + 1, d - WALL_T, 109, 64, d + 10);
  // Portal molded jambs & stepped arch surround
  front(63, grade, -5, 65, 65, 4, P.pQuoin);
  front(110, grade, -5, 112, 65, 4, P.pQuoin);
  front(62, 64, -4, 113, 68, 5, P.quoinLight);
  archRing(front, {
    center: MID_X,
    spring: 44,
    radius: 22,
    thickness: 4,
    depth: 5,
    stone: P.pQuoin,
    joint: P.wallShadow,
    key: P.bronzeBright,
  });
  // Keep portal rectangular clear height unobstructed up to y = 64
  g.clearBox(66, grade + 1, d - WALL_T, 109, 64, d + 10);
  // Carved timber double doors swung open inward into hall (x = 64..66 and 109..111, z = 110..126)
  for (const [dx0, dx1] of [
    [64, 65],
    [110, 111],
  ]) {
    g.box(dx0, grade + 1, 110, dx1, 62, 125, P.pTimberDark);
    for (const py of [20, 36, 52]) {
      g.box(dx0, py, 111, dx1, py + 1, 124, P.bronzeAntique, 'forged_metal');
    }
  }
  // Front ground flanking lancets (x = 31, 52, 124, 145)
  for (const ux of [31, 145]) {
    stampTallCouncilLancet(g, front, 'front', d, ux, 24, 34, 6, P, glassSpecs, false);
  }
  // Front upper diplomatic gallery lancets (x = 31, 52, 74, 102, 124, 145)
  for (const ux of [31, 52, 74, 102, 124, 145]) {
    stampTallCouncilLancet(g, front, 'front', d, ux, 76, 32, 6, P, glassSpecs, false);
  }
  // Center upper front bronze Morningstar crest medallion
  stampHeraldicShield(front, MID_X, 92, P);
  // Front wall sconces flanking main portal
  for (const ux of [52, 124]) {
    stampWallSconce(front, ux, 38, P);
    stampHeraldicShield(front, ux, 22, P);
  }

  // --- REAR FACADE (North, z = c = 16) ---
  // Projecting central rear apse / ceremonial niche (x = 64..112, projecting 6 voxels north)
  rear(64, grade, 0, 112, 114, 6, P.pWallPrimary);
  stampRusticatedWallBand(rear, 65, 111, grade + 1, grade + 14, P);
  rear(63, 66, 0, 113, 70, 8, P.quoinLight);
  rear(62, 113, 0, 114, 118, 8, P.pQuoin);
  // Stepped piers across rear facade
  for (const px of [20, 42, 64, 88, 112, 134, 156]) {
    const isApse = px >= 64 && px <= 112;
    if (!isApse) {
      steppedPier(rear, { center: px, base: grade, spring: 65, half: 3, stone: P.pQuoin, trim: P.quoinLight });
      steppedPier(rear, { center: px, base: 71, spring: 112, half: 3, stone: P.pQuoin, trim: P.quoinLight });
    }
  }
  // Apse corner piers projecting further
  for (const px of [65, 111]) {
    rear(px - 3, grade, 4, px + 3, 114, 9, P.pQuoin);
    rear(px - 4, grade, 4, px + 4, grade + 4, 10, P.quoinLight);
    rear(px - 4, 66, 4, px + 4, 70, 10, P.quoinLight);
    rear(px - 4, 110, 4, px + 4, 114, 10, P.quoinLight);
  }
  // Rear ground & upper tall council lancets
  for (const ux of [31, 53, 123, 145]) {
    stampTallCouncilLancet(g, rear, 'rear', c, ux, 24, 35, 6, P, glassSpecs, true);
    stampTallCouncilLancet(g, rear, 'rear', c, ux, 76, 33, 6, P, glassSpecs, true);
  }
  // Grand rear apse triplet lancets behind the Lord's dais (true 3D recessed pockets)
  const rearApse = wallFrame(g, 'rear', c - 6);
  for (const ux of [76, 88, 100]) {
    const h = ux === 88 ? 38 : 34;
    const hw = ux === 88 ? 5 : 4;
    // Lower apse deeply recessed lancet pocket (z = 10..12 cleared, backed at z = 13)
    g.clearBox(ux - hw + 1, 25, c - 6, ux + hw - 1, 23 + h, c - 3);
    rearApse(ux - hw + 1, 25, -4, ux + hw - 1, 23 + h, -4, P.glassTint);
    rearApse(ux - hw - 1, 23, 0, ux + hw + 1, 24, 3, P.quoinLight);
    rearApse(ux - hw, 24, -3, ux - hw, 23 + h, 2, P.pQuoin);
    rearApse(ux + hw, 24, -3, ux + hw, 23 + h, 2, P.pQuoin);
    rearApse(ux, 25, -2, ux, 23 + h, 0, P.quoinLight);
    for (let ty = 34; ty < 22 + h; ty += 10) {
      rearApse(ux - hw + 1, ty, -2, ux + hw - 1, ty, 0, P.iron, 'forged_metal');
    }
    archRing(rearApse, {
      center: ux,
      spring: 20 + h,
      radius: Math.max(5, hw + 1),
      thickness: 2,
      depth: 3,
      stone: P.pQuoin,
      joint: P.wallShadow,
      key: P.bronzeBright,
    });
    // Upper apse deeply recessed lancet pocket
    g.clearBox(ux - hw + 1, 77, c - 6, ux + hw - 1, 103, c - 3);
    rearApse(ux - hw + 1, 77, -4, ux + hw - 1, 103, -4, P.glassTint);
    rearApse(ux - hw - 1, 75, 0, ux + hw + 1, 76, 3, P.quoinLight);
    rearApse(ux - hw, 76, -3, ux - hw, 103, 2, P.pQuoin);
    rearApse(ux + hw, 76, -3, ux + hw, 103, 2, P.pQuoin);
    rearApse(ux, 77, -2, ux, 103, 0, P.quoinLight);
    for (let ty = 86; ty <= 96; ty += 10) {
      rearApse(ux - hw + 1, ty, -2, ux + hw - 1, ty, 0, P.iron, 'forged_metal');
    }
    glassSpecs.push({
      face: 'rear',
      plane: c - 6,
      u: ux + 0.5,
      v: 90,
      d: -2.0,
      size: [r3((hw * 2 - 2) * VOXEL_SIZE), r3(26 * VOXEL_SIZE)],
      tint: P.glassTint,
    });
  }
  // Rear sconces
  for (const ux of [42, 134]) {
    stampWallSconce(rear, ux, 42, P);
  }

  // --- RIGHT FACADE (East, x = b = 162) ---
  for (const pz of [22, 46, 74, 102, 126]) {
    steppedPier(right, { center: pz, base: grade, spring: 65, half: 3, stone: P.pQuoin, trim: P.quoinLight });
    steppedPier(right, { center: pz, base: 71, spring: 112, half: 3, stone: P.pQuoin, trim: P.quoinLight });
  }
  // Tall council lancets in all 4 east bays (1st & 2nd floor)
  for (const uz of [34, 60, 88, 114]) {
    stampTallCouncilLancet(g, right, 'right', b, uz, 24, 35, 6, P, glassSpecs, true);
    stampTallCouncilLancet(g, right, 'right', b, uz, 76, 33, 6, P, glassSpecs, true);
  }
  // Decorative east buttress shields & sconces
  for (const uz of [46, 74, 102]) {
    stampWallSconce(right, uz, 42, P);
    stampHeraldicShield(right, uz, 90, P);
  }

  // --- LEFT FACADE (West, x = a = 14) WITH MONUMENTAL STEPPED HEARTH CHIMNEY ---
  for (const pz of [22, 46, 102, 126]) {
    steppedPier(left, { center: pz, base: grade, spring: 65, half: 3, stone: P.pQuoin, trim: P.quoinLight });
    steppedPier(left, { center: pz, base: 71, spring: 112, half: 3, stone: P.pQuoin, trim: P.quoinLight });
  }
  // Tall council lancets flanking the west chimney breast (z = 34, 114)
  for (const uz of [34, 114]) {
    stampTallCouncilLancet(g, left, 'left', a, uz, 24, 35, 6, P, glassSpecs, true);
    stampTallCouncilLancet(g, left, 'left', a, uz, 76, 33, 6, P, glassSpecs, true);
  }
  // Flanking narrow lancets beside chimney breast (z = 56, 92)
  for (const uz of [55, 93]) {
    stampTallCouncilLancet(g, left, 'left', a, uz, 26, 32, 5, P, glassSpecs, false);
    stampTallCouncilLancet(g, left, 'left', a, uz, 78, 30, 5, P, glassSpecs, false);
  }
  for (const uz of [46, 102]) {
    stampWallSconce(left, uz, 42, P);
  }

  // Monumental exterior stepped stone chimney breast on West facade (z = 64..84, grounded from y = 0)
  g.box(4, 0, 63, a + 2, 26, 85, P.pFoundationAlt);
  g.box(5, 27, 64, a + 2, 68, 84, P.pWallSecondary);
  // Chimney breast stone banding & iron tie-straps
  for (let y = 14; y <= 116; y += 12) {
    g.box(4, y, 63, a + 1, y + 2, 85, P.pQuoin);
  }
  g.box(6, 69, 66, a + 2, 122, 82, P.pWallPrimary);
  // Chimney breast heraldic crest plaque on exterior
  stampHeraldicShield(left, MID_Z, 88, P);
  // Upper chimney stack rising clear above steep slate roof (y = 123..164)
  g.box(7, 123, 68, 17, 158, 80, P.pQuoin);
  for (let y = 128; y <= 154; y += 8) {
    g.box(6, y, 67, 18, y + 1, 81, P.quoinLight);
  }
  // Corbeled chimney crown & bronze rain-collar
  g.box(6, 159, 67, 18, 162, 81, P.pFoundation);
  g.box(7, 163, 68, 17, 164, 80, P.bronzeAntique, 'forged_metal');

  // =========================================================================
  // 4. GRAND TWO-STORY COLONNADE PORTICO, ENTABLATURE & BRONZE-CREST PEDIMENT
  // =========================================================================
  // Four monumental fluted columns at z = 160 (x = 36, 60, 116, 140)
  for (const cx of [36, 60, 116, 140]) {
    buildFlutedColumn(g, cx, 160, grade + 1, 112, P);
  }
  // Engaged portico side return columns at z = 146 (x = 36, 140)
  for (const cx of [36, 140]) {
    buildFlutedColumn(g, cx, 146, grade + 1, 112, P);
  }

  // Deep moulded stone entablature (y = 112..122, x = 28..148, z = 132..168)
  // Architrave
  g.box(30, 112, d, 146, 114, 166, P.pQuoin);
  // Frieze with bronze triglyph bosses
  g.box(31, 115, d, 145, 118, 165, P.pWallPrimary);
  for (let x = 34; x <= 142; x += 9) {
    g.box(x - 1, 115, 165, x + 1, 118, 167, P.bronzeAntique, 'forged_metal');
    g.box(x, 116, 166, x, 117, 167, P.bronzeBright, 'forged_metal');
  }
  for (let z = d + 4; z <= 162; z += 9) {
    g.box(29, 115, z - 1, 31, 118, z + 1, P.bronzeAntique, 'forged_metal');
    g.box(145, 115, z - 1, 147, 118, z + 1, P.bronzeAntique, 'forged_metal');
  }
  // Projecting dentil cornice
  g.box(28, 119, d, 148, 122, 168, P.quoinLight);
  for (let x = 30; x <= 146; x += 4) {
    g.box(x, 118, 166, x + 1, 119, 168, P.wallShadow);
  }
  // Coffered timber-and-stone portico ceiling soffit (y = 112..114)
  g.box(34, 113, d + 1, 142, 115, 164, P.pTimberDark);
  for (const bx of [48, 88, 128]) {
    for (const bz of [140, 152]) {
      g.box(bx - 6, 113, bz - 4, bx + 6, 113, bz + 4, P.pTimberMid);
    }
  }
  // Hanging portico bronze lantern centered in front of the main portal
  g.box(MID_X, 100, 148, MID_X, 113, 148, P.iron, 'forged_metal');
  g.box(MID_X - 2, 95, 146, MID_X + 2, 100, 150, P.bronzeAntique, 'forged_metal');
  g.box(MID_X - 1, 96, 147, MID_X + 1, 99, 149, P.lanternGlow, 'emissive_lamp');

  // Triangular Pediment with Sculpted Bronze Morningstar Crest (y = 122..148, z = 130..168)
  const pedHalfW = 58; // x = 30..146
  const pedRise = 24;
  for (let dy = 0; dy <= pedRise; dy += 1) {
    const span = Math.round(pedHalfW * (1 - dy / pedRise));
    const y = 123 + dy;
    // Recessed tympanum stone backing
    g.box(MID_X - span, y, 160, MID_X + span, y, 164, P.pWallSecondary);
    // Raking stone cornice edges projecting forward to z = 168
    g.box(MID_X - span - 2, y, 164, MID_X - span + 2, y + 1, 168, P.quoinLight);
    g.box(MID_X + span - 2, y, 164, MID_X + span + 2, y + 1, 168, P.quoinLight);
    // Gabled slate roof tying portico back into the main roof (z = 128..164)
    g.box(MID_X - span - 3, y + 1, 128, MID_X - span + 1, y + 2, 165, P.pRoofMain);
    g.box(MID_X + span - 1, y + 1, 128, MID_X + span + 3, y + 2, 165, P.pRoofMain);
    // Solid gable attic interior behind tympanum
    if (span > 2) {
      g.box(MID_X - span + 2, y, 130, MID_X + span - 2, y, 160, P.pWallPrimary);
    }
  }
  // Portico ridge beam in antique bronze
  g.box(MID_X - 2, 123 + pedRise + 1, 128, MID_X + 2, 123 + pedRise + 3, 167, P.bronzeAntique, 'forged_metal');

  // Sculpted Bronze Morningstar Sun-Crown Crest in pediment tympanum (centered at MID_X, y = 133, z = 165..167)
  g.box(MID_X - 9, 128, 164, MID_X + 9, 138, 165, P.crimsonDark);
  g.box(MID_X - 7, 129, 165, MID_X + 7, 137, 166, P.bronzeAntique, 'forged_metal');
  g.box(MID_X - 4, 130, 166, MID_X + 4, 136, 167, P.bronzeBright, 'forged_metal');
  // Sunburst rays radiating across tympanum
  for (const [dx, dy] of [
    [-14, 0],
    [-11, 4],
    [-11, -3],
    [14, 0],
    [11, 4],
    [11, -3],
    [0, 8],
    [-6, 7],
    [6, 7],
  ]) {
    g.box(MID_X + dx - 1, 133 + dy - 1, 165, MID_X + dx + 1, 133 + dy + 1, 166, P.bronzeBright, 'forged_metal');
  }
  // Crown finial & corner acroteria on pediment
  g.box(MID_X - 2, 148, 165, MID_X + 2, 155, 167, P.bronzeBright, 'forged_metal');
  g.box(MID_X - 1, 156, 165, MID_X + 1, 159, 167, P.bronzeBright, 'forged_metal');
  for (const ax of [30, 146]) {
    g.box(ax - 2, 123, 165, ax + 2, 129, 168, P.bronzeAntique, 'forged_metal');
  }

  // =========================================================================
  // 5. STEEP HIPPED SLATE ROOF & GLAZED COUNCIL CUPOLA (y = 120..173)
  // =========================================================================
  const roofOver = 6;
  const rx0 = a - roofOver;
  const rx1 = b + roofOver;
  const rz0 = c - roofOver;
  const rz1 = d + roofOver;
  const rcx = (rx0 + rx1) * 0.5;
  const rcz = (rz0 + rz1) * 0.5;
  const rHalfX = (rx1 - rx0) * 0.5;
  const rHalfZ = (rz1 - rz0) * 0.5;
  const roofRise = 30; // plate 120 -> roof peak 150

  for (let z = rz0; z <= rz1; z += 1) {
    for (let x = rx0; x <= rx1; x += 1) {
      const ux = Math.abs(x - rcx) / rHalfX;
      const uz = Math.abs(z - rcz) / rHalfZ;
      const t = Math.max(ux, uz);
      const h = plate + Math.round(roofRise * Math.max(0, 1 - t));
      const isSlateBand = Math.floor(h / 4) % 2 === 0;
      const roofCol = isSlateBand ? P.pRoofMain : P.pRoofAlt;
      const isHip = Math.abs(ux - uz) < 0.045 && t > 0.18;
      const isRidge = t < 0.06;
      const topCol = isHip || isRidge ? P.bronzeAntique : roofCol;
      const topMat = isHip || isRidge ? 'forged_metal' : 1;
      const lowY = Math.max(plate - 1, h - 3);
      if (lowY < h) g.box(x, lowY, z, x, h - 1, z, P.roofDark);
      g.set(x, h, z, typeof roofCol === 'function' ? roofCol(x, h, z) : roofCol);
      if (isHip || isRidge) {
        g.set(x, h + 1, z, topCol, topMat);
      }
    }
  }
  // Solid attic ceiling closure at eaves
  g.box(a, plate, c, b, plate + 2, d, P.pTimberDark);

  // Sculpted slate roof dormers on left, right, and rear slopes for rich upper silhouette
  // Rear central dormer
  g.box(MID_X - 9, 126, c + 4, MID_X + 9, 140, c + 18, P.pWallPrimary);
  g.box(MID_X - 5, 128, c + 3, MID_X + 5, 137, c + 5, P.glassTint);
  g.box(MID_X - 11, 140, c + 2, MID_X + 11, 142, c + 20, P.pRoofDark);
  g.box(MID_X - 7, 143, c + 3, MID_X + 7, 145, c + 20, P.pRoofMain);
  // East and West flank dormers (2 per side)
  for (const dz of [46, 102]) {
    // East slope dormer
    g.box(b - 16, 126, dz - 7, b - 2, 138, dz + 7, P.pWallPrimary);
    g.box(b - 3, 128, dz - 4, b - 1, 135, dz + 4, P.glassTint);
    g.box(b - 18, 138, dz - 9, b, 140, dz + 9, P.pRoofDark);
    g.box(b - 18, 141, dz - 5, b - 1, 143, dz + 5, P.pRoofMain);
    // West slope dormer
    g.box(a + 2, 126, dz - 7, a + 16, 138, dz + 7, P.pWallPrimary);
    g.box(a + 1, 128, dz - 4, a + 3, 135, dz + 4, P.glassTint);
    g.box(a, 138, dz - 9, a + 18, 140, dz + 9, P.pRoofDark);
    g.box(a + 1, 141, dz - 5, a + 18, 143, dz + 5, P.pRoofMain);
  }

  // Central Glazed Council Cupola (x = 72..104, z = 58..90, y = 144..173 -> 10.81m)
  const cupX0 = MID_X - 15;
  const cupX1 = MID_X + 15;
  const cupZ0 = MID_Z - 15;
  const cupZ1 = MID_Z + 15;
  // Molded stone drum base
  g.box(cupX0, 144, cupZ0, cupX1, 150, cupZ1, P.pQuoin);
  g.box(cupX0 - 1, 149, cupZ0 - 1, cupX1 + 1, 151, cupZ1 + 1, P.quoinLight);
  // Hollow lantern interior glowing warmly
  g.box(cupX0 + 2, 151, cupZ0 + 2, cupX1 - 2, 163, cupZ1 - 2, P.pQuoin);
  g.clearBox(cupX0 + 4, 151, cupZ0 + 4, cupX1 - 4, 162, cupZ1 - 4);
  // Open glazed arches on all 4 cupola faces
  g.clearBox(MID_X - 9, 152, cupZ0, MID_X + 9, 161, cupZ1);
  g.clearBox(cupX0, 152, MID_Z - 9, cupX1, 161, MID_Z + 9);
  // Corner cupola piers & vertical stone mullions
  for (const px of [cupX0 + 2, cupX1 - 2]) {
    for (const pz of [cupZ0 + 2, cupZ1 - 2]) {
      g.box(px - 2, 151, pz - 2, px + 2, 163, pz + 2, P.quoinLight);
    }
  }
  for (const mu of [-4, 4]) {
    g.box(MID_X + mu, 152, cupZ0 + 2, MID_X + mu, 161, cupZ0 + 3, P.bronzeAntique, 'forged_metal');
    g.box(MID_X + mu, 152, cupZ1 - 3, MID_X + mu, 161, cupZ1 - 2, P.bronzeAntique, 'forged_metal');
    g.box(cupX0 + 2, 152, MID_Z + mu, cupX0 + 3, 161, MID_Z + mu, P.bronzeAntique, 'forged_metal');
    g.box(cupX1 - 3, 152, MID_Z + mu, cupX1 - 2, 161, MID_Z + mu, P.bronzeAntique, 'forged_metal');
  }
  // Glowing cupola core lantern crystal
  g.box(MID_X - 3, 153, MID_Z - 3, MID_X + 3, 160, MID_Z + 3, P.lanternGlow, 'emissive_lamp');
  // Register 4 cupola glassPanes
  glassSpecs.push(
    { face: 'front', plane: cupZ1 - 2, u: MID_X + 0.5, v: 156.5, d: 0.2, size: [1.125, 0.625], tint: P.glassTint },
    { face: 'rear', plane: cupZ0 + 2, u: MID_X + 0.5, v: 156.5, d: 0.2, size: [1.125, 0.625], tint: P.glassTint },
    { face: 'left', plane: cupX0 + 2, u: MID_Z + 0.5, v: 156.5, d: 0.2, size: [1.125, 0.625], tint: P.glassTint },
    { face: 'right', plane: cupX1 - 2, u: MID_Z + 0.5, v: 156.5, d: 0.2, size: [1.125, 0.625], tint: P.glassTint }
  );
  // Cupola cornice & swept pyramidal slate dome with bronze finial spire (y = 163..173)
  g.box(cupX0 - 1, 163, cupZ0 - 1, cupX1 + 1, 164, cupZ1 + 1, P.bronzeAntique, 'forged_metal');
  for (let dy = 0; dy <= 6; dy += 1) {
    const r = Math.max(2, 15 - dy * 2);
    g.box(MID_X - r, 165 + dy, MID_Z - r, MID_X + r, 165 + dy, MID_Z + r, dy % 2 === 0 ? P.pRoofMain : P.pRoofAlt);
  }
  g.box(MID_X - 1, 171, MID_Z - 1, MID_X + 1, 173, MID_Z + 1, P.bronzeBright, 'forged_metal');
  g.box(MID_X, 174, MID_Z, MID_X, 176, MID_Z, P.bronzeBright, 'forged_metal');

  // =========================================================================
  // 6. WALKABLE TWO-STORY INTERIOR: COUNCIL HALL, SAND TABLE, DAIS, HEARTH & STAIRS
  // =========================================================================
  // Interior structural stone columns supporting 2nd-floor gallery
  for (const ix of [42, 134]) {
    for (const iz of [46, 78, 108]) {
      g.box(ix - 3, grade + 1, iz - 3, ix + 3, grade + 4, iz + 3, P.pQuoin);
      g.box(ix - 2, grade + 5, iz - 2, ix + 2, FLOOR2_Y - 4, iz + 2, P.pColumn);
      g.box(ix - 3, FLOOR2_Y - 5, iz - 3, ix + 3, FLOOR2_Y - 3, iz + 3, P.quoinLight);
    }
  }

  // North Raised Lord's Dais (x = 56..120, z = 24..44, y = 11..14)
  g.box(56, grade + 1, 24, 120, grade + 2, 44, P.pQuoin);
  g.box(58, grade + 3, 24, 118, grade + 4, 41, P.quoinLight);
  // Crimson carpet on dais
  g.box(64, grade + 4, 26, 112, grade + 4, 39, P.crimson);
  // Archon/Lord's high-backed carved throne chair centered on dais
  g.box(MID_X - 6, grade + 5, 26, MID_X + 6, grade + 10, 34, P.pTimberDark);
  g.box(MID_X - 5, grade + 11, 26, MID_X + 5, grade + 24, 28, P.pTimberDark);
  g.box(MID_X - 4, grade + 12, 28, MID_X + 4, grade + 21, 29, P.crimson);
  g.box(MID_X - 2, grade + 24, 26, MID_X + 2, grade + 26, 28, P.bronzeBright, 'forged_metal');
  // Flanking document lecterns on the dais
  for (const lx of [66, 110]) {
    g.box(lx - 3, grade + 5, 32, lx + 3, grade + 14, 36, P.pTimberMid);
    g.box(lx - 4, grade + 15, 31, lx + 4, grade + 16, 37, P.pTimberDark);
    g.box(lx - 3, grade + 17, 32, lx + 3, grade + 17, 36, P.parchment);
  }
  // Ceremonial north interior wall pilasters, tapestry panels & gilded Morningstar crest behind dais
  for (const px of [62, 76, 100, 114]) {
    g.box(px - 2, grade + 5, c + WALL_T, px + 2, 66, c + WALL_T + 2, P.quoinLight);
  }
  g.box(64, 34, c + WALL_T, 112, 36, c + WALL_T + 2, P.pQuoin);
  g.box(64, 56, c + WALL_T, 112, 58, c + WALL_T + 2, P.pQuoin);
  // Crimson ceremonial wall tapestry & sculpted bronze crest visible through the main portal
  g.box(80, 38, c + WALL_T, 96, 54, c + WALL_T + 2, P.crimson);
  g.box(83, 41, c + WALL_T + 2, 93, 51, c + WALL_T + 3, P.bronzeAntique, 'forged_metal');
  g.box(86, 44, c + WALL_T + 3, 90, 48, c + WALL_T + 4, P.bronzeBright, 'forged_metal');

  // Central Long Council Table with Frontier Territory Sand-Table Relief Map & Tax Ledgers
  // Table frame (x = 60..116, z = 58..92, y = 11..23)
  for (const tx of [62, 88, 114]) {
    for (const tz of [60, 90]) {
      g.box(tx - 2, grade + 1, tz - 2, tx + 2, grade + 11, tz + 2, P.pTimberDark);
    }
  }
  g.box(60, grade + 11, 58, 116, grade + 13, 92, P.pTimberDark);
  g.box(62, grade + 13, 60, 114, grade + 14, 90, P.bronzeAntique, 'forged_metal');
  // Recessed sand-table terrain basin (x = 65..111, z = 63..87)
  g.box(65, grade + 14, 63, 111, grade + 14, 87, P.mapSand);
  // Winding frontier river across sand table
  for (let rx = 66; rx <= 110; rx += 1) {
    const rz = 75 + Math.round(Math.sin((rx - 66) * 0.16) * 5);
    g.box(rx, grade + 14, rz - 1, rx, grade + 14, rz + 1, P.mapRiver);
  }
  // Miniature frontier hills and citadel keep markers on the sand table
  g.box(70, grade + 15, 65, 80, grade + 17, 71, P.mapHill);
  g.box(96, grade + 15, 78, 107, grade + 18, 85, P.mapHill);
  g.box(86, grade + 15, 73, 90, grade + 19, 77, P.quoinLight);
  g.box(88, grade + 20, 75, 88, grade + 22, 75, P.crimson);
  g.box(74, grade + 18, 67, 75, grade + 20, 68, P.bronzeBright, 'forged_metal');
  // Open tax ledgers & charter scrolls along table ends
  for (const lx of [63, 112]) {
    g.box(lx - 1, grade + 14, 66, lx + 1, grade + 15, 72, P.parchment);
    g.box(lx - 1, grade + 14, 78, lx + 1, grade + 15, 84, P.parchment);
  }
  // High-backed council chairs flanking the long table
  for (const cx of [68, 81, 95, 108]) {
    for (const [cz, backZ] of [
      [52, 50],
      [98, 100],
    ]) {
      g.box(cx - 3, grade + 1, cz - 2, cx + 3, grade + 7, cz + 2, P.pTimberMid);
      g.box(cx - 3, grade + 8, backZ, cx + 3, grade + 16, backZ + 1, P.pTimberDark);
      g.box(cx - 2, grade + 9, cz, cx + 2, grade + 14, cz, P.crimson);
    }
  }

  // West Interior Stone Council Hearth (x = 18..28, z = 64..84, y = 11..34)
  g.box(16, grade + 1, 63, 27, grade + 26, 85, P.pQuoin);
  // Carve firebox opening facing east into council hall
  g.clearBox(16, grade + 2, 68, 28, grade + 18, 80);
  // Carved mantelpiece shelf & bronze heraldic fireback
  g.box(18, grade + 19, 62, 29, grade + 22, 86, P.quoinLight);
  g.box(15, grade + 2, 69, 16, grade + 16, 79, P.iron, 'forged_metal');
  // Glowing hearth embers and iron grate
  g.box(17, grade + 2, 70, 22, grade + 4, 78, P.hearthEmber, 'emissive_lamp');
  g.box(18, grade + 5, 72, 21, grade + 7, 76, P.lanternGlow, 'emissive_lamp');
  g.box(22, grade + 2, 69, 23, grade + 5, 79, P.iron, 'forged_metal');
  // Connect firebox throat smoothly into the vertical hollow flue shaft
  g.clearBox(FLUE_SHAFT.x0, grade + 10, FLUE_SHAFT.z0, 18, FLUE_SHAFT.y0 + 4, FLUE_SHAFT.z1);

  // Carved East Ceremonial Staircase (x = 138..155, z = 26..118, FLOOR1_Y = 10 -> FLOOR2_Y = 70)
  // First flight: south-to-north rising from y = 11 to mid-landing y = 40 (z = 114 down to 76)
  for (let s = 0; s < 15; s += 1) {
    const sy = grade + 2 + s * 2;
    const sz = 114 - s * 2;
    g.box(139, grade + 1, sz - 1, 155, sy, sz, P.pQuoin);
    g.box(139, sy, sz - 1, 155, sy, sz, P.pTimberMid);
  }
  // Mid-landing (z = 66..84, y = 40)
  g.box(138, grade + 1, 66, 155, 40, 84, P.pQuoin);
  g.box(138, 40, 66, 155, 40, 84, P.pTimberMid);
  // Second flight: continuing north from y = 42 up to FLOOR2_Y = 70 (z = 64 down to 36)
  for (let s = 0; s < 15; s += 1) {
    const sy = 42 + s * 2;
    const sz = 64 - s * 2;
    g.box(139, 36, sz - 1, 155, sy, sz, P.pQuoin);
    g.box(139, sy, sz - 1, 155, sy, sz, P.pTimberMid);
  }
  // Staircase inner stone-and-timber balustrade along x = 138
  for (let z = 36; z <= 114; z += 4) {
    const approxY = z >= 84 ? grade + 2 + Math.round((114 - z)) : z >= 66 ? 40 : 42 + Math.round((64 - z));
    g.box(138, approxY + 1, z, 139, Math.min(FLOOR2_Y + 12, approxY + 11), z + 1, P.pTimberDark);
  }

  // Second-floor diplomatic gallery archive bookshelves & writing desks (west & north gallery)
  for (const bz of [34, 52, 96, 112]) {
    g.box(21, FLOOR2_Y + 1, bz - 5, 27, FLOOR2_Y + 26, bz + 5, P.pTimberDark);
    for (const sy of [FLOOR2_Y + 6, FLOOR2_Y + 13, FLOOR2_Y + 20]) {
      g.box(25, sy, bz - 4, 27, sy + 4, bz + 4, sy === FLOOR2_Y + 13 ? P.crimson : P.parchment);
    }
  }
  // Diplomatic writing desks on north gallery overlooking the hall
  for (const dx of [64, 112]) {
    g.box(dx - 7, FLOOR2_Y + 1, 30, dx + 7, FLOOR2_Y + 11, 38, P.pTimberMid);
    g.box(dx - 5, FLOOR2_Y + 12, 32, dx + 5, FLOOR2_Y + 12, 36, P.parchment);
  }

  // Exposed hammerbeam timber roof trusses & suspended wrought-iron council chandelier
  for (const tz of [46, 74, 104]) {
    g.box(a + WALL_T, plate - 6, tz - 1, b - WALL_T, plate - 2, tz + 1, P.pTimberDark);
    g.box(a + WALL_T, plate - 14, tz - 1, a + WALL_T + 10, plate - 7, tz + 1, P.pTimberMid);
    g.box(b - WALL_T - 10, plate - 14, tz - 1, b - WALL_T, plate - 7, tz + 1, P.pTimberMid);
  }
  // Grand central chandelier suspended above the sand table (MID_X, MID_Z, y = 74..114)
  g.box(MID_X, 82, MID_Z, MID_X, plate - 4, MID_Z, P.iron, 'forged_metal');
  g.box(MID_X - 10, 80, MID_Z - 10, MID_X + 10, 82, MID_Z + 10, P.iron, 'forged_metal');
  g.clearBox(MID_X - 8, 80, MID_Z - 8, MID_X + 8, 82, MID_Z + 8);
  for (const [cx, cz] of [
    [MID_X - 9, MID_Z - 9],
    [MID_X + 9, MID_Z - 9],
    [MID_X - 9, MID_Z + 9],
    [MID_X + 9, MID_Z + 9],
    [MID_X, MID_Z - 10],
    [MID_X, MID_Z + 10],
  ]) {
    g.box(cx - 1, 83, cz - 1, cx + 1, 87, cz + 1, P.lanternGlow, 'emissive_lamp');
  }

  // =========================================================================
  // 7. HANGING ROYAL MORNINGSTAR BANNERS (clothParts)
  // =========================================================================
  // Front portico flanking banners suspended from entablature
  for (const bx of [48, 128]) {
    g.box(bx - 4, 108, 161, bx + 4, 109, 165, P.bronzeAntique, 'forged_metal');
    clothSpecs.push({
      pos: [bx + 0.5, 92, 164.5],
      size: [0.68, 2.0],
      tint: P.crimson,
      pin: 'top',
      amplitude: 0.055,
    });
  }
  // Left & Right facade heraldic pennants
  left(46 - 4, 106, 2, 46 + 4, 107, 6, P.bronzeAntique, 'forged_metal');
  clothSpecs.push({
    pos: [a - 6.5, 92, 46.5],
    size: [0.62, 1.8],
    rotation: [0, Math.PI * 0.5, 0],
    tint: P.crimson,
    pin: 'top',
    amplitude: 0.055,
  });
  right(74 - 4, 106, 2, 74 + 4, 107, 6, P.bronzeAntique, 'forged_metal');
  clothSpecs.push({
    pos: [b + 6.5, 92, 74.5],
    size: [0.62, 1.8],
    rotation: [0, Math.PI * 0.5, 0],
    tint: P.bronzeBright,
    pin: 'top',
    amplitude: 0.055,
  });
  // Rear facade diplomatic standard banner
  rear(MID_X - 4, 106, 7, MID_X + 4, 107, 11, P.bronzeAntique, 'forged_metal');
  clothSpecs.push({
    pos: [MID_X + 0.5, 92, c - 10.5],
    size: [0.64, 1.85],
    tint: P.crimson,
    pin: 'top',
    amplitude: 0.055,
  });

  // =========================================================================
  // 8. FINAL SAFETY CLEARANCES (MAIN PORTAL & TRUE HOLLOW HEARTH FLUE)
  // =========================================================================
  g.clearBox(66, grade + 1, d - WALL_T, 109, 64, d + 10);
  g.clearBox(
    FLUE_SHAFT.x0,
    FLUE_SHAFT.y0,
    FLUE_SHAFT.z0,
    FLUE_SHAFT.x1,
    FLUE_SHAFT.y1,
    FLUE_SHAFT.z1
  );

  const { minVX, minVY, minVZ, maxVX, maxVZ } = measureOccupiedBounds(g);
  const cx = (minVX + maxVX + 1) * 0.5;
  const cz = (minVZ + maxVZ + 1) * 0.5;
  const local = (x, y, z) =>
    Object.freeze([
      +((x - cx) * VOXEL_SIZE).toFixed(4),
      +((y - minVY) * VOXEL_SIZE).toFixed(4),
      +((z - cz) * VOXEL_SIZE).toFixed(4),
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
        pane.rotation = Object.freeze([0, +(Math.PI * 0.5).toFixed(4), 0]);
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
        phase: +(idx * 0.83).toFixed(3),
      };
      if (cs.rotation) {
        part.rotation = Object.freeze(cs.rotation.map((v) => +v.toFixed(4)));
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

export default Object.freeze({
  entryId,
  facadePlan,
  interiorMeta,
  spec,
  build,
});

// [s2w6-upgrade] Pure-data Wave 6 interface upgrade (zero geometry rewrite)
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0,"z":6.3438},"yaw":0},"contactLocal":{"position":{"x":0,"y":0,"z":5.4438},"yaw":0},"exitLocal":{"position":{"x":0,"y":0,"z":6.3438},"yaw":3.1416}},{"id":"sock_primary_work_station","kind":"station","approachLocal":{"position":{"x":-1.0828,"y":0,"z":-0.0891},"yaw":3.1416},"contactLocal":{"position":{"x":-1.0828,"y":0,"z":-0.8391},"yaw":3.1416},"exitLocal":{"position":{"x":-1.0828,"y":0,"z":-0.0891},"yaw":6.2832}},{"id":"sock_service_counter","kind":"counter","approachLocal":{"position":{"x":1.0828,"y":0,"z":1.2534},"yaw":3.1416},"contactLocal":{"position":{"x":1.0828,"y":0,"z":0.5034},"yaw":3.1416},"exitLocal":{"position":{"x":1.0828,"y":0,"z":1.2534},"yaw":6.2832}},{"id":"sock_ledger_lectern_text","kind":"text","approachLocal":{"position":{"x":0.7734,"y":0.85,"z":-0.1391},"yaw":3.1416},"contactLocal":{"position":{"x":0.7734,"y":0.85,"z":-0.8391},"yaw":3.1416},"exitLocal":{"position":{"x":0.7734,"y":0.85,"z":-0.1391},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.4,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":3.1416}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0,5.4438]},{"id":"primary_work_station","kind":"station","socket":"sock_primary_work_station","at":[-1.0828,0,-0.8391],"domain":"scribing"},{"id":"service_counter","kind":"counter","socket":"sock_service_counter","at":[1.0828,0,0.5034]},{"id":"ledger_lectern_text","kind":"text","socket":"sock_ledger_lectern_text","at":[0.7734,0.85,-0.8391]},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.4,0]}]});
export const kineticParts = Object.freeze([]);
const _S2W6_FLOORS = Object.freeze([0]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[11.1126,11.8625,11.9876],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.1945,0,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_main_nave","floorId":0,"kind":"hall","x":-1.881,"z":0,"hx":2.0378,"hz":4.2513,"floorY":0,"ceiling":3.25},{"roomId":"f0_archive_alcove","floorId":0,"kind":"storage","x":2.0778,"z":0,"hx":1.841,"hz":4.2513,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_main_nave","to":"f0_archive_alcove","points":[[-0.8621,0,0],[1.1573,0,0]]}],"targets":[{"id":"target_f0_main_nave","kind":"room","at":[-1.881,0,0]},{"id":"target_f0_archive_alcove","kind":"room","at":[2.0778,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_main_nave"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_main_nave","floorId":0,"kind":"hall","x":-2.1945,"z":0,"hx":1.7243,"hz":4.2513,"floorY":0,"ceiling":3.25},{"roomId":"f0_archive_alcove","floorId":0,"kind":"storage","x":1.7643,"z":0,"hx":2.1546,"hz":4.2513,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_main_nave","to":"f0_archive_alcove","points":[[-1.3324,0,0],[0.687,0,0]]}],"targets":[{"id":"target_f0_main_nave","kind":"room","at":[-2.1945,0,0]},{"id":"target_f0_archive_alcove","kind":"room","at":[1.7643,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_main_nave"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};
export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = _s2w6BaseBuild(...args);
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
    const floors = Array.isArray(prevMeta.floors) && prevMeta.floors.length ? prevMeta.floors : _S2W6_FLOORS;
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors, roomKitStatus: 'enterable' });
    handle.roomKit = roomKit;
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
    if (!Array.isArray(handle.kineticParts)) handle.kineticParts = kineticParts;
  }
  return handle;
}
export const buildVisual = build;
