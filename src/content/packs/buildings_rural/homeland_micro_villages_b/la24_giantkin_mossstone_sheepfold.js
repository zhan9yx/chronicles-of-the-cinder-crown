/**
 * @file src/content/packs/buildings_rural/homeland_micro_villages_b/la24_giantkin_mossstone_sheepfold.js
 * Session 4 LA24 Batch B - Giantkin Moss-Stone Sheepfold (`c7_homeb_giantkin_mossstone_sheepfold`).
 *
 * V3 Mastercraft Giantkin highland moss-stone sheepfold & shearing barn (`VS = 1/16m`, `GRADE = 14`, `minY = -0.875m`):
 * - Grounded Megalithic Moss-Boulder Plinth, Thick Mossy Rubble Paddock Walls, Gate Stone Piers & Hay-Shelter
 *   Column Footings: 100% solid down to gy = 0.
 * - Four-Facade Highland Relief: moss-draped stone masonry with stepped buttresses (`steppedPier`), heavy timber
 *   A-frame hay-shelter roof with gable dormers, split-log sheepfold paddock gate & hay mangers, wool-shearing
 *   verandah with felt drapes & shepherd flags (`clothParts = 10`), shepherd watch-room with timber-framed
 *   transparent windows (`glassPanes = 16`), and warm night-watch lanterns (`emissive_lamp`).
 * - Walkable Interior: spacious straw-floored sheltered sheep barn & open paddock connected to the west
 *   shepherd watch-room and wool-shearing storage annex.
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

export const entryId = 'c7_homeb_giantkin_mossstone_sheepfold';

const VS = 1 / 16; // 0.0625m (rural civic building lattice)
const GRADE = 14; // -0.875m slope-ready foundation depth
const PLATE = 78; // Heavy timber barn eaves plate (64 cells = 4.0m, Giantkin scale)

// Main sheepfold compound envelope
const A = 20;
const B = 140;
const C = 24;
const D = 132;
const MID = Math.floor((A + B) / 2); // 80
const MID_Z = Math.floor((C + D) / 2); // 78

const GRID_W = 160;
const GRID_H = 134;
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

const STORY1_M = +((PLATE - GRADE) * VS).toFixed(6); // 4.0m

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([STORY1_M]),
  doorClearanceMeters: Object.freeze({
    width: +(28 * VS).toFixed(5),
    height: +(42 * VS).toFixed(5),
  }),
  doorBaseY: 0,
  door: Object.freeze({
    cellX: MID + 14,
    cellY: GRADE,
    cellZ: D,
    widthCells: 28,
    heightCells: 42,
  }),
  footprintMeters: Object.freeze([
    +((B - A - 8) * VS).toFixed(5),
    +((D - C - 8) * VS).toFixed(5),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'mossstone_sheepfold_shelter_barn',
      name: '宽敞干草羊圈避雨棚与侧翼牧人储草剪毛间',
      floor: 0,
      floorY: 0,
      ceilingM: STORY1_M,
      kind: 'giantkin_sheepfold',
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'giantkin_mossstone_sheepfold',
  category: 'building',
  stories: 1,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D]),
  minY: +(-(GRADE * VS)).toFixed(5),
});

const MAT_BY_FN = new WeakMap();
const MAT_BY_COLOR = new Map([
  [0xffc864, 'emissive_rune'],
  [0xffaa44, 'emissive_rune'],
  [0xffd27a, 'emissive_rune'],
  [0xffcf70, 'emissive_rune'],
]);

function makeMossBoulder(loHex, hiHex, mossHex) {
  const base = paint('ashlar', hiHex);
  const dark = shadeColorHex(loHex, 0.86);
  const moss = paint('plaster', mossHex);
  const fn = (x, y, z) => {
    const course = Math.floor(y / 7);
    const seam = (((x + z + course * 5) % 15) + 15) % 15;
    const mossPatch = (((x * 13 + z * 29 + y * 11) % 17) + 17) % 17;
    if (y % 7 === 0 || seam === 0) return dark;
    if (mossPatch < 3 && y < PLATE - 6) return moss(x, y, z);
    return base(x, y, z);
  };
  MAT_BY_FN.set(fn, 'stone');
  return fn;
}

function makeTimber(hex) {
  const base = paint('timber', hex);
  const fn = (x, y, z) => base(x, y, z);
  MAT_BY_FN.set(fn, 'timber');
  return fn;
}

function makeThatch(hex) {
  const base = paint('tile', hex);
  const fn = (x, y, z) => base(x, y, z);
  MAT_BY_FN.set(fn, 'thatch');
  return fn;
}

function makeMetal(hex) {
  const base = paint('metal', hex);
  const fn = (x, y, z) => base(x, y, z);
  MAT_BY_FN.set(fn, 'forged_metal');
  return fn;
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

function addWatchLantern(g, x, y, z, iron, lamp) {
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
    tint = 0x9ac6d4,
  } = opts;
  const y1 = y0 + height;
  const u0 = centerU - halfU;
  const u1 = centerU + halfU;

  if (axis === 'z') {
    const zIn = wallOuter + inwardSign * 6;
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
    const xIn = wallOuter + inwardSign * 6;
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

function buildMossStoneSheepfold(g, pal, glassSpecs) {
  const {
    mossWall,
    plinth,
    quoin,
    mossPatch,
    heavyLog,
    splitTimber,
    hayThatch,
    hayGold,
    woolBale,
    wroughtIron,
    lamp,
  } = pal;

  // 1. Solid Grounded Megalithic Moss-Boulder Plinth (100% solid gy = 0..GRADE+2 under entire compound)
  g.box(A - 3, 0, C - 3, B + 3, GRADE + 1, D + 3, plinth);
  g.box(A - 2, GRADE + 1, C - 2, B + 2, GRADE + 2, D + 2, mossWall);

  // Front paddock approach stone ramp & shearing verandah stone deck grounded to gy = 0
  g.box(A - 2, 0, D + 3, B + 2, GRADE + 1, D + 14, plinth);
  g.box(MID - 22, 0, D + 15, MID + 22, GRADE, D + 17, quoin);

  // 2. Main Moss-Stone Sheepfold Barn & Shepherd Watch-Room Envelope (x = A..B, z = C..D-20)
  const barnZ1 = D - 20; // 112 (front paddock occupies z = 112..132)
  const WT = 5; // Heavy Giantkin 5-cell moss-stone wall thickness

  // Hollow barn & watch-room moss-stone walls (gy = GRADE+2 .. PLATE)
  g.box(A, GRADE + 2, C, B, PLATE, C + WT, mossWall);
  g.box(A, GRADE + 2, barnZ1 - WT, B, PLATE, barnZ1, mossWall);
  g.box(A, GRADE + 2, C, A + WT, PLATE, barnZ1, mossWall);
  g.box(B - WT, GRADE + 2, C, B, PLATE, barnZ1, mossWall);

  // Internal dividing stone-and-timber partition separating West Watch-Room (x = A..A+44) & East Sheep Shelter
  const divX = A + 44; // 64
  g.box(divX, GRADE + 2, C + WT, divX + 3, PLATE - 4, barnZ1 - WT, mossWall);
  // Wide interior passage doorway connecting watch-room to sheep shelter barn
  g.clearBox(divX - 1, GRADE + 2, MID_Z - 14, divX + 4, GRADE + 38, MID_Z + 10);

  // Heavy log tie-beams & timber wall-plate collar around barn top
  g.box(A - 2, PLATE - 3, C - 2, B + 2, PLATE + 1, barnZ1 + 2, heavyLog);
  g.clearBox(A + WT + 1, PLATE - 3, C + WT + 1, B - WT - 1, PLATE + 1, barnZ1 - WT - 1);

  // Corner megalithic boulder quoins grounded 100% to gy = 0
  for (const cx of [A, B]) {
    for (const cz of [C, barnZ1]) {
      g.box(cx - 3, 0, cz - 3, cx + 3, PLATE, cz + 3, quoin);
    }
  }

  // 3. Open Front Moss-Stone Sheep Paddock Walls, Timber Gate & Shearing Verandah (z = barnZ1..D)
  // Thick mossy low rubble walls enclosing the front paddock (grounded 100% to gy = 0)
  g.box(A - 1, 0, barnZ1, A + 4, GRADE + 20, D + 1, mossWall);
  g.box(B - 4, 0, barnZ1, B + 1, GRADE + 20, D + 1, mossWall);
  g.box(A - 1, 0, D - 4, B + 1, GRADE + 20, D + 1, mossWall);
  // Top timber rail capping the low paddock stone walls
  g.box(A - 2, GRADE + 21, barnZ1, A + 5, GRADE + 23, D + 2, heavyLog);
  g.box(B - 5, GRADE + 21, barnZ1, B + 2, GRADE + 23, D + 2, heavyLog);
  g.box(A - 2, GRADE + 21, D - 5, B + 2, GRADE + 23, D + 2, heavyLog);

  // Wide Split-Timber Sheepfold Paddock Gate (木栅羊圈门) centered at x = MID + 14 on z = D
  const gateX = MID + 14;
  g.clearBox(gateX - 14, GRADE + 2, D - 6, gateX + 14, GRADE + 26, D + 4);
  // Grounded monumental gate stone piers (重木栅门石墩, solid to gy = 0)
  for (const gx of [gateX - 16, gateX + 16]) {
    g.box(gx - 3, 0, D - 5, gx + 3, GRADE + 34, D + 3, quoin);
    g.box(gx - 4, GRADE + 34, D - 6, gx + 4, GRADE + 37, D + 4, mossPatch);
  }
  // Openable split-timber gate leaves swung slightly inward-left & right + heavy overhead gate timber beam
  g.box(gateX - 17, GRADE + 36, D - 3, gateX + 17, GRADE + 40, D + 1, heavyLog);
  g.box(gateX - 13, GRADE + 4, D - 10, gateX - 11, GRADE + 22, D - 2, splitTimber);
  g.box(gateX + 11, GRADE + 4, D - 10, gateX + 13, GRADE + 22, D - 2, splitTimber);

  // Front-West Wool-Shearing Verandah Canopy (剪毛工作廊, x = A..MID-4, z = barnZ1..D+10)
  for (const px of [A + 2, A + 26, MID - 8]) {
    g.box(px - 3, 0, D + 7, px + 3, GRADE + 8, D + 12, plinth);
    g.box(px - 2, GRADE + 8, D + 8, px + 2, PLATE - 6, D + 11, heavyLog);
    addKneeBrace(g, px, PLATE - 18, D + 9, 0, 12, -10, 6, heavyLog);
  }
  g.box(A - 2, PLATE - 8, D + 7, MID - 4, PLATE - 4, D + 12, heavyLog);
  // Sloped timber-thatch verandah roof over shearing gallery
  for (let i = 0; i < 24; i += 2) {
    const vy = PLATE + 4 - Math.floor(i * 0.45);
    g.box(A - 3, vy, barnZ1 + 1 + i, MID - 3, vy + 1, barnZ1 + 2 + i, hayThatch);
  }
  // Shearing bench & stacked wool bales under front shearing gallery
  g.box(A + 8, GRADE + 2, barnZ1 + 6, A + 26, GRADE + 12, barnZ1 + 14, splitTimber);
  g.box(A + 10, GRADE + 13, barnZ1 + 8, A + 18, GRADE + 19, barnZ1 + 12, woolBale);
  g.box(A + 30, GRADE + 2, barnZ1 + 6, A + 42, GRADE + 12, barnZ1 + 14, woolBale);

  // 4. Barn Front Facade (South, z = barnZ1 = 112): Wide Barn Arch, Hay Mangers & Watch-Room Windows
  const wfFront = wallFrame(g, 'front', barnZ1);
  // Wide Giantkin sheep-barn open entrance arch (center x = gateX)
  g.clearBox(gateX - 14, GRADE + 2, barnZ1 - 6, gateX + 14, GRADE + 44, barnZ1 + 4);
  archRing(wfFront, {
    center: gateX,
    spring: GRADE + 31,
    radius: 14,
    thickness: 4,
    depth: 6,
    stone: quoin,
    joint: 0x484d44,
    key: heavyLog,
  });
  steppedPier(wfFront, { center: gateX - 18, base: 0, spring: GRADE + 34, half: 3, stone: quoin, trim: plinth });
  steppedPier(wfFront, { center: gateX + 18, base: 0, spring: GRADE + 34, half: 3, stone: quoin, trim: plinth });

  // Long stone-footed timber hay mangers (草料槽) along paddock walls
  g.box(MID - 2, GRADE + 2, barnZ1 + 4, gateX - 20, GRADE + 12, barnZ1 + 11, splitTimber);
  g.box(MID, GRADE + 11, barnZ1 + 5, gateX - 22, GRADE + 14, barnZ1 + 10, hayGold);
  g.box(B - 14, GRADE + 2, barnZ1 + 6, B - 6, GRADE + 12, D - 8, splitTimber);
  g.box(B - 13, GRADE + 11, barnZ1 + 8, B - 7, GRADE + 14, D - 10, hayGold);

  // 2 Front Watch-Room & Barn Windows (+2 glassPanes -> 2)
  for (const su of [A + 16, A + 34]) {
    cutWindow(g, glassSpecs, {
      axis: 'z',
      wallOuter: barnZ1,
      inwardSign: -1,
      centerU: su,
      y0: GRADE + 20,
      halfU: 6,
      height: 22,
      frameFn: heavyLog,
      mullionFn: splitTimber,
    });
  }

  // Warm Shepherd Night-Watch Lanterns on gate piers & shearing gallery
  addWatchLantern(g, gateX - 16, GRADE + 28, D + 5, wroughtIron, lamp);
  addWatchLantern(g, gateX + 16, GRADE + 28, D + 5, wroughtIron, lamp);
  addWatchLantern(g, A + 26, GRADE + 36, D + 14, wroughtIron, lamp);

  // 5. Walkable Interior Furnishings (Hay Bales, Feeding Troughs, Shepherd Bunk & Wool Storage)
  // East sheep shelter straw floor patch & stacked golden hay bales
  g.box(divX + 8, GRADE + 1, C + 12, B - 10, GRADE + 2, barnZ1 - 10, hayGold);
  g.box(B - 22, GRADE + 2, C + 10, B - 8, GRADE + 16, C + 32, hayGold);
  g.box(divX + 8, GRADE + 2, C + 10, divX + 26, GRADE + 11, C + 18, splitTimber);
  g.box(divX + 10, GRADE + 11, C + 11, divX + 24, GRADE + 14, C + 17, hayGold);
  // Interior heavy log roof-support columns
  for (const px of [divX + 24, B - 24]) {
    g.box(px - 2, GRADE + 2, MID_Z - 2, px + 2, PLATE - 2, MID_Z + 2, heavyLog);
  }
  // West watch-room shepherd table, wool storage crates & stone hearth alcove (empty clean hearth, zero fire!)
  g.box(A + 10, GRADE + 2, C + 10, A + 26, GRADE + 13, C + 22, splitTimber);
  g.box(A + 32, GRADE + 2, C + 10, A + 42, GRADE + 14, C + 24, woolBale);

  // 6. Rear Facade (North, z = C = 24): Massive Stepped Buttresses, Hay-Loft Canopy & 3 Windows
  const wfRear = wallFrame(g, 'rear', C);
  for (const bx of [A + 20, MID - 14, MID + 14, B - 20]) {
    steppedPier(wfRear, { center: bx, base: 0, spring: PLATE - 4, half: 3, stone: quoin, trim: plinth });
  }
  // Rear timber hay-storage lean-to awning & brackets
  for (const [x0, x1] of [[A + 8, MID - 8], [MID + 8, B - 8]]) {
    for (let i = 0; i < 8; i += 2) {
      const ry = PLATE - 4 - Math.floor(i * 0.45);
      g.box(x0, ry, C - 2 - i, x1, ry + 1, C - 1 - i, hayThatch);
    }
  }
  // 3 Rear Glazed Windows (+3 glassPanes -> 5)
  for (const su of [A + 34, MID, B - 34]) {
    cutWindow(g, glassSpecs, {
      axis: 'z',
      wallOuter: C,
      inwardSign: 1,
      centerU: su,
      y0: GRADE + 22,
      halfU: 6,
      height: 24,
      frameFn: heavyLog,
      mullionFn: splitTimber,
    });
  }
  addWatchLantern(g, MID, GRADE + 42, C - 5, wroughtIron, lamp);

  // 7. West (Left, x = A = 20) & East (Right, x = B = 140) Facades: Buttresses, Timber Canopies & Windows
  const sideFaces = [
    { face: 'left', plane: A, outSign: -1, inSign: 1 },
    { face: 'right', plane: B, outSign: 1, inSign: -1 },
  ];
  for (const sf of sideFaces) {
    const wf = wallFrame(g, sf.face, sf.plane);
    steppedPier(wf, { center: C + 18, base: 0, spring: PLATE - 4, half: 3, stone: quoin, trim: plinth });
    steppedPier(wf, { center: MID_Z - 6, base: 0, spring: PLATE - 4, half: 3, stone: quoin, trim: plinth });
    steppedPier(wf, { center: barnZ1 - 14, base: 0, spring: PLATE - 4, half: 3, stone: quoin, trim: plinth });

    // Grounded side hay-rack timber lean-to shelter (solid boulder piers to gy = 0)
    const pOut = sf.plane + sf.outSign * 10;
    for (const sz of [C + 24, barnZ1 - 22]) {
      g.box(pOut - 2, 0, sz - 2, pOut + 2, GRADE + 6, sz + 2, plinth);
      g.box(pOut - 1, GRADE + 6, sz - 1, pOut + 1, PLATE - 10, sz + 1, heavyLog);
      addKneeBrace(g, sf.plane + sf.outSign, PLATE - 20, sz, sf.outSign * 9, 10, 0, 5, heavyLog);
    }
    for (let i = 0; i < 12; i += 2) {
      const sy = PLATE - 4 - Math.floor(i * 0.45);
      const ex = sf.plane + sf.outSign * (1 + i);
      g.box(Math.min(ex, ex + sf.outSign), sy, C + 20, Math.max(ex, ex + sf.outSign), sy + 1, barnZ1 - 18, hayThatch);
    }
    // Stacked hay bales on grounded stone pad under side shelter
    const hx0 = sf.outSign < 0 ? sf.plane - 9 : sf.plane + 2;
    const hx1 = sf.outSign < 0 ? sf.plane - 2 : sf.plane + 9;
    g.box(hx0, 0, C + 34, hx1, GRADE + 2, barnZ1 - 32, plinth);
    g.box(hx0 + 1, GRADE + 3, C + 36, hx1 - 1, GRADE + 13, barnZ1 - 34, hayGold);

    // 2 Side Windows per side (2 x 2 = +4 glassPanes -> 9)
    for (const sz of [C + 34, barnZ1 - 30]) {
      cutWindow(g, glassSpecs, {
        axis: 'x',
        wallOuter: sf.plane,
        inwardSign: sf.inSign,
        centerU: sz,
        y0: GRADE + 22,
        halfU: 6,
        height: 22,
        frameFn: heavyLog,
        mullionFn: splitTimber,
      });
    }
    addWatchLantern(g, sf.plane + sf.outSign * 12, GRADE + 38, MID_Z - 6, wroughtIron, lamp);
  }

  // 8. Heavy Timber A-Frame Hay-Thatch Gable Roof, End Gables & 4 Hay-Loft Dormers (gy = PLATE..124)
  const barnMidZ = Math.floor((C + barnZ1) / 2); // 68
  const roofOverX = 6;
  const roofOverZ = 6;
  const maxHalfSpan = Math.floor((barnZ1 - C) / 2) + roofOverZ; // 50
  const roofRise = 40; // ridge at gy = PLATE + 40 = 118

  for (let i = 0; i <= roofRise; i += 1) {
    const ry = PLATE + i;
    const span = Math.max(0, Math.round(maxHalfSpan * (1 - i / roofRise)));
    const zMin = barnMidZ - span;
    const zMax = barnMidZ + span;

    if (span >= 3) {
      g.box(A, ry, Math.max(C, zMin + 2), A + WT, ry, Math.min(barnZ1, zMax - 2), mossWall);
      g.box(B - WT, ry, Math.max(C, zMin + 2), B, ry, Math.min(barnZ1, zMax - 2), mossWall);
      // Exposed heavy Giantkin timber gable A-frame trusses
      if (i % 8 === 0) {
        g.box(A - 2, ry, Math.max(C, zMin + 2), A, ry + 2, Math.min(barnZ1, zMax - 2), heavyLog);
        g.box(B, ry, Math.max(C, zMin + 2), B + 2, ry + 2, Math.min(barnZ1, zMax - 2), heavyLog);
      }
    }

    const colFn = (i % 7 === 0) ? mossPatch : hayThatch;
    g.box(A - roofOverX, ry, zMin, B + roofOverX, ry, zMin + 3, colFn);
    g.box(A - roofOverX, ry, zMax - 3, B + roofOverX, ry, zMax, colFn);

    // Heavy log bargeboards on West & East gable rakes
    g.box(A - roofOverX, ry, zMin, A - roofOverX + 1, ry + 1, zMin + 2, heavyLog);
    g.box(A - roofOverX, ry, zMax - 2, A - roofOverX + 1, ry + 1, zMax, heavyLog);
    g.box(B + roofOverX - 1, ry, zMin, B + roofOverX, ry + 1, zMin + 2, heavyLog);
    g.box(B + roofOverX - 1, ry, zMax - 2, B + roofOverX, ry + 1, zMax, heavyLog);
  }
  // Heavy crossed-log Giantkin ridge crest & twin antler-beam finials
  g.box(A - roofOverX - 2, PLATE + roofRise, barnMidZ - 2, B + roofOverX + 2, PLATE + roofRise + 3, barnMidZ + 2, heavyLog);
  for (const fx of [A - roofOverX, B + roofOverX]) {
    g.box(fx - 1, PLATE + roofRise + 3, barnMidZ - 3, fx + 1, PLATE + roofRise + 9, barnMidZ + 3, heavyLog);
  }

  // 2 West & East Gable Hay-Loft Windows (+2 glassPanes -> 11)
  cutWindow(g, glassSpecs, {
    axis: 'x',
    wallOuter: A,
    inwardSign: 1,
    centerU: barnMidZ,
    y0: PLATE + 10,
    halfU: 6,
    height: 14,
    frameFn: heavyLog,
    mullionFn: splitTimber,
  });
  cutWindow(g, glassSpecs, {
    axis: 'x',
    wallOuter: B,
    inwardSign: -1,
    centerU: barnMidZ,
    y0: PLATE + 10,
    halfU: 6,
    height: 14,
    frameFn: heavyLog,
    mullionFn: splitTimber,
  });

  // 5 Roof Hay-Loft Dormers (3 South + 2 North, +5 glassPanes -> 16 total!)
  for (const dx of [A + 26, MID, B - 26]) {
    const zS = barnZ1 - 10;
    g.box(dx - 8, PLATE + 4, zS - 14, dx + 8, PLATE + 20, zS, mossWall);
    g.clearBox(dx - 5, PLATE + 6, zS - 12, dx + 5, PLATE + 18, zS - 2);
    for (let k = 0; k <= 7; k += 1) {
      const hw = 9 - k;
      g.box(dx - hw, PLATE + 20 + k, zS - 16, dx + hw, PLATE + 21 + k, zS + 2, hayThatch);
    }
    cutWindow(g, glassSpecs, {
      axis: 'z',
      wallOuter: zS,
      inwardSign: -1,
      centerU: dx,
      y0: PLATE + 7,
      halfU: 4,
      height: 11,
      frameFn: heavyLog,
      mullionFn: splitTimber,
    });
  }
  for (const dx of [A + 30, B - 30]) {
    const zN = C + 10;
    g.box(dx - 8, PLATE + 4, zN, dx + 8, PLATE + 20, zN + 14, mossWall);
    g.clearBox(dx - 5, PLATE + 6, zN + 2, dx + 5, PLATE + 18, zN + 12);
    for (let k = 0; k <= 7; k += 1) {
      const hw = 9 - k;
      g.box(dx - hw, PLATE + 20 + k, zN - 2, dx + hw, PLATE + 21 + k, zN + 16, hayThatch);
    }
    cutWindow(g, glassSpecs, {
      axis: 'z',
      wallOuter: zN,
      inwardSign: 1,
      centerU: dx,
      y0: PLATE + 7,
      halfU: 4,
      height: 11,
      frameFn: heavyLog,
      mullionFn: splitTimber,
    });
  }
}

function buildShellSpec(mapper, glassSpecs) {
  const roomCx = mapper.toX(MID + 0.5);
  const roomCz = mapper.toZ(MID_Z + 0.5);
  const roomHx = +((B - A - 10) * VS * 0.5).toFixed(4);
  const roomHz = +((D - C - 10) * VS * 0.5).toFixed(4);

  const windows = Object.freeze(
    glassSpecs.slice(0, 10).map((gs) => {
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
    })
  );

  return Object.freeze({
    mode: 'procedural',
    culture: 'giantkin_highland',
    wealthTier: 2,
    rooms: Object.freeze([
      Object.freeze({
        roomId: 1,
        floorId: 0,
        floorY: 0,
        ceiling: STORY1_M,
        kind: 'giantkin_sheepfold',
        x: roomCx,
        z: roomCz,
        hx: roomHx,
        hz: roomHz,
        doors: Object.freeze([
          Object.freeze({
            x: mapper.toX(MID + 14),
            z: +(roomCz + Math.max(0.2, roomHz - 0.8)).toFixed(4),
            hx: +(14 * VS).toFixed(4),
            hz: 0.8,
          }),
        ]),
        windows,
        stairs: Object.freeze([]),
        fixed: Object.freeze([]),
      }),
    ]),
  });
}

function _s2w6BaseBuild(id = entryId, ctx = {}) {
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });
  const resolveMat = (c, m) => (m === null || m === undefined || m === 1)
    ? ((typeof c === 'function' ? MAT_BY_FN.get(c) : MAT_BY_COLOR.get(c)) ?? 'stone')
    : m;
  const rawBox = g.box.bind(g);
  const rawSet = g.set.bind(g);
  g.box = (x0, y0, z0, x1, y1, z1, c, m) => rawBox(x0, y0, z0, x1, y1, z1, c, resolveMat(c, m));
  g.set = (x, y, z, c, m) => rawSet(x, y, z, c, resolveMat(c, m));
  const pal = {
    mossWall: makeMossBoulder(0x5e6456, 0x868c7e, 0x4e6e44),
    plinth: makeMossBoulder(0x464a42, 0x62685c, 0x3f5c38),
    quoin: makeMossBoulder(0x888e82, 0xa8aea2, 0x587a4e),
    mossPatch: makeThatch(0x4c6e42),
    heavyLog: makeTimber(0x483120),
    splitTimber: makeTimber(0x7a5434),
    hayThatch: makeThatch(0x8e7242),
    hayGold: () => 0xcfa44e,
    woolBale: () => 0xe0d8c6,
    wroughtIron: makeMetal(0x3a3e44),
    lamp: () => 0xffd482,
  };

  const glassSpecs = [];
  buildMossStoneSheepfold(g, pal, glassSpecs);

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

  // 10 Felt Wool Drapes & Giantkin Shepherd Banners across shearing verandah, gate & side eaves
  const clothParts = Object.freeze([
    // Front shearing verandah felt wool drapes (3)
    Object.freeze({
      position: Object.freeze([mapper.toX(A + 14), mapper.toY(PLATE - 22), mapper.toZ(D + 12)]),
      size: Object.freeze([1.0, 1.8]),
      tint: 0xe0d6c2,
      pin: 'top',
      amplitude: 0.12,
      phase: 0.1,
    }),
    Object.freeze({
      position: Object.freeze([mapper.toX(A + 38), mapper.toY(PLATE - 22), mapper.toZ(D + 12)]),
      size: Object.freeze([1.0, 1.8]),
      tint: 0xa84832,
      pin: 'top',
      amplitude: 0.12,
      phase: 0.9,
    }),
    Object.freeze({
      position: Object.freeze([mapper.toX(MID - 12), mapper.toY(PLATE - 22), mapper.toZ(D + 12)]),
      size: Object.freeze([1.0, 1.8]),
      tint: 0x3e6a42,
      pin: 'top',
      amplitude: 0.12,
      phase: 1.7,
    }),
    // Front sheepfold gate shepherd banners (2)
    Object.freeze({
      position: Object.freeze([mapper.toX(MID - 2), mapper.toY(GRADE + 22), mapper.toZ(D + 4)]),
      size: Object.freeze([0.85, 1.9]),
      tint: 0x324e74,
      pin: 'top',
      amplitude: 0.13,
      phase: 0.4,
    }),
    Object.freeze({
      position: Object.freeze([mapper.toX(MID + 30), mapper.toY(GRADE + 22), mapper.toZ(D + 4)]),
      size: Object.freeze([0.85, 1.9]),
      tint: 0xa84832,
      pin: 'top',
      amplitude: 0.13,
      phase: 1.3,
    }),
    // West & East side hay-shelter hanging wool felts (4)
    Object.freeze({
      position: Object.freeze([mapper.toX(A - 12), mapper.toY(PLATE - 22), mapper.toZ(C + 36)]),
      size: Object.freeze([0.95, 1.7]),
      tint: 0xe0d6c2,
      pin: 'top',
      amplitude: 0.13,
      phase: 0.2,
    }),
    Object.freeze({
      position: Object.freeze([mapper.toX(A - 12), mapper.toY(PLATE - 22), mapper.toZ(D - 44)]),
      size: Object.freeze([0.95, 1.7]),
      tint: 0x3e6a42,
      pin: 'top',
      amplitude: 0.13,
      phase: 1.5,
    }),
    Object.freeze({
      position: Object.freeze([mapper.toX(B + 12), mapper.toY(PLATE - 22), mapper.toZ(C + 36)]),
      size: Object.freeze([0.95, 1.7]),
      tint: 0xa84832,
      pin: 'top',
      amplitude: 0.13,
      phase: 0.7,
    }),
    Object.freeze({
      position: Object.freeze([mapper.toX(B + 12), mapper.toY(PLATE - 22), mapper.toZ(D - 44)]),
      size: Object.freeze([0.95, 1.7]),
      tint: 0xe0d6c2,
      pin: 'top',
      amplitude: 0.13,
      phase: 2.0,
    }),
    // Rear shepherd watch banner (1)
    Object.freeze({
      position: Object.freeze([mapper.toX(MID), mapper.toY(PLATE - 18), mapper.toZ(C - 9)]),
      size: Object.freeze([0.95, 1.8]),
      tint: 0x324e74,
      pin: 'top',
      amplitude: 0.12,
      phase: 1.1,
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
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0,"z":4.9375},"yaw":0},"contactLocal":{"position":{"x":0,"y":0,"z":4.0375},"yaw":0},"exitLocal":{"position":{"x":0,"y":0,"z":4.9375},"yaw":3.1416}},{"id":"sock_primary_work_station","kind":"station","approachLocal":{"position":{"x":-0.9647,"y":0,"z":0.1219},"yaw":3.1416},"contactLocal":{"position":{"x":-0.9647,"y":0,"z":-0.6281},"yaw":3.1416},"exitLocal":{"position":{"x":-0.9647,"y":0,"z":0.1219},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":0.9647,"y":0,"z":-0.0537},"yaw":3.1416},"contactLocal":{"position":{"x":0.9647,"y":0,"z":-0.7537},"yaw":3.1416},"exitLocal":{"position":{"x":0.9647,"y":0,"z":-0.0537},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.4,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":3.1416}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0,4.0375]},{"id":"primary_work_station","kind":"station","socket":"sock_primary_work_station","at":[-0.9647,0,-0.6281],"domain":"cooking"},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[0.9647,0,-0.7537],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.4,0]}]});
export const kineticParts = Object.freeze([]);
const _S2W6_FLOORS = Object.freeze([0]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[9.9876,8.8,9.175],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-1.9551,0,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_hearth_hall","floorId":0,"kind":"hall","x":-1.6758,"z":0,"hx":1.8155,"hz":3.1825,"floorY":0,"ceiling":3.25},{"roomId":"f0_pantry_store","floorId":0,"kind":"storage","x":1.8555,"z":0,"hx":1.6358,"hz":3.1825,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_hearth_hall","to":"f0_pantry_store","points":[[-0.768,0,0],[1.0376,0,0]]}],"targets":[{"id":"target_f0_hearth_hall","kind":"room","at":[-1.6758,0,0]},{"id":"target_f0_pantry_store","kind":"room","at":[1.8555,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_hearth_hall"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_hearth_hall","floorId":0,"kind":"hall","x":-1.9551,"z":0,"hx":1.5361,"hz":3.1825,"floorY":0,"ceiling":3.25},{"roomId":"f0_pantry_store","floorId":0,"kind":"storage","x":1.5762,"z":0,"hx":1.9152,"hz":3.1825,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_hearth_hall","to":"f0_pantry_store","points":[[-1.1871,0,0],[0.6186,0,0]]}],"targets":[{"id":"target_f0_hearth_hall","kind":"room","at":[-1.9551,0,0]},{"id":"target_f0_pantry_store","kind":"room","at":[1.5762,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_hearth_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};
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
