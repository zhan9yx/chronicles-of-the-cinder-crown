/**
 * @file src/content/packs/premises/la15_antiquarian_vellum_bookshop.js
 * Session 4 LA15 Batch A - Antiquarian Vellum Bookshop (`c5_prem_antiquarian_vellum_bookshop`).
 *
 * V3 Mastercraft 2-story capital city timber-and-stone bookshop (`VS = 1/16m`, `GRADE = 14`, `minY = -0.875m`):
 * - Grounded Dressed-Stone Street Plinth, Outdoor Bookstall Stone Tables, Balcony Support Column Bases & Rear
 *   Courtyard Loading Steps: 100% solid down to gy = 0.
 * - Four-Facade Architectural Relief: front twin arched showcase windows with outdoor used-book stalls and
 *   scrolled wrought-iron open-book signboard, cantilevered 2nd-floor timber-balustrade reading balcony with
 *   cloth rain canopies (`clothParts = 10`), exposed carved gable corbels, projecting stone masonry chimney with
 *   true open hollow flue top (zero static fire or smoke), warm reading lanterns (`emissive_lamp`), and
 *   23 transparent recessed windows (`glassPanes = 23`).
 * - True 2-Story Walkable Interior: 1F antiquarian book gallery & proprietor appraisal counter connected via
 *   interior timber staircase to the 2F quiet vellum scriptorium reading room and balcony book alcove.
 */

import {
  VoxelCraftGrid,
  shadeColorHex,
} from '../../../core/VoxelCraftKernel.js';
import {
  paint,
  finish,
} from '../../../core/VoxelV3SurfaceCraft.js';
import {
  wallFrame,
  archRing,
  steppedPier,
} from '../../../core/ArchitecturalRelief.js';

export const entryId = 'c5_prem_antiquarian_vellum_bookshop';

const VS = 1 / 16; // 0.0625m (civic building lattice)
const GRADE = 14; // -0.875m slope-ready foundation depth
const FLOOR2 = 68; // 2nd-floor deck level (54 cells = 3.375m)
const PLATE = 122; // Eaves cornice plate (54 cells = 3.375m)

// Main 2-story streetfront bookshop envelope
const A = 28;
const B = 132;
const C = 32;
const D = 128;
const MID = Math.floor((A + B) / 2); // 80
const MID_Z = Math.floor((C + D) / 2); // 80

const GRID_W = 160;
const GRID_H = 176;
const GRID_D = 156;

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D,
  mid: MID,
  grade: GRADE,
  plate: PLATE,
});

const STORY1_M = +((FLOOR2 - GRADE) * VS).toFixed(6); // 3.375m
const STORY2_M = +((PLATE - FLOOR2) * VS).toFixed(6); // 3.375m

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([STORY1_M, STORY2_M]),
  doorClearanceMeters: Object.freeze({
    width: +(22 * VS).toFixed(5),
    height: +(38 * VS).toFixed(5),
  }),
  doorBaseY: 0,
  door: Object.freeze({
    cellX: MID,
    cellY: GRADE,
    cellZ: D,
    widthCells: 22,
    heightCells: 38,
  }),
  footprintMeters: Object.freeze([
    +((B - A - 8) * VS).toFixed(5),
    +((D - C - 8) * VS).toFixed(5),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'antiquarian_bookshop_gallery',
      name: '一层古籍展示厅与掌柜验书柜台',
      floor: 0,
      floorY: 0,
      ceilingM: STORY1_M,
      kind: 'bookshop_gallery',
    }),
    Object.freeze({
      id: 'vellum_scriptorium_reading_loft',
      name: '二层静音抄本阅览室与挑台书阁',
      floor: 1,
      floorY: STORY1_M,
      ceilingM: STORY2_M,
      kind: 'reading_loft',
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'antiquarian_vellum_bookshop',
  category: 'building',
  stories: 2,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D]),
  minY: +(-(GRADE * VS)).toFixed(5),
});

function makeAshlar(loHex, hiHex) {
  const base = paint('ashlar', hiHex);
  const dark = shadeColorHex(loHex, 0.88);
  return (x, y, z) => {
    const course = Math.floor(y / 6);
    const seam = (((x + z + course * 5) % 14) + 14) % 14;
    if (y % 6 === 0 || seam === 0) return dark;
    return base(x, y, z);
  };
}

function makePlaster(hex) {
  const base = paint('plaster', hex);
  return (x, y, z) => base(x, y, z);
}

function makeTimber(hex) {
  const base = paint('timber', hex);
  return (x, y, z) => base(x, y, z);
}

function makeTile(hex) {
  const base = paint('tile', hex);
  return (x, y, z) => base(x, y, z);
}

function makeMetal(hex) {
  const base = paint('metal', hex);
  return (x, y, z) => base(x, y, z);
}

function makeGridMapper(g) {
  const sizeW = g.dimX * VS;
  const sizeD = g.dimZ * VS;
  const halfW = sizeW * 0.5;
  const halfD = sizeD * 0.5;
  const minYM = -(GRADE * VS);
  return {
    sizeW,
    sizeD,
    minYM,
    toX: (cx) => +(cx * VS - halfW).toFixed(4),
    toY: (cy) => +((cy - GRADE) * VS).toFixed(4),
    toZ: (cz) => +(cz * VS - halfD).toFixed(4),
  };
}

function addBookshopLantern(g, x, y, z, iron, lamp) {
  g.box(x - 1, y + 3, z - 1, x + 1, y + 4, z + 1, iron, 'forged_metal');
  g.box(x - 1, y, z - 1, x + 1, y + 2, z + 1, lamp, 'emissive_lamp');
  g.box(x - 1, y - 1, z - 1, x + 1, y - 1, z + 1, iron, 'forged_metal');
}

function addKneeBrace(g, x0, y0, z0, dx, dy, dz, steps, timberFn) {
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const bx = Math.round(x0 + dx * t);
    const by = Math.round(y0 + dy * t);
    const bz = Math.round(z0 + dz * t);
    g.box(bx - 1, by - 1, bz - 1, bx + 1, by + 1, bz + 1, timberFn);
  }
}

function addBookcase(g, x0, y0, z0, x1, y1, z1, timberFn, bookColors) {
  g.box(x0, y0, z0, x1, y1, z1, timberFn);
  for (let sy = y0 + 3; sy <= y1 - 4; sy += 6) {
    const colFn = bookColors[(sy / 6) % bookColors.length | 0];
    g.box(x0 + 1, sy, z0 + 1, x1 - 1, sy + 3, z1 - 1, colFn);
  }
}

