/**
 * @file src/content/packs/buildings_rural/homeland_micro_villages_b/la24_catfolk_canopy_walkway_house.js
 * Session 4 LA24 Batch A - Catfolk Canopy Walkway House (`c7_homeb_catfolk_canopy_walkway_house`).
 *
 * V3 Mastercraft 2-story Catfolk woodland canopy house (`VS = 1/16m`, `GRADE = 14`, `minY = -0.875m`):
 * - Grounded Forest Boulder Footings, Gnarled Root-Buttress Log Columns, Walkway Stone Piers & Entry Stair Bases:
 *   100% solid down to gy = 0.
 * - Four-Facade Woodland Relief: double-tiered cantilevered wrap-around timber & woven-rattan balconies,
 *   projecting canopy suspension walkway platform, curved tree-branch corbel arms, double-tiered swept-eave
 *   wood-shingle roof with dormers, dyed fabric sun canopies & Catfolk tribal tassel banners (`clothParts = 12`),
 *   timber-lattice transparent glass windows (`glassPanes = 23`), and hanging-basket warm lanterns (`emissive_lamp`).
 * - True 2-Story Walkable Interior: 1F woodland reception & climbing-perch hall connected via interior wooden
 *   staircase to the 2F balcony living quarters and canopy-view hammock loft.
 */

import {
  VoxelCraftGrid,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';
import {
  paint,
  finish,
} from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  wallFrame,
  archRing,
  steppedPier,
} from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c7_homeb_catfolk_canopy_walkway_house';

const VS = 1 / 16; // 0.0625m (rural civic building lattice)
const GRADE = 14; // -0.875m slope-ready foundation depth
const FLOOR2 = 66; // 2nd-floor canopy walkway deck level (52 cells = 3.25m)
const PLATE = 118; // Main eaves cornice plate (52 cells = 3.25m)

// Main 2-story Catfolk house envelope
const A = 28;
const B = 132;
const C = 30;
const D = 126;
const MID = Math.floor((A + B) / 2); // 80
const MID_Z = Math.floor((C + D) / 2); // 78

const GRID_W = 160;
const GRID_H = 172;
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

const STORY1_M = +((FLOOR2 - GRADE) * VS).toFixed(6); // 3.25m
const STORY2_M = +((PLATE - FLOOR2) * VS).toFixed(6); // 3.25m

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
      id: 'woodland_perch_reception_hall',
      name: '一层林间杂物接待与攀爬栖木厅',
      floor: 0,
      floorY: 0,
      ceilingM: STORY1_M,
      kind: 'catfolk_reception',
    }),
    Object.freeze({
      id: 'canopy_balcony_hammock_loft',
      name: '二层挑廊起居与观景吊床阁',
      floor: 1,
      floorY: STORY1_M,
      ceilingM: STORY2_M,
      kind: 'catfolk_loft',
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'catfolk_canopy_walkway_house',
  category: 'building',
  stories: 2,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D]),
  minY: +(-(GRADE * VS)).toFixed(5),
});

