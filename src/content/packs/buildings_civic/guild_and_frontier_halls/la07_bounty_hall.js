/**
 * @file src/content/packs/buildings_civic/guild_and_frontier_halls/la07_bounty_hall.js
 * Skill 15 Mastercraft standalone building module for LA07 Guild and Frontier Halls:
 * `c6_guild_bounty_board_hall` (悬赏大厅 / Guild Bounty Hall).
 *
 * Frontier Morningstar oak-and-ashlar guild architecture:
 * - Grounded ashlar masonry base with stepped stone piers, voussoir portal arches,
 *   and forest-green shuttered leaded windows (`glassPanes`).
 * - Jettied 2nd-floor half-timbered oak-and-plaster facade with diagonal braces,
 *   proclamation balcony, and timber-balustraded quest-master mezzanine.
 * - Deep covered front bounty-board porch with grounded oak columns, cross-gable
 *   hood, hanging iron lanterns, and pinned parchment commission notice boards.
 * - Pitched slate-shingle gable roof with four timber dormers, louvered ridge vent
 *   cupola, warm crimson-and-gold guild banners (`clothParts`), and a west stone
 *   hearth with a true continuous hollow vertical chimney flue through the crown.
 */

import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c6_guild_bounty_board_hall';

const VOXEL_SIZE = 1 / 16; // 0.0625m
const DIM_X = 216;
const DIM_Y = 176;
const DIM_Z = 184;

export const facadePlan = Object.freeze({
  a: 18,
  b: 197,
  c: 20,
  d: 132,
  grade: 8,
  plate: 114,
});

const FLOOR1_Y = facadePlan.grade; // 8 -> 0.50m
const FLOOR2_Y = 68; // 4.25m (slab y = 66..68, clear ground height 9..65 = 3.5625m)
const PLATE_Y = facadePlan.plate; // 114 -> 7.125m