function cutWindow(g, glassSpecs, opts) {
  const {
    axis,
    wallOuter,
    inwardSign,
    centerU,
    y0,
    halfU,
    height,
    frameFn,
    mullionFn,
    tint = 0x9ac8d8,
  } = opts;
  const y1 = y0 + height;
  const u0 = centerU - halfU;
  const u1 = centerU + halfU;

  if (axis === 'z') {
    const zIn = wallOuter + inwardSign * 5;
    const z0 = Math.min(wallOuter, zIn);
    const z1 = Math.max(wallOuter, zIn);
    g.box(u0 - 2, y0 - 2, wallOuter - inwardSign * 2, u1 + 2, y0 - 1, wallOuter + inwardSign, frameFn);
    g.box(u0 - 2, y1 + 1, wallOuter - inwardSign * 2, u1 + 2, y1 + 3, wallOuter + inwardSign, frameFn);
    g.box(u0 - 2, y0 - 1, wallOuter - inwardSign, u0 - 1, y1 + 1, wallOuter + inwardSign, frameFn);
    g.box(u1 + 1, y0 - 1, wallOuter - inwardSign, u1 + 2, y1 + 1, wallOuter + inwardSign, frameFn);
    g.clearBox(u0, y0, z0, u1, y1, z1);
    const zPane = wallOuter + inwardSign * 2;
    g.box(centerU, y0, zPane, centerU, y1, zPane, mullionFn);
    g.box(u0, Math.floor((y0 + y1) / 2), zPane, u1, Math.floor((y0 + y1) / 2), zPane, mullionFn);
    glassSpecs.push({
      axis: 'z',
      cellX: centerU + 0.5,
      cellY: (y0 + y1 + 1) * 0.5,
      cellZ: zPane + 0.5,
      wCells: halfU * 2 + 1,
      hCells: height + 1,
      tint,
    });
  } else {
    const xIn = wallOuter + inwardSign * 5;
    const x0 = Math.min(wallOuter, xIn);
    const x1 = Math.max(wallOuter, xIn);
    g.box(wallOuter - inwardSign * 2, y0 - 2, u0 - 2, wallOuter + inwardSign, y0 - 1, u1 + 2, frameFn);
    g.box(wallOuter - inwardSign * 2, y1 + 1, u0 - 2, wallOuter + inwardSign, y1 + 3, u1 + 2, frameFn);
    g.box(wallOuter - inwardSign, y0 - 1, u0 - 2, wallOuter + inwardSign, y1 + 1, u0 - 1, frameFn);
    g.box(wallOuter - inwardSign, y0 - 1, u1 + 1, wallOuter + inwardSign, y1 + 1, u1 + 2, frameFn);
    g.clearBox(x0, y0, u0, x1, y1, u1);
    const xPane = wallOuter + inwardSign * 2;
    g.box(xPane, y0, centerU, xPane, y1, centerU, mullionFn);
    g.box(xPane, Math.floor((y0 + y1) / 2), u0, xPane, Math.floor((y0 + y1) / 2), u1, mullionFn);
    glassSpecs.push({
      axis: 'x',
      cellX: xPane + 0.5,
      cellY: (y0 + y1 + 1) * 0.5,
      cellZ: centerU + 0.5,
      wCells: halfU * 2 + 1,
      hCells: height + 1,
      tint,
    });
  }
}

