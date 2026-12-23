/**
 * @file src/content/packs/buildings_rural/homeland_spawns_villages/la25_elf_bough_cottage.js
 * Session 4 LA25 Batch A - Elven Bough Cottage (`c6_homeland_elf_bough_cottage`).
 *
 * V3 Mastercraft 2-story Elven living-wood bough cottage (`VS = 1/16m`, `GRADE = 14`, `minY = -0.875m`):
 * - Grounded Root-Clasped Stone Plinth, Living-Trunk Load-Bearing Root Pillars & Curved Entry Stair Bases:
 *   100% solid down to gy = 0.
 * - Four-Facade Elven Woodland Relief: pale silver-birch curved bough framing, living-wood pointed arch portal,
 *   cantilevered 2nd-floor floral-vine balconies with carved balustrades, curved leaf-shingle double-slope roof
 *   with dormers, leaf-vein banners & sun canopies (`clothParts = 12`), lattice transparent windows
 *   (`glassPanes = 23`), and soft firefly-glow hanging lanterns (`emissive_lamp`).
 * - True 2-Story Walkable Interior: 1F woodland living & tea parlor connected via interior timber staircase
 *   to the 2F canopy-view study and bedroom loft.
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

export const entryId = 'c6_homeland_elf_bough_cottage';

const VS = 1 / 16; // 0.0625m (rural civic building lattice)
const GRADE = 14; // -0.875m slope-ready foundation depth
const FLOOR2 = 66; // 2nd-floor study/balcony deck level (52 cells = 3.25m)
const PLATE = 118; // Main leaf-roof eaves plate (52 cells = 3.25m)

// Main 2-story Elven bough cottage envelope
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
      id: 'elven_woodland_tea_parlor',
      name: '一层林居起居茶室',
      floor: 0,
      floorY: 0,
      ceilingM: STORY1_M,
      kind: 'elven_tea_parlor',
    }),
    Object.freeze({
      id: 'canopy_study_bedroom_loft',
      name: '二层观林书房与卧室',
      floor: 1,
      floorY: STORY1_M,
      ceilingM: STORY2_M,
      kind: 'elven_study_loft',
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'elf_bough_cottage',
  category: 'building',
  stories: 2,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D]),
  minY: +(-(GRADE * VS)).toFixed(5),
});

function makeSilverStone(loHex, hiHex) {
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

function makeLeafTile(hex) {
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

function addFireflyLantern(g, x, y, z, gold, lamp) {
  g.box(x, y + 3, z, x, y + 5, z, gold, 'forged_metal');
  g.box(x - 1, y + 2, z - 1, x + 1, y + 2, z + 1, gold, 'forged_metal');
  g.box(x - 1, y, z - 1, x + 1, y + 1, z + 1, lamp, 'emissive_lamp');
  g.box(x, y - 1, z, x, y - 1, z, gold, 'forged_metal');
}

function addCurvedBough(g, x0, y0, z0, dx, dy, dz, steps, boughFn) {
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const curve = Math.sin(t * Math.PI) * 2.2;
    const bx = Math.round(x0 + dx * t);
    const by = Math.round(y0 + dy * t - curve * 0.45);
    const bz = Math.round(z0 + dz * t);
    g.box(bx - 1, by - 1, bz - 1, bx + 1, by + 1, bz + 1, boughFn);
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
    tint = 0xa8e0d8,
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
    // Pointed elven gable peak over window lintel
    g.box(u0, y1 + 3, wallOuter - inwardSign * 2, u1, y1 + 4, wallOuter + inwardSign, frameFn);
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
    g.box(wallOuter - inwardSign * 2, y1 + 3, u0, wallOuter + inwardSign, y1 + 4, u1, frameFn);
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

function buildElvenBoughCottage(g, pal, glassSpecs) {
  const {
    silverStone,
    plinth,
    birchBark,
    boughWood,
    sagePlaster,
    floorTimber,
    leafDark,
    leafLight,
    blossom,
    vineGreen,
    elvenGold,
    bedSilk,
    lamp,
  } = pal;

  // 1. Solid Grounded Root-Clasped Stone Plinth & Curved Entry Stair Base (100% solid gy = 0..GRADE+2)
  g.box(A - 3, 0, C - 3, B + 3, GRADE + 1, D + 3, plinth);
  g.box(A - 2, GRADE + 1, C - 2, B + 2, GRADE + 2, D + 2, silverStone);

  // Front entry garden terrace & stepped stone-and-root stairs grounded 100% to gy = 0
  g.box(A - 4, 0, D + 2, B + 4, GRADE + 1, D + 14, plinth);
  g.box(MID - 16, 0, D + 15, MID + 16, GRADE, D + 17, silverStone);
  g.box(MID - 14, 0, D + 18, MID + 14, GRADE - 2, D + 20, silverStone);

  // Four Living-Tree Corner Trunks with Flared Root Buttresses grounded 100% to gy = 0
  for (const cx of [A - 2, B + 2]) {
    for (const cz of [C - 2, D + 2]) {
      const sx = cx < MID ? -1 : 1;
      const sz = cz < MID_Z ? -1 : 1;
      g.box(cx - 4, 0, cz - 4, cx + 4, GRADE + 6, cz + 4, plinth);
      g.box(cx - 3, GRADE + 4, cz - 3, cx + 3, PLATE + 4, cz + 3, boughWood);
      // Root buttresses clasping the silver-stone plinth
      g.box(cx + sx * 3, 0, cz - 2, cx + sx * 6, GRADE + 9, cz + 2, boughWood);
      g.box(cx - 2, 0, cz + sz * 3, cx + 2, GRADE + 9, cz + sz * 6, boughWood);
    }
  }

  // 2. Main 2-Story Elven Living-Wood & Sage-Ivory Plaster Shell (hollow walkable interior)
  const WT = 4;
  // Ground floor silver-stone & pale-birch framed walls (gy = GRADE+2 .. FLOOR2)
  g.box(A, GRADE + 2, C, B, GRADE + 20, C + WT, silverStone);
  g.box(A, GRADE + 2, D - WT, B, GRADE + 20, D, silverStone);
  g.box(A, GRADE + 2, C, A + WT, GRADE + 20, D, silverStone);
  g.box(B - WT, GRADE + 2, C, B, GRADE + 20, D, silverStone);

  g.box(A, GRADE + 21, C, B, PLATE, C + WT, sagePlaster);
  g.box(A, GRADE + 21, D - WT, B, PLATE, D, sagePlaster);
  g.box(A, GRADE + 21, C, A + WT, PLATE, D, sagePlaster);
  g.box(B - WT, GRADE + 21, C, B, PLATE, D, sagePlaster);

  // Pale birch living-wood ring beams & vertical bough ribs on all 4 facades
  g.box(A - 2, FLOOR2 - 2, C - 2, B + 2, FLOOR2 + 1, D + 2, birchBark);
  g.clearBox(A + WT + 1, FLOOR2 - 2, C + WT + 1, B - WT - 1, FLOOR2 + 1, D - WT - 1);
  g.box(A - 2, PLATE - 2, C - 2, B + 2, PLATE + 1, D + 2, birchBark);
  g.clearBox(A + WT + 1, PLATE - 2, C + WT + 1, B - WT - 1, PLATE + 1, D - WT - 1);

  for (let tx = A + 16; tx <= B - 16; tx += 16) {
    g.box(tx - 1, GRADE + 21, D - 1, tx + 1, PLATE, D + 1, birchBark);
    g.box(tx - 1, GRADE + 21, C - 1, tx + 1, PLATE, C + 1, birchBark);
  }
  for (let tz = C + 16; tz <= D - 16; tz += 16) {
    g.box(A - 1, GRADE + 21, tz - 1, A + 1, PLATE, tz + 1, birchBark);
    g.box(B - 1, GRADE + 21, tz - 1, B + 1, PLATE, tz + 1, birchBark);
  }

  // 3. True 2-Story Walkable Interior (1F Tea Parlor & Staircase, 2F Canopy Study & Bedroom Loft)
  // 2F Complete timber floor deck (gy = FLOOR2-2 .. FLOOR2)
  g.box(A + WT, FLOOR2 - 2, C + WT, B - WT, FLOOR2, D - WT, floorTimber);
  // Stairwell opening along east-north wall (x = 104..124, z = 38..86)
  g.clearBox(104, FLOOR2 - 2, 38, 124, FLOOR2 + 2, 86);

  // Walkable interior curved-rail birch staircase ascending from 1F (gy = 16, z = 86) to 2F (gy = 66, z = 44)
  const stairSteps = 25;
  for (let s = 0; s < stairSteps; s += 1) {
    const sy = GRADE + 2 + s * 2;
    const sz = 86 - Math.floor((s * 42) / stairSteps);
    g.box(106, GRADE + 2, sz - 2, 122, sy, sz, birchBark);
  }
  // 2F stairwell carved birch handrail
  g.box(104, FLOOR2 + 1, 38, 106, FLOOR2 + 13, 86, birchBark);
  g.box(104, FLOOR2 + 1, 84, 124, FLOOR2 + 13, 86, birchBark);

  // 4 Interior slender birch support columns
  for (const px of [A + 28, B - 34]) {
    for (const pz of [C + 26, D - 26]) {
      g.box(px - 2, GRADE + 2, pz - 2, px + 2, FLOOR2 - 2, pz + 2, birchBark);
    }
  }

  // 1F Woodland Living & Tea Parlor Furnishings
  g.box(MID - 14, GRADE + 2, MID_Z - 10, MID + 10, GRADE + 11, MID_Z + 10, birchBark);
  g.box(MID - 4, GRADE + 12, MID_Z - 2, MID, GRADE + 15, MID_Z + 2, elvenGold, 'forged_metal');
  // Herbal & scroll shelves along west wall
  g.box(A + 6, GRADE + 2, C + 16, A + 13, GRADE + 32, D - 22, boughWood);
  g.box(A + 8, GRADE + 12, C + 20, A + 12, GRADE + 16, C + 32, vineGreen);
  g.box(A + 8, GRADE + 22, C + 38, A + 12, GRADE + 26, C + 52, blossom);

  // 2F Canopy-View Study & Bedroom Loft Furnishings
  // Study desk & bookcase in north-west corner
  g.box(A + 8, FLOOR2 + 1, C + 8, A + 32, FLOOR2 + 13, C + 20, birchBark);
  g.box(A + 14, FLOOR2 + 14, C + 12, A + 24, FLOOR2 + 15, C + 16, sagePlaster);
  // Woven-canopy Elven bed in south-west alcove
  g.box(A + 8, FLOOR2 + 1, D - 34, A + 30, FLOOR2 + 9, D - 10, boughWood);
  g.box(A + 10, FLOOR2 + 10, D - 32, A + 28, FLOOR2 + 12, D - 12, bedSilk);

  // 4. Front Facade (South, z = D = 126): Pointed Living-Wood Arch, 2F Floral-Vine Balcony & Firefly Lamps
  const wfFront = wallFrame(g, 'front', D);
  g.clearBox(MID - 11, GRADE + 2, D - 6, MID + 11, GRADE + 40, D + 4);
  archRing(wfFront, {
    center: MID,
    spring: GRADE + 29,
    radius: 11,
    thickness: 4,
    depth: 5,
    stone: birchBark,
    joint: 0x6b5c49,
    key: elvenGold,
  });

  // Grounded front bough-arch porch columns (gy = 0) supporting 2F floral-vine balcony
  for (const px of [A + 2, A + 30, B - 30, B - 2]) {
    g.box(px - 2, 0, D + 11, px + 2, GRADE + 6, D + 14, plinth);
    g.box(px - 1, GRADE + 6, D + 12, px + 1, PLATE - 3, D + 13, boughWood);
    addCurvedBough(g, px, FLOOR2 - 10, D + 12, 0, 10, -10, 6, boughWood);
    addCurvedBough(g, px, PLATE - 12, D + 12, 0, 10, -10, 6, boughWood);
  }

  // 2F Projecting Floral-Vine Balcony (二层挑出花藤阳台与木雕护栏, z = D+1..D+14)
  g.box(A - 4, FLOOR2 + 1, D + 1, B + 4, FLOOR2 + 4, D + 14, floorTimber);
  g.box(A - 4, FLOOR2 + 5, D + 12, B + 4, FLOOR2 + 15, D + 13, birchBark);
  g.box(A - 4, FLOOR2 + 15, D + 11, B + 4, FLOOR2 + 17, D + 14, boughWood);
  for (let bx = A; bx <= B; bx += 6) {
    g.clearBox(bx, FLOOR2 + 6, D + 12, bx + 2, FLOOR2 + 13, D + 13);
  }
  // Flowering vines draping gracefully along the front 2F balcony rail
  for (let vx = A + 4; vx <= B - 4; vx += 10) {
    g.box(vx, FLOOR2 + 3, D + 14, vx + 3, FLOOR2 + 14, D + 15, vineGreen);
    g.box(vx + 1, FLOOR2 + 8, D + 15, vx + 2, FLOOR2 + 10, D + 15, blossom);
  }
  // Overhanging leaf-shingle front balcony canopy
  for (let i = 0; i < 14; i += 2) {
    const by = PLATE + 2 - Math.floor(i * 0.45);
    g.box(A - 5, by, D + 1 + i, B + 5, by + 1, D + 2 + i, (i % 4 === 0) ? leafDark : leafLight);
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
      frameFn: birchBark,
      mullionFn: elvenGold,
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
      frameFn: birchBark,
      mullionFn: elvenGold,
    });
  }
  addFireflyLantern(g, A + 30, GRADE + 34, D + 15, elvenGold, lamp);
  addFireflyLantern(g, B - 30, GRADE + 34, D + 15, elvenGold, lamp);
  addFireflyLantern(g, A + 30, FLOOR2 + 28, D + 15, elvenGold, lamp);
  addFireflyLantern(g, B - 30, FLOOR2 + 28, D + 15, elvenGold, lamp);

  // 5. Rear Facade (North, z = C = 30): Root-Clasped Buttresses, Rear Floral Balcony & Windows
  const wfRear = wallFrame(g, 'rear', C);
  steppedPier(wfRear, { center: A + 28, base: 0, spring: FLOOR2, half: 3, stone: silverStone, trim: plinth });
  steppedPier(wfRear, { center: B - 28, base: 0, spring: FLOOR2, half: 3, stone: silverStone, trim: plinth });

  // Rear 2F cantilevered floral-vine balcony (z = C-10..C-1)
  g.box(A - 2, FLOOR2 + 1, C - 10, B + 2, FLOOR2 + 4, C - 1, floorTimber);
  g.box(A - 2, FLOOR2 + 5, C - 10, B + 2, FLOOR2 + 15, C - 9, birchBark);
  for (let bx = A + 2; bx <= B - 2; bx += 6) {
    g.clearBox(bx, FLOOR2 + 6, C - 10, bx + 2, FLOOR2 + 13, C - 9);
  }
  for (const px of [A + 4, A + 28, B - 28, B - 4]) {
    addCurvedBough(g, px, FLOOR2 - 10, C - 1, 0, 10, -9, 6, boughWood);
    g.box(px - 1, FLOOR2 + 5, C - 10, px + 1, PLATE - 3, C - 8, boughWood);
  }
  for (let i = 0; i < 10; i += 2) {
    const ry = PLATE + 1 - Math.floor(i * 0.45);
    g.box(A - 3, ry, C - 2 - i, B + 3, ry + 1, C - 1 - i, (i % 4 === 0) ? leafDark : leafLight);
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
      frameFn: birchBark,
      mullionFn: elvenGold,
    });
    cutWindow(g, glassSpecs, {
      axis: 'z',
      wallOuter: C,
      inwardSign: 1,
      centerU: su,
      y0: FLOOR2 + 14,
      halfU: 7,
      height: 24,
      frameFn: birchBark,
      mullionFn: elvenGold,
    });
  }
  addFireflyLantern(g, MID - 16, FLOOR2 + 28, C - 11, elvenGold, lamp);
  addFireflyLantern(g, MID + 16, FLOOR2 + 28, C - 11, elvenGold, lamp);

  // 6. West & East Facades: Root-Clasped Buttresses, Side Floral Balconies & Curved Bough Brackets
  const sideFaces = [
    { face: 'left', plane: A, outSign: -1, inSign: 1 },
    { face: 'right', plane: B, outSign: 1, inSign: -1 },
  ];
  for (const sf of sideFaces) {
    const wf = wallFrame(g, sf.face, sf.plane);
    steppedPier(wf, { center: C + 20, base: 0, spring: FLOOR2, half: 3, stone: silverStone, trim: plinth });
    steppedPier(wf, { center: MID_Z, base: 0, spring: FLOOR2, half: 3, stone: silverStone, trim: plinth });
    steppedPier(wf, { center: D - 20, base: 0, spring: FLOOR2, half: 3, stone: silverStone, trim: plinth });

    // Side 2F cantilevered floral-vine balcony
    const b0 = sf.outSign < 0 ? sf.plane - 10 : sf.plane + 1;
    const b1 = sf.outSign < 0 ? sf.plane - 1 : sf.plane + 10;
    const edgeX = sf.outSign < 0 ? sf.plane - 10 : sf.plane + 9;
    g.box(b0, FLOOR2 + 1, C + 8, b1, FLOOR2 + 4, D - 8, floorTimber);
    g.box(edgeX, FLOOR2 + 5, C + 8, edgeX + 1, FLOOR2 + 15, D - 8, birchBark);
    for (let bz = C + 12; bz <= D - 12; bz += 6) {
      g.clearBox(edgeX, FLOOR2 + 6, bz, edgeX + 1, FLOOR2 + 13, bz + 2);
    }
    for (const sz of [C + 14, MID_Z, D - 14]) {
      addCurvedBough(g, sf.plane + sf.outSign, FLOOR2 - 10, sz, sf.outSign * 9, 10, 0, 6, boughWood);
      addCurvedBough(g, sf.plane + sf.outSign, PLATE - 12, sz, sf.outSign * 9, 10, 0, 6, boughWood);
      // Flowering vine cluster on side balcony rail
      g.box(edgeX + sf.outSign, FLOOR2 + 4, sz - 2, edgeX + sf.outSign, FLOOR2 + 13, sz + 2, vineGreen);
      g.box(edgeX + sf.outSign, FLOOR2 + 8, sz, edgeX + sf.outSign, FLOOR2 + 10, sz + 1, blossom);
    }
    for (let i = 0; i < 10; i += 2) {
      const sy = PLATE + 1 - Math.floor(i * 0.45);
      const ex = sf.plane + sf.outSign * (1 + i);
      g.box(Math.min(ex, ex + sf.outSign), sy, C + 6, Math.max(ex, ex + sf.outSign), sy + 1, D - 6, (i % 4 === 0) ? leafDark : leafLight);
    }

    // 2 (1F) + 2 (2F) Side Windows per side (2 x 4 = +8 glassPanes -> 17)
    for (const sz of [C + 30, D - 30]) {
      cutWindow(g, glassSpecs, {
        axis: 'x',
        wallOuter: sf.plane,
        inwardSign: sf.inSign,
        centerU: sz,
        y0: GRADE + 16,
        halfU: 6,
        height: 22,
        frameFn: birchBark,
        mullionFn: elvenGold,
      });
      cutWindow(g, glassSpecs, {
        axis: 'x',
        wallOuter: sf.plane,
        inwardSign: sf.inSign,
        centerU: sz,
        y0: FLOOR2 + 14,
        halfU: 7,
        height: 24,
        frameFn: birchBark,
        mullionFn: elvenGold,
      });
    }
    addFireflyLantern(g, sf.plane + sf.outSign * 11, FLOOR2 + 28, MID_Z, elvenGold, lamp);
  }

  // 7. Curved Leaf-Shingle Double-Slope Arched Roof & 4 Dormers (gy = PLATE..166)
  const roofOverX = 6;
  const roofOverZ = 6;
  const maxHalfSpan = Math.floor((D - C) / 2) + roofOverZ; // 54
  const roofRise = 44; // ridge at gy = PLATE + 44 = 162

  for (let i = 0; i <= roofRise; i += 1) {
    const ry = PLATE + i;
    const t = i / roofRise;
    // Graceful concave-to-pointed Elven leaf-arch curve
    const span = Math.max(0, Math.round(maxHalfSpan * Math.pow(1 - t, 1.15)));
    const zMin = MID_Z - span;
    const zMax = MID_Z + span;
    const colFn = (i % 5 < 2) ? leafLight : leafDark;

    if (span >= 3) {
      g.box(A, ry, Math.max(C, zMin + 2), A + WT, ry, Math.min(D, zMax - 2), sagePlaster);
      g.box(B - WT, ry, Math.max(C, zMin + 2), B, ry, Math.min(D, zMax - 2), sagePlaster);
      if (i % 8 === 0) {
        g.box(A - 2, ry, Math.max(C, zMin + 2), A, ry + 1, Math.min(D, zMax - 2), birchBark);
        g.box(B, ry, Math.max(C, zMin + 2), B + 2, ry + 1, Math.min(D, zMax - 2), birchBark);
      }
    }

    g.box(A - roofOverX, ry, zMin, B + roofOverX, ry, zMin + 3, colFn);
    g.box(A - roofOverX, ry, zMax - 3, B + roofOverX, ry, zMax, colFn);

    g.box(A - roofOverX, ry, zMin, A - roofOverX + 1, ry + 1, zMin + 2, birchBark);
    g.box(A - roofOverX, ry, zMax - 2, A - roofOverX + 1, ry + 1, zMax, birchBark);
    g.box(B + roofOverX - 1, ry, zMin, B + roofOverX, ry + 1, zMin + 2, birchBark);
    g.box(B + roofOverX - 1, ry, zMax - 2, B + roofOverX, ry + 1, zMax, birchBark);
  }
  // Golden-trimmed living-wood ridge & twin leaf-spire finials
  g.box(A - roofOverX - 2, PLATE + roofRise, MID_Z - 2, B + roofOverX + 2, PLATE + roofRise + 2, MID_Z + 2, elvenGold, 'forged_metal');
  for (const fx of [A - roofOverX - 1, B + roofOverX + 1]) {
    g.box(fx - 1, PLATE + roofRise + 2, MID_Z - 1, fx + 1, PLATE + roofRise + 8, MID_Z + 1, elvenGold, 'forged_metal');
  }

  // 2 West & East Gable Attic Windows (+2 glassPanes -> 19)
  cutWindow(g, glassSpecs, {
    axis: 'x',
    wallOuter: A,
    inwardSign: 1,
    centerU: MID_Z,
    y0: PLATE + 8,
    halfU: 6,
    height: 14,
    frameFn: birchBark,
    mullionFn: elvenGold,
  });
  cutWindow(g, glassSpecs, {
    axis: 'x',
    wallOuter: B,
    inwardSign: -1,
    centerU: MID_Z,
    y0: PLATE + 8,
    halfU: 6,
    height: 14,
    frameFn: birchBark,
    mullionFn: elvenGold,
  });

  // 4 Roof Arched Leaf-Shingle Dormers (2 South + 2 North, +4 glassPanes -> 23 total!)
  for (const dx of [A + 24, B - 24]) {
    const zS = D - 10;
    g.box(dx - 9, PLATE + 4, zS - 14, dx + 9, PLATE + 20, zS, sagePlaster);
    g.clearBox(dx - 6, PLATE + 6, zS - 12, dx + 6, PLATE + 18, zS - 2);
    for (let k = 0; k <= 8; k += 1) {
      const hw = 10 - k;
      g.box(dx - hw, PLATE + 20 + k, zS - 16, dx + hw, PLATE + 21 + k, zS + 2, leafDark);
    }
    cutWindow(g, glassSpecs, {
      axis: 'z',
      wallOuter: zS,
      inwardSign: -1,
      centerU: dx,
      y0: PLATE + 7,
      halfU: 5,
      height: 11,
      frameFn: birchBark,
      mullionFn: elvenGold,
    });

    const zN = C + 10;
    g.box(dx - 9, PLATE + 4, zN, dx + 9, PLATE + 20, zN + 14, sagePlaster);
    g.clearBox(dx - 6, PLATE + 6, zN + 2, dx + 6, PLATE + 18, zN + 12);
    for (let k = 0; k <= 8; k += 1) {
      const hw = 10 - k;
      g.box(dx - hw, PLATE + 20 + k, zN - 2, dx + hw, PLATE + 21 + k, zN + 16, leafDark);
    }
    cutWindow(g, glassSpecs, {
      axis: 'z',
      wallOuter: zN,
      inwardSign: 1,
      centerU: dx,
      y0: PLATE + 7,
      halfU: 5,
      height: 11,
      frameFn: birchBark,
      mullionFn: elvenGold,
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
    culture: 'elven_woodland',
    wealthTier: 3,
    rooms: Object.freeze([
      Object.freeze({
        roomId: 1,
        floorId: 0,
        floorY: 0,
        ceiling: STORY1_M,
        kind: 'elven_tea_parlor',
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
        kind: 'elven_study_loft',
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
    silverStone: makeSilverStone(0x7c867c, 0xa8b4a8),
    plinth: makeSilverStone(0x566056, 0x768276),
    birchBark: makeTimber(0xc8bba2),
    boughWood: makeTimber(0x6e543c),
    sagePlaster: makePlaster(0xe8e4d4),
    floorTimber: makeTimber(0x886c4c),
    leafDark: makeLeafTile(0x2d6844),
    leafLight: makeLeafTile(0x4a8858),
    vineGreen: () => 0x3b7d4c,
    blossom: () => 0xe6a6b8,
    elvenGold: makeMetal(0xd8b45c),
    bedSilk: () => 0x4a7e72,
    lamp: () => 0xd2ffce,
  };

  const glassSpecs = [];
  buildElvenBoughCottage(g, pal, glassSpecs);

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

  // 12 Leaf-Vein Wind-Chime Banners & Woodland Window Sun Canopies across all 4 facades
  const clothParts = Object.freeze([
    // Front 2F balcony drapes & wind-chime banners (4)
    Object.freeze({
      position: Object.freeze([mapper.toX(A + 14), mapper.toY(PLATE - 14), mapper.toZ(D + 15)]),
      size: Object.freeze([0.95, 1.8]),
      tint: 0x46885c,
      pin: 'top',
      amplitude: 0.13,
      phase: 0.1,
    }),
    Object.freeze({
      position: Object.freeze([mapper.toX(MID - 14), mapper.toY(PLATE - 14), mapper.toZ(D + 15)]),
      size: Object.freeze([0.95, 1.5]),
      tint: 0xd8dfd2,
      pin: 'top',
      amplitude: 0.12,
      phase: 0.7,
    }),
    Object.freeze({
      position: Object.freeze([mapper.toX(MID + 14), mapper.toY(PLATE - 14), mapper.toZ(D + 15)]),
      size: Object.freeze([0.95, 1.5]),
      tint: 0xd8dfd2,
      pin: 'top',
      amplitude: 0.12,
      phase: 1.4,
    }),
    Object.freeze({
      position: Object.freeze([mapper.toX(B - 14), mapper.toY(PLATE - 14), mapper.toZ(D + 15)]),
      size: Object.freeze([0.95, 1.8]),
      tint: 0xd8889a,
      pin: 'top',
      amplitude: 0.13,
      phase: 2.0,
    }),
    // West floral balcony wind-chime banners (3)
    Object.freeze({
      position: Object.freeze([mapper.toX(A - 11), mapper.toY(PLATE - 14), mapper.toZ(C + 20)]),
      size: Object.freeze([0.85, 1.8]),
      tint: 0xd6b048,
      pin: 'top',
      amplitude: 0.14,
      phase: 0.3,
    }),
    Object.freeze({
      position: Object.freeze([mapper.toX(A - 11), mapper.toY(PLATE - 14), mapper.toZ(MID_Z)]),
      size: Object.freeze([0.85, 1.8]),
      tint: 0x46885c,
      pin: 'top',
      amplitude: 0.14,
      phase: 1.2,
    }),
    Object.freeze({
      position: Object.freeze([mapper.toX(A - 11), mapper.toY(PLATE - 14), mapper.toZ(D - 20)]),
      size: Object.freeze([0.85, 1.8]),
      tint: 0xd8889a,
      pin: 'top',
      amplitude: 0.14,
      phase: 2.1,
    }),
    // East floral balcony wind-chime banners (3)
    Object.freeze({
      position: Object.freeze([mapper.toX(B + 11), mapper.toY(PLATE - 14), mapper.toZ(C + 20)]),
      size: Object.freeze([0.85, 1.8]),
      tint: 0xd8889a,
      pin: 'top',
      amplitude: 0.14,
      phase: 0.5,
    }),
    Object.freeze({
      position: Object.freeze([mapper.toX(B + 11), mapper.toY(PLATE - 14), mapper.toZ(MID_Z)]),
      size: Object.freeze([0.85, 1.8]),
      tint: 0x46885c,
      pin: 'top',
      amplitude: 0.14,
      phase: 1.5,
    }),
    Object.freeze({
      position: Object.freeze([mapper.toX(B + 11), mapper.toY(PLATE - 14), mapper.toZ(D - 20)]),
      size: Object.freeze([0.85, 1.8]),
      tint: 0xd6b048,
      pin: 'top',
      amplitude: 0.14,
      phase: 2.4,
    }),
    // Rear floral balcony banners (2)
    Object.freeze({
      position: Object.freeze([mapper.toX(MID - 24), mapper.toY(PLATE - 14), mapper.toZ(C - 11)]),
      size: Object.freeze([0.9, 1.7]),
      tint: 0x46885c,
      pin: 'top',
      amplitude: 0.13,
      phase: 0.8,
    }),
    Object.freeze({
      position: Object.freeze([mapper.toX(MID + 24), mapper.toY(PLATE - 14), mapper.toZ(C - 11)]),
      size: Object.freeze([0.9, 1.7]),
      tint: 0xd6b048,
      pin: 'top',
      amplitude: 0.13,
      phase: 1.9,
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
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0,"z":4.7813},"yaw":0},"contactLocal":{"position":{"x":0,"y":0,"z":3.8813},"yaw":0},"exitLocal":{"position":{"x":0,"y":0,"z":4.7813},"yaw":3.1416}},{"id":"sock_primary_work_station","kind":"station","approachLocal":{"position":{"x":-0.8466,"y":0,"z":0.1453},"yaw":3.1416},"contactLocal":{"position":{"x":-0.8466,"y":0,"z":-0.6047},"yaw":3.1416},"exitLocal":{"position":{"x":-0.8466,"y":0,"z":0.1453},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":0.8466,"y":0,"z":-0.0256},"yaw":3.1416},"contactLocal":{"position":{"x":0.8466,"y":0,"z":-0.7256},"yaw":3.1416},"exitLocal":{"position":{"x":0.8466,"y":0,"z":-0.0256},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.4,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":3.1416}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0,3.8813]},{"id":"primary_work_station","kind":"station","socket":"sock_primary_work_station","at":[-0.8466,0,-0.6047],"domain":"cooking"},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[0.8466,0,-0.7256],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.4,0]}]});
export const kineticParts = Object.freeze([]);
const _S2W6_FLOORS = Object.freeze([0,1]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[8.8626,11.4875,8.8626],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-1.7157,0,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-1.4706,0,0],"yaw":0,"sizeM":[0.93,3.45,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-1.7157,0,0],"yaw":0,"sizeM":[0.93,3.45,3.27],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.85,"points":[[0,0,-1.15],[0,3.25,1.15]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_hearth_hall","floorId":0,"kind":"hall","x":-1.4706,"z":0,"hx":1.5932,"hz":3.0638,"floorY":0,"ceiling":3.1},{"roomId":"f0_pantry_store","floorId":0,"kind":"storage","x":1.6332,"z":0,"hx":1.4306,"hz":3.0638,"floorY":0,"ceiling":3.1},{"roomId":"f1_sleeping_loft","floorId":1,"kind":"storage","x":-1.4706,"z":0,"hx":1.5932,"hz":3.0638,"floorY":3.25,"ceiling":3.25},{"roomId":"f1_solar_room","floorId":1,"kind":"bedroom","x":1.6332,"z":0,"hx":1.4306,"hz":3.0638,"floorY":3.25,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_hearth_hall","to":"f0_pantry_store","points":[[-0.674,0,0],[0.9179,0,0]]},{"id":"door_plan_primary_f1","kind":"doorway","from":"f1_sleeping_loft","to":"f1_solar_room","points":[[-0.674,3.25,0],[0.9179,3.25,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_hearth_hall","to":"f1_sleeping_loft"}],"targets":[{"id":"target_f0_hearth_hall","kind":"room","at":[-1.4706,0,0]},{"id":"target_f0_pantry_store","kind":"room","at":[1.6332,0,0]},{"id":"target_f1_sleeping_loft","kind":"room","at":[-1.4706,3.25,0]},{"id":"target_f1_solar_room","kind":"room","at":[1.6332,3.25,0]}],"parts":[{"id":"finish_trim","roomId":"f0_hearth_hall"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.85,"points":[[0,0,-1.15],[0,3.25,1.15]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_hearth_hall","floorId":0,"kind":"hall","x":-1.7157,"z":0,"hx":1.3481,"hz":3.0638,"floorY":0,"ceiling":3.1},{"roomId":"f0_pantry_store","floorId":0,"kind":"storage","x":1.3881,"z":0,"hx":1.6758,"hz":3.0638,"floorY":0,"ceiling":3.1},{"roomId":"f1_sleeping_loft","floorId":1,"kind":"storage","x":-1.7157,"z":0,"hx":1.3481,"hz":3.0638,"floorY":3.25,"ceiling":3.25},{"roomId":"f1_solar_room","floorId":1,"kind":"bedroom","x":1.3881,"z":0,"hx":1.6758,"hz":3.0638,"floorY":3.25,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_hearth_hall","to":"f0_pantry_store","points":[[-1.0416,0,0],[0.5502,0,0]]},{"id":"door_plan_alt_f1","kind":"doorway","from":"f1_sleeping_loft","to":"f1_solar_room","points":[[-1.0416,3.25,0],[0.5502,3.25,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_hearth_hall","to":"f1_sleeping_loft"}],"targets":[{"id":"target_f0_hearth_hall","kind":"room","at":[-1.7157,0,0]},{"id":"target_f0_pantry_store","kind":"room","at":[1.3881,0,0]},{"id":"target_f1_sleeping_loft","kind":"room","at":[-1.7157,3.25,0]},{"id":"target_f1_solar_room","kind":"room","at":[1.3881,3.25,0]}],"parts":[{"id":"finish_trim","roomId":"f0_hearth_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};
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
