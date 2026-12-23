/**
 * @file src/content/packs/buildings_civic/grand_freeport_landmarks/la03_harbor_lighthouse.js
 * Skill 15 Mastercraft standalone building module for LA03 Grand Freeport Landmarks:
 * c9_fpt_harbor_beacon_lighthouse (海港巨石灯塔 / Monumental Harbor Ashlar Lighthouse).
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../../core/ArchitecturalRelief.js';
import { FREEPORT_DISTRICT_PALETTES } from './freeportLandmarkSpecs.js';

export const entryId = 'c9_fpt_harbor_beacon_lighthouse';

const VOXEL = 0.08;
const DIM_X = 184;
const DIM_Y = 256;
const DIM_Z = 176;

// Plinth occupies X = 6..177 (midpoint 92) and Z = 6..169 (midpoint 88), grounded at Y = 0.
const MID_X = 92;
const MID_Z = 88;
const GRADE = 12;
const TOWER_CX = 86;
const TOWER_CZ = 88;

const local = (x, y, z) => [
  +((x - MID_X) * VOXEL).toFixed(4),
  +(y * VOXEL).toFixed(4),
  +((z - MID_Z) * VOXEL).toFixed(4),
];

export const facadePlan = Object.freeze({
  a: 24,
  b: 168,
  c: 24,
  d: 152,
  grade: GRADE,
  plate: 192,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([4.0, 3.36, 3.52, 3.52, 3.6]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'customs_hall_ground',
      name: 'Arched Customs Hall',
      story: 1,
      floorY: 0.96,
      ceilingY: 4.8,
      boundsVoxels: Object.freeze({ x0: 30, x1: 142, y0: 12, y1: 59, z0: 30, z1: 146 }),
    }),
    Object.freeze({
      id: 'keeper_wing_ground',
      name: 'Keeper Watch & Supply Annex',
      story: 1,
      floorY: 0.96,
      ceilingY: 4.8,
      boundsVoxels: Object.freeze({ x0: 148, x1: 163, y0: 12, y1: 59, z0: 44, z1: 132 }),
    }),
    Object.freeze({
      id: 'keeper_quarters_second',
      name: 'Keeper Quarters & Chart Room',
      story: 2,
      floorY: 4.96,
      ceilingY: 8.16,
      boundsVoxels: Object.freeze({ x0: 30, x1: 142, y0: 62, y1: 101, z0: 30, z1: 146 }),
    }),
    Object.freeze({
      id: 'tower_shaft_lower',
      name: 'Lower Spiral Stair Chamber',
      story: 3,
      floorY: 8.32,
      ceilingY: 11.68,
      boundsVoxels: Object.freeze({ x0: 54, x1: 118, y0: 104, y1: 146, z0: 56, z1: 120 }),
    }),
    Object.freeze({
      id: 'tower_shaft_upper',
      name: 'Upper Oil Store & Mechanism Chamber',
      story: 4,
      floorY: 11.84,
      ceilingY: 15.2,
      boundsVoxels: Object.freeze({ x0: 58, x1: 114, y0: 148, y1: 190, z0: 60, z1: 116 }),
    }),
    Object.freeze({
      id: 'lantern_watch_deck',
      name: 'Fresnel Lantern Room & Watch Gallery',
      story: 5,
      floorY: 15.52,
      ceilingY: 18.08,
      boundsVoxels: Object.freeze({ x0: 63, x1: 109, y0: 194, y1: 225, z0: 65, z1: 111 }),
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'lighthouse_spiral_stair',
      kind: 'spiral',
      fromStory: 1,
      toStory: 5,
      centerVoxels: Object.freeze([TOWER_CX, TOWER_CZ]),
      innerRadiusVoxels: 4,
      outerRadiusVoxels: 17,
      yRangeVoxels: Object.freeze([12, 194]),
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'customs_front_portal',
      face: 'front',
      story: 1,
      clearWidthMeters: 2.88,
      clearHeightMeters: 3.52,
      boundsVoxels: Object.freeze({ x0: 68, x1: 103, y0: 12, y1: 55, z0: 146, z1: 154 }),
    }),
    Object.freeze({
      id: 'keeper_wing_passage',
      face: 'interior',
      story: 1,
      clearWidthMeters: 1.76,
      clearHeightMeters: 2.72,
      boundsVoxels: Object.freeze({ x0: 142, x1: 150, y0: 12, y1: 45, z0: 77, z1: 98 }),
    }),
  ]),
  flueChannels: Object.freeze([
    Object.freeze({
      id: 'keeper_hearth_flue',
      kind: 'hearth_chimney',
      boundsVoxels: Object.freeze({ x0: 19, x1: 22, y0: 16, y1: 130, z0: 86, z1: 89 }),
      hearthOpeningVoxels: Object.freeze({ x0: 23, x1: 30, y0: 12, y1: 29, z0: 83, z1: 92 }),
      capTopY: 133,
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '海港巨石灯塔',
  nameEn: 'Monumental Harbor Ashlar Lighthouse',
  category: 'complex',
  baseClass: 'ArchitecturalComplexBase',
  districtId: 'freeport_lighthouse_sky_pier',
  paletteKey: 'harbor_limestone_bronze',
  silhouetteType: 'lighthouse_tower',
  stories: 5,
  footprintW: 13.8,
  footprintD: 13.2,
  wallHeightM: 15.6,
  doorClearWidthM: 2.7,
  doorClearHeightM: 3.4,
  voxelSizeMeters: VOXEL,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
});

function inOctagon(dx, dz, r) {
  const ax = Math.abs(dx);
  const az = Math.abs(dz);
  return ax <= r && az <= r && ax + az <= Math.round(r * 1.4142);
}

function makePainters() {
  const pal = FREEPORT_DISTRICT_PALETTES.harbor_limestone_bronze;
  return {
    pal,
    // Painted surface textures for exterior architectural focal planes
    seawallDark: paint('ashlar', pal.foundationA),
    seawallMid: pal.foundationB,
    seawallTrim: pal.foundationTrim,
    mossA: pal.tideMossA,
    mossB: pal.tideMossB,
    ashlar: paint('ashlar', pal.wallPrimary),
    ashlarMid: pal.wallSecondary,
    ashlarDeep: pal.wallTertiary,
    ashlarFlat: pal.wallPrimary,
    ashlarShadow: pal.wallShadow,
    quoinDark: pal.quoinDark,
    quoinLight: pal.quoinLight,
    pilaster: pal.pilasterStone,
    cornice: pal.corniceTrim,
    oakDark: pal.timberFrame,
    oakPlank: pal.timberPlank,
    oakLight: pal.timberLight,
    shutter: pal.shutterHex,
    slate: pal.roofPrimary,
    slateDeep: pal.roofSecondary,
    slateLight: pal.roofLight,
    slateShadow: pal.roofDark,
    ridgeGold: pal.roofRidge,
    iron: pal.metalDark,
    bronze: paint('metal', pal.bronzeMid),
    bronzeFlat: pal.bronzeMid,
    brass: pal.bronzeBright,
    verdigris: pal.verdigrisHex,
    verdigrisTex: paint('tile', pal.verdigrisHex),
    hearthGlow: pal.windowGlow,
    lanternCore: pal.lanternCore,
  };
}

function stampRusticatedBands(stamp, u0, u1, y0, y1, bandStep, colorA, colorB) {
  for (let y = y0; y <= y1; y += bandStep) {
    const hi = Math.min(y1, y + 2);
    stamp(u0, y, 1, u1, hi, 2, (Math.floor(y / bandStep) % 2 === 0) ? colorA : colorB);
  }
}

function stampQuoins(stamp, uCenter, y0, y1, halfW, light, dark) {
  let toggle = 0;
  for (let y = y0; y <= y1; y += 6) {
    const hi = Math.min(y1, y + 4);
    const w = toggle % 2 === 0 ? halfW + 2 : halfW;
    const d = toggle % 2 === 0 ? 3 : 2;
    stamp(uCenter - w, y, 1, uCenter + w, hi, d, toggle % 2 === 0 ? light : dark);
    toggle += 1;
  }
}

function buildArchedWindow(g, face, plane, uCenter, yBase, radius, sillY, P, glassPanes, includeShutters = true) {
  const stamp = wallFrame(g, face, plane);
  const side = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const springY = yBase + 14;
  const halfOpen = radius;

  // Carve clear window opening through 6-voxel wall
  const carve = (u0, v0, d0, u1, v1, d1) => {
    const p0 = side ? [plane + sign * d0, v0, u0] : [u0, v0, plane + sign * d0];
    const p1 = side ? [plane + sign * d1, v1, u1] : [u1, v1, plane + sign * d1];
    g.clearBox(
      Math.min(p0[0], p1[0]), Math.min(p0[1], p1[1]), Math.min(p0[2], p1[2]),
      Math.max(p0[0], p1[0]), Math.max(p0[1], p1[1]), Math.max(p0[2], p1[2])
    );
  };

  carve(uCenter - halfOpen, yBase, -6, uCenter + halfOpen, springY, 1);
  for (let du = -halfOpen; du <= halfOpen; du += 1) {
    const archH = Math.floor(Math.sqrt(Math.max(0, halfOpen * halfOpen - du * du)));
    if (archH > 0) carve(uCenter + du, springY, -6, uCenter + du, springY + archH, 1);
  }

  // Moulded stone sill and corbel brackets
  stamp(uCenter - halfOpen - 3, sillY, -1, uCenter + halfOpen + 3, yBase - 1, 4, P.cornice);
  for (const s of [-1, 1]) {
    stamp(uCenter + s * (halfOpen + 1), sillY - 3, 1, uCenter + s * (halfOpen + 2), sillY - 1, 3, P.quoinDark);
  }

  // Stone jambs and archRing voussoirs
  for (const s of [-1, 1]) {
    stamp(uCenter + s * (halfOpen + 1), yBase, -2, uCenter + s * (halfOpen + 2), springY, 2, P.pilaster);
  }
  archRing(stamp, {
    center: uCenter,
    spring: springY,
    radius: halfOpen,
    thickness: 3,
    depth: 4,
    stone: P.pilaster,
    joint: P.quoinDark,
    key: P.cornice,
  });

  // Recessed oak mullions and transom
  stamp(uCenter, yBase, -3, uCenter, springY + halfOpen - 1, -2, P.oakDark);
  stamp(uCenter - halfOpen, yBase + 7, -3, uCenter + halfOpen, yBase + 8, -2, P.oakDark);
  stamp(uCenter - halfOpen, springY, -3, uCenter + halfOpen, springY + 1, -2, P.oakDark);

  // Warm oak louvered shutters flanking the reveal
  if (includeShutters) {
    for (const s of [-1, 1]) {
      const sh0 = uCenter + s * (halfOpen + 3);
      const sh1 = uCenter + s * (halfOpen + 7);
      const uLo = Math.min(sh0, sh1);
      const uHi = Math.max(sh0, sh1);
      stamp(uLo, yBase, 1, uHi, springY + 1, 2, P.shutter);
      for (const bar of [yBase + 2, yBase + 8, springY - 1]) {
        stamp(uLo, bar, 2, uHi, bar, 3, P.oakLight);
      }
    }
  }

  // Register translucent reflective glassPane in the reveal
  const paneH = (springY - yBase + Math.floor(halfOpen * 0.72)) * VOXEL;
  const paneW = (halfOpen * 2 + 1) * VOXEL;
  const midY = yBase + (springY - yBase + halfOpen * 0.65) * 0.5;
  const paneD = plane + sign * (-2.5);
  const pos = side ? local(paneD, midY, uCenter) : local(uCenter, midY, paneD);
  const rotY = side ? Math.PI / 2 : 0;
  glassPanes.push({
    position: pos,
    rotation: [0, rotY, 0],
    size: [+paneW.toFixed(4), +paneH.toFixed(4)],
    tint: 0x99bec4,
  });
}

function buildSeawallPlinth(g, P) {
  // Grounded wave-break plinth from y = 0..11, X = 6..177, Z = 6..169
  g.box(6, 0, 6, 177, 4, 169, P.seawallDark);
  g.box(8, 5, 8, 175, 8, 167, P.seawallMid);
  g.box(10, 9, 10, 173, 11, 165, P.seawallTrim);

  // Tide-line moss and barnacle band along lower seawall faces (4-voxel clusters for crisp greedy meshing)
  for (let x = 6; x <= 174; x += 4) {
    const hF = 2 + ((x * 7) % 3);
    const hR = 2 + ((x * 11) % 3);
    g.box(x, 0, 6, Math.min(177, x + 3), hR, 7, (x % 8 === 0) ? P.mossA : P.mossB);
    g.box(x, 0, 168, Math.min(177, x + 3), hF, 169, (x % 8 === 0) ? P.mossA : P.mossB);
  }
  for (let z = 6; z <= 166; z += 4) {
    const hL = 2 + ((z * 5) % 3);
    const hR = 2 + ((z * 13) % 3);
    g.box(6, 0, z, 7, hL, Math.min(169, z + 3), (z % 8 === 0) ? P.mossA : P.mossB);
    g.box(176, 0, z, 177, hR, Math.min(169, z + 3), (z % 8 === 0) ? P.mossA : P.mossB);
  }

  // Broad dressed stone entrance steps on front (+Z) leading to customs portal
  g.box(58, 0, 153, 114, 11, 169, P.seawallMid);
  g.clearBox(62, 10, 165, 110, 11, 169);
  g.clearBox(62, 8, 167, 110, 11, 169);
  g.box(62, 9, 163, 110, 9, 165, P.cornice);
  g.box(62, 7, 166, 110, 7, 167, P.cornice);
  g.box(62, 5, 168, 110, 5, 169, P.cornice);

  // Flanking stair cheek-walls with bronze harbor bollards
  for (const bx of [59, 113]) {
    g.box(bx - 2, 10, 153, bx + 2, 16, 167, P.quoinLight);
    g.box(bx - 3, 17, 152, bx + 3, 18, 168, P.cornice);
    g.box(bx - 1, 19, 163, bx + 1, 25, 165, P.bronzeFlat, 'forged_metal');
    g.box(bx - 2, 26, 162, bx + 2, 27, 166, P.brass, 'forged_metal');
  }

  // Corner mooring bollards on seawall terrace
  for (const [bx, bz] of [[14, 14], [169, 14], [14, 161], [169, 161]]) {
    g.box(bx - 2, 12, bz - 2, bx + 2, 16, bz + 2, P.iron, 'forged_metal');
    g.box(bx - 3, 17, bz - 3, bx + 3, 18, bz + 3, P.bronzeFlat, 'forged_metal');
  }
}

function buildCustomsHallAndWing(g, P, glassPanes, clothParts) {
  // Main 2-story Customs Hall block: X = 24..148, Z = 24..152, y = 12..103
  g.box(24, 12, 24, 148, 103, 152, P.ashlarFlat);
  // Textured ashlar outer skin on the 4 customs hall facades
  g.box(24, 12, 151, 148, 103, 152, P.ashlar);
  g.box(24, 12, 24, 148, 103, 25, P.ashlar);
  g.box(24, 12, 24, 25, 103, 152, P.ashlar);
  g.box(147, 12, 24, 148, 103, 152, P.ashlar);

  // Hollow Story 1 interior (y = 12..59) and Story 2 interior (y = 62..101)
  g.clearBox(30, 12, 30, 142, 59, 146);
  g.clearBox(30, 62, 30, 142, 101, 146);

  // Dressed stone interior floor paving (Story 1) and timber plank floor (Story 2)
  g.box(30, 11, 30, 142, 11, 146, P.ashlarMid);
  g.box(30, 60, 30, 142, 61, 146, P.oakPlank);
  // Exposed timber ceiling joists inside Story 1 and Story 2
  for (let x = 42; x <= 130; x += 22) {
    g.box(x - 1, 57, 30, x + 1, 59, 146, P.oakDark);
    g.box(x - 1, 99, 30, x + 1, 101, 146, P.oakDark);
  }
  // Customs ledger counter inside Story 1 rear-right
  g.box(106, 12, 42, 134, 24, 48, P.oakPlank);
  g.box(105, 25, 41, 135, 26, 49, P.oakLight);

  // Side Slate-Roofed Keeper Wing on right (+X): X = 144..168, Z = 38..138, y = 12..78
  g.box(144, 12, 38, 168, 78, 138, P.ashlarMid);
  g.clearBox(148, 12, 44, 162, 59, 132);
  g.clearBox(148, 62, 44, 162, 76, 132);
  g.box(148, 60, 44, 162, 61, 132, P.oakPlank);
  // Interior doorway linking Customs Hall to Keeper Wing
  g.clearBox(142, 12, 77, 150, 45, 98);
  g.box(142, 46, 75, 150, 48, 100, P.oakDark);

  // Continuous horizontal water-table, belt course, and cornice around Customs Hall
  for (const [face, plane, u0, u1] of [
    ['front', 152, 24, 148],
    ['rear', 24, 24, 148],
    ['left', 24, 24, 152],
    ['right', 148, 24, 152],
  ]) {
    const st = wallFrame(g, face, plane);
    st(u0, 12, 1, u1, 16, 3, P.seawallTrim);
    st(u0, 58, 1, u1, 61, 3, P.cornice);
    st(u0, 62, 1, u1, 63, 2, P.quoinLight);
    st(u0, 100, 1, u1, 103, 4, P.cornice);
    // Corbel dentils under main cornice
    for (let u = u0 + 3; u <= u1 - 3; u += 8) {
      st(u, 97, 1, u + 2, 99, 3, P.quoinDark);
    }
    stampRusticatedBands(st, u0 + 2, u1 - 2, 22, 54, 12, P.ashlarMid, P.ashlarDeep);
    stampRusticatedBands(st, u0 + 2, u1 - 2, 70, 94, 12, P.ashlarFlat, P.ashlarMid);
    stampQuoins(st, u0 + 3, 17, 98, 2, P.quoinLight, P.quoinDark);
    stampQuoins(st, u1 - 3, 17, 98, 2, P.quoinLight, P.quoinDark);
  }

  // --- FRONT FACADE (+Z at plane = 152): Monumental Arched Customs Portico ---
  const front = wallFrame(g, 'front', 152);
  for (const px of [58, 114]) {
    steppedPier(front, { center: px, base: 12, spring: 56, half: 4, stone: P.pilaster, trim: P.cornice });
    front(px - 3, 57, 1, px + 3, 99, 3, P.pilaster);
  }
  // Clear ground customs portal: X = 68..103 (36 voxels = 2.88m >= 2.7m), y = 12..55 (44 voxels = 3.52m >= 3.4m)
  g.clearBox(68, 12, 145, 103, 45, 156);
  for (let dx = -17; dx <= 17; dx += 1) {
    const h = Math.floor(Math.sqrt(Math.max(0, 18 * 18 - dx * dx)));
    g.clearBox(86 + dx, 44, 145, 86 + dx, 44 + Math.min(12, h), 156);
  }
  archRing(front, {
    center: 86,
    spring: 42,
    radius: 18,
    thickness: 5,
    depth: 5,
    stone: P.pilaster,
    joint: P.quoinDark,
    key: P.cornice,
  });
  // Recessed open heavy oak customs double-door leaves swung inward inside jambs
  g.box(68, 12, 142, 70, 44, 148, P.oakDark);
  g.box(101, 12, 142, 103, 44, 148, P.oakDark);
  for (const y of [18, 28, 38]) {
    g.box(68, y, 143, 71, y + 1, 148, P.bronzeFlat, 'forged_metal');
    g.box(100, y, 143, 103, y + 1, 148, P.bronzeFlat, 'forged_metal');
  }
  // Bronze harbor customs crest plaque above portal arch
  front(78, 64, 1, 94, 71, 3, P.bronze, 'forged_metal');
  front(82, 66, 3, 90, 69, 4, P.brass, 'forged_metal');

  // Front Story 1 flanking arched windows and Story 2 triple arched chart-room windows
  buildArchedWindow(g, 'front', 152, 41, 22, 7, 20, P, glassPanes, true);
  buildArchedWindow(g, 'front', 152, 131, 22, 7, 20, P, glassPanes, true);
  buildArchedWindow(g, 'front', 152, 41, 69, 7, 67, P, glassPanes, true);
  buildArchedWindow(g, 'front', 152, 86, 72, 8, 70, P, glassPanes, false);
  buildArchedWindow(g, 'front', 152, 131, 69, 7, 67, P, glassPanes, true);

  // Nautical signal pennants on front portico bronze brackets
  for (const [bx, tint, phase] of [
    [58, P.pal.bannerAccent, 0.2],
    [114, P.pal.awningA, 1.4],
  ]) {
    front(bx - 1, 88, 2, bx + 1, 90, 9, P.bronzeFlat, 'forged_metal');
    front(bx - 5, 89, 8, bx + 5, 90, 9, P.brass, 'forged_metal');
    clothParts.push({
      position: local(bx, 78, 160.5),
      size: [0.8, 1.76],
      tint,
      pin: 'top',
      amplitude: 0.08,
      phase,
    });
  }

  // --- REAR FACADE (-Z at plane = 24): Buttresses, Arched Windows, Harbor Lookout Balcony ---
  const rear = wallFrame(g, 'rear', 24);
  for (const px of [58, 114]) {
    steppedPier(rear, { center: px, base: 12, spring: 56, half: 4, stone: P.pilaster, trim: P.cornice });
    rear(px - 3, 57, 1, px + 3, 99, 3, P.pilaster);
  }
  buildArchedWindow(g, 'rear', 24, 41, 22, 7, 20, P, glassPanes, true);
  buildArchedWindow(g, 'rear', 24, 86, 22, 9, 20, P, glassPanes, false);
  buildArchedWindow(g, 'rear', 24, 131, 22, 7, 20, P, glassPanes, true);
  buildArchedWindow(g, 'rear', 24, 41, 69, 7, 67, P, glassPanes, true);
  buildArchedWindow(g, 'rear', 24, 86, 69, 8, 67, P, glassPanes, false);
  buildArchedWindow(g, 'rear', 24, 131, 69, 7, 67, P, glassPanes, true);
  // Projecting 2nd-story stone-and-iron harbor lookout balcony on rear center
  rear(66, 61, 1, 106, 64, 9, P.cornice);
  for (let u = 68; u <= 104; u += 9) {
    rear(u - 1, 56, 1, u + 1, 60, 6, P.quoinDark);
    rear(u, 65, 8, u, 74, 8, P.iron, 'forged_metal');
  }
  rear(66, 74, 8, 106, 75, 9, P.bronzeFlat, 'forged_metal');
  rear(66, 65, 1, 67, 75, 9, P.bronzeFlat, 'forged_metal');
  rear(105, 65, 1, 106, 75, 9, P.bronzeFlat, 'forged_metal');

  // --- LEFT FACADE (-X at plane = 24): Stepped Buttresses, Arched Windows, True Hollow Hearth Chimney ---
  const left = wallFrame(g, 'left', 24);
  for (const pz of [58, 118]) {
    steppedPier(left, { center: pz, base: 12, spring: 56, half: 4, stone: P.pilaster, trim: P.cornice });
    left(pz - 3, 57, 1, pz + 3, 99, 3, P.pilaster);
  }
  buildArchedWindow(g, 'left', 24, 41, 22, 7, 20, P, glassPanes, true);
  buildArchedWindow(g, 'left', 24, 135, 22, 7, 20, P, glassPanes, true);
  buildArchedWindow(g, 'left', 24, 41, 69, 7, 67, P, glassPanes, true);
  buildArchedWindow(g, 'left', 24, 135, 69, 7, 67, P, glassPanes, true);

  // Projecting Keeper's Hearth Chimney Stack on Left face (Z = 80..95, X = 14..26, y = 12..133)
  g.box(14, 12, 80, 26, 60, 95, P.quoinDark);
  g.box(15, 61, 82, 26, 103, 93, P.quoinLight);
  g.box(16, 104, 83, 25, 129, 92, P.quoinDark);
  for (const cy of [34, 60, 84, 104, 120]) {
    g.box(13, cy, 79, 26, cy + 2, 96, P.cornice);
  }
  g.box(14, 128, 81, 27, 130, 94, P.cornice);
  // True hollow internal flue from firebox (y=16) straight out chimney top (y=130)
  g.clearBox(19, 16, 86, 22, 132, 89);
  // Interior hearth firebox opening facing into Customs Hall (+X) with glowing ember bed
  g.clearBox(21, 12, 83, 30, 29, 92);
  g.box(21, 12, 84, 24, 15, 91, P.hearthGlow, 'emissive_glass');
  // Bronze spark hood raised on corner piers above hollow flue
  for (const [cx, cz] of [[17, 84], [24, 84], [17, 91], [24, 91]]) {
    g.box(cx, 131, cz, cx, 133, cz, P.iron, 'forged_metal');
  }
  g.box(16, 134, 83, 25, 135, 92, P.bronzeFlat, 'forged_metal');

  // --- RIGHT FACADE (+X): Keeper Wing Walls, Windows, and Pitched Blue-Slate Roof ---
  const wingE = wallFrame(g, 'right', 168);
  const wingF = wallFrame(g, 'front', 138);
  const wingR = wallFrame(g, 'rear', 38);
  for (const [st, u0, u1] of [
    [wingE, 38, 138],
    [wingF, 148, 168],
    [wingR, 148, 168],
  ]) {
    st(u0, 12, 1, u1, 16, 3, P.seawallTrim);
    st(u0, 58, 1, u1, 60, 3, P.cornice);
    st(u0, 75, 1, u1, 77, 3, P.oakDark);
    stampRusticatedBands(st, u0 + 2, u1 - 2, 22, 54, 12, P.ashlarFlat, P.ashlarDeep);
    stampRusticatedBands(st, u0 + 2, u1 - 2, 65, 73, 8, P.ashlarFlat, P.ashlarMid);
  }
  stampQuoins(wingE, 41, 17, 74, 2, P.quoinLight, P.quoinDark);
  stampQuoins(wingE, 135, 17, 74, 2, P.quoinLight, P.quoinDark);
  steppedPier(wingE, { center: 88, base: 12, spring: 56, half: 4, stone: P.pilaster, trim: P.cornice });
  buildArchedWindow(g, 'right', 168, 63, 22, 7, 20, P, glassPanes, true);
  buildArchedWindow(g, 'right', 168, 113, 22, 7, 20, P, glassPanes, true);
  buildArchedWindow(g, 'front', 138, 158, 22, 5, 20, P, glassPanes, false);
  buildArchedWindow(g, 'rear', 38, 158, 22, 5, 20, P, glassPanes, false);

  // Steeply pitched blue-slate gable roof over Keeper Wing (ridge along Z = 35..141, peak at X = 152, y = 104)
  for (let x = 146; x <= 172; x += 1) {
    const dist = Math.abs(x - 152);
    const roofY = Math.max(75, 104 - Math.round(dist * 1.35));
    const lowY = Math.max(74, roofY - 2);
    const col = dist % 4 === 0 ? P.slateLight : (dist % 4 === 2 ? P.slateDeep : P.slate);
    g.box(x, lowY, 35, x, roofY, 141, col);
    // Gable wall infill at front/rear of wing (Z = 38..41 and 135..138)
    if (x >= 148 && x <= 168 && roofY > 78) {
      g.box(x, 78, 38, x, roofY - 1, 41, P.ashlarMid);
      g.box(x, 78, 135, x, roofY - 1, 138, P.ashlarMid);
      g.box(x, roofY - 1, 35, x, roofY + 1, 37, P.oakDark);
      g.box(x, roofY - 1, 139, x, roofY + 1, 141, P.oakDark);
    }
  }
  // Bronze ridge cresting and oak eave rafters along Keeper Wing
  g.box(151, 105, 34, 153, 107, 142, P.ridgeGold, 'forged_metal');
  for (let z = 40; z <= 136; z += 12) {
    g.box(169, 73, z - 1, 172, 76, z + 1, P.oakDark);
    g.box(151, 108, z, 153, 110, z, P.brass, 'forged_metal');
  }
  // East roof dormer window on Keeper Wing (Z = 80..96, y = 84..96)
  g.box(156, 82, 81, 166, 95, 95, P.oakPlank);
  g.clearBox(158, 84, 84, 166, 93, 92);
  g.box(155, 95, 79, 168, 97, 97, P.slateDeep);
  g.box(157, 98, 82, 166, 99, 94, P.slateLight);
  glassPanes.push({
    position: local(164.5, 88.5, 88),
    rotation: [0, Math.PI / 2, 0],
    size: [+(9 * VOXEL).toFixed(4), +(10 * VOXEL).toFixed(4)],
    tint: 0x99bec4,
  });

  // Customs Hall roof terrace stone parapet (y = 104..112)
  for (const [x0, z0, x1, z1] of [
    [24, 148, 148, 152],
    [24, 24, 148, 28],
    [24, 24, 28, 152],
    [144, 24, 148, 152],
  ]) {
    g.box(x0, 104, z0, x1, 110, z1, P.ashlarMid);
    g.box(x0 - 1, 111, z0 - 1, x1 + 1, 112, z1 + 1, P.cornice);
  }
  for (let x = 34; x <= 138; x += 16) {
    g.clearBox(x, 108, 147, x + 7, 113, 154);
    g.clearBox(x, 108, 22, x + 7, 113, 29);
  }
  for (let z = 34; z <= 142; z += 16) {
    g.clearBox(22, 108, z, 29, 113, z + 7);
    if (z < 40 || z > 136) g.clearBox(143, 108, z, 150, 113, z + 7);
  }
}

function buildLighthouseTower(g, P, glassPanes, clothParts) {
  // Stories 3 & 4: Tapering octagonal-on-square lighthouse shaft (y = 102..191)
  g.box(TOWER_CX - 39, 102, TOWER_CZ - 39, TOWER_CX + 39, 113, TOWER_CZ + 39, P.quoinLight);
  g.clearBox(TOWER_CX - 31, 104, TOWER_CZ - 31, TOWER_CX + 31, 113, TOWER_CZ + 31);
  for (let y = 104; y <= 115; y += 1) {
    const r = 40 - Math.floor((y - 104) * 0.25);
    for (let dx = -r; dx <= r; dx += 1) {
      for (let dz = -r; dz <= r; dz += 1) {
        if (!inOctagon(dx, dz, r) && Math.abs(dx) <= 39 && Math.abs(dz) <= 39) {
          g.clearBox(TOWER_CX + dx, y, TOWER_CZ + dz, TOWER_CX + dx, y, TOWER_CZ + dz);
        }
      }
    }
  }

  // Main tapering octagonal shaft (y = 104..191), outer radius 38 -> 29, wall thickness 6
  const radiusAt = (y) => 38 - Math.round(((y - 104) / 87) * 9);
  for (let y = 104; y <= 191; y += 1) {
    const rOut = radiusAt(y);
    const rIn = rOut - 6;
    const isBelt = y === 116 || y === 117 || y === 132 || y === 133 ||
      y === 148 || y === 149 || y === 164 || y === 165 || y === 180 || y === 181;
    const effOut = isBelt ? rOut + 2 : rOut;
    const bandColor = (Math.floor(y / 8) % 2 === 0) ? P.ashlarFlat : P.ashlarMid;

    for (let dx = -effOut; dx <= effOut; dx += 1) {
      for (let dz = -effOut; dz <= effOut; dz += 1) {
        if (!inOctagon(dx, dz, effOut)) continue;
        if (inOctagon(dx, dz, rIn)) continue;
        const ax = Math.abs(dx);
        const az = Math.abs(dz);
        const isCorner = (Math.abs(ax - Math.round(rOut * 0.4142)) <= 1 && az >= rOut - 2) ||
          (Math.abs(az - Math.round(rOut * 0.4142)) <= 1 && ax >= rOut - 2);
        const col = isBelt
          ? P.cornice
          : isCorner
            ? ((Math.floor(y / 8) % 2 === 0) ? P.quoinLight : P.quoinDark)
            : bandColor;
        g.set(TOWER_CX + dx, y, TOWER_CZ + dz, col);
      }
    }
  }

  // Interior timber floor slabs for Story 3 (y=103) and Story 4 (y=147) with spiral stair stairwell cutout
  for (const fy of [103, 147]) {
    const rSlab = radiusAt(fy) - 5;
    for (let dx = -rSlab; dx <= rSlab; dx += 1) {
      for (let dz = -rSlab; dz <= rSlab; dz += 1) {
        if (!inOctagon(dx, dz, rSlab)) continue;
        if (dx * dx + dz * dz <= 18 * 18) continue;
        g.set(TOWER_CX + dx, fy, TOWER_CZ + dz, P.oakPlank);
      }
    }
  }

  // Central stone newel column + walkable spiral stone staircase from Story 1 (y=12) to Story 5 (y=194)
  g.box(TOWER_CX - 3, 12, TOWER_CZ - 3, TOWER_CX + 3, 194, TOWER_CZ + 3, P.quoinLight);
  for (let y = 12; y <= 192; y += 3) {
    const stepIdx = Math.floor((y - 12) / 3);
    const angle = stepIdx * 0.34;
    for (let rad = 4; rad <= 16; rad += 1) {
      for (let da = -0.15; da <= 0.15; da += 0.075) {
        const sx = Math.round(TOWER_CX + Math.cos(angle + da) * rad);
        const sz = Math.round(TOWER_CZ + Math.sin(angle + da) * rad);
        g.box(sx, y, sz, sx, y + 1, sz, P.ashlarMid);
      }
    }
  }

  // Cardinal arched watch windows on Story 3 (y=120..138) and Story 4 (y=156..174)
  for (const wy of [120, 156]) {
    const rFace = radiusAt(wy + 8);
    buildArchedWindow(g, 'front', TOWER_CZ + rFace, TOWER_CX, wy, 5, wy - 2, P, glassPanes, false);
    buildArchedWindow(g, 'rear', TOWER_CZ - rFace, TOWER_CX, wy, 5, wy - 2, P, glassPanes, false);
    buildArchedWindow(g, 'left', TOWER_CX - rFace, TOWER_CZ, wy, 5, wy - 2, P, glassPanes, false);
    buildArchedWindow(g, 'right', TOWER_CX + rFace, TOWER_CZ, wy, 5, wy - 2, P, glassPanes, false);
  }

  // Nautical signal flagstaffs with wind-animated pennants on Story 4 flanks
  for (const [sign, tint, phase] of [
    [-1, P.pal.bannerAccent, 0.6],
    [1, P.pal.awningA, 2.1],
  ]) {
    const r4 = radiusAt(172);
    const xBase = TOWER_CX + sign * r4;
    const xTip = TOWER_CX + sign * (r4 + 12);
    g.box(Math.min(xBase, xTip), 172, TOWER_CZ - 1, Math.max(xBase, xTip), 173, TOWER_CZ + 1, P.bronzeFlat, 'forged_metal');
    clothParts.push({
      position: local(xBase + sign * 8, 164, TOWER_CZ),
      rotation: [0, Math.PI / 2, 0],
      size: [0.64, 1.44],
      tint,
      pin: 'top',
      amplitude: 0.09,
      phase,
    });
  }
}

function buildWatchGalleryAndLantern(g, P, glassPanes) {
  // Corbelled stone-and-iron watch gallery flaring out from R = 29 to R = 37 (y = 186..196)
  for (let y = 186; y <= 194; y += 1) {
    const t = (y - 186) / 8;
    const rOut = Math.round(29 + t * 8);
    const isCorbelTier = y < 192;
    for (let dx = -rOut; dx <= rOut; dx += 1) {
      for (let dz = -rOut; dz <= rOut; dz += 1) {
        if (!inOctagon(dx, dz, rOut)) continue;
        if (y < 193 && inOctagon(dx, dz, 22)) continue;
        if (isCorbelTier && !inOctagon(dx, dz, rOut - 3)) {
          if (((dx + dz) & 3) < 2) continue;
        }
        const col = y >= 193 ? P.cornice : (y % 2 === 0 ? P.quoinLight : P.quoinDark);
        g.set(TOWER_CX + dx, y, TOWER_CZ + dz, col);
      }
    }
  }
  // Stairwell hatch opening into lantern room floor (y = 193..194)
  g.clearBox(TOWER_CX - 12, 193, TOWER_CZ + 4, TOWER_CX - 2, 194, TOWER_CZ + 13);

  // Forged dark-iron and bronze perimeter balustrade around watch gallery (y = 195..204, R = 36)
  const rRail = 36;
  for (let dx = -rRail; dx <= rRail; dx += 1) {
    for (let dz = -rRail; dz <= rRail; dz += 1) {
      if (!inOctagon(dx, dz, rRail) || inOctagon(dx, dz, rRail - 2)) continue;
      g.set(TOWER_CX + dx, 195, TOWER_CZ + dz, P.iron, 'forged_metal');
      g.set(TOWER_CX + dx, 203, TOWER_CZ + dz, P.bronzeFlat, 'forged_metal');
      g.set(TOWER_CX + dx, 204, TOWER_CZ + dz, P.brass, 'forged_metal');
      if ((Math.abs(dx) + Math.abs(dz)) % 6 === 0) {
        g.box(TOWER_CX + dx, 196, TOWER_CZ + dz, TOWER_CX + dx, 202, TOWER_CZ + dz, P.iron, 'forged_metal');
      }
    }
  }

  // Octagonal Fresnel Lantern Drum: masonry & bronze dado (y = 195..202, R = 25)
  const rLantern = 25;
  for (let y = 195; y <= 202; y += 1) {
    for (let dx = -rLantern; dx <= rLantern; dx += 1) {
      for (let dz = -rLantern; dz <= rLantern; dz += 1) {
        if (!inOctagon(dx, dz, rLantern) || inOctagon(dx, dz, rLantern - 3)) continue;
        const col = y >= 201 ? P.bronzeFlat : P.quoinDark;
        const mat = y >= 201 ? 'forged_metal' : 1;
        g.set(TOWER_CX + dx, y, TOWER_CZ + dz, col, mat);
      }
    }
  }
  // Access doorway out onto watch gallery (+Z face)
  g.clearBox(TOWER_CX - 5, 195, TOWER_CZ + 20, TOWER_CX + 5, 214, TOWER_CZ + 27);

  // 8 forged-bronze corner mullions for the tall glazed Fresnel lantern (y = 203..224)
  const octCorner = Math.round(rLantern * 0.4142);
  const corners = [
    [rLantern, octCorner], [octCorner, rLantern],
    [-octCorner, rLantern], [-rLantern, octCorner],
    [-rLantern, -octCorner], [-octCorner, -rLantern],
    [octCorner, -rLantern], [rLantern, -octCorner],
  ];
  for (const [cx, cz] of corners) {
    g.box(TOWER_CX + cx - 1, 203, TOWER_CZ + cz - 1, TOWER_CX + cx + 1, 224, TOWER_CZ + cz + 1, P.bronzeFlat, 'forged_metal');
  }
  // Horizontal brass astragal ring mid-height (y = 213) and cornice ring (y = 225..227)
  for (let dx = -rLantern - 2; dx <= rLantern + 2; dx += 1) {
    for (let dz = -rLantern - 2; dz <= rLantern + 2; dz += 1) {
      if (inOctagon(dx, dz, rLantern) && !inOctagon(dx, dz, rLantern - 2)) {
        g.set(TOWER_CX + dx, 213, TOWER_CZ + dz, P.brass, 'forged_metal');
      }
      if (inOctagon(dx, dz, rLantern + 2) && !inOctagon(dx, dz, rLantern - 3)) {
        g.box(TOWER_CX + dx, 225, TOWER_CZ + dz, TOWER_CX + dx, 227, TOWER_CZ + dz, P.bronzeFlat, 'forged_metal');
      }
    }
  }

  // 8 multi-faceted Fresnel lantern glassPanes around octagonal drum
  const faceW = +(2 * octCorner * VOXEL).toFixed(4);
  const faceH = +(22 * VOXEL).toFixed(4);
  const lanternMidY = 213.5;
  const faceDist = rLantern - 0.5;
  for (let i = 0; i < 8; i += 1) {
    const theta = (i * Math.PI) / 4;
    const gx = TOWER_CX + Math.sin(theta) * faceDist;
    const gz = TOWER_CZ + Math.cos(theta) * faceDist;
    glassPanes.push({
      position: local(gx, lanternMidY, gz),
      rotation: [0, theta, 0],
      size: [faceW, faceH],
      tint: 0xd9f0f2,
    });
  }

  // Glowing multi-tiered brass and crystal Fresnel Lens assembly inside lantern room
  g.box(TOWER_CX - 6, 195, TOWER_CZ - 6, TOWER_CX + 6, 202, TOWER_CZ + 6, P.bronzeFlat, 'forged_metal');
  for (let y = 203; y <= 220; y += 1) {
    const dy = (y - 211.5) / 9;
    const rLens = Math.max(4, Math.round(10 * Math.sqrt(Math.max(0.15, 1 - dy * dy * 0.72))));
    const isBrassRing = y === 203 || y === 207 || y === 211 || y === 215 || y === 220;
    for (let dx = -rLens; dx <= rLens; dx += 1) {
      for (let dz = -rLens; dz <= rLens; dz += 1) {
        if (dx * dx + dz * dz > rLens * rLens) continue;
        if (isBrassRing && dx * dx + dz * dz >= (rLens - 2) * (rLens - 2)) {
          g.set(TOWER_CX + dx, y, TOWER_CZ + dz, P.brass, 'forged_metal');
        } else {
          const col = Math.abs(y - 211.5) < 4 ? P.lanternCore : P.hearthGlow;
          g.set(TOWER_CX + dx, y, TOWER_CZ + dz, col, 'emissive_glass');
        }
      }
    }
  }
}

function buildCupolaAndSpire(g, P) {
  // Ribbed verdigris-bronze cupola (y = 228..243), tapering from R = 26 to R = 4
  for (let y = 228; y <= 243; y += 1) {
    const t = (y - 228) / 15;
    const rOut = Math.max(4, Math.round(26 * Math.cos(t * Math.PI * 0.46)));
    const rIn = Math.max(0, rOut - 3);
    for (let dx = -rOut; dx <= rOut; dx += 1) {
      for (let dz = -rOut; dz <= rOut; dz += 1) {
        if (!inOctagon(dx, dz, rOut)) continue;
        if (rIn > 0 && inOctagon(dx, dz, rIn)) continue;
        const onRib = Math.abs(dx) <= 1 || Math.abs(dz) <= 1 || Math.abs(Math.abs(dx) - Math.abs(dz)) <= 1;
        const col = onRib ? P.brass : P.verdigrisTex(TOWER_CX + dx, y, TOWER_CZ + dz);
        const mat = onRib ? 'forged_metal' : 1;
        g.set(TOWER_CX + dx, y, TOWER_CZ + dz, col, mat);
      }
    }
  }

  // Finial sphere (y = 244..247) and slender forged-bronze spire weathervane (y = 248..254)
  g.ellipsoid(TOWER_CX, 245, TOWER_CZ, 3.5, 2.5, 3.5, P.brass, 'forged_metal');
  g.box(TOWER_CX, 248, TOWER_CZ, TOWER_CX, 254, TOWER_CZ, P.bronzeFlat, 'forged_metal');
  g.box(TOWER_CX - 6, 251, TOWER_CZ, TOWER_CX + 6, 251, TOWER_CZ, P.brass, 'forged_metal');
  g.box(TOWER_CX, 251, TOWER_CZ - 5, TOWER_CX, 251, TOWER_CZ + 5, P.brass, 'forged_metal');
  g.box(TOWER_CX + 2, 252, TOWER_CZ, TOWER_CX + 7, 253, TOWER_CZ, P.brass, 'forged_metal');
}

function _s2w6BaseBuild(ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL);
  const P = makePainters();
  const glassPanes = [];
  const clothParts = [];

  buildSeawallPlinth(g, P);
  buildCustomsHallAndWing(g, P, glassPanes, clothParts);
  buildLighthouseTower(g, P, glassPanes, clothParts);
  buildWatchGalleryAndLantern(g, P, glassPanes);
  buildCupolaAndSpire(g, P);

  return finish(entryId, g, ctx, {
    facadePlan,
    interiorMeta,
    glassPanes,
    clothParts,
    groundOffsetY: 0,
  });
}

// [s2w6-upgrade] Pure-data Wave 6 interface upgrade (zero geometry rewrite)
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0.96,"z":7.31},"yaw":0},"contactLocal":{"position":{"x":0,"y":0.96,"z":6.41},"yaw":0},"exitLocal":{"position":{"x":0,"y":0.96,"z":7.31},"yaw":3.1416}},{"id":"sock_primary_work_station","kind":"station","approachLocal":{"position":{"x":-1.4448,"y":0.96,"z":-0.234},"yaw":3.1416},"contactLocal":{"position":{"x":-1.4448,"y":0.96,"z":-0.984},"yaw":3.1416},"exitLocal":{"position":{"x":-1.4448,"y":0.96,"z":-0.234},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":1.4448,"y":0.96,"z":-0.4808},"yaw":3.1416},"contactLocal":{"position":{"x":1.4448,"y":0.96,"z":-1.1808},"yaw":3.1416},"exitLocal":{"position":{"x":1.4448,"y":0.96,"z":-0.4808},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":2.36,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":2.36,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":2.36,"z":0.65},"yaw":3.1416}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0.96,6.41]},{"id":"primary_work_station","kind":"station","socket":"sock_primary_work_station","at":[-1.4448,0.96,-0.984],"domain":"cooking"},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[1.4448,0.96,-1.1808],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,2.36,0]}]});
export const kineticParts = Object.freeze([]);
const _S2W6_FLOORS = Object.freeze([0,1]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[14.56,21.2,13.92],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.9281,1,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-2.5098,1,0],"yaw":0,"sizeM":[0.93,4.2,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-2.9281,1,0],"yaw":0,"sizeM":[0.93,4.2,3.27],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.85,"points":[[0,0,-1.15],[0,4,1.15]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_hearth_hall","floorId":0,"kind":"hall","x":-2.5098,"z":0,"hx":2.719,"hz":4.9856,"floorY":1,"ceiling":3.85},{"roomId":"f0_pantry_store","floorId":0,"kind":"storage","x":2.759,"z":0,"hx":2.4698,"hz":4.9856,"floorY":1,"ceiling":3.85},{"roomId":"f1_sleeping_loft","floorId":1,"kind":"storage","x":-2.5098,"z":0,"hx":2.719,"hz":4.9856,"floorY":5,"ceiling":3.25},{"roomId":"f1_solar_room","floorId":1,"kind":"bedroom","x":2.759,"z":0,"hx":2.4698,"hz":4.9856,"floorY":5,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_hearth_hall","to":"f0_pantry_store","points":[[-1.1503,1,0],[1.5241,1,0]]},{"id":"door_plan_primary_f1","kind":"doorway","from":"f1_sleeping_loft","to":"f1_solar_room","points":[[-1.1503,5,0],[1.5241,5,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_hearth_hall","to":"f1_sleeping_loft"}],"targets":[{"id":"target_f0_hearth_hall","kind":"room","at":[-2.5098,1,0]},{"id":"target_f0_pantry_store","kind":"room","at":[2.759,1,0]},{"id":"target_f1_sleeping_loft","kind":"room","at":[-2.5098,5,0]},{"id":"target_f1_solar_room","kind":"room","at":[2.759,5,0]}],"parts":[{"id":"finish_trim","roomId":"f0_hearth_hall"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.85,"points":[[0,0,-1.15],[0,4,1.15]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_hearth_hall","floorId":0,"kind":"hall","x":-2.9281,"z":0,"hx":2.3007,"hz":4.9856,"floorY":1,"ceiling":3.85},{"roomId":"f0_pantry_store","floorId":0,"kind":"storage","x":2.3406,"z":0,"hx":2.8882,"hz":4.9856,"floorY":1,"ceiling":3.85},{"roomId":"f1_sleeping_loft","floorId":1,"kind":"storage","x":-2.9281,"z":0,"hx":2.3007,"hz":4.9856,"floorY":5,"ceiling":3.25},{"roomId":"f1_solar_room","floorId":1,"kind":"bedroom","x":2.3406,"z":0,"hx":2.8882,"hz":4.9856,"floorY":5,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_hearth_hall","to":"f0_pantry_store","points":[[-1.7777,1,0],[0.8965,1,0]]},{"id":"door_plan_alt_f1","kind":"doorway","from":"f1_sleeping_loft","to":"f1_solar_room","points":[[-1.7777,5,0],[0.8965,5,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_hearth_hall","to":"f1_sleeping_loft"}],"targets":[{"id":"target_f0_hearth_hall","kind":"room","at":[-2.9281,1,0]},{"id":"target_f0_pantry_store","kind":"room","at":[2.3406,1,0]},{"id":"target_f1_sleeping_loft","kind":"room","at":[-2.9281,5,0]},{"id":"target_f1_solar_room","kind":"room","at":[2.3406,5,0]}],"parts":[{"id":"finish_trim","roomId":"f0_hearth_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};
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