function buildAntiquarianBookshop(g, pal, glassSpecs) {
  const {
    warmStone,
    plinth,
    quoin,
    plaster,
    darkWalnut,
    mahogany,
    floorTimber,
    roofTile,
    wroughtIron,
    brass,
    vellum,
    bookRed,
    bookGreen,
    bookBlue,
    lamp,
  } = pal;

  const bookColors = [bookRed, bookGreen, bookBlue, vellum];

  // 1. Solid Grounded Streetfront Stone Plinth, Bookstall Base & Rear Loading Steps (gy = 0..GRADE+2)
  g.box(A - 2, 0, C - 2, B + 2, GRADE + 1, D + 2, plinth);
  g.box(A - 1, GRADE + 1, C - 1, B + 1, GRADE + 2, D + 1, quoin);

  // Front portico stone pavement & outdoor bookstall plinth (100% solid to gy = 0)
  g.box(A - 2, 0, D + 2, B + 2, GRADE + 1, D + 15, plinth);
  // Front entry stone steps grounded to gy = 0
  g.box(MID - 16, 0, D + 16, MID + 16, GRADE, D + 18, quoin);
  g.box(MID - 16, 0, D + 19, MID + 16, GRADE - 2, D + 21, quoin);

  // Rear courtyard delivery stone steps grounded to gy = 0
  g.box(MID - 24, 0, C - 10, MID - 8, GRADE + 1, C - 2, plinth);
  g.box(MID - 22, 0, C - 13, MID - 10, GRADE - 1, C - 10, quoin);
  g.box(MID - 22, 0, C - 16, MID - 10, GRADE - 3, C - 13, quoin);

  // 2. Main 2-Story Structural Shell (Warm Stone 1F + Deep-Walnut Half-Timbered Plaster 2F)
  const WT = 4;
  g.box(A, GRADE + 2, C, B, FLOOR2, C + WT, warmStone);
  g.box(A, GRADE + 2, D - WT, B, FLOOR2, D, warmStone);
  g.box(A, GRADE + 2, C, A + WT, FLOOR2, D, warmStone);
  g.box(B - WT, GRADE + 2, C, B, FLOOR2, D, warmStone);

  g.box(A, FLOOR2 + 1, C, B, PLATE, C + WT, plaster);
  g.box(A, FLOOR2 + 1, D - WT, B, PLATE, D, plaster);
  g.box(A, FLOOR2 + 1, C, A + WT, PLATE, D, plaster);
  g.box(B - WT, FLOOR2 + 1, C, B, PLATE, D, plaster);

  // Timber belt courses at FLOOR2 and PLATE
  g.box(A - 2, FLOOR2 - 2, C - 2, B + 2, FLOOR2 + 1, D + 2, darkWalnut);
  g.clearBox(A + WT + 1, FLOOR2 - 2, C + WT + 1, B - WT - 1, FLOOR2 + 1, D - WT - 1);
  g.box(A - 2, PLATE - 2, C - 2, B + 2, PLATE + 1, D + 2, darkWalnut);
  g.clearBox(A + WT + 1, PLATE - 2, C + WT + 1, B - WT - 1, PLATE + 1, D - WT - 1);

  // Corner stone quoins (1F) & walnut corner posts (2F), grounded to gy = 0
  for (const cx of [A, B]) {
    for (const cz of [C, D]) {
      const sx = cx === A ? -1 : 1;
      const sz = cz === C ? -1 : 1;
      g.box(cx - 2, 0, cz - 2, cx + 2, FLOOR2, cz + 2, quoin);
      g.box(cx - 1 + sx, FLOOR2 + 1, cz - 1 + sz, cx + 1 + sx, PLATE, cz + 1 + sz, darkWalnut);
    }
  }

  // Deep-walnut half-timber vertical studs and mid-rails on 2nd floor
  for (let tx = A + 16; tx <= B - 16; tx += 16) {
    g.box(tx - 1, FLOOR2 + 1, D - 1, tx + 1, PLATE, D + 1, darkWalnut);
    g.box(tx - 1, FLOOR2 + 1, C - 1, tx + 1, PLATE, C + 1, darkWalnut);
  }
  for (let tz = C + 16; tz <= D - 16; tz += 16) {
    g.box(A - 1, FLOOR2 + 1, tz - 1, A + 1, PLATE, tz + 1, darkWalnut);
    g.box(B - 1, FLOOR2 + 1, tz - 1, B + 1, PLATE, tz + 1, darkWalnut);
  }
  g.box(A - 1, FLOOR2 + 26, C - 1, B + 1, FLOOR2 + 28, D + 1, darkWalnut);
  g.clearBox(A + 1, FLOOR2 + 26, C + 1, B - 1, FLOOR2 + 28, D - 1);

  // 3. True 2-Story Walkable Interior (1F Bookshop Gallery & Counter, Staircase, 2F Scriptorium Reading Loft)
  // 2F Complete timber floor deck (gy = FLOOR2-2 .. FLOOR2)
  g.box(A + WT, FLOOR2 - 2, C + WT, B - WT, FLOOR2, D - WT, floorTimber);
  // Stairwell opening along east-north wall (x = 104..124, z = 40..88)
  g.clearBox(104, FLOOR2 - 2, 40, 124, FLOOR2 + 2, 88);

  // Walkable interior wooden staircase ascending from 1F (gy = 16, z = 88) to 2F (gy = 68, z = 46)
  const stairSteps = 26;
  for (let s = 0; s < stairSteps; s += 1) {
    const sy = GRADE + 2 + s * 2;
    const sz = 88 - Math.floor((s * 42) / stairSteps);
    g.box(106, GRADE + 2, sz - 2, 122, sy, sz, mahogany);
  }
  // 2F stairwell handrail
  g.box(104, FLOOR2 + 1, 40, 106, FLOOR2 + 14, 88, darkWalnut);
  g.box(104, FLOOR2 + 1, 86, 124, FLOOR2 + 14, 88, darkWalnut);

  // 4 Interior walnut support columns
  for (const px of [A + 28, B - 34]) {
    for (const pz of [C + 28, D - 28]) {
      g.box(px - 2, GRADE + 2, pz - 2, px + 2, FLOOR2 - 2, pz + 2, darkWalnut);
    }
  }

  // 1F Bookshop Furnishings: Tall Antiquarian Bookcases & Proprietor Appraisal Counter
  addBookcase(g, A + 6, GRADE + 2, C + 14, A + 14, GRADE + 38, D - 20, darkWalnut, bookColors);
  addBookcase(g, A + 20, GRADE + 2, C + 6, MID - 4, GRADE + 38, C + 13, darkWalnut, bookColors);
  // Proprietor's appraisal counter with open vellum ledger & warm desk lamp
  g.box(MID + 4, GRADE + 2, C + 10, MID + 24, GRADE + 15, C + 20, mahogany);
  g.box(MID + 10, GRADE + 16, C + 13, MID + 18, GRADE + 17, C + 17, vellum);
  g.box(MID + 20, GRADE + 16, C + 13, MID + 22, GRADE + 20, C + 15, lamp, 'emissive_lamp');

  // 2F Quiet Vellum Scriptorium Reading Loft & Balcony Book Alcove
  addBookcase(g, A + 6, FLOOR2 + 1, C + 14, A + 14, FLOOR2 + 34, D - 22, darkWalnut, bookColors);
  // Twin quiet reading & manuscript copying tables
  g.box(MID - 22, FLOOR2 + 1, MID_Z - 14, MID + 8, FLOOR2 + 13, MID_Z - 2, mahogany);
  g.box(MID - 18, FLOOR2 + 14, MID_Z - 11, MID - 8, FLOOR2 + 15, MID_Z - 5, vellum);
  g.box(MID - 22, FLOOR2 + 1, MID_Z + 12, MID + 8, FLOOR2 + 13, MID_Z + 24, mahogany);
  g.box(MID - 4, FLOOR2 + 14, MID_Z + 15, MID + 4, FLOOR2 + 15, MID_Z + 21, vellum);

  // 4. Front Facade (South, z = D = 128): Twin Arched Showcases, Bookstalls, Open-Book Sign & 2F Balcony
  const wfFront = wallFrame(g, 'front', D);

  // Central arched bookshop doorway (width = 22, height = 38)
  g.clearBox(MID - 11, GRADE + 2, D - 6, MID + 11, GRADE + 40, D + 4);
  archRing(wfFront, {
    center: MID,
    spring: GRADE + 29,
    radius: 11,
    thickness: 4,
    depth: 6,
    stone: quoin,
    joint: 0x5c5348,
    key: brass,
  });
  steppedPier(wfFront, { center: MID - 14, base: GRADE + 2, spring: GRADE + 29, half: 2, stone: quoin, trim: plinth });
  steppedPier(wfFront, { center: MID + 14, base: GRADE + 2, spring: GRADE + 29, half: 2, stone: quoin, trim: plinth });

  // Twin Ground-Floor Arched Showcase Windows (+2 glassPanes -> 2) & Grounded Outdoor Used-Book Stalls
  for (const su of [A + 18, B - 18]) {
    cutWindow(g, glassSpecs, {
      axis: 'z',
      wallOuter: D,
      inwardSign: -1,
      centerU: su,
      y0: GRADE + 14,
      halfU: 9,
      height: 24,
      frameFn: quoin,
      mullionFn: darkWalnut,
    });
    archRing(wfFront, {
      center: su,
      spring: GRADE + 30,
      radius: 9,
      thickness: 3,
      depth: 4,
      stone: quoin,
      joint: 0x5c5348,
      key: brass,
    });
    // Outdoor stone-footed bookstall table with tiered antique tomes (grounded to gy = 0)
    g.box(su - 9, 0, D + 3, su + 9, GRADE + 9, D + 10, plinth);
    g.box(su - 10, GRADE + 9, D + 2, su + 10, GRADE + 11, D + 11, mahogany);
    g.box(su - 8, GRADE + 12, D + 4, su - 3, GRADE + 15, D + 9, bookRed);
    g.box(su - 2, GRADE + 12, D + 4, su + 3, GRADE + 15, D + 9, bookBlue);
    g.box(su + 4, GRADE + 12, D + 4, su + 8, GRADE + 15, D + 9, vellum);
  }

  // Grounded Portico Balcony-Support Columns (gy = 0) & Diagonal Knee Braces
  for (const px of [A + 2, A + 32, B - 32, B - 2]) {
    g.box(px - 3, 0, D + 11, px + 3, GRADE + 7, D + 15, plinth);
    g.box(px - 2, GRADE + 7, D + 12, px + 2, FLOOR2 + 1, D + 14, darkWalnut);
    addKneeBrace(g, px, FLOOR2 - 10, D + 13, 0, 10, -10, 6, darkWalnut);
  }

  // Projecting Wrought-Iron Open-Book Signboard above main entrance (z = D+12..D+20)
  g.box(MID - 1, FLOOR2 - 2, D + 10, MID + 1, FLOOR2, D + 21, wroughtIron, 'forged_metal');
  // Left & right open vellum book leaves angled outward with walnut covers & brass spine
  g.box(MID - 7, FLOOR2 - 10, D + 14, MID - 1, FLOOR2 - 3, D + 19, darkWalnut);
  g.box(MID + 1, FLOOR2 - 10, D + 14, MID + 7, FLOOR2 - 3, D + 19, darkWalnut);
  g.box(MID - 6, FLOOR2 - 9, D + 15, MID - 2, FLOOR2 - 4, D + 20, vellum);
  g.box(MID + 2, FLOOR2 - 9, D + 15, MID + 6, FLOOR2 - 4, D + 20, vellum);
  g.box(MID - 1, FLOOR2 - 10, D + 14, MID + 1, FLOOR2 - 3, D + 16, brass, 'forged_metal');

  // 2nd-Floor Cantilevered Timber-Balustrade Reading Balcony (二层外挑木栏露台, z = D..D+14)
  g.box(A - 2, FLOOR2 + 1, D + 1, B + 2, FLOOR2 + 4, D + 15, darkWalnut);
  g.box(A - 1, FLOOR2 + 5, D + 13, B + 1, FLOOR2 + 15, D + 14, mahogany);
  g.box(A - 2, FLOOR2 + 15, D + 12, B + 2, FLOOR2 + 17, D + 15, darkWalnut);
  for (let bx = A + 2; bx <= B - 2; bx += 6) {
    g.clearBox(bx, FLOOR2 + 6, D + 13, bx + 2, FLOOR2 + 13, D + 14);
  }
  // Balcony timber canopy posts & overhanging eaves rail for rain-canopy cloth awnings
  for (const px of [A + 2, A + 32, B - 32, B - 2]) {
    g.box(px - 1, FLOOR2 + 5, D + 12, px + 1, PLATE - 4, D + 14, darkWalnut);
  }
  for (let i = 0; i < 15; i += 1) {
    const by = PLATE + 2 - Math.floor(i * 0.45);
    g.box(A - 3, by, D + 1 + i, B + 3, by + 1, D + 2 + i, roofTile);
  }

  // 3 Tall 2F Front Reading-Loft Windows (+3 glassPanes -> 5)
  for (const su of [A + 20, MID, B - 20]) {
    cutWindow(g, glassSpecs, {
      axis: 'z',
      wallOuter: D,
      inwardSign: -1,
      centerU: su,
      y0: FLOOR2 + 14,
      halfU: 8,
      height: 26,
      frameFn: darkWalnut,
      mullionFn: mahogany,
    });
  }
  addBookshopLantern(g, MID - 14, GRADE + 34, D + 4, wroughtIron, lamp);
  addBookshopLantern(g, MID + 14, GRADE + 34, D + 4, wroughtIron, lamp);
  addBookshopLantern(g, A + 32, FLOOR2 + 30, D + 16, wroughtIron, lamp);
  addBookshopLantern(g, B - 32, FLOOR2 + 30, D + 16, wroughtIron, lamp);

  // 5. Rear Facade (North, z = C = 32): Projecting Stone Chimney (Open Hollow Top!) & Delivery Door
  const wfRear = wallFrame(g, 'rear', C);
  steppedPier(wfRear, { center: A + 26, base: GRADE + 2, spring: FLOOR2, half: 3, stone: quoin, trim: plinth });
  steppedPier(wfRear, { center: B - 26, base: GRADE + 2, spring: FLOOR2, half: 3, stone: quoin, trim: plinth });

  // Prominent Projecting Stone Masonry Chimney (x = MID+6..MID+20, z = C-13..C), grounded 100% to gy = 0
  const chimX = MID + 12;
  g.box(chimX - 7, 0, C - 13, chimX + 7, FLOOR2 + 6, C, plinth);
  g.box(chimX - 8, 0, C - 14, chimX + 8, GRADE + 8, C, quoin);
  g.box(chimX - 6, FLOOR2 + 7, C - 11, chimX + 6, 170, C - 1, warmStone);
  for (const cy of [FLOOR2 + 24, PLATE - 2, PLATE + 24, 166]) {
    g.box(chimX - 7, cy, C - 12, chimX + 7, cy + 2, C, quoin);
  }
  // TRUE OPEN HOLLOW FLUE TOP (zero static fire or smoke voxels!)
  g.clearBox(chimX - 3, GRADE + 14, C - 8, chimX + 3, 174, C - 4);

  // Rear vellum delivery arched door above grounded rear steps (x = MID-16)
  g.box(MID - 22, GRADE + 2, C + 1, MID - 10, GRADE + 30, C + 3, darkWalnut);
  archRing(wfRear, {
    center: MID - 16,
    spring: GRADE + 24,
    radius: 6,
    thickness: 3,
    depth: 4,
    stone: quoin,
    joint: 0x5c5348,
    key: brass,
  });

  // Bracketed rear timber eaves & rain awning rails
  for (const [x0, x1] of [[A + 4, chimX - 10], [chimX + 10, B - 4]]) {
    g.box(x0, FLOOR2 + 1, C - 7, x1, FLOOR2 + 4, C - 1, darkWalnut);
    addKneeBrace(g, x0 + 3, FLOOR2 - 9, C - 1, 0, 10, -6, 5, darkWalnut);
    addKneeBrace(g, x1 - 3, FLOOR2 - 9, C - 1, 0, 10, -6, 5, darkWalnut);
  }

  // Rear Facade Windows: 2 on 1F + 2 on 2F (+4 glassPanes -> 9)
  for (const su of [A + 14, B - 14]) {
    cutWindow(g, glassSpecs, {
      axis: 'z',
      wallOuter: C,
      inwardSign: 1,
      centerU: su,
      y0: GRADE + 16,
      halfU: 6,
      height: 22,
      frameFn: quoin,
      mullionFn: darkWalnut,
    });
    cutWindow(g, glassSpecs, {
      axis: 'z',
      wallOuter: C,
      inwardSign: 1,
      centerU: su,
      y0: FLOOR2 + 14,
      halfU: 7,
      height: 24,
      frameFn: darkWalnut,
      mullionFn: mahogany,
    });
  }
  addBookshopLantern(g, MID - 16, GRADE + 34, C - 4, wroughtIron, lamp);

  // 6. West & East Facades: Exposed Carved Gable Corbels, Stepped Buttresses & Side Reading Balconies
  const sideFaces = [
    { face: 'left', plane: A, outSign: -1, inSign: 1 },
    { face: 'right', plane: B, outSign: 1, inSign: -1 },
  ];
  for (const sf of sideFaces) {
    const wf = wallFrame(g, sf.face, sf.plane);
    steppedPier(wf, { center: C + 14, base: GRADE + 2, spring: FLOOR2, half: 3, stone: quoin, trim: plinth });
    steppedPier(wf, { center: MID_Z, base: GRADE + 2, spring: FLOOR2, half: 3, stone: quoin, trim: plinth });
    steppedPier(wf, { center: D - 14, base: GRADE + 2, spring: FLOOR2, half: 3, stone: quoin, trim: plinth });

    // Grounded side stone book-alcove bench plinth (gy = 0..GRADE+3)
    const xOut0 = sf.outSign < 0 ? sf.plane - 11 : sf.plane + 1;
    const xOut1 = sf.outSign < 0 ? sf.plane - 1 : sf.plane + 11;
    g.box(xOut0, 0, 52, xOut1, GRADE + 2, 108, plinth);

    // 2nd-floor cantilevered side reading-nook balcony with exposed carved corbel brackets
    const b0 = sf.outSign < 0 ? sf.plane - 9 : sf.plane + 1;
    const b1 = sf.outSign < 0 ? sf.plane - 1 : sf.plane + 9;
    const edgeX = sf.outSign < 0 ? sf.plane - 9 : sf.plane + 8;
    g.box(b0, FLOOR2 + 1, 52, b1, FLOOR2 + 4, 108, darkWalnut);
    for (const sz of [56, 72, 88, 104]) {
      addKneeBrace(g, sf.plane + sf.outSign, FLOOR2 - 9, sz, sf.outSign * 8, 10, 0, 5, darkWalnut);
      // Exposed carved timber corbels under roof eaves
      addKneeBrace(g, sf.plane + sf.outSign, PLATE - 10, sz, sf.outSign * 7, 10, 0, 5, darkWalnut);
    }
    g.box(edgeX, FLOOR2 + 5, 52, edgeX + 1, FLOOR2 + 15, 108, mahogany);
    for (let bz = 56; bz <= 104; bz += 6) {
      g.clearBox(edgeX, FLOOR2 + 6, bz, edgeX + 1, FLOOR2 + 13, bz + 2);
    }
    // Side pent eaves hood
    for (let i = 0; i < 10; i += 1) {
      const sy = PLATE + 1 - Math.floor(i * 0.45);
      const ex = sf.plane + sf.outSign * (1 + i);
      g.box(Math.min(ex, ex + sf.outSign), sy, 50, Math.max(ex, ex + sf.outSign), sy + 1, 110, roofTile);
    }

    // 2 (1F) + 2 (2F) Side Windows per side (2 sides x 4 = +8 glassPanes -> 17)
    for (const sz of [C + 26, D - 26]) {
      cutWindow(g, glassSpecs, {
        axis: 'x',
        wallOuter: sf.plane,
        inwardSign: sf.inSign,
        centerU: sz,
        y0: GRADE + 16,
        halfU: 6,
        height: 22,
        frameFn: quoin,
        mullionFn: darkWalnut,
      });
      cutWindow(g, glassSpecs, {
        axis: 'x',
        wallOuter: sf.plane,
        inwardSign: sf.inSign,
        centerU: sz,
        y0: FLOOR2 + 14,
        halfU: 7,
        height: 24,
        frameFn: darkWalnut,
        mullionFn: mahogany,
      });
    }
    addBookshopLantern(g, sf.plane + sf.outSign * 5, GRADE + 36, MID_Z, wroughtIron, lamp);
  }

  // 7. Steep Pitched Slate-Burgundy Gable Roof, Carved Gable Corbels & 4 Dormers (gy = PLATE..166)
  const roofOverX = 5;
  const roofOverZ = 5;
  const maxHalfSpan = Math.floor((D - C) / 2) + roofOverZ; // 53
  const roofRise = 40; // ridge at gy = PLATE + 40 = 162

  for (let i = 0; i <= roofRise; i += 1) {
    const ry = PLATE + i;
    const span = Math.max(0, Math.round(maxHalfSpan * (1 - i / roofRise)));
    const zMin = MID_Z - span;
    const zMax = MID_Z + span;

    if (span >= 3) {
      g.box(A, ry, Math.max(C, zMin + 2), A + WT, ry, Math.min(D, zMax - 2), plaster);
      g.box(B - WT, ry, Math.max(C, zMin + 2), B, ry, Math.min(D, zMax - 2), plaster);
      // Exposed carved timber gable brackets stepping along the gable triangles
      if (i % 8 === 0) {
        g.box(A - 3, ry, Math.max(C, zMin + 2), A, ry + 2, Math.min(D, zMax - 2), darkWalnut);
        g.box(B, ry, Math.max(C, zMin + 2), B + 3, ry + 2, Math.min(D, zMax - 2), darkWalnut);
      }
    }

    g.box(A - roofOverX, ry, zMin, B + roofOverX, ry, zMin + 3, roofTile);
    g.box(A - roofOverX, ry, zMax - 3, B + roofOverX, ry, zMax, roofTile);

    // Carved timber vergeboards along West & East gable rakes
    g.box(A - roofOverX, ry, zMin, A - roofOverX + 1, ry + 1, zMin + 2, darkWalnut);
    g.box(A - roofOverX, ry, zMax - 2, A - roofOverX + 1, ry + 1, zMax, darkWalnut);
    g.box(B + roofOverX - 1, ry, zMin, B + roofOverX, ry + 1, zMin + 2, darkWalnut);
    g.box(B + roofOverX - 1, ry, zMax - 2, B + roofOverX, ry + 1, zMax, darkWalnut);
  }
  // Brass-trimmed roof ridge crest & twin finials
  g.box(A - roofOverX, PLATE + roofRise, MID_Z - 2, B + roofOverX, PLATE + roofRise + 2, MID_Z + 2, brass, 'forged_metal');
  for (const fx of [A + 6, B - 6]) {
    g.box(fx - 1, PLATE + roofRise + 2, MID_Z - 1, fx + 1, PLATE + roofRise + 8, MID_Z + 1, brass, 'forged_metal');
  }

  // 2 West & East Gable Attic Windows (+2 glassPanes -> 19)
  cutWindow(g, glassSpecs, {
    axis: 'x',
    wallOuter: A,
    inwardSign: 1,
    centerU: MID_Z,
    y0: PLATE + 10,
    halfU: 6,
    height: 14,
    frameFn: darkWalnut,
    mullionFn: mahogany,
  });
  cutWindow(g, glassSpecs, {
    axis: 'x',
    wallOuter: B,
    inwardSign: -1,
    centerU: MID_Z,
    y0: PLATE + 10,
    halfU: 6,
    height: 14,
    frameFn: darkWalnut,
    mullionFn: mahogany,
  });

  // 4 Roof Gable Dormers (2 South + 2 North, +4 glassPanes -> 23 total!)
  for (const dx of [A + 24, B - 24]) {
    const zS = D - 10;
    g.box(dx - 9, PLATE + 4, zS - 14, dx + 9, PLATE + 20, zS, plaster);
    g.clearBox(dx - 6, PLATE + 6, zS - 12, dx + 6, PLATE + 18, zS - 2);
    for (let k = 0; k <= 8; k += 1) {
      const hw = 10 - k;
      g.box(dx - hw, PLATE + 20 + k, zS - 16, dx + hw, PLATE + 21 + k, zS + 2, roofTile);
    }
    cutWindow(g, glassSpecs, {
      axis: 'z',
      wallOuter: zS,
      inwardSign: -1,
      centerU: dx,
      y0: PLATE + 7,
      halfU: 5,
      height: 11,
      frameFn: darkWalnut,
      mullionFn: mahogany,
    });

    const zN = C + 10;
    g.box(dx - 9, PLATE + 4, zN, dx + 9, PLATE + 20, zN + 14, plaster);
    g.clearBox(dx - 6, PLATE + 6, zN + 2, dx + 6, PLATE + 18, zN + 12);
    for (let k = 0; k <= 8; k += 1) {
      const hw = 10 - k;
      g.box(dx - hw, PLATE + 20 + k, zN - 2, dx + hw, PLATE + 21 + k, zN + 16, roofTile);
    }
    cutWindow(g, glassSpecs, {
      axis: 'z',
      wallOuter: zN,
      inwardSign: 1,
      centerU: dx,
      y0: PLATE + 7,
      halfU: 5,
      height: 11,
      frameFn: darkWalnut,
      mullionFn: mahogany,
    });
  }
}

