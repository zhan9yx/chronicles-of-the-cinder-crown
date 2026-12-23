/**
 * @file src/content/packs/buildings_civic/guild_and_frontier_halls/la07_mana_watchtower.js
 * Skill 15 Mastercraft standalone building module for LA07 Guild and Frontier Halls:
 * c6_guild_mana_crystal_watchtower (魔晶高塔 / Mana Crystal Tower).
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c6_guild_mana_crystal_watchtower';

const VOXEL = 1 / 16; // 0.0625m human-scale architectural precision
const DIM_X = 140;
const DIM_Y = 236;
const DIM_Z = 140;

const MID_X = 70;
const MID_Z = 70;
const GRADE = 12; // 0.75m grounded octagonal-on-square plinth

const SHAFT_X0 = 28;
const SHAFT_X1 = 112;
const SHAFT_Z0 = 28;
const SHAFT_Z1 = 112;
const PLATE_Y = 166;

const STAIR_CX = 47;
const STAIR_CZ = 47;

const MAT_METAL = 'forged_metal';
const MAT_GLASS = 'emissive_glass';
const MAT_LAMP = 'emissive_lamp';

const local = (x, y, z) => [
  +((x - MID_X) * VOXEL).toFixed(4),
  +(y * VOXEL).toFixed(4),
  +((z - MID_Z) * VOXEL).toFixed(4),
];

export const facadePlan = Object.freeze({
  a: SHAFT_X0,
  b: SHAFT_X1,
  c: SHAFT_Z0,
  d: SHAFT_Z1,
  grade: GRADE,
  plate: PLATE_Y,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([3.5, 3.0, 2.875, 1.5]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'ward_calibration_chamber',
      name: 'Ground Ward-Calibration Chamber',
      story: 1,
      floorY: 0.75,
      ceilingY: 4.25,
      boundsVoxels: Object.freeze({ x0: 34, x1: 106, y0: 12, y1: 67, z0: 34, z1: 106 }),
    }),
    Object.freeze({
      id: 'astrological_library',
      name: 'Second-Floor Astrological Library',
      story: 2,
      floorY: 4.375,
      ceilingY: 7.375,
      boundsVoxels: Object.freeze({ x0: 34, x1: 106, y0: 70, y1: 117, z0: 34, z1: 106 }),
    }),
    Object.freeze({
      id: 'crystal_conduit_gallery',
      name: 'Third-Floor Open-Arch Crystal Conduit Gallery',
      story: 3,
      floorY: 7.5,
      ceilingY: 10.375,
      boundsVoxels: Object.freeze({ x0: 34, x1: 106, y0: 120, y1: 165, z0: 34, z1: 106 }),
    }),
    Object.freeze({
      id: 'cantilevered_astrolabe_gallery',
      name: 'Cantilevered Stone Astrolabe Gallery',
      story: 4,
      floorY: 10.5,
      ceilingY: 12.0,
      boundsVoxels: Object.freeze({ x0: 24, x1: 116, y0: 168, y1: 192, z0: 24, z1: 116 }),
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'watchtower_spiral_stair',
      kind: 'spiral',
      fromStory: 1,
      toStory: 4,
      centerVoxels: Object.freeze([STAIR_CX, STAIR_CZ]),
      innerRadiusVoxels: 3,
      outerRadiusVoxels: 11,
      yRangeVoxels: Object.freeze([12, 168]),
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'watchtower_front_portal',
      face: 'front',
      story: 1,
      clearWidthMeters: 2.375,
      clearHeightMeters: 3.375,
      boundsVoxels: Object.freeze({ x0: 51, x1: 88, y0: 12, y1: 65, z0: 106, z1: 114 }),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '魔晶高塔',
  nameEn: 'Mana Crystal Tower',
  category: 'complex',
  baseClass: 'ArchitecturalComplexBase',
  complexCategory: 'sacred',
  polityId: 'neutral_astral_monastic_order',
  stories: 3,
  footprintW: 8.25,
  footprintD: 8.25,
  heightM: 14.5,
  doorClearWidthM: 2.375,
  doorClearHeightM: 3.375,
  voxelSizeMeters: VOXEL,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
});

function inOctagon(dx, dz, r) {
  const ax = Math.abs(dx);
  const az = Math.abs(dz);
  return ax <= r && az <= r && ax + az <= Math.round(r * 1.4142);
}

function makePainters() {
  return {
    plinthDark: paint('ashlar', 0x3f4352),
    plinthMid: 0x525666,
    plinthTrim: 0x676a7a,
    mossA: 0x4c5c59,
    mossB: 0x30523f,
    ashlar: paint('ashlar', 0xdedfe8),
    ashlarFlat: 0xdedfe8,
    ashlarMid: 0xc2c4d1,
    ashlarDeep: 0x9ea2b5,
    quoinDark: 0x6b7085,
    quoinLight: 0x83889c,
    pilaster: 0xd0d2de,
    cornice: 0xe6e7f0,
    slateDark: 0x3f4761,
    slateMid: 0x505a7a,
    slateTile: paint('tile', 0x3f4761),
    floorA: 0xb5b4c2,
    floorB: 0x8b8a9c,
    timberDark: 0x4a4559,
    timberWood: paint('timber', 0x5c4738),
    oakPlank: 0x7c5d42,
    oakLight: 0xa17c58,
    shutter: 0x3b4466,
    iron: 0x2d3040,
    bronze: paint('metal', 0xb09a5b),
    bronzeFlat: 0x9e8446,
    brass: 0xd9b85f,
    brassBright: 0xedd27e,
    bannerBlue: 0x394875,
    bannerSilver: 0xe6e7f0,
    bookCrimson: 0x8c2f39,
    bookIndigo: 0x36477d,
    bookGold: 0xc99c3e,
    bookEmerald: 0x386e56,
    crystalDeep: 0x2692c4,
    crystalMid: 0x5ce1ff,
    crystalBright: 0x8ef0ff,
    crystalCore: 0xdcfaff,
    lanternWarm: 0xffd578,
    runeCyan: 0x6ee7ff,
  };
}

function stampRusticatedBands(stamp, u0, u1, y0, y1, step, colA, colB) {
  let idx = 0;
  for (let y = y0; y <= y1; y += step) {
    const hi = Math.min(y1, y + 2);
    stamp(u0, y, 1, u1, hi, 2, idx % 2 === 0 ? colA : colB);
    idx += 1;
  }
}

function stampQuoins(stamp, uCenter, y0, y1, halfW, light, dark) {
  let toggle = 0;
  for (let y = y0; y <= y1; y += 5) {
    const hi = Math.min(y1, y + 3);
    const w = toggle % 2 === 0 ? halfW + 2 : halfW;
    const d = toggle % 2 === 0 ? 3 : 2;
    stamp(uCenter - w, y, 1, uCenter + w, hi, d, toggle % 2 === 0 ? light : dark);
    toggle += 1;
  }
}

function carveWallBox(g, face, plane, u0, v0, d0, u1, v1, d1) {
  const side = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const p0 = side ? [plane + sign * d0, v0, u0] : [u0, v0, plane + sign * d0];
  const p1 = side ? [plane + sign * d1, v1, u1] : [u1, v1, plane + sign * d1];
  g.clearBox(
    Math.min(p0[0], p1[0]), Math.min(p0[1], p1[1]), Math.min(p0[2], p1[2]),
    Math.max(p0[0], p1[0]), Math.max(p0[1], p1[1]), Math.max(p0[2], p1[2])
  );
}

function buildStarChartLancet(g, face, plane, uCenter, yBase, rectH, radius, P, glassPanes) {
  const stamp = wallFrame(g, face, plane);
  const side = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const springY = yBase + rectH;

  // Carve clear through-wall lancet opening
  carveWallBox(g, face, plane, uCenter - radius, yBase, -6, uCenter + radius, springY, 2);
  for (let du = -radius; du <= radius; du += 1) {
    const archH = Math.floor(Math.sqrt(Math.max(0, radius * radius - du * du)));
    if (archH > 0) {
      carveWallBox(g, face, plane, uCenter + du, springY, -6, uCenter + du, springY + archH, 2);
    }
  }

  // Molded stone sill and corbel brackets
  stamp(uCenter - radius - 3, yBase - 2, -1, uCenter + radius + 3, yBase - 1, 4, P.cornice);
  for (const s of [-1, 1]) {
    stamp(uCenter + s * (radius + 1), yBase - 5, 1, uCenter + s * (radius + 2), yBase - 3, 3, P.quoinDark);
    stamp(uCenter + s * (radius + 1), yBase, -2, uCenter + s * (radius + 2), springY, 2, P.pilaster);
  }

  // Radial archRing voussoirs with deeper keystone
  archRing(stamp, {
    center: uCenter,
    spring: springY,
    radius,
    thickness: 3,
    depth: 4,
    stone: P.pilaster,
    joint: P.quoinDark,
    key: P.cornice,
  });

  // Recessed forged-brass star-chart tracery mullions and transoms
  stamp(uCenter, yBase, -3, uCenter, springY + radius - 1, -2, P.bronzeFlat, MAT_METAL);
  stamp(uCenter - radius, yBase + Math.floor(rectH * 0.45), -3, uCenter + radius, yBase + Math.floor(rectH * 0.45) + 1, -2, P.bronzeFlat, MAT_METAL);
  stamp(uCenter - radius, springY, -3, uCenter + radius, springY + 1, -2, P.brass, MAT_METAL);
  // Small glowing star-chart node at the arch focus
  stamp(uCenter - 1, springY + Math.floor(radius * 0.45), -3, uCenter + 1, springY + Math.floor(radius * 0.45) + 1, -2, P.runeCyan, MAT_GLASS);

  // Register translucent glassPane inside the reveal
  const paneH = (rectH + Math.floor(radius * 0.72)) * VOXEL;
  const paneW = (radius * 2 + 1) * VOXEL;
  const midY = yBase + (rectH + radius * 0.6) * 0.5;
  const paneD = plane + sign * (-2.5);
  const pos = side ? local(paneD, midY, uCenter) : local(uCenter, midY, paneD);
  const rotY = side ? Math.PI / 2 : 0;
  glassPanes.push({
    position: pos,
    rotation: [0, rotY, 0],
    size: [+paneW.toFixed(4), +paneH.toFixed(4)],
    tint: 0x6fd4f5,
  });
}

function buildGroundedPlinth(g, P) {
  // Grounded octagonal-on-square stepped plinth from y = 0..11, X = 4..135, Z = 4..135 (span 132x132 = 8.25m)
  g.box(4, 0, 4, 135, 4, 135, P.plinthDark);
  g.box(7, 5, 7, 132, 8, 132, P.plinthMid);
  g.box(10, 9, 10, 129, 11, 129, P.plinthTrim);

  // Octagonal chamfered inner terrace pad (y = 10..11)
  for (let dx = -56; dx <= 56; dx += 1) {
    for (let dz = -56; dz <= 56; dz += 1) {
      if (inOctagon(dx, dz, 56)) {
        g.box(MID_X + dx, 10, MID_Z + dz, MID_X + dx, 11, MID_Z + dz, P.floorB);
      }
    }
  }

  // Mossy damp stone seams along y = 0..3 perimeter
  for (let u = 4; u <= 132; u += 6) {
    const hA = 1 + ((u * 5) % 3);
    const hB = 1 + ((u * 7) % 3);
    g.box(u, 0, 4, Math.min(135, u + 3), hA, 5, u % 12 === 0 ? P.mossA : P.mossB);
    g.box(u, 0, 134, Math.min(135, u + 3), hB, 135, u % 12 === 0 ? P.mossA : P.mossB);
    g.box(4, 0, u, 5, hB, Math.min(135, u + 3), u % 12 === 0 ? P.mossA : P.mossB);
    g.box(134, 0, u, 135, hA, Math.min(135, u + 3), u % 12 === 0 ? P.mossA : P.mossB);
  }

  // Broad dressed-stone entrance steps on front (+Z) from Z = 113..135 leading up to portal threshold
  g.box(46, 0, 113, 94, 11, 135, P.plinthMid);
  g.clearBox(50, 10, 128, 90, 11, 135);
  g.clearBox(50, 8, 130, 90, 11, 135);
  g.clearBox(50, 6, 132, 90, 11, 135);
  g.clearBox(50, 4, 134, 90, 11, 135);
  g.box(50, 11, 113, 90, 11, 127, P.cornice);
  g.box(50, 9, 128, 90, 9, 129, P.cornice);
  g.box(50, 7, 130, 90, 7, 131, P.cornice);
  g.box(50, 5, 132, 90, 5, 133, P.cornice);
  g.box(50, 3, 134, 90, 3, 135, P.cornice);

  // Flanking stair cheek-walls with forged-brass ward braziers
  for (const bx of [47, 93]) {
    g.box(bx - 2, 10, 114, bx + 2, 18, 133, P.quoinLight);
    g.box(bx - 3, 19, 113, bx + 3, 20, 134, P.cornice);
    g.box(bx - 2, 21, 127, bx + 2, 27, 131, P.bronzeFlat, MAT_METAL);
    g.box(bx - 3, 28, 126, bx + 3, 29, 132, P.brass, MAT_METAL);
    g.box(bx - 1, 30, 128, bx + 1, 33, 130, P.runeCyan, MAT_LAMP);
  }

  // Four corner arcane boundary pylons anchored directly on plinth corners
  for (const [cx, cz] of [[12, 12], [128, 12], [12, 128], [128, 128]]) {
    g.box(cx - 3, 12, cz - 3, cx + 3, 16, cz + 3, P.quoinDark);
    g.box(cx - 2, 17, cz - 2, cx + 2, 25, cz + 2, P.pilaster);
    g.box(cx - 3, 26, cz - 3, cx + 3, 27, cz + 3, P.brass, MAT_METAL);
    g.box(cx - 1, 28, cz - 1, cx + 1, 31, cz + 1, P.crystalMid, MAT_GLASS);
  }
}

function buildTowerShaftAndInteriors(g, P, glassPanes, clothParts) {
  // Solid outer pale-ashlar tower block: X = 28..112, Z = 28..112, y = 12..166
  g.box(SHAFT_X0, GRADE, SHAFT_Z0, SHAFT_X1, PLATE_Y, SHAFT_Z1, P.ashlarFlat);
  // Textured ashlar outer skin on all 4 facades
  g.box(SHAFT_X0, GRADE, SHAFT_Z1 - 1, SHAFT_X1, PLATE_Y, SHAFT_Z1, P.ashlar);
  g.box(SHAFT_X0, GRADE, SHAFT_Z0, SHAFT_X1, PLATE_Y, SHAFT_Z0 + 1, P.ashlar);
  g.box(SHAFT_X0, GRADE, SHAFT_Z0, SHAFT_X0 + 1, PLATE_Y, SHAFT_Z1, P.ashlar);
  g.box(SHAFT_X1 - 1, GRADE, SHAFT_Z0, SHAFT_X1, PLATE_Y, SHAFT_Z1, P.ashlar);

  // Carve walkable 3-story interior chambers
  // Story 1: Ground Ward-Calibration Chamber (y = 12..67)
  g.clearBox(34, 12, 34, 106, 67, 106);
  // Story 2: Astrological Library (y = 70..117)
  g.clearBox(34, 70, 34, 106, 117, 106);
  // Story 3: Open-Arch Crystal Conduit Gallery (y = 120..165)
  g.clearBox(34, 120, 34, 106, 165, 106);

  // Story 1 checkered arcane stone floor (y = 11) with inlaid glowing cyan calibration circle
  for (let x = 34; x <= 106; x += 6) {
    for (let z = 34; z <= 106; z += 6) {
      const col = ((Math.floor(x / 6) + Math.floor(z / 6)) % 2 === 0) ? P.floorA : P.floorB;
      g.box(x, 11, z, Math.min(106, x + 5), 11, Math.min(106, z + 5), col);
    }
  }
  for (let dx = -22; dx <= 22; dx += 1) {
    for (let dz = -22; dz <= 22; dz += 1) {
      const d = Math.hypot(dx, dz);
      if ((d >= 19 && d <= 21) || (d >= 10 && d <= 11.5)) {
        g.set(MID_X + dx, 11, MID_Z + dz, P.runeCyan, MAT_GLASS);
      }
    }
  }

  // Story 1 central Ward-Calibration Pedestal & small focus crystal
  g.box(MID_X - 5, 12, MID_Z - 5, MID_X + 5, 15, MID_Z + 5, P.quoinDark);
  g.box(MID_X - 3, 16, MID_Z - 3, MID_X + 3, 24, MID_Z + 3, P.pilaster);
  g.box(MID_X - 4, 25, MID_Z - 4, MID_X + 4, 26, MID_Z + 4, P.brass, MAT_METAL);
  g.box(MID_X - 2, 27, MID_Z - 2, MID_X + 2, 33, MID_Z + 2, P.crystalMid, MAT_GLASS);
  g.box(MID_X - 1, 29, MID_Z - 1, MID_X + 1, 31, MID_Z + 1, P.crystalCore, MAT_LAMP);
  // Arcane calibration workbenches along right interior wall (Story 1)
  g.box(96, 12, 54, 104, 23, 86, P.timberWood);
  g.box(95, 24, 53, 105, 25, 87, P.oakLight);
  g.box(98, 26, 62, 102, 29, 66, P.brass, MAT_METAL);
  g.box(98, 26, 74, 102, 30, 78, P.crystalMid, MAT_GLASS);

  // Story 2 floor slab (y = 68..69) & exposed ceiling joists under Story 2
  g.box(34, 68, 34, 106, 69, 106, P.oakPlank);
  for (let u = 44; u <= 96; u += 16) {
    g.box(u - 1, 65, 34, u + 1, 67, 106, P.timberDark);
  }
  // Story 2 Astrological Library bookshelves along right and rear walls
  const bookCols = [P.bookCrimson, P.bookIndigo, P.bookGold, P.bookEmerald];
  for (let bz = 44; bz <= 96; bz += 14) {
    g.box(98, 70, bz, 105, 106, bz + 12, P.timberDark);
    for (let sy = 74; sy <= 100; sy += 8) {
      g.box(98, sy, bz + 1, 104, sy + 1, bz + 11, P.oakLight);
      for (let bi = 0; bi < 4; bi += 1) {
        g.box(99, sy + 2, bz + 2 + bi * 2, 103, sy + 6, bz + 3 + bi * 2, bookCols[(bi + sy) % 4]);
      }
    }
  }
  // Story 2 Star-Chart Lectern & brass armillary sphere in center
  g.box(MID_X - 6, 70, MID_Z - 6, MID_X + 6, 70, MID_Z + 6, P.bannerBlue);
  g.box(MID_X - 3, 71, MID_Z - 3, MID_X + 3, 82, MID_Z + 3, P.timberWood);
  g.box(MID_X - 5, 83, MID_Z - 4, MID_X + 5, 84, MID_Z + 4, P.oakLight);
  g.box(MID_X - 3, 85, MID_Z - 2, MID_X + 3, 85, MID_Z + 2, P.cornice);
  // Hanging brass chandelier in Story 2
  g.box(MID_X, 108, MID_Z, MID_X, 117, MID_Z, P.iron, MAT_METAL);
  g.ellipsoid(MID_X, 108, MID_Z, 6, 1, 6, P.brass, MAT_METAL);
  for (const [dx, dz] of [[5, 0], [-5, 0], [0, 5], [0, -5]]) {
    g.box(MID_X + dx, 109, MID_Z + dz, MID_X + dx, 111, MID_Z + dz, P.lanternWarm, MAT_LAMP);
  }

  // Story 3 floor slab (y = 118..119)
  g.box(34, 118, 34, 106, 119, 106, P.floorA);
  // Story 3 Crystal Conduit Gallery: 4 heavy forged-brass conduit pillars rising to gallery ceiling
  for (const [px, pz] of [[56, 56], [84, 56], [56, 84], [84, 84]]) {
    g.box(px - 2, 120, pz - 2, px + 2, 124, pz + 2, P.quoinDark);
    g.box(px - 1, 125, pz - 1, px + 1, 165, pz + 1, P.bronzeFlat, MAT_METAL);
    for (let cy = 132; cy <= 156; cy += 12) {
      g.box(px - 2, cy, pz - 2, px + 2, cy + 1, pz + 2, P.brass, MAT_METAL);
    }
  }
  // Central resonance conduit ring on Story 3
  g.box(MID_X - 5, 120, MID_Z - 5, MID_X + 5, 128, MID_Z + 5, P.quoinLight);
  g.ellipsoid(MID_X, 134, MID_Z, 9, 2, 9, P.brass, MAT_METAL);
  g.clearBox(MID_X - 6, 132, MID_Z - 6, MID_X + 6, 136, MID_Z + 6);
  g.box(MID_X - 2, 129, MID_Z - 2, MID_X + 2, 165, MID_Z + 2, P.crystalDeep, MAT_GLASS);

  // Continuous Spiral Staircase in rear-left quadrant (STAIR_CX = 47, STAIR_CZ = 47) from y = 12 to y = 168
  // Carve clean circular stairwells through Story 2 (y = 68..69), Story 3 (y = 118..119), and Gallery deck (y = 166..167)
  for (const slabY of [68, 118, 166]) {
    for (let dx = -11; dx <= 11; dx += 1) {
      for (let dz = -11; dz <= 11; dz += 1) {
        if (dx * dx + dz * dz <= 11 * 11) {
          g.clearBox(STAIR_CX + dx, slabY, STAIR_CZ + dz, STAIR_CX + dx, slabY + 1, STAIR_CZ + dz);
        }
      }
    }
  }
  // Central stone newel column
  g.box(STAIR_CX - 2, 12, STAIR_CZ - 2, STAIR_CX + 2, 174, STAIR_CZ + 2, P.quoinLight);
  g.box(STAIR_CX - 3, 175, STAIR_CZ - 3, STAIR_CX + 3, 176, STAIR_CZ + 3, P.brass, MAT_METAL);
  // Spiral treads every 2 voxels vertically
  for (let y = 13; y <= 167; y += 2) {
    const theta = ((y - 13) * 0.145) % (Math.PI * 2);
    for (let r = 3; r <= 11; r += 1) {
      for (const da of [-0.12, 0, 0.12]) {
        const sx = Math.round(STAIR_CX + Math.cos(theta + da) * r);
        const sz = Math.round(STAIR_CZ + Math.sin(theta + da) * r);
        g.box(sx, y, sz, sx, y + 1, sz, r >= 10 ? P.cornice : P.oakPlank);
      }
    }
  }

  // --- EXTERIOR ARCHITECTURAL RELIEF ON ALL 4 FACADES ---
  const faces = [
    ['front', SHAFT_Z1, SHAFT_X0, SHAFT_X1],
    ['rear', SHAFT_Z0, SHAFT_X0, SHAFT_X1],
    ['left', SHAFT_X0, SHAFT_Z0, SHAFT_Z1],
    ['right', SHAFT_X1, SHAFT_Z0, SHAFT_Z1],
  ];

  for (const [face, plane, u0, u1] of faces) {
    const st = wallFrame(g, face, plane);

    // Molded water-table base, Story 1->2 belt course, Story 2->3 belt course, and upper frieze
    st(u0, 12, 1, u1, 16, 3, P.plinthTrim);
    st(u0, 65, 1, u1, 69, 4, P.cornice);
    st(u0, 63, 1, u1, 64, 2, P.quoinDark);
    st(u0, 115, 1, u1, 119, 4, P.cornice);
    st(u0, 113, 1, u1, 114, 2, P.quoinDark);
    st(u0, 158, 1, u1, 162, 3, P.quoinLight);

    // Corbel dentils under belt courses and upper cornice
    for (let u = u0 + 3; u <= u1 - 3; u += 6) {
      st(u, 61, 1, u + 2, 62, 3, P.quoinDark);
      st(u, 111, 1, u + 2, 112, 3, P.quoinDark);
      st(u, 155, 1, u + 2, 157, 3, P.quoinDark);
    }

    // Crisp horizontal rusticated ashlar relief bands across all 3 stories
    stampRusticatedBands(st, u0 + 2, u1 - 2, 20, 56, 8, P.ashlarMid, P.ashlarDeep);
    stampRusticatedBands(st, u0 + 2, u1 - 2, 74, 108, 8, P.ashlarFlat, P.ashlarMid);
    stampRusticatedBands(st, u0 + 2, u1 - 2, 124, 152, 8, P.ashlarMid, P.ashlarDeep);

    // Corner quoins and vertical forged-brass mana conduit risers
    stampQuoins(st, u0 + 2, 17, 157, 2, P.quoinLight, P.quoinDark);
    stampQuoins(st, u1 - 2, 17, 157, 2, P.quoinLight, P.quoinDark);
    for (const cu of [u0 + 14, u1 - 14]) {
      st(cu, 17, 2, cu + 1, 157, 3, P.bronzeFlat, MAT_METAL);
      for (let cy = 24; cy <= 152; cy += 16) {
        st(cu - 1, cy, 2, cu + 2, cy + 2, 4, P.brass, MAT_METAL);
      }
    }

    // Story 2 arched star-chart lancets on all 4 facades (twin flanking + tall central lancet)
    buildStarChartLancet(g, face, plane, 70, 74, 20, 7, P, glassPanes);
    buildStarChartLancet(g, face, plane, 49, 76, 16, 5, P, glassPanes);
    buildStarChartLancet(g, face, plane, 91, 76, 16, 5, P, glassPanes);

    // Story 3 Open-Arch Crystal Conduit Gallery arcade on all 4 facades
    // Carve broad open arch (width = 25 voxels = 1.56m, height = 31 voxels) with stone balustrade
    carveWallBox(g, face, plane, 58, 128, -6, 82, 144, 2);
    for (let du = -12; du <= 12; du += 1) {
      const h = Math.floor(Math.sqrt(Math.max(0, 12 * 12 - du * du)));
      if (h > 0) carveWallBox(g, face, plane, 70 + du, 144, -6, 70 + du, 144 + h, 2);
    }
    // Stone balustrade across lower opening (y = 120..127) with pierced openings
    st(58, 120, -2, 82, 122, 2, P.quoinLight);
    st(58, 127, -2, 82, 128, 3, P.cornice);
    for (let bu = 60; bu <= 80; bu += 4) {
      st(bu, 123, -1, bu + 1, 126, 2, P.pilaster);
    }
    // Flanking stepped piers and archRing for Story 3 open arch
    steppedPier(st, { center: 54, base: 120, spring: 144, half: 3, stone: P.pilaster, trim: P.cornice });
    steppedPier(st, { center: 86, base: 120, spring: 144, half: 3, stone: P.pilaster, trim: P.cornice });
    archRing(st, {
      center: 70,
      spring: 144,
      radius: 12,
      thickness: 4,
      depth: 4,
      stone: P.pilaster,
      joint: P.quoinDark,
      key: P.cornice,
    });

    // Guild astrological cloth banners hung from forged-brass brackets at Story 2 on all 4 faces
    const side = face === 'left' || face === 'right';
    const sign = face === 'left' || face === 'rear' ? -1 : 1;
    st(69, 108, 2, 71, 110, 9, P.bronzeFlat, MAT_METAL);
    st(64, 109, 8, 76, 110, 9, P.brass, MAT_METAL);
    const bPos = side
      ? local(plane + sign * 8.5, 97, 70)
      : local(70, 97, plane + sign * 8.5);
    clothParts.push({
      position: bPos,
      rotation: [0, side ? Math.PI / 2 : 0, 0],
      size: [0.75, 1.5],
      tint: face === 'front' || face === 'rear' ? P.bannerBlue : P.slateMid,
      pin: 'top',
      amplitude: 0.06,
      phase: face === 'front' ? 0.2 : face === 'rear' ? 1.1 : face === 'left' ? 2.0 : 2.9,
    });
  }

  // --- FRONT FACADE STORY 1: Clear Arched Portal (>= 2.2m x 3.2m) ---
  // Clear width: X = 51..88 (38 voxels = 2.375m >= 2.2m)
  // Clear height: y = 12..65 (54 voxels = 3.375m >= 3.2m)
  const front = wallFrame(g, 'front', SHAFT_Z1);
  steppedPier(front, { center: 46, base: 12, spring: 46, half: 3, stone: P.pilaster, trim: P.cornice });
  steppedPier(front, { center: 94, base: 12, spring: 46, half: 3, stone: P.pilaster, trim: P.cornice });

  g.clearBox(51, 12, 105, 88, 46, 116);
  for (let dx = -19; dx <= 18; dx += 1) {
    const h = Math.floor(Math.sqrt(Math.max(0, 19 * 19 - dx * dx)));
    g.clearBox(70 + dx, 46, 105, 70 + dx, 46 + h, 116);
  }
  archRing(front, {
    center: 70,
    spring: 46,
    radius: 19,
    thickness: 4,
    depth: 5,
    stone: P.pilaster,
    joint: P.quoinDark,
    key: P.cornice,
  });
  // Open dark-timber & brass double-door leaves swung inward inside jambs
  g.box(51, 12, 102, 52, 45, 107, P.timberDark);
  g.box(87, 12, 102, 88, 45, 107, P.timberDark);
  for (const hy of [18, 28, 38]) {
    g.box(51, hy, 103, 53, hy + 1, 107, P.brass, MAT_METAL);
    g.box(86, hy, 103, 88, hy + 1, 107, P.brass, MAT_METAL);
  }
  // Arcane guild sigil crest above front portal
  front(63, 66, 2, 77, 71, 4, P.bronze, MAT_METAL);
  front(68, 67, 4, 72, 70, 5, P.runeCyan, MAT_GLASS);

  // --- REAR, LEFT, RIGHT STORY 1: Tall Recessed Star-Chart Lancets & Relief ---
  for (const [face, plane] of [
    ['rear', SHAFT_Z0],
    ['left', SHAFT_X0],
    ['right', SHAFT_X1],
  ]) {
    buildStarChartLancet(g, face, plane, 70, 22, 26, 8, P, glassPanes);
    buildStarChartLancet(g, face, plane, 48, 26, 20, 5, P, glassPanes);
    buildStarChartLancet(g, face, plane, 92, 26, 20, 5, P, glassPanes);
  }
}

function buildFlyingButtresses(g, P) {
  // 8 dramatic stepped flying buttresses (2 per facade) grounded on plinth from y = 0 to y = 148
  const configs = [
    ['front', SHAFT_Z1, 35],
    ['front', SHAFT_Z1, 105],
    ['rear', SHAFT_Z0, 35],
    ['rear', SHAFT_Z0, 105],
    ['left', SHAFT_X0, 35],
    ['left', SHAFT_X0, 105],
    ['right', SHAFT_X1, 35],
    ['right', SHAFT_X1, 105],
  ];

  for (const [face, plane, uCenter] of configs) {
    const st = wallFrame(g, face, plane);

    // Outer grounded buttress pier (d = 14..21, y = 0..118) with stepped setbacks
    st(uCenter - 4, 0, 13, uCenter + 4, 18, 22, P.plinthMid);
    st(uCenter - 4, 19, 14, uCenter + 4, 21, 22, P.cornice);
    st(uCenter - 3, 22, 14, uCenter + 3, 64, 20, P.ashlarMid);
    st(uCenter - 4, 65, 13, uCenter + 4, 67, 21, P.cornice);
    st(uCenter - 3, 68, 14, uCenter + 3, 114, 19, P.pilaster);
    st(uCenter - 4, 115, 13, uCenter + 4, 117, 20, P.cornice);

    // Tapered stone-and-slate pinnacle cap on top of each outer pier (y = 118..134)
    st(uCenter - 3, 118, 14, uCenter + 3, 123, 19, P.slateMid);
    st(uCenter - 2, 124, 15, uCenter + 2, 128, 18, P.slateDark);
    st(uCenter - 1, 129, 16, uCenter + 1, 132, 17, P.brass, MAT_METAL);
    st(uCenter, 133, 16, uCenter, 135, 17, P.brassBright, MAT_METAL);

    // Vertical quoin accents on outer pier face
    for (let qy = 26; qy <= 110; qy += 8) {
      st(uCenter - 2, qy, 19, uCenter + 2, qy + 3, 21, P.quoinLight);
    }

    // Lower Tier Flying Arch (y = 54..82) spanning from outer pier (d = 14) into tower wall (d = 0)
    for (let d = 1; d <= 14; d += 1) {
      const t = (14 - d) / 13; // 0 at outer pier -> 1 at tower wall
      const yBot = Math.round(54 + 22 * Math.sin(t * Math.PI * 0.5));
      const yTop = yBot + 6;
      st(uCenter - 2, yBot, d, uCenter + 2, yTop, d, P.pilaster);
      st(uCenter - 2, yTop + 1, d, uCenter + 2, yTop + 2, d, P.cornice);
    }

    // Upper Tier Flying Arch (y = 102..134) spanning from outer pier (d = 14) into Story 3 wall (d = 0)
    for (let d = 1; d <= 14; d += 1) {
      const t = (14 - d) / 13;
      const yBot = Math.round(102 + 26 * Math.sin(t * Math.PI * 0.5));
      const yTop = yBot + 6;
      st(uCenter - 2, yBot, d, uCenter + 2, yTop, d, P.pilaster);
      st(uCenter - 2, yTop + 1, d, uCenter + 2, yTop + 2, d, P.cornice);
      if (d % 4 === 0) {
        st(uCenter - 1, yBot - 3, d, uCenter + 1, yBot - 1, d, P.bronzeFlat, MAT_METAL);
      }
    }

    // Grounded base bridge tying buttress foot to main plinth (y = 0..14, d = 1..13)
    st(uCenter - 3, 0, 1, uCenter + 3, 14, 13, P.plinthMid);
    st(uCenter - 3, 15, 1, uCenter + 3, 16, 13, P.cornice);
  }
}

function buildCantileveredAstrolabeGallery(g, P) {
  // Corbeled stone machicolation stepping outward from R = 42 at y = 160 to R = 50 at y = 167
  for (let y = 160; y <= 167; y += 1) {
    const step = y - 160;
    const rOut = 42 + step;
    const rIn = 36;
    for (let dx = -rOut; dx <= rOut; dx += 1) {
      for (let dz = -rOut; dz <= rOut; dz += 1) {
        if (!inOctagon(dx, dz, rOut)) continue;
        if (y < 166 && inOctagon(dx, dz, rIn)) continue;
        const isBracket = (Math.abs(dx) % 6 < 2) || (Math.abs(dz) % 6 < 2);
        const col = y === 167 ? P.cornice : isBracket ? P.quoinLight : P.ashlarMid;
        g.set(MID_X + dx, y, MID_Z + dz, col);
      }
    }
  }

  // Gallery deck stone paving (y = 167) with inlaid bronze azimuth ring
  for (let dx = -44; dx <= 44; dx += 1) {
    for (let dz = -44; dz <= 44; dz += 1) {
      if (!inOctagon(dx, dz, 44)) continue;
      // Preserve spiral stair hatch opening
      const sdx = MID_X + dx - STAIR_CX;
      const sdz = MID_Z + dz - STAIR_CZ;
      if (sdx * sdx + sdz * sdz <= 100) continue;
      const dist = Math.hypot(dx, dz);
      if (dist >= 30 && dist <= 32) {
        g.set(MID_X + dx, 167, MID_Z + dz, P.brass, MAT_METAL);
      } else {
        g.set(MID_X + dx, 167, MID_Z + dz, (dx + dz) % 8 === 0 ? P.floorB : P.floorA);
      }
    }
  }

  // Pierced octagonal stone balustrade parapet (y = 168..180)
  for (let y = 168; y <= 180; y += 1) {
    for (let dx = -50; dx <= 50; dx += 1) {
      for (let dz = -50; dz <= 50; dz += 1) {
        if (!inOctagon(dx, dz, 50) || inOctagon(dx, dz, 46)) continue;
        const onPost = Math.abs(dx) <= 3 || Math.abs(dz) <= 3 || Math.abs(Math.abs(dx) - Math.abs(dz)) <= 3;
        const openSlot = y >= 171 && y <= 176 && !onPost && ((dx + dz) % 5 !== 0);
        if (openSlot) continue;
        const col = y === 180 ? P.brass : y >= 178 ? P.cornice : onPost ? P.pilaster : P.ashlarMid;
        const mat = y === 180 ? MAT_METAL : 1;
        g.set(MID_X + dx, y, MID_Z + dz, col, mat);
      }
    }
  }

  // Four corner octagonal turret pinnacles rising from gallery corners (y = 168..198)
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    const tx = MID_X + sx * 35;
    const tz = MID_Z + sz * 35;
    g.box(tx - 5, 168, tz - 5, tx + 5, 182, tz + 5, P.pilaster);
    g.box(tx - 6, 183, tz - 6, tx + 6, 184, tz + 6, P.cornice);
    // Slate spirelet
    for (let sy = 185; sy <= 194; sy += 1) {
      const r = Math.max(1, Math.round(5 * (1 - (sy - 185) / 10)));
      g.box(tx - r, sy, tz - r, tx + r, sy, tz + r, sy % 2 === 0 ? P.slateDark : P.slateMid);
    }
    g.box(tx, 195, tz, tx, 198, tz, P.brassBright, MAT_METAL);
  }

  // Two brass astrolabe sighting dials mounted on front and right gallery terrace
  for (const [ax, az] of [[MID_X, MID_Z + 36], [MID_X + 36, MID_Z]]) {
    g.box(ax - 2, 168, az - 2, ax + 2, 173, az + 2, P.quoinDark);
    g.box(ax, 174, az, ax, 181, az, P.bronzeFlat, MAT_METAL);
    g.ellipsoid(ax, 182, az, 4, 4, 1, P.brass, MAT_METAL);
    g.clearBox(ax - 2, 180, az - 1, ax + 2, 184, az + 1);
    g.set(ax, 182, az, P.runeCyan, MAT_LAMP);
  }
}

function buildBrassCrownAndManaPrism(g, P) {
  // Central octagonal stone-and-brass conduit pedestal grounded on gallery vault (y = 166..193)
  for (let y = 166; y <= 193; y += 1) {
    const r = y <= 174 ? 18 : y <= 184 ? 14 : y <= 190 ? 11 : 8;
    for (let dx = -r; dx <= r; dx += 1) {
      for (let dz = -r; dz <= r; dz += 1) {
        if (!inOctagon(dx, dz, r)) continue;
        const rim = !inOctagon(dx, dz, r - 2);
        const col = y >= 191 ? P.brass : rim && y % 4 === 0 ? P.bronzeFlat : y >= 185 ? P.quoinLight : P.pilaster;
        const mat = y >= 191 || (rim && y % 4 === 0) ? MAT_METAL : 1;
        g.set(MID_X + dx, y, MID_Z + dz, col, mat);
      }
    }
  }

  // 8 Open Forged-Brass Conduit Prongs sweeping from gallery piers (y = 168) to clasp the prism (y = 193..226)
  for (let i = 0; i < 8; i += 1) {
    const theta = (i * Math.PI) / 4;
    const cosT = Math.cos(theta);
    const sinT = Math.sin(theta);

    // Base stone-and-brass anchor pier on gallery deck (y = 168..182, R = 26)
    const baseX = Math.round(MID_X + cosT * 26);
    const baseZ = Math.round(MID_Z + sinT * 26);
    g.box(baseX - 2, 168, baseZ - 2, baseX + 2, 178, baseZ + 2, P.quoinDark);
    g.box(baseX - 2, 179, baseZ - 2, baseX + 2, 182, baseZ + 2, P.bronzeFlat, MAT_METAL);

    // Sweeping forged-brass conduit rib from y = 180 (R = 26) -> belly at y = 208 (R = 20) -> crown at y = 225 (R = 5)
    for (let y = 180; y <= 226; y += 1) {
      const t = (y - 180) / 46;
      const r = 26 * (1 - t) + 5 * t + Math.sin(t * Math.PI) * 5;
      const px = Math.round(MID_X + cosT * r);
      const pz = Math.round(MID_Z + sinT * r);
      const col = y % 5 === 0 ? P.brassBright : P.brass;
      g.box(px - 1, y, pz - 1, px + 1, y, pz + 1, col, MAT_METAL);
    }

    // Horizontal bronze clasp struts physically gripping the mana prism at base (y = 194) and upper collar (y = 223)
    for (let r = 6; r <= 23; r += 1) {
      const sx = Math.round(MID_X + cosT * r);
      const sz = Math.round(MID_Z + sinT * r);
      g.box(sx - 1, 193, sz - 1, sx + 1, 195, sz + 1, P.bronzeFlat, MAT_METAL);
    }
    for (let r = 2; r <= 12; r += 1) {
      const sx = Math.round(MID_X + cosT * r);
      const sz = Math.round(MID_Z + sinT * r);
      g.box(sx, 223, sz, sx, 225, sz, P.brass, MAT_METAL);
    }
  }

  // Equatorial Forged-Brass Astrolabe Gimbal Ring encircling the prism (y = 208..210, R = 19..21)
  for (let deg = 0; deg < 360; deg += 3) {
    const rad = (deg * Math.PI) / 180;
    const rx = Math.round(MID_X + Math.cos(rad) * 20);
    const rz = Math.round(MID_Z + Math.sin(rad) * 20);
    g.box(rx - 1, 208, rz - 1, rx + 1, 210, rz + 1, deg % 30 === 0 ? P.brassBright : P.brass, MAT_METAL);
  }
  // Upper crown collar ring (y = 224..226, R = 6)
  for (let deg = 0; deg < 360; deg += 10) {
    const rad = (deg * Math.PI) / 180;
    const rx = Math.round(MID_X + Math.cos(rad) * 6);
    const rz = Math.round(MID_Z + Math.sin(rad) * 6);
    g.box(rx - 1, 224, rz - 1, rx + 1, 226, rz + 1, P.brassBright, MAT_METAL);
  }

  // Faceted Crystalline Mana Prism (y = 193..225), physically seated in pedestal at y = 193 and clasped at y = 225
  // Octahedral bipyramid with waist at y = 209 (R = 12)
  for (let y = 193; y <= 225; y += 1) {
    const distFromWaist = Math.abs(y - 209);
    const rPrism = Math.max(2, Math.round(12 * (1 - distFromWaist / 18)));
    for (let dx = -rPrism; dx <= rPrism; dx += 1) {
      for (let dz = -rPrism; dz <= rPrism; dz += 1) {
        if (Math.abs(dx) + Math.abs(dz) > Math.round(rPrism * 1.25)) continue;
        if (Math.abs(dx) > rPrism || Math.abs(dz) > rPrism) continue;
        const inner = Math.abs(dx) + Math.abs(dz) <= Math.round(rPrism * 0.55) && distFromWaist <= 8;
        const facetEdge = Math.abs(dx) === rPrism || Math.abs(dz) === rPrism || Math.abs(Math.abs(dx) - Math.abs(dz)) <= 1;
        const col = inner
          ? P.crystalCore
          : facetEdge
            ? P.crystalBright
            : (dx + dz + y) % 3 === 0
              ? P.crystalDeep
              : P.crystalMid;
        const mat = inner ? MAT_LAMP : MAT_GLASS;
        g.set(MID_X + dx, y, MID_Z + dz, col, mat);
      }
    }
  }

  // Summit forged-brass astrolabe finial spire (y = 226..231, total occupied height = 232 voxels = 14.50m)
  g.box(MID_X - 2, 226, MID_Z - 2, MID_X + 2, 227, MID_Z + 2, P.brass, MAT_METAL);
  g.box(MID_X - 1, 228, MID_Z - 1, MID_X + 1, 229, MID_Z + 1, P.brassBright, MAT_METAL);
  g.box(MID_X, 230, MID_Z, MID_X, 231, MID_Z, P.brassBright, MAT_METAL);
  g.box(MID_X - 5, 228, MID_Z, MID_X + 5, 228, MID_Z, P.brass, MAT_METAL);
  g.box(MID_X, 228, MID_Z - 5, MID_X, 228, MID_Z + 5, P.brass, MAT_METAL);
}

function _s2w6BaseBuild(ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL);
  const P = makePainters();
  const glassPanes = [];
  const clothParts = [];

  buildGroundedPlinth(g, P);
  buildTowerShaftAndInteriors(g, P, glassPanes, clothParts);
  buildFlyingButtresses(g, P);
  buildCantileveredAstrolabeGallery(g, P);
  buildBrassCrownAndManaPrism(g, P);

  return finish(entryId, g, ctx, {
    facadePlan,
    interiorMeta,
    glassPanes,
    clothParts,
    groundOffsetY: 0,
  });
}

// [s2w6-upgrade] Pure-data Wave 6 interface upgrade (zero geometry rewrite)
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0.75,"z":4.875},"yaw":0},"contactLocal":{"position":{"x":0,"y":0.75,"z":3.975},"yaw":0},"exitLocal":{"position":{"x":0,"y":0.75,"z":4.875},"yaw":3.1416}},{"id":"sock_primary_work_station","kind":"station","approachLocal":{"position":{"x":-0.8662,"y":0.75,"z":0.1312},"yaw":3.1416},"contactLocal":{"position":{"x":-0.8662,"y":0.75,"z":-0.6187},"yaw":3.1416},"exitLocal":{"position":{"x":-0.8662,"y":0.75,"z":0.1312},"yaw":6.2832}},{"id":"sock_service_counter","kind":"counter","approachLocal":{"position":{"x":0.8663,"y":0.75,"z":1.1213},"yaw":3.1416},"contactLocal":{"position":{"x":0.8663,"y":0.75,"z":0.3713},"yaw":3.1416},"exitLocal":{"position":{"x":0.8663,"y":0.75,"z":1.1213},"yaw":6.2832}},{"id":"sock_ledger_lectern_text","kind":"text","approachLocal":{"position":{"x":0.6188,"y":1.6,"z":0.0812},"yaw":3.1416},"contactLocal":{"position":{"x":0.6188,"y":1.6,"z":-0.6187},"yaw":3.1416},"exitLocal":{"position":{"x":0.6188,"y":1.6,"z":0.0812},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":2.15,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":2.15,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":2.15,"z":0.65},"yaw":3.1416}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0.75,3.975]},{"id":"primary_work_station","kind":"station","socket":"sock_primary_work_station","at":[-0.8662,0.75,-0.6187],"domain":"scribing"},{"id":"service_counter","kind":"counter","socket":"sock_service_counter","at":[0.8663,0.75,0.3713]},{"id":"ledger_lectern_text","kind":"text","socket":"sock_ledger_lectern_text","at":[0.6188,1.6,-0.6187]},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,2.15,0]}]});
export const kineticParts = Object.freeze([]);
const _S2W6_FLOORS = Object.freeze([0,1]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[9.05,15.3,9.05],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-1.7556,0.75,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-1.5048,0.75,0],"yaw":0,"sizeM":[0.93,3.95,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-1.7556,0.75,0],"yaw":0,"sizeM":[0.93,3.95,3.27],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.85,"points":[[0,0,-1.15],[0,3.75,1.15]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_main_nave","floorId":0,"kind":"hall","x":-1.5048,"z":0,"hx":1.6302,"hz":3.135,"floorY":0.75,"ceiling":3.6},{"roomId":"f0_archive_alcove","floorId":0,"kind":"storage","x":1.6702,"z":0,"hx":1.4648,"hz":3.135,"floorY":0.75,"ceiling":3.6},{"roomId":"f1_gallery_walk","floorId":1,"kind":"storage","x":-1.5048,"z":0,"hx":1.6302,"hz":3.135,"floorY":4.5,"ceiling":3.25},{"roomId":"f1_scribe_chamber","floorId":1,"kind":"bedroom","x":1.6702,"z":0,"hx":1.4648,"hz":3.135,"floorY":4.5,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_main_nave","to":"f0_archive_alcove","points":[[-0.6897,0.75,0],[0.9378,0.75,0]]},{"id":"door_plan_primary_f1","kind":"doorway","from":"f1_gallery_walk","to":"f1_scribe_chamber","points":[[-0.6897,4.5,0],[0.9378,4.5,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_main_nave","to":"f1_gallery_walk"}],"targets":[{"id":"target_f0_main_nave","kind":"room","at":[-1.5048,0.75,0]},{"id":"target_f0_archive_alcove","kind":"room","at":[1.6702,0.75,0]},{"id":"target_f1_gallery_walk","kind":"room","at":[-1.5048,4.5,0]},{"id":"target_f1_scribe_chamber","kind":"room","at":[1.6702,4.5,0]}],"parts":[{"id":"finish_trim","roomId":"f0_main_nave"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.85,"points":[[0,0,-1.15],[0,3.75,1.15]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_main_nave","floorId":0,"kind":"hall","x":-1.7556,"z":0,"hx":1.3794,"hz":3.135,"floorY":0.75,"ceiling":3.6},{"roomId":"f0_archive_alcove","floorId":0,"kind":"storage","x":1.4194,"z":0,"hx":1.7156,"hz":3.135,"floorY":0.75,"ceiling":3.6},{"roomId":"f1_gallery_walk","floorId":1,"kind":"storage","x":-1.7556,"z":0,"hx":1.3794,"hz":3.135,"floorY":4.5,"ceiling":3.25},{"roomId":"f1_scribe_chamber","floorId":1,"kind":"bedroom","x":1.4194,"z":0,"hx":1.7156,"hz":3.135,"floorY":4.5,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_main_nave","to":"f0_archive_alcove","points":[[-1.0659,0.75,0],[0.5616,0.75,0]]},{"id":"door_plan_alt_f1","kind":"doorway","from":"f1_gallery_walk","to":"f1_scribe_chamber","points":[[-1.0659,4.5,0],[0.5616,4.5,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_main_nave","to":"f1_gallery_walk"}],"targets":[{"id":"target_f0_main_nave","kind":"room","at":[-1.7556,0.75,0]},{"id":"target_f0_archive_alcove","kind":"room","at":[1.4194,0.75,0]},{"id":"target_f1_gallery_walk","kind":"room","at":[-1.7556,4.5,0]},{"id":"target_f1_scribe_chamber","kind":"room","at":[1.4194,4.5,0]}],"parts":[{"id":"finish_trim","roomId":"f0_main_nave"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};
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