const r3 = (n) => Number(n.toFixed(3));

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([
    r3((FLOOR2_Y - 2 - FLOOR1_Y) * VOXEL_SIZE),
    r3((PLATE_Y - FLOOR2_Y) * VOXEL_SIZE),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'ground_bounty_main_hall',
      name: '一楼悬赏大厅',
      floor: 1,
      floorYMeters: r3(FLOOR1_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 25, x1: 190, y0: 9, y1: 65, z0: 56, z1: 125 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'ground_clerk_counter_zone',
      name: '一楼书记官核验柜台区',
      floor: 1,
      floorYMeters: r3(FLOOR1_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 122, x1: 190, y0: 9, y1: 65, z0: 26, z1: 55 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'front_bounty_board_porch',
      name: '南侧悬赏榜廊',
      floor: 1,
      floorYMeters: r3(FLOOR1_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 22, x1: 193, y0: 9, y1: 56, z0: 134, z1: 173 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'second_questmaster_mezzanine',
      name: '二楼悬赏官木栏夹层',
      floor: 2,
      floorYMeters: r3(FLOOR2_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 25, x1: 190, y0: 69, y1: 113, z0: 26, z1: 125 }),
      walkable: true,
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'stair_f1_to_f2_northwest',
      fromFloor: 1,
      toFloor: 2,
      boundsVoxels: Object.freeze({ x0: 36, x1: 54, y0: FLOOR1_Y, y1: FLOOR2_Y, z0: 36, z1: 98 }),
      direction: 'north',
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'main_south_portal',
      face: 'front',
      floor: 1,
      clearWidthMeters: r3(48 * VOXEL_SIZE),
      clearHeightMeters: r3(52 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 84, x1: 131, y0: 9, y1: 60, z0: 125, z1: 135 }),
    }),
    Object.freeze({
      id: 'rear_service_portal',
      face: 'rear',
      floor: 1,
      clearWidthMeters: r3(28 * VOXEL_SIZE),
      clearHeightMeters: r3(44 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 94, x1: 121, y0: 9, y1: 52, z0: 18, z1: 27 }),
    }),
    Object.freeze({
      id: 'second_balcony_door',
      face: 'front',
      floor: 2,
      clearWidthMeters: r3(20 * VOXEL_SIZE),
      clearHeightMeters: r3(36 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 98, x1: 117, y0: 69, y1: 104, z0: 125, z1: 136 }),
    }),
  ]),
  flueChannels: Object.freeze([
    Object.freeze({
      id: 'west_hearth_main_flue',
      hearthBoundsVoxels: Object.freeze({ x0: 18, x1: 34, y0: 9, y1: 34, z0: 68, z1: 86 }),
      shaftBoundsVoxels: Object.freeze({ x0: 13, x1: 18, y0: 18, y1: 163, z0: 74, z1: 80 }),
      hollow: true,
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '悬赏大厅',
  nameEn: 'Guild Bounty Hall',
  lore: '晨间总挤满接单小队的双层橡木石砌大厅，门廊立着贴满羊皮委托单的松木榜牌，柜台内书记官正核验魔兽讨伐印信。',
  category: 'complex',
  baseClass: 'ArchitecturalComplexBase',
  complexCategory: 'town',
  polityId: 'kingdom_morningstar',
  stories: 2,
  footprintW: 12.5625,
  footprintD: 10.8125,
  wallHeightM: 10.4375,
  doorClearWidthM: 3.0,
  doorClearHeightM: 3.25,
  roofStyle: 'gable_pitched',
  massingTopology: 'T_junction',
  signatureFeature: 'bounty_pavilion',
  voxelSizeMeters: VOXEL_SIZE,
  tags: Object.freeze(['buildings_civic', 'adventurer_guild', 'bounty_hall', 'domain_core', 'complex']),
});

function buildPalette() {
  const ashlarStones = [0x8a9099, 0x7c838d, 0x959aa3, 0x727882];
  const plasterTones = [0xded6c6, 0xd4cbb8, 0xe4ddd0];
  const shingleTones = [0x4b5663, 0x556270, 0x3f4954, 0x5d6a78];

  const ashlarCourse = (x, y, z) => {
    const course = Math.floor(y / 10);
    if (y % 10 === 0) return 0x4b515a;
    const block = Math.floor((x + z + (course % 2) * 9) / 18);
    return ashlarStones[((block * 3 + course * 5) % ashlarStones.length + ashlarStones.length) % ashlarStones.length];
  };

  const plasterWall = (x, y, z) => {
    const band = Math.floor((x + z) / 24) + Math.floor(y / 16);
    return plasterTones[((band % plasterTones.length) + plasterTones.length) % plasterTones.length];
  };

  const floorChecker = (x, y, z) => {
    const tx = Math.floor(x / 10);
    const tz = Math.floor(z / 10);
    return (tx + tz) % 2 === 0 ? 0xb89b78 : 0x8f7353;
  };

  const porchFlagstone = (x, y, z) => {
    const tx = Math.floor(x / 12);
    const tz = Math.floor(z / 12);
    return (tx + tz) % 2 === 0 ? 0x6d737d : 0x5c626c;
  };

  const slateShingle = (x, y, z) => {
    const row = Math.floor(z / 6);
    const col = Math.floor((x + (row % 2) * 5) / 12);
    return shingleTones[((col * 3 + row * 7) % shingleTones.length + shingleTones.length) % shingleTones.length];
  };

  return {
    foundationA: 0x565d66,
    foundationB: 0x434952,
    mossPlinth: 0x4f634b,
    mossDark: 0x3b4d38,
    threshold: 0x6d737d,
    quoinLight: 0x9ea3ac,
    quoinMid: 0x8a9099,
    quoinDark: 0x646b75,
    cornice: 0xb7b2a6,
    ashlarCourse,
    ashlarFine: paint('ashlar', 0x8a9099),
    plasterWall,
    plasterInt: 0xd8d0c0,
    plasterShadow: 0xc4b9a5,
    oakDark: 0x573d29,
    oakMid: 0x7d5333,
    oakLight: 0xa67c52,
    oakGrain: paint('timber', 0x6e4b2e),
    pineBoard: 0xc9a36a,
    parchment: 0xebe2d0,
    parchmentAged: 0xdccaa8,
    waxRed: 0xa82d26,
    inkDark: 0x342a22,
    floorChecker,
    porchFlagstone,
    oakFloor: (x, y, z) => (Math.floor(x / 8) % 2 === 0 ? 0x8f6743 : 0x7d5333),
    shutter: 0x3b5949,
    shutterTrim: 0x2a4034,
    roofMain: slateShingle,
    roofDark: 0x38414b,
    roofLight: 0x6c7a89,
    roofRidge: 0x8c7853,
    roofTile: paint('tile', 0x4b5663),
    iron: 0x2d323a,
    brass: 0xd4a44c,
    copper: 0x8c6244,
    crimson: 0x9c362b,
    bannerGold: 0xd4a44c,
    lanternGlow: 0xffc44d,
    hearthEmber: 0xe86b2a,
    foliageGreen: 0x4a7d44,
    foliageDark: 0x2f542b,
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

function stampWallLantern(g, x, y, z, P, dx = 0, dz = 1) {
  // Forged iron wall bracket and warm glowing lantern cage
  g.box(x - 1, y + 6, z - 1, x + 1, y + 8, z + 1, P.iron, 'forged_metal');
  for (let i = 1; i <= 5; i += 1) {
    g.box(x + dx * i, y + 7, z + dz * i, x + dx * i, y + 8, z + dz * i, P.iron, 'forged_metal');
  }
  const lx = x + dx * 5;
  const lz = z + dz * 5;
  g.box(lx, y + 5, lz, lx, y + 6, lz, P.iron, 'forged_metal');
  g.box(lx - 2, y + 4, lz - 2, lx + 2, y + 5, lz + 2, P.iron, 'forged_metal');
  g.box(lx - 1, y, lz - 1, lx + 1, y + 3, lz + 1, P.lanternGlow, 'emissive_lamp');
  g.box(lx - 2, y - 1, lz - 2, lx + 2, y, lz + 2, P.iron, 'forged_metal');
  for (const ox of [-2, 2]) {
    for (const oz of [-2, 2]) {
      g.box(lx + ox, y, lz + oz, lx + ox, y + 3, lz + oz, P.iron, 'forged_metal');
    }
  }
}

function stampDiagonalBrace(stamp, u0, v0, u1, v1, d0, d1, color) {
  const steps = Math.max(Math.abs(u1 - u0), Math.abs(v1 - v0));
  for (let i = 0; i <= steps; i += 1) {
    const t = steps === 0 ? 0 : i / steps;
    const u = Math.round(u0 + (u1 - u0) * t);
    const v = Math.round(v0 + (v1 - v0) * t);
    stamp(u - 1, v - 1, d0, u + 1, v + 1, d1, color);
  }
}

function carveArchedWindow(g, face, plane, stamp, P, opts, glassSpecs) {
  const { center, y0, height, halfW, hasShutters = true, hasBox = false } = opts;
  const side = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const clearUV = (u0, v0, d0, u1, v1, d1) => {
    const p0 = side ? [plane + sign * d0, v0, u0] : [u0, v0, plane + sign * d0];
    const p1 = side ? [plane + sign * d1, v1, u1] : [u1, v1, plane + sign * d1];
    g.clearBox(p0[0], p0[1], p0[2], p1[0], p1[1], p1[2]);
  };

  const yTop = y0 + height;
  // Clear window opening cleanly through the masonry wall
  clearUV(center - halfW, y0, -7, center + halfW, yTop, 2);

  // Projecting stone sill and under-sill corbels
  stamp(center - halfW - 3, y0 - 3, -4, center + halfW + 3, y0 - 1, 4, P.cornice);
  stamp(center - halfW - 2, y0 - 6, 0, center - halfW, y0 - 4, 3, P.quoinDark);
  stamp(center + halfW, y0 - 6, 0, center + halfW + 2, y0 - 4, 3, P.quoinDark);

  // Stone jambs
  stamp(center - halfW - 2, y0, -3, center - halfW - 1, yTop, 2, P.quoinLight);
  stamp(center + halfW + 1, y0, -3, center + halfW + 2, yTop, 2, P.quoinLight);

  // Voussoir stone arch ring crowning the opening
  archRing(stamp, {
    center,
    spring: yTop - 3,
    radius: halfW + 1,
    thickness: 3,
    depth: 5,
    stone: P.quoinLight,
    joint: P.quoinDark,
    key: P.cornice,
  });

  // Recessed timber mullions and transoms
  stamp(center, y0, -3, center, yTop + 1, -2, P.oakDark);
  stamp(center - halfW, y0 + Math.floor(height * 0.48), -3, center + halfW, y0 + Math.floor(height * 0.48) + 1, -2, P.oakDark);

  // Forest-green frontier shutters with dark trim and iron hinges
  if (hasShutters) {
    for (const s of [-1, 1]) {
      const su0 = s < 0 ? center - halfW - 7 : center + halfW + 3;
      const su1 = s < 0 ? center - halfW - 3 : center + halfW + 7;
      stamp(su0, y0, 1, su1, yTop - 2, 2, P.shutter);
      stamp(su0, y0, 2, su1, y0 + 1, 3, P.shutterTrim);
      stamp(su0, yTop - 3, 2, su1, yTop - 2, 3, P.shutterTrim);
      for (const hy of [y0 + 5, yTop - 7]) {
        stamp(su0, hy, 2, su1, hy, 3, P.iron, 'forged_metal');
      }
    }
  }

  if (hasBox) {
    stamp(center - halfW - 1, y0 - 5, 2, center + halfW + 1, y0 - 2, 5, P.oakMid);
    stamp(center - halfW, y0 - 2, 3, center + halfW, y0, 5, P.foliageGreen);
  }

  glassSpecs.push({
    face,
    plane,
    u: center + 0.5,
    v: y0 + height * 0.52,
    d: -3.5,
    size: [r3((halfW * 2 + 1) * VOXEL_SIZE), r3((height + 2) * VOXEL_SIZE)],
    tint: 0xe6bc6e,
  });
}

function carveTimberCasement(g, face, plane, stamp, P, opts, glassSpecs) {
  const { center, y0, height, halfW, dBase = 2, hasShutters = true, hasFlowers = true } = opts;
  const side = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const clearUV = (u0, v0, d0, u1, v1, d1) => {
    const p0 = side ? [plane + sign * d0, v0, u0] : [u0, v0, plane + sign * d0];
    const p1 = side ? [plane + sign * d1, v1, u1] : [u1, v1, plane + sign * d1];
    g.clearBox(p0[0], p0[1], p0[2], p1[0], p1[1], p1[2]);
  };

  const yTop = y0 + height;
  clearUV(center - halfW, y0, -7, center + halfW, yTop, dBase + 3);

  // Heavy oak casing around the 2nd-floor casement
  stamp(center - halfW - 2, y0 - 2, dBase - 2, center + halfW + 2, y0 - 1, dBase + 3, P.oakDark);
  stamp(center - halfW - 3, yTop + 1, dBase - 2, center + halfW + 3, yTop + 3, dBase + 4, P.oakDark);
  stamp(center - halfW - 2, y0, dBase - 2, center - halfW - 1, yTop, dBase + 2, P.oakDark);
  stamp(center + halfW + 1, y0, dBase - 2, center + halfW + 2, yTop, dBase + 2, P.oakDark);

  // Recessed mullion cross
  stamp(center, y0, dBase - 3, center, yTop, dBase - 2, P.oakMid);
  stamp(center - halfW, y0 + Math.floor(height * 0.5), dBase - 3, center + halfW, y0 + Math.floor(height * 0.5), dBase - 2, P.oakMid);

  if (hasShutters) {
    for (const s of [-1, 1]) {
      const su0 = s < 0 ? center - halfW - 6 : center + halfW + 3;
      const su1 = s < 0 ? center - halfW - 3 : center + halfW + 6;
      stamp(su0, y0, dBase + 1, su1, yTop, dBase + 2, P.shutter);
      stamp(su0, y0 + 4, dBase + 2, su1, y0 + 5, dBase + 3, P.iron, 'forged_metal');
      stamp(su0, yTop - 5, dBase + 2, su1, yTop - 4, dBase + 3, P.iron, 'forged_metal');
    }
  }

  if (hasFlowers) {
    stamp(center - halfW - 1, y0 - 5, dBase + 1, center + halfW + 1, y0 - 2, dBase + 4, P.oakMid);
    stamp(center - halfW, y0 - 2, dBase + 2, center + halfW, y0, dBase + 4, P.foliageGreen);
    stamp(center - halfW + 2, y0, dBase + 3, center - halfW + 3, y0 + 1, dBase + 4, P.crimson);
    stamp(center + halfW - 3, y0, dBase + 3, center + halfW - 2, y0 + 1, dBase + 4, P.bannerGold);
  }

  glassSpecs.push({
    face,
    plane,
    u: center + 0.5,
    v: y0 + height * 0.5,
    d: dBase - 3.5,
    size: [r3((halfW * 2 + 1) * VOXEL_SIZE), r3((height + 1) * VOXEL_SIZE)],
    tint: 0xe6bc6e,
  });
}

function stampBountyBoard(g, x0, x1, yBase, zCenter, P) {
  // Grounded twin oak posts with mini pitched shingle hood and pine pinboard
  g.box(x0, yBase, zCenter - 2, x0 + 3, yBase + 34, zCenter + 2, P.oakDark);
  g.box(x1 - 3, yBase, zCenter - 2, x1, yBase + 34, zCenter + 2, P.oakDark);
  // Base plinth shoes
  g.box(x0 - 1, yBase, zCenter - 3, x0 + 4, yBase + 4, zCenter + 3, P.quoinDark);
  g.box(x1 - 4, yBase, zCenter - 3, x1 + 1, yBase + 4, zCenter + 3, P.quoinDark);
  // Framed pine notice board
  g.box(x0 + 3, yBase + 10, zCenter - 1, x1 - 3, yBase + 30, zCenter + 1, P.pineBoard);
  g.box(x0 + 2, yBase + 9, zCenter - 2, x1 - 2, yBase + 11, zCenter + 2, P.oakMid);
  g.box(x0 + 2, yBase + 29, zCenter - 2, x1 - 2, yBase + 31, zCenter + 2, P.oakMid);

  // Pinned parchment commission notices in 3D relief on both faces
  const sheetStarts = [];
  for (let sx = x0 + 6; sx <= x1 - 12; sx += 9) {
    sheetStarts.push(sx);
  }
  for (const sx of sheetStarts) {
    for (const [sy, sh] of [
      [yBase + 21, 7],
      [yBase + 12, 7],
    ]) {
      const tone = (sx + sy) % 2 === 0 ? P.parchment : P.parchmentAged;
      g.box(sx, sy, zCenter + 2, sx + 6, sy + sh, zCenter + 2, tone);
      g.box(sx, sy, zCenter - 2, sx + 6, sy + sh, zCenter - 2, tone);
      // Red wax seal at top center and dark ink lines
      g.box(sx + 2, sy + sh - 1, zCenter + 3, sx + 3, sy + sh, zCenter + 3, P.waxRed);
      g.box(sx + 1, sy + 2, zCenter + 2, sx + 5, sy + 2, zCenter + 2, P.inkDark);
      g.box(sx + 1, sy + 4, zCenter + 2, sx + 4, sy + 4, zCenter + 2, P.inkDark);
    }
  }

  // Mini pitched shingle rain hood over the bounty board
  for (let i = 0; i <= 5; i += 1) {
    const hy = yBase + 32 + i;
    const hz = 5 - i;
    g.box(x0 - 2, hy, zCenter - hz, x1 + 2, hy + 1, zCenter + hz, P.roofDark);
  }
  g.box(x0 - 2, yBase + 38, zCenter, x1 + 2, yBase + 39, zCenter, P.roofRidge);
}

function stampHalfTimberPanel(stamp, u0, u1, v0, v1, dWall, P, postSpacing = 18) {
  // Jettied plaster wall with vertical oak posts, horizontal girts, and diagonal knee braces
  stamp(u0, v0, 0, u1, v1, dWall, P.plasterWall);
  // Bottom sill beam, mid girt, top wall plate
  stamp(u0, v0, dWall, u1, v0 + 2, dWall + 2, P.oakDark);
  const vMid = Math.floor((v0 + v1) * 0.5);
  stamp(u0, vMid - 1, dWall, u1, vMid + 1, dWall + 2, P.oakDark);
  stamp(u0, v1 - 2, dWall, u1, v1, dWall + 2, P.oakDark);

  // Corbel brackets under the jetty overhang
  for (let u = u0 + 4; u <= u1 - 4; u += 10) {
    stamp(u - 1, v0 - 4, 0, u + 1, v0 - 1, dWall + 1, P.oakMid);
    stamp(u - 1, v0 - 2, dWall + 1, u + 1, v0 - 1, dWall + 2, P.oakDark);
  }

  // Vertical posts and diagonal timber braces across bays
  const posts = [];
  for (let u = u0; u <= u1; u += postSpacing) {
    posts.push(u);
  }
  if (posts[posts.length - 1] < u1 - 6) posts.push(u1);
  for (const pu of posts) {
    stamp(Math.max(u0, pu - 1), v0, dWall, Math.min(u1, pu + 1), v1, dWall + 2, P.oakDark);
  }
  for (let i = 0; i < posts.length - 1; i += 1) {
    const a = posts[i];
    const b = posts[i + 1];
    if (b - a >= 12) {
      stampDiagonalBrace(stamp, a + 2, v0 + 3, a + 8, vMid - 2, dWall + 1, dWall + 2, P.oakMid);
      stampDiagonalBrace(stamp, b - 2, v0 + 3, b - 8, vMid - 2, dWall + 1, dWall + 2, P.oakMid);
    }
  }
}

function _s2w6BaseBuild(ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);
  const P = buildPalette();
  const { a, b, c, d, grade, plate } = facadePlan;
  const midX = 108;
  const midZ = Math.floor((c + d) * 0.5); // 76

  const front = wallFrame(g, 'front', d);
  const rear = wallFrame(g, 'rear', c);
  const left = wallFrame(g, 'left', a);
  const right = wallFrame(g, 'right', b);

  const glassSpecs = [];
  const clothSpecs = [];

  // =========================================================================
  // 1. GROUNDED STONE FOUNDATION & WALKABLE 2-STORY SHELL
  // =========================================================================
  // Main building solid stone plinth from y = 0 to grade (y = 8)
  g.box(a - 4, 0, c - 4, b + 4, 3, d + 4, P.foundationB);
  g.box(a - 2, 4, c - 2, b + 2, grade, d + 2, P.foundationA);
  // Subtle moss patches at grade corners
  for (const mx of [a - 3, a + 10, b - 12, b + 2]) {
    g.box(mx, 1, c - 4, mx + 5, 3, c - 3, P.mossPlinth);
    g.box(mx, 1, d + 3, mx + 5, 3, d + 4, P.mossPlinth);
  }
  for (const mz of [c + 8, c + 44, d - 16]) {
    g.box(a - 4, 1, mz, a - 3, 3, mz + 6, P.mossDark);
    g.box(b + 3, 1, mz, b + 4, 3, mz + 6, P.mossPlinth);
  }

  // Deep covered front porch solid grounded stone platform (z = 133..175, y = 0..8)
  const porchZ = 174;
  g.box(a + 2, 0, d + 1, b - 2, 3, porchZ + 2, P.foundationB);
  g.box(a + 4, 4, d + 1, b - 4, grade, porchZ, P.foundationA);
  g.box(a + 6, grade, d + 1, b - 6, grade, porchZ - 1, P.porchFlagstone);

  // Front stone entrance stairs descending cleanly from y = 8 to y = 0 (z = 175..182)
  for (let s = 0; s < 4; s += 1) {
    const sy = grade - s * 2;
    const sz0 = porchZ + 1 + s * 2;
    const sz1 = sz0 + 1;
    g.box(80 - s, 0, sz0, 135 + s, Math.max(1, sy), sz1, s === 0 ? P.threshold : P.foundationA);
  }
  // Flanking stone cheek walls for front entrance steps
  g.box(74, 0, porchZ - 1, 79, grade + 4, porchZ + 8, P.quoinDark);
  g.box(73, grade + 5, porchZ - 2, 80, grade + 6, porchZ + 9, P.cornice);
  g.box(136, 0, porchZ - 1, 141, grade + 4, porchZ + 8, P.quoinDark);
  g.box(135, grade + 5, porchZ - 2, 142, grade + 6, porchZ + 9, P.cornice);

  // Rear service stone steps descending cleanly to y = 0 (z = 11..19)
  for (let s = 0; s < 4; s += 1) {
    const sy = grade - s * 2;
    const sz = c - 2 - s * 2;
    g.box(90 - s, 0, sz - 1, 125 + s, Math.max(1, sy), sz, s === 0 ? P.threshold : P.foundationA);
  }

  // Ground-floor ashlar masonry outer shell (y = 9..65, wall thickness 6 voxels)
  g.box(a, grade + 1, c, b, FLOOR2_Y - 2, d, P.ashlarCourse);
  g.clearBox(a + 6, grade + 1, c + 6, b - 6, FLOOR2_Y - 3, d - 6);
  // Warm interior plaster wainscot lining & checkerboard hall floor
  g.box(a + 6, grade, c + 6, b - 6, grade, d - 6, P.floorChecker);

  // Ground-floor stone water-table & 2nd-floor belt cornice
  g.box(a - 2, grade + 1, c - 2, b + 2, grade + 4, d + 2, P.quoinDark);
  g.clearBox(a + 6, grade + 1, c + 6, b - 6, grade + 4, d - 6);
  g.box(a - 3, FLOOR2_Y - 3, c - 3, b + 3, FLOOR2_Y - 1, d + 3, P.cornice);
  g.clearBox(a + 6, FLOOR2_Y - 3, c + 6, b - 6, FLOOR2_Y - 1, d - 6);

  // Second-floor jettied oak-and-plaster shell (y = 68..113)
  g.box(a, FLOOR2_Y, c, b, plate, d, P.plasterInt);
  g.clearBox(a + 6, FLOOR2_Y + 1, c + 6, b - 6, plate, d - 6);

  // Second-floor timber deck slab (y = 66..68) with central double-height atrium & stairwell cutout
  g.box(a + 6, FLOOR2_Y - 2, c + 6, b - 6, FLOOR2_Y - 1, d - 6, P.oakDark);
  g.box(a + 6, FLOOR2_Y, c + 6, b - 6, FLOOR2_Y, d - 6, P.oakFloor);
  // Open central double-height atrium well overlooking main bounty hall (x = 74..142, z = 74..116)
  g.clearBox(74, FLOOR2_Y - 2, 74, 142, FLOOR2_Y + 1, 116);
  // Timber-balustraded quest-master mezzanine railing around the atrium well
  for (let x = 73; x <= 143; x += 6) {
    g.box(x, FLOOR2_Y + 1, 73, x + 1, FLOOR2_Y + 12, 74, P.oakMid);
    g.box(x, FLOOR2_Y + 1, 116, x + 1, FLOOR2_Y + 12, 117, P.oakMid);
  }
  for (let z = 73; z <= 117; z += 6) {
    g.box(73, FLOOR2_Y + 1, z, 74, FLOOR2_Y + 12, z + 1, P.oakMid);
    g.box(142, FLOOR2_Y + 1, z, 143, FLOOR2_Y + 12, z + 1, P.oakMid);
  }
  g.box(72, FLOOR2_Y + 13, 72, 144, FLOOR2_Y + 14, 75, P.oakDark);
  g.box(72, FLOOR2_Y + 13, 115, 144, FLOOR2_Y + 14, 118, P.oakDark);
  g.box(72, FLOOR2_Y + 13, 72, 75, FLOOR2_Y + 14, 118, P.oakDark);
  g.box(141, FLOOR2_Y + 13, 72, 144, FLOOR2_Y + 14, 118, P.oakDark);
  for (const [nx, nz] of [
    [73, 73],
    [143, 73],
    [73, 117],
    [143, 117],
  ]) {
    g.box(nx - 2, FLOOR2_Y + 1, nz - 2, nx + 2, FLOOR2_Y + 16, nz + 2, P.oakDark);
    g.box(nx - 1, FLOOR2_Y + 17, nz - 1, nx + 1, FLOOR2_Y + 18, nz + 1, P.brass, 'forged_metal');
  }

  // Exposed ceiling joists under Floor 2 mezzanine
  for (let x = a + 12; x <= b - 12; x += 18) {
    g.box(x, FLOOR2_Y - 5, c + 6, x + 3, FLOOR2_Y - 3, 73, P.oakDark);
    if (x < 72 || x > 144) {
      g.box(x, FLOOR2_Y - 5, 74, x + 3, FLOOR2_Y - 3, d - 6, P.oakDark);
    }
  }
  // Heavy interior timber support columns seated at atrium corners (ground floor)
  for (const [cx, cz] of [
    [72, 72],
    [144, 72],
    [72, 118],
    [144, 118],
  ]) {
    g.box(cx - 3, grade + 1, cz - 3, cx + 3, grade + 7, cz + 3, P.quoinDark);
    g.box(cx - 2, grade + 8, cz - 2, cx + 2, FLOOR2_Y - 2, cz + 2, P.oakDark);
    g.box(cx - 3, FLOOR2_Y - 6, cz - 3, cx + 3, FLOOR2_Y - 3, cz + 3, P.oakMid);
  }

  // =========================================================================
  // 2. WALKABLE INTERIOR: STAIRCASE, CLERK COUNTER & QUEST-MASTER MEZZANINE
  // =========================================================================
  // Stairwell cutout in Floor 2 slab (x = 36..54, z = 36..102)
  g.clearBox(36, FLOOR2_Y - 2, 36, 54, FLOOR2_Y + 1, 102);

  // Carved oak staircase rising from z = 98 (y = 9) north to z = 38 (y = 68)
  for (let step = 0; step < 30; step += 1) {
    const sy = FLOOR1_Y + 1 + step * 2;
    const sz = 98 - step * 2;
    g.box(37, Math.max(FLOOR1_Y + 1, sy - 3), sz - 1, 53, sy, sz + 1, P.oakMid);
    g.box(36, sy - 2, sz - 1, 37, sy + 2, sz + 1, P.oakDark);
    g.box(53, sy - 2, sz - 1, 54, sy + 2, sz + 1, P.oakDark);
    if (step % 3 === 0) {
      g.box(53, sy + 1, sz, 54, sy + 12, sz + 1, P.oakLight);
    }
    g.box(53, sy + 12, sz - 1, 54, sy + 14, sz + 1, P.oakDark);
  }
  // Staircase landing guard rail on Floor 2
  g.box(35, FLOOR2_Y + 1, 35, 36, FLOOR2_Y + 14, 103, P.oakDark);
  g.box(54, FLOOR2_Y + 1, 35, 55, FLOOR2_Y + 14, 103, P.oakDark);
  g.box(35, FLOOR2_Y + 13, 102, 55, FLOOR2_Y + 14, 103, P.oakDark);

  // Ground-floor Clerk Verification Counter Zone (North-East, x = 128..184, z = 44..54)
  g.box(128, grade + 1, 46, 184, grade + 15, 54, P.oakMid);
  g.box(127, grade + 16, 45, 185, grade + 17, 55, P.oakDark);
  // Decorative front recessed panels on clerk counter
  for (let px = 132; px <= 176; px += 12) {
    g.box(px, grade + 3, 55, px + 8, grade + 13, 55, P.oakLight);
  }
  // Open parchment ledger & brass verification balance on counter top
  g.box(142, grade + 18, 48, 150, grade + 18, 52, P.parchment);
  g.box(164, grade + 18, 49, 165, grade + 25, 50, P.brass, 'forged_metal');
  g.box(160, grade + 24, 49, 169, grade + 24, 50, P.brass, 'forged_metal');
  // Iron-bound strongbox & archive shelves tucked cleanly against North-East rear wall
  g.box(174, grade + 1, 28, 186, grade + 10, 35, P.oakDark);
  g.box(174, grade + 5, 28, 186, grade + 6, 36, P.iron, 'forged_metal');
  g.box(179, grade + 6, 36, 181, grade + 8, 36, P.brass, 'forged_metal');

  // Second-floor Quest-Master Briefing Table (North-East gallery, x = 130..164, z = 40..54)
  g.box(132, FLOOR2_Y + 1, 42, 136, FLOOR2_Y + 11, 52, P.oakDark);
  g.box(158, FLOOR2_Y + 1, 42, 162, FLOOR2_Y + 11, 52, P.oakDark);
  g.box(130, FLOOR2_Y + 12, 40, 164, FLOOR2_Y + 13, 54, P.oakMid);
  g.box(136, FLOOR2_Y + 14, 43, 158, FLOOR2_Y + 14, 51, P.parchmentAged);

  // =========================================================================
  // 3. FOUR-SIDE TRUE 3D ARCHITECTURAL RELIEF (FRONT, REAR, LEFT, RIGHT)
  // =========================================================================

  // --- FRONT FACADE (+Z, d = 132) ---
  // Half-timbered 2nd-floor jettied facade across full front width
  stampHalfTimberPanel(front, a, b, FLOOR2_Y, plate - 2, 2, P, 18);
  // Projecting stone piers on ground floor flanking portal and outer bays
  for (const px of [a + 4, 56, 80, 135, 159, b - 4]) {
    g.box(px - 4, 0, d - 2, px + 4, grade, d + 4, P.foundationA);
    steppedPier(front, { center: px, base: grade, spring: FLOOR2_Y - 4, half: 3, stone: P.quoinLight, trim: P.cornice });
  }
  // Clear main south portal (x = 84..131, y = 9..60 -> 3.00m x 3.25m)
  g.clearBox(84, FLOOR1_Y + 1, d - 7, 131, 60, d + 4);
  g.box(83, grade, d - 6, 132, grade, d + 2, P.threshold);
  // Heavy dressed-stone portal jambs, lintel beam, and projecting central keystone above y = 60
  front(82, FLOOR1_Y + 1, -4, 83, 60, 3, P.quoinLight);
  front(132, FLOOR1_Y + 1, -4, 133, 60, 3, P.quoinLight);
  front(81, 61, -4, 134, 64, 4, P.quoinLight);
  front(80, 64, -3, 135, 65, 5, P.cornice);
  front(midX - 4, 61, 1, midX + 4, 66, 6, P.cornice);
  // Flanking ground-floor arched windows on front wall inside porch
  for (const wx of [39, 177]) {
    carveArchedWindow(g, 'front', d, front, P, {
      center: wx,
      y0: 20,
      height: 28,
      halfW: 7,
      hasShutters: true,
      hasBox: false,
    }, glassSpecs);
  }
  // Second-floor front proclamation balcony door + flanking casement windows
  g.clearBox(98, FLOOR2_Y + 1, d - 7, 117, 104, d + 6);
  front(96, FLOOR2_Y, 0, 97, 105, 4, P.oakDark);
  front(118, FLOOR2_Y, 0, 119, 105, 4, P.oakDark);
  front(95, 105, 0, 120, 108, 5, P.oakDark);
  for (const wx of [44, 72, 144, 172]) {
    carveTimberCasement(g, 'front', d, front, P, {
      center: wx,
      y0: 76,
      height: 24,
      halfW: 6,
      dBase: 2,
      hasShutters: true,
      hasFlowers: true,
    }, glassSpecs);
  }

  // --- DEEP COVERED BOUNTY-BOARD PORCH (z = 133..175) ---
  // Six heavy oak porch columns seated solidly on stone pedestals down to y = 0
  const porchColX = [24, 54, 78, 138, 162, 191];
  for (const px of porchColX) {
    g.box(px - 4, 0, porchZ - 4, px + 4, grade + 8, porchZ + 4, P.quoinDark);
    g.box(px - 5, grade + 8, porchZ - 5, px + 5, grade + 9, porchZ + 5, P.cornice);
    g.box(px - 3, grade + 10, porchZ - 3, px + 3, 52, porchZ + 3, P.oakDark);
    // Carved oak knee braces up to porch beam
    for (let k = 0; k < 7; k += 1) {
      g.box(px - 3 - k, 44 + k, porchZ - 1, px - 2 - k, 46 + k, porchZ + 1, P.oakMid);
      g.box(px + 2 + k, 44 + k, porchZ - 1, px + 3 + k, 46 + k, porchZ + 1, P.oakMid);
    }
  }
  // Porch perimeter lintel beam and low oak balustrade on left/right wings (open center approach!)
  g.box(20, 50, porchZ - 3, 195, 55, porchZ + 3, P.oakDark);
  g.box(20, 52, d + 1, 26, 55, porchZ, P.oakDark);
  g.box(189, 52, d + 1, 195, 55, porchZ, P.oakDark);
  for (const [bx0, bx1] of [
    [28, 74],
    [142, 187],
  ]) {
    g.box(bx0, grade + 1, porchZ - 2, bx1, grade + 4, porchZ + 2, P.quoinDark);
    g.box(bx0, grade + 14, porchZ - 2, bx1, grade + 16, porchZ + 2, P.oakDark);
    for (let rx = bx0 + 3; rx <= bx1 - 3; rx += 5) {
      g.box(rx, grade + 5, porchZ - 1, rx + 1, grade + 13, porchZ + 1, P.oakMid);
    }
  }
  // Left & Right porch Bounty Notice Boards (clear of central walkway x = 78..138!)
  stampBountyBoard(g, 32, 70, grade + 1, 158, P);
  stampBountyBoard(g, 146, 184, grade + 1, 158, P);

  // Side lean-to porch slate roofs (x = 16..76 and x = 140..199, z = 133..179)
  for (let z = d + 1; z <= porchZ + 5; z += 1) {
    const t = (z - (d + 1)) / (porchZ + 5 - (d + 1));
    const yRoof = Math.round(67 - t * 14);
    g.box(16, yRoof - 2, z, 77, yRoof - 1, z, P.roofDark);
    g.box(16, yRoof, z, 77, yRoof, z, P.roofMain);
    g.box(139, yRoof - 2, z, 199, yRoof - 1, z, P.roofDark);
    g.box(139, yRoof, z, 199, yRoof, z, P.roofMain);
  }
  // Central projecting T-junction cross-gable over the main bounty porch (x = 74..142, z = 133..180)
  const pgSpan = 35;
  const pgBaseY = 55;
  const pgPeakY = 82;
  for (let x = midX - pgSpan; x <= midX + pgSpan; x += 1) {
    const dist = Math.abs(x - midX) / pgSpan;
    const yTop = pgBaseY + Math.round((pgPeakY - pgBaseY) * (1 - dist));
    g.box(x, yTop - 2, d + 1, x, yTop - 1, porchZ + 6, P.roofDark);
    g.box(x, yTop, d + 1, x, yTop, porchZ + 6, P.roofMain);
    // Timber bargeboard & pediment infill at front porch gable (z = porchZ - 1..porchZ + 3)
    if (yTop > pgBaseY + 1) {
      g.box(x, pgBaseY, porchZ - 1, x, yTop - 2, porchZ + 2, P.plasterWall);
    }
    g.box(x, yTop - 1, porchZ + 2, x, yTop + 1, porchZ + 5, P.oakDark);
  }
  g.box(midX - 1, pgPeakY + 1, d + 1, midX + 1, pgPeakY + 3, porchZ + 6, P.roofRidge);
  // Guild crest medallion & timber king-post in porch pediment
  g.box(midX - 1, pgBaseY, porchZ + 2, midX + 1, pgPeakY - 2, porchZ + 4, P.oakDark);
  g.box(midX - 6, pgBaseY + 7, porchZ + 2, midX + 6, pgBaseY + 17, porchZ + 4, P.crimson);
  g.box(midX - 4, pgBaseY + 9, porchZ + 4, midX + 4, pgBaseY + 15, porchZ + 5, P.brass, 'forged_metal');
  g.box(midX - 2, pgBaseY + 11, porchZ + 5, midX + 2, pgBaseY + 13, porchZ + 5, P.iron, 'forged_metal');
  // Hanging porch lanterns flanking the main approach
  stampWallLantern(g, 78, 36, porchZ + 2, P, 0, 1);
  stampWallLantern(g, 138, 36, porchZ + 2, P, 0, 1);

  // --- REAR FACADE (-Z, c = 20) ---
  stampHalfTimberPanel(rear, a, b, FLOOR2_Y, plate - 2, 2, P, 18);
  for (const px of [a + 4, 54, 88, 128, 162, b - 4]) {
    g.box(px - 4, 0, c - 4, px + 4, grade, c + 2, P.foundationA);
    steppedPier(rear, { center: px, base: grade, spring: FLOOR2_Y - 4, half: 3, stone: P.quoinLight, trim: P.cornice });
  }
  // Rear service portal (x = 94..121, y = 9..52)
  g.clearBox(94, FLOOR1_Y + 1, c - 4, 121, 52, c + 7);
  g.box(93, grade, c - 2, 122, grade, c + 6, P.threshold);
  archRing(rear, {
    center: midX,
    spring: 38,
    radius: 14,
    thickness: 3,
    depth: 5,
    stone: P.quoinLight,
    joint: P.quoinDark,
    key: P.cornice,
  });
  // Timber rain canopy over rear portal
  for (let i = 0; i <= 5; i += 1) {
    rear(88, 56 + i, 1, 128, 57 + i, 9 - i, P.roofDark);
  }
  stampWallLantern(g, 88, 36, c - 2, P, 0, -1);
  stampWallLantern(g, 128, 36, c - 2, P, 0, -1);

  for (const wx of [38, 71, 145, 178]) {
    carveArchedWindow(g, 'rear', c, rear, P, {
      center: wx,
      y0: 20,
      height: 28,
      halfW: 7,
      hasShutters: true,
      hasBox: true,
    }, glassSpecs);
    carveTimberCasement(g, 'rear', c, rear, P, {
      center: wx,
      y0: 76,
      height: 24,
      halfW: 6,
      dBase: 2,
      hasShutters: true,
      hasFlowers: true,
    }, glassSpecs);
  }
  carveTimberCasement(g, 'rear', c, rear, P, {
    center: midX,
    y0: 76,
    height: 24,
    halfW: 7,
    dBase: 2,
    hasShutters: true,
    hasFlowers: false,
  }, glassSpecs);

  // --- LEFT FACADE (-X, a = 18) ---
  stampHalfTimberPanel(left, c, d, FLOOR2_Y, plate - 2, 2, P, 18);
  for (const pz of [c + 4, 58, 96, d - 4]) {
    g.box(a - 4, 0, pz - 4, a + 2, grade, pz + 4, P.foundationA);
    steppedPier(left, { center: pz, base: grade, spring: FLOOR2_Y - 4, half: 3, stone: P.quoinLight, trim: P.cornice });
  }
  for (const wz of [40, 114]) {
    carveArchedWindow(g, 'left', a, left, P, {
      center: wz,
      y0: 20,
      height: 28,
      halfW: 7,
      hasShutters: true,
      hasBox: true,
    }, glassSpecs);
    carveTimberCasement(g, 'left', a, left, P, {
      center: wz,
      y0: 76,
      height: 24,
      halfW: 6,
      dBase: 2,
      hasShutters: true,
      hasFlowers: true,
    }, glassSpecs);
  }

  // --- RIGHT FACADE (+X, b = 197) ---
  stampHalfTimberPanel(right, c, d, FLOOR2_Y, plate - 2, 2, P, 18);
  for (const pz of [c + 4, 50, 76, 102, d - 4]) {
    g.box(b - 2, 0, pz - 4, b + 4, grade, pz + 4, P.foundationA);
    steppedPier(right, { center: pz, base: grade, spring: FLOOR2_Y - 4, half: 3, stone: P.quoinLight, trim: P.cornice });
  }
  for (const wz of [36, 63, 89, 116]) {
    carveArchedWindow(g, 'right', b, right, P, {
      center: wz,
      y0: 20,
      height: 28,
      halfW: 6,
      hasShutters: true,
      hasBox: wz === 63 || wz === 89,
    }, glassSpecs);
    carveTimberCasement(g, 'right', b, right, P, {
      center: wz,
      y0: 76,
      height: 24,
      halfW: 6,
      dBase: 2,
      hasShutters: true,
      hasFlowers: true,
    }, glassSpecs);
  }
  stampWallLantern(g, b + 2, 36, 76, P, 1, 0);

  // =========================================================================
  // 4. PITCHED SLATE/SHINGLE GABLE ROOF, TIMBER DORMERS & RIDGE VENT CUPOLA
  // =========================================================================
  const eaveOverX = 10;
  const eaveOverZ = 8;
  const roofMaxY = 150;
  const roofRise = roofMaxY - plate; // 36 voxels
  const halfDepth = midZ - (c - eaveOverZ); // 76 - 12 = 64

  // Main East-West pitched slate-shingle roof
  for (let z = c - eaveOverZ; z <= d + eaveOverZ; z += 1) {
    const dist = Math.abs(z - midZ) / halfDepth;
    const yTop = plate + Math.round(roofRise * Math.max(0, 1 - dist));
    g.box(a - eaveOverX, yTop - 2, z, b + eaveOverX, yTop - 1, z, P.roofDark);
    g.box(a - eaveOverX, yTop, z, b + eaveOverX, yTop, z, P.roofMain);
    // Standing timber-and-slate weather ribs every 28 voxels along X
    for (let x = a - 4; x <= b + 4; x += 28) {
      g.box(x, yTop + 1, z, x + 1, yTop + 1, z, P.roofLight);
    }
  }
  // Main timber ridge beam & decorative ridge tiles
  g.box(a - eaveOverX, roofMaxY + 1, midZ - 1, b + eaveOverX, roofMaxY + 3, midZ + 1, P.roofRidge);
  for (let x = a; x <= b; x += 12) {
    g.box(x, roofMaxY + 4, midZ, x + 1, roofMaxY + 5, midZ, P.brass, 'forged_metal');
  }

  // West & East Half-Timbered Gable Walls (x = a-2..a+3 and x = b-3..b+2) with Attic Lancet Windows
  for (const [gx0, gx1, gFace, gPlane] of [
    [a - 2, a + 3, 'left', a],
    [b - 3, b + 2, 'right', b],
  ]) {
    const gStamp = wallFrame(g, gFace, gPlane);
    for (let z = c; z <= d; z += 1) {
      const dist = Math.abs(z - midZ) / halfDepth;
      const yTop = plate + Math.round(roofRise * Math.max(0, 1 - dist));
      if (yTop > plate) {
        g.box(gx0, plate, z, gx1, yTop - 2, z, P.plasterWall);
      }
      // Carved oak bargeboards projecting along the gable rakes
      g.box(gx0 - (gFace === 'left' ? 3 : 0), yTop - 1, z, gx1 + (gFace === 'right' ? 3 : 0), yTop + 1, z, P.oakDark);
    }
    // Gable timber king-post & collar beam
    gStamp(midZ - 1, plate, 1, midZ + 1, roofMaxY - 3, 3, P.oakDark);
    gStamp(c + 16, plate + 14, 1, d - 16, plate + 16, 3, P.oakDark);
    // Attic arched window on East gable (West gable carries the chimney stack)
    if (gFace === 'right') {
      carveTimberCasement(g, gFace, gPlane, gStamp, P, {
        center: midZ,
        y0: plate + 4,
        height: 18,
        halfW: 6,
        dBase: 2,
        hasShutters: false,
        hasFlowers: false,
      }, glassSpecs);
    }
  }

  // Interior exposed oak king-post roof trusses visible from 2nd-floor mezzanine
  for (let x = a + 22; x <= b - 22; x += 24) {
    g.box(x, plate - 2, c + 6, x + 2, plate, d - 6, P.oakDark);
    g.box(x, plate, midZ - 1, x + 2, roofMaxY - 3, midZ + 1, P.oakDark);
    g.box(x, plate + 16, midZ - 24, x + 2, plate + 18, midZ + 24, P.oakMid);
  }

  // Four Pitched Timber Dormers (2 South slope, 2 North slope)
  const dormers = [
    { cx: 52, side: 'front', zFace: 120, zBack: 96 },
    { cx: 164, side: 'front', zFace: 120, zBack: 96 },
    { cx: 62, side: 'rear', zFace: 32, zBack: 56 },
    { cx: 154, side: 'rear', zFace: 32, zBack: 56 },
  ];
  for (const dm of dormers) {
    const z0 = Math.min(dm.zFace, dm.zBack);
    const z1 = Math.max(dm.zFace, dm.zBack);
    const yBase = plate + 6;
    const yHead = yBase + 16;
    // Timber dormer cheeks & face
    g.box(dm.cx - 9, yBase, z0, dm.cx + 9, yHead, z1, P.plasterWall);
    g.clearBox(dm.cx - 6, yBase + 2, z0 + 2, dm.cx + 6, yHead - 2, z1 - 2);
    // Oak corner posts
    for (const dx of [-9, 9]) {
      g.box(dm.cx + dx - 1, yBase, dm.zFace - 1, dm.cx + dx + 1, yHead + 1, dm.zFace + 1, P.oakDark);
    }
    // Clear dormer window opening & register glassPane
    const dzSign = dm.side === 'front' ? 1 : -1;
    g.clearBox(dm.cx - 5, yBase + 3, dm.zFace - 3, dm.cx + 5, yHead - 2, dm.zFace + 3);
    g.box(dm.cx - 6, yBase + 2, dm.zFace + dzSign, dm.cx + 6, yBase + 2, dm.zFace + dzSign * 2, P.oakDark);
    g.box(dm.cx, yBase + 3, dm.zFace, dm.cx, yHead - 2, dm.zFace, P.oakMid);
    g.box(dm.cx - 5, yBase + 9, dm.zFace, dm.cx + 5, yBase + 9, dm.zFace, P.oakMid);
    glassSpecs.push({
      face: dm.side,
      plane: dm.zFace,
      u: dm.cx + 0.5,
      v: yBase + 8.5,
      d: -1.5,
      size: [r3(11 * VOXEL_SIZE), r3(12 * VOXEL_SIZE)],
      tint: 0xe6bc6e,
    });
    // Mini pitched slate dormer roof
    for (let dx = -12; dx <= 12; dx += 1) {
      const hy = yHead + 1 + Math.round((12 - Math.abs(dx)) * 0.75);
      g.box(dm.cx + dx, hy - 1, z0 - 2, dm.cx + dx, hy, z1 + 2, P.roofTile);
    }
    g.box(dm.cx, yHead + 10, z0 - 2, dm.cx, yHead + 11, z1 + 2, P.roofRidge);
  }

  // Louvered Timber Ridge Vent Cupola centered on main ridge (x = 88..128, z = 70..82, y = 148..162)
  g.box(88, roofMaxY - 4, midZ - 6, 128, roofMaxY + 1, midZ + 6, P.oakDark);
  g.box(90, roofMaxY + 2, midZ - 5, 126, roofMaxY + 8, midZ + 5, P.oakMid);
  g.clearBox(92, roofMaxY + 2, midZ - 3, 124, roofMaxY + 7, midZ + 3);
  // Louvered slats along front and rear of ridge vent
  for (let x = 92; x <= 124; x += 4) {
    g.box(x, roofMaxY + 2, midZ - 5, x + 1, roofMaxY + 8, midZ - 4, P.oakDark);
    g.box(x, roofMaxY + 2, midZ + 4, x + 1, roofMaxY + 8, midZ + 5, P.oakDark);
  }
  // Mini pitched copper-trimmed cap over ridge vent
  for (let dz = -8; dz <= 8; dz += 1) {
    const ry = roofMaxY + 9 + Math.round((8 - Math.abs(dz)) * 0.55);
    g.box(86, ry, midZ + dz, 130, ry + 1, midZ + dz, P.copper, 'forged_metal');
  }
  g.box(86, roofMaxY + 14, midZ, 130, roofMaxY + 15, midZ, P.brass, 'forged_metal');
  // Forged iron weathervane finials at both ends of ridge vent
  for (const fx of [90, 126]) {
    g.box(fx, roofMaxY + 14, midZ, fx, roofMaxY + 16, midZ, P.iron, 'forged_metal');
    g.box(fx - 3, roofMaxY + 15, midZ, fx + 3, roofMaxY + 15, midZ, P.brass, 'forged_metal');
  }

  // =========================================================================
  // 5. STONE HEARTH & TRUE HOLLOW VERTICAL CHIMNEY FLUE (y = 0 -> y = 166)
  // =========================================================================
  // Exterior stepped ashlar chimney breast on West wall (z = 66..88, x = 8..22)
  g.box(8, 0, 66, 22, FLOOR2_Y - 2, 88, P.ashlarFine);
  g.box(7, FLOOR2_Y - 2, 65, 23, FLOOR2_Y, 89, P.cornice);
  g.box(9, FLOOR2_Y + 1, 68, 22, plate, 86, P.quoinLight);
  g.box(8, plate, 67, 23, plate + 2, 87, P.cornice);
  // Relief stone courses on west chimney face
  for (const cy of [24, 42, 84, 100]) {
    g.box(7, cy, 67, 9, cy + 2, 87, P.quoinDark);
  }
  // Upper chimney stack rising cleanly through the west gable roof to crown (y = 163)
  g.box(10, plate + 3, 70, 22, 161, 84, P.ashlarFine);
  g.box(9, 162, 69, 23, 163, 85, P.cornice);

  // Interior ground-floor grand stone hearth surround (x = 22..34, z = 66..88)
  g.box(22, grade + 1, 66, 34, 38, 88, P.quoinDark);
  g.box(22, 39, 64, 36, 42, 90, P.oakDark);
  // Arched firebox opening, iron fireback, grate, and warm glowing embers
  g.clearBox(16, grade + 1, 70, 35, 30, 84);
  g.box(15, grade + 1, 70, 16, 26, 84, P.iron, 'forged_metal');
  g.box(19, grade + 2, 72, 24, grade + 3, 82, P.iron, 'forged_metal');
  g.box(18, grade + 1, 73, 23, grade + 2, 81, P.hearthEmber, 'emissive_lamp');

  // TRUE HOLLOW VERTICAL CHIMNEY FLUE cleared continuously from hearth throat (y = 18) to crown (y = 163)
  g.clearBox(13, 18, 74, 18, 163, 80);
  // Four corner chimney crown piers and forged iron rain cap above the open flue
  for (const cx of [10, 20]) {
    for (const cz of [70, 82]) {
      g.box(cx, 164, cz, cx + 2, 165, cz + 2, P.quoinDark);
    }
  }
  g.box(9, 166, 69, 23, 166, 85, P.iron, 'forged_metal');

  // =========================================================================
  // 6. WARM GUILD BANNERS (`clothParts`) & FORGED BANNER BRACKETS
  // =========================================================================
  // Flanking banners on the front porch columns
  for (const [bx, tint] of [
    [78, P.crimson],
    [138, P.crimson],
  ]) {
    g.box(bx - 5, 50, porchZ + 3, bx + 5, 51, porchZ + 6, P.iron, 'forged_metal');
    clothSpecs.push({
      pos: [bx + 0.5, 35, porchZ + 6.5],
      size: [0.68, 1.85],
      tint,
      pin: 'top',
      amplitude: 0.055,
    });
  }
  // Upper front 2nd-floor proclamation banners flanking the balcony
  for (const [bx, tint] of [
    [90, P.bannerGold],
    [126, P.bannerGold],
  ]) {
    front(bx - 4, 104, 3, bx + 4, 105, 7, P.brass, 'forged_metal');
    clothSpecs.push({
      pos: [bx + 0.5, 90, d + 7.5],
      size: [0.58, 1.75],
      tint,
      pin: 'top',
      amplitude: 0.06,
    });
  }
  // East facade guild banner
  right(76 - 5, 106, 3, 76 + 5, 107, 7, P.iron, 'forged_metal');
  clothSpecs.push({
    pos: [b + 7.5, 91, 76.5],
    size: [0.66, 1.85],
    rotation: [0, Math.PI * 0.5, 0],
    tint: P.crimson,
    pin: 'top',
    amplitude: 0.06,
  });
  // Rear guild banner above service portal
  rear(midX - 5, 106, 3, midX + 5, 107, 7, P.iron, 'forged_metal');
  clothSpecs.push({
    pos: [midX + 0.5, 91, c - 7.5],
    size: [0.66, 1.85],
    tint: P.bannerGold,
    pin: 'top',
    amplitude: 0.06,
  });

  // =========================================================================
  // 7. LOCAL WORLD-SPACE MAPPING FOR `glassPanes` & `clothParts`
  // =========================================================================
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
        phase: +(idx * 0.79).toFixed(3),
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
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0,"z":6.1563},"yaw":0},"contactLocal":{"position":{"x":0,"y":0,"z":5.2563},"yaw":0},"exitLocal":{"position":{"x":0,"y":0,"z":6.1563},"yaw":3.1416}},{"id":"sock_primary_work_station","kind":"station","approachLocal":{"position":{"x":-1.3191,"y":0,"z":-0.0609},"yaw":3.1416},"contactLocal":{"position":{"x":-1.3191,"y":0,"z":-0.8109},"yaw":3.1416},"exitLocal":{"position":{"x":-1.3191,"y":0,"z":-0.0609},"yaw":6.2832}},{"id":"sock_service_counter","kind":"counter","approachLocal":{"position":{"x":1.3191,"y":0,"z":1.2366},"yaw":3.1416},"contactLocal":{"position":{"x":1.3191,"y":0,"z":0.4866},"yaw":3.1416},"exitLocal":{"position":{"x":1.3191,"y":0,"z":1.2366},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":1.3191,"y":0,"z":-0.2731},"yaw":3.1416},"contactLocal":{"position":{"x":1.3191,"y":0,"z":-0.9731},"yaw":3.1416},"exitLocal":{"position":{"x":1.3191,"y":0,"z":-0.2731},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.4,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":3.1416}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0,5.2563]},{"id":"primary_work_station","kind":"station","socket":"sock_primary_work_station","at":[-1.3191,0,-0.8109],"domain":"cooking"},{"id":"service_counter","kind":"counter","socket":"sock_service_counter","at":[1.3191,0,0.4866]},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[1.3191,0,-0.9731],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.4,0]}]});
export const kineticParts = Object.freeze([]);
const _S2W6_FLOORS = Object.freeze([0]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[13.3626,11.2375,11.6126],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.6733,0,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_common_room","floorId":0,"kind":"hall","x":-2.2914,"z":0,"hx":2.4824,"hz":4.1088,"floorY":0,"ceiling":3.25},{"roomId":"f0_hearth_kitchen","floorId":0,"kind":"kitchen","x":2.5224,"z":0,"hx":2.2514,"hz":4.1088,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_common_room","to":"f0_hearth_kitchen","points":[[-1.0502,0,0],[1.3967,0,0]]}],"targets":[{"id":"target_f0_common_room","kind":"room","at":[-2.2914,0,0]},{"id":"target_f0_hearth_kitchen","kind":"room","at":[2.5224,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_common_room"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_common_room","floorId":0,"kind":"hall","x":-2.6733,"z":0,"hx":2.1005,"hz":4.1088,"floorY":0,"ceiling":3.25},{"roomId":"f0_hearth_kitchen","floorId":0,"kind":"kitchen","x":2.1404,"z":0,"hx":2.6334,"hz":4.1088,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_common_room","to":"f0_hearth_kitchen","points":[[-1.623,0,0],[0.8237,0,0]]}],"targets":[{"id":"target_f0_common_room","kind":"room","at":[-2.6733,0,0]},{"id":"target_f0_hearth_kitchen","kind":"room","at":[2.1404,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_common_room"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};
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