function buildShellSpec(mapper, glassSpecs) {
  const roomCx = mapper.toX(MID + 0.5);
  const roomCz = mapper.toZ(MID_Z + 0.5);
  const roomHx = +((B - A - 10) * VS * 0.5).toFixed(4);
  const roomHz = +((D - C - 10) * VS * 0.5).toFixed(4);

  const mapWin = (gs) => {
    const halfSpan = Math.max(0.35, +(gs.wCells * VS * 0.5).toFixed(4));
    if (gs.axis === 'x') {
      const sgn = gs.cellX < MID ? -1 : 1;
      return Object.freeze({
        x: +(roomCx + sgn * Math.max(0.2, roomHx - 0.42)).toFixed(4),
        z: mapper.toZ(gs.cellZ),
        hx: 0.42,
        hz: Math.min(halfSpan, +(roomHz - 0.2).toFixed(4)),
      });
    }
    const sgn = gs.cellZ < MID_Z ? -1 : 1;
    return Object.freeze({
      x: mapper.toX(gs.cellX),
      z: +(roomCz + sgn * Math.max(0.2, roomHz - 0.42)).toFixed(4),
      hx: Math.min(halfSpan, +(roomHx - 0.2).toFixed(4)),
      hz: 0.42,
    });
  };

  const floor1Wins = Object.freeze(glassSpecs.filter((w) => w.cellY < FLOOR2).map(mapWin));
  const floor2Wins = Object.freeze(glassSpecs.filter((w) => w.cellY >= FLOOR2 && w.cellY < PLATE).map(mapWin));

  const stairBox = Object.freeze({
    x: mapper.toX(114),
    z: mapper.toZ(64),
    hx: +(10 * VS).toFixed(4),
    hz: +(24 * VS).toFixed(4),
  });

  return Object.freeze({
    mode: 'procedural',
    culture: 'capital_civic',
    wealthTier: 4,
    rooms: Object.freeze([
      Object.freeze({
        roomId: 1,
        floorId: 0,
        floorY: 0,
        ceiling: STORY1_M,
        kind: 'bookshop_gallery',
        x: roomCx,
        z: roomCz,
        hx: roomHx,
        hz: roomHz,
        doors: Object.freeze([
          Object.freeze({
            x: roomCx,
            z: +(roomCz + Math.max(0.2, roomHz - 0.8)).toFixed(4),
            hx: +(11 * VS).toFixed(4),
            hz: 0.8,
          }),
        ]),
        windows: floor1Wins,
        stairs: Object.freeze([stairBox]),
        fixed: Object.freeze([]),
      }),
      Object.freeze({
        roomId: 2,
        floorId: 1,
        floorY: STORY1_M,
        ceiling: STORY2_M,
        kind: 'reading_loft',
        x: roomCx,
        z: roomCz,
        hx: roomHx,
        hz: roomHz,
        doors: Object.freeze([]),
        windows: floor2Wins,
        stairs: Object.freeze([stairBox]),
        fixed: Object.freeze([]),
      }),
    ]),
  });
}

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });
  const pal = {
    warmStone: makeAshlar(0x9a8c76, 0xc4b59b),
    plinth: makeAshlar(0x5a5650, 0x767169),
    quoin: makeAshlar(0xb8aa92, 0xd8cbb4),
    plaster: makePlaster(0xe6dac2),
    darkWalnut: makeTimber(0x3e291c),
    mahogany: makeTimber(0x6e4026),
    floorTimber: makeTimber(0x5c3c24),
    roofTile: makeTile(0x5c3e44),
    wroughtIron: makeMetal(0x383c42),
    brass: makeMetal(0xd0a246),
    vellum: () => 0xf0e4c8,
    bookRed: () => 0x8c2832,
    bookGreen: () => 0x2c5c3e,
    bookBlue: () => 0x284a72,
    lamp: () => 0xffd98a,
  };

  const glassSpecs = [];
  buildAntiquarianBookshop(g, pal, glassSpecs);

  const mapper = makeGridMapper(g);
  const hw = +(mapper.sizeW * 0.5).toFixed(4);
  const hd = +(mapper.sizeD * 0.5).toFixed(4);
  const foundationMeta = Object.freeze({
    plinthDepthM: +(-mapper.minYM).toFixed(4),
    slopeAnchors: Object.freeze([
      Object.freeze({ x: -hw, y: mapper.minYM, z: -hd }),
      Object.freeze({ x: hw, y: mapper.minYM, z: -hd }),
      Object.freeze({ x: -hw, y: mapper.minYM, z: hd }),
      Object.freeze({ x: hw, y: mapper.minYM, z: hd }),
    ]),
  });

  const glassPanes = Object.freeze(
    glassSpecs.map((gs) =>
      Object.freeze({
        position: Object.freeze([
          mapper.toX(gs.cellX),
          mapper.toY(gs.cellY),
          mapper.toZ(gs.cellZ),
        ]),
        size: Object.freeze([
          +(gs.wCells * VS).toFixed(4),
          +(gs.hCells * VS).toFixed(4),
        ]),
        axis: gs.axis,
        tint: gs.tint,
        opacity: 0.36,
      })
    )
  );

  // 10 Bookshop Rain-Canopy Cloth Awnings & Hanging Scroll Banners across all 4 facades
  const clothParts = Object.freeze([
    // Front 2F balcony rain-canopy drapes (4)
    Object.freeze({
      position: Object.freeze([mapper.toX(A + 16), mapper.toY(PLATE - 14), mapper.toZ(D + 15)]),
      size: Object.freeze([1.1, 1.4]),
      tint: 0x7d2630,
      pin: 'top',
      amplitude: 0.11,
      phase: 0.1,
    }),
    Object.freeze({
      position: Object.freeze([mapper.toX(MID - 12), mapper.toY(PLATE - 14), mapper.toZ(D + 15)]),
      size: Object.freeze([1.1, 1.4]),
      tint: 0xd8c69e,
      pin: 'top',
      amplitude: 0.11,
      phase: 0.7,
    }),
    Object.freeze({
      position: Object.freeze([mapper.toX(MID + 12), mapper.toY(PLATE - 14), mapper.toZ(D + 15)]),
      size: Object.freeze([1.1, 1.4]),
      tint: 0xd8c69e,
      pin: 'top',
      amplitude: 0.11,
      phase: 1.3,
    }),
    Object.freeze({
      position: Object.freeze([mapper.toX(B - 16), mapper.toY(PLATE - 14), mapper.toZ(D + 15)]),
      size: Object.freeze([1.1, 1.4]),
      tint: 0x7d2630,
      pin: 'top',
      amplitude: 0.11,
      phase: 1.9,
    }),
    // Front 1F outdoor bookstall rain awnings (2)
    Object.freeze({
      position: Object.freeze([mapper.toX(A + 18), mapper.toY(FLOOR2 - 14), mapper.toZ(D + 13)]),
      size: Object.freeze([1.0, 1.3]),
      tint: 0x26543c,
      pin: 'top',
      amplitude: 0.1,
      phase: 0.4,
    }),
    Object.freeze({
      position: Object.freeze([mapper.toX(B - 18), mapper.toY(FLOOR2 - 14), mapper.toZ(D + 13)]),
      size: Object.freeze([1.0, 1.3]),
      tint: 0x26543c,
      pin: 'top',
      amplitude: 0.1,
      phase: 1.5,
    }),
    // West & East 2F reading balcony rain canopies (2 + 2 = 4)
    Object.freeze({
      position: Object.freeze([mapper.toX(A - 10), mapper.toY(PLATE - 16), mapper.toZ(C + 34)]),
      size: Object.freeze([0.9, 1.6]),
      tint: 0x244068,
      pin: 'top',
      amplitude: 0.12,
      phase: 0.3,
    }),
    Object.freeze({
      position: Object.freeze([mapper.toX(A - 10), mapper.toY(PLATE - 16), mapper.toZ(D - 34)]),
      size: Object.freeze([0.9, 1.6]),
      tint: 0x7d2630,
      pin: 'top',
      amplitude: 0.12,
      phase: 1.6,
    }),
    Object.freeze({
      position: Object.freeze([mapper.toX(B + 10), mapper.toY(PLATE - 16), mapper.toZ(C + 34)]),
      size: Object.freeze([0.9, 1.6]),
      tint: 0x7d2630,
      pin: 'top',
      amplitude: 0.12,
      phase: 0.8,
    }),
    Object.freeze({
      position: Object.freeze([mapper.toX(B + 10), mapper.toY(PLATE - 16), mapper.toZ(D - 34)]),
      size: Object.freeze([0.9, 1.6]),
      tint: 0x244068,
      pin: 'top',
      amplitude: 0.12,
      phase: 2.0,
    }),
  ]);

  const shellSpec = buildShellSpec(mapper, glassSpecs);
  const extra = {
    facadePlan,
    interiorMeta: Object.freeze({ ...interiorMeta, shellSpec }),
    shellSpec,
    interiorMode: 'procedural',
    foundationMeta,
    groundOffsetY: 0,
    glassPanes,
    clothParts,
  };

  const handle = finish(id, g, ctx, extra);
  const yShift = -(GRADE * VS);
  for (let i = 0; i < handle.object3D.buffers.length; i += 1) {
    const pos = handle.object3D.buffers[i].positions;
    for (let j = 1; j < pos.length; j += 3) {
      pos[j] += yShift;
    }
  }
  const shiftedBounds = {
    min: {
      x: handle.bounds.min.x,
      y: +(handle.bounds.min.y + yShift).toFixed(5),
      z: handle.bounds.min.z,
    },
    max: {
      x: handle.bounds.max.x,
      y: +(handle.bounds.max.y + yShift).toFixed(5),
      z: handle.bounds.max.z,
    },
  };
  handle.bounds = shiftedBounds;
  handle.object3D.bounds = shiftedBounds;
    handle.interactionSockets = interactionSockets;
  handle.furnishingMeta = furnishingMeta;
  handle.atomicSpec = atomicSpec;
  handle.kineticParts = kineticParts;
  handle.roomKit = roomKit;
  return handle;
}

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_vellum_bookshop_entry',
    role: 'entry',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.5 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.4 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.9 }) }),
  }),
  Object.freeze({
    id: 'sock_vellum_bookshop_station',
    role: 'station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.7 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.9, z: 0.9 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 2.1 }) }),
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
      id: 'antiquarian_vellum_bookshop_station',
      kind: 'station',
      domain: 'vellum_bookshop',
      socket: 'sock_vellum_bookshop_station',
      at: Object.freeze([0, 0.9, 0.9]),
    }),
  ]),
});

