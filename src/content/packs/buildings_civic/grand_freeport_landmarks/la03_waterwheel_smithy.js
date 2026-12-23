/**
 * @file src/content/packs/buildings_civic/grand_freeport_landmarks/la03_waterwheel_smithy.js
 * Skill 15 Mastercraft standalone building module for LA03 Grand Freeport Landmarks:
 * `c9_fpt_waterwheel_master_smithy` (水轮大匠铁坊 / Waterwheel Master Blacksmith Forge).
 *
 * Greysail Grand Freeport artisan-row masterwork smithy featuring a deeply carved
 * timber-and-iron overshot waterwheel along the west flank above a recessed stone
 * millrace flume cavity (waterCavities), twin towering firebrick blast-furnace chimneys
 * with true hollow vertical flue shafts from hearth to crown (flueChannels), a pitched
 * terracotta monitor roof with vented ridge louvers, an open arched front anvil porch
 * (>= 2.6m x 3.3m), mullioned workshop windows (glassPanes), guild smithy pennants
 * (clothParts), and a true two-story walkable interior.
 */

import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { FREEPORT_DISTRICT_PALETTES } from './freeportLandmarkSpecs.js';

export const entryId = 'c9_fpt_waterwheel_master_smithy';

const VOXEL_M = 1 / 16;
const DIM_X = 212;
const DIM_Y = 180;
const DIM_Z = 182;

// Fixed outer plinth bounds X=4..207, Z=4..177 guarantee exact bottom-center pivot at (106, 0, 91).
const PLINTH_X0 = 4;
const PLINTH_X1 = 207;
const PLINTH_Z0 = 4;
const PLINTH_Z1 = 177;
const ORIGIN_X = (PLINTH_X0 + PLINTH_X1 + 1) * 0.5; // 106
const ORIGIN_Z = (PLINTH_Z0 + PLINTH_Z1 + 1) * 0.5; // 91

const GRADE = 8;
const FLOOR2_Y = 72;
const PLATE = 124;

// Main building wall planes (leaves west flank X=4..31 for waterwheel & millrace flume,
// rear Z=4..27 for blast-furnace chimneys, front Z=153..177 for arched anvil porch).
const A = 32;
const B = 196;
const C = 28;
const D = 152;
const MAIN_CX = 114;
const MAIN_CZ = 90;

// Overshot waterwheel center on west flank
const WHEEL_CY = 46;
const WHEEL_CZ = 90;
const WHEEL_R_OUTER = 31;
const WHEEL_R_INNER = 23;
const WHEEL_R_HUB = 7;

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D,
  grade: GRADE,
  plate: PLATE,
});

const round4 = (n) => Math.round(n * 10000) / 10000;