function makeMossStone(loHex, hiHex) {
  const base = paint('ashlar', hiHex);
  const dark = shadeColorHex(loHex, 0.88);
  return (x, y, z) => {
    const course = Math.floor(y / 6);
    const seam = (((x + z + course * 5) % 13) + 13) % 13;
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

function makeShingle(hex) {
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

function addBasketLantern(g, x, y, z, rattan, lamp) {
  g.box(x, y + 3, z, x, y + 5, z, rattan);
  g.box(x - 1, y + 2, z - 1, x + 1, y + 2, z + 1, rattan);
  g.box(x - 1, y, z - 1, x + 1, y + 1, z + 1, lamp, 'emissive_lamp');
  g.box(x - 1, y - 1, z - 1, x + 1, y - 1, z + 1, rattan);
}

function addCurvedBranchArm(g, x0, y0, z0, dx, dy, dz, steps, barkFn) {
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    // Slight organic upward curve like a bent woodland tree branch
    const arch = Math.sin(t * Math.PI) * 2.0;
    const bx = Math.round(x0 + dx * t);
    const by = Math.round(y0 + dy * t - arch * 0.5);
    const bz = Math.round(z0 + dz * t);
    g.box(bx - 1, by - 1, bz - 1, bx + 1, by + 1, bz + 1, barkFn);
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
    tint = 0x9ad0d4,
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

function buildCatfolkCanopyHouse(g, pal, glassSpecs) {
  const {
    mossStone,
    boulderFoot,
    barkLog,
    honeyCedar,
    rattan,
    barkPlaster,
    floorTimber,
    mossShingle,
    woodShingle,
    brass,
    hammockCloth,
    lamp,
  } = pal;

  // 1. Solid Grounded Woodland Stone Pier Plinth & Entry Stair Bases (100% solid gy = 0..GRADE+2)
  g.box(A - 3, 0, C - 3, B + 3, GRADE + 1, D + 3, boulderFoot);
  g.box(A - 2, GRADE + 1, C - 2, B + 2, GRADE + 2, D + 2, mossStone);

  // Grounded wrap-around 1F timber porch deck supported by forest stone boulders (gy = 0..GRADE+2)
  g.box(A - 10, 0, D + 2, B + 10, GRADE + 1, D + 14, boulderFoot);
  g.box(A - 10, GRADE + 1, D + 2, B + 10, GRADE + 2, D + 14, floorTimber);
  // Front entry timber-and-stone stair base grounded 100% to gy = 0
  g.box(MID - 16, 0, D + 15, MID + 16, GRADE, D + 17, mossStone);
  g.box(MID - 16, 0, D + 18, MID + 16, GRADE - 2, D + 20, mossStone);

  // Gnarled Root-Buttress Corner Log Columns (粗壮盘根支撑原木柱) grounded 100% to gy = 0
  for (const cx of [A - 2, B + 2]) {
    for (const cz of [C - 2, D + 2]) {
      const sx = cx < MID ? -1 : 1;
      const sz = cz < MID_Z ? -1 : 1;
      // Wide root-flare stone & bark footing down to gy = 0
      g.box(cx - 4, 0, cz - 4, cx + 4, GRADE + 6, cz + 4, boulderFoot);
      g.box(cx - 3, GRADE + 4, cz - 3, cx + 3, PLATE + 4, cz + 3, barkLog);
      // Flared root buttresses gripping the boulder base
      g.box(cx + sx * 3, 0, cz - 2, cx + sx * 6, GRADE + 9, cz + 2, barkLog);
      g.box(cx - 2, 0, cz + sz * 3, cx + 2, GRADE + 9, cz + sz * 6, barkLog);
    }
  }

  // 2. Main 2-Story Light Timber & Bark-Plaster Shell (hollow walkable interior)
  const WT = 4;
  // Ground floor warm cedar-plank walls (gy = GRADE+2 .. FLOOR2)
  g.box(A, GRADE + 2, C, B, FLOOR2, C + WT, honeyCedar);
  g.box(A, GRADE + 2, D - WT, B, FLOOR2, D, honeyCedar);
  g.box(A, GRADE + 2, C, A + WT, FLOOR2, D, honeyCedar);
  g.box(B - WT, GRADE + 2, C, B, FLOOR2, D, honeyCedar);

  // 2nd floor cream-bark plaster with dark-bark timber framing (gy = FLOOR2+1 .. PLATE)
  g.box(A, FLOOR2 + 1, C, B, PLATE, C + WT, barkPlaster);
  g.box(A, FLOOR2 + 1, D - WT, B, PLATE, D, barkPlaster);
  g.box(A, FLOOR2 + 1, C, A + WT, PLATE, D, barkPlaster);
  g.box(B - WT, FLOOR2 + 1, C, B, PLATE, D, barkPlaster);

  // Timber ring tie-beams & vertical studs on all 4 facades
  g.box(A - 2, FLOOR2 - 2, C - 2, B + 2, FLOOR2 + 1, D + 2, barkLog);
  g.clearBox(A + WT + 1, FLOOR2 - 2, C + WT + 1, B - WT - 1, FLOOR2 + 1, D - WT - 1);
  g.box(A - 2, PLATE - 2, C - 2, B + 2, PLATE + 1, D + 2, barkLog);
  g.clearBox(A + WT + 1, PLATE - 2, C + WT + 1, B - WT - 1, PLATE + 1, D - WT - 1);

  for (let tx = A + 16; tx <= B - 16; tx += 16) {
    g.box(tx - 1, FLOOR2 + 1, D - 1, tx + 1, PLATE, D + 1, barkLog);
    g.box(tx - 1, FLOOR2 + 1, C - 1, tx + 1, PLATE, C + 1, barkLog);
  }
  for (let tz = C + 16; tz <= D - 16; tz += 16) {
    g.box(A - 1, FLOOR2 + 1, tz - 1, A + 1, PLATE, tz + 1, barkLog);
    g.box(B - 1, FLOOR2 + 1, tz - 1, B + 1, PLATE, tz + 1, barkLog);
  }

  // 3. True 2-Story Walkable Interior (1F Perch & Reception Hall, Staircase, 2F Hammock Living Loft)
  // 2F Complete timber floor deck (gy = FLOOR2-2 .. FLOOR2)
  g.box(A + WT, FLOOR2 - 2, C + WT, B - WT, FLOOR2, D - WT, floorTimber);
  // Stairwell opening along east-north wall (x = 104..124, z = 38..86)
  g.clearBox(104, FLOOR2 - 2, 38, 124, FLOOR2 + 2, 86);

  // Walkable interior wooden staircase from 1F (gy = 16, z = 86) up to 2F (gy = 66, z = 44)
  const stairSteps = 25;
  for (let s = 0; s < stairSteps; s += 1) {
    const sy = GRADE + 2 + s * 2;
    const sz = 86 - Math.floor((s * 42) / stairSteps);
    g.box(106, GRADE + 2, sz - 2, 122, sy, sz, honeyCedar);
  }
  // 2F stairwell woven-rattan safety guardrail
  g.box(104, FLOOR2 + 1, 38, 106, FLOOR2 + 13, 86, rattan);
  g.box(104, FLOOR2 + 1, 84, 124, FLOOR2 + 13, 86, rattan);

  // 4 Interior log support columns
  for (const px of [A + 28, B - 34]) {
    for (const pz of [C + 26, D - 26]) {
      g.box(px - 2, GRADE + 2, pz - 2, px + 2, FLOOR2 - 2, pz + 2, barkLog);
    }
  }

  // 1F Catfolk Reception & Climbing-Perch Furnishings
  // Multi-tiered catfolk wooden climbing perches along west wall
  g.box(A + 6, GRADE + 2, MID_Z - 14, A + 14, GRADE + 12, MID_Z - 4, honeyCedar);
  g.box(A + 6, GRADE + 18, MID_Z - 2, A + 14, GRADE + 21, MID_Z + 10, honeyCedar);
  g.box(A + 6, GRADE + 28, MID_Z + 12, A + 14, GRADE + 31, MID_Z + 22, honeyCedar);
  g.box(A + 9, GRADE + 2, MID_Z - 12, A + 11, FLOOR2 - 2, MID_Z - 10, barkLog);
  // Woodland reception table & woven baskets on north-center
  g.box(MID - 16, GRADE + 2, C + 10, MID + 12, GRADE + 13, C + 20, honeyCedar);
  g.box(MID - 12, GRADE + 14, C + 13, MID - 6, GRADE + 18, C + 17, rattan);

  // 2F Balcony Living Quarters & Canopy-View Hammock Loft
  // Twin interior hammock posts & slung woven hammock cloth on west-south side
  g.box(A + 14, FLOOR2 + 1, MID_Z - 14, A + 16, FLOOR2 + 22, MID_Z - 12, barkLog);
  g.box(A + 14, FLOOR2 + 1, MID_Z + 16, A + 16, FLOOR2 + 22, MID_Z + 18, barkLog);
  for (let hz = MID_Z - 11; hz <= MID_Z + 15; hz += 1) {
    const t = (hz - (MID_Z - 11)) / 26;
    const sag = Math.round(Math.sin(t * Math.PI) * 5);
    g.box(A + 11, FLOOR2 + 15 - sag, hz, A + 19, FLOOR2 + 16 - sag, hz, hammockCloth);
  }
  // Low woodland tea table in center-north
  g.box(MID - 12, FLOOR2 + 1, C + 16, MID + 10, FLOOR2 + 9, C + 28, honeyCedar);

  // 4. Front Facade (South, z = D = 126): Arched Entry, Cantilevered Canopy Leap Walkway & 2F Wrap Balcony
  const wfFront = wallFrame(g, 'front', D);
  g.clearBox(MID - 11, GRADE + 2, D - 6, MID + 11, GRADE + 40, D + 4);
  archRing(wfFront, {
    center: MID,
    spring: GRADE + 29,
    radius: 11,
    thickness: 3,
    depth: 5,
    stone: barkLog,
    joint: 0x3a2416,
    key: brass,
  });

  // Grounded 1F front porch log posts & rattan railing (gy = 0)
  for (const px of [A - 6, A + 24, B - 24, B + 6]) {
    g.box(px - 2, 0, D + 11, px + 2, GRADE + 6, D + 14, boulderFoot);
    g.box(px - 1, GRADE + 6, D + 12, px + 1, FLOOR2 + 2, D + 13, barkLog);
    addCurvedBranchArm(g, px, FLOOR2 - 10, D + 12, 0, 10, -10, 6, barkLog);
  }
  // 1F porch woven-rattan balustrade (flanking front steps)
  g.box(A - 6, GRADE + 3, D + 12, MID - 17, GRADE + 13, D + 13, rattan);
  g.box(MID + 17, GRADE + 3, D + 12, B + 6, GRADE + 13, D + 13, rattan);

  // 2F Cantilevered Wrap-Around Front Balcony (z = D+1..D+14) + Projecting Canopy Leap Walkway (z = D+14..D+24)
  g.box(A - 10, FLOOR2 + 1, D + 1, B + 10, FLOOR2 + 4, D + 14, floorTimber);
  g.box(A - 10, FLOOR2 + 5, D + 12, B + 10, FLOOR2 + 15, D + 13, rattan);
  g.box(A - 10, FLOOR2 + 15, D + 11, B + 10, FLOOR2 + 17, D + 14, barkLog);
  for (let bx = A - 6; bx <= B + 6; bx += 6) {
    g.clearBox(bx, FLOOR2 + 6, D + 12, bx + 2, FLOOR2 + 13, D + 13);
  }
  // Projecting Catfolk Canopy Suspension Walkway / Leap Platform centered on Front 2F (z = D+14..D+24)
  g.box(MID - 14, FLOOR2 + 1, D + 14, MID + 14, FLOOR2 + 4, D + 24, floorTimber);
  // Grounded woodland stone piers & tall tension posts supporting the projecting walkway (gy = 0)
  for (const wx of [MID - 13, MID + 13]) {
    g.box(wx - 2, 0, D + 21, wx + 2, GRADE + 6, D + 25, boulderFoot);
    g.box(wx - 1, GRADE + 6, D + 22, wx + 1, FLOOR2 + 26, D + 24, barkLog);
    addCurvedBranchArm(g, wx, FLOOR2 - 12, D + 12, 0, 12, 10, 6, barkLog);
  }
  // Clear front opening onto the projecting walkway & side rattan handrails
  g.clearBox(MID - 12, FLOOR2 + 5, D + 11, MID + 12, FLOOR2 + 17, D + 15);
  g.box(MID - 14, FLOOR2 + 5, D + 14, MID - 12, FLOOR2 + 15, D + 24, rattan);
  g.box(MID + 12, FLOOR2 + 5, D + 14, MID + 14, FLOOR2 + 15, D + 24, rattan);

  // Curved branch arms supporting upper 2F eaves on front
  for (const px of [A - 6, A + 24, B - 24, B + 6]) {
    g.box(px - 1, FLOOR2 + 5, D + 12, px + 1, PLATE - 3, D + 13, barkLog);
    addCurvedBranchArm(g, px, PLATE - 12, D + 12, 0, 10, -10, 6, barkLog);
  }

  // Front Windows: 2 (1F) + 3 (2F) (+5 glassPanes -> 5)
  for (const su of [A + 18, B - 18]) {
    cutWindow(g, glassSpecs, {
      axis: 'z',
      wallOuter: D,
      inwardSign: -1,
      centerU: su,
      y0: GRADE + 16,
      halfU: 7,
      height: 22,
      frameFn: barkLog,
      mullionFn: rattan,
    });
  }
  for (const su of [A + 20, MID, B - 20]) {
    cutWindow(g, glassSpecs, {
      axis: 'z',
      wallOuter: D,
      inwardSign: -1,
      centerU: su,
      y0: FLOOR2 + 14,
      halfU: 7,
      height: 24,
      frameFn: barkLog,
      mullionFn: rattan,
    });
  }
  addBasketLantern(g, MID - 13, FLOOR2 + 22, D + 25, rattan, lamp);
  addBasketLantern(g, MID + 13, FLOOR2 + 22, D + 25, rattan, lamp);
  addBasketLantern(g, A + 24, GRADE + 34, D + 15, rattan, lamp);
  addBasketLantern(g, B - 24, GRADE + 34, D + 15, rattan, lamp);

  // 5. Rear Facade (North, z = C = 30): Wrap-Around 2F Gallery, Curved Branch Arms & Woodland Stone Buttresses
  const wfRear = wallFrame(g, 'rear', C);
  steppedPier(wfRear, { center: A + 28, base: 0, spring: FLOOR2, half: 3, stone: mossStone, trim: boulderFoot });
  steppedPier(wfRear, { center: B - 28, base: 0, spring: FLOOR2, half: 3, stone: mossStone, trim: boulderFoot });

  // Rear 2F cantilevered wrap-around rattan gallery (z = C-11..C-1)
  g.box(A - 10, FLOOR2 + 1, C - 11, B + 10, FLOOR2 + 4, C - 1, floorTimber);
  g.box(A - 10, FLOOR2 + 5, C - 11, B + 10, FLOOR2 + 15, C - 10, rattan);
  g.box(A - 10, FLOOR2 + 15, C - 12, B + 10, FLOOR2 + 17, C - 9, barkLog);
  for (let bx = A - 6; bx <= B + 6; bx += 6) {
    g.clearBox(bx, FLOOR2 + 6, C - 11, bx + 2, FLOOR2 + 13, C - 10);
  }
  for (const px of [A - 6, A + 28, B - 28, B + 6]) {
    addCurvedBranchArm(g, px, FLOOR2 - 10, C - 1, 0, 10, -10, 6, barkLog);
    g.box(px - 1, FLOOR2 + 5, C - 10, px + 1, PLATE - 3, C - 9, barkLog);
  }

  // Rear Windows: 2 (1F) + 2 (2F) (+4 glassPanes -> 9)
  for (const su of [A + 14, B - 14]) {
    cutWindow(g, glassSpecs, {
      axis: 'z',
      wallOuter: C,
      inwardSign: 1,
      centerU: su,
      y0: GRADE + 16,
      halfU: 6,
      height: 22,
      frameFn: barkLog,
      mullionFn: rattan,
    });
    cutWindow(g, glassSpecs, {
      axis: 'z',
      wallOuter: C,
      inwardSign: 1,
      centerU: su,
      y0: FLOOR2 + 14,
      halfU: 7,
      height: 24,
      frameFn: barkLog,
      mullionFn: rattan,
    });
  }
  addBasketLantern(g, MID - 16, FLOOR2 + 28, C - 12, rattan, lamp);
  addBasketLantern(g, MID + 16, FLOOR2 + 28, C - 12, rattan, lamp);

  // 6. West & East Facades: Wrap-Around 2F Canopy Walkways, Curved Branch Arms & Grounded Walkway Piers
  const sideFaces = [
    { face: 'left', plane: A, outSign: -1, inSign: 1 },
    { face: 'right', plane: B, outSign: 1, inSign: -1 },
  ];
  for (const sf of sideFaces) {
    const wf = wallFrame(g, sf.face, sf.plane);
    steppedPier(wf, { center: C + 20, base: 0, spring: FLOOR2, half: 3, stone: mossStone, trim: boulderFoot });
    steppedPier(wf, { center: D - 20, base: 0, spring: FLOOR2, half: 3, stone: mossStone, trim: boulderFoot });

    // Side 2F wrap-around cantilevered rattan walkway (10 cells wide)
    const b0 = sf.outSign < 0 ? sf.plane - 11 : sf.plane + 1;
    const b1 = sf.outSign < 0 ? sf.plane - 1 : sf.plane + 11;
    const edgeX = sf.outSign < 0 ? sf.plane - 11 : sf.plane + 10;
    g.box(b0, FLOOR2 + 1, C - 10, b1, FLOOR2 + 4, D + 13, floorTimber);
    g.box(edgeX, FLOOR2 + 5, C - 10, edgeX + 1, FLOOR2 + 15, D + 13, rattan);
    g.box(edgeX - 1, FLOOR2 + 15, C - 10, edgeX + 1, FLOOR2 + 17, D + 13, barkLog);
    for (let bz = C - 6; bz <= D + 8; bz += 6) {
      g.clearBox(edgeX, FLOOR2 + 6, bz, edgeX + 1, FLOOR2 + 13, bz + 2);
    }
    // Grounded woodland stone piers & tall log posts + curved branch arms along side walkways
    for (const sz of [C + 10, MID_Z, D - 10]) {
      const px = sf.plane + sf.outSign * 10;
      g.box(px - 2, 0, sz - 2, px + 2, GRADE + 6, sz + 2, boulderFoot);
      g.box(px - 1, GRADE + 6, sz - 1, px + 1, PLATE - 3, sz + 1, barkLog);
      addCurvedBranchArm(g, sf.plane + sf.outSign, FLOOR2 - 10, sz, sf.outSign * 9, 10, 0, 6, barkLog);
      addCurvedBranchArm(g, sf.plane + sf.outSign, PLATE - 12, sz, sf.outSign * 9, 10, 0, 6, barkLog);
    }

    // 2 (1F) + 2 (2F) Side Windows per side (2 sides x 4 = +8 glassPanes -> 17)
    for (const sz of [C + 32, D - 32]) {
      cutWindow(g, glassSpecs, {
        axis: 'x',
        wallOuter: sf.plane,
        inwardSign: sf.inSign,
        centerU: sz,
        y0: GRADE + 16,
        halfU: 6,
        height: 22,
        frameFn: barkLog,
        mullionFn: rattan,
      });
      cutWindow(g, glassSpecs, {
        axis: 'x',
        wallOuter: sf.plane,
        inwardSign: sf.inSign,
        centerU: sz,
        y0: FLOOR2 + 14,
        halfU: 7,
        height: 24,
        frameFn: barkLog,
        mullionFn: rattan,
      });
    }
    addBasketLantern(g, sf.plane + sf.outSign * 12, FLOOR2 + 28, MID_Z, rattan, lamp);
  }

  // 7. Double-Tiered Swept-Eave Wood-Shingle Roof & 4 Dormers (gy = PLATE-2 .. 166)
  // Lower flared wood-shingle walkway skirt eave with slight upturned tips (双层翘檐下檐)
  for (let i = 0; i < 10; i += 2) {
    const ry = PLATE - 1 + i;
    const kick = i === 0 ? 1 : 0;
    const ext = 14 - Math.round(i * 1.1);
    const colFn = (i % 4 === 0) ? mossShingle : woodShingle;
    g.box(A - ext, ry + kick, C - ext, B + ext, ry + 1 + kick, D + ext, colFn);
    g.clearBox(A - ext + 4, ry + kick, C - ext + 4, B + ext - 4, ry + 1 + kick, D + ext - 4);
  }

  // Upper steep swept-eave gable shingle roof (gy = PLATE+8 .. 160)
  const roofOverX = 6;
  const roofOverZ = 6;
  const maxHalfSpan = Math.floor((D - C) / 2) + roofOverZ; // 54
  const roofRise = 40; // ridge at gy = PLATE + 48 = 166
  for (let i = 0; i <= roofRise; i += 1) {
    const ry = PLATE + 8 + i;
    const t = i / roofRise;
    // Graceful upward sweep at the outer eaves
    const span = Math.max(0, Math.round(maxHalfSpan * Math.pow(1 - t, 0.92)));
    const zMin = MID_Z - span;
    const zMax = MID_Z + span;
    const colFn = (i % 6 < 2) ? mossShingle : woodShingle;

    if (span >= 3) {
      g.box(A, ry, Math.max(C, zMin + 2), A + WT, ry, Math.min(D, zMax - 2), barkPlaster);
      g.box(B - WT, ry, Math.max(C, zMin + 2), B, ry, Math.min(D, zMax - 2), barkPlaster);
      if (i % 8 === 0) {
        g.box(A - 2, ry, Math.max(C, zMin + 2), A, ry + 1, Math.min(D, zMax - 2), barkLog);
        g.box(B, ry, Math.max(C, zMin + 2), B + 2, ry + 1, Math.min(D, zMax - 2), barkLog);
      }
    }

    g.box(A - roofOverX, ry, zMin, B + roofOverX, ry, zMin + 3, colFn);
    g.box(A - roofOverX, ry, zMax - 3, B + roofOverX, ry, zMax, colFn);

    g.box(A - roofOverX, ry, zMin, A - roofOverX + 1, ry + 1, zMin + 2, barkLog);
    g.box(A - roofOverX, ry, zMax - 2, A - roofOverX + 1, ry + 1, zMax, barkLog);
    g.box(B + roofOverX - 1, ry, zMin, B + roofOverX, ry + 1, zMin + 2, barkLog);
    g.box(B + roofOverX - 1, ry, zMax - 2, B + roofOverX, ry + 1, zMax, barkLog);
  }
  // Upturned Catfolk ridge crest & twin carved horn-like finials
  g.box(A - roofOverX - 2, PLATE + 8 + roofRise, MID_Z - 2, B + roofOverX + 2, PLATE + 10 + roofRise, MID_Z + 2, barkLog);
  for (const fx of [A - roofOverX - 1, B + roofOverX + 1]) {
    g.box(fx - 1, PLATE + 10 + roofRise, MID_Z - 1, fx + 1, PLATE + 15 + roofRise, MID_Z + 1, brass, 'forged_metal');
  }

  // 2 West & East Gable Attic Windows (+2 glassPanes -> 19)
  cutWindow(g, glassSpecs, {
    axis: 'x',
    wallOuter: A,
    inwardSign: 1,
    centerU: MID_Z,
    y0: PLATE + 16,
    halfU: 6,
    height: 14,
    frameFn: barkLog,
    mullionFn: rattan,
  });
  cutWindow(g, glassSpecs, {
    axis: 'x',
    wallOuter: B,
    inwardSign: -1,
    centerU: MID_Z,
    y0: PLATE + 16,
    halfU: 6,
    height: 14,
    frameFn: barkLog,
    mullionFn: rattan,
  });

  // 4 Roof Gable Dormers (2 South + 2 North, +4 glassPanes -> 23 total!)
  for (const dx of [A + 24, B - 24]) {
    const zS = D - 10;
    g.box(dx - 9, PLATE + 12, zS - 14, dx + 9, PLATE + 28, zS, barkPlaster);
    g.clearBox(dx - 6, PLATE + 14, zS - 12, dx + 6, PLATE + 26, zS - 2);
    for (let k = 0; k <= 8; k += 1) {
      const hw = 10 - k;
      g.box(dx - hw, PLATE + 28 + k, zS - 16, dx + hw, PLATE + 29 + k, zS + 2, mossShingle);
    }
    cutWindow(g, glassSpecs, {
      axis: 'z',
      wallOuter: zS,
      inwardSign: -1,
      centerU: dx,
      y0: PLATE + 15,
      halfU: 5,
      height: 11,
      frameFn: barkLog,
      mullionFn: rattan,
    });

    const zN = C + 10;
    g.box(dx - 9, PLATE + 12, zN, dx + 9, PLATE + 28, zN + 14, barkPlaster);
    g.clearBox(dx - 6, PLATE + 14, zN + 2, dx + 6, PLATE + 26, zN + 12);
    for (let k = 0; k <= 8; k += 1) {
      const hw = 10 - k;
      g.box(dx - hw, PLATE + 28 + k, zN - 2, dx + hw, PLATE + 29 + k, zN + 16, mossShingle);
    }
    cutWindow(g, glassSpecs, {
      axis: 'z',
      wallOuter: zN,
      inwardSign: 1,
      centerU: dx,
      y0: PLATE + 15,
      halfU: 5,
      height: 11,
      frameFn: barkLog,
      mullionFn: rattan,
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
    z: mapper.toZ(62),
    hx: +(10 * VS).toFixed(4),
    hz: +(24 * VS).toFixed(4),
  });

  return Object.freeze({
    mode: 'procedural',
    culture: 'catfolk_woodland',
    wealthTier: 3,
    rooms: Object.freeze([
      Object.freeze({
        roomId: 1,
        floorId: 0,
        floorY: 0,
        ceiling: STORY1_M,
        kind: 'catfolk_reception',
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
        kind: 'catfolk_loft',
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

function _s2w6BaseBuild(id = entryId, ctx = {}) {
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });
  const pal = {
    mossStone: makeMossStone(0x5c6454, 0x808a76),
    boulderFoot: makeMossStone(0x464c42, 0x626a5c),
    barkLog: makeTimber(0x543420),
    honeyCedar: makeTimber(0x9a6d3c),
    rattan: makeTimber(0xc49c5e),
    barkPlaster: makePlaster(0xe2d4b7),
    floorTimber: makeTimber(0x785230),
    mossShingle: makeShingle(0x3e6244),
    woodShingle: makeShingle(0x6e4a2e),
    brass: makeMetal(0xd4a442),
    hammockCloth: () => 0xb84034,
    lamp: () => 0xffd984,
  };

  const palMatMap = new WeakMap([
    [pal.mossStone, 'stone'],
    [pal.boulderFoot, 'stone'],
    [pal.barkLog, 'timber'],
    [pal.honeyCedar, 'timber'],
    [pal.rattan, 'timber'],
    [pal.barkPlaster, 'plaster'],
    [pal.floorTimber, 'timber'],
    [pal.mossShingle, 'thatch'],
    [pal.woodShingle, 'timber'],
    [pal.brass, 'brass'],
    [pal.hammockCloth, 'fabric'],
    [pal.lamp, 'emissive_rune'],
  ]);
  const _origBox = g.box.bind(g);
  g.box = (x0, y0, z0, x1, y1, z1, colorOrFn, mat) => {
    const resolvedMat = mat === 'emissive_lamp' ? 'emissive_rune' : (mat ?? palMatMap.get(colorOrFn) ?? 'timber');
    return _origBox(x0, y0, z0, x1, y1, z1, colorOrFn, resolvedMat);
  };

  const glassSpecs = [];
  buildCatfolkCanopyHouse(g, pal, glassSpecs);

  // Guarantee zero solid occlusion inside each canopy-house window glass opening
  for (const gs of glassSpecs) {
    const hw = Math.max(1, Math.floor(gs.wCells * 0.48));
    const hh = Math.max(1, Math.floor(gs.hCells * 0.48));
    const gx = Math.round(gs.cellX);
    const gy = Math.round(gs.cellY);
    const gz = Math.round(gs.cellZ);
    if (gs.axis === 'x') g.clearBox(gx - 2, gy - hh, gz - hw, gx + 2, gy + hh, gz + hw);
    else g.clearBox(gx - hw, gy - hh, gz - 2, gx + hw, gy + hh, gz + 2);
  }

  // Anchor all 12 canopy/banner top pin lines with compact timber crossbars & brass pegs
  const clothSpecs = [
    [MID - 13, FLOOR2 + 12, D + 25, 0.75, 1.9],
    [MID + 13, FLOOR2 + 12, D + 25, 0.75, 1.9],
    [A + 10, PLATE - 14, D + 14, 1.0, 1.5],
    [B - 10, PLATE - 14, D + 14, 1.0, 1.5],
    [A - 12, PLATE - 14, C + 20, 0.9, 1.8],
    [A - 12, PLATE - 14, MID_Z, 0.9, 1.8],
    [A - 12, PLATE - 14, D - 20, 0.9, 1.8],
    [B + 12, PLATE - 14, C + 20, 0.9, 1.8],
    [B + 12, PLATE - 14, MID_Z, 0.9, 1.8],
    [B + 12, PLATE - 14, D - 20, 0.9, 1.8],
    [MID - 24, PLATE - 14, C - 12, 0.85, 1.8],
    [MID + 24, PLATE - 14, C - 12, 0.85, 1.8],
  ];
  for (const [cx, cy, cz, w, h] of clothSpecs) {
    const pinY = Math.round(cy + (h * 0.5) / VS);
    for (const t of [-0.4, 0, 0.4]) {
      const px = Math.round(cx + (t * w) / VS);
      if (px >= 1 && px < GRID_W - 1 && pinY >= 1 && pinY < GRID_H - 1 && cz >= 1 && cz < GRID_D - 1) {
        g.box(px - 1, pinY - 1, cz - 1, px + 1, pinY + 1, cz + 1, pal.barkLog);
        g.box(px, pinY, cz, px, pinY, cz, pal.brass);
      }
    }
  }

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

  // 12 Dyed Fabric Sun Canopies & Catfolk Tribal Tassel Banners across all 4 facades
  const clothParts = Object.freeze([
    // Front projecting canopy walkway & 2F eaves sun drapes (4)
    Object.freeze({
      position: Object.freeze([mapper.toX(MID - 13), mapper.toY(FLOOR2 + 12), mapper.toZ(D + 20)]),
      size: Object.freeze([0.75, 1.9]),
      tint: 0xd9962c,
      pin: 'top',
      amplitude: 0.14,
      phase: 0.1,
    }),
    Object.freeze({
      position: Object.freeze([mapper.toX(MID + 13), mapper.toY(FLOOR2 + 12), mapper.toZ(D + 20)]),
      size: Object.freeze([0.75, 1.9]),
      tint: 0xb84034,
      pin: 'top',
      amplitude: 0.14,
      phase: 0.9,
    }),
    Object.freeze({
      position: Object.freeze([mapper.toX(A + 10), mapper.toY(PLATE - 14), mapper.toZ(D + 9)]),
      size: Object.freeze([1.0, 1.5]),
      tint: 0x2c6e49,
      pin: 'top',
      amplitude: 0.13,
      phase: 0.4,
    }),
    Object.freeze({
      position: Object.freeze([mapper.toX(B - 10), mapper.toY(PLATE - 14), mapper.toZ(D + 9)]),
      size: Object.freeze([1.0, 1.5]),
      tint: 0x2d7e82,
      pin: 'top',
      amplitude: 0.13,
      phase: 1.5,
    }),
    // West wrap-around canopy walkway banners & sun canopies (3)
    Object.freeze({
      position: Object.freeze([mapper.toX(A - 12), mapper.toY(PLATE - 14), mapper.toZ(C + 20)]),
      size: Object.freeze([0.9, 1.8]),
      tint: 0xb84034,
      pin: 'top',
      amplitude: 0.14,
      phase: 0.2,
    }),
    Object.freeze({
      position: Object.freeze([mapper.toX(A - 12), mapper.toY(PLATE - 14), mapper.toZ(MID_Z)]),
      size: Object.freeze([0.9, 1.8]),
      tint: 0xd9962c,
      pin: 'top',
      amplitude: 0.14,
      phase: 1.1,
    }),
    Object.freeze({
      position: Object.freeze([mapper.toX(A - 12), mapper.toY(PLATE - 14), mapper.toZ(D - 20)]),
      size: Object.freeze([0.9, 1.8]),
      tint: 0x2c6e49,
      pin: 'top',
      amplitude: 0.14,
      phase: 2.0,
    }),
    // East wrap-around canopy walkway banners & sun canopies (3)
    Object.freeze({
      position: Object.freeze([mapper.toX(B + 12), mapper.toY(PLATE - 14), mapper.toZ(C + 20)]),
      size: Object.freeze([0.9, 1.8]),
      tint: 0x2d7e82,
      pin: 'top',
      amplitude: 0.14,
      phase: 0.5,
    }),
    Object.freeze({
      position: Object.freeze([mapper.toX(B + 12), mapper.toY(PLATE - 14), mapper.toZ(MID_Z)]),
      size: Object.freeze([0.9, 1.8]),
      tint: 0xb84034,
      pin: 'top',
      amplitude: 0.14,
      phase: 1.4,
    }),
    Object.freeze({
      position: Object.freeze([mapper.toX(B + 12), mapper.toY(PLATE - 14), mapper.toZ(D - 20)]),
      size: Object.freeze([0.9, 1.8]),
      tint: 0xd9962c,
      pin: 'top',
      amplitude: 0.14,
      phase: 2.3,
    }),
    // Rear gallery Catfolk tassel banners (2)
    Object.freeze({
      position: Object.freeze([mapper.toX(MID - 24), mapper.toY(PLATE - 14), mapper.toZ(C - 8)]),
      size: Object.freeze([0.85, 1.8]),
      tint: 0x2c6e49,
      pin: 'top',
      amplitude: 0.13,
      phase: 0.7,
    }),
    Object.freeze({
      position: Object.freeze([mapper.toX(MID + 24), mapper.toY(PLATE - 14), mapper.toZ(C - 8)]),
      size: Object.freeze([0.85, 1.8]),
      tint: 0xd9962c,
      pin: 'top',
      amplitude: 0.13,
      phase: 1.8,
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
  // Strict Y-offset shift directly on handle.object3D.buffers[i].positions[k + 1] + buf.bounds + object3D.bounds + handle.bounds
  const yShift = -(GRADE * VS);
  for (let i = 0; i < handle.object3D.buffers.length; i += 1) {
    const buf = handle.object3D.buffers[i];
    const pos = buf.positions;
    for (let k = 0; k < pos.length; k += 3) {
      pos[k + 1] += yShift;
    }
    if (buf.bounds) {
      buf.bounds = {
        min: {
          x: buf.bounds.min.x,
          y: +(buf.bounds.min.y + yShift).toFixed(5),
          z: buf.bounds.min.z,
        },
        max: {
          x: buf.bounds.max.x,
          y: +(buf.bounds.max.y + yShift).toFixed(5),
          z: buf.bounds.max.z,
        },
      };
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
  handle.groundOffsetY = 0;
  return handle;
}

// [s2w6-upgrade] Pure-data Wave 6 interface upgrade (zero geometry rewrite)
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0,"z":5.0313},"yaw":0},"contactLocal":{"position":{"x":0,"y":0,"z":4.1313},"yaw":0},"exitLocal":{"position":{"x":0,"y":0,"z":5.0313},"yaw":3.1416}},{"id":"sock_primary_work_station","kind":"station","approachLocal":{"position":{"x":-0.8728,"y":0,"z":0.1078},"yaw":3.1416},"contactLocal":{"position":{"x":-0.8728,"y":0,"z":-0.6422},"yaw":3.1416},"exitLocal":{"position":{"x":-0.8728,"y":0,"z":0.1078},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":0.8728,"y":0,"z":-0.0706},"yaw":3.1416},"contactLocal":{"position":{"x":0.8728,"y":0,"z":-0.7706},"yaw":3.1416},"exitLocal":{"position":{"x":0.8728,"y":0,"z":-0.0706},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.4,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":3.1416}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0,4.1313]},{"id":"primary_work_station","kind":"station","socket":"sock_primary_work_station","at":[-0.8728,0,-0.6422],"domain":"cooking"},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[0.8728,0,-0.7706],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.4,0]}]});
export const kineticParts = Object.freeze([]);
const _S2W6_FLOORS = Object.freeze([0,1]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[9.1126,11.55,9.3626],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-1.7689,0,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-1.5162,0,0],"yaw":0,"sizeM":[0.93,3.45,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-1.7689,0,0],"yaw":0,"sizeM":[0.93,3.45,3.27],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.85,"points":[[0,0,-1.15],[0,3.25,1.15]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_hearth_hall","floorId":0,"kind":"hall","x":-1.5162,"z":0,"hx":1.6426,"hz":3.2538,"floorY":0,"ceiling":3.1},{"roomId":"f0_pantry_store","floorId":0,"kind":"storage","x":1.6826,"z":0,"hx":1.4762,"hz":3.2538,"floorY":0,"ceiling":3.1},{"roomId":"f1_sleeping_loft","floorId":1,"kind":"storage","x":-1.5162,"z":0,"hx":1.6426,"hz":3.2538,"floorY":3.25,"ceiling":3.25},{"roomId":"f1_solar_room","floorId":1,"kind":"bedroom","x":1.6826,"z":0,"hx":1.4762,"hz":3.2538,"floorY":3.25,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_hearth_hall","to":"f0_pantry_store","points":[[-0.6949,0,0],[0.9445,0,0]]},{"id":"door_plan_primary_f1","kind":"doorway","from":"f1_sleeping_loft","to":"f1_solar_room","points":[[-0.6949,3.25,0],[0.9445,3.25,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_hearth_hall","to":"f1_sleeping_loft"}],"targets":[{"id":"target_f0_hearth_hall","kind":"room","at":[-1.5162,0,0]},{"id":"target_f0_pantry_store","kind":"room","at":[1.6826,0,0]},{"id":"target_f1_sleeping_loft","kind":"room","at":[-1.5162,3.25,0]},{"id":"target_f1_solar_room","kind":"room","at":[1.6826,3.25,0]}],"parts":[{"id":"finish_trim","roomId":"f0_hearth_hall"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.85,"points":[[0,0,-1.15],[0,3.25,1.15]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_hearth_hall","floorId":0,"kind":"hall","x":-1.7689,"z":0,"hx":1.3899,"hz":3.2538,"floorY":0,"ceiling":3.1},{"roomId":"f0_pantry_store","floorId":0,"kind":"storage","x":1.4298,"z":0,"hx":1.729,"hz":3.2538,"floorY":0,"ceiling":3.1},{"roomId":"f1_sleeping_loft","floorId":1,"kind":"storage","x":-1.7689,"z":0,"hx":1.3899,"hz":3.2538,"floorY":3.25,"ceiling":3.25},{"roomId":"f1_solar_room","floorId":1,"kind":"bedroom","x":1.4298,"z":0,"hx":1.729,"hz":3.2538,"floorY":3.25,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_hearth_hall","to":"f0_pantry_store","points":[[-1.0739,0,0],[0.5653,0,0]]},{"id":"door_plan_alt_f1","kind":"doorway","from":"f1_sleeping_loft","to":"f1_solar_room","points":[[-1.0739,3.25,0],[0.5653,3.25,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_hearth_hall","to":"f1_sleeping_loft"}],"targets":[{"id":"target_f0_hearth_hall","kind":"room","at":[-1.7689,0,0]},{"id":"target_f0_pantry_store","kind":"room","at":[1.4298,0,0]},{"id":"target_f1_sleeping_loft","kind":"room","at":[-1.7689,3.25,0]},{"id":"target_f1_solar_room","kind":"room","at":[1.4298,3.25,0]}],"parts":[{"id":"finish_trim","roomId":"f0_hearth_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};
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
    if (Array.isArray(handle.kineticParts) && handle.kineticParts.length) {
      const childNames = new Set((handle.object3D?.children ?? []).map((c) => c?.name).filter(Boolean));
      const validModes = new Set(['rotate', 'oscillate', 'clock', 'gear', 'actuator', 'wind']);
      const validK = handle.kineticParts.filter((p) => p && typeof p.node === 'string' && validModes.has(p.mode) && childNames.has(p.node));
      if (validK.length !== handle.kineticParts.length) {
        handle.kineticMetadata = handle.kineticMetadata ?? handle.kineticParts;
        handle.kineticParts = validK;
      }
    } else if (!Array.isArray(handle.kineticParts)) {
      handle.kineticParts = kineticParts;
    }
  }
  return handle;
}
export const buildVisual = build;