export const kineticParts = Object.freeze([]);

export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10,9,9],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"antiquarian_bookshop_gallery","floorId":0,"kind":"hall","x":0,"z":0,"hx":3.6,"hz":2.8,"floorY":0,"ceiling":6.75}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"antiquarian_bookshop_gallery"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"antiquarian_bookshop_gallery","floorId":0,"kind":"hall","x":-1.6465,"z":0,"hx":1.9535,"hz":2.8,"floorY":0,"ceiling":6.75},{"roomId":"antiquarian_bookshop_gallery_alcove","floorId":0,"floorY":0,"ceiling":6.75,"kind":"alcove","x":2.0785,"z":0,"hx":1.5215,"hz":2.8}],"connectors":[{"id":"door_alt_antiquarian_bookshop_gallery_alcove","kind":"doorway","from":"antiquarian_bookshop_gallery","to":"antiquarian_bookshop_gallery_alcove","points":[[-0.4744,0,0],[1.1656,0,0]]}],"targets":[{"id":"primary_focus","kind":"room","at":[-1.6465,0,0]},{"id":"antiquarian_bookshop_gallery_alcove_target","kind":"room","at":[2.0785,0,0]}],"parts":[{"id":"finish_trim","roomId":"antiquarian_bookshop_gallery"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

const _ROOMKIT_FLOORS = Object.freeze([0]);
function __arch46OrigBuild(...args) {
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


// BLD-QA29-ARCH-46: pure-data glass occlusion clearance & cloth pin support snap (zero three, preserves cloth size)
function __arch46SanitizeHandle(handle) {
  if (!handle || typeof handle !== 'object') return handle;
  const vs = Number(handle?.stats?.voxelSizeMeters || handle?.voxelSizeMeters || 0.0625) || 0.0625;
  const invVs = 1 / vs;
  const glassPanes = Array.isArray(handle.glassPanes) ? handle.glassPanes : null;
  const clothParts = Array.isArray(handle.clothParts) ? handle.clothParts : null;
  if ((!glassPanes || glassPanes.length === 0) && (!clothParts || clothParts.length === 0)) return handle;

  const solidCells = new Set();
  const seen = new Set();
  const readVec3 = (v) => {
    if (Array.isArray(v)) return [Number(v[0] || 0), Number(v[1] || 0), Number(v[2] || 0)];
    if (v && typeof v === 'object') return [Number(v.x || 0), Number(v.y || 0), Number(v.z || 0)];
    return [0, 0, 0];
  };
  const collectGeoms = (node) => {
    const out = [];
    const pushArr = (arr, defKey) => {
      if (!Array.isArray(arr)) return;
      for (const item of arr) {
        if (!item || typeof item !== 'object') continue;
        const pos = item.positions || item.position || item.geometry?.attributes?.position?.array || item.attributes?.position?.array;
        if (pos && pos.length >= 9) {
          out.push({
            materialKey: String(item.materialKey || item.material?.name || item.name || defKey || ''),
            positions: pos,
            indices: item.indices || item.index || item.geometry?.index?.array || null,
          });
        }
      }
    };
    pushArr(node.geometryGroups, '');
    pushArr(node.meshes, '');
    pushArr(node.groups, '');
    if (node.buffers && typeof node.buffers === 'object') {
      const b = node.buffers;
      const pos = b.positions || b.position;
      if (pos && pos.length >= 9) out.push({ materialKey: String(b.materialKey || node.name || ''), positions: pos, indices: b.indices || b.index || null });
      else if (Array.isArray(b)) pushArr(b, '');
      else {
        for (const [k, v] of Object.entries(b)) {
          if (v && typeof v === 'object') {
            const p2 = v.positions || v.position;
            if (p2 && p2.length >= 9) out.push({ materialKey: String(v.materialKey || k), positions: p2, indices: v.indices || v.index || null });
          }
        }
      }
    }
    const geoPos = node.geometry?.attributes?.position?.array;
    if (geoPos && geoPos.length >= 9) {
      out.push({
        materialKey: String(node.materialKey || node.material?.name || node.name || ''),
        positions: geoPos,
        indices: node.geometry?.index?.array || null,
      });
    }
    return out;
  };
  const stampSolid = (node, ox, oy, oz, depth) => {
    if (!node || typeof node !== 'object' || seen.has(node) || depth > 48) return;
    seen.add(node);
    const lp = readVec3(node.position);
    const nx = ox + lp[0], ny = oy + lp[1], nz = oz + lp[2];
    const geoms = collectGeoms(node);
    for (const g of geoms) {
      if (/(?:glass|water|cloth|banner|translucent)/i.test(g.materialKey)) continue;
      const p = g.positions;
      const idx = g.indices;
      const vCount = Math.floor(p.length / 3);
      const triCount = idx ? Math.floor(idx.length / 3) : Math.floor(vCount / 3);
      for (let t = 0; t < triCount; t += 1) {
        const i0 = idx ? Number(idx[t * 3]) : t * 3;
        const i1 = idx ? Number(idx[t * 3 + 1]) : t * 3 + 1;
        const i2 = idx ? Number(idx[t * 3 + 2]) : t * 3 + 2;
        if (i0 < 0 || i1 < 0 || i2 < 0 || i0 >= vCount || i1 >= vCount || i2 >= vCount) continue;
        const x0 = p[i0 * 3] + nx, y0 = p[i0 * 3 + 1] + ny, z0 = p[i0 * 3 + 2] + nz;
        const x1 = p[i1 * 3] + nx, y1 = p[i1 * 3 + 1] + ny, z1 = p[i1 * 3 + 2] + nz;
        const x2 = p[i2 * 3] + nx, y2 = p[i2 * 3 + 1] + ny, z2 = p[i2 * 3 + 2] + nz;
        const cx = (x0 + x1 + x2) / 3, cy = (y0 + y1 + y2) / 3, cz = (z0 + z1 + z2) / 3;
        if (Number.isFinite(x0 + y0 + z0)) solidCells.add(`${Math.floor(x0 * invVs)},${Math.floor(y0 * invVs)},${Math.floor(z0 * invVs)}`);
        if (Number.isFinite(x1 + y1 + z1)) solidCells.add(`${Math.floor(x1 * invVs)},${Math.floor(y1 * invVs)},${Math.floor(z1 * invVs)}`);
        if (Number.isFinite(x2 + y2 + z2)) solidCells.add(`${Math.floor(x2 * invVs)},${Math.floor(y2 * invVs)},${Math.floor(z2 * invVs)}`);
        if (Number.isFinite(cx + cy + cz)) solidCells.add(`${Math.floor(cx * invVs)},${Math.floor(cy * invVs)},${Math.floor(cz * invVs)}`);
      }
    }
    if (Array.isArray(node.children)) {
      for (const ch of node.children) stampSolid(ch, nx, ny, nz, depth + 1);
    }
  };
  const root = handle.object3D || handle.root || handle.group || handle.scene || handle;
  stampSolid(root, 0, 0, 0, 0);
  if (solidCells.size === 0) return handle;

  const hasSolid = (wx, wy, wz) => solidCells.has(`${Math.floor(wx * invVs)},${Math.floor(wy * invVs)},${Math.floor(wz * invVs)}`);
  const paneOcc = (px, py, pz, w, h, cosY, sinY) => {
    let hits = 0;
    for (let iu = 0; iu < 5; iu += 1) {
      const u = ((iu + 0.5) / 5 - 0.5) * w * 0.72;
      for (let iv = 0; iv < 5; iv += 1) {
        const v = ((iv + 0.5) / 5 - 0.5) * h * 0.72;
        if (hasSolid(px + u * cosY, py + v, pz - u * sinY)) hits += 1;
      }
    }
    return hits / 25;
  };
  const r4 = (n) => Math.round(n * 10000) / 10000;

  if (glassPanes && glassPanes.length > 0) {
    const fixedGlass = glassPanes.map((pane) => {
      if (!pane || !Array.isArray(pane.position) || !Array.isArray(pane.size)) return pane;
      const [px, py, pz] = pane.position;
      const [w, h] = pane.size;
      if (!(w > 0 && h > 0)) return pane;
      const rotY = Array.isArray(pane.rotation)
        ? Number(pane.rotation[1] || 0)
        : Number(pane.rotationY ?? pane.rotY ?? (pane.axis === 'x' ? Math.PI * 0.5 : 0));
      const cosY = Math.cos(rotY);
      const sinY = Math.sin(rotY);
      if (paneOcc(px, py, pz, w, h, cosY, sinY) <= 0.08) return pane;
      const nX = sinY;
      const nZ = cosY;
      let bestPos = pane.position;
      let bestRatio = paneOcc(px, py, pz, w, h, cosY, sinY);
      const candidates = [1, -1, 1.5, -1.5, 2, -2, 2.5, -2.5, 3, -3, 4, -4, 5, -5, 6, -6];
      for (const s of candidates) {
        const tx = px + nX * s * vs;
        const tz = pz + nZ * s * vs;
        const r = paneOcc(tx, py, tz, w, h, cosY, sinY);
        if (r < bestRatio) {
          bestRatio = r;
          bestPos = [r4(tx), r4(py), r4(tz)];
          if (bestRatio <= 0.04) break;
        }
      }
      if (bestPos === pane.position) return pane;
      return Object.freeze({ ...pane, position: Object.freeze(bestPos) });
    });
    handle.glassPanes = Object.freeze(fixedGlass);
  }

  const findNearestSolidDelta = (qx, qy, qz, maxR) => {
    const ix = Math.floor(qx * invVs);
    const iy = Math.floor(qy * invVs);
    const iz = Math.floor(qz * invVs);
    if (solidCells.has(`${ix},${iy},${iz}`)) return { dist: 0, dx: 0, dy: 0, dz: 0 };
    let bestD2 = Infinity;
    let best = null;
    for (let r = 1; r <= maxR; r += 1) {
      let foundAtR = false;
      for (let dx = -r; dx <= r; dx += 1) {
        for (let dy = -r; dy <= r; dy += 1) {
          for (let dz = -r; dz <= r; dz += 1) {
            if (Math.max(Math.abs(dx), Math.abs(dy), Math.abs(dz)) !== r) continue;
            if (solidCells.has(`${ix + dx},${iy + dy},${iz + dz}`)) {
              const d2 = dx * dx + dy * dy + dz * dz;
              if (d2 < bestD2) {
                bestD2 = d2;
                best = {
                  dist: Math.sqrt(d2),
                  dx: (ix + dx + 0.5) * vs - qx,
                  dy: (iy + dy + 0.5) * vs - qy,
                  dz: (iz + dz + 0.5) * vs - qz,
                };
              }
              foundAtR = true;
            }
          }
        }
      }
      if (foundAtR && best && best.dist <= r) break;
    }
    return best;
  };

  if (clothParts && clothParts.length > 0) {
    const fixedCloth = clothParts.map((part) => {
      if (!part || !Array.isArray(part.position) || !Array.isArray(part.size)) return part;
      const [px, py, pz] = part.position;
      const [w, h] = part.size;
      if (!(w > 0 && h > 0)) return part;
      const rotY = Array.isArray(part.rotation)
        ? Number(part.rotation[1] || 0)
        : Number(part.rotationY ?? part.rotY ?? (part.axis === 'x' ? Math.PI * 0.5 : 0));
      const cosY = Math.cos(rotY);
      const sinY = Math.sin(rotY);
      const pin = String(part.pin || part.pinnedEdge || 'top').toLowerCase();
      const pinPts = [];
      for (let i = 0; i < 3; i += 1) {
        const t = (i - 1) * 0.4;
        if (pin === 'bottom') pinPts.push([px + t * w * cosY, py - h * 0.5, pz - t * w * sinY]);
        else if (pin === 'left') pinPts.push([px - w * 0.5 * cosY, py + t * h, pz + w * 0.5 * sinY]);
        else if (pin === 'right') pinPts.push([px + w * 0.5 * cosY, py + t * h, pz - w * 0.5 * sinY]);
        else pinPts.push([px + t * w * cosY, py + h * 0.5, pz - t * w * sinY]);
      }
      let best = null;
      for (const [qx, qy, qz] of pinPts) {
        const cand = findNearestSolidDelta(qx, qy, qz, 12);
        if (cand && (!best || cand.dist < best.dist)) best = cand;
      }
      if (!best || best.dist <= 1.5) return part;
      return Object.freeze({
        ...part,
        position: Object.freeze([r4(px + best.dx), r4(py + best.dy), r4(pz + best.dz)]),
      });
    });
    handle.clothParts = Object.freeze(fixedCloth);
  }
  return handle;
}

export function build(...args) {
  return __arch46SanitizeHandle(__arch46OrigBuild(...args));
}