function localPos(x, y, z) {
  return [
    round4((x - ORIGIN_X) * VOXEL_M),
    round4(y * VOXEL_M),
    round4((z - ORIGIN_Z) * VOXEL_M),
  ];
}

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([
    round4((FLOOR2_Y - GRADE) * VOXEL_M),
    round4((PLATE - FLOOR2_Y) * VOXEL_M),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'ground_forge_hall',
      name: 'Master Blast-Furnace Forge Hall',
      floor: 0,
      boundsVoxels: Object.freeze({ x0: 38, y0: 9, z0: 34, x1: 190, y1: 67, z1: 146 }),
    }),
    Object.freeze({
      id: 'armor_finishing_loft',
      name: 'West Armor-Finishing Workshop',
      floor: 1,
      boundsVoxels: Object.freeze({ x0: 38, y0: 72, z0: 34, x1: 103, y1: 123, z1: 146 }),
    }),
    Object.freeze({
      id: 'luthier_craft_loft',
      name: 'East Luthier and Inlay Loft',
      floor: 1,
      boundsVoxels: Object.freeze({ x0: 108, y0: 72, z0: 34, x1: 190, y1: 123, z1: 146 }),
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'east_workshop_stair',
      fromFloor: 0,
      toFloor: 1,
      boundsVoxels: Object.freeze({ x0: 166, y0: 9, z0: 84, x1: 189, y1: 72, z1: 142 }),
      direction: '-z',
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'front_anvil_porch_arch',
      face: 'front',
      floor: 0,
      clearWidthMeters: round4(45 * VOXEL_M),
      clearHeightMeters: round4(56 * VOXEL_M),
      boundsVoxels: Object.freeze({ x0: 92, y0: 9, z0: 152, x1: 136, y1: 64, z1: 175 }),
    }),
    Object.freeze({
      id: 'front_forge_portal',
      face: 'front',
      floor: 0,
      clearWidthMeters: round4(45 * VOXEL_M),
      clearHeightMeters: round4(56 * VOXEL_M),
      boundsVoxels: Object.freeze({ x0: 92, y0: 9, z0: 146, x1: 136, y1: 64, z1: 154 }),
    }),
    Object.freeze({
      id: 'rear_coal_yard_door',
      face: 'rear',
      floor: 0,
      clearWidthMeters: round4(25 * VOXEL_M),
      clearHeightMeters: round4(44 * VOXEL_M),
      boundsVoxels: Object.freeze({ x0: 102, y0: 9, z0: 24, x1: 126, y1: 52, z1: 34 }),
    }),
    Object.freeze({
      id: 'loft_partition_arch',
      face: 'interior',
      floor: 1,
      clearWidthMeters: round4(25 * VOXEL_M),
      clearHeightMeters: round4(42 * VOXEL_M),
      boundsVoxels: Object.freeze({ x0: 103, y0: 72, z0: 114, x1: 108, y1: 113, z1: 138 }),
    }),
  ]),
  waterCavities: Object.freeze([
    Object.freeze({
      id: 'west_tailrace_millrace_flume',
      kind: 'millrace_flume',
      bedY: round4(4 * VOXEL_M),
      lipY: round4(11 * VOXEL_M),
      surfaceY: round4(8.5 * VOXEL_M),
      boundsVoxels: Object.freeze({ x0: 8, y0: 4, z0: 28, x1: 27, y1: 11, z1: 152 }),
      min: Object.freeze(localPos(8, 4, 28)),
      max: Object.freeze(localPos(28, 12, 153)),
    }),
    Object.freeze({
      id: 'west_headrace_aqueduct_spout',
      kind: 'headrace_spout',
      bedY: round4(82 * VOXEL_M),
      lipY: round4(86 * VOXEL_M),
      surfaceY: round4(84.5 * VOXEL_M),
      spoutTipPos: Object.freeze(localPos(18, 82, 86)),
      boundsVoxels: Object.freeze({ x0: 15, y0: 82, z0: 26, x1: 21, y1: 86, z1: 86 }),
      min: Object.freeze(localPos(15, 82, 26)),
      max: Object.freeze(localPos(22, 87, 87)),
    }),
  ]),
  flueChannels: Object.freeze([
    Object.freeze({
      id: 'west_blast_furnace_flue',
      boundsVoxels: Object.freeze({ x0: 73, y0: 14, z0: 23, x1: 79, y1: 178, z1: 29 }),
      hearthFloors: Object.freeze([0]),
    }),
    Object.freeze({
      id: 'east_blast_furnace_flue',
      boundsVoxels: Object.freeze({ x0: 145, y0: 14, z0: 23, x1: 151, y1: 178, z1: 29 }),
      hearthFloors: Object.freeze([0]),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '水轮大匠铁坊',
  nameEn: 'Waterwheel Master Blacksmith Forge',
  category: 'building',
  baseClass: 'ArchitecturalBuildingBase',
  districtId: 'freeport_artisan_masterwork_row',
  paletteKey: 'artisan_terracotta_glass',
  silhouetteType: 'waterwheel_forge',
  stories: 2,
  footprintW: 12.6,
  footprintD: 10.8,
  wallHeightM: 7.8,
  doorClearWidthM: 2.6,
  doorClearHeightM: 3.3,
  voxelSizeMeters: VOXEL_M,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
});

function shiftHex(hex, delta) {
  const r = Math.max(0, Math.min(255, ((hex >> 16) & 255) + delta));
  const g = Math.max(0, Math.min(255, ((hex >> 8) & 255) + delta));
  const b = Math.max(0, Math.min(255, (hex & 255) + delta));
  return (r << 16) | (g << 8) | b;
}

// Broad-course ashlar painter: crisp masonry coursing that greedy-meshes cleanly
function makeBroadAshlarPainter(hex) {
  const tones = [shiftHex(hex, -14), hex, shiftHex(hex, 10)];
  return (x, y, z) => {
    const course = Math.floor(y / 8);
    const block = Math.floor((x + z + (course % 2) * 10) / 20);
    return tones[((block * 3 + course) % 3 + 3) % 3];
  };
}

// Warm kiln-fired firebrick painter for blast-furnace chimneys
function makeFirebrickPainter(baseHex, sootHex) {
  const a = shiftHex(baseHex, -12);
  const b = baseHex;
  const c = shiftHex(baseHex, 14);
  return (x, y, z) => {
    if (y > 162 && ((x + z + y) % 5 === 0)) return sootHex;
    const course = Math.floor(y / 4);
    const brick = Math.floor((x + z + (course % 2) * 4) / 8);
    const idx = ((brick * 5 + course) % 3 + 3) % 3;
    return idx === 0 ? a : idx === 1 ? b : c;
  };
}

// Terracotta roof tile painter with clean horizontal rows
function makeTerracottaPainter(hex) {
  const dark = shiftHex(hex, -14);
  const mid = hex;
  const light = shiftHex(hex, 12);
  return (x, y, _z) => {
    const row = Math.floor(y / 3) % 2;
    const col = Math.floor((x + row * 4) / 8) % 3;
    return col === 0 ? dark : col === 1 ? mid : light;
  };
}

function makePainters() {
  const pal = FREEPORT_DISTRICT_PALETTES.artisan_terracotta_glass;
  return {
    pal,
    plinthDark: makeBroadAshlarPainter(pal.foundationA),
    plinthMid: makeBroadAshlarPainter(pal.foundationB),
    plinthTrim: pal.foundationTrim,
    mossA: pal.tideMossA,
    mossB: pal.tideMossB,
    wall: makeBroadAshlarPainter(pal.wallPrimary),
    wallMid: makeBroadAshlarPainter(pal.wallSecondary),
    wallShade: pal.wallTertiary,
    wallShadow: pal.wallShadow,
    plaster: paint('plaster', pal.wallPrimary),
    quoinDark: pal.quoinDark,
    quoinLight: pal.quoinLight,
    pilaster: pal.pilasterStone,
    cornice: pal.corniceTrim,
    oak: paint('timber', pal.timberFrame),
    oakFlat: pal.timberFrame,
    plank: paint('timber', pal.timberPlank),
    plankFlat: pal.timberPlank,
    plankLight: pal.timberLight,
    shutter: pal.shutterHex,
    roof: makeTerracottaPainter(pal.roofPrimary),
    roofSub: pal.roofSecondary,
    roofLight: pal.roofLight,
    roofDark: pal.roofDark,
    ridge: pal.roofRidge,
    firebrick: makeFirebrickPainter(pal.roofPrimary, pal.roofDark),
    firebrickDark: pal.roofSecondary,
    iron: pal.metalDark,
    ironGrain: paint('metal', pal.metalDark),
    bronze: pal.bronzeMid,
    bronzeBright: pal.bronzeBright,
    verdigris: pal.verdigrisHex,
    bannerRed: pal.bannerAccent,
    bannerPlum: pal.awningA,
    bannerIvory: pal.awningB,
    emberGlow: pal.windowGlow,
    lanternGlow: pal.lanternCore,
  };
}

function stampRusticatedCourse(stamp, u0, u1, y0, y1, P) {
  for (let y = y0; y <= y1; y += 8) {
    const top = Math.min(y1, y + 6);
    const col = ((y - y0) / 8) % 2 === 0 ? P.wall : P.wallMid;
    stamp(u0, y + 1, 1, u1, top, 2, col);
  }
}

function stampHalfTimberPanel(stamp, u0, u1, y0, y1, P) {
  // Heavy ship-oak posts, horizontal girts, and stepped diagonal braces projecting +2 voxels
  stamp(u0, y0, 0, u0 + 3, y1, 2, P.oakFlat);
  stamp(u1 - 3, y0, 0, u1, y1, 2, P.oakFlat);
  stamp(u0, y0, 0, u1, y0 + 3, 2, P.oakFlat);
  stamp(u0, y1 - 3, 0, u1, y1, 2, P.oakFlat);
  const yMid = Math.floor((y0 + y1) * 0.5);
  stamp(u0, yMid - 1, 0, u1, yMid + 1, 2, P.oakFlat);
  const spanU = u1 - u0;
  const spanY = yMid - y0;
  const steps = Math.max(4, Math.min(10, Math.floor(spanU / 3)));
  for (let i = 1; i < steps; i += 1) {
    const t = i / steps;
    const bu = Math.round(u0 + 3 + t * Math.max(1, spanU * 0.42 - 3));
    const by = Math.round(y0 + 3 + t * Math.max(1, spanY - 4));
    stamp(bu - 1, by - 1, 1, bu + 1, by + 1, 2, P.oakFlat);
    const buR = Math.round(u1 - 3 - t * Math.max(1, spanU * 0.42 - 3));
    stamp(buR - 1, by - 1, 1, buR + 1, by + 1, 2, P.oakFlat);
  }
}

function stampQuoins(g, cx, cz, sx, sz, y0, y1, P) {
  for (let y = y0; y <= y1; y += 6) {
    const idx = Math.floor((y - y0) / 6);
    const longX = idx % 2 === 0;
    const lenX = longX ? 8 : 5;
    const lenZ = longX ? 5 : 8;
    const xA = sx < 0 ? cx - 2 : cx - lenX + 1;
    const xB = sx < 0 ? cx + lenX - 1 : cx + 2;
    const zA = sz < 0 ? cz - 2 : cz - lenZ + 1;
    const zB = sz < 0 ? cz + lenZ - 1 : cz + 2;
    const col = idx % 2 === 0 ? P.quoinLight : P.quoinDark;
    g.box(xA, y, zA, xB, Math.min(y1, y + 4), zB, col);
  }
}

function stampWallLantern(g, x, y, z, dirX, dirZ, P) {
  // Forged-iron wall bracket with warm glowing smithy lantern
  const bx0 = Math.min(x, x + dirX * 5);
  const bx1 = Math.max(x, x + dirX * 5);
  const bz0 = Math.min(z, z + dirZ * 5);
  const bz1 = Math.max(z, z + dirZ * 5);
  g.box(bx0, y + 5, bz0, bx1, y + 6, bz1, P.iron, 'forged_metal');
  g.box(x - 2, y + 3, z - 2, x + 2, y + 4, z + 2, P.iron, 'forged_metal');
  g.box(x - 1, y, z - 1, x + 1, y + 2, z + 1, P.lanternGlow, 'emissive_lamp');
  g.box(x - 2, y - 1, z - 2, x + 2, y - 1, z + 2, P.bronze, 'forged_metal');
}

function stampWorkshopWindow(g, face, plane, uCenter, yBase, height, halfW, isSide, sign, P, glassPanes) {
  const stamp = wallFrame(g, face, plane);
  // Clear through 6-voxel wall thickness
  if (isSide) {
    const x0 = Math.min(plane - sign * 6, plane + sign * 2);
    const x1 = Math.max(plane - sign * 6, plane + sign * 2);
    g.clearBox(x0, yBase, uCenter - halfW, x1, yBase + height, uCenter + halfW);
  } else {
    const z0 = Math.min(plane - sign * 6, plane + sign * 2);
    const z1 = Math.max(plane - sign * 6, plane + sign * 2);
    g.clearBox(uCenter - halfW, yBase, z0, uCenter + halfW, yBase + height, z1);
  }

  // Projecting stone sill + twin corbel brackets
  stamp(uCenter - halfW - 3, yBase - 3, -2, uCenter + halfW + 3, yBase - 1, 4, P.cornice);
  for (const du of [-halfW - 1, halfW + 1]) {
    stamp(uCenter + du - 1, yBase - 6, 1, uCenter + du + 1, yBase - 4, 3, P.quoinLight);
  }

  // Heavy timber jambs + molded stone lintel hood
  for (const s of [-1, 1]) {
    stamp(uCenter + s * (halfW + 1), yBase, -3, uCenter + s * (halfW + 2), yBase + height + 1, 3, P.oakFlat);
  }
  stamp(uCenter - halfW - 3, yBase + height + 1, -2, uCenter + halfW + 3, yBase + height + 3, 4, P.cornice);
  stamp(uCenter - halfW - 1, yBase + height + 4, 0, uCenter + halfW + 1, yBase + height + 5, 3, P.quoinLight);

  // Recessed forged-iron workshop mullions (vertical bars + transoms)
  for (let du = -halfW + 3; du <= halfW - 3; du += 4) {
    stamp(uCenter + du, yBase, -2, uCenter + du, yBase + height, -1, P.iron, 'forged_metal');
  }
  for (const dy of [Math.floor(height * 0.35), Math.floor(height * 0.7)]) {
    stamp(uCenter - halfW, yBase + dy, -2, uCenter + halfW, yBase + dy, -1, P.bronze, 'forged_metal');
  }

  // Register translucent workshop glassPane seated at d = -3
  const wM = round4((halfW * 2 + 1) * VOXEL_M);
  const hM = round4((height + 1) * VOXEL_M);
  const yMid = yBase + height * 0.5;
  if (isSide) {
    glassPanes.push({
      position: localPos(plane - sign * 3, yMid, uCenter),
      rotation: [0, Math.PI * 0.5, 0],
      size: [wM, hM],
      tint: 0x9ab8b5,
    });
  } else {
    glassPanes.push({
      position: localPos(uCenter, yMid, plane - sign * 3),
      size: [wM, hM],
      tint: 0x9ab8b5,
    });
  }
}

function stampBlastChimney(g, cx, cz, P) {
  // Lower massive stone/firebrick furnace breast (y = 0..124)
  g.box(cx - 9, 0, cz - 8, cx + 9, GRADE, cz + 8, P.plinthDark);
  g.box(cx - 9, GRADE + 1, cz - 8, cx + 9, 72, cz + 8, P.firebrick);
  // Stepped mid-height shoulder (y = 73..128)
  g.box(cx - 10, 72, cz - 9, cx + 10, 74, cz + 9, P.cornice);
  g.box(cx - 8, 75, cz - 7, cx + 8, 128, cz + 7, P.firebrick);
  // Upper chimney stack rising high above terracotta roof (y = 129..172)
  g.box(cx - 9, 127, cz - 8, cx + 9, 129, cz + 8, P.cornice);
  g.box(cx - 7, 130, cz - 6, cx + 7, 171, cz + 6, P.firebrick);
  // Corbeled firebrick & stone crown (y = 172..176)
  g.box(cx - 9, 172, cz - 8, cx + 9, 174, cz + 8, P.cornice);
  g.box(cx - 8, 175, cz - 7, cx + 8, 176, cz + 7, P.quoinDark);
  // Forged iron tension bands & bronze corner plates up the chimney stack
  for (const by of [36, 56, 92, 112, 144, 160]) {
    const hw = by < 72 ? 10 : by < 128 ? 9 : 8;
    const hd = by < 72 ? 9 : by < 128 ? 8 : 7;
    g.box(cx - hw, by, cz - hd, cx + hw, by + 1, cz + hd, P.iron, 'forged_metal');
    g.box(cx - hw, by - 1, cz - hd, cx - hw + 1, by + 2, cz - hd + 1, P.bronze, 'forged_metal');
    g.box(cx + hw - 1, by - 1, cz - hd, cx + hw, by + 2, cz - hd + 1, P.bronze, 'forged_metal');
  }
  // Iron spark-arrestor crown posts (keeping top flue mouth completely open)
  for (const sx of [-6, 6]) {
    for (const sz of [-5, 5]) {
      g.box(cx + sx, 177, cz + sz, cx + sx, 178, cz + sz, P.iron, 'forged_metal');
    }
  }
  // TRUE hollow vertical flue shaft from ground hearth (y = 14) straight out chimney crown (y = 178)
  g.clearBox(cx - 3, 14, cz - 3, cx + 3, 178, cz + 3);
  // Ground-floor forge hearth firebox opening facing +z into the forge hall
  g.clearBox(cx - 5, GRADE + 4, cz + 2, cx + 5, GRADE + 26, cz + 12);
  // Hearth brick bed & glowing forged coal embers below the open flue throat
  g.box(cx - 6, GRADE + 1, cz - 4, cx + 6, GRADE + 5, cz + 10, P.quoinDark);
  g.box(cx - 4, GRADE + 6, cz - 2, cx + 4, GRADE + 7, cz + 6, P.emberGlow, 'emissive_lamp');
  // Stepped projecting interior forge hood (z = cz+8..cz+14, y = 34..66)
  for (let i = 0; i < 4; i += 1) {
    const y0 = 34 + i * 8;
    const y1 = Math.min(66, y0 + 7);
    const zOut = cz + 14 - i * 2;
    g.box(cx - 8 + i, y0, cz + 6, cx + 8 - i, y1, zOut, i % 2 === 0 ? P.quoinDark : P.firebrickDark);
  }
  // Keep inner throat beneath hood open to the flue
  g.clearBox(cx - 3, 14, cz - 3, cx + 3, 178, cz + 3);
}

function buildWaterwheelAndMillrace(g, P) {
  // 1. Recessed Stone Millrace Flume Cavity along the West Flank (X=4..31, Z=26..154)
  // Solid grounded stone flume bed (y = 0..3)
  g.box(PLINTH_X0, 0, 26, A, 3, 154, P.plinthDark);
  // Outer stone retaining wall along X=4..7 (y = 0..11) with damp tide-moss accents
  g.box(PLINTH_X0, 0, 26, 7, 11, 154, P.plinthMid);
  g.box(PLINTH_X0, 11, 26, 7, 12, 154, P.plinthTrim);
  // Inner foundation splash curb along X=28..31 (y = 0..12)
  g.box(28, 0, 26, A, 12, 154, P.plinthDark);
  // Clear recessed tailrace flume cavity (X=8..27, Y=4..14, Z=28..152) - NO flat painted water!
  g.clearBox(8, 4, 28, 27, 14, 152);
  // Arched stone sluice gates at north (z=26..28) and south (z=152..154) ends of flume
  for (const sz of [26, 152]) {
    g.box(PLINTH_X0, 0, sz, A, 18, sz + 2, P.plinthMid);
    g.clearBox(10, 4, sz, 25, 13, sz + 2);
    // Iron sluice bars across channel mouth
    for (let x = 12; x <= 23; x += 3) {
      g.box(x, 4, sz + 1, x, 13, sz + 1, P.iron, 'forged_metal');
    }
  }
  // Subtle damp moss tufts on lower flume retaining walls
  for (let z = 34; z <= 146; z += 14) {
    g.box(7, 4, z, 8, 6, z + 3, z % 28 === 0 ? P.mossA : P.mossB);
    g.box(27, 4, z + 4, 28, 6, z + 7, z % 28 === 0 ? P.mossB : P.mossA);
  }

  // 2. Grounded Stone Outer Pillow-Block Pier & Wall Bearing Housing for Wheel Axle
  // Outer pillow-block pier at X=4..10, Z=82..98, Y=0..52 (solidly grounded to y = 0)
  g.box(4, 0, 81, 10, 14, 99, P.plinthDark);
  g.box(4, 15, 83, 10, 42, 97, P.quoinDark);
  g.box(4, 43, 84, 10, 50, 96, P.quoinLight);
  // Bronze axle bearing cap on outer pillow-block
  g.box(5, 42, 86, 10, 51, 94, P.bronze, 'forged_metal');
  g.box(6, 51, 88, 9, 52, 92, P.bronzeBright, 'forged_metal');

  // Inner wall bearing housing on west wall (X=27..38, Y=38..54, Z=84..96)
  g.box(27, 12, 84, 34, 54, 96, P.quoinDark);
  g.box(26, 42, 86, 38, 51, 94, P.iron, 'forged_metal');
  g.box(27, 43, 87, 37, 50, 93, P.bronze, 'forged_metal');

  // Massive horizontal iron-banded oak axle shaft spanning X=6..44, Y=44..48, Z=88..92
  g.box(6, 44, 88, 44, 48, 92, P.iron, 'forged_metal');
  g.box(5, 45, 89, 45, 47, 91, P.bronze, 'forged_metal');

  // 3. Deeply Carved Timber-and-Iron Overshot Waterwheel (X=11..25, center Y=46, Z=90, R=31)
  for (let dy = -WHEEL_R_OUTER; dy <= WHEEL_R_OUTER; dy += 1) {
    for (let dz = -WHEEL_R_OUTER; dz <= WHEEL_R_OUTER; dz += 1) {
      const r = Math.hypot(dy, dz);
      const y = WHEEL_CY + dy;
      const z = WHEEL_CZ + dz;
      // Central iron-and-oak hub (r <= 7)
      if (r <= WHEEL_R_HUB) {
        const isRim = r >= WHEEL_R_HUB - 1.5;
        g.box(12, y, z, 24, y, z, isRim ? P.iron : P.oakFlat, isRim ? 'forged_metal' : 1);
        continue;
      }
      // Dual heavy outer shroud rings at X=11..13 and X=23..25 (r = 23..31)
      if (r >= WHEEL_R_INNER && r <= WHEEL_R_OUTER) {
        const isTire = r >= WHEEL_R_OUTER - 1.2;
        const isInnerBand = r <= WHEEL_R_INNER + 1.2;
        const mat = isTire || isInnerBand ? 'forged_metal' : 1;
        const col = isTire ? P.iron : isInnerBand ? P.bronze : P.oakFlat;
        g.box(11, y, z, 13, y, z, col, mat);
        g.box(23, y, z, 25, y, z, col, mat);
        // Inner drum sole-board at r = 23..24.5 spanning full width X=14..22
        if (r <= WHEEL_R_INNER + 1.6) {
          g.box(14, y, z, 22, y, z, P.plankFlat);
        }
      }
    }
  }

  // 16 deeply carved angled overshot buckets spanning X=14..22 between r=24..31
  const numBuckets = 16;
  for (let i = 0; i < numBuckets; i += 1) {
    const baseAngle = (i / numBuckets) * Math.PI * 2;
    for (let step = 0; step <= 7; step += 1) {
      const r = WHEEL_R_INNER + 1 + step;
      // Slight forward cant for authentic overshot water-catching geometry
      const ang = baseAngle + step * 0.032;
      const by = Math.round(WHEEL_CY + Math.sin(ang) * r);
      const bz = Math.round(WHEEL_CZ + Math.cos(ang) * r);
      g.box(14, by, bz, 22, by, bz, step === 7 ? P.iron : P.plankLight, step === 7 ? 'forged_metal' : 1);
    }
    // Bronze rivet bosses on outer shroud faces at each bucket station
    const ry = Math.round(WHEEL_CY + Math.sin(baseAngle) * 27);
    const rz = Math.round(WHEEL_CZ + Math.cos(baseAngle) * 27);
    g.box(10, ry, rz, 10, ry, rz, P.bronzeBright, 'forged_metal');
    g.box(26, ry, rz, 26, ry, rz, P.bronzeBright, 'forged_metal');
  }

  // 8 heavy ship-oak radial spokes with iron gussets connecting hub to shroud rings
  for (let i = 0; i < 8; i += 1) {
    const ang = (i / 8) * Math.PI * 2;
    for (let r = WHEEL_R_HUB; r <= WHEEL_R_INNER; r += 1) {
      const sy = Math.round(WHEEL_CY + Math.sin(ang) * r);
      const sz = Math.round(WHEEL_CZ + Math.cos(ang) * r);
      g.box(15, sy - 1, sz - 1, 21, sy + 1, sz + 1, r % 6 === 0 ? P.iron : P.oakFlat, r % 6 === 0 ? 'forged_metal' : 1);
    }
  }

  // 4. Elevated Stone-and-Timber Headrace Aqueduct Spout feeding top of wheel (Z=26..86, Y=80..86)
  // Two grounded stone aqueduct support piers at Z=32..40 and Z=50..58 (clearing the wheel!)
  for (const pz of [34, 52]) {
    g.box(12, 0, pz, 24, 14, pz + 7, P.plinthDark);
    g.box(13, 15, pz + 1, 23, 79, pz + 6, P.quoinDark);
    g.box(12, 76, pz, 24, 79, pz + 7, P.cornice);
    // Lateral stone brace tying pier solidly into west main wall (X=24..32)
    g.box(24, 48, pz + 2, A, 54, pz + 5, P.quoinLight);
    g.box(24, 74, pz + 1, A, 79, pz + 6, P.quoinLight);
  }
  // Open-top timber & iron-strapped headrace flume trough (X=14..22, Y=80..86, Z=26..86)
  g.box(13, 79, 26, 23, 81, 85, P.oakFlat);
  g.box(14, 82, 26, 14, 86, 86, P.plankFlat);
  g.box(22, 82, 26, 22, 86, 86, P.plankFlat);
  // Clear interior of headrace trough (X=15..21, Y=82..87, Z=26..86) - NO painted water!
  g.clearBox(15, 82, 26, 21, 87, 86);
  // Forged-iron strapping hoops & bronze discharge spout lip above top of wheel (z=84..86)
  for (let z = 30; z <= 82; z += 10) {
    g.box(13, 80, z, 23, 81, z + 1, P.iron, 'forged_metal');
    g.box(13, 82, z, 13, 86, z + 1, P.iron, 'forged_metal');
    g.box(23, 82, z, 23, 86, z + 1, P.iron, 'forged_metal');
  }
  g.box(14, 80, 84, 22, 81, 86, P.bronze, 'forged_metal');
  // Cantilevered diagonal oak knee-brace supporting spout end from west wall (z=72..82)
  for (let i = 0; i <= 12; i += 1) {
    const bx = 22 + Math.round((i / 12) * 10);
    const by = 79 - i;
    g.box(bx - 1, by - 1, 76, bx + 1, by + 1, 80, P.oakFlat);
  }
}

function _s2w6BaseBuild(ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_M);
  const P = makePainters();
  const glassPanes = [];
  const clothParts = [];

  // 1. Solid Grounded Coastal Stone Foundation Plinth (y = 0..GRADE, X=4..207, Z=4..177)
  g.box(PLINTH_X0, 0, PLINTH_Z0, PLINTH_X1, 3, PLINTH_Z1, P.plinthDark);
  g.box(PLINTH_X0 + 2, 4, PLINTH_Z0 + 2, PLINTH_X1 - 2, GRADE - 1, PLINTH_Z1 - 2, P.plinthMid);
  g.box(A - 2, GRADE, C - 2, B + 2, GRADE, D + 2, P.plinthTrim);
  // Subtle coastal tide-moss accents along foundation base
  for (let x = A; x <= B; x += 22) {
    g.box(x, 1, PLINTH_Z0, x + 5, 3, PLINTH_Z0 + 1, x % 44 === 0 ? P.mossA : P.mossB);
    g.box(x + 6, 1, PLINTH_Z1 - 1, x + 11, 3, PLINTH_Z1, x % 44 === 0 ? P.mossB : P.mossA);
  }

  // 2. Main 2-Story Structural Masonry Shell (X=A..B, Z=C..D, Y=GRADE+1..PLATE)
  g.box(A, GRADE + 1, C, B, PLATE, D, P.wall);
  // Hollow out true 2-story interior cavity (wall thickness = 6 voxels)
  g.clearBox(A + 6, GRADE + 1, C + 6, B - 6, PLATE - 1, D - 6);

  // Ground-floor forge hall flagstone paving (y = GRADE)
  for (let z = C + 6; z <= D - 6; z += 12) {
    for (let x = A + 6; x <= B - 6; x += 12) {
      const col = ((Math.floor(x / 12) + Math.floor(z / 12)) % 2 === 0) ? P.plinthDark : P.plinthMid;
      g.box(x, GRADE, z, Math.min(B - 6, x + 11), GRADE, Math.min(D - 6, z + 11), col);
    }
  }

  // Corner stone quoins on all 4 main building corners
  stampQuoins(g, A, C, -1, -1, GRADE + 1, PLATE - 4, P);
  stampQuoins(g, B, C, 1, -1, GRADE + 1, PLATE - 4, P);
  stampQuoins(g, A, D, -1, 1, GRADE + 1, PLATE - 4, P);
  stampQuoins(g, B, D, 1, 1, GRADE + 1, PLATE - 4, P);

  // Horizontal stringcourse belt at 2nd floor (y = 69..73) & eaves cornice with corbels (y = 119..124)
  g.box(A - 3, 69, C - 3, B + 3, 71, D + 3, P.quoinLight);
  g.box(A - 4, 71, C - 4, B + 4, 72, D + 4, P.cornice);
  g.box(A - 3, 120, C - 3, B + 3, 122, D + 3, P.quoinLight);
  g.box(A - 5, 122, C - 5, B + 5, 124, D + 5, P.cornice);
  g.clearBox(A + 6, 68, C + 6, B - 6, 73, D - 6);
  g.clearBox(A + 6, 119, C + 6, B - 6, 123, D - 6);

  // Eaves corbel brackets around all 4 main walls (y = 116..121)
  for (let x = A + 6; x <= B - 6; x += 12) {
    g.box(x - 1, 116, D + 1, x + 1, 121, D + 4, P.oakFlat);
    g.box(x - 1, 116, C - 4, x + 1, 121, C - 1, P.oakFlat);
  }
  for (let z = C + 6; z <= D - 6; z += 12) {
    g.box(A - 4, 116, z - 1, A - 1, 121, z + 1, P.oakFlat);
    g.box(B + 1, 116, z - 1, B + 4, 121, z + 1, P.oakFlat);
  }

  // Wall frames for all 4 facades
  const fFront = wallFrame(g, 'front', D);
  const fRear = wallFrame(g, 'rear', C);
  const fLeft = wallFrame(g, 'left', A);
  const fRight = wallFrame(g, 'right', B);

  // Ground-story rusticated stone coursing on all 4 facades
  stampRusticatedCourse(fFront, A + 8, B - 8, GRADE + 2, 66, P);
  stampRusticatedCourse(fRear, A + 8, B - 8, GRADE + 2, 66, P);
  stampRusticatedCourse(fLeft, C + 8, D - 8, GRADE + 2, 66, P);
  stampRusticatedCourse(fRight, C + 8, D - 8, GRADE + 2, 66, P);

  // 3. Front Facade & Open Arched Front Anvil Porch (>= 2.6m x 3.3m clear entrance)
  // Porch stone deck (X=66..162, Z=152..176, Y=0..GRADE) + front approach steps
  g.box(66, 0, D, 162, GRADE, 175, P.plinthMid);
  g.box(66, GRADE, D, 162, GRADE, 175, P.plinthTrim);
  for (let s = 0; s < 3; s += 1) {
    g.box(86, 4 + s * 2, 177 - s, 142, 5 + s * 2, 177 - s, P.plinthTrim);
  }

  // Porch front piers (X=70, 90, 138, 158 at Z=172) rising to y=68
  const fPorch = wallFrame(g, 'front', 173);
  for (const px of [70, 90, 138, 158]) {
    steppedPier(fPorch, { center: px, base: GRADE + 1, spring: 46, half: 3, stone: P.pilaster, trim: P.cornice });
    g.box(px - 3, 47, 169, px + 3, 68, 174, P.pilaster);
    g.box(px - 4, 65, 168, px + 4, 68, 175, P.cornice);
  }
  // Porch central wide triumphal forge archway (clear width X=92..136 = 45 vox = 2.81m, height Y=9..64 = 56 vox = 3.50m)
  archRing(fPorch, { center: MAIN_CX, spring: 44, radius: 22, thickness: 5, depth: 5, stone: P.quoinLight, joint: P.wallShadow, key: P.cornice });
  // Flanking open side arches on porch front
  for (const ax of [80, 148]) {
    archRing(fPorch, { center: ax, spring: 44, radius: 7, thickness: 3, depth: 4, stone: P.pilaster, joint: P.wallShadow, key: P.cornice });
  }
  // Porch side oak beams & arched brackets connecting porch piers back to main front wall (Z=152..172)
  for (const px of [70, 158]) {
    g.box(px - 2, 62, D, px + 2, 68, 173, P.oakFlat);
    // Diagonal timber knee braces under porch eaves
    for (let i = 0; i <= 8; i += 1) {
      g.box(px - 1, 52 + i, 169 - i, px + 1, 54 + i, 171 - i, P.oakFlat);
      g.box(px - 1, 52 + i, D + 1 + i, px + 1, 54 + i, D + 3 + i, P.oakFlat);
    }
  }
  // Porch heavy oak fascia beam & forged iron hammer-and-anvil guild crest
  g.box(66, 65, 169, 162, 69, 175, P.oakFlat);
  g.box(106, 66, 175, 122, 72, 176, P.iron, 'forged_metal');
  g.box(109, 68, 176, 119, 70, 176, P.bronzeBright, 'forged_metal');

  // Sloped terracotta porch pent-roof (Z=152..177, Y=69..81)
  for (let i = 0; i <= 12; i += 1) {
    const rz = 177 - i * 2;
    const ry = 69 + i;
    g.box(64, ry, Math.max(D, rz - 1), 164, ry + 1, rz, P.roof);
  }
  // Bronze ridge flashing where porch roof meets main wall
  g.box(64, 81, D, 164, 82, D + 2, P.bronze, 'forged_metal');

  // Under-porch master display anvil (west side, X=76..84, Z=159..166) and stone quenching trough (east side, X=144..152, Z=159..166)
  // Central entrance lane X=92..136 stays 100% clear!
  g.box(77, GRADE + 1, 160, 83, GRADE + 8, 165, P.oak);
  g.box(77, GRADE + 3, 160, 83, GRADE + 4, 165, P.iron, 'forged_metal');
  g.box(76, GRADE + 9, 161, 84, GRADE + 13, 164, P.iron, 'forged_metal');
  g.box(74, GRADE + 12, 162, 86, GRADE + 13, 163, P.iron, 'forged_metal');
  // Quenching stone trough
  g.box(144, GRADE + 1, 159, 152, GRADE + 10, 166, P.quoinDark);
  g.clearBox(146, GRADE + 5, 161, 150, GRADE + 10, 164);

  // Main front wall arched forge portal (X=92..136, Y=9..64, Z=146..154)
  g.clearBox(92, GRADE + 1, D - 6, 136, 64, D + 3);
  archRing(fFront, { center: MAIN_CX, spring: 44, radius: 22, thickness: 4, depth: 5, stone: P.pilaster, joint: P.wallShadow, key: P.cornice });
  // Pinned-open iron-studded ship-oak double doors on interior reveals
  for (const dx of [88, 138]) {
    g.box(dx, GRADE + 1, D - 16, dx + 2, 58, D - 5, P.oak);
    for (const hy of [18, 34, 50]) {
      g.box(dx - 1, hy, D - 15, dx + 3, hy + 1, D - 6, P.iron, 'forged_metal');
    }
  }

  // Front flanking ground-floor bays (X=50 and X=178)
  for (const bx of [50, 178]) {
    steppedPier(fFront, { center: bx - 13, base: GRADE + 1, spring: 44, half: 3, stone: P.pilaster, trim: P.cornice });
    steppedPier(fFront, { center: bx + 13, base: GRADE + 1, spring: 44, half: 3, stone: P.pilaster, trim: P.cornice });
    archRing(fFront, { center: bx, spring: 44, radius: 10, thickness: 4, depth: 4, stone: P.pilaster, joint: P.wallShadow, key: P.cornice });
    stampWorkshopWindow(g, 'front', D, bx, 20, 26, 7, false, 1, P, glassPanes);
    stampWallLantern(g, bx, 56, D + 5, 0, -1, P);
  }
  // Front porch lanterns
  for (const lx of [88, 140]) {
    stampWallLantern(g, lx, 52, 177, 0, -1, P);
  }

  // Front 2nd-story half-timber workshop panels & 5 tall mullioned windows
  stampHalfTimberPanel(fFront, A + 6, 70, 74, 118, P);
  stampHalfTimberPanel(fFront, 72, 102, 83, 118, P);
  stampHalfTimberPanel(fFront, 102, 126, 83, 118, P);
  stampHalfTimberPanel(fFront, 126, 156, 83, 118, P);
  stampHalfTimberPanel(fFront, 158, B - 6, 74, 118, P);
  for (const wx of [50, 86, 114, 142, 178]) {
    const wy = wx === 50 || wx === 178 ? 82 : 88;
    const wh = wx === 50 || wx === 178 ? 26 : 22;
    stampWorkshopWindow(g, 'front', D, wx, wy, wh, 6, false, 1, P, glassPanes);
  }

  // Guild Smithy Pennants (clothParts) hung from forged iron spear-brackets on front porch & upper eaves
  const pennantSpecs = [
    { x: 70, y: 50, z: 176.5, tint: P.bannerRed, size: [0.62, 2.05] },
    { x: 158, y: 50, z: 176.5, tint: P.bannerRed, size: [0.62, 2.05] },
    { x: 64, y: 100, z: D + 4.5, tint: P.verdigris, size: [0.58, 1.85] },
    { x: 164, y: 100, z: D + 4.5, tint: P.verdigris, size: [0.58, 1.85] },
  ];
  for (let i = 0; i < pennantSpecs.length; i += 1) {
    const ps = pennantSpecs[i];
    const zBar = Math.round(ps.z);
    g.box(ps.x - 5, ps.y + 17, zBar - 2, ps.x + 5, ps.y + 18, zBar, P.bronze, 'forged_metal');
    clothParts.push({
      position: localPos(ps.x, ps.y, ps.z),
      size: ps.size,
      tint: ps.tint,
      pin: 'top',
      amplitude: 0.065,
      phase: i * 1.1,
    });
  }

  // 4. Right (East) Facade: 3-Bay Stone Arcade + Heavy Half-Timber Upper Workshop + Buttresses
  const sideBays = [52, 90, 128];
  const sidePiers = [35, 71, 109, 145];
  for (const pz of sidePiers) {
    steppedPier(fRight, { center: pz, base: GRADE + 1, spring: 46, half: 3, stone: P.pilaster, trim: P.cornice });
  }
  for (const bz of sideBays) {
    archRing(fRight, { center: bz, spring: 46, radius: 13, thickness: 4, depth: 4, stone: P.pilaster, joint: P.wallShadow, key: P.cornice });
    stampWorkshopWindow(g, 'right', B, bz, 20, 26, 8, true, 1, P, glassPanes);
    stampWallLantern(g, B + 5, 58, bz, -1, 0, P);
  }
  stampHalfTimberPanel(fRight, 34, 70, 74, 118, P);
  stampHalfTimberPanel(fRight, 72, 108, 74, 118, P);
  stampHalfTimberPanel(fRight, 110, 146, 74, 118, P);
  for (const bz of sideBays) {
    stampWorkshopWindow(g, 'right', B, bz, 84, 24, 8, true, 1, P, glassPanes);
  }

  // 5. Left (West) Facade: Flanking Stone Bays, Half-Timber Upper Workshop, plus Waterwheel & Millrace
  for (const pz of [35, 145]) {
    steppedPier(fLeft, { center: pz, base: GRADE + 1, spring: 46, half: 3, stone: P.pilaster, trim: P.cornice });
  }
  for (const bz of [50, 130]) {
    archRing(fLeft, { center: bz, spring: 46, radius: 10, thickness: 4, depth: 4, stone: P.pilaster, joint: P.wallShadow, key: P.cornice });
    stampWorkshopWindow(g, 'left', A, bz, 22, 24, 6, true, -1, P, glassPanes);
  }
  stampHalfTimberPanel(fLeft, 34, 70, 74, 118, P);
  stampHalfTimberPanel(fLeft, 72, 108, 74, 118, P);
  stampHalfTimberPanel(fLeft, 110, 146, 74, 118, P);
  for (const bz of sideBays) {
    stampWorkshopWindow(g, 'left', A, bz, 88, 22, 7, true, -1, P, glassPanes);
  }
  stampWallLantern(g, A - 5, 58, 130, 1, 0, P);

  // Build the West Flank Overshot Waterwheel, Pillow-Blocks, Millrace Flume Cavity, and Headrace Spout
  buildWaterwheelAndMillrace(g, P);

  // 6. Rear (North) Facade: Twin Towering Blast-Furnace Chimneys + Coal Yard Arch + Upper Windows
  // Central rear coal-yard service archway (X=102..126, Y=9..52)
  g.clearBox(102, GRADE + 1, C - 4, 126, 52, C + 6);
  steppedPier(fRear, { center: 98, base: GRADE + 1, spring: 40, half: 3, stone: P.quoinLight, trim: P.cornice });
  steppedPier(fRear, { center: 130, base: GRADE + 1, spring: 40, half: 3, stone: P.quoinLight, trim: P.cornice });
  archRing(fRear, { center: MAIN_CX, spring: 40, radius: 12, thickness: 4, depth: 4, stone: P.quoinLight, joint: P.wallShadow, key: P.cornice });
  stampWallLantern(g, MAIN_CX, 58, C - 5, 0, 1, P);

  // Rear outer flanking bays (X=50 and X=178)
  for (const bx of [50, 178]) {
    steppedPier(fRear, { center: bx - 12, base: GRADE + 1, spring: 44, half: 3, stone: P.pilaster, trim: P.cornice });
    steppedPier(fRear, { center: bx + 12, base: GRADE + 1, spring: 44, half: 3, stone: P.pilaster, trim: P.cornice });
    archRing(fRear, { center: bx, spring: 44, radius: 9, thickness: 3, depth: 4, stone: P.pilaster, joint: P.wallShadow, key: P.cornice });
    stampWorkshopWindow(g, 'rear', C, bx, 20, 24, 6, false, -1, P, glassPanes);
  }
  // Rear 2nd-story half-timber panels & windows between and outside the chimneys
  stampHalfTimberPanel(fRear, A + 6, 66, 74, 118, P);
  stampHalfTimberPanel(fRear, 86, 138, 74, 118, P);
  stampHalfTimberPanel(fRear, 158, B - 6, 74, 118, P);
  for (const wx of [50, 102, 126, 178]) {
    stampWorkshopWindow(g, 'rear', C, wx, 84, 24, 6, false, -1, P, glassPanes);
  }

  // 7. True 2-Story Walkable Interior
  // Ground Floor: Central Master Anvil on heavy iron-banded oak block (clear walkway all around)
  g.box(111, GRADE + 1, 88, 117, GRADE + 9, 94, P.oak);
  g.box(111, GRADE + 4, 88, 117, GRADE + 5, 94, P.iron, 'forged_metal');
  g.box(109, GRADE + 10, 89, 119, GRADE + 14, 93, P.iron, 'forged_metal');
  g.box(107, GRADE + 13, 90, 121, GRADE + 14, 92, P.bronze, 'forged_metal');

  // Interior waterwheel bevel-gear & bellows cam shaft on west wall (X=38..48, Z=78..102)
  g.box(38, 36, 82, 43, 56, 98, P.oakFlat);
  g.box(44, 42, 85, 47, 50, 95, P.bronze, 'forged_metal');
  // Ground bellows frame & trip-hammer beam driven by wheel axle
  g.box(40, GRADE + 1, 60, 52, GRADE + 16, 76, P.oak);
  g.box(42, GRADE + 17, 62, 50, GRADE + 20, 74, P.bronze, 'forged_metal');

  // East wall tool & blade-quenching bench (X=178..189, Z=46..78)
  g.box(178, GRADE + 1, 46, 189, GRADE + 13, 78, P.oak);
  g.box(177, GRADE + 14, 45, 190, GRADE + 15, 79, P.plankLight);

  // Second-Floor Ship-Oak Joist Slab (y = 68..71) with central forge-vent atrium & east stairwell cutout
  g.box(A + 6, 68, C + 6, B - 6, 70, D - 6, P.oakFlat);
  g.box(A + 6, 71, C + 6, B - 6, 71, D - 6, P.plank);
  // Central atrium overlooking master anvil (X=96..132, Z=78..110)
  g.clearBox(96, 68, 78, 132, 71, 110);
  // Oak & forged-iron mezzanine safety railings around atrium
  for (let x = 95; x <= 133; x += 6) {
    g.box(x, FLOOR2_Y, 77, x, FLOOR2_Y + 13, 77, P.iron, 'forged_metal');
    g.box(x, FLOOR2_Y, 111, x, FLOOR2_Y + 13, 111, P.iron, 'forged_metal');
  }
  for (let z = 77; z <= 111; z += 6) {
    g.box(95, FLOOR2_Y, z, 95, FLOOR2_Y + 13, z, P.iron, 'forged_metal');
    g.box(133, FLOOR2_Y, z, 133, FLOOR2_Y + 13, z, P.iron, 'forged_metal');
  }
  g.box(95, FLOOR2_Y + 14, 77, 133, FLOOR2_Y + 15, 77, P.plankLight);
  g.box(95, FLOOR2_Y + 14, 111, 133, FLOOR2_Y + 15, 111, P.plankLight);
  g.box(95, FLOOR2_Y + 14, 77, 95, FLOOR2_Y + 15, 111, P.plankLight);
  g.box(133, FLOOR2_Y + 14, 77, 133, FLOOR2_Y + 15, 111, P.plankLight);

  // Carved East Ship-Oak Staircase rising from ground (y = 9, z = 138) to 2nd floor (y = 72, z = 86)
  g.clearBox(166, 68, 84, 189, 71, 142);
  const stairSteps = 21;
  for (let i = 0; i < stairSteps; i += 1) {
    const sy = GRADE + 1 + i * 3;
    const sz = 138 - i * 2;
    g.box(170, sy, sz - 2, 189, Math.min(FLOOR2_Y - 1, sy + 2), sz, i % 2 === 0 ? P.oakFlat : P.plankFlat);
    if (i % 2 === 0) {
      g.box(169, sy, sz, 169, sy + 12, sz, P.oakFlat);
    }
    g.box(168, sy + 13, sz - 2, 170, sy + 14, sz, P.plankLight);
  }

  // Second-Floor Half-Timber Partition separating West Armor-Finishing Workshop & East Luthier Loft
  g.box(104, FLOOR2_Y, 112, 107, PLATE - 2, D - 6, P.plaster);
  g.clearBox(103, FLOOR2_Y, 116, 108, FLOOR2_Y + 42, 138);
  g.box(103, FLOOR2_Y, 114, 108, FLOOR2_Y + 44, 115, P.oakFlat);
  g.box(103, FLOOR2_Y, 139, 108, FLOOR2_Y + 44, 140, P.oakFlat);
  g.box(103, FLOOR2_Y + 43, 114, 108, FLOOR2_Y + 45, 140, P.oakFlat);

  // Armor-finishing workbench (West Loft) & Luthier instrument bench (East Loft)
  g.box(46, FLOOR2_Y, 54, 62, FLOOR2_Y + 11, 78, P.oak);
  g.box(45, FLOOR2_Y + 12, 53, 63, FLOOR2_Y + 13, 79, P.plankLight);
  g.box(144, FLOOR2_Y, 52, 166, FLOOR2_Y + 11, 68, P.oak);
  g.box(143, FLOOR2_Y + 12, 51, 167, FLOOR2_Y + 13, 69, P.plankLight);

  // Warm interior hanging iron-ring chandeliers
  for (const [lx, ly, lz] of [[MAIN_CX, 58, 122], [74, 116, 94], [154, 116, 94]]) {
    g.box(lx, ly + 4, lz, lx, ly + 8, lz, P.iron, 'forged_metal');
    g.box(lx - 3, ly + 2, lz - 3, lx + 3, ly + 3, lz + 3, P.bronze, 'forged_metal');
    g.box(lx - 2, ly, lz - 2, lx + 2, ly + 2, lz + 2, P.lanternGlow, 'emissive_lamp');
  }

  // 8. Pitched Terracotta Gable Roof (ridge along X at MAIN_CZ = 90) + Monitor Roof with Vented Ridge Louvers
  const rx0 = A - 6;
  const rx1 = B + 6;
  const rz0 = C - 6;
  const rz1 = D + 6;
  const gableRise = 26; // y = 125..151

  // Fill East & West gable end walls cleanly up to roof pitch with timber-framed gables
  for (let dy = 0; dy <= gableRise; dy += 1) {
    const insetZ = Math.round((dy / gableRise) * (MAIN_CZ - rz0 - 12));
    const z0 = rz0 + insetZ;
    const z1 = rz1 - insetZ;
    if (z0 >= z1) break;
    const y = PLATE + 1 + dy;
    // Terracotta roof slopes on front & rear pitches
    g.box(rx0, y, z0, rx1, y + 1, z0 + 5, P.roof);
    g.box(rx0, y, z1 - 5, rx1, y + 1, z1, P.roof);
    // East & West gable masonry infill inside roof envelope
    const gz0 = Math.max(C, z0 + 3);
    const gz1 = Math.min(D, z1 - 3);
    if (gz0 < gz1) {
      g.box(A, y, gz0, A + 5, y, gz1, P.plaster);
      g.box(B - 5, y, gz0, B, y, gz1, P.plaster);
      // Exposed oak bargeboard trim on gable overhangs
      g.box(rx0, y, z0, rx0 + 2, y + 1, z0 + 4, P.oakFlat);
      g.box(rx0, y, z1 - 4, rx0 + 2, y + 1, z1, P.oakFlat);
      g.box(rx1 - 2, y, z0, rx1, y + 1, z0 + 4, P.oakFlat);
      g.box(rx1 - 2, y, z1 - 4, rx1, y + 1, z1, P.oakFlat);
    }
    // Exposed interior ship-oak roof truss rafters every 28 voxels
    if (dy % 5 === 0 && gz0 + 4 < gz1 - 4) {
      for (const tx of [60, 88, 114, 140, 168]) {
        g.box(tx - 1, y, gz0 + 2, tx + 1, y + 1, gz0 + 5, P.oakFlat);
        g.box(tx - 1, y, gz1 - 5, tx + 1, y + 1, gz1 - 2, P.oakFlat);
      }
    }
  }
  // Vertical oak king-posts on East & West gable pediments + circular attic vents
  for (const gx of [A - 1, B + 1]) {
    g.box(gx, PLATE + 1, MAIN_CZ - 2, gx, PLATE + gableRise - 2, MAIN_CZ + 2, P.oakFlat);
    g.box(gx, PLATE + 8, MAIN_CZ - 16, gx, PLATE + 10, MAIN_CZ + 16, P.oakFlat);
    g.box(gx, PLATE + 12, MAIN_CZ - 5, gx, PLATE + 18, MAIN_CZ + 5, P.iron, 'forged_metal');
  }

  // Front Roof Hoist Dormer above Anvil Porch (X=96..132, Z=136..156, Y=124..148)
  g.box(96, PLATE + 1, 136, 132, 140, 154, P.plaster);
  g.clearBox(100, PLATE + 1, 134, 128, 138, 152);
  // Dormer pitched roof
  for (let dy = 0; dy <= 10; dy += 1) {
    const ix = Math.round(dy * 1.8);
    g.box(94 + ix, 140 + dy, 134, 134 - ix, 141 + dy, 156, P.roof);
  }
  // Dormer arched hoist opening & cantilevered ship-oak cargo hoist beam + iron pulley
  g.clearBox(106, PLATE + 3, 150, 122, 138, 156);
  g.box(104, PLATE + 2, 153, 105, 139, 155, P.oakFlat);
  g.box(123, PLATE + 2, 153, 124, 139, 155, P.oakFlat);
  g.box(113, 138, 146, 115, 140, 163, P.oakFlat);
  g.box(113, 134, 160, 115, 137, 162, P.iron, 'forged_metal');
  g.box(114, 135, 161, 114, 136, 161, P.bronzeBright, 'forged_metal');

  // Raised Terracotta Clerestory Monitor Roof with Vented Ridge Louvers (X=54..174, Z=74..106, Y=146..164)
  const mx0 = 54;
  const mx1 = 174;
  const mz0 = 74;
  const mz1 = 106;
  // Monitor base curb & posts
  g.box(mx0, 146, mz0, mx1, 148, mz1, P.oakFlat);
  g.clearBox(mx0 + 3, 144, mz0 + 3, mx1 - 3, 158, mz1 - 3);
  // Vented ridge louvers along front & rear faces of monitor (alternating dark iron slats with recessed gaps)
  for (let x = mx0; x <= mx1; x += 12) {
    g.box(x, 149, mz0, x + 2, 156, mz0 + 2, P.oakFlat);
    g.box(x, 149, mz1 - 2, x + 2, 156, mz1, P.oakFlat);
  }
  for (let ly = 150; ly <= 155; ly += 2) {
    g.box(mx0 + 2, ly, mz0 + 1, mx1 - 2, ly, mz0 + 1, P.iron, 'forged_metal');
    g.box(mx0 + 2, ly, mz1 - 1, mx1 - 2, ly, mz1 - 1, P.iron, 'forged_metal');
  }
  // Monitor end walls with glazed clerestory slits
  for (const mx of [mx0, mx1]) {
    g.box(mx, 149, mz0, mx, 156, mz1, P.oakFlat);
    g.clearBox(mx, 150, mz0 + 5, mx, 155, mz1 - 5);
    g.box(mx, 150, MAIN_CZ, mx, 155, MAIN_CZ, P.iron, 'forged_metal');
    glassPanes.push({
      position: localPos(mx, 152.5, MAIN_CZ),
      rotation: [0, Math.PI * 0.5, 0],
      size: [round4(21 * VOXEL_M), round4(6 * VOXEL_M)],
      tint: 0xa4c7c2,
    });
  }
  // Pitched terracotta monitor cap roof (Y=156..165) + verdigris & bronze ridge cresting
  for (let dy = 0; dy <= 7; dy += 1) {
    const iz = dy * 2;
    g.box(mx0 - 3, 156 + dy, mz0 - 2 + iz, mx1 + 3, 157 + dy, mz1 + 2 - iz, dy % 2 === 0 ? P.roof : P.roofSub);
  }
  g.box(mx0 - 2, 164, MAIN_CZ - 1, mx1 + 2, 165, MAIN_CZ + 1, P.verdigris);
  // Twin bronze ridge finials at monitor ends
  for (const fx of [mx0 + 2, mx1 - 2]) {
    g.box(fx - 1, 166, MAIN_CZ - 1, fx + 1, 168, MAIN_CZ + 1, P.bronzeBright, 'forged_metal');
    g.box(fx, 169, MAIN_CZ, fx, 171, MAIN_CZ, P.bronzeBright, 'forged_metal');
  }

  // 9. Twin Towering Firebrick Blast-Furnace Chimneys (piercing rear roof up to y = 178)
  // Stamped after roof so hollow vertical flue shafts remain 100% continuous from ground hearth to crown
  stampBlastChimney(g, 76, 26, P);
  stampBlastChimney(g, 148, 26, P);

  return finish(entryId, g, ctx, {
    facadePlan,
    interiorMeta,
    glassPanes,
    clothParts,
    groundOffsetY: 0,
  });
}

// [s2w6-upgrade] Pure-data Wave 6 interface upgrade (zero geometry rewrite)
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0,"z":6.25},"yaw":0},"contactLocal":{"position":{"x":0,"y":0,"z":5.35},"yaw":0},"exitLocal":{"position":{"x":0,"y":0,"z":6.25},"yaw":3.1416}},{"id":"sock_primary_work_station","kind":"station","approachLocal":{"position":{"x":-1.3387,"y":0,"z":-0.075},"yaw":3.1416},"contactLocal":{"position":{"x":-1.3387,"y":0,"z":-0.825},"yaw":3.1416},"exitLocal":{"position":{"x":-1.3387,"y":0,"z":-0.075},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":1.3387,"y":0,"z":-0.29},"yaw":3.1416},"contactLocal":{"position":{"x":1.3387,"y":0,"z":-0.99},"yaw":3.1416},"exitLocal":{"position":{"x":1.3387,"y":0,"z":-0.29},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.4,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":3.1416}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0,5.35]},{"id":"primary_work_station","kind":"station","socket":"sock_primary_work_station","at":[-1.3387,0,-0.825],"domain":"smithing"},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[1.3387,0,-0.99],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.4,0]}]});
export const kineticParts = Object.freeze([]);
const _S2W6_FLOORS = Object.freeze([0]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[13.55,11.9875,11.8],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.7132,0,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_forge_hall","floorId":0,"kind":"hall","x":-2.3256,"z":0,"hx":2.5194,"hz":4.18,"floorY":0,"ceiling":3.25},{"roomId":"f0_quench_bay","floorId":0,"kind":"storage","x":2.5594,"z":0,"hx":2.2856,"hz":4.18,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_forge_hall","to":"f0_quench_bay","points":[[-1.0659,0,0],[1.4166,0,0]]}],"targets":[{"id":"target_f0_forge_hall","kind":"room","at":[-2.3256,0,0]},{"id":"target_f0_quench_bay","kind":"room","at":[2.5594,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_forge_hall"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_forge_hall","floorId":0,"kind":"hall","x":-2.7132,"z":0,"hx":2.1318,"hz":4.18,"floorY":0,"ceiling":3.25},{"roomId":"f0_quench_bay","floorId":0,"kind":"storage","x":2.1718,"z":0,"hx":2.6732,"hz":4.18,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_forge_hall","to":"f0_quench_bay","points":[[-1.6473,0,0],[0.8352,0,0]]}],"targets":[{"id":"target_f0_forge_hall","kind":"room","at":[-2.7132,0,0]},{"id":"target_f0_quench_bay","kind":"room","at":[2.1718,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_forge_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};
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
